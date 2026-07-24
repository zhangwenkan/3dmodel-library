"use client";

import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";

export type SparkleBurstHandle = {
  burst: (x: number, y: number, z: number) => void;
};

export type SparkleBurstProps = {
  count?: number;
  autoEvery?: number;
  position?: [number, number, number];
};

/** Warm additive sparkles (catch-celebrate language). Presentation only. */
export const SparkleBurst = forwardRef<SparkleBurstHandle, SparkleBurstProps>(
  function SparkleBurst(
    { count = 26, autoEvery = 0, position = [0, 0, 0] },
    ref,
  ) {
    const pos = useMemo(() => new Float32Array(count * 3), [count]);
    const vel = useMemo(() => new Float32Array(count * 3), [count]);
    const life = useMemo(() => new Float32Array(count), [count]);
    const tint = useMemo(() => new Float32Array(count), [count]);
    const autoAcc = useRef(0);

    const geo = useMemo(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
      g.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));
      return g;
    }, [pos, life, tint]);

    const mat = useMemo(
      () =>
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute float aLife; attribute float aTint;
            varying float vL; varying float vT;
            void main() {
              vL = aLife; vT = aTint;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = (120.0 * aLife) / max(-mv.z, 1.0);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: /* glsl */ `
            varying float vL; varying float vT;
            void main() {
              vec2 q = gl_PointCoord - 0.5;
              float a = smoothstep(0.5, 0.12, length(q)) * vL;
              vec3 c = mix(vec3(1.0, 0.95, 0.75), vec3(1.0), vT) * 1.3;
              gl_FragColor = vec4(c, a);
            }`,
        }),
      [],
    );

    const burst = (x: number, y: number, z: number) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const el = Math.random() * Math.PI;
        pos[i * 3] = x;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = z;
        const r = 0.8 + Math.random() * 1.3;
        vel[i * 3] = Math.cos(a) * Math.sin(el) * r;
        vel[i * 3 + 1] = Math.cos(el) * r * 0.8 + 0.8;
        vel[i * 3 + 2] = Math.sin(a) * Math.sin(el) * r;
        life[i] = 0.7 + Math.random() * 0.45;
        tint[i] = Math.random();
      }
    };

    useImperativeHandle(ref, () => ({ burst }));

    useFrame((_, dt) => {
      if (autoEvery > 0) {
        autoAcc.current += dt;
        if (autoAcc.current >= autoEvery) {
          autoAcc.current = 0;
          burst(0, 0.8, 0);
        }
      }
      for (let i = 0; i < count; i++) {
        if (life[i] <= 0) continue;
        life[i] = Math.max(0, life[i] - dt * 1.1);
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        vel[i * 3 + 1] -= 1.6 * dt;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aLife.needsUpdate = true;
      geo.attributes.aTint.needsUpdate = true;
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
