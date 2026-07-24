// The island's field guide: every fish, crop and treasure as plain data.
// Systems (fishing / garden / gathering / journal / icons) all read from here.

// ---- types ------------------------------------------------------------------

export type FishShape = "slim" | "round" | "flat" | "eel" | "fancy";
export type FishPattern = "none" | "speckles" | "patches" | "glow" | "stripes";

export type FishLook = {
  shape: FishShape;
  body: string;
  belly: string;
  fin: string;
  accent: string;
  pattern: FishPattern;
  whiskers?: boolean;
  bigMouth?: boolean;
  longTail?: boolean;
};

export type TimeWindow = "night" | "dawn" | "day" | "dusk";

export type FishDef = {
  id: string;
  name: string;
  rarity: 1 | 2 | 3 | 4;
  time: "any" | TimeWindow[];
  weather: "clear" | "rain" | "any";
  deep: boolean;
  size: [number, number];
  look: FishLook;
  blurb: string;
  zh: string;
  zhBlurb: string;
};

export type CropDef = {
  id: string;
  name: string;
  growDays: number;
  yield: [number, number];
  look: { main: string; leaf: string; accent: string };
  blurb: string;
  seedBlurb: string;
  zh: string;
  zhBlurb: string;
  zhSeedBlurb: string;
};

export type TreasureDef = {
  id: string;
  name: string;
  rarity: 1 | 2 | 3 | 4;
  source: string;
  blurb: string;
  zh: string;
  zhSource: string;
  zhBlurb: string;
};

// ---- time-of-day windows (must agree with ui/clock.js's phases) -------------
export function timeWindow(tod: number): TimeWindow {
  if (tod < 0.16 || tod >= 0.86) return "night";
  if (tod < 0.28) return "dawn";
  if (tod < 0.72) return "day";
  return "dusk";
}

