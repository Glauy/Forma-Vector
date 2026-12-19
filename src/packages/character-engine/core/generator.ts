/**
 * Deterministic Seed PRNG & Trait Sampling Engine.
 *
 * Inspired by declarative avatar engines' best practices:
 *   BaseModel + Region + Style + Seed  ==>  Reproducible full-body modular character
 * while allowing the user to freely lock or override any of the 19 individual layers afterwards.
 */

export type SeededRng = () => number;

/**
 * FNV-1a 32-bit hash converting any UTF-8 seed string into an unsigned 32-bit integer.
 */
export function hashSeedString(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Mulberry32 fast, high-quality deterministic PRNG returning floats in [0, 1).
 */
export function createSeededRng(seed: string): SeededRng {
  let state = hashSeedString(seed || 'default-character-seed') || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEED_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Generates a crisp, shareable human-readable seed token (e.g. "cn-k7m4x2").
 */
export function generateSeedToken(prefix = 'ch'): string {
  const cleanPrefix = prefix.replace(/[^a-z0-9]/gi, '').slice(0, 4).toLowerCase() || 'ch';
  let body = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * SEED_ALPHABET.length);
    body += SEED_ALPHABET[idx];
  }
  return `${cleanPrefix}-${body}`;
}

export function pickWithRng<T>(items: readonly T[], rng: SeededRng): T {
  const index = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[index];
}

export function pickWeightedWithRng<T>(
  items: readonly T[],
  getWeight: (item: T) => number,
  rng: SeededRng
): T {
  let total = 0;
  const weights = items.map((item) => {
    const w = Math.max(0.05, getWeight(item));
    total += w;
    return w;
  });

  let roll = rng() * total;
  for (let i = 0; i < items.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}
