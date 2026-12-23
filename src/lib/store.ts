// Shared mutable state between the DOM (scroll, mouse, preloader) and the WebGL scene.
// Plain object on purpose: it is read every frame inside useFrame, so it must not trigger React renders.
export const sceneState = {
  /** Continuous morph progress: 0 = first shape, 5 = last shape. */
  progress: 0,
  /** Normalised mouse position, -1..1 on both axes. */
  mouseX: 0,
  mouseY: 0,
  /** true while a mouse pointer is over the page (3D pieces react to it) */
  pointer: false,
  /** the practice selected on the Excellence chapter (the 3D ring turns it to the front) */
  service: 0,
  /** the VEGA REY engine pointed at on its chapter (-1 = none); its light on the robot's chest turns on */
  engine: -1,
  /** true while Vega Rey is speaking (its mouth lights up) */
  speaking: false,
  /** 0 → particles scattered, 1 → assembled. Animated after the preloader. */
  intro: 0,
  ready: false,
};

/** The chapter stage: which chapter is on screen, and how to move between them. */
export const stage = {
  chapter: 0,
  /** true while the menu or login is open: chapter input is ignored */
  paused: false,
  /** set by <Stage>; accepts an index, an id ("about") or a hash ("#about") */
  go: (target: number | string) => {
    void target;
  },
};

export function goToChapter(target: number | string) {
  stage.go(target);
}

export const READY_EVENT = "diwine:ready";

export function markReady() {
  sceneState.ready = true;
  window.dispatchEvent(new Event(READY_EVENT));
}

/** Runs cb once the preloader has finished (immediately if it already has). */
export function onReady(cb: () => void) {
  if (sceneState.ready) {
    cb();
    return () => {};
  }
  window.addEventListener(READY_EVENT, cb, { once: true });
  return () => window.removeEventListener(READY_EVENT, cb);
}
