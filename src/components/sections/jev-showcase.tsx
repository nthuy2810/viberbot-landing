"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, FileSearch, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { dispatchOpenAssistant } from "@/lib/assistant";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

export type JevScenarioId = "grounded" | "greeting" | "out_of_scope" | "insufficient";

export interface JevScenario {
  id: JevScenarioId;
  tabLabel: string;
  query: string;
  triage: {
    inScope: number;
    intent: "product_question" | "greeting" | "out_of_scope";
    confidence: number;
  };
  grounding: {
    topScore: number | null;
    keptCount: number;
    totalCount: number;
    sourceTitle?: string;
    sourceUrl?: string;
  };
  gateVerdict: string;
  llmCalled: boolean;
  tone: "emerald" | "cyan" | "amber";
  previewAnswer: string;
}

const SCENARIOS: JevScenario[] = [
  {
    id: "grounded",
    tabLabel: "Đúng tài liệu → Gọi LLM",
    query: "Cài ViberVN Bot trên Windows có cần cài Python không?",
    triage: {
      inScope: 0.97,
      intent: "product_question",
      confidence: 0.95,
    },
    grounding: {
      topScore: 0.94,
      keptCount: 2,
      totalCount: 6,
      sourceTitle: "Cài đặt",
      sourceUrl: `${DOCS_URL}/cai-dat-va-thiet-lap/cai-dat`,
    },
    gateVerdict: "Đạt cả 2 ngưỡng (in_scope ≥ 0.70 & grounding ≥ 0.65) → Cho phép gọi LLM",
    llmCalled: true,
    tone: "emerald",
    previewAnswer:
      "Không cần cài Python. Từ v0.9.8, ViberVN Bot dùng kiến trúc Rust GPUI kết hợp TypeScript Backend (Node.js tích hợp sẵn), không còn phụ thuộc Python hay uv.exe.",
  },
  {
    id: "greeting",
    tabLabel: "Chào hỏi → Template tức thì",
    query: "Xin chào bạn!",
    triage: {
      inScope: 0.92,
      intent: "greeting",
      confidence: 0.98,
    },
    grounding: {
      topScore: null,
      keptCount: 0,
      totalCount: 0,
    },
    gateVerdict: "intent == greeting → Trả lời bằng mẫu tức thì, tiết kiệm 100% chi phí LLM",
    llmCalled: false,
    tone: "cyan",
    previewAnswer:
      "Chào bạn! Mình là Trợ lý AI của ViberVN Bot. Bạn muốn hỏi về cài đặt, Team Studio, Bộ não ACP Agent hay cách mở trên điện thoại?",
  },
  {
    id: "out_of_scope",
    tabLabel: "Ngoài phạm vi → Chặn sớm",
    query: "Giá vàng SJC hôm nay bao nhiêu?",
    triage: {
      inScope: 0.08,
      intent: "out_of_scope",
      confidence: 0.96,
    },
    grounding: {
      topScore: null,
      keptCount: 0,
      totalCount: 0,
    },
    gateVerdict: "in_scope < 0.70 (0.08) → Từ chối lịch sự ngay tại Code Gate, không gọi LLM",
    llmCalled: false,
    tone: "amber",
    previewAnswer:
      "Mình chỉ hỗ trợ tra cứu thông tin và hướng dẫn sử dụng ViberVN Bot dựa trên tài liệu chính thức, nên không có dữ liệu giá vàng SJC.",
  },
  {
    id: "insufficient",
    tabLabel: "Thiếu căn cứ → Không bịa đặt",
    query: "ViberVN Bot có chạy trên HarmonyOS Next không?",
    triage: {
      inScope: 0.84,
      intent: "product_question",
      confidence: 0.89,
    },
    grounding: {
      topScore: 0.21,
      keptCount: 0,
      totalCount: 6,
    },
    gateVerdict: "0/6 đoạn đạt grounding ≥ 0.65 → Chặn LLM, báo rõ tài liệu chưa đề cập",
    llmCalled: false,
    tone: "amber",
    previewAnswer:
      "Tài liệu chính thức hiện tại chưa đề cập việc hỗ trợ HarmonyOS Next (hiện hỗ trợ Windows 11, macOS 13+, Linux x64/arm64 và trình duyệt WebAssembly).",
  },
];

function toneClasses(tone: JevScenario["tone"]) {
  if (tone === "emerald") {
    return {
      badge: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
      dot: "bg-emerald-400",
      border: "border-emerald-400/35",
    };
  }
  if (tone === "cyan") {
    return {
      badge: "border-cyan-400/35 bg-cyan-400/12 text-cyan-200",
      dot: "bg-cyan-400",
      border: "border-cyan-400/35",
    };
  }
  return {
    badge: "border-amber-400/35 bg-amber-400/12 text-amber-200",
    dot: "bg-amber-400",
    border: "border-amber-400/35",
  };
}

