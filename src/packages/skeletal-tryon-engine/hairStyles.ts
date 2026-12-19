import { resolvePalette } from '../character-engine/core/colorizer';
import { HAIR_PARTS } from '../character-engine/renderers/editorial/hairParts';
import { HEAD_SHAPE_PARTS } from '../character-engine/renderers/editorial/headParts';
import type {
  FigureCharacter,
  LayerRenderContext,
  PartDefinition,
  SolvedAnatomyRig,
} from '../character-engine/types';
import type { HairStyleCategory, LocalizedText, TryOnHairId } from './types';

function f(n: number): string {
  return n.toFixed(1);
}

function makeCoutureHairPart(
  id: TryOnHairId,
  label: LocalizedText,
  backFn: ((ctx: LayerRenderContext) => string) | null,
  frontFn: (ctx: LayerRenderContext) => string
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
    slices,
  };
}

/**
 * 9 款高定扩展秀场与新中式发型切片库（不侵入修改 character-engine，遵循同一 editorial 矢量与色调规范）
 * - hairBack：挂载于后层（被颈部/圆肩/立领/衣身自然遮挡）
 * - hairFront：挂载于前额与双鬓上方，精准贴合面部轮廓与头部微倾变换
 */
export const COUTURE_TRYON_HAIR_PARTS: PartDefinition[] = [
  // 1. 高定芭蕾高盘发（Ballet High Chignon）— 露全颈与锁骨，极适配立领/一字领/抹胸礼服
  makeCoutureHairPart(
    'highChignon',
    { zh: '高定芭蕾高盘发', en: 'Ballet High Bun' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="highChignon-back">
          <ellipse cx="${f(cx)}" cy="${f(cy - 53)}" rx="15.5" ry="12.5"
                   fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
          <path d="M ${f(cx - 12)} ${f(cy - 55)} Q ${f(cx)} ${f(cy - 63)} ${f(cx + 12)} ${f(cy - 55)}"
                fill="none" stroke="${palette.hair.base}" stroke-width="1.4" opacity="0.7"/>
          <path d="M ${f(cx - 10)} ${f(cy - 59)} Q ${f(cx)} ${f(cy - 64)} ${f(cx + 9)} ${f(cy - 58)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
        </g>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="highChignon-front">
          <path d="M ${f(cx - 27.5)} ${f(cy - 2)}
                   C ${f(cx - 31)} ${f(cy - 30)}, ${f(cx - 16)} ${f(cy - 43)}, ${f(cx)} ${f(cy - 42)}
                   C ${f(cx + 16)} ${f(cy - 43)}, ${f(cx + 31)} ${f(cy - 30)}, ${f(cx + 27.5)} ${f(cy - 2)}
                   C ${f(cx + 23)} ${f(cy - 17)}, ${f(cx + 13)} ${f(cy - 25)}, ${f(cx)} ${f(cy - 25)}
                   C ${f(cx - 13)} ${f(cy - 25)}, ${f(cx - 23)} ${f(cy - 17)}, ${f(cx - 27.5)} ${f(cy - 2)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx - 15)} ${f(cy - 33)} Q ${f(cx)} ${f(cy - 38)} ${f(cx + 15)} ${f(cy - 33)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.35" stroke-linecap="round" opacity="0.5"/>
        </g>
      `;
    }
  ),

  // 2. 秀场湿发大背头（Runway Slick Wet Back）— 高级时装 T 台标志性大女主气场造型
  makeCoutureHairPart(
    'slickWetBack',
    { zh: '秀场湿发大背头', en: 'Runway Slick-Back' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${f(cx - 26)} ${f(cy + 4)}
                 C ${f(cx - 28)} ${f(cy + 24)}, ${f(cx - 22)} ${f(cy + 40)}, ${f(cx - 15)} ${f(cy + 44)}
                 Q ${f(cx)} ${f(cy + 47)} ${f(cx + 15)} ${f(cy + 44)}
                 C ${f(cx + 22)} ${f(cy + 40)}, ${f(cx + 28)} ${f(cy + 24)}, ${f(cx + 26)} ${f(cy + 4)} Z"
              fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="slickWetBack-front">
          <path d="M ${f(cx - 27)} ${f(cy - 4)}
                   C ${f(cx - 29)} ${f(cy - 30)}, ${f(cx - 16)} ${f(cy - 45)}, ${f(cx)} ${f(cy - 45)}
                   C ${f(cx + 16)} ${f(cy - 45)}, ${f(cx + 29)} ${f(cy - 30)}, ${f(cx + 27)} ${f(cy - 4)}
                   C ${f(cx + 24)} ${f(cy - 18)}, ${f(cx + 17)} ${f(cy - 26)}, ${f(cx + 8)} ${f(cy - 27)}
                   Q ${f(cx)} ${f(cy - 25.5)} ${f(cx - 8)} ${f(cy - 27)}
                   C ${f(cx - 17)} ${f(cy - 26)}, ${f(cx - 24)} ${f(cy - 18)}, ${f(cx - 27)} ${f(cy - 4)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <!-- 湿发油亮梳痕光泽线 -->
          <path d="M ${f(cx - 14)} ${f(cy - 31)} Q ${f(cx - 11)} ${f(cy - 39)} ${f(cx - 8)} ${f(cy - 42)}
                   M ${f(cx)} ${f(cy - 29)} Q ${f(cx)} ${f(cy - 38)} ${f(cx)} ${f(cy - 43)}
                   M ${f(cx + 14)} ${f(cy - 31)} Q ${f(cx + 11)} ${f(cy - 39)} ${f(cx + 8)} ${f(cy - 42)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
        </g>
      `;
    }
  ),

  // 3. 姬发式公主切长直（Hime Cut Sleek）— 新中式与先锋高定极佳搭档
  makeCoutureHairPart(
    'himeCutLong',
    { zh: '姬发式公主切', en: 'Hime Cut Sleek' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${f(cx - 33)} ${f(cy - 18)}
                 C ${f(cx - 39)} ${f(cy + 36)}, ${f(cx - 41)} ${f(cy + 104)}, ${f(cx - 32)} ${f(cy + 148)}
                 Q ${f(cx)} ${f(cy + 156)} ${f(cx + 32)} ${f(cy + 148)}
                 C ${f(cx + 41)} ${f(cy + 104)}, ${f(cx + 39)} ${f(cy + 36)}, ${f(cx + 33)} ${f(cy - 18)} Z"
              fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="himeCutLong-front">
          <!-- 齐眉顶发 + 利落两颊直切发片 -->
          <path d="M ${f(cx - 30)} ${f(cy - 10)}
                   C ${f(cx - 33)} ${f(cy - 30)}, ${f(cx - 18)} ${f(cy - 44)}, ${f(cx)} ${f(cy - 43)}
                   C ${f(cx + 18)} ${f(cy - 44)}, ${f(cx + 33)} ${f(cy - 30)}, ${f(cx + 30)} ${f(cy - 10)}
                   L ${f(cx + 30)} ${f(cy + 29)}
                   L ${f(cx + 21)} ${f(cy + 29)}
                   L ${f(cx + 21)} ${f(cy - 14)}
                   Q ${f(cx)} ${f(cy - 15)} ${f(cx - 21)} ${f(cy - 14)}
                   L ${f(cx - 21)} ${f(cy + 29)}
                   L ${f(cx - 30)} ${f(cy + 29)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx - 17)} ${f(cy - 31)} Q ${f(cx)} ${f(cy - 37)} ${f(cx + 17)} ${f(cy - 31)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.4" stroke-linecap="round" opacity="0.52"/>
        </g>
      `;
    }
  ),

  // 4. 复古手推波纹短发（1920s Finger Wave Bob）— 海派旗袍、天鹅绒晚装与复古套装灵魂发型
  makeCoutureHairPart(
    'vintageWaveBob',
    { zh: '复古手推波纹', en: 'Finger Wave Bob' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${f(cx - 31)} ${f(cy - 14)}
                 C ${f(cx - 36)} ${f(cy + 8)}, ${f(cx - 33)} ${f(cy + 28)}, ${f(cx - 26)} ${f(cy + 40)}
                 Q ${f(cx - 18)} ${f(cy + 47)} ${f(cx)} ${f(cy + 45)}
                 Q ${f(cx + 18)} ${f(cy + 47)} ${f(cx + 26)} ${f(cy + 40)}
                 C ${f(cx + 33)} ${f(cy + 28)}, ${f(cx + 36)} ${f(cy + 8)}, ${f(cx + 31)} ${f(cy - 14)} Z"
              fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="vintageWaveBob-front">
          <path d="M ${f(cx - 29)} ${f(cy + 15)}
                   C ${f(cx - 34)} ${f(cy - 4)}, ${f(cx - 34)} ${f(cy - 28)}, ${f(cx - 12)} ${f(cy - 41)}
                   C ${f(cx + 6)} ${f(cy - 45)}, ${f(cx + 26)} ${f(cy - 37)}, ${f(cx + 31)} ${f(cy - 16)}
                   C ${f(cx + 34)} ${f(cy - 2)}, ${f(cx + 30)} ${f(cy + 10)}, ${f(cx + 27)} ${f(cy + 22)}
                   C ${f(cx + 24)} ${f(cy + 6)}, ${f(cx + 28)} ${f(cy - 8)}, ${f(cx + 21)} ${f(cy - 19)}
                   C ${f(cx + 11)} ${f(cy - 15)}, ${f(cx - 1)} ${f(cy - 26)}, ${f(cx - 14)} ${f(cy - 20)}
                   C ${f(cx - 22)} ${f(cy - 16)}, ${f(cx - 21)} ${f(cy + 2)}, ${f(cx - 29)} ${f(cy + 15)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <!-- 手推 S 波浪高光棱线 -->
          <path d="M ${f(cx - 18)} ${f(cy - 29)} Q ${f(cx - 4)} ${f(cy - 36)} ${f(cx + 12)} ${f(cy - 27)}
                   M ${f(cx + 20)} ${f(cy - 16)} Q ${f(cx + 29)} ${f(cy - 8)} ${f(cx + 25)} ${f(cy + 4)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
        </g>
      `;
    }
  ),

  // 5. 偏分好莱坞大卷（Side-Swept Hollywood Glam）— 非对称单肩/红毯晚装绝配（配合胸前披肩发切片）
  makeCoutureHairPart(
    'sideSweptGlam',
    { zh: '偏分好莱坞大卷', en: 'Hollywood Glam Waves' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${f(cx - 29)} ${f(cy - 16)}
                 C ${f(cx - 34)} ${f(cy + 10)}, ${f(cx - 29)} ${f(cy + 36)}, ${f(cx - 22)} ${f(cy + 58)}
                 C ${f(cx - 8)} ${f(cy + 94)}, ${f(cx + 12)} ${f(cy + 114)}, ${f(cx + 30)} ${f(cy + 122)}
                 C ${f(cx + 48)} ${f(cy + 114)}, ${f(cx + 52)} ${f(cy + 86)}, ${f(cx + 42)} ${f(cy + 62)}
                 C ${f(cx + 50)} ${f(cy + 34)}, ${f(cx + 44)} ${f(cy + 4)}, ${f(cx + 34)} ${f(cy - 18)} Z"
              fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="sideSweptGlam-front">
          <path d="M ${f(cx - 27)} ${f(cy - 1)}
                   C ${f(cx - 32)} ${f(cy - 29)}, ${f(cx - 17)} ${f(cy - 44)}, ${f(cx + 3)} ${f(cy - 43)}
                   C ${f(cx + 22)} ${f(cy - 43)}, ${f(cx + 36)} ${f(cy - 26)}, ${f(cx + 33)} ${f(cy + 12)}
                   C ${f(cx + 30)} ${f(cy - 6)}, ${f(cx + 21)} ${f(cy - 18)}, ${f(cx + 10)} ${f(cy - 22)}
                   C ${f(cx - 8)} ${f(cy - 14)}, ${f(cx - 20)} ${f(cy - 13)}, ${f(cx - 27)} ${f(cy - 1)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx - 14)} ${f(cy - 32)} Q ${f(cx + 4)} ${f(cy - 38)} ${f(cx + 22)} ${f(cy - 28)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.35" stroke-linecap="round" opacity="0.55"/>
        </g>
      `;
    }
  ),

  // 6. 丝带半扎公主头（Silk Ribbon Half-Up）— 顶部丝带蝴蝶结明确露出，浪漫纱裙与新中式温婉造型
  makeCoutureHairPart(
    'halfUpRibbon',
    { zh: '丝带半扎长卷', en: 'Silk Ribbon Half-Up' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="halfUpRibbon-back">
          <path d="M ${f(cx - 33)} ${f(cy - 16)}
                   C ${f(cx - 42)} ${f(cy + 22)}, ${f(cx - 41)} ${f(cy + 68)}, ${f(cx - 30)} ${f(cy + 114)}
                   Q ${f(cx)} ${f(cy + 124)} ${f(cx + 30)} ${f(cy + 114)}
                   C ${f(cx + 41)} ${f(cy + 68)}, ${f(cx + 42)} ${f(cy + 22)}, ${f(cx + 33)} ${f(cy - 16)} Z"
                fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <!-- 顶部高定丝带蝴蝶结（居于头顶曲线上方清晰可见） -->
          <path d="M ${f(cx - 2)} ${f(cy - 46)} C ${f(cx - 19)} ${f(cy - 58)}, ${f(cx - 23)} ${f(cy - 39)}, ${f(cx - 2)} ${f(cy - 44)}
                   M ${f(cx + 2)} ${f(cy - 46)} C ${f(cx + 19)} ${f(cy - 58)}, ${f(cx + 23)} ${f(cy - 39)}, ${f(cx + 2)} ${f(cy - 44)}"
                fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M ${f(cx - 3)} ${f(cy - 44)} Q ${f(cx - 14)} ${f(cy - 32)} ${f(cx - 20)} ${f(cy - 20)}
                   M ${f(cx + 3)} ${f(cy - 44)} Q ${f(cx + 14)} ${f(cy - 32)} ${f(cx + 20)} ${f(cy - 20)}"
                fill="none" stroke="${palette.accentPrimary.base}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="${f(cx)}" cy="${f(cy - 45)}" r="3.2" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="1.05"/>
        </g>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="halfUpRibbon-front">
          <path d="M ${f(cx - 29)} ${f(cy + 9)}
                   C ${f(cx - 34)} ${f(cy - 28)}, ${f(cx - 18)} ${f(cy - 44)}, ${f(cx)} ${f(cy - 43)}
                   C ${f(cx + 18)} ${f(cy - 44)}, ${f(cx + 34)} ${f(cy - 28)}, ${f(cx + 29)} ${f(cy + 9)}
                   C ${f(cx + 25)} ${f(cy - 10)}, ${f(cx + 14)} ${f(cy - 20)}, ${f(cx)} ${f(cy - 23)}
                   C ${f(cx - 14)} ${f(cy - 20)}, ${f(cx - 25)} ${f(cy - 10)}, ${f(cx - 29)} ${f(cy + 9)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx - 24)} ${f(cy + 2)} Q ${f(cx - 27)} ${f(cy + 17)} ${f(cx - 21)} ${f(cy + 28)}"
                fill="none" stroke="${palette.hair.base}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M ${f(cx + 24)} ${f(cy + 2)} Q ${f(cx + 27)} ${f(cy + 17)} ${f(cx + 21)} ${f(cy + 28)}"
                fill="none" stroke="${palette.hair.base}" stroke-width="2.8" stroke-linecap="round"/>
        </g>
      `;
    }
  ),

  // 7. 典雅编发花冠（Braided Halo Crown）— 东方敦煌礼袍与华美宫廷裙绝佳搭配
  makeCoutureHairPart(
    'braidedCrown',
    { zh: '典雅编发花冠', en: 'Braided Halo Crown' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="braidedCrown-back">
          <ellipse cx="${f(cx)}" cy="${f(cy + 26)}" rx="18" ry="13"
                   fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}"/>
          <circle cx="${f(cx - 21)}" cy="${f(cy - 29)}" r="2.6" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="0.9"/>
          <circle cx="${f(cx + 21)}" cy="${f(cy - 29)}" r="2.6" fill="${palette.accentSecondary.base}" stroke="${palette.ink}" stroke-width="0.9"/>
        </g>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      const segments = [-18, -11, -4, 4, 11, 18]
        .map((dx, i) => {
          const lift = Math.cos((dx / 24) * 1.2) * 8;
          return `<ellipse cx="${f(cx + dx)}" cy="${f(cy - 34 - lift)}" rx="5.2" ry="4.1"
                    transform="rotate(${dx * 1.4} ${f(cx + dx)} ${f(cy - 34 - lift)})"
                    fill="${i % 2 === 0 ? palette.hair.base : palette.hair.dark}"
                    stroke="${palette.ink}" stroke-width="1.05"/>`;
        })
        .join('');
      return `
        <g data-hair="braidedCrown-front">
          <path d="M ${f(cx - 28)} ${f(cy + 2)}
                   C ${f(cx - 32)} ${f(cy - 29)}, ${f(cx - 17)} ${f(cy - 42)}, ${f(cx)} ${f(cy - 41)}
                   C ${f(cx + 17)} ${f(cy - 42)}, ${f(cx + 32)} ${f(cy - 29)}, ${f(cx + 28)} ${f(cy + 2)}
                   C ${f(cx + 24)} ${f(cy - 13)}, ${f(cx + 14)} ${f(cy - 21)}, ${f(cx)} ${f(cy - 23)}
                   C ${f(cx - 14)} ${f(cy - 21)}, ${f(cx - 24)} ${f(cy - 13)}, ${f(cx - 28)} ${f(cy + 2)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          ${segments}
        </g>
      `;
    }
  ),

  // 8. 法式精灵超短发（Parisian Gamine Pixie）— 凸显建筑垫肩、西装与冷冽气质
  makeCoutureHairPart(
    'pixieGamine',
    { zh: '法式精灵超短', en: 'Parisian Pixie' },
    null,
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="pixieGamine-front">
          <path d="M ${f(cx - 27)} ${f(cy - 5)}
                   C ${f(cx - 31)} ${f(cy - 29)}, ${f(cx - 18)} ${f(cy - 43)}, ${f(cx)} ${f(cy - 42)}
                   C ${f(cx + 18)} ${f(cy - 43)}, ${f(cx + 31)} ${f(cy - 29)}, ${f(cx + 27)} ${f(cy - 5)}
                   C ${f(cx + 24)} ${f(cy - 17)}, ${f(cx + 19)} ${f(cy - 20)}, ${f(cx + 13)} ${f(cy - 16)}
                   L ${f(cx + 6)} ${f(cy - 21)}
                   L ${f(cx - 2)} ${f(cy - 14)}
                   L ${f(cx - 10)} ${f(cy - 20)}
                   L ${f(cx - 19)} ${f(cy - 14)}
                   C ${f(cx - 23)} ${f(cy - 15)}, ${f(cx - 26)} ${f(cy - 10)}, ${f(cx - 27)} ${f(cy - 5)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx - 14)} ${f(cy - 32)} Q ${f(cx)} ${f(cy - 37)} ${f(cx + 15)} ${f(cy - 31)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.35" stroke-linecap="round" opacity="0.55"/>
        </g>
      `;
    }
  ),

  // 9. 法式慵懒八字锁骨卷（French Curtain Lob）— 日常高级松弛风衣/套装最佳搭档
  makeCoutureHairPart(
    'curtainShoulderShag',
    { zh: '法式八字锁骨卷', en: 'French Curtain Lob' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <path d="M ${f(cx - 33)} ${f(cy - 16)}
                 C ${f(cx - 42)} ${f(cy + 16)}, ${f(cx - 36)} ${f(cy + 46)}, ${f(cx - 40)} ${f(cy + 70)}
                 C ${f(cx - 36)} ${f(cy + 80)}, ${f(cx - 20)} ${f(cy + 84)}, ${f(cx)} ${f(cy + 80)}
                 C ${f(cx + 20)} ${f(cy + 84)}, ${f(cx + 36)} ${f(cy + 80)}, ${f(cx + 40)} ${f(cy + 70)}
                 C ${f(cx + 36)} ${f(cy + 46)}, ${f(cx + 42)} ${f(cy + 16)}, ${f(cx + 33)} ${f(cy - 16)} Z"
              fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="curtainShoulderShag-front">
          <path d="M ${f(cx - 30)} ${f(cy + 14)}
                   C ${f(cx - 36)} ${f(cy - 26)}, ${f(cx - 18)} ${f(cy - 44)}, ${f(cx)} ${f(cy - 43)}
                   C ${f(cx + 18)} ${f(cy - 44)}, ${f(cx + 36)} ${f(cy - 26)}, ${f(cx + 30)} ${f(cy + 14)}
                   C ${f(cx + 25)} ${f(cy + 2)}, ${f(cx + 16)} ${f(cy - 12)}, ${f(cx)} ${f(cy - 22)}
                   C ${f(cx - 16)} ${f(cy - 12)}, ${f(cx - 25)} ${f(cy + 2)}, ${f(cx - 30)} ${f(cy + 14)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <!-- 八字外翻空气刘海弧线 -->
          <path d="M ${f(cx)} ${f(cy - 23)} C ${f(cx - 10)} ${f(cy - 11)}, ${f(cx - 20)} ${f(cy - 4)}, ${f(cx - 26)} ${f(cy + 14)}"
                fill="none" stroke="${palette.ink}" stroke-width="0.95" stroke-linecap="round" opacity="0.45"/>
          <path d="M ${f(cx)} ${f(cy - 23)} C ${f(cx + 10)} ${f(cy - 11)}, ${f(cx + 20)} ${f(cy - 4)}, ${f(cx + 26)} ${f(cy + 14)}"
                fill="none" stroke="${palette.ink}" stroke-width="0.95" stroke-linecap="round" opacity="0.45"/>
        </g>
      `;
    }
  ),
  // 10. 试衣间重制 · 精致编织双股麻花辫（替代原版糖葫芦椭圆，自然自耳后绕锁骨顺垂至胸前衣襟上方）
  makeCoutureHairPart(
    'twinBraids',
    { zh: '双股麻花辫', en: 'Twin Braids' },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = Math.min(palette.strokeWidth, 1.25);
      // 耳后贴合汇拢发束（消除耳下悬空断节）
      return `
        <g data-hair="twinBraids-back">
          <path d="M ${f(cx - 26)} ${f(cy + 2)}
                   C ${f(cx - 29)} ${f(cy + 14)}, ${f(cx - 28)} ${f(cy + 26)}, ${f(cx - 22)} ${f(cy + 34)}
                   L ${f(cx - 14)} ${f(cy + 24)} Z"
                fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx + 26)} ${f(cy + 2)}
                   C ${f(cx + 29)} ${f(cy + 14)}, ${f(cx + 28)} ${f(cy + 26)}, ${f(cx + 22)} ${f(cy + 34)}
                   L ${f(cx + 14)} ${f(cy + 24)} Z"
                fill="${palette.hair.dark}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        </g>
      `;
    },
    ({ rig, palette }) => {
      const { cx, headCenterY: cy } = rig;
      const sw = palette.strokeWidth;
      return `
        <g data-hair="twinBraids-front">
          <path d="M ${f(cx - 28)} ${f(cy + 6)}
                   C ${f(cx - 33)} ${f(cy - 28)}, ${f(cx - 17)} ${f(cy - 43)}, ${f(cx)} ${f(cy - 42)}
                   C ${f(cx + 17)} ${f(cy - 43)}, ${f(cx + 33)} ${f(cy - 28)}, ${f(cx + 28)} ${f(cy + 6)}
                   C ${f(cx + 23)} ${f(cy - 12)}, ${f(cx + 13)} ${f(cy - 21)}, ${f(cx)} ${f(cy - 24)}
                   C ${f(cx - 13)} ${f(cy - 21)}, ${f(cx - 23)} ${f(cy - 12)}, ${f(cx - 28)} ${f(cy + 6)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M ${f(cx)} ${f(cy - 41)} L ${f(cx)} ${f(cy - 24)}"
                stroke="${palette.ink}" stroke-width="1.05" opacity="0.45"/>
          <path d="M ${f(cx - 16)} ${f(cy - 30)} Q ${f(cx - 8)} ${f(cy - 35)} ${f(cx - 2)} ${f(cy - 32)}
                   M ${f(cx + 16)} ${f(cy - 30)} Q ${f(cx + 8)} ${f(cy - 35)} ${f(cx + 2)} ${f(cy - 32)}"
                fill="none" stroke="${palette.hair.light}" stroke-width="1.25" stroke-linecap="round" opacity="0.45"/>
        </g>
      `;
    }
  ),
];

