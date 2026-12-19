import { getPersonaSeedById } from '../../data/portrait/styles';
import type { Locale, LocalizedText } from '../../types/i18n';

/**
 * Domain catalog translations for component display names, palettes,
 * curated character roles/notes, and anchor labels.
 * Technical IDs (componentId, slot, hex, schemaVersion) remain untranslated.
 */

export const COMPONENT_LABELS: Record<string, LocalizedText> = {
  // Poses
  'pose-relaxed': { en: 'Studio Poise', zh: '松弛站姿' },
  'pose-holding-prop': { en: 'Raised Hand & Prop', zh: '举手执物' },
  'pose-thoughtful-chin': { en: 'Thoughtful Rest', zh: '托腮沉思' },
  'pose-pocket-stroll': { en: 'Pocket Stroll', zh: '插袋漫步' },
  'pose-graceful-greeting': { en: 'Editorial Sleeve Poise', zh: '垂袖雅立' },
  'pose-crossed-poise': { en: 'Folded Arms', zh: '抱臂立姿' },
  'pose-hand-on-hip': { en: 'Hand-on-Hip Poise', zh: '叉腰立姿' },
  'pose-friendly-wave': { en: 'Friendly Wave', zh: '挥手致意' },
  'pose-presenting': { en: 'Editorial Presenting', zh: '展臂示意' },
  // Heads
  'head-editorial-oval': { en: 'Editorial Oval', zh: '经典鹅蛋脸' },
  'head-sculpted-jaw': { en: 'Sculpted Square', zh: '雕塑方颌' },
  'head-heart-taper': { en: 'Delicate Heart', zh: '纤巧心形脸' },
  'head-jade-oval': { en: 'Jade Melon-Seed', zh: '温润瓜子脸' },
  'head-gentle-round': { en: 'Warm Soft Round', zh: '柔润圆脸' },
  // Eyes
  'eyes-calm-almond': { en: 'Calm Almond', zh: '沉静杏眼' },
  'eyes-lidded-studio': { en: 'Lidded Editorial', zh: '微垂松弛眼' },
  'eyes-bright-curious': { en: 'Bright Curious', zh: '明亮好奇眼' },
  'eyes-warm-crescent': { en: 'Warm Crescent', zh: '弯月笑眼' },
  'eyes-phoenix-slant': { en: 'Luminous Phoenix', zh: '清朗凤眼' },
  'eyes-clear-gaze': { en: 'Clear Poised Gaze', zh: '清澈朗眸' },
  'eyes-soft-dusk': { en: 'Soft Dusk Gaze', zh: '温婉暮眸' },
  'eyes-serene-gaze': { en: 'Serene Scholar Gaze', zh: '端方墨瞳' },
  // Brows
  'brows-natural-arch': { en: 'Natural Arch', zh: '自然弯眉' },
  'brows-thick-straight': { en: 'Thick Graphic', zh: '浓密平眉' },
  'brows-inquisitive': { en: 'Asymmetric Raised', zh: '挑眉神态' },
  'brows-willow-leaf': { en: 'Willow Leaf', zh: '新中式柳叶眉' },
  'brows-scholar-straight': { en: 'Scholar Poised Brow', zh: '文雅剑眉' },
  // Noses
  'nose-ligne-angle': { en: 'Crisp Ligne Angle', zh: '明晰折线鼻' },
  'nose-soft-tip': { en: 'Delicate Tip', zh: '柔和鼻尖' },
  'nose-sculpted-bridge': { en: 'Architectural Bridge', zh: '立体高鼻梁' },
  'nose-minimal-curve': { en: 'Minimalist Ink Curve', zh: '极简写意鼻' },
  // Mouths
  'mouth-serene-smirk': { en: 'Serene Smirk', zh: '淡然微扬' },
  'mouth-warm-smile': { en: 'Warm Smile', zh: '舒展微笑' },
  'mouth-thoughtful-line': { en: 'Poised Neutral', zh: '笃定平唇' },
  'mouth-editorial-rouge': { en: 'Editorial Lip', zh: '质感红唇' },
  'mouth-petal-tint': { en: 'Soft Rose Lip', zh: '点绛花瓣唇' },
  'mouth-gentle-calm': { en: 'Gentle Calm Smile', zh: '含蓄清笑' },
  // Blush / Makeup
  'blush-none': { en: 'Clean Skin', zh: '纯净素颜' },
  'blush-hatch': { en: 'Ink Hatch Cheek', zh: '排线腮红' },
  'blush-freckles': { en: 'Editorial Freckles', zh: '自然雀斑' },
  'blush-peach-glow': { en: 'Peach Mist Blush', zh: '微醺桃晕妆' },
  'blush-tear-mole': { en: 'Tear Mole & Rouge', zh: '眼尾泪痣妆' },
  'blush-cinnabar-mark': { en: 'Delicate Plum Huadian', zh: '眉心梅花钿' },
  // Hair Back
  'hair-back-crop': { en: 'Tailored Crop', zh: '利落短发' },
  'hair-back-french-bob': { en: 'French Bob', zh: '法式波波头' },
  'hair-back-long-waves': { en: 'Long Editorial Waves', zh: '长波浪披发' },
  'hair-back-atelier-bun': { en: 'Sculpted Top Bun', zh: '高盘发髻' },
  'hair-back-curly-halo': { en: 'Curly Halo', zh: '蓬松卷发廓形' },
  'hair-back-cloud-chignon': { en: 'Cloud Low Chignon', zh: '流云低盘发' },
  'hair-back-hime-long': { en: 'Silk Hime Long', zh: '丝滑公主长直发' },
  'hair-back-half-up': { en: 'Bamboo Half-Up', zh: '束冠半扎长发' },
  'hair-back-osmanthus-buns': { en: 'Osmanthus Double Buns', zh: '双丸子桂花髻' },
  'hair-back-high-ponytail': { en: 'High Sword Ponytail', zh: '飒爽高马尾' },
  'hair-back-republican-wave': { en: 'Soft Retro Wave Bob', zh: '民国复古卷波波' },
  'hair-back-scholar-topknot': { en: 'Scholar Topknot', zh: '文人束发顶髻' },
  'hair-back-side-braid': { en: 'Woven Side Braid', zh: '垂肩麻花辫' },
  'hair-back-wolf-mullet': { en: 'Layered Wolf Mullet', zh: '现代层次狼尾' },
  'hair-back-low-ponytail': { en: 'Low Ribbed Ponytail', zh: '低挽垂马尾' },
  'hair-back-ming-side-buns': { en: 'Ming Twin Cloud Buns', zh: '明制双丫云髻' },
  'hair-back-wavy-curtain': { en: 'Soft Wavy Mid-Length', zh: '微卷波浪中长发' },
  'hair-back-textured-quiff': { en: 'Textured Quiff', zh: '立体纹理背头' },
  'hair-back-ink-crop': { en: 'Ink Scholar Crop', zh: '新中式清逸短发' },
  // Hair Front
  'hair-front-swept-part': { en: 'Side-Swept Part', zh: '偏分斜刘海' },
  'hair-front-blunt-bangs': { en: 'Architectural Bangs', zh: '齐整平刘海' },
  'hair-front-curtain-locks': { en: 'Curtain Framing', zh: '中分八字刘海' },
  'hair-front-messy-wisps': { en: 'Messy Studio Wisps', zh: '随性碎发刘海' },
  'hair-front-air-bangs': { en: 'Airy Wispy Fringe', zh: '轻薄空气刘海' },
  'hair-front-jade-locks': { en: 'Sculpted Cheek Locks', zh: '新中式垂鬓' },
  'hair-front-scholar-part': { en: 'Scholar 3/7 Part', zh: '三七儒雅偏分' },
  'hair-front-republican-wave': { en: 'Retro S-Wave Fringe', zh: '复古手推波刘海' },
  // Garments
  'garment-studio-trench': { en: 'Studio Trench Coat', zh: '工作室长风衣' },
  'garment-ribbed-turtleneck': { en: 'Ribbed Turtleneck', zh: '罗纹高领针织' },
  'garment-chore-jacket': { en: 'Artist Chore Jacket', zh: '艺术家工装夹克' },
  'garment-pleated-blazer': { en: 'Editorial Blazer & Pleats', zh: '廓形西装百褶裙' },
  'garment-kimono-wrap': { en: 'Asymmetric Wrap Coat', zh: '斜襟系带长衫' },
  'garment-frog-coat': { en: 'Frog-Button Long Coat', zh: '盘扣立领长袍' },
  'garment-cloud-vest': { en: 'Cloud-Collar Vest & Skirt', zh: '云肩马甲马面裙' },
  'garment-song-collar-robe': { en: 'Song Cross-Collar Top', zh: '宋韵交领短衫' },
  'garment-song-beizi': { en: 'Song Beizi Long Coat', zh: '宋制对襟褙子' },
  'garment-cloud-shawl': { en: 'Cloud-Shoulder Tunic', zh: '绣云肩立领衫' },
  'garment-qipao-modern': { en: 'Modern Mandarin Qipao', zh: '改良立领旗袍' },
  'garment-scholar-robe': { en: 'Scholar Cross-Collar Robe', zh: '文人交领长袍' },
  'garment-mandarin-shirt': { en: 'Mandarin Collar Shirt', zh: '新中式立领盘扣衫' },
  'garment-mamian-set': { en: 'Ming Jacket & Mamian Skirt', zh: '明制袄裙马面套装' },
  'garment-song-blazer': { en: 'Song Tailored Blazer', zh: '新中式宋韵西装' },
  'garment-zen-cross-top': { en: 'Zen Cross-Collar Top', zh: '禅意交领棉麻衫' },
  'garment-bomber-jacket': { en: 'Studio Bomber Jacket', zh: '当代飞行员夹克' },
  'garment-knit-cardigan': { en: 'Editorial Knit Cardigan', zh: '学院针织开衫' },
  // Footwear
  'shoes-minimal-sneakers': { en: 'Minimalist Sneakers', zh: '极简帆布板鞋' },
  'shoes-chelsea-boots': { en: 'Chelsea Boots', zh: '切尔西短靴' },
  'shoes-penny-loafers': { en: 'Penny Loafers', zh: '复古乐福皮鞋' },
  'shoes-embroidered-flats': { en: 'Neo-Chinese Cloth Flats', zh: '新中式圆头布鞋' },
  'shoes-silk-mules': { en: 'Silk Pointed Mules', zh: '真丝尖头穆勒鞋' },
  // Eyewear
  'eyewear-none': { en: 'No Eyewear', zh: '无眼镜' },
  'eyewear-round-wire': { en: 'Architectural Round', zh: '极简圆框镜' },
  'eyewear-tinted-acetate': { en: 'Tinted Acetate', zh: '染色板材墨镜' },
  'eyewear-tortoise-square': { en: 'Tortoise Square', zh: '玳瑁方框镜' },
  'eyewear-half-rim': { en: 'Half-Rim Scholar', zh: '文人半框平光镜' },
  'eyewear-round-sunglasses': { en: 'Vintage Round Shades', zh: '复古圆框墨镜' },
  // Headwear
  'headwear-none': { en: 'Bare Head', zh: '无帽饰' },
  'headwear-wool-beret': { en: 'Painter Beret', zh: '画家羊毛贝雷帽' },
  'headwear-studio-headphones': { en: 'Studio Headphones', zh: '监听头戴耳机' },
  'headwear-knit-beanie': { en: 'Ribbed Studio Beanie', zh: '罗纹毛线冷帽' },
  'headwear-jade-hairpin': { en: 'Jade Tassel Hairpin', zh: '翡翠流苏发簪' },
  'headwear-jade-crown': { en: 'Silver Jade Guan', zh: '青玉银发冠' },
  'headwear-pearl-comb': { en: 'Pearl Crown Comb', zh: '珍珠弧形发梳' },
  'headwear-osmanthus-clip': { en: 'Osmanthus Blossom Clip', zh: '桂花发夹' },
  'headwear-silk-ribbon': { en: 'Silk Crown Ribbon', zh: '真丝发带蝴蝶结' },
  // Ear Jewelry
  'ear-none': { en: 'No Earrings', zh: '无耳饰' },
  'ear-brass-hoops': { en: 'Brass Hoops', zh: '黄铜圆环' },
  'ear-pearl-drops': { en: 'Ceramic Drops', zh: '釉瓷吊坠耳环' },
  'ear-jade-drops': { en: 'Jade Teardrop', zh: '青玉水滴耳坠' },
  'ear-silver-bars': { en: 'Linear Silver Bars', zh: '极简银条耳饰' },
  // Neckwear & Brooches
  'neckwear-none': { en: 'Clean Collar', zh: '净面衣领' },
  'neckwear-silk-scarf': { en: 'Knotted Silk Scarf', zh: '方巾小丝巾' },
  'neckwear-jade-pendant': { en: 'Cinnabar Jade Pendant', zh: '朱砂平安扣挂坠' },
  'neckwear-cloud-lock': { en: 'Silver Cloud Pendant', zh: '银丝祥云锁挂饰' },
  'neckwear-camera-strap': { en: 'Neck-Strap Camera', zh: '挂颈胶片相机' },
  'neckwear-ginkgo-brooch': { en: 'Brass Ginkgo Brooch', zh: '银杏铜质胸针' },
  // Hand Props
  'prop-none': { en: 'Empty Hand', zh: '空手' },
  'prop-ceramic-cup': { en: 'Ceramic Espresso', zh: '陶瓷浓缩咖啡杯' },
  'prop-analog-camera': { en: 'Rangefinder Camera', zh: '旁轴胶片相机' },
  'prop-botanical-stem': { en: 'Botanical Branch', zh: '手执植物花枝' },
  'prop-sketchbook': { en: 'Linen Sketchbook', zh: '亚麻速写本' },
  'prop-folding-fan': { en: 'Ink Folding Fan', zh: '水墨竹骨折扇' },
  'prop-celadon-teacup': { en: 'Celadon Teacup', zh: '青瓷盏茶托' },
  'prop-woven-tote': { en: 'Artisan Leather Tote', zh: '手工植鞣托特包' },
  'prop-scroll': { en: 'Calligraphy Scroll', zh: '书画卷轴' },
  'prop-bamboo-tote': { en: 'Woven Bamboo Basket', zh: '竹编手提篮' },
};

