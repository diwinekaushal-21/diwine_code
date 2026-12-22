import { forwardRef } from "react";

// Diwine code's own block wordmark, drawn on a 5×5 pixel grid.
const GLYPHS: Record<string, string[]> = {
  D: ["11110", "10001", "10001", "10001", "11110"],
  I: ["11111", "00100", "00100", "00100", "11111"],
  W: ["10001", "10001", "10101", "10101", "11111"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  E: ["11111", "10000", "11110", "10000", "11111"],
  C: ["11111", "10000", "10000", "10000", "11111"],
  // the O carries a glowing "core" pixel — the brand's signature detail
  O: ["11111", "10001", "10201", "10001", "11111"],
};

const TEXT = "DIWINE CODE";
const LETTER_GAP = 1;
const WORD_GAP = 3;

type Cell = { x: number; y: number; accent: boolean };

function layout() {
  const cells: Cell[] = [];
  let x = 0;
  for (const ch of TEXT) {
    if (ch === " ") {
      x += WORD_GAP - LETTER_GAP;
      continue;
    }
    GLYPHS[ch].forEach((row, y) =>
      [...row].forEach((v, i) => {
        if (v !== "0") cells.push({ x: x + i, y, accent: v === "2" });
      }),
    );
    x += 5 + LETTER_GAP;
  }
  return { cells, width: x - LETTER_GAP };
}

const { cells, width } = layout();

/** The same pixel layout, for the 3D scene (which builds the logo out of cubes). */
export const WORDMARK = { cells, width, height: 5 };

/** Pixel wordmark. Each cell is an <rect class="px"> so it can be animated. */
const PixelWordmark = forwardRef<SVGSVGElement, { className?: string; title?: string; startHidden?: boolean }>(
  function PixelWordmark({ className = "", title = "Diwine code", startHidden = false }, ref) {
    return (
      <svg ref={ref} viewBox={`0 0 ${width} 5`} className={className} role="img" aria-label={title} shapeRendering="crispEdges">
        {cells.map((c, i) => (
          <rect
            key={i}
            className="px"
            x={c.x}
            y={c.y}
            width={1.02}
            height={1.02}
            fill={c.accent ? "var(--color-accent)" : "currentColor"}
            opacity={startHidden ? 0 : undefined}
          />
        ))}
      </svg>
    );
  },
);

export default PixelWordmark;
