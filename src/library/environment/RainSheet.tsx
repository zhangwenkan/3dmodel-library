"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WIND } from "../core/palette";

const DEFAULT_N = 280;

export type RainSheetProps = {
  /** 0–1 cloud density (drives opacity). */
  cloud?: number;
  /** Full rain when true; light drizzle opacity when false. */
  raining?: boolean;
  /** 0–1 night factor dims streaks. */
  night?: number;
  /** Follow this world XZ (and floor from y). */
  target?: [number, number, number];
  /** Drop count (default 280). */
  count?: number;
  /** Force visible even when cloud is low. */
  force?: boolean;
};

/**
 * Slanted rain LineSegments (environment.js buildRain).
 * Standalone — no day/night context required.
 */
export function RainSheet({
  cloud = 1,
  raining = true,
  night = 0,
  target,
  count = DEFAULT_N,
  force = false,
}: RainSheetProps) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 34,
        z: (Math.random() - 0.5) * 34,
        y: Math.random() * 16,
        len: 0.3 + Math.random() * 0.25,
        spd: 9 + Math.random() * 4,
      })),
    [count],
  );
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 2 * 3), 3),
    );
    return geo;
  }, [count]);
  const slant = useMemo(() => ({ x: WIND.x * 0.2, z: WIND.y * 0.2 }), []);

  useFrame((_, dt) => {
    const lines = linesRef.current;
    if (!lines) return;
    if (!force && !raining && cloud < 0.03) {
      lines.visible = false;
      return;
    }
    lines.visible = true;
    if (target) lines.position.set(target[0], 0, target[2]);
    const mat = lines.material as THREE.LineBasicMaterial;
    mat.opacity =
      0.38 * Math.max(cloud, force ? 1 : 0) * (raining ? 1 : 0.25) * (1 - night * 0.55);
    const floorY = target ? Math.max(0, target[1] - 1.5) : -1;
    const pos = geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < drops.length; i++) {
      const p = drops[i];
      p.y -= p.spd * dt;
      if (p.y < floorY) {
        p.y = floorY + 15 + Math.random() * 2;
        p.x = (Math.random() - 0.5) * 34;
        p.z = (Math.random() - 0.5) * 34;
      }
      const o = i * 6;
      pos[o] = p.x - slant.x * p.len;
      pos[o + 1] = p.y + p.len;
      pos[o + 2] = p.z - slant.z * p.len;
      pos[o + 3] = p.x;
      pos[o + 4] = p.y;
      pos[o + 5] = p.z;
    }
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments
      ref={linesRef}
      geometry={geometry}
      frustumCulled={false}
      renderOrder={3}
      visible={false}
    >
      <lineBasicMaterial
        color={0xbfd4e2}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </lineSegments>
  );
}
