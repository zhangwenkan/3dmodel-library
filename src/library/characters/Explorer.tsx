"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  applyExplorerPose,
  type ExplorerPose,
  type PoseOpts,
} from "../animations/explorerPoses";
import { GRADIENTS, outlined } from "../core/toon";
import { createFishingRodMesh } from "../props/FishingRod";

const C = {
  skin: "#f4c6a0",
  hair: "#6d4634",
  dress: "#e07a6e",
  trim: "#c85f56",
} as const;

/** @deprecated use ExplorerPose */
export type ExplorerAnim = ExplorerPose;

export type ExplorerProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  anim?: ExplorerPose;
  poseOpts?: PoseOpts;
  /**
   * Auto-cycle fishing poses (seconds per pose). 0 = off.
   * Overrides `anim` while active.
   */
  fishingDemo?: number;
  /** Parent a fishing rod under the right arm. */
  holdRod?: boolean;
};

export type ExplorerParts = {
  root: THREE.Group;
  rig: THREE.Group;
  headG: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  handR: THREE.Group;
  handL: THREE.Group;
};

function toon(color: string, flat = false) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: GRADIENTS.g3,
    flatShading: flat,
  });
}

/** Limb pivot at top; mesh hangs along -Y. */
function limbMesh(len: number, r: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh(
    new THREE.CapsuleGeometry(r, Math.max(0.02, len - 2 * r), 3, 8),
    toon(color),
  );
  m.position.y = -len / 2;
  m.castShadow = true;
  outlined(g, m, 0.02);
  return g;
}

function buildHead(headG: THREE.Group) {
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 18, 16),
    toon(C.skin),
  );
  head.position.y = 0.32;
  head.castShadow = true;
  outlined(headG, head, 0.028);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    toon(C.hair, true),
  );
  hairCap.position.y = 0.34;
  outlined(headG, hairCap, 0.03);

  const FRINGE = 5;
  for (let i = 0; i < FRINGE; i++) {
    const phi = (i / (FRINGE - 1) - 0.5) * 1.35;
    const r = 0.1 - Math.abs(i - (FRINGE - 1) / 2) * 0.011;
    const lobe = new THREE.Mesh(
      new THREE.SphereGeometry(r, 12, 12),
      toon(C.hair, true),
    );
    lobe.position.set(Math.sin(phi) * 0.41, 0.37, Math.cos(phi) * 0.41);
    lobe.scale.set(1.0, 0.85, 0.7);
    outlined(headG, lobe, 0.02);
  }

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 14),
    toon(C.hair, true),
  );
  hairBack.position.set(0, 0.18, -0.12);
  hairBack.scale.set(1.22, 1.22, 0.88);
  outlined(headG, hairBack, 0.03);

  for (const sx of [-1, 1] as const) {
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 12, 12),
      toon(C.hair, true),
    );
    bun.position.set(sx * 0.42, 0.3, -0.02);
    outlined(headG, bun, 0.028);
    const tie = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      toon(C.trim),
    );
    tie.position.set(sx * 0.33, 0.27, 0.02);
    outlined(headG, tie, 0.018);
  }
}

/** Pure mesh builder for non-R3F use. */
export function createExplorerMesh(opts?: {
  holdRod?: boolean;
}): ExplorerParts {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.46, 0.6, 12),
    toon(C.dress),
  );
  torso.position.y = 0.78;
  torso.castShadow = true;
  outlined(rig, torso, 0.03);

  const trim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.47, 0.5, 0.12, 12),
    toon(C.trim),
  );
  trim.position.y = 0.5;
  outlined(rig, trim, 0.025);

  const headG = new THREE.Group();
  headG.position.y = 1.06;
  rig.add(headG);
  buildHead(headG);

  const armL = limbMesh(0.44, 0.085, C.skin);
  armL.position.set(-0.29, 0.98, 0);
  rig.add(armL);
  const armR = limbMesh(0.44, 0.085, C.skin);
  armR.position.set(0.29, 0.98, 0);
  rig.add(armR);
  const legL = limbMesh(0.5, 0.12, C.skin);
  legL.position.set(-0.16, 0.5, 0);
  rig.add(legL);
  const legR = limbMesh(0.5, 0.12, C.skin);
  legR.position.set(0.16, 0.5, 0);
  rig.add(legR);

  for (const leg of [legL, legR]) {
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.3),
      toon(C.hair),
    );
    shoe.position.set(0, -0.5, 0.06);
    outlined(leg, shoe, 0.02);
  }

  const handR = new THREE.Group();
  handR.position.set(0, -0.42, 0.05);
  handR.rotation.x = -0.5;
  armR.add(handR);

  const handL = new THREE.Group();
  handL.position.set(0, -0.42, 0.05);
  armL.add(handL);

  if (opts?.holdRod) {
    const rod = createFishingRodMesh();
    rod.position.set(0, -0.42, 0.05);
    rod.rotation.x = -0.5;
    armR.add(rod);
  }

  return { root, rig, headG, armL, armR, legL, legR, handR, handL };
}

