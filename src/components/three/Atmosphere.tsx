"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState, stage } from "@/lib/store";
import { CHAPTERS } from "@/lib/chapters";
import { CITY } from "./voxels";
import { bubbles, terrain } from "./shapes";

// Everything here moves with `sceneState.progress` (the eased chapter position), so every
// chapter change reads as walking forward through the scene: the bubbles stream past the
// camera and the wave rolls toward it.

/** world units of forward travel per chapter */
const STRIDE = 3.2;
/** height of the dot wave below the centre of the scene */
const WAVE_Y = -3.1;

const terrainVertex = /* glsl */ `
  uniform float uTime;
  uniform float uTravel;
  uniform float uShow;
  uniform vec3 uRayO; // cursor ray in the wave's space
  uniform vec3 uRayD;
  uniform float uHover;
  attribute float aRnd;
  varying float vAlpha;
  varying float vAccent;

  float dunes(vec2 p) {
    return sin(p.x * 0.33 + p.y * 0.12 + uTime * 0.16) * 0.75
         + sin(p.x * 0.71 - p.y * 0.38 + uTime * 0.24) * 0.32
         + cos(p.y * 0.42 + p.x * 0.18 - uTime * 0.12) * 0.48;
  }

  void main() {
    vec3 p = position;
    // walking over the land: the dune pattern rolls toward the camera
    vec2 q = vec2(p.x, p.z - uTravel);
    float back = clamp(-p.z / 14.0, 0.0, 1.0);
    p.y += dunes(q) * (0.45 + back * 0.8) + back * 1.0;
    // the cursor stirs the dots under it: they lift and spread, then settle back
    vec3 rel = p - uRayO;
    vec3 away = rel - uRayD * dot(rel, uRayD);
    float dist = length(away);
    float stir = uHover * smoothstep(1.6, 0.1, dist);
    p += normalize(away + vec3(0.0, 0.001, 0.0)) * stir * 0.45 + vec3(0.0, stir * 0.5, 0.0);
    // rise out of the ground as the chapter opens
    p.y -= (1.0 - uShow) * 2.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // steady size (a changing size made the dots shimmer); a slow glow pulse instead
    gl_PointSize = (1.0 + aRnd * 1.6) * (17.0 / -mv.z);
    float twinkle = 0.75 + 0.25 * sin(uTime * 0.8 + aRnd * 40.0);
    // fade the far edge and the sides into the night
    vAlpha = twinkle * (1.0 + stir * 1.5) * uShow * smoothstep(-15.0, -10.0, p.z) * (1.0 - smoothstep(1.0, 3.0, p.z)) * (1.0 - smoothstep(10.0, 16.0, abs(p.x)));
    vAccent = step(0.86, aRnd);
  }
`;

const terrainFragment = /* glsl */ `
  varying float vAlpha;
  varying float vAccent;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(0.78, 0.86, 1.0), vec3(0.25, 0.65, 1.0), vAccent);
    gl_FragColor = vec4(col * a, a);
  }
`;

/** Impact & Voices: a land of glowing dots, dunes rolling toward the camera. */
function Terrain({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const { position, rnd } = terrain(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uShow: { value: 0 },
      uRayO: { value: new THREE.Vector3(0, 0, 100) },
      uRayD: { value: new THREE.Vector3(0, 0, -1) },
      uHover: { value: 0 },
    }),
    [],
  );
  const pointer = useRef(new THREE.Vector2());
  const ray = useRef(new THREE.Raycaster());

  useFrame((state, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const want = sceneState.intro >= 1 && CHAPTERS[stage.chapter]?.shape === CITY ? 1 : 0;
    u.uShow.value = THREE.MathUtils.damp(u.uShow.value, want, want ? 1.6 : 3, Math.min(delta, 0.05));
    u.uTime.value = state.clock.elapsedTime;
    u.uTravel.value = sceneState.progress * STRIDE;
    const dt = Math.min(delta, 0.05);
    const p = pointer.current;
    p.x = THREE.MathUtils.damp(p.x, sceneState.mouseX, 8, dt);
    p.y = THREE.MathUtils.damp(p.y, sceneState.mouseY, 8, dt);
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, sceneState.pointer ? 1 : 0, 3, dt);
    ray.current.setFromCamera(p, state.camera);
    // the wave is only shifted down (no rotation or scale): its space is the world moved by WAVE_Y
    u.uRayO.value.copy(ray.current.ray.origin).y -= WAVE_Y;
    u.uRayD.value.copy(ray.current.ray.direction);
  });

  return (
    <points geometry={geometry} position={[0, WAVE_Y, 0]} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={terrainVertex}
        fragmentShader={terrainFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const bubbleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uTravel;
  uniform float uIntro;
  attribute vec4 aSeed; // speed, size, phase, brightness
  varying float vAlpha;
  varying float vBright;

  void main() {
    vec3 p = position;
    // rise slowly, swaying a little, and wrap back to the floor
    float h = 16.0;
    p.y = mod(p.y + uTime * aSeed.x, h) - h * 0.5;
    p.x += sin(uTime * 0.35 + aSeed.z * 6.28) * 0.35;
    // walking forward: bubbles drift past the camera, wrapping far behind
    float depth = 22.0;
    p.z = mod(p.z + uTravel * 1.6, depth) - depth + 5.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSeed.y * (230.0 / max(-mv.z, 0.5));
    float edges = smoothstep(-8.0, -5.5, p.y) * (1.0 - smoothstep(5.5, 8.0, p.y));
    float near = smoothstep(0.6, 2.5, -mv.z) * (1.0 - smoothstep(18.0, 24.0, -mv.z));
    vAlpha = edges * near * uIntro * (0.7 + 0.3 * sin(uTime * 1.3 + aSeed.z * 20.0));
    vBright = aSeed.w;
  }
`;

const bubbleFragment = /* glsl */ `
  varying float vAlpha;
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    // soft glowing bubble: bright core, faint halo and a thin rim
    float core = exp(-d * d * 9.0);
    float halo = exp(-d * d * 2.5) * 0.35;
    float rim = smoothstep(0.75, 0.9, d) * (1.0 - smoothstep(0.9, 1.0, d)) * 0.25;
    float a = (core + halo + rim) * vAlpha * vBright * 1.4;
    vec3 col = mix(vec3(0.2, 0.58, 1.0), vec3(0.85, 0.92, 1.0), core);
    gl_FragColor = vec4(col * a, a);
  }
`;

/** Glowing bubbles that rise through every chapter. */
function Bubbles({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const { position, seed } = bubbles(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uTravel: { value: 0 }, uIntro: { value: 0 } }), []);

  useFrame((state) => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uTravel.value = sceneState.progress * STRIDE;
    u.uIntro.value = sceneState.intro;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={bubbleVertex}
        fragmentShader={bubbleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function Atmosphere({ small }: { small: boolean }) {
  return (
    <>
      <Terrain count={small ? 9000 : 22000} />
      <Bubbles count={small ? 110 : 220} />
    </>
  );
}
