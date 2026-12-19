# 图转矢量引擎（Photo-to-Vector Engine）三路线评测架构规范

> **定位**：面向本平台新增的独立「图转矢量（Photo to Vector）」能力模块。为了在生产落地前客观对比不同技术路线的真实视觉效果、路径复杂度、可编辑性与适用边界，本架构在同一上传入口下并行落地**三条互不耦合的矢量转换路线**，通过统一策略契约与历史仓储接口实现“先同图横向评测、后续零改动接入云端持久化”。

---

## 一、三条技术路线的底层原理与边界定位

| 维度 | Route A · `trace`<br/>算法精准描摹 | Route B · `aiSemantic`<br/>多模态语义直出 SVG | Route C · `photoToRig`<br/>人像积木参数映射 |
| :--- | :--- | :--- | :--- |
| **核心引擎** | 纯前端 Canvas 像素分析管线（无网络延迟） | 服务端代理多模态视觉大模型（`gemini-4-hydrogen`） | 服务端多模态视觉结构化抽取 + 本地 `character-engine` 积木合成 |
| **底层机制** | 下采样降噪 → K-Means++ 色彩聚类量化 → 连通区域边界追踪（Marching Squares / 边缘环闭合）→ Ramer-Douglas-Peucker 折线抽稀 → 二次贝塞尔曲线平滑 | 视觉编码器解析构图、主体轮廓与配色意图 → 按目标画风指令输出分层、语义命名的干净 `<svg>` 代码 → 双端 Allowlist 净化渲染 | 以 `PARTS_BY_CATEGORY` 动态构造严格 JSON Schema → 模型返回合法部位枚举与 14 通道色值 → 映射为 `FigureCharacter` 并经 `composeFigure` 实时出图 |
| **像素还原度** | **最高**（忠实保留原图构图与色块位置） | **中~高**（艺术化提炼，去噪重组） | **语义相似**（受限于角色积木资产库边界） |
| **路径整洁度** | 中（色块偏多时路径数随色彩数增长） | **高**（少量精准几何路径，可直接进 Figma/Illustrator 编辑） | **极高**（标准分层解剖切片，天然结构化） |
| **二次编辑性** | 仅可修改色块/路径 | 可按 `<g>` 图层修改颜色与形状 | **最强**（一键载入「角色创作台」换装、换姿势、切六大画风） |
| **最佳适用场景** | Logo、平面插画、静物照片精准矢量化 | 头像艺术化重绘、海报扁平插画、图标/徽章提炼 | 真人/二次元人像转可控资产角色，打通后续试衣与动画管线 |

---

## 二、核心设计模式与解耦契约

为确保代码规范性、边界清晰度与未来扩展（例如后续接入 Potrace WASM、新风格模型或切入云端 Firestore 持久化），引擎层采用 **3 个经典设计模式** 严格分层：

### 1. 策略模式（Strategy Pattern）— `VectorConversionStrategy<K>`
三条转换路线实现完全一致的泛型接口，上层 UI 与编排器**不感知**某条路线是在前端 Canvas 计算还是调用服务端多模态 API：

```ts
export interface VectorConversionStrategy<K extends VectorRouteId = VectorRouteId> {
  readonly id: K;
  readonly meta: VectorRouteMeta;
  readonly defaultOptions: VectorRouteOptionsMap[K];
  convert(
    input: VectorConversionInput,
    options: VectorRouteOptionsMap[K],
    signal?: AbortSignal
  ): Promise<VectorConversionResult>;
}
```

- **开闭原则（OCP）**：未来若新增第 4 条路线（如 `potraceMono` 黑白钢笔线稿描摹），只需新增一个 Strategy 文件并向 Registry 注册，无需修改现有路线代码或工作台主控逻辑。

### 2. 注册表与并发编排器（Registry + Batch Orchestrator）— `VectorStrategyRegistry`
- `photoToVectorRegistry` 统一管理所有已注册策略的元数据、默认参数与按 `routeId` 执行。
- `runAllVectorStrategies(input, optionsByRoute, callbacks)` 支持**同图三路并行执行**，并且每条路线独立结算（`onRouteStart` / `onRouteSettled`），单条路线失败或较慢（如网络请求）**绝不阻塞**前端本地 Route A 的即时出图展示。

