import type { AssembledVectorDocument, ViewBoxSpec } from '../types/vector-core';

export function serializeAssembledDocumentToSvg(
  doc: AssembledVectorDocument,
  options?: {
    overrideViewBox?: ViewBoxSpec;
    includeBackground?: boolean;
    width?: number;
    height?: number;
  }
): string {
  const vb = options?.overrideViewBox ?? doc.viewBox;
  const widthAttr = options?.width ? ` width="${options.width}"` : '';
  const heightAttr = options?.height ? ` height="${options.height}"` : '';
  const bgRect =
    options?.includeBackground !== false && doc.backgroundColor
      ? `<rect x="${vb.minX}" y="${vb.minY}" width="${vb.width}" height="${vb.height}" fill="${doc.backgroundColor}" />`
      : '';

  const layerMarkup = doc.layers
    .map((layer) => {
      const transformAttr = layer.transformMatrixString
        ? ` transform="${layer.transformMatrixString}"`
        : '';
      return `  <g data-component="${layer.componentId}" data-slot="${layer.slot}" data-fragment="${layer.fragmentId}"${transformAttr}>\n    ${layer.svgContent}\n  </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.minX} ${vb.minY} ${vb.width} ${vb.height}"${widthAttr}${heightAttr}>\n  ${bgRect}\n${layerMarkup}\n</svg>`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportSvgStringToPng(
  svgString: string,
  filename: string,
  pixelWidth = 1080,
  pixelHeight = 1350
): Promise<void> {
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG for PNG export.'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    ctx.drawImage(img, 0, 0, pixelWidth, pixelHeight);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1)
    );
    if (!pngBlob) throw new Error('Could not encode PNG.');

    const pngUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(pngUrl);
  } finally {
    URL.revokeObjectURL(url);
  }
}
