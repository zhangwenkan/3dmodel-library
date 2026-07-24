"use client";

import { useLayoutEffect, useMemo, type MutableRefObject } from "react";
import * as THREE from "three";
import { PALETTE, SUN_POS } from "../core/palette";

export type SkyDomeProps = {
  top?: string;
  mid?: string;
  bot?: string;
  sunDir?: THREE.Vector3;
  halo?: number;
  radius?: number;
  /** Optional ref to the ShaderMaterial for day/night driving. */
  materialRef?: MutableRefObject<THREE.ShaderMaterial | null>;
};

export function SkyDome({
  top = PALETTE.skyTop,
  mid = PALETTE.skyMid,
  bot = PALETTE.skyBot,
  sunDir,
  halo = 1,
  radius = 500,
  materialRef,
}: SkyDomeProps) {
  const material = useMemo(() => {
    const dir =
      sunDir?.clone().normalize() ??
      new THREE.Vector3(SUN_POS.x, SUN_POS.y, SUN_POS.z).normalize();

    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color(top) },
        mid: { value: new THREE.Color(mid) },
        bot: { value: new THREE.Color(bot) },
        uSunDir: { value: dir },
        uHalo: { value: halo },
        uBotEdge: { value: 0.56 },
        uTopEdge: { value: 0.8 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vWorld;
        uniform vec3 top, mid, bot, uSunDir;
        uniform float uHalo, uBotEdge, uTopEdge;
        void main() {
          vec3 d = normalize(vWorld - cameraPosition);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 c = mix(bot, mid, smoothstep(0.485, uBotEdge, h));
          c = mix(c, top, smoothstep(uBotEdge, uTopEdge, h));
          float s = clamp(dot(d, normalize(uSunDir)), 0.0, 1.0);
          vec3 glow = vec3(1.00, 0.86, 0.62) * pow(s, 60.0) * 0.15 * uHalo
                    + vec3(1.00, 0.80, 0.55) * pow(s,  5.0) * 0.11 * uHalo;
          c += glow * clamp(vec3(1.0) - c, 0.0, 1.0);
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
  }, [top, mid, bot, sunDir, halo]);

  useLayoutEffect(() => {
    if (materialRef) materialRef.current = material;
    return () => {
      if (materialRef && materialRef.current === material) {
        materialRef.current = null;
      }
    };
  }, [material, materialRef]);

  return (
    <mesh frustumCulled={false} material={material}>
      <sphereGeometry args={[radius, 32, 16]} />
    </mesh>
  );
}
