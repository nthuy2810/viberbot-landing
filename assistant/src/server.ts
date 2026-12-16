import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./config.js";
import { loadOrBuildKnowledgeIndex } from "./indexer.js";
import { createHttpJevClient } from "./jev-client.js";
import { createHttpLlmClient } from "./llm-client.js";
import { createMockJevClient, createMockLlmClient } from "./mock-clients.js";
import { SlidingWindowRateLimiter } from "./rate-limit.js";
import {
  createAssistantService,
  toPublicChatResponse,
  toPublicHealthResponse,
  type AssistantService,
} from "./service.js";
import type { AssistantConfig, ChatHistoryItem, ChatRequest } from "./types.js";

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(payload);
}

function applyCors(
  req: IncomingMessage,
  res: ServerResponse,
  allowedOrigins: string[],
): void {
  const origin = req.headers.origin;
  if (!origin) return;
  if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  }
}

export function getClientIp(req: IncomingMessage, trustProxy = true): string {
  if (trustProxy) {
    // Prefer X-Real-IP (overwritten by Nginx with $remote_addr, cannot be spoofed by client)
    const xri = req.headers["x-real-ip"];
    if (typeof xri === "string" && xri.trim()) {
      return xri.trim();
    }
    // Fallback to the LAST entry of X-Forwarded-For (appended by edge Nginx via $proxy_add_x_forwarded_for)
    const xff = req.headers["x-forwarded-for"];
    if (typeof xff === "string" && xff.trim()) {
      const parts = xff
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const last = parts[parts.length - 1];
      if (last) return last;
    }
  }
  return req.socket.remoteAddress ?? "unknown";
}

function readJsonBody(
  req: IncomingMessage,
  maxBytes: number,
): Promise<{ ok: true; data: unknown } | { ok: false; status: 400 | 413; error: string; message: string }> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;
    let oversized = false;

    req.on("data", (chunk: Buffer) => {
      if (settled || oversized) return;
      total += chunk.length;
      if (total > maxBytes) {
        oversized = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      if (oversized) {
        resolve({
          ok: false,
          status: 413,
          error: "payload_too_large",
          message: "Nội dung gửi lên quá lớn.",
        });
        return;
      }
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        resolve({ ok: true, data: JSON.parse(raw) });
      } catch {
        resolve({
          ok: false,
          status: 400,
          error: "invalid_request",
          message: "Dữ liệu JSON không hợp lệ.",
        });
      }
    });

    req.on("error", () => {
      if (settled) return;
      settled = true;
      resolve({
        ok: false,
        status: 400,
        error: "invalid_request",
        message: "Không thể đọc dữ liệu yêu cầu.",
      });
    });
  });
}

export function validateChatRequest(
  raw: unknown,
): { ok: true; value: ChatRequest } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Yêu cầu phải là đối tượng JSON hợp lệ." };
  }

  const obj = raw as Record<string, unknown>;
  if (typeof obj.message !== "string") {
    return { ok: false, message: "Vui lòng nhập câu hỏi từ 1 đến 1.000 ký tự." };
  }

  const message = obj.message.trim();
  if (message.length < 1 || message.length > 1000) {
    return { ok: false, message: "Vui lòng nhập câu hỏi từ 1 đến 1.000 ký tự." };
  }

  let history: ChatHistoryItem[] | undefined;
  if (obj.history !== undefined) {
    if (!Array.isArray(obj.history)) {
      return { ok: false, message: "Trường history phải là mảng." };
    }
    const items: ChatHistoryItem[] = [];
    for (const item of obj.history.slice(-6)) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return { ok: false, message: "Phần tử trong history không hợp lệ." };
      }
      const rec = item as Record<string, unknown>;
      if (rec.role !== "user" && rec.role !== "assistant") {
        return { ok: false, message: "Vai trò trong history chỉ hỗ trợ user hoặc assistant." };
      }
      if (typeof rec.content !== "string") {
        return { ok: false, message: "Nội dung trong history phải là chuỗi ký tự." };
      }
      items.push({
        role: rec.role,
        content: rec.content.trim().slice(0, 500),
      });
    }
    history = items;
  }

  let sessionId: string | undefined;
  if (obj.session_id !== undefined) {
    if (
      typeof obj.session_id !== "string" ||
      obj.session_id.length > 64 ||
      !/^[a-zA-Z0-9_-]*$/.test(obj.session_id)
    ) {
      return { ok: false, message: "session_id không hợp lệ." };
    }
    sessionId = obj.session_id;
  }

  let stream: boolean | undefined;
  if (obj.stream !== undefined) {
    if (typeof obj.stream !== "boolean") {
      return { ok: false, message: "Trường stream phải là boolean." };
    }
    stream = obj.stream;
  }

  return { ok: true, value: { message, history, session_id: sessionId, stream } };
}

