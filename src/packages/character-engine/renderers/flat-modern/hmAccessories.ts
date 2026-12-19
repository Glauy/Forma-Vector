import type { HmRenderContext } from './hmAnatomy';

/**
 * Humaaans Style Geometric Flat Accessories & Props Renderer (No-Stroke Silhouettes).
 */
export function renderHmEyewear(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.eyewear;
  if (id === 'none') return '';

  const frameColor = palette.accentPrimary.darker;
  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const lx = cx - 4;
  const rx = cx + 12.5;
  const ey = cy - 1.5;

  if (id === 'tintedSun') {
    return `
      <g data-hm="eyewear-sun">
        <rect x="${(lx - 7).toFixed(1)}" y="${(ey - 5).toFixed(1)}" width="13.5" height="9.5" rx="3" fill="${frameColor}"/>
        <rect x="${(rx - 6).toFixed(1)}" y="${(ey - 5).toFixed(1)}" width="12" height="9.5" rx="3" fill="${frameColor}"/>
        <line x1="${(lx + 6.5).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(rx - 6).toFixed(1)}" y2="${(ey - 1).toFixed(1)}" stroke="${frameColor}" stroke-width="2"/>
        <line x1="${(lx - 7).toFixed(1)}" y1="${(ey - 1).toFixed(1)}" x2="${(cx - 22).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${frameColor}" stroke-width="1.8"/>
      </g>
    `;
  }

  return `
    <g data-hm="eyewear-frame">
      <circle cx="${lx.toFixed(1)}" cy="${ey.toFixed(1)}" r="6" fill="none" stroke="${frameColor}" stroke-width="1.8"/>
      <ellipse cx="${rx.toFixed(1)}" cy="${ey.toFixed(1)}" rx="5.2" ry="6" fill="none" stroke="${frameColor}" stroke-width="1.8"/>
      <line x1="${(lx + 6).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(rx - 5.2).toFixed(1)}" y2="${(ey - 0.5).toFixed(1)}" stroke="${frameColor}" stroke-width="1.6"/>
      <line x1="${(lx - 6).toFixed(1)}" y1="${(ey - 0.5).toFixed(1)}" x2="${(cx - 22).toFixed(1)}" y2="${(ey + 1).toFixed(1)}" stroke="${frameColor}" stroke-width="1.6"/>
    </g>
  `;
}

