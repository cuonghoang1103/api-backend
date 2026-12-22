#!/usr/bin/env node
/**
 * Đổ bảng `lesson_previews` (xem trước + giáo trình từng bài).
 *
 *   node scripts/xem-truoc-seed.mjs                       # xem trước, không ghi
 *   node scripts/xem-truoc-seed.mjs --apply               # mọi khoá; bài không đổi nội dung thì bỏ qua (theo băm)
 *   node scripts/xem-truoc-seed.mjs --apply --khoa log-tu-a-den-z [--ep]
 *
 * Thứ tự: (1) 4 ý cũ content/roadmap-khoa/*.json, (2) phần soạn tay content/lesson-preview/*.json, (3) rút từ thân bài
 * rồi nối bài liên quan, (4) hình content/lesson-images/*.json. Soạn trước rút sau ⇒ cột có người viết đã mang nhãn khi
 * bộ rút tới. Chạy ở máy (không có dist): `npx tsx scripts/xem-truoc-seed.mjs …`.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const EP = args.includes('--ep');
const KHOA = args.includes('--khoa') ? args[args.indexOf('--khoa') + 1] : null;
const coDist = fs.existsSync(new URL('../dist/services/course/xemTruoc/index.js', import.meta.url)) && !process.env.XEM_TRUOC_SRC;
const [goc, duoi] = coDist ? ['../dist', 'js'] : ['../src', 'ts'];
const { dongBoKhoa, napRoadmapCu, napTepHinh, napTepSoan } = await import(`${goc}/services/course/xemTruoc/index.${duoi}`);
const { prisma } = await import(`${goc}/config/database.${duoi}`);

const docThuMuc = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))]) : []);
let hong = 0;
const lac = (ten, ds) => { if (ds.length) { hong += 1; console.log(`  ⚠ ${ten}: không khớp ${ds.length} bài: ${ds.slice(0, 12).join(', ')}`); } };
try {
  const khoa = await prisma.course.findMany({ where: KHOA ? { slug: KHOA } : {}, select: { id: true, slug: true }, orderBy: { id: 'asc' } });
  const co = new Set(khoa.map((k) => k.slug));
  if (!APPLY) {
    console.log(`Dry-run: ${khoa.length} khoá, đã có ${await prisma.lessonPreview.count()} dòng. Thêm --apply để ghi.`);
  } else {
    for (const [, m] of docThuMuc('content/roadmap-khoa')) {
      if (!co.has(m.khoa)) continue;
      const r = await napRoadmapCu(m.khoa, m);
      console.log(`  4 ý cũ ${m.khoa}: nạp ${r.nap}, không đổi ${r.boQua}`);
    }
    for (const [, t] of docThuMuc('content/lesson-preview')) {
      if (!co.has(t.khoa)) continue;
      const r = await napTepSoan(t);
      console.log(`  phần soạn ${t.khoa}: nạp ${r.nap}, không đổi ${r.boQua}`);
      lac(`phần soạn ${t.khoa}`, r.lac);
    }
    const tong = { bai: 0, rut: 0, boQua: 0, noi: 0 };
    for (const k of khoa) {
      try {
        const r = await dongBoKhoa(k.id, k.slug, EP);
        for (const x of Object.keys(tong)) tong[x] += r[x];
        if (r.rut) console.log(`  ${k.slug}: rút ${r.rut}/${r.bai}, nối lại ${r.noi}`);
      } catch (e) { hong += 1; console.error(`  ✗ ${k.slug}: ${e.message}`); }
    }
    for (const [slug, t] of docThuMuc('content/lesson-images')) {
      if (!co.has(slug)) continue;
      const r = await napTepHinh(slug, t.bai ?? t);
      console.log(`  hình ${slug}: nạp ${r.nap}, không đổi ${r.boQua}, gỡ ${r.go}`);
      lac(`hình ${slug}`, r.lac);
    }
    console.log(`Xem trước: ${khoa.length} khoá, ${tong.bai} bài; rút ${tong.rut}, bỏ qua ${tong.boQua}, nối lại ${tong.noi}; bảng có ${await prisma.lessonPreview.count()} dòng.`);
  }
} finally { await prisma.$disconnect(); }
process.exit(hong ? 1 : 0);
