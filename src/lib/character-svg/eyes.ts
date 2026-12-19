import type { BrowStyleId, CharacterPalette, EyeStyleId } from './types';

export function renderEyes(variant: EyeStyleId, palette: CharacterPalette): string {
  const ink = palette.ink;
  const sw = palette.detailStrokeWidth;
  const isSketch = palette.mode === 'lineSketch';

  switch (variant) {
    case 'gentleSmile':
      return `
        <path d="M79.5 88 C82 83, 88 83, 90.5 88" fill="none" stroke="${ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
        <path d="M109.5 88 C112 83, 118 83, 120.5 88" fill="none" stroke="${ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
      `;

    case 'crescentSmile':
      return `
        <path d="M79 87.2 C82.2 83.8, 87.8 83.8, 91 87.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linecap="round"/>
        <path d="M109 87.2 C112.2 83.8, 117.8 83.8, 121 87.2" fill="none" stroke="${ink}" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-linecap="round"/>
      `;

    case 'phoenixSlant':
      return `
        <!-- Refined graceful phoenix-almond eyes with soft lifted upper lash & luminous pupil (zero caricature) -->
        <path d="M76.5 84.8 C80.5 82.8, 87.2 83.0, 91.2 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="85.2" cy="87.2" r="3.2" fill="${ink}"/>
        ${!isSketch ? `<circle cx="86.2" cy="86.0" r="1.05" fill="#ffffff"/>` : ''}
        <path d="M123.5 84.8 C119.5 82.8, 112.8 83.0, 108.8 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="114.8" cy="87.2" r="3.2" fill="${ink}"/>
        ${!isSketch ? `<circle cx="115.8" cy="86.0" r="1.05" fill="#ffffff"/>` : ''}
      `;

    case 'almondLuminous':
      return `
        <path d="M78.5 85.4 C82.2 82.0, 88.0 82.2, 91.2 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="85" cy="87.4" r="3.6" fill="${ink}"/>
        <circle cx="86.2" cy="86.0" r="1.2" fill="#ffffff"/>
        <path d="M121.5 85.4 C117.8 82.0, 112.0 82.2, 108.8 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.05).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="115" cy="87.4" r="3.6" fill="${ink}"/>
        <circle cx="116.2" cy="86.0" r="1.2" fill="#ffffff"/>
      `;

    case 'sereneClear':
      return `
        <path d="M79 85.4 Q85 83.2 91 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="85" cy="87.6" r="3.0" fill="${ink}"/>
        ${!isSketch ? `<circle cx="85.9" cy="86.5" r="0.95" fill="#ffffff"/>` : ''}
        <path d="M121 85.4 Q115 83.2 109 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="115" cy="87.6" r="3.0" fill="${ink}"/>
        ${!isSketch ? `<circle cx="115.9" cy="86.5" r="0.95" fill="#ffffff"/>` : ''}
      `;

    case 'softDusk':
      return `
        <path d="M79.2 85.6 C82.5 82.8, 87.5 82.8, 90.8 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.0).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="85" cy="87.6" r="3.1" fill="${ink}"/>
        <circle cx="86" cy="86.4" r="1.0" fill="#ffffff"/>
        <path d="M81.5 91.5 Q85 92.6 88.5 91.5" fill="none" stroke="${ink}" stroke-opacity="0.32" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
        <path d="M109.2 85.6 C112.5 82.8, 117.5 82.8, 120.8 85.6" fill="none" stroke="${ink}" stroke-width="${(sw * 1.0).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="115" cy="87.6" r="3.1" fill="${ink}"/>
        <circle cx="116" cy="86.4" r="1.0" fill="#ffffff"/>
        <path d="M111.5 91.5 Q115 92.6 118.5 91.5" fill="none" stroke="${ink}" stroke-opacity="0.32" stroke-width="${(sw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      `;

    case 'sparkleOval':
      return `
        <ellipse cx="85" cy="87" rx="3.4" ry="4.5" fill="${ink}"/>
        <ellipse cx="115" cy="87" rx="3.4" ry="4.5" fill="${ink}"/>
        <circle cx="86.2" cy="85.4" r="1.2" fill="#ffffff"/>
        <circle cx="116.2" cy="85.4" r="1.2" fill="#ffffff"/>
      `;

    case 'sideGlance':
      return `
        <ellipse cx="85" cy="87" rx="4.2" ry="3.5" fill="#ffffff" stroke="${ink}" stroke-width="2.1"/>
        <circle cx="86.5" cy="87" r="2.0" fill="${ink}"/>
        <ellipse cx="115" cy="87" rx="4.2" ry="3.5" fill="#ffffff" stroke="${ink}" stroke-width="2.1"/>
        <circle cx="116.5" cy="87" r="2.0" fill="${ink}"/>
      `;

    case 'relaxedLids':
      return `
        <path d="M79 85.8 Q85 84.2 91 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.04).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="85" cy="88.3" r="2.8" fill="${ink}"/>
        <path d="M109 85.8 Q115 84.2 121 85.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.04).toFixed(2)}" stroke-linecap="round"/>
        <circle cx="115" cy="88.3" r="2.8" fill="${ink}"/>
      `;

    case 'wink':
      return `
        <circle cx="85" cy="87" r="3.2" fill="${ink}"/>
        <circle cx="86" cy="85.8" r="1.0" fill="#ffffff"/>
        <path d="M110 88 C112 83, 118 83, 120 88" fill="none" stroke="${ink}" stroke-width="${(sw * 1.12).toFixed(2)}" stroke-linecap="round"/>
      `;

    case 'wideCurious':
      return `
        <circle cx="85" cy="87" r="3.9" fill="${ink}"/>
        <circle cx="115" cy="87" r="3.9" fill="${ink}"/>
        <circle cx="86.2" cy="85.5" r="1.25" fill="#ffffff"/>
        <circle cx="116.2" cy="85.5" r="1.25" fill="#ffffff"/>
      `;

    case 'calmDots':
    default:
      return `
        <circle cx="85" cy="87" r="3.1" fill="${ink}"/>
        <circle cx="115" cy="87" r="3.1" fill="${ink}"/>
      `;
  }
}

