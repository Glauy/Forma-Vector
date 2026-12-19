import type { LayerRenderContext, PartDefinition, RegionId } from '../../types';

function makeHairPart(
  id: string,
  label: { en: string; zh: string },
  backFn: ((ctx: LayerRenderContext) => string) | null,
  frontFn: (ctx: LayerRenderContext) => string,
  regionTags?: RegionId[]
): PartDefinition {
  const slices: PartDefinition['slices'] = [];
  if (backFn) {
    slices.push({ plane: 'hairBack', headAttached: true, render: backFn });
  }
  slices.push({ plane: 'hairFront', headAttached: true, render: frontFn });
  return {
    id,
    category: 'hair',
    label,
    regionTags,
    slices,
  };
}

/**
 * Multi-slice hairstyle catalog (inspired by hair_*_1_of_2 / 2_of_2):
 * Back volume renders in `hairBack` behind neck/shoulders/torso;
 * Crown, partings, and bangs render in `hairFront` over the forehead & temples.
 */
export const HAIR_PARTS: PartDefinition[] = [
  makeHairPart(
    'layeredBob',
    { en: 'French Bob', zh: '法式层次波波' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 33).toFixed(1)} ${(cy - 22).toFixed(1)}
          C ${(cx - 38).toFixed(1)} ${(cy + 14).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 58).toFixed(1)}
          Q ${cx} ${(cy + 63).toFixed(1)} ${(cx + 26).toFixed(1)} ${(cy + 58).toFixed(1)}
          C ${(cx + 38).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy + 14).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 22).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${cx} ${(cy - 43).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx + 27).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx + 20).toFixed(1)} ${(cy - 19).toFixed(1)}, ${(cx + 8).toFixed(1)} ${(cy - 22).toFixed(1)}
          C ${(cx - 4).toFixed(1)} ${(cy - 16).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 15).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 4).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 17).toFixed(1)} ${(cy - 31).toFixed(1)} Q ${cx} ${(cy - 37).toFixed(1)} ${(cx + 18).toFixed(1)} ${(cy - 29).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
      `;
    }
  ),

  makeHairPart(
    'sleekLong',
    { en: 'Sleek Long', zh: '垂顺长直发' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 33).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 40).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx - 42).toFixed(1)} ${(cy + 106).toFixed(1)}, ${(cx - 32).toFixed(1)} ${(cy + 150).toFixed(1)}
          Q ${cx} ${(cy + 160).toFixed(1)} ${(cx + 32).toFixed(1)} ${(cy + 150).toFixed(1)}
          C ${(cx + 42).toFixed(1)} ${(cy + 106).toFixed(1)}, ${(cx + 40).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 30).toFixed(1)} ${(cy + 18).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${cx} ${(cy - 43).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy + 18).toFixed(1)}
          C ${(cx + 26).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx + 19).toFixed(1)} ${(cy - 22).toFixed(1)}, ${cx} ${(cy - 25).toFixed(1)}
          C ${(cx - 19).toFixed(1)} ${(cy - 22).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 18).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${cx} ${(cy - 42).toFixed(1)} L ${cx} ${(cy - 26).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.2" opacity="0.5"/>
        <path d="M ${(cx - 18).toFixed(1)} ${(cy - 30).toFixed(1)} Q ${cx} ${(cy - 36).toFixed(1)} ${(cx + 18).toFixed(1)} ${(cy - 30).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
      `;
    }
  ),

  makeHairPart(
    'frenchWaves',
    { en: 'Soft Waves', zh: '自然法式波浪' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 34).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 46).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 34).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx - 42).toFixed(1)} ${(cy + 84).toFixed(1)}
          C ${(cx - 45).toFixed(1)} ${(cy + 106).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 124).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy + 124).toFixed(1)}
          Q ${cx} ${(cy + 130).toFixed(1)} ${(cx + 18).toFixed(1)} ${(cy + 124).toFixed(1)}
          C ${(cx + 30).toFixed(1)} ${(cy + 124).toFixed(1)}, ${(cx + 45).toFixed(1)} ${(cy + 106).toFixed(1)}, ${(cx + 42).toFixed(1)} ${(cy + 84).toFixed(1)}
          C ${(cx + 34).toFixed(1)} ${(cy + 46).toFixed(1)}, ${(cx + 46).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 31).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx - 38).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 45).toFixed(1)}, ${cx} ${(cy - 44).toFixed(1)}
          C ${(cx + 20).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx + 26).toFixed(1)} ${(cy - 8).toFixed(1)}, ${(cx + 17).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 4).toFixed(1)} ${(cy - 24).toFixed(1)}
          C ${(cx - 18).toFixed(1)} ${(cy - 17).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy - 4).toFixed(1)}, ${(cx - 31).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'highPonytail',
    { en: 'High Ponytail', zh: '利落高马尾' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx + 14).toFixed(1)} ${(cy - 34).toFixed(1)}
          C ${(cx + 44).toFixed(1)} ${(cy - 34).toFixed(1)}, ${(cx + 50).toFixed(1)} ${(cy + 18).toFixed(1)}, ${(cx + 36).toFixed(1)} ${(cy + 78).toFixed(1)}
          C ${(cx + 26).toFixed(1)} ${(cy + 50).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy + 10).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <ellipse cx="${(cx + 18).toFixed(1)}" cy="${(cy - 30).toFixed(1)}" rx="5.5" ry="7" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.3"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 27).toFixed(1)} ${(cy - 4).toFixed(1)}
          C ${(cx - 30).toFixed(1)} ${(cy - 31).toFixed(1)}, ${(cx - 16).toFixed(1)} ${(cy - 43).toFixed(1)}, ${cx} ${(cy - 42).toFixed(1)}
          C ${(cx + 16).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 31).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 4).toFixed(1)}
          C ${(cx + 23).toFixed(1)} ${(cy - 18).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy - 24).toFixed(1)}, ${cx} ${(cy - 24).toFixed(1)}
          C ${(cx - 12).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy - 18).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy - 4).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'lowChignon',
    { en: 'Low Chignon', zh: '优雅低发髻' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <circle cx="${cx}" cy="${(cy + 25).toFixed(1)}" r="19" fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx - 32).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx - 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${cx} ${(cy - 42).toFixed(1)}
          C ${(cx + 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy + 2).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 14).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 23).toFixed(1)}, ${cx} ${(cy - 24).toFixed(1)}
          C ${(cx - 14).toFixed(1)} ${(cy - 23).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 14).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 2).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'bluntBangs',
    { en: 'Blunt Bangs', zh: '齐刘海直发' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 33).toFixed(1)} ${(cy - 16).toFixed(1)}
          C ${(cx - 38).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx - 37).toFixed(1)} ${(cy + 68).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 94).toFixed(1)}
          Q ${cx} ${(cy + 100).toFixed(1)} ${(cx + 29).toFixed(1)} ${(cy + 94).toFixed(1)}
          C ${(cx + 37).toFixed(1)} ${(cy + 68).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy + 24).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 16).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 30).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${cx} ${(cy - 43).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy + 4).toFixed(1)}
          L ${(cx + 24).toFixed(1)} ${(cy - 11).toFixed(1)}
          L ${(cx - 24).toFixed(1)} ${(cy - 11).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 10).toFixed(1)} ${(cy - 20).toFixed(1)} L ${(cx - 10).toFixed(1)} ${(cy - 11).toFixed(1)} M ${(cx + 9).toFixed(1)} ${(cy - 20).toFixed(1)} L ${(cx + 9).toFixed(1)} ${(cy - 11).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1" opacity="0.5"/>
      `;
    }
  ),

  makeHairPart(
    'sidePartCrop',
    { en: 'Side-Part Crop', zh: '偏分利落短发' },
    null,
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 27).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx - 31).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 19).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 2).toFixed(1)} ${(cy - 43).toFixed(1)}
          C ${(cx + 22).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 24).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 2).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 14).toFixed(1)}, ${(cx + 17).toFixed(1)} ${(cy - 23).toFixed(1)}, ${(cx + 6).toFixed(1)} ${(cy - 25).toFixed(1)}
          C ${(cx - 5).toFixed(1)} ${(cy - 19).toFixed(1)}, ${(cx - 19).toFixed(1)} ${(cy - 16).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy - 2).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 16).toFixed(1)} ${(cy - 31).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy - 37).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy - 29).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>
      `;
    }
  ),

  makeHairPart(
    'texturedQuiff',
    { en: 'Textured Quiff', zh: '蓬松纹理短发' },
    null,
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 27).toFixed(1)} ${(cy - 4).toFixed(1)}
          C ${(cx - 32).toFixed(1)} ${(cy - 25).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 46).toFixed(1)}, ${(cx - 4).toFixed(1)} ${(cy - 47).toFixed(1)}
          C ${(cx + 15).toFixed(1)} ${(cy - 49).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 34).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 4).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 16).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 25).toFixed(1)}, ${(cx + 3).toFixed(1)} ${(cy - 24).toFixed(1)}
          C ${(cx - 10).toFixed(1)} ${(cy - 23).toFixed(1)}, ${(cx - 22).toFixed(1)} ${(cy - 16).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy - 4).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 14).toFixed(1)} ${(cy - 36).toFixed(1)} Q ${cx} ${(cy - 42).toFixed(1)} ${(cx + 16).toFixed(1)} ${(cy - 34).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
      `;
    }
  ),

  makeHairPart(
    'middlePartFlow',
    { en: 'Middle-Part Flow', zh: '文艺中分微卷' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 16).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx - 33).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 34).toFixed(1)}
          L ${(cx + 24).toFixed(1)} ${(cy + 34).toFixed(1)}
          C ${(cx + 33).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy + 8).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 16).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 8).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${cx} ${(cy - 42).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy + 8).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 18).toFixed(1)}, ${cx} ${(cy - 26).toFixed(1)}
          C ${(cx - 14).toFixed(1)} ${(cy - 18).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 8).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'curlyCrown',
    { en: 'Curly Afro Crown', zh: '自然蓬松卷发' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 38).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx - 48).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx - 42).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx - 16).toFixed(1)} ${(cy - 52).toFixed(1)}
          C ${cx} ${(cy - 58).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 46).toFixed(1)}
          C ${(cx + 46).toFixed(1)} ${(cy - 36).toFixed(1)}, ${(cx + 48).toFixed(1)} ${(cy - 8).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy + 14).toFixed(1)}
          C ${(cx + 30).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 30).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 38).toFixed(1)} ${(cy + 14).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 10).toFixed(1)}
          C ${(cx - 30).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 42).toFixed(1)}, ${cx} ${(cy - 41).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 42).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 10).toFixed(1)}
          Q ${(cx + 16).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx + 6).toFixed(1)} ${(cy - 20).toFixed(1)}
          Q ${cx} ${(cy - 25).toFixed(1)} ${(cx - 8).toFixed(1)} ${(cy - 20).toFixed(1)}
          Q ${(cx - 18).toFixed(1)} ${(cy - 22).toFixed(1)} ${(cx - 26).toFixed(1)} ${(cy - 10).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'neatBuzz',
    { en: 'Clean Buzz', zh: '极简寸头' },
    null,
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 26).toFixed(1)} ${(cy - 9).toFixed(1)}
          C ${(cx - 28).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx - 16).toFixed(1)} ${(cy - 40).toFixed(1)}, ${cx} ${(cy - 40).toFixed(1)}
          C ${(cx + 16).toFixed(1)} ${(cy - 40).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 30).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 9).toFixed(1)}
          C ${(cx + 21).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy - 25).toFixed(1)}, ${cx} ${(cy - 25).toFixed(1)}
          C ${(cx - 10).toFixed(1)} ${(cy - 25).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 9).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    }
  ),

  makeHairPart(
    'jadeHairpinBun',
    { en: 'Cloud Bun + Hairpin', zh: '玉簪云鬓盘发' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <line x1="${(cx - 28).toFixed(1)}" y1="${(cy - 39).toFixed(1)}" x2="${(cx + 32).toFixed(1)}" y2="${(cy - 53).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${(cx + 33).toFixed(1)}" cy="${(cy - 53.5).toFixed(1)}" r="4.2" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.3"/>
        <ellipse cx="${cx}" cy="${(cy - 45).toFixed(1)}" rx="15" ry="12" fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 33).toFixed(1)} ${(cy - 29).toFixed(1)}, ${(cx - 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${cx} ${(cy - 42).toFixed(1)}
          C ${(cx + 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 29).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx + 24).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx + 13).toFixed(1)} ${(cy - 21).toFixed(1)}, ${cx} ${(cy - 24).toFixed(1)}
          C ${(cx - 13).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 4).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx - 26).toFixed(1)} ${(cy + 2).toFixed(1)} Q ${(cx - 29).toFixed(1)} ${(cy + 16).toFixed(1)} ${(cx - 23).toFixed(1)} ${(cy + 24).toFixed(1)}" fill="none" stroke="${palette.hair.base}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M ${(cx + 26).toFixed(1)} ${(cy + 2).toFixed(1)} Q ${(cx + 29).toFixed(1)} ${(cy + 16).toFixed(1)} ${(cx + 23).toFixed(1)} ${(cy + 24).toFixed(1)}" fill="none" stroke="${palette.hair.base}" stroke-width="3.2" stroke-linecap="round"/>
      `;
    },
    ['cn-jiangnan', 'cn-northwest']
  ),

  makeHairPart(
    'teaLengthPart',
    { en: 'Collarbone Straight', zh: '温婉齐肩中发' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 32).toFixed(1)} ${(cy - 18).toFixed(1)}
          C ${(cx - 38).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx - 39).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx - 31).toFixed(1)} ${(cy + 74).toFixed(1)}
          Q ${cx} ${(cy + 80).toFixed(1)} ${(cx + 31).toFixed(1)} ${(cy + 74).toFixed(1)}
          C ${(cx + 39).toFixed(1)} ${(cy + 48).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy + 16).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(cy - 18).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 10).toFixed(1)}
          C ${(cx - 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${cx} ${(cy - 43).toFixed(1)}
          C ${(cx + 18).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy + 10).toFixed(1)}
          C ${(cx + 26).toFixed(1)} ${(cy - 9).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 3).toFixed(1)} ${(cy - 23).toFixed(1)}
          C ${(cx - 17).toFixed(1)} ${(cy - 17).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy - 6).toFixed(1)}, ${(cx - 29).toFixed(1)} ${(cy + 10).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ['cn-jiangnan', 'cn-north', 'cn-lingnan', 'global-eastasia']
  ),

  makeHairPart(
    'wolfMullet',
    { en: 'Layered Wolf Cut', zh: '随性层次狼尾' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 31).toFixed(1)} ${(cy - 12).toFixed(1)}
          L ${(cx - 38).toFixed(1)} ${(cy + 28).toFixed(1)}
          L ${(cx - 27).toFixed(1)} ${(cy + 26).toFixed(1)}
          L ${(cx - 32).toFixed(1)} ${(cy + 58).toFixed(1)}
          L ${(cx - 12).toFixed(1)} ${(cy + 52).toFixed(1)}
          L ${cx} ${(cy + 62).toFixed(1)}
          L ${(cx + 12).toFixed(1)} ${(cy + 52).toFixed(1)}
          L ${(cx + 32).toFixed(1)} ${(cy + 58).toFixed(1)}
          L ${(cx + 27).toFixed(1)} ${(cy + 26).toFixed(1)}
          L ${(cx + 38).toFixed(1)} ${(cy + 28).toFixed(1)}
          L ${(cx + 31).toFixed(1)} ${(cy - 12).toFixed(1)} Z"
          fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 29).toFixed(1)} ${(cy + 4).toFixed(1)}
          C ${(cx - 35).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx - 20).toFixed(1)} ${(cy - 45).toFixed(1)}, ${cx} ${(cy - 44).toFixed(1)}
          C ${(cx + 20).toFixed(1)} ${(cy - 45).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 26).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy + 4).toFixed(1)}
          L ${(cx + 19).toFixed(1)} ${(cy - 14).toFixed(1)}
          L ${(cx + 11).toFixed(1)} ${(cy - 7).toFixed(1)}
          L ${cx} ${(cy - 18).toFixed(1)}
          L ${(cx - 11).toFixed(1)} ${(cy - 7).toFixed(1)}
          L ${(cx - 19).toFixed(1)} ${(cy - 14).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ['cn-southwest', 'global-eastasia']
  ),

  makeHairPart(
    'twinBraids',
    { en: 'Twin Braids', zh: '双股麻花辫' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      const renderBraid = (bx: number) => `
        <ellipse cx="${bx.toFixed(1)}" cy="${(cy + 34).toFixed(1)}" rx="7.5" ry="11" fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
        <ellipse cx="${bx.toFixed(1)}" cy="${(cy + 52).toFixed(1)}" rx="6.8" ry="10.5" fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}"/>
        <ellipse cx="${bx.toFixed(1)}" cy="${(cy + 69).toFixed(1)}" rx="5.8" ry="9.5" fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
        <ellipse cx="${bx.toFixed(1)}" cy="${(cy + 84).toFixed(1)}" rx="4.5" ry="7.5" fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}"/>
        <rect x="${(bx - 5).toFixed(1)}" y="${(cy + 74).toFixed(1)}" width="10" height="3.5" rx="1.5" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.1"/>
      `;
      return `${renderBraid(cx - 26)}${renderBraid(cx + 26)}`;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${(cx - 28).toFixed(1)} ${(cy + 6).toFixed(1)}
          C ${(cx - 33).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx - 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${cx} ${(cy - 42).toFixed(1)}
          C ${(cx + 17).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 33).toFixed(1)} ${(cy - 28).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy + 6).toFixed(1)}
          C ${(cx + 23).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx + 13).toFixed(1)} ${(cy - 21).toFixed(1)}, ${cx} ${(cy - 24).toFixed(1)}
          C ${(cx - 13).toFixed(1)} ${(cy - 21).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(cy + 6).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ['cn-northwest', 'cn-jiangnan', 'cn-southwest']
  ),
];
