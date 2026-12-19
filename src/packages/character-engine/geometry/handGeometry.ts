import type { HandGripMode, Point2D } from '../types';

/**
 * 统一手部姿态语义（Pose Semantics）：
 * - `relaxed`   : 自然垂手 / 舒展手势（根据小臂真实向量自动适配下垂或抬臂手势）
 * - `hip`       : 单手叉腰手（顺腰线内扣）
 * - `grip-back` : 持物后层手掌（道具柄后方托握）
 * - `grip-front`: 持物前层扣指（道具柄前方包覆）
 * - `crossed`   : 抱臂搭手（贴合对侧衣袖弧度）
 * - `pocket`    : 插兜腕部与外搭拇指
 */
export type AnatomicalHandMode =
  | 'relaxed'
  | 'hip'
  | 'grip-back'
  | 'grip-front'
  | 'crossed'
  | 'pocket'
  | 'touchHair'
  | 'touchNeck'
  | 'restOnThigh'
  | 'openShow';

/**
 * 6 套独立画风的原生手型视觉语法（Style-Native Hand Grammar）：
 * 拒绝“所有画风套同一个写实五指叉模板”的纸娃娃一刀切做法——
 * 每套画风共享合理的腕部/小臂人体骨骼朝向，但拥有完全独立的美术手型轮廓语言：
 *
 * 1. `flat-wedge`        （扁平几何 · Humaaans 风格）
 *    纯色无描边、零内线条的「几何双叉叶形手」：四指融合成一片流畅微弯的修长指片 + 1 枚以 ~55° 独立张开的尖圆拇指。
 * 2. `comic-mitten`      （黑白手绘墨线 · Open Peeps 风格）
 *    粗墨线、圆润饱满的「美式漫画概括手」：厚实圆手掌 + 饱满圆头拇指 + 合并式柔和微卷指团（仅 1~2 条简练指弧线，绝无尖刺鸡爪）。
 * 3. `fashion-tapered`   （商业时装插画 · 7.5H）
 *    修长优雅的「时装画册叠指手」：纤细掌背 + 轻翘拇指 + 食指领衔微弯、中/无名/小指优雅错落叠合，高级时装画册气质。
 * 4. `anime-dainty`      （精致二次元立绘 · 6.5H）
 *    娇巧柔润的「日系赛璐璐纤柔手」：小巧掌心 + 精致内扣拇指 + 纤细并拢食中指与轻蜷小指 + 暖棕细线与指尖淡腮红。
 * 5. `ligne-claire-clean`（经典欧漫清线 · 6.5H）
 *    均质清晰描线的「法比清线概括手」：掌背利落、虎口清晰、食指与并拢三指分组简明，还原丁丁/欧漫绘本质感。
 * 6. `citypop-relaxed`   （都市漫志清线 · 6.0H）
 *    圆头软笔触的「东京杂志松弛手」：指尖圆润微厚、略带轻松懒散的自然微曲感，贴合日常都市咖啡/漫步氛围。
 */
export type HandGrammarId =
  | 'flat-wedge'
  | 'comic-mitten'
  | 'fashion-tapered'
  | 'anime-dainty'
  | 'ligne-claire-clean'
  | 'citypop-relaxed';

export interface HandVisualStyle {
  /** 该画风专属的手型视觉语法（决定底层几何轮廓而非仅仅改线宽） */
  grammar: HandGrammarId;
  /** 主肤色填充 */
  skinBase: string;
  /** 掌心/后层阴影肤色 */
  skinShadow: string;
  /** 轮廓描边色（扁平无描边风格传 'none'） */
  stroke: string;
  /** 主轮廓线宽 */
  strokeWidth: number;
  /** 指缝/关节细节线宽 */
  detailStrokeWidth: number;
  /** 是否为无描边扁平几何风格 */
  flatNoStroke?: boolean;
  /** 二次元立绘专属指尖淡腮红 */
  blushFill?: string;
  /** 按画风头身比微调手部缩放系数 */
  scale?: number;
  /** 语义标注（对应 artEngineId） */
  styleTag: string;
}

export interface RenderAnatomicalHandParams {
  side: 'left' | 'right';
  elbow: Point2D;
  wrist: Point2D;
  mode: AnatomicalHandMode;
  style: HandVisualStyle;
}

export function resolveArmHandMode(mode: HandGripMode): AnatomicalHandMode {
  if (mode === 'grip') return 'grip-back';
  return mode;
}

function isFlowGestureMode(mode: AnatomicalHandMode): boolean {
  return (
    mode === 'relaxed' ||
    mode === 'touchHair' ||
    mode === 'touchNeck' ||
    mode === 'restOnThigh' ||
    mode === 'openShow'
  );
}

/**
 * 计算小臂方向（elbow -> wrist）相对于垂直向下 (+Y) 的完整旋转角度（-180° ~ +180°）。
 * 不强行截断抬臂角度，保证前伸挥手、抬手撩发/扶颈与自然下垂均与小臂骨骼顺滑衔接。
 */
function computeForearmAngleDeg(elbow: Point2D, wrist: Point2D): number {
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  if (Math.hypot(dx, dy) < 1) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI - 90;
}