export function renderHmHeadwear(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.headwear;
  if (id === 'none') return '';

  const cx = rig.headCx;
  const cy = rig.headCenterY;
  const fill = palette.accentPrimary.base;
  const shade = palette.accentPrimary.dark;
  const trim = palette.accentSecondary.base;

  if (id === 'baseballCap' || id === 'capHeadphones') {
    const phonesOverlay =
      id === 'capHeadphones'
        ? `
          <path d="M ${(cx - 25).toFixed(1)} ${(cy - 2).toFixed(1)} C ${(cx - 30).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="5.2" stroke-linecap="round"/>
          <rect x="${(cx - 32).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="12" height="22" rx="6" fill="${trim}"/>
        `
        : '';
    return `
      <g data-hm="headwear-cap">
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 16).toFixed(1)}
          C ${(cx - 27).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${fill}"/>
        <path d="M ${(cx - 4).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx + 20).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx + 42).toFixed(1)} ${(cy - 15).toFixed(1)}, ${(cx + 47).toFixed(1)} ${(cy - 7).toFixed(1)}
          C ${(cx + 34).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx - 10).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
          fill="${shade}"/>
        ${phonesOverlay}
      </g>
    `;
  }

  if (id === 'headphones') {
    return `
      <g data-hm="headwear-headphones">
        <path d="M ${(cx - 25).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 30).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 4).toFixed(1)}"
          fill="none" stroke="${shade}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="${(cx - 32).toFixed(1)}" y="${(cy - 6).toFixed(1)}" width="12" height="22" rx="6" fill="${fill}"/>
      </g>
    `;
  }

  if (id === 'bucketHat' || id === 'sunStrawHat') {
    const brimExtra = id === 'sunStrawHat' ? 14 : 5;
    return `
      <g data-hm="headwear-bucket">
        <path d="M ${(cx - 32 - brimExtra).toFixed(1)} ${(cy - 13).toFixed(1)}
          Q ${(cx + 3).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx + 35 + brimExtra).toFixed(1)} ${(cy - 9).toFixed(1)}
          Q ${(cx + 3).toFixed(1)} ${(cy - 2).toFixed(1)} ${(cx - 32 - brimExtra).toFixed(1)} ${(cy - 13).toFixed(1)} Z"
          fill="${shade}"/>
        <path d="M ${(cx - 23).toFixed(1)} ${(cy - 16).toFixed(1)}
          L ${(cx - 19).toFixed(1)} ${(cy - 40).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 45).toFixed(1)} ${(cx + 19).toFixed(1)} ${(cy - 40).toFixed(1)}
          L ${(cx + 23).toFixed(1)} ${(cy - 15).toFixed(1)} Z"
          fill="${fill}"/>
        <path d="M ${(cx - 22).toFixed(1)} ${(cy - 19).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 15).toFixed(1)} ${(cx + 22).toFixed(1)} ${(cy - 17).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.2"/>
      </g>
    `;
  }

  if (id === 'fishermanBeanie' || id === 'woolBeret' || id === 'vintageNewsboyCap') {
    return `
      <g data-hm="headwear-beanie">
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 16).toFixed(1)}
          C ${(cx - 29).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx + 23).toFixed(1)} ${(cy - 48).toFixed(1)}, ${(cx + 25).toFixed(1)} ${(cy - 16).toFixed(1)} Z"
          fill="${fill}"/>
        <path d="M ${(cx - 28).toFixed(1)} ${(cy - 22).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 25).toFixed(1)} ${(cx + 27).toFixed(1)} ${(cy - 20).toFixed(1)}
          L ${(cx + 26).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 27).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
          fill="${shade}"/>
      </g>
    `;
  }

  if (id === 'mingHairCrown') {
    return `
      <g data-hm="headwear-ming-crown">
        <path d="M ${(cx - 15).toFixed(1)} ${(cy - 36).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 52).toFixed(1)} ${(cx + 15).toFixed(1)} ${(cy - 36).toFixed(1)} Z" fill="${fill}"/>
        <line x1="${(cx - 24).toFixed(1)}" y1="${(cy - 40).toFixed(1)}" x2="${(cx + 24).toFixed(1)}" y2="${(cy - 40).toFixed(1)}" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>
      </g>
    `;
  }

  return `
    <g data-hm="headwear-hairpin">
      <line x1="${(cx - 42).toFixed(1)}" y1="${(cy - 22).toFixed(1)}" x2="${(cx - 5).toFixed(1)}" y2="${(cy - 31).toFixed(1)}" stroke="${fill}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="${(cx - 40).toFixed(1)}" cy="${(cy - 22).toFixed(1)}" r="4.2" fill="${trim}"/>
    </g>
  `;
}

