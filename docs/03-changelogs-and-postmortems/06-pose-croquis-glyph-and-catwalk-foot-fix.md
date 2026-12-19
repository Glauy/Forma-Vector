# 06 · 姿态实时人台图示体系（Pose Croquis Glyph）与左脚外展镜像契约

> 对应用户排查记录：指出「姿态 10」面板纯文字无法直观预判动作、要求从专业角度建立灵活规范且边界清晰的姿态图示体系，并在「巴黎一线猫步」截图中圈出左脚鞋头内扣撞击右踝的异常。

---

## 一、问题现象与触发条件

1. **「姿态 10」纯文字盲选**：
   - 成衣有平铺缩略图、模特与手型有定妆照与独立手势图示，唯独「姿态 10」全靠“微身回眸定格”“巴黎一线猫步”等文字猜测重心、双臂位置与前后腿关系；同时在较窄桌面视口下右侧控制栏未加 `min-w-0`，易被左侧工具栏微挤。
2. **「巴黎一线猫步（`catwalkStride`）」左鞋内扣穿碰右踝**：
   - 底层 `character-engine` 的 `side-three-quarter` 鞋型几何默认朝右外展（`+X` 方向，原本仅供右脚使用）。`catwalkStride` 将 `leftFootMode` 设为 `side-three-quarter` 且 `leftAnkleTarget.y = 586`（比右脚高 24px），导致左脚鞋头反扣向右直接顶进右小腿后方，且脚底显得悬空。

---

## 二、专业视角架构边界与根因诊断

### 1. 姿态图示的三条严格边界（为什么不用静态死图，也不用穿衣缩略图？）
| 边界维度 | 原则规范 | 反例危害 |
| :--- | :--- | :--- |
| **姿态 vs 成衣完全解耦** | 姿态属于骨架动作层（Rig Layer），采用国际高定人台剪影（Fashion Croquis）呈现，不渲染当前所穿成衣 | 若渲染穿衣缩略图，换衣时 10 张姿态图全量重算，且宽大裙摆会遮挡腿步与重心线 |
| **姿态 vs 模特外貌完全解耦** | 固定基于标准化中性人台求解，不受当前模特发型、妆容、肤色干扰 | 换模特就重绘 10 张图，视觉噪点喧宾夺主 |
| **零静态死图 · 数据即图示** | 由纯函数引擎 `renderPoseGlyphSvg(pose)` 直接消费 `solveTryOnAnchorRig` 实时生成 | 手画静态图标导致今后扩第 11、12 个姿势时必须额外重画素材，破坏积木扩展性 |

### 2. 左脚朝向契约缺失（只读 `character-engine` 的隔离边界）
- 在严守 `src/packages/character-engine/` 只读铁律的前提下，`skeletal-tryon-engine/renderer.ts` 之前直接将 `leftFootMode: 'side-three-quarter'` 传给底层右向鞋履渲染器，未在试衣适配层做左右镜像映射与投影对称校正。

---

## 三、核心改动方案与数据/几何参数

1. **新增骨架驱动人台姿态图示引擎（`src/packages/skeletal-tryon-engine/poseGlyph.ts`）**：
   - 导出 `renderPoseGlyphSvg(pose, { tone: 'light' | 'dark', showAxes })`；
   - 直接调用 `solveTryOnAnchorRig` 单一真相源，输出 `viewBox="62 24 196 612"` 极简高定人台 SVG：
     - **前/后肢景深分离**：前肢实色、后肢柔灰半透，一眼看懂交叉步、抱臂、扶领与插袋的前后遮挡；
     - **Contrapposto 视觉张力线**：重心垂线 + 脊柱 S 中心线 + 朱红肩/胯倾斜轴线 + 头部视线偏转指示；
     - **关键手势与步态落点**：非垂臂手势端以朱红锚点标示，离地勾脚（`lifted-pointed`）高亮脚尖点，高动态姿势自动附加微风动势虚弧。
2. **建立左脚朝向镜像契约 + 校准猫步落点（`renderer.ts` & `poses.ts`）**：
   - 在 `renderer.ts` 的 `renderSingleLegAndShoe` 中，凡 `isLeft && (footMode === 'side-three-quarter' || footMode === 'lifted-pointed')`，自动以 `leftAnkle.x` 为轴执行水平镜像 `translate(2*ankle.x, 0) scale(-1, 1)`，并同步镜像地面接触投影 `leftShadow.cx = 2 * leftAnkle.x - rawLeftShadow.cx`；
   - 校准 `catwalkStride`：`leftAnkleTarget: { x: 138, y: 595 }`、`rightAnkleTarget: { x: 162, y: 609 }`、`leftKneeBiasX: -4`、`rightKneeBiasX: -2`，前右脚稳踏中轴、后左脚自然外展承托，彻底消除鞋踝碰撞与悬空感。
3. **升级「姿态 10」可视化卡片与防裁切布局（`FittingRoomPage.tsx`）**：
   - 通过 `useMemo` 一次性缓存全部 10 组姿态的 `light / dark` 双态 SVG（换装、换色、换模特、60fps 切姿全程零重算）；
   - 每张姿态卡升级为左 `44×72px` 高定人台图示 + 右无胶囊纯净排印（编号 `·` 场景标签 / 姿态名 / 动作要领）；
   - 为舞台 `<section>` 与右侧 `<aside>` 补全 `min-w-0`，彻底杜绝窄桌面视口下右侧卡片边缘被裁切。

---

## 四、涉及文件与影响范围

| 文件 | 改动内容 |
| :--- | :--- |
| `src/packages/skeletal-tryon-engine/poseGlyph.ts` | 新增骨架实时驱动的人台姿态图示渲染器 `renderPoseGlyphSvg` |
| `src/packages/skeletal-tryon-engine/index.ts` | 导出 `renderPoseGlyphSvg` 与 `PoseGlyphOptions` |
| `src/packages/skeletal-tryon-engine/renderer.ts` | 建立左脚 `side-three-quarter` / `lifted-pointed` 镜像契约与地面投影同步镜像 |
| `src/packages/skeletal-tryon-engine/poses.ts` | 校准 `catwalkStride` 前后踝距与景深高度 |
| `src/pages/FittingRoomPage.tsx` | 接入 `poseGlyphMap` 缓存渲染可视化姿态卡，补全 `min-w-0` 防溢出 |

---

## 五、长期防错铁律

1. **姿态图示永远由骨骼参数实时生成**：严禁在 UI 中引入手绘静态姿态图标，也严禁在姿态列表里渲染穿衣后的成衣缩略图；未来在 `RUNWAY_POSES` 追加新姿势，图示将自动同步生成。
2. **左脚侧视/勾脚一律走镜像契约**：只读底座 `character-engine` 的 `side-three-quarter` 与 `lifted-pointed` 为右向几何，试衣适配层必须对其左脚实例及其接触阴影沿 `leftAnkle.x` 做轴对称镜像。
3. **双栏工作台 flex 子项必设 `min-w-0`**：防止工具栏宽内容在 1024–1366px 视口下把右侧控制栏顶出屏外。
