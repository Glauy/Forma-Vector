import { fmt } from '../shared/svgHelpers';
import { renderMamianSkirt, type GarmentBuilder } from './garmentSkinning';

export type EastAsianClothingId =
  | 'mandarinShirt'
  | 'qipaoDress'
  | 'frogButtonCoat'
  | 'songBlazer'
  | 'zenCrossTop'
  | 'inkCardigan'
  | 'cloudCollarVest'
  | 'bambooPolo'
  | 'songBeizi'
  | 'cloudShoulderShawl'
  | 'mamianSet'
  | 'scholarRobe';

export const EAST_ASIAN_GARMENT_BUILDERS: Record<EastAsianClothingId, GarmentBuilder> = {
  mandarinShirt: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="144" x2="100" y2="232" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M94 156 L106 156 M94 172 L106 172 M94 188 L106 188" stroke="${ink}" stroke-width="${dw * 1.1}" stroke-linecap="round"/>
      `,
    };
  },

  qipaoDress: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    const seamX = 100 + metrics.waistHalf * 0.78;
    const midX = 100 + (seamX - 100) * 0.72;
    return {
      cut: 'dress',
      shortSleeve: true,
      hasTrousers: false,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.clothingSecondary,
      coatBottom: 282,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} 228" fill="none" stroke="${palette.clothingSecondary}" stroke-width="${dw * 1.9}" stroke-linecap="round"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} 228" fill="none" stroke="${ink}" stroke-width="${dw * 0.95}" stroke-linecap="round"/>
        <circle cx="${fmt(100 + (seamX - 100) * 0.32)}" cy="148" r="2.2" fill="${ink}"/>
        <circle cx="${fmt(100 + (seamX - 100) * 0.76)}" cy="157" r="2.2" fill="${ink}"/>
        <circle cx="${fmt(seamX)}" cy="169" r="2.2" fill="${ink}"/>
      `,
    };
  },

  frogButtonCoat: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 278;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarinCoat',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="100" y1="144" x2="100" y2="${coatBottom - 4}" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M92 156 Q100 153 108 156" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M92 174 Q100 171 108 174" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M92 192 Q100 189 108 192" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
      `,
    };
  },

  songBlazer: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    const broochX = 100 - Math.min(20, metrics.waistHalf * 0.72);
    return {
      cut: 'fitted',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.clothingPrimary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 164 Z" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L104 178 L104 232" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <circle cx="${fmt(broochX)}" cy="162" r="3.6" fill="${palette.accessory}" stroke="${ink}" stroke-width="${dw * 0.85}"/>
      `,
    };
  },

  zenCrossTop: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 13 * metrics.neckScale;
    return {
      cut: 'fitted',
      shortSleeve: true,
      hasTrousers: true,
      torsoFill: palette.clothingSecondary,
      sleeveFill: palette.clothingSecondary,
      trouserFill: palette.clothingPrimary,
      details: `
        <path d="M${fmt(100 - nHalf - 1)} 140 L105 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L95 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.15}" stroke-linecap="round"/>
      `,
    };
  },

  inkCardigan: (palette, _isPortraitBust, metrics) => {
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
        <path d="M${fmt(100 - nHalf)} 140 Q100 148 ${fmt(100 + nHalf)} 140 L100 198 Z" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <circle cx="100" cy="176" r="2.2" fill="${ink}"/>
        <circle cx="100" cy="194" r="2.2" fill="${ink}"/>
      `,
    };
  },

  cloudCollarVest: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const nHalf = 15 * metrics.neckScale;
    const topJoin = 12 * metrics.neckScale;
    const panelOut = metrics.waistHalf + 4;
    const panelIn = 11 * metrics.neckScale;
    const shX = 100 - (metrics.shoulderHalf * 0.72);
    const shXR = 100 + (metrics.shoulderHalf * 0.72);
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: secondary,
      sleeveFill: secondary,
      trouserFill: primary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <!-- Parametric vest panels wrapping cleanly from sloped shoulders to waist width -->
        <path d="M${fmt(100 - topJoin)} 140 L${fmt(100 - panelIn)} 232 L${fmt(100 - panelOut)} 232 L${fmt(100 - panelOut)} 162 Q${fmt(shX)} 149 ${fmt(100 - topJoin)} 140 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 + topJoin)} 140 L${fmt(100 + panelIn)} 232 L${fmt(100 + panelOut)} 232 L${fmt(100 + panelOut)} 162 Q${fmt(shXR)} 149 ${fmt(100 + topJoin)} 140 Z" fill="${primary}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - panelIn + 1)} 155 L${fmt(100 + panelIn - 1)} 155" stroke="${ink}" stroke-width="${(dw * 0.95).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="100" cy="155" r="2.3" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.3"/>
      `,
    };
  },

  bambooPolo: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const nHalf = 15 * metrics.neckScale;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: palette.clothingPrimary,
      sleeveFill: palette.clothingPrimary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : palette.clothingSecondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 L100 159 L${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="100" y1="159" x2="100" y2="177" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <circle cx="100" cy="166" r="1.9" fill="${palette.clothingSecondary}" stroke="${ink}" stroke-width="1.2"/>
      `,
    };
  },

  songBeizi: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 276;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const innerFill = palette.mode === 'lineSketch' ? '#ffffff' : secondary;
    const camiHalf = 9 * metrics.neckScale;
    const lapelX = 12 * metrics.neckScale;
    return {
      cut: 'coat',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      coatBottom,
      details: `
        <rect x="${fmt(100 - camiHalf)}" y="140" width="${fmt(camiHalf * 2)}" height="${coatBottom - 142}" fill="${innerFill}" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M${fmt(100 - lapelX)} 140 L${fmt(100 - lapelX + 2)} ${coatBottom - 2}" fill="none" stroke="${secondary}" stroke-width="${dw * 2.1}"/>
        <path d="M${fmt(100 + lapelX)} 140 L${fmt(100 + lapelX - 2)} ${coatBottom - 2}" fill="none" stroke="${secondary}" stroke-width="${dw * 2.1}"/>
        <path d="M${fmt(100 - lapelX)} 140 L${fmt(100 - lapelX + 2)} ${coatBottom - 2} M${fmt(100 + lapelX)} 140 L${fmt(100 + lapelX - 2)} ${coatBottom - 2}" fill="none" stroke="${ink}" stroke-width="${dw * 0.92}"/>
        <path d="M${fmt(100 - camiHalf)} 165 L${fmt(100 + camiHalf)} 165" stroke="${ink}" stroke-width="${(dw * 0.9).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="100" cy="165" r="2.2" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.2"/>
      `,
    };
  },

  cloudShoulderShawl: (palette, _isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const secondary = palette.clothingSecondary;
    const cloudFill = palette.mode === 'lineSketch' ? '#ffffff' : secondary;
    const nHalf = 15 * metrics.neckScale;
    const span = Math.min(28, metrics.shoulderHalf * 0.82);
    const innerL = 100 - span * 0.36;
    const innerR = 100 + span * 0.36;
    return {
      cut: 'mandarin',
      hasTrousers: true,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: palette.mode === 'characterColor' ? '#1e293b' : secondary,
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M${fmt(100 - nHalf + 1)} 141 C${fmt(100 - span * 0.84)} 145, ${fmt(100 - span)} 153, ${fmt(100 - span * 0.94)} 160 C${fmt(100 - span * 0.72)} 163, ${fmt(innerL - 3)} 161, ${fmt(innerL)} 166 C95 172, 105 172, ${fmt(innerR)} 166 C${fmt(innerR + 3)} 161, ${fmt(100 + span * 0.72)} 163, ${fmt(100 + span * 0.94)} 160 C${fmt(100 + span)} 153, ${fmt(100 + span * 0.84)} 145, ${fmt(100 + nHalf - 1)} 141 Q100 146 ${fmt(100 - nHalf + 1)} 141 Z" fill="${cloudFill}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <circle cx="100" cy="156" r="2.5" fill="${palette.accessory}" stroke="${ink}" stroke-width="1.2"/>
        <line x1="100" y1="170" x2="100" y2="230" stroke="${ink}" stroke-opacity="0.65" stroke-width="${(dw * 0.85).toFixed(2)}"/>
      `,
    };
  },

  mamianSet: (palette, isPortraitBust, metrics) => {
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const topFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const skirtFill = palette.clothingPrimary;
    const trimFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const nHalf = 15 * metrics.neckScale;
    const seamX = 100 + metrics.waistHalf * 0.72;
    const midX = 100 + (seamX - 100) * 0.52;
    const wSpan = metrics.waistHalf + 4;
    return {
      cut: 'mandarin',
      hasTrousers: false,
      torsoFill: topFill,
      sleeveFill: topFill,
      trouserFill: skirtFill,
      skirtOverlay: isPortraitBust
        ? undefined
        : (rig, pal) => renderMamianSkirt(rig, skirtFill, trimFill, pal),
      details: `
        <path d="M${fmt(100 - nHalf)} 140 Q100 146 ${fmt(100 + nHalf)} 140" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M100 144 C${fmt(midX)} 150, ${fmt(seamX - 2)} 158, ${fmt(seamX)} 172 L${fmt(seamX)} 218" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <path d="M97 148 L104 148 M${fmt(seamX - 9)} 156 L${fmt(seamX - 2)} 156" stroke="${ink}" stroke-width="${dw * 0.9}" stroke-linecap="round"/>
        ${
          isPortraitBust
            ? `<rect x="${fmt(100 - wSpan)}" y="210" width="${fmt(wSpan * 2)}" height="24" fill="${skirtFill}" stroke="${ink}" stroke-width="${dw * 0.9}"/>`
            : `<line x1="${fmt(100 - wSpan)}" y1="227" x2="${fmt(100 + wSpan)}" y2="227" stroke="${trimFill}" stroke-width="2.4" stroke-linecap="round"/>`
        }
      `,
    };
  },

  scholarRobe: (palette, isPortraitBust, metrics) => {
    const coatBottom = isPortraitBust ? 232 : 282;
    const dw = palette.detailStrokeWidth;
    const ink = palette.ink;
    const primary = palette.clothingPrimary;
    const trim = palette.mode === 'lineSketch' ? '#ffffff' : palette.clothingSecondary;
    const nHalf = 13 * metrics.neckScale;
    const sashHalf = metrics.waistHalf + 4;
    return {
      cut: 'hanfuRobe',
      hasTrousers: false,
      torsoFill: primary,
      sleeveFill: primary,
      trouserFill: primary,
      coatBottom,
      details: `
        <path d="M${fmt(100 - nHalf + 1)} 140 L100 158 L${fmt(100 + nHalf - 1)} 140 Z" fill="${trim}" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linejoin="round"/>
        <path d="M${fmt(100 - nHalf - 1)} 140 L108 178 L108 ${coatBottom - 2}" fill="none" stroke="${ink}" stroke-width="${dw * 1.1}" stroke-linecap="round"/>
        <path d="M${fmt(100 + nHalf + 1)} 140 L99 164" fill="none" stroke="${ink}" stroke-width="${dw * 1.05}" stroke-linecap="round"/>
        <rect x="${fmt(100 - sashHalf)}" y="196" width="${fmt(sashHalf * 2)}" height="7" rx="2" fill="${trim}" stroke="${ink}" stroke-width="${dw * 0.85}"/>
        <path d="M96 203 L93 229 M104 203 L107 226" fill="none" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>
      `,
    };
  },
};
