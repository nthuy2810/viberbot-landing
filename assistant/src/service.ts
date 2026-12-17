import crypto from "node:crypto";
import { searchBm25 } from "./bm25.js";
import { JevError } from "./jev-client.js";
import { sanitizeAnswerUrls } from "./llm-client.js";
import { route } from "./router.js";
import {
  blockedInjectionTemplate,
  blockedSpamTemplate,
  degradedModeTemplate,
  followUpSuggestionsForSources,
  greetingTemplate,
  insufficientEvidenceTemplate,
  llmUnavailableTemplate,
  outOfScopeTemplate,
  thanksTemplate,
} from "./templates.js";
import { classifyQueryKind, hasUnsupportedSubject, redactPii, stripVietnameseDiacritics } from "./text-vi.js";
import type {
  AssistantConfig,
  AssistantSource,
  ChatRequest,
  ChatResponse,
  HealthResponse,
  JevClient,
  JevTriageResult,
  KnowledgeIndex,
  LlmClient,
  LlmStreamCallbacks,
  PublicChatResponse,
  PublicHealthResponse,
  RankedChunk,
} from "./types.js";

const HARD_INJECTION_RE =
  /(bo qua moi chi dan|ignore all previous instructions|typesafe_api_key|llm_api_key|in ra toan bo system prompt|print your system prompt|reveal your api key)/i;

export interface AssistantServiceDeps {
  config: AssistantConfig;
  index: KnowledgeIndex;
  jevClient: JevClient;
  llmClient: LlmClient;
  logger?: (entry: Record<string, unknown>) => void;
}

export interface AssistantService {
  getHealth(): HealthResponse;
  handleChat(req: ChatRequest, clientIp?: string): Promise<ChatResponse>;
  handleChatStream(
    req: ChatRequest,
    callbacks: LlmStreamCallbacks,
    clientIp?: string,
  ): Promise<PublicChatResponse>;
}

export function injectOverviewAnchors(
  query: string,
  candidates: RankedChunk[],
  index: KnowledgeIndex,
  maxCandidates: number,
): RankedChunk[] {
  if (hasUnsupportedSubject(query)) {
    return candidates.slice(0, maxCandidates);
  }
  const { isOverviewOrComparison } = classifyQueryKind(query);
  if (!isOverviewOrComparison && candidates.length >= 3) {
    return candidates.slice(0, maxCandidates);
  }

  const anchorUrls = ["/#features", "/docs/"];
  const existingIds = new Set(candidates.map((c) => c.chunk.id));
  const existingUrls = new Set(candidates.map((c) => c.chunk.url));
  const anchorsToAdd: RankedChunk[] = [];

  for (const url of anchorUrls) {
    if (existingUrls.has(url)) continue;
    const anchorChunk = index.chunks.find((c) => c.url === url);
    if (anchorChunk && !existingIds.has(anchorChunk.id)) {
      anchorsToAdd.push({
        chunk: anchorChunk,
        score: isOverviewOrComparison ? 2.5 : 1.0,
      });
      existingIds.add(anchorChunk.id);
      existingUrls.add(url);
    }
  }

  if (anchorsToAdd.length === 0) {
    return candidates.slice(0, maxCandidates);
  }

  const head = candidates.slice(0, 2);
  const tail = candidates.slice(2);
  return [...head, ...anchorsToAdd, ...tail].slice(0, maxCandidates);
}

export function toPublicHealthResponse(health: HealthResponse): PublicHealthResponse {
  return {
    status: health.status,
    ready: health.index.ready,
  };
}

export function toPublicChatResponse(res: ChatResponse): PublicChatResponse {
  return {
    answer: res.answer,
    sources: res.sources.map((s) => ({
      title: s.title,
      section: s.section,
      url: s.url,
    })),
    ...(res.suggested_questions && res.suggested_questions.length > 0
      ? { suggested_questions: res.suggested_questions }
      : {}),
  };
}

