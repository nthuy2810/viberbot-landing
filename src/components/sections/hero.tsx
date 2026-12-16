import Image from "next/image";
import { ArrowRight, BookOpen, Cpu, KeyRound, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LatestVersion } from "@/components/latest-version";
import { OpenAssistantButton } from "@/components/assistant/open-assistant-button";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { HeroCommandBar } from "./hero-command-bar";

const TRUST_SPECS = [
  { icon: Zap, label: "Rust GPUI · Không cần Python" },
  { icon: KeyRound, label: "Tự cập nhật ký số Ed25519" },
  { icon: Cpu, label: "ACP Agent Brain (Claude/Codex/Gemini)" },
];

export function Hero({ shot, version }: { shot: string; version: string }) {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-18">
      <div className="grid-bg pointer-events-none absolute inset-0 z-0" aria-hidden />
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center text-center">
        <a
          href="#features"
          className="group mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-white/[0.1] bg-[#0b0e14]/90 py-1 pl-1.5 pr-3.5 text-xs text-[#d0d6e0] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur transition hover:border-emerald-400/40"
        >
          <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
            v<LatestVersion initial={version} />
          </span>
          <span className="truncate">Rust GPUI siêu nhẹ — Không cần cài Python</span>
          <ArrowRight className="size-3 shrink-0 text-emerald-300 transition group-hover:translate-x-0.5" />
        </a>

        <h1 className="max-w-5xl text-balance text-[2.35rem] font-bold leading-[1.1] tracking-[-0.03em] text-[#f4f7fb] sm:text-[3.5rem] sm:leading-[1.09] lg:text-[4.25rem] lg:leading-[1.08]">
          Trợ lý AI <span className="text-gradient">làm việc thay bạn</span>,
          <br className="hidden sm:block" /> ngay trên máy tính của bạn
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-[15.5px] leading-relaxed text-[#8b95a7] sm:text-lg">
          Giao việc bằng tiếng Việt để bot thao tác trình duyệt giống người thật, phối hợp cả đội
          trong <strong className="font-medium text-[#f4f7fb]">Team Studio</strong>, xuất file
          PDF/Word/Excel &amp; mã <strong className="font-medium text-[#f4f7fb]">VietQR</strong>,
          và điều khiển mọi lúc từ điện thoại, Telegram hay Zalo.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <a
            href="#download"
            className={cn(
              buttonVariants({ size: "lg" }),
              "btn-brand h-12 w-full rounded-full border-0 px-7 text-[15px] font-semibold sm:w-auto",
            )}
          >
            Tải miễn phí
            <ArrowRight className="size-4" />
          </a>
          <a
            href={DOCS_URL}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 w-full rounded-full border-white/[0.12] bg-[#0b0e14]/90 px-7 text-[15px] text-[#f4f7fb] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-[#121620] sm:w-auto",
            )}
          >
            <BookOpen className="size-4 text-emerald-300" />
            Đọc hướng dẫn
          </a>
          <OpenAssistantButton
            label="Mở Trợ lý AI"
            className="h-12 w-full px-6 text-[15px] sm:w-auto"
          />
        </div>

        {/* Raycast-style Command / AI Quick-Prompt Bar */}
        <HeroCommandBar />

        {/* Trust / Architecture Spec Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {TRUST_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0b0e14]/85 px-3.5 py-1.5 font-mono text-[11px] text-[#8b95a7]"
            >
              <spec.icon className="size-3.5 text-emerald-300" />
              <span>{spec.label}</span>
            </div>
          ))}
        </div>

        {/* Clean App Window without obstructing FloatCards */}
        <div className="relative mt-12 w-full max-w-[1100px] sm:mt-14">
          <div
            className="absolute -inset-x-8 -top-8 bottom-1/3 -z-10 rounded-[50%] bg-[radial-gradient(closest-side,rgba(52,211,153,0.20),transparent)] blur-2xl"
            aria-hidden
          />
          <div className="window-bezel overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-[#121620]/90 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
              </div>
              <span className="truncate font-mono text-[11px] text-[#8b95a7]">
                ViberVN Bot · v<LatestVersion initial={version} /> (Rust GPUI)
              </span>
              <span className="hidden rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300 sm:inline-flex">
                Ed25519
              </span>
            </div>
            <Image
              src={shot}
              alt="Ứng dụng ViberVN Bot trên máy tính"
              width={1920}
              height={1200}
              priority
              className="block h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
