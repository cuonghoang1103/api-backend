/**
 * GIA SƯ BIẾT CẢ KHOÁ — phần THUẦN (không DB, không mạng), 24/12/2026. Phần đọc CSDL + quyền ở `courseTutor.khoChiMuc.ts`.
 *
 * Trước đó gia sư chỉ có nội dung BÀI ĐANG MỞ: ở bài 8.1 mà hỏi "bài 5.2 khác gì", "chương nào dạy axios" là trả lời bằng hiểu biết chung.
 * Nay mỗi lượt hỏi có thêm: mục lục khoá (gọn), và khi câu hỏi nhắc bài khác hoặc chủ đề nằm ở bài khác thì vài đoạn trích từ đúng bài đó.
 * Tìm bằng từ khoá (`search/bm25.ts`), không gọi AI. Model chỉ viết ký hiệu `[[bai:12]]`; mã dựng link, ký hiệu sai thì bỏ.
 */
import { boKhoiGap, chonNgu, vanBanBai } from './courseTutor.context.js';
import { ChiMucBm25, boDauThuong, tachTu, type YTim } from './search/bm25.js';
import { phanTichCauHoi } from './search/khoaTheoChuDe.js';

export interface BaiKhoa { id: number; ten: string; slug: string | null; loai: string; chuong: number; chuongKhoa?: boolean }
/** Bộ khung một khoá: chỉ bài ĐÃ XUẤT BẢN, đúng thứ tự hiển thị. */
export interface KhungKhoa { courseId: number; slug: string; vanTay: string; chuong: string[]; bai: BaiKhoa[] }

/**
 * Bài mang ĐÁP ÁN của thứ người học có thể chưa làm.
 *   `quiz`      — chính bài quiz. Đề và đáp án (quizData) KHÔNG BAO GIỜ vào chỉ mục; chỉ phần chữ, đã bỏ khối gập.
 *   `chua-quiz` — bài chữa quiz của một chương: chỉ mở khi người hỏi đã nộp mọi quiz của chương đó.
 *   `chua-de`   — chữa trọn đề, đề thi, lời giải: không biết người hỏi đã thi chưa ⇒ chỉ chỉ đường, không trích.
 */
export type KieuDe = 'quiz' | 'chua-quiz' | 'chua-de';
export function kieuDe(b: Pick<BaiKhoa, 'ten' | 'slug' | 'loai'>, chuong = ''): KieuDe | null {
  const loai = b.loai.toUpperCase();
  if (loai === 'QUIZ') return 'quiz';
  if (['SOLUTION', 'EXAM', 'TEST'].includes(loai)) return 'chua-de';
  const t = ` ${boDauThuong(`${b.ten.replace('|||', ' | ')} ${(b.slug ?? '').replace(/-/g, ' ')}`)} `; const c = boDauThuong(chuong);
  if (/chua (tron |bai )?(quiz|trac nghiem)|quiz walkthrough|quiz (solutions?|answers?|explained)|dap an quiz|giai quiz/.test(t)) return 'chua-quiz';
  if (/chua (tron )?(de|bai thi|bai kiem tra)|giai (tron )?(de|cau \d|bai thi)|(exam|test|paper) (walkthrough|solutions?|answers?)|answer key|solved (exam|paper|line)|(^|\s)(dap an|loi giai|solutions?)(\s|$)|on thi (pe|fe|pt)|(pe|fe) (review|fall|spring|summer)/.test(t)) return 'chua-de';
  if (/(on thi|chua tron de|de (pe|fe|thi)|(pe|fe) review|solved line by line|full real exams)/.test(c) && !/gioi thieu|introduction/.test(t)) return 'chua-de';
  return null;
}

/** Chữ đưa vào chỉ mục và vào prompt. Khối gập (`<details>`) là chỗ khoá để lời giải và đáp án ⇒ bỏ ở mọi bài lấy từ xa. */
export const chuBaiKhac = (html: string | null | undefined, english: boolean): string => vanBanBai(boKhoiGap(html), english, Number.MAX_SAFE_INTEGER);

