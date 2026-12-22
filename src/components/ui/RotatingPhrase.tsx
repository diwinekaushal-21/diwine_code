"use client";

import { useEffect, useState } from "react";
import ScrambleText from "./ScrambleText";
import { useChapterActive } from "@/components/stage/ChapterContext";

/**
 * A phrase that decodes into the next one every few seconds, while its chapter is on screen.
 * Screen readers get the first phrase only, so the heading is not re-announced.
 */
export default function RotatingPhrase({
  phrases,
  interval = 3600,
  className = "",
}: {
  phrases: string[];
  /** milliseconds each phrase stays on screen */
  interval?: number;
  className?: string;
}) {
  const active = useChapterActive();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % phrases.length), interval);
    return () => window.clearInterval(id);
  }, [active, interval, phrases.length]);

  return (
    <span className={className}>
      <span className="sr-only">{phrases[0]}</span>
      <span aria-hidden>
        {/* replayKey > 0 scrambles from the visible phrase into the next one */}
        <ScrambleText text={phrases[i]} replayKey={i + 1} duration={620} />
      </span>
    </span>
  );
}
