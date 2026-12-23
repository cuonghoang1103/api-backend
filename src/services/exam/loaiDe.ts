/**
 * Loại đề, học kỳ, đợt thi, nhãn và điểm đạt — suy từ MÃ và TÊN đề (hàm thuần, 22/12/2026).
 *
 * Vì sao không đọc thẳng cột `kind`: 545 đề cuối kỳ dạng ảnh trang đề gốc được nhập với kind = PE, peType = WRITE
 * (EX-01). Mọi nơi hiển thị và chấm phải đi qua đây, nên đúng cả trước lẫn sau khi dữ liệu được sửa.
 */

export type LoaiDe = 'FE' | 'PE' | 'PT';
export type KyNang = 'NGHE' | 'NOI' | 'DOC' | 'VIET';
export interface DeTho { kind: string; peType?: string | null; code?: string | null; title?: string | null }

const phanMa = (code?: string | null) => String(code || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
const KY_NANG: Record<string, KyNang> = {
  W: 'VIET', WRITING: 'VIET', R: 'DOC', READ: 'DOC', READING: 'DOC', L: 'NGHE', LISTENING: 'NGHE', SPEAK: 'NOI', SPEAKING: 'NOI',
};

export function kyNangDe(e: DeTho): KyNang | null {
  if (e.peType === 'SPEAK') return 'NOI';
  for (const p of phanMa(e.code)) if (KY_NANG[p]) return KY_NANG[p];
  if (/^W\d+$/.test(phanMa(e.code)[0] ?? '')) return 'VIET';
  return null;
}

/** Đề cuối kỳ nhập nhầm thành PE viết. Mã có cả PE (SU26-FE-PE-RE) là đề thực hành thi lại, giữ là PE. */
export function laFeLuuNhamPe(e: DeTho): boolean {
  if (e.kind !== 'PE' || e.peType !== 'WRITE') return false;
  const p = phanMa(e.code);
  if (p.includes('PE')) return false;
  return p.includes('FE') || (/^(SP|SU|FA)\d{2}$/.test(p[0] ?? '') && p.some((x) => x === 'WRITING' || x === 'READING' || x === 'LISTENING'));
}

export function loaiDe(e: DeTho): LoaiDe {
  if (laFeLuuNhamPe(e)) return 'FE';
  if (e.kind === 'PE') return 'PE';
  // Quiz chương, kiểm tra tiến độ và giữa kỳ là đề trắc nghiệm ngắn, chấm như FE nhưng không phải đề cuối kỳ.
  return /^(TS-)?PT\d*|^QUIZ|^Q\d|BL\d+Q\d|^(SP|SU|FA)\d{2}Q\d|^ME\d/i.test(String(e.code || '')) ? 'PT' : 'FE';
}

// ── Học kỳ ───────────────────────────────────────────────────────────
export type Mua = 'SP' | 'SU' | 'FA';
export interface HocKy { ky: string; nam: number; so: number }
const RE_KY = /(SPRING|SUMMER|FALL|SUM|SP|SU|FA)[\s_-]?(?:20)?(1[89]|2\d)(?!\d)/i;
/** Mã trước, tên sau. "SU26-FE" ⇒ SU26; "FE10-SP2024-RE" ⇒ SP24; không có ⇒ null. */
export function hocKyDe(e: { code?: string | null; title?: string | null }): HocKy | null {
  const m = RE_KY.exec(String(e.code || '')) ?? RE_KY.exec(String(e.title || ''));
  if (!m) return null;
  const mua = m[1].slice(0, 2).toUpperCase() as Mua;
  const nam = 2000 + Number(m[2]);
  return { ky: `${mua}${m[2]}`, nam, so: nam * 10 + { SP: 1, SU: 2, FA: 3 }[mua] };
}

// ── Nhãn hiển thị "EN|||VI" ──────────────────────────────────────────
const COSO: Record<string, [string, string]> = {
  HCM: ['HCM campus', 'cơ sở HCM'], QN: ['Quy Nhon campus', 'cơ sở Quy Nhơn'], CT: ['Can Tho campus', 'cơ sở Cần Thơ'], N: ['Da Nang campus', 'cơ sở Đà Nẵng'],
};
const TEN_KY_NANG: Record<KyNang, [string, string]> = { NGHE: ['Listening', 'phần Nghe'], NOI: ['Speaking', 'phần Nói'], DOC: ['Reading', 'phần Đọc'], VIET: ['Writing', 'phần Viết'] };

/** Số thứ tự đề: số của trường (NO3) trước, rồi số ghi trong tên ("Đề 14", "Đề số 7", "Đề 7a"), rồi số trong mã. */
export function soDe(e: DeTho): string | null {
  const code = String(e.code || '').toUpperCase();
  const t = String(e.title || '');
  const m = /(?:^|[-_])NO(\d{1,2})/.exec(code) ?? /Đề(?: thi (?:cuối kỳ|thực hành))?(?: số)? (\d{1,3}[a-zA-Z]?)(?![\da-zA-Z])/.exec(t)
    ?? /Practice Final (\d{1,2})\b/.exec(t) ?? /^(?:TS-)?(?:FE|PE|DE)-?D?0*(\d{1,3})(?:-|$)/.exec(code) ?? /^[A-Z]{3}-D(\d{1,3})$/.exec(code)
    ?? /^Q\d+-(\d{1,2}[A-Z]?)$/.exec(code);
  return m ? m[1].replace(/^0+(?=\d)/, '').toLowerCase() : null;
}

export function nhanDe(e: DeTho): string {
  const loai = loaiDe(e);
  const code = String(e.code || '').toUpperCase();
  const [tenEn = '', tenVi = tenEn] = String(e.title || '').split('|||');
  const p = phanMa(e.code);
  const en: string[] = []; const vi: string[] = [];
  const them = (a: string, b: string) => { en.push(a); vi.push(b); };

  if (loai === 'PT') {
    const pt = /PT(\d+)/.exec(code) ?? /Progress Test (\d+)/i.exec(tenEn);
    const ch = /(?:^|BL\d)Q(\d+)-/.exec(code);
    if (/^ME\d/.test(code)) them('Midterm', 'Giữa kỳ');
    else if (pt) them(`Progress test ${pt[1]}`, `Kiểm tra tiến độ ${pt[1]}`);
    else if (ch) them(`Chapter ${ch[1]} quiz`, `Quiz chương ${ch[1]}`);
    else them('Quiz', 'Quiz');
  } else if (loai === 'PE') them('Practical exam', 'Thi thực hành');
  else them('Final exam', 'Cuối kỳ');

  const kn = kyNangDe(e);
  if (kn) them(TEN_KY_NANG[kn][0], TEN_KY_NANG[kn][1]);
  const b = /Block ?(\d)(?!\d)/i.exec(tenEn) ?? /(?:^|[^A-Z])(?:B|BL|BLOCK\s?)(\d)(?!\d)/.exec(code);
  if (b) them(`Block ${b[1]}`, `Block ${b[1]}`);
  if (p.includes('RE') || /\b(RE|Retake)\b/.test(tenEn) || /2NDFE/.test(code)) them('retake', 'thi lại');
  const cs = Object.keys(COSO).find((k) => new RegExp(`(?:^|-|NO\\d{1,2}|-[FP]E)${k}(?:-|$)`).test(code));
  if (cs) them(COSO[cs][0], COSO[cs][1]);
  const ca = /-C(\d)(?:FE)?(?:-|$)/.exec(code);
  if (ca) them(`shift ${ca[1]}`, `ca ${ca[1]}`);
  const so = soDe(e);
  if (so) them(`paper ${so}`, `đề số ${so}`);

  // Phần mô tả riêng của đề ("Sneaker Collection", "CSDL nhân sự"): bỏ mã môn, chữ loại đề, học kỳ.
  const a = moTaRieng(tenEn); const c = moTaRieng(tenVi);
  if (a && !(loai === 'PT' && /^(Quiz|Progress Test)/i.test(a))) them(/^authored$/i.test(a) ? 'practice paper' : a, c || a);
  return `${en.join(', ')}|||${vi.join(', ')}`;
}

/** Phần tên có nghĩa với người đọc; tên chỉ gồm mã, học kỳ, số đề thì trả rỗng. */
function moTaRieng(ten: string): string {
  if (/original paper|đề gốc/i.test(ten)) return '';
  let s = ten.replace(/&amp;/g, '&').replace(/(?:Practical Exam|Final Exam|Advanced Practice|Passage|Set|Paper|Đề(?: thực hành)?|Luyện tập Nâng cao) \d+(?: ?\([^)]*\))? ?: /gi, ': ').replace(/\((self-composed|tự soạn[^)]*|Nâng cao)\)/gi, '');
  // "PMG201c.PE3 – E-Commerce…" / "Reading — Passage 9: Schmidt's room" / "PE Đề 4 — Practical Exam (SP26 - PE - 6)"
  const sau = /[–—:]\s*([^–—:]*[A-Za-zÀ-ỹ][^–—]*)$/.exec(s);
  const ngoac = [...s.matchAll(/\(([^()]*(?:\([^()]*\)[^()]*)?)\)/g)].map((m) => m[1]);
  const chon = [...(sau ? [sau[1].replace(/\([^)]*\)/g, '')] : []), ...ngoac.flatMap((x) => x.split(/\s[·-]\s|, /))];
  const rac = /^(\W|\d|_|and|và|SP|SU|FA|SUM|SPRING|SUMMER|FALL|20\d\d|FE|PE|RE|PT|ME|QUIZ|TEST|EXAM|FINAL|PRACTICAL|PRACTICE|MIDTERM|PROGRESS|PAPER|TRIAL|SAMPLE|RETAKE|BLOCK|SLOT|BL|NO|DE|B|W|L|R|S|KZ|SET|PASSAGE|2ND|T|HCM|BST|QUESTIONS|CÂU|WRITING|VIẾT|LUẬN|ĐN|CT|FO|KỲ|TIẾN|ĐỘ|THI|CUỐI|KHOÁ|THỰC|HÀNH|LẠI|GIỮA|KIỂM|TRA|ĐỀ|SỐ|CHƯƠNG|CHAPTER|ORIGINAL|SE|[A-Z]{2,4}\d{3}[A-Z]?|\s)*$/iu;
  s = chon.map((x) => x.trim()).map((x) => x.replace(/^[:\s]+/, '')).filter((x) => x && !rac.test(x) && x.length > 2).join(', ');
  return s.length > 90 ? `${s.slice(0, 88).replace(/\s+\S*$/, '')}…` : s;
}

