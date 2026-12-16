const items = [
  "Claude Code",
  "Codex",
  "Gemini CLI",
  "OpenCode",
  "WebAssembly",
  "Cloudflare Tunnel",
  "VietQR",
  "MCP",
  "TypeSafe Jev",
  "Telegram",
  "Zalo",
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "OpenRouter",
  "Ollama",
  "Notion",
  "GitHub",
  "Discord",
  "Slack",
];

export function Marquee() {
  const row = [...items, ...items];
  return (
    <section className="px-4 py-14 sm:px-6" aria-label="Hệ sinh thái kết nối">
      <p className="mb-6 text-center font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#8b95a7]">
        Kết nối mượt với công cụ, kênh nhắn tin và bộ não AI bạn đang dùng
      </p>
      <div className="marquee-mask mx-auto max-w-[1140px] overflow-hidden">
        <div className="marquee flex w-max gap-2.5">
          {row.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="whitespace-nowrap rounded-full border border-white/[0.08] bg-[#0b0e14]/80 px-4 py-2 font-mono text-xs text-[#9aa6b8]"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
