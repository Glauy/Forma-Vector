/**
 * 前后端共享的严格白名单 SVG 净化器与指标审计模块（零 DOM 依赖，Node 与浏览器同构运行）。
 * 用于在服务端输出前与客户端渲染前双端清洗 AI 或外部生成的 SVG，阻断 XSS、脚本、外链与事件注入。
 */

export interface SanitizedSvgOutput {
  svg: string;
  viewBox: string;
  pathCount: number;
  elementCount: number;
  palette: string[];
  byteSize: number;
}

const ALLOWED_TAGS = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'ellipse',
  'rect',
  'polygon',
  'polyline',
  'line',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'mask',
  'pattern',
  'title',
  'desc',
]);

const DANGEROUS_CONTAINERS = [
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'style',
  'audio',
  'video',
  'canvas',
  'handler',
  'listener',
  'animate',
  'animatetransform',
  'animatemotion',
  'set',
  'image',
  'use',
  'a',
];

const ALLOWED_ATTRIBUTES = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'preserveaspectratio',
  'id',
  'class',
  'd',
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-opacity',
  'opacity',
  'transform',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'clip-path',
  'clip-rule',
  'mask',
  'patternunits',
  'vector-effect',
  'paint-order',
  'aria-label',
  'role',
]);

const CANONICAL_ATTR_NAMES: Record<string, string> = {
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  gradientunits: 'gradientUnits',
  gradienttransform: 'gradientTransform',
  patternunits: 'patternUnits',
};

const CANONICAL_TAG_NAMES: Record<string, string> = {
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  clippath: 'clipPath',
};

const SHAPE_TAGS = new Set(['path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line']);

