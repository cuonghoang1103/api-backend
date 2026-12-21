/**
 * MÁY NHẮC CHỮ (teleprompter) — phần THUẦN, test được, dùng chung main ↔ renderer:
 *
 *  - `docKichBan`: dán / mở .txt / .md ⇒ bỏ cú pháp Markdown (frontmatter, khối mã, #, -, **, [chữ](link)…) ⇒ chia CÂU
 *    (tiếng Anh + tiếng Việt, không cắt ở "e.g." / "Mr." / "3.5") ⇒ chia TỪ, mỗi từ có dạng CHUẨN để so (thường, bỏ
 *    dấu, đ→d, bỏ ký tự lạ). Câu quá dài (> 28 từ) cắt thêm ở dấu phẩy để chế độ "đọc từng câu" không tràn khung.
 *  - `bamGiong`: BÁM GIỌNG — nhận chữ Whisper vừa nghe (khúc 3 s cuối) ⇒ dóng hàng mờ (Smith–Waterman trên từ, khớp
 *    gần đúng bằng khoảng cách Levenshtein, chấp nhận đọc sai / bỏ từ / thêm "ờm") vào cửa sổ quanh vị trí hiện tại ⇒
 *    vị trí mới = từ ngay sau từ khớp cuối cùng. KHÔNG nhảy lùi vô cớ: lùi > 1 từ chỉ khi khớp mạnh VÀ hai lần liên tiếp
 *    cùng chỉ về một chỗ; nhảy tới xa cũng cần khớp mạnh. Câu bịa của Whisper ("đăng ký kênh…") không khớp kịch bản ⇒ đứng yên.
 *  - Cài đặt cửa sổ (cỡ chữ, độ rộng, tương phản, lật gương, tốc độ chữ/phút) + chuẩn hoá đầu vào từ renderer/MCP.
 */

// ── Kiểu ─────────────────────────────────────────────────────────────────────

export type CheDoNhacChu = 'cuon' | 'cau';
export type TuongPhan = 'thuong' | 'cao' | 'vang';
export type NgonNguNhacChu = 'tu-nhan' | 'en' | 'vi';

export interface CaiDatNhacChu {
  cheDo: CheDoNhacChu;
  /** Tốc độ cuộn tay, chữ (từ) mỗi phút. */
  tocDo: number;
  /** Cỡ chữ px trong cửa sổ nhắc. */
  coChu: number;
  /** Độ rộng cửa sổ nhắc px. */
  rong: number;
  /** Chiều cao cửa sổ nhắc px. */
  cao: number;
  tuongPhan: TuongPhan;
  /** Lật gương ngang (kính teleprompter). */
  latGuong: boolean;
  /** Nghe mic, đẩy vị trí theo chỗ đang đọc (cần Whisper trên máy). */
  bamGiong: boolean;
  ngonNgu: NgonNguNhacChu;
  /**
   * NHACCHU2112: ẩn cửa sổ nhắc khỏi ảnh chụp / ghi / chia sẻ màn hình (mặc định bật — khán giả không thấy kịch bản).
   * Tắt khi cần kiểm thử bằng ảnh chụp màn hình hoặc hướng dẫn người khác qua chia sẻ màn hình.
   */
  anKhoiChup: boolean;
}

export const CAI_DAT_NHAC_CHU_MAC_DINH: CaiDatNhacChu = {
  cheDo: 'cuon', tocDo: 140, coChu: 40, rong: 760, cao: 230, tuongPhan: 'cao', latGuong: false, bamGiong: true, ngonNgu: 'tu-nhan', anKhoiChup: true,
};

export const GIOI_HAN = { tocDo: [40, 320], coChu: [18, 120], rong: [360, 1800], cao: [120, 900] } as const;

export interface KichBanLuu {
  id: string;
  tieuDe: string;
  chu: string;
  /** ISO, lần dùng gần nhất. */
  luc: string;
}

