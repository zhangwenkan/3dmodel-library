"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Cream base + warm-red cap + stem — fishing.js bobber. */
export function createBobberMesh(): THREE.Group {
  const bobber = new THREE.Group();
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

  const base = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon("#fff6e4"));
  outlined(bobber, base, 0.02);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
    toon("#e0563e"),
  );
  cap.position.y = 0.004;
  outlined(bobber, cap, 0.02);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6),
    toon("#3a2417"),
  );
  stem.position.y = 0.14;
  bobber.add(stem);

  return bobber;
}

export type BobberProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Soft rock + vertical dip impulse (presentation only). */
  anim?: boolean;
  /** Extra Y offset for dip demos (nibble ≈ -0.12, bite ≈ -0.26). */
  dip?: number;
};

export function Bobber({
  position = [0, 0, 0],
  rotation,
  scale = 1,
  anim = false,
  dip = 0,
}: BobberProps) {
  const ref = useRef<THREE.Group>(null);
  const group = useMemo(() => createBobberMesh(), []);
  const dipRef = useRef(dip);
  dipRef.current = dip;
  const baseY = position[1];

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !anim) return;
    const t = clock.elapsedTime;
    const d = dipRef.current;
    g.position.y = baseY + d + Math.sin(t * 2.1) * 0.012;
    g.rotation.z = Math.sin(t * 2.1) * 0.08 + d * 1.2;
  });

  const rot: [number, number, number] = rotation ?? [0, 0, 0];
  return (
    <group ref={ref} position={position} rotation={rot} scale={scale}>
      <primitive object={group} />
    </group>
  );
}
