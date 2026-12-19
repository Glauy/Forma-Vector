import type { FootStanceMode, Point2D, SolvedAnatomyRig } from '../types';

/**
 * 模特双足自然外旋视角类型：
 * - 'front-three-quarter'：承重左脚（~20° 微外旋正三分之二视角），呈现流畅脚背、足弓与微偏鞋头；
 * - 'side-three-quarter' ：造型右脚（~42° 秀场外八三分之二侧视角），清晰展示完整鞋身长度与鞋跟；
 * - 'lifted-pointed'     ：勾腿离地绷脚尖姿态（如 P024 抚发勾腿），隐藏地面接触投影并沿小腿延长线绷直足背。
 */
export type ModelFootPerspective = FootStanceMode;

export interface BareFootRenderOptions {
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  perspective: ModelFootPerspective;
  skinBase: string;
  skinShadow: string;
  stroke: string;
  strokeWidth: number;
  detailStrokeWidth: number;
}

export interface FootSockRenderOptions {
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  perspective: ModelFootPerspective;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface EditorialShoeRenderOptions {
  shoeId: string;
  bottomsId: string;
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  perspective: ModelFootPerspective;
  primaryBase: string;
  primaryDark: string;
  primaryDarker: string;
  secondaryBase: string;
  secondaryDarker: string;
  ink: string;
  strokeWidth: number;
}

export interface AnimeShoeRenderOptions {
  shoeId: string;
  bottomsId: string;
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  perspective: ModelFootPerspective;
  primaryBase: string;
  primaryDark: string;
  secondaryBase: string;
  ink: string;
  strokeWidth: number;
}

/**
 * 逐脚解算独立地面鞋底 Y 坐标：
 * 在前后错步（leftAnkle.y !== rightAnkle.y）时保持每只鞋的真实物理高度一致，
 * 避免传统全局 soleY 导致的鞋帮被拉长或压扁问题，同时形成自然的 2.5D 地面纵深。
 */
export function resolveFootSoleY(ankle: Point2D, rig: SolvedAnatomyRig): number {
  const footHeight = rig.soleY - rig.ankleY;
  return ankle.y + footHeight;
}

/**
 * 解算地面投影锚点：
 * - 接地双足返回精确的鞋底投影中心；
 * - 勾腿离地态（`lifted-pointed`）返回 `visible: false`，由阴影绘制层跳过接触椭圆。
 */
export function resolveFootShadowAnchor(
  ankle: Point2D,
  rig: SolvedAnatomyRig,
  perspective: ModelFootPerspective
): { cx: number; cy: number; rx: number; ry: number; visible: boolean } {
  const soleY = resolveFootSoleY(ankle, rig);
  if (perspective === 'lifted-pointed') {
    return { cx: ankle.x, cy: rig.soleY + 3.2, rx: 12, ry: 3.0, visible: false };
  }
  if (perspective === 'side-three-quarter') {
    return { cx: ankle.x + 8.5, cy: soleY + 3.2, rx: 21.5, ry: 4.1, visible: true };
  }
  return { cx: ankle.x - 1.8, cy: soleY + 3.2, rx: 15.5, ry: 3.9, visible: true };
}

/**
 * 靴筒与长裙/长裤下摆的防穿模避让解算器：
 * 由于图层平面中 shoesFront 位于 bottoms 之上，高帮靴（切尔西靴/布靴/高帮鞋）
 * 在搭配及踝长裙或垂感长裤时若不收口，靴筒顶部会直接盖在裙摆或裤脚表面导致穿模。
 * 此函数根据当前下装的真实下摆 Y 位置，自动将靴筒口收敛到下摆下方或自然衔接处。
 */
export function resolveBootShaftTopY(
  bottomsId: string,
  ankle: Point2D,
  desiredTopY: number,
  rig: SolvedAnatomyRig
): number {
  const ay = ankle.y;
  // 及踝超长裙（明制长马面裙 / 宋裤）：下摆已逼近脚踝，靴筒完全隐入裙摆之下
  if (bottomsId === 'mingMamianLong' || bottomsId === 'songKuWidePants') {
    return Math.max(desiredTopY, Math.max(rig.ankleY - 4, ay - 2));
  }
  // 常规长裤（直筒西裤 / 阔腿牛仔 / 工装裤 / 复古背带裤）：裤脚下缘约在 ankleY - 6 ~ ankleY - 12
  if (
    bottomsId === 'tailoredTrousers' ||
    bottomsId === 'wideJeans' ||
    bottomsId === 'cargoPants' ||
    bottomsId === 'pleatedTrouserSuspenders'
  ) {
    return Math.max(desiredTopY, ay - 6);
  }
  // 灯笼束脚裤：束口在 ankle.y - 18 左右
  if (bottomsId === 'lanternCuffPants') {
    return Math.max(desiredTopY, ay - 12);
  }
  // 改良马面裙 / 旗袍开衩长裙：裙摆约在 rig.ankleY - 26 ~ -28
  if (bottomsId === 'mamianSkirt' || bottomsId === 'qiPaoSlitSkirt') {
    return Math.max(desiredTopY, rig.ankleY - 22);
  }
  // 短裤、短裙、百褶中长裙、九分裤：完整展现靴筒线条（上限收敛为优雅中短靴高度）
  return desiredTopY;
}

/**
 * 构建带自然外旋角度的解剖级裸足路径（脚踝 -> 足背 -> 脚趾/足底 -> 足跟）。
 * 彻底修复过去小腿路径在 ankleY 戛然而止导致玛丽珍鞋、平底单鞋、布鞋出现悬空断层的问题。
 */
function buildBareFootPath(
  ankle: Point2D,
  rig: SolvedAnatomyRig,
  perspective: ModelFootPerspective,
  inset = 0
): string {
  const ax = ankle.x;
  const ay = ankle.y;
  const soleY = resolveFootSoleY(ankle, rig) - 1.6;
  const aHalf = Math.max(5.8, rig.calfHalfW * 0.56) - inset * 0.35;

  if (perspective === 'lifted-pointed') {
    // 勾腿绷脚尖轮廓：足背沿斜外上方优雅绷直，足跟圆润收敛，脚尖轻巧朝外延伸
    const tipX = ax + 22.0 - inset;
    const tipY = ay + 12.5 - inset * 0.3;
    return `
      M ${(ax - aHalf).toFixed(1)} ${(ay - 3.5).toFixed(1)}
      C ${(ax - aHalf - 1.4).toFixed(1)} ${(ay + 6.0).toFixed(1)},
        ${(ax - aHalf + 1.2).toFixed(1)} ${(ay + 12.5).toFixed(1)},
        ${(ax + 4.0).toFixed(1)} ${(ay + 13.5).toFixed(1)}
      Q ${(ax + 14.0).toFixed(1)} ${(ay + 15.2).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}
      C ${(tipX + 2.4).toFixed(1)} ${(tipY - 1.2).toFixed(1)},
        ${(tipX + 0.6).toFixed(1)} ${(tipY - 5.4).toFixed(1)},
        ${(ax + 12.5 - inset * 0.4).toFixed(1)} ${(ay + 2.5).toFixed(1)}
      C ${(ax + aHalf + 3.6).toFixed(1)} ${(ay + 0.8).toFixed(1)},
        ${(ax + aHalf + 0.8).toFixed(1)} ${(ay - 1.5).toFixed(1)},
        ${(ax + aHalf).toFixed(1)} ${(ay - 3.5).toFixed(1)}
      Z
    `;
  }

  if (perspective === 'side-three-quarter') {
    // 右脚（造型脚）：约 42° 向右外展，流畅脚背斜坡直抵前掌，足跟圆润收于踝后
    const heelX = ax - aHalf - 3.0 + inset;
    const toeX = ax + 24.5 - inset;
    return `
      M ${(ax - aHalf).toFixed(1)} ${(ay - 4).toFixed(1)}
      C ${(ax - aHalf - 1.8).toFixed(1)} ${(ay + 10).toFixed(1)},
        ${(heelX - 1.2).toFixed(1)} ${(soleY - 7).toFixed(1)},
        ${(heelX + 2.2).toFixed(1)} ${soleY.toFixed(1)}
      Q ${(ax + 8.5).toFixed(1)} ${(soleY + 1.4).toFixed(1)} ${(toeX - 2.5).toFixed(1)} ${soleY.toFixed(1)}
      C ${(toeX + 2.0).toFixed(1)} ${(soleY - 1.0).toFixed(1)},
        ${(toeX + 1.4).toFixed(1)} ${(soleY - 7.5).toFixed(1)},
        ${(ax + 15.5 - inset * 0.5).toFixed(1)} ${(soleY - 12.5).toFixed(1)}
      C ${(ax + aHalf + 4.5).toFixed(1)} ${(ay + 10).toFixed(1)},
        ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 3).toFixed(1)},
        ${(ax + aHalf).toFixed(1)} ${(ay - 4).toFixed(1)}
      Z
    `;
  }

  // 左脚（承重脚）：约 20° 微向左外旋的正三分之二视角，外侧略丰盈、内侧呈现柔美足弓收腰
  const outerToeX = ax - 11.8 + inset;
  const innerToeX = ax + 7.2 - inset;
  return `
    M ${(ax - aHalf).toFixed(1)} ${(ay - 4).toFixed(1)}
    C ${(ax - aHalf - 2.6).toFixed(1)} ${(ay + 10).toFixed(1)},
      ${(outerToeX - 1.5).toFixed(1)} ${(soleY - 8).toFixed(1)},
      ${(outerToeX + 1.6).toFixed(1)} ${(soleY - 1.0).toFixed(1)}
    Q ${(ax - 2.4).toFixed(1)} ${(soleY + 2.6).toFixed(1)} ${(innerToeX - 1.0).toFixed(1)} ${(soleY - 1.2).toFixed(1)}
    C ${(innerToeX + 1.8).toFixed(1)} ${(soleY - 8).toFixed(1)},
      ${(ax + aHalf + 1.4).toFixed(1)} ${(ay + 10).toFixed(1)},
      ${(ax + aHalf).toFixed(1)} ${(ay - 4).toFixed(1)}
    Z
  `;
}

/**
 * 渲染解剖级模特裸足（挂载在 legsBase 图层），含柔和脚背肌理与踝骨细节。
 * 无论搭配浅口单鞋、玛丽珍搭扣鞋还是云履布鞋，脚踝与鞋面之间都有完整肌肤自然衔接。
 */
export function renderModelBareFoot(opts: BareFootRenderOptions): string {
  const { ankle, rig, perspective, skinBase, skinShadow, stroke, strokeWidth, detailStrokeWidth } = opts;
  const ax = ankle.x;
  const ay = ankle.y;
  const footPath = buildBareFootPath(ankle, rig, perspective, 0);

  // 轻微踝骨与脚背肌腱阴影，让浅口鞋露出的脚背更有立体感
  const instepCue =
    perspective === 'side-three-quarter'
      ? `
        <path d="M ${(ax - 3.6).toFixed(1)} ${(ay + 1.5).toFixed(1)} Q ${(ax - 1.2).toFixed(1)} ${(ay + 4.8).toFixed(1)} ${(ax + 2.4).toFixed(1)} ${(ay + 2.6).toFixed(1)}" fill="none" stroke="${skinShadow}" stroke-width="${detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="0.72"/>
        <path d="M ${(ax + 4.2).toFixed(1)} ${(ay + 8.5).toFixed(1)} Q ${(ax + 9.8).toFixed(1)} ${(ay + 13.5).toFixed(1)} ${(ax + 14.5).toFixed(1)} ${(ay + 17.0).toFixed(1)}" fill="none" stroke="${skinShadow}" stroke-width="${(detailStrokeWidth * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.5"/>
      `
      : `
        <path d="M ${(ax - 3.5).toFixed(1)} ${(ay + 2.5).toFixed(1)} Q ${(ax - 0.5).toFixed(1)} ${(ay + 5.2).toFixed(1)} ${(ax + 3.2).toFixed(1)} ${(ay + 2.2).toFixed(1)}" fill="none" stroke="${skinShadow}" stroke-width="${detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="0.68"/>
      `;

  // 顶部极细无描边遮盖贴片：消除小腿轮廓线与脚背连接处的横截硬缝
  const aHalf = Math.max(5.5, rig.calfHalfW * 0.53);
  const seamBlend = `<ellipse cx="${ax.toFixed(1)}" cy="${(ay - 1.5).toFixed(1)}" rx="${(aHalf - 0.5).toFixed(1)}" ry="3.2" fill="${skinBase}"/>`;

  return `
    <g data-anatomy="bare-foot-${perspective}">
      <path d="${footPath}" fill="${skinBase}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
      ${seamBlend}
      ${instepCue}
    </g>
  `;
}

/**
 * 渲染贴合 3/4 脚背的袜套脚部（挂载在 socks 图层，无缝延伸进各类低帮/浅口鞋内）。
 */
export function renderModelFootSock(opts: FootSockRenderOptions): string {
  const { ankle, rig, perspective, fill, stroke, strokeWidth } = opts;
  const footPath = buildBareFootPath(ankle, rig, perspective, 0.35);
  return `<path d="${footPath}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
}

// ============================================================================
// 商业时装插画（editorial-fashion）3/4 立体鞋履渲染器
// 覆盖全部 10 款鞋型，左脚呈 ~20° 正三分之二微外旋，右脚呈 ~42° 秀场三分之二侧轮廓
// ============================================================================

export function renderEditorialModelShoe(opts: EditorialShoeRenderOptions): string {
  const {
    shoeId,
    bottomsId,
    ankle,
    rig,
    perspective,
    primaryBase,
    primaryDark,
    primaryDarker,
    secondaryBase,
    secondaryDarker,
    ink,
    strokeWidth: sw,
  } = opts;

  if (perspective === 'lifted-pointed') {
    const inner = renderEditorialModelShoe({
      ...opts,
      perspective: 'side-three-quarter',
    });
    return `<g transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})">${inner}</g>`;
  }

  const ax = ankle.x;
  const ay = ankle.y;
  const soleY = resolveFootSoleY(ankle, rig);
  const aHalf = Math.max(6.4, rig.calfHalfW * 0.6);
  const isSide = perspective === 'side-three-quarter';

  // ---------------- 1. 切尔西短靴 / 千层底布靴 / 高帮运动鞋（带智能下摆避让） ----------------
  if (shoeId === 'chelseaBoots' || shoeId === 'chineseAnkleBoots' || shoeId === 'highTops') {
    const rawTopOffset = shoeId === 'chelseaBoots' ? 30 : shoeId === 'chineseAnkleBoots' ? 26 : 20;
    const topY = resolveBootShaftTopY(bottomsId, ankle, ay - rawTopOffset, rig);
    const showShaftDetail = ay - topY >= 12;
    const soleColor = shoeId === 'chineseAnkleBoots' ? '#FAF8F4' : secondaryBase;
    const soleH = shoeId === 'highTops' ? 6.5 : 5.2;

    if (isSide) {
      const heelX = ax - aHalf - 4.0;
      const toeX = ax + 27.5;
      const bodyD = `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)}
        Q ${ax.toFixed(1)} ${(topY + 2.4).toFixed(1)} ${(ax + aHalf + 1.2).toFixed(1)} ${topY.toFixed(1)}
        L ${(ax + aHalf + 1.8).toFixed(1)} ${(ay + 5).toFixed(1)}
        C ${(ax + aHalf + 8.5).toFixed(1)} ${(ay + 12).toFixed(1)},
          ${(toeX + 1.5).toFixed(1)} ${(soleY - soleH - 8.5).toFixed(1)},
          ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.0).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
          ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 6).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)} Z
      `;
      const soleD = `
        M ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        Q ${(toeX + 0.6).toFixed(1)} ${(soleY - 1.2).toFixed(1)} ${(toeX - 2.4).toFixed(1)} ${soleY.toFixed(1)}
        L ${(heelX + 1.4).toFixed(1)} ${soleY.toFixed(1)}
        Q ${heelX.toFixed(1)} ${(soleY - 1.5).toFixed(1)} ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)} Z
      `;

      let detail = '';
      if (shoeId === 'chelseaBoots') {
        detail = showShaftDetail
          ? `<rect x="${(ax - 3.6).toFixed(1)}" y="${(topY + 4.5).toFixed(1)}" width="7.8" height="${Math.max(10, ay - topY + 2).toFixed(1)}" rx="3.4" fill="${primaryDarker}" opacity="0.65"/>
             <path d="M ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)} L ${(ax + 4).toFixed(1)} ${(soleY - soleH).toFixed(1)} L ${(ax + 3.5).toFixed(1)} ${soleY.toFixed(1)} L ${(heelX + 1.4).toFixed(1)} ${soleY.toFixed(1)} Z" fill="${primaryDark}" opacity="0.35"/>`
          : `<line x1="${(ax + 5).toFixed(1)}" y1="${(ay + 12).toFixed(1)}" x2="${(ax + 15).toFixed(1)}" y2="${(soleY - soleH - 4).toFixed(1)}" stroke="${primaryDarker}" stroke-width="1.2" opacity="0.45"/>`;
      } else if (shoeId === 'chineseAnkleBoots') {
        detail = `
          <path d="M ${(ax + 2.2).toFixed(1)} ${(topY + 2).toFixed(1)} Q ${(ax + 5.5).toFixed(1)} ${(ay + 11).toFixed(1)} ${(toeX - 2).toFixed(1)} ${(soleY - soleH - 2).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
        `;
      } else {
        // highTops
        const laceTop = showShaftDetail ? topY + 7 : ay + 2;
        detail = `
          <line x1="${(ax + 5.5).toFixed(1)}" y1="${laceTop.toFixed(1)}" x2="${(ax + 11.2).toFixed(1)}" y2="${(laceTop + 2.2).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="${(ax + 8.5).toFixed(1)}" y1="${(laceTop + 6.5).toFixed(1)}" x2="${(ax + 14.5).toFixed(1)}" y2="${(laceTop + 8.5).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="${(ax + 12.2).toFixed(1)}" y1="${(laceTop + 12.5).toFixed(1)}" x2="${(ax + 18.0).toFixed(1)}" y2="${(laceTop + 14.2).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
        `;
      }

      return `<g>
        <path d="${bodyD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="${soleD}" fill="${soleColor}" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>
        ${detail}
      </g>`;
    }

    // 左脚（承重脚 ~20° 正三分之二微外旋）
    const leftEdge = ax - 13.8;
    const rightEdge = ax + 9.2;
    const bodyD = `
      M ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)}
      Q ${ax.toFixed(1)} ${(topY + 2.2).toFixed(1)} ${(ax + aHalf + 1.2).toFixed(1)} ${topY.toFixed(1)}
      L ${(ax + aHalf + 1.6).toFixed(1)} ${(ay + 8).toFixed(1)}
      C ${(rightEdge + 1.2).toFixed(1)} ${(soleY - soleH - 7).toFixed(1)},
        ${(rightEdge + 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.0).toFixed(1)} ${(soleY - soleH - 7).toFixed(1)},
        ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 8).toFixed(1)},
        ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)} Z
    `;
    const soleD = `
      M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${(rightEdge - 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY + 2.8).toFixed(1)} ${(leftEdge + 0.8).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
    `;

    let detail = '';
    if (shoeId === 'chelseaBoots' && showShaftDetail) {
      detail = `<rect x="${(ax - aHalf - 0.2).toFixed(1)}" y="${(topY + 5).toFixed(1)}" width="5.2" height="${Math.max(10, ay - topY).toFixed(1)}" rx="2.4" fill="${primaryDarker}" opacity="0.62"/>`;
    } else if (shoeId === 'chineseAnkleBoots') {
      detail = `<line x1="${(ax - 1.4).toFixed(1)}" y1="${(topY + 2).toFixed(1)}" x2="${(ax - 2.6).toFixed(1)}" y2="${(soleY - soleH).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6"/>`;
    } else if (shoeId === 'highTops') {
      const laceTop = showShaftDetail ? topY + 8 : ay + 3;
      detail = `
        <line x1="${(ax - 5.2).toFixed(1)}" y1="${laceTop.toFixed(1)}" x2="${(ax + 3.2).toFixed(1)}" y2="${laceTop.toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="${(ax - 5.8).toFixed(1)}" y1="${(laceTop + 6.5).toFixed(1)}" x2="${(ax + 2.8).toFixed(1)}" y2="${(laceTop + 6.5).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="${(ax - 6.4).toFixed(1)}" y1="${(laceTop + 13).toFixed(1)}" x2="${(ax + 2.2).toFixed(1)}" y2="${(laceTop + 13).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.5" stroke-linecap="round"/>
      `;
    }

    return `<g>
      <path d="${bodyD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${soleD}" fill="${soleColor}" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>
      ${detail}
    </g>`;
  }

  // ---------------- 2. 极简板鞋（minimalSneakers） ----------------
  if (shoeId === 'minimalSneakers') {
    const soleH = 6.6;
    if (isSide) {
      const heelX = ax - aHalf - 4.2;
      const toeX = ax + 28.0;
      const upperD = `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 1).toFixed(1)}
        Q ${(ax + 0.5).toFixed(1)} ${(ay + 6.5).toFixed(1)} ${(ax + aHalf + 2.4).toFixed(1)} ${(ay + 2.5).toFixed(1)}
        C ${(ax + aHalf + 9.5).toFixed(1)} ${(ay + 10.5).toFixed(1)},
          ${(toeX + 1.5).toFixed(1)} ${(soleY - soleH - 9.0).toFixed(1)},
          ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${heelX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
          ${(ax - aHalf - 2.4).toFixed(1)} ${(ay + 9).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 1).toFixed(1)} Z
      `;
      return `<g>
        <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <rect x="${(heelX - 0.5).toFixed(1)}" y="${(soleY - soleH).toFixed(1)}" width="${(toeX - heelX + 1.2).toFixed(1)}" height="${soleH.toFixed(1)}" rx="3.1" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.2"/>
        <line x1="${(ax + 7.5).toFixed(1)}" y1="${(ay + 10.5).toFixed(1)}" x2="${(ax + 13.0).toFixed(1)}" y2="${(ay + 12.6).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="${(ax + 11.2).toFixed(1)}" y1="${(ay + 15.5).toFixed(1)}" x2="${(ax + 16.8).toFixed(1)}" y2="${(ay + 17.6).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M ${(ax - 3.0).toFixed(1)} ${(soleY - soleH - 2).toFixed(1)} Q ${(ax + 7.5).toFixed(1)} ${(soleY - soleH - 9).toFixed(1)} ${(ax + 17.5).toFixed(1)} ${(soleY - soleH - 2).toFixed(1)}" fill="none" stroke="${primaryDark}" stroke-width="1.15" opacity="0.55"/>
      </g>`;
    }

    const leftEdge = ax - 14.0;
    const rightEdge = ax + 9.4;
    const upperD = `
      M ${(ax - aHalf - 0.8).toFixed(1)} ${(ay + 1.5).toFixed(1)}
      Q ${(ax - 1.0).toFixed(1)} ${(ay + 8.5).toFixed(1)} ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 1.5).toFixed(1)}
      C ${(rightEdge + 1.4).toFixed(1)} ${(ay + 14).toFixed(1)},
        ${(rightEdge + 1.0).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.2).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
        ${(ax - aHalf - 2.6).toFixed(1)} ${(ay + 12).toFixed(1)},
        ${(ax - aHalf - 0.8).toFixed(1)} ${(ay + 1.5).toFixed(1)} Z
    `;
    const soleD = `
      M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${(rightEdge - 0.5).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
      Q ${(ax - 2.4).toFixed(1)} ${(soleY + 2.8).toFixed(1)} ${(leftEdge + 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
    `;
    return `<g>
      <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${soleD}" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>
      <line x1="${(ax - 5.8).toFixed(1)}" y1="${(ay + 11.5).toFixed(1)}" x2="${(ax + 2.6).toFixed(1)}" y2="${(ay + 11.5).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="${(ax - 6.6).toFixed(1)}" y1="${(ay + 17.2).toFixed(1)}" x2="${(ax + 2.0).toFixed(1)}" y2="${(ay + 17.2).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
  }

  // ---------------- 3. 浅口单鞋 / 新中式搭扣玛丽珍（strappyFlats / buckleMaryJanes） ----------------
  if (shoeId === 'strappyFlats' || shoeId === 'buckleMaryJanes') {
    const isMaryJane = shoeId === 'buckleMaryJanes';
    const soleH = 3.8;

    if (isSide) {
      const heelX = ax - aHalf - 3.6;
      const toeX = ax + 26.8;
      // 优雅浅口低帮鞋身：包覆足跟与前掌，中段露出自然脚背肌肤（由 renderModelBareFoot 无缝承托）
      const shoeD = `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 9.5).toFixed(1)}
        C ${(ax - 0.5).toFixed(1)} ${(ay + 22.5).toFixed(1)},
          ${(ax + 11.5).toFixed(1)} ${(soleY - 13.5).toFixed(1)},
          ${(ax + 17.2).toFixed(1)} ${(soleY - 11.5).toFixed(1)}
        C ${(toeX + 1.8).toFixed(1)} ${(soleY - 10.0).toFixed(1)},
          ${(toeX + 1.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
          ${(toeX - 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${(heelX + 0.6).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 7).toFixed(1)},
          ${(ax - aHalf - 2.4).toFixed(1)} ${(ay + 15).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 9.5).toFixed(1)} Z
      `;
      const soleD = `
        M ${(heelX + 0.6).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${(toeX - 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        Q ${toeX.toFixed(1)} ${(soleY - 0.8).toFixed(1)} ${(toeX - 2.8).toFixed(1)} ${soleY.toFixed(1)}
        L ${(heelX + 1.4).toFixed(1)} ${soleY.toFixed(1)} Z
      `;
      const strap = isMaryJane
        ? `
          <path d="M ${(ax - 3.2).toFixed(1)} ${(ay + 11.5).toFixed(1)} Q ${(ax + 4.5).toFixed(1)} ${(ay + 14.5).toFixed(1)} ${(ax + 11.5).toFixed(1)} ${(ay + 11.0).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="${(ax + 1.5).toFixed(1)}" cy="${(ay + 13.2).toFixed(1)}" r="2.0" fill="${secondaryBase}" stroke="${ink}" stroke-width="0.95"/>
          <path d="M ${(ax + 17.5).toFixed(1)} ${(soleY - 7.8).toFixed(1)} Q ${(ax + 21.5).toFixed(1)} ${(soleY - 10.2).toFixed(1)} ${(ax + 24.2).toFixed(1)} ${(soleY - 7.4).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
        `
        : `
          <path d="M ${(ax - aHalf - 0.5).toFixed(1)} ${(ay + 5.2).toFixed(1)} Q ${(ax + 1.2).toFixed(1)} ${(ay + 8.5).toFixed(1)} ${(ax + aHalf + 1.4).toFixed(1)} ${(ay + 5.2).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="2.0" stroke-linecap="round"/>
        `;
      return `<g>
        <path d="${shoeD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="${soleD}" fill="${primaryDarker}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>
        ${strap}
      </g>`;
    }

    // 左脚（承重脚 ~20° 正三分之二浅口轮廓）
    const leftEdge = ax - 12.8;
    const rightEdge = ax + 8.4;
    const shoeD = `
      M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 12.5).toFixed(1)}
      Q ${(ax - 1.8).toFixed(1)} ${(ay + 22.0).toFixed(1)} ${(ax + aHalf + 0.4).toFixed(1)} ${(ay + 12.5).toFixed(1)}
      C ${(rightEdge + 1.2).toFixed(1)} ${(soleY - 10).toFixed(1)},
        ${(rightEdge + 0.6).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.2).toFixed(1)} ${(soleY - 10).toFixed(1)},
        ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 16).toFixed(1)},
        ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 12.5).toFixed(1)} Z
    `;
    const soleD = `
      M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${(rightEdge - 0.5).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY + 2.6).toFixed(1)} ${(leftEdge + 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
    `;
    const strap = isMaryJane
      ? `
        <path d="M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 9.0).toFixed(1)} Q ${(ax - 1.2).toFixed(1)} ${(ay + 12.2).toFixed(1)} ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 9.0).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="${(ax - aHalf + 1.2).toFixed(1)}" cy="${(ay + 10.2).toFixed(1)}" r="2.0" fill="${secondaryBase}" stroke="${ink}" stroke-width="0.95"/>
        <path d="M ${(ax - 6.6).toFixed(1)} ${(soleY - 8.2).toFixed(1)} Q ${(ax - 2.2).toFixed(1)} ${(soleY - 11.4).toFixed(1)} ${(ax + 2.2).toFixed(1)} ${(soleY - 8.2).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
      `
      : `
        <path d="M ${(ax - aHalf - 0.8).toFixed(1)} ${(ay + 5.2).toFixed(1)} Q ${(ax - 0.6).toFixed(1)} ${(ay + 8.0).toFixed(1)} ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 5.2).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="2.0" stroke-linecap="round"/>
      `;
    return `<g>
      <path d="${shoeD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${soleD}" fill="${primaryDarker}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>
      ${strap}
    </g>`;
  }

  // ---------------- 4. 素雅云履布鞋 / 明制云头翘头履（embroideredFlats / qiaoTouShoes） ----------------
  if (shoeId === 'embroideredFlats' || shoeId === 'qiaoTouShoes') {
    const isQiaoTou = shoeId === 'qiaoTouShoes';
    const soleH = 4.6;

    if (isSide) {
      const heelX = ax - aHalf - 3.6;
      const toeX = ax + 27.0;
      const upperD = `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 7.5).toFixed(1)}
        C ${(ax + 0.5).toFixed(1)} ${(ay + 17.5).toFixed(1)},
          ${(ax + 11.0).toFixed(1)} ${(soleY - 14.5).toFixed(1)},
          ${(ax + 17.8).toFixed(1)} ${(soleY - 12.2).toFixed(1)}
        C ${(toeX + 1.8).toFixed(1)} ${(soleY - 10.6).toFixed(1)},
          ${(toeX + 1.5).toFixed(1)} ${(soleY - soleH).toFixed(1)},
          ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 7.5).toFixed(1)},
          ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 13).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 7.5).toFixed(1)} Z
      `;
      const soleD = `
        M ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        Q ${(toeX + 0.5).toFixed(1)} ${(soleY - 1.0).toFixed(1)} ${(toeX - 2.5).toFixed(1)} ${soleY.toFixed(1)}
        L ${(heelX + 1.4).toFixed(1)} ${soleY.toFixed(1)} Z
      `;
      // 明制云头翘头履在 3/4 侧视角下呈现出极为优雅的微翘云头！
      const ornament = isQiaoTou
        ? `<path d="M ${(toeX - 5.5).toFixed(1)} ${(soleY - soleH - 2).toFixed(1)} C ${(toeX + 1.8).toFixed(1)} ${(soleY - soleH - 4).toFixed(1)}, ${(toeX + 4.0).toFixed(1)} ${(soleY - soleH - 12.5).toFixed(1)}, ${(toeX - 1.5).toFixed(1)} ${(soleY - soleH - 13.0).toFixed(1)} C ${(toeX - 5.0).toFixed(1)} ${(soleY - soleH - 12.5).toFixed(1)}, ${(toeX - 6.8).toFixed(1)} ${(soleY - soleH - 7.0).toFixed(1)}, ${(toeX - 5.5).toFixed(1)} ${(soleY - soleH - 2).toFixed(1)} Z" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>`
        : `<path d="M ${(ax + 15.8).toFixed(1)} ${(soleY - soleH - 4.8).toFixed(1)} Q ${(ax + 20.4).toFixed(1)} ${(soleY - soleH - 8.4).toFixed(1)} ${(ax + 24.4).toFixed(1)} ${(soleY - soleH - 4.4).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.65" stroke-linecap="round"/>`;
      return `<g>
        <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="${soleD}" fill="#FAF8F4" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>
        ${ornament}
      </g>`;
    }

    const leftEdge = ax - 13.0;
    const rightEdge = ax + 8.6;
    const upperD = `
      M ${(ax - aHalf - 1.0).toFixed(1)} ${(ay + 9.0).toFixed(1)}
      Q ${(ax - 1.6).toFixed(1)} ${(ay + 17.5).toFixed(1)} ${(ax + aHalf + 0.6).toFixed(1)} ${(ay + 9.0).toFixed(1)}
      C ${(rightEdge + 1.2).toFixed(1)} ${(soleY - 10).toFixed(1)},
        ${(rightEdge + 0.6).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.2).toFixed(1)} ${(soleY - 10).toFixed(1)},
        ${(ax - aHalf - 2.0).toFixed(1)} ${(ay + 14).toFixed(1)},
        ${(ax - aHalf - 1.0).toFixed(1)} ${(ay + 9.0).toFixed(1)} Z
    `;
    const soleD = `
      M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${(rightEdge - 0.5).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
      Q ${(ax - 2.2).toFixed(1)} ${(soleY + 2.6).toFixed(1)} ${(leftEdge + 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
    `;
    const ornament = isQiaoTou
      ? `<path d="M ${(ax - 7.8).toFixed(1)} ${(soleY - 11.0).toFixed(1)} Q ${(ax - 3.6).toFixed(1)} ${(soleY - 19.5).toFixed(1)} ${(ax + 1.2).toFixed(1)} ${(soleY - 11.0).toFixed(1)} Z" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>`
      : `<path d="M ${(ax - 7.2).toFixed(1)} ${(soleY - 10.6).toFixed(1)} Q ${(ax - 2.4).toFixed(1)} ${(soleY - 14.2).toFixed(1)} ${(ax + 2.4).toFixed(1)} ${(soleY - 10.6).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.65" stroke-linecap="round"/>`;
    return `<g>
      <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${soleD}" fill="#FAF8F4" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>
      ${ornament}
    </g>`;
  }

  // ---------------- 5. 经典乐福鞋 / 英伦雕花牛津鞋（leatherLoafers / oxfordBrogues） ----------------
  const isOxford = shoeId === 'oxfordBrogues';
  const soleH = 5.0;

  if (isSide) {
    const heelX = ax - aHalf - 4.0;
    const toeX = ax + 27.8;
    const upperD = `
      M ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 3.0).toFixed(1)}
      Q ${(ax + 0.8).toFixed(1)} ${(ay + 9.5).toFixed(1)} ${(ax + aHalf + 2.2).toFixed(1)} ${(ay + 4.5).toFixed(1)}
      C ${(ax + aHalf + 9.5).toFixed(1)} ${(ay + 12.0).toFixed(1)},
        ${(toeX + 1.8).toFixed(1)} ${(soleY - soleH - 8.5).toFixed(1)},
        ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 7.5).toFixed(1)},
        ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 10.0).toFixed(1)},
        ${(ax - aHalf - 1.2).toFixed(1)} ${(ay + 3.0).toFixed(1)} Z
    `;
    const soleD = `
      M ${(heelX + 0.5).toFixed(1)} ${(soleY - soleH).toFixed(1)}
      L ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(toeX + 0.5).toFixed(1)} ${(soleY - 1.0).toFixed(1)} ${(toeX - 2.6).toFixed(1)} ${soleY.toFixed(1)}
      L ${(ax + 4.5).toFixed(1)} ${soleY.toFixed(1)}
      L ${(ax + 3.0).toFixed(1)} ${(soleY - 1.6).toFixed(1)}
      L ${(ax - 1.5).toFixed(1)} ${(soleY - 1.6).toFixed(1)}
      L ${(ax - 2.2).toFixed(1)} ${soleY.toFixed(1)}
      L ${(heelX + 1.4).toFixed(1)} ${soleY.toFixed(1)} Z
    `;
    const details = isOxford
      ? `
        <path d="M ${(ax + 12.0).toFixed(1)} ${(soleY - soleH - 1.0).toFixed(1)} Q ${(ax + 18.5).toFixed(1)} ${(soleY - soleH - 9.2).toFixed(1)} ${(toeX - 2.5).toFixed(1)} ${(soleY - soleH - 2.5).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.45" stroke-dasharray="1.8 1.8"/>
        <line x1="${(ax + 6.5).toFixed(1)}" y1="${(ay + 10.5).toFixed(1)}" x2="${(ax + 11.8).toFixed(1)}" y2="${(ay + 12.2).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
        <line x1="${(ax + 9.8).toFixed(1)}" y1="${(ay + 15.0).toFixed(1)}" x2="${(ax + 15.0).toFixed(1)}" y2="${(ay + 16.6).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
      `
      : `
        <path d="M ${(ax + 4.8).toFixed(1)} ${(ay + 12.8).toFixed(1)} L ${(ax + 15.6).toFixed(1)} ${(ay + 15.2).toFixed(1)} L ${(ax + 14.0).toFixed(1)} ${(ay + 19.4).toFixed(1)} L ${(ax + 3.2).toFixed(1)} ${(ay + 16.8).toFixed(1)} Z" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
      `;
    return `<g>
      <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${soleD}" fill="${secondaryDarker}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>
      ${details}
    </g>`;
  }

  // 左脚（承重脚 ~20° 正三分之二乐福/牛津鞋）
  const leftEdge = ax - 13.6;
  const rightEdge = ax + 9.0;
  const upperD = `
    M ${(ax - aHalf - 0.8).toFixed(1)} ${(ay + 2.5).toFixed(1)}
    Q ${(ax - 1.2).toFixed(1)} ${(ay + 10.5).toFixed(1)} ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 2.5).toFixed(1)}
    C ${(rightEdge + 1.2).toFixed(1)} ${(ay + 14).toFixed(1)},
      ${(rightEdge + 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
      ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    C ${(leftEdge - 1.2).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
      ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 13).toFixed(1)},
      ${(ax - aHalf - 0.8).toFixed(1)} ${(ay + 2.5).toFixed(1)} Z
  `;
  const soleD = `
    M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH + 3.2).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    L ${(rightEdge - 0.5).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
    Q ${(ax - 2.4).toFixed(1)} ${(soleY + 2.8).toFixed(1)} ${(leftEdge + 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
  `;
  const details = isOxford
    ? `
      <path d="M ${(leftEdge + 1.5).toFixed(1)} ${(soleY - soleH - 4.0).toFixed(1)} Q ${(ax - 2.4).toFixed(1)} ${(soleY - soleH - 10.2).toFixed(1)} ${(rightEdge - 1.5).toFixed(1)} ${(soleY - soleH - 4.0).toFixed(1)}" fill="none" stroke="${secondaryBase}" stroke-width="1.45" stroke-dasharray="1.8 1.8"/>
      <line x1="${(ax - 5.2).toFixed(1)}" y1="${(ay + 11.2).toFixed(1)}" x2="${(ax + 2.4).toFixed(1)}" y2="${(ay + 11.2).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
      <line x1="${(ax - 5.6).toFixed(1)}" y1="${(ay + 16.0).toFixed(1)}" x2="${(ax + 2.0).toFixed(1)}" y2="${(ay + 16.0).toFixed(1)}" stroke="${secondaryBase}" stroke-width="1.45" stroke-linecap="round"/>
    `
    : `
      <rect x="${(ax - 8.2).toFixed(1)}" y="${(ay + 13.0).toFixed(1)}" width="13.2" height="4.4" rx="2" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.05"/>
    `;
  return `<g>
    <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${soleD}" fill="${secondaryDarker}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>
    ${details}
  </g>`;
}

// ============================================================================
// 二次元赛璐璐（anime-cel）3/4 立体厚底鞋履渲染器
// 保留二次元特有的圆润鞋头、立体厚底与清晰高光，同样呈现自然的左承重/右外旋 3/4 视角
// ============================================================================

export function renderAnimeModelShoe(opts: AnimeShoeRenderOptions): string {
  const {
    shoeId,
    bottomsId,
    ankle,
    rig,
    perspective,
    primaryBase,
    primaryDark,
    secondaryBase,
    ink,
    strokeWidth: sw,
  } = opts;

  if (perspective === 'lifted-pointed') {
    const inner = renderAnimeModelShoe({
      ...opts,
      perspective: 'side-three-quarter',
    });
    return `<g transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})">${inner}</g>`;
  }

  const ax = ankle.x;
  const ay = ankle.y;
  const soleY = resolveFootSoleY(ankle, rig);
  const aHalf = Math.max(6.2, rig.calfHalfW * 0.64);
  const isSide = perspective === 'side-three-quarter';

  const isBoot = shoeId === 'chelseaBoots' || shoeId === 'chineseAnkleBoots' || shoeId === 'highTops';
  const isMaryJane = shoeId === 'buckleMaryJanes' || shoeId === 'strappyFlats';
  const isTraditional = shoeId === 'embroideredFlats' || shoeId === 'qiaoTouShoes';
  const isQiaoTou = shoeId === 'qiaoTouShoes';
  const soleH = isMaryJane || isTraditional ? 5.8 : 7.8;

  const topY = isBoot
    ? resolveBootShaftTopY(bottomsId, ankle, ay - (shoeId === 'highTops' ? 18 : 24), rig)
    : isMaryJane
      ? ay + 11.5
      : isTraditional
        ? ay + 8.5
        : ay + 2.0;

  if (isSide) {
    const heelX = ax - aHalf - 3.6;
    const toeX = ax + 27.5;

    const upperD = isMaryJane
      ? `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)}
        C ${(ax + 0.5).toFixed(1)} ${(ay + 22.5).toFixed(1)},
          ${(ax + 11.8).toFixed(1)} ${(soleY - soleH - 9.0).toFixed(1)},
          ${(ax + 18.0).toFixed(1)} ${(soleY - soleH - 8.0).toFixed(1)}
        C ${(toeX + 2.2).toFixed(1)} ${(soleY - soleH - 7.5).toFixed(1)},
          ${(toeX + 1.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
          ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${heelX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
          ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 15).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)} Z
      `
      : `
        M ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)}
        Q ${ax.toFixed(1)} ${(topY + (isBoot ? 2.5 : 6.0)).toFixed(1)} ${(ax + aHalf + 1.8).toFixed(1)} ${topY.toFixed(1)}
        C ${(ax + aHalf + 8.8).toFixed(1)} ${(ay + 11.5).toFixed(1)},
          ${(toeX + 2.4).toFixed(1)} ${(soleY - soleH - 10.5).toFixed(1)},
          ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        L ${heelX.toFixed(1)} ${(soleY - soleH).toFixed(1)}
        C ${(heelX - 1.2).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
          ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 8).toFixed(1)},
          ${(ax - aHalf - 1.2).toFixed(1)} ${topY.toFixed(1)} Z
      `;

    const soleColor = isTraditional || shoeId === 'chineseAnkleBoots' ? '#FAF8F4' : secondaryBase;
    const details = isMaryJane
      ? `
        <path d="M ${(ax - 3.4).toFixed(1)} ${(ay + 11.8).toFixed(1)} Q ${(ax + 5.2).toFixed(1)} ${(ay + 15.0).toFixed(1)} ${(ax + 12.2).toFixed(1)} ${(ay + 11.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="${(ax + 1.5).toFixed(1)}" cy="${(ay + 13.6).toFixed(1)}" r="2.1" fill="${secondaryBase}" stroke="${ink}" stroke-width="0.9"/>
      `
      : isQiaoTou
        ? `<path d="M ${(toeX - 5.2).toFixed(1)} ${(soleY - soleH - 1.5).toFixed(1)} C ${(toeX + 2.0).toFixed(1)} ${(soleY - soleH - 3.8).toFixed(1)}, ${(toeX + 4.2).toFixed(1)} ${(soleY - soleH - 12.0).toFixed(1)}, ${(toeX - 1.5).toFixed(1)} ${(soleY - soleH - 12.2).toFixed(1)} Z" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.05"/>`
        : `
          <line x1="${(ax + 6.5).toFixed(1)}" y1="${(ay + 11.5).toFixed(1)}" x2="${(ax + 12.8).toFixed(1)}" y2="${(ay + 13.5).toFixed(1)}" stroke="${soleColor}" stroke-width="1.65" stroke-linecap="round"/>
          <line x1="${(ax + 10.2).toFixed(1)}" y1="${(ay + 16.8).toFixed(1)}" x2="${(ax + 16.5).toFixed(1)}" y2="${(ay + 18.6).toFixed(1)}" stroke="${soleColor}" stroke-width="1.65" stroke-linecap="round"/>
        `;

    // 赛璐璐鞋面高光点
    const highlight = `<ellipse cx="${(ax + 18.5).toFixed(1)}" cy="${(soleY - soleH - 5.2).toFixed(1)}" rx="3.4" ry="1.4" transform="rotate(14 ${(ax + 18.5).toFixed(1)} ${(soleY - soleH - 5.2).toFixed(1)})" fill="#FFFFFF" opacity="0.34"/>`;

    return `<g>
      <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(heelX + 1).toFixed(1)} ${(soleY - soleH - 3).toFixed(1)} L ${(toeX - 1).toFixed(1)} ${(soleY - soleH - 3).toFixed(1)} L ${toeX.toFixed(1)} ${(soleY - soleH).toFixed(1)} L ${heelX.toFixed(1)} ${(soleY - soleH).toFixed(1)} Z" fill="${primaryDark}" opacity="0.28"/>
      <rect x="${(heelX - 0.6).toFixed(1)}" y="${(soleY - soleH).toFixed(1)}" width="${(toeX - heelX + 1.6).toFixed(1)}" height="${soleH.toFixed(1)}" rx="3.6" fill="${soleColor}" stroke="${ink}" stroke-width="${sw}"/>
      ${highlight}
      ${details}
    </g>`;
  }

  // 左脚（承重脚 ~18° 正三分之二二次元厚底鞋）
  const leftEdge = ax - 13.8;
  const rightEdge = ax + 9.6;
  const upperD = isMaryJane
    ? `
      M ${(ax - aHalf - 1.0).toFixed(1)} ${topY.toFixed(1)}
      Q ${(ax - 1.6).toFixed(1)} ${(ay + 22.0).toFixed(1)} ${(ax + aHalf + 0.6).toFixed(1)} ${topY.toFixed(1)}
      C ${(rightEdge + 1.2).toFixed(1)} ${(soleY - soleH - 6).toFixed(1)},
        ${(rightEdge + 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.0).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.2).toFixed(1)} ${(soleY - soleH - 6).toFixed(1)},
        ${(ax - aHalf - 2.0).toFixed(1)} ${(ay + 15).toFixed(1)},
        ${(ax - aHalf - 1.0).toFixed(1)} ${topY.toFixed(1)} Z
    `
    : `
      M ${(ax - aHalf - 1.0).toFixed(1)} ${topY.toFixed(1)}
      Q ${(ax - 1.0).toFixed(1)} ${(topY + (isBoot ? 2.2 : 7.0)).toFixed(1)} ${(ax + aHalf + 1.0).toFixed(1)} ${topY.toFixed(1)}
      C ${(rightEdge + 1.4).toFixed(1)} ${(ay + 13).toFixed(1)},
        ${(rightEdge + 0.8).toFixed(1)} ${(soleY - soleH).toFixed(1)},
        ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      Q ${(ax - 2.0).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
      C ${(leftEdge - 1.4).toFixed(1)} ${(soleY - soleH - 8).toFixed(1)},
        ${(ax - aHalf - 2.2).toFixed(1)} ${(ay + 12).toFixed(1)},
        ${(ax - aHalf - 1.0).toFixed(1)} ${topY.toFixed(1)} Z
    `;

  const soleColor = isTraditional || shoeId === 'chineseAnkleBoots' ? '#FAF8F4' : secondaryBase;
  const soleD = `
    M ${leftEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    Q ${(ax - 2.0).toFixed(1)} ${(soleY - soleH + 3.0).toFixed(1)} ${rightEdge.toFixed(1)} ${(soleY - soleH).toFixed(1)}
    L ${(rightEdge - 0.5).toFixed(1)} ${(soleY - 0.5).toFixed(1)}
    Q ${(ax - 2.0).toFixed(1)} ${(soleY + 3.0).toFixed(1)} ${(leftEdge + 0.6).toFixed(1)} ${(soleY - 0.5).toFixed(1)} Z
  `;
  const details = isMaryJane
    ? `
      <path d="M ${(ax - aHalf - 1.0).toFixed(1)} ${(ay + 9.2).toFixed(1)} Q ${(ax - 1.4).toFixed(1)} ${(ay + 12.6).toFixed(1)} ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 9.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="${(ax - aHalf + 1.4).toFixed(1)}" cy="${(ay + 10.6).toFixed(1)}" r="2.0" fill="${secondaryBase}" stroke="${ink}" stroke-width="0.9"/>
    `
    : isQiaoTou
      ? `<path d="M ${(ax - 7.4).toFixed(1)} ${(soleY - soleH - 5.2).toFixed(1)} Q ${(ax - 3.2).toFixed(1)} ${(soleY - soleH - 13.5).toFixed(1)} ${(ax + 1.2).toFixed(1)} ${(soleY - soleH - 5.2).toFixed(1)} Z" fill="${secondaryBase}" stroke="${ink}" stroke-width="1.05"/>`
      : `
        <line x1="${(ax - 5.8).toFixed(1)}" y1="${(ay + 12.2).toFixed(1)}" x2="${(ax + 2.4).toFixed(1)}" y2="${(ay + 12.2).toFixed(1)}" stroke="${soleColor}" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="${(ax - 6.4).toFixed(1)}" y1="${(ay + 17.5).toFixed(1)}" x2="${(ax + 2.0).toFixed(1)}" y2="${(ay + 17.5).toFixed(1)}" stroke="${soleColor}" stroke-width="1.6" stroke-linecap="round"/>
      `;

  const highlight = `<ellipse cx="${(ax - 5.2).toFixed(1)}" cy="${(soleY - soleH - 4.8).toFixed(1)}" rx="3.0" ry="1.3" fill="#FFFFFF" opacity="0.34"/>`;

  return `<g>
    <path d="${upperD}" fill="${primaryBase}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${soleD}" fill="${soleColor}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${highlight}
    ${details}
  </g>`;
}

