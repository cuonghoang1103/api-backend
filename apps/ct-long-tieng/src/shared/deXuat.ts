/**
 * BẢN ĐỀ XUẤT DỰNG (đợt G1) + PHƯƠNG ÁN HOOK 3 giây đầu (G6).
 *
 * "Một câu → video": phần sáng tạo (viết kịch bản, chọn đoạn hay) do mô hình làm; kết quả là một bản đề xuất CÓ CẤU
 * TRÚC lưu cạnh dự án (`de-xuat-dung.json`). Người dùng duyệt / sửa rồi bấm "Dựng theo đề xuất" — khi đó mới thành
 * lệnh của lớp lệnh (một bước ⌘Z). Tệp này chỉ có phần THUẦN: chuẩn hoá dữ liệu không tin, tính đoạn nằm ở đâu trên
 * timeline sau khi cắt, và dựng một phương án hook thành chuỗi lệnh.
 */
import type { Clip, DuAn } from './duAn';
import { daiDung } from './toc';
import type { KetQuaLenh, Lenh } from './lenh';
import { PRESET_XUAT, type MaPreset } from './presetXuat';

export const TEP_DE_XUAT = 'de-xuat-dung.json';
/** Sự kiện cửa sổ: bản đề xuất vừa đổi ⇒ bảng trong app đọc lại. */
export const SU_KIEN_DE_XUAT = 'ctlt-de-xuat-doi';

export type VaiCanh = 'hook' | 'y-chinh' | 'ket' | 'keu-goi';
const VAI: VaiCanh[] = ['hook', 'y-chinh', 'ket', 'keu-goi'];
export const TEN_VAI: Record<VaiCanh, string> = { hook: 'Hook', 'y-chinh': 'Ý chính', ket: 'Kết', 'keu-goi': 'Kêu gọi' };

export interface CanhKichBan { vai: VaiCanh; loi: string; chu?: string }
/** Một đoạn lấy từ nguồn: [a, b] giây NGUỒN của mục thư viện `nguon` ('' = video chính của dự án). */
export interface DoanDeXuat { nguon: string; a: number; b: number; lyDo: string; vai?: VaiCanh; chu?: string }
/** B-roll phủ lên đoạn thứ `tai` (tính từ 0), lệch `lech` giây so với đầu đoạn; tiếng tắt. */
export interface BRollDeXuat { nguon: string; a: number; b: number; tai: number; lech: number; lyDo: string }
export type CachHook = 'chen' | 'phu' | 'ghiDe' | 'chu';
/** Một cách mở 3 giây đầu: chữ lớn + (tuỳ chọn) cảnh mở lấy từ nguồn. */
export interface HookDeXuat { ma: string; cau: string; chu: string; canh?: { nguon: string; a: number; b: number }; cach?: CachHook; ghiChu?: string }

export interface DeXuatDung {
  phienBan: 1;
  taoLuc: string;
  brief: string;
  tieuDe: string;
  khung: '16:9' | '9:16' | '1:1';
  kichBan: CanhKichBan[];
  doan: DoanDeXuat[];
  bRoll: BRollDeXuat[];
  nhac: { khoId?: string; tim?: string; amLuong?: number } | null;
  /** Kiểu phụ đề động (karaoke | tung-tu | nay-tu …) hoặc null = không phụ đề. */
  phuDe: string | null;
  chuyen: { kieu: string; dai: number } | null;
  mau: { lutId?: string; thayDoi?: Record<string, number> } | null;
  catTuDem: boolean;
  catLang: boolean;
  xuat: MaPreset[];
  hook: HookDeXuat[];
  /** Đã dựng lên timeline lúc nào (ISO) — chỉ để hiện trong app. */
  daDung?: string;
}

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const chu = (v: unknown, toiDa: number): string => (typeof v === 'string' ? v.trim().slice(0, toiDa) : '');
const doiTuong = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
const mang = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** Mã nguồn hợp lệ: '' hoặc tên thư mục mục thư viện (không dấu gạch chéo, không "..") — main kiểm lại khi đọc tệp. */
const laNguon = (v: unknown): v is string => typeof v === 'string' && v.length <= 200 && !/[\\/]/.test(v) && v !== '..' && v !== '.';

function khuc(v: unknown): { nguon: string; a: number; b: number } | null {
  const o = doiTuong(v);
  if (!laNguon(o.nguon ?? '') || !so(o.a) || !so(o.b)) return null;
  const a = Math.max(0, Math.min(o.a, o.b));
  const b = Math.max(o.a, o.b);
  return b - a >= 0.1 ? { nguon: (o.nguon as string | undefined) ?? '', a: +a.toFixed(3), b: +b.toFixed(3) } : null;
}

