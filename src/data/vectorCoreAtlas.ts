export interface LocalizedText {
  zh: string;
  en: string;
}

export type AtlasStageId = 'assets' | 'config' | 'pose' | 'layers' | 'engine';

export interface AtlasPipelineStage {
  id: AtlasStageId;
  stepNumber: string;
  shortTitle: LocalizedText;
  title: LocalizedText;
  userQuestion: LocalizedText;
  coreAnswer: LocalizedText;
  keyTakeaways: LocalizedText[];
  projectModule: string;
}

export const ATLAS_PIPELINE_STAGES: AtlasPipelineStage[] = [
  {
    id: 'assets',
    stepNumber: '01',
    shortTitle: { zh: '素材库与组件', en: 'Asset Library' },
    title: {
      zh: '素材库 = 带元数据的可复用组件资产',
      en: 'Asset Library = Reusable Components with Metadata',
    },
    userQuestion: {
      zh: '素材库说的就是头发、衣服、鞋子、眼镜这些组件吗？',
      en: 'Is the asset library simply components like hair, clothes, shoes, and eyewear?',
    },
    coreAnswer: {
      zh: '对了一大半：发型、服装、鞋靴、眼镜确实是组件素材，但工程上它们绝不是一堆裸 SVG 文件。每个素材必须带元数据（唯一 ID、所属插槽、适用画风、锚点坐标、遮挡切片），否则引擎根本不知道该贴在哪、谁遮谁。',
      en: 'Mostly yes: hair, garments, shoes, and eyewear are reusable components, but in engineering they are never raw SVG files. Every asset carries metadata (unique ID, slot, style tags, anchor points, and layer slices).',
    },
    keyTakeaways: [
      {
        zh: '一件组件往往要拆成“多片图层切片”（例如长发拆为后发 + 前刘海；外套拆为后摆 + 前片 + 左/右袖）。',
        en: 'One component often splits into multiple z-slices (e.g., hair splits into hairBack + hairFront; coats split into back + front + sleeves).',
      },
      {
        zh: '静态组件按画风隔离：二次元眼型与时装插画眼型各自归属对应风格包，不混用。',
        en: 'Components belong to their style pack—anime eyes and editorial eyes never mix across incompatible proportions.',
      },
    ],
    projectModule: 'src/packages/character-data/manifest/ + renderers/*/',
  },
  {
    id: 'config',
    stepNumber: '02',
    shortTitle: { zh: 'JSON 配置与约束', en: 'JSON Config & Rules' },
    title: {
      zh: 'JSON 配置 = 风格规格书 + 组合兼容性约束',
      en: 'JSON Config = Style Specification + Compatibility Constraints',
    },
    userQuestion: {
      zh: 'JSON 配置是不是就是约束？比如只有某些身体或姿势才能穿某些衣服？',
      en: 'Is JSON configuration essentially a constraint layer governing which clothes fit which bodies or poses?',
    },
    coreAnswer: {
      zh: '完全正确！JSON 不只是存配色方案，它的核心职责是做“规则裁判”：声明画风头身比、允许使用的组件白名单、互斥约束与自动降级规则。在真正绘制任何一条贝塞尔曲线前，先由配置层拦截不合理组合。',
      en: 'Exactly. JSON is not just a palette list—it acts as a declarative rule engine defining proportions, allowed components, mutual exclusions, and automatic conflict resolution before any path is rendered.',
    },
    keyTakeaways: [
      {
        zh: '互斥约束示例：穿着有袖风衣时，内搭袖片自动收纳隐藏，避免内袖刺穿外套肩部。',
        en: 'Mutual exclusion: wearing a sleeved coat automatically hides inner-top sleeves so fabric never pokes through.',
      },
      {
        zh: '跨部位约束示例：穿着长款马面裙或旗袍时，步幅自动约束在优雅范围内，防止裙摆撕裂穿模。',
        en: 'Cross-slot rule: long skirts automatically clamp stride width so leg kinematics stay inside the hem.',
      },
    ],
    projectModule: 'src/packages/character-data/styles/ + core/capabilities.ts',
  },
  {
    id: 'pose',
    stepNumber: '03',
    shortTitle: { zh: '身体骨架与姿势', en: 'Body Rig & Poses' },
    title: {
      zh: '身体与姿势不是普通贴纸，而是结构承载层',
      en: 'Body & Poses Are Structural Carriers, Not Static Stickers',
    },
    userQuestion: {
      zh: '身体和姿势在哪里定义？一件画好的衣服素材能套进所有姿势里吗？',
      en: 'Where are bodies and poses defined, and can one drawn garment fit every pose?',
    },
    coreAnswer: {
      zh: '身体与姿势不属于普通配饰素材，而属于“结构层（骨架 / 招牌母版）”。刚性配饰（眼镜、帽子）只绑 1 个头部锚点，所以 100% 通用；但衣服横跨肩、肘、腰、胯多个关节点，无法用一张固定 SVG 硬套所有动作——要么设计师按招牌姿势画专属母版，要么用算法/骨骼驱动变形。',
      en: 'Bodies and poses live in the structural layer (rig or curated pose master templates). Rigid parts (glasses, hats) bind to 1 head anchor and fit every pose; garments span shoulder, elbow, and hip joints, so a single static SVG cannot fit arbitrary poses.',
    },
    keyTakeaways: [
      {
        zh: '刚性组件（眼镜、发饰、耳环）：单锚点平移/微旋，跨姿势零变形。',
        en: 'Rigid components (eyewear, hats): single-anchor transform, 100% pose-independent.',
      },
      {
        zh: '柔性服装（袖管、大衣、长裙）：跨关节形变，在静态生成器中应锁定为“设计师钦定的 3–4 个招牌姿势”。',
        en: 'Soft garments (sleeves, coats, skirts): cross-joint deformation; static character generators lock these to 3–4 curated designer poses.',
      },
    ],
    projectModule: 'core/poseSolver.ts + core/stylePoseLibrary.ts + ink-comic/templates/',
  },
  {
    id: 'layers',
    stepNumber: '04',
    shortTitle: { zh: '图层与遮挡', en: 'Z-Plane & Occlusion' },
    title: {
      zh: '2.5D 图层 Z-Plane 决定前后遮挡与零穿模',
      en: '2.5D Z-Plane Stack Controls Front/Back Occlusion',
    },
    userQuestion: {
      zh: '矢量图图层到底怎么处理的？为什么肩膀和无袖马甲一叠穿就容易像纸娃娃？',
      en: 'How does SVG layering actually work, and why do shoulders under sleeveless vests look like paper dolls?',
    },
    coreAnswer: {
      zh: 'SVG 没有 3D 深度缓冲，完全按“从下往上画”的画家算法决定遮挡。所有部件必须拆进严格排序的 Z-Plane 槽位（后发→后臂→下装→内搭与短袖→外套前片→前臂与长袖→手掌→头部→前发→道具）。此前叉腰穿短袖+无袖比甲出瑕疵，正是因为短袖被错误放进了比甲上层（Layer 48），导致一块绿袖浮在棕色马甲肩带上。',
      en: 'SVG has no 3D depth buffer—it paints strictly bottom-to-top. Every slice must slot into an ordered Z-Plane stack. Previously, short sleeves under a sleeveless vest were routed to Layer 48 (above outerwearFront), making a green sleeve block float over the brown vest strap.',
    },
    keyTakeaways: [
      {
        zh: '物理不变量：短袖止于上臂中段，永远不会跨越腰胯前景，因此叠穿无袖比甲时必须永远留在内搭层（比甲前片之下）。',
        en: 'Physical invariant: short sleeves end mid-bicep and never cross the waist, so under a sleeveless vest they always stay in innerTop (behind outerwearFront).',
      },
      {
        zh: '双遍无缝合并（Two-Pass Fusion）：同色衣身与背侧袖片先统一描外轮廓、再铺实心色块，从根源消灭肩膀拼接黑线。',
        en: 'Two-Pass Fusion: torso and back sleeves stroke together first and fill second, erasing the cut-out shoulder seam line.',
      },
    ],
    projectModule: 'core/layerManager.ts + geometry/garmentFusion.ts',
  },
  {
    id: 'engine',
    stepNumber: '05',
    shortTitle: { zh: '引擎架构范式', en: 'Core + Style Packs' },
    title: {
      zh: '1 个统一核心内核 + N 个独立风格引擎（DiceBear 架构）',
      en: '1 Shared Core Kernel + N Independent Style Packs (DiceBear Model)',
    },
    userQuestion: {
      zh: '矢量库对应的引擎到底是什么？是一个共享大引擎，还是每个风格各自一个独立引擎？',
      en: 'What does a vector engine actually do, and is it one shared engine or separate engines per style?',
    },
    coreAnswer: {
      zh: '既不是“一套模板硬套所有画风”，也不是“每个画风从零重写 6 套底层”。成熟体系（如 DiceBear）采用双层解耦：1 个无 React 依赖的通用核心内核（负责配置校验、图层排序、锚点变换、SVG 规范化导出），挂载 N 个完全独立的风格包（每个风格由专属设计师独立定义头身比、笔触、配色、招牌母版与素材组件）。',
      en: 'Mature systems like DiceBear decouple into two tiers: 1 framework-agnostic Core Kernel (validation, Z-plane sorting, anchors, SVG normalization) hosting N independent Style Packs—each owning its own proportions, stroke craft, palette, curated poses, and components.',
    },
    keyTakeaways: [
      {
        zh: '引擎的本质是一台“矢量编译器”：输入（角色 JSON + 风格配置 + 素材切片）→ 经过约束校验与图层装配 → 输出标准 SVG。',
        en: 'An engine is a deterministic vector compiler: Input (Character DNA + Style Config + Asset Slices) → Rule Validation & Layer Assembly → Clean SVG.',
      },
      {
        zh: '风格之间零耦合：修改「手绘墨线」的整身招牌母版，绝不会破坏「二次元」或「时装插画」的造型比例。',
        en: 'Zero cross-style coupling: updating Hand-Inked master templates never disturbs Anime Cel or Editorial proportions.',
      },
    ],
    projectModule: 'registry/engineRegistry.ts + renderers/{6 style packs}',
  },
];