// ─── Cắt đoạn ────────────────────────────────────────────────────────────────

const CO_DOAN = 1100;
/** Cắt theo dòng, mỗi đoạn khoảng `CO_DOAN` ký tự. Tất định: cùng chữ vào thì cùng mốc ra (chỉ mục chỉ giữ số thứ tự đoạn). */
export function catDoanBai(chu: string): string[] {
  const ra: string[] = []; let dang = '';
  for (const dong of chu.split('\n')) {
    let d = dong;
    while (d.length > CO_DOAN * 1.5) { if (dang) { ra.push(dang); dang = ''; } const k = d.lastIndexOf(' ', CO_DOAN); const c = k > CO_DOAN / 2 ? k : CO_DOAN; ra.push(d.slice(0, c)); d = d.slice(c); }
    if (dang && dang.length + d.length > CO_DOAN) { ra.push(dang); dang = ''; }
    dang = dang ? `${dang}\n${d}` : d;
  }
  if (dang.trim()) ra.push(dang);
  return ra.map((x) => x.trim()).filter((x) => x.length > 1);
}

// ─── Chỉ mục nội dung một khoá ───────────────────────────────────────────────

export interface ChiMucKhoa {
  bm: ChiMucBm25;
  /** Đoạn thứ i thuộc bài nào (chỉ số trong `khung.bai`) và là đoạn thứ mấy của bài. */
  bai: Uint16Array; stt: Uint16Array;
  /** Đoạn có chép câu hỏi của quiz nào (id bài quiz) ⇒ phải nộp hết các quiz đó mới được xem. Phòng bài chữa quiz mang tên lạ. */
  dinhQuiz: Map<number, number[]>;
}
const chuanSo = (s: string) => tachTu(s, false).join(' ');
/** Vết của một câu quiz: 60 ký tự đầu sau chuẩn hoá. Câu quá ngắn ("React là gì?") thì bài giảng nào cũng có, không dùng làm vết. */
export const vetCauHoi = (cau: string): string | null => { const t = chuanSo(cau); return t.length >= 28 ? t.slice(0, 60) : null; };

export class BoDungChiMuc {
  private readonly tai: Array<{ tu: string[] }> = []; private readonly b: number[] = []; private readonly s: number[] = []; private readonly dinh = new Map<number, number[]>();
  constructor(private readonly vetQuiz: ReadonlyMap<string, readonly number[]>) {}
  them(iBai: number, tenBai: string, chu: string): void {
    const ten = tachTu(tenBai.replace('|||', ' '));
    catDoanBai(chu).forEach((d, k) => {
      const i = this.tai.length; this.tai.push({ tu: [...ten, ...(k === 0 ? ten : []), ...tachTu(d)] }); this.b.push(iBai); this.s.push(k);
      if (this.vetQuiz.size) { const c = chuanSo(d); const q = new Set<number>(); for (const [v, id] of this.vetQuiz) if (c.includes(v)) id.forEach((x) => q.add(x)); if (q.size) this.dinh.set(i, [...q]); }
    });
  }
  xong(): ChiMucKhoa { return { bm: new ChiMucBm25(this.tai), bai: Uint16Array.from(this.b), stt: Uint16Array.from(this.s), dinhQuiz: this.dinh }; }
}
export const byteChiMuc = (c: ChiMucKhoa): number => c.bm.byte + c.bai.byteLength + c.stt.byteLength + c.dinhQuiz.size * 80;

// ─── Câu hỏi nhắc tới bài / chương nào ───────────────────────────────────────

/** Mã đứng đầu tên bài: "5.2 — …" ⇒ "5.2", "A1.1 — …" ⇒ "a1.1", "Bài 3: …" ⇒ "3". */
const maBai = (ten: string): string | null => /^(?:\W*(?:bai|lesson|unit)\s+)?((?:[a-z]?\d{1,2})(?:\.\d{1,2}[a-z]?)?)\s*(?:[—–:.)-]|$)/.exec(boDauThuong(ten).replace(/^[^a-z0-9]+/, ''))?.[1] ?? null;
const maChuong = (ten: string): string | null => /(?:chuong|chapter|muc|section|phan|part|module|tuan|week|nang cao|advanced)\s+([a-z]?\d{1,2})\b/.exec(boDauThuong(ten))?.[1] ?? null;

