/**
 * L4b (16/12/2026) — PHIÊN BẢN THEO LƯỢT AI: mỗi lượt Trợ lý (AI / CuongMini / công thức) có sửa dự án ⇒ một ảnh chụp
 * NHẸ (JSON dự án trước + sau lượt, không chép media) ở `<mục>/.phien-ban/<id>.json`, mục lục `muc-luc.json` cạnh đó.
 * Phần THUẦN (không fs, không window) ⇒ test bằng vitest: tóm tắt khác biệt, chọn bản cũ để xoá theo trần, chuẩn hoá
 * mục lục đọc từ đĩa (dữ liệu không tin). Ghi/đọc đĩa: `src/main/phienBan.ts`. Giao diện: `renderer/dung/PhienBanTroLy.tsx`.
 */
import { tongDaiChuoi } from './chuoi';
import type { DuAn } from './duAn';

export const THU_MUC_PHIEN_BAN = '.phien-ban';
export const TEP_MUC_LUC = 'muc-luc.json';
/** Giữ tối đa 30 bản / dự án, tổng ≤ 40 MB; một bản > 8 MB (dự án khổng lồ) thì không lưu. */
export const TRAN_SO_PHIEN_BAN = 30;
export const TRAN_DUNG_LUONG = 40 * 1024 * 1024;
export const TRAN_MOT_BAN = 8 * 1024 * 1024;

/**
 * Nguồn của một bản. `sua-tay` = người dùng bấm "Lưu phiên bản" / ⌥⌘S (nhãn tuỳ chọn ở `cau`); `tu-luu` = điểm mốc sửa
 * tay tự lưu (≥ 5 lệnh tay rồi nghỉ 60 s, hoặc đóng / chuyển dự án / quay về khi còn sửa tay chưa lưu) — xem
 * `renderer/dung/phienBanTay.ts`. `mcp-ngoai` (PBMCP) = chuỗi lệnh ghi của Claude Code CHẠY NGOÀI app qua MCP, gom theo
 * khoảng lặng — xem `renderer/dung/phienBanNgoai.ts`. Dự án cũ chỉ có ba nguồn đầu.
 */
export type NguonPhienBan = 'ai' | 'cuongmini' | 'cong-thuc' | 'sua-tay' | 'tu-luu' | 'mcp-ngoai';
const NGUON: readonly NguonPhienBan[] = ['ai', 'cuongmini', 'cong-thuc', 'sua-tay', 'tu-luu', 'mcp-ngoai'];
/** Nguồn lạ / thiếu (dữ liệu không tin, dự án cũ) ⇒ 'ai' như trước. */
export const chuanHoaNguon = (v: unknown): NguonPhienBan => (NGUON.includes(v as NguonPhienBan) ? (v as NguonPhienBan) : 'ai');

/** Nhãn LOẠI hiện trong danh sách (chip) và trả cho AI: Lượt AI / Công thức / Sửa tay / Tự lưu. */
export function loaiPhienBan(n: NguonPhienBan): string {
  return n === 'cong-thuc' ? 'Công thức' : n === 'sua-tay' ? 'Sửa tay' : n === 'tu-luu' ? 'Tự lưu' : n === 'mcp-ngoai' ? 'Claude Code' : 'Lượt AI';
}
/** Dòng tiêu đề khi bản không có câu / nhãn. */
export function tieuDePhienBan(m: Pick<MetaPhienBan, 'cau' | 'nguon'>): string {
  if (m.cau) return m.cau;
  return m.nguon === 'cong-thuc' ? 'Công thức' : m.nguon === 'sua-tay' ? 'Lưu tay, không nhãn' : m.nguon === 'tu-luu' ? 'Sau 1 phút nghỉ sửa'
    : m.nguon === 'mcp-ngoai' ? 'Claude Code ngoài app' : 'Lượt trợ lý';
}

/**
 * Bản tự lưu mới THAY bản `thay` (không chồng thêm) khi `thay` vẫn là bản MỚI NHẤT và là bản tự lưu — tức chưa có lượt
 * AI / công thức / lưu tay nào chen vào sau nó. Trả id cần gỡ, hoặc null (thêm bản mới như thường).
 */
