/**
 * SINH DANH SÁCH TRANG CỦA WEB cho CuongMini (24/12/2026) từ menu thật và metadata thật ⇒ `src/config/trangWeb.gen.ts`.
 *
 *   npx tsx scripts/sinh-trang-web.ts          ghi lại tệp sinh
 *   npx tsx scripts/sinh-trang-web.ts --kiem   chỉ so, lệch thì thoát mã 1 (test `hoiDap.test.ts` cũng so)
 *
 * Chỉ đọc hai nguồn: `navTree.ts` và `export const metadata` của trang tĩnh. KHÔNG đọc chữ trong thân trang, nên phần "thông tin người bán" ở chân trang
 * và trang chính sách không thể lọt vào kho. Trang chỉ admin thấy, trang kỹ thuật và trang chính sách bị bỏ ở `BO`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TEP_SINH = path.join(GOC, 'src/config/trangWeb.gen.ts');
const NAV = path.join(GOC, 'frontend/src/components/layout/nav/navTree.ts'); const APP = path.join(GOC, 'frontend/src/app');
const BO = /^\/(admin|bang-hoc|music|xuong-remix|creator|chinh-sach|dieu-khoan|huong-dan-mua-hang|payment|checkout|cart|oauth|offline|landing-preview|xem-thu|dang-nhap-app|kiem-tra$|links|nhung-video|voice$|verify|reset|language\/linh-vat|work\/(github-app|developer|security)|cuongmini\/gia-han|exam\/mo-phong|ielts|jp|ch$|saved|dashboard\/|tech-trends\/on-thi-jpd113)/;

export interface TrangWeb { href: string; ten: { vi: string; en: string }; mo: { vi: string; en: string }; tu: string; /** Cần đăng nhập. */ dn?: true; /** Trang mua bán: app iOS không được nhắc. */ ban?: true }
const CHUOI = `'((?:[^'\\\\]|\\\\.)*)'`; const go = (s: string) => s.replace(/\\(.)/g, '$1').replace(/\s+/g, ' ').trim();
const COVI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; const cat = (s: string) => (s.length > 320 ? `${s.slice(0, 317).replace(/\s\S*$/, '')}…` : s);

function tuMenu(): TrangWeb[] {
  const chu = fs.readFileSync(NAV, 'utf8'); const ra: TrangWeb[] = []; const moc = [...chu.matchAll(/\{ href: '([^']+)'/g)];
  for (const [i, m] of moc.entries()) {
    const k = chu.slice(m.index, moc[i + 1]?.index ?? chu.length); const hai = (t: string) => { const x = new RegExp(`${t}: \\{ en: ${CHUOI}, vi: ${CHUOI}`).exec(k); return x ? { en: go(x[1]!), vi: go(x[2]!) } : null; };
    const gate = /gate: '(\w+)'/.exec(k)?.[1]; const ten = hai('title'); const mo = hai('desc'); const href = m[1]!; if (!ten || !mo || gate === 'admin' || gate === 'music' || BO.test(href) || !href.startsWith('/')) continue;
    ra.push({ href, ten, mo, tu: go(new RegExp(`keywords: ${CHUOI}`).exec(k)?.[1] ?? ''), ...(gate === 'auth' ? { dn: true as const } : {}), ...(gate === 'shop' || gate === 'cart' || href === '/pro' ? { ban: true as const } : {}) });
  }
  return ra;
}
function tuMetadata(): TrangWeb[] {
  const ra: TrangWeb[] = [];
  const di = (thu: string, href: string) => {
    for (const f of fs.readdirSync(thu, { withFileTypes: true })) if (f.isDirectory() && !/^[[_@]/.test(f.name)) di(path.join(thu, f.name), f.name.startsWith('(') ? href : `${href}/${f.name}`);
    if (!href || !fs.existsSync(path.join(thu, 'page.tsx')) || BO.test(href)) return;
    for (const t of ['page.tsx', 'layout.tsx']) {
      const p = path.join(thu, t); if (!fs.existsSync(p)) continue; const k = /export const metadata[^=]*= \{([\s\S]*?)\n\};?/.exec(fs.readFileSync(p, 'utf8'))?.[1]; if (!k || /index: false/.test(k)) continue;
      const M = `(?:'(?:[^'\\\\]|\\\\.)*'|"[^"]*"|\`[^\`$]*\`)`; // chuỗi viết nối bằng dấu + thì ghép đủ
      const q = (ten: string) => { const x = new RegExp(`(?:^|\\n) {2}${ten}:\\s*(?:\\{ absolute: )?(${M}(?:\\s*\\+\\s*${M})*)`).exec(k)?.[1]; return x ? go((x.match(new RegExp(M, 'g')) ?? []).map((y) => y.slice(1, -1)).join('')) : ''; };
      const ten = q('title').replace(/\s*[|·]\s*(CuongThai|cuongthai\.com).*$/i, ''); const mo = cat(q('description')); if (ten && mo) { ra.push({ href, ten: { vi: ten, en: ten }, mo: { vi: mo, en: mo }, tu: '', ...(/\/pro$/.test(href) || /₫|\bPro\b.*giá/.test(mo) ? { ban: true as const } : {}) }); return; }
    }
  };
  di(APP, ''); return ra;
}

export function dungTep(): string {
  const theo = new Map<string, TrangWeb>();
  for (const t of tuMenu()) { const cu = theo.get(t.href); if (cu) cu.tu = [...new Set(`${cu.tu} ${t.tu}`.split(' '))].join(' ').trim(); else theo.set(t.href, t); }
  // Trang có trong menu: giữ tên song ngữ của menu, thêm mô tả dài hơn của metadata.
  for (const t of tuMetadata()) { const cu = theo.get(t.href); if (!cu) theo.set(t.href, t); else if (t.mo.vi.length > cu.mo.vi.length + 40 && COVI.test(t.mo.vi)) cu.mo.vi = `${cu.mo.vi} ${t.mo.vi}`; }
  const ds = [...theo.values()].sort((a, b) => (a.href < b.href ? -1 : 1));
  return `/* TỆP SINH TỰ ĐỘNG bằng \`npx tsx scripts/sinh-trang-web.ts\`. Đừng sửa tay: sửa menu hoặc metadata của trang rồi sinh lại. */\nexport interface TrangWeb { href: string; ten: { vi: string; en: string }; mo: { vi: string; en: string }; tu: string; dn?: true; ban?: true }\nexport const TRANG_WEB: readonly TrangWeb[] = [\n${ds.map((t) => `  ${JSON.stringify(t)},`).join('\n')}\n];\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const moi = dungTep(); const cu = fs.existsSync(TEP_SINH) ? fs.readFileSync(TEP_SINH, 'utf8') : '';
  if (process.argv.includes('--kiem')) { if (moi !== cu) { console.error('Danh sách trang đã cũ. Chạy: npx tsx scripts/sinh-trang-web.ts'); process.exit(1); } console.log('khớp'); }
  else { fs.writeFileSync(TEP_SINH, moi); console.log(`${moi.split('\n').length - 5} trang, ${moi.length} ký tự`); }
}
