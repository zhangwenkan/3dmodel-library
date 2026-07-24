"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type FriendlyFinProps = {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
};

/**
 * Static friendly shark fin deco — cone silhouette for cove dressing.
 * (Circling motion lives in the combined Resort pack, not here.)
 */
export function FriendlyFin({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
}: FriendlyFinProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(0.34, 0.62, 4),
      toon("#5a7fc2"),
    );
    m.scale.z = 0.3;
    m.position.y = 0.18;
    m.rotation.y = Math.PI / 4;
    m.castShadow = true;
    outlined(g, m, 0.02);
    return g;
  }, []);

  return (
    <primitive
      object={group}
      position={position}
      scale={scale}
      rotation={[0, rotationY, 0]}
    />
  );
}
