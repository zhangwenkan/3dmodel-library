"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

const PINK = "#f0a3b0";
const PINK_DK = "#e2889c";
const HOOF = "#8a5a52";
const NOSTRIL = "#9c5f66";
const BASE = 0.05;

export type PigProps = {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
};

/** Mochi the pig — plump cel-shaded mesh with idle breathe / bob. */
export function Pig({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
}: PigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const earPivots = useRef<THREE.Group[]>([]);
  const bodyRef = useRef<THREE.Mesh>(null);

  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);
    rigRef.current = rig;

    // plump body — round dumpling
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.37, 18, 16), toon(PINK));
    body.position.y = 0.35;
    body.scale.set(1.06, 0.96, 1.24);
    body.castShadow = true;
    outlined(rig, body, 0.03);
    bodyRef.current = body;

    // oversized blank head + snout
    const headG = new THREE.Group();
    headG.position.set(0, 0.54, 0.38);
    rig.add(headG);
    headRef.current = headG;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 16), toon(PINK));
    head.castShadow = true;
    outlined(headG, head, 0.028);

    const snout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.135, 0.1, 12),
      toon(PINK_DK),
    );
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.05, 0.315);
    outlined(headG, snout, 0.02);

    for (const sx of [-1, 1] as const) {
      const nostril = new THREE.Mesh(
        new THREE.SphereGeometry(0.019, 8, 8),
        toon(NOSTRIL),
      );
      nostril.position.set(sx * 0.042, -0.05, 0.37);
      headG.add(nostril);
    }

    // short floppy ears (pivot at base)
    const ears: THREE.Group[] = [];
    for (const sx of [-1, 1] as const) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.2, 0.235, 0.03);
      headG.add(pivot);
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        toon(PINK_DK),
      );
      ear.position.y = 0.045;
      ear.scale.set(0.82, 0.7, 0.5);
      outlined(pivot, ear, 0.022);
      pivot.rotation.z = sx * -0.5;
      ears.push(pivot);
    }
    earPivots.current = ears;

    // stubby legs + hooves
    for (const [sx, sz] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ] as const) {
      const hip = new THREE.Group();
      hip.position.set(sx * 0.16, 0.22, sz * 0.2);
      rig.add(hip);
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.052, 0.1, 3, 8),
        toon(PINK),
      );
      leg.position.y = -0.1;
      leg.castShadow = true;
      outlined(hip, leg, 0.016);
      const hoof = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.06, 0.05, 10),
        toon(HOOF),
      );
      hoof.position.y = -0.185;
      outlined(hip, hoof, 0.014);
    }

    // curly tail: three beads
    const tail = new THREE.Group();
    tail.position.set(0, 0.44, -0.42);
    rig.add(tail);
    tailRef.current = tail;
    for (const [bx, by, bz] of [
      [0, 0, 0],
      [0.035, 0.05, -0.03],
      [0.005, 0.105, -0.045],
    ] as const) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 8, 8),
        toon(PINK_DK),
      );
      bead.position.set(bx, by, bz);
      outlined(tail, bead, 0.012);
    }

    return root;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const idleT = t;
    const rig = rigRef.current;
    const headG = headRef.current;
    const tail = tailRef.current;
    const body = bodyRef.current;
    if (!rig || !headG || !tail) return;

    // soft idle bob + gentle breathe
    rig.position.y = BASE + Math.sin(idleT * 1.9) * 0.006;
    const pr = 1 + Math.sin(idleT * 1.45) * 0.012;
    if (body) body.scale.set(1.06 * pr, 0.96 * pr, 1.24);

    headG.rotation.x = Math.sin(idleT * 0.55) > 0.86 ? 0.12 : -0.02;
    tail.rotation.y = Math.sin(t * 4) * 0.22;

    const ears = earPivots.current;
    for (let i = 0; i < ears.length; i++) {
      const sx = i === 0 ? -1 : 1;
      const flop = Math.sin(t * 2.2 + sx) * 0.07;
      ears[i].rotation.z = sx * -0.45 + flop;
    }
  });

  return (
    <primitive
      object={group}
      position={position}
      scale={scale}
      rotation={[0, rotationY, 0]}
    />
  );
}