// ============================================================================
// 通用 3/4 朝右视角裸足/袜套与裙摆防穿模共享解算器
// 服务于 Ligne Claire / City-Pop / Ink Comic / Flat Modern 四套 3/4 朝右画风引擎
// ============================================================================

/**
 * 动态校验裙摆外扩余量（flare）：
 * 在交叉步、大步跨立或三七分模特站姿下，根据双膝与双踝的真实横向跨度自动扩展裙摆边界，
 * 避免紧身或中长裙出现膝盖/小腿穿出裙侧边的问题。
 */
export function clampSkirtHemFlare(params: {
  hipCx: number;
  hipHalfW: number;
  baseFlare: number;
  rig: SolvedAnatomyRig;
  isLongSkirt: boolean;
}): number {
  const { hipCx, hipHalfW, baseFlare, rig, isLongSkirt } = params;
  const clearance = rig.calfHalfW * 0.8 + 4;
  const refLeftX = isLongSkirt
    ? Math.min(rig.leftKnee.x, rig.leftAnkle.x)
    : rig.leftKnee.x;
  const refRightX = isLongSkirt
    ? Math.max(rig.rightKnee.x, rig.rightAnkle.x)
    : rig.rightKnee.x;
  const needLeft = hipCx - hipHalfW - (refLeftX - clearance);
  const needRight = refRightX + clearance - (hipCx + hipHalfW);
  return Math.max(baseFlare, needLeft, needRight);
}

