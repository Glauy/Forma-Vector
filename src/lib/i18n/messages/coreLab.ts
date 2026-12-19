import type { CoreLabMessages, Locale } from '../../../types/i18n';

export const coreLabMessages: Record<Locale, CoreLabMessages> = {
  en: {
    tipTitle: 'Domain-Agnostic Vector Core Engine',
    tipDescription:
      'This lab verifies the underlying SVG core independently of character rules—inspecting multi-fragment draw slots, a non-portrait botanical monogram, and real DOMParser SVG normalization.',
    eyebrow: 'Vector / SVG Core Architecture',
    title: 'Vector Core & Asset Lab',
    tabs: {
      pipeline: 'Fragment & Anchor Pipeline',
      monogram: 'Non-Portrait Proof',
      normalizer: 'SVG Import & Audit',
    },
    pipeline: {
      stageCaption:
        'Hover or select any resolved draw fragment on the right to isolate its Z-slot in the assembled SVG. Notice how hair, garments, and hand props split across non-continuous slots.',
      fragmentsTitle: 'Resolved Draw-Order Fragments',
      clearIsolation: 'Clear isolation',
      anchorsTitle: 'Resolved World Anchor Coordinates',
      slotPrefix: 'slot',
    },
    monogram: {
      title: 'Botanical & Architectural Monogram',
      tooltip:
        'Rendered by the exact same assembleVectorBlueprint() + VectorDocumentRenderer pipeline used for portraits.',
      description:
        'This asset mounts three non-character components (mono-arch-frame, mono-botanical-foliage, mono-sun-crest) across 4 Z-slots with multi-fragment arch interleaving and live parameter propagation.',
      strokeSlider: 'Rule Stroke Weight',
      spreadSlider: 'Botanical Laurel Spread',
      scaleSlider: 'Geometric Crest Scale',
      sealColor: 'Seal Pigment',
      foliageColor: 'Laurel Sage',
      statsTemplate: '{count} layers · 0 character rules invoked',
      exportSvg: 'Export Monogram SVG',
    },
    normalizer: {
      rawInputTitle: 'Raw SVG Input',
      loadPrefix: 'Load',
      sampleClean: 'Clean Geometric Seal',
      sampleDirty: 'Unnormalized SVG (No viewBox + Unsafe Script)',
      auditTitle: 'Normalization & Structural Audit',
      metrics: {
        elements: 'Elements',
        nestingDepth: 'Nesting Depth',
        sanitized: 'Sanitized',
        complexity: 'Complexity',
      },
      complexityValues: {
        clean: 'Clean',
        moderate: 'Moderate',
        dense: 'Dense',
      },
      inventoryTitle: 'Extracted Shape Inventory',
      invalidInput: 'Input is not a valid SVG document.',
    },
  },
  zh: {
    tipTitle: '领域无关的通用矢量核心引擎',
    tipDescription:
      '本实验室独立于人物规则之外验证底层能力：支持多片段跨层遮挡隔离、非人物植物建筑徽章案例及真实 DOMParser SVG 审计清理。',
    eyebrow: '通用矢量与 SVG 基础架构',
    title: '矢量核心实验室',
    tabs: {
      pipeline: '片段与锚点管线',
      monogram: '非人物资产验证',
      normalizer: 'SVG 导入与审计',
    },
    pipeline: {
      stageCaption:
        '悬停或点击右侧任意绘制片段，即可在画布中隔离显示对应槽位。可直观验证头发、服饰与手持道具如何跨越非连续图层渲染。',
      fragmentsTitle: '已解析绘制顺序片段',
      clearIsolation: '清除隔离',
      anchorsTitle: '已解析世界坐标锚点',
      slotPrefix: '槽位',
    },
    monogram: {
      title: '植物与建筑印刷徽章',
      tooltip:
        '由与人物模块完全相同的 assembleVectorBlueprint() 与 VectorDocumentRenderer 渲染管线驱动。',
      description:
        '该案例将三个非人物组件（mono-arch-frame、mono-botanical-foliage、mono-sun-crest）装配到 4 个绘制槽位中，验证核心引擎的通用性与参数传播能力。',
      strokeSlider: '架构线宽',
      spreadSlider: '月桂枝叶舒展度',
      scaleSlider: '中心印章比例',
      sealColor: '印章朱砂色',
      foliageColor: '月桂鼠尾草绿',
      statsTemplate: '{count} 个绘制层 · 0 条人物业务规则',
      exportSvg: '导出徽章 SVG',
    },
    normalizer: {
      rawInputTitle: '原始 SVG 源码',
      loadPrefix: '载入',
      sampleClean: '规范几何印章',
      sampleDirty: '待清洗 SVG（缺 viewBox 且含脚本）',
      auditTitle: '规范化与结构质量审计',
      metrics: {
        elements: '图形元素数',
        nestingDepth: '最大嵌套深度',
        sanitized: '已清理风险项',
        complexity: '结构复杂度',
      },
      complexityValues: {
        clean: '简洁',
        moderate: '中等',
        dense: '密集',
      },
      inventoryTitle: '提取的矢量元素清单',
      invalidInput: '输入内容不是合法的 SVG 文档。',
    },
  },
};
