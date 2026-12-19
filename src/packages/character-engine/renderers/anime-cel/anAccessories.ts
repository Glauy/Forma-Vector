import type { AnimeRenderContext } from './anAnatomy';

export function renderAnEyewear(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const id = character.parts.eyewear;
  if (id === 'none') return '';

  const cx = rig.headCx;
  const ey = rig.headCenterY + 5.5;
  const stroke = palette.animeInk;
  const accent = palette.accentPrimary.base;

  if (id === 'tintedSun') {
    return `<g data-an="eyewear-sun">
      <rect x="${cx - 24}" y="${ey - 6.5}" width="19" height="13" rx="4.5" fill="${accent}" fill-opacity="0.72" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="${cx + 5}" y="${ey - 6.5}" width="19" height="13" rx="4.5" fill="${accent}" fill-opacity="0.72" stroke="${stroke}" stroke-width="1.5"/>
      <line x1="${cx - 5}" y1="${ey - 1}" x2="${cx + 5}" y2="${ey - 1}" stroke="${stroke}" stroke-width="1.6"/>
      <line x1="${cx - 21}" y1="${ey - 4}" x2="${cx - 14}" y2="${ey + 3.5}" stroke="#FFFFFF" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
      <line x1="${cx + 8}" y1="${ey - 4}" x2="${cx + 15}" y2="${ey + 3.5}" stroke="#FFFFFF" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
    </g>`;
  }

  if (id === 'roundWire') {
    return `<g data-an="eyewear-round">
      <circle cx="${cx - 14.2}" cy="${ey}" r="9.4" fill="#FFFFFF" fill-opacity="0.16" stroke="${accent}" stroke-width="1.45"/>
      <circle cx="${cx + 14.2}" cy="${ey}" r="9.4" fill="#FFFFFF" fill-opacity="0.16" stroke="${accent}" stroke-width="1.45"/>
      <path d="M${cx - 4.8},${ey - 0.5} Q${cx},${ey - 2.6} ${cx + 4.8},${ey - 0.5}" fill="none" stroke="${accent}" stroke-width="1.4"/>
      <line x1="${cx - 19}" y1="${ey - 4.5}" x2="${cx - 15}" y2="${ey - 0.5}" stroke="#FFFFFF" stroke-width="1.35" opacity="0.82" stroke-linecap="round"/>
      <line x1="${cx + 9.5}" y1="${ey - 4.5}" x2="${cx + 13.5}" y2="${ey - 0.5}" stroke="#FFFFFF" stroke-width="1.35" opacity="0.82" stroke-linecap="round"/>
    </g>`;
  }

  return `<g data-an="eyewear-frame">
    <rect x="${cx - 23.5}" y="${ey - 6.8}" width="18.5" height="13.5" rx="${id === 'catEye' ? '6' : '3.2'}" fill="#FFFFFF" fill-opacity="0.18" stroke="${stroke}" stroke-width="1.55"/>
    <rect x="${cx + 5}" y="${ey - 6.8}" width="18.5" height="13.5" rx="${id === 'catEye' ? '6' : '3.2'}" fill="#FFFFFF" fill-opacity="0.18" stroke="${stroke}" stroke-width="1.55"/>
    <line x1="${cx - 5}" y1="${ey - 1}" x2="${cx + 5}" y2="${ey - 1}" stroke="${stroke}" stroke-width="1.5"/>
    <line x1="${cx - 20}" y1="${ey - 4}" x2="${cx - 16}" y2="${ey + 0.5}" stroke="#FFFFFF" stroke-width="1.3" opacity="0.8" stroke-linecap="round"/>
    <line x1="${cx + 8.5}" y1="${ey - 4}" x2="${cx + 12.5}" y2="${ey + 0.5}" stroke="#FFFFFF" stroke-width="1.3" opacity="0.8" stroke-linecap="round"/>
  </g>`;
}

