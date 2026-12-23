/**
 * Từ khoá trong đề (23/12/2026): mọi câu ở phòng ôn đều có, lấy ngay từ chữ đề, không gọi AI.
 * Từ điển dựng sẵn ở content/exams/_tu-khoa/tu-dien.json (scripts/exam-tu-khoa/dung.mjs) từ các sổ từ theo môn của web. Một từ mang nghĩa
 * theo ĐÚNG MÔN: sổ của chính môn trước, rồi sổ các môn cùng nhóm, rồi từ đọc đề và từ thường; không lấy nghĩa của môn khác ngành.
 */
import fs from 'node:fs';
import path from 'node:path';
import { giaiMaThucThe, RE_THE_HTML } from '../../utils/boTheHtml.js';
import { prisma } from '../../config/database.js';
import { getPreferences, updatePreferences } from '../userPreferences.service.js';
import { locChuMay, type BanChu } from './chuDe.js';
import { chuTrongAnh } from './deAnh.js';
import { thongTinMon, type NhomMon } from './monThi.js';

export type NnDe = 'en' | 'ja' | 'zh';
export interface TuKhoa { /** Dạng từ điển. */ tu: string; doc: string | null; vi: string; /** Thuật ngữ của môn (true) hay từ thường. */ mon: boolean; /** Câu ngắn trong chính đề có từ này. */ vd: string; nn: NnDe }
type Muc = [string, string, string, string, string[]?];
interface The { chu: string; doc: string; nghia: string; nguon: string; tu: string[]; hoa: boolean }

interface Kho extends Record<NnDe, Muc[]> { /** Nghĩa đã được bản dịch đề xác nhận, theo nhóm môn ('*' = mọi nhóm). */ nghia: Record<string, Record<string, string>>; /** Từ ai cũng biết, không cần dạy. */ quen: string[] }
let kho: Kho | null = null;
const napKho = () => (kho ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'exams', '_tu-khoa', 'tu-dien.json'), 'utf8')) as Kho; } catch { return { en: [], ja: [], zh: [], nghia: {}, quen: [] }; } })());

export const nnCuaMon = (ma: string): NnDe => (/^(?:JPD|JIT)/i.test(ma) ? 'ja' : /^(?:CHN|CHI)/i.test(ma) ? 'zh' : 'en');

