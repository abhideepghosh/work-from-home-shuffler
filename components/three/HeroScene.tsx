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
      <div className="h-64 w-64 rounded-full bg-[conic-gradient(from_0deg,#6366f1,#8b5cf6,#d946ef,#22d3ee,#6366f1)] opacity-70 blur-2xl animate-pulse-glow" />
      <div className="absolute h-40 w-40 rounded-full bg-violet-600/40 blur-xl" />
    </div>
  );
}

export function HeroScene() {
  const low = useLowPower();
  const mounted = useMounted();

  if (!mounted || low) return <HeroFallback />;
  return <HeroCanvas />;
}
