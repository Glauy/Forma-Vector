import type { FabricFinishId, GarmentColorway } from './types';

export interface FabricShaderRefs {
  /** 主面料渐变填充引用（告别单色平涂简笔画质感） */
  primaryFill: string;
  /** 高光反光渐变（用于驳领、丝缎折边与披肩受光面） */
  highlightFill: string;
  /** 柔和垂褶暗部渐变（用于内衬、后摆与裙褶阴面） */
  shadowFill: string;
  /** 可选织物暗纹叠层（千鸟格 / 巴黎粗花呢 / 宋锦织金菱格 / 香云纱 / 重磅真丝） */
  textureOverlayFill: string | null;
  /** 躯干柱面立体明暗叠层（消除 2D 纸片平涂贴图感，赋予侧腰与胸廓转折体积感） */
  depthShadeFill: string;
  /** 金属五金高光渐变（用于扣具、腰链、胸针与珠扣） */
  metalFill: string;
  /** 注入 SVG <defs> 的完整定义片段 */
  defsSvg: string;
}

/**
 * ============================================================================
 * 高定面料光学质感与织理生成器（buildFabricShaders）
 * ============================================================================
 * 为什么原版服装显得“平”？因为所有路径都是单色平涂 + 均质黑描边。
 * 本模块按 8 种真实高定面料（华达呢、双面羊绒、千鸟格、真丝缎、丝绒、欧根纱、粗花呢、织金宋锦）
 * 自动合成定向光影渐变、缎面高光带、金属五金光泽与精细矢量织理 <pattern>，
 * 让纯矢量 SVG 拥有 Vogue 商业时装插画的立体织物高级感。
 */
