"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Three-leg stool for the resting watering can (garden.js). */
export function createGardenStoolMesh(): THREE.Group {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  const g = new THREE.Group();
  const seat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.22, 0.07, 10),
    toon("#a06a3c"),
  );
  seat.position.y = 0.34;
  outlined(g, seat, 0.014);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.034, 0.34, 6),
      toon("#8a5f38"),
    );
    leg.position.set(Math.cos(a) * 0.13, 0.17, Math.sin(a) * 0.13);
    leg.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14);
    outlined(g, leg, 0.01);
  }
  return g;
}

export type GardenStoolProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

export function GardenStool({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: GardenStoolProps) {
  const mesh = useMemo(() => createGardenStoolMesh(), []);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
