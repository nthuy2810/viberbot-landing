import { SiteHeader } from "@/components/site-header";
import { FaqSection } from "@/components/faq-section";
import { Hero } from "@/components/sections/hero";
import { Marquee } from "@/components/sections/marquee";
import { AppShowcase } from "@/components/sections/app-showcase";
import { JevShowcase } from "@/components/sections/jev-showcase";
import { Features } from "@/components/sections/features";
import { Computer } from "@/components/sections/computer";
import { Channels } from "@/components/sections/channels";
import { IntroVideo } from "@/components/sections/intro-video";
import { How } from "@/components/sections/how";
import { DownloadSection } from "@/components/sections/download";
import { Pricing } from "@/components/sections/pricing";
import { FinalCta, SiteFooter } from "@/components/sections/cta-footer";
import { SectionHead } from "@/components/sections/section-head";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { buildTimeVersion } from "@/lib/release";

export default async function HomePage() {
  const version = await buildTimeVersion();
  return (
    <>
      <div className="page-glow" aria-hidden />
      <SiteHeader version={version} />
      <main id="top" className="relative z-10 flex-1">
        <Hero shot="/screens/04-chat-reply.webp" version={version} />
        <Marquee />
        <AppShowcase />
        <JevShowcase />
        <Features />
        <Computer />
        <Channels />
        <IntroVideo />
        <How />
        <DownloadSection version={version} />
        <Pricing />
        <section id="faq" className="scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="mx-auto w-full max-w-[1200px]">
            <SectionHead kicker="Hỏi đáp" title="Câu hỏi thường gặp" center />
            <FaqSection />
          </div>
        </section>
        <FinalCta />
      </main>
      <SiteFooter version={version} />
      <AssistantWidget />
    </>
  );
}
