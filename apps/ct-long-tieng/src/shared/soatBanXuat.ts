/**
 * "Soát trước khi giao" — phần THUẦN (có test `soatBanXuat.test.ts`): đọc kết quả ffmpeg (ebur128 / silencedetect /
 * blackdetect / freezedetect) của một bản xuất, đối chiếu với dự án (mốc từng từ Whisper, phụ đề, hộp chữ đo theo
 * khung xuất, chính tả), ra danh sách LỖI có mốc thời gian + cách sửa; và dựng lệnh "sửa hết" (một bước ⌘Z).
 * Main chỉ chạy ffmpeg (`src/main/soatBanXuat.ts`); renderer đo hộp chữ (cùng hàm vẽ) rồi gọi các hàm ở đây.
 */
import type { CauTg, Clip, DuAn, KhungXuat } from './duAn';
import type { Lenh } from './lenh';
import type { Tu } from './phuDeDong';
import { daiDung, nguonTai } from './toc';
import { apSuaChinhTa, soatChinhTa, type LoiChinhTa } from './chinhTa';
import { VUNG_UI_DOC_CHUNG } from './vungNenTang';
import { laLopNen, TEN_UU_TIEN, uuTienLop } from './danKhung';

export const LUFS_DICH = -14;
export const LUFS_DUNG_SAI = 1;
export const TRAN_TRUE_PEAK = -1;
export const LANG_TOI_DA = 1.5;
/** Vùng UI của TikTok / Reels / Shorts trên khung 9:16 (phần khung bị che) — bảng chung `vungNenTang.ts`. */
export const VUNG_UI_DOC = VUNG_UI_DOC_CHUNG;

export interface Doan { a: number; b: number }
/** Một khung đo 100 ms của ebur128: t (giây cuối khung), M = độ lớn tức thời (LUFS, cửa sổ 400 ms), tp/sp = đỉnh thật / đỉnh mẫu lớn nhất các kênh trong khung (dBFS). */
export interface KhungAm { t: number; m: number; tp: number; sp: number }

/** Kết quả đo một tệp bản xuất (main trả về). */
export interface DoBanXuat {
  tep: string;
  thoiLuong: number | null;
  rong: number | null;
  cao: number | null;
  coAm: boolean;
  /** Độ lớn tích hợp (LUFS), dải động (LU), đỉnh thật (dBTP), đỉnh mẫu (dBFS). */
  I: number | null;
  lra: number | null;
  tp: number | null;
  sp: number | null;
  khung: KhungAm[];
  lang: Doan[];
  den: Doan[];
  dung: Doan[];
}

export type LoaiLoiSoat = 'do-lon' | 'dinh-vo' | 'lech-phu-de' | 'vung-an-toan' | 'chong-chu' | 'khung-den' | 'dung-hinh' | 'chinh-ta' | 'im-lang' | 'nhac-che'
  /** L3 tự kiểm (`shared/tuKiem.ts`): chữ / phụ đề che mặt hoặc vùng nổi bật · chỗ cắt rơi giữa một từ · khung đơn sắc. */
  | 'che-mat' | 'cat-giua-tu' | 'khung-trong';
export const TEN_LOAI_SOAT: Record<LoaiLoiSoat, string> = {
  'do-lon': 'Độ lớn tổng', 'dinh-vo': 'Đỉnh tiếng bị vỡ', 'lech-phu-de': 'Phụ đề lệch tiếng', 'vung-an-toan': 'Tràn vùng an toàn', 'chong-chu': 'Chữ chồng chữ',
  'khung-den': 'Khung đen', 'dung-hinh': 'Đứng hình', 'chinh-ta': 'Chính tả', 'im-lang': 'Im lặng quá lâu', 'nhac-che': 'Nhạc che tiếng nói',
  'che-mat': 'Chữ che mặt', 'cat-giua-tu': 'Cắt giữa từ', 'khung-trong': 'Khung trống',
};

/** Một thao tác sửa (giây DỰNG). `cat-lang` luôn áp CUỐI cùng (cắt làm dời mọi mốc phía sau). */
export type SuaSoat =
  | { kieu: 'chuan-hoa' }
  | { kieu: 'ducking' }
  | { kieu: 'ha-nhac'; id: string; amLuong: number }
  /** Cắt [a, b] (giây dựng), chừa `dem` giây mỗi đầu (mặc định DEM_CAT_LANG; khung đen = 0 — chừa đệm là chừa khung đen). */
  | { kieu: 'cat-lang'; a: number; b: number; dem?: number }
  | { kieu: 'doi-lop'; id: string; x?: number; y?: number; co?: number }
  | { kieu: 'phu-de-an-toan' }
  /** Dàn lại mẫu motion / caption theo khung + né chồng (lệnh datKhung danLai). */
  | { kieu: 'ne-chong' }
  | { kieu: 'doi-thoi-gian-lop'; id: string; batDau: number; ketThuc: number }
  | { kieu: 'sua-chu-lop'; id: string; noiDung: string }
  | { kieu: 'sua-phu-de'; t: number; chu: string }
  /** L3: xén / nới đầu–cuối clip (giây NGUỒN) cho khỏi cắt giữa từ. */
  | { kieu: 'doi-clip'; id: string; a?: number; b?: number }
  /** L3: đổi chỗ phụ đề đốt (trên / dưới) cho khỏi che mặt. */
  | { kieu: 'phu-de-vi-tri'; viTri: 'tren' | 'duoi' };

export interface LoiSoat {
  ma: string;
  loai: LoaiLoiSoat;
  muc: 'loi' | 'canh-bao';
  /** Giây dựng (null = cả bài). */
  t: number | null;
  den?: number;
  moTa: string;
  cachSua: string;
  sua: SuaSoat[];
}

// ── Đọc log ffmpeg ──────────────────────────────────────────────────────────────

const soDb = (x: string): number => (/^-?inf$/i.test(x) ? (x.startsWith('-') ? -Infinity : Infinity) : Number(x));
const maxDs = (s: string): number => Math.max(...s.trim().split(/\s+/).map(soDb).filter((v) => !Number.isNaN(v)), -Infinity);

