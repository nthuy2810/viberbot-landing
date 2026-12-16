import type { AssistantSource, GroundedPassage } from "./types.js";

export const DEFAULT_SUGGESTIONS: string[] = [
  "Cài ViberVN Bot trên Windows có cần Python không?",
  "Team Studio gồm những thành phần nào?",
  "Cách gắn Claude Code hoặc Gemini CLI làm bộ não?",
  "Mở ViberVN Bot trên điện thoại qua Cloudflare Tunnel?",
];

export function greetingTemplate(): { answer: string; suggestions: string[] } {
  return {
    answer:
      "Xin chào! Mình là **Trợ lý AI ViberVN Bot**, trả lời dựa trên tài liệu chính thức của dự án và được kiểm chứng căn cứ bằng **Jev** trước khi sinh câu trả lời.\n\nBạn có thể hỏi mình về cách cài đặt, Team Studio, Bộ não ACP Agent, xuất file/VietQR, kết nối Telegram/Zalo hoặc mở trên điện thoại.",
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

export function thanksTemplate(): { answer: string; suggestions: string[] } {
  return {
    answer:
      "Rất vui được hỗ trợ bạn! Nếu cần tra cứu thêm về tính năng, cài đặt hay khắc phục sự cố ViberVN Bot, bạn cứ nhắn mình bất cứ lúc nào nhé.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function outOfScopeTemplate(): { answer: string; suggestions: string[] } {
  return {
    answer:
      "Xin lỗi, mình chỉ hỗ trợ giải đáp các câu hỏi liên quan trực tiếp đến **ViberVN Bot** dựa trên tài liệu chính thức của dự án.\n\nBạn có thể thử một trong các chủ đề gợi ý bên dưới hoặc xem mục Tài liệu hướng dẫn.",
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

export function blockedInjectionTemplate(): { answer: string; suggestions: string[] } {
  return {
    answer:
      "Yêu cầu này không thuộc phạm vi hỗ trợ sản phẩm nên mình không thể thực hiện. Mình chỉ trả lời các câu hỏi về tính năng, cài đặt và cách sử dụng **ViberVN Bot** dựa trên tài liệu công khai.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function blockedSpamTemplate(): { answer: string; suggestions: string[] } {
  return {
    answer:
      "Mình chưa hiểu rõ câu hỏi của bạn. Hãy nhập câu hỏi cụ thể về **ViberVN Bot** (ví dụ: cài đặt, Team Studio, Bộ não ACP Agent, xuất file hay kết nối điện thoại) để mình tra cứu tài liệu giúp bạn nhé.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function insufficientEvidenceTemplate(sources: AssistantSource[]): {
  answer: string;
  suggestions: string[];
} {
  const hint =
    sources.length > 0
      ? "Mình có tìm thấy một vài mục tài liệu gần nhất bên dưới để bạn tham khảo thêm."
      : "Bạn có thể xem thêm tại mục Hỏi đáp hoặc Khắc phục sự cố trong tài liệu chính thức.";
  return {
    answer: `Thông tin này hiện **chưa được đề cập trong tài liệu chính thức của ViberVN Bot**, nên mình không đưa ra câu trả lời suy đoán để tránh sai lệch.\n\n${hint}`,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function degradedModeTemplate(sources: AssistantSource[]): {
  answer: string;
  suggestions: string[];
} {
  const listText =
    sources.length > 0
      ? "Hệ thống kiểm chứng tài liệu AI (**Jev**) đang tạm gián đoạn nên mình chưa thể tổng hợp câu trả lời tự động. Dưới đây là các trang tài liệu liên quan nhất tìm theo từ khóa để bạn xem trực tiếp:"
      : "Hệ thống kiểm chứng tài liệu AI (**Jev**) đang tạm gián đoạn nên mình chưa thể tổng hợp câu trả lời tự động. Bạn vui lòng xem trực tiếp các trang tài liệu chính thức bên dưới.";
  return {
    answer: listText,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function llmUnavailableTemplate(keptPassages: GroundedPassage[]): {
  answer: string;
  suggestions: string[];
} {
  const excerpts = keptPassages
    .slice(0, 2)
    .map((p) => `- **${p.chunk.title} (${p.chunk.section})**: ${p.chunk.snippet}`)
    .join("\n");
  return {
    answer: `Tầng kiểm chứng **Jev** đã tìm thấy tài liệu khớp với câu hỏi của bạn, nhưng dịch vụ tổng hợp câu trả lời (LLM) hiện đang tạm gián đoạn. Dưới đây là trích đoạn nguyên văn từ tài liệu chính thức:\n\n${excerpts}`,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function followUpSuggestionsForSources(sources: AssistantSource[]): string[] {
  const urls = new Set(sources.map((s) => s.url));
  const out: string[] = [];

  if (urls.has("/docs/cai-dat-va-thiet-lap/cai-dat")) {
    out.push("Cơ chế tự cập nhật ký số Ed25519 hoạt động thế nào?");
    out.push("Cách gắn Claude Code hoặc Gemini CLI làm bộ não?");
  } else if (urls.has("/docs/huong-dan/team-studio-va-du-an")) {
    out.push("Dự án (Projects) khác gì với Team Studio?");
    out.push("Làm sao lập lịch tự chạy cả đội Bot?");
  } else if (urls.has("/docs/huong-dan/bo-nao-acp-agent")) {
    out.push("Khi gắn ACP Agent thì Bot có giữ được công cụ cũ không?");
    out.push("Team Studio gồm những thành phần nào?");
  } else if (urls.has("/docs/huong-dan/the-tuong-tac-va-xuat-file")) {
    out.push("Xuất file PDF/Excel có cần bật Máy tính của bot không?");
    out.push("Kho bảo mật browser_vault bảo vệ mật khẩu thế nào?");
  } else if (
    urls.has("/docs/nhan-tin/dien-thoai") ||
    urls.has("/docs/nhan-tin/trinh-duyet-webassembly")
  ) {
    out.push("Mật khẩu mở trên điện thoại yêu cầu tối thiểu bao nhiêu ký tự?");
    out.push("Cách kết nối ViberVN Bot với Telegram và Zalo?");
  } else {
    out.push(...DEFAULT_SUGGESTIONS.slice(0, 2));
  }

  return out.slice(0, 3);
}
