import type { CpRenderContext } from './cpAnatomy';

/**
 * 6.0H City-Pop Editorial Head, Quiet Deadpan Face, Facial Hair & Cel-Highlight Hair Renderer (都市漫志清线).
 * Captures every signature of the independent magazine illustration style:
 *  - Fuller 6.0H rounded-cheek 3/4 skull with prominent rounded near C-ear & cartilage tick
 *  - Restrained quiet deadpan eyes: tiny crisp white open-circle sclera (`r ≈ 3.4px`) + pinpoint dot,
 *    OR pure solid ink dots (`serene`), OR relaxed smile arcs (`warmSmile`)
 *  - Delicate 3/4 curved nose bridge + nostril dot; calm deadpan horizontal dash / gentle curve mouth
 *  - Full editorial facial hair (`subtleMustache`, `neatGoatee`, `fullTrimBeard`)
 *  - Warm-white interior curl arcs on jet-black curly hair (`curlyCrown`) + flat matte cel highlight blocks
 */
export function renderCpHeadBase(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const shape = character.parts.headShape;

  // Slightly fuller 6.0H rounded-cheek editorial head silhouette (~98px tall)
  let jawCurve: string;
  if (shape === 'sculpted') {
    jawCurve = `
      M ${(cx - 28).toFixed(1)} ${(cy - 13).toFixed(1)}
      C ${(cx - 31).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 11).toFixed(1)}
      C ${(cx + 29).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy + 38).toFixed(1)}, ${(cx + 8).toFixed(1)} ${(cy + 48).toFixed(1)}
      C ${(cx - 7).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 35).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 13).toFixed(1)}
      Z
    `;
  } else if (shape === 'diamond' || shape === 'heart') {
    jawCurve = `
      M ${(cx - 28).toFixed(1)} ${(cy - 13).toFixed(1)}
      C ${(cx - 31).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx + 28).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy + 40).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 49).toFixed(1)}
      C ${(cx - 8).toFixed(1)} ${(cy + 45).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 11).toFixed(1)}
      Z
    `;
  } else {
    jawCurve = `
      M ${(cx - 29).toFixed(1)} ${(cy - 13).toFixed(1)}
      C ${(cx - 32).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 10).toFixed(1)}
      C ${(cx + 29).toFixed(1)} ${(cy + 17).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy + 41).toFixed(1)}, ${(cx + 7).toFixed(1)} ${(cy + 49).toFixed(1)}
      C ${(cx - 9).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy + 32).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 11).toFixed(1)}
      Z
    `;
  }

  const nearEar = `
    <path d="M ${(cx - 27).toFixed(1)} ${(cy - 2).toFixed(1)}
      C ${(cx - 38.5).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 39.5).toFixed(1)} ${(cy + 17.5).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 18).toFixed(1)}"
      fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M ${(cx - 29.2).toFixed(1)} ${(cy + 3.5).toFixed(1)} C ${(cx - 34.2).toFixed(1)} ${(cy + 5.2).toFixed(1)}, ${(cx - 33.8).toFixed(1)} ${(cy + 12.2).toFixed(1)}, ${(cx - 28.8).toFixed(1)} ${(cy + 12.8).toFixed(1)}"
      fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-cp="head-base">
      <path d="${jawCurve}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${nearEar}
    </g>
  `;
}