/** Một dòng ebur128 (framelog) ⇒ khung đo; dòng khác ⇒ null. */
export function docDongEbur128(dong: string): KhungAm | null {
  const m = /\bt:\s*([\d.]+)\s+TARGET:.*?\bM:\s*(-?[\d.]+|-?inf)\b.*?\bSPK:\s*([-\d.inf\s]+?)\s*dBFS\s+FTPK:\s*([-\d.inf\s]+?)\s*dBFS/i.exec(dong);
  if (!m) return null;
  return { t: Number(m[1]), m: soDb(m[2]), sp: maxDs(m[3]), tp: maxDs(m[4]) };
}

/** Phần tổng kết của ebur128 (Integrated / LRA / Sample peak / True peak). */
export function docTongEbur128(log: string): { I: number | null; lra: number | null; tp: number | null; sp: number | null } {
  const i = log.lastIndexOf('Summary:');
  const s = i >= 0 ? log.slice(i) : '';
  const lay = (re: RegExp) => { const m = re.exec(s); return m ? soDb(m[1]) : null; };
  return {
    I: lay(/Integrated loudness:\s*I:\s*(-?[\d.]+|-?inf)/),
    lra: lay(/Loudness range:\s*LRA:\s*([\d.]+)/),
    sp: lay(/Sample peak:\s*Peak:\s*(-?[\d.]+|-?inf)/),
    tp: lay(/True peak:\s*Peak:\s*(-?[\d.]+|-?inf)/),
  };
}

/** Khoảng từ log silencedetect / blackdetect / freezedetect. Thiếu mốc kết thúc ⇒ tới `het`. */
export function docKhoang(log: string, kieu: 'silence' | 'black' | 'freeze', het: number): Doan[] {
  const ra: Doan[] = [];
  if (kieu === 'black') {
    for (const m of log.matchAll(/black_start:\s*([\d.]+)\s+black_end:\s*([\d.]+)/g)) ra.push({ a: Number(m[1]), b: Number(m[2]) });
    return ra;
  }
  const reA = kieu === 'silence' ? /silence_start:\s*(-?[\d.]+)/ : /freeze_start:\s*([\d.]+)/;
  const reB = kieu === 'silence' ? /silence_end:\s*([\d.]+)/ : /freeze_end:\s*([\d.]+)/;
  let mo: number | null = null;
  for (const dong of log.split('\n')) {
    const a = reA.exec(dong);
    if (a) { mo = Math.max(0, Number(a[1])); continue; }
    const b = reB.exec(dong);
    if (b && mo !== null) { ra.push({ a: mo, b: Number(b[1]) }); mo = null; }
  }
  if (mo !== null && het > mo) ra.push({ a: mo, b: het });
  return ra;
}

// ── Đối chiếu ───────────────────────────────────────────────────────────────────

/** Hộp chữ trên khung xuất (phân số 0..1 của khung), đo ở renderer bằng cùng hàm vẽ. `id` = 'phu-de' cho phụ đề đốt. */
export interface HopChu { id: string; ten: string; a: number; b: number; x0: number; y0: number; x1: number; y1: number; x?: number; y?: number; co?: number; coKhoa?: boolean }

export interface DuLieuSoat {
  duAn: DuAn;
  tong: number;
  /** Mốc từng từ trên timeline (giây dựng); null = chưa có Whisper. */
  tu: Tu[] | null;
  /** Phụ đề tiếng Việt theo giây dựng (đốt vào hình hoặc kèm phụ đề mềm). */
  cau: CauTg[];
  hop: HopChu[];
}

const tron = (n: number, k = 2) => Math.round(n * 10 ** k) / 10 ** k;
export const dinhGio = (t: number): string => {
  const s = Math.max(0, t);
  const p = Math.floor(s / 60);
  return `${p}:${(s - p * 60).toFixed(1).padStart(4, '0')}`;
};
const so1 = (x: number) => x.toFixed(1).replace('.', ',');
const trungVi = (ds: number[]): number => { const x = [...ds].sort((p, q) => p - q); return x.length ? x[Math.floor(x.length / 2)] : NaN; };

/** Gom khung liền nhau thoả điều kiện thành đoạn (giây). */
function gomKhung(ds: KhungAm[], dk: (k: KhungAm) => boolean, khe = 0.25): Doan[] {
  const ra: Doan[] = [];
  for (const k of ds) {
    if (!dk(k)) continue;
    const a = Math.max(0, k.t - 0.1);
    const p = ra[ra.length - 1];
    if (p && a - p.b <= khe) p.b = k.t; else ra.push({ a, b: k.t });
  }
  return ra;
}

function soatAmThanh(d: DoBanXuat, out: LoiSoat[]): void {
  if (!d.coAm) return;
  if (d.I !== null && Number.isFinite(d.I) && Math.abs(d.I - LUFS_DICH) > LUFS_DUNG_SAI) {
    out.push({
      ma: 'do-lon', loai: 'do-lon', muc: 'loi', t: null,
      moTa: `Độ lớn tổng ${so1(d.I)} LUFS — lệch ${so1(Math.abs(d.I - LUFS_DICH))} LU so với chuẩn −14 LUFS (±1) của YouTube/TikTok (${d.I < LUFS_DICH ? 'nhỏ quá, nền tảng sẽ không kéo lên' : 'to quá, nền tảng sẽ hạ xuống'}).`,
      cachSua: 'Bật "Chuẩn hoá −14 LUFS" (datAmThanh chuanHoa) rồi xuất lại.', sua: [{ kieu: 'chuan-hoa' }],
    });
  }
  const vuot = gomKhung(d.khung, (k) => k.tp > TRAN_TRUE_PEAK);
  const vo = gomKhung(d.khung, (k) => k.sp >= -0.1);
  if ((d.tp !== null && d.tp > TRAN_TRUE_PEAK) || vuot.length) {
    const tp = d.tp ?? Math.max(...d.khung.map((k) => k.tp));
    out.push({
      ma: 'dinh-tp', loai: 'dinh-vo', muc: 'loi', t: vuot[0]?.a ?? null, ...(vuot[0] ? { den: vuot[0].b } : {}),
      moTa: `Đỉnh thật ${so1(tp)} dBTP > −1 dBTP ở ${vuot.length} chỗ${vuot.length ? ` (${vuot.slice(0, 5).map((x) => dinhGio(x.a)).join(', ')}${vuot.length > 5 ? '…' : ''})` : ''} — nén AAC của nền tảng sẽ làm vỡ tiếng.`,
      cachSua: 'Bật chuẩn hoá −14 LUFS (có giới hạn đỉnh −1,5 dBTP) rồi xuất lại.', sua: [{ kieu: 'chuan-hoa' }],
    });
  }
  if (vo.length) {
    out.push({
      ma: 'dinh-clip', loai: 'dinh-vo', muc: 'loi', t: vo[0].a, den: vo[0].b,
      moTa: `Tiếng chạm 0 dBFS (clipping) ở ${vo.length} chỗ: ${vo.slice(0, 6).map((x) => dinhGio(x.a)).join(', ')}${vo.length > 6 ? '…' : ''}.`,
      cachSua: 'Bật chuẩn hoá (giới hạn đỉnh) — nếu nguồn đã vỡ sẵn thì hạ âm lượng clip/nhạc ở các mốc này.', sua: [{ kieu: 'chuan-hoa' }],
    });
  }
}

