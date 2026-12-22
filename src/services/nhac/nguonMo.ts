/**
 * NHẠC GIẤY PHÉP MỞ — nhóm "Tải được" của ô tìm (đợt 2, 22/12/2026).
 *
 * Nguồn: Wikimedia Commons, ccMixter (không cần khoá) và Openverse (gom Freesound, Jamendo). Chỉ nhận CC0 / phạm vi công cộng /
 * CC BY / CC BY-SA: được dùng thương mại và được sửa (nối bài, đều âm lượng). Không gọi thẳng API Jamendo — điều khoản của họ
 * chỉ cho phi thương mại. Gọi từ máy chủ, KHÔNG gửi gì về người dùng.
 *
 * GIỚI HẠN CỦA NGUỒN (đo 22/12/2026): Openverse không khoá chỉ cho 10 lượt TÌM một ngày; Wikimedia chặn dày hơn với
 * User-Agent không có cách liên hệ. Vì vậy: nhớ kết quả 7 ngày trong Redis, nguồn nào báo 429 thì nghỉ đúng thời gian nó
 * yêu cầu, và chủ máy có thể đặt OPENVERSE_CLIENT_ID + OPENVERSE_CLIENT_SECRET, NGUON_MO_USER_AGENT (có địa chỉ liên hệ).
 */
import { Readable } from 'node:stream';
import { prisma } from '../../config/database.js';
import { getRedis } from '../../config/redis.js';
import { AppError } from '../../middleware/errorHandler.js';
import { uploadAudio } from '../../storage/uploadService.js';
import { taoHangDoi, taoLuotNgay } from '../../utils/hangDoi.js';
import { logger } from '../../utils/logger.js';
import { doAmLuong } from './amLuong.js';
import { sachChu } from './chuBai.js';

const UA = process.env.NGUON_MO_USER_AGENT || 'music-search/1.0';
/** Kết quả mới trong 7 ngày thì dùng luôn; cũ hơn thì hỏi lại, và nguồn đang bận thì dùng tạm bản cũ (giữ 60 ngày). */
const CON_MOI_MS = 7 * 24 * 3600_000;
const NHO_GIAY = 60 * 24 * 3600;
const NHO_MS = 24 * 3600_000;
const TRAN_TAI = 40 * 1024 * 1024;
const MIEN_TIENG = ['freesound.org', 'jamendo.com', 'wikimedia.org', 'ccmixter.org'];

export interface BaiMo {
  ma: string; title: string; artist: string; durationSeconds: number | null; coverImage: string | null;
  giayPhep: string; linkGiayPhep: string; linkNguon: string; ghiCong: string; nguon: string;
  /** Link tệp ở nguồn — KHÔNG gửi về trình duyệt, phát qua `/music/nguon-mo/phat/:ma`. */
  url: string;
}

