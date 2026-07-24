"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Rounded post + cap (garden.js fence). */
export function createFencePostMesh(): THREE.Group {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.09, 0.85, 7),
    toon("#8a5f38"),
  );
  post.position.y = 0.4;
  outlined(g, post, 0.02);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 7), toon("#a06a3c"));
  cap.position.y = 0.84;
  outlined(g, cap, 0.016);
  return g;
}

/** Two horizontal rails spanning local +Z length. */
export function createFenceRailPair(length = 1.8): THREE.Group {
  const mat = new THREE.MeshToonMaterial({
    color: "#a06a3c",
    gradientMap: GRADIENTS.g3,
  });
  const g = new THREE.Group();
  for (const h of [0.3, 0.58]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.1, length + 0.15),
      mat,
    );
    rail.position.y = h;
    outlined(g, rail, 0.016);
  }
  return g;
}

/**
 * Straight fence run: posts at ends (+ optional mid) with double rails.
 * Local space: extends along +Z from origin.
 */
export function createFenceRunMesh(length = 3.6, postStep = 1.8): THREE.Group {
  const g = new THREE.Group();
  const n = Math.max(2, Math.round(length / postStep) + 1);
  const posts: number[] = [];
  for (let i = 0; i < n; i++) posts.push((i / (n - 1)) * length);

  for (const z of posts) {
    const p = createFencePostMesh();
    p.position.z = z;
    g.add(p);
  }
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    const du = b - a;
    const rails = createFenceRailPair(du);
    rails.position.z = (a + b) / 2;
    g.add(rails);
  }
  return g;
}

export type GardenFenceProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Run length along local +Z. */
  length?: number;
};

export function GardenFence({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  length = 3.6,
}: GardenFenceProps) {
  const mesh = useMemo(() => createFenceRunMesh(length), [length]);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
