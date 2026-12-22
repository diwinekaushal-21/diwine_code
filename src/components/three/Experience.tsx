"use client";

import { useMemo, useRef, useState } from "react";
import { dust } from "./shapes";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import VoxelCore from "./VoxelCore";
import Atmosphere from "./Atmosphere";
import { sceneState, stage } from "@/lib/store";

/** length of the camera glide that plays on every chapter change, in seconds */
const FLIGHT_TIME = 2.0;

/** Far-away floating dust that gives the scene depth. */
function Dust({ count = 1400 }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(dust(count), 3));
    return g;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.01;
    // walking forward: the far dust slowly comes closer with every chapter
    ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, sceneState.progress * 0.9, 3, Math.min(delta, 0.05));
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.03} color="#3a4f8a" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/**
 * Camera: drifts with the mouse for parallax, and on every chapter change glides forward
 * (scrolling down) or back (scrolling up): a quick step that settles slowly.
 */
function Rig() {
  const flight = useRef({ chapter: 0, dir: 1, t: 1 });
  useFrame((state, delta) => {
    const cam = state.camera;
    const dt = Math.min(delta, 0.05);
    const f = flight.current;
    if (stage.chapter !== f.chapter) {
      f.dir = stage.chapter > f.chapter ? 1 : -1;
      f.chapter = stage.chapter;
      f.t = 0;
    }
    f.t = Math.min(f.t + dt / FLIGHT_TIME, 1);
    // a quick step forward that settles slowly: fast at the start, soft at the end
    const e = 1 - Math.pow(1 - f.t, 2.4);
    const glide = Math.sin(e * Math.PI);
    cam.position.z = 7 - (f.dir > 0 ? 1.5 : -1.1) * glide;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, sceneState.mouseX * 0.35, 2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, sceneState.mouseY * 0.22, 2, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export default function Experience() {
  // This component is client-only (loaded with ssr: false), so window is safe here.
  const [small] = useState(() => {
    const narrow = window.matchMedia("(max-width: 768px)").matches;
    const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
    return narrow || lowCores;
  });
  const count = small ? 600 : 900;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7], fov: 45, near: 0.1, far: 60 }}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      >
        <color attach="background" args={["#030a1a"]} />
        <Dust />
        <Atmosphere small={small} />
        <VoxelCore count={count} />
        <Rig />
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.2} luminanceSmoothing={0.35} />
          <Vignette darkness={0.65} offset={0.25} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
