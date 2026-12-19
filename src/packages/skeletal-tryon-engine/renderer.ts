import { resolvePalette } from '../character-engine/core/colorizer';
import {
  renderEditorialModelShoe,
  renderModelBareFoot,
  resolveFootShadowAnchor,
} from '../character-engine/geometry/footGeometry';
import { TRYON_HAIR_PARTS, renderTryOnHairChestDrape } from './hairStyles';
import {
  BROW_PARTS,
  EYE_PARTS,
  HEAD_SHAPE_PARTS,
  MOUTH_PARTS,
  NOSE_PARTS,
} from '../character-engine/renderers/editorial/headParts';
import type {
  FigureCharacter,
  LayerRenderContext,
  PartDefinition,
  ResolvedPalette,
} from '../character-engine/types';
import {
  applyHemWindFfd,
  CANVAS_H,
  CANVAS_W,
  solveShoulderArmscyeContract,
  solveTryOnAnchorRig,
} from './anchorRig';
import { buildFabricShaders } from './fabricDefs';
import {
  renderBodiceBlock,
  renderCoutureAccents,
  renderHemBlock,
  renderSleeveBlock,
} from './patternBlocks';
import { RUNWAY_POSES } from './poses';
import {
  renderTryOnHandOnRig,
  resolveDefaultHandAssetId,
  type TryOnHandStyle,
} from './tryOnHands';
import type {
  CoutureGarmentSpec,
  EditorialTryOnModelSpec,
  GarmentColorway,
  SleeveBlockId,
  SolvedTryOnRig,
  TryOnRenderOptions,
} from './types';

function f(n: number): string {
  return n.toFixed(1);
}

/** 从原版时装插画部件表中查找指定切片并执行渲染 */
function renderEditorialSlice(
  parts: PartDefinition[],
  partId: string,
  plane: string,
  ctx: LayerRenderContext
): string {
  const found = parts.find((p) => p.id === partId) ?? parts[0];
  if (!found) return '';
  return found.slices
    .filter((s) => s.plane === plane)
    .map((s) => s.render(ctx))
    .join('\n');
}

/**
 * 构造原版 character-engine 的 LayerRenderContext 桥接对象：
 * 让试衣间零拷贝复用「时装插画」原版的脸型、裁剪虹膜眼、眉鼻唇与多切片发丝，
 * 彻底告别粗糙假人头，呈现 100% 纯正的商业画册模特气质。
 */
function buildEditorialBridgeContext(
  model: EditorialTryOnModelSpec,
  rig: SolvedTryOnRig,
  clipPrefix: string
): { ctx: LayerRenderContext; palette: ResolvedPalette } {
  const palette = resolvePalette({
    skin: model.skinHex,
    hair: model.hairHex,
    iris: model.irisHex,
    lips: model.lipHex,
    topPrimary: '#D8C8B4',
    topSecondary: '#5D4030',
    outerPrimary: '#C9A47C',
    outerSecondary: '#3E2E24',
    bottomsPrimary: '#282A30',
    bottomsSecondary: '#1B1C20',
    shoesPrimary: model.shoeHex,
    shoesSecondary: '#1A1818',
    accentPrimary: '#C84B31',
    accentSecondary: '#D8AE5B',
  });

  // 最小合规 FigureCharacter 桥接壳（仅用于原版 headParts / hairParts 读取 pupilShape 等只读字段）
  const bridgeCharacter: FigureCharacter = {
    id: `tryon-${model.id}`,
    artEngine: 'editorial-fashion',
    seed: model.id,
    regionGroup: 'china',
    regionId: 'cn-jiangnan',
    styleId: 'urban-commute',
    name: model.name.zh,
    role: model.title.zh,
    updatedAt: '2026-01-01T00:00:00.000Z',
    headScale: 1,
    headTilt: rig.headTiltDeg,
    parts: {
      silhouette: model.silhouette,
      pose: 'atEase',
      headShape: model.headShapeId,
      emotion: 'neutral',
      eyes: model.eyesId,
      pupilShape: 'round',
      brows: model.browsId,
      nose: model.noseId,
      mouth: model.mouthId,
      cheek: 'none',
      hair: model.hairId,
      innerTop: 'silkBlouse',
      outerwear: 'none',
      bottoms: 'tailoredTrousers',
      socks: 'none',
      shoes: model.shoeId,
      eyewear: 'none',
      headwear: 'none',
      neckBag: 'none',
      prop: 'none',
    },
    colors: {
      skin: model.skinHex,
      hair: model.hairHex,
      iris: model.irisHex,
      lips: model.lipHex,
      topPrimary: '#D8C8B4',
      topSecondary: '#5D4030',
      outerPrimary: '#C9A47C',
      outerSecondary: '#3E2E24',
      bottomsPrimary: '#282A30',
      bottomsSecondary: '#1B1C20',
      shoesPrimary: model.shoeHex,
      shoesSecondary: '#1A1818',
      accentPrimary: '#C84B31',
      accentSecondary: '#D8AE5B',
    },
  };

  const ctx: LayerRenderContext = {
    character: bridgeCharacter,
    rig: rig.anatomy,
    palette,
    gaze: rig.gaze,
    clipPrefix,
  };

  return { ctx, palette };
}

/** 单侧真实解剖裸臂的几何解算数据（供一体化肩颈素体与前后裸臂共享同一外轮廓切点，彻底消灭纸娃娃拼接缝） */
interface SolvedBareArmGeometry {
  side: 'left' | 'right';
  p0: { x: number; y: number };
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  r0: number;
  /** 外侧三角肌切点（斜方肌曲线 C1 相切汇入此点，实现零棱角圆滑真人肩头） */
  outerStart: { x: number; y: number };
  /** 外侧手臂向上的单位切向矢量（用于构造斜方肌→三角肌的 C1 平滑圆肩控制点） */
  outerUpTangent: { x: number; y: number };
  /** 真实解剖腋窝折痕起点（位于上臂内侧约 28% 处，避免黑线直插锁骨/裸肩） */
  innerArmpitStart: { x: number; y: number };
  /** 腋下柔化收尾点（向胸侧微收一小段形成自然腋窝软折） */
  innerAxillaFold: { x: number; y: number };
  /** 外侧完整轮廓段（从 outerStart 顺滑延伸至手腕外缘） */
  outerStrokePath: string;
  /** 内侧完整轮廓段（从腋窝柔折点顺滑延伸至手腕内缘，腕口完全开放） */
  innerStrokePath: string;
  /** 完整手臂肤色闭合填充路径（腕端微延 3.4px 与手掌无缝衔接，肩端融入躯干无凸耳） */
  fillPath: string;
  /** 仅手腕至掌根短袖口段（穿长袖/灯笼袖/喇叭袖/广袖时替代完整裸臂，彻底杜绝肩腋肤色溢穿） */
  wristStubSvg: string;
  /** 屈肘时的柔和肘窝皮肤折痕 */
  elbowSkinCrease: string;
  /** 共享解剖胸廓侧壁腋窝锚点 */
  torsoAxilla: { x: number; y: number };
  /** 连续抬臂系数 0..1 */
  el: number;
}

/**
 * 求解单侧真实真人裸臂几何（与一体化肩颈素体共用 outerStart 与切向）：
 * - 真实臂围：上臂直径 ~18.4px（r0=9.2）、肘部 ~15.2px（r1=7.6）、手腕 ~10.7px（r2=5.35）；
 * - 腕口完全开放无横切线；腋窝起点落在真实腋下折痕位而非肩顶。
 */
