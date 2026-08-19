"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/**
 * Code-generated cartoon CD disc — no external GLB.
 * Disc body + center label + spindle hole + rainbow sheen ring.
 * Style matches the library's toon aesthetic.
 */
const RADIUS = 0.5;
const THICKNESS = 0.02;

export type CDDiscProps = {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
  /** Spinning speed (rad/s). 0 = static. Default 1. */
  spin?: number;
};

export function CDDisc({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  spin = 1,
}: CDDiscProps) {
  const discRef = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const root = new THREE.Group();

    // Main disc body — silver
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIUS, RADIUS, THICKNESS, 48),
      toon("#d8dce0"),
    );
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    outlined(root, disc, 0.008);

    // Center label — warm orange
    const label = new THREE.Mesh(
      new THREE.CircleGeometry(RADIUS * 0.28, 32),
      toon("#e89a3c"),
    );
    label.position.z = THICKNESS / 2 + 0.001;
    outlined(root, label, 0.006);

    // Spindle hole
    const hole = new THREE.Mesh(
      new THREE.CircleGeometry(RADIUS * 0.04, 16),
      toon("#2a2a2a"),
    );
    hole.position.z = THICKNESS / 2 + 0.002;
    root.add(hole);

    // Rainbow sheen ring (iridescent band)
    const sheen = new THREE.Mesh(
      new THREE.RingGeometry(RADIUS * 0.3, RADIUS * 0.85, 64),
      new THREE.MeshBasicMaterial({
        color: "#b0c4de",
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
      }),
    );
    sheen.position.z = THICKNESS / 2 + 0.0005;
    root.add(sheen);

    return root;
  }, []);

  useFrame((_, delta) => {
    if (spin && discRef.current) {
      discRef.current.rotation.z += spin * delta;
    }
  });

  return (
    <group
      ref={discRef}
      position={position}
      scale={scale}
      rotation={[0, rotationY, 0]}
    >
      <primitive object={parts} />
    </group>
  );
}
