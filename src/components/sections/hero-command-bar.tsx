"use client";

import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { dispatchOpenAssistant } from "@/lib/assistant";

const QUICK_PROMPTS = [
  {
    label: "Windows có cần Python?",
    prompt: "Cài ViberVN Bot trên Windows có cần Python không?",
  },
  {
    label: "Team Studio 3 cột",
    prompt: "Team Studio gồm những thành phần nào?",
  },
  {
    label: "Gắn Claude Code / Gemini CLI",
    prompt: "Cách gắn Claude Code hoặc Gemini CLI làm bộ não?",
  },
  {
    label: "Mở trên điện thoại",
    prompt: "Mở ViberVN Bot trên điện thoại qua Cloudflare Tunnel?",
  },
];

export function HeroCommandBar() {
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      dispatchOpenAssistant();
      return;
    }
    dispatchOpenAssistant({ prompt: trimmed, autoSend: true });
    setQuery("");
  }

  return (
    <div className="mt-8 w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="surface-panel flex items-center gap-2 rounded-2xl p-1.5 pl-3.5 transition focus-within:border-emerald-400/50"
      >
        <Sparkles className="size-4 shrink-0 text-emerald-300" aria-hidden />
        <input
          type="text"
          value={query}
          maxLength={400}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hỏi nhanh Trợ lý AI (ví dụ: Team Studio, ACP Agent, VietQR...)"
          aria-label="Hỏi nhanh Trợ lý AI ViberVN Bot"
          className="min-w-0 flex-1 bg-transparent py-2 text-[13.5px] text-[#f4f7fb] placeholder:text-[#8b95a7] focus:outline-none"
        />
        <span className="keycap hidden shrink-0 px-2 py-1 text-[10.5px] text-[#8b95a7] sm:inline-flex">
          Enter
        </span>
        <button
          type="submit"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 text-xs font-semibold text-[#03130d] transition hover:bg-emerald-300"
        >
          <span>Hỏi AI</span>
          <ArrowRight className="size-3.5" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        <span className="hidden items-center gap-1 font-mono text-[10.5px] text-[#626b7c] sm:inline-flex">
          <span className="keycap px-1.5 py-0.5 text-[10px] text-[#8b95a7]">Ctrl/⌘</span>
          <span>+</span>
          <span className="keycap px-1.5 py-0.5 text-[10px] text-[#8b95a7]">Shift</span>
          <span>+</span>
          <span className="keycap px-1.5 py-0.5 text-[10px] text-[#8b95a7]">Space</span>
        </span>
        {QUICK_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => dispatchOpenAssistant({ prompt: item.prompt, autoSend: true })}
            className="rounded-full border border-white/[0.08] bg-[#0b0e14]/90 px-3 py-1 text-[11.5px] text-[#d0d6e0] transition hover:border-emerald-400/40 hover:bg-[#181e2c] hover:text-[#f4f7fb]"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
