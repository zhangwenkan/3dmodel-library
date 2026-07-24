"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WIND } from "../core/palette";
import { mulberry32 } from "../core/rng";
import { GRADIENTS, outlined } from "../core/toon";

function discTexture(stops: [number, string][]) {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 128;
  const ctx = cvs.getContext("2d")!;
  const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  for (const [o, c] of stops) grd.addColorStop(o, c);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cvs);
}

const fract = (v: number) => v - Math.floor(v);
const hash = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);

const FLAME_PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.55, 0.05],
  [0.92, 0.2],
  [1.0, 0.4],
  [0.85, 0.62],
  [0.55, 0.8],
  [0.24, 0.93],
  [0.0, 1.0],
];

export type CampfireProps = {
  position?: [number, number, number];
  seed?: number;
  /** Include sitting log bench. */
  withBench?: boolean;
};

export function Campfire({
  position = [0, 0, 0],
  seed = 777,
  withBench = true,
}: CampfireProps) {
  const group = useMemo(() => {
    const rnd = mulberry32(seed);
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    const g = new THREE.Group();
    const logMat = toon("#5e3f28");
    const charMat = toon("#2e2620");
    const stoneMat = toon("#8f8478");

    // stone ring
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.3;
      const s = 0.11 + rnd() * 0.06;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.55, s * 0.4, Math.sin(a) * 0.55);
      stone.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      stone.scale.set(s, s * 0.7, s);
      stone.castShadow = true;
      outlined(g, stone, 0.02);
    }

    // star fire-lay logs
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3 + (rnd() - 0.5) * 0.22;
      const L = 0.58 + rnd() * 0.1;
      const yIn = 0.155 + rnd() * 0.02;
      const yOut = 0.065 + (i % 2) * 0.045;
      const tilt = Math.atan2(yIn - yOut, L);
      const holder = new THREE.Group();
      holder.position.set(
        Math.cos(a) * 0.42,
        (yIn + yOut) / 2,
        Math.sin(a) * 0.42,
      );
      holder.rotation.y = -a;
      holder.rotation.z = -Math.PI / 2 - tilt;
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052 + rnd() * 0.012, 0.042, L, 6),
        logMat,
      );
      log.castShadow = true;
      outlined(holder, log, 0.018);
      const charLen = L * 0.34;
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.056, charLen, 6),
        charMat,
      );
      sleeve.position.y = -(L - charLen) / 2 - 0.004;
      holder.add(sleeve);
      const seam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.058, 0.028, 6),
        new THREE.MeshBasicMaterial({ color: "#ff8a3d" }),
      );
      seam.position.y = -(L / 2) + charLen + 0.014;
      holder.add(seam);
      g.add(holder);
    }

    // coal mound
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), charMat);
    mound.position.y = 0.055;
    mound.scale.y = 0.5;
    g.add(mound);
    const COALS: [number, number, number, number, string][] = [
      [0.0, 0.115, 0.02, 0.085, "#ffd977"],
      [0.14, 0.085, 0.09, 0.075, "#ff7a30"],
      [-0.13, 0.075, 0.1, 0.07, "#ff7a30"],
      [0.05, 0.07, -0.15, 0.075, "#e84b2c"],
      [-0.1, 0.06, -0.09, 0.065, "#e84b2c"],
      [0.17, 0.055, -0.05, 0.06, "#2e2620"],
      [-0.17, 0.05, 0.01, 0.058, "#2e2620"],
    ];
    for (const [cx, cy, cz, cr, cc] of COALS) {
      const coal = new THREE.Mesh(
        new THREE.DodecahedronGeometry(cr, 0),
        cc === "#2e2620"
          ? charMat
          : new THREE.MeshBasicMaterial({ color: cc }),
      );
      coal.position.set(cx, cy, cz);
      coal.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      coal.scale.y = 0.65;
      g.add(coal);
    }

    // flame layers
    const flame = new THREE.Group();
    flame.position.y = 0.1;
    flame.name = "flame";
    const layers: {
      mesh: THREE.Group;
      ph: number;
      x0: number;
      tilt: number;
    }[] = [];
    const drop = (
      r: number,
      h: number,
      color: string,
      y: number,
      ph: number,
      opts: { back?: boolean; outline?: boolean; x?: number; tilt?: number } = {},
    ) => {
      const pts = FLAME_PROFILE.map(
        ([a, b]) => new THREE.Vector2(a * r, b * h),
      );
      const wrap = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 8),
        new THREE.MeshBasicMaterial({
          color,
          side: opts.back ? THREE.BackSide : THREE.FrontSide,
        }),
      );
      wrap.add(mesh);
      if (opts.outline) {
        const line = new THREE.Mesh(
          mesh.geometry,
          new THREE.MeshBasicMaterial({
            color: "#3a2417",
            side: THREE.BackSide,
          }),
        );
        line.scale.setScalar(1.07);
        line.position.y = -0.012;
        wrap.add(line);
      }
      wrap.position.set(opts.x ?? 0, y, 0);
      wrap.rotation.z = opts.tilt ?? 0;
      flame.add(wrap);
      layers.push({
        mesh: wrap,
        ph,
        x0: opts.x ?? 0,
        tilt: opts.tilt ?? 0,
      });
    };
    drop(0.36, 1.0, "#e84b2c", 0.0, 0.0, { back: true, outline: true });
    drop(0.22, 0.6, "#ff9d3f", 0.05, 2.1, { back: true });
    drop(0.115, 0.32, "#ffd977", 0.075, 4.2);
    drop(0.085, 0.3, "#e84b2c", 0.03, 1.1, { x: 0.3, tilt: -0.42 });
    drop(0.07, 0.24, "#e84b2c", 0.06, 3.6, { x: -0.27, tilt: 0.4 });
    g.add(flame);
    (g as THREE.Object3D & { userData: Record<string, unknown> }).userData.layers =
      layers;

    // sitting log
    if (withBench) {
      const bench = new THREE.Group();
      bench.position.set(1.62, 0, 0);
      bench.rotation.y = -Math.PI / 2;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.155, 0.17, 1.35, 7),
        logMat,
      );
      trunk.rotation.z = Math.PI / 2;
      trunk.position.y = 0.15;
      trunk.castShadow = true;
      outlined(bench, trunk, 0.02);
      const endMat = toon("#c9a97b");
      for (const s of [-1, 1]) {
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.146, 0.146, 0.03, 7),
          endMat,
        );
        cap.rotation.z = Math.PI / 2;
        cap.position.set(s * 0.675, 0.15, 0);
        bench.add(cap);
      }
      g.add(bench);
    }

    // ground glow
    const glowMat = new THREE.MeshBasicMaterial({
      map: discTexture([
        [0, "rgba(255,170,90,0.55)"],
        [0.45, "rgba(255,140,70,0.26)"],
        [1, "rgba(255,120,60,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      opacity: 0.34,
    });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(2.1, 24), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.08;
    glow.renderOrder = 2;
    glow.name = "glow";
    g.add(glow);

    // lights
    const light = new THREE.PointLight(0xff9c4d, 2.2, 24, 2);
    light.position.set(0, 1.0, 0);
    light.name = "fireLight";
    g.add(light);
    const coalLight = new THREE.PointLight(0xff8a3d, 1.3, 3.6, 2);
    coalLight.position.set(0, 0.3, 0);
    coalLight.name = "coalLight";
    g.add(coalLight);

    // embers
    const EN = 20;
    const ePos = new Float32Array(EN * 3);
    const eSeed = Array.from({ length: EN }, () => ({
      spd: 0.45 + rnd() * 0.55,
      off: rnd() * 1.7,
      ph: rnd() * 6.28,
      rot: 1.5 + rnd() * 2.5,
      rad: 0.1 + rnd() * 0.14,
    }));
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
    const embers = new THREE.Points(
      eGeo,
      new THREE.PointsMaterial({
        color: 0xffb066,
        size: 0.055,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    embers.position.y = 0.3;
    embers.frustumCulled = false;
    embers.name = "embers";
    g.add(embers);

    // smoke puffs
    const smokeTex = discTexture([
      [0, "rgba(190,198,214,0.5)"],
      [0.6, "rgba(190,198,214,0.18)"],
      [1, "rgba(190,198,214,0)"],
    ]);
    const puffs: { s: THREE.Sprite; m: THREE.SpriteMaterial; off: number; ph: number }[] =
      [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const s = new THREE.Sprite(m);
      s.renderOrder = 3;
      g.add(s);
      puffs.push({ s, m, off: i / 5, ph: rnd() * 6.28 });
    }

    g.userData = {
      ...g.userData,
      layers,
      ePos,
      eSeed,
      eGeo,
      puffs,
      glowMat,
      light,
      coalLight,
      flame,
      EN,
    };
    return g;
  }, [seed, withBench]);

  const root = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const ud = group.userData as {
      layers: { mesh: THREE.Group; ph: number; x0: number; tilt: number }[];
      ePos: Float32Array;
      eSeed: { spd: number; off: number; ph: number; rot: number; rad: number }[];
      eGeo: THREE.BufferGeometry;
      puffs: { s: THREE.Sprite; m: THREE.SpriteMaterial; off: number; ph: number }[];
      glowMat: THREE.MeshBasicMaterial;
      light: THREE.PointLight;
      coalLight: THREE.PointLight;
      flame: THREE.Group;
      EN: number;
    };
    if (!ud?.layers) return;

    const f =
      Math.sin(t * 11.3) * 0.5 +
      Math.sin(t * 17.7 + 1.3) * 0.3 +
      Math.sin(t * 5.1 + 2.2) * 0.2;
    const seg = Math.floor(t / 2.4);
    const p = t / 2.4 - seg;
    const flare =
      (hash(seg) > 0.55 ? hash(seg + 17.3) : 0) * Math.exp(-5.5 * p);

    ud.light.intensity = 2.15 + f * 0.5 + flare * 1.15;
    ud.coalLight.intensity = 1.25 + f * 0.35 + flare * 0.75;
    ud.glowMat.opacity = 0.34 + f * 0.08 + flare * 0.12;

    ud.layers.forEach((L, i) => {
      const s =
        1 +
        Math.sin(t * (6.4 + i * 2.3) + L.ph) * (0.09 + i * 0.045) +
        flare * 0.2;
      L.mesh.scale.set(1 - (s - 1) * 0.55, s, 1 - (s - 1) * 0.55);
      L.mesh.position.x = L.x0 + Math.sin(t * (2.0 + i * 0.7) + L.ph) * 0.035;
      L.mesh.position.z = Math.cos(t * (1.6 + i * 0.6) + L.ph) * 0.035;
      L.mesh.rotation.z = L.tilt + Math.sin(t * (5.0 + i * 1.1) + L.ph) * 0.05;
    });
    ud.flame.rotation.z = Math.sin(t * 1.8) * 0.045;
    ud.flame.rotation.x = Math.cos(t * 2.3) * 0.045;
    ud.flame.rotation.y = Math.sin(t * 0.9) * 0.3;

    for (let i = 0; i < ud.EN; i++) {
      const s = ud.eSeed[i];
      const life = (t * s.spd + s.off) % 1.7;
      const a = s.ph + t * s.rot;
      const r = 0.1 + life * s.rad;
      ud.ePos[i * 3] = Math.cos(a) * r;
      ud.ePos[i * 3 + 1] = 0.3 + life * 1.35;
      ud.ePos[i * 3 + 2] = Math.sin(a) * r;
    }
    ud.eGeo.attributes.position.needsUpdate = true;

    const wx = WIND.x;
    const wz = WIND.y;
    for (const q of ud.puffs) {
      const life = fract(t * 0.14 + q.off);
      const drift = 0.4 + life * 1.7;
      q.s.position.set(
        wx * drift * 0.5 + Math.sin(t * 0.6 + q.ph) * 0.12,
        1.05 + life * 3.0,
        wz * drift * 0.5 + Math.cos(t * 0.5 + q.ph) * 0.12,
      );
      q.m.opacity = Math.sin(Math.PI * life) * 0.16;
      const sc = 0.5 + life * 1.5;
      q.s.scale.set(sc, sc, 1);
    }
  });

  return <primitive ref={root} object={group} position={position} />;
}
