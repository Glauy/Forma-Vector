import type { BodyPoseId, CategoryId, FootStanceMode, Point2D } from '../../../types';
import type { IkRenderContext } from '../ikAnatomy';

export type InkTopVariant =
  | 'sleeveless'
  | 'crew'
  | 'turtleneck'
  | 'shirt'
  | 'breton'
  | 'hoodie'
  | 'chineseStand'
  | 'chineseCross'
  | 'lace';

export type InkOuterVariant =
  | 'none'
  | 'openBlazer'
  | 'openLongCoat'
  | 'croppedJacket'
  | 'chineseLongCoat'
  | 'chineseJacket'
  | 'vest';

export type InkBottomVariant =
  | 'pants'
  | 'widePants'
  | 'croppedPants'
  | 'shorts'
  | 'skirtMini'
  | 'skirtLong';

/** 三档 Open Peeps 多元群像体格的模板比例修饰系数 */
export interface InkBuildMetrics {
  /** 髋胯横向倍率 */
  hipScale: number;
  /** 腰部横向倍率 */
  waistScale: number;
  /** 肩宽与胸廓倍率 */
  shoulderScale: number;
  /** 裤管/大腿围度倍率 */
  legThickness: number;
  /** 手臂与衣袖围度倍率 */
  armThickness: number;
}

/** 经语义归一化后的黑白手绘墨线服饰搭配意图 */
export interface InkOutfitStyle {
  topVariant: InkTopVariant;
  isShortSleeve: boolean;
  isWideSleeveTop: boolean;
  isLongHemTop: boolean;
  outerVariant: InkOuterVariant;
  isWideSleeveOuter: boolean;
  isChineseOuter: boolean;
  bottomVariant: InkBottomVariant;
  isLongSkirt: boolean;
  isMingLongSkirt: boolean;
  isPleatedSkirt: boolean;
  isSlitSkirt: boolean;
  hasBelt: boolean;
  hasSuspenders: boolean;
  hasCargoPockets: boolean;
}

/** 单个姿态模板下解算出的全身关节与锚点几何状态 */
export interface InkPoseGeometry {
  poseId: BodyPoseId;
  /** 重心前倾/左右偏移后的躯干偏移量 */
  torsoShiftX: number;
  hipCx: number;
  waistCx: number;
  leftShoulder: Point2D;
  rightShoulder: Point2D;
  leftElbow: Point2D;
  rightElbow: Point2D;
  leftWrist: Point2D;
  rightWrist: Point2D;
  leftArmFront: boolean;
  rightArmFront: boolean;
  leftHandPocket: boolean;
  rightHandPocket: boolean;
  /** 当为 crossedArms 时启用抱臂专用前景交叠臂路径，不再绘制普通分离手臂 */
  isCrossedArms: boolean;
  leftKnee: Point2D;
  rightKnee: Point2D;
  leftAnkle: Point2D;
  rightAnkle: Point2D;
  leftFootMode: FootStanceMode;
  rightFootMode: FootStanceMode;
  shoulderTiltY: number;
  hipTiltY: number;
}

/** Open Peeps 姿势绑定整身插画模板最终输出的多平面图层与高亮切片 */
export interface InkTemplateLayers {
  outerwearBack: string;
  legsBase: string;
  socks: string;
  torsoBase: string;
  bottoms: string;
  shoesFront: string;
  innerTop: string;
  outerwearFront: string;
  armLeftBack: string;
  armRightBack: string;
  armLeftFront: string;
  innerLeftSleeveFront: string;
  outerLeftSleeveFront: string;
  handLeftFront: string;
  armRightFront: string;
  innerRightSleeveFront: string;
  outerRightSleeveFront: string;
  handRightFront: string;
  /** 各分类对应的轮廓高亮碎片（供舞台 hover/选中轮廓发光使用） */
  highlightByCategory: Partial<Record<CategoryId, string[]>>;
}

export type InkPoseTemplateBuilder = (
  ctx: IkRenderContext,
  style: InkOutfitStyle,
  build: InkBuildMetrics
) => InkTemplateLayers;
