# 08 · 时装试衣发型与发色造型库扩展（24 款高定与日常发型 + 一级可视化选发工作台）

## 1. 问题现象与触发条件

- 在「时装试衣 → 模特与手型」面板中（参考线上截图定位），界面默认仅展示 4 位试衣模特卡、3 行规格表与手型搭配；原有发型切换入口深藏在折叠的 `定制档案` 抽屉中，且以纯文字按钮呈现，用户进入试衣间时极易误以为“试衣模特不支持换发型”。
- 此前 `MODEL_HAIR_OPTIONS` 仅开放 7 款基础发型与 4 种发色，底层 `character-engine` 已有的另外 8 款发型未接入，且缺乏专用于时装秀场与高定试衣（如露全颈高盘发、湿发大背头、姬发式公主切、1920s 复古手推波纹、好莱坞偏分大卷等）的关键发型款式。

---

## 2. 专业视角根因诊断（为什么试衣必须能换发型？）

从时装设计与商业试衣搭配角度看，**发型与发色直接决定领型露肤度、肩颈比例平衡与整套 Look 的年代气质**：

1. **领型与颈线遮挡冲突（Collar & Neckline Clearance）**：立领旗袍、双排扣风衣大立领、云肩披帛若强行搭配披肩长直发，会在锁骨至肩颈区域产生发丝与领片的视觉堆叠发闷；唯有切换为「高定芭蕾高盘发」「秀场湿发大背头」「利落高马尾」或「玉簪云鬓盘发」，才能彻底露出颈部曲线与领口工艺细节。
2. **露肩与不对称礼服的视觉重心平衡**：一字肩、单肩斜裁晚礼服需要长发垂落一侧或大波浪丰盈感（如「偏分好莱坞大卷」「摩登大波浪」「丝带半扎长卷」）去中和大面积肩颈留白。
3. **风格与时代感对齐**：海派真丝旗袍/丝绒晚装与「复古手推波纹」、新中式滚边礼服与「姬发式公主切」「玉簪云鬓盘发」、权力宽肩西装与「法式精灵超短」「秀场湿发大背头」存在强烈的造型强绑定关系。
4. **架构边界限制**：扩充试衣专用高定发型不应直接修改只读上游引擎 `character-engine`，而应在 `skeletal-tryon-engine` 侧通过标准 `PartDefinition` 切片协议无缝扩展并合并，确保不破坏角色创作台原有资产。

---

## 3. 核心改动方案与几何/数据结构

1. **新增试衣发型扩充引擎（`src/packages/skeletal-tryon-engine/hairStyles.ts`）**：
   - 在不改动 `character-engine` 的前提下，按同一 `editorial` 双切片（`hairBack` / `hairFront`、`headAttached: true`、锚定 `rig.cx` 与 `rig.headCenterY`）规范新增 **9 款高定与秀场扩展发型（`COUTURE_TRYON_HAIR_PARTS`）**：
     - 盘发/背头：`highChignon`（高定芭蕾高盘发）、`slickWetBack`（秀场湿发大背头）、`braidedCrown`（典雅编发花冠）
     - 短发/锁骨：`vintageWaveBob`（复古手推波纹）、`pixieGamine`（法式精灵超短）、`curtainShoulderShag`（法式八字锁骨卷）
     - 长发/大卷：`himeCutLong`（姬发式公主切）、`sideSweptGlam`（偏分好莱坞大卷）、`halfUpRibbon`（丝带半扎长卷）
   - 合并原有 15 款 `HAIR_PARTS` 与 9 款 `COUTURE_TRYON_HAIR_PARTS` 为 `TRYON_HAIR_PARTS`（共 **24 款**），并按「全部 / 盘发马尾 / 短发锁骨 / 长发大卷 / 编发个性」建立结构化 `TRYON_HAIR_CATALOG`（含每款领型适配提示 `stylingCue`）。
   - 新增独立预览渲染器 `renderTryOnHairPreviewSvg`，基于当前模特的 `hairHex / skinHex / headShapeId` 实时生成带肩颈/锁骨基准线的特写对比卡片（`viewBox="92 14 136 176"`），让短发、波波、齐肩、长发与高盘发差异一目了然。
