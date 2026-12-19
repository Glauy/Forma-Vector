import type { AnimeRenderContext } from './anAnatomy';

/**
 * Anime Cel-Illustration Head, Glossy Multi-Layered Eyes & Airy Hair System (精致二次元立绘 · 6.5H).
 *
 * Signature anime craftsmanship:
 *  - Delicate V-tapered anime jaw with warm rose-sepia outline
 *  - Multi-layered jewel eyes: white sclera + cool lavender upper cast shadow + 3-stop vertical iris gradient
 *    + luminous lower crescent + thick flared upper lash + fine double-eyelid fold + twin specular catchlights
 *  - Pinpoint minimalist nose & soft glossy mouth
 *  - Airy pointed multi-strand bangs + broken horizontal "angel ring" (天使环) hair highlight
 */
export function renderAnHeadBase(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const shape = character.parts.headShape;
  const sw = palette.strokeWidth;

  let jawD = '';
  if (shape === 'diamond') {
    jawD = `M${cx - 31},${cy - 10}
      C${cx - 32},${cy - 39} ${cx - 19},${cy - 47} ${cx},${cy - 47}
      C${cx + 19},${cy - 47} ${cx + 32},${cy - 39} ${cx + 31},${cy - 10}
      C${cx + 30},${cy + 14} ${cx + 21},${cy + 31} ${cx + 6.5},${cy + 40}
      Q${cx},${cy + 43.5} ${cx - 6.5},${cy + 40}
      C${cx - 21},${cy + 31} ${cx - 30},${cy + 14} ${cx - 31},${cy - 10} Z`;
  } else if (shape === 'sculpted') {
    jawD = `M${cx - 32.5},${cy - 10}
      C${cx - 33},${cy - 39} ${cx - 19},${cy - 47} ${cx},${cy - 47}
      C${cx + 19},${cy - 47} ${cx + 33},${cy - 39} ${cx + 32.5},${cy - 10}
      C${cx + 32},${cy + 15} ${cx + 25},${cy + 30} ${cx + 9},${cy + 40}
      Q${cx},${cy + 44} ${cx - 9},${cy + 40}
      C${cx - 25},${cy + 30} ${cx - 32},${cy + 15} ${cx - 32.5},${cy - 10} Z`;
  } else if (shape === 'heart') {
    jawD = `M${cx - 32.5},${cy - 11}
      C${cx - 33},${cy - 39} ${cx - 19},${cy - 47} ${cx},${cy - 47}
      C${cx + 19},${cy - 47} ${cx + 33},${cy - 39} ${cx + 32.5},${cy - 11}
      C${cx + 31},${cy + 13} ${cx + 22},${cy + 29} ${cx + 5.5},${cy + 39.5}
      Q${cx},${cy + 43} ${cx - 5.5},${cy + 39.5}
      C${cx - 22},${cy + 29} ${cx - 31},${cy + 13} ${cx - 32.5},${cy - 11} Z`;
  } else {
    // Classic anime V-taper oval
    jawD = `M${cx - 31.8},${cy - 10}
      C${cx - 32.5},${cy - 39} ${cx - 19},${cy - 47} ${cx},${cy - 47}
      C${cx + 19},${cy - 47} ${cx + 32.5},${cy - 39} ${cx + 31.8},${cy - 10}
      C${cx + 30.8},${cy + 14} ${cx + 22},${cy + 31} ${cx + 7.2},${cy + 40}
      Q${cx},${cy + 43.5} ${cx - 7.2},${cy + 40}
      C${cx - 22},${cy + 31} ${cx - 30.8},${cy + 14} ${cx - 31.8},${cy - 10} Z`;
  }

  return `<g>
    <ellipse cx="${cx - 32.5}" cy="${cy + 3}" rx="4.2" ry="7.4" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw * 0.92}"/>
    <ellipse cx="${cx + 32.5}" cy="${cy + 3}" rx="4.2" ry="7.4" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw * 0.92}"/>
    <path d="M${cx - 33.2},${cy + 1} Q${cx - 31.4},${cy + 3.5} ${cx - 32.6},${cy + 6}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.85" opacity="0.65"/>
    <path d="M${cx + 33.2},${cy + 1} Q${cx + 31.4},${cy + 3.5} ${cx + 32.6},${cy + 6}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.85" opacity="0.65"/>
    <path d="${jawD}" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw}" stroke-linejoin="round"/>
  </g>`;
}