function solveBareArmGeometry(
  side: 'left' | 'right',
  rig: SolvedTryOnRig,
  palette: ResolvedPalette
): SolvedBareArmGeometry {
  const { anatomy } = rig;
  const isLeft = side === 'left';
  const p0 = isLeft ? anatomy.leftShoulder : anatomy.rightShoulder;
  const p1 = isLeft ? anatomy.leftElbow : anatomy.rightElbow;
  const p2 = isLeft ? anatomy.leftWrist : anatomy.rightWrist;

  const armScale = anatomy.armWidth / 16.4;
  const r0 = 9.2 * armScale;
  const r1 = 7.6 * armScale;
  const r2 = 5.35 * armScale;

  const uDx = p1.x - p0.x;
  const uDy = p1.y - p0.y;
  const uLen = Math.hypot(uDx, uDy) || 1;
  const s1ux = uDx / uLen;
  const s1uy = uDy / uLen;
  const s1nx = -s1uy;
  const s1ny = s1ux;

  const fDx = p2.x - p1.x;
  const fDy = p2.y - p1.y;
  const fLen = Math.hypot(fDx, fDy) || 1;
  const s2ux = fDx / fLen;
  const s2uy = fDy / fLen;
  const s2nx = -s2uy;
  const s2ny = s2ux;

  const cross = s1ux * s2uy - s1uy * s2ux;
  const dot = Math.max(-0.92, Math.min(1, s1ux * s2ux + s1uy * s2uy));
  const bendStrength = Math.max(0, 1 - dot) * 0.5;

  let mx = s1nx + s2nx;
  let my = s1ny + s2ny;
  const mLen = Math.hypot(mx, my);
  if (mLen < 0.08) {
    mx = s1nx;
    my = s1ny;
  } else {
    mx /= mLen;
    my /= mLen;
  }

  const miterScale = Math.min(1.16, 1 / Math.max(0.75, Math.cos(Math.acos(dot) * 0.5)));
  const plusIsInnerBend = cross > 0.06;
  const minusIsInnerBend = cross < -0.06;

  // 肩端外侧与内侧起点、腕端终点
  const a0 = { x: p0.x + s1nx * r0, y: p0.y + s1ny * r0 };
  const b0 = { x: p0.x - s1nx * r0, y: p0.y - s1ny * r0 };
  const a2 = { x: p2.x + s2nx * r2, y: p2.y + s2ny * r2 };
  const b2 = { x: p2.x - s2nx * r2, y: p2.y - s2ny * r2 };

  const elbowSpan = r1 * (0.48 + bendStrength * 0.34);
  const a1Pre = { x: p1.x - s1ux * elbowSpan + s1nx * r1, y: p1.y - s1uy * elbowSpan + s1ny * r1 };
  const a1Post = { x: p1.x + s2ux * elbowSpan + s2nx * r1, y: p1.y + s2uy * elbowSpan + s2ny * r1 };
  const a1Corner = plusIsInnerBend
    ? {
        x: p1.x + mx * (r1 * Math.max(0.62, 0.94 - bendStrength * 0.22)),
        y: p1.y + my * (r1 * Math.max(0.62, 0.94 - bendStrength * 0.22)),
      }
    : { x: p1.x + mx * (r1 * miterScale), y: p1.y + my * (r1 * miterScale) };

  const b1Pre = { x: p1.x - s1ux * elbowSpan - s1nx * r1, y: p1.y - s1uy * elbowSpan - s1ny * r1 };
  const b1Post = { x: p1.x + s2ux * elbowSpan - s2nx * r1, y: p1.y + s2uy * elbowSpan - s2ny * r1 };
  const b1Corner = minusIsInnerBend
    ? {
        x: p1.x - mx * (r1 * Math.max(0.62, 0.94 - bendStrength * 0.22)),
        y: p1.y - my * (r1 * Math.max(0.62, 0.94 - bendStrength * 0.22)),
      }
    : { x: p1.x - mx * (r1 * miterScale), y: p1.y - my * (r1 * miterScale) };

  // 真实肌肉弧度：上臂自然柔和、小臂近肘饱满后匀称收细至手腕
  const upMid = { x: p0.x + uDx * 0.44, y: p0.y + uDy * 0.44 };
  const lowMid = { x: p1.x + fDx * 0.3, y: p1.y + fDy * 0.3 };
  const rUpMid = (r0 * 0.56 + r1 * 0.44) * 1.1;
  const rLowMid = (r1 * 0.68 + r2 * 0.32) * 1.13;

  const aUpCtrl = { x: upMid.x + s1nx * rUpMid, y: upMid.y + s1ny * rUpMid };
  const bUpCtrl = { x: upMid.x - s1nx * rUpMid, y: upMid.y - s1ny * rUpMid };
  const aLowCtrl = { x: lowMid.x + s2nx * rLowMid, y: lowMid.y + s2ny * rLowMid };
  const bLowCtrl = { x: lowMid.x - s2nx * rLowMid, y: lowMid.y - s2ny * rLowMid };

  const plusSideSeg = plusIsInnerBend
    ? `Q ${f(aUpCtrl.x)} ${f(aUpCtrl.y)} ${f(a1Corner.x)} ${f(a1Corner.y)} Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a2.x)} ${f(a2.y)}`
    : `Q ${f(aUpCtrl.x)} ${f(aUpCtrl.y)} ${f(a1Pre.x)} ${f(a1Pre.y)} Q ${f(a1Corner.x)} ${f(a1Corner.y)} ${f(a1Post.x)} ${f(a1Post.y)} Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a2.x)} ${f(a2.y)}`;

  const minusSideSegForward = minusIsInnerBend
    ? `Q ${f(bUpCtrl.x)} ${f(bUpCtrl.y)} ${f(b1Corner.x)} ${f(b1Corner.y)} Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b2.x)} ${f(b2.y)}`
    : `Q ${f(bUpCtrl.x)} ${f(bUpCtrl.y)} ${f(b1Pre.x)} ${f(b1Pre.y)} Q ${f(b1Corner.x)} ${f(b1Corner.y)} ${f(b1Post.x)} ${f(b1Post.y)} Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b2.x)} ${f(b2.y)}`;

  const minusSideSegReverse = minusIsInnerBend
    ? `Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b1Corner.x)} ${f(b1Corner.y)} Q ${f(bUpCtrl.x)} ${f(bUpCtrl.y)} ${f(b0.x)} ${f(b0.y)}`
    : `Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b1Post.x)} ${f(b1Post.y)} Q ${f(b1Corner.x)} ${f(b1Corner.y)} ${f(b1Pre.x)} ${f(b1Pre.y)} Q ${f(bUpCtrl.x)} ${f(bUpCtrl.y)} ${f(b0.x)} ${f(b0.y)}`;

  // 从单一真相契约读取外侧三角肌切点、抬臂系数与胸廓侧壁腋窝点
  const sideContract = solveShoulderArmscyeContract(rig)[side];
  const { torsoAxilla, el } = sideContract;

  // 判定哪一侧为腋窝内侧、哪一侧为三角肌外侧（与 sideContract 完全同源）
  const chestRef = { x: rig.chestCenter.x, y: p0.y + 38 };
  const plusIsArmpit =
    Math.hypot(a0.x - chestRef.x, a0.y - chestRef.y) <=
    Math.hypot(b0.x - chestRef.x, b0.y - chestRef.y);

  const outerStart = plusIsArmpit ? b0 : a0;
  const innerTop = plusIsArmpit ? a0 : b0;
  const innerUpperAnchor = plusIsArmpit
    ? plusIsInnerBend
      ? a1Corner
      : a1Pre
    : minusIsInnerBend
      ? b1Corner
      : b1Pre;
  const innerUpCtrl = plusIsArmpit ? aUpCtrl : bUpCtrl;

  // 真实解剖腋窝折痕位：垂臂时落在上臂内侧 28%，抬臂时随上臂抬升收束至 16%，避免抬臂出现夸张空档
  const armpitRatio = 0.28 - el * 0.12;
  const innerArmpitStart = {
    x: innerTop.x + (innerUpperAnchor.x - innerTop.x) * armpitRatio,
    y: innerTop.y + (innerUpperAnchor.y - innerTop.y) * armpitRatio,
  };
  const inwardSign = isLeft ? 1 : -1;
  const innerAxillaFold =
    el > 0.18
      ? {
          x: torsoAxilla.x + (innerArmpitStart.x - torsoAxilla.x) * 0.06,
          y: torsoAxilla.y + (innerArmpitStart.y - torsoAxilla.y) * 0.06,
        }
      : {
          x: innerArmpitStart.x + inwardSign * 2.2,
          y: innerArmpitStart.y - 3.6,
        };
  const innerAxillaCtrl = {
    x: (innerAxillaFold.x + innerArmpitStart.x) * 0.5 + inwardSign * (el * 1.4),
    y: Math.min(innerAxillaFold.y, innerArmpitStart.y) + el * 1.6,
  };
  const innerCtrlAdjusted = {
    x: innerArmpitStart.x + (innerUpCtrl.x - innerArmpitStart.x) * 0.62,
    y: innerArmpitStart.y + (innerUpCtrl.y - innerArmpitStart.y) * 0.62,
  };

  // 外侧轮廓（直接从 outerStart 顺接斜方肌→三角肌圆肩曲线，彻底消除独立肩帽断线与小胡须）
  const outerStrokePath = plusIsArmpit
    ? `M ${f(b0.x)} ${f(b0.y)} ${minusSideSegForward}`
    : `M ${f(a0.x)} ${f(a0.y)} ${plusSideSeg}`;

  // 内侧轮廓（垂臂轻弧滑下、抬臂形成真实内凹腋窝过渡至大臂下缘，绝不形成肉翼膜）
  const innerStrokePath = plusIsArmpit
    ? `M ${f(innerAxillaFold.x)} ${f(innerAxillaFold.y)} Q ${f(innerAxillaCtrl.x)} ${f(innerAxillaCtrl.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)} ${
        plusIsInnerBend
          ? `Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(a1Corner.x)} ${f(a1Corner.y)} Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a2.x)} ${f(a2.y)}`
          : `Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(a1Pre.x)} ${f(a1Pre.y)} Q ${f(a1Corner.x)} ${f(a1Corner.y)} ${f(a1Post.x)} ${f(a1Post.y)} Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a2.x)} ${f(a2.y)}`
      }`
    : `M ${f(innerAxillaFold.x)} ${f(innerAxillaFold.y)} Q ${f(innerAxillaCtrl.x)} ${f(innerAxillaCtrl.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)} ${
        minusIsInnerBend
          ? `Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(b1Corner.x)} ${f(b1Corner.y)} Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b2.x)} ${f(b2.y)}`
          : `Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(b1Pre.x)} ${f(b1Pre.y)} Q ${f(b1Corner.x)} ${f(b1Corner.y)} ${f(b1Post.x)} ${f(b1Post.y)} Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b2.x)} ${f(b2.y)}`
      }`;

  // 填充路径肩端沿着三角肌圆肩→腋窝内凹平滑收口；抬臂时沿胸廓侧壁内收 1.8px 与躯干底色无缝咬合，彻底消灭无袖/单肩礼服下的白色缝隙
  const wristBridge = { x: p2.x + s2ux * 3.4, y: p2.y + s2uy * 3.4 };
  const shoulderRootClose =
    el > 0.18
      ? `L ${f(torsoAxilla.x + inwardSign * 1.8)} ${f(torsoAxilla.y + 0.8)} L ${f((torsoAxilla.x + outerStart.x) * 0.5 + inwardSign * 1.8)} ${f((torsoAxilla.y + outerStart.y) * 0.5)} Z`
      : `L ${f(p0.x)} ${f(p0.y)} Z`;
  const fillPath = plusIsArmpit
    ? `M ${f(b0.x)} ${f(b0.y)} ${minusSideSegForward} Q ${f(wristBridge.x)} ${f(wristBridge.y)} ${f(a2.x)} ${f(a2.y)} ${
        plusIsInnerBend
          ? `Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a1Corner.x)} ${f(a1Corner.y)} Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)}`
          : `Q ${f(aLowCtrl.x)} ${f(aLowCtrl.y)} ${f(a1Post.x)} ${f(a1Post.y)} Q ${f(a1Corner.x)} ${f(a1Corner.y)} ${f(a1Pre.x)} ${f(a1Pre.y)} Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)}`
      } Q ${f(innerAxillaCtrl.x)} ${f(innerAxillaCtrl.y)} ${f(innerAxillaFold.x)} ${f(innerAxillaFold.y)} ${shoulderRootClose}`
    : `M ${f(a0.x)} ${f(a0.y)} ${plusSideSeg} Q ${f(wristBridge.x)} ${f(wristBridge.y)} ${f(b2.x)} ${f(b2.y)} ${
        minusIsInnerBend
          ? `Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b1Corner.x)} ${f(b1Corner.y)} Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)}`
          : `Q ${f(bLowCtrl.x)} ${f(bLowCtrl.y)} ${f(b1Post.x)} ${f(b1Post.y)} Q ${f(b1Corner.x)} ${f(b1Corner.y)} ${f(b1Pre.x)} ${f(b1Pre.y)} Q ${f(innerCtrlAdjusted.x)} ${f(innerCtrlAdjusted.y)} ${f(innerArmpitStart.x)} ${f(innerArmpitStart.y)}`
      } Q ${f(innerAxillaCtrl.x)} ${f(innerAxillaCtrl.y)} ${f(innerAxillaFold.x)} ${f(innerAxillaFold.y)} ${shoulderRootClose}`;

  // 仅手腕至掌根短袖口裸肤段（用于所有不透明长袖款，杜绝上臂与腋下裸肤穿透袖管/衣身）
  const stubT = 0.74;
  const stubCenter = { x: p1.x + fDx * stubT, y: p1.y + fDy * stubT };
  const rStub = r1 + (r2 - r1) * stubT;
  const stubA = { x: stubCenter.x + s2nx * rStub, y: stubCenter.y + s2ny * rStub };
  const stubB = { x: stubCenter.x - s2nx * rStub, y: stubCenter.y - s2ny * rStub };
  const stubSw = Math.min(palette.strokeWidth, 1.15);
  const wristStubSvg = `
    <g data-tryon-wrist-stub="${side}">
      <path d="M ${f(stubA.x)} ${f(stubA.y)} L ${f(a2.x)} ${f(a2.y)} Q ${f(wristBridge.x)} ${f(wristBridge.y)} ${f(b2.x)} ${f(b2.y)} L ${f(stubB.x)} ${f(stubB.y)} Z"
            fill="${palette.skin.base}" stroke="none"/>
      <path d="M ${f(stubA.x)} ${f(stubA.y)} L ${f(a2.x)} ${f(a2.y)} M ${f(stubB.x)} ${f(stubB.y)} L ${f(b2.x)} ${f(b2.y)}"
            fill="none" stroke="${palette.skinInk}" stroke-width="${stubSw}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;

  const innerElbowPt = plusIsInnerBend ? a1Corner : minusIsInnerBend ? b1Corner : null;
  const elbowSkinCrease =
    innerElbowPt && bendStrength > 0.16
      ? `<path d="M ${f(innerElbowPt.x)} ${f(innerElbowPt.y)} Q ${f(p1.x)} ${f(p1.y)} ${f(p1.x + (p1.x - innerElbowPt.x) * 0.25)} ${f(p1.y + (p1.y - innerElbowPt.y) * 0.25)}" fill="none" stroke="${palette.skin.dark}" stroke-width="0.78" stroke-linecap="round" opacity="${Math.min(0.45, bendStrength * 0.65).toFixed(2)}"/>`
      : '';

  return {
    side,
    p0,
    p1,
    p2,
    r0,
    outerStart,
    outerUpTangent: { x: -s1ux, y: -s1uy },
    innerArmpitStart,
    innerAxillaFold,
    outerStrokePath,
    innerStrokePath,
    fillPath,
    wristStubSvg,
    elbowSkinCrease,
    torsoAxilla,
    el,
  };
}

/**
 * 渲染试衣专属 · 一体化无接缝肩颈与上躯干素体（彻底告别“颈部圆环 + 肩部纸娃娃拼缝”）：
 * 1. 脖颈 → 斜方肌 → 圆润三角肌 → 外侧大臂切点（outerStart）使用单条 C1 切向三次贝塞尔连续绘出，
 *    无论斜肩礼服、抹胸裙还是无袖大衣，双肩都如真人般圆滑流畅，绝无 V 形凹槽或外凸球节；
 * 2. 彻底取消旧版颈底黑色 U 形封口线与腋下贯穿胸部的硬边框，仅保留真实下颌柔影与细腻锁骨线。
 */
function renderEditorialNeckAndUpperTorso(
  rig: SolvedTryOnRig,
  palette: ResolvedPalette,
  leftArm: SolvedBareArmGeometry,
  rightArm: SolvedBareArmGeometry
): string {
  const { anatomy, neckBase, chestCenter, waistCenter } = rig;
  const sw = Math.min(palette.strokeWidth, 1.15);
  const dw = Math.min(palette.detailStrokeWidth, 0.85);
  const ink = palette.skinInk;

  const neckTopY = anatomy.chinY - 12;
  const neckLTop = { x: neckBase.x - anatomy.neckHalfW, y: neckTopY };
  const neckRTop = { x: neckBase.x + anatomy.neckHalfW, y: neckTopY };
  const neckLBase = { x: neckBase.x - anatomy.neckHalfW - 1.2, y: anatomy.neckBaseY - 1.5 };
  const neckRBase = { x: neckBase.x + anatomy.neckHalfW + 1.2, y: anatomy.neckBaseY - 1.5 };

  // 根据抬臂高度计算 0..1 连续数值系数，让斜方肌随抬臂自然微提
  const leftEl = Math.max(0, Math.min(1, (anatomy.leftShoulder.y + 42 - anatomy.leftElbow.y) / 90));
  const rightEl = Math.max(0, Math.min(1, (anatomy.rightShoulder.y + 42 - anatomy.rightElbow.y) / 90));

  // C1 切向圆肩控制点：顺滑优雅的时装超模肩斜与圆润三角肌（既在露肩/削肩下立体饱满，又不耸肩顶出外衣）
  const lDeltoidCtrl = {
    x: leftArm.outerStart.x + leftArm.outerUpTangent.x * (leftArm.r0 * 0.56),
    y: leftArm.outerStart.y + leftArm.outerUpTangent.y * (leftArm.r0 * 0.56) - leftEl * 2.4,
  };
  const rDeltoidCtrl = {
    x: rightArm.outerStart.x + rightArm.outerUpTangent.x * (rightArm.r0 * 0.56),
    y: rightArm.outerStart.y + rightArm.outerUpTangent.y * (rightArm.r0 * 0.56) - rightEl * 2.4,
  };

  // 斜方肌柔和过渡控制点（自然连接颈根与肩头，杜绝向上鼓包）
  const lTrapCtrl = {
    x: neckLBase.x - (neckLBase.x - leftArm.outerStart.x) * 0.46,
    y: anatomy.neckBaseY + 11.2 - anatomy.shoulderTiltY * 0.35 - leftEl * 3.8,
  };
  const rTrapCtrl = {
    x: neckRBase.x + (rightArm.outerStart.x - neckRBase.x) * 0.46,
    y: anatomy.neckBaseY + 11.2 + anatomy.shoulderTiltY * 0.35 - rightEl * 3.8,
  };

  // 左右一体化连续轮廓线：下颌颈侧 → 颈根柔凹 → 斜方肌 → 圆润三角肌直抵 outerStart
  const leftContinuousProfile = `M ${f(neckLTop.x)} ${f(neckLTop.y)}
    C ${f(neckLTop.x - 0.3)} ${f(anatomy.neckBaseY - 10)}, ${f(neckLBase.x + 0.2)} ${f(anatomy.neckBaseY - 5)}, ${f(neckLBase.x)} ${f(neckLBase.y)}
    C ${f(lTrapCtrl.x)} ${f(lTrapCtrl.y)}, ${f(lDeltoidCtrl.x)} ${f(lDeltoidCtrl.y)}, ${f(leftArm.outerStart.x)} ${f(leftArm.outerStart.y)}`;

  const rightContinuousProfile = `M ${f(neckRTop.x)} ${f(neckRTop.y)}
    C ${f(neckRTop.x + 0.3)} ${f(anatomy.neckBaseY - 10)}, ${f(neckRBase.x - 0.2)} ${f(anatomy.neckBaseY - 5)}, ${f(neckRBase.x)} ${f(neckRBase.y)}
    C ${f(rTrapCtrl.x)} ${f(rTrapCtrl.y)}, ${f(rDeltoidCtrl.x)} ${f(rDeltoidCtrl.y)}, ${f(rightArm.outerStart.x)} ${f(rightArm.outerStart.y)}`;

  // 整体连续肤色填充（颈 + 斜方肌 + 双圆肩 + 胸廓 + 腰部一体成型，零拼接缝）
  // 原则性修复：躯干侧边严格锚定于胸廓侧壁 torsoAxilla（而非随大臂外飞的 innerArmpitStart），
  // 彻底消灭所有姿势（尤其是轻抚鬓发等抬臂态）中从袖下钻出的巨大肤色肉翼！
  const unifiedSkinFillPath = `M ${f(neckLTop.x)} ${f(neckLTop.y)}
    C ${f(neckLTop.x - 0.3)} ${f(anatomy.neckBaseY - 10)}, ${f(neckLBase.x + 0.2)} ${f(anatomy.neckBaseY - 5)}, ${f(neckLBase.x)} ${f(neckLBase.y)}
    C ${f(lTrapCtrl.x)} ${f(lTrapCtrl.y)}, ${f(lDeltoidCtrl.x)} ${f(lDeltoidCtrl.y)}, ${f(leftArm.outerStart.x)} ${f(leftArm.outerStart.y)}
    L ${f(leftArm.torsoAxilla.x)} ${f(leftArm.torsoAxilla.y)}
    Q ${f(chestCenter.x - anatomy.chestHalfW)} ${f(anatomy.chestY + 8)} ${f(waistCenter.x - anatomy.waistHalfW)} ${f(anatomy.waistY + 4)}
    L ${f(waistCenter.x + anatomy.waistHalfW)} ${f(anatomy.waistY + 4)}
    Q ${f(chestCenter.x + anatomy.chestHalfW)} ${f(anatomy.chestY + 8)} ${f(rightArm.torsoAxilla.x)} ${f(rightArm.torsoAxilla.y)}
    L ${f(rightArm.outerStart.x)} ${f(rightArm.outerStart.y)}
    C ${f(rDeltoidCtrl.x)} ${f(rDeltoidCtrl.y)}, ${f(rTrapCtrl.x)} ${f(rTrapCtrl.y)}, ${f(neckRBase.x)} ${f(neckRBase.y)}
    C ${f(neckRBase.x - 0.2)} ${f(anatomy.neckBaseY - 5)}, ${f(neckRTop.x + 0.3)} ${f(anatomy.neckBaseY - 10)}, ${f(neckRTop.x)} ${f(neckRTop.y)} Z`;

  return `
    <g data-editorial-model="unified-neck-and-shoulders">
      <!-- 一体化无痕真人肩颈胸廓底色 -->
      <path d="${unifiedSkinFillPath}" fill="${palette.skin.base}" stroke="none"/>
      <!-- 颈侧→斜方肌→圆润肩头连续外描边（彻底告别颈底黑环与纸娃娃肩部凹槽） -->
      <path d="${leftContinuousProfile}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${rightContinuousProfile}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- 下颌柔和自然投影（纯色柔影、零黑边） -->
      <path d="M ${f(neckBase.x - anatomy.neckHalfW + 0.6)} ${f(anatomy.chinY - 6)}
               Q ${f(neckBase.x)} ${f(anatomy.chinY + 10)} ${f(neckBase.x + anatomy.neckHalfW - 0.6)} ${f(anatomy.chinY - 6)}
               L ${f(neckBase.x + anatomy.neckHalfW - 0.6)} ${f(anatomy.chinY + 3)}
               Q ${f(neckBase.x)} ${f(anatomy.chinY + 15)} ${f(neckBase.x - anatomy.neckHalfW + 0.6)} ${f(anatomy.chinY + 3)} Z"
            fill="${palette.skin.dark}" opacity="0.38"/>
      <!-- 精致柔和的锁骨与胸骨凹暗示（肤色暗影细线，不抢镜） -->
      <path d="M ${f(neckBase.x - 4.2)} ${f(anatomy.neckBaseY + 11.5)} Q ${f(neckBase.x - 16)} ${f(anatomy.neckBaseY + 9.8)} ${f(anatomy.leftShoulder.x + 6)} ${f(anatomy.leftShoulder.y - 2.5)}"
            fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.54"/>
      <path d="M ${f(neckBase.x + 4.2)} ${f(anatomy.neckBaseY + 11.5)} Q ${f(neckBase.x + 16)} ${f(anatomy.neckBaseY + 9.8)} ${f(anatomy.rightShoulder.x - 6)} ${f(anatomy.rightShoulder.y - 2.5)}"
            fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.54"/>
    </g>
  `;
}

/** 根据下摆版型解析腿部投影起始高度（长裤无下摆投影，风衣与裙装在对应下摆下沿投射柔和垂坠暗影） */
function resolveHemCastShadowY(hemBlock: CoutureGarmentSpec['hemBlock']): number | null {
  switch (hemBlock) {
    case 'tweedWideTrousers':
    case 'powerFlareTrousers':
    case 'inkPleatTrousers':
    case 'cigaretteTrousers':
      return null;
    case 'trenchOpenHem':
      return 520;
    case 'newLookFullSkirt':
      return 516;
    case 'cheongsamSlitHem':
      return 528;
    case 'houndstoothPencilHem':
      return 532;
    case 'kimonoWrapHem':
      return 534;
    case 'xiangyunshaSplitHem':
      return 536;
    case 'bambooSplitHem':
      return 542;
    case 'cashmereColumnHem':
      return 548;
    case 'brocadeColumnHem':
      return 556;
    case 'pipaColumnHem':
      return 576;
    case 'operaSlitHem':
      return 578;
    case 'organzaTieredHem':
      return 582;
    case 'pleatedBallHem':
      return 584;
    case 'dunhuangFlowHem':
      return 588;
    default:
      return 520;
  }
}

/** 2D 单位向量与外侧法向求解工具（供无缝骨盆与真实膝盖解剖曲线共用） */
function legVecUnit(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return { ux, uy, nx: -uy, ny: ux, len };
}

function legLerp(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number
): { x: number; y: number } {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

interface SolvedTryOnLegGeometry {
  side: 'left' | 'right';
  /** 外侧大腿与骨盆大转子 C1 相切交点（腰→胯→外大腿一气呵成） */
  outerHipJoin: { x: number; y: number };
  /** 外侧大腿起点向上的单位切向（驱动腰胯曲线无折角平滑汇入） */
  outerUpTangent: { x: number; y: number };
  /** 完整腿部闭合填充路径（顶端藏入一体化骨盆底色，零横向断线） */
  fillPath: string;
  /** 外侧开放轮廓描边（从 outerHipJoin 连续滑过外大腿、外膝、外小腿至外脚踝） */
  outerStrokePath: string;
  /** 内侧开放轮廓描边（从真实腹股沟/裆线下方起笔，绝不向上刺入骨盆形成方框） */
  innerStrokePath: string;
  /** 真实解剖膝盖立体塑形（髌骨高光、髌腱下弧柔影、内侧股骨髁与外侧微凹） */
  kneeAnatomySvg: string;
}

/**
 * 求解单条试衣专属真实解剖腿型（彻底告别旧版平顶方框大腿与无膝盖直筒腿）：
 * 1. 大腿上端开放融入一体化骨盆，无横向封顶线、无左右大腿内缘交叉方盒；
 * 2. 精准刻画真实膝关节骨骼转折：膝上股四头肌微收 → 清晰内侧股骨髁 → 膝下纤细内收凹 → 不对称腓肠肌（外高内低）→ 纤细跟腱脚踝；
 * 3. 沿实际腿轴局部坐标系绘制精致克制的髌骨立体微雕（在透视薄纱、高开叉礼服与风衣下清晰自然）。
 */
function solveAnatomicalTryOnLeg(
  side: 'left' | 'right',
  rig: SolvedTryOnRig,
  palette: ResolvedPalette,
  crotchPt: { x: number; y: number },
  isBackLeg: boolean,
  showKneeDetail: boolean
): SolvedTryOnLegGeometry {
  const { anatomy } = rig;
  const isLeft = side === 'left';
  const outSign = isLeft ? -1 : 1;

  const hip = isLeft ? anatomy.leftHipJoint : anatomy.rightHipJoint;
  const knee = isLeft ? anatomy.leftKnee : anatomy.rightKnee;
  const ankle = isLeft ? anatomy.leftAnkle : anatomy.rightAnkle;

  const s1 = legVecUnit(hip, knee);
  const s2 = legVecUnit(knee, ankle);
  const n1Out = s1.nx * outSign >= 0 ? { x: s1.nx, y: s1.ny } : { x: -s1.nx, y: -s1.ny };
  const n2Out = s2.nx * outSign >= 0 ? { x: s2.nx, y: s2.ny } : { x: -s2.nx, y: -s2.ny };

  // 膝关节法向与骨轴（用大腿与小腿单位向量角平分线，保证迈步屈膝时膝盖不扭曲）
  const rawKneeNx = n1Out.x + n2Out.x;
  const rawKneeNy = n1Out.y + n2Out.y;
  const kNLen = Math.hypot(rawKneeNx, rawKneeNy) || 1;
  const nKneeOut = { x: rawKneeNx / kNLen, y: rawKneeNy / kNLen };

  const rawKneeUx = s1.ux + s2.ux;
  const rawKneeUy = s1.uy + s2.uy;
  const kULen = Math.hypot(rawKneeUx, rawKneeUy) || 1;
  const uKneeAxis = { x: rawKneeUx / kULen, y: rawKneeUy / kULen };

  const pt = (
    base: { x: number; y: number },
    n: { x: number; y: number },
    offset: number
  ) => ({
    x: base.x + n.x * offset,
    y: base.y + n.y * offset,
  });

  // 真实人体下肢半径标尺（告别过粗的圆柱膝盖）
  const rHipOut = anatomy.thighHalfW * 0.96;
  const rThighMidOut = anatomy.thighHalfW * 0.85;
  const rAboveKneeOut = anatomy.calfHalfW * 0.94;
  const rKneeOut = anatomy.calfHalfW * 0.85;
  const rSubKneeOut = anatomy.calfHalfW * 0.82;
  const rCalfOut = anatomy.calfHalfW * 1.01;
  const rShinLowOut = anatomy.calfHalfW * 0.6;
  const rAnkle = anatomy.calfHalfW * 0.51;

  const rThighMidIn = anatomy.thighHalfW * 0.72;
  const rAboveKneeIn = anatomy.calfHalfW * 0.86;
  const rKneeIn = anatomy.calfHalfW * 0.89; // 内侧股骨髁轻微骨感转折
  const rSubKneeIn = anatomy.calfHalfW * 0.76; // 膝下内侧纤细收口
  const rCalfIn = anatomy.calfHalfW * 1.02; // 内侧腓肠肌靠下饱满
  const rShinLowIn = anatomy.calfHalfW * 0.58;

  // 外侧轮廓关键点：从大转子下缘外切点 → 外大腿弧 → 膝上微收 → 外膝 → 膝下微凹 → 高位外小腿 → 外脚踝
  const outerHipJoin = pt(legLerp(hip, knee, 0.08), n1Out, rHipOut);
  const thighMidOut = pt(legLerp(hip, knee, 0.42), n1Out, rThighMidOut);
  const aboveKneeOut = pt(legLerp(hip, knee, 0.82), n1Out, rAboveKneeOut);
  const kneeOut = pt(knee, nKneeOut, rKneeOut);
  const subKneeOut = pt(legLerp(knee, ankle, 0.11), n2Out, rSubKneeOut);
  const calfOutPeak = pt(legLerp(knee, ankle, 0.29), n2Out, rCalfOut);
  const shinOutLow = pt(legLerp(knee, ankle, 0.76), n2Out, rShinLowOut);
  const ankleOut = pt(ankle, n2Out, rAnkle);

  // 内侧轮廓关键点：从真实裆底内缘起笔 → 内大腿收窄 → 内膝骨感转折 → 膝下微收 → 偏低内小腿 → 内脚踝
  const innerGroinStart = {
    x: crotchPt.x + outSign * (isBackLeg ? 1.4 : 0.4),
    y: crotchPt.y + (isBackLeg ? 2.4 : 0.8),
  };
  const thighMidIn = pt(legLerp(hip, knee, 0.44), n1Out, -rThighMidIn);
  const aboveKneeIn = pt(legLerp(hip, knee, 0.82), n1Out, -rAboveKneeIn);
  const kneeIn = pt(knee, nKneeOut, -rKneeIn);
  const subKneeIn = pt(legLerp(knee, ankle, 0.12), n2Out, -rSubKneeIn);
  const calfInPeak = pt(legLerp(knee, ankle, 0.39), n2Out, -rCalfIn);
  const shinInLow = pt(legLerp(knee, ankle, 0.76), n2Out, -rShinLowIn);
  const ankleIn = pt(ankle, n2Out, -rAnkle);

  // 外侧连续路径片段（outerHipJoin → ankleOut）
  const outerSeg = [
    `C ${f(thighMidOut.x)} ${f(thighMidOut.y)}, ${f(aboveKneeOut.x)} ${f(aboveKneeOut.y)}, ${f(kneeOut.x)} ${f(kneeOut.y)}`,
    `C ${f(subKneeOut.x)} ${f(subKneeOut.y)}, ${f(calfOutPeak.x)} ${f(calfOutPeak.y)}, ${f(legLerp(calfOutPeak, shinOutLow, 0.56).x)} ${f(legLerp(calfOutPeak, shinOutLow, 0.56).y)}`,
    `Q ${f(shinOutLow.x)} ${f(shinOutLow.y)} ${f(ankleOut.x)} ${f(ankleOut.y)}`,
  ].join(' ');

  // 内侧正向路径片段（innerGroinStart → ankleIn，供开放内侧描边使用）
  const innerForwardSeg = [
    `C ${f(thighMidIn.x)} ${f(thighMidIn.y)}, ${f(aboveKneeIn.x)} ${f(aboveKneeIn.y)}, ${f(kneeIn.x)} ${f(kneeIn.y)}`,
    `C ${f(subKneeIn.x)} ${f(subKneeIn.y)}, ${f(calfInPeak.x)} ${f(calfInPeak.y)}, ${f(legLerp(calfInPeak, shinInLow, 0.56).x)} ${f(legLerp(calfInPeak, shinInLow, 0.56).y)}`,
    `Q ${f(shinInLow.x)} ${f(shinInLow.y)} ${f(ankleIn.x)} ${f(ankleIn.y)}`,
  ].join(' ');

  // 内侧反向路径片段（ankleIn → innerGroinStart，供闭合填充使用）
  const innerReverseSeg = [
    `Q ${f(shinInLow.x)} ${f(shinInLow.y)} ${f(legLerp(calfInPeak, shinInLow, 0.56).x)} ${f(legLerp(calfInPeak, shinInLow, 0.56).y)}`,
    `C ${f(calfInPeak.x)} ${f(calfInPeak.y)}, ${f(subKneeIn.x)} ${f(subKneeIn.y)}, ${f(kneeIn.x)} ${f(kneeIn.y)}`,
    `C ${f(aboveKneeIn.x)} ${f(aboveKneeIn.y)}, ${f(thighMidIn.x)} ${f(thighMidIn.y)}, ${f(innerGroinStart.x)} ${f(innerGroinStart.y)}`,
  ].join(' ');

  // 闭合填充顶端向上收束进骨盆内部（仅用于纯肤色填充与阴影裁切，绝不描边）
  const fillTopOuter = { x: outerHipJoin.x - outSign * 3, y: anatomy.hipY - 8 };
  const fillTopInner = { x: rig.hipCenter.x, y: anatomy.hipY - 8 };
  const fillPath = [
    `M ${f(fillTopOuter.x)} ${f(fillTopOuter.y)}`,
    `L ${f(outerHipJoin.x)} ${f(outerHipJoin.y)}`,
    outerSeg,
    `Q ${f(ankle.x)} ${f(ankle.y + 3.4)} ${f(ankleIn.x)} ${f(ankleIn.y)}`,
    innerReverseSeg,
    `L ${f(fillTopInner.x)} ${f(fillTopInner.y)}`,
    'Z',
  ].join(' ');

  const outerStrokePath = `M ${f(outerHipJoin.x)} ${f(outerHipJoin.y)} ${outerSeg}`;
  const innerStrokePath = `M ${f(innerGroinStart.x)} ${f(innerGroinStart.y)} ${innerForwardSeg}`;

  // 真实解剖膝盖微雕：沿 (nKneeOut, uKneeAxis) 局部坐标系定位髌骨高光、髌下柔影与内/外侧骨面折线
  let kneeAnatomySvg = '';
  if (showKneeDetail) {
    const kLocal = (latOut: number, axialDown: number) => ({
      x: knee.x + nKneeOut.x * latOut + uKneeAxis.x * axialDown,
      y: knee.y + nKneeOut.y * latOut + uKneeAxis.y * axialDown,
    });
    const patellaCenter = kLocal(0.4, -1.6);
    const rotDeg = (Math.atan2(uKneeAxis.y, uKneeAxis.x) * 180) / Math.PI - 90;

    // 1. 髌骨下缘柔弧（髌腱凹陷处，真实人体膝盖最有辨识度的结构）
    const pBotL = kLocal(-4.1, 3.6);
    const pBotM = kLocal(-0.2, 6.2);
    const pBotR = kLocal(3.6, 3.8);

    // 2. 内侧股内侧肌水滴柔弧（膝上内侧微收至髌骨内缘）
    const medTop = kLocal(-3.6, -7.2);
    const medMid = kLocal(-5.1, -1.8);
    const medBot = kLocal(-3.2, 2.2);

    // 3. 外侧髌骨微影（极克制外侧骨面暗示）
    const latTop = kLocal(4.2, -3.4);
    const latMid = kLocal(4.8, 1.2);
    const latBot = kLocal(2.8, 5.4);

    const shadowMult = isBackLeg ? 0.78 : 1.0;
    kneeAnatomySvg = `
      <g data-knee-anatomy="${side}">
        <ellipse cx="${f(patellaCenter.x)}" cy="${f(patellaCenter.y)}" rx="3.1" ry="4.5"
                 transform="rotate(${rotDeg.toFixed(1)} ${f(patellaCenter.x)} ${f(patellaCenter.y)})"
                 fill="#FFFFFF" opacity="${(0.18 * shadowMult).toFixed(2)}"/>
        <path d="M ${f(pBotL.x)} ${f(pBotL.y)} Q ${f(pBotM.x)} ${f(pBotM.y)} ${f(pBotR.x)} ${f(pBotR.y)}"
              fill="none" stroke="${palette.skin.dark}" stroke-width="0.88" stroke-linecap="round" opacity="${(0.46 * shadowMult).toFixed(2)}"/>
        <path d="M ${f(medTop.x)} ${f(medTop.y)} Q ${f(medMid.x)} ${f(medMid.y)} ${f(medBot.x)} ${f(medBot.y)}"
              fill="none" stroke="${palette.skin.dark}" stroke-width="0.78" stroke-linecap="round" opacity="${(0.34 * shadowMult).toFixed(2)}"/>
        <path d="M ${f(latTop.x)} ${f(latTop.y)} Q ${f(latMid.x)} ${f(latMid.y)} ${f(latBot.x)} ${f(latBot.y)}"
              fill="none" stroke="${palette.skin.dark}" stroke-width="0.7" stroke-linecap="round" opacity="${(0.24 * shadowMult).toFixed(2)}"/>
      </g>
    `;
  }

  return {
    side,
    outerHipJoin,
    outerUpTangent: { x: -s1.ux, y: -s1.uy },
    fillPath,
    outerStrokePath,
    innerStrokePath,
    kneeAnatomySvg,
  };
}

/**
 * 渲染一体化无缝骨盆胯部 + 真实 7.2H 解剖双腿、立体膝盖、衣摆柔影与 3/4 鞋履：
 * 1. 腰部 → 髂嵴 → 圆润大转子胯弧与左右外大腿 C1 切向无缝衔接，彻底消除透明裙下的“平顶方盒腿”和腰胯断层；
 * 2. 后腿采用纵向渐变柔影，从裆线下平滑加深，杜绝在薄纱裙下出现生硬横向深色截断线；
 * 3. 全程保留精细真实膝盖骨骼转折与髌骨微雕，在透视欧根纱、高开叉礼服与敞摆风衣下均清晰自然。
 */
function renderEditorialLegsAndShoes(
  rig: SolvedTryOnRig,
  model: EditorialTryOnModelSpec,
  palette: ResolvedPalette,
  bottomsHint: string,
  clipPrefix: string,
  hemShadowY: number | null
): string {
  const { anatomy, waistCenter, hipCenter, frontLegSide } = rig;
  const sw = Math.min(palette.strokeWidth, 1.15);
  const dw = Math.min(palette.detailStrokeWidth, 0.85);
  const ink = palette.skinInk;
  const isTrousers = bottomsHint === 'tailoredTrousers';

  // 真实耻骨弓/腹股沟中点（随站姿重心与前后腿微偏）
  const crotchPt = {
    x: hipCenter.x + (frontLegSide === 'right' ? -0.6 : 0.6),
    y: anatomy.crotchY + 1,
  };

  const backSide: 'left' | 'right' = frontLegSide === 'left' ? 'right' : 'left';
  const leftLeg = solveAnatomicalTryOnLeg(
    'left',
    rig,
    palette,
    crotchPt,
    backSide === 'left',
    !isTrousers
  );
  const rightLeg = solveAnatomicalTryOnLeg(
    'right',
    rig,
    palette,
    crotchPt,
    backSide === 'right',
    !isTrousers
  );

  // 一体化腰→髂嵴→圆润胯弧（严格 C1 相切汇入左右大腿外缘 outerHipJoin）
  const wL = { x: waistCenter.x - anatomy.waistHalfW, y: anatomy.waistY };
  const wR = { x: waistCenter.x + anatomy.waistHalfW, y: anatomy.waistY };
  const hipSpanL = Math.max(8, wL.x - leftLeg.outerHipJoin.x);
  const hipSpanR = Math.max(8, rightLeg.outerHipJoin.x - wR.x);

  const lIliacCtrl1 = {
    x: wL.x - hipSpanL * 0.56,
    y: wL.y + (leftLeg.outerHipJoin.y - wL.y) * 0.36,
  };
  const lIliacCtrl2 = {
    x: leftLeg.outerHipJoin.x + leftLeg.outerUpTangent.x * 23 - 1.6,
    y: leftLeg.outerHipJoin.y + leftLeg.outerUpTangent.y * 23,
  };
  const rIliacCtrl1 = {
    x: wR.x + hipSpanR * 0.56,
    y: wR.y + (rightLeg.outerHipJoin.y - wR.y) * 0.36,
  };
  const rIliacCtrl2 = {
    x: rightLeg.outerHipJoin.x + rightLeg.outerUpTangent.x * 23 + 1.6,
    y: rightLeg.outerHipJoin.y + rightLeg.outerUpTangent.y * 23,
  };

  const leftHipOuterStroke = `M ${f(wL.x)} ${f(wL.y)} C ${f(lIliacCtrl1.x)} ${f(lIliacCtrl1.y)}, ${f(lIliacCtrl2.x)} ${f(lIliacCtrl2.y)}, ${f(leftLeg.outerHipJoin.x)} ${f(leftLeg.outerHipJoin.y)}`;
  const rightHipOuterStroke = `M ${f(wR.x)} ${f(wR.y)} C ${f(rIliacCtrl1.x)} ${f(rIliacCtrl1.y)}, ${f(rIliacCtrl2.x)} ${f(rIliacCtrl2.y)}, ${f(rightLeg.outerHipJoin.x)} ${f(rightLeg.outerHipJoin.y)}`;

  // 完整一体化骨盆纯肤色填充（无缝桥接上躯干腰线与左右大腿，零缝隙零断层）
  const unifiedPelvisFill = `M ${f(wL.x)} ${f(wL.y - 4)}
    L ${f(wL.x)} ${f(wL.y)}
    C ${f(lIliacCtrl1.x)} ${f(lIliacCtrl1.y)}, ${f(lIliacCtrl2.x)} ${f(lIliacCtrl2.y)}, ${f(leftLeg.outerHipJoin.x)} ${f(leftLeg.outerHipJoin.y)}
    Q ${f(legLerp(leftLeg.outerHipJoin, crotchPt, 0.5).x)} ${f(crotchPt.y - 1)} ${f(crotchPt.x)} ${f(crotchPt.y + 0.5)}
    Q ${f(legLerp(rightLeg.outerHipJoin, crotchPt, 0.5).x)} ${f(crotchPt.y - 1)} ${f(rightLeg.outerHipJoin.x)} ${f(rightLeg.outerHipJoin.y)}
    C ${f(rIliacCtrl2.x)} ${f(rIliacCtrl2.y)}, ${f(rIliacCtrl1.x)} ${f(rIliacCtrl1.y)}, ${f(wR.x)} ${f(wR.y)}
    L ${f(wR.x)} ${f(wR.y - 4)} Z`;

  // 极克制的骨盆腹股沟立体微影（只在透视服装下呈现柔和真实人体起伏，绝无生硬黑线）
  const pelvisSoftSculpt = `
    <path d="M ${f(crotchPt.x - 16)} ${f(crotchPt.y - 16)} Q ${f(crotchPt.x - 5)} ${f(crotchPt.y - 3)} ${f(crotchPt.x)} ${f(crotchPt.y + 0.5)} Q ${f(crotchPt.x + 5)} ${f(crotchPt.y - 3)} ${f(crotchPt.x + 16)} ${f(crotchPt.y - 16)}"
          fill="none" stroke="${palette.skin.dark}" stroke-width="0.72" stroke-linecap="round" opacity="0.24"/>
  `;

  // 后腿纵向渐变柔影定义（骨盆区透明过渡，裆线下柔和呈现 2.5D 纵深，彻底消灭薄纱裙下的深色横切痕）
  const backShadeGradId = `${clipPrefix}-backleg-shade`;
  const backShadeDef = `
    <defs>
      <linearGradient id="${backShadeGradId}" x1="0" y1="${f(crotchPt.y - 10)}" x2="0" y2="${f(crotchPt.y + 28)}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${palette.skin.dark}" stop-opacity="0"/>
        <stop offset="100%" stop-color="${palette.skin.dark}" stop-opacity="0.14"/>
      </linearGradient>
    </defs>
  `;

  const renderSingleLegAndShoe = (
    leg: SolvedTryOnLegGeometry,
    isBackLeg: boolean
  ): string => {
    const isLeft = leg.side === 'left';
    const hip = isLeft ? anatomy.leftHipJoint : anatomy.rightHipJoint;
    const knee = isLeft ? anatomy.leftKnee : anatomy.rightKnee;
    const ankle = isLeft ? anatomy.leftAnkle : anatomy.rightAnkle;
    const footMode = isLeft ? anatomy.leftFootMode : anatomy.rightFootMode;

    const mirrorLeftSideFoot =
      isLeft && (footMode === 'side-three-quarter' || footMode === 'lifted-pointed');
    const wrapFootOrientation = (inner: string) =>
      mirrorLeftSideFoot
        ? `<g transform="translate(${f(ankle.x * 2)} 0) scale(-1 1)">${inner}</g>`
        : inner;

    const bareFoot = wrapFootOrientation(
      renderModelBareFoot({
        ankle,
        rig: anatomy,
        perspective: footMode,
        skinBase: palette.skin.base,
        skinShadow: palette.skin.dark,
        stroke: ink,
        strokeWidth: sw,
        detailStrokeWidth: dw,
      })
    );

    const shoe = wrapFootOrientation(
      renderEditorialModelShoe({
        shoeId: model.shoeId,
        bottomsId: bottomsHint,
        ankle,
        rig: anatomy,
        perspective: footMode,
        primaryBase: palette.shoesPrimary.base,
        primaryDark: palette.shoesPrimary.dark,
        primaryDarker: palette.shoesPrimary.darker,
        secondaryBase: palette.shoesSecondary.base,
        secondaryDarker: palette.shoesSecondary.darker,
        ink: palette.ink,
        strokeWidth: sw,
      })
    );

    const legClipId = `${clipPrefix}-legclip-${leg.side}`;
    const depthShade = isBackLeg
      ? `<path d="${leg.fillPath}" fill="url(#${backShadeGradId})"/>`
      : '';

    // 衣摆下沿落在小腿/膝下的真实柔和投射暗影（完全裁切在腿部轮廓内，不溢出）
    const hemCastShadow =
      hemShadowY !== null && hemShadowY < ankle.y - 8
        ? `
          <defs>
            <clipPath id="${legClipId}"><path d="${leg.fillPath}"/></clipPath>
          </defs>
          <g clip-path="url(#${legClipId})">
            <rect x="${f(Math.min(hip.x, knee.x, ankle.x) - 24)}" y="${f(hemShadowY - 4)}" width="72" height="16" fill="${palette.skin.dark}" opacity="0.2"/>
            <rect x="${f(Math.min(hip.x, knee.x, ankle.x) - 24)}" y="${f(hemShadowY + 12)}" width="72" height="9" fill="${palette.skin.dark}" opacity="0.08"/>
          </g>
        `
        : '';

    // 脚踝无痕肤色过渡桥：无缝衔接开放腿廓与裸足
    const ankleSkinBridge = `<ellipse cx="${f(ankle.x)}" cy="${f(ankle.y + 0.5)}" rx="${f(anatomy.calfHalfW * 0.49)}" ry="3.5" fill="${palette.skin.base}" stroke="none"/>`;

    return `
      <g data-leg-side="${leg.side}" data-depth="${isBackLeg ? 'back' : 'front'}">
        <path d="${leg.fillPath}" fill="${palette.skin.base}" stroke="none"/>
        ${bareFoot}
        ${ankleSkinBridge}
        ${depthShade}
        ${hemCastShadow}
        <path d="${leg.outerStrokePath}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${leg.innerStrokePath}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
        ${leg.kneeAnatomySvg}
        ${shoe}
      </g>
    `;
  };

  const backLegObj = backSide === 'left' ? leftLeg : rightLeg;
  const frontLegObj = frontLegSide === 'left' ? leftLeg : rightLeg;

  return `
    <g data-editorial-model="unified-pelvis-and-legs">
      ${backShadeDef}
      <!-- 后腿（含渐变纵深柔影、真实膝盖微雕与后鞋） -->
      ${renderSingleLegAndShoe(backLegObj, true)}
      <!-- 一体化腰胯骨盆底色（无缝连接上躯干腰线与双腿，绝无平顶断层） -->
      <path d="${unifiedPelvisFill}" fill="${palette.skin.base}" stroke="none"/>
      <!-- 前腿（含开放描边、真实膝盖骨骼转折与前鞋） -->
      ${renderSingleLegAndShoe(frontLegObj, false)}
      <!-- 腰→髂嵴→大转子圆润外胯连续描边 + 轻柔腹股沟立体暗示 -->
      <path d="${leftHipOuterStroke}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${rightHipOuterStroke}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      ${pelvisSoftSculpt}
    </g>
  `;
}

/** 渲染单侧无缝真人裸臂（与一体化肩颈素体共享 outerStart 切点，零肩帽断线、零断腕横线） */
function renderSeamlessBareArm(arm: SolvedBareArmGeometry, palette: ResolvedPalette): string {
  const sw = Math.min(palette.strokeWidth, 1.15);
  return `
    <g data-tryon-bare-arm="${arm.side}">
      <path d="${arm.fillPath}" fill="${palette.skin.base}" stroke="none"/>
      <path d="${arm.outerStrokePath}" fill="none" stroke="${palette.skinInk}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${arm.innerStrokePath}" fill="none" stroke="${palette.skinInk}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      ${arm.elbowSkinCrease}
    </g>
  `;
}

/** 渲染机制 A（S 形超模骨架锚点）+ 机制 B（局部柔体微风网格）专业检视叠层 */
function renderAnchorAndFfdOverlay(rig: SolvedTryOnRig): string {
  const { anatomy, neckBase, chestCenter, waistCenter, hipCenter, windSway } = rig;

  // 1. 机制 A：7.8H 解剖骨架线与关键制版锚点（朱砂红）
  const bones: Array<[typeof neckBase, typeof neckBase]> = [
    [hipCenter, waistCenter],
    [waistCenter, chestCenter],
    [chestCenter, neckBase],
    [neckBase, { x: anatomy.cx, y: anatomy.headCenterY }],
    [neckBase, anatomy.leftShoulder],
    [anatomy.leftShoulder, anatomy.leftElbow],
    [anatomy.leftElbow, anatomy.leftWrist],
    [neckBase, anatomy.rightShoulder],
    [anatomy.rightShoulder, anatomy.rightElbow],
    [anatomy.rightElbow, anatomy.rightWrist],
    [hipCenter, anatomy.leftHipJoint],
    [anatomy.leftHipJoint, anatomy.leftKnee],
    [anatomy.leftKnee, anatomy.leftAnkle],
    [hipCenter, anatomy.rightHipJoint],
    [anatomy.rightHipJoint, anatomy.rightKnee],
    [anatomy.rightKnee, anatomy.rightAnkle],
  ];

  const joints = [
    neckBase,
    chestCenter,
    waistCenter,
    hipCenter,
    anatomy.leftShoulder,
    anatomy.leftElbow,
    anatomy.leftWrist,
    anatomy.rightShoulder,
    anatomy.rightElbow,
    anatomy.rightWrist,
    anatomy.leftKnee,
    anatomy.leftAnkle,
    anatomy.rightKnee,
    anatomy.rightAnkle,
  ];

  const boneLines = bones
    .map(
      ([a, b]) =>
        `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="#C84B31" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.82"/>`
    )
    .join('');

  const jointDots = joints
    .map(
      (j) =>
        `<circle cx="${f(j.x)}" cy="${f(j.y)}" r="3.2" fill="#FFFFFF" stroke="#C84B31" stroke-width="1.6"/>`
    )
    .join('');

  // 2. 机制 B：仅覆盖下摆区域的柔体微风 FFD 网格（松石青，直观证明硬挺躯干不受拉扯）
  const ffdLines: string[] = [];
  const rows = 5;
  const cols = 4;
  const yMin = anatomy.waistY + 12;
  const yMax = 550;
  const xMin = hipCenter.x - 56;
  const xMax = hipCenter.x + 56;
  const grid: Array<Array<{ x: number; y: number }>> = [];
  for (let r = 0; r <= rows; r++) {
    const row: Array<{ x: number; y: number }> = [];
    const y = yMin + ((yMax - yMin) * r) / rows;
    for (let c = 0; c <= cols; c++) {
      const x = xMin + ((xMax - xMin) * c) / cols;
      row.push(applyHemWindFfd({ x, y }, anatomy.waistY, 270, windSway, 26));
    }
    grid.push(row);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p00 = grid[r][c];
      const p10 = grid[r][c + 1];
      const p11 = grid[r + 1][c + 1];
      const p01 = grid[r + 1][c];
      ffdLines.push(
        `<path d="M ${f(p00.x)} ${f(p00.y)} L ${f(p10.x)} ${f(p10.y)} L ${f(p11.x)} ${f(p11.y)} L ${f(p01.x)} ${f(p01.y)} Z" fill="none" stroke="#1E7D5C" stroke-width="0.9" opacity="0.58"/>`
      );
    }
  }

  return `
    <g data-inspector="anchors-and-ffd">
      ${ffdLines.join('')}
      ${boneLines}
      ${jointDots}
    </g>
  `;
}

