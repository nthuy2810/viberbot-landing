"use client";

import { ArrowUpRight, BookOpen } from "lucide-react";
import type { AssistantChatResponse } from "@/lib/assistant";
import { CopyButton } from "./copy-button";
import { MarkdownLite } from "./markdown-lite";

function isSafeSourceUrl(url: string): boolean {
  const trimmed = url.trim();
  return (trimmed.startsWith("/") && !trimmed.startsWith("//")) || trimmed.startsWith("https://");
}

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: AssistantChatResponse;
  streaming?: boolean;
  error?: boolean;
}

export function MessageBubble({
  message,
  onSuggestionClick,
  onRetry,
}: {
  message: UiMessage;
  onSuggestionClick?: (q: string) => void;
  onRetry?: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] break-words rounded-2xl rounded-br-md border border-emerald-400/30 bg-emerald-400/15 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#f4f7fb] shadow-[inset_0_1px_0_rgba(167,243,208,0.12)]">
          {message.content}
        </div>
      </div>
    );
  }

  const res = message.response;
  const safeSources = res ? res.sources.filter((src) => isSafeSourceUrl(src.url)) : [];
  const suggestions = res?.suggested_questions ?? [];

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[96%] rounded-2xl rounded-bl-md border border-white/[0.09] bg-[#121620] px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        {message.streaming && !message.content ? (
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
              Đang soạn câu trả lời...
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-2.5 w-11/12 animate-pulse rounded bg-white/[0.07]" />
              <div className="h-2.5 w-2/3 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
        ) : (
          <div>
            <MarkdownLite text={message.content} />
            {message.streaming ? (
              <span
                aria-hidden="true"
                className="mt-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-emerald-400/80"
              />
            ) : null}
          </div>
        )}

        {message.error && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2.5 inline-flex items-center rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
          >
            Thử lại
          </button>
        ) : null}

        {!message.streaming && safeSources.length > 0 ? (
          <div className="mt-3 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8b95a7]">
              Tài liệu liên quan
            </div>
            <div className="grid gap-1.5">
              {safeSources.map((src) => (
                <a
                  key={`${src.url}-${src.section}`}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-2.5 rounded-xl border border-white/10 bg-[#0b0e14] px-3 py-2 text-xs transition hover:border-emerald-400/45 hover:bg-[#181e2c]"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <BookOpen className="mt-0.5 size-3.5 shrink-0 text-emerald-300" />
                    <div className="min-w-0">
                      <div className="font-medium leading-snug text-[#f4f7fb]">{src.title}</div>
                      {src.section ? (
                        <div className="mt-0.5 text-[11px] leading-snug text-[#8b95a7]">
                          {src.section}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-[#8b95a7] transition group-hover:text-emerald-300" />
                </a>
              ))}
            </div>
          </div>
        ) : null}

        {!message.streaming && suggestions.length > 0 && onSuggestionClick ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {suggestions.slice(0, 3).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSuggestionClick(q)}
                className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 text-left text-[11.5px] text-[#d0d6e0] transition hover:border-emerald-400/40 hover:bg-emerald-400/[0.09] hover:text-[#f4f7fb]"
              >
                {q}
              </button>
            ))}
          </div>
        ) : null}

        {!message.streaming && !message.error && message.content ? (
          <div className="mt-2.5 flex justify-end border-t border-white/[0.06] pt-2">
            <CopyButton text={message.content} ariaLabel="Sao chép câu trả lời" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