export const PALETTE_LABELS: Record<string, { name: LocalizedText; note: LocalizedText }> = {
  'pal-vermilion-press': {
    name: { en: 'Vermilion Press', zh: '朱砂印社' },
    note: {
      en: 'Warm archival skin with studio vermilion & indigo ink',
      zh: '暖调典藏肤色搭配工作室朱砂红与靛蓝服饰',
    },
  },
  'pal-kyoto-botanist': {
    name: { en: 'Kyoto Botanist', zh: '京都草木' },
    note: {
      en: 'Porcelain warmth paired with moss linen & terracotta',
      zh: '温润瓷白肤色搭配苔藓亚麻绿与陶土橙',
    },
  },
  'pal-amber-atelier': {
    name: { en: 'Amber Reserve', zh: '琥珀典藏' },
    note: {
      en: 'Rich chestnut complexion with ochre wool & slate blue',
      zh: '深邃栗色肤调搭配赭黄羊毛与石板蓝',
    },
  },
  'pal-nordic-risograph': {
    name: { en: 'Nordic Risograph', zh: '北欧孔版' },
    note: {
      en: 'Cool alabaster tones with cobalt knit & mustard accent',
      zh: '冷白纸感肤色搭配钴蓝针织与芥末黄点缀',
    },
  },
  'pal-espresso-monograph': {
    name: { en: 'Espresso Monograph', zh: '浓咖画册' },
    note: {
      en: 'Deep umber skin with chalk cream & forest green',
      zh: '深棕肤色搭配粉笔米白与森林墨绿',
    },
  },
  'pal-sienna-dusk': {
    name: { en: 'Sienna Dusk', zh: '赭石暮色' },
    note: {
      en: 'Golden olive skin with plum wool & warm brass',
      zh: '暖橄榄肤色搭配梅子深紫与黄铜点缀',
    },
  },
  'pal-celadon-ink': {
    name: { en: 'Celadon & Pine Ink', zh: '天青松烟' },
    note: {
      en: 'Neo-Chinese Ru-ware celadon with pine charcoal & silk rice paper',
      zh: '新中式汝窑天青搭配松烟墨绿与熟宣米白',
    },
  },
  'pal-cinnabar-silk': {
    name: { en: 'Cinnabar & Indigo Silk', zh: '丹砂织靛' },
    note: {
      en: 'Song-dynasty mineral indigo paired with lacquered cinnabar & raw linen',
      zh: '宋韵矿物群青搭配朱砂点绛与原色生麻',
    },
  },
};

