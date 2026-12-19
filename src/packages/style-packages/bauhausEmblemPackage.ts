import type { StylePackage } from '../vector-style-core';

/**
 * Reference Style Package 02: Bauhaus Geometric Emblem (`bauhaus-emblem`)
 *
 * Non-portrait domain proof: compiled by the EXACT same `renderStylePackage()`
 * core engine with ZERO engine code changes—proving true domain-agnostic
 * separation of concerns.
 */
export const BAUHAUS_EMBLEM_PACKAGE: StylePackage = {
  manifest: {
    schemaVersion: '1.0',
    id: 'bauhaus-emblem',
    name: { zh: '包豪斯几何徽章包', en: 'Bauhaus Geometric Emblem' },
    description: {
      zh: '非人物领域的纯数据风格包，用于验证同一套通用核心引擎在不改一行代码的前提下，即可直接装配品牌徽章与建筑图腾。',
      en: 'Non-portrait pure-data style pack proving the exact same core engine compiles geometric brand emblems with zero engine changes.',
    },
    domain: 'emblem',
    version: '1.0.0',
    author: 'Swiss Grid Collective',
    license: 'MIT',
    engineVersion: '>=1.0.0',
    tags: ['emblem', 'bauhaus', 'geometric', 'non-portrait'],
  },

  style: {
    canvas: {
      width: 320,
      height: 360,
      viewBox: '0 0 320 360',
      backgroundToken: 'bg',
    },
    strokeWidth: 2.2,
    layers: [
      { id: 'grid', zIndex: 10, label: { zh: '建筑网格底图', en: 'Architectural Grid' } },
      { id: 'frame', zIndex: 20, label: { zh: '外框轮廓层', en: 'Outer Frame' } },
      { id: 'primaryShape', zIndex: 30, label: { zh: '核心几何体', en: 'Primary Form' } },
      { id: 'motif', zIndex: 40, label: { zh: '中心图腾层', en: 'Center Motif' } },
      { id: 'accentMark', zIndex: 50, label: { zh: '装饰角标层', en: 'Accent Marks' } },
    ],
    slots: [
      {
        id: 'grid',
        label: { zh: '底图网格', en: 'Base Grid' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'crosshair',
      },
      {
        id: 'frame',
        label: { zh: '徽章外框', en: 'Emblem Frame' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'archFrame',
      },
      {
        id: 'primaryShape',
        label: { zh: '主体色块', en: 'Primary Mass' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'splitDisc',
      },
      {
        id: 'motif',
        label: { zh: '核心符号', en: 'Center Motif' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'compassStar',
      },
      {
        id: 'accentMark',
        label: { zh: '四角标尺', en: 'Corner Marks' },
        required: false,
        allowNone: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'cornerTicks',
      },
    ],
    colorTokens: [
      { key: 'bg', label: { zh: '画纸底色', en: 'Paper Canvas' }, defaultHex: '#F4EFE6' },
      { key: 'primary', label: { zh: '包豪斯主色', en: 'Primary Block' }, defaultHex: '#C84B31' },
      { key: 'secondary', label: { zh: '几何辅色', en: 'Secondary Block' }, defaultHex: '#2B4C7E' },
      { key: 'accent', label: { zh: '亮黄/金点缀', en: 'Accent Tone' }, defaultHex: '#E0A43B' },
      { key: 'ink', label: { zh: '结构墨线', en: 'Ink Stroke' }, defaultHex: '#1C1B1A' },
    ],
    palettes: [
      {
        id: 'bauhaus-classic',
        label: { zh: '包豪斯原色', en: 'Bauhaus Primary' },
        colors: {
          bg: '#F4EFE6',
          primary: '#C84B31',
          secondary: '#2B4C7E',
          accent: '#E0A43B',
          ink: '#1C1B1A',
        },
      },
      {
        id: 'kyoto-lacquer',
        label: { zh: '京都漆器', en: 'Kyoto Lacquer' },
        colors: {
          bg: '#F6F1E9',
          primary: '#B5382A',
          secondary: '#262523',
          accent: '#C99E4E',
          ink: '#1A1817',
        },
      },
      {
        id: 'blueprint-studio',
        label: { zh: '建筑蓝图', en: 'Architect Blueprint' },
        colors: {
          bg: '#EEF3F7',
          primary: '#1E4A7A',
          secondary: '#5B84B1',
          accent: '#D86C4F',
          ink: '#142940',
        },
      },
    ],
  },

  metadata: [
    {
      id: 'crosshair',
      slot: 'grid',
      label: { zh: '黄金比例十字线', en: 'Golden Crosshair' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'grid', assetKey: 'grid-crosshair' }],
      license: 'MIT',
    },
    {
      id: 'dotMatrix',
      slot: 'grid',
      label: { zh: '等距点阵', en: 'Dot Matrix' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'grid', assetKey: 'grid-dots' }],
      license: 'MIT',
    },
    {
      id: 'archFrame',
      slot: 'frame',
      label: { zh: '拱门纪念碑框', en: 'Monumental Arch' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'frame', assetKey: 'frame-arch' }],
      license: 'MIT',
    },
    {
      id: 'ringFrame',
      slot: 'frame',
      label: { zh: '双环刻度圆框', en: 'Double Dial Ring' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'frame', assetKey: 'frame-ring' }],
      license: 'MIT',
    },
    {
      id: 'squareFrame',
      slot: 'frame',
      label: { zh: '瑞士方框', en: 'Swiss Square' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'frame', assetKey: 'frame-square' }],
      license: 'MIT',
    },
    {
      id: 'splitDisc',
      slot: 'primaryShape',
      label: { zh: '二分日月圆盘', en: 'Split Solar Disc' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'primaryShape', assetKey: 'shape-split-disc' }],
      license: 'MIT',
    },
    {
      id: 'steppedBlocks',
      slot: 'primaryShape',
      label: { zh: '阶梯建筑体块', en: 'Stepped Blocks' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'primaryShape', assetKey: 'shape-stepped' }],
      license: 'MIT',
    },
    {
      id: 'triPrism',
      slot: 'primaryShape',
      label: { zh: '交错三角棱镜', en: 'Triangular Prism' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'primaryShape', assetKey: 'shape-prism' }],
      license: 'MIT',
    },
    {
      id: 'compassStar',
      slot: 'motif',
      label: { zh: '四向星标', en: 'Compass Star' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'motif', assetKey: 'motif-star' }],
      license: 'MIT',
    },
    {
      id: 'eyeLens',
      slot: 'motif',
      label: { zh: '光学棱镜之眼', en: 'Optical Eye Lens' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'motif', assetKey: 'motif-eye' }],
      license: 'MIT',
    },
    {
      id: 'botanicalLeaf',
      slot: 'motif',
      label: { zh: '几何银杏叶', en: 'Geometric Leaf' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'motif', assetKey: 'motif-leaf' }],
      license: 'MIT',
    },
    {
      id: 'cornerTicks',
      slot: 'accentMark',
      label: { zh: '四角裁切标尺', en: 'Crop Corner Ticks' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'accentMark', assetKey: 'mark-corners' }],
      license: 'MIT',
    },
    {
      id: 'orbitDots',
      slot: 'accentMark',
      label: { zh: '轨道星点', en: 'Orbital Nodes' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'accentMark', assetKey: 'mark-orbit' }],
      license: 'MIT',
    },
  ],

  rules: [
    {
      id: 'ring-frame-hides-corner-ticks',
      description: {
        zh: '双环圆框模式下，自动隐藏直角裁切标尺以维持纯圆构图张力',
        en: 'Double circular dial frame hides square corner ticks to preserve radial balance',
      },
      when: { slot: 'frame', assetIds: ['ringFrame'] },
      then: {
        excludeAssets: [{ slot: 'accentMark', assetIds: ['cornerTicks'] }],
      },
    },
  ],

  assets: {
    'grid-crosshair': `
      <line x1="160" y1="24" x2="160" y2="336" stroke="{{color.ink}}" stroke-width="0.9" stroke-opacity="0.16" stroke-dasharray="4 4"/>
      <line x1="24" y1="180" x2="296" y2="180" stroke="{{color.ink}}" stroke-width="0.9" stroke-opacity="0.16" stroke-dasharray="4 4"/>
    `,
    'grid-dots': `
      <circle cx="80" cy="100" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
      <circle cx="160" cy="100" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
      <circle cx="240" cy="100" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
      <circle cx="80" cy="260" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
      <circle cx="160" cy="260" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
      <circle cx="240" cy="260" r="2" fill="{{color.ink}}" fill-opacity="0.25"/>
    `,
    'frame-arch': `
      <path d="M62,304 L62,148 A98,98 0 0 1 258,148 L258,304 Z" fill="#FFFFFF" fill-opacity="0.72" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'frame-ring': `
      <circle cx="160" cy="180" r="118" fill="#FFFFFF" fill-opacity="0.76" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <circle cx="160" cy="180" r="104" fill="none" stroke="{{color.ink}}" stroke-width="1.2" stroke-dasharray="3 5"/>
    `,
    'frame-square': `
      <rect x="46" y="66" width="228" height="228" rx="8" fill="#FFFFFF" fill-opacity="0.76" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
    `,
    'shape-split-disc': `
      <path d="M160,104 A76,76 0 0 0 160,256 Z" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <path d="M160,104 A76,76 0 0 1 160,256 Z" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
    `,
    'shape-stepped': `
      <rect x="94" y="186" width="132" height="72" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <rect x="112" y="138" width="96" height="54" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <circle cx="160" cy="116" r="24" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
    `,
    'shape-prism': `
      <polygon points="160,92 234,244 86,244" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <polygon points="160,256 218,144 102,144" fill="{{color.secondary}}" fill-opacity="0.88" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'motif-star': `
      <path d="M160,130 L173,167 L210,180 L173,193 L160,230 L147,193 L110,180 L147,167 Z" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <circle cx="160" cy="180" r="10" fill="#FFFFFF" stroke="{{color.ink}}" stroke-width="1.8"/>
    `,
    'motif-eye': `
      <path d="M104,180 Q160,134 216,180 Q160,226 104,180 Z" fill="#FFFFFF" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <circle cx="160" cy="180" r="22" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <circle cx="160" cy="180" r="9" fill="{{color.ink}}"/>
    `,
    'motif-leaf': `
      <path d="M160,234 C122,208 114,162 160,122 C206,162 198,208 160,234 Z" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <line x1="160" y1="126" x2="160" y2="232" stroke="{{color.ink}}" stroke-width="1.8"/>
      <line x1="160" y1="166" x2="180" y2="154" stroke="{{color.ink}}" stroke-width="1.5"/>
      <line x1="160" y1="186" x2="140" y2="174" stroke="{{color.ink}}" stroke-width="1.5"/>
    `,
    'mark-corners': `
      <path d="M36,78 L36,56 L58,56 M262,56 L284,56 L284,78 M36,282 L36,304 L58,304 M262,304 L284,304 L284,282" stroke="{{color.ink}}" stroke-width="2" stroke-linecap="square"/>
    `,
    'mark-orbit': `
      <circle cx="160" cy="52" r="6" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="1.6"/>
      <circle cx="272" cy="180" r="5" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="1.6"/>
      <circle cx="48" cy="180" r="5" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="1.6"/>
      <circle cx="160" cy="308" r="6" fill="{{color.ink}}"/>
    `,
  },
};
