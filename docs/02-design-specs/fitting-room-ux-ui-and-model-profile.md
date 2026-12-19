# 时装试衣 UX/UI 交互结构与模特档案（Model Profile）设计规范

> **沉淀背景**：围绕“试衣工作区核心聚焦、页面结构清晰、切换操作不跳屏、模特选角展示合规且灵活”展开的多轮 UX/UI 优化结论。

---

## 一、两栏锁屏编辑室（Split-Lock Editorial Studio）架构

为了避免传统长表单网页“一选款就要上下滚屏找模特”的割裂体验，试衣间（`src/pages/FittingRoomPage.tsx`）严格遵循 **主画布零遮挡 + 操作区独立滚动**：

1. **左栏主试衣舞台（~66% 宽，固定视口驻留）**：
   - **景别切换**：支持 `全身画报（Full）` 与 `半身特写（Closeup）` 平滑切换，便于检查领口盘扣、肩袖咬合与耳颈发饰细节；
   - **舞台模式**：`成衣画报（editorial）` / `骨架锚点（anchors）` / `裁片分区（exploded）` 自由切换；
   - **快速联调与对比**：键盘左右方向键切姿、60fps 两段式 IK 平滑插值自动走秀（Auto Runway）、高清 SVG/PNG 导出、搭配快照收藏（Saved Look Snapshot Contrast）；
   - **柔体与重心微调**：提供重心倾斜微调（`extraTiltDeg`）与微风摆幅滑杆（`extraWindSway`），仅作用于姿态柔体动力学，不污染原版角色引擎。
2. **右栏四维聚焦面板（~34% 宽，内部独立滚动）**：
   按真实造型师配搭工作流收拢为 **4 个顶层 Tab**，并将同维度选项整合（如品类筛选、面料配色、袖型剪裁合并在成衣工作流中，不拆散成零碎平铺卡片）：
   - `成衣（wardrobe）`：5 大系列筛选 → 18 套高定选款 → 3 组奢华配色方案 → 6 种袖型剪裁混搭；
   - `姿态（poses）`：10 套秀场 & 杂志姿态卡片（带用途标签与人体重心说明）；
   - `模特与手型（modelHands）`：Model Profile 定妆选角卡 + 灵活外观微调 + 解耦手型覆盖；
   - `制版（pattern）`：无假人 4 类参数化纸样对照 + 柔体动力学微调。

---

## 二、模特展示与 Model Profile（Casting Comp Card）规范

针对“**试衣前如何直观看到模特本人气质、肤色与肩颈比例，而不与成衣浑然混淆？**”确立如下行业标准：

### 1. 为什么采用真实选角“半身定妆照 + 胸像特写”？
- 在服装选角（Casting）与高端定制试衣场景中，客户看模特档案（Model Profile / Comp Card）的核心诉求是确认 **脸型五官、妆面、发型发色、肤色、肩颈斜度与腰臀骨架**；
- 如果档案照里直接穿着复杂成衣，会干扰对人体条件的判断；
- 因此我们在引擎层新增 `renderModelProfilePortraitSvg(model, { framing: 'halfBody' | 'bust' })`：
  - **100% 实时零拷贝复用** 当前模特的五官、发丝切片、一体化圆肩颈与裸臂几何（无静态切图）；
  - 统一采取标准端正选角站姿（`pelvisShiftX = 0`, `shoulderTiltY = 0`）+ **极简哑光炭黑方领吊带背心（Minimal Charcoal Casting Camisole）**，完整露锁骨、圆肩与腰线；
  - 支持 `halfBody`（头顶至腰胯，默认选角半身照）与 `bust`（头顶至胸上，看清眼妆与发饰）一键切换。

### 2. 4 位基础模特 × 灵活档案微调（`ModelProfileOverrides`）
每位模特预设（`EDITORIAL_MODELS`）内置真实量化三维与选角笔记：
- `林清（Lin Qing）`：178cm · 82/60/88 · 冷白瓷肌 · 垂顺长直发（清冷东方骨架）
- `苏婉（Su Wan）`：176cm · 84/61/89 · 暖象牙肌 · 法式波波（柔和沙漏圆肩）
- `克莱尔（Claire M.）`：180cm · 86/63/91 · 蜜糖小麦 · 摩登大波浪（平衡立体大骨架）
- `何然（He Ran）`：177cm · 83/60/88 · 自然柔白 · 优雅低发髻（先锋东方低髻）

同时提供**不破坏预设库**的轻量级 `Profile` 微调抽屉：支持实时调整 **肤色（4 档预设） / 发型（7 种多切片发型库）/ 发色（4 种发色）**，并在主舞台、定妆照卡片、纸样对照与导出图中实时同步生效。

---

## 三、解耦手型系统（Decoupled Hand Assets）
- 将手型拆出腕关节以 `(0, 0)` 为基准点独立建模（8 套独立手型：`relaxedNatural`、`atelierHip`、`fashionSpread`、`softGrip`、`collarPoise`、`touchHair`、`pocketRelaxed`、`crossedWrap`）；
- 支持 `跟随姿态自动匹配（auto）` 或按 **同步双手（both）/ 仅左腕（left）/ 仅右腕（right）** 单独覆写；
- 手型网格卡片直接复用 `renderStandaloneHandPreviewSvg` 生成预览，保证预览所见即舞台挂载所得。
