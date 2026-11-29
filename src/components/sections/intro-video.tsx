export function IntroVideo() {
  return (
    <section id="gioi-thieu" className="scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mx-auto w-full max-w-[1100px]">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
          Video giới thiệu
        </p>
        <h2 className="mb-8 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Xem ViberVN Bot v0.9.6
        </h2>
        <div className="ring-glow overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12]">
          <video
            className="block aspect-video w-full"
            controls
            playsInline
            preload="metadata"
            poster="/video/viberbot-v0.9.6-promo-poster.jpg"
          >
            <source src="/video/viberbot-v0.9.6-promo.mp4" type="video/mp4" />
            Video giới thiệu ViberVN Bot v0.9.6, lồng tiếng tiếng Việt.
          </video>
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Quay từ app thật, có lời thoại tiếng Việt. Dài khoảng 2 phút.{" "}
          <a
            href="/video/viberbot-v0.9.6-promo-square.mp4"
            className="font-medium text-emerald-300 underline-offset-4 hover:underline"
          >
            Xem bản vuông 1 phút
          </a>
        </p>
      </div>
    </section>
  );
}
