import type {
  SvgAuditIssue,
  SvgAuditReport,
  VectorComponent,
  ViewBoxSpec,
} from '../../types/vector-core';

const UNSAFE_TAGS = new Set(['script', 'foreignobject', 'iframe', 'object', 'embed']);
const SHAPE_TAGS = new Set(['path', 'circle', 'rect', 'ellipse', 'polygon', 'polyline', 'line']);

function parseViewBoxString(raw: string | null): ViewBoxSpec | null {
  if (!raw) return null;
  const nums = raw
    .trim()
    .split(/[\s,]+/)
    .map((n) => Number.parseFloat(n));
  if (nums.length !== 4 || nums.some((n) => Number.isNaN(n))) return null;
  return { minX: nums[0], minY: nums[1], width: nums[2], height: nums[3] };
}

function parseNumericDim(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number.parseFloat(raw.replace(/px$/i, '').trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function invalidReport(issue: SvgAuditIssue): SvgAuditReport {
  return {
    valid: false,
    viewBox: null,
    elementCount: 0,
    pathCount: 0,
    groupCount: 0,
    maxNestingDepth: 0,
    strippedUnsafeNodes: 0,
    hasExplicitDimensions: false,
    complexityScore: 'clean',
    issues: [issue.fallbackMessage],
    issueEntries: [issue],
    normalizedSvg: '',
    extractedPaths: [],
  };
}

export function auditAndNormalizeSvg(rawSvg: string): SvgAuditReport {
  const issueEntries: SvgAuditIssue[] = [];
  const trimmed = rawSvg.trim();

  if (!trimmed || !trimmed.includes('<svg')) {
    return invalidReport({
      code: 'missing_svg_root',
      fallbackMessage: 'Input does not contain a valid <svg> root element.',
    });
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    return invalidReport({
      code: 'xml_syntax_error',
      fallbackMessage: 'XML syntax error while parsing SVG document.',
    });
  }

  const svgRoot = doc.documentElement;
  if (!svgRoot || svgRoot.tagName.toLowerCase() !== 'svg') {
    return invalidReport({
      code: 'invalid_root_tag',
      fallbackMessage: 'Root element must be <svg>.',
    });
  }

  let strippedUnsafeNodes = 0;
  let elementCount = 0;
  let pathCount = 0;
  let groupCount = 0;
  let maxNestingDepth = 0;
  const extractedPaths: SvgAuditReport['extractedPaths'] = [];

  const walk = (el: Element, depth: number) => {
    const tag = el.tagName.toLowerCase();
    if (UNSAFE_TAGS.has(tag)) {
      el.remove();
      strippedUnsafeNodes++;
      return;
    }

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (
        name.startsWith('on') ||
        (name.endsWith('href') && attr.value.trim().toLowerCase().startsWith('javascript:'))
      ) {
        el.removeAttribute(attr.name);
        strippedUnsafeNodes++;
      }
    }

    if (depth > maxNestingDepth) maxNestingDepth = depth;
    if (tag !== 'svg') elementCount++;
    if (tag === 'g') groupCount++;

    if (SHAPE_TAGS.has(tag)) {
      if (tag === 'path') pathCount++;
      const dAttr = el.getAttribute('d') ?? '';
      extractedPaths.push({
        id: el.getAttribute('id') || `${tag}-${extractedPaths.length + 1}`,
        tag,
        dLength: dAttr.length,
        fill: el.getAttribute('fill'),
        stroke: el.getAttribute('stroke'),
      });
    }

    for (const child of Array.from(el.children)) {
      walk(child, depth + 1);
    }
  };

  walk(svgRoot, 0);

  let viewBox = parseViewBoxString(svgRoot.getAttribute('viewBox'));
  const wAttr = parseNumericDim(svgRoot.getAttribute('width'));
  const hAttr = parseNumericDim(svgRoot.getAttribute('height'));
  const hasExplicitDimensions = wAttr !== null || hAttr !== null;

  if (!viewBox) {
    const fallbackW = wAttr ?? 240;
    const fallbackH = hAttr ?? 240;
    viewBox = { minX: 0, minY: 0, width: fallbackW, height: fallbackH };
    svgRoot.setAttribute('viewBox', `0 0 ${fallbackW} ${fallbackH}`);
    issueEntries.push({
      code: 'missing_viewbox_normalized',
      params: { width: fallbackW, height: fallbackH },
      fallbackMessage: `Missing viewBox attribute; normalized to 0 0 ${fallbackW} ${fallbackH}.`,
    });
  }

  if (hasExplicitDimensions) {
    issueEntries.push({
      code: 'removed_fixed_dimensions',
      fallbackMessage: 'Removed fixed pixel width/height attributes for responsive viewBox scaling.',
    });
    svgRoot.removeAttribute('width');
    svgRoot.removeAttribute('height');
  }

  if (!svgRoot.getAttribute('xmlns')) {
    svgRoot.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  if (maxNestingDepth > 5) {
    issueEntries.push({
      code: 'deep_nesting',
      params: { depth: maxNestingDepth },
      fallbackMessage: `Deeply nested SVG tree (depth ${maxNestingDepth}); consider flattening transforms.`,
    });
  }
  if (strippedUnsafeNodes > 0) {
    issueEntries.push({
      code: 'sanitized_unsafe_nodes',
      params: { count: strippedUnsafeNodes },
      fallbackMessage: `Sanitized ${strippedUnsafeNodes} unsafe script/event attribute(s).`,
    });
  }

  const complexityScore: SvgAuditReport['complexityScore'] =
    elementCount > 45 ? 'dense' : elementCount > 16 ? 'moderate' : 'clean';

  const serializer = new XMLSerializer();
  const normalizedSvg = serializer.serializeToString(svgRoot);

  return {
    valid: true,
    viewBox,
    elementCount,
    pathCount,
    groupCount,
    maxNestingDepth,
    strippedUnsafeNodes,
    hasExplicitDimensions,
    complexityScore,
    issues: issueEntries.map((i) => i.fallbackMessage),
    issueEntries,
    normalizedSvg,
    extractedPaths,
  };
}

export function convertNormalizedSvgToComponent(
  id: string,
  name: string,
  slot: string,
  report: SvgAuditReport
): VectorComponent | null {
  if (!report.valid || !report.viewBox || !report.normalizedSvg) return null;

  const parser = new DOMParser();
  const doc = parser.parseFromString(report.normalizedSvg, 'image/svg+xml');
  const inner = doc.documentElement.innerHTML;
  const vb = report.viewBox;

  return {
    id,
    name,
    category: 'imported',
    domain: 'generic',
    viewBox: vb,
    fragments: [
      {
        id: 'imported-root',
        slot,
        localOrder: 10,
        label: `${name} Root`,
        render: () => inner,
      },
    ],
    anchors: [
      {
        id: 'center',
        label: 'Geometric Center',
        x: vb.minX + vb.width / 2,
        y: vb.minY + vb.height / 2,
      },
      {
        id: 'origin',
        label: 'Top-Left Origin',
        x: vb.minX,
        y: vb.minY,
      },
    ],
    parameters: [],
    metadata: {
      version: '1.0.0',
      styleProfile: 'imported-normalized',
      tags: ['imported', 'svg-core'],
    },
  };
}
