# Universal Vector Style Package Specification (v1.0)

> **Status**: Frozen v1.0 Architecture Contract  
> **Scope**: Engine Core (`src/packages/vector-style-core`), Style Packages (`src/packages/style-packages`), and Studio Preview/Validator (`src/pages/VectorCoreLabPage.tsx`)

---

## 1. 架构评估结论：为什么现在必须做？

从软件工程的**单一职责原则（SRP）**与**开闭原则（OCP）**来看，建立一套与业务 UI 和具体画风彻底解耦的 **Schema v1 + Universal Core Engine** 不是锦上添花，而是决定项目能否从“演示原型”迈向“可扩展矢量生态”的分水岭：

1. **职责边界清晰**：
   - 引擎代码里**零硬编码画风逻辑**（不出现 `if (style === 'anime')` 或 `if (garment === 'mingBijia')`）。
   - 新增一套风格、一套行业图标、甚至一套徽章/建筑/宠物生成器，只需交付一份符合 Schema v1 的数据包，**修改引擎代码行数为 0**。
2. **协作成本归零**：
   - **引擎开发者**维护 Schema 契约、校验器、规则求解器、Z-Plane 装配器与安全导出。
   - **风格设计师**专注视觉语言（画布 viewBox、锚点基准、图层前后顺序、变体 SVG、配色槽位、组合约束 `rules.json`）。
   - **素材提供方**交付带唯一 ID、边界框、锚点与授权信息的原始 SVG 片段（由风格设计师按风格基准组装入包）。
3. **规避前期技术债**：
   - 之前 6 套人物画风采用 TypeScript 程序化拼路径实现，已暴露出“新增规则易互相影响、设计师无法独立交付”的耦合痛点。现在先冻结 Schema v1 并跑通纯数据驱动内核，未来所有新风格包直接按标准接入，旧画风也可按需平滑迁移。

### 适用边界说明（诚实的工程边界）

- **纯数据驱动 Style Package 最擅长**：固定画幅/招牌姿势母版的静态矢量人物、头像、徽章、品牌插画、场景拼装（100% 零代码交付、零纸娃娃接缝）。
- **复杂骨骼动画 / 任意姿态衣袖形变**：仍属于独立的骨骼蒙皮与网格形变引擎维度（Spine / Rive 路线），与本静态矢量装配规范明确解耦，不互相污染。

---

## 2. 三方职责矩阵（Separation of Concerns）

| 角色 | 核心职责 | 交付物 | 禁止越界事项 |
| --- | --- | --- | --- |
| **引擎开发者** (`vector-style-core`) | Schema 定义、包校验器、Seed 随机引擎、规则求解器、颜色变量替换、Z-Plane 装配、ID 隔离与 SVG 安全清洗 | 纯 TypeScript 核心包（零 React、零 DOM 依赖） | 严禁在核心引擎中写死任何具体画风、服装 ID 或配色 |
| **风格设计师** (`Style Package`) | 制定画风画布、锚点坐标、图层栈顺序、组件切片、配色槽位、组合互斥规则与示例预览 | 符合 Schema v1 的 `Style Package` 数据包 | 无需编写任何前端或引擎渲染代码 |
| **素材提供方** (`Assets`) | 提供原始矢量图形、唯一 ID、分类标签、尺寸、锚点及版权授权信息 | SVG 原始素材 + `metadata` 清单 | 不必操心最终场景组合与规则逻辑 |

---

## 3. 标准交付目录结构（Logical Style Package Layout）

```text
<style-id>/
├── manifest.json     # 风格包身份、版本、作者、授权、兼容引擎版本
├── style.json        # 画布 viewBox、Z-Plane 图层栈、插槽与锚点、色板与变量令牌
├── metadata.json     # 每个 SVG 素材的 ID、插槽、锚点、尺寸、标签与授权信息
├── rules.json        # 声明式组合约束（互斥隐藏、强制替换、排除列表）
└── assets/           # 纯净 SVG 片段（支持 {{color.*}} 变量令牌与多图层切片）
```

> 在 Web 运行时与测试环境中，上述 5 部分既可以以文件夹/ZIP 形式交付，也可以序列化为单个 `StylePackage` JSON 对象直接被 `validateStylePackage()` 与 `renderStylePackage()` 消费。

---

## 4. Schema v1 核心字段契约

### 4.1 `manifest.json`（包元信息）

