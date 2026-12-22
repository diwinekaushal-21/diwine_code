/** Pixel "×" used on the CLOSE buttons (5×5 grid, same language as the wordmark). */
export default function PixelClose({ size = 12 }: { size?: number }) {
  const cells = [0, 4, 6, 8, 12, 16, 18, 20, 24];
  return (
    <svg width={size} height={size} viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden>
      {cells.map((c) => (
        <rect key={c} x={c % 5} y={Math.floor(c / 5)} width={1.02} height={1.02} fill="currentColor" />
      ))}
    </svg>
  );
}
