import React, { useMemo, useState } from 'react';
import { Scissors, Sliders, UserRound } from 'lucide-react';
import {
  getDiceBearStyleSchema,
  type DiceBearStyleId,
  type ExternalTraitDescriptor,
  type ExternalTraitGroup,
} from '../lib/dicebear/adapter';
import { useI18n } from '../hooks/useI18n';
import type { Locale, LocalizedText } from '../types/i18n';
import type { AtelierPinConfig, ExternalTraitsMap } from '../types/portrait';
import {
  StudioChipList,
  StudioColorSwatches,
  StudioTraitSection,
} from './StudioTraitSection';

interface ExternalTraitInspectorProps {
  styleId: DiceBearStyleId;
  licenseNote: string;
  traits: ExternalTraitsMap;
  resolvedTraits: Record<string, string | undefined>;
  atelierPins: AtelierPinConfig;
  headTilt: number;
  onUpdateTraits: (patch: Record<string, ExternalTraitsMap[string] | undefined>) => void;
  onUpdateHeadTilt: (angle: number) => void;
  onTogglePin: (key: keyof AtelierPinConfig) => void;
  onClearPins: () => void;
}

type InspectorTabKey = 'face' | 'hair' | 'styling';

const TRAIT_LABELS: Record<string, LocalizedText> = {
  head: { en: 'Head & Silhouette', zh: '头部轮廓 / 发型' },
  face: { en: 'Facial Expression', zh: '表情与五官' },
  baseColor: { en: 'Skin Tone', zh: '肤色基调' },
  ears: { en: 'Ear Shape', zh: '耳部轮廓' },
  eyes: { en: 'Eyes & Gaze', zh: '眼型与神态' },
  eyebrows: { en: 'Eyebrows', zh: '眉形弧度' },
  brows: { en: 'Eyebrows', zh: '眉形弧度' },
  eyeShadowColor: { en: 'Eye Shadow', zh: '眼影色调' },
  nose: { en: 'Nose', zh: '鼻部线条' },
  mouth: { en: 'Mouth & Expression', zh: '唇部情绪' },
  lips: { en: 'Mouth & Lips', zh: '唇形与表情' },
  cheek: { en: 'Blush & Freckles', zh: '颊彩与雀斑' },
  freckles: { en: 'Freckles', zh: '自然雀斑' },
  beard: { en: 'Beard', zh: '胡须造型' },
  facialHair: { en: 'Facial Hair', zh: '胡须造型' },
  skinColor: { en: 'Skin Tone', zh: '肤色基调' },
  inkColor: { en: 'Ink Contour', zh: '描边墨色' },
  hair: { en: 'Hairstyle', zh: '发型剪裁' },
  hairColor: { en: 'Hair Pigment', zh: '发色' },
  headContrastColor: { en: 'Hair & Trim Pigment', zh: '发色与头饰色调' },
  clothing: { en: 'Outfit', zh: '服装款式' },
  clothingColor: { en: 'Garment Color', zh: '服饰主色' },
  body: { en: 'Outfit Silhouette', zh: '服饰廓形' },
  bodyIcon: { en: 'Chest Emblem', zh: '胸口徽章' },
  shirt: { en: 'Collar & Top', zh: '衣领与上装' },
  shirtColor: { en: 'Shirt Color', zh: '上装色调' },
  hairAccessories: { en: 'Hair Accessories', zh: '发饰点缀' },
  glasses: { en: 'Eyewear', zh: '眼镜造型' },
  glassesColor: { en: 'Frame Color', zh: '镜框颜色' },
  earrings: { en: 'Ear Jewelry', zh: '耳饰' },
  earringColor: { en: 'Earring Color', zh: '耳饰色调' },
  accessories: { en: 'Accessories & Headwear', zh: '帽饰与配饰' },
  accessoryColor: { en: 'Accessory Color', zh: '配饰点缀色' },
  gesture: { en: 'Hand Gesture', zh: '手势姿态' },
  mask: { en: 'Face Mask', zh: '面罩配饰' },
};

