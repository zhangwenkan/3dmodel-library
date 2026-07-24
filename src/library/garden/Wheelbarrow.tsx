"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type WheelbarrowProps = {
  position?: [number, number, number];
  rotationY?: number;
};

export function Wheelbarrow({
  position = [0, 0, 0],
  rotationY = 0,
}: WheelbarrowProps) {
  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const wb = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.46), toon("#b3663f"));
    tray.position.set(0.02, 0.37, 0);
    tray.rotation.z = -0.05;
    tray.castShadow = true;
    outlined(wb, tray, 0.016);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.54), toon("#8a5f38"));
    rim.position.set(0.02, 0.47, 0);
    rim.rotation.z = -0.05;
    outlined(wb, rim, 0.012);
    const soil = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 9), toon("#7a5334"));
    soil.position.set(0.02, 0.5, 0);
    soil.scale.set(1.5, 0.55, 0.95);
    outlined(wb, soil, 0.014);
    const tHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6),
      toon("#e0563e"),
    );
    tHandle.position.set(0.14, 0.66, 0.06);
    tHandle.rotation.z = -0.5;
    outlined(wb, tHandle, 0.008);
    const tBlade = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), toon("#7a8a99"));
    tBlade.position.set(0.07, 0.56, 0.06);
    tBlade.rotation.z = 2.6;
    outlined(wb, tBlade, 0.008);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.06, 12),
      toon("#5b4636"),
    );
    wheel.position.set(0.44, 0.15, 0);
    wheel.rotation.x = Math.PI / 2;
    outlined(wb, wheel, 0.014);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 7), toon("#c9a97a"));
    hub.position.set(0.44, 0.15, 0);
    wb.add(hub);
    for (const sz of [-1, 1] as const) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.026, 0.28, 5),
        toon("#8a5f38"),
      );
      leg.position.set(-0.24, 0.14, sz * 0.17);
      wb.add(leg);
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5),
        toon("#c9a97a"),
      );
      handle.position.set(-0.52, 0.42, sz * 0.18);
      handle.rotation.z = 1.32;
      outlined(wb, handle, 0.008);
    }
    return wb;
  }, []);

  return (
    <primitive object={group} position={position} rotation={[0, rotationY, 0]} />
  );
}
