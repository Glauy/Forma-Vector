import { fmt } from '../shared/svgHelpers';
import type { AccessoryStyleId, CharacterPalette, PoseRig } from '../types';

export type BodyPropId = Extract<
  AccessoryStyleId,
  | 'leatherTote'
  | 'bambooTote'
  | 'coffeeCup'
  | 'teaCup'
  | 'camera'
  | 'jadePendant'
  | 'foldingFan'
  | 'scrollProp'
>;

export type BodyAccessoryRenderer = (rig: PoseRig, palette: CharacterPalette) => string;

export const NECK_PENDANT_IDS = new Set<AccessoryStyleId>(['camera', 'jadePendant']);

export const BODY_ACCESSORY_RENDERERS: Record<BodyPropId, BodyAccessoryRenderer> = {
  leatherTote: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 10 C-5.5 -2.5, 6.5 -2.5, 6.5 10" fill="none" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>
        <rect x="-12" y="10" width="25" height="29" rx="4" fill="${fill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
        <line x1="-11" y1="17" x2="12" y2="17" stroke="${palette.ink}" stroke-opacity="0.35" stroke-width="${palette.detailStrokeWidth * 0.8}"/>
      </g>
    `;
  },

  bambooTote: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : '#f5f1e8';
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)})">
        <path d="M-5.5 10 C-5.5 -2.5, 7.5 -2.5, 7.5 10" fill="none" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>
        <rect x="-11" y="10" width="25" height="26" rx="4" fill="${fill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
        <line x1="-7" y1="22" x2="10" y2="22" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth * 0.7}"/>
      </g>
    `;
  },

  coffeeCup: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">
        <path d="M-6 -6 L6 -6 L4.5 10 L-4.5 10 Z" fill="#ffffff" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>
        <line x1="-7" y1="-6" x2="7" y2="-6" stroke="${fill}" stroke-width="${palette.strokeWidth}" stroke-linecap="round"/>
      </g>
    `;
  },

  teaCup: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle)})">
        <path d="M-7 -3 Q0 8 7 -3 Z" fill="${fill}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>
        <line x1="-8" y1="6" x2="8" y2="6" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linecap="round"/>
      </g>
    `;
  },

  camera: (rig, palette) => {
    const dx = fmt(rig.neckBase.x - 100);
    const dy = fmt(rig.neckBase.y - 140);
    const lean = fmt(rig.spineLean);
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const ns = rig.metrics.neckScale;
    return `
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        <path d="M${fmt(100 - 15 * ns)} 140 L100 184 L${fmt(100 + 15 * ns)} 140" fill="none" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
        <rect x="87" y="180" width="26" height="17" rx="3" fill="${fill}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
        <circle cx="100" cy="188.5" r="5" fill="#ffffff" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}"/>
      </g>
    `;
  },

  jadePendant: (rig, palette) => {
    const dx = fmt(rig.neckBase.x - 100);
    const dy = fmt(rig.neckBase.y - 140);
    const lean = fmt(rig.spineLean);
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const dw = palette.detailStrokeWidth;
    const ns = rig.metrics.neckScale;
    return `
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        <path d="M${fmt(100 - 10 * ns)} 140 L100 162 L${fmt(100 + 10 * ns)} 140" fill="none" stroke="${palette.ink}" stroke-width="${(dw * 0.78).toFixed(2)}"/>
        <circle cx="100" cy="167" r="6.2" fill="${fill}" stroke="${palette.ink}" stroke-width="${(dw * 0.92).toFixed(2)}"/>
        <circle cx="100" cy="167" r="2.1" fill="#ffffff" stroke="${palette.ink}" stroke-width="${(dw * 0.68).toFixed(2)}"/>
      </g>
    `;
  },

  foldingFan: (rig, palette) => {
    const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const fanLeaf = palette.mode === 'lineSketch' ? '#ffffff' : '#fef3c7';
    const dw = palette.detailStrokeWidth;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 24)})">
        <path d="M0 0 L-18 -18 A25 25 0 0 1 18 -18 Z" fill="${fanLeaf}" stroke="${palette.ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="0" y1="0" x2="0" y2="-24" stroke="${palette.ink}" stroke-width="${dw * 0.7}"/>
        <line x1="0" y1="0" x2="-18" y2="-18" stroke="${fill}" stroke-width="${palette.strokeWidth}"/>
        <line x1="0" y1="0" x2="18" y2="-18" stroke="${fill}" stroke-width="${palette.strokeWidth}"/>
      </g>
    `;
  },

  scrollProp: (rig, palette) => {
    // 画轴书卷: Crisp rolled Chinese painting scroll held gracefully in hand
    const paperFill = palette.mode === 'lineSketch' ? '#ffffff' : '#f5f1e8';
    const rollerFill = palette.mode === 'lineSketch' ? '#ffffff' : '#78350f';
    const tieFill = palette.mode === 'lineSketch' ? '#ffffff' : palette.accessory;
    const dw = palette.detailStrokeWidth;
    return `
      <g transform="translate(${fmt(rig.propAnchor.x)}, ${fmt(rig.propAnchor.y)}) rotate(${fmt(rig.propAngle - 16)})">
        <rect x="-4" y="-17" width="8" height="34" rx="2.5" fill="${paperFill}" stroke="${palette.ink}" stroke-width="${dw}"/>
        <rect x="-5" y="-21" width="10" height="4.5" rx="1.8" fill="${rollerFill}" stroke="${palette.ink}" stroke-width="${dw * 0.85}"/>
        <rect x="-5" y="16.5" width="10" height="4.5" rx="1.8" fill="${rollerFill}" stroke="${palette.ink}" stroke-width="${dw * 0.85}"/>
        <rect x="-4.5" y="-2.5" width="9" height="5" rx="1.5" fill="${tieFill}" stroke="${palette.ink}" stroke-width="${dw * 0.8}"/>
        <path d="M2 2.5 L6 9" stroke="${palette.ink}" stroke-width="${dw * 0.8}" stroke-linecap="round"/>
      </g>
    `;
  },
};
