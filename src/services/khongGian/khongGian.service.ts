/**
 * KHÔNG GIAN (22/12/2026) — cài đặt cảnh + tiếng nền, phiên tập trung (mọi tài khoản), podcast tự viết + RSS (người vào được trang nhạc).
 */
import { open, readFile } from 'node:fs/promises';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { getSignedReadUrl } from '../../config/r2.js';
import { AppError } from '../../middleware/errorHandler.js';
import { getStorageProvider } from '../../storage/StorageProvider.js';
import { deleteByKey } from '../../storage/uploadService.js';
import { buildKey } from '../../storage/keys.js';
import { taoHangDoi } from '../../utils/hangDoi.js';
import { LoiTai, taiCongKhai } from '../linkNgoai/taiAnToan.js';
import { docRss, type KenhRss } from './rss.js';

/** Hạn mức một tài khoản. Rộng tay với người dùng thật, chỉ để không ai làm đầy ổ. */
export const HAN = { tap: 200, kenh: 50, tiengMotTap: 60 * 1024 * 1024, tiengTong: 1024 * 1024 * 1024, phienNgay: 100, rssByte: 8 * 1024 * 1024 } as const;

const muc = z.number().min(0).max(1);
const boMuc = z.record(z.string().regex(/^[a-z]{1,8}$/), muc).refine((o) => Object.keys(o).length <= 40, 'quá nhiều lớp');
/** Bỏ khoá lạ thay vì báo lỗi: bản web cũ và mới cùng ghi vào một chỗ. */
export const khuonDuLieu = z.object({
  canh: z.string().regex(/^[a-z]{1,8}$/).optional(),
  gio: z.number().min(0).max(1440).optional(),
  gioThat: z.boolean().optional(),
  tiet: z.enum(['quang', 'mua', 'tuyet', 'suong']).optional(),
  den: z.boolean().optional(),
  doi: z.number().int().min(0).max(240).optional(),
  muc: boMuc.optional(),
  tong: muc.optional(),
  chinhTay: z.boolean().optional(),
  bo: z.array(z.object({ ten: z.string().trim().min(1).max(40), muc: boMuc })).max(30).optional(),
  viec: z.array(z.object({ t: z.string().trim().min(1).max(200), x: z.boolean() })).max(60).optional(),
  phut: z.number().int().min(1).max(180).optional(),
});

export async function layKhongGian(userId: number, tu: Date) {
  const [kg, hn] = await Promise.all([
    prisma.khongGian.findUnique({ where: { userId } }),
    prisma.phienTapTrung.aggregate({ where: { userId, batDau: { gte: tu } }, _count: true, _sum: { phut: true } }),
  ]);
  return { duLieu: kg?.duLieu ?? null, homNay: { phien: hn._count, phut: hn._sum.phut ?? 0 } };
}

export async function luuKhongGian(userId: number, tho: unknown) {
  const kq = khuonDuLieu.safeParse(tho);
  if (!kq.success) throw new AppError('Cài đặt Không gian không hợp lệ', 400, 'KG_SAI');
  const duLieu = kq.data as Prisma.InputJsonValue;
  if (JSON.stringify(duLieu).length > 16_384) throw new AppError('Cài đặt Không gian quá dài', 413, 'KG_QUA_DAI');
  await prisma.khongGian.upsert({ where: { userId }, create: { userId, duLieu }, update: { duLieu } });
}