/**
 * 判断该手臂是否处于“前伸/抬臂/触及发丝颈侧手势态”：
 * - `touchHair` / `touchNeck`：掌心自然朝向头侧与颈部，拇指顺势朝下方耳畔/颈侧；
 * - 抬臂向右前伸（行走/展示）：自动翻转拇指至手掌上方；
 * - 自然垂落/搭腿：拇指自然朝向躯干大腿内侧。
 */
function resolveGestureMirrorX(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode
): {
  mirrorX: number;
  isRaisedGesture: boolean;
} {
  if (mode === 'touchHair' || mode === 'touchNeck') {
    return { mirrorX: side === 'left' ? -1 : 1, isRaisedGesture: true };
  }
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  const isRaisedGesture = (dy < 22 && Math.hypot(dx, dy) > 14) || mode === 'openShow';
  if (side === 'right' && isRaisedGesture && dx > 6) {
    return { mirrorX: 1, isRaisedGesture: true };
  }
  return { mirrorX: side === 'left' ? 1 : -1, isRaisedGesture };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * 无痕腕部连接绘制辅助（Open-Wrist Hand Contour）：
 *  - `fillPath` 闭合并略微向上延伸至 y=-3.4，以纯肤色完整覆盖小臂末端端盖（消除底层端盖露线）；
 *  - `strokePath` 仅沿手掌外缘与指尖描边，严禁使用 `Z` 闭合腕口，从而彻底杜绝手腕处横向切割黑线。
 */
function renderOpenWristHandShape(params: {
  contourSegments: string[];
  wristLeftX: number;
  wristRightX: number;
  wristY: number;
  skinBase: string;
  strokeAttr: string;
}): string {
  const { contourSegments, wristLeftX, wristRightX, wristY, skinBase, strokeAttr } = params;
  const body = contourSegments.join(' ');
  const bridgeTopY = (wristY - 1.4).toFixed(1);
  const fillPath = `M ${wristLeftX.toFixed(1)} ${bridgeTopY} L ${wristLeftX.toFixed(1)} ${wristY.toFixed(1)} ${body} L ${wristRightX.toFixed(1)} ${bridgeTopY} Z`;
  const strokePath = `M ${wristLeftX.toFixed(1)} ${wristY.toFixed(1)} ${body}`;
  return `
    <path d="${fillPath}" fill="${skinBase}" stroke="none"/>
    <path d="${strokePath}" fill="none" ${strokeAttr}/>
  `;
}

/**
 * 水平抱臂手专用无痕腕部连接辅助（Open-Wrist Side Hand Contour）：
 * 仅描摹手背、指尖与掌底外沿，不闭合左侧腕口竖线，避免横穿袖口/手腕割裂。
 */
function renderOpenWristSideHandShape(params: {
  contourSegments: string[];
  wristX: number;
  wristTopY: number;
  wristBotY: number;
  skinBase: string;
  strokeAttr: string;
}): string {
  const { contourSegments, wristX, wristTopY, wristBotY, skinBase, strokeAttr } = params;
  const body = contourSegments.join(' ');
  const bridgeLeftX = (wristX - 1.4).toFixed(1);
  const fillPath = `M ${bridgeLeftX} ${wristTopY.toFixed(1)} L ${wristX.toFixed(1)} ${wristTopY.toFixed(1)} ${body} L ${bridgeLeftX} ${wristBotY.toFixed(1)} Z`;
  const strokePath = `M ${wristX.toFixed(1)} ${wristTopY.toFixed(1)} ${body}`;
  return `
    <path d="${fillPath}" fill="${skinBase}" stroke="none"/>
    <path d="${strokePath}" fill="none" ${strokeAttr}/>
  `;
}

/* =========================================================================
 * 1. 扁平几何手型（flat-wedge — 忠实还原 Humaaans 无描边几何双叉叶形手）
 *    特征：零描边、零内线条、四指融合为修长微弯指片 + 1 枚 ~55° 清晰独立尖圆拇指
 * ========================================================================= */
function renderFlatWedgeHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 1.04;
  const defaultMirror = side === 'left' ? 1 : -1;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    // Humaaans 标志性无描边双叉叶形手：外侧修长微曲整体指片 + 内侧 ~55° 利落张开拇指
    const wedgePath = [
      'M -4.2 -2.6',
      // 外侧腕部顺滑延展为宽润微弧的整体四指叶形指片（无任何锯齿分指）
      'C -5.8 3.2, -7.2 10.6, -5.0 18.8',
      'C -3.8 23.0, -1.6 26.8, 0.2 27.4',
      'C 1.8 27.8, 2.8 25.4, 2.9 21.8',
      // 指片内侧收拢回到宽大清爽的 V 型虎口
      'C 3.1 17.6, 3.2 14.0, 4.0 11.8',
      // 标志性独立张开拇指（斜向内下方舒展，形成极具辨识度的双叉剪影）
      'C 6.6 13.8, 10.2 15.8, 12.6 15.6',
      'C 14.2 15.4, 14.5 13.6, 13.0 11.4',
      'C 10.6 8.2, 7.6 4.6, 5.6 1.2',
      'C 4.9 -0.2, 4.5 -1.4, 4.2 -2.6',
      'Z',
    ].join(' ');

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        <path d="${wedgePath}" fill="${style.skinBase}" stroke="none"/>
      </g>
    `;
  }

  if (mode === 'hip') {
    // 随前臂自然倾斜并保持腕桥朝上贴合小臂末端，避免水平僵硬横捅腹部
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    // 扁平几何叉腰手：整体叶形指片顺胯线向内下方垂搭 + 向后上微翘的几何拇指
    const hipWedge = [
      'M -4.2 -3.2',
      'C -5.6 1.6, -3.6 7.4, 1.4 11.4',
      'C 6.0 15.0, 11.2 15.8, 14.0 13.2',
      'C 15.4 11.8, 14.8 9.0, 12.2 6.8',
      'C 9.4 4.4, 6.8 2.2, 4.8 0.2',
      // 向后上方轻翘的简洁几何拇指
      'C 7.4 -0.8, 10.2 -2.2, 10.6 -3.8',
      'C 11.0 -5.0, 9.2 -5.6, 6.8 -4.8',
      'C 3.0 -3.6, -1.6 -5.0, -4.2 -3.2',
      'Z',
    ].join(' ');

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        <path d="${hipWedge}" fill="${style.skinBase}" stroke="none"/>
      </g>
    `;
  }

  if (mode === 'grip-back') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="grip-back" data-hand-side="${side}" transform="${transform}">
        <path d="M -4.8 -4.0 C -1.4 -7.8, 5.2 -8.2, 8.8 -4.2 C 10.4 -1.8, 9.6 6.6, 4.4 10.4 C -1.2 12.2, -6.8 9.2, -7.0 3.0 Z" fill="${style.skinShadow}" stroke="none"/>
      </g>
    `;
  }

  if (mode === 'grip-front') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    // 扁平几何持物前层：纯净色块包覆 + 顶部拇指斜扣剪影（无描边、无碎线）
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="grip-front" data-hand-side="${side}" transform="${transform}">
        <path d="M -5.2 -2.2 C -1.6 -5.0, 5.4 -4.6, 7.8 -1.2 C 9.4 1.6, 8.6 7.4, 5.2 9.8 C 1.2 11.6, -4.8 10.2, -6.4 5.6 C -7.4 2.4, -6.8 -0.4, -5.2 -2.2 Z" fill="${style.skinBase}" stroke="none"/>
        <path d="M -2.4 -4.0 C 2.2 -5.8, 7.6 -4.6, 9.2 -1.8 C 7.0 -0.8, 2.4 -1.4, -2.4 -4.0 Z" fill="${style.skinShadow}" opacity="0.28"/>
      </g>
    `;
  }

  if (mode === 'crossed') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="crossed" data-hand-side="${side}" transform="${transform}">
        <path d="M -4.4 -4.0 C 0.8 -6.6, 8.4 -5.8, 12.8 -2.2 C 14.4 -0.6, 13.8 2.8, 10.6 4.8 C 6.2 7.2, -0.4 7.0, -4.4 4.2 Z" fill="${style.skinBase}" stroke="none"/>
      </g>
    `;
  }

  const pocketTilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.35, -18, 18);
  const pocketTransform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${pocketTilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
  return `
    <g data-hand-style="${style.styleTag}" data-hand-grammar="flat-wedge" data-hand-mode="pocket" data-hand-side="${side}" transform="${pocketTransform}">
      <path d="M -3.8 -2.8 C -4.6 1.4, -3.2 5.4, -0.4 6.6 C 1.8 7.4, 3.8 6.4, 5.2 3.8 C 6.0 1.8, 5.0 -0.6, 4.0 -2.8 Z" fill="${style.skinBase}" stroke="none"/>
    </g>
  `;
}

/* =========================================================================
 * 2. 黑白手绘墨线手型（comic-mitten — 忠实还原 Open Peeps 粗墨线漫画概括手）
 *    特征：圆润厚实手掌 + 饱满圆头拇指 + 柔和整体卷曲指团 + 仅 1~2 条简练弧线
 * ========================================================================= */
function renderComicMittenHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 1.04;
  const defaultMirror = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round"`;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX, isRaisedGesture } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    if (isRaisedGesture && mode !== 'touchHair' && mode !== 'touchNeck') {
      // Open Peeps 标志性抬臂/行走开放对话手势：上翘圆拇指 + 舒展圆润的合并掌指 + 无横向割腕描边
      const openPalmSegments = [
        'C -5.6 2.8, -6.2 9.4, -4.6 16.4',
        'C -3.6 20.4, -1.6 23.6, 0.8 24.0',
        'C 3.2 24.4, 5.4 22.0, 6.2 18.2',
        'C 6.8 15.2, 6.4 12.2, 5.4 10.6',
        // 上翘活泼的漫画圆拇指
        'C 7.6 11.8, 10.4 12.4, 11.8 10.8',
        'C 13.0 9.4, 12.2 7.0, 9.8 5.8',
        'C 7.6 4.6, 5.8 2.2, 4.6 -2.2',
      ];
      return `
        <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
          ${renderOpenWristHandShape({
            contourSegments: openPalmSegments,
            wristLeftX: -4.2,
            wristRightX: 4.6,
            wristY: -2.2,
            skinBase: style.skinBase,
            strokeAttr,
          })}
          <path d="M 1.0 13.2 Q 1.2 18.2 1.8 22.2" fill="none" ${detailAttr}/>
          <path d="M -2.2 13.6 Q -2.2 17.6 -1.6 21.0" fill="none" ${detailAttr}/>
        </g>
      `;
    }

    // Open Peeps 自然垂手 / 轻触发丝 / 搭腿手（圆润微卷的漫画手，零尖刺分叉与腕部断线）
    const comicRelaxedSegments = [
      'C -5.8 3.0, -6.2 10.6, -4.2 17.8',
      'C -3.0 21.6, -0.6 23.8, 2.0 23.2',
      'C 4.2 22.6, 5.6 19.6, 5.6 15.6',
      'C 5.6 14.0, 5.3 12.6, 4.8 11.4',
      // 饱满圆润内侧拇指
      'C 6.6 12.8, 8.6 13.2, 9.4 11.6',
      'C 10.2 10.0, 9.2 7.4, 7.2 5.0',
      'C 5.8 3.2, 4.8 0.8, 4.4 -2.2',
    ];

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: comicRelaxedSegments,
          wristLeftX: -4.2,
          wristRightX: 4.4,
          wristY: -2.2,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 4.6 11.2 Q 2.4 10.0 0.6 10.4" fill="none" ${detailAttr}/>
        <path d="M 1.4 14.6 Q 1.4 18.6 1.0 21.8" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'hip') {
    // 随前臂自然倾斜并与袖口无痕衔接，指尖斜向内下方轻搭胯部
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    const comicHipSegments = [
      'C -5.6 1.8, -4.4 7.6, 0.2 11.4',
      'C 4.6 14.8, 10.6 15.6, 13.2 12.6',
      'C 14.8 10.6, 13.6 7.0, 10.4 4.2',
      'C 8.0 2.0, 5.4 -0.2, 4.0 -2.6',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: comicHipSegments,
          wristLeftX: -4.0,
          wristRightX: 4.0,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 5.6 5.2 Q 9.2 6.6 11.8 8.4" fill="none" ${detailAttr}/>
        <path d="M 4.6 8.6 Q 8.0 9.8 10.6 11.4" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'grip-back') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="grip-back" data-hand-side="${side}" transform="${transform}">
        <path d="M -4.8 -4.4 C -1.4 -8.2, 5.4 -8.4, 8.6 -4.0 C 10.2 -1.2, 9.2 7.2, 3.8 10.8 C -1.8 12.4, -7.2 9.2, -7.2 3.0 Z" fill="${style.skinBase}" ${strokeAttr}/>
      </g>
    `;
  }

  if (mode === 'grip-front') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="grip-front" data-hand-side="${side}" transform="${transform}">
        <path d="M -5.4 -2.4 C -1.4 -5.4, 5.6 -4.8, 7.8 -1.0 C 9.2 1.8, 8.4 8.0, 4.4 10.2 C 0.2 11.8, -5.2 10.2, -6.6 5.6 C -7.4 2.4, -6.8 -0.4, -5.4 -2.4 Z" fill="${style.skinBase}" ${strokeAttr}/>
        <path d="M -2.6 1.4 Q 1.8 1.0 6.2 1.8" fill="none" ${detailAttr}/>
        <path d="M -2.4 5.2 Q 1.8 4.8 5.8 5.6" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'crossed') {
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    // Open Peeps 抱臂手（开放腕口无竖切线，圆润自然搭扣在对侧衣袖）
    const comicCrossedSegments = [
      'C 0.6 -6.4, 8.2 -5.8, 12.0 -2.4',
      'C 13.8 -0.4, 13.0 3.4, 9.6 5.4',
      'C 5.4 7.6, -0.6 7.0, -4.2 4.2',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="crossed" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristSideHandShape({
          contourSegments: comicCrossedSegments,
          wristX: -4.2,
          wristTopY: -3.8,
          wristBotY: 4.2,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 4.4 -1.4 Q 8.2 -1.2 11.0 0.0" fill="none" ${detailAttr}/>
        <path d="M 4.2 2.2 Q 7.6 2.4 10.2 3.2" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  // 插兜态：开放腕口直接接入裤兜开口，外侧拇指轻勾兜缘
  const pocketTilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.35, -18, 18);
  const pocketTransform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${pocketTilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
  const comicPocketSegments = [
    'C -4.4 1.6, -3.4 4.8, -1.0 6.4',
    'C 1.4 7.6, 3.4 6.2, 4.0 3.4',
    'C 4.6 1.6, 4.4 -0.4, 3.8 -2.6',
  ];
  return `
    <g data-hand-style="${style.styleTag}" data-hand-grammar="comic-mitten" data-hand-mode="pocket" data-hand-side="${side}" transform="${pocketTransform}">
      ${renderOpenWristHandShape({
        contourSegments: comicPocketSegments,
        wristLeftX: -3.6,
        wristRightX: 3.8,
        wristY: -2.6,
        skinBase: style.skinBase,
        strokeAttr,
      })}
      <path d="M -2.8 0.8 C -5.4 2.2, -6.2 5.2, -4.4 7.0 C -3.0 8.2, -1.4 7.4, -1.0 5.6" fill="${style.skinBase}" ${strokeAttr}/>
    </g>
  `;
}

/* =========================================================================
 * 3. 商业时装插画手型（fashion-tapered — Vogue 高级时装画册纤长叠指手）
 *    特征：修长腕掌 + 优雅轻翘拇指 + 食指领衔微弯 + 中/无名/小指错落叠合（绝非四根僵硬直叉）
 * ========================================================================= */
function renderFashionTaperedHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 0.98;
  const defaultMirror = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="0.72"`;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    // 时装插画优雅 3/4 侧姿垂手 / 轻撩发丝 / 搭腿指尖：无割腕横线 + 外沿纤细流线 -> 优雅微收小指/无名指 -> 纤长中指尖 -> 食指 -> 轻翘大拇指
    const fashionSegments = [
      // 纤瘦腕部滑入掌外沿
      'C -4.2 2.2, -5.0 7.2, -4.6 12.6',
      // 小指与无名指优雅微收叠合阶梯
      'C -4.4 16.4, -3.6 20.6, -2.6 22.8',
      'C -2.0 23.6, -1.2 23.4, -0.9 22.4',
      // 纤长中指微向内旋的优雅弧线（时装画册修长感）
      'C -0.5 25.4, 0.2 28.4, 1.1 28.8',
      'C 1.8 29.0, 2.5 27.8, 2.7 25.4',
      // 略微分离领衔的修长食指
      'L 2.8 18.4',
      'C 3.3 21.8, 3.8 25.0, 4.6 25.6',
      'C 5.2 26.0, 5.9 25.2, 5.7 23.4',
      // 食指外沿回到修长虎口
      'C 5.4 19.2, 4.8 14.8, 4.4 12.0',
      // 轻翘优雅的内侧拇指
      'C 5.8 13.4, 7.2 14.8, 8.2 14.4',
      'C 9.0 14.0, 9.1 12.6, 8.2 10.6',
      'C 7.0 7.8, 5.8 4.2, 4.6 1.2',
      'C 4.1 0.0, 3.8 -1.2, 3.6 -2.6',
    ];

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="fashion-tapered" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: fashionSegments,
          wristLeftX: -3.5,
          wristRightX: 3.6,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 3.4 1.6 C 5.0 5.0, 6.2 8.4, 6.8 12.0 C 5.6 12.6, 4.2 11.6, 3.4 10.4 C 2.8 7.8, 2.4 4.8, 2.2 2.2 Z" fill="${style.skinShadow}" opacity="0.28"/>
        <path d="M 4.2 12.0 Q 2.2 10.4 0.4 9.8" fill="none" ${detailAttr}/>
        <path d="M -0.9 22.4 Q -1.2 17.8 -1.4 15.0" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'hip') {
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    // 时装叉腰手：开放手腕无横切线，手背优雅弓起，后扣拇指托腰，纤长手指顺胯线向下内斜搭
    const fashionHipSegments = [
      'C -5.0 1.4, -3.6 6.2, -0.2 9.4',
      'C 3.4 12.6, 7.4 15.2, 10.6 15.6',
      'C 11.8 15.6, 12.2 14.6, 11.0 13.4',
      'L 8.8 11.8',
      'C 11.6 12.8, 14.2 12.6, 14.8 11.4',
      'C 15.4 10.4, 14.4 9.0, 12.6 8.2',
      'L 9.2 6.8',
      'C 12.0 7.2, 14.6 6.6, 15.0 5.4',
      'C 15.4 4.2, 14.0 3.0, 11.6 2.0',
      'C 8.2 0.6, 5.4 -0.8, 3.6 -2.6',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="fashion-tapered" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        <path d="M 2.4 -3.2 C 5.8 -4.8, 9.4 -3.8, 10.2 -1.6 C 10.4 -0.4, 8.8 0.4, 6.8 -0.2 L 3.0 -1.0 Z" fill="${style.skinShadow}" ${strokeAttr}/>
        ${renderOpenWristHandShape({
          contourSegments: fashionHipSegments,
          wristLeftX: -3.6,
          wristRightX: 3.6,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 6.8 5.2 L 12.0 7.4" fill="none" ${detailAttr}/>
        <path d="M 6.0 8.8 L 10.6 11.6" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  return renderEditorialSharedUtilityHands(side, elbow, wrist, mode, style, 'fashion-tapered', scale, 0.72);
}

/* =========================================================================
 * 4. 精致二次元立绘手型（anime-dainty — 日系赛璐璐娇巧纤柔手）
 *    特征：娇小软润掌心 + 柔美微尖食中指并拢 + 轻蜷无名小指 + 指尖淡淡赛璐璐腮红
 * ========================================================================= */
function renderAnimeDaintyHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 0.92;
  const defaultMirror = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="0.68"`;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    // 日系立绘娇俏微展手：开放手腕无横切线 -> 轻蜷微收的外侧两指 -> 柔美并拢尖润中/食指 -> 娇巧内扣拇指
    const animeSegments = [
      'C -4.0 2.0, -4.8 6.8, -4.4 11.8',
      // 外侧小指/无名指轻蜷柔收（典型日系立绘手势）
      'C -4.2 15.2, -3.4 18.6, -2.2 20.4',
      'C -1.5 21.2, -0.8 20.8, -0.6 19.8',
      // 柔美纤细并拢的中指与食指（轻微微尖弧线）
      'C -0.2 23.0, 0.6 25.8, 1.5 26.2',
      'C 2.4 26.5, 3.2 24.8, 3.6 22.6',
      'C 4.2 23.4, 5.0 23.0, 5.0 21.4',
      'C 5.0 17.6, 4.6 13.8, 4.2 11.4',
      // 精致娇小内侧拇指
      'C 5.6 12.6, 7.0 13.2, 7.6 12.2',
      'C 8.2 11.2, 7.6 8.8, 6.2 6.0',
      'C 4.8 3.2, 3.8 0.4, 3.4 -2.4',
    ];

    const blush = style.blushFill
      ? `<ellipse cx="1.4" cy="21.4" rx="3.2" ry="2.4" fill="${style.blushFill}" opacity="0.32"/>`
      : '';

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="anime-dainty" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: animeSegments,
          wristLeftX: -3.2,
          wristRightX: 3.4,
          wristY: -2.4,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 3.0 2.0 C 4.4 5.2, 5.6 8.2, 6.2 11.0 C 5.0 11.4, 3.8 10.6, 3.2 9.4 Z" fill="${style.skinShadow}" opacity="0.45"/>
        ${blush}
        <path d="M 3.4 17.0 L 3.5 22.2" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'hip') {
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    const blush = style.blushFill
      ? `<ellipse cx="9.8" cy="8.4" rx="2.8" ry="2.0" fill="${style.blushFill}" opacity="0.28"/>`
      : '';
    const animeHipSegments = [
      'C -4.8 1.2, -3.4 5.8, -0.2 8.8',
      'C 3.0 11.6, 7.2 13.8, 10.2 14.0',
      'C 11.6 14.0, 12.2 12.6, 11.0 11.2',
      'C 13.0 11.0, 14.2 9.6, 13.8 8.0',
      'C 13.4 6.6, 11.8 5.6, 9.8 4.8',
      'C 11.8 4.4, 13.0 3.2, 12.6 1.8',
      'C 12.0 0.6, 10.0 -0.2, 7.6 -0.8',
      'C 5.6 -1.2, 4.4 -1.8, 3.4 -2.6',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="anime-dainty" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        <path d="M 2.2 -3.0 C 5.2 -4.6, 8.6 -3.6, 9.2 -1.4 C 9.4 -0.4, 8.0 0.4, 6.2 -0.2 L 2.8 -0.8 Z" fill="${style.skinShadow}" ${strokeAttr}/>
        ${renderOpenWristHandShape({
          contourSegments: animeHipSegments,
          wristLeftX: -3.4,
          wristRightX: 3.4,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        ${blush}
        <path d="M 6.8 5.0 L 10.8 7.0" fill="none" ${detailAttr}/>
        <path d="M 6.0 8.2 L 10.0 10.4" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  return renderEditorialSharedUtilityHands(side, elbow, wrist, mode, style, 'anime-dainty', scale, 0.68);
}

/* =========================================================================
 * 5. 经典欧漫清线手型（ligne-claire-clean — 法比清线明快结构手）
 *    特征：均质清晰描线 + 精干掌背 + 利落虎口 + 食指与并拢三指简洁分组
 * ========================================================================= */
function renderLigneClaireHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 0.98;
  const defaultMirror = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round"`;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    // 欧漫清线利落分组手：开放手腕无横切线 + 干净的外侧并拢指廓 + 微分的食指领衔 + 利落拇指
    const lcSegments = [
      'C -5.0 2.6, -5.6 8.2, -5.0 13.8',
      // 并拢的无名/小指利落外缘
      'C -4.6 18.2, -3.6 22.0, -1.8 23.6',
      // 中指顶点平滑过渡
      'C -0.4 25.4, 1.4 26.2, 2.4 25.2',
      'C 3.0 24.4, 3.2 21.8, 3.2 18.4',
      // 干练食指微张
      'C 3.6 21.4, 4.2 23.8, 5.2 23.6',
      'C 6.0 23.4, 6.2 21.2, 5.8 18.0',
      'C 5.4 15.2, 5.0 12.8, 4.6 11.4',
      // 利落欧漫拇指
      'C 6.4 12.8, 8.4 13.4, 9.2 12.0',
      'C 9.8 10.6, 9.0 8.0, 7.2 5.2',
      'C 5.8 3.0, 4.6 0.4, 4.0 -2.4',
    ];

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="ligne-claire-clean" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: lcSegments,
          wristLeftX: -3.8,
          wristRightX: 4.0,
          wristY: -2.4,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 4.4 11.4 Q 2.4 10.2 0.8 10.0" fill="none" ${detailAttr}/>
        <path d="M 0.2 15.2 L 0.4 23.4" fill="none" ${detailAttr}/>
        <path d="M -2.4 15.4 L -2.0 21.6" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'hip') {
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    // 欧漫清线叉腰手：开放腕口无横切线 + 清晰后扣拇指 + 顺腰胯向下微曲的三指分组
    const lcHipSegments = [
      'C -5.2 1.6, -3.8 7.0, 0.2 10.4',
      'C 4.4 13.8, 9.8 14.8, 13.0 12.4',
      'C 15.0 10.8, 15.0 7.6, 13.2 5.0',
      'C 11.2 2.2, 7.6 0.2, 3.8 -2.6',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="ligne-claire-clean" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        <path d="M 2.2 -3.0 C 5.4 -4.6, 9.0 -3.6, 9.8 -1.4 C 10.0 -0.4, 8.6 0.4, 6.6 -0.2 L 3.0 -0.8 Z" fill="${style.skinShadow}" ${strokeAttr}/>
        ${renderOpenWristHandShape({
          contourSegments: lcHipSegments,
          wristLeftX: -3.8,
          wristRightX: 3.8,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 6.4 4.4 L 12.2 6.8" fill="none" ${detailAttr}/>
        <path d="M 5.6 7.8 L 11.0 10.4" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  return renderEditorialSharedUtilityHands(side, elbow, wrist, mode, style, 'ligne-claire-clean', scale, 0.9);
}

/* =========================================================================
 * 6. 都市漫志清线手型（citypop-relaxed — 东京杂志松弛圆润手）
 *    特征：温暖圆头笔触 + 略饱满的日常手掌 + 轻松松弛的自然微曲手指
 * ========================================================================= */
function renderCityPopRelaxedHand(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle
): string {
  const scale = style.scale ?? 1.0;
  const defaultMirror = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round"`;

  if (isFlowGestureMode(mode)) {
    const rotDeg = computeForearmAngleDeg(elbow, wrist);
    const { mirrorX } = resolveGestureMirrorX(side, elbow, wrist, mode);
    const lengthScale = mode === 'touchHair' || mode === 'touchNeck' ? scale * 0.88 : scale;
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${lengthScale.toFixed(3)})`;

    // 日系都市漫志：开放手腕无横切线 + 柔和圆润微厚指尖 + 轻松微曲掌型
    const cpSegments = [
      'C -5.4 2.8, -6.0 8.8, -5.0 15.2',
      'C -4.2 19.6, -2.6 23.0, -0.4 24.4',
      'C 1.4 25.4, 3.6 24.8, 4.6 22.6',
      'C 5.6 20.4, 5.8 16.4, 5.2 12.0',
      // 柔和饱满内侧拇指
      'C 7.0 13.4, 9.2 13.6, 10.0 12.0',
      'C 10.8 10.4, 9.8 7.6, 7.6 4.8',
      'C 6.0 2.8, 4.8 0.4, 4.2 -2.2',
    ];

    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="citypop-relaxed" data-hand-mode="${mode}" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: cpSegments,
          wristLeftX: -4.0,
          wristRightX: 4.2,
          wristY: -2.2,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 5.0 11.8 Q 2.8 10.4 0.8 10.6" fill="none" ${detailAttr}/>
        <path d="M 1.8 14.8 Q 1.8 19.0 1.4 23.2" fill="none" ${detailAttr}/>
        <path d="M -1.2 15.2 Q -1.2 18.8 -1.0 22.2" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'hip') {
    const tilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.42, -22, 22);
    const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(defaultMirror * scale).toFixed(3)} ${scale.toFixed(3)})`;
    const cpHipSegments = [
      'C -5.4 1.6, -4.0 7.2, 0.2 10.8',
      'C 4.4 14.2, 10.2 15.0, 13.2 12.2',
      'C 15.0 10.4, 14.6 6.8, 12.2 4.2',
      'C 9.6 1.4, 6.2 -0.6, 4.0 -2.6',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="citypop-relaxed" data-hand-mode="hip" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristHandShape({
          contourSegments: cpHipSegments,
          wristLeftX: -4.0,
          wristRightX: 4.0,
          wristY: -2.6,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 6.0 4.6 Q 9.4 6.0 12.0 7.8" fill="none" ${detailAttr}/>
        <path d="M 5.2 8.0 Q 8.4 9.2 10.8 10.8" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  return renderEditorialSharedUtilityHands(side, elbow, wrist, mode, style, 'citypop-relaxed', scale, 0.88);
}

/**
 * 供线稿系画风（fashion / anime / ligne-claire / citypop）共用的持物前后层、抱臂与插兜形态，
 * 均带有清晰的指节分组与各自独立的线型/腮红风格，并采用开放腕口避免手腕处横向切割线。
 */
function renderEditorialSharedUtilityHands(
  side: 'left' | 'right',
  elbow: Point2D,
  wrist: Point2D,
  mode: AnatomicalHandMode,
  style: HandVisualStyle,
  grammar: HandGrammarId,
  scale: number,
  detailOpacity: number
): string {
  const mirrorX = side === 'left' ? 1 : -1;
  const strokeAttr = `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  const detailAttr = `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="${detailOpacity}"`;
  const transform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;

  if (mode === 'grip-back') {
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="${grammar}" data-hand-mode="grip-back" data-hand-side="${side}" transform="${transform}">
        <path d="M -4.6 -3.8 C -1.8 -7.2, 3.8 -8.2, 7.6 -5.0 C 9.4 -3.2, 9.8 -0.8, 8.6 1.4 C 9.2 5.0, 7.6 9.2, 3.2 10.8 C -1.8 12.2, -6.6 9.6, -7.0 4.0 C -7.4 0.8, -6.2 -1.8, -4.6 -3.8 Z" fill="${style.skinShadow}" ${strokeAttr}/>
      </g>
    `;
  }

  if (mode === 'grip-front') {
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="${grammar}" data-hand-mode="grip-front" data-hand-side="${side}" transform="${transform}">
        <path d="M -5.2 -2.2 C -2.2 -4.6, 3.4 -4.6, 6.0 -2.6 C 7.4 -1.4, 7.6 0.4, 6.2 1.4 C 7.6 2.0, 7.6 4.0, 6.2 4.8 C 7.4 5.6, 7.2 7.4, 5.6 8.2 C 6.2 9.4, 5.0 10.8, 2.8 11.0 C -1.4 11.4, -5.2 9.6, -6.4 6.0 C -7.2 3.4, -6.6 -0.2, -5.2 -2.2 Z" fill="${style.skinBase}" ${strokeAttr}/>
        <path d="M -3.0 1.4 Q 1.4 1.0 5.8 1.4" fill="none" ${detailAttr}/>
        <path d="M -3.2 4.8 Q 1.4 4.4 6.0 4.8" fill="none" ${detailAttr}/>
        <path d="M -2.6 8.0 Q 1.2 7.6 5.2 8.2" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  if (mode === 'crossed') {
    const crossedSegments = [
      'C -0.2 -6.0, 5.6 -6.2, 10.0 -4.2',
      'C 12.2 -3.0, 12.8 -0.6, 11.2 1.2',
      'C 12.4 2.4, 11.6 4.6, 9.2 5.4',
      'C 5.8 7.2, -1.2 6.8, -4.2 4.2',
    ];
    return `
      <g data-hand-style="${style.styleTag}" data-hand-grammar="${grammar}" data-hand-mode="crossed" data-hand-side="${side}" transform="${transform}">
        ${renderOpenWristSideHandShape({
          contourSegments: crossedSegments,
          wristX: -4.2,
          wristTopY: -3.8,
          wristBotY: 4.2,
          skinBase: style.skinBase,
          strokeAttr,
        })}
        <path d="M 4.2 -1.2 Q 7.8 -1.0 10.8 0.0" fill="none" ${detailAttr}/>
        <path d="M 3.8 2.2 Q 7.2 2.4 10.0 3.2" fill="none" ${detailAttr}/>
      </g>
    `;
  }

  const pocketTilt = clamp(computeForearmAngleDeg(elbow, wrist) * 0.35, -18, 18);
  const pocketTransform = `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${pocketTilt.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
  const pocketSegments = [
    'C -4.2 1.4, -3.4 4.8, -0.8 6.4',
    'C 1.6 7.4, 3.6 5.8, 4.2 2.8',
    'C 4.4 1.2, 4.2 -0.6, 3.6 -2.6',
  ];
  return `
    <g data-hand-style="${style.styleTag}" data-hand-grammar="${grammar}" data-hand-mode="pocket" data-hand-side="${side}" transform="${pocketTransform}">
      ${renderOpenWristHandShape({
        contourSegments: pocketSegments,
        wristLeftX: -3.4,
        wristRightX: 3.6,
        wristY: -2.6,
        skinBase: style.skinBase,
        strokeAttr,
      })}
      <path d="M -2.6 0.8 C -5.2 2.0, -6.0 5.0, -4.2 7.0 C -3.0 8.2, -1.2 7.4, -0.8 5.6" fill="${style.skinBase}" ${strokeAttr}/>
    </g>
  `;
}

/**
 * 多画风独立手型分派总入口（Style-Native Hand Dispatcher）：
 * 依据每个引擎声明的 `style.grammar`，调用该画风专属的手型几何构造器，
 * 实现“骨骼朝向统一合理，但每种画风的手型视觉语言完全独立”。
 */
export function renderAnatomicalHand({
  side,
  elbow,
  wrist,
  mode,
  style,
}: RenderAnatomicalHandParams): string {
  switch (style.grammar) {
    case 'flat-wedge':
      return renderFlatWedgeHand(side, elbow, wrist, mode, style);
    case 'comic-mitten':
      return renderComicMittenHand(side, elbow, wrist, mode, style);
    case 'fashion-tapered':
      return renderFashionTaperedHand(side, elbow, wrist, mode, style);
    case 'anime-dainty':
      return renderAnimeDaintyHand(side, elbow, wrist, mode, style);
    case 'ligne-claire-clean':
      return renderLigneClaireHand(side, elbow, wrist, mode, style);
    case 'citypop-relaxed':
    default:
      return renderCityPopRelaxedHand(side, elbow, wrist, mode, style);
  }
}
