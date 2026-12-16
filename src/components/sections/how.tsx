import { Download, KeyRound, MessagesSquare } from "lucide-react";
import { SectionHead } from "./section-head";

const steps = [
  {
    step: "01",
    icon: Download,
    title: "Tải app không cần Python",
    desc: "Có bản cho Windows 11 (.msix), macOS (.dmg) và Linux (.AppImage/.tar.gz). Cập nhật ký số Ed25519 tự động, giữ nguyên ~/.vibervnbot.",
  },
  {
    step: "02",
    icon: KeyRound,
    title: "Chọn Model hoặc gắn ACP Agent",
    desc: "Dùng API key của bạn (OpenAI, Anthropic, Gemini, OpenRouter, Ollama) hoặc tận dụng ngay tài khoản Claude Code, Codex, Gemini CLI sẵn có.",
  },
  {
    step: "03",
    icon: MessagesSquare,
    title: "Giao việc & điều khiển từ xa",
    desc: "Nhắn trong Team Studio, hoặc kết nối Telegram, Zalo, mở giao diện WebAssembly qua Cloudflare Tunnel ngay trên điện thoại.",
  },
];

export function How() {
  return (
    <section
      id="how"
      className="scroll-mt-20 border-t border-white/[0.06] bg-[#0b0e14]/50 px-4 py-24 sm:px-6"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead kicker="Bắt đầu" title="Chạy trong 3 bước" center />
        <div className="relative grid gap-5 md:grid-cols-3">
          <div
            className="absolute left-[16%] right-[16%] top-[46px] hidden h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent md:block"
            aria-hidden
          />
          {steps.map((s) => (
            <div
              key={s.title}
              className="surface-card card-hover relative flex flex-col items-center rounded-3xl p-6 text-center"
            >
              <div className="relative mb-5 grid size-[72px] place-items-center rounded-2xl border border-white/[0.1] bg-[#0b0e14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_36px_-12px_rgba(52,211,153,0.45)]">
                <s.icon className="size-7 text-emerald-300" />
                <span className="absolute -right-2.5 -top-2.5 rounded-full border border-emerald-400/40 bg-emerald-400 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#03130d]">
                  {s.step}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[#f4f7fb]">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#8b95a7]">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
