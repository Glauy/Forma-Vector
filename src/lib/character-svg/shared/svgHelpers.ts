import type { Point2D } from '../types';

export function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function fmt(n: number, digits = 1): string {
  return n.toFixed(digits);
}