- `schemaVersion`: 固定为 `"1.0"`
- `id`: 全局唯一 kebab-case 标识符（如 `neo-chinese-bust`、`bauhaus-emblem`）
- `name`: 多语言名称（`{ zh, en }`）
- `domain`: 领域标识（如 `"portrait"`、`"emblem"`、`"scene"`——证明引擎领域无关）
- `version`: SemVer 版本号（如 `"1.0.0"`）
- `author` / `license`: 创作者与版权协议（如 `"CC-BY-4.0"` / `"MIT"`）
- `engineVersion`: 兼容核心引擎范围（如 `">=1.0.0"`）

### 4.2 `style.json`（画布、图层、插槽与色彩令牌）

- `canvas`: `{ width, height, viewBox, backgroundToken? }`
- `layers`: 有序的 Z-Plane 列表（`{ id, zIndex, label }[]`），引擎严格按 `zIndex` 升序绘制，彻底消除遮挡歧义
- `slots`: 组件插槽定义（`{ id, label, required, anchor: { x, y }, allowNone?, defaultAssetId? }[]`）
- `colorTokens`: 可替换颜色令牌定义（如 `skin`, `primary`, `secondary`, `accent`, `ink`, `bg`）
- `palettes`: 设计师钦定的多套主题色板预设

### 4.3 `metadata.json` & `assets/`（素材与多切片机制）

单个逻辑组件（如长发、外套）往往需要跨越多个前后图层，因此每条素材元数据支持 **`slices`（多图层切片）**：

- `id`: 唯一素材 ID
- `slot`: 归属插槽 ID
- `label`: 多语言展示名
- `anchor`: 素材自身对齐基准点 `{ x, y }`（装配时自动平移至插槽锚点 `slot.anchor - asset.anchor`）
- `slices`: `Array<{ layerId: string; assetKey: string }>` —— 每个切片声明自己落入哪个 Z-Plane 图层及对应的 SVG 片段 key
- `tags` / `license` / `source`: 检索标签与版权溯源

### 4.4 `rules.json`（声明式组合约束）

引擎在渲染前按顺序求值所有规则，彻底杜绝“穿模”或“不合理组合”：

- `id`: 规则唯一 ID
- `description`: 人类可读的约束说明（用于实验室与设计师排错）
- `when`: 触发条件（如 `{ slot: "outerwear", assetIds: ["tang-coat"] }` 或 `{ slot: "headwear", notAssetId: "none" }`）
- `then`: 约束动作：
  - `hideSlots`: 隐藏指定插槽（例：穿有袖长袍时隐藏内搭衣领细节；戴高冠帽时隐藏高发髻）
  - `hideSlices`: 仅隐藏指定插槽的某一图层切片（例：戴贴耳帽时保留后发、隐藏顶髻切片）
  - `forceAsset`: 强制某插槽切换为兼容变体（例：叠穿特定外套时自动切换贴合版内搭）
  - `excludeAssets`: 从随机生成池中排除不兼容组件

---

## 5. 引擎编译管线（Deterministic Render Pipeline）

```text
StylePackage + (seed, slotOverrides, paletteId/colorOverrides)
  │
  ├── 1. Schema Validation      校验 manifest / viewBox / layer / slot / asset / 安全脚本清理
  ├── 2. Seeded Selection       基于 FNV-1a + Mulberry32 确定性挑选各插槽组件与配色
  ├── 3. Declarative Rules      执行 rules.json 约束求解（记录触发日志供调试可视化）
  ├── 4. Token & ID Scoping     替换 {{color.*}} 色彩令牌 + 隔离内部 clipPath/id 命名空间
  ├── 5. Z-Plane Assembly       将所有激活切片按 layer.zIndex 升序装配并应用锚点偏移
  └── 6. Pure SVG Output        输出标准自包含 <svg> 字符串（浏览器 / Node CLI / 服务端通用）
```

---

## 6. 演进路线图

1. **阶段 1（本次落地）**：冻结 Schema v1，实现零 React 依赖的 `src/packages/vector-style-core` 核心引擎（校验 + 规则 + 装配 + 导出），交付 2 套跨领域零代码风格包（人物肖像包 + 包豪斯徽章包），并在「矢量核心」上线在线校验与编译实验室。
2. **阶段 2（后续扩展）**：支持设计师直接上传/粘贴自定义 `Style Package JSON` 实时预览与报错定位。
3. **阶段 3（平滑迁移）**：逐步将现有「手绘墨线」等整身招牌母版画风导出为标准 Schema v1 风格包，最终实现全站画风热插拔。