export function renderCpEyes(ctx: CpRenderContext): string {
  const { rig, palette, character, gaze } = ctx;
  const ink = palette.ink;
  const dw = palette.detailStrokeWidth;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const eyeStyle = character.parts.eyes;
  const pupilShape = character.parts.pupilShape;

  // Generous calm spacing around compact eyes inside the fuller 6.0H head
  const lx = cx - 4.6;
  const rx = cx + 15.2;
  const ey = cy - 1.0;
  const gx = Math.max(-1.1, Math.min(1.1, gaze.dx * 0.52));
  const gy = Math.max(-0.9, Math.min(0.9, gaze.dy * 0.48));

  if (eyeStyle === 'warmSmile') {
    return `
      <g data-cp="eyes-smile">
        <path d="M ${(lx - 4.6).toFixed(1)} ${(ey + 0.6).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 4.0).toFixed(1)} ${(lx + 4.4).toFixed(1)} ${(ey + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M ${(rx - 4.0).toFixed(1)} ${(ey + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 3.6).toFixed(1)} ${(rx + 4.0).toFixed(1)} ${(ey + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.0" stroke-linecap="round"/>
      </g>
    `;
  }

  if (eyeStyle === 'serene') {
    const dotR = pupilShape === 'almond' ? 2.1 : 2.4;
    return `
      <g data-cp="eyes-dot">
        <circle cx="${(lx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${dotR.toFixed(1)}" fill="${ink}"/>
        <circle cx="${(rx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${(dotR * 0.94).toFixed(1)}" fill="${ink}"/>
        <path d="M ${(lx - 3.8).toFixed(1)} ${(ey - 4.0).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 5.4).toFixed(1)} ${(lx + 3.6).toFixed(1)} ${(ey - 3.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}" stroke-linecap="round"/>
        <path d="M ${(rx - 3.3).toFixed(1)} ${(ey - 3.8).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 5.2).toFixed(1)} ${(rx + 3.3).toFixed(1)} ${(ey - 3.7).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}" stroke-linecap="round"/>
      </g>
    `;
  }

  const renderSingleEye = (x: number, rxRad: number, ryRad: number, clipId: string) => {
    const pRad = pupilShape === 'almond' ? 1.35 : 1.5;
    const sparkle =
      pupilShape === 'sparkle'
        ? `<circle cx="${(x + gx + 0.65).toFixed(1)}" cy="${(ey + gy - 0.65).toFixed(1)}" r="0.6" fill="#FFFFFF"/>`
        : '';

    if (eyeStyle === 'lidded') {
      return `
        <g>
          <defs><clipPath id="${clipId}"><ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${(ryRad * 0.88).toFixed(1)}"/></clipPath></defs>
          <ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${(ryRad * 0.88).toFixed(1)}" fill="#FAF8F4" stroke="${ink}" stroke-width="1.65"/>
          <g clip-path="url(#${clipId})">
            <circle cx="${(x + gx).toFixed(1)}" cy="${(ey + gy + 0.45).toFixed(1)}" r="${pRad.toFixed(1)}" fill="${ink}"/>
            ${sparkle}
            <rect x="${(x - rxRad - 1).toFixed(1)}" y="${(ey - ryRad - 1.5).toFixed(1)}" width="${((rxRad + 1) * 2).toFixed(1)}" height="${(ryRad * 0.68).toFixed(1)}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="1.45"/>
          </g>
        </g>
      `;
    }

    if (eyeStyle === 'phoenix') {
      return `
        <g>
          <path d="M ${(x - rxRad - 1.0).toFixed(1)} ${(ey + 0.8).toFixed(1)} Q ${x.toFixed(1)} ${(ey - ryRad * 1.08).toFixed(1)} ${(x + rxRad + 1.4).toFixed(1)} ${(ey - 1.1).toFixed(1)} Q ${x.toFixed(1)} ${(ey + ryRad * 0.88).toFixed(1)} ${(x - rxRad - 1.0).toFixed(1)} ${(ey + 0.8).toFixed(1)} Z" fill="#FAF8F4" stroke="${ink}" stroke-width="1.65" stroke-linejoin="round"/>
          <circle cx="${(x + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${pRad.toFixed(1)}" fill="${ink}"/>
          ${sparkle}
        </g>
      `;
    }

    // Iconic quiet deadpan open-circle sclera + pinpoint dot pupil
    return `
      <g>
        <defs><clipPath id="${clipId}"><ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${ryRad.toFixed(1)}"/></clipPath></defs>
        <ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${ryRad.toFixed(1)}" fill="#FAF8F4" stroke="${ink}" stroke-width="1.65"/>
        <g clip-path="url(#${clipId})">
          <circle cx="${(x + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${pRad.toFixed(1)}" fill="${ink}"/>
          ${sparkle}
        </g>
      </g>
    `;
  };

  const rxL = eyeStyle === 'bright' ? 3.85 : 3.45;
  const ryL = eyeStyle === 'bright' ? 4.05 : 3.6;
  const rxR = rxL * 0.88;
  const ryR = ryL * 0.96;

  return `
    <g data-cp="eyes">
      ${renderSingleEye(lx, rxL, ryL, `${ctx.clipPrefix}-cpe-l`)}
      ${renderSingleEye(rx, rxR, ryR, `${ctx.clipPrefix}-cpe-r`)}
    </g>
  `;
}

