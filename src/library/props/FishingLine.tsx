"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const LINE_N = 14;
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

/**
 * Rod tip → bobber line with soft sag.
 * sag = reel ? 0.05 : min(0.5, dist * 0.09)  (fishing.js)
 */
export function sagForDistance(dist: number, taut = false): number {
  return taut ? 0.05 : Math.min(0.5, dist * 0.09);
}

export function writeFishingLine(
  out: Float32Array,
  tip: THREE.Vector3,
  bobber: THREE.Vector3,
  sag: number,
  segments = LINE_N,
) {
  for (let i = 0; i < segments; i++) {
    const k = i / (segments - 1);
    const x = tip.x + (bobber.x - tip.x) * k;
    // bobber stem sits above sphere centre (+0.16 like original)
    const y =
      tip.y + (bobber.y + 0.16 - tip.y) * k - Math.sin(k * Math.PI) * sag;
    const z = tip.z + (bobber.z - tip.z) * k;
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
}

export type FishingLineProps = {
  /** World tip (or local if parented). */
  tip?: [number, number, number];
  /** World bobber attach (stem base). */
  bobber?: [number, number, number];
  /** Force taut (reel). */
  taut?: number | boolean;
  /** Override sag; if omitted uses distance formula. */
  sag?: number;
  color?: number | string;
  opacity?: number;
  segments?: number;
  visible?: boolean;
};

export function FishingLine({
  tip = [0, 1.2, 0],
  bobber = [0, 0.15, 2.4],
  taut = false,
  sag,
  color = 0x5a3c28,
  opacity = 0.85,
  segments = LINE_N,
  visible = true,
}: FishingLineProps) {
  const lineRef = useRef<THREE.Line>(null);
  const tipRef = useRef(tip);
  const bobRef = useRef(bobber);
  tipRef.current = tip;
  bobRef.current = bobber;

  const { geo, pos } = useMemo(() => {
    const pos = new Float32Array(segments * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, pos };
  }, [segments]);

  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    [color, opacity],
  );

  useFrame(() => {
    const line = lineRef.current;
    if (!line || !visible) {
      if (line) line.visible = false;
      return;
    }
    line.visible = true;
    _a.set(...tipRef.current);
    _b.set(...bobRef.current);
    const dist = _a.distanceTo(_b);
    const s =
      sag ?? sagForDistance(dist, taut === true || (typeof taut === "number" && taut > 0.5));
    writeFishingLine(pos, _a, _b, s, segments);
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <primitive
      object={useMemo(() => {
        const line = new THREE.Line(geo, mat);
        line.frustumCulled = false;
        line.renderOrder = 3;
        return line;
      }, [geo, mat])}
      ref={lineRef}
      visible={visible}
    />
  );
}

/** Static demo: tip + bobber ends with gentle sway on the bobber end. */
export function FishingLineDemo({
  tip = [0, 1.35, 0] as [number, number, number],
  bobberBase = [0.15, 0.12, 2.6] as [number, number, number],
  taut = false,
}: {
  tip?: [number, number, number];
  bobberBase?: [number, number, number];
  taut?: boolean;
}) {
  const bob = useRef<[number, number, number]>([...bobberBase]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    bob.current = [
      bobberBase[0] + Math.sin(t * 0.9) * 0.04,
      bobberBase[1] + Math.sin(t * 2.1) * 0.02,
      bobberBase[2] + Math.cos(t * 0.7) * 0.03,
    ];
  });
  // re-render tip/bob each frame via state-less refs through keying positions
  const live = useRef({ tip, bob: bob.current });
  useFrame(() => {
    live.current.tip = tip;
    live.current.bob = bob.current;
  });
  return (
    <FishingLineLive tip={tip} bobberBase={bobberBase} taut={taut} />
  );
}

function FishingLineLive({
  tip,
  bobberBase,
  taut,
}: {
  tip: [number, number, number];
  bobberBase: [number, number, number];
  taut: boolean;
}) {
  const lineRef = useRef<THREE.Line>(null);
  const { geo, pos } = useMemo(() => {
    const pos = new Float32Array(LINE_N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, pos };
  }, []);
  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: 0x5a3c28,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    [],
  );
  const line = useMemo(() => {
    const l = new THREE.Line(geo, mat);
    l.frustumCulled = false;
    l.renderOrder = 3;
    return l;
  }, [geo, mat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    _a.set(...tip);
    _b.set(
      bobberBase[0] + Math.sin(t * 0.9) * 0.04,
      bobberBase[1] + Math.sin(t * 2.1) * 0.02,
      bobberBase[2] + Math.cos(t * 0.7) * 0.03,
    );
    const s = sagForDistance(_a.distanceTo(_b), taut);
    writeFishingLine(pos, _a, _b, s);
    geo.attributes.position.needsUpdate = true;
    if (lineRef.current) lineRef.current.visible = true;
  });

  return <primitive object={line} ref={lineRef} />;
}