/** Khoảng trống giữa các từ (và đầu/cuối) dài hơn `nguong` giây. */
export function khoangLangLoi(tu: Tu[], tong: number, nguong = LANG_TOI_DA): Array<Doan & { cho: 'dau' | 'giua' | 'cuoi' }> {
  const ra: Array<Doan & { cho: 'dau' | 'giua' | 'cuoi' }> = [];
  if (!tu.length) return ra;
  if (tu[0].a > nguong) ra.push({ a: 0, b: tu[0].a, cho: 'dau' });
  let het = tu[0].b;
  for (const w of tu.slice(1)) {
    if (w.a - het > nguong) ra.push({ a: het, b: w.a, cho: 'giua' });
    het = Math.max(het, w.b);
  }
  if (tong - het > nguong) ra.push({ a: het, b: tong, cho: 'cuoi' });
  return ra;
}

function soatImLang(d: DoBanXuat | null, dl: DuLieuSoat, out: LoiSoat[]): void {
  const ds: Array<Doan & { cho?: string }> = dl.tu?.length ? khoangLangLoi(dl.tu, dl.tong) : (d?.lang ?? []).filter((x) => x.b - x.a > LANG_TOI_DA);
  const nguon = dl.tu?.length ? 'theo mốc từng từ Whisper' : 'đo trên bản xuất';
  ds.slice(0, 40).forEach((x, i) => {
    const cuoi = x.cho === 'cuoi';
    out.push({
      ma: `lang-${i}`, loai: 'im-lang', muc: cuoi ? 'canh-bao' : 'loi', t: tron(x.a), den: tron(x.b),
      moTa: `${x.cho === 'dau' ? 'Mở đầu' : cuoi ? 'Cuối video' : 'Đoạn'} im lặng ${so1(x.b - x.a)} s (${dinhGio(x.a)}–${dinhGio(x.b)}, ${nguon})${x.cho === 'dau' ? ' — 3 giây đầu quyết định người xem có ở lại' : ''}.`,
      cachSua: 'Cắt bớt, giữ khoảng nghỉ 0,5 s.', sua: [{ kieu: 'cat-lang', a: tron(x.a, 3), b: tron(x.b, 3) }],
    });
  });
}

function soatNhacChe(d: DoBanXuat | null, dl: DuLieuSoat, out: LoiSoat[]): void {
  const nhac = dl.duAn.amPhu.filter((a) => a.kieu === 'nhac' && a.amLuong > 0);
  if (!nhac.length || !dl.tu?.length) return;
  const trongNhac = (t: number) => nhac.some((a) => t >= a.batDau && t < a.ketThuc);
  const loiTrongNhac = dl.tu.filter((w) => trongNhac((w.a + w.b) / 2));
  if (!loiTrongNhac.length) return;
  const duck = dl.duAn.amThanh.giamNhacKhiNoi;
  const sua: SuaSoat[] = duck ? [] : [{ kieu: 'ducking' }];
  let doChenh: number | null = null;
  if (d?.khung.length) {
    // Cửa sổ M = 400 ms kết thúc tại t. Có lời: một từ phủ giữa cửa sổ. Chỉ nhạc: trong khúc nhạc, không từ nào ±0,6 s.
    const coTu = (a: number, b: number) => dl.tu!.some((w) => w.b > a && w.a < b);
    const giong: number[] = [];
    const chiNhac: number[] = [];
    for (const k of d.khung) {
      if (!Number.isFinite(k.m) || k.m < -70 || !trongNhac(k.t - 0.2)) continue;
      if (coTu(k.t - 0.25, k.t - 0.15)) giong.push(k.m);
      else if (!coTu(k.t - 1, k.t + 0.6)) chiNhac.push(k.m);
    }
    if (giong.length >= 5 && chiNhac.length >= 3) doChenh = trungVi(giong) - trungVi(chiNhac);
  }
  const [nguongLoi, nguongCB] = duck ? [3, 6] : [6, 10];
  const tDau = loiTrongNhac[0].a;
  if (doChenh !== null && doChenh < nguongCB) {
    const ha = Math.min(18, (duck ? 8 : 12) - doChenh);
    for (const a of nhac) sua.push({ kieu: 'ha-nhac', id: a.id, amLuong: tron(Math.max(0.03, a.amLuong * 10 ** (-ha / 20)), 3) });
    out.push({
      ma: 'nhac-che', loai: 'nhac-che', muc: doChenh < nguongLoi ? 'loi' : 'canh-bao', t: tron(tDau),
      moTa: `Nhạc nền chỉ nhỏ hơn đoạn có lời ${so1(Math.max(0, doChenh))} LU (đo trên bản xuất) — giọng nói bị nhạc che${duck ? '' : '; giảm nhạc khi nói đang TẮT'}.`,
      cachSua: `${duck ? '' : 'Bật giảm nhạc khi nói + '}hạ nhạc ${Math.round(ha)} dB.`, sua,
    });
    return;
  }
  if (!duck) {
    out.push({
      ma: 'nhac-ducking', loai: 'nhac-che', muc: 'canh-bao', t: tron(tDau),
      moTa: `Nhạc nền chạy dưới ${loiTrongNhac.length} từ có lời nhưng "giảm nhạc khi nói" (ducking) đang tắt${doChenh !== null ? ` (nhạc nhỏ hơn giọng ${so1(doChenh)} LU)` : ''}.`,
      cachSua: 'Bật giảm nhạc khi nói (datAmThanh giamNhacKhiNoi).', sua,
    });
  }
}