const OVERRIDDEN_BASE_HAIR_IDS = new Set<string>(['twinBraids']);

/** 全量可用试衣发型切片表（合并底层原版与试衣专用高定覆盖，共 24 款） */
export const TRYON_HAIR_PARTS: PartDefinition[] = [
  ...HAIR_PARTS.filter((p) => !OVERRIDDEN_BASE_HAIR_IDS.has(p.id)),
  ...COUTURE_TRYON_HAIR_PARTS,
];

/**
 * 胸前肩上垂坠发丝层（hairChestDrape）：
 * 位于成衣领片/风衣斗篷（capeletSvg）之上、下颌面庞（headAndFrontHairSvg）之下，
 * 专为自然垂落于胸前锁骨处的麻花辫、偏分大卷等款式服务，彻底避免被肩领腰斩。
 */
const TRYON_HAIR_CHEST_DRAPE_MAP: Partial<Record<TryOnHairId, (ctx: LayerRenderContext) => string>> = {
  twinBraids: ({ rig, palette }) => {
    const { cx, headCenterY: cy } = rig;
    const sw = Math.min(palette.strokeWidth, 1.15);

    const renderWovenBraid = (side: -1 | 1) => {
      const startX = cx + side * 22.5;
      const midX = cx + side * 23.2;
      const endX = cx + side * 22.0;

      // 6 节渐变收窄的人字斜织辫结（由耳后颌下无缝顺延至锁骨与前胸，告别圆球糖葫芦）
      const links = [0, 1, 2, 3, 4, 5]
        .map((i) => {
          const t = i / 5;
          const bx = startX + (midX - startX) * Math.sin(t * Math.PI * 0.85) + (endX - startX) * t * 0.3;
          const by = cy + 16 + i * 13.2;
          const hw = 5.4 - i * 0.38;
          const lh = 13.6;
          const skew = i % 2 === 0 ? 2.4 : -2.4;
          const fillA = i % 2 === 0 ? palette.hair.base : palette.hair.dark;
          const fillB = i % 2 === 0 ? palette.hair.dark : palette.hair.base;

          return `
            <path d="M ${f(bx)} ${f(by)}
                     C ${f(bx - hw * 1.15)} ${f(by + lh * 0.25)}, ${f(bx - hw)} ${f(by + lh * 0.72)}, ${f(bx + skew * 0.4)} ${f(by + lh)}
                     Q ${f(bx + 0.5)} ${f(by + lh * 0.55)} ${f(bx)} ${f(by)} Z"
                  fill="${fillA}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <path d="M ${f(bx)} ${f(by)}
                     C ${f(bx + hw * 1.15)} ${f(by + lh * 0.25)}, ${f(bx + hw)} ${f(by + lh * 0.72)}, ${f(bx - skew * 0.4)} ${f(by + lh)}
                     Q ${f(bx - 0.5)} ${f(by + lh * 0.55)} ${f(bx)} ${f(by)} Z"
                  fill="${fillB}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <path d="M ${f(bx - hw * 0.48)} ${f(by + 3.2)} Q ${f(bx - 1)} ${f(by + lh * 0.55)} ${f(bx + 0.5)} ${f(by + lh - 2)}"
                  fill="none" stroke="${palette.hair.light}" stroke-width="0.85" stroke-linecap="round" opacity="0.38"/>
          `;
        })
        .join('');

      const tieY = cy + 94;
      const tailX = endX;
      return `
        <g data-braid-side="${side === -1 ? 'left' : 'right'}">
          ${links}
          <!-- 丝带绑结 + 金属环 -->
          <rect x="${f(tailX - 4.2)}" y="${f(tieY)}" width="8.4" height="3.6" rx="1.6"
                fill="${palette.accentPrimary.base}" stroke="${palette.ink}" stroke-width="1.0"/>
          <path d="M ${f(tailX - 1)} ${f(tieY + 3.2)} L ${f(tailX - 4.8)} ${f(tieY + 11)}
                   M ${f(tailX + 1)} ${f(tieY + 3.2)} L ${f(tailX + 4.4)} ${f(tieY + 10.5)}"
                fill="none" stroke="${palette.accentPrimary.base}" stroke-width="1.5" stroke-linecap="round"/>
          <!-- 柔顺毛刷状收尖发梢 -->
          <path d="M ${f(tailX - 3.6)} ${f(tieY + 3.6)}
                   C ${f(tailX - 4.6)} ${f(tieY + 10)}, ${f(tailX - 2.2)} ${f(tieY + 17)}, ${f(tailX + side * 1.4)} ${f(tieY + 21)}
                   C ${f(tailX + 3.2)} ${f(tieY + 15)}, ${f(tailX + 4.4)} ${f(tieY + 9)}, ${f(tailX + 3.6)} ${f(tieY + 3.6)} Z"
                fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        </g>
      `;
    };

    return `
      <g data-hair="twinBraids-chest-drape">
        ${renderWovenBraid(-1)}
        ${renderWovenBraid(1)}
      </g>
    `;
  },

  sideSweptGlam: ({ rig, palette }) => {
    const { cx, headCenterY: cy } = rig;
    const sw = Math.min(palette.strokeWidth, 1.2);
    // 右侧倾泻至锁骨与胸肩前方的好莱坞实体S卷发片
    return `
      <g data-hair="sideSweptGlam-chest-drape">
        <path d="M ${f(cx + 22)} ${f(cy + 14)}
                 C ${f(cx + 35)} ${f(cy + 26)}, ${f(cx + 39)} ${f(cy + 46)}, ${f(cx + 33)} ${f(cy + 64)}
                 C ${f(cx + 28)} ${f(cy + 78)}, ${f(cx + 38)} ${f(cy + 94)}, ${f(cx + 27)} ${f(cy + 108)}
                 C ${f(cx + 19)} ${f(cy + 98)}, ${f(cx + 17)} ${f(cy + 80)}, ${f(cx + 22)} ${f(cy + 64)}
                 C ${f(cx + 25)} ${f(cy + 48)}, ${f(cx + 19)} ${f(cy + 32)}, ${f(cx + 22)} ${f(cy + 14)} Z"
              fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${f(cx + 27)} ${f(cy + 24)}
                 C ${f(cx + 33)} ${f(cy + 38)}, ${f(cx + 26)} ${f(cy + 58)}, ${f(cx + 29)} ${f(cy + 76)}
                 C ${f(cx + 31)} ${f(cy + 88)}, ${f(cx + 26)} ${f(cy + 96)}, ${f(cx + 25)} ${f(cy + 102)}"
              fill="none" stroke="${palette.hair.light}" stroke-width="1.35" stroke-linecap="round" opacity="0.58"/>
      </g>
    `;
  },
};

