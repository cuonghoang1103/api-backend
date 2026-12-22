/**
 * Trang nhạc đợt 2 (22/12/2026) — mount trong music.mount.ts, SAU cổng quyền. Trừ hai tuyến tự lo quyền:
 *   GET /hoc-bai               nhạc lúc học, ai cũng nghe được (kể cả khách), ở mọi mức cài đặt
 *   GET /nguon-mo/phat/:ma     phát nhạc giấy phép mở, kiểm vé trong link
 */
import { Readable } from 'node:stream';
import { Router, type NextFunction, type Response } from 'express';
import { prisma } from '../config/database.js';
import { config } from '../config/env.js';
import { loiKhongQuyenNhac, type ReqNhac } from '../middleware/congNhac.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { quyenNhac } from '../services/musicAccess.service.js';
import { goiYDao, sachChu } from '../services/nhac/chuBai.js';
import { quyetGoiY, timGoiY } from '../services/nhac/goiYYouTube.js';
import { TAM_TRANG, laMaMo, laTamTrang, layBaiMo, luuBaiMo, moTepNguon, timNhacMo, type BaiMo } from '../services/nhac/nguonMo.js';
import { linkPhat } from '../services/nhac/nguonPhat.js';
import { maCuaBai } from '../services/nhac/cachNghe.js';
import { kiemVe, taoVe } from '../services/nhac/veNghe.js';

const router = Router();
const h = (f: (req: ReqNhac, res: Response) => Promise<unknown>) => (req: ReqNhac, res: Response, next: NextFunction) => { f(req, res).catch(next); };
const so = (x: unknown) => { const n = Number(x); if (!Number.isInteger(n) || n <= 0) throw new AppError('Mã không hợp lệ', 400, 'INVALID_ID'); return n; };
const goc = () => `${config.publicBaseUrl.replace(/\/+$/, '')}/api/v1/music`;

/* ── Nhạc lúc học: ai cũng nghe ───────────────────────────────────────────── */
router.get('/hoc-bai', h(async (_req, res) => {
  const ds = await prisma.musicTrack.findMany({
    where: { active: true, hocBai: true, coQuyenPhat: true, localPath: { not: null } }, orderBy: { id: 'asc' }, take: 200,
    select: { id: true, title: true, artist: true, coverImage: true, durationSeconds: true, tamTrang: true, giayPhep: true, linkGiayPhep: true, linkNguon: true, lufs: true, dinhDb: true },
  });
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ success: true, data: ds.map((t) => ({ ...t, linkNghe: linkPhat(t.id, '').replace(/\?ve=$/, '') })) });
}));

/* ── Nhạc giấy phép mở ────────────────────────────────────────────────────── */
const chuBaiMo = async (ds: BaiMo[], userId: number | null) => {
  const ve = taoVe(userId);
  const co = new Map((await prisma.musicTrack.findMany({ where: { maNguon: { in: ds.map((b) => b.ma) }, active: true }, select: { id: true, maNguon: true } })).map((t) => [t.maNguon, t.id]));
  return ds.map(({ url: _kin, ...b }) => ({ ...b, trackId: co.get(b.ma) ?? null, linkNghe: `${goc()}/nguon-mo/phat/${encodeURIComponent(b.ma)}?ve=${ve}` }));
};
router.get('/nguon-mo/tim', h(async (req, res) => {
  const ds = await timNhacMo(String(req.query.q ?? ''));
  res.json({ success: true, data: await chuBaiMo(ds, req.nguoiNghe!.userId) });
}));

