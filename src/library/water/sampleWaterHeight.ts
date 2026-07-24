import * as THREE from "three";

/**
 * JS mirror of the ocean vertex-shader Gerstner waves (keep in sync with Ocean shaders).
 * Returns vertical surface displacement at (x, z) — used to float boats / swimmers.
 */
const WAVES = [
  { dir: new THREE.Vector2(1, 0.25).normalize(), A: 0.13, L: 30, SP: 1.1 },
  { dir: new THREE.Vector2(-0.6, 1).normalize(), A: 0.075, L: 16, SP: 1.4 },
  { dir: new THREE.Vector2(0.4, -0.9).normalize(), A: 0.05, L: 9.5, SP: 1.8 },
  { dir: new THREE.Vector2(1, 0.9).normalize(), A: 0.035, L: 6, SP: 2.2 },
] as const;

export function sampleWaterHeight(x: number, z: number, t: number): number {
  let y = 0;
  for (const w of WAVES) {
    const k = 6.2831853 / w.L;
    const om = w.SP * k;
    y += w.A * Math.sin(k * (w.dir.x * x + w.dir.y * z) - om * t);
  }
  return y;
}
