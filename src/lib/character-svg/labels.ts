import type { Locale, LocalizedText } from '../../types/i18n';
import type {
  AccessoryStyleId,
  BodyBuildId,
  BrowStyleId,
  CheekStyleId,
  ClothingStyleId,
  EyeStyleId,
  FaceShapeId,
  HairStyleId,
  HandGestureId,
  MouthStyleId,
  NoseStyleId,
  PoseId,
  ShoeStyleId,
} from './types';

export const FACE_LABELS: Record<FaceShapeId, LocalizedText> = {
  classicOval: { en: 'Classic Oval', zh: '经典鹅蛋' },
  jadeOval: { en: 'Jade Oval', zh: '温润玉面' },
  melonOval: { en: 'Melon Taper', zh: '东方瓜子' },
  friendlyRound: { en: 'Soft Round', zh: '温润圆脸' },
  softSquare: { en: 'Soft Square', zh: '利落方颌' },
  sculptedJaw: { en: 'Sculpted Jaw', zh: '俊朗轮廓' },
};

export const CHEEK_LABELS: Record<CheekStyleId, LocalizedText> = {
  none: { en: 'Clean', zh: '素净面庞' },
  rosy: { en: 'Rosy Blush', zh: '粉润腮红' },
  peachGlow: { en: 'Peach Glow', zh: '水蜜桃晕' },
  warmGlow: { en: 'Apricot Glow', zh: '暖杏颊彩' },
  freckles: { en: 'Freckles', zh: '雀斑细节' },
};

export const EYE_LABELS: Record<EyeStyleId, LocalizedText> = {
  calmDots: { en: 'Minimal Dots', zh: '极简黑瞳' },
  almondLuminous: { en: 'Luminous Almond', zh: '明眸杏眼' },
  sereneClear: { en: 'Serene Clear', zh: '清冽俊目' },
  phoenixSlant: { en: 'Phoenix Gaze', zh: '瑞凤明眸' },
  softDusk: { en: 'Soft Dusk', zh: '温润浅眸' },
  gentleSmile: { en: 'Gentle Smile', zh: '弯月微笑' },
  crescentSmile: { en: 'Crescent Smile', zh: '月牙笑眼' },
  sparkleOval: { en: 'Bright Oval', zh: '高光圆瞳' },
  sideGlance: { en: 'Side Glance', zh: '侧目神态' },
  relaxedLids: { en: 'Relaxed Lids', zh: '从容舒展' },
  wink: { en: 'Playful Wink', zh: '单眼眨眼' },
  wideCurious: { en: 'Wide Curious', zh: '好奇亮眼' },
};

export const BROW_LABELS: Record<BrowStyleId, LocalizedText> = {
  naturalArc: { en: 'Natural Arch', zh: '自然弯眉' },
  raisedCurious: { en: 'Raised Curious', zh: '挑眉神态' },
  straightCalm: { en: 'Straight Calm', zh: '平直雾眉' },
  thickNatural: { en: 'Bold Natural', zh: '浓密英气' },
  softTilt: { en: 'Soft Tilt', zh: '柔斜眉形' },
  willowLeaf: { en: 'Willow Leaf', zh: '柳叶细眉' },
  scholarStraight: { en: 'Scholar Sword', zh: '清朗剑眉' },
};

export const NOSE_LABELS: Record<NoseStyleId, LocalizedText> = {
  notionHook: { en: 'Classic Hook', zh: '经典勾鼻' },
  minimalCurve: { en: 'Minimal Curve', zh: '极简弧鼻' },
  buttonDot: { en: 'Button Tip', zh: '小巧鼻尖' },
  straightLine: { en: 'Straight Bridge', zh: '直线鼻梁' },
  delicateTip: { en: 'Delicate Tip', zh: '秀气细鼻' },
  softBridge: { en: 'Soft Bridge', zh: '柔和鼻影' },
};

export const MOUTH_LABELS: Record<MouthStyleId, LocalizedText> = {
  gentleSmile: { en: 'Gentle Smile', zh: '微笑弧度' },
  warmBean: { en: 'Warm Smile', zh: '温润浅笑' },
  openLaugh: { en: 'Open Laugh', zh: '开怀大笑' },
  smirk: { en: 'Confident Smirk', zh: '自信挑笑' },
  calmLine: { en: 'Calm Line', zh: '沉静平唇' },
  catSmile: { en: 'Playful Smile', zh: '猫系笑颜' },
  wideGrin: { en: 'Bright Grin', zh: '灿烂阔笑' },
  cherrySmile: { en: 'Petal Tint', zh: '点绛微醺' },
};

