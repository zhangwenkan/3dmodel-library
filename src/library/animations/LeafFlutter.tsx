"use client";

import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";
import { PALETTE, WIND } from "../core/palette";

export type LeafFlutterHandle = {
  flutter: (x: number, y: number, z: number, n?: number) => void;
};

export type LeafFlutterProps = {
  count?: number;
  groundY?: number;
  palette?: readonly string[];
  autoEvery?: number;
  position?: [number, number, number];
};

/**
 * Falling leaf / grass puff flutter (tree-shake debris). Presentation only.
 */
export const LeafFlutter = forwardRef<LeafFlutterHandle, LeafFlutterProps>(
  function LeafFlutter(
    {
      count = 22,
      groundY = 0.03,
      palette = PALETTE.autumn,
      autoEvery = 0,
      position = [0, 0, 0],
    },
    ref,
  ) {
    const group = useMemo(() => new THREE.Group(), []);
    const leaves = useMemo(() => {
      const geo = new THREE.PlaneGeometry(0.14, 0.11);
      const mats = palette.map(
        (c) =>
          new THREE.MeshBasicMaterial({
            color: c,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
          }),
      );
      return Array.from({ length: count }, () => {
        const m = new THREE.Mesh(geo, mats[0]);
        m.visible = false;
        group.add(m);
        return {
          m,
          life: 0,
          vy: 0,
          ph: Math.random() * 6.28,
          groundY,
        };
      });
    }, [count, group, palette, groundY]);

    const cursor = useRef(0);
    const autoAcc = useRef(0);

    const flutter = (x: number, y: number, z: number, n = 8) => {
      for (let i = 0; i < n; i++) {
        const L = leaves[cursor.current];
        cursor.current = (cursor.current + 1) % leaves.length;
        const mats = palette.map(
          (c) =>
            new THREE.MeshBasicMaterial({
              color: c,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
            }),
        );
        L.m.material = mats[(Math.random() * mats.length) | 0];
        L.m.position.set(
          x + (Math.random() - 0.5) * 1.6,
          y + Math.random() * 0.6,
          z + (Math.random() - 0.5) * 1.6,
        );
        L.m.visible = true;
        L.life = 1;
        L.vy = 0.55 + Math.random() * 0.4;
        L.groundY = groundY;
      }
    };

    useImperativeHandle(ref, () => ({ flutter }));

    useFrame(({ clock }, dt) => {
      const t = clock.elapsedTime;
      if (autoEvery > 0) {
        autoAcc.current += dt;
        if (autoAcc.current >= autoEvery) {
          autoAcc.current = 0;
          flutter(0, 1.8, 0, 10);
        }
      }
      for (const L of leaves) {
        if (L.life <= 0) continue;
        L.life -= dt * 0.4;
        if (L.m.position.y > L.groundY) {
          L.m.position.y = Math.max(L.groundY, L.m.position.y - L.vy * dt);
          L.m.position.x +=
            Math.sin(t * 3.2 + L.ph) * 0.5 * dt + WIND.x * 0.2 * dt;
          L.m.position.z +=
            Math.cos(t * 2.7 + L.ph) * 0.5 * dt + WIND.y * 0.2 * dt;
          L.m.rotation.set(
            Math.sin(t * 4 + L.ph) * 0.8,
            L.ph + t,
            Math.cos(t * 3 + L.ph) * 0.8,
          );
        } else {
          L.m.rotation.set(-Math.PI / 2 + 0.2, L.ph, 0);
        }
        const mat = L.m.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.min(1, L.life * 2.5) * 0.95;
        if (L.life <= 0) L.m.visible = false;
      }
    });

    return <primitive object={group} position={position} />;
  },
);
