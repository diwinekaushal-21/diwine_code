"use client";

import dynamic from "next/dynamic";

// WebGL only exists in the browser: keep the 3D bundle out of the server render.
const Experience = dynamic(() => import("./Experience"), { ssr: false });

export default function Scene() {
  return <Experience />;
}
