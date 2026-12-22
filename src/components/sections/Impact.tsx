"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FadeIn, SplitHeading } from "@/components/ui/Reveal";
import { useChapterActive } from "@/components/stage/ChapterContext";

// PLACEHOLDER numbers — replace with Diwine code's real figures.
const STATS = [
  { value: 120, suffix: "+", label: "Products delivered", area: "Web · Mobile · Platforms" },
  { value: 45, suffix: "+", label: "Enterprise clients", area: "Scale-ups to global brands" },
  { value: 12, suffix: "", label: "Countries served", area: "Asia · Europe · Americas" },
  { value: 99.9, suffix: "%", label: "Uptime across platforms", area: "Real-time systems" },
];


function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = useChapterActive();
  useEffect(() => {
    const el = ref.current!;
    if (!active) {
      // reset after the chapter has faded out, so it counts up again next visit
      const t = gsap.delayedCall(0.6, () => (el.textContent = "0"));
      return () => {
        t.kill();
      };
    }
    const decimals = value % 1 === 0 ? 0 : 1;
    const o = { v: 0 };
    const tw = gsap.to(o, {
      v: value,
      duration: 2.2,
      delay: 0.6,
      ease: "power3.out",
      onUpdate: () => (el.textContent = o.v.toFixed(decimals)),
    });
    return () => {
      tw.kill();
    };
  }, [value, active]);
  return (
    <span className="tabular-nums">
      <span ref={ref}>0</span>
      <span className="text-accent">{suffix}</span>
    </span>
  );
}

export default function Impact() {
  return (
    <section id="impact" className="relative flex min-h-svh flex-col pb-28 pt-[136px]">
      <div className="px-6 md:px-12">
        <FadeIn className="mb-8 flex items-center gap-4 text-sm">
          <span className="text-accent">04</span>
          <span className="h-px w-10 bg-zinc-700" />
          <span className="hud-text text-zinc-400">Impact</span>
        </FadeIn>
        <SplitHeading
          className="chapter-title mb-10 max-w-[22ch]"
          lines={["Outcomes measured", { text: "in production.", className: "title-accent" }]}
        />

        <FadeIn stagger={0.1} className="grid border-t border-zinc-800 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="border-b border-zinc-800 py-8 sm:pr-8 lg:border-b-0 lg:border-r lg:pl-8 lg:first:pl-0 lg:last:border-r-0">
              <p className="mb-6 hud-text text-[11px] text-zinc-500">{s.area}</p>
              <p className="mb-3 text-6xl font-medium tracking-tight md:text-7xl">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="text-zinc-400">{s.label}</p>
            </div>
          ))}
        </FadeIn>
      </div>

    </section>
  );
}
