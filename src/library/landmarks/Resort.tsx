"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WATER_LEVEL } from "../core/palette";
import { GRADIENTS, outlined } from "../core/toon";

export type ResortProps = {
  /** World position of the resort / islet centre. */
  position?: [number, number, number];
  /** Overall yaw of the layout. */
  rotationY?: number;
  /** Shop open (wares + Finn + guests). Default open. */
  open?: boolean;
  /** Water height for circling fins (local Y). */
  waterLevel?: number;
};

const BULB_COLS = ["#ffb3c1", "#ffd76e", "#8ce0cc", "#c9b8ff", "#f2937f"];

function makeGlowTex() {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 64;
  const c = cvs.getContext("2d")!;
  const rg = c.createRadialGradient(32, 32, 2, 32, 32, 30);
  rg.addColorStop(0, "rgba(255,255,255,0.9)");
  rg.addColorStop(0.4, "rgba(255,255,255,0.32)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cvs);
}

/**
 * Shark Cove Resort visuals: beach chairs, parasols, ice-cream cart,
 * Finn's shack, Finn the shark-boy, plush guest, festoon lights, friendly fins.
 */
export function Resort({
  position = [0, 0, 0],
  rotationY = 0,
  open = true,
  waterLevel = WATER_LEVEL,
}: ResortProps) {
  const finnRigRef = useRef<THREE.Group>(null);
  const finnArmsRef = useRef<{ armL: THREE.Group; armR: THREE.Group } | null>(
    null,
  );
  const plushRef = useRef<THREE.Group>(null);
  const finRefs = useRef<
    { g: THREE.Group; r: number; speed: number; ph: number; dir: number }[]
  >([]);

  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });

    // striped fabric: n slats along width, optional cream lining under awnings
    function stripes(
      w: number,
      h: number,
      d: number,
      colA: string,
      colB: string,
      n = 5,
      lined = false,
    ) {
      const g = new THREE.Group();
      const slat = w / n;
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(slat * 1.02, h, d),
          toon(i % 2 ? colB : colA),
        );
        m.position.x = -w / 2 + slat * (i + 0.5);
        m.castShadow = true;
        g.add(m);
      }
      if (lined) {
        const lin = new THREE.MeshToonMaterial({
          color: "#f6ecd6",
          gradientMap: GRADIENTS.g4,
        });
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(w * 1.005, h * 0.55, d * 0.99),
          lin,
        );
        m.position.y = -h * 0.6;
        g.add(m);
      }
      return g;
    }

    const root = new THREE.Group();
    // Local layout offsets (sand plane at y=0)
    const CHAIR_COLS: [string, string][] = [
      ["#fff6e4", "#e07a6e"],
      ["#fff6e4", "#2fa3b0"],
      ["#fff6e4", "#e8b93c"],
    ];

    function beachChair(
      dx: number,
      dz: number,
      yaw: number,
      cols: [string, string],
    ) {
      const g = new THREE.Group();
      g.position.set(dx, 0, dz);
      g.rotation.y = yaw;
      const wood = toon("#b07a48");
      for (const sx of [-1, 1] as const) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.08, 1.7),
          wood,
        );
        rail.position.set(sx * 0.42, 0.34, 0);
        rail.castShadow = true;
        outlined(g, rail, 0.015);
        for (const sz of [-0.7, 0.65] as const) {
          const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.05, 0.34, 6),
            wood,
          );
          leg.position.set(sx * 0.42, 0.17, sz);
          g.add(leg);
        }
      }
      const seat = stripes(0.86, 0.06, 1.1, cols[0], cols[1], 5);
      seat.position.set(0, 0.38, 0.25);
      g.add(seat);
      const back = stripes(0.86, 0.06, 0.85, cols[0], cols[1], 5);
      back.position.set(0, 0.62, -0.62);
      back.rotation.x = -1.05;
      g.add(back);
      root.add(g);
      return g;
    }

    const chairB = beachChair(-1.6, 6.6, 2.9, CHAIR_COLS[1]);
    beachChair(-4.4, 4.8, 2.5, CHAIR_COLS[0]);
    beachChair(-6.6, 2.2, 2.2, CHAIR_COLS[2]);

    // parasols
    function parasol(dx: number, dz: number, lean: number) {
      const g = new THREE.Group();
      g.position.set(dx, 0, dz);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 2.5, 7),
        toon("#e8dcc2"),
      );
      pole.position.y = 1.25;
      pole.rotation.z = lean;
      outlined(g, pole, 0.015);
      const top = new THREE.Group();
      top.position.set(Math.sin(lean) * -2.1, 2.35, 0);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.35, 0.55, 10),
        toon("#e07a6e"),
      );
      cone.castShadow = true;
      outlined(top, cone, 0.03);
      const trim = new THREE.Mesh(
        new THREE.ConeGeometry(0.62, 0.3, 10),
        toon("#fff6e4"),
      );
      trim.position.y = 0.2;
      outlined(top, trim, 0.02);
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        toon("#e8b93c"),
      );
      tip.position.y = 0.36;
      top.add(tip);
      g.add(top);
      root.add(g);
    }
    parasol(-3.1, 5.9, 0.14);
    parasol(-7.6, 3.4, -0.1);

    // ice-cream cart
    const cartG = new THREE.Group();
    cartG.position.set(1.2, 0, -4.8);
    cartG.rotation.y = -0.5;
    {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.85, 0.95),
        toon("#fff9ee"),
      );
      body.position.y = 0.75;
      body.castShadow = true;
      outlined(cartG, body, 0.03);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(1.56, 0.1, 1.0),
        toon("#2fa3b0"),
      );
      lid.position.y = 1.22;
      outlined(cartG, lid, 0.02);
      for (const sx of [-0.45, 0.45] as const) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.26, 0.09, 12),
          toon("#b07a48"),
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(sx, 0.26, 0.52);
        outlined(cartG, wheel, 0.02);
      }
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6),
        toon("#b07a48"),
      );
      handle.rotation.z = Math.PI / 2;
      handle.position.set(-0.95, 0.9, 0);
      cartG.add(handle);
      for (const sx of [-0.7, 0.7] as const) {
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6),
          toon("#e8dcc2"),
        );
        pole.position.set(sx, 1.8, -0.4);
        cartG.add(pole);
      }
      const awn = stripes(1.7, 0.06, 0.9, "#fff6e4", "#e07a6e", 6, true);
      awn.position.set(0, 2.4, -0.32);
      awn.rotation.x = 0.18;
      cartG.add(awn);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.55, 9),
        toon("#e8c27a"),
      );
      cone.rotation.x = Math.PI;
      cone.position.set(0.45, 1.55, 0.1);
      outlined(cartG, cone, 0.02);
      (["#f6b8c4", "#fff2da", "#8ce0cc"] as const).forEach((c, i) => {
        const scoop = new THREE.Mesh(
          new THREE.SphereGeometry(0.2 - i * 0.03, 10, 8),
          toon(c),
        );
        scoop.position.set(0.45, 1.9 + i * 0.26, 0.1);
        outlined(cartG, scoop, 0.02);
      });
      root.add(cartG);
    }

    // Finn's shack
    const shackG = new THREE.Group();
    shackG.position.set(4.8, 0, -0.4);
    shackG.rotation.y = -Math.PI / 2;
    {
      const wood = toon("#c9a26a");
      const woodDk = toon("#8a5f38");
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.85, 0.8),
        wood,
      );
      counter.position.y = 0.425;
      counter.castShadow = true;
      outlined(shackG, counter, 0.035);
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.62, 0.05),
        toon("#f0e3c8"),
      );
      apron.position.set(0, 0.46, 0.42);
      outlined(shackG, apron, 0.02);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.1, 0.95),
        woodDk,
      );
      top.position.y = 0.95;
      outlined(shackG, top, 0.02);
      for (const sx of [-1.2, 1.2] as const) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.07, 2.5, 7),
          woodDk,
        );
        post.position.set(sx, 1.25, -0.3);
        post.castShadow = true;
        outlined(shackG, post, 0.02);
      }
      const awn = stripes(3.0, 0.07, 1.5, "#fff6e4", "#2fa3b0", 7, true);
      awn.position.set(0, 2.6, -0.05);
      awn.rotation.x = 0.22;
      shackG.add(awn);

      const waresG = new THREE.Group();
      waresG.visible = open;
      shackG.add(waresG);
      const nut = toon("#7a5a34");
      for (const [dx, dz, dy] of [
        [-0.8, 0.1, 0],
        [-0.55, -0.12, 0],
        [-0.68, 0, 0.22],
      ] as const) {
        const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), nut);
        n.scale.y = 1.12;
        n.position.set(dx, 1.16 + dy, dz);
        outlined(waresG, n, 0.015);
      }
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.15, 0.14, 10),
        toon("#e8dcc2"),
      );
      bowl.position.set(0.75, 1.07, 0.05);
      outlined(waresG, bowl, 0.015);

      // shutter (closed-season blind) — hidden when open
      const shutter = new THREE.Group();
      shutter.visible = !open;
      const blind = stripes(2.46, 1.26, 0.045, "#fff6e4", "#2fa3b0", 6);
      blind.position.set(0, 1.58, -0.18);
      shutter.add(blind);
      const roller = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 2.56, 8),
        wood,
      );
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, 2.24, -0.18);
      outlined(shutter, roller, 0.018);
      const hem = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.06, 0.07),
        toon("#e8dcc2"),
      );
      hem.position.set(0, 0.96, -0.18);
      outlined(shutter, hem, 0.014);
      shackG.add(shutter);

      for (const [dx, dz, s] of [
        [1.5, 0.5, 0.5],
        [1.62, -0.25, 0.42],
      ] as const) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), wood);
        c.position.set(dx, s / 2, dz);
        c.rotation.y = 0.4;
        outlined(shackG, c, 0.02);
      }
      root.add(shackG);
    }

    // welcome sign
    {
      const g = new THREE.Group();
      g.position.set(-10.2, 0, 0.6);
      g.rotation.y = Math.PI / 2 + 0.15;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.075, 1.5, 7),
        toon("#8a5f38"),
      );
      post.position.y = 0.75;
      post.castShadow = true;
      outlined(g, post, 0.02);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.55, 0.08),
        toon("#c9a26a"),
      );
      board.position.y = 1.45;
      board.rotation.z = 0.03;
      board.castShadow = true;
      outlined(g, board, 0.025);
      const fin = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.36, 4),
        toon("#5a7fc2"),
      );
      fin.scale.z = 0.35;
      fin.rotation.y = Math.PI / 4;
      fin.position.y = 1.9;
      outlined(g, fin, 0.015);
      root.add(g);
    }

    // festoon lights
    const glowTex = makeGlowTex();
    let bulbN = 0;
    function festoon(
      parent: THREE.Object3D,
      p0: THREE.Vector3,
      p1: THREE.Vector3,
      sag: number,
      bulbs: number,
    ) {
      const g = new THREE.Group();
      g.visible = open;
      const mid = p0.clone().lerp(p1, 0.5);
      mid.y -= sag;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.013, 5),
        new THREE.MeshToonMaterial({
          color: "#6a4a30",
          gradientMap: GRADIENTS.g3,
        }),
      );
      g.add(wire);
      for (let i = 1; i <= bulbs; i++) {
        const pt = curve.getPoint(i / (bulbs + 1));
        const col = BULB_COLS[bulbN++ % BULB_COLS.length];
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 8, 6),
          new THREE.MeshBasicMaterial({ color: col }),
        );
        bulb.position.copy(pt);
        bulb.position.y -= 0.045;
        g.add(bulb);
        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: col,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        halo.scale.setScalar(0.34);
        halo.position.copy(bulb.position);
        halo.renderOrder = 3;
        g.add(halo);
      }
      parent.add(g);
    }
    {
      const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
      for (let i = 0; i < 3; i++) {
        festoon(
          shackG,
          V3(-1.5 + i, 2.44, 0.68),
          V3(-0.5 + i, 2.44, 0.68),
          0.24,
          5,
        );
      }
      for (let i = 0; i < 2; i++) {
        festoon(
          cartG,
          V3(-0.85 + i * 0.85, 2.32, 0.13),
          V3(i * 0.85, 2.32, 0.13),
          0.17,
          4,
        );
      }
      // strand between shops (local ends on shack/cart, then world-linked via root)
      shackG.updateMatrixWorld(true);
      cartG.updateMatrixWorld(true);
      const sEnds = [
        shackG.localToWorld(V3(-1.5, 2.44, 0.68)),
        shackG.localToWorld(V3(1.5, 2.44, 0.68)),
      ];
      const cEnds = [
        cartG.localToWorld(V3(-0.85, 2.32, 0.13)),
        cartG.localToWorld(V3(0.85, 2.32, 0.13)),
      ];
      // convert world ends back into root-local (root is identity during build)
      let bestPair: [THREE.Vector3, THREE.Vector3] | null = null;
      let bestD = Infinity;
      for (const a of sEnds) {
        for (const b of cEnds) {
          const d = a.distanceTo(b);
          if (d < bestD) {
            bestD = d;
            bestPair = [a, b];
          }
        }
      }
      if (bestPair) festoon(root, bestPair[0], bestPair[1], 0.55, 9);
    }

    // Finn crate + shark-boy
    const crateG = new THREE.Group();
    crateG.position.set(5.9, 0.26, -0.4);
    crateG.rotation.y = -Math.PI / 2;
    crateG.visible = open;
    {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.26, 0.46),
        toon("#b07a48"),
      );
      crate.position.y = -0.13;
      crate.rotation.y = 0.12;
      outlined(crateG, crate, 0.02);
      root.add(crateG);
    }

    const finnG = new THREE.Group();
    finnG.position.set(5.9, 0.26, -0.4);
    finnG.rotation.y = -Math.PI / 2;
    finnG.visible = open;
    const finnRig = new THREE.Group();
    finnG.add(finnRig);
    finnRigRef.current = finnRig;
    {
      const C = {
        skin: "#3f61a8",
        tee: "#f2f6f8",
        shorts: "#2fa3b0",
        hair: "#f4f7f2",
        fin: "#35558f",
      };
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.34, 0.5, 12),
        toon(C.tee),
      );
      torso.position.y = 0.76;
      torso.castShadow = true;
      outlined(finnRig, torso, 0.03);
      const shorts = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.37, 0.22, 12),
        toon(C.shorts),
      );
      shorts.position.y = 0.52;
      outlined(finnRig, shorts, 0.025);

      const headG = new THREE.Group();
      headG.position.y = 1.0;
      finnRig.add(headG);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 18, 16),
        toon(C.skin),
      );
      head.position.y = 0.3;
      head.castShadow = true;
      outlined(headG, head, 0.028);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 18, 16),
        toon(C.hair),
      );
      crown.position.set(0, 0.46, -0.08);
      crown.scale.set(1, 0.92, 1);
      outlined(headG, crown, 0.03);
      const nape = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 14),
        toon(C.hair),
      );
      nape.position.set(0, 0.18, -0.2);
      nape.scale.set(1.12, 0.95, 0.78);
      outlined(headG, nape, 0.026);

      const curl = (x: number, y: number, z: number, r: number) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(r, 10, 10),
          toon(C.hair),
        );
        m.position.set(x, y, z);
        m.scale.set(1, 0.85, 0.95);
        outlined(headG, m, 0.014);
      };
      for (let i = 0; i < 5; i++) {
        const phi = (i / 4 - 0.5) * 2.2;
        curl(
          Math.sin(phi) * 0.34,
          0.52 + (i % 2) * 0.035,
          Math.cos(phi) * 0.34 + 0.02,
          0.09,
        );
      }
      curl(-0.37, 0.33, 0.1, 0.105);
      curl(0.37, 0.33, 0.1, 0.105);
      for (let i = 0; i < 6; i++) {
        const psi = (i < 3 ? 1 : -1) * (1.75 + (i % 3) * 0.6);
        curl(
          Math.sin(psi) * 0.38,
          0.3 + (i % 2) * 0.05,
          Math.cos(psi) * 0.38 - 0.02,
          0.1,
        );
      }
      curl(-0.16, 0.1, -0.28, 0.095);
      curl(0.16, 0.1, -0.28, 0.095);
      curl(0, 0.07, -0.33, 0.095);
      curl(-0.14, 0.7, -0.02, 0.115);
      curl(0.13, 0.71, -0.1, 0.115);
      curl(0.02, 0.68, 0.14, 0.11);

      const headFin = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.3, 4),
        toon(C.fin),
      );
      headFin.scale.z = 0.4;
      headFin.rotation.y = Math.PI / 4;
      headFin.rotation.x = -0.35;
      headFin.position.set(0, 0.8, -0.06);
      outlined(headG, headFin, 0.015);
      const backFin = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.26, 4),
        toon(C.fin),
      );
      backFin.scale.z = 0.4;
      backFin.rotation.y = Math.PI / 4;
      backFin.rotation.x = -0.5;
      backFin.position.set(0, 0.82, -0.26);
      outlined(finnRig, backFin, 0.015);

      const limb = (len: number, r: number, c: string) => {
        const lg = new THREE.Group();
        const m = new THREE.Mesh(
          new THREE.CapsuleGeometry(r, Math.max(0.02, len - 2 * r), 3, 8),
          toon(c),
        );
        m.position.y = -len / 2;
        m.castShadow = true;
        outlined(lg, m, 0.02);
        finnRig.add(lg);
        return lg;
      };
      const armL = limb(0.4, 0.08, C.skin);
      armL.position.set(-0.27, 0.94, 0);
      const armR = limb(0.4, 0.08, C.skin);
      armR.position.set(0.27, 0.94, 0);
      armL.rotation.x = 0.15;
      armR.rotation.x = 0.15;
      const legL = limb(0.46, 0.11, C.skin);
      legL.position.set(-0.15, 0.48, 0);
      const legR = limb(0.46, 0.11, C.skin);
      legR.position.set(0.15, 0.48, 0);
      for (const leg of [legL, legR]) {
        const sole = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.07, 0.3),
          toon("#c9a26a"),
        );
        sole.position.set(0, -0.47, 0.05);
        outlined(leg, sole, 0.015);
      }
      finnArmsRef.current = { armL, armR };
      root.add(finnG);
    }

    // plush guest on chair B
    const plush = new THREE.Group();
    plush.visible = open;
    plushRef.current = plush;
    {
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.26, 0.5, 6, 12),
        toon("#7fa6c9"),
      );
      body.rotation.z = Math.PI / 2;
      body.scale.set(1, 1.02, 0.95);
      body.castShadow = true;
      outlined(plush, body, 0.022);
      const belly = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.205, 0.44, 6, 12),
        toon("#f4f8fb"),
      );
      belly.rotation.z = Math.PI / 2;
      belly.position.y = 0.1;
      belly.scale.set(1, 0.88, 1.0);
      plush.add(belly);
      const snout = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 12, 10),
        toon("#7fa6c9"),
      );
      snout.position.set(0.42, 0.06, 0);
      snout.scale.set(1.05, 0.85, 0.92);
      outlined(plush, snout, 0.018);
      for (const s of [-1, 1] as const) {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.032, 8, 8),
          toon("#2c2620"),
        );
        eye.position.set(0.5, 0.14, s * 0.13);
        plush.add(eye);
      }
      for (const s of [-1, 1] as const) {
        const fin = new THREE.Mesh(
          new THREE.ConeGeometry(0.1, 0.36, 4),
          toon("#6d94ba"),
        );
        fin.scale.z = 0.4;
        fin.rotation.set(s * 0.4, Math.PI / 4, 0.35);
        fin.position.set(0.16, 0.2, s * 0.18);
        outlined(plush, fin, 0.012);
      }
      const tailA = new THREE.Mesh(
        new THREE.ConeGeometry(0.105, 0.34, 4),
        toon("#6d94ba"),
      );
      tailA.scale.z = 0.35;
      tailA.rotation.set(0, Math.PI / 4, -2.05);
      tailA.position.set(-0.5, 0.07, 0);
      outlined(plush, tailA, 0.012);
      const tailB = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.22, 4),
        toon("#6d94ba"),
      );
      tailB.scale.z = 0.35;
      tailB.rotation.set(0, Math.PI / 4, 2.6);
      tailB.position.set(-0.46, -0.04, 0);
      outlined(plush, tailB, 0.012);

      plush.position.copy(chairB.position);
      plush.position.y += 0.62;
      plush.rotation.y = chairB.rotation.y + Math.PI / 2 - 0.15;
      plush.rotation.z = 0.3;
      root.add(plush);
    }

    // friendly fins circling the cove (local space)
    const finMat = toon("#5a7fc2");
    const fins: {
      g: THREE.Group;
      r: number;
      speed: number;
      ph: number;
      dir: number;
    }[] = [];
    for (const f of [
      { r: 15.5, speed: 0.3, ph: 0.5, dir: 1 },
      { r: 19.5, speed: 0.22, ph: 2.8, dir: -1 },
      { r: 17, speed: 0.36, ph: 4.4, dir: 1 },
    ]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 4), finMat);
      m.scale.z = 0.3;
      m.castShadow = true;
      const g = new THREE.Group();
      g.visible = open;
      g.add(m);
      m.position.y = 0.18;
      m.rotation.y = Math.PI / 4;
      root.add(g);
      fins.push({ g, ...f });
    }
    finRefs.current = fins;

    return root;
  }, [open]);

  useFrame(({ clock }) => {
    if (!open) return;
    const t = clock.elapsedTime;
    const bobT = t;
    const finnRig = finnRigRef.current;
    if (finnRig) {
      finnRig.position.y = Math.sin(bobT * 1.7) * 0.02;
      finnRig.rotation.z = Math.sin(bobT * 0.9) * 0.02;
    }
    const arms = finnArmsRef.current;
    if (arms) {
      arms.armL.rotation.x = 0.15;
      arms.armR.rotation.x = 0.15;
    }
    const plush = plushRef.current;
    if (plush) {
      const br = 1 + Math.sin(bobT * 1.1) * 0.03;
      plush.scale.set(br, 1 / Math.sqrt(br), br);
    }
    for (const f of finRefs.current) {
      const a = f.ph + t * f.speed * f.dir;
      f.g.position.set(
        Math.cos(a) * f.r,
        waterLevel - 0.06 + Math.sin(t * 1.3 + f.ph) * 0.05,
        Math.sin(a) * f.r,
      );
      f.g.rotation.y = -a - f.dir * (Math.PI / 2);
      f.g.rotation.z = Math.sin(t * 1.1 + f.ph) * 0.08;
    }
  });

  return (
    <primitive
      object={group}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}