export type ConceptNodeId =
  | 'assets'
  | 'config'
  | 'pose'
  | 'layers'
  | 'core'
  | 'styles'
  | 'svg';

export interface AtlasConceptNode {
  id: ConceptNodeId;
  label: LocalizedText;
  roleTag: LocalizedText;
  x: number;
  y: number;
  commonMisconception: LocalizedText;
  engineeringReality: LocalizedText;
  codeMapping: string;
  relatedIds: ConceptNodeId[];
}

export const ATLAS_CONCEPT_NODES: AtlasConceptNode[] = [
  {
    id: 'assets',
    label: { zh: '素材组件库', en: 'Asset Components' },
    roleTag: { zh: '视觉原料', en: 'Visual Parts' },
    x: 108,
    y: 78,
    commonMisconception: {
      zh: '以为素材就是一整张画好的衣服或头发贴图，放进任何角色都能直接贴合。',
      en: 'Assuming an asset is a single flat sticker that fits any character or pose directly.',
    },
    engineeringReality: {
      zh: '素材按插槽拆分并附带元数据（ID、适用风格、锚点、多 Z-Plane 切片）。刚性配饰可复用，服装袖片需遵循所属画风的骨架或母版规范。',
      en: 'Assets are slotted with metadata (ID, style tags, anchors, Z-plane slices). Rigid accessories travel freely; garments obey their style rig or pose template.',
    },
    codeMapping: 'character-data/manifest + renderers/*/wardrobe',
    relatedIds: ['config', 'styles', 'layers'],
  },
  {
    id: 'config',
    label: { zh: 'JSON 规则配置', en: 'JSON Config & Rules' },
    roleTag: { zh: '约束裁判', en: 'Rule Contract' },
    x: 340,
    y: 52,
    commonMisconception: {
      zh: '以为 JSON 只用来保存“当前选了哪个发型、什么颜色”的状态数据。',
      en: 'Thinking JSON only stores the current selected hair ID and hex color.',
    },
    engineeringReality: {
      zh: 'JSON 分为两类：角色 DNA（用户选了什么）与风格规格配置（允许哪些组合、互斥规则、头身比、默认招牌姿势）。两者经 Schema 校验后才允许渲染。',
      en: 'JSON has two layers: Character DNA (user selection) and Style Spec (allowed slots, mutual exclusions, head-to-body ratio, curated poses).',
    },
    codeMapping: 'character-data/styles/ + core/capabilities.ts',
    relatedIds: ['assets', 'pose', 'core'],
  },
  {
    id: 'pose',
    label: { zh: '身体与姿势层', en: 'Body & Pose Layer' },
    roleTag: { zh: '结构载体', en: 'Structural Rig' },
    x: 108,
    y: 222,
    commonMisconception: {
      zh: '以为身体和姿势跟眼镜、帽子一样，只是素材库里多出来的一个普通下拉选项。',
      en: 'Treating body & pose as just another ordinary sticker slot like glasses or hats.',
    },
    engineeringReality: {
      zh: '身体与姿势决定了所有锚点（颈、肩、肘、腕、腰、踝）的坐标与手臂前后平面（armFront），是整张图的空间坐标系。',
      en: 'Body and pose compute every anchor coordinate (neck, shoulder, elbow, wrist, hip, ankle) and front/back arm planes—forming the coordinate frame for everything else.',
    },
    codeMapping: 'core/poseSolver.ts + core/stylePoseLibrary.ts',
    relatedIds: ['config', 'layers', 'styles'],
  },
  {
    id: 'styles',
    label: { zh: '独立风格包 ×6', en: 'Independent Style Packs' },
    roleTag: { zh: '画风引擎', en: 'Style Renderers' },
    x: 340,
    y: 162,
    commonMisconception: {
      zh: '担心所有画风共用一套渲染逻辑，导致换个风格像“同一个纸娃娃换贴皮”。',
      en: 'Worrying all styles share one template and look like the same paper doll reskinned.',
    },
    engineeringReality: {
      zh: '像 DiceBear 一样，每个画风都是独立注册的 Style Pack（如手绘墨线用整身母版、二次元用赛璐璐硬阴影、时装插画用 7.8 头身比例），各风格互不干扰。',
      en: 'Just like DiceBear, each style is an isolated Style Pack (Hand-Inked uses full-body masters, Anime uses cel shading, Editorial uses 7.8-head proportions).',
    },
    codeMapping: 'registry/engineRegistry.ts + renderers/*',
    relatedIds: ['assets', 'pose', 'core', 'layers'],
  },
  {
    id: 'layers',
    label: { zh: '2.5D 图层栈', en: '2.5D Layer Stack' },
    roleTag: { zh: '遮挡顺序', en: 'Z-Plane Order' },
    x: 340,
    y: 274,
    commonMisconception: {
      zh: '以为只要把“外套画在衣服上面、头发画在头上面”就能搞定遮挡。',
      en: 'Assuming simple ordering like coat-over-shirt and hair-over-head prevents clipping.',
    },
    engineeringReality: {
      zh: '真实人体前后交错：后发在身体后、前发在脸前；短袖在无袖比甲下、前臂在比甲前；手掌必须永远压在前臂袖口之上，少拆一层就会穿模。',
      en: 'Anatomy interleaves: hairBack sits behind torso while hairFront sits in front; short sleeves stay under sleeveless vests while forearms cross in front; hands always sit above cuffs.',
    },
    codeMapping: 'core/layerManager.ts (24 ordered Z-Planes)',
    relatedIds: ['assets', 'pose', 'styles', 'core'],
  },
  {
    id: 'core',
    label: { zh: '通用核心内核', en: 'Shared Core Kernel' },
    roleTag: { zh: '装配编译器', en: 'Compiler Core' },
    x: 562,
    y: 162,
    commonMisconception: {
      zh: '不确定“引擎”到底干了什么，或者以为它和 React 前端页面绑死在一起。',
      en: 'Unclear what the engine does or assuming it is tightly coupled to React UI components.',
    },
    engineeringReality: {
      zh: '纯粹的 TypeScript 编译器，零 React 依赖。接收 DNA + 风格包，统一调度骨架解算、规则校验、图层收集与规范化，可直接运行在浏览器、Node CLI 或后端。',
      en: 'Pure TypeScript compiler with zero React dependency. Orchestrates rig solving, rule checks, layer collection, and normalization—portable across browser, CLI, or server.',
    },
    codeMapping: 'src/packages/character-engine/core/',
    relatedIds: ['config', 'styles', 'layers', 'svg'],
  },
  {
    id: 'svg',
    label: { zh: '规范化 SVG 产出', en: 'Normalized SVG Output' },
    roleTag: { zh: '最终产物', en: 'Final Artifact' },
    x: 742,
    y: 162,
    commonMisconception: {
      zh: '以为字符串拼完 `<svg>` 就结束了，导出到 Figma/AI 没问题。',
      en: 'Thinking concatenating `<svg>` strings is enough for Figma or Illustrator export.',
    },
    engineeringReality: {
      zh: '输出前必须经过视图框校正、唯一 ID 隔离（防多角色同页剪裁冲突）、非法 NaN 审计与路径清理，确保无限放大清晰且可直接导入专业设计软件。',
      en: 'Every SVG passes viewBox auditing, unique clipPath ID namespacing (preventing multi-character collisions), NaN audits, and path sanitization.',
    },
    codeMapping: 'core/svgNormalizer.ts + core/layerManager.ts',
    relatedIds: ['core'],
  },
];

