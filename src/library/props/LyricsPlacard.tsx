"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type LyricsPlacardProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Placard text color. */
  textColor?: string;
};

/** Lyrics placard — wooden frame + board on a stand, toon style. */
export function LyricsPlacard({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textColor = "#2a2a2a",
}: LyricsPlacardProps) {
  const group = useMemo(() => {
    const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();
    const wood = toon("#8a5a32");
    const board = toon("#f0e8d0");

    // Board panel
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.04), board);
    panel.position.y = 0.85;
    panel.castShadow = true;
    outlined(g, panel, 0.01);

    // Wood frame (4 strips around board)
    const fw = 0.04;
    const frames = [
      { geo: [0.98, fw, 0.05], pos: [0, 1.17, 0] },
      { geo: [0.98, fw, 0.05], pos: [0, 0.53, 0] },
      { geo: [fw, 0.6, 0.05], pos: [-0.47, 0.85, 0] },
      { geo: [fw, 0.6, 0.05], pos: [0.47, 0.85, 0] },
    ];
    for (const f of frames) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(...(f.geo as [number, number, number])), wood);
      strip.position.set(...(f.pos as [number, number, number]));
      g.add(strip);
    }

    // Two leg supports
    for (const sx of [-0.3, 0.3] as const) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), wood);
      leg.position.set(sx, 0.28, 0.08);
      leg.rotation.x = 0.15;
      leg.castShadow = true;
      g.add(leg);
    }

    // Decorative text lines on board (thin boxes as fake text)
    const textMat = toon(textColor);
    for (let i = 0; i < 4; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.6 - i * 0.08, 0.015, 0.005), textMat);
      line.position.set(0, 1.0 - i * 0.12, 0.025);
      g.add(line);
    }

    return g;
  }, [textColor]);

  return <primitive object={group} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}
