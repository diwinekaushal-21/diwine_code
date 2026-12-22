// Point layouts for the background: dust, the dot wave and the rising bubbles.

export function dust(count: number) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    out.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, -Math.random() * 18 - 2], i * 3);
  }
  return out;
}

/** Ground for the dot wave: a jittered grid, wide and deep, so it reads as a land of light. */
export function terrain(count: number) {
  const W = 30, D = 18;
  const cols = Math.round(Math.sqrt((count * W) / D));
  const rows = Math.ceil(count / cols);
  const position = new Float32Array(count * 3);
  const rnd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    const x = ((c + Math.random()) / cols - 0.5) * W;
    const z = 3 - ((r + Math.random()) / rows) * D;
    position.set([x, 0, z], i * 3);
    rnd[i] = Math.random();
  }
  return { position, rnd };
}

/** Rising bubbles: start position plus [speed, size, phase, brightness]. */
export function bubbles(count: number) {
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    position.set([(Math.random() - 0.5) * 18, Math.random() * 16, -Math.random() * 22], i * 3);
    const big = Math.random() < 0.12;
    seed.set([0.12 + Math.random() * 0.3, big ? 0.9 + Math.random() * 0.8 : 0.25 + Math.random() * 0.45, Math.random(), big ? 0.55 : 0.4 + Math.random() * 0.6], i * 4);
  }
  return { position, seed };
}
