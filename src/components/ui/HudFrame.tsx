"use client";

import { useEffect, useState } from "react";

const CUT = 22; // corner chamfer size in px

/** Thin outline around the viewport with cut corners, inset by the --hud CSS variable. */
export default function HudFrame() {
  const [d, setD] = useState("");

  useEffect(() => {
    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const i = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hud")) || 10;
      const c = w < 768 ? 12 : CUT;
      const p = [
        [i + c, i], [w - i - c, i], [w - i, i + c], [w - i, h - i - c],
        [w - i - c, h - i], [i + c, h - i], [i, h - i - c], [i, i + c],
      ];
      setD("M" + p.map(([x, y]) => `${x + 0.5},${y + 0.5}`).join(" L") + " Z");
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <path d={d} fill="none" stroke="rgb(120 150 255 / 0.16)" strokeWidth="1" />
    </svg>
  );
}
