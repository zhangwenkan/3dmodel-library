"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type WelcomeSignProps = {
  position?: [number, number, number];
  rotationY?: number;
};

/**
 * Resort welcome sign — wood post + board + small fin topper.
 */
export function WelcomeSign({
  position = [0, 0, 0],
  rotationY = 0,
}: WelcomeSignProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.075, 1.5, 7),
      toon("#8a5f38"),
    );
    post.position.y = 0.75;
    post.castShadow = true;
    outlined(g, post, 0.02);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.55, 0.08),
      toon("#c9a26a"),
    );
    board.position.y = 1.45;
    board.rotation.z = 0.03;
    board.castShadow = true;
    outlined(g, board, 0.025);

    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.36, 4),
      toon("#5a7fc2"),
    );
    fin.scale.z = 0.35;
    fin.rotation.y = Math.PI / 4;
    fin.position.y = 1.9;
    outlined(g, fin, 0.015);

    return g;
  }, []);

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
