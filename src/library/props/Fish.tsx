"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { FISH, fishById, type FishLook } from "../data/islandCatalog";
import { GRADIENTS, outlined } from "../core/toon";

const SCALES: Record<string, [number, number, number]> = {
  round: [1.0, 0.82, 1.35],
  slim: [0.62, 0.55, 1.6],
  flat: [1.05, 0.45, 1.4],
  eel: [0.42, 0.42, 2.6],
  fancy: [0.85, 0.75, 1.3],
};

/**
 * Parametric cel fish mesh — same look data as journal icons, in 3D.
 */
export function createFishMesh(
  lookOrId: FishLook | string,
  sizeCm = 20,
): THREE.Group {
  const g = new THREE.Group();
  const look: FishLook =
    typeof lookOrId === "string"
      ? fishById[lookOrId]?.look ?? FISH[0].look
      : lookOrId;

  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
  // 6cm goby → palm-size, 90cm eel → an armful
  const s = 0.34 + (sizeCm / 90) * 0.5;

  const sc = SCALES[look.shape] || SCALES.round;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), toon(look.body));
  body.scale.set(sc[0], sc[1], sc[2]);
  outlined(g, body, 0.03);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), toon(look.belly));
  belly.scale.set(sc[0] * 0.92, sc[1] * 0.78, sc[2] * 0.9);
  belly.position.y = -0.09 * sc[1];
  g.add(belly);

  // tail: a squashed cone off the back (+z is the nose, tail at -z)
  const tailLen = look.longTail ? 0.55 : 0.32;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.26, tailLen, 8), toon(look.fin));
  tail.scale.set(0.35, 1.25, 1);
  tail.rotation.x = Math.PI / 2;
  tail.position.z = -sc[2] * 0.5 - tailLen * 0.4;
  outlined(g, tail, 0.025);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 6), toon(look.fin));
  dorsal.scale.set(0.3, 1, 1.4);
  dorsal.position.set(0, sc[1] * 0.5 + 0.06, 0.05);
  outlined(g, dorsal, 0.02);

  for (const sx of [-1, 1] as const) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 6), toon(look.fin));
    fin.rotation.z = sx * 1.9;
    fin.position.set(sx * sc[0] * 0.42, -0.05, sc[2] * 0.18);
    outlined(g, fin, 0.018);
  }

  g.scale.setScalar(s);
  g.userData.tail = tail;
  return g;
}

export type FishProps = {
  /** Catalog fish id — resolved via FISH when given. */
  fishId?: string;
  /** Direct look data (used when fishId is omitted). */
  look?: FishLook;
  sizeCm?: number;
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
  /** Gentle tail wiggle when true. */
  anim?: boolean;
};

/** R3F fish — pass `fishId` or raw `look` + optional size. */
export function Fish({
  fishId,
  look,
  sizeCm,
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  anim = false,
}: FishProps) {
  const groupRef = useRef<THREE.Group>(null);

  const resolvedSize =
    sizeCm ??
    (fishId && fishById[fishId]
      ? (fishById[fishId].size[0] + fishById[fishId].size[1]) / 2
      : 20);

  const group = useMemo(() => {
    if (fishId) return createFishMesh(fishId, resolvedSize);
    if (look) return createFishMesh(look, resolvedSize);
    return createFishMesh(FISH[0].look, resolvedSize);
  }, [fishId, look, resolvedSize]);

  useFrame(({ clock }) => {
    if (!anim) return;
    const tail = group.userData.tail as THREE.Mesh | undefined;
    if (tail) {
      tail.rotation.y = Math.sin(clock.elapsedTime * 14) * 0.5;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <primitive object={group} />
    </group>
  );
}
