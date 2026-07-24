"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type SoilBedProps = {
  position?: [number, number, number];
  rotationY?: number;
  wet?: boolean;
};

const DRY = "#7a5334";
const WET = "#4e3421";

export function SoilBed({
  position = [0, 0, 0],
  rotationY = 0,
  wet = false,
}: SoilBedProps) {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const mat = new THREE.MeshToonMaterial({
      color: wet ? WET : DRY,
      gradientMap: GRADIENTS.g3,
    });
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.3, 1.15), mat);
    bed.position.y = 0.1;
    bed.receiveShadow = true;
    outlined(g, bed, 0.022);
    return g;
  }, [wet]);

  return (
    <primitive object={group} position={position} rotation={[0, rotationY, 0]} />
  );
}
