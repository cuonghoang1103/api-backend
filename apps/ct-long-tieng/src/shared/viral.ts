/**
 * K6 — "LÀM CHO VIRAL" một chạm: phần THUẦN (không DOM, không Electron) dùng chung cho công cụ `lam_viral`
 * (renderer/dung/congCu/viral.ts), bảng duyệt (BangViral.tsx), main (viral.json) và test.
 *
 *  - Cấu hình 3 nền tảng (TikTok / Reels / Shorts): preset xuất, kiểu caption, độ dài, nhịp cắt mục tiêu, mật độ B-roll.
 *  - Chấm câu làm HOOK (câu hỏi, con số, từ gây tò mò) và chọn 3 câu mạnh nhất khác nhau ⇒ mỗi bản một cách mở.
 *  - ĐIỂM GIỮ CHÂN ƯỚC LƯỢNG (heuristic): công thức cố định, ghi rõ từng thành phần — KHÔNG phải mô hình dự đoán.
 *  - Rút gọn theo độ dài nền tảng (bỏ câu yếu nhất), từ khoá ⇒ thẻ B-roll của kho, tiêu đề / hashtag dự phòng.
 */
import type { CauTg, DuAn, KieuPhuDe } from './duAn';
import type { Lenh } from './lenh';
import { TIEN_TO_BRAND } from './brand';
import type { MaPreset } from './presetXuat';
import type { NenTang } from './dangBai';

export type NenTangViral = 'tiktok' | 'reels' | 'shorts';
export const DS_NEN_TANG_VIRAL: NenTangViral[] = ['tiktok', 'reels', 'shorts'];
export type MucDoViral = 'nhe' | 'vua' | 'manh';
export const TEP_VIRAL = 'viral.json';
export const SU_KIEN_VIRAL = 'ctlt-viral-doi';

export interface CauHinhNenTang {
  ma: NenTangViral;
  ten: string;
  preset: MaPreset;
  /** Nhãn tên tệp bản xuất + hậu tố tên dự án con. */
  nhan: string;
  /** Caption: công cụ + kiểu (kieu_caption hormozi / mrbeast, phu_de_dong karaoke…). */
  caption: { cong: 'kieu_caption' | 'phu_de_dong'; kieu: string; ten: string };
  /** Độ dài: khoảng lý tưởng [tu, den] và trần rút gọn (giây). */
  doDai: { tu: number; den: number; tran: number };
  /** Số lần cắt / phút được coi là "nhịp nhanh" của nền tảng (điểm đầy ở mức này). */
  catMoiPhut: number;
  /** Cách nhau tối thiểu giữa hai B-roll (giây). */
  bRollCach: number;
  /** Nền tảng trong hàng đợi đăng bài (đợt N). */
  dangLen: NenTang[];
}

export const NEN_TANG_VIRAL: Record<NenTangViral, CauHinhNenTang> = {
  tiktok: {
    ma: 'tiktok', ten: 'TikTok', preset: 'tiktok', nhan: 'Viral TikTok',
    caption: { cong: 'kieu_caption', kieu: 'hormozi', ten: 'Hormozi (in hoa, từ khoá tô màu)' },
    doDai: { tu: 15, den: 45, tran: 60 }, catMoiPhut: 20, bRollCach: 6, dangLen: ['tiktok'],
  },
  reels: {
    ma: 'reels', ten: 'Reels', preset: 'reels', nhan: 'Viral Reels',
    caption: { cong: 'kieu_caption', kieu: 'mrbeast', ten: 'MrBeast (nảy từng từ)' },
    doDai: { tu: 12, den: 30, tran: 90 }, catMoiPhut: 16, bRollCach: 7, dangLen: ['instagram', 'facebook'],
  },
  shorts: {
    ma: 'shorts', ten: 'Shorts', preset: 'shorts', nhan: 'Viral Shorts',
    caption: { cong: 'phu_de_dong', kieu: 'karaoke', ten: 'Karaoke (từ đang nói đổi màu)' },
    doDai: { tu: 20, den: 50, tran: 60 }, catMoiPhut: 14, bRollCach: 8, dangLen: ['youtube'],
  },
};

