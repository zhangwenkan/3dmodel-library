"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function drawMoonFace(
  g: CanvasRenderingContext2D,
  size: number,
  illum: number,
  waxing: boolean,
) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.3;
  g.clearRect(0, 0, size, size);

  const glow = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, size * 0.5);
  glow.addColorStop(0.0, "rgba(150,180,232,0.38)");
  glow.addColorStop(0.45, "rgba(140,172,228,0.11)");
  glow.addColorStop(1.0, "rgba(135,168,225,0.0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();

  const body = g.createRadialGradient(
    cx,
    cy - R * 0.12,
    R * 0.15,
    cx,
    cy,
    R * 1.15,
  );
  body.addColorStop(0.0, "#d3ddee");
  body.addColorStop(0.6, "#c0cee6");
  body.addColorStop(1.0, "#a6bad9");
  g.fillStyle = body;
  g.fillRect(0, 0, size, size);

  const maria: [number, number, number, number][] = [
    [cx + R * 0.3, cy + R * 0.3, R * 0.36, 0.26],
    [cx + R * 0.02, cy + R * 0.46, R * 0.24, 0.22],
    [cx - R * 0.32, cy + R * 0.16, R * 0.22, 0.2],
    [cx + R * 0.44, cy - R * 0.06, R * 0.17, 0.18],
    [cx - R * 0.12, cy - R * 0.3, R * 0.15, 0.14],
  ];
  for (const [mx, my, mr, a] of maria) {
    const mg = g.createRadialGradient(mx, my, 0, mx, my, mr);
    mg.addColorStop(0.0, `rgba(96,120,168,${a})`);
    mg.addColorStop(1.0, "rgba(96,120,168,0)");
    g.fillStyle = mg;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();
  }

  const sgn = waxing ? 1 : -1;
  const rim = g.createRadialGradient(
    cx + sgn * R * 0.75,
    cy - R * 0.2,
    R * 0.55,
    cx + sgn * R * 0.75,
    cy - R * 0.2,
    R * 1.35,
  );
  rim.addColorStop(0.0, "rgba(244,249,255,0)");
  rim.addColorStop(0.78, "rgba(244,249,255,0)");
  rim.addColorStop(1.0, "rgba(244,249,255,0.5)");
  g.fillStyle = rim;
  g.fillRect(0, 0, size, size);

  if (illum < 0.985) {
    const a = R * Math.abs(2 * illum - 1);
    const bigShadow = illum < 0.5;
    g.save();
    if (!waxing) {
      g.translate(cx, 0);
      g.scale(-1, 1);
      g.translate(-cx, 0);
    }
    g.beginPath();
    g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, true);
    g.ellipse(cx, cy, a, R, 0, Math.PI / 2, -Math.PI / 2, bigShadow);
    g.closePath();
    g.fillStyle = "rgba(26,34,66,0.68)";
    g.fill();
    g.restore();
  }
  g.restore();
}

export type NightSkyProps = {
  /** Night visibility 0–1. */
  night?: number;
  moonIllum?: number;
  moonWaxing?: boolean;
  moonOut?: boolean;
};

const SEGS = 14;

