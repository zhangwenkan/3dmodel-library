"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WIND } from "../core/palette";
import { GRADIENTS, toonMat } from "../core/toon";

/** Seeded-ish hash for stable layout without mulberry dependency per call. */
function hash(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Tall seed-head clump (gather.js meadow pickables).
 * Optional night motes — glow when `night` is true and scale is ready.
 */
export function createTallGrassClumpMesh(seed = 1): THREE.Group {
  const g = new THREE.Group();
  const bladeGeo = new THREE.PlaneGeometry(0.1, 0.85);
  bladeGeo.translate(0, 0.42, 0);
  const headGeo = new THREE.SphereGeometry(0.055, 8, 7);

  const green = new THREE.Color(PALETTE.grass);
  const gold = new THREE.Color(PALETTE.grassDry);
  const tint = new THREE.Color().copy(green).lerp(gold, 0.15 + hash(seed, 1) * 0.35);
  const mat = new THREE.MeshToonMaterial({
    color: tint,
    gradientMap: GRADIENTS.g3,
    side: THREE.DoubleSide,
  });
  const headMat = toonMat("#e8d9a0");

  for (let b = 0; b < 6; b++) {
    const blade = new THREE.Mesh(bladeGeo, mat);
    blade.rotation.y = hash(seed, b + 2) * Math.PI;
    blade.rotation.z = (hash(seed, b + 8) - 0.5) * 0.4;
    blade.position.set(
      (hash(seed, b + 14) - 0.5) * 0.3,
      0,
      (hash(seed, b + 20) - 0.5) * 0.3,
    );
    const s = 0.85 + hash(seed, b + 26) * 0.4;
    blade.scale.set(s, s, s);
    g.add(blade);
    if (b % 2 === 0) {
      const head = new THREE.Mesh(headGeo, headMat);
      head.scale.set(0.8, 1.5, 0.8);
      head.position.set(
        blade.position.x + Math.sin(blade.rotation.z) * -0.85 * s,
        0.86 * s,
        blade.position.z,
      );
      g.add(head);
    }
  }
  return g;
}

export type TallGrassClumpProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  seed?: number;
  /** Show moonbell motes (night). */
  night?: boolean;
  sway?: boolean;
};

export function TallGrassClump({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  seed = 1,
  night = false,
  sway = true,
}: TallGrassClumpProps) {
  const root = useRef<THREE.Group>(null);
  const clump = useMemo(() => createTallGrassClumpMesh(seed), [seed]);
  const phase = useRef(hash(seed, 99) * 6.28);
  const moteMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        color: 0xeef4ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );
  const moteA = useMemo(() => {
    const s = new THREE.Sprite(moteMat);
    s.scale.setScalar(0.09);
    s.position.set(0.14, 0.55, 0.05);
    return s;
  }, [moteMat]);
  const moteB = useMemo(() => {
    const s = new THREE.Sprite(moteMat);
    s.scale.setScalar(0.09);
    s.position.set(-0.18, 0.72, 0.05);
    return s;
  }, [moteMat]);

  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const t = clock.elapsedTime;
    if (sway) {
      g.rotation.z = Math.sin(t * 1.5 + phase.current) * 0.05 * WIND.strength;
    }
    moteMat.opacity =
      night && scale > 0.85
        ? 0.4 + Math.sin(t * 2.2 + phase.current) * 0.22
        : 0;
  });

  return (
    <group
      ref={root}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    >
      <primitive object={clump} />
      <primitive object={moteA} />
      <primitive object={moteB} />
    </group>
  );
}
