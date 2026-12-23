"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { goToChapter, onReady, stage } from "@/lib/store";
import { CHAPTERS as STAGE_CHAPTERS } from "@/lib/chapters";
import PixelWordmark from "./PixelWordmark";
import HudFrame from "./HudFrame";
import WhatsAppIcon from "./WhatsAppIcon";
import { WHATSAPP_URL } from "@/lib/site";
import MenuPanel from "./MenuPanel";
import LoginModal from "./LoginModal";
import ScrambleText from "./ScrambleText";
import { isSoundOn, onSoundChange, toggleSound } from "@/lib/sound";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Platform", href: "#platform" },
  { label: "Solutions", href: "#solutions" },
  { label: "Insights", href: "#impact" },
  { label: "Company", href: "#collaboration" },
  { label: "Contact", href: "#contact" },
];

// chapter labels for the left list and the bottom bar
const CHAPTERS = STAGE_CHAPTERS.map((c) => c.label);
const LAST = CHAPTERS.length - 1;
// left list: nav-only chapters (About) are skipped
const LISTED = STAGE_CHAPTERS.map((c, i) => ({ label: c.label, index: i })).filter(
  (_, i) => !("navOnly" in STAGE_CHAPTERS[i] && STAGE_CHAPTERS[i].navOnly),
);
/** the listed chapter to highlight; none while a nav-only chapter (About) is open */
const listedFor = (chapter: number) => (LISTED.some((l) => l.index === chapter) ? chapter : -1);

