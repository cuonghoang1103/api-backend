/**
 * Phần THUẦN của "Đề thi 50 câu" (DeThi50.tsx) — lượt thi, chấm, điểm theo chủ đề, lưu điểm cao nhất + bài làm dở.
 * Không React để kiểm bằng `npm run dekiru:dethi:test`. App iOS (DeThiSH) làm y quy tắc này.
 */
import type { CauDeThi } from '../types';

export type CheDoThi = 'thi' | 'luyen';
/** Thời gian (phút); 0 = không giới hạn (đồng hồ đếm lên). */
export const THOI_GIAN = [15, 25, 40, 0] as const;
export const NGUONG_DO = 120; // còn ≤ 2 phút ⇒ đồng hồ đỏ

/**
 * Một lượt làm. `khoa` = "<bài>-<đề>" (null ⇒ lượt "làm lại câu sai": không lưu dở, không ghi điểm cao nhất).
 * `daDung` = số giây đã dùng (cộng dồn khi đồng hồ chạy — đóng trang rồi mở lại không tính giờ đóng).
 */
export type LuotThi = {
  khoa: string | null;
  ten: string;
  qs: CauDeThi[];
  ans: (number | null)[];
  co: boolean[];
  cur: number;
  cheDo: CheDoThi;
  han: number; // giây; 0 = không giới hạn
  daDung: number;
};

export function taoLuot(khoa: string | null, ten: string, qs: CauDeThi[], cheDo: CheDoThi, phut: number): LuotThi {
  return { khoa, ten, qs, ans: qs.map(() => null), co: qs.map(() => false), cur: 0, cheDo, han: Math.max(0, phut) * 60, daDung: 0 };
}

/** Chọn đáp án. Chế độ luyện: đã chọn thì khoá (đã thấy đáp án). Trả lượt mới (không sửa lượt cũ). */
export function chonDapAn(l: LuotThi, j: number): LuotThi {
  const q = l.qs[l.cur];
  if (!q || j < 0 || j >= q.chon.length) return l;
  if (l.cheDo === 'luyen' && l.ans[l.cur] != null) return l;
  const ans = [...l.ans];
  ans[l.cur] = j;
  return { ...l, ans };
}

export const conLai = (l: LuotThi) => (l.han ? l.han - l.daDung : Infinity);
export const hetGio = (l: LuotThi) => l.han > 0 && l.daDung >= l.han;
export const soDaLam = (l: LuotThi) => l.ans.filter((a) => a != null).length;

/** Câu nhắc trong hộp xác nhận nộp. */
export function loiNhacNop(l: LuotThi): string {
  const chua = l.ans.filter((a) => a == null).length;
  const co = l.co.filter(Boolean).length;
  return (chua ? `Còn ${chua} câu chưa làm. ` : 'Đã làm đủ các câu. ') + (co ? `Có ${co} câu đang đánh dấu. ` : '') + 'Nộp rồi thì không sửa được nữa.';
}

export type ChuDeKQ = { chuDe: string; dung: number; tong: number };
export type CauSai = { i: number; q: CauDeThi; chon: number | null };
export type KetQuaThi = { dung: number; tong: number; diem: number; theoChuDe: ChuDeKQ[]; sai: CauSai[] };

/** Điểm /10 làm tròn 1 chữ số (như Socrative quy ra thang 10). */
export const diem10 = (dung: number, tong: number) => (tong ? Math.round((dung / tong) * 100) / 10 : 0);