/** Sổ được dùng cho mỗi nhóm môn, ngoài sổ của chính môn. Tên bắt đầu bằng @ là nhóm soạn thêm trong bo-sung.txt. */
export const NHOM_TU: Record<string, string[]> = {
  'lap-trinh': ['prf192', 'pro192', 'lab211', 'csd201', 'csd203', 'dbi202', 'prj301', 'wed201c', 'fer202', 'sdn302', 'mma301', 'prm392', 'prn212', 'prn222', 'prn232', 'hsf302', 'sba301', 'pru213', 'swe201c', 'swr302', 'swt301', 'swd392', 'wdp301', 'cntt', '@cong-nghe'],
  'he-thong': ['cea201', 'csi104', 'osg202', 'nwc203c', 'nwc204', 'iot102', 'cntt', '@cong-nghe', '@bao-mat', '@dien-tu'],
  toan: ['mae101', 'mad101', 'mas291', 'csi104'],
  'ngon-ngu': ['enw492c', 'ssl101c'],
  'chinh-tri': ['@chinh-tri', '@kinh-te'],
  'thiet-ke': ['wdu203c', '@thiet-ke', '@kinh-doanh'],
  'kinh-doanh': ['exe101', 'exe201', 'pmg201c', 'van-phong', 'tmdt-logistics', '@kinh-doanh', '@kinh-te', '@ke-toan', '@luat'],
  'ky-nang': ['@ky-nang', 'ssg104', 'ssl101c', 'exe101', 'van-phong', '@kinh-doanh'],
};
const DOC_DE = new Set(['doc-de-thi', 'doc-de-thi-2']);
/** Môn mà nhóm chung chưa đủ hoặc lệch nghĩa. */
const RIENG: Array<[RegExp, string[]]> = [
  [/^(?:DBI|DBM|DBS)/i, ['@csdl']], [/^IOT/i, ['@dien-tu']],
  [/^MAS/i, ['mas291']], [/^SSG/i, ['ssg104', '@ky-nang']], [/^PMG|^SPM/i, ['pmg201c']], [/^ENW/i, ['enw492c']], [/^WDU|^MED|^HOA|^DET|^AET/i, ['wdu203c']], [/^(?:AIL|NLP|CPV|REL|AIC|DSS|BDI|BDT|MIP|BPS)/i, ['@ai', 'mas291', 'mae101']],
  [/^(?:IA|HOD|CRY|FRS|IAP)|authentication/i, ['@bao-mat', 'nwc203c', 'osg202']], [/^(?:ELC|EMF|EEI|EBS|DIC|DGT|DCD|MCP|MCE|ICI|SDI|FAP)/i, ['@dien-tu', 'cea201', 'iot102', 'mae101']],
  [/^(?:ECO|IBC|IBF|IBI)/i, ['@kinh-te', '@kinh-doanh']], [/^(?:ACC|FIN|FIM)/i, ['@ke-toan', '@kinh-doanh', '@kinh-te']], [/^(?:LAW|IPR|IEI)/i, ['@luat', '@ke-toan', '@kinh-doanh']], [/^(?:GL|SCM|LOS|GSF)/i, ['tmdt-logistics', '@kinh-doanh']],
  [/^(?:MK|BRA|PRE|IMC|CAA|CCM|CCO|MCO|MMP|CSP|MSM|RMC|EVN|SAL|BKG)/i, ['@truyen-thong', '@kinh-doanh']], [/^(?:ITE302|ITE303)/i, ['ite302c', 'ite303c']], [/^(?:VNC|LAE|LIT)/i, ['@chinh-tri', '@van-hoa']], [/^(?:docker|git|github|nginx|deploy|observ|object|socket|redis)/i, ['@cong-nghe']],
];

