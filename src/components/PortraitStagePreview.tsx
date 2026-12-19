import React, { useId, useMemo } from 'react';
import {
  formatViewBoxSpec,
  parseViewBoxString,
  resolveCameraFocusViewBox,
} from '../features/portrait/cameraFocus';
import type { PortraitRenderResult } from '../features/portrait/engines/types';
import { useAnimatedViewBox } from '../hooks/useAnimatedViewBox';
import { scopeSvgIds } from '../lib/vector-core/svgIdScope';
import type { CameraFocusRegion } from '../types/capabilities';
import type { PortraitFraming } from '../types/portrait';
import type { ViewBoxSpec } from '../types/vector-core';
import { VectorDocumentRenderer } from './VectorDocumentRenderer';

interface PortraitStagePreviewProps {
  renderResult: PortraitRenderResult;
  overrideViewBox?: ViewBoxSpec;
  cameraFocus?: CameraFocusRegion;
  framing?: PortraitFraming;
  animateCamera?: boolean;
  showAnchors?: boolean;
  showGrid?: boolean;
  showCheckerboard?: boolean;
  highlightedSlot?: string | null;
  className?: string;
}

/**
 * Unified 3-Engine Stage Preview with Declarative Camera Focus Projection.
 * Renders native VectorCore documents, Studio Ink character-svg figures, or isolated DiceBear styles.
 * Smoothly animates preview viewBox zoom (overview / face / upper / lower) without mutating export framing.
 */
export const PortraitStagePreview: React.FC<PortraitStagePreviewProps> = ({
  renderResult,
  overrideViewBox,
  cameraFocus = 'overview',
  framing = 'bust',
  animateCamera = false,
  showAnchors = false,
  showGrid = false,
  showCheckerboard = false,
  highlightedSlot = null,
  className = '',
}) => {
  const reactInstanceId = useId();

  const baseViewBox = useMemo<ViewBoxSpec>(() => {
    if (overrideViewBox) return overrideViewBox;
    if (renderResult.engine === 'vector-core') {
      return renderResult.document.viewBox;
    }
    return parseViewBoxString(renderResult.output.viewBox);
  }, [overrideViewBox, renderResult]);

  const targetViewBox = useMemo<ViewBoxSpec>(() => {
    if (overrideViewBox) return overrideViewBox;
    return resolveCameraFocusViewBox(baseViewBox, renderResult.engine, framing, cameraFocus);
  }, [overrideViewBox, baseViewBox, renderResult.engine, framing, cameraFocus]);

  const snapKey =
    renderResult.engine === 'vector-core'
      ? `vc:${framing}:${baseViewBox.width}x${baseViewBox.height}`
      : `${renderResult.engine}:${renderResult.styleId}:${framing}:${baseViewBox.width}x${baseViewBox.height}`;

  const animatedViewBox = useAnimatedViewBox(targetViewBox, snapKey, animateCamera);

  const scopedInnerSvg = useMemo(() => {
    if (renderResult.engine === 'vector-core') return '';
    const base = showCheckerboard
      ? renderResult.output.innerSvg.replace(/<rect[^>]*x="-200"[^>]*\/>/, '')
      : renderResult.output.innerSvg;
    return scopeSvgIds(base, `inst_${reactInstanceId}`);
  }, [renderResult, showCheckerboard, reactInstanceId]);

  if (renderResult.engine === 'vector-core') {
    return (
      <VectorDocumentRenderer
        document={renderResult.document}
        overrideViewBox={animatedViewBox}
        showAnchors={showAnchors}
        showGrid={showGrid}
        showCheckerboard={showCheckerboard}
        highlightedSlot={highlightedSlot}
        className={className}
      />
    );
  }

  const { backgroundColor } = renderResult;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${
        showCheckerboard ? 'studio-checkerboard' : ''
      } ${className}`}
      style={showCheckerboard ? undefined : { backgroundColor }}
    >
      <svg
        viewBox={formatViewBoxSpec(animatedViewBox)}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full block"
        role="img"
        aria-label={`Portrait (${renderResult.styleId})`}
        dangerouslySetInnerHTML={{ __html: scopedInnerSvg }}
      />
    </div>
  );
};
