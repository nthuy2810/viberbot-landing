import { Globe, Laptop, Link2, QrCode, Smartphone } from "lucide-react";
import { SectionHead } from "./section-head";

function Bubble({ me, children }: { me?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={
        me
          ? "ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md bg-emerald-500/20 border border-emerald-400/30 px-3 py-2 text-[13px] text-[#f4f7fb]"
          : "w-fit max-w-[86%] rounded-2xl rounded-bl-md bg-[#111621] border border-white/[0.08] px-3 py-2 text-[13px] text-[#cbd5e1]"
      }
    >
      {children}
    </div>
  );
}

export function Channels() {
  return (
    <section id="channels" className="scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHead
            kicker="Nhắn tin & WebAssembly"
            title={
              <>
                Mở trọn ứng dụng trên <span className="text-gradient">điện thoại &amp; trình duyệt</span>
              </>
            }
            desc="Dùng cùng một Bot, cùng trí nhớ trên Telegram, Zalo, trình duyệt WebAssembly (WebGPU/WebGL2) hoặc quét mã QR mở ngay trên điện thoại qua Cloudflare Quick Tunnel."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Smartphone,
                t: "Telegram và Zalo",
                d: "Thiết lập nhanh bằng mã QR cho Telegram hoặc plugin Zalo Bot Platform chính thức, hỗ trợ ảnh, file và nhóm.",
              },
              {
                icon: QrCode,
                t: "Mở trên điện thoại (Cloudflare Tunnel)",
                d: "Bật Cài đặt → Gateways → Phone & web, đặt mật khẩu ≥ 8 ký tự (hash scrypt) và quét mã QR vào ngay không cần mở cổng mạng.",
              },
              {
                icon: Globe,
                t: "Trình duyệt WebAssembly",
                d: "Biên dịch nguyên giao diện Rust GPUI sang WebAssembly (WebGPU/WebGL2), tự co gọn ngăn kéo mượt trên màn hình < 720px.",
              },
              {
                icon: Link2,
                t: "Liên kết thiết bị & CLI",
                d: "Kết nối nhiều máy ở nhà/văn phòng không cần mở router, kèm dòng lệnh vibervnbot đầy đủ cho người thích terminal.",
              },
            ].map((x) => (
              <div key={x.t} className="glass card-hover rounded-2xl p-4">
                <x.icon className="mb-3 size-5 text-emerald-300" />
                <div className="text-sm font-semibold text-[#f4f7fb]">{x.t}</div>
                <div className="mt-1 text-xs leading-relaxed text-[#9aa6b8]">{x.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0b0e14] px-3.5 py-1.5 font-mono text-[11px] text-[#8b95a7]">
            <Laptop className="size-3.5 text-emerald-300" />
            <span>Mọi tác vụ &amp; dữ liệu vẫn chạy an toàn trên máy tính chủ của bạn</span>
          </div>
        </div>

        {/* Phone illustration */}
        <div className="relative mx-auto w-full max-w-[340px]">
          <div
            className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(52,211,153,0.22),transparent)] blur-2xl"
            aria-hidden
          />
          <div className="ring-glow rounded-[44px] border border-white/[0.12] bg-[#0b0e14] p-3">
            <div className="overflow-hidden rounded-[34px] border border-white/[0.07] bg-[#070a0f]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 pb-3 pt-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,#6ee7b7,#22d3ee)] text-xs font-bold text-[#03130d]">
                    VB
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#f4f7fb]">ViberVN Bot</div>
                    <div className="font-mono text-[10.5px] text-emerald-300">
                      WASM · Cloudflare HTTPS
                    </div>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                  scrypt
                </span>
              </div>
              <div className="space-y-2.5 px-3 py-4">
                <Bubble>
                  Team Studio vừa hoàn tất báo cáo doanh thu Q4 và xuất sẵn file Excel (.xlsx).
                </Bubble>
                <Bubble me>Gửi cho mình và tạo mã VietQR thu hồi công nợ 2,5 triệu nhé</Bubble>
                <Bubble>
                  Đã đính kèm báo cáo và thẻ VietQR 2.500.000 đ. Bạn duyệt gửi email cho khách hàng
                  chứ?
                </Bubble>
                <div className="flex gap-2 pl-1">
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                    Duyệt gửi
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#9aa6b8]">
                    Xem trước
                  </span>
                </div>
                <Bubble me>Duyệt gửi</Bubble>
                <Bubble>Đã gửi xong. Mình sẽ báo ngay khi khách phản hồi.</Bubble>
              </div>
              <div className="m-3 rounded-full border border-white/[0.08] bg-[#111621] px-4 py-2.5 text-xs text-[#8b95a7]">
                Nhắn cho Bot hoặc @team…
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
