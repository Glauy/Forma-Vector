import type { CameraFocusRegion } from '../../types/capabilities';
import type { PortraitEngineKind, PortraitFraming } from '../../types/portrait';
import type { ViewBoxSpec } from '../../types/vector-core';

export function parseViewBoxString(raw: string): ViewBoxSpec {
  const parts = raw
    .trim()
    .split(/[\s,]+/)
    .map((n) => Number.parseFloat(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return { minX: 0, minY: 0, width: 200, height: 200 };
  }
  return {
    minX: parts[0],
    minY: parts[1],
    width: parts[2],
    height: parts[3],
  };
}

export function formatViewBoxSpec(vb: ViewBoxSpec): string {
  return `${vb.minX.toFixed(1)} ${vb.minY.toFixed(1)} ${vb.width.toFixed(1)} ${vb.height.toFixed(1)}`;
}

export function isSameViewBox(a: ViewBoxSpec, b: ViewBoxSpec): boolean {
  return (
    Math.abs(a.minX - b.minX) < 0.25 &&
    Math.abs(a.minY - b.minY) < 0.25 &&
    Math.abs(a.width - b.width) < 0.25 &&
    Math.abs(a.height - b.height) < 0.25
  );
}

/**
 * Pure Camera Projection Layer.
 * Computes an interactive preview viewport `ViewBoxSpec` from the underlying SVG's
 * native document viewBox without mutating the character's export framing.
 */
export function resolveCameraFocusViewBox(
  baseViewBox: ViewBoxSpec,
  engine: PortraitEngineKind,
  framing: PortraitFraming,
  region: CameraFocusRegion
): ViewBoxSpec {
  if (region === 'overview') return baseViewBox;

  // Only zoom meaningfully when viewing full-body or three-quarter figures
  const isExtendedFigure = framing === 'full-body' || framing === 'three-quarter';
  if (!isExtendedFigure) return baseViewBox;

  if (engine === 'character-svg') {
    // Full-body character-svg native coordinate space: 0 0 260 440
    const { minX, minY, width, height } = baseViewBox;
    switch (region) {
      case 'face':
        return {
          minX: minX + width * 0.16,
          minY: minY + height * 0.025,
          width: width * 0.68,
          height: width * 0.68 * (height / width) * 0.68,
        };
      case 'upper':
        return {
          minX: minX + width * 0.04,
          minY: minY + height * 0.21,
          width: width * 0.92,
          height: height * 0.52,
        };
      case 'lower':
        return {
          minX: minX + width * 0.11,
          minY: minY + height * 0.54,
          width: width * 0.78,
          height: height * 0.44,
        };
      default:
        return baseViewBox;
    }
  }

  if (engine === 'vector-core') {
    const { minX, minY, width, height } = baseViewBox;
    if (framing === 'full-body') {
      // Native full-body coordinate space: 0 0 360 720
      switch (region) {
        case 'face':
          return {
            minX: minX + width * 0.14,
            minY: minY + height * 0.035,
            width: width * 0.72,
            height: height * 0.36,
          };
        case 'upper':
          return {
            minX: minX + width * 0.05,
            minY: minY + height * 0.24,
            width: width * 0.9,
            height: height * 0.44,
          };
        case 'lower':
          return {
            minX: minX + width * 0.1,
            minY: minY + height * 0.55,
            width: width * 0.8,
            height: height * 0.43,
          };
        default:
          return baseViewBox;
      }
    }

    // Native three-quarter coordinate space: 0 0 360 540
    switch (region) {
      case 'face':
        return {
          minX: minX + width * 0.14,
          minY: minY + height * 0.045,
          width: width * 0.72,
          height: height * 0.48,
        };
      case 'upper':
        return {
          minX: minX + width * 0.05,
          minY: minY + height * 0.31,
          width: width * 0.9,
          height: height * 0.56,
        };
      case 'lower':
        return {
          minX: minX + width * 0.08,
          minY: minY + height * 0.48,
          width: width * 0.84,
          height: height * 0.5,
        };
      default:
        return baseViewBox;
    }
  }

  return baseViewBox;
}