export function idThayTuLuu(dsMoiTruoc: readonly Pick<MetaPhienBan, 'id' | 'nguon'>[], thay: unknown): string | null {
  return idThayNoiTiep(dsMoiTruoc, thay, 'tu-luu');
}

/** Nguồn được phép THAY bản trước cùng nguồn (một chuỗi = một bản): tự lưu sửa tay + chuỗi lệnh của Claude Code ngoài. */
export const NGUON_THAY_DUOC: ReadonlySet<NguonPhienBan> = new Set(['tu-luu', 'mcp-ngoai']);

/**
 * Tổng quát của `idThayTuLuu` (PBMCP): bản mới nguồn `nguon` thay bản `thay` khi `thay` vẫn MỚI NHẤT và CÙNG nguồn —
 * chưa có bản nào khác chen vào. Nguồn không nằm trong `NGUON_THAY_DUOC` ⇒ không bao giờ thay.
 */
export function idThayNoiTiep(dsMoiTruoc: readonly Pick<MetaPhienBan, 'id' | 'nguon'>[], thay: unknown, nguon: NguonPhienBan): string | null {
  if (!NGUON_THAY_DUOC.has(nguon)) return null;
  const dau = dsMoiTruoc[0];
  return laIdPhienBan(thay) && dau && dau.id === thay && dau.nguon === nguon ? thay : null;
}

export interface DemThayDoi { them: number; xoa: number; sua: number }

export interface TomTatKhac {
  lop: DemThayDoi;
  clip: DemThayDoi;
  am: DemThayDoi;
  videoPhu: DemThayDoi;
  /** Độ dài bản dựng (giây) trước / sau. */
  daiTruoc: number;
  daiSau: number;
  /** Phần toàn bài đổi (nhãn tiếng Việt): Màu, Look, Phụ đề, Khung xuất… */
  khac: string[];
  /** Vài dòng cụ thể (tối đa 8): Thêm chữ "…", Xoá clip c3… */
  chiTiet: string[];
}

export interface MetaPhienBan {
  id: string;
  /** ms epoch lúc lượt kết thúc. */
  luc: number;
  /** Câu yêu cầu của người dùng (hoặc "Công thức: …"). */
  cau: string;
  nguon: NguonPhienBan;
  /** Số lệnh lớp lệnh lượt đã áp (đếm ở trình dựng) · số bước công cụ. */
  soLenh: number;
  soBuoc: number;
  tomTat: TomTatKhac;
  /** Byte tệp bản trên đĩa. */
  dungLuong: number;
}

export interface PhienBan extends MetaPhienBan { truoc: DuAn; sau: DuAn }

const giong = (x: unknown, y: unknown): boolean => x === y || JSON.stringify(x) === JSON.stringify(y);

/** Đếm thêm / xoá / sửa theo `id` giữa hai danh sách. */
export function demDs<T extends { id: string }>(truoc: readonly T[] | undefined, sau: readonly T[] | undefined): DemThayDoi {
  const m = new Map((truoc ?? []).map((x) => [x.id, x]));
  const r: DemThayDoi = { them: 0, xoa: 0, sua: 0 };
  for (const x of sau ?? []) {
    const c = m.get(x.id);
    if (!c) r.them++;
    else if (!giong(c, x)) r.sua++;
    m.delete(x.id);
  }
  r.xoa = m.size;
  return r;
}

/** Nhãn phần toàn bài (khoá DuAn ⇒ tiếng Việt). Khoá không có trong bảng ⇒ chính tên khoá. */
const NHAN_PHAN: Record<string, string> = {
  amThanh: 'Âm thanh chung', phuDe: 'Phụ đề', anhBia: 'Ảnh bìa', xuat: 'Khung / chất lượng xuất', mau: 'Màu toàn bài',
  hieuUngNhip: 'Hiệu ứng nhịp', look: 'Look điện ảnh', mauLop: 'Lớp chỉnh màu', tiengThay: 'Tiếng thay', multicam: 'Multicam',
  khoi: 'Khối', vai: 'Vai', danhDau: 'Mốc đánh dấu', doanCon: 'Đoạn con', mocNguon: 'Mốc nguồn',
};
const BO_QUA = new Set(['lop', 'chuoi', 'amPhu', 'videoPhu', 'capNhat', 'phienBan']);

