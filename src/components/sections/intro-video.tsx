import { SectionHead } from "./section-head";

export function IntroVideo() {
  return (
    <section id="gioi-thieu" className="scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto w-full max-w-[1100px]">
        <SectionHead
          kicker="Video giới thiệu"
          title="Xem ViberVN Bot chạy trên app thật"
          desc="Dựng từ ảnh chụp và màn hình ứng dụng thực tế, có lời thoại và phụ đề tiếng Việt."
          center
        />
        <div className="window-bezel overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#121620]/90 px-4 py-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
            </div>
            <span className="font-mono text-[10.5px] text-[#8b95a7]">
              viberbot-intro.mp4 · Tiếng Việt
            </span>
          </div>
          <video
            className="block aspect-video w-full bg-[#050608]"
            controls
            playsInline
            preload="metadata"
            poster="/video/viberbot-intro-poster.jpg"
            src="/video/viberbot-intro.mp4"
          >
            Video giới thiệu ViberVN Bot, có phụ đề và lồng tiếng tiếng Việt.
          </video>
        </div>
      </div>
    </section>
  );
}
