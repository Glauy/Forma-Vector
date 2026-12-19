import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sanitizePoseDescriptor } from './src/packages/character-engine/core/poseDescriptor';
import { PARTS_BY_CATEGORY } from './src/packages/character-engine/registry/catalogRegistry';
import type { CategoryId } from './src/packages/character-data/types';
import { sanitizeVectorSvg } from './src/packages/photo-to-vector-engine/svgSanitizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;
const HEX6_PATTERN = /^#[0-9a-fA-F]{6}$/;

const ARM_SCHEMA = {
  type: 'object',
  properties: {
    plane: { type: 'string', enum: ['front', 'back'] },
    elbowOutNorm: { type: 'number' },
    elbowDropNorm: { type: 'number' },
    wristAnchor: {
      type: 'string',
      enum: [
        'headTop',
        'earSide',
        'neckSide',
        'chestCenter',
        'waistSide',
        'hipSide',
        'thighFront',
        'hipPocket',
        'freeDrop',
      ],
    },
    wristDxNorm: { type: 'number' },
    wristDyNorm: { type: 'number' },
    handMode: {
      type: 'string',
      enum: [
        'relaxed',
        'grip',
        'hip',
        'pocket',
        'crossed',
        'touchHair',
        'touchNeck',
        'restOnThigh',
        'openShow',
      ],
    },
  },
  required: [
    'plane',
    'elbowOutNorm',
    'elbowDropNorm',
    'wristAnchor',
    'wristDxNorm',
    'wristDyNorm',
    'handMode',
  ],
};

const LEG_SCHEMA = {
  type: 'object',
  properties: {
    kneeOutNorm: { type: 'number' },
    kneeYOffsetNorm: { type: 'number' },
    ankleOutNorm: { type: 'number' },
    ankleYOffsetNorm: { type: 'number' },
    footMode: {
      type: 'string',
      enum: ['front-three-quarter', 'side-three-quarter', 'lifted-pointed'],
    },
  },
  required: [
    'kneeOutNorm',
    'kneeYOffsetNorm',
    'ankleOutNorm',
    'ankleYOffsetNorm',
    'footMode',
  ],
};

const POSE_EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    label: {
      type: 'object',
      properties: {
        zh: { type: 'string' },
        en: { type: 'string' },
      },
      required: ['zh', 'en'],
    },
    summary: { type: 'string' },
    torso: {
      type: 'object',
      properties: {
        pelvisShiftNorm: { type: 'number' },
        shoulderTiltDeg: { type: 'number' },
        hipTiltDeg: { type: 'number' },
        headTiltDeg: { type: 'number' },
      },
      required: ['pelvisShiftNorm', 'shoulderTiltDeg', 'hipTiltDeg', 'headTiltDeg'],
    },
    leftArm: ARM_SCHEMA,
    rightArm: ARM_SCHEMA,
    leftLeg: LEG_SCHEMA,
    rightLeg: LEG_SCHEMA,
  },
  required: ['label', 'summary', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'],
};

const POSE_EXTRACTION_PROMPT = `Analyze the standing human pose in the provided reference image and convert it into normalized 2D character rig parameters.

Important coordinate conventions (viewer / canvas perspective):
- "leftArm" and "leftLeg" mean the figure on the LEFT side of the image canvas (negative X outward).
- "rightArm" and "rightLeg" mean the figure on the RIGHT side of the image canvas (positive X outward).
- "elbowOutNorm": outward horizontal reach relative to shoulder width (0.2 = tucked close, 0.9 = raised wide).
- "elbowDropNorm": vertical drop relative to torso height (-0.35 = raised above shoulder like touching hair, 0.0 = shoulder height, 0.56 = natural relaxed elbow).
- "wristAnchor": pick the closest semantic body target ("headTop", "earSide", "neckSide", "chestCenter", "waistSide", "hipSide", "thighFront", "hipPocket", "freeDrop").
- "wristDxNorm" / "wristDyNorm": fine offset relative to the chosen wristAnchor (-1.0 to 1.0; positive wristDxNorm extends outward away from spine for left/right except chestCenter where +x is right).
- "torso.pelvisShiftNorm": horizontal hip contrapposto shift (-1.0 left, 0 center, +1.0 right).
- "torso.shoulderTiltDeg" / "hipTiltDeg" / "headTiltDeg": gentle tilt in degrees (-10 to +10).
- "leg.ankleYOffsetNorm": vertical ankle offset relative to ground (0 = grounded, -0.44 = calf kicked/lifted off ground with footMode "lifted-pointed").
- Provide a concise Chinese+English label (e.g. zh: "单手撩发站姿", en: "Hair-Touch Stance") and a 1-sentence Chinese summary describing weight distribution and limb placement.`;

