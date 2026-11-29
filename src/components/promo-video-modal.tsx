"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX, X } from "lucide-react";

const STORAGE_KEY = "vbvn-promo-v0.9.6-seen";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VIDEO_SRC = "/video/viberbot-v0.9.6-promo.mp4";
const POSTER = "/video/viberbot-v0.9.6-promo-poster.jpg";

function seenRecently(): boolean {
  try {
    const at = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < TTL_MS;
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* storage unavailable: the popup may show again, which is acceptable */
  }
}

/** Promo video shown once per visitor (7 days) on first visit. */
export function PromoVideoModal() {
  const [mounted, setMounted] = useState(false); // in the DOM
  const [visible, setVisible] = useState(false); // drives the fade/scale
  const [muted, setMuted] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (seenRecently()) return;
    const t = window.setTimeout(() => {
      markSeen();
      lastFocus.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    }, 700);
    return () => window.clearTimeout(t);
  }, []);

  // Try muted autoplay; fall back to a big play button when the browser refuses.
  useEffect(() => {
    if (!mounted) return;
    closeRef.current?.focus();
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p) p.then(() => setBlocked(false)).catch(() => setBlocked(true));
  }, [mounted]);

  // Lock page scroll while open.
  useEffect(() => {
    if (!mounted) return;
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [mounted]);

  const close = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.querySelectorAll("source").forEach((s) => s.removeAttribute("src"));
      v.load();
    }
    setVisible(false);
    window.setTimeout(() => {
      setMounted(false);
      lastFocus.current?.focus?.();
    }, 250);
  }, []);

  // Esc to close, keep Tab inside the dialog.
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), video[controls], [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mounted, close]);

  const playWithSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    setMuted(false);
    v.play().then(() => setBlocked(false)).catch(() => {
      v.muted = true;
      setMuted(true);
    });
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) void v.play().catch(() => undefined);
  };

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-3 transition-opacity duration-300 ease-out sm:p-6 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      data-testid="promo-modal"
    >
      <div className="pointer-events-none absolute inset-0 bg-black/75 backdrop-blur-md" aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-modal-title"
        className={`relative w-full max-w-[1100px] transition-all duration-300 ease-out ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
              Mới · v0.9.6
            </p>
            <h2 id="promo-modal-title" className="truncate text-lg font-bold tracking-tight sm:text-2xl">
              Xem ViberVN Bot v0.9.6
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Đóng video"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 backdrop-blur transition hover:border-emerald-400/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="ring-glow relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12]">
          <video
            ref={videoRef}
            className="block aspect-video w-full"
            controls
            playsInline
            muted
            preload="metadata"
            poster={POSTER}
            onPlay={() => setBlocked(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          >
            <source src={VIDEO_SRC} type="video/mp4" />
            Video giới thiệu ViberVN Bot v0.9.6, lồng tiếng tiếng Việt.
          </video>

          {blocked && (
            <button
              type="button"
              onClick={playWithSound}
              aria-label="Phát video"
              className="absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/20"
            >
              <span className="btn-brand flex size-20 items-center justify-center rounded-full shadow-2xl sm:size-24">
                <Play className="ml-1 size-9 fill-current sm:size-10" />
              </span>
            </button>
          )}

          {!blocked && muted && (
            <button
              type="button"
              onClick={toggleMute}
              className="btn-brand absolute left-3 top-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-lg sm:left-4 sm:top-4"
            >
              <VolumeX className="size-4" />
              Bật tiếng
            </button>
          )}
          {!blocked && !muted && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label="Tắt tiếng"
              className="absolute left-3 top-3 inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur sm:left-4 sm:top-4"
            >
              <Volume2 className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
