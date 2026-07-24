"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Object3D } from "three";
import { WIND } from "./palette";

/**
 * Pure helper matching FruitTree canopy wind:
 *   s = sin(t * 1.4 + phase) * 0.045 * strength
 *   rot.z = -s * WIND.x,  rot.x = s * WIND.y
 */
export function windSwayRotation(
  t: number,
  phase = 0,
  strength: number = WIND.strength,
): { x: number; z: number } {
  const s = Math.sin(t * 1.4 + phase) * 0.045 * strength;
  return {
    x: s * WIND.y,
    z: -s * WIND.x,
  };
}

/**
 * Applies gentle wind sway to an Object3D's rotation.x / rotation.z each frame.
 * Same math as FruitTree canopy sway.
 */
export function useWindSway(
  ref: RefObject<Object3D | null>,
  phase = 0,
  strength: number = WIND.strength,
) {
  useFrame(({ clock }) => {
    const node = ref.current;
    if (!node) return;
    const { x, z } = windSwayRotation(clock.elapsedTime, phase, strength);
    node.rotation.x = x;
    node.rotation.z = z;
  });
}