/** "by" + "3.0" ⇒ "CC BY 3.0"; giấy phép không được phép ⇒ null. */
export function tenGiayPhep(ma: string, ban = ''): string | null {
  const k = ma.toLowerCase().trim();
  if (k === 'cc0') return 'CC0 1.0';
  if (k === 'pdm') return 'Phạm vi công cộng';
  if (k === 'by' || k === 'by-sa') return `CC ${k.toUpperCase()}${ban ? ` ${ban}` : ''}`;
  return null;
}
/** Link giấy phép Creative Commons ⇒ [mã, bản]. NC, ND, sampling… ⇒ null. */
export function giayPhepTuLink(link: string): string | null {
  if (/creativecommons\.org\/publicdomain\/zero\//i.test(link)) return tenGiayPhep('cc0');
  if (/creativecommons\.org\/publicdomain\/mark\//i.test(link)) return tenGiayPhep('pdm');
  const m = /creativecommons\.org\/licenses\/([a-z-]+)\/([\d.]+)/i.exec(link);
  return m ? tenGiayPhep(m[1]!, m[2]) : null;
}

export function laMienTieng(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.port && MIEN_TIENG.some((m) => u.hostname === m || u.hostname.endsWith(`.${m}`));
  } catch { return false; }
}

type J = Record<string, any>;
export function tuOpenverse(r: J): BaiMo | null {
  const giayPhep = tenGiayPhep(String(r.license ?? ''), String(r.license_version ?? ''));
  if (!giayPhep || !r.id || !laMienTieng(String(r.url ?? '')) || r.mature) return null;
  if (r.category === 'pronunciation') return null;
  const title = sachChu(r.title).replace(/\.(mp3|wav|ogg|flac|aiff?)$/i, '') || 'Không tên';
  const artist = sachChu(r.creator) || 'Không rõ tác giả';
  const giay = Number(r.duration) > 0 ? Math.round(Number(r.duration) / 1000) : null;
  return {
    ma: `openverse:${r.id}`, title, artist, durationSeconds: giay,
    coverImage: null,
    giayPhep, linkGiayPhep: String(r.license_url ?? ''), linkNguon: String(r.foreign_landing_url ?? ''),
    ghiCong: `“${title}” của ${artist}, ${giayPhep}`, nguon: String(r.source ?? 'openverse'), url: String(r.url),
  };
}
export function tuCcMixter(r: J): BaiMo | null {
  const giayPhep = giayPhepTuLink(String(r.license_url ?? ''));
  const tep = (Array.isArray(r.files) ? r.files : []).find((f: J) => /mp3|ogg|flac/i.test(String(f?.file_format_info?.['default-ext'] ?? '')));
  const url = String(tep?.download_url ?? '').replace(/^http:/, 'https:');
  if (!giayPhep || !r.upload_id || !laMienTieng(url) || r.upload_extra?.nsfw) return null;
  const title = sachChu(r.upload_name) || 'Không tên';
  const artist = sachChu(r.user_real_name || r.user_name) || 'Không rõ tác giả';
  const ps = /^(\d+):(\d+)$/.exec(String(tep?.file_format_info?.ps ?? ''));
  return {
    ma: `ccmixter:${r.upload_id}`, title, artist, durationSeconds: ps ? Number(ps[1]) * 60 + Number(ps[2]) : null, coverImage: null,
    giayPhep, linkGiayPhep: String(r.license_url).replace(/^http:/, 'https:'), linkNguon: String(r.file_page_url ?? '').replace(/^http:/, 'https:'),
    ghiCong: `“${title}” của ${artist}, ${giayPhep}`, nguon: 'ccmixter', url,
  };
}

export function tuWikimedia(x: J): BaiMo | null {
  const i = x.videoinfo?.[0]; if (!i || !x.pageid) return null;
  const m = (k: string) => sachChu(String(i.extmetadata?.[k]?.value ?? '').replace(/<[^>]+>/g, ' '));
  const giayPhep = giayPhepTuLink(m('LicenseUrl')) ?? (/^public domain$/i.test(m('LicenseShortName')) ? tenGiayPhep('pdm') : null);
  // Ưu tiên bản MP3 do Commons chuyển sẵn: iPhone đời cũ không đọc OGG, và FLAC/WAV gốc nặng hàng chục MB.
  const url = /mpeg/.test(String(i.mime)) ? String(i.url) : String(((i.derivatives ?? []) as J[]).find((d) => /mpeg|mp3/i.test(String(d.type)))?.src ?? '');
  const giay = Math.round(Number(i.duration) || 0);
  if (!giayPhep || !laMienTieng(url) || giay < 45) return null;
  // Bộ Audionautix: tên thật nằm ở dòng đầu mô tả, tên tệp chỉ là "audionautix-com-ccby-…".
  const moTa = sachChu(String(i.extmetadata?.ImageDescription?.value ?? '').split(/<\/p>|\n/)[0]!.replace(/<[^>]+>/g, ' '));
  const title = /audionautix/i.test(String(x.title)) && moTa && moTa.length < 80 ? moTa : sachChu(String(x.title ?? '').replace(/^File:/, '').replace(/\.\w{2,5}$/, '').replace(/_/g, ' '));
  // Kho này lẫn nhiều bản đọc bài báo, phát âm, bản tin.
  if (/spoken|wikipedia|pronunciation|podcast|speech|interview|weather radio|warning|XC\d{5}/i.test(title)) return null;
  const artist = (/^Created by ([^.]{2,60})\./.exec(m('Artist'))?.[1] ?? m('Artist')).slice(0, 120) || 'Không rõ tác giả';
  return {
    ma: `wikimedia:${x.pageid}`, title, artist, durationSeconds: giay, coverImage: null, giayPhep,
    linkGiayPhep: m('LicenseUrl').replace(/^http:/, 'https:') || 'https://creativecommons.org/publicdomain/mark/1.0/',
    linkNguon: `https://commons.wikimedia.org/?curid=${x.pageid}`, ghiCong: `“${title}” của ${artist}, ${giayPhep}`, nguon: 'wikimedia', url,
  };
}

const nhoTim = new Map<string, { den: number; ds: BaiMo[] }>();
const nhoBai = new Map<string, BaiMo>();
function nho(ds: BaiMo[]): BaiMo[] {
  for (const b of ds) { nhoBai.delete(b.ma); nhoBai.set(b.ma, b); }
  while (nhoBai.size > 5000) nhoBai.delete(nhoBai.keys().next().value!);
  return ds;
}

/** Nguồn báo quá lượt ⇒ nghỉ tới mốc này, không gõ cửa thêm. */
const nghi = new Map<string, number>();
export class LoiQuaLuot extends Error {}
async function layJson(nguon: string, url: string, them: Record<string, string> = {}): Promise<any> {
  if ((nghi.get(nguon) ?? 0) > Date.now()) throw new LoiQuaLuot(`${nguon} đang nghỉ vì hết lượt`);
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json', ...them }, signal: AbortSignal.timeout(12_000) });
  if (r.status === 429) {
    const s = Math.min(24 * 3600, Math.max(60, Number(r.headers.get('retry-after')) || 600));
    nghi.set(nguon, Date.now() + s * 1000);
    throw new LoiQuaLuot(`${nguon} hết lượt, nghỉ ${s} giây`);
  }
  if (!r.ok) throw new Error(`${nguon} HTTP ${r.status}`);
  return r.json();
}

let token: { ma: string; het: number } | null = null;
async function dauOpenverse(): Promise<Record<string, string>> {
  const id = process.env.OPENVERSE_CLIENT_ID; const kin = process.env.OPENVERSE_CLIENT_SECRET;
  if (!id || !kin) return {};
  if (!token || token.het < Date.now() + 60_000) {
    const r = await fetch('https://api.openverse.org/v1/auth_tokens/token/', {
      method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: kin }), signal: AbortSignal.timeout(12_000),
    });
    if (!r.ok) throw new Error(`openverse token HTTP ${r.status}`);
    const j = await r.json() as { access_token: string; expires_in: number };
    token = { ma: j.access_token, het: Date.now() + j.expires_in * 1000 };
  }
  return { Authorization: `Bearer ${token.ma}` };
}