/** 渲染「4 类高定裁片积木拆解标注」叠层（让设计师与研发直观看到搭积木边界） */
function renderExplodedBlocksOverlay(rig: SolvedTryOnRig): string {
  const { anatomy, waistCenter, hipCenter } = rig;
  return `
    <g data-inspector="exploded-blocks" font-family="ui-monospace, SFMono-Regular, monospace" font-size="9.5" font-weight="600">
      <!-- ① 躯干版型积木框 -->
      <rect x="${f(anatomy.leftShoulder.x - 4)}" y="${f(anatomy.neckBaseY - 4)}" width="${f(anatomy.rightShoulder.x - anatomy.leftShoulder.x + 8)}" height="${f(anatomy.waistY - anatomy.neckBaseY + 14)}" rx="6" fill="#C84B31" fill-opacity="0.06" stroke="#C84B31" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${f(anatomy.leftShoulder.x - 2)}" y="${f(anatomy.neckBaseY - 8)}" fill="#C84B31">① 躯干硬挺裁片</text>

      <!-- ② 右臂动态袖管积木标注 -->
      <line x1="${f(anatomy.rightElbow.x + 12)}" y1="${f(anatomy.rightElbow.y)}" x2="${f(anatomy.rightElbow.x + 34)}" y2="${f(anatomy.rightElbow.y - 16)}" stroke="#2B5B84" stroke-width="1.1"/>
      <circle cx="${f(anatomy.rightElbow.x + 10)}" cy="${f(anatomy.rightElbow.y)}" r="2.8" fill="#2B5B84"/>
      <text x="${f(Math.min(244, anatomy.rightElbow.x + 18))}" y="${f(anatomy.rightElbow.y - 20)}" fill="#2B5B84">② 动态袖管积木</text>

      <!-- ③ 下摆柔体积木框 -->
      <rect x="${f(hipCenter.x - 66)}" y="${f(anatomy.waistY + 14)}" width="132" height="274" rx="8" fill="#1E7D5C" fill-opacity="0.05" stroke="#1E7D5C" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${f(hipCenter.x - 62)}" y="${f(anatomy.waistY + 28)}" fill="#1E7D5C">③ 垂坠下摆 + 微风 FFD</text>

      <!-- ④ 刚性工艺装饰件锚点 -->
      <circle cx="${f(waistCenter.x)}" cy="${f(anatomy.waistY + 2)}" r="9" fill="none" stroke="#B8860B" stroke-width="1.4" stroke-dasharray="2 2"/>
      <text x="${f(waistCenter.x + 14)}" y="${f(anatomy.waistY + 6)}" fill="#9A6F00">④ 刚性五金</text>
    </g>
  `;
}

