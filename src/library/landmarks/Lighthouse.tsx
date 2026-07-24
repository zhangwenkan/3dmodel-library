"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type LighthouseCollider = {
  x: number;
  z: number;
  r: number;
  yMax?: number;
  yMin?: number;
  inside?: boolean;
};

export type LighthouseMeta = {
  colliders: LighthouseCollider[];
  deckColliders: LighthouseCollider[];
  platform: { ax: number; az: number; bx: number; bz: number; hw: number; y: number };
  climb: {
    x: number;
    z: number;
    deckY: number;
    up: { x: number; y: number; z: number };
    down: { x: number; z: number };
  };
};

export type LighthouseProps = {
  /**
   * World placement. Default XZ sits on the outer shore;
   * Y is treated as ground level under the plinth.
   */
  position?: [number, number, number];
  /** Optional callback once meta (colliders / climb / platform) is ready. */
  onMeta?: (meta: LighthouseMeta) => void;
};

const H = 9;
const DECK_LOCAL = 1.1 + H + 0.5;

function buildLighthouseGroup(): {
  group: THREE.Group;
  light: THREE.PointLight;
} {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

  const g = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.7, 1.3, 8),
    toon("#8f8b86"),
  );
  plinth.position.y = 0.45;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  outlined(g, plinth, 0.05);

  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.7, H, 14),
    toon("#f3ede2"),
  );
  tower.position.y = 1.1 + H / 2;
  tower.castShadow = true;
  outlined(g, tower, 0.05);

  for (const f of [0.3, 0.64]) {
    const r = 1.7 - (1.7 - 1.0) * f;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(r + 0.05, r + 0.09, 1.1, 14),
      toon("#c23a22"),
    );
    band.position.y = 1.1 + H * f;
    outlined(g, band, 0.04);
  }

  // Arched door at the base, facing south (hill path / climb prompt).
  const door = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 1.5, 10, 1, false, -Math.PI / 2, Math.PI),
    toon("#5b4636"),
  );
  door.rotation.x = Math.PI / 2;
  door.rotation.z = Math.PI / 2;
  door.scale.set(1, 1, 0.35);
  door.position.set(0, 1.55, 1.62);
  outlined(g, door, 0.03);

  const step = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 0.5), toon("#8f8b86"));
  step.position.set(0, 0.95, 1.86);
  outlined(g, step, 0.03);

  const gallery = new THREE.Mesh(
    new THREE.CylinderGeometry(1.95, 1.55, 0.5, 14),
    toon("#5b4636"),
  );
  gallery.position.y = 1.1 + H + 0.25;
  gallery.castShadow = true;
  outlined(g, gallery, 0.04);

  const railMat = toon("#8a4a34");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.8, 6),
      railMat,
    );
    post.position.set(Math.cos(a) * 1.8, DECK_LOCAL + 0.4, Math.sin(a) * 1.8);
    g.add(post);
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.055, 8, 28), railMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = DECK_LOCAL + 0.82;
  outlined(g, rail, 0.02);

  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 1.1, 14),
    new THREE.MeshBasicMaterial({ color: "#ffe28a" }),
  );
  lamp.position.y = 1.1 + H + 1.05;
  g.add(lamp);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.2, 14), toon("#a8322a"));
  roof.position.y = 1.1 + H + 2.05;
  roof.castShadow = true;
  outlined(g, roof, 0.04);

  const light = new THREE.PointLight(0xffdf9e, 2.2, 70, 2.0);
  light.position.set(0, 1.1 + H + 1.05, 0);
  light.name = "lighthouseLamp";
  g.add(light);

  return { group: g, light };
}

function metaAt(lx: number, ly: number, lz: number): LighthouseMeta {
  const deckY = ly + DECK_LOCAL;
  return {
    colliders: [{ x: lx, z: lz, r: 2.6, yMax: deckY - 1.6 }],
    deckColliders: [
      { x: lx, z: lz, r: 1.0, yMin: deckY - 1.2 },
      { x: lx, z: lz, r: 1.78, yMin: deckY - 1.2, inside: true },
    ],
    platform: { ax: lx, az: lz, bx: lx, bz: lz, hw: 1.92, y: deckY },
    climb: {
      x: lx,
      z: lz,
      deckY,
      up: { x: lx, y: deckY, z: lz + 1.28 },
      down: { x: lx, z: lz + 3.1 },
    },
  };
}

/** Cel-shaded lighthouse with glowing lamp (bloom does the halo). */
export function Lighthouse({
  position = [-16, 0, -10],
  onMeta,
}: LighthouseProps) {
  const { group, light } = useMemo(() => buildLighthouseGroup(), []);
  const lightRef = useRef(light);
  lightRef.current = light;
  const [lx, ly, lz] = position;

  useEffect(() => {
    onMeta?.(metaAt(lx, ly, lz));
  }, [lx, ly, lz, onMeta]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    lightRef.current.intensity = 2.0 + Math.sin(t * 2.2) * 0.35;
  });

  return <primitive object={group} position={position} />;
}

/** Deck height relative to lighthouse ground (local Y of top surface). */
export const LIGHTHOUSE_DECK_LOCAL = DECK_LOCAL;