/** Mốc bắt đầu câu phụ đề so với từ Whisper khớp chữ đầu câu: dương = phụ đề hiện SỚM hơn lời. */
export function lechCauPhuDe(cau: CauTg[], tu: Tu[]): Array<{ t: number; lech: number; chu: string }> {
  const ra: Array<{ t: number; lech: number; chu: string }> = [];
  for (const c of cau) {
    const dau = chuanTu(c.chu.split(/\s+/)[0] ?? '');
    if (!dau) continue;
    let tot: Tu | null = null;
    for (const w of tu) {
      if (w.a < c.batDau - 2 || w.a > c.batDau + 2 || chuanTu(w.w) !== dau) continue;
      if (!tot || Math.abs(w.a - c.batDau) < Math.abs(tot.a - c.batDau)) tot = w;
    }
    if (tot) ra.push({ t: c.batDau, lech: tron(tot.a - c.batDau, 3), chu: c.chu });
  }
  return ra;
}

const chuanTu = (w: string) => w.normalize('NFC').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]/gu, '');

function soatLechPhuDe(dl: DuLieuSoat, out: LoiSoat[]): void {
  if (!dl.tu?.length) return;
  const d = dl.duAn;
  if (dl.cau.length && (d.phuDe.bat || d.xuat.kemPhuDeMem)) {
    const lech = lechCauPhuDe(dl.cau, dl.tu);
    const tv = trungVi(lech.map((x) => x.lech));
    if (lech.length >= 3 && Math.abs(tv) > 0.3) {
      out.push({
        ma: 'lech-pd', loai: 'lech-phu-de', muc: 'loi', t: lech[0].t,
        moTa: `Phụ đề ${tv < 0 ? 'hiện TRỄ' : 'hiện SỚM'} hơn lời trung bình ${so1(Math.abs(tv))} s (${lech.length} câu đối chiếu được với mốc từng từ).`,
        cachSua: 'Tạo lại phụ đề (tao_phu_de) — hoặc dùng phụ đề động (phu_de_dong) bám đúng từng từ.', sua: [],
      });
    } else {
      lech.filter((x) => Math.abs(x.lech) > 0.6).slice(0, 10).forEach((x, i) => out.push({
        ma: `lech-pd-${i}`, loai: 'lech-phu-de', muc: 'canh-bao', t: tron(x.t),
        moTa: `Câu “${x.chu.slice(0, 50)}” ${x.lech > 0 ? 'hiện sớm' : 'hiện trễ'} ${so1(Math.abs(x.lech))} s so với lời.`,
        cachSua: 'Sửa mốc câu trong thẻ Phụ đề (hoặc tạo lại phụ đề).', sua: [],
      }));
    }
  }
  // Phụ đề động: mốc từng từ của lớp (giây đầu lớp + tu[i]) so với Whisper.
  const lop: Array<{ id: string; ten: string; batDau: number; ketThuc: number; lech: number }> = [];
  for (const l of d.lop) {
    if (l.loai !== 'chu' || l.an || !l.chuDong?.tu.length) continue;
    const cacTu = l.noiDung.split(/\s+/).filter(Boolean);
    const lech: number[] = [];
    cacTu.forEach((w, i) => {
      const t = l.batDau + (l.chuDong!.tu[i] ?? NaN);
      if (!Number.isFinite(t)) return;
      const k = chuanTu(w);
      let tot: number | null = null;
      for (const x of dl.tu!) if (chuanTu(x.w) === k && Math.abs(x.a - t) < 2 && (tot === null || Math.abs(x.a - t) < Math.abs(tot - t))) tot = x.a;
      if (tot !== null) lech.push(tot - t);
    });
    if (lech.length && Math.abs(trungVi(lech)) > 0.25) lop.push({ id: l.id, ten: l.ten, batDau: l.batDau, ketThuc: l.ketThuc, lech: trungVi(lech) });
  }
  if (lop.length) {
    const tv = trungVi(lop.map((x) => x.lech));
    out.push({
      ma: 'lech-pdd', loai: 'lech-phu-de', muc: 'loi', t: tron(Math.min(...lop.map((x) => x.batDau))),
      moTa: `${lop.length} cụm phụ đề động lệch tiếng (${tv > 0 ? 'chữ hiện sớm' : 'chữ hiện trễ'} ~${so1(Math.abs(tv))} s so với mốc từng từ): ${lop.slice(0, 4).map((x) => x.ten).join(', ')}${lop.length > 4 ? '…' : ''}.`,
      cachSua: 'Dời từng cụm cho khớp mốc từ.',
      sua: lop.map((x) => ({ kieu: 'doi-thoi-gian-lop' as const, id: x.id, batDau: tron(Math.max(0, x.batDau + x.lech), 3), ketThuc: tron(Math.max(0.1, x.ketThuc + x.lech), 3) })),
    });
  }
}

/** Vùng an toàn (phân số khung) theo khung xuất: 9:16 tránh UI nền tảng; khung khác chỉ cần nằm trong khung. */
export function vungAnToan(khung: KhungXuat, rong: number, cao: number): { x0: number; y0: number; x1: number; y1: number; doc: boolean } {
  const doc = khung === '9:16' || (khung === 'goc' && cao > rong * 1.3);
  return doc ? { x0: VUNG_UI_DOC.trai, y0: VUNG_UI_DOC.tren, x1: 1 - VUNG_UI_DOC.phai, y1: 1 - VUNG_UI_DOC.duoi, doc } : { x0: 0.02, y0: 0.02, x1: 0.98, y1: 0.98, doc };
}

/** Dời / thu hộp vào vùng: trả độ dời tâm (dx, dy) và hệ số thu (≤ 1). */
export function dayVaoVung(h: Pick<HopChu, 'x0' | 'y0' | 'x1' | 'y1'>, v: { x0: number; y0: number; x1: number; y1: number }): { dx: number; dy: number; thu: number } {
  const w = h.x1 - h.x0;
  const hh = h.y1 - h.y0;
  const thu = Math.min(1, (v.x1 - v.x0) / Math.max(1e-6, w), (v.y1 - v.y0) / Math.max(1e-6, hh));
  const w2 = w * thu;
  const h2 = hh * thu;
  const cx = (h.x0 + h.x1) / 2;
  const cy = (h.y0 + h.y1) / 2;
  const cx2 = Math.min(v.x1 - w2 / 2, Math.max(v.x0 + w2 / 2, cx));
  const cy2 = Math.min(v.y1 - h2 / 2, Math.max(v.y0 + h2 / 2, cy));
  return { dx: cx2 - cx, dy: cy2 - cy, thu };
}

