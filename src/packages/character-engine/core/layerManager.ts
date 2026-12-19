import { auditAndNormalizeSvg } from '../../../lib/vector-core/svgNormalizer';
import { NATIVE_FIGURE_VIEWBOX } from './camera';
import {
  LAYER_PLANES,
  type CategoryId,
  type ComposedFigureOutput,
  type LayerPlaneId,
  type SolvedAnatomyRig,
} from '../types';
import type { LayerCollector } from './types';

/**
 * Module 5: Unified 2.5D Multi-Plane Layer Manager & SVG Renderer Pipeline.
 *
 * Shared across ALL Base Character Models (Editorial Fashion, Hand-Inked Comic,
 * Ligne Claire Paper-Doll, Modern Flat Vector) so every model uses identical Z-plane
 * sorting, head-pivot transforms, interactive layer hit-testing, contour highlights,
 * and normalized SVG export output.
 */
export function wrapInteractiveSlice(
  markup: string,
  category: CategoryId | null,
  interactive: boolean,
  headTransformAttr: string,
  headAttached = false
): string {
  if (!markup.trim()) return '';
  const attrs: string[] = [];
  if (headAttached && headTransformAttr) {
    attrs.push(headTransformAttr.trim());
  }
  if (interactive && category) {
    attrs.push(`data-layer-cat="${category}"`, 'style="cursor:pointer"');
  }
  if (attrs.length === 0) return markup;
  return `<g ${attrs.join(' ')}>${markup}</g>`;
}

export function createLayerCollector(
  rig: SolvedAnatomyRig,
  interactive: boolean
): LayerCollector {
  const buckets = new Map<LayerPlaneId, string[]>();
  LAYER_PLANES.forEach((plane) => buckets.set(plane, []));

  return {
    push(
      plane: LayerPlaneId,
      markup: string,
      category: CategoryId | null = null,
      headAttached = false
    ) {
      const wrapped = wrapInteractiveSlice(
        markup,
        category,
        interactive,
        rig.headTransformAttr,
        headAttached
      );
      if (!wrapped) return;
      buckets.get(plane)?.push(wrapped);
    },

    buildPlaneGroups(): string[] {
      return LAYER_PLANES.map((plane) => {
        const items = buckets.get(plane);
        if (!items || items.length === 0) return '';
        return `<g data-plane="${plane}">${items.join('')}</g>`;
      }).filter(Boolean);
    },
  };
}

/**
 * Generates a crisp translucent vermilion contour highlight over any hovered/active layer's
 * rendered SVG chunks. Emitted only in interactive stage mode, never in clean exports.
 */
export function buildContourHighlightOverlay(
  chunks: string[],
  filterId: string,
  radius = 1.9
): string {
  const clean = chunks.filter((c) => c.trim().length > 0);
  if (clean.length === 0) return '';

  return `
    <g data-overlay="layer-highlight" pointer-events="none">
      <defs>
        <filter id="${filterId}" x="-12%" y="-12%" width="124%" height="124%">
          <feColorMatrix type="matrix" values="
            0 0 0 0 0.89
            0 0 0 0 0.30
            0 0 0 0 0.20
            0 0 0 0.34 0" result="tint"/>
          <feMorphology in="SourceAlpha" operator="dilate" radius="${radius}" result="dilated"/>
          <feComposite in="dilated" in2="SourceAlpha" operator="out" result="edge"/>
          <feFlood flood-color="#D94426" flood-opacity="0.92" result="edgeColor"/>
          <feComposite in="edgeColor" in2="edge" operator="in" result="contour"/>
          <feMerge>
            <feMergeNode in="tint"/>
            <feMergeNode in="contour"/>
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#${filterId})">${clean.join('')}</g>
    </g>
  `;
}

/**
 * Finalizes collected plane groups + optional highlight overlay into a normalized,
 * audited ComposedFigureOutput on the canonical 320x680 canvas.
 */
export function finalizeComposedSvg(
  planeLayers: string[],
  rig: SolvedAnatomyRig,
  highlightOverlay?: string
): ComposedFigureOutput {
  const allLayers = highlightOverlay ? [...planeLayers, highlightOverlay] : planeLayers;
  const innerSvg = allLayers.join('\n');
  const viewBox = NATIVE_FIGURE_VIEWBOX;
  const viewBoxString = `${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxString}" fill="none">${innerSvg}</svg>`;
  const audit = auditAndNormalizeSvg(svg);

  return {
    svg,
    innerSvg,
    viewBox,
    viewBoxString,
    audit,
    rig,
  };
}
