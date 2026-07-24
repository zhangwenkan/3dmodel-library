"use client";

import {
  ClayPotCluster,
  CompostSack,
  CropPlant,
  GardenFence,
  GardenLantern,
  GardenStool,
  Scarecrow,
  SeedCrate,
  SoilBed,
  ToolRack,
  WateringCan,
  Wheelbarrow,
} from "../garden";

export type GardenPresetProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
};

/**
 * Lived-in garden clutter composite (visual only).
 * Fence runs + beds + tools + can on stool — no interaction.
 */
export function GardenPreset({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: GardenPresetProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* back (+X run at z=-2), west & east (+Z runs), gap on south */}
      <GardenFence length={5.4} position={[-2.7, 0, -2.0]} rotationY={Math.PI / 2} />
      <GardenFence length={4.0} position={[-2.7, 0, -2.0]} rotationY={0} />
      <GardenFence length={4.0} position={[2.7, 0, -2.0]} rotationY={0} />

      <SoilBed position={[-1.5, 0, -0.4]} />
      <SoilBed position={[0, 0, -0.4]} wet />
      <SoilBed position={[1.5, 0, -0.4]} />
      <CropPlant cropId="carrot" stage={2} position={[-1.5, 0.2, -0.4]} />
      <CropPlant cropId="turnip" stage={3} position={[0, 0.2, -0.4]} />
      <CropPlant cropId="sunberry" stage={1} position={[1.5, 0.2, -0.4]} />

      <Scarecrow position={[-2.2, 0, 1.2]} />
      <ToolRack position={[-1.4, 0, -1.7]} />
      <GardenStool position={[1.4, 0, 1.5]} />
      <WateringCan position={[1.4, 0.48, 1.5]} rotationY={0.6} />
      <SeedCrate position={[2.2, 0, 0.4]} />
      <ClayPotCluster position={[2.4, 0, 0.9]} />
      <CompostSack position={[-2.3, 0, -1.5]} rotationY={0.4} />
      <Wheelbarrow position={[1.6, 0, 2.4]} rotationY={2.45} />
      <GardenLantern position={[2.0, 0, 1.8]} lit />
    </group>
  );
}
