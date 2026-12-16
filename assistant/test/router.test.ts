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