export function chuanHoaHook(v: unknown, i: number): HookDeXuat | null {
  const o = doiTuong(v);
  const chuLon = chu(o.chu, 80);
  const canh = khuc(o.canh);
  if (!chuLon && !canh) return null;
  const ma = /^[A-Za-z0-9]{1,3}$/.test(String(o.ma ?? '')) ? String(o.ma).toUpperCase() : String.fromCharCode(65 + (i % 26));
  const cach = o.cach === 'chen' || o.cach === 'phu' || o.cach === 'ghiDe' || o.cach === 'chu' ? o.cach : undefined;
  return { ma, cau: chu(o.cau, 300), chu: chuLon, ...(canh ? { canh } : {}), ...(cach ? { cach } : {}), ...(chu(o.ghiChu, 300) ? { ghiChu: chu(o.ghiChu, 300) } : {}) };
}

/** Các phương án hook, mã không trùng (A, B, C…), tối đa 5. */
export function chuanHoaDsHook(v: unknown): HookDeXuat[] {
  const ra: HookDeXuat[] = [];
  for (const [i, x] of mang(v).slice(0, 8).entries()) {
    const h = chuanHoaHook(x, i);
    if (!h || ra.length >= 5) continue;
    while (ra.some((y) => y.ma === h.ma)) h.ma = String.fromCharCode(65 + ra.length);
    ra.push(h);
  }
  return ra;
}

/** Dữ liệu KHÔNG tin (mô hình / tệp trên đĩa) ⇒ bản đề xuất sạch; null nếu không có đoạn lẫn phương án hook nào dùng được. */
export function chuanHoaDeXuat(v: unknown, bayGio = new Date()): DeXuatDung | null {
  const o = doiTuong(v);
  const doan: DoanDeXuat[] = [];
  for (const x of mang(o.doan).slice(0, 60)) {
    const k = khuc(x);
    if (!k) continue;
    const d = doiTuong(x);
    doan.push({ ...k, lyDo: chu(d.lyDo, 300), ...(VAI.includes(d.vai as VaiCanh) ? { vai: d.vai as VaiCanh } : {}), ...(chu(d.chu, 80) ? { chu: chu(d.chu, 80) } : {}) });
  }
  const hook = chuanHoaDsHook(o.hook);
  if (!doan.length && !hook.length) return null;
  const kichBan: CanhKichBan[] = [];
  for (const x of mang(o.kichBan).slice(0, 30)) {
    const d = doiTuong(x);
    const loi = chu(d.loi, 600);
    if (!loi) continue;
    kichBan.push({ vai: VAI.includes(d.vai as VaiCanh) ? d.vai as VaiCanh : 'y-chinh', loi, ...(chu(d.chu, 80) ? { chu: chu(d.chu, 80) } : {}) });
  }
  const bRoll: BRollDeXuat[] = [];
  for (const x of mang(o.bRoll).slice(0, 30)) {
    const k = khuc(x);
    const d = doiTuong(x);
    if (!k || !so(d.tai) || !Number.isInteger(d.tai) || d.tai < 0 || d.tai >= doan.length) continue;
    bRoll.push({ ...k, tai: d.tai, lech: so(d.lech) ? Math.max(0, d.lech) : 0, lyDo: chu(d.lyDo, 300) });
  }
  const n = doiTuong(o.nhac);
  const nhac = o.nhac && (chu(n.khoId, 200) || chu(n.tim, 80))
    ? { ...(chu(n.khoId, 200) ? { khoId: chu(n.khoId, 200) } : {}), ...(chu(n.tim, 80) ? { tim: chu(n.tim, 80) } : {}), ...(so(n.amLuong) ? { amLuong: Math.max(0, Math.min(2, n.amLuong)) } : {}) }
    : null;
  const c = doiTuong(o.chuyen);
  const chuyen = o.chuyen && chu(c.kieu, 80) ? { kieu: chu(c.kieu, 80), dai: so(c.dai) ? Math.max(0.1, Math.min(2, c.dai)) : 0.4 } : null;
  const m = doiTuong(o.mau);
  const thayDoi: Record<string, number> = {};
  for (const [k, x] of Object.entries(doiTuong(m.thayDoi))) if (so(x) && /^(sang|tuongPhan|baoHoa|nhietDo|hat|toiVien|lutManh)$/.test(k)) thayDoi[k] = Math.max(-1, Math.min(1, x));
  const mau = o.mau && (chu(m.lutId, 200) || Object.keys(thayDoi).length)
    ? { ...(chu(m.lutId, 200) ? { lutId: chu(m.lutId, 200) } : {}), ...(Object.keys(thayDoi).length ? { thayDoi } : {}) }
    : null;
  const xuat = [...new Set(mang(o.xuat).filter((x): x is MaPreset => typeof x === 'string' && x in PRESET_XUAT))].slice(0, 5);
  const phuDe = o.phuDe === null || o.phuDe === false || o.phuDe === 'khong' ? null : chu(o.phuDe, 30) || 'nay-tu';
  return {
    phienBan: 1,
    taoLuc: typeof o.taoLuc === 'string' && !Number.isNaN(Date.parse(o.taoLuc)) ? o.taoLuc : bayGio.toISOString(),
    brief: chu(o.brief, 1000),
    tieuDe: chu(o.tieuDe, 120) || (doan.length ? 'Bản đề xuất' : 'Hook 3 giây đầu'),
    khung: o.khung === '16:9' || o.khung === '1:1' ? o.khung : '9:16',
    kichBan, doan, bRoll, nhac, phuDe, chuyen, mau,
    catTuDem: o.catTuDem !== false,
    catLang: o.catLang === true,
    xuat,
    hook,
    ...(typeof o.daDung === 'string' && !Number.isNaN(Date.parse(o.daDung)) ? { daDung: o.daDung } : {}),
  };
}

