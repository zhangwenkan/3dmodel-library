import type { ComponentType } from "react";

export type ResourceCategory =
  | "terrain"
  | "sky"
  | "water"
  | "grass"
  | "vegetation"
  | "props"
  | "characters"
  | "landmarks"
  | "postfx"
  | "environment"
  | "scenes"
  | "sprites"
  | "camera"
  | "tools"
  | "items"
  | "garden"
  | "icons"
  | "animations";

export type ResourceEntry = {
  id: string;
  name: string;
  nameZh: string;
  category: ResourceCategory;
  description: string;
  /** Import path for reuse in other projects. */
  importPath: string;
  /** Preview camera target / framing hints. */
  frame: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
  };
  /** Optional: full island backdrop for context. */
  needsGround?: boolean;
  tags: string[];
};

export const CATEGORIES: {
  id: ResourceCategory;
  label: string;
  labelZh: string;
  icon: string;
}[] = [
  { id: "terrain", label: "Terrain", labelZh: "地形 / 土地", icon: "⛰" },
  { id: "sky", label: "Sky", labelZh: "天空", icon: "🌤" },
  { id: "water", label: "Water", labelZh: "海洋", icon: "🌊" },
  { id: "grass", label: "Grass", labelZh: "草地", icon: "🌿" },
  { id: "vegetation", label: "Vegetation", labelZh: "树木", icon: "🌳" },
  { id: "props", label: "Props", labelZh: "道具", icon: "🪨" },
  { id: "characters", label: "Characters", labelZh: "角色", icon: "🐷" },
  { id: "landmarks", label: "Landmarks", labelZh: "地标", icon: "🗼" },
  { id: "postfx", label: "Post FX", labelZh: "后处理", icon: "✨" },
  { id: "environment", label: "Environment", labelZh: "昼夜 / 天气", icon: "🌓" },
  { id: "scenes", label: "Scenes", labelZh: "场景预设", icon: "🏝" },
  { id: "sprites", label: "Sprites", labelZh: "精灵 / 贴图", icon: "✨" },
  { id: "camera", label: "Camera", labelZh: "相机", icon: "📷" },
  { id: "tools", label: "Tools", labelZh: "工具 / Hooks", icon: "🛠" },
  { id: "items", label: "Items", labelZh: "掉落物 / 鱼", icon: "🎣" },
  { id: "garden", label: "Garden", labelZh: "花园", icon: "🪴" },
  { id: "icons", label: "Icons", labelZh: "图鉴图标", icon: "🖼" },
  { id: "animations", label: "Animations", labelZh: "动画 / VFX", icon: "🎬" },
];

