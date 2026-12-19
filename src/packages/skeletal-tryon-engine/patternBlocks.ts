import { buildSegmentedLimbPaths } from '../character-engine/core/rig';
import { computeArmElevation, solveDynamicShoulderSide } from '../character-engine/geometry/garmentFusion';
import { applyHemWindFfd, solveShoulderArmscyeContract } from './anchorRig';
import type { FabricShaderRefs } from './fabricDefs';
import type {
  BodiceBlockId,
  GarmentColorway,
  HemBlockId,
  SleeveBlockId,
  SolvedTryOnRig,
  Vec2,
} from './types';

function f(n: number): string {
  return n.toFixed(1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** 渲染带织物暗纹叠层与柱面体积明暗的高级剪裁路径（外轮廓细润、内部织理与柱面光影自然融合） */
function renderTailoredPath(
  d: string,
  fill: string,
  stroke: string,
  strokeWidth: number,
  textureOverlay: string | null,
  extra = '',
  depthOverlay: string | null = null
): string {
  const base = `<path d="${d}" fill="${fill}" stroke="none"${extra}/>`;
  const tex = textureOverlay ? `<path d="${d}" fill="${textureOverlay}" stroke="none"${extra}/>` : '';
  const depth = depthOverlay ? `<path d="${d}" fill="${depthOverlay}" stroke="none"${extra}/>` : '';
  const outline = `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  return `${base}${tex}${depth}${outline}`;
}

/** 渲染无缝衔接裁片（填充闭合、轮廓仅描真实外缘，彻底消除腰线处横切黑线，同时支持柱面体积明暗） */
function renderSeamlessTailoredPath(
  fillD: string,
  openStrokeD: string,
  fill: string,
  stroke: string,
  strokeWidth: number,
  textureOverlay: string | null,
  extra = '',
  depthOverlay: string | null = null
): string {
  const fillEl = `<path d="${fillD}" fill="${fill}" stroke="none"${extra}/>`;
  const texEl = textureOverlay
    ? `<path d="${fillD}" fill="${textureOverlay}" stroke="none"${extra}/>`
    : '';
  const depthEl = depthOverlay
    ? `<path d="${fillD}" fill="${depthOverlay}" stroke="none"${extra}/>`
    : '';
  const strokeEl = `<path d="${openStrokeD}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  return `${fillEl}${texEl}${depthEl}${strokeEl}`;
}

/**
 * 求解试衣衣身与袖山共享的「真实解剖肩包络几何」：
 * 直接复用 anchorRig.ts 中的单一真相几何契约 solveShoulderArmscyeContract，
 * 确保素体肩颈、裸臂、衣身袖窿与袖山 100% 同源解算，彻底杜绝两头漂移与抬臂肩袖脱节。
 */
function solveGarmentShoulderAnchors(rig: SolvedTryOnRig, easeX = 2.8, easeY = 2.0) {
  return solveShoulderArmscyeContract(rig, easeX, easeY);
}

/**
 * 构建 3D 环绕式立领（后领内壁暗影层 + 前领柱面贴合 + 锁骨接触微影），
 * 彻底消除传统平面立领“像纸条浮在脖子前面”的贴图感。
 */
function buildStandCollarSuite(params: {
  rig: SolvedTryOnRig;
  collarFill: string;
  backCollarFill: string;
  ink: string;
  accent: string;
  sw: number;
  height?: number;
  notched?: boolean;
}) {
  const { rig, collarFill, backCollarFill, ink, accent, sw, height = 10, notched = false } = params;
  const { anatomy, neckBase } = rig;
  const nHalf = anatomy.neckHalfW + 0.9;
  const cL = neckBase.x - nHalf;
  const cR = neckBase.x + nHalf;
  const cTopY = anatomy.neckBaseY - height + 1.5;
  const cBotY = anatomy.neckBaseY + 3.2;

  // 位于裸颈身后的暗色后领内壁（绕脖立体深度）
  const collarBackSvg = `
    <g data-block="collar-back-cylinder">
      <path d="M ${f(cL - 0.6)} ${f(cTopY + 1)}
               Q ${f(neckBase.x)} ${f(cTopY - 3.2)} ${f(cR + 0.6)} ${f(cTopY + 1)}
               L ${f(cR + 0.6)} ${f(cBotY)}
               L ${f(cL - 0.6)} ${f(cBotY)} Z"
            fill="${backCollarFill}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>
    </g>
  `;

  // 贴于领根下方的柔和皮肤接触阴影
  const collarShadowSvg = `
    <path d="M ${f(cL - 1.5)} ${f(cBotY - 0.5)} Q ${f(neckBase.x)} ${f(cBotY + 3.0)} ${f(cR + 1.5)} ${f(cBotY - 0.5)}
             L ${f(cR + 2.2)} ${f(cBotY + 2.8)} Q ${f(neckBase.x)} ${f(cBotY + 5.8)} ${f(cL - 2.2)} ${f(cBotY + 2.8)} Z"
          fill="#2A1C16" opacity="0.16"/>
  `;

  const topEdge = notched
    ? `M ${f(cL)} ${f(cTopY)} L ${f(neckBase.x - 2.4)} ${f(cTopY + 1.4)} L ${f(neckBase.x)} ${f(cTopY + 5.6)} L ${f(neckBase.x + 2.4)} ${f(cTopY + 1.4)} L ${f(cR)} ${f(cTopY)}`
    : `M ${f(cL)} ${f(cTopY)} Q ${f(neckBase.x)} ${f(cTopY + 2.6)} ${f(cR)} ${f(cTopY)}`;

  const collarFrontSvg = `
    <path d="${topEdge}
             L ${f(cR + 1.1)} ${f(cBotY - 0.8)}
             Q ${f(neckBase.x)} ${f(cBotY + 2.4)} ${f(cL - 1.1)} ${f(cBotY - 0.8)} Z"
          fill="${collarFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M ${f(cL + 0.4)} ${f(cTopY + 2.0)} Q ${f(neckBase.x)} ${f(cTopY + (notched ? 5.2 : 4.2))} ${f(cR - 0.4)} ${f(cTopY + 2.0)}"
          fill="none" stroke="${accent}" stroke-width="0.9" opacity="0.88"/>
  `;

  return { collarBackSvg, collarShadowSvg, collarFrontSvg };
}

/**
 * 试衣专属 · 真实高定西裤/阔腿裤无缝求解器（彻底淘汰旧版平顶粗筒腿 + 尿布式三角黑框裆片）：
 * 1. 左右外侧从真实腰线 (wL/wR) → 圆润髂嵴胯弧 (hL/hR) → 大腿外缘 → 膝部 → 裤脚一气呵成，绝不在腰际外凸方肩；
 * 2. 后腿先绘（带克制内侧柔影），前腿与骨盆一体化闭合填充（零横切三角裆框），仅在前裆正中保留极简西装门襟暗缝与笔直熨烫中缝；
 * 3. 高腰裤头自然承托收腰上衣或塞入式真丝内搭，所有 10 套走秀姿态均无缝贴合。
 */
function renderTailoredTrousersSvg(params: {
  rig: SolvedTryOnRig;
  cw: GarmentColorway;
  pantFill: string;
  ink: string;
  sw: number;
  style: 'wide' | 'flare' | 'inkPleat' | 'cigarette';
  showWaistband?: boolean;
}): string {
  const { rig, cw, pantFill, ink, sw, style, showWaistband = true } = params;
  const { anatomy, waistCenter, hipCenter, frontLegSide } = rig;

  const wL = waistCenter.x - anatomy.waistHalfW - 1.2;
  const wR = waistCenter.x + anatomy.waistHalfW + 1.2;
  const wY = anatomy.waistY;
  const hL = hipCenter.x - anatomy.hipHalfW - 1.8;
  const hR = hipCenter.x + anatomy.hipHalfW + 1.8;
  const hY = anatomy.hipY + 2;
  const crotch: Vec2 = {
    x: hipCenter.x + (frontLegSide === 'right' ? -0.5 : 0.5),
    y: anatomy.crotchY + (style === 'inkPleat' ? 8 : 5),
  };

  // 不同高定裤型的膝围与裤脚放量参数
  const cfg =
    style === 'flare'
      ? { kneeOut: 16.2, kneeIn: 14.8, hemOut: 24.5, hemIn: 22.0, hemYOff: 1, creaseOp: 0.44 }
      : style === 'inkPleat'
        ? { kneeOut: 23.2, kneeIn: 20.6, hemOut: 26.8, hemIn: 23.6, hemYOff: -2, creaseOp: 0.36 }
        : style === 'cigarette'
          ? { kneeOut: 13.8, kneeIn: 12.8, hemOut: 12.4, hemIn: 11.4, hemYOff: -12, creaseOp: 0.46 }
          : { kneeOut: 21.8, kneeIn: 19.6, hemOut: 23.8, hemIn: 21.2, hemYOff: -3, creaseOp: 0.42 };

  const solveLegPoints = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const outSign = isLeft ? -1 : 1;
    const knee = isLeft ? anatomy.leftKnee : anatomy.rightKnee;
    const ankle = isLeft ? anatomy.leftAnkle : anatomy.rightAnkle;
    const waistEdgeX = isLeft ? wL : wR;
    const hipEdgeX = isLeft ? hL : hR;
    const hipEdgeY = hY + (isLeft ? -anatomy.hipTiltY * 0.4 : anatomy.hipTiltY * 0.4);

    const hemY = ankle.y + cfg.hemYOff;
    const thighOuter: Vec2 = {
      x: lerp(hipEdgeX, knee.x + outSign * cfg.kneeOut, 0.32) + outSign * 1.4,
      y: lerp(hipEdgeY, knee.y, 0.32),
    };
    const kneeOuter: Vec2 = { x: knee.x + outSign * cfg.kneeOut, y: knee.y };
    const ankleOuter: Vec2 = { x: ankle.x + outSign * cfg.hemOut, y: hemY };
    const ankleInner: Vec2 = { x: ankle.x - outSign * cfg.hemIn, y: hemY };
    const kneeInner: Vec2 = { x: knee.x - outSign * cfg.kneeIn, y: knee.y };
    const thighInner: Vec2 = {
      x: lerp(crotch.x + outSign * 1.6, kneeInner.x, 0.44),
      y: lerp(crotch.y + 4, kneeInner.y, 0.44),
    };
    const hemMid: Vec2 = {
      x: (ankleOuter.x + ankleInner.x) * 0.5,
      y: hemY + (style === 'flare' ? 4.5 : 3.4),
    };
    const creaseTop: Vec2 = {
      x: lerp(waistEdgeX, hipCenter.x, 0.46),
      y: wY + 14,
    };
    const creaseMid: Vec2 = { x: knee.x + outSign * 1.5, y: knee.y };
    const creaseBot: Vec2 = { x: ankle.x + outSign * 1.5, y: hemY - 6 };

    return {
      isLeft,
      outSign,
      waistEdge: { x: waistEdgeX, y: wY },
      hipEdge: { x: hipEdgeX, y: hipEdgeY },
      thighOuter,
      kneeOuter,
      ankleOuter,
      ankleInner,
      kneeInner,
      thighInner,
      hemMid,
      creaseTop,
      creaseMid,
      creaseBot,
    };
  };

  const left = solveLegPoints('left');
  const right = solveLegPoints('right');
  const backSide: 'left' | 'right' = frontLegSide === 'left' ? 'right' : 'left';
  const back = backSide === 'left' ? left : right;
  const front = frontLegSide === 'left' ? left : right;

  const buildSingleLegFill = (leg: ReturnType<typeof solveLegPoints>, includeTop: boolean) => {
    const topStart = includeTop
      ? `M ${f(leg.waistEdge.x)} ${f(leg.waistEdge.y)}
         C ${f(lerp(leg.waistEdge.x, leg.hipEdge.x, 0.72))} ${f(lerp(leg.waistEdge.y, leg.hipEdge.y, 0.45))}, ${f(leg.hipEdge.x + leg.outSign * 1.2)} ${f(leg.hipEdge.y - 12)}, ${f(leg.hipEdge.x)} ${f(leg.hipEdge.y)}`
      : `M ${f(leg.hipEdge.x)} ${f(leg.hipEdge.y)}`;
    return `${topStart}
      C ${f(leg.thighOuter.x)} ${f(leg.thighOuter.y)}, ${f(leg.kneeOuter.x + leg.outSign * 0.8)} ${f(leg.kneeOuter.y - 26)}, ${f(leg.kneeOuter.x)} ${f(leg.kneeOuter.y)}
      C ${f(leg.kneeOuter.x + leg.outSign * 0.4)} ${f(lerp(leg.kneeOuter.y, leg.ankleOuter.y, 0.48))}, ${f(leg.ankleOuter.x - leg.outSign * 1.2)} ${f(leg.ankleOuter.y - 24)}, ${f(leg.ankleOuter.x)} ${f(leg.ankleOuter.y)}
      Q ${f(leg.hemMid.x)} ${f(leg.hemMid.y)} ${f(leg.ankleInner.x)} ${f(leg.ankleInner.y)}
      C ${f(leg.ankleInner.x + leg.outSign * 1.2)} ${f(leg.ankleInner.y - 26)}, ${f(leg.kneeInner.x - leg.outSign * 0.5)} ${f(lerp(leg.kneeInner.y, leg.ankleInner.y, 0.46))}, ${f(leg.kneeInner.x)} ${f(leg.kneeInner.y)}
      C ${f(leg.kneeInner.x - leg.outSign * 0.8)} ${f(leg.kneeInner.y - 26)}, ${f(leg.thighInner.x)} ${f(leg.thighInner.y)}, ${f(crotch.x)} ${f(crotch.y)}
      L ${f(hipCenter.x)} ${f(wY)} Z`;
  };

  // 整体一体化双裤管剪裁轮廓（前侧完整无缝闭合：腰→左胯→左腿→裆→右腿→右胯→腰，彻底零尿布三角框！）
  const buildOuterDown = (leg: ReturnType<typeof solveLegPoints>) =>
    `C ${f(lerp(leg.waistEdge.x, leg.hipEdge.x, 0.72))} ${f(lerp(leg.waistEdge.y, leg.hipEdge.y, 0.45))}, ${f(leg.hipEdge.x + leg.outSign * 1.2)} ${f(leg.hipEdge.y - 12)}, ${f(leg.hipEdge.x)} ${f(leg.hipEdge.y)}
     C ${f(leg.thighOuter.x)} ${f(leg.thighOuter.y)}, ${f(leg.kneeOuter.x + leg.outSign * 0.8)} ${f(leg.kneeOuter.y - 26)}, ${f(leg.kneeOuter.x)} ${f(leg.kneeOuter.y)}
     C ${f(leg.kneeOuter.x + leg.outSign * 0.4)} ${f(lerp(leg.kneeOuter.y, leg.ankleOuter.y, 0.48))}, ${f(leg.ankleOuter.x - leg.outSign * 1.2)} ${f(leg.ankleOuter.y - 24)}, ${f(leg.ankleOuter.x)} ${f(leg.ankleOuter.y)}`;

  const buildInnerUp = (leg: ReturnType<typeof solveLegPoints>) =>
    `C ${f(leg.ankleInner.x + leg.outSign * 1.2)} ${f(leg.ankleInner.y - 26)}, ${f(leg.kneeInner.x - leg.outSign * 0.5)} ${f(lerp(leg.kneeInner.y, leg.ankleInner.y, 0.46))}, ${f(leg.kneeInner.x)} ${f(leg.kneeInner.y)}
     C ${f(leg.kneeInner.x - leg.outSign * 0.8)} ${f(leg.kneeInner.y - 26)}, ${f(leg.thighInner.x)} ${f(leg.thighInner.y)}, ${f(crotch.x)} ${f(crotch.y)}`;

  const buildLegOpenStroke = (leg: ReturnType<typeof solveLegPoints>) =>
    `M ${f(leg.waistEdge.x)} ${f(leg.waistEdge.y)}
     ${buildOuterDown(leg)}
     Q ${f(leg.hemMid.x)} ${f(leg.hemMid.y)} ${f(leg.ankleInner.x)} ${f(leg.ankleInner.y)}
     ${buildInnerUp(leg)}`;

  const backFillD = buildSingleLegFill(back, true);
  const frontFillD = buildSingleLegFill(front, true);
  const backStrokeD = buildLegOpenStroke(back);
  const frontStrokeD = buildLegOpenStroke(front);

  // 无缝上骨盆覆层（同色无缝融合前后裤管腰胯区域，绝对不画横切黑线！）
  const pelvisBridgeD = `M ${f(left.waistEdge.x)} ${f(left.waistEdge.y)}
    L ${f(right.waistEdge.x)} ${f(right.waistEdge.y)}
    C ${f(lerp(right.waistEdge.x, right.hipEdge.x, 0.72))} ${f(lerp(right.waistEdge.y, right.hipEdge.y, 0.45))}, ${f(right.hipEdge.x + 1.2)} ${f(right.hipEdge.y - 12)}, ${f(right.hipEdge.x)} ${f(right.hipEdge.y)}
    Q ${f(crotch.x)} ${f(crotch.y + 1)} ${f(left.hipEdge.x)} ${f(left.hipEdge.y)}
    C ${f(left.hipEdge.x - 1.2)} ${f(left.hipEdge.y - 12)}, ${f(lerp(left.waistEdge.x, left.hipEdge.x, 0.72))} ${f(lerp(left.waistEdge.y, left.hipEdge.y, 0.45))}, ${f(left.waistEdge.x)} ${f(left.waistEdge.y)} Z`;

  // 极简高定门襟暗线 + 双侧法式腰省褶（替代难看的三角内裤黑框！）
  const flyYTop = wY + 12;
  const flyYBot = crotch.y - 2;
  const flyX = lerp(waistCenter.x, crotch.x, 0.5);
  const flySeamSvg = `
    <path d="M ${f(waistCenter.x)} ${f(flyYTop)} L ${f(crotch.x)} ${f(flyYBot)}"
          fill="none" stroke="${ink}" stroke-width="0.72" stroke-linecap="round" opacity="0.45"/>
    <path d="M ${f(flyX + 3.2)} ${f(flyYTop)} L ${f(flyX + 3.2)} ${f(lerp(flyYTop, flyYBot, 0.72))} Q ${f(flyX + 2.8)} ${f(flyYBot - 4)} ${f(crotch.x)} ${f(flyYBot - 3)}"
          fill="none" stroke="${cw.primaryLight}" stroke-width="0.65" stroke-linecap="round" opacity="0.34"/>
  `;

  // 优雅高腰裤头（在短外套、塞衣式内搭与长褙子中缝下呈现精致结构）
  const waistbandSvg = showWaistband
    ? `
      <path d="M ${f(wL)} ${f(wY)} Q ${f(waistCenter.x)} ${f(wY + 2.4)} ${f(wR)} ${f(wY)}
               L ${f(wR + 1.2)} ${f(wY + 9)} Q ${f(waistCenter.x)} ${f(wY + 11.4)} ${f(wL - 1.2)} ${f(wY + 9)} Z"
            fill="${pantFill}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M ${f(wL + 1)} ${f(wY + 7.2)} Q ${f(waistCenter.x)} ${f(wY + 9.4)} ${f(wR - 1)} ${f(wY + 7.2)}"
            fill="none" stroke="${cw.primaryLight}" stroke-width="0.65" opacity="0.35"/>
    `
    : '';

  // 水墨阔腿裤专属垂坠双褶线
  const extraInkPleats =
    style === 'inkPleat'
      ? `
        <path d="M ${f(left.creaseTop.x - 7)} ${f(wY + 12)} Q ${f(left.kneeOuter.x + 10)} ${f(left.kneeOuter.y)} ${f(left.ankleOuter.x + 11)} ${f(left.ankleOuter.y - 6)}"
              fill="none" stroke="${cw.primaryDark}" stroke-width="0.9" opacity="0.28"/>
        <path d="M ${f(right.creaseTop.x + 7)} ${f(wY + 12)} Q ${f(right.kneeOuter.x - 10)} ${f(right.kneeOuter.y)} ${f(right.ankleOuter.x - 11)} ${f(right.ankleOuter.y - 6)}"
              fill="none" stroke="${cw.primaryDark}" stroke-width="0.9" opacity="0.28"/>
      `
      : '';

  const backUpperHipStrokeD = `M ${f(back.waistEdge.x)} ${f(back.waistEdge.y)}
    C ${f(lerp(back.waistEdge.x, back.hipEdge.x, 0.72))} ${f(lerp(back.waistEdge.y, back.hipEdge.y, 0.45))}, ${f(back.hipEdge.x + back.outSign * 1.2)} ${f(back.hipEdge.y - 12)}, ${f(back.hipEdge.x)} ${f(back.hipEdge.y)}`;

  return `
    <!-- 后腿（带自然景深柔影） -->
    <path d="${backFillD}" fill="${pantFill}" stroke="none"/>
    <path d="${backFillD}" fill="#141210" opacity="0.14" stroke="none"/>
    <path d="${backStrokeD}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- 无缝骨盆桥接 + 前腿一体剪裁（零三角裆框、零腰际方凸） -->
    <path d="${pelvisBridgeD}" fill="${pantFill}" stroke="none"/>
    <path d="${frontFillD}" fill="${pantFill}" stroke="none"/>
    <path d="${frontStrokeD}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- 仅补全后腿上腰→胯外弧（交叉步时绝不穿透前腿） -->
    <path d="${backUpperHipStrokeD}"
          fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- 笔直熨烫西裤中缝高光与门襟暗线 -->
    <path d="M ${f(left.creaseTop.x)} ${f(left.creaseTop.y)} Q ${f(left.creaseMid.x)} ${f(left.creaseMid.y)} ${f(left.creaseBot.x)} ${f(left.creaseBot.y)}"
          fill="none" stroke="${cw.primaryLight}" stroke-width="1.0" stroke-linecap="round" opacity="${cfg.creaseOp}"/>
    <path d="M ${f(right.creaseTop.x)} ${f(right.creaseTop.y)} Q ${f(right.creaseMid.x)} ${f(right.creaseMid.y)} ${f(right.creaseBot.x)} ${f(right.creaseBot.y)}"
          fill="none" stroke="${cw.primaryLight}" stroke-width="1.0" stroke-linecap="round" opacity="${cfg.creaseOp}"/>
    ${extraInkPleats}
    ${flySeamSvg}
    ${waistbandSvg}
  `;
}

/**
 * ============================================================================
 * 机制 A · 积木 1：柔和无断肩动态参数化袖管生成器（renderSleeveBlock）
 * ============================================================================
 * 针对截图问题做出的 3 项高级感升级：
 * 1. 线宽分级：外轮廓由僵硬 1.45px 降至精致 1.15px，并套用面料光影渐变与织理；
 * 2. 柔化手臂肘弧：加大袖山饱满度并平滑过渡肩顶，消除截图中右肩处的断线缺口；
 * 3. 自然肘窝柔褶：以柔和阴影丝线表现屈肘褶皱，彻底告别机械火柴棍观感。
 */
export function renderSleeveBlock(
  side: 'left' | 'right',
  sleeveId: SleeveBlockId,
  rig: SolvedTryOnRig,
  cw: GarmentColorway,
  sh: FabricShaderRefs
): string {
  if (sleeveId === 'sleeveless') return '';

  const { anatomy, windSway } = rig;
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;
  const shoulder = isLeft ? anatomy.leftShoulder : anatomy.rightShoulder;
  const elbow = isLeft ? anatomy.leftElbow : anatomy.rightElbow;
  const wrist = isLeft ? anatomy.leftWrist : anatomy.rightWrist;
  const ink = cw.ink;
  const sw = 1.15;

  // 动态求解衣身与袖山共享肩包络，让袖山顶点 1:1 咬合衣身肩点，彻底消除断肩角与裸肩露肤
  const shAnchors = solveGarmentShoulderAnchors(rig, 3.0, 2.0);
  const shSide = isLeft ? shAnchors.left : shAnchors.right;
  const elevation = computeArmElevation(shoulder, elbow, side);
  const dynamicShoulder = solveDynamicShoulderSide({
    side,
    neckEdge: { x: rig.neckBase.x + sign * anatomy.neckHalfW, y: anatomy.neckBaseY + 1 },
    shoulder,
    baseShoulderY:
      anatomy.shoulderY + (isLeft ? -anatomy.shoulderTiltY * 0.45 : anatomy.shoulderTiltY * 0.45),
    chestEdgeX: rig.chestCenter.x + sign * anatomy.chestHalfW,
    chestY: anatomy.chestY,
    elevation,
    shoulderOutset: 6.2,
    baseArmpitDrop: 15,
  });

  const uDx = elbow.x - shoulder.x;
  const uDy = elbow.y - shoulder.y;
  const uLen = Math.hypot(uDx, uDy) || 1;
  const fDx = wrist.x - elbow.x;
  const fDy = wrist.y - elbow.y;
  const fLen = Math.hypot(fDx, fDy) || 1;
  const bendDot = (uDx * fDx + uDy * fDy) / (uLen * fLen);
  // 按真实屈肘夹角平滑渐变褶皱浓度：微垂直臂零杂线，明显屈肘才浮现细腻布褶
  const bendStrength = Math.max(0, Math.min(1, (0.93 - bendDot) / 0.62));

  const elbowCrease =
    bendStrength > 0.14
      ? `
        <path d="M ${f(elbow.x - sign * 4.8)} ${f(elbow.y - 2.6)} Q ${f(elbow.x - sign * 0.6)} ${f(elbow.y + 1.0)} ${f(elbow.x + sign * 3.8)} ${f(elbow.y + 2.4)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.85" stroke-linecap="round" opacity="${(0.58 * bendStrength).toFixed(2)}"/>
        <path d="M ${f(elbow.x - sign * 3.0)} ${f(elbow.y + 1.6)} Q ${f(elbow.x)} ${f(elbow.y + 4.0)} ${f(elbow.x + sign * 3.2)} ${f(elbow.y + 4.8)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.7" stroke-linecap="round" opacity="${(0.38 * bendStrength).toFixed(2)}"/>
      `
      : '';

  const unx = -uDy / uLen;
  const uny = uDx / uLen;
  const fnx = -fDy / fLen;
  const fny = fDx / fLen;

  // 1. 建筑开叉披肩袖（完整圆润包覆肩顶，优雅垂挂于肩背，轻露纤细前臂）
  if (sleeveId === 'capeSlit') {
    const shCapTop = { x: shSide.shOuter.x - sign * 2.2, y: shSide.shOuter.y - 1.5 };
    const shCapOut = { x: shSide.shOuter.x + sign * 8.5, y: shSide.shOuter.y + 4 };
    const outerTip = applyHemWindFfd(
      { x: elbow.x + sign * 21, y: elbow.y + 54 },
      shoulder.y,
      150,
      windSway,
      16
    );
    const innerTip = applyHemWindFfd(
      { x: elbow.x - sign * 4, y: elbow.y + 38 },
      shoulder.y,
      150,
      windSway,
      11
    );
    const d = `M ${f(shCapTop.x)} ${f(shCapTop.y)}
      Q ${f(shCapOut.x + sign * 3)} ${f(shCapTop.y + 2)} ${f(shCapOut.x)} ${f(shCapOut.y)}
      C ${f(shoulder.x + sign * 18)} ${f(shoulder.y + 22)}, ${f(elbow.x + sign * 25)} ${f(elbow.y + 10)}, ${f(outerTip.x)} ${f(outerTip.y)}
      Q ${f((outerTip.x + innerTip.x) * 0.5)} ${f(outerTip.y + 7)} ${f(innerTip.x)} ${f(innerTip.y)}
      Q ${f(elbow.x - sign * 4)} ${f(elbow.y - 8)} ${f(dynamicShoulder.armpitPivot.x)} ${f(dynamicShoulder.armpitPivot.y)} Z`;
    return `
      <g data-block="sleeve-capeSlit-${side}">
        ${renderTailoredPath(d, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <path d="M ${f(shCapOut.x - sign * 2)} ${f(shCapOut.y + 12)}
                 Q ${f(elbow.x + sign * 12)} ${f(elbow.y + 14)} ${f(outerTip.x - sign * 6)} ${f(outerTip.y - 10)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.2" stroke-linecap="round" opacity="0.62"/>
      </g>
    `;
  }

  // 2. 东方高定垂坠广袖（彻底修复内外法向反拧与肩头露肤，呈现饱满圆肩 + 丝绸垂袋 + 撞色袖口露衬 + 盘金细缘）
  if (sleeveId === 'kimonoWide') {
    // 严格通过相对胸心的距离判定上臂外侧法向，并用正点积锁定前臂外侧法向，360°任意姿势永不扭结交叉！
    const chestRef: Vec2 = { x: rig.chestCenter.x, y: shoulder.y + 38 };
    const uPlusPt: Vec2 = { x: shoulder.x + unx * 12, y: shoulder.y + uny * 12 };
    const uMinusPt: Vec2 = { x: shoulder.x - unx * 12, y: shoulder.y - uny * 12 };
    const uOut: Vec2 =
      Math.hypot(uPlusPt.x - chestRef.x, uPlusPt.y - chestRef.y) >=
      Math.hypot(uMinusPt.x - chestRef.x, uMinusPt.y - chestRef.y)
        ? { x: unx, y: uny }
        : { x: -unx, y: -uny };
    const fOut: Vec2 =
      fnx * uOut.x + fny * uOut.y >= 0 ? { x: fnx, y: fny } : { x: -fnx, y: -fny };

    const eOutRaw = { x: uOut.x + fOut.x, y: uOut.y + fOut.y };
    const eOutLen = Math.hypot(eOutRaw.x, eOutRaw.y) || 1;
    const eOut: Vec2 = { x: eOutRaw.x / eOutLen, y: eOutRaw.y / eOutLen };

    const cuffCenter = lerpPt(elbow, wrist, 0.9);
    const fAxis: Vec2 = { x: fDx / fLen, y: fDy / fLen };

    // 饱满圆润袖山（与衣身肩点 shOuter 1:1 咬合，彻底杜绝肩顶露肤缺口）
    const shTop: Vec2 = {
      x: shSide.shOuter.x - sign * 1.5,
      y: Math.min(shSide.shOuter.y - 1.0, shoulder.y - 9.2),
    };
    const shOut: Vec2 = { x: shoulder.x + uOut.x * 12.6, y: shoulder.y + uOut.y * 12.6 };
    const elOut: Vec2 = { x: elbow.x + eOut.x * 11.6, y: elbow.y + eOut.y * 11.6 };
    const cuffOuter: Vec2 = { x: cuffCenter.x + fOut.x * 13.0, y: cuffCenter.y + fOut.y * 13.0 };
    const cuffInner: Vec2 = { x: cuffCenter.x - fOut.x * 15.8, y: cuffCenter.y - fOut.y * 15.8 };

    // 优雅宋制垂袖囊（随重力自然下垂并响应机制 B 微风，高抬臂时柔和垂挂不穿脸）
    const midFore = lerpPt(elbow, cuffCenter, 0.42);
    const rawBagY = Math.max(elbow.y + 24, cuffInner.y + 12);
    const bagBottom = applyHemWindFfd(
      {
        x: midFore.x - fOut.x * 17.5 + sign * 1.5,
        y: rawBagY,
      },
      shoulder.y + 18,
      160,
      windSway,
      14
    );
    const gAx = shSide.garmentAxilla(1.8);
    const armpitJoin: Vec2 = {
      x: gAx.x - sign * 3.0,
      y: gAx.y + 4,
    };

    const sleeveD = `M ${f(shTop.x)} ${f(shTop.y)}
      C ${f(shOut.x + uOut.x * 2)} ${f(shTop.y + 1)}, ${f(shOut.x + uOut.x * 1.4)} ${f(shOut.y - 4)}, ${f(shOut.x)} ${f(shOut.y)}
      C ${f(lerp(shOut.x, elOut.x, 0.55))} ${f(lerp(shOut.y, elOut.y, 0.55))}, ${f(elOut.x + eOut.x * 1.2)} ${f(elOut.y - 2)}, ${f(elOut.x)} ${f(elOut.y)}
      Q ${f(lerp(elOut.x, cuffOuter.x, 0.55) + fOut.x * 1.8)} ${f(lerp(elOut.y, cuffOuter.y, 0.55))} ${f(cuffOuter.x)} ${f(cuffOuter.y)}
      Q ${f(cuffCenter.x + fAxis.x * 3.8)} ${f(cuffCenter.y + fAxis.y * 3.8)} ${f(cuffInner.x)} ${f(cuffInner.y)}
      C ${f(lerp(cuffInner.x, bagBottom.x, 0.48))} ${f(Math.max(cuffInner.y, bagBottom.y) + 4)}, ${f(bagBottom.x + fOut.x * 3)} ${f(bagBottom.y + 3)}, ${f(bagBottom.x)} ${f(bagBottom.y)}
      C ${f(lerp(bagBottom.x, armpitJoin.x, 0.52) - uOut.x * 6)} ${f(lerp(bagBottom.y, armpitJoin.y, 0.35))}, ${f(armpitJoin.x - uOut.x * 3)} ${f(armpitJoin.y + 16)}, ${f(armpitJoin.x)} ${f(armpitJoin.y)} Z`;

    // 袖口立体内腔 + 柔和月白/米色真丝露衬
    const cuffArch = `M ${f(cuffOuter.x)} ${f(cuffOuter.y)} Q ${f(cuffCenter.x + fAxis.x * 3.8)} ${f(cuffCenter.y + fAxis.y * 3.8)} ${f(cuffInner.x)} ${f(cuffInner.y)}`;
    const liningCuffD = `${cuffArch} Q ${f(cuffCenter.x - fAxis.x * 4.5)} ${f(cuffCenter.y - fAxis.y * 4.5)} ${f(cuffOuter.x)} ${f(cuffOuter.y)} Z`;
    const trimOuter: Vec2 = { x: cuffOuter.x - fAxis.x * 4.2, y: cuffOuter.y - fAxis.y * 4.2 };
    const trimInner: Vec2 = { x: cuffInner.x - fAxis.x * 4.2, y: cuffInner.y - fAxis.y * 4.2 };
    const trimCenter: Vec2 = { x: cuffCenter.x - fAxis.x * 4.2, y: cuffCenter.y - fAxis.y * 4.2 };
    const sheenStart = lerpPt(shOut, elOut, 0.18);
    const sheenEnd = lerpPt(elOut, cuffOuter, 0.78);

    return `
      <g data-block="sleeve-kimonoWide-${side}">
        <path d="${liningCuffD}" fill="${cw.lining}" stroke="${ink}" stroke-width="0.9"/>
        <path d="${liningCuffD}" fill="${cw.primaryDark}" opacity="0.18"/>
        ${renderTailoredPath(sleeveD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <!-- 丝绸广袖垂坠高光与内袖囊微褶 -->
        <path d="M ${f(sheenStart.x - uOut.x * 3.8)} ${f(sheenStart.y - uOut.y * 3.8)} Q ${f(elOut.x - eOut.x * 4.2)} ${f(elOut.y - eOut.y * 4.2)} ${f(sheenEnd.x - fOut.x * 4.4)} ${f(sheenEnd.y - fOut.y * 4.4)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.2" stroke-linecap="round" opacity="0.38"/>
        <path d="M ${f(lerp(armpitJoin.x, bagBottom.x, 0.35))} ${f(lerp(armpitJoin.y, bagBottom.y, 0.35))} Q ${f(lerp(elbow.x, bagBottom.x, 0.6))} ${f(lerp(elbow.y, bagBottom.y, 0.65))} ${f(lerp(bagBottom.x, cuffInner.x, 0.35))} ${f(lerp(bagBottom.y, cuffInner.y, 0.35))}"
              fill="none" stroke="${cw.primaryDark}" stroke-width="0.85" stroke-linecap="round" opacity="0.36"/>
        <!-- 精致织金双道袖缘滚边（细润优雅，绝不外挑凸出） -->
        <path d="${cuffArch}" fill="none" stroke="${cw.accent}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="${cuffArch}" fill="none" stroke="${ink}" stroke-width="0.75" stroke-linecap="round"/>
        <path d="M ${f(trimOuter.x)} ${f(trimOuter.y)} Q ${f(trimCenter.x + fAxis.x * 3.2)} ${f(trimCenter.y + fAxis.y * 3.2)} ${f(trimInner.x)} ${f(trimInner.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.85" stroke-linecap="round" opacity="0.82"/>
        ${elbowCrease}
      </g>
    `;
  }

  // 3. 参数化双段精裁柔和袖管（匹配真人圆润三角肌与饱满臂围 r0=9.2 / r2=5.35，肩头包覆顺滑零断肩）
  const sleeveParams =
    sleeveId === 'lantern'
      ? { r0: 12.6, r1: 15.2, r2: 8.6, upperBulge: 0.28, lowerBulge: 0.44, cuffRatio: 0.94, cuffTrimW: 8.8 }
      : sleeveId === 'bell'
        ? { r0: 12.0, r1: 11.0, r2: 17.6, upperBulge: 0.14, lowerBulge: 0.18, cuffRatio: 0.91, cuffTrimW: 17.0 }
        : { r0: 11.8, r1: 10.4, r2: 8.2, upperBulge: 0.16, lowerBulge: 0.11, cuffRatio: 0.94, cuffTrimW: 8.4 };

  const sleeveEnd = lerpPt(elbow, wrist, sleeveParams.cuffRatio);
  const paths = buildSegmentedLimbPaths(
    shoulder,
    elbow,
    sleeveEnd,
    sleeveParams.r0,
    sleeveParams.r1,
    sleeveParams.r2,
    {
      capStart: true,
      capEnd: false,
      startCapScale: shSide.el > 0.15 ? 0.52 : 0.62,
      upperBulge: sleeveParams.upperBulge,
      lowerBulge: sleeveParams.lowerBulge,
      torsoCenterX: rig.chestCenter.x,
      alignOuterStartTo: shSide.shOuter,
      alignWeight: 0.95,
      underarmRetract: shSide.el > 0.15 ? 0.04 : 0.14,
    }
  );

  // 抬臂腋下立体插角桥接（Tailored Underarm Gusset）：
  // 当手臂抬起（如轻抚鬓发等横向抬臂姿态）时，在袖底与衣身侧缝之间生成同面料连续内凹腋下插角，
  // 紧贴袖管底边弧度并覆盖袖根内侧短线头，确保高抬臂成衣剪裁如真实定制西装/礼服般只留一条流畅连续的腋下外轮廓线。
  let underarmGussetSvg = '';
  if (shSide.el > 0.08) {
    const innerSh: Vec2 = {
      x: shoulder.x - shSide.outerNormal.x * sleeveParams.r0,
      y: shoulder.y - shSide.outerNormal.y * sleeveParams.r0,
    };
    const innerEl: Vec2 = {
      x: elbow.x - shSide.outerNormal.x * sleeveParams.r1,
      y: elbow.y - shSide.outerNormal.y * sleeveParams.r1,
    };
    const innerMidCtrl: Vec2 = {
      x: (innerSh.x + innerEl.x) / 2 - shSide.outerNormal.x * (sleeveParams.r0 * sleeveParams.upperBulge),
      y: (innerSh.y + innerEl.y) / 2 - shSide.outerNormal.y * (sleeveParams.r0 * sleeveParams.upperBulge),
    };
    // 二次贝塞尔 t=0.30 精确落点，确保插角底边与袖底轮廓严丝合缝切线衔接
    const gt = 0.30;
    const gmt = 1 - gt;
    const gussetArmPt: Vec2 = {
      x: gmt * gmt * innerSh.x + 2 * gmt * gt * innerMidCtrl.x + gt * gt * innerEl.x,
      y: gmt * gmt * innerSh.y + 2 * gmt * gt * innerMidCtrl.y + gt * gt * innerEl.y,
    };
    const bodiceAx = shSide.garmentAxilla(1.8);
    const gussetBodiceTop: Vec2 = {
      x: shSide.shOuter.x - sign * 3.5,
      y: shSide.shOuter.y + 2.5,
    };
    const gussetBodiceLow: Vec2 = {
      x: bodiceAx.x - sign * 3.8,
      y: bodiceAx.y + 7.5,
    };
    const gussetCurveCtrl: Vec2 = {
      x: bodiceAx.x + sign * 2.4,
      y: lerp(innerSh.y, bodiceAx.y, 0.28),
    };
    const gussetFillD = `M ${f(gussetBodiceTop.x)} ${f(gussetBodiceTop.y)}
      L ${f(shoulder.x)} ${f(shoulder.y)}
      L ${f(gussetArmPt.x)} ${f(gussetArmPt.y)}
      Q ${f(gussetCurveCtrl.x)} ${f(gussetCurveCtrl.y)} ${f(gussetBodiceLow.x)} ${f(gussetBodiceLow.y)} Z`;
    const gussetLowerEdgeD = `M ${f(gussetBodiceLow.x)} ${f(gussetBodiceLow.y)}
      Q ${f(gussetCurveCtrl.x)} ${f(gussetCurveCtrl.y)} ${f(gussetArmPt.x)} ${f(gussetArmPt.y)}`;
    underarmGussetSvg = `
      <g data-block="sleeve-underarm-gusset-${side}">
        <path d="${gussetFillD}" fill="${sh.primaryFill}" stroke="none"/>
        ${sh.textureOverlayFill ? `<path d="${gussetFillD}" fill="${sh.textureOverlayFill}" stroke="none"/>` : ''}
        <path d="${gussetLowerEdgeD}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `;
  }

  // 柱面受光高光丝线（沿袖管外侧轻扫，破除扁平纸带感）
  const outerSign = isLeft ? -1 : 1;
  const hiStart = lerpPt(shoulder, elbow, 0.22);
  const hiMid = {
    x: elbow.x + (unx * outerSign * 0.5 + fnx * outerSign * 0.5) * (sleeveParams.r1 * 0.52),
    y: elbow.y + (uny * outerSign * 0.5 + fny * outerSign * 0.5) * (sleeveParams.r1 * 0.52),
  };
  const hiEnd = lerpPt(elbow, sleeveEnd, 0.78);
  const sleeveSheen = `<path d="M ${f(hiStart.x + unx * outerSign * sleeveParams.r0 * 0.42)} ${f(hiStart.y + uny * outerSign * sleeveParams.r0 * 0.42)} Q ${f(hiMid.x)} ${f(hiMid.y)} ${f(hiEnd.x + fnx * outerSign * sleeveParams.r2 * 0.42)} ${f(hiEnd.y + fny * outerSign * sleeveParams.r2 * 0.42)}" fill="none" stroke="${cw.primaryLight}" stroke-width="1.15" stroke-linecap="round" opacity="0.34"/>`;

  // 袖口内腔暗影（让纤细手腕像真实从袖筒内穿出，而非平贴）
  const cuffShadowA = { x: sleeveEnd.x - fnx * (sleeveParams.r2 - 0.6), y: sleeveEnd.y - fny * (sleeveParams.r2 - 0.6) };
  const cuffShadowB = { x: sleeveEnd.x + fnx * (sleeveParams.r2 - 0.6), y: sleeveEnd.y + fny * (sleeveParams.r2 - 0.6) };
  const cuffDepthRim = `<path d="M ${f(cuffShadowA.x)} ${f(cuffShadowA.y)} Q ${f(sleeveEnd.x + (fDx / fLen) * 2.2)} ${f(sleeveEnd.y + (fDy / fLen) * 2.2)} ${f(cuffShadowB.x)} ${f(cuffShadowB.y)}" fill="none" stroke="${cw.primaryDark}" stroke-width="1.4" stroke-linecap="round" opacity="0.52"/>`;

  // 袖口精致滚边与高定袖扣
  const cuffTrimPt = lerpPt(elbow, sleeveEnd, 0.85);
  const c1 = { x: cuffTrimPt.x - fnx * sleeveParams.cuffTrimW, y: cuffTrimPt.y - fny * sleeveParams.cuffTrimW };
  const c2 = { x: cuffTrimPt.x + fnx * sleeveParams.cuffTrimW, y: cuffTrimPt.y + fny * sleeveParams.cuffTrimW };
  const btnPt = lerpPt(c1, c2, isLeft ? 0.24 : 0.76);

  const cuffDecoration =
    sleeveId === 'bell'
      ? `<path d="M ${f(sleeveEnd.x - fnx * sleeveParams.r2)} ${f(sleeveEnd.y - fny * sleeveParams.r2)} Q ${f(sleeveEnd.x + (fDx / fLen) * 5)} ${f(sleeveEnd.y + (fDy / fLen) * 5)} ${f(sleeveEnd.x + fnx * sleeveParams.r2)} ${f(sleeveEnd.y + fny * sleeveParams.r2)}" fill="${cw.lining}" stroke="${ink}" stroke-width="1.05"/>`
      : `
        ${cuffDepthRim}
        <line x1="${f(c1.x)}" y1="${f(c1.y)}" x2="${f(c2.x)}" y2="${f(c2.y)}" stroke="${cw.secondary}" stroke-width="${sleeveId === 'lantern' ? '2.2' : '1.35'}" stroke-linecap="round"/>
        <circle cx="${f(btnPt.x)}" cy="${f(btnPt.y)}" r="1.55" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.65"/>
      `;

  return `
    <g data-block="sleeve-${sleeveId}-${side}">
      <path d="${paths.fillPath}" fill="${sh.primaryFill}"/>
      ${sh.textureOverlayFill ? `<path d="${paths.fillPath}" fill="${sh.textureOverlayFill}"/>` : ''}
      <path d="${paths.openStrokePath}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${underarmGussetSvg}
      ${sleeveSheen}
      ${cuffDecoration}
      ${elbowCrease}
    </g>
  `;
}

/**
 * ============================================================================
 * 机制 A · 积木 2：12 套高定躯干与领型积木（renderBodiceBlock）
 * ============================================================================
 * 每套均包含：
 * - 精准 S 形锚点（随胸廓/送胯自然微倾，绝不僵直）；
 * - 真实服装立体层次：内搭高光、翻领投射暗影、收腰省道、明线工艺、肩部无缝压边；
 * - 彻底重绘 12 种辨识度极高的时装周经典高定版型。
 */
export function renderBodiceBlock(
  bodiceId: BodiceBlockId,
  rig: SolvedTryOnRig,
  cw: GarmentColorway,
  sh: FabricShaderRefs,
  activeSleeve: SleeveBlockId = 'tailored'
): { mainSvg: string; capeletSvg: string; contactShadowSvg: string; collarBackSvg: string } {
  const { anatomy, neckBase, chestCenter, waistCenter, hipCenter } = rig;
  const ink = cw.ink;
  const sw = 1.15;

  const shA = solveGarmentShoulderAnchors(rig, 3.0, 2.0);
  const lShA = shA.left;
  const rShA = shA.right;
  const isSleeveless = activeSleeve === 'sleeveless';

  const lShY = lShA.shOuter.y;
  const rShY = rShA.shOuter.y;
  const lShX = lShA.shOuter.x;
  const rShX = rShA.shOuter.x;

  const neckL = neckBase.x - anatomy.neckHalfW - 1.6;
  const neckR = neckBase.x + anatomy.neckHalfW + 1.6;
  const neckY = anatomy.neckBaseY + 1.5;

  const chL = chestCenter.x - anatomy.chestHalfW - 1.5;
  const chR = chestCenter.x + anatomy.chestHalfW + 1.5;
  const chY = anatomy.chestY;

  const wL = waistCenter.x - anatomy.waistHalfW - 1.2;
  const wR = waistCenter.x + anatomy.waistHalfW + 1.2;
  const wY = anatomy.waistY;

  const hL = hipCenter.x - anatomy.hipHalfW - 2;
  const hR = hipCenter.x + anatomy.hipHalfW + 2;
  const hY = anatomy.hipY + 8;

  const lShTilt = -anatomy.shoulderTiltY * 0.32;
  const rShTilt = anatomy.shoulderTiltY * 0.32;

  // 随抬臂高度动态上提的统一袖窿锚点（单一真相契约，全套 18 件高定同步联动）
  const axL = (inset = 1.8): Vec2 => lShA.garmentAxilla(inset);
  const axR = (inset = 1.8): Vec2 => rShA.garmentAxilla(inset);

  const leftSleeveShoulderToArm = (neckStart: Vec2 = lShA.neckAnchor, inset = 1.8) => {
    const a = axL(inset);
    const armDrop = Math.min(6.0, Math.max(2.0, (a.y - lShA.shOuter.y) * 0.22));
    return `M ${f(neckStart.x)} ${f(neckStart.y)}
      C ${f(lShA.trapCtrl.x)} ${f(lShA.trapCtrl.y)}, ${f(lShA.deltoidCtrl.x)} ${f(lShA.deltoidCtrl.y)}, ${f(lShA.shOuter.x)} ${f(lShA.shOuter.y)}
      C ${f(lerp(lShA.shOuter.x, a.x, 0.36) + 2.4)} ${f(lerp(lShA.shOuter.y, a.y, 0.44))}, ${f(a.x + 1.0)} ${f(a.y - armDrop)}, ${f(a.x)} ${f(a.y)}`;
  };
  const leftSleeveArmToNeck = (neckEnd: Vec2 = lShA.neckAnchor, inset = 1.8) => {
    const a = axL(inset);
    const armDrop = Math.min(6.0, Math.max(2.0, (a.y - lShA.shOuter.y) * 0.22));
    return `C ${f(a.x + 1.0)} ${f(a.y - armDrop)}, ${f(lerp(lShA.shOuter.x, a.x, 0.36) + 2.4)} ${f(lerp(lShA.shOuter.y, a.y, 0.44))}, ${f(lShA.shOuter.x)} ${f(lShA.shOuter.y)}
      C ${f(lShA.deltoidCtrl.x)} ${f(lShA.deltoidCtrl.y)}, ${f(lShA.trapCtrl.x)} ${f(lShA.trapCtrl.y)}, ${f(neckEnd.x)} ${f(neckEnd.y)}`;
  };
  const rightSleeveArmToNeck = (neckEnd: Vec2 = rShA.neckAnchor, inset = 1.8) => {
    const a = axR(inset);
    const armDrop = Math.min(6.0, Math.max(2.0, (a.y - rShA.shOuter.y) * 0.22));
    return `C ${f(a.x - 1.0)} ${f(a.y - armDrop)}, ${f(lerp(rShA.shOuter.x, a.x, 0.36) - 2.4)} ${f(lerp(rShA.shOuter.y, a.y, 0.44))}, ${f(rShA.shOuter.x)} ${f(rShA.shOuter.y)}
      C ${f(rShA.deltoidCtrl.x)} ${f(rShA.deltoidCtrl.y)}, ${f(rShA.trapCtrl.x)} ${f(rShA.trapCtrl.y)}, ${f(neckEnd.x)} ${f(neckEnd.y)}`;
  };
  const rightSleeveNeckToArm = (neckStart: Vec2 = rShA.neckAnchor, inset = 1.8) => {
    const a = axR(inset);
    const armDrop = Math.min(6.0, Math.max(2.0, (a.y - rShA.shOuter.y) * 0.22));
    return `M ${f(neckStart.x)} ${f(neckStart.y)}
      C ${f(rShA.trapCtrl.x)} ${f(rShA.trapCtrl.y)}, ${f(rShA.deltoidCtrl.x)} ${f(rShA.deltoidCtrl.y)}, ${f(rShA.shOuter.x)} ${f(rShA.shOuter.y)}
      C ${f(lerp(rShA.shOuter.x, a.x, 0.36) - 2.4)} ${f(lerp(rShA.shOuter.y, a.y, 0.44))}, ${f(a.x - 1.0)} ${f(a.y - armDrop)}, ${f(a.x)} ${f(a.y)}`;
  };

  const halterCollarBaseL: Vec2 = { x: neckBase.x - (anatomy.neckHalfW + 1.8), y: anatomy.neckBaseY + 2.2 };
  const halterCollarBaseR: Vec2 = { x: neckBase.x + (anatomy.neckHalfW + 1.8), y: anatomy.neckBaseY + 2.2 };
  const halterAxL: Vec2 = { x: chL + 4.4, y: chY - 5.5 + lShTilt };
  const halterAxR: Vec2 = { x: chR - 4.4, y: chY - 5.5 + rShTilt };
  const halterCtrlL1: Vec2 = { x: lerp(halterCollarBaseL.x, halterAxL.x, 0.25) + 2.6, y: lerp(halterCollarBaseL.y, halterAxL.y, 0.35) + 2.0 };
  const halterCtrlL2: Vec2 = { x: halterAxL.x + 2.4, y: halterAxL.y - 10.5 };
  const halterCtrlR1: Vec2 = { x: lerp(halterCollarBaseR.x, halterAxR.x, 0.25) - 2.6, y: lerp(halterCollarBaseR.y, halterAxR.y, 0.35) + 2.0 };
  const halterCtrlR2: Vec2 = { x: halterAxR.x - 2.4, y: halterAxR.y - 10.5 };

  const halterSkinShadowSvg = `
    <path d="M ${f(halterCollarBaseL.x - 0.8)} ${f(halterCollarBaseL.y)} C ${f(halterCtrlL1.x - 1.5)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x - 1.6)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x - 1.2)} ${f(halterAxL.y)}"
          fill="none" stroke="#241814" stroke-width="2.6" stroke-linecap="round" opacity="0.14"/>
    <path d="M ${f(halterCollarBaseR.x + 0.8)} ${f(halterCollarBaseR.y)} C ${f(halterCtrlR1.x + 1.5)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x + 1.6)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x + 1.2)} ${f(halterAxR.y)}"
          fill="none" stroke="#241814" stroke-width="2.6" stroke-linecap="round" opacity="0.14"/>
  `;

  const vNeckContactShadow = (tipY: number) => `
    <path d="M ${f(lShA.neckAnchor.x - 1.2)} ${f(lShA.neckAnchor.y + 0.8)} Q ${f(neckBase.x)} ${f(tipY + 3.5)} ${f(rShA.neckAnchor.x + 1.2)} ${f(rShA.neckAnchor.y + 0.8)}"
          fill="none" stroke="#261A15" stroke-width="2.8" stroke-linecap="round" opacity="0.15"/>
  `;

  const buildMockNeckBackAndShadow = (fillColor: string, topOffsetY = 7.5) => {
    const mockTopY = anatomy.neckBaseY - topOffsetY;
    const mockL = neckBase.x - (anatomy.neckHalfW + 0.5);
    const mockR = neckBase.x + (anatomy.neckHalfW + 0.5);
    return {
      back: `<g data-block="collar-back-cylinder"><path d="M ${f(mockL - 0.5)} ${f(mockTopY + 1)} Q ${f(neckBase.x)} ${f(mockTopY - 3)} ${f(mockR + 0.5)} ${f(mockTopY + 1)} L ${f(mockR + 0.5)} ${f(anatomy.neckBaseY + 3)} L ${f(mockL - 0.5)} ${f(anatomy.neckBaseY + 3)} Z" fill="${cw.primaryDark}" stroke="${ink}" stroke-width="0.85"/></g>`,
      shadow: `<path d="M ${f(mockL - 1.2)} ${f(anatomy.neckBaseY + 1)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 4.5)} ${f(mockR + 1.2)} ${f(anatomy.neckBaseY + 1)} L ${f(mockR + 2)} ${f(anatomy.neckBaseY + 4.5)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 7.5)} ${f(mockL - 2)} ${f(anatomy.neckBaseY + 4.5)} Z" fill="#261A15" opacity="0.14"/>`,
      front: `<path d="M ${f(mockL)} ${f(mockTopY)} Q ${f(neckBase.x)} ${f(mockTopY + 2.8)} ${f(mockR)} ${f(mockTopY)} L ${f(mockR + 1.4)} ${f(neckY + 3)} L ${f(chestCenter.x + 12)} ${f(chY + 14)} L ${f(chestCenter.x - 12)} ${f(chY + 14)} L ${f(mockL - 1.4)} ${f(neckY + 3)} Z" fill="${fillColor}" stroke="${ink}" stroke-width="0.98"/>`,
    };
  };

  // ---------- 1. 伦敦建筑斗篷风衣 ----------
  if (bodiceId === 'capeTrench') {
    const mock = buildMockNeckBackAndShadow(cw.lining, 7.2);
    const lAx = axL(1.6);
    const rAx = axR(1.6);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL)} ${f(chY + 4)}, ${f(wL - 2)} ${f(wY - 12)}, ${f(wL - 1)} ${f(wY + 4)}
         L ${f(wR + 1)} ${f(wY + 4)}
         C ${f(wR + 2)} ${f(wY - 12)}, ${f(chR)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 14)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.6)}
         C ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(wL - 3)} ${f(wY - 12)}, ${f(wL - 1)} ${f(wY + 4)}
         L ${f(wR + 1)} ${f(wY + 4)}
         C ${f(wR + 3)} ${f(wY - 12)}, ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.6)}
         L ${f(chestCenter.x)} ${f(chY + 14)} Z`;

    const mainSvg = `
      <g data-block="bodice-capeTrench">
        ${mock.front}
        <path d="M ${f(neckL)} ${f(neckY - 1)} Q ${f(neckBase.x)} ${f(neckY + 2)} ${f(neckR)} ${f(neckY - 1)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.75" opacity="0.4"/>
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <path d="M ${f(chestCenter.x - 11)} ${f(chY + 10)} L ${f(waistCenter.x - 12)} ${f(wY + 4)} L ${f(waistCenter.x + 12)} ${f(wY + 4)} L ${f(chestCenter.x + 11)} ${f(chY + 10)} Z" fill="${cw.primaryDark}" opacity="0.16"/>
        <path d="M ${f(chL + 8)} ${f(chY + 8)} Q ${f(wL + 6)} ${f(wY - 12)} ${f(wL + 5)} ${f(wY + 3)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.45"/>
        <path d="M ${f(chR - 8)} ${f(chY + 8)} Q ${f(wR - 6)} ${f(wY - 12)} ${f(wR - 5)} ${f(wY + 3)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.45"/>
      </g>
    `;

    const capeOuterL = isSleeveless ? chL + 1 : lShX - 4.5;
    const capeOuterR = isSleeveless ? chR - 1 : rShX + 4.5;
    const capeletSvg = `
      <g data-block="capelet-londonTrench">
        <path d="M ${f(capeOuterL - 2)} ${f(lShY + 29)} Q ${f(chestCenter.x - 18)} ${f(chY - 6)} ${f(chestCenter.x)} ${f(chY + 15)}
                 Q ${f(chestCenter.x + 18)} ${f(chY - 6)} ${f(capeOuterR + 2)} ${f(rShY + 29)}
                 L ${f(capeOuterR)} ${f(rShY + 33)} Q ${f(chestCenter.x + 18)} ${f(chY - 1)} ${f(chestCenter.x)} ${f(chY + 19)}
                 Q ${f(chestCenter.x - 18)} ${f(chY - 1)} ${f(capeOuterL)} ${f(lShY + 33)} Z" fill="${cw.secondary}" opacity="0.14"/>
        <path d="M ${f(lShA.neckAnchor.x - 1)} ${f(lShA.neckAnchor.y + 0.5)}
                 C ${f(lShA.trapCtrl.x)} ${f(lShA.trapCtrl.y - 0.5)}, ${f(lShA.deltoidCtrl.x)} ${f(lShA.deltoidCtrl.y - 0.5)}, ${f(capeOuterL)} ${f(lShY + 5)}
                 C ${f(capeOuterL - 3)} ${f(lShY + 16)}, ${f(capeOuterL - 2)} ${f(lShY + 26)}, ${f(chL - 2)} ${f(chY - 4)}
                 Q ${f(chestCenter.x - 16)} ${f(chY - 8)} ${f(chestCenter.x)} ${f(chY + 13)}
                 Q ${f(chestCenter.x + 16)} ${f(chY - 8)} ${f(chR + 2)} ${f(chY - 4)}
                 C ${f(capeOuterR + 2)} ${f(rShY + 26)}, ${f(capeOuterR + 3)} ${f(rShY + 16)}, ${f(capeOuterR)} ${f(rShY + 5)}
                 C ${f(rShA.deltoidCtrl.x)} ${f(rShA.deltoidCtrl.y - 0.5)}, ${f(rShA.trapCtrl.x)} ${f(rShA.trapCtrl.y - 0.5)}, ${f(rShA.neckAnchor.x + 1)} ${f(rShA.neckAnchor.y + 0.5)}
                 L ${f(chestCenter.x)} ${f(chY + 10)} Z" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(capeOuterL + 2)} ${f(lShY + 3)} L ${f(lShA.neckAnchor.x - 3)} ${f(neckY + 1)} L ${f(lShA.neckAnchor.x - 2)} ${f(neckY + 5)} L ${f(capeOuterL + 3)} ${f(lShY + 8)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>
        <circle cx="${f(lShA.neckAnchor.x - 5)}" cy="${f(neckY + 3.5)}" r="1.4" fill="${cw.secondary}"/>
        <path d="M ${f(capeOuterR - 2)} ${f(rShY + 3)} L ${f(rShA.neckAnchor.x + 3)} ${f(neckY + 1)} L ${f(rShA.neckAnchor.x + 2)} ${f(neckY + 5)} L ${f(capeOuterR - 3)} ${f(rShY + 8)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>
        <circle cx="${f(rShA.neckAnchor.x + 5)}" cy="${f(neckY + 3.5)}" r="1.4" fill="${cw.secondary}"/>
        <path d="M ${f(lShA.neckAnchor.x)} ${f(neckY)} L ${f(chestCenter.x - 24)} ${f(chY - 17)} L ${f(chestCenter.x - 17)} ${f(chY - 9)} L ${f(chestCenter.x - 25)} ${f(chY + 4)} L ${f(chestCenter.x)} ${f(chY + 16)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(neckY)} L ${f(chestCenter.x + 24)} ${f(chY - 17)} L ${f(chestCenter.x + 17)} ${f(chY - 9)} L ${f(chestCenter.x + 25)} ${f(chY + 4)} L ${f(chestCenter.x)} ${f(chY + 16)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(lShA.neckAnchor.x)} ${f(neckY + 3)} L ${f(chestCenter.x - 21)} ${f(chY + 3)} L ${f(chestCenter.x)} ${f(chY + 13)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.65" stroke-dasharray="2 2" opacity="0.55"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(neckY + 3)} L ${f(chestCenter.x + 21)} ${f(chY + 3)} L ${f(chestCenter.x)} ${f(chY + 13)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.65" stroke-dasharray="2 2" opacity="0.55"/>
      </g>
    `;
    return { mainSvg, capeletSvg, contactShadowSvg: mock.shadow, collarBackSvg: mock.back };
  }

  // ---------- 2. 米兰双面羊绒浴袍大衣 ----------
  if (bodiceId === 'cashmereWrap') {
    const lAx = axL(1.8);
    const rAx = axR(1.8);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY + 2)}, ${f(wL - 3)} ${f(wY - 10)}, ${f(wL - 2)} ${f(wY + 6)}
         L ${f(wR + 2)} ${f(wY + 6)}
         C ${f(wR + 3)} ${f(wY - 10)}, ${f(chR + 2)} ${f(chY + 2)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 24)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 2)} ${f(chY + 2)}, ${f(wL - 3)} ${f(wY - 10)}, ${f(wL - 2)} ${f(wY + 6)}
         L ${f(wR + 2)} ${f(wY + 6)}
         C ${f(wR + 3)} ${f(wY - 10)}, ${f(rAx.x + 2)} ${f(chY + 2)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.8)}
         L ${f(chestCenter.x)} ${f(chY + 24)} Z`;
    const mainSvg = `
      <g data-block="bodice-cashmereWrap">
        <path d="M ${f(neckL)} ${f(neckY + 2)} L ${f(neckR)} ${f(neckY + 2)} L ${f(chestCenter.x + 11)} ${f(chY + 26)} L ${f(chestCenter.x - 11)} ${f(chY + 26)} Z" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95"/>
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} C ${f(lShX + 3)} ${f(chY - 22)}, ${f(chL - 1)} ${f(chY + 6)}, ${f(waistCenter.x - 2)} ${f(wY - 2)} L ${f(chestCenter.x + 1)} ${f(chY + 22)} Z" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} C ${f(rShX - 3)} ${f(chY - 22)}, ${f(chR + 1)} ${f(chY + 6)}, ${f(waistCenter.x + 4)} ${f(wY - 2)} L ${f(chestCenter.x - 1)} ${f(chY + 22)} Z" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(chL + 5)} ${f(chY + 8)} Q ${f(waistCenter.x - 12)} ${f(wY - 10)} ${f(wL + 3)} ${f(wY + 3)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.7" stroke-dasharray="2.5 2.5" opacity="0.5"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(chY + 12)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 3. 巴黎千鸟格建筑廓形大衣 ----------
  if (bodiceId === 'houndstoothCoat') {
    const mock = buildMockNeckBackAndShadow(cw.secondary, 7.2);
    const lAx = axL(1.5);
    const rAx = axR(1.5);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY)}, ${f(wL - 3)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 8)}
         L ${f(wR + 1)} ${f(wY + 8)}
         C ${f(wR + 3)} ${f(wY - 10)}, ${f(chR + 2)} ${f(chY)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 18)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.5)}
         C ${f(lAx.x - 2)} ${f(chY)}, ${f(wL - 3)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 8)}
         L ${f(wR + 1)} ${f(wY + 8)}
         C ${f(wR + 3)} ${f(wY - 10)}, ${f(rAx.x + 2)} ${f(chY)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.5)}
         L ${f(chestCenter.x)} ${f(chY + 18)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 1)} ${f(wY + 4)}
         C ${f(wL - 3)} ${f(wY - 10)}, ${f(chL - 2)} ${f(chY)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         L ${f(chestCenter.x)} ${f(chY + 18)}
         L ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR + 2)} ${f(chY)}, ${f(wR + 3)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 4)}`
      : `M ${f(wL - 1)} ${f(wY + 4)}
         C ${f(wL - 3)} ${f(wY - 10)}, ${f(lAx.x - 2)} ${f(chY)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 1.5)}
         L ${f(chestCenter.x)} ${f(chY + 18)}
         L ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 1.5).replace(/^M [^C]+/, '')}
         C ${f(rAx.x + 2)} ${f(chY)}, ${f(wR + 3)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 4)}`;
    const mainSvg = `
      <g data-block="bodice-houndstoothCoat">
        ${mock.front}
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} L ${f(chestCenter.x - 25)} ${f(chY - 14)} L ${f(chestCenter.x - 16)} ${f(chY - 4)} L ${f(chestCenter.x - 24)} ${f(chY + 10)} L ${f(chestCenter.x)} ${f(chY + 20)} Z" fill="${cw.secondary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} L ${f(chestCenter.x + 25)} ${f(chY - 14)} L ${f(chestCenter.x + 16)} ${f(chY - 4)} L ${f(chestCenter.x + 24)} ${f(chY + 10)} L ${f(chestCenter.x)} ${f(chY + 20)} Z" fill="${cw.secondary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
    return { mainSvg, capeletSvg: '', contactShadowSvg: `${mock.shadow}${isSleeveless ? halterSkinShadowSvg : ''}`, collarBackSvg: mock.back };
  }

  // ---------- 4. 巴黎雕塑真丝百褶晚礼服 ----------
  if (bodiceId === 'pleatedGown') {
    const bustY = chY - 13;
    const bodyD = `M ${f(chL + 2)} ${f(bustY + 4)}
      Q ${f(chestCenter.x - 13)} ${f(bustY - 11)} ${f(chestCenter.x)} ${f(bustY + 5)}
      Q ${f(chestCenter.x + 13)} ${f(bustY - 11)} ${f(chR - 2)} ${f(bustY + 4)}
      C ${f(chR + 1)} ${f(chY + 16)}, ${f(wR + 1)} ${f(wY - 10)}, ${f(wR)} ${f(wY + 6)}
      L ${f(wL)} ${f(wY + 6)}
      C ${f(wL - 1)} ${f(wY - 10)}, ${f(chL - 1)} ${f(chY + 16)}, ${f(chL + 2)} ${f(bustY + 4)} Z`;
    const contactShadowSvg = `<path d="M ${f(chL + 2)} ${f(bustY + 2.5)} Q ${f(chestCenter.x - 13)} ${f(bustY - 12.5)} ${f(chestCenter.x)} ${f(bustY + 3.5)} Q ${f(chestCenter.x + 13)} ${f(bustY - 12.5)} ${f(chR - 2)} ${f(bustY + 2.5)}" fill="none" stroke="#261A14" stroke-width="2.6" stroke-linecap="round" opacity="0.16"/>`;
    const mainSvg = `
      <g data-block="bodice-pleatedGown">
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(chL + 3)} ${f(bustY + 7)} Q ${f(chestCenter.x - 13)} ${f(bustY - 5)} ${f(chestCenter.x)} ${f(bustY + 10)} Q ${f(chestCenter.x + 13)} ${f(bustY - 5)} ${f(chR - 3)} ${f(bustY + 7)}" fill="none" stroke="${cw.primaryLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.78"/>
        <path d="M ${f(chL + 4)} ${f(chY + 4)} Q ${f(waistCenter.x)} ${f(wY - 14)} ${f(wR - 1)} ${f(wY - 4)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.9" opacity="0.5"/>
        <path d="M ${f(chR - 4)} ${f(chY + 4)} Q ${f(waistCenter.x)} ${f(wY - 12)} ${f(wL + 1)} ${f(wY - 2)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.9" opacity="0.5"/>
        <path d="M ${f(chL + 6)} ${f(chY + 16)} Q ${f(waistCenter.x)} ${f(wY - 6)} ${f(wR - 2)} ${f(wY + 2)}" fill="none" stroke="${cw.primaryLight}" stroke-width="1.1" opacity="0.55"/>
        <path d="M ${f(wL - 1)} ${f(wY - 6)} Q ${f(waistCenter.x)} ${f(wY - 2)} ${f(wR + 1)} ${f(wY - 6)} L ${f(wR + 2)} ${f(wY + 8)} Q ${f(waistCenter.x)} ${f(wY + 12)} ${f(wL - 2)} ${f(wY + 8)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>
      </g>
    `;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 5. 米兰丝绒歌剧高开叉长裙 ----------
  if (bodiceId === 'velvetOpera') {
    const lAx = axL(1.8);
    const rAx = axR(1.8);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY)}, ${f(wL - 2)} ${f(wY - 12)}, ${f(wL - 2)} ${f(wY + 10)}
         L ${f(wR + 2)} ${f(wY + 10)}
         C ${f(wR + 2)} ${f(wY - 12)}, ${f(chR + 2)} ${f(chY)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 26)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 2)} ${f(chY)}, ${f(wL - 2)} ${f(wY - 12)}, ${f(wL - 2)} ${f(wY + 10)}
         L ${f(wR + 2)} ${f(wY + 10)}
         C ${f(wR + 2)} ${f(wY - 12)}, ${f(rAx.x + 2)} ${f(chY)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.8)}
         L ${f(chestCenter.x)} ${f(chY + 26)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 2)} ${f(wY + 8)}
         C ${f(wL - 2)} ${f(wY - 12)}, ${f(chL - 2)} ${f(chY)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         L ${f(chestCenter.x)} ${f(chY + 26)}
         L ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR + 2)} ${f(chY)}, ${f(wR + 2)} ${f(wY - 12)}, ${f(wR + 2)} ${f(wY + 8)}`
      : `M ${f(wL - 2)} ${f(wY + 8)}
         C ${f(wL - 2)} ${f(wY - 12)}, ${f(lAx.x - 2)} ${f(chY)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 1.8)}
         L ${f(chestCenter.x)} ${f(chY + 26)}
         L ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 1.8).replace(/^M [^C]+/, '')}
         C ${f(rAx.x + 2)} ${f(chY)}, ${f(wR + 2)} ${f(wY - 12)}, ${f(wR + 2)} ${f(wY + 8)}`;
    const mainSvg = `
      <g data-block="bodice-velvetOpera">
        <path d="M ${f(chestCenter.x - 14)} ${f(chY - 6)} Q ${f(chestCenter.x)} ${f(chY + 2)} ${f(chestCenter.x + 14)} ${f(chY - 6)} L ${f(waistCenter.x + 11)} ${f(wY + 6)} L ${f(waistCenter.x - 11)} ${f(wY + 6)} Z" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95"/>
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} C ${f(lShX + 5)} ${f(chY - 20)}, ${f(chL + 2)} ${f(chY + 8)}, ${f(waistCenter.x - 3)} ${f(wY - 2)} L ${f(chestCenter.x)} ${f(chY + 24)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} C ${f(rShX - 5)} ${f(chY - 20)}, ${f(chR - 2)} ${f(chY + 8)}, ${f(waistCenter.x + 3)} ${f(wY - 2)} L ${f(chestCenter.x)} ${f(chY + 24)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(chY - 4)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 6. 仙境层叠欧根纱礼服 ----------
  if (bodiceId === 'organzaTiered') {
    const bustY = chY - 12;
    const strapX = lerp(lShA.neckAnchor.x, lShA.shOuter.x, 0.44);
    const strapY = lerp(lShA.neckAnchor.y, lShA.shOuter.y, 0.44) - 1.2;
    const bodyD = `M ${f(strapX)} ${f(strapY)}
      Q ${f(chestCenter.x - 14)} ${f(bustY + 1)} ${f(chestCenter.x + 6)} ${f(bustY + 5)}
      Q ${f(chR - 4)} ${f(bustY + 6)} ${f(chR - 1)} ${f(bustY + 11)}
      C ${f(chR + 1)} ${f(chY + 18)}, ${f(wR + 1)} ${f(wY - 8)}, ${f(wR)} ${f(wY + 6)}
      L ${f(wL)} ${f(wY + 6)}
      C ${f(wL - 1)} ${f(wY - 8)}, ${f(chL - 1)} ${f(chY + 12)}, ${f(chL + 2)} ${f(bustY + 4)} Z`;
    const contactShadowSvg = `<path d="M ${f(strapX + 1.5)} ${f(strapY + 1.5)} Q ${f(chestCenter.x - 14)} ${f(bustY)} ${f(chestCenter.x + 6)} ${f(bustY + 3.8)} Q ${f(chR - 4)} ${f(bustY + 4.8)} ${f(chR - 1)} ${f(bustY + 9.5)}" fill="none" stroke="#261A14" stroke-width="2.2" stroke-linecap="round" opacity="0.12"/>`;
    const mainSvg = `
      <g data-block="bodice-organzaTiered">
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(strapX - 1)} ${f(strapY + 2)} C ${f(strapX - 18)} ${f(strapY - 15)}, ${f(strapX - 18)} ${f(strapY + 17)}, ${f(strapX + 3)} ${f(strapY + 8)} C ${f(strapX + 16)} ${f(strapY - 14)}, ${f(strapX + 21)} ${f(strapY + 7)}, ${f(strapX + 5)} ${f(strapY + 9)} Z" fill="${cw.primaryLight}" fill-opacity="0.86" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(chestCenter.x - 10)} ${f(bustY + 10)} L ${f(waistCenter.x - 8)} ${f(wY + 5)}" stroke="${cw.primaryLight}" stroke-width="0.9" opacity="0.65"/>
        <path d="M ${f(chestCenter.x + 10)} ${f(bustY + 10)} L ${f(waistCenter.x + 8)} ${f(wY + 5)}" stroke="${cw.primaryLight}" stroke-width="0.9" opacity="0.65"/>
      </g>
    `;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 7. 康朋街粗花呢阔腿套装（1:1 贴合圆肩 + 精裁袖窿 + 金丝滚边 + 柱面明暗） ----------
  if (bodiceId === 'parisTweed') {
    const hemY = wY + 19;
    const hemL = lerp(wL, hL, 0.54) - 2.5;
    const hemR = lerp(wR, hR, 0.54) + 2.5;
    const lAx = axL(1.8);
    const rAx = axR(1.8);

    const leftPanel = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 1)} ${f(chY + 4)}, ${f(wL - 1)} ${f(wY - 6)}, ${f(wL - 1)} ${f(wY + 2)}
         Q ${f(lerp(wL, hemL, 0.5))} ${f(wY + 11)} ${f(hemL)} ${f(hemY)}
         L ${f(waistCenter.x - 1.5)} ${f(hemY + 1.5)}
         L ${f(chestCenter.x - 1.5)} ${f(neckY + 14)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 1)} ${f(chY + 4)}, ${f(wL - 1)} ${f(wY - 6)}, ${f(wL - 1)} ${f(wY + 2)}
         Q ${f(lerp(wL, hemL, 0.5))} ${f(wY + 11)} ${f(hemL)} ${f(hemY)}
         L ${f(waistCenter.x - 1.5)} ${f(hemY + 1.5)}
         L ${f(chestCenter.x - 1.5)} ${f(neckY + 14)} Z`;

    const rightPanel = isSleeveless
      ? `M ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR + 1)} ${f(chY + 4)}, ${f(wR + 1)} ${f(wY - 6)}, ${f(wR + 1)} ${f(wY + 2)}
         Q ${f(lerp(wR, hemR, 0.5))} ${f(wY + 11)} ${f(hemR)} ${f(hemY)}
         L ${f(waistCenter.x + 1.5)} ${f(hemY + 1.5)}
         L ${f(chestCenter.x + 1.5)} ${f(neckY + 14)} Z`
      : `${rightSleeveNeckToArm(rShA.neckAnchor, 1.8)}
         C ${f(rAx.x + 1)} ${f(chY + 4)}, ${f(wR + 1)} ${f(wY - 6)}, ${f(wR + 1)} ${f(wY + 2)}
         Q ${f(lerp(wR, hemR, 0.5))} ${f(wY + 11)} ${f(hemR)} ${f(hemY)}
         L ${f(waistCenter.x + 1.5)} ${f(hemY + 1.5)}
         L ${f(chestCenter.x + 1.5)} ${f(neckY + 14)} Z`;

    const trimStartL = isSleeveless ? halterCollarBaseL : lShA.neckAnchor;
    const trimStartR = isSleeveless ? halterCollarBaseR : rShA.neckAnchor;

    const mainSvg = `
      <g data-block="bodice-parisTweed">
        <path d="M ${f(hemL + 1)} ${f(hemY + 1)} Q ${f(waistCenter.x)} ${f(hemY + 5)} ${f(hemR - 1)} ${f(hemY + 1)} L ${f(hemR - 2)} ${f(hemY + 6)} Q ${f(waistCenter.x)} ${f(hemY + 10)} ${f(hemL + 2)} ${f(hemY + 6)} Z" fill="#1E1815" opacity="0.16"/>
        <path d="M ${f(neckL + 1)} ${f(neckY + 3)} Q ${f(neckBase.x)} ${f(neckY + 17)} ${f(neckR - 1)} ${f(neckY + 3)} L ${f(waistCenter.x + 10)} ${f(hemY)} L ${f(waistCenter.x - 10)} ${f(hemY)} Z" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95"/>
        ${renderTailoredPath(leftPanel, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        ${renderTailoredPath(rightPanel, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <path d="M ${f(trimStartL.x)} ${f(trimStartL.y)} L ${f(chestCenter.x - 1.5)} ${f(neckY + 14)} L ${f(waistCenter.x - 1.5)} ${f(hemY + 1.5)} L ${f(hemL)} ${f(hemY)}" fill="none" stroke="${cw.secondary}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M ${f(trimStartR.x)} ${f(trimStartR.y)} L ${f(chestCenter.x + 1.5)} ${f(neckY + 14)} L ${f(waistCenter.x + 1.5)} ${f(hemY + 1.5)} L ${f(hemR)} ${f(hemY)}" fill="none" stroke="${cw.secondary}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M ${f(trimStartL.x)} ${f(trimStartL.y)} L ${f(chestCenter.x - 1.5)} ${f(neckY + 14)} L ${f(waistCenter.x - 1.5)} ${f(hemY + 1.5)}" fill="none" stroke="${cw.accent}" stroke-width="0.85" stroke-dasharray="2 2"/>
        <path d="M ${f(trimStartR.x)} ${f(trimStartR.y)} L ${f(chestCenter.x + 1.5)} ${f(neckY + 14)} L ${f(waistCenter.x + 1.5)} ${f(hemY + 1.5)}" fill="none" stroke="${cw.accent}" stroke-width="0.85" stroke-dasharray="2 2"/>
        <rect x="${f(wL + 1)}" y="${f(wY - 1)}" width="14" height="12" rx="1.5" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="0.95"/>
        <rect x="${f(wR - 15)}" y="${f(wY - 1)}" width="14" height="12" rx="1.5" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="0.95"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(neckY + 10)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 8. 蒙田大道 New Look 沙漏 Bar Jacket ----------
  if (bodiceId === 'barNewLook') {
    const peplumY = hY + 6;
    const lAx = axL(1.8);
    const rAx = axR(1.8);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 1)} ${f(chY + 4)}, ${f(wL - 1)} ${f(wY - 8)}, ${f(wL - 1)} ${f(wY + 1)}
         C ${f(hL - 4)} ${f(wY + 16)}, ${f(hL - 8)} ${f(peplumY - 8)}, ${f(hL - 6)} ${f(peplumY)}
         Q ${f(hipCenter.x - 16)} ${f(peplumY + 8)} ${f(hipCenter.x)} ${f(peplumY - 3)}
         Q ${f(hipCenter.x + 16)} ${f(peplumY + 8)} ${f(hR + 6)} ${f(peplumY)}
         C ${f(hR + 8)} ${f(peplumY - 8)}, ${f(hR + 4)} ${f(wY + 16)}, ${f(wR + 1)} ${f(wY + 1)}
         C ${f(wR + 1)} ${f(wY - 8)}, ${f(chR + 1)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 12)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 1)} ${f(chY + 4)}, ${f(wL - 1)} ${f(wY - 8)}, ${f(wL - 1)} ${f(wY + 1)}
         C ${f(hL - 4)} ${f(wY + 16)}, ${f(hL - 8)} ${f(peplumY - 8)}, ${f(hL - 6)} ${f(peplumY)}
         Q ${f(hipCenter.x - 16)} ${f(peplumY + 8)} ${f(hipCenter.x)} ${f(peplumY - 3)}
         Q ${f(hipCenter.x + 16)} ${f(peplumY + 8)} ${f(hR + 6)} ${f(peplumY)}
         C ${f(hR + 8)} ${f(peplumY - 8)}, ${f(hR + 4)} ${f(wY + 16)}, ${f(wR + 1)} ${f(wY + 1)}
         C ${f(wR + 1)} ${f(wY - 8)}, ${f(rAx.x + 1)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.8)}
         L ${f(chestCenter.x)} ${f(chY + 12)} Z`;
    const mainSvg = `
      <g data-block="bodice-barNewLook">
        <path d="M ${f(hL - 5)} ${f(peplumY + 1)} Q ${f(hipCenter.x)} ${f(peplumY + 12)} ${f(hR + 5)} ${f(peplumY + 1)} L ${f(hR + 2)} ${f(peplumY + 7)} Q ${f(hipCenter.x)} ${f(peplumY + 16)} ${f(hL - 2)} ${f(peplumY + 7)} Z" fill="#1E1815" opacity="0.16"/>
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} C ${f(chestCenter.x - 22)} ${f(chY - 12)}, ${f(chestCenter.x - 20)} ${f(chY + 6)}, ${f(chestCenter.x)} ${f(chY + 16)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} C ${f(chestCenter.x + 22)} ${f(chY - 12)}, ${f(chestCenter.x + 20)} ${f(chY + 6)}, ${f(chestCenter.x)} ${f(chY + 16)} Z" fill="${cw.primaryLight}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(chL + 10)} ${f(chY + 2)} Q ${f(wL + 8)} ${f(wY)} ${f(hL + 8)} ${f(peplumY - 2)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.48"/>
        <path d="M ${f(chR - 10)} ${f(chY + 2)} Q ${f(wR - 8)} ${f(wY)} ${f(hR - 8)} ${f(peplumY - 2)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.48"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(chY + 8)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 9. 米兰极简大女主权力西装 ----------
  if (bodiceId === 'milanPowerSuit') {
    const jacketBottomY = hY + 26;
    const lAx = axL(1.5);
    const rAx = axR(1.5);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY + 4)}, ${f(wL - 2)} ${f(wY - 6)}, ${f(wL - 2)} ${f(wY + 2)}
         Q ${f(hL - 4)} ${f(hY - 4)} ${f(hL - 4.5)} ${f(jacketBottomY)}
         L ${f(hipCenter.x - 3)} ${f(jacketBottomY - 4)}
         L ${f(waistCenter.x)} ${f(wY + 4)}
         L ${f(hipCenter.x + 3)} ${f(jacketBottomY - 4)}
         L ${f(hR + 4.5)} ${f(jacketBottomY)}
         Q ${f(hR + 4)} ${f(hY - 4)} ${f(wR + 2)} ${f(wY + 2)}
         C ${f(wR + 2)} ${f(wY - 6)}, ${f(chR + 2)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(waistCenter.x)} ${f(wY - 12)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.5)}
         C ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(wL - 2)} ${f(wY - 6)}, ${f(wL - 2)} ${f(wY + 2)}
         Q ${f(hL - 4)} ${f(hY - 4)} ${f(hL - 4.5)} ${f(jacketBottomY)}
         L ${f(hipCenter.x - 3)} ${f(jacketBottomY - 4)}
         L ${f(waistCenter.x)} ${f(wY + 4)}
         L ${f(hipCenter.x + 3)} ${f(jacketBottomY - 4)}
         L ${f(hR + 4.5)} ${f(jacketBottomY)}
         Q ${f(hR + 4)} ${f(hY - 4)} ${f(wR + 2)} ${f(wY + 2)}
         C ${f(wR + 2)} ${f(wY - 6)}, ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.5)}
         L ${f(waistCenter.x)} ${f(wY - 12)} Z`;
    const mainSvg = `
      <g data-block="bodice-milanPowerSuit">
        <path d="M ${f(hL - 3)} ${f(jacketBottomY + 1)} L ${f(hipCenter.x - 3)} ${f(jacketBottomY - 3)} L ${f(hipCenter.x - 3)} ${f(jacketBottomY + 3)} L ${f(hL - 2)} ${f(jacketBottomY + 6)} Z" fill="#1E1815" opacity="0.16"/>
        <path d="M ${f(hR + 3)} ${f(jacketBottomY + 1)} L ${f(hipCenter.x + 3)} ${f(jacketBottomY - 3)} L ${f(hipCenter.x + 3)} ${f(jacketBottomY + 3)} L ${f(hR + 2)} ${f(jacketBottomY + 6)} Z" fill="#1E1815" opacity="0.16"/>
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} L ${f(lShX + 7)} ${f(chY - 14)} L ${f(chL + 10)} ${f(chY - 4)} L ${f(waistCenter.x)} ${f(wY - 12)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} L ${f(rShX - 7)} ${f(chY - 14)} L ${f(chR - 10)} ${f(chY - 4)} L ${f(waistCenter.x)} ${f(wY - 12)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(hL + 4)} ${f(hY + 2)} L ${f(hipCenter.x - 10)} ${f(hY + 6)}" stroke="${cw.accent}" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M ${f(hR - 4)} ${f(hY + 2)} L ${f(hipCenter.x + 10)} ${f(hY + 6)}" stroke="${cw.accent}" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(wY - 16)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 10. 宋韵织金云肩马面长裙 ----------
  if (bodiceId === 'orientalCloak') {
    const collar = buildStandCollarSuite({
      rig,
      collarFill: sh.shadowFill,
      backCollarFill: cw.primaryDark,
      ink,
      accent: cw.accent,
      sw,
      height: 10,
      notched: false,
    });
    const lAx = axL(1.8);
    const rAx = axR(1.8);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL)} ${f(chY + 2)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 3)}
         Q ${f(waistCenter.x)} ${f(wY + 6.5)} ${f(wR + 1)} ${f(wY + 3)}
         C ${f(wR)} ${f(wY - 10)}, ${f(chR)} ${f(chY + 2)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 1)} ${f(chY + 2)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 3)}
         Q ${f(waistCenter.x)} ${f(wY + 6.5)} ${f(wR + 1)} ${f(wY + 3)}
         C ${f(wR)} ${f(wY - 10)}, ${f(rAx.x + 1)} ${f(chY + 2)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.8)} Z`;

    const mainSvg = `
      <g data-block="bodice-orientalCloak">
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <path d="M ${f(chL + 9)} ${f(chY + 12)} Q ${f(wL + 8)} ${f(wY - 8)} ${f(wL + 7)} ${f(wY + 1)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.75" opacity="0.42"/>
        <path d="M ${f(chR - 9)} ${f(chY + 12)} Q ${f(wR - 8)} ${f(wY - 8)} ${f(wR - 7)} ${f(wY + 1)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.75" opacity="0.42"/>
        ${collar.collarFrontSvg}
        <path d="M ${f(neckBase.x + 1)} ${f(neckY + 5)} C ${f(chestCenter.x + 15)} ${f(chY - 16)}, ${f(chR - 6)} ${f(chY + 2)}, ${f(wR - 6)} ${f(wY + 1)}" fill="none" stroke="${cw.accent}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x + 1)} ${f(neckY + 5)} C ${f(chestCenter.x + 15)} ${f(chY - 16)}, ${f(chR - 6)} ${f(chY + 2)}, ${f(wR - 6)} ${f(wY + 1)}" fill="none" stroke="${ink}" stroke-width="0.65" stroke-linecap="round" opacity="0.65"/>
        <path d="M ${f(wL - 1.5)} ${f(wY - 1)} Q ${f(waistCenter.x)} ${f(wY + 2.5)} ${f(wR + 1.5)} ${f(wY - 1)} L ${f(wR + 2)} ${f(wY + 8.5)} Q ${f(waistCenter.x)} ${f(wY + 12)} ${f(wL - 2)} ${f(wY + 8.5)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(wL - 1)} ${f(wY + 1)} Q ${f(waistCenter.x)} ${f(wY + 4.5)} ${f(wR + 1)} ${f(wY + 1)}" fill="none" stroke="${cw.accent}" stroke-width="1.1" opacity="0.9"/>
        <path d="M ${f(wL - 1.5)} ${f(wY + 7)} Q ${f(waistCenter.x)} ${f(wY + 10.5)} ${f(wR + 1.5)} ${f(wY + 7)}" fill="none" stroke="${cw.accent}" stroke-width="1.1" opacity="0.9"/>
      </g>
    `;

    const colTopY = neckY + 2.5;
    const petalMidY = chY - 16;
    const centerTipY = chY - 3;
    const cloudWingL = isSleeveless ? chL + 1 : lShX - 4;
    const cloudWingR = isSleeveless ? chR - 1 : rShX + 4;
    const cloudPath = `M ${f(lShA.neckAnchor.x)} ${f(colTopY)}
      C ${f(lShA.trapCtrl.x)} ${f(lShA.trapCtrl.y)}, ${f(lShA.deltoidCtrl.x)} ${f(lShA.deltoidCtrl.y)}, ${f(cloudWingL)} ${f(lShY + 13)}
      Q ${f(lShX + 5)} ${f(lShY + 22)} ${f(chestCenter.x - 22)} ${f(petalMidY + 3)}
      Q ${f(chestCenter.x - 13)} ${f(petalMidY - 5)} ${f(chestCenter.x - 9)} ${f(petalMidY + 5)}
      Q ${f(chestCenter.x)} ${f(centerTipY + 4)} ${f(chestCenter.x + 9)} ${f(petalMidY + 5)}
      Q ${f(chestCenter.x + 13)} ${f(petalMidY - 5)} ${f(chestCenter.x + 22)} ${f(petalMidY + 3)}
      Q ${f(rShX - 5)} ${f(rShY + 22)} ${f(cloudWingR)} ${f(rShY + 13)}
      C ${f(rShA.deltoidCtrl.x)} ${f(rShA.deltoidCtrl.y)}, ${f(rShA.trapCtrl.x)} ${f(rShA.trapCtrl.y)}, ${f(rShA.neckAnchor.x)} ${f(colTopY)}
      Q ${f(neckBase.x)} ${f(colTopY + 5)} ${f(lShA.neckAnchor.x)} ${f(colTopY)} Z`;

    const cloudInnerEdge = `M ${f(cloudWingL + 3)} ${f(lShY + 12)}
      Q ${f(lShX + 5)} ${f(lShY + 18)} ${f(chestCenter.x - 21)} ${f(petalMidY)}
      Q ${f(chestCenter.x - 13)} ${f(petalMidY - 7)} ${f(chestCenter.x - 8)} ${f(petalMidY + 2)}
      Q ${f(chestCenter.x)} ${f(centerTipY)} ${f(chestCenter.x + 8)} ${f(petalMidY + 2)}
      Q ${f(chestCenter.x + 13)} ${f(petalMidY - 7)} ${f(chestCenter.x + 21)} ${f(petalMidY)}
      Q ${f(rShX - 5)} ${f(rShY + 18)} ${f(cloudWingR - 3)} ${f(rShY + 12)}`;

    const capeletSvg = `
      <g data-block="capelet-cloudCollar">
        <path d="${cloudPath}" transform="translate(0 2.5)" fill="#1A1715" opacity="0.14"/>
        <path d="${cloudPath}" fill="${cw.lining}" fill-opacity="0.94" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        ${sh.textureOverlayFill ? `<path d="${cloudPath}" fill="${sh.textureOverlayFill}" opacity="0.55"/>` : ''}
        <path d="${cloudPath}" fill="none" stroke="${cw.accent}" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="${cloudInnerEdge}" fill="none" stroke="${cw.accent}" stroke-width="0.8" stroke-linecap="round" opacity="0.85"/>
        <path d="${cloudInnerEdge}" transform="translate(0 4.2)" fill="none" stroke="${cw.accent}" stroke-width="1.05" stroke-dasharray="0.9 3.4" stroke-linecap="round" opacity="0.8"/>
        <path d="M ${f(chestCenter.x - 5.5)} ${f(petalMidY - 1)} Q ${f(chestCenter.x)} ${f(centerTipY - 5)} ${f(chestCenter.x + 5.5)} ${f(petalMidY - 1)}" fill="none" stroke="${cw.accent}" stroke-width="1.0" stroke-linecap="round"/>
        <circle cx="${f(chestCenter.x)}" cy="${f(centerTipY - 4.5)}" r="1.4" fill="${sh.metalFill}"/>
      </g>
    `;
    const contactShadowSvg = `${collar.collarShadowSvg}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg, contactShadowSvg, collarBackSvg: collar.collarBackSvg };
  }

  // ---------- 11. 东方重磅真丝围裹礼服 ----------
  if (bodiceId === 'silkKimono') {
    const lAx = axL(1.5);
    const rAx = axR(1.5);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY + 2)}, ${f(wL - 2)} ${f(wY - 10)}, ${f(wL - 2)} ${f(wY + 10)}
         L ${f(wR + 2)} ${f(wY + 10)}
         C ${f(wR + 2)} ${f(wY - 10)}, ${f(chR + 2)} ${f(chY + 2)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         L ${f(chestCenter.x)} ${f(chY + 21)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.5)}
         C ${f(lAx.x - 2)} ${f(chY + 2)}, ${f(wL - 2)} ${f(wY - 10)}, ${f(wL - 2)} ${f(wY + 10)}
         L ${f(wR + 2)} ${f(wY + 10)}
         C ${f(wR + 2)} ${f(wY - 10)}, ${f(rAx.x + 2)} ${f(chY + 2)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.5)}
         L ${f(chestCenter.x)} ${f(chY + 21)} Z`;
    const mainSvg = `
      <g data-block="bodice-silkKimono">
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, null, '', sh.depthShadeFill)}
        <path d="M ${f(rShA.neckAnchor.x)} ${f(rShA.neckAnchor.y)} L ${f(chestCenter.x - 3)} ${f(chY + 16)} L ${f(chestCenter.x + 2)} ${f(chY + 20)} L ${f(rShA.neckAnchor.x + 5)} ${f(neckY + 5)} Z" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M ${f(lShA.neckAnchor.x)} ${f(lShA.neckAnchor.y)} L ${f(waistCenter.x + 7)} ${f(wY - 7)} L ${f(waistCenter.x + 1)} ${f(wY - 7)} L ${f(lShA.neckAnchor.x - 5)} ${f(neckY + 5)} Z" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M ${f(lShA.neckAnchor.x - 3)} ${f(neckY + 8)} Q ${f(chestCenter.x - 6)} ${f(chY + 14)} ${f(waistCenter.x + 2)} ${f(wY - 10)}" fill="none" stroke="${cw.primaryLight}" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>
        <path d="M ${f(chL + 5)} ${f(chY + 10)} Q ${f(waistCenter.x - 10)} ${f(wY - 16)} ${f(waistCenter.x - 2)} ${f(wY - 10)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.85" opacity="0.38"/>
        <path d="M ${f(wL - 2)} ${f(wY - 9)} Q ${f(waistCenter.x)} ${f(wY - 5)} ${f(wR + 2)} ${f(wY - 9)} L ${f(wR + 3.5)} ${f(wY + 12)} Q ${f(waistCenter.x)} ${f(wY + 16)} ${f(wL - 3.5)} ${f(wY + 12)} Z" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M ${f(wL - 1.5)} ${f(wY - 6)} Q ${f(waistCenter.x)} ${f(wY - 2.5)} ${f(wR + 1.5)} ${f(wY - 6)}" fill="none" stroke="${cw.accent}" stroke-width="1.1" opacity="0.88"/>
        <path d="M ${f(wL - 2.5)} ${f(wY + 9)} Q ${f(waistCenter.x)} ${f(wY + 12.5)} ${f(wR + 2.5)} ${f(wY + 9)}" fill="none" stroke="${cw.accent}" stroke-width="1.1" opacity="0.88"/>
      </g>
    `;
    const contactShadowSvg = `${vNeckContactShadow(chY + 10)}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 12. 海派摩登改良立领旗袍披风 ----------
  if (bodiceId === 'modernCheongsam') {
    const collar = buildStandCollarSuite({
      rig,
      collarFill: sh.shadowFill,
      backCollarFill: cw.primaryDark,
      ink,
      accent: cw.accent,
      sw,
      height: 10,
      notched: false,
    });
    const lAx = axL(2.0);
    const rAx = axR(2.0);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL)} ${f(chY + 4)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 9)}
         L ${f(wR + 1)} ${f(wY + 9)}
         C ${f(wR)} ${f(wY - 10)}, ${f(chR)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 2.0)}
         C ${f(lAx.x)} ${f(chY + 4)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 9)}
         L ${f(wR + 1)} ${f(wY + 9)}
         C ${f(wR)} ${f(wY - 10)}, ${f(rAx.x)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 2.0)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 1)} ${f(wY + 5)}
         C ${f(wL)} ${f(wY - 10)}, ${f(chL)} ${f(chY + 4)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         M ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR)} ${f(chY + 4)}, ${f(wR)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 5)}`
      : `M ${f(wL - 1)} ${f(wY + 5)}
         C ${f(wL)} ${f(wY - 10)}, ${f(lAx.x)} ${f(chY + 4)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 2.0)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 2.0)}
         C ${f(rAx.x)} ${f(chY + 4)}, ${f(wR)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 5)}`;

    const mainSvg = `
      <g data-block="bodice-modernCheongsam">
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        ${collar.collarFrontSvg}
        <path d="M ${f(neckBase.x)} ${f(neckY + 6)} C ${f(neckBase.x + 5.2)} ${f(neckY + 11)}, ${f(neckBase.x + 4.4)} ${f(neckY + 20)}, ${f(neckBase.x)} ${f(neckY + 21)} C ${f(neckBase.x - 4.4)} ${f(neckY + 20)}, ${f(neckBase.x - 5.2)} ${f(neckY + 11)}, ${f(neckBase.x)} ${f(neckY + 6)} Z" fill="${cw.lining}" fill-opacity="0.72" stroke="${cw.accent}" stroke-width="1.25" stroke-linejoin="round"/>
        <path d="M ${f(neckBase.x + 2)} ${f(neckY + 6)} Q ${f(chR - 10)} ${f(chY - 13)} ${f(chR - 2)} ${f(chY + 4)}" fill="none" stroke="${cw.accent}" stroke-width="1.65" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x + 2)} ${f(neckY + 9)} Q ${f(chR - 12)} ${f(chY - 9)} ${f(chR - 4)} ${f(chY + 6)}" fill="none" stroke="${cw.lining}" stroke-width="0.7" stroke-linecap="round" opacity="0.65"/>
        <path d="M ${f(chL + 9)} ${f(chY + 14)} Q ${f(wL + 8)} ${f(wY - 6)} ${f(wL + 7)} ${f(wY + 5)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.75" opacity="0.38"/>
        <path d="M ${f(chR - 9)} ${f(chY + 14)} Q ${f(wR - 8)} ${f(wY - 6)} ${f(wR - 7)} ${f(wY + 5)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.75" opacity="0.38"/>
      </g>
    `;
    const capeletSvg = `
      <g data-block="capelet-silkVeil">
        <path d="M ${f(lShA.neckAnchor.x)} ${f(neckY + 2)}
                 C ${f(lShX - 6)} ${f(lShY + 6)}, ${f(lShX - 11)} ${f(chY - 6)}, ${f(chL - 6)} ${f(chY + 8)}
                 Q ${f(chestCenter.x - 16)} ${f(chY - 2)} ${f(neckBase.x)} ${f(neckY + 6)}
                 Q ${f(chestCenter.x + 16)} ${f(chY - 2)} ${f(chR + 6)} ${f(chY + 8)}
                 C ${f(rShX + 11)} ${f(chY - 6)}, ${f(rShX + 6)} ${f(rShY + 6)}, ${f(rShA.neckAnchor.x)} ${f(neckY + 2)} Z"
              fill="${cw.lining}" fill-opacity="0.34" stroke="${cw.accent}" stroke-width="0.75" stroke-opacity="0.7" stroke-linejoin="round"/>
      </g>
    `;
    const contactShadowSvg = `${collar.collarShadowSvg}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg, contactShadowSvg, collarBackSvg: collar.collarBackSvg };
  }

  // ---------- 13. 新中式竹节立领高定套裙（建筑感斜襟短外套 + 不对称雕塑摆） ----------
  if (bodiceId === 'bambooMandarinSuit') {
    const collar = buildStandCollarSuite({
      rig,
      collarFill: sh.highlightFill,
      backCollarFill: cw.primaryDark,
      ink,
      accent: cw.accent,
      sw,
      height: 9.5,
      notched: true,
    });
    const peplumL = hY - 12;
    const peplumR = hY + 6;
    const lAx = axL(1.4);
    const rAx = axR(1.4);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 1)} ${f(chY + 4)}, ${f(wL - 2)} ${f(wY - 8)}, ${f(wL - 1)} ${f(wY + 2)}
         C ${f(hL - 1)} ${f(wY + 18)}, ${f(hL - 4)} ${f(peplumL - 8)}, ${f(hL - 3)} ${f(peplumL)}
         Q ${f(hipCenter.x - 6)} ${f(peplumL + 4)} ${f(hipCenter.x + 10)} ${f(peplumR - 4)}
         Q ${f(hR - 4)} ${f(peplumR + 5)} ${f(hR + 3)} ${f(peplumR)}
         C ${f(hR + 4)} ${f(peplumR - 14)}, ${f(hR + 1)} ${f(wY + 18)}, ${f(wR + 1)} ${f(wY + 2)}
         C ${f(wR + 2)} ${f(wY - 8)}, ${f(chR + 1)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.4)}
         C ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(wL - 2)} ${f(wY - 8)}, ${f(wL - 1)} ${f(wY + 2)}
         C ${f(hL - 1)} ${f(wY + 18)}, ${f(hL - 4)} ${f(peplumL - 8)}, ${f(hL - 3)} ${f(peplumL)}
         Q ${f(hipCenter.x - 6)} ${f(peplumL + 4)} ${f(hipCenter.x + 10)} ${f(peplumR - 4)}
         Q ${f(hR - 4)} ${f(peplumR + 5)} ${f(hR + 3)} ${f(peplumR)}
         C ${f(hR + 4)} ${f(peplumR - 14)}, ${f(hR + 1)} ${f(wY + 18)}, ${f(wR + 1)} ${f(wY + 2)}
         C ${f(wR + 2)} ${f(wY - 8)}, ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.4)} Z`;

    const mainSvg = `
      <g data-block="bodice-bambooMandarinSuit">
        <!-- 不对称下摆底层柔影 -->
        <path d="M ${f(hL - 2)} ${f(peplumL + 1)} Q ${f(hipCenter.x)} ${f(peplumL + 11)} ${f(hR + 2)} ${f(peplumR + 1)} L ${f(hR)} ${f(peplumR + 6)} Q ${f(hipCenter.x)} ${f(peplumL + 16)} ${f(hL)} ${f(peplumL + 6)} Z"
              fill="#1C1917" opacity="0.14"/>
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        ${collar.collarFrontSvg}
        <!-- 标志性新中式斜弧大襟叠片 + 撞色极细滚边 -->
        <path d="M ${f(neckBase.x)} ${f(neckY + 4)}
                 C ${f(chestCenter.x + 13)} ${f(chY - 12)}, ${f(chR - 12)} ${f(chY + 12)}, ${f(waistCenter.x + 12)} ${f(wY + 2)}
                 Q ${f(hipCenter.x + 15)} ${f(peplumR - 18)} ${f(hipCenter.x + 11)} ${f(peplumR - 3)}"
              fill="none" stroke="${cw.secondary}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x)} ${f(neckY + 4)}
                 C ${f(chestCenter.x + 13)} ${f(chY - 12)}, ${f(chR - 12)} ${f(chY + 12)}, ${f(waistCenter.x + 12)} ${f(wY + 2)}
                 Q ${f(hipCenter.x + 15)} ${f(peplumR - 18)} ${f(hipCenter.x + 11)} ${f(peplumR - 3)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round"/>
        <!-- 立体建筑收腰公主线 -->
        <path d="M ${f(chL + 9)} ${f(chY + 6)} Q ${f(wL + 8)} ${f(wY)} ${f(hL + 8)} ${f(peplumL - 4)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.45"/>
        <path d="M ${f(chR - 9)} ${f(chY + 6)} Q ${f(wR - 8)} ${f(wY)} ${f(hR - 8)} ${f(peplumR - 4)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.45"/>
      </g>
    `;
    const contactShadowSvg = `${collar.collarShadowSvg}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: collar.collarBackSvg };
  }

  // ---------- 14. 敦煌飞天流光披帛礼服（莲瓣抹胸胸衣 + 织金高腰封 + 飘逸半透飞天披帛） ----------
  if (bodiceId === 'dunhuangPiboGown') {
    const bustY = chY - 12;
    const bodyD = `M ${f(chL + 2)} ${f(bustY + 5)}
      Q ${f(chestCenter.x - 16)} ${f(bustY - 7)} ${f(chestCenter.x - 7)} ${f(bustY + 2)}
      Q ${f(chestCenter.x)} ${f(bustY - 8)} ${f(chestCenter.x + 7)} ${f(bustY + 2)}
      Q ${f(chestCenter.x + 16)} ${f(bustY - 7)} ${f(chR - 2)} ${f(bustY + 5)}
      C ${f(chR + 1)} ${f(chY + 16)}, ${f(wR + 1)} ${f(wY - 10)}, ${f(wR)} ${f(wY + 5)}
      L ${f(wL)} ${f(wY + 5)}
      C ${f(wL - 1)} ${f(wY - 10)}, ${f(chL - 1)} ${f(chY + 16)}, ${f(chL + 2)} ${f(bustY + 5)} Z`;

    const contactShadowSvg = `
      <path d="M ${f(chL + 2.5)} ${f(bustY + 4.5)}
               Q ${f(chestCenter.x - 16)} ${f(bustY - 7.5)} ${f(chestCenter.x - 7)} ${f(bustY + 1.5)}
               Q ${f(chestCenter.x)} ${f(bustY - 8.5)} ${f(chestCenter.x + 7)} ${f(bustY + 1.5)}
               Q ${f(chestCenter.x + 16)} ${f(bustY - 7.5)} ${f(chR - 2.5)} ${f(bustY + 4.5)}"
            fill="none" stroke="#241814" stroke-width="2.6" stroke-linecap="round" opacity="0.14"/>
    `;

    const mainSvg = `
      <g data-block="bodice-dunhuangPiboGown">
        ${renderTailoredPath(bodyD, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <!-- 莲瓣抹胸鎏金细边与丝缎折叠光影 -->
        <path d="M ${f(chL + 2)} ${f(bustY + 5)}
                 Q ${f(chestCenter.x - 16)} ${f(bustY - 7)} ${f(chestCenter.x - 7)} ${f(bustY + 2)}
                 Q ${f(chestCenter.x)} ${f(bustY - 8)} ${f(chestCenter.x + 7)} ${f(bustY + 2)}
                 Q ${f(chestCenter.x + 16)} ${f(bustY - 7)} ${f(chR - 2)} ${f(bustY + 5)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M ${f(chL + 5)} ${f(chY + 4)} Q ${f(chestCenter.x)} ${f(chY + 15)} ${f(chR - 5)} ${f(chY + 4)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.15" opacity="0.52"/>
        <!-- 敦煌织金高腰锦带（凸显高腰超模比例） -->
        <path d="M ${f(wL - 1.5)} ${f(wY - 11)} Q ${f(waistCenter.x)} ${f(wY - 7)} ${f(wR + 1.5)} ${f(wY - 11)}
                 L ${f(wR + 1.5)} ${f(wY + 5)} Q ${f(waistCenter.x)} ${f(wY + 9)} ${f(wL - 1.5)} ${f(wY + 5)} Z"
              fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M ${f(wL - 1)} ${f(wY - 8)} Q ${f(waistCenter.x)} ${f(wY - 4)} ${f(wR + 1)} ${f(wY - 8)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.25"/>
        <path d="M ${f(wL - 1)} ${f(wY + 2)} Q ${f(waistCenter.x)} ${f(wY + 6)} ${f(wR + 1)} ${f(wY + 2)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.25"/>
      </g>
    `;

    // 标志性半透明「飞天流光披帛」：轻盈搭于双肘臂弯并随机制 B 微风飘曳长空
    const piboTailL = applyHemWindFfd({ x: anatomy.leftElbow.x - 28, y: anatomy.hipY + 96 }, anatomy.shoulderY, 260, rig.windSway, 32);
    const piboTailR = applyHemWindFfd({ x: anatomy.rightElbow.x + 30, y: anatomy.hipY + 112 }, anatomy.shoulderY, 275, rig.windSway, 34);
    const capeletSvg = `
      <g data-block="capelet-dunhuangPibo">
        <!-- 左翼飘逸半透披帛 -->
        <path d="M ${f(lShX + 2)} ${f(lShY + 12)}
                 C ${f(anatomy.leftElbow.x - 18)} ${f(anatomy.leftElbow.y - 6)}, ${f(anatomy.leftElbow.x - 24)} ${f(anatomy.leftElbow.y + 36)}, ${f(piboTailL.x)} ${f(piboTailL.y)}
                 Q ${f(piboTailL.x + 8)} ${f(piboTailL.y + 6)} ${f(piboTailL.x + 13)} ${f(piboTailL.y - 8)}
                 C ${f(anatomy.leftElbow.x - 8)} ${f(anatomy.leftElbow.y + 30)}, ${f(anatomy.leftElbow.x - 4)} ${f(anatomy.leftElbow.y - 2)}, ${f(chL + 3)} ${f(bustY + 14)} Z"
              fill="${cw.primaryLight}" fill-opacity="0.48" stroke="${cw.accent}" stroke-width="0.9" stroke-linejoin="round"/>
        <!-- 右翼飘逸半透披帛 -->
        <path d="M ${f(rShX - 2)} ${f(rShY + 12)}
                 C ${f(anatomy.rightElbow.x + 18)} ${f(anatomy.rightElbow.y - 6)}, ${f(anatomy.rightElbow.x + 24)} ${f(anatomy.rightElbow.y + 38)}, ${f(piboTailR.x)} ${f(piboTailR.y)}
                 Q ${f(piboTailR.x - 8)} ${f(piboTailR.y + 6)} ${f(piboTailR.x - 13)} ${f(piboTailR.y - 8)}
                 C ${f(anatomy.rightElbow.x + 8)} ${f(anatomy.rightElbow.y + 32)}, ${f(anatomy.rightElbow.x + 4)} ${f(anatomy.rightElbow.y - 2)}, ${f(chR - 3)} ${f(bustY + 14)} Z"
              fill="${cw.primaryLight}" fill-opacity="0.48" stroke="${cw.accent}" stroke-width="0.9" stroke-linejoin="round"/>
      </g>
    `;
    return { mainSvg, capeletSvg, contactShadowSvg, collarBackSvg: '' };
  }

  // ---------- 15. 香云纱解构交领风衣（建筑感廓形交领 + 双滚边斜叠 + 无腰际横切） ----------
  if (bodiceId === 'xiangyunshaCoat') {
    const mock = buildMockNeckBackAndShadow(cw.lining, 7.2);
    const lAx = axL(1.2);
    const rAx = axR(1.2);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 2)} ${f(chY + 4)}, ${f(wL - 3)} ${f(wY - 7)}, ${f(wL - 3)} ${f(wY + 9)}
         L ${f(wR + 3)} ${f(wY + 9)}
         C ${f(wR + 3)} ${f(wY - 7)}, ${f(chR + 2)} ${f(chY + 4)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.2)}
         C ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(wL - 3)} ${f(wY - 7)}, ${f(wL - 3)} ${f(wY + 9)}
         L ${f(wR + 3)} ${f(wY + 9)}
         C ${f(wR + 3)} ${f(wY - 7)}, ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.2)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 3)} ${f(wY + 6)}
         C ${f(wL - 3)} ${f(wY - 7)}, ${f(chL - 2)} ${f(chY + 4)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         M ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 7)}, ${f(wR + 3)} ${f(wY + 6)}`
      : `M ${f(wL - 3)} ${f(wY + 6)}
         C ${f(wL - 3)} ${f(wY - 7)}, ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 1.2)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 1.2)}
         C ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 7)}, ${f(wR + 3)} ${f(wY + 6)}`;

    const lapelStartL = isSleeveless ? halterCollarBaseL : lShA.neckAnchor;
    const lapelStartR = isSleeveless ? halterCollarBaseR : rShA.neckAnchor;
    const lapelOuterL = isSleeveless ? halterCollarBaseL.x - 2.5 : lapelStartL.x - 4.5;
    const lapelOuterR = isSleeveless ? halterCollarBaseR.x + 2.5 : lapelStartR.x + 4.5;

    const mainSvg = `
      <g data-block="bodice-xiangyunshaCoat">
        ${mock.front}
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        <!-- 建筑感右衽大交领与双道极细嵌条滚边 -->
        <path d="M ${f(lapelStartR.x)} ${f(lapelStartR.y + 0.5)} L ${f(chestCenter.x - 10)} ${f(chY + 16)} L ${f(chestCenter.x - 3)} ${f(chY + 20)} L ${f(lapelOuterR)} ${f(neckY + 4)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M ${f(lapelStartL.x)} ${f(lapelStartL.y + 0.5)} L ${f(waistCenter.x + 11)} ${f(wY + 5)} L ${f(waistCenter.x + 3)} ${f(wY + 5)} L ${f(lapelOuterL)} ${f(neckY + 5)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M ${f(lapelStartL.x)} ${f(lapelStartL.y + 1.0)} Q ${f(chestCenter.x - 2)} ${f(chY + 12)} ${f(waistCenter.x + 11)} ${f(wY + 5)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.85" opacity="0.88"/>
        <path d="M ${f(lapelStartR.x)} ${f(lapelStartR.y + 1.0)} L ${f(chestCenter.x - 10)} ${f(chY + 16)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.8" opacity="0.78"/>
        <!-- 纵向省道塑形，强调香云纱干爽骨感垂坠 -->
        <path d="M ${f(chL + 9)} ${f(chY + 10)} Q ${f(wL + 8)} ${f(wY - 6)} ${f(wL + 8)} ${f(wY + 6)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.4"/>
        <path d="M ${f(chR - 9)} ${f(chY + 10)} Q ${f(wR - 8)} ${f(wY - 6)} ${f(wR - 8)} ${f(wY + 6)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.8" opacity="0.4"/>
      </g>
    `;
    const contactShadowSvg = `${mock.shadow}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: mock.back };
  }

  // ---------- 16. 宋瓷青釉琵琶襟雕塑礼服（无缝削肩月牙露肩 / 有袖1:1肩袖咬合 + 立体3D立领 + 琵琶斜弧嵌条） ----------
  if (bodiceId === 'celadonPipaGown') {
    const collar = buildStandCollarSuite({
      rig,
      collarFill: sh.highlightFill,
      backCollarFill: cw.primaryDark,
      ink,
      accent: cw.accent,
      sw,
      height: 9.5,
      notched: true,
    });
    const lAx = axL(2.2);
    const rAx = axR(2.2);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL)} ${f(chY + 5)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 9)}
         L ${f(wR + 1)} ${f(wY + 9)}
         C ${f(wR)} ${f(wY - 10)}, ${f(chR)} ${f(chY + 5)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 2.2)}
         C ${f(lAx.x)} ${f(chY + 5)}, ${f(wL)} ${f(wY - 10)}, ${f(wL - 1)} ${f(wY + 9)}
         L ${f(wR + 1)} ${f(wY + 9)}
         C ${f(wR)} ${f(wY - 10)}, ${f(rAx.x)} ${f(chY + 5)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 2.2)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 1)} ${f(wY + 5)}
         C ${f(wL)} ${f(wY - 10)}, ${f(chL)} ${f(chY + 5)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         M ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR)} ${f(chY + 5)}, ${f(wR)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 5)}`
      : `M ${f(wL - 1)} ${f(wY + 5)}
         C ${f(wL)} ${f(wY - 10)}, ${f(lAx.x)} ${f(chY + 5)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 2.2)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 2.2)}
         C ${f(rAx.x)} ${f(chY + 5)}, ${f(wR)} ${f(wY - 10)}, ${f(wR + 1)} ${f(wY + 5)}`;

    // 削肩无袖款专属：沿内弧袖窿压一圈精致宋瓷釉色细滚边，强化高定贴体包边感
    const armholePipingSvg = isSleeveless
      ? `
        <path d="M ${f(halterCollarBaseL.x + 1.2)} ${f(halterCollarBaseL.y + 0.5)} C ${f(halterCtrlL1.x + 1.4)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x + 1.4)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x + 1.2)} ${f(halterAxL.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.35" stroke-linecap="round" opacity="0.82"/>
        <path d="M ${f(halterCollarBaseR.x - 1.2)} ${f(halterCollarBaseR.y + 0.5)} C ${f(halterCtrlR1.x - 1.4)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x - 1.4)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x - 1.2)} ${f(halterAxR.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.35" stroke-linecap="round" opacity="0.82"/>
      `
      : '';

    const mainSvg = `
      <g data-block="bodice-celadonPipaGown">
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        ${armholePipingSvg}
        ${collar.collarFrontSvg}
        <!-- S 形流体琵琶斜襟滚边（从颈心轻盈滑向右腰肋，向下自然延续为裙侧高衩折缝） -->
        <path d="M ${f(neckBase.x)} ${f(neckY + 5)}
                 C ${f(chestCenter.x + 16)} ${f(chY - 11)}, ${f(chR - 9)} ${f(chY + 14)}, ${f(waistCenter.x + 12)} ${f(wY + 6)}"
              fill="none" stroke="${cw.secondary}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x)} ${f(neckY + 5)}
                 C ${f(chestCenter.x + 16)} ${f(chY - 11)}, ${f(chR - 9)} ${f(chY + 14)}, ${f(waistCenter.x + 12)} ${f(wY + 6)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.72" stroke-linecap="round" opacity="0.86"/>
        <!-- 雕塑公主线立体胸腰收省 -->
        <path d="M ${f(chL + 10)} ${f(chY + 10)} Q ${f(wL + 8)} ${f(wY - 6)} ${f(wL + 7)} ${f(wY + 6)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.78" opacity="0.42"/>
        <path d="M ${f(chR - 10)} ${f(chY + 10)} Q ${f(wR - 8)} ${f(wY - 6)} ${f(wR - 7)} ${f(wY + 6)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.78" opacity="0.42"/>
      </g>
    `;
    const contactShadowSvg = `${collar.collarShadowSvg}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: collar.collarBackSvg };
  }

  // ---------- 17. 新中式双襟立领长比甲烟管裤套（pipedMandarinVest：摩登长比甲无缝下延 + 高腰烟管裤） ----------
  if (bodiceId === 'pipedMandarinVest') {
    const collar = buildStandCollarSuite({
      rig,
      collarFill: cw.secondary,
      backCollarFill: cw.primaryDark,
      ink,
      accent: cw.accent,
      sw,
      height: 9.5,
      notched: true,
    });
    const lAx = axL(1.8);
    const rAx = axR(1.8);
    const bodyD = isSleeveless
      ? `M ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(chL - 1)} ${f(chY + 6)}, ${f(wL - 1)} ${f(wY - 6)}, ${f(wL - 1)} ${f(wY + 10)}
         L ${f(wR + 1)} ${f(wY + 10)}
         C ${f(wR + 1)} ${f(wY - 6)}, ${f(chR + 1)} ${f(chY + 6)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)} Z`
      : `${leftSleeveShoulderToArm(lShA.neckAnchor, 1.8)}
         C ${f(lAx.x - 1)} ${f(chY + 6)}, ${f(wL - 1)} ${f(wY - 6)}, ${f(wL - 1)} ${f(wY + 10)}
         L ${f(wR + 1)} ${f(wY + 10)}
         C ${f(wR + 1)} ${f(wY - 6)}, ${f(rAx.x + 1)} ${f(chY + 6)}, ${f(rAx.x)} ${f(rAx.y)}
         ${rightSleeveArmToNeck(rShA.neckAnchor, 1.8)} Z`;
    const bodyOpenStroke = isSleeveless
      ? `M ${f(wL - 1)} ${f(wY + 6)}
         C ${f(wL - 1)} ${f(wY - 6)}, ${f(chL - 1)} ${f(chY + 6)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
         C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCollarBaseL.x)} ${f(halterCollarBaseL.y)}
         M ${f(halterCollarBaseR.x)} ${f(halterCollarBaseR.y)}
         C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
         C ${f(chR + 1)} ${f(chY + 6)}, ${f(wR + 1)} ${f(wY - 6)}, ${f(wR + 1)} ${f(wY + 6)}`
      : `M ${f(wL - 1)} ${f(wY + 6)}
         C ${f(wL - 1)} ${f(wY - 6)}, ${f(lAx.x - 1)} ${f(chY + 6)}, ${f(lAx.x)} ${f(lAx.y)}
         ${leftSleeveArmToNeck(lShA.neckAnchor, 1.8)}
         ${rightSleeveNeckToArm(rShA.neckAnchor, 1.8)}
         C ${f(rAx.x + 1)} ${f(chY + 6)}, ${f(wR + 1)} ${f(wY - 6)}, ${f(wR + 1)} ${f(wY + 6)}`;

    const vestPipingSvg = isSleeveless
      ? `
        <path d="M ${f(halterCollarBaseL.x + 1.2)} ${f(halterCollarBaseL.y + 0.5)} C ${f(halterCtrlL1.x + 1.4)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x + 1.4)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x + 1.2)} ${f(halterAxL.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
        <path d="M ${f(halterCollarBaseR.x - 1.2)} ${f(halterCollarBaseR.y + 0.5)} C ${f(halterCtrlR1.x - 1.4)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x - 1.4)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x - 1.2)} ${f(halterAxR.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
      `
      : '';

    const mainSvg = `
      <g data-block="bodice-pipedMandarinVest">
        ${renderSeamlessTailoredPath(bodyD, bodyOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
        ${vestPipingSvg}
        ${collar.collarFrontSvg}
        <!-- 偏右现代双镶条直大襟（无缝下延接续下方比甲下摆） -->
        <path d="M ${f(neckBase.x)} ${f(neckY + 5)} L ${f(chestCenter.x + 12)} ${f(chY + 2)} L ${f(waistCenter.x + 12)} ${f(wY + 9)}"
              fill="none" stroke="${cw.secondary}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M ${f(neckBase.x)} ${f(neckY + 5)} L ${f(chestCenter.x + 12)} ${f(chY + 2)} L ${f(waistCenter.x + 12)} ${f(wY + 9)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" opacity="0.86"/>
        <path d="M ${f(neckBase.x - 2)} ${f(neckY + 8)} L ${f(chestCenter.x + 9)} ${f(chY + 4)} L ${f(waistCenter.x + 9)} ${f(wY + 9)}"
              fill="none" stroke="${cw.primaryDark}" stroke-width="0.65" opacity="0.45"/>
        <!-- 左偏单道精裁收省线 -->
        <path d="M ${f(chL + 9)} ${f(chY + 8)} Q ${f(wL + 8)} ${f(wY - 5)} ${f(wL + 7)} ${f(wY + 7)}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.78" opacity="0.4"/>
      </g>
    `;
    const contactShadowSvg = `${collar.collarShadowSvg}${isSleeveless ? halterSkinShadowSvg : ''}`;
    return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: collar.collarBackSvg };
  }

  // ---------- 18. 江南水墨长褙子阔腿套（一体贯通宋式对襟长褙子 + 塞入式真丝立领内搭，零腰部断切！） ----------
  const mock = buildMockNeckBackAndShadow(cw.lining, 7.2);
  const lAx = axL(1.2);
  const rAx = axR(1.2);
  const leftNeckTop = isSleeveless ? halterCollarBaseL : lShA.neckAnchor;
  const rightNeckTop = isSleeveless ? halterCollarBaseR : rShA.neckAnchor;

  const leftRobeD = isSleeveless
    ? `M ${f(leftNeckTop.x)} ${f(leftNeckTop.y)}
       C ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
       C ${f(chL - 2)} ${f(chY + 4)}, ${f(wL - 3)} ${f(wY - 6)}, ${f(wL - 3)} ${f(wY + 14)}
       L ${f(waistCenter.x - 7)} ${f(wY + 14)}
       L ${f(chestCenter.x - 7)} ${f(chY)}
       L ${f(leftNeckTop.x)} ${f(leftNeckTop.y)} Z`
    : `${leftSleeveShoulderToArm(leftNeckTop, 1.2)}
       C ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(wL - 3)} ${f(wY - 6)}, ${f(wL - 3)} ${f(wY + 14)}
       L ${f(waistCenter.x - 7)} ${f(wY + 14)}
       L ${f(chestCenter.x - 7)} ${f(chY)}
       L ${f(leftNeckTop.x)} ${f(leftNeckTop.y)} Z`;
  const leftRobeOpenStroke = isSleeveless
    ? `M ${f(wL - 3)} ${f(wY + 10)}
       C ${f(wL - 3)} ${f(wY - 6)}, ${f(chL - 2)} ${f(chY + 4)}, ${f(halterAxL.x)} ${f(halterAxL.y)}
       C ${f(halterCtrlL2.x)} ${f(halterCtrlL2.y)}, ${f(halterCtrlL1.x)} ${f(halterCtrlL1.y)}, ${f(leftNeckTop.x)} ${f(leftNeckTop.y)}
       L ${f(chestCenter.x - 7)} ${f(chY)}
       L ${f(waistCenter.x - 7)} ${f(wY + 12)}`
    : `M ${f(wL - 3)} ${f(wY + 10)}
       C ${f(wL - 3)} ${f(wY - 6)}, ${f(lAx.x - 2)} ${f(chY + 4)}, ${f(lAx.x)} ${f(lAx.y)}
       ${leftSleeveArmToNeck(leftNeckTop, 1.2)}
       L ${f(chestCenter.x - 7)} ${f(chY)}
       L ${f(waistCenter.x - 7)} ${f(wY + 12)}`;

  const rightRobeD = isSleeveless
    ? `M ${f(rightNeckTop.x)} ${f(rightNeckTop.y)}
       C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
       C ${f(chR + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 6)}, ${f(wR + 3)} ${f(wY + 14)}
       L ${f(waistCenter.x + 7)} ${f(wY + 14)}
       L ${f(chestCenter.x + 7)} ${f(chY)}
       L ${f(rightNeckTop.x)} ${f(rightNeckTop.y)} Z`
    : `${rightSleeveNeckToArm(rightNeckTop, 1.2)}
       C ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 6)}, ${f(wR + 3)} ${f(wY + 14)}
       L ${f(waistCenter.x + 7)} ${f(wY + 14)}
       L ${f(chestCenter.x + 7)} ${f(chY)}
       L ${f(rightNeckTop.x)} ${f(rightNeckTop.y)} Z`;
  const rightRobeOpenStroke = isSleeveless
    ? `M ${f(waistCenter.x + 7)} ${f(wY + 12)}
       L ${f(chestCenter.x + 7)} ${f(chY)}
       L ${f(rightNeckTop.x)} ${f(rightNeckTop.y)}
       C ${f(halterCtrlR1.x)} ${f(halterCtrlR1.y)}, ${f(halterCtrlR2.x)} ${f(halterCtrlR2.y)}, ${f(halterAxR.x)} ${f(halterAxR.y)}
       C ${f(chR + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 6)}, ${f(wR + 3)} ${f(wY + 10)}`
    : `M ${f(waistCenter.x + 7)} ${f(wY + 12)}
       L ${f(chestCenter.x + 7)} ${f(chY)}
       ${rightSleeveNeckToArm(rightNeckTop, 1.2).replace(/^M [^C]+/, '')}
       C ${f(rAx.x + 2)} ${f(chY + 4)}, ${f(wR + 3)} ${f(wY - 6)}, ${f(wR + 3)} ${f(wY + 10)}`;

  const innerTopFillD = `M ${f(neckBase.x - (anatomy.neckHalfW + 0.5))} ${f(anatomy.neckBaseY - 7.2)}
    Q ${f(neckBase.x)} ${f(anatomy.neckBaseY - 4.4)} ${f(neckBase.x + (anatomy.neckHalfW + 0.5))} ${f(anatomy.neckBaseY - 7.2)}
    L ${f(neckBase.x + (anatomy.neckHalfW + 1.9))} ${f(neckY + 3)}
    L ${f(waistCenter.x + 9)} ${f(wY + 1.5)}
    Q ${f(waistCenter.x)} ${f(wY + 3.4)} ${f(waistCenter.x - 9)} ${f(wY + 1.5)}
    L ${f(neckBase.x - (anatomy.neckHalfW + 1.9))} ${f(neckY + 3)} Z`;

  const mainSvg = `
    <g data-block="bodice-inkRobeEnsemble">
      <!-- 宣纸/月白真丝立领内搭（精准止于高腰阔腿裤裤头上沿，干净塞入裤腰不外翻） -->
      <path d="${innerTopFillD}" fill="${cw.lining}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
      <!-- 宋制直领对襟长褙子左右衣片（开放底边无缝接入下摆衣片，绝无腰间横切黑线！） -->
      ${renderSeamlessTailoredPath(leftRobeD, leftRobeOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
      ${renderSeamlessTailoredPath(rightRobeD, rightRobeOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill, '', sh.depthShadeFill)}
      <!-- 宽幅对比色真丝直领贴边（从颈侧连续垂落至下摆） -->
      <path d="M ${f(leftNeckTop.x)} ${f(leftNeckTop.y + 1)} L ${f(chestCenter.x - 7)} ${f(chY)} L ${f(waistCenter.x - 7)} ${f(wY + 13)}"
            fill="none" stroke="${cw.secondary}" stroke-width="3.0" stroke-linecap="round"/>
      <path d="M ${f(rightNeckTop.x)} ${f(rightNeckTop.y + 1)} L ${f(chestCenter.x + 7)} ${f(chY)} L ${f(waistCenter.x + 7)} ${f(wY + 13)}"
            fill="none" stroke="${cw.secondary}" stroke-width="3.0" stroke-linecap="round"/>
      <path d="M ${f(leftNeckTop.x)} ${f(leftNeckTop.y + 1)} L ${f(chestCenter.x - 7)} ${f(chY)} L ${f(waistCenter.x - 7)} ${f(wY + 13)}"
            fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" opacity="0.82"/>
      <path d="M ${f(rightNeckTop.x)} ${f(rightNeckTop.y + 1)} L ${f(chestCenter.x + 7)} ${f(chY)} L ${f(waistCenter.x + 7)} ${f(wY + 13)}"
            fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" opacity="0.82"/>
    </g>
  `;
  const contactShadowSvg = `${mock.shadow}${isSleeveless ? halterSkinShadowSvg : ''}`;
  return { mainSvg, capeletSvg: '', contactShadowSvg, collarBackSvg: mock.back };
}

/**
 * ============================================================================
 * 机制 A · 积木 3 + 机制 B 柔体微风 FFD：12 套高定下摆与裤装积木（renderHemBlock）
 * ============================================================================
 * 全部改用柔美流畅的贝塞尔垂坠曲线 + 明暗交替褶皱立体光影，彻底淘汰僵硬直线梯形！
 */
export function renderHemBlock(
  hemId: HemBlockId,
  rig: SolvedTryOnRig,
  cw: GarmentColorway,
  sh: FabricShaderRefs
): { backSvg: string; frontSvg: string } {
  const { anatomy, waistCenter, hipCenter, windSway, strideSpread } = rig;
  const ink = cw.ink;
  const sw = 1.15;

  const wL = waistCenter.x - anatomy.waistHalfW - 1.2;
  const wR = waistCenter.x + anatomy.waistHalfW + 1.2;
  const wY = anatomy.waistY + 2;

  const hL = hipCenter.x - anatomy.hipHalfW - 2;
  const hR = hipCenter.x + anatomy.hipHalfW + 2;
  const hY = anatomy.hipY;

  const legSpanL = Math.min(anatomy.leftKnee.x, anatomy.leftAnkle.x) - 18;
  const legSpanR = Math.max(anatomy.rightKnee.x, anatomy.rightAnkle.x) + 18;
  const flare = strideSpread * 18;

  // ---------- 1. 法式高腰垂坠阔腿西裤 / 米兰微喇长裤（一体化腰→胯→裤管无缝高定剪裁，零方凸零三角裆框） ----------
  if (hemId === 'tweedWideTrousers' || hemId === 'powerFlareTrousers') {
    const isFlare = hemId === 'powerFlareTrousers';
    const pantFill = isFlare ? sh.primaryFill : sh.shadowFill;
    const frontSvg = `
      <g data-block="hem-${hemId}">
        ${renderTailoredTrousersSvg({
          rig,
          cw,
          pantFill,
          ink,
          sw,
          style: isFlare ? 'flare' : 'wide',
          showWaistband: true,
        })}
      </g>
    `;
    return { backSvg: '', frontSvg };
  }

  // ---------- 2. 伦敦风衣柔美波浪敞摆（贴合胯弧过渡 + 迈步前腿顶起衣片非对称垂坠） ----------
  if (hemId === 'trenchOpenHem') {
    const hemY = 520;
    const frontIsRight = rig.frontLegSide === 'right';
    // 行进迈步时，前伸膝盖会轻盈顶起同侧衣片并略微扬高下摆边缘，形成鲜活的高定时装动态
    const leftLift = !frontIsRight ? strideSpread * 7 : 0;
    const rightLift = frontIsRight ? strideSpread * 7 : 0;
    const leftPush = !frontIsRight ? strideSpread * 6 : 0;
    const rightPush = frontIsRight ? strideSpread * 6 : 0;

    const bl = applyHemWindFfd(
      { x: Math.min(hL - 22, legSpanL - 6) - flare * 0.45 - leftPush, y: hemY - leftLift },
      wY,
      245,
      windSway,
      26
    );
    const br = applyHemWindFfd(
      { x: Math.max(hR + 22, legSpanR + 6) + flare * 0.45 + rightPush, y: hemY - rightLift },
      wY,
      245,
      windSway,
      26
    );
    const slitL = applyHemWindFfd(
      { x: hipCenter.x - 10 - flare * 0.45, y: hemY + 7 - leftLift * 0.6 },
      wY,
      245,
      windSway,
      22
    );
    const slitR = applyHemWindFfd(
      { x: hipCenter.x + 11 + flare * 0.45, y: hemY + 7 - rightLift * 0.6 },
      wY,
      245,
      windSway,
      22
    );

    const backSvg = `
      <g data-block="hem-trenchBack">
        <path d="M ${f(wL)} ${f(wY)} L ${f(wR)} ${f(wY)}
                 C ${f(hR + 5)} ${f(hY + 12)}, ${f(br.x - 4)} ${f(hemY - 76)}, ${f(br.x - 6)} ${f(br.y - 3)}
                 Q ${f(hipCenter.x + windSway * 14)} ${f(hemY + 7)} ${f(bl.x + 6)} ${f(bl.y - 3)}
                 C ${f(bl.x + 4)} ${f(hemY - 76)}, ${f(hL - 5)} ${f(hY + 12)}, ${f(wL)} ${f(wY)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- 内衬经典格纹暗线 + 中缝深影 -->
        <path d="M ${f(hipCenter.x - 9)} ${f(hY + 20)} Q ${f(hipCenter.x - 10 + windSway * 10)} ${f(hemY - 60)} ${f(hipCenter.x - 11 + windSway * 14)} ${f(hemY - 2)}" fill="none" stroke="${cw.accent}" stroke-width="0.85" opacity="0.32"/>
        <path d="M ${f(hipCenter.x + 9)} ${f(hY + 20)} Q ${f(hipCenter.x + 10 + windSway * 10)} ${f(hemY - 60)} ${f(hipCenter.x + 11 + windSway * 14)} ${f(hemY - 2)}" fill="none" stroke="${cw.accent}" stroke-width="0.85" opacity="0.32"/>
        <path d="M ${f(slitL.x)} ${f(hY + 16)} L ${f(slitR.x)} ${f(hY + 16)} L ${f(slitR.x - 2)} ${f(hemY + 4)} L ${f(slitL.x + 2)} ${f(hemY + 4)} Z" fill="${cw.secondary}" opacity="0.09"/>
      </g>
    `;
    // 贴合胯部曲线（wY -> hY 自然外凸贴身）再舒缓垂坠展开，彻底告别生硬直尺斜边
    const leftPanelD = `M ${f(wL - 1)} ${f(wY)} L ${f(waistCenter.x + 3)} ${f(wY)}
      C ${f(hipCenter.x + 1)} ${f(hY + 34)}, ${f(slitL.x + 6)} ${f(hemY - 72)}, ${f(slitL.x)} ${f(slitL.y)}
      Q ${f(lerp(bl.x, slitL.x, 0.52))} ${f(bl.y + 10)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x + 5)} ${f(hemY - 82)}, ${f(hL - 4)} ${f(hY + 10)}, ${f(wL - 1)} ${f(wY)} Z`;
    const rightPanelD = `M ${f(waistCenter.x - 3)} ${f(wY)} L ${f(wR + 1)} ${f(wY)}
      C ${f(hR + 4)} ${f(hY + 10)}, ${f(br.x - 5)} ${f(hemY - 82)}, ${f(br.x)} ${f(br.y)}
      Q ${f(lerp(br.x, slitR.x, 0.52))} ${f(br.y + 10)} ${f(slitR.x)} ${f(slitR.y)}
      C ${f(slitR.x - 6)} ${f(hemY - 72)}, ${f(hipCenter.x + 1)} ${f(hY + 34)}, ${f(waistCenter.x - 3)} ${f(wY)} Z`;

    const frontSvg = `
      <g data-block="hem-trenchFront">
        ${renderTailoredPath(leftPanelD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        ${renderTailoredPath(rightPanelD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <!-- 柔和垂褶明暗立体面（兼顾受光褶峰与阴影褶谷） -->
        <path d="M ${f(wL + 8)} ${f(wY + 14)} Q ${f(bl.x + 17)} ${f(hemY - 94)} ${f(bl.x + 12)} ${f(bl.y + 3)} L ${f(bl.x + 23)} ${f(bl.y + 4)} Q ${f(bl.x + 25)} ${f(hemY - 94)} ${f(wL + 13)} ${f(wY + 14)} Z"
              fill="${cw.primaryDark}" opacity="0.17"/>
        <path d="M ${f(wR - 8)} ${f(wY + 14)} Q ${f(br.x - 17)} ${f(hemY - 94)} ${f(br.x - 12)} ${f(br.y + 3)} L ${f(br.x - 23)} ${f(br.y + 4)} Q ${f(br.x - 25)} ${f(hemY - 94)} ${f(wR - 13)} ${f(wY + 14)} Z"
              fill="${cw.primaryDark}" opacity="0.17"/>
        <path d="M ${f(waistCenter.x - 12)} ${f(hY + 14)} Q ${f(lerp(bl.x, slitL.x, 0.62))} ${f(hemY - 68)} ${f(lerp(bl.x, slitL.x, 0.64))} ${f(bl.y + 3)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.35" stroke-linecap="round" opacity="0.34"/>
        <path d="M ${f(waistCenter.x + 12)} ${f(hY + 14)} Q ${f(lerp(br.x, slitR.x, 0.62))} ${f(hemY - 68)} ${f(lerp(br.x, slitR.x, 0.64))} ${f(br.y + 3)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.35" stroke-linecap="round" opacity="0.34"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 3. 米兰双面羊绒垂坠大衣摆 / 巴黎千鸟格长摆（贴胯柔弧 + 迈步不对称扬起） ----------
  if (hemId === 'cashmereColumnHem' || hemId === 'houndstoothPencilHem') {
    const hemY = hemId === 'cashmereColumnHem' ? 548 : 532;
    const spread = hemId === 'cashmereColumnHem' ? 18 : 13;
    const frontIsRight = rig.frontLegSide === 'right';
    const leftLift = !frontIsRight ? strideSpread * 5.5 : 0;
    const rightLift = frontIsRight ? strideSpread * 5.5 : 0;

    const bl = applyHemWindFfd(
      { x: Math.min(hL - spread, legSpanL - 4) - flare * 0.4, y: hemY - leftLift },
      wY,
      270,
      windSway,
      24
    );
    const br = applyHemWindFfd(
      { x: Math.max(hR + spread, legSpanR + 4) + flare * 0.4, y: hemY - rightLift },
      wY,
      270,
      windSway,
      24
    );
    const openL = applyHemWindFfd(
      { x: hipCenter.x - 7 - flare * 0.35, y: hemY + 5 - leftLift * 0.5 },
      wY,
      270,
      windSway,
      20
    );
    const openR = applyHemWindFfd(
      { x: hipCenter.x + 9 + flare * 0.35, y: hemY + 5 - rightLift * 0.5 },
      wY,
      270,
      windSway,
      20
    );

    const backSvg = `
      <g data-block="hem-${hemId}-back">
        <path d="M ${f(wL)} ${f(wY)} L ${f(wR)} ${f(wY)} C ${f(hR + 4)} ${f(hY + 12)}, ${f(br.x - 4)} ${f(hemY - 76)}, ${f(br.x - 6)} ${f(br.y - 6)} Q ${f(hipCenter.x)} ${f(hemY + 2)} ${f(bl.x + 6)} ${f(bl.y - 6)} C ${f(bl.x + 4)} ${f(hemY - 76)}, ${f(hL - 4)} ${f(hY + 12)}, ${f(wL)} ${f(wY)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
    const leftD = `M ${f(wL - 1)} ${f(wY)} L ${f(waistCenter.x + 4)} ${f(wY)} Q ${f(hipCenter.x + 2)} ${f(hY + 46)} ${f(openL.x)} ${f(openL.y)}
      Q ${f((bl.x + openL.x) * 0.5)} ${f(bl.y + 7)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x + 4)} ${f(hemY - 82)}, ${f(hL - 4)} ${f(hY + 10)}, ${f(wL - 1)} ${f(wY)} Z`;
    const leftOpenStroke = `M ${f(waistCenter.x + 4)} ${f(wY + 6)} Q ${f(hipCenter.x + 2)} ${f(hY + 46)} ${f(openL.x)} ${f(openL.y)}
      Q ${f((bl.x + openL.x) * 0.5)} ${f(bl.y + 7)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x + 4)} ${f(hemY - 82)}, ${f(hL - 4)} ${f(hY + 10)}, ${f(wL - 1)} ${f(wY)}`;
    const rightD = `M ${f(waistCenter.x - 2)} ${f(wY)} L ${f(wR + 1)} ${f(wY)}
      C ${f(hR + 4)} ${f(hY + 10)}, ${f(br.x - 4)} ${f(hemY - 82)}, ${f(br.x)} ${f(br.y)}
      Q ${f((br.x + openR.x) * 0.5)} ${f(br.y + 7)} ${f(openR.x)} ${f(openR.y)}
      Q ${f(hipCenter.x + 4)} ${f(hY + 46)} ${f(waistCenter.x - 2)} ${f(wY)} Z`;
    const rightOpenStroke = `M ${f(wR + 1)} ${f(wY)}
      C ${f(hR + 4)} ${f(hY + 10)}, ${f(br.x - 4)} ${f(hemY - 82)}, ${f(br.x)} ${f(br.y)}
      Q ${f((br.x + openR.x) * 0.5)} ${f(br.y + 7)} ${f(openR.x)} ${f(openR.y)}
      Q ${f(hipCenter.x + 4)} ${f(hY + 46)} ${f(waistCenter.x - 2)} ${f(wY + 6)}`;
    const frontSvg = `
      <g data-block="hem-${hemId}-front">
        ${
          hemId === 'houndstoothPencilHem'
            ? `${renderSeamlessTailoredPath(leftD, leftOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
               ${renderSeamlessTailoredPath(rightD, rightOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}`
            : `${renderTailoredPath(leftD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
               ${renderTailoredPath(rightD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}`
        }
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 4. 蒙田大道 New Look 大廓形伞摆中长百褶裙 ----------
  if (hemId === 'newLookFullSkirt') {
    const hemY = 516;
    const bl = applyHemWindFfd({ x: hipCenter.x - 74 - flare * 0.4, y: hemY }, wY, 250, windSway, 28);
    const br = applyHemWindFfd({ x: hipCenter.x + 74 + flare * 0.4, y: hemY }, wY, 250, windSway, 28);
    const skirtD = `M ${f(wL - 1)} ${f(wY + 3)} L ${f(wR + 1)} ${f(wY + 3)}
      C ${f(hR + 28)} ${f(hY + 14)}, ${f(br.x + 12)} ${f(hemY - 78)}, ${f(br.x)} ${f(br.y)}
      Q ${f(lerp(bl.x, br.x, 0.78))} ${f(hemY + 14)} ${f(lerp(bl.x, br.x, 0.56))} ${f(hemY + 8)}
      Q ${f(lerp(bl.x, br.x, 0.44))} ${f(hemY + 16)} ${f(lerp(bl.x, br.x, 0.24))} ${f(hemY + 8)}
      Q ${f(lerp(bl.x, br.x, 0.1))} ${f(hemY + 14)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 12)} ${f(hemY - 78)}, ${f(hL - 28)} ${f(hY + 14)}, ${f(wL - 1)} ${f(wY + 3)} Z`;

    const backSvg = `
      <g data-block="hem-newLookPetticoat">
        <!-- 蓬松薄纱衬裙暗影露出 -->
        <path d="M ${f(bl.x + 8)} ${f(bl.y + 1)} Q ${f(hipCenter.x + windSway * 16)} ${f(hemY + 20)} ${f(br.x - 8)} ${f(br.y + 1)} L ${f(br.x - 14)} ${f(br.y - 12)} L ${f(bl.x + 14)} ${f(bl.y - 12)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="0.9" opacity="0.88"/>
      </g>
    `;
    const folds = [-0.66, -0.34, 0, 0.34, 0.66].map((r) => {
      const topX = waistCenter.x + r * anatomy.waistHalfW * 0.9;
      const bPt = applyHemWindFfd({ x: lerp(bl.x, br.x, (r + 1) * 0.5), y: hemY + 8 }, wY, 250, windSway, 26);
      return `<path d="M ${f(topX)} ${f(wY + 12)} Q ${f(lerp(topX, bPt.x, 0.52))} ${f(lerp(wY, bPt.y, 0.52))} ${f(bPt.x)} ${f(bPt.y - 2)} L ${f(bPt.x + 7)} ${f(bPt.y - 3)} Q ${f(lerp(topX, bPt.x, 0.52) + 4)} ${f(lerp(wY, bPt.y, 0.52))} ${f(topX + 2)} ${f(wY + 12)} Z" fill="${cw.secondary}" opacity="0.22"/>`;
    });
    const frontSvg = `
      <g data-block="hem-newLookSkirt">
        ${renderTailoredPath(skirtD, sh.shadowFill, ink, sw, null)}
        ${folds.join('')}
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 5. 仙境层叠欧根纱三层蛋糕礼服裙（高定真丝贴身打底 + 半透明叠层光影） ----------
  if (hemId === 'organzaTieredHem') {
    const tiers = [
      { yTop: wY + 5, yBot: 392, halfW: 54, op: 0.72 },
      { yTop: 382, yBot: 492, halfW: 68, op: 0.68 },
      { yTop: 480, yBot: 586, halfW: 82, op: 0.64 },
    ];
    const backSvg = `
      <g data-block="hem-organzaSlip">
        <!-- 后片轻盈真丝衬纱（营造柔和层次底光） -->
        <path d="M ${f(wL)} ${f(wY + 6)} L ${f(wR)} ${f(wY + 6)} C ${f(hR + 10)} ${f(hY + 42)}, ${f(hipCenter.x + 42)} ${f(520)}, ${f(hipCenter.x + 46)} 566
                 Q ${f(hipCenter.x)} 576 ${f(hipCenter.x - 46)} 566 C ${f(hipCenter.x - 42)} 520, ${f(hL - 10)} ${f(hY + 42)}, ${f(wL)} ${f(wY + 6)} Z"
              fill="${cw.lining}" opacity="0.62"/>
      </g>
    `;

    // 真实高定透视欧根纱礼服内搭：贴合真实腰→髂嵴→胯部曲率（随骨盆倾斜同步）的高腰真丝法式内衬，下方清晰透出真实大腿与立体膝盖
    const hipCurveL = hipCenter.x - anatomy.hipHalfW * 0.94;
    const hipCurveR = hipCenter.x + anatomy.hipHalfW * 0.94;
    const hipCurveLY = anatomy.hipY + 8 - anatomy.hipTiltY * 0.45;
    const hipCurveRY = anatomy.hipY + 8 + anatomy.hipTiltY * 0.45;
    const crotchBaseY = anatomy.crotchY + 3.5;
    const coutureFoundationSvg = `
      <path d="M ${f(wL + 0.8)} ${f(wY + 4)}
               L ${f(wR - 0.8)} ${f(wY + 4)}
               C ${f(wR + (hipCurveR - wR) * 0.58)} ${f(lerp(wY, hipCurveRY, 0.42))}, ${f(hipCurveR + 0.6)} ${f(hipCurveRY - 12)}, ${f(hipCurveR)} ${f(hipCurveRY)}
               Q ${f(lerp(hipCurveR, hipCenter.x, 0.48))} ${f(lerp(hipCurveRY, crotchBaseY, 0.66))} ${f(hipCenter.x)} ${f(crotchBaseY)}
               Q ${f(lerp(hipCurveL, hipCenter.x, 0.48))} ${f(lerp(hipCurveLY, crotchBaseY, 0.66))} ${f(hipCurveL)} ${f(hipCurveLY)}
               C ${f(hipCurveL - 0.6)} ${f(hipCurveLY - 12)}, ${f(wL - (wL - hipCurveL) * 0.58)} ${f(lerp(wY, hipCurveLY, 0.42))}, ${f(wL + 0.8)} ${f(wY + 4)} Z"
            fill="${sh.primaryFill}" fill-opacity="0.74" stroke="${cw.primaryDark}" stroke-width="0.65" stroke-opacity="0.45" stroke-linejoin="round"/>
    `;

    const tierMarkup = tiers
      .map((t, idx) => {
        const bl = applyHemWindFfd({ x: hipCenter.x - t.halfW - flare * 0.3, y: t.yBot }, wY, 310, windSway, 18 + idx * 8);
        const br = applyHemWindFfd({ x: hipCenter.x + t.halfW + flare * 0.3, y: t.yBot }, wY, 310, windSway, 18 + idx * 8);
        const topL = applyHemWindFfd({ x: idx === 0 ? wL - 1 : hipCenter.x - t.halfW * 0.72, y: t.yTop }, wY, 310, windSway, idx * 8);
        const topR = applyHemWindFfd({ x: idx === 0 ? wR + 1 : hipCenter.x + t.halfW * 0.72, y: t.yTop }, wY, 310, windSway, idx * 8);
        const topArch = idx === 0
          ? `L ${f(topR.x)} ${f(topR.y)}`
          : `Q ${f(lerp(topL.x, topR.x, 0.5))} ${f(t.yTop + 8)} ${f(topR.x)} ${f(topR.y)}`;
        const tierFillPath = `M ${f(topL.x)} ${f(topL.y)} ${topArch}
          C ${f(br.x + 6)} ${f(lerp(t.yTop, t.yBot, 0.5))}, ${f(br.x + 4)} ${f(t.yBot - 18)}, ${f(br.x)} ${f(br.y)}
          Q ${f(lerp(bl.x, br.x, 0.72))} ${f(t.yBot + 15)} ${f(lerp(bl.x, br.x, 0.5))} ${f(t.yBot + 7)}
          Q ${f(lerp(bl.x, br.x, 0.28))} ${f(t.yBot + 15)} ${f(bl.x)} ${f(bl.y)}
          C ${f(bl.x - 4)} ${f(t.yBot - 18)}, ${f(bl.x - 6)} ${f(lerp(t.yTop, t.yBot, 0.5))}, ${f(topL.x)} ${f(topL.y)} Z`;
        // 仅描边两侧与下沿荷叶弧（省略上缘横切线，消除横穿大腿与膝盖的生硬几何横杠）
        const tierOpenStroke = `M ${f(topR.x)} ${f(topR.y)}
          C ${f(br.x + 6)} ${f(lerp(t.yTop, t.yBot, 0.5))}, ${f(br.x + 4)} ${f(t.yBot - 18)}, ${f(br.x)} ${f(br.y)}
          Q ${f(lerp(bl.x, br.x, 0.72))} ${f(t.yBot + 15)} ${f(lerp(bl.x, br.x, 0.5))} ${f(t.yBot + 7)}
          Q ${f(lerp(bl.x, br.x, 0.28))} ${f(t.yBot + 15)} ${f(bl.x)} ${f(bl.y)}
          C ${f(bl.x - 4)} ${f(t.yBot - 18)}, ${f(bl.x - 6)} ${f(lerp(t.yTop, t.yBot, 0.5))}, ${f(topL.x)} ${f(topL.y)}`;
        return `
          <path d="${tierFillPath}" fill="${sh.primaryFill}" fill-opacity="${t.op}" stroke="none"/>
          <path d="${tierOpenStroke}" fill="none" stroke="${cw.primaryDark}" stroke-width="0.9" stroke-opacity="0.76" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M ${f(bl.x + 4)} ${f(bl.y - 3)} Q ${f(lerp(bl.x, br.x, 0.5))} ${f(t.yBot + 9)} ${f(br.x - 4)} ${f(br.y - 3)}"
                fill="none" stroke="#FFFFFF" stroke-width="1.35" opacity="0.58"/>
        `;
      })
      .join('');
    return {
      backSvg,
      frontSvg: `<g data-block="hem-organzaTiered">${coutureFoundationSvg}${tierMarkup}</g>`,
    };
  }

  // ---------- 6. 巴黎雕塑真丝太阳百褶大礼服裙 ----------
  if (hemId === 'pleatedBallHem') {
    const hemY = 588;
    const bl = applyHemWindFfd({ x: Math.min(hL - 46, legSpanL - 24) - flare * 0.5, y: hemY }, wY, 310, windSway, 34);
    const br = applyHemWindFfd({ x: Math.max(hR + 46, legSpanR + 24) + flare * 0.5, y: hemY }, wY, 310, windSway, 34);
    const skirtD = `M ${f(wL - 1)} ${f(wY + 5)} L ${f(wR + 1)} ${f(wY + 5)}
      C ${f(hR + 24)} ${f(hY + 26)}, ${f(br.x + 8)} ${f(hemY - 82)}, ${f(br.x)} ${f(br.y)}
      Q ${f(lerp(bl.x, br.x, 0.74))} ${f(hemY + 18)} ${f(lerp(bl.x, br.x, 0.5))} ${f(hemY + 10)}
      Q ${f(lerp(bl.x, br.x, 0.26))} ${f(hemY + 18)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 8)} ${f(hemY - 82)}, ${f(hL - 24)} ${f(hY + 26)}, ${f(wL - 1)} ${f(wY + 5)} Z`;

    const pleatShades = [-0.7, -0.36, 0, 0.36, 0.7].map((ratio, idx) => {
      const topX = waistCenter.x + ratio * anatomy.waistHalfW * 0.92;
      const botPt = applyHemWindFfd(
        { x: lerp(bl.x, br.x, (ratio + 1) * 0.5), y: hemY + (1 - Math.abs(ratio)) * 12 },
        wY,
        310,
        windSway,
        32
      );
      const isHighlight = idx % 2 === 1;
      return `<path d="M ${f(topX)} ${f(wY + 9)} Q ${f(lerp(topX, botPt.x, 0.55))} ${f(lerp(wY, botPt.y, 0.55))} ${f(botPt.x - 4)} ${f(botPt.y - 2)} L ${f(botPt.x + 6)} ${f(botPt.y - 2)} Q ${f(lerp(topX, botPt.x, 0.55) + 4)} ${f(lerp(wY, botPt.y, 0.55))} ${f(topX + 2)} ${f(wY + 9)} Z" fill="${isHighlight ? cw.primaryLight : cw.primaryDark}" opacity="${isHighlight ? '0.32' : '0.2'}"/>`;
    });

    const frontSvg = `
      <g data-block="hem-pleatedBall">
        ${renderTailoredPath(skirtD, sh.primaryFill, ink, sw, null)}
        ${pleatShades.join('')}
      </g>
    `;
    return { backSvg: '', frontSvg };
  }

  // ---------- 7. 宋韵织金马面褶裙（真实左右 6 刀立体马面百褶 + 平展裙门 + 妆花织金底襕） ----------
  if (hemId === 'brocadeColumnHem') {
    const hemY = 560;
    const bl = applyHemWindFfd({ x: Math.min(hL - 28, legSpanL - 8) - flare * 0.42, y: hemY }, wY, 280, windSway, 26);
    const br = applyHemWindFfd({ x: Math.max(hR + 28, legSpanR + 8) + flare * 0.42, y: hemY }, wY, 280, windSway, 26);
    const midL = applyHemWindFfd({ x: hipCenter.x - 18, y: hemY + 6 }, wY, 280, windSway, 24);
    const midR = applyHemWindFfd({ x: hipCenter.x + 18, y: hemY + 6 }, wY, 280, windSway, 24);
    const skirtD = `M ${f(wL - 1)} ${f(wY + 3)} L ${f(wR + 1)} ${f(wY + 3)}
      C ${f(hR + 11)} ${f(hY + 26)}, ${f(br.x + 3)} ${f(hemY - 72)}, ${f(br.x)} ${f(br.y)}
      Q ${f(hipCenter.x + windSway * 16)} ${f(hemY + 14)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 3)} ${f(hemY - 72)}, ${f(hL - 11)} ${f(hY + 26)}, ${f(wL - 1)} ${f(wY + 3)} Z`;

    // 真实马面裙左右对称刀褶（明暗交替立体褶面 + 挺括熨烫折痕）
    const leftPleats = [0.24, 0.52, 0.78].map((t) => {
      const topX = lerp(wL, waistCenter.x - 11, t);
      const botX = lerp(bl.x + 4, midL.x - 3, t);
      const botY = lerp(bl.y + 1, midL.y, t);
      const midX = lerp(topX, botX, 0.54) - 2.5;
      const midY = lerp(wY + 6, botY, 0.54);
      return `
        <path d="M ${f(topX)} ${f(wY + 6)} Q ${f(midX)} ${f(midY)} ${f(botX - 3)} ${f(botY)} L ${f(botX + 3.5)} ${f(botY + 0.5)} Q ${f(midX + 3)} ${f(midY)} ${f(topX + 2)} ${f(wY + 6)} Z"
              fill="${cw.primaryDark}" opacity="0.24"/>
        <path d="M ${f(topX + 2)} ${f(wY + 6)} Q ${f(midX + 3)} ${f(midY)} ${f(botX + 3.5)} ${f(botY + 0.5)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="0.85" opacity="0.35"/>
      `;
    });
    const rightPleats = [0.22, 0.48, 0.76].map((t) => {
      const topX = lerp(waistCenter.x + 11, wR, t);
      const botX = lerp(midR.x + 3, br.x - 4, t);
      const botY = lerp(midR.y, br.y + 1, t);
      const midX = lerp(topX, botX, 0.54) + 2.5;
      const midY = lerp(wY + 6, botY, 0.54);
      return `
        <path d="M ${f(topX)} ${f(wY + 6)} Q ${f(midX)} ${f(midY)} ${f(botX - 3.5)} ${f(botY + 0.5)} L ${f(botX + 3)} ${f(botY)} Q ${f(midX + 3)} ${f(midY)} ${f(topX + 2)} ${f(wY + 6)} Z"
              fill="${cw.primaryDark}" opacity="0.24"/>
        <path d="M ${f(topX)} ${f(wY + 6)} Q ${f(midX)} ${f(midY)} ${f(botX - 3.5)} ${f(botY + 0.5)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="0.85" opacity="0.35"/>
      `;
    });

    // 随裙摆垂弧贴合的双道妆花织金底襕
    const bandBotL = { x: lerp(wL, bl.x, 0.91), y: lerp(wY + 3, bl.y, 0.91) };
    const bandBotR = { x: lerp(wR, br.x, 0.91), y: lerp(wY + 3, br.y, 0.91) };
    const bandTopL = { x: lerp(wL, bl.x, 0.84), y: lerp(wY + 3, bl.y, 0.84) };
    const bandTopR = { x: lerp(wR, br.x, 0.84), y: lerp(wY + 3, br.y, 0.84) };

    const frontSvg = `
      <g data-block="hem-brocadeColumn">
        ${renderTailoredPath(skirtD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        ${leftPleats.join('')}
        ${rightPleats.join('')}
        <!-- 建筑感平展马面裙门 + 两侧盘金滚边 -->
        <path d="M ${f(waistCenter.x - 10.5)} ${f(wY + 4)} L ${f(waistCenter.x + 10.5)} ${f(wY + 4)}
                 L ${f(midR.x)} ${f(midR.y)} Q ${f((midL.x + midR.x) * 0.5)} ${f(midR.y + 4)} ${f(midL.x)} ${f(midL.y)} Z"
              fill="${sh.highlightFill}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        ${sh.textureOverlayFill ? `<path d="M ${f(waistCenter.x - 10.5)} ${f(wY + 4)} L ${f(waistCenter.x + 10.5)} ${f(wY + 4)} L ${f(midR.x)} ${f(midR.y)} L ${f(midL.x)} ${f(midL.y)} Z" fill="${sh.textureOverlayFill}" opacity="0.85"/>` : ''}
        <line x1="${f(waistCenter.x - 10.5)}" y1="${f(wY + 5)}" x2="${f(midL.x)}" y2="${f(midL.y)}" stroke="${cw.accent}" stroke-width="1.05" opacity="0.82"/>
        <line x1="${f(waistCenter.x + 10.5)}" y1="${f(wY + 5)}" x2="${f(midR.x)}" y2="${f(midR.y)}" stroke="${cw.accent}" stroke-width="1.05" opacity="0.82"/>
        <!-- 精致妆花织金底襕 + 细云纹点缀 -->
        <path d="M ${f(bandBotL.x)} ${f(bandBotL.y)} Q ${f(hipCenter.x + windSway * 15)} ${f(hemY - 12)} ${f(bandBotR.x)} ${f(bandBotR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="2.4" opacity="0.92"/>
        <path d="M ${f(bandTopL.x)} ${f(bandTopL.y)} Q ${f(hipCenter.x + windSway * 14)} ${f(hemY - 30)} ${f(bandTopR.x)} ${f(bandTopR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.95" opacity="0.78"/>
        <path d="M ${f(lerp(bandTopL.x, bandBotL.x, 0.5))} ${f(lerp(bandTopL.y, bandBotL.y, 0.5))} Q ${f(hipCenter.x + windSway * 14.5)} ${f(hemY - 21)} ${f(lerp(bandTopR.x, bandBotR.x, 0.5))} ${f(lerp(bandTopR.y, bandBotR.y, 0.5))}"
              fill="none" stroke="${cw.accent}" stroke-width="1.15" stroke-dasharray="1.4 4.2" stroke-linecap="round" opacity="0.72"/>
      </g>
    `;
    return { backSvg: '', frontSvg };
  }

  // ---------- 8. 东方真丝围裹不对称长摆 ----------
  if (hemId === 'kimonoWrapHem') {
    const hemY = 538;
    const bl = applyHemWindFfd({ x: Math.min(hL - 22, legSpanL - 6) - flare * 0.4, y: hemY }, wY, 265, windSway, 26);
    const br = applyHemWindFfd({ x: Math.max(hR + 22, legSpanR + 6) + flare * 0.4, y: hemY - 20 }, wY, 265, windSway, 26);
    const overlapTip = applyHemWindFfd({ x: hipCenter.x + 26 + flare * 0.35, y: hemY - 28 }, wY, 265, windSway, 24);
    const backSvg = `
      <g data-block="hem-kimonoBack">
        <path d="M ${f(wL)} ${f(wY + 8)} L ${f(wR)} ${f(wY + 8)} L ${f(br.x)} ${f(br.y + 16)} L ${f(bl.x + 8)} ${f(bl.y)} Z"
              fill="${sh.shadowFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
    const frontD = `M ${f(wL - 2)} ${f(wY + 8)} L ${f(wR + 2)} ${f(wY + 8)}
      C ${f(hR + 8)} ${f(hY + 34)}, ${f(br.x + 4)} ${f(hemY - 70)}, ${f(br.x)} ${f(br.y)}
      L ${f(overlapTip.x)} ${f(overlapTip.y)}
      Q ${f(hipCenter.x)} ${f(hemY + 12)} ${f(bl.x)} ${f(bl.y)}
      C ${f(hL - 10)} ${f(hY + 42)}, ${f(hL - 4)} ${f(hY)}, ${f(wL - 2)} ${f(wY + 8)} Z`;
    const frontSvg = `
      <g data-block="hem-kimonoFront">
        ${renderTailoredPath(frontD, sh.primaryFill, ink, sw, null)}
        <!-- 丝缎围裹褶皱阴影 + 月白内衬斜襟滚边 -->
        <path d="M ${f(waistCenter.x - 10)} ${f(wY + 16)} Q ${f(hipCenter.x - 14)} ${f(hY + 68)} ${f(bl.x + 20)} ${f(bl.y - 2)}"
              fill="none" stroke="${cw.primaryDark}" stroke-width="1.05" opacity="0.28"/>
        <path d="M ${f(waistCenter.x - 4)} ${f(wY + 12)} Q ${f(hipCenter.x + 12)} ${f(hY + 62)} ${f(overlapTip.x)} ${f(overlapTip.y)}"
              fill="none" stroke="${cw.lining}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M ${f(waistCenter.x - 4)} ${f(wY + 12)} Q ${f(hipCenter.x + 12)} ${f(hY + 62)} ${f(overlapTip.x)} ${f(overlapTip.y)}"
              fill="none" stroke="${ink}" stroke-width="0.9" stroke-linecap="round"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 9. 海派摩登改良高开叉修身旗袍 + 后层轻纱长披风 ----------
  if (hemId === 'cheongsamSlitHem') {
    const hemY = 530;
    const bl = applyHemWindFfd({ x: Math.min(hL - 4, legSpanL + 6), y: hemY }, wY, 255, windSway, 14);
    const br = applyHemWindFfd({ x: Math.max(hR + 4, legSpanR - 4), y: hemY }, wY, 255, windSway, 14);
    const capeL = applyHemWindFfd({ x: hipCenter.x - 68, y: 568 }, anatomy.shoulderY, 400, windSway, 34);
    const capeR = applyHemWindFfd({ x: hipCenter.x + 68, y: 568 }, anatomy.shoulderY, 400, windSway, 34);
    const slitTop: Vec2 = { x: hipCenter.x + 16, y: anatomy.crotchY + 34 };

    const backSvg = `
      <g data-block="hem-cheongsamVeilCape">
        <!-- 半透明飘逸真丝大披风（轻透柔光、无生硬重色边框） -->
        <path d="M ${f(anatomy.leftShoulder.x - 6)} ${f(anatomy.shoulderY + 8)}
                 L ${f(anatomy.rightShoulder.x + 6)} ${f(anatomy.shoulderY + 8)}
                 C ${f(hR + 34)} ${f(hY + 60)}, ${f(capeR.x + 12)} ${f(490)}, ${f(capeR.x)} ${f(capeR.y)}
                 Q ${f(hipCenter.x + windSway * 24)} ${f(582)} ${f(capeL.x)} ${f(capeL.y)}
                 C ${f(capeL.x - 12)} ${f(490)}, ${f(hL - 34)} ${f(hY + 60)}, ${f(anatomy.leftShoulder.x - 6)} ${f(anatomy.shoulderY + 8)} Z"
              fill="${cw.lining}" fill-opacity="0.32" stroke="${cw.accent}" stroke-width="0.75" stroke-opacity="0.65" stroke-linejoin="round"/>
      </g>
    `;
    const dressD = `M ${f(wL - 1)} ${f(wY + 3)} L ${f(wR + 1)} ${f(wY + 3)}
      C ${f(hR + 6)} ${f(hY + 12)}, ${f(br.x + 3)} ${f(anatomy.kneeY - 24)}, ${f(br.x)} ${f(br.y - 6)}
      Q ${f(slitTop.x + 12)} ${f(anatomy.kneeY - 26)} ${f(slitTop.x)} ${f(slitTop.y)}
      Q ${f(slitTop.x + 2)} ${f(anatomy.kneeY + 18)} ${f(lerp(bl.x, br.x, 0.72))} ${f(hemY + 2)}
      Q ${f(hipCenter.x)} ${f(hemY + 6)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 3)} ${f(anatomy.kneeY - 24)}, ${f(hL - 6)} ${f(hY + 12)}, ${f(wL - 1)} ${f(wY + 3)} Z`;
    const dressOpenStroke = `M ${f(wR + 1)} ${f(wY + 3)}
      C ${f(hR + 6)} ${f(hY + 12)}, ${f(br.x + 3)} ${f(anatomy.kneeY - 24)}, ${f(br.x)} ${f(br.y - 6)}
      Q ${f(slitTop.x + 12)} ${f(anatomy.kneeY - 26)} ${f(slitTop.x)} ${f(slitTop.y)}
      Q ${f(slitTop.x + 2)} ${f(anatomy.kneeY + 18)} ${f(lerp(bl.x, br.x, 0.72))} ${f(hemY + 2)}
      Q ${f(hipCenter.x)} ${f(hemY + 6)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 3)} ${f(anatomy.kneeY - 24)}, ${f(hL - 6)} ${f(hY + 12)}, ${f(wL - 1)} ${f(wY + 3)}`;

    const frontSvg = `
      <g data-block="hem-cheongsamSlit">
        ${renderSeamlessTailoredPath(dressD, dressOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <!-- 旗袍高开叉细金滚边 -->
        <path d="M ${f(slitTop.x)} ${f(slitTop.y)} Q ${f(slitTop.x + 12)} ${f(anatomy.kneeY - 26)} ${f(br.x)} ${f(br.y - 6)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.65" stroke-linecap="round"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 10. 新中式建筑感叠片开叉直筒裙（bambooSplitHem：贴胯曲率后衬 + 深邃内影） ----------
  if (hemId === 'bambooSplitHem') {
    const hemY = 542;
    const bl = applyHemWindFfd({ x: Math.min(hL - 8, legSpanL + 2) - flare * 0.25, y: hemY }, wY, 265, windSway, 16);
    const br = applyHemWindFfd({ x: Math.max(hR + 8, legSpanR - 2) + flare * 0.25, y: hemY }, wY, 265, windSway, 16);
    const slitTop: Vec2 = { x: hipCenter.x - 10, y: anatomy.kneeY - 30 };
    const slitBotL = applyHemWindFfd({ x: hipCenter.x - 16 - flare * 0.25, y: hemY + 2 }, wY, 265, windSway, 16);
    const slitBotR = applyHemWindFfd({ x: hipCenter.x - 2 + flare * 0.22, y: hemY - 2 }, wY, 265, windSway, 16);

    const backD = `M ${f(wL)} ${f(wY + 4)} L ${f(wR)} ${f(wY + 4)}
      C ${f(hR + 4)} ${f(hY + 14)}, ${f(br.x + 1)} ${f(anatomy.kneeY - 12)}, ${f(br.x - 2)} ${f(br.y - 3)}
      Q ${f(hipCenter.x)} ${f(hemY + 4)} ${f(bl.x + 2)} ${f(bl.y - 3)}
      C ${f(bl.x - 1)} ${f(anatomy.kneeY - 12)}, ${f(hL - 4)} ${f(hY + 14)}, ${f(wL)} ${f(wY + 4)} Z`;
    const backSvg = `
      <g data-block="hem-bambooBack">
        <path d="${backD}" fill="${sh.shadowFill}" stroke="${ink}" stroke-width="0.9"/>
        <path d="${backD}" fill="#12100E" opacity="0.24" stroke="none"/>
      </g>
    `;
    const skirtD = `M ${f(wL - 1)} ${f(wY + 4)} L ${f(wR + 1)} ${f(wY + 4)}
      C ${f(hR + 5)} ${f(hY + 14)}, ${f(br.x + 2)} ${f(anatomy.kneeY - 12)}, ${f(br.x)} ${f(br.y)}
      Q ${f(lerp(slitBotR.x, br.x, 0.5))} ${f(hemY + 5)} ${f(slitBotR.x)} ${f(slitBotR.y)}
      Q ${f(slitTop.x + 5)} ${f(anatomy.kneeY + 10)} ${f(slitTop.x)} ${f(slitTop.y)}
      Q ${f(slitTop.x - 4)} ${f(anatomy.kneeY + 14)} ${f(slitBotL.x)} ${f(slitBotL.y)}
      Q ${f(lerp(bl.x, slitBotL.x, 0.5))} ${f(hemY + 4)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 2)} ${f(anatomy.kneeY - 12)}, ${f(hL - 5)} ${f(hY + 14)}, ${f(wL - 1)} ${f(wY + 4)} Z`;

    const frontSvg = `
      <g data-block="hem-bambooSplit">
        ${renderTailoredPath(skirtD, sh.shadowFill, ink, sw, null)}
        <!-- 建筑叠片暗折缝与细腻墨竹光泽 -->
        <path d="M ${f(waistCenter.x - 8)} ${f(wY + 8)} Q ${f(hipCenter.x - 9)} ${f(hY + 46)} ${f(slitTop.x)} ${f(slitTop.y)} Q ${f(slitTop.x + 5)} ${f(anatomy.kneeY + 10)} ${f(slitBotR.x)} ${f(slitBotR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.2" opacity="0.82"/>
        <path d="M ${f(hipCenter.x + 14)} ${f(hY + 26)} Q ${f(br.x - 16)} ${f(anatomy.kneeY + 12)} ${f(br.x - 12)} ${f(br.y - 8)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.1" opacity="0.34"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 11. 敦煌飞天双层流光百褶仙裙（dunhuangFlowHem） ----------
  if (hemId === 'dunhuangFlowHem') {
    const hemY = 588;
    const bl = applyHemWindFfd({ x: Math.min(hL - 44, legSpanL - 22) - flare * 0.5, y: hemY }, wY, 315, windSway, 34);
    const br = applyHemWindFfd({ x: Math.max(hR + 44, legSpanR + 22) + flare * 0.5, y: hemY }, wY, 315, windSway, 34);

    // 内层敦煌真丝流光百褶裙
    const innerSkirtD = `M ${f(wL - 1)} ${f(wY + 3)} L ${f(wR + 1)} ${f(wY + 3)}
      C ${f(hR + 20)} ${f(hY + 28)}, ${f(br.x + 6)} ${f(hemY - 82)}, ${f(br.x)} ${f(br.y)}
      Q ${f(lerp(bl.x, br.x, 0.72))} ${f(hemY + 16)} ${f(lerp(bl.x, br.x, 0.5))} ${f(hemY + 9)}
      Q ${f(lerp(bl.x, br.x, 0.28))} ${f(hemY + 16)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 6)} ${f(hemY - 82)}, ${f(hL - 20)} ${f(hY + 28)}, ${f(wL - 1)} ${f(wY + 3)} Z`;

    const pleats = [-0.68, -0.35, 0, 0.35, 0.68].map((r, i) => {
      const topX = waistCenter.x + r * anatomy.waistHalfW * 0.88;
      const botPt = applyHemWindFfd({ x: lerp(bl.x, br.x, (r + 1) * 0.5), y: hemY + 9 }, wY, 315, windSway, 32);
      const isHi = i % 2 === 1;
      return `<path d="M ${f(topX)} ${f(wY + 8)} Q ${f(lerp(topX, botPt.x, 0.52))} ${f(lerp(wY, botPt.y, 0.52))} ${f(botPt.x - 3)} ${f(botPt.y - 2)} L ${f(botPt.x + 5)} ${f(botPt.y - 2)} Q ${f(lerp(topX, botPt.x, 0.52) + 4)} ${f(lerp(wY, botPt.y, 0.52))} ${f(topX + 2)} ${f(wY + 8)} Z" fill="${isHi ? cw.primaryLight : cw.primaryDark}" opacity="${isHi ? '0.28' : '0.22'}"/>`;
    });

    // 外层中分轻盈半透云纱流光裙片（随微风飘扬）
    const veilLTip = applyHemWindFfd({ x: bl.x - 10, y: hemY - 22 }, wY, 300, windSway, 38);
    const veilRTip = applyHemWindFfd({ x: br.x + 10, y: hemY - 22 }, wY, 300, windSway, 38);
    const veilMidL = applyHemWindFfd({ x: hipCenter.x - 16, y: hemY - 40 }, wY, 290, windSway, 30);
    const veilMidR = applyHemWindFfd({ x: hipCenter.x + 16, y: hemY - 40 }, wY, 290, windSway, 30);

    const frontSvg = `
      <g data-block="hem-dunhuangFlow">
        ${renderTailoredPath(innerSkirtD, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        ${pleats.join('')}
        <!-- 敦煌底摆鎏金水波纹细线 -->
        <path d="M ${f(bl.x + 5)} ${f(bl.y - 10)} Q ${f(lerp(bl.x, br.x, 0.5))} ${f(hemY + 2)} ${f(br.x - 5)} ${f(br.y - 10)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.6" opacity="0.86"/>
        <!-- 双侧半透明轻纱飞天外摆 -->
        <path d="M ${f(wL - 1)} ${f(wY + 4)} L ${f(waistCenter.x - 2)} ${f(wY + 4)}
                 Q ${f(hipCenter.x - 10)} ${f(hY + 56)} ${f(veilMidL.x)} ${f(veilMidL.y)}
                 Q ${f(lerp(veilLTip.x, veilMidL.x, 0.5))} ${f(veilLTip.y + 12)} ${f(veilLTip.x)} ${f(veilLTip.y)}
                 C ${f(bl.x - 12)} ${f(hemY - 96)}, ${f(hL - 26)} ${f(hY + 20)}, ${f(wL - 1)} ${f(wY + 4)} Z"
              fill="${cw.primaryLight}" fill-opacity="0.34" stroke="${cw.accent}" stroke-width="0.8" stroke-opacity="0.72" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x + 2)} ${f(wY + 4)} L ${f(wR + 1)} ${f(wY + 4)}
                 C ${f(hR + 26)} ${f(hY + 20)}, ${f(br.x + 12)} ${f(hemY - 96)}, ${f(veilRTip.x)} ${f(veilRTip.y)}
                 Q ${f(lerp(veilRTip.x, veilMidR.x, 0.5))} ${f(veilRTip.y + 12)} ${f(veilMidR.x)} ${f(veilMidR.y)}
                 Q ${f(hipCenter.x + 10)} ${f(hY + 56)} ${f(waistCenter.x + 2)} ${f(wY + 4)} Z"
              fill="${cw.primaryLight}" fill-opacity="0.34" stroke="${cw.accent}" stroke-width="0.8" stroke-opacity="0.72" stroke-linejoin="round"/>
      </g>
    `;
    return { backSvg: '', frontSvg };
  }

  // ---------- 12. 江南水墨垂坠百褶阔腿裤 + 一体无缝长褙子飘逸外摆（inkPleatTrousers） ----------
  if (hemId === 'inkPleatTrousers') {
    // 宋制对襟长褙子两侧开叉飘逸衣摆（无缝承接上身褙子，绝无腰间横切黑线！）
    const robeY = 548;
    const robeOutL = applyHemWindFfd({ x: Math.min(hL - 22, legSpanL - 10) - flare * 0.45, y: robeY }, wY, 275, windSway, 28);
    const robeOutR = applyHemWindFfd({ x: Math.max(hR + 22, legSpanR + 10) + flare * 0.45, y: robeY }, wY, 275, windSway, 28);
    const robeInL = applyHemWindFfd({ x: hipCenter.x - 16 - flare * 0.35, y: robeY + 6 }, wY, 275, windSway, 24);
    const robeInR = applyHemWindFfd({ x: hipCenter.x + 16 + flare * 0.35, y: robeY + 6 }, wY, 275, windSway, 24);

    const backSvg = `
      <g data-block="hem-inkRobeBack">
        <path d="M ${f(wL - 2)} ${f(wY + 8)} L ${f(wR + 2)} ${f(wY + 8)}
                 C ${f(hR + 14)} ${f(hY + 34)}, ${f(robeOutR.x + 4)} ${f(robeY - 72)}, ${f(robeOutR.x - 2)} ${f(robeOutR.y - 4)}
                 Q ${f(hipCenter.x + windSway * 16)} ${f(robeY + 8)} ${f(robeOutL.x + 2)} ${f(robeOutL.y - 4)}
                 C ${f(robeOutL.x - 4)} ${f(robeY - 72)}, ${f(hL - 14)} ${f(hY + 34)}, ${f(wL - 2)} ${f(wY + 8)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
      </g>
    `;

    const leftRobeFlap = `M ${f(wL - 3)} ${f(wY + 8)} L ${f(waistCenter.x - 7)} ${f(wY + 8)}
      C ${f(hipCenter.x - 10)} ${f(hY + 42)}, ${f(robeInL.x + 4)} ${f(robeY - 78)}, ${f(robeInL.x)} ${f(robeInL.y)}
      Q ${f(lerp(robeOutL.x, robeInL.x, 0.5))} ${f(robeY + 8)} ${f(robeOutL.x)} ${f(robeOutL.y)}
      C ${f(robeOutL.x + 2)} ${f(robeY - 78)}, ${f(hL - 10)} ${f(hY + 24)}, ${f(wL - 3)} ${f(wY + 8)} Z`;
    const leftRobeOpenStroke = `M ${f(waistCenter.x - 7)} ${f(wY + 8)}
      C ${f(hipCenter.x - 10)} ${f(hY + 42)}, ${f(robeInL.x + 4)} ${f(robeY - 78)}, ${f(robeInL.x)} ${f(robeInL.y)}
      Q ${f(lerp(robeOutL.x, robeInL.x, 0.5))} ${f(robeY + 8)} ${f(robeOutL.x)} ${f(robeOutL.y)}
      C ${f(robeOutL.x + 2)} ${f(robeY - 78)}, ${f(hL - 10)} ${f(hY + 24)}, ${f(wL - 3)} ${f(wY + 8)}`;

    const rightRobeFlap = `M ${f(waistCenter.x + 7)} ${f(wY + 8)} L ${f(wR + 3)} ${f(wY + 8)}
      C ${f(hR + 10)} ${f(hY + 24)}, ${f(robeOutR.x - 2)} ${f(robeY - 78)}, ${f(robeOutR.x)} ${f(robeOutR.y)}
      Q ${f(lerp(robeOutR.x, robeInR.x, 0.5))} ${f(robeY + 8)} ${f(robeInR.x)} ${f(robeInR.y)}
      C ${f(robeInR.x - 4)} ${f(robeY - 78)}, ${f(hipCenter.x + 10)} ${f(hY + 42)}, ${f(waistCenter.x + 7)} ${f(wY + 8)} Z`;
    const rightRobeOpenStroke = `M ${f(wR + 3)} ${f(wY + 8)}
      C ${f(hR + 10)} ${f(hY + 24)}, ${f(robeOutR.x - 2)} ${f(robeY - 78)}, ${f(robeOutR.x)} ${f(robeOutR.y)}
      Q ${f(lerp(robeOutR.x, robeInR.x, 0.5))} ${f(robeY + 8)} ${f(robeInR.x)} ${f(robeInR.y)}
      C ${f(robeInR.x - 4)} ${f(robeY - 78)}, ${f(hipCenter.x + 10)} ${f(hY + 42)}, ${f(waistCenter.x + 7)} ${f(wY + 8)}`;

    const frontSvg = `
      <g data-block="hem-inkPleatTrousers">
        <!-- 一体无缝高腰垂坠水墨阔腿裤（零腰际方凸、零三角黑框裆片） -->
        ${renderTailoredTrousersSvg({
          rig,
          cw,
          pantFill: sh.shadowFill,
          ink,
          sw,
          style: 'inkPleat',
          showWaistband: true,
        })}
        <!-- 长褙子左右对襟飘逸外摆（开放顶边无缝衔接上身褙子，绝无腰间横切线） -->
        ${renderSeamlessTailoredPath(leftRobeFlap, leftRobeOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        ${renderSeamlessTailoredPath(rightRobeFlap, rightRobeOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <path d="M ${f(waistCenter.x - 7)} ${f(wY + 8)} C ${f(hipCenter.x - 10)} ${f(hY + 42)}, ${f(robeInL.x + 4)} ${f(robeY - 78)}, ${f(robeInL.x)} ${f(robeInL.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="3.0" stroke-linecap="round"/>
        <path d="M ${f(waistCenter.x + 7)} ${f(wY + 8)} C ${f(hipCenter.x + 10)} ${f(hY + 42)}, ${f(robeInR.x - 4)} ${f(robeY - 78)}, ${f(robeInR.x)} ${f(robeInR.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="3.0" stroke-linecap="round"/>
        <path d="M ${f(waistCenter.x - 7)} ${f(wY + 8)} C ${f(hipCenter.x - 10)} ${f(hY + 42)}, ${f(robeInL.x + 4)} ${f(robeY - 78)}, ${f(robeInL.x)} ${f(robeInL.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" opacity="0.82"/>
        <path d="M ${f(waistCenter.x + 7)} ${f(wY + 8)} C ${f(hipCenter.x + 10)} ${f(hY + 42)}, ${f(robeInR.x - 4)} ${f(robeY - 78)}, ${f(robeInR.x)} ${f(robeInR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" opacity="0.82"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 13. 香云纱解构交领风衣不对称叠襟下摆（xiangyunshaSplitHem） ----------
  if (hemId === 'xiangyunshaSplitHem') {
    const hemY = 536;
    const bl = applyHemWindFfd({ x: Math.min(hL - 22, legSpanL - 10) - flare * 0.4, y: hemY }, wY, 265, windSway, 24);
    const br = applyHemWindFfd({ x: Math.max(hR + 22, legSpanR + 10) + flare * 0.4, y: hemY }, wY, 265, windSway, 24);
    const slitTop: Vec2 = { x: hipCenter.x + 8, y: anatomy.crotchY + 38 };
    const overlapBot = applyHemWindFfd({ x: hipCenter.x + 12 + flare * 0.25, y: hemY - 2 }, wY, 265, windSway, 22);
    const underBot = applyHemWindFfd({ x: hipCenter.x - 8 - flare * 0.2, y: hemY + 4 }, wY, 265, windSway, 20);

    const backSvg = `
      <g data-block="hem-xiangyunshaBack">
        <path d="M ${f(wL - 1)} ${f(wY + 5)} L ${f(wR + 1)} ${f(wY + 5)}
                 C ${f(hR + 10)} ${f(hY + 26)}, ${f(br.x - 1)} ${f(hemY - 70)}, ${f(br.x - 3)} ${f(br.y + 3)}
                 Q ${f(hipCenter.x + windSway * 14)} ${f(hemY + 12)} ${f(bl.x + 3)} ${f(bl.y + 3)}
                 C ${f(bl.x + 1)} ${f(hemY - 70)}, ${f(hL - 10)} ${f(hY + 26)}, ${f(wL - 1)} ${f(wY + 5)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;

    // 右片底摆（先绘，带克制景深暗影）
    const underPanelD = `M ${f(waistCenter.x - 4)} ${f(wY + 5)} L ${f(wR + 3)} ${f(wY + 5)}
      C ${f(hR + 8)} ${f(hY + 24)}, ${f(br.x + 2)} ${f(hemY - 72)}, ${f(br.x)} ${f(br.y)}
      L ${f(underBot.x)} ${f(underBot.y)}
      Q ${f(hipCenter.x - 2)} ${f(anatomy.kneeY - 20)} ${f(waistCenter.x - 4)} ${f(wY + 5)} Z`;
    const underOpenStroke = `M ${f(wR + 3)} ${f(wY + 5)}
      C ${f(hR + 8)} ${f(hY + 24)}, ${f(br.x + 2)} ${f(hemY - 72)}, ${f(br.x)} ${f(br.y)}
      L ${f(underBot.x)} ${f(underBot.y)}
      Q ${f(hipCenter.x - 2)} ${f(anatomy.kneeY - 20)} ${f(waistCenter.x - 4)} ${f(wY + 5)}`;

    // 左片右衽斜叠大摆（后绘叠压，呈现斜裁斜襟与极细对比滚边）
    const overPanelD = `M ${f(wL - 3)} ${f(wY + 5)} L ${f(waistCenter.x + 11)} ${f(wY + 5)}
      C ${f(hipCenter.x + 14)} ${f(hY + 34)}, ${f(slitTop.x + 4)} ${f(slitTop.y - 24)}, ${f(slitTop.x)} ${f(slitTop.y)}
      Q ${f(lerp(slitTop.x, overlapBot.x, 0.5))} ${f(anatomy.kneeY + 14)} ${f(overlapBot.x)} ${f(overlapBot.y)}
      Q ${f(lerp(bl.x, overlapBot.x, 0.5))} ${f(hemY + 7)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 2)} ${f(hemY - 72)}, ${f(hL - 8)} ${f(hY + 24)}, ${f(wL - 3)} ${f(wY + 5)} Z`;
    const overOpenStroke = `M ${f(waistCenter.x + 11)} ${f(wY + 5)}
      C ${f(hipCenter.x + 14)} ${f(hY + 34)}, ${f(slitTop.x + 4)} ${f(slitTop.y - 24)}, ${f(slitTop.x)} ${f(slitTop.y)}
      Q ${f(lerp(slitTop.x, overlapBot.x, 0.5))} ${f(anatomy.kneeY + 14)} ${f(overlapBot.x)} ${f(overlapBot.y)}
      Q ${f(lerp(bl.x, overlapBot.x, 0.5))} ${f(hemY + 7)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 2)} ${f(hemY - 72)}, ${f(hL - 8)} ${f(hY + 24)}, ${f(wL - 3)} ${f(wY + 5)}`;

    const frontSvg = `
      <g data-block="hem-xiangyunshaSplitHem">
        ${renderSeamlessTailoredPath(underPanelD, underOpenStroke, sh.shadowFill, ink, sw, sh.textureOverlayFill)}
        ${renderSeamlessTailoredPath(overPanelD, overOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <path d="M ${f(waistCenter.x + 11)} ${f(wY + 5)} C ${f(hipCenter.x + 14)} ${f(hY + 34)}, ${f(slitTop.x + 4)} ${f(slitTop.y - 24)}, ${f(slitTop.x)} ${f(slitTop.y)} Q ${f(lerp(slitTop.x, overlapBot.x, 0.5))} ${f(anatomy.kneeY + 14)} ${f(overlapBot.x)} ${f(overlapBot.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.9" opacity="0.82"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 14. 宋瓷青釉琵琶襟建筑直筒高衩裙摆（pipaColumnHem） ----------
  if (hemId === 'pipaColumnHem') {
    const hemY = 576;
    const bl = applyHemWindFfd({ x: Math.min(hL - 6, legSpanL + 2) - flare * 0.28, y: hemY }, wY, 300, windSway, 18);
    const br = applyHemWindFfd({ x: Math.max(hR + 6, legSpanR - 2) + flare * 0.28, y: hemY }, wY, 300, windSway, 18);
    const slitApex: Vec2 = { x: hipCenter.x + 16, y: anatomy.kneeY - 36 };
    const slitR = applyHemWindFfd({ x: Math.max(br.x - 10, hipCenter.x + 28), y: hemY - 6 }, wY, 300, windSway, 20);
    const slitL = applyHemWindFfd({ x: slitApex.x - 2, y: hemY + 2 }, wY, 300, windSway, 16);

    const backSvg = `
      <g data-block="hem-pipaBack">
        <path d="M ${f(wL)} ${f(wY + 5)} L ${f(wR)} ${f(wY + 5)}
                 C ${f(hR + 5)} ${f(hY + 16)}, ${f(br.x + 2)} ${f(anatomy.kneeY - 12)}, ${f(br.x - 2)} ${f(br.y)}
                 Q ${f(hipCenter.x + windSway * 12)} ${f(hemY + 10)} ${f(bl.x + 2)} ${f(bl.y)}
                 C ${f(bl.x - 2)} ${f(anatomy.kneeY - 12)}, ${f(hL - 5)} ${f(hY + 16)}, ${f(wL)} ${f(wY + 5)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>
    `;
    const skirtD = `M ${f(wL - 1)} ${f(wY + 5)} L ${f(wR + 1)} ${f(wY + 5)}
      C ${f(hR + 6)} ${f(hY + 16)}, ${f(br.x + 2)} ${f(anatomy.kneeY - 12)}, ${f(br.x)} ${f(br.y)}
      L ${f(slitR.x)} ${f(slitR.y)}
      Q ${f(slitApex.x + 6)} ${f(anatomy.kneeY + 12)} ${f(slitApex.x)} ${f(slitApex.y)}
      Q ${f(slitApex.x - 2)} ${f(anatomy.kneeY + 18)} ${f(slitL.x)} ${f(slitL.y)}
      Q ${f(lerp(bl.x, slitL.x, 0.5))} ${f(hemY + 6)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 2)} ${f(anatomy.kneeY - 12)}, ${f(hL - 6)} ${f(hY + 16)}, ${f(wL - 1)} ${f(wY + 5)} Z`;
    const skirtOpenStroke = `M ${f(wR + 1)} ${f(wY + 5)}
      C ${f(hR + 6)} ${f(hY + 16)}, ${f(br.x + 2)} ${f(anatomy.kneeY - 12)}, ${f(br.x)} ${f(br.y)}
      L ${f(slitR.x)} ${f(slitR.y)}
      Q ${f(slitApex.x + 6)} ${f(anatomy.kneeY + 12)} ${f(slitApex.x)} ${f(slitApex.y)}
      Q ${f(slitApex.x - 2)} ${f(anatomy.kneeY + 18)} ${f(slitL.x)} ${f(slitL.y)}
      Q ${f(lerp(bl.x, slitL.x, 0.5))} ${f(hemY + 6)} ${f(bl.x)} ${f(bl.y)}
      C ${f(bl.x - 2)} ${f(anatomy.kneeY - 12)}, ${f(hL - 6)} ${f(hY + 16)}, ${f(wL - 1)} ${f(wY + 5)}`;

    const frontSvg = `
      <g data-block="hem-pipaColumnHem">
        ${renderSeamlessTailoredPath(skirtD, skirtOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <!-- 延续上身琵琶襟弧线的垂坠暗折缝与极细对比滚边 -->
        <path d="M ${f(waistCenter.x + 12)} ${f(wY + 6)} Q ${f(hipCenter.x + 15)} ${f(hY + 46)} ${f(slitApex.x)} ${f(slitApex.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.65" opacity="0.82"/>
        <path d="M ${f(waistCenter.x + 12)} ${f(wY + 6)} Q ${f(hipCenter.x + 15)} ${f(hY + 46)} ${f(slitApex.x)} ${f(slitApex.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.65" opacity="0.85"/>
        <path d="M ${f(hipCenter.x - 14)} ${f(hY + 34)} Q ${f(bl.x + 12)} ${f(anatomy.kneeY + 18)} ${f(bl.x + 10)} ${f(bl.y - 14)}"
              fill="none" stroke="${cw.primaryLight}" stroke-width="1.15" opacity="0.34"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 15. 新中式高腰九分烟管裤 + 过臀侧开叉长比甲下摆（cigaretteTrousers） ----------
  if (hemId === 'cigaretteTrousers') {
    const vestY = anatomy.crotchY + 46;
    const vestOutL = applyHemWindFfd({ x: hL - 6, y: vestY }, wY, 130, windSway, 14);
    const vestOutR = applyHemWindFfd({ x: hR + 6, y: vestY }, wY, 130, windSway, 14);
    const vestInR = applyHemWindFfd({ x: waistCenter.x + 12, y: vestY + 3 }, wY, 130, windSway, 12);

    const backSvg = `
      <g data-block="hem-vestBack">
        <path d="M ${f(wL - 1)} ${f(wY + 5)} L ${f(wR + 1)} ${f(wY + 5)}
                 C ${f(hR + 6)} ${f(hY + 14)}, ${f(vestOutR.x + 1)} ${f(vestY - 22)}, ${f(vestOutR.x - 1)} ${f(vestOutR.y - 2)}
                 L ${f(vestOutL.x + 1)} ${f(vestOutL.y - 2)}
                 C ${f(vestOutL.x - 1)} ${f(vestY - 22)}, ${f(hL - 6)} ${f(hY + 14)}, ${f(wL - 1)} ${f(wY + 5)} Z"
              fill="${cw.lining}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
      </g>
    `;

    // 长比甲前片过臀下摆（开放顶边无缝接续上衣 bodice，右侧保留优雅利落侧斜缝）
    const vestFlapD = `M ${f(wL - 1)} ${f(wY + 6)} L ${f(wR + 1)} ${f(wY + 6)}
      C ${f(hR + 5)} ${f(hY + 14)}, ${f(vestOutR.x + 1)} ${f(vestY - 24)}, ${f(vestOutR.x)} ${f(vestOutR.y)}
      L ${f(vestInR.x + 4)} ${f(vestInR.y)}
      L ${f(vestOutL.x)} ${f(vestOutL.y)}
      C ${f(vestOutL.x - 1)} ${f(vestY - 24)}, ${f(hL - 5)} ${f(hY + 14)}, ${f(wL - 1)} ${f(wY + 6)} Z`;
    const vestFlapOpenStroke = `M ${f(wR + 1)} ${f(wY + 6)}
      C ${f(hR + 5)} ${f(hY + 14)}, ${f(vestOutR.x + 1)} ${f(vestY - 24)}, ${f(vestOutR.x)} ${f(vestOutR.y)}
      L ${f(vestInR.x + 4)} ${f(vestInR.y)}
      L ${f(vestOutL.x)} ${f(vestOutL.y)}
      C ${f(vestOutL.x - 1)} ${f(vestY - 24)}, ${f(hL - 5)} ${f(hY + 14)}, ${f(wL - 1)} ${f(wY + 6)}`;

    const frontSvg = `
      <g data-block="hem-cigaretteTrousers">
        ${renderTailoredTrousersSvg({
          rig,
          cw,
          pantFill: cw.secondary,
          ink,
          sw,
          style: 'cigarette',
          showWaistband: false,
        })}
        <!-- 改良长比甲过臀下摆柔和落影 + 叠片本体 -->
        <path d="M ${f(vestOutL.x + 2)} ${f(vestOutL.y)} L ${f(vestOutR.x - 2)} ${f(vestOutR.y)} L ${f(vestOutR.x - 3)} ${f(vestOutR.y + 6)} L ${f(vestOutL.x + 3)} ${f(vestOutL.y + 6)} Z"
              fill="#141210" opacity="0.16"/>
        ${renderSeamlessTailoredPath(vestFlapD, vestFlapOpenStroke, sh.primaryFill, ink, sw, sh.textureOverlayFill)}
        <!-- 延续大襟双镶条滚边至比甲下摆角 -->
        <path d="M ${f(waistCenter.x + 12)} ${f(wY + 6)} L ${f(vestInR.x)} ${f(vestInR.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M ${f(waistCenter.x + 12)} ${f(wY + 6)} L ${f(vestInR.x)} ${f(vestInR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="0.75" stroke-linecap="round" opacity="0.86"/>
      </g>
    `;
    return { backSvg, frontSvg };
  }

  // ---------- 16. 米兰丝绒歌剧高开叉大拖摆（operaSlitHem：一体无缝腰身过渡） ----------
  const hemY = 582;
  const bl = applyHemWindFfd({ x: Math.min(hL - 36, legSpanL - 16) - flare * 0.5, y: hemY }, wY, 305, windSway, 32);
  const br = applyHemWindFfd({ x: Math.max(hR + 36, legSpanR + 16) + flare * 0.5, y: hemY }, wY, 305, windSway, 32);
  const slitApex: Vec2 = { x: hipCenter.x + 11, y: anatomy.crotchY + 30 };
  const slitR = applyHemWindFfd({ x: Math.max(anatomy.rightAnkle.x + 20, hipCenter.x + 42), y: hemY - 12 }, wY, 305, windSway, 28);

  const backSvg = `
    <g data-block="hem-operaBack">
      <path d="M ${f(wL)} ${f(wY + 6)} L ${f(wR)} ${f(wY + 6)}
               L ${f(br.x - 2)} ${f(br.y + 4)}
               Q ${f(hipCenter.x + windSway * 16)} ${f(hemY + 15)} ${f(bl.x + 2)} ${f(bl.y + 4)} Z"
            fill="${cw.lining}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    </g>
  `;
  const frontD = `M ${f(wL - 2)} ${f(wY + 6)} L ${f(wR + 2)} ${f(wY + 6)}
    C ${f(hR + 14)} ${f(hY + 28)}, ${f(br.x + 4)} ${f(hemY - 76)}, ${f(br.x)} ${f(br.y)}
    L ${f(slitR.x)} ${f(slitR.y)}
    Q ${f(hipCenter.x + 22)} ${f(anatomy.kneeY - 30)} ${f(slitApex.x)} ${f(slitApex.y)}
    Q ${f(hipCenter.x - 4)} ${f(anatomy.kneeY)} ${f(lerp(bl.x, slitApex.x, 0.22))} ${f(bl.y + 4)}
    L ${f(bl.x)} ${f(bl.y)}
    C ${f(bl.x - 4)} ${f(hemY - 76)}, ${f(hL - 14)} ${f(hY + 28)}, ${f(wL - 2)} ${f(wY + 6)} Z`;
  const frontOpenStroke = `M ${f(wR + 2)} ${f(wY + 6)}
    C ${f(hR + 14)} ${f(hY + 28)}, ${f(br.x + 4)} ${f(hemY - 76)}, ${f(br.x)} ${f(br.y)}
    L ${f(slitR.x)} ${f(slitR.y)}
    Q ${f(hipCenter.x + 22)} ${f(anatomy.kneeY - 30)} ${f(slitApex.x)} ${f(slitApex.y)}
    Q ${f(hipCenter.x - 4)} ${f(anatomy.kneeY)} ${f(lerp(bl.x, slitApex.x, 0.22))} ${f(bl.y + 4)}
    L ${f(bl.x)} ${f(bl.y)}
    C ${f(bl.x - 4)} ${f(hemY - 76)}, ${f(hL - 14)} ${f(hY + 28)}, ${f(wL - 2)} ${f(wY + 6)}`;
  const frontSvg = `
    <g data-block="hem-operaFront">
      ${renderSeamlessTailoredPath(frontD, frontOpenStroke, sh.primaryFill, ink, sw, null)}
    </g>
  `;
  return { backSvg, frontSvg };
}

/**
 * ============================================================================
 * 机制 A · 积木 4：刚性高定五金与工艺件（renderCoutureAccents）
 * ============================================================================
 * 所有金属扣具、腰链、胸针、珍珠长链采用金属高光渐变（sh.metalFill），
 * 始终保持刚性锐度不变形；长飘带与流苏尾端接入机制 B 柔体微风 FFD。
 */
export function renderCoutureAccents(
  bodiceId: BodiceBlockId,
  rig: SolvedTryOnRig,
  cw: GarmentColorway,
  sh: FabricShaderRefs
): string {
  const { anatomy, waistCenter, chestCenter, neckBase, windSway } = rig;
  const ink = cw.ink;
  const wL = waistCenter.x - anatomy.waistHalfW - 2;
  const wR = waistCenter.x + anatomy.waistHalfW + 2;
  const wY = anatomy.waistY;

  // 辅助计算胸至腰段 S 形中轴横坐标，确保双排扣与单排扣严格贴合超模 S 曲线
  const spineX = (y: number): number => {
    const t = Math.max(0, Math.min(1, (y - anatomy.chestY) / Math.max(1, wY - anatomy.chestY)));
    return lerp(chestCenter.x, waistCenter.x, t);
  };

  if (bodiceId === 'capeTrench') {
    const tailTip = applyHemWindFfd({ x: waistCenter.x - 18, y: wY + 62 }, wY, 85, windSway, 18);
    const buttons = [anatomy.chestY + 22, anatomy.chestY + 37, wY - 9].map((by) => {
      const cx = spineX(by);
      return `
        <circle cx="${f(cx - 8.5)}" cy="${f(by)}" r="2.4" fill="${cw.secondary}" stroke="${ink}" stroke-width="0.85"/>
        <circle cx="${f(cx + 8.5)}" cy="${f(by)}" r="2.4" fill="${cw.secondary}" stroke="${ink}" stroke-width="0.85"/>
      `;
    });
    return `
      <g data-block="accents-capeTrench">
        ${buttons.join('')}
        <!-- 腰带柔影 + 高定皮腰带 + 金属日字扣 -->
        <path d="M ${f(wL)} ${f(wY + 5)} Q ${f(waistCenter.x)} ${f(wY + 10)} ${f(wR)} ${f(wY + 5)} L ${f(wR)} ${f(wY + 9)} Q ${f(waistCenter.x)} ${f(wY + 13)} ${f(wL)} ${f(wY + 9)} Z" fill="#1E1815" opacity="0.16"/>
        <path d="M ${f(wL)} ${f(wY - 4)} Q ${f(waistCenter.x)} ${f(wY - 1)} ${f(wR)} ${f(wY - 4)} L ${f(wR)} ${f(wY + 5)} Q ${f(waistCenter.x)} ${f(wY + 8)} ${f(wL)} ${f(wY + 5)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x - 6)} ${f(wY + 4)} Q ${f(waistCenter.x - 13)} ${f(wY + 34)} ${f(tailTip.x)} ${f(tailTip.y)}
                 L ${f(tailTip.x + 7)} ${f(tailTip.y - 3)} Q ${f(waistCenter.x - 4)} ${f(wY + 32)} ${f(waistCenter.x + 1)} ${f(wY + 4)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>
        <rect x="${f(waistCenter.x - 6)}" y="${f(wY - 5)}" width="12" height="11" rx="2" fill="${sh.metalFill}" stroke="${ink}" stroke-width="1.05"/>
        <rect x="${f(waistCenter.x - 2.6)}" y="${f(wY - 2)}" width="5.2" height="5" rx="1" fill="${cw.primary}"/>
      </g>
    `;
  }

  if (bodiceId === 'cashmereWrap') {
    const tieL = applyHemWindFfd({ x: waistCenter.x - 22, y: wY + 72 }, wY, 95, windSway, 20);
    const tieR = applyHemWindFfd({ x: waistCenter.x + 12, y: wY + 86 }, wY, 105, windSway, 22);
    return `
      <g data-block="accents-cashmereWrap">
        <path d="M ${f(wL - 1)} ${f(wY - 4)} Q ${f(waistCenter.x)} ${f(wY)} ${f(wR + 1)} ${f(wY - 4)} L ${f(wR + 1)} ${f(wY + 6)} Q ${f(waistCenter.x)} ${f(wY + 9)} ${f(wL - 1)} ${f(wY + 6)} Z"
              fill="${sh.highlightFill}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x - 4)} ${f(wY + 4)} Q ${f(waistCenter.x - 14)} ${f(wY + 40)} ${f(tieL.x)} ${f(tieL.y)} L ${f(tieL.x + 9)} ${f(tieL.y - 3)} Q ${f(waistCenter.x - 4)} ${f(wY + 38)} ${f(waistCenter.x + 3)} ${f(wY + 4)} Z"
              fill="${sh.primaryFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x + 2)} ${f(wY + 4)} Q ${f(waistCenter.x + 10)} ${f(wY + 48)} ${f(tieR.x)} ${f(tieR.y)} L ${f(tieR.x - 9)} ${f(tieR.y - 3)} Q ${f(waistCenter.x + 1)} ${f(wY + 44)} ${f(waistCenter.x - 3)} ${f(wY + 4)} Z"
              fill="${sh.highlightFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <ellipse cx="${f(waistCenter.x)}" cy="${f(wY + 2)}" rx="6.5" ry="5.5" fill="${sh.highlightFill}" stroke="${ink}" stroke-width="1.05"/>
      </g>
    `;
  }

  if (bodiceId === 'houndstoothCoat') {
    const btns = [anatomy.chestY + 20, wY - 8, wY + 12];
    return `
      <g data-block="accents-houndstoothCoat">
        ${btns
          .map((y) => {
            const cx = spineX(y);
            return `
              <circle cx="${f(cx - 9.5)}" cy="${f(y)}" r="2.8" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.9"/>
              <circle cx="${f(cx + 9.5)}" cy="${f(y)}" r="2.8" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.9"/>
            `;
          })
          .join('')}
        <circle cx="${f(chestCenter.x - 18)}" cy="${f(anatomy.chestY - 2)}" r="3.4" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.9"/>
      </g>
    `;
  }

  if (bodiceId === 'barNewLook') {
    const b1Y = anatomy.chestY + 24;
    const b2Y = anatomy.chestY + 40;
    return `
      <g data-block="accents-barNewLook">
        <!-- 精致细皮腰带 + 镀金圆扣 + 珍珠耳饰感颈链 -->
        <path d="M ${f(neckBase.x - 9)} ${f(anatomy.neckBaseY + 3)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 11)} ${f(neckBase.x + 9)} ${f(anatomy.neckBaseY + 3)}"
              fill="none" stroke="#FFF9EE" stroke-width="2.2" stroke-dasharray="1.2 3.2" stroke-linecap="round"/>
        <path d="M ${f(wL)} ${f(wY - 2)} Q ${f(waistCenter.x)} ${f(wY + 1)} ${f(wR)} ${f(wY - 2)} L ${f(wR)} ${f(wY + 3.5)} Q ${f(waistCenter.x)} ${f(wY + 6.5)} ${f(wL)} ${f(wY + 3.5)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="1"/>
        <circle cx="${f(waistCenter.x)}" cy="${f(wY + 2)}" r="4.2" fill="${sh.metalFill}" stroke="${ink}" stroke-width="1"/>
        <circle cx="${f(spineX(b1Y))}" cy="${f(b1Y)}" r="2.3" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.85"/>
        <circle cx="${f(spineX(b2Y))}" cy="${f(b2Y)}" r="2.3" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.85"/>
      </g>
    `;
  }

  if (bodiceId === 'milanPowerSuit') {
    return `
      <g data-block="accents-milanPowerSuit">
        <!-- 极简大女主细金属腰链与菱形扣 -->
        <path d="M ${f(wL)} ${f(wY + 2)} Q ${f(waistCenter.x)} ${f(wY + 10)} ${f(wR)} ${f(wY + 2)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.8" stroke-dasharray="3 2" stroke-linecap="round"/>
        <polygon points="${f(waistCenter.x)},${f(wY - 4)} ${f(waistCenter.x + 5)},${f(wY + 2)} ${f(waistCenter.x)},${f(wY + 8)} ${f(waistCenter.x - 5)},${f(wY + 2)}"
                 fill="${sh.metalFill}" stroke="${ink}" stroke-width="1"/>
        <!-- 锁骨细金锁骨链 -->
        <path d="M ${f(neckBase.x - 8)} ${f(anatomy.neckBaseY + 6)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 22)} ${f(neckBase.x + 8)} ${f(anatomy.neckBaseY + 6)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.15"/>
        <circle cx="${f(neckBase.x)}" cy="${f(anatomy.neckBaseY + 16)}" r="2.1" fill="${sh.metalFill}"/>
      </g>
    `;
  }

  if (bodiceId === 'organzaTiered') {
    return `
      <g data-block="accents-organzaTiered">
        <!-- 高定细钻星点腰带 -->
        <path d="M ${f(wL)} ${f(wY + 2)} Q ${f(waistCenter.x)} ${f(wY + 6)} ${f(wR)} ${f(wY + 2)}"
              fill="none" stroke="${cw.accent}" stroke-width="2.4" stroke-dasharray="1.4 3.5" stroke-linecap="round"/>
        <circle cx="${f(waistCenter.x)}" cy="${f(wY + 4)}" r="4.2" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.9"/>
      </g>
    `;
  }

  if (bodiceId === 'orientalCloak' || bodiceId === 'modernCheongsam') {
    const knots =
      bodiceId === 'modernCheongsam'
        ? [
            { x: neckBase.x, y: anatomy.neckBaseY + 2 },
            { x: chestCenter.x + 13, y: anatomy.chestY - 12 },
            { x: chestCenter.x + 21, y: anatomy.chestY - 1 },
          ]
        : [
            { x: chestCenter.x + 18, y: anatomy.chestY + 4 },
            { x: chestCenter.x + 20, y: anatomy.chestY + 24 },
          ];
    const tassel1 = applyHemWindFfd({ x: waistCenter.x + 13, y: wY + 66 }, wY, 82, windSway, 18);
    const tassel2 = applyHemWindFfd({ x: waistCenter.x + 19, y: wY + 56 }, wY, 74, windSway, 15);
    return `
      <g data-block="accents-${bodiceId}">
        ${knots
          .map(
            (k) => `
            <line x1="${f(k.x - 4.5)}" y1="${f(k.y)}" x2="${f(k.x + 4.5)}" y2="${f(k.y)}" stroke="${cw.accent}" stroke-width="1.55" stroke-linecap="round"/>
            <circle cx="${f(k.x)}" cy="${f(k.y)}" r="1.9" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.75"/>
          `
          )
          .join('')}
        ${
          bodiceId === 'orientalCloak'
            ? `
              <!-- 宋制雕花镂空玉环平安扣 + 双丝穗禁步流苏（紧贴马面裙头自然垂落） -->
              <circle cx="${f(waistCenter.x + 15)}" cy="${f(wY + 14)}" r="4.6" fill="${cw.lining}" stroke="${cw.accent}" stroke-width="1.6"/>
              <circle cx="${f(waistCenter.x + 15)}" cy="${f(wY + 14)}" r="1.7" fill="${cw.primary}"/>
              <path d="M ${f(waistCenter.x + 14)} ${f(wY + 19)} Q ${f(waistCenter.x + 15)} ${f(wY + 42)} ${f(tassel1.x)} ${f(tassel1.y)}"
                    fill="none" stroke="${cw.accent}" stroke-width="1.65" stroke-linecap="round"/>
              <path d="M ${f(waistCenter.x + 16.5)} ${f(wY + 19)} Q ${f(waistCenter.x + 18)} ${f(wY + 38)} ${f(tassel2.x)} ${f(tassel2.y)}"
                    fill="none" stroke="${cw.lining}" stroke-width="1.25" stroke-linecap="round" opacity="0.88"/>
            `
            : ''
        }
      </g>
    `;
  }

  if (bodiceId === 'bambooMandarinSuit') {
    const clasps = [
      { x: chestCenter.x + 8, y: anatomy.chestY - 12 },
      { x: chestCenter.x + 14, y: anatomy.chestY + 10 },
      { x: waistCenter.x + 12, y: wY - 4 },
    ];
    return `
      <g data-block="accents-bambooMandarinSuit">
        <!-- 极简建筑感竹节金盘扣（保持斜襟完整利落，绝不横切腰线） -->
        ${clasps
          .map(
            (c) => `
            <line x1="${f(c.x - 5.5)}" y1="${f(c.y)}" x2="${f(c.x + 5.5)}" y2="${f(c.y)}" stroke="${cw.accent}" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="${f(c.x - 2.4)}" cy="${f(c.y)}" r="1.35" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.6"/>
            <circle cx="${f(c.x + 2.4)}" cy="${f(c.y)}" r="1.35" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.6"/>
          `
          )
          .join('')}
      </g>
    `;
  }

  if (bodiceId === 'dunhuangPiboGown') {
    const ribbonL = applyHemWindFfd({ x: waistCenter.x - 16, y: wY + 116 }, wY, 130, windSway, 26);
    const ribbonR = applyHemWindFfd({ x: waistCenter.x + 18, y: wY + 128 }, wY, 140, windSway, 28);
    return `
      <g data-block="accents-dunhuangPiboGown">
        <!-- 敦煌细金珠玉璎珞项饰 -->
        <path d="M ${f(neckBase.x - 12)} ${f(anatomy.neckBaseY + 5)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 17)} ${f(neckBase.x + 12)} ${f(anatomy.neckBaseY + 5)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x - 9)} ${f(anatomy.neckBaseY + 8)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 23)} ${f(neckBase.x + 9)} ${f(anatomy.neckBaseY + 8)}"
              fill="none" stroke="${cw.lining}" stroke-width="1.4" stroke-dasharray="1.1 3.0" stroke-linecap="round"/>
        <circle cx="${f(neckBase.x)}" cy="${f(anatomy.neckBaseY + 19)}" r="2.2" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.65"/>
        <!-- 织金高腰莲花扣 + 飘逸丝绸宫绦 -->
        <polygon points="${f(waistCenter.x)},${f(wY - 9)} ${f(waistCenter.x + 5)},${f(wY - 2)} ${f(waistCenter.x)},${f(wY + 5)} ${f(waistCenter.x - 5)},${f(wY - 2)}"
                 fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.85"/>
        <path d="M ${f(waistCenter.x - 2)} ${f(wY + 4)} Q ${f(waistCenter.x - 10)} ${f(wY + 58)} ${f(ribbonL.x)} ${f(ribbonL.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="2.0" stroke-linecap="round" opacity="0.9"/>
        <path d="M ${f(waistCenter.x + 2)} ${f(wY + 4)} Q ${f(waistCenter.x + 11)} ${f(wY + 64)} ${f(ribbonR.x)} ${f(ribbonR.y)}"
              fill="none" stroke="${cw.lining}" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
      </g>
    `;
  }

  if (bodiceId === 'inkRobeEnsemble') {
    const cordL = applyHemWindFfd({ x: waistCenter.x - 8, y: wY + 84 }, wY, 100, windSway, 18);
    const cordR = applyHemWindFfd({ x: waistCenter.x + 6, y: wY + 96 }, wY, 110, windSway, 20);
    return `
      <g data-block="accents-inkRobeEnsemble">
        <!-- 仅系于对襟中缝内侧的墨玉佩与垂丝绦（绝不横跨破坏外层长褙子通体垂坠线条） -->
        <path d="M ${f(waistCenter.x - 5.5)} ${f(wY + 5.5)} Q ${f(waistCenter.x)} ${f(wY + 7.5)} ${f(waistCenter.x + 5.5)} ${f(wY + 5.5)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.35" stroke-linecap="round"/>
        <circle cx="${f(waistCenter.x)}" cy="${f(wY + 7.5)}" r="3.4" fill="${cw.secondary}" stroke="${cw.accent}" stroke-width="1.15"/>
        <path d="M ${f(waistCenter.x - 1)} ${f(wY + 11)} Q ${f(waistCenter.x - 6)} ${f(wY + 46)} ${f(cordL.x)} ${f(cordL.y)}"
              fill="none" stroke="${cw.secondary}" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M ${f(waistCenter.x + 1)} ${f(wY + 11)} Q ${f(waistCenter.x + 5)} ${f(wY + 50)} ${f(cordR.x)} ${f(cordR.y)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.15" stroke-linecap="round" opacity="0.86"/>
      </g>
    `;
  }

  if (bodiceId === 'pleatedGown') {
    const sashL = applyHemWindFfd({ x: waistCenter.x - 24, y: wY + 96 }, wY, 115, windSway, 24);
    const sashR = applyHemWindFfd({ x: waistCenter.x + 16, y: wY + 110 }, wY, 125, windSway, 26);
    return `
      <g data-block="accents-pleatedGown">
        <path d="M ${f(waistCenter.x - 3)} ${f(wY + 4)} Q ${f(waistCenter.x - 16)} ${f(wY + 48)} ${f(sashL.x)} ${f(sashL.y)} L ${f(sashL.x + 8)} ${f(sashL.y - 4)} Q ${f(waistCenter.x - 6)} ${f(wY + 46)} ${f(waistCenter.x + 2)} ${f(wY + 4)} Z"
              fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x + 3)} ${f(wY + 4)} Q ${f(waistCenter.x + 12)} ${f(wY + 54)} ${f(sashR.x)} ${f(sashR.y)} L ${f(sashR.x - 8)} ${f(sashR.y - 4)} Q ${f(waistCenter.x + 4)} ${f(wY + 52)} ${f(waistCenter.x - 1)} ${f(wY + 4)} Z"
              fill="${sh.shadowFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <polygon points="${f(waistCenter.x)},${f(wY - 6)} ${f(waistCenter.x + 6)},${f(wY + 1)} ${f(waistCenter.x)},${f(wY + 8)} ${f(waistCenter.x - 6)},${f(wY + 1)}"
                 fill="${sh.metalFill}" stroke="${ink}" stroke-width="1"/>
      </g>
    `;
  }

  if (bodiceId === 'parisTweed') {
    const btnY = [anatomy.chestY - 8, anatomy.chestY + 14, anatomy.chestY + 36, wY + 4];
    return `
      <g data-block="accents-parisTweed">
        <!-- 双层山茶花珍珠长链 -->
        <path d="M ${f(neckBase.x - 10)} ${f(anatomy.neckBaseY + 6)} Q ${f(neckBase.x)} ${f(anatomy.neckBaseY + 20)} ${f(neckBase.x + 10)} ${f(anatomy.neckBaseY + 6)}"
              fill="none" stroke="#FFF9EE" stroke-width="2.1" stroke-dasharray="1 3.4" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x - 11)} ${f(anatomy.neckBaseY + 8)} Q ${f(chestCenter.x)} ${f(anatomy.chestY + 20)} ${f(neckBase.x + 11)} ${f(anatomy.neckBaseY + 8)}"
              fill="none" stroke="${cw.accent}" stroke-width="1.3" stroke-dasharray="1.2 3.8" stroke-linecap="round"/>
        ${btnY
          .map(
            (y) =>
              `<circle cx="${f(spineX(y) - 6.5)}" cy="${f(y)}" r="2.5" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.9"/>`
          )
          .join('')}
        <circle cx="${f(wL + 8)}" cy="${f(wY + 4.5)}" r="2.0" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.8"/>
        <circle cx="${f(wR - 8)}" cy="${f(wY + 4.5)}" r="2.0" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.8"/>
      </g>
    `;
  }

  if (bodiceId === 'silkKimono') {
    const tieL = applyHemWindFfd({ x: waistCenter.x - 20, y: wY + 78 }, wY, 95, windSway, 20);
    const tieR = applyHemWindFfd({ x: waistCenter.x + 4, y: wY + 90 }, wY, 105, windSway, 22);
    return `
      <g data-block="accents-silkKimono">
        <path d="M ${f(waistCenter.x - 8)} ${f(wY + 10)} Q ${f(waistCenter.x - 16)} ${f(wY + 42)} ${f(tieL.x)} ${f(tieL.y)} L ${f(tieL.x + 8)} ${f(tieL.y - 4)} Q ${f(waistCenter.x - 8)} ${f(wY + 40)} ${f(waistCenter.x - 2)} ${f(wY + 10)} Z"
              fill="${sh.metalFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x - 2)} ${f(wY + 10)} Q ${f(waistCenter.x + 2)} ${f(wY + 48)} ${f(tieR.x)} ${f(tieR.y)} L ${f(tieR.x - 8)} ${f(tieR.y - 3)} Q ${f(waistCenter.x - 4)} ${f(wY + 46)} ${f(waistCenter.x - 6)} ${f(wY + 10)} Z"
              fill="${sh.metalFill}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <rect x="${f(waistCenter.x - 10)}" y="${f(wY - 1)}" width="12" height="10" rx="3" fill="${sh.metalFill}" stroke="${ink}" stroke-width="1.05"/>
      </g>
    `;
  }

  if (bodiceId === 'xiangyunshaCoat') {
    const sashEnd = applyHemWindFfd({ x: waistCenter.x + 15, y: wY + 56 }, wY, 80, windSway, 16);
    return `
      <g data-block="accents-xiangyunshaCoat">
        <!-- 同色香云纱束腰带 + 极简古铜玉方扣（克制内敛，无喧宾夺主金属链） -->
        <path d="M ${f(wL - 2)} ${f(wY + 5)} Q ${f(waistCenter.x)} ${f(wY + 8.5)} ${f(wR + 2)} ${f(wY + 5)}
                 L ${f(wR + 2)} ${f(wY + 9.5)} Q ${f(waistCenter.x)} ${f(wY + 13)} ${f(wL - 2)} ${f(wY + 9.5)} Z"
              fill="#14110F" opacity="0.18"/>
        <path d="M ${f(wL - 2)} ${f(wY - 3)} Q ${f(waistCenter.x)} ${f(wY + 0.5)} ${f(wR + 2)} ${f(wY - 3)}
                 L ${f(wR + 2)} ${f(wY + 5.5)} Q ${f(waistCenter.x)} ${f(wY + 9)} ${f(wL - 2)} ${f(wY + 5.5)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="1.0" stroke-linejoin="round"/>
        <path d="M ${f(waistCenter.x + 8)} ${f(wY + 4)} Q ${f(waistCenter.x + 13)} ${f(wY + 28)} ${f(sashEnd.x)} ${f(sashEnd.y)}
                 L ${f(sashEnd.x + 6.5)} ${f(sashEnd.y - 3)} Q ${f(waistCenter.x + 18)} ${f(wY + 28)} ${f(waistCenter.x + 14)} ${f(wY + 4)} Z"
              fill="${cw.secondary}" stroke="${ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <rect x="${f(waistCenter.x + 6)}" y="${f(wY - 4)}" width="11" height="9.5" rx="1.6" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.95"/>
        <rect x="${f(waistCenter.x + 8.8)}" y="${f(wY - 1.2)}" width="5.4" height="4" rx="0.8" fill="${cw.primary}"/>
      </g>
    `;
  }

  if (bodiceId === 'celadonPipaGown') {
    const pipaClasps = [
      { x: neckBase.x, y: anatomy.neckBaseY + 2 },
      { x: chestCenter.x + 11, y: anatomy.chestY - 9 },
      { x: chestCenter.x + 17, y: anatomy.chestY + 7 },
    ];
    return `
      <g data-block="accents-celadonPipaGown">
        <!-- 沿琵琶弧线排列的 3 枚极细真丝一字微金盘扣 -->
        ${pipaClasps
          .map(
            (c) => `
            <line x1="${f(c.x - 4.2)}" y1="${f(c.y)}" x2="${f(c.x + 4.2)}" y2="${f(c.y)}" stroke="${cw.accent}" stroke-width="1.4" stroke-linecap="round"/>
            <circle cx="${f(c.x)}" cy="${f(c.y)}" r="1.6" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.65"/>
          `
          )
          .join('')}
        <!-- 右侧腰缝点缀极简白玉条形别扣 -->
        <rect x="${f(waistCenter.x + 9.5)}" y="${f(wY + 1)}" width="5.5" height="9" rx="2.2" fill="${cw.lining}" stroke="${cw.accent}" stroke-width="1.1"/>
      </g>
    `;
  }

  if (bodiceId === 'pipedMandarinVest') {
    const clasps = [
      { x: neckBase.x, y: anatomy.neckBaseY + 2 },
      { x: chestCenter.x + 10, y: anatomy.chestY - 6 },
      { x: chestCenter.x + 12, y: anatomy.chestY + 14 },
    ];
    return `
      <g data-block="accents-pipedMandarinVest">
        <!-- 大襟直排微型嵌玉盘扣 + 温润珍珠微坠 -->
        ${clasps
          .map(
            (c) => `
            <line x1="${f(c.x - 4.5)}" y1="${f(c.y)}" x2="${f(c.x + 4.5)}" y2="${f(c.y)}" stroke="${cw.accent}" stroke-width="1.45" stroke-linecap="round"/>
            <circle cx="${f(c.x - 1.8)}" cy="${f(c.y)}" r="1.25" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.6"/>
            <circle cx="${f(c.x + 1.8)}" cy="${f(c.y)}" r="1.25" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.6"/>
          `
          )
          .join('')}
        <circle cx="${f(waistCenter.x + 12)}" cy="${f(wY + 5)}" r="2.6" fill="${cw.lining}" stroke="${cw.accent}" stroke-width="1.05"/>
      </g>
    `;
  }

  // velvetOpera：高定珠宝搭扣与水钻胸针
  return `
    <g data-block="accents-velvetOpera">
      <circle cx="${f(waistCenter.x)}" cy="${f(wY - 4)}" r="7.2" fill="${sh.metalFill}" stroke="${ink}" stroke-width="1.1"/>
      <circle cx="${f(waistCenter.x)}" cy="${f(wY - 4)}" r="3.4" fill="${cw.lining}" stroke="${ink}" stroke-width="0.9"/>
      <circle cx="${f(chestCenter.x - 12)}" cy="${f(anatomy.chestY + 2)}" r="2.8" fill="${sh.metalFill}" stroke="${ink}" stroke-width="0.85"/>
    </g>
  `;
}
