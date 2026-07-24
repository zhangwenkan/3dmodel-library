"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { GRADIENTS, outlined } from "../core/toon";

/** Toon material — MeshToon WITHOUT flatShading (per library style). */
function toon(c: string) {
  return new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
}

/**
 * Tiny world meshes for droppable / findable items.
 */
export function createItemMesh(id: string): THREE.Group {
  const g = new THREE.Group();

  if (id === "acorn") {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 9), toon("#c98a4e"));
    nut.scale.y = 1.2;
    outlined(g, nut, 0.014);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      toon("#7a5638"),
    );
    cap.position.y = 0.045;
    outlined(g, cap, 0.014);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.016, 0.07, 5),
      toon("#5e3f28"),
    );
    stem.position.y = 0.13;
    g.add(stem);
  } else if (id === "twig") {
    const main = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.028, 0.5, 5),
      toon("#8a5f38"),
    );
    main.rotation.z = 1.35;
    main.position.y = 0.04;
    outlined(g, main, 0.012);
    const sub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 0.2, 5),
      toon("#8a5f38"),
    );
    sub.rotation.z = 0.55;
    sub.position.set(0.1, 0.1, 0);
    outlined(g, sub, 0.01);
  } else if (id === "crabapple") {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), toon("#d94f3a"));
    a.scale.y = 0.92;
    outlined(g, a, 0.015);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.08, 5),
      toon("#5e3f28"),
    );
    stem.position.y = 0.12;
    g.add(stem);
  } else if (id === "coconut") {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), toon("#7a5a34"));
    nut.scale.y = 1.15;
    outlined(g, nut, 0.016);
    for (const a of [0, 2.1, 4.2]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), toon("#4a3520"));
      dot.position.set(Math.cos(a) * 0.045, 0.125, Math.sin(a) * 0.045);
      g.add(dot);
    }
  } else if (id.startsWith("seed_")) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.045), toon("#e8d9b8"));
    outlined(g, pack, 0.014);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.05), toon("#f6ecd4"));
    g.add(band);
    g.rotation.x = -0.4;
  } else if (id === "shell") {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon("#f0cfa6"));
    s.scale.set(1, 0.45, 0.95);
    outlined(g, s, 0.014);
    const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), toon("#d9a06a"));
    hinge.position.set(0, 0.02, -0.1);
    outlined(g, hinge, 0.01);
  } else if (id === "seaglass") {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), toon("#8ce0cc"));
    s.scale.y = 0.7;
    outlined(g, s, 0.013);
  } else if (id === "starshell" || id === "sunstar") {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 1 : 0.46;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.12,
      bevelSegments: 1,
    });
    geo.rotateX(-Math.PI / 2);
    const star = new THREE.Mesh(
      geo,
      toon(id === "sunstar" ? "#e8b93c" : "#f2b8a0"),
    );
    star.scale.setScalar(id === "sunstar" ? 0.15 : 0.13);
    outlined(g, star, 0.015);
  } else if (id === "pearl") {
    const seat = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), toon("#d9a06a"));
    seat.scale.set(1, 0.3, 0.95);
    outlined(g, seat, 0.012);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), toon("#f2e6ea"));
    p.position.y = 0.075;
    outlined(g, p, 0.012);
  } else if (id === "fiber") {
    // green strands / meadow fiber bundle
    for (let i = 0; i < 5; i++) {
      const strand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.018, 0.42 + (i % 3) * 0.04, 5),
        toon(i % 2 === 0 ? "#7fa848" : "#6a9a3e"),
      );
      strand.position.set((i - 2) * 0.028, 0.18, (i % 2) * 0.02);
      strand.rotation.z = (i - 2) * 0.12;
      strand.rotation.x = 0.15 * (i % 2 === 0 ? 1 : -1);
      outlined(g, strand, 0.01);
    }
    const bind = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8),
      toon("#c9a97a"),
    );
    bind.position.y = 0.12;
    bind.rotation.z = Math.PI / 2;
    g.add(bind);
  } else if (id === "clover") {
    // four-leaf clover
    const leafGeo = new THREE.SphereGeometry(0.07, 10, 8);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leaf = new THREE.Mesh(leafGeo, toon("#5f9a3c"));
      leaf.scale.set(1, 0.35, 0.85);
      leaf.position.set(Math.cos(ang) * 0.055, 0.04, Math.sin(ang) * 0.055);
      leaf.rotation.y = ang;
      outlined(g, leaf, 0.01);
    }
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.016, 0.14, 5),
      toon("#4a7a30"),
    );
    stem.position.y = -0.05;
    g.add(stem);
  } else if (id === "icecream") {
    // waffle cone + three scoops
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.22, 8),
      toon("#e8b86a"),
    );
    cone.position.y = 0.05;
    cone.rotation.x = Math.PI; // point down
    outlined(g, cone, 0.012);
    const scoops: [string, number][] = [
      ["#f2a0b8", 0.2],
      ["#fff6e4", 0.3],
      ["#8ce0cc", 0.4],
    ];
    for (const [col, y] of scoops) {
      const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), toon(col));
      scoop.position.y = y;
      outlined(g, scoop, 0.012);
    }
  } else {
    // fallback: small beige pebble so unknown ids still render
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), toon("#d9c4a0"));
    outlined(g, m, 0.012);
  }

  return g;
}

export type ItemMeshProps = {
  id: string;
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
};

/** R3F wrapper around `createItemMesh`. */
export function ItemMesh({
  id,
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
}: ItemMeshProps) {
  const group = useMemo(() => createItemMesh(id), [id]);
  return (
    <primitive
      object={group}
      position={position}
      scale={scale}
      rotation={[0, rotationY, 0]}
    />
  );
}
