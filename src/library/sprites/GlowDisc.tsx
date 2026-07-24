"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { discTexture } from "./canvasTextures";

export type ColorStop = [number, string];

export type GlowDiscProps = {
  position?: [number, number, number];
  /** World size (diameter for mesh circle / sprite scale). */
  size?: number;
  opacity?: number;
  /** Radial gradient stops. Default warm fire glow. */
  colorStops?: ColorStop[];
  /**
   * `mesh` = flat CircleGeometry on XZ (ground pool).
   * `sprite` = billboard Sprite.
   */
  mode?: "mesh" | "sprite";
  /** Rotate mesh flat on ground (default true when mode=mesh). */
  flat?: boolean;
  renderOrder?: number;
};

const DEFAULT_STOPS: ColorStop[] = [
  [0, "rgba(255,170,90,0.55)"],
  [0.45, "rgba(255,140,70,0.26)"],
  [1, "rgba(255,120,60,0)"],
];

/**
 * Soft radial-gradient disc — ground light pools, magic circles, etc.
 */
export function GlowDisc({
  position = [0, 0.05, 0],
  size = 2.1,
  opacity = 1,
  colorStops = DEFAULT_STOPS,
  mode = "mesh",
  flat = true,
  renderOrder = 2,
}: GlowDiscProps) {
  const map = useMemo(() => discTexture(colorStops), [colorStops]);

  if (mode === "sprite") {
    return (
      <sprite position={position} scale={[size, size, 1]} renderOrder={renderOrder}>
        <spriteMaterial
          map={map}
          transparent
          opacity={opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    );
  }

  return (
    <mesh
      position={position}
      rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
      renderOrder={renderOrder}
    >
      <circleGeometry args={[size * 0.5, 32]} />
      <meshBasicMaterial
        map={map}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
