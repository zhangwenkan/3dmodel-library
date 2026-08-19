"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  AmbientFishShadows,
  BeachChair,
  BeachGlint,
  Boat,
  Bobber,
  Campfire,
  CDDisc,
  CashBill,
  Cigar,
  ClayPotCluster,
  CompostSack,
  CropPlant,
  DayNightEnvironment,
  Dock,
  DropArc,
  Explorer,
  FestoonLights,
  Finn,
  Fish,
  FishingKit,
  FishingLineDemo,
  FishingRod,
  FlowerSprite,
  FriendlyFin,
  FruitTree,
  GardenFence,
  GardenLantern,
  GardenPreset,
  GardenStool,
  GlowDisc,
  GrassTuft,
  IceCreamCart,
  IconBillboard,
  IslandLights,
  IslandPreset,
  IslandTerrain,
  ItemMesh,
  LeafFlutter,
  Ladder,
  Lighthouse,
  LyricsPlacard,
  MeadowGrass,
  MoonDisc,
  MusicNote,
  Ocean,
  OrbitFollowRig,
  PALETTE,
  PalmTree,
  Parasol,
  Pig,
  PlushShark,
  PostFXPipeline,
  RainSheet,
  Resort,
  Rock,
  Scarecrow,
  SeedCrate,
  ShopCounter,
  ShoreDressing,
  Signpost,
  SkyDome,
  SmokePuff,
  SoilBed,
  SparkleBurst,
  Starfish,
  SunDisc,
  TallGrassClump,
  Speaker,
  Table,
  Telephone,
  Tent,
  ToolRack,
  TreeShake,
  WaterSplash,
  WateringCan,
  WateringDrizzle,
  WelcomeSign,
  Wheelbarrow,
  ZzzSprite,
  createHeightfield,
  useWindSway,
  type ResourceEntry,
  type WeatherName,
} from "@/src/library";

function OrbitCameraDemo() {
  const explorerRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = explorerRef.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.x = Math.sin(t * 0.45) * 1.6;
    g.position.z = Math.cos(t * 0.45) * 1.6 - 1.6;
    g.rotation.y = t * 0.45 + Math.PI / 2;
  });
  return (
    <>
      <group ref={explorerRef}>
        <Explorer anim="walk" />
      </group>
      <OrbitFollowRig
        target={explorerRef}
        yaw={0.7}
        pitch={0.42}
        dist={7}
        minDist={4}
        maxDist={14}
        lookY={1.2}
        enableOrbit
        enableDolly
      />
    </>
  );
}

function WindSwayDemo() {
  const canopyRef = useRef<THREE.Group>(null);
  useWindSway(canopyRef, 0.4, 1.2);
  return (
    <group>
      <FruitTree scale={1.1} colorIndex={0} seed={2} />
      <group ref={canopyRef} position={[2.8, 0, 0]}>
        <PalmTree scale={0.95} leanYaw={0.2} seed={5} />
      </group>
    </group>
  );
}

