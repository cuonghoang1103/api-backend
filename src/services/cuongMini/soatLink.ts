/**
 * SOÁT LINK NỘI BỘ Ở ĐẦU RA (24/12/2026). Model hay ghép địa chỉ từ mã môn ("/courses/prn212") trong khi slug thật khác hẳn. Lời dặn không đủ, nên mọi
 * link về cuongthai.com trong câu trả lời phải qua đây: có trong lời dặn (dữ liệu máy chủ đưa ra), hoặc là trang tĩnh có thật, hoặc là khoá, bài, đề, bộ bài
 * có trong kho. Link lạ: sửa được bằng mã môn thì sửa; không thì link Markdown bỏ địa chỉ giữ chữ, địa chỉ trần lùi về trang cha.
 * Chạy trên luồng chảy chữ, giữ lại phần đuôi có thể đang dở một link. Khối mã (```) thì để nguyên.
 */
import { DUONG_DONG, DUONG_TINH } from '../../config/duongWeb.gen.js';
import { khoHienCo, laMaMon, type KhoChuDe } from '../search/khoaTheoChuDe.js';
import { soDemHienCo } from '../search/cauTrucWeb.js';
import { KyHieuTim } from './kyHieuTim.js';

const GOC = 'https://cuongthai.com'; const TINH = new Set(DUONG_TINH);
/** Không phải trang để soát: API, tệp tĩnh. */
const BO_QUA = /^\/(api|_next|uploads|playground)(\/|$)|\.[a-z0-9]{2,5}$/i;

