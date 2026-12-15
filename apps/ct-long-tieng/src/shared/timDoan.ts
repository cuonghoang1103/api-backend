/**
 * L5 — HỎI BẰNG LỜI trên CHỈ MỤC HIỂU VIDEO (L1, `shared/hieuVideo.ts`): "cắt đoạn nói về Docker", "chỗ nào tôi nói
 * hỏng", "làm bản 60 s hay nhất", "đoạn có chữ 'docker build' trên màn hình", "chỗ tôi cười".
 *
 * Tìm CỤC BỘ, miễn phí, không model: chuẩn hoá tiếng Việt (bỏ dấu, đ→d), tách âm tiết + ghép cặp liền kề (bigram — "máy
 * ảo" là một ý), vài nhóm khái niệm nhỏ (docker ↔ container, máy ảo ↔ VM…), BM25 trên câu nói + chữ OCR + nhãn cảnh.
 * Câu khớp gom thành ĐOẠN TRỌN Ý (nối câu liền kề, kéo thêm câu trước/sau khi câu chưa hết ý), mép đoạn luôn nằm ở khe
 * giữa hai câu ⇒ không cắt giữa từ. Bản "N giây hay nhất": quy hoạch động trên các câu (điểm highlight L1 + chủ đề nếu
 * có, thưởng liền mạch, phạt câu cụt) tới đúng N ± 2 s.
 *
 * Embedding cục bộ: CHƯA dùng — đo trên chỉ mục thật (test `timDoan.test.ts`) BM25 + nhóm khái niệm đủ cho câu hỏi theo
 * chủ đề; chỗ thiếu thật là câu hỏi diễn ý không trùng chữ nào ("đoạn so sánh hai cách") — ghi trong báo cáo L5.
 *
 * Thuần (không DOM / node) ⇒ chạy được ở renderer, main, test. Không sửa dự án: chỉ trả danh sách đoạn (giây NGUỒN).
 */
import { duDoanHighlight, mmss, type CauHieu, type ChiMucVideo, type NgapHieu } from './hieuVideo';

// ── Chuẩn hoá ─────────────────────────────────────────────────────────────────

/** Chữ thường, bỏ dấu tiếng Việt, đ → d. */
export const boDau = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();

/** Gốc từ tiếng Anh thô (âm tiết tiếng Việt không bao giờ tận cùng bằng "s" hay "ing" ⇒ an toàn với tiếng Việt). */
const goc = (w: string): string => {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('es') && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};