/** Mức cắt theo `mucDo`: khoảng lặng tối thiểu bị cắt (giây), có cắt từ đệm không, punch zoom ở chỗ nhảy cắt. */
export const MUC_DO_VIRAL: Record<MucDoViral, { ten: string; langToiThieu: number; tuDem: boolean; punchMoi: number; sfx: 1 | 2 | 3 }> = {
  nhe: { ten: 'Nhẹ', langToiThieu: 0.9, tuDem: false, punchMoi: 0, sfx: 1 },
  vua: { ten: 'Vừa', langToiThieu: 0.6, tuDem: true, punchMoi: 2, sfx: 2 },
  manh: { ten: 'Mạnh', langToiThieu: 0.4, tuDem: true, punchMoi: 1, sfx: 3 },
};

// ── Chữ ────────────────────────────────────────────────────────────────────────

export const boDau = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const tachTu = (s: string): string[] => s.split(/\s+/).map((x) => x.trim()).filter(Boolean);

const TU_HOI = /\?|\b(tai sao|vi sao|sao lai|lam sao|the nao|bao nhieu|bao gio|co phai|cai gi|la gi|gi|why|how|what|which|who|did you know|have you ever)\b/;
const TU_SO = /\d|\b(hai|bon|muoi|tram|nghin|ngan|trieu|ty|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|first|third)\b/;
const TU_MANH = /\b(bi mat|sai lam|dung bao gio|dung\b|khong ai|nhat|that ra|su that|meo|loi\b|cach\b|nhanh|ngay lap tuc|quan trong|never|secret|mistake|stop|don't|dont|best|worst|truth|hack|actually|nobody|must|easy|fast)\b/;
const TU_BAN = /\b(ban|cac ban|minh|you|your)\b/;
const TU_DEM = /^(o+|a+|u+m+|o+m+|uh+|um+|erm|ah+|thi|la|kieu|nhu kieu|well|so|like)$/;

export interface DiemCau { diem: number; cauHoi: boolean; coSo: boolean; manh: boolean; ly: string[] }

/** Chấm một câu làm câu mở (càng cao càng hợp làm hook 3 giây đầu). */
export function chamCauHook(chu: string): DiemCau {
  const s = boDau(chu);
  const n = tachTu(chu).length;
  const cauHoi = TU_HOI.test(s);
  const coSo = TU_SO.test(s);
  const manh = TU_MANH.test(s);
  const ly: string[] = [];
  let d = 0;
  if (cauHoi) { d += 3; ly.push('câu hỏi'); }
  if (coSo) { d += 2.5; ly.push('có con số'); }
  if (manh) { d += 2; ly.push('từ gây tò mò'); }
  if (TU_BAN.test(s)) { d += 1; ly.push('nói thẳng với người xem'); }
  if (n >= 4 && n <= 14) d += 1; else if (n > 22) { d -= 1; ly.push('câu dài'); } else if (n < 3) d -= 2;
  // Câu bắt đầu bằng chữ thường = mẩu giữa câu (Whisper tách câu dài) — mở bằng nó nghe hụt đầu.
  const c0 = chu.trim().charAt(0);
  if (c0 && c0 !== c0.toUpperCase()) { d -= 1.5; ly.push('mẩu giữa câu'); }
  return { diem: Math.round(d * 10) / 10, cauHoi, coSo, manh, ly };
}

/** Chữ lớn của hook: ≤ 6 từ, bỏ từ đệm, IN HOA. */
export function chuHook(chu: string, toiDa = 6): string {
  const tu = tachTu(chu.replace(/[“”"]/g, '')).filter((w) => !TU_DEM.test(boDau(w).replace(/[^a-z']/g, '')));
  const cat = tu.slice(0, toiDa).join(' ').replace(/[,.;:…]+$/, '');
  return (tu.length > toiDa ? `${cat}…` : cat).toUpperCase();
}

export interface HookViral { a: number; b: number; chu: string; cau: string; diem: number; ly: string[]; nguon: 'heuristic' | 'ai' }

/**
 * Chọn tối đa `k` câu mở khác nhau từ lời (giây nguồn của video chính): xếp theo điểm, không chồng lấn; mỗi khúc mở
 * dài 1,2–`dai` giây tính từ đầu câu. `trong` = các khúc nguồn đang dùng trong bản dựng (câu ngoài bản dựng bị bỏ).
 */
export function chonHook(cau: CauTg[], k: number, trong: Array<[number, number]> = [], dai = 3.2): HookViral[] {
  const dung = cau.filter((c) => c.chu.trim() && c.ketThuc - c.batDau >= 0.6 && (!trong.length || trong.some(([a, b]) => Math.min(b, c.ketThuc) - Math.max(a, c.batDau) > 0.4)));
  const xep = dung.map((c, i) => ({ c, i, d: chamCauHook(c.chu) })).sort((p, q) => q.d.diem - p.d.diem || p.i - q.i);
  const ra: HookViral[] = [];
  for (const x of xep) {
    if (ra.length >= k) break;
    if (ra.some((h) => Math.min(h.b, x.c.ketThuc) > Math.max(h.a, x.c.batDau))) continue;
    const a = Math.round(x.c.batDau * 100) / 100;
    const b = Math.round(Math.min(x.c.ketThuc, a + dai) * 100) / 100;
    if (b - a < 1.2) continue;
    ra.push({ a, b, chu: chuHook(x.c.chu), cau: x.c.chu.trim(), diem: x.d.diem, ly: x.d.ly, nguon: 'heuristic' });
  }
  return ra;
}

// ── B-roll theo từ khoá ────────────────────────────────────────────────────────

/** Từ trong lời (đã bỏ dấu) ⇒ câu tìm thẻ của kho video-stock (thẻ tiếng Việt). Không khớp ⇒ null. */
const TU_B_ROLL: Array<[RegExp, string]> = [
  [/\b(docker|container|kubernetes|k8s|code|lap trinh|phan mem|may chu|server|deploy|app|ung dung|may tinh|computer|programming|developer|typing|go phim|terminal|linux|git|database|api|backend|frontend|java|python|javascript)\b/, 'lập trình gõ phím'],
  [/\b(thanh pho|city|dem\b|night|toa nha|building)\b/, 'thành phố đêm'],
  [/\b(troi|may\b|sky|cloud|thoi gian|time|ngay mai|tomorrow|tuong lai|future)\b/, 'mây bầu trời timelapse'],
  [/\b(bien|song\b|ocean|sea|wave|beach|nghi ngoi|relax)\b/, 'biển sóng'],
  [/\b(ha noi|viet nam|vietnam|duong pho|street|giao thong|traffic)\b/, 'Hà Nội đường phố'],
  [/\b(khong gian|vu tru|space|earth|trai dat|nasa|ve tinh|satellite|rocket|ten lua)\b/, 'không gian trái đất'],
];
export function tuKhoaBRoll(chu: string): string | null {
  const s = boDau(chu);
  for (const [re, q] of TU_B_ROLL) if (re.test(s)) return q;
  return null;
}

// ── Đo bản dựng + điểm giữ chân ─────────────────────────────────────────────────

/** Độ phủ (giây) của hợp các khoảng trong [0, tong]. */
export function doPhu(ds: Array<[number, number]>, tong: number): number {
  const x = ds.map(([a, b]) => [Math.max(0, a), Math.min(tong, b)] as [number, number]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0]);
  let s = 0;
  let cuoi = -Infinity;
  for (const [a, b] of x) { if (b <= cuoi) continue; s += b - Math.max(a, cuoi); cuoi = b; }
  return s;
}

export interface SoLieuBan {
  tong: number;
  /** Số chỗ cắt hình (chỗ nối rãnh chính + chỗ bắt đầu / kết thúc B-roll). */
  soCat: number;
  /** Giây im lặng còn lại: khoảng hở giữa hai từ > 0,4 s, cộng đầu / cuối bài. */
  giayLang: number;
  /** Tỉ lệ thời lượng có chữ trên màn hình (lớp chữ, caption, phụ đề đốt). */
  tiLeChu: number;
  /** Tỉ lệ thời lượng có B-roll / video phủ. */
  tiLeBRoll: number;
  /** Lời trong 3 giây đầu (câu hook) — có câu hỏi / con số / từ gây tò mò không; có chữ lớn trong giây đầu không. */
  hook: { chu: string; cauHoi: boolean; coSo: boolean; manh: boolean; chuGiay1: boolean };
}

/** Đo các số liệu điểm trên một bản dựng. `tu` = mốc từng từ đã đổi ra giây dựng, `cau` = câu trên timeline. */
export function doBanDung(d: DuAn, tu: Array<{ a: number; b: number; w: string }>, cau: CauTg[], tong: number): SoLieuBan {
  const vp = (d.videoPhu ?? []).filter((v) => !v.an && v.batDau < tong);
  const soCat = Math.max(0, d.chuoi.filter((c) => !c.tat).length - 1) + vp.length * 2;
  // Không có mốc từng từ (mục lồng tiếng chỉ có .srt) ⇒ đo hở giữa các CÂU (thô hơn, vẫn hơn coi như không lặng).
  const xep = (tu.length ? [...tu] : cau.map((c) => ({ a: c.batDau, b: c.ketThuc, w: c.chu }))).filter((w) => w.b > 0 && w.a < tong).sort((p, q) => p.a - q.a);
  let giayLang = 0;
  if (xep.length) {
    giayLang += Math.max(0, xep[0].a - 0.4);
    for (let i = 1; i < xep.length; i += 1) { const h = xep[i].a - xep[i - 1].b; if (h > 0.4) giayLang += h; }
    giayLang += Math.max(0, tong - xep[xep.length - 1].b - 0.6);
  }
  // Chữ NỘI DUNG: caption, hook, chữ người dùng + phụ đề đốt. Lớp brand (watermark "Brand · cuongthai.com", intro/outro,
  // lower third — nhận theo tiền tố TIEN_TO_BRAND mà brand.ts dùng làm danh tính lớp) không phải chữ người xem đọc lời.
  const chu = d.lop.filter((l) => l.loai === 'chu' && !l.an && l.batDau < tong && !l.ten.startsWith(TIEN_TO_BRAND)).map((l) => [l.batDau, l.ketThuc] as [number, number]);
  if (d.phuDe.bat) for (const c of cau) chu.push([c.batDau, c.ketThuc]);
  const loi3 = cau.filter((c) => c.batDau < 3).map((c) => c.chu).join(' ');
  const hookLop = d.lop.filter((l) => l.loai === 'chu' && !l.an && l.batDau < 1 && l.ketThuc > 0.5 && l.ten.startsWith('Hook ')).map((l) => (l.loai === 'chu' ? l.noiDung : '')).join(' ');
  const c3 = chamCauHook(`${loi3} ${hookLop}`);
  return {
    tong, soCat, giayLang: Math.round(giayLang * 100) / 100,
    tiLeChu: tong > 0 ? doPhu(chu, tong) / tong : 0,
    tiLeBRoll: tong > 0 ? doPhu(vp.map((v) => [v.batDau, v.batDau + (v.b - v.a)]), tong) / tong : 0,
    hook: { chu: loi3.trim().slice(0, 160), cauHoi: c3.cauHoi, coSo: c3.coSo, manh: c3.manh, chuGiay1: !!hookLop.trim() },
  };
}

export interface ThanhPhanDiem { ma: string; ten: string; diem: number; toiDa: number; giaTri: string; ly: string }
export interface DiemGiuChan { tong: number; nhan: string; thanhPhan: ThanhPhanDiem[]; congThuc: string }

export const NHAN_DIEM = 'Điểm ước lượng (heuristic) — không phải dự đoán chính xác';
/** Công thức — hiện nguyên văn trong app + kết quả công cụ để người dùng biết điểm đến từ đâu. */
export const CONG_THUC_DIEM = [
  'Hook (25): câu hỏi trong 3 s đầu +10, con số +8, từ gây tò mò +4, chữ lớn trong giây đầu +3 (tối đa 25).',
  'Nhịp cắt (20): 20 × min(1, số cắt/phút ÷ mức của nền tảng — TikTok 20, Reels 16, Shorts 14).',
  'Khoảng lặng còn lại (15): 15 × (1 − min(1, giây lặng ÷ (10% độ dài))) — hở giữa hai từ > 0,4 s.',
  'Chữ trên màn hình (15): 15 × min(1, tỉ lệ thời lượng có chữ ÷ 80%).',
  'B-roll (10): 10 × min(1, tỉ lệ có B-roll ÷ 15%); trên 50% trừ dần (che mặt người nói quá nhiều).',
  'Độ dài (15): 15 trong khoảng lý tưởng của nền tảng; ngoài khoảng giảm tuyến tính, 0 khi quá trần hoặc dưới nửa mức tối thiểu.',
].join(' ');

const r1 = (x: number) => Math.round(x * 10) / 10;
const pt = (x: number) => `${Math.round(x * 100)}%`;

/** Điểm giữ chân ƯỚC LƯỢNG (0–100) — tổng 6 thành phần theo `CONG_THUC_DIEM`. */
export function diemGiuChan(s: SoLieuBan, nt: NenTangViral): DiemGiuChan {
  const cfg = NEN_TANG_VIRAL[nt];
  const tp: ThanhPhanDiem[] = [];
  const hd = Math.min(25, (s.hook.cauHoi ? 10 : 0) + (s.hook.coSo ? 8 : 0) + (s.hook.manh ? 4 : 0) + (s.hook.chuGiay1 ? 3 : 0));
  tp.push({ ma: 'hook', ten: 'Hook 3 giây đầu', diem: hd, toiDa: 25, giaTri: [s.hook.cauHoi && 'câu hỏi', s.hook.coSo && 'con số', s.hook.manh && 'từ gây tò mò', s.hook.chuGiay1 && 'chữ lớn giây đầu'].filter(Boolean).join(', ') || 'không có dấu hiệu',
    ly: s.hook.chu ? `3 s đầu: “${s.hook.chu.slice(0, 80)}”` : 'Không có lời trong 3 s đầu.' });
  const cpm = s.tong > 0 ? (s.soCat / s.tong) * 60 : 0;
  tp.push({ ma: 'nhip', ten: 'Nhịp cắt', diem: r1(20 * Math.min(1, cpm / cfg.catMoiPhut)), toiDa: 20, giaTri: `${r1(cpm)} cắt/phút`, ly: `${s.soCat} chỗ cắt trong ${r1(s.tong)} s; mức đầy điểm của ${cfg.ten}: ${cfg.catMoiPhut}/phút.` });
  const tranLang = Math.max(0.5, s.tong * 0.1);
  tp.push({ ma: 'lang', ten: 'Khoảng lặng còn lại', diem: r1(15 * (1 - Math.min(1, s.giayLang / tranLang))), toiDa: 15, giaTri: `${r1(s.giayLang)} s`, ly: `Hở giữa hai từ > 0,4 s cộng lại; 0 điểm khi ≥ ${r1(tranLang)} s (10% độ dài).` });
  tp.push({ ma: 'chu', ten: 'Chữ trên màn hình', diem: r1(15 * Math.min(1, s.tiLeChu / 0.8)), toiDa: 15, giaTri: pt(s.tiLeChu), ly: 'Phần lớn người xem lướt không bật tiếng — đầy điểm khi ≥ 80% thời lượng có chữ.' });
  const br = s.tiLeBRoll <= 0.5 ? 10 * Math.min(1, s.tiLeBRoll / 0.15) : Math.max(0, 10 - (s.tiLeBRoll - 0.5) * 40);
  tp.push({ ma: 'broll', ten: 'B-roll', diem: r1(br), toiDa: 10, giaTri: pt(s.tiLeBRoll), ly: 'Đầy điểm ở 15–50% thời lượng; trên 50% trừ dần vì che mặt người nói.' });
  const { tu, den, tran } = cfg.doDai;
  const dd = s.tong >= tu && s.tong <= den ? 15
    : s.tong > den ? Math.max(0, 15 * (1 - (s.tong - den) / Math.max(1, tran - den)))
      : Math.max(0, 15 * ((s.tong - tu / 2) / (tu / 2)));
  tp.push({ ma: 'dai', ten: 'Độ dài', diem: r1(dd), toiDa: 15, giaTri: `${r1(s.tong)} s`, ly: `Lý tưởng cho ${cfg.ten}: ${tu}–${den} s (trần ${tran} s).` });
  return { tong: Math.round(tp.reduce((x, y) => x + y.diem, 0)), nhan: NHAN_DIEM, thanhPhan: tp, congThuc: CONG_THUC_DIEM };
}

/**
 * Rút gọn về `tran` giây: bỏ các câu điểm thấp nhất (không đụng câu đầu / câu `giu`), trả các khoảng giây dựng cần
 * cắt (đã xếp GIẢM dần để cắt từ cuối lên khỏi lệch mốc). Không cần rút ⇒ [].
 */
export function chonCauBo(cau: CauTg[], tong: number, tran: number, giu: (c: CauTg) => boolean = () => false): Array<[number, number]> {
  if (tong <= tran) return [];
  const xep = cau.map((c, i) => ({ c, i, d: chamCauHook(c.chu).diem })).filter((x) => x.i > 0 && !giu(x.c)).sort((p, q) => p.d - q.d || q.i - p.i);
  const bo: Array<[number, number]> = [];
  let con = tong;
  for (const x of xep) {
    if (con <= tran) break;
    bo.push([x.c.batDau, x.c.ketThuc]);
    con -= x.c.ketThuc - x.c.batDau;
  }
  return bo.sort((p, q) => q[0] - p[0]);
}

// ── Chữ đăng bài dự phòng (không có AI) ────────────────────────────────────────

const DUNG = new Set(['nhung', 'cung', 'duoc', 'khong', 'this', 'that', 'with', 'from', 'have', 'your', 'what', 'about', 'there', 'they', 'will', 'just', 'like', 'when', 'which', 'would', 'could', 'should', 'their', 'these', 'those', 'then', 'than', 'into', 'some', 'very', 'really', 'because', 'here', 'where', 'been', 'were', 'does', 'make', 'want', 'need', 'know', 'think', 'going', 'today', 'thing', 'things', 'people', 'other', 'also', 'only', 'more', 'most', 'much', 'many', 'every', 'over', 'after', 'before', 'while', 'still', 'even', 'well', 'yeah', 'okay']);
/** Từ "thuật ngữ": giữ nguyên khi bỏ dấu (không có dấu tiếng Việt), ≥ 4 chữ cái, không nằm trong danh sách từ chung. */
const laThuatNgu = (w: string): boolean => w.length >= 4 && /^[a-z0-9]+$/i.test(w) && !DUNG.has(w.toLowerCase());

/** Tiêu đề + hashtag dự phòng từ câu hook + lời (luật giọng đợt N: không khoe số liệu, xưng "mình"). */
export function chuDangDuPhong(hook: HookViral | null, loi: string, nt: NenTangViral): { tieuDe: string; moTa: string; hashtag: string[] } {
  const dem = new Map<string, number>();
  // Chỉ đếm từ KHÔNG dấu trong lời gốc (Docker, container, Linux…) — từ tiếng Việt bỏ dấu ("chay", "tren") không làm hashtag.
  for (const w of tachTu(loi).map((x) => x.replace(/[^\p{L}\p{N}]/gu, '')).filter(laThuatNgu).map((x) => x.toLowerCase())) dem.set(w, (dem.get(w) ?? 0) + 1);
  const tuKhoa = [...dem.entries()].sort((p, q) => q[1] - p[1]).slice(0, 3).map(([w]) => w);
  const tho = (hook?.cau ?? loi.split(/[.!?]/)[0] ?? '').trim().replace(/[,;:…\s]+$/, '');
  const cau = tho.charAt(0).toUpperCase() + tho.slice(1);
  const tieuDe = cau.length > 80 ? `${cau.slice(0, 77).trimEnd()}…` : cau;
  const theNt = nt === 'shorts' ? '#shorts' : nt === 'reels' ? '#reels' : '#learnontiktok';
  return { tieuDe, moTa: `${cau}${cau && !/[.!?…]$/.test(cau) ? '.' : ''} Mình ghi lại phần này cho bạn nào cần.`.trim(), hashtag: [...tuKhoa.map((w) => `#${w}`), theNt] };
}

// ── Bộ biến thể đã lưu (`<mục>/viral.json`) ─────────────────────────────────────

export interface BanViral {
  ma: NenTangViral;
  /** Mục thư viện CON (bản sao clone APFS của mục gốc, dự án riêng) — mở / sửa / xuất như mọi mục. */
  mucId: string;
  tong: number;
  hook: HookViral | null;
  tieuDe: string;
  moTa: string;
  hashtag: string[];
  diem: DiemGiuChan;
  /** Từng bước đã làm (để người dùng đọc lý do). */
  buoc: string[];
  /** Tên bản xuất (.mp4 trong thư mục mục con) — null = chưa xuất. */
  tep: string | null;
  soat: { tep: string; soLoi: number; soCanhBao: number; luc: number; loi: string[] } | null;
  /** Mốc (giây dựng) dùng để so xem trước với bản xuất / làm thumbnail. */
  moc: number[];
}

export interface BoViral { phienBan: 1; taoLuc: string; mucDo: MucDoViral; nguonHook: 'heuristic' | 'ai'; ban: BanViral[] }

const laSo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const chuoi = (v: unknown, toiDa: number): string => (typeof v === 'string' ? v.slice(0, toiDa) : '');
const dsChuoi = (v: unknown, n: number, toiDa: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, n).map((x) => x.slice(0, toiDa)) : []);
/** Mã mục thư viện hợp lệ (tên thư mục, không có / hay ..). */
/**
 * Ngày đặt ở đầu tên mục con của bản viral: lấy NGÀY CỦA MỤC GỐC (tiền tố "YYYY-MM-DD ") để 3 bản nằm cạnh mục gốc trong
 * thư viện và không bị tách đôi khi lượt dựng chạy qua nửa đêm (trước đây mỗi bản lấy ngày lúc tạo ⇒ gốc 15/12, bản
 * viral 16/12, hoặc 2 bản 15/12 + 1 bản 16/12). Mục gốc không có tiền tố ngày ⇒ null (dùng ngày hôm nay như cũ).
 */
export function ngayMucGoc(mucId: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2}) /.exec(mucId);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 2000) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export const laMaMuc = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length < 240 && !/[\\/]|^\.\.?$/.test(v);

