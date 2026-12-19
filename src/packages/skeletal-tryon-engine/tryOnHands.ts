import type { HandGripMode } from '../character-engine/types';
import type { LocalizedText, TryOnHandAssetId, Vec2 } from './types';

/** 手型素材渲染样式配置（与模特肤色、轮廓线宽完全解耦传入） */
export interface TryOnHandStyle {
  skinBase: string;
  skinShadow: string;
  stroke: string;
  strokeWidth: number;
  detailStrokeWidth: number;
  scale?: number;
}

/** 内部标准化样式对象 */
interface ResolvedHandStyle {
  skinBase: string;
  skinShadow: string;
  stroke: string;
  strokeAttr: string;
  detailAttr: string;
  softCreaseAttr: string;
}

/** 独立手型素材规范定义（完全独立于手臂/身体路径，以腕关节中心 (0, 0) 为标准锚点） */
export interface TryOnHandAssetSpec {
  id: TryOnHandAssetId;
  name: LocalizedText;
  hint: LocalizedText;
  /** 自动姿势适配时对应的骨骼手势语义 */
  defaultForModes: HandGripMode[];
  /** 独立素材卡片预览视口（用于在 UI 展示清晰完整的单只手型） */
  previewViewBox: string;
  /** 将独立手型素材吸附到骨架手腕锚点时的矩阵变换 */
  computeTransform: (params: {
    side: 'left' | 'right';
    elbow: Vec2;
    wrist: Vec2;
    scale: number;
  }) => string;
  /** 纯局部坐标手型 SVG 内容（腕关节中心恒定在 (0, 0)，腕口宽度恒定 10.6px） */
  renderLocalSvg: (style: ResolvedHandStyle) => string;
}

