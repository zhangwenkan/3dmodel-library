"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type GardenLanternProps = {
  position?: [number, number, number];
  lit?: boolean;
};

export function GardenLantern({
  position = [0, 0, 0],
  lit = true,
}: GardenLanternProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 1.15, 7),
      toon("#6f4a2a"),
    );
    post.position.y = 0.55;
    post.castShadow = true;
    outlined(g, post, 0.016);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.2, 0.17),
      new THREE.MeshBasicMaterial({ color: lit ? "#e8cf9a" : "#6a5a40" }),
    );
    glass.position.y = 1.24;
    outlined(g, glass, 0.014);
    const dark = toon("#4a3a2a");
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.23), dark);
    base.position.y = 1.12;
    outlined(g, base, 0.012);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 4), dark);
    roof.position.y = 1.42;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    outlined(g, roof, 0.014);
    if (lit) {
      const light = new THREE.PointLight(0xffbb6e, 1.4, 13, 2);
      light.position.y = 1.3;
      g.add(light);
    }
    return g;
  }, [lit]);

  return <primitive object={group} position={position} />;
}