export function renderAnEyes(ctx: AnimeRenderContext): string {
  const { character, rig, palette, gaze, clipPrefix } = ctx;
  const cx = rig.headCx;
  const eyeY = rig.headCenterY + 5.5;
  const eyeOffsetX = 14.2;
  const style = character.parts.eyes;
  const pupilShape = character.parts.pupilShape;
  const gx = Math.max(-2.0, Math.min(2.0, gaze.dx * 1.4));
  const gy = Math.max(-1.3, Math.min(1.3, gaze.dy * 1.1));

  if (style === 'warmSmile') {
    return `<g>
      <path d="M${cx - eyeOffsetX - 8.5},${eyeY + 2} Q${cx - eyeOffsetX},${eyeY - 6.8} ${cx - eyeOffsetX + 8.5},${eyeY + 2}" fill="none" stroke="${palette.animeInk}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${cx + eyeOffsetX - 8.5},${eyeY + 2} Q${cx + eyeOffsetX},${eyeY - 6.8} ${cx + eyeOffsetX + 8.5},${eyeY + 2}" fill="none" stroke="${palette.animeInk}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${cx - eyeOffsetX - 9.5},${eyeY + 0.5} L${cx - eyeOffsetX - 11.4},${eyeY - 1.2}" stroke="${palette.animeInk}" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M${cx + eyeOffsetX + 9.5},${eyeY + 0.5} L${cx + eyeOffsetX + 11.4},${eyeY - 1.2}" stroke="${palette.animeInk}" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M${cx - eyeOffsetX - 5},${eyeY - 5.8} Q${cx - eyeOffsetX},${eyeY - 8.2} ${cx - eyeOffsetX + 5},${eyeY - 5.8}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.85" opacity="0.65"/>
      <path d="M${cx + eyeOffsetX - 5},${eyeY - 5.8} Q${cx + eyeOffsetX},${eyeY - 8.2} ${cx + eyeOffsetX + 5},${eyeY - 5.8}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.85" opacity="0.65"/>
    </g>`;
  }

  const isLidded = style === 'lidded';
  const isBright = style === 'bright';
  const isPhoenix = style === 'phoenix';
  const isSerene = style === 'serene';

  const rx = isBright ? 8.8 : isPhoenix ? 8.6 : 8.4;
  const ry = isBright ? 7.6 : isLidded ? 5.2 : isSerene ? 6.2 : isPhoenix ? 6.0 : 6.9;
  const irisRx = isBright ? 5.3 : 4.9;
  const irisRy = isBright ? 6.4 : isLidded ? 4.8 : 5.8;

  const gradId = `${clipPrefix}-an-iris`;

  const renderSingleEye = (side: -1 | 1) => {
    const ex = cx + side * eyeOffsetX;
    const clipId = `${clipPrefix}-an-eye-${side < 0 ? 'l' : 'r'}`;
    const tilt = isPhoenix ? side * -2.2 : 0;
    const ix = ex + gx - side * 0.4;
    const iy = eyeY + 0.6 + gy;

    const scleraPath = `M${(ex - rx).toFixed(1)},${(eyeY + 0.4 + tilt * 0.5).toFixed(1)}
      C${(ex - rx * 0.55).toFixed(1)},${(eyeY - ry * 1.12).toFixed(1)} ${(ex + rx * 0.55).toFixed(1)},${(eyeY - ry * 1.12).toFixed(1)} ${(ex + rx).toFixed(1)},${(eyeY + 0.4 - tilt * 0.5).toFixed(1)}
      C${(ex + rx * 0.55).toFixed(1)},${(eyeY + ry * 0.92).toFixed(1)} ${(ex - rx * 0.55).toFixed(1)},${(eyeY + ry * 0.92).toFixed(1)} ${(ex - rx).toFixed(1)},${(eyeY + 0.4 + tilt * 0.5).toFixed(1)} Z`;

    const upperLash = `M${(ex - rx - 1.3).toFixed(1)},${(eyeY - 0.3 + tilt * 0.6).toFixed(1)}
      C${(ex - rx * 0.55).toFixed(1)},${(eyeY - ry * 1.24).toFixed(1)} ${(ex + rx * 0.55).toFixed(1)},${(eyeY - ry * 1.24).toFixed(1)} ${(ex + rx + 1.3).toFixed(1)},${(eyeY - 0.3 - tilt * 0.6).toFixed(1)}
      L${(ex + rx + (side > 0 ? 2.5 : 0.4)).toFixed(1)},${(eyeY - (side > 0 ? 2.3 : 0.6) - tilt * 0.5).toFixed(1)}
      C${(ex + rx * 0.52).toFixed(1)},${(eyeY - ry * 0.88).toFixed(1)} ${(ex - rx * 0.52).toFixed(1)},${(eyeY - ry * 0.88).toFixed(1)} ${(ex - rx - (side < 0 ? 2.5 : 0.4)).toFixed(1)},${(eyeY - (side < 0 ? 2.3 : 0.6) + tilt * 0.5).toFixed(1)} Z`;

    const pupilRx = pupilShape === 'almond' ? 1.65 : 2.3;
    const pupilRy = pupilShape === 'almond' ? 3.1 : 2.7;

    return `<g>
      <clipPath id="${clipId}"><path d="${scleraPath}"/></clipPath>
      <path d="${scleraPath}" fill="#FFFFFF"/>
      <g clip-path="url(#${clipId})">
        <rect x="${(ex - rx - 2).toFixed(1)}" y="${(eyeY - ry - 2).toFixed(1)}" width="${(rx * 2 + 4).toFixed(1)}" height="${(ry * 0.85).toFixed(1)}" fill="${palette.scleraShadow}" opacity="0.72"/>
        <ellipse cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" rx="${irisRx.toFixed(1)}" ry="${irisRy.toFixed(1)}" fill="url(#${gradId})" stroke="${palette.animeInk}" stroke-width="0.9"/>
        <path d="M${(ix - irisRx * 0.68).toFixed(1)},${(iy + irisRy * 0.25).toFixed(1)} Q${ix.toFixed(1)},${(iy + irisRy * 0.92).toFixed(1)} ${(ix + irisRx * 0.68).toFixed(1)},${(iy + irisRy * 0.25).toFixed(1)} Q${ix.toFixed(1)},${(iy + irisRy * 0.58).toFixed(1)} ${(ix - irisRx * 0.68).toFixed(1)},${(iy + irisRy * 0.25).toFixed(1)} Z" fill="${palette.irisGlow}" opacity="0.88"/>
        <ellipse cx="${ix.toFixed(1)}" cy="${(iy - 0.2).toFixed(1)}" rx="${pupilRx.toFixed(1)}" ry="${pupilRy.toFixed(1)}" fill="${palette.animeInk}"/>
        <ellipse cx="${(ix - 2.1).toFixed(1)}" cy="${(iy - 2.3).toFixed(1)}" rx="${pupilShape === 'sparkle' ? '2.1' : '1.75'}" ry="${pupilShape === 'sparkle' ? '1.8' : '1.5'}" fill="#FFFFFF"/>
        <circle cx="${(ix + 2.0).toFixed(1)}" cy="${(iy + 2.1).toFixed(1)}" r="${pupilShape === 'sparkle' ? '1.15' : '0.85'}" fill="#FFFFFF" opacity="0.95"/>
        ${pupilShape === 'sparkle' ? `<circle cx="${(ix + 2.4).toFixed(1)}" cy="${(iy - 1.5).toFixed(1)}" r="0.65" fill="#FFFFFF" opacity="0.85"/>` : ''}
      </g>
      <path d="${upperLash}" fill="${palette.animeInk}"/>
      <path d="M${(ex + side * (rx + 1.0)).toFixed(1)},${(eyeY - 1.2 - tilt * 0.4).toFixed(1)} L${(ex + side * (rx + 3.4)).toFixed(1)},${(eyeY - 3.6 - tilt * 0.4).toFixed(1)}" stroke="${palette.animeInk}" stroke-width="1.05" stroke-linecap="round"/>
      <path d="M${(ex - rx * 0.58).toFixed(1)},${(eyeY + ry * 0.85).toFixed(1)} Q${ex.toFixed(1)},${(eyeY + ry * 1.02).toFixed(1)} ${(ex + rx * 0.58).toFixed(1)},${(eyeY + ry * 0.85).toFixed(1)}" fill="none" stroke="${palette.animeInk}" stroke-width="0.9" stroke-linecap="round" opacity="0.68"/>
      <ellipse cx="${ex.toFixed(1)}" cy="${(eyeY - ry - 1.0).toFixed(1)}" rx="${(rx * 0.72).toFixed(1)}" ry="1.8" fill="${palette.blushTone}" opacity="0.22"/>
      <path d="M${(ex - rx * 0.65).toFixed(1)},${(eyeY - ry - 2.2).toFixed(1)} Q${ex.toFixed(1)},${(eyeY - ry - 4.1).toFixed(1)} ${(ex + rx * 0.65).toFixed(1)},${(eyeY - ry - 2.0).toFixed(1)}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.85" stroke-linecap="round" opacity="0.72"/>
    </g>`;
  };

  return `<g>
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${palette.irisDeep}"/>
        <stop offset="52%" stop-color="${palette.iris.base}"/>
        <stop offset="100%" stop-color="${palette.irisGlow}"/>
      </linearGradient>
    </defs>
    ${renderSingleEye(-1)}
    ${renderSingleEye(1)}
  </g>`;
}

