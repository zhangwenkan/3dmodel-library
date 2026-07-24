import * as THREE from "three";

const damp = (a: number, b: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));

export type ExplorerPose =
  | "idle"
  | "walk"
  | "swim"
  | "sit"
  | "lounge"
  | "perch"
  | "tend"
  | "sprinkle"
  | "lift"
  | "aim"
  | "cast"
  | "wait"
  | "hook"
  | "reel"
  | "celebrate";

export type ExplorerPoseParts = {
  rig: THREE.Group;
  headG: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
};

export type PoseOpts = {
  /** cast progress 0→1 */
  k?: number;
  /** reel tug 0→1 */
  tug?: number;
};

/** Rest height so shoe soles sit on the ground. */
const BASE = 0.07;

/** Apply a presentation pose to explorer limb groups. */
export function applyExplorerPose(
  parts: ExplorerPoseParts,
  pose: ExplorerPose,
  t: number,
  dt: number,
  opts: PoseOpts = {},
) {
  const { rig, headG, armL, armR, legL, legR } = parts;
  const d = Math.min(Math.max(dt || 1 / 60, 1 / 240), 0.08);
  const k = opts.k ?? 0;
  const tug = opts.tug ?? 0;

  switch (pose) {
    case "walk": {
      const walk = t * 9;
      const sw = Math.sin(walk);
      rig.rotation.x = damp(rig.rotation.x, 0.06, 8, d);
      rig.position.y = BASE + Math.abs(Math.sin(walk)) * 0.06;
      legL.rotation.x = sw * 0.7;
      legR.rotation.x = -sw * 0.7;
      armL.rotation.x = -sw * 0.55;
      armR.rotation.x = sw * 0.55;
      legL.rotation.z = 0;
      legR.rotation.z = 0;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "swim": {
      const swimP = t * 5;
      rig.rotation.x = damp(rig.rotation.x, 0.55, 6, d);
      rig.position.y = damp(rig.position.y, BASE - 0.05, 6, d);
      armL.rotation.x = Math.sin(swimP) * 1.1 - 0.4;
      armR.rotation.x = Math.sin(swimP + Math.PI) * 1.1 - 0.4;
      legL.rotation.x = Math.sin(swimP + Math.PI) * 0.35;
      legR.rotation.x = Math.sin(swimP) * 0.35;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      legL.rotation.z = 0;
      legR.rotation.z = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "sit":
      rig.position.y = 0.05;
      rig.rotation.x = 0;
      rig.rotation.z = 0;
      legL.rotation.x = -1.3;
      legR.rotation.x = -1.3;
      armL.rotation.x = 0.25;
      armR.rotation.x = 0.25;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      headG.rotation.x = 0;
      break;
    case "lounge":
      rig.position.y = 0.02 + Math.sin(t * 1.4) * 0.008;
      rig.rotation.x = -0.8;
      rig.rotation.z = 0;
      legL.rotation.x = -0.62;
      legR.rotation.x = -0.7;
      armL.rotation.x = -0.32;
      armR.rotation.x = -0.24;
      armL.rotation.z = 0.3;
      armR.rotation.z = -0.3;
      headG.rotation.x = 0.22;
      break;
    case "perch":
      rig.position.y = 0.03 + Math.sin(t * 1.5) * 0.007;
      rig.rotation.x = 0.06;
      rig.rotation.z = 0;
      legL.rotation.x = -1.02;
      legR.rotation.x = -0.92;
      armL.rotation.x = -0.5;
      armR.rotation.x = -0.46;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      headG.rotation.x = -0.05;
      break;
    case "tend": {
      rig.rotation.x = 0.52;
      rig.position.y = BASE - 0.17;
      armL.rotation.x = -1.0;
      armR.rotation.x = -1.0;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "sprinkle": {
      rig.rotation.x = 0.26;
      rig.position.y = BASE;
      armR.rotation.x = -1.05 + Math.sin(t * 9) * 0.07;
      armL.rotation.x = 0.1;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "lift": {
      rig.rotation.x = -0.1;
      rig.position.y = BASE;
      armL.rotation.x = -2.75;
      armR.rotation.x = -2.75;
      armL.rotation.z = 0;
      armR.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "aim": {
      armR.rotation.x = damp(armR.rotation.x, -2.5, 10, d);
      armL.rotation.x = damp(armL.rotation.x, -0.5, 10, d);
      rig.rotation.x = damp(rig.rotation.x, -0.06, 10, d);
      rig.position.y = damp(rig.position.y, BASE, 10, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "cast": {
      // armR.rotation.x = -2.5 + 1.55 * min(k*1.15, 1)
      const ck = Math.min(Math.max(k, 0), 1);
      armR.rotation.x = -2.5 + 1.55 * Math.min(ck * 1.15, 1);
      armL.rotation.x = damp(armL.rotation.x, 0.0, 12, d);
      rig.rotation.x = 0.16 * Math.min(ck * 1.3, 1);
      rig.position.y = damp(rig.position.y, BASE, 12, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "wait": {
      armR.rotation.x = damp(armR.rotation.x, -1.05, 6, d);
      armL.rotation.x = damp(armL.rotation.x, 0.12, 6, d);
      rig.rotation.x = damp(rig.rotation.x, 0.05, 6, d);
      rig.position.y = damp(rig.position.y, BASE, 6, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "hook": {
      armR.rotation.x = damp(armR.rotation.x, -1.7, 22, d);
      armL.rotation.x = damp(armL.rotation.x, -0.4, 18, d);
      rig.rotation.x = damp(rig.rotation.x, -0.14, 18, d);
      rig.position.y = damp(rig.position.y, BASE, 14, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    case "reel": {
      armR.rotation.x = damp(armR.rotation.x, -1.35 - tug * 0.2, 12, d);
      armL.rotation.x = -1.05 + Math.sin(t * 11) * 0.28;
      rig.rotation.x = damp(rig.rotation.x, -0.06 - tug * 0.16, 10, d);
      rig.rotation.z = Math.sin(t * 17) * 0.02 * tug;
      rig.position.y = damp(rig.position.y, BASE, 12, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      break;
    }
    case "celebrate": {
      armR.rotation.x = damp(armR.rotation.x, -2.7, 12, d);
      armL.rotation.x = damp(armL.rotation.x, -2.7, 12, d);
      rig.rotation.x = damp(rig.rotation.x, -0.12, 10, d);
      rig.position.y = damp(rig.position.y, BASE, 10, d);
      armR.rotation.z = 0;
      armL.rotation.z = 0;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headG.rotation.x = 0;
      rig.rotation.z = 0;
      break;
    }
    default: {
      // non-moving idle
      const breath = Math.sin(t * 1.8) * 0.012;
      rig.rotation.x = damp(rig.rotation.x, 0, 8, d);
      rig.position.y = damp(rig.position.y, BASE, 8, d) + breath;
      legL.rotation.x = damp(legL.rotation.x, 0, 8, d);
      legR.rotation.x = damp(legR.rotation.x, 0, 8, d);
      armL.rotation.x = damp(armL.rotation.x, 0.05, 8, d);
      armR.rotation.x = damp(armR.rotation.x, 0.05, 8, d);
      armL.rotation.z = damp(armL.rotation.z, 0, 8, d);
      armR.rotation.z = damp(armR.rotation.z, 0, 8, d);
      legL.rotation.z = damp(legL.rotation.z, 0, 8, d);
      legR.rotation.z = damp(legR.rotation.z, 0, 8, d);
      headG.rotation.x = 0;
      rig.rotation.z = 0;
    }
  }
}

export const FISHING_POSE_CYCLE: ExplorerPose[] = [
  "aim",
  "cast",
  "wait",
  "hook",
  "reel",
  "celebrate",
];
