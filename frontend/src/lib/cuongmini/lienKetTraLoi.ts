/**
 * Link nội bộ trong câu trả lời ⇒ thẻ bấm được đặt dưới câu trả lời. Khung chat nhận link đầy đủ https://cuongthai.com/…, gia sư bài học nhận link tương đối;
 * cả hai về cùng một dạng đường dẫn. Link trần (dài, khó đọc) trong chữ được thay bằng tên trang.
 */
export type LoaiLienKet = 'khoa' | 'bai' | 'codeLab' | 'thi' | 'loTrinh' | 'moPhong';
export interface LienKet { loai: LoaiLienKet; duong: string; ten: string; slug: string }

const GOC = /^https?:\/\/(?:www\.)?cuongthai\.com(?=\/|$)/i;
const DEP: Record<string, string> = { ai: 'AI', api: 'API', aws: 'AWS', ci: 'CI', cd: 'CD', css: 'CSS', html: 'HTML', sql: 'SQL', postgresql: 'PostgreSQL', rag: 'RAG', dsa: 'DSA', k6: 'k6', nodejs: 'Node.js', nextjs: 'Next.js' };
const tuSlug = (s: string) => s.split('-').filter(Boolean).map((x) => DEP[x] ?? x.charAt(0).toUpperCase() + x.slice(1)).join(' ');
export const veDuongNoiBo = (href: string): string | null => { const p = href.trim().replace(GOC, ''); return p.startsWith('/') && !p.startsWith('//') ? p : null; };

export function loaiLienKet(href: string): Pick<LienKet, 'loai' | 'duong' | 'slug'> | null {
  const d = veDuongNoiBo(href); if (!d || d.length > 300) return null; let m: RegExpExecArray | null;
  if ((m = /^\/courses\/([\w-]+)\/learn(?:\?|$)/.exec(d))) return { loai: /[?&]lessonId=\d+/.test(d) ? 'bai' : 'khoa', duong: d, slug: m[1] };
  if ((m = /^\/(?:courses|academy)\/([\w-]+)\/?(?:[?#]|$)/.exec(d))) return { loai: 'khoa', duong: d, slug: m[1] };
  if ((m = /^\/code-lab\/([\w-]+)(?:\/([\w-]+))?/.exec(d))) return { loai: 'codeLab', duong: d, slug: m[2] ?? m[1] };
  if ((m = /^\/exam\/([\w-]+)/.exec(d))) return { loai: 'thi', duong: d, slug: m[1] };
  if ((m = /^\/roadmap\/([\w-]+)/.exec(d))) return { loai: 'loTrinh', duong: d, slug: m[1] };
  if ((m = /^\/(?:dev-lab|simulation)\/?\?(?:sim|scenario)=([\w-]+)/.exec(d))) return { loai: 'moPhong', duong: d, slug: m[1] };
  return null;
}

const MD = /\[([^\]\n]{1,200})\]\(([^()\s]{1,300})\)/g; const TRAN = /https?:\/\/(?:www\.)?cuongthai\.com\/[^\s<>()[\]"'`*]{1,280}/gi;
const DUOI = /[.,;:!?]{1,5}$/;
/** Ngoài khối mã: `f` chạy trên từng đoạn chữ thường. */
const ngoaiMa = (s: string, f: (x: string) => string) => s.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((x, i) => (i % 2 ? x : f(x))).join('');

/**
 * Tên song ngữ "EN|||VI" lọt vào câu trả lời ⇒ đúng một thứ tiếng (WEB-62). Tên trong ngoặc kép, chữ đậm hay `[…]` lấy đúng nửa; ranh giới không rõ thì
 * đổi thành " / ". Dòng bảng Markdown và khối mã giữ nguyên. Cùng luật với `src/utils/songNgu.ts › boDauGachDung` ở máy chủ.
 */
export function boDauGachDung(md: string, en: boolean): string {
  if (!md.includes('|||')) return md;
  return ngoaiMa(md, (x) => x.split('\n').map((d) => (!d.includes('|||') || d.trimStart().startsWith('|') ? d : d
    .replace(/(["“*[])([^"“”*[\]|\n]{1,200})\|\|\|([^"“”*[\]|\n]{1,200})(?=["”*\]])/g, (_a, mo: string, e: string, vi: string) => mo + ((en ? e : vi).trim() || e.trim()))
    .replace(/ {0,3}\|\|\| {0,3}/g, ' / '))).join('\n'));
}

/** Các thẻ của một câu trả lời: mỗi trang một thẻ, khoá đứng trước, nhiều nhất `toiDa`. */
export function layLienKet(goc: string, toiDa = 4, en = false): LienKet[] {
  const md = boDauGachDung(goc, en);
  const ra = new Map<string, LienKet>();
  const them = (href: string, ten = '') => {
    const l = loaiLienKet(href.replace(DUOI, '')); if (!l) return; const t = ten.replace(/[*_`]/g, '').trim(); const dep = t && !/^(?:https?:|\/)/.test(t) ? t : ''; const cu = ra.get(l.duong);
    if (cu) { if (dep && cu.ten === tuSlug(cu.slug)) cu.ten = dep; return; } ra.set(l.duong, { ...l, ten: dep || tuSlug(l.slug) });
  };
  ngoaiMa(md, (x) => { const con = x.replace(MD, (_a, t: string, h: string) => { them(h, t); return ' '; }); for (const m of con.matchAll(TRAN)) them(m[0]); return x; });
  const thu: Record<LoaiLienKet, number> = { khoa: 0, bai: 1, codeLab: 2, thi: 3, moPhong: 4, loTrinh: 5 };
  return [...ra.values()].sort((a, b) => thu[a.loai] - thu[b.loai]).slice(0, toiDa);
}
/** Link trần tới trang của web ⇒ link có tên; link đầy đủ ⇒ link tương đối, để bấm là đi trong trang. */
export function gonLienKet(md: string, en = false): string {
  return ngoaiMa(boDauGachDung(md, en), (x) => x
    .replace(MD, (a, t: string, h: string) => { const d = veDuongNoiBo(h); const l = loaiLienKet(h); return d && h !== d ? `[${l && /^https?:/.test(t) ? tuSlug(l.slug) : t}](${d})` : a; })
    .replace(TRAN, (u, i: number, ca: string) => {
      if (ca.slice(Math.max(0, i - 2), i) === '](') return u; const duoi = DUOI.exec(u)?.[0] ?? ''; const l = loaiLienKet(u.slice(0, u.length - duoi.length)); return l ? `[${tuSlug(l.slug)}](${l.duong})${duoi}` : u;
    }));
}
