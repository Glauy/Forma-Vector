import type { IkRenderContext } from './ikAnatomy';

/**
 * Hand-Inked Comic Head, Minimalist Expressive Face & Solid-Ink Hair Renderer.
 *
 * Visual DNA distinct from Editorial Fashion and Ligne Claire:
 *  - Bold 3.0px round-capped marker contour + prominent rounded near ear
 *  - Expressive solid-ink dot/arc eyes (instead of large white sclera circles) with live gaze tracking
 *  - Crisp single-stroke comic brows, curved comic nose, and bold toothy/curved editorial mouths
 *  - Solid-ink graphic hair silhouettes accented by clean white highlight strokes
 */
export function renderIkHeadBase(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const shape = character.parts.headShape;

  let jawCurve: string;
  if (shape === 'sculpted') {
    jawCurve = `
      M ${(cx - 26).toFixed(1)} ${(cy - 12).toFixed(1)}
      C ${(cx - 28).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx + 27).toFixed(1)} ${(cy + 14).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy + 34).toFixed(1)}, ${(cx + 8).toFixed(1)} ${(cy + 43).toFixed(1)}
      C ${(cx - 6).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 31).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 11).toFixed(1)}
      Z
    `;
  } else if (shape === 'diamond' || shape === 'heart') {
    jawCurve = `
      M ${(cx - 26).toFixed(1)} ${(cy - 12).toFixed(1)}
      C ${(cx - 29).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 8).toFixed(1)}
      C ${(cx + 26).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 44).toFixed(1)}
      C ${(cx - 6).toFixed(1)} ${(cy + 41).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 27).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 10).toFixed(1)}
      Z
    `;
  } else {
    jawCurve = `
      M ${(cx - 27).toFixed(1)} ${(cy - 12).toFixed(1)}
      C ${(cx - 29).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx + 27).toFixed(1)} ${(cy + 15).toFixed(1)}, ${(cx + 20).toFixed(1)} ${(cy + 37).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 44).toFixed(1)}
      C ${(cx - 8).toFixed(1)} ${(cy + 43).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 29).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy + 10).toFixed(1)}
      Z
    `;
  }

  const nearEar = `
    <path d="M ${(cx - 25).toFixed(1)} ${(cy - 1).toFixed(1)}
      C ${(cx - 35.5).toFixed(1)} ${(cy - 3).toFixed(1)}, ${(cx - 36.5).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 16).toFixed(1)}"
      fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M ${(cx - 27.5).toFixed(1)} ${(cy + 4).toFixed(1)} Q ${(cx - 31.5).toFixed(1)} ${(cy + 8.5).toFixed(1)} ${(cx - 26.5).toFixed(1)} ${(cy + 11.5).toFixed(1)}"
      fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-ik="head-base">
      <path d="${jawCurve}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${nearEar}
    </g>
  `;
}

