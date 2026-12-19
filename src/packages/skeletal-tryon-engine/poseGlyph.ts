import { solveTryOnAnchorRig } from './anchorRig';
import { EDITORIAL_MODELS } from './models';
import type { RunwayPoseSpec, Vec2 } from './types';

export interface PoseGlyphOptions {
  /** 视觉对比模式：浅色卡片（light）或选中深炭黑卡片（dark） */
  tone?: 'light' | 'dark';
  /** 是否显示重心垂线与肩胯倾斜张力辅助线（默认 true） */
  showAxes?: boolean;
}

const f = (n: number) => n.toFixed(1);

function lerpPt(a: Vec2, b: Vec2, t: number): Vec2 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

/**
 * 构建平滑锥形人台四肢路径（高定 Croquis 极简时尚草图语言，区别于僵硬火柴棍）
 */
function buildCroquisLimbPath(
  p0: Vec2,
  p1: Vec2,
  p2: Vec2,
  r0: number,
  r1: number,
  r2: number
): string {
  const seg = (a: Vec2, b: Vec2) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { ux: dx / len, uy: dy / len, nx: -dy / len, ny: dx / len };
  };
  const s1 = seg(p0, p1);
  const s2 = seg(p1, p2);
  let mx = s1.nx + s2.nx;
  let my = s1.ny + s2.ny;
  const mLen = Math.hypot(mx, my);
  if (mLen < 0.1) {
    mx = s1.nx;
    my = s1.ny;
  } else {
    mx /= mLen;
    my /= mLen;
  }

  const a0 = { x: p0.x + s1.nx * r0, y: p0.y + s1.ny * r0 };
  const b0 = { x: p0.x - s1.nx * r0, y: p0.y - s1.ny * r0 };
  const a1 = { x: p1.x + mx * r1, y: p1.y + my * r1 };
  const b1 = { x: p1.x - mx * r1, y: p1.y - my * r1 };
  const a2 = { x: p2.x + s2.nx * r2, y: p2.y + s2.ny * r2 };
  const b2 = { x: p2.x - s2.nx * r2, y: p2.y - s2.ny * r2 };

  const startCap = { x: p0.x - s1.ux * (r0 * 0.7), y: p0.y - s1.uy * (r0 * 0.7) };
  const endCap = { x: p2.x + s2.ux * (r2 * 0.85), y: p2.y + s2.uy * (r2 * 0.85) };

  return `M ${f(a0.x)} ${f(a0.y)}
    Q ${f(lerpPt(a0, a1, 0.52).x)} ${f(lerpPt(a0, a1, 0.52).y)} ${f(a1.x)} ${f(a1.y)}
    Q ${f(lerpPt(a1, a2, 0.52).x)} ${f(lerpPt(a1, a2, 0.52).y)} ${f(a2.x)} ${f(a2.y)}
    Q ${f(endCap.x)} ${f(endCap.y)} ${f(b2.x)} ${f(b2.y)}
    Q ${f(lerpPt(b2, b1, 0.48).x)} ${f(lerpPt(b2, b1, 0.48).y)} ${f(b1.x)} ${f(b1.y)}
    Q ${f(lerpPt(b1, b0, 0.48).x)} ${f(lerpPt(b1, b0, 0.48).y)} ${f(b0.x)} ${f(b0.y)}
    Q ${f(startCap.x)} ${f(startCap.y)} ${f(a0.x)} ${f(a0.y)} Z`;
}

/**
 * 构建极简脚部朝向剪影（清晰区分承重落地、侧外八与离地勾脚尖）
 */
