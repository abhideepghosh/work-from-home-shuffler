"use client";

import { useEffect, useState } from "react";

/**
 * Returns true when we should avoid heavy 3D/animation: the user prefers reduced
 * motion, the device is small/touch (likely mobile), or the pointer is coarse.
 * Used to swap WebGL canvases for static gradients.
 */
export function useLowPower(): boolean {
  const [low, setLow] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");

    const evaluate = () => {
      const small = window.innerWidth < 768;
      setLow(reduce.matches || coarse.matches || small);
    };

    evaluate();
    reduce.addEventListener("change", evaluate);
    coarse.addEventListener("change", evaluate);
    window.addEventListener("resize", evaluate);
    return () => {
      reduce.removeEventListener("change", evaluate);
      coarse.removeEventListener("change", evaluate);
      window.removeEventListener("resize", evaluate);
    };
  }, []);

  return low;
}

/** True only after mount — guards client-only rendering (e.g. canvases). */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
