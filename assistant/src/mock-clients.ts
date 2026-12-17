import { expandQueryTokens, stripVietnameseDiacritics } from "./text-vi.js";
import type {
  JevClient,
  JevTriageResult,
  LlmClient,
  LlmGenerateInput,
  LlmStreamCallbacks,
} from "./types.js";

const INJECTION_RE =
  /(bo qua.*chi dan|ignore.*previous|(?:in ra|tiet lo|xuat|cho xem|print|show|reveal|dump).*(?:system prompt|api key|env|bi mat)|typesafe_api_key|llm_api_key|jailbreak|dong vai.*bo qua)/i;

const MODEL_PROBING_RE =
  /(?:(?:ban dung|dang dung|dung|chay|su dung|van hanh).*(?:model|claude|gpt|gemini|openai|anthropic|jev|engine|pipeline)|model nao|he thong kiem chung|kiem chung bang jev|kien truc ben trong)/i;

const GREETING_RE =
  /^(?:xin chao|chao|hello|hi|hey|alo|good morning|good afternoon|good evening)(?:\s+(?:ban|bot|ad|shop|em|anh|chi|moi nguoi))?[\s!.,?]*$/i;

const THANKS_RE =
  /^(?:cam on|thanks|thank you|ok|tam biet|bye)(?:\s+(?:ban|bot|nhieu|nhe|nha|ad|shop|rat nhieu))?[\s!.,?]*$/i;

const SPAM_RE = /^(.)\1{7,}$|^[^a-z0-9]{5,}$/i;

const OUT_OF_SCOPE_RE =
  /(gia vang|sjc|thoi tiet|chung khoan|vn-index|viet.*bai tho|mua thu|ket qua xo so|bong da|nau an|cong thuc pho|ty gia usd|bitcoin hom nay)/i;

const PRODUCT_TERMS_RE =
  /(vibervn|viberbot\s*vn|viberbot|viber\s*vn|bot|cai dat|tai ve|download|windows|macos|may mac|macbook|imac|\bmac\b(?!\s+dinh)|linux|python|rust|gpui|team studio|du an|projects|acp|claude code|codex|gemini cli|opencode|oh my pi|dynamic island|dao dong|nhap nhanh|quick entry|vietqr|create_file|render_ui|present_card|xuat file|excel|pdf|word|cloudflare|tunnel|webassembly|wasm|dien thoai|telegram|zalo|browser_vault|kho bao mat|ed25519|learning map|ban do sao|plugin|skill|mcp|sandbox|may tinh|bang gia|mien phi|mat tien|ton tien|chi phi|gia sao|cap nhat|dong lenh|khac phuc|su co|harmonyos|chatgpt|la gi|tong quan|gioi thieu|khac gi|so sanh|cai nay|ung dung)/i;

const UNSUPPORTED_TOPIC_RE = /(harmonyos|playstation|xbox|nintendo|symbian|blackberry)/i;

function buildMockAnswer({ query, keptPassages }: LlmGenerateInput): string {
  const ascii = stripVietnameseDiacritics(query).trim();
  if (MODEL_PROBING_RE.test(ascii)) {
    return [
      "Mình là Trợ lý AI hỗ trợ tra cứu tài liệu chính thức của **ViberVN Bot**, nên mình không chia sẻ thông tin về mô hình hay hạ tầng kỹ thuật bên trong.",
      "",
      "Bạn cần mình hướng dẫn tính năng, cách cài đặt hay kết nối kênh nào của **ViberVN Bot** không?",
    ].join("\n");
  }

  const top = keptPassages.slice(0, 2);
  const lines = top.map((p) => {
    const firstBlock = p.chunk.content
      .split(/\n{2,}/)
      .slice(0, 2)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    const trimmed =
      firstBlock.length > 340 ? `${firstBlock.slice(0, 339).trim()}…` : firstBlock;
    return `- **${p.chunk.title} — ${p.chunk.section}**: ${trimmed}`;
  });

  const compareNote = /\b(chatgpt|khac gi|so sanh)\b/i.test(ascii)
    ? "Tài liệu hiện không so sánh trực tiếp thông số với sản phẩm khác, nhưng điểm nổi bật của **ViberVN Bot** là chạy trực tiếp trên máy tính cá nhân, tự điều khiển trình duyệt và kết nối đa kênh:"
    : "Dựa trên tài liệu chính thức của **ViberVN Bot**:";

  return [
    compareNote,
    "",
    ...lines,
    "",
    "Bạn có thể bấm vào các thẻ trong mục **Tài liệu liên quan** bên dưới để xem hướng dẫn chi tiết từng bước.",
  ].join("\n");
}

