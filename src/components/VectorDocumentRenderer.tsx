import React, { useId } from 'react';
import type { AssembledVectorDocument, ViewBoxSpec } from '../types/vector-core';

interface VectorDocumentRendererProps {
  document: AssembledVectorDocument;
  overrideViewBox?: ViewBoxSpec;
  showAnchors?: boolean;
  showGrid?: boolean;
  showCheckerboard?: boolean;
  className?: string;
  highlightedSlot?: string | null;
}

/**
 * Pure, domain-agnostic renderer for any AssembledVectorDocument.
 * Works identically for Portrait DNA assemblies and non-portrait assets.
 */
export const VectorDocumentRenderer: React.FC<VectorDocumentRendererProps> = ({
  document,
  overrideViewBox,
  showAnchors = false,
  showGrid = false,
  showCheckerboard = false,
  className = 'w-full h-full',
  highlightedSlot = null,
}) => {
  const checkerId = `studio-checker-${useId().replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const vb = overrideViewBox ?? document.viewBox;
  const viewBoxStr = `${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBoxStr}
      className={className}
      role="img"
      aria-label={document.title}
    >
      {showCheckerboard ? (
        <>
          <defs>
            <pattern id={checkerId} width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill="#F8F7F4" />
              <rect width="12" height="12" fill="#EAE7E0" />
              <rect x="12" y="12" width="12" height="12" fill="#EAE7E0" />
            </pattern>
          </defs>
          <rect
            x={vb.minX}
            y={vb.minY}
            width={vb.width}
            height={vb.height}
            fill={`url(#${checkerId})`}
          />
        </>
      ) : (
        document.backgroundColor && (
          <rect
            x={vb.minX}
            y={vb.minY}
            width={vb.width}
            height={vb.height}
            fill={document.backgroundColor}
          />
        )
      )}

      {showGrid && (
        <g opacity={0.14} pointerEvents="none">
          <line
            x1={vb.minX + vb.width / 2}
            y1={vb.minY}
            x2={vb.minX + vb.width / 2}
            y2={vb.minY + vb.height}
            stroke="#23468C"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1={vb.minX}
            y1={vb.minY + vb.height / 2}
            x2={vb.minX + vb.width}
            y2={vb.minY + vb.height / 2}
            stroke="#23468C"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <rect
            x={vb.minX + 12}
            y={vb.minY + 12}
            width={vb.width - 24}
            height={vb.height - 24}
            fill="none"
            stroke="#23468C"
            strokeWidth="0.75"
          />
        </g>
      )}

      {document.layers.map((layer) => {
        const dimmed = highlightedSlot && highlightedSlot !== layer.slot;
        return (
          <g
            key={layer.key}
            transform={layer.transformMatrixString || undefined}
            opacity={dimmed ? 0.18 : 1}
            dangerouslySetInnerHTML={{ __html: layer.svgContent }}
          />
        );
      })}

      {showAnchors && (
        <g pointerEvents="none">
          {document.anchors.map((anchor) => (
            <g
              key={`${anchor.instanceId}-${anchor.anchorId}`}
              transform={`translate(${anchor.worldX.toFixed(1)} ${anchor.worldY.toFixed(1)})`}
            >
              <circle r="4.2" fill="#FFFFFF" stroke="#D94426" strokeWidth="1.6" />
              <circle r="1.4" fill="#D94426" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};
