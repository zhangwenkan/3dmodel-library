"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";

export type DockProps = {
  position?: [number, number, number];
  planks?: number;
  heading?: number;
};

export function Dock({
  position = [0, 0, 0],
  planks = 5,
  heading = 0,
}: DockProps) {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const plankMat = new THREE.MeshToonMaterial({
      color: PALETTE.plank,
      gradientMap: GRADIENTS.g3,
    });
    const postMat = new THREE.MeshToonMaterial({
      color: PALETTE.post,
      gradientMap: GRADIENTS.g3,
    });
    const dir = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < planks; i++) {
      const p = dir.clone().multiplyScalar(i * 2.0);
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.25, 1.9),
        plankMat,
      );
      plank.position.set(p.x, 0.4, p.z);
      plank.castShadow = true;
      plank.receiveShadow = true;
      outlined(g, plank, 0.03);
      if (i % 2 === 0) {
        for (const sx of [-1, 1]) {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.12, 2.4, 5),
            postMat,
          );
          post.position.set(p.x + sx * 1.0, -0.5, p.z);
          outlined(g, post, 0.03);
        }
      }
    }
    return g;
  }, [planks]);

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, heading, 0]}
    />
  );
}
