/**
 * ============================================================
 * Code Lab — gọi MÁY CHẤM JAVA ở máy nhà (07/12/2026)
 * ============================================================
 *
 * Code người học KHÔNG chạy trên VPS (xem đầu tệp codeLab.cham.ts). Đề có `tests_json.daNgon` (khai `kieu`, spec:
 * docs/codelab-authoring/DA-NGON-NGU.md) chấm Java ở dịch vụ `may-cham/` trên máy Linux nhà (container docker ấm, không
 * mạng, chỉ đọc). Backend gửi code + bộ kiểm (cả kết quả mong đợi — dịch vụ so NGOÀI hộp cát) qua đường hầm ssh ngược,
 * hai chiều ký HMAC-SHA256 ⇒ kết quả lưu là kết quả của máy chấm thật (khác JS/Python: trình duyệt tự báo).
 *
 *   CODELAB_CHAM_URL   mặc định http://172.18.0.1:18110 (cổng hầm trên bridge docker của VPS — kế hoạch docs/may-cham-java.md)
 *   CODELAB_CHAM_KHOA  khoá HMAC chung với ~/ct-cham/.khoa ở máy nhà (thiếu ⇒ "máy chấm Java chưa bật")
 *
 * Máy nhà tắt / hầm đứt ⇒ trả 503 tiếng Việt NGAY (kết nối trần 4 s), không treo. Máy chấm bận ⇒ 503 "đang bận".
 */
import crypto from 'node:crypto';
import { AppError, BadRequestError } from '../middleware/errorHandler.js';
import type { KetQuaKiem } from './codeLab.cham.js';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);

export const NGON_MAY_CHU = ['java'] as const;
export const NGON_TRINH_DUYET = ['python'] as const;

const URL_MAC_DINH = 'http://172.18.0.1:18110';
const KET_NOI_MS = 4000;
const TONG_MS = 80000; // < 125 s Cloudflare; dịch vụ tự chờ hàng ≤ 45 s
const TRAN_MA = 200 * 1024;

export function kyHmac(khoa: string, thoiGian: number | string, than: string): string {
  return crypto.createHmac('sha256', khoa).update(`${thoiGian}.${than}`).digest('hex');
}

/** Đề chấm được bằng `ngon` không: tests_json có daNgon khai ngôn ngữ đó + MỌI kiểm có `du` (bản sao của coDaNgon ở daNgon.mjs). */
export function coDaNgon(testsJson: unknown, ngon: string): boolean {
  if (!isObj(testsJson) || !isObj(testsJson.daNgon)) return false;
  const d = testsJson.daNgon;
  if (typeof d.kieu !== 'string' || typeof d.ham !== 'string' || !Array.isArray(d.ngon) || !d.ngon.includes(ngon)) return false;
  const kiem = Array.isArray(testsJson.kiem) ? testsJson.kiem : [];
  return kiem.length > 0 && kiem.every((k) => isObj(k) && isObj(k.du) && (Array.isArray(k.du.args) || !!k.du.sinh));
}

/** Lấy mã Java người học từ khối code: tệp `Solution.java` (hoặc khối java đầu tiên / chuỗi trần). */
export function layMaJava(code: unknown): string {
  if (typeof code === 'string') return code;
  if (!Array.isArray(code)) return '';
  const ds = code.filter(isObj);
  const tep = ds.find((b) => String(b.name ?? '') === 'Solution.java')
    ?? ds.find((b) => /\.java$/i.test(String(b.name ?? '')) || String(b.language ?? '').toLowerCase() === 'java');
  return tep && typeof tep.code === 'string' ? tep.code : '';
}

export interface KetQuaMayChu {
  bienDich: { ok: boolean; loi?: string };
  ketQua: KetQuaKiem[];
  ms: number;
}