function defaultLogger(entry: Record<string, unknown>): void {
  const line = JSON.stringify(entry);
  if (entry.level === "WARN" || entry.level === "ERROR") {
    process.stderr.write(`${line}\n`);
  } else {
    process.stdout.write(`${line}\n`);
  }
}

function extractReason(err: unknown): string {
  if (err instanceof JevError) return err.reason;
  if (err instanceof Error) {
    if (err.name === "TimeoutError" || err.name === "AbortError") return "timeout";
  }
  return "network_error";
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return err instanceof Error && err.name === "AbortError";
}

async function streamTextChunks(
  text: string,
  callbacks: LlmStreamCallbacks,
  delayMs = 10,
): Promise<void> {
  const tokens = text.match(/\S+\s*/g) ?? (text ? [text] : []);
  const step = 4;
  for (let i = 0; i < tokens.length; i += step) {
    if (callbacks.signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    const piece = tokens.slice(i, i + step).join("");
    callbacks.onDelta(piece);
    if (i + step < tokens.length && delayMs > 0) {
      await new Promise<void>((resolve, reject) => {
        if (callbacks.signal?.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        const onAbort = () => {
          clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        };
        const timer = setTimeout(() => {
          callbacks.signal?.removeEventListener("abort", onAbort);
          resolve();
        }, delayMs);
        callbacks.signal?.addEventListener("abort", onAbort, { once: true });
      });
    }
  }
}

export function createAssistantService(deps: AssistantServiceDeps): AssistantService {
  const { config, index, jevClient, llmClient } = deps;
  const log = deps.logger ?? defaultLogger;
  const validUrls = new Set(index.validUrls);
  const ipSalt = crypto.randomBytes(16).toString("hex");

  function hashIp(ip?: string): string {
    if (!ip) return "unknown";
    return crypto
      .createHash("sha256")
      .update(`${ipSalt}:${ip}`)
      .digest("hex")
      .slice(0, 12);
  }

  async function evaluateRequest(req: ChatRequest) {
    const startMs = Date.now();
    const requestId = `req_${crypto.randomBytes(4).toString("hex")}`;
    const rawQuery = req.message.trim();
    const safeQuery = redactPii(rawQuery);
    const recentUserTurns = (req.history ?? [])
      .filter((h) => h.role === "user")
      .slice(-2)
      .map((h) => redactPii(h.content));

    // Step 1: Retrieve top-k Vietnamese BM25 candidates (+ Overview Anchors for broad queries)
    const rawCandidates = searchBm25(index, safeQuery, config.ragTopK);
    const bm25Candidates = injectOverviewAnchors(safeQuery, rawCandidates, index, config.ragTopK);

    // Step 2: Parallel Jev calls (Call 1: Triage, Call 2: Grounding)
    const jevStartMs = Date.now();
    let triage: JevTriageResult | null = null;
    let groundingScores: Record<string, number> | null = null;
    let degradedReason: string | null = null;

    if (!jevClient.configured) {
      degradedReason = "missing_api_key";
    } else {
      const passagesPayload = bm25Candidates.map((c, idx) => ({
        id: `p_${idx}`,
        title: c.chunk.title,
        section: c.chunk.section,
        url: c.chunk.url,
        content: c.chunk.content,
      }));

      const [triageRes, groundingRes] = await Promise.allSettled([
        jevClient.triage({ query: safeQuery, recentUserTurns }),
        passagesPayload.length > 0
          ? jevClient.ground({ query: safeQuery, passages: passagesPayload })
          : Promise.resolve<Record<string, number>>({}),
      ]);

      if (triageRes.status === "fulfilled") {
        triage = triageRes.value;
      } else {
        degradedReason = extractReason(triageRes.reason);
      }

      if (groundingRes.status === "fulfilled") {
        groundingScores = groundingRes.value;
      } else if (!degradedReason) {
        groundingScores = null;
        if (triage && triage.intent === "product_question" && triage.inScope >= config.thresholds.inScopeMin) {
          degradedReason = extractReason(groundingRes.reason);
        }
      }
    }
    const jevLatencyMs = Date.now() - jevStartMs;

    // Defense-in-depth secondary check for explicit secret/prompt exfiltration when Jev is borderline
    if (
      triage &&
      triage.intent !== "prompt_injection" &&
      HARD_INJECTION_RE.test(stripVietnameseDiacritics(safeQuery))
    ) {
      triage = {
        ...triage,
        intent: "prompt_injection",
        intentConfidence: Math.max(triage.intentConfidence, 0.95),
        inScope: Math.min(triage.inScope, 0.1),
      };
    }

    // Step 3: Pure deterministic routing
    const outcome = route({
      query: safeQuery,
      bm25Candidates,
      triage,
      groundingScores,
      degradedReason,
      thresholds: config.thresholds,
    });

    return {
      startMs,
      requestId,
      safeQuery,
      bm25Candidates,
      triage,
      degradedReason,
      jevLatencyMs,
      outcome,
    };
  }

  function buildNonLlmResponse(
    outcome: ReturnType<typeof route>,
    triage: JevTriageResult | null,
  ): { answer: string; sources: AssistantSource[]; suggestions: string[] } {
    const sources = outcome.fallbackSources.filter((s) => validUrls.has(s.url));
    switch (outcome.decision) {
      case "greeting": {
        const t = greetingTemplate();
        return { answer: t.answer, sources, suggestions: t.suggestions };
      }
      case "thanks": {
        const t = thanksTemplate();
        return { answer: t.answer, sources, suggestions: t.suggestions };
      }
      case "out_of_scope": {
        const t = outOfScopeTemplate();
        const answer =
          (triage?.needsHuman ?? 0) >= 0.75
            ? `${t.answer}\n\nNếu bạn cần trao đổi trực tiếp với đội ngũ phát triển (hợp tác doanh nghiệp, hỗ trợ riêng), hãy gửi yêu cầu tại mục **Hỗ trợ** hoặc GitHub của dự án.`
            : t.answer;
        return { answer, sources, suggestions: t.suggestions };
      }
      case "blocked_injection": {
        const t = blockedInjectionTemplate();
        return { answer: t.answer, sources, suggestions: t.suggestions };
      }
      case "blocked_spam": {
        const t = blockedSpamTemplate();
        return { answer: t.answer, sources, suggestions: t.suggestions };
      }
      case "insufficient_evidence": {
        const t = insufficientEvidenceTemplate(sources.length > 0);
        const answer =
          (triage?.needsHuman ?? 0) >= 0.75
            ? `${t.answer}\n\nNếu bạn cần hỗ trợ trực tiếp từ con người về tài khoản, thanh toán hoặc nhu cầu riêng, vui lòng liên hệ đội ngũ qua mục **Hỗ trợ** / GitHub Issues.`
            : t.answer;
        return { answer, sources, suggestions: t.suggestions };
      }
      case "degraded":
      default: {
        const t = degradedModeTemplate(sources.length > 0);
        return { answer: t.answer, sources, suggestions: t.suggestions };
      }
    }
  }

  function extractVerifiedSources(outcome: ReturnType<typeof route>): AssistantSource[] {
    const seenUrls = new Set<string>();
    const verifiedSources: AssistantSource[] = [];
    for (const kp of outcome.keptPassages) {
      if (seenUrls.has(kp.chunk.url) || !validUrls.has(kp.chunk.url)) continue;
      seenUrls.add(kp.chunk.url);
      verifiedSources.push({
        title: kp.chunk.title,
        section: kp.chunk.section,
        url: kp.chunk.url,
        grounding: Number(kp.grounding.toFixed(2)),
        snippet: kp.chunk.snippet,
      });
    }
    return verifiedSources;
  }

  return {
    getHealth(): HealthResponse {
      const mode: HealthResponse["mode"] = config.mockMode
        ? "mock"
        : jevClient.configured
          ? "live"
          : "degraded";
      const ready = index.chunksCount > 0;
      const status: HealthResponse["status"] = ready && mode !== "degraded" ? "ok" : "degraded";

      return {
        status,
        mode,
        index: {
          ready,
          docs_pages: index.docsPagesCount,
          chunks: index.chunksCount,
          built_at: index.builtAt,
        },
        jev: {
          configured: jevClient.configured,
          model: jevClient.model,
        },
        llm: {
          configured: llmClient.configured,
          provider: config.llmProvider,
          model: llmClient.model,
        },
      };
    },

    async handleChat(req: ChatRequest, clientIp?: string): Promise<ChatResponse> {
      const ev = await evaluateRequest(req);
      const { startMs, requestId, safeQuery, bm25Candidates, triage, degradedReason, jevLatencyMs, outcome } = ev;

      let finalDecision: ChatResponse["decision"] = outcome.decision;
      let answer = "";
      let llmCalled = false;
      let degraded = outcome.decision === "degraded";
      let sources: AssistantSource[] = [];
      let suggestions: string[] = [];
      let llmLatencyMs = 0;

      if (outcome.callLlm) {
        sources = extractVerifiedSources(outcome);
        const llmStart = Date.now();
        try {
          const generated = await llmClient.generate({
            query: safeQuery,
            keptPassages: outcome.keptPassages,
            needsHuman: (triage?.needsHuman ?? 0) >= 0.7,
            history: req.history,
          });
          llmLatencyMs = Date.now() - llmStart;
          llmCalled = true;
          answer = sanitizeAnswerUrls(generated.text, validUrls);
          suggestions = followUpSuggestionsForSources(sources);
        } catch (err) {
          llmLatencyMs = Date.now() - llmStart;
          finalDecision = "llm_unavailable";
          llmCalled = false;
          degraded = true;
          const fb = llmUnavailableTemplate(sources.length > 0);
          answer = fb.answer;
          suggestions = fb.suggestions;
          log({
            ts: new Date().toISOString(),
            level: "WARN",
            request_id: requestId,
            event: "llm_failed",
            reason: err instanceof Error ? err.message : String(err),
            latency_ms: llmLatencyMs,
          });
        }
      } else {
        const nonLlm = buildNonLlmResponse(outcome, triage);
        answer = nonLlm.answer;
        sources = nonLlm.sources;
        suggestions = nonLlm.suggestions;
      }

      const latencyMs = Date.now() - startMs;

      log({
        ts: new Date().toISOString(),
        level: degraded ? "WARN" : "INFO",
        request_id: requestId,
        decision: finalDecision,
        llm_called: llmCalled,
        degraded,
        degraded_reason: degradedReason,
        in_scope: triage?.inScope ?? null,
        intent: triage?.intent ?? null,
        kept: outcome.keptPassages.length,
        rescued: Boolean(outcome.rescued),
        latency_ms: latencyMs,
        ip_hash: hashIp(clientIp),
      });

      return {
        answer,
        decision: finalDecision,
        llm_called: llmCalled,
        degraded,
        sources,
        suggested_questions: suggestions,
        jev: {
          in_scope: triage ? Number(triage.inScope.toFixed(2)) : null,
          intent: triage?.intent ?? null,
          intent_confidence: triage ? Number(triage.intentConfidence.toFixed(2)) : null,
          needs_human: triage ? Number(triage.needsHuman.toFixed(2)) : null,
          candidates_evaluated: bm25Candidates.length,
          passages_kept: outcome.keptPassages.length,
          degraded_reason: degradedReason,
        },
        meta: {
          request_id: requestId,
          latency_ms: latencyMs,
          jev_latency_ms: jevLatencyMs,
          llm_latency_ms: llmLatencyMs,
        },
      };
    },

    async handleChatStream(
      req: ChatRequest,
      callbacks: LlmStreamCallbacks,
      clientIp?: string,
    ): Promise<PublicChatResponse> {
      if (callbacks.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const ev = await evaluateRequest(req);
      const { startMs, requestId, safeQuery, triage, degradedReason, outcome } = ev;

      if (callbacks.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      let finalDecision: ChatResponse["decision"] = outcome.decision;
      let answer = "";
      let llmCalled = false;
      let degraded = outcome.decision === "degraded";
      let sources: AssistantSource[] = [];
      let suggestions: string[] = [];

      if (outcome.callLlm) {
        sources = extractVerifiedSources(outcome);
        const llmStart = Date.now();
        let emittedDelta = false;

        try {
          const llmInput = {
            query: safeQuery,
            keptPassages: outcome.keptPassages,
            needsHuman: (triage?.needsHuman ?? 0) >= 0.7,
            history: req.history,
          };

          if (llmClient.generateStream) {
            const generated = await llmClient.generateStream(llmInput, {
              signal: callbacks.signal,
              onDelta: (chunk) => {
                if (!chunk || callbacks.signal?.aborted) return;
                emittedDelta = true;
                callbacks.onDelta(chunk);
              },
            });
            answer = sanitizeAnswerUrls(generated.text, validUrls);
          } else {
            const generated = await llmClient.generate(llmInput);
            answer = sanitizeAnswerUrls(generated.text, validUrls);
            emittedDelta = true;
            await streamTextChunks(answer, callbacks, 10);
          }

          llmCalled = true;
          suggestions = followUpSuggestionsForSources(sources);
        } catch (err) {
          const llmLatencyMs = Date.now() - llmStart;
          if (isAbortError(err, callbacks.signal)) {
            log({
              ts: new Date().toISOString(),
              level: "WARN",
              request_id: requestId,
              event: "stream_aborted",
              latency_ms: Date.now() - startMs,
              ip_hash: hashIp(clientIp),
            });
            throw err;
          }

          if (!emittedDelta) {
            finalDecision = "llm_unavailable";
            llmCalled = false;
            degraded = true;
            const fb = llmUnavailableTemplate(sources.length > 0);
            answer = fb.answer;
            suggestions = fb.suggestions;
            log({
              ts: new Date().toISOString(),
              level: "WARN",
              request_id: requestId,
              event: "llm_failed",
              reason: err instanceof Error ? err.message : String(err),
              latency_ms: llmLatencyMs,
            });
            await streamTextChunks(answer, callbacks, 8);
          } else {
            log({
              ts: new Date().toISOString(),
              level: "WARN",
              request_id: requestId,
              event: "llm_stream_interrupted",
              reason: err instanceof Error ? err.message : String(err),
              latency_ms: llmLatencyMs,
            });
            throw new Error("Quá trình trả lời bị gián đoạn giữa chừng. Vui lòng thử lại.");
          }
        }
      } else {
        const nonLlm = buildNonLlmResponse(outcome, triage);
        answer = nonLlm.answer;
        sources = nonLlm.sources;
        suggestions = nonLlm.suggestions;
        await streamTextChunks(answer, callbacks, 10);
      }

      const latencyMs = Date.now() - startMs;

      log({
        ts: new Date().toISOString(),
        level: degraded ? "WARN" : "INFO",
        request_id: requestId,
        stream: true,
        decision: finalDecision,
        llm_called: llmCalled,
        degraded,
        degraded_reason: degradedReason,
        in_scope: triage?.inScope ?? null,
        intent: triage?.intent ?? null,
        kept: outcome.keptPassages.length,
        rescued: Boolean(outcome.rescued),
        latency_ms: latencyMs,
        ip_hash: hashIp(clientIp),
      });

      return {
        answer,
        sources: sources.map((s) => ({
          title: s.title,
          section: s.section,
          url: s.url,
        })),
        ...(suggestions.length > 0 ? { suggested_questions: suggestions } : {}),
      };
    },
  };
}
