"use client";

import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";
import { WATER_LEVEL } from "../core/palette";

export type WaterSplashHandle = {
  splash: (x: number, y: number, z: number, n?: number, kick?: number) => void;
};

export type WaterSplashProps = {
  /** Max particles in the pool. */
  count?: number;
  waterLevel?: number;
  /** Auto demo splash every N seconds (0 = off). */
  autoEvery?: number;
  position?: [number, number, number];
};

/**
 * Presentation water spray particles (fishing splash language).
 * No fishing state machine — call splash() when you want the VFX.
 */
export const WaterSplash = forwardRef<WaterSplashHandle, WaterSplashProps>(
  function WaterSplash(
    {
      count = 48,
      waterLevel = WATER_LEVEL,
      autoEvery = 0,
      position = [0, 0, 0],
    },
    ref,
  ) {
    const pos = useMemo(() => new Float32Array(count * 3), [count]);
    const vel = useMemo(() => new Float32Array(count * 3), [count]);
    const life = useMemo(() => new Float32Array(count), [count]);
    const cursor = useRef(0);
    const autoAcc = useRef(0);
    const geo = useMemo(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
      return g;
    }, [pos, life]);

    const mat = useMemo(
      () =>
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {},
          vertexShader: /* glsl */ `
            attribute float aLife;
            varying float vL;
            void main() {
              vL = aLife;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = (90.0 * aLife) / max(-mv.z, 1.0);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: /* glsl */ `
            varying float vL;
            void main() {
              vec2 q = gl_PointCoord - 0.5;
              float a = smoothstep(0.5, 0.1, length(q)) * vL;
              gl_FragColor = vec4(vec3(0.85, 0.95, 1.0), a * 0.9);
            }`,
        }),
      [],
    );

    const splash = (x: number, y: number, z: number, n = 10, kick = 1) => {
      for (let i = 0; i < n; i++) {
        const j = cursor.current;
        cursor.current = (cursor.current + 1) % count;
        const a = Math.random() * Math.PI * 2;
        const r = 0.3 + Math.random() * 0.9;
        pos[j * 3] = x;
        pos[j * 3 + 1] = y + 0.04;
        pos[j * 3 + 2] = z;
        vel[j * 3] = Math.cos(a) * r * kick;
        vel[j * 3 + 1] = (1.6 + Math.random() * 1.6) * kick;
        vel[j * 3 + 2] = Math.sin(a) * r * kick;
        life[j] = 0.85 + Math.random() * 0.15;
      }
    };

    useImperativeHandle(ref, () => ({ splash }));

    useFrame((_, dt) => {
      if (autoEvery > 0) {
        autoAcc.current += dt;
        if (autoAcc.current >= autoEvery) {
          autoAcc.current = 0;
          splash(0, waterLevel, 0, 14, 1);
        }
      }
      let any = false;
      for (let i = 0; i < count; i++) {
        if (life[i] <= 0) continue;
        any = true;
        life[i] = Math.max(0, life[i] - dt * 1.6);
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        vel[i * 3 + 1] -= 7.5 * dt;
        if (pos[i * 3 + 1] < waterLevel - 0.05) life[i] = 0;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aLife.needsUpdate = true;
      geo.boundingSphere = geo.boundingSphere ?? new THREE.Sphere();
      if (!any) {
        // keep invisible when idle
      }
    });

    return (
      <points
        position={position}
        geometry={geo}
        material={mat}
        frustumCulled={false}
        renderOrder={3}
      />
    );
  },
);