const UNSAFE_VALUE_PATTERN = /(javascript\s*:|vbscript\s*:|data\s*:|expression\s*\(|@import)/i;
const SAFE_URL_REF_PATTERN = /^url\(\s*#[A-Za-z_][A-Za-z0-9_:-]*\s*\)$/;
const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const VIEWBOX_PATTERN = /^\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*$/;

function isSafeAttributeValue(attrLower: string, value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || UNSAFE_VALUE_PATTERN.test(trimmed)) {
    return false;
  }
  if (/url\s*\(/i.test(trimmed)) {
    return SAFE_URL_REF_PATTERN.test(trimmed);
  }
  if (attrLower === 'id') {
    return /^[A-Za-z_][A-Za-z0-9_:-]{0,63}$/.test(trimmed);
  }
  return true;
}

function escapeAttrValue(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalizeHexColor(color: string): string | null {
  const trimmed = color.trim();
  if (!HEX_COLOR_PATTERN.test(trimmed)) return null;
  if (trimmed.length === 4) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

/**
 * 从模型原始文本或外部字符串中提取第一个 <svg>...</svg> 并执行严格白名单净化。
 * 若输入不包含合法 SVG 或未包含任何有效图形路径，则返回 null。
 */
export function sanitizeVectorSvg(rawInput: string, fallbackViewBox = '0 0 400 400'): SanitizedSvgOutput | null {
  if (!rawInput || typeof rawInput !== 'string') return null;

  // 剥离 Markdown 代码块围栏与前后非 SVG 说明文字
  const cleanedRaw = rawInput
    .replace(/```(?:svg|xml|html)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  const startIdx = cleanedRaw.search(/<svg\b/i);
  const endIdx = cleanedRaw.toLowerCase().lastIndexOf('</svg>');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return null;
  }

  let fragment = cleanedRaw.slice(startIdx, endIdx + 6);

  // 移除注释、DOCTYPE、XML 声明与 CDATA
  fragment = fragment
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/gi, '');

  // 先彻底删除危险容器及其内部内容
  for (const tag of DANGEROUS_CONTAINERS) {
    const pairedRe = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfClosingRe = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    fragment = fragment.replace(pairedRe, '').replace(selfClosingRe, '');
  }

  let resolvedViewBox = fallbackViewBox;
  let pathCount = 0;
  let elementCount = 0;
  const colorFrequency = new Map<string, number>();
  let rootSeen = false;

  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

  const sanitized = fragment.replace(/<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*?)(\/?)>/g, (full, rawTag: string, rawAttrs: string, selfClose: string) => {
    const isClosing = full.startsWith('</');
    const tagLower = rawTag.toLowerCase();

    if (!ALLOWED_TAGS.has(tagLower)) {
      return '';
    }

    const canonicalTag = CANONICAL_TAG_NAMES[tagLower] ?? tagLower;

    if (isClosing) {
      return `</${canonicalTag}>`;
    }

    elementCount += 1;
    if (SHAPE_TAGS.has(tagLower)) {
      pathCount += 1;
    }

    const keptAttrs: string[] = [];
    const seenAttrNames = new Set<string>();
    let hasViewBox = false;
    let hasXmlns = false;

    attrRegex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs)) !== null) {
      const attrLower = match[1].toLowerCase();
      const attrValue = (match[2] ?? match[3] ?? '').trim();

      if (attrLower.startsWith('on') || !ALLOWED_ATTRIBUTES.has(attrLower)) {
        continue;
      }
      if (!isSafeAttributeValue(attrLower, attrValue)) {
        continue;
      }

      if (tagLower === 'svg' && attrLower === 'viewbox') {
        const vbMatch = VIEWBOX_PATTERN.exec(attrValue);
        if (vbMatch) {
          const w = Number(vbMatch[3]);
          const h = Number(vbMatch[4]);
          if (w > 0 && h > 0) {
            resolvedViewBox = `${vbMatch[1]} ${vbMatch[2]} ${vbMatch[3]} ${vbMatch[4]}`;
            hasViewBox = true;
          }
        }
        continue;
      }

      if (tagLower === 'svg' && attrLower === 'xmlns') {
        hasXmlns = true;
        continue;
      }

      // 剥离根节点上的固定 width/height，统一交由 viewBox + 容器 CSS 响应式缩放
      if (tagLower === 'svg' && (attrLower === 'width' || attrLower === 'height')) {
        continue;
      }

      const canonicalAttr = CANONICAL_ATTR_NAMES[attrLower] ?? attrLower;
      if (seenAttrNames.has(canonicalAttr)) continue;
      seenAttrNames.add(canonicalAttr);

      if (attrLower === 'fill' || attrLower === 'stroke' || attrLower === 'stop-color') {
        const hex = normalizeHexColor(attrValue);
        if (hex) {
          colorFrequency.set(hex, (colorFrequency.get(hex) ?? 0) + 1);
        }
      }

      keptAttrs.push(`${canonicalAttr}="${escapeAttrValue(attrValue)}"`);
    }

    if (tagLower === 'svg' && !rootSeen) {
      rootSeen = true;
      const rootAttrs = [
        'xmlns="http://www.w3.org/2000/svg"',
        `viewBox="${escapeAttrValue(resolvedViewBox)}"`,
        ...keptAttrs,
      ];
      // 若原节点未显式带 preserveAspectRatio 则保留浏览器默认居中缩放
      if (!hasViewBox && !hasXmlns) {
        // already enforced above
      }
      return `<svg ${rootAttrs.join(' ')}${selfClose ? ' /' : ''}>`;
    }

    const attrPrefix = keptAttrs.length > 0 ? ` ${keptAttrs.join(' ')}` : '';
    return `<${canonicalTag}${attrPrefix}${selfClose ? ' /' : ''}>`;
  });

  if (!rootSeen || pathCount === 0) {
    return null;
  }

  const palette = [...colorFrequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([hex]) => hex);

  const byteSize = new TextEncoder().encode(sanitized).length;

  return {
    svg: sanitized,
    viewBox: resolvedViewBox,
    pathCount,
    elementCount,
    palette,
    byteSize,
  };
}

/**
 * 为并行渲染的多个 SVG 实例重写内部 id 与 url(#id) 引用，彻底防止同屏多卡片渐变/裁切 ID 冲突。
 */
export function scopeVectorSvgIds(svg: string, prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safePrefix) return svg;

  const ids = new Set<string>();
  const idRegex = /\bid="([A-Za-z_][A-Za-z0-9_:-]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = idRegex.exec(svg)) !== null) {
    ids.add(m[1]);
  }
  if (ids.size === 0) return svg;

  let scoped = svg;
  for (const id of ids) {
    const nextId = `${safePrefix}_${id}`;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    scoped = scoped
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${nextId}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${nextId})`);
  }
  return scoped;
}
