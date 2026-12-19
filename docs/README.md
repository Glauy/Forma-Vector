# Docs 知识沉淀与复盘索引

> 本目录用于将多轮复杂重构中的**长期架构契约、专业设计边界、以及关键 Bug 的“现象 → 根因 → 解法 → 铁律”**结构化沉淀下来，避免多轮迭代后“改了什么全靠翻代码记忆”，确保后续回溯、新人接手或继续扩展新成衣/新姿势时一眼查清。

---

## 一、目录结构与职责分工

| 子目录 | 定位 | 适用场景 | 生命周期 |
| :--- | :--- | :--- | :--- |
| `01-architecture/` | **系统架构与技术契约** | 引擎边界、渲染栈顺序、风格包 Schema、跨模块只读约束 | 长期稳定，随大版本演进同步修订 |
| `02-design-specs/` | **专业领域与交互规范** | 时装试衣 UX/UI 结构、Model Profile 选角档案、新中式高定 vs 东方高定品类边界 | 长期参考，新增成衣/UI 模块前必读 |
| `03-changelogs-and-postmortems/` | **关键调整复盘与避坑档案** | 针对具体疑难画面问题（如叉腰畸变、薄纱露腿、贴片感等）的逐轮诊断与根治记录 | 按专题持续追加（`NN-topic.md`） |

---

## 二、全量文档导航

### 01 · 核心架构与技术规范（`01-architecture/`）
1. [`character-creator-multi-engine-architecture.md`](./01-architecture/character-creator-multi-engine-architecture.md) — 多画风矢量角色系统总架构
2. [`character-anatomy-and-rigging-upgrade.md`](./01-architecture/character-anatomy-and-rigging-upgrade.md) — 角色创作引擎人体骨骼、手部与层序升级架构
3. [`svg-character-engine-best-practices-synthesis.md`](./01-architecture/svg-character-engine-best-practices-synthesis.md) — SVG 矢量人物引擎通用最佳实践沉淀
4. [`VECTOR_STYLE_PACKAGE_SPEC_V1.md`](./01-architecture/VECTOR_STYLE_PACKAGE_SPEC_V1.md) — 无 React 纯 JSON + SVG 风格包 V1 规范
5. [`SKELETAL_TRYON_ARCHITECTURE.md`](./01-architecture/SKELETAL_TRYON_ARCHITECTURE.md) — 时装插画高定试衣引擎总架构（4 类裁片积木 × 局部微风 FFD × 面料光学着色）
6. [`PHOTO_TO_VECTOR_ENGINE_ARCHITECTURE.md`](./01-architecture/PHOTO_TO_VECTOR_ENGINE_ARCHITECTURE.md) — **图转矢量引擎（Photo-to-Vector）三路线评测架构**：算法描摹 / 多模态语义直出 / 人像积木参数映射的 Strategy + Registry + Repository 解耦设计与双端 SVG 安全净化契约

### 02 · 专业设计与领域边界（`02-design-specs/`）
1. [`fitting-room-ux-ui-and-model-profile.md`](./02-design-specs/fitting-room-ux-ui-and-model-profile.md) — 时装试衣编辑室 UX/UI 锁屏布局、景别缩放、模特档案卡（Model Profile）与解耦手型系统规范
2. [`new-chinese-couture-vs-oriental-haute.md`](./02-design-specs/new-chinese-couture-vs-oriental-haute.md) — **新中式高定（`neoChinese`）vs 东方礼制高定（`oriental`）** 清晰边界、18 套成衣品控与面料色彩避坑指南

