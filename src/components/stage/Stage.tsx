"use client";

import { Children, ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { whoosh } from "@/lib/sound";
import { CHAPTERS } from "@/lib/chapters";
import { onReady, sceneState, stage } from "@/lib/store";
import { ChapterContext } from "./ChapterContext";

const TRANSITION_LOCK_MS = 1150; // input is ignored while a chapter change plays

/**
 * Fixed full-screen stage: the page never scrolls. A wheel, swipe or key press
 * swaps the current chapter for the next one in place, and the 3D form morphs.
 * Chapters taller than the screen (small phones) scroll inside themselves first.
 */
export default function Stage({ children }: { children: ReactNode }) {
  const [view, setView] = useState({ index: 0, dir: 1 });
  const [ready, setReady] = useState(false);
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => onReady(() => setReady(true)), []);

  useEffect(() => {
    const count = CHAPTERS.length;
    let current = 0;
    let locked = false;
    let draining = false; // swallow the tail of a trackpad gesture after a change
    let lastWheel = 0;
    let lastInnerScroll = 0;
    let unlock: ReturnType<typeof setTimeout> | undefined;

    stage.chapter = 0;
    sceneState.progress = 0;

    const go = (target: number | string) => {
      const i =
        typeof target === "number" ? target : CHAPTERS.findIndex((c) => c.id === target.replace(/^#/, ""));
      if (i < 0 || i >= count || i === current) return;
      const dir = i > current ? 1 : -1;
      current = i;
      stage.chapter = i;
      setView({ index: i, dir });
      // progress follows the chapter position: the scene walks forward with it (see three/Atmosphere.tsx)
      gsap.to(sceneState, { progress: i, duration: 1.9, ease: "expo.out", overwrite: true });
      whoosh();
      locked = true;
      clearTimeout(unlock);
      unlock = setTimeout(() => {
        locked = false;
        draining = true;
      }, TRANSITION_LOCK_MS);
    };
    stage.go = go;

    // scrolling / keys step through the flow; nav-only chapters (About) are skipped
    const isFlow = (i: number) => !("navOnly" in CHAPTERS[i] && CHAPTERS[i].navOnly);
    const step = (dir: 1 | -1) => {
      let i = current + dir;
      while (i >= 0 && i < count && !isFlow(i)) i += dir;
      if (i >= 0 && i < count) go(i);
    };

    const canInput = () => sceneState.ready && !stage.paused && !locked;
    const layer = () => layers.current[current];
    // can the current chapter still scroll inside itself in this direction?
    const atEdge = (down: boolean) => {
      const el = layer();
      if (!el || el.scrollHeight <= el.clientHeight + 2) return true;
      return down ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2 : el.scrollTop <= 2;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || stage.paused || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      const down = e.deltaY > 0;
      if (!sceneState.ready || locked) return e.preventDefault();
      if (draining) {
        if (gap < 180) return e.preventDefault();
        draining = false;
      }
      if (!atEdge(down)) return; // let the chapter scroll inside itself
      e.preventDefault();
      if (now - lastInnerScroll < 250) return; // just reached the edge: wait for a fresh gesture
      step(down ? 1 : -1);
    };

    let touchY = 0;
    let touchEdgeDown = true;
    let touchEdgeUp = true;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      touchEdgeDown = atEdge(true);
      touchEdgeUp = atEdge(false);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!canInput()) return;
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 50) return;
      if (dy > 0 && touchEdgeDown) step(1);
      if (dy < 0 && touchEdgeUp) step(-1);
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (!canInput() || t.closest("input, textarea, select, [contenteditable]")) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key) && atEdge(true)) {
        e.preventDefault();
        step(1);
      } else if (["ArrowUp", "PageUp"].includes(e.key) && atEdge(false)) {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
    };

    // in-page links (#about, #contact…) switch chapters instead of jumping
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (CHAPTERS.some((c) => c.id === id)) {
        e.preventDefault();
        go(id);
      }
    };

    const onInnerScroll = () => (lastInnerScroll = performance.now());

    const onMove = (e: PointerEvent) => {
      sceneState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
      sceneState.pointer = e.pointerType === "mouse";
    };
    const onLeave = () => (sceneState.pointer = false);

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    document.addEventListener("scroll", onInnerScroll, { capture: true, passive: true });
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(unlock);
      window.removeEventListener("wheel", onWheel);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      document.removeEventListener("scroll", onInnerScroll, { capture: true });
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <main className="fixed inset-0 z-10">
      {Children.toArray(children).map((child, i) => (
        <ChapterLayer
          key={CHAPTERS[i]?.id ?? i}
          index={i}
          active={view.index === i}
          dir={view.dir}
          ready={ready}
          setRef={(el) => (layers.current[i] = el)}
        >
          {child}
        </ChapterLayer>
      ))}
    </main>
  );
}

function ChapterLayer({
  index,
  active,
  dir,
  ready,
  setRef,
  children,
}: {
  index: number;
  active: boolean;
  dir: number;
  ready: boolean;
  setRef: (el: HTMLDivElement | null) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      gsap.set(el, { autoAlpha: active ? 1 : 0 });
      return;
    }
    if (active) {
      // arriving from below starts at the top of the chapter, from above at its end
      el.scrollTop = dir > 0 ? 0 : el.scrollHeight;
      gsap.fromTo(el, { autoAlpha: 0, y: 36 * dir }, { autoAlpha: 1, y: 0, duration: 1.2, delay: 0.3, ease: "expo.out" });
    } else {
      gsap.to(el, { autoAlpha: 0, y: -36 * dir, duration: 0.45, ease: "power2.in" });
    }
  }, [active, dir]);

  return (
    <div
      ref={(el) => {
        ref.current = el;
        setRef(el);
      }}
      data-chapter={CHAPTERS[index]?.id}
      aria-hidden={!active}
      inert={!active}
      // xl:pl-40 keeps content clear of the left chapter list
      className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain xl:pl-40"
      style={{ visibility: index === 0 ? "visible" : "hidden" }}
    >
      <ChapterContext.Provider value={{ active, ready }}>{children}</ChapterContext.Provider>
    </div>
  );
}
