import { ArrowRight, BookOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { LatestVersion } from "@/components/latest-version";
import { OpenAssistantButton } from "@/components/assistant/open-assistant-button";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function FinalCta() {
  return (
    <section className="px-4 pb-24 pt-8 sm:px-6">
      <div className="relative mx-auto w-full max-w-[1200px] overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#0b0e14]/85 px-6 py-16 text-center sm:px-12 sm:py-20">
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(620px_320px_at_50%_0%,rgba(52,211,153,0.22),transparent),radial-gradient(520px_320px_at_80%_100%,rgba(34,211,238,0.14),transparent)]"
          aria-hidden
        />
        <div className="grid-bg absolute inset-0 -z-10 opacity-55" aria-hidden />
        <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#f4f7fb] sm:text-5xl">
          Giao việc đầu tiên cho đội Bot ngay hôm nay
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[#9aa6b8] sm:text-lg">
          Miễn phí trên máy bạn. Cài nhanh không cần Python, sẵn sàng Team Studio, Bộ não ACP Agent
          và mở trên điện thoại.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#download"
            className={cn(
              buttonVariants({ size: "lg" }),
              "btn-brand h-12 rounded-full border-0 px-7 font-semibold",
            )}
          >
            Tải miễn phí <ArrowRight className="size-4" />
          </a>
          <a
            href={DOCS_URL}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 rounded-full border-white/12 bg-[#111621]/80 px-7 text-[#f4f7fb]",
            )}
          >
            <BookOpen className="size-4 text-emerald-300" /> Xem hướng dẫn
          </a>
          <OpenAssistantButton label="Hỏi Trợ lý AI" className="h-12 px-6" />
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ version }: { version: string }) {
  const cols = [
    {
      t: "Sản phẩm",
      l: [
        ["Tính năng v0.9.8", "#features"],
        ["Hai máy tính", "#computer"],
        ["Nhắn tin & WebAssembly", "#channels"],
        ["Bảng giá", "#pricing"],
        ["Tải về", "#download"],
      ],
    },
    {
      t: "Tài liệu & Hỗ trợ",
      l: [
        ["Hướng dẫn sử dụng", DOCS_URL],
        ["Team Studio & Dự án", `${DOCS_URL}/huong-dan/team-studio-va-du-an`],
        ["Bộ não ACP Agent", `${DOCS_URL}/huong-dan/bo-nao-acp-agent`],
        ["Thẻ tương tác & Xuất file", `${DOCS_URL}/huong-dan/the-tuong-tac-va-xuat-file`],
        ["Câu hỏi thường gặp", "#faq"],
      ],
    },
  ];
  return (
    <footer className="relative z-10 border-t border-white/[0.06] bg-[#050608]/90">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#8b95a7]">
            Trợ lý AI cá nhân siêu nhẹ viết bằng Rust GPUI &amp; TypeScript, chạy trên máy tính của
            bạn mà không cần Python.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <div className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#cbd5e1]">
              {c.t}
            </div>
            <ul className="space-y-2 text-sm text-[#8b95a7]">
              {c.l.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="transition hover:text-[#f4f7fb]">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-4 py-6 pb-20 text-xs text-[#8b95a7] sm:flex-row sm:justify-between sm:px-6 sm:pb-6">
          <span>© {new Date().getFullYear()} ViberVN Bot</span>
          <span className="font-mono">
            Phiên bản <LatestVersion initial={version} /> · Rust GPUI + TypeScript
          </span>
        </div>
      </div>
    </footer>
  );
}
