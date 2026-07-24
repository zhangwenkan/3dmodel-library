"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";
import { stripes } from "./stripes";

export type IceCreamCartProps = {
  position?: [number, number, number];
  rotationY?: number;
};

/**
 * Jolly ice-cream cart — cream body, teal lid, wheels, handle,
 * striped awning, and a display cone with three scoops.
 */
export function IceCreamCart({
  position = [0, 0, 0],
  rotationY = 0,
}: IceCreamCartProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.85, 0.95),
      toon("#fff9ee"),
    );
    body.position.y = 0.75;
    body.castShadow = true;
    outlined(g, body, 0.03);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.1, 1.0),
      toon("#2fa3b0"),
    );
    lid.position.y = 1.22;
    outlined(g, lid, 0.02);

    for (const sx of [-0.45, 0.45] as const) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.09, 12),
        toon("#b07a48"),
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(sx, 0.26, 0.52);
      outlined(g, wheel, 0.02);
    }

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6),
      toon("#b07a48"),
    );
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.95, 0.9, 0);
    g.add(handle);

    for (const sx of [-0.7, 0.7] as const) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6),
        toon("#e8dcc2"),
      );
      pole.position.set(sx, 1.8, -0.4);
      g.add(pole);
    }

    const awn = stripes(1.7, 0.06, 0.9, "#fff6e4", "#e07a6e", 6, true);
    awn.position.set(0, 2.4, -0.32);
    awn.rotation.x = 0.18;
    g.add(awn);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.55, 9),
      toon("#e8c27a"),
    );
    cone.rotation.x = Math.PI;
    cone.position.set(0.45, 1.55, 0.1);
    outlined(g, cone, 0.02);

    (["#f6b8c4", "#fff2da", "#8ce0cc"] as const).forEach((c, i) => {
      const scoop = new THREE.Mesh(
        new THREE.SphereGeometry(0.2 - i * 0.03, 10, 8),
        toon(c),
      );
      scoop.position.set(0.45, 1.9 + i * 0.26, 0.1);
      outlined(g, scoop, 0.02);
    });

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
