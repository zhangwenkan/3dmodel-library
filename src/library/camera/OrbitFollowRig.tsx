"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;
const damp = (a: number, b: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));

export type OrbitFollowRigOptions = {
  yaw?: number;
  pitch?: number;
  dist?: number;
  minDist?: number;
  maxDist?: number;
  minPitch?: number;
  maxPitch?: number;
  /** Extra height on camera desired position. */
  cameraLift?: number;
  /** Look-at height above target. */
  lookY?: number;
  /** Ground clamp: camera y >= heightAt(x,z) + groundPad. */
  heightAt?: (x: number, z: number) => number;
  groundPad?: number;
  followLambda?: number;
  posLambda?: number;
};

export type OrbitFollowRigApi = {
  yaw: () => number;
  pitch: () => number;
  dist: () => number;
  orbit: (dx: number, dy: number) => void;
  dolly: (d: number) => void;
  shift: (dx: number, dz: number) => void;
  update: (dt: number, tgt: THREE.Vector3) => void;
  setYaw: (v: number) => void;
  setPitch: (v: number) => void;
  setDist: (v: number) => void;
  /** Patch live options (clamps, heightAt, lookY, …) without rebuild. */
  configure: (opts: Partial<OrbitFollowRigOptions>) => void;
};

/**
 * Pure orbit-follow camera rig.
 * Damped follow of a world target with yaw/pitch/dist orbit.
 */
export function createOrbitFollowRig(
  camera: THREE.Camera,
  opts: OrbitFollowRigOptions = {},
): OrbitFollowRigApi {
  let yaw = opts.yaw ?? 0.7;
  let pitch = opts.pitch ?? 0.42;
  let dist = opts.dist ?? 9;
  const cfg = {
    minDist: opts.minDist ?? 5,
    maxDist: opts.maxDist ?? 16,
    minPitch: opts.minPitch ?? 0.08,
    maxPitch: opts.maxPitch ?? 1.15,
    cameraLift: opts.cameraLift ?? 1.4,
    lookY: opts.lookY ?? 1.3,
    heightAt: opts.heightAt as OrbitFollowRigOptions["heightAt"],
    groundPad: opts.groundPad ?? 1.2,
    followLambda: opts.followLambda ?? 8,
    posLambda: opts.posLambda ?? 9,
  };
  const target = new THREE.Vector3();
  let first = true;
  const off = new THREE.Vector3();
  const desired = new THREE.Vector3();

  pitch = clamp(pitch, cfg.minPitch, cfg.maxPitch);
  dist = clamp(dist, cfg.minDist, cfg.maxDist);

  return {
    yaw: () => yaw,
    pitch: () => pitch,
    dist: () => dist,
    setYaw: (v) => {
      yaw = v;
    },
    setPitch: (v) => {
      pitch = clamp(v, cfg.minPitch, cfg.maxPitch);
    },
    setDist: (v) => {
      dist = clamp(v, cfg.minDist, cfg.maxDist);
    },
    configure(next) {
      if (next.minDist !== undefined) cfg.minDist = next.minDist;
      if (next.maxDist !== undefined) cfg.maxDist = next.maxDist;
      if (next.minPitch !== undefined) cfg.minPitch = next.minPitch;
      if (next.maxPitch !== undefined) cfg.maxPitch = next.maxPitch;
      if (next.cameraLift !== undefined) cfg.cameraLift = next.cameraLift;
      if (next.lookY !== undefined) cfg.lookY = next.lookY;
      if (next.heightAt !== undefined) cfg.heightAt = next.heightAt;
      if (next.groundPad !== undefined) cfg.groundPad = next.groundPad;
      if (next.followLambda !== undefined) cfg.followLambda = next.followLambda;
      if (next.posLambda !== undefined) cfg.posLambda = next.posLambda;
      if (next.yaw !== undefined) yaw = next.yaw;
      if (next.pitch !== undefined)
        pitch = clamp(next.pitch, cfg.minPitch, cfg.maxPitch);
      if (next.dist !== undefined)
        dist = clamp(next.dist, cfg.minDist, cfg.maxDist);
      pitch = clamp(pitch, cfg.minPitch, cfg.maxPitch);
      dist = clamp(dist, cfg.minDist, cfg.maxDist);
    },
    orbit(dx, dy) {
      yaw -= dx * 0.005;
      pitch = clamp(pitch - dy * 0.005, cfg.minPitch, cfg.maxPitch);
    },
    dolly(d) {
      dist = clamp(dist + d, cfg.minDist, cfg.maxDist);
    },
    // World wrap: jump the whole rig by the same delta as the traveller so the
    // damped follow never swings across the planet.
    shift(dx, dz) {
      target.x += dx;
      target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    },
    update(dt, tgt) {
      if (first) {
        target.copy(tgt);
        first = false;
      } else {
        target.set(
          damp(target.x, tgt.x, cfg.followLambda, dt),
          damp(target.y, tgt.y, cfg.followLambda, dt),
          damp(target.z, tgt.z, cfg.followLambda, dt),
        );
      }
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      off
        .set(Math.sin(yaw) * cp, sp, Math.cos(yaw) * cp)
        .multiplyScalar(dist);
      desired.copy(target).add(off);
      desired.y += cfg.cameraLift;
      camera.position.set(
        damp(camera.position.x, desired.x, cfg.posLambda, dt),
        damp(camera.position.y, desired.y, cfg.posLambda, dt),
        damp(camera.position.z, desired.z, cfg.posLambda, dt),
      );
      if (cfg.heightAt) {
        const gy =
          cfg.heightAt(camera.position.x, camera.position.z) + cfg.groundPad;
        if (camera.position.y < gy) camera.position.y = gy;
      }
      camera.lookAt(target.x, target.y + cfg.lookY, target.z);
    },
  };
}

