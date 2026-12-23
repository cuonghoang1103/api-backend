/**
 * Bài này phát từ đâu, và MỖI NGƯỜI được thấy link gì (MUS-14, 22/12/2026).
 *
 * Khoá R2 và link `media.cuongthai.com/audio/...` KHÔNG BAO GIỜ rời máy chủ, trừ với quản trị (cần khoá để biết bài đã lưu
 * R2). Người được nghe nhận `audioUrl` = link phát có vé 10 phút.
 */
import { config } from '../../config/env.js';
import { prisma } from '../../config/database.js';
import { getStorageProvider } from '../../storage/StorageProvider.js';
import { CHON_NGHE, cachNghe, maCuaBai, type DongNghe } from './cachNghe.js';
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
  return /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec((url ?? '').slice(0, 2000))?.[1] ?? null;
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
const laBai = (o: Record<string, unknown>) => 'audioUrl' in o || 'localPath' in o;
const idCua = (o: Record<string, unknown>) => Number(o.trackId ?? o.id);

function duyet(x: unknown, gap: (o: Record<string, unknown>) => void): void {
  if (Array.isArray(x)) { for (const v of x) duyet(v, gap); return; }
  if (!x || typeof x !== 'object') return;
  const p = Object.getPrototypeOf(x);
  if (p !== Object.prototype && p !== null) return; // Date, Decimal, Buffer…
  for (const v of Object.values(x)) duyet(v, gap);
  if (laBai(x as Record<string, unknown>)) gap(x as Record<string, unknown>);
}

/** Che khoá kho + gắn đường nghe cho một bài, theo dòng CSDL thật (không tin các trường mà truy vấn lỡ chọn thiếu). */
export function cheMotBai(bai: Record<string, unknown>, t: DongNghe | undefined, nguoi: NguoiNghe, ve: string): Record<string, unknown> {
  const ra: Record<string, unknown> = { ...bai };
  if (!nguoi.laChu || !t) for (const k of TRUONG_KIN) if (k in ra) ra[k] = null;
  if ('publicId' in ra && !maYouTube(ra.publicId as string | null)) ra.publicId = null;
  if (!t) { ra.audioUrl = null; return ra; }
  const cach = cachNghe(t, nguoi);
  const ma = maCuaBai(t);
  const n = nguonPhat(t);
  ra.cachNghe = cach;
  ra.audioUrl = cach === 'tep' ? linkPhat(t.id, ve) : ma ? `https://www.youtube.com/watch?v=${ma}` : n?.loai === 'ngoai' ? n.url : null;
  ra.lufs = t.lufs; ra.dinhDb = t.dinhDb;
  ra.giayPhep = t.giayPhep; ra.linkGiayPhep = t.linkGiayPhep; ra.linkNguon = t.linkNguon; ra.tamTrang = t.tamTrang;
  // Trình phát và trang nhạc cần biết bài này thuộc Không gian để không trộn nó vào thư viện.
  if (t.maNguon && ra.category === 'NORMAL') ra.category = 'KHONG_GIAN';
  if (nguoi.laChu) { ra.coQuyenPhat = t.coQuyenPhat; ra.nguonQuyen = t.nguonQuyen; ra.hocBai = t.hocBai; }
  else for (const k of ['nguonQuyen', 'nguoiThemId', 'maNguon']) delete ra[k];
  return ra;
}

/**
 * Đi khắp thân JSON trả về, che mọi object có `audioUrl`/`localPath`. Chạy ở cổng ⇒ tuyến nhạc mới thêm cũng tự được che.
 * Một truy vấn cho cả lô. `daCap` gom id những bài vừa cấp link tệp.
 */
export async function cheKhapNoi(x: unknown, nguoi: NguoiNghe, daCap?: Set<number>): Promise<unknown> {
  const ids = new Set<number>();
  duyet(x, (o) => { const id = idCua(o); if (Number.isInteger(id) && id > 0) ids.add(id); });
  let co = false; duyet(x, () => { co = true; });
  if (!co) return x;
  const dong = new Map<number, DongNghe>(ids.size
    ? (await prisma.musicTrack.findMany({ where: { id: { in: [...ids] } }, select: CHON_NGHE })).map((t) => [t.id, t]) : []);
  const ve = taoVe(nguoi.userId);
  const di = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(di);
    if (!v || typeof v !== 'object') return v;
    const p = Object.getPrototypeOf(v);
    if (p !== Object.prototype && p !== null) return v;
    const o: Record<string, unknown> = {};
    for (const [k, c] of Object.entries(v as Record<string, unknown>)) o[k] = di(c);
    if (!laBai(o)) return o;
    const id = idCua(o); const t = dong.get(id);
    if (t && cachNghe(t, nguoi) === 'tep') daCap?.add(id);
    return cheMotBai(o, t, nguoi, ve);
  };
  return di(x);
}