async function timOpenverse(q: string, daiToiThieu: boolean): Promise<BaiMo[]> {
  const u = new URL('https://api.openverse.org/v1/audio/');
  u.searchParams.set('q', q);
  u.searchParams.set('license', 'cc0,pdm,by,by-sa');
  u.searchParams.set('page_size', '20');
  if (daiToiThieu) u.searchParams.set('length', 'medium,long');
  const j = await layJson('openverse', u.href, await dauOpenverse());
  return ((j?.results ?? []) as J[]).map(tuOpenverse).filter((x): x is BaiMo => !!x);
}
const WM = { action: 'query', format: 'json', prop: 'videoinfo', viprop: 'url|derivatives|size|mime|extmetadata', viextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ImageDescription' };
async function timWikimedia(q: string): Promise<BaiMo[]> {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  for (const [k, v] of Object.entries({ ...WM, generator: 'search', gsrsearch: `filetype:audio ${q}`, gsrnamespace: '6', gsrlimit: '30' })) u.searchParams.set(k, v);
  let j = await layJson('wikimedia', u.href);
  // Máy tìm của Commons quá tải thì trả 200 kèm `error` ⇒ thử lại một lần; vẫn lỗi là HỎNG, không phải "không có bài".
  if (j?.error) { await new Promise((r) => setTimeout(r, 1500)); j = await layJson('wikimedia', u.href); }
  if (j?.error) throw new Error(`wikimedia: ${String(j.error.code ?? 'lỗi')}`);
  return (Object.values(j?.query?.pages ?? {}) as J[]).sort((a, b) => a.index - b.index).map(tuWikimedia).filter((x): x is BaiMo => !!x);
}
async function timCcMixter(q: string): Promise<BaiMo[]> {
  const u = new URL('https://ccmixter.org/api/query');
  u.searchParams.set('f', 'json'); u.searchParams.set('search', q); u.searchParams.set('lic', 'open'); u.searchParams.set('limit', '12');
  const j = await layJson('ccmixter', u.href);
  return (Array.isArray(j) ? j as J[] : []).map(tuCcMixter).filter((x): x is BaiMo => !!x);
}

/** Nhớ qua lần khởi động lại (Redis). Redis hỏng thì coi như chưa nhớ. */
interface BanNho { luc: number; ds: BaiMo[] }
const doNho = async (k: string): Promise<BanNho | null> => {
  if (process.env.NODE_ENV === 'test') return null;
  try { const c = await getRedis(); const v = c.isReady ? await c.get(k) : null; return v ? JSON.parse(v) as BanNho : null; } catch { return null; }
};
const ghiNho = async (k: string, ds: BaiMo[]) => { if (process.env.NODE_ENV === 'test') return; try { const c = await getRedis(); if (c.isReady) await c.set(k, JSON.stringify({ luc: Date.now(), ds } satisfies BanNho), { EX: NHO_GIAY }); } catch { /* bỏ qua */ } };
const co2Giay = <T>(p: Promise<T>, neu: T) => Promise.race([p, new Promise<T>((r) => setTimeout(() => r(neu), 2000).unref())]);

/** Tìm các nguồn song song. Có nguồn nào ra bài thì trả; tất cả đều hỏng ⇒ 502 (không nhớ kết quả hỏng). */
export async function timNhacMo(qTho: string, o: { dai?: boolean; wm?: readonly string[] } = {}): Promise<BaiMo[]> {
  const q = qTho.replace(/\s+/g, ' ').trim().slice(0, 100);
  if (q.length < 2) return [];
  const k = `nhac-mo:3:${o.dai ? 'd' : 't'}:${o.wm?.join('+') ?? ''}:${q.toLowerCase()}`;
  const c = nhoTim.get(k);
  if (c && c.den > Date.now()) return nho(c.ds);
  const cu = await co2Giay(doNho(k), null);
  if (cu && Date.now() - cu.luc < CON_MOI_MS) { nhoTim.set(k, { den: Date.now() + NHO_MS, ds: cu.ds }); return nho(cu.ds); }
  const kq = await Promise.allSettled([(async () => { const ra: BaiMo[] = []; for (const w of o.wm ?? [q]) ra.push(...await timWikimedia(w)); return ra; })(), timOpenverse(q, !!o.dai), timCcMixter(q)]);
  for (const r of kq) if (r.status === 'rejected' && !(r.reason instanceof LoiQuaLuot)) logger.warn('[nhac-mo] một nguồn không trả lời', { error: String((r.reason as Error)?.message ?? r.reason) });
  const da = new Set<string>();
  const ds = kq.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
    .filter((b) => { const x = `${b.title}|${b.artist}`.toLowerCase(); return da.has(x) ? false : (da.add(x), true); });
  // Không ra bài nào mà có nguồn hỏng ⇒ là HỎNG, không phải "không có bài".
  if (!ds.length && kq.some((r) => r.status === 'rejected')) {
    if (cu) return nho(cu.ds);
    throw new AppError('Kho nhạc mở đang bận, thử lại sau ít phút.', 502, 'NGUON_MO_LOI');
  }
  // Bài dài hơn một phút lên trước: Freesound có nhiều mẩu vài giây.
  ds.sort((a, b) => Number((b.durationSeconds ?? 0) >= 60) - Number((a.durationSeconds ?? 0) >= 60));
  if (ds.length) {
    // Thiếu một nguồn thì chỉ nhớ 1 giờ để lần sau có dịp lấy đủ.
    const du = kq[0]!.status === 'fulfilled'; // Commons là nguồn chính; hai nguồn kia thường xuyên hết lượt
    nhoTim.set(k, { den: Date.now() + (du ? NHO_MS : 3600_000), ds });
    while (nhoTim.size > 1000) nhoTim.delete(nhoTim.keys().next().value!);
    if (du) void ghiNho(k, ds);
  }
  return nho(ds);
}

export const laMaMo = (ma: string) => /^wikimedia:\d{1,12}$/.test(ma) || /^openverse:[\da-f-]{36}$/i.test(ma) || /^ccmixter:\d{1,9}$/.test(ma);

export async function layBaiMo(ma: string): Promise<BaiMo> {
  if (!laMaMo(ma)) throw new AppError('Mã bài không hợp lệ', 400, 'MA_SAI');
  const co = nhoBai.get(ma);
  if (co) return co;
  const id = ma.slice(ma.indexOf(':') + 1);
  const lay = async (): Promise<BaiMo | null> => {
    if (ma.startsWith('openverse:')) return tuOpenverse(await layJson('openverse-bai', `https://api.openverse.org/v1/audio/${id}/`, await dauOpenverse()));
    if (ma.startsWith('ccmixter:')) return tuCcMixter(((await layJson('ccmixter', `https://ccmixter.org/api/query?f=json&ids=${id}`)) as J[])[0] ?? {});
    const j = await layJson('wikimedia', `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ ...WM, pageids: id })}`);
    return tuWikimedia(j?.query?.pages?.[id] ?? {});
  };
  const b = await lay().catch((e) => { throw new AppError(e instanceof LoiQuaLuot ? 'Kho nhạc mở đang hết lượt, thử lại sau.' : 'Kho nhạc mở không trả lời.', 502, 'NGUON_MO_LOI'); });
  if (!b) throw new AppError('Không còn bài này ở nguồn, hoặc giấy phép không cho dùng.', 404, 'KHONG_CO_BAI');
  nho([b]);
  return b;
}

/** GET tệp ở nguồn, theo tối đa 4 lần chuyển hướng, mỗi chặng phải là miền trong danh sách. */
export async function moTepNguon(url: string, range?: string): Promise<Response> {
  let u = url;
  for (let i = 0; i < 5; i++) {
    if (!laMienTieng(u)) throw new AppError('Nguồn nhạc không nằm trong danh sách cho phép', 502, 'NGUON_LA');
    const r = await fetch(u, { redirect: 'manual', headers: { 'User-Agent': UA, ...(range ? { Range: range } : {}) }, signal: AbortSignal.timeout(300_000) });
    const toi = r.status >= 300 && r.status < 400 ? r.headers.get('location') : null;
    if (!toi) return r;
    await r.body?.cancel();
    u = new URL(toi, u).href.replace(/^http:/, 'https:');
  }
  throw new AppError('Nguồn nhạc chuyển hướng quá nhiều lần', 502, 'NGUON_LOI');
}

const dangLuu = new Map<string, Promise<{ id: number; daCo: boolean }>>();
/** Mỗi lượt giữ tới 40 MB trong RAM rồi chạy ffmpeg đo âm lượng ⇒ hai lượt một lúc, còn lại chờ. */
const xepTai = taoHangDoi(2, 20, () => new AppError('Nhiều người đang lưu nhạc cùng lúc, thử lại sau ít phút.', 503, 'DANG_DONG'));
const luotLuu = taoLuotNgay(200);
/**
 * Lưu MỘT bản vào kho chung (theo mã nguồn). Hai người bấm cùng lúc dùng chung một lượt tải. Bài đã có trong kho thì không tốn
 * lượt; phải tải thì trừ lượt TRƯỚC khi tải, tải hỏng cũng tính (không thì gọi hỏng liên tục là tải vô hạn).
 */
export async function luuBaiMo(ma: string, userId: number): Promise<{ id: number; daCo: boolean }> {
  if (!laMaMo(ma)) throw new AppError('Mã bài không hợp lệ', 400, 'MA_SAI');
  const co = await prisma.musicTrack.findUnique({ where: { maNguon: ma }, select: { id: true, active: true } });
  if (co) {
    if (!co.active) throw new AppError('Bài này đã được gỡ khỏi thư viện.', 410, 'DA_GO');
    return { id: co.id, daCo: true };
  }
  const dang = dangLuu.get(ma);
  if (dang) return dang;
  if (!luotLuu.xin(userId)) throw new AppError('Hôm nay bạn đã lưu 200 bài, mai lưu tiếp nhé.', 429, 'HET_LUOT_LUU');
  const p = xepTai(async () => {
    // Trong lúc chờ, một lượt khác có thể vừa lưu xong đúng bài này.
    const vua = await prisma.musicTrack.findUnique({ where: { maNguon: ma }, select: { id: true } });
    if (vua) { luotLuu.tra(userId); return { id: vua.id, daCo: true }; }
    const b = await layBaiMo(ma);
    const r = await moTepNguon(b.url);
    if (!r.ok || !r.body) { await r.body?.cancel(); throw new AppError('Nguồn không cho tải bài này lúc này.', 502, 'NGUON_LOI'); }
    if (Number(r.headers.get('content-length') ?? 0) > TRAN_TAI) { await r.body.cancel(); throw new AppError('Bài nặng hơn 40 MB, chỉ nghe trực tiếp được.', 413, 'QUA_NANG'); }
    const manh: Buffer[] = []; let n = 0;
    for await (const c of Readable.fromWeb(r.body as never)) {
      n += (c as Buffer).length;
      if (n > TRAN_TAI) throw new AppError('Bài nặng hơn 40 MB, chỉ nghe trực tiếp được.', 413, 'QUA_NANG');
      manh.push(c as Buffer);
    }
    const buf = Buffer.concat(manh);
    const kieu = (r.headers.get('content-type') ?? '').split(';')[0]!.trim();
    const mimetype = kieu.startsWith('audio/') ? kieu : kieu === 'application/ogg' || /\.og[ga]$/i.test(b.url) ? 'audio/ogg' : /octet-stream/.test(kieu) || !kieu ? 'audio/mpeg' : '';
    if (!mimetype) throw new AppError('Nguồn không trả về tệp nhạc.', 502, 'NGUON_LOI');
    const am = await doAmLuong(buf);
    const luu = await uploadAudio({ buffer: buf, originalName: `x${mimetype === 'audio/ogg' ? '.ogg' : /flac/.test(mimetype) ? '.flac' : '.mp3'}`, mimetype, size: buf.length }, { kind: 'nhac' });
    const t = await prisma.musicTrack.create({
      data: {
        title: b.title, artist: b.artist, localPath: luu.key, fileSize: BigInt(buf.length), durationSeconds: b.durationSeconds,
        maNguon: ma, giayPhep: b.giayPhep, linkGiayPhep: b.linkGiayPhep.slice(0, 300), linkNguon: b.linkNguon.slice(0, 700),
        coQuyenPhat: true, nguonQuyen: `Giấy phép mở ${b.giayPhep}`, nguoiThemId: userId, lufs: am?.lufs, dinhDb: am?.dinhDb,
      },
      select: { id: true },
    });
    return { id: t.id, daCo: false };
  }).catch((e) => { if (e?.code === 'DANG_DONG') luotLuu.tra(userId); throw e; }).finally(() => dangLuu.delete(ma)); // hàng đầy thì chưa tải gì
  dangLuu.set(ma, p);
  return p;
}

/** Tâm trạng: nhãn hiện trên trang + câu tìm soạn sẵn (tiếng Anh vì hai kho này gắn thẻ tiếng Anh). */
export const TAM_TRANG = [
  { khoa: 'tap-trung', ten: 'Tập trung', tim: 'ambient instrumental', wm: ['ambient music instrumental'] },
  { khoa: 'thu-gian', ten: 'Thư giãn', tim: 'relaxing guitar', wm: ['audionautix Mood Relaxing'] },
  { khoa: 'khong-loi', ten: 'Không lời', tim: 'piano solo', wm: ['Chopin nocturne piano'] },
  { khoa: 'lofi', ten: 'Lo-fi', tim: 'lofi chill', wm: ['audionautix Genre "Hip Hop"'] },
  { khoa: 'ngu', ten: 'Dễ ngủ', tim: 'meditation', wm: ['audionautix Mood Calming'] },
  { khoa: 'nang-luong', ten: 'Năng lượng', tim: 'electronic dance', wm: ['audionautix Mood Bouncy'] },
  { khoa: 'mua', ten: 'Mưa và sấm', tim: 'rain thunderstorm', wm: ['thunderstorm rain'] },
  { khoa: 'thien-nhien', ten: 'Biển và rừng', tim: 'ocean waves', wm: ['ocean waves', 'birdsong'] },
] as const;
export const laTamTrang = (k: string) => TAM_TRANG.some((t) => t.khoa === k);