### 3. 仓储模式（Repository Pattern）— `VectorHistoryRepository`
用户明确当前阶段先聚焦“单入口一次性转换与三路线效果对比”，云端持久化（如 Firebase Firestore）留到方案收敛后再接入。因此历史记录读写全部通过纯异步接口隔离：

```ts
export interface VectorHistoryRepository {
  list(): Promise<VectorHistoryRecord[]>;
  save(record: VectorHistoryRecord): Promise<void>;
  togglePin(id: string): Promise<VectorHistoryRecord | null>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}
```

- **当前实现**：`LocalStorageVectorHistoryRepository`（自动压缩原图缩略图、超配额时按非置顶 LRU 淘汰、保证单次与刷新后均可回溯历史）。
- **未来演进**：只需编写 `FirestoreVectorHistoryRepository` 实现同一接口并在工厂处切换依赖注入，**工作台页面与三路线引擎零代码改动**。

---

## 三、目录结构与模块边界（只读红线）

```text
src/packages/photo-to-vector-engine/
├── types.ts                         # 全量领域类型、策略接口、指标与历史仓储契约
├── svgSanitizer.ts                  # 前后端共享的严格 Allowlist SVG 净化器与路径指标审计
├── strategies/
│   ├── algorithmicTraceStrategy.ts  # Route A：纯前端 K-Means++ 量化 + 边缘追踪 + 贝塞尔平滑
│   ├── aiSemanticSvgStrategy.ts     # Route B：调用 /api/photo-to-vector/semantic-svg + 净化
│   └── photoToRigStrategy.ts        # Route C：调用 /api/photo-to-vector/rig-map + composeFigure 合成
├── registry.ts                      # VectorStrategyRegistry + runAllVectorStrategies 并发编排
├── historyRepository.ts             # VectorHistoryRepository 的 LocalStorage 适配器实现
├── sampleImages.ts                  # 内置无版权矢量栅格化测试样本（零外链，一键开箱评测）
└── index.ts                         # 唯一对外 Barrel 出口

server.ts
├── POST /api/photo-to-vector/semantic-svg   # Route B 服务端多模态代理（gemini-4-hydrogen）
└── POST /api/photo-to-vector/rig-map        # Route C 服务端结构化映射代理（PARTS_BY_CATEGORY 强约束）

src/pages/PhotoToVectorPage.tsx              # 三路线同图对比与原图分割评测工作台
```

### 严格只读边界
1. **绝不修改 `src/packages/character-engine/`**：Route C 仅只读导入 `PARTS_BY_CATEGORY`、`composeFigure`、`resolveSafePoseForEngine` 与 `getFlagshipCharacterForEngine`，零侵入角色内核。
2. **绝不修改 `src/packages/skeletal-tryon-engine/`**：与试衣引擎彻底解耦。
3. **跨模块跳转闭环**：Route C 产出的 `FigureCharacter` 经 `character-creator/storage.ts` 写入阵容并切换 `activeId` 后导航至角色创作台，复用既有状态流。

---

## 四、安全与稳定性铁律

1. **密钥零暴露**：`GEMINI_API_KEY` 仅在 `server.ts` 服务端读取，前端仅请求同源 `/api/photo-to-vector/*`。
2. **输入强校验**：服务端统一校验 `mimeType`（仅允许 `image/png`、`image/jpeg`、`image/webp`）、Base64 合法性与 `6MB` 字节上限。
3. **双端 SVG 净化（XSS 防线）**：Route B 由大模型生成的 SVG 必须先后经过服务端与客户端的 `sanitizeVectorSvg` 白名单清洗：
   - 仅保留安全矢量图形标签（`svg`, `g`, `path`, `circle`, `ellipse`, `rect`, `polygon`, `polyline`, `line`, `defs`, `linearGradient`, `radialGradient`, `stop`, `clipPath`, `title`）；
   - 彻底剥离 `<script>`、`<foreignObject>`、`<iframe>`、`<object>`、`<embed>`、`<image>`、`<use>` 以及所有 `on*` 事件属性和 `javascript:` / `data:` 协议引用；
   - 强制校验并规范化数值型 `viewBox` 与 `xmlns="http://www.w3.org/2000/svg"`。
4. **禁止伪造成功兜底**：若多模态 API 返回超时、配额超限或无法解析出合法 SVG/JSON，必须如实向上层返回明确错误提示，绝不静默伪造假结果干扰用户对三条路线的客观评测。
