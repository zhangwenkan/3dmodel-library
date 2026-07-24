"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE, WATER_LEVEL } from "../core/palette";
import { GRADIENTS } from "../core/toon";
import {
  createHeightfield,
  type Heightfield,
  type IslandOptions,
} from "./heightfield";

export type IslandTerrainProps = IslandOptions & {
  /** Main island plane size (default 110). */
  size?: number;
  /** Vertex segments (default 160). */
  segments?: number;
  /** Show flat seabed disc. */
  seabed?: boolean;
  /** Wetness 0–1. */
  wetness?: number;
  heightfield?: Heightfield;
};

export function IslandTerrain({
  size = 110,
  segments = 160,
  seabed = true,
  wetness = 0,
  heightfield: external,
  ...islandOpts
}: IslandTerrainProps) {
  const hf = useMemo(
    () => external ?? createHeightfield(islandOpts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [external],
  );
  const wetRef = useRef({ value: wetness });
  wetRef.current.value = wetness;

  const { mainGeo, isletGeo, material } = useMemo(() => {
    function raise(cx: number, cz: number, planeSize: number, seg: number) {
      const geo = new THREE.PlaneGeometry(planeSize, planeSize, seg, seg);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const slope = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) + cx;
        const z = pos.getZ(i) + cz;
        pos.setY(i, hf.heightAt(x, z));
        slope[i] = hf.slopeAt(x, z);
      }
      geo.setAttribute("aSlope", new THREE.BufferAttribute(slope, 1));
      geo.computeVertexNormals();
      return geo;
    }

    const mat = new THREE.MeshToonMaterial({ gradientMap: GRADIENTS.g4 });
    const U = {
      uSeabed: { value: new THREE.Color(PALETTE.seabed) },
      uSandWet: { value: new THREE.Color(PALETTE.sandWet) },
      uTideLine: { value: new THREE.Color(PALETTE.tideLine) },
      uSand: { value: new THREE.Color(PALETTE.sand) },
      uSandHi: { value: new THREE.Color(PALETTE.sandHi) },
      uGrass: { value: new THREE.Color(PALETTE.grass) },
      uGrassDry: { value: new THREE.Color(PALETTE.grassDry) },
      uRock: { value: new THREE.Color(PALETTE.rock) },
      uRockDk: { value: new THREE.Color(PALETTE.rockDk) },
      uWaterY: { value: WATER_LEVEL },
      uWet: wetRef.current,
      uIslet: {
        value: new THREE.Vector3(
          hf.islet?.x ?? 0,
          hf.islet?.z ?? 0,
          hf.islet?.r ?? 0,
        ),
      },
    };

    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader =
        /* glsl */ `
        attribute float aSlope;
        varying vec3 vWPos; varying float vSlopeV;
      ` +
        sh.vertexShader.replace(
          "#include <begin_vertex>",
          /* glsl */ `#include <begin_vertex>
        vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSlopeV = aSlope;`,
        );

      sh.fragmentShader =
        /* glsl */ `
        varying vec3 vWPos; varying float vSlopeV;
        uniform vec3 uSeabed, uSandWet, uTideLine, uSand, uSandHi, uGrass, uGrassDry, uRock, uRockDk;
        uniform float uWaterY; uniform float uWet;
        uniform vec3 uIslet;
        float thash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float tnoise(vec2 p){
          vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(thash(i), thash(i+vec2(1.0,0.0)), u.x),
                     mix(thash(i+vec2(0.0,1.0)), thash(i+vec2(1.0,1.0)), u.x), u.y);
        }
        float tfbm(vec2 p){ float v=0.0, amp=0.5; for(int k=0;k<3;k++){ v += amp*tnoise(p); p = p*2.03 + 7.1; amp *= 0.5; } return v; }
      ` +
        sh.fragmentShader.replace(
          "#include <color_fragment>",
          /* glsl */ `
        {
          vec2 P = vWPos.xz;
          float y = vWPos.y - uWaterY;
          float grain  = tnoise(P * 5.0);
          float mottle = tfbm(P * 0.33);
          float finger = tfbm(P * 0.16) - 0.5;
          float yd = y + (grain - 0.5) * 0.10;

          float WET_TOP = 0.40 + (mottle - 0.5) * 0.10;
          vec3 wet = mix(uSandWet * 0.90, uSandWet, smoothstep(-0.15, WET_TOP, yd));
          vec3 dry = uSand;
          dry = mix(dry, uSandHi, smoothstep(0.52, 0.62, mottle) * 0.75);
          dry *= 0.985 + grain * 0.035;
          vec3 sand = mix(wet, dry, smoothstep(WET_TOP, WET_TOP + 0.16, yd));
          float tide = smoothstep(WET_TOP + 0.02, WET_TOP + 0.10, yd) * (1.0 - smoothstep(WET_TOP + 0.16, WET_TOP + 0.26, yd));
          sand = mix(sand, uTideLine, tide * 0.55);
          sand = mix(sand, uTideLine * 0.72, tide * step(0.94, grain));
          sand = mix(sand, uSeabed, smoothstep(0.0, -2.3, yd) * 0.9);

          float edge = 1.55 + finger * 2.2;
          vec3 meadow = mix(uGrass, uGrassDry, clamp((y - edge) / 6.5 + (mottle - 0.5) * 0.5, 0.0, 1.0));
          meadow *= 0.97 + grain * 0.05;
          float gMix = smoothstep(edge - 0.10, edge + 0.10, yd + (grain - 0.5) * 0.22);
          float isletM = uIslet.z > 0.0
            ? 1.0 - smoothstep(uIslet.z * 0.55, uIslet.z * 0.9, distance(P, uIslet.xy))
            : 0.0;
          gMix *= (1.0 - isletM);
          vec3 c = mix(sand, meadow, gMix);

          float cliff = smoothstep(0.95, 1.25, vSlopeV) * smoothstep(1.6, 2.1, y) * (1.0 - isletM);
          vec3 rockC = mix(uRock, uRockDk, smoothstep(0.45, 0.75, tfbm(P * 0.55 + 3.7)));
          c = mix(c, rockC, cliff);

          c *= mix(1.0, 0.70, uWet);
          c = mix(c, c * vec3(0.90, 0.97, 1.08), uWet * 0.75);

          diffuseColor.rgb = c;
        }`,
        );
    };
    mat.customProgramCacheKey = () => "island-terrain-v1";

    const mainGeo = raise(0, 0, size, segments);
    let isletGeo: THREE.BufferGeometry | null = null;
    if (hf.islet) {
      const r = hf.islet.r * 2 + 8;
      const seg = Math.max(48, Math.floor(r * 0.8));
      isletGeo = raise(hf.islet.x, hf.islet.z, r, seg);
    }

    return { mainGeo, isletGeo, material: mat };
  }, [hf, size, segments]);

  return (
    <group>
      <mesh geometry={mainGeo} material={material} receiveShadow castShadow />
      {isletGeo && hf.islet && (
        <mesh
          geometry={isletGeo}
          material={material}
          position={[hf.islet.x, 0, hf.islet.z]}
          receiveShadow
          castShadow
        />
      )}
      {seabed && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -2.7, 0]}
          receiveShadow
        >
          <planeGeometry args={[560, 560]} />
          <meshToonMaterial
            color={new THREE.Color(PALETTE.seabed).multiplyScalar(0.72)}
            gradientMap={GRADIENTS.g4}
          />
        </mesh>
      )}
    </group>
  );
}
