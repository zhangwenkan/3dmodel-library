/** 3D Resource Library — cozy cel-shaded island packs. */

export { PALETTE, SUN_POS, WATER_LEVEL, WIND } from "./core/palette";
export { GRADIENTS, gradientMap, outlined, toonMat } from "./core/toon";
export { mulberry32 } from "./core/rng";
export {
  useWindSway,
  windSwayRotation,
} from "./core/useWindSway";

export {
  applyExplorerPose,
  FISHING_POSE_CYCLE,
  TreeShake,
  applyTreeSway,
  DropArc,
  stepDropArc,
  WaterSplash,
  SparkleBurst,
  LeafFlutter,
  type ExplorerPose,
  type ExplorerPoseParts,
  type PoseOpts,
  type TreeShakeHandle,
  type TreeShakeProps,
  type DropArcProps,
  type WaterSplashHandle,
  type WaterSplashProps,
  type SparkleBurstHandle,
  type SparkleBurstProps,
  type LeafFlutterHandle,
  type LeafFlutterProps,
} from "./animations";

export {
  createOrbitFollowRig,
  OrbitFollowRig,
  type OrbitFollowRigOptions,
  type OrbitFollowRigApi,
  type OrbitFollowRigProps,
  type OrbitFollowTarget,
} from "./camera/OrbitFollowRig";

export {
  discTexture,
  zzzTexture,
  drawSunFace,
  drawMoonFace,
  sunFaceTexture,
  moonFaceTexture,
  GlowDisc,
  SmokePuff,
  ZzzSprite,
  SunDisc,
  MoonDisc,
  BeachGlint,
  CashBill,
  MusicNote,
  createBeachGlintTexture,
  type GlowDiscProps,
  type ColorStop,
  type SmokePuffProps,
  type ZzzSpriteProps,
  type SunDiscProps,
  type CashBillProps,
  type MusicNoteProps,
  type MoonDiscProps,
  type BeachGlintProps,
} from "./sprites";

export {
  createHeightfield,
  defaultHeightfield,
  type Heightfield,
  type IslandOptions,
} from "./terrain/heightfield";
export { IslandTerrain, type IslandTerrainProps } from "./terrain/IslandTerrain";

export { SkyDome, type SkyDomeProps } from "./sky/SkyDome";
export {
  Ocean,
  type OceanProps,
  type OceanHandle,
} from "./water/Ocean";
export { sampleWaterHeight } from "./water/sampleWaterHeight";


export {
  MeadowGrass,
  GrassTuft,
  FlowerSprite,
  type MeadowGrassProps,
} from "./grass/MeadowGrass";
export {
  TallGrassClump,
  createTallGrassClumpMesh,
  type TallGrassClumpProps,
} from "./grass/TallGrassClump";

export {
  FruitTree,
  fruitTreePhase,
  type FruitTreeProps,
} from "./vegetation/FruitTree";
export {
  PalmTree,
  palmTreePhase,
  type PalmTreeProps,
} from "./vegetation/PalmTree";

export { Rock, type RockProps } from "./props/Rock";
export { Dock, type DockProps } from "./props/Dock";
export {
  ShoreDressing,
  Starfish,
  type ShoreDressingProps,
} from "./props/ShoreDressing";
export { Campfire, type CampfireProps } from "./props/Campfire";
export { Tent, type TentProps } from "./props/Tent";
export { Boat, boatCollar, type BoatProps, type BoatStyle } from "./props/Boat";
export {
  Signpost,
  type SignpostProps,
  type SignpostAims,
} from "./props/Signpost";
export { stripes } from "./props/stripes";
export { BeachChair, type BeachChairProps } from "./props/BeachChair";
export { Parasol, type ParasolProps } from "./props/Parasol";
export { IceCreamCart, type IceCreamCartProps } from "./props/IceCreamCart";
export { CDDisc, type CDDiscProps } from "./props/CDDisc";
export { Speaker, type SpeakerProps } from "./props/Speaker";
export { Ladder, type LadderProps } from "./props/Ladder";
export { Table, type TableProps } from "./props/Table";
export { Cigar, type CigarProps } from "./props/Cigar";
export { Telephone, type TelephoneProps } from "./props/Telephone";
export { LyricsPlacard, type LyricsPlacardProps } from "./props/LyricsPlacard";
export { ShopCounter, type ShopCounterProps } from "./props/ShopCounter";
export {
  FestoonLights,
  type FestoonLightsProps,
} from "./props/FestoonLights";
export { WelcomeSign, type WelcomeSignProps } from "./props/WelcomeSign";
export { FriendlyFin, type FriendlyFinProps } from "./props/FriendlyFin";
export {
  createItemMesh,
  ItemMesh,
  type ItemMeshProps,
} from "./props/ItemMesh";
export {
  createFishMesh,
  Fish,
  type FishProps,
} from "./props/Fish";
export {
  createFishingRodMesh,
  FishingRod,
  type FishingRodProps,
} from "./props/FishingRod";
export {
  createBobberMesh,
  Bobber,
  type BobberProps,
} from "./props/Bobber";
export {
  sagForDistance,
  writeFishingLine,
  FishingLine,
  FishingLineDemo,
  type FishingLineProps,
} from "./props/FishingLine";
export {
  createFishShadowMesh,
  FishShadow,
  AmbientFishShadows,
  type FishShadowProps,
} from "./props/FishShadow";

