import type { IkRenderContext } from './ikAnatomy';

/**
 * Hand-Inked Comic Accessories & Handheld Props Renderer.
 * Bold marker-ink eyewear, headwear (Chinese hairpins/crowns, caps, beanies, headphones),
 * neckwear/bags, and expressive props (folding fan, silk fan, coffee, milk tea, camera, book).
 */
export function renderIkEyewear(ctx: IkRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.eyewear;
  if (id === 'none') return '';

  const ink = palette.ink;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4.2;
  const rx = cx + 14.0;
  const ey = cy - 1.5;

  if (id === 'tintedSun') {
    return `
      <g data-ik="eyewear-sun">
        <rect x="${(lx - 8).toFixed(1)}" y="${(ey - 6).toFixed(1)}" width="15" height="11.5" rx="3.5" fill="${ink}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="${(rx - 6.5).toFixed(1)}" y="${(ey - 6).toFixed(1)}" width="13.5" height="11.5" rx="3.5" fill="${ink}" stroke="${ink}" stroke-width="2.4"/>
        <line x1="${(lx - 5).toFixed(1)}" y1="${(ey - 2).toFixed(1)}" x2="${(lx - 1).toFixed(1)}" y2="${(ey - 4).toFixed(1)}" stroke="#FAF9F5" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="${(rx - 4).toFixed(1)}" y1="${(ey - 2).toFixed(1)}" x2="${rx.toFixed(1)}" y2="${(ey - 4).toFixed(1)}" stroke="#FAF9F5" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="${(lx + 7).toFixed(1)}" y1="${(ey - 1.5).toFixed(1)}" x2="${(rx - 6.5).toFixed(1)}" y2="${(ey - 1.5).toFixed(1)}" stroke="${ink}" stroke-width="2.4"/>
        <line x1="${(lx - 8).toFixed(1)}" y1="${(ey - 1.5).toFixed(1)}" x2="${(cx - 25).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="2.2"/>
      </g>
    `;
  }

  if (id === 'squareFrame' || id === 'catEye') {
    return `
      <g data-ik="eyewear-frame">
        <rect x="${(lx - 7.5).toFixed(1)}" y="${(ey - 6).toFixed(1)}" width="14.5" height="11.5" rx="${id === 'catEye' ? '4.5' : '2'}" fill="#FFFFFF" fill-opacity="0.18" stroke="${ink}" stroke-width="2.5"/>
        <rect x="${(rx - 6.5).toFixed(1)}" y="${(ey - 6).toFixed(1)}" width="13" height="11.5" rx="${id === 'catEye' ? '4.5' : '2'}" fill="#FFFFFF" fill-opacity="0.18" stroke="${ink}" stroke-width="2.5"/>
        <line x1="${(lx + 7).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(rx - 6.5).toFixed(1)}" y2="${(ey - 1).toFixed(1)}" stroke="${ink}" stroke-width="2.4"/>
        <line x1="${(lx - 7.5).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(cx - 25).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="2.2"/>
      </g>
    `;
  }

  return `
    <g data-ik="eyewear-round">
      <circle cx="${lx.toFixed(1)}" cy="${ey.toFixed(1)}" r="7.2" fill="#FFFFFF" fill-opacity="0.14" stroke="${ink}" stroke-width="2.4"/>
      <ellipse cx="${rx.toFixed(1)}" cy="${ey.toFixed(1)}" rx="6.4" ry="7.2" fill="#FFFFFF" fill-opacity="0.14" stroke="${ink}" stroke-width="2.4"/>
      <line x1="${(lx + 7.2).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(rx - 6.4).toFixed(1)}" y2="${(ey - 0.5).toFixed(1)}" stroke="${ink}" stroke-width="2.3"/>
      <line x1="${(lx - 7.2).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(cx - 25).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${ink}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderIkHeadwear(ctx: IkRenderContext): string {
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

  if (id === 'baseballCap' || id === 'capHeadphones') {
    const phonesOverlay =
      id === 'capHeadphones'
        ? `
          <path d="M ${(cx - 28).toFixed(1)} ${(cy - 2).toFixed(1)} C ${(cx - 35).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="7.4" stroke-linecap="round"/>
          <path d="M ${(cx - 28).toFixed(1)} ${(cy - 2).toFixed(1)} C ${(cx - 35).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="${(cx - 36).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="13" height="24" rx="6" fill="${trim}" stroke="${ink}" stroke-width="${sw}"/>
        `
        : '';
    return `
      <g data-ik="headwear-cap">
        <path d="M ${(cx - 29).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 30).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 20).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 2).toFixed(1)} ${(cy - 48).toFixed(1)} Q ${(cx + 6).toFixed(1)} ${(cy - 34).toFixed(1)} ${(cx + 12).toFixed(1)} ${(cy - 19).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M ${(cx - 4).toFixed(1)} ${(cy - 20).toFixed(1)}
          C ${(cx + 22).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 46).toFixed(1)} ${(cy - 16).toFixed(1)}, ${(cx + 52).toFixed(1)} ${(cy - 7).toFixed(1)}
          C ${(cx + 38).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx - 12).toFixed(1)} ${(cy - 13).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="${(cx - 2).toFixed(1)}" cy="${(cy - 49).toFixed(1)}" r="2.8" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
        ${phonesOverlay}
      </g>
    `;
  }

  if (id === 'headphones') {
    return `
      <g data-ik="headwear-headphones">
        <path d="M ${(cx - 28).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 4).toFixed(1)}"
          fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M ${(cx - 28).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 4).toFixed(1)}"
          fill="none" stroke="${fill}" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="${(cx - 36).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="13" height="24" rx="6" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      </g>
    `;
  }

  if (id === 'bucketHat' || id === 'sunStrawHat') {
    const brimExtra = id === 'sunStrawHat' ? 16 : 6;
    return `
      <g data-ik="headwear-bucket">
        <path d="M ${(cx - 36 - brimExtra).toFixed(1)} ${(cy - 14).toFixed(1)}
          Q ${(cx + 4).toFixed(1)} ${(cy - 24).toFixed(1)} ${(cx + 40 + brimExtra).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${(cx + 4).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 36 - brimExtra).toFixed(1)} ${(cy - 14).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 18).toFixed(1)}
          L ${(cx - 22).toFixed(1)} ${(cy - 44).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 50).toFixed(1)} ${(cx + 22).toFixed(1)} ${(cy - 44).toFixed(1)}
          L ${(cx + 26).toFixed(1)} ${(cy - 16).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 11).toFixed(1)} ${(cx - 26).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 25).toFixed(1)} ${(cy - 21).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 16).toFixed(1)} ${(cx + 25).toFixed(1)} ${(cy - 19).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.4"/>
      </g>
    `;
  }

  if (id === 'fishermanBeanie' || id === 'woolBeret' || id === 'vintageNewsboyCap') {
    return `
      <g data-ik="headwear-beanie">
        <path d="M ${(cx - 29).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 32).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 24).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 28).toFixed(1)} ${(cx + 30).toFixed(1)} ${(cy - 22).toFixed(1)}
          L ${(cx + 29).toFixed(1)} ${(cy - 11).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 16).toFixed(1)} ${(cx - 30).toFixed(1)} ${(cy - 13).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 14).toFixed(1)}" y1="${(cy - 24).toFixed(1)}" x2="${(cx - 14).toFixed(1)}" y2="${(cy - 14).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${cx.toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy - 15).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${(cx + 14).toFixed(1)}" y1="${(cy - 24).toFixed(1)}" x2="${(cx + 14).toFixed(1)}" y2="${(cy - 14).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      </g>
    `;
  }

  if (id === 'mingHairCrown') {
    return `
      <g data-ik="headwear-ming-crown">
        <path d="M ${(cx - 16).toFixed(1)} ${(cy - 40).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 58).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy - 40).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 26).toFixed(1)}" y1="${(cy - 44).toFixed(1)}" x2="${(cx + 26).toFixed(1)}" y2="${(cy - 44).toFixed(1)}" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${cx.toFixed(1)}" cy="${(cy - 47).toFixed(1)}" r="3.4" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
      </g>
    `;
  }

  return `
    <g data-ik="headwear-hairpin">
      <line x1="${(cx - 46).toFixed(1)}" y1="${(cy - 24).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(cy - 34).toFixed(1)}" stroke="${fill}" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="${(cx - 46).toFixed(1)}" y1="${(cy - 24).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(cy - 34).toFixed(1)}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${(cx - 44).toFixed(1)}" cy="${(cy - 24).toFixed(1)}" r="4.8" fill="${trim}" stroke="${ink}" stroke-width="2"/>
      ${id === 'tasselHairpin' ? `<line x1="${(cx - 44).toFixed(1)}" y1="${(cy - 19).toFixed(1)}" x2="${(cx - 46).toFixed(1)}" y2="${(cy + 8).toFixed(1)}" stroke="${trim}" stroke-width="2.8" stroke-linecap="round"/>` : ''}
    </g>
  `;
}

export function renderIkNeckBag(ctx: IkRenderContext): string {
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
      <g data-ik="neck-tie">
        <path d="M ${(cx - 3).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} L ${(cx + 7).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} L ${(cx + 12).toFixed(1)} ${(hipY - 22).toFixed(1)} L ${(cx + 5).toFixed(1)} ${(hipY - 8).toFixed(1)} L ${(cx - 2).toFixed(1)} ${(hipY - 22).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(cx - 1).toFixed(1)}" y1="${(neckBaseY + 34).toFixed(1)}" x2="${(cx + 8).toFixed(1)}" y2="${(neckBaseY + 28).toFixed(1)}" stroke="${trim}" stroke-width="3.2"/>
        <line x1="${(cx - 1).toFixed(1)}" y1="${(neckBaseY + 56).toFixed(1)}" x2="${(cx + 9).toFixed(1)}" y2="${(neckBaseY + 50).toFixed(1)}" stroke="${trim}" stroke-width="3.2"/>
        <path d="M ${(cx - 4.5).toFixed(1)} ${(neckBaseY + 9).toFixed(1)} L ${(cx + 8.5).toFixed(1)} ${(neckBaseY + 9).toFixed(1)} L ${(cx + 6.5).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} L ${(cx - 2.5).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (id === 'silkScarf') {
    return `
      <g data-ik="neck-scarf">
        <path d="M ${(cx - 18).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} ${(cx + 20).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} L ${(cx + 18).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 36).toFixed(1)} ${(cx - 18).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 12).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} L ${(cx - 18).toFixed(1)} ${(chestY + 52).toFixed(1)} L ${(cx - 3).toFixed(1)} ${(chestY + 56).toFixed(1)} L ${(cx + 1).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (id === 'jadePendant') {
    return `
      <g data-ik="neck-jade">
        <path d="M ${(cx - 11).toFixed(1)} ${(neckBaseY + 6).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 46).toFixed(1)} ${(cx + 13).toFixed(1)} ${(neckBaseY + 6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(neckBaseY + 38).toFixed(1)}" r="7.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(neckBaseY + 38).toFixed(1)}" r="2.2" fill="${palette.topPrimary.base}" stroke="${ink}" stroke-width="1.5"/>
      </g>
    `;
  }

  if (id === 'crossbodyBag') {
    return `
      <g data-ik="bag-crossbody">
        <path d="M ${(rig.leftShoulder.x + 10).toFixed(1)} ${(shoulderY + 2).toFixed(1)} L ${(cx + rig.hipHalfW + 6).toFixed(1)} ${(hipY + 8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
        <path d="M ${(rig.leftShoulder.x + 10).toFixed(1)} ${(shoulderY + 2).toFixed(1)} L ${(cx + rig.hipHalfW + 6).toFixed(1)} ${(hipY + 8).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="${(cx + rig.hipHalfW - 8).toFixed(1)}" y="${(hipY + 4).toFixed(1)}" width="34" height="28" rx="5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M ${(cx + rig.hipHalfW - 8).toFixed(1)} ${(hipY + 10).toFixed(1)} Q ${(cx + rig.hipHalfW + 9).toFixed(1)} ${(hipY + 22).toFixed(1)} ${(cx + rig.hipHalfW + 26).toFixed(1)} ${(hipY + 10).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}"/>
      </g>
    `;
  }

  const bagX = rig.leftShoulder.x - 16;
  const bagY = hipY - 2;
  return `
    <g data-ik="bag-tote">
      <path d="M ${(rig.leftShoulder.x + 4).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 10).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M ${(rig.leftShoulder.x + 12).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 30).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M ${bagX.toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 40).toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 43).toFixed(1)} ${(bagY + 46).toFixed(1)} L ${(bagX - 3).toFixed(1)} ${(bagY + 46).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(bagX + 4).toFixed(1)}" y1="${(bagY + 12).toFixed(1)}" x2="${(bagX + 36).toFixed(1)}" y2="${(bagY + 12).toFixed(1)}" stroke="${trim}" stroke-width="3.2"/>
    </g>
  `;
}