export interface Tu {
  /** Chữ gốc (giữ dấu câu) để hiển thị. */
  goc: string;
  /** Dạng chuẩn để so; '' = không tính (dấu gạch, ký hiệu). */
  chuan: string;
  cau: number;
}

export interface Cau {
  chu: string;
  /** Chỉ số từ đầu (bao gồm) / cuối (không gồm) trong mảng `tu`. */
  tuDau: number;
  tuCuoi: number;
}

export interface KichBanDoc {
  cau: Cau[];
  tu: Tu[];
  ngonNgu: 'en' | 'vi';
}

/** Mốc: lúc (epoch ms) bắt đầu hiện câu `cau` — để dựng sau này có mốc câu. */
export interface MocCau { cau: number; luc: number }

export interface TrangThaiNhacChu {
  /** Cửa sổ nhắc đang mở. */
  mo: boolean;
  kichBan: { id: string; tieuDe: string; chu: string } | null;
  /** Số câu của kịch bản hiện tại. */
  soCau: number;
  /** Câu đang đọc (0-based). */
  cauHienTai: number;
  /** Vị trí từ (số thực) đang đọc. */
  viTriTu: number;
  dangChay: boolean;
  caiDat: CaiDatNhacChu;
  /** Bám giọng: trạng thái bộ nghe trên máy. */
  nghe: { trangThai: 'tat' | 'dang-nap' | 'dang-nghe' | 'khong-co' | 'loi'; loi?: string; treMs?: number };
  ganDay: Array<Omit<KichBanLuu, 'chu'> & { soCau: number; dau: string }>;
  /** Mốc câu kể từ lần `datLaiMoc` cuối. */
  moc: MocCau[];
  mocTu: number;
  /** NHACCHU2112: cửa sổ nhắc đang nằm ở đâu (null = đóng) — để bảng điều khiển nói rõ chỗ tìm. */
  cua?: ViTriCuaNhacChu | null;
}

export interface ViTriCuaNhacChu {
  /** Tên màn hình chứa cửa sổ ("màn hình tích hợp (có camera)" / tên màn ngoài). */
  manHinh: string;
  tichHop: boolean;
  soManHinh: number;
  x: number; y: number; rong: number; cao: number;
  /** Cửa sổ đang dính mép trên giữa màn hình có camera. */
  satCamera: boolean;
  anKhoiChup: boolean;
}

/** NHACCHU2112: câu giải thích cho người dùng "cửa sổ nhắc ở đâu, vì sao có thể không thấy". */
export function moTaViTriCua(v: ViTriCuaNhacChu | null | undefined): string {
  if (!v) return 'Cửa sổ nhắc đang đóng.';
  const cho = v.satCamera ? `mép trên, giữa ${v.manHinh}` : `${v.manHinh} (chỗ bạn đã kéo tới)`;
  const nhieu = v.soManHinh > 1 ? ` Máy đang có ${v.soManHinh} màn hình — không thấy thì bấm "Đưa về màn hình này" (đưa tới màn hình đang có con trỏ chuột).` : '';
  const chup = v.anKhoiChup
    ? ' Cửa sổ được ẩn khỏi ảnh chụp / ghi / chia sẻ màn hình (để khán giả không thấy kịch bản) — ảnh chụp màn hình sẽ KHÔNG có nó dù mắt vẫn thấy.'
    : ' Cửa sổ đang HIỆN trong ảnh chụp / ghi màn hình (đã tắt ẩn).';
  return `Cửa sổ nhắc đang mở ở ${cho}.${nhieu}${chup}`;
}

export type LenhNhacChu =
  | { loai: 'chay' } | { loai: 'dung' } | { loai: 'chayDung' }
  | { loai: 'cau'; cau: number } | { loai: 'toi' } | { loai: 'lui' }
  | { loai: 'tocDo'; delta: number } | { loai: 'datLaiMoc' } | { loai: 'satCamera' }
  /** NHACCHU2112 (chỉ main xử lý): đưa cửa sổ tới màn hình có con trỏ / nháy để tìm. */
  | { loai: 'veManHinhNay' } | { loai: 'timCua' };

