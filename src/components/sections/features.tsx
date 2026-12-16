import {
  ArrowUpRight,
  Brain,
  CalendarClock,
  Cpu,
  FileSpreadsheet,
  KeyRound,
  Lock,
  MousePointerClick,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { DOCS_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

function BentoCard({
  className,
  elevated,
  icon,
  tag,
  title,
  desc,
  href,
  hrefLabel,
  children,
}: {
  className?: string;
  elevated?: boolean;
  icon: React.ReactNode;
  tag: string;
  title: string;
  desc: string;
  href?: string;
  hrefLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        elevated ? "surface-elevated" : "surface-card",
        "card-hover flex flex-col justify-between rounded-3xl p-6",
        className,
      )}
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span
            className={cn(
              "grid size-10 place-items-center rounded-2xl border",
              elevated
                ? "border-emerald-400/35 bg-emerald-400/12 text-emerald-300"
                : "border-white/[0.09] bg-[#121620] text-emerald-300",
            )}
          >
            {icon}
          </span>
          <span className="rounded-full border border-white/[0.08] bg-[#0b0e14]/90 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8b95a7]">
            {tag}
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug tracking-[-0.015em] text-[#f4f7fb]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#8b95a7]">{desc}</p>
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
      {href && hrefLabel ? (
        <div className="mt-4 pt-1">
          <a
            href={href}
            className="inline-flex items-center gap-1 font-mono text-[11.5px] text-emerald-300 transition hover:text-emerald-200"
          >
            <span>{hrefLabel}</span>
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      ) : null}
    </div>
  );
}

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-20 border-y border-white/[0.06] bg-[#0b0e14]/60 px-4 py-24 sm:px-6"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Tính năng v0.9.8"
          title={
            <>
              Một không gian làm việc AI{" "}
              <span className="text-gradient">hoàn chỉnh &amp; siêu nhẹ</span>
            </>
          }
          desc="Xây lại hoàn toàn trên Rust GPUI + TypeScript (không cần Python) với đầy đủ Team Studio 3 cột, Bộ não ACP Agent, xuất file tiếng Việt có dấu và Kho bảo mật cục bộ."
        />

        <div className="grid gap-4 md:grid-cols-6">
          {/* 1. Interactive Cards, VietQR & Direct File Export */}
          <BentoCard
            className="md:col-span-4"
            icon={<FileSpreadsheet className="size-5" />}
            tag="render_ui · create_file"
            title="Giao việc tiếng Việt, nhận thẻ tương tác, mã VietQR & file chuẩn"
            desc="Hiển thị biểu đồ, bảng so sánh, thẻ đặt chỗ/VietQR (present_card) và xuất thẳng PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx) tiếng Việt có dấu ngay trong Backend mà không cần sandbox."
            href={`${DOCS_URL}/huong-dan/the-tuong-tac-va-xuat-file`}
            hrefLabel="Xem chi tiết Thẻ tương tác & Xuất file"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#f4f7fb]">Xuất trực tiếp (TypeScript)</span>
                  <span className="font-mono text-[10.5px] text-emerald-300">Không cần Docker</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[".pdf", ".docx", ".xlsx", ".pptx", ".csv", "SVG/PNG"].map((ext) => (
                    <span
                      key={ext}
                      className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] px-2.5 py-1 font-mono text-[11px] text-emerald-200"
                    >
                      {ext}
                    </span>
                  ))}
                </div>
                <p className="mt-2.5 text-[11.5px] text-[#8b95a7]">
                  Tích hợp sẵn font tiếng Việt có dấu cho PDF và biểu đồ.
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#f4f7fb]">
                    <QrCode className="size-3.5 text-cyan-300" />
                    Thẻ VietQR &amp; Đặt chỗ
                  </span>
                  <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                    present_card
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#121620] px-3 py-2 text-xs">
                  <div>
                    <div className="font-medium text-[#f4f7fb]">Chuyển khoản VietQR</div>
                    <div className="font-mono text-[11px] text-emerald-300">
                      500.000 đ · Quét ngay
                    </div>
                  </div>
                  <span className="grid size-8 place-items-center rounded-lg bg-white text-[#050608]">
                    <QrCode className="size-5" />
                  </span>
                </div>
              </div>
            </div>
          </BentoCard>

          {/* 2. Human-like Browser & Browser Vault */}
          <BentoCard
            className="md:col-span-2"
            icon={<Lock className="size-5" />}
            tag="browser_vault"
            title="Trình duyệt thật & Kho bảo mật"
            desc="Bot bấm/gõ thật theo cây phần tử và hiển thị con trỏ trực tiếp. Mật khẩu trong Kho bảo mật tự điền đúng tên miền và tuyệt đối không gửi cho AI."
            href={`${DOCS_URL}/huong-dan/kho-bao-mat-va-trinh-duyet`}
            hrefLabel="Xem hướng dẫn Kho bảo mật"
          >
            <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5">
              <div className="flex items-center gap-2 text-xs text-[#d0d6e0]">
                <MousePointerClick className="size-3.5 text-emerald-300" />
                <span>Con trỏ Bot hiển thị trực tiếp</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-2 font-mono text-[11px] text-emerald-200">
                <span>••••••••••••</span>
                <span>Không lộ cho AI</span>
              </div>
            </div>
          </BentoCard>

          {/* 3. Team Studio 3-pane & Projects (Elevated Flagship) */}
          <BentoCard
            elevated
            className="md:col-span-3"
            icon={<Users className="size-5" />}
            tag="Team Studio · Flagship"
            title="Team Studio 3 cột & Dự án gắn thư mục"
            desc="Gom nhiều Bot chuyên trách (PM, Architect, Dev, QA) vào một phòng có bảng Inspector cố định: Hand-offs, Kệ tài liệu (Shelf), Bảng công việc (Board), Tickets, Milestones và Playbook."
            href={`${DOCS_URL}/huong-dan/team-studio-va-du-an`}
            hrefLabel="Khám phá Team Studio"
          >
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.08] bg-[#080a0f] p-3 font-mono text-[10.5px]">
              <div className="rounded-xl border border-white/[0.06] bg-[#121620] p-2.5">
                <div className="mb-1.5 text-[#8b95a7]">Team &amp; Dự án</div>
                <div className="space-y-1 text-[#d0d6e0]">
                  <div className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-200">
                    # dev-team
                  </div>
                  <div className="px-1.5 py-0.5 text-[#8b95a7]"># research</div>
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#121620] p-2.5">
                <div className="mb-1.5 text-[#8b95a7]">Phòng chat</div>
                <div className="space-y-1 text-[#d0d6e0]">
                  <div>@pm → PRD</div>
                  <div className="text-emerald-300">@dev → Code</div>
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/25 bg-[#121620] p-2.5">
                <div className="mb-1.5 text-emerald-300">Inspector</div>
                <div className="space-y-1 text-[#d0d6e0]">
                  <div>Shelf · Board</div>
                  <div>Hand-offs ✓</div>
                </div>
              </div>
            </div>
          </BentoCard>

          {/* 4. ACP Agent Brain (Elevated Flagship) */}
          <BentoCard
            elevated
            className="md:col-span-3"
            icon={<Cpu className="size-5" />}
            tag="ACP Brain · MCP"
            title="Gắn Claude Code, Codex, Gemini CLI làm Bộ não"
            desc="Tận dụng ngay tài khoản agent đã đăng nhập sẵn trên máy bạn làm Bộ não cho từng Bot trong Cài đặt → Model → ACP Agents, vẫn dùng trọn bộ công cụ ViberVN Bot qua cầu nối MCP cục bộ."
            href={`${DOCS_URL}/huong-dan/bo-nao-acp-agent`}
            hrefLabel="Xem hướng dẫn ACP Agent"
          >
            <div className="rounded-2xl border border-white/[0.08] bg-[#080a0f] p-3.5">
              <div className="flex flex-wrap gap-1.5">
                {["Claude Code", "Codex", "Gemini CLI", "OpenCode", "Oh My Pi", "Custom ACP"].map(
                  (agent, idx) => (
                    <span
                      key={agent}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-[11px]",
                        idx === 0
                          ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                          : "border-white/[0.08] bg-[#121620] text-[#8b95a7]",
                      )}
                    >
                      {agent}
                    </span>
                  ),
                )}
              </div>
              <div className="mt-2.5 font-mono text-[11px] text-[#8b95a7]">
                acp_agents.brain ⇄ MCP Bridge (127.0.0.1) → Máy tính · Trình duyệt · Trí nhớ
              </div>
            </div>
          </BentoCard>

          {/* 5. Desktop Native: Dynamic Island & Quick Entry */}
          <BentoCard
            className="md:col-span-2"
            icon={<Sparkles className="size-5" />}
            tag="Desktop Native"
            title="Dynamic Island & Nhập nhanh"
            desc="Thu nhỏ cửa sổ thành Đảo động gọn gàng, Khay hệ thống hiện ảnh khuôn mặt từng Bot và gọi ô Nhập nhanh từ mọi ứng dụng."
            href={`${DOCS_URL}/huong-dan/giao-dien`}
            hrefLabel="Tìm hiểu Giao diện"
          >
            <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5">
              <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-[#121620] px-3 py-1.5 text-[11px] text-[#f4f7fb]">
                <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                <span>Bot đang tổng hợp báo cáo…</span>
              </div>
              <div className="text-center font-mono text-[11px] text-[#8b95a7]">
                Phím tắt: <span className="text-[#f4f7fb]">Ctrl / ⌘ + Shift + Space</span>
              </div>
            </div>
          </BentoCard>

          {/* 6. Automations & Team Schedules */}
          <BentoCard
            className="md:col-span-2"
            icon={<CalendarClock className="size-5" />}
            tag="Tự động hóa"
            title="Chạy theo lịch cho Bot & cả Team"
            desc="Đặt lịch bằng tiếng Việt tự nhiên: bản tin sáng, tóm tắt email, theo dõi biến động giá hoặc hẹn cả Team tự lập báo cáo định kỳ."
            href={`${DOCS_URL}/huong-dan/tu-dong-hoa`}
            hrefLabel="Xem hướng dẫn Tự động hóa"
          >
            <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5 text-xs">
              {[
                { t: "07:00", n: "Bản tin sáng → Telegram" },
                { t: "T2 08:00", n: "Team báo cáo tuần" },
              ].map((row) => (
                <div key={row.n} className="flex items-center justify-between gap-2">
                  <span className="truncate text-[#d0d6e0]">{row.n}</span>
                  <span className="shrink-0 font-mono text-[11px] text-emerald-300">{row.t}</span>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* 7. Self-improving Learning Loop */}
          <BentoCard
            className="md:col-span-2"
            icon={<Brain className="size-5" />}
            tag="Vòng lặp tự học"
            title="Bản đồ sao, Tự rà soát & Bài học"
            desc="Ghi nhớ thói quen dài hạn, tự rút kinh nghiệm qua Self-review & Lessons khi bạn góp ý, Curator tự dọn kỹ năng cũ và xem Bản đồ sao (/journey)."
            href={`${DOCS_URL}/huong-dan/tri-nho-va-ky-nang`}
            hrefLabel="Xem Trí nhớ & Kỹ năng"
          >
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/[0.07] bg-[#080a0f] p-3.5 font-mono text-[10.5px]">
              {["Learning map", "Self-review", "Lessons", "Curator"].map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/[0.08] bg-[#121620] px-2 py-1 text-[#d0d6e0]"
                >
                  {item}
                </span>
              ))}
            </div>
          </BentoCard>

          {/* 8. Security, Approvals & Ed25519 Signed Updates */}
          <div className="surface-panel card-hover rounded-3xl p-6 md:col-span-6">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#f4f7fb]">Phê duyệt từng hành động</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8b95a7]">
                    Mọi lệnh rủi ro, thao tác trên máy thật hay tin nhắn gửi ra ngoài
                    (outbound-approval) đều chờ bạn bấm Duyệt.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                  <Wallet className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#f4f7fb]">
                    Giới hạn chi phí AI chủ động
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8b95a7]">
                    Đặt trần chi tiêu theo ngày và tháng (cost_cap); Bot tự dừng trước khi vượt
                    ngân sách và báo rõ cho bạn.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                  <KeyRound className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#f4f7fb]">Tự cập nhật ký số Ed25519</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8b95a7]">
                    Kiểm tra SHA-256 và chữ ký Ed25519 theo đúng phiên bản/OS, giữ sẵn bản dự
                    phòng previous để hoàn nguyên tức thì.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 border-t border-white/[0.06] pt-3 text-right">
              <a
                href={`${DOCS_URL}/huong-dan/an-toan-va-chi-phi`}
                className="inline-flex items-center gap-1 font-mono text-[11.5px] text-emerald-300 transition hover:text-emerald-200"
              >
                <span>Đọc tài liệu An toàn &amp; Chi phí</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
