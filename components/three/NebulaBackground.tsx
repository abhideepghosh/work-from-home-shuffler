"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { useLowPower, useMounted } from "@/lib/hooks";

const NebulaCanvas = dynamic(
  () => import("@/components/three/NebulaCanvas"),
  { ssr: false }
);

/** Static cosmic gradient used as the reduced-motion / mobile fallback. */
const FALLBACK =
  "bg-[radial-gradient(circle_at_20%_20%,rgba(45,212,191,0.25),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(245,158,11,0.18),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(251,113,133,0.16),transparent_50%)]";

/**
 * Drop-in animated nebula background. Renders a WebGL canvas, or a static
 * gradient when the device prefers reduced motion / is small (see useLowPower).
 */
export function NebulaBackground({
  className,
  intensity = 0.4,
}: {
  className?: string;
  intensity?: number;
}) {
  const low = useLowPower();
  const mounted = useMounted();

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {mounted && !low ? (
        <NebulaCanvas intensity={intensity} />
      ) : (
        <div className={cn("absolute inset-0", FALLBACK)} />
      )}
      {/* keep content legible over the animation */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,6,10,0.7)_100%)]" />
    </div>
  );
}
