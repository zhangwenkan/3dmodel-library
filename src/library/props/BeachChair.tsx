"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";
import { stripes } from "./stripes";

export type BeachChairProps = {
  position?: [number, number, number];
  rotationY?: number;
  /** Seat/back stripe pair. Default cream / coral. */
  colors?: [string, string];
};

/**
 * Striped beach lounger — wood rails/legs + fabric seat and reclined back.
 */
export function BeachChair({
  position = [0, 0, 0],
  rotationY = 0,
  colors = ["#fff6e4", "#e07a6e"],
}: BeachChairProps) {
  const [stripeA, stripeB] = colors;
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const wood = toon("#b07a48");
    for (const sx of [-1, 1] as const) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 1.7),
        wood,
      );
      rail.position.set(sx * 0.42, 0.34, 0);
      rail.castShadow = true;
      outlined(g, rail, 0.015);
      for (const sz of [-0.7, 0.65] as const) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.05, 0.34, 6),
          wood,
        );
        leg.position.set(sx * 0.42, 0.17, sz);
        g.add(leg);
      }
    }
    const seat = stripes(0.86, 0.06, 1.1, stripeA, stripeB, 5);
    seat.position.set(0, 0.38, 0.25);
    g.add(seat);
    const back = stripes(0.86, 0.06, 0.85, stripeA, stripeB, 5);
    back.position.set(0, 0.62, -0.62);
    back.rotation.x = -1.05;
    g.add(back);
    return g;
  }, [stripeA, stripeB]);

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