// ---- fish -------------------------------------------------------------------
// rarity: 1 common · 2 uncommon · 3 rare · 4 legendary
// time: array of windows, or 'any' · weather: 'clear' | 'rain' | 'any'
// deep: true = only bites in deep water (open sea / end of the dock)
// look: drives BOTH the 3D catch mesh and the 2D journal icon
export const FISH: FishDef[] = [
  {
    id: "teal_darter",
    name: "Teal Darter",
    rarity: 1,
    time: "any",
    weather: "any",
    deep: false,
    size: [8, 15],
    look: {
      shape: "slim",
      body: "#49c2b6",
      belly: "#d9f4ea",
      fin: "#2fa3b0",
      accent: "#1f7d9d",
      pattern: "none",
    },
    blurb: "Quick as a wink and exactly the colour of the sea. Convenient, that.",
    zh: "青梭鱼",
    zhBlurb: "眨眼就不见,颜色和大海一模一样。可真方便。",
  },
  {
    id: "pebble_goby",
    name: "Pebble Goby",
    rarity: 1,
    time: "any",
    weather: "any",
    deep: false,
    size: [6, 12],
    look: {
      shape: "round",
      body: "#9b9082",
      belly: "#cfc4ae",
      fin: "#75695c",
      accent: "#5e5348",
      pattern: "speckles",
    },
    blurb: "Champion of seabed hide-and-seek. You found one anyway.",
    zh: "卵石虾虎",
    zhBlurb: "海底捉迷藏冠军。但还是被你找到了。",
  },
  {
    id: "butter_dab",
    name: "Butter Dab",
    rarity: 1,
    time: ["day"],
    weather: "any",
    deep: false,
    size: [12, 22],
    look: {
      shape: "flat",
      body: "#edc85e",
      belly: "#f7e6bd",
      fin: "#d8a844",
      accent: "#b8862e",
      pattern: "patches",
    },
    blurb: "A flat little sunbeam that naps under warm sand.",
    zh: "黄油小鲽",
    zhBlurb: "一小片扁扁的阳光,爱在暖沙下打盹。",
  },
  {
    id: "dawn_smelt",
    name: "Dawn Smelt",
    rarity: 2,
    time: ["dawn"],
    weather: "any",
    deep: false,
    size: [10, 18],
    look: {
      shape: "slim",
      body: "#f3cf96",
      belly: "#fff2da",
      fin: "#e8a86a",
      accent: "#ffdfae",
      pattern: "glow",
    },
    blurb: "Only bites while the sky is still deciding what colour to be.",
    zh: "晨光胡瓜鱼",
    zhBlurb: "只在天空还没想好颜色的时候咬钩。",
  },
  {
    id: "sunset_snapper",
    name: "Sunset Snapper",
    rarity: 2,
    time: ["dusk"],
    weather: "any",
    deep: false,
    size: [20, 35],
    look: {
      shape: "round",
      body: "#ef8a5a",
      belly: "#ffd9b0",
      fin: "#e06a4a",
      accent: "#f0a3b0",
      pattern: "patches",
    },
    blurb: "Blushes the exact shade of the evening sky. Show-off.",
    zh: "落日鲷",
    zhBlurb: "脸红得和晚霞一个颜色。爱显摆。",
  },
  {
    id: "moon_sardine",
    name: "Moon Sardine",
    rarity: 2,
    time: ["night"],
    weather: "clear",
    deep: false,
    size: [9, 16],
    look: {
      shape: "slim",
      body: "#aebfe0",
      belly: "#eef2ff",
      fin: "#8496c4",
      accent: "#ffffff",
      pattern: "glow",
    },
    blurb: "Keeps a little moonlight in its scales for the way home.",
    zh: "月光沙丁鱼",
    zhBlurb: "鳞片里存着一点月光,留着照亮回家的路。",
  },
  {
    id: "rain_loach",
    name: "Rain Loach",
    rarity: 2,
    time: "any",
    weather: "rain",
    deep: false,
    size: [14, 26],
    look: {
      shape: "eel",
      body: "#8a9a6a",
      belly: "#cdd6b4",
      fin: "#6a7a50",
      accent: "#4f5f3c",
      pattern: "stripes",
      whiskers: true,
    },
    blurb: "Only comes up when it rains — loves the sound on the water.",
    zh: "听雨泥鳅",
    zhBlurb: "只在下雨时浮上来——喜欢听雨点落在水面的声音。",
  },
  {
    id: "gilded_koi",
    name: "Gilded Koi",
    rarity: 3,
    time: ["dawn", "dusk"],
    weather: "clear",
    deep: false,
    size: [28, 45],
    look: {
      shape: "fancy",
      body: "#fff2da",
      belly: "#fff8ec",
      fin: "#f3cf96",
      accent: "#e07316",
      pattern: "patches",
    },
    blurb: "Wears the golden hour all day long. Very proud of it.",
    zh: "鎏金锦鲤",
    zhBlurb: "一整天都披着黄金时刻。对此非常得意。",
  },
  {
    id: "puddle_carp",
    name: "Puddle Carp",
    rarity: 3,
    time: ["day"],
    weather: "rain",
    deep: false,
    size: [25, 40],
    look: {
      shape: "round",
      body: "#8fa3b8",
      belly: "#dfe8ee",
      fin: "#6a819a",
      accent: "#c3d2de",
      pattern: "patches",
    },
    blurb: "Dresses like a rainy sky so the rain feels welcome.",
    zh: "水洼鲤",
    zhBlurb: "打扮得像阴雨天,好让雨觉得自己受欢迎。",
  },
  {
    id: "drift_eel",
    name: "Drift Eel",
    rarity: 3,
    time: ["night"],
    weather: "any",
    deep: true,
    size: [60, 90],
    look: {
      shape: "eel",
      body: "#7a76b8",
      belly: "#c9c6ea",
      fin: "#5a5694",
      accent: "#3c3a6e",
      pattern: "stripes",
    },
    blurb: "Rides the midnight currents like a lost ribbon.",
    zh: "漂流鳗",
    zhBlurb: "像一条迷路的丝带,乘着午夜的洋流。",
  },
  {
    id: "star_gulper",
    name: "Star Gulper",
    rarity: 3,
    time: ["night"],
    weather: "clear",
    deep: true,
    size: [30, 50],
    look: {
      shape: "round",
      body: "#3c4a7e",
      belly: "#7a86b4",
      fin: "#2c3660",
      accent: "#fff6d8",
      pattern: "glow",
      bigMouth: true,
    },
    blurb: "Swallows star reflections, then politely spits them back at dawn.",
    zh: "吞星鱼",
    zhBlurb: "把星星的倒影吞进肚子,黎明时再礼貌地吐回来。",
  },
  {
    id: "comet_koi",
    name: "Comet Koi",
    rarity: 4,
    time: ["night"],
    weather: "clear",
    deep: true,
    size: [40, 70],
    look: {
      shape: "fancy",
      body: "#f2f5ff",
      belly: "#ffffff",
      fin: "#c9d4f0",
      accent: "#ffe9a8",
      pattern: "glow",
      longTail: true,
    },
    blurb: "Fell from the sky one clear night, they say. It still sparkles.",
    zh: "彗星锦鲤",
    zhBlurb: "据说是某个晴朗夜晚从天上掉下来的。它还在闪闪发光。",
  },
];