export function renderCpBrows(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4.6;
  const rx = cx + 15.2;
  const by = cy - 11.2;
  const brow = character.parts.brows;

  const thickness = brow === 'sculpted' || brow === 'straight' ? 2.0 : 1.68;

  if (brow === 'arched' || brow === 'softLift') {
    return `
      <g data-cp="brows">
        <path d="M ${(lx - 5.0).toFixed(1)} ${(by + 0.8).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 3.6).toFixed(1)} ${(lx + 4.6).toFixed(1)} ${(by + 0.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 4.0).toFixed(1)} ${(by + 0.4).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 3.2).toFixed(1)} ${(rx + 4.4).toFixed(1)} ${(by + 1.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  if (brow === 'straight') {
    return `
      <g data-cp="brows">
        <path d="M ${(lx - 5.0).toFixed(1)} ${(by + 0.8).toFixed(1)} L ${(lx + 4.6).toFixed(1)} ${(by + 1.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 4.0).toFixed(1)} ${(by + 1.2).toFixed(1)} L ${(rx + 4.2).toFixed(1)} ${(by + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  return `
    <g data-cp="brows">
      <path d="M ${(lx - 5.0).toFixed(1)} ${(by + 1.0).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 1.8).toFixed(1)} ${(lx + 4.6).toFixed(1)} ${(by + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      <path d="M ${(rx - 4.0).toFixed(1)} ${(by + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 1.8).toFixed(1)} ${(rx + 4.2).toFixed(1)} ${(by + 1.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
    </g>
  `;
}

export function renderCpNose(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const nx = cx + 6.8;
  const ny = cy + 2.6;
  const nose = character.parts.nose;

  if (nose === 'sculpted') {
    return `
      <g data-cp="nose-sculpted">
        <path d="M ${(nx - 0.5).toFixed(1)} ${(ny - 5.0).toFixed(1)} L ${(nx + 4.4).toFixed(1)} ${(ny + 8.0).toFixed(1)} Q ${(nx + 2.6).toFixed(1)} ${(ny + 9.8).toFixed(1)} ${(nx - 0.8).toFixed(1)} ${(ny + 9.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${(nx + 0.6).toFixed(1)}" cy="${(ny + 9.0).toFixed(1)}" r="0.8" fill="${ink}"/>
      </g>
    `;
  }
  if (nose === 'soft') {
    return `<path d="M ${nx.toFixed(1)} ${(ny - 0.8).toFixed(1)} Q ${(nx + 4.4).toFixed(1)} ${(ny + 6.0).toFixed(1)} ${(nx - 0.6).toFixed(1)} ${(ny + 9.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round"/>`;
  }
  return `
    <g data-cp="nose-minimal">
      <path d="M ${(nx - 0.2).toFixed(1)} ${(ny - 3.8).toFixed(1)} Q ${(nx + 1.2).toFixed(1)} ${(ny + 2.6).toFixed(1)} ${(nx + 3.6).toFixed(1)} ${(ny + 7.6).toFixed(1)} Q ${(nx + 1.8).toFixed(1)} ${(ny + 9.8).toFixed(1)} ${(nx - 1.0).toFixed(1)} ${(ny + 9.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${(nx + 0.4).toFixed(1)}" cy="${(ny + 8.9).toFixed(1)}" r="0.75" fill="${ink}"/>
    </g>
  `;
}

export function renderCpMouth(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 6.0;
  const my = cy + 25.0;
  const mouth = character.parts.mouth;

  if (mouth === 'warmGrin') {
    return `
      <g data-cp="mouth-grin">
        <path d="M ${(mx - 6.8).toFixed(1)} ${(my - 0.6).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 1.0).toFixed(1)} ${(mx + 7.0).toFixed(1)} ${(my - 0.8).toFixed(1)} C ${(mx + 5.4).toFixed(1)} ${(my + 5.8).toFixed(1)}, ${(mx - 4.6).toFixed(1)} ${(my + 5.8).toFixed(1)}, ${(mx - 6.8).toFixed(1)} ${(my - 0.6).toFixed(1)} Z" fill="${palette.lips.base}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (mouth === 'softOh') {
    return `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 1.2).toFixed(1)}" rx="2.9" ry="3.5" fill="${palette.lips.dark}" stroke="${ink}" stroke-width="1.8"/>`;
  }
  if (mouth === 'confidentSmirk') {
    return `<path d="M ${(mx - 5.4).toFixed(1)} ${(my + 1.2).toFixed(1)} Q ${(mx + 1.0).toFixed(1)} ${(my + 1.6).toFixed(1)} ${(mx + 6.6).toFixed(1)} ${(my - 1.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
  }
  if (mouth === 'calm') {
    return `<path d="M ${(mx - 4.4).toFixed(1)} ${(my + 0.6).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 1.2).toFixed(1)} ${(mx + 4.6).toFixed(1)} ${(my + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
  }
  if (mouth === 'softPetal') {
    return `
      <path d="M ${(mx - 5.8).toFixed(1)} ${(my + 0.4).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 4.4).toFixed(1)} ${(mx + 5.8).toFixed(1)} ${(my + 0.2).toFixed(1)} Q ${mx.toFixed(1)} ${(my - 1.2).toFixed(1)} ${(mx - 5.8).toFixed(1)} ${(my + 0.4).toFixed(1)} Z" fill="${palette.lips.base}" stroke="${ink}" stroke-width="1.65" stroke-linejoin="round"/>
    `;
  }
  return `<path d="M ${(mx - 5.8).toFixed(1)} ${(my - 0.2).toFixed(1)} Q ${(mx + 0.4).toFixed(1)} ${(my + 4.4).toFixed(1)} ${(mx + 6.4).toFixed(1)} ${(my - 0.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
}

export function renderCpCheek(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth * 0.86;
  const ink = palette.ink;
  const beardFill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 6.0;
  const my = cy + 25.0;
  const cheek = character.parts.cheek;
  if (cheek === 'none') return '';

  if (cheek === 'subtleMustache') {
    return `
      <g data-cp="beard-mustache">
        <path d="M ${(mx - 9.0).toFixed(1)} ${(my - 2.8).toFixed(1)}
          Q ${(mx - 3.8).toFixed(1)} ${(my - 7.0).toFixed(1)} ${(mx - 0.4).toFixed(1)} ${(my - 4.6).toFixed(1)}
          Q ${(mx + 3.4).toFixed(1)} ${(my - 7.0).toFixed(1)} ${(mx + 8.8).toFixed(1)} ${(my - 2.8).toFixed(1)}
          Q ${(mx + 4.0).toFixed(1)} ${(my - 2.4).toFixed(1)} ${mx.toFixed(1)} ${(my - 3.3).toFixed(1)}
          Q ${(mx - 4.2).toFixed(1)} ${(my - 2.4).toFixed(1)} ${(mx - 9.0).toFixed(1)} ${(my - 2.8).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'neatGoatee') {
    return `
      <g data-cp="beard-goatee">
        <path d="M ${(mx - 9.0).toFixed(1)} ${(my + 11.2).toFixed(1)}
          Q ${mx.toFixed(1)} ${(my + 7.6).toFixed(1)} ${(mx + 9.2).toFixed(1)} ${(my + 10.8).toFixed(1)}
          C ${(mx + 8.8).toFixed(1)} ${(cy + 46.5).toFixed(1)}, ${(mx + 3.8).toFixed(1)} ${(cy + 49.4).toFixed(1)}, ${(cx + 5.6).toFixed(1)} ${(cy + 49.4).toFixed(1)}
          C ${(cx - 1.8).toFixed(1)} ${(cy + 49.2).toFixed(1)}, ${(mx - 9.6).toFixed(1)} ${(cy + 45.2).toFixed(1)}, ${(mx - 9.0).toFixed(1)} ${(my + 11.2).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'fullTrimBeard') {
    return `
      <g data-cp="beard-full">
        <path d="M ${(cx - 24).toFixed(1)} ${(cy + 15).toFixed(1)}
          C ${(cx - 15).toFixed(1)} ${(cy + 21).toFixed(1)}, ${(mx - 10).toFixed(1)} ${(my - 7.8).toFixed(1)}, ${mx.toFixed(1)} ${(my - 7.0).toFixed(1)}
          C ${(mx + 9.8).toFixed(1)} ${(my - 7.5).toFixed(1)}, ${(cx + 22.5).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 25.5).toFixed(1)} ${(cy + 15).toFixed(1)}
          C ${(cx + 25.8).toFixed(1)} ${(cy + 33).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy + 48.5).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 50.4).toFixed(1)}
          C ${(cx - 9.2).toFixed(1)} ${(cy + 50.2).toFixed(1)}, ${(cx - 23.5).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 15).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'freckles') {
    return `
      <g data-cp="cheek-freckles" fill="${ink}" opacity="0.52">
        <circle cx="${(cx - 11).toFixed(1)}" cy="${(cy + 11).toFixed(1)}" r="1"/>
        <circle cx="${(cx - 7.2).toFixed(1)}" cy="${(cy + 13.4).toFixed(1)}" r="1"/>
        <circle cx="${(cx - 13.8).toFixed(1)}" cy="${(cy + 14.2).toFixed(1)}" r="1"/>
        <circle cx="${(cx + 16.5).toFixed(1)}" cy="${(cy + 11).toFixed(1)}" r="1"/>
        <circle cx="${(cx + 19.2).toFixed(1)}" cy="${(cy + 13.6).toFixed(1)}" r="1"/>
      </g>
    `;
  }

  const blushColor = cheek === 'rosy' ? '#E4897B' : '#E9A788';
  return `
    <g data-cp="cheek-blush" opacity="0.44">
      <ellipse cx="${(cx - 11).toFixed(1)}" cy="${(cy + 12.5).toFixed(1)}" rx="5.8" ry="3.2" fill="${blushColor}"/>
      <ellipse cx="${(cx + 18).toFixed(1)}" cy="${(cy + 12.5).toFixed(1)}" rx="4.4" ry="2.9" fill="${blushColor}"/>
    </g>
  `;
}