export function renderAnBrows(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const by = rig.headCenterY - 7.8;
  const style = character.parts.brows;
  const col = palette.hairInk;

  const drawPair = (l: string, r: string, w = 1.45) =>
    `<g fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"><path d="${l}"/><path d="${r}"/></g>`;

  if (style === 'straight') {
    return drawPair(
      `M${cx - 22},${by + 0.5} Q${cx - 14},${by - 0.5} ${cx - 7},${by + 0.5}`,
      `M${cx + 7},${by + 0.5} Q${cx + 14},${by - 0.5} ${cx + 22},${by + 0.5}`,
      1.5
    );
  }
  if (style === 'willow') {
    return drawPair(
      `M${cx - 22},${by + 1.5} Q${cx - 14},${by - 2.4} ${cx - 7.5},${by + 0.2}`,
      `M${cx + 7.5},${by + 0.2} Q${cx + 14},${by - 2.4} ${cx + 22},${by + 1.5}`,
      1.15
    );
  }
  if (style === 'sculpted') {
    return drawPair(
      `M${cx - 23},${by + 1.0} L${cx - 13.5},${by - 2.2} L${cx - 6.8},${by + 1.2}`,
      `M${cx + 6.8},${by + 1.2} L${cx + 13.5},${by - 2.2} L${cx + 23},${by + 1.0}`,
      1.7
    );
  }
  if (style === 'softLift') {
    return drawPair(
      `M${cx - 22},${by - 0.5} Q${cx - 14},${by - 3.6} ${cx - 7.2},${by - 1.2}`,
      `M${cx + 7.2},${by - 1.2} Q${cx + 14},${by - 3.6} ${cx + 22},${by - 0.5}`,
      1.35
    );
  }
  if (style === 'arched') {
    return drawPair(
      `M${cx - 22},${by - 1.2} Q${cx - 14},${by - 5.5} ${cx - 7.5},${by - 2.2}`,
      `M${cx + 7.5},${by - 2.2} Q${cx + 14},${by - 5.5} ${cx + 22},${by - 1.2}`,
      1.35
    );
  }
  return drawPair(
    `M${cx - 22},${by + 0.8} Q${cx - 14},${by - 2.2} ${cx - 7.2},${by + 0.4}`,
    `M${cx + 7.2},${by + 0.4} Q${cx + 14},${by - 2.2} ${cx + 22},${by + 0.8}`,
    1.4
  );
}