export function renderTryOnHairChestDrape(hairId: string, ctx: LayerRenderContext): string {
  const fn = TRYON_HAIR_CHEST_DRAPE_MAP[hairId as TryOnHairId];
  return fn ? fn(ctx) : '';
}

export interface TryOnHairCatalogEntry {
  id: TryOnHairId;
  category: Exclude<HairStyleCategory, 'all'>;
  label: LocalizedText;
  stylingCue: LocalizedText;
}

/** 24 款试衣发型目录与造型搭配建议（驱动试衣间分栏、档案文案与实时渲染） */
export const TRYON_HAIR_CATALOG: TryOnHairCatalogEntry[] = [
  // ---- 盘发与马尾 Updos & Ponytails (6) ----
  {
    id: 'highChignon',
    category: 'updo',
    label: { zh: '高定芭蕾高盘发', en: 'Ballet High Bun' },
    stylingCue: { zh: '极致露颈 · 立领/抹胸/披帛绝配', en: 'Clean neckline for stand collars & gowns' },
  },
  {
    id: 'lowChignon',
    category: 'updo',
    label: { zh: '优雅低发髻', en: 'Low Chignon' },
    stylingCue: { zh: '温润知性 · 驳领大衣与露肩礼服', en: 'Refined drape for lapels & off-shoulder' },
  },
  {
    id: 'jadeHairpinBun',
    category: 'updo',
    label: { zh: '玉簪云鬓盘发', en: 'Cloud Bun + Pin' },
    stylingCue: { zh: '东方雅韵 · 旗袍/云肩/宋明雅制', en: 'Eastern poise for Qipao & ceremonial wear' },
  },
  {
    id: 'highPonytail',
    category: 'updo',
    label: { zh: '利落高马尾', en: 'High Ponytail' },
    stylingCue: { zh: '凌厉气场 · 廓形风衣与西装套装', en: 'Crisp energy for trenches & power suits' },
  },
  {
    id: 'slickWetBack',
    category: 'updo',
    label: { zh: '秀场湿发大背头', en: 'Runway Slick-Back' },
    stylingCue: { zh: 'T 台骨相 · 露肤颈线与先锋剪裁', en: 'Editorial edge revealing sharp collarbones' },
  },
  {
    id: 'braidedCrown',
    category: 'updo',
    label: { zh: '典雅编发花冠', en: 'Braided Halo' },
    stylingCue: { zh: '仪式华贵 · 敦煌礼裙与重工礼服', en: 'Ceremonial grace for ornate evening gowns' },
  },

  // ---- 短发与锁骨发 Bobs & Shoulder Cuts (8) ----
  {
    id: 'layeredBob',
    category: 'shortMid',
    label: { zh: '法式层次波波', en: 'French Bob' },
    stylingCue: { zh: '灵动俏皮 · 粗花呢套装与伞裙', en: 'Chic framing for tweed sets & A-line skirts' },
  },
  {
    id: 'vintageWaveBob',
    category: 'shortMid',
    label: { zh: '复古手推波纹', en: 'Finger Wave Bob' },
    stylingCue: { zh: '名伶风华 · 真丝旗袍与丝绒晚装', en: '1920s glamour for silk Qipao & velvet' },
  },
  {
    id: 'pixieGamine',
    category: 'shortMid',
    label: { zh: '法式精灵超短', en: 'Parisian Pixie' },
    stylingCue: { zh: '通透骨感 · 垫肩西装与高领设计', en: 'Architectural focus on shoulders & collars' },
  },
  {
    id: 'teaLengthPart',
    category: 'shortMid',
    label: { zh: '温婉齐肩锁骨发', en: 'Collarbone Cut' },
    stylingCue: { zh: '百搭通勤 · 围裹大衣与新中式', en: 'Effortless balance for wraps & neo-Chinese' },
  },
  {
    id: 'curtainShoulderShag',
    category: 'shortMid',
    label: { zh: '法式八字锁骨卷', en: 'French Curtain Lob' },
    stylingCue: { zh: '松弛时髦 · 风衣开衫与阔腿裤', en: 'Relaxed Parisian flair for wide trousers' },
  },
  {
    id: 'middlePartFlow',
    category: 'shortMid',
    label: { zh: '文艺中分微卷', en: 'Middle-Part Flow' },
    stylingCue: { zh: '清冷文艺 · 禅意宽袍与素雅真丝', en: 'Quiet artistry for minimalist silk robes' },
  },
  {
    id: 'sidePartCrop',
    category: 'shortMid',
    label: { zh: '偏分利落短发', en: 'Side-Part Crop' },
    stylingCue: { zh: '中性干练 · 米兰西服与烟管裤', en: 'Androgynous polish for tailored suiting' },
  },
  {
    id: 'texturedQuiff',
    category: 'shortMid',
    label: { zh: '蓬松纹理短发', en: 'Textured Quiff' },
    stylingCue: { zh: '帅美张力 · 猎装风衣与大女主流', en: 'Boyish volume balancing sharp outerwear' },
  },

  // ---- 长发与大卷 Long & Waves (6) ----
  {
    id: 'sleekLong',
    category: 'long',
    label: { zh: '垂顺长直发', en: 'Sleek Long' },
    stylingCue: { zh: '冷艳垂坠 · 极简长风衣与真丝柱裙', en: 'Vertical flow echoing long coats & columns' },
  },
  {
    id: 'frenchWaves',
    category: 'long',
    label: { zh: '摩登大波浪', en: 'French Waves' },
    stylingCue: { zh: '丰盈女神 · 露肩礼服与大披肩', en: 'Lush volume for evening gowns & wraps' },
  },
  {
    id: 'sideSweptGlam',
    category: 'long',
    label: { zh: '偏分好莱坞大卷', en: 'Hollywood Glam' },
    stylingCue: { zh: '斜肩绝配 · 红毯礼裙与高开叉', en: 'Asymmetric sweep for one-shoulder gowns' },
  },
  {
    id: 'himeCutLong',
    category: 'long',
    label: { zh: '姬发式公主切', en: 'Hime Cut Sleek' },
    stylingCue: { zh: '锐利对称 · 琵琶立领与暗纹织锦', en: 'Geometric cheek framing for Neo-Chinese' },
  },
  {
    id: 'halfUpRibbon',
    category: 'long',
    label: { zh: '丝带半扎长卷', en: 'Ribbon Half-Up' },
    stylingCue: { zh: '诗意仙气 · 欧根纱层裙与披帛', en: 'Romantic bow pairing with organza tiers' },
  },
  {
    id: 'bluntBangs',
    category: 'long',
    label: { zh: '齐刘海直发', en: 'Blunt Bangs' },
    stylingCue: { zh: '少女学院 · 芭蕾伞裙与小香套装', en: 'Crisp fringe for New Look & tweed sets' },
  },

  // ---- 编发与个性 Statement & Braids (4) ----
  {
    id: 'twinBraids',
    category: 'statement',
    label: { zh: '双股麻花辫', en: 'Twin Braids' },
    stylingCue: { zh: '俏丽民俗 · 立领马甲与香云纱', en: 'Artisanal braids for mandarin vests' },
  },
  {
    id: 'curlyCrown',
    category: 'statement',
    label: { zh: '自然蓬松卷发', en: 'Curly Crown' },
    stylingCue: { zh: '艺术雕塑 · 极简黑装与廓形大衣', en: 'Sculptural halo contrasting sleek tailoring' },
  },
  {
    id: 'wolfMullet',
    category: 'statement',
    label: { zh: '随性层次狼尾', en: 'Layered Wolf Cut' },
    stylingCue: { zh: '酷飒街头 · 千鸟格与先锋马甲', en: 'Edgy texture for houndstooth & vests' },
  },
  {
    id: 'neatBuzz',
    category: 'statement',
    label: { zh: '极简寸头', en: 'Clean Buzz' },
    stylingCue: { zh: '极简概念 · 零遮挡展示全肩领结构', en: 'Pure runway focus on collar architecture' },
  },
];