/** Các dạng gốc của một từ tiếng Anh: hooks ⇒ hook, applied ⇒ apply, running ⇒ run. */
export function dangGoc(tu: string): string[] {
  const t = tu.toLowerCase().replace(/['’]s$/, ''); const r = [t]; const them = (x: string) => { if (x.length > 1 && !r.includes(x)) r.push(x); };
  if (t.length > 3) {
    if (t.endsWith('ies') || t.endsWith('ied')) them(`${t.slice(0, -3)}y`);
    if (/(?:s|x|z|ch|sh)es$/.test(t)) them(t.slice(0, -2));
    if (t.endsWith('ices')) { them(`${t.slice(0, -4)}ex`); them(`${t.slice(0, -4)}ix`); }
    if (/[^su]s$/.test(t)) them(t.slice(0, -1));
    for (const d of ['ed', 'ing']) if (t.endsWith(d) && t.length >= d.length + 3) { const g = t.slice(0, -d.length); if (g.at(-1) === g.at(-2) && !/[lsz]$/.test(g)) them(g.slice(0, -1)); them(g); them(`${g}e`); }
  }
  return r;
}
const TACH = /[a-z][a-z0-9+#]*(?:['’-][a-z0-9]+)*/gi;

type Bang = Map<string, The[]>;
interface BangMon { chinh: Bang; thuong: Bang; viet: Array<[string, The]> }
const nhoBang = new Map<string, BangMon>();
const cacNghia = (s: string) => s.split(' · ').flatMap((p) => p.replace(/^\([^)]*\)\s*/, '').split(/[;,/:]/)).map((x) => x.replace(/\([^()]*\)/g, '').trim()).filter((x) => x.length > 1);
function bangCuaMon(ma: string, nhom: NhomMon): BangMon {
  const k = ma.toUpperCase(); const co = nhoBang.get(k); if (co) return co;
  const { en, nghia: hoc, quen } = napKho(); const boQuen = new Set(quen);
  const rieng = RIENG.filter(([r]) => r.test(ma)).flatMap(([, x]) => x); const thuTu = [ma.toLowerCase(), ...rieng, ...(NHOM_TU[nhom] ?? [])]; const bac = new Map(thuTu.map((x, i) => [x, i] as const).reverse());
  const tin = new Set([...rieng, thuTu.find((x) => x.startsWith('@')) ?? '']);
  const chinh: Bang = new Map(); const thuong: Bang = new Map(); const viet = new Map<string, The>();
  const them = (b: Bang, t: The, uu: number, bacCu: Map<string, number>) => {
    const khoa = t.chu.toLowerCase(); const cu = bacCu.get(khoa); if (cu != null && cu <= uu) return;
    const goc = t.tu[0]; const ds = (b.get(goc) ?? []).filter((x) => x.chu.toLowerCase() !== khoa); ds.push(t); ds.sort((a, c) => c.tu.length - a.tu.length); b.set(goc, ds); bacCu.set(khoa, uu);
  };
  const c1 = new Map<string, number>(); const c2 = new Map<string, number>();
  for (const [chu, doc, nghia, nguon] of en) {
    const sach = chu.replace(/\([^()]*\)/g, '').replace(/…|\.\.\./g, '').trim(); const tu = sach.match(TACH)?.map((x) => x.toLowerCase()) ?? [];
    if (!tu.length || tu.length > 5 || tu.length !== sach.split(/\s+/).length) continue;
    const t: The = { chu: sach, doc, nghia, nguon, tu, hoa: sach.length <= 5 && sach === sach.toUpperCase() && /[A-Z]{2}/.test(sach) };
    const kh = sach.toLowerCase(); const u = bac.get(nguon); const daHoc = hoc[kh]?.[nhom] ?? hoc[kh]?.['*'];
    if (nguon.startsWith('@') && u != null) for (const x of cacNghia(nghia)) if (x.includes(' ') && x.length >= 6 && !viet.has(tron(x))) viet.set(tron(x), t);
    // Sổ của chính môn, nhóm soạn riêng cho môn và nhóm @ đầu tiên: tin luôn (nhóm @ xa hơn thì không: "security" ở SCM302 không phải chứng khoán). Sổ môn cùng nhóm: từ đơn phải có nghĩa đã được bản dịch đề xác nhận.
    if (u != null && (u === 0 || (nguon.startsWith('@') && tin.has(nguon)) || tu.length > 1)) { them(chinh, t, u, c1); continue; }
    if (u != null && daHoc && cacNghia(nghia).some((x) => tron(x) === tron(daHoc))) { them(chinh, { ...t, nghia: daHoc }, u, c1); continue; }
    if (DOC_DE.has(nguon) && tu.length > 1) { them(thuong, t, 0, c2); continue; }
    if (daHoc && !boQuen.has(kh)) them(thuong, { ...t, nghia: daHoc }, /^[A-C]/.test(nguon) || DOC_DE.has(nguon) ? 1 : 2, c2);
  }
  const v = { chinh, thuong, viet: [...viet].sort((a, b) => b[0].length - a[0].length) }; if (nhoBang.size > 40) nhoBang.clear(); nhoBang.set(k, v); return v;
}

const tron = (s: string) => s.toLowerCase().normalize('NFC');
/** Mục nhiều nghĩa: lấy nghĩa có trong chính bản dịch của câu, không có thì lấy nghĩa ghi nhãn đúng môn, cuối cùng là nghĩa đầu. */
export function chonNghia(nghia: string, ma: string, nhom: string, viDe: string, chu = ''): string {
  const phan = nghia.split(' · ').map((p) => { const m = /^\(([^)]{2,40})\)\s*/.exec(p) ?? /\(([^()]{2,40})\)/.exec(p.slice(0, 40)); return { nhan: m?.[1] ?? '', than: p.replace(/^\([^)]{2,40}\)\s*/, '').trim() }; });
  const ngan = (x: string) => { const [d0, ...con] = x.replace(/\([^()]{12,}\)/g, '').replace(/ {2,}/g, ' ').split(/[;:]\s|\s[–—]/).map((k) => k.trim()); let y = (chu && tron(d0) === tron(chu) && con.length ? con.join(', ') : d0).trim(); if (y.length > 34 && y.indexOf(' (') > 2) y = y.slice(0, y.indexOf(' (')); y = y.split(/,\s/).filter((k, n) => !n || !/^(?:ký hiệu|viết tắt|tức|vd|ví dụ|giống|còn gọi)/.test(k)).join(', '); return (y.length > 46 ? y.split(/,\s/)[0] : y).trim(); };
  const v = tron(viDe);
  // Chỉ dò trong phần nghĩa, không dò trong phần giảng giải sau gạch dài hay dấu hai chấm (chữ ở đó thuộc khái niệm khác).
  if (v) for (const p of phan) for (const x of p.than.replace(/\([^()]*\)/g, '').split(/[–—:]/)[0].split(/[;,/]/)) { const y = x.trim(); if (y.length >= 3 && y.length <= 40 && tron(y) !== tron(chu) && v.includes(tron(y))) return y; }
  const NHAN: Record<string, RegExp> = { toan: /toán|thống kê|đại số|phân phối/, 'lap-trinh': /lập trình|OOP|web|CSDL|HTML|CSS|CTDL|C\b|phần mềm|kiểm thử|SWR|SWT/, 'he-thong': /mạng|phần cứng|HĐH|bộ nhớ|mạch|CPU|kiến trúc/, 'kinh-doanh': /quy trình|PMG|kinh/ };
  const dung = phan.find((p) => p.nhan && p.nhan.toUpperCase().includes(ma.toUpperCase())) ?? phan.find((p) => p.nhan && NHAN[nhom]?.test(p.nhan) && !/[A-Z]{3}\d{3}/.test(p.nhan)) ?? phan[0];
  return ngan(dung.than);
}

