"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { CROPS, cropById, type CropDef } from "../data/islandCatalog";
import { GRADIENTS, outlined } from "../core/toon";
// (useMemo already imported)

export type CropPlantProps = {
  cropId: string;
  /** 0 first leaves · 1 tuft · 2 bushy · 3 harvest. */
  stage?: 0 | 1 | 2 | 3;
  position?: [number, number, number];
  scale?: number;
};

function toon(c: string) {
  return new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENTS.g3 });
}

function leafBlade(color: string, len = 0.3, w = 0.11) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(w, len, 5), toon(color));
  m.geometry.translate(0, len / 2, 0);
  return m;
}

export function createCropStageMesh(crop: CropDef, stage: number): THREE.Group {
  const g = new THREE.Group();
  const look = crop.look;
  if (stage === 0) {
    for (const rot of [0.5, -0.6 + Math.PI]) {
      const l = leafBlade(look.leaf, 0.17, 0.06);
      l.rotation.z = 0.5;
      l.rotation.y = rot;
      g.add(l);
    }
  } else if (stage === 1) {
    for (let i = 0; i < 4; i++) {
      const l = leafBlade(look.leaf, 0.3, 0.09);
      l.rotation.z = 0.45 + (i % 2) * 0.2;
      l.rotation.y = (i / 4) * Math.PI * 2;
      g.add(l);
    }
  } else if (stage === 2) {
    for (let i = 0; i < 6; i++) {
      const l = leafBlade(look.leaf, 0.42, 0.12);
      l.rotation.z = 0.5 + (i % 3) * 0.12;
      l.rotation.y = (i / 6) * Math.PI * 2 + 0.3;
      g.add(l);
    }
    const hint = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), toon(look.main));
    hint.position.y = 0.1;
    outlined(g, hint, 0.014);
  } else {
    if (crop.id === "turnip") {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), toon("#f4f0e6"));
      bulb.position.y = 0.12;
      bulb.scale.y = 0.9;
      outlined(g, bulb, 0.02);
      for (let i = 0; i < 5; i++) {
        const l = leafBlade(look.leaf, 0.4, 0.1);
        l.position.y = 0.28;
        l.rotation.z = 0.32 + (i % 2) * 0.22;
        l.rotation.y = (i / 5) * Math.PI * 2;
        g.add(l);
      }
    } else if (crop.id === "carrot") {
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.16, 0.14, 12),
        toon(look.main),
      );
      top.position.y = 0.06;
      outlined(g, top, 0.016);
      for (let i = 0; i < 6; i++) {
        const l = leafBlade("#5f8a3c", 0.5, 0.09);
        l.position.y = 0.12;
        l.rotation.z = 0.22 + (i % 3) * 0.14;
        l.rotation.y = (i / 6) * Math.PI * 2;
        g.add(l);
      }
    } else if (crop.id === "sunberry") {
      for (const [bx, bz, br] of [
        [-0.14, 0.05, 0.2],
        [0.15, -0.04, 0.18],
        [0.01, 0.13, 0.17],
      ] as const) {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 9), toon("#4f7a2e"));
        bush.position.set(bx, 0.15, bz);
        outlined(g, bush, 0.018);
      }
      for (const [bx, by, bz] of [
        [-0.16, 0.3, 0.08],
        [0.12, 0.33, -0.06],
        [0.02, 0.26, 0.18],
        [0.2, 0.2, 0.12],
        [-0.05, 0.36, -0.12],
      ] as const) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.062, 9, 8), toon(look.main));
        berry.position.set(bx, by, bz);
        outlined(g, berry, 0.012);
      }
    } else if (crop.id === "moonbell") {
      for (const [sx, sz, h] of [
        [-0.1, 0.04, 0.62],
        [0.12, -0.06, 0.52],
      ] as const) {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.022, h, 6),
          toon("#5a7a5e"),
        );
        stem.position.set(sx, h / 2, sz);
        g.add(stem);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.15, 9), toon(look.main));
        bell.rotation.x = Math.PI;
        bell.position.set(sx + 0.05, h - 0.02, sz + 0.03);
        outlined(g, bell, 0.014);
        const bell2 = bell.clone();
        bell2.scale.setScalar(0.8);
        bell2.position.set(sx - 0.06, h - 0.14, sz - 0.02);
        outlined(g, bell2, 0.012);
      }
      const l = leafBlade(look.leaf, 0.3, 0.1);
      l.rotation.z = 0.6;
      g.add(l);
    } else if (crop.id === "pumpkin") {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), toon(look.main));
      body.position.y = 0.2;
      body.scale.set(1.15, 0.78, 1.15);
      outlined(g, body, 0.024);
      const rib = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), toon("#c96410"));
      rib.position.y = 0.2;
      rib.scale.set(0.42, 0.8, 1.17);
      g.add(rib);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.05, 0.14, 6),
        toon("#5e6e3a"),
      );
      stem.position.y = 0.48;
      stem.rotation.z = 0.15;
      outlined(g, stem, 0.012);
      const l = leafBlade("#4f7a2e", 0.34, 0.14);
      l.position.set(0.28, 0, 0.1);
      l.rotation.z = 0.9;
      g.add(l);
    }
  }
  return g;
}

export function CropPlant({
  cropId,
  stage = 3,
  position = [0, 0, 0],
  scale = 1,
}: CropPlantProps) {
  const group = useMemo(() => {
    const crop = cropById[cropId] ?? CROPS[0];
    return createCropStageMesh(crop, stage);
  }, [cropId, stage]);

  return <primitive object={group} position={position} scale={scale} />;
}