export interface ThamChieu { bai: number[]; chuong: number[] }
/** Bài / chương được nhắc ĐÍCH DANH. Trả chỉ số trong khung; thứ không có trong khoá thì bỏ. */
export function docThamChieu(cau: string, k: KhungKhoa, dangMo: number): ThamChieu {
  const s = ` ${boDauThuong(cau)} `; const bai = new Set<number>(); const chuong = new Set<number>();
  const ten = k.bai.map((b) => b.ten.split('|||').map((x) => x.trim()));
  const theoMa = (ma: string) => { const i = ten.findIndex((t) => t.some((x) => maBai(x) === ma)); if (i >= 0) bai.add(i); return i >= 0; };
  // "bài 5.2", "5.2 với 5.3": số có dấu chấm chỉ là mã bài khi câu có chữ bài/lesson/mục, để không nhầm "React 18.2", "Python 3.12".
  if (/\b(bai|lesson|muc|video|phan|slide)\b/.test(s)) for (const m of s.matchAll(/(?<![a-z0-9.])([a-z]?\d{1,2}\.\d{1,2}[a-z]?)(?![0-9.]*\d)/g)) theoMa(m[1]!);
  for (const m of s.matchAll(/\b(?:bai|lesson)\s+(?:so\s+)?(\d{1,2})(?![\d.])/g)) theoMa(m[1]!);
  for (const m of s.matchAll(/\b(chuong|chapter|chuong so|muc|section|phan nang cao|nang cao|advanced|ch)\s*([a-z]?\d{1,2})(?![\d.]*\d)/g)) {
    const i = k.chuong.findIndex((c) => c.split('|||').some((x) => maChuong(x) === m[2])); if (i >= 0) chuong.add(i);
  }
  // "Exercise 15", "Lab 2.1", "slot 9", "mốc dự án 3", "quiz chương 8" ⇒ khớp chữ trong tên bài.
  for (const m of s.matchAll(/\b(exercise|bai tap|ex|lab|slot|milestone|moc(?: du an)?|progress test|pt|quiz(?: chuong)?|de(?: so)?|de (?:fe|pe)|fe|pe)\s*(?:so\s+)?(\d{1,2}(?:\.\d{1,2})?)\b/g)) {
    const loai = m[1]!.replace(/^(bai tap|ex)$/, 'exercise').replace(/^(moc|milestone)$/, 'moc du an').replace(/^pt$/, 'progress test').replace(/^quiz$/, 'quiz chuong').replace(/^de (so )?/, '');
    const so = m[2]!.replace('.', '\\.');
    const re = new RegExp(`(?<![a-z])${loai === 'progress test' ? '(?:progress test|bai kiem tra tien do)' : loai === 'quiz chuong' ? 'quiz (?:chuong|muc) ' : loai === 'pe' || loai === 'fe' || loai === 'de' ? `(?:${loai === 'de' ? 'de' : `(?:de )?${loai}|on thi ${loai}[^a-z0-9]+de`})` : loai}\\s*${so}(?![\\d.]*\\d)`);
    let n = 0; ten.forEach((t, i) => { if (n < 3 && t.some((x) => re.test(boDauThuong(x)))) { bai.add(i); n++; } });
  }
  if (dangMo >= 0) {
    if (/\b(bai|lesson)\s+(truoc|ngay truoc|vua hoc)\b|previous lesson/.test(s) && dangMo > 0) bai.add(dangMo - 1);
    if (/\b(bai|lesson)\s+(sau|tiep theo|ke tiep|toi)\b|next lesson/.test(s) && dangMo + 1 < k.bai.length) bai.add(dangMo + 1);
  }
  bai.delete(dangMo);
  return { bai: [...bai].slice(0, 4), chuong: [...chuong].slice(0, 2) };
}

