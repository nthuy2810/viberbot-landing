import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { loadConfig } from "../src/config.js";
import {
  ThinkTagStripper,
  createHttpLlmClient,
  sanitizeAnswerUrls,
} from "../src/llm-client.js";
import { SlidingWindowRateLimiter } from "../src/rate-limit.js";
import type { GroundedPassage } from "../src/types.js";

const samplePassage: GroundedPassage = {
  bm25Score: 8.5,
  grounding: 0.92,
  chunk: {
    id: "c1",
    sourceType: "docs",
    slug: "cai-dat-va-thiet-lap/cai-dat",
    url: "/docs/cai-dat-va-thiet-lap/cai-dat",
    group: "Bắt đầu",
    title: "Cài đặt",
    section: "Tổng quan",
    content: "ViberVN Bot chạy trên Rust GPUI + TypeScript, không cần cài Python.",
    snippet: "Không cần cài Python.",
    tokensAccented: ["python"],
    tokensAscii: ["python"],
    titleTokensAscii: ["cai", "dat"],
    lenAccented: 1,
    lenAscii: 1,
  },
};

describe("ThinkTagStripper state machine", () => {
  it("strips <think>...</think> even when tags are split arbitrarily across chunks", () => {
    const stripper = new ThinkTagStripper();
    const parts = ["<thi", "nk>suy nghĩ nội bộ ", "dài dòng</thi", "nk>\n\n", "Câu trả lời", " thật."];
    const emitted = parts.map((p) => stripper.push(p)).join("") + stripper.flush();
    assert.equal(emitted, "Câu trả lời thật.");
  });

  it("streams normal text cleanly including partial '<' without dropping characters", () => {
    const stripper = new ThinkTagStripper();
    const parts = ["Dùng lệnh ", "a < b", " hoặc <div", "> bình thường."];
    const emitted = parts.map((p) => stripper.push(p)).join("") + stripper.flush();
    assert.equal(emitted, "Dùng lệnh a < b hoặc <div> bình thường.");
  });
});