/**
 * 判断手臂是否真正跨越到躯干衣身前方（如抱臂、扶领、叉腰、插袋）：
 * - 若整条手臂始终位于胸廓外侧（如「轻抚鬓发」右臂外展抬起或「猫步」体侧自然前摆），
 *   则让其归入标准「装袖层（hairBack 之上、bodiceBlocks.mainSvg 之下）」，
 *   让衣身袖窿弧线精准压盖袖山根部，呈现高级成衣原生的装袖线，彻底消灭“半圆袖筒贴在肩头上面”的贴图感；
 * - 若前臂或手腕真正进入胸腰范围（扶领 / 抱臂 / 叉腰 / 插袋），则绘于衣身之上确保真实前后遮挡。
 */
function shouldArmRenderOverBodice(side: 'left' | 'right', rig: SolvedTryOnRig): boolean {
  const { anatomy, chestCenter } = rig;
  const isLeft = side === 'left';
  const armFront = isLeft ? anatomy.leftArmFront : anatomy.rightArmFront;
  if (!armFront) return false;

  const handMode = isLeft ? anatomy.leftHandMode : anatomy.rightHandMode;
  if (
    handMode === 'crossed' ||
    handMode === 'touchNeck' ||
    handMode === 'hip' ||
    handMode === 'pocket'
  ) {
    return true;
  }

  const wrist = isLeft ? anatomy.leftWrist : anatomy.rightWrist;
  const elbow = isLeft ? anatomy.leftElbow : anatomy.rightElbow;
  const torsoMinX = chestCenter.x - anatomy.chestHalfW - 4;
  const torsoMaxX = chestCenter.x + anatomy.chestHalfW + 4;
  const wristInsideTorso = wrist.x >= torsoMinX && wrist.x <= torsoMaxX && wrist.y >= anatomy.neckBaseY;
  const elbowInsideTorso = elbow.x >= torsoMinX && elbow.x <= torsoMaxX;
  return wristInsideTorso || elbowInsideTorso;
}

