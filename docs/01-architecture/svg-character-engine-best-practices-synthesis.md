# SVG 角色生成引擎：Best Practices 与架构综合研究（Best Practices & Architecture Synthesis）

> **文档性质**：核心工程架构白皮书与最佳实践沉淀\
> **目标**：吸收国际顶尖 SVG 头像/角色生成项目（DiceBear、Open Peeps、Humaaans、Anime Character Creator、Sapiens 等）的架构精髓，指导当前项目的底层几何抽象、多画风解耦、模块化素材组织、动态骨骼与跨姿势无缝换装演进，确保后续扩展任意新风格和复杂姿势时系统高度稳定、灵活且易于维护。

---

## 一、 顶尖参考项目的核心方法论提炼

根据前置参考研究，我们将各大经典项目的底层设计理念提炼为以下 5 大核心支柱，并已落地到当前项目的技术栈中：

### 1. 结构与配置分离（DiceBear 模式）
- **核心理念**：引擎内核（Engine Core）、配置 Schema（Configuration Schema）与风格包（Style Modules）必须严格正交解耦。
- **项目实践**：
  - 核心逻辑不硬编码某一种画风的尺寸、色盘或坐标，而是通过统一的 `ArtEngine` 契约注册。
  - 风格包仅提供特定画风的解剖几何（Anatomy）、骨骼求解器（Rig）、服装剪裁模板（Wardrobe）与调色盘。
  - 用户配置（`FigureCharacter`）通过类型安全的 Schema 驱动，支持确定性 Seed 随机生成、配置序列化与反序列化。

### 2. 模块化组件与颗粒度拆分（Open Peeps & Humaaans 模式）
- **核心理念**：角色并非单一平面位图，而是由高内聚、低耦合的几何和路径图层按预定 Z 轴深度有序堆叠而成的“矢量纸娃娃 / 组件矩阵”。
- **项目实践**：
  - 将角色拆分为 19 个独立图层分类（发型、五官、胡须、躯干、内搭、外套、下装、鞋履、配饰、道具等）。
  - 每个部件在不同画风下具备标准化的锚点（如颈部基准点、肩端点、肘关节、手腕点、胯点、膝点、脚踝点），确保任意混搭时各部件坐标无缝对接。

### 3. 参数化与几何解剖驱动（Anime Character Creator 模式）
- **核心理念**：不完全依赖纯静态位图或死板多边形，而是用参数化 SVG 路径（Parametric SVG Paths）与运动学解算器动态生成肢体。
- **项目实践**：
  - 实现了分段解剖肢体求解器（`buildSegmentedLimbPath`），根据肩、肘、腕真实三维/2.5D 坐标动态计算上臂与前臂的外扩、收束与关节转折。
  - 彻底淘汰了“单段二次贝塞尔曲线橡胶管”和“死板垂直肩线”。

### 4. 2.5D Z 轴夹层与无缝轮廓融合（多平面穿模防护）
- **核心理念**：动态姿势（如抱臂、叉腰、撩发、持物）下，手臂与衣袖存在严重的前后遮挡关系（Z-Order Interleaving）。
- **项目实践**：
  - 引入了 **两遍无缝轮廓融合渲染器（Two-Pass Seamless Hull Fusion）** 与独立的前/后袖图层通道（`innerTopFrontSleeves`、`outerwearFrontSleeves`）。
  - 确保即使在复杂的抱臂（`crossedArms`）或持物姿势下，前平面手臂及其外侧衣袖也永远严密包裹、绝不穿模。

### 5. 直观的 Web 编辑器与沉浸式创作体验（Sapiens & Blush 模式）
- **核心理念**：强大的引擎必须搭配精细、直观、响应式的 UI 交互。
- **项目实践**：
  - 提供多级别镜头推镜（全身、半身、上装、头面、下装、鞋履）、直接在画布上点击图层高亮/拾取（Direct SVG Layer Picking）、左右分栏实时双通道取色与一键随机组合。

---

## 二、 核心架构设计：从底层抽象到可扩展多画风引擎

为了支撑后续源源不断的新增画风（如二次元赛璐珞、手绘水墨、扁平几何、潮玩盲盒等），我们将架构划分为以下 5 个绝对清晰的边界层次：