const khuonPhien = z.object({ batDau: z.coerce.date(), phut: z.number().int().min(1).max(180), viec: z.string().trim().max(200).nullish() });
export async function ghiPhien(userId: number, tho: unknown, bayGio = new Date()) {
  const kq = khuonPhien.safeParse(tho);
  if (!kq.success) throw new AppError('Phiên tập trung không hợp lệ', 400, 'KG_PHIEN_SAI');
  const { batDau, phut, viec } = kq.data;
  // Phải là phiên đã xong thật: bắt đầu trong 7 ngày qua (máy mất mạng gửi bù) và đủ số phút đã trôi, dư 2 phút cho đồng hồ lệch.
  const troi = bayGio.getTime() - batDau.getTime();
  if (troi > 7 * 86_400_000 || troi < phut * 60_000 - 120_000) throw new AppError('Phiên này chưa đủ thời gian', 400, 'KG_PHIEN_SAI');
  const ngay = await prisma.phienTapTrung.count({ where: { userId, createdAt: { gte: new Date(bayGio.getTime() - 86_400_000) } } });
  if (ngay >= HAN.phienNgay) throw new AppError('Hôm nay đã ghi quá nhiều phiên', 429, 'KG_PHIEN_NHIEU');
  await prisma.phienTapTrung.createMany({ data: [{ userId, batDau, phut, viec: viec || null }], skipDuplicates: true });
}

// ─── Podcast tự viết ───────────────────────────────────────────

const khuonTap = z.object({ ten: z.string().trim().min(1).max(160), loi: z.string().trim().min(1).max(60_000), kieu: z.enum(['CHU', 'THU', 'CT']).default('CHU') });
type Tap = Prisma.TapPodcastGetPayload<object>;
const raTap = async <T extends Omit<Tap, 'loi' | 'moc'>>({ tiengKhoa, userId: _u, tiengByte: _b, ...t }: T) => ({ ...t, tieng: tiengKhoa ? await getSignedReadUrl(tiengKhoa) : null });

export async function lietKePodcast(userId: number) {
  const [tap, kenh] = await Promise.all([
    // Không kèm lời và mốc câu: 200 tập × 60.000 chữ cái là 12 MB cho một danh sách chỉ hiện tên. Mở tập nào thì `docTapDu` lấy tập đó.
    prisma.tapPodcast.findMany({ where: { userId }, select: { id: true, userId: true, ten: true, kieu: true, tiengKhoa: true, tiengByte: true, giay: true, createdAt: true, updatedAt: true }, orderBy: { updatedAt: 'desc' }, take: HAN.tap }),
    prisma.kenhPodcast.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: HAN.kenh, select: { id: true, ten: true, url: true } }),
  ]);
  return { tap: await Promise.all(tap.map((t) => raTap(t))), kenh };
}

function docTap(tho: unknown) {
  const kq = khuonTap.safeParse(tho);
  if (!kq.success) throw new AppError('Tập cần có tên (tối đa 160 chữ cái) và lời (tối đa 60.000 chữ cái)', 400, 'KG_TAP_SAI');
  return kq.data;
}
async function tapCua(userId: number, id: number): Promise<Tap> {
  const t = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await prisma.tapPodcast.findFirst({ where: { id, userId } }) : null;
  if (!t) throw new AppError('Không tìm thấy tập này', 404, 'KG_TAP_KHONG_CO');
  return t;
}
export const docTapDu = async (userId: number, id: number) => raTap(await tapCua(userId, id));
export async function taoTap(userId: number, tho: unknown) {
  const d = docTap(tho);
  if ((await prisma.tapPodcast.count({ where: { userId } })) >= HAN.tap) throw new AppError(`Mỗi tài khoản giữ tối đa ${HAN.tap} tập. Xoá bớt tập cũ rồi thêm nhé.`, 409, 'KG_TAP_DAY');
  return raTap(await prisma.tapPodcast.create({ data: { userId, ...d } }));
}
export async function suaTap(userId: number, id: number, tho: unknown) {
  const d = docTap(tho), cu = await tapCua(userId, id);
  // Đổi lời thì mốc câu cũ không còn khớp.
  return raTap(await prisma.tapPodcast.update({ where: { id }, data: { ...d, ...(cu.loi !== d.loi ? { moc: Prisma.DbNull } : {}) } }));
}
export async function xoaTap(userId: number, id: number) {
  const t = await tapCua(userId, id);
  await prisma.tapPodcast.delete({ where: { id } });
  if (t.tiengKhoa) await deleteByKey(t.tiengKhoa).catch(() => undefined);
}