export interface AtlasConceptEdge {
  from: ConceptNodeId;
  to: ConceptNodeId;
  label: LocalizedText;
}

export const ATLAS_CONCEPT_EDGES: AtlasConceptEdge[] = [
  { from: 'assets', to: 'styles', label: { zh: '归属注册', en: 'Registered in' } },
  { from: 'config', to: 'styles', label: { zh: '规则约束', en: 'Constrains' } },
  { from: 'pose', to: 'styles', label: { zh: '锚点与母版', en: 'Anchors & Masters' } },
  { from: 'styles', to: 'layers', label: { zh: '切分 Z-Plane', en: 'Emits Z-Slices' } },
  { from: 'config', to: 'core', label: { zh: 'Schema 校验', en: 'Validates' } },
  { from: 'styles', to: 'core', label: { zh: '统一调度', en: 'Dispatched by' } },
  { from: 'layers', to: 'core', label: { zh: '有序装配', en: 'Assembled by' } },
  { from: 'core', to: 'svg', label: { zh: '规范导出', en: 'Compiles to' } },
];

export interface ZPlaneLayerItem {
  id: string;
  zIndex: number;
  name: LocalizedText;
  group: 'back' | 'body' | 'garment' | 'front-limb' | 'head';
  role: LocalizedText;
  highlightBug?: boolean;
}

