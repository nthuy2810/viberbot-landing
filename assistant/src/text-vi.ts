const STOPWORDS_ACCENTED = new Set([
  "là",
  "của",
  "và",
  "các",
  "những",
  "một",
  "với",
  "từ",
  "ở",
  "tại",
  "về",
  "để",
  "này",
  "đó",
  "thì",
  "mà",
  "cho",
  "được",
  "bị",
  "như",
  "rất",
  "cũng",
  "the",
  "and",
  "for",
  "with",
]);

const STOPWORDS_ASCII = new Set([
  "la",
  "cua",
  "va",
  "cac",
  "nhung",
  "mot",
  "voi",
  "tu",
  "o",
  "tai",
  "ve",
  "de",
  "nay",
  "do",
  "thi",
  "ma",
  "cho",
  "duoc",
  "bi",
  "nhu",
  "rat",
  "cung",
  "the",
  "and",
  "for",
  "with",
]);

const SYNONYM_RULES: Array<{ pattern: RegExp; extra: string[] }> = [
  {
    pattern: /\b(dao dong|dynamic island)\b/i,
    extra: ["dynamic", "island", "dao", "dong", "thu", "nho"],
  },
  {
    pattern: /\b(nhap nhanh|quick entry|shift\+space|phim tat)\b/i,
    extra: ["quick", "entry", "nhap", "nhanh", "phim", "tat"],
  },
  {
    pattern: /\b(kho bao mat|kho mat khau|browser_vault|vault)\b/i,
    extra: ["browser_vault", "kho", "bao", "mat", "mat", "khau"],
  },
  {
    pattern: /\b(xuat file|tao file|excel|xlsx|pdf|docx|word|pptx|powerpoint|create_file)\b/i,
    extra: ["create_file", "xuat", "file", "pdf", "docx", "xlsx", "pptx"],
  },
  {
    pattern: /\b(vietqr|present_card|render_ui|the tuong tac|dat ban)\b/i,
    extra: ["vietqr", "present_card", "render_ui", "the", "tuong", "tac"],
  },
  {
    pattern: /\b(bo nao|claude code|codex|gemini cli|opencode|oh my pi|acp)\b/i,
    extra: ["acp", "acp_agents.brain", "bo", "nao", "mcp", "claude", "codex", "gemini"],
  },
  {
    pattern: /\b(dien thoai|cloudflare|tunnel|webassembly|wasm|phone & web|qr)\b/i,
    extra: ["cloudflare", "tunnel", "phone", "web", "webassembly", "qr", "scrypt"],
  },
  {
    pattern: /\b(tu cap nhat|chu ky|ed25519|hoan nguyen|previous)\b/i,
    extra: ["ed25519", "sha-256", "previous", "cap", "nhat"],
  },
  {
    pattern: /\b(team studio|inspector|hand-?offs|du an|projects)\b/i,
    extra: ["team", "studio", "inspector", "hand-offs", "shelf", "board", "tickets", "playbook", "projects"],
  },
  {
    pattern: /\b(ban do sao|learning map|self-review|curator|lessons)\b/i,
    extra: ["learning", "map", "self-review", "curator", "lessons", "tu", "hoc"],
  },
  {
    pattern: /\b(python|uv\.exe|gpui|rust)\b/i,
    extra: ["python", "rust", "gpui", "typescript", "cai", "dat", "windows"],
  },
  // --- Wave 4: Everyday colloquial synonyms & aliases ---
  {
    pattern: /\b(viberbot\s*vn|viberbotvn|viberbot|viber\s*vn\s*bot|viber\s*vn|vibervnbot)\b/i,
    extra: ["vibervn", "bot", "tro", "ly", "ai"],
  },
  {
    pattern: /\b(la\s*gi|gioi\s*thieu|tong\s*quan|lam\s*duoc\s*gi|lam\s*duoc\s*nhung\s*gi|co\s*gi\s*hay|chuc\s*nang|tinh\s*nang|dung\s*de\s*lam\s*gi)\b/i,
    extra: [
      "vibervn",
      "bot",
      "gioi",
      "thieu",
      "tong",
      "quan",
      "tinh",
      "nang",
      "chuc",
      "nang",
      "may",
      "tinh",
      "trinh",
      "duyet",
      "tu",
      "dong",
      "hoa",
    ],
  },
  {
    pattern: /\b(khac\s*gi|so\s*sanh|uu\s*diem|diem\s*manh|chatgpt|gpt|gemini)\b/i,
    extra: [
      "vibervn",
      "bot",
      "tong",
      "quan",
      "khac",
      "biet",
      "may",
      "tinh",
      "trinh",
      "duyet",
      "team",
      "studio",
      "telegram",
      "zalo",
    ],
  },
  {
    pattern: /\b(mat\s*tien|ton\s*tien|tinh\s*phi|tra\s*phi|co\s*phi|gia\s*sao|gia\s*ca|bao\s*nhieu|chi\s*phi|bang\s*gia|free|mien\s*phi|cloud\s*host|goi)\b/i,
    extra: [
      "mien",
      "phi",
      "0d",
      "bang",
      "gia",
      "chi",
      "phi",
      "an",
      "toan",
      "khoa",
      "api",
      "acp",
      "cloud",
      "starter",
      "pro",
      "max",
    ],
  },
  {
    // Avoid matching Vietnamese "mac dinh" with trailing lookahead
    pattern: /\b(may\s*mac|macbook|imac|mac\s*os|macos|osx)\b|\bmac\b(?!\s+dinh)/i,
    extra: ["macos", "apple", "silicon", "intel", "dmg", "zip", "cai", "dat", "tai", "ve"],
  },
  {
    pattern: /\b(tai\s*ve|tai\s*app|tai\s*ung\s*dung|download|bo\s*cai|cai\s*dat|win|windows|linux|ubuntu)\b/i,
    extra: [
      "tai",
      "ve",
      "bo",
      "cai",
      "windows",
      "msix",
      "nsis",
      "macos",
      "dmg",
      "linux",
      "appimage",
      "deb",
      "cai",
      "dat",
    ],
  },
  {
    pattern: /\b(cach\s*dung|su\s*dung|bat\s*dau|nguoi\s*moi|lam\s*quen|huong\s*dan)\b/i,
    extra: ["bat", "dau", "nhanh", "lam", "quen", "huong", "dan", "giao", "dien", "tro", "chuyen"],
  },
  {
    pattern: /\b(du\s*lieu|rieng\s*tu|luu\s*o\s*dau|an\s*toan|bao\s*mat|mat\s*khau)\b/i,
    extra: ["du", "lieu", "may", "tinh", "rieng", "tu", "an", "toan", "bao", "mat", "browser_vault", "ed25519"],
  },
  {
    pattern: /\b(ho\s*tro|lien\s*he|bao\s*loi|loi|khac\s*phuc|su\s*co)\b/i,
    extra: ["khac", "phuc", "su", "co", "hoi", "dap", "vibervnbot", "doctor"],
  },
];

