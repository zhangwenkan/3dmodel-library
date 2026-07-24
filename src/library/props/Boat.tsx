"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { WATER_LEVEL } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";
import { sampleWaterHeight as defaultSampleWaterHeight } from "../water/sampleWaterHeight";

export type BoatStyle = "wood" | "pig";

export type BoatProps = {
  style?: BoatStyle;
  position?: [number, number, number];
  /** Yaw in radians. */
  rotationY?: number;
  /**
   * Bob/tilt on the wave surface. Uses library Gerstner `sampleWaterHeight`
   * unless a custom sampler is passed.
   */
  floating?: boolean;
  /** Optional water sampler: (x, z, t) → height offset above WATER_LEVEL. */
  sampleWaterHeight?: (x: number, z: number, t: number) => number;
};

function makeGinghamPadTexture() {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 128;
  const c = cvs.getContext("2d")!;
  c.fillStyle = "#fff6e4";
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = "rgba(30,72,130,0.92)";
  const w = 128 / 6;
  for (let i = 0; i < 3; i++) {
    c.fillRect(0, (i * 2 + 1) * w, 128, w);
    c.fillRect((i * 2 + 1) * w, 0, w, 128);
  }
  return new THREE.CanvasTexture(cvs);
}

function makePadGeometry() {
  const W2 = 0.34;
  const D2 = 0.3;
  const R = 0.14;
  const sq = new THREE.Shape();
  sq.moveTo(-W2 + R, -D2);
  sq.lineTo(W2 - R, -D2);
  sq.quadraticCurveTo(W2, -D2, W2, -D2 + R);
  sq.lineTo(W2, D2 - R);
  sq.quadraticCurveTo(W2, D2, W2 - R, D2);
  sq.lineTo(-W2 + R, D2);
  sq.quadraticCurveTo(-W2, D2, -W2, D2 - R);
  sq.lineTo(-W2, -D2 + R);
  sq.quadraticCurveTo(-W2, -D2, -W2 + R, -D2);
  const g2 = new THREE.ExtrudeGeometry(sq, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  g2.rotateX(-Math.PI / 2);
  const uv = g2.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) + W2) / (W2 * 2), (uv.getY(i) + D2) / (D2 * 2));
  }
  return g2;
}

function buildBoatGroups() {
  const toon = (c: string) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

  const root = new THREE.Group();

  // ---- wood starter rowboat -------------------------------------------------
  const woodG = new THREE.Group();
  woodG.name = "wood";
  root.add(woodG);
  {
    const hull = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), toon("#7a4a28"));
    hull.scale.set(0.95, 0.5, 2.0);
    hull.castShadow = true;
    outlined(woodG, hull, 0.05);
    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 1),
      toon("#59361f"),
    );
    inner.scale.set(0.72, 0.48, 1.7);
    inner.position.y = 0.3;
    woodG.add(inner);
    for (const zz of [-0.55, 0.6]) {
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.12, 0.4),
        toon("#9a6738"),
      );
      seat.position.set(0, 0.36, zz);
      outlined(woodG, seat, 0.03);
    }
  }

  // ---- pig tub ------------------------------------------------------------
  const pigG = new THREE.Group();
  pigG.name = "pig";
  root.add(pigG);
  {
    const PINK = "#f0a3b0";
    const PINK_DK = "#e2889c";
    const NOSTRIL = "#9c5f66";
    const WOOD = "#9a6738";
    const BOWL = Math.PI - 0.9;

    const hull = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0.9, BOWL),
      toon(PINK),
    );
    hull.scale.set(1.12, 0.72, 1.38);
    hull.castShadow = true;
    outlined(pigG, hull, 0.045);

    const basinMat = new THREE.MeshToonMaterial({
      color: "#d98fa2",
      gradientMap: GRADIENTS.g3,
    });
    const fill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.97, 0.8, 0.25, 24),
      basinMat,
    );
    fill.scale.set(0.9, 1, 1.1);
    fill.position.y = 0.195;
    pigG.add(fill);

    const padTex = makeGinghamPadTexture();
    const pad = new THREE.Mesh(
      makePadGeometry(),
      new THREE.MeshToonMaterial({ map: padTex, gradientMap: GRADIENTS.g3 }),
    );
    pad.position.set(0, 0.34, -0.35);
    pad.rotation.y = 0.05;
    outlined(pigG, pad, 0.018);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.075, 8, 24), toon(WOOD));
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(0.88, 1.08, 1);
    rim.position.y = 0.45;
    outlined(pigG, rim, 0.02);

    const snout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.2, 12),
      toon(PINK_DK),
    );
    snout.rotation.x = Math.PI / 2 - 0.14;
    snout.position.set(0, 0.3, 1.38);
    outlined(pigG, snout, 0.025);
    for (const sx of [-1, 1]) {
      const nostril = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 8, 8),
        toon(NOSTRIL),
      );
      nostril.position.set(sx * 0.095, 0.315, 1.49);
      pigG.add(nostril);
    }

    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.56, 0.48, 0.78);
      pigG.add(pivot);
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 12, 12),
        toon(PINK_DK),
      );
      ear.position.y = 0.09;
      ear.scale.set(0.82, 0.7, 0.5);
      outlined(pivot, ear, 0.022);
      pivot.rotation.z = sx * -0.5;
    }

    const tail = new THREE.Group();
    tail.position.set(0, 0.3, -1.3);
    pigG.add(tail);
    for (const [bx, by, bz] of [
      [0, 0, 0],
      [0.09, 0.1, -0.06],
      [0.015, 0.21, -0.1],
    ] as const) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        toon(PINK_DK),
      );
      bead.position.set(bx, by, bz);
      outlined(tail, bead, 0.013);
    }
  }

  return { root, woodG, pigG };
}

/** Foam-collar ellipse semi-axes at the waterline (for ocean foam hooks). */
export function boatCollar(style: BoatStyle): { a: number; b: number } {
  return style === "pig" ? { a: 1.42, b: 1.16 } : { a: 2.0, b: 1.0 };
}

/**
 * Little boat in two styles: plain wood rowboat or pink pig tub.
 * Static by default; set `floating` for sine bob (or pass real water sampler).
 */
export function Boat({
  style = "wood",
  position = [5, WATER_LEVEL, 31],
  rotationY = Math.PI,
  floating = false,
  sampleWaterHeight,
}: BoatProps) {
  const { root, woodG, pigG } = useMemo(() => buildBoatGroups(), []);
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(position);
  posRef.current = position;
  const rotYRef = useRef(rotationY);
  rotYRef.current = rotationY;
  const sampleRef = useRef(sampleWaterHeight);
  sampleRef.current = sampleWaterHeight;

  useEffect(() => {
    woodG.visible = style === "wood";
    pigG.visible = style === "pig";
  }, [style, woodG, pigG]);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g || !floating) return;
    const t = clock.elapsedTime;
    const [x, baseY = WATER_LEVEL, z] = posRef.current;
    const sample = sampleRef.current ?? defaultSampleWaterHeight;
    const e = 1.2;
    const yOff = sample(x, z, t);
    g.position.y = baseY + yOff + 0.12;
    const roll = (sample(x + e, z, t) - sample(x - e, z, t)) / (2 * e);
    const pitch = (sample(x, z + e, t) - sample(x, z - e, t)) / (2 * e);
    g.rotation.x = pitch * 0.8;
    g.rotation.z = -roll * 0.8;
    g.rotation.y = rotYRef.current;
  });

  return (
    <primitive
      ref={groupRef}
      object={root}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
