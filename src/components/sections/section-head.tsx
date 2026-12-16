import { cn } from "@/lib/utils";

export function SectionHead({
  kicker,
  title,
  desc,
  center,
}: {
  kicker: string;
  title: React.ReactNode;
  desc?: string;
  center?: boolean;
}) {
  return (
    <div className={cn("mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-300/95">
        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
        {kicker}
      </div>
      <h2 className="text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#f4f7fb] sm:text-[2.6rem] sm:leading-[1.12]">
        {title}
      </h2>
      {desc ? (
        <p className="mt-4 text-pretty text-[#9aa6b8] sm:text-lg sm:leading-relaxed">{desc}</p>
      ) : null}
    </div>
  );
}
