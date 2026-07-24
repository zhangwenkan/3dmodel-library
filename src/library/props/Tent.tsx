"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

export type TentProps = {
  position?: [number, number, number];
  /** Door faces this world yaw (radians). */
  rotationY?: number;
  /** Show interior mat + pillow. */
  withInterior?: boolean;
  /** Sleep tableau: quilt, explorer head, pig, arm hug, Zzz. */
  sleeping?: boolean;
};

const CANVAS = "#f2e0b8";
const CANVAS_DK = "#e6cfa2";
const TRIM = "#d8764e";
const WOOD = "#6f4a2a";
const PIG = "#f0a3b0";
const PIG_DK = "#e2889c";

function zzzTexture() {
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 96;
  const c = cvs.getContext("2d")!;
  c.font = '700 64px Fredoka, "Trebuchet MS", sans-serif';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineWidth = 10;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = "rgba(58,36,23,.85)";
  c.strokeText("z", 48, 52);
  c.fillStyle = "#fff2d8";
  c.fillText("z", 48, 52);
  return new THREE.CanvasTexture(cvs);
}

type SleepAnim = {
  bundle: THREE.Group;
  quilt: THREE.Mesh;
  stripe: THREE.Mesh;
  pigBody: THREE.Mesh;
  pigEars: { pivot: THREE.Group; sx: number }[];
  zzz: { s: THREE.Sprite; off: number }[];
};

