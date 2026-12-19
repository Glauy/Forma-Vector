import type { AccessoryStyleId, CharacterPalette } from '../types';

export type HairOrnamentId = Extract<
  AccessoryStyleId,
  'jadeHairpin' | 'jadeCrown' | 'pearlHaircomb' | 'floralHairClip' | 'silkRibbon'
>;

export interface LayeredHeadAccessoryRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront?: (palette: CharacterPalette) => string;
}

export const HAIR_ORNAMENT_RENDERERS: Record<HairOrnamentId, LayeredHeadAccessoryRenderer> = {
  jadeHairpin: {
    // Shaft tucks physically BEHIND the hair crown silhouette (never pasted over forehead highlight!)
    renderBack: (palette) => `
      <line x1="104" y1="50" x2="145" y2="25" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.96).toFixed(2)}" stroke-linecap="round"/>
    `,
    renderFront: (palette) => {
      const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
      const tasselFill = palette.mode === 'lineSketch' ? palette.ink : palette.accessory;
      return `
        <circle cx="145" cy="25" r="3.9" fill="${accFill}" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.78).toFixed(2)}"/>
        <circle cx="145" cy="31" r="2.1" fill="#ffffff" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.65).toFixed(2)}"/>
        <line x1="145" y1="33" x2="145" y2="43" stroke="${tasselFill}" stroke-width="2.1" stroke-linecap="round"/>
      `;
    },
  },

  jadeCrown: {
    // 素银玉冠发箍: Graceful arched top crown band + jade finial tucked into crown center
    renderBack: (palette) => `
      <path d="M84 40 L87 28 L113 28 L116 40 Z" fill="${palette.mode === 'lineSketch' ? '#ffffff' : '#e2e8f0'}" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.88).toFixed(2)}" stroke-linejoin="round"/>
      <line x1="80" y1="33" x2="120" y2="33" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.9).toFixed(2)}" stroke-linecap="round"/>
    `,
    renderFront: (palette) => {
      const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
      return `
        <path d="M77 40 Q100 30 123 40" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.9).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="100" cy="32.5" r="3.4" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
      `;
    },
  },

  pearlHaircomb: {
    // 珍珠发梳: Delicate curved comb nestled along upper-right crown sweep
    renderFront: (palette) => {
      const ink = palette.ink;
      const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
      return `
        <g>
          <path d="M119 42 Q128 45 133 54" fill="none" stroke="${accFill}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M119 42 Q128 45 133 54" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="120" cy="41.5" r="2.3" fill="#ffffff" stroke="${ink}" stroke-width="1.5"/>
          <circle cx="125" cy="44" r="2.5" fill="#ffffff" stroke="${ink}" stroke-width="1.5"/>
          <circle cx="129.5" cy="48" r="2.4" fill="#ffffff" stroke="${ink}" stroke-width="1.5"/>
          <circle cx="132.5" cy="52.5" r="2.2" fill="#ffffff" stroke="${ink}" stroke-width="1.5"/>
        </g>
      `;
    },
  },

  floralHairClip: {
    renderFront: (palette) => {
      const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
      return `
        <g transform="translate(131, 56)">
          <circle cx="-3.5" cy="-2" r="3.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
          <circle cx="3.5" cy="-2" r="3.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
          <circle cx="0" cy="-5" r="3.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
          <circle cx="0" cy="2" r="3.6" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
          <circle cx="0" cy="-1.5" r="2.0" fill="#fef3c7" stroke="${palette.ink}" stroke-width="1.2"/>
        </g>
      `;
    },
  },

  silkRibbon: {
    renderFront: (palette) => {
      const accFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
      const tailColor = palette.mode === 'lineSketch' ? palette.ink : accFill;
      return `
        <g transform="translate(128, 49) rotate(18)">
          <path d="M0 0 L-8 -4 L-6 4 Z" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M0 0 L8 -4 L6 4 Z" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M-1 2 Q-4 11 -6 17" fill="none" stroke="${tailColor}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M1 2 Q5 11 7 17" fill="none" stroke="${tailColor}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="2.1" fill="${accFill}" stroke="${palette.ink}" stroke-width="1.6"/>
        </g>
      `;
    },
  },
};
