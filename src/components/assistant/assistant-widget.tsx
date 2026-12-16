"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BotMessageSquare,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import {
  fetchAssistantHealth,
  OPEN_ASSISTANT_EVENT,
  streamAssistantMessage,
  type AssistantHealth,
  type ChatHistoryTurn,
  type OpenAssistantDetail,
} from "@/lib/assistant";
import { cn } from "@/lib/utils";
import { MessageBubble, type UiMessage } from "./message-bubble";

const INITIAL_SUGGESTIONS = [
  "Cài ViberVN Bot trên Windows có cần Python không?",
  "Team Studio gồm những thành phần nào?",
  "Cách gắn Claude Code hoặc Gemini CLI làm bộ não?",
  "Mở ViberVN Bot trên điện thoại qua Cloudflare Tunnel?",
];

function createSessionId(): string {
  return `web_${Math.random().toString(36).slice(2, 10)}`;
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<AssistantHealth | null>(null);
  const [sessionId, setSessionId] = useState(createSessionId);
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<UiMessage[]>(messages);
  const loadingRef = useRef(loading);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    let live = true;
    fetchAssistantHealth().then((h) => {
      if (live) setHealth(h);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, open]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const submitQuery = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || loadingRef.current) return;

      const userMsg: UiMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: text,
      };
      const botId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const placeholderBot: UiMessage = {
        id: botId,
        role: "assistant",
        content: "",
        streaming: true,
      };

      const history: ChatHistoryTurn[] = messagesRef.current
        .filter((m) => !m.error && !m.streaming && m.content.trim().length > 0)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));

      setMessages((prev) => [...prev, userMsg, placeholderBot]);
      setInput("");
      setLastFailedQuery(null);
      setLoading(true);
      loadingRef.current = true;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamAssistantMessage({
          message: text,
          history,
          sessionId,
          signal: controller.signal,
          onDelta: (chunk) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, content: m.content + chunk } : m)),
            );
          },
          onDone: (response) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botId
                  ? {
                      ...m,
                      content: response.answer || m.content,
                      response,
                      streaming: false,
                    }
                  : m,
              ),
            );
          },
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          setMessages((prev) =>
            prev
              .map((m) => (m.id === botId ? { ...m, streaming: false } : m))
              .filter((m) => m.id !== botId || m.content.trim().length > 0),
          );
          return;
        }
        const msg =
          err instanceof Error
            ? err.message
            : "Không thể kết nối tới Trợ lý AI. Vui lòng thử lại sau.";
        setLastFailedQuery(text);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  content: m.content.trim() ? `${m.content}\n\n${msg}` : msg,
                  streaming: false,
                  error: true,
                }
              : m,
          ),
        );
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [sessionId],
  );

  useEffect(() => {
    const onOpen = (evt: Event) => {
      setOpen(true);
      const custom = evt as CustomEvent<OpenAssistantDetail>;
      const rawPrompt = custom.detail?.prompt ?? custom.detail?.question;
      const trimmed = rawPrompt?.trim();
      if (!trimmed) return;

      if (custom.detail?.autoSend === false) {
        setInput(trimmed);
        setTimeout(() => inputRef.current?.focus(), 60);
      } else {
        void submitQuery(trimmed);
      }
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
  }, [submitQuery]);

  function handleReset() {
    abortRef.current?.abort();
    loadingRef.current = false;
    setLoading(false);
    setMessages([]);
    setInput("");
    setLastFailedQuery(null);
    setSessionId(createSessionId());
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading) {
        void submitQuery(input);
      }
    }
  }

  const healthDotClass =
    health?.status === "ok"
      ? "bg-emerald-400"
      : health?.status === "degraded"
        ? "bg-amber-400"
        : "bg-emerald-400/70";

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Đóng Trợ lý AI ViberVN Bot" : "Mở Trợ lý AI ViberVN Bot"}
        aria-expanded={open}
        className={cn(
          "fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2 rounded-full border border-emerald-400/40 bg-[#0b0e14]/95 px-4 text-sm font-semibold text-[#f4f7fb] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_40px_-10px_rgba(16,185,129,0.55)] backdrop-blur-xl transition hover:border-emerald-300/70 hover:bg-[#121620] sm:bottom-5 sm:right-5",
          open && "hidden sm:inline-flex",
        )}
      >
        {open ? (
          <>
            <X className="size-4 text-emerald-300" />
            <span>Đóng</span>
          </>
        ) : (
          <>
            <span className="relative flex size-2">
              <span
                className={cn(
                  "animate-ping absolute inline-flex h-full w-full rounded-full opacity-60",
                  healthDotClass,
                )}
              />
              <span className={cn("relative inline-flex size-2 rounded-full", healthDotClass)} />
            </span>
            <BotMessageSquare className="size-4 text-emerald-300" />
            <span>Hỏi AI</span>
          </>
        )}
      </button>

      {/* Assistant Chat Panel */}
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trợ lý AI ViberVN Bot"
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-[#0b0e14] pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:bottom-20 sm:right-5 sm:h-[min(640px,calc(100dvh-6.5rem))] sm:w-[432px] sm:max-w-[calc(100vw-2.5rem)] sm:rounded-2xl sm:border sm:border-white/[0.12] sm:bg-[#0b0e14]/96 sm:pb-0 sm:backdrop-blur-xl sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_80px_-20px_rgba(0,0,0,0.9)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e121b] px-4 py-3 sm:rounded-t-2xl">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-400/12 text-emerald-300 shadow-[inset_0_1px_0_rgba(167,243,208,0.16)]">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#f4f7fb]">
                  Trợ lý AI ViberVN Bot
                </div>
                <div className="truncate text-[11px] text-[#8b95a7]">
                  Hỗ trợ tra cứu tài liệu & hướng dẫn
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Cuộc trò chuyện mới"
                aria-label="Cuộc trò chuyện mới"
                className="grid size-10 place-items-center rounded-xl text-[#8b95a7] transition hover:bg-white/[0.06] hover:text-[#f4f7fb] sm:size-8"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Đóng (Esc)"
                aria-label="Đóng khung Trợ lý AI"
                className="grid size-10 place-items-center rounded-xl text-[#8b95a7] transition hover:bg-white/[0.06] hover:text-[#f4f7fb] sm:size-8"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Messages area */}
          <div
            ref={scrollRef}
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4 [scrollbar-color:rgba(255,255,255,0.18)_transparent] [scrollbar-width:thin]"
          >
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/[0.08] bg-[#121620] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <p className="text-[13.5px] leading-relaxed text-[#d0d6e0]">
                    Chào bạn! Hãy hỏi bất kỳ điều gì về{" "}
                    <strong className="text-[#f4f7fb]">ViberVN Bot</strong> (cài đặt, Team
                    Studio, Bộ não ACP Agent, xuất file, VietQR, mở trên điện thoại…). Mình trả
                    lời theo tài liệu chính thức và đính kèm trang hướng dẫn liên quan để bạn tra
                    cứu nhanh.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8b95a7]">
                    Câu hỏi gợi ý
                  </div>
                  <div className="flex flex-col gap-2">
                    {INITIAL_SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void submitQuery(q)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#121620]/90 px-3.5 py-2.5 text-left text-[13px] text-[#d0d6e0] transition hover:border-emerald-400/40 hover:bg-[#181e2c] hover:text-[#f4f7fb]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  onSuggestionClick={(q) => void submitQuery(q)}
                  onRetry={
                    m.error && lastFailedQuery
                      ? () => void submitQuery(lastFailedQuery)
                      : undefined
                  }
                />
              ))
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-white/[0.08] bg-[#080a0f] p-3 sm:rounded-b-2xl">
            <div className="flex items-end gap-2 rounded-xl border border-white/[0.11] bg-[#121620] p-1.5 focus-within:border-emerald-400/50">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Hỏi về cài đặt, Team Studio, ACP..."
                aria-label="Nhập câu hỏi cho Trợ lý AI ViberVN Bot"
                className="max-h-28 min-h-[38px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[13px] leading-snug text-[#f4f7fb] placeholder:text-[#8b95a7] focus:outline-none"
              />
              {loading ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  title="Dừng trả lời"
                  aria-label="Dừng trả lời"
                  className="grid size-11 shrink-0 place-items-center rounded-lg border border-white/[0.14] bg-white/[0.08] text-[#f4f7fb] transition hover:border-rose-400/45 hover:bg-rose-500/20 hover:text-rose-200 sm:size-9"
                >
                  <Square className="size-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={input.trim().length === 0}
                  onClick={() => void submitQuery(input)}
                  aria-label="Gửi câu hỏi"
                  className="grid size-11 shrink-0 place-items-center rounded-lg bg-emerald-400 text-[#03130d] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 sm:size-9"
                >
                  <SendHorizontal className="size-4" />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 text-[10.5px] text-[#8b95a7]">
              <span>Enter để gửi · Shift+Enter xuống dòng · Esc để đóng</span>
              {input.length >= 850 ? (
                <span className="font-mono text-amber-300">{input.length}/1000</span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
