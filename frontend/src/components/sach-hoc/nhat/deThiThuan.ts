/**
 * Phần THUẦN của "Đề thi 50 câu" (DeThi50.tsx) — lượt thi, chấm, điểm theo chủ đề, lưu điểm cao nhất + bài làm dở.
 * Không React để kiểm bằng `npm run dekiru:dethi:test`. App iOS (DeThiSH) làm y quy tắc này.
 *
 * 10/12/2026 — đề thi thử theo khuôn cô (Slot 30): câu có thể mang `diem` (trọng số, mặc định 1 — đọc hiểu = 3), `phan`
 * (Nghe / Trắc nghiệm / Đọc hiểu) và `nghe` (lời máy đọc, chế độ Thi nghe tối đa SO_LAN_NGHE lần). Đề cũ không có các
 * trường đó ⇒ điểm, lưu trữ, bài dở y như trước (điểm có trọng số với mọi câu 1 điểm = số câu đúng).
 */
import type { CauDeThi } from '../types';

export type CheDoThi = 'thi' | 'luyen';
/** Thời gian (phút); 0 = không giới hạn (đồng hồ đếm lên). */
export const THOI_GIAN = [15, 25, 40, 0] as const;
/** Đề theo khuôn cô: nghe ~10–15 phút + trắc nghiệm 50 phút (slide Slot 30). */
export const THOI_GIAN_KHUON = [65, 50, 0] as const;
/** Số lần được nghe mỗi câu ở chế độ Thi (đề thật: "được nghe 2 lần"). */
export const SO_LAN_NGHE = 2;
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
  /** Số lần đã bấm nghe từng câu (chỉ câu có `nghe`; bài dở lưu cả cái này để tải lại trang không được nghe thêm). */
  nghe?: number[];
};

export function taoLuot(khoa: string | null, ten: string, qs: CauDeThi[], cheDo: CheDoThi, phut: number): LuotThi {
  return { khoa, ten, qs, ans: qs.map(() => null), co: qs.map(() => false), cur: 0, cheDo, han: Math.max(0, phut) * 60, daDung: 0, nghe: qs.map(() => 0) };
}

/** Điểm của một câu (trọng số); thiếu/sai kiểu ⇒ 1. */
export const diemCau = (q: CauDeThi) => (typeof q.diem === 'number' && q.diem > 0 ? q.diem : 1);
/** Tổng điểm tối đa của một đề. Đề mọi câu 1 điểm ⇒ = số câu. */
export const tongDiem = (qs: CauDeThi[]) => qs.reduce((t, q) => t + diemCau(q), 0);

/** Còn nghe được mấy lần câu i: Luyện ⇒ không giới hạn; Thi ⇒ SO_LAN_NGHE − số lần đã nghe; câu không có `nghe` ⇒ 0. */
export function conLuotNghe(l: LuotThi, i: number): number {
  if (!l.qs[i]?.nghe) return 0;
  if (l.cheDo === 'luyen') return Infinity;
  return Math.max(0, SO_LAN_NGHE - (l.nghe?.[i] ?? 0));
}
/** Ghi một lần nghe câu i (hết lượt ⇒ trả nguyên lượt cũ — bên gọi KHÔNG phát). */
export function ghiNghe(l: LuotThi, i: number): LuotThi {
  if (conLuotNghe(l, i) <= 0) return l;
  const nghe = l.qs.map((_, j) => l.nghe?.[j] ?? 0);
  nghe[i] += 1;
  return { ...l, nghe };
}

