"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";

export type RockProps = {
  position?: [number, number, number];
  scale?: number;
  seed?: number;
};

export function Rock({
  position = [0, 0, 0],
  scale = 1,
  seed = 1,
}: RockProps) {
  const group = useMemo(() => {
    const g = new THREE.Group();
    let r = seed * 48271;
    const rnd = () => {
      r = (r * 16807) % 2147483647;
      return (r - 1) / 2147483646;
    };
    const s = scale;
    const mat = new THREE.MeshToonMaterial({
      color: PALETTE.rock,
      gradientMap: GRADIENTS.g3,
    });
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat);
    mesh.position.y = s * 0.5;
    mesh.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    mesh.scale.y = 0.7 + rnd() * 0.3;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    outlined(g, mesh, 0.05);
    return g;
  }, [scale, seed]);

  return <primitive object={group} position={position} />;
}
