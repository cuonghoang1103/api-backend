/** npx tsx --test frontend/src/lib/cuonMuot.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { TRANG_THE, batCuonMuot, nenPhu, type CanhLan } from './cuonMuot';

const ma = readFileSync(new URL('./cuonMuot.ts', import.meta.url), 'utf8'); const nav = readFileSync(new URL('../components/layout/nav/SiteNav.tsx', import.meta.url), 'utf8');
const C: CanhLan = { duong: '/courses', chuot: true, phongTo: false, giuNut: false, vungRieng: false };
it('chỉ phủ ở đúng bốn trang danh sách thẻ, không tính trang con', () => {
  assert.deepEqual([...TRANG_THE].sort(), ['/', '/academy', '/courses', '/roadmap']); for (const d of TRANG_THE) assert.ok(nenPhu({ ...C, duong: d }), d); assert.ok(nenPhu({ ...C, duong: '/courses/' }));
  for (const d of ['/playground', '/work', '/work/ct/board', '/code-lab', '/code-lab/two-sum', '/exam', '/exam/SWT301', '/courses/linux-bash', '/courses/linux-bash/learn', '/roadmap/backend', '/chat', '/language', '/notes', '']) assert.ok(!nenPhu({ ...C, duong: d }), d);
});
it('không phủ khi đang trong vùng cuộn con, giữ nút chuột, phóng to, hoặc không phải chuột', () => { for (const x of [{ vungRieng: true }, { giuNut: true }, { phongTo: true }, { chuot: false }]) assert.ok(!nenPhu({ ...C, ...x }), JSON.stringify(x)); });
it('không có cửa sổ (máy chủ) thì không làm gì; mọi trình nghe thụ động, không chặn cuộn; gắn một lần ở thanh menu, có gỡ', () => {
  assert.doesNotThrow(() => batCuonMuot()()); assert.match(ma, /\(hover: hover\) and \(pointer: fine\)/); assert.match(ma, /passive: true, capture: true/); assert.doesNotMatch(ma, /preventDefault/); assert.match(ma, /aria-hidden/);
  assert.equal(nav.match(/batCuonMuot\(\)/g)?.length, 1); assert.match(nav, /useEffect\(\(\) => batCuonMuot\(\), \[\]\)/);
});
it('làng pixel ở trang chủ: mới dựng, ra khỏi màn, hay trang đang cuộn thì nằm yên; không dựng giữa lúc cuộn', () => {
  const canh = readFileSync(new URL('../components/home/landing/agentWorld/AgentScene.tsx', import.meta.url), 'utf8'); const khung = readFileSync(new URL('../components/home/landing/v2/LangPixelV2.tsx', import.meta.url), 'utf8');
  assert.match(canh, /const xet = \(\) => \(trongMan && !henYen && !document\.hidden \? start\(\) : stop\(\)\);/); assert.match(canh, /addEventListener\('visibilitychange', xet\)/); assert.match(canh, /window\.clearTimeout\(hen\);\n      if \(coSan\) traSan\(san\);/); assert.match(canh, /\n    stop\(\);[^\n]*\n    io\.observe\(root\);/); assert.match(canh, /addEventListener\('scroll', khiCuon, \{ passive: true \}\)/); assert.match(khung, /if \(!yen\(\)\) \{ hoi\(\); return; \}/);
});
it('danh sách nhiều thẻ không tải trước hàng loạt khi cuộn: dùng LinkThe, chỉ tải khi con trỏ dừng ở thẻ hoặc ngón tay chạm', () => {
  for (const f of ['courses/chuong-trinh/v2/TheKhoaV2.tsx', 'courses/noi-bat/KhuNoiBat.tsx', 'courses/chuong-trinh/v2/BaiKhop.tsx', 'home/landing/v2/LangPixelV2.tsx', 'layout/chanTrang/ChanTrangWeb.tsx']) { const s = readFileSync(new URL(`../components/${f}`, import.meta.url), 'utf8'); assert.match(s, /<LinkThe\s/, f); assert.doesNotMatch(s, /<Link\s/, f); }
  const s = readFileSync(new URL('../components/common/LinkThe.tsx', import.meta.url), 'utf8'); assert.match(s, /prefetch=\{false\}/); assert.match(s, /router\.prefetch\(dich\)/); assert.match(s, /setTimeout\(tai, 70\)/);
});
it('/courses: đổi học kỳ đang xem lúc cuộn chỉ dựng lại cột học kỳ, không dựng lại gần trăm thẻ', () => {
  const doc = (f: string) => readFileSync(new URL(`../components/courses/chuong-trinh/v2/${f}`, import.meta.url), 'utf8'); const trang = doc('TrangV2.tsx'); const thanh = doc('ThanhHocKy.tsx');
  assert.doesNotMatch(trang, /useMucDangXem|dangXem/); assert.equal((thanh.match(/useMucDangXem\(ids, '\(m(?:in|ax)-width/g) ?? []).length, 2); assert.match(thanh, /NHIP_DOI - performance\.now\(\)/); assert.doesNotMatch(thanh, /leading-snug transition-colors/); assert.match(doc('v2.module.css'), /\.thanhBen \{\s*will-change: transform;/);
});
