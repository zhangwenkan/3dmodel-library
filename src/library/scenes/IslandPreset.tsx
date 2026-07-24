"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Explorer } from "../characters/Explorer";
import { Pig } from "../characters/Pig";
import { PALETTE, SUN_POS } from "../core/palette";
import { mulberry32 } from "../core/rng";
import { MeadowGrass } from "../grass/MeadowGrass";
import { Lighthouse } from "../landmarks/Lighthouse";
import { Resort } from "../landmarks/Resort";
import { Boat } from "../props/Boat";
import { Campfire } from "../props/Campfire";
import { Dock } from "../props/Dock";
import { Rock } from "../props/Rock";
import { ShoreDressing } from "../props/ShoreDressing";
import { Signpost } from "../props/Signpost";
import { Tent } from "../props/Tent";
import { SkyDome } from "../sky/SkyDome";
import {
  createHeightfield,
  type IslandOptions,
} from "../terrain/heightfield";
import { IslandTerrain } from "../terrain/IslandTerrain";
import { FruitTree } from "../vegetation/FruitTree";
import { PalmTree } from "../vegetation/PalmTree";
import { Ocean } from "../water/Ocean";

export type IslandPresetProps = IslandOptions & {
  grassCount?: number;
  showOcean?: boolean;
  showGrass?: boolean;
  showProps?: boolean;
  showShore?: boolean;
  showCamp?: boolean;
  showLandmarks?: boolean;
  showBoat?: boolean;
  showPig?: boolean;
  showExplorer?: boolean;
  showResort?: boolean;
  /** Skip SkyDome when DayNightEnvironment already provides one. */
  showSky?: boolean;
  tentSleeping?: boolean;
  wetness?: number;
  explorerAnim?: "idle" | "walk" | "swim" | "sit" | "lounge" | "perch";
};

