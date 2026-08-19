"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type TableProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** Simple four-leg table, toon style. */
export function Table({ position = [0, 0, 0], rotationY = 0, scale = 1 }: TableProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const wood = toon("#9a6a3a");

    // Tabletop
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.7), wood);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;
    outlined(g, top, 0.01);

    // Four legs
    for (const [sx, sz] of [[-0.52, -0.28], [0.52, -0.28], [-0.52, 0.28], [0.52, 0.28]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), wood);
      leg.position.set(sx, 0.36, sz);
      leg.castShadow = true;
      g.add(leg);
    }

    return g;
  }, []);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
