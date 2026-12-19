import type { AnchorPoint, ParameterValues, ParameterSpec } from '../../types/vector-core';

export const num = (p: ParameterValues, key: string, fallback: number): number => {
  const v = p[key];
  return typeof v === 'number' ? v : fallback;
};

export const str = (p: ParameterValues, key: string, fallback: string): string => {
  const v = p[key];
  return typeof v === 'string' ? v : fallback;
};

export const COMMON_VIEWBOX = { minX: 0, minY: 0, width: 400, height: 700 };

export const HEAD_ANCHORS: AnchorPoint[] = [
  { id: 'neck-socket', label: 'Neck Socket', x: 0, y: 56 },
  { id: 'head-center', label: 'Head Center', x: 0, y: 0, inheritRotation: true, inheritScale: true },
  { id: 'crown', label: 'Crown', x: 0, y: -74, inheritRotation: true, inheritScale: true },
  { id: 'eye-bridge', label: 'Eye Bridge', x: 0, y: -6, inheritRotation: true, inheritScale: true },
  { id: 'nose-anchor', label: 'Nose Bridge', x: 0, y: 2, inheritRotation: true, inheritScale: true },
  { id: 'mouth-anchor', label: 'Mouth Anchor', x: 0, y: 34, inheritRotation: true, inheritScale: true },
  { id: 'ear-left', label: 'Left Ear', x: -51, y: 4, inheritRotation: true, inheritScale: true },
  { id: 'ear-right', label: 'Right Ear', x: 51, y: 4, inheritRotation: true, inheritScale: true },
];

export const POSE_SHARED_PARAMETERS: ParameterSpec[] = [
  { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
  { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
  { key: 'skinBase', label: 'Skin Base', type: 'color', defaultValue: '#F3D1B8' },
  { key: 'skinShadow', label: 'Skin Shadow', type: 'color', defaultValue: '#DFAC8E' },
  { key: 'garmentPrimary', label: 'Sleeve Tone', type: 'color', defaultValue: '#294B8E' },
  { key: 'garmentSecondary', label: 'Trouser Tone', type: 'color', defaultValue: '#E9E2D4' },
  { key: 'shadeContrast', label: 'Shade Opacity', type: 'number', defaultValue: 0.85, min: 0, max: 1, step: 0.05 },
];

export const HEAD_SHARED_PARAMETERS: ParameterSpec[] = [
  { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
  { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
  { key: 'skinBase', label: 'Skin Base', type: 'color', defaultValue: '#F3D1B8' },
  { key: 'skinShadow', label: 'Skin Shadow', type: 'color', defaultValue: '#DFAC8E' },
  { key: 'shadeContrast', label: 'Shade Opacity', type: 'number', defaultValue: 0.85, min: 0, max: 1, step: 0.05 },
];

export function renderNeckBase(p: ParameterValues): string {
  const w = num(p, 'inkWeight', 2.4);
  const ink = str(p, 'inkColor', '#191920');
  const skin = str(p, 'skinBase', '#F3D1B8');
  const shadow = str(p, 'skinShadow', '#DFAC8E');
  const op = num(p, 'shadeContrast', 0.85);
  return `
    <path d="M179 218 L179 266 C179 278 221 278 221 266 L221 218 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
    <path d="M180 226 C188 242 206 244 220 232 L220 218 L180 218 Z" fill="${shadow}" opacity="${op}" />
    <path d="M186 276 Q200 284 214 276" fill="none" stroke="${ink}" stroke-width="${(w * 0.55).toFixed(2)}" stroke-linecap="round" />
  `;
}

export function renderStandingTrousers(
  p: ParameterValues,
  stance: 'poised' | 'stride' | 'wide' = 'poised'
): string {
  const w = num(p, 'inkWeight', 2.4);
  const ink = str(p, 'inkColor', '#191920');
  const pants = str(p, 'garmentSecondary', '#E9E2D4');
  const fw = (w * 0.65).toFixed(2);

  if (stance === 'stride') {
    return `
      <path d="M144 438 L256 438 L266 646 L220 648 L200 508 L180 648 L134 646 Z" fill="${pants}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
      <path d="M164 494 L158 638 M236 494 L242 638" fill="none" stroke="${ink}" stroke-width="${fw}" opacity="0.28" stroke-linecap="round" />
    `;
  }

  if (stance === 'wide') {
    return `
      <path d="M142 438 L258 438 L268 648 L216 648 L200 512 L184 648 L132 648 Z" fill="${pants}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
      <path d="M158 468 L150 642 M242 468 L250 642" fill="none" stroke="${ink}" stroke-width="${fw}" opacity="0.24" stroke-linecap="round" />
    `;
  }

  return `
    <path d="M146 438 L254 438 L250 648 L212 648 L200 508 L188 648 L150 648 Z" fill="${pants}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
    <path d="M168 488 L168 640 M232 488 L232 640" fill="none" stroke="${ink}" stroke-width="${fw}" opacity="0.28" stroke-linecap="round" />
  `;
}