describe("HTTP mock verification for all 4 LLM drivers (generate + generateStream)", () => {
  const captured: Array<{
    url: string;
    headers: http.IncomingHttpHeaders;
    body: Record<string, unknown>;
  }> = [];

  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      captured.push({ url: req.url ?? "", headers: req.headers, body: parsed });

      if (req.url === "/v1/chat/completions") {
        if (req.headers.authorization === "Bearer fail-500") {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "upstream error" }));
          return;
        }
        if (parsed.stream === true) {
          res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8" });
          res.write(
            `data: ${JSON.stringify({ choices: [{ delta: { content: "OpenAI Stream: " } }] })}\n\n`,
          );
          res.write(
            `data: ${JSON.stringify({ choices: [{ delta: { content: "Không cần " } }] })}\n\n`,
          );
          res.write(
            `data: ${JSON.stringify({
              choices: [{ delta: { content: "cài Python." } }],
              usage: { prompt_tokens: 11, completion_tokens: 7 },
            })}\n\n`,
          );
          res.end("data: [DONE]\n\n");
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            choices: [{ message: { content: "OpenAI: Không cần cài Python." } }],
            usage: { prompt_tokens: 120, completion_tokens: 24 },
          }),
        );
        return;
      }

      if (req.url === "/v1/messages") {
        if (parsed.stream === true) {
          res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8" });
          res.write(
            `event: message_start\ndata: ${JSON.stringify({
              type: "message_start",
              message: { usage: { input_tokens: 45 } },
            })}\n\n`,
          );
          res.write(
            `event: content_block_delta\ndata: ${JSON.stringify({
              type: "content_block_delta",
              delta: { type: "thinking_delta", thinking: "secret reasoning" },
            })}\n\n`,
          );
          res.write(
            `event: content_block_delta\ndata: ${JSON.stringify({
              type: "content_block_delta",
              delta: { type: "text_delta", text: "Anthropic Stream: " },
            })}\n\n`,
          );
          res.write(
            `event: content_block_delta\ndata: ${JSON.stringify({
              type: "content_block_delta",
              delta: { type: "text_delta", text: "Không cần Python." },
            })}\n\n`,
          );
          res.end(
            `event: message_delta\ndata: ${JSON.stringify({
              type: "message_delta",
              usage: { output_tokens: 14 },
            })}\n\n`,
          );
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            content: [{ type: "text", text: "Anthropic: Không cần cài Python." }],
            usage: { input_tokens: 130, output_tokens: 22 },
          }),
        );
        return;
      }

      if (req.url?.startsWith("/v1beta/models/gemini-2.5-flash:streamGenerateContent")) {
        res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8" });
        res.write(
          `data: ${JSON.stringify({
            candidates: [{ content: { parts: [{ text: "thought process", thought: true }] } }],
          })}\n\n`,
        );
        res.write(
          `data: ${JSON.stringify({
            candidates: [{ content: { parts: [{ text: "Gemini Stream: " }] } }],
          })}\n\n`,
        );
        res.end(
          `data: ${JSON.stringify({
            candidates: [{ content: { parts: [{ text: "Không cần Python." }] } }],
            usageMetadata: { promptTokenCount: 25, candidatesTokenCount: 9 },
          })}\n\n`,
        );
        return;
      }

      if (req.url?.startsWith("/v1beta/models/gemini-2.5-flash:generateContent")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: "Gemini: Không cần cài Python." }] } }],
            usageMetadata: { promptTokenCount: 115, candidatesTokenCount: 20 },
          }),
        );
        return;
      }

      if (req.url === "/compat/v1/chat/completions") {
        if (parsed.stream === true) {
          res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8" });
          res.write(
            `data: ${JSON.stringify({
              choices: [{ delta: { reasoning_content: "hidden CoT", content: "<thi" } }],
            })}\n\n`,
          );
          res.write(
            `data: ${JSON.stringify({
              choices: [{ delta: { content: "nk>nội bộ</thi" } }],
            })}\n\n`,
          );
          res.write(
            `data: ${JSON.stringify({
              choices: [{ delta: { content: "nk>\nCompat Stream: Đã lọc sạch." } }],
            })}\n\n`,
          );
          res.end("data: [DONE]\n\n");
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: [
                    { type: "text", text: "<think>suy nghĩ nội bộ</think>\nCompat: Không cần cài Python." },
                  ],
                },
              },
            ],
            usage: { prompt_tokens: 90, completion_tokens: 18 },
          }),
        );
        return;
      }

      if (req.url === "/compat-json-only/v1/chat/completions") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            choices: [{ message: { content: "Fallback JSON content." } }],
          }),
        );
        return;
      }

      if (req.url === "/slow/chat/completions") {
        setTimeout(() => {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ choices: [{ message: { content: "late" } }] }));
        }, 400);
        return;
      }

      res.writeHead(404);
      res.end("not found");
    });
  });

  let base = "";

  before(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address() as AddressInfo;
        base = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("openai driver supports both generate() and generateStream()", async () => {
    const client = createHttpLlmClient({
      provider: "openai",
      apiKey: "test-openai-key",
      baseUrl: `${base}/v1`,
      model: "gpt-4o-mini",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    const out = await client.generate({
      query: "Có cần Python không?",
      keptPassages: [samplePassage],
      needsHuman: false,
    });
    assert.equal(out.text, "OpenAI: Không cần cài Python.");
    assert.equal(out.inputTokens, 120);
    assert.equal(out.outputTokens, 24);

    const deltas: string[] = [];
    const streamed = await client.generateStream!(
      { query: "Có cần Python không?", keptPassages: [samplePassage], needsHuman: false },
      { onDelta: (t) => deltas.push(t) },
    );
    assert.deepEqual(deltas, ["OpenAI Stream: ", "Không cần ", "cài Python."]);
    assert.equal(streamed.text, "OpenAI Stream: Không cần cài Python.");
    assert.equal(streamed.inputTokens, 11);
    assert.equal(streamed.outputTokens, 7);
  });

  it("anthropic driver supports generate() and generateStream() ignoring thinking_delta", async () => {
    const client = createHttpLlmClient({
      provider: "anthropic",
      apiKey: "test-anthropic-key",
      baseUrl: base,
      model: "claude-3-5-haiku-latest",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    const out = await client.generate({
      query: "Có cần Python không?",
      keptPassages: [samplePassage],
      needsHuman: true,
    });
    assert.equal(out.text, "Anthropic: Không cần cài Python.");

    const deltas: string[] = [];
    const streamed = await client.generateStream!(
      { query: "Có cần Python không?", keptPassages: [samplePassage], needsHuman: true },
      { onDelta: (t) => deltas.push(t) },
    );
    assert.equal(deltas.join(""), "Anthropic Stream: Không cần Python.");
    assert.equal(streamed.inputTokens, 45);
    assert.equal(streamed.outputTokens, 14);
  });

  it("gemini driver supports generate() and streamGenerateContent?alt=sse ignoring thought parts", async () => {
    const client = createHttpLlmClient({
      provider: "gemini",
      apiKey: "test-gemini-key",
      baseUrl: base,
      model: "gemini-2.5-flash",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    const out = await client.generate({
      query: "Có cần Python không?",
      keptPassages: [samplePassage],
      needsHuman: false,
    });
    assert.equal(out.text, "Gemini: Không cần cài Python.");

    const deltas: string[] = [];
    const streamed = await client.generateStream!(
      { query: "Có cần Python không?", keptPassages: [samplePassage], needsHuman: false },
      { onDelta: (t) => deltas.push(t) },
    );
    assert.equal(deltas.join(""), "Gemini Stream: Không cần Python.");
    assert.equal(streamed.inputTokens, 25);
    assert.equal(streamed.outputTokens, 9);
  });

  it("openai-compatible driver strips cross-chunk <think> + reasoning_content during streaming and falls back when upstream returns JSON", async () => {
    const client = createHttpLlmClient({
      provider: "openai-compatible",
      apiKey: "or-key-123",
      baseUrl: `${base}/compat/v1/chat/completions`,
      model: "deepseek/deepseek-r1",
      extraHeaders: {
        "HTTP-Referer": "https://viberbot.viber.vn",
        "X-Title": "ViberVN Bot",
      },
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    const deltas: string[] = [];
    const streamed = await client.generateStream!(
      { query: "Có cần Python không?", keptPassages: [samplePassage], needsHuman: false },
      { onDelta: (t) => deltas.push(t) },
    );
    assert.equal(deltas.join(""), "Compat Stream: Đã lọc sạch.");
    assert.equal(streamed.text, "Compat Stream: Đã lọc sạch.");
    assert.ok(!deltas.join("").includes("hidden CoT"));

    const jsonFallbackClient = createHttpLlmClient({
      provider: "openai-compatible",
      apiKey: "",
      baseUrl: `${base}/compat-json-only/v1`,
      model: "local-qwen",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    const fbDeltas: string[] = [];
    const fbOut = await jsonFallbackClient.generateStream!(
      { query: "test", keptPassages: [samplePassage], needsHuman: false },
      { onDelta: (t) => fbDeltas.push(t) },
    );
    assert.deepEqual(fbDeltas, ["Fallback JSON content."]);
    assert.equal(fbOut.text, "Fallback JSON content.");
  });

  it("handles upstream HTTP 500 and timeout cleanly without hanging", async () => {
    const errClient = createHttpLlmClient({
      provider: "openai",
      apiKey: "fail-500",
      baseUrl: `${base}/v1`,
      model: "gpt-4o-mini",
      timeoutMs: 2000,
      maxTokens: 200,
      temperature: 0.2,
    });
    await assert.rejects(
      () =>
        errClient.generate({
          query: "test",
          keptPassages: [samplePassage],
          needsHuman: false,
        }),
      /HTTP 500/,
    );

    const slowClient = createHttpLlmClient({
      provider: "openai",
      apiKey: "slow-key",
      baseUrl: `${base}/slow`,
      model: "gpt-4o-mini",
      timeoutMs: 80,
      maxTokens: 200,
      temperature: 0.2,
    });
    await assert.rejects(() =>
      slowClient.generate({
        query: "test",
        keptPassages: [samplePassage],
        needsHuman: false,
      }),
    );
  });

  it("sanitizeAnswerUrls preserves valid /docs/ URLs and strips unknown or javascript: links", () => {
    const valid = new Set(["/docs/cai-dat-va-thiet-lap/cai-dat"]);
    const input =
      "Xem [Cài đặt](/docs/cai-dat-va-thiet-lap/cai-dat), bỏ [XSS](javascript:alert(1)) và [Lạ](https://evil.example/x).";
    const out = sanitizeAnswerUrls(input, valid);
    assert.equal(
      out,
      "Xem [Cài đặt](/docs/cai-dat-va-thiet-lap/cai-dat), bỏ XSS và Lạ.",
    );
  });

  it("SlidingWindowRateLimiter enforces maxEntries cap to prevent unbounded memory growth", () => {
    const limiter = new SlidingWindowRateLimiter(20, 120, 100);
    try {
      for (let i = 0; i < 250; i++) {
        const res = limiter.check(`198.51.100.${i}`, 1000 + i);
        assert.equal(res.allowed, true);
      }
      const internalSize = (limiter as unknown as { hits: Map<string, number[]> }).hits.size;
      assert.ok(internalSize <= 100, `Expected <= 100 entries, got ${internalSize}`);
    } finally {
      limiter.close();
    }
  });

  it("loadConfig normalizes OpenAI-compatible provider aliases and parses LLM_EXTRA_HEADERS safely", () => {
    const cfg = loadConfig({
      LLM_PROVIDER: "openrouter",
      OPENAI_BASE_URL: "https://openrouter.ai/api/v1",
      OPENAI_API_KEY: "sk-or-test",
      LLM_MODEL: "google/gemini-2.5-flash",
      LLM_EXTRA_HEADERS:
        '{"HTTP-Referer":"https://viberbot.viber.vn","X-Title":"ViberVN Bot","Content-Type":"text/plain"}',
    });
    assert.equal(cfg.llmProvider, "openai-compatible");
    assert.equal(cfg.llmBaseUrl, "https://openrouter.ai/api/v1");
    assert.equal(cfg.llmApiKey, "sk-or-test");
    assert.deepEqual(cfg.llmExtraHeaders, {
      "HTTP-Referer": "https://viberbot.viber.vn",
      "X-Title": "ViberVN Bot",
    });

    const cfgOllama = loadConfig({ LLM_PROVIDER: "ollama", LLM_EXTRA_HEADERS: "not-json" });
    assert.equal(cfgOllama.llmProvider, "openai-compatible");
    assert.deepEqual(cfgOllama.llmExtraHeaders, {});
  });
});
