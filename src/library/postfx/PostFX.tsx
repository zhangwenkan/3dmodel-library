"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";

/** Toggle heavy post effects. DoF off by default. */
export type PostFXSettings = {
  bloom?: boolean;
  dof?: boolean;
  grade?: boolean;
  smaa?: boolean;
};

export const DEFAULT_POSTFX: Required<PostFXSettings> = {
  bloom: true,
  dof: false,
  grade: true,
  smaa: true,
};

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    warm: { value: new THREE.Color(1.055, 1.0, 0.935) },
    vig: { value: 0.44 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec3 warm; uniform float vig;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv); vec3 g = c.rgb;
      float l = dot(g, vec3(0.299, 0.587, 0.114));
      g = mix(vec3(l), g, 1.22);
      g = max((g - 0.18) * 1.07 + 0.18, vec3(0.0));
      g *= warm;
      vec2 d = vUv - 0.5;
      g *= mix(1.0, smoothstep(0.92, 0.28, length(d)), vig);
      gl_FragColor = vec4(g, c.a);
    }`,
};

export type PostFXHandle = {
  composer: EffectComposer;
  setFocusDistance: (dist: number) => void;
  setSize: (w: number, h: number) => void;
  render: () => void;
  dispose: () => void;
};

/**
 * Pure post-FX chain: Render → (DoF?) → Bloom → Grade → OutputPass (ACES) → SMAA.
 * Use from imperative three.js code, or via {@link PostFXPipeline} in R3F.
 */
export function createPostFX(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  settings: PostFXSettings = {},
  size?: { width: number; height: number },
): PostFXHandle {
  const opts = { ...DEFAULT_POSTFX, ...settings };
  const w = size?.width ?? (typeof window !== "undefined" ? window.innerWidth : 1);
  const h = size?.height ?? (typeof window !== "undefined" ? window.innerHeight : 1);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  let bokeh: BokehPass | null = null;
  if (opts.dof) {
    bokeh = new BokehPass(scene, camera, {
      focus: 30,
      aperture: 0.00016,
      maxblur: 0.004,
    });
    composer.addPass(bokeh);
  }
  if (opts.bloom) {
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(w, h), 0.26, 0.65, 0.85),
    );
  }
  if (opts.grade) composer.addPass(new ShaderPass(gradeShader));
  // r185 SMAAPass is linear-srgb; it must run before OutputPass.
  if (opts.smaa) composer.addPass(new SMAAPass());
  // ACES lives on the renderer; OutputPass applies the output encoding step.
  composer.addPass(new OutputPass());

  composer.setSize(w, h);

  return {
    composer,
    setFocusDistance(dist: number) {
      if (bokeh) {
        const u = (bokeh as unknown as { uniforms: { focus: { value: number } } })
          .uniforms;
        if (u?.focus) u.focus.value = dist;
      }
    },
    setSize(nw: number, nh: number) {
      composer.setSize(nw, nh);
    },
    render() {
      composer.render();
    },
    dispose() {
      composer.dispose();
    },
  };
}

export type PostFXPipelineProps = PostFXSettings & {
  /** When false, composer is not driven (default gl.render resumes). */
  enabled?: boolean;
};

/**
 * R3F pipeline: takes over the render loop with EffectComposer.
 * Mount once inside the Canvas; no visual children needed.
 */
export function PostFXPipeline({
  enabled = true,
  bloom,
  dof,
  grade,
  smaa,
}: PostFXPipelineProps) {
  const { gl, scene, camera, size } = useThree();
  const settings = useMemo(
    () => ({ bloom, dof, grade, smaa }),
    [bloom, dof, grade, smaa],
  );

  const handleRef = useRef<PostFXHandle | null>(null);

  useEffect(() => {
    if (!enabled) {
      handleRef.current?.dispose();
      handleRef.current = null;
      return;
    }
    const handle = createPostFX(gl, scene, camera, settings, {
      width: size.width,
      height: size.height,
    });
    handleRef.current = handle;
    return () => {
      handle.dispose();
      if (handleRef.current === handle) handleRef.current = null;
    };
    // size applied via setSize below; recreate only when pipeline inputs change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, enabled, settings]);

  useEffect(() => {
    handleRef.current?.setSize(size.width, size.height);
  }, [size.width, size.height]);

  useFrame(() => {
    if (!enabled || !handleRef.current) return;
    handleRef.current.render();
  }, 1);

  return null;
}