```
┌────────────────────────────────────────────────────────────────────────┐
│ 1. 业务应用与工作台 UI 层 (Pages & UI Workbenches)                      │
│    CharacterCreatorPage, LookbookPage, AtelierPage, 阵容管理, 导出中心   │
├────────────────────────────────────────────────────────────────────────┤
│ 2. 状态与钩子层 (State Management & Custom Hooks)                       │
│    usePortraitStudio, 撤销重做, 随机种子, 实时图层联动与取色           │
├────────────────────────────────────────────────────────────────────────┤
│ 3. 统一多画风抽象引擎网关 (Engine Registry & Composed Gateway)           │
│    composeFigure() 统一分发到对应画风渲染器                              │
├────────────────────────────────────────────────────────────────────────┤
│ 4. 画风引擎实现包 (Art Engine Modules: editorial-fashion, ligne-claire) │
│    ├── rig.ts          (骨骼与姿势运动学: 站姿、抱臂、叉腰、步态等)      │
│    ├── anatomyParts.ts (素体躯干、头部、3/4转面、解剖地标与手部几何)    │
│    ├── wardrobeParts.ts(上衣、外套、下装、鞋履、配饰 SVG 路径与裁切)   │
│    └── composer.ts     (Z-Order 夹层排序、Two-Pass 融合与 SVG 拼装)     │
├────────────────────────────────────────────────────────────────────────┤
│ 5. 几何核心与融合库 (Core Mathematics & Garment Fusion Engine)         │
│    ├── garmentFusion.ts(动态肩袖交界求解、两遍无缝轮廓融合算法)          │
│    ├── handGeometry.ts (手部开腕几何、各画风手势规范)                  │
│    └── color.ts        (双通道配色、色阶生成与墨线深浅管理)            │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 三、 为什么当前的底层设计能够保障“后面扩展风格和姿势极度灵活”？

1. **零硬编码样式（Style Agnostic Core）**：
   - 所有的核心数学计算（如 `computeArmElevation`、`solveDynamicShoulderSide`、`buildSegmentedLimbPath`）都是纯粹的几何与向量计算，不绑定任何特定画风的审美硬编码。新增一种画风只需继承这套几何内核，微调其 `rShoulder`、`rElbow`、`strokeWidth` 即可。
2. **姿势与骨骼数据解耦（Pose-Rig Decoupling）**：
   - 姿势定义（如 `atEase`, `handOnHip`, `crossedArms`, `stride`, `presentProp`）在骨骼层（`rig.ts`）统一规范关节坐标，所有服装部件只需接收 `rig` 对象即可根据解剖锚点自适应变形，不需要为每套衣服重新手绘每个姿势。
3. **服装与身体无缝熔合（Garment Fusion Pipeline）**：
   - 解决了传统纸娃娃“衣服扣在身体外面像贴纸”的僵硬感。我们通过 `renderTwoPassFusedGarment` 自动把背侧袖片和前片衣身在几何上无缝融合，外部保留等宽均一的精美墨线，内部自动擦除交叉黑线。

---

## 四、 后续扩展新风格与新姿势的标准作业程序（SOP）

当未来需要接入新画风（例如 `chibi-blindbox` 潮玩盲盒风）或新增高级写真姿势时，开发团队只需遵循以下 4 步：

1. **定义画风常量与类型**：
   - 在 `types.ts` 的 `ArtEngineId` 中注册新画风 ID。
2. **实现画风引擎目录**：
   - 在 `src/features/character-creator/engine/engines/<new-engine>/` 下创建 `Rig`, `Anatomy`, `Wardrobe`, `Composer`。
3. **复用核心几何与融合管道**：
   - 直接调用 `garmentFusion.ts` 中的动态肩袖求解器与两遍融合渲染器，确保不会倒退回“方肩”或“穿模”老路。
4. **注册至引擎网关**：
   - 在 `registry.ts` 中注册，UI 侧将自动获得全套图层控制、画廊、缩略图和导出支持。

---
*本架构白皮书由工程团队基于 DiceBear、Open Peeps、Humaaans 与 Anime Character Creator 的顶尖经验沉淀，作为本项目持续演进的最高技术准则。*
