import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AssistantConfig, LlmProvider } from "./types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadDotEnvIfPresent(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith("\"") && val.endsWith("\"")) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore unreadable .env files
  }
}

function numEnv(env: Record<string, string | undefined>, key: string, fallback: number): number {
  const raw = env[key];
  if (raw === undefined || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function boolEnv(env: Record<string, string | undefined>, key: string, fallback: boolean): boolean {
  const raw = env[key];
  if (raw === undefined || raw.trim() === "") return fallback;
  return raw.trim().toLowerCase() === "true" || raw.trim() === "1";
}

const OPENAI_COMPAT_ALIASES = new Set([
  "openai-compatible",
  "openai_compatible",
  "openai-compat",
  "openai_compat",
  "compatible",
  "openrouter",
  "deepseek",
  "groq",
  "together",
  "ollama",
  "vllm",
  "lmstudio",
  "litellm",
  "custom",
]);

function providerEnv(env: Record<string, string | undefined>): LlmProvider {
  const raw = (env.LLM_PROVIDER ?? "openai").trim().toLowerCase();
  if (raw === "anthropic" || raw === "gemini") return raw;
  if (OPENAI_COMPAT_ALIASES.has(raw)) return "openai-compatible";
  return "openai";
}

function extraHeadersEnv(env: Record<string, string | undefined>): Record<string, string> {
  const raw = (env.LLM_EXTRA_HEADERS ?? "").trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const key = k.trim();
      if (!key || !/^[a-zA-Z0-9-]+$/.test(key)) continue;
      if (key.toLowerCase() === "content-type") continue;
      if (typeof v === "string" && v.trim()) {
        out[key] = v.trim();
      }
    }
    return out;
  } catch {
    return {};
  }
}

function resolveDefaultPaths(): {
  docsDir: string;
  landingFactsPath: string;
  indexCachePath: string;
} {
  // dist/src/config.js -> assistant/ -> repo root
  const assistantRoot = path.resolve(__dirname, "..", "..");
  const repoRoot = path.resolve(assistantRoot, "..");
  const defaultDocs = fs.existsSync("/data/docs/docs.json")
    ? "/data/docs"
    : path.join(repoRoot, "docs");
  const defaultLandingFacts = fs.existsSync(path.join(assistantRoot, "data", "landing-facts.json"))
    ? path.join(assistantRoot, "data", "landing-facts.json")
    : "/app/data/landing-facts.json";
  const defaultIndexCache = path.join(assistantRoot, "data", "knowledge-index.json");
  return {
    docsDir: defaultDocs,
    landingFactsPath: defaultLandingFacts,
    indexCachePath: defaultIndexCache,
  };
}

export function loadConfig(envOverride?: Record<string, string | undefined>): AssistantConfig {
  if (!envOverride) {
    const assistantRoot = path.resolve(__dirname, "..", "..");
    const repoRoot = path.resolve(assistantRoot, "..");
    loadDotEnvIfPresent(path.join(repoRoot, ".env"));
    loadDotEnvIfPresent(path.join(assistantRoot, ".env"));
  }

  const env = envOverride ?? process.env;
  const defaults = resolveDefaultPaths();
  const corsRaw =
    env.CORS_ORIGINS ??
    "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8083";

  return {
    host: (env.ASSISTANT_HOST ?? "0.0.0.0").trim(),
    port: numEnv(env, "ASSISTANT_PORT", 8081),
    docsDir: (env.DOCS_DIR ?? defaults.docsDir).trim(),
    landingFactsPath: (env.LANDING_FACTS_PATH ?? defaults.landingFactsPath).trim(),
    indexCachePath: (env.INDEX_CACHE_PATH ?? defaults.indexCachePath).trim(),
    typesafeApiKey: (env.TYPESAFE_API_KEY ?? "").trim(),
    typesafeBaseUrl: (
      env.TYPESAFE_BASE_URL ??
      env.TYPESAFE_SYSTEMONE_URL ??
      "https://api.typesafe.ai/v1/systemone"
    ).trim(),
    jevModel: (env.JEV_MODEL ?? env.TYPESAFE_JEV_MODEL ?? "jev-latest").trim(),
    jevTimeoutMs: numEnv(env, "JEV_TIMEOUT_MS", 5000),
    thresholds: {
      inScopeMin: numEnv(env, "JEV_IN_SCOPE_MIN", 0.6),
      groundingMin: numEnv(env, "JEV_GROUNDING_MIN", 0.5),
      greetingConfMin: numEnv(env, "JEV_GREETING_CONF_MIN", 0.7),
      injectionConfMin: numEnv(env, "JEV_INJECTION_CONF_MIN", 0.65),
      maxKept: numEnv(env, "RAG_MAX_KEPT", 5),
      rescueMin: numEnv(env, "JEV_RESCUE_MIN", 0.35),
    },
    ragTopK: numEnv(env, "RAG_TOP_K", 8),
    llmProvider: providerEnv(env),
    llmApiKey: (env.LLM_API_KEY ?? env.OPENAI_API_KEY ?? "").trim(),
    llmBaseUrl: (
      env.LLM_BASE_URL ??
      env.OPENAI_BASE_URL ??
      "https://api.openai.com/v1"
    ).trim(),
    llmModel: (env.LLM_MODEL ?? "gpt-4o-mini").trim(),
    llmExtraHeaders: extraHeadersEnv(env),
    llmTimeoutMs: numEnv(env, "LLM_TIMEOUT_MS", 15000),
    llmMaxTokens: numEnv(env, "LLM_MAX_TOKENS", 650),
    llmTemperature: numEnv(env, "LLM_TEMPERATURE", 0.2),
    corsOrigins: corsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    trustProxy: boolEnv(env, "TRUST_PROXY", true),
    rateLimitPerMin: numEnv(env, "RATE_LIMIT_PER_MIN", 20),
    rateLimitPerHour: numEnv(env, "RATE_LIMIT_PER_HOUR", 120),
    maxBodyBytes: numEnv(env, "MAX_BODY_BYTES", 16384),
    mockMode: boolEnv(env, "ASSISTANT_MOCK_MODE", false),
  };
}
