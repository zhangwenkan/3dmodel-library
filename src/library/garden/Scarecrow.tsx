"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type ScarecrowProps = {
  position?: [number, number, number];
  rotationY?: number;
};

export function Scarecrow({
  position = [0, 0, 0],
  rotationY = 0,
}: ScarecrowProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const postMat = toon("#8a5f38");
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.07, 1.5, 6),
      postMat,
    );
    pole.position.y = 0.7;
    pole.castShadow = true;
    outlined(g, pole, 0.018);
    const arms = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6),
      postMat,
    );
    arms.rotation.z = Math.PI / 2;
    arms.position.y = 1.06;
    outlined(g, arms, 0.016);
    const shirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.26, 0.5, 8),
      toon("#e07a6e"),
    );
    shirt.position.y = 0.98;
    outlined(g, shirt, 0.02);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 10),
      toon("#f4e2b8"),
    );
    head.position.y = 1.38;
    outlined(g, head, 0.018);
    const bucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.12, 0.16, 10),
      toon("#7a8a99"),
    );
    bucket.position.y = 1.52;
    bucket.rotation.z = 0.12;
    outlined(g, bucket, 0.016);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.035, 10),
      toon("#697887"),
    );
    brim.position.y = 1.45;
    brim.rotation.z = 0.12;
    outlined(g, brim, 0.014);
    return g;
  }, []);

  return (
    <primitive object={group} position={position} rotation={[0, rotationY, 0]} />
  );
}