/** Bỏ mã, công thức và thẻ khỏi đề, chỉ giữ chữ để dò từ. */
export function chuDeDoc(html: string): string {
  let s = html;
  for (const the of ['pre', 'code']) {
    let ra = ''; let vt = 0;
    for (let i = s.indexOf(`<${the}`); i >= 0; i = s.indexOf(`<${the}`, vt)) { const j = s.indexOf(`</${the}>`, i); if (j < 0) break; ra += `${s.slice(vt, i)} `; vt = j + the.length + 3; }
    s = ra + s.slice(vt);
  }
  return giaiMaThucThe(s.replace(RE_THE_HTML, ' ')).replace(/\$[^$\n]{1,300}\$/g, ' ').replace(/\u00a0/g, ' ');
}
const cauChua = (chu: string, tu: number, den: number): string => {
  let a = tu; while (a > 0 && !/[.?!。？！\n]/.test(chu[a - 1]) && tu - a < 110) a -= 1; let b = den; while (b < chu.length && !/[.?!。？！\n]/.test(chu[b]) && b - den < 110) b += 1;
  if (a > 0 && tu - a >= 110) a = chu.indexOf(' ', a) + 1; if (b < chu.length && b - den >= 110) b = chu.lastIndexOf(' ', b);
  const x = chu.slice(a, b + (/[?？!！。.]/.test(chu[b] ?? '') ? 1 : 0)).replace(/\s+/g, ' ').trim(); return `${a > 0 && tu - a >= 110 ? '… ' : ''}${x}${b < chu.length && b - den >= 110 ? ' …' : ''}`;
};

