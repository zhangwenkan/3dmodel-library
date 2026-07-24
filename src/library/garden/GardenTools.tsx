"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

const toon = (c: string) =>
  new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

/** Hoe: shaft lean + blade (garden.js). */
export function createHoeMesh(): THREE.Group {
  const hoe = new THREE.Group();
  const hShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 1.1, 6),
    toon("#c9a97a"),
  );
  hShaft.position.set(0, 0.55, 0.02);
  hShaft.rotation.x = -0.3;
  outlined(hoe, hShaft, 0.01);
  const hBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.05, 0.09),
    toon("#7a8a99"),
  );
  hBlade.position.set(0, 0.045, 0.22);
  hBlade.rotation.x = 0.5;
  outlined(hoe, hBlade, 0.01);
  return hoe;
}

/** Rake: shaft + head + 5 teeth. */
export function createRakeMesh(): THREE.Group {
  const rake = new THREE.Group();
  const rShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 1.05, 6),
    toon("#c9a97a"),
  );
  rShaft.position.set(0, 0.53, 0.02);
  rShaft.rotation.x = -0.28;
  outlined(rake, rShaft, 0.01);
  const rHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.045, 0.05),
    toon("#8a5f38"),
  );
  rHead.position.set(0, 0.06, 0.2);
  outlined(rake, rHead, 0.01);
  for (let i = 0; i < 5; i++) {
    const tooth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.08, 5),
      toon("#697887"),
    );
    tooth.position.set(-0.12 + i * 0.06, 0.025, 0.23);
    tooth.rotation.x = 0.5;
    rake.add(tooth);
  }
  return rake;
}

/** Two posts + crossbar (local span along X). */
export function createToolRackMesh(span = 1.3): THREE.Group {
  const g = new THREE.Group();
  const half = span / 2;
  for (const sx of [-half, half]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.05, 0.92, 6),
      toon("#8a5f38"),
    );
    post.position.set(sx, 0.44, 0);
    outlined(g, post, 0.012);
  }
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(span + 0.1, 0.075, 0.055),
    toon("#a06a3c"),
  );
  bar.position.set(0, 0.74, 0);
  outlined(g, bar, 0.012);
  return g;
}

/** Rack with hoe + rake leaning (presentation composite). */
export function createToolRackWithToolsMesh(): THREE.Group {
  const g = new THREE.Group();
  g.add(createToolRackMesh(1.3));
  const hoe = createHoeMesh();
  hoe.position.set(-0.35, 0, 0.12);
  hoe.rotation.y = 0.12;
  g.add(hoe);
  const rake = createRakeMesh();
  rake.position.set(0.25, 0, 0.1);
  rake.rotation.y = -0.1;
  g.add(rake);
  return g;
}

export type GardenToolProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

export function Hoe({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: GardenToolProps) {
  const mesh = useMemo(() => createHoeMesh(), []);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}

export function Rake({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: GardenToolProps) {
  const mesh = useMemo(() => createRakeMesh(), []);
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}

export function ToolRack({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  withTools = true,
}: GardenToolProps & { withTools?: boolean }) {
  const mesh = useMemo(
    () => (withTools ? createToolRackWithToolsMesh() : createToolRackMesh()),
    [withTools],
  );
  return (
    <primitive
      object={mesh}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