const loiTat = () => new AppError(
  'Máy chấm Java đang tắt hoặc mất kết nối — thử lại sau ít phút. (JavaScript và Python vẫn chấm ngay trong trình duyệt.)',
  503, 'CODELAB_MAY_CHAM_TAT',
);

/**
 * Chấm Java cho một đề. `cheDo: 'chay'` ⇒ chỉ kiểm mẫu (không ẩn); `'nop'` ⇒ mọi kiểm. Trả kết quả theo CHỈ SỐ GỐC.
 * Kiểm ẩn: không có `thay`/`mong` (dịch vụ đã bỏ; ở đây bỏ lần nữa cho chắc).
 */
export async function chamJavaMayNha(testsJson: unknown, code: unknown, cheDo: 'chay' | 'nop'): Promise<KetQuaMayChu> {
  const khoa = process.env.CODELAB_CHAM_KHOA || '';
  if (khoa.length < 32) throw new AppError('Máy chấm Java chưa được bật trên máy chủ.', 503, 'CODELAB_MAY_CHAM_CHUA_BAT');
  if (!coDaNgon(testsJson, 'java') || !isObj(testsJson)) throw new BadRequestError('Bài này chưa chấm được bằng Java.');
  const ma = layMaJava(code);
  if (!ma.trim()) throw new BadRequestError('Thiếu code Java (tệp Solution.java).');
  if (ma.length > TRAN_MA) throw new BadRequestError('Code quá dài (tối đa ~200 KB).');

  const d = testsJson.daNgon as Obj;
  const tatCa = (testsJson.kiem as unknown[]).filter(isObj).map((k, i) => ({ k, i }));
  const chon = cheDo === 'nop' ? tatCa : tatCa.filter(({ k }) => k.an !== true);
  if (!chon.length) throw new BadRequestError('Đề này không có kiểm mẫu — bấm Nộp để chấm.');
  const yc = {
    ngon: 'java',
    ma,
    daNgon: { ham: d.ham, kieu: d.kieu },
    kiem: chon.map(({ k, i }) => ({
      i, an: k.an === true, saiSo: typeof k.saiSo === 'number' ? k.saiSo : undefined, du: k.du,
      // kiểm sinh cần `goi` (sinh lại đầu vào) + `mongDoi` (so bản tóm tắt); kiểm dữ liệu chỉ cần du
      ...(isObj(k.du) && k.du.sinh ? { goi: k.goi, mongDoi: k.mongDoi } : {}),
    })),
    tranMs: 4000,
  };
  const than = JSON.stringify(yc);
  const tg = Date.now();
  const goc = (process.env.CODELAB_CHAM_URL || URL_MAC_DINH).replace(/(?<!\/)\/+$/, '');

  // 1. dò sức khoẻ (trần 4 s): hầm đứt / máy nhà tắt ⇒ báo ngay, không giữ người học chờ tới trần tổng
  try {
    const s = await fetch(`${goc}/suc-khoe`, { signal: AbortSignal.timeout(KET_NOI_MS) });
    const sk = (await s.json().catch(() => null)) as Obj | null;
    if (!s.ok || !sk || sk.ok !== true) {
      throw new AppError('Máy chấm Java đang khởi động lại — thử lại sau khoảng một phút.', 503, 'CODELAB_MAY_CHAM_KHOI_DONG');
    }
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw loiTat();
  }
  // 2. chấm (trần tổng 80 s — dịch vụ tự giới hạn hàng chờ 45 s + mỗi kiểm 4 s)
  let res: Response;
  let txt: string;
  try {
    res = await fetch(`${goc}/cham`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-ct-thoi-gian': String(tg), 'x-ct-chu-ky': kyHmac(khoa, tg, than) },
      body: than,
      signal: AbortSignal.timeout(TONG_MS),
    });
    txt = await res.text();
  } catch {
    throw loiTat();
  }
  // phản hồi phải mang chữ ký của máy chấm (chống giả mạo kết quả trên đường)
  const tgRa = res.headers.get('x-ct-thoi-gian') || '';
  const ckRa = res.headers.get('x-ct-chu-ky') || '';
  const ckDung = kyHmac(khoa, tgRa, txt);
  if (ckRa.length !== ckDung.length || !crypto.timingSafeEqual(Buffer.from(ckRa), Buffer.from(ckDung))) {
    throw new AppError('Máy chấm Java trả lời không hợp lệ (chữ ký sai).', 502, 'CODELAB_MAY_CHAM_CHU_KY');
  }
  let kq: Obj;
  try { kq = JSON.parse(txt) as Obj; } catch { throw new AppError('Máy chấm Java trả lời hỏng.', 502, 'CODELAB_MAY_CHAM_HONG'); }
  if (res.status === 503) throw new AppError('Máy chấm Java đang bận — thử lại sau ít phút.', 503, 'CODELAB_MAY_CHAM_BAN');
  if (!res.ok || kq.ok !== true) throw new AppError(`Máy chấm Java lỗi: ${String(kq.loi ?? res.status).slice(0, 200)}`, 502, 'CODELAB_MAY_CHAM_LOI');

  const bienDich = isObj(kq.bienDich) ? { ok: kq.bienDich.ok === true, ...(typeof kq.bienDich.loi === 'string' ? { loi: kq.bienDich.loi.slice(0, 8000) } : {}) } : { ok: false, loi: 'không rõ' };
  const raw = Array.isArray(kq.ketQua) ? kq.ketQua.filter(isObj) : [];
  const theoI = new Map(raw.map((r) => [Number(r.i), r]));
  const ketQua: KetQuaKiem[] = chon.map(({ k, i }) => {
    const r = theoI.get(i);
    const an = k.an === true;
    const nhom = typeof k.nhom === 'string' ? k.nhom : null;
    if (!bienDich.ok) return { i, dat: false, an: an || undefined, nhom, thay: 'lỗi biên dịch' };
    if (!r) return { i, dat: false, an: an || undefined, nhom, thay: 'không có kết quả' };
    const ms = typeof r.ms === 'number' && Number.isFinite(r.ms) ? Math.max(0, Math.min(600000, Math.round(r.ms * 100) / 100)) : undefined;
    return {
      i,
      dat: r.dat === true,
      an: an || undefined,
      nhom,
      ...(!an && typeof r.thay === 'string' ? { thay: r.thay.slice(0, 400) } : {}),
      ...(!an && typeof r.mong === 'string' ? { mong: r.mong.slice(0, 400) } : {}),
      ...(an && r.tle === true ? { thay: 'quá giờ' } : {}),
      ...(ms !== undefined ? { ms } : {}),
    } as KetQuaKiem;
  });
  return { bienDich, ketQua, ms: typeof kq.ms === 'number' ? kq.ms : 0 };
}

// ─── trần theo người: tần suất (express-rate-limit ở route) + trần ngày (bộ nhớ — một tiến trình backend) ────────
const TRAN_NGAY = Number(process.env.CODELAB_CHAM_TRAN_NGAY) || 300;
const demNgay = new Map<number, { ngay: string; n: number }>();

/** Ghi một lượt chấm máy chủ; quá trần ngày ⇒ 429. */
export function tinhLuotNgay(userId: number): void {
  const ngay = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); // ngày giờ VN
  const cu = demNgay.get(userId);
  const n = cu && cu.ngay === ngay ? cu.n : 0;
  if (n >= TRAN_NGAY) throw new AppError(`Hôm nay bạn đã chấm Java ${TRAN_NGAY} lượt — mai chấm tiếp nhé (JavaScript/Python vẫn chấm trong trình duyệt).`, 429, 'CODELAB_MAY_CHAM_TRAN_NGAY');
  demNgay.set(userId, { ngay, n: n + 1 });
  if (demNgay.size > 50000) for (const [k, v] of demNgay) if (v.ngay !== ngay) demNgay.delete(k);
}
