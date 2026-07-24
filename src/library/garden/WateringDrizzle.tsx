"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const DROP_N = 40;

/**
 * Soft water droplets from a spout rose (garden.js drizzle Points shader).
 * Pure VFX — call emit() or set active with a world origin.
 */
export type WateringDrizzleProps = {
  /** World-space emit origin (spout rose). */
  origin?: [number, number, number];
  /** Target ground Y — droplets die below this. */
  floorY?: number;
  /** Keep spawning while true. */
  active?: boolean;
  /** Aim toward this XZ (plot centre). */
  target?: [number, number];
};

export function WateringDrizzle({
  origin = [0.27, 0.35, 0],
  floorY = 0.05,
  active = true,
  target = [0.9, 0],
}: WateringDrizzleProps) {
  const ptsRef = useRef<THREE.Points>(null);
  const dropClock = useRef(0);

  const { geo, pos, vel, life, mat } = useMemo(() => {
    const pos = new Float32Array(DROP_N * 3);
    const vel = new Float32Array(DROP_N * 3);
    const life = new Float32Array(DROP_N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute float aLife;
        varying float vL;
        void main() {
          vL = aLife;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (150.0 * aLife) / max(-mv.z, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vL;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          if (dot(d, d) > 0.25) discard;
          gl_FragColor = vec4(0.62, 0.82, 0.92, vL * 0.85);
        }`,
    });
    return { geo, pos, vel, life, mat };
  }, []);

  const pts = useMemo(() => {
    const p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    p.renderOrder = 3;
    return p;
  }, [geo, mat]);

  useFrame((_, dt) => {
    const p = ptsRef.current;
    if (!p) return;

    if (active) {
      dropClock.current -= dt;
      if (dropClock.current <= 0) {
        dropClock.current = 0.018;
        for (let i = 0; i < DROP_N; i++) {
          if (life[i] > 0) continue;
          life[i] = 0.9;
          pos[i * 3] = origin[0];
          pos[i * 3 + 1] = origin[1];
          pos[i * 3 + 2] = origin[2];
          const tx = target[0] + (Math.random() - 0.5) * 0.6 - origin[0];
          const tz = target[1] + (Math.random() - 0.5) * 0.6 - origin[2];
          vel[i * 3] = tx * 1.7 + (Math.random() - 0.5) * 0.25;
          vel[i * 3 + 1] = 0.3 + Math.random() * 0.25;
          vel[i * 3 + 2] = tz * 1.7 + (Math.random() - 0.5) * 0.25;
          break;
        }
      }
    }

    let any = false;
    for (let i = 0; i < DROP_N; i++) {
      if (life[i] <= 0) continue;
      any = true;
      life[i] = Math.max(0, life[i] - dt * 1.1);
      vel[i * 3 + 1] -= 6.5 * dt;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (pos[i * 3 + 1] < floorY) life[i] = 0;
    }
    p.visible = any;
    if (any) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aLife.needsUpdate = true;
    }
  });

  return <primitive object={pts} ref={ptsRef} />;
}
