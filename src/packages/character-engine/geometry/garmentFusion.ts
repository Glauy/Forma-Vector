import { hasSleevedGarmentOnArm } from '../core/capabilities';
import { buildSegmentedLimbPaths } from '../core/rig';
import type { Point2D } from '../types';

export interface OpenPanelShoulderSideResult {
  shoulderCap: Point2D;
  shoulderApex: Point2D;
  underarmEntry: Point2D;
  armpitPivot: Point2D;
  underarmCreasePath: string;
}

/**
 * 开襟外套/夹克前片专用的动态肩袖交界求解器（复用 `solveDynamicShoulderSide` 内核，避免多画风重复书写控制点）。
 */
export function solveOpenPanelShoulderSide(params: {
  side: 'left' | 'right';
  neckEdge: Point2D;
  shoulder: Point2D;
  elbow: Point2D;
  baseShoulderTopY: number;
  chestEdgeX: number;
  chestY: number;
  armFront: boolean;
  shoulderOutset?: number;
  baseArmpitDrop?: number;
}): OpenPanelShoulderSideResult {
  const {
    side,
    neckEdge,
    shoulder,
    elbow,
    baseShoulderTopY,
    chestEdgeX,
    chestY,
    armFront,
    shoulderOutset = 2.6,
    baseArmpitDrop = 16,
  } = params;

  const elevation = computeArmElevation(shoulder, elbow, side);
  const solved = solveDynamicShoulderSide({
    side,
    neckEdge,
    shoulder,
    baseShoulderY: baseShoulderTopY,
    chestEdgeX,
    chestY,
    elevation,
    shoulderOutset,
    baseArmpitDrop,
  });

  return {
    shoulderCap: solved.trapeziusCtrl,
    shoulderApex: solved.shoulderTop,
    underarmEntry: {
      x: lerp(solved.shoulderTop.x, solved.armpitPivot.x, 0.35),
      y: lerp(solved.shoulderTop.y, solved.armpitPivot.y, 0.65),
    },
    armpitPivot: solved.armpitPivot,
    underarmCreasePath: armFront ? '' : solved.armpitCreasePath,
  };
}


/**
 * 手臂抬举与外展运动学描述（由肩/肘真实骨骼坐标实时计算，零硬编码姿势判断）。
 */
export interface ArmElevationMetrics {
  /** 手臂向身体外侧张开比例（0 = 贴身下垂，1 = 大幅外展） */
  abductionRatio: number;
  /** 手臂向上抬升比例（0 = 下垂或微抬，1 = 抬高过肩如撩发/扶颈） */
  liftRatio: number;
  /** 综合袖窿形变权重（同时响应外展与上抬，用于驱动动态肩线与腋下收敛） */
  armholeLift: number;
  /** 上臂方向单位向量与法向（shoulder -> elbow） */
  ux: number;
  uy: number;
  nx: number;
  ny: number;
}