export const fishById: Record<string, FishDef> = Object.fromEntries(
  FISH.map((f) => [f.id, f]),
);

// ---- crops ------------------------------------------------------------------
// growDays is in GAME days (a day is ~8 real minutes); watering or rain doubles
// the growth rate. Crops never wither — unwatered just means slower.
export const CROPS: CropDef[] = [
  {
    id: "turnip",
    name: "Snowball Turnip",
    growDays: 0.6,
    yield: [1, 1],
    look: { main: "#f4f0e6", leaf: "#7fa848", accent: "#c9b8dd" },
    blurb: "Round, white, and extremely pleased about it.",
    seedBlurb: "Fast, friendly, and hard to get wrong.",
    zh: "雪球萝卜",
    zhBlurb: "又圆又白,并为此感到非常骄傲。",
    zhSeedBlurb: "长得快,好相处,想种坏都难。",
  },
  {
    id: "carrot",
    name: "Sunny Carrot",
    growDays: 1.0,
    yield: [1, 2],
    look: { main: "#e8853a", leaf: "#5f8a3c", accent: "#c96a24" },
    blurb:
      "Grows straight down looking for the centre of the earth. Finds lunch instead.",
    seedBlurb: "Likes deep soil and big dreams.",
    zh: "阳光胡萝卜",
    zhBlurb: "一个劲往下长,想找到地心。结果找到了午餐。",
    zhSeedBlurb: "喜欢深深的土和大大的梦。",
  },
  {
    id: "sunberry",
    name: "Sunberry",
    growDays: 1.5,
    yield: [3, 3],
    look: { main: "#e0563e", leaf: "#4f7a2e", accent: "#f2a06a" },
    blurb: "A little cluster of bottled sunshine. Sweetest after rain.",
    seedBlurb: "Three berries per bush, every time. Reliable little things.",
    zh: "阳莓",
    zhBlurb: "一小簇装进瓶子的阳光。雨后最甜。",
    zhSeedBlurb: "每丛稳稳三颗果。可靠的小家伙。",
  },
  {
    id: "moonbell",
    name: "Moonbell",
    growDays: 2.0,
    yield: [2, 2],
    look: { main: "#cfe0ff", leaf: "#5a7a5e", accent: "#eef4ff" },
    blurb: "A quiet flower that saves its best glow for the stars.",
    seedBlurb: "Sown by day, admired by night.",
    zh: "月铃花",
    zhBlurb: "一朵安静的花,把最亮的光留给星星。",
    zhSeedBlurb: "白天播种,夜里欣赏。",
  },
  {
    id: "pumpkin",
    name: "Hearth Pumpkin",
    growDays: 2.5,
    yield: [1, 1],
    look: { main: "#e07316", leaf: "#4f7a2e", accent: "#b85a10" },
    blurb: "Big, orange, and warm-hearted. The campfire’s favourite neighbour.",
    seedBlurb: "Patience in packet form.",
    zh: "炉火南瓜",
    zhBlurb: "又大又橙,心肠很暖。篝火最喜欢的邻居。",
    zhSeedBlurb: "一包耐心。",
  },
];

export const cropById: Record<string, CropDef> = Object.fromEntries(
  CROPS.map((c) => [c.id, c]),
);

export const seedIdOf = (cropId: string) => "seed_" + cropId;

