"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WIND } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";

export type PalmTreeProps = {
  position?: [number, number, number];
  scale?: number;
  /** Lean direction yaw (radians). */
  leanYaw?: number;
  seed?: number;
  showCoconuts?: boolean;
};

/** Phase from seed for wind sway desync. */
export function palmTreePhase(seed: number) {
  return ((seed * 7919) % 6283) / 1000;
}

export function PalmTree({
  position = [0, 0, 0],
  scale = 1,
  leanYaw = 0,
  seed = 1,
  showCoconuts = true,
}: PalmTreeProps) {
  const crownRef = useRef<THREE.Group>(null);
  const phase = palmTreePhase(seed);

  const group = useMemo(() => {
    const g = new THREE.Group();
    const s = scale;
    const lean = 0.16;
    const palmBark = new THREE.MeshToonMaterial({
      color: PALETTE.palmBark,
      gradientMap: GRADIENTS.g3,
    });
    const frondMats = PALETTE.fronds.map(
      (c) =>
        new THREE.MeshToonMaterial({
          color: c,
          gradientMap: GRADIENTS.g3,
        }),
    );
    const cocoMat = new THREE.MeshToonMaterial({
      color: PALETTE.coconut,
      gradientMap: GRADIENTS.g3,
    });

    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15 * s, 0.19 * s, 0.9 * s, 7),
        palmBark,
      );
      seg.position.set(i * lean * s, (0.4 + i * 0.8) * s, 0);
      seg.rotation.z = -lean;
      seg.castShadow = true;
      outlined(g, seg, 0.03);
    }

    const crown = new THREE.Group();
    crown.name = "crown";
    crown.position.set(4 * lean * s, 4.1 * s, 0);
    let r = seed * 7919;
    const rnd = () => {
      r = (r * 16807) % 2147483647;
      return (r - 1) / 2147483646;
    };
    for (let i = 0; i < 8; i++) {
      const frond = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 6, 4),
        frondMats[i % frondMats.length],
      );
      const inner = i >= 6;
      frond.scale.set(
        (inner ? 1.1 : 1.8) * s,
        0.25 * s,
        (inner ? 0.45 : 0.55) * s,
      );
      const a = (i / 6) * Math.PI * 2 + rnd() * 0.4;
      frond.position.set(
        Math.cos(a) * (inner ? 0.55 : 1.15) * s,
        (i % 2) * 0.08 * s + (inner ? 0.16 : 0) * s,
        Math.sin(a) * (inner ? 0.55 : 1.15) * s,
      );
      frond.rotation.y = -a;
      frond.rotation.z = inner ? 0.55 : 0.35;
      frond.castShadow = true;
      outlined(crown, frond, 0.04);
    }

    if (showCoconuts) {
      for (const ca of [0.6, 2.7, 4.6]) {
        const node = new THREE.Group();
        node.position.set(
          Math.cos(ca) * 0.24 * s,
          -0.14 * s,
          Math.sin(ca) * 0.24 * s,
        );
        const nut = new THREE.Mesh(
          new THREE.SphereGeometry(0.14 * s, 10, 8),
          cocoMat,
        );
        nut.scale.y = 1.15;
        nut.castShadow = true;
        outlined(node, nut, 0.018);
        crown.add(node);
      }
    }

    g.add(crown);
    crownRef.current = crown;
    return g;
  }, [scale, seed, showCoconuts]);

  useFrame(({ clock }) => {
    const node =
      crownRef.current ??
      (group.getObjectByName("crown") as THREE.Group | undefined);
    if (!node) return;
    const t = clock.elapsedTime;
    const s = Math.sin(t * 1.4 + phase) * 0.045 * WIND.strength;
    node.rotation.z = -s * WIND.x;
    node.rotation.x = s * WIND.y;
  });

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, leanYaw, 0]}
    />
  );
}
