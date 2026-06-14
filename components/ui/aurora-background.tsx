"use client";

import { cn } from "@/lib/utils";

/**
 * Lightweight aurora gradient backdrop (Aceternity-style). Pure CSS so it never
 * blocks render; sits behind content with pointer-events disabled.
 */
export function AuroraBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <div className="absolute -top-1/3 left-1/4 h-[60rem] w-[60rem] -translate-x-1/2 rounded-full bg-amber-300/40 blur-[120px]" />
      <div className="absolute top-1/4 right-0 h-[45rem] w-[45rem] rounded-full bg-rose-300/35 blur-[120px]" />
      <div className="absolute bottom-0 left-0 h-[40rem] w-[40rem] rounded-full bg-teal-300/25 blur-[120px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(255,224,204,0.35)_100%)]" />
    </div>
  );
}
