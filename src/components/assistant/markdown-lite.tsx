"use client";

import React from "react";
import { CopyButton } from "./copy-button";

function renderCodeOnly(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(`[^`]+`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    nodes.push(
      <code
        key={key++}
        className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[12px] font-normal text-emerald-200"
      >
        {token.slice(1, -1)}
      </code>,
    );
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#f4f7fb]">
          {renderCodeOnly(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[12px] text-emerald-200"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const label = linkMatch[1];
        const href = linkMatch[2].trim();
        if (href.startsWith("/docs/") && !href.startsWith("//")) {
          nodes.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 underline decoration-emerald-400/40 underline-offset-2 transition hover:text-emerald-200"
            >
              {label}
            </a>,
          );
        } else {
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

type Segment =
  | { kind: "code"; lang: string; code: string }
  | { kind: "text"; content: string };

function splitFencedCode(raw: string): Segment[] {
  const normalized = raw.replace(/\r\n/g, "\n");
  const segments: Segment[] = [];
  const fenceRe = /```([^\n]*)\n([\s\S]*?)```/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRe.exec(normalized)) !== null) {
    if (match.index > lastIdx) {
      const textPart = normalized.slice(lastIdx, match.index).trim();
      if (textPart) segments.push({ kind: "text", content: textPart });
    }
    segments.push({
      kind: "code",
      lang: match[1].trim() || "code",
      code: match[2].replace(/\n$/, ""),
    });
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < normalized.length) {
    const tail = normalized.slice(lastIdx);
    const openFenceIdx = tail.indexOf("```");
    if (openFenceIdx >= 0) {
      const beforeFence = tail.slice(0, openFenceIdx).trim();
      if (beforeFence) {
        segments.push({ kind: "text", content: beforeFence });
      }
      const afterOpen = tail.slice(openFenceIdx + 3);
      const nlIdx = afterOpen.indexOf("\n");
      if (nlIdx >= 0) {
        const lang = afterOpen.slice(0, nlIdx).trim() || "code";
        const code = afterOpen.slice(nlIdx + 1).replace(/\n$/, "");
        segments.push({ kind: "code", lang, code });
      } else {
        segments.push({ kind: "code", lang: afterOpen.trim() || "code", code: "" });
      }
    } else {
      const rest = tail.trim();
      if (rest) segments.push({ kind: "text", content: rest });
    }
  }
  return segments;
}

/**
 * Safe minimal Markdown renderer without dangerouslySetInnerHTML.
 * Supports paragraphs, unordered/ordered lists, fenced code blocks (including streaming open blocks)
 * with copy button, **bold**, `inline code`, and safe /docs/... links only.
 */
export function MarkdownLite({ text }: { text: string }) {
  const segments = splitFencedCode(text);

  return (
    <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[#d0d6e0]">
      {segments.map((seg, sIdx) => {
        if (seg.kind === "code") {
          return (
            <div
              key={`code-${sIdx}`}
              className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#070a0f]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-3 py-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8b95a7]">
                  {seg.lang}
                </span>
                {seg.code ? <CopyButton text={seg.code} ariaLabel="Sao chép đoạn mã" /> : null}
              </div>
              <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed text-emerald-200">
                <code>{seg.code}</code>
              </pre>
            </div>
          );
        }

        const blocks = seg.content
          .split(/\n{2,}/)
          .map((b) => b.trim())
          .filter(Boolean);

        return blocks.map((block, bIdx) => {
          const lines = block
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          const isUl = lines.length > 0 && lines.every((l) => /^[-•*]\s+/.test(l));
          const isOl = lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l));

          if (isUl) {
            return (
              <ul
                key={`${sIdx}-${bIdx}`}
                className="list-disc space-y-1.5 pl-4 marker:text-emerald-400/75"
              >
                {lines.map((line, lIdx) => (
                  <li key={lIdx}>{renderInline(line.replace(/^[-•*]\s+/, ""))}</li>
                ))}
              </ul>
            );
          }

          if (isOl) {
            return (
              <ol
                key={`${sIdx}-${bIdx}`}
                className="list-decimal space-y-1.5 pl-4 marker:text-emerald-400/75"
              >
                {lines.map((line, lIdx) => (
                  <li key={lIdx}>{renderInline(line.replace(/^\d+\.\s+/, ""))}</li>
                ))}
              </ol>
            );
          }

          return (
            <p key={`${sIdx}-${bIdx}`} className="break-words">
              {lines.map((line, lIdx) => (
                <React.Fragment key={lIdx}>
                  {lIdx > 0 ? <br /> : null}
                  {renderInline(line)}
                </React.Fragment>
              ))}
            </p>
          );
        });
      })}
    </div>
  );
}
