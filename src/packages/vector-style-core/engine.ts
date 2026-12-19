import type {
  AssembledLayerRecord,
  AssetMetadataEntry,
  CompiledStyleResult,
  StylePackage,
  StyleRenderOptions,
  StyleRule,
  TriggeredRuleRecord,
} from './schema';
import { validateStylePackage } from './validator';

/** Deterministic FNV-1a 32-bit hash for seed strings */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG */
function createSeededRng(seedStr: string): () => number {
  let a = hashSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T extends { weight?: number }>(items: T[], rng: () => number): T {
  const totalWeight = items.reduce((sum, item) => sum + Math.max(0.01, item.weight ?? 1), 0);
  let threshold = rng() * totalWeight;
  for (const item of items) {
    threshold -= Math.max(0.01, item.weight ?? 1);
    if (threshold <= 0) return item;
  }
  return items[items.length - 1];
}

function matchesRule(rule: StyleRule, selectedSlots: Record<string, string>): boolean {
  const current = selectedSlots[rule.when.slot] ?? 'none';
  if (rule.when.assetIds && rule.when.assetIds.length > 0) {
    if (!rule.when.assetIds.includes(current)) return false;
  }
  if (rule.when.notAssetId !== undefined) {
    if (current === rule.when.notAssetId) return false;
  }
  return true;
}

/**
 * Strips any unsafe tags/attributes as defense-in-depth and scopes internal
 * `id="..."` / `url(#...)` references so multiple rendered SVGs never collide.
 */
function prepareSvgFragment(
  rawFragment: string,
  colors: Record<string, string>,
  strokeWidth: number,
  idScope: string
): string {
  // 1. Replace color & stroke tokens
  let markup = rawFragment
    .replace(/\{\{\s*strokeWidth\s*\}\}/g, String(strokeWidth))
    .replace(/\{\{\s*color\.([a-zA-Z0-9_-]+)\s*\}\}/g, (_, key: string) => colors[key] ?? '#231F20');

  // 2. Defense-in-depth strip of scripts & event attributes
  markup = markup
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '');

  // 3. Namespace internal SVG IDs (`id="x"` and `url(#x)` / `href="#x"`)
  const discoveredIds = new Set<string>();
  markup.replace(/\bid="([^"]+)"/g, (_, id: string) => {
    discoveredIds.add(id);
    return _;
  });
  for (const localId of discoveredIds) {
    const scoped = `${idScope}-${localId}`;
    const escaped = localId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    markup = markup
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${scoped}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${scoped})`)
      .replace(new RegExp(`href="#${escaped}"`, 'g'), `href="#${scoped}"`);
  }

  return markup;
}

/**
 * Universal DiceBear-Grade Style Package Compiler.
 *
 * Strictly domain-agnostic and style-agnostic: reads any Schema v1.0 StylePackage
 * (portraits, emblems, badges, scenes) and deterministically compiles it into a
 * clean, self-contained SVG string with zero style-specific code in the engine.
 */
export function renderStylePackage(
  pkg: StylePackage,
  options: StyleRenderOptions = {}
): CompiledStyleResult {
  const validation = validateStylePackage(pkg);
  const seed = options.seed ?? `${pkg.manifest.id}-seed-01`;
  const rng = createSeededRng(`${pkg.manifest.id}::${seed}`);

  // 1. Resolve color palette & token overrides
  const palettes = pkg.style.palettes ?? [];
  const chosenPalette =
    (options.paletteId ? palettes.find((p) => p.id === options.paletteId) : undefined) ??
    (palettes.length > 0 ? palettes[Math.floor(rng() * palettes.length)] : undefined);

  const resolvedColors: Record<string, string> = {};
  for (const token of pkg.style.colorTokens) {
    resolvedColors[token.key] = token.defaultHex;
  }
  if (chosenPalette) {
    Object.assign(resolvedColors, chosenPalette.colors);
  }
  if (options.colorOverrides) {
    Object.assign(resolvedColors, options.colorOverrides);
  }

  const strokeWidth = options.strokeWidthOverride ?? pkg.style.strokeWidth;

  // 2. Index metadata entries by slot
  const bySlot = new Map<string, AssetMetadataEntry[]>();
  for (const entry of pkg.metadata) {
    if (!bySlot.has(entry.slot)) bySlot.set(entry.slot, []);
    bySlot.get(entry.slot)!.push(entry);
  }

  // 3. Initial seeded selection (or explicit overrides)
  const resolvedSlots: Record<string, string> = {};
  for (const slot of pkg.style.slots) {
    const override = options.slotOverrides?.[slot.id];
    if (override !== undefined) {
      resolvedSlots[slot.id] = override;
      continue;
    }
    const candidates = bySlot.get(slot.id) ?? [];
    if (candidates.length === 0) {
      resolvedSlots[slot.id] = 'none';
      continue;
    }
    if (slot.allowNone && !slot.required) {
      const pool: Array<{ id: string; weight?: number }> = [
        { id: 'none', weight: 0.7 },
        ...candidates.map((c) => ({ id: c.id, weight: c.weight ?? 1 })),
      ];
      resolvedSlots[slot.id] = pickWeighted(pool, rng).id;
    } else {
      resolvedSlots[slot.id] = pickWeighted(candidates, rng).id;
    }
  }

  // 4. Evaluate declarative rules.json constraints
  const hiddenSlots = new Set<string>();
  const hiddenSlices = new Set<string>();
  const triggeredRules: TriggeredRuleRecord[] = [];

  for (const rule of pkg.rules) {
    if (!matchesRule(rule, resolvedSlots)) continue;

    const actionsSummaryZh: string[] = [];
    const actionsSummaryEn: string[] = [];

    if (rule.then.forceAsset) {
      const { slot, assetId } = rule.then.forceAsset;
      if (resolvedSlots[slot] !== assetId) {
        resolvedSlots[slot] = assetId;
        actionsSummaryZh.push(`强制 ${slot} → ${assetId}`);
        actionsSummaryEn.push(`Force ${slot} → ${assetId}`);
      }
    }

    if (rule.then.excludeAssets) {
      for (const ex of rule.then.excludeAssets) {
        if (ex.assetIds.includes(resolvedSlots[ex.slot])) {
          const fallback = (bySlot.get(ex.slot) ?? []).find((e) => !ex.assetIds.includes(e.id));
          resolvedSlots[ex.slot] = fallback ? fallback.id : 'none';
          actionsSummaryZh.push(`排除冲突项并回退 ${ex.slot} → ${resolvedSlots[ex.slot]}`);
          actionsSummaryEn.push(`Resolved conflict ${ex.slot} → ${resolvedSlots[ex.slot]}`);
        }
      }
    }

    if (rule.then.hideSlots && rule.then.hideSlots.length > 0) {
      for (const s of rule.then.hideSlots) hiddenSlots.add(s);
      actionsSummaryZh.push(`自动隐藏插槽：${rule.then.hideSlots.join('、')}`);
      actionsSummaryEn.push(`Hid slots: ${rule.then.hideSlots.join(', ')}`);
    }

    if (rule.then.hideSlices && rule.then.hideSlices.length > 0) {
      for (const sl of rule.then.hideSlices) {
        hiddenSlices.add(`${sl.slot}::${sl.layerId}`);
      }
      actionsSummaryZh.push(
        `精准隐藏切片：${rule.then.hideSlices.map((s) => `${s.slot}@${s.layerId}`).join('、')}`
      );
      actionsSummaryEn.push(
        `Hid slices: ${rule.then.hideSlices.map((s) => `${s.slot}@${s.layerId}`).join(', ')}`
      );
    }

    triggeredRules.push({
      ruleId: rule.id,
      description: rule.description,
      summary: {
        zh: actionsSummaryZh.join('；') || rule.description.zh,
        en: actionsSummaryEn.join('; ') || rule.description.en,
      },
    });
  }

  // 5. Collect active slices into Z-Plane buckets
  const disabledLayers = new Set(options.disabledLayerIds ?? []);
  const idScope = options.idScope ?? `vsc-${hashSeed(`${pkg.manifest.id}:${seed}`).toString(36)}`;
  const slotSpecMap = new Map(pkg.style.slots.map((s) => [s.id, s]));
  const metadataLookup = new Map(pkg.metadata.map((m) => [`${m.slot}:${m.id}`, m]));

  const layerBuckets = new Map<string, Array<{ slotId: string; markup: string }>>();
  for (const layer of pkg.style.layers) {
    layerBuckets.set(layer.id, []);
  }

  for (const slot of pkg.style.slots) {
    if (hiddenSlots.has(slot.id)) continue;
    const assetId = resolvedSlots[slot.id];
    if (!assetId || assetId === 'none') continue;
    const entry = metadataLookup.get(`${slot.id}:${assetId}`);
    if (!entry) continue;

    const slotSpec = slotSpecMap.get(slot.id)!;
    const dx = slotSpec.anchor.x - entry.anchor.x;
    const dy = slotSpec.anchor.y - entry.anchor.y;
    const hasShift = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;

    for (const slice of entry.slices) {
      if (hiddenSlices.has(`${slot.id}::${slice.layerId}`)) continue;
      const bucket = layerBuckets.get(slice.layerId);
      if (!bucket) continue;
      const rawFragment = pkg.assets[slice.assetKey];
      if (!rawFragment) continue;

      const prepared = prepareSvgFragment(rawFragment, resolvedColors, strokeWidth, idScope);
      const wrapped = hasShift
        ? `<g data-slot="${slot.id}" data-asset="${entry.id}" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${prepared}</g>`
        : `<g data-slot="${slot.id}" data-asset="${entry.id}">${prepared}</g>`;
      bucket.push({ slotId: slot.id, markup: wrapped });
    }
  }

  // 6. Sort Z-Planes strictly ascending and serialize clean SVG
  const sortedLayers = [...pkg.style.layers].sort((a, b) => a.zIndex - b.zIndex);
  const assembledLayers: AssembledLayerRecord[] = [];
  const layerMarkupParts: string[] = [];

  for (const layer of sortedLayers) {
    const items = layerBuckets.get(layer.id) ?? [];
    const isDisabled = disabledLayers.has(layer.id);
    assembledLayers.push({
      layerId: layer.id,
      zIndex: layer.zIndex,
      label: layer.label,
      sliceCount: items.length,
      slotIds: Array.from(new Set(items.map((i) => i.slotId))),
      disabled: isDisabled,
    });
    if (isDisabled || items.length === 0) continue;
    layerMarkupParts.push(
      `  <g data-layer="${layer.id}" data-z="${layer.zIndex}">\n    ${items
        .map((i) => i.markup)
        .join('\n    ')}\n  </g>`
    );
  }

  const bgColor = pkg.style.canvas.backgroundToken
    ? resolvedColors[pkg.style.canvas.backgroundToken]
    : undefined;
  const bgRect = bgColor
    ? `  <rect width="${pkg.style.canvas.width}" height="${pkg.style.canvas.height}" fill="${bgColor}" />\n`
    : '';

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${pkg.style.canvas.viewBox}" fill="none" data-style-package="${pkg.manifest.id}" data-schema="1.0">`,
    bgRect + layerMarkupParts.join('\n'),
    '</svg>',
  ].join('\n');

  return {
    svg,
    seed,
    paletteId: chosenPalette?.id ?? 'default',
    resolvedColors,
    resolvedSlots,
    hiddenSlots: Array.from(hiddenSlots),
    triggeredRules,
    assembledLayers,
    validation,
  };
}
