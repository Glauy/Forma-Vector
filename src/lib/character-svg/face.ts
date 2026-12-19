import type {
  CharacterPalette,
  CheekStyleId,
  FaceShapeId,
  MouthStyleId,
  NoseStyleId,
  Point2D,
} from './types';

export function renderNeckBase(
  palette: CharacterPalette,
  neckTop: Point2D = { x: 100, y: 120 },
  neckBase: Point2D = { x: 100, y: 140 },
  neckScale = 1
): string {
  const sw = palette.strokeWidth;
  const isSketch = palette.mode === 'lineSketch';
  const tl = (neckTop.x - 10.2 * neckScale).toFixed(1);
  const tr = (neckTop.x + 10.2 * neckScale).toFixed(1);
  const bl = (neckBase.x - 11.4 * neckScale).toFixed(1);
  const br = (neckBase.x + 11.4 * neckScale).toFixed(1);
  const ty = neckTop.y.toFixed(1);
  const by = (neckBase.y + 10).toFixed(1);
  const shY = (neckTop.y + 4).toFixed(1);

  return `
    <!-- Neck base anchored to FK spine neckTop -> neckBase -->
    <path d="M${tl} ${ty} L${bl} ${by} L${br} ${by} L${tr} ${ty} Z" fill="${palette.skin}"/>
    <line x1="${tl}" y1="${ty}" x2="${bl}" y2="${by}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
    <line x1="${tr}" y1="${ty}" x2="${br}" y2="${by}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
    ${
      !isSketch
        ? `<path d="M${tl} ${shY} C${(neckTop.x - 4 * neckScale).toFixed(1)} ${(neckTop.y + 9).toFixed(1)}, ${(neckTop.x + 4 * neckScale).toFixed(1)} ${(neckTop.y + 9).toFixed(1)}, ${tr} ${shY}" fill="none" stroke="${palette.skinShadow}" stroke-opacity="0.22" stroke-width="${(sw * 0.9).toFixed(2)}"/>`
        : ''
    }
  `;
}

export function renderEars(palette: CharacterPalette): string {
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  return `
    <path d="M67 84 C60.5 83, 58.5 91.5, 61.5 97.5 C63.5 101, 66.5 100.5, 68 97" fill="${palette.skin}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M64.5 88.5 C62.5 90, 62.5 94, 65 95.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
    <path d="M133 84 C139.5 83, 141.5 91.5, 138.5 97.5 C136.5 101, 133.5 100.5, 132 97" fill="${palette.skin}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M135.5 88.5 C137.5 90, 137.5 94, 135 95.5" fill="none" stroke="${palette.ink}" stroke-opacity="0.42" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
  `;
}

export function renderFaceBase(shape: FaceShapeId, palette: CharacterPalette): string {
  const sw = palette.strokeWidth;
  let d = '';
  switch (shape) {
    case 'softSquare':
      d = 'M66 78 C66 47, 134 47, 134 78 C134 106, 126 125, 108 128 L92 128 C74 125, 66 106, 66 78 Z';
      break;
    case 'friendlyRound':
      d = 'M65.5 79 C65.5 47, 134.5 47, 134.5 79 C134.5 117, 118 128, 100 128 C82 128, 65.5 117, 65.5 79 Z';
      break;
    case 'melonOval':
      d = 'M66.5 77 C66.5 47, 133.5 47, 133.5 77 C133.5 110, 116 128, 100 129 C84 128, 66.5 110, 66.5 77 Z';
      break;
    case 'jadeOval':
      d = 'M66.5 78 C66.5 47, 133.5 47, 133.5 78 C133.5 108, 121 124, 106 128.5 C102 129.5, 98 129.5, 94 128.5 C79 124, 66.5 108, 66.5 78 Z';
      break;
    case 'sculptedJaw':
      d = 'M66.5 77 C66.5 47, 133.5 47, 133.5 77 C133.5 103, 127 120, 111 127 C104 129.5, 96 129.5, 89 127 C73 120, 66.5 103, 66.5 77 Z';
      break;
    case 'classicOval':
    default:
      d = 'M66 78 C66 47, 134 47, 134 78 C134 114, 119 129, 100 129 C81 129, 66 114, 66 78 Z';
      break;
  }
  return `<path d="${d}" fill="${palette.skin}" stroke="${palette.ink}" stroke-width="${sw * 1.03}" stroke-linejoin="round"/>`;
}