export {
  FISH,
  CROPS,
  TREASURES,
  fishById,
  cropById,
  treasureById,
  seedIdOf,
  displayName,
  timeWindow,
  type FishDef,
  type CropDef,
  type TreasureDef,
  type FishLook,
  type FishShape,
  type FishPattern,
  type TimeWindow,
} from "./data/islandCatalog";

export { iconCanvas, silhouetteCanvas } from "./icons/iconCanvas";
export { IconBillboard, type IconBillboardProps } from "./icons/IconBillboard";

export {
  Scarecrow,
  WateringCan,
  createWateringCanMesh,
  SoilBed,
  CropPlant,
  createCropStageMesh,
  SeedCrate,
  Wheelbarrow,
  GardenLantern,
  GardenFence,
  createFencePostMesh,
  createFenceRunMesh,
  Hoe,
  Rake,
  ToolRack,
  createHoeMesh,
  createRakeMesh,
  createToolRackMesh,
  createToolRackWithToolsMesh,
  GardenStool,
  createGardenStoolMesh,
  ClayPot,
  ClayPotCluster,
  createClayPotMesh,
  WateringDrizzle,
  CompostSack,
  createCompostSackMesh,
  type ScarecrowProps,
  type WateringCanProps,
  type SoilBedProps,
  type CropPlantProps,
  type SeedCrateProps,
  type WheelbarrowProps,
  type GardenLanternProps,
  type GardenFenceProps,
  type GardenToolProps,
  type GardenStoolProps,
  type ClayPotProps,
  type WateringDrizzleProps,
  type CompostSackProps,
} from "./garden";

export { Pig, type PigProps } from "./characters/Pig";
export {
  Explorer,
  createExplorerMesh,
  type ExplorerProps,
  type ExplorerAnim,
} from "./characters/Explorer";
export { Finn, type FinnProps } from "./characters/Finn";
export { PlushShark, type PlushSharkProps } from "./characters/PlushShark";

export {
  Lighthouse,
  LIGHTHOUSE_DECK_LOCAL,
  type LighthouseProps,
  type LighthouseMeta,
  type LighthouseCollider,
} from "./landmarks/Lighthouse";
export { Resort, type ResortProps } from "./landmarks/Resort";

export {
  createPostFX,
  PostFXPipeline,
  DEFAULT_POSTFX,
  type PostFXSettings,
  type PostFXHandle,
  type PostFXPipelineProps,
} from "./postfx/PostFX";

export {
  DayNightEnvironment,
  useDayNight,
  useDayNightOptional,
  nightOf,
  timeLabel,
  ENV_KEYS,
  locateKey,
  type DayNightEnvironmentProps,
  type DayNightState,
  type WeatherName,
  type EnvKey,
} from "./environment/DayNightEnvironment";
export { NightSky, type NightSkyProps } from "./environment/NightSky";
export { RainSheet, type RainSheetProps } from "./environment/RainSheet";

export {
  IslandPreset,
  IslandLights,
  type IslandPresetProps,
} from "./scenes/IslandPreset";
export {
  GardenPreset,
  type GardenPresetProps,
} from "./scenes/GardenPreset";
export {
  FishingKit,
  type FishingKitProps,
} from "./scenes/FishingKit";

export {
  CATALOG,
  CATEGORIES,
  getByCategory,
  getById,
  type ResourceCategory,
  type ResourceEntry,
} from "./catalog";
