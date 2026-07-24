"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { WIND } from "../core/palette";
import { SkyDome } from "../sky/SkyDome";
import { locateKey, nightOf } from "./keys";
import { NightSky } from "./NightSky";

export type WeatherName = "clear" | "rain";

export type DayNightState = {
  time: number;
  night: number;
  weather: WeatherName;
  cloud: number;
  setTime: (t: number) => void;
  setWeather: (w: WeatherName) => void;
  setPaused: (p: boolean) => void;
  paused: boolean;
  /**
   * Mutable live colours / sun arc updated every frame (same objects, in place).
   * Ocean (and other unlit shaders) should read these each frame via useDayNight.
   */
  waterLight: THREE.Color;
  foamLight: THREE.Color;
  horizonColor: THREE.Color;
  sunOffset: THREE.Vector3;
};

const DayNightCtx = createContext<DayNightState | null>(null);

export function useDayNight() {
  const ctx = useContext(DayNightCtx);
  if (!ctx) throw new Error("useDayNight must be used inside DayNightEnvironment");
  return ctx;
}

export function useDayNightOptional() {
  return useContext(DayNightCtx);
}

function drawSunFace(g: CanvasRenderingContext2D, size: number) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.3;
  g.clearRect(0, 0, size, size);
  const glow = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, size * 0.5);
  glow.addColorStop(0.0, "rgba(255,210,120,0.45)");
  glow.addColorStop(0.45, "rgba(255,186,94,0.15)");
  glow.addColorStop(1.0, "rgba(255,172,80,0.0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  const body = g.createRadialGradient(
    cx,
    cy - R * 0.05,
    R * 0.12,
    cx,
    cy,
    R * 1.12,
  );
  body.addColorStop(0.0, "#fff4cf");
  body.addColorStop(0.48, "#ffe293");
  body.addColorStop(0.8, "#ffcb5c");
  body.addColorStop(1.0, "#f0ad35");
  g.fillStyle = body;
  g.fillRect(0, 0, size, size);
  g.restore();
}

function RainSheet({
  cloud,
  raining,
  night,
}: {
  cloud: number;
  raining: boolean;
  night: number;
}) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: 280 }, () => ({
        x: (Math.random() - 0.5) * 34,
        z: (Math.random() - 0.5) * 34,
        y: Math.random() * 16,
        len: 0.3 + Math.random() * 0.25,
        spd: 9 + Math.random() * 4,
      })),
    [],
  );
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(280 * 2 * 3), 3),
    );
    return geo;
  }, []);
  const slant = useMemo(() => ({ x: WIND.x * 0.2, z: WIND.y * 0.2 }), []);

  useFrame((_, dt) => {
    const lines = linesRef.current;
    if (!lines) return;
    if (!raining && cloud < 0.03) {
      lines.visible = false;
      return;
    }
    lines.visible = true;
    const mat = lines.material as THREE.LineBasicMaterial;
    mat.opacity =
      0.38 * cloud * (raining ? 1 : 0.25) * (1 - night * 0.55);
    const pos = geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < drops.length; i++) {
      const p = drops[i];
      p.y -= p.spd * dt;
      if (p.y < -1) {
        p.y = 14 + Math.random() * 2;
        p.x = (Math.random() - 0.5) * 34;
        p.z = (Math.random() - 0.5) * 34;
      }
      const o = i * 6;
      pos[o] = p.x - slant.x * p.len;
      pos[o + 1] = p.y + p.len;
      pos[o + 2] = p.z - slant.z * p.len;
      pos[o + 3] = p.x;
      pos[o + 4] = p.y;
      pos[o + 5] = p.z;
    }
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments
      ref={linesRef}
      geometry={geometry}
      frustumCulled={false}
      renderOrder={3}
      visible={false}
    >
      <lineBasicMaterial
        color={0xbfd4e2}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </lineSegments>
  );
}

export type DayNightEnvironmentProps = {
  /** Controlled time of day 0–1. When set, overrides internal clock each frame. */
  time?: number;
  /** Uncontrolled initial time (default noon 0.5). */
  initialTime?: number;
  /** Auto-advance clock (ignored when `time` is controlled). */
  auto?: boolean;
  /** Seconds per full day. */
  dayLength?: number;
  weather?: WeatherName;
  showRain?: boolean;
  children?: ReactNode;
  onChange?: (s: {
    time: number;
    night: number;
    weather: WeatherName;
  }) => void;
};

