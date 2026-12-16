"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Menu, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/logo";
import { LatestVersion } from "@/components/latest-version";
import { dispatchOpenAssistant } from "@/lib/assistant";
import { DOCS_URL, FALLBACK_VERSION } from "@/lib/site";
import { cn } from "@/lib/utils";

const links = [
  { href: "#features", label: "Tính năng" },
  { href: "#computer", label: "Máy tính" },
  { href: "#channels", label: "Nhắn tin" },
  { href: "#pricing", label: "Bảng giá" },
  { href: "#faq", label: "Hỏi đáp" },
  { href: DOCS_URL, label: "Tài liệu" },
];

export function SiteHeader({ version = FALLBACK_VERSION }: { version?: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-300",
        scrolled
          ? "border-b border-white/[0.08] bg-[#050608]/85 backdrop-blur-xl shadow-[inset_0_-1px_0_rgba(255,255,255,0.04)]"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <a href="#top" aria-label="ViberVN Bot">
            <Logo />
          </a>
          <span className="hidden rounded-full border border-white/[0.09] bg-[#121620] px-2 py-0.5 font-mono text-[10.5px] text-emerald-300 sm:inline-flex">
            v<LatestVersion initial={version} />
          </span>
        </div>

        <nav
          className="hidden items-center gap-1 text-sm text-[#8b95a7] lg:flex"
          aria-label="Điều hướng"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 transition-colors hover:bg-white/[0.06] hover:text-[#f4f7fb]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatchOpenAssistant()}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/[0.08] px-3.5 text-xs font-medium text-emerald-200 shadow-[inset_0_1px_0_rgba(167,243,208,0.12)] transition hover:border-emerald-300/60 hover:bg-emerald-400/[0.16] hover:text-[#f4f7fb] sm:inline-flex"
          >
            <Sparkles className="size-3.5 text-emerald-300" />
            <span>Hỏi AI</span>
          </button>

          <a
            href="#download"
            className={cn(
              buttonVariants({ size: "sm" }),
              "btn-brand hidden h-9 rounded-full border-0 px-4 font-semibold sm:inline-flex",
            )}
          >
            Tải miễn phí
            <ArrowRight className="size-3.5" />
          </a>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="border-white/[0.12] bg-[#0b0e14] lg:hidden"
                  aria-label="Mở menu"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs border-white/[0.08] bg-[#0b0e14]/98 backdrop-blur-xl">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Điều hướng mobile">
                {links.map((l) => (
                  <SheetClose
                    key={l.href}
                    render={
                      <a
                        href={l.href}
                        className="rounded-lg px-3 py-2.5 text-sm text-[#d0d6e0] hover:bg-white/[0.06] hover:text-[#f4f7fb]"
                      />
                    }
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                  </SheetClose>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    dispatchOpenAssistant();
                  }}
                  className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 text-sm font-medium text-emerald-200"
                >
                  <Sparkles className="size-4 text-emerald-300" />
                  Hỏi Trợ lý AI
                </button>
                <SheetClose
                  render={
                    <a
                      href="#download"
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "btn-brand mt-2 w-full rounded-full border-0",
                      )}
                    />
                  }
                  onClick={() => setOpen(false)}
                >
                  Tải miễn phí
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
