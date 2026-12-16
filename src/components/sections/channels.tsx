import { ArrowUpRight, Globe, Laptop, Link2, QrCode, Smartphone } from "lucide-react";
import { DOCS_URL } from "@/lib/site";
import { SectionHead } from "./section-head";

function Bubble({ me, children }: { me?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={
        me
          ? "ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md border border-emerald-400/30 bg-emerald-500/20 px-3 py-2 text-[13px] text-[#f4f7fb]"
          : "w-fit max-w-[86%] rounded-2xl rounded-bl-md border border-white/[0.08] bg-[#121620] px-3 py-2 text-[13px] text-[#d0d6e0]"
      }
    >
      {children}
    </div>
  );
}

export function Channels() {
  return (
    <section
      id="channels"
      className="scroll-mt-20 border-y border-white/[0.06] bg-[#0b0e14]/65 px-4 py-24 sm:px-6"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <SectionHead
            kicker="Nhắn tin & WebAssembly"
            accent="cyan"
            title={
              <>
                Mở trọn ứng dụng trên{" "}
                <span className="text-gradient">điện thoại &amp; trình duyệt</span>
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
                href: `${DOCS_URL}/nhan-tin/tong-quan`,
              },
              {
                icon: QrCode,
                t: "Mở trên điện thoại (Cloudflare Tunnel)",
                d: "Bật Cài đặt → Gateways → Phone & web, đặt mật khẩu ≥ 8 ký tự (hash scrypt) và quét mã QR vào ngay không cần mở cổng mạng.",
                href: `${DOCS_URL}/nhan-tin/dien-thoai`,
              },
              {
                icon: Globe,
                t: "Trình duyệt WebAssembly",
                d: "Biên dịch nguyên giao diện Rust GPUI sang WebAssembly (WebGPU/WebGL2), tự co gọn ngăn kéo mượt trên màn hình < 720px.",
                href: `${DOCS_URL}/nhan-tin/trinh-duyet-webassembly`,
              },
              {
                icon: Link2,
                t: "Liên kết thiết bị & CLI",
                d: "Kết nối nhiều máy ở nhà/văn phòng không cần mở router, kèm dòng lệnh vibervnbot đầy đủ cho người thích terminal.",
                href: `${DOCS_URL}/nhan-tin/lien-ket-thiet-bi`,
              },
            ].map((x) => (
              <a
                key={x.t}
                href={x.href}
                className="surface-card card-hover group rounded-2xl p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <x.icon className="size-5 text-cyan-300" />
                  <ArrowUpRight className="size-3.5 text-[#626b7c] transition group-hover:text-cyan-300" />
                </div>
                <div className="text-sm font-semibold text-[#f4f7fb]">{x.t}</div>
                <div className="mt-1 text-xs leading-relaxed text-[#8b95a7]">{x.d}</div>
              </a>
            ))}
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#121620] px-3.5 py-1.5 font-mono text-[11px] text-[#8b95a7]">
            <Laptop className="size-3.5 text-cyan-300" />
            <span>Mọi tác vụ &amp; dữ liệu vẫn chạy an toàn trên máy tính chủ của bạn</span>
          </div>
        </div>

        {/* Phone illustration */}
        <div className="relative mx-auto w-full max-w-[340px]">
          <div
            className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.20),transparent)] blur-2xl"
            aria-hidden
          />
          <div className="window-bezel rounded-[44px] p-3">
            <div className="overflow-hidden rounded-[34px] border border-white/[0.07] bg-[#080a0f]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 pb-3 pt-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,#6ee7b7,#22d3ee)] text-xs font-bold text-[#03130d]">
                    VB
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#f4f7fb]">ViberVN Bot</div>
                    <div className="font-mono text-[10.5px] text-cyan-300">
                      WASM · Cloudflare HTTPS
                    </div>
                  </div>
                </div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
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
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#8b95a7]">
                    Xem trước
                  </span>
                </div>
                <Bubble me>Duyệt gửi</Bubble>
                <Bubble>Đã gửi xong. Mình sẽ báo ngay khi khách phản hồi.</Bubble>
              </div>
              <div className="m-3 rounded-full border border-white/[0.08] bg-[#121620] px-4 py-2.5 text-xs text-[#8b95a7]">
                Nhắn cho Bot hoặc @team…
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
