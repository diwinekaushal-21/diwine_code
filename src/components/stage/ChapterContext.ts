"use client";

import { createContext, useContext } from "react";

/** Tells reveal animations whether their chapter is the one on screen. */
export const ChapterContext = createContext<{ active: boolean; ready: boolean } | null>(null);

/** true when this chapter is on screen and the preloader has finished. */
export function useChapterActive() {
  const ch = useContext(ChapterContext);
  return ch ? ch.active && ch.ready : true;
}
