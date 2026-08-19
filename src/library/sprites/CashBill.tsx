"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS } from "../core/toon";

export type CashBillProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Bill color theme. Default green (#5a8a4a). */
  color?: string;
};

/** Cartoon banknote — toon plane with canvas-drawn bill face. */
export function CashBill({
  position = [0, 0.5, 0],
  rotationY = 0,
  scale = 1,
  color = "#5a8a4a",
}: CashBillProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const texture = useMemo(() => {
    const cvs = document.createElement("canvas");
    cvs.width = 256;
    cvs.height = 160;
    const ctx = cvs.getContext("2d")!;

    // Bill background
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 160);

    // Border
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 144);

    // Inner border
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, 224, 128);

    // Central circle (portrait placeholder)
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.arc(128, 80, 36, 0, Math.PI * 2);
    ctx.fill();

    // $ symbol
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 128, 82);

    // Corner numbers
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillText("100", 30, 28);
    ctx.fillText("100", 226, 132);

    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [color]);

  const material = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        map: texture,
        gradientMap: GRADIENTS.g3,
        side: THREE.DoubleSide,
      }),
    [texture],
  );

  // Gentle flutter
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5) * 0.06;
    }
  });

  return (
    <mesh
      ref={meshRef}
      material={material}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      castShadow
    >
      <planeGeometry args={[0.5, 0.31]} />
    </mesh>
  );
}