router.get('/nguon-mo/phat/:ma', h(async (req, res) => {
  const ma = String(req.params.ma);
  if (!laMaMo(ma)) throw new AppError('Mã bài không hợp lệ', 400, 'MA_SAI');
  const ve = kiemVe(String(req.query.ve ?? ''), 'n', ma);
  if (!ve.ok) throw new AppError('Link nghe đã hết hạn', 401, ve.lyDo === 'het-han' ? 'VE_HET_HAN' : 'VE_SAI');
  if (!(await quyenNhac(ve.userId)).duoc) throw loiKhongQuyenNhac(!!ve.userId);
  const range = /^bytes=\d*-\d*$/.test(String(req.headers.range ?? '')) ? req.headers.range : undefined;
  const r = await moTepNguon((await layBaiMo(ma)).url, range);
  if (r.status === 416) { await r.body?.cancel(); res.status(416).end(); return; }
  if (!r.ok || !r.body) { await r.body?.cancel(); throw new AppError('Nguồn nhạc không phát được bài này lúc này.', 502, 'NGUON_LOI'); }
  res.status(r.status);
  const kieu = r.headers.get('content-type') ?? '';
  res.set({
    // Chỉ cho ra kiểu âm thanh: tuyến này không được thành chỗ phục vụ trang HTML của người khác trên miền mình.
    'Content-Type': /^(audio\/|application\/ogg)/.test(kieu) ? kieu : 'audio/mpeg', 'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': r.headers.get('accept-ranges') ?? 'bytes', 'Cache-Control': 'private, max-age=600', 'X-Accel-Buffering': 'no',
  });
  for (const k of ['content-length', 'content-range']) { const v = r.headers.get(k); if (v) res.set(k, v); }
  if (req.method === 'HEAD') { await r.body.cancel(); res.end(); return; }
  const s = Readable.fromWeb(r.body as never);
  s.on('error', () => res.destroy());
  res.on('close', () => s.destroy());
  s.pipe(res);
}));

const luotLuu = new Map<string, number>();
router.post('/nguon-mo/luu', authenticate, h(async (req, res) => {
  const k = `${req.userId}|${new Date().toISOString().slice(0, 10)}`;
  if ((luotLuu.get(k) ?? 0) >= 200) throw new AppError('Hôm nay bạn đã lưu 200 bài, mai lưu tiếp nhé.', 429, 'HET_LUOT_LUU');
  const kq = await luuBaiMo(String(req.body?.ma ?? ''), req.userId!);
  if (!kq.daCo) { if (luotLuu.size > 5000) luotLuu.clear(); luotLuu.set(k, (luotLuu.get(k) ?? 0) + 1); }
  // Bấm lưu là đưa vào thư viện của người đó (mục "Đã thích").
  await prisma.musicLike.createMany({ data: { userId: req.userId!, trackId: kq.id }, skipDuplicates: true });
  const t = await prisma.musicTrack.findUniqueOrThrow({ where: { id: kq.id } });
  res.status(kq.daCo ? 200 : 201).json({ success: true, data: { ...t, fileSize: t.fileSize === null ? null : Number(t.fileSize) } });
}));

/* ── Theo tâm trạng: bài trong thư viện có gắn thẻ + bài giấy phép mở ─────── */
router.get('/tam-trang', h(async (_req, res) => { res.json({ success: true, data: TAM_TRANG.map(({ khoa, ten }) => ({ khoa, ten })) }); }));
router.get('/tam-trang/:khoa', h(async (req, res) => {
  const tt = TAM_TRANG.find((t) => t.khoa === req.params.khoa);
  if (!tt) throw new AppError('Không có mục này', 404, 'NOT_FOUND');
  const [kho, mo] = await Promise.all([
    prisma.musicTrack.findMany({ where: { active: true, tamTrang: { contains: tt.khoa } }, orderBy: { id: 'desc' }, take: 100 }),
    timNhacMo(tt.tim, { dai: true, wm: tt.wm }).catch(() => null),
  ]);
  if (!mo && !kho.length) throw new AppError('Kho nhạc mở đang bận, thử lại sau ít phút.', 502, 'NGUON_MO_LOI');
  const thuVien = kho.filter((t) => t.tamTrang!.split(',').includes(tt.khoa)).map((t) => ({ ...t, fileSize: t.fileSize === null ? null : Number(t.fileSize) }));
  res.json({ success: true, data: { khoa: tt.khoa, ten: tt.ten, thuVien, nhacMo: await chuBaiMo((mo ?? []).filter((b) => (b.durationSeconds ?? 60) >= 30 && (b.durationSeconds ?? 0) <= 45 * 60 && b.giayPhep), req.nguoiNghe!.userId) } });
}));

