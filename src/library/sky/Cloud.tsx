"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Cartoon clouds from the penguin.music visualizer (6 variants, 3 sizes).
 *
 * Faithful replication of the source site's cloud system — GLB scenes are
 * NOT rendered directly. Per variant (source: IV()):
 *   1. pick the largest-volume mesh, bake world matrix, clone geometry
 *   2. center + normalize to unit size (max dimension = 1)
 *   3. discard the baked GLB material entirely; render with MeshBasicMaterial
 *      (vertexColors, transparent, depthWrite:false, toneMapped:false,
 *      DoubleSide far / FrontSide near, no fog — source scene has no fog)
 *   4. near-ring clouds get the radial alpha-fade shader:
 *      alpha *= 1 - smoothstep(0.26, 0.52, localRadius)
 *
 * Flock behavior (source: BV()/DV defaults): shells at radiusFar [150,270]
 * and radiusNear [12,78], per-cloud azimuth drift + vertical bob, shell
 * follows the camera, every cloud Y-billboards toward the camera. All
 * updates are imperative per-frame writes (source: onBeforeRender loop).
 */

const GLB_DIR = "/geometries/penguin-music";

export type CloudVariant =
  | "jumbo_a"
  | "jumbo_b"
  | "medium_a"
  | "medium_b"
  | "small_a"
  | "small_b";

const VARIANT_PATHS: Record<CloudVariant, string> = {
  jumbo_a: `${GLB_DIR}/cloud_jumbo_a.glb`,
  jumbo_b: `${GLB_DIR}/cloud_jumbo_b.glb`,
  medium_a: `${GLB_DIR}/cloud_medium_a.glb`,
  medium_b: `${GLB_DIR}/cloud_medium_b.glb`,
  small_a: `${GLB_DIR}/cloud_small_a.glb`,
  small_b: `${GLB_DIR}/cloud_small_b.glb`,
};

const VARIANTS = Object.keys(VARIANT_PATHS) as CloudVariant[];
/** Stable reference — useGLTF caches by input identity; a literal array
 *  here would re-suspend on every render and freeze the tree. */
const ALL_VARIANT_PATHS = VARIANTS.map((v) => VARIANT_PATHS[v]);

/** Source: IV() — extract normalized unit geometry from a loaded GLTF. */
function extractCloudGeometry(scene: THREE.Object3D): THREE.BufferGeometry | null {
  let best: THREE.Mesh | null = null;
  let bestVol = -1;

  scene.updateWorldMatrix(true, true);
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    mesh.geometry.computeBoundingBox();
    const bb = mesh.geometry.boundingBox!;
    const vol =
      (bb.max.x - bb.min.x) * (bb.max.y - bb.min.y) * (bb.max.z - bb.min.z);
    if (vol > bestVol) {
      bestVol = vol;
      best = mesh;
    }
  });
  const mesh = best as THREE.Mesh | null;
  if (!mesh) return null;

  const geo = mesh.geometry.clone();
  mesh.updateWorldMatrix(true, false);
  geo.applyMatrix4(mesh.matrixWorld);
  geo.computeBoundingBox();

  const bb = geo.boundingBox!;
  const sx = bb.max.x - bb.min.x;
  const sy = bb.max.y - bb.min.y;
  const sz = bb.max.z - bb.min.z;
  const s = Math.max(sx, sy, sz) || 1;
  geo.translate(
    -(bb.max.x + bb.min.x) / 2,
    -(bb.max.y + bb.min.y) / 2,
    -(bb.max.z + bb.min.z) / 2,
  );
  geo.scale(1 / s, 1 / s, 1 / s);
  return geo;
}

/** Source near-cloud shader: alpha fade toward mesh rim. */
function applyRadialFade(mat: THREE.MeshBasicMaterial) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vCfLocalR;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCfLocalR = length(position);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vCfLocalR;")
      .replace(
        "#include <dithering_fragment>",
        "gl_FragColor.a *= 1.0 - smoothstep(0.26, 0.52, vCfLocalR);\n#include <dithering_fragment>",
      );
  };
}

/** Source cloud material (ni = MeshBasicMaterial). */
function makeCloudMaterial(
  color: string,
  opacity: number,
  near: boolean,
): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    side: THREE.DoubleSide, // source: side:_s (=2, DoubleSide) for ALL clouds
    fog: false, // source scene has no fog; preview scenes do
  });
  if (near) applyRadialFade(mat);
  return mat;
}

/* ------------------------------------------------------------------ */
/* Cloud — single static billboard cloud (convenience wrapper).        */
/* ------------------------------------------------------------------ */

export type CloudProps = {
  variant?: CloudVariant;
  position?: [number, number, number];
  /** World-units size of the cloud's longest axis. */
  size?: number;
  opacity?: number;
  color?: string;
  /** Near-ring style: adds the radial alpha-fade shader. Default true. */
  near?: boolean;
};

export function Cloud({
  variant = "jumbo_a",
  position = [0, 0, 0],
  size = 10,
  opacity = 0.85,
  color = "#eef0f2",
  near = true,
}: CloudProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { scene } = useGLTF(VARIANT_PATHS[variant]);

  const { geo, mat } = useMemo(
    () => ({
      geo: extractCloudGeometry(scene) ?? new THREE.BufferGeometry(),
      mat: makeCloudMaterial(color, opacity, near),
    }),
    // material rebuilt only when identity-defining inputs change
    [scene, color, near, opacity],
  );

  useFrame(({ camera }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.rotation.y = Math.atan2(
      camera.position.x - mesh.position.x,
      camera.position.z - mesh.position.z,
    );
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geo}
      material={mat}
      position={position}
      scale={size}
      renderOrder={60}
      frustumCulled={false}
    />
  );
}

