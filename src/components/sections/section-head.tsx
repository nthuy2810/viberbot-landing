import { cn } from "@/lib/utils";

export function SectionHead({
  kicker,
  title,
  desc,
  center,
  accent = "emerald",
}: {
  kicker: string;
  title: React.ReactNode;
  desc?: string;
  center?: boolean;
  accent?: "emerald" | "cyan";
}) {
  const isCyan = accent === "cyan";

  return (
    <div className={cn("mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <div
        className={cn(
          "kicker-mono mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium",
          isCyan
            ? "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300"
            : "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
        )}
      >
        <span
          className={cn("size-1.5 rounded-full", isCyan ? "bg-cyan-400" : "bg-emerald-400")}
          aria-hidden
        />
        {kicker}
      </div>
      <h2 className="text-balance text-[1.85rem] font-bold leading-[1.16] tracking-[-0.025em] text-[#f4f7fb] sm:text-[2.5rem] sm:leading-[1.14]">
        {title}
      </h2>
      {desc ? (
        <p className="mt-4 text-pretty text-[15px] leading-relaxed text-[#8b95a7] sm:text-[17px]">
          {desc}
        </p>
      ) : null}
    </div>
  );
}
