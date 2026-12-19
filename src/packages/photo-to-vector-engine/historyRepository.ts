import type { VectorHistoryRecord, VectorHistoryRepository } from './types';

const STORAGE_KEY = 'forma-vector:photo-to-vector:history:v1';
const MAX_HISTORY_ITEMS = 16;

function safeReadList(storage: Storage | null): VectorHistoryRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is VectorHistoryRecord =>
        Boolean(item && typeof item.id === 'string' && typeof item.results === 'object')
    );
  } catch {
    return [];
  }
}

function safePersistList(storage: Storage | null, records: VectorHistoryRecord[]): void {
  if (!storage) return;
  let candidate = records.slice(0, MAX_HISTORY_ITEMS);
  while (candidate.length > 0) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(candidate));
      return;
    } catch {
      // 超出 localStorage 配额时优先淘汰最旧的非置顶记录
      const evictIdx = [...candidate].reverse().findIndex((r) => !r.pinned);
      if (evictIdx === -1) {
        candidate = candidate.slice(0, candidate.length - 1);
      } else {
        const realIdx = candidate.length - 1 - evictIdx;
        candidate = [...candidate.slice(0, realIdx), ...candidate.slice(realIdx + 1)];
      }
    }
  }
}

/**
 * 本地浏览器仓储适配器（Repository Pattern 默认实现）：
 * 提供会话与刷新后的转换历史回溯；后续接入 Firebase Firestore 时只需编写同接口适配器替换依赖注入。
 */
export class LocalStorageVectorHistoryRepository implements VectorHistoryRepository {
  readonly adapterName = 'local-storage-v1';
  private memoryFallback: VectorHistoryRecord[] = [];

  private getStorage(): Storage | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      // Ignore restricted iframe storage environments
    }
    return null;
  }

  async list(): Promise<VectorHistoryRecord[]> {
    const storage = this.getStorage();
    const list = storage ? safeReadList(storage) : [...this.memoryFallback];
    return list.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async save(record: VectorHistoryRecord): Promise<void> {
    const existing = await this.list();
    const filtered = existing.filter((item) => item.id !== record.id);
    const next = [record, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    this.memoryFallback = next;
    safePersistList(this.getStorage(), next);
  }

  async togglePin(id: string): Promise<VectorHistoryRecord | null> {
    const existing = await this.list();
    let updated: VectorHistoryRecord | null = null;
    const next = existing.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, pinned: !item.pinned };
      return updated;
    });
    this.memoryFallback = next;
    safePersistList(this.getStorage(), next);
    return updated;
  }

  async remove(id: string): Promise<void> {
    const existing = await this.list();
    const next = existing.filter((item) => item.id !== id);
    this.memoryFallback = next;
    safePersistList(this.getStorage(), next);
  }

  async clear(): Promise<void> {
    this.memoryFallback = [];
    const storage = this.getStorage();
    try {
      storage?.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const defaultVectorHistoryRepository: VectorHistoryRepository =
  new LocalStorageVectorHistoryRepository();

/** 将上传原图压缩为轻量化缩略图，供历史记录卡片展示并节省本地存储配额 */
export function createThumbnailDataUrl(sourceDataUrl: string, maxEdge = 180): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || 200;
        const h = img.naturalHeight || 200;
        const ratio = Math.min(1, maxEdge / Math.max(w, h));
        const cw = Math.max(24, Math.round(w * ratio));
        const ch = Math.max(24, Math.round(h * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(sourceDataUrl);
          return;
        }
        ctx.fillStyle = '#F7F4EC';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      } catch {
        resolve(sourceDataUrl);
      }
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

export function triggerSvgFileDownload(svg: string, fileName: string): void {
  const safeName = fileName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5-]/g, '_');
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerPngFileDownload(
  svg: string,
  viewBox: string,
  fileName: string,
  scale = 3
): Promise<void> {
  return new Promise((resolve, reject) => {
    const parts = viewBox.trim().split(/\s+/).map(Number);
    const vbW = parts.length === 4 && parts[2] > 0 ? parts[2] : 400;
    const vbH = parts.length === 4 && parts[3] > 0 ? parts[3] : 400;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vbW * scale);
        canvas.height = Math.round(vbH * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('无法创建 PNG 渲染上下文'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) {
            reject(new Error('PNG 导出失败'));
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const link = document.createElement('a');
          const safeName = fileName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5-]/g, '_');
          link.href = pngUrl;
          link.download = `${safeName}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
          resolve();
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('SVG 转 PNG 解码失败'));
    };
    img.src = url;
  });
}
