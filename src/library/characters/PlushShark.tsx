"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type PlushSharkProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Soft breathe / nap scale pulse. Default true. */
  idle?: boolean;
};

/**
 * Soft-toy shark guest — fat body, white belly, button eyes,
 * pectoral fins up, crescent tail. Built to nap belly-up on a lounger.
 */
export function PlushShark({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  idle = true,
}: PlushSharkProps) {
  const plushRef = useRef<THREE.Group>(null);

  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const plush = new THREE.Group();
    plushRef.current = plush;

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.26, 0.5, 6, 12),
      toon("#7fa6c9"),
    );
    body.rotation.z = Math.PI / 2;
    body.scale.set(1, 1.02, 0.95);
    body.castShadow = true;
    outlined(plush, body, 0.022);

    const belly = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.205, 0.44, 6, 12),
      toon("#f4f8fb"),
    );
    belly.rotation.z = Math.PI / 2;
    belly.position.y = 0.1;
    belly.scale.set(1, 0.88, 1.0);
    plush.add(belly);

    const snout = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 12, 10),
      toon("#7fa6c9"),
    );
    snout.position.set(0.42, 0.06, 0);
    snout.scale.set(1.05, 0.85, 0.92);
    outlined(plush, snout, 0.018);

    for (const s of [-1, 1] as const) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        toon("#2c2620"),
      );
      eye.position.set(0.5, 0.14, s * 0.13);
      plush.add(eye);
    }

    for (const s of [-1, 1] as const) {
      const fin = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.36, 4),
        toon("#6d94ba"),
      );
      fin.scale.z = 0.4;
      fin.rotation.set(s * 0.4, Math.PI / 4, 0.35);
      fin.position.set(0.16, 0.2, s * 0.18);
      outlined(plush, fin, 0.012);
    }

    const tailA = new THREE.Mesh(
      new THREE.ConeGeometry(0.105, 0.34, 4),
      toon("#6d94ba"),
    );
    tailA.scale.z = 0.35;
    tailA.rotation.set(0, Math.PI / 4, -2.05);
    tailA.position.set(-0.5, 0.07, 0);
    outlined(plush, tailA, 0.012);

    const tailB = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.22, 4),
      toon("#6d94ba"),
    );
    tailB.scale.z = 0.35;
    tailB.rotation.set(0, Math.PI / 4, 2.6);
    tailB.position.set(-0.46, -0.04, 0);
    outlined(plush, tailB, 0.012);

    return plush;
  }, []);

  useFrame(({ clock }) => {
    if (!idle) return;
    const plush = plushRef.current;
    if (!plush) return;
    const br = 1 + Math.sin(clock.elapsedTime * 1.1) * 0.03;
    plush.scale.set(br * scale, (1 / Math.sqrt(br)) * scale, br * scale);
  });

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}