export function renderIkEyes(ctx: IkRenderContext): string {
  const { rig, palette, character, gaze } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const eyeStyle = character.parts.eyes;
  const pupilShape = character.parts.pupilShape;

  const lx = cx - 4.2;
  const rx = cx + 14.0;
  const ey = cy - 1.5;
  const gx = Math.max(-1.8, Math.min(1.8, gaze.dx * 0.78));
  const gy = Math.max(-1.2, Math.min(1.2, gaze.dy * 0.65));

  if (eyeStyle === 'warmSmile') {
    return `
      <g data-ik="eyes-smile">
        <path d="M ${(lx - 5.2).toFixed(1)} ${(ey + 1.4).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 5.4).toFixed(1)} ${(lx + 5.2).toFixed(1)} ${(ey + 1.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>
        <path d="M ${(rx - 4.6).toFixed(1)} ${(ey + 1.4).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 5.0).toFixed(1)} ${(rx + 4.6).toFixed(1)} ${(ey + 1.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>
      </g>
    `;
  }

  if (eyeStyle === 'lidded' || eyeStyle === 'serene') {
    return `
      <g data-ik="eyes-lidded">
        <path d="M ${(lx - 5.2).toFixed(1)} ${(ey - 1.4).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 4.2).toFixed(1)} ${(lx + 5.2).toFixed(1)} ${(ey - 1.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="${(lx + gx * 0.8).toFixed(1)}" cy="${(ey + 1.8 + gy * 0.5).toFixed(1)}" r="2.4" fill="${ink}"/>
        <path d="M ${(rx - 4.6).toFixed(1)} ${(ey - 1.2).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 4.0).toFixed(1)} ${(rx + 4.6).toFixed(1)} ${(ey - 1.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="${(rx + gx * 0.8).toFixed(1)}" cy="${(ey + 1.8 + gy * 0.5).toFixed(1)}" r="2.3" fill="${ink}"/>
      </g>
    `;
  }

  if (eyeStyle === 'phoenix') {
    return `
      <g data-ik="eyes-phoenix">
        <path d="M ${(lx - 5.8).toFixed(1)} ${(ey + 1.4).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 4.5).toFixed(1)} ${(lx + 5.8).toFixed(1)} ${(ey - 2.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>
        <circle cx="${(lx + gx).toFixed(1)}" cy="${(ey + 1.2 + gy).toFixed(1)}" r="2.3" fill="${ink}"/>
        <path d="M ${(rx - 5.0).toFixed(1)} ${(ey - 1.2).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 4.4).toFixed(1)} ${(rx + 5.6).toFixed(1)} ${(ey - 2.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>
        <circle cx="${(rx + gx).toFixed(1)}" cy="${(ey + 1.2 + gy).toFixed(1)}" r="2.2" fill="${ink}"/>
      </g>
    `;
  }

  // Iconic bold hand-inked solid-dot eyes (with crisp white sparkle highlight when sparkle pupil active)
  const ry = pupilShape === 'almond' ? 3.8 : eyeStyle === 'bright' ? 3.6 : 3.2;
  const rxDot = pupilShape === 'almond' ? 2.5 : eyeStyle === 'bright' ? 3.1 : 2.8;
  const sparkleL =
    pupilShape === 'sparkle'
      ? `<circle cx="${(lx + gx + 1.0).toFixed(1)}" cy="${(ey + gy - 1.1).toFixed(1)}" r="1.05" fill="#FFFFFF"/>`
      : '';
  const sparkleR =
    pupilShape === 'sparkle'
      ? `<circle cx="${(rx + gx + 0.9).toFixed(1)}" cy="${(ey + gy - 1.1).toFixed(1)}" r="1.0" fill="#FFFFFF"/>`
      : '';

  return `
    <g data-ik="eyes-comic-dots">
      <ellipse cx="${(lx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" rx="${rxDot}" ry="${ry}" fill="${ink}"/>
      <ellipse cx="${(rx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" rx="${(rxDot * 0.92).toFixed(2)}" ry="${ry}" fill="${ink}"/>
      ${sparkleL}
      ${sparkleR}
    </g>
  `;
}

