import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Layers, Scissors, ShieldCheck, Sparkles, Wind } from 'lucide-react';
import {
  COUTURE_GARMENTS,
  EDITORIAL_MODELS,
  RUNWAY_POSES,
  SLEEVE_BLOCK_OPTIONS,
  buildFabricShaders,
  renderBodiceBlock,
  renderCoutureAccents,
  renderHemBlock,
  renderSleeveBlock,
  renderTryOnLookSvg,
  solveTryOnAnchorRig,
  type CoutureGarmentSpec,
  type GarmentColorway,
  type RunwayPoseId,
  type SleeveBlockId,
  type TryOnStageMode,
} from '../../packages/skeletal-tryon-engine';
import type { Locale } from '../../types/i18n';

interface TryOnArchitectureWorkbenchProps {
  locale: Locale;
  onOpenFittingRoom?: () => void;
}

type BlockFocusId = 'all' | 'bodice' | 'sleeve' | 'hem' | 'accents';

interface PatternBlockSpecCard {
  id: Exclude<BlockFocusId, 'all'>;
  index: string;
  title: { zh: string; en: string };
  rigBinding: { zh: string; en: string };
  deformationRule: { zh: string; en: string };
  designerInput: { zh: string; en: string };
  engineOutput: { zh: string; en: string };
}

const PATTERN_BLOCK_SPECS: PatternBlockSpecCard[] = [
  {
    id: 'bodice',
    index: '01',
    title: { zh: '躯干硬挺裁片（Bodice）', en: 'Structured Bodice Block' },
    rigBinding: {
      zh: '绑定锚点：neckBase · left/rightShoulder · chestCenter · waistCenter',
      en: 'Anchors: neckBase · shoulders · chestCenter · waistCenter',
    },
    deformationRule: {
      zh: '仅跟随 S 形重心微倾，严格禁止弯曲/拉扯，锁死肩领建筑感对称。',
      en: 'Follows S-curve torso centerlines cleanly; zero soft distortion on lapels.',
    },
    designerInput: {
      zh: '选定领型与版型配方 ID（如风衣披肩驳领 / 旗袍立领斜襟）',
      en: 'Select bodice cut formula (e.g. Cape Trench / Cheongsam Collar)',
    },
    engineOutput: {
      zh: '自动匹配模特肩斜角（shoulderTiltY）与护肩层叠阴影',
      en: 'Auto-aligns shoulder slope and layered lapel highlights',
    },
  },
  {
    id: 'sleeve',
    index: '02',
    title: { zh: 'IK 动态袖管积木（Sleeve）', en: '2-Bone IK Dynamic Sleeve' },
    rigBinding: {
      zh: '绑定锚点：shoulder → elbow → wrist（两段长度守恒 IK）',
      en: 'Anchors: shoulder → elbow → wrist (length-conserving IK)',
    },
    deformationRule: {
      zh: '沿实时肘弯弧线动态重建包络，带肩头无缝桥接椭圆与柔和肘褶。',
      en: 'Reconstructs tubular taper along live elbow arc with shoulder cap bridge.',
    },
    designerInput: {
      zh: '指定默认袖型 ID（正装/灯笼/喇叭/振袖/斗篷开叉/无袖）并支持跨衣混搭',
      en: 'Pick sleeve silhouette ID; freely mix-and-match across outfits',
    },
    engineOutput: {
      zh: '根据 armFront 拓扑自动分配后臂层（先画）或前臂层（压过前片）',
      en: 'Routes automatically to back-arm or front-arm Z-plane without pinching',
    },
  },
  {
    id: 'hem',
    index: '03',
    title: { zh: '自适应垂坠下摆（Hem + FFD）', en: 'Adaptive Hem + Wind FFD' },
    rigBinding: {
      zh: '绑定锚点：waistCenter · hipCenter · 左右脚踝跨步张角（strideSpread）',
      en: 'Anchors: waistCenter · hipCenter · ankle strideSpread',
    },
    deformationRule: {
      zh: '随迈步宽度自动撑开裙褶，并在下摆尾部施加局部柔体微风 FFD 形变。',
      en: 'Expands hem flare with strideSpread and applies localized tail wind FFD.',
    },
    designerInput: {
      zh: '选择裙裤下摆结构（敞摆风衣 / 百褶礼服 / 阔腿裤 / 高开叉旗袍）',
      en: 'Select hem architecture (trench open / pleated gown / wide trousers / slit)',
    },
    engineOutput: {
      zh: '自动切分后摆（hemBack）与前摆（hemFront），确保跨步露腿零穿模',
      en: 'Splits hemBack and hemFront around back/front leg Z-order cleanly',
    },
  },
  {
    id: 'accents',
    index: '04',
    title: { zh: '刚性工艺五金件（Accents）', en: 'Rigid Couture Hardware' },
    rigBinding: {
      zh: '绑定锚点：胸前纽扣中轴线 · 腰节带扣锚点 · 锁骨胸针锚点',
      en: 'Anchors: chest placket axis · waist buckle · collarbone brooch',
    },
    deformationRule: {
      zh: '五金件本体绝对刚性（仅随局部坐标平移），仅丝绸飘带尾端响应微风 FFD。',
      en: 'Buckles, buttons & frogs remain 100% rigid; only ribbon tails catch wind.',
    },
    designerInput: {
      zh: '配套色板 accent 金属通道，自动合成高光斜角渐变',
      en: 'Pairs with colorway accent channel for specular metallic shading',
    },
    engineOutput: {
      zh: '永远叠放于衣身前片之上（Layer 12），保障盘扣、珍珠链与金属扣锐利反光',
      en: 'Mounts cleanly at Layer 12 above bodice for sharp metallic specular detail',
    },
  },
];