export function renderAnHeadwear(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const id = character.parts.headwear;
  if (id === 'none') return '';

  const cx = rig.headCx;
  const topY = rig.headTopY;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.accentPrimary.base;
  const sec = palette.accentSecondary.base;

  if (id === 'headphones' || id === 'capHeadphones') {
    return `<g data-an="headwear-headphones">
      <path d="M${cx - 35},${topY + 42} C${cx - 39},${topY - 12} ${cx + 39},${topY - 12} ${cx + 35},${topY + 42}" fill="none" stroke="${fill}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M${cx - 35},${topY + 42} C${cx - 39},${topY - 12} ${cx + 39},${topY - 12} ${cx + 35},${topY + 42}" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>
      <rect x="${cx - 42}" y="${topY + 34}" width="10.5" height="22" rx="5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <rect x="${cx + 31.5}" y="${topY + 34}" width="10.5" height="22" rx="5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <line x1="${cx - 38.5}" y1="${topY + 39}" x2="${cx - 38.5}" y2="${topY + 49}" stroke="${sec}" stroke-width="2.0" stroke-linecap="round"/>
      <line x1="${cx + 38.5}" y1="${topY + 39}" x2="${cx + 38.5}" y2="${topY + 49}" stroke="${sec}" stroke-width="2.0" stroke-linecap="round"/>
    </g>`;
  }

  if (id === 'woolBeret') {
    return `<g data-an="headwear-beret">
      <path d="M${cx - 36},${topY + 14} C${cx - 44},${topY - 10} ${cx - 8},${topY - 22} ${cx + 16},${topY - 16} C${cx + 38},${topY - 10} ${cx + 46},${topY + 8} ${cx + 32},${topY + 18} Q${cx},${topY + 8} ${cx - 36},${topY + 14} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${cx + 4}" y1="${topY - 17}" x2="${cx + 7}" y2="${topY - 24}" stroke="${ink}" stroke-width="2.0" stroke-linecap="round"/>
    </g>`;
  }

  if (id === 'jadeHairpin' || id === 'tasselHairpin') {
    return `<g data-an="headwear-hairpin">
      <line x1="${cx + 16}" y1="${topY + 16}" x2="${cx + 42}" y2="${topY - 4}" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="${cx + 41}" cy="${topY - 3.5}" r="4.8" fill="${sec}" stroke="${ink}" stroke-width="1.2"/>
      ${id === 'tasselHairpin' ? `<line x1="${cx + 41}" y1="${topY + 1.5}" x2="${cx + 43}" y2="${topY + 26}" stroke="${fill}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  if (id === 'fishermanBeanie') {
    return `<g data-an="headwear-beanie">
      <path d="M${cx - 34},${topY + 16} C${cx - 34},${topY - 14} ${cx + 34},${topY - 14} ${cx + 34},${topY + 16} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <rect x="${cx - 36}" y="${topY + 9}" width="72" height="10" rx="4.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
    </g>`;
  }

  // Baseball cap / bucket hat / sun hat
  return `<g data-an="headwear-cap">
    <path d="M${cx - 34},${topY + 18} C${cx - 34},${topY - 14} ${cx + 34},${topY - 14} ${cx + 34},${topY + 18} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
    <path d="M${cx - 35},${topY + 16} Q${cx + 4},${topY + 6} ${cx + 44},${topY + 20} Q${cx + 6},${topY + 24} ${cx - 35},${topY + 16} Z" fill="${sec}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
  </g>`;
}

export function renderAnNeckBag(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const id = character.parts.neckBag;
  if (id === 'none') return '';

  const cx = rig.cx;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.accentPrimary.base;
  const sec = palette.accentSecondary.base;

  if (id === 'neckTie' || id === 'silkScarf') {
    return `<g data-an="neck-tie">
      <polygon points="${cx - 4.5},${rig.neckBaseY + 14} ${cx + 4.5},${rig.neckBaseY + 14} ${cx + 7.5},${rig.waistY - 4} ${cx},${rig.waistY + 10} ${cx - 7.5},${rig.waistY - 4}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <polygon points="${cx - 5.5},${rig.neckBaseY + 6} ${cx + 5.5},${rig.neckBaseY + 6} ${cx + 4},${rig.neckBaseY + 15} ${cx - 4},${rig.neckBaseY + 15}" fill="${sec}" stroke="${ink}" stroke-width="1.2"/>
    </g>`;
  }

  if (id === 'jadePendant') {
    return `<g data-an="neck-jade">
      <path d="M${cx - 10},${rig.neckBaseY + 4} Q${cx},${rig.shoulderY + 22} ${cx + 10},${rig.neckBaseY + 4}" fill="none" stroke="${ink}" stroke-width="0.95"/>
      <circle cx="${cx}" cy="${rig.shoulderY + 18}" r="5.5" fill="${fill}" stroke="${ink}" stroke-width="1.2"/>
      <circle cx="${cx}" cy="${rig.shoulderY + 18}" r="2.0" fill="${palette.skin.base}" stroke="${ink}" stroke-width="0.9"/>
    </g>`;
  }

  if (id === 'crossbodyBag') {
    const strapTopX = cx - rig.neckHalfW - 9;
    const strapTopY = rig.shoulderY + 1;
    const bx = cx + rig.pelvisShiftX + rig.hipHalfW + 6;
    const by = rig.hipY + 18;
    return `<g data-an="bag-crossbody">
      <line x1="${strapTopX.toFixed(1)}" y1="${strapTopY.toFixed(1)}" x2="${(bx - 4).toFixed(1)}" y2="${by.toFixed(1)}" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="${strapTopX.toFixed(1)}" y1="${strapTopY.toFixed(1)}" x2="${(bx - 4).toFixed(1)}" y2="${by.toFixed(1)}" stroke="${sec}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="${(bx - 16).toFixed(1)}" y="${(by - 2).toFixed(1)}" width="30" height="24" rx="5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M${(bx - 16).toFixed(1)},${(by + 6).toFixed(1)} Q${(bx - 1).toFixed(1)},${(by + 14).toFixed(1)} ${(bx + 14).toFixed(1)},${(by + 6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.2"/>
      <circle cx="${(bx - 1).toFixed(1)}" cy="${(by + 11).toFixed(1)}" r="2.1" fill="${sec}" stroke="${ink}" stroke-width="0.9"/>
    </g>`;
  }

  // Structured boutique handbag carried on left hand/wrist (echoing Card C's sage leather handbag!)
  const hx = rig.leftWrist.x - 4;
  const hy = rig.leftWrist.y + 42;
  return `<g data-an="bag-handbag">
    <path d="M${(hx - 11).toFixed(1)},${(hy - 2).toFixed(1)} C${(hx - 10).toFixed(1)},${(rig.leftWrist.y - 2).toFixed(1)} ${(hx + 10).toFixed(1)},${(rig.leftWrist.y - 2).toFixed(1)} ${(hx + 11).toFixed(1)},${(hy - 2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M${(hx - 11).toFixed(1)},${(hy - 2).toFixed(1)} C${(hx - 10).toFixed(1)},${(rig.leftWrist.y - 2).toFixed(1)} ${(hx + 10).toFixed(1)},${(rig.leftWrist.y - 2).toFixed(1)} ${(hx + 11).toFixed(1)},${(hy - 2).toFixed(1)}" fill="none" stroke="${fill}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M${(hx - 21).toFixed(1)},${hy.toFixed(1)} L${(hx + 21).toFixed(1)},${hy.toFixed(1)} L${(hx + 25).toFixed(1)},${(hy + 34).toFixed(1)} Q${hx.toFixed(1)},${(hy + 39).toFixed(1)} ${(hx - 25).toFixed(1)},${(hy + 34).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M${(hx - 13).toFixed(1)},${(hy + 2).toFixed(1)} L${(hx - 15).toFixed(1)},${(hy + 33).toFixed(1)} M${(hx + 13).toFixed(1)},${(hy + 2).toFixed(1)} L${(hx + 15).toFixed(1)},${(hy + 33).toFixed(1)}" stroke="${ink}" stroke-width="1.0" opacity="0.48"/>
    <rect x="${(hx - 5).toFixed(1)}" y="${(hy + 12).toFixed(1)}" width="10" height="5.5" rx="1.6" fill="${sec}" stroke="${ink}" stroke-width="1.0"/>
  </g>`;
}

