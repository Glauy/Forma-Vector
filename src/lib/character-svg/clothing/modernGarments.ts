import { fmt } from '../shared/svgHelpers';
import type { GarmentBuilder } from './garmentSkinning';

export type ModernClothingId =
  | 'crewneck'
  | 'collarShirt'
  | 'turtleneck'
  | 'cardigan'
  | 'hoodie'
  | 'stripedTee'
  | 'trenchCoat'
  | 'overall'
  | 'mockNeckJacket'
  | 'silkScarfTee';

export const MODERN_GARMENT_BUILDERS: Record<ModernClothingId, GarmentBuilder> = {
  crewneck: (palette, _isPortraitBust, metrics) => {
    const nHalf = 14 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 141 Q100 151 ${fmt(100 + nHalf)} 141" fill="none" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.detailStrokeWidth * 0.82).toFixed(2)}" stroke-linecap="round"/>
      `,
    };
  },

  collarShirt: (palette, _isPortraitBust, metrics) => {
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = 14 * metrics.neckScale + 11 * (metrics.shoulderHalf / 32);
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 164 Z" fill="${palette.skin}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 157 L94 157 Z" fill="${secondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 157 L106 157 Z" fill="${secondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="164" x2="100" y2="232" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  turtleneck: (palette, _isPortraitBust, metrics) => {
    const primary = palette.clothingPrimary;
    const ink = palette.ink;
    const collarHalf = 17 * metrics.neckScale;
    const ribOffset = 6 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: '',
      collarOverlay: `
        <rect x="${fmt(100 - collarHalf)}" y="128" width="${fmt(collarHalf * 2)}" height="18" rx="6" fill="${primary}" stroke="${ink}" stroke-width="${palette.strokeWidth}"/>
        <line x1="${fmt(100 - ribOffset)}" y1="131" x2="${fmt(100 - ribOffset)}" y2="143" stroke="${ink}" stroke-opacity="0.38" stroke-width="2"/>
        <line x1="${fmt(100 + ribOffset)}" y1="131" x2="${fmt(100 + ribOffset)}" y2="143" stroke="${ink}" stroke-opacity="0.38" stroke-width="2"/>
      `,
    };
  },

  cardigan: (palette, _isPortraitBust, metrics) => {
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 206 Z" fill="${palette.clothingSecondary}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>
      `,
    };
  },

  hoodie: (palette, _isPortraitBust, metrics) => {
    const drawCord =
      palette.clothingSecondary === '#ffffff' && palette.mode === 'lineSketch'
        ? palette.ink
        : '#ffffff';
    const hoodSpan = 22 * metrics.neckScale;
    const cordX = 9 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - hoodSpan)} 142 C${fmt(100 - hoodSpan)} 155, ${fmt(100 + hoodSpan)} 155, ${fmt(100 + hoodSpan)} 142" fill="none" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>
        <line x1="${fmt(100 - cordX)}" y1="151" x2="${fmt(100 - cordX)}" y2="175" stroke="${drawCord}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
        <line x1="${fmt(100 + cordX)}" y1="151" x2="${fmt(100 + cordX)}" y2="175" stroke="${drawCord}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
      `,
    };
  },

  stripedTee: (palette, _isPortraitBust, metrics) => {
    const span = Math.max(metrics.waistHalf, metrics.shoulderHalf) + 12;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      shortSleeve: true,
      hasTrousers: true,
      torsoFill: '#ffffff',
      sleeveFill: '#ffffff',
      trouserFill: palette.clothingPrimary,
      details: `
        <line x1="${fmt(100 - span)}" y1="163" x2="${fmt(100 + span)}" y2="163" stroke="${palette.clothingPrimary}" stroke-width="5.2"/>
        <line x1="${fmt(100 - span)}" y1="179" x2="${fmt(100 + span)}" y2="179" stroke="${palette.clothingPrimary}" stroke-width="5.2"/>
        <line x1="${fmt(100 - span)}" y1="195" x2="${fmt(100 + span)}" y2="195" stroke="${palette.clothingPrimary}" stroke-width="5.2"/>
        <path d="M${fmt(100 - nHalf)} 140 Q100 151 ${fmt(100 + nHalf)} 140" fill="none" stroke="${palette.ink}" stroke-opacity="0.32" stroke-width="${(palette.detailStrokeWidth * 0.78).toFixed(2)}" stroke-linecap="round"/>
      `,
    };
  },

  trenchCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 278;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    const lapelOut = 14 * metrics.neckScale + 11 * (metrics.shoulderHalf / 32);
    return {
      cut: 'coat',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 174 Z" fill="${secondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L${fmt(100 - lapelOut)} 163 L92 165 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L${fmt(100 + lapelOut)} 163 L108 165 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="174" x2="100" y2="${coatBottom - 4}" stroke="${ink}" stroke-width="${dw}"/>
      `,
    };
  },

  overall: (palette, _isPortraitBust, metrics) => {
    const bibHalf = metrics.waistHalf * 0.89;
    const strapHalf = 8.5 * (metrics.waistHalf / 28);
    const strapLeft = 100 - bibHalf + 2.5;
    const strapRight = 100 + bibHalf - 2.5 - strapHalf;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: '#ffffff',
      sleeveFill: '#ffffff',
      trouserFill: palette.clothingPrimary,
      details: `
        <rect x="${fmt(100 - bibHalf)}" y="166" width="${fmt(bibHalf * 2)}" height="68" rx="4" fill="${palette.clothingPrimary}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
        <rect x="${fmt(strapLeft)}" y="139" width="${fmt(strapHalf)}" height="29" fill="${palette.clothingPrimary}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <rect x="${fmt(strapRight)}" y="139" width="${fmt(strapHalf)}" height="29" fill="${palette.clothingPrimary}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <circle cx="${fmt(strapLeft + strapHalf * 0.5)}" cy="172" r="2" fill="#ffffff"/>
        <circle cx="${fmt(strapRight + strapHalf * 0.5)}" cy="172" r="2" fill="#ffffff"/>
      `,
    };
  },

  mockNeckJacket: (palette, _isPortraitBust, metrics) => {
    const nHalf = 16 * metrics.neckScale;
    const pOut = metrics.waistHalf - 3;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <line x1="100" y1="143" x2="100" y2="230" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <path d="M${fmt(100 - pOut)} 166 L93 166 M107 166 L${fmt(100 + pOut)} 166" stroke="${palette.ink}" stroke-opacity="0.32" stroke-width="${(palette.detailStrokeWidth * 0.8).toFixed(2)}" stroke-linecap="round"/>
      `,
    };
  },

  silkScarfTee: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 150 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="${dw}"/>
        <path d="M${fmt(100 - nHalf * 0.85)} 141 Q100 152 ${fmt(100 + nHalf * 0.85)} 141 L104 156 L96 156 Z" fill="${palette.accessory}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M97 156 L93 175 L100 172 Z" fill="${palette.accessory}" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linejoin="round"/>
        <path d="M103 156 L108 172 L101 170 Z" fill="${palette.accessory}" stroke="${ink}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linejoin="round"/>
      `,
    };
  },
};
