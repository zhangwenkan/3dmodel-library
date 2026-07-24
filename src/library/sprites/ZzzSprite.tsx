"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { zzzTexture } from "./canvasTextures";

export type ZzzSpriteProps = {
  position?: [number, number, number];
  /** Number of floating z's (1–3). */
  count?: 1 | 2 | 3;
  /** Base scale of each z. */
  size?: number;
  /** Animate float / fade (default true). */
  animate?: boolean;
  opacity?: number;
  renderOrder?: number;
};

type ZEntry = { sprite: THREE.Sprite; off: number };

/**
 * Floating "z" sleep sprites (from tent.js zzzTexture).
 * Stack of 1–3 letters that drift up and fade.
 */
export function ZzzSprite({
  position = [0, 0.75, 0],
  count = 3,
  size = 0.22,
  animate = true,
  opacity = 0.9,
  renderOrder = 3,
}: ZzzSpriteProps) {
  const groupRef = useRef<THREE.Group>(null);
  const entries = useRef<ZEntry[]>([]);

  const map = useMemo(() => zzzTexture(), []);

  const sprites = useMemo(() => {
    const n = Math.max(1, Math.min(3, count));
    const list: THREE.Sprite[] = [];
    entries.current = [];
    for (let i = 0; i < n; i++) {
      const mat = new THREE.SpriteMaterial({
        map,
        transparent: true,
        opacity: animate ? 0 : opacity,
        depthWrite: false,
        toneMapped: false,
      });
      const s = new THREE.Sprite(mat);
      s.scale.setScalar(size);
      s.renderOrder = renderOrder;
      list.push(s);
      entries.current.push({ sprite: s, off: i / n });
    }
    return list;
  }, [count, map, size, animate, opacity, renderOrder]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    for (const z of entries.current) {
      const life = (t * 0.34 + z.off) % 1;
      z.sprite.position.set(
        0.1 + life * 0.45,
        life * 1.05,
        0.5 + life * 0.2,
      );
      (z.sprite.material as THREE.SpriteMaterial).opacity =
        Math.sin(Math.PI * life) * opacity;
      const sc = size * (0.7 + life * 0.9);
      z.sprite.scale.set(sc, sc, 1);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {sprites.map((s, i) => (
        <primitive key={i} object={s} />
      ))}
    </group>
  );
}
