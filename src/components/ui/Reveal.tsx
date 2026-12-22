"use client";

import { ElementType, ReactNode, useEffect, useRef } from "react";
import gsap from "gsap";
import { useChapterActive } from "@/components/stage/ChapterContext";

/** a heading line: plain text, or any inline content (e.g. a rotating phrase) with its own class */
export type Line = string | { text: ReactNode; className?: string };

// content starts revealing once the previous chapter has faded out
const ENTER_DELAY = 0.45;
// reset hidden only after this chapter has faded out, so the exit stays clean
const RESET_DELAY = 0.6;

/**
 * Big editorial heading: each line slides up from a mask.
 * Plays every time its chapter comes on screen (after the preloader).
 */
export function SplitHeading({
  lines,
  as: Tag = "h2",
  className = "",
  delay = 0,
}: {
  lines: Line[];
  as?: ElementType;
  className?: string;
  /** kept for older call sites; chapters now drive the timing */
  intro?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const active = useChapterActive();
  const first = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".sh-line"));
    const masks = items.map((l) => l.parentElement!);
    const hide = () => {
      masks.forEach((m) => (m.style.overflow = "hidden"));
      gsap.set(items, { yPercent: 110 });
    };
    let anim: gsap.core.Tween | gsap.core.Tween[];
    if (active) {
      if (first.current) hide();
      masks.forEach((m) => (m.style.overflow = "hidden"));
      anim = gsap.fromTo(
        items,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.09,
          delay: ENTER_DELAY + delay,
          // drop the mask once revealed so glow/shadows are not clipped into a box
          onComplete: () => masks.forEach((m) => (m.style.overflow = "visible")),
        },
      );
    } else if (first.current) {
      hide();
      anim = [];
    } else {
      anim = gsap.delayedCall(RESET_DELAY, hide) as unknown as gsap.core.Tween;
    }
    first.current = false;
    return () => {
      [anim].flat().forEach((a) => a.kill());
    };
  }, [active, delay]);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => {
        const { text, className: lc = "" } = typeof l === "string" ? { text: l } : l;
        return (
          <span key={i} className="block overflow-hidden pb-[0.08em]">
            <span className={`sh-line block will-change-transform ${lc}`}>{text}</span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Fades and lifts its children in each time the chapter comes on screen. */
export function FadeIn({
  children,
  className = "",
  delay = 0,
  stagger = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** kept for older call sites; chapters now drive the timing */
  intro?: boolean;
  /** if > 0, animates direct children one by one */
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useChapterActive();
  const first = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = stagger > 0 ? Array.from(el.children) : [el];
    const hide = () => gsap.set(targets, { opacity: 0, y: 40 });
    let anim: gsap.core.Tween | gsap.core.Tween[];
    if (active) {
      anim = gsap.fromTo(
        targets,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", delay: ENTER_DELAY + 0.1 + delay, stagger },
      );
    } else if (first.current) {
      hide();
      anim = [];
    } else {
      anim = gsap.delayedCall(RESET_DELAY, hide) as unknown as gsap.core.Tween;
    }
    first.current = false;
    return () => {
      [anim].flat().forEach((a) => a.kill());
    };
  }, [active, delay, stagger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
