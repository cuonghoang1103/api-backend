/**
 * Tìm mã YouTube cho bài CHƯA có mã (71 bài lúc 22/12/2026). KHÔNG tự gán: chỉ cất gợi ý, chủ máy bấm duyệt từng bài ở
 * /admin/music. Người khác nghe bài chưa nối thì được mời nghe bản gợi ý đầu (ghi rõ là bản tìm được).
 * Mỗi lần tìm tốn 100 đơn vị quota YouTube ⇒ mỗi bài chỉ tìm một lần (kể cả khi không ra gì), trần 50 lượt/ngày cho cả hai
 * đường, mỗi người nghe tối đa 10 lượt trong số đó.
 */
import { prisma } from '../../config/database.js';
import { config } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { taoLuotNgay } from '../../utils/hangDoi.js';
import { sachChu } from './chuBai.js';
import { maCuaBai } from './cachNghe.js';

const gon = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const chu = (s: string) => new Set(gon(s).split(' ').filter((x) => x.length > 1 && !/^(official|audio|video|music|mv|lyrics?|ft|feat)$/.test(x)));

/** 0–100: tên bài 60, ca sĩ 25 (ở tên video hoặc tên kênh), độ dài lệch ≤ 3 giây 15. Bản cover/karaoke/remix bị trừ nếu bài gốc không phải. */
export function diemKhop(bai: { title: string; artist: string; giay: number | null }, v: { tieuDe: string; kenh: string; giay: number | null }): number {
  const co = (a: Set<string>, b: Set<string>) => (a.size ? [...a].filter((x) => b.has(x)).length / a.size : 0);
  const vt = chu(v.tieuDe); const vk = new Set([...vt, ...chu(v.kenh)]);
  let d = 60 * co(chu(bai.title), vt) + 25 * co(chu(bai.artist), vk);
  if (bai.giay && v.giay) { const l = Math.abs(bai.giay - v.giay); d += l <= 3 ? 15 : l <= 10 ? 8 : l > 60 ? -15 : 0; }
  if (/\b(cover|karaoke|remix|nightcore|sped up|slowed|reaction)\b/i.test(v.tieuDe) && !/\b(cover|karaoke|remix|nightcore|sped up|slowed)\b/i.test(bai.title)) d -= 30;
  return Math.max(0, Math.min(100, Math.round(d)));
}

let ngay = ''; let luot = 0;
const TRAN_NGAY = 50;
function xinLuot(): boolean {
  const h = new Date().toISOString().slice(0, 10);
  if (h !== ngay) { ngay = h; luot = 0; }
  return luot < TRAN_NGAY ? (luot += 1, true) : false;
}
const giayIso = (s: string | undefined) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(s ?? ''); return m ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0) : null; };

const luotNguoi = taoLuotNgay(10);
const dangTim = new Map<number, Promise<number>>();
/**
 * Dòng đánh dấu "đã tìm, không có": videoId rỗng, trạng thái BO nên không nơi nào hiện ra, mà `count` và `none` vẫn thấy.
 * Đổi tên bài hay ca sĩ thì xoá dòng này (`quenKhongCo`) để tìm lại.
 */
const KHONG_CO = '';
export const quenKhongCo = (trackId: number) => prisma.musicYoutubeSuggestion.deleteMany({ where: { trackId, videoId: KHONG_CO } });