// ── Chuẩn hoá ────────────────────────────────────────────────────────────────

const kep = (x: unknown, [a, b]: readonly [number, number], md: number): number =>
  typeof x === 'number' && Number.isFinite(x) ? Math.round(Math.min(b, Math.max(a, x))) : md;

export function chuanHoaCaiDatNhacChu(v: unknown, cu: CaiDatNhacChu = CAI_DAT_NHAC_CHU_MAC_DINH): CaiDatNhacChu {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return {
    cheDo: o.cheDo === 'cau' || o.cheDo === 'cuon' ? o.cheDo : cu.cheDo,
    tocDo: kep(o.tocDo, GIOI_HAN.tocDo, cu.tocDo),
    coChu: kep(o.coChu, GIOI_HAN.coChu, cu.coChu),
    rong: kep(o.rong, GIOI_HAN.rong, cu.rong),
    cao: kep(o.cao, GIOI_HAN.cao, cu.cao),
    tuongPhan: o.tuongPhan === 'thuong' || o.tuongPhan === 'cao' || o.tuongPhan === 'vang' ? o.tuongPhan : cu.tuongPhan,
    latGuong: typeof o.latGuong === 'boolean' ? o.latGuong : cu.latGuong,
    bamGiong: typeof o.bamGiong === 'boolean' ? o.bamGiong : cu.bamGiong,
    ngonNgu: o.ngonNgu === 'en' || o.ngonNgu === 'vi' || o.ngonNgu === 'tu-nhan' ? o.ngonNgu : cu.ngonNgu,
    anKhoiChup: typeof o.anKhoiChup === 'boolean' ? o.anKhoiChup : cu.anKhoiChup ?? true,
  };
}

/** Kịch bản từ renderer / MCP: chuỗi, bỏ ký tự điều khiển (giữ xuống dòng), trần 200 000 ký tự. */
export function chuanHoaChuKichBan(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const s = v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').slice(0, 200_000);
  return s.trim() ? s : null;
}

export function tieuDeTuChu(chu: string): string {
  const dong = boMarkdown(chu).split('\n').map((x) => x.trim()).find(Boolean) ?? 'Kịch bản';
  return dong.length > 60 ? `${dong.slice(0, 57).trimEnd()}…` : dong;
}

// ── Markdown ⇒ chữ ───────────────────────────────────────────────────────────