export const HAIR_CATEGORY_TABS: Array<{ id: HairStyleCategory; label: LocalizedText }> = [
  { id: 'all', label: { zh: '全部', en: 'All' } },
  { id: 'updo', label: { zh: '盘发马尾', en: 'Updos' } },
  { id: 'shortMid', label: { zh: '短发锁骨', en: 'Bobs & Lob' } },
  { id: 'long', label: { zh: '长发大卷', en: 'Long' } },
  { id: 'statement', label: { zh: '编发个性', en: 'Editorial' } },
];

export function getTryOnHairMeta(hairId: string): TryOnHairCatalogEntry {
  return TRYON_HAIR_CATALOG.find((h) => h.id === hairId) ?? TRYON_HAIR_CATALOG[0];
}

function renderPartSlice(partId: string, plane: string, ctx: LayerRenderContext): string {
  const part = TRYON_HAIR_PARTS.find((p) => p.id === partId);
  if (!part) return '';
  return part.slices
    .filter((s) => s.plane === plane)
    .map((s) => s.render(ctx))
    .join('\n');
}

/**
 * 渲染试衣间发型缩略预览图（纯正实时发丝切片 + 极简肩颈素头参照）：
 * 让用户在切换前直观对比长短、贴面弧度与露颈范围，零静态图片依赖。
 */