/**
 * 判断前景手臂是否处于“高抬越肩/过胸领”姿态：
 * - 真正高抬越过胸口与肩斗篷的动作（扶领 / 腕高进入胸领上方）：绘于 capeletSvg 之上；
 * - 抱臂 / 叉腰 / 插袋：均位于过肩斗篷之下、衣身纽扣之上，
 *   确保风衣斗篷与肩袢完整平滑包裹双肩，同时双臂在胸腰前清晰上下交叠不穿模。
 */
function isFrontArmRaisedOverShoulder(
  handMode: SolvedTryOnRig['anatomy']['leftHandMode'],
  wristY: number,
  chestY: number
): boolean {
  if (handMode === 'crossed') return false;
  return handMode === 'touchNeck' || wristY < chestY + 14;
}

/**
 * ============================================================================
 * 高定试衣总装配渲染器（renderTryOnLookSvg · v3.0 2.5D 深度分层栈）
 * ============================================================================
 * 完整执行 18 层商业时装画册标准渲染栈：
 * 奢华面料光学着色器 + 原版时装插画模特（脸、眼、发、0.9x 纤手、带衣摆投影前后腿与 3/4 立体鞋）
 * + 后臂手深度绑定 + 过肩斗篷/前景袖管精准分层 + 机制 A 4 类精裁积木 + 机制 B 局部微风 FFD。
 */
