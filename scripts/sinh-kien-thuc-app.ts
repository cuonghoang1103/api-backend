/**
 * SINH KHO KIẾN THỨC VỀ CÁC APP cho CuongMini (24/12/2026) từ đúng nội dung trang giới thiệu và trung tâm trợ giúp ⇒ `src/config/kienThucApp.gen.ts`.
 *
 *   npx tsx --tsconfig frontend/tsconfig.json scripts/sinh-kien-thuc-app.ts          ghi lại tệp sinh
 *   npx tsx --tsconfig frontend/tsconfig.json scripts/sinh-kien-thuc-app.ts --kiem   chỉ so, lệch thì thoát mã 1
 *
 * Nguồn: `ct-work/site.ts`, `language/app/site.ts` (tính năng, hướng dẫn, hỏi đáp), `components/work/help/content.ts` (65 bài trợ giúp CT Work).
 * Chữ của người viết, không qua AI. Mục có giá hoặc cách mua mang `ban` để app iOS không nhận.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); export const TEP_APP = path.join(GOC, 'src/config/kienThucApp.gen.ts');
/** Tệp nguồn: đổi một chữ là vân tay đổi, test nhắc sinh lại (test của backend không nạp được bí danh `@/` của frontend). */
export const NGUON = ['frontend/src/app/ct-work/site.ts', 'frontend/src/app/language/app/site.ts', 'frontend/src/components/work/help/content.ts'];
export const vanTayNguon = (): string => { const h = createHash('sha1'); for (const f of NGUON) h.update(fs.readFileSync(path.join(GOC, f))); return h.digest('hex').slice(0, 16); };
const sach = (s: string) => s.replace(/\*\*|\{\{|\}\}|\[\[|\]\]/g, '').replace(/\s+/g, ' ').trim();
const BAN = /₫|\/pro\b|mua |nâng cấp|gia hạn|thanh toán|App Store.{0,20}(mua|gói)|upgrade|subscription|purchase/i;

async function dung(): Promise<string> {
  const { CTWORK_SITE } = await import('../frontend/src/app/ct-work/site.js'); const { CTLANGUAGE_SITE } = await import('../frontend/src/app/language/app/site.js'); const { HELP_ARTICLES } = await import('../frontend/src/components/work/help/content.js');
  const ra: Array<{ app: string; de: string; en?: string; dong: string[]; dongEn?: string[] }> = [];
  for (const [app, s] of [['CT Work', CTWORK_SITE], ['CT Language', CTLANGUAGE_SITE]] as const) {
    for (const h of s.hoiDap) ra.push({ app, de: sach(h.hoi), dong: [sach(h.dap)] });
    for (const t of s.tinhNang) ra.push({ app, de: sach(t.ten), dong: [sach(t.ngan), ...t.chiTiet.map(sach)] });
    for (const g of s.huongDan) ra.push({ app, de: sach(g.tieuDe), dong: g.buoc.map((b) => sach(`${b.ten}: ${b.moTa}`)) });
  }
  for (const a of HELP_ARTICLES) {
    const lay = (l: 'vi' | 'en') => [a.summary[l], ...a.blocks.flatMap((b) => ('text' in b && typeof b.text === 'object' ? [b.text[l]] : 'items' in b && b.t !== 'kbd' ? b.items.map((x) => x[l]) : b.t === 'table' ? b.rows.map((r) => r.map((x) => x[l]).join(': ')) : b.t === 'kbd' ? b.items.map((x) => `${x.keys.join('+')}: ${x.label[l]}`) : []))].map(sach).filter((x) => x.length > 12);
    ra.push({ app: 'CT Work', de: sach(a.title.vi), en: `${sach(a.title.en)} ${a.keywords.join(' ')}`, dong: lay('vi'), dongEn: lay('en') });
  }
  return `/* TỆP SINH TỰ ĐỘNG bằng \`npx tsx --tsconfig frontend/tsconfig.json scripts/sinh-kien-thuc-app.ts\`. Đừng sửa tay. */\nexport const VAN_TAY_NGUON = '${vanTayNguon()}';\nexport interface MucApp { app: string; de: string; en?: string; dong: string[]; dongEn?: string[] }\nexport const KIEN_THUC_APP: readonly MucApp[] = [\n${ra.map((x) => `  ${JSON.stringify({ ...x, dong: x.dong.filter((d) => !(x.app === 'CT Language' && BAN.test(d))) })},`).join('\n')}\n];\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const moi = await dung(); const cu = fs.existsSync(TEP_APP) ? fs.readFileSync(TEP_APP, 'utf8') : '';
  if (process.argv.includes('--kiem')) { if (moi !== cu) { console.error('Kho kiến thức app đã cũ. Chạy: npx tsx --tsconfig frontend/tsconfig.json scripts/sinh-kien-thuc-app.ts'); process.exit(1); } console.log('khớp'); }
  else { fs.writeFileSync(TEP_APP, moi); console.log(`${moi.split('\n').length - 6} mục, ${moi.length} ký tự`); }
}