/** Speaker glyph: sound waves pulse while the sound is on, a cross shows when it is off. */
const Speaker = ({ on }: { on: boolean }) => (
  <svg width="18" height="16" viewBox="0 0 18 16" fill="none" aria-hidden className="shrink-0">
    <path d="M1 5.5h3.2L8.5 2v12L4.2 10.5H1z" fill="currentColor" />
    {on ? (
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path className="sound-wave" d="M11 5.6c.9.7.9 4.1 0 4.8" />
        <path className="sound-wave [animation-delay:.25s]" d="M13.4 3.6c2 1.7 2 7.1 0 8.8" />
      </g>
    ) : (
      <path d="M11.5 5.5l4.5 5m0-5l-4.5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    )}
  </svg>
);

/** Small 2x2 dot glyph used on the HUD buttons. */
const Dots = () => (
  <span className="grid grid-cols-2 gap-[2px]">
    {[0, 1, 2, 3].map((i) => (
      <span key={i} className="h-[3px] w-[3px] bg-current" />
    ))}
  </span>
);

export default function Navbar() {
  const hud = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false); // menu panel
  const [loginOpen, setLoginOpen] = useState(false);
  const [chapter, setChapter] = useState(0);
  const fill = useRef<HTMLSpanElement>(null);
  const sound = useSyncExternalStore(onSoundChange, isSoundOn, () => false);
  // hover counters: every hover replays that item's decode animation
  const [hovers, setHovers] = useState<Record<string, number>>({});
  const bump = (k: string) => setHovers((h) => ({ ...h, [k]: (h[k] ?? 0) + 1 }));
  const scramble = (id: string, text: string) => (
    <ScrambleText text={text} play={(hovers[id] ?? 0) > 0} duration={420} replayKey={hovers[id] ?? 0} />
  );

  // HUD entrance after the preloader
  useEffect(() => {
    const el = hud.current!;
    const parts = el.querySelectorAll(".hud-in");
    gsap.set(parts, { opacity: 0, y: -12 });
    return onReady(() => gsap.to(parts, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.5 }));
  }, []);

  // keep the side indicator and the bottom progress fill in sync with the 3D chapter
  useEffect(() => {
    let raf = 0;
    let last = -1;
    let shown = 0;
    const tick = () => {
      // the fill eases toward the chapter progress (Future = empty → Legacy = full)
      const target = stage.chapter / LAST;
      shown += (target - shown) * 0.12;
      if (fill.current) fill.current.style.width = `${(shown * 100).toFixed(2)}%`;
      const c = stage.chapter;
      if (c !== last) {
        last = c;
        setChapter(c);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const nav = (href: string) => {
    const wasOpen = open;
    setOpen(false);
    setTimeout(() => goToChapter(href), wasOpen ? 350 : 0); // let the panel start sliding away
  };

  const closeMenu = useCallback(() => setOpen(false), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const goChapter = (i: number) => goToChapter(i);

  return (
    <>
      <div ref={hud} className="pointer-events-none fixed inset-0 z-50">
        {/* thin frame around the viewport */}
        {/* soft fade so content scrolling under the top bar stays out of the way */}
        <HudFrame />

        {/* top bar */}
        <header className="pointer-events-auto absolute left-[var(--hud)] right-[var(--hud)] top-[var(--hud)] flex h-[72px] items-center justify-between pl-5 md:h-[86px] md:pl-8">
          <button onClick={() => nav("#top")} className="hud-in text-ice" aria-label="Diwine code — back to top">
            <PixelWordmark className="h-[18px] w-auto md:h-[22px]" />
          </button>

          {/* buttons sit inside the frame, tucked into its top-right corner */}
          <div className="mr-2 flex h-[48px] items-stretch self-start pt-0 md:mr-4 md:mt-4 md:h-[54px] mt-3">
            <nav className="hud-in mr-6 hidden items-center gap-6 xl:flex">
              {LINKS.map((l) => (
                <button
                  key={l.label}
                  onClick={() => nav(l.href)}
                  onMouseEnter={() => bump(l.label)}
                  onFocus={() => bump(l.label)}
                  className="hud-text group relative text-ice/90 hover:text-white"
                >
                  {scramble(l.label, l.label.toUpperCase())}
                  <span className="absolute -bottom-1.5 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </button>
              ))}
            </nav>
            <button
              onClick={() => setLoginOpen(true)}
              onMouseEnter={() => bump("login")}
              aria-haspopup="dialog"
              className="hud-in hud-text chamfer-bl hidden h-full items-center gap-2 bg-panel/80 px-7 text-ice backdrop-blur-md hover:text-white sm:flex">
              <span className="text-accent">▸</span> {scramble("login", "LOGIN")}
            </button>
            <button
              onClick={() => setOpen(true)}
              onMouseEnter={() => bump("menu")}
              aria-haspopup="dialog"
              aria-expanded={open}
              className="hud-in hud-text chamfer-tr flex h-full items-center gap-2.5 bg-ice px-6 text-ink transition-colors hover:bg-white md:px-8"
            >
              <Dots /> {scramble("menu", "MENU")}
            </button>
          </div>
        </header>

        {/* left chapter indicator */}
        <ul className="pointer-events-auto absolute left-[calc(var(--hud)+16px)] top-1/2 hidden -translate-y-1/2 space-y-4 xl:block">
          {LISTED.map(({ label: c, index: i }) => (
            <li key={c} className="hud-in">
              <button
                onClick={() => goChapter(i)}
                onMouseEnter={() => bump("ch-" + c)}
                className={`hud-text flex items-center gap-3 text-[11px] transition-colors duration-500 ${
                  listedFor(chapter) === i ? "text-ice" : "text-zinc-600 hover:text-zinc-400"
                }`}
              >
                <span className={`h-1.5 w-1.5 transition-all duration-500 ${listedFor(chapter) === i ? "bg-ice shadow-[0_0_10px_#3aa9ff]" : "bg-transparent"}`} />
                {scramble("ch-" + c, c.toUpperCase())}
              </button>
            </li>
          ))}
        </ul>

        {/* bottom bar */}
        <div className="pointer-events-auto absolute bottom-[var(--hud)] left-[var(--hud)] right-[var(--hud)] hidden h-[62px] items-stretch border-t border-[rgb(120_150_255/0.16)] md:flex">
          {/* ambient sound switch (off until the visitor turns it on) */}
          <button
            type="button"
            onClick={() => void toggleSound()}
            aria-pressed={sound}
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            className="hud-in hud-text flex min-w-52 items-center gap-3 border-r border-[rgb(120_150_255/0.13)] px-8 text-ice/90 hover:text-white"
          >
            <Speaker on={sound} />
            <span>{sound ? "SOUND ON" : "SOUND OFF"}</span>
          </button>
          <button
            onClick={() => goChapter(Math.min(chapter + 1, LAST))}
            className="hud-in hud-text relative flex flex-1 items-center justify-center gap-3 overflow-hidden text-ice/90 hover:text-white"
            aria-label="Go to next chapter"
            onMouseEnter={() => bump("scroll")}
          >
            {/* chapter progress: fills from Future to Legacy as you scroll */}
            <span ref={fill} className="absolute inset-y-0 left-0 w-0 border-r border-accent/70 bg-gradient-to-r from-zinc-900/40 to-zinc-800/90 shadow-[6px_0_18px_-6px_rgba(58,169,255,0.6)]" />
            <span className="absolute inset-y-0 left-0 w-full origin-left">
              {CHAPTERS.slice(1, -1).map((_, i) => (
                <span key={i} className="absolute inset-y-3 w-px bg-[rgb(120_150_255/0.15)]" style={{ left: `${((i + 1) / (CHAPTERS.length - 1)) * 100}%` }} />
              ))}
            </span>
            <span className="relative flex items-center gap-3">
              <span className="text-accent">⌄</span> {scramble("scroll", "SCROLL TO EXPLORE")}
            </span>
          </button>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => bump("chat")}
            className="hud-in hud-text flex items-center gap-3 border-l border-[rgb(120_150_255/0.13)] px-8 text-ice/90 hover:text-white"
          >
            {scramble("chat", "CHAT WITH US")}
            <WhatsAppIcon />
          </a>
        </div>
      </div>

      <MenuPanel open={open} onClose={closeMenu} onNavigate={nav} />
      <LoginModal
        open={loginOpen}
        onClose={closeLogin}
        onStartProject={() => {
          setLoginOpen(false);
          setTimeout(() => goToChapter("contact"), 350);
        }}
      />

      {/* phones: the bottom bar is hidden, so WhatsApp gets a floating button */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="chamfer-tr fixed bottom-5 right-5 z-50 grid h-12 w-12 place-items-center bg-ice text-ink shadow-[0_0_24px_rgba(58,169,255,0.45)] md:hidden"
      >
        <WhatsAppIcon size={22} />
      </a>
    </>
  );
}