export function renderAnNose(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const ny = rig.headCenterY + 17.2;
  const style = character.parts.nose;

  if (style === 'sculpted' || style === 'straight') {
    return `<g>
      <path d="M${cx + 0.4},${ny - 4.5} L${cx + 1.3},${ny + 0.8} L${cx - 0.8},${ny + 1.4}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="${cx + 1.2},${ny - 3.8} ${cx + 2.8},${ny + 0.8} ${cx + 1.2},${ny + 1.0}" fill="${palette.skinCelShadow}" opacity="0.55"/>
    </g>`;
  }
  // Minimalist anime pinpoint/tiny L-tick nose
  return `<g>
    <path d="M${cx + 0.3},${ny - 1.2} L${cx + 0.9},${ny + 0.8} L${cx - 0.7},${ny + 1.1}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${cx - 0.2}" cy="${ny - 1.5}" r="0.85" fill="#FFFFFF" opacity="0.45"/>
  </g>`;
}

export function renderAnMouth(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const my = rig.headCenterY + 26.8;
  const style = character.parts.mouth;

  if (style === 'warmGrin') {
    return `<g>
      <path d="M${cx - 7.2},${my - 0.8} Q${cx},${my + 0.5} ${cx + 7.2},${my - 0.8} Q${cx + 4.8},${my + 6.4} ${cx},${my + 6.6} Q${cx - 4.8},${my + 6.4} ${cx - 7.2},${my - 0.8} Z" fill="#D96B77" stroke="${palette.skinLineInk}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M${cx - 5.2},${my - 0.3} Q${cx},${my + 1.2} ${cx + 5.2},${my - 0.3} L${cx + 4.2},${my + 1.8} Q${cx},${my + 2.2} ${cx - 4.2},${my + 1.8} Z" fill="#FFFFFF"/>
      <ellipse cx="${cx}" cy="${my + 4.6}" rx="3.4" ry="1.5" fill="#F29AA4"/>
    </g>`;
  }
  if (style === 'softOh') {
    return `<g>
      <ellipse cx="${cx}" cy="${my + 1.4}" rx="3.4" ry="3.9" fill="#D66D7A" stroke="${palette.skinLineInk}" stroke-width="1.05"/>
      <ellipse cx="${cx}" cy="${my + 3.2}" rx="1.9" ry="1.1" fill="#F4A2AC"/>
    </g>`;
  }
  if (style === 'confidentSmirk') {
    return `<g>
      <path d="M${cx - 6.2},${my + 1.0} Q${cx + 0.5},${my + 1.4} ${cx + 6.8},${my - 1.5}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M${cx - 2.6},${my + 3.0} Q${cx},${my + 3.8} ${cx + 2.8},${my + 2.6}" fill="none" stroke="${palette.lips.base}" stroke-width="1.35" stroke-linecap="round" opacity="0.65"/>
    </g>`;
  }
  if (style === 'softPetal') {
    return `<g>
      <path d="M${cx - 5.4},${my + 0.2} Q${cx - 2.2},${my - 1.6} ${cx},${my - 0.4} Q${cx + 2.2},${my - 1.6} ${cx + 5.4},${my + 0.2} Q${cx},${my + 4.0} ${cx - 5.4},${my + 0.2} Z" fill="${palette.lips.base}" opacity="0.86"/>
      <path d="M${cx - 5.5},${my + 0.2} Q${cx},${my + 1.4} ${cx + 5.5},${my + 0.2}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.05" stroke-linecap="round"/>
      <ellipse cx="${cx + 1.2}" cy="${my + 2.2}" rx="1.5" ry="0.65" fill="#FFFFFF" opacity="0.72"/>
    </g>`;
  }
  if (style === 'calm') {
    return `<g>
      <path d="M${cx - 5.5},${my + 0.5} Q${cx},${my + 1.1} ${cx + 5.5},${my + 0.5}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.15" stroke-linecap="round"/>
      <ellipse cx="${cx}" cy="${my + 2.6}" rx="2.4" ry="0.9" fill="${palette.lips.base}" opacity="0.45"/>
    </g>`;
  }
  // Gentle anime smile
  return `<g>
    <path d="M${cx - 6.0},${my - 0.2} Q${cx},${my + 3.4} ${cx + 6.0},${my - 0.2}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.15" stroke-linecap="round"/>
    <ellipse cx="${cx}" cy="${my + 3.1}" rx="2.8" ry="1.1" fill="${palette.lips.base}" opacity="0.42"/>
    <circle cx="${cx + 1.1}" cy="${my + 3.0}" r="0.65" fill="#FFFFFF" opacity="0.68"/>
  </g>`;
}

