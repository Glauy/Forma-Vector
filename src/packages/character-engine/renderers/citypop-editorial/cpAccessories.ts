import type { CpRenderContext } from './cpAnatomy';

/**
 * City-Pop Editorial Eyewear, Headwear, Neck/Bag & Everyday Narrative Props Renderer (都市漫志清线).
 */
export function renderCpEyewear(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.eyewear;
  if (id === 'none') return '';

  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4.6;
  const rx = cx + 15.2;
  const ey = cy - 1.0;

  if (id === 'tintedSun') {
    return `
      <g data-cp="eyewear-sun">
        <rect x="${(lx - 8).toFixed(1)}" y="${(ey - 5.8).toFixed(1)}" width="15" height="11.4" rx="3.4" fill="${palette.accentPrimary.darker}" stroke="${ink}" stroke-width="2.0"/>
        <rect x="${(rx - 6.4).toFixed(1)}" y="${(ey - 5.8).toFixed(1)}" width="13.6" height="11.4" rx="3.4" fill="${palette.accentPrimary.darker}" stroke="${ink}" stroke-width="2.0"/>
        <line x1="${(lx + 7).toFixed(1)}" y1="${(ey - 1.2).toFixed(1)}" x2="${(rx - 6.4).toFixed(1)}" y2="${(ey - 1.2).toFixed(1)}" stroke="${ink}" stroke-width="2.0"/>
        <line x1="${(lx - 8).toFixed(1)}" y1="${(ey - 1.2).toFixed(1)}" x2="${(cx - 27).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="1.9"/>
      </g>
    `;
  }

  if (id === 'squareFrame' || id === 'catEye') {
    return `
      <g data-cp="eyewear-frame">
        <rect x="${(lx - 7.6).toFixed(1)}" y="${(ey - 5.8).toFixed(1)}" width="14.6" height="11.4" rx="${id === 'catEye' ? '4.4' : '1.8'}" fill="#FFFFFF" fill-opacity="0.2" stroke="${ink}" stroke-width="2.0"/>
        <rect x="${(rx - 6.4).toFixed(1)}" y="${(ey - 5.8).toFixed(1)}" width="13.2" height="11.4" rx="${id === 'catEye' ? '4.4' : '1.8'}" fill="#FFFFFF" fill-opacity="0.2" stroke="${ink}" stroke-width="2.0"/>
        <line x1="${(lx + 7).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(rx - 6.4).toFixed(1)}" y2="${(ey - 1).toFixed(1)}" stroke="${ink}" stroke-width="1.9"/>
        <line x1="${(lx - 7.6).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(cx - 27).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="1.8"/>
      </g>
    `;
  }

  return `
    <g data-cp="eyewear-round">
      <circle cx="${lx.toFixed(1)}" cy="${ey.toFixed(1)}" r="7.0" fill="#FFFFFF" fill-opacity="0.18" stroke="${ink}" stroke-width="1.85"/>
      <ellipse cx="${rx.toFixed(1)}" cy="${ey.toFixed(1)}" rx="6.3" ry="7.0" fill="#FFFFFF" fill-opacity="0.18" stroke="${ink}" stroke-width="1.85"/>
      <line x1="${(lx + 7.0).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(rx - 6.3).toFixed(1)}" y2="${(ey - 0.5).toFixed(1)}" stroke="${ink}" stroke-width="1.75"/>
      <line x1="${(lx - 7.0).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(cx - 27).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="1.75"/>
    </g>
  `;
}

