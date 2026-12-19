import type { HmRenderContext } from './hmAnatomy';

/**
 * Humaaans Style No-Stroke Head, Minimalist Geometric Face & Sculptural Hair Renderer.
 * Zero outer ink outlines on face/hair — pure flat silhouettes with crisp minimal
 * geometric facial features (dots, clean arcs, flat nose shadow wedge).
 */
export function renderHmHeadBase(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const shape = character.parts.headShape;

  let jawCurve: string;
  if (shape === 'sculpted') {
    jawCurve = `
      M ${(cx - 23).toFixed(1)} ${(cy - 10).toFixed(1)}
      C ${(cx - 25).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy - 38).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx + 24).toFixed(1)} ${(cy + 12).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx + 7).toFixed(1)} ${(cy + 38).toFixed(1)}
      C ${(cx - 5).toFixed(1)} ${(cy + 39).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 10).toFixed(1)}
      Z
    `;
  } else if (shape === 'diamond' || shape === 'heart') {
    jawCurve = `
      M ${(cx - 23).toFixed(1)} ${(cy - 10).toFixed(1)}
      C ${(cx - 26).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 38).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 7).toFixed(1)}
      C ${(cx + 23).toFixed(1)} ${(cy + 14).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy + 31).toFixed(1)}, ${(cx + 5).toFixed(1)} ${(cy + 39).toFixed(1)}
      C ${(cx - 6).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 9).toFixed(1)}
      Z
    `;
  } else {
    jawCurve = `
      M ${(cx - 24).toFixed(1)} ${(cy - 10).toFixed(1)}
      C ${(cx - 26).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 38).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 8).toFixed(1)}
      C ${(cx + 24).toFixed(1)} ${(cy + 13).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy + 32).toFixed(1)}, ${(cx + 5).toFixed(1)} ${(cy + 39).toFixed(1)}
      C ${(cx - 7).toFixed(1)} ${(cy + 38).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 9).toFixed(1)}
      Z
    `;
  }

  // Clean no-stroke near ear with subtle shaded inner crescent
  const nearEar = `
    <circle cx="${(cx - 23).toFixed(1)}" cy="${(cy + 6).toFixed(1)}" r="7.5" fill="${palette.skin.base}"/>
    <circle cx="${(cx - 23.5).toFixed(1)}" cy="${(cy + 6.5).toFixed(1)}" r="3.6" fill="${palette.skin.dark}" opacity="0.55"/>
  `;

  return `
    <g data-hm="head-base">
      ${nearEar}
      <path d="${jawCurve}" fill="${palette.skin.base}"/>
    </g>
  `;
}

export function renderHmEyes(ctx: HmRenderContext): string {
  const { rig, palette, character, gaze } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const eyeStyle = character.parts.eyes;
  const pupilShape = character.parts.pupilShape;

  const lx = cx - 4;
  const rx = cx + 12.5;
  const ey = cy - 1.5;
  const gx = Math.max(-1.4, Math.min(1.4, gaze.dx * 0.65));
  const gy = Math.max(-1.0, Math.min(1.0, gaze.dy * 0.55));

  if (eyeStyle === 'warmSmile') {
    return `
      <g data-hm="eyes-smile">
        <path d="M ${(lx - 4.2).toFixed(1)} ${(ey + 1).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 4.2).toFixed(1)} ${(lx + 4.2).toFixed(1)} ${(ey + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
        <path d="M ${(rx - 3.8).toFixed(1)} ${(ey + 1).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 4).toFixed(1)} ${(rx + 3.8).toFixed(1)} ${(ey + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;
  }

  if (eyeStyle === 'phoenix' || eyeStyle === 'almond') {
    return `
      <g data-hm="eyes-almond">
        <ellipse cx="${(lx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" rx="3.4" ry="2.2" fill="${ink}"/>
        <ellipse cx="${(rx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" rx="3.0" ry="2.2" fill="${ink}"/>
      </g>
    `;
  }

  if (eyeStyle === 'lidded' || eyeStyle === 'serene') {
    return `
      <g data-hm="eyes-lidded">
        <path d="M ${(lx - 4).toFixed(1)} ${ey.toFixed(1)} Q ${lx.toFixed(1)} ${(ey + 3.5).toFixed(1)} ${(lx + 4).toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
        <path d="M ${(rx - 3.6).toFixed(1)} ${ey.toFixed(1)} Q ${rx.toFixed(1)} ${(ey + 3.5).toFixed(1)} ${(rx + 3.6).toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;
  }

  // Minimalist Humaaans dot eyes (signature clean SaaS illustration face!)
  const rad = eyeStyle === 'bright' ? 2.7 : 2.3;
  const sparkle =
    pupilShape === 'sparkle'
      ? `<circle cx="${(lx + gx + 0.8).toFixed(1)}" cy="${(ey + gy - 0.8).toFixed(1)}" r="0.8" fill="#FFFFFF"/>
         <circle cx="${(rx + gx + 0.8).toFixed(1)}" cy="${(ey + gy - 0.8).toFixed(1)}" r="0.8" fill="#FFFFFF"/>`
      : '';
  return `
    <g data-hm="eyes-dot">
      <circle cx="${(lx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${rad}" fill="${ink}"/>
      <circle cx="${(rx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${(rad * 0.92).toFixed(2)}" fill="${ink}"/>
      ${sparkle}
    </g>
  `;
}

