import { useEffect, useRef, useState } from 'react';
import { isSameViewBox } from '../features/portrait/cameraFocus';
import type { ViewBoxSpec } from '../types/vector-core';

const DURATION_MS = 280;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothly interpolates SVG `ViewBoxSpec` transitions for interactive camera zoom
 * (overview <-> face <-> upper <-> lower) without mutating the underlying document.
 * Snaps immediately when `snapKey` changes (e.g. switching style or document framing)
 * or when `enabled` is false.
 */
export function useAnimatedViewBox(
  target: ViewBoxSpec,
  snapKey: string,
  enabled: boolean
): ViewBoxSpec {
  const [current, setCurrent] = useState<ViewBoxSpec>(target);
  const currentRef = useRef<ViewBoxSpec>(target);
  const prevSnapKeyRef = useRef<string>(snapKey);

  useEffect(() => {
    const snapChanged = prevSnapKeyRef.current !== snapKey;
    prevSnapKeyRef.current = snapKey;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || snapChanged || prefersReducedMotion || isSameViewBox(currentRef.current, target)) {
      currentRef.current = target;
      setCurrent(target);
      return;
    }

    const from = currentRef.current;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const rawProgress = Math.min(1, (now - startTime) / DURATION_MS);
      const t = easeOutCubic(rawProgress);
      const next: ViewBoxSpec = {
        minX: from.minX + (target.minX - from.minX) * t,
        minY: from.minY + (target.minY - from.minY) * t,
        width: from.width + (target.width - from.width) * t,
        height: from.height + (target.height - from.height) * t,
      };
      currentRef.current = next;
      setCurrent(next);
      if (rawProgress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target.minX, target.minY, target.width, target.height, snapKey, enabled]);

  return current;
}