const boDuoi = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);
/** "https://www.cuongthai.com/vi/courses/x?y#z" ⇒ { p: '/courses/x', q: '?y' }. Không phải link nội bộ ⇒ null. */
export function tachLink(u: string): { p: string; q: string } | null {
  const m = /^(?:(?:https?:)?\/\/)?(?:www\.)?cuongthai\.com(?=$|[/?#])(.*)$/i.exec(u); const s = m ? m[1] || '/' : /^\/(?!\/)/.test(u) ? u : null; if (s === null) return null;
  const i = s.search(/[?#]/); const p = boDuoi((i < 0 ? s : s.slice(0, i)) || '/'); return { p: p.replace(/^\/(vi|en)(?=\/|$)/, '') || '/', q: i < 0 ? '' : s.slice(i) };
}
interface Tap { duong: Set<string>; bai: Map<number, string> }
const nho = new WeakMap<KhoChuDe, Tap>();
function tapCua(k: KhoChuDe): Tap {
  const co = nho.get(k); if (co) return co; const duong = new Set<string>(); const bai = new Map<number, string>();
  for (const x of k.khoa) { for (const d of ['/courses/', '/academy/courses/']) { duong.add(d + x.slug); duong.add(`${d}${x.slug}/learn`); } duong.add(`/courses/${x.slug}/gop-y`); for (const c of x.mucLuc) for (const b of c.bai) bai.set(b.id, x.slug); }
  for (const m of k.khac) { const p = m.link.split('?')[0]!; duong.add(p); if (m.loai === 'code-lab') duong.add(p.split('/').slice(0, 3).join('/')); }
  const t = { duong, bai }; nho.set(k, t); return t;
}
const RE_URL = /(?:https?:\/\/)?(?:www\.)?cuongthai\.com(?:\/[^\s)\]}>"'`*|,]*)?/gi; const RE_DUONG = /(?<![\w./:-])\/[a-z][\w-]*(?:\/[\w.-]+)*(?:\?[\w=&%.-]+)?/g;
const boCau = (u: string) => { let n = u.length; while (n > 0 && '.,;:!?'.includes(u[n - 1]!)) n--; return u.slice(0, n); };
/** Mọi địa chỉ có trong lời dặn: do máy chủ đưa ra nên dùng được. */
export function linkTrongLoiDan(system: string): Set<string> {
  const ra = new Set<string>(); for (const re of [RE_URL, RE_DUONG]) for (const m of system.matchAll(re)) { const x = tachLink(boCau(m[0])); if (x && x.p !== '/') { ra.add(x.p); ra.add(x.p + x.q); } } return ra;
}

export interface NguCanhLink { dan: Set<string>; kho?: KhoChuDe | null }
/** THUẦN: `true` = giữ; chuỗi = địa chỉ thật thay vào; `null` = không có trang này. */
export function xetLink(u: string, c: NguCanhLink): true | string | null {
  const x = tachLink(u); if (!x) return true; const { p, q } = x; if (BO_QUA.test(p)) return true;
  const kho = c.kho === undefined ? khoHienCo() : c.kho; const t = kho ? tapCua(kho) : null; const bai = /[?&]lessonId=(\d+)/.exec(q)?.[1]; const s = p.split('/');
  if (bai) { // link bài: số bài phải đúng của khoá
    if (c.dan.has(p + q)) return true; const slug = t?.bai.get(Number(bai)); const khoa = s[1] === 'academy' ? s[3] : s[2];
    if (slug && slug === khoa) return true; return khoa && (t?.duong.has(`/courses/${khoa}`) || c.dan.has(`/courses/${khoa}`)) ? `${GOC}/courses/${khoa}` : null;
  }
  if (TINH.has(p) || t?.duong.has(p) || c.dan.has(p)) return true;
  if (s[1] === 'code-lab' && s.length === 3 && soDemHienCo()?.codeLab.bo.some((b) => b.slug === s[2])) return true;
  if (s[1] === 'exam' && s.length === 3 && /^[a-z]{2,4}\d{3}[a-z]?$/i.test(s[2]!) && kho?.khoa.some((y) => laMaMon(y, s[2]!.toLowerCase()))) return true; // trang chọn đề của một môn
  if (s[1] === 'roadmap' && s.length === 3 && [...(soDemHienCo()?.loTrinh.nghe ?? []), ...(soDemHienCo()?.loTrinh.kyNang ?? [])].some((b) => b.slug === s[2])) return true;
  if (/^\/language\/(en|ja|zh)(\/|$)/.test(p) && DUONG_DONG.some((d) => d.split('/').length === s.length && d.split('/').every((y, i) => y.startsWith('[') || y === s[i]))) return true;
  // Mã môn nằm trong địa chỉ tự ghép ⇒ đưa về đúng khoá.
  if (['courses', 'academy', 'course', 'mon', 'subjects'].includes(s[1]!)) { const ma = /[a-z]{2,4}\d{3}[a-z]?/i.exec(p)?.[0]?.toLowerCase(); const k = ma ? kho?.khoa.find((y) => laMaMon(y, ma)) : undefined; if (k) return `${GOC}/courses/${k.slug}`; }
  return null;
}
/** Trang cha có thật gần nhất. */
function trangCha(p: string): string { const s = p.split('/'); while (s.length > 2) { s.pop(); const c = s.join('/'); if (TINH.has(c)) return GOC + c; } return GOC; }

/** THUẦN: sửa mọi link nội bộ trong một đoạn chữ thường (ngoài khối mã). */
export function suaLink(s: string, c: NguCanhLink): string {
  const cu = s.replace(/(!?)\[([^\]\n]{0,300})\]\(([^()\s]{1,500})\)/g, (ca, anh: string, chu: string, u: string) => {
    const k = xetLink(u, c); if (k === true) return ca; if (anh) return ''; return k ? `[${/^(https?:\/\/)?(www\.)?cuongthai\.com/i.test(chu.trim()) ? k : chu}](${k})` : /^(https?:\/\/)?(www\.)?cuongthai\.com/i.test(chu.trim()) ? trangCha(tachLink(u)!.p) : chu;
  });
  // Đường dẫn trần kiểu "/courses/5" thì để yên: bài giảng REST dùng đúng dạng đó làm ví dụ.
  return cu.replace(RE_URL, (ca: string) => { const u = boCau(ca); const k = xetLink(u, c); return k === true ? ca : (k ?? trangCha(tachLink(u)!.p)) + ca.slice(u.length); });
}

/** Lời khuyên là của CuongMini: không gán cho web. */
const GAN: Array<[RegExp, string]> = [
  [/(?<![\p{L}\p{N}])(?:trang web|website|trang|web|cuongthai\.com)(?: này| mình)? (?:cũng )?(?:đề xuất|khuyến nghị|khuyên|khuyến khích)(?= (?:bạn|nên|học|là|mỗi|bắt đầu|dùng|khoảng|theo|chọn|đi|làm|cậu))/giu, 'mình gợi ý'],
  [/\b(?:the |this )?(?:site|website|cuongthai\.com) (?:recommends|suggests|advises)\b/gi, 'I suggest'],
  // Tìm chưa ra khác với không có: máy chỉ biết điều thứ nhất.
  [/(?<![\p{L}\p{N}])(?:hiện (?:tại )?|hiện nay )?(?:trên )?(?:trang web|website|trang|web|cuongthai\.com)(?: này| mình)?(?: hiện| vẫn| đang| cũng| thì)* (?:chưa|không) có (?=(?:một )?(?:khoá|khóa|bài|môn|lộ trình|đề|mô phỏng|mục|chương|phần) )/giu, 'mình chưa tìm ra '],
  [/\b(?:the |this )?(?:site|website|cuongthai\.com) (?:currently )?(?:does not|doesn['’]t|has no|do not) (?:currently )?(?:have )?(?=(?:an?|any|one) (?:\w+ ){0,4}(?:course|lesson|exam|roadmap|simulation)|(?:courses?|lessons?|exams?) )/gi, 'I have not found '],
];
/** `truocDo` = chữ đã nhả ngay trước đoạn này, để biết có đang ở đầu câu không. */
export const suaGanLoi = (s: string, truocDo = ''): string => GAN.reduce((t, [re, thay]) => t.replace(re, (m, i: number, ca: string) => { const truoc = (truocDo + ca.slice(0, i)).trimEnd(); const dau = !truoc || '.!?:*'.includes(truoc.at(-1)!) || /\n\s?$/.test((truocDo + ca.slice(0, i)).slice(-2)); return dau ? thay[0]!.toUpperCase() + thay.slice(1) : thay; }), s);

const GIU = 700;
export class SoatLink {
  private giu = ''; private trongMa = false; private readonly c: NguCanhLink; private readonly tim = new KyHieuTim(); private duoi = '';
  constructor(system: string) { this.c = { dan: linkTrongLoiDan(system) }; }
  private sua(s: string): string {
    const ra: string[] = []; for (const [i, d] of s.split('```').entries()) { if (i) { ra.push('```'); this.trongMa = !this.trongMa; } ra.push(this.trongMa ? d : suaLink(suaGanLoi(d, i ? '' : this.duoi), this.c)); } const x = ra.join(''); this.duoi = (this.duoi + x).slice(-20); return x;
  }
  day(t: string): string { return this.nhan(this.tim.day(t)); }
  private nhan(t: string): string {
    this.giu += t; const s = this.giu; let cat = s.length;
    while (cat > 0 && !/\s/.test(s[cat - 1]!)) cat--; // chữ cuối còn dở (có thể là link)
    const g = /(?<![\p{L}\p{N}/.:])(?:trang|(?<!trang )web(?:site)?|(?:the |this )?(?:site|website)|cuongthai\.com)(?![\p{L}\p{N}/])[^.\n]{0,48}$/iu.exec(s.slice(Math.max(0, cat - 75), cat)); if (g) cat -= g[0].length; // "trang … đề xuất" có thể bị cắt đôi
    const mo = cat > 0 ? s.lastIndexOf('[', cat - 1) : -1; // "[chữ có dấu cách](địa chỉ)" chưa đóng, hoặc đóng sau chỗ cắt
    if (mo >= 0) { const m = /^\[[^\]\n]*(?:\n|\](?:\([^()\s]*\)|(?=[^(])))/.exec(s.slice(mo)); if (!m || mo + m[0].length > cat) cat = mo; }
    if (s.length - cat >= GIU) cat = s.length;
    const ra = s.slice(0, cat); this.giu = s.slice(cat); return ra ? this.sua(ra) : '';
  }
  xong(): string { const dau = this.nhan(this.tim.xong()); const s = this.giu; this.giu = ''; return dau + (s ? this.sua(s) : ''); }
}
/** Cả câu trả lời một lần, cho đường không chảy chữ. */
export const soatCaCau = (system: string, s: string): string => { const x = new SoatLink(system); return x.day(s) + x.xong(); };
