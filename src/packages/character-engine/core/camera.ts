import type { ViewBoxSpec } from '../../../types/vector-core';
import type { CameraPresetId } from '../types';

export const NATIVE_FIGURE_VIEWBOX: ViewBoxSpec = {
  minX: 0,
  minY: 0,
  width: 320,
  height: 680,
};

/**
 * Pure Camera Projection Layer inspired by ubik23/charactercreator's zoom.js.
 * Smoothly frames anatomical regions for inspection without mutating the exported
 * full-body SVG coordinate space (0 0 320 680).
 */
export const CAMERA_PRESET_VIEWBOX: Record<CameraPresetId, ViewBoxSpec> = {
  full: { minX: 0, minY: 0, width: 320, height: 680 },
  body: { minX: 16, minY: 36, width: 288, height: 420 },
  head: { minX: 78, minY: 16, width: 164, height: 174 },
  upper: { minX: 28, minY: 124, width: 264, height: 274 },
  lower: { minX: 36, minY: 274, width: 248, height: 326 },
  feet: { minX: 54, minY: 486, width: 212, height: 184 },
};

export const ZOOM_RAIL_ORDER: CameraPresetId[] = ['full', 'body', 'upper', 'head', 'lower', 'feet'];

export function resolveCameraViewBox(preset: CameraPresetId): ViewBoxSpec {
  return CAMERA_PRESET_VIEWBOX[preset] ?? NATIVE_FIGURE_VIEWBOX;
}

export function formatViewBox(vb: ViewBoxSpec): string {
  return `${vb.minX.toFixed(1)} ${vb.minY.toFixed(1)} ${vb.width.toFixed(1)} ${vb.height.toFixed(1)}`;
}