### 03 · 关键调整复盘与避坑笔记（`03-changelogs-and-postmortems/`）
1. [`01-poses-hands-hip-and-collar-anatomy.md`](./03-changelogs-and-postmortems/01-poses-hands-hip-and-collar-anatomy.md) — **叉腰与扶领姿态解剖重构**：修正手臂总长、肘部摆幅、扶领前臂角度与 `10.6px` 开放腕口无缝手型挂载
2. [`02-sheer-pelvis-knee-and-split-hem.md`](./03-changelogs-and-postmortems/02-sheer-pelvis-knee-and-split-hem.md) — **薄纱透视下肢与裤裙衔接重构**：消除透视薄纱下的矩形胯框、补全解剖级膝盖骨转折与无三角框高定西裤裆线
3. [`03-garment-draping-and-anti-cutout-fix.md`](./03-changelogs-and-postmortems/03-garment-draping-and-anti-cutout-fix.md) — **消除成衣“贴片/剪贴画感”深度重构**：解决肩线倒挂露肉、无袖梯形盖板、立领缺后壁、缺皮肤接触柔影与躯干柱面立体明暗缺失
4. [`04-character-creator-ux-ui-overhaul.md`](./03-changelogs-and-postmortems/04-character-creator-ux-ui-overhaul.md) — **角色创作台 UX/UI 信息架构深度重构**：彻底消除悬停自动隐藏覆盖顶栏与半透明浮层抽屉遮挡，统一六画风基础原型弹层与对接式三栏工作台
5. [`05-tryon-axilla-sleeve-coupling-and-trouser-gradient-fix.md`](./03-changelogs-and-postmortems/05-tryon-axilla-sleeve-coupling-and-trouser-gradient-fix.md) — **试衣抬臂腋下翼状穿模、独立袖头贴片与裤裙黑条渐变断层深度根治**：建立肩袖/袖窿单一真相源（SSOT）、素体锁死胸廓边界、不透明整袖遮挡与装袖 Z 序分层、抬臂腋下立体插角，以及面料着色器统一 `userSpaceOnUse` 坐标系重构
6. [`06-pose-croquis-glyph-and-catwalk-foot-fix.md`](./03-changelogs-and-postmortems/06-pose-croquis-glyph-and-catwalk-foot-fix.md) — **姿态实时人台图示体系与左脚外展镜像契约**：新增与成衣/模特解耦的骨架驱动人台图示引擎 `renderPoseGlyphSvg`（零静态死图、新增姿势自动出图），同步修复「巴黎一线猫步」左鞋内扣撞踝与窄视口面板裁切
7. [`07-photo-to-vector-ux-ui-overhaul.md`](./03-changelogs-and-postmortems/07-photo-to-vector-ux-ui-overhaul.md) — **图转矢量工作台 UX/UI 与信息架构深度重构**：修复窄屏顶栏横向裁切、建立「零干扰引导上传 → 锁屏两栏对比舞台」渐进式披露流、主 CTA 永驻顶部指挥栏、参数单路按需折叠与历史记录左栏一体化切换
8. [`08-tryon-hairstyle-studio-and-catalog.md`](./03-changelogs-and-postmortems/08-tryon-hairstyle-studio-and-catalog.md) — **时装试衣 24 款发型与发色造型库扩展**：不改动底层角色引擎、于试衣引擎扩展 9 款高定秀场/新中式发型与 8 款发色预设，在「模特与造型」一级面板提供带实时胸像预览的分类选发工作台

---

## 三、后续新增文档命名与编写约定

每次完成一轮关键修复或重大特性调整，在 `03-changelogs-and-postmortems/` 下按顺序新建 `<两位序号>-<英文短slug>.md`（例如 `04-waist-belt-rotation-fix.md`），固定包含以下 **5 节**：
1. **问题现象与触发条件**（附关键复现姿态/服装/截图定位）
2. **专业视角根因诊断**（解剖/制版/光学 SVG 层序到底错在哪里）
3. **核心改动方案与数据/几何参数**（前后数值与几何公式对照）
4. **涉及文件与影响范围**（全量验证覆盖范围与自检脚本结论）
5. **长期防错铁律**（写入备忘，防止后续重构把修好的问题改回去）