export function renderHmBrows(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.hair.darker;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4;
  const rx = cx + 12.5;
  const by = cy - 9.5;
  const brow = character.parts.brows;
  const arch = brow === 'arched' || brow === 'softLift' ? 3.2 : brow === 'straight' ? 0.5 : 1.8;

  return `
    <g data-hm="brows">
      <path d="M ${(lx - 4.8).toFixed(1)} ${(by + 1).toFixed(1)} Q ${lx.toFixed(1)} ${(by - arch).toFixed(1)} ${(lx + 4.8).toFixed(1)} ${(by + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M ${(rx - 4).toFixed(1)} ${(by + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(by - arch).toFixed(1)} ${(rx + 4.2).toFixed(1)} ${(by + 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>
    </g>
  `;
}

export function renderHmNose(ctx: HmRenderContext): string {
  const { rig, palette } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const nx = cx + 5.8;
  const ny = cy - 0.5;
  // Clean Humaaans shaded nose wedge (no black line!)
  return `
    <path d="M ${nx.toFixed(1)} ${(ny - 3).toFixed(1)} L ${(nx + 4.5).toFixed(1)} ${(ny + 8.5).toFixed(1)} L ${(nx - 0.5).toFixed(1)} ${(ny + 9.2).toFixed(1)} Z"
      fill="${palette.skin.dark}" opacity="0.72"/>
  `;
}