/** 线性混合两枚 #RRGGBB 十六进制色，用于为副面料（如深黑羊毛裤/墨玉直筒裙）生成克制柔和的同色系明暗阶调 */
function mixHex(hexA: string, hexB: string, t: number): string {
  const parse = (h: string): [number, number, number] => {
    const clean = h.replace('#', '');
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((c) => c + c)
            .join('')
        : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [40, 40, 44];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clampByte(r1 + (r2 - r1) * t);
  const g = clampByte(g1 + (g2 - g1) * t);
  const b = clampByte(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function buildFabricShaders(
  prefix: string,
  finish: FabricFinishId,
  cw: GarmentColorway
): FabricShaderRefs {
  const safe = prefix.replace(/[^a-zA-Z0-9_-]/g, '');
  const idPrimary = `${safe}-fab-pri`;
  const idHighlight = `${safe}-fab-hi`;
  const idShadow = `${safe}-fab-sh`;
  const idMetal = `${safe}-fab-met`;
  const idPattern = `${safe}-fab-pat`;
  const idDepth = `${safe}-fab-depth`;

  // 1. 按面料特性定制「全局画布坐标系（userSpaceOnUse）」定向棚拍光影场：
  //    衣身、左右衣片、抬起/垂落袖管与下摆共享同一连续光场，彻底消灭袖山与衣身接缝处因 objectBoundingBox
  //    尺寸差异导致的色差断层与灰斑贴图感。
  let primaryGrad = '';
  if (finish === 'silkSatin') {
    // 真丝素绉缎：斜向珍珠流动高光带
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="112" y1="148" x2="218" y2="555">
        <stop offset="0%" stop-color="${cw.primaryLight}"/>
        <stop offset="28%" stop-color="${cw.primary}"/>
        <stop offset="52%" stop-color="${cw.primaryLight}"/>
        <stop offset="78%" stop-color="${cw.primary}"/>
        <stop offset="100%" stop-color="${cw.primaryDark}"/>
      </linearGradient>
    `;
  } else if (finish === 'velvet') {
    // 意大利真丝丝绒：深邃暗调 + 柔焦丝绒边缘反光
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="108" y1="168" x2="220" y2="535">
        <stop offset="0%" stop-color="${cw.primaryDark}"/>
        <stop offset="24%" stop-color="${cw.primary}"/>
        <stop offset="46%" stop-color="${cw.primaryLight}"/>
        <stop offset="72%" stop-color="${cw.primary}"/>
        <stop offset="100%" stop-color="${cw.primaryDark}"/>
      </linearGradient>
    `;
  } else if (finish === 'organza') {
    // 高定轻纱欧根纱：空气感柔白漫射渐变
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="110" y1="150" x2="216" y2="565">
        <stop offset="0%" stop-color="${cw.primaryLight}" stop-opacity="0.92"/>
        <stop offset="55%" stop-color="${cw.primary}" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="${cw.primaryDark}" stop-opacity="0.88"/>
      </linearGradient>
    `;
  } else if (finish === 'xiangyunsha') {
    // 非遗香云纱：沉稳乌泥薯莨矿染漫反射质感（克制光泽、厚实骨感、绝无廉价反光）
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="114" y1="148" x2="214" y2="555">
        <stop offset="0%" stop-color="${cw.primary}"/>
        <stop offset="38%" stop-color="${cw.primaryLight}"/>
        <stop offset="72%" stop-color="${cw.primary}"/>
        <stop offset="100%" stop-color="${cw.primaryDark}"/>
      </linearGradient>
    `;
  } else if (finish === 'matteSilk') {
    // 重磅哑光素绉缎：柔润卵壳珠光过渡（克制高光带、强调垂坠体积感）
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="112" y1="148" x2="214" y2="555">
        <stop offset="0%" stop-color="${cw.primaryLight}"/>
        <stop offset="48%" stop-color="${cw.primary}"/>
        <stop offset="100%" stop-color="${cw.primaryDark}"/>
      </linearGradient>
    `;
  } else {
    // 华达呢 / 双面羊绒 / 粗花呢 / 千鸟格 / 宋锦：经典 45° 时装棚拍柔光塑形
    primaryGrad = `
      <linearGradient id="${idPrimary}" gradientUnits="userSpaceOnUse" x1="112" y1="148" x2="214" y2="555">
        <stop offset="0%" stop-color="${cw.primaryLight}"/>
        <stop offset="46%" stop-color="${cw.primary}"/>
        <stop offset="100%" stop-color="${cw.primaryDark}"/>
      </linearGradient>
    `;
  }

  // 2. 受光驳领/折边高亮渐变 + 副面料同色系棚拍渐变 + 高定五金金属光泽
  //    关键修复：shadowGrad 改用 userSpaceOnUse + 以 cw.secondary 为基准的柔和同色明暗阶调，
  //    彻底消除此前 0% primaryDark(米白) → 60% secondary(纯黑) → 100% primaryDark(米白) 在西裤骨盆桥接片与直筒裙上
  //    产生的黑白横纹压缩畸变！
  const highlightGrad = `
    <linearGradient id="${idHighlight}" gradientUnits="userSpaceOnUse" x1="116" y1="142" x2="206" y2="340">
      <stop offset="0%" stop-color="${cw.primaryLight}"/>
      <stop offset="65%" stop-color="${cw.primary}"/>
      <stop offset="100%" stop-color="${cw.primaryDark}"/>
    </linearGradient>
  `;
  const secLight = mixHex(cw.secondary, '#FFFFFF', 0.14);
  const secDeep = mixHex(cw.secondary, '#080707', 0.22);
  const shadowGrad = `
    <linearGradient id="${idShadow}" gradientUnits="userSpaceOnUse" x1="116" y1="150" x2="210" y2="585">
      <stop offset="0%" stop-color="${secLight}"/>
      <stop offset="42%" stop-color="${cw.secondary}"/>
      <stop offset="100%" stop-color="${secDeep}"/>
    </linearGradient>
  `;
  const metalGrad = `
    <linearGradient id="${idMetal}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF7DC"/>
      <stop offset="42%" stop-color="${cw.accent}"/>
      <stop offset="100%" stop-color="${cw.secondary}"/>
    </linearGradient>
  `;

  // 3. 精细织物暗纹图案（仅在格纹/粗花呢/宋锦/香云纱/哑光真丝时启用）
  let patternDef = '';
  let textureOverlayFill: string | null = null;

  if (finish === 'tweed') {
    // 巴黎粗花呢十字编织 + 金丝细点
    patternDef = `
      <pattern id="${idPattern}" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M 0 2 L 8 2 M 0 6 L 8 6" stroke="${cw.primaryDark}" stroke-width="0.65" opacity="0.34"/>
        <path d="M 2 0 L 2 8 M 6 0 L 6 8" stroke="${cw.secondary}" stroke-width="0.55" opacity="0.24"/>
        <rect x="1.5" y="1.5" width="1.4" height="1.4" fill="${cw.primaryLight}" opacity="0.55"/>
        <rect x="5.5" y="5.5" width="1.2" height="1.2" fill="${cw.accent}" opacity="0.45"/>
      </pattern>
    `;
    textureOverlayFill = `url(#${idPattern})`;
  } else if (finish === 'houndstooth') {
    // 经典巴黎千鸟格/维希建筑格纹
    patternDef = `
      <pattern id="${idPattern}" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M 0 0 L 5 0 L 5 5 L 0 5 Z M 5 5 L 10 5 L 10 10 L 5 10 Z" fill="${cw.secondary}" opacity="0.22"/>
        <path d="M 0 2.5 L 10 2.5 M 2.5 0 L 2.5 10" stroke="${cw.primaryDark}" stroke-width="0.6" opacity="0.35"/>
        <path d="M 0 7.5 L 10 7.5 M 7.5 0 L 7.5 10" stroke="${cw.accent}" stroke-width="0.45" opacity="0.25"/>
      </pattern>
    `;
    textureOverlayFill = `url(#${idPattern})`;
  } else if (finish === 'brocade') {
    // 新中式宋锦织金暗纹菱格锦地
    patternDef = `
      <pattern id="${idPattern}" width="12" height="12" patternUnits="userSpaceOnUse">
        <path d="M 6 0 L 12 6 L 6 12 L 0 6 Z" fill="none" stroke="${cw.accent}" stroke-width="0.55" opacity="0.32"/>
        <circle cx="6" cy="6" r="1.2" fill="${cw.accent}" opacity="0.38"/>
        <circle cx="0" cy="0" r="0.9" fill="${cw.primaryLight}" opacity="0.35"/>
      </pattern>
    `;
    textureOverlayFill = `url(#${idPattern})`;
  } else if (finish === 'xiangyunsha') {
    // 香云纱天然晒莨龟裂肌理与双经纬丝织骨感
    patternDef = `
      <pattern id="${idPattern}" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M 0 4 L 6 2 L 11 6 L 14 5 M 2 11 L 7 9 L 14 12" fill="none" stroke="${cw.primaryDark}" stroke-width="0.55" opacity="0.32"/>
        <path d="M 4 0 L 5 7 L 3 14 M 10 0 L 11 8 L 9 14" fill="none" stroke="${cw.primaryLight}" stroke-width="0.4" opacity="0.16"/>
      </pattern>
    `;
    textureOverlayFill = `url(#${idPattern})`;
  } else if (finish === 'matteSilk') {
    // 重磅哑光真丝极细经纬竹节织理
    patternDef = `
      <pattern id="${idPattern}" width="12" height="6" patternUnits="userSpaceOnUse">
        <path d="M 0 2 L 7 2 M 5 5 L 12 5" stroke="${cw.primaryLight}" stroke-width="0.45" opacity="0.22"/>
        <path d="M 2 0 L 2 6 M 9 0 L 9 6" stroke="${cw.primaryDark}" stroke-width="0.35" opacity="0.12"/>
      </pattern>
    `;
    textureOverlayFill = `url(#${idPattern})`;
  }

  // 4. 躯干柱面立体明暗叠层（userSpaceOnUse 跨左右双衣片统一柱面受光，避免前中开襟处产生双暗缝）
  const isSheer = finish === 'organza';
  const depthGrad = `
    <linearGradient id="${idDepth}" gradientUnits="userSpaceOnUse" x1="118" y1="0" x2="202" y2="0">
      <stop offset="0%" stop-color="#14110F" stop-opacity="${isSheer ? '0.10' : '0.18'}"/>
      <stop offset="16%" stop-color="#14110F" stop-opacity="${isSheer ? '0.02' : '0.04'}"/>
      <stop offset="38%" stop-color="#FFFFFF" stop-opacity="${isSheer ? '0.06' : '0.08'}"/>
      <stop offset="68%" stop-color="#14110F" stop-opacity="0"/>
      <stop offset="86%" stop-color="#14110F" stop-opacity="${isSheer ? '0.04' : '0.07'}"/>
      <stop offset="100%" stop-color="#14110F" stop-opacity="${isSheer ? '0.12' : '0.20'}"/>
    </linearGradient>
  `;

  return {
    primaryFill: `url(#${idPrimary})`,
    highlightFill: `url(#${idHighlight})`,
    shadowFill: `url(#${idShadow})`,
    textureOverlayFill,
    depthShadeFill: `url(#${idDepth})`,
    metalFill: `url(#${idMetal})`,
    defsSvg: `<defs>${primaryGrad}${highlightGrad}${shadowGrad}${metalGrad}${depthGrad}${patternDef}</defs>`,
  };
}