/** Nhận dạng theo byte đầu tệp, không tin tên hay kiểu trình duyệt khai. */
export function nhanTieng(b: Buffer): { duoi: string; kieu: string } | null {
  if (b.length < 16) return null;
  if (b.readUInt32BE(0) === 0x1a45dfa3) return { duoi: '.webm', kieu: 'audio/webm' };
  const c4 = b.toString('latin1', 0, 4);
  if (c4 === 'OggS') return { duoi: '.ogg', kieu: 'audio/ogg' };
  if (c4 === 'RIFF' && b.toString('latin1', 8, 12) === 'WAVE') return { duoi: '.wav', kieu: 'audio/wav' };
  if (c4 === 'fLaC') return { duoi: '.flac', kieu: 'audio/flac' };
  if (b.toString('latin1', 4, 8) === 'ftyp') return { duoi: '.m4a', kieu: 'audio/mp4' };
  if (b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1]! & 0xe0) === 0xe0)) return { duoi: '.mp3', kieu: 'audio/mpeg' };
  return null;
}
/** Mốc câu gửi kèm: dãy giây không giảm, trong độ dài tệp. Sai thì bỏ, trang tự ước lượng. */
export function docMoc(tho: unknown, giay: number | null): number[] | null {
  let a: unknown = tho;
  if (typeof tho === 'string') { try { a = JSON.parse(tho); } catch { return null; } }
  if (!Array.isArray(a) || !a.length || a.length > 5000) return null;
  let truoc = 0;
  for (const x of a) { if (typeof x !== 'number' || !Number.isFinite(x) || x < truoc || (giay && x > giay + 1)) return null; truoc = x; }
  return a as number[];
}
/** Ném lỗi nếu tập không phải của người này, hoặc thêm `byte` nữa thì quá 1 GB. Gọi trước khi nhận tệp và lần nữa trước khi lưu. */
export async function conChoTieng(userId: number, id: number, byte: number): Promise<Tap> {
  const t = await tapCua(userId, id);
  const da = await prisma.tapPodcast.aggregate({ where: { userId, id: { not: id } }, _sum: { tiengByte: true } });
  if ((da._sum.tiengByte ?? 0) + byte > HAN.tiengTong) throw new AppError('Phần tiếng đã dùng hết 1 GB. Xoá bớt tập cũ rồi thêm nhé.', 409, 'KG_TIENG_DAY');
  return t;
}
/** Kho lưu trữ nhận cả tệp một lần ⇒ chỉ đọc vào RAM ngay lúc đẩy lên, hai tệp một lúc cho cả máy. */
const xepDay = taoHangDoi(2, 20, () => new AppError('Nhiều người đang lưu tiếng cùng lúc, thử lại sau ít phút.', 429, 'KG_TIENG_DONG'));
async function dauTep(duong: string): Promise<Buffer> {
  const f = await open(duong, 'r');
  try { const b = Buffer.alloc(64); return b.subarray(0, (await f.read(b, 0, 64, 0)).bytesRead); } finally { await f.close(); }
}
export async function ganTieng(userId: number, id: number, tep: { duong: string; co: number }, o: { giay?: unknown; moc?: unknown }) {
  const dang = nhanTieng(await dauTep(tep.duong));
  if (!dang) throw new AppError('Tệp này không phải âm thanh trang đọc được (webm, ogg, m4a, mp3, wav, flac)', 415, 'KG_TIENG_LA');
  const t = await conChoTieng(userId, id, tep.co);
  const so = Number(o.giay), giay = Number.isFinite(so) && so > 0 && so < 86_400 ? so : null;
  const khoa = buildKey('audio/podcast', `tieng${dang.duoi}`, { userId });
  await xepDay(async () => getStorageProvider().put(khoa, await readFile(tep.duong), dang.kieu));
  try {
    const moi = await prisma.tapPodcast.update({ where: { id }, data: { kieu: 'THU', tiengKhoa: khoa, tiengByte: tep.co, giay, moc: docMoc(o.moc, giay) ?? Prisma.DbNull } });
    if (t.tiengKhoa) await deleteByKey(t.tiengKhoa).catch(() => undefined);
    return await raTap(moi);
  } catch (e) { await deleteByKey(khoa).catch(() => undefined); throw e; }
}

