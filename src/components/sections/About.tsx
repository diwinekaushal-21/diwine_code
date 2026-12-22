import { FadeIn, SplitHeading } from "@/components/ui/Reveal";

const PILLARS = [
  { title: "Mission", body: "Turn complex business challenges into secure, scalable software that compounds in value year after year." },
  { title: "Approach", body: "Senior-led squads, architecture-first thinking and transparent delivery — measured by outcomes, not hours." },
  { title: "Commitment", body: "Enterprise-grade quality: documented, tested code you fully own, and a partner who stays long after go-live." },
];

/** Full-screen, centred chapter: label → headline → story → call to action → three pillars. */
export default function About() {
  return (
    <section
      id="about"
      className="relative flex min-h-svh flex-col items-center justify-center px-6 py-28 text-center md:px-12 md:pb-32"
    >
      {/* soft dark halo keeps the copy readable over the 3D form */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_45%,rgb(3_10_26/0.94),transparent_80%)]" />

      <div className="relative flex flex-col items-center">
        <FadeIn className="hud-text mb-8 flex items-center gap-3 text-zinc-400">
          <span className="h-1.5 w-1.5 bg-ice shadow-[0_0_10px_#3aa9ff]" />
          About Diwine code
        </FadeIn>

        <SplitHeading
          className="chapter-title glow-text text-ice"
          lines={["The engineering partner", { text: "for ambitious enterprises", className: "title-accent" }]}
        />

        <FadeIn delay={0.15} className="mt-8 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
          Diwine code is a product-engineering firm for organisations where software is the business.
          Architects, engineers and designers work as one accountable team — from strategy and architecture
          to delivery, scale and long-term support.
        </FadeIn>

        <FadeIn delay={0.25} className="mt-10">
          <a href="#contact" className="btn-ghost">
            <span className="text-accent">▸</span> Partner with us
          </a>
        </FadeIn>

        <FadeIn stagger={0.08} delay={0.3} className="mt-16 grid w-full max-w-5xl gap-px bg-[rgb(120_150_255/0.13)] text-left md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div key={p.title} className="bg-ink/80 p-6 backdrop-blur-md md:p-7">
              <p className="hud-text mb-4 flex items-center gap-3 text-accent">
                0{i + 1}
                <span className="h-px w-6 bg-zinc-700" />
                <span className="text-ice">{p.title}</span>
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">{p.body}</p>
            </div>
          ))}
        </FadeIn>
      </div>
    </section>
  );
}
