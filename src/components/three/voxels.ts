import { WORDMARK } from "@/components/ui/PixelWordmark";

// Every structure in the 3D scene is built from the same set of cubes.
// A structure is a list of voxels on an integer grid: [x, y, z, scale].
// A negative scale marks an "accent" cube that glows blue.
// Grid units are multiplied by CELL (world units) when the cubes are drawn.

export const CELL = 0.2;

type Voxel = [number, number, number, number];

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** 0 — Future: a chamfered core block with windows, a glowing heart and orbiting satellites. */
function core(): Voxel[] {
  const out: Voxel[] = [];
  const H = 5;
  for (let x = -H; x <= H; x++)
    for (let y = -H; y <= H; y++)
      for (let z = -H; z <= H; z++) {
        const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
        const onShell = Math.max(ax, ay, az) === H;
        if (!onShell) continue;
        // chamfer the 12 edges, like the HUD frame's cut corners
        if (ax + ay > 2 * H - 2 || ay + az > 2 * H - 2 || ax + az > 2 * H - 2) continue;
        // windows: a lattice of openings on every face lets the heart shine through
        const face = ax === H ? [y, z] : ay === H ? [x, z] : [x, y];
        if (Math.abs(face[0]) < H - 1 && Math.abs(face[1]) < H - 1 && face[0] % 2 !== 0 && face[1] % 2 !== 0) continue;
        out.push([x, y, z, 1]);
      }
  // the glowing heart (the brand's "O" core pixel)
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) out.push([x, y, z, -1]);
  // orbiting satellites on a tilted ring
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const r = 9 + rand(-0.6, 0.6);
    out.push([Math.cos(a) * r, Math.sin(a * 3) * 0.8 + rand(-0.4, 0.4), Math.sin(a) * r, i % 9 === 0 ? -0.5 : 0.42]);
  }
  return out;
}

/** 1 — Innovation: a twisting tower, floor by floor; its top floors are still being built. */
function tower(): Voxel[] {
  const out: Voxel[] = [];
  const FLOORS = 10, H = 3, GAP = 1.5;
  for (let k = 0; k < FLOORS; k++) {
    const y = -6.75 + k * GAP;
    const twist = (k / FLOORS) * Math.PI * 0.85;
    const c = Math.cos(twist), s = Math.sin(twist);
    const building = k >= FLOORS - 3; // the last floors are unfinished: pieces hover above
    // the floor's edge, without its corners (they are the glowing columns below)
    for (let i = -H + 1; i <= H - 1; i++)
      for (const [x, z] of [[i, -H], [i, H], [-H, i], [H, i]]) {
        const lift = building && Math.random() < 0.35 * (k - FLOORS + 4) ? 1.2 + Math.random() * 2.5 : 0;
        out.push([x * c - z * s, y + lift, x * s + z * c, lift ? 0.6 : 0.9]);
      }
    // glowing corner columns
    for (const [x, z] of [[-H, -H], [H, -H], [-H, H], [H, H]]) out.push([x * c - z * s, y, x * s + z * c, -0.85]);
    // the lit core running up the middle
    if (!building) out.push([0, y, 0, -0.55]);
  }
  // the ground plate
  for (let x = -4; x <= 4; x++) for (const z of [-4, 4]) out.push([x, -8, z, 0.7]);
  for (let z = -3; z <= 3; z++) for (const x of [-4, 4]) out.push([x, -8, z, 0.7]);
  return out;
}

/** 2 — Collaboration: two links of one chain, interlocked: your team and ours. */
function linked(): Voxel[] {
  const out: Voxel[] = [];
  const R = 4.4, SEG = 56;
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // a thick tube: four strands around each ring
    for (const [u, w] of [[0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]]) {
      const r = R + u;
      // ring A stands upright (xy plane), ring B lies flat (xz plane) through it
      out.push([-R / 2 + ca * r, sa * r, w, 0.62]);
      out.push([R / 2 + ca * r, w, sa * r, i % 14 === 0 ? -0.62 : 0.62]);
    }
  }
  // where the links pass through each other, they glow
  for (const [x, y, z] of [[0, 0, 0], [0, 0.6, 0], [0, -0.6, 0], [0, 0, 0.6], [0, 0, -0.6]]) out.push([x, y, z, -0.7]);
  return out;
}

/** 3 — Excellence: six service blocks circling a central core. */
function six(): Voxel[] {
  const out: Voxel[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const cx = Math.cos(a) * 8, cz = Math.sin(a) * 8;
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++)
      out.push([cx + x, y, cz + z, x === 0 && y === 0 && z === 0 ? -1 : 1]);
  }
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) out.push([x, y, z, -1]);
  // light trails linking each block to the centre
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    for (let r = 2.5; r < 6.5; r += 1.2) out.push([Math.cos(a) * r, 0, Math.sin(a) * r, 0.35]);
  }
  return out;
}

