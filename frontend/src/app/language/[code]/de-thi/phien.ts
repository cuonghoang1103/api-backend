/** Một lần làm bài: đồng hồ, lượt nghe, đi tiếp, bản nháp. Tệp thuần, có test (deThi.test.ts). */
import { daTraLoi, tatCaCau, type CauCoCho } from './cham';
import type { DeThi, TraLoi } from './kieu';

/** thi: đồng hồ từng phần, nghe đúng số lượt của đề, không quay lại phần cũ. luyen: không giờ, nghe lại thoải mái, xem được đáp án từng câu. */
export type CheDo = 'thi' | 'luyen';
export type LuotNghe = { lan: number; xong: boolean };
export type Phien = {
  deId: string; cheDo: CheDo; traLoi: TraLoi;
  /** Thứ tự mảnh đang xếp của câu sắp xếp; `traLoi` chỉ có khi đã dùng hết mảnh. */
  xep: Record<string, number[]>;
  danhDau: string[]; nghe: Record<string, LuotNghe>;
  /** Luyện: câu đã bấm xem đáp án. */
  daXem: string[];
  khoi: number; cau: number;
  /** Mili giây đã làm của từng khối. Chưa có khoá = khối chưa bắt đầu. */
  daDung: Record<string, number>;
  luotId?: number; luc: number;
  /** Hết lượt miễn phí của tuần: chỉ chấm trên máy. */
  khongLuu?: boolean;
  /** Đã làm xong, đang chờ gửi được lên máy chủ: mở lại thì gửi, không cho sửa câu trả lời nữa. */
  choGui?: boolean;
};

/** Khối = một đồng hồ. Đề thường: mỗi phần một khối. Xếp lớp: cả bài một khối, làm liền, câu khó quá thì bỏ qua. */
export type Khoi = { id: string; ten: string; phut: number; cau: CauCoCho[]; /** Vị trí câu đầu trong cả đề. */ tu: number };
export function chiaKhoi(de: DeThi): Khoi[] {
  if (de.kyThi === 'XEP-LOP') return [{ id: 'ca-bai', ten: de.ten, phut: de.phan.reduce((a, p) => a + p.phut, 0), cau: tatCaCau(de), tu: 0 }];
  let tu = 0;
  return de.phan.map((p) => { const cau = tatCaCau({ phan: [p] }), k = { id: p.id, ten: p.ten, phut: p.phut, cau, tu }; tu += cau.length; return k; });
}

export const phienMoi = (deId: string, cheDo: CheDo): Phien => ({ deId, cheDo, traLoi: {}, xep: {}, danhDau: [], nghe: {}, daXem: [], khoi: 0, cau: 0, daDung: {}, luc: 0 });
export const soDaLam = (p: Pick<Phien, 'traLoi'>) => Object.values(p.traLoi).filter(daTraLoi).length;
/** Chưa trả lời câu nào: mở ra xem, nghe thử, đánh dấu rồi thoát thì không để lại bản nháp. */
export const baiTrong = (p: Pick<Phien, 'traLoi' | 'xep'>) => soDaLam(p) === 0 && !Object.values(p.xep).some((x) => x.length);

/* ── đồng hồ ── */
/** Hai nhịp cách nhau lâu hơn mức này là máy đã ngủ hoặc trang bị đóng băng: coi như tạm rời, không trừ giờ. */
export const NGHI_MS = 90_000;
export const congGio = (daDung: number, cach: number) => daDung + (cach > 0 && cach <= NGHI_MS ? cach : 0);
export const conLai = (phut: number, daDung: number) => Math.max(0, phut * 60_000 - daDung);
export function hienGio(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), hai = (n: number) => String(n).padStart(2, '0');
  return `${h ? `${h}:` : ''}${hai(Math.floor((s % 3600) / 60))}:${hai(s % 60)}`;
}

/* ── nghe ── */
/** Bài nghe chung của nhóm dùng một lượt cho mọi câu trong nhóm. */
export const khoaNghe = (c: CauCoCho): string | null => (c.cau.nghe ? c.cau.id : c.nhom.nghe ? `nhom:${c.nhom.cau[0].id}` : null);
/** Đề ghi mỗi lần bấm nghe mấy lượt (JLPT và HSK 4, 5 một lượt; HSK 1 đến 3 hai lượt liền). */
export const soLuotDoc = (c: CauCoCho) => c.nhom.ngheLan ?? 2;
/** Thi: nghe trọn là hết. Bị ngắt giữa chừng (mất mạng, chuyển thẻ) thì được mở lại đúng một lần. */
export const duocNghe = (cheDo: CheDo, l?: LuotNghe) => cheDo === 'luyen' || !l || (!l.xong && l.lan < 2);

/* ── đi tiếp ── */
/** Đưa vị trí trong bản nháp về chỗ có thật (đề có thể đã sửa từ hôm lưu). */
export function chinhViTri(p: Phien, khoi: Khoi[]): Phien {
  const k = Math.min(Math.max(0, p.khoi | 0), khoi.length - 1);
  return { ...p, khoi: k, cau: Math.min(Math.max(0, p.cau | 0), khoi[k].cau.length - 1) };
}
export const chuaLam = (p: Pick<Phien, 'traLoi'>, k: Khoi) => k.cau.filter((c) => !daTraLoi(p.traLoi[c.cau.id])).length;