const ngan = (s: string, n = 32) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const tenLop = (l: { loai?: string; ten?: string; noiDung?: string }): string => {
  const ten = (l.loai === 'chu' && l.noiDung ? l.noiDung : l.ten) || l.loai || 'lớp';
  const loai = l.loai === 'chu' ? 'chữ' : l.loai === 'anh' ? 'ảnh' : l.loai === 'hinh' ? 'hình' : l.loai === 'nhan' ? 'nhãn' : 'lớp';
  return `${loai} "${ngan(String(ten).replace(/\s+/g, ' ').trim())}"`;
};

/** Tóm tắt khác biệt trước ⇒ sau của một lượt (đếm theo id + phần toàn bài + vài dòng cụ thể). */
export function tomTatKhacBiet(truoc: DuAn, sau: DuAn): TomTatKhac {
  const chiTiet: string[] = [];
  const mLop = new Map((truoc.lop ?? []).map((l) => [l.id, l]));
  for (const l of sau.lop ?? []) {
    const c = mLop.get(l.id);
    if (!c) chiTiet.push(`Thêm ${tenLop(l as never)}`);
    else if (!giong(c, l)) chiTiet.push(`Sửa ${tenLop(l as never)}`);
    mLop.delete(l.id);
  }
  for (const l of mLop.values()) chiTiet.push(`Xoá ${tenLop(l as never)}`);
  const mAm = new Map((truoc.amPhu ?? []).map((a) => [a.id, a]));
  for (const a of sau.amPhu ?? []) { if (!mAm.has(a.id)) chiTiet.push(`Thêm ${a.kieu === 'sfx' ? 'hiệu ứng âm' : 'nhạc'} "${ngan(a.ten || a.tep)}"`); mAm.delete(a.id); }
  for (const a of mAm.values()) chiTiet.push(`Xoá ${a.kieu === 'sfx' ? 'hiệu ứng âm' : 'nhạc'} "${ngan(a.ten || a.tep)}"`);
  const khac = (Object.keys({ ...truoc, ...sau }) as Array<keyof DuAn>)
    .filter((k) => !BO_QUA.has(k) && !giong(truoc[k], sau[k]))
    .map((k) => NHAN_PHAN[k] ?? k);
  return {
    lop: demDs(truoc.lop, sau.lop),
    clip: demDs(truoc.chuoi, sau.chuoi),
    am: demDs(truoc.amPhu, sau.amPhu),
    videoPhu: demDs(truoc.videoPhu, sau.videoPhu),
    daiTruoc: Math.round(tongDaiChuoi(truoc.chuoi ?? []) * 100) / 100,
    daiSau: Math.round(tongDaiChuoi(sau.chuoi ?? []) * 100) / 100,
    khac,
    chiTiet: chiTiet.slice(0, 8),
  };
}

const demChu = (d: DemThayDoi, ten: string): string | null => {
  const p = [d.them && `+${d.them} thêm`, d.xoa && `${d.xoa} xoá`, d.sua && `${d.sua} sửa`].filter(Boolean);
  return p.length ? `${ten}: ${p.join(', ')}` : null;
};