function PreviewScene({
  entry,
  time,
  weather,
  autoCycle,
}: {
  entry: ResourceEntry;
  time: number;
  weather: WeatherName;
  autoCycle: boolean;
}) {
  const hf = useMemo(
    () =>
      createHeightfield({
        radius: 28,
        garden: { x: -18, z: 8, r: 4, band: 2.5 },
        islet: null,
      }),
    [],
  );

  const isDayNight = entry.id === "day-night";
  const useOrbitFollow = entry.id === "orbit-camera";

  const content = (() => {
    switch (entry.id) {
      case "island-terrain":
        return <IslandTerrain heightfield={hf} size={80} segments={120} />;
      case "sky-dome":
        return <SkyDome />;
      case "ocean":
        return (
          <>
            <IslandTerrain heightfield={hf} size={90} segments={140} />
            <Ocean
              heightfield={hf}
              size={460}
              segments={140}
              bakeN={384}
              farSea
              swash
            />
          </>
        );
      case "meadow-grass":
        return (
          <>
            <IslandTerrain
              heightfield={hf}
              size={60}
              segments={80}
              seabed={false}
            />
            <MeadowGrass
              heightfield={hf}
              count={280}
              flowerCount={40}
              spread={22}
            />
          </>
        );
      case "grass-tuft":
        return <GrassTuft scale={4} />;
      case "flower":
        return <FlowerSprite scale={5} />;
      case "fruit-tree":
        return <FruitTree scale={1.2} colorIndex={1} />;
      case "palm-tree":
        return <PalmTree scale={1.1} leanYaw={0.3} />;
      case "rock":
        return <Rock scale={1.2} seed={3} />;
      case "dock":
        return <Dock planks={4} />;
      case "shore-dressing":
        return (
          <>
            <IslandTerrain heightfield={hf} size={70} segments={90} />
            <ShoreDressing
              heightfield={hf}
              pebbleCount={50}
              starfishCount={6}
              shellCount={6}
              driftwoodCount={4}
            />
          </>
        );
      case "starfish":
        return <Starfish scale={0.35} />;
      case "campfire":
        return <Campfire />;
      case "tent":
        return <Tent sleeping />;
      case "boat":
        return (
          <group>
            <Boat style="wood" position={[-1.6, 0, 0]} />
            <Boat style="pig" position={[1.8, 0, 0]} />
          </group>
        );
      case "signpost":
        return (
          <Signpost
            aims={{ campfire: { x: -2, z: -4 }, dock: { x: 4, z: 6 } }}
          />
        );
      case "beach-chair":
        return <BeachChair />;
      case "parasol":
        return <Parasol lean={0.12} />;
      case "ice-cream-cart":
        return <IceCreamCart />;
      case "cd-disc":
        return <CDDisc spin={1.5} />;
      case "speaker":
        return <Speaker />;
      case "ladder":
        return <Ladder />;
      case "table":
        return <Table />;
      case "cigar":
        return <Cigar position={[0, 0.5, 0]} rotationY={0.3} />;
      case "telephone":
        return <Telephone />;
      case "lyrics-placard":
        return <LyricsPlacard />;
      case "cash-bill":
        return (
          <group>
            <CashBill position={[-0.4, 0.8, 0]} />
            <CashBill position={[0.3, 1.1, 0.2]} color="#4a7aaa" />
            <CashBill position={[0, 0.5, -0.2]} color="#aa5a4a" scale={0.85} />
          </group>
        );
      case "music-note":
        return (
          <group>
            <MusicNote variant="eighth" position={[-0.4, 1.2, 0]} color="#3a3a3a" />
            <MusicNote variant="beamed" position={[0.3, 1.5, 0]} color="#5a3a8a" />
            <MusicNote variant="eighth" position={[0, 0.9, 0.3]} color="#8a3a3a" scale={0.25} />
          </group>
        );
      case "shop-counter":
        return <ShopCounter open />;
      case "festoon-lights":
        return (
          <group>
            <color attach="background" args={["#1a2030"]} />
            <FestoonLights
              from={[-2.2, 2.2, 0]}
              to={[2.2, 2.2, 0]}
              sag={0.55}
              bulbCount={9}
              lit
            />
          </group>
        );
      case "welcome-sign":
        return <WelcomeSign />;
      case "friendly-fin":
        return <FriendlyFin />;
      case "item-mesh": {
        const ids = [
          "acorn",
          "twig",
          "crabapple",
          "coconut",
          "shell",
          "seaglass",
          "pearl",
          "fiber",
          "clover",
          "icecream",
          "starshell",
          "sunstar",
        ];
        return (
          <group>
            {ids.map((id, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              return (
                <ItemMesh
                  key={id}
                  id={id}
                  position={[(col - 1.5) * 0.55, 0.15, (row - 1) * 0.55]}
                  scale={1.4}
                />
              );
            })}
          </group>
        );
      }
      case "fish":
        return (
          <group>
            <Fish fishId="teal_darter" sizeCm={20} position={[-1.2, 0.4, 0]} anim />
            <Fish fishId="gilded_koi" sizeCm={40} position={[0.2, 0.5, 0]} anim />
            <Fish fishId="comet_koi" sizeCm={55} position={[1.5, 0.55, 0]} anim />
          </group>
        );
      case "fishing-rod":
        return <FishingRod position={[0, 0.3, 0]} />;
      case "bobber":
        return (
          <group>
            <Bobber position={[-0.35, 0.12, 0]} anim />
            <Bobber position={[0.35, 0.12, 0]} anim dip={-0.12} />
          </group>
        );
      case "fishing-line":
        return (
          <group>
            <FishingRod position={[0, 0.2, 0]} />
            <FishingLineDemo tip={[0, 1.35, 0.35]} bobberBase={[0.15, 0.12, 2.6]} />
            <Bobber position={[0.15, 0.12, 2.6]} anim />
          </group>
        );
      case "fish-shadow":
        return (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <circleGeometry args={[3.2, 40]} />
              <meshToonMaterial
                color={PALETTE.water.shallow}
                transparent
                opacity={0.88}
              />
            </mesh>
            <AmbientFishShadows center={[0, 0]} waterLevel={0.18} />
          </group>
        );
      case "icons-gallery": {
        const ids = [
          "coin",
          "teal_darter",
          "gilded_koi",
          "turnip",
          "carrot",
          "acorn",
          "coconut",
          "pearl",
          "icecream",
          "seed_turnip",
        ];
        return (
          <group>
            {ids.map((id, i) => (
              <IconBillboard
                key={id}
                id={id}
                size={0.7}
                position={[(i % 5) * 0.85 - 1.7, 1.0 + Math.floor(i / 5) * 0.9, 0]}
              />
            ))}
          </group>
        );
      }
      case "scarecrow":
        return <Scarecrow />;
      case "watering-can":
        return <WateringCan />;
      case "soil-bed":
        return (
          <group>
            <SoilBed position={[-0.9, 0, 0]} />
            <SoilBed position={[0.9, 0, 0]} wet />
          </group>
        );
      case "crop-plant":
        return (
          <group>
            {(
              [
                ["turnip", 3],
                ["carrot", 3],
                ["sunberry", 3],
                ["moonbell", 3],
                ["pumpkin", 3],
                ["carrot", 1],
              ] as const
            ).map(([id, st], i) => (
              <group key={`${id}-${st}-${i}`} position={[(i % 3) * 0.9 - 0.9, 0, Math.floor(i / 3) * 0.9 - 0.4]}>
                <SoilBed />
                <CropPlant cropId={id} stage={st} position={[0, 0.2, 0]} />
              </group>
            ))}
          </group>
        );
      case "seed-crate":
        return <SeedCrate />;
      case "wheelbarrow":
        return <Wheelbarrow />;
      case "garden-lantern":
        return <GardenLantern lit />;
      case "garden-fence":
        return <GardenFence length={3.6} position={[0, 0, -1.8]} />;
      case "tool-rack":
        return <ToolRack />;
      case "garden-stool":
        return (
          <group>
            <GardenStool />
            <WateringCan position={[0, 0.48, 0]} rotationY={0.6} />
          </group>
        );
      case "clay-pot":
        return <ClayPotCluster />;
      case "watering-drizzle":
        return (
          <group>
            <WateringCan position={[0, 0.2, 0]} rotationY={-Math.PI / 2} />
            <WateringDrizzle
              origin={[0.27, 0.35, 0]}
              target={[0.9, 0]}
              floorY={0.05}
              active
            />
            <SoilBed position={[0.9, 0, 0]} wet />
          </group>
        );
      case "compost-sack":
        return <CompostSack />;
      case "tall-grass-clump":
        return (
          <group>
            <TallGrassClump seed={1} position={[-0.5, 0, 0]} />
            <TallGrassClump seed={2} position={[0.45, 0, 0.2]} night />
            <TallGrassClump seed={3} position={[0.05, 0, -0.45]} />
          </group>
        );
      case "beach-glint":
        return (
          <group>
            <BeachGlint position={[0, 0.32, 0]} size={0.34} />
            <BeachGlint position={[0.55, 0.32, 0.2]} size={0.5} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <circleGeometry args={[1.4, 28]} />
              <meshToonMaterial color={PALETTE.sand} />
            </mesh>
          </group>
        );
      case "anim-explorer-poses":
        return (
          <group>
            <Explorer
              fishingDemo={1.4}
              holdRod
              position={[0, 0, 0]}
              rotationY={1.15}
            />
            <Explorer anim="walk" position={[-1.7, 0, 0.15]} rotationY={0.9} />
            <group position={[1.7, 0, 0.15]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <circleGeometry args={[0.95, 28]} />
                <meshToonMaterial
                  color={PALETTE.water.shallow}
                  transparent
                  opacity={0.9}
                />
              </mesh>
              <Explorer anim="swim" rotationY={0.9} />
            </group>
          </group>
        );
      case "anim-tree-shake":
        return (
          <group>
            <TreeShake autoKickEvery={2.2} phase={0.4}>
              <FruitTree scale={1.15} colorIndex={1} seed={3} />
            </TreeShake>
            <LeafFlutter autoEvery={2.2} position={[0, 0, 0]} />
          </group>
        );
      case "anim-drop-arc":
        return (
          <group>
            <DropArc itemId="acorn" origin={[0, 1.4, 0]} loopEvery={2.4} />
            <DropArc itemId="crabapple" origin={[0.5, 1.5, 0.2]} loopEvery={2.8} />
            <DropArc itemId="coconut" origin={[-0.5, 1.6, -0.1]} loopEvery={3.1} />
          </group>
        );
      case "anim-water-splash":
        return (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <circleGeometry args={[2.2, 32]} />
              <meshToonMaterial color={PALETTE.water.shallow} transparent opacity={0.85} />
            </mesh>
            <WaterSplash autoEvery={1.4} waterLevel={0} />
          </group>
        );
      case "anim-sparkle":
        return <SparkleBurst autoEvery={1.6} position={[0, 0.6, 0]} />;
      case "anim-leaf-flutter":
        return <LeafFlutter autoEvery={1.8} />;
      case "pig":
        return <Pig />;
      case "explorer":
        return <Explorer anim="idle" />;
      case "finn":
        return <Finn />;
      case "plush-shark":
        return <PlushShark />;
      case "lighthouse":
        return <Lighthouse />;
      case "resort":
        return <Resort open />;
      case "postfx":
        return (
          <>
            <PostFXPipeline />
            <IslandPreset
              grassCount={200}
              radius={28}
              garden={{ x: -18, z: 8, r: 4, band: 2.5 }}
              islet={{ x: 16, z: 42, r: 10 }}
            />
          </>
        );
      case "day-night":
        return (
          <DayNightEnvironment
            time={autoCycle ? undefined : time}
            initialTime={time}
            auto={autoCycle}
            dayLength={90}
            weather={weather}
            showRain
          >
            <IslandPreset
              grassCount={220}
              radius={28}
              garden={{ x: -18, z: 8, r: 4, band: 2.5 }}
              islet={{ x: 16, z: 42, r: 10 }}
              showSky={false}
              wetness={weather === "rain" ? 0.85 : 0}
            />
          </DayNightEnvironment>
        );
      case "island-preset":
        return (
          <IslandPreset
            grassCount={320}
            radius={28}
            garden={{ x: -18, z: 8, r: 4, band: 2.5 }}
            islet={{ x: 16, z: 42, r: 10 }}
          />
        );
      case "garden-preset":
        return <GardenPreset />;
      case "fishing-kit":
        return <FishingKit />;
      case "rain-sheet":
        return (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <circleGeometry args={[5, 40]} />
              <meshToonMaterial color={PALETTE.sand} />
            </mesh>
            <RainSheet cloud={1} raining force />
          </group>
        );
      case "orbit-camera":
        return <OrbitCameraDemo />;
      case "glow-disc":
        return (
          <group>
            <GlowDisc size={3.2} opacity={1} />
            <GlowDisc
              mode="sprite"
              size={1.4}
              position={[0, 1.2, 0]}
              colorStops={[
                [0, "rgba(255,220,140,0.7)"],
                [0.5, "rgba(255,160,80,0.25)"],
                [1, "rgba(255,120,40,0)"],
              ]}
            />
          </group>
        );
      case "smoke-puff":
        return (
          <group>
            <SmokePuff position={[0, 0.2, 0]} phase={0} size={0.6} />
            <SmokePuff position={[0.15, 0.2, 0.1]} phase={0.33} size={0.55} />
            <SmokePuff position={[-0.1, 0.2, -0.05]} phase={0.66} size={0.5} />
          </group>
        );
      case "zzz-sprite":
        return <ZzzSprite count={3} position={[0, 0.4, 0]} />;
      case "sun-disc":
        return <SunDisc size={3.2} position={[0, 1.5, 0]} />;
      case "moon-disc":
        return (
          <group>
            <color attach="background" args={["#1a2440"]} />
            <MoonDisc size={3} illum={0.72} waxing position={[-1.4, 1.5, 0]} />
            <MoonDisc
              size={2.2}
              illum={0.28}
              waxing={false}
              position={[1.6, 1.3, 0]}
            />
          </group>
        );
      case "wind-sway":
        return <WindSwayDemo />;
      default:
        return null;
    }
  })();

  const showSky =
    !isDayNight &&
    !useOrbitFollow &&
    entry.id !== "moon-disc" &&
    (entry.id === "sky-dome" ||
      entry.id === "island-preset" ||
      entry.needsGround ||
      entry.category === "terrain" ||
      entry.category === "water");

  const showFloor =
    !isDayNight &&
    !entry.needsGround &&
    entry.category !== "terrain" &&
    entry.category !== "scenes" &&
    entry.category !== "environment" &&
    entry.category !== "postfx" &&
    entry.id !== "sky-dome" &&
    entry.id !== "ocean" &&
    entry.id !== "meadow-grass" &&
    entry.id !== "shore-dressing" &&
    entry.id !== "postfx" &&
    entry.id !== "island-preset" &&
    entry.id !== "garden-preset" &&
    entry.id !== "fishing-kit" &&
    entry.id !== "rain-sheet" &&
    entry.id !== "resort" &&
    entry.id !== "moon-disc" &&
    entry.id !== "festoon-lights";

  return (
    <>
      {entry.id !== "moon-disc" && (
        <color attach="background" args={[PALETTE.skyBot]} />
      )}
      {entry.id === "moon-disc" && (
        <color attach="background" args={["#1a2440"]} />
      )}
      <fog attach="fog" args={[PALETTE.fog, 40, 180]} />
      {!isDayNight && <IslandLights />}
      {showSky && entry.id !== "island-preset" && entry.id !== "sky-dome" && (
        <SkyDome />
      )}
      {content}
      {showFloor && (
        <>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 0]}
            receiveShadow
          >
            <circleGeometry args={[6, 48]} />
            <meshToonMaterial color={PALETTE.sand} />
          </mesh>
          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.35}
            scale={12}
            blur={2}
            far={4}
          />
        </>
      )}
      {!useOrbitFollow && (
        <OrbitControls
          makeDefault
          target={entry.frame.target}
          enablePan
          minDistance={1}
          maxDistance={120}
          maxPolarAngle={Math.PI * 0.49}
        />
      )}
    </>
  );
}

export function ResourcePreview({
  entry,
  time = 0.5,
  weather = "clear",
  autoCycle = false,
}: {
  entry: ResourceEntry;
  time?: number;
  weather?: WeatherName;
  autoCycle?: boolean;
}) {
  const cam = entry.frame;
  return (
    <div className="preview-canvas">
      <Canvas
        shadows
        frameloop="always"
        dpr={[1, 1.75]}
        camera={{
          position: cam.position,
          fov: cam.fov ?? 42,
          near: 0.1,
          far: 800,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Suspense fallback={null}>
          <PreviewScene
            entry={entry}
            time={time}
            weather={weather}
            autoCycle={autoCycle}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
