"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState, stage } from "@/lib/store";
import { CHAPTERS } from "@/lib/chapters";
import { CELL, CITY, ENGINE_LIGHTS, LOGO, MOUTH, STRUCTURES, VEGA, fit, seeds } from "./voxels";

/** seconds for the cubes to rebuild from one structure into the next */
const MORPH_TIME = 1.7;

// Dark glassy cubes with glowing edges. Every cube carries its place in all 7 structures
// (aS0…aS6); the shader blends between two of them, each cube on its own staggered timing,
// tumbling and lifting outward mid-flight, so every change reads as the cubes rebuilding.

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uT;
  uniform float uCell;
  uniform float uWave;
  uniform int uA;
  uniform int uB;
  uniform vec3 uRayO;   // the cursor ray, in the structure's own space
  uniform vec3 uRayD;
  uniform float uHover; // 0…1, eased in while a mouse is over the page
  uniform float uReach; // radius of the disturbance
  uniform vec3 uFocus;    // Excellence: centre of the selected practice block
  uniform float uFocusOn; // …and how strongly it lights up
  uniform float uFocusR;  // radius of the lit area
  uniform vec3 uMouth;    // Vega Rey: the robot's mouth…
  uniform float uSpeak;   // …glows with its voice
  uniform vec4 uFormA; // piece shape weights (cube, sphere, crystal, disc) of structure A
  uniform vec4 uFormB; // … and of structure B
  attribute vec4 aS0; attribute vec4 aS1; attribute vec4 aS2; attribute vec4 aS3;
  attribute vec4 aS4; attribute vec4 aS5; attribute vec4 aS6; attribute vec4 aS7;
  attribute vec4 aS8;
  attribute vec4 aRnd;
  varying vec3 vLocal;
  varying vec3 vView;
  varying float vAccent;
  varying float vSignal;

  vec4 shape(int i) {
    if (i == 0) return aS0;
    if (i == 1) return aS1;
    if (i == 2) return aS2;
    if (i == 3) return aS3;
    if (i == 4) return aS4;
    if (i == 5) return aS5;
    if (i == 6) return aS6;
    if (i == 7) return aS7;
    return aS8;
  }

  mat3 rotation(vec3 a, float ang) {
    float s = sin(ang), c = cos(ang), oc = 1.0 - c;
    return mat3(
      oc * a.x * a.x + c,       oc * a.x * a.y + a.z * s, oc * a.z * a.x - a.y * s,
      oc * a.x * a.y - a.z * s, oc * a.y * a.y + c,       oc * a.y * a.z + a.x * s,
      oc * a.z * a.x + a.y * s, oc * a.y * a.z - a.x * s, oc * a.z * a.z + c
    );
  }

  // The same subdivided box is reshaped per chapter, so every structure has its own kind of piece.
  vec3 piece(vec3 b, vec4 w) {
    vec3 sphere = normalize(b) * 0.6;
    vec3 crystal = b / (abs(b.x) + abs(b.y) + abs(b.z)) * vec3(0.62, 0.9, 0.62);
    vec2 ring = length(b.xz) > 0.0001 ? normalize(b.xz) * max(abs(b.x), abs(b.z)) * 1.12 : b.xz;
    vec3 disc = vec3(ring.x, b.y * 0.5, ring.y);
    return b * w.x + sphere * w.y + crystal * w.z + disc * w.w;
  }

  void main() {
    vec4 A = shape(uA);
    vec4 B = shape(uB);
    float r = aRnd.w;
    // each cube leaves at its own moment, so the structure rebuilds piece by piece
    float t = smoothstep(r * 0.45, r * 0.45 + 0.55, uT);
    float flight = sin(t * 3.14159);

    vec3 p = mix(A.xyz, B.xyz, t) * uCell;
    // mid-flight the cubes lift outward and scatter a little
    vec3 outward = normalize(p + aRnd.xyz * 0.3 + vec3(0.0001));
    p += (outward * 0.9 + aRnd.xyz * 0.55) * flight;
    // gentle data wave across the city
    p.y += sin(p.x * 1.6 + uTime * 1.3) * cos(p.z * 1.3 + uTime) * 0.09 * uWave;
    // the cursor disturbs the pieces near it; they settle back once it moves away
    vec3 rel = p - uRayO;
    vec3 away = rel - uRayD * dot(rel, uRayD);
    float dist = length(away);
    float push = uHover * smoothstep(uReach, uReach * 0.15, dist);
    push *= push;
    p += away / (dist + 0.0001) * push * uReach * 0.55 + aRnd.xyz * push * uReach * 0.3;
    // idle float
    p += aRnd.xyz * 0.012 * sin(uTime * 1.4 + r * 30.0);

    float size = mix(abs(A.w), abs(B.w), t);
    vAccent = mix(step(A.w, -0.0001), step(B.w, -0.0001), t);
    // the selected practice block glows
    float focus = 1.0 - smoothstep(uFocusR * 0.8, uFocusR, length(mix(A.xyz, B.xyz, t) * uCell - uFocus));
    vAccent = max(vAccent, uFocusOn * focus);
    float mouth = 1.0 - smoothstep(0.44, 0.52, length(mix(A.xyz, B.xyz, t) * uCell - uMouth));
    vAccent = max(vAccent, uSpeak * mouth);

    mat3 R = rotation(aRnd.xyz, flight * 2.6 + push * 2.2);
    vec3 local = R * (piece(position, mix(uFormA, uFormB, t)) * uCell * 0.86 * size);
    vec4 mv = modelViewMatrix * vec4(p + local, 1.0);
    gl_Position = projectionMatrix * mv;

    vLocal = position;
    vView = -mv.xyz;
    // a band of light sweeps up through the structure
    vSignal = smoothstep(0.9, 1.0, sin(p.y * 1.4 - uTime * 1.2 + p.x * 0.3) * 0.5 + 0.5);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uDim;
  varying vec3 vLocal;
  varying vec3 vView;
  varying float vAccent;
  varying float vSignal;

  void main() {
    // faceted normal from screen derivatives: works for every piece shape
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));    vec3 v = normalize(vView);
    // distance to the cube's edges on this face (box spans -0.5…0.5)
    vec3 a = abs(vLocal) * 2.0;
    float e = max(min(a.x, a.y), max(min(a.y, a.z), min(a.x, a.z)));
    float edge = smoothstep(0.84, 0.96, e);

    float diffuse = max(dot(n, normalize(vec3(0.35, 0.85, 0.55))), 0.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.0);

    vec3 ice = vec3(0.80, 0.87, 1.0);
    vec3 blue = vec3(0.16, 0.60, 1.0);

    vec3 col = vec3(0.012, 0.028, 0.075) + vec3(0.03, 0.055, 0.13) * diffuse; // dark glass body
    col += blue * fresnel * 0.18;
    col += mix(ice * 0.62, blue * 1.4, vAccent) * edge;                        // glowing edges
    col = mix(col, blue * (0.75 + 0.3 * diffuse), vAccent * 0.55);              // accent cubes glow
    col += ice * vSignal * 0.35 * edge;

    gl_FragColor = vec4(col * uDim, 1.0);
  }