function buildCroquisFootSvg(
  side: 'left' | 'right',
  ankle: Vec2,
  footMode: RunwayPoseSpec['leftFootMode'],
  fill: string,
  accent: string
): string {
  const dir = side === 'left' ? -1 : 1;
  if (footMode === 'lifted-pointed') {
    const toeX = ankle.x + dir * 16;
    const toeY = ankle.y + 20;
    return `
      <path d="M ${f(ankle.x - dir * 4)} ${f(ankle.y - 1)}
               Q ${f(ankle.x + dir * 7)} ${f(ankle.y + 8)} ${f(toeX)} ${f(toeY)}
               Q ${f(ankle.x + dir * 2)} ${f(ankle.y + 15)} ${f(ankle.x - dir * 5)} ${f(ankle.y + 6)} Z"
            fill="${fill}"/>
      <circle cx="${f(toeX)}" cy="${f(toeY)}" r="3.6" fill="${accent}"/>
    `;
  }
  if (footMode === 'side-three-quarter') {
    const toeX = ankle.x + dir * 24;
    const heelX = ankle.x - dir * 7;
    const soleY = ankle.y + 15;
    return `
      <path d="M ${f(ankle.x - dir * 5)} ${f(ankle.y)}
               Q ${f(ankle.x + dir * 9)} ${f(ankle.y + 5)} ${f(toeX)} ${f(soleY - 2)}
               Q ${f(toeX + dir * 2)} ${f(soleY + 3)} ${f(ankle.x + dir * 4)} ${f(soleY + 2)}
               L ${f(heelX)} ${f(soleY + 1)} Z"
            fill="${fill}"/>
    `;
  }
  // front-three-quarter
  const toeX = ankle.x + dir * 7;
  const soleY = ankle.y + 17;
  return `
    <path d="M ${f(ankle.x - 6)} ${f(ankle.y)}
             Q ${f(ankle.x + dir * 5)} ${f(ankle.y + 8)} ${f(toeX + 5)} ${f(soleY - 1)}
             Q ${f(toeX)} ${f(soleY + 3.5)} ${f(toeX - 8)} ${f(soleY)}
             Q ${f(ankle.x - 8)} ${f(ankle.y + 7)} ${f(ankle.x - 6)} ${f(ankle.y)} Z"
          fill="${fill}"/>
  `;
}

/**
 * ============================================================================
 * 骨架实时驱动 · 高定人台姿态图示引擎（renderPoseGlyphSvg）
 * ============================================================================
 * 架构边界清晰：
 * 1. 仅依赖 `RunwayPoseSpec` 与底层 `solveTryOnAnchorRig` 单一真相源，与成衣和模特外貌 100% 解耦；
 * 2. 零静态死图——未来新增任意新姿态（第 11、12…N 个），只需在 `RUNWAY_POSES` 增加一条数据，
 *    姿态图示即自动精准生成，零额外美术维护成本；
 * 3. 采用国际时装插画人台（Fashion Croquis）视觉语言：
 *    前/后肢景深明暗分离 + 肩胯反向张力轴 + 头部视线微倾 + 落地/勾脚与微风动势线。
 */
