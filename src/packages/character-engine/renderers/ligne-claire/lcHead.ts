import type { LcRenderContext } from './lcAnatomy';

/**
 * 3/4 Turned Urban Ligne Claire Head, Face, Facial Hair & Hair Renderer (都市清线漫画).
 * Authentic visual grammar of Franco-Belgian Ligne Claire × Japanese City-Pop editorial packs:
 *  - Clean 3/4 oval/sculpted jaw with distinct near C-ear and crisp inner cartilage tick
 *  - Quiet, understated editorial eyes: compact crisp white open-circle sclera (`r ≈ 3.4px`)
 *    with pinpoint ink pupil (`r ≈ 1.45px`) + generous whitespace, OR pure solid ink dots (`serene`),
 *    OR gentle relaxed smile arcs (`warmSmile`) — never oversized cartoon egg eyes
 *  - Delicate 3/4 curved nose bridge + subtle nostril dot; quiet deadpan / relaxed mouths
 *  - Full editorial facial hair (`subtleMustache`, `neatGoatee`, `fullTrimBeard`)
 *  - Hair volume via crisp warm-white interior curl arcs on jet-black curls (`curlyCrown`)
 *    and matte flat cel-block highlight wedges on parted/shaggy hair
 */
export function renderLcHeadBase(ctx: LcRenderContext): string {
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
      C ${(cx - 28).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 10).toFixed(1)}
      C ${(cx + 27).toFixed(1)} ${(cy + 14).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy + 35).toFixed(1)}, ${(cx + 7).toFixed(1)} ${(cy + 44).toFixed(1)}
      C ${(cx - 6).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 32).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 12).toFixed(1)}
      Z
    `;
  } else if (shape === 'diamond' || shape === 'heart') {
    jawCurve = `
      M ${(cx - 26).toFixed(1)} ${(cy - 12).toFixed(1)}
      C ${(cx - 29).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 8).toFixed(1)}
      C ${(cx + 26).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 17).toFixed(1)} ${(cy + 37).toFixed(1)}, ${(cx + 5).toFixed(1)} ${(cy + 45).toFixed(1)}
      C ${(cx - 7).toFixed(1)} ${(cy + 42).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 10).toFixed(1)}
      Z
    `;
  } else {
    jawCurve = `
      M ${(cx - 27).toFixed(1)} ${(cy - 12).toFixed(1)}
      C ${(cx - 29).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 9).toFixed(1)}
      C ${(cx + 27).toFixed(1)} ${(cy + 15).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy + 37).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy + 45).toFixed(1)}
      C ${(cx - 8).toFixed(1)} ${(cy + 44).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 29).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy + 10).toFixed(1)}
      Z
    `;
  }

  // Distinct rounded near C-ear with crisp inner Y/S cartilage stroke
  const nearEar = `
    <path d="M ${(cx - 25).toFixed(1)} ${(cy - 2).toFixed(1)}
      C ${(cx - 35.5).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 36.5).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 16.5).toFixed(1)}"
      fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M ${(cx - 27.2).toFixed(1)} ${(cy + 3.2).toFixed(1)} C ${(cx - 31.8).toFixed(1)} ${(cy + 4.8).toFixed(1)}, ${(cx - 31.5).toFixed(1)} ${(cy + 11.2).toFixed(1)}, ${(cx - 26.8).toFixed(1)} ${(cy + 11.8).toFixed(1)}"
      fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-lc="head-base">
      <path d="${jawCurve}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${nearEar}
    </g>
  `;
}

export function renderLcEyes(ctx: LcRenderContext): string {
  const { rig, palette, character, gaze } = ctx;
  const ink = palette.ink;
  const dw = palette.detailStrokeWidth;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const eyeStyle = character.parts.eyes;
  const pupilShape = character.parts.pupilShape;

  // 3/4 eye placement with generous calm editorial spacing
  const lx = cx - 4.2;
  const rx = cx + 14.0;
  const ey = cy - 1.2;
  const gx = Math.max(-1.1, Math.min(1.1, gaze.dx * 0.52));
  const gy = Math.max(-0.9, Math.min(0.9, gaze.dy * 0.48));

  if (eyeStyle === 'warmSmile') {
    // Gentle relaxed downward-curved smile arcs (like the yellow-cap character!)
    return `
      <g data-lc="eyes-smile">
        <path d="M ${(lx - 4.4).toFixed(1)} ${(ey + 0.6).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 3.8).toFixed(1)} ${(lx + 4.2).toFixed(1)} ${(ey + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.0" stroke-linecap="round"/>
        <path d="M ${(rx - 3.8).toFixed(1)} ${(ey + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 3.5).toFixed(1)} ${(rx + 3.8).toFixed(1)} ${(ey + 0.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.0" stroke-linecap="round"/>
      </g>
    `;
  }

  if (eyeStyle === 'serene') {
    // Authentic Urban Ligne Claire pure solid ink-dot eyes + whisper-thin upper lid tick (like the olive-beanie guy!)
    const dotR = pupilShape === 'almond' ? 2.0 : 2.3;
    return `
      <g data-lc="eyes-dot">
        <circle cx="${(lx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${dotR.toFixed(1)}" fill="${ink}"/>
        <circle cx="${(rx + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${(dotR * 0.94).toFixed(1)}" fill="${ink}"/>
        <path d="M ${(lx - 3.6).toFixed(1)} ${(ey - 3.8).toFixed(1)} Q ${lx.toFixed(1)} ${(ey - 5.2).toFixed(1)} ${(lx + 3.4).toFixed(1)} ${(ey - 3.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}" stroke-linecap="round"/>
        <path d="M ${(rx - 3.1).toFixed(1)} ${(ey - 3.6).toFixed(1)} Q ${rx.toFixed(1)} ${(ey - 5.0).toFixed(1)} ${(rx + 3.1).toFixed(1)} ${(ey - 3.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}" stroke-linecap="round"/>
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

    // Classic Franco-Belgian comic bright white sclera + lively ink pupil
    return `
      <g>
        <defs><clipPath id="${clipId}"><ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${ryRad.toFixed(1)}"/></clipPath></defs>
        <ellipse cx="${x.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${rxRad.toFixed(1)}" ry="${ryRad.toFixed(1)}" fill="#FFFFFF" stroke="${ink}" stroke-width="1.9"/>
        <g clip-path="url(#${clipId})">
          <circle cx="${(x + gx).toFixed(1)}" cy="${(ey + gy).toFixed(1)}" r="${(pRad + 0.7).toFixed(1)}" fill="${ink}"/>
          ${sparkle}
        </g>
      </g>
    `;
  };

  // Classic lively Franco-Belgian comic eye scale (distinct from 6.0H City-Pop Editorial compact dot-ring eyes)
  const rxL = eyeStyle === 'bright' ? 5.6 : 4.9;
  const ryL = eyeStyle === 'bright' ? 6.0 : 5.2;
  const rxR = rxL * 0.86;
  const ryR = ryL * 0.96;

  return `
    <g data-lc="eyes">
      ${renderSingleEye(lx, rxL, ryL, `${ctx.clipPrefix}-lce-l`)}
      ${renderSingleEye(rx, rxR, ryR, `${ctx.clipPrefix}-lce-r`)}
    </g>
  `;
}