function chuanHoaHookViral(v: unknown): HookViral | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (!laSo(o.a) || !laSo(o.b) || o.b <= o.a) return null;
  return { a: o.a, b: o.b, chu: chuoi(o.chu, 80), cau: chuoi(o.cau, 300), diem: laSo(o.diem) ? o.diem : 0, ly: dsChuoi(o.ly, 6, 60), nguon: o.nguon === 'ai' ? 'ai' : 'heuristic' };
}

function chuanHoaDiem(v: unknown): DiemGiuChan {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const tp = (Array.isArray(o.thanhPhan) ? o.thanhPhan : []).slice(0, 10).filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').map((x) => ({
    ma: chuoi(x.ma, 20), ten: chuoi(x.ten, 60), diem: laSo(x.diem) ? x.diem : 0, toiDa: laSo(x.toiDa) ? x.toiDa : 0, giaTri: chuoi(x.giaTri, 120), ly: chuoi(x.ly, 300),
  }));
  return { tong: laSo(o.tong) ? Math.max(0, Math.min(100, o.tong)) : 0, nhan: NHAN_DIEM, thanhPhan: tp, congThuc: CONG_THUC_DIEM };
}

/** Chuẩn hoá bộ biến thể (main ghi / đọc — không tin renderer). null = không hợp lệ. */
export function chuanHoaBoViral(v: unknown): BoViral | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const ban: BanViral[] = [];
  for (const x of (Array.isArray(o.ban) ? o.ban : []).slice(0, 12)) {
    if (ban.length >= 3) break;
    if (!x || typeof x !== 'object') continue;
    const b = x as Record<string, unknown>;
    if (!DS_NEN_TANG_VIRAL.includes(b.ma as NenTangViral) || !laMaMuc(b.mucId) || ban.some((y) => y.ma === b.ma)) continue;
    const s = b.soat && typeof b.soat === 'object' ? b.soat as Record<string, unknown> : null;
    ban.push({
      ma: b.ma as NenTangViral, mucId: b.mucId, tong: laSo(b.tong) ? b.tong : 0, hook: chuanHoaHookViral(b.hook),
      tieuDe: chuoi(b.tieuDe, 150), moTa: chuoi(b.moTa, 2000), hashtag: dsChuoi(b.hashtag, 15, 60), diem: chuanHoaDiem(b.diem), buoc: dsChuoi(b.buoc, 30, 300),
      tep: typeof b.tep === 'string' && /\.mp4$/i.test(b.tep) && !/[\\/]/.test(b.tep) ? b.tep : null,
      soat: s && typeof s.tep === 'string' ? { tep: chuoi(s.tep, 240), soLoi: laSo(s.soLoi) ? s.soLoi : 0, soCanhBao: laSo(s.soCanhBao) ? s.soCanhBao : 0, luc: laSo(s.luc) ? s.luc : 0, loi: dsChuoi(s.loi, 20, 300) } : null,
      moc: (Array.isArray(b.moc) ? b.moc : []).filter(laSo).slice(0, 6),
    });
  }
  if (!ban.length) return null;
  return { phienBan: 1, taoLuc: chuoi(o.taoLuc, 40) || new Date().toISOString(), mucDo: o.mucDo === 'nhe' || o.mucDo === 'manh' ? o.mucDo : 'vua', nguonHook: o.nguonHook === 'ai' ? 'ai' : 'heuristic', ban };
}

