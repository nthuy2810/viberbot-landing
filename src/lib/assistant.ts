import { ASSISTANT_CHAT_URL, ASSISTANT_HEALTH_URL } from "./site";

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

export interface AssistantSource {
  title: string;
  section: string;
  url: string;
  grounding?: number;
  snippet: string;
}

export interface AssistantJevSummary {
  in_scope: number | null;
  intent: string | null;
  intent_confidence: number | null;
  needs_human: number | null;
  candidates_evaluated: number;
  passages_kept: number;
  degraded_reason: string | null;
}

export interface AssistantChatResponse {
  answer: string;
  decision: AssistantDecision;
  llm_called: boolean;
  degraded: boolean;
  sources: AssistantSource[];
  suggested_questions: string[];
  jev: AssistantJevSummary;
  meta: {
    request_id: string;
    latency_ms: number;
    jev_latency_ms: number;
    llm_latency_ms: number;
  };
}

export interface AssistantHealth {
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
    provider: string;
    model: string;
  };
}

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export const OPEN_ASSISTANT_EVENT = "viberbot:open-assistant";

export function dispatchOpenAssistant(initialQuestion?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_ASSISTANT_EVENT, { detail: { question: initialQuestion } }),
  );
}

export async function fetchAssistantHealth(): Promise<AssistantHealth | null> {
  try {
    const res = await fetch(ASSISTANT_HEALTH_URL, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as AssistantHealth;
  } catch {
    return null;
  }
}

export async function sendAssistantMessage(params: {
  message: string;
  history: ChatHistoryTurn[];
  sessionId: string;
  signal?: AbortSignal;
}): Promise<AssistantChatResponse> {
  const res = await fetch(ASSISTANT_CHAT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: params.message,
      history: params.history.slice(-6),
      session_id: params.sessionId,
    }),
    signal: params.signal,
  });

  if (!res.ok) {
    let errorMsg = "Không thể kết nối tới Trợ lý AI. Vui lòng thử lại sau.";
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody.message) errorMsg = errBody.message;
    } catch {
      // Keep default Vietnamese message
    }
    throw new Error(errorMsg);
  }

  return (await res.json()) as AssistantChatResponse;
}