export interface DynamicShoulderSideResult {
  /** 贴合肩斜坡与三角肌顶端的肩点 */
  shoulderTop: Point2D;
  /** 随手臂抬举动态内收并上移的腋窝锚点（彻底消除悬空方肩角与腋下三角缺口） */
  armpitPivot: Point2D;
  /** 肩颈交界处上斜方肌弧线控制点 */
  trapeziusCtrl: Point2D;
  /** 胸廓侧壁向腋窝过渡的曲线控制点 */
  chestJoinCtrl: Point2D;
  /** 腋下自然折痕线（仅在需要表达袖窿折叠时渲染） */
  armpitCreasePath: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * 计算单侧上臂当前的外展与上抬强度。
 * 用于指导躯干肩廓形变与袖窿曲线自适应，保证任意预设或参考图提取姿势下肩袖贴合自然。
 */
export function computeArmElevation(
  shoulder: Point2D,
  elbow: Point2D,
  side: 'left' | 'right'
): ArmElevationMetrics {
  const dx = elbow.x - shoulder.x;
  const dy = elbow.y - shoulder.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  // 外侧方向分量（左臂向左 -x 为正，右臂向右 +x 为正）
  const outX = side === 'left' ? -ux : ux;
  // 向上抬举分量（+1 = 垂直向上，0 = 水平平举，-1 = 垂直向下）
  const upY = -uy;

  const abductionRatio = clamp((outX - 0.14) / 0.72, 0, 1);
  const liftRatio = clamp((upY + 0.38) / 0.92, 0, 1);
  const armholeLift = clamp(Math.max(liftRatio, abductionRatio * 0.45), 0, 1);

  return {
    abductionRatio,
    liftRatio,
    armholeLift,
    ux,
    uy,
    nx,
    ny,
  };
}

/**
 * 动态求解服装/素体单侧肩顶与腋窝袖窿控制点。
 *
 * 解决痛点：
 *  1. 传统静态立绘硬编码 `lShY + 17` 向下垂坠的肩角，在抬臂（扶颈/撩发/勾腿）时会在腋下刺出三角形空隙；
 *  2. 本解算器让 `armpitPivot` 随 `armholeLift` 沿胸侧壁平滑向内、向上收紧并贴合抬起的上臂下缘，
 *     同时压低静态方肩突兀感，使斜方肌到肩袖/上臂形成自然流畅的人体坡度。
 */
export function solveDynamicShoulderSide(params: {
  side: 'left' | 'right';
  neckEdge: Point2D;
  shoulder: Point2D;
  baseShoulderY: number;
  chestEdgeX: number;
  chestY: number;
  elevation: ArmElevationMetrics;
  /** 肩宽补偿：外衣略宽，贴身内搭/素体贴合 */
  shoulderOutset?: number;
  /** 静态垂臂腋下垂落基准（默认 15.5） */
  baseArmpitDrop?: number;
}): DynamicShoulderSideResult {
  const {
    side,
    neckEdge,
    shoulder,
    baseShoulderY,
    chestEdgeX,
    chestY,
    elevation,
    shoulderOutset = 0,
    baseArmpitDrop = 15.5,
  } = params;

  const dir = side === 'left' ? -1 : 1;
  const lift = elevation.armholeLift;
  const highLift = elevation.liftRatio;

  // 肩顶在手臂高举时随锁骨外端微抬内收，垂臂时贴紧真实肩锁关节高度（消除方垫肩凸起）
  const shoulderTop: Point2D = {
    x: shoulder.x + dir * shoulderOutset - dir * highLift * 2.8,
    y: baseShoulderY + 1.5 - highLift * 3.8,
  };

  // 腋窝锚点：垂臂时适度向胸侧收敛以对齐袖底，抬臂时向胸廓侧壁内收并上提至上臂下缘，消除腋下三角空洞与阶梯断层
  const restArmpitX = lerp(shoulder.x, chestEdgeX, 0.35);
  const raisedArmpitX = lerp(shoulder.x, chestEdgeX, 0.56);
  const armpitPivot: Point2D = {
    x: lerp(restArmpitX, raisedArmpitX, clamp(lift * 1.05, 0, 1)),
    y: lerp(baseShoulderY + baseArmpitDrop, baseShoulderY + 3.2, clamp(lift * 1.1, 0, 1)),
  };

  const trapeziusCtrl: Point2D = {
    x: lerp(neckEdge.x, shoulderTop.x, 0.56),
    y: lerp(neckEdge.y, shoulderTop.y, 0.48) + 1.2 - highLift * 1.6,
  };

  const chestJoinCtrl: Point2D = {
    x: lerp(armpitPivot.x, chestEdgeX, 0.68),
    y: lerp(armpitPivot.y, chestY, 0.45),
  };

  // 仅当手臂向后融合进衣身时，保留一条 10px 左右的优雅腋下褶皱短线，既明确解剖结构又不割裂肩袖
  const creaseEnd: Point2D = {
    x: armpitPivot.x - dir * (7.5 + highLift * 3.5),
    y: armpitPivot.y - (5.5 + highLift * 4.5),
  };
  const creaseCtrl: Point2D = {
    x: (armpitPivot.x + creaseEnd.x) * 0.5 - dir * 1.8,
    y: (armpitPivot.y + creaseEnd.y) * 0.5 + 1.5,
  };
  const armpitCreasePath = `M ${armpitPivot.x.toFixed(1)} ${armpitPivot.y.toFixed(1)} Q ${creaseCtrl.x.toFixed(1)} ${creaseCtrl.y.toFixed(1)} ${creaseEnd.x.toFixed(1)} ${creaseEnd.y.toFixed(1)}`;

  return {
    shoulderTop,
    armpitPivot,
    trapeziusCtrl,
    chestJoinCtrl,
    armpitCreasePath,
  };
}

/**
 * 计算长袖/七分袖/短袖的精准袖口止点。
 *
 * 注意：长袖不再使用易在屈肘时过度回缩的纯百分比 `0.93`，而是按小臂真实像素长度回退
 * `3.8~5.6px`，既完整盖住裸腕与袖口接缝，又不会遮挡手掌虎口与拇指根部。
 */
export function computeSleeveCuffPoint(
  shoulder: Point2D,
  elbow: Point2D,
  wrist: Point2D,
  length: 'short' | 'threeQuarter' | 'long'
): Point2D {
  if (length === 'short') {
    return {
      x: lerp(shoulder.x, elbow.x, 0.56),
      y: lerp(shoulder.y, elbow.y, 0.56),
    };
  }
  if (length === 'threeQuarter') {
    return {
      x: lerp(elbow.x, wrist.x, 0.48),
      y: lerp(elbow.y, wrist.y, 0.48),
    };
  }
  const foreLen = dist(elbow, wrist) || 1;
  const pullbackPx = clamp(foreLen * 0.055, 3.6, 5.4);
  const t = clamp(1 - pullbackPx / foreLen, 0.88, 0.96);
  return {
    x: lerp(elbow.x, wrist.x, t),
    y: lerp(elbow.y, wrist.y, t),
  };
}

/**
 * 统一前景裸臂起点约束（Front Bare-Arm Shoulder Retraction Invariant）：
 * 当角色穿着任意有袖内搭或有袖外套且手臂处于 front 平面（如叉腰、抱臂、插兜）时，
 * 裸臂起点必须沿上臂向袖管内部回退 20% 并关闭肩帽，从几何根源上杜绝“裸肩三角压在无袖马甲肩带或衣袖上方”的穿帮。
 */
export function resolveFrontBareArmStart(
  shoulder: Point2D,
  elbow: Point2D,
  innerTopId: string,
  outerwearId: string
): { start: Point2D; sleeved: boolean } {
  const sleeved = hasSleevedGarmentOnArm(innerTopId, outerwearId);
  if (!sleeved) {
    return { start: shoulder, sleeved: false };
  }
  return {
    start: {
      x: lerp(shoulder.x, elbow.x, 0.2),
      y: lerp(shoulder.y, elbow.y, 0.2),
    },
    sleeved: true,
  };
}

export interface TailoredSleeveParams {
  shoulder: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  length: 'short' | 'threeQuarter' | 'long';
  rShoulder: number;
  rElbow: number;
  rWrist: number;
  isPuffed?: boolean;
  /** 是否处于前景平面（前景独立袖片压低肩冠圆帽，并启用无肩线裁切接缝描边） */
  isFront?: boolean;
  /** 手臂侧别（供开肩外缘对齐与腋下描边回退判断） */
  side?: 'left' | 'right';
  /** 躯干中心 X，用于稳健判定外肩侧与腋窝侧 */
  torsoCenterX?: number;
  /** 前景袖片外肩顶点期望对齐坐标（一般与衣身 shoulderTop 一致，彻底消灭肩阶梯） */
  shoulderTopTarget?: Point2D;
  /** 当内搭长袖从无袖马甲/比甲袖窿穿出时启用：起点沿上臂轻微下移，避免白袖盖住马甲肩带 */
  underVest?: boolean;
  /** 腋下描边内缩比例（默认前景袖片 0.16，马甲下内袖 0.12） */
  underarmRetract?: number;
}

export interface TailoredSleevePaths {
  fillPath: string;
  openStrokePath: string;
}

/**
 * 构建贴合肩线与腋下坡度的袖片几何路径对（实心填充轮廓 + 无肩切线开放描边）。
 *
 * 彻底消除“纸娃娃拼接感”的两大核心手段：
 *  1. 前景袖片使用 `alignOuterStartTo` 把袖山外顶点直接锚定到衣身 `shoulderTop`，消灭肩部阶梯凹槽；
 *  2. 描边使用 `openStrokePath`（跳过肩头 `startCap` 封闭横线，并将腋下内缘描边回退至袖窿壁），
 *     使肩袖在正面完全融为一体，绝不出现一道“把胳膊切下来贴上去”的黑线。
 */
export function buildTailoredSleevePaths(params: TailoredSleeveParams): TailoredSleevePaths {
  const {
    shoulder,
    elbow,
    wrist,
    length,
    rShoulder,
    rElbow,
    rWrist,
    isPuffed = false,
    isFront = false,
    side,
    torsoCenterX,
    shoulderTopTarget,
    underVest = false,
    underarmRetract,
  } = params;

  const inferredSide: 'left' | 'right' =
    side ??
    (torsoCenterX !== undefined
      ? shoulder.x < torsoCenterX
        ? 'left'
        : 'right'
      : elbow.x <= shoulder.x
      ? 'left'
      : 'right');
  const dir = inferredSide === 'left' ? -1 : 1;
  const elev = computeArmElevation(shoulder, elbow, inferredSide);

  // 无袖马甲/比甲下的内搭袖，以及非泡泡袖背侧袖片：起点沿上臂轻微下移，自然贴合斜肩/袖窿，杜绝“方形垫肩”上顶瑕疵
  const shoulderInsetRatio = underVest ? 0.045 : !isFront && !isPuffed ? 0.035 : 0;
  const effectiveShoulder: Point2D =
    shoulderInsetRatio > 0
      ? {
          x: lerp(shoulder.x, elbow.x, shoulderInsetRatio),
          y: lerp(shoulder.y, elbow.y, shoulderInsetRatio),
        }
      : shoulder;

  const end = computeSleeveCuffPoint(shoulder, elbow, wrist, length);

  // 前景袖片与非泡泡袖均收敛肩冠半径与肩头弧帽凸起，消除“橄榄球垫肩”或肩部突兀圆帽
  const capRadiusScale = isFront
    ? underVest
      ? isPuffed
        ? 0.86
        : 0.76
      : isPuffed
      ? 0.88
      : 0.78
    : underVest
    ? isPuffed
      ? 0.88
      : 0.76
    : isPuffed
    ? 0.96
    : 0.8;
  const startCapScale = isFront
    ? isPuffed
      ? 0.34
      : 0.2
    : isPuffed
    ? 0.42
    : 0.26;
  const effectiveR0 = rShoulder * capRadiusScale;

  // 高抬臂时逐步减弱肩顶牵引，避免大弧度举手袖口被拉歪
  const alignWeight =
    isFront && !underVest && elev.liftRatio < 0.42
      ? clamp(1 - elev.liftRatio / 0.42, 0, 1)
      : 0;
  const defaultShoulderTop: Point2D = {
    x: shoulder.x + dir * (isPuffed ? 2.5 : 1.0),
    y: shoulder.y + 1.8,
  };
  const resolvedRetract = isFront ? underarmRetract ?? (underVest ? 0.12 : 0.16) : 0;

  if (length === 'short') {
    const mid = {
      x: lerp(effectiveShoulder.x, end.x, 0.5),
      y: lerp(effectiveShoulder.y, end.y, 0.5),
    };
    const res = buildSegmentedLimbPaths(
      effectiveShoulder,
      mid,
      end,
      effectiveR0,
      effectiveR0 * 0.95,
      rElbow * 0.92,
      {
        capStart: true,
        capEnd: false,
        upperBulge: isPuffed ? 0.18 : 0.05,
        lowerBulge: 0.04,
        startCapScale,
        side: inferredSide,
        torsoCenterX,
        alignOuterStartTo: alignWeight > 0 ? shoulderTopTarget ?? defaultShoulderTop : undefined,
        alignWeight,
        underarmRetract: resolvedRetract,
      }
    );
    return {
      fillPath: res.fillPath,
      openStrokePath: res.openStrokePath,
    };
  }

  const res = buildSegmentedLimbPaths(
    effectiveShoulder,
    elbow,
    end,
    effectiveR0,
    rElbow,
    length === 'threeQuarter' ? rWrist * 1.04 : rWrist,
    {
      capStart: true,
      capEnd: false,
      upperBulge: isPuffed ? 0.22 : 0.06,
      lowerBulge: 0.06,
      startCapScale,
      side: inferredSide,
      torsoCenterX,
      alignOuterStartTo: alignWeight > 0 ? shoulderTopTarget ?? defaultShoulderTop : undefined,
      alignWeight,
      underarmRetract: resolvedRetract,
    }
  );
  return {
    fillPath: res.fillPath,
    openStrokePath: res.openStrokePath,
  };
}

/**
 * 构建贴合肩线与腋下坡度的袖片几何路径（单路径兼容包装）。
 */
export function buildTailoredSleevePath(params: TailoredSleeveParams): string {
  return buildTailoredSleevePaths(params).fillPath;
}

/**
 * 前景无肩痕四肢/衣袖统一双遍渲染器（Fill + Clipped Interior + Open-Shoulder Stroke）：
 *  1. 先以 `stroke="none"` 填充完整袖片/肢体实底，顺滑覆盖肩袖接缝处底层轮廓；
 *  2. 再叠加条纹/阴影等裁切至 `fillPath` 内部的装饰层（仅描一次外轮廓线，避免海魂衫双倍加粗黑线）；
 *  3. 最后以 `fill="none"` 仅沿外轮廓与袖口绘制开放线条（跳过肩头切线），实现真正一体成型的手绘角色观感。
 */
export function renderSeamlessFrontLimb(params: {
  fillPath: string;
  openStrokePath: string;
  fill: string;
  ink: string;
  strokeWidth: number;
  interiorMarkup?: string;
  foregroundMarkup?: string;
  /** 无描边画风（如 flat-modern）传 true 仅保留平涂实心与装饰层 */
  noStroke?: boolean;
}): string {
  const {
    fillPath,
    openStrokePath,
    fill,
    ink,
    strokeWidth,
    interiorMarkup = '',
    foregroundMarkup = '',
    noStroke = false,
  } = params;

  const strokeMarkup =
    noStroke || !openStrokePath
      ? ''
      : `<path d="${openStrokePath}" fill="none" stroke="${ink}" stroke-width="${strokeWidth.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;

  return `
    <path d="${fillPath}" fill="${fill}" stroke="none"/>
    ${interiorMarkup}
    ${strokeMarkup}
    ${foregroundMarkup}
  `;
}

/**
 * 双遍无痕肩袖轮廓融合渲染器（Two-Pass Seamless Hull Fusion）：
 *
 * 渲染顺序（严密保证描边线宽完全一致且绝不掩盖领口/衣襟/纹样）：
 *  - Pass 1（外轮廓合集描边）：用 `sw * 1.92` 对背面袖片与衣身主轮廓仅做外描边；
 *  - Pass 2（无缝铺底与裁切纹样）：用 `stroke="none"` 覆盖填充衣身与背面袖片，内部重叠的黑线被自然抹除，
 *    仅外部轮廓保留均匀的 `~0.96 * sw` 完整线稿；紧接着绘制可选的 `renderInteriorPatterns`（如条纹、侧阴影）；
 *  - Pass 3（袖窿折叠短线与服装精修细节）：在平滑连接的肩袖上点缀克制的腋下褶皱线，最后渲染领口、门襟、盘扣、口袋等。
 */
export function renderTwoPassFusedGarment(params: {
  /** 需要与衣身无缝融合的背面袖片 SVG Path `d` 字符串列表（手臂处于 front 平面时不传） */
  backSleevePaths: string[];
  /** 衣身或开襟外套前片闭合 SVG Path `d` 字符串列表 */
  torsoPaths: string[];
  fill: string;
  ink: string;
  strokeWidth: number;
  detailStrokeWidth: number;
  /** 可选腋下结构褶皱短线 `d`（对应进入 fusion 的背侧袖窿） */
  underarmCreasePaths?: string[];
  /** 可选额外元素：位于融合底层 fill 之上、前景细节之下（如 Breton 条纹 clip、衣身侧影、袖口点缀） */
  interiorOverlayMarkup?: string;
  /** 可选前景工艺细节：立领、西装翻领、门襟盘扣、口袋等 */
  foregroundDetailsMarkup?: string;
  /** 外套底层可选阴影（如不需熔合的背景背片，应在外部提前渲染） */
  strokeOpacity?: number;
}): string {
  const {
    backSleevePaths,
    torsoPaths,
    fill,
    ink,
    strokeWidth,
    detailStrokeWidth,
    underarmCreasePaths = [],
    interiorOverlayMarkup = '',
    foregroundDetailsMarkup = '',
  } = params;

  const hullShapes = [...backSleevePaths, ...torsoPaths].filter((d) => d.trim().length > 0);
  if (hullShapes.length === 0) return '';

  // 若当前没有需要熔合的背侧袖片，直接使用单遍标准路径渲染以保最高锐度
  if (backSleevePaths.filter((d) => d.trim().length > 0).length === 0) {
    return `
      ${torsoPaths
        .filter((d) => d.trim().length > 0)
        .map(
          (d) =>
            `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`
        )
        .join('')}
      ${interiorOverlayMarkup}
      ${foregroundDetailsMarkup}
    `;
  }

  // Pass 1: 合并轮廓外描边（线宽取 ~1.92x，内半部分被 Pass 2 填充自然遮盖，外半部分留下精准均等线宽）
  const outerStrokeWidth = (strokeWidth * 1.92).toFixed(2);
  const strokePass = hullShapes
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${outerStrokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>`
    )
    .join('');