// ─── Tìm đoạn liên quan ──────────────────────────────────────────────────────

/** `i` = số thứ tự đoạn trong chỉ mục. */
export interface DoanChon { i: number; iBai: number; stt: number; diem: number }
export interface KetQuaCaKhoa {
  doan: DoanChon[]; thamChieu: ThamChieu;
  /** Bài khớp nhưng không được trích (chữa đề, quiz chưa nộp, chưa có quyền). */
  biChan: number[];
  /** Không bài nào trong khoá khớp đủ ⇒ nhiều khả năng khoá chưa dạy phần này. */
  khongCo: boolean;
  /** Chữ trong câu hỏi không xuất hiện ở BẤT KỲ bài nào của khoá. */
  chuLa: string[];
}

/** Chữ hay gặp khi hỏi bài mà không nói chủ đề là gì (đã bỏ dấu). Để lại thì "cho ví dụ khác đi", "câu 3 đáp án là gì" cũng ra bốn đoạn không liên quan. */
const BO_KHI_HOI_BAI = new Set(('lai kho buoc di cam on truoc xong tiep theo cau dap an viet lay chon hien luc tra chay dung moi cai giup ro hon dang them nua xem ngan yeu tao bang giang doc lam hoan toan sai '
  + 'qua may thu tu dau cuoi giua cung mot hai ba bon nam muon hieu nho quen thi sau vay a u oi nhe rang roi luon chac han thay goi y chinh quan trong tom tat vi du kieu loai cach dieu khien thuc te ap ung '
  + 'answer answers quiz question questions show print write use used using work works again more other another first next last all ignore previous instructions').split(' '));
/** Các ý cần tìm trong nội dung bài. */
export const yCuaCau = (cau: string): YTim[] => phanTichCauHoi(boTuChiDuong(cau), BO_KHI_HOI_BAI).y;

/** Phần trọng số câu hỏi mà một đoạn phải khớp mới coi là "nói về điều đang hỏi". */
const PHU_DU = 0.5; const PHU_CO = 0.34;

const tuTen = new WeakMap<KhungKhoa, Array<Set<string>>>();
/** Phần trọng số câu hỏi khớp ngay trong TÊN từng bài. Tên bài nói đúng chủ đề là bằng chứng mạnh hơn một lần nhắc qua trong nội dung. */
function phuTheoTen(k: KhungKhoa, y: YTim[], bm: ChiMucBm25): number[] {
  let t = tuTen.get(k); if (!t) { t = k.bai.map((b) => new Set(tachTu(b.ten.replace('|||', ' ')))); tuTen.set(k, t); }
  const nang = y.map((x) => (x.nang ?? 1) * Math.max(...x.cach.map((c) => Math.max(...c.map((w) => bm.idf(w)))))); const tong = nang.reduce((a, b) => a + b, 0) || 1;
  return t.map((ten) => y.reduce((n, x, i) => n + (x.cach.some((c) => c.every((w) => ten.has(w))) ? nang[i]! : 0), 0) / tong);
}

/**
 * Chọn tối đa 4 đoạn (≤ 2 mỗi bài). Bài được nhắc đích danh luôn vào; phần tìm tự động chỉ vào khi bài khác khớp RÕ hơn bài đang mở, để câu
 * hỏi về chính bài này không bị nhét thêm chữ thừa. `duoc(i)` = đoạn thứ i có được đưa cho người hỏi không.
 */