export function renderHmMouth(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 5;
  const my = cy + 19.5;
  const mouth = character.parts.mouth;

  if (mouth === 'warmGrin') {
    return `<path d="M ${(mx - 6.8).toFixed(1)} ${(my - 0.5).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 1).toFixed(1)} ${(mx + 6.8).toFixed(1)} ${(my - 1).toFixed(1)} C ${(mx + 5).toFixed(1)} ${(my + 6.2).toFixed(1)}, ${(mx - 4.5).toFixed(1)} ${(my + 6.2).toFixed(1)}, ${(mx - 6.8).toFixed(1)} ${(my - 0.5).toFixed(1)} Z" fill="#FFFFFF"/>`;
  }
  if (mouth === 'softOh') {
    return `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 1.5).toFixed(1)}" rx="2.8" ry="3.4" fill="${palette.lips.dark}"/>`;
  }
  if (mouth === 'softPetal') {
    return `<path d="M ${(mx - 5.5).toFixed(1)} ${(my + 0.5).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 5).toFixed(1)} ${(mx + 5.5).toFixed(1)} ${(my + 0.2).toFixed(1)} Q ${mx.toFixed(1)} ${(my - 1.5).toFixed(1)} ${(mx - 5.5).toFixed(1)} ${(my + 0.5).toFixed(1)} Z" fill="${palette.lips.base}"/>`;
  }
  if (mouth === 'calm') {
    return `<path d="M ${(mx - 4.8).toFixed(1)} ${(my + 1).toFixed(1)} L ${(mx + 5.2).toFixed(1)} ${(my + 0.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
  }
  return `<path d="M ${(mx - 5.8).toFixed(1)} ${(my - 0.5).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 4.4).toFixed(1)} ${(mx + 6.2).toFixed(1)} ${(my - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
}

export function renderHmCheek(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const cheek = character.parts.cheek;
  if (cheek === 'none') return '';

  if (cheek === 'subtleMustache') {
    return `
      <path d="M ${(cx - 3.5).toFixed(1)} ${(cy + 16.2).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(cy + 13.5).toFixed(1)} ${(cx + 5.8).toFixed(1)} ${(cy + 15.5).toFixed(1)} Q ${(cx + 9.5).toFixed(1)} ${(cy + 13.5).toFixed(1)} ${(cx + 13.5).toFixed(1)} ${(cy + 16.0).toFixed(1)} Q ${(cx + 9.2).toFixed(1)} ${(cy + 17.2).toFixed(1)} ${(cx + 5.8).toFixed(1)} ${(cy + 16.8).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(cy + 17.4).toFixed(1)} ${(cx - 3.5).toFixed(1)} ${(cy + 16.2).toFixed(1)} Z" fill="${palette.hair.base}"/>
    `;
  }
  if (cheek === 'neatGoatee') {
    return `
      <path d="M ${(cx - 5).toFixed(1)} ${(cy + 25).toFixed(1)} Q ${(cx + 5.5).toFixed(1)} ${(cy + 30).toFixed(1)} ${(cx + 15.5).toFixed(1)} ${(cy + 24.5).toFixed(1)} C ${(cx + 14).toFixed(1)} ${(cy + 34).toFixed(1)}, ${(cx + 9).toFixed(1)} ${(cy + 39).toFixed(1)}, ${(cx + 4.5).toFixed(1)} ${(cy + 39).toFixed(1)} C ${(cx - 2).toFixed(1)} ${(cy + 38).toFixed(1)}, ${(cx - 6).toFixed(1)} ${(cy + 32).toFixed(1)}, ${(cx - 5).toFixed(1)} ${(cy + 25).toFixed(1)} Z" fill="${palette.hair.base}"/>
    `;
  }
  if (cheek === 'fullTrimBeard') {
    return `
      <g data-hm="face-beard">
        <path d="M ${(cx - 20).toFixed(1)} ${(cy + 11).toFixed(1)} C ${(cx - 19).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 5).toFixed(1)} ${(cy + 40).toFixed(1)}, ${(cx + 5.5).toFixed(1)} ${(cy + 40).toFixed(1)} C ${(cx + 16).toFixed(1)} ${(cy + 39).toFixed(1)}, ${(cx + 22.5).toFixed(1)} ${(cy + 27).toFixed(1)}, ${(cx + 22.5).toFixed(1)} ${(cy + 12).toFixed(1)} C ${(cx + 18).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy + 14.5).toFixed(1)}, ${(cx + 5.5).toFixed(1)} ${(cy + 15).toFixed(1)} C ${(cx - 3.5).toFixed(1)} ${(cy + 15).toFixed(1)}, ${(cx - 11.5).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 11).toFixed(1)} Z" fill="${palette.hair.base}"/>
        <ellipse cx="${(cx + 5.8).toFixed(1)}" cy="${(cy + 21.8).toFixed(1)}" rx="6.6" ry="3.8" fill="${palette.skin.base}"/>
      </g>
    `;
  }
  if (cheek === 'freckles') {
    return `
      <g data-hm="cheek-freckles" fill="${palette.skin.darker}" opacity="0.6">
        <circle cx="${(cx - 9).toFixed(1)}" cy="${(cy + 8.5).toFixed(1)}" r="0.9"/>
        <circle cx="${(cx - 6).toFixed(1)}" cy="${(cy + 10.5).toFixed(1)}" r="0.9"/>
        <circle cx="${(cx + 15).toFixed(1)}" cy="${(cy + 9).toFixed(1)}" r="0.9"/>
      </g>
    `;
  }
  const color = cheek === 'rosy' ? '#E4897B' : '#E9A788';
  return `
    <g data-hm="cheek-blush" opacity="0.45">
      <ellipse cx="${(cx - 8.5).toFixed(1)}" cy="${(cy + 9.5).toFixed(1)}" rx="5.2" ry="3" fill="${color}"/>
      <ellipse cx="${(cx + 15.5).toFixed(1)}" cy="${(cy + 9.5).toFixed(1)}" rx="4" ry="2.6" fill="${color}"/>
    </g>
  `;
}

export function renderHmHairBack(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const fill = palette.hair.dark;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'sleekLong' || hair === 'teaLengthPart') {
    return `
      <path d="M ${(cx - 29).toFixed(1)} ${(cy - 10).toFixed(1)}
        C ${(cx - 38).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx - 36).toFixed(1)} ${(cy + 88).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 114).toFixed(1)}
        Q ${(cx - 4).toFixed(1)} ${(cy + 122).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy + 108).toFixed(1)}
        C ${(cx + 29).toFixed(1)} ${(cy + 72).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }
  if (hair === 'frenchWaves' || hair === 'wolfMullet') {
    return `
      <path d="M ${(cx - 30).toFixed(1)} ${(cy - 9).toFixed(1)}
        C ${(cx - 42).toFixed(1)} ${(cy + 22).toFixed(1)}, ${(cx - 34).toFixed(1)} ${(cy + 56).toFixed(1)}, ${(cx - 39).toFixed(1)} ${(cy + 80).toFixed(1)}
        Q ${(cx - 8).toFixed(1)} ${(cy + 94).toFixed(1)} ${(cx + 25).toFixed(1)} ${(cy + 76).toFixed(1)}
        C ${(cx + 31).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 9).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }
  if (hair === 'layeredBob' || hair === 'bluntBangs') {
    return `
      <path d="M ${(cx - 29).toFixed(1)} ${(cy - 10).toFixed(1)}
        C ${(cx - 37).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 36).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 50).toFixed(1)}
        Q ${(cx - 4).toFixed(1)} ${(cy + 58).toFixed(1)} ${(cx + 22).toFixed(1)} ${(cy + 46).toFixed(1)}
        C ${(cx + 28).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy + 5).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }
  if (hair === 'highPonytail') {
    return `
      <path d="M ${(cx - 22).toFixed(1)} ${(cy - 22).toFixed(1)}
        C ${(cx - 48).toFixed(1)} ${(cy - 18).toFixed(1)}, ${(cx - 54).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx - 42).toFixed(1)} ${(cy + 72).toFixed(1)}
        Q ${(cx - 30).toFixed(1)} ${(cy + 58).toFixed(1)} ${(cx - 26).toFixed(1)} ${(cy + 16).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }
  if (hair === 'lowChignon' || hair === 'jadeHairpinBun') {
    return `<circle cx="${(cx - 26).toFixed(1)}" cy="${(cy + 12).toFixed(1)}" r="13.5" fill="${fill}"/>`;
  }
  if (hair === 'twinBraids') {
    return `
      <g>
        <path d="M ${(cx - 25).toFixed(1)} ${(cy + 10).toFixed(1)} C ${(cx - 36).toFixed(1)} ${(cy + 42).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy + 80).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 104).toFixed(1)} C ${(cx - 19).toFixed(1)} ${(cy + 84).toFixed(1)}, ${(cx - 19).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx - 17).toFixed(1)} ${(cy + 16).toFixed(1)} Z" fill="${fill}"/>
        <path d="M ${(cx + 16).toFixed(1)} ${(cy + 18).toFixed(1)} C ${(cx + 22).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx + 20).toFixed(1)} ${(cy + 80).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy + 100).toFixed(1)} C ${(cx + 9).toFixed(1)} ${(cy + 82).toFixed(1)}, ${(cx + 9).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy + 20).toFixed(1)} Z" fill="${fill}"/>
      </g>
    `;
  }
  if (hair === 'curlyCrown') {
    return `
      <path d="M ${(cx - 29).toFixed(1)} ${(cy + 14).toFixed(1)}
        C ${(cx - 42).toFixed(1)} ${(cy + 5).toFixed(1)}, ${(cx - 40).toFixed(1)} ${(cy - 20).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy - 31).toFixed(1)}
        C ${(cx - 19).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy - 49).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy - 31).toFixed(1)}
        C ${(cx + 34).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy + 4).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy + 10).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }
  return `
    <path d="M ${(cx - 28).toFixed(1)} ${(cy - 7).toFixed(1)}
      C ${(cx - 32).toFixed(1)} ${(cy + 10).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 28).toFixed(1)}
      L ${(cx + 11).toFixed(1)} ${(cy + 22).toFixed(1)}
      L ${(cx + 22).toFixed(1)} ${(cy - 9).toFixed(1)} Z"
      fill="${fill}"/>
  `;
}

export function renderHmHairFront(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const fill = palette.hair.base;
  const sheen = palette.hair.light;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'neatBuzz') {
    return `
      <path d="M ${(cx - 24).toFixed(1)} ${(cy - 9).toFixed(1)}
        C ${(cx - 26).toFixed(1)} ${(cy - 38).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy - 39).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 12).toFixed(1)}
        Q ${(cx + 7).toFixed(1)} ${(cy - 23).toFixed(1)} ${(cx - 12).toFixed(1)} ${(cy - 18).toFixed(1)}
        L ${(cx - 20).toFixed(1)} ${(cy + 1).toFixed(1)} Z"
        fill="${fill}"/>
    `;
  }

  if (hair === 'curlyCrown') {
    return `
      <g data-hm="hair-curly">
        <path d="M ${(cx - 26).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 5).toFixed(1)}, ${(cx - 33).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 35).toFixed(1)}
          C ${(cx - 10).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 20).toFixed(1)} ${(cy - 33).toFixed(1)}
          C ${(cx + 30).toFixed(1)} ${(cy - 27).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 9).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy - 9).toFixed(1)}
          Q ${(cx + 14).toFixed(1)} ${(cy - 20).toFixed(1)} ${(cx + 3).toFixed(1)} ${(cy - 18).toFixed(1)}
          Q ${(cx - 8).toFixed(1)} ${(cy - 21).toFixed(1)} ${(cx - 16).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${(cx - 20).toFixed(1)} ${(cy - 1).toFixed(1)} ${(cx - 21).toFixed(1)} ${(cy + 5).toFixed(1)} Z"
          fill="${fill}"/>
        <ellipse cx="${(cx - 6).toFixed(1)}" cy="${(cy - 31).toFixed(1)}" rx="9" ry="3.5" fill="${sheen}" opacity="0.35"/>
      </g>
    `;
  }

  if (hair === 'texturedQuiff' || hair === 'sidePartCrop') {
    return `
      <g data-hm="hair-quiff">
        <path d="M ${(cx - 24).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx - 30).toFixed(1)} ${(cy - 20).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 44).toFixed(1)}
          C ${(cx + 20).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 29).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 12).toFixed(1)}
          C ${(cx + 16).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 11).toFixed(1)} ${(cy - 15).toFixed(1)}
          C ${(cx - 17).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 3).toFixed(1)} Z"
          fill="${fill}"/>
        <path d="M ${(cx - 12).toFixed(1)} ${(cy - 30).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy - 37).toFixed(1)} ${(cx + 14).toFixed(1)} ${(cy - 29).toFixed(1)}" fill="none" stroke="${sheen}" stroke-width="2.5" stroke-linecap="round" opacity="0.38"/>
      </g>
    `;
  }

  if (hair === 'bluntBangs' || hair === 'layeredBob') {
    return `
      <g data-hm="hair-bangs">
        <path d="M ${(cx - 27).toFixed(1)} ${(cy + 12).toFixed(1)}
          C ${(cx - 31).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 42).toFixed(1)}
          C ${(cx + 21).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 23).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 7).toFixed(1)}
          Q ${(cx + 4).toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 14).toFixed(1)} ${(cy - 11).toFixed(1)}
          C ${(cx - 20).toFixed(1)} ${(cy - 3).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy + 7).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
          fill="${fill}"/>
      </g>
    `;
  }

  // Smooth geometric Humaaans parted hair silhouette
  return `
    <g data-hm="hair-parted">
      <path d="M ${(cx - 27).toFixed(1)} ${(cy + 8).toFixed(1)}
        C ${(cx - 32).toFixed(1)} ${(cy - 20).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 1).toFixed(1)} ${(cy - 43).toFixed(1)}
        C ${(cx + 21).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 23).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 7).toFixed(1)}
        Q ${(cx + 8).toFixed(1)} ${(cy - 16).toFixed(1)} ${(cx + 1).toFixed(1)} ${(cy - 20).toFixed(1)}
        Q ${(cx - 8).toFixed(1)} ${(cy - 12).toFixed(1)} ${(cx - 15).toFixed(1)} ${(cy - 5).toFixed(1)}
        L ${(cx - 20).toFixed(1)} ${(cy + 8).toFixed(1)} Z"
        fill="${fill}"/>
      <path d="M ${(cx - 12).toFixed(1)} ${(cy - 30).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 35).toFixed(1)} ${(cx + 10).toFixed(1)} ${(cy - 30).toFixed(1)}" fill="none" stroke="${sheen}" stroke-width="2.2" stroke-linecap="round" opacity="0.34"/>
    </g>
  `;
}