  // Pass 2: 无描边实心填色，彻底消除肩袖穿插黑线与三角缺口
  const fillPass = hullShapes
    .map((d) => `<path d="${d}" fill="${fill}" stroke="none"/>`)
    .join('');

  // Pass 3: 精致袖窿折叠短线（保留人体穿衣结构体积感）
  const creasePass = underarmCreasePaths
    .filter((d) => d.trim().length > 0)
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${Math.max(0.85, detailStrokeWidth * 0.92).toFixed(2)}" stroke-linecap="round" opacity="0.72"/>`
    )
    .join('');

  return `
    ${strokePass}
    ${fillPass}
    ${interiorOverlayMarkup}
    ${creasePass}
    ${foregroundDetailsMarkup}
  `;
}

/**
 * 构建动态肩形响应的闭合衣身外轮廓（供时装插画与二次元立绘标准/长款上衣复用）。
 * 彻底取代写死 `lShY + 17` 的固定垂肩代码块。
 */
export function buildFusedTorsoGarmentPath(params: {
  cx: number;
  neckBaseY: number;
  shoulderY: number;
  chestY: number;
  waistY: number;
  hipY: number;
  neckHalfW: number;
  chestHalfW: number;
  waistHalfW: number;
  hipHalfW: number;
  pelvisShiftX: number;
  shoulderTiltY: number;
  hipTiltY: number;
  leftShoulder: Point2D;
  rightShoulder: Point2D;
  leftElbow: Point2D;
  rightElbow: Point2D;
  leftArmFront: boolean;
  rightArmFront: boolean;
  hemOffset?: number;
  flare?: number;
  shoulderOutset?: number;
  armpitDrop?: number;
}): {
  path: string;
  underarmCreasePaths: string[];
  leftShoulderResult: DynamicShoulderSideResult;
  rightShoulderResult: DynamicShoulderSideResult;
} {
  const {
    cx,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    neckHalfW,
    chestHalfW,
    waistHalfW,
    hipHalfW,
    pelvisShiftX: px,
    shoulderTiltY: sTilt,
    hipTiltY: hTilt,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftArmFront,
    rightArmFront,
    hemOffset = 8,
    flare = 2,
    shoulderOutset = 0,
    armpitDrop = 15.5,
  } = params;

  const waistCx = cx + px * 0.58;
  const hipCx = cx + px;
  const lShY = shoulderY + 2 - sTilt * 0.5;
  const rShY = shoulderY + 2 + sTilt * 0.5;
  const lHemY = hipY + hemOffset - hTilt * 0.35;
  const rHemY = hipY + hemOffset + hTilt * 0.35;

  const leftNeck: Point2D = { x: cx - neckHalfW - 3.5, y: neckBaseY + 3 };
  const rightNeck: Point2D = { x: cx + neckHalfW + 3.5, y: neckBaseY + 3 };

  const leftEl = computeArmElevation(leftShoulder, leftElbow, 'left');
  const rightEl = computeArmElevation(rightShoulder, rightElbow, 'right');

  const leftSide = solveDynamicShoulderSide({
    side: 'left',
    neckEdge: leftNeck,
    shoulder: leftShoulder,
    baseShoulderY: lShY,
    chestEdgeX: cx - chestHalfW - 2.5 + px * 0.2,
    chestY,
    elevation: leftEl,
    shoulderOutset,
    baseArmpitDrop: armpitDrop,
  });

  const rightSide = solveDynamicShoulderSide({
    side: 'right',
    neckEdge: rightNeck,
    shoulder: rightShoulder,
    baseShoulderY: rShY,
    chestEdgeX: cx + chestHalfW + 2.5 + px * 0.2,
    chestY,
    elevation: rightEl,
    shoulderOutset,
    baseArmpitDrop: armpitDrop,
  });

  const path = `
    M ${leftNeck.x.toFixed(1)} ${leftNeck.y.toFixed(1)}
    C ${leftSide.trapeziusCtrl.x.toFixed(1)} ${leftSide.trapeziusCtrl.y.toFixed(1)},
      ${leftSide.shoulderTop.x.toFixed(1)} ${leftSide.shoulderTop.y.toFixed(1)},
      ${leftSide.armpitPivot.x.toFixed(1)} ${leftSide.armpitPivot.y.toFixed(1)}
    C ${leftSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${(waistCx - waistHalfW - 4.5).toFixed(1)} ${(waistY - 6).toFixed(1)},
      ${(hipCx - hipHalfW - flare).toFixed(1)} ${lHemY.toFixed(1)}
    Q ${hipCx.toFixed(1)} ${((lHemY + rHemY) * 0.5 + 7).toFixed(1)} ${(hipCx + hipHalfW + flare).toFixed(1)} ${rHemY.toFixed(1)}
    C ${(waistCx + waistHalfW + 4.5).toFixed(1)} ${(waistY - 6).toFixed(1)},
      ${rightSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${rightSide.armpitPivot.x.toFixed(1)} ${rightSide.armpitPivot.y.toFixed(1)}
    C ${rightSide.shoulderTop.x.toFixed(1)} ${rightSide.shoulderTop.y.toFixed(1)},
      ${rightSide.trapeziusCtrl.x.toFixed(1)} ${rightSide.trapeziusCtrl.y.toFixed(1)},
      ${rightNeck.x.toFixed(1)} ${rightNeck.y.toFixed(1)}
    Q ${cx.toFixed(1)} ${(neckBaseY + 17).toFixed(1)} ${leftNeck.x.toFixed(1)} ${leftNeck.y.toFixed(1)} Z
  `;

  const underarmCreasePaths: string[] = [];
  if (!leftArmFront) underarmCreasePaths.push(leftSide.armpitCreasePath);
  if (!rightArmFront) underarmCreasePaths.push(rightSide.armpitCreasePath);

  return {
    path,
    underarmCreasePaths,
    leftShoulderResult: leftSide,
    rightShoulderResult: rightSide,
  };
}