export interface RenderTryOnHandOnRigParams {
  assetId: TryOnHandAssetId;
  side: 'left' | 'right';
  elbow: Vec2;
  wrist: Vec2;
  style: TryOnHandStyle;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computeForearmAngleDeg(elbow: Vec2, wrist: Vec2): number {
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  if (Math.hypot(dx, dy) < 1) return 0;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  while (deg <= -180) deg += 360;
  while (deg > 180) deg -= 360;
  return deg;
}

function resolveStyle(style: TryOnHandStyle): ResolvedHandStyle {
  return {
    skinBase: style.skinBase,
    skinShadow: style.skinShadow,
    stroke: style.stroke,
    strokeAttr: `stroke="${style.stroke}" stroke-width="${style.strokeWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`,
    detailAttr: `stroke="${style.stroke}" stroke-width="${style.detailStrokeWidth.toFixed(2)}" stroke-linecap="round" opacity="0.56"`,
    softCreaseAttr: `stroke="${style.stroke}" stroke-width="${(style.detailStrokeWidth * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.38"`,
  };
}

/**
 * 真实人体 1:1 开放腕口路径生成器：
 * - 腕口标准宽度 10.6px（-5.3 .. +5.3），与真人裸臂腕径（r2 = 5.35px，直径 10.7px）严丝合缝；
 * - 填充路径向上微延至 y = -5.6 覆盖前臂末端，彻底消除皮肤白缝；
 * - 描边路径顶部完全开放（无封口横线），实现“前臂 → 手腕 → 手掌 → 清晰五指”连贯真实人体形态。
 */
function renderOpenWristSocket(params: {
  segments: string[];
  wristLeftX?: number;
  wristRightX?: number;
  wristY?: number;
  style: ResolvedHandStyle;
}): string {
  const wristLeftX = params.wristLeftX ?? -5.3;
  const wristRightX = params.wristRightX ?? 5.3;
  const wristY = params.wristY ?? -1.0;
  const bridgeTopY = (wristY - 4.6).toFixed(1);
  const body = params.segments.join(' ');
  const fillPath = `M ${wristLeftX.toFixed(1)} ${bridgeTopY} L ${wristLeftX.toFixed(1)} ${wristY.toFixed(1)} ${body} L ${wristRightX.toFixed(1)} ${bridgeTopY} Z`;
  const strokePath = `M ${wristLeftX.toFixed(1)} ${wristY.toFixed(1)} ${body}`;
  return `
    <path d="${fillPath}" fill="${params.style.skinBase}" stroke="none"/>
    <path d="${strokePath}" fill="none" ${params.style.strokeAttr}/>
  `;
}

/**
 * ============================================================================
 * 虚拟试衣 · 专业人体解剖独立手型素材库（TRYON_HAND_ASSETS · v3.0 深度解剖重绘）
 * ============================================================================
 * 专业解剖设计准则（彻底根除“连指鸭蹼 / 香蕉手套 / 土豆拳 / 错位插袋”等低级问题）：
 * 1. 真实腕-掌梯形张力：从 10.6px 纤细手腕自然展开至 17~19px 立体掌骨弓，具备清晰尺骨掌缘与饱满大鱼际；
 * 2. 独立双节有机拇指：全部置于解剖正确的内/前桡侧（+X），具真实虎口深弧与指节弯度，绝非侧边小三角凸块；
 * 3. 真人分指结构与 3D 叠层：指缝自然起于指蹼（y≈20~23），每根手指具备独立圆润指尖与修长渐收形态，
 *    微握/扶领/拂发采用前后指 3D 立体叠层绘法，8 款手型轮廓各具鲜明真实人体姿态。
 */
export const TRYON_HAND_ASSETS: TryOnHandAssetSpec[] = [
  // ---------- 1. 自然垂手（relaxedNatural · 立体掌弓 + 真实虎口拇指 + 清晰修长五指） ----------
  {
    id: 'relaxedNatural',
    name: { zh: '自然垂手', en: 'Relaxed Natural' },
    hint: { zh: '真实掌弓与清晰虎口 · 修长微曲自然五指', en: 'Anatomical hanging hand with clear thumb web & tapered fingers' },
    defaultForModes: ['relaxed', 'restOnThigh'],
    previewViewBox: '-17 -8 38 56',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      const mirrorX = side === 'left' ? 1 : -1;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      const contour = [
        // 尺骨腕窝 → 掌外缘梯形自然外展至小指掌骨结节
        'C -5.6 3.2, -8.2 10.4, -8.3 17.8',
        // 小指（独立纤细微弯，指蹼起于 y≈23）
        'C -8.3 23.6, -7.8 29.8, -6.6 32.8',
        'C -6.0 34.0, -4.8 33.8, -4.5 32.2',
        'C -4.2 29.6, -4.3 26.2, -4.3 23.2',
        // 无名指（清晰分指、修长渐收）
        'C -4.1 28.6, -3.7 35.4, -2.8 38.2',
        'C -2.2 39.6, -0.9 39.4, -0.6 37.6',
        'C -0.4 33.8, -0.5 27.6, -0.6 22.8',
        // 中指（最长、优雅圆润指尖）
        'C -0.4 29.2, 0.1 38.2, 1.0 41.6',
        'C 1.6 43.2, 3.0 43.0, 3.3 41.2',
        'C 3.6 36.8, 3.5 28.6, 3.4 22.6',
        // 食指（自然修长，收归真实虎口深弧）
        'C 3.8 28.2, 4.4 34.8, 5.2 37.2',
        'C 5.8 38.6, 7.0 38.2, 7.2 36.2',
        'C 7.5 31.6, 7.5 24.4, 7.1 19.2',
        // 真实虎口深 U 弧（与食指清晰分离）
        'C 7.0 17.2, 7.4 16.0, 8.2 16.8',
        // 独立双节解剖拇指（自然顺垂微内扣至食指近节中段）
        'C 8.8 19.6, 9.2 22.6, 10.4 23.8',
        'C 11.4 24.6, 12.6 23.6, 12.5 21.6',
        'C 12.3 18.0, 11.8 14.2, 10.6 10.6',
        // 饱满大鱼际流畅收归桡侧腕口
        'C 9.2 6.6, 6.8 2.4, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <!-- 大鱼际与掌心柔和立体暖影 -->
        <path d="M 6.0 3.0 C 8.4 7.6, 9.6 12.6, 8.4 16.6 C 6.4 16.6, 4.2 14.8, 3.4 11.6 C 2.8 8.2, 3.8 4.8, 4.8 2.4 Z"
              fill="${s.skinShadow}" opacity="0.20"/>
        <!-- 真实大鱼际生命线与轻微掌骨弓暗示 -->
        <path d="M 7.2 17.4 C 5.2 14.6, 4.2 10.8, 4.4 7.0" fill="none" ${s.softCreaseAttr}/>
        <path d="M -5.2 19.6 Q -0.4 18.2 4.6 19.4" fill="none" ${s.softCreaseAttr}/>
      `;
    },
  },

  // ---------- 2. 优雅叉腰（hipGraceful · 贴合胯骨斜线的 3/4 纤细四指叉腰手） ----------
  {
    id: 'hipGraceful',
    name: { zh: '优雅叉腰', en: 'Graceful Hip' },
    hint: { zh: '顺腕自然斜搭胯骨 · 四指纤细贴合腰胯弧线', en: 'Natural 3/4 waist-hip hand following the downward iliac slope' },
    defaultForModes: ['hip'],
    previewViewBox: '-12 -10 42 44',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const forearmDeg = computeForearmAngleDeg(elbow, wrist);
      // 顺应前臂自然下斜角（不再反向扳平为水平！），仅保留轻微优雅压腕弧度
      const rotDeg =
        Math.abs(forearmDeg) <= 85
          ? clamp(forearmDeg * 0.16, -9, 9)
          : forearmDeg;
      const mirrorX = side === 'left' ? 1 : -1;
      const s = scale * 0.94;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * s).toFixed(3)} ${s.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      // 真实高定 3/4 叉腰手：手腕顺滑承接前臂斜线，四指呈 ~42° 自然向下内收贴合腰胯曲线（绝不水平横戳肚脐）
      const contour = [
        // 纤细腕背顺滑垂弧至小指外缘
        'C -5.2 4.8, -3.2 12.0, 1.4 17.4',
        // 小指（最短、顺腰线轻垂微收）
        'C 5.2 21.8, 9.6 25.4, 12.6 26.8',
        'C 14.0 27.3, 15.0 26.3, 14.4 24.8',
        'C 12.8 21.8, 10.2 18.6, 8.2 16.0',
        // 无名指（清晰分指、斜向胯骨自然伸展）
        'C 11.4 19.2, 15.4 22.8, 18.2 24.4',
        'C 19.6 25.0, 20.6 23.8, 19.8 22.2',
        'C 17.6 18.8, 14.0 15.2, 11.0 12.4',
        // 中指（最长、优雅贴合腰胯斜弧）
        'C 14.8 15.6, 19.6 19.2, 22.6 20.8',
        'C 24.1 21.4, 25.0 20.0, 24.0 18.4',
        'C 21.2 14.8, 16.8 11.0, 13.0 8.2',
        // 食指（轻贴腰线上缘，流畅收归腕口；大拇指自然藏于腰后）
        'C 16.4 10.4, 20.2 12.8, 22.4 13.6',
        'C 23.8 14.0, 24.5 12.6, 23.4 11.1',
        'C 19.8 7.0, 14.2 3.0, 9.6 0.6',
        'C 7.4 -0.4, 6.2 -0.8, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <!-- 手背掌骨柔和立体暖影 -->
        <path d="M 1.2 13.0 C 4.4 16.4, 8.2 19.0, 11.0 20.2 C 8.6 16.2, 5.6 12.6, 3.0 10.2 Z"
              fill="${s.skinShadow}" opacity="0.18"/>
        <!-- 轻柔指节骨弓暗示 -->
        <path d="M 9.6 4.0 Q 7.8 8.2 5.0 12.2" fill="none" ${s.softCreaseAttr}/>
      `;
    },
  },

  // ---------- 3. 舒展画报（openEditorial · 五指自然舒张，真正透气的画报级手型） ----------
  {
    id: 'openEditorial',
    name: { zh: '舒展画报', en: 'Editorial Open' },
    hint: { zh: '五指透气自然微展 · 清晰优雅指蹼空间', en: 'Airy 5-finger editorial hand with natural finger spacing' },
    defaultForModes: ['openShow'],
    previewViewBox: '-20 -8 45 58',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      const mirrorX = side === 'left' ? 1 : -1;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      const contour = [
        // 尺骨掌沿流畅外展
        'C -5.8 3.6, -8.6 10.6, -8.8 18.0',
        // 小指轻俏外展（清晰负空间）
        'C -10.2 23.8, -11.6 29.6, -11.4 32.8',
        'C -11.2 34.4, -9.8 34.6, -9.0 33.2',
        'C -7.6 30.2, -6.6 26.2, -5.8 22.8',
        // 清晰 U 形指蹼 → 无名指微斜展开
        'C -5.5 22.0, -4.8 22.0, -4.7 23.0',
        'C -4.6 28.6, -4.6 35.6, -4.2 39.2',
        'C -3.9 40.8, -2.4 41.0, -1.8 39.4',
        'C -1.1 35.4, -0.9 28.4, -0.8 22.4',
        // 清晰 U 形指蹼 → 中指修长居中
        'C -0.7 21.4, 0.2 21.4, 0.4 22.4',
        'C 0.8 29.2, 1.4 38.6, 2.0 42.6',
        'C 2.4 44.2, 3.8 44.2, 4.2 42.4',
        'C 4.6 37.8, 4.5 29.0, 4.2 22.4',
        // 清晰 U 形指蹼 → 食指舒展轻抬
        'C 4.3 21.4, 5.1 21.4, 5.4 22.4',
        'C 6.6 28.0, 8.0 34.8, 9.0 37.8',
        'C 9.6 39.4, 11.0 39.0, 11.1 37.2',
        'C 11.0 32.2, 9.6 24.4, 8.6 18.6',
        // 深广优雅虎口 → 自然舒张 38° 的双节大拇指
        'C 8.4 16.6, 9.2 15.6, 10.6 16.6',
        'C 12.6 18.4, 14.8 20.4, 16.4 20.6',
        'C 17.8 20.6, 18.4 19.0, 17.4 17.4',
        'C 15.8 14.4, 13.8 11.2, 11.6 7.8',
        'C 9.6 4.6, 7.0 1.6, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <path d="M 6.2 2.8 C 9.2 7.2, 11.2 11.6, 10.4 15.6 C 8.0 16.0, 5.4 14.2, 4.2 11.0 C 3.4 7.8, 4.2 4.6, 5.0 2.4 Z"
              fill="${s.skinShadow}" opacity="0.18"/>
        <path d="M 8.2 16.6 C 5.8 14.2, 4.6 10.6, 4.8 7.0" fill="none" ${s.softCreaseAttr}/>
        <path d="M -5.4 19.4 Q -0.4 17.8 5.2 18.8" fill="none" ${s.softCreaseAttr}/>
      `;
    },
  },

  // ---------- 4. 松弛微握（softFist · 3D 叠层半卷指 + 前景立体拇指，彻底告别土豆拳） ----------
  {
    id: 'softFist',
    name: { zh: '松弛微握', en: 'Soft Runway Curl' },
    hint: { zh: '立体叠层半卷四指 · 拇指自然轻搭食指侧', en: '3D layered relaxed curled fingers with sculpted thumb' },
    defaultForModes: [],
    previewViewBox: '-16 -8 37 44',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      const mirrorX = side === 'left' ? 1 : -1;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      // 后层手背 + 叠层自然微卷的小指 / 无名指 / 中指 / 食指
      const handBody = [
        // 腕部过渡到外侧尺骨掌沿
        'C -5.6 3.4, -8.2 9.2, -8.0 15.2',
        // 小指自然微卷（最短、收在最外侧）
        'C -7.8 19.6, -6.8 23.0, -4.6 24.0',
        'C -3.4 24.4, -2.6 23.4, -2.8 22.0',
        // 无名指半卷（低半节形成真实 3D 阶梯）
        'C -2.6 24.6, -1.6 26.8, 0.4 27.0',
        'C 1.8 27.2, 2.6 26.0, 2.4 24.4',
        // 中指半卷（最下沿）
        'C 2.8 26.8, 4.0 28.4, 5.8 27.8',
        'C 7.4 27.2, 8.2 25.0, 7.6 22.4',
        // 食指拱起弧度（前景第一指）
        'C 9.0 21.8, 9.6 19.0, 9.0 15.4',
        'C 8.4 11.4, 7.2 4.6, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: handBody, style: s })}
        <!-- 半卷掌心内窝柔和立体暗影 -->
        <path d="M -2.4 18.8 C 0.6 20.6, 4.2 20.6, 6.8 19.0 C 6.6 23.2, 4.4 25.8, 1.4 25.6 C -1.4 25.4, -2.8 22.6, -2.4 18.8 Z"
              fill="${s.skinShadow}" opacity="0.22"/>
        <!-- 叠层卷曲指缝线（勾勒食指/中指/无名指的真实半卷弧度） -->
        <path d="M 7.2 22.2 C 5.4 22.8, 3.8 21.4, 3.6 18.8" fill="none" ${s.detailAttr}/>
        <path d="M 2.4 24.4 C 1.2 23.6, 0.6 21.4, 0.8 18.6" fill="none" ${s.detailAttr}/>
        <path d="M -2.8 22.0 C -3.4 20.8, -3.6 19.0, -3.4 16.8" fill="none" ${s.detailAttr}/>
        <!-- 前景独立立体大拇指（自大鱼际自然向前内弯、轻搭食指侧面） -->
        <path d="M 5.4 0.4
                 C 8.2 3.8, 10.6 8.2, 11.4 12.4
                 C 11.9 15.2, 11.2 18.4, 9.4 20.2
                 C 8.2 21.4, 6.4 20.8, 6.0 19.2
                 C 5.6 17.6, 6.4 15.6, 6.6 13.6
                 C 5.2 12.8, 4.0 11.0, 3.6 8.8"
              fill="${s.skinBase}" stroke="none"/>
        <path d="M 5.4 0.4
                 C 8.2 3.8, 10.6 8.2, 11.4 12.4
                 C 11.9 15.2, 11.2 18.4, 9.4 20.2
                 C 8.2 21.4, 6.4 20.8, 6.0 19.2
                 C 5.6 17.6, 6.4 15.6, 6.6 13.6"
              fill="none" ${s.strokeAttr}/>
        <!-- 拇指指节柔和折痕 -->
        <path d="M 8.6 13.2 Q 7.4 13.8 6.4 13.4" fill="none" ${s.softCreaseAttr}/>
      `;
    },
  },

  // ---------- 5. 指尖扶领（collarTouch · 3/4 优雅高定兰花手：食中指轻伸、无名小指柔卷） ----------
  {
    id: 'collarTouch',
    name: { zh: '指尖扶领', en: 'Collar Poise' },
    hint: { zh: '食中指优雅轻伸 · 无名小指微卷藏掌', en: 'Couture 3/4 poised hand with extended index/middle & curled ring/pinky' },
    defaultForModes: ['touchNeck'],
    previewViewBox: '-15 -8 39 55',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      // 修正解剖朝向：左手（+1）向右上轻拂锁骨时，大拇指与舒展食中指自然朝上、微卷无名小指在下方
      const mirrorX = side === 'left' ? 1 : -1;
      const s = scale * 0.94;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * s).toFixed(3)} ${s.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      const contour = [
        // 纤细手腕优雅微弓至外侧尺骨掌沿
        'C -5.6 3.8, -7.8 10.2, -7.2 17.0',
        // 小指柔美微卷（明显短收，营造高级 3/4 层次）
        'C -6.8 21.8, -5.6 25.6, -3.6 27.0',
        'C -2.4 27.8, -1.4 26.8, -1.6 25.0',
        'C -1.8 23.0, -2.2 21.0, -2.0 19.4',
        // 无名指半卷优雅过渡
        'C -1.6 24.4, -0.6 29.6, 1.0 31.4',
        'C 2.2 32.4, 3.2 31.2, 2.8 29.0',
        'C 2.4 25.8, 1.8 22.4, 1.6 20.0',
        // 中指修长舒展轻触领缘（优雅柔弧）
        'C 2.4 26.8, 3.6 36.2, 4.8 40.4',
        'C 5.4 42.0, 6.8 41.8, 7.0 40.0',
        'C 7.2 35.2, 6.2 26.8, 5.2 20.6',
        // 食指轻盈微分离（透出高定纤细指缝）
        'C 5.4 19.8, 6.0 19.8, 6.4 20.6',
        'C 8.0 26.2, 9.8 33.0, 11.2 36.0',
        'C 11.9 37.4, 13.2 36.8, 13.0 35.0',
        'C 12.4 30.2, 10.4 22.6, 8.8 17.2',
        // 清晰虎口 + 优雅微张拇指
        'C 8.4 15.6, 9.0 14.6, 10.2 15.4',
        'C 11.8 16.8, 13.4 18.2, 14.6 17.8',
        'C 15.6 17.4, 15.8 15.8, 14.8 14.2',
        'C 13.2 11.4, 11.2 7.8, 9.0 4.4',
        'C 7.4 2.0, 6.2 0.2, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <path d="M 5.8 2.8 C 8.4 6.8, 10.2 10.8, 9.6 14.6 C 7.6 14.8, 5.2 13.2, 4.2 10.4 C 3.4 7.6, 4.0 4.6, 4.8 2.4 Z"
              fill="${s.skinShadow}" opacity="0.18"/>
        <path d="M 8.2 15.6 C 5.8 13.6, 4.4 10.6, 4.4 7.4" fill="none" ${s.softCreaseAttr}/>
      `;
    },
  },

  // ---------- 6. 轻拂鬓发（hairSweep · 芭蕾般柔弧 S 曲线五指轻拂发丝） ----------
  {
    id: 'hairSweep',
    name: { zh: '轻拂鬓发', en: 'Hair Sweep' },
    hint: { zh: '柔和 S 弧指尖轻扬 · 灵动杂志大片感', en: 'Dancer-like arched S-curve fingers sweeping toward hair' },
    defaultForModes: ['touchHair'],
    previewViewBox: '-15 -8 42 56',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      const mirrorX = side === 'left' ? -1 : 1;
      const s = scale * 0.96;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * s).toFixed(3)} ${s.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      const contour = [
        // 腕背柔和向发际线侧呈 S 形弯弧
        'C -5.8 4.2, -7.2 10.8, -5.6 17.6',
        // 小指轻翘微扬（与无名指间留出优雅透气间隙）
        'C -5.2 22.8, -4.4 27.6, -3.2 30.2',
        'C -2.5 31.6, -1.2 31.4, -0.9 29.8',
        'C -0.6 26.8, -1.2 23.2, -1.4 20.6',
        // 无名指柔弧向发际弯探
        'C -1.2 19.8, -0.5 19.8, -0.2 20.6',
        'C 1.0 26.2, 2.8 33.2, 4.4 36.4',
        'C 5.2 37.8, 6.5 37.4, 6.6 35.6',
        'C 6.6 31.6, 5.0 25.0, 3.6 19.8',
        // 中指修长轻拂鬓发（最柔美的主弧线）
        'C 3.8 19.0, 4.5 19.0, 4.9 19.8',
        'C 6.8 26.4, 9.2 35.6, 11.2 39.6',
        'C 12.0 41.0, 13.4 40.4, 13.2 38.6',
        'C 12.8 33.8, 10.2 25.2, 7.8 18.6',
        // 食指柔弧轻跟
        'C 8.0 17.8, 8.7 17.8, 9.2 18.6',
        'C 11.4 23.6, 14.2 29.8, 16.0 32.6',
        'C 16.9 33.8, 18.1 33.0, 17.6 31.2',
        'C 16.4 26.6, 13.2 19.6, 10.2 14.8',
        // 纤细拇指轻收贴近掌侧
        'C 11.8 15.2, 13.6 15.0, 14.4 13.6',
        'C 15.2 12.0, 13.4 8.2, 10.4 4.4',
        'C 8.2 1.8, 6.4 0.2, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <path d="M 6.0 2.4 C 8.6 6.0, 10.4 9.8, 10.0 13.4 C 7.8 13.4, 5.6 11.6, 4.6 8.8 C 3.8 6.4, 4.4 4.0, 5.2 2.2 Z"
              fill="${s.skinShadow}" opacity="0.16"/>
      `;
    },
  },