export const Z_PLANE_DEMO_LAYERS: ZPlaneLayerItem[] = [
  {
    id: 'hairBack',
    zIndex: 10,
    name: { zh: '后发层 (hairBack)', en: 'Back Hair (hairBack)' },
    group: 'back',
    role: { zh: '永远垫在颈部、双肩与衣领之后', en: 'Always sits behind neck, shoulders, and collar' },
  },
  {
    id: 'armBack',
    zIndex: 20,
    name: { zh: '背侧手臂 (armBack)', en: 'Back Arm (armBack)' },
    group: 'body',
    role: { zh: '自然垂落或后摆的手臂落在躯干之后', en: 'Relaxed or trailing arms sit behind torso' },
  },
  {
    id: 'innerTop',
    zIndex: 41,
    name: { zh: '内搭衣身 + 短袖 (innerTop)', en: 'Inner Top + Short Sleeves' },
    group: 'garment',
    role: {
      zh: '短袖止于上臂中段，必须锁在无袖比甲之前渲染，杜绝浮在马甲肩带上',
      en: 'Short sleeves stay in innerTop behind sleeveless vests so they never float over vest straps',
    },
    highlightBug: true,
  },
  {
    id: 'outerwearFront',
    zIndex: 42,
    name: { zh: '无袖比甲 / 外套前片 (outerwearFront)', en: 'Vest / Coat Front' },
    group: 'garment',
    role: { zh: '自然包覆锁骨肩线，遮挡内搭领口与短袖肩头', en: 'Wraps collarbone slope cleanly over inner sleeve top' },
  },
  {
    id: 'armFront',
    zIndex: 46,
    name: { zh: '前侧裸臂 / 长袖 (armFront)', en: 'Front Forearm / Long Sleeve' },
    group: 'front-limb',
    role: {
      zh: '叉腰或持物的前臂从短袖口内侧自然伸出，跨越马甲腰部前方',
      en: 'Forearm emerges cleanly from inside the short sleeve cuff and crosses over the waist',
    },
  },
  {
    id: 'handFront',
    zIndex: 52,
    name: { zh: '统一前掌层 (handFront)', en: 'Unified Hand Plane' },
    group: 'front-limb',
    role: { zh: '永远高于袖口与衣摆，杜绝“断手”或被袖管吃掉手指', en: 'Always renders above sleeves & hems—zero clipped hands' },
  },
  {
    id: 'headAndHairFront',
    zIndex: 70,
    name: { zh: '头面 + 五官 + 前刘海 + 眼镜', en: 'Head + Face + Front Hair + Eyewear' },
    group: 'head',
    role: { zh: '头部刚性锚点组，随头倾角整体联动', en: 'Rigid head anchor group transforming cleanly together' },
  },
];

export type CompatGarmentId =
  | 'rigid-eyewear'
  | 'short-sleeve-vest'
  | 'long-sleeve-coat'
  | 'long-skirt';

export type CompatPoseId = 'atEase' | 'handOnHip' | 'hairTouch' | 'stride';

export type CompatVerdictKind =
  | 'direct-anchor'
  | 'z-plane-rule'
  | 'pose-template'
  | 'stride-clamp';

export interface CompatOption {
  id: string;
  label: LocalizedText;
  sublabel: LocalizedText;
}

export const COMPAT_GARMENTS: Array<CompatOption & { id: CompatGarmentId }> = [
  {
    id: 'rigid-eyewear',
    label: { zh: '眼镜 / 帽子', en: 'Eyewear / Hat' },
    sublabel: { zh: '刚性配饰 · 1 个锚点', en: 'Rigid · 1 Anchor' },
  },
  {
    id: 'short-sleeve-vest',
    label: { zh: '短袖 + 无袖比甲', en: 'Short Tee + Vest' },
    sublabel: { zh: '叠穿肩袖 · Z-Plane 敏感', en: 'Layered Shoulder' },
  },
  {
    id: 'long-sleeve-coat',
    label: { zh: '长袖西装 / 风衣', en: 'Long-Sleeve Coat' },
    sublabel: { zh: '跨 3 关节形变件', en: '3-Joint Soft Sleeve' },
  },
  {
    id: 'long-skirt',
    label: { zh: '马面裙 / 长裙', en: 'Long Pleated Skirt' },
    sublabel: { zh: '跨髋膝下摆约束', en: 'Hem Stride Constraint' },
  },
];

