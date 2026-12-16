"use client";

import { Sparkles } from "lucide-react";
import { dispatchOpenAssistant } from "@/lib/assistant";
import { cn } from "@/lib/utils";

export function OpenAssistantButton({
  label = "Hỏi Trợ lý AI",
  prompt,
  autoSend = true,
  question,
  className,
}: {
  label?: string;
  prompt?: string;
  autoSend?: boolean;
  question?: string;
  className?: string;
}) {
  const effectivePrompt = prompt ?? question;

  return (
    <button
      type="button"
      onClick={() =>
        dispatchOpenAssistant(
          effectivePrompt ? { prompt: effectivePrompt, autoSend } : undefined,
        )
      }
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/[0.09] px-4 py-2 text-sm font-medium text-emerald-200 shadow-[inset_0_1px_0_rgba(167,243,208,0.12)] transition hover:border-emerald-300/65 hover:bg-emerald-400/[0.16] hover:text-[#f4f7fb]",
        className,
      )}
    >
      <Sparkles className="size-3.5 text-emerald-300" />
      <span>{label}</span>
    </button>
  );
}
