/**
 * CT Language — KHO ĐỀ IELTS NÓI + VIẾT (29/11/2026): phần THUẦN — khuôn thẻ Nói / đề Viết, luật kiểm bằng máy, chống trùng,
 * đổi thẻ Nói sang kịch bản giám khảo AI (dùng lại `deNoiIelts` của phòng thi nói — không dựng hệ thứ hai).
 *
 *   npx tsx --test src/services/ctlanguage/khoIeltsThuan.test.ts
 *   npx tsx scripts/ctlanguage-kiem-kho-ielts.mts [tệp.json…]      # kiểm kho (hoặc từng tệp do Gemini soạn)
 *
 * Dữ liệu: `content/ctlanguage/kho-ielts/noi/<id>.json` (thẻ Part 2 + Part 1 cùng mảng + Part 3 + bài mẫu band 7 & 8) và
 * `content/ctlanguage/kho-ielts/viet/<id>.json` (Task 1 có số liệu để web vẽ SVG — khuôn `Figure` của FigureView — hoặc Task 2).
 * Nạp + tuyến: `khoIelts.ts`, `/api/v1/ctlanguage/thi/kho-ielts/*`. Đích người học: band 8.0 Academic.
 *
 * ⛔ TỰ SOẠN: không chép đề thật (IDP / British Council / Cambridge) hay sách luyện đề — chỉ theo DẠNG chủ đề hay gặp.
 * Số liệu Task 1 là số TỰ ĐẶT (ghi trong `note`), không phải thống kê thật.
 */
import { deNoiIelts, type DeNoi } from './thiNoiThuan.js';

// ─── Khuôn ─────────────────────────────────────────────────────

export const NHOM_NOI = ['nguoi', 'noi-chon', 'do-vat', 'su-kien', 'trai-nghiem', 'hoat-dong', 'truyen-thong', 'y-tuong'] as const;
export type NhomNoi = (typeof NHOM_NOI)[number];
export const TEN_NHOM_NOI: Record<NhomNoi, string> = {
  nguoi: 'Người', 'noi-chon': 'Nơi chốn', 'do-vat': 'Đồ vật', 'su-kien': 'Sự kiện', 'trai-nghiem': 'Trải nghiệm (a time when…)',
  'hoat-dong': 'Hoạt động', 'truyen-thong': 'Sách · phim · truyền thông', 'y-tuong': 'Ý tưởng · kế hoạch · tương lai',
};

export interface MauNoiKho { part: 1 | 2 | 3; cau: string; band: string; s: string; phanTich: string[] }
export interface SoSanh78 { tieuChi: string; band7: string; band8: string }
export interface LoiNguoiViet { sai: string; dung: string; viSao: string }

export interface TheNoiKho {
  id: string;
  nhom: NhomNoi;
  /** Tên ngắn tiếng Anh (dòng "Describe…" rút gọn) + tiếng Việt. */
  ten: string;
  tenVi: string;
  moTa: string;
  /** Part 1 cùng mảng với thẻ: 1–2 chủ đề, TỔNG 4–6 câu. */
  part1: { chuDe: string; cau: string[] }[];
  /** Thẻ đề: dòng 1 "Describe…", "You should say:", 3–4 dòng "• …", dòng "and explain…". goiY = mẹo tiếng Việt. */
  part2: { cueCard: string; goiY: string[]; cauChot: string[] };
  /** Part 3 thảo luận: 1–2 chủ đề, TỔNG 4–6 câu, khó dần. */
  part3: { chuDe: string; cau: string[] }[];
  /** Bắt buộc: Part 2 band 7 + Part 2 band 8 (~250–300 từ); ≥ 1 câu Part 1 band 8; ≥ 2 câu Part 3 band 8. */
  mau: MauNoiKho[];
  /** Vì sao bài 7 là 7 và bài 8 là 8 — đủ 4 tiêu chí FC · LR · GRA · P. */
  soSanh78: SoSanh78[];
  tuNangBand: { en: string; vi: string; viDu: string }[];
  loiNguoiViet: LoiNguoiViet[];
}

