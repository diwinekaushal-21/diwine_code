"use client";

import { RefObject, useEffect, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import { stage } from "@/lib/store";

/**
 * Shared lifecycle for the menu panel and the login modal:
 * keeps the overlay mounted while its exit animation runs, pauses page scrolling,
 * closes on Escape and moves focus into the dialog.
 */
export function useOverlay(
  open: boolean,
  onClose: () => void,
  root: RefObject<HTMLElement | null>,
  animateIn: (tl: gsap.core.Timeline) => void,
  animateOut: (tl: gsap.core.Timeline) => void,
) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true); // mount as soon as it opens

  // layout effect: the start state is applied before the first paint, so no flash
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !mounted) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      if (open) {
        stage.paused = true; // chapter input is ignored while open
        animateIn(tl);
        el.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
      } else {
        stage.paused = false;
        animateOut(tl);
        tl.add(() => setMounted(false));
      }
    }, el);
    return () => ctx.kill();
    // animateIn/animateOut are stable module-level functions in the callers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return mounted;
}