export const HAIR_LABELS: Record<HairStyleId, LocalizedText> = {
  curlyCrop: { en: 'Curly Crop', zh: '蓬松小卷短发' },
  neatPart: { en: 'Neat Side Part', zh: '现代三七侧分' },
  bobCut: { en: 'Jaw Bob', zh: '齐腮波波头' },
  longFlow: { en: 'Long Waves', zh: '大波浪长发' },
  highBun: { en: 'Urban High Bun', zh: '都市高丸子头' },
  messyFringe: { en: 'Messy Fringe', zh: '随性微卷碎刘海' },
  wolfMullet: { en: 'Wolf Mullet', zh: '先锋层次狼尾' },
  slickBack: { en: 'Slick Back', zh: '极简质感背头' },
  twinBuns: { en: 'Twin Buns', zh: '俏皮丸子双髻' },
  frenchCurly: { en: 'French Curls', zh: '法式羊毛卷' },
  texturedQuiff: { en: 'Textured Quiff', zh: '纹理蓬松背头' },
  buzzFade: { en: 'Clean Buzz', zh: '利落极简短寸' },
  silkLong: { en: 'Silk Straight', zh: '清冷柔顺黑长直' },
  cloudChignon: { en: 'Cloud Chignon', zh: '云鬓低挽发髻' },
  himeCut: { en: 'Neo Hime Cut', zh: '新中式柔美姬发' },
  airBangsBob: { en: 'Air Bangs Bob', zh: '初恋空气刘海短发' },
  bambooHalfUp: { en: 'Half-Up Silk', zh: '温婉半扎长发' },
  scholarPart: { en: 'Scholar Part', zh: '温润三七侧分' },
  inkCrop: { en: 'Ink Texture Crop', zh: '清爽质感碎盖' },
  osmanthusBun: { en: 'Osmanthus Buns', zh: '簪花双螺发髻' },
  wavyCurtain: { en: 'Wavy Curtain', zh: '八字刘海微卷' },
  highSwordPonytail: { en: 'High Ponytail', zh: '飒爽高束发马尾' },
  republicanWave: { en: 'Vintage Wave', zh: '民国文艺微卷' },
  sideBraided: { en: 'Side Braid', zh: '温润侧麻花辫' },
  gentlemanTopknot: { en: 'Scholar Topknot', zh: '束发玉冠背头' },
  lowPonytail: { en: 'Low Ponytail', zh: '知性温婉低马尾' },
  mingSideBun: { en: 'Ming Side Buns', zh: '明制双丫云髻' },
  modernMulletCrop: { en: 'Oriental Mullet', zh: '东方少年狼尾' },
};

export const BODY_BUILD_LABELS: Record<BodyBuildId, LocalizedText> = {
  slender: { en: 'Slender', zh: '清瘦修长' },
  hourglass: { en: 'Sculpted Waist', zh: '温润纤腰' },
  balanced: { en: 'Balanced', zh: '匀称标准' },
  broad: { en: 'Broad Shoulders', zh: '宽肩挺拔' },
  relaxed: { en: 'Relaxed Fit', zh: '丰润松弛' },
};

export const POSE_LABELS: Record<PoseId, LocalizedText> = {
  standingCalm: { en: 'Standing Calm', zh: '自然立姿' },
  handOnHip: { en: 'Hand on Hip', zh: '单手叉腰' },
  crossedArms: { en: 'Crossed Arms', zh: '双臂环抱' },
  walkingStride: { en: 'Walking Stride', zh: '迈步前行' },
  pocketRelaxed: { en: 'Pocket Relaxed', zh: '插兜松弛' },
  friendlyWave: { en: 'Friendly Wave', zh: '抬手致意' },
  presenting: { en: 'Presenting', zh: '侧身展示' },
  thinkingChin: { en: 'Thinking Chin', zh: '托腮思考' },
  peaceCheer: { en: 'Peace Cheer', zh: '活力比耶' },
  leaningCool: { en: 'Leaning Poise', zh: '微斜倚立' },
};

export const HAND_GESTURE_LABELS: Record<HandGestureId, LocalizedText> = {
  auto: { en: 'Pose Default', zh: '随姿态默认' },
  relaxed: { en: 'Relaxed', zh: '自然舒展' },
  openWave: { en: 'Open Wave', zh: '张开挥手' },
  peaceSign: { en: 'Peace Sign', zh: '比耶手势' },
  thumbsUp: { en: 'Thumbs Up', zh: '竖大拇指' },
  pointing: { en: 'Pointing', zh: '指尖引导' },
  holding: { en: 'Holding Prop', zh: '握持器物' },
  fist: { en: 'Soft Fist', zh: '轻握拳头' },
};