export function renderHmNeckBag(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.neckBag;
  if (id === 'none') return '';

  const { cx, neckBaseY, shoulderY, chestY, hipY } = rig;
  const fill = palette.accentPrimary.base;
  const shade = palette.accentPrimary.dark;
  const trim = palette.accentSecondary.base;

  if (id === 'neckTie') {
    return `
      <g data-hm="neck-tie">
        <path d="M ${(cx - 3).toFixed(1)} ${(neckBaseY + 12).toFixed(1)} L ${(cx + 6).toFixed(1)} ${(neckBaseY + 12).toFixed(1)} L ${(cx + 10).toFixed(1)} ${(hipY - 22).toFixed(1)} L ${(cx + 4).toFixed(1)} ${(hipY - 8).toFixed(1)} L ${(cx - 2).toFixed(1)} ${(hipY - 22).toFixed(1)} Z" fill="${fill}"/>
        <path d="M ${(cx - 4.5).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} L ${(cx + 7.5).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} L ${(cx + 5.5).toFixed(1)} ${(neckBaseY + 16).toFixed(1)} L ${(cx - 2.5).toFixed(1)} ${(neckBaseY + 16).toFixed(1)} Z" fill="${shade}"/>
      </g>
    `;
  }

  if (id === 'silkScarf') {
    return `
      <g data-hm="neck-scarf">
        <path d="M ${(cx - 17).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 21).toFixed(1)} ${(cx + 18).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} L ${(cx + 16).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 32).toFixed(1)} ${(cx - 17).toFixed(1)} ${(neckBaseY + 18).toFixed(1)} Z" fill="${fill}"/>
        <path d="M ${(cx - 11).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} L ${(cx - 17).toFixed(1)} ${(chestY + 48).toFixed(1)} L ${(cx - 3).toFixed(1)} ${(chestY + 52).toFixed(1)} L ${(cx + 1).toFixed(1)} ${(neckBaseY + 21).toFixed(1)} Z" fill="${shade}"/>
      </g>
    `;
  }

  if (id === 'jadePendant') {
    return `
      <g data-hm="neck-jade">
        <path d="M ${(cx - 10).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 42).toFixed(1)} ${(cx + 12).toFixed(1)} ${(neckBaseY + 5).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="1.8"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(neckBaseY + 35).toFixed(1)}" r="7" fill="${fill}"/>
      </g>
    `;
  }

  if (id === 'crossbodyBag') {
    return `
      <g data-hm="bag-crossbody">
        <path d="M ${(rig.leftShoulder.x + 10).toFixed(1)} ${(shoulderY + 2).toFixed(1)} L ${(cx + rig.hipHalfW + 6).toFixed(1)} ${(hipY + 8).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="4.8" stroke-linecap="round"/>
        <rect x="${(cx + rig.hipHalfW - 8).toFixed(1)}" y="${(hipY + 4).toFixed(1)}" width="33" height="27" rx="6" fill="${fill}"/>
        <path d="M ${(cx + rig.hipHalfW - 8).toFixed(1)} ${(hipY + 8).toFixed(1)} Q ${(cx + rig.hipHalfW + 8.5).toFixed(1)} ${(hipY + 21).toFixed(1)} ${(cx + rig.hipHalfW + 25).toFixed(1)} ${(hipY + 8).toFixed(1)} Z" fill="${shade}"/>
      </g>
    `;
  }

  const bagX = rig.leftShoulder.x - 16;
  const bagY = hipY - 2;
  return `
    <g data-hm="bag-tote">
      <path d="M ${(rig.leftShoulder.x + 4).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 10).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${shade}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${(rig.leftShoulder.x + 12).toFixed(1)} ${(shoulderY + 4).toFixed(1)} L ${(bagX + 30).toFixed(1)} ${bagY.toFixed(1)}" fill="none" stroke="${shade}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${bagX.toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 38).toFixed(1)} ${bagY.toFixed(1)} L ${(bagX + 41).toFixed(1)} ${(bagY + 44).toFixed(1)} L ${(bagX - 3).toFixed(1)} ${(bagY + 44).toFixed(1)} Z" fill="${fill}"/>
      <line x1="${(bagX + 4).toFixed(1)}" y1="${(bagY + 12).toFixed(1)}" x2="${(bagX + 34).toFixed(1)}" y2="${(bagY + 12).toFixed(1)}" stroke="${trim}" stroke-width="3"/>
    </g>
  `;
}

