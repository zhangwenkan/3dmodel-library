"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type CigarProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** Cartoon cigar with tan wrapper and lit ember tip, toon style. */
export function Cigar({ position = [0, 0, 0], rotationY = 0, scale = 1 }: CigarProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();

    // Body — tapered cylinder
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 0.4, 12),
      toon("#7a5a3a"),
    );
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    outlined(g, body, 0.006);

    // Ember tip (lit end)
    const ember = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 0.04, 12),
      toon("#e04a1a"),
    );
    ember.rotation.z = Math.PI / 2;
    ember.position.x = 0.22;
    g.add(ember);

    // Ash cap
    const ash = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 6),
      toon("#c8b8a0"),
    );
    ash.position.x = 0.24;
    g.add(ash);

    // Band label
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.027, 0.027, 0.05, 12),
      toon("#d4a030"),
    );
    band.rotation.z = Math.PI / 2;
    band.position.x = -0.12;
    g.add(band);

    return g;
  }, []);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