export const COMPAT_POSES: Array<CompatOption & { id: CompatPoseId }> = [
  {
    id: 'atEase',
    label: { zh: '自然站姿', en: 'At Ease' },
    sublabel: { zh: '双臂垂落 · 基准姿态', en: 'Neutral Reference' },
  },
  {
    id: 'handOnHip',
    label: { zh: '单手叉腰', en: 'Hand on Hip' },
    sublabel: { zh: '右臂前屈 · 跨腰前平面', en: 'Right Arm Front' },
  },
  {
    id: 'hairTouch',
    label: { zh: '抬手抚发', en: 'Hair Touch' },
    sublabel: { zh: '肩关节大幅上抬', en: 'High Shoulder Lift' },
  },
  {
    id: 'stride',
    label: { zh: '轻快步态', en: 'Brisk Stride' },
    sublabel: { zh: '双腿迈步 · 骨盆微倾', en: 'Wide Leg Stride' },
  },
];

export interface CompatScenarioResult {
  verdictKind: CompatVerdictKind;
  verdictLabel: LocalizedText;
  canReuseSingleStaticSvg: boolean;
  anchorSummary: LocalizedText;
  ruleExplanation: LocalizedText;
  designerAction: LocalizedText;
}

export const COMPAT_MATRIX: Record<CompatGarmentId, Record<CompatPoseId, CompatScenarioResult>> = {
  'rigid-eyewear': {
    atEase: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '直接通用 · 刚性单锚点', en: 'Universal · Single Rigid Anchor' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '绑定 1 个鼻梁/头顶锚点，零形变', en: 'Binds 1 nose/crown anchor, zero deformation' },
      ruleExplanation: {
        zh: '眼镜和帽子属于完全刚性组件，不跨越任何可弯曲关节，只需跟随头部中心点平移和微旋。',
        en: 'Eyewear and hats are completely rigid—they cross no bending joints and simply follow head translation and tilt.',
      },
      designerAction: {
        zh: '设计师只需为该画风画 1 份素材，即可自动适配全部姿势。',
        en: 'Draw once per style pack; works automatically across all poses.',
      },
    },
    handOnHip: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '直接通用 · 刚性单锚点', en: 'Universal · Single Rigid Anchor' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '绑定 1 个头部锚点，手臂动作零影响', en: '1 head anchor, unaffected by arm pose' },
      ruleExplanation: {
        zh: '叉腰只改变肩肘腕坐标，头面坐标系完全稳定，眼镜与帽子直接无损复用。',
        en: 'Hand-on-hip only moves arm joints; the head coordinate frame stays intact.',
      },
      designerAction: {
        zh: '无需为叉腰重画眼镜/帽子素材。',
        en: 'No pose-specific redraw needed.',
      },
    },
    hairTouch: {
      verdictKind: 'z-plane-rule',
      verdictLabel: { zh: '刚性通用 · 校验手掌遮挡层', en: 'Rigid Reuse · Hand Layer Check' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '头部锚点不变，需注意手掌与帽檐 Z-Plane', en: 'Head anchor unchanged; check hand vs brim Z-order' },
      ruleExplanation: {
        zh: '素材几何本身无需变形，但抬手抚发时手掌靠近太阳穴或帽檐，依赖统一图层顺序确保手掌不穿透帽冠。',
        en: 'Geometry stays unchanged, while layer rules ensure the lifted hand rests cleanly relative to hair and hat brim.',
      },
      designerAction: {
        zh: '1 份素材通用，由引擎图层栈统一处理手与发饰前后关系。',
        en: 'Single asset reused; Z-plane stack handles hand/hair ordering.',
      },
    },
    stride: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '直接通用 · 跟随头部微倾', en: 'Universal · Follows Head Tilt' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '读取 headTiltDeg 旋转角自动同步', en: 'Syncs automatically with headTiltDeg' },
      ruleExplanation: {
        zh: '步态行走时头部有轻微倾角与上下重心起伏，刚性配饰直接继承头部 `<g transform>` 矩阵。',
        en: 'Rigid head accessories inherit the head group transform automatically during stride bob and tilt.',
      },
      designerAction: {
        zh: '设计师画 1 份即可，天然支持所有站姿与步态。',
        en: 'One asset covers every standing and walking pose.',
      },
    },
  },
  'short-sleeve-vest': {
    atEase: {
      verdictKind: 'z-plane-rule',
      verdictLabel: { zh: '叠穿受控 · 短袖压于比甲下', en: 'Layered · Short Sleeve Under Vest' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '肩点 + 上臂中段 2 点贴合，比甲肩带覆盖袖顶', en: 'Shoulder + mid-upper-arm fit; vest strap wraps sleeve cap' },
      ruleExplanation: {
        zh: '双臂垂落时，短袖融入内搭衣身层（Layer 41），无袖比甲位于前片层（Layer 42），自然形成真实的肩袖穿出层次。',
        en: 'Short sleeves fuse into innerTop (Layer 41) beneath outerwearFront (Layer 42) so the armhole drapes naturally.',
      },
      designerAction: {
        zh: '比甲肩宽需精准包覆斜肩，内袖肩冠弧帽收敛避免顶出“垫肩”。',
        en: 'Vest strap wraps collarbone slope while inner sleeve cap stays flat.',
      },
    },
    handOnHip: {
      verdictKind: 'z-plane-rule',
      verdictLabel: { zh: '核心修复点 · 禁止短袖升至比甲上层', en: 'Key Fix · Keep Short Sleeve Behind Vest' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '短袖锁在 Layer 41，裸小臂在 Layer 46 跨过腰侧', en: 'Short sleeve locked to Layer 41; bare forearm crosses at Layer 46' },
      ruleExplanation: {
        zh: '这正是你刚截图指出的经典纸娃娃问题：右臂叉腰虽在前平面，但短袖根本没到腰部！必须让短袖留在比甲下方，只让裸小臂从袖口伸出跨过马甲腰部。',
        en: 'This is the exact bug from your screenshot: short sleeves never reach the waist, so they stay behind the vest while only the bare forearm crosses in front.',
      },
      designerAction: {
        zh: '由 `shouldKeepInnerSleeveBehindVest` 规则统一锁死，全画风永不复发。',
        en: 'Enforced across all engines via shouldKeepInnerSleeveBehindVest.',
      },
    },
    hairTouch: {
      verdictKind: 'pose-template',
      verdictLabel: { zh: '高难度抬臂 · 需专属母版或肩褶重算', en: 'High Lift · Needs Pose Master or Re-Solve' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '腋下衣料拉伸 + 比甲袖窿上掀，无法复用垂臂静态图', en: 'Armpit fabric stretches and vest armhole lifts—cannot reuse static arms-down SVG' },
      ruleExplanation: {
        zh: '手臂抬过肩线后，腋下布料角度反转超过 90°，普通静态袖片硬旋转必然错位。必须由设计师针对该招牌姿势画专属母版，或用动态肩袖解算器重绘。',
        en: 'Raising the arm past the shoulder flips underarm geometry >90°; static sleeves cannot simply rotate—they need a pose master or dynamic solver.',
      },
      designerAction: {
        zh: '静态风格包（如手绘墨线）直接采用整身招牌母版，彻底告别接缝。',
        en: 'Static packs like Hand-Inked use curated full-body masters for zero seams.',
      },
    },
    stride: {
      verdictKind: 'z-plane-rule',
      verdictLabel: { zh: '叠穿受控 · 摆臂前后分层', en: 'Layered · Swing-Arm Z-Split' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '后摆臂短袖在衣身内融合，前摆臂小臂跨过比甲', en: 'Back swing fuses behind torso; front forearm clears vest' },
      ruleExplanation: {
        zh: '走路时双臂轻微前后摆动，短袖依然锁在比甲袖窿内部，仅前摆的裸小臂和手掌跨越衣摆前方。',
        en: 'During walking swing, short sleeves remain tucked under the vest armhole while the front forearm clears the hem.',
      },
      designerAction: {
        zh: '保持统一 Z-Plane 约束，无需逐件手工调图层。',
        en: 'Handled automatically by the shared Z-Plane rule.',
      },
    },
  },
  'long-sleeve-coat': {
    atEase: {
      verdictKind: 'pose-template',
      verdictLabel: { zh: '标准适配 · 隐藏内搭袖片', en: 'Standard Fit · Auto-Hide Inner Sleeves' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '肩 → 肘 → 腕 3 节点贯通 + 互斥规则自动隐藏内袖', en: 'Shoulder → Elbow → Wrist path + mutual exclusion hides inner sleeves' },
      ruleExplanation: {
        zh: '长袖外套一穿上，JSON 约束自动关闭内搭袖片渲染，并将背侧外套袖与衣身做双遍无缝合并。',
        en: 'Sleeved outerwear automatically suppresses inner sleeves and fuses back sleeves into the coat torso.',
      },
      designerAction: {
        zh: '在静态母版范式下，按“自然站姿”母版绘制最省力且质感最佳。',
        en: 'In static-master mode, authoring against the standing master yields crispest tailoring.',
      },
    },
    handOnHip: {
      verdictKind: 'pose-template',
      verdictLabel: { zh: '跨关节屈肘 · 必须随姿势重绘袖管', en: 'Bent Elbow · Sleeve Must Redraw Per Pose' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '肘部折角约 85°，单张直袖 SVG 绝对无法直接套用', en: '~85° elbow bend—a static straight sleeve can never fit' },
      ruleExplanation: {
        zh: '手叉腰时袖管在肘部剧烈弯折、袖口横跨在衣摆前方。一张画死的“直袖衣服素材”不可能直接套过来，必须按姿势生成专属弯曲袖形或切换该姿势的整身母版。',
        en: 'A fixed straight-sleeve SVG cannot bend 85° at the elbow and cross the waist; it requires either a pose-specific master template or joint-solved sleeve geometry.',
      },
      designerAction: {
        zh: '这就是“每个风格只做 3–4 个设计师招牌姿势”比硬撑 20 个随机动作美得多的核心原因。',
        en: 'This is why 3–4 curated designer poses beat 20 arbitrary poses in visual quality.',
      },
    },
    hairTouch: {
      verdictKind: 'pose-template',
      verdictLabel: { zh: '大弧度举臂 · 强依赖母版或骨骼蒙皮', en: 'High Raise · Requires Master or Skeletal Rig' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '肩线大幅上扬 + 袖口高于头部，硬拼接最易穿模', en: 'Shoulder rises steeply; naive layering breaks immediately' },
      ruleExplanation: {
        zh: '高举手臂会牵动整片西装肩线与翻领褶皱。若想支持任意舞蹈/写真举臂换装，应交由独立入口的骨骼蒙皮引擎（Spine/Rive），而非硬塞进静态 SVG 拼装器。',
        en: 'High arm raises pull lapels and shoulder pads. Supporting arbitrary dance/fashion poses belongs to a skeletal mesh engine, not a static SVG composer.',
      },
      designerAction: {
        zh: '静态模式保留少量设计师精修姿势；复杂动态交由独立试衣引擎。',
        en: 'Keep curated poses in the static studio; route arbitrary motion to a dedicated skeletal entry.',
      },
    },
    stride: {
      verdictKind: 'pose-template',
      verdictLabel: { zh: '双臂小幅摆动 · 前后分层拼接', en: 'Gentle Swing · Front/Back Split' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: '前摆袖入 Layer 49，后摆袖融入衣身 Layer 42', en: 'Front sleeve at Layer 49; back sleeve fused into Layer 42' },
      ruleExplanation: {
        zh: '步态摆臂幅度适中，后袖并入衣身、前袖独立渲染并抹除肩部拼接黑线，手掌永远处于最高前层。',
        en: 'Moderate walking swing fuses the trailing sleeve and renders the leading sleeve seamlessly with hands on top.',
      },
      designerAction: {
        zh: '可由设计师定制步态母版或使用当前防接缝融合管线。',
        en: 'Supported cleanly via stride master or seamless fusion pipeline.',
      },
    },
  },
  'long-skirt': {
    atEase: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '完美垂坠 · 基准裙摆', en: 'Natural Drape · Reference Hem' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '锁定腰线锚点与自然重力垂坠轮廓', en: 'Locked to waist anchor with vertical gravity drape' },
      ruleExplanation: {
        zh: '自然站姿双腿并拢微错，长裙/马面裙褶皱垂坠自然，与腿部完全无干涉。',
        en: 'Standing legs stay narrow inside the pleated skirt silhouette with zero clipping.',
      },
      designerAction: {
        zh: '基准站姿最适合展示汉服马面裙、百褶裙等精致褶裥细节。',
        en: 'Ideal pose to showcase intricate pleat and embroidery craft.',
      },
    },
    handOnHip: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '直接兼容 · 骨盆微倾跟随', en: 'Compatible · Follows Pelvis Shift' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '腰锚点随 pelvisShiftX 平移，裙摆自然贴合', en: 'Waist anchor tracks pelvisShiftX cleanly' },
      ruleExplanation: {
        zh: '单手叉腰时胯部轻顶，裙腰锚点跟随骨盆微移即可保持自然优雅的重心感。',
        en: 'Pelvis shift gently translates the skirt waist while keeping leg clearance clean.',
      },
      designerAction: {
        zh: '只需确保手掌与手腕层级高于裙腰与衣摆。',
        en: 'Unified hand layer ensures the hip hand always sits cleanly on top.',
      },
    },
    hairTouch: {
      verdictKind: 'direct-anchor',
      verdictLabel: { zh: '直接兼容 · 上下身解耦', en: 'Compatible · Upper/Lower Decoupled' },
      canReuseSingleStaticSvg: true,
      anchorSummary: { zh: '上肢动作不影响裙装几何，可完全复用', en: 'Upper-body motion leaves skirt geometry untouched' },
      ruleExplanation: {
        zh: '只要下肢站姿不变，上身抬手抚发与下装长裙完全解耦，下装素材直接复用。',
        en: 'When leg stance holds steady, upper-body poses reuse lower-body skirt assets seamlessly.',
      },
      designerAction: {
        zh: '上下身正交解耦可大幅减少设计师的重复绘制量。',
        en: 'Decoupling upper and lower body multiplies combinations without extra drawing.',
      },
    },
    stride: {
      verdictKind: 'stride-clamp',
      verdictLabel: { zh: '规则联动 · 自动限制迈步幅度', en: 'Rule-Clamped · Auto Stride Limit' },
      canReuseSingleStaticSvg: false,
      anchorSummary: { zh: 'JSON 兼容规则自动收敛腿部步幅，防止小腿刺破裙摆', en: 'Compatibility rule clamps leg stride width so calves never pierce the hem' },
      ruleExplanation: {
        zh: '若按阔腿裤的大步幅去迈腿，脚踝一定会刺穿窄口旗袍或马面裙摆！配置约束层在检测到长裙时，会自动收窄步幅或切换开衩版型。',
        en: 'A wide trouser stride would pierce a narrow skirt hem. The constraint layer automatically clamps stride or opens the hem slit.',
      },
      designerAction: {
        zh: '这正是“组件兼容性约束”存在的核心价值：让裤装与裙装各自拥有合理的动作边界。',
        en: 'Demonstrates why component-pose compatibility rules are indispensable.',
      },
    },
  },
};