const RIG_CATEGORY_KEYS: readonly CategoryId[] = [
  'silhouette',
  'pose',
  'emotion',
  'headShape',
  'hair',
  'eyes',
  'brows',
  'nose',
  'mouth',
  'cheek',
  'innerTop',
  'outerwear',
  'bottoms',
  'socks',
  'shoes',
  'eyewear',
  'headwear',
  'neckBag',
  'prop',
] as const;

const RIG_VALID_IDS: Record<CategoryId, Set<string>> = Object.fromEntries(
  RIG_CATEGORY_KEYS.map((cat) => [cat, new Set(PARTS_BY_CATEGORY[cat].map((p) => p.id))])
) as Record<CategoryId, Set<string>>;

const RIG_PART_CATALOG_PROMPT = RIG_CATEGORY_KEYS.map((cat) => {
  const entries = PARTS_BY_CATEGORY[cat]
    .map((p) => `${p.id}(${p.label.en}/${p.label.zh})`)
    .join(', ');
  return `- ${cat}: ${entries}`;
}).join('\n');

const RIG_MAP_SCHEMA = {
  type: 'object',
  properties: {
    characterName: { type: 'string' },
    summary: { type: 'string' },
    regionId: {
      type: 'string',
      enum: [
        'cn-jiangnan',
        'cn-north',
        'cn-lingnan',
        'cn-southwest',
        'cn-northwest',
        'global-eastasia',
        'global-west',
      ],
    },
    parts: {
      type: 'object',
      properties: {
        ...Object.fromEntries(
          RIG_CATEGORY_KEYS.map((cat) => [
            cat,
            { type: 'string', enum: PARTS_BY_CATEGORY[cat].map((p) => p.id) },
          ])
        ),
        pupilShape: { type: 'string', enum: ['round', 'almond', 'sparkle'] },
      },
      required: [...RIG_CATEGORY_KEYS, 'pupilShape'],
    },
    colors: {
      type: 'object',
      properties: {
        skin: { type: 'string' },
        hair: { type: 'string' },
        iris: { type: 'string' },
        lips: { type: 'string' },
        topPrimary: { type: 'string' },
        topSecondary: { type: 'string' },
        outerPrimary: { type: 'string' },
        outerSecondary: { type: 'string' },
        bottomsPrimary: { type: 'string' },
        bottomsSecondary: { type: 'string' },
        shoesPrimary: { type: 'string' },
        shoesSecondary: { type: 'string' },
        accentPrimary: { type: 'string' },
        accentSecondary: { type: 'string' },
      },
      required: [
        'skin',
        'hair',
        'iris',
        'lips',
        'topPrimary',
        'topSecondary',
        'outerPrimary',
        'outerSecondary',
        'bottomsPrimary',
        'bottomsSecondary',
        'shoesPrimary',
        'shoesSecondary',
        'accentPrimary',
        'accentSecondary',
      ],
    },
  },
  required: ['characterName', 'summary', 'regionId', 'parts', 'colors'],
};

const SEMANTIC_STYLE_INSTRUCTIONS: Record<string, { labelZh: string; prompt: string }> = {
  'flat-editorial': {
    labelZh: '极简扁平杂志插画',
    prompt:
      'Modern flat editorial vector illustration (NYT / Monocle editorial style): bold harmonious color planes, clean geometric Bezier silhouettes, crisp shadow blocks with subtle depth, zero messy strokes.',
  },
  'ligne-claire': {
    labelZh: '经典欧漫清线',
    prompt:
      'European Ligne Claire vector illustration (Hergé / Tintin tradition): uniform crisp dark ink contour outlines (stroke-width 2 to 2.5, round linecap/linejoin), clean flat cel fills with minimal shadow planes.',
  },
  'fashion-sketch': {
    labelZh: '高定时装插画',
    prompt:
      'Editorial couture fashion vector illustration: refined fluid Bezier contours, elegant tonal shading with 1-2 soft linearGradients, delicate accent highlights, warm gallery paper balance.',
  },
  'geometric-emblem': {
    labelZh: '几何构成徽章',
    prompt:
      'Bauhaus / Mid-century geometric vector emblem: distilled iconic shapes, strong figure-ground contrast, disciplined 4-to-7 color palette, ultra-clean minimal anchor curves suitable for logos and icons.',
  },
};

