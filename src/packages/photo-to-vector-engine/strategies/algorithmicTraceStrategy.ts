import { sanitizeVectorSvg } from '../svgSanitizer';
import type {
  TraceRouteOptions,
  VectorConversionInput,
  VectorConversionResult,
  VectorConversionStrategy,
} from '../types';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface Point {
  x: number;
  y: number;
}

const DEFAULT_TRACE_OPTIONS: TraceRouteOptions = {
  colorCount: 8,
  smoothness: 1.4,
  includeOutline: false,
  resolution: 148,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rgbToHex(c: RgbColor): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`.toUpperCase();
}

function weightedColorDistSq(a: RgbColor, b: RgbColor): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
}

/** 确定性伪随机生成器，确保同图同参数下多次描摹输出完全可复现 */
function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法解码上传的图片，请确认图片文件完整。'));
    img.src = dataUrl;
  });
}

/** 轻量保边预平滑：抑制 JPEG 压缩杂色，减少无效碎路径 */
function smoothPixelsEdgePreserving(
  src: Uint8ClampedArray,
  w: number,
  h: number
): Uint8ClampedArray {
  const dst = new Uint8ClampedArray(src.length);
  const thresholdSq = 42 * 42 * 9;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const cr = src[idx];
      const cg = src[idx + 1];
      const cb = src[idx + 2];

      let sumR = cr * 2;
      let sumG = cg * 2;
      let sumB = cb * 2;
      let weight = 2;

      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const nIdx = (ny * w + nx) * 4;
          const dr = src[nIdx] - cr;
          const dg = src[nIdx + 1] - cg;
          const db = src[nIdx + 2] - cb;
          const distSq = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
          if (distSq <= thresholdSq) {
            sumR += src[nIdx];
            sumG += src[nIdx + 1];
            sumB += src[nIdx + 2];
            weight += 1;
          }
        }
      }

      dst[idx] = Math.round(sumR / weight);
      dst[idx + 1] = Math.round(sumG / weight);
      dst[idx + 2] = Math.round(sumB / weight);
      dst[idx + 3] = 255;
    }
  }
  return dst;
}

/** K-Means++ 色彩聚类量化（感知加权 RGB） */
function quantizeKMeansPlusPlus(
  rgba: Uint8ClampedArray,
  pixelCount: number,
  k: number
): { palette: RgbColor[]; labels: Uint8Array } {
  const rand = createMulberry32(0x51a7c3);
  const sampleStride = Math.max(1, Math.floor(pixelCount / 4000));
  const samples: RgbColor[] = [];
  for (let i = 0; i < pixelCount; i += sampleStride) {
    const o = i * 4;
    samples.push({ r: rgba[o], g: rgba[o + 1], b: rgba[o + 2] });
  }

  const effectiveK = Math.max(2, Math.min(k, samples.length));
  const centroids: RgbColor[] = [];
  centroids.push({ ...samples[Math.floor(rand() * samples.length)] });

  const minDists = new Float64Array(samples.length);
  while (centroids.length < effectiveK) {
    let totalDist = 0;
    for (let i = 0; i < samples.length; i++) {
      let best = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = weightedColorDistSq(samples[i], centroids[c]);
        if (d < best) best = d;
      }
      minDists[i] = best;
      totalDist += best;
    }
    if (totalDist <= 1e-6) break;
    let target = rand() * totalDist;
    let chosen = samples.length - 1;
    for (let i = 0; i < samples.length; i++) {
      target -= minDists[i];
      if (target <= 0) {
        chosen = i;
        break;
      }
    }
    centroids.push({ ...samples[chosen] });
  }

  const labels = new Uint8Array(pixelCount);
  const actualK = centroids.length;

  // 迭代收敛（10 轮对 148x148 图像仅需 ~12ms）
  for (let iter = 0; iter < 10; iter++) {
    const sumR = new Float64Array(actualK);
    const sumG = new Float64Array(actualK);
    const sumB = new Float64Array(actualK);
    const counts = new Uint32Array(actualK);

    for (let i = 0; i < pixelCount; i++) {
      const o = i * 4;
      const px = { r: rgba[o], g: rgba[o + 1], b: rgba[o + 2] };
      let bestIdx = 0;
      let bestDist = weightedColorDistSq(px, centroids[0]);
      for (let c = 1; c < actualK; c++) {
        const d = weightedColorDistSq(px, centroids[c]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = c;
        }
      }
      labels[i] = bestIdx;
      sumR[bestIdx] += px.r;
      sumG[bestIdx] += px.g;
      sumB[bestIdx] += px.b;
      counts[bestIdx] += 1;
    }

    let maxShift = 0;
    for (let c = 0; c < actualK; c++) {
      if (counts[c] === 0) continue;
      const nr = sumR[c] / counts[c];
      const ng = sumG[c] / counts[c];
      const nb = sumB[c] / counts[c];
      const shift = Math.abs(nr - centroids[c].r) + Math.abs(ng - centroids[c].g) + Math.abs(nb - centroids[c].b);
      if (shift > maxShift) maxShift = shift;
      centroids[c] = { r: nr, g: ng, b: nb };
    }
    if (maxShift < 1.2) break;
  }

  return { palette: centroids, labels };
}

/** 消除 1px 孤立色噪点 */
function despeckleLabels(labels: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(labels);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const cur = labels[idx];
      const n1 = labels[idx - 1];
      const n2 = labels[idx + 1];
      const n3 = labels[idx - w];
      const n4 = labels[idx + w];
      if (cur !== n1 && cur !== n2 && cur !== n3 && cur !== n4) {
        if (n1 === n2 || n1 === n3 || n1 === n4) out[idx] = n1;
        else if (n2 === n3 || n2 === n4) out[idx] = n2;
        else out[idx] = n3;
      }
    }
  }
  return out;
}

/** 追踪单个连通像素集合的全部外轮廓与内孔闭合环 */
function traceComponentLoops(componentPixels: number[], w: number, h: number): Point[][] {
  const memberSet = new Set<number>(componentPixels);
  const stride = w + 1;
  // 邻接表：起点顶点 key -> 候选终点顶点 key 列表
  const adj = new Map<number, number[]>();

  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const u = y1 * stride + x1;
    const v = y2 * stride + x2;
    const list = adj.get(u);
    if (list) list.push(v);
    else adj.set(u, [v]);
  };

  for (const idx of componentPixels) {
    const x = idx % w;
    const y = (idx - x) / w;
    if (y === 0 || !memberSet.has(idx - w)) addEdge(x, y, x + 1, y);
    if (x === w - 1 || !memberSet.has(idx + 1)) addEdge(x + 1, y, x + 1, y + 1);
    if (y === h - 1 || !memberSet.has(idx + w)) addEdge(x + 1, y + 1, x, y + 1);
    if (x === 0 || !memberSet.has(idx - 1)) addEdge(x, y + 1, x, y);
  }

  const loops: Point[][] = [];
  for (const [startVertex, outgoing] of adj) {
    while (outgoing.length > 0) {
      const rawVertices: number[] = [startVertex];
      let prev = startVertex;
      let curr = outgoing.pop()!;

      let guard = 0;
      const maxSteps = componentPixels.length * 4 + 16;
      while (curr !== startVertex && guard < maxSteps) {
        guard += 1;
        rawVertices.push(curr);
        const candidates = adj.get(curr);
        if (!candidates || candidates.length === 0) break;

        let nextIdx = candidates.length - 1;
        if (candidates.length > 1) {
          // 鞍点优先右转，保证多环拓扑不自交
          const px = prev % stride;
          const py = (prev - px) / stride;
          const cx = curr % stride;
          const cy = (curr - cx) / stride;
          const dirX = cx - px;
          const dirY = cy - py;
          // 屏幕坐标系右转向量 (-dirY, dirX)
          const rightX = -dirY;
          const rightY = dirX;
          for (let i = 0; i < candidates.length; i++) {
            const nx = candidates[i] % stride;
            const ny = (candidates[i] - nx) / stride;
            if (nx - cx === rightX && ny - cy === rightY) {
              nextIdx = i;
              break;
            }
          }
        }

        const next = candidates[nextIdx];
        candidates.splice(nextIdx, 1);
        prev = curr;
        curr = next;
      }

      if (rawVertices.length >= 4) {
        const pts: Point[] = rawVertices.map((v) => {
          const vx = v % stride;
          const vy = (v - vx) / stride;
          return { x: vx, y: vy };
        });
        loops.push(removeCollinearClosed(pts));
      }
    }
  }

  return loops;
}

function removeCollinearClosed(pts: Point[]): Point[] {
  const n = pts.length;
  if (n <= 3) return pts;
  const result: Point[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const cross = (curr.x - prev.x) * (next.y - curr.y) - (curr.y - prev.y) * (next.x - curr.x);
    if (Math.abs(cross) > 1e-4) {
      result.push(curr);
    }
  }
  return result.length >= 3 ? result : pts;
}

function pointLineDistSq(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-8) {
    const ex = p.x - a.x;
    const ey = p.y - a.y;
    return ex * ex + ey * ey;
  }
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq, 0, 1);
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  const ex = p.x - projX;
  const ey = p.y - projY;
  return ex * ex + ey * ey;
}

function rdpOpen(pts: Point[], epsSq: number): Point[] {
  if (pts.length <= 2) return pts;
  let maxDistSq = 0;
  let index = 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const dSq = pointLineDistSq(pts[i], first, last);
    if (dSq > maxDistSq) {
      maxDistSq = dSq;
      index = i;
    }
  }
  if (maxDistSq > epsSq) {
    const left = rdpOpen(pts.slice(0, index + 1), epsSq);
    const right = rdpOpen(pts.slice(index), epsSq);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

function simplifyClosedPolygon(pts: Point[], epsilon: number): Point[] {
  if (pts.length <= 4) return pts;
  // 找到最远点对切分闭合环，避免闭合首尾处出现尖角伪影
  let farIdx = Math.floor(pts.length / 2);
  let maxDist = -1;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[0].x;
    const dy = pts[i].y - pts[0].y;
    const d = dx * dx + dy * dy;
    if (d > maxDist) {
      maxDist = d;
      farIdx = i;
    }
  }
  const epsSq = epsilon * epsilon;
  const half1 = rdpOpen(pts.slice(0, farIdx + 1), epsSq);
  const half2 = rdpOpen([...pts.slice(farIdx), pts[0]], epsSq);
  const merged = [...half1.slice(0, -1), ...half2.slice(0, -1)];
  return merged.length >= 3 ? merged : pts;
}

/** 将简化后的闭合多边形拟合为 C1 连续的二次贝塞尔平滑路径 */
function polygonToSmoothBezierSubpath(pts: Point[], scaleX: number, scaleY: number): string {
  const n = pts.length;
  if (n < 3) return '';

  const f = (v: number) => Number(v.toFixed(1));
  const sx = (p: Point) => f(p.x * scaleX);
  const sy = (p: Point) => f(p.y * scaleY);

  const last = pts[n - 1];
  const first = pts[0];
  const startMx = f(((last.x + first.x) * 0.5) * scaleX);
  const startMy = f(((last.y + first.y) * 0.5) * scaleY);

  const parts: string[] = [`M${startMx} ${startMy}`];
  for (let i = 0; i < n; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const mx = f(((curr.x + next.x) * 0.5) * scaleX);
    const my = f(((curr.y + next.y) * 0.5) * scaleY);
    parts.push(`Q${sx(curr)} ${sy(curr)} ${mx} ${my}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

export const algorithmicTraceStrategy: VectorConversionStrategy<'trace'> = {
  id: 'trace',
  meta: {
    id: 'trace',
    code: 'ROUTE A',
    title: { zh: '算法精准描摹', en: 'Algorithmic Bitmap Trace' },
    shortTitle: { zh: '算法描摹', en: 'Algo Trace' },
    principle: {
      zh: '纯前端 Canvas 管线：保边降噪 → K-Means++ 色彩量化 → 连通域边界追踪 → RDP 抽稀与二次贝塞尔拟合。',
      en: 'Client Canvas pipeline: edge-preserving denoise -> K-Means++ palette -> contour tracing -> RDP & Bezier smoothing.',
    },
    bestFor: {
      zh: '高还原度保留原图构图与色块位置，适合平面插画、Logo、摄影海报的毫秒级离线矢量化。',
      en: 'High spatial fidelity for flat graphics, logos, and fast local vectorization with zero latency.',
    },
    executionMode: 'local-canvas',
    strengths: {
      fidelity: { zh: '极高（像素级构图还原）', en: 'Very High' },
      editability: { zh: '中（按色块连通域分层）', en: 'Medium' },
      speed: { zh: '毫秒级（纯本地计算）', en: 'Instant (Local)' },
    },
  },
  defaultOptions: DEFAULT_TRACE_OPTIONS,

  async convert(
    input: VectorConversionInput,
    options: TraceRouteOptions
  ): Promise<VectorConversionResult> {
    const startedAt = performance.now();

    const colorCount = clamp(Math.round(options.colorCount || DEFAULT_TRACE_OPTIONS.colorCount), 4, 16);
    const smoothness = clamp(options.smoothness || DEFAULT_TRACE_OPTIONS.smoothness, 0.5, 3.0);
    const maxDim = clamp(Math.round(options.resolution || DEFAULT_TRACE_OPTIONS.resolution), 96, 192);

    const img = await loadImageElement(input.imageDataUrl);
    const srcW = img.naturalWidth || input.width || 400;
    const srcH = img.naturalHeight || input.height || 400;

    const scale = maxDim / Math.max(srcW, srcH);
    const sampleW = Math.max(24, Math.round(srcW * scale));
    const sampleH = Math.max(24, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('当前浏览器不支持 Canvas 2D 像素读取。');
    }

    ctx.fillStyle = '#F7F4EC';
    ctx.fillRect(0, 0, sampleW, sampleH);
    ctx.drawImage(img, 0, 0, sampleW, sampleH);

    const rawPixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
    const smoothed = smoothPixelsEdgePreserving(rawPixels, sampleW, sampleH);
    const pixelCount = sampleW * sampleH;

    const { palette, labels: rawLabels } = quantizeKMeansPlusPlus(smoothed, pixelCount, colorCount);
    const labels = despeckleLabels(rawLabels, sampleW, sampleH);

    // 统计各色块总像素数，面积最大者作为整幅底层画布色（避免缝隙白线）
    const colorCounts = new Uint32Array(palette.length);
    for (let i = 0; i < pixelCount; i++) {
      colorCounts[labels[i]] += 1;
    }
    let bgColorIdx = 0;
    for (let c = 1; c < palette.length; c++) {
      if (colorCounts[c] > colorCounts[bgColorIdx]) bgColorIdx = c;
    }

    // 提取所有非背景色连通域（4-邻域 BFS）
    const visited = new Uint8Array(pixelCount);
    const minComponentPixels = Math.max(3, Math.round(2 + smoothness * 2.5));
    const components: Array<{ colorIdx: number; pixels: number[] }> = [];
    const queue = new Int32Array(pixelCount);

    for (let i = 0; i < pixelCount; i++) {
      const colorIdx = labels[i];
      if (visited[i] || colorIdx === bgColorIdx) continue;

      let head = 0;
      let tail = 0;
      queue[tail++] = i;
      visited[i] = 1;
      const compPixels: number[] = [];

      while (head < tail) {
        const curr = queue[head++];
        compPixels.push(curr);
        const cx = curr % sampleW;
        const cy = (curr - cx) / sampleW;

        if (cx > 0) {
          const left = curr - 1;
          if (!visited[left] && labels[left] === colorIdx) {
            visited[left] = 1;
            queue[tail++] = left;
          }
        }
        if (cx < sampleW - 1) {
          const right = curr + 1;
          if (!visited[right] && labels[right] === colorIdx) {
            visited[right] = 1;
            queue[tail++] = right;
          }
        }
        if (cy > 0) {
          const top = curr - sampleW;
          if (!visited[top] && labels[top] === colorIdx) {
            visited[top] = 1;
            queue[tail++] = top;
          }
        }
        if (cy < sampleH - 1) {
          const bottom = curr + sampleW;
          if (!visited[bottom] && labels[bottom] === colorIdx) {
            visited[bottom] = 1;
            queue[tail++] = bottom;
          }
        }
      }

      if (compPixels.length >= minComponentPixels) {
        components.push({ colorIdx, pixels: compPixels });
      }
    }

    // 画家算法排序：大块色域在下，精细局部高光/五官在上
    components.sort((a, b) => b.pixels.length - a.pixels.length);

    const vbW = 400;
    const vbH = Math.max(180, Math.min(640, Math.round((sampleH / sampleW) * vbW)));
    const scaleX = vbW / sampleW;
    const scaleY = vbH / sampleH;
    const rdpEpsilon = 0.25 + smoothness * 0.42;

    const hexPalette = palette.map(rgbToHex);
    const bgHex = hexPalette[bgColorIdx];
    const pathNodes: string[] = [];

    for (const comp of components) {
      const loops = traceComponentLoops(comp.pixels, sampleW, sampleH);
      const subpaths: string[] = [];
      for (const loop of loops) {
        const simplified = simplifyClosedPolygon(loop, rdpEpsilon);
        if (simplified.length >= 3) {
          const d = polygonToSmoothBezierSubpath(simplified, scaleX, scaleY);
          if (d) subpaths.push(d);
        }
      }
      if (subpaths.length === 0) continue;

      const fillHex = hexPalette[comp.colorIdx];
      const strokeAttrs = options.includeOutline
        ? ' stroke="#1E1B18" stroke-width="0.9" stroke-linejoin="round"'
        : ` stroke="${fillHex}" stroke-width="0.35" stroke-linejoin="round"`;
      pathNodes.push(
        `<path d="${subpaths.join(' ')}" fill="${fillHex}" fill-rule="evenodd"${strokeAttrs} />`
      );
    }

    const viewBox = `0 0 ${vbW} ${vbH}`;
    const rawSvg = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">`,
      `<g id="trace-backdrop"><rect x="0" y="0" width="${vbW}" height="${vbH}" fill="${bgHex}" /></g>`,
      `<g id="trace-regions">${pathNodes.join('')}</g>`,
      `</svg>`,
    ].join('');

    const sanitized = sanitizeVectorSvg(rawSvg, viewBox);
    if (!sanitized) {
      throw new Error('描摹管线未能生成有效矢量路径。');
    }

    const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      routeId: 'trace',
      svg: sanitized.svg,
      viewBox: sanitized.viewBox,
      palette: sanitized.palette,
      summary: `${colorCount} 色 K-Means++ 量化 · 平滑系数 ${smoothness.toFixed(1)} · ${sanitized.pathCount} 条贝塞尔路径`,
      metrics: {
        durationMs,
        pathCount: sanitized.pathCount,
        elementCount: sanitized.elementCount,
        colorCount: sanitized.palette.length,
        byteSize: sanitized.byteSize,
      },
    };
  },
};
