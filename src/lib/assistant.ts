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

export interface OpenAssistantDetail {
  /** Câu hỏi điền sẵn vào ô nhập hoặc gửi ngay */
  prompt?: string;
  /** true = mở panel và tự động gửi ngay (dùng cho Hero Command Bar / Jev Showcase) */
  autoSend?: boolean;
  /** Tương thích ngược với call-site truyền chuỗi trực tiếp */
  question?: string;
}

export function dispatchOpenAssistant(input?: string | OpenAssistantDetail): void {
  if (typeof window === "undefined") return;
  const detail: OpenAssistantDetail =
    typeof input === "string"
      ? { prompt: input, autoSend: true, question: input }
      : input ?? {};
  window.dispatchEvent(new CustomEvent<OpenAssistantDetail>(OPEN_ASSISTANT_EVENT, { detail }));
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
