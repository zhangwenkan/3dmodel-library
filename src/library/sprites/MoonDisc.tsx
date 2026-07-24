"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { drawMoonFace } from "./canvasTextures";

export type MoonDiscProps = {
  position?: [number, number, number];
  size?: number;
  opacity?: number;
  /** Illumination 0–1 (0 = new, 1 = full). */
  illum?: number;
  /** Waxing (lit on right) vs waning (lit on left). */
  waxing?: boolean;
  resolution?: number;
  renderOrder?: number;
};

/** Cel moon face sprite with phase control. */
export function MoonDisc({
  position = [0, 2, 0],
  size = 2.2,
  opacity = 1,
  illum = 0.9,
  waxing = true,
  resolution = 256,
  renderOrder = 1,
}: MoonDiscProps) {
  const matRef = useRef<THREE.SpriteMaterial>(null);

  const { map, canvas } = useMemo(() => {
    const cvs = document.createElement("canvas");
    cvs.width = cvs.height = resolution;
    drawMoonFace(cvs.getContext("2d")!, resolution, illum, waxing);
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { map: tex, canvas: cvs };
    // Initial paint only; phase updates via effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolution]);

  useEffect(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawMoonFace(ctx, resolution, illum, waxing);
    map.needsUpdate = true;
  }, [illum, waxing, canvas, map, resolution]);

  return (
    <sprite position={position} scale={[size, size, 1]} renderOrder={renderOrder}>
      <spriteMaterial
        ref={matRef}
        map={map}
        transparent
        opacity={opacity}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </sprite>
  );
}