export function renderBrows(variant: BrowStyleId, palette: CharacterPalette): string {
  const ink = palette.ink;
  const sw = palette.detailStrokeWidth;
  switch (variant) {
    case 'raisedCurious':
      return `
        <path d="M78 76 C82 72, 88 72, 92 75" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <path d="M108 73 C112 69, 118 69, 122 73" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
      `;
    case 'straightCalm':
      return `
        <path d="M78 76 Q85 75.2 92 76" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
        <path d="M108 76 Q115 75.2 122 76" fill="none" stroke="${ink}" stroke-width="${(sw * 1.02).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'thickNatural':
      return `
        <path d="M77 76 C82 73, 88 73, 92 75" fill="none" stroke="${ink}" stroke-width="${(sw * 1.35).toFixed(2)}" stroke-linecap="round"/>
        <path d="M108 75 C112 73, 118 73, 123 76" fill="none" stroke="${ink}" stroke-width="${(sw * 1.35).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'softTilt':
      return `
        <path d="M78 77 C83 74, 88 74, 91 75" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <path d="M109 75 C112 74, 117 74, 122 77" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
      `;
    case 'willowLeaf':
      return `
        <path d="M77.5 76.5 Q85 72.2 91.5 75.5" fill="none" stroke="${ink}" stroke-width="${(sw * 0.88).toFixed(2)}" stroke-linecap="round"/>
        <path d="M122.5 76.5 Q115 72.2 108.5 75.5" fill="none" stroke="${ink}" stroke-width="${(sw * 0.88).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'scholarStraight':
      return `
        <path d="M77.5 74.2 Q85 74.6 92 75.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
        <path d="M122.5 74.2 Q115 74.6 108 75.8" fill="none" stroke="${ink}" stroke-width="${(sw * 1.08).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'naturalArc':
    default:
      return `
        <path d="M78 76 C82 73, 88 73, 92 76" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <path d="M108 76 C112 73, 118 73, 122 76" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
      `;
  }
}