const RENDER_STACK_16_LAYERS: Array<{
  z: string;
  slot: string;
  owner: { zh: string; en: string };
  note: { zh: string; en: string };
}> = [
  {
    z: 'L01',
    slot: 'fabricDefs',
    owner: { zh: '织物光学着色器', en: 'Fabric Shader <defs>' },
    note: { zh: '合成真丝高光带、丝绒暗调、粗花呢/千鸟格/宋锦暗纹与五金光泽', en: 'Silk sheen, velvet depth, tweed/brocade patterns & metal sheen' },
  },
  {
    z: 'L02',
    slot: 'groundShadow',
    owner: { zh: '足底接地投影', en: 'Ground Contact Shadow' },
    note: { zh: '自动识别定点勾脚离地状态（lifted-pointed），跳过悬浮足地面阴影', en: 'Skips contact ellipse for lifted toe-point feet automatically' },
  },
  {
    z: 'L03',
    slot: 'hairBack',
    owner: { zh: '原版模特 · 后发', en: 'Model · Back Hair' },
    note: { zh: '只读复用时装插画（7.8H）后发切片，随头倾角旋转', en: 'Read-only reuse of Editorial Hair back slice rotated with head' },
  },
  {
    z: 'L04',
    slot: 'hemBack',
    owner: { zh: '裁片 ③ · 后层下摆', en: 'Block ③ · Back Hem' },
    note: { zh: '大衣内衬背片与礼服拖尾，含微风 FFD 偏移', en: 'Coat back lining & gown back train with subtle wind FFD' },
  },
  {
    z: 'L05',
    slot: 'armBack + sleeveBack',
    owner: { zh: '裁片 ② · 背侧臂与袖', en: 'Block ② · Back Arm/Sleeve' },
    note: { zh: '位于躯干后方的自然垂臂或后摆臂袖管', en: 'Arms with armFront=false render cleanly behind torso & legs' },
  },
  {
    z: 'L06–07',
    slot: 'backLeg → frontLeg',
    owner: { zh: '原版模特 · 前后双腿鞋履', en: 'Model · Ordered Legs & Shoes' },
    note: { zh: '按 frontLegSide 严格先画后腿（加立体阴面）再画前腿，交叉踝零穿模', en: 'Draws back leg + depth shade before front leg for crossed ankles' },
  },
  {
    z: 'L08',
    slot: 'neckAndCollarbone',
    owner: { zh: '原版模特 · 颈柱肩胸素体', en: 'Model · Neck & Collarbone' },
    note: { zh: '托起露肩抹胸、斜肩丝绒与深 V 礼服的黄金比例肩颈锁骨', en: 'Seamless dynamic shoulder silhouette supporting off-shoulder & V-neck cuts' },
  },
  {
    z: 'L09',
    slot: 'hemFront',
    owner: { zh: '裁片 ③ · 自适应前下摆', en: 'Block ③ · Front Hem' },
    note: { zh: '敞摆风衣前片 / 百褶长裙 / 阔腿裤 / 高开叉旗袍，随跨步张角撑开', en: 'Trench flaps, pleated gowns & trousers expanding with strideSpread' },
  },
  {
    z: 'L10–11',
    slot: 'bodice + capelet',
    owner: { zh: '裁片 ① · 躯干与护肩披片', en: 'Block ① · Bodice & Capelet' },
    note: { zh: '枪挡小斗篷与驳领盖住肩袖接缝，消灭纸娃娃断肩黑线', en: 'Capelets & structured lapels wrap over shoulder seams seamlessly' },
  },
  {
    z: 'L12',
    slot: 'coutureAccents',
    owner: { zh: '裁片 ④ · 刚性五金与飘带', en: 'Block ④ · Hardware & Ribbons' },
    note: { zh: '腰带金属扣、双排扣、盘扣、珍珠链始终位于最前衣面且零畸变', en: 'Buttons, frogs & buckles stay crisp; ribbon tails wave with FFD' },
  },
  {
    z: 'L13–14',
    slot: 'armFront + hands',
    owner: { zh: '裁片 ② 前袖 + 模特纤手', en: 'Block ② Front Sleeve + Hands' },
    note: { zh: '叉腰、插袋、抱臂、撩发、扶领臂压过衣身，fashion-tapered 纤手压过袖口', en: 'Posing forearms cross over bodice; tapered editorial hands sit above cuffs' },
  },
  {
    z: 'L15–16',
    slot: 'headFront + inspector',
    owner: { zh: '原版五官前发 + 检视层', en: 'Model Face/Hair + Inspector' },
    note: { zh: '裁剪虹膜眼神光 + 前刘海 + 可选「骨架锚点 / 裁片线框」检视', en: 'Clipped iris gaze, front hair & optional IK/FFD wireframe overlay' },
  },
];