export function renderPoseGlyphSvg(
  pose: RunwayPoseSpec,
  options?: PoseGlyphOptions
): string {
  const tone = options?.tone ?? 'light';
  const showAxes = options?.showAxes ?? true;

  // 固定使用标准化中性秀场人台模型求解，确保姿态图示与当前试衣模特/成衣严格解耦
  const neutralModel = EDITORIAL_MODELS[0];
  const rig = solveTryOnAnchorRig(pose, neutralModel, {
    extraTiltDeg: 0,
    extraWindSway: 0,
  });
  const { anatomy, neckBase, waistCenter, hipCenter, frontLegSide } = rig;

  // 配色严格适配浅纸面卡片与深墨色选中卡片
  const c =
    tone === 'dark'
      ? {
          front: '#FAF7F2',
          torso: '#EAE2D7',
          back: 'rgba(250, 247, 242, 0.34)',
          axis: 'rgba(250, 247, 242, 0.24)',
          ground: 'rgba(250, 247, 242, 0.22)',
          accent: '#E86E53',
          jointStroke: '#1D1B1A',
        }
      : {
          front: '#231E1B',
          torso: '#3A322D',
          back: 'rgba(35, 30, 27, 0.26)',
          axis: 'rgba(35, 30, 27, 0.16)',
          ground: 'rgba(35, 30, 27, 0.14)',
          accent: '#C84B31',
          jointStroke: '#FCFBF8',
        };

  const headCx = anatomy.cx;
  const headCy = anatomy.headCenterY;
  const headTransform = anatomy.headTransformAttr
    ? ` transform="${anatomy.headTransformAttr}"`
    : ` transform="rotate(${rig.headTiltDeg.toFixed(1)} ${f(headCx)} ${f(headCy)})"`;

  // 极简高定人台沙漏躯干（颈底 → 双肩 → 收腰 → 圆胯）
  const lSh = anatomy.leftShoulder;
  const rSh = anatomy.rightShoulder;
  const wL: Vec2 = { x: waistCenter.x - anatomy.waistHalfW * 0.88, y: anatomy.waistY };
  const wR: Vec2 = { x: waistCenter.x + anatomy.waistHalfW * 0.88, y: anatomy.waistY };
  const hL: Vec2 = { x: hipCenter.x - anatomy.hipHalfW * 0.84, y: anatomy.hipY + 8 };
  const hR: Vec2 = { x: hipCenter.x + anatomy.hipHalfW * 0.84, y: anatomy.hipY + 8 };

  const torsoPath = `M ${f(neckBase.x - 8)} ${f(neckBase.y - 12)}
    L ${f(neckBase.x - 9)} ${f(neckBase.y + 2)}
    Q ${f(lerpPt(neckBase, lSh, 0.55).x)} ${f(lSh.y - 10)} ${f(lSh.x - 6)} ${f(lSh.y - 3)}
    C ${f(lSh.x - 2)} ${f(lSh.y + 38)}, ${f(wL.x - 4)} ${f(wL.y - 22)}, ${f(wL.x)} ${f(wL.y)}
    C ${f(wL.x - 6)} ${f(wL.y + 20)}, ${f(hL.x - 3)} ${f(hL.y - 16)}, ${f(hL.x)} ${f(hL.y)}
    Q ${f(hipCenter.x)} ${f(anatomy.crotchY + 8)} ${f(hR.x)} ${f(hR.y)}
    C ${f(hR.x + 3)} ${f(hR.y - 16)}, ${f(wR.x + 6)} ${f(wR.y + 20)}, ${f(wR.x)} ${f(wR.y)}
    C ${f(wR.x + 4)} ${f(wR.y - 22)}, ${f(rSh.x + 2)} ${f(rSh.y + 38)}, ${f(rSh.x + 6)} ${f(rSh.y - 3)}
    Q ${f(lerpPt(neckBase, rSh, 0.55).x)} ${f(rSh.y - 10)} ${f(neckBase.x + 9)} ${f(neckBase.y + 2)}
    L ${f(neckBase.x + 8)} ${f(neckBase.y - 12)} Z`;

  // 四肢几何
  const leftLegD = buildCroquisLimbPath(
    anatomy.leftHipJoint,
    anatomy.leftKnee,
    anatomy.leftAnkle,
    14.5,
    9.6,
    5.6
  );
  const rightLegD = buildCroquisLimbPath(
    anatomy.rightHipJoint,
    anatomy.rightKnee,
    anatomy.rightAnkle,
    14.5,
    9.6,
    5.6
  );
  const leftArmD = buildCroquisLimbPath(
    anatomy.leftShoulder,
    anatomy.leftElbow,
    anatomy.leftWrist,
    8.2,
    6.4,
    4.6
  );
  const rightArmD = buildCroquisLimbPath(
    anatomy.rightShoulder,
    anatomy.rightElbow,
    anatomy.rightWrist,
    8.2,
    6.4,
    4.6
  );

  // 手部末端点（凸显叉腰、扶领、拂发、插袋、抱臂等关键手势落点）
  const renderHandTerminal = (wrist: Vec2, isFront: boolean, mode: RunwayPoseSpec['leftHandMode']) => {
    const isGestureKey = mode !== 'relaxed' && mode !== 'restOnThigh';
    const fill = isGestureKey ? c.accent : isFront ? c.front : c.back;
    const radius = isGestureKey ? 6.2 : 5.0;
    return `<circle cx="${f(wrist.x)}" cy="${f(wrist.y)}" r="${radius}" fill="${fill}" stroke="${c.jointStroke}" stroke-width="1.6"/>`;
  };

  // 前后腿分层
  const backLegSide: 'left' | 'right' = frontLegSide === 'left' ? 'right' : 'left';
  const renderLegGroup = (side: 'left' | 'right', isFront: boolean) => {
    const legD = side === 'left' ? leftLegD : rightLegD;
    const ankle = side === 'left' ? anatomy.leftAnkle : anatomy.rightAnkle;
    const footMode = side === 'left' ? anatomy.leftFootMode : anatomy.rightFootMode;
    const fill = isFront ? c.front : c.back;
    return `
      <g data-glyph-leg="${side}" data-depth="${isFront ? 'front' : 'back'}">
        <path d="${legD}" fill="${fill}"/>
        ${buildCroquisFootSvg(side, ankle, footMode, fill, c.accent)}
      </g>
    `;
  };

  // 前后臂分层
  const renderArmGroup = (side: 'left' | 'right', isFront: boolean) => {
    const armD = side === 'left' ? leftArmD : rightArmD;
    const wrist = side === 'left' ? anatomy.leftWrist : anatomy.rightWrist;
    const mode = side === 'left' ? anatomy.leftHandMode : anatomy.rightHandMode;
    const fill = isFront ? c.front : c.back;
    return `
      <g data-glyph-arm="${side}" data-depth="${isFront ? 'front' : 'back'}">
        <path d="${armD}" fill="${fill}"/>
        ${renderHandTerminal(wrist, isFront, mode)}
      </g>
    `;
  };

  const leftArmFront = anatomy.leftArmFront;
  const rightArmFront = anatomy.rightArmFront;

  // 头部 + 视线微偏指示（清晰辨识微身回眸、拂发仰首与端正正视）
  const gazeDx = Math.max(-1, Math.min(1, pose.gaze.dx)) * 7.5;
  const headSvg = `
    <g${headTransform}>
      <ellipse cx="${f(headCx)}" cy="${f(headCy)}" rx="21" ry="27.5" fill="${c.front}"/>
      ${
        Math.abs(pose.gaze.dx) >= 0.45
          ? `<path d="M ${f(headCx + gazeDx)} ${f(headCy - 8)} Q ${f(headCx + gazeDx * 1.35)} ${f(headCy + 2)} ${f(headCx + gazeDx * 0.85)} ${f(headCy + 13)}"
                   fill="none" stroke="${c.jointStroke}" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>`
          : ''
      }
    </g>
  `;

  // 重心垂线 + Contrapposto 肩/胯倾斜张力参考线 + 脊柱 S 中心线
  const axesSvg = showAxes
    ? `
      <g data-glyph-axes="true">
        <line x1="160" y1="36" x2="160" y2="624" stroke="${c.axis}" stroke-width="1.6" stroke-dasharray="5 6"/>
        <line x1="92" y1="622" x2="228" y2="622" stroke="${c.ground}" stroke-width="2" stroke-linecap="round"/>
        <path d="M ${f(neckBase.x)} ${f(neckBase.y)} Q ${f(rig.chestCenter.x)} ${f(anatomy.chestY)} ${f(waistCenter.x)} ${f(anatomy.waistY)} Q ${f(hipCenter.x)} ${f(anatomy.hipY)} ${f(hipCenter.x)} ${f(anatomy.crotchY)}"
              fill="none" stroke="${c.jointStroke}" stroke-width="2" stroke-linecap="round" opacity="0.48"/>
        <line x1="${f(lSh.x - 4)}" y1="${f(lSh.y)}" x2="${f(rSh.x + 4)}" y2="${f(rSh.y)}"
              stroke="${c.accent}" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>
        <line x1="${f(hL.x)}" y1="${f(hL.y - 6)}" x2="${f(hR.x)}" y2="${f(hR.y - 6)}"
              stroke="${c.accent}" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
      </g>
    `
    : '';

  // 衣摆自然动势微风线（仅对高动态步态/回眸/勾脚绘制）
  const sway = pose.naturalHemSway;
  const windSvg =
    Math.abs(sway) >= 0.25
      ? (() => {
          const dir = sway > 0 ? 1 : -1;
          const baseX = hipCenter.x + dir * 48;
          return `
            <path d="M ${f(baseX)} 406 Q ${f(baseX + dir * 18)} 448 ${f(baseX + dir * 10)} 496"
                  fill="none" stroke="${c.accent}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 5" opacity="0.62"/>
          `;
        })()
      : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="62 24 196 612" fill="none" aria-hidden="true">
      ${axesSvg}
      ${windSvg}
      ${renderLegGroup(backLegSide, false)}
      ${!leftArmFront ? renderArmGroup('left', false) : ''}
      ${!rightArmFront ? renderArmGroup('right', false) : ''}
      <path d="${torsoPath}" fill="${c.torso}"/>
      ${renderLegGroup(frontLegSide, true)}
      ${leftArmFront ? renderArmGroup('left', true) : ''}
      ${rightArmFront ? renderArmGroup('right', true) : ''}
      ${headSvg}
    </svg>
  `;
}
