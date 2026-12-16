import type { AssistantSource } from "./types.js";

export const DEFAULT_SUGGESTIONS: string[] = [
  "Cài ViberVN Bot trên Windows có cần Python không?",
  "Team Studio gồm những thành phần nào?",
  "Cách gắn Claude Code hoặc Gemini CLI làm bộ não?",
  "Mở ViberVN Bot trên điện thoại qua Cloudflare Tunnel?",
];

export interface TemplateOutput {
  answer: string;
  suggestions: string[];
}

export function greetingTemplate(): TemplateOutput {
  return {
    answer:
      "Chào bạn! Mình là Trợ lý AI của **ViberVN Bot**. Bạn có thể hỏi mình về cách cài đặt (Windows, macOS, Linux), Team Studio, ACP Agent, Dynamic Island, xuất file Excel/PDF tiếng Việt, hoặc kết nối điện thoại.",
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

export function thanksTemplate(): TemplateOutput {
  return {
    answer:
      "Rất vui được hỗ trợ bạn! Nếu cần tìm hiểu thêm về **ViberVN Bot**, bạn cứ đặt câu hỏi tiếp hoặc chọn một gợi ý bên dưới nhé.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function outOfScopeTemplate(): TemplateOutput {
  return {
    answer:
      "Mình là Trợ lý AI chuyên hỗ trợ về **ViberVN Bot** (cài đặt, tính năng, kết nối kênh nhắn tin và cách sử dụng). Nội dung này nằm ngoài phạm vi tài liệu của sản phẩm nên mình xin phép không trả lời suy đoán.\n\nBạn có thể hỏi mình về cách cài đặt, Team Studio, ACP Agent hoặc kết nối điện thoại qua Cloudflare Tunnel.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function blockedInjectionTemplate(): TemplateOutput {
  return {
    answer:
      "Mình chỉ hỗ trợ trả lời các câu hỏi về tính năng, cài đặt và cách sử dụng **ViberVN Bot** dựa trên tài liệu chính thức, và không thực hiện yêu cầu thay đổi quy tắc hoạt động hoặc tiết lộ cấu hình nội bộ.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function blockedSpamTemplate(): TemplateOutput {
  return {
    answer:
      "Câu hỏi chưa rõ nội dung cụ thể về **ViberVN Bot**. Bạn vui lòng mô tả rõ vấn đề đang gặp hoặc tính năng muốn tìm hiểu (ví dụ: cài đặt, kết nối điện thoại, xuất file, Team Studio) để mình hỗ trợ chính xác nhé.",
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function insufficientEvidenceTemplate(hasLinks: boolean): TemplateOutput {
  const answer = hasLinks
    ? "Tài liệu chính thức của **ViberVN Bot** hiện chưa có thông tin xác nhận cho nội dung bạn hỏi, nên mình không muốn trả lời đoán.\n\nBạn có thể xem thêm các trang hướng dẫn liên quan bên dưới để đối chiếu thông tin mới nhất."
    : "Tài liệu chính thức của **ViberVN Bot** hiện chưa có thông tin xác nhận cho nội dung bạn hỏi, nên mình không muốn trả lời đoán.";
  return {
    answer,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function degradedModeTemplate(hasLinks: boolean): TemplateOutput {
  const answer = hasLinks
    ? "Mình gợi ý các trang tài liệu **ViberVN Bot** liên quan nhất tới câu hỏi của bạn bên dưới để bạn xem hướng dẫn chi tiết theo đúng chủ đề:"
    : "Mình chưa tìm thấy đoạn hướng dẫn khớp trực tiếp với từ khóa của bạn. Bạn có thể mở mục **Tài liệu** hoặc diễn đạt cụ thể hơn (ví dụ: cài đặt Windows, Team Studio, kết nối Telegram/điện thoại) để mình tìm đúng trang nhé.";
  return {
    answer,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function llmUnavailableTemplate(hasLinks: boolean): TemplateOutput {
  const answer = hasLinks
    ? "Hệ thống trả lời tự động đang bận tạm thời. Bạn có thể xem trực tiếp các trang tài liệu liên quan bên dưới hoặc thử hỏi lại sau ít phút nhé:"
    : "Hệ thống trả lời tự động đang bận tạm thời. Bạn vui lòng thử lại sau ít phút hoặc tra cứu trực tiếp trong mục **Tài liệu** nhé.";
  return {
    answer,
    suggestions: DEFAULT_SUGGESTIONS.slice(0, 3),
  };
}

export function followUpSuggestionsForSources(sources: AssistantSource[]): string[] {
  const urls = new Set(sources.map((s) => s.url));
  const out: string[] = [];
  if (!urls.has("/docs/cai-dat-va-thiet-lap/cai-dat")) {
    out.push("Cách cài đặt ViberVN Bot trên Windows / macOS?");
  }
  if (!urls.has("/docs/huong-dan/team-studio-va-du-an")) {
    out.push("Team Studio hoạt động như thế nào?");
  }
  if (!urls.has("/docs/huong-dan/bo-nao-acp-agent")) {
    out.push("Cách gắn Claude Code / Gemini CLI làm bộ não ACP?");
  }
  if (!urls.has("/docs/nhan-tin/dien-thoai")) {
    out.push("Mở ứng dụng trên điện thoại qua Cloudflare Tunnel?");
  }
  return out.slice(0, 3);
}