/* ── Vị trí nghe theo từng bài (MUS-01) ───────────────────────────────────── */
router.get('/vi-tri', authenticate, h(async (req, res) => {
  const ds = await prisma.musicPosition.findMany({ where: { userId: req.userId! }, orderBy: { updatedAt: 'desc' }, take: 200, select: { trackId: true, giay: true } });
  res.json({ success: true, data: Object.fromEntries(ds.map((d) => [d.trackId, d.giay])) });
}));
router.put('/vi-tri', authenticate, h(async (req, res) => {
  const trackId = so(req.body?.trackId); const giay = Number(req.body?.giay); const userId = req.userId!;
  if (!Number.isFinite(giay) || giay < 0 || giay > 86_400) throw new AppError('Số giây không hợp lệ', 400, 'INVALID_POSITION');
  if (giay < 5) await prisma.musicPosition.deleteMany({ where: { userId, trackId } });
  else {
    if (!(await prisma.musicTrack.count({ where: { id: trackId } }))) throw new AppError('Không có bài này', 404, 'TRACK_NOT_FOUND');
    await prisma.musicPosition.upsert({ where: { uk_music_position: { userId, trackId } }, create: { userId, trackId, giay }, update: { giay } });
  }
  res.json({ success: true });
}));

/** Hàng đợi: ghi cả thứ tự một lượt (kéo thả, thêm, bớt đều gửi về đây). Bài không còn trong thư viện thì bỏ qua. */
router.put('/queue/dat', authenticate, h(async (req, res) => {
  const xin = Array.isArray(req.body?.trackIds) ? [...new Set((req.body.trackIds as unknown[]).map(Number))].filter((x) => Number.isInteger(x) && x > 0).slice(0, 500) : null;
  if (!xin) throw new AppError('trackIds phải là mảng', 400, 'INVALID_TRACK_IDS');
  const co = new Set((await prisma.musicTrack.findMany({ where: { id: { in: xin }, active: true }, select: { id: true } })).map((t) => t.id));
  const userId = req.userId!;
  const ds = xin.filter((id) => co.has(id));
  await prisma.$transaction([
    prisma.musicQueueItem.deleteMany({ where: { userId } }),
    prisma.musicQueueItem.createMany({ data: ds.map((trackId, i) => ({ userId, trackId, position: (i + 1) * 10_000 })), skipDuplicates: true }),
  ]);
  res.json({ success: true, data: { soBai: ds.length } });
}));

/* ── Bài chưa có mã YouTube: bản tìm được để nghe tạm ─────────────────────── */
router.get('/tracks/:id/ban-youtube', authenticate, h(async (req, res) => {
  const id = so(req.params.id);
  const lay = () => prisma.musicYoutubeSuggestion.findFirst({ where: { trackId: id, trangThai: { not: 'BO' } }, orderBy: [{ diem: 'desc' }, { id: 'asc' }] });
  let g = await lay();
  if (!g) { await timGoiY(id); g = await lay(); }
  res.json({ success: true, data: g ? { videoId: g.videoId, tieuDe: g.tieuDe, kenh: g.kenh, giay: g.giay } : null });
}));

