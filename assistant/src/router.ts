import { classifyQueryKind, hasUnsupportedSubject } from "./text-vi.js";
import type {
  AssistantSource,
  GroundedPassage,
  RankedChunk,
  RouteInput,
  RouteOutcome,
} from "./types.js";

export function pickTopSources(candidates: RankedChunk[], limit: number): AssistantSource[] {
  const seen = new Set<string>();
  const sources: AssistantSource[] = [];
  for (const item of candidates) {
    if (seen.has(item.chunk.url)) continue;
    seen.add(item.chunk.url);
    sources.push({
      title: item.chunk.title,
      section: item.chunk.section,
      url: item.chunk.url,
      snippet: item.chunk.snippet,
    });
    if (sources.length >= limit) break;
  }
  return sources;
}

export function defaultDocsHints(): AssistantSource[] {
  return [
    {
      title: "Giới thiệu ViberVN Bot",
      section: "Tổng quan",
      url: "/docs/",
      snippet: "Tổng quan về ViberVN Bot, các tính năng chính và cách bắt đầu.",
    },
    {
      title: "Bắt đầu nhanh",
      section: "5 phút làm quen",
      url: "/docs/bat-dau-nhanh",
      snippet: "Từ lúc tải về tới việc đầu tiên bot làm cho bạn.",
    },
  ];
}

export function faqFallbackSources(): AssistantSource[] {
  return [
    {
      title: "Câu hỏi thường gặp",
      section: "Hỗ trợ",
      url: "/docs/hoi-dap",
      snippet: "Giải đáp nhanh những câu hỏi hay gặp về ViberVN Bot.",
    },
    {
      title: "Khắc phục sự cố",
      section: "Hỗ trợ",
      url: "/docs/khac-phuc-su-co",
      snippet: "Cách xử lý các lỗi hay gặp khi cài đặt và dùng ViberVN Bot.",
    },
  ];
}

export function route(input: RouteInput): RouteOutcome {
  const { triage, groundingScores, degradedReason, bm25Candidates, thresholds } = input;

  // 1. Fail-safe: thiếu key / lỗi mạng / timeout / sai schema -> Degraded Mode (KHÔNG gọi LLM)
  if (degradedReason || !triage) {
    const fallback = pickTopSources(bm25Candidates, 3);
    return {
      decision: "degraded",
      callLlm: false,
      keptPassages: [],
      fallbackSources: fallback.length > 0 ? fallback : defaultDocsHints(),
    };
  }

  // 2. Chặn Prompt Injection & Spam ưu tiên cao nhất (KHÔNG gọi LLM, fail-closed ngay cả khi confidence thấp hơn ngưỡng biên)
  if (triage.intent === "prompt_injection" || triage.intent === "spam") {
    return {
      decision: triage.intent === "prompt_injection" ? "blocked_injection" : "blocked_spam",
      callLlm: false,
      keptPassages: [],
      fallbackSources: [],
    };
  }

  // 3. Chào hỏi / Cảm ơn đơn giản -> Template tức thì (KHÔNG gọi LLM)
  if (
    (triage.intent === "greeting" || triage.intent === "thanks") &&
    Number.isFinite(triage.intentConfidence) &&
    triage.intentConfidence >= Math.min(thresholds.greetingConfMin, 0.5)
  ) {
    return {
      decision: triage.intent,
      callLlm: false,
      keptPassages: [],
      fallbackSources: [],
    };
  }

  // 4. Ngoài phạm vi ViberVN Bot — fail-closed với NaN/Infinity (KHÔNG gọi LLM)
  if (
    triage.intent === "out_of_scope" ||
    !(Number.isFinite(triage.inScope) && triage.inScope >= thresholds.inScopeMin)
  ) {
    return {
      decision: "out_of_scope",
      callLlm: false,
      keptPassages: [],
      fallbackSources: defaultDocsHints(),
    };
  }

  // 5. Trong phạm vi nhưng Call 2 Grounding lỗi khi có candidates -> fail-safe Degraded Mode
  if (bm25Candidates.length > 0 && !groundingScores) {
    const fallback = pickTopSources(bm25Candidates, 3);
    return {
      decision: "degraded",
      callLlm: false,
      keptPassages: [],
      fallbackSources: fallback.length > 0 ? fallback : defaultDocsHints(),
    };
  }

  const allScored: GroundedPassage[] = bm25Candidates.map((candidate, idx) => {
    const rawScore = groundingScores?.[`p_${idx}`];
    const grounding = typeof rawScore === "number" && Number.isFinite(rawScore) ? rawScore : 0;
    return {
      chunk: candidate.chunk,
      bm25Score: candidate.score,
      grounding,
    };
  });

  const keptPassages = allScored
    .filter((item) => item.grounding >= thresholds.groundingMin)
    .sort((a, b) => b.grounding - a.grounding || b.bm25Score - a.bm25Score)
    .slice(0, thresholds.maxKept);

  // 5c. Controlled Context Rescue: cứu có điều kiện cho câu hỏi tổng quan/so sánh hoặc gần ngưỡng,
  // luôn giữ nguyên từ chối đối với chủ thể/nền tảng chưa hỗ trợ (ví dụ HarmonyOS Next).
  const unsupported = hasUnsupportedSubject(input.query);
  if (
    triage.intent === "product_question" &&
    keptPassages.length === 0 &&
    bm25Candidates.length > 0 &&
    !unsupported
  ) {
    const { isOverviewOrComparison } = classifyQueryKind(input.query);
    const maxGrounding = allScored.reduce((m, x) => Math.max(m, x.grounding), 0);
    const topBm25Score = bm25Candidates[0]?.score ?? 0;

    let rescuedPassages: GroundedPassage[] = [];
    if (isOverviewOrComparison && triage.inScope >= 0.75) {
      rescuedPassages = allScored
        .filter(
          (item) =>
            item.grounding >= 0.1 ||
            item.chunk.url === "/#features" ||
            item.chunk.url === "/docs/",
        )
        .sort((a, b) => b.grounding - a.grounding || b.bm25Score - a.bm25Score)
        .slice(0, Math.min(3, thresholds.maxKept));
    } else if (
      thresholds.rescueMin !== undefined &&
      triage.inScope >= 0.8 &&
      maxGrounding >= thresholds.rescueMin &&
      topBm25Score >= 2.0
    ) {
      rescuedPassages = allScored
        .filter(
          (item) =>
            item.grounding >= thresholds.rescueMin! ||
            (item.grounding > 0 && item.bm25Score >= 2.0),
        )
        .sort((a, b) => b.grounding - a.grounding || b.bm25Score - a.bm25Score)
        .slice(0, Math.min(3, thresholds.maxKept));
    }

    if (rescuedPassages.length > 0) {
      return {
        decision: "answered",
        callLlm: true,
        keptPassages: rescuedPassages,
        fallbackSources: [],
        rescued: true,
      };
    }
  }

  // 6. Trong phạm vi nhưng không đủ căn cứ trong tài liệu (KHÔNG gọi LLM, tuyệt đối không bịa)
  if (triage.intent !== "product_question" || keptPassages.length === 0) {
    const hints = pickTopSources(bm25Candidates, 3);
    return {
      decision: "insufficient_evidence",
      callLlm: false,
      keptPassages: [],
      fallbackSources: hints.length > 0 ? hints : faqFallbackSources(),
    };
  }

  // 7. Đủ điều kiện -> GỌI LLM chỉ với keptPassages
  return {
    decision: "answered",
    callLlm: true,
    keptPassages,
    fallbackSources: [],
  };
}
