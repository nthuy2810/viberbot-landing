"use client";

import { BookOpen, ExternalLink } from "lucide-react";
import type { AssistantChatResponse } from "@/lib/assistant";
import { JevBadge } from "./jev-badge";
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
        <div className="max-w-[85%] rounded-2xl rounded-br-md border border-emerald-400/25 bg-emerald-400/15 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#f4f7fb] break-words">
          {message.content}
        </div>
      </div>
    );
  }

  const res = message.response;

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[94%] rounded-2xl rounded-bl-md border border-white/[0.08] bg-[#111621] px-3.5 py-3 shadow-sm">
        <MarkdownLite text={message.content} />

        {message.error && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2.5 inline-flex items-center rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
          >
            Thử lại
          </button>
        ) : null}

        {res && res.sources.length > 0 ? (
          <div className="mt-3 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8b95a7]">
              Nguồn tham khảo
            </div>
            <div className="flex flex-wrap gap-1.5">
              {res.sources
                .filter((src) => isSafeSourceUrl(src.url))
                .map((src) => (
                  <a
                    key={`${src.url}-${src.section}`}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex max-w-full items-center gap-1.5 rounded-lg border border-white/[0.09] bg-[#0b0e14] px-2.5 py-1.5 text-[11.5px] text-[#cbd5e1] transition hover:border-emerald-400/40 hover:bg-[#171f2e] hover:text-[#f4f7fb]"
                  >
                    <BookOpen className="size-3 shrink-0 text-emerald-400" />
                    <span className="truncate font-medium">{src.title}</span>
                    {src.section ? (
                      <span className="hidden truncate text-[#8b95a7] sm:inline">
                        · {src.section}
                      </span>
                    ) : null}
                    <ExternalLink className="size-2.5 shrink-0 text-[#8b95a7] transition group-hover:text-emerald-300" />
                  </a>
                ))}
            </div>
          </div>
        ) : null}

        {res && res.suggested_questions.length > 0 && onSuggestionClick ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {res.suggested_questions.slice(0, 3).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSuggestionClick(q)}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-left text-[11.5px] text-[#cbd5e1] transition hover:border-emerald-400/35 hover:bg-emerald-400/[0.08] hover:text-[#f4f7fb]"
              >
                {q}
              </button>
            ))}
          </div>
        ) : null}

        {res ? (
          <JevBadge
            decision={res.decision}
            llmCalled={res.llm_called}
            sourcesCount={res.sources.length}
            jev={res.jev}
            latencyMs={res.meta.latency_ms}
          />
        ) : null}
      </div>
    </div>
  );
}