export function renderCpHeadwear(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.headwear;
  if (id === 'none') return '';

  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const fill = palette.accentPrimary.base;
  const trim = palette.accentSecondary.base;

  if (id === 'baseballCap') {
    return `
      <g data-cp="headwear-cap">
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 19).toFixed(1)}
          C ${(cx - 32).toFixed(1)} ${(cy - 53).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 57).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 21).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 2).toFixed(1)} ${(cy - 53).toFixed(1)} Q ${(cx + 6).toFixed(1)} ${(cy - 36).toFixed(1)} ${(cx + 13).toFixed(1)} ${(cy - 20).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M ${(cx - 4).toFixed(1)} ${(cy - 21).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 25).toFixed(1)}, ${(cx + 50).toFixed(1)} ${(cy - 17).toFixed(1)}, ${(cx + 56).toFixed(1)} ${(cy - 7).toFixed(1)}
          C ${(cx + 41).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx - 13).toFixed(1)} ${(cy - 14).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="${(cx - 2).toFixed(1)}" cy="${(cy - 54).toFixed(1)}" r="2.5" fill="${trim}" stroke="${ink}" stroke-width="1.5"/>
      </g>
    `;
  }

  if (id === 'capHeadphones') {
    return `
      <g data-cp="headwear-cap-headphones">
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 19).toFixed(1)}
          C ${(cx - 32).toFixed(1)} ${(cy - 53).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 57).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 21).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 4).toFixed(1)} ${(cy - 21).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 25).toFixed(1)}, ${(cx + 49).toFixed(1)} ${(cy - 17).toFixed(1)}, ${(cx + 55).toFixed(1)} ${(cy - 7).toFixed(1)}
          C ${(cx + 40).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx - 13).toFixed(1)} ${(cy - 14).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 36).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy - 62).toFixed(1)}, ${(cx + 17).toFixed(1)} ${(cy - 48).toFixed(1)}"
          fill="none" stroke="${ink}" stroke-width="7.8" stroke-linecap="round"/>
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 36).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 11).toFixed(1)} ${(cy - 62).toFixed(1)}, ${(cx + 17).toFixed(1)} ${(cy - 48).toFixed(1)}"
          fill="none" stroke="${trim}" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="${(cx - 40).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="15" height="27" rx="7" fill="${trim}" stroke="${ink}" stroke-width="${sw}"/>
        <line x1="${(cx - 34).toFixed(1)}" y1="${(cy - 1).toFixed(1)}" x2="${(cx - 34).toFixed(1)}" y2="${(cy + 16).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      </g>
    `;
  }

  if (id === 'fishermanBeanie') {
    return `
      <g data-cp="headwear-fisherman-beanie">
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 19).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 59).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 19).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 33).toFixed(1)} ${(cy - 27).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 31).toFixed(1)} ${(cx + 32).toFixed(1)} ${(cy - 25).toFixed(1)}
          L ${(cx + 31).toFixed(1)} ${(cy - 12.5).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 17.5).toFixed(1)} ${(cx - 32).toFixed(1)} ${(cy - 14.5).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 16).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx - 16).toFixed(1)}" y2="${(cy - 15.5).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <line x1="${cx.toFixed(1)}" y1="${(cy - 28.5).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy - 17).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <line x1="${(cx + 15).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx + 15).toFixed(1)}" y2="${(cy - 15.5).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      </g>
    `;
  }

  if (id === 'headphones') {
    return `
      <g data-cp="headwear-headphones">
        <path d="M ${(cx - 30).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 37).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 4).toFixed(1)}"
          fill="none" stroke="${ink}" stroke-width="7.4" stroke-linecap="round"/>
        <path d="M ${(cx - 30).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 37).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 58).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 4).toFixed(1)}"
          fill="none" stroke="${fill}" stroke-width="3.4" stroke-linecap="round"/>
        <rect x="${(cx - 39).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="14" height="26" rx="6.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <line x1="${(cx - 33.5).toFixed(1)}" y1="${(cy - 1).toFixed(1)}" x2="${(cx - 33.5).toFixed(1)}" y2="${(cy + 15).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      </g>
    `;
  }

  if (id === 'bucketHat' || id === 'sunStrawHat') {
    const brimExtra = id === 'sunStrawHat' ? 16 : 6;
    return `
      <g data-cp="headwear-bucket">
        <path d="M ${(cx - 38 - brimExtra).toFixed(1)} ${(cy - 15).toFixed(1)}
          Q ${(cx + 4).toFixed(1)} ${(cy - 26).toFixed(1)} ${(cx + 42 + brimExtra).toFixed(1)} ${(cy - 11).toFixed(1)}
          Q ${(cx + 4).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 38 - brimExtra).toFixed(1)} ${(cy - 15).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 28).toFixed(1)} ${(cy - 19).toFixed(1)}
          L ${(cx - 24).toFixed(1)} ${(cy - 47).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 54).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy - 47).toFixed(1)}
          L ${(cx + 28).toFixed(1)} ${(cy - 17).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 12).toFixed(1)} ${(cx - 28).toFixed(1)} ${(cy - 19).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 27).toFixed(1)} ${(cy - 22).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 17).toFixed(1)} ${(cx + 27).toFixed(1)} ${(cy - 20).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.2"/>
      </g>
    `;
  }

  if (id === 'woolBeret' || id === 'vintageNewsboyCap') {
    return `
      <g data-cp="headwear-beret">
        <path d="M ${(cx - 38).toFixed(1)} ${(cy - 24).toFixed(1)}
          C ${(cx - 45).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 13).toFixed(1)} ${(cy - 62).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 36).toFixed(1)}
          C ${(cx + 38).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 17).toFixed(1)}, ${(cx + 21).toFixed(1)} ${(cy - 17).toFixed(1)}
          Q ${(cx - 4).toFixed(1)} ${(cy - 24).toFixed(1)} ${(cx - 34).toFixed(1)} ${(cy - 15).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 6).toFixed(1)} ${(cy - 52).toFixed(1)} Q ${(cx - 8).toFixed(1)} ${(cy - 60).toFixed(1)} ${(cx - 2).toFixed(1)} ${(cy - 60).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        ${id === 'vintageNewsboyCap' ? `<path d="M ${(cx + 2).toFixed(1)} ${(cy - 20).toFixed(1)} Q ${(cx + 30).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx + 45).toFixed(1)} ${(cy - 10).toFixed(1)} Q ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)} ${(cx - 2).toFixed(1)} ${(cy - 16).toFixed(1)} Z" fill="${trim}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>` : ''}
      </g>
    `;
  }

  if (id === 'mingHairCrown') {
    return `
      <g data-cp="headwear-ming-crown">
        <path d="M ${(cx - 17).toFixed(1)} ${(cy - 44).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 62).toFixed(1)} ${(cx + 17).toFixed(1)} ${(cy - 44).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 28).toFixed(1)}" y1="${(cy - 48).toFixed(1)}" x2="${(cx + 28).toFixed(1)}" y2="${(cy - 48).toFixed(1)}" stroke="${trim}" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="${cx.toFixed(1)}" cy="${(cy - 51).toFixed(1)}" r="3.2" fill="${trim}" stroke="${ink}" stroke-width="1.5"/>
      </g>
    `;
  }

  return `
    <g data-cp="headwear-hairpin">
      <line x1="${(cx - 48).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(cy - 36).toFixed(1)}" stroke="${fill}" stroke-width="3.8" stroke-linecap="round"/>
      <line x1="${(cx - 48).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(cy - 36).toFixed(1)}" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="${(cx - 46).toFixed(1)}" cy="${(cy - 26).toFixed(1)}" r="4.5" fill="${trim}" stroke="${ink}" stroke-width="1.7"/>
      ${id === 'tasselHairpin' ? `<line x1="${(cx - 46).toFixed(1)}" y1="${(cy - 21).toFixed(1)}" x2="${(cx - 48).toFixed(1)}" y2="${(cy + 8).toFixed(1)}" stroke="${trim}" stroke-width="2.5" stroke-linecap="round"/>` : ''}
    </g>
  `;
}

export function renderCpNeckBag(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.neckBag;
  if (id === 'none') return '';

  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const { cx, neckBaseY, shoulderY, chestY, hipY } = rig;
  const fill = palette.accentPrimary.base;
  const trim = palette.accentSecondary.base;

  if (id === 'neckTie') {
    return `
      <g data-cp="neck-tie">
        <path d="M ${(cx - 3).toFixed(1)} ${(neckBaseY + 15).toFixed(1)} L ${(cx + 7).toFixed(1)} ${(neckBaseY + 15).toFixed(1)} L ${(cx + 12).toFixed(1)} ${(hipY - 22).toFixed(1)} L ${(cx + 5).toFixed(1)} ${(hipY - 8).toFixed(1)} L ${(cx - 2).toFixed(1)} ${(hipY - 22).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 1).toFixed(1)}" y1="${(neckBaseY + 35).toFixed(1)}" x2="${(cx + 8).toFixed(1)}" y2="${(neckBaseY + 29).toFixed(1)}" stroke="${trim}" stroke-width="2.8"/>
        <line x1="${(cx - 1).toFixed(1)}" y1="${(neckBaseY + 57).toFixed(1)}" x2="${(cx + 9).toFixed(1)}" y2="${(neckBaseY + 51).toFixed(1)}" stroke="${trim}" stroke-width="2.8"/>
        <line x1="${(cx - 1).toFixed(1)}" y1="${(neckBaseY + 79).toFixed(1)}" x2="${(cx + 10).toFixed(1)}" y2="${(neckBaseY + 73).toFixed(1)}" stroke="${trim}" stroke-width="2.8"/>
        <line x1="${(cx - 2).toFixed(1)}" y1="${(neckBaseY + 67).toFixed(1)}" x2="${(cx + 11).toFixed(1)}" y2="${(neckBaseY + 67).toFixed(1)}" stroke="#E6B84B" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="${(cx - 2).toFixed(1)}" y1="${(neckBaseY + 67).toFixed(1)}" x2="${(cx + 11).toFixed(1)}" y2="${(neckBaseY + 67).toFixed(1)}" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M ${(cx - 4.5).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} L ${(cx + 8.5).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} L ${(cx + 6.5).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} L ${(cx - 2.5).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (id === 'silkScarf') {
    return `
      <g data-cp="neck-scarf">
        <path d="M ${(cx - 19).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} ${(cx + 21).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} L ${(cx + 19).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 36).toFixed(1)} ${(cx - 19).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 12).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} L ${(cx - 18).toFixed(1)} ${(chestY + 52).toFixed(1)} L ${(cx - 3).toFixed(1)} ${(chestY + 56).toFixed(1)} L ${(cx + 1).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 13).toFixed(1)}" y1="${(chestY + 46).toFixed(1)}" x2="${(cx - 4).toFixed(1)}" y2="${(chestY + 49).toFixed(1)}" stroke="${trim}" stroke-width="2.4"/>
      </g>
    `;
  }

  if (id === 'jadePendant') {
    return `
      <g data-cp="neck-jade">
        <path d="M ${(cx - 11).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 46).toFixed(1)} ${(cx + 13).toFixed(1)} ${(neckBaseY + 6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(neckBaseY + 38).toFixed(1)}" r="7.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(neckBaseY + 38).toFixed(1)}" r="2.2" fill="${palette.topPrimary.base}" stroke="${ink}" stroke-width="1.3"/>
      </g>
    `;
  }

  if (id === 'crossbodyBag') {
    return `
      <g data-cp="bag-crossbody">
        <path d="M ${(rig.leftShoulder.x + 12).toFixed(1)} ${(shoulderY + 2).toFixed(1)} L ${(cx + rig.hipHalfW + 8).toFixed(1)} ${(hipY + 8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M ${(rig.leftShoulder.x + 12).toFixed(1)} ${(shoulderY + 2).toFixed(1)} L ${(cx + rig.hipHalfW + 8).toFixed(1)} ${(hipY + 8).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linecap="round"/>
        <rect x="${(cx + rig.hipHalfW - 8).toFixed(1)}" y="${(hipY + 4).toFixed(1)}" width="35" height="29" rx="5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M ${(cx + rig.hipHalfW - 8).toFixed(1)} ${(hipY + 10).toFixed(1)} Q ${(cx + rig.hipHalfW + 9.5).toFixed(1)} ${(hipY + 22).toFixed(1)} ${(cx + rig.hipHalfW + 27).toFixed(1)} ${(hipY + 10).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
      </g>
    `;
  }

  // Canvas tote with leafy greens & French baguette peek
  const bagX = rig.leftShoulder.x - 16;
  const bagY = hipY - 2;
  const baguettePeek =
    id === 'canvasTote'
      ? `
        <path d="M ${(bagX + 6).toFixed(1)} ${bagY.toFixed(1)} C ${(bagX + 2).toFixed(1)} ${(bagY - 22).toFixed(1)}, ${(bagX + 16).toFixed(1)} ${(bagY - 24).toFixed(1)}, ${(bagX + 18).toFixed(1)} ${bagY.toFixed(1)} Z" fill="#8FB83B" stroke="${ink}" stroke-width="1.85"/>
        <line x1="${(bagX + 10).toFixed(1)}" y1="${(bagY - 16).toFixed(1)}" x2="${(bagX + 11).toFixed(1)}" y2="${(bagY - 2).toFixed(1)}" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M ${(bagX + 18).toFixed(1)} ${bagY.toFixed(1)} C ${(bagX + 20).toFixed(1)} ${(bagY - 25).toFixed(1)}, ${(bagX + 35).toFixed(1)} ${(bagY - 23).toFixed(1)}, ${(bagX + 32).toFixed(1)} ${bagY.toFixed(1)} Z" fill="#D49A5A" stroke="${ink}" stroke-width="1.85"/>
        <line x1="${(bagX + 23).toFixed(1)}" y1="${(bagY - 15).toFixed(1)}" x2="${(bagX + 28).toFixed(1)}" y2="${(bagY - 11).toFixed(1)}" stroke="${ink}" stroke-width="1.25" stroke-linecap="round"/>
      `
      : '';
  return `
    <g data-cp="bag-tote">
      <path d="M ${(rig.leftShoulder.x + 5).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 10).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${(rig.leftShoulder.x + 13).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 30).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      ${baguettePeek}
      <path d="M ${bagX.toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 41).toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 44).toFixed(1)} ${(bagY + 47).toFixed(1)} L ${(bagX - 3).toFixed(1)} ${(bagY + 47).toFixed(1)} Z" fill="#FAF7F0" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(bagX + 4).toFixed(1)}" y1="${(bagY + 12).toFixed(1)}" x2="${(bagX + 37).toFixed(1)}" y2="${(bagY + 12).toFixed(1)}" stroke="${trim}" stroke-width="3"/>
    </g>
  `;
}

export function renderCpProp(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.prop;
  if (id === 'none' || rig.rightHandMode !== 'grip') return '';

  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const w = rig.rightWrist;
  const fill = palette.accentPrimary.base;
  const trim = palette.accentSecondary.base;

  if (id === 'coffeeCup' || id === 'milkTeaCup' || id === 'teaThermos') {
    return `
      <g data-cp="prop-cup">
        <path d="M ${(w.x - 12).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 12).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 9).toFixed(1)} ${(w.y + 18).toFixed(1)} L ${(w.x - 9).toFixed(1)} ${(w.y + 18).toFixed(1)} Z" fill="#FAF7F0" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(w.x - 14).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 14).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 11).toFixed(1)} ${(w.y - 23).toFixed(1)} L ${(w.x - 11).toFixed(1)} ${(w.y - 23).toFixed(1)} Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="${w.x.toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="5.5" fill="${id === 'coffeeCup' ? '#2E6E4E' : fill}" stroke="${ink}" stroke-width="1.5"/>
        ${id === 'milkTeaCup' ? `<line x1="${(w.x + 3).toFixed(1)}" y1="${(w.y - 23).toFixed(1)}" x2="${(w.x + 7).toFixed(1)}" y2="${(w.y - 36).toFixed(1)}" stroke="${ink}" stroke-width="3.0" stroke-linecap="round"/>` : ''}
      </g>
    `;
  }

  if (id === 'vintageCamera') {
    return `
      <g data-cp="prop-camera">
        <rect x="${(w.x - 18).toFixed(1)}" y="${(w.y - 14).toFixed(1)}" width="36" height="24" rx="4" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <rect x="${(w.x - 18).toFixed(1)}" y="${(w.y - 14).toFixed(1)}" width="36" height="8" rx="2" fill="#E8E4DC" stroke="${ink}" stroke-width="1.75"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="7.5" fill="#2A2D34" stroke="${ink}" stroke-width="1.9"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="3.2" fill="${trim}"/>
      </g>
    `;
  }

  if (id === 'foldingFan' || id === 'roundSilkFan') {
    if (id === 'roundSilkFan') {
      return `
        <g data-cp="prop-silk-fan">
          <line x1="${w.x.toFixed(1)}" y1="${(w.y + 12).toFixed(1)}" x2="${(w.x + 4).toFixed(1)}" y2="${(w.y - 42).toFixed(1)}" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="${(w.x + 3).toFixed(1)}" cy="${(w.y - 26).toFixed(1)}" r="21" fill="#FAF7F0" stroke="${ink}" stroke-width="${sw}"/>
          <path d="M ${(w.x - 7).toFixed(1)} ${(w.y - 22).toFixed(1)} Q ${(w.x + 4).toFixed(1)} ${(w.y - 34).toFixed(1)} ${(w.x + 14).toFixed(1)} ${(w.y - 26).toFixed(1)}" fill="none" stroke="${fill}" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      `;
    }
    return `
      <g data-cp="prop-fan">
        <path d="M ${w.x.toFixed(1)} ${(w.y + 4).toFixed(1)} L ${(w.x - 20).toFixed(1)} ${(w.y - 28).toFixed(1)} A 36 36 0 0 1 ${(w.x + 28).toFixed(1)} ${(w.y - 24).toFixed(1)} Z" fill="#FAF7F0" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${w.x.toFixed(1)}" y1="${(w.y + 4).toFixed(1)}" x2="${(w.x - 6).toFixed(1)}" y2="${(w.y - 32).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${w.x.toFixed(1)}" y1="${(w.y + 4).toFixed(1)}" x2="${(w.x + 12).toFixed(1)}" y2="${(w.y - 30).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      </g>
    `;
  }

  if (id === 'umbrella' || id === 'oilPaperUmbrella') {
    return `
      <g data-cp="prop-umbrella">
        <line x1="${(w.x + 2).toFixed(1)}" y1="${(w.y - 16).toFixed(1)}" x2="${(w.x + 12).toFixed(1)}" y2="${(w.y + 110).toFixed(1)}" stroke="${ink}" stroke-width="3.0" stroke-linecap="round"/>
        <path d="M ${(w.x - 6).toFixed(1)} ${(w.y - 12).toFixed(1)} Q ${(w.x - 10).toFixed(1)} ${(w.y - 26).toFixed(1)} ${(w.x + 2).toFixed(1)} ${(w.y - 16).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.0" stroke-linecap="round"/>
        <path d="M ${(w.x + 1).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 15).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 14).toFixed(1)} ${(w.y + 92).toFixed(1)} L ${(w.x + 8).toFixed(1)} ${(w.y + 92).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (id === 'botanicalStem') {
    return `
      <g data-cp="prop-botanical">
        <path d="M ${(w.x - 2).toFixed(1)} ${(w.y + 22).toFixed(1)} Q ${(w.x + 6).toFixed(1)} ${(w.y - 8).toFixed(1)} ${(w.x + 12).toFixed(1)} ${(w.y - 42).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="${(w.x + 2).toFixed(1)}" cy="${(w.y - 22).toFixed(1)}" rx="7" ry="4" transform="rotate(-28 ${(w.x + 2).toFixed(1)} ${(w.y - 22).toFixed(1)})" fill="#82B642" stroke="${ink}" stroke-width="1.85"/>
        <circle cx="${(w.x + 13).toFixed(1)}" cy="${(w.y - 44).toFixed(1)}" r="7.5" fill="${fill}" stroke="${ink}" stroke-width="1.9"/>
        <circle cx="${(w.x + 13).toFixed(1)}" cy="${(w.y - 44).toFixed(1)}" r="2.8" fill="${trim}"/>
      </g>
    `;
  }

  return `
    <g data-cp="prop-book">
      <rect x="${(w.x - 16).toFixed(1)}" y="${(w.y - 18).toFixed(1)}" width="32" height="40" rx="3.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <line x1="${(w.x - 9).toFixed(1)}" y1="${(w.y - 18).toFixed(1)}" x2="${(w.x - 9).toFixed(1)}" y2="${(w.y + 22).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      <rect x="${(w.x - 3).toFixed(1)}" y="${(w.y - 6).toFixed(1)}" width="13" height="9" rx="1.5" fill="#FAF7F0" stroke="${ink}" stroke-width="1.35"/>
    </g>
  `;
}