export function renderAnProp(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const id = character.parts.prop;
  if (id === 'none' || rig.rightHandMode !== 'grip') return '';

  const wx = rig.rightWrist.x;
  const wy = rig.rightWrist.y;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.accentPrimary.base;
  const sec = palette.accentSecondary.base;

  if (id === 'foldingFan' || id === 'roundSilkFan') {
    return `<g data-an="prop-fan">
      <path d="M${wx},${wy} L${wx + 24},${wy - 30} A38,38 0 0 0 ${wx - 22},${wy - 32} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${wx},${wy} L${wx + 12},${wy - 34} M${wx},${wy} L${wx - 2},${wy - 37} M${wx},${wy} L${wx - 13},${wy - 34}" stroke="${sec}" stroke-width="1.0" opacity="0.72"/>
    </g>`;
  }

  if (id === 'coffeeCup' || id === 'milkTeaCup' || id === 'teaThermos') {
    return `<g data-an="prop-cup">
      <path d="M${wx - 9},${wy - 14} L${wx + 9},${wy - 14} L${wx + 7},${wy + 12} L${wx - 7},${wy + 12} Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <rect x="${wx - 8.2}" y="${wy - 4}" width="16.4" height="9" fill="${fill}" stroke="${ink}" stroke-width="1.1"/>
      <rect x="${wx - 10.5}" y="${wy - 18}" width="21" height="4.5" rx="2" fill="${sec}" stroke="${ink}" stroke-width="1.2"/>
    </g>`;
  }

  if (id === 'vintageCamera') {
    return `<g data-an="prop-camera">
      <rect x="${wx - 14}" y="${wy - 11}" width="28" height="20" rx="3.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <circle cx="${wx}" cy="${wy - 1}" r="6.5" fill="${sec}" stroke="${ink}" stroke-width="1.25"/>
      <circle cx="${wx - 1.5}" cy="${wy - 2.5}" r="2.0" fill="#FFFFFF" opacity="0.78"/>
    </g>`;
  }

  if (id === 'botanicalStem') {
    return `<g data-an="prop-botanical">
      <path d="M${wx},${wy + 16} Q${wx + 3},${wy - 10} ${wx + 10},${wy - 36}" fill="none" stroke="#3D7B54" stroke-width="2.0" stroke-linecap="round"/>
      <circle cx="${wx + 10}" cy="${wy - 38}" r="7.5" fill="${fill}" stroke="${ink}" stroke-width="1.2"/>
      <circle cx="${wx + 10}" cy="${wy - 38}" r="2.8" fill="#FFF3C4"/>
    </g>`;
  }

  // Tablet / sketchbook / briefcase
  return `<g data-an="prop-book">
    <rect x="${wx - 12}" y="${wy - 18}" width="26" height="32" rx="3" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
    <rect x="${wx - 8}" y="${wy - 13}" width="18" height="16" rx="1.5" fill="#FFFFFF" fill-opacity="0.78" stroke="${ink}" stroke-width="0.95"/>
  </g>`;
}
