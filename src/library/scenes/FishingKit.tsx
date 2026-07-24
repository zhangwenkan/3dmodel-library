"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WATER_LEVEL } from "../core/palette";
import { createBobberMesh } from "../props/Bobber";
import {
  sagForDistance,
  writeFishingLine,
} from "../props/FishingLine";
import { FishingRod } from "../props/FishingRod";
import { AmbientFishShadows } from "../props/FishShadow";

const LINE_N = 14;
const _tip = new THREE.Vector3();
const _bob = new THREE.Vector3();

export type FishingKitProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  anim?: boolean;
  shadows?: boolean;
  taut?: boolean;
};

/**
 * Shore fishing presentation: rod + sag line + bobber (+ optional fish shadows).
 * No bite/reel state machine.
 */
export function FishingKit({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  anim = true,
  shadows = true,
  taut = false,
}: FishingKitProps) {
  const tipLocal: [number, number, number] = [0.05, 1.42, 0.55];
  const bobBase: [number, number, number] = [0.2, WATER_LEVEL + 0.1, 2.55];

  const bobberRoot = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.Line>(null);

  const bobber = useMemo(() => createBobberMesh(), []);
  const { geo, pos } = useMemo(() => {
    const pos = new Float32Array(LINE_N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, pos };
  }, []);
  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: 0x5a3c28,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    [],
  );
  const line = useMemo(() => {
    const l = new THREE.Line(geo, mat);
    l.frustumCulled = false;
    l.renderOrder = 3;
    return l;
  }, [geo, mat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const bx = anim ? bobBase[0] + Math.sin(t * 0.9) * 0.04 : bobBase[0];
    const by = anim ? bobBase[1] + Math.sin(t * 2.1) * 0.02 : bobBase[1];
    const bz = anim ? bobBase[2] + Math.cos(t * 0.7) * 0.03 : bobBase[2];

    const br = bobberRoot.current;
    if (br) {
      br.position.set(bx, by, bz);
      if (anim) {
        br.rotation.z = Math.sin(t * 2.1) * 0.08;
      }
    }

    _tip.set(...tipLocal);
    _bob.set(bx, by, bz);
    const s = sagForDistance(_tip.distanceTo(_bob), taut);
    writeFishingLine(pos, _tip, _bob, s, LINE_N);
    geo.attributes.position.needsUpdate = true;
    if (lineRef.current) lineRef.current.visible = true;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.4, WATER_LEVEL + 0.01, 1.8]}
      >
        <circleGeometry args={[2.4, 36]} />
        <meshToonMaterial
          color={PALETTE.water.shallow}
          transparent
          opacity={0.9}
        />
      </mesh>
      <FishingRod position={[0, 0.15, 0]} />
      <primitive object={line} ref={lineRef} />
      <group ref={bobberRoot} position={bobBase}>
        <primitive object={bobber} />
      </group>
      {shadows && (
        <AmbientFishShadows
          center={[0.5, 2.0]}
          waterLevel={WATER_LEVEL + 0.18}
        />
      )}
    </group>
  );
}
