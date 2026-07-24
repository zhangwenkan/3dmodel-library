"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../core/palette";
import { mulberry32 } from "../core/rng";
import { GRADIENTS, outlined } from "../core/toon";
import type { Heightfield } from "../terrain/heightfield";
import { defaultHeightfield } from "../terrain/heightfield";

export type ShoreDressingProps = {
  pebbleCount?: number;
  starfishCount?: number;
  shellCount?: number;
  driftwoodCount?: number;
  seed?: number;
  heightfield?: Heightfield;
};

export function ShoreDressing({
  pebbleCount = 40,
  starfishCount = 5,
  shellCount = 6,
  driftwoodCount = 4,
  seed = 4242,
  heightfield = defaultHeightfield,
}: ShoreDressingProps) {
  const { pebbles, stars, shells, driftwood } = useMemo(() => {
    const rnd = mulberry32(seed);

    function sandSpot(yMin: number, yMax: number, tries = 80) {
      for (let i = 0; i < tries; i++) {
        const a = rnd() * Math.PI * 2;
        const d = heightfield.coastR(a) - rnd() * 5.0;
        const x = Math.cos(a) * d;
        const z = Math.sin(a) * d;
        const y = heightfield.heightAt(x, z);
        if (y >= yMin && y <= yMax && heightfield.slopeAt(x, z) < 0.8) {
          return { x, y, z };
        }
      }
      return null;
    }

    const pebMesh = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshToonMaterial({
        gradientMap: GRADIENTS.g3,
      }),
      pebbleCount,
    );
    pebMesh.castShadow = true;
    pebMesh.receiveShadow = true;
    const pebCols = PALETTE.pebbles.map((c) => new THREE.Color(c));
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    let n = 0;
    while (n < pebbleCount) {
      const p = sandSpot(0.18, 1.0);
      if (!p) break;
      const cluster = 1 + ((rnd() * 3.5) | 0);
      for (let j = 0; j < cluster && n < pebbleCount; j++) {
        const x = p.x + (rnd() - 0.5) * 1.1;
        const z = p.z + (rnd() - 0.5) * 1.1;
        const s = 0.07 + rnd() * 0.13;
        dummy.position.set(x, heightfield.heightAt(x, z) + s * 0.35, z);
        dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        dummy.scale.set(s, s * 0.6, s);
        dummy.updateMatrix();
        pebMesh.setMatrixAt(n, dummy.matrix);
        tint
          .copy(pebCols[(rnd() * pebCols.length) | 0])
          .multiplyScalar(0.92 + rnd() * 0.16);
        pebMesh.setColorAt(n, tint);
        n++;
      }
    }
    pebMesh.count = n;
    pebMesh.instanceMatrix.needsUpdate = true;
    if (pebMesh.instanceColor) pebMesh.instanceColor.needsUpdate = true;

    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 1.0 : 0.46;
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      if (i === 0) starShape.moveTo(sx, sy);
      else starShape.lineTo(sx, sy);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.12,
      bevelSegments: 1,
    });
    starGeo.rotateX(-Math.PI / 2);

    const starGroups: THREE.Group[] = [];
    for (let i = 0; i < starfishCount; i++) {
      const p = sandSpot(0.22, 0.85);
      if (!p) break;
      const g = new THREE.Group();
      g.position.set(p.x, p.y + 0.02, p.z);
      g.rotation.y = rnd() * Math.PI * 2;
      const s = 0.16 + rnd() * 0.12;
      const star = new THREE.Mesh(
        starGeo,
        new THREE.MeshToonMaterial({
          color: PALETTE.starfish[(rnd() * PALETTE.starfish.length) | 0],
          gradientMap: GRADIENTS.g3,
        }),
      );
      star.scale.setScalar(s);
      star.castShadow = true;
      outlined(g, star, 0.02);
      starGroups.push(g);
    }

    // scallop shells — sun-bleached body + hinge nub
    const shellBody = new THREE.MeshToonMaterial({
      color: "#f0cfa6",
      gradientMap: GRADIENTS.g3,
    });
    const shellHinge = new THREE.MeshToonMaterial({
      color: "#d9a06a",
      gradientMap: GRADIENTS.g3,
    });
    const shellGroups: THREE.Group[] = [];
    for (let i = 0; i < shellCount; i++) {
      const p = sandSpot(0.2, 0.9);
      if (!p) continue;
      const g = new THREE.Group();
      g.position.set(p.x, p.y + 0.015, p.z);
      g.rotation.y = rnd() * Math.PI * 2;
      const s = 0.8 + rnd() * 0.5;
      const sh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        shellBody,
      );
      sh.scale.set(s, 0.4 * s, 0.92 * s);
      sh.castShadow = true;
      outlined(g, sh, 0.013);
      const hinge = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        shellHinge,
      );
      hinge.position.set(0, 0.015, -0.095 * s);
      hinge.scale.setScalar(s);
      outlined(g, hinge, 0.009);
      shellGroups.push(g);
    }

    // driftwood — pale weathered branch + stub
    const woodMat = new THREE.MeshToonMaterial({
      color: "#b3a48c",
      gradientMap: GRADIENTS.g3,
    });
    const woodGroups: THREE.Group[] = [];
    for (let i = 0; i < driftwoodCount; i++) {
      const p = sandSpot(0.5, 1.4);
      if (!p) break;
      const g = new THREE.Group();
      g.position.set(p.x, p.y + 0.06, p.z);
      g.rotation.y = rnd() * Math.PI * 2;
      const len = 1.2 + rnd() * 1.1;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.085, len, 5),
        woodMat,
      );
      trunk.rotation.z = Math.PI / 2 + (rnd() - 0.5) * 0.15;
      trunk.castShadow = true;
      outlined(g, trunk, 0.02);
      const stub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.05, len * 0.35, 5),
        woodMat,
      );
      stub.position.set(len * 0.18, 0.03, 0);
      stub.rotation.z = 0.9 + rnd() * 0.5;
      stub.castShadow = true;
      outlined(g, stub, 0.02);
      woodGroups.push(g);
    }

    return {
      pebbles: pebMesh,
      stars: starGroups,
      shells: shellGroups,
      driftwood: woodGroups,
    };
  }, [
    pebbleCount,
    starfishCount,
    shellCount,
    driftwoodCount,
    seed,
    heightfield,
  ]);

  return (
    <group>
      <primitive object={pebbles} />
      {stars.map((g, i) => (
        <primitive key={`star-${i}`} object={g} />
      ))}
      {shells.map((g, i) => (
        <primitive key={`shell-${i}`} object={g} />
      ))}
      {driftwood.map((g, i) => (
        <primitive key={`wood-${i}`} object={g} />
      ))}
    </group>
  );
}

export function Starfish({
  position = [0, 0, 0] as [number, number, number],
  scale = 0.25,
  color = PALETTE.starfish[0],
}) {
  const geo = useMemo(() => {
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 1.0 : 0.46;
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      if (i === 0) starShape.moveTo(sx, sy);
      else starShape.lineTo(sx, sy);
    }
    starShape.closePath();
    const g = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.12,
      bevelSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  return (
    <mesh geometry={geo} position={position} scale={scale} castShadow>
      <meshToonMaterial color={color} gradientMap={GRADIENTS.g3} />
    </mesh>
  );
}
