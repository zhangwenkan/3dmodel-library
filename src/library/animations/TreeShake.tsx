"use client";

import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { WIND } from "../core/palette";

export type TreeShakeHandle = {
  /** Trigger a rustle burst (0..1 strength, default 1). */
  kick: (strength?: number) => void;
};

export type TreeShakeProps = {
  children: ReactNode;
  /** Optional phase offset for ambient wind. */
  phase?: number;
  /** Ambient wind amount (default 1). */
  wind?: number;
  /** Auto-kick every N seconds (0 = off). */
  autoKickEvery?: number;
};

/**
 * Presentation-only canopy shake.
 * Wrap a tree group (or pass a child whose canopy is named "canopy"/"crown").
 * Ambient wind + kick rustle — no gather/drop logic.
 */
export const TreeShake = forwardRef<TreeShakeHandle, TreeShakeProps>(
  function TreeShake(
    { children, phase = 0, wind = 1, autoKickEvery = 0 },
    ref,
  ) {
    const rootRef = useRef<THREE.Group>(null);
    const kickRef = useRef(0);
    const autoAcc = useRef(0);

    useImperativeHandle(ref, () => ({
      kick(strength = 1) {
        kickRef.current = Math.max(kickRef.current, Math.min(1, strength));
      },
    }));

    useEffect(() => {
      // resolve canopy node once children mount
    }, []);

    useFrame(({ clock }, dt) => {
      const root = rootRef.current;
      if (!root) return;
      const canopy =
        (root.getObjectByName("canopy") as THREE.Object3D | undefined) ??
        (root.getObjectByName("crown") as THREE.Object3D | undefined) ??
        root.children[0];
      if (!canopy) return;

      const t = clock.elapsedTime;
      if (autoKickEvery > 0) {
        autoAcc.current += dt;
        if (autoAcc.current >= autoKickEvery) {
          autoAcc.current = 0;
          kickRef.current = 1;
        }
      }

      const s =
        Math.sin(t * 1.4 + phase) * 0.045 * WIND.strength * wind;
      const rustle =
        kickRef.current > 0
          ? Math.sin(t * 26 + phase) * 0.09 * kickRef.current
          : 0;
      if (kickRef.current > 0) {
        kickRef.current = Math.max(0, kickRef.current - dt * 1.6);
      }
      canopy.rotation.z = -s * WIND.x + rustle;
      canopy.rotation.x = s * WIND.y + rustle * 0.6;
    });

    return <group ref={rootRef}>{children}</group>;
  },
);

/**
 * Pure helper: apply one frame of wind+kick to a canopy Object3D.
 */
export function applyTreeSway(
  canopy: THREE.Object3D,
  t: number,
  phase: number,
  kick: number,
  wind = 1,
) {
  const s = Math.sin(t * 1.4 + phase) * 0.045 * WIND.strength * wind;
  const rustle = kick > 0 ? Math.sin(t * 26 + phase) * 0.09 * kick : 0;
  canopy.rotation.z = -s * WIND.x + rustle;
  canopy.rotation.x = s * WIND.y + rustle * 0.6;
}