/** R3F explorer — limb pivots are group refs driven by useFrame. */
export function Explorer({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  anim = "idle",
  poseOpts,
  fishingDemo = 0,
  holdRod = false,
}: ExplorerProps) {
  const wantRod = holdRod || fishingDemo > 0;

  const phaseRef = useRef(0);
  const rigRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armLRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Group>(null);
  const legRRef = useRef<THREE.Group>(null);

  const body = useMemo(() => {
    const g = new THREE.Group();
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.46, 0.6, 12),
      toon(C.dress),
    );
    torso.position.y = 0.78;
    torso.castShadow = true;
    outlined(g, torso, 0.03);
    const trim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.5, 0.12, 12),
      toon(C.trim),
    );
    trim.position.y = 0.5;
    outlined(g, trim, 0.025);
    return g;
  }, []);

  const headMesh = useMemo(() => {
    const g = new THREE.Group();
    buildHead(g);
    return g;
  }, []);

  const armLMesh = useMemo(() => limbMesh(0.44, 0.085, C.skin), []);
  const armRMesh = useMemo(() => limbMesh(0.44, 0.085, C.skin), []);

  const legLMesh = useMemo(() => {
    const g = limbMesh(0.5, 0.12, C.skin);
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.3),
      toon(C.hair),
    );
    shoe.position.set(0, -0.5, 0.06);
    outlined(g, shoe, 0.02);
    return g;
  }, []);
  const legRMesh = useMemo(() => {
    const g = limbMesh(0.5, 0.12, C.skin);
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.3),
      toon(C.hair),
    );
    shoe.position.set(0, -0.5, 0.06);
    outlined(g, shoe, 0.02);
    return g;
  }, []);

  const rodMesh = useMemo(() => {
    if (!wantRod) return null;
    const rod = createFishingRodMesh();
    rod.position.set(0, -0.42, 0.05);
    rod.rotation.x = -0.5;
    return rod;
  }, [wantRod]);

  useFrame((_, delta) => {
    const rig = rigRef.current;
    const headG = headRef.current;
    const armL = armLRef.current;
    const armR = armRRef.current;
    const legL = legLRef.current;
    const legR = legRRef.current;
    if (!rig || !headG || !armL || !armR || !legL || !legR) return;

    const step = delta > 0 ? Math.min(delta, 0.05) : 1 / 60;
    const t = (phaseRef.current += step);

    let pose: ExplorerPose = anim;
    let opts: PoseOpts = poseOpts ?? {};

    if (fishingDemo > 0) {
      const cycle: ExplorerPose[] = [
        "aim",
        "cast",
        "wait",
        "hook",
        "reel",
        "celebrate",
      ];
      const i = Math.floor(t / fishingDemo) % cycle.length;
      pose = cycle[i];
      const local = (t % fishingDemo) / fishingDemo;
      if (pose === "cast") opts = { k: local };
      else if (pose === "reel")
        opts = { tug: 0.45 + 0.5 * Math.abs(Math.sin(t * 3.5)) };
    }

    applyExplorerPose(
      { rig, headG, armL, armR, legL, legR },
      pose,
      t,
      step,
      opts,
    );
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group ref={rigRef}>
        <primitive object={body} dispose={null} />

        <group ref={headRef} position={[0, 1.06, 0]}>
          <primitive object={headMesh} dispose={null} />
        </group>

        <group ref={armLRef} position={[-0.29, 0.98, 0]}>
          <primitive object={armLMesh} dispose={null} />
        </group>

        <group ref={armRRef} position={[0.29, 0.98, 0]}>
          <primitive object={armRMesh} dispose={null} />
          {rodMesh ? <primitive object={rodMesh} dispose={null} /> : null}
        </group>

        <group ref={legLRef} position={[-0.16, 0.5, 0]}>
          <primitive object={legLMesh} dispose={null} />
        </group>
        <group ref={legRRef} position={[0.16, 0.5, 0]}>
          <primitive object={legRMesh} dispose={null} />
        </group>
      </group>
    </group>
  );
}

export type { ExplorerPose, PoseOpts };