export const PRESET_META_LABELS: Record<
  string,
  { archetype: LocalizedText; editorialNote: LocalizedText }
> = {
  'preset-sora-botanist': {
    archetype: { en: 'Editorial Botanist', zh: '植物系杂志插画师' },
    editorialNote: {
      en: 'Defined by a tilted wool beret, wire rounds, and a multi-layer French bob framing a calm gaze.',
      zh: '斜戴陶土红贝雷帽与圆框细边镜，前后双层法式波波头自然包裹脸颊，手持植物花枝。',
    },
  },
  'preset-lin-qinghe': {
    archetype: { en: 'Neo-Chinese Gallery Curator', zh: '新中式画廊策展人' },
    editorialNote: {
      en: 'Full-body Neo-Chinese study in an open Song Beizi silk coat, sculpted cloud chignon pierced by a jade tassel hairpin, and folding ink fan.',
      zh: '身着宋制对襟褙子与圆头布鞋，流云低髻斜插翡翠流苏发簪，手执水墨竹骨折扇。',
    },
  },
  'preset-milo-archivist': {
    archetype: { en: 'Vinyl & Print Archivist', zh: '黑胶与印刷品档案员' },
    editorialNote: {
      en: 'Sculpted square jaw paired with tinted vermilion acetate frames, ribbed knit turtleneck, studio headphones, and espresso cup.',
      zh: '硬朗方颌轮廓搭配染色板材墨镜、罗纹高领针织与头戴式监听耳机，手捧浓缩咖啡。',
    },
  },
  'preset-shen-wanzhou': {
    archetype: { en: 'Tea House Ceramicist', zh: '新中式茶器主理人' },
    editorialNote: {
      en: 'Neo-Chinese scalloped cloud-shoulder tunic paired with silver cloud locket, half-up ribbon hair, delicate plum huadian, and celadon teacup.',
      zh: '云肩立领衫搭配银丝祥云锁与真丝穆勒鞋，眉心点梅花花钿，半扎束发手捧青瓷盏。',
    },
  },
  'preset-pei-architect': {
    archetype: { en: 'Song Courtyard Architect', zh: '宋韵营造建筑师' },
    editorialNote: {
      en: 'Scholar topknot anchored with a silver jade crown guan, cross-collar full robe with waist sash, and serene sleeve posture.',
      zh: '顶束青玉银发冠配三七儒雅偏分，身着文人交领长袍与平安扣挂坠，呈垂袖雅立之姿。',
    },
  },
  'preset-claire-architect': {
    archetype: { en: 'Monograph Architect', zh: '建筑专刊设计师' },
    editorialNote: {
      en: 'Chignon top bun, knotted silk scarf, tailored blazer pleats, and warm crescent gaze holding a sketchbook.',
      zh: '高盘发髻搭配真丝方巾、廓形西装与百褶中裙，弯月笑眼尽显从容，手执亚麻速写本。',
    },
  },
  'preset-su-illustrator': {
    archetype: { en: 'Ink & Silk Illustrator', zh: '水墨丹青插画师' },
    editorialNote: {
      en: 'High sword ponytail crowned with a silk bow ribbon, modern mandarin qipao dress, luminous almond eyes, and bamboo folding fan.',
      zh: '飒爽高马尾系真丝蝴蝶结，身着改良立领旗袍配尖头穆勒鞋，清朗凤眼手持折扇。',
    },
  },
  'preset-kenji-photographer': {
    archetype: { en: '35mm Documentary Photographer', zh: '35mm 纪实摄影师' },
    editorialNote: {
      en: 'Curious wide gaze beneath messy studio wisps, paired with an indigo trench coat, neck-strap camera, and pocket stroll.',
      zh: '随性碎发与罗纹冷帽下是好奇目光，身着靛蓝长风衣与切尔西靴，胸前悬挂旁轴胶片相机。',
    },
  },
  'preset-wen-botanical': {
    archetype: { en: 'Garden & Textile Archivist', zh: '园林草木织造主理人' },
    editorialNote: {
      en: 'Twin osmanthus crown buns adorned with floral clips, cloud-collar brocade vest & mamian skirt, and freshly cut botanical branch.',
      zh: '双丸子桂花髻点缀桂花发夹，云肩马甲配织锦马面裙与祥云锁，手执新鲜植物花枝。',
    },
  },
  'preset-nadia-ceramicist': {
    archetype: { en: 'Stoneware Ceramicist', zh: '粗陶手作艺术家' },
    editorialNote: {
      en: 'Expressive curly halo silhouette, brass hoop earrings, thoughtful chin posture, tortoise frames, and chalk-cream chore coat.',
      zh: '极具张力的卷发廓形搭配玳瑁方框镜、黄铜耳环与粉白工装夹克，呈托腮思考姿态。',
    },
  },
  'preset-yu-calligrapher': {
    archetype: { en: 'Neo-Chinese Bookbinder', zh: '古籍装帧修复师' },
    editorialNote: {
      en: 'Long hime silk cut with half-rim scholar glasses, Song-style cross-collar tunic, serene sleeve poise, and cinnabar jade pendant.',
      zh: '丝滑长直发与垂鬓搭配半框学者镜、宋韵交领短衫与银条耳坠，呈垂袖雅立之姿。',
    },
  },
  'preset-lorelei-camille': {
    archetype: { en: 'Editorial Ink Illustrator', zh: '杂志手绘插画师' },
    editorialNote: {
      en: 'Curated Lorelei Ink portrait mounted via the isolated DiceBear plugin adapter (CC0 1.0) with VectorCore SVG normalization.',
      zh: '通过独立外置插件适配层接入的 Lorelei 手绘肖像（CC0 协议），并经由 VectorCore 统一清洗规范化。',
    },
  },
  'preset-peeps-mateo': {
    archetype: { en: 'Product Storyboarder', zh: '产品故事板画师' },
    editorialNote: {
      en: 'Curated Open Peeps hand-drawn bust character routed through the isolated DiceBear plugin adapter (CC0 1.0).',
      zh: '通过独立外置插件适配层接入的 Open Peeps 手绘人物（CC0 协议），支持确定性 Seed 与造型参数独立变体。',
    },
  },
};

