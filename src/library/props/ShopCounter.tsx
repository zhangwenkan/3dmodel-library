"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";
import { stripes } from "./stripes";

export type ShopCounterProps = {
  position?: [number, number, number];
  rotationY?: number;
  /** When true, wares are shown and the shutter is hidden. Default true. */
  open?: boolean;
};

/**
 * Finn's shack counter — wood counter, posts, striped awning,
 * optional coconut/bowl wares and closed-season canvas shutter.
 */
export function ShopCounter({
  position = [0, 0, 0],
  rotationY = 0,
  open = true,
}: ShopCounterProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const wood = toon("#c9a26a");
    const woodDk = toon("#8a5f38");

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.85, 0.8),
      wood,
    );
    counter.position.y = 0.425;
    counter.castShadow = true;
    outlined(g, counter, 0.035);

    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.62, 0.05),
      toon("#f0e3c8"),
    );
    apron.position.set(0, 0.46, 0.42);
    outlined(g, apron, 0.02);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.1, 0.95),
      woodDk,
    );
    top.position.y = 0.95;
    outlined(g, top, 0.02);

    for (const sx of [-1.2, 1.2] as const) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 2.5, 7),
        woodDk,
      );
      post.position.set(sx, 1.25, -0.3);
      post.castShadow = true;
      outlined(g, post, 0.02);
    }

    const awn = stripes(3.0, 0.07, 1.5, "#fff6e4", "#2fa3b0", 7, true);
    awn.position.set(0, 2.6, -0.05);
    awn.rotation.x = 0.22;
    g.add(awn);

    // wares on the counter
    const waresG = new THREE.Group();
    waresG.visible = open;
    g.add(waresG);
    const nut = toon("#7a5a34");
    for (const [dx, dz, dy] of [
      [-0.8, 0.1, 0],
      [-0.55, -0.12, 0],
      [-0.68, 0, 0.22],
    ] as const) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), nut);
      n.scale.y = 1.12;
      n.position.set(dx, 1.16 + dy, dz);
      outlined(waresG, n, 0.015);
    }
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.15, 0.14, 10),
      toon("#e8dcc2"),
    );
    bowl.position.set(0.75, 1.07, 0.05);
    outlined(waresG, bowl, 0.015);

    // shutter (closed-season blind)
    const shutter = new THREE.Group();
    shutter.visible = !open;
    const blind = stripes(2.46, 1.26, 0.045, "#fff6e4", "#2fa3b0", 6);
    blind.position.set(0, 1.58, -0.18);
    shutter.add(blind);
    const roller = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 2.56, 8),
      wood,
    );
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, 2.24, -0.18);
    outlined(shutter, roller, 0.018);
    const hem = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.06, 0.07),
      toon("#e8dcc2"),
    );
    hem.position.set(0, 0.96, -0.18);
    outlined(shutter, hem, 0.014);
    g.add(shutter);

    // crates round the side
    for (const [dx, dz, s] of [
      [1.5, 0.5, 0.5],
      [1.62, -0.25, 0.42],
    ] as const) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), wood);
      c.position.set(dx, s / 2, dz);
      c.rotation.y = 0.4;
      outlined(g, c, 0.02);
    }

    return g;
  }, [open]);

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
