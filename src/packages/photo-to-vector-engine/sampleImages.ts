import type { VectorConversionInput } from './types';

export interface SampleSpecimenDescriptor {
  id: string;
  label: { zh: string; en: string };
  category: { zh: string; en: string };
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

/**
 * 内置三组零外链标准测试样本（人像肖像 / 时装半身 / 静物构图），
 * 由 Canvas 实时渲染为高清晰 PNG 位图，方便用户一键横向对比三条图转矢量路线。
 */
export const SAMPLE_SPECIMENS: SampleSpecimenDescriptor[] = [
  {
    id: 'portrait-editorial',
    label: { zh: '东方人像肖像', en: 'Editorial Portrait' },
    category: { zh: '测试人像三路对比', en: 'Portrait Benchmark' },
    width: 400,
    height: 460,
    draw(ctx, w, h) {
      // 柔和画室纸张底色
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#EFE9DC');
      bg.addColorStop(1, '#E2D8C5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 暖色日晕装饰圆
      ctx.fillStyle = '#D96B4F';
      ctx.beginPath();
      ctx.arc(200, 178, 124, 0, Math.PI * 2);
      ctx.fill();

      // 后发轮廓
      ctx.fillStyle = '#201C1B';
      ctx.beginPath();
      ctx.ellipse(200, 185, 84, 102, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(118, 185, 164, 128);

      // 外套与立领内搭
      ctx.fillStyle = '#2A4340';
      ctx.beginPath();
      ctx.moveTo(76, 460);
      ctx.quadraticCurveTo(96, 336, 162, 314);
      ctx.lineTo(238, 314);
      ctx.quadraticCurveTo(304, 336, 324, 460);
      ctx.closePath();
      ctx.fill();

      // 奶油色针织内搭
      ctx.fillStyle = '#F6F1E7';
      ctx.beginPath();
      ctx.moveTo(156, 316);
      ctx.lineTo(200, 405);
      ctx.lineTo(244, 316);
      ctx.closePath();
      ctx.fill();

      // 颈部与颈影
      ctx.fillStyle = '#F0CBB1';
      ctx.fillRect(182, 258, 36, 62);
      ctx.fillStyle = '#DDA989';
      ctx.beginPath();
      ctx.ellipse(200, 272, 18, 10, 0, 0, Math.PI);
      ctx.fill();

      // 脸庞轮廓
      ctx.fillStyle = '#F5D5BC';
      ctx.beginPath();
      ctx.ellipse(200, 198, 60, 74, 0, 0, Math.PI * 2);
      ctx.fill();

      // 柔和腮红
      ctx.fillStyle = 'rgba(218, 114, 92, 0.28)';
      ctx.beginPath();
      ctx.ellipse(164, 214, 16, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(236, 214, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // 眉眼鼻唇
      ctx.strokeStyle = '#241E1C';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(160, 182);
      ctx.quadraticCurveTo(174, 175, 188, 180);
      ctx.moveTo(212, 180);
      ctx.quadraticCurveTo(226, 175, 240, 182);
      ctx.stroke();

      ctx.fillStyle = '#231D1B';
      ctx.beginPath();
      ctx.ellipse(174, 198, 7, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(226, 198, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 细圆镜框
      ctx.strokeStyle = '#9D6B3B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(174, 198, 20, 0, Math.PI * 2);
      ctx.moveTo(194, 198);
      ctx.lineTo(206, 198);
      ctx.moveTo(246, 198);
      ctx.arc(226, 198, 20, 0, Math.PI * 2);
      ctx.stroke();

      // 鼻梁与暖红微笑唇
      ctx.strokeStyle = '#C78E6E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(200, 202);
      ctx.lineTo(197, 222);
      ctx.lineTo(204, 224);
      ctx.stroke();

      ctx.fillStyle = '#B84A39';
      ctx.beginPath();
      ctx.moveTo(184, 240);
      ctx.quadraticCurveTo(200, 250, 216, 240);
      ctx.quadraticCurveTo(200, 236, 184, 240);
      ctx.fill();

      // 前额分缝刘海
      ctx.fillStyle = '#1E1A19';
      ctx.beginPath();
      ctx.moveTo(136, 188);
      ctx.quadraticCurveTo(148, 118, 204, 116);
      ctx.quadraticCurveTo(256, 120, 266, 190);
      ctx.quadraticCurveTo(242, 146, 206, 144);
      ctx.quadraticCurveTo(164, 148, 136, 188);
      ctx.fill();
    },
  },
  {
    id: 'fashion-trench',
    label: { zh: '风衣贝雷帽人物', en: 'Beret & Trench Look' },
    category: { zh: '穿搭与色彩提取', en: 'Wardrobe & Palette' },
    width: 400,
    height: 460,
    draw(ctx, w, h) {
      ctx.fillStyle = '#F3EFE6';
      ctx.fillRect(0, 0, w, h);

      // 建筑拱门背景
      ctx.fillStyle = '#D7DFDF';
      ctx.beginPath();
      ctx.arc(200, 175, 136, Math.PI, 0);
      ctx.lineTo(336, 460);
      ctx.lineTo(64, 460);
      ctx.closePath();
      ctx.fill();

      // 驼色大衣剪影
      ctx.fillStyle = '#B98957';
      ctx.beginPath();
      ctx.moveTo(106, 460);
      ctx.lineTo(132, 266);
      ctx.lineTo(268, 266);
      ctx.lineTo(294, 460);
      ctx.closePath();
      ctx.fill();

      // 藏青双排扣翻领
      ctx.fillStyle = '#253244';
      ctx.beginPath();
      ctx.moveTo(160, 266);
      ctx.lineTo(200, 355);
      ctx.lineTo(240, 266);
      ctx.closePath();
      ctx.fill();

      // 红色丝巾点缀
      ctx.fillStyle = '#C84331';
      ctx.beginPath();
      ctx.ellipse(200, 274, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(212, 278);
      ctx.lineTo(234, 348);
      ctx.lineTo(210, 342);
      ctx.closePath();
      ctx.fill();

      // 颈部与头部
      ctx.fillStyle = '#F3D1B9';
      ctx.fillRect(186, 226, 28, 42);
      ctx.beginPath();
      ctx.ellipse(200, 176, 46, 56, 0, 0, Math.PI * 2);
      ctx.fill();

      // 栗色短发
      ctx.fillStyle = '#4B2E22';
      ctx.beginPath();
      ctx.arc(200, 166, 52, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();

      // 朱红贝雷帽
      ctx.fillStyle = '#B8392B';
      ctx.beginPath();
      ctx.ellipse(206, 126, 68, 26, -0.14, 0, Math.PI * 2);
      ctx.fill();

      // 墨镜与红唇
      ctx.fillStyle = '#1B1A19';
      ctx.fillRect(164, 168, 30, 18);
      ctx.fillRect(206, 168, 30, 18);
      ctx.fillRect(194, 174, 12, 4);

      ctx.fillStyle = '#C04436';
      ctx.beginPath();
      ctx.ellipse(200, 208, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'still-life-citrus',
    label: { zh: '陶壶与柑橘静物', en: 'Ceramic & Citrus Still Life' },
    category: { zh: '检验非人像描摹 vs 语义直出', en: 'Object Benchmark' },
    width: 440,
    height: 360,
    draw(ctx, w, h) {
      // 暖米墙面与桌面
      ctx.fillStyle = '#F2ECE1';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#D5C7B2';
      ctx.fillRect(0, 248, w, h - 248);

      // 投射阴影
      ctx.fillStyle = '#B6A58D';
      ctx.beginPath();
      ctx.ellipse(198, 284, 118, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // 钴蓝手冲陶壶
      ctx.fillStyle = '#2B4C7E';
      ctx.beginPath();
      ctx.moveTo(126, 276);
      ctx.quadraticCurveTo(116, 174, 152, 134);
      ctx.lineTo(222, 134);
      ctx.quadraticCurveTo(256, 174, 246, 276);
      ctx.closePath();
      ctx.fill();

      // 陶壶高光带与壶盖
      ctx.fillStyle = '#5D80B6';
      ctx.beginPath();
      ctx.ellipse(160, 202, 14, 52, -0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1D3354';
      ctx.fillRect(148, 118, 78, 18);
      ctx.beginPath();
      ctx.arc(187, 110, 12, 0, Math.PI * 2);
      ctx.fill();

      // 壶把
      ctx.strokeStyle = '#2B4C7E';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(248, 198, 32, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // 橄榄枝叶
      ctx.fillStyle = '#3F6B4E';
      ctx.beginPath();
      ctx.ellipse(294, 212, 34, 14, -0.55, 0, Math.PI * 2);
      ctx.ellipse(330, 228, 30, 12, 0.35, 0, Math.PI * 2);
      ctx.fill();

      // 柑橘双果
      ctx.fillStyle = '#E06D2B';
      ctx.beginPath();
      ctx.arc(296, 266, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F29F3D';
      ctx.beginPath();
      ctx.arc(282, 254, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#D9532F';
      ctx.beginPath();
      ctx.arc(348, 278, 28, 0, Math.PI * 2);
      ctx.fill();
    },
  },
];

export function renderSampleSpecimenInput(specimenId: string): VectorConversionInput {
  const spec = SAMPLE_SPECIMENS.find((s) => s.id === specimenId) ?? SAMPLE_SPECIMENS[0];
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    spec.draw(ctx, spec.width, spec.height);
  }
  return {
    imageDataUrl: canvas.toDataURL('image/png'),
    mimeType: 'image/png',
    sourceName: `${spec.label.zh}.png`,
    width: spec.width,
    height: spec.height,
  };
}