// 精选 5 套极具代表性的五大秀场系列（对应风衣、礼服、套装、新中式、东方高定）
const FEATURED_GARMENT_IDS = [
  'burberry-cape-trench',
  'velvet-opera-coat',
  'paris-tweed-ensemble',
  'xiangyunsha-architecture-coat',
  'oriental-brocade-cloak',
];

// 精选 5 个直观检验裁片形变差异的姿势
const FEATURED_POSE_IDS: RunwayPoseId[] = [
  'atelierHip',
  'catwalkStride',
  'pocketChic',
  'crossedArmsPoise',
  'runwayPause',
];

/**
 * 在「素材中心 / 矢量核心」内沉淀展示虚拟试衣（skeletal-tryon-engine）的底层核心架构：
 * 让设计师与研发直观对照“拆解后互不粘连的 4 类纸样积木”与“引擎按骨骼锚点现场缝合后的实穿成衣”。
 */
export const TryOnArchitectureWorkbench: React.FC<TryOnArchitectureWorkbenchProps> = ({
  locale,
  onOpenFittingRoom,
}) => {
  const isZh = locale === 'zh';

  const featuredGarments = useMemo(
    () =>
      FEATURED_GARMENT_IDS.map(
        (id) => COUTURE_GARMENTS.find((g) => g.id === id) ?? COUTURE_GARMENTS[0]
      ),
    []
  );
  const featuredPoses = useMemo(
    () => FEATURED_POSE_IDS.map((id) => RUNWAY_POSES.find((p) => p.id === id) ?? RUNWAY_POSES[0]),
    []
  );

  const [garmentId, setGarmentId] = useState<string>(featuredGarments[0].id);
  const [poseId, setPoseId] = useState<RunwayPoseId>(featuredPoses[0].id);
  const [overrideSleeve, setOverrideSleeve] = useState<SleeveBlockId | null>(null);
  const [focusedBlock, setFocusedBlock] = useState<BlockFocusId>('all');
  const [stageMode, setStageMode] = useState<TryOnStageMode>('anchors');

  const garment: CoutureGarmentSpec = useMemo(
    () => featuredGarments.find((g) => g.id === garmentId) ?? featuredGarments[0],
    [featuredGarments, garmentId]
  );
  const colorway: GarmentColorway = garment.colorways[0];
  const pose = useMemo(
    () => featuredPoses.find((p) => p.id === poseId) ?? featuredPoses[0],
    [featuredPoses, poseId]
  );
  const activeSleeve: SleeveBlockId = overrideSleeve ?? garment.defaultSleeveBlock;
  const activeModel = EDITORIAL_MODELS[0];

  const handleSelectGarment = (id: string) => {
    setGarmentId(id);
    setOverrideSleeve(null);
  };

  // 左图：拆解后的「无假人 4 类参数化纸样」（支持单独隔离查看某 1 块积木，直观验证素材怎么拆）
  const isolatedPatternSvg = useMemo(() => {
    const neutralPose = RUNWAY_POSES[0];
    const rig = solveTryOnAnchorRig(neutralPose, activeModel, {
      extraTiltDeg: 0,
      extraWindSway: 0,
    });
    const sh = buildFabricShaders(`arch-pat-${garment.id}-${focusedBlock}`, garment.fabricFinish, colorway);
    const bodice = renderBodiceBlock(garment.bodiceBlock, rig, colorway, sh, activeSleeve);
    const hem = renderHemBlock(garment.hemBlock, rig, colorway, sh);
    const accents = renderCoutureAccents(garment.bodiceBlock, rig, colorway, sh);
    const lSleeve = renderSleeveBlock('left', activeSleeve, rig, colorway, sh);
    const rSleeve = renderSleeveBlock('right', activeSleeve, rig, colorway, sh);

    const wrapDim = (svg: string, active: boolean) =>
      active ? `<g opacity="1">${svg}</g>` : `<g opacity="0.14">${svg}</g>`;

    const showAll = focusedBlock === 'all';
    const bodiceActive = showAll || focusedBlock === 'bodice';
    const sleeveActive = showAll || focusedBlock === 'sleeve';
    const hemActive = showAll || focusedBlock === 'hem';
    const accentsActive = showAll || focusedBlock === 'accents';

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="62 126 196 472" fill="none">
        ${sh.defsSvg}
        <!-- 制版基准线：纵中轴 / 腰节线 / 肩斜基准 -->
        <line x1="160" y1="134" x2="160" y2="590" stroke="#231D1A" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.22"/>
        <line x1="76" y1="268" x2="244" y2="268" stroke="#C84B31" stroke-width="0.85" stroke-dasharray="3 3" opacity="0.45"/>
        <line x1="88" y1="156" x2="232" y2="156" stroke="#2B5B84" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.32"/>
        ${wrapDim(bodice.collarBackSvg, bodiceActive)}
        ${wrapDim(hem.backSvg, hemActive)}
        ${wrapDim(`${lSleeve}${rSleeve}`, sleeveActive)}
        ${wrapDim(hem.frontSvg, hemActive)}
        ${wrapDim(`${bodice.contactShadowSvg}${bodice.mainSvg}${bodice.capeletSvg}`, bodiceActive)}
        ${wrapDim(accents, accentsActive)}
      </svg>
    `;
  }, [activeModel, garment, colorway, activeSleeve, focusedBlock]);

  // 右图：同一组裁片配方在当前姿势下实时缝合到 7.8H 时装插画模特上的最终成衣
  const stitchedModelSvg = useMemo(() => {
    const rig = solveTryOnAnchorRig(pose, activeModel, {
      extraTiltDeg: 0,
      extraWindSway: pose.naturalHemSway,
    });
    return renderTryOnLookSvg({
      model: activeModel,
      garment,
      colorway,
      rig,
      options: {
        stageMode,
        overrideSleeveBlock: activeSleeve,
        clipPrefix: `arch-look-${garment.id}-${pose.id}`,
      },
    });
  }, [pose, activeModel, garment, colorway, stageMode, activeSleeve]);

  const recipeJsonPreview = useMemo(
    () =>
      JSON.stringify(
        {
          id: garment.id,
          category: garment.category,
          fabricFinish: garment.fabricFinish,
          bodiceBlock: garment.bodiceBlock,
          defaultSleeveBlock: activeSleeve,
          hemBlock: garment.hemBlock,
          colorways: `${garment.colorways.length} luxury palettes`,
        },
        null,
        2
      ),
    [garment, activeSleeve]
  );

  return (
    <div className="space-y-6">
      {/* 1. 核心架构沉淀总览：为什么“成品静态素材库”与“试衣裁片积木”必须分离 */}
      <section className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 border-b border-[var(--paper-rule)] pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[var(--accent-vermilion)]">
              {isZh
                ? '虚拟试衣架构沉淀 · 参数化裁片积木 × 局部柔体微风 FFD'
                : 'Virtual Try-On Architecture · Parametric Pattern Blocks × Localized Wind FFD'}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-[var(--ink-primary)] sm:text-2xl">
              {isZh
                ? '素材不再画成“一整件成品”，而是拆为 4 类锚点纸样由引擎现场缝合'
                : 'Garments Author as 4 Anchor-Bound Pattern Blocks Instead of Static Stickers'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? '传统静态素材库把衣服画死在固定站姿里，大动作必穿模；试衣引擎（skeletal-tryon-engine）把服装按制版逻辑拆成 4 块独立纸样积木，只读借用原版时装插画模特的脸、发、手、鞋，1 份配方即可零畸变缝合全部 10 种超模姿势。'
                : 'Instead of bending one rigid garment SVG across poses, skeletal-tryon-engine separates each outfit into 4 anchor-bound pattern blocks while reusing Editorial model faces, hair, hands & shoes read-only.'}
            </p>
          </div>

          {onOpenFittingRoom && (
            <button
              type="button"
              onClick={onOpenFittingRoom}
              className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isZh ? '前往时装试衣间' : 'Open Fitting Room'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* 三栏工程边界对比 */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
              <span>01 · STATIC LIBRARY</span>
              <span>character-engine</span>
            </div>
            <h3 className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              {isZh ? '静态成品素材库（只读零改动）' : 'Static Asset Library (Read-Only)'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? '服务「角色创作台」与「多风格定制」的招牌站姿画风；在试衣间内仅提供原版 7.8H 时装插画模特的五官、多切片发丝、纤手与 3/4 立体鞋履。'
                : 'Powers Character Creator style packs. Inside Fitting Room it supplies only Editorial faces, hair slices, hands and 3/4 shoes.'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--accent-vermilion)]">
              <span>02 · MECHANISM A</span>
              <span>patternBlocks.ts</span>
            </div>
            <h3 className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              {isZh ? '主机制：4 类锚点裁片积木' : 'Mechanism A: 4 Pattern Blocks'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? '把高定拆为躯干片、IK 袖管、跨步下摆与刚性五金。单看素材是一片片参数化纸样；引擎求解关节坐标后再现场缝合成衣，彻底告别硬拉断肩。'
                : 'Splits couture into Bodice, IK Sleeves, Adaptive Hem & Hardware. Disaggregated parts stitch cleanly around live skeletal anchors.'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#1E7D5C]">
              <span>03 · MECHANISM B</span>
              <span>fabricDefs + FFD</span>
            </div>
            <h3 className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              {isZh ? '微动态：局部柔体 FFD + 织物光学' : 'Mechanism B: Localized FFD & Fabric Shaders'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? '微风形变严格锁在下摆尾缘与飘带，驳领与扣具 0% 变形；同时通过 SVG 着色器生成重磅真丝、香云纱、丝绒、粗花呢、千鸟格与织金宋锦质感。'
                : 'Wind FFD acts strictly on hems and ribbon tails so lapels/buckles stay crisp, enriched by matte silk, Canton silk, velvet, tweed & brocade shaders.'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. 交互式对比实验室：左（拆解纸样积木） vs 右（现场锚点缝合实穿） */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* 左侧控制与对比双视口（7 列） */}
        <div className="space-y-4 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] pb-3.5">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                {isZh
                  ? '交互验证：1 份高定配方如何从“碎片纸样”缝合为“多姿势实穿”'
                  : 'Live Proof: From Disassembled Pattern Blocks to Multi-Pose Stitching'}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                {isZh
                  ? '切换成衣、隔离单块裁片或变换超模姿势，观察纸样积木与实时缝合结果的对应关系。'
                  : 'Switch garments, isolate pattern pieces, or test runway poses in real time.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5">
              {(
                [
                  { id: 'editorial', zh: '实穿画报', en: 'Editorial' },
                  { id: 'anchors', zh: '骨架 + FFD 网格', en: 'Anchors + FFD' },
                  { id: 'exploded', zh: '4 积木分区', en: 'Block Bounds' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setStageMode(m.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    stageMode === m.id
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? m.zh : m.en}
                </button>
              ))}
            </div>
          </div>

          {/* 成衣与姿势快捷选择条 */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                {isZh ? '高定配方：' : 'Recipe:'}
              </span>
              {featuredGarments.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectGarment(g.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    g.id === garment.id
                      ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? g.name.zh : g.name.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                {isZh ? '秀场姿势：' : 'Pose:'}
              </span>
              {featuredPoses.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPoseId(p.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    p.id === pose.id
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? p.name.zh : p.name.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                {isZh ? '混搭袖型：' : 'Sleeve:'}
              </span>
              {SLEEVE_BLOCK_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOverrideSleeve(opt.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeSleeve === opt.id
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? opt.label.zh : opt.label.en}
                </button>
              ))}
            </div>
          </div>

          {/* 纸样拆解图 vs 缝合实穿图 并排呈现 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 左视口：拆解后的无假人裁片积木 */}
            <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {isZh ? '① 裁片原料视图（无模特纸样）' : '① Disaggregated Pattern Blocks'}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-muted)]">4 BLOCKS</span>
              </div>

              {/* 隔离单块积木切换 */}
              <div className="mb-2.5 flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', zh: '全部 4 块', en: 'All 4' },
                    { id: 'bodice', zh: '躯干片', en: 'Bodice' },
                    { id: 'sleeve', zh: 'IK 袖管', en: 'Sleeves' },
                    { id: 'hem', zh: '下摆', en: 'Hem' },
                    { id: 'accents', zh: '五金', en: 'Accents' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFocusedBlock(item.id)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      focusedBlock === item.id
                        ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {isZh ? item.zh : item.en}
                  </button>
                ))}
              </div>

              <div className="studio-grid-canvas flex h-[340px] items-center justify-center rounded-lg border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-3">
                <div
                  className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-auto"
                  dangerouslySetInnerHTML={{ __html: isolatedPatternSvg }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {isZh
                  ? '单看裁片只是互不粘连的几何切片（支持点击上方按钮单独高亮某 1 块）；直到运行期才由锚点拼装成形。'
                  : 'Viewed alone, assets are separated pattern pieces; runtime joints stitch them cleanly into a full garment.'}
              </p>
            </div>

            {/* 右视口：引擎沿当前姿势实时缝合结果 */}
            <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {isZh ? '② 引擎缝合态（实时锚点驱动）' : '② Stitched Runtime Result'}
                </span>
                <span className="font-mono text-[10px] text-[var(--accent-vermilion)]">
                  {isZh ? pose.name.zh : pose.name.en}
                </span>
              </div>

              <div className="flex h-[372px] items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[radial-gradient(circle_at_50%_36%,#FFFDF9_0%,#F4EFE6_74%,#EBE3D6_100%)] p-2">
                <div
                  className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-auto"
                  dangerouslySetInnerHTML={{ __html: stitchedModelSvg }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {isZh
                  ? '红线为两段 IK 骨架锚点，青色网格为下摆局部 FFD 形变域；驳领与五金扣具保持零扭曲。'
                  : 'Red dashed bones show length-conserving IK anchors; teal grid marks localized hem wind FFD.'}
              </p>
            </div>
          </div>
        </div>

        {/* 右侧：4 类裁片制版规范 + 设计师 JSON 配方契约（5 列） */}
        <div className="space-y-4 lg:col-span-5">
          {/* 4 类裁片积木规范卡片 */}
          <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--paper-rule)] pb-3">
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4 text-[var(--accent-vermilion)]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {isZh ? '4 类裁片积木制版规范' : '4-Piece Pattern Block Contract'}
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">点击左侧高亮</span>
            </div>

            <div className="space-y-2.5">
              {PATTERN_BLOCK_SPECS.map((spec) => {
                const isActive = focusedBlock === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() =>
                      setFocusedBlock((prev) => (prev === spec.id ? 'all' : spec.id))
                    }
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[var(--accent-vermilion)] bg-[var(--paper-canvas)]'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 hover:border-[var(--ink-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {spec.index} · {isZh ? spec.title.zh : spec.title.en}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--accent-vermilion)]">
                        {isActive ? (isZh ? '已隔离预览' : 'Isolated') : isZh ? '隔离查看' : 'Isolate'}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                      {isZh ? spec.rigBinding.zh : spec.rigBinding.en}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {isZh ? spec.deformationRule.zh : spec.deformationRule.en}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-1 border-t border-[var(--paper-rule)] pt-2 text-[11px] text-[var(--ink-secondary)]">
                      <div>
                        <strong className="text-[var(--ink-primary)]">
                          {isZh ? '设计师输入：' : 'Designer: '}
                        </strong>
                        {isZh ? spec.designerInput.zh : spec.designerInput.en}
                      </div>
                      <div>
                        <strong className="text-[var(--ink-primary)]">
                          {isZh ? '引擎计算：' : 'Engine: '}
                        </strong>
                        {isZh ? spec.engineOutput.zh : spec.engineOutput.en}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 设计师只需交付 1 份 JSON 配方 */}
          <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1E7D5C]" aria-hidden="true" />
                <h3 className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                  {isZh ? '高定配方数据契约（CoutureGarmentSpec）' : 'Designer Recipe Contract'}
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                1 → {RUNWAY_POSES.length * SLEEVE_BLOCK_OPTIONS.length} looks
              </span>
            </div>

            <pre className="overflow-auto rounded-xl bg-[#1D1B1A] p-3.5 font-mono text-xs leading-relaxed text-[#F1ECE2]">
              {recipeJsonPreview}
            </pre>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-1">
                <Wind className="h-3.5 w-3.5 text-[#1E7D5C]" aria-hidden="true" />
                {isZh ? '下摆微风 FFD 自动适配' : 'Localized hem wind FFD'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" aria-hidden="true" />
                {isZh ? '规范沉淀：docs/01-architecture/SKELETAL_TRYON_ARCHITECTURE.md' : 'Spec: docs/01-architecture/SKELETAL_TRYON_ARCHITECTURE.md'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 16 层商业画册标准 Z-Plane 渲染栈沉淀表 */}
      <section className="overflow-hidden rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--accent-vermilion)]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              {isZh
                ? '16 层商业时装画册渲染栈（解决叉腰、交叉步与高开叉遮挡不变量）'
                : '16-Layer Editorial Couture Stack (Occlusion Invariants)'}
            </h3>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            src/packages/skeletal-tryon-engine/renderer.ts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 text-[11px] font-medium text-[var(--ink-muted)]">
                <th className="px-5 py-2.5">{isZh ? '层级顺序' : 'Z-Order'}</th>
                <th className="px-4 py-2.5">{isZh ? '渲染槽位 ID' : 'Render Slot'}</th>
                <th className="px-4 py-2.5">{isZh ? '归属模块' : 'Module Owner'}</th>
                <th className="px-5 py-2.5">{isZh ? '防穿模工程不变量' : 'Anti-Clipping Invariant'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--paper-rule)]">
              {RENDER_STACK_16_LAYERS.map((row) => (
                <tr key={row.z} className="hover:bg-[var(--paper-canvas)]/40">
                  <td className="px-5 py-2.5 font-mono font-semibold text-[var(--accent-vermilion)] tabular-nums whitespace-nowrap">
                    {row.z}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--ink-primary)] whitespace-nowrap">
                    {row.slot}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-[var(--ink-primary)] whitespace-nowrap">
                    {isZh ? row.owner.zh : row.owner.en}
                  </td>
                  <td className="px-5 py-2.5 text-[var(--ink-secondary)]">
                    {isZh ? row.note.zh : row.note.en}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
