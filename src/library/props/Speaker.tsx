"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type SpeakerProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** Cartoon speaker box with two cone drivers — code-generated, toon style. */
export function Speaker({ position = [0, 0, 0], rotationY = 0, scale = 1 }: SpeakerProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();

    // Cabinet box
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.45), toon("#4a4038"));
    box.position.y = 0.55;
    box.castShadow = true;
    outlined(g, box, 0.012);

    // Front baffle panel (slightly lighter)
    const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.02, 0.02), toon("#5a5048"));
    baffle.position.set(0, 0.55, 0.235);
    g.add(baffle);

    // Two drivers: woofer (bottom, big) + tweeter (top, small)
    for (const [y, r, mr] of [[0.35, 0.2, 0.14], [0.82, 0.1, 0.07]] as const) {
      // Surround ring
      const surround = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 24), toon("#2a2622"));
      surround.position.set(0, y, 0.25);
      g.add(surround);
      // Cone
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.85, 0.04, 24), toon("#1a1816"));
      cone.rotation.x = Math.PI;
      cone.position.set(0, y, 0.252);
      g.add(cone);
      // Dust cap
      const cap = new THREE.Mesh(new THREE.SphereGeometry(mr, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon("#3a3632"));
      cap.position.set(0, y, 0.255);
      g.add(cap);
    }

    return g;
  }, []);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