export function JevShowcase() {
  const [activeId, setActiveId] = useState<JevScenarioId>("grounded");
  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];
  const tone = toneClasses(active.tone);

  return (
    <section id="jev-gate" className="scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Kiến trúc Jev + LLM"
          accent="cyan"
          title={
            <>
              Trợ lý AI kiểm chứng bằng <span className="text-gradient">Jev Decision Gate</span>,
              không trả lời bừa
            </>
          }
          desc="Mọi câu hỏi đi qua hai bộ phân loại song song của TypeSafe Jev (Triage + Grounding) và cổng quy tắc cứng trước khi chạm tới LLM — sai phạm vi hoặc thiếu căn cứ sẽ dừng ngay."
          center
        />

        {/* Scenario Selector */}
        <div
          role="tablist"
          aria-label="Kịch bản kiểm chứng Jev Decision Gate"
          className="mx-auto mb-8 flex max-w-4xl flex-wrap items-center justify-center gap-2"
        >
          {SCENARIOS.map((item) => {
            const selected = item.id === active.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-xs font-medium transition sm:text-[13px]",
                  selected
                    ? "border-cyan-400/45 bg-cyan-400/[0.12] text-[#f4f7fb] shadow-[inset_0_1px_0_rgba(165,243,252,0.16)]"
                    : "border-white/[0.08] bg-[#121620] text-[#8b95a7] hover:border-white/[0.16] hover:text-[#f4f7fb]",
                )}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* 3-stage Decision Preview */}
        <div className="surface-panel rounded-3xl p-5 sm:p-7" aria-live="polite">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div className="min-w-0">
              <div className="kicker-mono text-[#8b95a7]">Câu hỏi đầu vào</div>
              <div className="mt-1 text-base font-semibold text-[#f4f7fb] sm:text-lg">
                “{active.query}”
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                dispatchOpenAssistant({ prompt: active.query, autoSend: true })
              }
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-[#03130d] transition hover:bg-emerald-300"
            >
              <Sparkles className="size-3.5" />
              <span>Thử hỏi thật trong Trợ lý AI</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Stage 1: Jev Parallel Triage + Grounding */}
            <div className="surface-card rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-cyan-300">
                  <FileSearch className="size-4" />
                  1. Jev Triage + Grounding
                </span>
                <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#8b95a7]">
                  Song song
                </span>
              </div>
              <div className="space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between rounded-lg bg-[#0b0e14] px-3 py-2">
                  <span className="text-[#8b95a7]">in_scope</span>
                  <span className="font-semibold text-[#f4f7fb]">
                    {active.triage.inScope.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#0b0e14] px-3 py-2">
                  <span className="text-[#8b95a7]">intent</span>
                  <span className="text-[#f4f7fb]">
                    {active.triage.intent} ({Math.round(active.triage.confidence * 100)}%)
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#0b0e14] px-3 py-2">
                  <span className="text-[#8b95a7]">grounding</span>
                  <span className="text-[#f4f7fb]">
                    {active.grounding.topScore !== null
                      ? `${active.grounding.topScore.toFixed(2)} (${active.grounding.keptCount}/${active.grounding.totalCount} đoạn)`
                      : "— (Bỏ qua)"}
                  </span>
                </div>
              </div>
            </div>

            {/* Stage 2: Code Gate */}
            <div className={cn("surface-card rounded-2xl border p-4 sm:p-5", tone.border)}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f4f7fb]">
                  {active.llmCalled ? (
                    <ShieldCheck className="size-4 text-emerald-300" />
                  ) : (
                    <ShieldAlert className="size-4 text-amber-300" />
                  )}
                  2. Cổng quyết định (Code Gate)
                </span>
              </div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium",
                    tone.badge,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", tone.dot)} />
                  llm_called: {active.llmCalled ? "Có" : "Không"}
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-[#d0d6e0]">
                {active.gateVerdict}
              </p>
              <div className="mt-3 font-mono text-[11px] text-[#8b95a7]">
                Ngưỡng cứng: in_scope ≥ 0.70 · grounding ≥ 0.65
              </div>
            </div>

            {/* Stage 3: Output */}
            <div className="surface-card rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-emerald-300">
                  <CheckCircle2 className="size-4" />
                  3. Phản hồi tới người dùng
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-[#d0d6e0]">
                {active.previewAnswer}
              </p>
              {active.grounding.sourceUrl ? (
                <a
                  href={active.grounding.sourceUrl}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/[0.08] px-2.5 py-1 font-mono text-[11px] text-emerald-200 transition hover:bg-emerald-400/[0.15]"
                >
                  Nguồn: {active.grounding.sourceTitle} →
                </a>
              ) : (
                <div className="mt-3 font-mono text-[11px] text-[#8b95a7]">
                  Không bịa đặt · Tiết kiệm chi phí LLM
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
