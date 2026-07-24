"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS } from "../core/toon";

const BULB_COLS = ["#ffb3c1", "#ffd76e", "#8ce0cc", "#c9b8ff", "#f2937f"];

function makeGlowTex() {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 64;
  const c = cvs.getContext("2d")!;
  const rg = c.createRadialGradient(32, 32, 2, 32, 32, 30);
  rg.addColorStop(0, "rgba(255,255,255,0.9)");
  rg.addColorStop(0.4, "rgba(255,255,255,0.32)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cvs);
}

export type FestoonLightsProps = {
  /** Strand start point [x, y, z]. */
  from: [number, number, number];
  /** Strand end point [x, y, z]. */
  to: [number, number, number];
  /** Midpoint sag downward. Default 0.24. */
  sag?: number;
  /** Number of candy bulbs. Default 5. */
  bulbCount?: number;
  /** When true, night glow sprites are visible. Default false. */
  lit?: boolean;
};

/**
 * Bezier wire festoon with candy-coloured bulbs and optional additive glow.
 */
export function FestoonLights({
  from,
  to,
  sag = 0.24,
  bulbCount = 5,
  lit = false,
}: FestoonLightsProps) {
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;
  const group = useMemo(() => {
    const g = new THREE.Group();
    const p0 = new THREE.Vector3(fx, fy, fz);
    const p1 = new THREE.Vector3(tx, ty, tz);
    const mid = p0.clone().lerp(p1, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);

    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.013, 5),
      new THREE.MeshToonMaterial({
        color: "#6a4a30",
        gradientMap: GRADIENTS.g3,
      }),
    );
    g.add(wire);

    const glowTex = makeGlowTex();
    const glowOpacity = lit ? 0.8 : 0;

    for (let i = 1; i <= bulbCount; i++) {
      const pt = curve.getPoint(i / (bulbCount + 1));
      const col = BULB_COLS[(i - 1) % BULB_COLS.length];
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 6),
        new THREE.MeshBasicMaterial({ color: col }),
      );
      bulb.position.copy(pt);
      bulb.position.y -= 0.045;
      g.add(bulb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: col,
          transparent: true,
          opacity: glowOpacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      halo.scale.setScalar(0.34);
      halo.position.copy(bulb.position);
      halo.renderOrder = 3;
      g.add(halo);
    }

    return g;
  }, [fx, fy, fz, tx, ty, tz, sag, bulbCount, lit]);

  return <primitive object={group} />;
}
