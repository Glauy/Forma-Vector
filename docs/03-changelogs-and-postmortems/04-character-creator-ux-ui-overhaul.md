# 04 · 角色创作台 UX/UI 信息架构深度重构（消除悬停遮挡顶栏与浮层挤压）

> **关联轮次**：角色创作台界面架构重设计 · **核心原则**：零悬停隐藏陷阱、零跨区浮层遮挡、三层确定性信息架构、1280px+ 零裁切布局。

---

## 1. 问题现象与触发条件

在 `1280px–1440px` 桌面端打开「角色创作台（Character Creator）」时（对应用户截图反馈），界面出现严重的视觉遮挡、元素截断与操作跳变：

1. **悬停自动隐藏顶栏（Hover Auto-Hide Fixed Overlay）遮挡工作区**：
   - 默认开启 `headerAutoHide = true`，顶栏常态折叠为 40px 触发条；鼠标移至上方时，双行 `StudioTopBar` 以 `fixed top-0 inset-x-0 z-40` 向下滑出覆盖在画布与左右边栏顶部。
   - **直接后果**：左侧 `# li-xwpfy8` Seed 栏与面板标题被顶部覆盖栏腰斩截断；右侧「外衣」抽屉的 `卸下 / 锁定 / 随机本层` 顶部区域受压移位；鼠标微移即触发顶栏频繁显隐闪烁，且原生 `title` 提示浮框直接遮盖第二行 `基础模型` 按钮。
2. **默认 `floating` 悬浮抽屉模式引发多层碰撞与卡片裁切**：
   - 左侧（`w-[252px]`）与右侧（`w-[336px]..360px]`）半透明面板以 `position: absolute` 压在 `CharacterStage` 之上，强迫舞台顶部控制条通过脆弱公式 `calc(100%-636px)` 手工避让，导致小屏/中屏下按钮折行或互相挤压。
   - 右侧部件网格在 `336px` 浮层抽屉内仍使用 `sm:grid-cols-3` 或过宽内边距，配合顶栏横向溢出，致使最右侧卡片及顶栏右侧按钮被屏幕边缘截断。
3. **信息架构过载（9 个相互竞争的 UI 孤岛）**：
   - Row 1 塞入 11 组控件（返回、角色名、阵容、6 套画风、浮层/三栏切换、Undo/Redo、导出 SVG、高清 PNG、EN、帮助、自动隐藏）；Row 2 在非地域画风下直接平铺 5 张带头像的「基础模型」按钮 + 4 个风格芯片 + 超长文案随机按钮，造成明显横向溢出。
   - 舞台内部同时悬浮顶部控制胶囊、悬停检查胶囊、底部景别切换胶囊与底部主操作胶囊，人物头部与脚踝附近长期存在浮层压迫感。

---

## 2. 专业视角根因诊断

| 问题维度 | 旧实现缺陷 | UX/UI 专业根因 |
| :--- | :--- | :--- |
| **视口空间所有权** | `ImmersiveStudioLayout` 使用 `fixed` 覆盖层 + `floating` 绝对定位抽屉 | 工具型工作台（Creative Workstation）的导航与参数面板必须通过文档流弹性栅格分配确定性宽高，用 `fixed`/半透明悬浮遮盖编辑区会破坏空间记忆与边界感知 |
| **交互可发现性** | 顶栏依赖边缘悬停激活；图层行 `卸下/锁定` 使用 `opacity-0` 仅悬停可见 | 违反「状态与高价值操作可见性」原则；关键工具栏应常驻对齐，选中行动作应保持清晰可辨 |
| **Row 2 模式分裂** | 时装插画把基础原型收进弹出菜单，而清线/墨线/漫志等画风将 5 张带头像卡片直接摊在 Row 2 | 两种模式宽度差异巨大，导致 Row 2 在 `1280px` 必然横向溢出并挤压出滚动/裁切 |
| **舞台视觉净空** | 顶栏、悬停提示、镜位栏、主动作栏全部作为玻璃态浮岛压在 SVG 画布内 | 人物造型工作台的核心焦点是完整人体轮廓与地面鞋履；所有辅助控制应归位到画布上下边界条带，让出 100% 纯净画布 |

---

## 3. 核心改动方案与结构对照

### 3.1 彻底废除悬停遮挡顶栏与半透明浮层抽屉
- **`ImmersiveStudioLayout.tsx`**：移除 `autoHideHeader`、`collapsedHeaderBar`、`hoverOpen` 定时器及 `fixed inset-x-0` 覆盖层，回归纯净文档流锁屏容器（`header shrink-0` + `subBanner shrink-0` + `main flex-1 min-h-0`）。
- **`useCharacterStudioState.ts`**：移除 `headerAutoHide` / `headerLockedOpen` 状态；将旧版 `'floating' | 'classic'` 重构为 **`'studio' | 'canvas'`**（默认严格对接三栏 `'studio'`，并自动迁移旧 localStorage 缓存），支持自由切换「三栏工作台」与无边栏「专注画布」，点击画布任意人体部位时自动切回/展开右侧检查器。

