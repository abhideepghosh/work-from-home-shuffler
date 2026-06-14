"use client";

import dynamic from "next/dynamic";
import { useLowPower, useMounted } from "@/lib/hooks";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
});

/** Static fallback orb for reduced-motion / mobile. */
function HeroFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-64 w-64 rounded-full bg-[conic-gradient(from_0deg,#2dd4bf,#38bdf8,#f59e0b,#fb7185,#2dd4bf)] opacity-70 blur-2xl animate-pulse-glow" />
      <div className="absolute h-40 w-40 rounded-full bg-amber-500/40 blur-xl" />
    </div>
  );
}

export function HeroScene() {
  const low = useLowPower();
  const mounted = useMounted();

  if (!mounted || low) return <HeroFallback />;
  return <HeroCanvas />;
}
