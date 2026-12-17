import { classifyQueryKind, expandQueryTokens, stripVietnameseDiacritics } from "./text-vi.js";
import type { KnowledgeChunk, KnowledgeIndex, RankedChunk } from "./types.js";

const K1 = 1.5;
const B = 0.75;
const MAX_CHUNKS_PER_URL = 2;

function countTermFreqs(tokens: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of tokens) {
    map.set(t, (map.get(t) ?? 0) + 1);
  }
  return map;
}

function bm25SingleLayer(
  queryTokens: string[],
  docTokens: string[],
  docLen: number,
  avgDl: number,
  dfMap: Record<string, number>,
  corpusSize: number,
): number {
  if (queryTokens.length === 0 || docLen === 0 || corpusSize === 0) return 0;
  const tfMap = countTermFreqs(docTokens);
  const uniqueQuery = new Set(queryTokens);
  let score = 0;

  const effectiveDocLen = Math.max(docLen, (avgDl || 1) * 0.45);
  for (const term of uniqueQuery) {
    const tf = tfMap.get(term) ?? 0;
    if (tf === 0) continue;
    const df = dfMap[term] ?? 0;
    const idf = Math.log(1 + (corpusSize - df + 0.5) / (df + 0.5));
    const norm = tf + K1 * (1 - B + B * (effectiveDocLen / (avgDl || 1)));
    score += idf * ((tf * (K1 + 1)) / norm);
  }

  return score;
}

function computeTitleAndPhraseBoost(
  queryAscii: string[],
  normalizedAsciiQuery: string,
  chunk: KnowledgeChunk,
): number {
  let boost = 1.0;

  if (queryAscii.length > 0 && chunk.titleTokensAscii.length > 0) {
    const titleSet = new Set(chunk.titleTokensAscii);
    const uniqueQ = Array.from(new Set(queryAscii));
    let matched = 0;
    for (const t of uniqueQ) {
      if (titleSet.has(t)) matched++;
    }
    const titleMatchRatio = matched / uniqueQ.length;
    boost *= 1.0 + 0.8 * titleMatchRatio;
  }

  // Phrase boost for >= 2 word queries appearing intact in title or content
  const queryWords = normalizedAsciiQuery.split(/\s+/).filter((w) => w.length >= 2);
  if (queryWords.length >= 2) {
    const haystack = stripVietnameseDiacritics(`${chunk.title} ${chunk.section} ${chunk.content}`);
    // Check full query or 2-3 word technical bigrams
    if (normalizedAsciiQuery.length >= 6 && haystack.includes(normalizedAsciiQuery)) {
      boost *= 1.35;
    } else {
      for (let i = 0; i < queryWords.length - 1; i++) {
        const bigram = `${queryWords[i]} ${queryWords[i + 1]}`;
        if (bigram.length >= 6 && haystack.includes(bigram)) {
          boost *= 1.18;
          break;
        }
      }
    }
  }

  return boost;
}

export function searchBm25(
  index: KnowledgeIndex,
  query: string,
  topK = 8,
): RankedChunk[] {
  const { accented, ascii, normalizedAscii } = expandQueryTokens(query);
  const { isOverviewOrComparison } = classifyQueryKind(query);
  if (accented.length === 0 && ascii.length === 0) return [];

  const n = index.chunks.length;
  const scored: RankedChunk[] = [];

  for (const chunk of index.chunks) {
    const sAcc = bm25SingleLayer(
      accented,
      chunk.tokensAccented,
      chunk.lenAccented,
      index.avgLenAccented,
      index.dfAccented,
      n,
    );
    const sAsc = bm25SingleLayer(
      ascii,
      chunk.tokensAscii,
      chunk.lenAscii,
      index.avgLenAscii,
      index.dfAscii,
      n,
    );

    const combined = 0.65 * sAcc + 0.35 * sAsc;
    if (combined <= 0) continue;

    let boost = computeTitleAndPhraseBoost(ascii, normalizedAscii, chunk);
    if (isOverviewOrComparison && (chunk.url === "/docs/" || chunk.slug === "landing/overview")) {
      boost *= 1.25;
    }
    scored.push({
      chunk,
      score: Number((combined * boost).toFixed(4)),
    });
  }

  scored.sort((a, b) => b.score - a.score);

  // Diversify: at most 2 chunks per URL
  const perUrlCount = new Map<string, number>();
  const diverse: RankedChunk[] = [];
  for (const item of scored) {
    const count = perUrlCount.get(item.chunk.url) ?? 0;
    if (count >= MAX_CHUNKS_PER_URL) continue;
    perUrlCount.set(item.chunk.url, count + 1);
    diverse.push(item);
    if (diverse.length >= topK) break;
  }

  return diverse;
}