const OPTION_LABELS_ZH: Record<string, string> = {
  // Notion Color clothing
  crewneck: '圆领卫衣',
  collarShirt: '翻领衬衫',
  turtleneck: '高领针织',
  cardigan: '针织开衫',
  hoodie: '连帽卫衣',
  stripedTee: '海魂条纹衫',
  vneck: 'V 领毛衣',
  overall: '背带工装',
  // Notion Color hair
  curlyCrop: '微卷短发',
  neatPart: '利落偏分',
  bobCut: '法式波波头',
  longFlow: '柔顺长直发',
  highBun: '高丸子头',
  messyFringe: '空气感刘海',
  wolfMullet: '层次狼尾',
  slickBack: '复古背头',
  twinBuns: '双丸子头',
  buzzMinimal: '极简寸头',
  // Notion Color eyes / brows / nose / mouth / cheek
  calmDots: '宁静豆眼',
  gentleSmile: '温润微笑',
  sparkleOval: '星芒圆瞳',
  sideGlance: '侧目灵动',
  relaxedLids: '慵懒半阖',
  wink: '俏皮眨眼',
  wideCurious: '好奇圆眼',
  naturalArc: '自然弯眉',
  raisedCurious: '微挑灵眉',
  straightCalm: '沉静平眉',
  thickEditorial: '画报浓眉',
  softTilt: '柔斜轻眉',
  notionHook: '经典勾鼻',
  minimalCurve: '极简弧鼻',
  buttonDot: '小巧鼻尖',
  straightLine: '利落直鼻',
  rounded: '柔和圆鼻',
  openLaugh: '开怀大笑',
  smirk: '自信挑笑',
  calmLine: '沉静平唇',
  catSmile: '猫系笑颜',
  wideGrin: '灿烂露齿笑',
  none: '素净面庞',
  rosy: '粉润腮红',
  freckles: '雀斑点缀',
  warmGlow: '暖杏颊彩',
  // Notion Color eyewear & accessories
  roundWire: '细圆金属框',
  squareTortoise: '方框玳瑁镜',
  ovalVintage: '复古椭圆框',
  halfRim: '半框斯文镜',
  tintedSun: '茶色墨镜',
  aviator: '飞行员镜',
  pearlStuds: '珍珠耳钉',
  hoopEarrings: '极简耳环',
  beret: '法式贝雷帽',
  beanie: '针织冷帽',
  headphones: '头戴耳机',
  headband: '复古发箍',
  // Notionists icons & gestures
  electric: '闪电徽章',
  saturn: '土星徽章',
  galaxy: '星系徽章',
  waveLongArms: '热情挥手',
  waveLongArm: '单手挥手',
  waveOkLongArms: 'OK 手势',
  wavePointLongArms: '挥手指引',
  pointLongArm: '指向前方',
  okLongArm: '单手 OK',
  ok: '轻巧 OK',
  hand: '打招呼',
  handPhone: '手持电话',
  point: '轻指',
  // Micah traits
  attached: '贴合耳垂',
  detached: '舒展耳垂',
  up: '上扬眉',
  down: '沉稳眉',
  eyelashesUp: '卷翘睫毛',
  eyelashesDown: '柔和睫毛',
  eyes: '标准明眸',
  round: '圆框 / 圆瞳',
  eyesShadow: '眼影深邃',
  smiling: '笑眼盈盈',
  smilingShadow: '笑眼带影',
  curve: '弧形鼻',
  pointed: '挺括鼻',
  tound: '小巧圆鼻',
  surprised: '惊喜微张',
  laughing: '爽朗大笑',
  nervous: '抿唇微紧',
  smile: '明快微笑',
  sad: '沉思微抿',
  pucker: '俏皮嘟唇',
  frown: '专注严肃',
  smirkMicah: '自信浅笑',
  open: '开领衬衫',
  crew: '圆领 T 恤',
  collared: '翻领上装',
  square: '方框镜',
  hoop: '金属圆环',
  stud: '极简耳钉',
  beard: '络腮胡',
  scruff: '轻胡茬',
  fonze: '复古油头',
  mrT: '摩霍克短发',
  dougFunny: '利落短碎',
  mrClean: '极简光洁',
  dannyPhantom: '蓬松前翘',
  full: '丰盈卷发',
  turban: '裹头巾',
  pixie: '精灵短发',
};

