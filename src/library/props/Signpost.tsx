"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type SignpostAims = {
  campfire?: { x: number; z: number };
  dock?: { x: number; z: number };
};

export type SignpostProps = {
  position?: [number, number, number];
  /** World targets the arrow boards point toward. */
  aims?: SignpostAims;
};

const WOOD = "#a06a3c";
const POST = "#6f4a2a";
const DOCK_WOOD = "#b07a48";

/** Wooden wayfinding signpost with arrow boards aimed at world targets. */
export function Signpost({
  position = [0, 0, 0],
  aims = {},
}: SignpostProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const [px, , pz] = position;
    const g = new THREE.Group();

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 1.55, 7),
      toon(POST),
    );
    post.position.y = 0.75;
    post.castShadow = true;
    outlined(g, post, 0.02);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), toon(POST));
    cap.position.y = 1.55;
    outlined(g, cap, 0.016);

    // Arrow board whose +X tip points at a world target.
    function board(y: number, tx: number, tz: number, color = WOOD) {
      const dir = new THREE.Vector2(tx - px, tz - pz);
      if (dir.lengthSq() < 1e-6) dir.set(1, 0);
      else dir.normalize();
      const holder = new THREE.Group();
      holder.position.y = y;
      holder.rotation.y = Math.atan2(-dir.y, dir.x); // +X axis → (dx, dz)
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.22, 0.055),
        toon(color),
      );
      plank.position.x = 0.28;
      plank.castShadow = true;
      outlined(holder, plank, 0.018);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.2, 4), toon(color));
      tip.rotation.z = -Math.PI / 2;
      tip.rotation.y = Math.PI / 4;
      tip.position.x = 0.84;
      outlined(holder, tip, 0.018);
      g.add(holder);
    }

    const fire = aims.campfire ?? { x: 3, z: -1.8 };
    const dock = aims.dock ?? { x: 3, z: 30 };
    board(1.34, fire.x, fire.z);
    board(1.02, dock.x, dock.z, DOCK_WOOD);

    return g;
    // rebuild when aim targets or horizontal placement change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    position[0],
    position[2],
    aims.campfire?.x,
    aims.campfire?.z,
    aims.dock?.x,
    aims.dock?.z,
  ]);

  return <primitive object={group} position={position} />;
}