export function renderLcBrows(ctx: LcRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4.2;
  const rx = cx + 14.0;
  const by = cy - 10.6;
  const brow = character.parts.brows;

  // Thin, floating editorial brows with subtle natural asymmetry
  const thickness = brow === 'sculpted' || brow === 'straight' ? 2.05 : 1.72;

  if (brow === 'arched' || brow === 'softLift') {
    return `
      <g data-lc="brows">
        <path d="M ${(lx - 4.8).toFixed(1)} ${(by + 0.8).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 3.6).toFixed(1)} ${(lx + 4.4).toFixed(1)} ${(by + 0.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 3.8).toFixed(1)} ${(by + 0.4).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 3.2).toFixed(1)} ${(rx + 4.2).toFixed(1)} ${(by + 1.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  if (brow === 'straight') {
    return `
      <g data-lc="brows">
        <path d="M ${(lx - 4.8).toFixed(1)} ${(by + 0.8).toFixed(1)} L ${(lx + 4.4).toFixed(1)} ${(by + 1.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
        <path d="M ${(rx - 3.8).toFixed(1)} ${(by + 1.2).toFixed(1)} L ${(rx + 4.0).toFixed(1)} ${(by + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      </g>
    `;
  }
  return `
    <g data-lc="brows">
      <path d="M ${(lx - 4.8).toFixed(1)} ${(by + 1.0).toFixed(1)} Q ${lx.toFixed(1)} ${(by - 1.8).toFixed(1)} ${(lx + 4.4).toFixed(1)} ${(by + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
      <path d="M ${(rx - 3.8).toFixed(1)} ${(by + 0.6).toFixed(1)} Q ${rx.toFixed(1)} ${(by - 1.8).toFixed(1)} ${(rx + 4.0).toFixed(1)} ${(by + 1.0).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${thickness}" stroke-linecap="round"/>
    </g>
  `;
}

export function renderLcNose(ctx: LcRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const nx = cx + 6.2;
  const ny = cy + 2.2;
  const nose = character.parts.nose;

  if (nose === 'sculpted') {
    return `
      <g data-lc="nose-sculpted">
        <path d="M ${(nx - 0.5).toFixed(1)} ${(ny - 4.8).toFixed(1)} L ${(nx + 4.2).toFixed(1)} ${(ny + 7.6).toFixed(1)} Q ${(nx + 2.6).toFixed(1)} ${(ny + 9.4).toFixed(1)} ${(nx - 0.8).toFixed(1)} ${(ny + 8.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.78" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${(nx + 0.6).toFixed(1)}" cy="${(ny + 8.6).toFixed(1)}" r="0.8" fill="${ink}"/>
      </g>
    `;
  }
  if (nose === 'soft') {
    return `<path d="M ${nx.toFixed(1)} ${(ny - 0.8).toFixed(1)} Q ${(nx + 4.2).toFixed(1)} ${(ny + 5.8).toFixed(1)} ${(nx - 0.6).toFixed(1)} ${(ny + 8.6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.78" stroke-linecap="round"/>`;
  }
  // Delicate 3/4 curved editorial nose bridge + soft tip + subtle nostril accent
  return `
    <g data-lc="nose-minimal">
      <path d="M ${(nx - 0.2).toFixed(1)} ${(ny - 3.6).toFixed(1)} Q ${(nx + 1.2).toFixed(1)} ${(ny + 2.4).toFixed(1)} ${(nx + 3.4).toFixed(1)} ${(ny + 7.2).toFixed(1)} Q ${(nx + 1.8).toFixed(1)} ${(ny + 9.4).toFixed(1)} ${(nx - 1.0).toFixed(1)} ${(ny + 8.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${(nx + 0.4).toFixed(1)}" cy="${(ny + 8.5).toFixed(1)}" r="0.75" fill="${ink}"/>
    </g>
  `;
}

export function renderLcMouth(ctx: LcRenderContext): string {
  const { rig, palette, character } = ctx;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 5.6;
  const my = cy + 23.2;
  const mouth = character.parts.mouth;

  if (mouth === 'warmGrin') {
    // Relaxed friendly small open-crescent grin (matches Breton-stripe bearded character — no loud tooth block)
    return `
      <g data-lc="mouth-grin">
        <path d="M ${(mx - 6.6).toFixed(1)} ${(my - 0.6).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 1.0).toFixed(1)} ${(mx + 6.8).toFixed(1)} ${(my - 0.8).toFixed(1)} C ${(mx + 5.2).toFixed(1)} ${(my + 5.6).toFixed(1)}, ${(mx - 4.4).toFixed(1)} ${(my + 5.6).toFixed(1)}, ${(mx - 6.6).toFixed(1)} ${(my - 0.6).toFixed(1)} Z" fill="${palette.lips.base}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (mouth === 'softOh') {
    return `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 1.2).toFixed(1)}" rx="2.8" ry="3.4" fill="${palette.lips.dark}" stroke="${ink}" stroke-width="1.8"/>`;
  }
  if (mouth === 'confidentSmirk') {
    return `<path d="M ${(mx - 5.2).toFixed(1)} ${(my + 1.2).toFixed(1)} Q ${(mx + 1.0).toFixed(1)} ${(my + 1.6).toFixed(1)} ${(mx + 6.4).toFixed(1)} ${(my - 1.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
  }
  if (mouth === 'calm') {
    // Iconic quiet deadpan short horizontal editorial dash (shaggy boy / lime-sweater guy)
    return `<path d="M ${(mx - 4.2).toFixed(1)} ${(my + 0.6).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 1.2).toFixed(1)} ${(mx + 4.4).toFixed(1)} ${(my + 0.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
  }
  if (mouth === 'softPetal') {
    return `
      <path d="M ${(mx - 5.6).toFixed(1)} ${(my + 0.4).toFixed(1)} Q ${mx.toFixed(1)} ${(my + 4.4).toFixed(1)} ${(mx + 5.6).toFixed(1)} ${(my + 0.2).toFixed(1)} Q ${mx.toFixed(1)} ${(my - 1.2).toFixed(1)} ${(mx - 5.6).toFixed(1)} ${(my + 0.4).toFixed(1)} Z" fill="${palette.lips.base}" stroke="${ink}" stroke-width="1.65" stroke-linejoin="round"/>
    `;
  }
  // Subtle relaxed off-center smile (olive-beanie guy / yellow-cap woman)
  return `<path d="M ${(mx - 5.6).toFixed(1)} ${(my - 0.2).toFixed(1)} Q ${(mx + 0.4).toFixed(1)} ${(my + 4.2).toFixed(1)} ${(mx + 6.2).toFixed(1)} ${(my - 0.8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>`;
}

