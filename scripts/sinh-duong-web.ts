/**
 * SINH BẢN ĐỒ ĐƯỜNG DẪN + CÁCH ACADEMY CHIA NGÀNH cho CuongMini (24/12/2026) từ mã frontend thật ⇒ `src/config/duongWeb.gen.ts`.
 *
 *   npx tsx scripts/sinh-duong-web.ts          ghi lại tệp sinh
 *   npx tsx scripts/sinh-duong-web.ts --kiem   chỉ so, lệch thì thoát mã 1 (`kiemLink.test.ts` cũng so)
 *
 * `DUONG_TINH` / `DUONG_DONG`: mọi trang người ngoài mở được, để soát link trong câu trả lời. Trang quản trị không có mặt.
 * `KHOI_NGANH`: khối ngành → ngành → ngành hẹp và khung 9 kỳ, đọc từ đúng tệp mà trang /academy dùng.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG, leafSemesterPlan } from '../frontend/src/data/academyCatalog.js';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TEP_DUONG = path.join(GOC, 'src/config/duongWeb.gen.ts');
const APP = path.join(GOC, 'frontend/src/app');
/** Trang quản trị, trang kỹ thuật và trang thử: không bao giờ đưa cho người hỏi. */
const BO = /^\/(admin|api|landing-preview|xem-thu|oauth-callback|offline|nhung-video|dang-nhap-app|payment|links|uploads|proposal|vo)(\/|$)/;

function duong(): { tinh: string[]; dong: string[] } {
  const ra = new Set<string>(['/', '/blog']); // /blog chuyển tiếp sang /tech-trends (next.config.js)
  const di = (thu: string, href: string) => {
    const ds = fs.readdirSync(thu, { withFileTypes: true });
    if (href && ds.some((f) => f.name === 'page.tsx' || f.name === 'route.ts') && !BO.test(href)) ra.add(href);
    for (const f of ds) if (f.isDirectory() && !/^[_@]/.test(f.name)) di(path.join(thu, f.name), f.name.startsWith('(') ? href : `${href}/${f.name}`);
  };
  di(APP, ''); const ds = [...ra].sort();
  return { tinh: ds.filter((d) => !d.includes('[')), dong: ds.filter((d) => d.includes('[')) };
}
const nganhHep = (khoi: string, nganh: string, hep: string | null) => Object.fromEntries(leafSemesterPlan(khoi, nganh, hep).map((k) => [k.semester, k.codes.filter((c) => /^[A-Z]{2,4}\d{3}/.test(c)).join(' ')]).filter(([, v]) => v));

export function dungTepDuong(): string {
  const { tinh, dong } = duong();
  const khoi = CATALOG.map((f) => ({ vi: f.nameVi, en: f.name, nganh: f.majors.map((m) => ({
    vi: m.nameVi, en: m.name, ...(m.curriculumCode ? { ma: m.curriculumCode } : {}), hep: m.combos.map((c) => c.nameVi),
    // Khối CNTT: khung chung của ngành. Khối khác: khung nằm ở từng ngành hẹp.
    ...(f.id === 'it' ? { ky: nganhHep(f.id, m.id, null) } : { khung: m.combos.map((c) => ({ ten: c.nameVi, ky: nganhHep(f.id, m.id, c.id) })) }),
  })) }));
  return '/* TỆP SINH TỰ ĐỘNG bằng `npx tsx scripts/sinh-duong-web.ts`. Đừng sửa tay. */\n'
    + `export const DUONG_TINH: readonly string[] = [\n${tinh.map((d) => `  ${JSON.stringify(d)},`).join('\n')}\n];\n`
    + `export const DUONG_DONG: readonly string[] = [\n${dong.map((d) => `  ${JSON.stringify(d)},`).join('\n')}\n];\n`
    + 'export interface NganhHoc { vi: string; en: string; ma?: string; hep: string[]; ky?: Record<string, string>; khung?: Array<{ ten: string; ky: Record<string, string> }> }\nexport interface KhoiNganh { vi: string; en: string; nganh: NganhHoc[] }\n'
    + `export const KHOI_NGANH: readonly KhoiNganh[] = [\n${khoi.map((k) => `  ${JSON.stringify(k)},`).join('\n')}\n];\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const moi = dungTepDuong(); const cu = fs.existsSync(TEP_DUONG) ? fs.readFileSync(TEP_DUONG, 'utf8') : '';
  if (process.argv.includes('--kiem')) { if (moi !== cu) { console.error('Bản đồ đường dẫn đã cũ. Chạy: npx tsx scripts/sinh-duong-web.ts'); process.exit(1); } console.log('khớp'); }
  else { fs.writeFileSync(TEP_DUONG, moi); console.log(`${moi.length} ký tự`); }
}
