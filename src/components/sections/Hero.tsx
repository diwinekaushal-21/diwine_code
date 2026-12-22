import { FadeIn, SplitHeading } from "@/components/ui/Reveal";
import RotatingPhrase from "@/components/ui/RotatingPhrase";

/** Opening chapter: compact headline centred under the 3D form; its last line keeps decoding into a new promise. */
export default function Hero() {
  return (
    <section id="top" className="chapter-bottom">
      <FadeIn className="hud-text mb-6 flex items-center gap-3 text-[11px] text-zinc-400">
        <span className="h-1.5 w-1.5 bg-ice shadow-[0_0_10px_#3aa9ff]" />
        Enterprise engineering · AI · Cloud
      </FadeIn>

      <SplitHeading
        as="h1"
        className="chapter-title glow-text max-w-[24ch] text-ice"
        lines={[
          "Make your business run",
          {
            text: <RotatingPhrase phrases={["technology-driven", "enterprise-focused", "AI-powered", "in real time"]} />,
            className: "title-accent",
          },
        ]}
      />

      <FadeIn delay={0.15} className="mt-5 max-w-[600px] text-[15px] leading-relaxed text-zinc-400">
        We partner with enterprises and high-growth companies to design, build and operate mission-critical
        software — from intelligent automation to real-time platforms serving millions.
      </FadeIn>

      <FadeIn delay={0.25} className="mt-8">
        <a href="#solutions" className="btn-ghost">
          <span className="text-accent">▸</span> Explore our capabilities
        </a>
      </FadeIn>
    </section>
  );
}