export function renderIkProp(ctx: IkRenderContext): string {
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
      <g data-ik="prop-cup">
        <path d="M ${(w.x - 12).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 12).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 9).toFixed(1)} ${(w.y + 18).toFixed(1)} L ${(w.x - 9).toFixed(1)} ${(w.y + 18).toFixed(1)} Z" fill="#FAF9F5" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(w.x - 14).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 14).toFixed(1)} ${(w.y - 16).toFixed(1)} L ${(w.x + 11).toFixed(1)} ${(w.y - 23).toFixed(1)} L ${(w.x - 11).toFixed(1)} ${(w.y - 23).toFixed(1)} Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="${w.x.toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="5.5" fill="${fill}" stroke="${ink}" stroke-width="1.8"/>
        ${id === 'milkTeaCup' ? `<line x1="${(w.x + 3).toFixed(1)}" y1="${(w.y - 23).toFixed(1)}" x2="${(w.x + 7).toFixed(1)}" y2="${(w.y - 36).toFixed(1)}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>` : ''}
      </g>
    `;
  }

  if (id === 'vintageCamera') {
    return `
      <g data-ik="prop-camera">
        <rect x="${(w.x - 18).toFixed(1)}" y="${(w.y - 14).toFixed(1)}" width="36" height="24" rx="4" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
        <rect x="${(w.x - 18).toFixed(1)}" y="${(w.y - 14).toFixed(1)}" width="36" height="8" rx="2" fill="#FAF9F5" stroke="${ink}" stroke-width="2"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="7.5" fill="${ink}" stroke="${ink}" stroke-width="2"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="3.2" fill="${trim}"/>
      </g>
    `;
  }

  if (id === 'foldingFan' || id === 'roundSilkFan') {
    if (id === 'roundSilkFan') {
      return `
        <g data-ik="prop-silk-fan">
          <line x1="${w.x.toFixed(1)}" y1="${(w.y + 12).toFixed(1)}" x2="${(w.x + 4).toFixed(1)}" y2="${(w.y - 42).toFixed(1)}" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="${(w.x + 3).toFixed(1)}" cy="${(w.y - 26).toFixed(1)}" r="21" fill="#FAF9F5" stroke="${ink}" stroke-width="${sw}"/>
          <path d="M ${(w.x - 7).toFixed(1)} ${(w.y - 22).toFixed(1)} Q ${(w.x + 4).toFixed(1)} ${(w.y - 34).toFixed(1)} ${(w.x + 14).toFixed(1)} ${(w.y - 26).toFixed(1)}" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;
    }
    return `
      <g data-ik="prop-fan">
        <path d="M ${w.x.toFixed(1)} ${(w.y + 4).toFixed(1)} L ${(w.x - 20).toFixed(1)} ${(w.y - 28).toFixed(1)} A 36 36 0 0 1 ${(w.x + 28).toFixed(1)} ${(w.y - 24).toFixed(1)} Z" fill="#FAF9F5" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${w.x.toFixed(1)}" y1="${(w.y + 4).toFixed(1)}" x2="${(w.x - 6).toFixed(1)}" y2="${(w.y - 32).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${w.x.toFixed(1)}" y1="${(w.y + 4).toFixed(1)}" x2="${(w.x + 12).toFixed(1)}" y2="${(w.y - 30).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      </g>
    `;
  }

  if (id === 'umbrella' || id === 'oilPaperUmbrella') {
    return `
      <g data-ik="prop-umbrella">
        <line x1="${(w.x + 2).toFixed(1)}" y1="${(w.y - 16).toFixed(1)}" x2="${(w.x + 12).toFixed(1)}" y2="${(w.y + 110).toFixed(1)}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M ${(w.x - 6).toFixed(1)} ${(w.y - 12).toFixed(1)} Q ${(w.x - 10).toFixed(1)} ${(w.y - 26).toFixed(1)} ${(w.x + 2).toFixed(1)} ${(w.y - 16).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M ${(w.x + 1).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 15).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 14).toFixed(1)} ${(w.y + 92).toFixed(1)} L ${(w.x + 8).toFixed(1)} ${(w.y + 92).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (id === 'botanicalStem') {
    return `
      <g data-ik="prop-botanical">
        <path d="M ${(w.x - 2).toFixed(1)} ${(w.y + 22).toFixed(1)} Q ${(w.x + 6).toFixed(1)} ${(w.y - 8).toFixed(1)} ${(w.x + 12).toFixed(1)} ${(w.y - 42).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="${(w.x + 2).toFixed(1)}" cy="${(w.y - 22).toFixed(1)}" rx="7" ry="4" transform="rotate(-28 ${(w.x + 2).toFixed(1)} ${(w.y - 22).toFixed(1)})" fill="#FAF9F5" stroke="${ink}" stroke-width="2.2"/>
        <circle cx="${(w.x + 13).toFixed(1)}" cy="${(w.y - 44).toFixed(1)}" r="7.5" fill="${fill}" stroke="${ink}" stroke-width="2.4"/>
      </g>
    `;
  }

  return `
    <g data-ik="prop-book">
      <rect x="${(w.x - 16).toFixed(1)}" y="${(w.y - 18).toFixed(1)}" width="32" height="40" rx="3.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <line x1="${(w.x - 9).toFixed(1)}" y1="${(w.y - 18).toFixed(1)}" x2="${(w.x - 9).toFixed(1)}" y2="${(w.y + 22).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      <rect x="${(w.x - 3).toFixed(1)}" y="${(w.y - 6).toFixed(1)}" width="13" height="9" rx="1.5" fill="#FAF9F5" stroke="${ink}" stroke-width="1.6"/>
    </g>
  `;
}