/**
 * 构建朝右 3/4 视角的足部连续轮廓（脚踝 -> 足跟 -> 足底 -> 足尖 -> 脚背）：
 * 让浅口单鞋、玛丽珍鞋与露踝运动鞋的鞋口与脚踝肌肤/袜套无缝衔接，不留悬浮断层。
 */
function buildProfile3QFootPath(
  ankle: Point2D,
  rig: SolvedAnatomyRig,
  side: 'left' | 'right',
  inset = 0
): string {
  const ax = ankle.x;
  const ay = ankle.y;
  const soleY = resolveFootSoleY(ankle, rig) - 1.5;
  const aHalf = Math.max(5.5, rig.calfHalfW * 0.56) - inset * 0.35;
  const heelBack = (side === 'left' ? -10.5 : -9.8) + inset;
  const toeReach = (side === 'left' ? 19.5 : 24.0) - inset;

  return `
    M ${(ax - aHalf).toFixed(1)} ${(ay - 3.5).toFixed(1)}
    C ${(ax - aHalf - 1.5).toFixed(1)} ${(ay + 9.0).toFixed(1)},
      ${(ax + heelBack - 1.5).toFixed(1)} ${(soleY - 7.0).toFixed(1)},
      ${(ax + heelBack + 1.5).toFixed(1)} ${soleY.toFixed(1)}
    Q ${(ax + toeReach * 0.45).toFixed(1)} ${(soleY + 1.2).toFixed(1)} ${(ax + toeReach - 2.0).toFixed(1)} ${soleY.toFixed(1)}
    C ${(ax + toeReach + 1.6).toFixed(1)} ${(soleY - 1.0).toFixed(1)},
      ${(ax + toeReach + 1.0).toFixed(1)} ${(soleY - 6.8).toFixed(1)},
      ${(ax + toeReach * 0.58).toFixed(1)} ${(soleY - 11.2).toFixed(1)}
    C ${(ax + aHalf + 4.2).toFixed(1)} ${(ay + 8.5).toFixed(1)},
      ${(ax + aHalf + 0.8).toFixed(1)} ${(ay + 2.0).toFixed(1)},
      ${(ax + aHalf).toFixed(1)} ${(ay - 3.5).toFixed(1)}
    Z
  `;
}