export const CATALOG: ResourceEntry[] = [
  {
    id: "island-terrain",
    name: "Island Terrain",
    nameZh: "岛屿地形",
    category: "terrain",
    description:
      "程序化高度场 + 片元着色沙滩/草地/悬崖分区，含湿沙潮线和海床。",
    importPath: "@/src/library/terrain/IslandTerrain",
    frame: { position: [28, 22, 38], target: [0, 1, 0], fov: 42 },
    tags: ["heightfield", "sand", "grass", "toon"],
  },
  {
    id: "sky-dome",
    name: "Sky Dome",
    nameZh: "黄金时段天空穹顶",
    category: "sky",
    description: "三色垂直渐变 + 太阳方向柔光晕，相机射线锚定地平线。",
    importPath: "@/src/library/sky/SkyDome",
    frame: { position: [0, 2, 8], target: [0, 4, -20], fov: 50 },
    tags: ["shader", "gradient", "golden-hour"],
  },
  {
    id: "ocean",
    name: "Painterly Ocean",
    nameZh: "风格化海洋",
    category: "water",
    description:
      "Gerstner + 深度分层 + 泡沫浪花 + Swash 岸线环 + Far Sea 远洋 + 涉水/船泡沫 API + sampleWaterHeight。",
    importPath: "@/src/library/water/Ocean",
    frame: { position: [22, 12, 34], target: [0, 0, 0], fov: 42 },
    needsGround: true,
    tags: ["gerstner", "foam", "swash", "far-sea", "shader"],
  },
  {
    id: "meadow-grass",
    name: "Meadow Grass",
    nameZh: "草地草丛",
    category: "grass",
    description: "矮胖风筝叶草丛 InstancedMesh + 小花，含风摆与踩踏弯曲。",
    importPath: "@/src/library/grass/MeadowGrass",
    frame: { position: [6, 4, 10], target: [0, 0.5, 0], fov: 40 },
    needsGround: true,
    tags: ["instancing", "wind", "flowers"],
  },
  {
    id: "grass-tuft",
    name: "Grass Tuft",
    nameZh: "单株草丛",
    category: "grass",
    description: "单簇 low-poly 草几何，可单独实例化。",
    importPath: "@/src/library/grass/MeadowGrass#GrassTuft",
    frame: { position: [1.2, 0.8, 1.6], target: [0, 0.3, 0], fov: 40 },
    tags: ["geometry", "low-poly"],
  },
  {
    id: "flower",
    name: "Cel Flower",
    nameZh: "卡通小花",
    category: "grass",
    description: "五瓣花 + 金色花心，配合草地风摆。",
    importPath: "@/src/library/grass/MeadowGrass#FlowerSprite",
    frame: { position: [0.8, 0.5, 1.0], target: [0, 0.2, 0], fov: 40 },
    tags: ["geometry", "flower"],
  },
  {
    id: "fruit-tree",
    name: "Autumn Fruit Tree",
    nameZh: "秋色果树",
    category: "vegetation",
    description: "树干 + 四团二十面体树冠 + 反转外壳描边 + 风摆，秋天色板。",
    importPath: "@/src/library/vegetation/FruitTree",
    frame: { position: [5, 4, 7], target: [0, 2.2, 0], fov: 40 },
    tags: ["toon", "outline", "autumn", "wind"],
  },
  {
    id: "palm-tree",
    name: "Palm Tree",
    nameZh: "椰子树",
    category: "vegetation",
    description: "分段倾斜树干 + 压扁叶片球 + 椰子 + 树冠风摆，适合沙滩。",
    importPath: "@/src/library/vegetation/PalmTree",
    frame: { position: [5, 3.5, 6], target: [0.5, 2.5, 0], fov: 40 },
    tags: ["beach", "outline", "tropical", "wind"],
  },
  {
    id: "rock",
    name: "Toon Rock",
    nameZh: "卡通岩石",
    category: "props",
    description: "十二面体扁平岩石 + 描边，flat shading。",
    importPath: "@/src/library/props/Rock",
    frame: { position: [2.5, 1.5, 3], target: [0, 0.5, 0], fov: 40 },
    tags: ["prop", "outline"],
  },
  {
    id: "dock",
    name: "Wooden Dock",
    nameZh: "木质码头",
    category: "props",
    description: "木板 + 桩柱组成的延伸码头。",
    importPath: "@/src/library/props/Dock",
    frame: { position: [6, 3, 8], target: [0, 0.3, 4], fov: 42 },
    tags: ["prop", "wood"],
  },
  {
    id: "shore-dressing",
    name: "Shore Dressing",
    nameZh: "海滩点缀",
    category: "props",
    description: "潮线鹅卵石实例 + 海星 + 扇贝壳 + 浮木，纯装饰。",
    importPath: "@/src/library/props/ShoreDressing",
    frame: { position: [20, 8, 28], target: [0, 0.2, 10], fov: 42 },
    needsGround: true,
    tags: ["beach", "instancing", "decor"],
  },
  {
    id: "starfish",
    name: "Starfish",
    nameZh: "海星",
    category: "props",
    description: "挤出五角星几何，珊瑚/芥末色。",
    importPath: "@/src/library/props/ShoreDressing#Starfish",
    frame: { position: [0.8, 0.6, 1.0], target: [0, 0, 0], fov: 40 },
    tags: ["geometry", "beach"],
  },
  {
    id: "campfire",
    name: "Campfire",
    nameZh: "营火",
    category: "props",
    description:
      "石圈 + 星状柴堆 + 分层火焰动画 + 火星/烟雾 + 暖色点光 + 坐凳原木。",
    importPath: "@/src/library/props/Campfire",
    frame: { position: [3.2, 2.2, 4.2], target: [0, 0.6, 0], fov: 40 },
    tags: ["fire", "light", "animation"],
  },
  {
    id: "tent",
    name: "Camping Tent",
    nameZh: "帐篷",
    category: "props",
    description:
      "A 字帆布帐篷 + 睡觉群像（被子、小人头、趴猪、拥抱手臂、Zzz），旗摆动。",
    importPath: "@/src/library/props/Tent",
    frame: { position: [4.5, 2.8, 5.5], target: [0, 0.9, 0], fov: 40 },
    tags: ["camp", "wood", "canvas", "sleep"],
  },
  {
    id: "boat",
    name: "Boat",
    nameZh: "小船",
    category: "props",
    description:
      "两种样式：木质划艇 / 粉色小猪澡盆（鼻头、耳朵、卷尾与格子坐垫）；可选水上浮动。",
    importPath: "@/src/library/props/Boat",
    frame: { position: [4, 2.2, 5], target: [0, 0.3, 0], fov: 40 },
    tags: ["boat", "wood", "pig", "water"],
  },
  {
    id: "signpost",
    name: "Wooden Signpost",
    nameZh: "木制路标",
    category: "props",
    description: "两块箭头指示牌，可指向营火与码头等世界坐标。",
    importPath: "@/src/library/props/Signpost",
    frame: { position: [2.5, 1.8, 3.2], target: [0, 0.9, 0], fov: 40 },
    tags: ["prop", "wood", "wayfinding"],
  },
  {
    id: "beach-chair",
    name: "Beach Chair",
    nameZh: "沙滩躺椅",
    category: "props",
    description: "条纹座面 + 木轨木腿，可自定义双色条纹。",
    importPath: "@/src/library/props/BeachChair",
    frame: { position: [2.8, 1.6, 3.2], target: [0, 0.5, 0], fov: 40 },
    tags: ["beach", "furniture", "stripes"],
  },
  {
    id: "parasol",
    name: "Parasol",
    nameZh: "遮阳伞",
    category: "props",
    description: "倾斜伞杆 + 圆锥伞面 + 金色尖顶。",
    importPath: "@/src/library/props/Parasol",
    frame: { position: [3.2, 2.4, 3.6], target: [0, 1.2, 0], fov: 40 },
    tags: ["beach", "shade"],
  },
  {
    id: "ice-cream-cart",
    name: "Ice Cream Cart",
    nameZh: "冰淇淋车",
    category: "props",
    description: "木轮手推车 + 条纹遮阳篷 + 展示甜筒三球。",
    importPath: "@/src/library/props/IceCreamCart",
    frame: { position: [3.5, 2.2, 4], target: [0, 1.0, 0], fov: 40 },
    tags: ["beach", "vendor", "stripes"],
  },
  {
    id: "shop-counter",
    name: "Shop Counter",
    nameZh: "小店柜台",
    category: "props",
    description: "木柜台 + 立柱 + 遮阳篷；open 控制货品/卷帘。",
    importPath: "@/src/library/props/ShopCounter",
    frame: { position: [4, 2.4, 4.5], target: [0, 1.1, 0], fov: 40 },
    tags: ["shop", "wood", "stripes"],
  },
  {
    id: "festoon-lights",
    name: "Festoon Lights",
    nameZh: "彩灯串",
    category: "props",
    description: "贝塞尔灯线 + 糖果色灯泡；lit 开启夜间光晕。",
    importPath: "@/src/library/props/FestoonLights",
    frame: { position: [0, 2.2, 4], target: [0, 1.4, 0], fov: 42 },
    tags: ["lights", "night", "decor"],
  },
  {
    id: "welcome-sign",
    name: "Welcome Sign",
    nameZh: "欢迎木牌",
    category: "props",
    description: "木柱木牌 + 顶部小鲨鳍装饰。",
    importPath: "@/src/library/props/WelcomeSign",
    frame: { position: [2.2, 1.8, 2.8], target: [0, 1.0, 0], fov: 40 },
    tags: ["sign", "wood", "beach"],
  },
  {
    id: "friendly-fin",
    name: "Friendly Fin",
    nameZh: "友好鳍",
    category: "props",
    description: "水面装饰小鳍（可环游或静态摆放）。",
    importPath: "@/src/library/props/FriendlyFin",
    frame: { position: [1.5, 1.0, 2.0], target: [0, 0.2, 0], fov: 40 },
    tags: ["beach", "deco", "shark"],
  },
  {
    id: "item-mesh",
    name: "Item Mesh Shelf",
    nameZh: "掉落物货架",
    category: "items",
    description:
      "采集物 3D：橡果/枝条/海棠/椰子/贝壳/海玻璃/珍珠/纤维/四叶草/冰淇淋等。",
    importPath: "@/src/library/props/ItemMesh",
    frame: { position: [3.5, 2.0, 4.2], target: [0, 0.3, 0], fov: 40 },
    tags: ["items", "gather", "mesh"],
  },
  {
    id: "fish",
    name: "Cel Fish",
    nameZh: "赛璐璐鱼",
    category: "items",
    description: "参数化鱼 mesh（slim/round/flat/eel/fancy），可选摆尾动画。",
    importPath: "@/src/library/props/Fish",
    frame: { position: [2.5, 1.5, 3.0], target: [0, 0.2, 0], fov: 40 },
    tags: ["fish", "catch", "parametric"],
  },
  {
    id: "fishing-rod",
    name: "Fishing Rod",
    nameZh: "鱼竿",
    category: "items",
    description: "木杆 + 握把 + 红头，可挂到手上。",
    importPath: "@/src/library/props/FishingRod",
    frame: { position: [1.8, 1.2, 2.2], target: [0, 0.4, 0.4], fov: 40 },
    tags: ["tool", "fishing"],
  },
  {
    id: "icons-gallery",
    name: "Item Icons",
    nameZh: "图鉴图标",
    category: "icons",
    description:
      "程序化 Canvas 图标（鱼/作物/宝物/金币），iconCanvas + silhouetteCanvas。",
    importPath: "@/src/library/icons/iconCanvas",
    frame: { position: [0, 1.2, 4], target: [0, 1.0, 0], fov: 42 },
    tags: ["icons", "canvas", "journal"],
  },
  {
    id: "scarecrow",
    name: "Scarecrow",
    nameZh: "稻草人",
    category: "garden",
    description: "木杆十字 + 连衣裙 + 水桶帽，无脸。",
    importPath: "@/src/library/garden/Scarecrow",
    frame: { position: [2.5, 1.8, 3.0], target: [0, 0.9, 0], fov: 40 },
    tags: ["garden", "deco"],
  },
  {
    id: "watering-can",
    name: "Watering Can",
    nameZh: "浇水壶",
    category: "garden",
    description: "金属壶身 + 喷头 + 把手。",
    importPath: "@/src/library/garden/WateringCan",
    frame: { position: [1.2, 0.9, 1.5], target: [0, 0.15, 0], fov: 40 },
    tags: ["garden", "tool"],
  },
  {
    id: "soil-bed",
    name: "Soil Bed",
    nameZh: "土壤床",
    category: "garden",
    description: "田垄土块，wet 切换干湿色。",
    importPath: "@/src/library/garden/SoilBed",
    frame: { position: [2.5, 1.5, 3.0], target: [0, 0.15, 0], fov: 40 },
    tags: ["garden", "farm"],
  },
  {
    id: "crop-plant",
    name: "Crop Stages",
    nameZh: "作物阶段",
    category: "garden",
    description: "5 种作物 × 4 生长阶段 mesh（萝卜/胡萝卜/阳莓/月铃/南瓜）。",
    importPath: "@/src/library/garden/CropPlant",
    frame: { position: [3.5, 1.8, 4.0], target: [0, 0.3, 0], fov: 40 },
    tags: ["garden", "crops", "stages"],
  },
  {
    id: "seed-crate",
    name: "Seed Crate",
    nameZh: "种子箱",
    category: "garden",
    description: "木箱 + 种子袋。",
    importPath: "@/src/library/garden/SeedCrate",
    frame: { position: [1.8, 1.2, 2.2], target: [0, 0.4, 0], fov: 40 },
    tags: ["garden", "prop"],
  },
  {
    id: "wheelbarrow",
    name: "Wheelbarrow",
    nameZh: "独轮车",
    category: "garden",
    description: "泥斗、轮子、把手、小铲子。",
    importPath: "@/src/library/garden/Wheelbarrow",
    frame: { position: [2.5, 1.5, 3.0], target: [0, 0.4, 0], fov: 40 },
    tags: ["garden", "prop"],
  },
  {
    id: "garden-lantern",
    name: "Garden Lantern",
    nameZh: "园灯",
    category: "garden",
    description: "木柱 + 暖玻璃灯箱，可选点光。",
    importPath: "@/src/library/garden/GardenLantern",
    frame: { position: [2.2, 1.6, 2.8], target: [0, 0.9, 0], fov: 40 },
    tags: ["garden", "light"],
  },
  {
    id: "pig",
    name: "Mochi the Pig",
    nameZh: "小猪 Mochi",
    category: "characters",
    description: "圆润无眼 toon 小猪，空闲呼吸与耳尾轻晃。",
    importPath: "@/src/library/characters/Pig",
    frame: { position: [1.8, 1.2, 2.4], target: [0, 0.4, 0], fov: 38 },
    tags: ["character", "toon", "idle"],
  },
  {
    id: "explorer",
    name: "Explorer",
    nameZh: "探索者",
    category: "characters",
    description:
      "赛璐璐 chibi 探索者：连衣裙、短发双丸子、无脸；支持 idle/walk/swim/sit/lounge/perch 程序动画。",
    importPath: "@/src/library/characters/Explorer",
    frame: { position: [2.2, 1.6, 2.8], target: [0, 0.85, 0], fov: 38 },
    tags: ["character", "toon", "idle", "walk", "swim"],
  },
  {
    id: "finn",
    name: "Finn the Shark-Boy",
    nameZh: "鲨男孩 Finn",
    category: "characters",
    description: "深蓝皮肤 chibi + 白发 + 背鳍，空闲轻晃。",
    importPath: "@/src/library/characters/Finn",
    frame: { position: [2.0, 1.5, 2.6], target: [0, 0.8, 0], fov: 38 },
    tags: ["character", "shark", "toon"],
  },
  {
    id: "plush-shark",
    name: "Plush Shark Guest",
    nameZh: "毛绒鲨客",
    category: "characters",
    description: "仰躺午睡的毛绒鲨鱼装饰角色。",
    importPath: "@/src/library/characters/PlushShark",
    frame: { position: [1.6, 1.0, 2.0], target: [0, 0.35, 0], fov: 40 },
    tags: ["character", "plush", "deco"],
  },
  {
    id: "lighthouse",
    name: "Lighthouse",
    nameZh: "灯塔",
    category: "landmarks",
    description:
      "赛璐璐灯塔：台基、红白塔身、廊台栏杆、灯室点光脉动；可导出攀爬/平台碰撞元数据。",
    importPath: "@/src/library/landmarks/Lighthouse",
    frame: { position: [14, 10, 16], target: [0, 6, 0], fov: 40 },
    tags: ["landmark", "toon", "light", "climb"],
  },
  {
    id: "resort",
    name: "Shark Cove Resort",
    nameZh: "鲨鱼湾度假村",
    category: "landmarks",
    description:
      "沙滩椅/遮阳伞/冰淇淋车/Finn 小店/Finn 角色/毛绒客/灯串与环游鳍。",
    importPath: "@/src/library/landmarks/Resort",
    frame: { position: [14, 8, 16], target: [0, 1.2, 0], fov: 42 },
    tags: ["landmark", "beach", "finn", "shop"],
  },
  {
    id: "postfx",
    name: "Post FX Pipeline",
    nameZh: "后处理管线",
    category: "postfx",
    description:
      "Bloom + 暖色调/暗角 + OutputPass + SMAA（DoF 默认关）；提供 createPostFX 与 R3F PostFXPipeline。",
    importPath: "@/src/library/postfx/PostFX",
    frame: { position: [32, 18, 42], target: [0, 1, 0], fov: 42 },
    tags: ["bloom", "grade", "smaa", "composer"],
  },
  {
    id: "day-night",
    name: "Day / Night Cycle",
    nameZh: "昼夜环境",
    category: "environment",
    description:
      "关键帧昼夜 + 银河/流星/月 + 雨；并输出 waterLight/foamLight/horizon/sunOffset，Ocean 自动同步海水光色。",
    importPath: "@/src/library/environment/DayNightEnvironment",
    frame: { position: [32, 18, 42], target: [0, 1, 0], fov: 42 },
    tags: ["day-night", "water-sync", "milky-way", "shooting-star", "moon"],
  },
  {
    id: "island-preset",
    name: "Island Scene Preset",
    nameZh: "完整岛屿场景",
    category: "scenes",
    description:
      "完整资源拼装：海/天/地/草/树/岸/营火帐篷/灯塔/船/猪/路标/度假岛。",
    importPath: "@/src/library/scenes/IslandPreset",
    frame: { position: [36, 20, 48], target: [0, 1, 0], fov: 42 },
    tags: ["preset", "island", "full", "camp", "landmarks"],
  },
  {
    id: "orbit-camera",
    name: "Orbit Follow Rig",
    nameZh: "轨道跟随相机",
    category: "camera",
    description:
      "第三人称阻尼跟随相机：orbit / dolly / shift / update；可选指针拖拽与地面高度钳制。",
    importPath: "@/src/library/camera/OrbitFollowRig",
    frame: { position: [6, 4, 8], target: [0, 0.9, 0], fov: 42 },
    tags: ["camera", "orbit", "follow", "third-person"],
  },
  {
    id: "glow-disc",
    name: "Glow Disc",
    nameZh: "光晕圆盘",
    category: "sprites",
    description: "Canvas 径向渐变 disc：地面光池 Mesh 或广告牌 Sprite。",
    importPath: "@/src/library/sprites/GlowDisc",
    frame: { position: [2.5, 1.8, 3.2], target: [0, 0.1, 0], fov: 40 },
    tags: ["sprite", "glow", "canvas", "light-pool"],
  },
  {
    id: "smoke-puff",
    name: "Smoke Puff",
    nameZh: "烟雾团",
    category: "sprites",
    description: "软灰 disc 烟雾 Sprite，可选上升淡出动画（营火同款）。",
    importPath: "@/src/library/sprites/SmokePuff",
    frame: { position: [2, 1.6, 2.6], target: [0, 0.8, 0], fov: 40 },
    tags: ["sprite", "smoke", "vfx"],
  },
  {
    id: "zzz-sprite",
    name: "Zzz Sprite",
    nameZh: "睡眠 Zzz",
    category: "sprites",
    description: "Canvas「z」字贴图，1–3 个上浮淡出的睡眠气泡。",
    importPath: "@/src/library/sprites/ZzzSprite",
    frame: { position: [1.8, 1.4, 2.2], target: [0, 0.9, 0], fov: 40 },
    tags: ["sprite", "sleep", "ui", "canvas"],
  },
  {
    id: "sun-disc",
    name: "Sun Disc",
    nameZh: "赛璐璐太阳",
    category: "sprites",
    description: "手绘 cel 太阳脸 Sprite（DayNightEnvironment drawSunFace）。",
    importPath: "@/src/library/sprites/SunDisc",
    frame: { position: [0, 1.5, 4], target: [0, 1.5, 0], fov: 40 },
    tags: ["sprite", "sun", "cel", "sky"],
  },
  {
    id: "moon-disc",
    name: "Moon Disc",
    nameZh: "赛璐璐月亮",
    category: "sprites",
    description: "月相可控的 cel 月亮脸 Sprite（illum / waxing）。",
    importPath: "@/src/library/sprites/MoonDisc",
    frame: { position: [0, 1.5, 4], target: [0, 1.5, 0], fov: 40 },
    tags: ["sprite", "moon", "phase", "cel"],
  },
  {
    id: "wind-sway",
    name: "useWindSway",
    nameZh: "风摆 Hook",
    category: "tools",
    description:
      "useWindSway + windSwayRotation：与 FruitTree 同款 sin 风摆，作用到任意 Object3D。",
    importPath: "@/src/library/core/useWindSway",
    frame: { position: [5, 4, 7], target: [0, 2.2, 0], fov: 40 },
    tags: ["hook", "wind", "animation", "vegetation"],
  },
  {
    id: "anim-explorer-poses",
    name: "Explorer Poses",
    nameZh: "探索者姿态动画",
    category: "animations",
    description:
      "纯表现姿态：idle/walk/swim + 花园 tend/sprinkle/lift + 钓鱼 aim→celebrate；holdRod 挂竿。无按键与胜负。",
    importPath: "@/src/library/animations/explorerPoses",
    frame: { position: [3.4, 1.7, 4.2], target: [0, 0.75, 0], fov: 40 },
    tags: ["animation", "pose", "fishing", "garden"],
  },
  {
    id: "anim-tree-shake",
    name: "Tree Shake",
    nameZh: "树摇动画",
    category: "animations",
    description: "树冠风摆 + kick 抖动；可配落叶 flutter。无采集逻辑。",
    importPath: "@/src/library/animations/TreeShake",
    frame: { position: [5, 4, 7], target: [0, 2.2, 0], fov: 40 },
    tags: ["animation", "tree", "kick"],
  },
  {
    id: "anim-drop-arc",
    name: "Drop Arc",
    nameZh: "掉落抛物线",
    category: "animations",
    description: "物品抛出 → 弹跳 → 落地自转。无拾取库存。",
    importPath: "@/src/library/animations/DropArc",
    frame: { position: [2.5, 1.8, 3.2], target: [0, 0.2, 0], fov: 40 },
    tags: ["animation", "physics", "items"],
  },
  {
    id: "anim-water-splash",
    name: "Water Splash",
    nameZh: "水花粒子",
    category: "animations",
    description: "钓鱼水花语言的喷溅粒子池，splash() 触发。",
    importPath: "@/src/library/animations/WaterSplash",
    frame: { position: [2.5, 1.5, 3.0], target: [0, 0.2, 0], fov: 40 },
    tags: ["vfx", "water", "particles"],
  },
  {
    id: "anim-sparkle",
    name: "Sparkle Burst",
    nameZh: "闪光爆发",
    category: "animations",
    description: "钓获庆祝用暖色加色粒子。",
    importPath: "@/src/library/animations/SparkleBurst",
    frame: { position: [2.0, 1.5, 2.5], target: [0, 0.8, 0], fov: 40 },
    tags: ["vfx", "sparkle", "particles"],
  },
  {
    id: "anim-leaf-flutter",
    name: "Leaf Flutter",
    nameZh: "落叶飞舞",
    category: "animations",
    description: "摇树掉叶/草屑飞散表现。",
    importPath: "@/src/library/animations/LeafFlutter",
    frame: { position: [3, 2, 4], target: [0, 0.5, 0], fov: 40 },
    tags: ["vfx", "leaves", "gather"],
  },
];

export function getByCategory(cat: ResourceCategory | "all") {
  if (cat === "all") return CATALOG;
  return CATALOG.filter((r) => r.category === cat);
}

export function getById(id: string) {
  return CATALOG.find((r) => r.id === id);
}

// Type-only helper so UI can map ids without circular imports of heavy 3D.
export type ResourcePreviewId = (typeof CATALOG)[number]["id"];

export type { ComponentType };
