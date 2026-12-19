import {
  getHandGeometryParts,
  renderArticulatedHand,
  renderRigHands,
  resolveHandMirror,
} from './hands';
import type {
  BodyBuildId,
  BodyMetrics,
  CharacterPalette,
  HandGestureId,
  Point2D,
  PoseId,
  PoseRig,
  ResolvedHandGesture,
} from './types';

const BODY_BUILD_PRESETS: Record<BodyBuildId, Omit<BodyMetrics, 'build'>> = {
  slender: {
    shoulderHalf: 27.5,
    waistHalf: 22.5,
    hipHalf: 26.5,
    limbScale: 0.87,
    neckScale: 0.91,
  },
  balanced: {
    shoulderHalf: 32.0,
    waistHalf: 28.0,
    hipHalf: 32.0,
    limbScale: 1.0,
    neckScale: 1.0,
  },
  hourglass: {
    shoulderHalf: 30.5,
    waistHalf: 23.0,
    hipHalf: 34.0,
    limbScale: 0.95,
    neckScale: 0.95,
  },
  broad: {
    shoulderHalf: 39.0,
    waistHalf: 31.5,
    hipHalf: 32.5,
    limbScale: 1.12,
    neckScale: 1.09,
  },
  relaxed: {
    shoulderHalf: 36.5,
    waistHalf: 35.5,
    hipHalf: 37.5,
    limbScale: 1.16,
    neckScale: 1.06,
  },
};

export function resolveBodyMetrics(bodyType: BodyBuildId = 'balanced', bodyScale = 0): BodyMetrics {
  const preset = BODY_BUILD_PRESETS[bodyType] ?? BODY_BUILD_PRESETS.balanced;
  const widthFactor = 1 + clamp(bodyScale, -15, 15) / 100;
  return {
    build: bodyType,
    shoulderHalf: Number((preset.shoulderHalf * widthFactor).toFixed(2)),
    waistHalf: Number((preset.waistHalf * widthFactor).toFixed(2)),
    hipHalf: Number((preset.hipHalf * widthFactor).toFixed(2)),
    limbScale: Number(clamp(preset.limbScale * (0.5 + 0.5 * widthFactor), 0.78, 1.32).toFixed(3)),
    neckScale: Number(clamp(preset.neckScale * (0.65 + 0.35 * widthFactor), 0.85, 1.18).toFixed(3)),
  };
}

const GROUND_ANKLE_Y = 328;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

function rotateAround(p: Point2D, origin: Point2D, angleDeg: number): Point2D {
  if (angleDeg === 0) return { ...p };
  const r = degToRad(angleDeg);
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const dx = p.x - origin.x;
  const dy = p.y - origin.y;
  return {
    x: origin.x + dx * cos - dy * sin,
    y: origin.y + dx * sin + dy * cos,
  };
}

function limbEnd(start: Point2D, len: number, outwardDeg: number, side: -1 | 1): Point2D {
  const rad = degToRad(outwardDeg);
  return {
    x: start.x + side * Math.sin(rad) * len,
    y: start.y + Math.cos(rad) * len,
  };
}

function forearmAngleDeg(elbow: Point2D, wrist: Point2D): number {
  return (Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x) * 180) / Math.PI - 90;
}

/**
 * 2-bone analytical IK solver for legs calibrated to GROUND_ANKLE_Y = 328.
 * Standing poses stay naturally straight (~2-3px subtle soft knee alignment, zero O-bow).
 */
function solveLegIK(params: {
  socket: Point2D;
  ankleX: number;
  liftY?: number;
  kneeOutSign: -1 | 1;
}): { knee: Point2D; ankle: Point2D } {
  const liftY = params.liftY ?? 0;
  const targetAnkle: Point2D = {
    x: params.ankleX,
    y: GROUND_ANKLE_Y - liftY,
  };

  const dx = targetAnkle.x - params.socket.x;
  const dy = targetAnkle.y - params.socket.y;
  const rawDist = Math.hypot(dx, dy) || 1;
  const segLen = liftY === 0 ? Math.max(44.5, rawDist * 0.5 + 0.08) : 45.4;
  const thighLen = segLen;
  const shinLen = segLen;
  const maxReach = thighLen + shinLen - 0.1;
  const minReach = Math.abs(thighLen - shinLen) + 6;
  const dist = clamp(rawDist, minReach, maxReach);

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const ankle: Point2D =
    rawDist > maxReach
      ? { x: params.socket.x + ux * maxReach, y: params.socket.y + uy * maxReach }
      : targetAnkle;

  const cosAlpha = clamp(
    (thighLen * thighLen + dist * dist - shinLen * shinLen) / (2 * thighLen * dist),
    -1,
    1
  );
  const alpha = Math.acos(cosAlpha);
  const baseAngle = Math.atan2(uy, ux);

  const candA: Point2D = {
    x: params.socket.x + Math.cos(baseAngle + alpha) * thighLen,
    y: params.socket.y + Math.sin(baseAngle + alpha) * thighLen,
  };
  const candB: Point2D = {
    x: params.socket.x + Math.cos(baseAngle - alpha) * thighLen,
    y: params.socket.y + Math.sin(baseAngle - alpha) * thighLen,
  };
  const knee =
    params.kneeOutSign < 0
      ? candA.x <= candB.x
        ? candA
        : candB
      : candA.x >= candB.x
      ? candA
      : candB;

  return { knee, ankle };
}

/**
 * Generates ONE continuous smooth SVG silhouette path along a 2-bone limb (p0 -> p1 -> p2).
 */
