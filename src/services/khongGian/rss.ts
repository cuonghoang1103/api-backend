/**
 * Đọc RSS podcast (22/12/2026) — phần THUẦN, không gọi mạng. Tiếng của tập phát thẳng từ nguồn, máy chủ không tải về.
 *
 * Tự cắt thẻ bằng indexOf thay vì nạp bộ đọc XML đầy đủ: không khai triển thực thể ngoài (XXE), không có biểu thức chính quy
 * chạy lùi trên dữ liệu lạ, và nguồn RSS viết hơi sai vẫn đọc được.
 */
export interface TapRss { id: string; ten: string; url: string; ngay: string | null; giay: number | null; moTa: string }
export interface KenhRss { ten: string; tap: TapRss[] }

const TRAN_TAP = 100;
const THUC_THE: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function giaiThucThe(s: string): string {
  return s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (goc, m: string) => {
    if (m[0] !== '#') return THUC_THE[m.toLowerCase()] ?? goc;
    const n = /^#x/i.test(m) ? parseInt(m.slice(2), 16) : parseInt(m.slice(1), 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '';
  });
}

/** Bỏ thẻ HTML, gom khoảng trắng. */
const chuTron = (s: string) => giaiThucThe(s).replace(/<[^<>]{0,2000}>/g, ' ').replace(/\s+/g, ' ').trim();

/** Nội dung thẻ con đầu tiên tên `ten` (đúng tên, không khớp tiền tố). */
function the(khoi: string, ten: string): string | null {
  let o = 0;
  for (;;) {
    const i = khoi.indexOf(`<${ten}`, o);
    if (i < 0) return null;
    const sau = khoi[i + ten.length + 1];
    if (sau !== '>' && sau !== ' ' && sau !== '\n' && sau !== '\t' && sau !== '\r') { o = i + 1; continue; }
    const mo = khoi.indexOf('>', i);
    if (mo < 0 || khoi[mo - 1] === '/') return null;
    const dong = khoi.indexOf(`</${ten}>`, mo);
    if (dong < 0) return null;
    const v = khoi.slice(mo + 1, dong).trim();
    return v.startsWith('<![CDATA[') && v.endsWith(']]>') ? v.slice(9, -3) : v;
  }
}

function thuocTinh(khoi: string, ten: string, tt: string): string | null {
  const i = khoi.indexOf(`<${ten} `);
  if (i < 0) return null;
  const het = khoi.indexOf('>', i);
  if (het < 0) return null;
  const v = new RegExp(`\\s${tt}\\s*=\\s*(?:"([^"]{0,3000})"|'([^']{0,3000})')`, 'i').exec(khoi.slice(i, het));
  return v ? giaiThucThe(v[1] ?? v[2] ?? '').trim() : null;
}

/** "1:02:03" · "62:03" · "3723" ⇒ giây. */
export function docThoiLuong(s: string | null): number | null {
  const v = s?.trim() ?? '';
  if (!/^\d{1,6}(:\d{1,2}){0,2}$/.test(v)) return null;
  const n = v.split(':').reduce((t, x) => t * 60 + Number(x), 0);
  return n > 0 && n < 172_800 ? n : null;
}

/** Link tiếng dùng được trên trang HTTPS: http ⇒ https (trình duyệt chặn nội dung lẫn). */
export function linkTieng(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol === 'http:') u.protocol = 'https:';
    return u.protocol === 'https:' && !u.username && !u.password && u.href.length <= 2000 ? u.href : null;
  } catch { return null; }
}

/** null ⇒ không phải RSS podcast. */
export function docRss(xml: string): KenhRss | null {
  const dau = xml.indexOf('<channel');
  if (dau < 0) return null;
  const iDau = xml.indexOf('<item', dau);
  const daukenh = xml.slice(dau, iDau < 0 ? undefined : iDau);
  const ten = chuTron(the(daukenh, 'title') ?? '').slice(0, 200) || 'Podcast';
  const tap: TapRss[] = [];
  let o = iDau;
  while (o >= 0 && tap.length < TRAN_TAP) {
    const het = xml.indexOf('</item>', o);
    if (het < 0) break;
    const k = xml.slice(o, het);
    const url = linkTieng(thuocTinh(k, 'enclosure', 'url'));
    const kieu = thuocTinh(k, 'enclosure', 'type') ?? '';
    if (url && (!kieu || /^audio\//i.test(kieu) || /\.(mp3|m4a|aac|ogg|opus)(\?|$)/i.test(url))) {
      const ngay = Date.parse(chuTron(the(k, 'pubDate') ?? ''));
      tap.push({
        id: (chuTron(the(k, 'guid') ?? '') || url).slice(0, 300),
        ten: chuTron(the(k, 'title') ?? '').slice(0, 240) || 'Không tên',
        url,
        ngay: Number.isFinite(ngay) ? new Date(ngay).toISOString() : null,
        giay: docThoiLuong(the(k, 'itunes:duration')),
        moTa: chuTron((the(k, 'itunes:summary') ?? the(k, 'description') ?? '').slice(0, 4000)).slice(0, 400),
      });
    }
    o = xml.indexOf('<item', het);
  }
  return { ten, tap };
}
