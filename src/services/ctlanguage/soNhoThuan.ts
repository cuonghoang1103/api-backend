/**
 * CT Language — SỔ NHỚ của TRÒ CHƠI (29/11/2026): hộp Leitner 0–5 + hẹn ôn của từng thẻ, dùng chung MỌI trò, chung web ·
 * desktop · iOS theo tài khoản. THUẦN — không CSDL. Dịch vụ: `soNho.ts`. Tuyến: `GET|PUT /ctlanguage/tro-choi/so-nho`.
 *
 * Luật hộp (giống hệt `khung.ts › ghiTraLoi` của web — iOS PHẢI làm đúng như vậy, có vectơ thử ở test):
 *   · hộp 0 = chưa gặp. Đúng ⇒ lên 1 hộp (tối thiểu hộp 1, tối đa hộp 5), hẹn gặp lại sau KHOANG_HOP_MS[hộp mới]
 *     (10 phút → 1 → 3 → 7 → 16 ngày). Sai ⇒ về hộp 1, hẹn sau 10 phút, `s` (số lần sai) + 1.
 *   · Câu làm lại trong cùng ván sau khi sai KHÔNG gọi "đúng" (app tự bỏ qua) — phải đúng ngay lần đầu ở ván sau.
 * Khoá thẻ `k` (≤ 90 ký tự, không ký tự điều khiển, không `|`) — theo CHỮ, không theo nguồn, để một từ gặp ở Dekiru, chủ
 * đề hay "Từ thông dụng" (web lẫn iOS) là MỘT thẻ:
 *   · từ    `w:<khoá chữ>` — en chữ thường gộp khoảng trắng · ja/zh nguyên chữ (`troChoiDeThuan.ts › khoaTuTroChoi`).
 *           iOS lưu tạm "<nn>:<chữ>" ⇒ gửi nn + k = "w:" + khoá chữ.
 *   · câu Đối Đáp  `q:<id câu>` (trắc nghiệm Dekiru: id gốc `q:b1-np-…:0` giữ nguyên, thư viện ngữ pháp `q:<id điểm>:<i>`)
 * Lưu trong bảng `ctl_so_tu_muc` (bảng đồng bộ sổ tay sẵn có) với `loai = 'nho'`, `khoa = '<nn>|<k>'` — KHÔNG thêm bảng.
 * Tuyến sổ tay `/so-tu` lọc bỏ loại này (app cũ không bao giờ thấy). Gộp: BẢN `capNhat` MỚI HƠN THẮNG theo từng thẻ (không
 * theo `han` — sai thì hạn LÙI về 10 phút, gộp "hạn xa nhất" sẽ nuốt mất lần sai mới nhất).
 */
import { thang, type LoiBanGhi } from './soTuDongBoThuan.js';

export const LOAI_SO_NHO = 'nho';
export const KHOANG_HOP_MS = [0, 10 * 60_000, 86_400_000, 3 * 86_400_000, 7 * 86_400_000, 16 * 86_400_000] as const;
export const HOP_CAO_NHAT = KHOANG_HOP_MS.length - 1;
export const TEN_HOP = ['Mới', 'Vừa gặp', 'Đang nhớ', 'Nhớ khá', 'Nhớ chắc', 'Thuộc lòng'] as const;
/** Trần thẻ trong sổ nhớ / người (cả ba ngôn ngữ). Dekiru 683 + chủ đề ~5k/ngôn ngữ ⇒ dư. */
export const SO_NHO_TOI_DA = 30_000;
export const LO_SO_NHO = 500;
export const KEO_SO_NHO = 2_000;
const LECH_DONG_HO_MS = 2 * 60_000;
const KHOA_THE = /^[^\u0000-\u001f|]{1,90}$/;

export interface OSoNho { h: number; han: Date; s: number }
export interface BanGhiSoNho extends OSoNho { k: string; capNhat: Date }

/** Một lượt trả lời ⇒ ô mới. `cu` null = thẻ chưa có trong sổ. */
export function traLoi(cu: Pick<OSoNho, 'h' | 's'> | null | undefined, dung: boolean, luc: Date = new Date()): OSoNho {
  const h0 = cu?.h ?? 0;
  const h = dung ? Math.min(HOP_CAO_NHAT, Math.max(1, h0 + 1)) : 1;
  return { h, han: new Date(luc.getTime() + KHOANG_HOP_MS[dung ? h : 1]!), s: (cu?.s ?? 0) + (dung ? 0 : 1) };
}