/**
 * 渲染朝右 3/4 视角的裸足衔接层（挂载于 legsBase 图层）。
 * 支持有描边清线与无描边扁平几何两种渲染模式，并响应勾腿离地态（`lifted-pointed`）。
 */
export function renderProfile3QBareFoot(opts: {
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  side: 'left' | 'right';
  perspective: ModelFootPerspective;
  fill: string;
  stroke: string;
  strokeWidth: number;
}): string {
  const { ankle, rig, side, perspective, fill, stroke, strokeWidth } = opts;
  const footD = buildProfile3QFootPath(ankle, rig, side, 0);
  const aHalf = Math.max(5.2, rig.calfHalfW * 0.52);
  const strokeAttr =
    stroke === 'none' || strokeWidth <= 0
      ? 'stroke="none"'
      : `stroke="${stroke}" stroke-width="${strokeWidth.toFixed(2)}" stroke-linejoin="round"`;
  const seamBlend = `<ellipse cx="${ankle.x.toFixed(1)}" cy="${(ankle.y - 1.5).toFixed(1)}" rx="${(aHalf - 0.3).toFixed(1)}" ry="3.2" fill="${fill}"/>`;
  const liftAttr =
    perspective === 'lifted-pointed'
      ? ` transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"`
      : '';

  return `
    <g data-anatomy="profile-foot-${side}"${liftAttr}>
      <path d="${footD}" fill="${fill}" ${strokeAttr}/>
      ${seamBlend}
    </g>
  `;
}