export interface QueryKind {
  isOverviewOrComparison: boolean;
  hasBrandAlias: boolean;
}

const OVERVIEW_OR_COMPARISON_RE =
  /\b(la\s*gi|gioi\s*thieu|tong\s*quan|lam\s*duoc\s*gi|lam\s*duoc\s*nhung\s*gi|co\s*gi\s*hay|khac\s*gi|so\s*sanh|uu\s*diem|diem\s*manh|chatgpt|nguoi\s*moi|bat\s*dau\s*nhanh|dung\s*de\s*lam\s*gi)\b/i;

const BRAND_ALIAS_RE =
  /\b(viberbot\s*vn|viberbotvn|viberbot|viber\s*vn\s*bot|viber\s*vn|vibervnbot)\b/i;

const UNSUPPORTED_SUBJECT_RE =
  /\b(harmonyos|harmony\s*os|symbian|blackberry|windows\s*phone|watchos|tvos|wearos|kaios|playstation|xbox|nintendo)\b/i;

export function classifyQueryKind(query: string): QueryKind {
  const normalizedAscii = stripVietnameseDiacritics(query).replace(/\s+/g, " ").trim();
  return {
    isOverviewOrComparison: OVERVIEW_OR_COMPARISON_RE.test(normalizedAscii),
    hasBrandAlias: BRAND_ALIAS_RE.test(normalizedAscii),
  };
}

export function hasUnsupportedSubject(query: string): boolean {
  const normalizedAscii = stripVietnameseDiacritics(query).replace(/\s+/g, " ").trim();
  return UNSUPPORTED_SUBJECT_RE.test(normalizedAscii);
}

export function normalizeAccented(input: string): string {
  return input.normalize("NFC").toLowerCase();
}

export function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u0111\u0110]/g, "d")
    .normalize("NFC")
    .toLowerCase();
}

const TOKEN_RE = /[\p{L}\p{N}]+(?:[._+-][\p{L}\p{N}]+)*/gu;

export function tokenizeAccented(input: string, dropStopwords = true): string[] {
  const normalized = normalizeAccented(input);
  const matches = normalized.match(TOKEN_RE) ?? [];
  const out: string[] = [];
  for (const raw of matches) {
    const token = raw.replace(/^[._+-]+|[._+-]+$/g, "");
    if (!token) continue;
    if (dropStopwords && STOPWORDS_ACCENTED.has(token)) continue;
    out.push(token);
  }
  return out;
}

export function tokenizeAscii(input: string, dropStopwords = true): string[] {
  const normalized = stripVietnameseDiacritics(input);
  const matches = normalized.match(TOKEN_RE) ?? [];
  const out: string[] = [];
  for (const raw of matches) {
    const token = raw.replace(/^[._+-]+|[._+-]+$/g, "");
    if (!token) continue;
    if (dropStopwords && STOPWORDS_ASCII.has(token)) continue;
    out.push(token);
  }
  return out;
}

export function expandQueryTokens(query: string): {
  accented: string[];
  ascii: string[];
  normalizedAscii: string;
} {
  const accented = tokenizeAccented(query, true);
  const ascii = tokenizeAscii(query, true);
  const normalizedAscii = stripVietnameseDiacritics(query).replace(/\s+/g, " ").trim();

  const extraAscii = new Set<string>();
  for (const rule of SYNONYM_RULES) {
    if (rule.pattern.test(normalizedAscii)) {
      for (const term of rule.extra) {
        extraAscii.add(term);
      }
    }
  }

  for (const term of extraAscii) {
    if (!ascii.includes(term)) ascii.push(term);
    if (!accented.includes(term)) accented.push(term);
  }

  return { accented, ascii, normalizedAscii };
}

export function redactPii(input: string): string {
  return input
    // Email addresses
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[EMAIL]")
    // Common secret keys / tokens (OpenAI, Anthropic, Google, Bearer)
    .replace(/\b(?:sk-[a-zA-Z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|ts_[A-Za-z0-9_-]{12,})\b/g, "[SECRET]")
    .replace(/\bBearer\s+[A-Za-z0-9._-]{12,}\b/gi, "Bearer [SECRET]")
    // Vietnamese 10-digit phone numbers (03/05/07/08/09 or +84)
    .replace(/(?:\+84|0)(?:3|5|7|8|9)\d(?:[\s.-]?\d){7}\b/g, "[PHONE]");
}