/** Một dòng của lời nghe: `女：…` giọng nữ · `男：…` giọng nam · dòng trần = người dẫn (đọc số câu, đọc câu hỏi). */
export type DongNghe = { vai: 'nu' | 'nam' | 'dan'; text: string };
export function tachNghe(nghe: string): DongNghe[] {
  return nghe.split('\n').map((d) => d.trim()).filter(Boolean).map((d) => {
    const m = /^(女|男)[：:]\s*(.+)$/.exec(d);
    return m ? { vai: m[1] === '女' ? 'nu' : 'nam', text: m[2] } : { vai: 'dan', text: d };
  });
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
export function loiNhacNop(l: Pick<LuotThi, 'ans' | 'co'>): string {
  const chua = l.ans.filter((a) => a == null).length;
  const co = l.co.filter(Boolean).length;
  return (chua ? `Còn ${chua} câu chưa làm. ` : 'Đã làm đủ các câu. ') + (co ? `Có ${co} câu đang đánh dấu. ` : '') + 'Nộp rồi thì không sửa được nữa.';
}

export type ChuDeKQ = { chuDe: string; dung: number; tong: number };
export type CauSai = { i: number; q: CauDeThi; chon: number | null };
/** Điểm theo phần (chỉ khi câu có `phan`), giữ thứ tự xuất hiện. */
export type PhanKQ = { phan: string; dung: number; tong: number; diemDat: number; diemToi: number };
/**
 * `dung`/`tong` = số câu; `diemDat`/`diemToi` = điểm có trọng số; `diem` = thang 10 tính trên điểm có trọng số
 * (mọi câu 1 điểm ⇒ y như trước).
 */
export type KetQuaThi = { dung: number; tong: number; diemDat: number; diemToi: number; diem: number; theoChuDe: ChuDeKQ[]; theoPhan: PhanKQ[]; sai: CauSai[] };

/** Điểm /10 làm tròn 1 chữ số (như Socrative quy ra thang 10). */
export const diem10 = (dung: number, tong: number) => (tong ? Math.round((dung / tong) * 100) / 10 : 0);

export function cham(l: LuotThi): KetQuaThi {
  const tong = l.qs.length;
  let dung = 0;
  let diemDat = 0;
  const diemToi = tongDiem(l.qs);
  const cd = new Map<string, ChuDeKQ>();
  const ph = new Map<string, PhanKQ>();
  const sai: CauSai[] = [];
  l.qs.forEach((q, i) => {
    const ok = l.ans[i] === q.dung;
    const d = diemCau(q);
    if (ok) { dung += 1; diemDat += d; } else sai.push({ i, q, chon: l.ans[i] });
    const o = cd.get(q.chuDe) ?? { chuDe: q.chuDe, dung: 0, tong: 0 };
    o.tong += 1;
    if (ok) o.dung += 1;
    cd.set(q.chuDe, o);
    if (q.phan) {
      const p = ph.get(q.phan) ?? { phan: q.phan, dung: 0, tong: 0, diemDat: 0, diemToi: 0 };
      p.tong += 1; p.diemToi += d;
      if (ok) { p.dung += 1; p.diemDat += d; }
      ph.set(q.phan, p);
    }
  });
  // Yếu lên đầu (tỉ lệ thấp trước); bằng nhau ⇒ chủ đề nhiều câu hơn trước, rồi giữ thứ tự xuất hiện.
  const theoChuDe = [...cd.values()].map((x, k) => ({ x, k }))
    .sort((a, b) => a.x.dung / a.x.tong - b.x.dung / b.x.tong || b.x.tong - a.x.tong || a.k - b.k)
    .map(({ x }) => x);
  return { dung, tong, diemDat, diemToi, diem: diem10(diemDat, diemToi), theoChuDe, theoPhan: [...ph.values()], sai };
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
/** Tiếp tục bài dở — bỏ qua nếu số câu lệch (đề đã sinh lại). Bài dở cũ chưa có `nghe` ⇒ coi như chưa nghe lần nào. */
export function tiepTuc(d: DangLam | undefined, qs: CauDeThi[]): LuotThi | null {
  if (!d || d.ans?.length !== qs.length || d.co?.length !== qs.length) return null;
  const nghe = qs.map((_, i) => Math.max(0, Number(d.nghe?.[i]) || 0));
  return { ...d, qs, nghe, cur: Math.min(Math.max(0, d.cur | 0), qs.length - 1) };
}
/**
 * Nộp: ghi điểm cao nhất + lịch sử (60 lượt gần nhất), xoá bài dở. Lượt câu sai (khoa null) không ghi.
 * `best` và `d` của lịch sử = ĐIỂM có trọng số (đề mọi câu 1 điểm ⇒ = số câu đúng, như trước); `n` = điểm tối đa.
 */
export function ghiNop(kho: KhoDT, l: LuotThi, kq: KetQuaThi, at = Date.now()): KhoDT {
  if (!l.khoa) return kho;
  const k = l.khoa;
  const moi = xoaDang(kho, k);
  return {
    ...moi,
    best: { ...moi.best, [k]: Math.max(moi.best[k] ?? 0, kq.diemDat) },
    lich: [...moi.lich, { k, d: kq.diemDat, n: kq.diemToi, t: Math.round(l.daDung), at }].slice(-60),
  };
}

/** Khoá trùng của một câu trong cùng bài (đề + lựa chọn — có hai câu cùng chữ đề, khác lựa chọn). */
export const khoaTrung = (q: CauDeThi) => `${q.de}\u0001${q.chon.join('\u0001')}`;
