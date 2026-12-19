/**
 * Namespaces every declared SVG `id="..."` and its internal references
 * (`url(#id)`, `href="#id"`, `xlink:href="#id"`) with a deterministic or
 * instance-unique scope suffix so multiple inline SVGs on the same page
 * never collide on `<mask id="viewboxMask">` or `<clipPath>` IDs.
 */
export function scopeSvgIds(svgMarkup: string, scope: string): string {
  const safeScope = scope.replace(/[^a-zA-Z0-9_-]/g, '_');
  if (!safeScope || !svgMarkup) return svgMarkup;

  const declaredIds = new Set<string>();
  const idDeclRegex = /\bid="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = idDeclRegex.exec(svgMarkup)) !== null) {
    if (match[1]) declaredIds.add(match[1]);
  }

  if (declaredIds.size === 0) return svgMarkup;

  const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sortedIds = Array.from(declaredIds).sort((a, b) => b.length - a.length);
  const idUnion = sortedIds.map(escapeRegExp).join('|');

  let result = svgMarkup.replace(
    new RegExp(`\\bid="(${idUnion})"`, 'g'),
    (_full, id: string) => `id="${id}__${safeScope}"`
  );

  result = result.replace(
    new RegExp(`url\\(#(${idUnion})\\)`, 'g'),
    (_full, id: string) => `url(#${id}__${safeScope})`
  );

  result = result.replace(
    new RegExp(`((?:xlink:)?href="#)(${idUnion})(")`, 'g'),
    (_full, prefix: string, id: string, suffix: string) =>
      `${prefix}${id}__${safeScope}${suffix}`
  );

  return result;
}