/** Dời hộp vào vùng an toàn nhưng tránh dải phụ đề: phụ đề ở dưới ⇒ lên sát mép trên vùng an toàn (và ngược lại). */
export function dayTranhPhuDe(h: Pick<HopChu, 'x0' | 'y0' | 'x1' | 'y1'>, v: { x0: number; y0: number; x1: number; y1: number }, phuDeTren: boolean): { dx: number; dy: number; thu: number } {
  const k = dayVaoVung(h, v);
  const h2 = (h.y1 - h.y0) * k.thu;
  const cy = (h.y0 + h.y1) / 2;
  const cy2 = phuDeTren ? v.y1 - 0.01 - h2 / 2 : v.y0 + 0.01 + h2 / 2;
  return { ...k, dy: cy2 - cy };
}

const giaoNhau = (p: Pick<HopChu, 'x0' | 'y0' | 'x1' | 'y1'>, q: Pick<HopChu, 'x0' | 'y0' | 'x1' | 'y1'>) => p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1;

function soatVung(dl: DuLieuSoat, rong: number, cao: number, out: LoiSoat[]): void {
  const v = vungAnToan(dl.duAn.xuat.khung, rong, cao);
  const e = 0.002;
  const pd = dl.hop.find((h) => h.id === 'phu-de');
  const pdTren = dl.duAn.phuDe.viTri === 'tren';
  for (const h of dl.hop) {
    if (h.b <= 0 || h.a >= dl.tong) continue;
    const tran = h.x0 < -e || h.y0 < -e || h.x1 > 1 + e || h.y1 > 1 + e;
    const ra = h.x0 < v.x0 - e || h.y0 < v.y0 - e || h.x1 > v.x1 + e || h.y1 > v.y1 + e;
    // Lớp chữ cùng lúc với phụ đề đốt ⇒ khi dời phải tránh dải phụ đề (dời xuống "vùng an toàn dưới" sẽ chồng lên nó).
    const cungPd = !!pd && h.id !== 'phu-de' && h.a < pd.b && pd.a < h.b;
    if (!ra) {
      if (cungPd && pd && giaoNhau(h, pd) && !h.coKhoa && typeof h.x === 'number' && typeof h.y === 'number') {
        const k = dayTranhPhuDe(h, v, pdTren);
        out.push({
          ma: `chong-${h.id}`, loai: 'vung-an-toan', muc: 'loi', t: tron(Math.max(0, Math.max(h.a, pd.a))), den: tron(Math.min(dl.tong, h.b, pd.b)),
          moTa: `Lớp “${h.ten}” chồng lên phụ đề đốt — hai dòng chữ đè nhau, khó đọc.`,
          cachSua: `Dời lớp lên ${pdTren ? 'dưới' : 'trên'} vùng an toàn, tránh dải phụ đề.`,
          sua: [{ kieu: 'doi-lop', id: h.id, x: tron(h.x + k.dx, 4), y: tron(h.y + k.dy, 4), ...(k.thu < 0.999 && typeof h.co === 'number' ? { co: Math.max(8, Math.floor(h.co * k.thu)) } : {}) }],
        });
      }
      continue;
    }
    const ben = [h.y0 < v.y0 - e && 'trên', h.y1 > v.y1 + e && 'dưới', h.x1 > v.x1 + e && 'phải', h.x0 < v.x0 - e && 'trái'].filter(Boolean).join(', ');
    const mo = v.doc && !tran ? `nằm trong vùng UI TikTok/Reels (mép ${ben}: trên ${VUNG_UI_DOC.tren * 100}%, dưới ${VUNG_UI_DOC.duoi * 100}%, phải ${VUNG_UI_DOC.phai * 100}% bị che)` : `tràn ra ngoài khung (mép ${ben})`;
    const sua: SuaSoat[] = [];
    if (h.id === 'phu-de') sua.push({ kieu: 'phu-de-an-toan' });
    else if (!h.coKhoa && typeof h.x === 'number' && typeof h.y === 'number') {
      const k = cungPd ? dayTranhPhuDe(h, v, pdTren) : dayVaoVung(h, v);
      sua.push({ kieu: 'doi-lop', id: h.id, x: tron(h.x + k.dx, 4), y: tron(h.y + k.dy, 4), ...(k.thu < 0.999 && typeof h.co === 'number' ? { co: Math.max(8, Math.floor(h.co * k.thu)) } : {}) });
    }
    out.push({
      ma: `vung-${h.id}`, loai: 'vung-an-toan', muc: 'loi', t: tron(Math.max(0, h.a)), den: tron(Math.min(dl.tong, h.b)),
      moTa: `${h.id === 'phu-de' ? 'Phụ đề đốt' : `Lớp “${h.ten}”`} ${mo}.`,
      cachSua: h.id === 'phu-de' ? 'Đặt phụ đề trong vùng an toàn (datPhuDe vungAnToan).' : h.coKhoa ? 'Lớp có keyframe vị trí — sửa khoá bằng tay.' : `Dời${sua[0] && 'co' in sua[0] && sua[0].co ? ' + thu nhỏ' : ''} vào vùng an toàn.`,
      sua,
    });
  }
}

/**
 * Chữ chồng chữ (K4b): hai lớp chữ cùng lúc trên màn hình mà hộp (đo bằng hàm vẽ) giao nhau. Bỏ cặp cùng một mẫu
 * (xếp sát cố ý) và lớp nền phủ khung. Có lớp mẫu / caption ⇒ sửa = né chồng tự động; hai lớp tự đặt ⇒ dời lớp ưu
 * tiên thấp hơn lên / xuống chỗ trống gần nhất trong vùng an toàn.
 */
