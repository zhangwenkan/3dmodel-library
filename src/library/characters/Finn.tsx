"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

const C = {
  skin: "#3f61a8",
  tee: "#f2f6f8",
  shorts: "#2fa3b0",
  hair: "#f4f7f2",
  fin: "#35558f",
} as const;

export type FinnProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Idle bob / sway animation. Default true. */
  idle?: boolean;
};

/**
 * Finn the shark-boy — chibi blue skin, white curly hair, dorsal fins,
 * teal shorts, sandals. Optional gentle host sway.
 */
export function Finn({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  idle = true,
}: FinnProps) {
  const rigRef = useRef<THREE.Group>(null);

  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);
    rigRef.current = rig;

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.5, 12),
      toon(C.tee),
    );
    torso.position.y = 0.76;
    torso.castShadow = true;
    outlined(rig, torso, 0.03);

    const shorts = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.37, 0.22, 12),
      toon(C.shorts),
    );
    shorts.position.y = 0.52;
    outlined(rig, shorts, 0.025);

    const headG = new THREE.Group();
    headG.position.y = 1.0;
    rig.add(headG);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 18, 16),
      toon(C.skin),
    );
    head.position.y = 0.3;
    head.castShadow = true;
    outlined(headG, head, 0.028);

    // curly white mop
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 18, 16),
      toon(C.hair),
    );
    crown.position.set(0, 0.46, -0.08);
    crown.scale.set(1, 0.92, 1);
    outlined(headG, crown, 0.03);

    const nape = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 16, 14),
      toon(C.hair),
    );
    nape.position.set(0, 0.18, -0.2);
    nape.scale.set(1.12, 0.95, 0.78);
    outlined(headG, nape, 0.026);

    const curl = (x: number, y: number, z: number, r: number) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(r, 10, 10),
        toon(C.hair),
      );
      m.position.set(x, y, z);
      m.scale.set(1, 0.85, 0.95);
      outlined(headG, m, 0.014);
    };
    for (let i = 0; i < 5; i++) {
      const phi = (i / 4 - 0.5) * 2.2;
      curl(
        Math.sin(phi) * 0.34,
        0.52 + (i % 2) * 0.035,
        Math.cos(phi) * 0.34 + 0.02,
        0.09,
      );
    }
    curl(-0.37, 0.33, 0.1, 0.105);
    curl(0.37, 0.33, 0.1, 0.105);
    for (let i = 0; i < 6; i++) {
      const psi = (i < 3 ? 1 : -1) * (1.75 + (i % 3) * 0.6);
      curl(
        Math.sin(psi) * 0.38,
        0.3 + (i % 2) * 0.05,
        Math.cos(psi) * 0.38 - 0.02,
        0.1,
      );
    }
    curl(-0.16, 0.1, -0.28, 0.095);
    curl(0.16, 0.1, -0.28, 0.095);
    curl(0, 0.07, -0.33, 0.095);
    curl(-0.14, 0.7, -0.02, 0.115);
    curl(0.13, 0.71, -0.1, 0.115);
    curl(0.02, 0.68, 0.14, 0.11);

    // dorsal fins
    const headFin = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.3, 4),
      toon(C.fin),
    );
    headFin.scale.z = 0.4;
    headFin.rotation.y = Math.PI / 4;
    headFin.rotation.x = -0.35;
    headFin.position.set(0, 0.8, -0.06);
    outlined(headG, headFin, 0.015);

    const backFin = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.26, 4),
      toon(C.fin),
    );
    backFin.scale.z = 0.4;
    backFin.rotation.y = Math.PI / 4;
    backFin.rotation.x = -0.5;
    backFin.position.set(0, 0.82, -0.26);
    outlined(rig, backFin, 0.015);

    const limb = (len: number, r: number, color: string) => {
      const lg = new THREE.Group();
      const m = new THREE.Mesh(
        new THREE.CapsuleGeometry(r, Math.max(0.02, len - 2 * r), 3, 8),
        toon(color),
      );
      m.position.y = -len / 2;
      m.castShadow = true;
      outlined(lg, m, 0.02);
      rig.add(lg);
      return lg;
    };

    const armL = limb(0.4, 0.08, C.skin);
    armL.position.set(-0.27, 0.94, 0);
    armL.rotation.x = 0.15;
    const armR = limb(0.4, 0.08, C.skin);
    armR.position.set(0.27, 0.94, 0);
    armR.rotation.x = 0.15;

    const legL = limb(0.46, 0.11, C.skin);
    legL.position.set(-0.15, 0.48, 0);
    const legR = limb(0.46, 0.11, C.skin);
    legR.position.set(0.15, 0.48, 0);
    for (const leg of [legL, legR]) {
      const sole = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.07, 0.3),
        toon("#c9a26a"),
      );
      sole.position.set(0, -0.47, 0.05);
      outlined(leg, sole, 0.015);
    }

    return root;
  }, []);

  useFrame(({ clock }) => {
    if (!idle) return;
    const rig = rigRef.current;
    if (!rig) return;
    const bobT = clock.elapsedTime;
    rig.position.y = Math.sin(bobT * 1.7) * 0.02;
    rig.rotation.z = Math.sin(bobT * 0.9) * 0.02;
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
