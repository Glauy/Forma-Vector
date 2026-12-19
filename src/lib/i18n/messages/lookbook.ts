import type { Locale, LookbookMessages } from '../../../types/i18n';

export const lookbookMessages: Record<Locale, LookbookMessages> = {
  en: {
    tipTitle: 'Style Directory: Browse 9 Vector Style Packs & Saved Cast',
    tipDescription:
      'Filter by style lineage, switch framing or render mode across all cards, shuffle sample seeds live, or click any card to open Style Customizer.',
    heroEyebrow: 'Universal Vector Platform · Character Matrix × Couture Try-On',
    heroTitle: 'Multi-style vector characters and couture try-on, unified.',
    heroSubtitle:
      'Powered by one modular SVG architecture: craft static characters through direct layer assembly or 9 independent style packs, and stitch 18 haute-couture garments across 10 supermodel poses.',
    startInAtelier: 'Style Customizer',
    exploreVectorCore: 'Vector Core Architecture',
    sectionTitle: 'SVG Style Directory',
    sectionSubtitle:
      'Filter by Neo-Chinese, Modern, or third-party styles, preview live seeds, or open any pack inside Style Customizer.',
    filters: {
      all: 'All',
      curated: 'Curated Cast',
      modern: 'Modern',
      neoChinese: 'Neo-Chinese',
      plugins: 'Plugin Styles',
      saved: 'Saved Characters',
    },
    previewFramingLabel: 'Preview Framing',
    previewFramingDefault: 'Original',
    previewRenderModeLabel: 'Render Mode',
    previewRenderModeDefault: 'Default',
    emptyTitle: 'No saved characters match this view yet',
    emptySubtitle:
      'Adjust parameters in the Style Customizer and click Save Edition to store versions here.',
    openAtelier: 'Open Style Customizer',
    inkUnit: 'pt ink',
    editInAtelier: 'Customize Look',
    constraintDossier: 'Constraint Dossier',
    deleteEditionAria: 'Delete character',
  },
  zh: {
    tipTitle: '风格目录：对比 9 套矢量画风体系与已存角色档案',
    tipDescription:
      '按风格脉络筛选全部自研与开源矢量体系，支持统一切换景别、质感或随机试看样本，选定后点击卡片即可进入「多风格定制」。',
    heroEyebrow: '通用矢量造型系统 · 多画风角色矩阵 × 高定试衣引擎',
    heroTitle: '多画风矢量角色，与参数化时装试衣同台驱动。',
    heroSubtitle:
      '基于模块化 SVG 矢量内核：一边以「角色创作台」和 9 套独立风格体系定制人物形象与视觉约束档案；一边以「裁片积木 + 柔体微风 FFD」驱动 10 组超模姿势与 18 套高定成衣实时试穿。',
    startInAtelier: '多风格定制',
    exploreVectorCore: '查看矢量核心',
    sectionTitle: 'SVG 风格目录',
    sectionSubtitle: '汇聚自研矢量体系与开源第三方风格包，支持卡片内换样对比与统一切换构图。',
    filters: {
      all: '全部',
      curated: '精选角色',
      modern: '现代风尚',
      neoChinese: '新中式',
      plugins: '外置手绘风格',
      saved: '已存角色',
    },
    previewFramingLabel: '统一景别预览',
    previewFramingDefault: '默认构图',
    previewRenderModeLabel: '渲染模式',
    previewRenderModeDefault: '默认',
    emptyTitle: '当前暂无已保存的角色版本',
    emptySubtitle: '在「风格库 → 多风格定制」中调整造型并点击「保存版本」，即可归档于此。',
    openAtelier: '进入多风格定制',
    inkUnit: 'pt 线宽',
    editInAtelier: '调整造型',
    constraintDossier: '查看约束档案',
    deleteEditionAria: '删除版本',
  },
};
