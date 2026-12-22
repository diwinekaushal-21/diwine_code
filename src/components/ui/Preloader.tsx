"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { markReady, sceneState } from "@/lib/store";
import PixelWordmark from "./PixelWordmark";

const CELLS = 13;
const LINE_1 = "100% LOADED";
const LINE_2 = "READY TO EXPLORE";

/**
 * 1. dotted progress bar counts to 100%
 * 2. the pixel wordmark builds in, status lines type out
 * 3. the pixels dissolve and the site is revealed
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<SVGSVGElement>(null);
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<"loading" | "logo">("loading");
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const counter = { v: 0 };
    const type = { n: 0 };
    const total = LINE_1.length + LINE_2.length;
    const ctx = gsap.context(() => {
      const pixels = () => logo.current?.querySelectorAll(".px") ?? [];
      gsap
        .timeline()
        .to(counter, { v: 100, duration: 2.2, ease: "power1.inOut", onUpdate: () => setPct(Math.round(counter.v)) })
        .to(".pl-bar", { opacity: 0, duration: 0.3 }, "+=0.15")
        .add(() => setPhase("logo"))
        // pixels pop in, in random order
        .add(() => {
          gsap.fromTo(
            pixels(),
            { opacity: 0, scale: 0.2, transformOrigin: "center", transformBox: "fill-box" },
            { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", stagger: { each: 0.006, from: "random" } },
          );
        }, "+=0.05")
        .to(type, { n: total, duration: 1.1, ease: "none", onUpdate: () => setTyped(Math.round(type.n)) }, "+=0.5")
        // hold, then dissolve
        .add(() => {
          gsap.to(pixels(), { opacity: 0, scale: 0.2, duration: 0.3, ease: "power2.in", stagger: { each: 0.004, from: "random" } });
          // the status block only exists after the phase switch, so look it up now
          gsap.to(root.current?.querySelector(".pl-status") ?? [], { opacity: 0, duration: 0.3 });
        }, "+=0.8")
        .add(() => {
          markReady();
          gsap.to(sceneState, { intro: 1, duration: 3, ease: "power3.out" });
        }, "+=0.45")
        .to(root.current, { opacity: 0, duration: 0.9, ease: "power2.inOut" })
        .add(() => setDone(true));
    }, root);
    return () => ctx.revert();
  }, []);

  if (done) return null;

  const head = Math.round((pct / 100) * (CELLS + 4));
  const lit = (i: number) => pct >= 100 || (i < head && i >= head - 7);
  const l1 = LINE_1.slice(0, typed);
  const l2 = LINE_2.slice(0, Math.max(0, typed - LINE_1.length));

  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-ink">
      {phase === "loading" ? (
        <div key="bar" className="pl-bar w-[min(360px,80vw)] font-mono text-[11px] font-bold uppercase tracking-[0.14em]">
          <p className="mb-2 text-right tabular-nums text-zinc-300">{pct}%</p>
          <div className="flex justify-between">
            {Array.from({ length: CELLS }, (_, i) => (
              <span
                key={i}
                className={`h-[7px] w-[7px] transition-colors duration-200 ${lit(i) ? "bg-ice shadow-[0_0_8px_#3aa9ff]" : "bg-zinc-800"}`}
              />
            ))}
          </div>
          <p className="mt-3 text-zinc-300">Loading content</p>
        </div>
      ) : (
        <div key="logo" className="w-[min(420px,80vw)]">
          <PixelWordmark ref={logo} startHidden className="w-full text-ice drop-shadow-[0_0_14px_rgba(58,169,255,0.35)]" />
          <div className="pl-status mt-4 h-9 font-mono text-[11px] font-bold uppercase leading-[18px] tracking-[0.14em] text-ice">
            <p>
              {l1}
              {typed < LINE_1.length && <span className="animate-pulse text-accent">▌</span>}
            </p>
            <p>
              {l2}
              {typed >= LINE_1.length && <span className="animate-pulse text-accent">▌</span>}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
