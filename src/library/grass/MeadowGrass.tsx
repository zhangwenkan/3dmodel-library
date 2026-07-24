"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WIND } from "../core/palette";
import { mulberry32 } from "../core/rng";
import { GRADIENTS } from "../core/toon";
import type { Heightfield } from "../terrain/heightfield";
import { defaultHeightfield } from "../terrain/heightfield";

function tuftGeometry() {
  const p: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  let base = 0;

  function blade(ang: number, w: number, h: number, out: number) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const rot = (x: number, y: number, z: number) =>
      [c * x + s * z, y, -s * x + c * z] as const;
    const V = [
      [-w, 0, 0],
      [w, 0, 0],
      [-w * 0.72, h * 0.52, out * 0.5],
      [w * 0.72, h * 0.52, out * 0.5],
      [0, h, out],
    ];
    const vy = [0, 0, 0.52, 0.52, 1];
    const sh = [0.62, 0.62, 1.0, 1.0, 1.0];
    const n = rot(0, 0.9, 0.45);
    for (let i = 0; i < 5; i++) {
      const [x, y, z] = rot(V[i][0], V[i][1], V[i][2]);
      p.push(x, y, z);
      uv.push(i % 2, vy[i]);
      col.push(sh[i], sh[i], sh[i]);
      nor.push(n[0], n[1], n[2]);
    }
    idx.push(
      base,
      base + 1,
      base + 2,
      base + 1,
      base + 3,
      base + 2,
      base + 2,
      base + 3,
      base + 4,
    );
    base += 5;
  }

  const J = [0.11, -0.14, 0.07];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + J[i];
    blade(a, 0.085 + (i % 2) * 0.01, 0.22 + J[(i + 1) % 3] * 0.15, 0.1);
  }
  blade(0.5, 0.07, 0.3, 0.03);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

