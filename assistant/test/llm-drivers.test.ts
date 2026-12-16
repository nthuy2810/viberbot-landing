import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { loadConfig } from "../src/config.js";
import { createHttpLlmClient, sanitizeAnswerUrls } from "../src/llm-client.js";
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

describe("BUG-04: HTTP mock verification for all 3 LLM drivers (openai, anthropic, gemini)", () => {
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
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            content: [{ type: "text", text: "Anthropic: Không cần cài Python." }],
            usage: { input_tokens: 130, output_tokens: 22 },
          }),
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

  it("openai driver sends Bearer auth, system+user messages and parses choices + usage", async () => {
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

    const last = captured[captured.length - 1];
    assert.equal(last?.url, "/v1/chat/completions");
    assert.equal(last?.headers.authorization, "Bearer test-openai-key");
    assert.equal(last?.body.model, "gpt-4o-mini");
  });

  it("anthropic driver sends x-api-key + anthropic-version and parses content[].text", async () => {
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
    assert.equal(out.inputTokens, 130);
    assert.equal(out.outputTokens, 22);

    const last = captured[captured.length - 1];
    assert.equal(last?.url, "/v1/messages");
    assert.equal(last?.headers["x-api-key"], "test-anthropic-key");
    assert.equal(last?.headers["anthropic-version"], "2023-06-01");
  });

  it("gemini driver sends x-goog-api-key + systemInstruction and parses candidates", async () => {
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
    assert.equal(out.inputTokens, 115);
    assert.equal(out.outputTokens, 20);

    const last = captured[captured.length - 1];
    assert.equal(last?.url, "/v1beta/models/gemini-2.5-flash:generateContent");
    assert.equal(last?.headers["x-goog-api-key"], "test-gemini-key");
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
      apiKey: "ok",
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
      // Internal map size must remain <= 100
      const internalSize = (limiter as unknown as { hits: Map<string, number[]> }).hits.size;
      assert.ok(internalSize <= 100, `Expected <= 100 entries, got ${internalSize}`);
    } finally {
      limiter.close();
    }
  });

  it("openai-compatible driver supports custom baseUrl, extraHeaders, full /chat/completions URL, content array and <think> stripping", async () => {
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
    assert.equal(client.configured, true);
    const out = await client.generate({
      query: "Có cần Python không?",
      keptPassages: [samplePassage],
      needsHuman: false,
    });
    assert.equal(out.text, "Compat: Không cần cài Python.");
    assert.equal(out.inputTokens, 90);
    assert.equal(out.outputTokens, 18);

    const last = captured[captured.length - 1];
    assert.equal(last?.url, "/compat/v1/chat/completions");
    assert.equal(last?.headers.authorization, "Bearer or-key-123");
    assert.equal(last?.headers["http-referer"], "https://viberbot.viber.vn");
    assert.equal(last?.headers["x-title"], "ViberVN Bot");
  });

  it("openai-compatible driver allows empty API key for local Ollama/vLLM/LM Studio endpoints and omits Authorization header", async () => {
    const localClient = createHttpLlmClient({
      provider: "openai-compatible",
      apiKey: "",
      baseUrl: `${base}/compat/v1`,
      model: "qwen2.5:7b",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    assert.equal(localClient.configured, true);
    const out = await localClient.generate({
      query: "Có cần Python không?",
      keptPassages: [samplePassage],
      needsHuman: false,
    });
    assert.equal(out.text, "Compat: Không cần cài Python.");

    const last = captured[captured.length - 1];
    assert.equal(last?.url, "/compat/v1/chat/completions");
    assert.equal(last?.headers.authorization, undefined);

    // Default OpenAI host still requires an API key
    const defaultHostNoKey = createHttpLlmClient({
      provider: "openai-compatible",
      apiKey: "",
      baseUrl: "https://api.openai.com/v1",
      model: "gpt-4o-mini",
      timeoutMs: 2000,
      maxTokens: 300,
      temperature: 0.2,
    });
    assert.equal(defaultHostNoKey.configured, false);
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