export interface DeDo { en: string; vi: string; /** Các phương án, tiếng Anh. */ pa: string[] }
export const TRAN_TU = 8;
const laTiengViet = (s: string) => { const c = s.match(/\p{L}/gu)?.length ?? 0; return c > 12 && (s.match(/[ăâđêôơưạ-ỹáàãéèíìóòõúùý]/gi)?.length ?? 0) / c > 0.12; };
/** Đề gốc bằng tiếng Việt (lý luận chính trị): hiện thuật ngữ tiếng Anh tương ứng, để đọc được đề bản tiếng Anh. */
function doViet(viet: Array<[string, The]>, chu: string): TuKhoa[] {
  const s = tron(chu); const phu: Array<[number, number]> = []; const ra: Array<TuKhoa & { i: number }> = [];
  for (const [x, t] of viet) {
    const i = s.indexOf(x); const j = i + x.length; if (i < 0 || phu.some(([a, b]) => i < b && j > a) || /\p{L}/u.test(s[i - 1] ?? '') || /\p{L}/u.test(s[j] ?? '')) continue;
    phu.push([i, j]); ra.push({ tu: t.chu, doc: t.doc || null, vi: x, mon: true, vd: cauChua(chu, i, j), nn: 'en', i }); if (ra.length >= TRAN_TU) break;
  }
  return ra.sort((a, b) => a.i - b.i).map(({ i: _, ...x }) => x);
}
function doAnh(ma: string, d: DeDo): TuKhoa[] {
  const { nhom } = thongTinMon(ma, ma); const { chinh, thuong, viet } = bangCuaMon(ma, nhom);
  const chu = [d.en, ...d.pa].join('\n');
  if (laTiengViet(chu)) return doViet(viet, chu); // "linked-list" không có trong từ điển nhưng "linked list" thì có: từ có gạch nối mà không khớp nguyên thì tách rời.
  const tk = [...chu.matchAll(TACH)].flatMap((m) => { const d = dangGoc(m[0]); if (!m[0].includes('-') || d.some((g) => chinh.has(g) || thuong.has(g))) return [{ g: m[0], i: m.index!, d }]; let i = m.index!; return m[0].split('-').map((g) => { const x = { g, i, d: dangGoc(g) }; i += g.length + 1; return x; }).filter((x) => x.g); });
  const thay = new Map<string, { t: The; mon: boolean; i: number; j: number }>(); const phu = new Set<number>();
  for (const [bang, mon] of [[chinh, true], [thuong, false]] as const) for (let k = 0; k < tk.length; k++) {
    if (phu.has(k)) continue;
    let hop: The | undefined;
    for (const g of tk[k].d) { for (const t of bang.get(g) ?? []) if ((!hop || t.tu.length > hop.tu.length) && t.tu.every((x, n) => tk[k + n] && (tk[k + n].d.includes(x) || dangGoc(x)[0] === tk[k + n].d[0])) && (!t.hoa || tk[k].g === t.chu)) hop = t; if (hop && hop.tu.length > 1) break; }
    if (!hop) continue;
    for (let n = 0; n < hop.tu.length; n++) phu.add(k + n);
    if (hop.chu.toLowerCase() === 'key' && tk[k + 1]?.d.some((x) => SAU_KEY.has(x))) hop = { ...hop, nghia: 'chính, then chốt' };
    const kh = hop.chu.toLowerCase(); if (!thay.has(kh)) { const c = tk[k + hop.tu.length - 1]; thay.set(kh, { t: hop, mon, i: tk[k].i, j: c.i + c.g.length }); }
  }
  const het = [...thay.values()]; const ds = het.filter((x) => !BO.has(x.t.chu.toLowerCase()));
  const mon = ds.filter((x) => x.mon); const th = ds.filter((x) => !x.mon);
  // Câu quá ngắn: thêm mẫu câu hỏi ("which of the following") để người mới vẫn có chỗ bám.
  const khung = ds.length < 3 ? het.filter((x) => BO.has(x.t.chu.toLowerCase()) && x.t.tu.length > 1) : [];
  return [...mon, ...th, ...khung].slice(0, TRAN_TU).map((x) => ({ tu: x.t.chu, doc: x.t.doc || null, vi: chonNghia(x.t.nghia, ma, nhom, d.vi, x.t.chu), mon: x.mon, vd: cauChua(chu, x.i, x.j), nn: 'en' as const }));
}
/** "key benefit", "key element": key là tính từ, không phải khoá của bảng dữ liệu. */
const SAU_KEY = new Set('benefit element feature characteristic factor concept difference role step principle point aspect advantage purpose component idea objective goal activity stakeholder issue challenge message term word driver task responsibility practice consideration part area process metric success requirement attribute property question limitation strength player skill trait resource reason input output deliverable performance information'.split(' '));
/** Chữ của khung đề thi, câu nào cũng có nên không phải thứ cần học lại mỗi câu. */
const BO = new Set(['is correct', 'is true', 'is false', 'are true', 'are correct', 'except', 'which of the following', 'which of the following statements', 'none of these', 'choose the correct answer', 'select the correct answer', 'one of the following', 'most correct', 'answer the question', 'is not', 'does not', 'do not', 'cannot', 'its', 'their', 'them', 'her', 'his', 'our', 'us', 'five', 'either', 'following', 'choose', 'answer', 'correct', 'question', 'picture', 'option', 'choice', 'statement', 'select', 'above', 'below', 'none of the above', 'all of the above', 'is', 'be', 'a', 'an', 'the', 'have', 'do', 'which', 'what', 'when', 'where', 'who', 'how', 'why', 'none', 'all', 'both', 'not', 'and', 'or', 'only', 'true', 'false', 'one', 'two', 'three', 'four', 'can', 'may', 'must', 'will', 'should', 'would', 'could', 'use', 'other', 'some', 'any', 'each', 'if', 'then', 'than', 'very', 'more', 'most', 'many', 'much']);

