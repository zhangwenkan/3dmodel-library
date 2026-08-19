"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type MusicNoteProps = {
  position?: [number, number, number];
  scale?: number;
  /** Note variant: "eighth" (♪) or "beamed" (♫). */
  variant?: "eighth" | "beamed";
  /** Note color. */
  color?: string;
  /** Bob animation. Default true. */
  bob?: boolean;
};

/** Cartoon music note sprite — billboard plane with canvas-drawn note. */
export function MusicNote({
  position = [0, 1, 0],
  scale = 0.3,
  variant = "eighth",
  color = "#3a3a3a",
  bob = true,
}: MusicNoteProps) {
  const ref = useRef<THREE.Sprite>(null);
  const baseY = position[1];

  const texture = useMemo(() => {
    const size = 128;
    const cvs = document.createElement("canvas");
    cvs.width = cvs.height = size;
    const ctx = cvs.getContext("2d")!;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    if (variant === "eighth") {
      // Note head (tilted ellipse)
      ctx.save();
      ctx.translate(40, 88);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stem
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(56, 88);
      ctx.lineTo(56, 32);
      ctx.stroke();

      // Flag
      ctx.beginPath();
      ctx.moveTo(56, 32);
      ctx.quadraticCurveTo(82, 38, 76, 60);
      ctx.quadraticCurveTo(74, 48, 56, 48);
      ctx.fill();
    } else {
      // Beamed (two notes connected)
      ctx.lineWidth = 5;
      ctx.lineCap = "round";

      // Two note heads
      for (const x of [36, 76] as const) {
        ctx.save();
        ctx.translate(x, 88);
        ctx.rotate(-0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Two stems
      ctx.beginPath();
      ctx.moveTo(50, 88);
      ctx.lineTo(50, 32);
      ctx.moveTo(90, 88);
      ctx.lineTo(90, 32);
      ctx.stroke();

      // Beam connecting stems
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(48, 30);
      ctx.lineTo(92, 30);
      ctx.lineTo(92, 42);
      ctx.lineTo(48, 42);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [variant, color]);

  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
      }),
    [texture],
  );

  useFrame(({ clock }) => {
    if (bob && ref.current) {
      ref.current.position.y = baseY + Math.sin(clock.elapsedTime * 2) * 0.08;
    }
  });

  return (
    <sprite ref={ref} material={material} position={position} scale={[scale, scale, scale]} />
  );
}
