"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type LadderProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** Wooden step ladder — two rails + five rungs, toon style. */
export function Ladder({ position = [0, 0, 0], rotationY = 0, scale = 1 }: LadderProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const wood = toon("#b07a48");

    // Two side rails
    for (const sx of [-0.28, 0.28] as const) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8), wood);
      rail.position.set(sx, 1.0, 0);
      rail.castShadow = true;
      outlined(g, rail, 0.008);
    }

    // Five rungs
    for (let i = 0; i < 5; i++) {
      const y = 0.25 + i * 0.38;
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 8), wood);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, y, 0);
      rung.castShadow = true;
      g.add(rung);
    }

    return g;
  }, []);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