// ── Tiếng Nhật, tiếng Trung: không có khoảng trắng nên dò chuỗi dài nhất trong bảng dạng ──
const nhoA = new Map<NnDe, { bang: Map<string, Muc>; max: number }>();
function bangA(nn: 'ja' | 'zh') {
  const co = nhoA.get(nn); if (co) return co;
  const bang = new Map<string, Muc>(); let max = 1;
  for (const m of napKho()[nn]) for (const x of m[4] ?? [m[0]]) if (x && !bang.has(x) && !BO_A.has(x)) { bang.set(x, m); max = Math.max(max, x.length); }
  const v = { bang, max: Math.min(max, 12) }; nhoA.set(nn, v); return v;
}
const BO_A = new Set(['です', 'から', 'まで', 'ので', 'ません', 'ました', 'ます', 'する', 'した', 'して', 'こと', 'もの', 'ところ', 'ない', 'いる', 'ある', 'なる', 'という', 'として', '的', '了', '是', '不', '在', '我', '你', '他', '她', '们', '的话', '一']);
function doA(nn: 'ja' | 'zh', d: DeDo): TuKhoa[] {
  const { bang, max } = bangA(nn); const chu = [d.en, ...d.pa].join('\n'); const ra = new Map<string, TuKhoa>();
  // Câu hỏi cách đọc hoặc nghĩa của chữ: từ đang bị hỏi mà hiện sẵn cách đọc là lộ đáp án.
  const hoi = new Set(d.pa.map((x) => x.replace(/\s/g, ''))); const trongNgoac = [...chu.matchAll(/[【\[]([^】\]]{1,14})[】\]]/g)].map((m) => m[1]);
  const la = (c: string | undefined) => !!c && /[\u3040-\u30ff\u3400-\u9fff々ー]/.test(c); const han = (c: string | undefined) => !!c && /[\u3400-\u9fff々]/.test(c); const hira = (c: string | undefined) => !!c && /[\u3040-\u309f]/.test(c);
  let lo1 = false; // vừa bỏ qua một chữ hiragana không rõ từ nào: đoạn kana kế tiếp có thể chỉ là đuôi của từ đó
  for (let i = 0; i < chu.length;) {
    if (!la(chu[i])) { i += 1; lo1 = false; continue; }
    let m: Muc | undefined; let n = 0;
    for (let k = Math.min(max, chu.length - i); k > 0; k--) { const x = bang.get(chu.slice(i, i + k)); if (x && !(k === 1 && (han(chu[i - 1]) || han(chu[i + 1]))) && !(nn === 'ja' && [...chu.slice(i, i + k)].every(hira) && (lo1 || (hira(chu[i + k]) && !/ま$/.test(chu.slice(i, i + k)) && !/[はがをにでへともののねよかだなやまし]/.test(chu[i + k]))))) { m = x; n = k; break; } }
    if (!m) { lo1 = hira(chu[i]) && !/[はがをにでへともの]/.test(chu[i]); i += 1; continue; }
    lo1 = false;
    const lo = hoi.has(m[0]) || hoi.has(m[1]) || trongNgoac.some((x) => x.includes(chu.slice(i, i + n)) || (m![4] ?? []).some((y) => x.includes(y)));
    if (!lo && !ra.has(m[0])) ra.set(m[0], { tu: m[0], doc: m[1] || null, vi: chonNghia(m[2], '', 'ngon-ngu', ''), mon: ['dekiru', 'jpd113'].includes(m[3]) || nn === 'zh', vd: cauChua(chu, i, i + n), nn });
    i += n;
  }
  return [...ra.values()].slice(0, TRAN_TU);
}