/* ------------------------------------------------------------------ */
/* CloudDrift — source-faithful flock, imperative per-frame updates.   */
/* ------------------------------------------------------------------ */

export type CloudDriftProps = {
  position?: [number, number, number];
  /** Cloud count (source default 32). */
  count?: number;
  /** Base tint (source default #eef0f2). */
  color?: string;
  /** Global opacity multiplier (source: intensity 0-1). */
  intensity?: number;
  /** Drift speed multiplier (applied on top of source speed 0.01). */
  speed?: number;
};

type CloudItem = {
  variant: CloudVariant;
  near: boolean;
  az: number;
  el: number;
  r: number;
  size: number;
  baseAlpha: number;
  bobAmp: number;
  bobPhase: number;
  bobRate: number;
  driftSpeed: number;
};

/** Source: DV defaults. */
const SRC = {
  count: 32,
  radiusFar: [150, 270] as const,
  radiusNear: [12, 78] as const,
  nearFraction: 0.4,
  color: "#eef0f2",
  speed: 0.01,
  minSize: 14,
  maxSize: 40,
  nearMinSize: 9,
  nearMaxSize: 24,
  frontBias: 0.62,
  frontArc: 0.9,
  nearArc: 1.2,
  elevBase: -0.18,
  elevSpread: 0.92,
  nearElevMin: 0.14,
  opVaryLow: 0.42,
  opVaryHigh: 1,
  opMinNear: 0.45,
};

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function CloudDrift({
  position = [0, 0, 0],
  count = SRC.count,
  color = SRC.color,
  intensity = 1,
  speed = 1,
}: CloudDriftProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const camera = useThree((s) => s.camera);

  // Load all variants, extract normalized geometries once.
  const gltfs = useGLTF(ALL_VARIANT_PATHS);
  const geos = useMemo(() => {
    const list = Array.isArray(gltfs) ? gltfs : [gltfs];
    return list.map((g) => extractCloudGeometry(g.scene));
  }, [gltfs]);

  // Flock spec (deterministic) + per-item materials, built once.
  const { flock, mats } = useMemo(() => {
    const rnd = mulberry32(20260818);
    const items: CloudItem[] = [];
    for (let i = 0; i < count; i++) {
      const near = rnd() < SRC.nearFraction;
      const [rMin, rMax] = near ? SRC.radiusNear : SRC.radiusFar;
      const r = rMin + rnd() * (rMax - rMin);
      const size = near
        ? SRC.nearMinSize + rnd() * (SRC.nearMaxSize - SRC.nearMinSize)
        : SRC.minSize + rnd() * (SRC.maxSize - SRC.minSize);
      const az = near
        ? (rnd() * 2 - 1) * SRC.nearArc
        : rnd() < SRC.frontBias
          ? (rnd() * 2 - 1) * SRC.frontArc
          : rnd() * Math.PI * 2;
      const elBase = near
        ? Math.max(SRC.elevBase, SRC.nearElevMin)
        : SRC.elevBase;
      const elSpread = near ? Math.min(SRC.elevSpread, 0.55) : SRC.elevSpread;
      const el = (elBase + rnd() * elSpread) * (Math.PI * 0.5);
      const opVary = SRC.opVaryLow + rnd() * (SRC.opVaryHigh - SRC.opVaryLow);
      const nearness = Math.max(
        0,
        Math.min(
          1,
          (r - SRC.radiusNear[0]) / (SRC.radiusFar[0] - SRC.radiusNear[0]),
        ),
      );
      const opMin = SRC.opMinNear + (1 - SRC.opMinNear) * nearness;
      const bobAmp = (1.5 + rnd() * 4) * (near ? Math.min(1, r / 90) : 1);
      items.push({
        variant: VARIANTS[i % 6],
        near,
        az,
        el,
        r,
        size,
        baseAlpha: opVary * opMin,
        bobAmp,
        bobPhase: rnd() * Math.PI * 2,
        bobRate: 0.12 + rnd() * 0.22,
        driftSpeed: SRC.speed * (0.5 + rnd()) * (rnd() < 0.5 ? -1 : 1),
      });
    }
    const ms = items.map((it) =>
      makeCloudMaterial(color, Math.max(0.02, it.baseAlpha * intensity), it.near),
    );
    return { flock: items, mats: ms };
  }, [count, color, intensity]);

  // Source: onBeforeRender loop — az drift, bob, billboard, opacity.
  const tmp = useRef(new THREE.Vector3()).current;
  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.elapsedTime;

    // shell follows the camera (source: i.position.copy(camera.position))
    g.position.copy(camera.position);

    for (let i = 0; i < flock.length; i++) {
      const it = flock[i];
      const mesh = meshRefs.current[i];
      if (!mesh) continue;

      it.az += it.driftSpeed * speed * delta;
      if (it.az > Math.PI) it.az -= Math.PI * 2;
      if (it.az < -Math.PI) it.az += Math.PI * 2;
      it.bobPhase += it.bobRate * delta;

      // source p(E): spherical az/el/r + bob on Y
      const cx = Math.cos(it.el);
      tmp.set(
        cx * Math.sin(it.az) * it.r,
        Math.sin(it.el) * it.r + Math.sin(it.bobPhase) * it.bobAmp,
        -cx * Math.cos(it.az) * it.r,
      );
      mesh.position.copy(tmp);

      // source: rotation.y = atan2(camX - x, camZ - z)
      mesh.rotation.y = Math.atan2(
        camera.position.x - tmp.x,
        camera.position.z - tmp.z,
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {flock.map((it, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshRefs.current[i] = m;
          }}
          geometry={geos[i % 6] ?? undefined}
          material={mats[i]}
          scale={it.size}
          renderOrder={60}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

for (const p of Object.values(VARIANT_PATHS)) useGLTF.preload(p);