export type OrbitFollowTarget =
  | THREE.Vector3
  | [number, number, number]
  | RefObject<THREE.Object3D | null>
  | MutableRefObject<THREE.Object3D | null>;

export type OrbitFollowRigProps = {
  target?: OrbitFollowTarget;
  yaw?: number;
  pitch?: number;
  dist?: number;
  minDist?: number;
  maxDist?: number;
  minPitch?: number;
  maxPitch?: number;
  cameraLift?: number;
  lookY?: number;
  heightAt?: (x: number, z: number) => number;
  groundPad?: number;
  /** If true, pointer-drag on window orbits the camera. */
  enableOrbit?: boolean;
  /** Wheel dolly when enableOrbit is true. */
  enableDolly?: boolean;
  /** Expose the pure rig API (for external control). */
  rigRef?: MutableRefObject<OrbitFollowRigApi | null>;
};

function resolveTarget(
  target: OrbitFollowTarget | undefined,
  out: THREE.Vector3,
): THREE.Vector3 {
  if (!target) {
    out.set(0, 0, 0);
    return out;
  }
  if (target instanceof THREE.Vector3) {
    out.copy(target);
    return out;
  }
  if (Array.isArray(target)) {
    out.set(target[0], target[1], target[2]);
    return out;
  }
  const obj = target.current;
  if (obj) {
    obj.getWorldPosition(out);
    return out;
  }
  out.set(0, 0, 0);
  return out;
}

/**
 * R3F orbit-follow camera: damps toward `target` every frame.
 * When enableOrbit, listens for pointer drag / wheel on window.
 */
export function OrbitFollowRig({
  target,
  yaw = 0.7,
  pitch = 0.42,
  dist = 9,
  minDist = 5,
  maxDist = 16,
  minPitch = 0.08,
  maxPitch = 1.15,
  cameraLift = 1.4,
  lookY = 1.3,
  heightAt,
  groundPad = 1.2,
  enableOrbit = false,
  enableDolly = true,
  rigRef,
}: OrbitFollowRigProps) {
  const { camera } = useThree();
  const tgtScratch = useRef(new THREE.Vector3());

  const rig = useMemo(
    () =>
      createOrbitFollowRig(camera, {
        yaw,
        pitch,
        dist,
        minDist,
        maxDist,
        minPitch,
        maxPitch,
        cameraLift,
        lookY,
        heightAt,
        groundPad,
      }),
    // Recreate only when camera identity changes; live opts synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [camera],
  );

  useEffect(() => {
    if (rigRef) rigRef.current = rig;
    return () => {
      if (rigRef) rigRef.current = null;
    };
  }, [rig, rigRef]);

  // Keep clamps / look offsets / heightAt live without rebuilding the rig.
  useEffect(() => {
    rig.configure({
      yaw,
      pitch,
      dist,
      minDist,
      maxDist,
      minPitch,
      maxPitch,
      cameraLift,
      lookY,
      heightAt,
      groundPad,
    });
  }, [
    rig,
    yaw,
    pitch,
    dist,
    minDist,
    maxDist,
    minPitch,
    maxPitch,
    cameraLift,
    lookY,
    heightAt,
    groundPad,
  ]);

  useEffect(() => {
    if (!enableOrbit) return;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rig.orbit(dx, dy);
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (!enableDolly) return;
      e.preventDefault();
      rig.dolly(e.deltaY * 0.01);
    };

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("wheel", onWheel);
    };
  }, [enableOrbit, enableDolly, rig]);

  useFrame((_, dt) => {
    const t = resolveTarget(target, tgtScratch.current);
    rig.update(Math.min(dt, 0.05), t);
  });

  return null;
}
