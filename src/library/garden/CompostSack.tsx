"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Slumped compost sack, top rolled open (garden.js). */
export function createCompostSackMesh(): THREE.Group {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  const g = new THREE.Group();

  const sack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.34, 9),
    toon("#d9c29a"),
  );
  sack.position.y = 0.17;
  sack.rotation.set(0.1, 0, -0.12);
  sack.scale.x = 1.15;
  sack.castShadow = true;
  outlined(g, sack, 0.014);

  const roll = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.045, 7, 12),
    toon("#c9ae82"),
  );
  roll.position.set(-0.03, 0.35, 0);
  roll.rotation.set(Math.PI / 2 + 0.14, 0, 0.1);
  roll.scale.x = 1.12;
  outlined(g, roll, 0.01);

  const dirt = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 9, 8),
    toon("#5e4226"),
  );
  dirt.position.set(-0.04, 0.34, 0);
  dirt.scale.set(1.2, 0.4, 1.05);
  g.add(dirt);

  return g;
}

export type CompostSackProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

export function CompostSack({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CompostSackProps) {
  const mesh = useMemo(() => createCompostSackMesh(), []);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
