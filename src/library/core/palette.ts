/** Cozy island art palette — warm golden-hour storybook look. */

export const PALETTE = {
  skyTop: "#7fb5d3",
  skyMid: "#f3cf96",
  skyBot: "#ffe8c4",
  fog: "#f9ddb4",

  seabed: "#8f7f5f",
  sandWet: "#c69a62",
  tideLine: "#b08a58",
  sand: "#eed7a3",
  sandHi: "#f7e6bd",

  grass: "#7fa848",
  grassDry: "#c9a95e",
  rock: "#9b8f80",
  rockDk: "#75695c",
  trunk: "#5e3f28",
  palmBark: "#9c7444",
  coconut: "#7a5a34",
  plank: "#a06a3c",
  post: "#6f4a2a",

  autumn: ["#c23a22", "#e07316", "#edb92a", "#4f7a2e", "#d1571f"] as const,
  fronds: ["#5e8f46", "#7ba33f", "#6d9a44"] as const,
  pebbles: ["#a8998a", "#948779", "#b5a48e", "#8f8478", "#c08060"] as const,
  starfish: ["#d97a5a", "#dba64b", "#c96a6a"] as const,
  flowers: ["#fff4e4", "#fff4e4", "#fff4e4", "#f7b6c8", "#f7b6c8", "#ffd36e"] as const,

  water: {
    lagoon: "#8ce0cc",
    shallow: "#49c2b6",
    mid: "#2fa3b0",
    deep: "#1f7d9d",
    abyss: "#19648a",
    foam: "#fff6e4",
    sparkle: "#fff6d8",
  },
} as const;

export const SUN_POS = { x: 56, y: 23, z: 30 } as const;
export const WATER_LEVEL = 0;
export const WIND = { x: 1.0, y: 0.35, strength: 1.0 } as const;