/** Tách âm tiết / từ đã chuẩn hoá. "node.js", "front-end" ⇒ ["node", "js", "nodejs"] (thêm bản ghép). */
export function tachTu(s: string, rutGoc = true): string[] {
  const ra: string[] = [];
  for (const m of boDau(s).match(/[a-z0-9]+(?:[.\-+#_/][a-z0-9]+)*/g) ?? []) {
    const phan = m.split(/[.\-+#_/]/).filter(Boolean);
    for (const p of phan) ra.push(rutGoc ? goc(p) : p);
    if (phan.length > 1 && phan.length <= 3) ra.push(phan.join(''));
  }
  return ra;
}

/** Âm tiết chức năng / từ ra lệnh — bỏ khỏi CÂU HỎI (văn bản video giữ nguyên, IDF tự hạ từ phổ biến). */
const DUNG = new Set((
  'cat cho toi minh em ban doan nao noi ve tim lay giup hay phan khuc video clip trong co cac nhung mot la cua va voi thi ma nay '
  + 'do de duoc o tren man hinh chu dang luc khi ra vao dua xem nghe cai gi sao the nhe a ah oi di ne nhu rat qua lam bi se da hien '
  + 'chon trich nhac den de cap trinh bay giang chi dung toan bo tat ca hoi chut vay ay kia day nhat hon them bot ban '
  + 'the a an of about where i me my cut find show part section segment clip video talk talking say said on in at screen text that which '
  + 'is are was with for to give please moment when what this it do does where there some any all just only from'
).split(' '));

/** Nhóm khái niệm nhỏ (khoá đã bỏ dấu) — mở rộng câu hỏi, trọng số thấp hơn từ gốc. */
const KHAI_NIEM: Array<string[]> = [
  ['docker', 'container', 'dockerfile', 'image'],
  ['may ao', 'vm', 'virtual machine', 'ao hoa', 'virtualization'],
  ['kubernetes', 'k8s', 'kube'],
  ['javascript', 'js', 'nodejs', 'node'],
  ['frontend', 'front end', 'giao dien', 'react', 'vue', 'svelte', 'angular', 'component'],
  ['backend', 'back end', 'may chu', 'server', 'nodejs'],
  ['thu vien', 'library', 'module', 'package', 'goi', 'npm'],
  ['co so du lieu', 'database', 'sql', 'db'],
  ['cai dat', 'install', 'setup'],
  ['loi', 'bug', 'error'],
  ['bao mat', 'security'],
  ['ghi chu', 'note', 'cornell'],
  ['he dieu hanh', 'os', 'kernel', 'linux'],
  ['dam may', 'cloud', 'aws'],
  ['lenh', 'command', 'terminal'],
  ['vong lap su kien', 'event loop'],
  ['lap lai gian cach', 'spaced repetition', 'on tap', 'on lai', 'review'],
  ['truy hoi', 'retrieval', 'nho lai', 'recall'],
  ['sq3r', 'survey', 'recite', 'khao sat', 'doc chu dong'],
];

const DAU_NOI = /^(nhung|roi|no|do|vi vay|vi the|nen|nho do|nho vay|tiep theo|cuoi cung|con|va|ngoai ra|tuc la|nghia la|and|but|so|it|this|that|then|which|because)\b/;
const HET_Y = /[.!?…]["”’)\]]*\s*$/;

// ── BM25 ──────────────────────────────────────────────────────────────────────

interface TaiLieu { tf: Map<string, number>; dai: number }

/** Thêm văn bản vào túi từ với trọng số (âm tiết + bigram liền kề). */
function themVao(tf: Map<string, number>, van: string, w: number): number {
  const t = tachTu(van);
  for (const x of t) tf.set(x, (tf.get(x) ?? 0) + w);
  for (let i = 0; i + 1 < t.length; i += 1) { const k = `${t[i]}_${t[i + 1]}`; tf.set(k, (tf.get(k) ?? 0) + w); }
  return t.length * w;
}

/** Một thuật ngữ câu hỏi: khoá (âm tiết hoặc "a_b"), trọng số (1 = gốc, < 1 = mở rộng), nhãn hiện cho người. */
interface ThuatNgu { k: string; w: number; nhan: string; goc: boolean }

export function chamBm25(docs: TaiLieu[], q: ThuatNgu[], k1 = 1.2, b = 0.75): Array<{ diem: number; khop: string[]; soGoc: number }> {
  const N = docs.length || 1;
  const tb = docs.reduce((s, d) => s + d.dai, 0) / N || 1;
  const df = new Map<string, number>();
  for (const t of q) if (!df.has(t.k)) df.set(t.k, docs.filter((d) => (d.tf.get(t.k) ?? 0) > 0).length);
  return docs.map((d) => {
    let diem = 0;
    const khop = new Set<string>();
    let soGoc = 0;
    for (const t of q) {
      const f = d.tf.get(t.k) ?? 0;
      if (f <= 0) continue;
      const n = df.get(t.k) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      diem += t.w * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.dai) / tb)));
      khop.add(t.nhan);
      if (t.goc) soGoc += 1;
    }
    return { diem, khop: [...khop], soGoc };
  });
}

// ── Hiểu câu hỏi ──────────────────────────────────────────────────────────────

export type ViecTim = 'tim' | 'chu' | 'noi_hong' | 'cuoi' | 'hay_nhat' | 'mo_dau' | 'ket';
export const VIEC_TIM: readonly ViecTim[] = ['tim', 'chu', 'noi_hong', 'cuoi', 'hay_nhat', 'mo_dau', 'ket'];

/** Đọc độ dài trong câu hỏi: "60 s", "60s", "90 giây", "1 phút 30", "2 min", "45-second". */
export function docDoDai(q: string): number | null {
  const k = boDau(q);
  const p = /(\d+(?:[.,]\d+)?)\s*(?:phut|min(?:ute)?s?|p\b)\s*(?:(\d+)\s*(?:s|giay|sec(?:ond)?s?)?)?/.exec(k);
  if (p) return Math.round(Number(p[1].replace(',', '.')) * 60 + (p[2] ? Number(p[2]) : 0));
  const s = /(\d+(?:[.,]\d+)?)\s*-?\s*(?:s\b|giay|sec\b|secs\b|second)/.exec(k);
  return s ? Number(s[1].replace(',', '.')) : null;
}

/** Đoán việc từ câu hỏi (dò trên chữ CÓ dấu trước — "cười" ≠ "cuối" — rồi mới tới bản bỏ dấu). */
export function doanViec(q: string): ViecTim {
  const c = q.toLowerCase().normalize('NFC');
  const k = boDau(q);
  if (/nói hỏng|nói vấp|vấp|nói sai|nói lỗi|nói lắp|ngập ngừng|từ đệm|ậm ừ|lặp từ|hỏng|nói lại|stumble|mistake|flub|filler|\bum+\b|\buh+\b/.test(c)
    || /\b(noi hong|noi vap|noi sai|noi lap|ngap ngung|tu dem)\b/.test(k)) return 'noi_hong';
  if (/cười|haha|hihi|hehe|laugh|funny|giggle/.test(c)) return 'cuoi';
  if (/hay nhất|hay nhứt|nổi bật|đặc sắc|best|highlight|trailer|teaser/.test(c) || /\b(hay nhat|noi bat)\b/.test(k)) return 'hay_nhat';
  if (/chữ|trên màn hình|on[- ]screen|\btext\b|dòng chữ|\bslide\b|\bocr\b|hiện lên/.test(c) || /\b(tren man hinh|co chu|dong chu)\b/.test(k)) return 'chu';
  if (/mở đầu|đoạn đầu|phần đầu|\bintro\b|giới thiệu đầu|\bhook\b/.test(c)) return 'mo_dau';
  if (/đoạn kết|phần kết|kết thúc|đoạn cuối|phần cuối|\boutro\b|\bending\b/.test(c)) return 'ket';
  return 'tim';
}

/** Chữ trong ngoặc kép / đơn của câu hỏi (cụm cần khớp nguyên văn). */
export const trongNgoac = (q: string): string[] =>
  [...q.matchAll(/["“”«»「」'‘’`]([^"“”«»「」'‘’`]{2,80})["“”«»「」'‘’`]/g)].map((m) => m[1].trim()).filter(Boolean);

/** Câu hỏi ⇒ thuật ngữ (gốc + bigram + mở rộng khái niệm). */
export function thuatNguCua(q: string, moRong = true): ThuatNgu[] {
  const tu = tachTu(q.replace(/\d+(?:[.,]\d+)?\s*(?:s|giây|giay|phút|phut|sec\w*|min\w*)\b/gi, ' ')).filter((x) => !DUNG.has(x) && x.length > 0);
  const ra = new Map<string, ThuatNgu>();
  const them = (k: string, w: number, nhan: string, g: boolean) => { const c = ra.get(k); if (!c || c.w < w) ra.set(k, { k, w, nhan, goc: g }); };
  for (const x of tu) them(x, 1, x, true);
  for (let i = 0; i + 1 < tu.length; i += 1) them(`${tu[i]}_${tu[i + 1]}`, 1.2, `${tu[i]} ${tu[i + 1]}`, true);
  const cauK = ` ${tu.join(' ')} `;
  for (const nhom of moRong ? KHAI_NIEM : []) {
    if (!nhom.some((x) => cauK.includes(` ${x} `))) continue;
    for (const x of nhom) {
      const t = tachTu(x);
      if (t.length === 1) them(t[0], 0.4, x, false);
      // Cụm nhiều âm tiết: chia 0,5 cho các bigram ⇒ "hệ điều hành" không nặng hơn một từ gốc của câu hỏi.
      else for (let i = 0; i + 1 < t.length; i += 1) them(`${t[i]}_${t[i + 1]}`, 0.5 / (t.length - 1), x, false);
    }
  }
  return [...ra.values()];
}

// ── Đơn vị tìm (câu / cảnh) ───────────────────────────────────────────────────

export interface DonVi { a: number; b: number; loi: string; chu: string[]; nhan: string[]; i: number }

const giao = (a1: number, b1: number, a2: number, b2: number) => Math.min(b1, b2) - Math.max(a1, a2);
const tron = (x: number, k = 2) => Math.round(x * 10 ** k) / 10 ** k;

/** Câu nói kèm chữ OCR + nhãn của cảnh chồng lên câu. */
export function donViCau(cm: ChiMucVideo): DonVi[] {
  return cm.loi.cau.map((c, i) => {
    const ks = cm.canh.filter((k) => giao(k.a, k.b, c.a, c.b) > 0.2);
    return { a: c.a, b: c.b, loi: c.chu, chu: [...new Set(ks.flatMap((k) => k.chu))], nhan: [...new Set(ks.flatMap((k) => k.nhan))], i };
  });
}

/** Cảnh (dài > 6 s thì chia khúc ≤ 6 s) kèm lời nói trong cảnh. */
export function donViCanh(cm: ChiMucVideo, khuc = 6): DonVi[] {
  const ra: DonVi[] = [];
  for (const k of cm.canh) {
    const n = Math.max(1, Math.ceil((k.b - k.a) / khuc));
    for (let j = 0; j < n; j += 1) {
      const a = k.a + ((k.b - k.a) * j) / n;
      const b = k.a + ((k.b - k.a) * (j + 1)) / n;
      const loi = cm.loi.cau.filter((c) => giao(c.a, c.b, a, b) > 0.2).map((c) => c.chu).join(' ');
      ra.push({ a: tron(a), b: tron(b), loi, chu: k.chu, nhan: k.nhan, i: ra.length });
    }
  }
  return ra;
}

/** Đưa mép [a, b] về khe giữa hai câu (không cắt giữa từ): mép rơi vào giữa câu ⇒ chọn đầu / cuối câu gần hơn. */
export function bamRanhCau(a: number, b: number, cau: Array<Pick<CauHieu, 'a' | 'b'>>, tong = Infinity): { a: number; b: number } {
  let A = a;
  let B = b;
  for (const c of cau) {
    if (A > c.a && A < c.b) A = A - c.a <= c.b - A ? c.a : c.b;
    if (B > c.a && B < c.b) B = c.b - B <= B - c.a ? c.b : c.a;
  }
  if (B - A < 0.5) {
    // Thu vào làm mất cả đoạn ⇒ nở ra hết câu chứa mép.
    A = Math.min(a, ...cau.filter((c) => a > c.a && a < c.b).map((c) => c.a));
    B = Math.max(b, ...cau.filter((c) => b > c.a && b < c.b).map((c) => c.b));
  }
  return { a: tron(Math.max(0, A)), b: tron(Math.min(tong, B)) };
}

/** Mép cắt có đệm của câu i: lùi 0,15 s / thêm 0,25 s nhưng không quá nửa khe với câu kề (không ăn vào từ câu bên). */
function mepCau(cau: Array<Pick<CauHieu, 'a' | 'b'>>, i: number, tong: number): { a: number; b: number } {
  const c = cau[i];
  const truoc = cau[i - 1];
  const sau = cau[i + 1];
  // Khe ≤ 1,2 s (nghỉ lấy hơi) ⇒ chia đôi khe: hai câu liền nhau chạm mép, giữ nhịp nghỉ tự nhiên, không thành nhát cắt vụn.
  const a = truoc && c.a - truoc.b <= 1.2 ? (truoc.b + c.a) / 2 : Math.max(0, c.a - 0.15, truoc ? (truoc.b + c.a) / 2 : 0);
  const b = sau && sau.a - c.b <= 1.2 ? (c.b + sau.a) / 2 : Math.min(tong, c.b + 0.25, sau ? (c.b + sau.a) / 2 : tong);
  return { a: tron(a), b: tron(b) };
}

type CauNgan = { a: number; b: number; chu: string };
/** Lời có chấm câu đáng tin không: Whisper hay trả mảnh câu không dấu ⇒ < 30 % câu kết bằng . ! ? thì dùng khe thời gian. */
export const coDauCau = (cau: CauNgan[]): boolean => cau.filter((c) => HET_Y.test(c.chu)).length >= 0.3 * cau.length;
/** Câu i chưa hết ý (nói tiếp sang câu i+1): có dấu câu ⇒ không kết bằng . ! ? và khe < 1,5 s; không dấu ⇒ khe < 0,2 s. */
export function chuaHetY(cau: CauNgan[], i: number, dauCau: boolean): boolean {
  const sau = cau[i + 1];
  if (!sau) return false;
  const khe = sau.a - cau[i].b;
  // Mảnh kết bằng dấu phẩy ("Specific chỉ có ai," | "cái gì, ở đâu.") thì luôn nói tiếp, kể cả khi Whisper không chấm câu.
  if (/[,;:]["”’)\]]*\s*$/.test(cau[i].chu) && khe < 1.5) return true;
  return dauCau ? !HET_Y.test(cau[i].chu) && khe < 1.5 : khe < 0.2;
}
/** Câu i cần câu trước mới hiểu: mở bằng từ nối (khe < 1,5 s) hoặc câu trước chưa hết ý. */
const canCauTruoc = (cau: CauNgan[], i: number, dauCau: boolean): boolean =>
  i > 0 && ((DAU_NOI.test(boDau(cau[i].chu).trim()) && cau[i].a - cau[i - 1].b < 1.5) || chuaHetY(cau, i - 1, dauCau));

// ── Kết quả ───────────────────────────────────────────────────────────────────

export interface DoanTim {
  tu: number;
  den: number;
  diem: number;
  ly: string[];
  loi?: string;
  chu?: string[];
  /** Chỗ chính xác bên trong đoạn (vd từ đệm / lặp) — để cắt hẹp hơn cả đoạn. */
  chiTiet?: Array<{ a: number; b: number; loai: string; chu: string }>;
}

export interface KetQuaTim {
  viec: ViecTim;
  doan: DoanTim[];
  /** Ghi chú thật thà: thiếu lời, không thấy gì, giới hạn của phép đo. */
  ghiChu: string[];
  /** Bản N giây: tổng thời lượng thật (giây). */
  tong?: number;
  muc?: number;
}

/** Lời của các câu nằm (quá nửa) trong [tu, den]. */
const loiTrong = (cm: ChiMucVideo, tu: number, den: number): string =>
  cm.loi.cau.filter((c) => giao(c.a, c.b, tu, den) > 0.5 * (c.b - c.a)).map((c) => c.chu).join(' ').trim();

const catChu = (s: string, n = 140) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Từ khoá nổi bật của video (TF-IDF trên câu) — gợi ý khi câu hỏi không khớp gì. */
export function tuKhoaVideo(cm: ChiMucVideo, toiDa = 12): string[] {
  const docs = (cm.loi.cau.length ? donViCau(cm).map((d) => d.loi) : donViCanh(cm).map((d) => d.chu.join(' '))).map((x) => new Set(tachTu(x, false)));
  const df = new Map<string, number>();
  const tf = new Map<string, number>();
  for (const d of docs) for (const x of d) { df.set(x, (df.get(x) ?? 0) + 1); }
  for (const d of docs) for (const x of d) tf.set(x, (tf.get(x) ?? 0) + 1);
  const dfMin = docs.length >= 6 ? 2 : 1;
  return [...df.keys()].filter((x) => x.length >= 3 && !DUNG.has(x) && !/^\d+$/.test(x) && (df.get(x) ?? 0) >= dfMin && (docs.length < 6 || (df.get(x) ?? 0) < docs.length * 0.6))
    .sort((x, y) => (tf.get(y) ?? 0) * Math.log(docs.length / (df.get(y) ?? 1)) - (tf.get(x) ?? 0) * Math.log(docs.length / (df.get(x) ?? 1)))
    .slice(0, toiDa);
}

// ── Tìm theo chủ đề / theo chữ trên màn hình ──────────────────────────────────

export interface TuyChonTim { toiDa?: number; giayToiDaDoan?: number }

function chamDonVi(ds: DonVi[], q: ThuatNgu[], cumNguyen: string[], uuTienChu: boolean, chiLoi = false) {
  const wLoi = uuTienChu ? 0.3 : 1;
  const wChu = chiLoi ? 0 : uuTienChu ? 1 : 0.6;
  const docs: TaiLieu[] = ds.map((d) => {
    const tf = new Map<string, number>();
    const dai = themVao(tf, d.loi, wLoi) + (wChu ? themVao(tf, d.chu.join(' . '), wChu) + themVao(tf, d.nhan.join(' . '), 0.3) : 0);
    return { tf, dai: Math.max(1, dai) };
  });
  const diem = chamBm25(docs, q);
  // Cụm trong ngoặc khớp NGUYÊN VĂN (bỏ dấu, gộp khoảng trắng) ⇒ thưởng lớn.
  const cum = cumNguyen.map((x) => tachTu(x).join(' ')).filter(Boolean);
  return ds.map((d, i) => {
    const r = diem[i];
    const khopCum: string[] = [];
    if (cum.length) {
      const loiK = ` ${tachTu(d.loi).join(' ')} `;
      const chuK = d.chu.map((x) => ` ${tachTu(x).join(' ')} `);
      for (const [j, c] of cum.entries()) {
        if (chuK.some((x) => x.includes(` ${c} `))) { r.diem += uuTienChu ? 8 : 4; khopCum.push(`chữ "${cumNguyen[j]}"`); r.soGoc += 1; }
        else if (loiK.includes(` ${c} `)) { r.diem += uuTienChu ? 3 : 6; khopCum.push(`lời "${cumNguyen[j]}"`); r.soGoc += 1; }
      }
    }
    return { ...r, khopCum };
  });
}

/** Gom đơn vị khớp liền kề (cho phép một đơn vị không khớp xen giữa) thành đoạn; kéo câu trước / sau khi chưa trọn ý. */
function gomDoan(ds: DonVi[], cham: Array<{ diem: number; khop: string[]; khopCum: string[] }>, chon: Set<number>, coCau: boolean, giayToiDa: number) {
  const idx = [...chon].sort((x, y) => x - y);
  const nhom: number[][] = [];
  for (const i of idx) {
    const g = nhom[nhom.length - 1];
    const cuoi = g?.[g.length - 1];
    if (g && cuoi !== undefined && i - cuoi <= 2 && ds[i].b - ds[g[0]].a <= giayToiDa && ds[i].a - ds[cuoi].b <= 3) g.push(i);
    else nhom.push([i]);
  }
  return nhom.map((g) => {
    let dau = g[0];
    let cuoi = g[g.length - 1];
    const ly: string[] = [];
    if (coCau) {
      // Câu đầu mở bằng từ nối / câu trước chưa hết ý ⇒ kéo câu trước vào (một lần); câu cuối chưa hết ý ⇒ kéo câu sau.
      const cau = ds.map((d) => ({ a: d.a, b: d.b, chu: d.loi }));
      const dauCau = coDauCau(cau);
      if (canCauTruoc(cau, dau, dauCau) && ds[cuoi].b - ds[dau - 1].a <= giayToiDa + 10) { dau -= 1; ly.push('thêm câu trước cho trọn ý'); }
      if (chuaHetY(cau, cuoi, dauCau) && ds[cuoi + 1].b - ds[dau].a <= giayToiDa + 10) { cuoi += 1; ly.push('thêm câu sau cho hết câu'); }
    }
    const cs = g.map((i) => cham[i]);
    const tot = g.reduce((m, i) => (cham[i].diem > cham[m].diem ? i : m), g[0]);
    const diem = Math.max(...cs.map((c) => c.diem)) + 0.3 * (cs.reduce((s, c) => s + c.diem, 0) - Math.max(...cs.map((c) => c.diem)));
    const khop = [...new Set(cs.flatMap((c) => [...c.khopCum, ...c.khop.map((x) => `"${x}"`)]))].slice(0, 6);
    return { dau, cuoi, tot, diem, ly: [`khớp ${khop.join(', ')}${g.length > 1 ? ` (${g.length} ${coCau ? 'câu' : 'khúc'})` : ''}`, ...ly] };
  });
}

/**
 * L1 gộp chữ OCR theo CẢNH ⇒ slide đứng 2 phút mà chữ đổi dần thì cả cảnh "có chữ". Đoạn chữ > 20 s: nếu LỜI trong đoạn
 * nói đúng cụm / từ cần tìm thì thu về các câu đó (thường là lúc chữ hiện); không thì giữ và nói rõ để AI chốt bằng xem_khung.
 */
function thuHepCanhDai(cm: ChiMucVideo, doan: DoanTim[], cum: string[], q: ThuatNgu[]): DoanTim[] {
  const cau = cm.loi.cau;
  const cumK = cum.map((x) => tachTu(x).join(' ')).filter(Boolean);
  const tuK = q.filter((t) => t.goc && !t.k.includes('_')).map((t) => t.k);
  const ra: DoanTim[] = [];
  for (const d of doan) {
    if (d.den - d.tu <= 20) { ra.push(d); continue; }
    const khop = cau.map((c, j) => ({ c, j })).filter(({ c }) => c.a >= d.tu - 0.05 && c.b <= d.den + 0.05).filter(({ c }) => {
      const k = ` ${tachTu(c.chu).join(' ')} `;
      return cumK.length ? cumK.some((x) => k.includes(` ${x} `)) : tuK.length > 0 && tuK.every((x) => k.includes(` ${x} `));
    });
    if (!khop.length) { ra.push({ ...d, ly: [...d.ly, `chữ nằm trong cảnh dài ${tron(d.den - d.tu, 0)} s (L1 gộp OCR theo cảnh) — chốt giây bằng xem_khung`] }); continue; }
    for (const { c, j } of khop) {
      const m = mepCau(cau, j, cm.thoiLuong);
      ra.push({ ...d, tu: m.a, den: m.b, loi: catChu(c.chu), ly: [...d.ly, 'thu hẹp về câu nói đúng chữ đó (chữ OCR thuộc cảnh dài)'] });
    }
  }
  return ra.slice(0, 8);
}

/** Tìm đoạn theo chủ đề (lời + chữ OCR) hoặc theo chữ trên màn hình (`viec = 'chu'`). */
export function timTheoNoiDung(cm: ChiMucVideo, truyVan: string, viec: 'tim' | 'chu', o: TuyChonTim = {}): KetQuaTim {
  const toiDa = Math.max(1, Math.min(20, o.toiDa ?? 5));
  const giayToiDa = o.giayToiDaDoan ?? 60;
  const ghiChu: string[] = [];
  const coCau = viec === 'tim' && cm.loi.cau.length > 0;
  if (viec === 'tim' && !cm.loi.cau.length) ghiChu.push('Video chưa có lời chép (không có phụ đề / Whisper) ⇒ chỉ tìm được trên chữ OCR + nhãn cảnh.');
  const ds = coCau ? donViCau(cm) : donViCanh(cm);
  const cum = trongNgoac(truyVan);
  // Tìm chữ trên màn hình: khớp đúng chữ, không mở rộng khái niệm (hỏi "DOCKERFILE" thì không trả cảnh chỉ có "image").
  const q = thuatNguCua(truyVan, viec !== 'chu');
  if (!q.length && !cum.length) return { viec, doan: [], ghiChu: [...ghiChu, 'Câu hỏi không còn từ nội dung nào sau khi bỏ từ ra lệnh — hỏi lại người dùng muốn tìm gì.'] };
  const cham = chamDonVi(ds, q, cum, viec === 'chu');
  const tot = Math.max(0, ...cham.map((c) => c.diem));
  // Điểm CHỈ theo lời (tìm chủ đề): một chữ OCR đứng suốt cảnh dài ("76. EVENT LOOP") làm mọi câu trong cảnh cùng khớp ⇒ có
  // câu khớp bằng LỜI thì câu chỉ khớp nhờ OCR không được vào (đo 16/12: TikTok "event loop", bài giảng "Cornell" ra khối 60 s);
  // chúng vẫn có thể nằm trong đoạn khi làm cầu nối giữa hai câu khớp.
  const chamLoi = coCau ? chamDonVi(ds, q, cum, false, true) : null;
  const totLoi = chamLoi ? Math.max(0, ...chamLoi.map((c) => c.diem)) : 0;
  // Có cụm nguyên văn ⇒ chỉ nhận đơn vị khớp cụm; không thì ≥ 1 từ gốc (hoặc ≥ 2 từ mở rộng) và ≥ 30 % điểm cao nhất.
  // Không câu nào chứa từ gốc của câu hỏi (vd hỏi "VM", video nói "máy ảo") ⇒ một từ mở rộng là đủ.
  const coGoc = cham.some((c) => c.soGoc > 0);
  const chon = new Set(ds.map((_, i) => i).filter((i) => {
    const c = cham[i];
    if (cum.length && viec === 'chu') return c.khopCum.some((x) => x.startsWith('chữ'));
    if (!(c.diem > 0 && c.diem >= 0.3 * tot && (c.soGoc >= 1 || c.khop.length >= 2 || !coGoc))) return false;
    if (chamLoi && totLoi > 0) return chamLoi[i].diem >= 0.3 * totLoi;
    return true;
  }));
  if (!chon.size) {
    const goi = tuKhoaVideo(cm);
    return { viec, doan: [], ghiChu: [...ghiChu, `Không thấy đoạn nào khớp "${truyVan}"${cum.length ? ` (cụm ${cum.map((x) => `"${x}"`).join(', ')} không có trong lời / chữ OCR)` : ''}. Từ khoá có trong video: ${goi.join(', ') || '(không rút được)'}.`] };
  }
  const nhom = gomDoan(ds, cham, chon, coCau, giayToiDa).sort((x, y) => y.diem - x.diem).slice(0, toiDa);
  const maxD = Math.max(...nhom.map((g) => g.diem)) || 1;
  const doan: DoanTim[] = nhom.map((g) => {
    let tu: number;
    let den: number;
    if (coCau) {
      tu = mepCau(cm.loi.cau, g.dau, cm.thoiLuong).a;
      den = mepCau(cm.loi.cau, g.cuoi, cm.thoiLuong).b;
    } else ({ a: tu, b: den } = bamRanhCau(ds[g.dau].a, ds[g.cuoi].b, cm.loi.cau, cm.thoiLuong));
    const d = ds[g.tot];
    const qk = q.filter((t) => t.goc && !t.k.includes('_')).map((t) => t.k);
    const chuKhop = d.chu.filter((x) => cum.some((c) => tachTu(x).join(' ').includes(tachTu(c).join(' '))) || tachTu(x).some((w) => qk.includes(w))).slice(0, 3);
    const loi = coCau ? ds.slice(g.dau, g.cuoi + 1).map((x) => x.loi).join(' ').trim() : loiTrong(cm, tu, den);
    return { tu, den, diem: tron(g.diem / maxD), ly: g.ly, ...(loi ? { loi: catChu(loi) } : {}), ...(chuKhop.length ? { chu: chuKhop } : {}) };
  });
  return { viec, doan: viec === 'chu' ? thuHepCanhDai(cm, doan, cum, q) : doan, ghiChu };
}

// ── Chỗ nói hỏng ──────────────────────────────────────────────────────────────

const NANG_NGAP: Record<NgapHieu['loai'], number> = { 'noi-hong': 1, lap: 0.8, 'tu-dem': 0.5, ngung: 0.4 };
const TEN_NGAP: Record<string, string> = { 'noi-hong': 'nói hỏng (Whisper không chắc từ)', lap: 'lặp', 'tu-dem': 'từ đệm', ngung: 'ngừng giữa câu', 'noi-lai': 'nói lại câu' };

const giongNhau = (x: string, y: string): number => {
  const a = new Set(tachTu(x));
  const b = new Set(tachTu(y));
  if (!a.size || !b.size) return 0;
  let chung = 0;
  for (const t of a) if (b.has(t)) chung += 1;
  return chung / Math.min(a.size, b.size);
};

/** Chỗ nói hỏng: ngập ngừng của L1 (từ đệm / lặp / ngừng / từ Whisper không chắc) + câu bị nói lại (câu sau lặp đầu câu trước). */
export function timNoiHong(cm: ChiMucVideo, o: TuyChonTim = {}): KetQuaTim {
  const toiDa = Math.max(1, Math.min(30, o.toiDa ?? 10));
  const ghiChu: string[] = [];
  if (!cm.loi.co) return { viec: 'noi_hong', doan: [], ghiChu: ['Video chưa có lời chép ⇒ không dò được chỗ nói hỏng (chạy tao_phu_de / Whisper rồi hieu_video lamLai).'] };
  const chiCau = cm.loi.ghiChu.some((x) => /mốc từng từ/.test(x));
  if (chiCau) ghiChu.push('Chỉ có phụ đề câu, không có mốc từng từ ⇒ không đo được từ đệm / lặp / ngừng; chỉ dò được câu bị nói lại.');
  const cau = cm.loi.cau;
  const theoCau = new Map<number, { diem: number; ct: NonNullable<DoanTim['chiTiet']> }>();
  const ganCau = (a: number, b: number): number => {
    let tot = -1;
    let g = 0;
    for (const [i, c] of cau.entries()) { const x = giao(a, b, c.a - 0.3, c.b + 0.3); if (x > g || (tot < 0 && x >= 0)) { g = x; tot = i; } }
    return tot;
  };
  for (const n of cm.loi.ngap) {
    const i = ganCau(n.a, n.b);
    if (i < 0) continue;
    const m = theoCau.get(i) ?? { diem: 0, ct: [] };
    m.diem += NANG_NGAP[n.loai] ?? 0.4;
    m.ct.push({ a: n.a, b: n.b, loai: n.loai, chu: n.chu });
    theoCau.set(i, m);
  }
  // Nói lại: câu i+1 lặp ≥ 60 % âm tiết của câu i (ngắn hơn) và bắt đầu giống ⇒ câu i là lần nói hỏng.
  for (let i = 0; i + 1 < cau.length; i += 1) {
    const x = cau[i].chu;
    const y = cau[i + 1].chu;
    const dau = (s: string) => tachTu(s).slice(0, 3).join(' ');
    if (tachTu(x).length >= 2 && giongNhau(x, y) >= 0.6 && (dau(x) === dau(y) || tachTu(y).join(' ').startsWith(tachTu(x).slice(0, 2).join(' ')))) {
      const m = theoCau.get(i) ?? { diem: 0, ct: [] };
      m.diem += 1.2;
      m.ct.push({ a: cau[i].a, b: cau[i].b, loai: 'noi-lai', chu: catChu(x, 60) });
      theoCau.set(i, m);
    }
  }
  if (!theoCau.size) {
    return { viec: 'noi_hong', doan: [], ghiChu: [...ghiChu, 'Không thấy chỗ nói hỏng nào (không từ đệm, lặp, ngừng giữa câu, từ không chắc hay câu nói lại).'] };
  }
  const ds = [...theoCau.entries()].sort((x, y) => y[1].diem - x[1].diem).slice(0, toiDa).sort((x, y) => x[0] - y[0]);
  const maxD = Math.max(...ds.map(([, m]) => m.diem)) || 1;
  const doan = ds.map(([i, m]) => {
    // Chỗ ngập ngừng có thể vắt qua mép câu ("vùng | Vùng 1") ⇒ đoạn phủ mọi câu nó chạm.
    const ctA = Math.min(cau[i].a, ...m.ct.map((c) => c.a));
    const ctB = Math.max(cau[i].b, ...m.ct.map((c) => c.b));
    const cham = cau.map((_, j) => j).filter((j) => giao(cau[j].a, cau[j].b, ctA, ctB) > 0.05);
    const mep = { a: mepCau(cau, cham[0] ?? i, cm.thoiLuong).a, b: mepCau(cau, cham[cham.length - 1] ?? i, cm.thoiLuong).b };
    const dem: Record<string, number> = {};
    for (const c of m.ct) dem[c.loai] = (dem[c.loai] ?? 0) + 1;
    return {
      tu: mep.a, den: mep.b, diem: tron(m.diem / maxD),
      ly: Object.entries(dem).map(([k, v]) => `${TEN_NGAP[k] ?? k}${v > 1 ? ` ×${v}` : ''}`),
      loi: catChu((cham.length ? cham : [i]).map((j) => cau[j].chu).join(' ')), chiTiet: m.ct.map((c) => ({ ...c, a: tron(c.a), b: tron(c.b) })),
    };
  });
  return { viec: 'noi_hong', doan, ghiChu };
}

// ── Chỗ cười ──────────────────────────────────────────────────────────────────

export function timCuoi(cm: ChiMucVideo): KetQuaTim {
  const LAU = /\b(ha ?ha|hi ?hi|he ?he|hô ?hô|haha+|lol)\b|\((cười|laughs?|laughter)\)|\[(cười|laughs?|laughter)\]/iu;
  const ds = cm.loi.cau.map((c, i) => ({ c, i })).filter(({ c }) => LAU.test(c.chu) || cm.am.cuoi.some((t) => t >= c.a - 0.2 && t < c.b));
  const ghiChu = ['Tiếng cười chỉ nhận qua LỜI CHÉP ("haha", "(cười)"…) — L1 chưa có bộ nhận tiếng cười từ âm thanh, nên cười không thành lời sẽ không thấy.'];
  if (!ds.length) return { viec: 'cuoi', doan: [], ghiChu: [`Không thấy chỗ cười nào trong lời chép.`, ...ghiChu] };
  return {
    viec: 'cuoi', ghiChu,
    doan: ds.map(({ c, i }) => { const m = mepCau(cm.loi.cau, i, cm.thoiLuong); return { tu: m.a, den: m.b, diem: 1, ly: ['có tiếng cười trong lời'], loi: catChu(c.chu) }; }),
  };
}

// ── Mở đầu / kết ──────────────────────────────────────────────────────────────

export function timViTri(cm: ChiMucVideo, viec: 'mo_dau' | 'ket', giay = 15): KetQuaTim {
  const cau = cm.loi.cau;
  if (!cau.length) {
    const a = viec === 'mo_dau' ? 0 : Math.max(0, cm.thoiLuong - giay);
    return { viec, doan: [{ tu: tron(a), den: tron(Math.min(cm.thoiLuong, a + giay)), diem: 1, ly: [viec === 'mo_dau' ? `${giay} s đầu` : `${giay} s cuối`] }], ghiChu: ['Không có lời ⇒ lấy theo giây.'] };
  }
  const idx: number[] = [];
  if (viec === 'mo_dau') { for (let i = 0; i < cau.length && (idx.length === 0 || cau[i].b - cau[0].a <= giay); i += 1) idx.push(i); }
  else { for (let i = cau.length - 1; i >= 0 && (idx.length === 0 || cau[cau.length - 1].b - cau[i].a <= giay); i -= 1) idx.unshift(i); }
  const tu = mepCau(cau, idx[0], cm.thoiLuong).a;
  const den = mepCau(cau, idx[idx.length - 1], cm.thoiLuong).b;
  return { viec, doan: [{ tu: viec === 'mo_dau' ? 0 : tu, den: viec === 'ket' ? tron(cm.thoiLuong) : den, diem: 1, ly: [`${idx.length} câu ${viec === 'mo_dau' ? 'đầu' : 'cuối'}`], loi: catChu(idx.map((i) => cau[i].chu).join(' ')) }], ghiChu: [] };
}

// ── Bản N giây hay nhất ───────────────────────────────────────────────────────

/** Gộp lý do trùng loại ("đổi cảnh dày (2 …)" + "đổi cảnh dày (3 …)" ⇒ một), tối đa 5. */
const gopLy = (ly: string[]): string[] => {
  const ra = new Map<string, string>();
  for (const x of ly) { const k = x.replace(/\s*\(.*?\)|\s*[\d.,]+\s*dB|\s*"[^"]*"/g, '').trim(); if (!ra.has(k)) ra.set(k, x); }
  return [...ra.values()].slice(0, 5);
};

/** Câu kêu gọi like/đăng ký, chào kết — không phải "phần hay" của nội dung. */
const CTA = /\b(like|subscribe|đăng ký|bấm chuông|nhấn chuông|cảm ơn (các bạn )?đã (xem|theo dõi)|hẹn gặp lại|thanks for watching|see you)\b/iu;

interface UngVien { a: number; b: number; diem: number; ly: string[]; loi: string; canTruoc: boolean; canSau: boolean }

/**
 * Chọn các đoạn ghép thành bản ~N giây hay nhất (thứ tự thời gian giữ nguyên). Quy hoạch động trên câu: điểm = highlight
 * L1 (âm lượng, giọng lên cao, từ khoá, cười, đổi cảnh dày) + chủ đề (nếu câu hỏi có) − ngập ngừng; thưởng câu liền nhau,
 * phạt câu cụt (câu mở bằng từ nối mà thiếu câu trước / câu chưa hết ý mà thiếu câu sau). Tổng = N ± 2 s khi ghép được.
 */
export function chonBanHayNhat(cm: ChiMucVideo, giay: number, truyVan = ''): KetQuaTim {
  const N = Math.max(3, giay);
  const ghiChu: string[] = [];
  if (cm.thoiLuong <= N + 2) {
    return { viec: 'hay_nhat', muc: N, tong: tron(cm.thoiLuong), doan: [{ tu: 0, den: tron(cm.thoiLuong), diem: 1, ly: [`video chỉ dài ${tron(cm.thoiLuong, 1)} s ≤ ${N} s — giữ cả video`] }], ghiChu };
  }
  const coCau = cm.loi.cau.length > 0;
  let uv: UngVien[];
  if (coCau) {
    const hl = duDoanHighlight(cm.loi, cm.canh, cm.am, 100_000);
    const cau = cm.loi.cau;
    const dauCau = coDauCau(cau);
    const q = thuatNguCua(truyVan);
    const chuDe = q.length ? chamDonVi(donViCau(cm), q, [], false) : null;
    const maxCD = chuDe ? Math.max(0, ...chuDe.map((x) => x.diem)) : 0;
    if (q.length && maxCD > 0) ghiChu.push(`ưu tiên câu khớp chủ đề: ${q.filter((t) => t.goc && !t.k.includes('_')).map((t) => t.nhan).join(', ')}`);
    uv = cau.map((c, i) => {
      const m = mepCau(cau, i, cm.thoiLuong);
      const h = hl.find((x) => Math.abs(x.a - c.a) < 0.05 && Math.abs(x.b - c.b) < 0.05);
      const ly = [...(h?.ly ?? [])];
      let diem = h?.diem ?? 0;
      if (chuDe && maxCD > 0 && chuDe[i].diem > 0) { diem += (3 * chuDe[i].diem) / maxCD; ly.push(`khớp chủ đề ${chuDe[i].khop.slice(0, 3).map((x) => `"${x}"`).join(', ')}`); }
      if (CTA.test(c.chu)) { diem -= 1.5; ly.push('lời kêu gọi / chào kết — không phải nội dung'); }
      const ngap = cm.loi.ngap.filter((n) => n.a >= c.a - 0.2 && n.b <= c.b + 0.2 && n.loai !== 'ngung').length;
      if (ngap) { diem -= Math.min(1, 0.3 * ngap); ly.push(`trừ ${ngap} chỗ ngập ngừng`); }
      return {
        a: m.a, b: m.b, diem, ly, loi: c.chu,
        canTruoc: canCauTruoc(cau, i, dauCau),
        canSau: chuaHetY(cau, i, dauCau),
      };
    });
  } else {
    ghiChu.push('Video chưa có lời chép ⇒ chọn theo cảnh + cao trào âm lượng (không có ranh câu).');
    const hl = duDoanHighlight(cm.loi, cm.canh, cm.am, 100_000);
    uv = donViCanh(cm, 4).map((d) => {
      const h = hl.filter((x) => giao(x.a, x.b, d.a, d.b) > 0.3);
      return { a: d.a, b: d.b, diem: h.reduce((s, x) => s + x.diem, 0), ly: [...new Set(h.flatMap((x) => x.ly))], loi: d.loi, canTruoc: false, canSau: false };
    });
  }
  // Quy hoạch động: dp[i][t][lay] — t = tổng (đơn vị 0,1 s), lay = câu i có lấy không.
  const DV = 0.1;
  const tran = Math.round((N + 1.2) / DV);
  const n = uv.length;
  const dai = uv.map((u) => Math.max(1, Math.round((u.b - u.a) / DV)));
  const AM = -1e9;
  let truoc0 = new Float64Array(tran + 1).fill(AM);
  let truoc1 = new Float64Array(tran + 1).fill(AM);
  truoc0[0] = 0;
  const vet = new Uint8Array(n * (tran + 1) * 2); // bit: câu trước có lấy (cho trạng thái lay=0/1 của câu i)
  for (let i = 0; i < n; i += 1) {
    const u = uv[i];
    const lien = i > 0 && Math.abs(u.a - uv[i - 1].b) < 0.06;
    const moi0 = new Float64Array(tran + 1).fill(AM);
    const moi1 = new Float64Array(tran + 1).fill(AM);
    for (let t = 0; t <= tran; t += 1) {
      // Không lấy câu i.
      const p0 = truoc0[t];
      const p1 = truoc1[t] + (i > 0 && uv[i - 1].canSau ? -0.4 : 0);
      if (p0 >= p1) { moi0[t] = p0; vet[(i * (tran + 1) + t) * 2] = 0; } else { moi0[t] = p1; vet[(i * (tran + 1) + t) * 2] = 1; }
      // Lấy câu i.
      const t0 = t - dai[i];
      if (t0 < 0) continue;
      // Mỗi nhát cắt mới −0,3 (bản ghép ít nhát, khúc dài hơn); câu liền câu trước +0,2.
      const q0 = truoc0[t0] + u.diem + (u.canTruoc ? -0.6 : 0) - 0.3;
      const q1 = truoc1[t0] + u.diem + (lien ? 0.2 : -0.3);
      if (q0 >= q1) { moi1[t] = q0; vet[(i * (tran + 1) + t) * 2 + 1] = 0; } else { moi1[t] = q1; vet[(i * (tran + 1) + t) * 2 + 1] = 1; }
    }
    truoc0 = moi0;
    truoc1 = moi1;
  }
  // Chọn tổng trong [N − 1,2; N + 1,2], không có ⇒ gần N nhất.
  const lo = Math.round((N - 1.2) / DV);
  let tot = { v: AM, t: -1, lay: 0 };
  for (let t = Math.max(0, lo); t <= tran; t += 1) for (const lay of [0, 1]) {
    const v = (lay ? truoc1 : truoc0)[t];
    if (v > tot.v) tot = { v, t, lay };
  }
  if (tot.t < 0) {
    for (let t = tran; t >= 0; t -= 1) {
      const v = Math.max(truoc0[t], truoc1[t]);
      if (v > AM / 2) { tot = { v, t, lay: truoc1[t] >= truoc0[t] ? 1 : 0 }; break; }
    }
    ghiChu.push(`Không ghép đúng ${N} ± 2 s được (câu quá dài) — lấy bản gần nhất.`);
  }
  const lay: boolean[] = new Array(n).fill(false);
  let t = tot.t;
  let s = tot.lay;
  for (let i = n - 1; i >= 0 && t >= 0; i -= 1) {
    const tr = vet[(i * (tran + 1) + t) * 2 + s];
    if (s === 1) { lay[i] = true; t -= dai[i]; }
    s = tr;
  }
  // Gộp câu liền kề thành đoạn.
  const doan: DoanTim[] = [];
  for (let i = 0; i < n; i += 1) {
    if (!lay[i]) continue;
    const u = uv[i];
    const d = doan[doan.length - 1];
    if (d && i > 0 && lay[i - 1] && Math.abs(u.a - uv[i - 1].b) < 0.06) {
      d.den = u.b;
      d.diem += u.diem;
      d.ly = gopLy([...d.ly, ...u.ly]);
      d.loi = catChu(`${d.loi ?? ''} ${u.loi}`.trim());
    } else doan.push({ tu: u.a, den: u.b, diem: u.diem, ly: gopLy(u.ly), loi: catChu(u.loi) });
  }
  const tong = tron(doan.reduce((x, d) => x + (d.den - d.tu), 0), 1);
  if (Math.abs(tong - N) > 2 && !ghiChu.some((x) => x.startsWith('Không ghép'))) ghiChu.push(`Tổng thật ${tong} s lệch ${N} s quá 2 s (làm tròn).`);
  const maxD = Math.max(0.01, ...doan.map((d) => d.diem));
  for (const d of doan) { d.diem = tron(Math.max(0, d.diem) / maxD); if (!d.ly.length) d.ly = ['nối cho liền mạch / đủ độ dài']; }
  return { viec: 'hay_nhat', muc: N, tong, doan, ghiChu };
}

// ── Cửa chung + tóm tắt cho AI ────────────────────────────────────────────────

export interface YeuCauTim { truyVan?: string; viec?: ViecTim; giay?: number; toiDa?: number }

export function timDoan(cm: ChiMucVideo, y: YeuCauTim): KetQuaTim {
  const q = (y.truyVan ?? '').trim();
  const viec: ViecTim = y.viec && VIEC_TIM.includes(y.viec) ? y.viec : (y.giay ? 'hay_nhat' : doanViec(q));
  switch (viec) {
    case 'noi_hong': return timNoiHong(cm, { toiDa: y.toiDa });
    case 'cuoi': return timCuoi(cm);
    case 'mo_dau':
    case 'ket': return timViTri(cm, viec, y.giay ?? 15);
    case 'hay_nhat': {
      const N = y.giay ?? docDoDai(q) ?? 60;
      const r = chonBanHayNhat(cm, N, q);
      if (!y.giay && docDoDai(q) === null) r.ghiChu.unshift('Câu hỏi không nói độ dài ⇒ mặc định 60 s (truyền giay để đổi).');
      return r;
    }
    default: return timTheoNoiDung(cm, q, viec === 'chu' ? 'chu' : 'tim', { toiDa: y.toiDa });
  }
}

const TEN_VIEC: Record<ViecTim, string> = {
  tim: 'tìm theo nội dung', chu: 'tìm chữ trên màn hình', noi_hong: 'chỗ nói hỏng', cuoi: 'chỗ cười', hay_nhat: 'bản hay nhất', mo_dau: 'đoạn mở đầu', ket: 'đoạn kết',
};

/** Câu trả lời ít token cho công cụ `tim_doan`. */
export function tomTatTim(r: KetQuaTim): string {
  const L: string[] = [];
  L.push(`${TEN_VIEC[r.viec]}${r.viec === 'hay_nhat' ? ` ${r.muc} s — ghép ${r.doan.length} đoạn, tổng ${r.tong} s` : ` — ${r.doan.length} đoạn`}. Mốc là GIÂY NGUỒN của video.`);
  for (const [i, d] of r.doan.entries()) {
    const ct = d.chiTiet?.length ? ` · chỗ cụ thể: ${d.chiTiet.slice(0, 6).map((c) => `${c.loai} ${c.a}–${c.b} "${c.chu}"`).join(', ')}` : '';
    L.push(`${i + 1}. ${mmss(d.tu)}–${mmss(d.den)} [${d.tu}–${d.den}] (${tron(d.den - d.tu, 1)} s, điểm ${d.diem}): ${d.ly.join('; ')}${d.loi ? ` — lời: "${d.loi}"` : ''}${d.chu?.length ? ` — chữ: ${d.chu.map((x) => `'${x}'`).join(', ')}` : ''}${ct}`);
  }
  for (const g of r.ghiChu) L.push(`Ghi chú: ${g}`);
  if (r.doan.length) {
    L.push(`doan = ${JSON.stringify(r.doan.map((d) => [d.tu, d.den]))}`);
    L.push(r.viec === 'hay_nhat'
      ? 'Dựng: tạo bản mới từ các đoạn (thuc_hien_lenh chenDoan {a, b} lần lượt sau datLaiCat/khung trống, hoặc themDoanCon rồi ghép). Công cụ này KHÔNG sửa dự án.'
      : 'Mơ hồ / nhiều đoạn ⇒ đưa người dùng chọn theo số trước khi cắt. Cắt bằng lệnh sẵn có (chenDoan {a, b} / themDoanCon / catBoDoan — đổi giây nguồn sang giây dựng nếu bản dựng đã cắt). Công cụ này KHÔNG sửa dự án.');
  }
  return L.join('\n');
}
