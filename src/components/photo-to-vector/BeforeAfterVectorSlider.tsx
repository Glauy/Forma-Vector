import React, { useMemo, useRef, useState } from 'react';
import { scopeVectorSvgIds } from '../../packages/photo-to-vector-engine';

interface BeforeAfterVectorSliderProps {
  originalDataUrl: string;
  vectorSvg: string;
  scopeKey: string;
  originalLabel: string;
  vectorLabel: string;
}

export const BeforeAfterVectorSlider: React.FC<BeforeAfterVectorSliderProps> = ({
  originalDataUrl,
  vectorSvg,
  scopeKey,
  originalLabel,
  vectorLabel,
}) => {
  const [splitPercent, setSplitPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const scopedSvg = useMemo(
    () => scopeVectorSvgIds(vectorSvg, `cmp-${scopeKey}`),
    [vectorSvg, scopeKey]
  );

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(4, Math.min(96, Math.round(ratio))));
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative flex-1 min-h-[320px] max-h-[540px] w-full overflow-hidden rounded-xl border border-[var(--paper-rule-strong)] bg-[#EFECE4] select-none cursor-ew-resize"
      >
        {/* 底层：矢量输出 */}
        <div
          className="absolute inset-0 flex items-center justify-center p-5 [&>svg]:h-full [&>svg]:w-full [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:object-contain"
          dangerouslySetInnerHTML={{ __html: scopedSvg }}
        />

        {/* 上层裁切：原始位图 */}
        <div
          className="absolute inset-0 flex items-center justify-center p-5 bg-[#EFECE4]"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <img
            src={originalDataUrl}
            alt={originalLabel}
            draggable={false}
            className="h-full w-full object-contain pointer-events-none"
          />
        </div>

        {/* 中央分割线与拖动手柄 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[var(--ink-primary)]/85"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-primary)] bg-[var(--paper-surface)] text-[10px] font-semibold text-[var(--ink-primary)] shadow-sm">
            ↔
          </div>
        </div>

        {/* 左右角落精简标识 */}
        <div className="pointer-events-none absolute left-3 top-3 rounded bg-[var(--ink-primary)]/80 px-2 py-0.5 text-[11px] font-medium text-white">
          {originalLabel}
        </div>
        <div className="pointer-events-none absolute right-3 top-3 rounded bg-[var(--accent-vermilion)]/90 px-2 py-0.5 text-[11px] font-medium text-white">
          {vectorLabel}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 text-xs text-[var(--ink-muted)]">
        <span className="whitespace-nowrap">{originalLabel}</span>
        <input
          type="range"
          min={4}
          max={96}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="原图与矢量图分割比例"
          className="h-1.5 flex-1 accent-[var(--accent-vermilion)] cursor-pointer"
        />
        <span className="whitespace-nowrap font-mono tabular-nums">{splitPercent}%</span>
        <span className="whitespace-nowrap">{vectorLabel}</span>
      </div>
    </div>
  );
};