export function renderAnCheek(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY + 15.2;
  const style = character.parts.cheek;

  if (style === 'none') {
    // Even clean anime faces get a whisper of translucent cheek warmth
    return `<g opacity="0.22">
      <ellipse cx="${cx - 17.5}" cy="${cy}" rx="6.2" ry="3.0" fill="${palette.blushTone}"/>
      <ellipse cx="${cx + 17.5}" cy="${cy}" rx="6.2" ry="3.0" fill="${palette.blushTone}"/>
    </g>`;
  }

  if (style === 'freckles') {
    return `<g>
      <ellipse cx="${cx - 17.5}" cy="${cy}" rx="6.8" ry="3.4" fill="${palette.blushTone}" opacity="0.34"/>
      <ellipse cx="${cx + 17.5}" cy="${cy}" rx="6.8" ry="3.4" fill="${palette.blushTone}" opacity="0.34"/>
      <g fill="${palette.skinLineInk}" opacity="0.58">
        <circle cx="${cx - 19}" cy="${cy - 0.8}" r="0.85"/><circle cx="${cx - 15.8}" cy="${cy + 0.9}" r="0.8"/><circle cx="${cx - 13.5}" cy="${cy - 0.6}" r="0.75"/>
        <circle cx="${cx + 19}" cy="${cy - 0.8}" r="0.85"/><circle cx="${cx + 15.8}" cy="${cy + 0.9}" r="0.8"/><circle cx="${cx + 13.5}" cy="${cy - 0.6}" r="0.75"/>
      </g>
    </g>`;
  }

  if (style === 'subtleMustache' || style === 'neatGoatee' || style === 'fullTrimBeard') {
    const my = rig.headCenterY + 26.8;
    const col = palette.hairInk;
    return `<g stroke="${col}" fill="none" stroke-linecap="round">
      <path d="M${cx - 6.5},${my - 2.6} Q${cx},${my - 4.2} ${cx + 6.5},${my - 2.6}" stroke-width="1.35" opacity="0.78"/>
      ${style !== 'subtleMustache' ? `<path d="M${cx - 4.5},${my + 8.5} Q${cx},${my + 11.2} ${cx + 4.5},${my + 8.5}" stroke-width="1.5" opacity="0.78"/>` : ''}
    </g>`;
  }

  // Classic anime rosy / apricot blush with delicate manga hatch ticks
  const fill = style === 'rosy' ? '#F27D91' : palette.blushTone;
  return `<g>
    <ellipse cx="${cx - 17.8}" cy="${cy}" rx="7.2" ry="3.6" fill="${fill}" opacity="0.46"/>
    <ellipse cx="${cx + 17.8}" cy="${cy}" rx="7.2" ry="3.6" fill="${fill}" opacity="0.46"/>
    <g stroke="#E36D7E" stroke-width="0.75" stroke-linecap="round" opacity="0.55">
      <line x1="${cx - 20.5}" y1="${cy + 1.4}" x2="${cx - 18.8}" y2="${cy - 1.2}"/>
      <line x1="${cx - 17.2}" y1="${cy + 1.4}" x2="${cx - 15.5}" y2="${cy - 1.2}"/>
      <line x1="${cx + 15.5}" y1="${cy + 1.4}" x2="${cx + 17.2}" y2="${cy - 1.2}"/>
      <line x1="${cx + 18.8}" y1="${cy + 1.4}" x2="${cx + 20.5}" y2="${cy - 1.2}"/>
    </g>
  </g>`;
}

