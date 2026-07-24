"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** Soft cross-flare disc (gather.js glintTex). */
export function createBeachGlintTexture(): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 64;
  const c = cvs.getContext("2d")!;
  const grd = c.createRadialGradient(32, 32, 2, 32, 32, 30);
  grd.addColorStop(0, "rgba(255,252,238,1)");
  grd.addColorStop(0.3, "rgba(255,248,224,0.55)");
  grd.addColorStop(1, "rgba(255,246,216,0)");
  c.fillStyle = grd;
  c.fillRect(0, 0, 64, 64);
  c.strokeStyle = "rgba(255,252,240,0.9)";
  c.lineWidth = 3;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(32, 10);
  c.lineTo(32, 54);
  c.moveTo(10, 32);
  c.lineTo(54, 32);
  c.stroke();
  const tex = new THREE.CanvasTexture(cvs);
  tex.needsUpdate = true;
  return tex;
}

export type BeachGlintProps = {
  position?: [number, number, number];
  /** Base sprite scale (starshell/pearl use ~0.5 in source). */
  size?: number;
  anim?: boolean;
  opacity?: number;
};

export function BeachGlint({
  position = [0, 0.32, 0],
  size = 0.34,
  anim = true,
  opacity = 0.7,
}: BeachGlintProps) {
  const ref = useRef<THREE.Sprite>(null);
  const phase = useRef(Math.random() * 6.28);
  const tex = useMemo(() => createBeachGlintTexture(), []);
  const sprite = useMemo(() => {
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const s = new THREE.Sprite(mat);
    s.scale.setScalar(size);
    s.renderOrder = 3;
    return s;
  }, [tex, size, opacity]);

  useFrame(({ clock }) => {
    const s = ref.current;
    if (!s || !anim) return;
    const t = clock.elapsedTime;
    const ph = phase.current;
    (s.material as THREE.SpriteMaterial).opacity =
      0.45 + Math.sin(t * 2.6 + ph) * 0.3;
    const sc = size * (1 + Math.sin(t * 2.6 + ph) * 0.12);
    s.scale.setScalar(sc);
  });

  return <primitive object={sprite} ref={ref} position={position} />;
}
