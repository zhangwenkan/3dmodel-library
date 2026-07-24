"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type WateringCanProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

export function createWateringCanMesh(): THREE.Group {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.2, 10),
    toon("#8aa4b0"),
  );
  outlined(g, body, 0.014);
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.035, 0.26, 6),
    toon("#8aa4b0"),
  );
  spout.rotation.z = 0.9;
  spout.position.set(0.16, 0.05, 0);
  outlined(g, spout, 0.01);
  const rose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.035, 0.05, 8),
    toon("#697887"),
  );
  rose.rotation.z = 0.9;
  rose.position.set(0.27, 0.11, 0);
  outlined(g, rose, 0.01);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.018, 6, 12, Math.PI),
    toon("#697887"),
  );
  handle.position.set(-0.1, 0.06, 0);
  handle.rotation.z = -0.5;
  g.add(handle);
  return g;
}

export function WateringCan({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: WateringCanProps) {
  const group = useMemo(() => createWateringCanMesh(), []);
  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
