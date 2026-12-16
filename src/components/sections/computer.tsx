import {
  ArrowLeftRight,
  Container,
  Hand,
  Laptop,
  MousePointerClick,
  ShieldCheck,
  Video,
} from "lucide-react";
import { SectionHead } from "./section-head";

export function Computer() {
  return (
    <section id="computer" className="scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Hai máy tính & Trình duyệt thật"
          title={
            <>
              Bot làm việc trong <span className="text-gradient">máy tính riêng</span>, an toàn
              tuyệt đối
            </>
          }
          desc="Tách bạch rõ Máy tính của bot (sandbox Linux Docker) và Máy thật của bạn. Xem trực tiếp con trỏ Bot thao tác, giành quyền điều khiển khi cần đăng nhập/OTP hoặc làm mẫu một lần để Bot tự học."
        />

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left: Two-computer architecture visual */}
          <div className="surface-panel rounded-3xl p-6 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div className="kicker-mono text-emerald-300">Kiến trúc Hai máy tính</div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] text-emerald-200">
                <ArrowLeftRight className="size-3" /> Truyền file hai chiều an toàn
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-400/30 bg-[#080a0f] p-5 shadow-[inset_0_1px_0_rgba(167,243,208,0.08)]">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <Container className="size-4" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#f4f7fb]">Máy tính của bot</div>
                    <div className="font-mono text-[11px] text-emerald-300">
                      Sandbox Linux Docker
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#8b95a7]">
                  Có sẵn trình quản lý file Thunar, Google Chrome và terminal. Bot tự do nghiên
                  cứu, chạy mã, tải dữ liệu trong môi trường cô lập mà không chạm tới hệ điều hành
                  cá nhân của bạn.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px] text-[#d0d6e0]">
                  <span className="rounded-md border border-white/[0.06] bg-[#121620] px-2 py-1">
                    Local VM
                  </span>
                  <span className="rounded-md border border-white/[0.06] bg-[#121620] px-2 py-1">
                    VPS 24/7
                  </span>
                  <span className="rounded-md border border-white/[0.06] bg-[#121620] px-2 py-1">
                    Ảnh máy (Snapshot)
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#080a0f] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300">
                    <Laptop className="size-4" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#f4f7fb]">Máy thật của bạn</div>
                    <div className="font-mono text-[11px] text-cyan-300">
                      Tắt mặc định · Duyệt từng lệnh
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#8b95a7]">
                  Chỉ khi bạn chủ động bật, Bot mới đề xuất thao tác trên phần mềm hoặc thư mục máy
                  thật — mỗi hành động đều hiện thẻ phê duyệt rõ ràng trước khi chạy.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px] text-[#d0d6e0]">
                  <span className="rounded-md border border-white/[0.06] bg-[#121620] px-2 py-1">
                    Cho phép 1 lần
                  </span>
                  <span className="rounded-md border border-white/[0.06] bg-[#121620] px-2 py-1">
                    Từ chối ngay
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Browser Pointer Strip */}
            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#080a0f] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-[#f4f7fb]">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  Trình duyệt của Bot · Đang xem trực tiếp
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                  <Hand className="size-3" /> Bấm Điều khiển bất cứ lúc nào
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8b95a7]">
                <span className="inline-flex items-center gap-2">
                  <MousePointerClick className="size-4 text-emerald-300" />
                  Thao tác theo cấu trúc phần tử thật &amp; hiển thị con trỏ Bot trực tiếp
                </span>
                <span className="font-mono text-[11px] text-emerald-300/90">
                  role=&quot;button&quot; · real input
                </span>
              </div>
            </div>
          </div>

          {/* Right: 3 practical controls */}
          <div className="flex flex-col gap-4">
            {[
              {
                icon: MousePointerClick,
                title: "Thao tác web giống người thật",
                desc: "Đọc cây khả năng truy cập (accessibility tree), cuộn trang, bấm chuột và gõ phím thật từng ký tự thay vì chèn script ngầm dễ lỗi.",
              },
              {
                icon: Video,
                title: "Dạy bot bằng cách làm mẫu",
                desc: "Bấm Dạy một tác vụ, làm mẫu một lần quy trình bạn lặp lại hằng ngày. Hệ thống lưu thành Kỹ năng tái sử dụng và tự động ẩn mật khẩu/OTP.",
              },
              {
                icon: ShieldCheck,
                title: "Giành quyền điều khiển & Kho bảo mật",
                desc: "Khi gặp bước đăng nhập/2FA, bấm Điều khiển để tự thao tác rồi trả lại cho Bot, hoặc lưu sẵn trong browser_vault để tự điền đúng tên miền không lộ cho AI.",
              },
            ].map((item) => (
              <div key={item.title} className="surface-card card-hover flex-1 rounded-3xl p-5">
                <div className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white/[0.09] bg-[#121620] text-emerald-300">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#f4f7fb]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#8b95a7]">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
