import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Cpu,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LatestVersion } from "@/components/latest-version";
import { OpenAssistantButton } from "@/components/assistant/open-assistant-button";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TRUST_SPECS = [
  { icon: Zap, label: "Rust GPUI · Không cần Python" },
  { icon: KeyRound, label: "Tự cập nhật ký số Ed25519" },
  { icon: Cpu, label: "Dùng Claude Code / Codex / Gemini CLI" },
];

export function Hero({ shot, version }: { shot: string; version: string }) {
  return (
    <section className="relative overflow-hidden px-4 pt-12 sm:px-6 sm:pt-18">
      <div className="grid-bg pointer-events-none absolute inset-0 -z-0" aria-hidden />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center text-center">
        <a
          href="#features"
          className="group mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-white/[0.1] bg-[#0b0e14]/90 py-1 pl-1.5 pr-3.5 text-xs text-[#cbd5e1] backdrop-blur transition hover:border-emerald-400/40"
        >
          <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
            v<LatestVersion initial={version} />
          </span>
          <span className="truncate">Rust GPUI siêu nhẹ — Không cần cài Python</span>
          <ArrowRight className="size-3 shrink-0 text-emerald-300 transition group-hover:translate-x-0.5" />
        </a>

        <h1 className="max-w-5xl text-balance text-[2.35rem] font-bold leading-[1.12] tracking-[-0.03em] text-[#f4f7fb] sm:text-6xl sm:leading-[1.1] lg:text-[4.25rem] lg:leading-[1.09]">
          Trợ lý AI <span className="text-gradient">làm việc thay bạn</span>,
          <br className="hidden sm:block" /> ngay trên máy tính của bạn
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-[#9aa6b8] sm:text-lg">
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
              "h-12 w-full rounded-full border-white/12 bg-[#0b0e14]/80 px-7 text-[15px] text-[#f4f7fb] hover:bg-[#111621] sm:w-auto",
            )}
          >
            <BookOpen className="size-4 text-emerald-300" />
            Đọc hướng dẫn
          </a>
          <OpenAssistantButton
            label="Hỏi Trợ lý AI"
            className="h-12 w-full px-6 text-[15px] sm:w-auto"
          />
        </div>

        {/* Trust / Architecture Spec Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {TRUST_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-[#0b0e14]/80 px-3.5 py-1.5 font-mono text-[11px] text-[#9aa6b8]"
            >
              <spec.icon className="size-3.5 text-emerald-300" />
              <span>{spec.label}</span>
            </div>
          ))}
        </div>

        {/* Product shot */}
        <div className="relative mt-12 w-full max-w-[1100px] sm:mt-16">
          <div
            className="absolute -inset-x-10 -top-10 bottom-1/3 -z-10 rounded-[50%] bg-[radial-gradient(closest-side,rgba(52,211,153,0.24),transparent)] blur-2xl"
            aria-hidden
          />
          <div className="ring-glow overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0b0e14]">
            <div className="flex items-center gap-1.5 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="mx-auto font-mono text-[11px] text-[#8b95a7]">
                ViberVN Bot · v<LatestVersion initial={version} /> (Rust GPUI)
              </span>
            </div>
            <Image
              src={shot}
              alt="Ứng dụng ViberVN Bot trên máy tính"
              width={1440}
              height={900}
              priority
              className="block w-full"
            />
          </div>

          <FloatCard
            className="float-slow left-[-2.5%] top-[68%] hidden md:flex"
            icon={<CalendarClock className="size-4 text-emerald-300" />}
            title="Team Studio · 07:00"
            body="Bản tin sáng & báo cáo .xlsx xong"
          />
          <FloatCard
            className="float-slower right-[-2.5%] top-[36%] hidden md:flex"
            icon={<MessageCircle className="size-4 text-cyan-300" />}
            title="Cloudflare Tunnel · QR"
            body="Đang mở trên điện thoại (WASM)"
          />
          <FloatCard
            className="float-slow bottom-[20%] right-[5%] hidden lg:flex"
            icon={<ShieldCheck className="size-4 text-emerald-300" />}
            title="Kho bảo mật (browser_vault)"
            body="Điền mật khẩu không lộ cho AI"
            action
          />
        </div>
      </div>
    </section>
  );
}

function FloatCard({
  className,
  icon,
  title,
  body,
  action,
}: {
  className?: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: boolean;
}) {
  return (
    <div
      className={cn(
        "absolute z-10 items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#0b0e14]/95 px-3.5 py-3 text-left backdrop-blur-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)]",
        className,
      )}
    >
      <span className="grid size-8 place-items-center rounded-xl bg-white/[0.06]">{icon}</span>
      <span className="flex flex-col">
        <span className="text-xs font-semibold text-[#f4f7fb]">{title}</span>
        <span className="text-[11px] text-[#8b95a7]">{body}</span>
      </span>
      {action ? (
        <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-1 text-[10px] font-semibold text-emerald-300">
          <Check className="size-3" /> An toàn
        </span>
      ) : null}
    </div>
  );
}