// ---- treasures (gathered resources) ------------------------------------------
export const TREASURES: TreasureDef[] = [
  {
    id: "acorn",
    name: "Acorn",
    rarity: 1,
    source: "shaken from trees",
    blurb: "A perfect little hat on a perfect little nut.",
    zh: "橡果",
    zhSource: "摇树掉下来的",
    zhBlurb: "完美的小坚果,戴着完美的小帽子。",
  },
  {
    id: "twig",
    name: "Twig",
    rarity: 1,
    source: "shaken from trees",
    blurb: "Snappy and useful. The campfire loves these.",
    zh: "小树枝",
    zhSource: "摇树掉下来的",
    zhBlurb: "咔嚓一声,很有用。篝火最爱这些。",
  },
  {
    id: "crabapple",
    name: "Crabapple",
    rarity: 2,
    source: "shaken from trees",
    blurb: "Small, tart, and exactly pig-sized.",
    zh: "海棠果",
    zhSource: "摇树掉下来的",
    zhBlurb: "小小的,酸酸的,刚好是猪猪的一口。",
  },
  {
    id: "coconut",
    name: "Coconut",
    rarity: 2,
    source: "shaken from beach palms",
    blurb: "Heavy, hairy, and full of secret milk. Mind your head.",
    zh: "椰子",
    zhSource: "摇沙滩棕榈掉下来的",
    zhBlurb: "沉甸甸毛茸茸,藏着一肚子椰奶。小心脑袋。",
  },
  {
    id: "fiber",
    name: "Meadow Fiber",
    rarity: 1,
    source: "picked from tall grass",
    blurb: "Soft meadow strands. Could be rope. Could be a nest. Could be both.",
    zh: "草甸纤维",
    zhSource: "从高草丛里采的",
    zhBlurb: "柔软的草甸草束。能搓绳,能筑巢,也许都行。",
  },
  {
    id: "clover",
    name: "Lucky Clover",
    rarity: 2,
    source: "picked from tall grass",
    blurb: "Four leaves! (We counted twice.)",
    zh: "幸运四叶草",
    zhSource: "从高草丛里采的",
    zhBlurb: "四片叶子!(我们数了两遍。)",
  },
  {
    id: "shell",
    name: "Tide Shell",
    rarity: 1,
    source: "combed from the beach",
    blurb: "The sea leaves these as thank-you notes.",
    zh: "潮汐贝壳",
    zhSource: "沙滩上拾来的",
    zhBlurb: "这是大海留下的感谢信。",
  },
  {
    id: "seaglass",
    name: "Sea Glass",
    rarity: 2,
    source: "combed from the beach",
    blurb: "The ocean’s way of returning bottles, politely rounded.",
    zh: "海玻璃",
    zhSource: "沙滩上拾来的",
    zhBlurb: "大海归还瓶子的方式,磨得圆圆的,很有礼貌。",
  },
  {
    id: "starshell",
    name: "Star Shell",
    rarity: 3,
    source: "combed from the beach",
    blurb: "A five-pointed rarity. The starfish are jealous.",
    zh: "星星贝",
    zhSource: "沙滩上拾来的",
    zhBlurb: "五角的稀罕物。海星都嫉妒了。",
  },
  {
    id: "sunstar",
    name: "Sunstar",
    rarity: 2,
    source: "combed from Shark Cove sand",
    blurb: "A golden five-armed sunbather. It waved. Probably.",
    zh: "太阳海星",
    zhSource: "鲨鱼湾沙滩上拾来的",
    zhBlurb: "金色的五臂日光浴爱好者。它冲你挥手了。大概吧。",
  },
  {
    id: "pearl",
    name: "Sea Pearl",
    rarity: 3,
    source: "combed from Shark Cove sand",
    blurb: "The deep kept a secret so long it turned lovely.",
    zh: "海珍珠",
    zhSource: "鲨鱼湾沙滩上拾来的",
    zhBlurb: "深海把一个秘密守了太久,守成了美丽。",
  },
  {
    id: "icecream",
    name: "Ice Cream",
    rarity: 2,
    source: "bought at Finn's cart",
    blurb: "Three scoops of island weather: warm day, cold snack.",
    zh: "冰淇淋",
    zhSource: "在芬恩的小车买的",
    zhBlurb: "三勺小岛天气:暖暖的天,凉凉的甜。",
  },
];

export const treasureById: Record<string, TreasureDef> = Object.fromEntries(
  TREASURES.map((t) => [t.id, t]),
);

// ---- display names (no i18n import — pass lang when needed) -----------------
export function displayName(id: string, lang: "zh" | "en" = "en"): string {
  const zh = lang === "zh";
  if (id.startsWith("seed_")) {
    const c = cropById[id.slice(5)];
    if (!c) return id;
    const n = zh && c.zh ? c.zh : c.name;
    return zh ? `${n}种子` : `${n} Seeds`;
  }
  const f = fishById[id];
  if (f) return zh && f.zh ? f.zh : f.name;
  const c = cropById[id];
  if (c) return zh && c.zh ? c.zh : c.name;
  const tr = treasureById[id];
  if (tr) return zh && tr.zh ? tr.zh : tr.name;
  return id;
}