export const ANCHOR_LABELS: Record<string, LocalizedText> = {
  'neck-pivot': { en: 'Neck Pivot', zh: '颈部枢轴' },
  'torso-center': { en: 'Torso Center', zh: '躯干中心' },
  'neck-collar': { en: 'Collar Mount', zh: '领口饰物挂点' },
  collar: { en: 'Collar Mount', zh: '领口基准点' },
  'hand-grip': { en: 'Hand Grip', zh: '手部握持点' },
  'neck-socket': { en: 'Neck Socket', zh: '颈窝衔接点' },
  'head-center': { en: 'Head Center', zh: '头部中心' },
  crown: { en: 'Crown', zh: '头顶冠点' },
  'eye-bridge': { en: 'Eye Bridge', zh: '眉眼鼻梁点' },
  'nose-anchor': { en: 'Nose Bridge', zh: '鼻部基准点' },
  'mouth-anchor': { en: 'Mouth Anchor', zh: '嘴部基准点' },
  'ear-left': { en: 'Left Ear', zh: '左耳挂点' },
  'ear-right': { en: 'Right Ear', zh: '右耳挂点' },
};

export function localizeComponentName(id: string, fallback: string, locale: Locale): string {
  return COMPONENT_LABELS[id]?.[locale] ?? fallback;
}