/** Full cozy-island scene assembled from library packs. */
export function IslandPreset({
  grassCount = 350,
  showOcean = true,
  showGrass = true,
  showProps = true,
  showShore = true,
  showCamp = true,
  showLandmarks = true,
  showBoat = true,
  showPig = true,
  showExplorer = true,
  showResort = true,
  showSky = true,
  tentSleeping = false,
  wetness = 0,
  explorerAnim = "idle",
  radius,
  garden,
  islet,
}: IslandPresetProps) {
  const hf = useMemo(
    () => createHeightfield({ radius, garden, islet }),
    [radius, garden, islet],
  );

  const scatter = useMemo(() => {
    const rnd = mulberry32(90210);
    const fruits: {
      pos: [number, number, number];
      scale: number;
      rot: number;
      ci: number;
    }[] = [];
    const palms: { pos: [number, number, number]; scale: number; yaw: number }[] =
      [];
    const rocks: { pos: [number, number, number]; scale: number; seed: number }[] =
      [];

    let placed = 0;
    let tries = 0;
    while (placed < 10 && tries < 600) {
      tries++;
      const x = (rnd() - 0.5) * 50;
      const z = (rnd() - 0.5) * 50;
      const y = hf.heightAt(x, z);
      if (y > 1.0 && y < 6 && hf.slopeAt(x, z) < 0.85) {
        if (
          hf.garden &&
          Math.hypot(x - hf.garden.x, z - hf.garden.z) < hf.garden.r + 6
        )
          continue;
        fruits.push({
          pos: [x, y - 0.15, z],
          scale: 1.15 + rnd() * 0.5,
          rot: rnd() * Math.PI * 2,
          ci: (rnd() * PALETTE.autumn.length) | 0,
        });
        placed++;
      }
    }

    let pp = 0;
    let pt = 0;
    while (pp < 5 && pt < 500) {
      pt++;
      const a = rnd() * Math.PI * 2;
      const r = hf.coastR(a) - 1 - rnd() * 5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = hf.heightAt(x, z);
      if (y < 0.35 || y > 0.95 || hf.slopeAt(x, z) > 0.6) continue;
      palms.push({
        pos: [x, y - 0.1, z],
        scale: 0.85 + rnd() * 0.35,
        yaw: Math.atan2(x, z) - Math.PI / 2 + (rnd() - 0.5) * 0.7,
      });
      pp++;
    }

    let rp = 0;
    let rt = 0;
    while (rp < 8 && rt < 400) {
      rt++;
      const x = (rnd() - 0.5) * 55;
      const z = (rnd() - 0.5) * 55;
      const y = hf.heightAt(x, z);
      if (y > 0.2 && y < 7) {
        rocks.push({
          pos: [x, y, z],
          scale: 0.6 + rnd() * 1.2,
          seed: rp + 1,
        });
        rp++;
      }
    }

    const dockY = hf.heightAt(2, 18);
    let camp: [number, number, number] = [0, hf.heightAt(0, 0), 0];
    let bestY = -Infinity;
    for (let x = -20; x <= 20; x += 2) {
      for (let z = -20; z <= 20; z += 2) {
        const y = hf.heightAt(x, z);
        if (y > bestY && hf.slopeAt(x, z) < 0.4) {
          bestY = y;
          camp = [x, y, z];
        }
      }
    }
    const tent: [number, number, number] = [
      camp[0] + 3.4,
      hf.heightAt(camp[0] + 3.4, camp[2]) - 0.1,
      camp[2],
    ];
    const tentYaw = Math.atan2(camp[0] - tent[0], camp[2] - tent[2]);

    const lhX = -16;
    const lhZ = -10;
    const lighthouse: [number, number, number] = [
      lhX,
      hf.heightAt(lhX, lhZ),
      lhZ,
    ];

    const boat: [number, number, number] = [3.5, 0.15, 30];
    const pig: [number, number, number] = [
      camp[0] + 1.2,
      hf.heightAt(camp[0] + 1.2, camp[2] + 1.5),
      camp[2] + 1.5,
    ];
    const explorer: [number, number, number] = [2, hf.heightAt(2, 20), 20];

    const isletPos = hf.islet
      ? ([hf.islet.x, 0, hf.islet.z] as [number, number, number])
      : null;

    return {
      fruits,
      palms,
      rocks,
      dock: [2, Math.max(0, dockY - 0.3), 18] as [number, number, number],
      camp,
      tent,
      tentYaw,
      lighthouse,
      boat,
      pig,
      explorer,
      isletPos,
    };
  }, [hf]);

  return (
    <group>
      {showSky && <SkyDome />}
      <IslandTerrain
        heightfield={hf}
        size={110}
        segments={180}
        wetness={wetness}
      />
      {showOcean && (
        <Ocean
          heightfield={hf}
          size={460}
          segments={160}
          bakeN={512}
          farSea
          swash
        />
      )}
      {showGrass && (
        <MeadowGrass
          heightfield={hf}
          count={grassCount}
          flowerCount={Math.floor(grassCount * 0.15)}
          spread={28}
        />
      )}
      {showShore && (
        <ShoreDressing
          heightfield={hf}
          pebbleCount={80}
          starfishCount={7}
          shellCount={8}
          driftwoodCount={4}
        />
      )}
      {showProps && (
        <>
          {scatter.fruits.map((t, i) => (
            <FruitTree
              key={`f${i}`}
              position={t.pos}
              scale={t.scale}
              rotationY={t.rot}
              colorIndex={t.ci}
              seed={i + 1}
            />
          ))}
          {scatter.palms.map((t, i) => (
            <PalmTree
              key={`p${i}`}
              position={t.pos}
              scale={t.scale}
              leanYaw={t.yaw}
              seed={i + 10}
            />
          ))}
          {scatter.rocks.map((r, i) => (
            <Rock
              key={`r${i}`}
              position={r.pos}
              scale={r.scale}
              seed={r.seed}
            />
          ))}
          <Dock position={scatter.dock} planks={5} />
          <Signpost
            position={[5.2, hf.heightAt(5.2, 23.6), 23.6]}
            aims={{
              campfire: { x: scatter.camp[0], z: scatter.camp[2] },
              dock: { x: 3, z: 28 },
            }}
          />
        </>
      )}
      {showCamp && (
        <>
          <Campfire position={scatter.camp} />
          <Tent
            position={scatter.tent}
            rotationY={scatter.tentYaw}
            sleeping={tentSleeping}
          />
        </>
      )}
      {showLandmarks && <Lighthouse position={scatter.lighthouse} />}
      {showBoat && (
        <Boat style="wood" position={scatter.boat} floating rotationY={0.2} />
      )}
      {showPig && <Pig position={scatter.pig} />}
      {showExplorer && (
        <Explorer
          position={scatter.explorer}
          anim={explorerAnim}
          rotationY={0.4}
        />
      )}
      {showResort && scatter.isletPos && (
        <Resort position={scatter.isletPos} open />
      )}
    </group>
  );
}

export function IslandLights() {
  const sunPos = useMemo(
    () => new THREE.Vector3(SUN_POS.x, SUN_POS.y, SUN_POS.z),
    [],
  );
  return (
    <>
      <hemisphereLight args={[0xcfe0e8, 0x8a6a4a, 0.55]} />
      <directionalLight
        castShadow
        intensity={2.75}
        color={0xffd9a0}
        position={sunPos}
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
        intensity={0.9}
        color={0xffc990}
        position={[-30, 16, -34]}
      />
    </>
  );
}
