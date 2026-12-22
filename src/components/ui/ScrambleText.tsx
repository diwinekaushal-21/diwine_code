"use client";

import { useEffect, useRef } from "react";

// letters only — no digits or symbols in the scramble
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Global pace: every duration is multiplied by this (higher = slower). */
const SPEED = 1.6;
/** How often the random letters change, in ms (lower = more flicker). */
const SWAP_MS = 70;

/**
 * "Decoding" text: random characters settle left-to-right into the real text.
 * Replays every time `play` turns true.
 */
export default function ScrambleText({
  text,
  play = true,
  delay = 0,
  duration = 700,
  className = "",
  replayKey = 0,
}: {
  text: string;
  play?: boolean;
  delay?: number; // ms
  duration?: number; // ms
  className?: string;
  /** change this number (e.g. on hover) to play the decode again */
  replayKey?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }
    let raf = 0;
    let start = 0;
    let lastSwap = -Infinity;
    const total = duration * SPEED;
    const randomGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
    // cached random letters, refreshed at a calm rate instead of every frame
    const noise = Array.from(text, randomGlyph);
    // first reveal starts from blank; hover replays scramble the visible word instead
    const fromBlank = replayKey === 0;
    if (fromBlank) el.textContent = text.replace(/\S/g, " ");
    const frame = (t: number) => {
      if (!start) start = t;
      const elapsed = t - start - delay;
      if (elapsed < 0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      if (t - lastSwap > SWAP_MS) {
        for (let i = 0; i < noise.length; i++) noise[i] = randomGlyph();
        lastSwap = t;
      }
      // ease-out: letters settle quickly at first, then the last ones land gently
      const lin = Math.min(elapsed / total, 1);
      const p = 1 - Math.pow(1 - lin, 2);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const settleAt = (i + 1) / text.length;
        if (ch === " " || p >= settleAt) out += ch;
        else if (p >= settleAt - 0.45) out += noise[i];
        else out += fromBlank ? " " : noise[i];
      }
      el.textContent = out;
      if (lin < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [text, play, delay, duration, replayKey]);

  // whitespace-pre keeps the width stable while characters are still blank
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden className={`whitespace-pre ${className}`}>
        {text}
      </span>
    </>
  );
}
