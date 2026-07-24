"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createItemMesh } from "../props/ItemMesh";

export type DropArcProps = {
  /** Item id for createItemMesh, or pass children instead. */
  itemId?: string;
  /** Spawn world position. */
  origin?: [number, number, number];
  /** Ground Y (default 0). */
  groundY?: number;
  /** Auto re-spawn after settle (seconds, 0 = once). */
  loopEvery?: number;
  scale?: number;
  onRest?: () => void;
};

type DropState = {
  vx: number;
  vy: number;
  vz: number;
  rest: boolean;
  spin: number;
  k: number;
};

/**
 * Presentation drop: arc + soft bounce + idle spin. No inventory collection.
 */
export function DropArc({
  itemId = "acorn",
  origin = [0, 1.2, 0],
  groundY = 0.06,
  loopEvery = 2.8,
  scale = 1,
  onRest,
}: DropArcProps) {
  const mesh = useMemo(() => createItemMesh(itemId), [itemId]);
  const state = useRef<DropState | null>(null);
  const restNotified = useRef(false);
  const [, bump] = useState(0);

  const reset = () => {
    const a = Math.random() * Math.PI * 2;
    state.current = {
      vx: Math.cos(a) * (0.5 + Math.random() * 0.8),
      vy: 1.0 + Math.random() * 1.2,
      vz: Math.sin(a) * (0.5 + Math.random() * 0.8),
      rest: false,
      spin: (Math.random() - 0.5) * 6,
      k: 0,
    };
    mesh.position.set(origin[0], origin[1], origin[2]);
    mesh.scale.setScalar(scale);
    restNotified.current = false;
  };

  useMemo(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId, origin[0], origin[1], origin[2], scale]);

  useFrame(({ clock }, dt) => {
    const d = state.current;
    if (!d) return;
    const t = clock.elapsedTime;

    if (!d.rest) {
      d.vy -= 9 * dt;
      mesh.position.x += d.vx * dt;
      mesh.position.y += d.vy * dt;
      mesh.position.z += d.vz * dt;
      mesh.rotation.y += d.spin * dt;
      if (mesh.position.y <= groundY) {
        mesh.position.y = groundY;
        if (d.vy < -1.2) {
          d.vy *= -0.42;
          d.vx *= 0.6;
          d.vz *= 0.6;
        } else {
          d.rest = true;
          if (!restNotified.current) {
            restNotified.current = true;
            onRest?.();
          }
        }
      }
    } else {
      mesh.position.y = groundY + 0.015 + Math.sin(t * 2.4 + d.spin) * 0.014;
      mesh.rotation.y += dt * 0.5;
      if (loopEvery > 0) {
        d.k += dt;
        if (d.k >= loopEvery) {
          reset();
          bump((n) => n + 1);
        }
      }
    }
  });

  return <primitive object={mesh} />;
}

/** Pure math for custom drop systems. */
export function stepDropArc(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  dt: number,
  groundY: number,
): { rest: boolean; bounced: boolean } {
  vel.y -= 9 * dt;
  pos.addScaledVector(vel, dt);
  let rest = false;
  let bounced = false;
  if (pos.y <= groundY) {
    pos.y = groundY;
    if (vel.y < -1.2) {
      vel.y *= -0.42;
      vel.x *= 0.6;
      vel.z *= 0.6;
      bounced = true;
    } else {
      rest = true;
      vel.set(0, 0, 0);
    }
  }
  return { rest, bounced };
}
