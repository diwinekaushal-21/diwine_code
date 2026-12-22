import { FadeIn, SplitHeading } from "@/components/ui/Reveal";
import { EMAIL } from "@/lib/site";

/** Final chapter: a short call to action (no footer — company details live in About). */
export default function Contact() {
  return (
    <section id="contact" className="chapter-bottom">
      <FadeIn className="hud-text mb-6 flex items-center gap-3 text-[11px] text-zinc-400">
        <span className="text-accent">06</span>
        <span className="h-px w-8 bg-zinc-700" />
        Legacy
      </FadeIn>
      <SplitHeading className="chapter-title glow-text max-w-[22ch] text-ice" lines={["Let's engineer", { text: "what comes next.", className: "title-accent" }]} />
      <FadeIn delay={0.15} className="mt-5 max-w-[580px] text-[15px] leading-relaxed text-zinc-400">
        Share your challenge, product or platform. A senior architect will respond within one business day.
      </FadeIn>
      <FadeIn delay={0.25} className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={`mailto:${EMAIL}`} className="btn-ghost">
          <span className="text-accent">▸</span> {EMAIL}
        </a>
        <a href="#top" className="btn-ghost">
          Back to start
        </a>
      </FadeIn>
    </section>
  );
}