export function renderLcCheek(ctx: LcRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth * 0.86;
  const ink = palette.ink;
  const beardFill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const mx = cx + 5.6;
  const my = cy + 23.2;
  const cheek = character.parts.cheek;
  if (cheek === 'none') return '';

  if (cheek === 'subtleMustache') {
    // Chic split French editorial mustache right above upper lip (matches lime-sweater guy!)
    return `
      <g data-lc="beard-mustache">
        <path d="M ${(mx - 8.6).toFixed(1)} ${(my - 2.6).toFixed(1)}
          Q ${(mx - 3.6).toFixed(1)} ${(my - 6.8).toFixed(1)} ${(mx - 0.4).toFixed(1)} ${(my - 4.4).toFixed(1)}
          Q ${(mx + 3.2).toFixed(1)} ${(my - 6.8).toFixed(1)} ${(mx + 8.4).toFixed(1)} ${(my - 2.6).toFixed(1)}
          Q ${(mx + 3.8).toFixed(1)} ${(my - 2.4).toFixed(1)} ${mx.toFixed(1)} ${(my - 3.2).toFixed(1)}
          Q ${(mx - 4.0).toFixed(1)} ${(my - 2.4).toFixed(1)} ${(mx - 8.6).toFixed(1)} ${(my - 2.6).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'neatGoatee') {
    // Clean sculpted chin goatee (matches olive-beanie guy!)
    return `
      <g data-lc="beard-goatee">
        <path d="M ${(mx - 8.5).toFixed(1)} ${(my + 10.5).toFixed(1)}
          Q ${mx.toFixed(1)} ${(my + 7.2).toFixed(1)} ${(mx + 8.8).toFixed(1)} ${(my + 10.2).toFixed(1)}
          C ${(mx + 8.4).toFixed(1)} ${(cy + 42.5).toFixed(1)}, ${(mx + 3.6).toFixed(1)} ${(cy + 45.2).toFixed(1)}, ${(cx + 5.2).toFixed(1)} ${(cy + 45.2).toFixed(1)}
          C ${(cx - 1.5).toFixed(1)} ${(cy + 45.0).toFixed(1)}, ${(mx - 9.2).toFixed(1)} ${(cy + 41.2).toFixed(1)}, ${(mx - 8.5).toFixed(1)} ${(my + 10.5).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'fullTrimBeard') {
    // Trimmed full retro beard framing the mouth (matches Breton-stripe bearded guy!)
    return `
      <g data-lc="beard-full">
        <path d="M ${(cx - 22).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx - 14).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(mx - 9.5).toFixed(1)} ${(my - 7.5).toFixed(1)}, ${mx.toFixed(1)} ${(my - 6.8).toFixed(1)}
          C ${(mx + 9.2).toFixed(1)} ${(my - 7.2).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy + 17).toFixed(1)}, ${(cx + 23.5).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx + 23.8).toFixed(1)} ${(cy + 31).toFixed(1)}, ${(cx + 16.5).toFixed(1)} ${(cy + 44.5).toFixed(1)}, ${(cx + 5.5).toFixed(1)} ${(cy + 46.2).toFixed(1)}
          C ${(cx - 8.5).toFixed(1)} ${(cy + 46.0).toFixed(1)}, ${(cx - 21.5).toFixed(1)} ${(cy + 33).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
          fill="${beardFill}" stroke="${ink}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (cheek === 'freckles') {
    return `
      <g data-lc="cheek-freckles" fill="${ink}" opacity="0.52">
        <circle cx="${(cx - 10).toFixed(1)}" cy="${(cy + 10).toFixed(1)}" r="0.95"/>
        <circle cx="${(cx - 6.5).toFixed(1)}" cy="${(cy + 12.2).toFixed(1)}" r="0.95"/>
        <circle cx="${(cx - 12.5).toFixed(1)}" cy="${(cy + 13).toFixed(1)}" r="0.95"/>
        <circle cx="${(cx + 15.5).toFixed(1)}" cy="${(cy + 10).toFixed(1)}" r="0.95"/>
        <circle cx="${(cx + 18).toFixed(1)}" cy="${(cy + 12.5).toFixed(1)}" r="0.95"/>
      </g>
    `;
  }

  const blushColor = cheek === 'rosy' ? '#E4897B' : '#E9A788';
  return `
    <g data-lc="cheek-blush" opacity="0.44">
      <ellipse cx="${(cx - 10).toFixed(1)}" cy="${(cy + 11.5).toFixed(1)}" rx="5.5" ry="3.0" fill="${blushColor}"/>
      <ellipse cx="${(cx + 16.8).toFixed(1)}" cy="${(cy + 11.5).toFixed(1)}" rx="4.2" ry="2.8" fill="${blushColor}"/>
    </g>
  `;
}

export function renderLcHairBack(ctx: LcRenderContext): string {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const ink = palette.ink;
  const fill = palette.hair.base;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const hair = character.parts.hair;

  if (hair === 'sleekLong' || hair === 'teaLengthPart') {
    return `
      <path d="M ${(cx - 33).toFixed(1)} ${(cy - 12).toFixed(1)}
        C ${(cx - 42).toFixed(1)} ${(cy + 40).toFixed(1)}, ${(cx - 40).toFixed(1)} ${(cy + 98).toFixed(1)}, ${(cx - 34).toFixed(1)} ${(cy + 126).toFixed(1)}
        Q ${(cx - 6).toFixed(1)} ${(cy + 134).toFixed(1)} ${(cx + 26).toFixed(1)} ${(cy + 118).toFixed(1)}
        C ${(cx + 32).toFixed(1)} ${(cy + 80).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy + 22).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'frenchWaves') {
    return `
      <path d="M ${(cx - 34).toFixed(1)} ${(cy - 10).toFixed(1)}
        C ${(cx - 46).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy + 62).toFixed(1)}, ${(cx - 44).toFixed(1)} ${(cy + 88).toFixed(1)}
        Q ${(cx - 10).toFixed(1)} ${(cy + 104).toFixed(1)} ${(cx + 28).toFixed(1)} ${(cy + 84).toFixed(1)}
        C ${(cx + 35).toFixed(1)} ${(cy + 52).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'layeredBob' || hair === 'bluntBangs' || hair === 'wolfMullet') {
    const len = hair === 'wolfMullet' ? 74 : 52;
    return `
      <path d="M ${(cx - 33).toFixed(1)} ${(cy - 12).toFixed(1)}
        C ${(cx - 42).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 40).toFixed(1)} ${(cy + len - 8).toFixed(1)}, ${(cx - 31).toFixed(1)} ${(cy + len).toFixed(1)}
        Q ${(cx - 4).toFixed(1)} ${(cy + len + 8).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy + len - 4).toFixed(1)}
        C ${(cx + 32).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy + 6).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'highPonytail') {
    return `
      <path d="M ${(cx - 24).toFixed(1)} ${(cy - 26).toFixed(1)}
        C ${(cx - 52).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 58).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 46).toFixed(1)} ${(cy + 78).toFixed(1)}
        Q ${(cx - 34).toFixed(1)} ${(cy + 64).toFixed(1)} ${(cx - 30).toFixed(1)} ${(cy + 18).toFixed(1)}
        C ${(cx - 26).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 14).toFixed(1)}, ${(cx - 16).toFixed(1)} ${(cy - 22).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  if (hair === 'lowChignon' || hair === 'jadeHairpinBun') {
    return `
      <circle cx="${(cx - 29).toFixed(1)}" cy="${(cy + 14).toFixed(1)}" r="15" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
    `;
  }
  if (hair === 'twinBraids') {
    return `
      <g>
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 12).toFixed(1)} C ${(cx - 40).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx - 36).toFixed(1)} ${(cy + 88).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 114).toFixed(1)} C ${(cx - 22).toFixed(1)} ${(cy + 94).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 50).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy + 18).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx + 18).toFixed(1)} ${(cy + 20).toFixed(1)} C ${(cx + 24).toFixed(1)} ${(cy + 54).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy + 88).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy + 110).toFixed(1)} C ${(cx + 10).toFixed(1)} ${(cy + 90).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy + 52).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy + 22).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (hair === 'curlyCrown') {
    return `
      <path d="M ${(cx - 33).toFixed(1)} ${(cy + 18).toFixed(1)}
        C ${(cx - 47).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx - 46).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy - 35).toFixed(1)}
        C ${(cx - 22).toFixed(1)} ${(cy - 53).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy - 55).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 35).toFixed(1)}
        C ${(cx + 39).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 36).toFixed(1)} ${(cy + 4).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy + 13).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }
  // Short / medium editorial nape volume
  return `
    <path d="M ${(cx - 31).toFixed(1)} ${(cy - 8).toFixed(1)}
      C ${(cx - 36).toFixed(1)} ${(cy + 12).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy + 32).toFixed(1)}
      L ${(cx + 12).toFixed(1)} ${(cy + 26).toFixed(1)}
      L ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
      fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