function formatOptionLabel(raw: string, locale: Locale): string {
  if (locale === 'zh' && OPTION_LABELS_ZH[raw]) {
    return OPTION_LABELS_ZH[raw];
  }
  const variantMatch = raw.match(/^variant(\d+)$/i);
  if (variantMatch) {
    const num = Number.parseInt(variantMatch[1], 10);
    return locale === 'zh'
      ? `样式 ${String(num).padStart(2, '0')}`
      : `Style ${String(num).padStart(2, '0')}`;
  }
  const happyMatch = raw.match(/^happy(\d+)$/i);
  if (happyMatch) {
    return locale === 'zh' ? `笑意 ${happyMatch[1]}` : `Smile ${happyMatch[1]}`;
  }
  const sadMatch = raw.match(/^sad(\d+)$/i);
  if (sadMatch) {
    return locale === 'zh' ? `沉思 ${sadMatch[1]}` : `Calm ${sadMatch[1]}`;
  }
  return raw
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/(\D)(\d+)/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());
}

function pinKeyForGroup(group: ExternalTraitGroup): keyof AtelierPinConfig | null {
  switch (group) {
    case 'hair':
      return 'pinHair';
    case 'wardrobe':
      return 'pinWardrobe';
    case 'accessories':
      return 'pinAccessories';
    default:
      return null;
  }
}