export function Tent({
  position = [0, 0, 0],
  rotationY = 0,
  withInterior = true,
  sleeping = false,
}: TentProps) {
  const animRef = useRef<SleepAnim | null>(null);
  const sleepingRef = useRef(sleeping);
  sleepingRef.current = sleeping;

  const group = useMemo(() => {
    const toon = (c: string) =>
      new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
    const g = new THREE.Group();

    const SLOPE = Math.hypot(1.3, 1.9);
    const LEAN = Math.atan2(1.9, 1.3);
    for (const sx of [-1, 1] as const) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(SLOPE + 0.06, 0.06, 2.9),
        toon(CANVAS),
      );
      panel.position.set(sx * 0.65, 0.95, 0);
      panel.rotation.z = sx * (Math.PI - LEAN);
      panel.castShadow = true;
      outlined(g, panel, 0.02);
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(SLOPE + 0.1, 0.08, 0.18),
        toon(TRIM),
      );
      trim.position.set(sx * 0.65, 0.95, 1.42);
      trim.rotation.z = panel.rotation.z;
      outlined(g, trim, 0.016);
    }

    const backShape = new THREE.Shape([
      new THREE.Vector2(-1.24, 0),
      new THREE.Vector2(1.24, 0),
      new THREE.Vector2(0, 1.84),
    ]);
    const back = new THREE.Mesh(
      new THREE.ShapeGeometry(backShape),
      new THREE.MeshToonMaterial({
        color: CANVAS_DK,
        gradientMap: GRADIENTS.g3,
        side: THREE.DoubleSide,
      }),
    );
    back.position.set(0, 0.02, -1.4);
    g.add(back);

    // rolled door flaps
    const ROLL_TILT = Math.atan2(1.3, 1.9);
    for (const sx of [-1, 1] as const) {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.105, 1.45, 8),
        toon(TRIM),
      );
      roll.position.set(sx * 0.82, 0.62, 1.47);
      roll.rotation.z = sx * ROLL_TILT;
      outlined(g, roll, 0.016);
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.026, 6, 10),
        toon(WOOD),
      );
      tie.position.set(sx * 0.7, 0.86, 1.47);
      tie.rotation.order = "ZYX";
      tie.rotation.x = Math.PI / 2;
      tie.rotation.z = sx * ROLL_TILT;
      g.add(tie);
    }

    // crossed poles + ridge
    const POLE_TILT = Math.atan2(1.3, 1.9);
    for (const sz of [1.38, -1.38]) {
      for (const sx of [-1, 1] as const) {
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042, 0.05, 2.55, 7),
          toon(WOOD),
        );
        pole.position.set(sx * 0.62, 1.0, sz);
        pole.rotation.z = sx * POLE_TILT;
        outlined(g, pole, 0.014);
      }
    }
    const ridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 3.3, 7),
      toon(WOOD),
    );
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, 1.95, 0);
    outlined(g, ridge, 0.014);

    const pennant = new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape([
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.38, -0.1),
          new THREE.Vector2(0, -0.22),
        ]),
      ),
      new THREE.MeshToonMaterial({
        color: "#e07a6e",
        gradientMap: GRADIENTS.g3,
        side: THREE.DoubleSide,
      }),
    );
    pennant.position.set(0, 2.06, 1.66);
    pennant.name = "pennant";
    g.add(pennant);

    if (withInterior) {
      const mat = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.12, 2.0),
        toon("#dab98e"),
      );
      mat.position.set(0, 0.08, -0.2);
      outlined(g, mat, 0.018);
      const pillow = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 10, 8),
        toon("#f6ead0"),
      );
      pillow.scale.set(1.5, 0.45, 0.8);
      pillow.position.set(0, 0.2, 0.55);
      outlined(g, pillow, 0.02);
    }

    // --- sleep tableau (hidden until sleeping) --------------------------------
    const bundle = new THREE.Group();
    bundle.position.set(0, 0.12, -0.15);
    bundle.visible = false;
    bundle.name = "sleepBundle";
    g.add(bundle);

    const quilt = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 12, 9),
      toon("#e07a6e"),
    );
    quilt.scale.set(1.08, 0.52, 1.15);
    quilt.position.set(0.06, 0.1, -0.18);
    outlined(bundle, quilt, 0.025);

    const stripe = new THREE.Mesh(
      new THREE.SphereGeometry(0.725, 12, 9),
      toon("#f6ead0"),
    );
    stripe.scale.set(1.085, 0.525, 0.34);
    stripe.position.set(0.06, 0.1, 0.05);
    bundle.add(stripe);

    // explorer head — side-sleeper hairdo (cap + fringe + nape + buns)
    const headP = new THREE.Group();
    headP.position.set(-0.26, 0.34, 0.62);
    headP.rotation.set(1.1, 1.5, 0);
    bundle.add(headP);

    const skin = new THREE.Mesh(
      new THREE.SphereGeometry(0.235, 14, 12),
      toon("#f4c6a0"),
    );
    outlined(headP, skin, 0.02);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.255,
        14,
        12,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.5,
      ),
      toon("#6d4634"),
    );
    cap.position.y = 0.02;
    outlined(headP, cap, 0.02);

    for (let i = 0; i < 5; i++) {
      const phi = (i / 4 - 0.5) * 1.35;
      const lobe = new THREE.Mesh(
        new THREE.SphereGeometry(0.059 - Math.abs(i - 2) * 0.0065, 10, 10),
        toon("#6d4634"),
      );
      lobe.position.set(
        Math.sin(phi) * 0.241,
        0.029,
        Math.cos(phi) * 0.241,
      );
      lobe.scale.set(1.0, 0.85, 0.7);
      outlined(headP, lobe, 0.014);
    }

    const nape = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 14, 12),
      toon("#6d4634"),
    );
    nape.position.set(0, -0.075, -0.085);
    nape.scale.set(1.1, 1.1, 0.85);
    outlined(headP, nape, 0.02);

    for (const sx of [-1, 1] as const) {
      const bun = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 10),
        toon("#6d4634"),
      );
      bun.position.set(sx * 0.24, 0.13, -0.02);
      outlined(headP, bun, 0.016);
    }

    // Mochi asleep on his side on top of the quilt
    const pigS = new THREE.Group();
    const pigBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 16, 14),
      toon(PIG),
    );
    pigBody.position.y = 0.29;
    pigBody.scale.set(1.06, 0.96, 1.24);
    outlined(pigS, pigBody, 0.024);

    const pigHeadG = new THREE.Group();
    pigHeadG.position.set(0, 0.36, 0.35);
    pigHeadG.rotation.x = -0.3;
    pigS.add(pigHeadG);

    const pigHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 16, 14),
      toon(PIG),
    );
    outlined(pigHeadG, pigHead, 0.022);

    const snout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.11, 0.085, 12),
      toon(PIG_DK),
    );
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.04, 0.255);
    outlined(pigHeadG, snout, 0.016);

    for (const sx of [-1, 1] as const) {
      const nostril = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 8, 8),
        toon("#9c5f66"),
      );
      nostril.position.set(sx * 0.036, -0.04, 0.3);
      pigHeadG.add(nostril);
    }

    const pigEars: { pivot: THREE.Group; sx: number }[] = [];
    for (const sx of [-1, 1] as const) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.16, 0.19, 0.02);
      pigHeadG.add(pivot);
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 10),
        toon(PIG_DK),
      );
      ear.position.y = 0.038;
      ear.scale.set(0.82, 0.7, 0.5);
      outlined(pivot, ear, 0.018);
      pivot.rotation.z = sx * -0.95;
      pigEars.push({ pivot, sx });
    }

    // trotters: prone SPLOOT
    for (const [sx, sz, fold] of [
      [-1, 1, -1.35],
      [1, 1, -1.2],
      [-1, -1, 1.25],
      [1, -1, 1.4],
    ] as const) {
      const hip = new THREE.Group();
      hip.position.set(sx * 0.13, 0.16, sz * 0.17);
      pigS.add(hip);
      hip.rotation.x = fold;
      hip.rotation.z = sx * 0.24;
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.045, 0.085, 3, 8),
        toon(PIG),
      );
      leg.position.y = -0.085;
      outlined(hip, leg, 0.014);
      const hoof = new THREE.Mesh(
        new THREE.CylinderGeometry(0.047, 0.051, 0.042, 10),
        toon("#8a5a52"),
      );
      hoof.position.y = -0.155;
      outlined(hip, hoof, 0.012);
    }

    const pigTail = new THREE.Group();
    pigTail.position.set(0, 0.36, -0.36);
    pigS.add(pigTail);
    for (const [bx, by, bz] of [
      [0, 0, 0],
      [0.03, 0.04, -0.025],
      [0.004, 0.09, -0.038],
    ] as const) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.031, 8, 8),
        toon(PIG_DK),
      );
      bead.position.set(bx, by, bz);
      outlined(pigTail, bead, 0.011);
    }

    const pigLie = new THREE.Group();
    pigLie.add(pigS);
    pigS.position.set(0, -0.29, 0);
    pigLie.scale.setScalar(0.78);
    pigLie.position.set(0.23, 0.22, 0.18);
    pigLie.rotation.y = 0.12;
    bundle.add(pigLie);

    // explorer arm hug over the pig
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.07, 0.36, 3, 8),
      toon("#f4c6a0"),
    );
    arm.position.set(-0.02, 0.44, 0.34);
    arm.rotation.z = -1.2;
    arm.rotation.y = 0.5;
    outlined(bundle, arm, 0.016);

    // Zzz sprites
    const zTex = zzzTexture();
    const zzz: { s: THREE.Sprite; off: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: zTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      s.renderOrder = 3;
      g.add(s);
      zzz.push({ s, off: i / 3 });
    }

    animRef.current = { bundle, quilt, stripe, pigBody, pigEars, zzz };
    return g;
  }, [withInterior]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pennant = group.getObjectByName("pennant") as THREE.Mesh | undefined;
    if (pennant) {
      pennant.rotation.y =
        Math.sin(t * 3.1) * 0.5 + Math.sin(t * 7.7) * 0.12;
    }

    const anim = animRef.current;
    if (!anim) return;

    const on = sleepingRef.current;
    anim.bundle.visible = on;
    if (!on) {
      for (const z of anim.zzz) z.s.material.opacity = 0;
      return;
    }

    const br = 1 + Math.sin(t * 1.7) * 0.02;
    anim.quilt.scale.set(1.08 * br, 0.52 * br, 1.15);
    anim.stripe.scale.set(1.085 * br, 0.525 * br, 0.34);

    const pr = 1 + Math.sin(t * 1.45 + 0.9) * 0.035;
    anim.pigBody.scale.set(1.06 * pr, 0.96 * pr, 1.24);

    const tw = Math.max(0, Math.sin(t * 0.47 + 2) - 0.96) / 0.04;
    for (const e of anim.pigEars) {
      e.pivot.rotation.z = e.sx * -0.95 + tw * Math.sin(t * 26) * 0.22;
    }

    for (const z of anim.zzz) {
      const life = (t * 0.34 + z.off) % 1;
      z.s.position.set(
        0.1 + life * 0.45,
        0.75 + life * 1.05,
        0.5 + life * 0.2,
      );
      z.s.material.opacity = Math.sin(Math.PI * life) * 0.9;
      const sc = 0.16 + life * 0.2;
      z.s.scale.set(sc, sc, 1);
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