const SEMANTIC_DETAIL_BUDGET: Record<string, string> = {
  minimal: 'Use 12 to 24 clean, bold SVG graphic elements total. Maximize clarity and abstraction.',
  balanced: 'Use 24 to 48 well-crafted SVG graphic elements organized into semantic <g> layers.',
  rich: 'Use 45 to 80 refined layered SVG paths with highlights, shadows, and clean structural details.',
};

interface ValidatedImagePayload {
  mimeType: string;
  base64: string;
}

function validateUploadedImagePayload(
  body: { imageBase64?: unknown; mimeType?: unknown } | undefined
): { ok: true; data: ValidatedImagePayload } | { ok: false; status: number; error: string } {
  const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const rawBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';

  if (!ALLOWED_IMAGE_MIMES.has(rawMime)) {
    return { ok: false, status: 400, error: '仅支持 PNG、JPG 或 WebP 格式的图片。' };
  }

  const strippedBase64 = rawBase64.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '').trim();
  if (!strippedBase64 || !BASE64_PATTERN.test(strippedBase64)) {
    return { ok: false, status: 400, error: '图片编码格式无效，请重新选择图片。' };
  }

  const decoded = Buffer.from(strippedBase64, 'base64');
  if (decoded.length === 0 || decoded.length > MAX_IMAGE_BYTES) {
    return { ok: false, status: 400, error: '图片大小超过 6MB 限制，请压缩后再试。' };
  }

  return { ok: true, data: { mimeType: rawMime, base64: strippedBase64 } };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractTextFromInteraction(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const record = interaction as {
    output_text?: unknown;
    outputs?: Array<{ type?: string; text?: string }>;
  };
  if (typeof record.output_text === 'string' && record.output_text.trim()) {
    return record.output_text.trim();
  }
  if (Array.isArray(record.outputs)) {
    const textPart = record.outputs.find(
      (o) => typeof o?.text === 'string' && o.text.trim().length > 0
    );
    if (textPart?.text) return textPart.text.trim();
  }
  return '';
}

