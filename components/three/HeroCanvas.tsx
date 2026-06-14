"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  MeshDistortMaterial,
  PointMaterial,
  Points,
  Sparkles,
} from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { inSphere } from "maath/random";
import * as THREE from "three";
import { NebulaQuad } from "@/components/three/NebulaQuad";

function Particles({ count = 2400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(
    () => inSphere(new Float32Array(count * 3), { radius: 6.5 }) as Float32Array,
    [count]
  );

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.03;
    ref.current.rotation.x += delta * 0.012;
    ref.current.rotation.z = state.pointer.x * 0.05;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#a5b4fc"
        size={0.022}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

function Orb() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.18;
  });
  return (
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.1}>
      <mesh ref={ref} scale={2.1}>
        <icosahedronGeometry args={[1, 18]} />
        <MeshDistortMaterial
          color="#5b21b6"
          emissive="#7c3aed"
          emissiveIntensity={1.5}
          roughness={0.18}
          metalness={0.6}
          distort={0.4}
          speed={1.8}
        />
      </mesh>
    </Float>
  );
}

function ParallaxGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      state.pointer.x * 0.3,
      0.05
    );
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      -state.pointer.y * 0.2,
      0.05
    );
  });
  return <group ref={ref}>{children}</group>;
}

export default function HeroCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7], fov: 50 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#05060a"]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#a78bfa" />
      <pointLight position={[-5, -3, -5]} intensity={2.5} color="#22d3ee" />

      <NebulaQuad intensity={0.75} />

      <Suspense fallback={null}>
        <ParallaxGroup>
          <Orb />
          <Particles />
        </ParallaxGroup>
        <Sparkles
          count={60}
          scale={[12, 12, 6]}
          size={2.5}
          speed={0.3}
          color="#c4b5fd"
        />
        {/* In-scene env map (no network fetch) for orb reflections. */}
        <Environment resolution={64}>
          <Lightformer
            intensity={2}
            color="#8b5cf6"
            position={[0, 3, 2]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            intensity={2}
            color="#22d3ee"
            position={[-4, -2, 1]}
            scale={[6, 6, 1]}
          />
          <Lightformer
            intensity={1.5}
            color="#d946ef"
            position={[4, -1, 2]}
            scale={[5, 5, 1]}
          />
        </Environment>
      </Suspense>

      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={1.15}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.2} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  );
}