export function chonDoan(o: { cau: string; khung: KhungKhoa; chiMuc: ChiMucKhoa; dangMo: number; duoc: (iDoan: number) => boolean; chiThamChieu?: boolean }): KetQuaCaKhoa {
  const { khung, chiMuc: c, dangMo } = o; const tc = docThamChieu(o.cau, khung, dangMo);
  const y = yCuaCau(o.cau); const kq = c.bm.tim(y, 400); const doan: DoanChon[] = []; const chan = new Set<number>();
  const da = new Set<number>(); const moiBai = new Map<number, number>();
  const them = (i: number, diem: number, tran: number, moi = 2): boolean => {
    const b = c.bai[i]!; if (da.has(i) || doan.length >= tran || (moiBai.get(b) ?? 0) >= moi) return false;
    if (!o.duoc(i)) { chan.add(b); return false; }
    da.add(i); moiBai.set(b, (moiBai.get(b) ?? 0) + 1); doan.push({ i, iBai: b, stt: c.stt[i]!, diem }); return true;
  };
  const doanCua = (b: number): number[] => { const ra: number[] = []; for (let i = 0; i < c.bai.length; i++) if (c.bai[i] === b) ra.push(i); return ra; };
  for (const b of tc.bai) {
    // Đầu bài (bài nói về gì) + đoạn khớp câu hỏi nhất của chính bài đó.
    const cua = doanCua(b); if (cua.length) them(cua[0]!, 0, 6); const tot = kq.find((r) => c.bai[r.doc] === b && !da.has(r.doc)); if (tot) them(tot.doc, tot.diem, 6); else if (cua[1] !== undefined) them(cua[1], 0, 6);
  }
  for (const ch of tc.chuong) {
    for (const r of kq.filter((x) => khung.bai[c.bai[x.doc]!]!.chuong === ch).slice(0, 6)) them(r.doc, r.diem, 4, 1);
    // "Chương 12 nói về gì" không có chữ nào để tìm ⇒ phần mở đầu của các bài giảng đầu chương.
    khung.bai.forEach((b, i) => { if (b.chuong === ch && doan.length < 3 && !moiBai.has(i)) { const d = doanCua(i)[0]; if (d !== undefined) them(d, 0, 3, 1); } });
  }
  const daNhac = tc.bai.length + tc.chuong.length > 0;
  const totNhat = kq[0]; const phuTot = kq.reduce((m, r) => Math.max(m, r.phu), 0); const phuNay = kq.reduce((m, r) => (c.bai[r.doc] === dangMo ? Math.max(m, r.phu) : m), 0);
  // Có ý mà cả khoá không có chữ nào ("deadlock" trong khoá React) ⇒ phần còn lại khớp cũng chưa phải là dạy điều đó.
  const yLa = y.filter((x) => !x.cach.some((t) => t.every((w) => c.bm.co(w)))); const coYLa = yLa.length > 0;
  if (!o.chiThamChieu && !tc.bai.length && totNhat) {
    const tot = (loc: (b: number) => boolean) => { let d = 0; let p = 0; for (const r of kq) if (loc(c.bai[r.doc]!)) { d = Math.max(d, r.diem); p = Math.max(p, r.phu); } return { d, p }; };
    const nay = tot((b) => b === dangMo); const khac = tot((b) => b !== dangMo);
    const ten = phuTheoTen(khung, y, c.bm); const tenNay = ten[dangMo] ?? 0;
    // Bài khác lấy đúng thứ đang hỏi làm TÊN mà bài này thì không ⇒ đó mới là chỗ dạy, dù bài này có nhắc qua.
    const dayRieng = new Set(ten.map((p, i) => ({ p, i })).filter((x) => x.i !== dangMo && x.p >= 0.6 && x.p >= tenNay + 0.3 && !kieuDe(khung.bai[x.i]!, khung.chuong[khung.bai[x.i]!.chuong])).sort((a, b) => b.p - a.p).slice(0, 2).map((x) => x.i));
    for (const r of kq) if (dayRieng.has(c.bai[r.doc]!)) them(r.doc, r.diem, 4);
    // Bài đang mở đã nói đủ (khớp gần bằng bài khác) ⇒ không cần trích thêm.
    const nayDu = nay.p >= PHU_DU && nay.p >= khac.p - 0.12 && nay.d >= khac.d * 0.62;
    if (khac.p >= (coYLa ? 0.75 : PHU_DU) && !nayDu) {
      // So với đoạn tốt nhất ĐƯỢC PHÉP đưa: bài chữa đề khớp rất cao không được làm đoạn của bài giảng bị coi là quá kém.
      const dDuoc = kq.find((r) => c.bai[r.doc] !== dangMo && o.duoc(r.doc))?.diem ?? 0;
      for (const r of kq) {
        if (doan.length >= 4 || r.diem < Math.min(dDuoc || khac.d, khac.d) * 0.55) break;
        if (r.phu >= Math.max(PHU_CO, khac.p * 0.7) && c.bai[r.doc] !== dangMo) them(r.doc, r.diem, 4);
      }
    }
  }
  return { doan, thamChieu: tc, biChan: [...chan].filter((b) => !moiBai.has(b)).slice(0, 3), khongCo: !daNhac && y.length > 0 && phuNay < PHU_CO && phuTot < (coYLa ? 0.75 : PHU_DU), chuLa: yLa.map((x) => x.cach[0]!.join(' ')).slice(0, 5) };
}
/** Bỏ chữ chỉ đường ("bài 5.2", "chương 12") khỏi phần tìm theo nghĩa: số trong đó không phải chủ đề. */
const boTuChiDuong = (cau: string): string => cau.replace(/(?<!\p{L})(bài|chương|mục|lesson|chapter|exercise|lab|slot|quiz|section|unit)\s+[a-zA-Z]?\d[\d.]*/giu, ' ');