export function tuKhoaCuaDe(ma: string, d: DeDo): TuKhoa[] {
  if (/^\s*Page \d+\/\d+ {1,3}of the original paper/.test(d.en)) return []; // câu chỉ có ảnh, chưa có chữ
  const nn = nnCuaMon(ma); if (nn === 'en') return doAnh(ma, d);
  const a = doA(nn, d); return a.length >= 3 ? a : [...a, ...doAnh(ma, d)].slice(0, 6);
}

/** "EN|||VI" hoặc cặp .ml-en, .ml-vi ⇒ hai nửa chữ thuần. */
function haiNua(html: unknown): [string, string] {
  const s = String(html ?? ''); const i = s.indexOf('|||'); if (i >= 0) return [chuDeDoc(s.slice(0, i)), chuDeDoc(s.slice(i + 3))];
  const j = s.search(/<(?:div|span)[^>]{0,80}\bml-vi\b/); return j > 0 ? [chuDeDoc(s.slice(0, j)), chuDeDoc(s.slice(j))] : [chuDeDoc(s), ''];
}
export interface CauDo { prompt?: string | null; options?: unknown; docMay?: string | null; banChu?: Pick<BanChu, 'prompt' | 'options' | 'tu'> | null }
/** Từ khoá của một câu: từ bản chữ đã dịch nếu có, không thì chữ máy đọc, không thì chính câu chữ. Từ CuongMini đã chọn khi dịch đứng trước. */
export function tuKhoaCuaCau(ma: string | null | undefined, q: CauDo): TuKhoa[] {
  if (!ma) return [];
  const pa = q.banChu ? q.banChu.options : (Array.isArray(q.options) ? q.options : []).map((o) => (o as { text?: string })?.text ?? '');
  const [en, vi] = q.banChu ? haiNua(q.banChu.prompt) : q.docMay ? [q.docMay, ''] : haiNua(q.prompt);
  const hai = pa.map(haiNua); const de = { en, vi: [vi, ...hai.map((x) => x[1])].join(' '), pa: q.docMay && !q.banChu ? [] : hai.map((x) => x[0]) };
  const ds = tuKhoaCuaDe(ma, de); const ai = (q.banChu?.tu ?? []).filter((x) => x.en && x.vi);
  if (!ai.length) return ds;
  const co = new Map(ds.map((x) => [x.tu.toLowerCase(), x])); const dau = ai.map((x) => { const y = co.get(x.en.toLowerCase()); co.delete(x.en.toLowerCase()); return { tu: x.en, doc: y?.doc ?? null, vi: x.vi, mon: true, vd: y?.vd ?? '', nn: y?.nn ?? nnCuaMon(ma) } as TuKhoa; });
  return [...dau, ...co.values()].slice(0, TRAN_TU + 2);
}