/** Tổng độ dài các đoạn (giây nguồn, trước khi cắt từ đệm / lặng). */
export const daiDeXuat = (d: Pick<DeXuatDung, 'doan'>): number => d.doan.reduce((s, x) => s + (x.b - x.a), 0);

/**
 * Sau khi chèn các đoạn lần lượt vào chuỗi (và có thể đã cắt từ đệm / khoảng lặng làm mỗi đoạn vỡ thành nhiều clip),
 * tìm mỗi đoạn nằm ở [batDau, ketThuc] nào trên timeline + clip đầu của nó. `tu` = chỉ số clip bắt đầu dò.
 * Đi tuần tự: clip thuộc đoạn i khi cùng nguồn và nằm trong [a, b] của đoạn; đoạn bị cắt hết ⇒ null.
 */
export function khoangCuaDoan(chuoi: Clip[], doan: Array<{ nguon: string; a: number; b: number }>, tu = 0): Array<{ batDau: number; ketThuc: number; clip: string } | null> {
  const E = 0.02;
  const ra: Array<{ batDau: number; ketThuc: number; clip: string } | null> = [];
  let T = 0;
  for (let i = 0; i < tu && i < chuoi.length; i += 1) T += daiDung(chuoi[i]);
  let j = tu;
  for (const d of doan) {
    const thuoc = (c: Clip) => c.nguon === d.nguon && c.a >= d.a - E && c.b <= d.b + E;
    if (j >= chuoi.length || !thuoc(chuoi[j])) { ra.push(null); continue; }
    const x = { batDau: T, ketThuc: T, clip: chuoi[j].id };
    // Các mảnh của CÙNG một đoạn nối tiếp nhau theo chiều tăng của giây nguồn (mảnh lùi lại = đã sang đoạn kế).
    let truoc = -Infinity;
    while (j < chuoi.length && thuoc(chuoi[j]) && chuoi[j].a >= truoc - E) { truoc = chuoi[j].b; T += daiDung(chuoi[j]); j += 1; }
    x.ketThuc = T;
    ra.push(x);
  }
  return ra;
}

export const TEN_LOP_HOOK = 'Hook ';

/**
 * Ngắt dòng chữ trên màn hình để không tràn khung (lớp chữ không tự xuống dòng): mỗi dòng tối đa `toiDa` ký tự,
 * ngắt ở khoảng trắng, tối đa 3 dòng. Chữ đã có xuống dòng thì giữ nguyên.
 */
export function xuongDong(chuVao: string, toiDa: number): string {
  if (chuVao.includes('\n')) return chuVao;
  const dong: string[] = [];
  for (const tu of chuVao.trim().split(/\s+/)) {
    const cuoi = dong[dong.length - 1];
    if (cuoi !== undefined && ([...cuoi].length + 1 + [...tu].length <= toiDa || dong.length >= 3)) dong[dong.length - 1] = `${cuoi} ${tu}`;
    else dong.push(tu);
  }
  return dong.join('\n');
}
/** Số ký tự mỗi dòng vừa bề ngang 1080 (chữ đậm in hoa ≈ 0,66 × cỡ mỗi ký tự, chừa lề 8%). */
export const kyTuMoiDong = (co: number): number => Math.max(6, Math.floor((1080 * 0.84) / (co * 0.66)));

