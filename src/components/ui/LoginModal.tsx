"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import ScrambleText from "./ScrambleText";
import PixelClose from "./PixelClose";
import { useOverlay } from "./useOverlay";

// PLACEHOLDER portal links — replace "#" with each real portal URL.
const ROLES = [
  { label: "Client", href: "#" },
  { label: "Partner", href: "#" },
  { label: "Team member", href: "#" },
  { label: "Vendor", href: "#" },
];

const animateIn = (tl: gsap.core.Timeline) => {
  tl
    .fromTo(".ov-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
    .fromTo(".ov-panel", { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.85, ease: "expo.out" }, 0.05)
    .fromTo(".ov-shade", { opacity: 0.85 }, { opacity: 0, duration: 0.95, ease: "power2.inOut" }, 0.15)
    // role buttons arrive one by one, faint first, like the text is still loading
    .fromTo(".lg-role", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.15 }, 0.5);
};

const animateOut = (tl: gsap.core.Timeline) => {
  tl.to(".ov-shade", { opacity: 0.85, duration: 0.3 }, 0)
    .to(".ov-panel", { scale: 0.96, opacity: 0, duration: 0.4, ease: "power3.in" }, 0.1)
    .to(".ov-backdrop", { opacity: 0, duration: 0.35 }, 0.2);
};

export default function LoginModal({
  open,
  onClose,
  onStartProject,
}: {
  open: boolean;
  onClose: () => void;
  onStartProject: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const mounted = useOverlay(open, onClose, root, animateIn, animateOut);
  const [hovers, setHovers] = useState<Record<string, number>>({});
  const bump = (k: string) => setHovers((h) => ({ ...h, [k]: (h[k] ?? 0) + 1 }));
  // the highlighted role: first by default, follows the pointer
  const [active, setActive] = useState(0);
  if (!mounted) return null;

  return (
    <div ref={root} className="ov-root fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="ov-backdrop absolute inset-0 bg-ink/75 backdrop-blur-[3px]" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="ov-panel chamfer-lg relative flex w-[min(480px,100%)] flex-col bg-ice text-ink"
        onMouseLeave={() => setActive(0)}
      >
        <div className="ov-shade pointer-events-none absolute inset-0 z-10 bg-ink" />

        <div className="flex items-start justify-between pl-6 pr-2.5 pt-2.5">
          <p className="mt-4 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em]">
            <span className="h-2 w-2 bg-ink" />
            <ScrambleText text="LOGIN" play={open} delay={200} />
          </p>
          <button
            data-autofocus
            onClick={onClose}
            onMouseEnter={() => bump("close")}
            className="hud-text chamfer-tr-bl flex items-center gap-2.5 bg-ink px-7 py-[18px] text-ice transition-colors hover:bg-panel"
          >
            <PixelClose /> <ScrambleText text="CLOSE" play={open} delay={hovers.close ? 0 : 250} replayKey={hovers.close ?? 0} />
          </button>
        </div>

        <div className="flex flex-col items-center px-7 pb-16 pt-12">
          <h2 id="login-title" className="mb-5 font-mono text-[15px] font-bold uppercase tracking-[0.1em]">
            <ScrambleText text="LOGIN AS" play={open} delay={350} duration={800} />
          </h2>
          <ul className="flex w-full max-w-[222px] flex-col gap-1.5">
            {ROLES.map((r, i) => (
              <li key={r.label} className="lg-role">
                <a
                  href={r.href}
                  onMouseEnter={() => {
                    bump(r.label);
                    setActive(i);
                  }}
                  onFocus={() => setActive(i)}
                  className={`block rounded-[4px] border py-3 text-center font-mono text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                    active === i ? "border-ink/45 text-ink" : "border-ink/10 text-ink/35"
                  }`}
                >
                  <ScrambleText
                    text={r.label.toUpperCase()}
                    play={open}
                    delay={hovers[r.label] ? 0 : 500 + i * 140}
                    duration={hovers[r.label] ? 400 : 650}
                    replayKey={hovers[r.label] ?? 0}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-ink/12 px-7 py-7 text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink/55">
            <ScrambleText text="NOT A CLIENT YET?" play={open} delay={900} />
          </p>
          <button onClick={onStartProject} onMouseEnter={() => bump("start")} className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] underline-offset-4 hover:underline">
            <ScrambleText text="START A PROJECT" play={open} delay={hovers.start ? 0 : 1000} replayKey={hovers.start ?? 0} />
          </button>
        </div>
      </div>
    </div>
  );
}
