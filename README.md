# 3D 资源库 · Cozy Island Packs

自用的 cozy 海岛风 3D 资源库（R3F / Three.js），按类型拆分，便于预览和拷到其他项目。

## 快速开始

```bash
pnpm install
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 浏览分类预览。

## 资源清单

| 分类 | 路径 | 内容 |
|------|------|------|
| 地形 | `terrain/` | 程序化高度场、沙滩/草/崖片元着色、湿润 |
| 天空 | `sky/` | 黄金时段三色穹顶 + 太阳晕 |
| 海洋 | `water/` | Gerstner、深度烘焙、泡沫、Swash 岸线、Far Sea、涉水/船 API、`sampleWaterHeight` |
| 草地 | `grass/` | 实例化草丛/小花、风摆、踩踏 |
| 树木 | `vegetation/` | 秋果树、椰子树、树冠风摆 |
| 道具 | `props/` | 石/码头/岸线/营火/帐篷/船/路标；躺椅、伞、冰淇淋车、柜台、灯串、欢迎牌、友好鳍 |
| 角色 | `characters/` | Mochi、Explorer、Finn、毛绒鲨 |
| 地标 | `landmarks/` | 灯塔、度假村整包 |
| 精灵 | `sprites/` | 光晕、烟雾、Zzz、太阳盘、月亮盘 |
| 相机 | `camera/` | OrbitFollowRig 第三人称阻尼跟随 |
| 工具 | `core/useWindSway` | 统一风摆 hook |
| 后处理 | `postfx/` | Bloom + 暖色调/暗角 + SMAA |
| 昼夜 | `environment/` | 关键帧 + 海水光色联动 |
| 场景 | `scenes/` | `IslandPreset` 一键拼装 |

## 复用示例

```tsx
import {
  IslandPreset,
  IslandLights,
  DayNightEnvironment,
  Ocean,
  Campfire,
  Tent,
  Lighthouse,
  Boat,
  Pig,
  Resort,
  PostFXPipeline,
  sampleWaterHeight,
} from "@/src/library";

// 完整场景
<>
  <IslandLights />
  <IslandPreset islet={{ x: 16, z: 42, r: 10 }} />
</>

// 昼夜 + 完整岛（海水光色：白日 → 黄昏暖色 → 夜间海军蓝）
<DayNightEnvironment auto dayLength={120} weather="clear">
  <IslandPreset showSky={false} islet={{ x: 16, z: 42, r: 10 }} />
</DayNightEnvironment>

// 探索者 / 道具 / 相机 / 精灵
import {
  Explorer, BeachChair, Parasol, IceCreamCart,
  FestoonLights, Finn, OrbitFollowRig, SunDisc, useWindSway,
} from "@/src/library";

<Explorer anim="walk" />
<BeachChair colors={["#fff6e4", "#e07a6e"]} />
<OrbitFollowRig target={explorerRef} enableOrbit />

// 后处理
<>
  <PostFXPipeline />
  <IslandPreset />
</>
```

## Scripts

- `pnpm dev` / `pnpm build` / `pnpm start` / `pnpm lint`
