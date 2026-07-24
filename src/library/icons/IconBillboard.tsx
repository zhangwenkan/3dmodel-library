"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { iconCanvas } from "./iconCanvas";

export type IconBillboardProps = {
  id: string;
  /** World size of the sprite (default 0.9). */
  size?: number;
  position?: [number, number, number];
  /** Pixel resolution of the canvas (default 128). */
  resolution?: number;
};

/** R3F billboard of a procedural island item icon. */
export function IconBillboard({
  id,
  size = 0.9,
  position = [0, 0, 0],
  resolution = 128,
}: IconBillboardProps) {
  const map = useMemo(() => {
    const c = iconCanvas(id, resolution);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [id, resolution]);

  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial map={map} transparent depthWrite={false} />
    </sprite>
  );
}
