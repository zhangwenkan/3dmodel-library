"use client";

import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";
import { PALETTE, SUN_POS, WATER_LEVEL } from "../core/palette";
import { useDayNightOptional } from "../environment/DayNightEnvironment";
import type { Heightfield } from "../terrain/heightfield";
import { defaultHeightfield } from "../terrain/heightfield";

export type OceanProps = {
  /** Ocean plane size (default 460). */
  size?: number;
  /** Plane segments (default 200 for perf). */
  segments?: number;
  heightfield?: Heightfield;
  /** Bake resolution for depth texture (default 640). */
  bakeN?: number;
  /** Span for baked heightfield (default = size). */
  bakeSpan?: number;
  /** Include far-sea annulus past the plane edge. */
  farSea?: boolean;
  /** Include shore-hugging swash rings. */
  swash?: boolean;
  /** Auto-advance uTime from R3F clock (default true). */
  autoUpdate?: boolean;
  /**
   * When true (default) and mounted under DayNightEnvironment, automatically
   * applies waterLight / foamLight / horizon / sunOffset each frame.
   */
  syncDayNight?: boolean;
};

export type OceanHandle = {
  mesh: THREE.Mesh | null;
  update: (t: number) => void;
  setSunDir: (dir: THREE.Vector3) => void;
  setLight: (body: THREE.Color | THREE.ColorRepresentation, foam?: THREE.Color | THREE.ColorRepresentation) => void;
  setHorizon: (c: THREE.Color | THREE.ColorRepresentation) => void;
  setPlayer: (p: { x: number; z: number }, wading: number) => void;
  setBoat: (
    p: { x: number; z: number },
    heading: number,
    k: number,
    ab?: { a: number; b: number },
  ) => void;
};

