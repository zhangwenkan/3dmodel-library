"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WIND } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";

export type FruitTreeProps = {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
  colorIndex?: number;
  seed?: number;
};

/** Phase from seed for wind sway desync. */
export function fruitTreePhase(seed: number) {
  return ((seed * 9973) % 6283) / 1000;
}

export function FruitTree({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  colorIndex = 0,
  seed = 1,
}: FruitTreeProps) {
  const canopyRef = useRef<THREE.Group>(null);
  const phase = fruitTreePhase(seed);

  const group = useMemo(() => {
    const g = new THREE.Group();
    const s = scale;
    const h = 2.4 * s;
    const trunkMat = new THREE.MeshToonMaterial({
      color: PALETTE.trunk,
      gradientMap: GRADIENTS.g3,
    });
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * s, 0.4 * s, h, 7),
      trunkMat,
    );
    trunk.position.y = h / 2;
    trunk.castShadow = true;
    outlined(g, trunk, 0.05);

    const canopy = new THREE.Group();
    canopy.name = "canopy";
    const ci = colorIndex % PALETTE.autumn.length;
    const fMat = new THREE.MeshToonMaterial({
      color: PALETTE.autumn[ci],
      gradientMap: GRADIENTS.g3,
    });
    const blobs: [number, number, number, number][] = [
      [0, 3.3, 0, 1.5],
      [0.9, 2.8, 0.4, 1.0],
      [-0.8, 2.9, -0.5, 1.0],
      [0.2, 2.7, -0.9, 0.9],
    ];
    let r = seed * 9973;
    const rnd = () => {
      r = (r * 16807) % 2147483647;
      return (r - 1) / 2147483646;
    };
    for (const [bx, by, bz, br] of blobs) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br * s, 0), fMat);
      b.position.set(bx * s, by * s, bz * s);
      b.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      b.castShadow = true;
      outlined(canopy, b, 0.07);
    }
    g.add(canopy);
    canopyRef.current = canopy;
    return g;
  }, [scale, colorIndex, seed]);

  useFrame(({ clock }) => {
    const node =
      canopyRef.current ??
      (group.getObjectByName("canopy") as THREE.Group | undefined);
    if (!node) return;
    const t = clock.elapsedTime;
    const s = Math.sin(t * 1.4 + phase) * 0.045 * WIND.strength;
    node.rotation.z = -s * WIND.x;
    node.rotation.x = s * WIND.y;
  });

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
