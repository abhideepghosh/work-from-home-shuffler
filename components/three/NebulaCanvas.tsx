"use client";

import { Canvas } from "@react-three/fiber";
import { NebulaQuad } from "@/components/three/NebulaQuad";

/** Lightweight nebula-only canvas for backgrounds (auth, dashboard ambient). */
export default function NebulaCanvas({ intensity = 0.4 }: { intensity?: number }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 1] }}
      frameloop="always"
    >
      <NebulaQuad intensity={intensity} />
    </Canvas>
  );
}
