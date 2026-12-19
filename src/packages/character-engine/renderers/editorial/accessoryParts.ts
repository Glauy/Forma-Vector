import type { PartDefinition } from '../../types';

export const EYEWEAR_PARTS: PartDefinition[] = [
  { id: 'none', category: 'eyewear', label: { en: 'None', zh: '无眼镜' }, isNone: true, slices: [] },
  {
    id: 'roundWire',
    category: 'eyewear',
    label: { en: 'Round Wire', zh: '细圆金属框' },
    styleTags: ['urban-commute', 'campus-minimal', 'euro-vintage'],
    slices: [
      {
        plane: 'eyewear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const cx = rig.cx;
          const y = rig.headCenterY - 1;
          return `
            <g data-part="eyewear-roundWire" fill="none" stroke="${palette.accentPrimary.base}" stroke-width="1.65">
              <circle cx="${(cx - 11.2).toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="#FFFFFF" fill-opacity="0.16"/>
              <circle cx="${(cx + 11.2).toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="#FFFFFF" fill-opacity="0.16"/>
              <path d="M ${(cx - 3.7).toFixed(1)} ${y.toFixed(1)} Q ${cx} ${(y - 1.8).toFixed(1)} ${(cx + 3.7).toFixed(1)} ${y.toFixed(1)}"/>
              <line x1="${(cx - 18.7).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(cx - 25).toFixed(1)}" y2="${(y - 1.5).toFixed(1)}"/>
              <line x1="${(cx + 18.7).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(cx + 25).toFixed(1)}" y2="${(y - 1.5).toFixed(1)}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'squareFrame',
    category: 'eyewear',
    label: { en: 'Editorial Square', zh: '复古方框镜' },
    styleTags: ['urban-commute', 'street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'eyewear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const cx = rig.cx;
          const y = rig.headCenterY - 1;
          return `
            <g data-part="eyewear-square" fill="none" stroke="${palette.accentPrimary.darker}" stroke-width="2.1">
              <rect x="${(cx - 19.5).toFixed(1)}" y="${(y - 6.8).toFixed(1)}" width="16" height="12.5" rx="3" fill="#FFFFFF" fill-opacity="0.16"/>
              <rect x="${(cx + 3.5).toFixed(1)}" y="${(y - 6.8).toFixed(1)}" width="16" height="12.5" rx="3" fill="#FFFFFF" fill-opacity="0.16"/>
              <line x1="${(cx - 3.5).toFixed(1)}" y1="${(y - 1).toFixed(1)}" x2="${(cx + 3.5).toFixed(1)}" y2="${(y - 1).toFixed(1)}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'catEye',
    category: 'eyewear',
    label: { en: 'Cat-Eye Frame', zh: '猫眼细框镜' },
    styleTags: ['euro-vintage', 'urban-commute'],
    slices: [
      {
        plane: 'eyewear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const cx = rig.cx;
          const y = rig.headCenterY - 1;
          return `
            <g data-part="eyewear-catEye" fill="none" stroke="${palette.accentPrimary.base}" stroke-width="1.9">
              <path d="M ${(cx - 21).toFixed(1)} ${(y - 5.5).toFixed(1)} Q ${(cx - 11).toFixed(1)} ${(y - 6.5).toFixed(1)} ${(cx - 3.5).toFixed(1)} ${(y - 2).toFixed(1)} Q ${(cx - 5).toFixed(1)} ${(y + 6.5).toFixed(1)} ${(cx - 12.5).toFixed(1)} ${(y + 5.8).toFixed(1)} Q ${(cx - 19.5).toFixed(1)} ${(y + 4).toFixed(1)} ${(cx - 21).toFixed(1)} ${(y - 5.5).toFixed(1)} Z" fill="#FFFFFF" fill-opacity="0.16"/>
              <path d="M ${(cx + 21).toFixed(1)} ${(y - 5.5).toFixed(1)} Q ${(cx + 11).toFixed(1)} ${(y - 6.5).toFixed(1)} ${(cx + 3.5).toFixed(1)} ${(y - 2).toFixed(1)} Q ${(cx + 5).toFixed(1)} ${(y + 6.5).toFixed(1)} ${(cx + 12.5).toFixed(1)} ${(y + 5.8).toFixed(1)} Q ${(cx + 19.5).toFixed(1)} ${(y + 4).toFixed(1)} ${(cx + 21).toFixed(1)} ${(y - 5.5).toFixed(1)} Z" fill="#FFFFFF" fill-opacity="0.16"/>
              <line x1="${(cx - 3.5).toFixed(1)}" y1="${(y - 1.5).toFixed(1)}" x2="${(cx + 3.5).toFixed(1)}" y2="${(y - 1.5).toFixed(1)}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'tintedSun',
    category: 'eyewear',
    label: { en: 'Tinted Sunglasses', zh: '墨镜' },
    styleTags: ['street-tech', 'euro-vintage'],
    slices: [
      {
        plane: 'eyewear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const cx = rig.cx;
          const y = rig.headCenterY - 1;
          return `
            <g data-part="eyewear-sun">
              <rect x="${(cx - 20.5).toFixed(1)}" y="${(y - 6.8).toFixed(1)}" width="17" height="12.5" rx="3.5" fill="#1C1D22" fill-opacity="0.88" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
              <rect x="${(cx + 3.5).toFixed(1)}" y="${(y - 6.8).toFixed(1)}" width="17" height="12.5" rx="3.5" fill="#1C1D22" fill-opacity="0.88" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
              <line x1="${(cx - 3.5).toFixed(1)}" y1="${(y - 2.2).toFixed(1)}" x2="${(cx + 3.5).toFixed(1)}" y2="${(y - 2.2).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.8"/>
              <line x1="${(cx - 17).toFixed(1)}" y1="${(y - 3.2).toFixed(1)}" x2="${(cx - 11).toFixed(1)}" y2="${(y - 3.2).toFixed(1)}" stroke="#FFFFFF" stroke-width="1.1" opacity="0.4"/>
              <line x1="${(cx + 7).toFixed(1)}" y1="${(y - 3.2).toFixed(1)}" x2="${(cx + 13).toFixed(1)}" y2="${(y - 3.2).toFixed(1)}" stroke="#FFFFFF" stroke-width="1.1" opacity="0.4"/>
            </g>
          `;
        },
      },
    ],
  },
];

export const HEADWEAR_PARTS: PartDefinition[] = [
  { id: 'none', category: 'headwear', label: { en: 'None', zh: '无头饰' }, isNone: true, slices: [] },
  {
    id: 'woolBeret',
    category: 'headwear',
    label: { en: 'Wool Beret', zh: '法式贝雷帽' },
    regionTags: ['global-west', 'global-eastasia'],
    styleTags: ['euro-vintage', 'campus-minimal'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-beret">
              <path d="M ${(cx - 28).toFixed(1)} ${(cy - 24).toFixed(1)} C ${(cx - 34).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx - 10).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 48).toFixed(1)} C ${(cx + 35).toFixed(1)} ${(cy - 43).toFixed(1)}, ${(cx + 38).toFixed(1)} ${(cy - 27).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 20).toFixed(1)} Q ${cx} ${(cy - 31).toFixed(1)} ${(cx - 28).toFixed(1)} ${(cy - 24).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(cx + 4).toFixed(1)} ${(cy - 50).toFixed(1)} L ${(cx + 7).toFixed(1)} ${(cy - 56).toFixed(1)}" stroke="${palette.ink}" stroke-width="2" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'baseballCap',
    category: 'headwear',
    label: { en: 'Baseball Cap', zh: '棒球帽' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-cap">
              <path d="M ${(cx - 28).toFixed(1)} ${(cy - 21).toFixed(1)} C ${(cx - 28).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(cx - 30).toFixed(1)} ${(cy - 21).toFixed(1)} Q ${cx} ${(cy - 30).toFixed(1)} ${(cx + 36).toFixed(1)} ${(cy - 18).toFixed(1)} Q ${cx} ${(cy - 13).toFixed(1)} ${(cx - 30).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.dark}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <circle cx="${cx}" cy="${(cy - 33).toFixed(1)}" r="3.5" fill="${palette.accentSecondary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'bucketHat',
    category: 'headwear',
    label: { en: 'Bucket Hat', zh: '渔夫帽' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-bucket">
              <path d="M ${(cx - 25).toFixed(1)} ${(cy - 25).toFixed(1)} L ${(cx - 22).toFixed(1)} ${(cy - 45).toFixed(1)} Q ${cx} ${(cy - 51).toFixed(1)} ${(cx + 22).toFixed(1)} ${(cy - 45).toFixed(1)} L ${(cx + 25).toFixed(1)} ${(cy - 25).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(cx - 42).toFixed(1)} ${(cy - 16).toFixed(1)} Q ${cx} ${(cy - 32).toFixed(1)} ${(cx + 42).toFixed(1)} ${(cy - 16).toFixed(1)} Q ${cx} ${(cy - 22).toFixed(1)} ${(cx - 42).toFixed(1)} ${(cy - 16).toFixed(1)} Z" fill="${palette.accentPrimary.dark}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(cx - 24).toFixed(1)} ${(cy - 29).toFixed(1)} Q ${cx} ${(cy - 33).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy - 29).toFixed(1)}" fill="none" stroke="${palette.accentSecondary.base}" stroke-width="2.5"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'headphones',
    category: 'headwear',
    label: { en: 'Studio Headphones', zh: '头戴监听耳机' },
    styleTags: ['street-tech'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-headphones">
              <path d="M ${(cx - 31).toFixed(1)} ${(cy - 4).toFixed(1)} C ${(cx - 34).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 50).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${palette.accentPrimary.darker}" stroke-width="4.2" stroke-linecap="round"/>
              <rect x="${(cx - 35.5).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="8.5" height="20" rx="4" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.5"/>
              <rect x="${(cx + 27).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="8.5" height="20" rx="4" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.5"/>
              <line x1="${(cx - 31.5).toFixed(1)}" y1="${(cy - 3).toFixed(1)}" x2="${(cx - 31.5).toFixed(1)}" y2="${(cy + 7).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="${(cx + 31.5).toFixed(1)}" y1="${(cy - 3).toFixed(1)}" x2="${(cx + 31.5).toFixed(1)}" y2="${(cy + 7).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.8" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'fishermanBeanie',
    category: 'headwear',
    label: { en: 'Fisherman Beanie', zh: '罗纹瓜皮帽' },
    regionTags: ['global-west', 'global-eastasia', 'cn-north', 'cn-southwest'],
    styleTags: ['street-tech', 'campus-minimal', 'urban-commute'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-beanie">
              <path d="M ${(cx - 27).toFixed(1)} ${(cy - 20).toFixed(1)} C ${(cx - 28).toFixed(1)} ${(cy - 49).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 49).toFixed(1)}, ${(cx + 27).toFixed(1)} ${(cy - 20).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(cx - 29).toFixed(1)} ${(cy - 25).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 29).toFixed(1)} ${(cx + 29).toFixed(1)} ${(cy - 25).toFixed(1)} L ${(cx + 28).toFixed(1)} ${(cy - 14).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 18).toFixed(1)} ${(cx - 28).toFixed(1)} ${(cy - 14).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <line x1="${(cx - 12).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx - 12).toFixed(1)}" y2="${(cy - 16).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.2" opacity="0.7"/>
              <line x1="${cx.toFixed(1)}" y1="${(cy - 27).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy - 17).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.2" opacity="0.7"/>
              <line x1="${(cx + 12).toFixed(1)}" y1="${(cy - 26).toFixed(1)}" x2="${(cx + 12).toFixed(1)}" y2="${(cy - 16).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.2" opacity="0.7"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'capHeadphones',
    category: 'headwear',
    label: { en: 'Cap & Headphones', zh: '鸭舌帽叠戴耳机' },
    regionTags: ['global-west', 'global-eastasia', 'cn-southwest'],
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-cap-headphones">
              <path d="M ${(cx - 28).toFixed(1)} ${(cy - 21).toFixed(1)} C ${(cx - 28).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(cx - 30).toFixed(1)} ${(cy - 21).toFixed(1)} Q ${cx} ${(cy - 30).toFixed(1)} ${(cx + 36).toFixed(1)} ${(cy - 18).toFixed(1)} Q ${cx} ${(cy - 13).toFixed(1)} ${(cx - 30).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.dark}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(cx - 31).toFixed(1)} ${(cy - 4).toFixed(1)} C ${(cx - 34).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="5.2" stroke-linecap="round"/>
              <path d="M ${(cx - 31).toFixed(1)} ${(cy - 4).toFixed(1)} C ${(cx - 34).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 34).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 4).toFixed(1)}" fill="none" stroke="${palette.accentSecondary.base}" stroke-width="2.4" stroke-linecap="round"/>
              <rect x="${(cx - 36).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="9" height="20" rx="4.2" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.6"/>
              <rect x="${(cx + 27).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="9" height="20" rx="4.2" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.6"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'jadeHairpin',
    category: 'headwear',
    label: { en: 'Jade Hairpin', zh: '玉簪发饰' },
    regionTags: ['cn-jiangnan', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-hairpin">
              <line x1="${(cx - 10).toFixed(1)}" y1="${(cy - 33).toFixed(1)}" x2="${(cx + 35).toFixed(1)}" y2="${(cy - 48).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="${(cx + 36).toFixed(1)}" cy="${(cy - 48.5).toFixed(1)}" r="4.5" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.25"/>
              <line x1="${(cx + 36).toFixed(1)}" y1="${(cy - 44).toFixed(1)}" x2="${(cx + 38).toFixed(1)}" y2="${(cy - 33).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="1.8" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'sunStrawHat',
    category: 'headwear',
    label: { en: 'Woven Sun Hat', zh: '竹编遮阳草帽' },
    regionTags: ['cn-lingnan', 'cn-southwest'],
    styleTags: ['euro-vintage', 'new-chinese'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-strawhat">
              <ellipse cx="${cx}" cy="${(cy - 22).toFixed(1)}" rx="46" ry="10.5" fill="#E6D2A2" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(cx - 24).toFixed(1)} ${(cy - 23).toFixed(1)} L ${(cx - 19).toFixed(1)} ${(cy - 43).toFixed(1)} Q ${cx} ${(cy - 48).toFixed(1)} ${(cx + 19).toFixed(1)} ${(cy - 43).toFixed(1)} L ${(cx + 24).toFixed(1)} ${(cy - 23).toFixed(1)} Z" fill="#DFC68E" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(cx - 24).toFixed(1)} ${(cy - 26).toFixed(1)} Q ${cx} ${(cy - 29).toFixed(1)} ${(cx + 24).toFixed(1)} ${(cy - 26).toFixed(1)}" fill="none" stroke="${palette.accentPrimary.base}" stroke-width="3.6"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'tasselHairpin',
    category: 'headwear',
    label: { en: 'Tassel Step Hairpin', zh: '新中式步摇流苏发簪' },
    regionTags: ['cn-jiangnan', 'cn-northwest', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-tassel-pin">
              <line x1="${(cx - 12).toFixed(1)}" y1="${(cy - 34).toFixed(1)}" x2="${(cx + 36).toFixed(1)}" y2="${(cy - 49).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="3" stroke-linecap="round"/>
              <circle cx="${(cx + 36).toFixed(1)}" cy="${(cy - 49).toFixed(1)}" r="4.5" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
              <line x1="${(cx + 36).toFixed(1)}" y1="${(cy - 44).toFixed(1)}" x2="${(cx + 36).toFixed(1)}" y2="${(cy - 22).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
              <path d="M ${(cx + 32.5).toFixed(1)} ${(cy - 22).toFixed(1)} L ${(cx + 39.5).toFixed(1)} ${(cy - 22).toFixed(1)} L ${(cx + 41).toFixed(1)} ${(cy - 6).toFixed(1)} L ${(cx + 31).toFixed(1)} ${(cy - 6).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.15" stroke-linejoin="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'mingHairCrown',
    category: 'headwear',
    label: { en: 'Ming Gold Hair Crown', zh: '明制金丝狄髻发冠' },
    regionTags: ['cn-jiangnan', 'cn-northwest'],
    styleTags: ['ming-hanfu'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-ming-crown">
              <path d="M ${(cx - 16).toFixed(1)} ${(cy - 31).toFixed(1)} C ${(cx - 14).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 16).toFixed(1)} ${(cy - 31).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
              <circle cx="${cx.toFixed(1)}" cy="${(cy - 42).toFixed(1)}" r="4" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.1"/>
              <line x1="${(cx - 24).toFixed(1)}" y1="${(cy - 35).toFixed(1)}" x2="${(cx + 24).toFixed(1)}" y2="${(cy - 35).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="${(cx - 24).toFixed(1)}" cy="${(cy - 35).toFixed(1)}" r="2.8" fill="#FAF8F4" stroke="${palette.ink}" stroke-width="1"/>
              <circle cx="${(cx + 24).toFixed(1)}" cy="${(cy - 35).toFixed(1)}" r="2.8" fill="#FAF8F4" stroke="${palette.ink}" stroke-width="1"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'vintageNewsboyCap',
    category: 'headwear',
    label: { en: 'Vintage Newsboy Cap', zh: '英伦格纹报童帽' },
    regionTags: ['global-west'],
    styleTags: ['euro-vintage'],
    slices: [
      {
        plane: 'headwear',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          return `
            <g data-part="headwear-newsboy">
              <path d="M ${(cx - 31).toFixed(1)} ${(cy - 21).toFixed(1)} C ${(cx - 35).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 35).toFixed(1)} ${(cy - 47).toFixed(1)}, ${(cx + 31).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(cx - 28).toFixed(1)} ${(cy - 21).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 30).toFixed(1)} ${(cx + 31).toFixed(1)} ${(cy - 18).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 14).toFixed(1)} ${(cx - 28).toFixed(1)} ${(cy - 21).toFixed(1)} Z" fill="${palette.accentPrimary.darker}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <circle cx="${cx.toFixed(1)}" cy="${(cy - 41).toFixed(1)}" r="2.5" fill="${palette.accentSecondary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
];

export const NECK_BAG_PARTS: PartDefinition[] = [
  { id: 'none', category: 'neckBag', label: { en: 'None', zh: '无颈饰包袋' }, isNone: true, slices: [] },
  {
    id: 'silkScarf',
    category: 'neckBag',
    label: { en: 'Silk Scarf', zh: '真丝领巾' },
    styleTags: ['euro-vintage', 'urban-commute', 'new-chinese'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const { cx, neckBaseY, neckHalfW } = rig;
          return `
            <g data-part="neck-scarf">
              <path d="M ${(cx - neckHalfW - 4).toFixed(1)} ${(neckBaseY - 2).toFixed(1)} Q ${cx} ${(neckBaseY + 12).toFixed(1)} ${(cx + neckHalfW + 4).toFixed(1)} ${(neckBaseY - 2).toFixed(1)} L ${(cx + neckHalfW + 6).toFixed(1)} ${(neckBaseY + 11).toFixed(1)} Q ${cx} ${(neckBaseY + 23).toFixed(1)} ${(cx - neckHalfW - 6).toFixed(1)} ${(neckBaseY + 11).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.45"/>
              <path d="M ${(cx + 5).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} L ${(cx + 15).toFixed(1)} ${(neckBaseY + 46).toFixed(1)} L ${(cx + 4).toFixed(1)} ${(neckBaseY + 42).toFixed(1)} Z" fill="${palette.accentPrimary.dark}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
              <circle cx="${(cx + 7).toFixed(1)}" cy="${(neckBaseY + 14).toFixed(1)}" r="3.5" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'neckTie',
    category: 'neckBag',
    label: { en: 'Tailored Tie', zh: '绅士领带' },
    styleTags: ['urban-commute', 'euro-vintage', 'campus-minimal'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const { cx, neckBaseY } = rig;
          return `
            <g data-part="neck-tie">
              <polygon points="${cx - 4.5},${neckBaseY + 12} ${cx + 4.5},${neckBaseY + 12} ${cx + 3},${neckBaseY + 21} ${cx - 3},${neckBaseY + 21}" fill="${palette.accentPrimary.dark}" stroke="${palette.ink}" stroke-width="1.25"/>
              <polygon points="${cx - 3},${neckBaseY + 21} ${cx + 3},${neckBaseY + 21} ${cx + 6.5},${neckBaseY + 98} ${cx},${neckBaseY + 110} ${cx - 6.5},${neckBaseY + 98}" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
              <line x1="${(cx - 3.5).toFixed(1)}" y1="${(neckBaseY + 52).toFixed(1)}" x2="${(cx + 4.5).toFixed(1)}" y2="${(neckBaseY + 46).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
              <line x1="${(cx - 4.5).toFixed(1)}" y1="${(neckBaseY + 72).toFixed(1)}" x2="${(cx + 5).toFixed(1)}" y2="${(neckBaseY + 66).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'shoulderTote',
    category: 'neckBag',
    label: { en: 'Shoulder Tote', zh: '皮质托特包' },
    styleTags: ['urban-commute', 'euro-vintage'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const sx = rig.leftShoulder.x + 8;
          const sy = rig.shoulderY + 2;
          const bx = rig.leftShoulder.x - 16;
          const by = rig.hipY + 8;
          return `
            <g data-part="bag-tote">
              <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx - 10).toFixed(1)} ${(rig.chestY + 20).toFixed(1)}, ${(bx + 6).toFixed(1)} ${(by - 28).toFixed(1)}, ${(bx + 6).toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${palette.accentPrimary.darker}" stroke-width="3" stroke-linecap="round"/>
              <path d="M ${(sx + 6).toFixed(1)} ${sy.toFixed(1)} C ${(sx - 2).toFixed(1)} ${(rig.chestY + 24).toFixed(1)}, ${(bx + 22).toFixed(1)} ${(by - 28).toFixed(1)}, ${(bx + 22).toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${palette.accentPrimary.darker}" stroke-width="3" stroke-linecap="round"/>
              <path d="M ${(bx - 6).toFixed(1)} ${by.toFixed(1)} L ${(bx + 36).toFixed(1)} ${by.toFixed(1)} L ${(bx + 32).toFixed(1)} ${(by + 56).toFixed(1)} L ${(bx - 2).toFixed(1)} ${(by + 56).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <line x1="${(bx + 2).toFixed(1)}" y1="${(by + 12).toFixed(1)}" x2="${(bx + 28).toFixed(1)}" y2="${(by + 12).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.8" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'crossbodyBag',
    category: 'neckBag',
    label: { en: 'Crossbody Satchel', zh: '斜挎方包' },
    styleTags: ['street-tech', 'campus-minimal', 'urban-commute', 'euro-vintage'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const sx = rig.rightShoulder.x - 10;
          const bx = rig.cx - rig.hipHalfW - 8;
          const by = rig.hipY + 4;
          return `
            <g data-part="bag-crossbody">
              <line x1="${sx.toFixed(1)}" y1="${(rig.shoulderY + 2).toFixed(1)}" x2="${(bx + 18).toFixed(1)}" y2="${(by + 4).toFixed(1)}" stroke="${palette.accentPrimary.darker}" stroke-width="3.6" stroke-linecap="round"/>
              <rect x="${(bx - 4).toFixed(1)}" y="${by.toFixed(1)}" width="34" height="27" rx="4" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <path d="M ${(bx - 4).toFixed(1)} ${(by + 5).toFixed(1)} L ${(bx + 13).toFixed(1)} ${(by + 15).toFixed(1)} L ${(bx + 30).toFixed(1)} ${(by + 5).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.3"/>
              <circle cx="${(bx + 13).toFixed(1)}" cy="${(by + 15).toFixed(1)}" r="2.2" fill="${palette.accentSecondary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'canvasTote',
    category: 'neckBag',
    label: { en: 'Editorial Canvas Tote', zh: '文艺帆布单肩袋' },
    regionTags: ['cn-jiangnan', 'cn-lingnan', 'cn-southwest', 'global-eastasia'],
    styleTags: ['campus-minimal', 'street-tech'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const sx = rig.leftShoulder.x + 8;
          const sy = rig.shoulderY + 2;
          const bx = rig.leftShoulder.x - 18;
          const by = rig.hipY + 12;
          return `
            <g data-part="bag-canvas-tote">
              <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(bx + 12).toFixed(1)} ${(by - 20).toFixed(1)} ${(bx + 12).toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${palette.accentSecondary.base}" stroke-width="4" stroke-linecap="round"/>
              <path d="M ${(bx - 6).toFixed(1)} ${by.toFixed(1)} L ${(bx + 36).toFixed(1)} ${by.toFixed(1)} L ${(bx + 36).toFixed(1)} ${(by + 58).toFixed(1)} L ${(bx - 6).toFixed(1)} ${(by + 58).toFixed(1)} Z" fill="#F4EFE4" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <rect x="${(bx + 4).toFixed(1)}" y="${(by + 16).toFixed(1)}" width="22" height="26" rx="2" fill="${palette.accentPrimary.base}" opacity="0.22" stroke="${palette.ink}" stroke-width="1.15"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'jadePendant',
    category: 'neckBag',
    label: { en: 'Jade Medallion Cord', zh: '新中式平安扣玉佩挂绳' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-lingnan', 'cn-southwest', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const { cx, neckBaseY, chestY } = rig;
          const py = chestY + 6;
          return `
            <g data-part="neck-jade-pendant">
              <path d="M ${(cx - 10).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${cx.toFixed(1)} ${py.toFixed(1)} L ${(cx + 10).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}" fill="none" stroke="${palette.accentPrimary.darker}" stroke-width="1.8"/>
              <circle cx="${cx.toFixed(1)}" cy="${(py + 6).toFixed(1)}" r="7.5" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.25"/>
              <circle cx="${cx.toFixed(1)}" cy="${(py + 6).toFixed(1)}" r="2.6" fill="#FAF8F4" stroke="${palette.ink}" stroke-width="0.9"/>
              <line x1="${cx.toFixed(1)}" y1="${(py + 13.5).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(py + 29).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="2.4" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'bambooWovenBag',
    category: 'neckBag',
    label: { en: 'Woven Bamboo Bag', zh: '竹编雅致手提小包' },
    regionTags: ['cn-jiangnan', 'cn-lingnan', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'neckBag',
        render: ({ rig, palette }) => {
          const sx = rig.leftShoulder.x + 8;
          const sy = rig.shoulderY + 2;
          const bx = rig.leftShoulder.x - 16;
          const by = rig.hipY + 14;
          return `
            <g data-part="bag-bamboo-woven">
              <line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${(bx + 12).toFixed(1)}" y2="${by.toFixed(1)}" stroke="${palette.accentSecondary.darker}" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M ${(bx + 2).toFixed(1)} ${by.toFixed(1)} A 12 10 0 0 1 ${(bx + 26).toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="#8B6B46" stroke-width="3.2" stroke-linecap="round"/>
              <rect x="${(bx - 4).toFixed(1)}" y="${by.toFixed(1)}" width="36" height="30" rx="5" fill="#DFC68E" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <line x1="${(bx - 3).toFixed(1)}" y1="${(by + 10).toFixed(1)}" x2="${(bx + 31).toFixed(1)}" y2="${(by + 10).toFixed(1)}" stroke="#8B6B46" stroke-width="1.3"/>
              <line x1="${(bx - 3).toFixed(1)}" y1="${(by + 20).toFixed(1)}" x2="${(bx + 31).toFixed(1)}" y2="${(by + 20).toFixed(1)}" stroke="#8B6B46" stroke-width="1.3"/>
              <circle cx="${(bx + 14).toFixed(1)}" cy="${(by + 15).toFixed(1)}" r="3.2" fill="${palette.accentPrimary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
];

export const PROP_PARTS: PartDefinition[] = [
  { id: 'none', category: 'prop', label: { en: 'Empty Hand', zh: '空手' }, isNone: true, slices: [] },
  {
    id: 'coffeeCup',
    category: 'prop',
    label: { en: 'Coffee Cup', zh: '手捧咖啡' },
    styleTags: ['urban-commute', 'campus-minimal', 'euro-vintage', 'street-tech'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-coffee">
              <path d="M ${(x - 10).toFixed(1)} ${(y - 16).toFixed(1)} L ${(x + 10).toFixed(1)} ${(y - 16).toFixed(1)} L ${(x + 7.5).toFixed(1)} ${(y + 15).toFixed(1)} L ${(x - 7.5).toFixed(1)} ${(y + 15).toFixed(1)} Z" fill="#FAF8F4" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <rect x="${(x - 11.5).toFixed(1)}" y="${(y - 21).toFixed(1)}" width="23" height="5.5" rx="2" fill="${palette.accentPrimary.darker}" stroke="${palette.ink}" stroke-width="1.35"/>
              <path d="M ${(x - 9).toFixed(1)} ${(y - 5).toFixed(1)} L ${(x + 9).toFixed(1)} ${(y - 5).toFixed(1)} L ${(x + 8).toFixed(1)} ${(y + 6).toFixed(1)} L ${(x - 8).toFixed(1)} ${(y + 6).toFixed(1)} Z" fill="${palette.accentPrimary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'vintageCamera',
    category: 'prop',
    label: { en: 'Rangefinder Camera', zh: '复古旁轴相机' },
    styleTags: ['euro-vintage', 'street-tech'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-camera">
              <rect x="${(x - 18).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="36" height="24" rx="4" fill="#23252C" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <rect x="${(x - 18).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="36" height="7" rx="2" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
              <circle cx="${(x + 2).toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="7.5" fill="#18191F" stroke="#FAF8F4" stroke-width="1.4"/>
              <circle cx="${(x + 2).toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="3.4" fill="${palette.accentPrimary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'tablet',
    category: 'prop',
    label: { en: 'Studio Tablet', zh: '平板画板' },
    styleTags: ['urban-commute', 'campus-minimal'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-tablet" transform="rotate(-11 ${x.toFixed(1)} ${y.toFixed(1)})">
              <rect x="${(x - 17).toFixed(1)}" y="${(y - 25).toFixed(1)}" width="34" height="46" rx="4" fill="#323640" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <rect x="${(x - 13).toFixed(1)}" y="${(y - 20).toFixed(1)}" width="26" height="36" rx="2" fill="#E8EEF3"/>
              <circle cx="${x.toFixed(1)}" cy="${(y + 18.5).toFixed(1)}" r="1.4" fill="${palette.accentSecondary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'briefcase',
    category: 'prop',
    label: { en: 'Leather Briefcase', zh: '公文手提箱' },
    styleTags: ['urban-commute'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-briefcase">
              <path d="M ${(x - 7).toFixed(1)} ${(y + 4).toFixed(1)} L ${(x - 7).toFixed(1)} ${(y - 4).toFixed(1)} Q ${x.toFixed(1)} ${(y - 8).toFixed(1)} ${(x + 7).toFixed(1)} ${(y - 4).toFixed(1)} L ${(x + 7).toFixed(1)} ${(y + 4).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="2.2"/>
              <rect x="${(x - 24).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="48" height="34" rx="4" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <line x1="${(x - 24).toFixed(1)}" y1="${(y + 16).toFixed(1)}" x2="${(x + 24).toFixed(1)}" y2="${(y + 16).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.35"/>
              <rect x="${(x - 4).toFixed(1)}" y="${(y + 13).toFixed(1)}" width="8" height="6" rx="1.5" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.15"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'umbrella',
    category: 'prop',
    label: { en: 'Long Umbrella', zh: '长柄晴雨伞' },
    styleTags: ['urban-commute', 'euro-vintage'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-umbrella">
              <path d="M ${(x - 3).toFixed(1)} ${(y - 16).toFixed(1)} C ${(x - 3).toFixed(1)} ${(y - 25).toFixed(1)}, ${(x + 9).toFixed(1)} ${(y - 25).toFixed(1)}, ${(x + 9).toFixed(1)} ${(y - 16).toFixed(1)}" fill="none" stroke="${palette.accentSecondary.base}" stroke-width="3.2" stroke-linecap="round"/>
              <line x1="${(x - 3).toFixed(1)}" y1="${(y - 16).toFixed(1)}" x2="${(x + 12).toFixed(1)}" y2="${(rig.soleY - 4).toFixed(1)}" stroke="${palette.ink}" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M ${(x - 2).toFixed(1)} ${(y + 18).toFixed(1)} L ${(x + 8).toFixed(1)} ${(y + 15).toFixed(1)} L ${(x + 13).toFixed(1)} ${(rig.soleY - 22).toFixed(1)} L ${(x + 6).toFixed(1)} ${(rig.soleY - 22).toFixed(1)} Z" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.5" stroke-linejoin="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'botanicalStem',
    category: 'prop',
    label: { en: 'Botanical Bouquet', zh: '手执花束' },
    styleTags: ['euro-vintage', 'campus-minimal', 'ming-hanfu'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-botanical">
              <path d="M ${(x - 2).toFixed(1)} ${(y + 22).toFixed(1)} Q ${(x + 2).toFixed(1)} ${(y - 8).toFixed(1)} ${(x + 10).toFixed(1)} ${(y - 36).toFixed(1)}" fill="none" stroke="#2F5E45" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M ${(x + 1).toFixed(1)} ${(y - 6).toFixed(1)} Q ${(x - 11).toFixed(1)} ${(y - 15).toFixed(1)} ${(x - 6).toFixed(1)} ${(y - 24).toFixed(1)} Q ${(x + 2).toFixed(1)} ${(y - 18).toFixed(1)} ${(x + 1).toFixed(1)} ${(y - 6).toFixed(1)} Z" fill="#3D7254" stroke="${palette.ink}" stroke-width="1.2"/>
              <path d="M ${(x + 5).toFixed(1)} ${(y - 16).toFixed(1)} Q ${(x + 18).toFixed(1)} ${(y - 20).toFixed(1)} ${(x + 15).toFixed(1)} ${(y - 30).toFixed(1)} Q ${(x + 7).toFixed(1)} ${(y - 26).toFixed(1)} ${(x + 5).toFixed(1)} ${(y - 16).toFixed(1)} Z" fill="#3D7254" stroke="${palette.ink}" stroke-width="1.2"/>
              <circle cx="${(x + 10).toFixed(1)}" cy="${(y - 38).toFixed(1)}" r="7.5" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.35"/>
              <circle cx="${(x + 10).toFixed(1)}" cy="${(y - 38).toFixed(1)}" r="2.8" fill="${palette.accentSecondary.base}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'foldingFan',
    category: 'prop',
    label: { en: 'Folding Paper Fan', zh: '雅致竹骨折扇' },
    regionTags: ['cn-jiangnan', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-folding-fan">
              <path d="M ${x.toFixed(1)} ${(y + 6).toFixed(1)} L ${(x - 24).toFixed(1)} ${(y - 24).toFixed(1)} A 34 34 0 0 1 ${(x + 30).toFixed(1)} ${(y - 16).toFixed(1)} Z" fill="#FAF6EB" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <path d="M ${(x - 16).toFixed(1)} ${(y - 14).toFixed(1)} A 22 22 0 0 1 ${(x + 20).toFixed(1)} ${(y - 8).toFixed(1)}" fill="none" stroke="${palette.accentPrimary.base}" stroke-width="3.2" opacity="0.75"/>
              <line x1="${x.toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x - 10).toFixed(1)}" y2="${(y - 24).toFixed(1)}" stroke="#8B6B46" stroke-width="1.15"/>
              <line x1="${x.toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${(y - 27).toFixed(1)}" stroke="#8B6B46" stroke-width="1.15"/>
              <line x1="${x.toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x + 18).toFixed(1)}" y2="${(y - 23).toFixed(1)}" stroke="#8B6B46" stroke-width="1.15"/>
              <line x1="${x.toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x - 2).toFixed(1)}" y2="${(y + 26).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="2" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'milkTeaCup',
    category: 'prop',
    label: { en: 'Iced Milk Tea', zh: '手拿珍珠奶茶' },
    regionTags: ['cn-lingnan', 'cn-southwest', 'cn-jiangnan', 'global-eastasia'],
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-milktea">
              <line x1="${(x + 2).toFixed(1)}" y1="${(y - 29).toFixed(1)}" x2="${(x - 1).toFixed(1)}" y2="${(y + 12).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M ${(x - 10.5).toFixed(1)} ${(y - 16).toFixed(1)} L ${(x + 10.5).toFixed(1)} ${(y - 16).toFixed(1)} L ${(x + 7.5).toFixed(1)} ${(y + 18).toFixed(1)} L ${(x - 7.5).toFixed(1)} ${(y + 18).toFixed(1)} Z" fill="#E8D2B5" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
              <rect x="${(x - 12).toFixed(1)}" y="${(y - 19).toFixed(1)}" width="24" height="4.5" rx="2" fill="#FAF8F4" stroke="${palette.ink}" stroke-width="1.25"/>
              <circle cx="${(x - 3).toFixed(1)}" cy="${(y + 13).toFixed(1)}" r="1.8" fill="#2A1F1D"/>
              <circle cx="${(x + 1.5).toFixed(1)}" cy="${(y + 14.5).toFixed(1)}" r="1.8" fill="#2A1F1D"/>
              <circle cx="${(x + 4).toFixed(1)}" cy="${(y + 11.5).toFixed(1)}" r="1.7" fill="#2A1F1D"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'teaThermos',
    category: 'prop',
    label: { en: 'Tea Tumbler', zh: '随行保温茶杯' },
    regionTags: ['cn-north', 'cn-northwest'],
    styleTags: ['new-chinese', 'street-tech'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-thermos">
              <rect x="${(x - 8.5).toFixed(1)}" y="${(y - 18).toFixed(1)}" width="17" height="38" rx="4" fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}"/>
              <rect x="${(x - 9.5).toFixed(1)}" y="${(y - 23).toFixed(1)}" width="19" height="6.5" rx="2.5" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.35"/>
              <line x1="${(x - 6).toFixed(1)}" y1="${(y - 5).toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${(y - 5).toFixed(1)}" stroke="${palette.accentSecondary.base}" stroke-width="1.6"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'roundSilkFan',
    category: 'prop',
    label: { en: 'Silk Tuanshan Fan', zh: '流苏真丝团扇' },
    regionTags: ['cn-jiangnan', 'cn-southwest', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-tuanshan">
              <circle cx="${(x + 4).toFixed(1)}" cy="${(y - 24).toFixed(1)}" r="22" fill="#FAF6EB" stroke="${palette.accentSecondary.base}" stroke-width="2.4"/>
              <circle cx="${(x + 4).toFixed(1)}" cy="${(y - 24).toFixed(1)}" r="22" fill="none" stroke="${palette.ink}" stroke-width="1.15"/>
              <path d="M ${(x - 10).toFixed(1)} ${(y - 18).toFixed(1)} Q ${(x + 4).toFixed(1)} ${(y - 32).toFixed(1)} ${(x + 17).toFixed(1)} ${(y - 22).toFixed(1)}" fill="none" stroke="${palette.accentPrimary.base}" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="${(x + 12).toFixed(1)}" cy="${(y - 30).toFixed(1)}" r="3.2" fill="${palette.accentPrimary.base}" opacity="0.85"/>
              <line x1="${(x + 4).toFixed(1)}" y1="${(y - 2).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 16).toFixed(1)}" stroke="#8B6B46" stroke-width="2.8" stroke-linecap="round"/>
              <line x1="${x.toFixed(1)}" y1="${(y + 16).toFixed(1)}" x2="${(x - 2).toFixed(1)}" y2="${(y + 34).toFixed(1)}" stroke="${palette.accentPrimary.base}" stroke-width="2.8" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'oilPaperUmbrella',
    category: 'prop',
    label: { en: 'Oil-Paper Umbrella', zh: '江南青竹油纸伞' },
    regionTags: ['cn-jiangnan', 'cn-southwest', 'cn-lingnan'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'prop',
        render: ({ rig, palette }) => {
          if (rig.rightHandMode !== 'grip') return '';
          const { x, y } = rig.rightWrist;
          return `
            <g data-part="prop-oilpaper">
              <line x1="${(x - 2).toFixed(1)}" y1="${(y - 22).toFixed(1)}" x2="${(x + 12).toFixed(1)}" y2="${(rig.soleY - 4).toFixed(1)}" stroke="#8B6B46" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="${(x - 2).toFixed(1)}" cy="${(y - 23).toFixed(1)}" r="3.5" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
              <path d="M ${(x - 5).toFixed(1)} ${(y + 10).toFixed(1)} L ${(x + 9).toFixed(1)} ${(y + 7).toFixed(1)} L ${(x + 14).toFixed(1)} ${(rig.soleY - 26).toFixed(1)} L ${(x + 5).toFixed(1)} ${(rig.soleY - 26).toFixed(1)} Z" fill="#FAF6EB" stroke="${palette.ink}" stroke-width="1.45" stroke-linejoin="round"/>
              <path d="M ${(x + 1).toFixed(1)} ${(y + 42).toFixed(1)} L ${(x + 10).toFixed(1)} ${(y + 40).toFixed(1)} L ${(x + 11).toFixed(1)} ${(y + 62).toFixed(1)} L ${(x + 2).toFixed(1)} ${(y + 64).toFixed(1)} Z" fill="${palette.accentPrimary.base}" opacity="0.82"/>
            </g>
          `;
        },
      },
    ],
  },
];