/** Khuôn hình Task 1 = `Figure` của `frontend/src/app/tech-trends/ielts/data/types.ts` (FigureView vẽ SVG). */
export interface HinhT1 {
  kind: 'bar' | 'line' | 'pie' | 'table' | 'process' | 'map';
  title: string;
  note?: string;
  categories?: string[];
  series?: { name: string; values: number[]; color?: string }[];
  unit?: string;
  slices?: { label: string; value: number; color?: string }[];
  steps?: { label: string; note?: string }[];
  map?: {
    cols: number; rows: number;
    boxes: { x: number; y: number; w: number; h: number; label?: string; blank?: string }[];
    paths?: { x: number; y: number; w: number; h: number; label?: string }[];
    pins?: { x: number; y: number; label: string }[];
  };
}

export const DANG_T1 = ['line', 'bar', 'pie', 'table', 'mixed', 'process', 'map'] as const;
export const DANG_T2 = ['opinion', 'discussion', 'adv-disadv', 'problem-solution', 'two-part', 'positive-negative'] as const;
export const TEN_DANG_VIET: Record<string, string> = {
  line: 'Line graph', bar: 'Bar chart', pie: 'Pie chart', table: 'Table', mixed: 'Mixed charts', process: 'Process diagram', map: 'Maps',
  opinion: 'Opinion (agree / disagree)', discussion: 'Discuss both views', 'adv-disadv': 'Advantages & disadvantages',
  'problem-solution': 'Problem / cause – solution', 'two-part': 'Two-part question', 'positive-negative': 'Positive or negative development',
};

export interface MauViet { band: string; s: string; nhanXet: string[] }
export interface DeVietKho {
  id: string;
  task: 1 | 2;
  dang: string;
  chuDe: string;
  ten: string;
  /** Đề tiếng Anh đầy đủ như đề thật (kèm câu lệnh chuẩn + "Write at least N words."). */
  de: string;
  deVi: string;
  figure?: HinhT1;
  figure2?: HinhT1;
  /** Task 1: số liệu dạng chữ — gửi kèm khi AI chấm, đọc cho người dùng trình đọc màn hình. */
  moTaSo?: string;
  danY: { phan: string; y: string }[];
  tuVung: { en: string; vi: string }[];
  /** [band 7, band 8] — nhanXet theo 4 tiêu chí TA/TR · CC · LR · GRA. */
  mau: MauViet[];
  soSanh78: SoSanh78[];
  loiNguoiViet: LoiNguoiViet[];
}

// ─── Tiện ích ─────────────────────────────────────────────────

