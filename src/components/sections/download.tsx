"use client";

import { useEffect, useState } from "react";
import {
  Apple,
  CheckCircle2,
  Download as DownloadIcon,
  KeyRound,
  Monitor,
  Terminal,
} from "lucide-react";
import { DOWNLOAD_CLICK, DOWNLOAD_STATS_URL } from "@/lib/site";
import { LatestVersion } from "@/components/latest-version";
import { InstallTabs } from "@/components/install-tabs";
import { fetchLatestManifest, formatBytes, type DownloadManifest } from "@/lib/release";
import { SectionHead } from "./section-head";

type Link = { label: string; badge: string; href: string; id: string };

const platforms = [
  {
    icon: Monitor,
    title: "Windows 11",
    note: "x64 · 22H2+ · Không cần Python",
    links: [
      { id: "windows", label: "Bộ cài Windows (.msix)", badge: "x64", href: DOWNLOAD_CLICK.windows },
      {
        id: "windows-cert",
        label: "Chứng chỉ ViberVN-signing.cer",
        badge: "cert",
        href: DOWNLOAD_CLICK.windowsCert,
      },
    ] satisfies Link[],
  },
  {
    icon: Apple,
    title: "macOS 13+",
    note: "Apple Silicon hoặc Intel",
    links: [
      { id: "mac-arm64", label: "Bộ cài .dmg", badge: "Apple Silicon", href: DOWNLOAD_CLICK.macArm64 },
      { id: "mac-x64", label: "Bộ cài .dmg", badge: "Intel", href: DOWNLOAD_CLICK.macX64 },
      { id: "mac-arm64-zip", label: "Hoặc .zip", badge: "Apple Silicon", href: DOWNLOAD_CLICK.macArm64Zip },
      { id: "mac-x64-zip", label: "Hoặc .zip", badge: "Intel", href: DOWNLOAD_CLICK.macX64Zip },
    ] satisfies Link[],
  },
  {
    icon: Terminal,
    title: "Linux",
    note: "x86_64 hoặc arm64 · Không cần Python",
    links: [
      { id: "linux-x64", label: "Gói Linux (.AppImage)", badge: "x86_64", href: DOWNLOAD_CLICK.linuxX64 },
      { id: "linux-arm64", label: "Gói Linux (.AppImage)", badge: "arm64", href: DOWNLOAD_CLICK.linuxArm64 },
    ] satisfies Link[],
  },
];

function resolveLink(link: Link, manifest: DownloadManifest | null): Link & { size?: number } {
  const file = manifest?.files.find((f) => f.id === link.id);
  // Always go through /dl/<id> so the server-side counter runs once;
  // the stats service then 302s to the real file.
  if (!file) return link;
  return {
    ...link,
    size: file.size,
  };
}

type DownloadStats = {
  total: number;
  byId: Record<string, number>;
  byPlatform: Record<string, number>;
};

function useDownloadStats() {
  const [stats, setStats] = useState<DownloadStats | null>(null);
  useEffect(() => {
    let live = true;
    fetch(DOWNLOAD_STATS_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (live && s && typeof s.total === "number") setStats(s);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return stats;
}

function formatLuotTai(n: number) {
  return new Intl.NumberFormat("vi-VN").format(n);
}

export function DownloadSection({ version }: { version: string }) {
  const [manifest, setManifest] = useState<DownloadManifest | null>(null);
  const stats = useDownloadStats();

  useEffect(() => {
    let live = true;
    fetchLatestManifest()
      .then((m) => {
        if (live) setManifest(m);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return (
    <section id="download" className="scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto w-full max-w-[1200px]">
        <SectionHead
          kicker="Tải về miễn phí"
          title={
            <>
              Tải ViberVN Bot v<LatestVersion initial={version} />
            </>
          }
          desc="Kiến trúc Rust GPUI + TypeScript tích hợp sẵn, hoàn toàn không cần cài Python. Tải trực tiếp từ máy chủ này, hỗ trợ tự cập nhật ký số Ed25519 và tự giữ nguyên dữ liệu cũ trong ~/.vibervnbot."
          center
        />

        {stats ? (
          <p className="mb-8 text-center font-mono text-xs text-[#8b95a7]">
            <span className="font-semibold text-[#f4f7fb]">{formatLuotTai(stats.total)}</span> lượt tải
            <span className="mx-2 text-white/20">·</span>
            Windows {formatLuotTai(stats.byPlatform.windows ?? 0)}
            <span className="mx-1.5 text-white/20">·</span>
            macOS {formatLuotTai(stats.byPlatform.macos ?? 0)}
            <span className="mx-1.5 text-white/20">·</span>
            Linux {formatLuotTai(stats.byPlatform.linux ?? 0)}
          </p>
        ) : null}

        <div className="surface-panel rounded-3xl p-4 sm:p-6">
          <div className="grid gap-4 md:grid-cols-3">
            {platforms.map((p) => (
              <div key={p.title} className="surface-card rounded-2xl p-5">
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl border border-white/[0.1] bg-[#121620]">
                    <p.icon className="size-5 text-emerald-300" />
                  </span>
                  <div>
                    <div className="font-semibold text-[#f4f7fb]">{p.title}</div>
                    <div className="text-xs text-[#8b95a7]">{p.note}</div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {p.links.map((raw) => {
                    const l = resolveLink(raw, manifest);
                    return (
                      <a
                        key={l.id}
                        href={l.href}
                        download
                        className="group flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#080a0f] px-3.5 py-3 text-sm text-[#d0d6e0] transition hover:border-emerald-400/45 hover:bg-[#121620] hover:text-[#f4f7fb]"
                      >
                        <span className="flex min-w-0 items-center gap-2 font-medium">
                          <DownloadIcon className="size-4 shrink-0 text-[#8b95a7] transition group-hover:text-emerald-300" />
                          <span className="truncate">{l.label}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {l.size ? (
                            <span className="font-mono text-[11px] text-[#8b95a7]">
                              {formatBytes(l.size)}
                            </span>
                          ) : null}
                          <span className="rounded-full bg-white/[0.07] px-2 py-0.5 font-mono text-[10.5px] text-[#8b95a7]">
                            {l.badge}
                          </span>
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-white/[0.06] pt-4 text-xs text-[#8b95a7]">
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="size-3.5 text-emerald-300" />
              Tự cập nhật kiểm tra SHA-256 &amp; chữ ký Ed25519 (có hoàn nguyên{" "}
              <code className="font-mono text-[#d0d6e0]">previous</code>)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-300" />
              Tự nhập dữ liệu cũ tại <code className="font-mono text-[#d0d6e0]">~/.vibervnbot</code>
            </span>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-3xl">
          <h3 className="mb-4 text-center text-lg font-semibold text-[#f4f7fb]">
            Hướng dẫn cài nhanh
          </h3>
          <InstallTabs />
        </div>
      </div>
    </section>
  );
}