function resolveUpstreamErrorStatus(err: unknown): number {
  const status =
    typeof (err as { status?: unknown })?.status === 'number'
      ? (err as { status: number }).status
      : 502;
  return status === 429 ? 429 : status >= 500 ? status : 502;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 参考图视觉姿态识别代理路由：严格在服务端持有 GEMINI_API_KEY，校验上传体积与格式后抽取归一化骨骼语义参数
  app.post('/api/character-creator/extract-pose', async (req: Request, res: Response) => {
    try {
      const validated = validateUploadedImagePayload(req.body);
      if (!validated.ok) {
        res.status(validated.status).json({ error: validated.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: '服务端未配置有效的 GEMINI_API_KEY，暂无法运行参考图姿态识别。',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        input: [
          {
            type: 'image',
            mime_type: validated.data.mimeType,
            data: validated.data.base64,
          },
          {
            type: 'text',
            text: POSE_EXTRACTION_PROMPT,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: POSE_EXTRACTION_SCHEMA,
        },
      });

      const rawOutput = extractTextFromInteraction(interaction);
      if (!rawOutput) {
        res.status(502).json({
          error: '视觉模型未返回有效姿态结构，请更换全身清晰参考图重试。',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawOutput) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: '姿态结构解析失败，请重试或改用预设姿态微调。',
        });
        return;
      }

      const pose = sanitizePoseDescriptor(
        {
          ...parsed,
          id: 'reference-pose',
          source: 'reference',
        },
        'atEase'
      );
      pose.source = 'reference';

      const summary =
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 160)
          : `${pose.label.zh}（参考图提取）`;

      res.json({ pose, summary });
    } catch (err) {
      const safeStatus = resolveUpstreamErrorStatus(err);
      res.status(safeStatus).json({
        error:
          safeStatus === 429
            ? '当前视觉姿态识别请求过多，请稍后再试。'
            : '参考图姿态识别服务暂时不可用，请稍后重试。',
      });
    }
  });

  // Route B：多模态视觉语义直出 SVG（服务端持有 API Key + 白名单 SVG 净化）
  app.post('/api/photo-to-vector/semantic-svg', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        stylePreset?: unknown;
        detailLevel?: unknown;
        width?: unknown;
        height?: unknown;
      };

      const validated = validateUploadedImagePayload(body);
      if (!validated.ok) {
        res.status(validated.status).json({ error: validated.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: '服务端未配置有效的 GEMINI_API_KEY，暂无法运行多模态语义直出路线。',
        });
        return;
      }

      const styleKey =
        typeof body.stylePreset === 'string' && body.stylePreset in SEMANTIC_STYLE_INSTRUCTIONS
          ? body.stylePreset
          : 'flat-editorial';
      const detailKey =
        typeof body.detailLevel === 'string' && body.detailLevel in SEMANTIC_DETAIL_BUDGET
          ? body.detailLevel
          : 'balanced';

      const rawW = Number(body.width);
      const rawH = Number(body.height);
      const vbW = 400;
      const vbH =
        Number.isFinite(rawW) && Number.isFinite(rawH) && rawW > 0 && rawH > 0
          ? Math.max(240, Math.min(560, Math.round((rawH / rawW) * 400)))
          : 400;
      const targetViewBox = `0 0 ${vbW} ${vbH}`;

      const styleSpec = SEMANTIC_STYLE_INSTRUCTIONS[styleKey];
      const detailSpec = SEMANTIC_DETAIL_BUDGET[detailKey];

      const semanticPrompt = `You are a master vector illustrator. Study the uploaded image carefully (subject silhouette, composition, proportions, facial/object structure, and color mood) and recreate it as a clean, art-directed standalone SVG vector artwork.

Art Direction: ${styleSpec.prompt}
Detail Budget: ${detailSpec}

Strict Technical Rules:
1. Output ONLY a single valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="${targetViewBox}">...</svg> document. No markdown prose outside the SVG.
2. Organize elements into semantic <g> layers (e.g., <g id="backdrop">, <g id="subject">, <g id="features">, <g id="highlights">).
3. Draw the backdrop first covering 0 0 ${vbW} ${vbH}, then draw the main subject well-framed and faithfully reflecting the uploaded image's composition and colors.
4. Use ONLY safe SVG vector primitives (<path>, <circle>, <ellipse>, <rect>, <polygon>, <polyline>, <line>, <g>, <defs>, <linearGradient>, <radialGradient>, <stop>, <clipPath>).
5. NEVER include <script>, <style>, <image>, <foreignObject>, <text>, <use>, event attributes, or external URLs.
6. Use crisp cubic/quadratic Bezier paths (M, C, Q, L, Z) with clean rounded coordinates and harmonious #RRGGBB hex colors.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        input: [
          {
            type: 'image',
            mime_type: validated.data.mimeType,
            data: validated.data.base64,
          },
          {
            type: 'text',
            text: semanticPrompt,
          },
        ],
      });

      const rawOutput = extractTextFromInteraction(interaction);
      const sanitized = sanitizeVectorSvg(rawOutput, targetViewBox);
      if (!sanitized) {
        res.status(502).json({
          error: '多模态模型未生成合法的 SVG 矢量路径，请尝试更换清晰主体图片或重试。',
        });
        return;
      }

      res.json({
        ...sanitized,
        summary: `语义重绘（${styleSpec.labelZh}）· ${sanitized.pathCount} 个矢量图元`,
      });
    } catch (err) {
      const safeStatus = resolveUpstreamErrorStatus(err);
      res.status(safeStatus).json({
        error:
          safeStatus === 429
            ? '多模态语义生成请求频率过高，请稍后再试。'
            : '多模态语义直出服务暂时不可用，请稍后重试。',
      });
    }
  });

  // Route C：人像积木参数映射（服务端严格约束 PARTS_BY_CATEGORY 合法枚举与色槽）
  app.post('/api/photo-to-vector/rig-map', async (req: Request, res: Response) => {
    try {
      const validated = validateUploadedImagePayload(req.body);
      if (!validated.ok) {
        res.status(validated.status).json({ error: validated.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: '服务端未配置有效的 GEMINI_API_KEY，暂无法运行人像积木参数映射。',
        });
        return;
      }

      const rigPrompt = `Inspect the uploaded image and map the main person or character (or anthropomorphized persona if non-human) to our parametric modular SVG character rig.

Select the SINGLE closest matching part ID for every category strictly from the allowed catalog below:
${RIG_PART_CATALOG_PROMPT}

Guidelines:
- Match hairstyle, hair color, skin tone, facial features, expression, eyewear, headwear, and clothing silhouette/colors as closely as possible to the uploaded image.
- If the image only shows head/bust (no visible legs/shoes), choose tasteful matching bottoms, socks ("none" if uncertain), and shoes harmonious with the upper outfit.
- If there is no outerwear, eyewear, headwear, neckBag, cheek/beard, or handheld prop visible, pick "none".
- All color values MUST be valid 6-digit hex strings like "#2B2623".
- Provide a concise Chinese characterName (2-6 chars) and a 1-sentence Chinese summary explaining which visual traits were matched from the photo.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        input: [
          {
            type: 'image',
            mime_type: validated.data.mimeType,
            data: validated.data.base64,
          },
          {
            type: 'text',
            text: rigPrompt,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RIG_MAP_SCHEMA,
        },
      });

      const rawOutput = extractTextFromInteraction(interaction);
      if (!rawOutput) {
        res.status(502).json({
          error: '视觉模型未返回角色积木映射参数，请更换清晰人像或主体图重试。',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawOutput) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: '角色映射结构解析失败，请稍后重试。',
        });
        return;
      }

      const rawParts = (parsed.parts ?? {}) as Record<string, unknown>;
      const validatedParts: Record<string, string> = {};
      const matchedTraits: Array<{ label: string; value: string }> = [];

      const TRAIT_SUMMARY_KEYS: Array<{ key: CategoryId; label: string }> = [
        { key: 'hair', label: '发型' },
        { key: 'emotion', label: '神情' },
        { key: 'innerTop', label: '上装' },
        { key: 'outerwear', label: '外套' },
        { key: 'bottoms', label: '下装' },
        { key: 'eyewear', label: '眼镜' },
        { key: 'headwear', label: '头饰' },
      ];

      for (const cat of RIG_CATEGORY_KEYS) {
        const candidate = typeof rawParts[cat] === 'string' ? rawParts[cat] : '';
        if (RIG_VALID_IDS[cat].has(candidate)) {
          validatedParts[cat] = candidate;
        }
      }

      if (
        rawParts.pupilShape === 'round' ||
        rawParts.pupilShape === 'almond' ||
        rawParts.pupilShape === 'sparkle'
      ) {
        validatedParts.pupilShape = rawParts.pupilShape;
      }

      for (const item of TRAIT_SUMMARY_KEYS) {
        const pickedId = validatedParts[item.key];
        if (!pickedId || pickedId === 'none') continue;
        const partMeta = PARTS_BY_CATEGORY[item.key].find((p) => p.id === pickedId);
        if (partMeta) {
          matchedTraits.push({ label: item.label, value: partMeta.label.zh });
        }
      }

      const rawColors = (parsed.colors ?? {}) as Record<string, unknown>;
      const validatedColors: Record<string, string> = {};
      for (const [slot, val] of Object.entries(rawColors)) {
        if (typeof val === 'string' && HEX6_PATTERN.test(val.trim())) {
          validatedColors[slot] = val.trim().toUpperCase();
        }
      }

      const characterName =
        typeof parsed.characterName === 'string' && parsed.characterName.trim()
          ? parsed.characterName.trim().slice(0, 24)
          : '参考图角色';

      const summary =
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 160)
          : '已从上传图片抽取五官、发型与穿搭积木参数。';

      const allowedRegions = new Set([
        'cn-jiangnan',
        'cn-north',
        'cn-lingnan',
        'cn-southwest',
        'cn-northwest',
        'global-eastasia',
        'global-west',
      ]);
      const regionId =
        typeof parsed.regionId === 'string' && allowedRegions.has(parsed.regionId)
          ? parsed.regionId
          : 'cn-jiangnan';

      res.json({
        characterName,
        regionId,
        summary,
        parts: validatedParts,
        colors: validatedColors,
        matchedTraits,
      });
    } catch (err) {
      const safeStatus = resolveUpstreamErrorStatus(err);
      res.status(safeStatus).json({
        error:
          safeStatus === 429
            ? '人像积木映射请求频率过高，请稍后再试。'
            : '人像积木映射服务暂时不可用，请稍后重试。',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