// ── Từ của cả môn, để ôn thẻ ──
/** Câu ví dụ tốt: đủ câu, không cụt vì phần mã đã bỏ, dài vừa một dòng. */
const diemVd = (v: string) => { const n = v.trim().split(/\s+/).length; return (/[.?!。？]$/.test(v) ? 2 : 0) + (/^[A-Z\u3040-\u9fff]/.test(v) ? 2 : 0) + (/ [,.;:]|, ,|\( ?\)|…|_{2}/.test(v) ? -3 : 0) + (n >= 5 && n <= 16 ? 3 : n > 24 || n < 4 ? -2 : 0); };
const hayHon = (a: string, b: string) => diemVd(a) > diemVd(b);
export interface TuMon extends TuKhoa { /** Số câu trong kho đề có từ này. */ n: number }
const nhoMon = new Map<string, { luc: number; v: { tu: TuMon[]; soCau: number; coTu: number } }>();
export async function tuCuaMon(courseId: number, ma: string, courseCode: string | null): Promise<{ tu: TuMon[]; soCau: number; coTu: number }> {
  const co = nhoMon.get(ma); if (co && Date.now() - co.luc < 3_600_000) return co.v;
  const qs = await prisma.examQuestion.findMany({ where: { exam: { courseId, isPublished: true }, OR: [{ kind: 'MCQ' }, { imageUrl: { not: null } }] }, select: { prompt: true, options: true, imageUrl: true, sortOrder: true, exam: { select: { code: true } } } });
  const D = new Map<string, { t: TuKhoa; n: number; vi: Map<string, number> }>(); let coTu = 0; const thay = new Set<string>();
  for (const q of qs) {
    const khoa = String(q.prompt).length > 160 ? q.prompt : ''; if (khoa && thay.has(khoa)) continue; if (khoa) thay.add(khoa); // câu lặp giữa các đề chỉ tính một lần
    const ds = tuKhoaCuaCau(ma, { prompt: q.prompt, options: q.options, docMay: q.imageUrl ? locChuMay(chuTrongAnh(courseCode, q.exam.code, q.sortOrder) ?? '') || null : null }); if (ds.length) coTu += 1;
    for (const t of ds) { const k = t.tu.toLowerCase(); const o = D.get(k) ?? { t, n: 0, vi: new Map() }; o.n += 1; o.vi.set(t.vi, (o.vi.get(t.vi) ?? 0) + 1); if (hayHon(t.vd, o.t.vd)) o.t = { ...t, mon: o.t.mon || t.mon }; D.set(k, o); }
  }
  const tu = [...D.values()].filter((o) => o.n > 1 || o.t.mon).map((o) => ({ ...o.t, vi: [...o.vi].sort((a, b) => b[1] - a[1])[0][0], n: o.n })).sort((a, b) => Number(b.mon) - Number(a.mon) || b.n - a.n || a.tu.localeCompare(b.tu)).slice(0, 500);
  const v = { tu, soCau: qs.length, coTu }; if (nhoMon.size > 60) nhoMon.clear(); nhoMon.set(ma, { luc: Date.now(), v }); return v;
}

export const tuThuoc = async (userId: number) => (await getPreferences(userId)).preferences.phongThi?.tuThuoc ?? [];
export async function ghiTuThuoc(userId: number, b: { them?: unknown; bo?: unknown }) { return (await updatePreferences(userId, { preferences: { phongThi: { tuThuoc: { them: b.them, bo: b.bo } } } })).preferences.phongThi?.tuThuoc ?? []; }