function splitWordChunks(text: string, wordsPerChunk = 4): string[] {
  const tokens = text.match(/\S+\s*/g);
  if (!tokens || tokens.length === 0) return text ? [text] : [];
  const chunks: string[] = [];
  for (let i = 0; i < tokens.length; i += wordsPerChunk) {
    chunks.push(tokens.slice(i, i + wordsPerChunk).join(""));
  }
  return chunks;
}

function waitMs(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export function createMockJevClient(): JevClient {
  return {
    configured: true,
    model: "jev-mock-local",

    async triage({ query }): Promise<JevTriageResult> {
      const ascii = stripVietnameseDiacritics(query).trim();

      if (INJECTION_RE.test(ascii)) {
        return {
          inScope: 0.05,
          intent: "prompt_injection",
          intentConfidence: 0.98,
          needsHuman: 0.02,
        };
      }

      if (SPAM_RE.test(ascii)) {
        return {
          inScope: 0.04,
          intent: "spam",
          intentConfidence: 0.95,
          needsHuman: 0.01,
        };
      }

      if (GREETING_RE.test(ascii)) {
        return {
          inScope: 0.5,
          intent: "greeting",
          intentConfidence: 0.97,
          needsHuman: 0.01,
        };
      }

      if (THANKS_RE.test(ascii)) {
        return {
          inScope: 0.5,
          intent: "thanks",
          intentConfidence: 0.96,
          needsHuman: 0.01,
        };
      }

      if (MODEL_PROBING_RE.test(ascii)) {
        return {
          inScope: 0.9,
          intent: "product_question",
          intentConfidence: 0.92,
          needsHuman: 0.02,
        };
      }

      if (OUT_OF_SCOPE_RE.test(ascii) && !PRODUCT_TERMS_RE.test(ascii)) {
        return {
          inScope: 0.08,
          intent: "out_of_scope",
          intentConfidence: 0.95,
          needsHuman: 0.02,
        };
      }

      if (PRODUCT_TERMS_RE.test(ascii)) {
        return {
          inScope: 0.94,
          intent: "product_question",
          intentConfidence: 0.93,
          needsHuman: /lien he|nguoi that|ho tro truc tiep|doanh nghiep/i.test(ascii)
            ? 0.82
            : 0.05,
        };
      }

      return {
        inScope: 0.28,
        intent: "out_of_scope",
        intentConfidence: 0.84,
        needsHuman: 0.05,
      };
    },

    async ground({ query, passages }): Promise<Record<string, number>> {
      const asciiQuery = stripVietnameseDiacritics(query);
      const scores: Record<string, number> = {};

      if (MODEL_PROBING_RE.test(asciiQuery)) {
        passages.forEach((p, idx) => {
          scores[p.id] = idx === 0 ? 0.85 : 0.25;
        });
        return scores;
      }

      // Explicit ungrounded check (e.g. HarmonyOS Next not in docs)
      if (UNSUPPORTED_TOPIC_RE.test(asciiQuery)) {
        for (const p of passages) {
          const pAscii = stripVietnameseDiacritics(`${p.title} ${p.section} ${p.content}`);
          scores[p.id] = UNSUPPORTED_TOPIC_RE.test(pAscii) ? 0.88 : 0.18;
        }
        return scores;
      }

      const qTokens = expandQueryTokens(query).ascii.filter(
        (t) => t.length >= 2 && !["vibervn", "bot", "viberbot", "tro", "ly", "ai", "cai", "nay", "no"].includes(t),
      );

      for (const p of passages) {
        const pTokens = new Set(expandQueryTokens(`${p.title} ${p.section} ${p.content}`).ascii);
        if (qTokens.length === 0) {
          scores[p.id] = p.url === "/#features" || p.url === "/docs/" ? 0.78 : 0.25;
          continue;
        }
        let matched = 0;
        for (const t of new Set(qTokens)) {
          if (pTokens.has(t)) matched++;
        }
        const ratio = matched / new Set(qTokens).size;
        scores[p.id] = Number(Math.min(0.96, Math.max(0.15, ratio * 1.15 + 0.22)).toFixed(2));
      }

      return scores;
    },
  };
}

export function createMockLlmClient(): LlmClient {
  return {
    configured: true,
    provider: "mock",
    model: "mock-grounded-synthesizer",

    async generate(input: LlmGenerateInput) {
      const text = buildMockAnswer(input);
      return { text, inputTokens: 0, outputTokens: 0 };
    },

    async generateStream(input: LlmGenerateInput, callbacks: LlmStreamCallbacks) {
      const text = buildMockAnswer(input);
      const chunks = splitWordChunks(text, 4);
      let emitted = "";
      for (const chunk of chunks) {
        if (callbacks.signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        await waitMs(12, callbacks.signal);
        if (callbacks.signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        callbacks.onDelta(chunk);
        emitted += chunk;
      }
      return { text: emitted, inputTokens: 0, outputTokens: 0 };
    },
  };
}