### 3.2 重建「三层清晰信息架构」
1. **第一层 · 紧凑单行主工作栏（`StudioTopBar` Row 1）**：
   - 左侧：`← 返回` · 限宽角色名输入框 · `阵容 N`
   - 中央：6 套画风体系分段切换器（带各画风特征色标点）
   - 右侧：`Undo / Redo` · `三栏 | 专注` 视图切换 · `SVG` / `PNG` 导出 · `EN/中` · `?` 说明开关
   - 整体在 `1280px` 视口下单行从容排布（约 `1040px`），彻底告别右侧按钮截断。
2. **第二层 · 统一上下文与原型选择带（`StudioTopBar` Row 2）**：
   - 将所有 6 套画风的「基础原型（Base Models）」统一收拢至左侧 `基础原型 ▾` 双栏画廊弹层（点击后宽敞展示完整半身/全身预览、角色定位与风格标签），彻底消除 Row 2 横向溢出与 `title` 浮窗挡字问题。
   - 右侧紧接地域分组（仅支持的画风显示）、当前画风限定风格主题条及精简 `按主题随机` 按钮。
3. **第三层 · 严格对接三栏工作台（`CharacterCreatorWorkspace`）**：
   - **左栏（`LayerStackSidebar`，`236px–252px`）**：对接边框容器，移除玻璃态透明背景；为 19 个解剖图层对齐色标/空态点阵，并让当前选中行始终可见 `卸下 / 锁定` 操作图标；支持 `PanelLeftClose` 独立收起。
   - **中央舞台（`CharacterStage`，`flex-1 min-w-0`）**：
     - 顶部整合为一条 `40px` Docked 实用条（比例尺 / 眼神 / 透明底 / 肤色与头身弹层），并在右侧预留固定**悬停部位读数槽**（鼠标悬停头发/外衣时不再于角色头顶弹出挡脸浮条）；当左右边栏收起时显示对应展开入口。
     - 中间 SVG 画布 100% 无任何浮层遮挡。
     - 底部将「景别缩放条（全身/半身/上装/头面/下装/鞋履）」与「重置素体 / 随机造型 / 完成展示」统一并入单一底部栏，不再叠放两层悬浮胶囊。
   - **右栏（`PartCustomizerDrawer` + `PartThumbnailGrid` + `PoseStudioPanel`，`344px–404px`）**：
     - 头部严格拆分为两行：第一行专注「图层名 · 当前部件 + 收起按钮」，第二行固定放置「锁定本层 / 卸下 / 随机本层」，任何长名称均不再挤压按钮。
     - 缩略图网格改为 `grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3`，在 `344px` 呈现宽敞 2 列、在 `404px`（`xl:`）呈现均衡 3 列，彻底消除卡片右侧裁切。

---

## 4. 涉及文件与影响范围

- `src/app/layouts/ImmersiveStudioLayout.tsx`：重构为纯文档流锁屏工作室壳层。
- `src/features/character-creator/hooks/useCharacterStudioState.ts`：清理 `headerAutoHide` / `floating` 状态，升级 `'studio' | 'canvas'` 视图与局部缓存迁移。
- `src/features/character-creator/components/StudioTopBar.tsx`：精简双行结构，统一 6 画风「基础原型」画廊弹层。
- `src/features/character-creator/CharacterCreatorWorkspace.tsx`：落地对接三栏 / 专注画布编排与独立收起恢复链路。
- `src/features/character-creator/components/LayerStackSidebar.tsx`：对齐色点、常驻选中行交互图标与可折叠边栏头。
- `src/features/character-creator/components/CharacterStage.tsx`：移除画布内悬浮胶囊堆叠，改为上下对接条 + 固定顶部悬停检查槽。
- `src/features/character-creator/components/PartCustomizerDrawer.tsx`、`PartThumbnailGrid.tsx`、`PoseStudioPanel.tsx`、`ChannelColorBar.tsx`：双行分离式检查器头部与自适应 2/3 列卡片网格。

---

## 5. 长期防错铁律

1. **禁止使用 `fixed` 悬停滑出顶栏覆盖编辑区**：专业设计工作台的顶栏与控制条必须位于标准文档流（`shrink-0`），不得压盖两侧边栏或造成鼠标边界闪烁。
2. **禁止默认用 `position: absolute` 半透明抽屉压在主画布上**：默认始终使用数学划分的对接多栏栅格（`min-w-0` + `flex-1`），如需纯净全屏视图，应干净地收起侧栏进入「专注模式」而非悬浮遮盖。
3. **禁止在工具条中平铺宽卡片列表**：多图基础模型或预设画廊应统一使用稳定触发器 + 空间充裕的 Popover，确保 `1280px` 下单行永不溢出裁切。
4. **右栏检查器头部与网格列数必须绑定实际栏宽断点**：`344px` (`lg:`) 下最多 2 列，`404px` (`xl:`) 下开放 3 列；图层名称与操作按钮行错层或预留 `min-w-0 truncate` 防止挤压。