/** Xếp mảnh: đủ mảnh mới thành câu trả lời. */
export function xepManh(p: Phien, id: string, manh: string[], thuTu: number[]): Phien {
  const { [id]: _bo, ...con } = p.traLoi;
  return { ...p, xep: { ...p.xep, [id]: thuTu }, traLoi: thuTu.length === manh.length ? { ...con, [id]: thuTu.map((i) => manh[i]).join('') } : con };
}

/** Dựng lại thứ tự mảnh từ câu đã ghép (bản lưu kết quả chỉ giữ chữ). */
export function thuTuManh(manh: readonly string[] | undefined, tl: number | string | undefined): number[] | undefined {
  if (!manh || typeof tl !== 'string') return undefined;
  const ra: number[] = [];
  const di = (con: string): boolean => {
    if (!con) return ra.length === manh.length;
    for (let i = 0; i < manh.length; i++) {
      if (ra.includes(i) || !con.startsWith(manh[i])) continue;
      ra.push(i);
      if (di(con.slice(manh[i].length))) return true;
      ra.pop();
    }
    return false;
  };
  return di(tl) ? ra : undefined;
}

/* ── bản nháp trên máy ── */
const HAN_MS = 14 * 86_400_000;
export type KhoChu = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const khoa = (loai: 'lam' | 'kq' | 'noi', nguoi: string, id: string) => `de-thi:${loai}:${nguoi}:${id}`;
export const NGUOI_KHACH = 'khach';

function doc<T extends { luc: number }>(kho: KhoChu, k: string, bayGio: number): T | null {
  try {
    const v = JSON.parse(kho.getItem(k) || 'null') as T | null;
    if (!v || typeof v !== 'object') return null;
    if (bayGio - (v.luc ?? 0) > HAN_MS) { kho.removeItem(k); return null; }
    return v;
  } catch { return null; }
}
function ghi(kho: KhoChu, k: string, v: unknown) { try { kho.setItem(k, JSON.stringify(v)); } catch { /* đầy hoặc chế độ riêng tư */ } }
function xoa(kho: KhoChu, k: string) { try { kho.removeItem(k); } catch { /* bỏ qua */ } }

export function ghiNhap(kho: KhoChu, nguoi: string, p: Phien, bayGio = Date.now()) {
  if (baiTrong(p)) xoa(kho, khoa('lam', nguoi, p.deId)); else ghi(kho, khoa('lam', nguoi, p.deId), { ...p, luc: bayGio });
}
/** Người vừa đăng nhập mà chưa có nháp riêng thì nhận bản làm lúc còn là khách. */
export function docNhap(kho: KhoChu, nguoi: string, deId: string, bayGio = Date.now()): Phien | null {
  for (const n of nguoi === NGUOI_KHACH ? [nguoi] : [nguoi, NGUOI_KHACH]) {
    const p = doc<Phien>(kho, khoa('lam', n, deId), bayGio);
    if (p && p.deId === deId && p.traLoi && typeof p.traLoi === 'object') {
      const du = { ...phienMoi(deId, p.cheDo === 'luyen' ? 'luyen' : 'thi'), ...p };
      if (!baiTrong(du)) return du;
    }
  }
  return null;
}
export function xoaNhap(kho: KhoChu, nguoi: string, deId: string) { for (const n of new Set([nguoi, NGUOI_KHACH])) xoa(kho, khoa('lam', n, deId)); }

/** Kết quả lần nộp gần nhất, để mở lại xem câu sai. */
export type BaiDaNop = { cheDo: CheDo; traLoi: TraLoi; giay: number; luu: boolean; hang: number | null; luc: number };
export const ghiKetQua = (kho: KhoChu, nguoi: string, deId: string, b: BaiDaNop) => ghi(kho, khoa('kq', nguoi, deId), b);
export const docKetQua = (kho: KhoChu, nguoi: string, deId: string, bayGio = Date.now()) => doc<BaiDaNop>(kho, khoa('kq', nguoi, deId), bayGio);

/* ── thi nói: bản nháp chỉ giữ CHỮ máy chép được; đoạn ghi âm gửi đi chép lời rồi bỏ ── */
export type CauNoi = { buoc: number; text: string; giay: number };
export type PhienNoi = { deId: string; buoc: number; banGhi: CauNoi[]; luotId?: number; luc: number };
export const noiTrong = (p: Pick<PhienNoi, 'banGhi'>) => !p.banGhi.some((x) => x.text.trim());
export function ghiNhapNoi(kho: KhoChu, nguoi: string, p: PhienNoi, bayGio = Date.now()) {
  if (noiTrong(p)) xoa(kho, khoa('noi', nguoi, p.deId)); else ghi(kho, khoa('noi', nguoi, p.deId), { ...p, luc: bayGio });
}
export function docNhapNoi(kho: KhoChu, nguoi: string, deId: string, bayGio = Date.now()): PhienNoi | null {
  const p = doc<PhienNoi>(kho, khoa('noi', nguoi, deId), bayGio);
  return p && Array.isArray(p.banGhi) && !noiTrong(p) ? p : null;
}
export const xoaNhapNoi = (kho: KhoChu, nguoi: string, deId: string) => xoa(kho, khoa('noi', nguoi, deId));
/** Máy tính của trình duyệt; máy chủ dựng trang thì không có. */
export const khoMay = (): KhoChu => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; } };
