import type { LocalizedText } from '../types/i18n';
import type { AppPageId } from '../types/portrait';

export type CreationModeStatus = 'active' | 'extensible';

export interface CreationModeSpec {
  id: string;
  pageId?: AppPageId;
  status: CreationModeStatus;
  code: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  paradigm: LocalizedText;
  mentalModel: LocalizedText;
  interactionSummary: LocalizedText;
  outputSpec: LocalizedText;
  ctaLabel?: LocalizedText;
}

/**
 * Pluggable SVG Creation Modes Registry.
 * Decouples the platform from any single creation paradigm (e.g. Seed switching)
 * so distinct SVG authoring workflows share the same Vector Core, Normalizer, and Exporter.
 */
export const CREATION_MODES: CreationModeSpec[] = [
  {
    id: 'character-creator',
    pageId: 'character-creator',
    status: 'active',
    code: 'MODE 01',
    title: {
      en: 'Character Creator',
      zh: '角色创作台',
    },
    subtitle: {
      en: 'Direct Canvas Layer Picking · Translucent Contour Highlight',
      zh: '点击画布图层直接高亮换装 · 新建 / 随机 / 完成专注流',
    },
    paradigm: {
      en: 'Direct SVG Layer-Manipulation Paradigm',
      zh: '直选 SVG 图层装配范式',
    },
    mentalModel: {
      en: 'Completely decoupled from Style Library seeds: hover and click any layer directly on the standing character to link the Layer Stack and swap visual thumbnails & dual-channel colors.',
      zh: '完全独立于风格库与种子抽卡：直接在全身角色画布上悬停高亮、点击任意图层联动左侧图层栈并展开右侧可替换单品与双通道配色。',
    },
    interactionSummary: {
      en: 'Canvas-to-layer bidirectional highlight, multi-slice Z-plane layering, vertical zoom rail, clipPath eye gaze, and NEW / RANDOM / DONE focused showcase mode.',
      zh: '画布与图层栈双向高亮联动、多切片前后遮挡、竖向推镜导轨、眼神跟随以及纯净成品展示导出模式。',
    },
    outputSpec: {
      en: 'Normalized 320×680 full-body SVG, 3x PNG & standalone Cast storage',
      zh: '规范化 320×680 全身 SVG、高清 PNG 与独立角色阵容存档',
    },
    ctaLabel: {
      en: 'Open Character Creator',
      zh: '进入角色创作台',
    },
  },
  {
    id: 'style-atelier',
    pageId: 'atelier',
    status: 'active',
    code: 'MODE 02',
    title: {
      en: 'Style Customizer',
      zh: '多风格定制',
    },
    subtitle: {
      en: '9 Multi-Engine Style Packs · Seed & Parameter Derivation',
      zh: '9 套多引擎风格体系 · 种子抽卡与固定角色变体',
    },
    paradigm: {
      en: 'Style Library + Deterministic Seed Paradigm',
      zh: '多风格库 + 确定性种子衍生范式',
    },
    mentalModel: {
      en: 'Choose a visual style pack (in-house or plugin), roll a character seed, then pin traits and export AI Constraint Dossiers.',
      zh: '先选定流派风格（自研或开源插件），再按种子抽角色并锁定局部参数，输出多风格头像/立绘与 AI 约束档案。',
    },
    interactionSummary: {
      en: '3-layer workflow (Style -> Character Seed -> Parameter Pins), capability-driven controls across 9 styles, and AI Consistency Handoff.',
      zh: '三层清晰边界（选风格 → 随机角色 → 固定角色调参），9 套风格按能力自适应 UI，衔接 AI 视觉约束档案。',
    },
    outputSpec: {
      en: 'Multi-engine SVG / PNG + AI Constraint Brief & DNA JSON',
      zh: '多引擎 SVG / PNG + AI 角色一致性约束文档与 DNA JSON',
    },
    ctaLabel: {
      en: 'Open Style Customizer',
      zh: '进入多风格定制',
    },
  },
  {
    id: 'skeletal-tryon',
    pageId: 'fitting-room',
    status: 'active',
    code: 'MODE 03',
    title: {
      en: 'Editorial Fitting Room',
      zh: '高定试衣间（裁片积木引擎）',
    },
    subtitle: {
      en: '4 Anchor Pattern Blocks × Localized Hem FFD × 10 S-Curve Poses',
      zh: '4 类锚点裁片积木 × 局部柔体微风 FFD × 10 组超模姿势',
    },
    paradigm: {
      en: 'Parametric Pattern-Block Stitching Paradigm',
      zh: '参数化裁片积木实时缝合范式',
    },
    mentalModel: {
      en: 'Garments are no longer drawn as one rigid sticker: each couture piece splits into 4 anchor-bound pattern blocks (Bodice, IK Sleeves, Adaptive Hem, Rigid Hardware) stitched live on 7.8H Editorial models.',
      zh: '服装不再是画死的一张静态贴图，而是按制版逻辑拆为「躯干 / IK 动态袖管 / 自适应下摆 / 刚性五金」4 类参数化纸样，在 7.8H 时装模特上沿骨骼锚点现场缝合。',
    },
    interactionSummary: {
      en: '10 natural S-curve poses, 18 couture collections across 54 colorways, mix-and-match sleeve blocks, optical fabric shaders (matte silk/Canton silk/velvet/tweed/brocade), and anchor/exploded inspectors.',
      zh: '支持 10 组 S 形超模姿势平滑插值、18 套高定成衣 × 54 配色、6 种袖型自由混搭、织物光影着色及骨架/拆解双检视。',
    },
    outputSpec: {
      en: '320×680 Couture Look SVG, 3x PNG & Flat Pattern Sheet preview',
      zh: '320×680 高定画报 SVG、超清 PNG 与无假人 4 片纸样平铺对照图',
    },
    ctaLabel: {
      en: 'Open Fitting Room',
      zh: '进入时装试衣',
    },
  },
  {
    id: 'photo-to-vector',
    pageId: 'photo-to-vector',
    status: 'active',
    code: 'MODE 04',
    title: {
      en: 'Photo to Vector Studio',
      zh: '图转矢量（三路线评测）',
    },
    subtitle: {
      en: 'Algorithmic Trace × Multimodal Semantic SVG × Photo-to-Rig',
      zh: '算法描摹 × 多模态语义直出 × 人像积木映射同图对比',
    },
    paradigm: {
      en: 'Strategy-Isolated 3-Route Vectorization',
      zh: '策略解耦 · 三路线并行评测范式',
    },
    mentalModel: {
      en: 'Upload one image to benchmark all 3 vectorization routes side by side—pixel-faithful Bezier tracing, art-directed semantic SVG, and editable Character Rig mapping.',
      zh: '同一张图片一键并行跑通三条矢量路线：本地贝塞尔描摹、多模态语义重绘与积木参数映射，直观对比画质、路径体积与二次编辑能力。',
    },
    interactionSummary: {
      en: 'Before/After split slider, dual-end allowlist SVG sanitizer, one-click Character Creator handoff, and swappable local history repository.',
      zh: '支持原图/矢量滑块对比、双端安全 SVG 净化、人像一键载入角色创作台精修以及可替换历史仓储回溯。',
    },
    outputSpec: {
      en: 'Sanitized SVG, 3x PNG, SVG Source & Live Character Rig',
      zh: '安全净化 SVG、超清 PNG、源码检视与可编辑角色资产',
    },
    ctaLabel: {
      en: 'Open Photo to Vector',
      zh: '进入图转矢量',
    },
  },
];
