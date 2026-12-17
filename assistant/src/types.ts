export type JevIntent =
  | "product_question"
  | "greeting"
  | "thanks"
  | "out_of_scope"
  | "prompt_injection"
  | "spam";

export type AssistantDecision =
  | "answered"
  | "greeting"
  | "thanks"
  | "out_of_scope"
  | "insufficient_evidence"
  | "blocked_injection"
  | "blocked_spam"
  | "degraded"
  | "llm_unavailable";

export type LlmProvider = "openai" | "openai-compatible" | "anthropic" | "gemini";

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatHistoryItem[];
  session_id?: string;
  stream?: boolean;
}

export interface AssistantSource {
  title: string;
  section: string;
  url: string;
  grounding?: number;
  snippet: string;
}

export interface JevSummary {
  in_scope: number | null;
  intent: JevIntent | null;
  intent_confidence: number | null;
  needs_human: number | null;
  candidates_evaluated: number;
  passages_kept: number;
  degraded_reason: string | null;
}

export interface ChatResponse {
  answer: string;
  decision: AssistantDecision;
  llm_called: boolean;
  degraded: boolean;
  sources: AssistantSource[];
  suggested_questions: string[];
  jev: JevSummary;
  meta: {
    request_id: string;
    latency_ms: number;
    jev_latency_ms: number;
    llm_latency_ms: number;
  };
}

export type InternalChatResult = ChatResponse;

export interface PublicChatSource {
  title: string;
  section: string;
  url: string;
}

export interface PublicChatResponse {
  answer: string;
  sources: PublicChatSource[];
  suggested_questions?: string[];
}

export interface PublicHealthResponse {
  status: "ok" | "degraded";
  ready: boolean;
}

export type SseChatEvent =
  | { event: "delta"; data: { text: string } }
  | { event: "done"; data: PublicChatResponse }
  | { event: "error"; data: { message: string } };

export interface LlmStreamCallbacks {
  onDelta: (text: string) => void;
  signal?: AbortSignal;
}

export interface LlmGenerateInput {
  query: string;
  keptPassages: GroundedPassage[];
  needsHuman: boolean;
  history?: ChatHistoryItem[];
}

export interface HealthResponse {
  status: "ok" | "degraded";
  mode: "live" | "degraded" | "mock";
  index: {
    ready: boolean;
    docs_pages: number;
    chunks: number;
    built_at: string;
  };
  jev: {
    configured: boolean;
    model: string;
  };
  llm: {
    configured: boolean;
    provider: LlmProvider;
    model: string;
  };
}

export interface KnowledgeChunk {
  id: string;
  sourceType: "docs" | "landing";
  slug: string;
  url: string;
  group: string;
  title: string;
  section: string;
  content: string;
  snippet: string;
  tokensAccented: string[];
  tokensAscii: string[];
  titleTokensAscii: string[];
  lenAccented: number;
  lenAscii: number;
}

export interface KnowledgeIndex {
  version: string;
  builtAt: string;
  docsPagesCount: number;
  chunksCount: number;
  avgLenAccented: number;
  avgLenAscii: number;
  dfAccented: Record<string, number>;
  dfAscii: Record<string, number>;
  validUrls: string[];
  chunks: KnowledgeChunk[];
}

export interface RankedChunk {
  chunk: KnowledgeChunk;
  score: number;
}

export interface GroundedPassage {
  chunk: KnowledgeChunk;
  bm25Score: number;
  grounding: number;
}

export interface JevTriageResult {
  inScope: number;
  intent: JevIntent;
  intentConfidence: number;
  needsHuman: number;
}

export interface JevClient {
  readonly configured: boolean;
  readonly model: string;
  triage(input: {
    query: string;
    recentUserTurns: string[];
  }): Promise<JevTriageResult>;
  ground(input: {
    query: string;
    passages: Array<{
      id: string;
      title: string;
      section: string;
      url: string;
      content: string;
    }>;
  }): Promise<Record<string, number>>;
}

export interface LlmClient {
  readonly configured: boolean;
  readonly provider: LlmProvider | "mock";
  readonly model: string;
  generate(input: LlmGenerateInput): Promise<{ text: string; inputTokens?: number; outputTokens?: number }>;
  generateStream?(
    input: LlmGenerateInput,
    callbacks: LlmStreamCallbacks,
  ): Promise<{ text: string; inputTokens?: number; outputTokens?: number }>;
}

export interface DecisionThresholds {
  inScopeMin: number;
  groundingMin: number;
  greetingConfMin: number;
  injectionConfMin: number;
  maxKept: number;
  rescueMin?: number;
}

export type RouteThresholds = DecisionThresholds;

export interface RouteInput {
  query: string;
  bm25Candidates: RankedChunk[];
  triage: JevTriageResult | null;
  groundingScores: Record<string, number> | null;
  degradedReason: string | null;
  thresholds: DecisionThresholds;
}

export interface RouteOutcome {
  decision: Exclude<AssistantDecision, "llm_unavailable">;
  callLlm: boolean;
  keptPassages: GroundedPassage[];
  fallbackSources: AssistantSource[];
  rescued?: boolean;
}

export interface AssistantConfig {
  host: string;
  port: number;
  docsDir: string;
  landingFactsPath: string;
  indexCachePath: string;
  typesafeApiKey: string;
  typesafeBaseUrl: string;
  jevModel: string;
  jevTimeoutMs: number;
  thresholds: DecisionThresholds;
  ragTopK: number;
  llmProvider: LlmProvider;
  llmApiKey: string;
  llmBaseUrl: string;
  llmModel: string;
  llmExtraHeaders: Record<string, string>;
  llmTimeoutMs: number;
  llmMaxTokens: number;
  llmTemperature: number;
  corsOrigins: string[];
  trustProxy: boolean;
  rateLimitPerMin: number;
  rateLimitPerHour: number;
  maxBodyBytes: number;
  mockMode: boolean;
}
