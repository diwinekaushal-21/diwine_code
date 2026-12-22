import { FadeIn, SplitHeading, type Line } from "@/components/ui/Reveal";

/**
 * A split chapter: the copy sits on one side of the frame and the 3D structure takes the
 * other half (LAYOUT in three/VoxelCore.tsx places the structure on the opposite side).
 * On phones the copy sits low and centred, under the structure.
 */
export default function Statement({
  id,
  index,
  label,
  lines,
  body,
  points = [],
  cta,
  ctaHref = "#contact",
  align = "left",
}: {
  id: string;
  index: string;
  label: string;
  lines: Line[];
  body: string;
  /** short HUD facts shown under the copy */
  points?: string[];
  cta?: string;
  ctaHref?: string;
  /** side of the frame the copy sits on; the 3D structure takes the other side */
  align?: "left" | "right";
}) {
  return (
    <section id={id} className="chapter-split">
      <div className={`chapter-split__copy ${align === "right" ? "md:ml-auto" : ""}`}>
        <FadeIn className="hud-text mb-6 flex items-center gap-3 text-[11px] text-zinc-400 max-md:justify-center">
          <span className="text-accent">{index}</span>
          <span className="h-px w-8 bg-zinc-700" />
          {label}
        </FadeIn>
        <SplitHeading className="chapter-title glow-text text-ice" lines={lines} />
        <FadeIn delay={0.15} className="mt-5 max-w-[460px] text-[15px] leading-relaxed text-zinc-400 max-md:mx-auto">
          {body}
        </FadeIn>

        {points.length > 0 && (
          <FadeIn delay={0.22} className="mt-8 hidden border-y border-white/[0.07] md:grid md:grid-cols-3">
            {points.map((p, i) => (
              <div key={p} className={`py-4 pr-4 ${i > 0 ? "border-l border-white/[0.07] pl-4" : ""}`}>
                <div className="hud-text text-[10px] text-accent">{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-2 text-[13px] leading-snug text-zinc-300">{p}</div>
              </div>
            ))}
          </FadeIn>
        )}

        {cta && (
          <FadeIn delay={0.3} className="mt-8">
            <a href={ctaHref} className="btn-ghost">
              <span className="text-accent">▸</span> {cta}
            </a>
          </FadeIn>
        )}
      </div>
    </section>
  );
}
