import {
  cheekWisps,
  hairTie,
  highlightArc,
  strandLine,
  type HairLayerRenderer,
} from './hairHelpers';

export type EastAsianHairStyleId =
  | 'silkLong'
  | 'cloudChignon'
  | 'himeCut'
  | 'airBangsBob'
  | 'bambooHalfUp'
  | 'scholarPart'
  | 'inkCrop'
  | 'osmanthusBun'
  | 'wavyCurtain'
  | 'highSwordPonytail'
  | 'republicanWave'
  | 'sideBraided'
  | 'gentlemanTopknot'
  | 'lowPonytail'
  | 'mingSideBun'
  | 'modernMulletCrop';

export const EAST_ASIAN_HAIR_RENDERERS: Record<EastAsianHairStyleId, HairLayerRenderer> = {
  silkLong: {
    renderBack: (palette) => `
      <path d="M56 83 C51 118, 52 158, 57 188 C74 191, 126 191, 143 188 C148 158, 149 118, 144 83 C140 47, 122 35, 100 35 C78 35, 60 47, 56 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M60 124 C58 148, 59 168, 61 183', palette)}
      ${strandLine('M140 124 C142 148, 141 168, 139 183', palette)}
    `,
    renderFront: (palette) => `
      <path d="M61 88 C62 50, 79 36, 100 36 C121 36, 138 50, 139 88 C133 67, 120 57, 105 56 Q101 56 100 59.5 Q99 56 95 56 C80 57, 67 67, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
    `,
  },

  cloudChignon: {
    renderBack: (palette) => {
      const sw = palette.strokeWidth;
      return `
        <!-- Continuous nape hair mass connecting seamlessly into sculpted low side chignon (zero floating detached chunks!) -->
        <path d="M58 84 C55 106, 62 124, 78 134 C88 139, 110 139, 122 135 C131 143, 146 139, 148 126 C150 115, 143 107, 142 96 C143 89, 142 84, 142 84 C139 49, 122 36, 100 36 C78 36, 61 49, 58 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${strandLine('M127 120 C134 119, 140 124, 138 131', palette)}
        ${hairTie(126, 120, 7, 12, -24, palette)}
      `;
    },
    renderFront: (palette) => `
      <path d="M63 86 C62 52, 79 37, 100 37 C121 37, 138 52, 137 86 C132 68, 121 58, 105 56.5 Q101 56.5 100 59.8 Q99 56.5 95 56.5 C79 58, 68 68, 63 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  himeCut: {
    renderBack: (palette) => `
      <path d="M55 83 C50 119, 51 158, 56 186 C74 189, 126 189, 144 186 C149 158, 150 119, 145 83 C141 47, 122 35, 100 35 C78 35, 59 47, 55 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M60 132 C58 154, 59 170, 61 182', palette)}
      ${strandLine('M140 132 C142 154, 141 170, 139 182', palette)}
    `,
    renderFront: (palette) => `
      <path d="M61 88 C61 50, 79 36, 100 36 C121 36, 139 50, 139 88 C139 102, 136 113, 131 116 C129 105, 129 82, 126 65 C119 62, 112 65, 106 65 Q101 65 100 60 Q99 65 94 65 C88 65, 81 62, 74 65 C71 82, 71 105, 69 116 C64 113, 61 102, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M85 57 Q86 64 87 68', palette, 0.45)}
      ${strandLine('M115 57 Q114 64 113 68', palette, 0.45)}
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  airBangsBob: {
    renderBack: (palette) => `
      <path d="M59 83 C55 110, 58 131, 69 139 C80 143, 120 143, 131 139 C142 131, 145 110, 141 83 C138 49, 121 35, 100 35 C79 35, 62 49, 59 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M62 85 C62 51, 79 36, 100 36 C121 36, 138 51, 138 85 C132 67, 121 57, 100 57 C79 57, 68 67, 62 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <path d="M81 56 Q82 65 84 69 M93 55 Q94 65 95 70 M107 55 Q106 65 105 70 M119 56 Q118 65 116 69" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.88).toFixed(2)}" stroke-linecap="round"/>
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  bambooHalfUp: {
    renderBack: (palette) => `
      <path d="M87 38 C86 24, 93 19, 100 19 C107 19, 114 24, 113 38 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${hairTie(100, 36, 20, 4.5, 0, palette)}
      <path d="M57 84 C52 117, 53 152, 60 178 C75 181, 125 181, 140 178 C147 152, 148 117, 143 84 C139 49, 122 35, 100 35 C78 35, 61 49, 57 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M62 128 C60 146, 61 163, 63 174', palette)}
      ${strandLine('M138 128 C140 146, 139 163, 137 174', palette)}
    `,
    renderFront: (palette) => `
      <path d="M62 86 C62 51, 79 36, 100 36 C121 36, 138 51, 138 86 C132 66, 119 57, 105 57 Q101 57 100 60 Q99 57 95 57 C81 57, 68 66, 62 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M84 46 C92 42, 108 42, 116 46', palette)}
    `,
  },

  scholarPart: {
    renderFront: (palette) => `
      <path d="M64 89 C62 75, 62 51, 79 38 C98 33, 122 37, 134 52 C139 62, 138 76, 136 89 L133 88 C131 70, 122 58, 105 57 C93 57, 84 65, 78 60 C72 66, 67 74, 66 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M78 60 C84 52, 92 47, 100 45', palette, 0.28)}
      ${highlightArc('M83 48 C93 44, 106 44, 116 48', palette)}
    `,
  },

  inkCrop: {
    renderFront: (palette) => `
      <path d="M63 87 C61 73, 62 51, 77 39 C92 33, 114 33, 127 42 C139 51, 140 72, 137 87 L134 86 C132 72, 128 65, 123 62 C121 68, 117 70, 112 69 C110 63, 107 60, 104 59 C100 67, 94 70, 88 68 C85 63, 83 60, 79 60 C74 65, 68 73, 66 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  osmanthusBun: {
    renderBack: (palette) => `
      <path d="M50 47 C43 37, 51 25, 63 29 C70 31, 74 39, 71 48 C65 55, 55 54, 50 47 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <path d="M150 47 C157 37, 149 25, 137 29 C130 31, 126 39, 129 48 C135 55, 145 54, 150 47 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M55 41 C58 36, 64 36, 67 42', palette)}
      ${strandLine('M145 41 C142 36, 136 36, 133 42', palette)}
      ${hairTie(66, 47, 15, 4.2, -38, palette)}
      ${hairTie(134, 47, 15, 4.2, 38, palette)}
    `,
    renderFront: (palette) => `
      <path d="M63 85 C62 52, 79 37, 100 37 C121 37, 138 52, 137 85 C131 67, 119 59, 105 59 Q101 59 100 62 Q99 59 95 59 C81 59, 69 67, 63 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M84 46 C92 42, 108 42, 116 46', palette)}
    `,
  },

  wavyCurtain: {
    renderBack: (palette) => `
      <path d="M54 84 C47 110, 52 135, 48 156 C46 171, 52 184, 61 189 L139 189 C148 184, 154 171, 152 156 C148 135, 153 110, 146 84 C142 48, 123 35, 100 35 C77 35, 58 48, 54 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M56 124 C52 142, 56 162, 60 180', palette)}
      ${strandLine('M144 124 C148 142, 144 162, 140 180', palette)}
    `,
    renderFront: (palette) => `
      <path d="M61 88 C61 50, 79 36, 100 36 C121 36, 139 50, 139 88 C136 99, 132 107, 128 112 C129 94, 129 73, 114 63 C106 59, 102 60, 100 62.5 C98 60, 94 59, 86 63 C71 73, 71 94, 72 112 C68 107, 64 99, 61 88 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${highlightArc('M82 46 C92 42, 108 42, 118 46', palette)}
    `,
  },

  highSwordPonytail: {
    renderBack: (palette) => `
      <path d="M98 34 C104 18, 126 18, 136 38 C147 60, 147 104, 136 146 C130 132, 126 112, 124 88 C122 65, 113 42, 98 34 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M114 31 C129 49, 136 86, 133 128', palette)}
      ${hairTie(105, 31, 14, 5, -24, palette)}
    `,
    renderFront: (palette) => `
      <path d="M64 85 C63 52, 79 37, 100 37 C121 37, 137 52, 136 85 C130 65, 116 54, 100 54 C84 54, 70 65, 64 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      <path d="M67 82 C65 95, 66 106, 70 114" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.85).toFixed(2)}" stroke-linecap="round"/>
      <path d="M133 82 C135 95, 134 106, 130 114" fill="none" stroke="${palette.ink}" stroke-width="${(palette.strokeWidth * 0.85).toFixed(2)}" stroke-linecap="round"/>
      ${highlightArc('M84 45 C93 42, 107 42, 116 45', palette)}
    `,
  },

  republicanWave: {
    renderBack: (palette) => `
      <path d="M57 83 C54 106, 58 125, 67 132 C78 136, 122 136, 133 132 C142 125, 146 106, 143 83 C139 49, 122 35, 100 35 C78 35, 61 49, 57 83 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M62 86 C61 52, 78 36, 102 36 C123 36, 139 52, 138 86 C133 68, 122 57, 106 57 C95 57, 89 64, 79 65 C71 66, 66 74, 62 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M75 63 C85 55, 96 51, 105 46', palette, 0.3)}
      ${highlightArc('M86 46 C96 42, 110 43, 119 48', palette)}
    `,
  },

  sideBraided: {
    renderBack: (palette) => `
      <path d="M59 84 C58 106, 60 124, 68 132 C80 137, 120 137, 132 132 C140 124, 142 106, 141 84 C138 49, 121 35, 100 35 C79 35, 62 49, 59 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => {
      const sw = palette.strokeWidth;
      const fill = palette.hair;
      const ink = palette.ink;
      return `
        <path d="M62 86 C62 51, 79 36, 100 36 C121 36, 138 51, 138 86 C131 66, 119 57, 105 57 Q101 57 100 60 Q99 57 95 57 C81 57, 69 66, 62 86 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g>
          <ellipse cx="68" cy="116" rx="5.4" ry="6.2" transform="rotate(-10 68 116)" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}"/>
          <ellipse cx="70" cy="126" rx="5.2" ry="6.0" transform="rotate(8 70 126)" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}"/>
          <ellipse cx="69" cy="136" rx="4.9" ry="5.8" transform="rotate(-8 69 136)" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}"/>
          <ellipse cx="71" cy="146" rx="4.5" ry="5.5" transform="rotate(8 71 146)" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.92).toFixed(2)}"/>
          <path d="M67 154 C69 162, 74 166, 75 162 C76 157, 75 153, 73 151 Z" fill="${fill}" stroke="${ink}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linejoin="round"/>
          ${hairTie(71, 152, 10, 4, 4, palette)}
        </g>
        ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
      `;
    },
  },

  gentlemanTopknot: {
    renderBack: (palette) => `
      <path d="M88 37 C88 22, 94 18, 100 18 C106 18, 112 22, 112 37 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${hairTie(100, 36, 18, 4.5, 0, palette)}
      ${highlightArc('M95 24 C98 21, 103 21, 106 24', palette)}
    `,
    renderFront: (palette) => `
      <path d="M64 85 C63 54, 78 37, 100 37 C122 37, 137 54, 136 85 L133 84 C131 63, 117 53, 100 54 C83 53, 69 63, 67 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M84 46 C93 48, 107 48, 116 46', palette, 0.24)}
      ${highlightArc('M84 44 C94 41, 106 41, 116 44', palette)}
    `,
  },

  lowPonytail: {
    renderBack: (palette) => `
      <!-- Continuous nape drape + low ponytail sweeping cleanly past right collarbone -->
      <path d="M60 84 C58 106, 65 123, 80 130 L114 130 C123 144, 128 164, 130 180 C139 176, 144 165, 142 150 C139 130, 131 118, 126 112 C136 104, 141 94, 140 84 C137 49, 121 35, 100 35 C79 35, 62 49, 60 84 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M123 125 C132 140, 135 157, 134 173', palette)}
      ${hairTie(117, 121, 11, 5, -32, palette)}
    `,
    renderFront: (palette) => `
      <path d="M62 86 C62 51, 79 36, 100 36 C121 36, 138 51, 138 86 C132 67, 119 57, 105 57 Q101 57 100 60 Q99 57 95 57 C81 57, 68 67, 62 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },

  mingSideBun: {
    renderBack: (palette) => `
      <!-- Classic Neo-Chinese sculpted double ear-level cloud buns & continuous nape base -->
      <path d="M56 85 C46 93, 46 113, 56 122 C63 128, 72 130, 82 132 L118 132 C128 130, 137 128, 144 122 C154 113, 154 93, 144 85 C140 49, 122 36, 100 36 C78 36, 60 49, 56 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${strandLine('M55 100 C51 106, 52 114, 58 118', palette)}
      ${strandLine('M145 100 C149 106, 148 114, 142 118', palette)}
      ${hairTie(60, 108, 10, 4.5, 58, palette)}
      ${hairTie(140, 108, 10, 4.5, -58, palette)}
    `,
    renderFront: (palette) => `
      <!-- Graceful oblique willow-leaf bangs sweep -->
      <path d="M62 85 C62 51, 79 36, 100 36 C121 36, 138 51, 138 85 C132 68, 121 58, 107 57 C95 57, 86 64, 75 66 C69 71, 65 77, 62 85 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M84 46 C94 42, 108 42, 118 46', palette)}
    `,
  },

  modernMulletCrop: {
    renderBack: (palette) => `
      <path d="M56 86 C52 110, 52 134, 60 148 C68 144, 76 141, 84 146 L116 146 C124 141, 132 144, 140 148 C148 134, 148 110, 144 86 C140 50, 122 35, 100 35 C78 35, 60 50, 56 86 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    `,
    renderFront: (palette) => `
      <path d="M61 87 C60 52, 77 36, 100 36 C123 36, 140 52, 139 87 C134 73, 128 65, 119 62 C113 66, 107 65, 103 60 C100 65, 94 67, 88 63 C81 66, 75 65, 71 61 C66 68, 64 76, 61 87 Z" fill="${palette.hair}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
      ${cheekWisps(palette)}
      ${highlightArc('M83 46 C92 42, 108 42, 117 46', palette)}
    `,
  },
};