function soatChong(dl: DuLieuSoat, rong: number, cao: number, out: LoiSoat[]): void {
  const v = vungAnToan(dl.duAn.xuat.khung, rong, cao);
  const lop = new Map(dl.duAn.lop.map((l) => [l.id, l]));
  const ds = dl.hop.filter((h) => h.id !== 'phu-de' && h.b > 0 && h.a < dl.tong && lop.has(h.id) && !laLopNen(lop.get(h.id)!));
  const e = 0.004;
  let dem = 0;
  for (let i = 0; i < ds.length && dem < 30; i += 1) for (let j = i + 1; j < ds.length && dem < 30; j += 1) {
    const p = ds[i];
    const q = ds[j];
    const lp = lop.get(p.id)!;
    const lq = lop.get(q.id)!;
    if (lp.danLai && lq.danLai && lp.danLai.nhom === lq.danLai.nhom) continue;
    const a = Math.max(p.a, q.a);
    const b = Math.min(p.b, q.b);
    if (b - a < 0.05) continue;
    if (!(p.x0 < q.x1 - e && q.x0 < p.x1 - e && p.y0 < q.y1 - e && q.y0 < p.y1 - e)) continue;
    // Lớp phải nhường = ưu tiên thấp hơn (số lớn hơn); bằng nhau ⇒ lớp vào sau.
    const [nhuong, giu, lN] = uuTienLop(lq) > uuTienLop(lp) || (uuTienLop(lq) === uuTienLop(lp) && q.a >= p.a) ? [q, p, lq] : [p, q, lp];
    const sua: SuaSoat[] = [];
    // Né chồng tự động chỉ dời khối ưu tiên ≥ 2 (chữ động, mẫu) — lớp tự đặt / caption / callout ⇒ dời đúng lớp đó.
    if (lN.danLai && uuTienLop(lN) >= 2) sua.push({ kieu: 'ne-chong' });
    else if (!nhuong.coKhoa && typeof nhuong.y === 'number') {
      const ung = [giu.y0 - 0.01 - nhuong.y1, giu.y1 + 0.01 - nhuong.y0].filter((dy) => nhuong.y0 + dy >= v.y0 && nhuong.y1 + dy <= v.y1).sort((x, y) => Math.abs(x) - Math.abs(y));
      if (ung.length) sua.push({ kieu: 'doi-lop', id: nhuong.id, y: tron(nhuong.y + ung[0], 4) });
    }
    dem += 1;
    out.push({
      ma: `chong-chu-${p.id}-${q.id}`, loai: 'chong-chu', muc: 'loi', t: tron(a), den: tron(Math.min(dl.tong, b)),
      moTa: `Lớp “${p.ten}” đè lên “${q.ten}” (${dinhGio(a)}–${dinhGio(b)}) — hai khối chữ cùng lúc chồng nhau.`,
      cachSua: sua[0]?.kieu === 'ne-chong'
        ? `Né chồng tự động: khối ưu tiên thấp (“${lN.ten}” — ${TEN_UU_TIEN[Math.min(4, uuTienLop(lN))]}) dời lên / xuống chỗ trống gần nhất trong vùng an toàn.`
        : sua.length ? `Dời “${nhuong.ten}” ${(sua[0] as { y: number }).y < (nhuong.y ?? 0) ? 'lên' : 'xuống'} tránh “${giu.ten}”.` : 'Không còn chỗ trống trong vùng an toàn — rút gọn chữ hoặc đổi thời gian một lớp.',
      sua,
    });
  }
}

/** Chỉ phần bố cục (vùng an toàn + chữ chồng chữ) — Soát chạy thêm cho từng KHUNG KHÁC sẽ xuất. */
export function soatBoCuc(dl: DuLieuSoat, khungXuat: { rong: number; cao: number }): LoiSoat[] {
  const out: LoiSoat[] = [];
  soatVung(dl, khungXuat.rong, khungXuat.cao, out);
  soatChong(dl, khungXuat.rong, khungXuat.cao, out);
  return out;
}

function soatHinh(d: DoBanXuat, out: LoiSoat[]): void {
  d.den.filter((x) => x.b - x.a >= 0.2).slice(0, 20).forEach((x, i) => out.push({
    ma: `den-${i}`, loai: 'khung-den', muc: x.b - x.a >= 0.5 ? 'loi' : 'canh-bao', t: tron(x.a), den: tron(x.b),
    moTa: `Khung đen ${so1(x.b - x.a)} s (${dinhGio(x.a)}–${dinhGio(x.b)}).`,
    cachSua: x.b - x.a >= 0.5 ? 'Cắt đúng đoạn đen, không chừa đệm (hoặc kiểm chỗ nối / chuyển cảnh).' : 'Kiểm chỗ nối / chuyển cảnh.',
    // Mép làm tròn RA NGOÀI (sàn / trần ms) + đệm 0: chừa đệm như cắt lặng là chừa đúng khung đen, và đoạn ~0,5 s bị bỏ qua.
    sua: x.b - x.a >= 0.5 ? [{ kieu: 'cat-lang', a: Math.floor(x.a * 1000) / 1000, b: Math.ceil(x.b * 1000) / 1000, dem: 0 }] : [],
  }));
  d.dung.slice(0, 20).forEach((x, i) => out.push({
    ma: `dung-${i}`, loai: 'dung-hinh', muc: 'canh-bao', t: tron(x.a), den: tron(x.b),
    moTa: `Hình đứng yên ${so1(x.b - x.a)} s (${dinhGio(x.a)}–${dinhGio(x.b)}) — có thể clip bị đơ hoặc khung tĩnh quá lâu.`,
    cachSua: 'Xem lại đoạn này; nếu là ảnh tĩnh thì thêm chuyển động (zoom chậm) hoặc B-roll.', sua: [],
  }));
}

const moTaChinhTa = (ds: LoiChinhTa[]) => ds.slice(0, 6).map((x) => `“${x.sai}” → “${x.goiY}”`).join(', ') + (ds.length > 6 ? '…' : '');

function soatChu(dl: DuLieuSoat, out: LoiSoat[]): void {
  for (const l of dl.duAn.lop) {
    if (l.loai !== 'chu' || l.an || l.demSo || l.batDau >= dl.tong) continue;
    const ds = soatChinhTa(l.noiDung);
    if (!ds.length) continue;
    out.push({
      ma: `ct-${l.id}`, loai: 'chinh-ta', muc: 'loi', t: tron(l.batDau), den: tron(Math.min(dl.tong, l.ketThuc)),
      moTa: `Chữ “${l.noiDung.slice(0, 40)}”: ${moTaChinhTa(ds)}.`, cachSua: 'Sửa chữ theo gợi ý.',
      sua: [{ kieu: 'sua-chu-lop', id: l.id, noiDung: apSuaChinhTa(l.noiDung, ds) }],
    });
  }
  if (!dl.duAn.phuDe.bat && !dl.duAn.xuat.kemPhuDeMem) return;
  let dem = 0;
  for (const c of dl.cau) {
    const ds = soatChinhTa(c.chu);
    if (!ds.length) continue;
    out.push({
      ma: `ct-pd-${dem}`, loai: 'chinh-ta', muc: 'loi', t: tron(c.batDau), den: tron(c.ketThuc),
      moTa: `Phụ đề: ${moTaChinhTa(ds)}.`, cachSua: 'Sửa câu phụ đề theo gợi ý (ghi lại .srt, bản cũ giữ đuôi .bak).',
      sua: [{ kieu: 'sua-phu-de', t: tron((c.batDau + c.ketThuc) / 2, 3), chu: apSuaChinhTa(c.chu, ds) }],
    });
    dem += 1;
    if (dem >= 40) break;
  }
}

