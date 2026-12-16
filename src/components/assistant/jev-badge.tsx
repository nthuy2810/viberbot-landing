"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { AssistantDecision, AssistantJevSummary } from "@/lib/assistant";
import { cn } from "@/lib/utils";

function badgeMeta(
  decision: AssistantDecision,
  sourcesCount: number,
): {
  dot: string;
  pillClass: string;
  label: string;
} {
  switch (decision) {
    case "answered":
      return {
        dot: "bg-emerald-400",
        pillClass: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-200",
        label: `Đã kiểm chứng Jev · ${sourcesCount} nguồn`,
      };
    case "greeting":
    case "thanks":
      return {
        dot: "bg-cyan-400",
        pillClass: "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-200",
        label: "Trả lời nhanh · Không gọi LLM",
      };
    case "out_of_scope":
    case "insufficient_evidence":
      return {
        dot: "bg-amber-400",
        pillClass: "border-amber-400/25 bg-amber-400/[0.08] text-amber-200",
        label:
          decision === "out_of_scope"
            ? "Ngoài phạm vi · Không gọi LLM"
            : "Chưa đủ căn cứ · Không gọi LLM",
      };
    case "blocked_injection":
    case "blocked_spam":
      return {
        dot: "bg-rose-400",
        pillClass: "border-rose-400/25 bg-rose-400/[0.08] text-rose-200",
        label: "Đã chặn yêu cầu · Không gọi LLM",
      };
    case "degraded":
    case "llm_unavailable":
      return {
        dot: "bg-amber-400",
        pillClass: "border-amber-400/25 bg-amber-400/[0.08] text-amber-200",
        label: "Chế độ tra cứu dự phòng",
      };
  }
}

function pct(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "—";
  return `${Math.round(val * 100)}%`;
}

export function JevBadge({
  decision,
  llmCalled,
  sourcesCount,
  jev,
  latencyMs,
  actions,
}: {
  decision: AssistantDecision;
  llmCalled: boolean;
  sourcesCount: number;
  jev: AssistantJevSummary;
  latencyMs: number;
  actions?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const meta = badgeMeta(decision, sourcesCount);

  useEffect(() => {
    if (expanded) {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [expanded]);

  return (
    <div className="mt-3 border-t border-white/[0.07] pt-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
            meta.pillClass,
          )}
        >
          <span className={cn("size-1.5 shrink-0 rounded-full", meta.dot)} />
          <span>{meta.label}</span>
        </span>

        <div className="flex items-center gap-1.5">
          {actions}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 font-mono text-[10.5px] text-[#8b95a7] transition hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-[#f4f7fb]"
            aria-expanded={expanded}
          >
            Chi tiết Jev
            {expanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>
        </div>
      </div>

      {expanded ? (
        <div
          ref={detailsRef}
          className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl border border-white/[0.08] bg-[#070a0f] px-3 py-2.5 font-mono text-[10.5px] text-[#8b95a7]"
        >
          <div>
            in_scope: <span className="text-[#f4f7fb]">{pct(jev.in_scope)}</span>
          </div>
          <div>
            intent:{" "}
            <span className="text-[#f4f7fb]">
              {jev.intent ?? "—"}
              {jev.intent_confidence !== null ? ` (${pct(jev.intent_confidence)})` : ""}
            </span>
          </div>
          <div>
            grounding:{" "}
            <span className="text-[#f4f7fb]">
              {jev.passages_kept}/{jev.candidates_evaluated} đoạn đạt
            </span>
          </div>
          <div>
            Gọi LLM:{" "}
            <span className={llmCalled ? "text-emerald-300" : "text-amber-300"}>
              {llmCalled ? "Có" : "Không"}
            </span>
          </div>
          <div>
            Độ trễ: <span className="text-[#f4f7fb]">{latencyMs} ms</span>
          </div>
          {jev.degraded_reason ? (
            <div className="text-amber-300">reason: {jev.degraded_reason}</div>
          ) : (
            <div>
              needs_human: <span className="text-[#f4f7fb]">{pct(jev.needs_human)}</span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
