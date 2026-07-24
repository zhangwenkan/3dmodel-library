import * as THREE from "three";
import { SUN_POS } from "../core/palette";

export type EnvKey = {
  t: number;
  name: string;
  sun: { color: number; intensity: number; pos: THREE.Vector3 };
  hemi: { sky: number; ground: number; intensity: number };
  rim: { color: number; intensity: number };
  sky: { top: number; mid: number; bot: number };
  fog: { color: number; near: number; far: number };
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Day keyframes. t is fraction of a day: 0 = midnight, 0.5 = noon. */
export const ENV_KEYS: EnvKey[] = [
  {
    t: 0.0,
    name: "midnight",
    sun: { color: 0x8ea8d8, intensity: 0.45, pos: V(-34, 36, -18) },
    hemi: { sky: 0x2e3a5e, ground: 0x171a22, intensity: 0.42 },
    rim: { color: 0x6f83b8, intensity: 0.3 },
    sky: { top: 0x1b2152, mid: 0x28356e, bot: 0x2a4571 },
    fog: { color: 0x232c50, near: 55, far: 300 },
  },
  {
    t: 0.22,
    name: "sunrise",
    sun: { color: 0xffc287, intensity: 1.8, pos: V(58, 10, 24) },
    hemi: { sky: 0xe8d6c8, ground: 0x77604a, intensity: 0.5 },
    rim: { color: 0xffb080, intensity: 0.85 },
    sky: { top: 0x6f9fc4, mid: 0xf6c690, bot: 0xffe0b0 },
    fog: { color: 0xf6cfa4, near: 62, far: 310 },
  },
  {
    t: 0.5,
    name: "noon",
    sun: {
      color: 0xffd9a0,
      intensity: 2.75,
      pos: new THREE.Vector3(SUN_POS.x, SUN_POS.y, SUN_POS.z),
    },
    hemi: { sky: 0xcfe0e8, ground: 0x8a6a4a, intensity: 0.55 },
    rim: { color: 0xffc990, intensity: 0.9 },
    sky: { top: 0x7fb5d3, mid: 0xf3cf96, bot: 0xffe8c4 },
    fog: { color: 0xf9ddb4, near: 70, far: 340 },
  },
  {
    t: 0.78,
    name: "sunset",
    sun: { color: 0xff9d6e, intensity: 2.1, pos: V(-58, 11, 26) },
    hemi: { sky: 0xeeb2cc, ground: 0x8d6f80, intensity: 0.62 },
    rim: { color: 0xff9fae, intensity: 1.0 },
    sky: { top: 0x5d76ac, mid: 0xff9e58, bot: 0xffc784 },
    fog: { color: 0xedb0a8, near: 60, far: 315 },
  },
  {
    t: 0.865,
    name: "dusk",
    sun: { color: 0xb49be0, intensity: 1.05, pos: V(-50, 20, 4) },
    hemi: { sky: 0x9a8cc8, ground: 0x564c6a, intensity: 0.56 },
    rim: { color: 0xd9a0c8, intensity: 0.6 },
    sky: { top: 0x3d4a86, mid: 0x8a6aa8, bot: 0xc98ba0 },
    fog: { color: 0x9d88b4, near: 58, far: 300 },
  },
];

export function locateKey(tod: number) {
  let i = 0;
  for (let j = 0; j < ENV_KEYS.length; j++) if (tod >= ENV_KEYS[j].t) i = j;
  const a = ENV_KEYS[i];
  const b = ENV_KEYS[(i + 1) % ENV_KEYS.length];
  let span = b.t - a.t;
  if (span <= 0) span += 1;
  let local = tod - a.t;
  if (local < 0) local += 1;
  return { a, b, k: span > 1e-6 ? local / span : 0 };
}

/** 0 by day → 1 by night, soft dawn/dusk. */
export function nightOf(tod: number) {
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const day = Math.min(
    clamp01((tod - 0.15) / 0.1),
    clamp01((0.88 - tod) / 0.1),
  );
  return 1 - day;
}

export function timeLabel(tod: number) {
  const h = Math.floor(tod * 24);
  const m = Math.floor((tod * 24 - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
