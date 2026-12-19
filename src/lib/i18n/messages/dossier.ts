import type { DossierMessages, Locale } from '../../../types/i18n';

export const dossierMessages: Record<Locale, DossierMessages> = {
  en: {
    tipTitle: 'AI Visual Reference & Identity Constraints',
    tipDescription:
      'Toggle which character traits are Identity-Locked versus Adaptable to produce clean visual sheets, structured prompts, and re-importable JSON snapshots.',
    eyebrowPrefix: 'Character Constraint Dossier',
    backToAtelier: 'Back to Customizer',
    exportSvg: 'Export SVG',
    exportPng: 'Export PNG (2×)',
    renderingPng: 'Rendering...',
    sectionPlates: '01. Multi-Angle & Token Reference Plates',
    sectionPlatesTooltip:
      'Derived dynamically from a single AssemblyBlueprint by swapping viewBox crops and extracting palette tokens.',
    plateACaption: 'Plate A · Primary Framing',
    plateBCaption: 'Plate B · Facial Identity & Proportion Crop',
    plateCTitle: 'Plate C · Pigment & Ink Specification',
    contourStrokeLabel: 'Contour stroke',
    shadingLabel: 'Shading',
    shadingValue: 'Flat stepped Ligne Claire',
    colorTokenRoles: {
      ink: 'Ink Contour',
      skin: 'Skin Base',
      hair: 'Hair Base',
      garmentPrimary: 'Garment Primary',
      garmentSecondary: 'Garment Trim',
      accent: 'Focal Accent',
    },
    sectionLocks: '02. Identity Invariants',
    sectionLocksTooltip:
      'Locked traits emit strict preservation directives; unlocked traits are marked as adaptable context.',
    lockedBadge: 'Locked',
    flexibleBadge: 'Flexible',
    lockItems: {
      lockHeadAndFace: {
        label: 'Facial Structure & Gaze',
        detail: 'Locks skull silhouette, eyes, brows, nose, and expression geometry.',
      },
      lockHairSilhouette: {
        label: 'Split Hair Architecture',
        detail: 'Locks both rear silhouette mass and front fringe framing.',
      },
      lockPalette: {
        label: 'Pigment & Ink Tokens',
        detail: 'Locks skin undertones, ink color, and garment color hierarchy.',
      },
      lockSignatureAccessory: {
        label: 'Signature Accessories',
        detail: 'Locks eyewear, headwear, and ear jewelry identity markers.',
      },
      lockWardrobe: {
        label: 'Garment Silhouette',
        detail: 'Locks coat/knit structure and collar lines across variations.',
      },
      lockPoseAndProp: {
        label: 'Posture & Hand Prop',
        detail: 'Locks arm gesture and handheld object interaction.',
      },
    },
    sectionOutput: '03. Structured Output & Schema',
    tabs: {
      prompt: 'Visual Constraint Brief',
      json: 'Character DNA JSON',
    },
    briefTitle: 'Synthesized Art-Direction Prompt',
    briefLanguageNote: 'Standardized English directive for image generation models',
    copyBrief: 'Copy Brief',
    strictLocksTitle: 'Strict Identity Locks',
    adaptableTitle: 'Adaptable Context',
    negativeConstraintsTitle: 'Negative Constraints',
    negativeItems: [
      'Avoid photorealistic skin pores or 3D plastic rendering',
      'Avoid soft airbrush gradients or lens flare',
      'Avoid inconsistent line weight or sketchy rough pencil',
      'Avoid mutated facial geometry or altered signature hair framing',
    ],
    jsonTitle: 'Re-importable Character DNA Snapshot (v2.0)',
    copyJson: 'Copy JSON',
  },
  zh: {
    tipTitle: 'AI 视觉参考与身份约束体系',
    tipDescription:
      '通过切换「锁定 / 可变」特征维度，生成多裁切视觉参考图版、结构化提示词及可重新载入的 JSON 快照。',
    eyebrowPrefix: '角色视觉约束档案',
    backToAtelier: '返回多风格定制',
    exportSvg: '导出 SVG',
    exportPng: '导出 PNG (2×)',
    renderingPng: '正在渲染...',
    sectionPlates: '01. 多视角裁切与色彩规范图版',
    sectionPlatesTooltip:
      '基于同一份 AssemblyBlueprint 动态切换 viewBox 裁切并提取核心色彩与线宽令牌。',
    plateACaption: '图版 A · 主体构图参考',
    plateBCaption: '图版 B · 面部身份与比例特写',
    plateCTitle: '图版 C · 颜料与墨线规格表',
    contourStrokeLabel: '外轮廓线宽',
    shadingLabel: '光影风格',
    shadingValue: '明晰线条平涂阶调阴影',
    colorTokenRoles: {
      ink: '墨线主色',
      skin: '肤色基底',
      hair: '发色基底',
      garmentPrimary: '服饰主色',
      garmentSecondary: '服饰辅色',
      accent: '视觉点缀色',
    },
    sectionLocks: '02. 身份锁定矩阵',
    sectionLocksTooltip:
      '已锁定的特征将在约束指令中强制保持一致，未锁定特征允许随场景灵活变化。',
    lockedBadge: '已锁定',
    flexibleBadge: '可变',
    lockItems: {
      lockHeadAndFace: {
        label: '头骨轮廓与五官神态',
        detail: '锁定脸型、眼神朝向、眉形、鼻部结构与嘴部表情特征。',
      },
      lockHairSilhouette: {
        label: '前后分层发型结构',
        detail: '锁定后发体块轮廓与前额刘海修饰关系。',
      },
      lockPalette: {
        label: '肤色、墨线与色彩体系',
        detail: '锁定整体色板色调与主辅对比层级。',
      },
      lockSignatureAccessory: {
        label: '标志性配饰',
        detail: '锁定眼镜、帽饰、耳机与耳饰等身份识别标记。',
      },
      lockWardrobe: {
        label: '服饰廓形与领口',
        detail: '锁定外套/针织廓形与领口剪裁结构。',
      },
      lockPoseAndProp: {
        label: '肢体姿态与手持道具',
        detail: '锁定手臂姿态及与道具的穿插握持关系。',
      },
    },
    sectionOutput: '03. 结构化输出与数据规范',
    tabs: {
      prompt: '视觉约束描述',
      json: 'Character DNA JSON',
    },
    briefTitle: '生成的生图约束指令',
    briefLanguageNote: '面向生图模型的标准英文视觉约束提示词',
    copyBrief: '复制指令',
    strictLocksTitle: '强制保持的身份特征',
    adaptableTitle: '允许灵活调整的部分',
    negativeConstraintsTitle: '反向排除约束',
    negativeItems: [
      '避免写实皮肤毛孔质感或 3D 塑料蜡像感',
      '避免柔焦喷枪渐变或镜头光晕',
      '避免线条粗细混乱或草稿式凌乱铅笔笔触',
      '避免面部几何结构畸变或改变标志性刘海轮廓',
    ],
    jsonTitle: '可重新载入的角色 DNA 结构化快照 (v2.0)',
    copyJson: '复制 JSON',
  },
};