/** Kiểu chữ lớn của hook (cỡ tính khi cạnh ngắn khung = 1080). */
export function kieuChuHook(khung: string): Record<string, unknown> {
  const doc = khung === '9:16';
  return {
    co: doc ? 118 : 104, dam: true, mau: '#ffffff', canh: 'giua', x: 0.5, y: doc ? 0.3 : 0.26,
    vien: { bat: true, mau: '#000000', day: 8 }, bong: true,
    hoatHinh: { vao: 'nay', ra: 'mo', daiVao: 0.35, daiRa: 0.25 },
  };
}

/**
 * Dựng MỘT phương án hook lên dự án qua `chay` (lệnh thật của trình dựng, hoặc `apDung` thuần khi dựng biến thể để
 * xuất): gỡ hook cũ (lớp/video phủ tên "Hook …"), đặt cảnh mở rồi chữ lớn trong `dai` giây đầu.
 *  - cach chen  (mặc định khi có cảnh): chèn cảnh mở VÀO ĐẦU, cả bài dồn ra sau — câu đắt giá được nói trước;
 *  - cach phu   : cảnh mở phủ hình lên `dai` giây đầu, tiếng bài giữ nguyên;
 *  - cach ghiDe : thay đúng `dai` giây đầu của rãnh chính (không dời gì);
 *  - cach chu   : chỉ chữ lớn.
 * `duAn` đọc trạng thái mới nhất (lệnh trước đã áp). Trả các lỗi gặp phải.
 */
export function dungHook(
  h: HookDeXuat, dai: number, duAn: () => DuAn,
  chay: (l: Lenh) => KetQuaLenh,
): string[] {
  const loi: string[] = [];
  const lam = (l: Lenh): KetQuaLenh => { const r = chay(l); if (r.loi) loi.push(`${l.loai}: ${r.loi}`); return r; };
  const D = Math.max(1, Math.min(8, so(dai) ? dai : 3));
  for (const l of duAn().lop.filter((x) => x.ten.startsWith(TEN_LOP_HOOK))) lam({ loai: 'xoaLop', id: l.id });
  for (const v of duAn().videoPhu.filter((x) => (x.ten ?? '').startsWith(TEN_LOP_HOOK))) lam({ loai: 'xoaVideoPhu', id: v.id });
  const cach: CachHook = h.canh ? (h.cach && h.cach !== 'chu' ? h.cach : 'chen') : 'chu';
  let daiMo = D;
  if (h.canh && cach !== 'chu') {
    const b = Math.min(h.canh.b, h.canh.a + D);
    daiMo = b - h.canh.a;
    if (cach === 'phu') lam({ loai: 'themVideoPhu', nguon: h.canh.nguon, a: h.canh.a, b, batDau: 0, vua: 'phu', amLuong: 0, ten: `${TEN_LOP_HOOK}${h.ma}` });
    else {
      const r = lam({ loai: 'chenDoan', nguon: h.canh.nguon, a: h.canh.a, b, t: 0, cheDo: cach === 'ghiDe' ? 'ghiDe' : 'chen' });
      // Chỗ nối sau cảnh mở cắt thẳng (không kế thừa chuyển cảnh của clip cũ ở đầu bài).
      const sau = r.loi ? undefined : duAn().chuoi[1];
      if (cach === 'chen' && sau?.chuyen) lam({ loai: 'suaClip', id: sau.id, chuyen: null });
    }
  }
  if (h.chu) {
    const kieu = kieuChuHook(duAn().xuat.khung);
    // Chữ sẵn có ở đầu bài nằm cùng vùng với chữ hook (tiêu đề đoạn mở…) ⇒ lùi ra sau phần hook cho khỏi đè nhau.
    for (const l of duAn().lop) {
      if (l.loai !== 'chu' || l.an || l.batDau >= daiMo - 0.05 || Math.abs(l.y - (kieu.y as number)) > 0.2 || l.ten.startsWith('Phụ đề động')) continue;
      if (l.ketThuc - daiMo < 0.6) lam({ loai: 'xoaLop', id: l.id });
      else lam({ loai: 'suaLop', id: l.id, thayDoi: { batDau: daiMo } });
    }
    const r = lam({ loai: 'themChu', noiDung: xuongDong(h.chu, kyTuMoiDong(kieu.co as number)), batDau: 0, ketThuc: Math.max(1, daiMo), kieu });
    if (r.idMoi) lam({ loai: 'suaLop', id: r.idMoi, thayDoi: { ten: `${TEN_LOP_HOOK}${h.ma}` } });
  }
  return loi;
}

/** Nhãn tên tệp của bản xuất một phương án: `… [Hook A].mp4` (kèm nhãn preset nếu có). */
export const nhanHook = (ma: string, preset?: MaPreset | null): string => (preset ? `Hook ${ma} ${PRESET_XUAT[preset].nhan}` : `Hook ${ma}`).slice(0, 32);