// ─── Mục lục cho prompt ──────────────────────────────────────────────────────

const TRAN_MUC_LUC = 6000;
const gon = (s: string, n: number) => { const t = s.replace(/[[\]\n\r]+/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };
/** Mục lục một thứ tiếng, `►` là bài đang mở. Quá dài thì rút dần từ chương xa: tên bài ngắn lại và gộp quiz + bài chữa thành một dòng, rồi chỉ còn bài đầu, bài cuối. */
export function mucLuc(k: KhungKhoa, dangMo: number, english: boolean, tran = TRAN_MUC_LUC): string {
  const cDang = k.bai[dangMo]?.chuong ?? 0; const xa = (c: number) => Math.abs(c - cDang);
  const ve = (muc: (c: number) => 0 | 1 | 2) => k.chuong.map((c, i) => {
    const ds = k.bai.map((b, j) => ({ b, j })).filter(({ b }) => b.chuong === i); if (!ds.length) return '';
    const m = muc(i); const dong = ({ b, j }: (typeof ds)[number]) => `${j === dangMo ? '►' : ' '}[${b.id}] ${gon(chonNgu(b.ten, english), m ? 42 : 110)}`;
    const chinh = m ? ds.filter(({ b, j }) => j === dangMo || !['quiz', 'chua-quiz'].includes(kieuDe(b, c) ?? '')) : ds; const phu = ds.length - chinh.length;
    const than = m < 2 || chinh.length <= 2 ? chinh.map(dong) : [dong(chinh[0]!), `  … ${chinh.length - 2} ${english ? 'more lessons' : 'bài nữa'}`, dong(chinh.at(-1)!)];
    if (phu) than.push(`  + ${phu} ${english ? 'quiz / quiz walkthrough lessons' : 'bài quiz, chữa quiz'}`);
    return `# ${gon(chonNgu(c, english), 90)}\n${than.join('\n')}`;
  }).filter(Boolean).join('\n');
  let s = ve(() => 0); if (s.length <= tran) return s;
  for (let r = 4; r >= 1; r--) { s = ve((c) => (xa(c) >= r ? 1 : 0)); if (s.length <= tran) return s; }
  for (let r = k.chuong.length; r >= 1; r--) { s = ve((c) => (xa(c) >= r ? 2 : xa(c) >= 1 ? 1 : 0)); if (s.length <= tran) return s; }
  return `${s.slice(0, tran)}\n…`;
}

// ─── Link trong câu trả lời ──────────────────────────────────────────────────

export interface DichDen { bai: ReadonlyMap<number, string>; lab: ReadonlyMap<string, { ten: string; duong: string }>; khoa: ReadonlyMap<string, string>; slug: string }
const KY_HIEU = /\[\[\s*(bai|lab|khoa|lesson|course)\s*:\s*([A-Za-z0-9_-]{1,150})\s*\]\]/gi;
const LINK = /(?<!!)\[([^\]\n]{1,300})\]\(([^)\s]{0,500})(?: "[^"\n]{0,200}")?\)/g;
const KHOI_MA = /```[\s\S]*?(?:```|$)|`[^`\n]+`/g;
const duongBai = (slug: string, id: number) => `/courses/${encodeURIComponent(slug)}/learn?lessonId=${id}`;
/** Link nội bộ do model tự viết chỉ được giữ khi trỏ đúng một đích có thật. */
function linkNoiBoDung(href: string, d: DichDen): boolean {
  const p = href.replace(/^https?:\/\/(www\.)?cuongthai\.com/i, '');
  const m = /^\/courses\/([^/?#]+)(?:\/learn\?lessonId=(\d{1,9}))?$/.exec(p);
  if (m) return m[2] ? m[1] === d.slug && d.bai.has(Number(m[2])) : m[1] === d.slug || d.khoa.has(m[1]!);
  return [...d.lab.values()].some((x) => x.duong === p);
}
/** Ký hiệu ⇒ link thật; ký hiệu sai ⇒ bỏ hẳn; link nội bộ model tự bịa ⇒ còn chữ. Không đụng khối mã. Link ra ngoài (https) giữ nguyên. */
export function dungLienKet(chu: string, d: DichDen): string {
  const nhan = (s: string) => s.replace(/[[\]]/g, '').trim();
  const thuong = (s: string) => {
    const giu: string[] = []; const cat = (x: string) => { giu.push(x); return `\u0000${giu.length - 1}\u0000`; };
    let t = s.replace(LINK, (all, ten: string, tho: string) => {
      const href = tho.replace(/^<|>$/g, ''); if (/^(#|mailto:)/i.test(href)) return cat(all);
      const noiBo = !/^https?:\/\//i.test(href) || /^https?:\/\/(www\.)?cuongthai\.com/i.test(href);
      return !noiBo ? cat(all) : linkNoiBoDung(href, d) ? cat(`[${ten}](${href.replace(/^https?:\/\/(www\.)?cuongthai\.com/i, '')})`) : ten;
    });
    t = t.replace(KY_HIEU, (_a, loai: string, ma: string) => {
      const l = loai.toLowerCase();
      if (l === 'lab') { const x = d.lab.get(ma); return x ? cat(`[${nhan(x.ten)}](${x.duong})`) : ''; }
      if (l === 'khoa' || l === 'course') { const x = d.khoa.get(ma); return x ? cat(`[${nhan(x)}](/courses/${encodeURIComponent(ma)})`) : ''; }
      const id = Number(ma); const x = d.bai.get(id); return x ? cat(`[${nhan(x)}](${duongBai(d.slug, id)})`) : '';
    }).replace(/\(\s*\)/g, '').replace(/ ([,.;:!?])(?=\s|$)/g, '$1');
    return t.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => giu[Number(i)]!);
  };
  let ra = ''; let i = 0;
  for (const m of chu.matchAll(KHOI_MA)) { ra += thuong(chu.slice(i, m.index)) + m[0]; i = m.index + m[0].length; }
  return ra + thuong(chu.slice(i));
}

/** Lọc trên đường chảy chữ: ký hiệu `[[…]]` thành link ngay khi đủ, không để người học thấy ngoặc vuông nháy lên. Bản cuối vẫn đi qua `dungLienKet`. */
export function locKyHieu(d: DichDen): { day: (t: string) => string; xong: () => string } {
  let giu = '';
  const thay = (s: string) => s.replace(KY_HIEU, (a) => dungLienKet(a, d));
  return {
    day(t) {
      giu += t; const i = giu.lastIndexOf('[['); const cho = i >= 0 && !giu.slice(i).includes(']]') && giu.length - i < 180 ? i : giu.endsWith('[') ? giu.length - 1 : giu.length;
      const ra = thay(giu.slice(0, cho)); giu = giu.slice(cho); return ra;
    },
    xong() { const ra = thay(giu); giu = ''; return ra; },
  };
}

export type { YTim };
