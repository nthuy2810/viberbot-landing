"use client";

import { Sparkles } from "lucide-react";
import { dispatchOpenAssistant } from "@/lib/assistant";
import { cn } from "@/lib/utils";

export function OpenAssistantButton({
  label = "Hỏi Trợ lý AI",
  question,
  className,
}: {
  label?: string;
  question?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => dispatchOpenAssistant(question)}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/[0.08] px-4 py-2 text-sm font-medium text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-400/[0.15] hover:text-[#f4f7fb]",
        className,
      )}
    >
      <Sparkles className="size-3.5 text-emerald-300" />
      <span>{label}</span>
    </button>
  );
}