function flowerGeometry() {
  const p: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  let base = 0;
  const Y = 0.15;

  function quad(verts: number[][], c: number[]) {
    for (const [x, y, z] of verts) {
      p.push(x, y, z);
      uv.push(0, 1);
      col.push(c[0], c[1], c[2]);
      nor.push(0, 1, 0);
    }
    idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
    base += 4;
  }

  const P = 5;
  const IN = 0.022;
  const OUT = 0.085;
  const W = 0.032;
  const TILT = 0.045;
  for (let i = 0; i < P; i++) {
    const a = (i / P) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const px = (r: number) =>
      [c * r, Y + (r - IN) * (TILT / (OUT - IN)), s * r] as const;
    const side = (r: number, k: number) => {
      const [x, y, z] = px(r);
      return [x - s * W * k, y, z + c * W * k];
    };
    quad(
      [side(IN, 1), side(IN, -1), side(OUT, 0.8), side(OUT, -0.8)],
      [1, 1, 1],
    );
  }
  const HC = [1.0, 0.78, 0.3];
  const HR = 0.026;
  const HY = Y + 0.012;
  const hx = (i: number) => [
    Math.cos((i * Math.PI) / 3) * HR,
    HY,
    Math.sin((i * Math.PI) / 3) * HR,
  ];
  quad([hx(0), hx(1), hx(5), hx(2)], HC);
  quad([hx(5), hx(2), hx(4), hx(3)], HC);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

export type MeadowGrassProps = {
  count?: number;
  flowerCount?: number;
  seed?: number;
  heightfield?: Heightfield;
  spread?: number;
};

export function MeadowGrass({
  count = 400,
  flowerCount = 60,
  seed = 1337,
  heightfield = defaultHeightfield,
  spread = 30,
}: MeadowGrassProps) {
  const windU = useRef({ value: 0 });
  const playerU = useRef({ value: new THREE.Vector3(999, 0, 999) });

  const { grassMesh, flowerMesh } = useMemo(() => {
    const makeMat = () => {
      const mat = new THREE.MeshToonMaterial({
        color: 0xffffff,
        vertexColors: true,
        gradientMap: GRADIENTS.g3,
        side: THREE.DoubleSide,
      });
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = windU.current;
        sh.uniforms.uPlayer = playerU.current;
        sh.vertexShader =
          "uniform float uTime;\nuniform vec3 uPlayer;\n" +
          sh.vertexShader.replace(
            "#include <begin_vertex>",
            /* glsl */ `#include <begin_vertex>
            #ifdef USE_INSTANCING
              vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
            #else
              vec2 ip = vec2(0.0);
            #endif
            float bendW = pow(uv.y, 1.5);
            float sway = sin(uTime*1.3 + ip.x*0.35 + ip.y*0.28)
                       + 0.5*sin(uTime*2.3 + ip.x*0.70 - ip.y*0.20);
            transformed.x += sway * bendW * ${WIND.x.toFixed(3)} * 0.32;
            transformed.z += sway * bendW * ${WIND.y.toFixed(3)} * 0.32;
            vec2 toP = ip - uPlayer.xz;
            float pd = length(toP);
            float push = smoothstep(2.4, 0.2, pd);
            vec2 pdir = pd > 0.0001 ? toP / pd : vec2(0.0);
            transformed.x += pdir.x * push * bendW * 0.8;
            transformed.z += pdir.y * push * bendW * 0.8;
            transformed.y -= push * bendW * 0.22;`,
          );
      };
      mat.customProgramCacheKey = () => "meadow-grass-v1";
      return mat;
    };

    const mesh = new THREE.InstancedMesh(tuftGeometry(), makeMat(), count);
    mesh.frustumCulled = false;
    const flowers = new THREE.InstancedMesh(
      flowerGeometry(),
      makeMat(),
      flowerCount,
    );
    flowers.frustumCulled = false;

    const rnd = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const green = new THREE.Color(PALETTE.grass);
    const gold = new THREE.Color(PALETTE.grassDry);
    const tint = new THREE.Color();
    const garden = heightfield.garden;
    let placed = 0;
    let fPlaced = 0;
    let tries = 0;

    while (placed < count && tries < count * 4) {
      tries++;
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * spread;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r;
      const hy = heightfield.heightAt(cx, cz);
      if (hy < 0.6 || hy > 5.0 || heightfield.slopeAt(cx, cz) > 0.7) continue;
      if (
        garden &&
        Math.hypot(cx - garden.x, cz - garden.z) < garden.r + 1.6
      )
        continue;

      const tufts = 2 + ((rnd() * 3) | 0);
      for (let j = 0; j < tufts && placed < count; j++) {
        const x = cx + (rnd() - 0.5) * 1.1;
        const z = cz + (rnd() - 0.5) * 1.1;
        const y = heightfield.heightAt(x, z);
        if (y < 0.5) continue;
        dummy.position.set(x, y - 0.02, z);
        dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
        const s = 0.85 + rnd() * 0.4;
        dummy.scale.set(s, s * (0.9 + rnd() * 0.25), s);
        dummy.updateMatrix();
        mesh.setMatrixAt(placed, dummy.matrix);
        tint
          .copy(green)
          .lerp(
            gold,
            THREE.MathUtils.clamp(
              ((y - 0.9) / 7) * 0.55 + (rnd() - 0.5) * 0.2,
              0,
              1,
            ),
          );
        tint.multiplyScalar(0.96 + rnd() * 0.08);
        mesh.setColorAt(placed, tint);
        placed++;
      }

      if (fPlaced < flowerCount && rnd() < 0.3) {
        const blooms = 1 + (rnd() < 0.35 ? 1 : 0);
        for (let j = 0; j < blooms && fPlaced < flowerCount; j++) {
          const fa = rnd() * Math.PI * 2;
          const fr = 0.7 + rnd() * 0.9;
          const x = cx + Math.cos(fa) * fr;
          const z = cz + Math.sin(fa) * fr;
          const y = heightfield.heightAt(x, z);
          if (y < 0.5 || heightfield.slopeAt(x, z) > 0.6) continue;
          if (
            garden &&
            Math.hypot(x - garden.x, z - garden.z) < garden.r + 1.6
          )
            continue;
          dummy.position.set(x, y - 0.02, z);
          dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
          const s = 0.8 + rnd() * 0.5;
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          flowers.setMatrixAt(fPlaced, dummy.matrix);
          flowers.setColorAt(
            fPlaced,
            tint.set(
              PALETTE.flowers[(rnd() * PALETTE.flowers.length) | 0],
            ),
          );
          fPlaced++;
        }
      }
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    flowers.count = fPlaced;
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;

    return { grassMesh: mesh, flowerMesh: flowers };
  }, [count, flowerCount, seed, heightfield, spread]);

  useFrame(({ clock }) => {
    windU.current.value = clock.elapsedTime;
  });

  return (
    <group>
      <primitive object={grassMesh} />
      <primitive object={flowerMesh} />
    </group>
  );
}

/** Single grass tuft for catalog isolation. */
export function GrassTuft({ scale = 3 }: { scale?: number }) {
  const geo = useMemo(() => tuftGeometry(), []);
  return (
    <mesh geometry={geo} scale={scale} castShadow>
      <meshToonMaterial
        color={PALETTE.grass}
        gradientMap={GRADIENTS.g3}
        vertexColors
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function FlowerSprite({ scale = 4 }: { scale?: number }) {
  const geo = useMemo(() => flowerGeometry(), []);
  return (
    <mesh geometry={geo} scale={scale}>
      <meshToonMaterial
        color="#fff4e4"
        gradientMap={GRADIENTS.g3}
        vertexColors
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