export function createAssistantHttpServer(options: {
  config: AssistantConfig;
  service: AssistantService;
  rateLimiter?: SlidingWindowRateLimiter;
}): { server: http.Server; rateLimiter: SlidingWindowRateLimiter } {
  const { config, service } = options;
  const rateLimiter =
    options.rateLimiter ??
    new SlidingWindowRateLimiter(config.rateLimitPerMin, config.rateLimitPerHour);

  const server = http.createServer(async (req, res) => {
    try {
      applyCors(req, res, config.corsOrigins);

      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }

      const urlPath = (req.url ?? "/").split("?")[0];

      if (req.method === "GET" && (urlPath === "/api/assistant/health" || urlPath === "/health")) {
        sendJson(res, 200, toPublicHealthResponse(service.getHealth()));
        return;
      }

      if (req.method === "POST" && urlPath === "/api/assistant/chat") {
        const ip = getClientIp(req, config.trustProxy);
        const rl = rateLimiter.check(ip);
        if (!rl.allowed) {
          sendJson(
            res,
            429,
            {
              error: "rate_limited",
              message: "Bạn đang hỏi quá nhanh. Vui lòng thử lại sau ít giây.",
              retry_after_sec: rl.retryAfterSec,
            },
            { "Retry-After": String(rl.retryAfterSec) },
          );
          return;
        }

        const parsedBody = await readJsonBody(req, config.maxBodyBytes);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.status, {
            error: parsedBody.error,
            message: parsedBody.message,
          });
          return;
        }

        const validated = validateChatRequest(parsedBody.data);
        if (!validated.ok) {
          sendJson(res, 400, {
            error: "invalid_request",
            message: validated.message,
          });
          return;
        }

        const accept = typeof req.headers.accept === "string" ? req.headers.accept.toLowerCase() : "";
        const wantsSse = accept.includes("text/event-stream") || validated.value.stream === true;

        if (!wantsSse) {
          const result = await service.handleChat(validated.value, ip);
          sendJson(res, 200, toPublicChatResponse(result));
          return;
        }

        const ac = new AbortController();
        res.on("close", () => {
          if (!res.writableFinished) {
            ac.abort();
          }
        });

        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        });
        res.flushHeaders?.();

        const writeSse = (event: string, data: unknown) => {
          if (ac.signal.aborted || res.writableEnded || res.destroyed) return;
          res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };

        try {
          const finalPublic = await service.handleChatStream(
            validated.value,
            {
              signal: ac.signal,
              onDelta: (text) => writeSse("delta", { text }),
            },
            ip,
          );
          if (!ac.signal.aborted) {
            writeSse("done", finalPublic);
          }
        } catch (err) {
          if (!ac.signal.aborted) {
            const msg =
              err instanceof Error && err.message.includes("gián đoạn")
                ? err.message
                : "Không thể hoàn tất câu trả lời. Vui lòng thử lại sau ít phút.";
            writeSse("error", { message: msg });
          }
        } finally {
          if (!res.writableEnded) {
            res.end();
          }
        }
        return;
      }

      sendJson(res, 404, {
        error: "not_found",
        message: "Đường dẫn API không tồn tại.",
      });
    } catch (err) {
      process.stderr.write(
        `${JSON.stringify({
          ts: new Date().toISOString(),
          level: "ERROR",
          event: "unhandled_http_error",
          message: err instanceof Error ? err.message : String(err),
        })}\n`,
      );
      if (!res.headersSent) {
        sendJson(res, 500, {
          error: "internal_error",
          message: "Hệ thống gặp sự cố tạm thời. Vui lòng thử lại sau.",
        });
      } else if (!res.writableEnded) {
        res.end();
      }
    }
  });

  server.on("close", () => {
    rateLimiter.close();
  });

  return { server, rateLimiter };
}

export function startServerFromEnv(): http.Server {
  const config = loadConfig();
  const index = loadOrBuildKnowledgeIndex({
    docsDir: config.docsDir,
    landingFactsPath: config.landingFactsPath,
    indexCachePath: config.indexCachePath,
  });

  const jevClient = config.mockMode
    ? createMockJevClient()
    : createHttpJevClient({
        apiKey: config.typesafeApiKey,
        baseUrl: config.typesafeBaseUrl,
        model: config.jevModel,
        timeoutMs: config.jevTimeoutMs,
      });

  const llmClient = config.mockMode
    ? createMockLlmClient()
    : createHttpLlmClient({
        provider: config.llmProvider,
        apiKey: config.llmApiKey,
        baseUrl: config.llmBaseUrl,
        model: config.llmModel,
        extraHeaders: config.llmExtraHeaders,
        timeoutMs: config.llmTimeoutMs,
        maxTokens: config.llmMaxTokens,
        temperature: config.llmTemperature,
      });

  const service = createAssistantService({ config, index, jevClient, llmClient });
  const { server } = createAssistantHttpServer({ config, service });

  server.listen(config.port, config.host, () => {
    const health = service.getHealth();
    process.stdout.write(
      `${JSON.stringify({
        ts: new Date().toISOString(),
        level: "INFO",
        event: "assistant_listening",
        host: config.host,
        port: config.port,
        mode: health.mode,
        docs_pages: health.index.docs_pages,
        chunks: health.index.chunks,
      })}\n`,
    );
  });

  return server;
}

const isEntrypoint =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isEntrypoint) {
  startServerFromEnv();
}
