"use client";

import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Cartoon penguin train, from the penguin.music visualizer.
 * Source: train_test.glb (26 meshes / 16 materials, no baked animations).
 * The GLB bakes track ground-planes into the scene graph, so the component
 * re-centers the model via a computed bounding box at mount.
 */
const GLB_PATH = "/geometries/penguin-music/train.glb";

export type TrainProps = {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
  /** Subtle drive sway loop. Default false. */
  moving?: boolean;
  /** Sway speed multiplier when moving. */
  speed?: number;
};

export function Train({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  moving = false,
  speed = 1,
}: TrainProps) {
  const swayRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(GLB_PATH);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    // Baked scene includes off-center track planes — re-center & ground it.
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    return {
      clone,
      offset: [-center.x, -center.y, -center.z] as [number, number, number],
    };
  }, [scene]);

  useFrame(({ clock }) => {
    if (!moving || !swayRef.current) return;
    const t = clock.elapsedTime * speed;
    // gentle rail sway + pitch, as if rolling along track
    swayRef.current.rotation.z = Math.sin(t * 2.2) * 0.006;
    swayRef.current.rotation.x = Math.sin(t * 1.7 + 1.3) * 0.004;
  });

  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <group ref={swayRef}>
        <primitive object={model.clone} position={model.offset} />
      </group>
    </group>
  );
}

useGLTF.preload(GLB_PATH);
