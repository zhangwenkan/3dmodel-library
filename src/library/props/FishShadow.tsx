"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WATER_LEVEL } from "../core/palette";

/**
 * Soft dark ellipse under the surface (fishing.js makeShadow).
 * Renders above terrain, meant to sit just below the water plane.
 */
export function createFishShadowMesh(
  opacity = 0.28,
): THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial> {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 20),
    new THREE.MeshBasicMaterial({
      color: 0x14222e,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(1, 0.5, 1);
  m.renderOrder = 0.5;
  return m;
}

export type FishShadowProps = {
  position?: [number, number, number];
  /** Yaw about world up (slim axis along travel). */
  rotationY?: number;
  opacity?: number;
  scale?: number;
  /** Slow ellipse wander in XZ (ambient shore fish). */
  wander?: boolean;
  waterLevel?: number;
};

export function FishShadow({
  position = [0, WATER_LEVEL - 0.16, 0],
  rotationY = 0,
  opacity = 0.28,
  scale = 1,
  wander = false,
  waterLevel = WATER_LEVEL,
}: FishShadowProps) {
  const mesh = useMemo(() => createFishShadowMesh(opacity), [opacity]);
  const ref = useRef<THREE.Mesh>(null);
  const origin = useRef({ x: position[0], z: position[2] });
  const goal = useRef(new THREE.Vector2(position[0], position[2]));
  const phase = useRef(Math.random() * 6.28);

  useFrame(({ clock }, dt) => {
    const m = ref.current;
    if (!m) return;
    (m.material as THREE.MeshBasicMaterial).opacity = opacity;
    if (!wander) {
      m.position.set(position[0], waterLevel - 0.16, position[2]);
      m.rotation.z = -rotationY;
      const wig = 1 + Math.sin(clock.elapsedTime * 6 + phase.current) * 0.06;
      m.scale.set(0.9 * scale * wig, 0.45 * scale, 1 * scale);
      return;
    }
    const t = clock.elapsedTime;
    if (t % 7 < dt) {
      const a = phase.current + Math.random() * 2;
      const r = 0.6 + Math.random() * 1.4;
      goal.current.set(
        origin.current.x + Math.cos(a) * r,
        origin.current.z + Math.sin(a) * r,
      );
    }
    const px = m.position.x;
    const pz = m.position.z;
    const dx = goal.current.x - px;
    const dz = goal.current.y - pz;
    const dd = Math.hypot(dx, dz);
    if (dd > 0.08) {
      const speed = 0.55;
      m.position.x += (dx / dd) * speed * dt;
      m.position.z += (dz / dd) * speed * dt;
      m.rotation.z = -Math.atan2(dx, dz);
    }
    m.position.y = waterLevel - 0.16;
    const wig = 1 + Math.sin(t * 6 + phase.current * 10) * 0.06;
    m.scale.set(0.9 * scale * wig, 0.45 * scale, 1 * scale);
  });

  return (
    <primitive
      object={mesh}
      ref={ref}
      position={position}
      scale={[scale, scale, scale]}
    />
  );
}

/** Three quiet wanderers for gallery / shore ambience. */
export function AmbientFishShadows({
  center = [0, 0] as [number, number],
  waterLevel = WATER_LEVEL,
}: {
  center?: [number, number];
  waterLevel?: number;
}) {
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.8;
        const r = 1.1 + i * 0.35;
        return (
          <FishShadow
            key={i}
            wander
            opacity={0.28}
            waterLevel={waterLevel}
            position={[
              center[0] + Math.cos(a) * r,
              waterLevel - 0.16,
              center[1] + Math.sin(a) * r,
            ]}
          />
        );
      })}
    </group>
  );
}