export function renderCpHairBack(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const ink = palette.ink;
  const fill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'sleekLong' || hair === 'teaLengthPart') {
    return `
      <path d="M ${(cx - 35).toFixed(1)} ${(cy - 13).toFixed(1)}
        C ${(cx - 45).toFixed(1)} ${(cy + 42).toFixed(1)}, ${(cx - 43).toFixed(1)} ${(cy + 102).toFixed(1)}, ${(cx - 36).toFixed(1)} ${(cy + 130).toFixed(1)}
        Q ${(cx - 6).toFixed(1)} ${(cy + 138).toFixed(1)} ${(cx + 28).toFixed(1)} ${(cy + 122).toFixed(1)}
        C ${(cx + 34).toFixed(1)} ${(cy + 84).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 13).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'frenchWaves') {
    return `
      <path d="M ${(cx - 36).toFixed(1)} ${(cy - 11).toFixed(1)}
        C ${(cx - 49).toFixed(1)} ${(cy + 25).toFixed(1)}, ${(cx - 41).toFixed(1)} ${(cy + 65).toFixed(1)}, ${(cx - 47).toFixed(1)} ${(cy + 92).toFixed(1)}
        Q ${(cx - 10).toFixed(1)} ${(cy + 108).toFixed(1)} ${(cx + 30).toFixed(1)} ${(cy + 88).toFixed(1)}
        C ${(cx + 37).toFixed(1)} ${(cy + 54).toFixed(1)}, ${(cx + 36).toFixed(1)} ${(cy + 19).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 11).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'layeredBob' || hair === 'bluntBangs' || hair === 'wolfMullet') {
    const len = hair === 'wolfMullet' ? 78 : 56;
    return `
      <path d="M ${(cx - 35).toFixed(1)} ${(cy - 13).toFixed(1)}
        C ${(cx - 45).toFixed(1)} ${(cy + 17).toFixed(1)}, ${(cx - 43).toFixed(1)} ${(cy + len - 8).toFixed(1)}, ${(cx - 33).toFixed(1)} ${(cy + len).toFixed(1)}
        Q ${(cx - 4).toFixed(1)} ${(cy + len + 9).toFixed(1)} ${(cx + 26).toFixed(1)} ${(cy + len - 4).toFixed(1)}
        C ${(cx + 34).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy + 6).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 13).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'highPonytail') {
    return `
      <path d="M ${(cx - 26).toFixed(1)} ${(cy - 28).toFixed(1)}
        C ${(cx - 56).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 62).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx - 49).toFixed(1)} ${(cy + 82).toFixed(1)}
        Q ${(cx - 36).toFixed(1)} ${(cy + 68).toFixed(1)} ${(cx - 32).toFixed(1)} ${(cy + 20).toFixed(1)}
        C ${(cx - 28).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 15).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 24).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'lowChignon' || hair === 'jadeHairpinBun') {
    return `<circle cx="${(cx - 31).toFixed(1)}" cy="${(cy + 15).toFixed(1)}" r="16" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`;
  }
  if (hair === 'twinBraids') {
    return `
      <g>
        <path d="M ${(cx - 30).toFixed(1)} ${(cy + 13).toFixed(1)} C ${(cx - 43).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy + 92).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy + 118).toFixed(1)} C ${(cx - 23).toFixed(1)} ${(cy + 98).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 52).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy + 19).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx + 19).toFixed(1)} ${(cy + 21).toFixed(1)} C ${(cx + 26).toFixed(1)} ${(cy + 56).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy + 92).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy + 114).toFixed(1)} C ${(cx + 11).toFixed(1)} ${(cy + 94).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy + 54).toFixed(1)}, ${(cx + 13).toFixed(1)} ${(cy + 23).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (hair === 'curlyCrown') {
    return `
      <path d="M ${(cx - 35).toFixed(1)} ${(cy + 19).toFixed(1)}
        C ${(cx - 50).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx - 49).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy - 38).toFixed(1)}
        C ${(cx - 24).toFixed(1)} ${(cy - 57).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 59).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 38).toFixed(1)}
        C ${(cx + 42).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 39).toFixed(1)} ${(cy + 4).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  return `
    <path d="M ${(cx - 33).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx - 39).toFixed(1)} ${(cy + 13).toFixed(1)}, ${(cx - 34).toFixed(1)} ${(cy + 30).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 35).toFixed(1)}
      L ${(cx + 13).toFixed(1)} ${(cy + 28).toFixed(1)}
      L ${(cx + 26).toFixed(1)} ${(cy - 11).toFixed(1)} Z"
      fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

export function renderCpHairFront(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.hair.base;
  const celHighlight = palette.hair.light;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'neatBuzz') {
    return `
      <path d="M ${(cx - 29).toFixed(1)} ${(cy - 11).toFixed(1)}
        C ${(cx - 31).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 15).toFixed(1)}
        Q ${(cx + 9).toFixed(1)} ${(cy - 28).toFixed(1)} ${(cx - 15).toFixed(1)} ${(cy - 22).toFixed(1)}
        L ${(cx - 25).toFixed(1)} ${(cy + 1).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }

  if (hair === 'curlyCrown') {
    return `
      <g data-cp="hair-curly">
        <path d="M ${(cx - 30).toFixed(1)} ${(cy + 5).toFixed(1)}
          C ${(cx - 43).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx - 41).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 42).toFixed(1)}
          C ${(cx - 13).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 15).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 40).toFixed(1)}
          C ${(cx + 38).toFixed(1)} ${(cy - 32).toFixed(1)}, ${(cx + 36).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 11).toFixed(1)}
          Q ${(cx + 17).toFixed(1)} ${(cy - 24).toFixed(1)} ${(cx + 4).toFixed(1)} ${(cy - 22).toFixed(1)}
          Q ${(cx - 9).toFixed(1)} ${(cy - 26).toFixed(1)} ${(cx - 19).toFixed(1)} ${(cy - 13).toFixed(1)}
          Q ${(cx - 24).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 26).toFixed(1)} ${(cy + 6).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 24).toFixed(1)} Q ${(cx - 20).toFixed(1)} ${(cy - 32).toFixed(1)} ${(cx - 13).toFixed(1)} ${(cy - 26).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.84"/>
        <path d="M ${(cx - 11).toFixed(1)} ${(cy - 40).toFixed(1)} Q ${(cx - 2).toFixed(1)} ${(cy - 48).toFixed(1)} ${(cx + 6).toFixed(1)} ${(cy - 39).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.84"/>
        <path d="M ${(cx + 9).toFixed(1)} ${(cy - 33).toFixed(1)} Q ${(cx + 17).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx + 22).toFixed(1)} ${(cy - 29).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.84"/>
        <path d="M ${(cx - 30).toFixed(1)} ${(cy - 8).toFixed(1)} Q ${(cx - 26).toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 22).toFixed(1)} ${(cy - 9).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.35" stroke-linecap="round" opacity="0.74"/>
      </g>
    `;
  }

  if (hair === 'texturedQuiff' || hair === 'sidePartCrop') {
    return `
      <g data-cp="hair-quiff">
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx - 37).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 51).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 53).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 34).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 15).toFixed(1)}
          C ${(cx + 19).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 13).toFixed(1)} ${(cy - 19).toFixed(1)}
          C ${(cx - 21).toFixed(1)} ${(cy - 13).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy + 4).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 17).toFixed(1)} ${(cy - 36).toFixed(1)}
          C ${(cx - 6).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy - 49).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy - 36).toFixed(1)}
          Q ${(cx + 7).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx - 11).toFixed(1)} ${(cy - 30).toFixed(1)} Z"
          fill="${celHighlight}" opacity="0.6"/>
        <path d="M ${(cx - 9).toFixed(1)} ${(cy - 24).toFixed(1)} Q ${(cx + 4).toFixed(1)} ${(cy - 31).toFixed(1)} ${(cx + 17).toFixed(1)} ${(cy - 26).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      </g>
    `;
  }

  if (hair === 'bluntBangs' || hair === 'layeredBob') {
    return `
      <g data-cp="hair-bangs">
        <path d="M ${(cx - 33).toFixed(1)} ${(cy + 15).toFixed(1)}
          C ${(cx - 38).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 51).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 51).toFixed(1)}
          C ${(cx + 26).toFixed(1)} ${(cy - 51).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 9).toFixed(1)}
          L ${(cx + 20).toFixed(1)} ${(cy - 15).toFixed(1)}
          L ${(cx + 13).toFixed(1)} ${(cy - 8).toFixed(1)}
          L ${(cx + 5).toFixed(1)} ${(cy - 16).toFixed(1)}
          L ${(cx - 4).toFixed(1)} ${(cy - 9).toFixed(1)}
          L ${(cx - 16).toFixed(1)} ${(cy - 16).toFixed(1)}
          C ${(cx - 24).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy + 9).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy + 17).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 21).toFixed(1)} ${(cy - 33).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(cy - 41).toFixed(1)} L ${(cx - 5).toFixed(1)} ${(cy - 35).toFixed(1)} L ${(cx - 16).toFixed(1)} ${(cy - 28).toFixed(1)} Z" fill="${celHighlight}" opacity="0.54"/>
        <path d="M ${(cx + 2).toFixed(1)} ${(cy - 41).toFixed(1)} L ${(cx + 14).toFixed(1)} ${(cy - 38).toFixed(1)} L ${(cx + 17).toFixed(1)} ${(cy - 30).toFixed(1)} L ${(cx + 4).toFixed(1)} ${(cy - 35).toFixed(1)} Z" fill="${celHighlight}" opacity="0.54"/>
      </g>
    `;
  }

  return `
    <g data-cp="hair-parted">
      <path d="M ${(cx - 32).toFixed(1)} ${(cy + 11).toFixed(1)}
        C ${(cx - 39).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 51).toFixed(1)}, ${(cx + 1).toFixed(1)} ${(cy - 52).toFixed(1)}
        C ${(cx + 25).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 36).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 9).toFixed(1)}
        L ${(cx + 22).toFixed(1)} ${(cy - 16).toFixed(1)}
        L ${(cx + 15).toFixed(1)} ${(cy - 8).toFixed(1)}
        Q ${(cx + 8).toFixed(1)} ${(cy - 17).toFixed(1)} ${(cx + 1).toFixed(1)} ${(cy - 24).toFixed(1)}
        Q ${(cx - 9).toFixed(1)} ${(cy - 15).toFixed(1)} ${(cx - 17).toFixed(1)} ${(cy - 6).toFixed(1)}
        L ${(cx - 24).toFixed(1)} ${(cy + 11).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(cx - 16).toFixed(1)} ${(cy - 37).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 45).toFixed(1)} ${(cx + 13).toFixed(1)} ${(cy - 37).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 39).toFixed(1)} ${(cx - 14).toFixed(1)} ${(cy - 32).toFixed(1)} Z" fill="${celHighlight}" opacity="0.5"/>
    </g>
  `;
}