export function localizePaletteName(id: string, fallback: string, locale: Locale): string {
  return PALETTE_LABELS[id]?.name[locale] ?? fallback;
}

export function localizePaletteNote(id: string, fallback: string, locale: Locale): string {
  return PALETTE_LABELS[id]?.note[locale] ?? fallback;
}

export function localizePresetMeta(
  id: string,
  fallbackArchetype: string,
  fallbackNote: string,
  locale: Locale,
  personaKey?: string
): { archetype: string; editorialNote: string } {
  const entry = PRESET_META_LABELS[id];
  if (!entry) {
    if (personaKey) {
      const persona = getPersonaSeedById(personaKey);
      if (persona) {
        return {
          archetype: persona.archetype[locale],
          editorialNote: fallbackNote,
        };
      }
    }
    const generatedArchetypes: Record<string, LocalizedText> = {
      'Neo-Chinese Inspiration': { en: 'Neo-Chinese Inspiration', zh: '新中式灵感角色' },
      'Modern Editorial Study': { en: 'Modern Editorial Study', zh: '现代风尚灵感角色' },
      'Studio Study': { en: 'Studio Study', zh: '画室草稿研究' },
    };
    const mapped = generatedArchetypes[fallbackArchetype];
    return {
      archetype: mapped ? mapped[locale] : fallbackArchetype,
      editorialNote: fallbackNote,
    };
  }
  const isCustomArchetype =
    fallbackArchetype !== entry.archetype.en && fallbackArchetype !== entry.archetype.zh;
  return {
    archetype: isCustomArchetype ? fallbackArchetype : entry.archetype[locale],
    editorialNote: entry.editorialNote[locale],
  };
}

export function localizePersonaName(
  fallbackName: string,
  locale: Locale,
  personaKey?: string
): string {
  if (!personaKey) return fallbackName;
  const persona = getPersonaSeedById(personaKey);
  return persona ? persona.name[locale] : fallbackName;
}

export function localizeAnchorLabel(anchorId: string, fallback: string, locale: Locale): string {
  return ANCHOR_LABELS[anchorId]?.[locale] ?? fallback;
}
