/** Tách một chuỗi đề thành hai thứ tiếng để hiện cùng lúc ở phòng ôn. Đề lưu theo hai kiểu: "EN|||VI", hoặc khối .ml-en cạnh khối .ml-vi. */
export interface HaiBan { en: string; vi: string | null }
/** Mức hiện chữ: cả hai (mặc định), chỉ bản gốc tiếng Anh, chỉ tiếng Việt. */
export type MucNgu = 'hai' | 'en' | 'vi';

const gon = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const nho = new Map<string, HaiBan>();

function theoKhoi(html: string, giu: 'en' | 'vi'): string {
  const d = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  d.querySelectorAll(giu === 'en' ? '.ml-vi' : '.ml-en').forEach((x) => x.remove());
  // Bỏ lớp đánh dấu: luật CSS của trang ẩn theo ngôn ngữ đang chọn, ở đây hai bản phải hiện cùng lúc.
  d.querySelectorAll('.ml-en, .ml-vi').forEach((x) => x.classList.remove('ml-en', 'ml-vi'));
  return d.body.innerHTML;
}

export function tachNgu(html: string | null | undefined): HaiBan {
  const s = html ?? '';
  const co = nho.get(s); if (co) return co;
  const i = s.indexOf('|||');
  let r: HaiBan;
  if (i >= 0) { const en = s.slice(0, i).trim(); const vi = s.slice(i + 3).trim(); r = en ? { en, vi: vi || null } : { en: vi, vi: null }; }
  else if (/\bml-vi\b/.test(s) && /\bml-en\b/.test(s) && typeof DOMParser !== 'undefined') r = { en: theoKhoi(s, 'en'), vi: theoKhoi(s, 'vi') };
  else r = { en: s, vi: null };
  // Hai bản giống nhau (mã, số, ký hiệu): chỉ hiện một.
  if (r.vi != null && gon(r.en) === gon(r.vi)) r = { en: r.en, vi: null };
  if (nho.size > 600) nho.clear();
  nho.set(s, r);
  return r;
}

/** Từ dưới con trỏ: chữ cái Latinh liền nhau, giữ dấu nháy và gạch nối ở giữa. */
export function tuTai(chu: string, viTri: number): string {
  const la = (c: string | undefined) => !!c && /[A-Za-z\u00C0-\u024F'’-]/.test(c);
  let a = Math.min(viTri, chu.length); let b = a;
  while (a > 0 && la(chu[a - 1])) a -= 1;
  while (b < chu.length && la(chu[b])) b += 1;
  return chu.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
}
/** Các dạng gốc nên tra: hooks ⇒ hook, applied ⇒ apply, running ⇒ run. */
export function dangGoc(tu: string): string[] {
  const t = tu.toLowerCase().replace(/['’]s$/, ''); const r = [t];
  const them = (x: string) => { if (x.length > 1 && !r.includes(x)) r.push(x); };
  if (/ies$/.test(t)) them(`${t.slice(0, -3)}y`);
  if (/(?:s|x|z|ch|sh)es$/.test(t)) them(t.slice(0, -2));
  if (/[^s]s$/.test(t)) them(t.slice(0, -1));
  if (/ied$/.test(t)) them(`${t.slice(0, -3)}y`);
  for (const d of ['ed', 'ing']) if (t.endsWith(d) && t.length >= d.length + 2) { const g = t.slice(0, -d.length); if (/([b-df-hj-np-tv-z])\1$/.test(g)) them(g.slice(0, -1)); them(g); them(`${g}e`); }
  if (/ly$/.test(t)) them(t.slice(0, -2));
  return r;
}
