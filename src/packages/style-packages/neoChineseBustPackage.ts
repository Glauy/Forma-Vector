import type { StylePackage } from '../vector-style-core';

/**
 * Reference Style Package 01: Neo-Chinese Editorial Bust (`neo-chinese-bust`)
 *
 * 100% pure serializable data conforming to Schema v1.0.
 * Zero rendering logic lives in the core engine—every layer, anchor, SVG slice,
 * palette token, and compatibility rule is declared strictly inside this package.
 */
export const NEO_CHINESE_BUST_PACKAGE: StylePackage = {
  manifest: {
    schemaVersion: '1.0',
    id: 'neo-chinese-bust',
    name: { zh: '新中式插画肖像包', en: 'Neo-Chinese Editorial Bust' },
    description: {
      zh: '设计师按统一画布（320×360）与锚点基准绘制的纯数据风格包，支持多切片前后发、立领/比甲叠穿与规则互斥。',
      en: 'Pure data-driven portrait style pack authored on a 320×360 master canvas with multi-slice hair, layered garments, and declarative rules.',
    },
    domain: 'portrait',
    version: '1.0.0',
    author: 'Editorial Vector Studio',
    license: 'CC-BY-4.0',
    engineVersion: '>=1.0.0',
    tags: ['portrait', 'neo-chinese', 'editorial', 'zero-code'],
  },

  style: {
    canvas: {
      width: 320,
      height: 360,
      viewBox: '0 0 320 360',
      backgroundToken: 'bg',
    },
    strokeWidth: 2,
    layers: [
      { id: 'backdrop', zIndex: 10, label: { zh: '画幅底纹层', en: 'Backdrop Layer' } },
      { id: 'hairBack', zIndex: 20, label: { zh: '后发层', en: 'Back Hair' } },
      { id: 'bodyBase', zIndex: 30, label: { zh: '肩颈素体层', en: 'Neck & Shoulders' } },
      { id: 'innerGarment', zIndex: 40, label: { zh: '内搭衣身层', en: 'Inner Garment' } },
      { id: 'outerGarment', zIndex: 50, label: { zh: '外搭比甲 / 外套层', en: 'Outerwear Layer' } },
      { id: 'headBase', zIndex: 60, label: { zh: '头面轮廓层', en: 'Head Silhouette' } },
      { id: 'expression', zIndex: 70, label: { zh: '五官神态层', en: 'Facial Expression' } },
      { id: 'eyewear', zIndex: 75, label: { zh: '眼镜配饰层', en: 'Eyewear Layer' } },
      { id: 'hairFront', zIndex: 80, label: { zh: '前刘海层', en: 'Front Hair' } },
      { id: 'headwear', zIndex: 90, label: { zh: '头饰冠帽层', en: 'Headwear Layer' } },
    ],
    slots: [
      {
        id: 'backdrop',
        label: { zh: '背景底景', en: 'Backdrop' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'moonWindow',
      },
      {
        id: 'body',
        label: { zh: '素体母版', en: 'Base Silhouette' },
        required: true,
        anchor: { x: 160, y: 180 },
        defaultAssetId: 'editorialBust',
      },
      {
        id: 'hair',
        label: { zh: '发型（多切片）', en: 'Hair (Multi-Slice)' },
        required: true,
        anchor: { x: 160, y: 132 },
        defaultAssetId: 'cloudBun',
      },
      {
        id: 'expression',
        label: { zh: '五官神态', en: 'Expression' },
        required: true,
        anchor: { x: 160, y: 146 },
        defaultAssetId: 'serene',
      },
      {
        id: 'innerGarment',
        label: { zh: '内搭上衣', en: 'Inner Top' },
        required: true,
        anchor: { x: 160, y: 264 },
        defaultAssetId: 'standCollar',
      },
      {
        id: 'outerGarment',
        label: { zh: '外搭外套', en: 'Outerwear' },
        required: false,
        allowNone: true,
        anchor: { x: 160, y: 264 },
        defaultAssetId: 'mingBijia',
      },
      {
        id: 'eyewear',
        label: { zh: '眼镜', en: 'Eyewear' },
        required: false,
        allowNone: true,
        anchor: { x: 160, y: 144 },
        defaultAssetId: 'none',
      },
      {
        id: 'headwear',
        label: { zh: '头饰 / 帽子', en: 'Headwear' },
        required: false,
        allowNone: true,
        anchor: { x: 160, y: 88 },
        defaultAssetId: 'jadePin',
      },
    ],
    colorTokens: [
      { key: 'bg', label: { zh: '宣纸底色', en: 'Paper Canvas' }, defaultHex: '#F5EFE6' },
      { key: 'skin', label: { zh: '肤色', en: 'Skin Tone' }, defaultHex: '#F3D8C2' },
      { key: 'hair', label: { zh: '发色', en: 'Hair Color' }, defaultHex: '#1F232A' },
      { key: 'primary', label: { zh: '内搭主色', en: 'Inner Garment' }, defaultHex: '#284B3E' },
      { key: 'secondary', label: { zh: '外搭主色', en: 'Outerwear' }, defaultHex: '#8C6242' },
      { key: 'accent', label: { zh: '点缀朱砂/玉色', en: 'Accent Trim' }, defaultHex: '#C84B31' },
      { key: 'ink', label: { zh: '墨线色', en: 'Ink Stroke' }, defaultHex: '#211D1B' },
    ],
    palettes: [
      {
        id: 'jade-tea',
        label: { zh: '墨玉茶褐', en: 'Jade & Tea Brown' },
        colors: {
          bg: '#F5EFE6',
          skin: '#F3D8C2',
          hair: '#1F232A',
          primary: '#284B3E',
          secondary: '#8C6242',
          accent: '#C84B31',
          ink: '#211D1B',
        },
      },
      {
        id: 'celadon-mist',
        label: { zh: '青瓷月白', en: 'Celadon Mist' },
        colors: {
          bg: '#EEF3F0',
          skin: '#F6DFCE',
          hair: '#242933',
          primary: '#3C5B6E',
          secondary: '#C7B8A1',
          accent: '#4F8A73',
          ink: '#1E252B',
        },
      },
      {
        id: 'vermilion-ink',
        label: { zh: '朱砂玄青', en: 'Vermilion & Obsidian' },
        colors: {
          bg: '#F8F2EC',
          skin: '#EFCFB6',
          hair: '#1A1A1D',
          primary: '#2A2F3D',
          secondary: '#B64632',
          accent: '#D6A449',
          ink: '#1A1817',
        },
      },
      {
        id: 'pine-ochre',
        label: { zh: '松烟杏黄', en: 'Pine & Apricot' },
        colors: {
          bg: '#F4F1E8',
          skin: '#F2D6BE',
          hair: '#2A2420',
          primary: '#4E5B46',
          secondary: '#C68B45',
          accent: '#A94132',
          ink: '#241F1C',
        },
      },
    ],
  },

  metadata: [
    // Backdrop
    {
      id: 'moonWindow',
      slot: 'backdrop',
      label: { zh: '园林月洞窗', en: 'Garden Moon Window' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'backdrop', assetKey: 'bg-moon-window' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'roundSeal',
      slot: 'backdrop',
      label: { zh: '团扇朱印底', en: 'Round Fan Seal' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'backdrop', assetKey: 'bg-round-seal' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'cleanPaper',
      slot: 'backdrop',
      label: { zh: '极简素宣', en: 'Clean Paper' },
      anchor: { x: 160, y: 180 },
      slices: [{ layerId: 'backdrop', assetKey: 'bg-clean-paper' }],
      license: 'CC-BY-4.0',
    },

    // Base Bust Silhouette (spans bodyBase + headBase)
    {
      id: 'editorialBust',
      slot: 'body',
      label: { zh: '标准半身母版', en: 'Editorial Bust Master' },
      anchor: { x: 160, y: 180 },
      slices: [
        { layerId: 'bodyBase', assetKey: 'body-shoulders' },
        { layerId: 'headBase', assetKey: 'body-head' },
      ],
      license: 'CC-BY-4.0',
    },

    // Hair (Multi-slice: hairBack + hairFront)
    {
      id: 'cloudBun',
      slot: 'hair',
      label: { zh: '新中式云髻', en: 'Cloud Top Bun' },
      anchor: { x: 160, y: 132 },
      slices: [
        { layerId: 'hairBack', assetKey: 'hair-cloud-back' },
        { layerId: 'hairFront', assetKey: 'hair-cloud-front' },
      ],
      license: 'CC-BY-4.0',
    },
    {
      id: 'sleekBob',
      slot: 'hair',
      label: { zh: '利落齐耳短发', en: 'Sleek Bob' },
      anchor: { x: 160, y: 132 },
      slices: [
        { layerId: 'hairBack', assetKey: 'hair-bob-back' },
        { layerId: 'hairFront', assetKey: 'hair-bob-front' },
      ],
      license: 'CC-BY-4.0',
    },
    {
      id: 'scholarLong',
      slot: 'hair',
      label: { zh: '墨韵长直发', en: 'Scholar Long Hair' },
      anchor: { x: 160, y: 132 },
      slices: [
        { layerId: 'hairBack', assetKey: 'hair-long-back' },
        { layerId: 'hairFront', assetKey: 'hair-long-front' },
      ],
      license: 'CC-BY-4.0',
    },

    // Expressions
    {
      id: 'serene',
      slot: 'expression',
      label: { zh: '温润含笑', en: 'Serene Smile' },
      anchor: { x: 160, y: 146 },
      slices: [{ layerId: 'expression', assetKey: 'face-serene' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'editorial',
      slot: 'expression',
      label: { zh: '清冷平视', en: 'Editorial Gaze' },
      anchor: { x: 160, y: 146 },
      slices: [{ layerId: 'expression', assetKey: 'face-editorial' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'bright',
      slot: 'expression',
      label: { zh: '眉眼弯笑', en: 'Bright Grin' },
      anchor: { x: 160, y: 146 },
      slices: [{ layerId: 'expression', assetKey: 'face-bright' }],
      license: 'CC-BY-4.0',
    },

    // Inner Garments
    {
      id: 'standCollar',
      slot: 'innerGarment',
      label: { zh: '立领盘扣内搭', en: 'Mandarin Stand Top' },
      anchor: { x: 160, y: 264 },
      slices: [{ layerId: 'innerGarment', assetKey: 'inner-stand-collar' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'crossCollar',
      slot: 'innerGarment',
      label: { zh: '交领素雅衫', en: 'Cross-Collar Shirt' },
      anchor: { x: 160, y: 264 },
      slices: [{ layerId: 'innerGarment', assetKey: 'inner-cross-collar' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'ribKnit',
      slot: 'innerGarment',
      label: { zh: '极简高领针织', en: 'Ribbed Turtleneck' },
      anchor: { x: 160, y: 264 },
      slices: [{ layerId: 'innerGarment', assetKey: 'inner-rib-knit' }],
      license: 'CC-BY-4.0',
    },

    // Outer Garments
    {
      id: 'mingBijia',
      slot: 'outerGarment',
      label: { zh: '明制对襟无袖比甲', en: 'Ming Sleeveless Vest' },
      anchor: { x: 160, y: 264 },
      slices: [{ layerId: 'outerGarment', assetKey: 'outer-ming-bijia' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'tangCoat',
      slot: 'outerGarment',
      label: { zh: '盘扣立领唐装外套', en: 'Tang Frog-Button Coat' },
      anchor: { x: 160, y: 264 },
      slices: [{ layerId: 'outerGarment', assetKey: 'outer-tang-coat' }],
      license: 'CC-BY-4.0',
    },

    // Eyewear
    {
      id: 'roundGold',
      slot: 'eyewear',
      label: { zh: '复古金丝圆框', en: 'Vintage Round Wire' },
      anchor: { x: 160, y: 144 },
      slices: [{ layerId: 'eyewear', assetKey: 'eye-round-gold' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'vermilionCat',
      slot: 'eyewear',
      label: { zh: '朱砂细猫眼', en: 'Vermilion Cat-Eye' },
      anchor: { x: 160, y: 144 },
      slices: [{ layerId: 'eyewear', assetKey: 'eye-vermilion-cat' }],
      license: 'CC-BY-4.0',
    },

    // Headwear
    {
      id: 'jadePin',
      slot: 'headwear',
      label: { zh: '朱穗玉簪', en: 'Tassel Jade Hairpin' },
      anchor: { x: 160, y: 88 },
      slices: [{ layerId: 'headwear', assetKey: 'head-jade-pin' }],
      license: 'CC-BY-4.0',
    },
    {
      id: 'beretCap',
      slot: 'headwear',
      label: { zh: '复古呢绒贝雷帽', en: 'Wool Beret' },
      anchor: { x: 160, y: 88 },
      slices: [{ layerId: 'headwear', assetKey: 'head-beret' }],
      license: 'CC-BY-4.0',
    },
  ],

  rules: [
    {
      id: 'beret-excludes-high-bun',
      description: {
        zh: '佩戴复古贝雷帽时，自动规避高云髻冲突并切换为贴合短发',
        en: 'Wearing the wool beret resolves high-bun collision by switching to sleek bob',
      },
      when: { slot: 'headwear', assetIds: ['beretCap'] },
      then: {
        excludeAssets: [{ slot: 'hair', assetIds: ['cloudBun'] }],
      },
    },
    {
      id: 'tang-coat-suppresses-inner-top',
      description: {
        zh: '穿着闭合立领唐装外套时，自动隐藏内搭衣身防止双层领口叠压穿模',
        en: 'Closed Tang Coat automatically hides inner garment to prevent collar collision',
      },
      when: { slot: 'outerGarment', assetIds: ['tangCoat'] },
      then: {
        hideSlots: ['innerGarment'],
      },
    },
  ],

  assets: {
    // Backdrops
    'bg-moon-window': `
      <circle cx="160" cy="170" r="126" fill="#FFFFFF" fill-opacity="0.58" stroke="{{color.ink}}" stroke-width="1.4" stroke-opacity="0.22"/>
      <circle cx="160" cy="170" r="114" fill="none" stroke="{{color.accent}}" stroke-width="1" stroke-dasharray="4 4" stroke-opacity="0.4"/>
      <path d="M52,292 Q160,264 268,292" fill="none" stroke="{{color.ink}}" stroke-width="1" stroke-opacity="0.18"/>
    `,
    'bg-round-seal': `
      <circle cx="160" cy="166" r="118" fill="{{color.accent}}" fill-opacity="0.13"/>
      <rect x="242" y="54" width="24" height="24" rx="4" fill="{{color.accent}}" fill-opacity="0.88"/>
      <path d="M249,61 L259,61 M254,61 L254,71 M249,71 L259,71" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
    `,
    'bg-clean-paper': `
      <rect x="20" y="20" width="280" height="320" rx="14" fill="none" stroke="{{color.ink}}" stroke-width="1" stroke-opacity="0.14"/>
    `,

    // Base Bust Master
    'body-shoulders': `
      <path d="M144,184 L176,184 L178,224 L142,224 Z" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <path d="M144,210 Q160,222 176,210" fill="none" stroke="{{color.ink}}" stroke-width="1.1" stroke-opacity="0.35"/>
      <path d="M72,360 C76,276 92,232 142,220 L178,220 C228,232 244,276 248,360 Z" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'body-head': `
      <ellipse cx="113" cy="148" rx="7" ry="11" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <ellipse cx="207" cy="148" rx="7" ry="11" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <path d="M116,136 C116,96 135,84 160,84 C185,84 204,96 204,136 C204,174 185,198 160,198 C135,198 116,174 116,136 Z" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,

    // Hair Multi-Slices
    'hair-cloud-back': `
      <circle cx="160" cy="64" r="24" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <path d="M104,134 C104,92 128,74 160,74 C192,74 216,92 216,134 C216,172 204,198 194,206 L126,206 C116,198 104,172 104,134 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
    `,
    'hair-cloud-front': `
      <path d="M112,134 C112,92 132,76 160,76 C188,76 208,92 208,134 C196,112 178,100 160,94 C142,100 124,112 112,134 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'hair-bob-back': `
      <path d="M104,138 C102,92 128,74 160,74 C192,74 218,92 216,138 C214,178 206,202 190,206 L130,206 C114,202 106,178 104,138 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
    `,
    'hair-bob-front': `
      <path d="M110,138 C110,94 130,78 160,78 C190,78 210,94 210,138 C196,116 184,108 172,110 L166,100 L154,112 C138,108 122,118 110,138 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'hair-long-back': `
      <path d="M98,142 C98,90 126,72 160,72 C194,72 222,90 222,142 L228,286 C206,296 186,296 160,296 C134,296 114,296 92,286 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,
    'hair-long-front': `
      <path d="M108,134 C110,92 130,76 160,76 C190,76 210,92 212,134 C202,116 192,106 182,116 L176,102 L160,114 L144,102 L138,116 C128,106 118,116 108,134 Z" fill="{{color.hair}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
    `,

    // Expressions
    'face-serene': `
      <path d="M132,134 Q142,130 150,134" stroke="{{color.ink}}" stroke-width="2" stroke-linecap="round"/>
      <path d="M170,134 Q178,130 188,134" stroke="{{color.ink}}" stroke-width="2" stroke-linecap="round"/>
      <path d="M134,146 Q142,141 150,146" stroke="{{color.ink}}" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="142" cy="146" r="2.6" fill="{{color.ink}}"/>
      <path d="M170,146 Q178,141 186,146" stroke="{{color.ink}}" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="178" cy="146" r="2.6" fill="{{color.ink}}"/>
      <path d="M158,154 Q160,160 163,158" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M150,172 Q160,178 170,172" stroke="{{color.accent}}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="131" cy="158" rx="6" ry="3.2" fill="{{color.accent}}" fill-opacity="0.22"/>
      <ellipse cx="189" cy="158" rx="6" ry="3.2" fill="{{color.accent}}" fill-opacity="0.22"/>
    `,
    'face-editorial': `
      <line x1="131" y1="134" x2="150" y2="135" stroke="{{color.ink}}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="170" y1="135" x2="189" y2="134" stroke="{{color.ink}}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="133" y1="145" x2="150" y2="145" stroke="{{color.ink}}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="141" cy="147" r="2.4" fill="{{color.ink}}"/>
      <line x1="170" y1="145" x2="187" y2="145" stroke="{{color.ink}}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="179" cy="147" r="2.4" fill="{{color.ink}}"/>
      <path d="M159,153 L158,160 L163,160" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="152" y1="174" x2="168" y2="174" stroke="{{color.accent}}" stroke-width="2.2" stroke-linecap="round"/>
    `,
    'face-bright': `
      <path d="M132,132 Q142,127 150,132" stroke="{{color.ink}}" stroke-width="2" stroke-linecap="round"/>
      <path d="M170,132 Q178,127 188,132" stroke="{{color.ink}}" stroke-width="2" stroke-linecap="round"/>
      <path d="M134,148 Q142,140 150,148" stroke="{{color.ink}}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M170,148 Q178,140 186,148" stroke="{{color.ink}}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M158,155 Q160,160 163,158" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M148,170 Q160,183 172,170 Z" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="1.5" stroke-linejoin="round"/>
      <ellipse cx="130" cy="158" rx="7" ry="3.6" fill="{{color.accent}}" fill-opacity="0.28"/>
      <ellipse cx="190" cy="158" rx="7" ry="3.6" fill="{{color.accent}}" fill-opacity="0.28"/>
    `,

    // Inner Garments (clean natural sloped shoulders, zero paper-doll seam!)
    'inner-stand-collar': `
      <path d="M68,360 C72,272 90,228 140,218 L180,218 C230,228 248,272 252,360 Z" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <rect x="140" y="208" width="40" height="16" rx="4" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <path d="M160,224 C178,236 184,252 184,360" stroke="{{color.ink}}" stroke-width="1.4" stroke-opacity="0.7"/>
      <line x1="168" y1="242" x2="184" y2="242" stroke="{{color.accent}}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="176" y1="268" x2="190" y2="268" stroke="{{color.accent}}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="176" y1="298" x2="190" y2="298" stroke="{{color.accent}}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M106,272 L102,360 M214,272 L218,360" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round"/>
    `,
    'inner-cross-collar': `
      <path d="M68,360 C72,272 90,228 140,218 L180,218 C230,228 248,272 252,360 Z" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <path d="M138,218 L160,248 L182,218" fill="{{color.skin}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <path d="M132,220 L182,278 L182,360" stroke="{{color.accent}}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M132,220 L182,278 L182,360" stroke="{{color.ink}}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M106,272 L102,360 M214,272 L218,360" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round"/>
    `,
    'inner-rib-knit': `
      <path d="M68,360 C72,272 90,228 140,218 L180,218 C230,228 248,272 252,360 Z" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <rect x="141" y="202" width="38" height="22" rx="5" fill="{{color.primary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <line x1="150" y1="206" x2="150" y2="220" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.35"/>
      <line x1="160" y1="206" x2="160" y2="220" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.35"/>
      <line x1="170" y1="206" x2="170" y2="220" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.35"/>
      <path d="M106,272 L102,360 M214,272 L218,360" stroke="{{color.ink}}" stroke-width="1.5" stroke-linecap="round"/>
    `,

    // Outer Garments (Z:50 — naturally wraps inner garment at Z:40)
    'outer-ming-bijia': `
      <path d="M138,218 C116,222 106,232 102,248 C108,278 106,318 98,360 L150,360 L150,236 Z" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <path d="M182,218 C204,222 214,232 218,248 C212,278 214,318 222,360 L170,360 L170,236 Z" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <line x1="147" y1="236" x2="147" y2="360" stroke="#F8F4EC" stroke-width="3.2"/>
      <line x1="173" y1="236" x2="173" y2="360" stroke="#F8F4EC" stroke-width="3.2"/>
      <path d="M150,276 Q160,271 170,276" stroke="#F8F4EC" stroke-width="2.2" stroke-linecap="round"/>
    `,
    'outer-tang-coat': `
      <path d="M64,360 C68,268 88,224 138,216 L182,216 C232,224 252,268 256,360 Z" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <rect x="139" y="206" width="42" height="17" rx="4" fill="{{color.secondary}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}"/>
      <line x1="160" y1="223" x2="160" y2="360" stroke="{{color.ink}}" stroke-width="1.8"/>
      <line x1="148" y1="248" x2="172" y2="248" stroke="{{color.accent}}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="148" y1="278" x2="172" y2="278" stroke="{{color.accent}}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="148" y1="308" x2="172" y2="308" stroke="{{color.accent}}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M102,270 L98,360 M218,270 L222,360" stroke="{{color.ink}}" stroke-width="1.6" stroke-linecap="round"/>
    `,

    // Eyewear
    'eye-round-gold': `
      <circle cx="141" cy="146" r="13" fill="#FFFFFF" fill-opacity="0.25" stroke="#B98A3E" stroke-width="2"/>
      <circle cx="179" cy="146" r="13" fill="#FFFFFF" fill-opacity="0.25" stroke="#B98A3E" stroke-width="2"/>
      <path d="M154,146 Q160,142 166,146" stroke="#B98A3E" stroke-width="2"/>
      <line x1="118" y1="144" x2="128" y2="145" stroke="#B98A3E" stroke-width="1.8"/>
      <line x1="192" y1="145" x2="202" y2="144" stroke="#B98A3E" stroke-width="1.8"/>
    `,
    'eye-vermilion-cat': `
      <path d="M124,141 L153,143 C153,154 146,158 138,157 C130,156 125,150 124,141 Z" fill="#FFFFFF" fill-opacity="0.28" stroke="{{color.accent}}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M196,141 L167,143 C167,154 174,158 182,157 C190,156 195,150 196,141 Z" fill="#FFFFFF" fill-opacity="0.28" stroke="{{color.accent}}" stroke-width="2.3" stroke-linejoin="round"/>
      <line x1="153" y1="145" x2="167" y2="145" stroke="{{color.accent}}" stroke-width="2.2"/>
    `,

    // Headwear
    'head-jade-pin': `
      <line x1="126" y1="74" x2="208" y2="54" stroke="#D2A24C" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="208" cy="54" r="5" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="1.4"/>
      <line x1="208" y1="59" x2="208" y2="80" stroke="{{color.accent}}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M204,80 L212,80 L214,96 L202,96 Z" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="1.2" stroke-linejoin="round"/>
    `,
    'head-beret': `
      <path d="M104,104 C106,68 136,54 170,58 C202,62 218,80 212,102 C192,90 132,90 104,104 Z" fill="{{color.accent}}" stroke="{{color.ink}}" stroke-width="{{strokeWidth}}" stroke-linejoin="round"/>
      <path d="M164,58 L168,48" stroke="{{color.ink}}" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
};