const coChu = (v: unknown, n = 1): v is string => typeof v === 'string' && v.trim().length >= n;
const mang = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/** Đếm từ tiếng Anh (gộp "don't", "well-known", "2,500", "38%"). */
export function demTu(s: string): number {
  return (String(s ?? '').match(/[A-Za-z0-9]+(?:[’'.,\-–][A-Za-z0-9]+)*/g) ?? []).length;
}

/** "Band 7.0" / "Band 8.0–8.5" ⇒ 7 / 8 (số nguyên đầu). */
export const soBand = (band: string): number => Number(String(band ?? '').match(/(\d)(?:\.\d)?/)?.[1] ?? NaN);

const BAN = new Set('a an the of to in on at for and or but is are was were be been it its this that these those with by as from into than then so such do does did have has had i you he she we they my your our their me him her us them what which who whom how why when where whether there here not no very more most less least some any each other about over under up down out can could will would should may might must also just only own same too'.split(' '));
/** Tập "từ nội dung" để so trùng đề. */
export function tuNoiDung(s: string): Set<string> {
  return new Set((String(s ?? '').toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w.length > 2 && !BAN.has(w)).map((w) => w.replace(/(ies|es|s)$/, '')));
}
export function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let c = 0;
  for (const x of a) if (b.has(x)) c++;
  return c / (a.size + b.size - c);
}

/** Cặp đề trùng ý (độ giống ≥ ngưỡng). `ds` = [{id, text}] — text = dòng "Describe…" / câu hỏi chính của đề. */
export function capTrung(ds: { id: string; text: string }[], nguong: number): { a: string; b: string; doGiong: number }[] {
  const tap = ds.map((d) => ({ id: d.id, t: tuNoiDung(d.text) }));
  const ra: { a: string; b: string; doGiong: number }[] = [];
  for (let i = 0; i < tap.length; i++) for (let j = i + 1; j < tap.length; j++) {
    const g = jaccard(tap[i]!.t, tap[j]!.t);
    if (g >= nguong) ra.push({ a: tap[i]!.id, b: tap[j]!.id, doGiong: Math.round(g * 100) / 100 });
  }
  return ra;
}

/** Dòng "Describe…" của thẻ. */
export const dongDauThe = (t: Pick<TheNoiKho, 'part2'>): string => String(t.part2?.cueCard ?? '').split('\n').map((x) => x.trim()).find(Boolean) ?? '';
/** Câu hỏi chính của đề Viết (bỏ câu lệnh chuẩn). */
export function loiDeChinh(d: Pick<DeVietKho, 'de'>): string {
  return String(d.de ?? '').split('\n').map((x) => x.trim()).filter((x) => x && !/^(Summarise the information|Write at least|Give reasons for your answer)/i.test(x)).join(' ');
}

function kiemSoSanh(o: string, ss: SoSanh78[], can: string[], loi: string[]) {
  const co = new Set(mang<SoSanh78>(ss).map((x) => String(x?.tieuChi ?? '').toUpperCase()));
  for (const t of can) if (![...co].some((c) => c.split('/').includes(t))) loi.push(`${o}: soSanh78 thiếu tiêu chí ${t}`);
  for (const x of mang<SoSanh78>(ss)) if (!coChu(x?.band7, 25) || !coChu(x?.band8, 25)) loi.push(`${o}: soSanh78 ${x?.tieuChi}: band7/band8 phải ≥ 25 ký tự`);
}
function kiemLoiViet(o: string, ds: LoiNguoiViet[], loi: string[]) {
  const n = mang(ds).length;
  if (n < 3 || n > 8) loi.push(`${o}: loiNguoiViet cần 3–8 mục (có ${n})`);
  for (const x of mang<LoiNguoiViet>(ds)) if (!coChu(x?.sai, 3) || !coChu(x?.dung, 3) || !coChu(x?.viSao, 10)) loi.push(`${o}: loiNguoiViet thiếu sai/dung/viSao`);
}

// ─── Kiểm thẻ Nói ─────────────────────────────────────────────

/** Trả { loi, nghi } — `loi` chặn ghép vào kho, `nghi` chỉ báo. */
export function kiemTheNoi(t: TheNoiKho): { loi: string[]; nghi: string[] } {
  const loi: string[] = [], nghi: string[] = [];
  const o = t?.id ?? '(không id)';
  if (!/^noi-\d{3}$/.test(String(t?.id ?? ''))) loi.push(`${o}: id phải dạng noi-NNN`);
  if (!(NHOM_NOI as readonly string[]).includes(t?.nhom)) loi.push(`${o}: nhom phải thuộc ${NHOM_NOI.join('|')}`);
  if (!coChu(t?.ten, 5) || !coChu(t?.tenVi, 5) || !coChu(t?.moTa, 20)) loi.push(`${o}: thiếu ten / tenVi / moTa`);
  const tong = (ds: { cau: string[] }[]) => mang<{ cau: string[] }>(ds).reduce((a, x) => a + mang(x?.cau).length, 0);
  const n1 = tong(t?.part1), n3 = tong(t?.part3);
  if (!mang(t?.part1).length || mang(t?.part1).length > 2 || n1 < 4 || n1 > 6) loi.push(`${o}: Part 1 cần 1–2 chủ đề, tổng 4–6 câu (có ${n1})`);
  if (!mang(t?.part3).length || mang(t?.part3).length > 2 || n3 < 4 || n3 > 6) loi.push(`${o}: Part 3 cần 1–2 chủ đề, tổng 4–6 câu (có ${n3})`);
  for (const p of [...mang<{ chuDe: string; cau: string[] }>(t?.part1), ...mang<{ chuDe: string; cau: string[] }>(t?.part3)]) {
    if (!coChu(p?.chuDe, 3)) loi.push(`${o}: chủ đề Part 1/3 thiếu tên`);
    for (const c of mang<string>(p?.cau)) if (!coChu(c, 10) || !/\?$/.test(c.trim())) loi.push(`${o}: câu hỏi phải kết thúc bằng "?" — "${String(c).slice(0, 60)}"`);
  }
  const dong = String(t?.part2?.cueCard ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
  const gach = dong.filter((x) => x.startsWith('• '));
  if (!/^Describe /.test(dong[0] ?? '') || !/\.$/.test(dong[0] ?? '')) loi.push(`${o}: cueCard dòng đầu phải "Describe … ."`);
  if (!dong.some((x) => /^You should say:$/.test(x))) loi.push(`${o}: cueCard thiếu dòng "You should say:"`);
  if (gach.length < 3 || gach.length > 4) loi.push(`${o}: cueCard cần 3–4 dòng "• "`);
  if (!/^and explain /.test(dong[dong.length - 1] ?? '')) loi.push(`${o}: cueCard dòng cuối phải "and explain …"`);
  if (mang(t?.part2?.goiY).length < 3) loi.push(`${o}: part2.goiY cần ≥ 3 mẹo`);
  const nc = mang(t?.part2?.cauChot).length;
  if (nc < 1 || nc > 2) loi.push(`${o}: part2.cauChot cần 1–2 câu`);
  // Bài mẫu
  const mau = mang<MauNoiKho>(t?.mau);
  const cauP1 = new Set(mang<{ cau: string[] }>(t?.part1).flatMap((x) => mang<string>(x?.cau)));
  const cauP3 = new Set(mang<{ cau: string[] }>(t?.part3).flatMap((x) => mang<string>(x?.cau)));
  const p2 = mau.filter((m) => m?.part === 2);
  const p2b7 = p2.filter((m) => soBand(m.band) === 7), p2b8 = p2.filter((m) => soBand(m.band) === 8);
  if (p2b7.length !== 1 || p2b8.length !== 1) loi.push(`${o}: cần đúng 1 bài Part 2 band 7 và 1 bài Part 2 band 8`);
  for (const m of p2) {
    const n = demTu(m.s);
    if (n < 235 || n > 330) loi.push(`${o}: bài Part 2 ${m.band} dài ${n} từ (cần ~250–300, chấp nhận 235–330)`);
    else if (n < 250 || n > 300) nghi.push(`${o}: bài Part 2 ${m.band} dài ${n} từ (đích 250–300)`);
    if (m.cau !== dongDauThe(t)) loi.push(`${o}: bài Part 2 "cau" phải đúng dòng đầu thẻ`);
  }
  const p1 = mau.filter((m) => m?.part === 1), p3 = mau.filter((m) => m?.part === 3);
  if (!p1.some((m) => soBand(m.band) === 8)) loi.push(`${o}: cần ≥ 1 bài Part 1 band 8`);
  if (p3.filter((m) => soBand(m.band) === 8).length < 2) loi.push(`${o}: cần ≥ 2 bài Part 3 band 8`);
  for (const m of p1) { if (!cauP1.has(m.cau)) loi.push(`${o}: bài Part 1 trả lời câu không có trong Part 1`); const n = demTu(m.s); if (n < 30 || n > 110) loi.push(`${o}: bài Part 1 dài ${n} từ (cần 30–110)`); }
  for (const m of p3) { if (!cauP3.has(m.cau)) loi.push(`${o}: bài Part 3 trả lời câu không có trong Part 3`); const n = demTu(m.s); if (n < 70 || n > 190) loi.push(`${o}: bài Part 3 dài ${n} từ (cần 70–190)`); }
  for (const m of mau) {
    if (!coChu(m?.band, 6) || !Number.isFinite(soBand(m.band))) loi.push(`${o}: bài mẫu thiếu nhãn band`);
    const pt = mang<string>(m?.phanTich);
    for (const tc of ['FC', 'LR', 'GRA', 'P']) if (!pt.some((x) => new RegExp(`^\\*\\*${tc}\\b`).test(String(x)))) loi.push(`${o}: bài mẫu Part ${m?.part} ${m?.band}: phanTich thiếu mục **${tc}`);
    if (/[À-ỹ]/.test(String(m?.s).replace(/[éèêëàâîïôûüç]/g, ''))) loi.push(`${o}: bài mẫu Part ${m?.part} lẫn chữ tiếng Việt`);
  }
  kiemSoSanh(o, t?.soSanh78, ['FC', 'LR', 'GRA', 'P'], loi);
  const nt = mang(t?.tuNangBand).length;
  if (nt < 8 || nt > 16) loi.push(`${o}: tuNangBand cần 8–16 mục (có ${nt})`);
  for (const x of mang<{ en: string; vi: string; viDu: string }>(t?.tuNangBand)) if (!coChu(x?.en, 2) || !coChu(x?.vi, 2) || !coChu(x?.viDu, 10)) loi.push(`${o}: tuNangBand thiếu en/vi/viDu`);
  kiemLoiViet(o, t?.loiNguoiViet, loi);
  return { loi, nghi };
}

// ─── Kiểm số liệu Task 1 ──────────────────────────────────────

const soTrong = (s: string): number[] => (String(s ?? '').match(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) ?? []).map((x) => Number(x.replace(/,/g, '')));
const giaTri = (f?: HinhT1): number[] => (f ? [...(f.series ?? []).flatMap((s) => s.values ?? []), ...(f.slices ?? []).map((s) => s.value)] : []).filter((v) => Number.isFinite(v));
const chuHinh = (f?: HinhT1): string => (f ? [f.title, f.note, f.unit, ...(f.categories ?? []), ...(f.series ?? []).map((s) => s.name), ...(f.slices ?? []).map((s) => s.label),
  ...(f.steps ?? []).flatMap((s) => [s.label, s.note]), ...(f.map?.boxes ?? []).map((b) => b.label), ...(f.map?.paths ?? []).map((b) => b.label), ...(f.map?.pins ?? []).map((b) => b.label)].filter(Boolean).join(' ') : '');

/**
 * Số trong bài mẫu Task 1 không khớp dữ liệu. Chấp nhận: số trong dữ liệu (đúng hoặc làm tròn), số có trong chữ của đề/hình
 * (năm, nhóm tuổi), hiệu / tổng / tỉ số / % thay đổi của hai số cùng chuỗi hoặc cùng nhãn (hoặc hai lát một bánh); có "about/around/nearly…" đứng trước ⇒ lệch ≤ 10%.
 * Số nguyên ≤ 12 không kèm % (đếm bước, số nhóm) được bỏ qua.
 */
export function soLechTask1(d: Pick<DeVietKho, 'de' | 'figure' | 'figure2'>, bai: string): number[] {
  const hinh = [d.figure, d.figure2].filter(Boolean) as HinhT1[];
  const tap: number[] = [...soTrong(d.de), ...hinh.flatMap((f) => soTrong(chuHinh(f)))];
  /** % thay đổi chỉ hợp lệ khi bài viết kèm "%"; tỉ số chỉ khi kèm "times". */
  const tapPT: number[] = [], tapLan: number[] = [];
  // Phép so hợp lệ chỉ giữa hai số CÙNG chuỗi (theo thời gian) hoặc CÙNG nhãn (giữa các chuỗi), hoặc hai lát của một bánh.
  const cap = (v: number[]) => {
    for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) {
      if (i === j) continue;
      const a = v[i]!, b = v[j]!;
      tap.push(Math.abs(a - b), Math.round(Math.abs(a - b) * 10) / 10, a + b);
      if (b) { tapLan.push(Math.round((a / b) * 10) / 10); tapPT.push(Math.abs(Math.round(((a - b) / b) * 100))); }
    }
  };
  for (const f of hinh) {
    tap.push(...giaTri(f));
    const ser = (f.series ?? []).map((s) => s.values ?? []);
    for (const v of ser) { cap(v); tap.push(v.reduce((x, y) => x + y, 0)); }
    for (let k = 0; k < (f.categories ?? []).length; k++) { const cot = ser.map((v) => v[k]!).filter((x) => Number.isFinite(x)); cap(cot); tap.push(cot.reduce((x, y) => x + y, 0)); }
    if (f.slices?.length) cap(f.slices.map((s) => s.value));
  }
  const ra: number[] = [];
  const re = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;
  let m: RegExpExecArray | null;
  const s = String(bai ?? '');
  while ((m = re.exec(s))) {
    const n = Number(m[0].replace(/,/g, ''));
    const sau = s.slice(m.index + m[0].length, m.index + m[0].length + 12);
    if (Number.isInteger(n) && n <= 12 && !/^\s*(%|per ?cent|percentage)/i.test(sau)) continue;
    if (/^(st|nd|rd|th)\b/.test(sau)) continue;
    const truoc = s.slice(Math.max(0, m.index - 28), m.index).toLowerCase();
    const rao = /(about|around|approximately|roughly|nearly|almost|just over|just under|close to|over|under|more than|less than|some|slightly|well over|well under|in excess of|exceed)\W*$/.test(truoc) || /(about|around|approximately|roughly|nearly|almost)\s+\S+\s*$/.test(truoc);
    if (/^\s*(%|per ?cent)/i.test(sau) && tapPT.includes(n)) continue;
    if (/^\s*(times|-fold|fold)\b/i.test(sau) && tapLan.includes(n)) continue;
    const ok = tap.some((v) => v === n || Math.round(v) === n || Math.round(v * 10) / 10 === n || (rao && Math.abs(v - n) <= Math.max(1, Math.abs(v) * 0.1)));
    if (!ok) ra.push(n);
  }
  return [...new Set(ra)];
}

/** Số liệu nào của hình được bài nhắc tới (để biết bài có "chọn và báo cáo đặc điểm chính" hay không). */
export function soDuocNhac(d: Pick<DeVietKho, 'figure' | 'figure2'>, bai: string): number {
  const v = new Set([d.figure, d.figure2].flatMap((f) => giaTri(f ?? undefined)));
  return new Set(soTrong(bai).filter((n) => v.has(n))).size;
}

function kiemHinh(o: string, f: HinhT1 | undefined, loi: string[]) {
  if (!f || typeof f !== 'object') { loi.push(`${o}: thiếu hình`); return; }
  if (!['bar', 'line', 'pie', 'table', 'process', 'map'].includes(f.kind)) loi.push(`${o}: figure.kind không hợp lệ`);
  if (!coChu(f.title, 8)) loi.push(`${o}: figure.title thiếu`);
  if (!/tự đặt/i.test(String(f.note ?? ''))) loi.push(`${o}: figure.note phải ghi "Số liệu tự đặt cho bài luyện…"`);
  if (f.kind === 'bar' || f.kind === 'line' || f.kind === 'table') {
    const c = mang<string>(f.categories), s = mang<{ name: string; values: number[] }>(f.series);
    if (c.length < 2 || c.length > 12) loi.push(`${o}: categories cần 2–12 nhãn`);
    if (!s.length || s.length > 8) loi.push(`${o}: series cần 1–8 chuỗi`);
    for (const x of s) {
      if (!coChu(x?.name)) loi.push(`${o}: chuỗi thiếu tên`);
      if (mang(x?.values).length !== c.length || !mang<number>(x?.values).every((v) => typeof v === 'number' && Number.isFinite(v))) loi.push(`${o}: chuỗi "${x?.name}" phải có đúng ${c.length} số`);
    }
    if (!coChu(f.unit)) loi.push(`${o}: thiếu unit`);
  }
  if (f.kind === 'pie') {
    const sl = mang<{ label: string; value: number }>(f.slices);
    if (sl.length < 3 || sl.length > 8) loi.push(`${o}: pie cần 3–8 lát`);
    const tong = sl.reduce((a, x) => a + (Number(x?.value) || 0), 0);
    if (Math.abs(tong - 100) > 0.6) loi.push(`${o}: pie "${f.title}" cộng ra ${tong}, phải = 100`);
  }
  if (f.kind === 'process' && (mang(f.steps).length < 5 || mang(f.steps).length > 14)) loi.push(`${o}: process cần 5–14 bước`);
  if (f.kind === 'map') {
    const mp = f.map;
    if (!mp || !(mp.cols >= 6 && mp.cols <= 24) || !(mp.rows >= 4 && mp.rows <= 18) || mang(mp.boxes).length < 4) loi.push(`${o}: map cần cols 6–24, rows 4–18, ≥ 4 khối`);
    else for (const b of [...mp.boxes, ...(mp.paths ?? [])]) if (b.x < 0 || b.y < 0 || b.x + b.w > mp.cols || b.y + b.h > mp.rows) loi.push(`${o}: khối "${b.label ?? ''}" tràn khỏi lưới bản đồ`);
  }
}

// ─── Kiểm đề Viết ─────────────────────────────────────────────

export function kiemDeViet(d: DeVietKho): { loi: string[]; nghi: string[] } {
  const loi: string[] = [], nghi: string[] = [];
  const o = d?.id ?? '(không id)';
  const t1 = d?.task === 1;
  if (!(d?.task === 1 || d?.task === 2)) loi.push(`${o}: task phải 1 | 2`);
  if (!new RegExp(`^viet${d?.task}-\\d{3}$`).test(String(d?.id ?? ''))) loi.push(`${o}: id phải dạng viet${d?.task}-NNN`);
  if (!((t1 ? DANG_T1 : DANG_T2) as readonly string[]).includes(d?.dang)) loi.push(`${o}: dang không hợp lệ cho Task ${d?.task}`);
  if (!coChu(d?.chuDe, 3) || !coChu(d?.ten, 8) || !coChu(d?.deVi, 20)) loi.push(`${o}: thiếu chuDe / ten / deVi`);
  const de = String(d?.de ?? '');
  if (t1) {
    if (!de.includes('Summarise the information by selecting and reporting the main features, and make comparisons where relevant.')) loi.push(`${o}: đề Task 1 thiếu câu lệnh chuẩn "Summarise the information…"`);
    if (!/Write at least 150 words\.$/.test(de.trim())) loi.push(`${o}: đề Task 1 phải kết thúc "Write at least 150 words."`);
    kiemHinh(o, d.figure, loi);
    const can2 = d.dang === 'mixed' || d.dang === 'map';
    if (can2) kiemHinh(`${o}/figure2`, d.figure2, loi);
    else if (d.figure2 && !['pie', 'table'].includes(d.dang)) loi.push(`${o}: dạng ${d.dang} không dùng figure2`);
    if (d.dang !== 'mixed' && d.figure && d.dang !== d.figure.kind) loi.push(`${o}: dang ${d.dang} nhưng figure.kind = ${d.figure.kind}`);
    if (d.dang === 'mixed' && d.figure && d.figure2 && d.figure.kind === d.figure2.kind) loi.push(`${o}: mixed phải là HAI loại hình khác nhau`);
    if (!coChu(d.moTaSo, 40)) loi.push(`${o}: Task 1 thiếu moTaSo (số liệu dạng chữ)`);
  } else {
    if (!/Write at least 250 words\.$/.test(de.trim())) loi.push(`${o}: đề Task 2 phải kết thúc "Write at least 250 words."`);
    if (!de.includes('Give reasons for your answer and include any relevant examples from your own knowledge or experience.')) loi.push(`${o}: đề Task 2 thiếu câu "Give reasons for your answer…"`);
    if (d.figure || d.figure2) loi.push(`${o}: Task 2 không có hình`);
  }
  const nd = mang(d?.danY).length;
  if (nd < 3 || nd > 7) loi.push(`${o}: danY cần 3–7 đoạn`);
  const ntv = mang(d?.tuVung).length;
  if (ntv < 8 || ntv > 16) loi.push(`${o}: tuVung cần 8–16 mục (có ${ntv})`);
  const mau = mang<MauViet>(d?.mau);
  const b7 = mau.filter((m) => soBand(m?.band) === 7), b8 = mau.filter((m) => soBand(m?.band) === 8);
  if (mau.length !== 2 || b7.length !== 1 || b8.length !== 1) loi.push(`${o}: cần đúng 2 bài mẫu: band 7 + band 8`);
  const tcTa = t1 ? 'TA' : 'TR';
  for (const m of mau) {
    const n = demTu(m?.s);
    const [min, max] = t1 ? [150, 235] : [250, 360];
    if (n < min || n > max) loi.push(`${o}: bài ${m?.band} dài ${n} từ (cần ${min}–${max})`);
    if (String(m?.s ?? '').split(/\n\s*\n/).filter((x) => x.trim()).length < (t1 ? 3 : 4)) loi.push(`${o}: bài ${m?.band} cần ≥ ${t1 ? 3 : 4} đoạn (cách nhau bằng dòng trống)`);
    const nx = mang<string>(m?.nhanXet);
    for (const tc of [tcTa, 'CC', 'LR', 'GRA']) if (!nx.some((x) => new RegExp(`^\\*\\*${tc}\\b`).test(String(x)))) loi.push(`${o}: bài ${m?.band}: nhanXet thiếu mục **${tc}`);
    if (t1) {
      const lech = soLechTask1(d, m.s);
      if (lech.length) loi.push(`${o}: bài ${m.band} có số KHÔNG khớp dữ liệu hình: ${lech.join(', ')}`);
      if (d.dang !== 'process' && d.dang !== 'map' && soDuocNhac(d, m.s) < 4) loi.push(`${o}: bài ${m.band} nhắc < 4 số liệu của hình — chưa báo cáo đặc điểm chính`);
      if (/^(In conclusion|To conclude)/m.test(m.s)) nghi.push(`${o}: bài ${m.band} Task 1 có "In conclusion" — Task 1 dùng overview, không kết luận`);
    }
  }
  kiemSoSanh(o, d?.soSanh78, [tcTa, 'CC', 'LR', 'GRA'], loi);
  kiemLoiViet(o, d?.loiNguoiViet, loi);
  return { loi, nghi };
}

// ─── Kho: chống trùng + đổi sang kịch bản giám khảo ───────────

/** Ngưỡng độ giống (Jaccard từ nội dung) coi là trùng đề. */
export const NGUONG_TRUNG = { noi: 0.6, viet: 0.55 };

export function trungTrongKho(the: TheNoiKho[], viet: DeVietKho[], ngoai: { noi: { id: string; text: string }[]; viet: { id: string; text: string }[] } = { noi: [], viet: [] }) {
  const noi = capTrung([...the.map((t) => ({ id: t.id, text: dongDauThe(t) })), ...ngoai.noi], NGUONG_TRUNG.noi);
  const v = capTrung([...viet.map((d) => ({ id: d.id, text: loiDeChinh(d) })), ...ngoai.viet], NGUONG_TRUNG.viet);
  // Chỉ báo cặp có ít nhất một đề của kho (cặp ngoài–ngoài không phải việc của kho).
  const cuaKho = new Set([...the.map((t) => t.id), ...viet.map((d) => d.id)]);
  return [...noi, ...v].filter((c) => cuaKho.has(c.a) || cuaKho.has(c.b));
}

export const CAP_NOI_KHO = 'IELTS-NOI-KHO';
/** id kịch bản giám khảo của thẻ (noi-007 ⇒ ielts-noi-kho-007). */
export const idDeNoiKho = (theId: string): string => `ielts-noi-kho-${theId.replace(/^noi-/, '')}`;

/** Thẻ kho ⇒ kịch bản giám khảo AI (Part 1–2–3), chấm bằng máy chấm Speaking của web như đề phòng thi. */
export function deNoiTuThe(t: TheNoiKho): DeNoi {
  const so = Number(t.id.replace(/^noi-/, '')) || 0;
  const d = deNoiIelts(so, 'kho đề', { moTa: t.moTa, phut: 13, part1: t.part1, part2: t.part2, part3: t.part3 }, t.id);
  return {
    ...d, id: idDeNoiKho(t.id), cap: CAP_NOI_KHO, thuTu: so,
    ten: `Kho đề Nói · ${t.ten}`.slice(0, 120),
    moTa: `Giám khảo AI hỏi đủ Part 1–2–3 theo thẻ kho "${t.ten}". ${t.moTa}`.slice(0, 300),
  };
}

/** Tóm tắt cho danh mục (không bài mẫu). */
export function tomTatThe(t: TheNoiKho) {
  return { id: t.id, nhom: t.nhom, ten: t.ten, tenVi: t.tenVi, moTa: t.moTa, cueCard: dongDauThe(t), deNoiId: idDeNoiKho(t.id) };
}
export function tomTatDeViet(d: DeVietKho) {
  return { id: d.id, task: d.task, dang: d.dang, tenDang: TEN_DANG_VIET[d.dang] ?? d.dang, chuDe: d.chuDe, ten: d.ten, cauHoi: loiDeChinh(d).slice(0, 240) };
}