/** 4 — Impact: a city of data, a voxel skyline with lit windows. */
function city(): Voxel[] {
  const out: Voxel[] = [];
  const R = 10;
  for (let x = -R; x <= R; x++)
    for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z);
      if (d > R + 0.5) continue;
      const n = (Math.sin(x * 0.6) * Math.cos(z * 0.5) + Math.sin((x + z) * 0.31)) * 0.5 + 0.5;
      // towers rise toward the middle
      const h = Math.max(0, Math.round(n * 4 * (1 - d / (R + 2)) + (Math.random() < 0.06 ? 3 : 0)));
      out.push([x, 0, z, 0.9]);
      for (let y = 1; y <= h; y++) out.push([x, y, z, Math.random() < 0.12 ? -0.9 : 0.9]);
    }
  return out;
}

/** 5 — Legacy: an infinity ribbon; what we build together keeps going. */
function infinity(): Voxel[] {
  const out: Voxel[] = [];
  const A = 9, SEG = 120;
  for (let i = 0; i < SEG; i++) {
    const t = (i / SEG) * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const x = (A * Math.cos(t)) / d;
    const y = (A * Math.sin(t) * Math.cos(t)) / d;
    const z = Math.sin(t) * 1.6; // the ribbon passes over itself at the crossing
    // a flat ribbon, three strands wide
    for (const w of [-0.7, 0, 0.7]) out.push([x, y + w * 0.35, z + w, i % 20 === 0 ? -0.75 : 0.62]);
  }
  // a glowing light marks the crossing point
  for (const [x, y, z] of [[0, 0, 0], [0.6, 0, 0], [-0.6, 0, 0], [0, 0.6, 0], [0, -0.6, 0]]) out.push([x, y, z, -0.7]);
  return out;
}

/** 6 — About: one calm brand mark, the wordmark's "O" with its glowing core pixel, extruded. */
function brandMark(): Voxel[] {
  const out: Voxel[] = [];
  const O = ["11111", "10001", "10201", "10001", "11111"];
  const P = 2; // each logo pixel is a 2×2×2 cluster of cubes
  O.forEach((row, gy) =>
    [...row].forEach((v, gx) => {
      if (v === "0") return;
      for (let x = 0; x < P; x++)
        for (let y = 0; y < P; y++)
          for (let z = 0; z < P; z++)
            out.push([(gx - 2) * P + x - 0.5, (2 - gy) * P + y - 0.5, z - 0.5, v === "2" ? -1 : 1]);
    }),
  );
  return out;
}

/** 7 — Intro: the DIWINE CODE pixel wordmark, the same layout as the 2D logo. */
function logo(): Voxel[] {
  const { cells, width, height } = WORDMARK;
  const s = 0.5; // logo pixels are half a grid cell, so the wordmark fits the screen
  return cells.map((c) => [(c.x - width / 2 + 0.5) * s, (height / 2 - c.y - 0.5) * s, 0, c.accent ? -0.46 : 0.46]);
}

export const STRUCTURES = [core, tower, linked, six, city, infinity, brandMark, logo];
export const LOGO = 7;
export const CITY = 4;

/**
 * Maps a structure onto exactly `count` cube slots. Voxels are spread evenly across the slots
 * (sorted by height and angle so neighbouring slots stay neighbours between structures);
 * slots left over share a voxel's position with scale 0, so they appear by growing in place.
 */
export function fit(voxels: Voxel[], count: number) {
  const sorted = [...voxels].sort((a, b) => a[1] - b[1] || Math.atan2(a[2], a[0]) - Math.atan2(b[2], b[0]));
  const k = sorted.length;
  const out = new Float32Array(count * 4);
  let prev = -1;
  for (let j = 0; j < count; j++) {
    const idx = Math.min(k - 1, Math.floor((j * k) / count));
    const v = sorted[idx];
    out[j * 4] = v[0];
    out[j * 4 + 1] = v[1];
    out[j * 4 + 2] = v[2];
    out[j * 4 + 3] = idx === prev ? 0 : v[3];
    prev = idx;
  }
  return out;
}

/** Per-cube random rotation axis (xyz) and stagger seed (w). */
export function seeds(count: number) {
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const x = rand(-1, 1), y = rand(-1, 1), z = rand(-1, 1);
    const l = Math.hypot(x, y, z) || 1;
    out.set([x / l, y / l, z / l, Math.random()], i * 4);
  }
  return out;
}