export function renderAnHairBack(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;
  const fill = palette.hair.base;
  const shade = palette.hair.dark;
  const stroke = palette.hairInk;
  const sw = palette.strokeWidth;

  if (hair === 'sleekLong' || hair === 'bluntBangs' || hair === 'teaLengthPart') {
    const endY = hair === 'teaLengthPart' ? rig.chestY + 26 : rig.waistY + 12;
    const spread = hair === 'teaLengthPart' ? 46 : 51;
    return `<g>
      <path d="M${cx - 38},${cy - 18}
        C${cx - 46},${cy + 20} ${cx - spread},${cy + 98} ${cx - spread + 4},${endY}
        L${cx - spread + 18},${endY - 14} L${cx - 24},${endY + 4}
        L${cx - 8},${endY - 10} L${cx + 4},${endY + 6}
        L${cx + 22},${endY - 12} L${cx + spread - 4},${endY}
        C${cx + spread},${cy + 98} ${cx + 46},${cy + 20} ${cx + 38},${cy - 18}
        C${cx + 34},${cy - 54} ${cx - 34},${cy - 54} ${cx - 38},${cy - 18} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${cx - 34},${cy + 36} L${cx - 38},${endY - 14} L${cx + 38},${endY - 14} L${cx + 34},${cy + 36} Z" fill="${shade}" opacity="0.45"/>
    </g>`;
  }

  if (hair === 'frenchWaves') {
    return `<g>
      <path d="M${cx - 38},${cy - 16}
        C${cx - 52},${cy + 22} ${cx - 46},${cy + 64} ${cx - 56},${cy + 106}
        C${cx - 50},${cy + 148} ${cx - 32},${cy + 178} ${cx - 18},${cy + 184}
        L${cx},${cy + 170} L${cx + 18},${cy + 184}
        C${cx + 32},${cy + 178} ${cx + 50},${cy + 148} ${cx + 56},${cy + 106}
        C${cx + 46},${cy + 64} ${cx + 52},${cy + 22} ${cx + 38},${cy - 16} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    </g>`;
  }

  if (hair === 'highPonytail') {
    return `<g>
      <path d="M${cx + 6},${cy - 44}
        C${cx + 44},${cy - 56} ${cx + 66},${cy - 18} ${cx + 60},${cy + 42}
        C${cx + 56},${cy + 88} ${cx + 46},${cy + 130} ${cx + 32},${cy + 158}
        C${cx + 38},${cy + 116} ${cx + 40},${cy + 64} ${cx + 32},${cy + 18}
        C${cx + 28},${cy - 14} ${cx + 16},${cy - 30} ${cx + 2},${cy - 32} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${cx + 32},${cy - 22} Q${cx + 48},${cy + 36} ${cx + 36},${cy + 118}" fill="none" stroke="${shade}" stroke-width="2.0" stroke-linecap="round" opacity="0.62"/>
      <ellipse cx="${cx + 10}" cy="${cy - 40}" rx="9.5" ry="5.2" transform="rotate(-16 ${cx + 10} ${cy - 40})" fill="${palette.accentPrimary.base}" stroke="${stroke}" stroke-width="1.2"/>
    </g>`;
  }

  if (hair === 'twinBraids') {
    return `<g>
      <path d="M${cx - 32},${cy + 8} C${cx - 46},${cy + 44} ${cx - 48},${cy + 98} ${cx - 42},${cy + 162} L${cx - 30},${cy + 172} C${cx - 24},${cy + 112} ${cx - 22},${cy + 58} ${cx - 22},${cy + 12} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${cx + 32},${cy + 8} C${cx + 46},${cy + 44} ${cx + 48},${cy + 98} ${cx + 42},${cy + 162} L${cx + 30},${cy + 172} C${cx + 24},${cy + 112} ${cx + 22},${cy + 58} ${cx + 22},${cy + 12} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      <ellipse cx="${cx - 34}" cy="${cy + 152}" rx="6.5" ry="3.2" fill="${palette.accentPrimary.base}" stroke="${stroke}" stroke-width="1.1"/>
      <ellipse cx="${cx + 34}" cy="${cy + 152}" rx="6.5" ry="3.2" fill="${palette.accentPrimary.base}" stroke="${stroke}" stroke-width="1.1"/>
    </g>`;
  }

  if (hair === 'jadeHairpinBun' || hair === 'lowChignon') {
    const bunY = hair === 'jadeHairpinBun' ? cy - 42 : cy + 28;
    return `<g>
      <circle cx="${cx}" cy="${bunY}" r="${hair === 'jadeHairpinBun' ? 18 : 16}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      ${
        hair === 'jadeHairpinBun'
          ? `<line x1="${cx - 34}" y1="${bunY + 6}" x2="${cx + 34}" y2="${bunY - 8}" stroke="${palette.accentPrimary.base}" stroke-width="3.0" stroke-linecap="round"/>
             <circle cx="${cx + 35}" cy="${bunY - 8.5}" r="4.2" fill="${palette.accentSecondary.base}" stroke="${stroke}" stroke-width="1.1"/>
             <path d="M${cx - 34},${cy + 12} C${cx - 42},${cy + 64} ${cx - 38},${cy + 126} ${cx - 28},${cy + 166} L${cx + 28},${cy + 166} C${cx + 38},${cy + 126} ${cx + 42},${cy + 64} ${cx + 34},${cy + 12} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="0.96"/>`
          : ''
      }
    </g>`;
  }

  if (hair === 'layeredBob' || hair === 'wolfMullet') {
    const bottomY = hair === 'wolfMullet' ? cy + 84 : cy + 62;
    return `<path d="M${cx - 38},${cy - 14}
      C${cx - 44},${cy + 16} ${cx - 44},${cy + 46} ${cx - 34},${bottomY}
      L${cx - 18},${bottomY - 8} L${cx},${bottomY + 3} L${cx + 18},${bottomY - 8} L${cx + 34},${bottomY}
      C${cx + 44},${cy + 46} ${cx + 44},${cy + 16} ${cx + 38},${cy - 14} Z"
      fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  if (hair === 'curlyCrown') {
    return `<path d="M${cx - 39},${cy - 18} C${cx - 48},${cy - 44} ${cx - 22},${cy - 62} ${cx},${cy - 58} C${cx + 22},${cy - 62} ${cx + 48},${cy - 44} ${cx + 39},${cy - 18} C${cx + 46},${cy + 6} ${cx + 38},${cy + 26} ${cx + 26},${cy + 34} L${cx - 26},${cy + 34} C${cx - 38},${cy + 26} ${cx - 46},${cy + 6} ${cx - 39},${cy - 18} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  }

  // Short anime styles (sidePartCrop, texturedQuiff, middlePartFlow, neatBuzz)
  return `<path d="M${cx - 36},${cy - 12} C${cx - 40},${cy - 48} ${cx + 40},${cy - 48} ${cx + 36},${cy - 12} C${cx + 36},${cy + 14} ${cx + 26},${cy + 28} ${cx + 16},${cy + 32} L${cx - 16},${cy + 32} C${cx - 26},${cy + 28} ${cx - 36},${cy + 14} ${cx - 36},${cy - 12} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

export function renderAnHairFront(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;
  const fill = palette.hair.base;
  const hi = palette.hairHighlight;
  const stroke = palette.hairInk;
  const sw = palette.strokeWidth;

  // Signature anime "angel ring" (天使环) broken horizontal hair specular highlight
  const angelRing = `<g fill="${hi}" opacity="0.46">
    <path d="M${cx - 26},${cy - 22} Q${cx - 17},${cy - 26.5} ${cx - 9},${cy - 23.5} L${cx - 11},${cy - 19.5} Q${cx - 18},${cy - 22} ${cx - 25},${cy - 18.8} Z"/>
    <path d="M${cx - 5},${cy - 23.2} Q${cx + 2},${cy - 25.5} ${cx + 8},${cy - 23.2} L${cx + 6.5},${cy - 19.2} Q${cx + 1},${cy - 21.2} ${cx - 4},${cy - 19.4} Z"/>
    <path d="M${cx + 12},${cy - 23.8} Q${cx + 19},${cy - 26.2} ${cx + 26},${cy - 21.8} L${cx + 24.8},${cy - 18.5} Q${cx + 18},${cy - 21.8} ${cx + 11.5},${cy - 19.6} Z"/>
  </g>`;

  if (hair === 'neatBuzz') {
    return `<g>
      <path d="M${cx - 32},${cy - 14} C${cx - 33},${cy - 44} ${cx - 18},${cy - 53} ${cx},${cy - 53} C${cx + 18},${cy - 53} ${cx + 33},${cy - 44} ${cx + 32},${cy - 14} Q${cx},${cy - 25} ${cx - 32},${cy - 14} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${angelRing}
    </g>`;
  }

  if (hair === 'sidePartCrop' || hair === 'texturedQuiff' || hair === 'middlePartFlow') {
    const isMiddle = hair === 'middlePartFlow';
    return `<g>
      <path d="M${cx - 35},${cy - 8}
        C${cx - 38},${cy - 44} ${cx - 20},${cy - 56} ${cx},${cy - 56}
        C${cx + 22},${cy - 56} ${cx + 38},${cy - 44} ${cx + 35},${cy - 8}
        L${cx + 31},${cy + 14} L${cx + 27},${cy - 4}
        L${cx + 19},${cy + 5} L${cx + 12},${cy - 8}
        L${cx + (isMiddle ? 2 : 5)},${cy + 4} L${cx + (isMiddle ? 0 : -4)},${cy - 12}
        L${cx - 11},${cy + 5} L${cx - 20},${cy - 6}
        L${cx - 28},${cy + 12} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${cx - 2},${cy - 55} Q${cx + 5},${cy - 65} ${cx + 11},${cy - 58}" fill="none" stroke="${stroke}" stroke-width="1.35" stroke-linecap="round"/>
      ${angelRing}
    </g>`;
  }

  // 长发/中长发空气刘海 + 脸颊两侧修颜公主切 + 额前柔焦发丝投影（典型商业二次元立绘质感）
  const sideLen =
    hair === 'sleekLong' || hair === 'bluntBangs' || hair === 'frenchWaves' || hair === 'jadeHairpinBun'
      ? cy + 72
      : cy + 44;

  const bangsShadow = `<path d="M${cx - 26},${cy - 2} L${cx - 20},${cy - 4} L${cx - 14.5},${cy + 7.5} L${cx - 7.5},${cy - 6} L${cx - 1.5},${cy + 8.5} L${cx + 3.5},${cy - 7} L${cx + 9},${cy + 7.5} L${cx + 15},${cy - 5} L${cx + 21},${cy + 8} L${cx + 26},${cy - 1} L${cx + 26},${cy - 12} L${cx - 26},${cy - 12} Z" fill="${palette.skinCelShadow}" opacity="0.34"/>`;

  return `<g>
    ${bangsShadow}
    <path d="M${cx - 36},${cy - 12}
      C${cx - 39},${cy - 46} ${cx - 21},${cy - 56} ${cx},${cy - 56}
      C${cx + 21},${cy - 56} ${cx + 39},${cy - 46} ${cx + 36},${cy - 12}
      C${cx + 37},${cy + 14} ${cx + 35},${cy + 42} ${cx + 28},${sideLen}
      C${cx + 25},${cy + 44} ${cx + 27},${cy + 18} ${cx + 26},${cy - 4}
      L${cx + 21},${cy + 5} L${cx + 15},${cy - 8}
      L${cx + 9},${cy + 4.5} L${cx + 3.5},${cy - 11}
      L${cx - 1.5},${cy + 5.5} L${cx - 7.5},${cy - 10}
      L${cx - 14.5},${cy + 4.5} L${cx - 20},${cy - 7}
      L${cx - 26},${cy - 4}
      C${cx - 27},${cy + 18} ${cx - 25},${cy + 44} ${cx - 28},${sideLen}
      C${cx - 35},${cy + 42} ${cx - 37},${cy + 14} ${cx - 36},${cy - 12} Z"
      fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M${cx - 1},${cy - 55} Q${cx + 4},${cy - 65} ${cx + 10},${cy - 59}" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round"/>
    ${angelRing}
  </g>`;
}