export function buildSmoothLimbPath(params: {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  r0: number;
  r1: number;
  r2: number;
  startCap?: 'round' | 'flat';
  endCap?: 'cuff' | 'wrist' | 'round';
}): string {
  const { p0, p1, p2, r0, r1, r2, startCap = 'round', endCap = 'cuff' } = params;

  const dx1 = p1.x - p0.x;
  const dy1 = p1.y - p0.y;
  const d1 = Math.hypot(dx1, dy1);
  const dx2 = p2.x - p1.x;
  const dy2 = p2.y - p1.y;
  const d2 = Math.hypot(dx2, dy2);

  if (d1 < 1 || d2 < 1) {
    const dx = p2.x - p0.x;
    const dy = p2.y - p0.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const nx = -uy;
    const ny = ux;
    const s0 = `${(p0.x + nx * r0).toFixed(1)} ${(p0.y + ny * r0).toFixed(1)}`;
    const e0 = `${(p2.x + nx * r2).toFixed(1)} ${(p2.y + ny * r2).toFixed(1)}`;
    const e1 = `${(p2.x - nx * r2).toFixed(1)} ${(p2.y - ny * r2).toFixed(1)}`;
    const s1 = `${(p0.x - nx * r0).toFixed(1)} ${(p0.y - ny * r0).toFixed(1)}`;
    const capStart =
      startCap === 'round'
        ? `Q${(p0.x - ux * r0 * 0.65).toFixed(1)} ${(p0.y - uy * r0 * 0.65).toFixed(1)} ${s0}`
        : `L${s0}`;
    const capEnd =
      endCap === 'round'
        ? `Q${(p2.x + ux * r2 * 0.65).toFixed(1)} ${(p2.y + uy * r2 * 0.65).toFixed(1)} ${e1}`
        : `Q${(p2.x + ux * 1.3).toFixed(1)} ${(p2.y + uy * 1.3).toFixed(1)} ${e1}`;
    return `M${s0} L${e0} ${capEnd} L${s1} ${capStart} Z`;
  }

  const u1 = { x: dx1 / d1, y: dy1 / d1 };
  const n1 = { x: -u1.y, y: u1.x };
  const u2 = { x: dx2 / d2, y: dy2 / d2 };
  const n2 = { x: -u2.y, y: u2.x };

  const dot = clamp(u1.x * u2.x + u1.y * u2.y, -0.92, 1);
  const cross = u1.x * u2.y - u1.y * u2.x;
  const bendAngle = Math.acos(dot);

  const bx = n1.x + n2.x;
  const by = n1.y + n2.y;
  const bLen = Math.hypot(bx, by);
  const bis = bLen > 0.05 ? { x: bx / bLen, y: by / bLen } : n1;

  const A0 = { x: p0.x + n1.x * r0, y: p0.y + n1.y * r0 };
  const B0 = { x: p0.x - n1.x * r0, y: p0.y - n1.y * r0 };
  const A2 = { x: p2.x + n2.x * r2, y: p2.y + n2.y * r2 };
  const B2 = { x: p2.x - n2.x * r2, y: p2.y - n2.y * r2 };

  const fillet = Math.min(d1 * 0.34, d2 * 0.34, r1 * 1.25);
  const innerMiterScale = clamp(1 / Math.max(0.46, Math.cos(bendAngle * 0.5)), 1, 1.22);
  const outerCtrlScale = 1.06 + (1 - dot) * 0.2;

  let sideA: string;
  let sideB: string;

  if (Math.abs(cross) < 0.05 && dot > 0.96) {
    const midA = { x: p1.x + bis.x * r1, y: p1.y + bis.y * r1 };
    const midB = { x: p1.x - bis.x * r1, y: p1.y - bis.y * r1 };
    sideA = `L${midA.x.toFixed(1)} ${midA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${midB.x.toFixed(1)} ${midB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  } else if (cross > 0) {
    const innerA = {
      x: p1.x + bis.x * (r1 * innerMiterScale),
      y: p1.y + bis.y * (r1 * innerMiterScale),
    };
    const outInB = {
      x: p1.x - u1.x * fillet - n1.x * r1,
      y: p1.y - u1.y * fillet - n1.y * r1,
    };
    const outOutB = {
      x: p1.x + u2.x * fillet - n2.x * r1,
      y: p1.y + u2.y * fillet - n2.y * r1,
    };
    const outCtrlB = {
      x: p1.x - bis.x * (r1 * outerCtrlScale),
      y: p1.y - bis.y * (r1 * outerCtrlScale),
    };
    sideA = `L${innerA.x.toFixed(1)} ${innerA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${outOutB.x.toFixed(1)} ${outOutB.y.toFixed(1)} Q${outCtrlB.x.toFixed(1)} ${outCtrlB.y.toFixed(1)} ${outInB.x.toFixed(1)} ${outInB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  } else {
    const outInA = {
      x: p1.x - u1.x * fillet + n1.x * r1,
      y: p1.y - u1.y * fillet + n1.y * r1,
    };
    const outOutA = {
      x: p1.x + u2.x * fillet + n2.x * r1,
      y: p1.y + u2.y * fillet + n2.y * r1,
    };
    const outCtrlA = {
      x: p1.x + bis.x * (r1 * outerCtrlScale),
      y: p1.y + bis.y * (r1 * outerCtrlScale),
    };
    const innerB = {
      x: p1.x - bis.x * (r1 * innerMiterScale),
      y: p1.y - bis.y * (r1 * innerMiterScale),
    };
    sideA = `L${outInA.x.toFixed(1)} ${outInA.y.toFixed(1)} Q${outCtrlA.x.toFixed(1)} ${outCtrlA.y.toFixed(1)} ${outOutA.x.toFixed(1)} ${outOutA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${innerB.x.toFixed(1)} ${innerB.y.toFixed(1)} L${B0.x.toFixed(1)} ${B0.y.toFixed(1)}`;
  }

  const endCapStr =
    endCap === 'round'
      ? `Q${(p2.x + u2.x * r2 * 0.65).toFixed(1)} ${(p2.y + u2.y * r2 * 0.65).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`
      : endCap === 'wrist'
      ? `Q${(p2.x + u2.x * 1.8).toFixed(1)} ${(p2.y + u2.y * 1.8).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`
      : `Q${(p2.x + u2.x * 1.3).toFixed(1)} ${(p2.y + u2.y * 1.3).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`;

  const startCapStr =
    startCap === 'round'
      ? `Q${(p0.x - u1.x * r0 * 0.58).toFixed(1)} ${(p0.y - u1.y * r0 * 0.58).toFixed(1)} ${A0.x.toFixed(1)} ${A0.y.toFixed(1)}`
      : `Q${(p0.x - u1.x * 1.1).toFixed(1)} ${(p0.y - u1.y * 1.1).toFixed(1)} ${A0.x.toFixed(1)} ${A0.y.toFixed(1)}`;

  return `M${A0.x.toFixed(1)} ${A0.y.toFixed(1)} ${sideA} ${endCapStr} ${sideB} ${startCapStr} Z`;
}

/**
 * Generates an open stroke path covering ONLY the elbow -> cuff -> inner-elbow forearm
 * (omitting the shoulder cap) so front-crossing sleeves separate cleanly from chest details
 * while merging seamlessly at the shoulder.
 */
export function buildForearmStrokePath(params: {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  r0: number;
  r1: number;
  r2: number;
}): string {
  const { p0, p1, p2, r0, r1, r2 } = params;
  const dx1 = p1.x - p0.x;
  const dy1 = p1.y - p0.y;
  const d1 = Math.hypot(dx1, dy1);
  const dx2 = p2.x - p1.x;
  const dy2 = p2.y - p1.y;
  const d2 = Math.hypot(dx2, dy2);
  if (d1 < 1 || d2 < 1) return '';

  const u1 = { x: dx1 / d1, y: dy1 / d1 };
  const n1 = { x: -u1.y, y: u1.x };
  const u2 = { x: dx2 / d2, y: dy2 / d2 };
  const n2 = { x: -u2.y, y: u2.x };

  const dot = clamp(u1.x * u2.x + u1.y * u2.y, -0.92, 1);
  const cross = u1.x * u2.y - u1.y * u2.x;
  const bendAngle = Math.acos(dot);

  const bx = n1.x + n2.x;
  const by = n1.y + n2.y;
  const bLen = Math.hypot(bx, by);
  const bis = bLen > 0.05 ? { x: bx / bLen, y: by / bLen } : n1;

  const A0 = { x: p0.x + n1.x * r0, y: p0.y + n1.y * r0 };
  const B0 = { x: p0.x - n1.x * r0, y: p0.y - n1.y * r0 };
  const A2 = { x: p2.x + n2.x * r2, y: p2.y + n2.y * r2 };
  const B2 = { x: p2.x - n2.x * r2, y: p2.y - n2.y * r2 };

  const startA = lerpPoint(A0, { x: p1.x + n1.x * r1, y: p1.y + n1.y * r1 }, 0.45);
  const endB = lerpPoint(B0, { x: p1.x - n1.x * r1, y: p1.y - n1.y * r1 }, 0.45);

  const fillet = Math.min(d1 * 0.34, d2 * 0.34, r1 * 1.25);
  const innerMiterScale = clamp(1 / Math.max(0.46, Math.cos(bendAngle * 0.5)), 1, 1.22);
  const outerCtrlScale = 1.06 + (1 - dot) * 0.2;

  let sideA: string;
  let sideB: string;

  if (Math.abs(cross) < 0.05 && dot > 0.96) {
    sideA = `L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  } else if (cross > 0) {
    const innerA = {
      x: p1.x + bis.x * (r1 * innerMiterScale),
      y: p1.y + bis.y * (r1 * innerMiterScale),
    };
    const outInB = {
      x: p1.x - u1.x * fillet - n1.x * r1,
      y: p1.y - u1.y * fillet - n1.y * r1,
    };
    const outOutB = {
      x: p1.x + u2.x * fillet - n2.x * r1,
      y: p1.y + u2.y * fillet - n2.y * r1,
    };
    const outCtrlB = {
      x: p1.x - bis.x * (r1 * outerCtrlScale),
      y: p1.y - bis.y * (r1 * outerCtrlScale),
    };
    sideA = `L${innerA.x.toFixed(1)} ${innerA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${outOutB.x.toFixed(1)} ${outOutB.y.toFixed(1)} Q${outCtrlB.x.toFixed(1)} ${outCtrlB.y.toFixed(1)} ${outInB.x.toFixed(1)} ${outInB.y.toFixed(1)} L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  } else {
    const outInA = {
      x: p1.x - u1.x * fillet + n1.x * r1,
      y: p1.y - u1.y * fillet + n1.y * r1,
    };
    const outOutA = {
      x: p1.x + u2.x * fillet + n2.x * r1,
      y: p1.y + u2.y * fillet + n2.y * r1,
    };
    const outCtrlA = {
      x: p1.x + bis.x * (r1 * outerCtrlScale),
      y: p1.y + bis.y * (r1 * outerCtrlScale),
    };
    const innerB = {
      x: p1.x - bis.x * (r1 * innerMiterScale),
      y: p1.y - bis.y * (r1 * innerMiterScale),
    };
    sideA = `L${outInA.x.toFixed(1)} ${outInA.y.toFixed(1)} Q${outCtrlA.x.toFixed(1)} ${outCtrlA.y.toFixed(1)} ${outOutA.x.toFixed(1)} ${outOutA.y.toFixed(1)} L${A2.x.toFixed(1)} ${A2.y.toFixed(1)}`;
    sideB = `L${innerB.x.toFixed(1)} ${innerB.y.toFixed(1)} L${endB.x.toFixed(1)} ${endB.y.toFixed(1)}`;
  }

  const endCapStr = `Q${(p2.x + u2.x * 1.3).toFixed(1)} ${(p2.y + u2.y * 1.3).toFixed(1)} ${B2.x.toFixed(1)} ${B2.y.toFixed(1)}`;
  return `M${startA.x.toFixed(1)} ${startA.y.toFixed(1)} ${sideA} ${endCapStr} ${sideB}`;
}

export function renderCleanOutlinedPath(
  d: string,
  fill: string,
  ink: string,
  strokeWidth: number
): string {
  const outerW = (strokeWidth * 2).toFixed(2);
  return `
    <path d="${d}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${d}" fill="${fill}"/>
  `;
}

export function renderArticulatedLimb(params: {
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  r1: number;
  r2: number;
  r3: number;
  fill: string;
  ink: string;
  strokeWidth: number;
  startCap?: 'round' | 'flat';
  endCap?: 'cuff' | 'wrist' | 'round';
  creaseColor?: string;
}): string {
  const {
    p1: p0,
    p2: p1,
    p3: p2,
    r1: r0,
    r2: r1,
    r3: r2,
    fill,
    ink,
    strokeWidth,
    startCap = 'round',
    endCap = 'cuff',
    creaseColor,
  } = params;

  const d = buildSmoothLimbPath({ p0, p1, p2, r0, r1, r2, startCap, endCap });

  let crease = '';
  const v1x = p0.x - p1.x;
  const v1y = p0.y - p1.y;
  const v2x = p2.x - p1.x;
  const v2y = p2.y - p1.y;
  const l1 = Math.hypot(v1x, v1y) || 1;
  const l2 = Math.hypot(v2x, v2y) || 1;
  const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);

  if (dot > -0.7 && creaseColor) {
    const bx = v1x / l1 + v2x / l2;
    const by = v1y / l1 + v2y / l2;
    const bLen = Math.hypot(bx, by) || 1;
    const ux = bx / bLen;
    const uy = by / bLen;
    const startX = p1.x + ux * (r1 * 0.92);
    const startY = p1.y + uy * (r1 * 0.92);
    const endX = p1.x + ux * (r1 * 0.18);
    const endY = p1.y + uy * (r1 * 0.18);
    crease = `<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${creaseColor}" stroke-opacity="0.42" stroke-width="${(strokeWidth * 0.7).toFixed(2)}" stroke-linecap="round"/>`;
  }

  return `
    <g>
      ${renderCleanOutlinedPath(d, fill, ink, strokeWidth)}
      ${crease}
    </g>
  `;
}

/**
 * Fuses a bare skin limb (wrist bridge or forearm) with the vector hand using a unified
 * two-pass silhouette (2x outline pass -> solid skin fill pass -> subtle inner finger lines).
 * Eliminates the black horizontal wrist cutoff seam!
 */
export function renderSeamlessSkinLimbWithHand(params: {
  p0: Point2D;
  p1: Point2D;
  wrist: Point2D;
  r0: number;
  r1: number;
  rWrist: number;
  side: 'left' | 'right';
  gesture: ResolvedHandGesture;
  handAngle: number;
  palette: CharacterPalette;
  startCap?: 'round' | 'flat';
  creaseColor?: string;
}): string {
  const {
    p0,
    p1,
    wrist,
    r0,
    r1,
    rWrist,
    side,
    gesture,
    handAngle,
    palette,
    startCap = 'flat',
    creaseColor,
  } = params;

  const limbPath = buildSmoothLimbPath({
    p0,
    p1,
    p2: wrist,
    r0,
    r1,
    r2: rWrist,
    startCap,
    endCap: 'wrist',
  });

  const outerW = (palette.strokeWidth * 1.95).toFixed(2);
  const mirror = resolveHandMirror(side, handAngle);
  const scaleX = mirror ? -1 : 1;
  const handTransform = `translate(${wrist.x.toFixed(1)}, ${wrist.y.toFixed(1)}) rotate(${handAngle.toFixed(1)}) scale(${scaleX}, 1)`;
  const handParts = getHandGeometryParts(gesture, palette);

  let crease = '';
  const v1x = p0.x - p1.x;
  const v1y = p0.y - p1.y;
  const v2x = wrist.x - p1.x;
  const v2y = wrist.y - p1.y;
  const l1 = Math.hypot(v1x, v1y) || 1;
  const l2 = Math.hypot(v2x, v2y) || 1;
  const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
  if (dot > -0.7 && creaseColor) {
    const bx = v1x / l1 + v2x / l2;
    const by = v1y / l1 + v2y / l2;
    const bLen = Math.hypot(bx, by) || 1;
    const ux = bx / bLen;
    const uy = by / bLen;
    crease = `<line x1="${(p1.x + ux * (r1 * 0.88)).toFixed(1)}" y1="${(p1.y + uy * (r1 * 0.88)).toFixed(1)}" x2="${(p1.x + ux * (r1 * 0.18)).toFixed(1)}" y2="${(p1.y + uy * (r1 * 0.18)).toFixed(1)}" stroke="${creaseColor}" stroke-opacity="0.4" stroke-width="${(palette.strokeWidth * 0.68).toFixed(2)}" stroke-linecap="round"/>`;
  }

  return `
    <g>
      <!-- Pass 1: Unified outer ink stroke for bare skin + hand -->
      <g stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round" fill="none">
        <path d="${limbPath}"/>
        ${
          handParts.outlinePaths.length
            ? `<g transform="${handTransform}">${handParts.outlinePaths.map((d) => `<path d="${d}"/>`).join('')}</g>`
            : ''
        }
      </g>
      <!-- Pass 2: Seamless skin interior fill (zero wrist seam!) -->
      <g fill="${palette.skin}">
        <path d="${limbPath}"/>
        ${
          handParts.outlinePaths.length
            ? `<g transform="${handTransform}">${handParts.outlinePaths.map((d) => `<path d="${d}"/>`).join('')}</g>`
            : ''
        }
      </g>
      <!-- Pass 3: Delicate anatomical details -->
      ${crease}
      ${
        handParts.detailPaths.length
          ? `<g transform="${handTransform}">${handParts.detailPaths.join('')}</g>`
          : ''
      }
    </g>
  `;
}

/**
 * Seamless bare wrist + hand assembly for long-sleeve cuffs (zero black line across wrist).
 */
export function renderExposedWristAndHand(params: {
  side: 'left' | 'right';
  elbow: Point2D;
  wrist: Point2D;
  gesture: ResolvedHandGesture;
  handAngle: number;
  palette: CharacterPalette;
  limbScale?: number;
}): string {
  const { side, elbow, wrist, gesture, handAngle, palette, limbScale = 1 } = params;
  const pStart = lerpPoint(elbow, wrist, 0.72);
  const pMid = lerpPoint(pStart, wrist, 0.5);
  return renderSeamlessSkinLimbWithHand({
    p0: pStart,
    p1: pMid,
    wrist,
    r0: clamp(4.5 * limbScale, 4.0, 5.2),
    r1: clamp(4.3 * limbScale, 3.9, 4.9),
    rWrist: clamp(4.1 * (0.94 + (limbScale - 1) * 0.45), 3.7, 4.5),
    side,
    gesture,
    handAngle,
    palette,
    startCap: 'flat',
  });
}

interface PoseKinematicsSpec {
  pelvisShiftX: number;
  pelvisTilt: number;
  baseSpineLean: number;
  shoulderTiltOffset: number;
  armL: { upper: number; fore: number; z: 'behind' | 'front'; gesture: ResolvedHandGesture; spreadWeight: number };
  armR: { upper: number; fore: number; z: 'behind' | 'front'; gesture: ResolvedHandGesture; spreadWeight: number };
  legL: { ankleOffsetX: number; liftY: number; footAngle: number; kneeOutSign?: -1 | 1 };
  legR: { ankleOffsetX: number; liftY: number; footAngle: number; kneeOutSign?: -1 | 1 };
  propHand: 'left' | 'right';
  propMode: 'handheld' | 'crookHang';
  handBiasL?: number;
  handBiasR?: number;
}

const POSE_SPECS: Record<PoseId, PoseKinematicsSpec> = {
  standingCalm: {
    pelvisShiftX: 0,
    pelvisTilt: 0,
    baseSpineLean: 0,
    shoulderTiltOffset: 0,
    armL: { upper: 15, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 1 },
    armR: { upper: 15, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 1 },
    legL: { ankleOffsetX: -14, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 14, liftY: 0, footAngle: 0 },
    propHand: 'left',
    propMode: 'handheld',
  },
  handOnHip: {
    pelvisShiftX: 3,
    pelvisTilt: -4,
    baseSpineLean: -3,
    shoulderTiltOffset: 2,
    armL: { upper: 36, fore: -44, z: 'front', gesture: 'fist', spreadWeight: 0.2 },
    armR: { upper: 16, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 1 },
    legL: { ankleOffsetX: -19, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 12, liftY: 0, footAngle: 0 },
    propHand: 'right',
    propMode: 'handheld',
    handBiasL: 20,
  },
  crossedArms: {
    pelvisShiftX: -1,
    pelvisTilt: 2,
    baseSpineLean: -1,
    shoulderTiltOffset: 1,
    armL: { upper: 14, fore: -96, z: 'front', gesture: 'relaxed', spreadWeight: 0 },
    armR: { upper: 14, fore: -102, z: 'front', gesture: 'pocketTucked', spreadWeight: 0 },
    legL: { ankleOffsetX: -14, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 14, liftY: 0, footAngle: 0 },
    propHand: 'left',
    propMode: 'crookHang',
    handBiasL: 18,
  },
  walkingStride: {
    pelvisShiftX: 1,
    pelvisTilt: 2,
    baseSpineLean: 3,
    shoulderTiltOffset: -2,
    armL: { upper: 20, fore: 12, z: 'behind', gesture: 'relaxed', spreadWeight: 0.8 },
    armR: { upper: 16, fore: 28, z: 'behind', gesture: 'relaxed', spreadWeight: 0.8 },
    legL: { ankleOffsetX: -12, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 19, liftY: 4, footAngle: 9 },
    propHand: 'left',
    propMode: 'handheld',
  },
  pocketRelaxed: {
    pelvisShiftX: -3,
    pelvisTilt: 4,
    baseSpineLean: 2,
    shoulderTiltOffset: -2,
    armL: { upper: 15, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 1 },
    armR: { upper: 16, fore: -24, z: 'front', gesture: 'pocketTucked', spreadWeight: 0 },
    legL: { ankleOffsetX: -11, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 18, liftY: 0, footAngle: 0 },
    propHand: 'left',
    propMode: 'handheld',
  },
  friendlyWave: {
    pelvisShiftX: -2,
    pelvisTilt: 2,
    baseSpineLean: -2,
    shoulderTiltOffset: 3,
    armL: { upper: 15, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 0.9 },
    armR: { upper: 86, fore: 162, z: 'behind', gesture: 'openWave', spreadWeight: 0.35 },
    legL: { ankleOffsetX: -13, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 18, liftY: 0, footAngle: 0 },
    propHand: 'left',
    propMode: 'handheld',
  },
  presenting: {
    pelvisShiftX: -2,
    pelvisTilt: 2,
    baseSpineLean: -2,
    shoulderTiltOffset: 2,
    armL: { upper: 16, fore: -26, z: 'front', gesture: 'pocketTucked', spreadWeight: 0 },
    armR: { upper: 42, fore: 92, z: 'behind', gesture: 'openWave', spreadWeight: 0.6 },
    legL: { ankleOffsetX: -13, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 18, liftY: 0, footAngle: 0 },
    propHand: 'right',
    propMode: 'handheld',
  },
  thinkingChin: {
    pelvisShiftX: 2,
    pelvisTilt: -3,
    baseSpineLean: 2,
    shoulderTiltOffset: 1,
    armL: { upper: 15, fore: 10, z: 'behind', gesture: 'relaxed', spreadWeight: 0.9 },
    armR: { upper: 28, fore: -140, z: 'front', gesture: 'relaxed', spreadWeight: 0 },
    legL: { ankleOffsetX: -13, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 14, liftY: 0, footAngle: 0 },
    propHand: 'left',
    propMode: 'handheld',
    handBiasR: 10,
  },
  peaceCheer: {
    pelvisShiftX: -3,
    pelvisTilt: 4,
    baseSpineLean: -3,
    shoulderTiltOffset: 3,
    armL: { upper: 24, fore: 32, z: 'behind', gesture: 'openWave', spreadWeight: 0.7 },
    armR: { upper: 92, fore: 166, z: 'behind', gesture: 'peaceSign', spreadWeight: 0.35 },
    legL: { ankleOffsetX: -12, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: 28, liftY: 11, footAngle: 16 },
    propHand: 'left',
    propMode: 'handheld',
  },
  leaningCool: {
    pelvisShiftX: 4,
    pelvisTilt: -5,
    baseSpineLean: 6,
    shoulderTiltOffset: -4,
    armL: { upper: 18, fore: -22, z: 'front', gesture: 'pocketTucked', spreadWeight: 0 },
    armR: { upper: 20, fore: 34, z: 'behind', gesture: 'thumbsUp', spreadWeight: 0.7 },
    legL: { ankleOffsetX: -10, liftY: 0, footAngle: 0 },
    legR: { ankleOffsetX: -3, liftY: 3, footAngle: -6, kneeOutSign: 1 },
    propHand: 'right',
    propMode: 'handheld',
  },
};

export function getPoseRig(
  pose: PoseId,
  params?: {
    bodyType?: BodyBuildId;
    bodyScale?: number;
    spineLean?: number;
    headTilt?: number;
    armSpread?: number;
    handGesture?: HandGestureId;
    hasHandheldProp?: boolean;
  }
): PoseRig {
  const spec = POSE_SPECS[pose] ?? POSE_SPECS.standingCalm;
  const metrics = resolveBodyMetrics(params?.bodyType ?? 'balanced', params?.bodyScale ?? 0);
  const spineLean = spec.baseSpineLean + (params?.spineLean ?? 0);
  const headTilt = params?.headTilt ?? 0;
  const armSpread = params?.armSpread ?? 0;

  const pelvisCenter: Point2D = {
    x: 100 + spec.pelvisShiftX,
    y: 230,
  };

  // Spine FK chain
  const waistCenter = rotateAround({ x: pelvisCenter.x, y: 210 }, pelvisCenter, spineLean);
  const chestCenter = rotateAround({ x: pelvisCenter.x, y: 151 }, pelvisCenter, spineLean);
  const neckBase = rotateAround({ x: pelvisCenter.x, y: 140 }, pelvisCenter, spineLean);
  const neckTop = rotateAround({ x: pelvisCenter.x, y: 120 }, pelvisCenter, spineLean);

  // Head rides on neckTop
  const headOffset: Point2D = {
    x: neckTop.x - 100,
    y: neckTop.y - 120,
  };
  const headRotation = spineLean * 0.75 + headTilt;

  // Natural sloped shoulders calibrated dynamically to body build width
  const shoulderRot = spineLean + spec.shoulderTiltOffset;
  const shoulderDrop = 6.5 + (metrics.shoulderHalf - 32) * 0.14;
  const shoulderL = rotateAround(
    { x: chestCenter.x - metrics.shoulderHalf, y: chestCenter.y + shoulderDrop },
    chestCenter,
    shoulderRot
  );
  const shoulderR = rotateAround(
    { x: chestCenter.x + metrics.shoulderHalf, y: chestCenter.y + shoulderDrop },
    chestCenter,
    shoulderRot
  );
  const waistL = rotateAround(
    { x: waistCenter.x - metrics.waistHalf, y: waistCenter.y },
    waistCenter,
    spineLean
  );
  const waistR = rotateAround(
    { x: waistCenter.x + metrics.waistHalf, y: waistCenter.y },
    waistCenter,
    spineLean
  );
  const hipL = rotateAround(
    { x: pelvisCenter.x - metrics.hipHalf, y: pelvisCenter.y + 4 },
    pelvisCenter,
    spec.pelvisTilt
  );
  const hipR = rotateAround(
    { x: pelvisCenter.x + metrics.hipHalf, y: pelvisCenter.y + 4 },
    pelvisCenter,
    spec.pelvisTilt
  );
  const crotch = rotateAround(
    { x: pelvisCenter.x, y: pelvisCenter.y + 18 },
    pelvisCenter,
    spec.pelvisTilt
  );

  // Arm FK chain scaled naturally to torso shoulder span
  const upperLen = 37;
  const foreLen =
    pose === 'crossedArms' ? 54 * (0.4 + 0.6 * (metrics.shoulderHalf / 32)) : 34;

  const upperAngleL = spec.armL.upper + armSpread * spec.armL.spreadWeight;
  const foreAngleL = spec.armL.fore + armSpread * spec.armL.spreadWeight * 0.65;
  const upperAngleR = spec.armR.upper + armSpread * spec.armR.spreadWeight;
  const foreAngleR = spec.armR.fore + armSpread * spec.armR.spreadWeight * 0.65;

  const elbowL = limbEnd(shoulderL, upperLen, upperAngleL + spineLean * 0.35, -1);
  let wristL = limbEnd(elbowL, foreLen, foreAngleL + spineLean * 0.35, -1);

  const elbowR = limbEnd(shoulderR, upperLen, upperAngleR - spineLean * 0.35, 1);
  let wristR = limbEnd(elbowR, foreLen, foreAngleR - spineLean * 0.35, 1);

  if (pose !== 'crossedArms' && spec.armL.gesture === 'pocketTucked') {
    wristL = { x: hipL.x + 8 * metrics.limbScale, y: hipL.y + 3 };
  }
  if (pose !== 'crossedArms' && spec.armR.gesture === 'pocketTucked') {
    wristR = { x: hipR.x - 8 * metrics.limbScale, y: hipR.y + 3 };
  }
  if (pose === 'thinkingChin') {
    wristR = { x: neckTop.x + 12, y: neckTop.y - 2 };
  }

  // Leg IK chain calibrated proportionally to hip width and GROUND_ANKLE_Y = 328
  const socketInset = metrics.hipHalf * 0.47;
  const socketL: Point2D = { x: hipL.x + socketInset, y: hipL.y + 4 };
  const socketR: Point2D = { x: hipR.x - socketInset, y: hipR.y + 4 };
  const stanceScale = clamp(metrics.hipHalf / 32, 0.84, 1.18);

  const legL = solveLegIK({
    socket: socketL,
    ankleX: pelvisCenter.x + spec.legL.ankleOffsetX * stanceScale,
    liftY: spec.legL.liftY,
    kneeOutSign: spec.legL.kneeOutSign ?? -1,
  });
  const legR = solveLegIK({
    socket: socketR,
    ankleX: pelvisCenter.x + spec.legR.ankleOffsetX * (pose === 'leaningCool' ? 1 : stanceScale),
    liftY: spec.legR.liftY,
    kneeOutSign: spec.legR.kneeOutSign ?? 1,
  });

  // Resolve hand gestures
  let handGestureL: ResolvedHandGesture = spec.armL.gesture;
  let handGestureR: ResolvedHandGesture = spec.armR.gesture;

  const customGesture = params?.handGesture;
  if (customGesture && customGesture !== 'auto') {
    if (pose === 'crossedArms' || pose === 'pocketRelaxed' || pose === 'thinkingChin') {
      handGestureL = customGesture;
    } else if (
      pose === 'leaningCool' ||
      pose === 'friendlyWave' ||
      pose === 'peaceCheer' ||
      pose === 'presenting' ||
      pose === 'handOnHip'
    ) {
      handGestureR = customGesture;
    } else {
      handGestureL = customGesture;
      handGestureR = customGesture;
    }
  }

  if (params?.hasHandheldProp && spec.propMode === 'handheld') {
    if (spec.propHand === 'left' && handGestureL !== 'pocketTucked') {
      handGestureL = 'holding';
    } else if (spec.propHand === 'right' && handGestureR !== 'pocketTucked') {
      handGestureR = 'holding';
    }
  }

  const handAngleL = forearmAngleDeg(elbowL, wristL) + (spec.handBiasL ?? 0);
  const handAngleR = forearmAngleDeg(elbowR, wristR) + (spec.handBiasR ?? 0);

  const propElbow = spec.propHand === 'left' ? elbowL : elbowR;
  const propWrist = spec.propHand === 'left' ? wristL : wristR;
  const fdx = propWrist.x - propElbow.x;
  const fdy = propWrist.y - propElbow.y;
  const fLen = Math.hypot(fdx, fdy) || 1;
  const palmGripPoint: Point2D = {
    x: propWrist.x + (fdx / fLen) * 6.5,
    y: propWrist.y + (fdy / fLen) * 6.5,
  };

  const propAnchor =
    spec.propMode === 'crookHang' ? lerpPoint(elbowL, wristL, 0.35) : palmGripPoint;
  const propAngle =
    spec.propMode === 'crookHang'
      ? 0
      : (spec.propHand === 'left' ? handAngleL : handAngleR) * 0.25;

  return {
    id: pose,
    metrics,
    pelvisCenter,
    pelvisTilt: spec.pelvisTilt,
    spineLean,
    neckTop,
    neckBase,
    headOffset,
    headRotation,
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    handAngleL,
    handAngleR,
    handGestureL,
    handGestureR,
    armsOrder: {
      left: spec.armL.z,
      right: spec.armR.z,
    },
    waistL,
    waistR,
    hipL,
    hipR,
    crotch,
    kneeL: legL.knee,
    kneeR: legR.knee,
    ankleL: legL.ankle,
    ankleR: legR.ankle,
    footAngleL: spec.legL.footAngle,
    footAngleR: spec.legR.footAngle,
    armsOverTorso: spec.armL.z === 'front' || spec.armR.z === 'front',
    propHand: spec.propHand,
    propAnchor,
    propAngle,
    propMode: spec.propMode,
  };
}

export function renderHandsOnly(rig: PoseRig, palette: CharacterPalette): string {
  return renderRigHands(rig, palette);
}

export function renderSingleArmSkin(
  side: 'left' | 'right',
  rig: PoseRig,
  palette: CharacterPalette,
  fromMidUpperArm = false
): string {
  const shoulder = side === 'left' ? rig.shoulderL : rig.shoulderR;
  const elbow = side === 'left' ? rig.elbowL : rig.elbowR;
  const wrist = side === 'left' ? rig.wristL : rig.wristR;
  const gesture = side === 'left' ? rig.handGestureL : rig.handGestureR;
  const handAngle = side === 'left' ? rig.handAngleL : rig.handAngleR;
  const ls = rig.metrics.limbScale;

  const start = fromMidUpperArm ? lerpPoint(shoulder, elbow, 0.36) : shoulder;

  return renderSeamlessSkinLimbWithHand({
    p0: start,
    p1: elbow,
    wrist,
    r0: (fromMidUpperArm ? 6.8 : 8.5) * ls,
    r1: 6.0 * ls,
    rWrist: clamp(4.3 * (0.94 + (ls - 1) * 0.45), 3.7, 4.6),
    side,
    gesture,
    handAngle,
    palette,
    startCap: fromMidUpperArm ? 'flat' : 'round',
    creaseColor: palette.ink,
  });
}

export function renderLegsSkin(rig: PoseRig, palette: CharacterPalette): string {
  const ls = rig.metrics.limbScale;
  const socketInset = rig.metrics.hipHalf * 0.47;
  const socketL: Point2D = { x: rig.hipL.x + socketInset, y: rig.hipL.y + 4 };
  const socketR: Point2D = { x: rig.hipR.x - socketInset, y: rig.hipR.y + 4 };

  const legL = renderArticulatedLimb({
    p1: socketL,
    p2: rig.kneeL,
    p3: rig.ankleL,
    r1: 11.2 * ls,
    r2: 8.2 * ls,
    r3: clamp(5.4 * ls, 4.8, 6.2),
    fill: palette.skin,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
    endCap: 'wrist',
    creaseColor: palette.ink,
  });

  const legR = renderArticulatedLimb({
    p1: socketR,
    p2: rig.kneeR,
    p3: rig.ankleR,
    r1: 11.2 * ls,
    r2: 8.2 * ls,
    r3: clamp(5.4 * ls, 4.8, 6.2),
    fill: palette.skin,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
    endCap: 'wrist',
    creaseColor: palette.ink,
  });

  return `${legL}${legR}`;
}

export function renderSkeletonGuides(rig: PoseRig, isFullBody: boolean): string {
  const bone = (a: Point2D, b: Point2D) =>
    `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`;
  const joint = (p: Point2D, r = 2.5) =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="#ffffff" stroke="#2563eb" stroke-width="1.35"/>`;

  const headCenter = rotateAround(
    { x: 100 + rig.headOffset.x, y: 90 + rig.headOffset.y },
    { x: 100 + rig.headOffset.x, y: 120 + rig.headOffset.y },
    rig.headRotation
  );

  return `
    <g stroke="#2563eb" stroke-opacity="0.48" stroke-width="1.25" stroke-dasharray="3 3" fill="none">
      ${bone(rig.pelvisCenter, rig.neckBase)}
      ${bone(rig.neckBase, rig.neckTop)}
      ${bone(rig.neckTop, headCenter)}
      ${bone(rig.shoulderL, rig.shoulderR)}
      ${bone(rig.shoulderL, rig.elbowL)}
      ${bone(rig.elbowL, rig.wristL)}
      ${bone(rig.shoulderR, rig.elbowR)}
      ${bone(rig.elbowR, rig.wristR)}
      ${
        isFullBody
          ? `${bone(rig.hipL, rig.hipR)}
             ${bone({ x: rig.hipL.x + 15, y: rig.hipL.y + 4 }, rig.kneeL)}
             ${bone(rig.kneeL, rig.ankleL)}
             ${bone({ x: rig.hipR.x - 15, y: rig.hipR.y + 4 }, rig.kneeR)}
             ${bone(rig.kneeR, rig.ankleR)}`
          : ''
      }
    </g>
    <g>
      ${joint(headCenter, 2.3)}
      ${joint(rig.neckTop, 2.2)}
      ${joint(rig.shoulderL)}
      ${joint(rig.shoulderR)}
      ${joint(rig.elbowL)}
      ${joint(rig.elbowR)}
      ${joint(rig.wristL, 2.1)}
      ${joint(rig.wristR, 2.1)}
      ${
        isFullBody
          ? `${joint(rig.pelvisCenter, 2.8)}
             ${joint(rig.kneeL)}
             ${joint(rig.kneeR)}
             ${joint(rig.ankleL, 2.1)}
             ${joint(rig.ankleR, 2.1)}`
          : ''
      }
    </g>
  `;
}

export { renderArticulatedHand };
