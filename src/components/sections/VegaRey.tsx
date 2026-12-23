"use client";

import { useEffect } from "react";
import { FadeIn, SplitHeading } from "@/components/ui/Reveal";
import { useChapterActive } from "@/components/stage/ChapterContext";
import { sceneState } from "@/lib/store";
import { isSoundOn, onSoundChange } from "@/lib/sound";
import { speak, stopSpeaking } from "@/lib/voice";

/** wait for the chapter to arrive before Vega starts talking */
const GREET_DELAY_MS = 1400;

// The six engines of VEGA REY, in the same order as ENGINE_CORES in three/voxels.ts.
const ENGINES = [
  { name: "Vega", role: "Reasoning & decisions" },
  { name: "Sheliak", role: "Verification & reconciliation" },
  { name: "Delta Lyrae", role: "Forecasting & risk" },
  { name: "Epsilon Lyrae", role: "Workflow & execution" },
  { name: "Zeta Lyrae", role: "Integrations" },
  { name: "Sulafat", role: "Content" },
];

/**
 * Vega Rey: our AI business partner product. The 3D scene is a friendly AI robot: it says
 * hello when the chapter opens (only while SOUND is on), its mouth lights up as it speaks, and
 * pointing at an engine here lights that engine on its chest.
 */
export default function VegaRey() {
  const active = useChapterActive();
  const point = (i: number) => () => (sceneState.engine = i);
  const leave = () => (sceneState.engine = -1);

  // greet on arrival when sound is on; stop talking on the way out
  useEffect(() => {
    if (!active) {
      stopSpeaking();
      return;
    }
    const id = window.setTimeout(() => isSoundOn() && speak(), GREET_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [active]);

  // switching sound off silences Vega too
  useEffect(() => onSoundChange((on) => !on && stopSpeaking()), []);

  return (
    <section id="vega" className="chapter-split">
      <div className="chapter-split__copy chapter-split__copy--wide">
        <FadeIn className="hud-text mb-6 flex items-center gap-3 text-[11px] text-zinc-400 max-md:justify-center">
          <span className="text-accent">04</span>
          <span className="h-px w-8 bg-zinc-700" />
          Vega Rey
          <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[9px] text-ice">AI agent platform</span>
        </FadeIn>

        <SplitHeading
          className="chapter-title glow-text text-ice"
          lines={["Meet Vega Rey,", { text: "your AI business partner.", className: "title-accent" }]}
        />

        <FadeIn delay={0.15} className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-zinc-400 max-md:mx-auto">
          State a goal and a budget. Vega plans the work, assigns AI co-workers and people, checks every result
          and reports back — and nothing touches money, messages or hiring without a person&apos;s approval.
        </FadeIn>

        <FadeIn delay={0.22}>
          <p className="hud-text mt-7 text-[10px] text-zinc-500">Powered by LYRA · one platform, six engines</p>
          <ul
            className="mt-3 grid grid-cols-2 border-l border-t border-white/[0.07] text-left md:grid-cols-3"
            onPointerLeave={leave}
          >
            {ENGINES.map((e, i) => (
              <li
                key={e.name}
                onPointerEnter={point(i)}
                className="group relative border-b border-r border-white/[0.07] px-4 py-3 transition-colors duration-300 hover:bg-accent/[0.06]"
              >
                <span className="absolute left-0 top-0 h-px w-full origin-left scale-x-0 bg-accent shadow-[0_0_8px_#3aa9ff] transition-transform duration-500 group-hover:scale-x-100" />
                <span className="hud-text block text-[11px] text-ice transition-colors group-hover:text-white">{e.name}</span>
                <span className="mt-1 block text-[12px] leading-snug text-zinc-500 transition-colors group-hover:text-zinc-300">
                  {e.role}
                </span>
              </li>
            ))}
          </ul>
        </FadeIn>

        <FadeIn delay={0.3} className="mt-7 flex flex-wrap gap-3 max-md:justify-center">
          <a href="#contact" className="btn-ghost">
            <span className="text-accent">▸</span> Request early access
          </a>
          <button type="button" onClick={() => speak()} className="btn-ghost">
            <span className="text-accent">◉</span> Say hello to Vega
          </button>
        </FadeIn>
      </div>
    </section>
  );
}