export function renderCheek(variant: CheekStyleId, palette: CharacterPalette): string {
  if (palette.mode !== 'characterColor' || variant === 'none') {
    if (variant === 'freckles' && palette.mode !== 'clayWhite') {
      return `<g fill="${palette.ink}" fill-opacity="0.45">
        <circle cx="76" cy="98" r="1.1"/><circle cx="80" cy="100" r="1.1"/><circle cx="74" cy="101" r="1.1"/>
        <circle cx="124" cy="98" r="1.1"/><circle cx="120" cy="100" r="1.1"/><circle cx="126" cy="101" r="1.1"/>
      </g>`;
    }
    return '';
  }

  switch (variant) {
    case 'rosy':
      return `<ellipse cx="77" cy="99" rx="5.5" ry="3.1" fill="#fb7185" fill-opacity="0.42"/>
      <ellipse cx="123" cy="99" rx="5.5" ry="3.1" fill="#fb7185" fill-opacity="0.42"/>`;
    case 'peachGlow':
      return `<ellipse cx="77" cy="98" rx="5.5" ry="2.8" fill="#fda4af" fill-opacity="0.42"/>
      <ellipse cx="123" cy="98" rx="5.5" ry="2.8" fill="#fda4af" fill-opacity="0.42"/>`;
    case 'warmGlow':
      return `<ellipse cx="77" cy="99" rx="6" ry="3.3" fill="#f97316" fill-opacity="0.26"/>
      <ellipse cx="123" cy="99" rx="6" ry="3.3" fill="#f97316" fill-opacity="0.26"/>`;
    case 'freckles':
      return `<g fill="${palette.ink}" fill-opacity="0.45">
        <circle cx="76" cy="98" r="1.1"/><circle cx="80" cy="100" r="1.1"/><circle cx="74" cy="101" r="1.1"/>
        <circle cx="124" cy="98" r="1.1"/><circle cx="120" cy="100" r="1.1"/><circle cx="126" cy="101" r="1.1"/>
      </g>`;
    default:
      return '';
  }
}

export function renderNose(variant: NoseStyleId, palette: CharacterPalette): string {
  const nw = palette.detailStrokeWidth;
  switch (variant) {
    case 'minimalCurve':
      return `<path d="M100 88 C102 93, 102 97, 98 99" fill="none" stroke="${palette.ink}" stroke-width="${nw}" stroke-linecap="round"/>`;
    case 'buttonDot':
      return `<path d="M97.5 97 C99.2 98.8, 101.8 98.8, 103.5 97" fill="none" stroke="${palette.ink}" stroke-width="${nw}" stroke-linecap="round"/>`;
    case 'straightLine':
      return `<path d="M100 86 Q100 94 99 97 Q97.5 99 96 98.5" fill="none" stroke="${palette.ink}" stroke-width="${nw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'delicateTip':
      return `<path d="M99.5 89 C101 93, 101.5 96.5, 98.5 98" fill="none" stroke="${palette.ink}" stroke-width="${(nw * 0.88).toFixed(2)}" stroke-linecap="round"/>`;
    case 'softBridge':
      return `<path d="M99.6 87.5 C100.4 92, 100.5 95.5, 99.6 97.6" fill="none" stroke="${palette.ink}" stroke-opacity="0.72" stroke-width="${(nw * 0.84).toFixed(2)}" stroke-linecap="round"/>
      <path d="M98.2 98.4 Q100 99.6 101.8 98.4" fill="none" stroke="${palette.ink}" stroke-width="${(nw * 0.85).toFixed(2)}" stroke-linecap="round"/>`;
    case 'notionHook':
    default:
      return `<path d="M99 86 C101 92, 104 96, 103 98 C102 100, 98 100, 96 99" fill="none" stroke="${palette.ink}" stroke-width="${nw}" stroke-linecap="round"/>`;
  }
}

export function renderMouth(variant: MouthStyleId, palette: CharacterPalette): string {
  const mw = palette.detailStrokeWidth;
  switch (variant) {
    case 'openLaugh':
      return `<path d="M91 108 Q100 120 109 108 Z" fill="#ffffff" stroke="${palette.ink}" stroke-width="${mw}" stroke-linejoin="round"/>`;
    case 'smirk':
      return `<path d="M93 111 C99 112, 105 110, 109 107" fill="none" stroke="${palette.ink}" stroke-width="${(mw * 1.04).toFixed(2)}" stroke-linecap="round"/>`;
    case 'calmLine':
      return `<line x1="94" y1="111" x2="106" y2="111" stroke="${palette.ink}" stroke-width="${(mw * 1.04).toFixed(2)}" stroke-linecap="round"/>`;
    case 'catSmile':
      return `<path d="M92 110 C95 113, 98 113, 100 109 C102 113, 105 113, 108 110" fill="none" stroke="${palette.ink}" stroke-width="${mw}" stroke-linecap="round"/>`;
    case 'wideGrin':
      return `<path d="M90 108 Q100 118 110 108" fill="none" stroke="${palette.ink}" stroke-width="${(mw * 1.08).toFixed(2)}" stroke-linecap="round"/>`;
    case 'cherrySmile':
      return `
        ${
          palette.mode === 'characterColor'
            ? `<path d="M95.5 109.6 Q98 108 100 109.2 Q102 108 104.5 109.6 Q100 113.8 95.5 109.6 Z" fill="#e11d48" fill-opacity="0.34"/>`
            : ''
        }
        <path d="M94.5 109.5 Q100 113.5 105.5 109.5" fill="none" stroke="${palette.ink}" stroke-width="${(mw * 0.96).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'warmBean':
      return `
        <path d="M93 109.2 C96.5 112.8, 103.5 112.8, 107 109.2" fill="none" stroke="${palette.ink}" stroke-width="${(mw * 1.0).toFixed(2)}" stroke-linecap="round"/>
        <path d="M97.5 113.6 Q100 114.6 102.5 113.6" fill="none" stroke="${palette.ink}" stroke-opacity="0.32" stroke-width="${(mw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      `;
    case 'gentleSmile':
    default:
      return `<path d="M92 109 C96 114, 104 114, 108 109" fill="none" stroke="${palette.ink}" stroke-width="${(mw * 1.04).toFixed(2)}" stroke-linecap="round"/>`;
  }
}
