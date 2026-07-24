"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type ParasolProps = {
  position?: [number, number, number];
  /** Pole lean around Z (radians). */
  lean?: number;
  /** Canopy colour. Default coral. */
  color?: string;
};

/**
 * Beach parasol — cream pole, cone canopy + cream trim + gold tip.
 */
export function Parasol({
  position = [0, 0, 0],
  lean = 0,
  color = "#e07a6e",
}: ParasolProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 2.5, 7),
      toon("#e8dcc2"),
    );
    pole.position.y = 1.25;
    pole.rotation.z = lean;
    outlined(g, pole, 0.015);

    const top = new THREE.Group();
    top.position.set(Math.sin(lean) * -2.1, 2.35, 0);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 0.55, 10),
      toon(color),
    );
    cone.castShadow = true;
    outlined(top, cone, 0.03);
    const trim = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 0.3, 10),
      toon("#fff6e4"),
    );
    trim.position.y = 0.2;
    outlined(top, trim, 0.02);
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      toon("#e8b93c"),
    );
    tip.position.y = 0.36;
    top.add(tip);
    g.add(top);
    return g;
  }, [lean, color]);

  return <primitive object={group} position={position} />;
}
