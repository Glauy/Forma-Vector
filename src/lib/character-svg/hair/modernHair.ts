import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
  type HairLayerRenderer,
} from './hairHelpers';

export type ModernHairStyleId =
  | 'curlyCrop'
  | 'neatPart'
  | 'bobCut'
  | 'longFlow'
  | 'highBun'
  | 'messyFringe'
  | 'wolfMullet'
  | 'slickBack'
  | 'twinBuns'
  | 'frenchCurly'
  | 'texturedQuiff'
  | 'buzzFade';

export const MODERN_HAIR_RENDERERS: Record<ModernHairStyleId, HairLayerRenderer> = {
  curlyCrop: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <path d="M63 85 C56 71, 60 54, 72 48 C77 35, 92 31, 103 36 C116 30, 133 38, 135 53 C144 61, 142 75, 137 85 L134 89 C133 74, 127 65, 117 64 C109 67, 102 62, 94 66 C85 68, 79 62, 72 67 C67 73, 66 80, 65 89 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${highlightArc('M83 45 C90 40, 100 41, 106 46', palette)}
      `;
    },
  },

  neatPart: {
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <path d="M64 89 C61 77, 61 52, 78 39 C96 32, 122 36, 134 52 C140 61, 139 76, 136 89 L133 88 C132 71, 125 60, 111 58 C98 57, 88 64, 79 61 C72 65, 67 74, 66 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M79 61 C84 53, 91 49, 98 47', palette, 0.3)}
        ${highlightArc('M84 48 C94 44, 108 44, 118 49', palette)}
      `;
    },
  },

  bobCut: {
    renderBack: (palette) => `
      <path d="M57 84 C53 112, 57 136, 68 144 C78 148, 122 148, 132 144 C143 136, 147 112, 143 84 C139 49, 122 35, 100 35 C78 35, 61 49, 57 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 87 C61 51, 79 36, 100 36 C121 36, 139 51, 139 87 C134 70, 123 60, 106 58 Q101 58 100 61 Q99 58 94 58 C77 60, 66 70, 61 87 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 47 C92 43, 108 43, 118 47', palette)}
    `,
  },

  longFlow: {
    renderBack: (palette) => `
      <path d="M53 84 C44 114, 51 136, 46 158 C43 173, 50 185, 58 190 L142 190 C150 185, 157 173, 154 158 C149 136, 156 114, 147 84 C143 47, 124 34, 100 34 C76 34, 57 47, 53 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M56 130 C52 148, 56 168, 59 183', palette)}
      ${strandLine('M144 130 C148 148, 144 168, 141 183', palette)}
    `,
    renderFront: (palette) => `
      <path d="M61 88 C61 50, 79 35, 100 35 C121 35, 139 50, 139 88 C134 70, 123 59, 106 57 Q101 57 100 60.5 Q99 57 94 57 C77 59, 66 70, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
    `,
  },

  highBun: {
    renderBack: (palette) => `
      <path d="M84 36 C81 20, 91 14, 102 15 C115 15, 124 23, 120 38 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${hairTie(102, 36, 24, 5, 2, palette)}
      ${highlightArc('M92 22 C99 18, 108 19, 113 24', palette)}
    `,
    renderFront: (palette) => `
      <path d="M64 87 C62 72, 63 50, 78 40 C92 35, 108 35, 122 40 C137 50, 138 72, 136 87 L133 85 C130 67, 118 57, 100 57 C82 57, 70 67, 67 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
    `,
  },

  messyFringe: {
    renderFront: (palette) => `
      <path d="M62 87 C59 55, 76 36, 100 36 C124 36, 141 55, 138 87 L134 86 C132 73, 128 65, 123 61 C122 68, 118 72, 112 72 C110 66, 107 62, 104 60 C101 68, 95 72, 88 71 C86 66, 84 62, 81 60 C76 66, 70 72, 66 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M83 47 C92 43, 108 43, 117 47', palette)}
    `,
  },

  wolfMullet: {
    renderBack: (palette) => `
      <path d="M55 88 C49 116, 51 144, 59 156 L72 143 L80 151 L120 151 L128 143 L141 156 C149 144, 151 116, 145 88 C141 51, 122 36, 100 36 C78 36, 59 51, 55 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 88 C59 52, 76 36, 100 36 C124 36, 141 52, 139 88 L134 95 C132 76, 127 65, 120 61 C117 69, 111 72, 105 63 C102 68, 98 68, 95 63 C89 72, 83 69, 80 61 C73 65, 68 76, 66 95 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  slickBack: {
    renderFront: (palette) => `
      <path d="M64 86 C62 54, 76 36, 100 36 C124 36, 138 54, 136 86 L133 85 C130 62, 117 51, 100 53 C83 51, 70 62, 67 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M85 45 C93 48, 107 48, 115 45', palette, 0.24)}
      ${highlightArc('M84 44 C94 41, 108 41, 118 45', palette)}
    `,
  },

  twinBuns: {
    renderBack: (palette) => `
      <ellipse cx="62" cy="45" rx="14.5" ry="13" transform="rotate(-18 62 45)" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
      <ellipse cx="138" cy="45" rx="14.5" ry="13" transform="rotate(18 138 45)" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
      ${highlightArc('M55 39 C60 35, 66 36, 70 40', palette)}
      ${highlightArc('M130 40 C134 36, 140 35, 145 39', palette)}
    `,
    renderFront: (palette) => `
      <path d="M63 85 C63 52, 79 37, 100 37 C121 37, 137 52, 137 85 C130 66, 117 58, 105 59 Q101 59 100 62 Q99 59 95 59 C83 58, 70 66, 63 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M84 47 C92 43, 108 43, 116 47', palette)}
    `,
  },

  frenchCurly: {
    renderBack: (palette) => `
      <path d="M56 80 C47 92, 48 108, 54 118 C48 129, 53 144, 65 147 L135 147 C147 144, 152 129, 146 118 C152 108, 153 92, 144 80 C142 48, 124 34, 100 34 C76 34, 58 48, 56 80 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 86 C55 72, 58 51, 74 42 C86 33, 114 33, 126 42 C142 51, 145 72, 139 86 C135 72, 128 65, 120 66 C115 60, 107 68, 100 63 C93 68, 85 60, 80 66 C72 65, 65 72, 61 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 44 C91 39, 109 39, 118 44', palette)}
    `,
  },

  texturedQuiff: {
    renderFront: (palette) => `
      <path d="M64 87 C61 71, 63 51, 75 43 C84 30, 109 27, 126 37 C138 45, 140 66, 136 87 L133 85 C132 69, 125 58, 113 56 C102 55, 92 60, 81 55 C72 60, 68 71, 66 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M85 45 C95 39, 108 40, 118 47', palette, 0.28)}
      ${highlightArc('M89 39 C99 35, 112 36, 120 42', palette)}
    `,
  },

  buzzFade: {
    renderFront: (palette) => `
      <path d="M65 81 C65 51, 80 39, 100 39 C120 39, 135 51, 135 81 C132 64, 122 54, 100 54 C78 54, 68 64, 65 81 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M84 46 C94 43, 106 43, 116 46', palette)}
    `,
  },
};