/**
 * Soát toàn bộ. `d` = kết quả đo bản xuất (null ⇒ chỉ soát dự án: chữ, vùng an toàn, lệch phụ đề, im lặng theo từ…).
 * Thứ tự: lỗi trước, cảnh báo sau; trong mỗi mức theo mốc thời gian (cả bài lên đầu).
 */
export function soat(d: DoBanXuat | null, dl: DuLieuSoat, khungXuat: { rong: number; cao: number }): LoiSoat[] {
  const out: LoiSoat[] = [];
  if (d) { soatAmThanh(d, out); soatHinh(d, out); }
  soatImLang(d, dl, out);
  soatNhacChe(d, dl, out);
  soatLechPhuDe(dl, out);
  soatVung(dl, khungXuat.rong, khungXuat.cao, out);
  soatChong(dl, khungXuat.rong, khungXuat.cao, out);
  soatChu(dl, out);
  return out.sort((p, q) => (p.muc === q.muc ? (p.t ?? -1) - (q.t ?? -1) : p.muc === 'loi' ? -1 : 1));
}

/** Giây dựng [a, b] ⇒ các khúc giây NGUỒN theo clip (cho lệnh catKhoangLang). */
export function khoangNguon(chuoi: Clip[], a: number, b: number): Array<{ nguon: string; a: number; b: number }> {
  const ra: Array<{ nguon: string; a: number; b: number }> = [];
  let s = 0;
  for (const c of chuoi) {
    const dai = daiDung(c);
    const lo = Math.max(a, s);
    const hi = Math.min(b, s + dai);
    if (hi - lo > 0.01) ra.push({ nguon: c.nguon, a: tron(nguonTai(c, lo - s), 3), b: tron(hi >= s + dai - 1e-6 ? c.b : nguonTai(c, hi - s), 3) });
    s += dai;
  }
  return ra;
}

/** Đệm giữ lại ở mỗi đầu chỗ cắt lặng (giây) ⇒ còn ~0,5 s nghỉ. */
export const DEM_CAT_LANG = 0.25;

/** Lệnh sửa dựng từ các lỗi + lỗi nào nằm trong lệnh nào (để đếm đúng lỗi ĐÃ sửa khi có lệnh bị từ chối). */
export interface LenhSua {
  lenh: Lenh[];
  /** maLenh[i] = mã các lỗi lệnh i sửa (lỗi chỉ tính là đã sửa khi MỌI lệnh của nó áp được). */
  maLenh: string[][];
  phuDe: Array<{ t: number; chu: string }>;
  /** maPhuDe[i] = mã lỗi của phuDe[i]. */
  maPhuDe: string[];
  /** Lỗi có lệnh sửa nhưng không dựng được lệnh nào (vd khoảng quá ngắn) — kèm lý do ngắn. */
  boQua: Array<{ ma: string; lyDo: string }>;
  soLoi: number;
}

/**
 * Dựng lệnh "sửa hết" từ các lỗi (bỏ trùng). Cắt lặng gom thành MỘT lệnh catKhoangLang đặt CUỐI (cắt dời mốc phía
 * sau). Sửa câu phụ đề (.srt) trả riêng — không nằm trong lớp lệnh.
 */