// ── Chữ trên màn hình khi thiếu mốc từng từ ─────────────────────────────────────

/** Phụ đề đốt cho khung dọc khi KHÔNG làm được caption theo từng từ: chữ to có nền (đọc được trên điện thoại, nền nào cũng
 * rõ), ở dưới, trong vùng an toàn TikTok/Reels/Shorts. Soát dự án sau dan_lai_khung dời lớp chữ nào chồng lên dải này. */
export const PHU_DE_DOC: Partial<KieuPhuDe> = { bat: true, nguon: 'vi', co: 58, kieu: 'nen', viTri: 'duoi', vungAnToan: true };

/** Chữ cho bản viral: `caption` (có mốc từng từ), `phu-de` (chỉ có câu .srt ⇒ phụ đề đốt), `khong` (không có lời nào). */
export function cachChuViral(coMocTu: boolean, soCau: number): 'caption' | 'phu-de' | 'khong' {
  return coMocTu ? 'caption' : soCau > 0 ? 'phu-de' : 'khong';
}

/** Cảnh báo NÓI THẬT khi thiếu mốc từ: có câu ⇒ đã đốt phụ đề câu; không có câu ⇒ CHƯA có phụ đề + cách tạo. */
export function canhBaoThieuMocTu(soCau: number, lyDo: string): string {
  return soCau > 0
    ? `Chưa có mốc từng từ (${lyDo}) ⇒ 3 bản đốt PHỤ ĐỀ CÂU từ tệp .srt vào hình (chữ có nền, trong vùng an toàn), chưa có caption nảy theo từng từ và chưa cắt từ đệm. Có mốc từ (tao_phu_de, hoặc tải Whisper ở Cài đặt › Model AI) rồi gọi lại lam_viral để có caption theo từ.`
    : `Video CHƯA có phụ đề nào (${lyDo}) ⇒ 3 bản không có chữ lời nói. Tạo phụ đề: tao_phu_de (cần model Whisper — tải ở Cài đặt › Model AI), xong gọi lại lam_viral.`;
}