/** Bỏ cú pháp Markdown/HTML, giữ chữ đọc được; mỗi dòng còn lại là một khối. Khối mã bị bỏ hẳn (không ai đọc mã). */
export function boMarkdown(chu: string): string {
  let s = chu.replace(/\r\n?/g, '\n');
  s = s.replace(/^﻿/, '');
  s = s.replace(/^---\n[\s\S]*?\n---\n/, ''); // frontmatter
  s = s.replace(/```[\s\S]*?(```|$)/g, '\n').replace(/~~~[\s\S]*?(~~~|$)/g, '\n');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, ' ');
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  s = s.replace(/`([^`]*)`/g, '$1');
  const dong = s.split('\n').map((l) => l
    .replace(/^\s{0,3}#{1,6}\s+/, '')
    .replace(/^\s*>+\s?/, '')
    .replace(/^\s*(?:[-*+•]|\d{1,3}[.)])\s+/, '')
    .replace(/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/, '')
    .replace(/\|/g, ' ')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,!?;:]|$)/g, '$1$2')
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim());
  return dong.join('\n');
}

// ── Chia câu ─────────────────────────────────────────────────────────────────

const VIET_TAT = new Set([
  'mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'etc', 'e.g', 'i.e', 'eg', 'ie', 'no', 'fig', 'approx', 'inc', 'ltd', 'co',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec', 'u.s', 'a.m', 'p.m', 'tp', 'ths', 'ts', 'pgs', 'gs',
]);
const SO_TU_CAU_DAI = 28;

function catCauDai(cau: string): string[] {
  const tu = cau.split(/\s+/).filter(Boolean);
  if (tu.length <= SO_TU_CAU_DAI) return [cau];
  // Cắt ở dấu phẩy / chấm phẩy / gạch gần giữa nhất, đệ quy.
  const giua = tu.length / 2;
  let tot = -1;
  let kc = Infinity;
  for (let i = 4; i < tu.length - 4; i += 1) {
    if (/[,;:–—]$/.test(tu[i])) {
      const d = Math.abs(i + 1 - giua);
      if (d < kc) { kc = d; tot = i + 1; }
    }
  }
  if (tot < 0) tot = Math.round(giua);
  return [...catCauDai(tu.slice(0, tot).join(' ')), ...catCauDai(tu.slice(tot).join(' '))];
}

/** Chia một khối chữ (đã bỏ Markdown) thành câu. Mỗi dòng là ít nhất một câu. */
export function chiaCau(chu: string): string[] {
  const ra: string[] = [];
  for (const dong of chu.split(/\n+/)) {
    const d = dong.replace(/\s+/g, ' ').trim();
    if (!d) continue;
    const tu = d.split(' ');
    let cau: string[] = [];
    for (let i = 0; i < tu.length; i += 1) {
      const w = tu[i];
      cau.push(w);
      const sau = tu[i + 1];
      if (!sau) break;
      const m = /^(.*?)([.!?…]+)["”’')\]»]*$/.exec(w);
      if (!m) continue;
      const than = m[1].replace(/^["“‘'(\[«]+/, '').toLowerCase();
      if (m[2] === '.' && (VIET_TAT.has(than) || /^[a-z]$/i.test(than) || /^(?:[a-z]\.)+[a-z]$/i.test(than))) continue;
      // Câu mới phải bắt đầu bằng chữ hoa / số / ngoặc mở — "ừ... thì" giữ chung một câu.
      if (!/^["“‘'(\[«]*[\p{Lu}\p{N}]/u.test(sau)) continue;
      ra.push(...catCauDai(cau.join(' ')));
      cau = [];
    }
    if (cau.length) ra.push(...catCauDai(cau.join(' ')));
  }
  return ra;
}

// ── Từ ───────────────────────────────────────────────────────────────────────

/** Dạng chuẩn của một từ để so: thường, bỏ dấu, đ→d, chỉ chữ + số. */
export function chuanTu(w: string): string {
  return w.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

/** Tách chữ Whisper nghe được thành từ chuẩn (bỏ từ rỗng). */
export function tachTuChuan(chu: string): string[] {
  return chu.split(/[\s\-–—/]+/).map(chuanTu).filter(Boolean);
}

export function ngonNguCua(chu: string): 'en' | 'vi' {
  const dau = (chu.match(/[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/gi) ?? []).length;
  const chuCai = (chu.match(/\p{L}/gu) ?? []).length || 1;
  return dau / chuCai > 0.03 ? 'vi' : 'en';
}

export function docKichBan(chu: string): KichBanDoc {
  const sach = boMarkdown(chu);
  const dsCau = chiaCau(sach);
  const cau: Cau[] = [];
  const tu: Tu[] = [];
  dsCau.forEach((c, i) => {
    const dau = tu.length;
    for (const w of c.split(' ').filter(Boolean)) tu.push({ goc: w, chuan: chuanTu(w), cau: i });
    cau.push({ chu: c, tuDau: dau, tuCuoi: tu.length });
  });
  return { cau, tu, ngonNgu: ngonNguCua(sach) };
}

/** Câu chứa vị trí từ `viTri` (từ kế tiếp cần đọc). Hết kịch bản ⇒ câu cuối. */
export function cauCuaViTri(kb: KichBanDoc, viTri: number): number {
  if (!kb.cau.length) return 0;
  const p = Math.max(0, Math.floor(viTri));
  if (p >= kb.tu.length) return kb.cau.length - 1;
  return kb.tu[p].cau;
}

/** Thời lượng đọc ước tính (giây) ở `tocDo` chữ/phút. */
export function thoiGianDoc(kb: KichBanDoc, tocDo: number): number {
  return (kb.tu.length / Math.max(1, tocDo)) * 60;
}

/** Đoạn kịch bản quanh vị trí (chữ gốc) — làm gợi ý từ vựng cho Whisper (tên riêng, thuật ngữ). */
export function goiYQuanh(kb: KichBanDoc, viTri: number, truoc = 6, sau = 30): string {
  const p = Math.max(0, Math.floor(viTri));
  return kb.tu.slice(Math.max(0, p - truoc), p + sau).map((t) => t.goc).join(' ');
}

// ── Bám giọng ────────────────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let truoc = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const nay = [i];
    for (let j = 1; j <= b.length; j += 1) {
      nay[j] = Math.min(truoc[j] + 1, nay[j - 1] + 1, truoc[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    truoc = nay;
  }
  return truoc[b.length];
}

/** Độ giống hai từ chuẩn: 1 = trùng; tiền tố ≥ 3 ký tự (Whisper cắt cụt từ cuối khúc) ⇒ 0,75. */
export function giongTu(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ngan = a.length < b.length ? a : b;
  const dai = a.length < b.length ? b : a;
  if (ngan.length >= 3 && dai.startsWith(ngan)) return 0.75;
  if (Math.max(a.length, b.length) <= 2) return 0;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}

export interface TrangThaiBam {
  /** Ứng viên lùi đang chờ xác nhận (vị trí, số lần thấy liên tiếp). */
  choLui: { viTri: number; lan: number } | null;
}

export interface KetQuaBam {
  viTri: number;
  /** Điểm dóng hàng tốt nhất (0 = không khớp gì). */
  diem: number;
  /** Số từ khớp trong dóng hàng tốt nhất. */
  soKhop: number;
  doi: 'toi' | 'lui' | 'dung-yen';
  lyDo: string;
  trangThai: TrangThaiBam;
}

const DIEM_KHOP = 2;
const DIEM_GAN = 1;
const PHAT_SAI = -1;
const PHAT_HO = -1;

/**
 * Dóng hàng chữ vừa nghe `nghe` (từ chuẩn) vào từ kịch bản `tuKb` (từ chuẩn) quanh vị trí `viTri`.
 * Trả vị trí mới (từ kế tiếp cần đọc).
 */
export function bamGiong(tuKb: string[], viTri: number, nghe: string[], tt: TrangThaiBam = { choLui: null }): KetQuaBam {
  const p = Math.max(0, Math.min(tuKb.length, Math.floor(viTri)));
  const H = nghe.slice(-16);
  const dungYen = (lyDo: string, diem = 0, soKhop = 0, giuCho = false): KetQuaBam => ({ viTri: p, diem, soKhop, doi: 'dung-yen', lyDo, trangThai: { choLui: giuCho ? tt.choLui : null } });
  if (!H.length || !tuKb.length) return dungYen('không có chữ');
  const a = Math.max(0, p - 30);
  const b = Math.min(tuKb.length, p + 40);
  const T = tuKb.slice(a, b);
  const n = H.length;
  const m = T.length;
  // Smith–Waterman; nhớ số từ khớp theo đường đi.
  const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const K = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  let tot = { diem: 0, i: 0, j: 0, k: 0, xepHang: -Infinity };
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      if (!T[j - 1]) { S[i][j] = S[i][j - 1]; K[i][j] = K[i][j - 1]; continue; } // ký hiệu ("–", "→"): bỏ qua không phạt
      const g = giongTu(H[i - 1], T[j - 1]);
      const dKhop = g >= 0.8 ? DIEM_KHOP : g >= 0.6 ? DIEM_GAN : PHAT_SAI;
      const cheo = S[i - 1][j - 1] + dKhop;
      const tren = S[i - 1][j] + PHAT_HO; // từ thừa trong lời nói ("ờm", lặp)
      const trai = S[i][j - 1] + PHAT_HO; // từ kịch bản bị bỏ
      let v = 0;
      let k = 0;
      if (cheo > v) { v = cheo; k = K[i - 1][j - 1] + (dKhop > 0 ? 1 : 0); }
      if (tren > v) { v = tren; k = K[i - 1][j]; }
      if (trai > v) { v = trai; k = K[i][j - 1]; }
      S[i][j] = v;
      K[i][j] = k;
      // Chỉ tính ô kết thúc bằng một từ KHỚP (vị trí mới = ngay sau từ khớp). Ưu tiên khớp gần cuối lời nói (chữ mới
      // nhất) và gần vị trí hiện tại phía trước.
      if (v > 0 && dKhop > 0) {
        const viTriMoi = a + j;
        const xepHang = v - 0.6 * (n - i) - (viTriMoi < p ? 0.15 * (p - viTriMoi) : 0.03 * (viTriMoi - p));
        if (xepHang > tot.xepHang) tot = { diem: v, i, j, k, xepHang };
      }
    }
  }
  if (tot.diem <= 0) return dungYen('không khớp kịch bản');
  const viTriMoi = a + tot.j;
  const soKhop = tot.k;
  // Khớp yếu: một từ đơn lẻ chỉ tin khi đủ dài (≥ 5 ký tự) và nằm sát phía trước.
  const motTuTin = soKhop === 1 && (tuKb[viTriMoi - 1]?.length ?? 0) >= 5 && viTriMoi - p >= 0 && viTriMoi - p <= 3 && tot.i >= n - 1;
  if (soKhop < 2 && !motTuTin) return dungYen('khớp quá ít', tot.diem, soKhop);
  if (tot.diem < 3 && !motTuTin) return dungYen('khớp yếu', tot.diem, soKhop);
  if (viTriMoi >= p) {
    if (viTriMoi - p > 18 && (tot.diem < 7 || soKhop < 4)) return dungYen('nhảy tới xa, khớp chưa đủ mạnh', tot.diem, soKhop);
    if (viTriMoi === p) return dungYen('đúng chỗ', tot.diem, soKhop);
    return { viTri: viTriMoi, diem: tot.diem, soKhop, doi: 'toi', lyDo: 'khớp', trangThai: { choLui: null } };
  }
  // Lùi: lệch 1 từ (ranh giới khúc) ⇒ bỏ qua. Lùi thật (đọc lại một đoạn) cần khớp mạnh + hai lần liên tiếp.
  if (p - viTriMoi <= 1) return dungYen('lệch ranh giới', tot.diem, soKhop);
  if (tot.diem < 7 || soKhop < 4) return dungYen('lùi nhưng khớp chưa đủ mạnh', tot.diem, soKhop);
  const cho = tt.choLui;
  if (cho && Math.abs(cho.viTri - viTriMoi) <= 2) {
    return { viTri: viTriMoi, diem: tot.diem, soKhop, doi: 'lui', lyDo: 'đọc lại (xác nhận 2 lần)', trangThai: { choLui: null } };
  }
  return { viTri: p, diem: tot.diem, soKhop, doi: 'dung-yen', lyDo: 'chờ xác nhận lùi', trangThai: { choLui: { viTri: viTriMoi, lan: 1 } } };
}

/** Mảng từ chuẩn của kịch bản (giữ chỉ số khớp `kb.tu`). */
export const tuChuanCua = (kb: KichBanDoc): string[] => kb.tu.map((t) => t.chuan);

// ── Gần đây ──────────────────────────────────────────────────────────────────

/** Thêm/đẩy lên đầu danh sách kịch bản gần đây (trùng nội dung ⇒ gộp), giữ tối đa `toiDa`. */
export function themGanDay(ds: KichBanLuu[], kb: KichBanLuu, toiDa = 12): KichBanLuu[] {
  const khac = ds.filter((x) => x.id !== kb.id && x.chu.trim() !== kb.chu.trim());
  return [kb, ...khac].slice(0, toiDa);
}