/* ── Quản trị ─────────────────────────────────────────────────────────────── */
const chu = [authenticate, requireRole('ADMIN')];
router.patch('/admin/tracks/:id/thong-tin', ...chu, h(async (req, res) => {
  const id = so(req.params.id); const b = (req.body ?? {}) as Record<string, unknown>;
  const cu = await prisma.musicTrack.findUnique({ where: { id } });
  if (!cu) throw new AppError('Không có bài này', 404, 'TRACK_NOT_FOUND');
  const d: Record<string, unknown> = {};
  for (const k of ['title', 'artist'] as const) if (b[k] !== undefined) {
    d[k] = sachChu(b[k]); if (!d[k]) throw new AppError('Tên bài và ca sĩ không được để trống', 400, 'MISSING_TITLE');
  }
  if (b.coverImage !== undefined) {
    const u = String(b.coverImage ?? '').trim();
    if (u && !/^https:\/\//.test(u)) throw new AppError('Link bìa phải bắt đầu bằng https://', 400, 'INVALID_COVER');
    d.coverImage = u || null;
  }
  if (b.tamTrang !== undefined) {
    const ds = (Array.isArray(b.tamTrang) ? b.tamTrang : []).map(String);
    if (!ds.every(laTamTrang)) throw new AppError('Có tâm trạng không hợp lệ', 400, 'INVALID_MOOD');
    d.tamTrang = [...new Set(ds)].join(',') || null;
  }
  if (b.coQuyenPhat !== undefined) d.coQuyenPhat = b.coQuyenPhat === true;
  if (b.nguonQuyen !== undefined) d.nguonQuyen = sachChu(b.nguonQuyen, 300) || null;
  if (b.hocBai !== undefined) d.hocBai = b.hocBai === true;
  const coQuyen = (d.coQuyenPhat ?? cu.coQuyenPhat) as boolean;
  if (coQuyen && !((d.nguonQuyen === undefined ? cu.nguonQuyen : d.nguonQuyen) as string | null)) throw new AppError('Ghi rõ vì sao bạn có quyền phát bài này (tự làm, đã mua, được cho phép…)', 400, 'THIEU_NGUON_QUYEN');
  if (!coQuyen) d.hocBai = false; // hết quyền phát thì cũng thôi mở cho mọi người lúc học
  const t = await prisma.musicTrack.update({ where: { id }, data: d });
  res.json({ success: true, data: { ...t, fileSize: t.fileSize === null ? null : Number(t.fileSize) } });
}));

router.get('/admin/goi-y-youtube', ...chu, h(async (_req, res) => {
  const [bai, goiY] = await Promise.all([
    prisma.musicTrack.findMany({ where: { active: true, coQuyenPhat: false }, orderBy: { id: 'asc' }, select: { id: true, title: true, artist: true, durationSeconds: true, audioUrl: true, publicId: true } }),
    prisma.musicYoutubeSuggestion.findMany({ where: { trangThai: 'CHO' }, orderBy: [{ diem: 'desc' }, { id: 'asc' }] }),
  ]);
  const thieu = bai.filter((t) => !maCuaBai(t)).map(({ audioUrl: _a, publicId: _p, ...t }) => ({ ...t, goiY: goiY.filter((g) => g.trackId === t.id) }));
  res.json({ success: true, data: thieu });
}));
router.post('/admin/goi-y-youtube/tim', ...chu, h(async (req, res) => {
  const n = Math.min(20, Math.max(1, Number(req.body?.soBai) || 10));
  const bai = await prisma.musicTrack.findMany({ where: { active: true, coQuyenPhat: false, youtubeSuggestions: { none: {} } }, orderBy: { id: 'asc' } });
  let daTim = 0; let loi: string | null = null;
  for (const t of bai.filter((x) => !maCuaBai(x)).slice(0, n)) {
    try { await timGoiY(t.id); daTim += 1; } catch (e) { loi = (e as Error).message; break; }
  }
  res.json({ success: true, data: { daTim, loi } });
}));
router.post('/admin/goi-y-youtube/:id', ...chu, h(async (req, res) => {
  if (typeof req.body?.duyet !== 'boolean') throw new AppError('Thiếu lựa chọn duyệt', 400, 'INVALID_BODY');
  await quyetGoiY(so(req.params.id), req.body.duyet);
  res.json({ success: true });
}));
/** Bài có dấu hiệu đảo tên với ca sĩ hoặc còn mã HTML — để trang quản trị mời sửa, không tự sửa. */
router.get('/admin/can-sua-ten', ...chu, h(async (_req, res) => {
  const ds = await prisma.musicTrack.findMany({ where: { active: true }, select: { id: true, title: true, artist: true } });
  res.json({ success: true, data: ds.map((t) => ({ ...t, deXuat: goiYDao(sachChu(t.title), sachChu(t.artist)) ?? { title: sachChu(t.title), artist: sachChu(t.artist) } }))
    .filter((t) => t.deXuat.title !== t.title || t.deXuat.artist !== t.artist) });
}));

export default router;