export function NightSky({
  night = 0,
  moonIllum = 0.9,
  moonWaxing = true,
  moonOut = true,
}: NightSkyProps) {
  const moonMatRef = useRef<THREE.SpriteMaterial>(null);
  const starU = useRef({ uNight: { value: 0 }, uTime: { value: 0 } });
  const moonDir = useMemo(
    () => new THREE.Vector3(-34, 10, -18).normalize(),
    [],
  );

  const shootRef = useRef({
    on: false,
    wait: 5,
    t: 0,
    dur: 0.85,
    p0: new THREE.Vector3(),
    dir: new THREE.Vector3(),
  });
  const _up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const _head = useMemo(() => new THREE.Vector3(), []);
  const _pt = useMemo(() => new THREE.Vector3(), []);

  const { moonTex, stars, streak, sPos, sFade, sGeo } = useMemo(() => {
    const size = 256;
    const cvs = document.createElement("canvas");
    cvs.width = cvs.height = size;
    const ctx = cvs.getContext("2d")!;
    drawMoonFace(ctx, size, moonIllum, moonWaxing);
    const tex = new THREE.CanvasTexture(cvs);
    (tex as THREE.CanvasTexture & { __ctx?: CanvasRenderingContext2D }).__ctx =
      ctx;
    (tex as THREE.CanvasTexture & { __size?: number }).__size = size;

    // denser AC-flavoured field: ~980 stars + Milky-Way band filter
    const N = 980;
    const pos = new Float32Array(N * 3);
    const aSize = new Float32Array(N);
    const aPhase = new Float32Array(N);
    const aSpd = new Float32Array(N);
    const aTint = new Float32Array(N);
    const BAND = new THREE.Vector3(0.62, 0.2, -0.76).normalize();
    let n = 0;
    while (n < N) {
      const v = new THREE.Vector3().randomDirection();
      if (v.y < 0.05) continue;
      const inBand = n % 5 < 2; // ~40% of the field lives in the band
      if (inBand && Math.abs(v.dot(BAND)) > 0.16 * (0.4 + Math.random()))
        continue;
      pos[n * 3] = v.x * 470;
      pos[n * 3 + 1] = v.y * 470;
      pos[n * 3 + 2] = v.z * 470;
      const big = !inBand && Math.random() < 0.06;
      aSize[n] = big ? 7.2 + Math.random() * 2.2 : 2.4 + Math.random() * 3.0;
      aPhase[n] = Math.random() * 6.28;
      aSpd[n] = 0.9 + Math.random() * 1.9;
      aTint[n] = Math.random();
      n++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
    geo.setAttribute("aSpd", new THREE.BufferAttribute(aSpd, 1));
    geo.setAttribute("aTint", new THREE.BufferAttribute(aTint, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: starU.current,
      vertexShader: /* glsl */ `
        attribute float aSize, aPhase, aTint, aSpd;
        uniform float uTime;
        varying float vTw, vTint, vSize;
        void main() {
          vTw = 0.62 + 0.38 * sin(uTime * aSpd + aPhase);
          vTint = aTint; vSize = aSize;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (0.92 + 0.16 * vTw);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uNight;
        varying float vTw, vTint, vSize;
        void main() {
          vec2 q = gl_PointCoord - 0.5;
          float core = smoothstep(0.5, 0.12, length(q));
          float arm1 = smoothstep(0.07, 0.0, abs(q.y)) * smoothstep(0.50, 0.02, abs(q.x));
          float arm2 = smoothstep(0.07, 0.0, abs(q.x)) * smoothstep(0.50, 0.02, abs(q.y));
          float cross = max(arm1, arm2) * smoothstep(6.4, 7.2, vSize);
          float a = clamp(core + cross, 0.0, 1.0) * vTw * uNight;
          vec3 c = mix(vec3(0.80, 0.88, 1.0), vec3(1.0, 0.95, 0.86), vTint) * 1.35;
          gl_FragColor = vec4(c, a);
        }`,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;

    // shooting-star trail of additive dots
    const sPosArr = new Float32Array(SEGS * 3);
    const sFadeArr = new Float32Array(SEGS);
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(sPosArr, 3),
    );
    streakGeo.setAttribute("aFade", new THREE.BufferAttribute(sFadeArr, 1));
    const streakPts = new THREE.Points(
      streakGeo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          attribute float aFade; varying float vF;
          void main() {
            vF = aFade;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = 2.0 + 11.0 * aFade;
          }`,
        fragmentShader: /* glsl */ `
          varying float vF;
          void main() {
            vec2 q = gl_PointCoord - 0.5;
            float a = smoothstep(0.5, 0.10, length(q)) * vF;
            gl_FragColor = vec4(vec3(1.0, 0.97, 0.90) * (1.0 + vF), a);
          }`,
      }),
    );
    streakPts.visible = false;
    streakPts.frustumCulled = false;

    return {
      moonTex: tex,
      stars: pts,
      streak: streakPts,
      sPos: sPosArr,
      sFade: sFadeArr,
      sGeo: streakGeo,
    };
  }, [moonIllum, moonWaxing]);

  useFrame((_, dt) => {
    const vis = night;
    starU.current.uNight.value = vis;
    starU.current.uTime.value += dt;
    stars.visible = vis > 0.002;
    if (moonMatRef.current) {
      moonMatRef.current.opacity = moonOut ? vis * 0.95 : 0;
    }

    // shooting stars on clear nights
    const shoot = shootRef.current;
    if (!shoot.on) {
      shoot.wait -= dt;
      if (shoot.wait <= 0 && vis > 0.5) {
        shoot.on = true;
        shoot.t = 0;
        const az = Math.random() * Math.PI * 2;
        const el = 0.5 + Math.random() * 0.55;
        shoot.p0
          .set(
            Math.cos(az) * Math.cos(el),
            Math.sin(el),
            Math.sin(az) * Math.cos(el),
          )
          .multiplyScalar(440);
        shoot.dir.crossVectors(shoot.p0, _up).normalize();
        if (Math.random() < 0.5) shoot.dir.negate();
        shoot.dir.y = -0.6;
        shoot.dir.normalize();
      }
    } else {
      shoot.t += dt;
      const k = shoot.t / shoot.dur;
      if (k >= 1) {
        shoot.on = false;
        shoot.wait = 7 + Math.random() * 15;
      } else {
        const fade = Math.sin(Math.PI * k) * vis;
        _head.copy(shoot.p0).addScaledVector(shoot.dir, 150 * shoot.t);
        for (let i = 0; i < SEGS; i++) {
          _pt.copy(_head).addScaledVector(shoot.dir, -i * 2.6);
          sPos[i * 3] = _pt.x;
          sPos[i * 3 + 1] = _pt.y;
          sPos[i * 3 + 2] = _pt.z;
          sFade[i] = fade * (1 - i / SEGS);
        }
        sGeo.attributes.position.needsUpdate = true;
        sGeo.attributes.aFade.needsUpdate = true;
      }
    }
    streak.visible = shoot.on;
  });

  const moonPos = useMemo(
    () => moonDir.clone().multiplyScalar(455),
    [moonDir],
  );

  return (
    <group>
      <sprite position={moonPos} scale={[52, 52, 1]}>
        <spriteMaterial
          ref={moonMatRef}
          map={moonTex}
          transparent
          opacity={0}
          depthWrite={false}
          fog={false}
        />
      </sprite>
      <primitive object={stars} />
      <primitive object={streak} />
    </group>
  );
}
