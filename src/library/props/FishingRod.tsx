"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/**
 * Fishing rod visual — stick, grip, red nub.
 */
export function createFishingRodMesh(): THREE.Group {
  const rod = new THREE.Group();
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

  // stick extends along +z of the rod group
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.03, 1.5, 6),
    toon("#8a5f38"),
  );
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.62;
  outlined(rod, stick, 0.015);

  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.037, 0.042, 0.3, 8),
    toon("#c9a97a"),
  );
  grip.rotation.x = Math.PI / 2;
  grip.position.z = 0.02;
  outlined(rod, grip, 0.015);

  const nub = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), toon("#e0563e"));
  nub.position.z = -0.13;
  outlined(rod, nub, 0.015);

  return rod;
}

export type FishingRodProps = {
  position?: [number, number, number];
  /** Euler XYZ in radians, or just Y via rotationY. */
  rotation?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** R3F fishing rod (visual only). */
export function FishingRod({
  position = [0, 0, 0],
  rotation,
  rotationY = 0,
  scale = 1,
}: FishingRodProps) {
  const group = useMemo(() => createFishingRodMesh(), []);
  const rot: [number, number, number] = rotation ?? [0, rotationY, 0];
  return <primitive object={group} position={position} rotation={rot} scale={scale} />;
}