// ---------------------------------------------------------------------------
// Bake island heightfield → half-float R texture for true water depth
// ---------------------------------------------------------------------------
function bakeTerrainTexture(hf: Heightfield, N: number, span: number) {
  const data = new Uint16Array(N * N);
  const toHalf = THREE.DataUtils.toHalfFloat;
  for (let r = 0; r < N; r++) {
    const z = (r / (N - 1)) * span - span / 2;
    for (let c = 0; c < N; c++) {
      const x = (c / (N - 1)) * span - span / 2;
      data[r * N + c] = toHalf(hf.heightAt(x, z));
    }
  }
  const tex = new THREE.DataTexture(
    data,
    N,
    N,
    THREE.RedFormat,
    THREE.HalfFloatType,
  );
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function defaultSunDir() {
  return new THREE.Vector3(SUN_POS.x, SUN_POS.y, SUN_POS.z).normalize();
}

// ---------------------------------------------------------------------------
// Far sea annulus — continues water past the detailed plane edge
// ---------------------------------------------------------------------------
function buildFarSeaGeometry() {
  const SEG = 720;
  const ROWS = [228, 230, 233, 237, 243, 252, 266, 290, 330, 400, 520, 690];
  const R = ROWS.length;
  const pos = new Float32Array(SEG * R * 3);
  for (let j = 0; j < SEG; j++) {
    const a = (j / SEG) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let i = 0; i < R; i++) {
      const o = (j * R + i) * 3;
      pos[o] = ca * ROWS[i];
      pos[o + 1] = 0;
      pos[o + 2] = sa * ROWS[i];
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < SEG; j++) {
    const j2 = (j + 1) % SEG;
    for (let i = 0; i < R - 1; i++) {
      const a0 = j * R + i;
      const b0 = j2 * R + i;
      const c0 = j2 * R + i + 1;
      const d0 = j * R + i + 1;
      idx.push(a0, c0, b0, a0, d0, c0);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}

function createFarSeaMaterial() {
  const W = PALETTE.water;
  return new THREE.ShaderMaterial({
    fog: true,
    side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uMid: { value: new THREE.Color(W.mid) },
        uDeep: { value: new THREE.Color(W.deep) },
        uAbyss: { value: new THREE.Color(W.abyss) },
        uFoam: { value: new THREE.Color(W.foam) },
        uSparkle: { value: new THREE.Color(W.sparkle) },
        uSunDir: { value: defaultSunDir() },
        uLight: { value: new THREE.Color(1, 1, 1) },
        uLightF: { value: new THREE.Color(1, 1, 1) },
        uHorizon: { value: new THREE.Color(PALETTE.skyBot) },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld; varying vec3 vNormal; varying float vWave;
      #include <fog_pars_vertex>
      void main() {
        vec2 P = vec2(position.x, position.z);
        vec2 D[4]; float A[4]; float L[4]; float Q[4]; float SP[4];
        D[0]=normalize(vec2( 1.0, 0.25)); A[0]=0.13;  L[0]=30.0; Q[0]=0.42; SP[0]=1.1;
        D[1]=normalize(vec2(-0.6, 1.0 )); A[1]=0.075; L[1]=16.0; Q[1]=0.45; SP[1]=1.4;
        D[2]=normalize(vec2( 0.4,-0.9 )); A[2]=0.05;  L[2]= 9.5; Q[2]=0.50; SP[2]=1.8;
        D[3]=normalize(vec2( 1.0, 0.9 )); A[3]=0.035; L[3]= 6.0; Q[3]=0.55; SP[3]=2.2;
        vec3 disp = vec3(0.0); vec3 nrm = vec3(0.0); float wave = 0.0;
        for (int i = 0; i < 4; i++) {
          float k = 6.2831853 / L[i];
          float w = SP[i] * k;
          float phi = k * dot(D[i], P) - w * uTime;
          float c = cos(phi), s = sin(phi);
          float WA = k * A[i];
          disp.x += Q[i]*A[i]*D[i].x*c;
          disp.z += Q[i]*A[i]*D[i].y*c;
          disp.y += A[i]*s;
          nrm.x  += D[i].x*WA*c;
          nrm.z  += D[i].y*WA*c;
          nrm.y  += Q[i]*WA*s;
          wave   += A[i]*s;
        }
        vec3 newPos = position + disp;
        newPos.y -= 0.06;
        vNormal = normalize(vec3(-nrm.x, 1.0 - nrm.y, -nrm.z));
        vWave = wave;
        vec4 wp = modelMatrix * vec4(newPos, 1.0); vWorld = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uMid; uniform vec3 uDeep; uniform vec3 uAbyss; uniform vec3 uFoam; uniform vec3 uSparkle;
      uniform vec3 uSunDir; uniform float uTime; uniform vec3 uLight; uniform vec3 uLightF;
      uniform vec3 uHorizon;
      varying vec3 vWorld; varying vec3 vNormal; varying float vWave;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float vnoise(vec2 p){
        vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
                   mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
      }
      float fbm(vec2 p){ float v=0.0, amp=0.5; for(int k=0;k<4;k++){ v += amp*vnoise(p); p = p*2.03 + 7.1; amp *= 0.5; } return v; }
      void main() {
        vec2 P = vWorld.xz;
        float dn = 2.52 + (fbm(P * 0.11) - 0.5) * 0.5;
        vec3 c = mix(uMid, uDeep, smoothstep(2.40, 4.40, dn));
        float abyssK = smoothstep(158.0, 196.0, length(P) + (fbm(P * 0.03) - 0.5) * 26.0) * 0.85;
        #ifdef USE_FOG
          abyssK *= 1.0 - smoothstep(fogNear * 0.55, fogFar * 0.62, vFogDepth);
        #endif
        c = mix(c, uAbyss, abyssK);
        float jelly = floor(fbm(P * 0.05 + vec2(uTime*0.02, -uTime*0.015)) * 4.0) / 4.0;
        c *= 0.95 + jelly * 0.10;
        c *= 1.0 + clamp(vWave, -0.20, 0.30) * 0.5;
        float ndl = clamp(dot(normalize(vNormal), normalize(uSunDir)), 0.0, 1.0);
        c *= 0.985 + 0.05 * step(0.60, ndl);
        c *= uLight;
        float s1 = vnoise(P * 1.6 + vec2(uTime * 0.35, -uTime * 0.22));
        float s2 = vnoise(P * 1.7 - vec2(uTime * 0.28,  uTime * 0.31));
        float glint = step(0.72, s1 * s2) * step(0.35, ndl);
        c = mix(c, uSparkle * uLightF, glint * 0.8);
        float cap = step(0.20, vWave) * step(0.90, vnoise(P * 1.3 + uTime * 0.2));
        c = mix(c, uFoam * uLightF, smoothstep(0.12, 0.55, cap * 0.55));
        gl_FragColor = vec4(c, 1.0);
        #ifdef USE_FOG
          float fogK = smoothstep(fogNear, fogFar, vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uHorizon, fogK), fogK);
        #endif
      }`,
  });
}

// ---------------------------------------------------------------------------
// Swash ring — shore-hugging strip with bright waterline band
// ---------------------------------------------------------------------------
function swashGeometry(
  SEG: number,
  cx: number,
  cz: number,
  coastAt: (a: number) => number,
  heightAt: (x: number, z: number) => number,
) {
  const ROWS = [-0.38, -0.26, -0.16, -0.08, -0.02, 0.05, 0.14, 0.26, 0.40, 0.55];
  const R = ROWS.length;
  const pos = new Float32Array(SEG * R * 3);
  const dep = new Float32Array(SEG * R);
  const idx: number[] = [];
  for (let j = 0; j < SEG; j++) {
    const a = (j / SEG) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let i = 0; i < R; i++) {
      let r = coastAt(a) + 3.333 * ROWS[i];
      for (let k = 0; k < 4; k++) {
        const h = heightAt(cx + ca * r, cz + sa * r);
        const g =
          (heightAt(cx + ca * (r + 0.25), cz + sa * (r + 0.25)) - h) / 0.25;
        if (Math.abs(g) > 1e-3) r -= (h + ROWS[i]) / g;
      }
      const x = cx + ca * r;
      const z = cz + sa * r;
      const h = heightAt(x, z);
      const o = j * R + i;
      pos[o * 3] = x;
      pos[o * 3 + 1] = h + 0.018;
      pos[o * 3 + 2] = z;
      dep[o] = -h;
    }
  }
  for (let j = 0; j < SEG; j++) {
    const j2 = (j + 1) % SEG;
    for (let i = 0; i < R - 1; i++) {
      const a0 = j * R + i;
      const b0 = j2 * R + i;
      const c0 = j2 * R + i + 1;
      const d0 = j * R + i + 1;
      idx.push(a0, b0, c0, a0, c0, d0);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aDepth", new THREE.BufferAttribute(dep, 1));
  geo.setIndex(idx);
  return geo;
}

function createSwashMaterial() {
  const W = PALETTE.water;
  return new THREE.ShaderMaterial({
    fog: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uFoam: { value: new THREE.Color(W.foam) },
        uLagoon: { value: new THREE.Color(W.lagoon) },
        uLight: { value: new THREE.Color(1, 1, 1) },
        uLightF: { value: new THREE.Color(1, 1, 1) },
        uHorizon: { value: new THREE.Color(PALETTE.skyBot) },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute float aDepth;
      varying float vD; varying vec2 vP;
      #include <fog_pars_vertex>
      void main() {
        vD = aDepth;
        vec3 p = position;
        vP = vec2(p.x, p.z);
        if (aDepth > 0.02) {
          vec2 P = vP;
          vec2 D[4]; float A[4]; float L[4]; float SP[4];
          D[0]=normalize(vec2( 1.0, 0.25)); A[0]=0.13;  L[0]=30.0; SP[0]=1.1;
          D[1]=normalize(vec2(-0.6, 1.0 )); A[1]=0.075; L[1]=16.0; SP[1]=1.4;
          D[2]=normalize(vec2( 0.4,-0.9 )); A[2]=0.05;  L[2]= 9.5; SP[2]=1.8;
          D[3]=normalize(vec2( 1.0, 0.9 )); A[3]=0.035; L[3]= 6.0; SP[3]=2.2;
          float wy = 0.0;
          for (int i = 0; i < 4; i++) {
            float k = 6.2831853 / L[i];
            wy += A[i] * sin(k * dot(D[i], P) - SP[i] * k * uTime);
          }
          p.y = max(p.y, wy + 0.012);
        }
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uFoam; uniform vec3 uLagoon;
      uniform vec3 uLight; uniform vec3 uLightF; uniform vec3 uHorizon;
      varying float vD; varying vec2 vP;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float vnoise(vec2 p){
        vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
                   mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
      }
      // KEEP IN SYNC with the identical function in the ocean plane shader.
      float waterline(vec2 P, float t) {
        float sc = vnoise(P * 0.45 + t * 0.05);
        float push = 0.5 + 0.5 * (0.62 * sin(t * 0.70 + sc * 2.2)
                                + 0.38 * sin(t * 0.47 + sc * 1.3 + 1.7));
        push = clamp(push, 0.0, 1.0);
        push = push * push * (3.0 - 2.0 * push);
        float scal = (vnoise(P * 0.70 + t * 0.08) - 0.5) * 0.14
                   + (vnoise(P * 1.60 - t * 0.06) - 0.5) * 0.06;
        return mix(0.13, -0.16, push) + scal;
      }
      void main() {
        vec2 P = vP;
        float E = waterline(P, uTime);
        float Ew = min(E, min(waterline(P, uTime - 1.3), waterline(P, uTime - 2.6)));

        float lace = vnoise(P * 3.1 + vec2(uTime * 0.10, uTime * 0.07));
        float eF = E + (lace - 0.5) * 0.05;

        float BW = 0.14;
        float band = smoothstep(eF, eF + 0.030, vD) * (1.0 - smoothstep(eF + BW, eF + BW + 0.045, vD));
        float melt = smoothstep(E + BW * 0.5, E + BW, vD);
        vec3 bandCol = mix(uFoam * uLightF, uLagoon * uLight, melt * 0.5);

        float bubZone = smoothstep(eF - 0.005, eF + 0.03, vD) * (1.0 - smoothstep(eF + 0.10, eF + 0.18, vD));
        float bub = step(0.74, vnoise(P * 5.0 + vec2(uTime * 0.12, -uTime * 0.09))) * bubZone;

        float film = smoothstep(E + 0.02, E + 0.07, vD) * (1.0 - smoothstep(0.03, 0.18, vD));
        vec3 filmCol = mix(uLagoon * uLight, uFoam * uLightF, 0.25);

        float wet = smoothstep(Ew, Ew + 0.05, vD) * (1.0 - smoothstep(E - 0.02, E + 0.03, vD));
        float age = clamp((E - vD) / max(E - Ew, 1e-3), 0.0, 1.0);
        float wetA = wet * mix(0.45, 0.12, age);
        vec3 wetCol = vec3(0.30, 0.23, 0.16) * uLight;

        float surf = clamp(band * 1.3 + bub, 0.0, 1.0);
        vec3 col = mix(filmCol, bandCol, surf);
        col = mix(wetCol, col, clamp(surf + film * 0.7, 0.0, 1.0));
        float alpha = max(max(band * (0.95 - 0.30 * melt), bub * 0.55), film * 0.26);
        alpha = max(alpha, wetA);

        gl_FragColor = vec4(col, alpha);
        #ifdef USE_FOG
          float fogK = smoothstep(fogNear, fogFar, vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uHorizon, fogK), fogK);
        #endif
      }`,
  });
}

// ---------------------------------------------------------------------------
// Main ocean plane material
// ---------------------------------------------------------------------------
function createOceanMaterial(
  terra: THREE.DataTexture,
  span: number,
  waterY: number,
) {
  const W = PALETTE.water;
  return new THREE.ShaderMaterial({
    fog: true,
    transparent: true,
    depthWrite: false,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uLagoon: { value: new THREE.Color(W.lagoon) },
        uShallow: { value: new THREE.Color(W.shallow) },
        uMid: { value: new THREE.Color(W.mid) },
        uDeep: { value: new THREE.Color(W.deep) },
        uAbyss: { value: new THREE.Color(W.abyss) },
        uFoam: { value: new THREE.Color(W.foam) },
        uSparkle: { value: new THREE.Color(W.sparkle) },
        uSunDir: { value: defaultSunDir() },
        uLight: { value: new THREE.Color(1, 1, 1) },
        uLightF: { value: new THREE.Color(1, 1, 1) },
        uHorizon: { value: new THREE.Color(PALETTE.skyBot) },
        uPlayer: { value: new THREE.Vector2(0, 0) },
        uPlayerIn: { value: 0 },
        uBoat: { value: new THREE.Vector2(0, 0) },
        uBoatDir: { value: new THREE.Vector2(0, 1) },
        uBoatIn: { value: 0 },
        uBoatAB: { value: new THREE.Vector2(2.1, 1.1) },
        uTerra: { value: terra },
        uSpan: { value: span },
        uWaterY: { value: waterY },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform sampler2D uTerra; uniform float uSpan; uniform float uWaterY;
      varying vec3 vWorld; varying vec3 vNormal; varying float vWave;
      #include <fog_pars_vertex>
      void main() {
        vec2 P = vec2(position.x, position.z);
        vec2 D[4]; float A[4]; float L[4]; float Q[4]; float SP[4];
        D[0]=normalize(vec2( 1.0, 0.25)); A[0]=0.13;  L[0]=30.0; Q[0]=0.42; SP[0]=1.1;
        D[1]=normalize(vec2(-0.6, 1.0 )); A[1]=0.075; L[1]=16.0; Q[1]=0.45; SP[1]=1.4;
        D[2]=normalize(vec2( 0.4,-0.9 )); A[2]=0.05;  L[2]= 9.5; Q[2]=0.50; SP[2]=1.8;
        D[3]=normalize(vec2( 1.0, 0.9 )); A[3]=0.035; L[3]= 6.0; Q[3]=0.55; SP[3]=2.2;

        vec3 disp = vec3(0.0); vec3 nrm = vec3(0.0); float wave = 0.0;
        for (int i = 0; i < 4; i++) {
          float k = 6.2831853 / L[i];
          float w = SP[i] * k;
          float phi = k * dot(D[i], P) - w * uTime;
          float c = cos(phi), s = sin(phi);
          float WA = k * A[i];
          disp.x += Q[i]*A[i]*D[i].x*c;
          disp.z += Q[i]*A[i]*D[i].y*c;
          disp.y += A[i]*s;
          nrm.x  += D[i].x*WA*c;
          nrm.z  += D[i].y*WA*c;
          nrm.y  += Q[i]*WA*s;
          wave   += A[i]*s;
        }
        vec3 newPos = position + disp;
        // shore hug: inside the swash strip the surface never dips below the sand
        float terra = texture2D(uTerra, P / uSpan + 0.5).r;
        float dd = uWaterY - terra;
        float hug = smoothstep(-0.55, -0.30, dd) * (1.0 - smoothstep(0.45, 0.65, dd));
        newPos.y = max(newPos.y, terra + 0.012 - (1.0 - hug) * 12.0);
        vNormal = normalize(vec3(-nrm.x, 1.0 - nrm.y, -nrm.z));
        vWave = wave;
        vec4 wp = modelMatrix * vec4(newPos, 1.0); vWorld = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLagoon; uniform vec3 uShallow; uniform vec3 uMid; uniform vec3 uDeep;
      uniform vec3 uAbyss;
      uniform vec3 uFoam; uniform vec3 uSparkle; uniform vec3 uSunDir; uniform float uTime;
      uniform vec3 uLight; uniform vec3 uLightF; uniform vec3 uHorizon;
      uniform vec2 uPlayer; uniform float uPlayerIn;
      uniform vec2 uBoat; uniform vec2 uBoatDir; uniform float uBoatIn; uniform vec2 uBoatAB;
      uniform sampler2D uTerra; uniform float uSpan; uniform float uWaterY;
      varying vec3 vWorld; varying vec3 vNormal; varying float vWave;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float vnoise(vec2 p){
        vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
                   mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
      }
      float fbm(vec2 p){ float v=0.0, amp=0.5; for(int k=0;k<4;k++){ v += amp*vnoise(p); p = p*2.03 + 7.1; amp *= 0.5; } return v; }
      // KEEP IN SYNC with the identical function in the swash-ring shader.
      float waterline(vec2 P, float t) {
        float sc = vnoise(P * 0.45 + t * 0.05);
        float push = 0.5 + 0.5 * (0.62 * sin(t * 0.70 + sc * 2.2)
                                + 0.38 * sin(t * 0.47 + sc * 1.3 + 1.7));
        push = clamp(push, 0.0, 1.0);
        push = push * push * (3.0 - 2.0 * push);
        float scal = (vnoise(P * 0.70 + t * 0.08) - 0.5) * 0.14
                   + (vnoise(P * 1.60 - t * 0.06) - 0.5) * 0.06;
        return mix(0.13, -0.16, push) + scal;
      }
      void main() {
        vec2 P = vWorld.xz;
        float terra = texture2D(uTerra, P / uSpan + 0.5).r;
        float d = uWaterY - terra;

        float wob = (fbm(P * 0.11) - 0.5) * 0.5;
        float dn = d + wob;
        vec3 c = uLagoon;
        c = mix(c, uShallow, smoothstep(0.30, 1.10, dn));
        c = mix(c, uMid,     smoothstep(1.10, 2.40, dn));
        c = mix(c, uDeep,    smoothstep(2.40, 4.40, dn));
        float abyssK = smoothstep(158.0, 196.0, length(P) + (fbm(P * 0.03) - 0.5) * 26.0) * 0.85;
        #ifdef USE_FOG
          abyssK *= 1.0 - smoothstep(fogNear * 0.55, fogFar * 0.62, vFogDepth);
        #endif
        c = mix(c, uAbyss, abyssK);

        float jelly = floor(fbm(P * 0.05 + vec2(uTime*0.02, -uTime*0.015)) * 4.0) / 4.0;
        c *= 0.95 + jelly * 0.10;

        c *= 1.0 + clamp(vWave, -0.20, 0.30) * 0.5;

        float ndl = clamp(dot(normalize(vNormal), normalize(uSunDir)), 0.0, 1.0);
        c *= 0.985 + 0.05 * step(0.60, ndl);

        c *= uLight;

        float s1 = vnoise(P * 1.6 + vec2(uTime * 0.35, -uTime * 0.22));
        float s2 = vnoise(P * 1.7 - vec2(uTime * 0.28,  uTime * 0.31));
        float glint = step(0.72, s1 * s2) * step(0.35, ndl) * smoothstep(0.5, 2.0, d);
        c = mix(c, uSparkle * uLightF, glint * 0.8);

        float E = waterline(P, uTime);
        float sc2 = vnoise(P * 0.90 - uTime * 0.04);

        float wob2 = (vnoise(P * 0.85 + uTime * 0.06) - 0.5) * 0.34;
        float bands = 0.0;
        for (int b = 0; b < 1; b++) {
          float fb = float(b);
          float u = (d + wob2) * (0.85 + fb * 0.12) + uTime * (0.115 + fb * 0.035) + fb * 0.37;
          float stripe = 1.0 - smoothstep(0.045, 0.115, abs(fract(u) - 0.5));
          stripe *= 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.23 + fb * 0.07) + fb * 2.1 + sc2 * 2.0));
          stripe *= smoothstep(0.35, 0.65, vnoise(P * 2.2 + fb * 7.0 + uTime * 0.05)
                               + smoothstep(E + 0.05, E + 0.45, d));
          stripe *= smoothstep(E + 0.06, E + 0.30, d) * (1.0 - smoothstep(1.15, 1.75, d));
          bands += stripe;
        }
        bands = min(bands, 1.0);

        float trailZone = smoothstep(E + 0.10, E + 0.45, d) * (1.0 - smoothstep(0.65, 1.05, d));
        float speck = step(0.83 + 0.14 * smoothstep(0.2, 0.9, d), vnoise(P * 2.6 + vec2(0.0, uTime * 0.12)));
        float trail = trailZone * speck;

        float cap = step(0.20, vWave) * step(0.90, vnoise(P * 1.3 + uTime * 0.2)) * smoothstep(1.2, 2.5, d);

        float pd = length(P - uPlayer);
        pd += (vnoise(P * 2.2 + uTime * 0.25) - 0.5) * 0.08;
        float pr = 0.44 + 0.025 * sin(uTime * 1.3) + 0.08 * smoothstep(0.4, 1.0, uPlayerIn);
        float wade = (1.0 - smoothstep(0.05, 0.14, abs(pd - pr))) * 0.85;
        float mist = (1.0 - smoothstep(0.12, 0.4, pd)) * 0.3;
        wade = (wade + mist) * min(uPlayerIn * 2.2, 1.0) * smoothstep(E + 0.02, E + 0.12, d);

        vec2 bv = P - uBoat;
        vec2 bl = vec2(dot(bv, uBoatDir), dot(bv, vec2(uBoatDir.y, -uBoatDir.x)));
        float be = length(bl / uBoatAB);
        be += (vnoise(P * 1.8 + uTime * 0.2) - 0.5) * 0.04;
        float collar = (1.0 - smoothstep(0.03, 0.09, abs(be - 1.0 - 0.015 * sin(uTime * 1.1)))) * 0.8;
        collar *= min(uBoatIn * 1.8, 1.0);

        float foamAmt = clamp(bands * 0.85 + trail * 0.8 + cap * 0.55 + wade + collar * 0.8, 0.0, 1.0);
        foamAmt = smoothstep(0.12, 0.55, foamAmt);
        c = mix(c, uFoam * uLightF, foamAmt);

        float base = mix(0.38, 1.0, smoothstep(0.05, 3.2, d));
        base *= smoothstep(E - 0.02, E + 0.09, d);
        float alpha = max(base, foamAmt);

        gl_FragColor = vec4(c, alpha);
        #ifdef USE_FOG
          float fogK = smoothstep(fogNear, fogFar, vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uHorizon, fogK), fogK);
        #endif
      }`,
  });
}

function toColor(c: THREE.Color | THREE.ColorRepresentation): THREE.Color {
  return c instanceof THREE.Color ? c : new THREE.Color(c);
}

// ---------------------------------------------------------------------------
// Ocean component
// ---------------------------------------------------------------------------
export const Ocean = forwardRef<OceanHandle, OceanProps>(function Ocean(
  {
    size = 460,
    segments = 200,
    heightfield = defaultHeightfield,
    bakeN = 640,
    bakeSpan,
    farSea = true,
    swash = true,
    autoUpdate = true,
    syncDayNight = true,
  },
  ref,
) {
  const dayNight = useDayNightOptional();
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const farMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const swashMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const span = bakeSpan ?? size;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [size, segments]);

  const material = useMemo(() => {
    const terra = bakeTerrainTexture(heightfield, bakeN, span);
    const mat = createOceanMaterial(terra, span, WATER_LEVEL);
    matRef.current = mat;
    return mat;
  }, [heightfield, bakeN, span]);

  const farSeaPack = useMemo(() => {
    if (!farSea) return null;
    const geo = buildFarSeaGeometry();
    const mat = createFarSeaMaterial();
    farMatRef.current = mat;
    return { geo, mat };
  }, [farSea]);

  const swashPack = useMemo(() => {
    if (!swash) return null;
    const mat = createSwashMaterial();
    swashMatRef.current = mat;
    const mainGeo = swashGeometry(
      720,
      0,
      0,
      (a) => heightfield.coastR(a),
      (x, z) => heightfield.heightAt(x, z),
    );
    let coveGeo: THREE.BufferGeometry | null = null;
    const islet = heightfield.islet;
    if (islet) {
      coveGeo = swashGeometry(
        240,
        islet.x,
        islet.z,
        () => islet.r * 0.56,
        (x, z) => heightfield.heightAt(x, z),
      );
    }
    return { mat, mainGeo, coveGeo };
  }, [swash, heightfield]);

  // Dispose GPU resources when materials/geometries are replaced
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      const terra = material.uniforms.uTerra?.value as THREE.Texture | undefined;
      terra?.dispose();
      material.dispose();
    };
  }, [material]);

  useEffect(() => {
    if (!farSeaPack) return;
    return () => {
      farSeaPack.geo.dispose();
      farSeaPack.mat.dispose();
    };
  }, [farSeaPack]);

  useEffect(() => {
    if (!swashPack) return;
    return () => {
      swashPack.mainGeo.dispose();
      swashPack.coveGeo?.dispose();
      swashPack.mat.dispose();
    };
  }, [swashPack]);

  const applyUpdate = (t: number) => {
    if (matRef.current?.uniforms.uTime) matRef.current.uniforms.uTime.value = t;
    if (farMatRef.current?.uniforms.uTime)
      farMatRef.current.uniforms.uTime.value = t;
    if (swashMatRef.current?.uniforms.uTime)
      swashMatRef.current.uniforms.uTime.value = t;
  };

  useImperativeHandle(
    ref,
    (): OceanHandle => ({
      get mesh() {
        return meshRef.current;
      },
      update(t) {
        applyUpdate(t);
      },
      setSunDir(dir) {
        const n = dir.clone().normalize();
        matRef.current?.uniforms.uSunDir.value.copy(n);
        farMatRef.current?.uniforms.uSunDir.value.copy(n);
      },
      setLight(body, foam) {
        const b = toColor(body);
        const f = foam !== undefined ? toColor(foam) : b;
        matRef.current?.uniforms.uLight.value.copy(b);
        matRef.current?.uniforms.uLightF.value.copy(f);
        swashMatRef.current?.uniforms.uLight.value.copy(b);
        swashMatRef.current?.uniforms.uLightF.value.copy(f);
        farMatRef.current?.uniforms.uLight.value.copy(b);
        farMatRef.current?.uniforms.uLightF.value.copy(f);
      },
      setHorizon(c) {
        const col = toColor(c);
        matRef.current?.uniforms.uHorizon.value.copy(col);
        swashMatRef.current?.uniforms.uHorizon.value.copy(col);
        farMatRef.current?.uniforms.uHorizon.value.copy(col);
      },
      setPlayer(p, wading) {
        matRef.current?.uniforms.uPlayer.value.set(p.x, p.z);
        if (matRef.current) matRef.current.uniforms.uPlayerIn.value = wading;
      },
      setBoat(p, heading, k, ab) {
        const m = matRef.current;
        if (!m) return;
        m.uniforms.uBoat.value.set(p.x, p.z);
        m.uniforms.uBoatDir.value.set(Math.sin(heading), Math.cos(heading));
        m.uniforms.uBoatIn.value = k;
        if (ab) m.uniforms.uBoatAB.value.set(ab.a, ab.b);
      },
    }),
    [],
  );

  useFrame(({ clock }) => {
    if (autoUpdate) applyUpdate(clock.elapsedTime);
    if (syncDayNight && dayNight) {
      const m = matRef.current;
      if (m) {
        m.uniforms.uSunDir.value.copy(dayNight.sunOffset).normalize();
        m.uniforms.uLight.value.copy(dayNight.waterLight);
        m.uniforms.uLightF.value.copy(dayNight.foamLight);
        m.uniforms.uHorizon.value.copy(dayNight.horizonColor);
      }
      if (swashMatRef.current) {
        swashMatRef.current.uniforms.uLight.value.copy(dayNight.waterLight);
        swashMatRef.current.uniforms.uLightF.value.copy(dayNight.foamLight);
        swashMatRef.current.uniforms.uHorizon.value.copy(dayNight.horizonColor);
      }
      if (farMatRef.current) {
        farMatRef.current.uniforms.uSunDir.value
          .copy(dayNight.sunOffset)
          .normalize();
        farMatRef.current.uniforms.uLight.value.copy(dayNight.waterLight);
        farMatRef.current.uniforms.uLightF.value.copy(dayNight.foamLight);
        farMatRef.current.uniforms.uHorizon.value.copy(dayNight.horizonColor);
      }
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        renderOrder={1}
      />
      {farSeaPack && (
        <mesh
          geometry={farSeaPack.geo}
          material={farSeaPack.mat}
          frustumCulled={false}
        />
      )}
      {swashPack && (
        <mesh
          geometry={swashPack.mainGeo}
          material={swashPack.mat}
          renderOrder={2}
        />
      )}
      {swashPack?.coveGeo && (
        <mesh
          geometry={swashPack.coveGeo}
          material={swashPack.mat}
          renderOrder={2}
        />
      )}
    </group>
  );
});

Ocean.displayName = "Ocean";
