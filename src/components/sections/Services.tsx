"use client";

import { useEffect, useState } from "react";
import { FadeIn, SplitHeading } from "@/components/ui/Reveal";
import { sceneState, stage } from "@/lib/store";
import { CHAPTERS } from "@/lib/chapters";

const SERVICES = [
  {
    title: "Web & Mobile Products",
    body: "High-performance web and mobile products — accessible, secure and engineered to convert at enterprise scale.",
    tags: ["Next.js", "React Native", "Flutter"],
  },
  {
    title: "AI & Automation",
    body: "Production-grade AI: LLM assistants, intelligent workflows and data pipelines, with governance built in and ROI you can measure.",
    tags: ["LLMs", "RAG", "Agents"],
  },
  {
    title: "Real-time Platforms",
    body: "Low-latency systems for live data, trading and streaming — event-driven, fault-tolerant and fully observable.",
    tags: ["WebSockets", "Kafka", "Redis"],
  },
  {
    title: "Cloud & DevOps",
    body: "Infrastructure as code, zero-downtime delivery and end-to-end observability across AWS, Azure and GCP.",
    tags: ["AWS", "Kubernetes", "Terraform"],
  },
  {
    title: "Product & Experience Design",
    body: "Research-led UX, scalable design systems and immersive 3D experiences that elevate your brand.",
    tags: ["UX", "Design systems", "WebGL"],
  },
  {
    title: "Dedicated Teams",
    body: "Senior engineering squads that integrate with your roadmap — scale capacity up or down without friction.",
    tags: ["Managed squads", "Ownership", "Agile"],
  },
];

/** milliseconds each practice stays selected before the next one is shown */
const CYCLE_MS = 5000;
const CHAPTER = CHAPTERS.findIndex((c) => c.id === "solutions");

/**
 * Excellence: the six practices as a HUD list; the selected one opens its detail below.
 * The 3D ring of six blocks (VoxelCore) turns to bring the selected practice to the front.
 * The selection moves on by itself until the visitor points at the list.
 */
export default function Services() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    sceneState.service = active;
  }, [active]);

  useEffect(() => {
    if (held) return;
    const id = window.setInterval(() => {
      if (stage.chapter === CHAPTER) setActive((a) => (a + 1) % SERVICES.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
    // restarting on every change keeps the countdown line and the switch in step
  }, [held, active]);

  const s = SERVICES[active];

  return (
    <section id="solutions" className="chapter-split">
      <div className="chapter-split__copy chapter-split__copy--wide">
        <FadeIn className="hud-text mb-6 flex items-center gap-3 text-[11px] text-zinc-400 max-md:justify-center">
          <span className="text-accent">03</span>
          <span className="h-px w-8 bg-zinc-700" />
          Excellence
        </FadeIn>
        <SplitHeading className="chapter-title glow-text text-ice" lines={["Capabilities that move", { text: "the enterprise forward.", className: "title-accent" }]} />

        <FadeIn delay={0.15}>
          <ul
            className="mt-7 border-t border-white/[0.07] text-left"
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
          >
            {SERVICES.map((item, i) => {
              const on = i === active;
              return (
                <li key={item.title} className="border-b border-white/[0.07]">
                  <button
                    type="button"
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    aria-pressed={on}
                    className={`group relative flex w-full items-center gap-5 py-[9px] pl-4 pr-2 text-left transition-colors duration-300 ${
                      on ? "text-ice" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <span
                      className={`absolute left-0 top-1/2 h-[60%] w-[2px] -translate-y-1/2 bg-accent shadow-[0_0_10px_#3aa9ff] transition-transform duration-500 ${
                        on ? "scale-y-100" : "scale-y-0"
                      }`}
                    />
                    <span className={`hud-text text-[10px] ${on ? "text-accent" : "text-zinc-600"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[15px] font-medium tracking-tight md:text-[16px]">{item.title}</span>
                    <span
                      className={`text-sm transition-all duration-500 ${on ? "translate-x-0 text-accent opacity-100" : "-translate-x-2 opacity-0"}`}
                    >
                      →
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FadeIn>

        {/* detail of the selected practice; the key restarts its fade on every change */}
        <div key={active} className="service-detail mt-5 min-h-[104px] text-left">
          <p className="max-w-[480px] text-[14px] leading-relaxed text-zinc-400">{s.body}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {s.tags.map((t) => (
              <span key={t} className="hud-text border border-accent/30 bg-accent/[0.06] px-2.5 py-1 text-[10px] text-ice/80">
                {t}
              </span>
            ))}
          </div>
          {/* progress of the automatic cycle */}
          {!held && <span className="service-timer mt-5 block h-px w-full max-w-[480px] origin-left bg-accent/50" />}
        </div>
      </div>
    </section>
  );
}