export function renderTryOnLookSvg(params: {
  model: EditorialTryOnModelSpec;
  garment: CoutureGarmentSpec;
  colorway: GarmentColorway;
  rig: SolvedTryOnRig;
  options?: TryOnRenderOptions;
}): string {
  const { model, garment, colorway, rig, options } = params;
  const stageMode = options?.stageMode ?? 'editorial';
  const activeSleeve: SleeveBlockId = options?.overrideSleeveBlock ?? garment.defaultSleeveBlock;
  const clipPrefix = options?.clipPrefix ?? `tryon-${model.id}-${garment.id}`;

  const { ctx, palette } = buildEditorialBridgeContext(model, rig, clipPrefix);
  const { anatomy } = rig;

  // 0. 生成当前面料专属的定向光影渐变、丝缎反光带、金属五金与织物暗纹 <defs>
  const sh = buildFabricShaders(`${clipPrefix}-${garment.id}-${colorway.id}`, garment.fabricFinish, colorway);

  // 1. 地面接触投影（自动识别定点勾脚离地态与左脚外展镜像朝向，跳过悬浮脚尖投影）
  const rawLeftShadow = resolveFootShadowAnchor(anatomy.leftAnkle, anatomy, anatomy.leftFootMode);
  const leftShadow =
    anatomy.leftFootMode === 'side-three-quarter'
      ? { ...rawLeftShadow, cx: anatomy.leftAnkle.x * 2 - rawLeftShadow.cx }
      : rawLeftShadow;
  const rightShadow = resolveFootShadowAnchor(anatomy.rightAnkle, anatomy, anatomy.rightFootMode);
  const shadowCx =
    leftShadow.visible && rightShadow.visible
      ? (leftShadow.cx + rightShadow.cx) / 2
      : leftShadow.visible
        ? leftShadow.cx + 12
        : rightShadow.cx - 12;
  const leftFootShadowSvg = leftShadow.visible
    ? `<ellipse cx="${f(leftShadow.cx)}" cy="${f(leftShadow.cy)}" rx="${f(leftShadow.rx)}" ry="${f(leftShadow.ry)}" fill="#1E1815" opacity="0.1"/>`
    : '';
  const rightFootShadowSvg = rightShadow.visible
    ? `<ellipse cx="${f(rightShadow.cx)}" cy="${f(rightShadow.cy)}" rx="${f(rightShadow.rx)}" ry="${f(rightShadow.ry)}" fill="#1E1815" opacity="0.1"/>`
    : '';
  const groundShadow = `
    <g data-plane="ground-shadow">
      <ellipse cx="${f(shadowCx)}" cy="${f(anatomy.soleY + 5)}" rx="52" ry="7.5" fill="#1E1815" opacity="0.08"/>
      ${leftFootShadowSvg}
      ${rightFootShadowSvg}
    </g>
  `;

  // 2. 原版时装插画多切片后发 + 头部五官 + 前发（全部跟随颈柱顶心微倾）
  const headTransform = anatomy.headTransformAttr ? ` transform="${anatomy.headTransformAttr}"` : '';
  const hairBackSvg = `<g data-plane="hair-back"${headTransform}>${renderEditorialSlice(TRYON_HAIR_PARTS, model.hairId, 'hairBack', ctx)}</g>`;
  const chestDrapeRaw = renderTryOnHairChestDrape(model.hairId, ctx);
  const hairChestDrapeSvg = chestDrapeRaw
    ? `<g data-plane="hair-chest-drape"${headTransform}>${chestDrapeRaw}</g>`
    : '';
  const headAndFrontHairSvg = `
    <g data-plane="head-and-front-hair"${headTransform}>
      ${renderEditorialSlice(HEAD_SHAPE_PARTS, model.headShapeId, 'headBase', ctx)}
      ${renderEditorialSlice(EYE_PARTS, model.eyesId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(BROW_PARTS, model.browsId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(NOSE_PARTS, model.noseId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(MOUTH_PARTS, model.mouthId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(TRYON_HAIR_PARTS, model.hairId, 'hairFront', ctx)}
    </g>
  `;

  // 3. 机制 A 4 类高定裁片积木渲染（全部注入面料着色器 sh，并联动当前袖型模式优化肩袖/削肩结构）
  const hemBlocks = renderHemBlock(garment.hemBlock, rig, colorway, sh);
  const bodiceBlocks = renderBodiceBlock(garment.bodiceBlock, rig, colorway, sh, activeSleeve);
  const accentsSvg = renderCoutureAccents(garment.bodiceBlock, rig, colorway, sh);

  const leftSleeveSvg = renderSleeveBlock('left', activeSleeve, rig, colorway, sh);
  const rightSleeveSvg = renderSleeveBlock('right', activeSleeve, rig, colorway, sh);

  const leftArmGeom = solveBareArmGeometry('left', rig, palette);
  const rightArmGeom = solveBareArmGeometry('right', rig, palette);
  // 原则性遮挡契约：凡穿着不透明整袖（西装袖/灯笼袖/喇叭袖/广袖），绝不再于袖管下方重复绘制完整裸肩裸臂，
  // 仅渲染自前臂 74% 起至掌根的手腕裸肤过渡段，从根源杜绝任何姿势下的肩腋肤色溢穿。
  const hasOpaqueFullSleeve =
    activeSleeve === 'tailored' ||
    activeSleeve === 'lantern' ||
    activeSleeve === 'bell' ||
    activeSleeve === 'kimonoWide';
  const leftBareArm = hasOpaqueFullSleeve
    ? leftArmGeom.wristStubSvg
    : renderSeamlessBareArm(leftArmGeom, palette);
  const rightBareArm = hasOpaqueFullSleeve
    ? rightArmGeom.wristStubSvg
    : renderSeamlessBareArm(rightArmGeom, palette);

  // 4. 独立手型素材库装配（真人 1:1 比例：10.6px 腕口严丝合缝对接真人裸臂，轮廓清晰自然）
  const handStyle: TryOnHandStyle = {
    skinBase: palette.skin.base,
    skinShadow: palette.skin.dark,
    stroke: palette.skinInk,
    strokeWidth: Math.min(palette.strokeWidth, 1.15),
    detailStrokeWidth: Math.min(palette.detailStrokeWidth, 0.78),
    scale: 1.0,
  };
  const leftHandAssetId =
    options?.overrideLeftHand && options.overrideLeftHand !== 'auto'
      ? options.overrideLeftHand
      : resolveDefaultHandAssetId(anatomy.leftHandMode);
  const rightHandAssetId =
    options?.overrideRightHand && options.overrideRightHand !== 'auto'
      ? options.overrideRightHand
      : resolveDefaultHandAssetId(anatomy.rightHandMode);

  const leftHandSvg = renderTryOnHandOnRig({
    assetId: leftHandAssetId,
    side: 'left',
    elbow: anatomy.leftElbow,
    wrist: anatomy.leftWrist,
    style: handStyle,
  });
  const rightHandSvg = renderTryOnHandOnRig({
    assetId: rightHandAssetId,
    side: 'right',
    elbow: anatomy.rightElbow,
    wrist: anatomy.rightWrist,
    style: handStyle,
  });

  // 5. 2.5D 原子化臂-袖-手深度绑定栈：
  //    每条手臂的「裸臂(或袖口腕段) + 袖管 + 手掌」严格绑定为一个原子图层组：
  //    - 装袖外展/体侧臂（!overBodice，含自然垂臂、轻抚鬓发外展臂、猫步体侧摆臂）：归入衣身之后、后发之上，
  //      由衣身袖窿精准压盖袖山根部，呈现原生成衣平顺装袖线；
  //    - 跨身常规前臂（抱臂、叉腰、插袋）：左臂先绘、右臂后绘，位于衣身之上、过肩斗篷之下；
  //    - 越胸高抬前臂（扶领）：位于过肩斗篷之上，自然越过肩领与驳领。
  const leftOverBodice = shouldArmRenderOverBodice('left', rig);
  const rightOverBodice = shouldArmRenderOverBodice('right', rig);

  const leftRaised =
    leftOverBodice &&
    isFrontArmRaisedOverShoulder(anatomy.leftHandMode, anatomy.leftWrist.y, anatomy.chestY);
  const rightRaised =
    rightOverBodice &&
    isFrontArmRaisedOverShoulder(anatomy.rightHandMode, anatomy.rightWrist.y, anatomy.chestY);

  const leftBackArmWithHand = !leftOverBodice
    ? `${leftBareArm}${leftSleeveSvg}${leftHandSvg}`
    : '';
  const rightBackArmWithHand = !rightOverBodice
    ? `${rightBareArm}${rightSleeveSvg}${rightHandSvg}`
    : '';

  const leftLowerFrontArm =
    leftOverBodice && !leftRaised ? `${leftBareArm}${leftSleeveSvg}${leftHandSvg}` : '';
  const rightLowerFrontArm =
    rightOverBodice && !rightRaised ? `${rightBareArm}${rightSleeveSvg}${rightHandSvg}` : '';

  const leftRaisedFrontArm =
    leftOverBodice && leftRaised ? `${leftBareArm}${leftSleeveSvg}${leftHandSvg}` : '';
  const rightRaisedFrontArm =
    rightOverBodice && rightRaised ? `${rightBareArm}${rightSleeveSvg}${rightHandSvg}` : '';

  // 根据下摆长度自动匹配高帮靴口防穿模策略与腿部投影高度
  const bottomsHint =
    garment.hemBlock === 'tweedWideTrousers' ||
    garment.hemBlock === 'powerFlareTrousers' ||
    garment.hemBlock === 'inkPleatTrousers' ||
    garment.hemBlock === 'cigaretteTrousers'
      ? 'tailoredTrousers'
      : garment.hemBlock === 'pleatedBallHem' ||
          garment.hemBlock === 'operaSlitHem' ||
          garment.hemBlock === 'organzaTieredHem' ||
          garment.hemBlock === 'brocadeColumnHem' ||
          garment.hemBlock === 'pipaColumnHem' ||
          garment.hemBlock === 'dunhuangFlowHem'
        ? 'mingMamianLong'
        : 'mamianSkirt';
  const hemShadowY = resolveHemCastShadowY(garment.hemBlock);

  const inspectorOverlay =
    stageMode === 'anchors'
      ? renderAnchorAndFfdOverlay(rig)
      : stageMode === 'exploded'
        ? renderExplodedBlocksOverlay(rig)
        : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" fill="none">
      ${sh.defsSvg}
      ${groundShadow}
      ${hairBackSvg}
      ${hemBlocks.backSvg}
      ${renderEditorialLegsAndShoes(rig, model, palette, bottomsHint, clipPrefix, hemShadowY)}
      ${bodiceBlocks.collarBackSvg ?? ''}
      ${renderEditorialNeckAndUpperTorso(rig, palette, leftArmGeom, rightArmGeom)}
      ${leftBackArmWithHand}
      ${rightBackArmWithHand}
      ${bodiceBlocks.contactShadowSvg ?? ''}
      ${hemBlocks.frontSvg}
      ${bodiceBlocks.mainSvg}
      ${accentsSvg}
      ${leftLowerFrontArm}
      ${rightLowerFrontArm}
      ${bodiceBlocks.capeletSvg}
      ${hairChestDrapeSvg}
      ${leftRaisedFrontArm}
      ${rightRaisedFrontArm}
      ${headAndFrontHairSvg}
      ${inspectorOverlay}
    </svg>
  `;
}

/**
 * 渲染右侧「高定 4 大裁片积木平铺图（Flat Pattern Sheet）」：
 * 在标准定格基准下，把同一套高定服装的「躯干版型 / 左右袖管 / 下摆裙裤 / 工艺件」
 * 连同专属面料光影与织纹直观渲染成无假人制版对照图，验证“1 套配方驱动全部 10 种秀场姿势”。
 */
export function renderCoutureFlatPatternSvg(
  garment: CoutureGarmentSpec,
  colorway: GarmentColorway,
  model: EditorialTryOnModelSpec,
  overrideSleeveBlock?: SleeveBlockId
): string {
  const neutralRig = solveTryOnAnchorRig(RUNWAY_POSES[0], model, {
    extraTiltDeg: 0,
    extraWindSway: 0,
  });
  const activeSleeve = overrideSleeveBlock ?? garment.defaultSleeveBlock;
  const sh = buildFabricShaders(`flat-${garment.id}-${colorway.id}`, garment.fabricFinish, colorway);
  const hem = renderHemBlock(garment.hemBlock, neutralRig, colorway, sh);
  const bodice = renderBodiceBlock(garment.bodiceBlock, neutralRig, colorway, sh, activeSleeve);
  const accents = renderCoutureAccents(garment.bodiceBlock, neutralRig, colorway, sh);
  const lSleeve = renderSleeveBlock('left', activeSleeve, neutralRig, colorway, sh);
  const rSleeve = renderSleeveBlock('right', activeSleeve, neutralRig, colorway, sh);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="62 126 196 472" fill="none">
      ${sh.defsSvg}
      <!-- 制版基准纵轴与腰线标尺 -->
      <line x1="160" y1="134" x2="160" y2="590" stroke="#231D1A" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.2"/>
      <line x1="76" y1="268" x2="244" y2="268" stroke="#C84B31" stroke-width="0.85" stroke-dasharray="3 3" opacity="0.38"/>
      <line x1="88" y1="156" x2="232" y2="156" stroke="#2B5B84" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.28"/>
      ${bodice.collarBackSvg}
      ${hem.backSvg}
      ${lSleeve}
      ${rSleeve}
      ${hem.frontSvg}
      ${bodice.contactShadowSvg}
      ${bodice.mainSvg}
      ${bodice.capeletSvg}
      ${accents}
    </svg>
  `;
}