// ─── Kênh RSS ──────────────────────────────────────────────────

const dem = new Map<string, { luc: number; kenh: KenhRss }>();
const SONG_MS = 10 * 60_000;
export const _xoaDemRss = () => dem.clear();

/** Lấy RSS qua bộ tải có rào (chặn địa chỉ nội bộ ở MỌI chặng chuyển hướng, trần byte, hết giờ). Không gửi gì về người dùng. */
export async function taiKenh(url: string): Promise<KenhRss> {
  const co = dem.get(url);
  if (co && Date.now() - co.luc < SONG_MS) return co.kenh;
  let xml: string;
  try { xml = (await taiCongKhai(url, { tranByte: HAN.rssByte, hetGioMs: 15_000 })).byte.toString('utf8'); } catch (e) {
    if (e instanceof LoiTai && e.ma === 'CAM') throw new AppError('Link này không dùng được. Cần link RSS công khai bắt đầu bằng https.', 400, 'KG_RSS_CAM');
    if (e instanceof LoiTai && e.ma === 'QUA_LON') throw new AppError('Danh sách tập của podcast này quá lớn', 413, 'KG_RSS_LON');
    throw new AppError('Chưa lấy được danh sách tập từ link này. Thử lại sau hoặc kiểm tra link.', 502, 'KG_RSS_HONG');
  }
  const kenh = docRss(xml);
  if (!kenh || !kenh.tap.length) throw new AppError('Link này không phải RSS podcast. Tìm mục "RSS" trên trang của podcast rồi dán link đó.', 422, 'KG_RSS_KHONG_PHAI');
  if (dem.size >= 200) dem.delete(dem.keys().next().value as string);
  dem.set(url, { luc: Date.now(), kenh });
  return kenh;
}
export async function themKenh(userId: number, tho: unknown) {
  const s = typeof tho === 'string' ? tho.trim() : '';
  let url: string;
  try { url = new URL(/^[a-z]+:\/\//i.test(s) ? s : `https://${s}`).href; } catch { throw new AppError('Link không đúng', 400, 'KG_RSS_CAM'); }
  if (!s || url.length > 1000) throw new AppError('Link không đúng', 400, 'KG_RSS_CAM');
  if ((await prisma.kenhPodcast.count({ where: { userId, url: { not: url } } })) >= HAN.kenh) throw new AppError(`Mỗi tài khoản theo dõi tối đa ${HAN.kenh} podcast`, 409, 'KG_KENH_DAY');
  const kq = await taiKenh(url);
  const k = await prisma.kenhPodcast.upsert({ where: { userId_url: { userId, url } }, create: { userId, url, ten: kq.ten }, update: { ten: kq.ten }, select: { id: true, ten: true, url: true } });
  return { kenh: k, tap: kq.tap };
}
async function kenhCua(userId: number, id: number) {
  const k = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await prisma.kenhPodcast.findFirst({ where: { id, userId } }) : null;
  if (!k) throw new AppError('Không tìm thấy podcast này', 404, 'KG_KENH_KHONG_CO');
  return k;
}
export async function tapCuaKenh(userId: number, id: number) { return (await taiKenh((await kenhCua(userId, id)).url)).tap; }
export async function xoaKenh(userId: number, id: number) { await kenhCua(userId, id); await prisma.kenhPodcast.delete({ where: { id } }); }
