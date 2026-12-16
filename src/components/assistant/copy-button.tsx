"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for non-HTTPS contexts
    }
  }
  if (typeof document !== "undefined") {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus({ preventScroll: true });
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export function CopyButton({
  text,
  label = "Sao chép",
  copiedLabel = "Đã chép",
  ariaLabel,
  className,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    const ok = await copyTextSafe(text);
    if (ok) setCopied(true);
  }

  const baseLabel = ariaLabel ?? label;

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      data-copied={copied ? "true" : "false"}
      aria-label={copied ? `${baseLabel} (${copiedLabel})` : baseLabel}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10.5px] transition",
        copied
          ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
          : "border-white/[0.09] bg-white/[0.03] text-[#8b95a7] hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-[#f4f7fb]",
        className,
      )}
    >
      {copied ? <Check className="size-3 shrink-0" /> : <Copy className="size-3 shrink-0" />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
