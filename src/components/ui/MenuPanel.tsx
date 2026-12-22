"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import ScrambleText from "./ScrambleText";
import PixelClose from "./PixelClose";
import { useOverlay } from "./useOverlay";

export const MENU_LINKS = [
  { label: "About", href: "#about" },
  { label: "Platform", href: "#platform" },
  { label: "Solutions", href: "#solutions" },
  { label: "Insights", href: "#impact" },
  { label: "Contact", href: "#contact" },
];

// PLACEHOLDER pages — point these at real URLs when they exist.
const SMALL_LINKS = ["Case studies", "Careers", "Privacy policy", "Terms and conditions", "Security", "FAQ's"];

const animateIn = (tl: gsap.core.Timeline) => {
  tl
    .fromTo(".ov-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0)
    .fromTo(".ov-panel", { xPercent: 12, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.0, ease: "expo.out" }, 0.05)
    // the panel "powers up": a dark shade lifts off the lavender surface
    .fromTo(".ov-shade", { opacity: 0.85 }, { opacity: 0, duration: 1.05, ease: "power2.inOut" }, 0.15)
    .fromTo(".mn-word", { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.09 }, 0.4)
    .fromTo(".mn-small", { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.7, ease: "power2.out", stagger: 0.06 }, 0.75);
};

const animateOut = (tl: gsap.core.Timeline) => {
  tl.to(".mn-word", { yPercent: -110, duration: 0.35, ease: "power2.in", stagger: 0.03 }, 0)
    .to(".ov-shade", { opacity: 0.85, duration: 0.35 }, 0.1)
    .to(".ov-panel", { xPercent: 12, opacity: 0, duration: 0.45, ease: "power3.in" }, 0.2)
    .to(".ov-backdrop", { opacity: 0, duration: 0.4 }, 0.25);
};

export default function MenuPanel({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const mounted = useOverlay(open, onClose, root, animateIn, animateOut);
  // per-link hover counters: each hover replays that link's decode animation
  const [hovers, setHovers] = useState<Record<string, number>>({});
  const bump = (k: string) => setHovers((h) => ({ ...h, [k]: (h[k] ?? 0) + 1 }));
  if (!mounted) return null;

  return (
    <div ref={root} className="ov-root fixed inset-0 z-[60]">
      <div className="ov-backdrop absolute inset-0 bg-ink/75 backdrop-blur-[3px]" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        className="ov-panel chamfer-lg absolute bottom-[calc(var(--hud)+6px)] right-[calc(var(--hud)+6px)] top-[calc(var(--hud)+6px)] flex w-[min(560px,calc(100%-2*var(--hud)-12px))] no-scrollbar flex-col overflow-y-auto bg-ice px-6 pb-6 pt-6 text-ink md:px-7"
      >
        <div className="ov-shade pointer-events-none absolute inset-0 z-10 bg-ink" />

        <div className="flex items-start justify-between">
          <p className="hud-text flex items-center gap-2 pt-2 text-[11px]">
            <span className="h-2 w-2 bg-ink" />
            <ScrambleText text="EXPLORE" play={open} delay={250} />
          </p>
          <button
            data-autofocus
            onClick={onClose}
            onMouseEnter={() => bump("close")}
            className="hud-text chamfer-bl -mr-4 -mt-4 flex items-center gap-2.5 bg-ink px-7 py-5 text-ice transition-colors hover:bg-panel md:-mr-6"
          >
            <PixelClose /> <ScrambleText text="CLOSE" play={open} delay={hovers.close ? 0 : 300} replayKey={hovers.close ?? 0} />
          </button>
        </div>

        <ul className="menu-list mt-14 md:mt-20">
          {MENU_LINKS.map((l, i) => (
            <li key={l.label} className="overflow-hidden">
              <button
                onClick={() => onNavigate(l.href)}
                onMouseEnter={() => bump(l.label)}
                onFocus={() => bump(l.label)}
                className="menu-link mn-word block text-left text-[clamp(34px,min(5.4vw,7.8vh),66px)] font-semibold uppercase leading-[1.04] tracking-[0]"
              >
                <ScrambleText
                  text={l.label.toUpperCase()}
                  play={open}
                  delay={hovers[l.label] ? 0 : 350 + i * 90}
                  duration={hovers[l.label] ? 450 : 650}
                  replayKey={hovers[l.label] ?? 0}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-16">
          <p className="hud-text mb-5 flex items-center gap-2 text-[11px]">
            <span className="h-2 w-2 bg-ink" />
            <ScrambleText text="LINKS" play={open} delay={500} />
          </p>
          <ul className="border-b border-ink/15 pb-6">
            {SMALL_LINKS.map((s, i) => (
              <li key={s} className="mn-small">
                <a
                  href="#"
                  onMouseEnter={() => bump(s)}
                  className="group flex justify-between py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 transition-colors hover:text-ink"
                >
                  <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                    <ScrambleText
                      text={s.toUpperCase()}
                      play={open}
                      delay={hovers[s] ? 0 : 650 + i * 60}
                      duration={hovers[s] ? 400 : 550}
                      replayKey={hovers[s] ?? 0}
                    />
                  </span>
                  <span>0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
