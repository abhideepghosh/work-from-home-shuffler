"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { fullscreenVertex, nebulaFragment } from "@/components/three/shaders";

/**
 * A fullscreen quad rendering the animated nebula shader. Drawn behind the rest
 * of the scene (no depth write/test) and drifts with the pointer.
 */
export function NebulaQuad({ intensity = 0.5 }: { intensity?: number }) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uIntensity: { value: intensity },
      uAspect: { value: 1 },
      uColorA: { value: new THREE.Color("#1a120a") },
      uColorB: { value: new THREE.Color("#2dd4bf") },
      uColorC: { value: new THREE.Color("#f59e0b") },
      uColorD: { value: new THREE.Color("#fb7185") },
    }),
    // colors/intensity updated imperatively below; only build once
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state, delta) => {
    const u = ref.current?.uniforms;
    if (!u) return;
    u.uTime.value += delta;
    u.uAspect.value = size.width / Math.max(1, size.height);
    u.uIntensity.value = intensity;
    (u.uMouse.value as THREE.Vector2).lerp(state.pointer, 0.04);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={ref}
        vertexShader={fullscreenVertex}
        fragmentShader={nebulaFragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
