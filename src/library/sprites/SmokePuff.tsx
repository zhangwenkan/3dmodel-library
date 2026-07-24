"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WIND } from "../core/palette";
import { discTexture } from "./canvasTextures";

export type SmokePuffProps = {
  position?: [number, number, number];
  /** Base sprite scale. */
  size?: number;
  opacity?: number;
  /** Soft grey color stops override. */
  colorStops?: [number, string][];
  /** Animate rising / fading cycle. */
  rise?: boolean;
  /** Phase offset 0–1 for multi-puff desync. */
  phase?: number;
  /** Rise cycle period (seconds). */
  period?: number;
  /** Max rise height. */
  riseHeight?: number;
  renderOrder?: number;
};

const DEFAULT_SMOKE: [number, string][] = [
  [0, "rgba(190,198,214,0.5)"],
  [0.6, "rgba(190,198,214,0.18)"],
  [1, "rgba(190,198,214,0)"],
];

/**
 * Soft grey smoke disc sprite (campfire-style), optional rise animation.
 */
export function SmokePuff({
  position = [0, 0.4, 0],
  size = 0.55,
  opacity = 0.85,
  colorStops = DEFAULT_SMOKE,
  rise = true,
  phase = 0,
  period = 4.2,
  riseHeight = 1.6,
  renderOrder = 3,
}: SmokePuffProps) {
  const ref = useRef<THREE.Sprite>(null);
  const matRef = useRef<THREE.SpriteMaterial>(null);
  const map = useMemo(() => discTexture(colorStops), [colorStops]);
  const base = useMemo(
    () => new THREE.Vector3(...position),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [position[0], position[1], position[2]],
  );

  useFrame(({ clock }) => {
    const s = ref.current;
    const m = matRef.current;
    if (!s || !m) return;
    if (!rise) {
      s.position.copy(base);
      s.scale.setScalar(size);
      m.opacity = opacity;
      return;
    }
    const t = clock.elapsedTime;
    const life = ((t / period + phase) % 1 + 1) % 1;
    const driftX = WIND.x * life * 0.55;
    const driftZ = WIND.y * life * 0.55;
    s.position.set(
      base.x + driftX + Math.sin(t * 0.7 + phase * 6) * 0.08,
      base.y + life * riseHeight,
      base.z + driftZ,
    );
    const sc = size * (0.55 + life * 1.1);
    s.scale.set(sc, sc, 1);
    m.opacity = opacity * Math.sin(Math.PI * life) * 0.9;
  });

  return (
    <sprite ref={ref} position={position} scale={[size, size, 1]} renderOrder={renderOrder}>
      <spriteMaterial
        ref={matRef}
        map={map}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}
