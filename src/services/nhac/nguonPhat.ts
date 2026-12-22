/**
 * Bài này phát từ đâu, và MỖI NGƯỜI được thấy link gì (MUS-14, 22/12/2026).
 *
 * Khoá R2 và link `media.cuongthai.com/audio/...` KHÔNG BAO GIỜ rời máy chủ, trừ với quản trị (cần khoá để biết bài đã lưu
 * R2). Người được nghe nhận `audioUrl` = link phát có vé 10 phút.
 */
import { config } from '../../config/env.js';
import { getStorageProvider } from '../../storage/StorageProvider.js';
import { taoVe } from './veNghe.js';
import type { NguoiNghe } from '../musicAccess.service.js';

export type NguonPhat =
  | { loai: 'r2'; khoa: string }
  | { loai: 'cuc-bo'; duong: string }
  | { loai: 'youtube'; videoId: string; url: string }
  | { loai: 'ngoai'; url: string }
  | null;

const laHttp = (s: string) => /^https?:\/\//i.test(s);

export function maYouTube(url: string | null | undefined): string | null {
  return /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url ?? '')?.[1] ?? null;
}

export function nguonPhat(t: { localPath?: string | null; audioUrl?: string | null }): NguonPhat {
  for (const raw of [t.localPath, t.audioUrl]) {
    const s = (raw ?? '').trim();
    if (!s) continue;
    if (!laHttp(s)) {
      if (s.startsWith('/') || s.startsWith('uploads/')) return { loai: 'cuc-bo', duong: s };
      return { loai: 'r2', khoa: s };
    }
    const videoId = maYouTube(s);
    if (videoId) return { loai: 'youtube', videoId, url: s };
    // Bài cũ / bài robot tải: link công khai của chính kho mình ⇒ quy về khoá để phát qua cổng.
    const khoa = getStorageProvider().keyFromUrl(s);
    if (khoa) return { loai: 'r2', khoa };
    return { loai: 'ngoai', url: s };
  }
  return null;
}

export function linkPhat(trackId: number, ve: string): string {
  return `${config.publicBaseUrl.replace(/\/+$/, '')}/api/v1/music/stream/${trackId}?ve=${ve}`;
}

const TRUONG_KIN = ['localPath', 'cloudinaryUrl', 'supabasePath'] as const;

/** Che khoá kho + ký link cho một object bài nhạc bất kỳ (MusicTrack, hoặc DTO có `trackId`). */
export function cheMotBai(bai: Record<string, unknown>, nguoi: NguoiNghe, ve: string, daCap?: Set<number>): Record<string, unknown> {
  const id = Number(bai.trackId ?? bai.id);
  const n = nguonPhat(bai as { localPath?: string | null; audioUrl?: string | null });
  const ra: Record<string, unknown> = { ...bai };
  if (!nguoi.laChu) for (const k of TRUONG_KIN) if (k in ra) ra[k] = null;
  if ('publicId' in ra && !maYouTube(ra.publicId as string | null)) ra.publicId = null;
  if (n?.loai === 'youtube' || n?.loai === 'ngoai') ra.audioUrl = n.url;
  else if (n && Number.isInteger(id) && id > 0) { ra.audioUrl = linkPhat(id, ve); daCap?.add(id); }
  else ra.audioUrl = null;
  return ra;
}

/** Đi khắp thân JSON trả về, che mọi object có `audioUrl`/`localPath` (`daCap` gom id những bài vừa cấp link). Chạy ở cổng ⇒ tuyến nhạc mới thêm cũng tự được che. */
export function cheKhapNoi(x: unknown, nguoi: NguoiNghe, daCap?: Set<number>, ve = taoVe(nguoi.userId)): unknown {
  if (Array.isArray(x)) return x.map((v) => cheKhapNoi(v, nguoi, daCap, ve));
  if (!x || typeof x !== 'object') return x;
  const p = Object.getPrototypeOf(x);
  if (p !== Object.prototype && p !== null) return x; // Date, Decimal, Buffer…
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) o[k] = cheKhapNoi(v, nguoi, daCap, ve);
  return 'audioUrl' in o || 'localPath' in o ? cheMotBai(o, nguoi, ve, daCap) : o;
}