/**
 * 渲染标准化「模特定妆档案照」（支持半身照 halfBody / 胸像特写 bust）：
 * - 100% 复用实时模特面部、发丝、一体化圆肩颈与裸臂几何，零静态图拷贝；
 * - 统一穿着极简哑光炭黑选角吊带背心（行业标准 Casting Comp Card 样式），
 *   清晰展现模特脸型、妆容、发型、肤色、肩颈比例与上身骨架，不与试衣成衣产生视觉干扰。
 */
export function renderModelProfilePortraitSvg(
  model: EditorialTryOnModelSpec,
  options?: {
    framing?: 'halfBody' | 'bust';
    clipPrefix?: string;
  }
): string {
  const framing = options?.framing ?? 'halfBody';
  const clipPrefix = options?.clipPrefix ?? `profile-${model.id}-${framing}`;

  // 标准端正定妆站姿（零偏斜，自然垂臂，最准确呈现脸型与肩腰比例）
  const castingPose = {
    ...RUNWAY_POSES[0],
    pelvisShiftX: 0,
    chestCounterShiftX: 0,
    shoulderTiltY: 0,
    hipTiltY: 0,
    headTiltDeg: 0,
    gaze: { dx: 0, dy: 0 },
    leftWristTarget: { x: 102, y: 334 },
    rightWristTarget: { x: 218, y: 334 },
    leftElbowFlare: 0.5,
    rightElbowFlare: 0.5,
    leftArmForeshorten: 0.98,
    rightArmForeshorten: 0.98,
    naturalHemSway: 0,
  };

  const rig = solveTryOnAnchorRig(castingPose, model, { extraTiltDeg: 0, extraWindSway: 0 });
  const { ctx, palette } = buildEditorialBridgeContext(model, rig, clipPrefix);
  const { anatomy, chestCenter, waistCenter } = rig;

  const leftArmGeom = solveBareArmGeometry('left', rig, palette);
  const rightArmGeom = solveBareArmGeometry('right', rig, palette);

  const hairBackSvg = `<g data-plane="hair-back">${renderEditorialSlice(TRYON_HAIR_PARTS, model.hairId, 'hairBack', ctx)}</g>`;
  const chestDrapeRaw = renderTryOnHairChestDrape(model.hairId, ctx);
  const hairChestDrapeSvg = chestDrapeRaw
    ? `<g data-plane="hair-chest-drape">${chestDrapeRaw}</g>`
    : '';
  const headAndFrontHairSvg = `
    <g data-plane="head-and-front-hair">
      ${renderEditorialSlice(HEAD_SHAPE_PARTS, model.headShapeId, 'headBase', ctx)}
      ${renderEditorialSlice(EYE_PARTS, model.eyesId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(BROW_PARTS, model.browsId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(NOSE_PARTS, model.noseId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(MOUTH_PARTS, model.mouthId, 'faceFeatures', ctx)}
      ${renderEditorialSlice(TRYON_HAIR_PARTS, model.hairId, 'hairFront', ctx)}
    </g>
  `;

  // 行业标准选角极简哑光炭黑方领吊带背心（完整露出锁骨、圆肩与手臂线条）
  const chL = chestCenter.x - anatomy.chestHalfW + 0.5;
  const chR = chestCenter.x + anatomy.chestHalfW - 0.5;
  const wL = waistCenter.x - anatomy.waistHalfW - 0.5;
  const wR = waistCenter.x + anatomy.waistHalfW + 0.5;
  const strapLX = anatomy.leftShoulder.x + 11.5;
  const strapRX = anatomy.rightShoulder.x - 11.5;
  const strapTopY = anatomy.shoulderY - 1.5;
  const bustLineY = anatomy.chestY - 15;
  const hemY = anatomy.hipY + 12;
  const hL = chestCenter.x - anatomy.hipHalfW + 3;
  const hR = chestCenter.x + anatomy.hipHalfW - 3;

  const castingTopSvg = `
    <g data-casting-apparel="minimal-camisole">
      <!-- 纤细肩带 -->
      <path d="M ${f(strapLX)} ${f(strapTopY)} L ${f(strapLX - 1.2)} ${f(bustLineY + 2)}"
            stroke="#262321" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M ${f(strapRX)} ${f(strapTopY)} L ${f(strapRX + 1.2)} ${f(bustLineY + 2)}"
            stroke="#262321" stroke-width="2.6" stroke-linecap="round"/>
      <!-- 极简方领定妆上衣（清晰贴合胸腰轮廓，突出真人身材比例） -->
      <path d="M ${f(chL + 2)} ${f(bustLineY + 2)}
               Q ${f(chestCenter.x)} ${f(bustLineY + 6)} ${f(chR - 2)} ${f(bustLineY + 2)}
               C ${f(chR + 1)} ${f(anatomy.chestY + 14)}, ${f(wR + 1.5)} ${f(anatomy.waistY - 12)}, ${f(wR)} ${f(anatomy.waistY + 2)}
               L ${f(hR)} ${f(hemY)}
               L ${f(hL)} ${f(hemY)}
               L ${f(wL)} ${f(anatomy.waistY + 2)}
               C ${f(wL - 1.5)} ${f(anatomy.waistY - 12)}, ${f(chL - 1)} ${f(anatomy.chestY + 14)}, ${f(chL + 2)} ${f(bustLineY + 2)} Z"
            fill="#282524" stroke="#181615" stroke-width="1.05" stroke-linejoin="round"/>
      <!-- 轻微立体收腰缝线暗示 -->
      <path d="M ${f(chestCenter.x - 13)} ${f(bustLineY + 14)} Q ${f(waistCenter.x - 11)} ${f(anatomy.waistY - 6)} ${f(waistCenter.x - 12)} ${f(hemY - 8)}"
            fill="none" stroke="#45403E" stroke-width="0.7" opacity="0.5"/>
      <path d="M ${f(chestCenter.x + 13)} ${f(bustLineY + 14)} Q ${f(waistCenter.x + 11)} ${f(anatomy.waistY - 6)} ${f(waistCenter.x + 12)} ${f(hemY - 8)}"
            fill="none" stroke="#45403E" stroke-width="0.7" opacity="0.5"/>
    </g>
  `;

  // 半身定妆照（头顶至腰胯，展示全发型+肩宽+腰线） vs 胸像特写（头顶至胸上，突出脸部与发饰）
  const viewBox = framing === 'bust' ? '82 22 156 196' : '68 22 184 268';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">
      ${hairBackSvg}
      ${renderEditorialNeckAndUpperTorso(rig, palette, leftArmGeom, rightArmGeom)}
      ${renderSeamlessBareArm(leftArmGeom, palette)}
      ${renderSeamlessBareArm(rightArmGeom, palette)}
      ${castingTopSvg}
      ${hairChestDrapeSvg}
      ${headAndFrontHairSvg}
    </svg>
  `;
}