export function renderIkBrows(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4.2;
  const rx = cx + 14.0;
  const by = cy - 11.2;
  const brow = character.parts.brows;

  const thickness = brow === 'sculpted' || brow === 'straight' ? 3.1 : 2.5;

  if (brow === 'arched' || brow === 'softLift') {
    return `
      <g data-ik="brows">
        <path d="M ${(lx - 5.5).toFixed(1)} ${(by + 1.2).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 4.5).toFixed(1)} ${(lx + 5).toFixed(1)} ${(by + 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 4.4).toFixed(1)} ${(by + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 4.2).toFixed(1)} ${(rx + 4.8).toFixed(1)} ${(by + 1.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  if (brow === 'straight') {
    return `
      <g data-ik="brows">
        <path d="M ${(lx - 5.6).toFixed(1)} ${(by + 1).toFixed(1)} L ${(lx + 5.2).toFixed(1)} ${(by + 1.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 4.5).toFixed(1)} ${(by + 1.8).toFixed(1)} L ${(rx + 4.8).toFixed(1)} ${(by + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  return `
    <g data-ik="brows">
      <path d="M ${(lx - 5.4).toFixed(1)} ${(by + 1.2).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 2.4).toFixed(1)} ${(lx + 5.2).toFixed(1)} ${(by + 0.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      <path d="M ${(rx - 4.4).toFixed(1)} ${(by + 0.8).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 2.4).toFixed(1)} ${(rx + 4.6).toFixed(1)} ${(by + 1.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
    </g>
  `;
}

export function renderIkNose(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const nx = cx + 6.4;
  const ny = cy + 2.2;
  const nose = character.parts.nose;

  if (nose === 'sculpted') {
    return `<path d="M ${(nx - 0.5).toFixed(1)} ${(ny - 5).toFixed(1)} L ${(nx + 5.0).toFixed(1)} ${(ny + 8.5).toFixed(1)} L ${(nx - 1.5).toFixed(1)} ${(ny + 9.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (nose === 'soft') {
    return `<path d="M ${nx.toFixed(1)} ${(ny - 1).toFixed(1)} Q ${(nx + 5.2).toFixed(1)} ${(ny + 6.2).toFixed(1)} ${(nx - 0.8).toFixed(1)} ${(ny + 9.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  return `<path d="M ${(nx - 0.2).toFixed(1)} ${(ny - 4).toFixed(1)} Q ${(nx + 2.0).toFixed(1)} ${(ny + 3.0).toFixed(1)} ${(nx + 4.2).toFixed(1)} ${(ny + 7.4).toFixed(1)} Q ${(nx + 2.4).toFixed(1)} ${(ny + 9.8).toFixed(1)} ${(nx - 1.0).toFixed(1)} ${(ny + 9.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function renderIkMouth(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 5.8;
  const my = cy + 23.0;
  const mouth = character.parts.mouth;

  if (mouth === 'warmGrin') {
    return `
      <g data-ik="mouth-grin">
        <path d="M ${(mx - 9.2).toFixed(1)} ${(my - 1.4).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 2.4).toFixed(1)} ${(mx + 9.2).toFixed(1)} ${(my - 1.8).toFixed(1)} C ${(mx + 7.2).toFixed(1)} ${(my + 8.6).toFixed(1)}, ${(mx - 6.2).toFixed(1)} ${(my + 8.6).toFixed(1)}, ${(mx - 9.2).toFixed(1)} ${(my - 1.4).toFixed(1)} Z" fill="#FFFFFF" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (mouth === 'softOh') {
    return `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 1.8).toFixed(1)}" rx="3.8" ry="4.6" fill="${ink}"/>`;
  }
  if (mouth === 'confidentSmirk') {
    return `<path d="M ${(mx - 7.5).toFixed(1)} ${(my + 1.6).toFixed(1)} Q ${(mx + 1.2).toFixed(1)} ${(my + 2.8).toFixed(1)} ${(mx + 8.5).toFixed(1)} ${(my - 3.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  if (mouth === 'calm') {
    return `<path d="M ${(mx - 6.4).toFixed(1)} ${(my + 1.2).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 2.2).toFixed(1)} ${(mx + 6.8).toFixed(1)} ${(my + 0.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  if (mouth === 'softPetal') {
    return `
      <path d="M ${(mx - 6.8).toFixed(1)} ${(my + 0.5).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 6.2).toFixed(1)} ${(mx + 6.8).toFixed(1)} ${(my + 0.2).toFixed(1)} Q ${mx.toFixed(1)} ${(my - 1.6).toFixed(1)} ${(mx - 6.8).toFixed(1)} ${(my + 0.5).toFixed(1)} Z" fill="${palette.lips.base}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
    `;
  }
  return `<path d="M ${(mx - 7.6).toFixed(1)} ${(my - 0.6).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 6.0).toFixed(1)} ${(mx + 8.2).toFixed(1)} ${(my - 1.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
}

export function renderIkCheek(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const cheek = character.parts.cheek;
  if (cheek === 'none') return '';

  const ink = palette.ink;
  if (cheek === 'subtleMustache') {
    return `
      <path d="M ${(cx - 4.5).toFixed(1)} ${(cy + 18.6).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(cy + 15.2).toFixed(1)} ${(cx + 6.4).toFixed(1)} ${(cy + 17.6).toFixed(1)} Q ${(cx + 10.6).toFixed(1)} ${(cy + 15.2).toFixed(1)} ${(cx + 15.2).toFixed(1)} ${(cy + 18.4).toFixed(1)} Q ${(cx + 10.2).toFixed(1)} ${(cy + 19.6).toFixed(1)} ${(cx + 6.4).toFixed(1)} ${(cy + 19.2).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(cy + 19.8).toFixed(1)} ${(cx - 4.5).toFixed(1)} ${(cy + 18.6).toFixed(1)} Z" fill="${ink}"/>
    `;
  }
  if (cheek === 'neatGoatee') {
    return `
      <path d="M ${(cx - 6).toFixed(1)} ${(cy + 29).toFixed(1)} Q ${(cx + 6).toFixed(1)} ${(cy + 34).toFixed(1)} ${(cx + 17).toFixed(1)} ${(cy + 28).toFixed(1)} C ${(cx + 15).toFixed(1)} ${(cy + 39).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx + 5).toFixed(1)} ${(cy + 44).toFixed(1)} C ${(cx - 2).toFixed(1)} ${(cy + 43).toFixed(1)}, ${(cx - 7).toFixed(1)} ${(cy + 37).toFixed(1)}, ${(cx - 6).toFixed(1)} ${(cy + 29).toFixed(1)} Z" fill="${ink}"/>
    `;
  }
  if (cheek === 'fullTrimBeard') {
    return `
      <g data-ik="face-beard">
        <path d="M ${(cx - 23).toFixed(1)} ${(cy + 12).toFixed(1)} C ${(cx - 22).toFixed(1)} ${(cy + 31).toFixed(1)}, ${(cx - 6).toFixed(1)} ${(cy + 45).toFixed(1)}, ${(cx + 6.5).toFixed(1)} ${(cy + 45).toFixed(1)} C ${(cx + 18).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx + 25.5).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx + 25.5).toFixed(1)} ${(cy + 13).toFixed(1)} C ${(cx + 21).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 16.5).toFixed(1)} C ${(cx - 4).toFixed(1)} ${(cy + 16.5).toFixed(1)}, ${(cx - 13).toFixed(1)} ${(cy + 22).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 12).toFixed(1)} Z" fill="${palette.hair.base}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <ellipse cx="${(cx + 6.2).toFixed(1)}" cy="${(cy + 24.5).toFixed(1)}" rx="7.5" ry="4.5" fill="${palette.skin.base}"/>
      </g>
    `;
  }
  if (cheek === 'freckles') {
    return `
      <g data-ik="cheek-freckles" fill="${ink}" opacity="0.65">
        <circle cx="${(cx - 10).toFixed(1)}" cy="${(cy + 10).toFixed(1)}" r="1.2"/>
        <circle cx="${(cx - 6.2).toFixed(1)}" cy="${(cy + 12.2).toFixed(1)}" r="1.2"/>
        <circle cx="${(cx - 12.6).toFixed(1)}" cy="${(cy + 13).toFixed(1)}" r="1.2"/>
        <circle cx="${(cx + 15.6).toFixed(1)}" cy="${(cy + 10).toFixed(1)}" r="1.2"/>
        <circle cx="${(cx + 18.2).toFixed(1)}" cy="${(cy + 12.5).toFixed(1)}" r="1.2"/>
      </g>
    `;
  }

  // Hand-inked comic cheek hatching / soft blush
  const blushColor = cheek === 'rosy' ? '#E4897B' : '#E9A788';
  return `
    <g data-ik="cheek-blush">
      <ellipse cx="${(cx - 10).toFixed(1)}" cy="${(cy + 11.5).toFixed(1)}" rx="6.2" ry="3.4" fill="${blushColor}" opacity="0.42"/>
      <ellipse cx="${(cx + 17).toFixed(1)}" cy="${(cy + 11.5).toFixed(1)}" rx="4.6" ry="3.0" fill="${blushColor}" opacity="0.42"/>
      <line x1="${(cx - 12).toFixed(1)}" y1="${(cy + 13.5).toFixed(1)}" x2="${(cx - 9).toFixed(1)}" y2="${(cy + 9.5).toFixed(1)}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" opacity="0.35"/>
      <line x1="${(cx - 8.5).toFixed(1)}" y1="${(cy + 13.5).toFixed(1)}" x2="${(cx - 5.5).toFixed(1)}" y2="${(cy + 9.5).toFixed(1)}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" opacity="0.35"/>
    </g>
  `;
}

export function renderIkHairBack(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const ink = palette.ink;
  const fill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'sleekLong' || hair === 'teaLengthPart') {
    return `
      <path d="M ${(cx - 34).toFixed(1)} ${(cy - 12).toFixed(1)}
        C ${(cx - 44).toFixed(1)} ${(cy + 40).toFixed(1)}, ${(cx - 41).toFixed(1)} ${(cy + 98).toFixed(1)}, ${(cx - 34).toFixed(1)} ${(cy + 126).toFixed(1)}
        Q ${(cx - 6).toFixed(1)} ${(cy + 135).toFixed(1)} ${(cx + 26).toFixed(1)} ${(cy + 118).toFixed(1)}
        C ${(cx + 33).toFixed(1)} ${(cy + 80).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy + 22).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'frenchWaves') {
    return `
      <path d="M ${(cx - 35).toFixed(1)} ${(cy - 10).toFixed(1)}
        C ${(cx - 48).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx - 39).toFixed(1)} ${(cy + 62).toFixed(1)}, ${(cx - 45).toFixed(1)} ${(cy + 88).toFixed(1)}
        Q ${(cx - 10).toFixed(1)} ${(cy + 104).toFixed(1)} ${(cx + 28).toFixed(1)} ${(cy + 84).toFixed(1)}
        C ${(cx + 36).toFixed(1)} ${(cy + 52).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'layeredBob' || hair === 'bluntBangs' || hair === 'wolfMullet') {
    const len = hair === 'wolfMullet' ? 76 : 56;
    return `
      <path d="M ${(cx - 34).toFixed(1)} ${(cy - 12).toFixed(1)}
        C ${(cx - 42).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx - 40).toFixed(1)} ${(cy + len - 8).toFixed(1)}, ${(cx - 31).toFixed(1)} ${(cy + len).toFixed(1)}
        Q ${(cx - 4).toFixed(1)} ${(cy + len + 10).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy + len - 4).toFixed(1)}
        C ${(cx + 32).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy + 6).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'highPonytail') {
    return `
      <path d="M ${(cx - 24).toFixed(1)} ${(cy - 28).toFixed(1)}
        C ${(cx - 54).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 60).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 46).toFixed(1)} ${(cy + 80).toFixed(1)}
        Q ${(cx - 34).toFixed(1)} ${(cy + 64).toFixed(1)} ${(cx - 30).toFixed(1)} ${(cy + 18).toFixed(1)}
        C ${(cx - 26).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 14).toFixed(1)}, ${(cx - 16).toFixed(1)} ${(cy - 24).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'lowChignon' || hair === 'jadeHairpinBun') {
    return `
      <g data-ik="hair-bun-back">
        <circle cx="${(cx - 29).toFixed(1)}" cy="${(cy + 12).toFixed(1)}" r="15.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M ${(cx - 36).toFixed(1)} ${(cy + 8).toFixed(1)} Q ${(cx - 28).toFixed(1)} ${(cy + 3).toFixed(1)} ${(cx - 21).toFixed(1)} ${(cy + 10).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
      </g>
    `;
  }
  if (hair === 'twinBraids') {
    return `
      <g data-ik="hair-braids">
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 12).toFixed(1)} C ${(cx - 40).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx - 36).toFixed(1)} ${(cy + 88).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 114).toFixed(1)} C ${(cx - 22).toFixed(1)} ${(cy + 94).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 50).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 18).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx + 18).toFixed(1)} ${(cy + 20).toFixed(1)} C ${(cx + 24).toFixed(1)} ${(cy + 54).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy + 88).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy + 110).toFixed(1)} C ${(cx + 10).toFixed(1)} ${(cy + 90).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy + 52).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy + 22).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (hair === 'curlyCrown') {
    return `
      <path d="M ${(cx - 34).toFixed(1)} ${(cy + 18).toFixed(1)}
        C ${(cx - 50).toFixed(1)} ${(cy + 6).toFixed(1)}, ${(cx - 48).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 31).toFixed(1)} ${(cy - 36).toFixed(1)}
        C ${(cx - 22).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 36).toFixed(1)}
        C ${(cx + 40).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy + 4).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }

  return `
    <path d="M ${(cx - 31).toFixed(1)} ${(cy - 8).toFixed(1)}
      C ${(cx - 36).toFixed(1)} ${(cy + 12).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 32).toFixed(1)}
      L ${(cx + 12).toFixed(1)} ${(cy + 26).toFixed(1)}
      L ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
      fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

