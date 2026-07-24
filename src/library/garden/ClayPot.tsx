"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Clay pot body + rim (garden.js). */
export function createClayPotMesh(s = 1): THREE.Group {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115 * s, 0.08 * s, 0.17 * s, 10),
    toon("#c0714a"),
  );
  body.position.y = 0.085 * s;
  outlined(g, body, 0.012);
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.128 * s, 0.12 * s, 0.05 * s, 10),
    toon("#a85a38"),
  );
  rim.position.y = 0.165 * s;
  outlined(g, rim, 0.01);
  return g;
}

export type ClayPotProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Uniform size multiplier on pot geometry. */
  size?: number;
};

export function ClayPot({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  size = 1,
}: ClayPotProps) {
  const mesh = useMemo(() => createClayPotMesh(size), [size]);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}

/** Two upright + one rolled pot cluster for previews. */
export function ClayPotCluster({
  position = [0, 0, 0] as [number, number, number],
}: {
  position?: [number, number, number];
}) {
  return (
    <group position={position}>
      <ClayPot position={[0, 0, 0]} size={1} />
      <ClayPot position={[0.22, 0, 0.18]} size={0.78} />
      <ClayPot
        position={[-0.05, 0.1, 0.28]}
        size={0.9}
        rotation={[0, 1.2, Math.PI / 2 - 0.12]}
      />
    </group>
  );
}