export function cham(l: LuotThi): KetQuaThi {
  const tong = l.qs.length;
  let dung = 0;
  const cd = new Map<string, ChuDeKQ>();
  const sai: CauSai[] = [];
  l.qs.forEach((q, i) => {
    const ok = l.ans[i] === q.dung;
    if (ok) dung += 1; else sai.push({ i, q, chon: l.ans[i] });
    const o = cd.get(q.chuDe) ?? { chuDe: q.chuDe, dung: 0, tong: 0 };
    o.tong += 1;
    if (ok) o.dung += 1;
    cd.set(q.chuDe, o);
  });
  // Yếu lên đầu (tỉ lệ thấp trước); bằng nhau ⇒ chủ đề nhiều câu hơn trước, rồi giữ thứ tự xuất hiện.
  const theoChuDe = [...cd.values()].map((x, k) => ({ x, k }))
    .sort((a, b) => a.x.dung / a.x.tong - b.x.dung / b.x.tong || b.x.tong - a.x.tong || a.k - b.k)
    .map(({ x }) => x);
  return { dung, tong, diem: diem10(dung, tong), theoChuDe, sai };
}

export function nhanXet(dung: number, tong: number): string {
  const r = tong ? dung / tong : 0;
  return r >= 0.8 ? 'Rất tốt, giữ nhịp này!' : r >= 0.5 ? 'Ổn rồi, xem lại các chủ đề màu đỏ.' : 'Đọc kỹ giải thích các câu sai rồi làm lại nhé.';
}

export const dongHo = (giay: number) => {
  const s = Math.max(0, Math.round(giay));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/* ── Lưu trên máy ── */
export const KHOA_LUU_DT = 'dekiru-de-thi-v1';
/** Bài làm dở: như LuotThi nhưng không mang câu hỏi (lấy lại từ đề theo `khoa`). */
export type DangLam = Omit<LuotThi, 'qs'>;
export type KhoDT = { best: Record<string, number>; dang: Record<string, DangLam>; lich: { k: string; d: number; n: number; t: number; at: number }[] };
const KHO_RONG: KhoDT = { best: {}, dang: {}, lich: [] };

export function docKhoDT(): KhoDT {
  try {
    const o = JSON.parse(localStorage.getItem(KHOA_LUU_DT) || '{}') as Partial<KhoDT>;
    return { best: o.best ?? {}, dang: o.dang ?? {}, lich: o.lich ?? [] };
  } catch { return { ...KHO_RONG }; }
}
export function ghiKhoDT(k: KhoDT) {
  try { localStorage.setItem(KHOA_LUU_DT, JSON.stringify(k)); } catch { /* đầy bộ nhớ / chế độ riêng tư */ }
}
export function luuDang(kho: KhoDT, l: LuotThi): KhoDT {
  if (!l.khoa) return kho;
  const { qs: _qs, ...dang } = l;
  return { ...kho, dang: { ...kho.dang, [l.khoa]: dang } };
}
export function xoaDang(kho: KhoDT, khoa: string): KhoDT {
  const dang = { ...kho.dang };
  delete dang[khoa];
  return { ...kho, dang };
}
/** Tiếp tục bài dở — bỏ qua nếu số câu lệch (đề đã sinh lại). */
export function tiepTuc(d: DangLam | undefined, qs: CauDeThi[]): LuotThi | null {
  if (!d || d.ans?.length !== qs.length || d.co?.length !== qs.length) return null;
  return { ...d, qs, cur: Math.min(Math.max(0, d.cur | 0), qs.length - 1) };
}
/** Nộp: ghi điểm cao nhất + lịch sử (60 lượt gần nhất), xoá bài dở. Lượt câu sai (khoa null) không ghi. */
export function ghiNop(kho: KhoDT, l: LuotThi, kq: KetQuaThi, at = Date.now()): KhoDT {
  if (!l.khoa) return kho;
  const k = l.khoa;
  const moi = xoaDang(kho, k);
  return {
    ...moi,
    best: { ...moi.best, [k]: Math.max(moi.best[k] ?? 0, kq.dung) },
    lich: [...moi.lich, { k, d: kq.dung, n: kq.tong, t: Math.round(l.daDung), at }].slice(-60),
  };
}

/** Khoá trùng của một câu trong cùng bài (đề + lựa chọn — có hai câu cùng chữ đề, khác lựa chọn). */
export const khoaTrung = (q: CauDeThi) => `${q.de}\u0001${q.chon.join('\u0001')}`;
