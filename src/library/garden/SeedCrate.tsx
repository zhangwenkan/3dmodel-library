"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type SeedCrateProps = {
  position?: [number, number, number];
  rotationY?: number;
};

export function SeedCrate({
  position = [0, 0, 0],
  rotationY = 0,
}: SeedCrateProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.55), toon("#a06a3c"));
    box.position.y = 0.25;
    box.castShadow = true;
    outlined(g, box, 0.02);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.61), toon("#8a5f38"));
    rim.position.y = 0.48;
    outlined(g, rim, 0.016);
    for (const [ox, oz, tilt] of [
      [-0.12, 0.05, -0.2],
      [0.1, -0.06, 0.25],
    ] as const) {
      const packet = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.24, 0.04),
        toon("#e8d9b8"),
      );
      packet.position.set(ox, 0.6, oz);
      packet.rotation.set(-0.3, tilt, tilt);
      outlined(g, packet, 0.012);
    }
    return g;
  }, []);

  return (
    <primitive object={group} position={position} rotation={[0, rotationY, 0]} />
  );
}