export const ExternalTraitInspector: React.FC<ExternalTraitInspectorProps> = ({
  styleId,
  licenseNote,
  traits,
  resolvedTraits,
  atelierPins,
  headTilt,
  onUpdateTraits,
  onUpdateHeadTilt,
  onTogglePin,
  onClearPins,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.atelier;
  const [activeTab, setActiveTab] = useState<InspectorTabKey>('face');

  const descriptors = useMemo(() => getDiceBearStyleSchema(styleId), [styleId]);

  const grouped = useMemo(() => {
    const face = descriptors.filter((d) => d.group === 'face');
    const hair = descriptors.filter((d) => d.group === 'hair');
    const styling = descriptors.filter(
      (d) => d.group === 'wardrobe' || d.group === 'accessories'
    );
    return { face, hair, styling };
  }, [descriptors]);

  const pinLabels = useMemo(
    () => ({
      aria: m.pinToggleAria,
      pinned: m.pinnedLabel,
      unpinned: m.unpinnedLabel,
    }),
    [m.pinToggleAria, m.pinnedLabel, m.unpinnedLabel]
  );

  const pinnedCount = useMemo(
    () =>
      [atelierPins.pinHair, atelierPins.pinWardrobe, atelierPins.pinAccessories].filter(Boolean)
        .length,
    [atelierPins]
  );

  const tabs: Array<{
    key: InspectorTabKey;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'face', label: locale === 'zh' ? '面部与肤色' : 'Face & Skin', Icon: UserRound },
    { key: 'hair', label: locale === 'zh' ? '发型与发色' : 'Hair', Icon: Scissors },
    { key: 'styling', label: locale === 'zh' ? '服饰与配饰' : 'Styling & Props', Icon: Sliders },
  ];

  const activeDescriptors = grouped[activeTab];

  const renderDescriptor = (desc: ExternalTraitDescriptor) => {
    const label =
      styleId === 'open-peeps' && desc.key === 'head'
        ? locale === 'zh'
          ? '发型与帽饰'
          : 'Hair & Headwear'
        : TRAIT_LABELS[desc.key]?.[locale] ?? desc.key;

    const pinKey = desc.isIdentityTrait ? null : pinKeyForGroup(desc.group);
    const isPinned = pinKey ? atelierPins[pinKey] : false;

    const explicitVal = traits[desc.key];
    const hasManualOverride =
      explicitVal !== undefined ||
      (desc.optionalProbabilityKey !== undefined &&
        traits[desc.optionalProbabilityKey] !== undefined);

    const activeVal =
      Array.isArray(explicitVal) && explicitVal.length > 0
        ? String(explicitVal[0]).replace(/^#/, '')
        : resolvedTraits[desc.key]?.replace(/^#/, '');

    const probDisabled =
      desc.optionalProbabilityKey !== undefined &&
      traits[desc.optionalProbabilityKey] === 0;

    const activeLabel =
      desc.kind === 'color'
        ? activeVal
          ? `#${activeVal.toUpperCase()}`
          : ''
        : probDisabled || !activeVal || activeVal === 'none'
          ? locale === 'zh'
            ? '无'
            : 'None'
          : formatOptionLabel(activeVal, locale);

    return (
      <StudioTraitSection
        key={desc.key}
        title={label}
        activeLabel={activeLabel}
        isOverridden={hasManualOverride}
        resetLabel={locale === 'zh' ? '随种子' : 'Follow seed'}
        onResetToSeed={() => {
          const patch: Record<string, ExternalTraitsMap[string] | undefined> = {
            [desc.key]: undefined,
          };
          if (desc.optionalProbabilityKey) {
            patch[desc.optionalProbabilityKey] = undefined;
          }
          onUpdateTraits(patch);
        }}
        pinned={isPinned}
        onTogglePin={pinKey ? () => onTogglePin(pinKey) : undefined}
        pinLabels={pinKey ? pinLabels : undefined}
      >
        {desc.kind === 'color' ? (
          <StudioColorSwatches
            colors={desc.options}
            selectedHex={activeVal ?? ''}
            label={label}
            onSelect={(clean) => onUpdateTraits({ [desc.key]: [clean] })}
          />
        ) : (
          <StudioChipList
            maxHeightClass="max-h-48"
            options={[
              ...(desc.optionalProbabilityKey
                ? [{ id: '__none__', label: locale === 'zh' ? '无' : 'None' }]
                : []),
              ...desc.options.map((opt) => ({
                id: opt,
                label: formatOptionLabel(opt, locale),
              })),
            ]}
            selectedId={probDisabled || !activeVal || activeVal === 'none' ? '__none__' : activeVal}
            onSelect={(selected) => {
              if (selected === '__none__' && desc.optionalProbabilityKey) {
                onUpdateTraits({ [desc.key]: undefined, [desc.optionalProbabilityKey]: 0 });
                return;
              }
              const patch: Record<string, ExternalTraitsMap[string] | undefined> = {
                [desc.key]: [selected],
              };
              if (desc.optionalProbabilityKey) {
                patch[desc.optionalProbabilityKey] = 100;
              }
              onUpdateTraits(patch);
            }}
          />
        )}
      </StudioTraitSection>
    );
  };

  return (
    <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
      {/* Unified Editorial Underline Tab Header */}
      <div
        role="tablist"
        aria-label={locale === 'zh' ? '外置风格参数' : 'Plugin style traits'}
        className="flex items-center gap-1 overflow-x-auto border-b border-[var(--paper-rule)] px-4 pt-2"
      >
        {tabs.map(({ key, label, Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(key)}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-[var(--ink-primary)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--accent-vermilion)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Quiet Plugin Attribution & Optional Pin Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 px-5 py-2 text-[11px] text-[var(--ink-muted)]">
        <span>{licenseNote}</span>
        {pinnedCount > 0 && (
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <span>{m.pinnedStatusTemplate.replace('{count}', String(pinnedCount))}</span>
            <button
              type="button"
              onClick={onClearPins}
              className="font-medium text-[var(--accent-vermilion)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 hover:text-[var(--ink-primary)] whitespace-nowrap"
            >
              {m.clearPins}
            </button>
          </div>
        )}
      </div>

      <div className="p-5 space-y-5">
        {activeDescriptors.map(renderDescriptor)}

        {activeTab === 'styling' && (
          <div className="border-t border-[var(--paper-rule)] pt-4">
            <label className="block">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[var(--ink-primary)]">{m.sliders.headTilt}</span>
                <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                  {headTilt > 0 ? '+' : ''}
                  {headTilt}°
                </span>
              </div>
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={headTilt}
                onChange={(e) => onUpdateHeadTilt(Number.parseInt(e.target.value, 10))}
                className="w-full accent-[var(--accent-vermilion)]"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
