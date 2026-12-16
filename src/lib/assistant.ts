import { ASSISTANT_CHAT_URL, ASSISTANT_HEALTH_URL } from "./site";

export interface AssistantSource {
  title: string;
  section: string;
  url: string;
}

export interface AssistantChatResponse {
  answer: string;
  sources: AssistantSource[];
  suggested_questions?: string[];
}

export interface AssistantHealth {
  status: "ok" | "degraded";
  ready: boolean;
}

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export const OPEN_ASSISTANT_EVENT = "viberbot:open-assistant";

export interface OpenAssistantDetail {
  /** Câu hỏi điền sẵn vào ô nhập hoặc gửi ngay */
  prompt?: string;
  /** true = mở panel và tự động gửi ngay (dùng cho Hero Command Bar) */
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

async function parseErrorMessage(res: Response): Promise<string> {
  let errorMsg = "Không thể kết nối tới Trợ lý AI. Vui lòng thử lại sau.";
  try {
    const errBody = (await res.json()) as { message?: string };
    if (errBody.message) errorMsg = errBody.message;
  } catch {
    // Keep default Vietnamese message
  }
  return errorMsg;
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
      stream: false,
    }),
    signal: params.signal,
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  return (await res.json()) as AssistantChatResponse;
}

function parseSseFrame(block: string): { event: string; data: string } | null {
  const lines = block.split(/\r?\n/);
  let eventName = "message";
  const dataLines: string[] = [];
  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;
    const colonIdx = line.indexOf(":");
    const field = colonIdx >= 0 ? line.slice(0, colonIdx) : line;
    let value = colonIdx >= 0 ? line.slice(colonIdx + 1) : "";
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") {
      eventName = value;
    } else if (field === "data") {
      dataLines.push(value);
    }
  }
  if (dataLines.length === 0) return null;
  return { event: eventName, data: dataLines.join("\n") };
}

export async function streamAssistantMessage(params: {
  message: string;
  history: ChatHistoryTurn[];
  sessionId: string;
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
  onDone: (final: AssistantChatResponse) => void;
}): Promise<AssistantChatResponse> {
  const res = await fetch(ASSISTANT_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      message: params.message,
      history: params.history.slice(-6),
      session_id: params.sessionId,
      stream: true,
    }),
    signal: params.signal,
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  const contentType = res.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("text/event-stream") || !res.body) {
    const data = (await res.json()) as AssistantChatResponse;
    if (data.answer) params.onDelta(data.answer);
    params.onDone(data);
    return data;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let accumulated = "";
  let donePayload: AssistantChatResponse | null = null;

  const processFrame = (block: string) => {
    const frame = parseSseFrame(block);
    if (!frame || !frame.data || frame.data === "[DONE]") return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(frame.data) as Record<string, unknown>;
    } catch {
      return;
    }

    if (frame.event === "delta") {
      const text = typeof parsed.text === "string" ? parsed.text : "";
      if (text) {
        accumulated += text;
        params.onDelta(text);
      }
    } else if (frame.event === "done") {
      const finalObj: AssistantChatResponse = {
        answer: typeof parsed.answer === "string" ? parsed.answer : accumulated,
        sources: Array.isArray(parsed.sources) ? (parsed.sources as AssistantChatResponse["sources"]) : [],
        suggested_questions: Array.isArray(parsed.suggested_questions)
          ? (parsed.suggested_questions as string[])
          : undefined,
      };
      donePayload = finalObj;
      params.onDone(finalObj);
    } else if (frame.event === "error") {
      const msg =
        typeof parsed.message === "string" && parsed.message
          ? parsed.message
          : "Không thể hoàn tất câu trả lời. Vui lòng thử lại sau.";
      throw new Error(msg);
    }
  };

  try {
    while (true) {
      if (params.signal?.aborted) {
        await reader.cancel().catch(() => {});
        throw new DOMException("Aborted", "AbortError");
      }
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let sepMatch: RegExpExecArray | null;
      while ((sepMatch = /\r?\n\r?\n/.exec(buffer)) !== null) {
        const block = buffer.slice(0, sepMatch.index);
        buffer = buffer.slice(sepMatch.index + sepMatch[0].length);
        processFrame(block);
      }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      processFrame(buffer);
    }
  } finally {
    reader.releaseLock();
  }

  if (donePayload) return donePayload;

  const fallback: AssistantChatResponse = {
    answer: accumulated,
    sources: [],
  };
  params.onDone(fallback);
  return fallback;
}
