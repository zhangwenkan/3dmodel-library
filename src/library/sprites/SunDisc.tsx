"use client";

import { useMemo } from "react";
import { sunFaceTexture } from "./canvasTextures";

export type SunDiscProps = {
  position?: [number, number, number];
  /** Sprite world scale (disc diameter-ish). */
  size?: number;
  opacity?: number;
  /** Canvas resolution for the face texture. */
  resolution?: number;
  renderOrder?: number;
};

/** Cel-shaded sun face as a billboard Sprite. */
export function SunDisc({
  position = [0, 2, 0],
  size = 2.4,
  opacity = 1,
  resolution = 256,
  renderOrder = 1,
}: SunDiscProps) {
  const map = useMemo(() => sunFaceTexture(resolution), [resolution]);

  return (
    <sprite position={position} scale={[size, size, 1]} renderOrder={renderOrder}>
      <spriteMaterial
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