export function lenhSuaSoat(loi: LoiSoat[], d: DuAn): LenhSua {
  const lenh: Lenh[] = [];
  const maLenh: string[][] = [];
  const phuDe: Array<{ t: number; chu: string }> = [];
  const maPhuDe: string[] = [];
  const boQua: Array<{ ma: string; lyDo: string }> = [];
  const maAm: string[] = [];
  const maPd: string[] = [];
  const maNe: string[] = [];
  const maHa = new Map<string, string[]>();
  const maLop = new Map<string, string[]>();
  const maClip = new Map<string, string[]>();
  const them = (m: Map<string, string[]>, k: string, ma: string) => m.set(k, [...(m.get(k) ?? []), ma]);
  const am: { chuanHoa?: boolean; giamNhacKhiNoi?: boolean } = {};
  const haNhac = new Map<string, number>();
  const cat: Array<Doan & { ma: string[] }> = [];
  const lop = new Map<string, Record<string, unknown>>();
  let pdAnToan = false;
  let pdViTri: 'tren' | 'duoi' | null = null;
  const clip = new Map<string, { a?: number; b?: number }>();
  let neChong = false;
  let soLoi = 0;
  for (const l of loi) {
    if (!l.sua.length) continue;
    soLoi += 1;
    for (const s of l.sua) {
      switch (s.kieu) {
        case 'chuan-hoa': am.chuanHoa = true; maAm.push(l.ma); break;
        case 'ducking': am.giamNhacKhiNoi = true; maAm.push(l.ma); break;
        case 'ha-nhac': haNhac.set(s.id, Math.min(haNhac.get(s.id) ?? Infinity, s.amLuong)); them(maHa, s.id, l.ma); break;
        case 'cat-lang': {
          // Đệm áp TRƯỚC khi gộp (theo giây dựng): đoạn đen (đệm 0) chồng đoạn lặng (đệm 0,25) vẫn cắt đúng phần của mỗi bên.
          const dem = s.dem ?? DEM_CAT_LANG;
          if (s.b - s.a > 2 * dem + (dem > 0 ? 0.1 : 0.02)) cat.push({ a: s.a + dem, b: s.b - dem, ma: [l.ma] });
          else boQua.push({ ma: l.ma, lyDo: `đoạn ${so1(s.b - s.a)} s quá ngắn để cắt mà vẫn chừa ${so1(dem)} s mỗi đầu` });
          break;
        }
        case 'phu-de-an-toan': pdAnToan = true; maPd.push(l.ma); break;
        case 'ne-chong': neChong = true; maNe.push(l.ma); break;
        case 'doi-lop': lop.set(s.id, { ...lop.get(s.id), ...(s.x !== undefined ? { x: s.x } : {}), ...(s.y !== undefined ? { y: s.y } : {}), ...(s.co !== undefined ? { co: s.co } : {}) }); them(maLop, s.id, l.ma); break;
        case 'doi-thoi-gian-lop': lop.set(s.id, { ...lop.get(s.id), batDau: s.batDau, ketThuc: s.ketThuc }); them(maLop, s.id, l.ma); break;
        case 'sua-chu-lop': {
          them(maLop, s.id, l.ma);
          // Tên lớp (nhãn trên timeline) mặc định = nội dung ⇒ đổi theo, khỏi còn nhãn sai chính tả.
          const cu = d.lop.find((x) => x.id === s.id);
          lop.set(s.id, { ...lop.get(s.id), noiDung: s.noiDung, ...(cu && cu.loai === 'chu' && cu.ten === cu.noiDung ? { ten: s.noiDung } : {}) });
          break;
        }
        case 'sua-phu-de': phuDe.push({ t: s.t, chu: s.chu }); maPhuDe.push(l.ma); break;
        case 'phu-de-vi-tri': pdViTri = s.viTri; maPd.push(l.ma); break;
        case 'doi-clip': clip.set(s.id, { ...clip.get(s.id), ...(s.a !== undefined ? { a: s.a } : {}), ...(s.b !== undefined ? { b: s.b } : {}) }); them(maClip, s.id, l.ma); break;
      }
    }
  }
  // Hạ nhạc / bật ducking làm tụt độ lớn tổng ⇒ bật luôn chuẩn hoá −14 LUFS, khỏi phải soát–xuất thêm một vòng.
  const day = (l: Lenh, ma: string[]) => { lenh.push(l); maLenh.push(ma); };
  if ((haNhac.size || am.giamNhacKhiNoi) && !d.amThanh.chuanHoa) am.chuanHoa = true;
  if (am.chuanHoa !== undefined || am.giamNhacKhiNoi !== undefined) day({ loai: 'datAmThanh', ...am }, maAm);
  for (const [id, amLuong] of haNhac) day({ loai: 'suaAmPhu', id, thayDoi: { amLuong } }, maHa.get(id) ?? []);
  if (pdAnToan || pdViTri) day({ loai: 'datPhuDe', thayDoi: { ...(pdAnToan ? { vungAnToan: true } : {}), ...(pdViTri ? { viTri: pdViTri } : {}) } }, maPd);
  for (const [id, thayDoi] of lop) day({ loai: 'suaLop', id, thayDoi } as Lenh, maLop.get(id) ?? []);
  // Xén / nới clip (giây nguồn) — trước cắt lặng: khoảng cắt tính theo giây nguồn nên không lệch.
  for (const [id, x] of clip) {
    if (d.chuoi.some((c) => c.id === id)) day({ loai: 'suaClip', id, ...x }, maClip.get(id) ?? []);
    else for (const ma of maClip.get(id) ?? []) boQua.push({ ma, lyDo: `clip ${id} không còn trong bản dựng` });
  }
  // Né chồng SAU các lệnh dời lớp (nó xếp theo chỗ đã dời).
  if (neChong) day({ loai: 'datKhung', danLai: true }, maNe);
  if (cat.length) {
    // Gộp đoạn chồng nhau (lặng + khung đen trùng chỗ) — cắt hai lần một chỗ là mất thêm hình. Đệm đã trừ ở trên ⇒ lệnh đệm 0.
    const gop: Array<Doan & { ma: string[] }> = [];
    for (const x of cat.sort((p, q) => p.a - q.a)) {
      const p = gop[gop.length - 1];
      if (p && x.a <= p.b) { p.b = Math.max(p.b, x.b); p.ma.push(...x.ma); } else gop.push({ ...x, ma: [...x.ma] });
    }
    const khoang = gop.flatMap((x) => khoangNguon(d.chuoi, x.a, x.b));
    const ma = [...new Set(gop.flatMap((x) => x.ma))];
    if (khoang.length) day({ loai: 'catKhoangLang', khoang, dem: 0 }, ma);
    else for (const m of ma) boQua.push({ ma: m, lyDo: 'đoạn cắt nằm ngoài bản dựng' });
  }
  return { lenh, maLenh, phuDe, maPhuDe, boQua, soLoi };
}

/**
 * Câu báo sau "Sửa": chỉ đếm lỗi mà MỌI lệnh của nó áp được. `hong` = mã lỗi ⇒ lý do không sửa được (lệnh bị từ chối,
 * bị bỏ qua…). Đủ ⇒ "Đã sửa N lỗi"; thiếu ⇒ "Đã sửa X/N lỗi, Y lỗi không sửa được: <lý do>".
 */
export function tomTatSua(chon: LoiSoat[], hong: Map<string, string>): { daSua: LoiSoat[]; khong: LoiSoat[]; cau: string } {
  const daSua = chon.filter((l) => !hong.has(l.ma));
  const khong = chon.filter((l) => hong.has(l.ma));
  if (!khong.length) return { daSua, khong, cau: `Đã sửa ${chon.length} lỗi` };
  // Lý do không được chứa " — " (giao diện cắt câu ở đó) và gọn: gom lỗi cùng lý do.
  const theoLyDo = new Map<string, string[]>();
  for (const l of khong) {
    const lyDo = (hong.get(l.ma) ?? '').replace(/\s+—\s+/g, ', ').replace(/\.+$/, '').trim() || 'lệnh bị từ chối';
    theoLyDo.set(lyDo, [...(theoLyDo.get(lyDo) ?? []), TEN_LOAI_SOAT[l.loai].toLowerCase()]);
  }
  const ds = [...theoLyDo].slice(0, 3).map(([lyDo, loai]) => `${[...new Set(loai)].join(', ')}: ${lyDo}`);
  return { daSua, khong, cau: `Đã sửa ${daSua.length}/${chon.length} lỗi, ${khong.length} lỗi không sửa được: ${ds.join('; ')}${theoLyDo.size > 3 ? '; …' : ''}` };
}