export function renderHmProp(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.prop;
  if (id === 'none' || rig.rightHandMode !== 'grip') return '';

  const w = rig.rightWrist;
  const fill = palette.accentPrimary.base;
  const shade = palette.accentPrimary.dark;
  const trim = palette.accentSecondary.base;

  if (id === 'coffeeCup' || id === 'milkTeaCup' || id === 'teaThermos') {
    return `
      <g data-hm="prop-cup">
        <path d="M ${(w.x - 11).toFixed(1)} ${(w.y - 15).toFixed(1)} L ${(w.x + 11).toFixed(1)} ${(w.y - 15).toFixed(1)} L ${(w.x + 8.5).toFixed(1)} ${(w.y + 17).toFixed(1)} L ${(w.x - 8.5).toFixed(1)} ${(w.y + 17).toFixed(1)} Z" fill="#FFFFFF"/>
        <path d="M ${(w.x - 13).toFixed(1)} ${(w.y - 15).toFixed(1)} L ${(w.x + 13).toFixed(1)} ${(w.y - 15).toFixed(1)} L ${(w.x + 10.5).toFixed(1)} ${(w.y - 21).toFixed(1)} L ${(w.x - 10.5).toFixed(1)} ${(w.y - 21).toFixed(1)} Z" fill="${shade}"/>
        <rect x="${(w.x - 9.5).toFixed(1)}" y="${(w.y - 4).toFixed(1)}" width="19" height="11" rx="2" fill="${fill}"/>
      </g>
    `;
  }

  if (id === 'vintageCamera') {
    return `
      <g data-hm="prop-camera">
        <rect x="${(w.x - 17).toFixed(1)}" y="${(w.y - 13).toFixed(1)}" width="34" height="23" rx="5" fill="${fill}"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="7" fill="${shade}"/>
        <circle cx="${(w.x + 2).toFixed(1)}" cy="${(w.y + 1).toFixed(1)}" r="3.2" fill="${trim}"/>
      </g>
    `;
  }

  if (id === 'foldingFan' || id === 'roundSilkFan') {
    if (id === 'roundSilkFan') {
      return `
        <g data-hm="prop-silk-fan">
          <line x1="${w.x.toFixed(1)}" y1="${(w.y + 12).toFixed(1)}" x2="${(w.x + 4).toFixed(1)}" y2="${(w.y - 40).toFixed(1)}" stroke="${shade}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="${(w.x + 3).toFixed(1)}" cy="${(w.y - 24).toFixed(1)}" r="20" fill="#FAF7F0"/>
          <circle cx="${(w.x + 3).toFixed(1)}" cy="${(w.y - 24).toFixed(1)}" r="15" fill="${fill}" opacity="0.24"/>
        </g>
      `;
    }
    return `
      <g data-hm="prop-fan">
        <path d="M ${w.x.toFixed(1)} ${(w.y + 4).toFixed(1)} L ${(w.x - 19).toFixed(1)} ${(w.y - 27).toFixed(1)} A 34 34 0 0 1 ${(w.x + 27).toFixed(1)} ${(w.y - 23).toFixed(1)} Z" fill="${fill}"/>
      </g>
    `;
  }

  if (id === 'umbrella' || id === 'oilPaperUmbrella') {
    return `
      <g data-hm="prop-umbrella">
        <line x1="${(w.x + 2).toFixed(1)}" y1="${(w.y - 16).toFixed(1)}" x2="${(w.x + 12).toFixed(1)}" y2="${(w.y + 108).toFixed(1)}" stroke="${shade}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M ${(w.x + 1).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 15).toFixed(1)} ${(w.y + 16).toFixed(1)} L ${(w.x + 14).toFixed(1)} ${(w.y + 90).toFixed(1)} L ${(w.x + 8).toFixed(1)} ${(w.y + 90).toFixed(1)} Z" fill="${fill}"/>
      </g>
    `;
  }

  if (id === 'botanicalStem') {
    return `
      <g data-hm="prop-botanical">
        <path d="M ${(w.x - 2).toFixed(1)} ${(w.y + 20).toFixed(1)} Q ${(w.x + 6).toFixed(1)} ${(w.y - 8).toFixed(1)} ${(w.x + 12).toFixed(1)} ${(w.y - 40).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${(w.x + 13).toFixed(1)}" cy="${(w.y - 42).toFixed(1)}" r="7.5" fill="${fill}"/>
      </g>
    `;
  }

  return `
    <g data-hm="prop-book">
      <rect x="${(w.x - 15).toFixed(1)}" y="${(w.y - 17).toFixed(1)}" width="30" height="38" rx="4" fill="${fill}"/>
      <rect x="${(w.x - 15).toFixed(1)}" y="${(w.y - 17).toFixed(1)}" width="6" height="38" rx="2" fill="${shade}"/>
    </g>
  `;
}
