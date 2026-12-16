import { Check, Minus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

const plans = [
  {
    name: "Free",
    price: "0đ",
    soon: false,
    featured: true,
    desc: "Chạy toàn bộ ngay trên máy tính của bạn.",
    feats: [
      "Không giới hạn số Bot & Team Studio",
      "BYOK: mọi API key hoặc Ollama cục bộ",
      "Tận dụng Claude Code / Codex / Gemini CLI (ACP)",
      "Windows, macOS, Linux & WebAssembly",
    ],
    cta: "Tải miễn phí",
  },
  {
    name: "Starter",
    soon: true,
    desc: "Bot vẫn chạy khi bạn gập laptop.",
    feats: ["Luôn bật 24/7", "Máy cloud riêng cho bot", "Tài nguyên mức cơ bản"],
  },
  {
    name: "Pro",
    soon: true,
    desc: "Nhiều tài nguyên hơn cho tác vụ nặng.",
    feats: ["Luôn bật 24/7", "Máy cloud riêng cho bot", "Tài nguyên cao hơn Starter"],
  },
  {
    name: "Max",
    soon: true,
    desc: "Máy cloud cấu hình lớn nhất.",
    feats: ["Luôn bật 24/7", "Máy cloud riêng cho bot", "Tài nguyên cao nhất"],
  },
];

const comparisonRows = [
  {
    criteria: "Chạy trên máy cá nhân",
    free: "Đầy đủ (0đ)",
    cloud: "Tùy chọn đồng bộ",
  },
  {
    criteria: "BYOK & Bộ não ACP Agent",
    free: "Không giới hạn",
    cloud: "Không giới hạn",
  },
  {
    criteria: "Tự động hóa & Lịch Team",
    free: "Khi máy đang bật",
    cloud: "Chạy nền 24/7",
  },
  {
    criteria: "Máy tính Cloud riêng",
    free: false,
    cloud: "Có sẵn (Sắp ra mắt)",
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-y border-white/[0.06] bg-[#0b0e14]/60 px-4 py-24 sm:px-6"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Bảng giá"
          title="Miễn phí trên máy bạn. Cloud sắp ra mắt."
          desc="Dùng trọn vẹn ứng dụng desktop miễn phí ngay hôm nay. Các gói Cloud dành cho nhu cầu để Bot chạy liên tục 24/7 khi tắt máy."
          center
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <div
              key={p.name}
              className={cn(
                p.featured ? "surface-elevated" : "surface-card",
                "relative flex flex-col rounded-3xl p-6",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#f4f7fb]">{p.name}</span>
                {p.soon ? (
                  <span className="rounded-full border border-white/[0.1] bg-[#121620] px-2.5 py-0.5 font-mono text-[10.5px] text-[#8b95a7]">
                    Sắp ra mắt
                  </span>
                ) : (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-300">
                    Dùng ngay
                  </span>
                )}
              </div>
              <div className="mt-4 text-4xl font-bold tracking-tight text-[#f4f7fb]">
                {p.soon ? "—" : p.price}
              </div>
              <p className="mt-2 text-sm text-[#8b95a7]">{p.desc}</p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.feats.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-[#d0d6e0]">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {p.soon ? (
                <span className="mt-6 inline-flex h-10 items-center justify-center rounded-full border border-white/[0.09] bg-[#121620] text-sm text-[#8b95a7]">
                  Sắp ra mắt
                </span>
              ) : (
                <a
                  href="#download"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "btn-brand mt-6 h-10 rounded-full border-0 font-semibold",
                  )}
                >
                  {p.cta}
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Quick Comparison Table */}
        <div className="surface-panel mt-10 overflow-hidden rounded-3xl">
          <div className="border-b border-white/[0.06] px-5 py-3.5 sm:px-6">
            <div className="kicker-mono text-emerald-300">So sánh nhanh</div>
          </div>
          <div className="divide-y divide-white/[0.06]">
            <div className="grid grid-cols-3 gap-3 bg-[#121620]/70 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8b95a7] sm:px-6">
              <div>Tiêu chí</div>
              <div className="text-emerald-300">Free (Trên máy)</div>
              <div>Cloud 24/7</div>
            </div>
            {comparisonRows.map((row) => (
              <div
                key={row.criteria}
                className="grid grid-cols-3 items-center gap-3 px-5 py-3.5 text-xs sm:px-6 sm:text-sm"
              >
                <div className="font-medium text-[#f4f7fb]">{row.criteria}</div>
                <div className="text-[#d0d6e0]">
                  {row.free === false ? (
                    <span className="inline-flex items-center gap-1 text-[#626b7c]">
                      <Minus className="size-3.5" /> Chưa cần
                    </span>
                  ) : (
                    row.free
                  )}
                </div>
                <div className="text-[#8b95a7]">{row.cloud}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