export function renderLcHairFront(ctx: LcRenderContext): string {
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
      <path d="M ${(cx - 27).toFixed(1)} ${(cy - 10).toFixed(1)}
        C ${(cx - 29).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 14).toFixed(1)}
        Q ${(cx + 8).toFixed(1)} ${(cy - 26).toFixed(1)} ${(cx - 14).toFixed(1)} ${(cy - 20).toFixed(1)}
        L ${(cx - 23).toFixed(1)} ${(cy + 1).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  }

  if (hair === 'curlyCrown') {
    // Signature dense editorial curls with crisp warm-white interior curl arcs (matches lime-sweater guy!)
    return `
      <g data-lc="hair-curly">
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 5).toFixed(1)}
          C ${(cx - 40).toFixed(1)} ${(cy - 5).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 39).toFixed(1)}
          C ${(cx - 12).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 37).toFixed(1)}
          C ${(cx + 35).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${(cx + 16).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx + 4).toFixed(1)} ${(cy - 20).toFixed(1)}
          Q ${(cx - 8).toFixed(1)} ${(cy - 24).toFixed(1)} ${(cx - 18).toFixed(1)} ${(cy - 12).toFixed(1)}
          Q ${(cx - 22).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 24).toFixed(1)} ${(cy + 6).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Crisp warm-white interior curl arcs for dark-mass readability -->
        <path d="M ${(cx - 24).toFixed(1)} ${(cy - 22).toFixed(1)} Q ${(cx - 19).toFixed(1)} ${(cy - 30).toFixed(1)} ${(cx - 12).toFixed(1)} ${(cy - 24).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.82"/>
        <path d="M ${(cx - 10).toFixed(1)} ${(cy - 37).toFixed(1)} Q ${(cx - 2).toFixed(1)} ${(cy - 44).toFixed(1)} ${(cx + 5).toFixed(1)} ${(cy - 36).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.82"/>
        <path d="M ${(cx + 8).toFixed(1)} ${(cy - 31).toFixed(1)} Q ${(cx + 16).toFixed(1)} ${(cy - 37).toFixed(1)} ${(cx + 20).toFixed(1)} ${(cy - 27).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.45" stroke-linecap="round" opacity="0.82"/>
        <path d="M ${(cx - 28).toFixed(1)} ${(cy - 7).toFixed(1)} Q ${(cx - 24).toFixed(1)} ${(cy - 13).toFixed(1)} ${(cx - 21).toFixed(1)} ${(cy - 8).toFixed(1)}" fill="none" stroke="#FAF7F0" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
      </g>
    `;
  }

  if (hair === 'texturedQuiff' || hair === 'sidePartCrop') {
    // Sleek side-part hair with flat matte cel-block highlight wedge (matches bottom-right tie guy!)
    return `
      <g data-lc="hair-quiff">
        <path d="M ${(cx - 27).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 49).toFixed(1)}
          C ${(cx + 22).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 32).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 14).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 12).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 19).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy - 2).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 4).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Matte flat cel highlight wedge (no blur) -->
        <path d="M ${(cx - 16).toFixed(1)} ${(cy - 33).toFixed(1)}
          C ${(cx - 6).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 33).toFixed(1)}
          Q ${(cx + 6).toFixed(1)} ${(cy - 37).toFixed(1)} ${(cx - 10).toFixed(1)} ${(cy - 28).toFixed(1)} Z"
          fill="${celHighlight}" opacity="0.58"/>
        <path d="M ${(cx - 8).toFixed(1)} ${(cy - 22).toFixed(1)} Q ${(cx + 4).toFixed(1)} ${(cy - 29).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy - 24).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      </g>
    `;
  }

  if (hair === 'bluntBangs' || hair === 'layeredBob') {
    // Shaggy split bangs with flat cel crown highlight patches (matches middle-right shaggy boy!)
    return `
      <g data-lc="hair-bangs">
        <path d="M ${(cx - 31).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 47).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 8).toFixed(1)}
          L ${(cx + 19).toFixed(1)} ${(cy - 14).toFixed(1)}
          L ${(cx + 12).toFixed(1)} ${(cy - 7).toFixed(1)}
          L ${(cx + 5).toFixed(1)} ${(cy - 15).toFixed(1)}
          L ${(cx - 4).toFixed(1)} ${(cy - 8).toFixed(1)}
          L ${(cx - 15).toFixed(1)} ${(cy - 15).toFixed(1)}
          C ${(cx - 22).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy + 16).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Matte flat cel highlight patches across shaggy crown -->
        <path d="M ${(cx - 19).toFixed(1)} ${(cy - 30).toFixed(1)} L ${(cx - 10).toFixed(1)} ${(cy - 38).toFixed(1)} L ${(cx - 5).toFixed(1)} ${(cy - 32).toFixed(1)} L ${(cx - 15).toFixed(1)} ${(cy - 26).toFixed(1)} Z" fill="${celHighlight}" opacity="0.52"/>
        <path d="M ${(cx + 2).toFixed(1)} ${(cy - 38).toFixed(1)} L ${(cx + 13).toFixed(1)} ${(cy - 35).toFixed(1)} L ${(cx + 16).toFixed(1)} ${(cy - 28).toFixed(1)} L ${(cx + 4).toFixed(1)} ${(cy - 32).toFixed(1)} Z" fill="${celHighlight}" opacity="0.52"/>
      </g>
    `;
  }

  // Tousled parted editorial bangs with clean cel highlight wedge (middlePartFlow, sleekLong, frenchWaves, wolfMullet, etc.)
  return `
    <g data-lc="hair-parted">
      <path d="M ${(cx - 30).toFixed(1)} ${(cy + 10).toFixed(1)}
        C ${(cx - 36).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 1).toFixed(1)} ${(cy - 48).toFixed(1)}
        C ${(cx + 23).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 8).toFixed(1)}
        L ${(cx + 21).toFixed(1)} ${(cy - 15).toFixed(1)}
        L ${(cx + 14).toFixed(1)} ${(cy - 7).toFixed(1)}
        Q ${(cx + 7).toFixed(1)} ${(cy - 16).toFixed(1)} ${(cx + 1).toFixed(1)} ${(cy - 22).toFixed(1)}
        Q ${(cx - 8).toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 16).toFixed(1)} ${(cy - 6).toFixed(1)}
        L ${(cx - 22).toFixed(1)} ${(cy + 10).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(cx - 15).toFixed(1)} ${(cy - 34).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 41).toFixed(1)} ${(cx + 12).toFixed(1)} ${(cy - 34).toFixed(1)} Q ${(cx - 1).toFixed(1)} ${(cy - 36).toFixed(1)} ${(cx - 13).toFixed(1)} ${(cy - 29).toFixed(1)} Z" fill="${celHighlight}" opacity="0.48"/>
    </g>
  `;
}