export type ParadigmId = 'static-master' | 'parametric-25d' | 'skeletal-mesh';

export interface AtlasParadigm {
  id: ParadigmId;
  badge: LocalizedText;
  title: LocalizedText;
  representatives: string;
  coreMechanism: LocalizedText;
  strengths: LocalizedText[];
  limits: LocalizedText[];
  metrics: {
    visualCraft: number; // 0-100
    poseFreedom: number; // 0-100
    maintenanceEase: number; // 0-100
  };
  productEntry: LocalizedText;
  verdict: LocalizedText;
}

export const ATLAS_PARADIGMS: AtlasParadigm[] = [
  {
    id: 'static-master',
    badge: { zh: '路线 A · 静态角色首选', en: 'Route A · Best for Static Characters' },
    title: {
      zh: '设计师招牌母版 + 独立组件库',
      en: 'Curated Pose Masters + Style Component Packs',
    },
    representatives: 'DiceBear · Open Peeps · Humaaans · 本项目「手绘墨线」',
    coreMechanism: {
      zh: '每个画风由设计师钦定 3–4 个最具表现力的招牌姿势整身母版；脸型、发型、眼镜、帽子、配色与纹饰在母版锚点上自由换装。无需硬兼容奇怪动作。',
      en: 'Designers craft 3–4 signature full-body pose masters per style pack; faces, hair, eyewear, hats, palettes, and garment details swap cleanly on fixed anchors.',
    },
    strengths: [
      { zh: '100% 保留插画师手绘笔触与自然衣褶，彻底零纸娃娃接缝。', en: '100% hand-drawn illustration fidelity with zero paper-doll seams.' },
      { zh: '不同画风彻底独立（日漫/国风/潮酷各有各的招牌站姿，绝不千篇一律）。', en: 'Every style owns distinct signature poses instead of sharing one stiff posture.' },
      { zh: '规则清晰、维护成本低，极易持续扩充新画风包。', en: 'Predictable contracts and low maintenance when scaling new style packs.' },
    ],
    limits: [
      { zh: '姿势数量限定在设计师钦定的招牌集合内，不支持任意角度拉扯肢体。', en: 'Poses stay within the curated signature set—no arbitrary freeform limb dragging.' },
    ],
    metrics: {
      visualCraft: 98,
      poseFreedom: 45,
      maintenanceEase: 92,
    },
    productEntry: { zh: '入口 1：静态角色创作系统（当前核心定位）', en: 'Entry 1: Static Character System (Current Core)' },
    verdict: {
      zh: '静态矢量角色生成器的终极正道——你的直觉完全正确！',
      en: 'The gold-standard architecture for static vector character creators.',
    },
  },
  {
    id: 'parametric-25d',
    badge: { zh: '路线 B · 多画风折中方案', en: 'Route B · Parametric Hybrid' },
    title: {
      zh: '2.5D 骨架点 + 算法袖管/图层融合',
      en: '2.5D Joint Rig + Procedural Sleeve Fusion',
    },
    representatives: '本项目「时装插画 / 二次元 / 经典清线」多组合混搭层',
    coreMechanism: {
      zh: '由骨架解算器输出肩/肘/腕/腰/踝坐标，再用算法实时生成衣服轮廓、袖管路径，配合 24 层 Z-Plane 与防接缝融合算法拼装成 SVG。',
      en: 'A joint solver computes landmark coordinates, procedural geometry draws sleeves/torsos, and a 24-plane Z-stack with two-pass fusion composites the SVG.',
    },
    strengths: [
      { zh: '同一套服装库可响应多种姿势组合，极少手工重复画图就能产生成千上万搭配。', en: 'Enables thousands of mix-and-match garment × pose combinations with compact code.' },
      { zh: '支持参数化调头身比（如 6.8H–8.2H）与局部微调。', en: 'Supports live parametric sliders such as head-to-body ratio.' },
    ],
    limits: [
      { zh: '跨关节叠穿（如短袖+无袖比甲、高抬臂）极易触碰图层边界，需要大量不变量规则护航。', en: 'Layered outfits and extreme lifts easily hit Z-plane edge cases requiring strict invariants.' },
      { zh: '造型自由度仍弱于真正的手绘母版，难以做到完全不对称的大师级飘逸构图。', en: 'Still less expressive than bespoke full-body hand-drawn illustrations.' },
    ],
    metrics: {
      visualCraft: 78,
      poseFreedom: 72,
      maintenanceEase: 58,
    },
    productEntry: { zh: '入口 1：自由混搭与参数实验室（逐步向路线 A 招牌母版演进）', en: 'Entry 1: Mix-and-Match Layer (Evolving toward Route A Masters)' },
    verdict: {
      zh: '适合过渡期快速验证海量搭配，但不应为了迁就冷门姿势牺牲美术观感。',
      en: 'Great for rapid combinatorial breadth, but should not sacrifice art craft for awkward poses.',
    },
  },
  {
    id: 'skeletal-mesh',
    badge: { zh: '路线 C · 独立产品入口已落地', en: 'Route C · Dedicated Entry Active' },
    title: {
      zh: '锚点裁片积木 + 局部柔体 FFD（虚拟试衣范式）',
      en: 'Anchor Pattern Blocks + Localized Soft FFD (Virtual Try-On)',
    },
    representatives: '本项目「时装试衣间」（skeletal-tryon-engine v2.5）· Spine / Rive 理念融合',
    coreMechanism: {
      zh: '不把一整件静态服装拿去强行骨骼拉伸，而是拆为 4 类参数化纸样积木（硬挺躯干 / 两段 IK 动态袖管 / 跨步自适应下摆 / 刚性五金），仅在下摆与飘带施加微风 FFD 形变并辅以织物光学渐变。',
      en: 'Splits each garment into 4 parametric pattern blocks (Rigid Bodice, 2-Bone IK Sleeves, Adaptive Hem, Rigid Hardware), applying soft wind FFD only to hems and ribbons with optical fabric shaders.',
    },
    strengths: [
      { zh: '1 套裁片配方零畸变驱动 10 组 S 形超模姿势，并支持跨服装自由混搭袖型。', en: 'One pattern recipe drives 10 S-curve runway poses cleanly and supports mix-and-match sleeves.' },
      { zh: '硬挺驳领、盘扣与金属扣具保持建筑级对称，绝不随弯肘扭曲变形。', en: 'Tailored lapels, frogs, and buckles stay crisp without elbow/shoulder distortion.' },
    ],
    limits: [
      { zh: '需独立制版积木引擎与 16 层遮挡拓扑，不与静态角色创作台的成品图库混用。', en: 'Uses a dedicated pattern-block engine and 16-layer Z-stack, isolated from the static portrait library.' },
    ],
    metrics: {
      visualCraft: 93,
      poseFreedom: 96,
      maintenanceEase: 74,
    },
    productEntry: { zh: '独立入口 2：「时装试衣间」（已上线运行）', en: 'Separate Entry 2: Editorial Fitting Room (Live)' },
    verdict: {
      zh: '静态创作（成品母版）与动态试衣（裁片积木）双入口彻底解耦、各司其职。',
      en: 'Cleanly decouples static character creation from parametric virtual try-on without polluting either library.',
    },
  },
];
