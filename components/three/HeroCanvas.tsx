"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  PointMaterial,
  Points,
  RoundedBox,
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
        color="#fcd9a8"
        size={0.022}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

/**
 * A floating calendar grid — most tiles read as empty days; a shifting subset
 * lights up as "assigned WFH days", a small visual metaphor for the fair
 * shuffle the app performs. Tiles ripple in a gentle wave.
 */
const GRID_COLS = 5;
const GRID_ROWS = 4;
const GRID_SPACING = 1.05;

// Reused color targets (never mutated — only read by lerpColors below).
const TILE_BASE = new THREE.Color("#1b1410");
const TILE_BASE_EMISSIVE = new THREE.Color("#3a2913");
const HOME_AMBER = new THREE.Color("#f59e0b");
const HOME_TEAL = new THREE.Color("#2dd4bf");

function CalendarGrid() {
  const meshes = useRef<THREE.Mesh[]>([]);
  const tiles = useMemo(() => {
    const arr: {
      i: number;
      row: number;
      col: number;
      pos: [number, number, number];
      home: THREE.Color;
    }[] = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const i = row * GRID_COLS + col;
        arr.push({
          i,
          row,
          col,
          pos: [
            (col - (GRID_COLS - 1) / 2) * GRID_SPACING,
            ((GRID_ROWS - 1) / 2 - row) * GRID_SPACING,
            0,
          ],
          home: i % 2 === 0 ? HOME_AMBER : HOME_TEAL,
        });
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    for (let k = 0; k < tiles.length; k++) {
      const m = meshes.current[k];
      if (!m) continue;
      const { row, col, i, home } = tiles[k];
      // Gentle ripple across the grid.
      m.position.z = Math.sin(t * 1.1 + col * 0.6 + row * 0.4) * 0.16;
      m.rotation.x = Math.sin(t * 0.8 + row * 0.5) * 0.06;
      m.rotation.y = Math.cos(t * 0.7 + col * 0.5) * 0.06;
      // Shifting "assigned" highlight so glowing days drift around the grid.
      const wave = Math.sin(t * 0.6 + i * 1.7);
      const on = THREE.MathUtils.smoothstep(wave, 0.2, 0.75);
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.lerpColors(TILE_BASE, home, on);
      mat.emissive.lerpColors(TILE_BASE_EMISSIVE, home, on);
      mat.emissiveIntensity = THREE.MathUtils.lerp(0.2, 2.4, on);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.1}>
      <group scale={1.5} rotation={[-0.32, 0.52, 0]}>
        {tiles.map((tile, k) => (
          <RoundedBox
            key={tile.i}
            ref={(el: THREE.Mesh | null) => {
              if (el) meshes.current[k] = el;
            }}
            args={[0.9, 0.9, 0.18]}
            radius={0.08}
            smoothness={4}
            position={tile.pos}
          >
            <meshStandardMaterial
              color={TILE_BASE}
              emissive={TILE_BASE_EMISSIVE}
              emissiveIntensity={0.2}
              roughness={0.35}
              metalness={0.35}
            />
          </RoundedBox>
        ))}
      </group>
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
      <color attach="background" args={["#0a0807"]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#f59e0b" />
      <pointLight position={[-5, -3, -5]} intensity={2.5} color="#2dd4bf" />

      <NebulaQuad intensity={0.75} />

      <Suspense fallback={null}>
        <ParallaxGroup>
          <CalendarGrid />
          <Particles />
        </ParallaxGroup>
        <Sparkles
          count={60}
          scale={[12, 12, 6]}
          size={2.5}
          speed={0.3}
          color="#fcd9a8"
        />
        {/* In-scene env map (no network fetch) for orb reflections. */}
        <Environment resolution={64}>
          <Lightformer
            intensity={2}
            color="#2dd4bf"
            position={[0, 3, 2]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            intensity={2}
            color="#f59e0b"
            position={[-4, -2, 1]}
            scale={[6, 6, 1]}
          />
          <Lightformer
            intensity={1.5}
            color="#fb7185"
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