/**
 * 渲染沿小腿骨骼向量（knee -> ankle）自然贴合的长/短袜与足部袜套。
 * 消除硬编码水平矩形在跨步斜腿上的错位，并在 `lifted-pointed` 时同步抬起脚尖袜套。
 */
export function renderProfile3QLegSock(opts: {
  sockId: string;
  knee: Point2D;
  ankle: Point2D;
  rig: SolvedAnatomyRig;
  side: 'left' | 'right';
  perspective: ModelFootPerspective;
  fill: string;
  trim: string;
  stroke: string;
  strokeWidth: number;
}): string {
  const { sockId, knee, ankle, rig, side, perspective, fill, trim, stroke, strokeWidth } = opts;
  const isKnee = sockId === 'kneeSocks';
  const tStart = isKnee ? 0.18 : 0.62;
  const start = {
    x: knee.x + (ankle.x - knee.x) * tStart,
    y: knee.y + (ankle.y - knee.y) * tStart,
  };
  const halfTop = isKnee ? rig.calfHalfW + 1.8 : rig.calfHalfW * 0.85 + 1.4;
  const halfBot = rig.calfHalfW * 0.66 + 1.2;

  const dx = ankle.x - start.x;
  const dy = ankle.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const tl = { x: start.x + nx * halfTop, y: start.y + ny * halfTop };
  const tr = { x: start.x - nx * halfTop, y: start.y - ny * halfTop };
  const br = { x: ankle.x - nx * halfBot, y: ankle.y + 5.0 - ny * halfBot };
  const bl = { x: ankle.x + nx * halfBot, y: ankle.y + 5.0 + ny * halfBot };

  const cuffBandYOffset = Math.min(7, len * 0.22);
  const ux = dx / len;
  const uy = dy / len;
  const b1 = {
    x: tl.x + ux * cuffBandYOffset,
    y: tl.y + uy * cuffBandYOffset,
  };
  const b2 = {
    x: tr.x + ux * cuffBandYOffset,
    y: tr.y + uy * cuffBandYOffset,
  };

  const shaftD = `
    M ${tl.x.toFixed(1)} ${tl.y.toFixed(1)}
    L ${tr.x.toFixed(1)} ${tr.y.toFixed(1)}
    L ${br.x.toFixed(1)} ${br.y.toFixed(1)}
    L ${bl.x.toFixed(1)} ${bl.y.toFixed(1)}
    Z
  `;
  const footSockD = buildProfile3QFootPath(ankle, rig, side, 0.45);
  const strokeAttr =
    stroke === 'none' || strokeWidth <= 0
      ? 'stroke="none"'
      : `stroke="${stroke}" stroke-width="${strokeWidth.toFixed(2)}" stroke-linejoin="round"`;
  const liftAttr =
    perspective === 'lifted-pointed'
      ? ` transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"`
      : '';

  return `
    <g data-sock="${side}">
      <g${liftAttr}>
        <path d="${footSockD}" fill="${fill}" ${strokeAttr}/>
      </g>
      <path d="${shaftD}" fill="${fill}" ${strokeAttr}/>
      <line x1="${b1.x.toFixed(1)}" y1="${b1.y.toFixed(1)}" x2="${b2.x.toFixed(1)}" y2="${b2.y.toFixed(1)}" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>
    </g>
  `;
}

