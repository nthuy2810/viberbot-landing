"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  CalendarClock,
  Cpu,
  MessageSquare,
  Smartphone,
  Terminal,
} from "lucide-react";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

interface ShowcaseTab {
  id: string;
  label: string;
  title: string;
  desc: string;
  highlights: string[];
  docsPath: string;
  docsLabel: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  portrait?: boolean;
  icon: typeof MessageSquare;
}

const TABS: ShowcaseTab[] = [
  {
    id: "chat",
    label: "Trò chuyện & Team",
    title: "Chat tiếng Việt, thẻ render_ui, VietQR & Team Studio",
    desc: "Bot trả lời kèm biểu đồ, bảng so sánh, thẻ thanh toán VietQR và tự xuất báo cáo PDF, Word (.docx), Excel (.xlsx) ngay trong Backend TypeScript.",
    highlights: [
      "Thẻ tương tác render_ui & present_card",
      "Xuất PDF/Word/Excel tiếng Việt có dấu",
      "Phòng Team Studio 3 cột với Shelf & Board",
    ],
    docsPath: `${DOCS_URL}/huong-dan/the-tuong-tac-va-xuat-file`,
    docsLabel: "Xem hướng dẫn Thẻ tương tác & Xuất file",
    src: "/mockups/mock-chat.png",
    alt: "Màn hình Trò chuyện, thẻ tương tác và Team Studio trên ViberVN Bot",
    width: 2880,
    height: 1800,
    icon: MessageSquare,
  },
  {
    id: "automations",
    label: "Tự động hóa",
    title: "Đặt lịch chạy ngầm cho từng Bot & cả Team Studio",
    desc: "Mô tả lịch định kỳ bằng tiếng Việt tự nhiên: bản tin sáng 07:00, tổng hợp email, theo dõi biến động giá hoặc giao cả Team lập báo cáo tuần.",
    highlights: [
      "Lên lịch cron hoặc hẹn giờ một lần",
      "Theo dõi nhật ký từng lượt chạy minh bạch",
      "Tự động gửi kết quả qua Telegram / Zalo",
    ],
    docsPath: `${DOCS_URL}/huong-dan/tu-dong-hoa`,
    docsLabel: "Xem hướng dẫn Tự động hóa",
    src: "/mockups/mock-automations.png",
    alt: "Màn hình Tự động hóa và lịch chạy định kỳ trên ViberVN Bot",
    width: 2880,
    height: 1800,
    icon: CalendarClock,
  },
  {
    id: "plugins",
    label: "Kỹ năng & ACP",
    title: "Cài Plugin, Bộ não ACP Agent & vòng lặp tự học",
    desc: "Gắn tài khoản Claude Code, Codex, Gemini CLI hoặc OpenCode làm Bộ não cho từng Bot qua cầu nối MCP cục bộ, kèm kỹ năng và trí nhớ dài hạn.",
    highlights: [
      "Kết nối Google Workspace, Notion, GitHub, Slack",
      "Chọn ACP Agent ngay trong Cài đặt → Model",
      "Tự rút bài học (Self-review & Lessons)",
    ],
    docsPath: `${DOCS_URL}/huong-dan/bo-nao-acp-agent`,
    docsLabel: "Xem hướng dẫn Bộ não ACP Agent",
    src: "/mockups/mock-plugins.png",
    alt: "Màn hình Kỹ năng, Plugin và Bộ não ACP Agent trên ViberVN Bot",
    width: 2880,
    height: 1800,
    icon: Cpu,
  },
  {
    id: "telegram",
    label: "Telegram & Zalo",
    title: "Giao việc từ xa trên điện thoại, phê duyệt an toàn",
    desc: "Cùng một Bot và trí nhớ dù nhắn qua Telegram, Zalo Bot Platform hay mở trực tiếp bằng WebAssembly trên trình duyệt điện thoại qua Cloudflare Tunnel.",
    highlights: [
      "Thiết lập Telegram nhanh bằng mã QR",
      "Plugin Zalo Bot Platform chính thức",
      "Phê duyệt lệnh nhạy cảm ngay trên điện thoại",
    ],
    docsPath: `${DOCS_URL}/nhan-tin/tong-quan`,
    docsLabel: "Xem hướng dẫn Nhắn tin đa kênh",
    src: "/mockups/mock-telegram.png",
    alt: "Màn hình điều khiển ViberVN Bot qua Telegram trên điện thoại",
    width: 780,
    height: 1600,
    portrait: true,
    icon: Smartphone,
  },
  {
    id: "terminal",
    label: "Máy tính & CLI",
    title: "Sandbox Docker biệt lập, xem trực tiếp & dòng lệnh",
    desc: "Bot nghiên cứu, duyệt web thật và chạy mã trong máy tính Linux riêng, hoặc điều khiển nhanh từ terminal qua CLI vibervnbot đầy đủ.",
    highlights: [
      "Hiển thị con trỏ Bot thao tác trực tiếp",
      "Giành quyền điều khiển 1 chạm khi đăng nhập/OTP",
      "Kho bảo mật browser_vault không lộ mật khẩu",
    ],
    docsPath: `${DOCS_URL}/huong-dan/may-tinh`,
    docsLabel: "Xem hướng dẫn Máy tính của Bot",
    src: "/mockups/mock-terminal.png",
    alt: "Màn hình Máy tính sandbox và Terminal của ViberVN Bot",
    width: 1840,
    height: 1040,
    icon: Terminal,
  },
];