export const khoaDb = (nn: string, k: string) => `${nn}|${k}`;
export const tachKhoa = (khoa: string) => { const i = khoa.indexOf('|'); return { nn: khoa.slice(0, i), k: khoa.slice(i + 1) }; };

function ngayGio(v: unknown): Date | null {
  if (typeof v !== 'string' || v.length > 40) return null;
  const t = Date.parse(v);
  if (!Number.isFinite(t) || t < Date.UTC(2020, 0, 1) || t > Date.UTC(2200, 0, 1)) return null;
  return new Date(t);
}
const nguyen = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= a && v <= b;

/** Kiểm + chuẩn hoá MỘT thẻ app gửi `{k, h, han, s, capNhat}`. Sai ⇒ `{ly}` (thẻ đó bị bỏ, thẻ khác vẫn nhận). */
export function chuanMucSoNho(x: unknown, bayGio: Date = new Date()): BanGhiSoNho | LoiBanGhi {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return { ly: 'không phải đối tượng' };
  const r = x as Record<string, unknown>;
  if (typeof r.k !== 'string' || !KHOA_THE.test(r.k)) return { ly: 'k sai (1–90 ký tự, không có |)' };
  const loi = (ly: string): LoiBanGhi => ({ loai: LOAI_SO_NHO, khoa: String(r.k).slice(0, 100), ly });
  if (!nguyen(r.h, 0, HOP_CAO_NHAT)) return loi('h phải là số nguyên 0–5');
  if (!nguyen(r.s ?? 0, 0, 1_000_000)) return loi('s sai');
  const han = ngayGio(r.han);
  if (!han) return loi('han sai');
  const cap = ngayGio(r.capNhat);
  if (!cap) return loi('capNhat sai');
  const capNhat = cap.getTime() > bayGio.getTime() + LECH_DONG_HO_MS ? new Date(bayGio) : cap;
  return { k: r.k, h: r.h, han, s: (r.s as number | undefined) ?? 0, capNhat };
}

/** Cả lô: bỏ thẻ sai, gộp thẻ trùng trong lô (giữ bản mới nhất — cùng giờ thì bản sau). */
export function chuanLoSoNho(ds: unknown, bayGio: Date = new Date()): { nhan: BanGhiSoNho[]; loi: LoiBanGhi[] } {
  if (!Array.isArray(ds)) return { nhan: [], loi: [{ ly: 'muc phải là mảng' }] };
  const loi: LoiBanGhi[] = [];
  const theoK = new Map<string, BanGhiSoNho>();
  for (const x of ds) {
    const b = chuanMucSoNho(x, bayGio);
    if (!('capNhat' in b)) { loi.push(b); continue; }
    const cu = theoK.get(b.k);
    if (!cu || b.capNhat.getTime() >= cu.capNhat.getTime()) theoK.set(b.k, b);
  }
  return { nhan: [...theoK.values()], loi };
}

/**
 * Chọn thẻ sẽ ghi: thua (cũ hơn / bằng bản đang có) ⇒ bỏ qua; thẻ MỚI vượt trần ⇒ lỗi `CTL_SO_NHO_DAY` theo từng thẻ.
 * `co` = khoá thẻ `k` ⇒ capNhat đang có; `dangCo` = số thẻ sổ nhớ của người đó (mọi ngôn ngữ).
 */
export function chonGhiSoNho(nhan: BanGhiSoNho[], co: Map<string, Date>, dangCo: number): { ghi: BanGhiSoNho[]; boQua: number; day: LoiBanGhi[] } {
  let so = dangCo;
  const ghi: BanGhiSoNho[] = [];
  const day: LoiBanGhi[] = [];
  let boQua = 0;
  for (const b of nhan) {
    const cu = co.get(b.k);
    if (!thang(b, cu ? { capNhat: cu, xoa: false } : undefined)) { boQua++; continue; }
    if (!cu) {
      if (so >= SO_NHO_TOI_DA) { day.push({ loai: LOAI_SO_NHO, khoa: b.k, ly: `CTL_SO_NHO_DAY: tối đa ${SO_NHO_TOI_DA} thẻ` }); continue; }
      so++;
    }
    ghi.push(b);
  }
  return { ghi, boQua, day };
}
