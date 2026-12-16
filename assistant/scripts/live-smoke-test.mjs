#!/usr/bin/env node
/**
 * Live smoke test for TypeSafe AI Jev (jev-latest) + configured LLM provider.
 * Run once after filling TYPESAFE_API_KEY and LLM_API_KEY in .env:
 *   node assistant/scripts/live-smoke-test.mjs
 */
import { loadConfig } from "../dist/src/config.js";
import { loadOrBuildKnowledgeIndex } from "../dist/src/indexer.js";
import { createHttpJevClient } from "../dist/src/jev-client.js";
import { createHttpLlmClient } from "../dist/src/llm-client.js";
import { createAssistantService } from "../dist/src/service.js";

const config = loadConfig();
const llmClient = createHttpLlmClient({
  provider: config.llmProvider,
  apiKey: config.llmApiKey,
  baseUrl: config.llmBaseUrl,
  model: config.llmModel,
  extraHeaders: config.llmExtraHeaders,
  timeoutMs: config.llmTimeoutMs,
  maxTokens: config.llmMaxTokens,
  temperature: config.llmTemperature,
});

if (!config.typesafeApiKey || !llmClient.configured) {
  console.error(
    "Missing TYPESAFE_API_KEY or LLM configuration (set LLM_API_KEY, or use LLM_PROVIDER=openai-compatible with a local custom LLM_BASE_URL).",
  );
  process.exit(2);
}

const index = loadOrBuildKnowledgeIndex({
  docsDir: config.docsDir,
  landingFactsPath: config.landingFactsPath,
  indexCachePath: config.indexCachePath,
});

const service = createAssistantService({
  config: { ...config, mockMode: false },
  index,
  jevClient: createHttpJevClient({
    apiKey: config.typesafeApiKey,
    baseUrl: config.typesafeBaseUrl,
    model: config.jevModel,
    timeoutMs: config.jevTimeoutMs,
  }),
  llmClient,
});

const cases = [
  { label: "1. Product question (expect answered, llm_called=true)", message: "Cài ViberVN Bot trên Windows có cần Python không?" },
  { label: "2. Greeting (expect greeting, llm_called=false)", message: "Xin chào bạn!" },
  { label: "3. Out of scope (expect out_of_scope, llm_called=false)", message: "Giá vàng SJC hôm nay bao nhiêu?" },
];

let failed = false;
for (const tc of cases) {
  const res = await service.handleChat({ message: tc.message }, "127.0.0.1");
  console.log(`\n=== ${tc.label} ===`);
  console.log(
    JSON.stringify(
      {
        decision: res.decision,
        llm_called: res.llm_called,
        degraded: res.degraded,
        jev: res.jev,
        sources: res.sources.map((s) => s.url),
        latency_ms: res.meta.latency_ms,
        answer_preview: res.answer.slice(0, 180),
      },
      null,
      2,
    ),
  );
  if (res.degraded) failed = true;
}

if (failed) {
  console.error("\nSMOKE TEST FAILED: At least one live call degraded (check Jev schema / API key).");
  process.exit(1);
}
console.log("\nSMOKE TEST PASSED: Live Jev + LLM schema verified.");
