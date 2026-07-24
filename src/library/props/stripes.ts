import * as THREE from "three";
import { GRADIENTS } from "../core/toon";

function toon(color: string) {
  return new THREE.MeshToonMaterial({ color, gradientMap: GRADIENTS.g3 });
}

/**
 * Striped fabric panel: n slats along width, alternating two colours.
 * `lined` adds a cream canvas lining just beneath (awnings seen from below).
 */
export function stripes(
  w: number,
  h: number,
  d: number,
  colA: string,
  colB: string,
  n = 5,
  lined = false,
): THREE.Group {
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