/** "0:33" / "1:02:05" cho độ dài. */
export function dongHo(s: number): string {
  const t = Math.max(0, Math.round(s));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const g = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${g}` : `${m}:${g}`;
}

/** Các dòng tóm tắt cho người đọc (khung So sánh, danh sách phiên bản, công cụ MCP). */
export function dongTomTat(t: TomTatKhac): string[] {
  const r = [demChu(t.lop, 'Lớp phủ'), demChu(t.clip, 'Clip'), demChu(t.am, 'Nhạc / SFX'), demChu(t.videoPhu, 'Video phủ')].filter((x): x is string => !!x);
  if (Math.abs(t.daiTruoc - t.daiSau) >= 0.05) r.push(`Độ dài: ${dongHo(t.daiTruoc)} → ${dongHo(t.daiSau)}`);
  if (t.khac.length) r.push(`Đổi: ${t.khac.join(', ')}`);
  return r.length ? r : ['Không khác biệt đáng kể'];
}

/** Một dòng ngắn cho danh sách: "3 lệnh · Lớp phủ: +2 thêm · 0:33 → 0:28". */
export function motDong(m: Pick<MetaPhienBan, 'soLenh' | 'tomTat'>): string {
  const d = dongTomTat(m.tomTat).filter((x) => !x.startsWith('Không khác'));
  return [m.soLenh ? `${m.soLenh} lệnh` : null, ...d.slice(0, 2)].filter(Boolean).join(' · ') || 'Không khác biệt đáng kể';
}

/** Mã bản: an toàn làm tên tệp, sắp theo thời gian. */
export function idPhienBan(luc: number, ngauNhien: string): string {
  const d = new Date(luc);
  const p = (n: number, k = 2) => String(n).padStart(k, '0');
  const tg = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `pb-${tg}-${ngauNhien.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6) || '0'}`;
}

export const laIdPhienBan = (s: unknown): s is string => typeof s === 'string' && /^pb-\d{8}-\d{6}-[a-z0-9]{1,6}$/.test(s);

/**
 * Bản cần xoá để còn ≤ `tranSo` bản và tổng ≤ `tranDl` byte — xoá CŨ NHẤT trước, không bao giờ xoá bản mới nhất
 * (một bản lớn hơn cả trần vẫn giữ được bản vừa lưu).
 */
export function chonXoa(ds: readonly Pick<MetaPhienBan, 'id' | 'luc' | 'dungLuong'>[], tranSo = TRAN_SO_PHIEN_BAN, tranDl = TRAN_DUNG_LUONG): string[] {
  const xep = [...ds].sort((a, b) => a.luc - b.luc || a.id.localeCompare(b.id));
  let tong = xep.reduce((s, x) => s + Math.max(0, x.dungLuong), 0);
  const xoa: string[] = [];
  while (xep.length > 1 && (xep.length > tranSo || tong > tranDl)) {
    const x = xep.shift()!;
    tong -= Math.max(0, x.dungLuong);
    xoa.push(x.id);
  }
  return xoa;
}

const soDuong = (v: unknown, md = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : md);
const demTho = (v: unknown): DemThayDoi => {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  return { them: Math.round(soDuong(o.them)), xoa: Math.round(soDuong(o.xoa)), sua: Math.round(soDuong(o.sua)) };
};
const dsChu = (v: unknown, n: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, n).map((x) => x.slice(0, 200)) : []);

/** Mục lục đọc từ đĩa là dữ liệu không tin: bản ghi hỏng ⇒ null (bỏ qua), không làm hỏng danh sách. */
export function chuanHoaMeta(v: unknown): MetaPhienBan | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (!laIdPhienBan(o.id)) return null;
  const t = (typeof o.tomTat === 'object' && o.tomTat ? o.tomTat : {}) as Record<string, unknown>;
  return {
    id: o.id,
    luc: soDuong(o.luc),
    cau: typeof o.cau === 'string' ? o.cau.slice(0, 2000) : '',
    nguon: chuanHoaNguon(o.nguon),
    soLenh: Math.round(soDuong(o.soLenh)),
    soBuoc: Math.round(soDuong(o.soBuoc)),
    tomTat: {
      lop: demTho(t.lop), clip: demTho(t.clip), am: demTho(t.am), videoPhu: demTho(t.videoPhu),
      daiTruoc: soDuong(t.daiTruoc), daiSau: soDuong(t.daiSau), khac: dsChu(t.khac, 20), chiTiet: dsChu(t.chiTiet, 8),
    },
    dungLuong: soDuong(o.dungLuong),
  };
}

/** Mới nhất trước. */
export const xepMoiTruoc = (ds: MetaPhienBan[]): MetaPhienBan[] => [...ds].sort((a, b) => b.luc - a.luc || b.id.localeCompare(a.id));