/** `nguoiNghe`: tính vào lượt của người đó; bỏ trống khi chủ máy tìm hàng loạt. */
export function timGoiY(trackId: number, nguoiNghe?: number): Promise<number> {
  const dang = dangTim.get(trackId);
  if (dang) return dang;
  const p = timMoi(trackId, nguoiNghe).finally(() => dangTim.delete(trackId));
  dangTim.set(trackId, p);
  return p;
}
async function timMoi(trackId: number, nguoiNghe?: number): Promise<number> {
  const t = await prisma.musicTrack.findUnique({ where: { id: trackId } });
  if (!t || !t.active) throw new AppError('Không có bài này', 404, 'TRACK_NOT_FOUND');
  if (maCuaBai(t)) return 0;
  if (await prisma.musicYoutubeSuggestion.count({ where: { trackId } })) return 0;
  if (!config.youtubeApiKey) throw new AppError('Chưa cấu hình YOUTUBE_API_KEY', 503, 'YOUTUBE_NOT_CONFIGURED');
  if (nguoiNghe !== undefined && !luotNguoi.xin(nguoiNghe)) throw new AppError('Hôm nay bạn đã tìm đủ 10 bài chưa có bản YouTube, mai thử tiếp nhé.', 429, 'HET_LUOT_TIM');
  if (!xinLuot()) { if (nguoiNghe !== undefined) luotNguoi.tra(nguoiNghe); throw new AppError('Hôm nay đã hết lượt tìm trên YouTube, mai thử lại.', 429, 'HET_LUOT_TIM'); }
  const g = (p: string, q: Record<string, string>) => {
    const u = new URL(`https://www.googleapis.com/youtube/v3/${p}`);
    for (const [k, v] of Object.entries({ ...q, key: config.youtubeApiKey! })) u.searchParams.set(k, v);
    return fetch(u, { signal: AbortSignal.timeout(12_000) }).then((r) => { if (!r.ok) throw new AppError('YouTube không trả lời', 502, 'YOUTUBE_ERROR'); return r.json() as Promise<any>; });
  };
  const s = await g('search', { part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '6', q: `${sachChu(t.title)} ${sachChu(t.artist)}`.slice(0, 120) });
  const ids = ((s.items ?? []) as any[]).map((x) => x.id?.videoId).filter((x) => /^[\w-]{11}$/.test(x ?? ''));
  const khongCo = async () => { await prisma.musicYoutubeSuggestion.createMany({ data: [{ trackId, videoId: KHONG_CO, tieuDe: '', kenh: '', diem: 0, trangThai: 'BO' }], skipDuplicates: true }); return 0; };
  if (!ids.length) return khongCo();
  const v = await g('videos', { part: 'snippet,contentDetails', id: ids.join(',') });
  const ds = ((v.items ?? []) as any[]).map((x) => {
    const m = { videoId: String(x.id), tieuDe: sachChu(x.snippet?.title, 300), kenh: sachChu(x.snippet?.channelTitle, 200), giay: giayIso(x.contentDetails?.duration) };
    return { ...m, trackId, diem: diemKhop({ title: t.title, artist: t.artist, giay: t.durationSeconds }, m) };
  }).sort((a, b) => b.diem - a.diem).slice(0, 3);
  if (!ds.length) return khongCo();
  await prisma.musicYoutubeSuggestion.createMany({ data: ds, skipDuplicates: true });
  return ds.length;
}

/** Duyệt ⇒ ghi link vào `publicId` và bỏ các gợi ý còn lại. Bỏ ⇒ không hiện lại nữa. */
export async function quyetGoiY(id: number, duyet: boolean): Promise<void> {
  const g = await prisma.musicYoutubeSuggestion.findUnique({ where: { id } });
  if (!g) throw new AppError('Không có gợi ý này', 404, 'NOT_FOUND');
  if (!duyet) { await prisma.musicYoutubeSuggestion.update({ where: { id }, data: { trangThai: 'BO' } }); return; }
  await prisma.$transaction([
    prisma.musicTrack.update({ where: { id: g.trackId }, data: { publicId: `https://www.youtube.com/watch?v=${g.videoId}` } }),
    prisma.musicYoutubeSuggestion.updateMany({ where: { trackId: g.trackId }, data: { trangThai: 'BO' } }),
    prisma.musicYoutubeSuggestion.update({ where: { id }, data: { trangThai: 'DUYET' } }),
  ]);
}
