"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { OpenAssistantButton } from "@/components/assistant/open-assistant-button";

const code = "rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]";

const faqs = [
  {
    q: "Cài ViberVN Bot có cần cài Python không?",
    a: "Không. ViberVN Bot v0.9.8 sử dụng kiến trúc Rust (GPUI) kết hợp TypeScript Backend (Node.js tích hợp sẵn), nên bạn không cần cài Python, môi trường ảo hay uv.exe trên máy tính cá nhân.",
  },
  {
    q: "Có dùng được tài khoản Claude Code, Codex hay Gemini CLI làm Bộ não không?",
    a: (
      <>
        Có. Vào <strong className="text-[#f4f7fb]">Cài đặt → Model → ACP Agents</strong> để gắn
        Claude Code, Codex, Gemini CLI, OpenCode, Oh My Pi hoặc agent tùy chỉnh làm Bộ não cho từng
        Bot. Agent tận dụng phiên đăng nhập sẵn trên máy bạn mà vẫn dùng đủ công cụ của ViberVN Bot
        qua cầu nối MCP cục bộ.
      </>
    ),
  },
  {
    q: "Dữ liệu mật khẩu trong Kho bảo mật (browser_vault) có gửi cho AI không?",
    a: (
      <>
        Không bao giờ. Mật khẩu và thông tin liên hệ lưu trong{" "}
        <code className={code}>browser_vault</code> nằm cục bộ trên máy bạn và chỉ tự điền trực
        tiếp vào đúng tên miền đã đăng ký — mô hình AI chỉ thấy nhãn đại diện, tuyệt đối không thấy
        giá trị mật khẩu thật.
      </>
    ),
  },
  {
    q: "ViberVN Bot chạy ở đâu? Dữ liệu của tôi đi đâu?",
    a: (
      <>
        Bot chạy ngay trên máy tính của bạn; lịch sử trò chuyện, trí nhớ, kỹ năng và cài đặt nằm tại{" "}
        <code className={code}>~/.vibervnbot</code>. Nội dung chỉ gửi tới nhà cung cấp mô hình AI
        bạn tự chọn, hoặc ở hoàn toàn trên máy nếu dùng mô hình cục bộ như Ollama.
      </>
    ),
  },
  {
    q: "Tôi có cần biết lập trình không?",
    a: "Không. Mọi thao tác từ trò chuyện, Team Studio, tạo file Excel/PDF, mã VietQR cho đến lịch tự động hóa đều dùng giao diện tiếng Việt trực quan. Dòng lệnh chỉ dành cho ai thích terminal.",
  },
  {
    q: "Dùng mô hình AI nào? Có tốn phí không?",
    a: "Ứng dụng miễn phí hoàn toàn trên máy bạn (không giới hạn số Bot hay Team Studio). Bạn trả phí mô hình AI trực tiếp cho nhà cung cấp mình chọn (OpenAI, Anthropic, Gemini, OpenRouter…), dùng miễn phí qua Ollama, hoặc dùng tài khoản sẵn có qua ACP Agent.",
  },
  {
    q: "Có mở được ứng dụng trên điện thoại và trình duyệt không?",
    a: (
      <>
        Có. Giao diện Rust GPUI chạy ngay trong trình duyệt qua{" "}
        <strong className="text-[#f4f7fb]">WebAssembly</strong>. Vào{" "}
        <strong className="text-[#f4f7fb]">Cài đặt → Gateways → Phone &amp; web</strong>, đặt mật
        khẩu tối thiểu 8 ký tự (lưu hash <code className={code}>scrypt</code>) rồi quét mã QR mở qua
        Cloudflare Quick Tunnel.
      </>
    ),
  },
  {
    q: "Tự cập nhật có an toàn và có mất dữ liệu không?",
    a: (
      <>
        Không mất dữ liệu. Ứng dụng tự kiểm tra mã băm SHA-256 và chữ ký số{" "}
        <strong className="text-[#f4f7fb]">Ed25519</strong> trước khi cập nhật, đồng thời giữ bản dự
        phòng <code className={code}>previous</code> để hoàn nguyên ngay nếu cần.
      </>
    ),
  },
];

export function FaqSection() {
  return (
    <div className="mx-auto max-w-3xl">
      <Accordion defaultValue={["item-0"]}>
        {faqs.map((item, i) => (
          <AccordionItem
            key={item.q}
            value={`item-${i}`}
            className="glass mb-3 rounded-2xl border px-5 last:border-b"
          >
            <AccordionTrigger className="py-4 text-left text-base text-[#f4f7fb] hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="pb-4 leading-relaxed text-[#9aa6b8]">
              <p>{item.a}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-400/20 bg-[#0b0e14]/90 p-5 text-center sm:flex-row sm:text-left">
        <div>
          <div className="text-sm font-semibold text-[#f4f7fb]">
            Còn câu hỏi khác về ViberVN Bot?
          </div>
          <p className="mt-1 text-xs text-[#9aa6b8]">
            Hỏi trực tiếp Trợ lý AI — kiểm chứng căn cứ bằng Jev và trích dẫn đúng trang tài liệu.
          </p>
        </div>
        <OpenAssistantButton label="Hỏi Trợ lý AI ngay" className="shrink-0" />
      </div>
    </div>
  );
}