2. **扩充 8 款高定常用发色预设（`models.ts`）**：
   - 由 4 色扩充至 8 色：墨黑 `#1F1D22`、冷茶黑 `#292228`、深焙咖 `#432B21`、暖栗棕 `#82593B`、蜜糖亚麻 `#A37648`、勃艮第酒红 `#5D262B`、秀场银灰 `#A8A29E`、铂金雾白 `#DDD6CC`，并由 `applyModelProfileOverrides` 动态同步至模特档案。
3. **重塑试衣间「模特与造型」交互与画框余量（`FittingRoomPage.tsx` & `renderer.ts`）**：
   - 将右侧 3 号标签更名为 `模特与造型`，把 **「发型造型 24」** 提升为一级直达板块（8 色圆形色板 + 5 类分组筛选 + 3 列实时 SVG 胸像预览网格），一键切换实时同步主舞台与定妆照，不再埋入折叠抽屉。
   - 同步将 `renderModelProfilePortraitSvg` 顶部视窗 `y` 由 `34` 放宽至 `22`，避免高盘发或发簪在定妆卡顶部裁切；页面容器增加 `overflow-x-hidden` 防止窄屏桌面端右缘裁切。

---

## 4. 涉及文件与影响范围

- `src/packages/skeletal-tryon-engine/types.ts`：导出 `HairStyleCategory` 与全量 24 款 `TryOnHairId` 联合类型。
- `src/packages/skeletal-tryon-engine/hairStyles.ts`（新建）：9 款高定发型切片、`TRYON_HAIR_PARTS`、`TRYON_HAIR_CATALOG` 及 `renderTryOnHairPreviewSvg`。
- `src/packages/skeletal-tryon-engine/models.ts`：`MODEL_HAIR_OPTIONS` 自动映射 24 款发型目录，扩充 8 款发色，并同步 `applyModelProfileOverrides` 文案解析。
- `src/packages/skeletal-tryon-engine/renderer.ts`：`renderTryOnLookSvg` 与 `renderModelProfilePortraitSvg` 统一切换至 `TRYON_HAIR_PARTS` 并留足高盘发顶距。
- `src/packages/skeletal-tryon-engine/index.ts`：统一导出发型目录、分类选项卡、元数据检索与预览函数。
- `src/pages/FittingRoomPage.tsx`：升级「模特与造型」面板一级直达发型与发色造型库。
- `src/packages/character-engine/`：全程**零修改**。

---

## 5. 长期防错铁律

1. **引擎边界不穿透原则**：试衣间专属发型、手型与高定成衣裁片均应在 `skeletal-tryon-engine/` 内按 `PartDefinition` 兼容契约扩展并合并列表（如 `TRYON_HAIR_PARTS = [...HAIR_PARTS, ...COUTURE_TRYON_HAIR_PARTS]`），严禁直接侵入篡改 `character-engine/`。
2. **胸前垂发三层渲染契约（`hairBack → hairChestDrape → headAndFrontHair`）**：凡双股麻花辫、偏分胸前长卷等自然顺肩颈搭落于胸前的发丝，绝不可全部塞入 `hairBack`（否则会被风衣肩袢或过肩斗篷腰斩成“颈侧浮球”），必须通过 `renderTryOnHairChestDrape` 渲染于 `capeletSvg` 之上、下颌面庞与高抬前臂之下，并采用斜织辫节替代孤立圆球。
3. **高定发饰/高盘发顶距留白契约**：所有含高发髻、花冠或发簪的 `hairBack / hairFront` 路径均需以 `cy - 68` 为上限基准，任意胸像/定妆卡裁剪视窗上缘需保证 `y <= cy - 66`，否则切换高盘发会出现头顶裁切。
4. **核心试衣造型维度零深埋原则**：「换发型 / 换发色」属于直接影响领型露肤与风格呈现的一级试衣动作，必须以带视觉对比卡片的一级模块驻留右侧造型面板，严禁折叠进二次弹层或仅放纯文本按钮。
