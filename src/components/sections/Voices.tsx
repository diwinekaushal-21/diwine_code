"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { FadeIn } from "@/components/ui/Reveal";

// PLACEHOLDER quotes — replace with real, approved client testimonials before launch.
const QUOTES = [
  {
    quote: "They re-architected our real-time platform in twelve weeks. Latency fell by 70%, and our operations team finally has room to grow.",
    who: "CTO",
    org: "Sports-tech platform",
  },
  {
    quote: "Diwine code challenges the brief, simplifies the product and delivers with the discipline of a much larger firm.",
    who: "Founder",
    org: "FinTech startup",
  },
  {
    quote: "Their AI assistant now resolves most of our support tickets end to end. It paid for itself within the first quarter.",
    who: "Head of Operations",
    org: "E-commerce brand",
  },
];

export default function Voices() {
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const go = (dir: 1 | -1) => {
    const el = box.current!;
    gsap.to(el, {
      opacity: 0,
      y: -20 * dir,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => {
        setI((v) => (v + dir + QUOTES.length) % QUOTES.length);
        gsap.fromTo(el, { opacity: 0, y: 20 * dir }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
      },
    });
  };

  const q = QUOTES[i];

  return (
    <section id="voices" className="relative flex min-h-svh flex-col justify-center px-6 pb-28 pt-28 md:px-12">
      <FadeIn className="mb-16 flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-accent">06</span>
          <span className="h-px w-10 bg-zinc-700" />
          <span className="hud-text text-zinc-400">Client voices</span>
        </div>
        <span className="text-sm tabular-nums text-zinc-500">
          0{i + 1} / 0{QUOTES.length}
        </span>
      </FadeIn>

      <div ref={box} className="min-h-[280px] max-w-5xl">
        <p className="text-xl font-light leading-snug tracking-tight md:text-[28px]">
          <span className="text-accent">“</span>
          {q.quote}
          <span className="text-accent">”</span>
        </p>
        <p className="mt-10 text-zinc-400">
          <span className="text-white">{q.who}</span> — {q.org}
        </p>
      </div>

      <div className="mt-12 flex gap-3">
        <button onClick={() => go(-1)} className="btn-ghost">
          ← Prev.
        </button>
        <button onClick={() => go(1)} className="btn-ghost">
          Next. →
        </button>
      </div>
    </section>
  );
}
