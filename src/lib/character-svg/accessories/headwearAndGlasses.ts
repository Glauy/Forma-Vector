import type { AccessoryStyleId, CharacterPalette } from '../types';

export type HeadwearAndGlassesId = Extract<
  AccessoryStyleId,
  | 'roundWire'
  | 'squareTortoise'
  | 'ovalVintage'
  | 'halfRim'
  | 'browlineGlasses'
  | 'tintedSun'
  | 'beret'
  | 'beanie'
  | 'headphones'
  | 'pearlStuds'
  | 'jadeDrops'
  | 'tasselEarrings'
>;

export const HEADWEAR_AND_GLASSES_RENDERERS: Partial<
  Record<HeadwearAndGlassesId, (palette: CharacterPalette) => string>
> = {
  roundWire: (palette) => {
    const frame = palette.glasses;
    return `
      <circle cx="84" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="2.6"/>
      <circle cx="116" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="2.6"/>
      <path d="M94.5 86 Q100 84 105.5 86" fill="none" stroke="${frame}" stroke-width="2.5"/>
      <line x1="65" y1="86" x2="73.5" y2="86" stroke="${frame}" stroke-width="2.4"/>
      <line x1="126.5" y1="86" x2="135" y2="86" stroke="${frame}" stroke-width="2.4"/>
    `;
  },

  squareTortoise: (palette) => {
    const frame = palette.glasses;
    return `
      <rect x="72" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.8"/>
      <rect x="106" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.8"/>
      <line x1="94" y1="86" x2="106" y2="86" stroke="${frame}" stroke-width="2.8"/>
      <line x1="65" y1="86" x2="72" y2="86" stroke="${frame}" stroke-width="2.5"/>
      <line x1="128" y1="86" x2="135" y2="86" stroke="${frame}" stroke-width="2.5"/>
    `;
  },

  ovalVintage: (palette) => {
    const frame = palette.glasses;
    return `
      <ellipse cx="84" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.6"/>
      <ellipse cx="116" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frame}" stroke-width="2.6"/>
      <path d="M95 86 Q100 84 105 86" fill="none" stroke="${frame}" stroke-width="2.6"/>
    `;
  },

  halfRim: (palette) => {
    const frame = palette.glasses;
    return `
      <path d="M73 84 L94 84 C94 94, 73 94, 73 84 Z" fill="none" stroke="${frame}" stroke-width="1.5"/>
      <path d="M72 82 L95 82" stroke="${frame}" stroke-width="3" stroke-linecap="round"/>
      <path d="M106 84 L127 84 C127 94, 106 94, 106 84 Z" fill="none" stroke="${frame}" stroke-width="1.5"/>
      <path d="M105 82 L128 82" stroke="${frame}" stroke-width="3" stroke-linecap="round"/>
      <line x1="95" y1="83" x2="105" y2="83" stroke="${frame}" stroke-width="2.5"/>
    `;
  },

  browlineGlasses: (palette) => {
    const frame = palette.glasses;
    return `
      <path d="M72 82.5 Q83 78.5 94 82.5" fill="none" stroke="${frame}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M73 83 C73 93, 93 93, 93 83" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="1.8"/>
      <path d="M106 82.5 Q117 78.5 128 82.5" fill="none" stroke="${frame}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M107 83 C107 93, 127 93, 127 83" fill="#ffffff" fill-opacity="0.12" stroke="${frame}" stroke-width="1.8"/>
      <path d="M94 84 Q100 82 106 84" fill="none" stroke="${frame}" stroke-width="2.4"/>
    `;
  },

  tintedSun: (palette) => {
    const frame = palette.glasses;
    const opacity = palette.mode === 'lineSketch' ? '0.12' : '0.72';
    return `
      <rect x="72" y="79" width="23" height="16" rx="6" fill="${frame}" fill-opacity="${opacity}" stroke="${frame}" stroke-width="2.6"/>
      <rect x="105" y="79" width="23" height="16" rx="6" fill="${frame}" fill-opacity="${opacity}" stroke="${frame}" stroke-width="2.6"/>
      <line x1="95" y1="85" x2="105" y2="85" stroke="${frame}" stroke-width="2.8"/>
    `;
  },

  beret: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <path d="M62 56 C56 34, 86 24, 118 29 C139 33, 145 48, 134 57 C118 52, 82 52, 62 56 Z" fill="${accFill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <line x1="100" y1="22" x2="102" y2="28" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>
    `;
  },

  beanie: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <path d="M64 60 C65 34, 82 28, 100 28 C118 28, 135 34, 136 60 Z" fill="${accFill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
      <rect x="61" y="52" width="78" height="12" rx="6" fill="${accFill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
    `;
  },

  headphones: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <path d="M61 82 C61 42, 139 42, 139 82" fill="none" stroke="${palette.ink}" stroke-width="5" stroke-linecap="round"/>
      <rect x="53" y="77" width="11" height="24" rx="5" fill="${accFill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth * 0.9}"/>
      <rect x="136" y="77" width="11" height="24" rx="5" fill="${accFill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth * 0.9}"/>
    `;
  },

  pearlStuds: (palette) => `
    <circle cx="63" cy="96" r="2.8" fill="#ffffff" stroke="${palette.ink}" stroke-width="1.9"/>
    <circle cx="137" cy="96" r="2.8" fill="#ffffff" stroke="${palette.ink}" stroke-width="1.9"/>
  `,

  jadeDrops: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <line x1="63" y1="96" x2="63" y2="102" stroke="${palette.ink}" stroke-width="1.8"/>
      <circle cx="63" cy="104.5" r="3.1" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.8"/>
      <line x1="137" y1="96" x2="137" y2="102" stroke="${palette.ink}" stroke-width="1.8"/>
      <circle cx="137" cy="104.5" r="3.1" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.8"/>
    `;
  },

  tasselEarrings: (palette) => {
    const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const tasselColor = palette.mode === 'lineSketch' ? palette.ink : palette.accessory;
    return `
      <line x1="63" y1="96" x2="63" y2="101" stroke="${palette.ink}" stroke-width="1.7"/>
      <circle cx="63" cy="103" r="2.3" fill="#ffffff" stroke="${palette.ink}" stroke-width="1.6"/>
      <circle cx="63" cy="107.5" r="2.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
      <path d="M62 110 L61.2 118 M64 110 L64.8 118" stroke="${tasselColor}" stroke-width="1.7" stroke-linecap="round"/>

      <line x1="137" y1="96" x2="137" y2="101" stroke="${palette.ink}" stroke-width="1.7"/>
      <circle cx="137" cy="103" r="2.3" fill="#ffffff" stroke="${palette.ink}" stroke-width="1.6"/>
      <circle cx="137" cy="107.5" r="2.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
      <path d="M136 110 L135.2 118 M138 110 L138.8 118" stroke="${tasselColor}" stroke-width="1.7" stroke-linecap="round"/>
    `;
  },
};