export function renderIkHairFront(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const ink = palette.ink;
  const fill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'neatBuzz') {
    return `
      <g data-ik="hair-buzz">
        <path d="M ${(cx - 27).toFixed(1)} ${(cy - 10).toFixed(1)}
          C ${(cx - 29).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 14).toFixed(1)}
          Q ${(cx + 8).toFixed(1)} ${(cy - 26).toFixed(1)} ${(cx - 14).toFixed(1)} ${(cy - 20).toFixed(1)}
          L ${(cx - 23).toFixed(1)} ${(cy + 1).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 12).toFixed(1)} ${(cy - 33).toFixed(1)} Q ${(cx + 1).toFixed(1)} ${(cy - 38).toFixed(1)} ${(cx + 12).toFixed(1)} ${(cy - 32).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      </g>
    `;
  }

  if (hair === 'curlyCrown') {
    return `
      <g data-ik="hair-curly">
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 40).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy - 40).toFixed(1)}
          C ${(cx - 12).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 38).toFixed(1)}
          C ${(cx + 36).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${(cx + 16).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx + 4).toFixed(1)} ${(cy - 20).toFixed(1)}
          Q ${(cx - 8).toFixed(1)} ${(cy - 24).toFixed(1)} ${(cx - 18).toFixed(1)} ${(cy - 12).toFixed(1)}
          Q ${(cx - 22).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 24).toFixed(1)} ${(cy + 5).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 16).toFixed(1)} ${(cy - 33).toFixed(1)} Q ${(cx - 8).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx - 1).toFixed(1)} ${(cy - 32).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
        <path d="M ${(cx + 5).toFixed(1)} ${(cy - 36).toFixed(1)} Q ${(cx + 13).toFixed(1)} ${(cy - 42).toFixed(1)} ${(cx + 18).toFixed(1)} ${(cy - 32).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
      </g>
    `;
  }

  if (hair === 'texturedQuiff' || hair === 'sidePartCrop') {
    return `
      <g data-ik="hair-quiff">
        <path d="M ${(cx - 27).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 3).toFixed(1)} ${(cy - 50).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 51).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 32).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 14).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 12).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 19).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 4).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 14).toFixed(1)} ${(cy - 34).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy - 42).toFixed(1)} ${(cx + 17).toFixed(1)} ${(cy - 33).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
      </g>
    `;
  }

  if (hair === 'bluntBangs' || hair === 'layeredBob') {
    return `
      <g data-ik="hair-bangs">
        <path d="M ${(cx - 31).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 46).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 8).toFixed(1)}
          L ${(cx + 18).toFixed(1)} ${(cy - 13).toFixed(1)}
          L ${(cx + 12).toFixed(1)} ${(cy - 7).toFixed(1)}
          L ${(cx + 5).toFixed(1)} ${(cy - 14).toFixed(1)}
          L ${(cx - 4).toFixed(1)} ${(cy - 8).toFixed(1)}
          L ${(cx - 15).toFixed(1)} ${(cy - 14).toFixed(1)}
          C ${(cx - 22).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy + 16).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 14).toFixed(1)} ${(cy - 34).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy - 33).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      </g>
    `;
  }

  return `
    <g data-ik="hair-parted">
      <path d="M ${(cx - 30).toFixed(1)} ${(cy + 10).toFixed(1)}
        C ${(cx - 36).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 1).toFixed(1)} ${(cy - 47).toFixed(1)}
        C ${(cx + 23).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 8).toFixed(1)}
        L ${(cx + 21).toFixed(1)} ${(cy - 15).toFixed(1)}
        L ${(cx + 14).toFixed(1)} ${(cy - 7).toFixed(1)}
        Q ${(cx + 7).toFixed(1)} ${(cy - 16).toFixed(1)} ${(cx + 1).toFixed(1)} ${(cy - 22).toFixed(1)}
        Q ${(cx - 8).toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 16).toFixed(1)} ${(cy - 6).toFixed(1)}
        L ${(cx - 22).toFixed(1)} ${(cy + 10).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(cx - 15).toFixed(1)} ${(cy - 34).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx + 13).toFixed(1)} ${(cy - 33).toFixed(1)}" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
    </g>
  `;
}