  // ---------- 7. 慵懒插袋（pocketTuck · 平整腕背斜入袋口 + 正确前侧（+X）优雅外搭拇指） ----------
  {
    id: 'pocketTuck',
    name: { zh: '慵懒插袋', en: 'Pocket Tuck' },
    hint: { zh: '平顺手背斜入袋口 · 前侧拇指潇洒外搭袋沿', en: 'Flat back-of-hand tucked behind pocket welt with front radial thumb outside' },
    defaultForModes: ['pocket'],
    previewViewBox: '-14 -8 34 30',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const forearmDeg = computeForearmAngleDeg(elbow, wrist);
      const rotDeg =
        Math.abs(forearmDeg) <= 85 ? clamp(forearmDeg * 0.46, -24, 24) : forearmDeg;
      const mirrorX = side === 'left' ? 1 : -1;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      // 平整纤细的手背自然斜插进大衣口袋斜口（彻底杜绝两颗圆球造型！）
      const pocketBackFill = `M -5.3 -5.6 L -5.3 -1.0 C -5.8 3.6, -6.2 8.2, -5.8 12.2 L 5.8 9.8 C 5.8 6.2, 5.6 2.2, 5.3 -1.0 L 5.3 -5.6 Z`;
      const pocketBackOuterStroke = `M -5.3 -1.0 C -5.8 3.6, -6.2 8.2, -5.8 12.2`;
      return `
        <!-- 斜没入袋口的平顺手背 -->
        <path d="${pocketBackFill}" fill="${s.skinBase}" stroke="none"/>
        <path d="${pocketBackOuterStroke}" fill="none" ${s.strokeAttr}/>
        <!-- 大衣斜插袋袋口压线与柔和袋沿暗影 -->
        <path d="M -9.2 12.8 L 12.6 8.2" fill="none" stroke="${s.stroke}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
        <path d="M -8.2 14.0 L 11.4 9.8" fill="none" stroke="${s.skinShadow}" stroke-width="1.5" stroke-linecap="round" opacity="0.30"/>
        <!-- 解剖正确的内/前侧（+X）优雅大拇指：潇洒搭在口袋外沿 -->
        <path d="M 5.3 -1.0
                 C 7.6 2.4, 10.0 5.8, 10.6 9.4
                 C 11.0 11.8, 10.2 14.6, 8.6 15.6
                 C 7.4 16.4, 5.8 15.6, 5.6 13.8
                 C 5.4 12.0, 5.6 10.2, 5.4 8.6
                 L 3.2 8.8 L 3.8 -1.0 Z"
              fill="${s.skinBase}" stroke="none"/>
        <path d="M 5.3 -1.0
                 C 7.6 2.4, 10.0 5.8, 10.6 9.4
                 C 11.0 11.8, 10.2 14.6, 8.6 15.6
                 C 7.4 16.4, 5.8 15.6, 5.6 13.8
                 C 5.4 12.0, 5.6 10.2, 5.4 8.6"
              fill="none" ${s.strokeAttr}/>
        <!-- 掌背与拇指根极浅柔影 -->
        <path d="M 4.8 3.0 C 6.6 5.6, 7.6 8.2, 7.0 10.6 C 5.8 10.4, 4.6 8.8, 4.2 6.6 Z"
              fill="${s.skinShadow}" opacity="0.18"/>
      `;
    },
  },

  // ---------- 8. 从容抱臂（crossedWrap · 立体手背 + 4 根自然弧度分指轻扣对侧衣袖） ----------
  {
    id: 'crossedWrap',
    name: { zh: '从容抱臂', en: 'Crossed Wrap' },
    hint: { zh: '自然弧度四指分明 · 贴合对侧手臂外弧', en: 'Sculpted back-of-hand & 4 curved fingers resting over opposite sleeve' },
    defaultForModes: ['crossed'],
    previewViewBox: '-16 -8 34 46',
    computeTransform: ({ side, elbow, wrist, scale }) => {
      const rotDeg = computeForearmAngleDeg(elbow, wrist);
      const mirrorX = side === 'left' ? 1 : -1;
      return `translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${(mirrorX * scale).toFixed(3)} ${scale.toFixed(3)})`;
    },
    renderLocalSvg: (s) => {
      const contour = [
        // 腕部自然展开至立体手背外沿
        'C -5.6 3.6, -7.8 9.6, -7.6 15.4',
        // 小指纤细轻扣（最短）
        'C -7.4 19.8, -6.6 23.8, -5.2 25.4',
        'C -4.4 26.2, -3.4 25.8, -3.2 24.2',
        'C -3.0 21.8, -3.4 19.6, -3.5 18.2',
        // 无名指弧扣
        'C -3.2 22.8, -2.4 28.0, -1.2 29.8',
        'C -0.4 31.0, 0.8 30.6, 1.0 28.8',
        'C 1.2 25.4, 0.8 21.0, 0.6 17.8',
        // 中指（最长、优雅贴合袖筒弧面）
        'C 1.0 23.2, 2.0 29.8, 3.2 32.0',
        'C 4.0 33.2, 5.2 32.6, 5.4 30.6',
        'C 5.6 26.6, 5.0 21.2, 4.6 17.4',
        // 食指微弯轻扣（与中指保留清晰指蹼）
        'C 5.4 21.8, 6.6 26.6, 7.6 28.4',
        'C 8.4 29.6, 9.6 28.8, 9.6 26.8',
        'C 9.6 21.8, 8.6 14.6, 7.6 9.8',
        'C 6.8 5.4, 6.0 1.8, 5.3 -1.0',
      ];
      return `
        ${renderOpenWristSocket({ segments: contour, style: s })}
        <path d="M -5.4 15.4 Q 0.4 13.8 6.4 15.2" fill="none" ${s.softCreaseAttr}/>
        <path d="M 4.4 14.8 C 6.4 14.4, 7.8 12.6, 7.2 9.4 C 6.6 6.4, 5.6 3.6, 4.8 1.6 C 4.2 5.4, 4.0 10.6, 4.4 14.8 Z"
              fill="${s.skinShadow}" opacity="0.16"/>
      `;
    },
  },
];

