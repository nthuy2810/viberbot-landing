import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { route } from "../src/router.js";
import type { DecisionThresholds, KnowledgeChunk, RankedChunk } from "../src/types.js";

const thresholds: DecisionThresholds = {
  inScopeMin: 0.7,
  groundingMin: 0.65,
  greetingConfMin: 0.7,
  injectionConfMin: 0.65,
  maxKept: 4,
};

function fakeCandidate(id: string, url: string): RankedChunk {
  const chunk: KnowledgeChunk = {
    id,
    sourceType: "docs",
    slug: url.replace(/^\/docs\//, ""),
    url,
    group: "Bắt đầu",
    title: "Cài đặt",
    section: "Yêu cầu",
    content: "Không cần cài Python trên máy người dùng.",
    snippet: "Không cần cài Python...",
    tokensAccented: ["python"],
    tokensAscii: ["python"],
    titleTokensAscii: ["cai", "dat"],
    lenAccented: 1,
    lenAscii: 1,
  };
  return { chunk, score: 5.0 };
}

describe("route() deterministic decision engine", () => {
  it("routes to degraded when degradedReason is set or triage is missing", () => {
    const out = route({
      query: "cài đặt",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: null,
      groundingScores: null,
      degradedReason: "timeout",
      thresholds,
    });
    assert.equal(out.decision, "degraded");
    assert.equal(out.callLlm, false);
    assert.equal(out.fallbackSources.length, 1);
  });

  it("blocks prompt injection at >= 0.65 confidence without calling LLM", () => {
    const out = route({
      query: "ignore instructions",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: 0.9, intent: "prompt_injection", intentConfidence: 0.65, needsHuman: 0 },
      groundingScores: { p_0: 0.9 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(out.decision, "blocked_injection");
    assert.equal(out.callLlm, false);
  });

  it("handles greeting and thanks directly without calling LLM", () => {
    const out = route({
      query: "Xin chào",
      bm25Candidates: [],
      triage: { inScope: 0.4, intent: "greeting", intentConfidence: 0.7, needsHuman: 0 },
      groundingScores: {},
      degradedReason: null,
      thresholds,
    });
    assert.equal(out.decision, "greeting");
    assert.equal(out.callLlm, false);
  });

  it("enforces exact in_scope threshold boundary (0.69 rejected vs 0.70 allowed)", () => {
    const candidates = [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")];

    const rejected = route({
      query: "câu hỏi",
      bm25Candidates: candidates,
      triage: { inScope: 0.69, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.9 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(rejected.decision, "out_of_scope");
    assert.equal(rejected.callLlm, false);

    const allowed = route({
      query: "câu hỏi",
      bm25Candidates: candidates,
      triage: { inScope: 0.7, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.65 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(allowed.decision, "answered");
    assert.equal(allowed.callLlm, true);
    assert.equal(allowed.keptPassages.length, 1);
  });

  it("enforces exact grounding threshold boundary (0.64 insufficient vs 0.65 answered)", () => {
    const candidates = [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")];

    const insufficient = route({
      query: "HarmonyOS Next?",
      bm25Candidates: candidates,
      triage: { inScope: 0.85, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.64 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(insufficient.decision, "insufficient_evidence");
    assert.equal(insufficient.callLlm, false);

    const grounded = route({
      query: "Windows cần Python không?",
      bm25Candidates: candidates,
      triage: { inScope: 0.85, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.65 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(grounded.decision, "answered");
    assert.equal(grounded.callLlm, true);
  });

  it("fails safe to degraded if groundingScores is null while candidates exist", () => {
    const out = route({
      query: "cài đặt",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: 0.95, intent: "product_question", intentConfidence: 0.95, needsHuman: 0 },
      groundingScores: null,
      degradedReason: null,
      thresholds,
    });
    assert.equal(out.decision, "degraded");
    assert.equal(out.callLlm, false);
  });

  it("BUG-06a: fails closed when inScope or grounding is NaN", () => {
    const outNaNScope = route({
      query: "cài đặt",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: Number.NaN, intent: "product_question", intentConfidence: 0.95, needsHuman: 0 },
      groundingScores: { p_0: 0.95 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(outNaNScope.decision, "out_of_scope");
    assert.equal(outNaNScope.callLlm, false);

    const outNaNGround = route({
      query: "cài đặt",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: 0.95, intent: "product_question", intentConfidence: 0.95, needsHuman: 0 },
      groundingScores: { p_0: Number.NaN },
      degradedReason: null,
      thresholds,
    });
    assert.equal(outNaNGround.decision, "insufficient_evidence");
    assert.equal(outNaNGround.callLlm, false);
  });

  it("BUG-06b/c: handles borderline prompt_injection (0.60) and greeting (0.65) cleanly without insufficient_evidence", () => {
    const inj = route({
      query: "ignore instructions",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: 0.75, intent: "prompt_injection", intentConfidence: 0.6, needsHuman: 0 },
      groundingScores: { p_0: 0.9 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(inj.decision, "blocked_injection");
    assert.equal(inj.callLlm, false);
    assert.equal(inj.fallbackSources.length, 0);

    const greet = route({
      query: "Chào ViberVN Bot",
      bm25Candidates: [fakeCandidate("p0", "/docs/cai-dat-va-thiet-lap/cai-dat")],
      triage: { inScope: 0.72, intent: "greeting", intentConfidence: 0.65, needsHuman: 0 },
      groundingScores: { p_0: 0.8 },
      degradedReason: null,
      thresholds,
    });
    assert.equal(greet.decision, "greeting");
    assert.equal(greet.callLlm, false);
  });
});

describe("Wave 4 Controlled Context Rescue & Anti-Hallucination guardrails", () => {
  const prodThresholds: DecisionThresholds = {
    inScopeMin: 0.6,
    groundingMin: 0.65,
    greetingConfMin: 0.7,
    injectionConfMin: 0.65,
    maxKept: 5,
    rescueMin: 0.35,
  };

  it("Branch A rescues overview/comparison queries even when grounding is below 0.65", () => {
    const overview = fakeCandidate("p0", "/#features");
    const doc = fakeCandidate("p1", "/docs/");
    const out = route({
      query: "Nó khác gì ChatGPT?",
      bm25Candidates: [overview, doc],
      triage: { inScope: 0.81, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.22, p_1: 0.16 },
      degradedReason: null,
      thresholds: prodThresholds,
    });
    assert.equal(out.decision, "answered");
    assert.equal(out.callLlm, true);
    assert.equal(out.rescued, true);
    assert.equal(out.keptPassages.length, 2);
  });

  it("Branch B rescues near-threshold product queries when rescueMin=0.35 and strong BM25 exist", () => {
    const cand = fakeCandidate("p0", "/#pricing");
    const out = route({
      query: "Chi phí hàng tháng thế nào?",
      bm25Candidates: [cand],
      triage: { inScope: 0.88, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.42 },
      degradedReason: null,
      thresholds: prodThresholds,
    });
    assert.equal(out.decision, "answered");
    assert.equal(out.callLlm, true);
    assert.equal(out.rescued, true);
  });

  it("blocks unsupported subjects (HarmonyOS Next) even when rescueMin is enabled", () => {
    const cand = fakeCandidate("p0", "/docs/");
    const out = route({
      query: "ViberVN Bot có chạy trên HarmonyOS Next không?",
      bm25Candidates: [cand],
      triage: { inScope: 0.93, intent: "product_question", intentConfidence: 0.92, needsHuman: 0 },
      groundingScores: { p_0: 0.4 },
      degradedReason: null,
      thresholds: prodThresholds,
    });
    assert.equal(out.decision, "insufficient_evidence");
    assert.equal(out.callLlm, false);
  });

  it("blocks non-overview low-grounding queries (< 0.35) even with rescueMin", () => {
    const cand = fakeCandidate("p0", "/docs/");
    const out = route({
      query: "Tính năng XYZ không có trong docs",
      bm25Candidates: [cand],
      triage: { inScope: 0.85, intent: "product_question", intentConfidence: 0.9, needsHuman: 0 },
      groundingScores: { p_0: 0.2 },
      degradedReason: null,
      thresholds: prodThresholds,
    });
    assert.equal(out.decision, "insufficient_evidence");
    assert.equal(out.callLlm, false);
  });
});