export function DayNightEnvironment({
  time: controlledTime,
  initialTime = 0.5,
  auto = true,
  dayLength = 120,
  weather = "clear",
  showRain = true,
  children,
  onChange,
}: DayNightEnvironmentProps) {
  const { scene } = useThree();
  const controlled = controlledTime !== undefined;
  const timeRef = useRef(controlledTime ?? initialTime);
  const pausedRef = useRef(!auto || controlled);
  const weatherRef = useRef(weather);
  const cloudRef = useRef(weather === "rain" ? 1 : 0);
  const dayLengthRef = useRef(dayLength);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  dayLengthRef.current = dayLength;

  // UI snapshot (throttled) — not used for rendering lights
  const [snap, setSnap] = useState({
    time: timeRef.current,
    night: nightOf(timeRef.current),
    weather,
    cloud: cloudRef.current,
    paused: pausedRef.current,
  });
  const snapAcc = useRef(0);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    if (controlledTime !== undefined) {
      timeRef.current = ((controlledTime % 1) + 1) % 1;
      pausedRef.current = true;
    }
  }, [controlledTime]);

  useEffect(() => {
    if (!controlled) pausedRef.current = !auto;
  }, [auto, controlled]);

  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const skyMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const sunSpriteRef = useRef<THREE.Sprite>(null);
  const sunMatRef = useRef<THREE.SpriteMaterial>(null);
  const sunOffset = useRef(new THREE.Vector3(56, 23, 30));
  // Sea tints driven each frame for unlit water shaders
  const waterLight = useRef(new THREE.Color(1, 1, 1));
  const foamLight = useRef(new THREE.Color(1, 1, 1));
  const horizonColor = useRef(new THREE.Color("#ffe8c4"));
  const _waterNight = useMemo(() => new THREE.Color(0.1, 0.16, 0.3), []);
  const _foamNight = useMemo(() => new THREE.Color(0.26, 0.32, 0.46), []);
  const _waterDusk = useMemo(() => new THREE.Color(1.16, 0.92, 0.82), []);
  const _foamDusk = useMemo(() => new THREE.Color(1.12, 0.95, 0.86), []);
  const _a = useMemo(() => new THREE.Color(), []);
  const _b = useMemo(() => new THREE.Color(), []);
  const _storm = useMemo(() => new THREE.Color(), []);
  const _stormL = useMemo(() => new THREE.Color(), []);
  const _grey = useMemo(() => new THREE.Color(0x9aa0aa), []);
  const _greyNightSky = useMemo(() => new THREE.Color(0x1a2030), []);
  const _greyNightLight = useMemo(() => new THREE.Color(0x4a5468), []);

  const sunTex = useMemo(() => {
    const cvs = document.createElement("canvas");
    cvs.width = cvs.height = 256;
    drawSunFace(cvs.getContext("2d")!, 256);
    return new THREE.CanvasTexture(cvs);
  }, []);

  const mixHex = (out: THREE.Color, aHex: number, bHex: number, k: number) =>
    out.setHex(aHex).lerp(_b.setHex(bHex), k);

  const apply = (tod: number, cloudAmt: number) => {
    const { a, b, k } = locateKey(tod);
    const night = nightOf(tod);
    _storm.copy(_grey).lerp(_greyNightSky, night);
    _stormL.copy(_grey).lerp(_greyNightLight, night);
    const cloudL = cloudAmt * (1 - night * 0.65);
    const cloudDim = 1 - cloudL * 0.6;
    const lerp = THREE.MathUtils.lerp;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

    sunOffset.current.lerpVectors(a.sun.pos, b.sun.pos, k);
    if (sunRef.current) {
      sunRef.current.position.copy(sunOffset.current);
      sunRef.current.color
        .copy(mixHex(_a, a.sun.color, b.sun.color, k))
        .lerp(_stormL, cloudL * 0.55);
      sunRef.current.intensity =
        lerp(a.sun.intensity, b.sun.intensity, k) * cloudDim;
    }
    if (hemiRef.current) {
      hemiRef.current.color
        .copy(mixHex(_a, a.hemi.sky, b.hemi.sky, k))
        .lerp(_stormL, cloudL * 0.45);
      hemiRef.current.groundColor
        .copy(mixHex(_a, a.hemi.ground, b.hemi.ground, k))
        .lerp(_stormL, cloudL * 0.45);
      hemiRef.current.intensity = lerp(a.hemi.intensity, b.hemi.intensity, k);
    }
    if (rimRef.current) {
      rimRef.current.color
        .copy(mixHex(_a, a.rim.color, b.rim.color, k))
        .lerp(_stormL, cloudL * 0.55);
      rimRef.current.intensity =
        lerp(a.rim.intensity, b.rim.intensity, k) * cloudDim;
    }

    const kSky = a.name === "dusk" ? Math.min(1, k * 1.7) : k;
    const skyU = skyMatRef.current?.uniforms;
    if (skyU) {
      skyU.top.value
        .copy(mixHex(_a, a.sky.top, b.sky.top, kSky))
        .lerp(_storm, cloudAmt * 0.5);
      skyU.mid.value
        .copy(mixHex(_a, a.sky.mid, b.sky.mid, kSky))
        .lerp(_storm, cloudAmt * 0.45);
      skyU.bot.value
        .copy(mixHex(_a, a.sky.bot, b.sky.bot, kSky))
        .lerp(_storm, cloudAmt * 0.45);
      skyU.uSunDir.value.copy(sunOffset.current).normalize();
      skyU.uHalo.value =
        clamp01((sunOffset.current.y + 6) / 12) *
        (1 - cloudAmt * 0.85) *
        (1 - night);
      skyU.uBotEdge.value = lerp(0.56, 0.52, night);
      skyU.uTopEdge.value = lerp(0.8, 0.64, night);
    }

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color
        .copy(mixHex(_a, a.fog.color, b.fog.color, kSky))
        .lerp(_storm, cloudAmt * 0.5);
      scene.fog.near = lerp(a.fog.near, b.fog.near, k);
      scene.fog.far = lerp(a.fog.far, b.fog.far, k) * (1 - cloudAmt * 0.35);
    }

    if (sunSpriteRef.current && sunMatRef.current) {
      sunSpriteRef.current.position.copy(sunOffset.current).setLength(452);
      sunMatRef.current.opacity =
        clamp01((sunOffset.current.y + 4) / 10) *
        (1 - night) *
        (1 - cloudAmt * 0.9);
      sunSpriteRef.current.visible = sunMatRef.current.opacity > 0.002;
    }

    // Unlit sea tints for Ocean sync
    const lowSun =
      clamp01(1 - sunOffset.current.y / 22) * (1 - night) * (1 - cloudAmt);
    waterLight.current
      .setRGB(1, 1, 1)
      .lerp(_waterDusk, lowSun * 0.55)
      .lerp(_waterNight, night)
      .multiplyScalar(1 - cloudL * 0.25);
    foamLight.current
      .setRGB(1, 1, 1)
      .lerp(_foamDusk, lowSun * 0.5)
      .lerp(_foamNight, night)
      .multiplyScalar(1 - cloudL * 0.2);
    // horizon = sky.bot after cloud grey; at night² slides toward fog colour
    horizonColor.current
      .copy(mixHex(_a, a.sky.bot, b.sky.bot, kSky))
      .lerp(_storm, cloudAmt * 0.45);
    if (scene.fog instanceof THREE.Fog) {
      horizonColor.current.lerp(scene.fog.color, night * night);
    }
  };

  useFrame((_, dt) => {
    if (!pausedRef.current) {
      timeRef.current = (timeRef.current + dt / dayLengthRef.current) % 1;
    }
    const cloudTarget = weatherRef.current === "rain" ? 1 : 0;
    cloudRef.current +=
      (cloudTarget - cloudRef.current) * (1 - Math.exp(-0.5 * dt));
    apply(timeRef.current, cloudRef.current);

    const n = nightOf(timeRef.current);
    onChangeRef.current?.({
      time: timeRef.current,
      night: n,
      weather: weatherRef.current,
    });

    snapAcc.current += dt;
    if (snapAcc.current > 0.12) {
      snapAcc.current = 0;
      setSnap({
        time: timeRef.current,
        night: n,
        weather: weatherRef.current,
        cloud: cloudRef.current,
        paused: pausedRef.current,
      });
    }
  });

  useEffect(() => {
    apply(timeRef.current, cloudRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const api = useMemo<DayNightState>(
    () => ({
      time: snap.time,
      night: snap.night,
      weather: snap.weather,
      cloud: snap.cloud,
      paused: snap.paused,
      waterLight: waterLight.current,
      foamLight: foamLight.current,
      horizonColor: horizonColor.current,
      sunOffset: sunOffset.current,
      setTime: (t) => {
        timeRef.current = ((t % 1) + 1) % 1;
        pausedRef.current = true;
        setSnap((s) => ({
          ...s,
          time: timeRef.current,
          night: nightOf(timeRef.current),
          paused: true,
        }));
      },
      setWeather: (w) => {
        weatherRef.current = w;
        setSnap((s) => ({ ...s, weather: w }));
      },
      setPaused: (p) => {
        pausedRef.current = p;
        setSnap((s) => ({ ...s, paused: p }));
      },
    }),
    [snap],
  );

  return (
    <DayNightCtx.Provider value={api}>
      <SkyDome materialRef={skyMatRef} />
      <hemisphereLight ref={hemiRef} args={[0xcfe0e8, 0x8a6a4a, 0.55]} />
      <directionalLight
        ref={sunRef}
        castShadow
        intensity={2.75}
        color={0xffd9a0}
        position={[56, 23, 30]}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0004}
      />
      <directionalLight
        ref={rimRef}
        intensity={0.9}
        color={0xffc990}
        position={[-30, 16, -34]}
      />
      <sprite ref={sunSpriteRef} scale={42} frustumCulled={false}>
        <spriteMaterial
          ref={sunMatRef}
          map={sunTex}
          transparent
          opacity={0}
          depthWrite={false}
          fog={false}
        />
      </sprite>
      <NightSkyBridge />
      {showRain && <RainBridge />}
      {children}
    </DayNightCtx.Provider>
  );
}

/** Reads live night/cloud from context snapshot for stars / rain. */
function NightSkyBridge() {
  const env = useDayNightOptional();
  const night = env?.night ?? 0;
  const cloud = env?.cloud ?? 0;
  return (
    <NightSky night={night * (1 - cloud * 0.95)} moonOut moonIllum={0.88} />
  );
}

function RainBridge() {
  const env = useDayNightOptional();
  if (!env) return null;
  return (
    <RainSheet
      cloud={env.cloud}
      raining={env.weather === "rain"}
      night={env.night}
    />
  );
}

export { nightOf, timeLabel, ENV_KEYS, locateKey } from "./keys";
export type { EnvKey } from "./keys";