/** Nhóm LOWER THIRD (mẫu motion `Lower third · …`, kể cả bản brand `Brand · Lower third · …`) chồng lên dải phụ đề đốt
 * ⇒ dời CẢ NHÓM lên trên dải phụ đề cùng một độ dời (tấm lót + vạch + tên + chức danh đi chung). Soát chỉ dời từng
 * LỚP CHỮ ⇒ trước đây tên bay lên đỉnh khung còn tấm lót nằm lại đè phụ đề (smoke 0.3.1). `pdTren` = mép trên dải
 * phụ đề (phân số khung), `R` = rộng/cao khung, `yMin` = mép trên vùng an toàn. Nhóm có keyframe ⇒ không đụng. */
export function lenhNeLowerThird(d: DuAn, cau: CauTg[], pdTren: number, R: number, yMin: number): Lenh[] {
  const laLt = (ten: string) => (ten.startsWith(TIEN_TO_BRAND) ? ten.slice(TIEN_TO_BRAND.length) : ten).startsWith('Lower third · ');
  const nhom = new Map<number, DuAn['lop']>();
  for (const l of d.lop) {
    if (l.an || !laLt(l.ten)) continue;
    const k = Math.round(l.ketThuc * 100);
    nhom.set(k, [...(nhom.get(k) ?? []), l]);
  }
  const ra: Lenh[] = [];
  const le = 0.015;
  for (const ds of nhom.values()) {
    if (ds.some((l) => (l.khoa?.length ?? 0) >= 2)) continue;
    const a = Math.min(...ds.map((l) => l.batDau));
    const b = Math.max(...ds.map((l) => l.ketThuc));
    if (!cau.some((c) => c.batDau < b && c.ketThuc > a)) continue;
    const nua = (l: DuAn['lop'][number]) => (l.loai === 'hinh' ? l.cao / 2 : l.loai === 'chu' ? (l.co * 0.64 * Math.min(1, R)) / 1080 : 0);
    const y0 = Math.min(...ds.map((l) => l.y - nua(l)));
    const y1 = Math.max(...ds.map((l) => l.y + nua(l)));
    if (y1 <= pdTren - le + 0.002) continue;
    const dy = Math.max(yMin - y0, pdTren - le - y1);
    if (dy > -0.002) continue;
    for (const l of ds) ra.push({ loai: 'suaLop', id: l.id, thayDoi: { y: Math.round((l.y + dy) * 10000) / 10000 } });
  }
  return ra;
}