`;

// Piece shapes: every chapter builds its structure from its own kind of piece.
const CUBE = 0, SPHERE = 1, CRYSTAL = 2, DISC = 3;

// Placement per structure: [y, scale, brightness, tilt, spins, piece, x]. x moves a structure
// to one side for split chapters (the copy takes the other side; phones keep it centred). Chapter copy sits in the
// lower part of the screen, so most structures float above it. Structures that don't spin face
// the camera.
const LAYOUT: [number, number, number, number, number, number, number][] = [
  [1.22, 0.74, 0.8, 0.3, 1, CUBE, 0], // core: glass cubes
  [0.05, 0.74, 0.85, 0.25, 1, DISC, 2.55], // tower: twisting floors of slabs, on the right of the copy
  [0.1, 1.0, 0.85, 0.35, 1, SPHERE, -1.85], // linked: two interlocked chain links of beads, on the left
  [0.15, 0.68, 0.85, 0.38, 1, CUBE, 2.5], // six: a ring of practice blocks, right of the list; turns the selected one to the front
  [0.4, 0.001, 0, 0.5, 1, CUBE, 0], // Impact & Voices: the cubes fold away, the dot wave (Atmosphere) takes over
  [1.25, 0.78, 0.85, 0.12, 0, CRYSTAL, 0], // infinity: a ribbon of crystals, facing you
  [0.35, 0.9, 0.75, 0.12, 0, CUBE, 0], // brand mark (About): calm, facing you, gently swaying
  [0.0, 1, 1, 0, 0, CUBE, 0], // logo (intro)
  [0.15, 0.62, 0.95, 0.06, 0, CUBE, 2.7], // Vega Rey robot: facing you, swaying gently; right of the copy
];

const SIX = 3; // index of the Excellence ring in STRUCTURES

const onehot = (i: number, w: number, v: THREE.Vector4) => v.setComponent(i, v.getComponent(i) + w);

const ease = (t: number) => t * t * (3 - 2 * t);

export default function VoxelCore({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const viewport = useThree((s) => s.viewport);
  const spin = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const ray = useRef(new THREE.Raycaster());
  const inverse = useRef(new THREE.Matrix4());
  // current transition: from structure a to b, t = 0…1
  const morph = useRef({ a: LOGO, b: 0, t: 0 });

  const geometry = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    // subdivided so each box can be reshaped into a sphere, crystal or disc in the shader
    g.copy(new THREE.BoxGeometry(1, 1, 1, 4, 4, 4) as unknown as THREE.InstancedBufferGeometry);
    g.instanceCount = count;
    STRUCTURES.forEach((build, i) => g.setAttribute(`aS${i}`, new THREE.InstancedBufferAttribute(fit(build(), count), 4)));
    g.setAttribute("aRnd", new THREE.InstancedBufferAttribute(seeds(count), 4));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uT: { value: 0 },
      uCell: { value: CELL },
      uWave: { value: 0 },
      uDim: { value: 1 },
      uA: { value: LOGO },
      uB: { value: 0 },
      uRayO: { value: new THREE.Vector3(0, 0, 100) },
      uRayD: { value: new THREE.Vector3(0, 0, -1) },
      uHover: { value: 0 },
      uReach: { value: 1 },
      uFocus: { value: new THREE.Vector3() },
      uFocusOn: { value: 0 },
      uFocusR: { value: 0.42 },
      uMouth: { value: new THREE.Vector3(MOUTH[0] * CELL, MOUTH[1] * CELL, MOUTH[2] * CELL) },
      uSpeak: { value: 0 },
      uFormA: { value: new THREE.Vector4(1, 0, 0, 0) },
      uFormB: { value: new THREE.Vector4(1, 0, 0, 0) },
    }),
    [],
  );

  useFrame((state, delta) => {
    const g = group.current;
    const u = material.current?.uniforms;
    if (!g || !u) return;
    const dt = Math.min(delta, 0.05);
    const intro = sceneState.intro;
    const m = morph.current;

    if (intro < 1) {
      // the pixel logo assembles into the core
      m.a = LOGO;
      m.b = 0;
      m.t = intro;
    } else {
      const target = CHAPTERS[stage.chapter]?.shape ?? 0;
      if (m.t >= 1 && target !== m.b) {
        m.a = m.b;
        m.b = target;
        m.t = 0;
      }
      // a newer chapter is already waiting: finish this rebuild quickly, then go on
      const rushing = target !== m.b;
      m.t = Math.min(1, m.t + dt / (rushing ? 0.45 : MORPH_TIME));
    }
    const { a, b, t } = m;
    u.uA.value = a;
    u.uB.value = b;
    u.uT.value = t;
    u.uTime.value = state.clock.elapsedTime;
    u.uWave.value = (a === CITY ? 1 - t : 0) + (b === CITY ? t : 0);

    const la = LAYOUT[a];
    const lb = LAYOUT[b];
    onehot(la[5], 1, u.uFormA.value.set(0, 0, 0, 0));
    onehot(lb[5], 1, u.uFormB.value.set(0, 0, 0, 0));
    const k = ease(t);
    const mobile = viewport.width < 7;
    // phones keep split structures centred, above the copy
    const placeY = (l: (typeof LAYOUT)[number]) => (mobile ? (l[6] ? 1.1 : l[0] * 0.7) : l[0]);
    g.position.y = THREE.MathUtils.lerp(placeY(la), placeY(lb), k);
    // split chapters: the structure moves across with the copy, scaled to the screen width
    const side = mobile ? 0 : Math.min(1, viewport.width / 9.6);
    g.position.x = THREE.MathUtils.lerp(la[6], lb[6], k) * side;
    // the wordmark is wide: shrink it to fit narrow screens
    const fitLogo = Math.min(1, viewport.width / 6.8) / (mobile ? 0.62 : 1);
    const sa = la[1] * (a === LOGO ? fitLogo : 1);
    g.scale.setScalar(THREE.MathUtils.lerp(sa, lb[1], k) * (mobile ? 0.62 : 1));
    u.uDim.value = THREE.MathUtils.lerp(la[2], lb[2], k) * (mobile ? 0.75 : 1);

    // slow turntable spin; structures that don't spin turn to face the camera
    const facing = 1 - THREE.MathUtils.lerp(la[4], lb[4], k);
    // Excellence: the ring stops spinning and turns the selected practice to the front
    const six = (a === SIX ? 1 - k : 0) + (b === SIX ? k : 0);
    spin.current += dt * 0.22 * (1 - facing) * (1 - six);
    // ease the spin back to the nearest full turn while facing
    const nearest = Math.round(spin.current / (Math.PI * 2)) * Math.PI * 2;
    spin.current = THREE.MathUtils.lerp(spin.current, nearest, facing * Math.min(1, dt * 3));
    if (six > 0) {
      const angle = (sceneState.service / 6) * Math.PI * 2;
      const target = angle - Math.PI / 2;
      const turns = Math.round((spin.current - target) / (Math.PI * 2));
      spin.current = THREE.MathUtils.damp(spin.current, target + turns * Math.PI * 2, 2.2 * six, dt);
      u.uFocus.value.set(Math.cos(angle) * 8 * CELL, 0, Math.sin(angle) * 8 * CELL);
    }
    // Vega Rey: the engine pointed at in the list lights up on the robot's chest
    const vega = (a === VEGA ? 1 - k : 0) + (b === VEGA ? k : 0);
    const engine = ENGINE_LIGHTS[sceneState.engine];
    if (vega > 0 && engine) {
      u.uFocus.value.set(engine.at[0] * CELL, engine.at[1] * CELL, engine.at[2] * CELL);
      u.uFocusR.value = (engine.r + 0.45) * CELL;
    } else if (six > 0) u.uFocusR.value = 0.42;
    const focusWanted = (six > 0.9) || (vega > 0.9 && !!engine);
    u.uFocusOn.value = THREE.MathUtils.damp(u.uFocusOn.value, focusWanted ? 1 : 0, 4, dt);
    // while Vega speaks, its mouth flickers like a voice meter
    const talk = vega > 0.9 && sceneState.speaking ? 0.55 + 0.45 * Math.abs(Math.sin(state.clock.elapsedTime * 17) * Math.sin(state.clock.elapsedTime * 5.3)) : 0;
    u.uSpeak.value = THREE.MathUtils.damp(u.uSpeak.value, talk, 18, dt);
    // the About mark, the Legacy infinity and the Vega Rey robot sway gently instead of spinning
    const sway = Math.sin(state.clock.elapsedTime * 0.5) * 0.38 * ((a === 6 || a === 5 || a === VEGA ? 1 - k : 0) + (b === 6 || b === 5 || b === VEGA ? k : 0));
    g.rotation.y = spin.current + sway;
    const tilt = THREE.MathUtils.lerp(la[3], lb[3], k);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tilt + sceneState.mouseY * 0.12, 3, dt);

    // cursor ray in the structure's own space, so the shader can push pieces away from it
    const p = pointer.current;
    p.x = THREE.MathUtils.damp(p.x, sceneState.mouseX, 10, dt);
    p.y = THREE.MathUtils.damp(p.y, sceneState.mouseY, 10, dt);
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, sceneState.pointer && intro >= 1 ? 1 : 0, 3, dt);
    ray.current.setFromCamera(p, state.camera);
    g.updateMatrixWorld();
    inverse.current.copy(g.matrixWorld).invert();
    const o = u.uRayO.value.copy(ray.current.ray.origin).applyMatrix4(inverse.current);
    u.uRayD.value.copy(ray.current.ray.origin).add(ray.current.ray.direction).applyMatrix4(inverse.current).sub(o).normalize();
    u.uReach.value = 0.75 / Math.max(g.scale.x, 0.05);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} frustumCulled={false}>
        <shaderMaterial ref={material} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
      </mesh>
    </group>
  );
}