export function AppShowcase() {
  const [activeId, setActiveId] = useState<string>(TABS[0].id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = TABS.find((t) => t.id === activeId) ?? TABS[0];

  function selectByIndex(idx: number) {
    const next = (idx + TABS.length) % TABS.length;
    setActiveId(TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectByIndex(idx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectByIndex(idx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectByIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      selectByIndex(TABS.length - 1);
    }
  }

  return (
    <section
      id="showcase"
      className="scroll-mt-20 border-y border-white/[0.06] bg-[#0b0e14]/75 px-4 py-24 sm:px-6"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Màn hình ứng dụng thật"
          title={
            <>
              Xem từng không gian làm việc trong{" "}
              <span className="text-gradient">ViberVN Bot</span>
            </>
          }
          desc="Chuyển qua lại 5 màn hình thực tế từ trò chuyện tiếng Việt, lập lịch tự động, gắn ACP Agent cho đến nhắn tin di động và máy tính sandbox."
          center
        />

        {/* Tablist */}
        <div
          role="tablist"
          aria-label="Màn hình ứng dụng ViberVN Bot"
          className="mx-auto mb-8 flex max-w-4xl flex-wrap items-center justify-center gap-2"
        >
          {TABS.map((tab, idx) => {
            const selected = tab.id === active.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`showcase-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`showcase-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition sm:px-4 sm:text-[13px]",
                  selected
                    ? "border-emerald-400/45 bg-emerald-400/[0.12] text-[#f4f7fb] shadow-[inset_0_1px_0_rgba(167,243,208,0.16)]"
                    : "border-white/[0.08] bg-[#121620]/90 text-[#8b95a7] hover:border-white/[0.16] hover:text-[#f4f7fb]",
                )}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0",
                    selected ? "text-emerald-300" : "text-[#8b95a7]",
                  )}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tabpanel */}
        <div
          id={`showcase-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`showcase-tab-${active.id}`}
          className="surface-panel rounded-3xl p-4 sm:p-6 lg:p-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-[1.45fr_0.85fr] lg:gap-8">
            {/* Media Frame */}
            <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-white/[0.06] bg-[#050608] p-3 sm:min-h-[420px] sm:p-5">
              {active.portrait ? (
                <div className="window-bezel mx-auto w-full max-w-[270px] overflow-hidden rounded-[30px] p-2">
                  <div className="overflow-hidden rounded-[22px] bg-[#0b0e14]">
                    <Image
                      src={active.src}
                      alt={active.alt}
                      width={active.width}
                      height={active.height}
                      className="mx-auto block h-auto max-h-[460px] w-full object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="window-bezel w-full overflow-hidden rounded-2xl">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#121620]/90 px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-white/15" />
                      <span className="size-2 rounded-full bg-white/15" />
                      <span className="size-2 rounded-full bg-white/15" />
                    </div>
                    <span className="font-mono text-[10.5px] text-[#8b95a7]">
                      {active.label}
                    </span>
                  </div>
                  <Image
                    src={active.src}
                    alt={active.alt}
                    width={active.width}
                    height={active.height}
                    className="block h-auto w-full object-contain"
                  />
                </div>
              )}
            </div>

            {/* Description & Docs Link */}
            <div className="flex flex-col justify-between space-y-5">
              <div>
                <div className="kicker-mono mb-2 text-emerald-300">{active.label}</div>
                <h3 className="text-xl font-bold leading-snug tracking-[-0.02em] text-[#f4f7fb] sm:text-2xl">
                  {active.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8b95a7] sm:text-[15px]">
                  {active.desc}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {active.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#121620]/80 px-3.5 py-2.5 text-[13px] text-[#d0d6e0]"
                    >
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-1">
                <a
                  href={active.docsPath}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/[0.08] px-4 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-400/[0.15] hover:text-[#f4f7fb]"
                >
                  <span>{active.docsLabel}</span>
                  <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
