import { COLOR_SWATCH_LIBRARY } from '../../character-data';
import type { CharacterColorMap, ResolvedPalette, ToneScale } from '../types';

export { COLOR_SWATCH_LIBRARY };

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function normalizeHex(hex: string, fallback = '#2A2B30'): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return fallback;
}

/**
 * 2.5D 明度色阶推导器：从任意基础色推算高光（light / lighter）与阴影（dark / darker），
 * 保障各画风服装褶皱、发丝和鞋履具备一致的体积层次。
 */
export function adjustLuminance(hex: string, amount: number): string {
  const clean = normalizeHex(hex).slice(1);
  const num = Number.parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const mix = (channel: number) =>
    amount >= 0
      ? clampByte(channel + (255 - channel) * amount)
      : clampByte(channel * (1 + amount));

  const nr = mix(r);
  const ng = mix(g);
  const nb = mix(b);

  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1).toUpperCase()}`;
}

export function buildToneScale(hex: string): ToneScale {
  const base = normalizeHex(hex);
  return {
    base,
    light: adjustLuminance(base, 0.2),
    lighter: adjustLuminance(base, 0.38),
    dark: adjustLuminance(base, -0.17),
    darker: adjustLuminance(base, -0.32),
  };
}

function deriveSkinInk(skinHex: string): string {
  return adjustLuminance(skinHex, -0.68);
}

export function resolvePalette(colors: CharacterColorMap): ResolvedPalette {
  return {
    ink: '#232126',
    skinInk: deriveSkinInk(colors.skin),
    strokeWidth: 1.45,
    detailStrokeWidth: 0.95,
    skin: buildToneScale(colors.skin),
    hair: buildToneScale(colors.hair),
    iris: buildToneScale(colors.iris),
    lips: buildToneScale(colors.lips),
    topPrimary: buildToneScale(colors.topPrimary),
    topSecondary: buildToneScale(colors.topSecondary),
    outerPrimary: buildToneScale(colors.outerPrimary),
    outerSecondary: buildToneScale(colors.outerSecondary),
    bottomsPrimary: buildToneScale(colors.bottomsPrimary),
    bottomsSecondary: buildToneScale(colors.bottomsSecondary),
    shoesPrimary: buildToneScale(colors.shoesPrimary),
    shoesSecondary: buildToneScale(colors.shoesSecondary),
    accentPrimary: buildToneScale(colors.accentPrimary),
    accentSecondary: buildToneScale(colors.accentSecondary),
  };
}
