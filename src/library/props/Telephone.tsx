"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type TelephoneProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/** Retro rotary telephone — base + dial + handset, toon style. */
export function Telephone({ position = [0, 0, 0], rotationY = 0, scale = 1 }: TelephoneProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const body = toon("#3a3a42");
    const accent = toon("#2a2a30");

    // Base body
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.35), body);
    base.position.y = 0.06;
    base.castShadow = true;
    outlined(g, base, 0.008);

    // Dial face (recessed circle on top)
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24), accent);
    dial.position.y = 0.13;
    g.add(dial);

    // Dial finger holes (10 small circles)
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8),
        toon("#1a1a1e"),
      );
      hole.position.set(Math.cos(angle) * 0.08, 0.14, Math.sin(angle) * 0.08);
      g.add(hole);
    }

    // Handset cradle risers
    for (const sz of [-0.13, 0.13] as const) {
      const riser = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), accent);
      riser.position.set(0, 0.14, sz);
      g.add(riser);
    }

    // Handset — curved bar resting on cradle
    const handset = new THREE.Group();
    const earpiece = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), body);
    earpiece.scale.set(1, 1.4, 1);
    const mouthpiece = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), body);
    mouthpiece.scale.set(1, 1.4, 1);
    mouthpiece.position.z = 0.28;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 10), body);
    bar.rotation.x = Math.PI / 2;
    bar.position.z = 0.14;
    handset.add(earpiece, bar, mouthpiece);
    handset.position.set(0, 0.2, 0);
    outlined(g, earpiece, 0.005);
    outlined(g, mouthpiece, 0.005);

    g.add(handset);

    return g;
  }, []);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