// ── Điểm đạt ─────────────────────────────────────────────────────────
/**
 * Chủ web chốt 22/12/2026 (EX-07): đề FE, PE, PT đạt từ 5,0 trên thang 10, đúng 5,0 là đạt. Đề thang khác thang 10
 * thì lấy một nửa tổng điểm; đề tổng 8,5 tới 10,25 (cộng dồn điểm từng câu) vẫn là 5.
 */
export function diemDat(tongDiem: number): number {
  const t = Number(tongDiem) || 10;
  return t >= 8 && t <= 12 ? 5 : Math.round(t * 50) / 100;
}

/** Mức đạt để ghi ở trang xem lại: lượt cũ đã được chấm "đạt" theo mức 4 thì ghi 4, không tự đổi kết quả đã có. */
export function diemDatCuaLuot(tongDiem: number, diem: number | null, dat: boolean | null): number {
  const chuan = diemDat(tongDiem);
  if (dat === true && diem != null && diem < chuan) return Math.round((Number(tongDiem) || 10) * 40) / 100;
  return chuan;
}

/** Môn có đề thực hành là viết mã ⇒ ngôn ngữ mặc định. Đề ảnh của các môn này làm trên máy rồi nộp .zip, hoặc gõ mã tại phòng, không phải gõ bài luận. */
const NGON_MON: Record<string, string> = {
  PRF192: 'c', PRF193: 'c', PCP291: 'cpp', CSD201: 'java', CSD202: 'cpp', CSD203: 'python', PRO192: 'java', PFP191: 'python', PRP201C: 'python', APO201C: 'python',
  PRJ301: 'java', PRJ302: 'java', HSF302: 'java', SBA301: 'java', PRN212: 'csharp', PRN222: 'csharp', PRN232: 'csharp', PRU213: 'csharp', DBI202: 'sql',
  SDN302: 'javascript', MMA301: 'javascript', FER202: 'javascript', WED201C: 'html',
};
export const ngonMon = (ma: string | null | undefined): string | null => NGON_MON[String(ma ?? '').toUpperCase()] ?? null;
