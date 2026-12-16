import fs from "node:fs";
import path from "node:path";
import { tokenizeAccented, tokenizeAscii } from "./text-vi.js";
import type { KnowledgeChunk, KnowledgeIndex } from "./types.js";

interface DocsJsonShape {
  navigation?: {
    groups?: Array<{
      group: string;
      pages: string[];
    }>;
  };
}

interface LandingFactInput {
  id: string;
  url: string;
  group: string;
  title: string;
  section: string;
  content: string;
}

const MAX_CHUNK_CHARS = 1600;
const OVERLAP_WORDS = 40;

export function slugToPublicUrl(slug: string): string {
  const clean = slug.replace(/^\/+|\/+$/g, "");
  if (clean === "index" || clean === "") return "/docs/";
  return `/docs/${clean}`;
}

export function parseFrontmatter(raw: string): {
  title: string;
  description: string;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { title: "", description: "", body: raw };
  }
  const fm = match[1] ?? "";
  const body = match[2] ?? "";
  const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m);
  const descMatch = fm.match(/^description:\s*["']?(.+?)["']?\s*$/m);
  return {
    title: (titleMatch?.[1] ?? "").trim(),
    description: (descMatch?.[1] ?? "").trim(),
    body,
  };
}

export function cleanMdxToMarkdown(body: string): string {
  let text = body.replace(/\r\n/g, "\n");

  // Preserve semantic titles from Mintlify JSX components BEFORE stripping tags
  text = text.replace(/<Accordion\b[^>]*\btitle=["']([^"']+)["'][^>]*>/gi, "\n### $1\n");
  text = text.replace(/<Step\b[^>]*\btitle=["']([^"']+)["'][^>]*>/gi, "\n### Bước: $1\n");
  text = text.replace(/<Tab\b[^>]*\btitle=["']([^"']+)["'][^>]*>/gi, "\n### Tab: $1\n");
  text = text.replace(/<Card\b[^>]*\btitle=["']([^"']+)["'][^>]*>/gi, "\n- **$1**: ");
  text = text.replace(/<Frame\b[^>]*\bcaption=["']([^"']+)["'][^>]*>/gi, "\n$1\n");

  // Remove images & self-closing media/JSX tags
  text = text.replace(/<img\b[^>]*\/?>/gi, "");
  text = text.replace(/<\/?(?:AccordionGroup|Accordion|Steps|Step|Tabs|Tab|CardGroup|Card|Frame|Note|Tip|Info|Warning|Check|kbd|br)\b[^>]*>/gi, "");
  text = text.replace(/<[^>]+>/g, "");

  // Convert markdown links [label](url) -> label (keep visible anchor text)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

  // Flatten markdown tables into readable lines while removing separator rows
  const lines = text.split("\n");
  const processedLines: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(trimmed)) {
      continue;
    }
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length > 0) {
        processedLines.push(cells.join(" — "));
      }
      continue;
    }
    processedLines.push(line.replace(/^\s{2,}/, ""));
  }

  // Strip fenced code fence markers while preserving command/code content
  return processedLines
    .join("\n")
    .replace(/^```[\w-]*\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function makeSnippet(content: string, maxChars = 220): string {
  const flat = content.replace(/\s+/g, " ").trim();
  if (flat.length <= maxChars) return flat;
  const cut = flat.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function splitLongSection(content: string): string[] {
  if (content.length <= MAX_CHUNK_CHARS) return [content];
  const paragraphs = content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const results: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    if (!current) {
      current = para;
      continue;
    }
    if (current.length + para.length + 2 <= MAX_CHUNK_CHARS) {
      current = `${current}\n\n${para}`;
    } else {
      results.push(current);
      const words = current.split(/\s+/);
      const overlap = words.slice(-OVERLAP_WORDS).join(" ");
      current = overlap.length + para.length + 2 <= MAX_CHUNK_CHARS
        ? `${overlap}\n\n${para}`
        : para.slice(0, MAX_CHUNK_CHARS);
    }
  }
  if (current) results.push(current);
  return results;
}

interface RawSection {
  heading: string;
  content: string;
}

function splitIntoSections(cleaned: string, description: string): RawSection[] {
  const lines = cleaned.split("\n");
  const rawSections: RawSection[] = [];
  let currentHeading = "Tổng quan";
  let buffer: string[] = [];

  for (const line of lines) {
    const hMatch = line.match(/^#{2,3}\s+(.+?)\s*$/);
    if (hMatch) {
      const content = buffer.join("\n").trim();
      if (content) {
        rawSections.push({ heading: currentHeading, content });
      }
      currentHeading = (hMatch[1] ?? "Mục").replace(/\*\*/g, "").trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }

  const tail = buffer.join("\n").trim();
  if (tail) {
    rawSections.push({ heading: currentHeading, content: tail });
  }

  if (description) {
    if (rawSections.length === 0) {
      rawSections.push({ heading: "Tổng quan", content: description });
    } else if (rawSections[0]?.heading === "Tổng quan") {
      if (!rawSections[0].content.includes(description)) {
        rawSections[0].content = `${description}\n\n${rawSections[0].content}`;
      }
    } else {
      rawSections.unshift({ heading: "Tổng quan", content: description });
    }
  }

  // Merge tiny lead-in sections (< 40 chars) into the next section
  const merged: RawSection[] = [];
  for (let i = 0; i < rawSections.length; i++) {
    const sec = rawSections[i];
    if (!sec) continue;
    if (sec.content.length < 40 && i + 1 < rawSections.length) {
      const next = rawSections[i + 1];
      if (next) {
        next.content = `${sec.heading}: ${sec.content}\n\n${next.content}`;
        continue;
      }
    }
    merged.push(sec);
  }

  return merged;
}

function createChunk(params: {
  id: string;
  sourceType: "docs" | "landing";
  slug: string;
  url: string;
  group: string;
  title: string;
  section: string;
  content: string;
}): KnowledgeChunk {
  const combinedForTokens = `${params.title} ${params.section} ${params.content}`;
  const tokensAccented = tokenizeAccented(combinedForTokens, true);
  const tokensAscii = tokenizeAscii(combinedForTokens, true);
  const titleTokensAscii = tokenizeAscii(`${params.title} ${params.section}`, true);

  return {
    ...params,
    snippet: makeSnippet(params.content),
    tokensAccented,
    tokensAscii,
    titleTokensAscii,
    lenAccented: tokensAccented.length,
    lenAscii: tokensAscii.length,
  };
}

export function buildKnowledgeIndex(options: {
  docsDir: string;
  landingFactsPath?: string;
}): KnowledgeIndex {
  const docsJsonPath = path.join(options.docsDir, "docs.json");
  if (!fs.existsSync(docsJsonPath)) {
    throw new Error(`Không tìm thấy ${docsJsonPath}`);
  }

  const docsJson = JSON.parse(fs.readFileSync(docsJsonPath, "utf8")) as DocsJsonShape;
  const groups = docsJson.navigation?.groups ?? [];
  const chunks: KnowledgeChunk[] = [];
  const validUrls = new Set<string>();
  let docsPagesCount = 0;

  for (const grp of groups) {
    for (const slug of grp.pages) {
      const mdxPath = path.join(options.docsDir, `${slug}.mdx`);
      if (!fs.existsSync(mdxPath)) {
        throw new Error(`Broken slug trong docs.json: thiếu file ${mdxPath}`);
      }
      docsPagesCount++;
      const url = slugToPublicUrl(slug);
      validUrls.add(url);

      const raw = fs.readFileSync(mdxPath, "utf8");
      const { title, description, body } = parseFrontmatter(raw);
      const pageTitle = title || slug;
      const cleaned = cleanMdxToMarkdown(body);
      const sections = splitIntoSections(cleaned, description);

      let chunkIdx = 0;
      for (const sec of sections) {
        const parts = splitLongSection(sec.content);
        for (const part of parts) {
          chunks.push(
            createChunk({
              id: `${slug}#${chunkIdx++}`,
              sourceType: "docs",
              slug,
              url,
              group: grp.group,
              title: pageTitle,
              section: sec.heading,
              content: part,
            }),
          );
        }
      }
    }
  }

  // Load landing facts
  if (options.landingFactsPath && fs.existsSync(options.landingFactsPath)) {
    const facts = JSON.parse(
      fs.readFileSync(options.landingFactsPath, "utf8"),
    ) as LandingFactInput[];
    for (const fact of facts) {
      validUrls.add(fact.url);
      chunks.push(
        createChunk({
          id: fact.id,
          sourceType: "landing",
          slug: fact.id,
          url: fact.url,
          group: fact.group,
          title: fact.title,
          section: fact.section,
          content: fact.content,
        }),
      );
    }
  }

  // Compute corpus statistics for dual-layer BM25
  const dfAccented: Record<string, number> = {};
  const dfAscii: Record<string, number> = {};
  let totalLenAccented = 0;
  let totalLenAscii = 0;

  for (const chunk of chunks) {
    totalLenAccented += chunk.lenAccented;
    totalLenAscii += chunk.lenAscii;

    for (const token of new Set(chunk.tokensAccented)) {
      dfAccented[token] = (dfAccented[token] ?? 0) + 1;
    }
    for (const token of new Set(chunk.tokensAscii)) {
      dfAscii[token] = (dfAscii[token] ?? 0) + 1;
    }
  }

  const count = chunks.length || 1;
  return {
    version: "1.0",
    builtAt: new Date().toISOString(),
    docsPagesCount,
    chunksCount: chunks.length,
    avgLenAccented: totalLenAccented / count,
    avgLenAscii: totalLenAscii / count,
    dfAccented,
    dfAscii,
    validUrls: Array.from(validUrls).sort(),
    chunks,
  };
}

export function loadOrBuildKnowledgeIndex(options: {
  docsDir: string;
  landingFactsPath?: string;
  indexCachePath?: string;
  forceRebuild?: boolean;
}): KnowledgeIndex {
  const index = buildKnowledgeIndex({
    docsDir: options.docsDir,
    landingFactsPath: options.landingFactsPath,
  });

  if (options.indexCachePath) {
    try {
      fs.mkdirSync(path.dirname(options.indexCachePath), { recursive: true });
      fs.writeFileSync(options.indexCachePath, JSON.stringify(index, null, 2), "utf8");
    } catch {
      // Cache write failure should not prevent serving in read-only containers
    }
  }

  return index;
}