/** 按 ID 获取独立手型素材规范 */
export function getTryOnHandAsset(id: TryOnHandAssetId): TryOnHandAssetSpec {
  return TRYON_HAND_ASSETS.find((a) => a.id === id) ?? TRYON_HAND_ASSETS[0];
}

/** 将骨骼姿势的语义手势（HandGripMode）映射到最匹配的默认独立手型素材 ID */
export function resolveDefaultHandAssetId(mode: HandGripMode): TryOnHandAssetId {
  const matched = TRYON_HAND_ASSETS.find((a) => a.defaultForModes.includes(mode));
  return matched ? matched.id : 'relaxedNatural';
}

/**
 * 将指定独立手型素材挂载到骨架手腕锚点（支持任意姿势与左右手独立混搭）
 */
export function renderTryOnHandOnRig(params: RenderTryOnHandOnRigParams): string {
  const { assetId, side, elbow, wrist, style } = params;
  const asset = getTryOnHandAsset(assetId);
  const scale = style.scale ?? 1.0;
  const transform = asset.computeTransform({ side, elbow, wrist, scale });
  const resolved = resolveStyle(style);
  return `
    <g data-tryon-hand-asset="${asset.id}" data-side="${side}" transform="${transform}">
      ${asset.renderLocalSvg(resolved)}
    </g>
  `;
}

/**
 * 独立渲染单只手型素材预览 SVG（不依赖任何模特/手臂/骨架，供试衣间手型素材库直接展示）
 */
export function renderStandaloneHandPreviewSvg(
  assetId: TryOnHandAssetId,
  options?: {
    skinBase?: string;
    skinShadow?: string;
    stroke?: string;
    showSocket?: boolean;
  }
): string {
  const asset = getTryOnHandAsset(assetId);
  const resolved = resolveStyle({
    skinBase: options?.skinBase ?? '#F5DFD0',
    skinShadow: options?.skinShadow ?? '#DDB9A3',
    stroke: options?.stroke ?? '#2C2320',
    strokeWidth: 1.25,
    detailStrokeWidth: 0.85,
  });
  const socketMarker = options?.showSocket
    ? `<circle cx="0" cy="-1.0" r="2.2" fill="#C84B31" opacity="0.88"/><line x1="-8" y1="-1.0" x2="8" y2="-1.0" stroke="#C84B31" stroke-width="0.9" stroke-dasharray="2 2" opacity="0.6"/>`
    : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${asset.previewViewBox}" fill="none">
      ${asset.renderLocalSvg(resolved)}
      ${socketMarker}
    </svg>
  `;
}
