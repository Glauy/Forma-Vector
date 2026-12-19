import type {
  StylePackage,
  StyleValidationReport,
  ValidationIssue,
} from './schema';

const KEBAB_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.]+)?$/;
const VIEWBOX_RE = /^-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?$/;
const UNSAFE_SVG_RE = /<\s*script\b|on[a-z]+\s*=|javascript\s*:/i;

function pushIssue(
  issues: ValidationIssue[],
  severity: 'error' | 'warning',
  code: string,
  path: string,
  zh: string,
  en: string
) {
  issues.push({ severity, code, path, message: { zh, en } });
}

/**
 * Validates any StylePackage against Schema v1.0 before rendering.
 * Catches missing references, duplicate IDs, malformed viewBox, invalid rules,
 * and unsafe SVG fragments (`<script>`, inline event handlers, `javascript:`).
 */
export function validateStylePackage(pkg: StylePackage): StyleValidationReport {
  const issues: ValidationIssue[] = [];

  // 1. Validate manifest.json
  if (!pkg?.manifest) {
    pushIssue(issues, 'error', 'MISSING_MANIFEST', 'manifest', '缺少 manifest.json 元信息。', 'Missing manifest.json section.');
  } else {
    if (pkg.manifest.schemaVersion !== '1.0') {
      pushIssue(
        issues,
        'error',
        'UNSUPPORTED_SCHEMA_VERSION',
        'manifest.schemaVersion',
        `不支持的 Schema 版本 "${String(pkg.manifest.schemaVersion)}"，当前引擎仅支持 "1.0"。`,
        `Unsupported schemaVersion "${String(pkg.manifest.schemaVersion)}"; engine supports "1.0".`
      );
    }
    if (!KEBAB_ID_RE.test(pkg.manifest.id || '')) {
      pushIssue(
        issues,
        'error',
        'INVALID_PACKAGE_ID',
        'manifest.id',
        `风格包 ID "${pkg.manifest.id}" 必须为小写 kebab-case（例如 neo-chinese-bust）。`,
        `Package ID "${pkg.manifest.id}" must be lowercase kebab-case.`
      );
    }
    if (!SEMVER_RE.test(pkg.manifest.version || '')) {
      pushIssue(
        issues,
        'warning',
        'INVALID_SEMVER',
        'manifest.version',
        `版本号 "${pkg.manifest.version}" 不符合 SemVer 规范（如 1.0.0）。`,
        `Version "${pkg.manifest.version}" is not valid SemVer (e.g., 1.0.0).`
      );
    }
    if (!pkg.manifest.license?.trim()) {
      pushIssue(
        issues,
        'warning',
        'MISSING_LICENSE',
        'manifest.license',
        '未声明版权授权协议（如 MIT / CC-BY-4.0）。',
        'Missing license declaration (e.g., MIT / CC-BY-4.0).'
      );
    }
  }

  // 2. Validate style.json (canvas, layers, slots, tokens, palettes)
  const layerIds = new Set<string>();
  const zIndexSet = new Set<number>();
  const slotIds = new Set<string>();
  const colorTokenKeys = new Set<string>();

  if (!pkg?.style) {
    pushIssue(issues, 'error', 'MISSING_STYLE_DEF', 'style', '缺少 style.json 风格定义。', 'Missing style.json definition.');
  } else {
    const { canvas, layers, slots, colorTokens, palettes } = pkg.style;
    if (!canvas || !VIEWBOX_RE.test(canvas.viewBox || '')) {
      pushIssue(
        issues,
        'error',
        'INVALID_VIEWBOX',
        'style.canvas.viewBox',
        `画布 viewBox "${canvas?.viewBox ?? ''}" 格式非法，应为 "0 0 W H"。`,
        `Invalid canvas viewBox "${canvas?.viewBox ?? ''}"; expected "0 0 W H".`
      );
    }

    if (!Array.isArray(layers) || layers.length === 0) {
      pushIssue(issues, 'error', 'EMPTY_LAYERS', 'style.layers', '图层栈 layers 不能为空。', 'Layer stack cannot be empty.');
    } else {
      for (const layer of layers) {
        if (layerIds.has(layer.id)) {
          pushIssue(
            issues,
            'error',
            'DUPLICATE_LAYER_ID',
            `style.layers.${layer.id}`,
            `发现重复图层 ID "${layer.id}"。`,
            `Duplicate layer ID "${layer.id}".`
          );
        }
        layerIds.add(layer.id);
        if (zIndexSet.has(layer.zIndex)) {
          pushIssue(
            issues,
            'warning',
            'DUPLICATE_Z_INDEX',
            `style.layers.${layer.id}`,
            `图层 "${layer.id}" 的 zIndex (${layer.zIndex}) 与其他图层冲突，可能导致遮挡不确定。`,
            `Layer "${layer.id}" shares zIndex (${layer.zIndex}) with another layer.`
          );
        }
        zIndexSet.add(layer.zIndex);
      }
    }

    if (!Array.isArray(slots) || slots.length === 0) {
      pushIssue(issues, 'error', 'EMPTY_SLOTS', 'style.slots', '组件插槽 slots 不能为空。', 'Slots list cannot be empty.');
    } else {
      for (const slot of slots) {
        if (slotIds.has(slot.id)) {
          pushIssue(
            issues,
            'error',
            'DUPLICATE_SLOT_ID',
            `style.slots.${slot.id}`,
            `发现重复插槽 ID "${slot.id}"。`,
            `Duplicate slot ID "${slot.id}".`
          );
        }
        slotIds.add(slot.id);
      }
    }

    for (const token of colorTokens ?? []) {
      colorTokenKeys.add(token.key);
    }

    if (!Array.isArray(palettes) || palettes.length === 0) {
      pushIssue(
        issues,
        'warning',
        'EMPTY_PALETTES',
        'style.palettes',
        '未提供预设色板，将仅使用颜色令牌默认值。',
        'No curated palettes declared; engine will fall back to token defaults.'
      );
    } else {
      for (const palette of palettes) {
        for (const key of Object.keys(palette.colors)) {
          if (colorTokenKeys.size > 0 && !colorTokenKeys.has(key)) {
            pushIssue(
              issues,
              'warning',
              'UNKNOWN_PALETTE_TOKEN',
              `style.palettes.${palette.id}.${key}`,
              `色板 "${palette.id}" 引用了未在 colorTokens 中声明的色槽 "${key}"。`,
              `Palette "${palette.id}" sets undeclared color token "${key}".`
            );
          }
        }
      }
    }
  }

  // 3. Validate metadata.json & assets/
  const assetEntriesBySlot = new Map<string, Set<string>>();
  const seenMetadataIds = new Set<string>();
  const assetsMap = pkg?.assets ?? {};

  for (const entry of pkg?.metadata ?? []) {
    const compositeKey = `${entry.slot}:${entry.id}`;
    if (seenMetadataIds.has(compositeKey)) {
      pushIssue(
        issues,
        'error',
        'DUPLICATE_ASSET_ID',
        `metadata.${compositeKey}`,
        `插槽 "${entry.slot}" 中存在重复素材 ID "${entry.id}"。`,
        `Duplicate asset ID "${entry.id}" in slot "${entry.slot}".`
      );
    }
    seenMetadataIds.add(compositeKey);

    if (!slotIds.has(entry.slot)) {
      pushIssue(
        issues,
        'error',
        'UNKNOWN_ASSET_SLOT',
        `metadata.${entry.id}.slot`,
        `素材 "${entry.id}" 声明了不存在的插槽 "${entry.slot}"。`,
        `Asset "${entry.id}" targets unknown slot "${entry.slot}".`
      );
    } else {
      if (!assetEntriesBySlot.has(entry.slot)) {
        assetEntriesBySlot.set(entry.slot, new Set());
      }
      assetEntriesBySlot.get(entry.slot)!.add(entry.id);
    }

    for (const slice of entry.slices) {
      if (!layerIds.has(slice.layerId)) {
        pushIssue(
          issues,
          'error',
          'UNKNOWN_SLICE_LAYER',
          `metadata.${entry.id}.slices`,
          `素材 "${entry.id}" 的切片指向了未定义的图层 "${slice.layerId}"。`,
          `Slice on asset "${entry.id}" references undefined layer "${slice.layerId}".`
        );
      }
      const rawFragment = assetsMap[slice.assetKey];
      if (rawFragment === undefined) {
        pushIssue(
          issues,
          'error',
          'MISSING_SVG_ASSET',
          `assets.${slice.assetKey}`,
          `素材 "${entry.id}" 引用的 SVG 片段 "${slice.assetKey}" 在 assets/ 中缺失。`,
          `Missing SVG asset fragment "${slice.assetKey}" referenced by "${entry.id}".`
        );
      } else if (UNSAFE_SVG_RE.test(rawFragment)) {
        pushIssue(
          issues,
          'error',
          'UNSAFE_SVG_CONTENT',
          `assets.${slice.assetKey}`,
          `SVG 片段 "${slice.assetKey}" 包含不安全的脚本或事件属性，已被拦截。`,
          `SVG fragment "${slice.assetKey}" contains unsafe script or inline event markup.`
        );
      }
    }
  }

  // Check required slots have at least one asset
  for (const slot of pkg?.style?.slots ?? []) {
    const count = assetEntriesBySlot.get(slot.id)?.size ?? 0;
    if (slot.required && count === 0) {
      pushIssue(
        issues,
        'error',
        'REQUIRED_SLOT_EMPTY',
        `style.slots.${slot.id}`,
        `必填插槽 "${slot.id}" 没有任何注册素材。`,
        `Required slot "${slot.id}" has zero registered assets.`
      );
    }
    if (slot.defaultAssetId && slot.defaultAssetId !== 'none') {
      if (!assetEntriesBySlot.get(slot.id)?.has(slot.defaultAssetId)) {
        pushIssue(
          issues,
          'error',
          'INVALID_DEFAULT_ASSET',
          `style.slots.${slot.id}.defaultAssetId`,
          `插槽 "${slot.id}" 的默认素材 "${slot.defaultAssetId}" 不存在。`,
          `Default asset "${slot.defaultAssetId}" for slot "${slot.id}" does not exist.`
        );
      }
    }
  }

  // 4. Validate rules.json
  for (const rule of pkg?.rules ?? []) {
    if (!slotIds.has(rule.when.slot)) {
      pushIssue(
        issues,
        'error',
        'INVALID_RULE_CONDITION_SLOT',
        `rules.${rule.id}.when.slot`,
        `规则 "${rule.id}" 的条件引用了不存在的插槽 "${rule.when.slot}"。`,
        `Rule "${rule.id}" condition references unknown slot "${rule.when.slot}".`
      );
    }
    for (const targetSlot of rule.then.hideSlots ?? []) {
      if (!slotIds.has(targetSlot)) {
        pushIssue(
          issues,
          'error',
          'INVALID_RULE_HIDE_SLOT',
          `rules.${rule.id}.then.hideSlots`,
          `规则 "${rule.id}" 试图隐藏不存在的插槽 "${targetSlot}"。`,
          `Rule "${rule.id}" attempts to hide unknown slot "${targetSlot}".`
        );
      }
    }
    for (const sliceRule of rule.then.hideSlices ?? []) {
      if (!slotIds.has(sliceRule.slot) || !layerIds.has(sliceRule.layerId)) {
        pushIssue(
          issues,
          'error',
          'INVALID_RULE_HIDE_SLICE',
          `rules.${rule.id}.then.hideSlices`,
          `规则 "${rule.id}" 的切片隐藏目标 (${sliceRule.slot} @ ${sliceRule.layerId}) 无效。`,
          `Rule "${rule.id}" hideSlices target (${sliceRule.slot} @ ${sliceRule.layerId}) is invalid.`
        );
      }
    }
    if (rule.then.forceAsset) {
      const { slot, assetId } = rule.then.forceAsset;
      if (
        !slotIds.has(slot) ||
        (assetId !== 'none' && !assetEntriesBySlot.get(slot)?.has(assetId))
      ) {
        pushIssue(
          issues,
          'error',
          'INVALID_RULE_FORCE_ASSET',
          `rules.${rule.id}.then.forceAsset`,
          `规则 "${rule.id}" 强制切换的目标 (${slot} -> ${assetId}) 不存在。`,
          `Rule "${rule.id}" forceAsset target (${slot} -> ${assetId}) does not exist.`
        );
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    valid: errorCount === 0,
    errorCount,
    warningCount,
    issues,
    stats: {
      layerCount: pkg?.style?.layers?.length ?? 0,
      slotCount: pkg?.style?.slots?.length ?? 0,
      assetEntryCount: pkg?.metadata?.length ?? 0,
      svgFragmentCount: Object.keys(assetsMap).length,
      ruleCount: pkg?.rules?.length ?? 0,
    },
  };
}