export function renderTryOnHairPreviewSvg(params: {
  hairId: TryOnHairId;
  hairHex: string;
  skinHex: string;
  headShapeId?: 'oval' | 'diamond' | 'sculpted' | 'heart';
}): string {
  const { hairId, hairHex, skinHex, headShapeId = 'diamond' } = params;
  const cx = 160;
  const cy = 88;

  const palette = resolvePalette({
    skin: skinHex,
    hair: hairHex,
    iris: '#2F2928',
    lips: '#C57B72',
    topPrimary: '#2A2725',
    topSecondary: '#1B1918',
    outerPrimary: '#2A2725',
    outerSecondary: '#1B1918',
    bottomsPrimary: '#2A2725',
    bottomsSecondary: '#1B1918',
    shoesPrimary: '#242022',
    shoesSecondary: '#181616',
    accentPrimary: '#C84B31',
    accentSecondary: '#D8AE5B',
  });

  const dummyRig: SolvedAnatomyRig = {
    cx,
    headTopY: cy - 37,
    headCenterY: cy,
    chinY: cy + 37,
    neckBaseY: cy + 36,
    shoulderY: cy + 68,
    chestY: cy + 88,
    waistY: cy + 145,
    hipY: cy + 186,
    crotchY: cy + 206,
    kneeY: cy + 300,
    ankleY: cy + 408,
    soleY: cy + 436,
    neckHalfW: 11.5,
    shoulderHalfW: 48,
    chestHalfW: 34,
    waistHalfW: 23,
    hipHalfW: 41,
    armWidth: 11,
    thighHalfW: 18,
    calfHalfW: 11,
    leftShoulder: { x: cx - 44, y: cy + 69 },
    rightShoulder: { x: cx + 44, y: cy + 69 },
    leftElbow: { x: cx - 52, y: cy + 125 },
    rightElbow: { x: cx + 52, y: cy + 125 },
    leftWrist: { x: cx - 54, y: cy + 180 },
    rightWrist: { x: cx + 54, y: cy + 180 },
    leftHipJoint: { x: cx - 22, y: cy + 186 },
    rightHipJoint: { x: cx + 22, y: cy + 186 },
    leftKnee: { x: cx - 18, y: cy + 300 },
    rightKnee: { x: cx + 18, y: cy + 300 },
    leftAnkle: { x: cx - 16, y: cy + 408 },
    rightAnkle: { x: cx + 16, y: cy + 408 },
    leftHandMode: 'relaxed',
    rightHandMode: 'relaxed',
    leftArmFront: false,
    rightArmFront: false,
    leftFootMode: 'front-three-quarter',
    rightFootMode: 'front-three-quarter',
    pelvisShiftX: 0,
    shoulderTiltY: 0,
    hipTiltY: 0,
    headTransformAttr: '',
  };

  const bridgeCharacter: FigureCharacter = {
    id: `hair-preview-${hairId}`,
    artEngine: 'editorial-fashion',
    seed: hairId,
    regionGroup: 'china',
    regionId: 'cn-jiangnan',
    styleId: 'urban-commute',
    name: hairId,
    role: hairId,
    updatedAt: '2026-01-01T00:00:00.000Z',
    headScale: 1,
    headTilt: 0,
    parts: {
      silhouette: 'feminine',
      pose: 'atEase',
      headShape: headShapeId,
      emotion: 'neutral',
      eyes: 'almond',
      pupilShape: 'round',
      brows: 'natural',
      nose: 'refined',
      mouth: 'calm',
      cheek: 'none',
      hair: hairId,
      innerTop: 'silkBlouse',
      outerwear: 'none',
      bottoms: 'tailoredTrousers',
      socks: 'none',
      shoes: 'maryJanes',
      eyewear: 'none',
      headwear: 'none',
      neckBag: 'none',
      prop: 'none',
    },
    colors: {
      skin: skinHex,
      hair: hairHex,
      iris: '#2F2928',
      lips: '#C57B72',
      topPrimary: '#2A2725',
      topSecondary: '#1B1918',
      outerPrimary: '#2A2725',
      outerSecondary: '#1B1918',
      bottomsPrimary: '#2A2725',
      bottomsSecondary: '#1B1918',
      shoesPrimary: '#242022',
      shoesSecondary: '#181616',
      accentPrimary: '#C84B31',
      accentSecondary: '#D8AE5B',
    },
  };

  const ctx: LayerRenderContext = {
    character: bridgeCharacter,
    rig: dummyRig,
    palette,
    gaze: { dx: 0, dy: 0 },
    clipPrefix: `hp-${hairId}`,
  };

  const headShapeDef = HEAD_SHAPE_PARTS.find((h) => h.id === headShapeId) ?? HEAD_SHAPE_PARTS[0];
  const headContourSvg = headShapeDef.slices.map((s) => s.render(ctx)).join('\n');
  const hairBackSvg = renderPartSlice(hairId, 'hairBack', ctx);
  const hairChestDrapeSvg = renderTryOnHairChestDrape(hairId, ctx);
  const hairFrontSvg = renderPartSlice(hairId, 'hairFront', ctx);

  // 简洁柔美颈肩素体 + 留白五官暗示（不抢发型视觉焦点，清晰标明头发覆盖长度与露颈程度）
  const neckShoulderSvg = `
    <path d="M ${f(cx - 11.5)} ${f(cy + 30)}
             L ${f(cx - 12)} ${f(cy + 58)}
             C ${f(cx - 15)} ${f(cy + 65)}, ${f(cx - 32)} ${f(cy + 67)}, ${f(cx - 50)} ${f(cy + 75)}
             L ${f(cx - 58)} ${f(cy + 108)}
             L ${f(cx + 58)} ${f(cy + 108)}
             L ${f(cx + 50)} ${f(cy + 75)}
             C ${f(cx + 32)} ${f(cy + 67)}, ${f(cx + 15)} ${f(cy + 65)}, ${f(cx + 12)} ${f(cy + 58)}
             L ${f(cx + 11.5)} ${f(cy + 30)} Z"
          fill="${palette.skin.base}" stroke="${palette.skinInk}" stroke-width="1.05" stroke-linejoin="round"/>
    <!-- 轻柔颈影与锁骨线条 -->
    <path d="M ${f(cx - 10)} ${f(cy + 36)} Q ${f(cx)} ${f(cy + 44)} ${f(cx + 10)} ${f(cy + 36)} L ${f(cx + 9)} ${f(cy + 44)} Q ${f(cx)} ${f(cy + 50)} ${f(cx - 9)} ${f(cy + 44)} Z"
          fill="${palette.skin.dark}" opacity="0.45"/>
    <path d="M ${f(cx - 26)} ${f(cy + 73)} Q ${f(cx - 12)} ${f(cy + 76)} ${f(cx - 5)} ${f(cy + 74)}
             M ${f(cx + 26)} ${f(cy + 73)} Q ${f(cx + 12)} ${f(cy + 76)} ${f(cx + 5)} ${f(cy + 74)}"
          fill="none" stroke="${palette.skin.dark}" stroke-width="0.95" stroke-linecap="round"/>
    <!-- 极简素黑抹胸基线，清晰标示锁骨以下长度 -->
    <path d="M ${f(cx - 32)} ${f(cy + 92)} Q ${f(cx)} ${f(cy + 95)} ${f(cx + 32)} ${f(cy + 92)} L ${f(cx + 35)} ${f(cy + 110)} L ${f(cx - 35)} ${f(cy + 110)} Z"
          fill="#282524" opacity="0.88"/>
  `;

  // 轻描眉眼唇线，让刘海/偏分弧度有清晰的五官比例锚点
  const subtleFeaturesSvg = `
    <path d="M ${f(cx - 18)} ${f(cy - 8)} Q ${f(cx - 11)} ${f(cy - 10.5)} ${f(cx - 5)} ${f(cy - 8.5)}
             M ${f(cx + 5)} ${f(cy - 8.5)} Q ${f(cx + 11)} ${f(cy - 10.5)} ${f(cx + 18)} ${f(cy - 8)}"
          fill="none" stroke="${palette.skinInk}" stroke-width="1.0" stroke-linecap="round" opacity="0.55"/>
    <path d="M ${f(cx - 16)} ${f(cy - 1)} Q ${f(cx - 11)} ${f(cy - 3.5)} ${f(cx - 6)} ${f(cy - 1)}
             M ${f(cx + 6)} ${f(cy - 1)} Q ${f(cx + 11)} ${f(cy - 3.5)} ${f(cx + 16)} ${f(cy - 1)}"
          fill="none" stroke="${palette.skinInk}" stroke-width="1.15" stroke-linecap="round" opacity="0.7"/>
    <path d="M ${f(cx - 1)} ${f(cy + 7)} Q ${f(cx)} ${f(cy + 12.5)} ${f(cx + 1.5)} ${f(cy + 13)}"
          fill="none" stroke="${palette.skinInk}" stroke-width="0.9" stroke-linecap="round" opacity="0.45"/>
    <path d="M ${f(cx - 6)} ${f(cy + 21)} Q ${f(cx)} ${f(cy + 23.2)} ${f(cx + 6)} ${f(cy + 21)}"
          fill="none" stroke="#B66B63" stroke-width="1.25" stroke-linecap="round" opacity="0.7"/>
  `;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="92 14 136 176" fill="none">
      ${hairBackSvg}
      ${neckShoulderSvg}
      ${hairChestDrapeSvg}
      ${headContourSvg}
      ${subtleFeaturesSvg}
      ${hairFrontSvg}
    </svg>
  `;
}
