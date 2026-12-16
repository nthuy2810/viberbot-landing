import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "ViberVN Bot — Trợ lý AI siêu nhẹ làm việc thay bạn (v0.9.8)",
  description:
    "Trợ lý AI cá nhân viết bằng Rust GPUI & TypeScript (không cần Python): Team Studio 3 cột, Bộ não ACP Agent (Claude Code/Codex/Gemini CLI), xuất file PDF/Word/Excel, VietQR, Kho bảo mật browser_vault và chạy trên WebAssembly/điện thoại.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`dark ${beVietnam.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
