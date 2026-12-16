import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createHttpJevClient,
  JevError,
  validateGroundingResponse,
  validateTriageResponse,
} from "../src/jev-client.js";

describe("Jev response schema validator & HTTP client", () => {
  it("parses valid triage response with probabilities fallback", () => {
    const parsed = validateTriageResponse({
      model: "jev-1.14.0",
      answers: {
        in_scope: { type: "noul", noul: 0.95 },
        intent: {
          type: "choice",
          choice: "product_question",
          probabilities: { product_question: 0.91, out_of_scope: 0.09 },
        },
        needs_human: { type: "noul", noul: 0.05 },
      },
    });
    assert.equal(parsed.inScope, 0.95);
    assert.equal(parsed.intent, "product_question");
    assert.equal(parsed.intentConfidence, 0.91);
    assert.equal(parsed.needsHuman, 0.05);
  });

  it("rejects out-of-range probabilities and unknown intent labels", () => {
    assert.throws(
      () =>
        validateTriageResponse({
          answers: {
            in_scope: { type: "noul", noul: 1.5 },
            intent: { type: "choice", choice: "product_question", confidence: 0.9 },
            needs_human: { type: "noul", noul: 0.1 },
          },
        }),
      (err: unknown) => err instanceof JevError && err.reason === "invalid_schema",
    );

    assert.throws(
      () =>
        validateTriageResponse({
          answers: {
            in_scope: { type: "noul", noul: 0.9 },
            intent: { type: "choice", choice: "invented_label", confidence: 0.9 },
            needs_human: { type: "noul", noul: 0.1 },
          },
        }),
      (err: unknown) => err instanceof JevError && err.reason === "invalid_schema",
    );
  });

  it("rejects grounding response missing expected passage ids", () => {
    assert.throws(
      () =>
        validateGroundingResponse(
          { answers: { p_0: { type: "noul", noul: 0.8 } } },
          ["p_0", "p_1"],
        ),
      (err: unknown) => err instanceof JevError && err.reason === "invalid_schema",
    );
  });

  it("throws missing_api_key when TYPESAFE_API_KEY is empty", async () => {
    const client = createHttpJevClient({
      apiKey: "",
      baseUrl: "https://api.typesafe.ai/v1/systemone",
      model: "jev-latest",
      timeoutMs: 1000,
    });
    await assert.rejects(
      () => client.triage({ query: "hello", recentUserTurns: [] }),
      (err: unknown) => err instanceof JevError && err.reason === "missing_api_key",
    );
  });

  it("throws timeout when upstream hangs beyond jevTimeoutMs", async () => {
    const hangingFetch: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const e = new Error("aborted");
          e.name = "TimeoutError";
          reject(e);
        });
      });

    const client = createHttpJevClient({
      apiKey: "test-key",
      baseUrl: "https://api.typesafe.ai/v1/systemone",
      model: "jev-latest",
      timeoutMs: 80,
      fetchImpl: hangingFetch,
    });

    await assert.rejects(
      () => client.triage({ query: "test", recentUserTurns: [] }),
      (err: unknown) => err instanceof JevError && err.reason === "timeout",
    );
  });
});