export const CLOTHING_LABELS: Record<ClothingStyleId, LocalizedText> = {
  crewneck: { en: 'Crewneck', zh: '经典圆领卫衣' },
  collarShirt: { en: 'Oxford Shirt', zh: '翻领牛津衬衫' },
  turtleneck: { en: 'Turtleneck', zh: '极简高领毛衣' },
  cardigan: { en: 'Knit Cardigan', zh: '针织开衫内搭' },
  hoodie: { en: 'Drawstring Hoodie', zh: '抽绳连帽卫衣' },
  stripedTee: { en: 'Breton Striped Tee', zh: '海魂条纹短袖' },
  trenchCoat: { en: 'Trench Coat', zh: '英伦翻领风衣' },
  overall: { en: 'Workwear Overalls', zh: '工装背带装' },
  mockNeckJacket: { en: 'Mock-Neck Jacket', zh: '机能立领夹克' },
  silkScarfTee: { en: 'Silk Scarf Shirt', zh: '法式丝巾领衬衫' },
  mandarinShirt: { en: 'Linen Mandarin Shirt', zh: '亚麻立领盘扣' },
  qipaoDress: { en: 'Modern Qipao Dress', zh: '改良斜襟立领裙' },
  frogButtonCoat: { en: 'Frog-Button Coat', zh: '立领盘扣长衫' },
  songBlazer: { en: 'Song Brooch Blazer', zh: '暗门襟胸针西装' },
  zenCrossTop: { en: 'Zen Cross-Collar Top', zh: '素雅交领短袖' },
  inkCardigan: { en: 'Ink Knit Cardigan', zh: '东方针织开衫' },
  cloudCollarVest: { en: 'Cloud-Collar Vest', zh: '宋风云肩马甲' },
  bambooPolo: { en: 'Bamboo Stand Knit', zh: '新中式立领针织' },
  songBeizi: { en: 'Song Beizi Coat', zh: '宋制对襟褙子' },
  cloudShoulderShawl: { en: 'Cloud-Shoulder Tunic', zh: '绣云肩立领衫' },
  mamianSet: { en: 'Ming Mamian Ensemble', zh: '明制袄裙马面' },
  scholarRobe: { en: 'Scholar Cross Robe', zh: '交领禅意长袍' },
};

export const SHOE_LABELS: Record<ShoeStyleId, LocalizedText> = {
  whiteSneakers: { en: 'White Sneakers', zh: '极简小白鞋' },
  pennyLoafers: { en: 'Penny Loafers', zh: '乐福皮鞋' },
  boots: { en: 'Chelsea Boots', zh: '切尔西短靴' },
  clothFlats: { en: 'Embroidered Flats', zh: '新中式布履' },
  silkMules: { en: 'Silk Mules', zh: '缎面穆勒鞋' },
  bareMinimal: { en: 'Minimal Bare', zh: '素足赤脚' },
};

export const ACCESSORY_LABELS: Record<AccessoryStyleId, LocalizedText> = {
  none: { en: 'None', zh: '无配饰' },
  roundWire: { en: 'Round Wire Glasses', zh: '极细圆框眼镜' },
  squareTortoise: { en: 'Tortoise Square', zh: '琥珀方框眼镜' },
  ovalVintage: { en: 'Vintage Oval', zh: '复古椭圆镜框' },
  halfRim: { en: 'Half-Rim Scholar', zh: '半框文人眼镜' },
  browlineGlasses: { en: 'Browline Glasses', zh: '雅致眉框眼镜' },
  tintedSun: { en: 'Tinted Sunglasses', zh: '彩色墨镜' },
  beret: { en: 'Wool Beret', zh: '法式贝雷帽' },
  beanie: { en: 'Knit Beanie', zh: '针织冷帽' },
  headphones: { en: 'Studio Headphones', zh: '头戴式耳机' },
  pearlStuds: { en: 'Pearl Studs', zh: '珍珠耳钉' },
  jadeHairpin: { en: 'Jade Tassel Hairpin', zh: '步摇玉簪' },
  jadeCrown: { en: 'Silver Jade Crown', zh: '素银玉冠发箍' },
  pearlHaircomb: { en: 'Pearl Haircomb', zh: '珍珠发梳' },
  floralHairClip: { en: 'Magnolia Hair Clip', zh: '绒花玉兰发饰' },
  silkRibbon: { en: 'Silk Hair Ribbon', zh: '新中式发带' },
  jadeDrops: { en: 'Jade Drop Earrings', zh: '玉珠耳坠' },
  tasselEarrings: { en: 'Tassel Earrings', zh: '流苏长耳坠' },
  jadePendant: { en: 'Jade Peace Pendant', zh: '平安扣玉佩' },
  leatherTote: { en: 'Leather Tote', zh: '皮质托特包' },
  coffeeCup: { en: 'Coffee Cup', zh: '手捧咖啡杯' },
  camera: { en: 'Vintage Camera', zh: '挂颈复古相机' },
  foldingFan: { en: 'Folding Ink Fan', zh: '文人折扇' },
  teaCup: { en: 'Celadon Teacup', zh: '青瓷茶盏' },
  bambooTote: { en: 'Bamboo Woven Tote', zh: '素麻编织袋' },
  scrollProp: { en: 'Calligraphy Scroll', zh: '书画卷轴' },
};

export function labelOf<K extends string>(
  map: Record<K, LocalizedText>,
  key: K,
  locale: Locale
): string {
  return map[key]?.[locale] ?? key;
}
