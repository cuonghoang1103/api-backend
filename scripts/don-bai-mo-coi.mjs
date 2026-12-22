/**
 * Dọn bài/chương MỒ CÔI trên CSDL (29/11/2026): bài còn trong DB nhưng KHÔNG còn trong tệp nội dung
 * (content/courses/*.mjs, content/academy/*.mjs) — sót lại sau khi viết lại một khoá (đổi slug/cấu trúc).
 * course-seed.mjs không bao giờ xoá ⇒ chương cũ nằm cạnh chương mới, khoá hiện trùng lặp
 * (vd. OS for Developers: 11 chương "Chapter 2…12" song ngữ cũ cạnh s01–s18).
 *
 * Mặc định CHỈ LIỆT KÊ. `--apply` mới xoá (cascade: chi tiết/tiến độ/phụ đề… của bài bị xoá).
 *   node scripts/don-bai-mo-coi.mjs [--khoa <slug>] [--apply]
 * ⚠ CHỈ khoá content/courses (mặc định). Academy (content/academy) có bài seed từ NHIỀU nguồn ngoài tệp chính (Mục 0 FLM,
 *   slide từng buổi, tài liệu FLM…) ⇒ đo 29/11: 10 môn bị báo "mồ côi" OAN (vd chương "Mục 0 — Khung môn học"). `--academy` chỉ để XEM.
 * Bỏ qua (không bao giờ xoá): bài có video_url, bài slug NULL, khoá không có tệp nội dung, khoá mà tệp
 * khớp < 50% bài trong DB (nghi tệp sai/khoá khác cấu trúc — xem tay).
 */
import { PrismaClient } from '@prisma/client';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chenBoCongCu, LOAI_BO_CONG_CU } from './lib/bo-cong-cu.mjs';

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const CHI = args.includes('--khoa') ? args[args.indexOf('--khoa') + 1] : null;
const prisma = new PrismaClient();

const tep = [];
const ACADEMY = args.includes('--academy');
if (ACADEMY && APPLY) { console.error('⛔ --academy chỉ để xem, không xoá'); process.exit(2); }
for (const d of ACADEMY ? ['content/academy'] : ['content/courses']) {
  for (const f of fs.readdirSync(d)) if (f.endsWith('.mjs') && !f.startsWith('_')) tep.push(path.join(d, f));
}

let tongBai = 0, tongChuong = 0;
for (const f of tep) {
  let m;
  try { m = (await import(pathToFileURL(path.resolve(f)).href)).default; if (!ACADEMY) m = chenBoCongCu(m); } catch { continue; }
  const slug = m?.course?.slug; if (!slug || (CHI && slug !== CHI)) continue;
  const course = await prisma.course.findUnique({ where: { slug }, select: { id: true } });
  if (!course) continue;
  const fileSlugs = new Set();
  for (const s of m.sections || []) for (const l of s.lessons || []) if (l.slug) fileSlugs.add(l.slug);
  if (!fileSlugs.size) continue;
  const secs = await prisma.courseSection.findMany({
    where: { courseId: course.id },
    select: { id: true, title: true, lessons: { select: { id: true, slug: true, videoUrl: true } } },
  });
  const all = secs.flatMap((s) => s.lessons);
  const khop = all.filter((l) => l.slug && fileSlugs.has(l.slug)).length;
  const mo = all.filter((l) => l.slug && !fileSlugs.has(l.slug) && !l.videoUrl);
  const coVideo = all.filter((l) => l.slug && !fileSlugs.has(l.slug) && l.videoUrl).length;
  const nul = all.filter((l) => !l.slug).length;
  if (!mo.length && !coVideo && !nul) continue;
  if (khop < all.length * 0.5) { console.log(`⚠ ${slug}: tệp chỉ khớp ${khop}/${all.length} bài — BỎ QUA, xem tay`); continue; }
  const moIds = new Set(mo.map((l) => l.id));
  // chương mồ côi = mọi bài của nó đều bị xoá (hoặc chương rỗng)
  const chuongMo = secs.filter((s) => s.lessons.every((l) => moIds.has(l.id)));
  const tienDo = await prisma.lessonProgress.count({ where: { lessonId: { in: [...moIds] } } });
  console.log(`${slug}: DB ${all.length} bài · khớp tệp ${khop} · MỒ CÔI ${mo.length} bài (${chuongMo.length} chương rỗng sau xoá) · tiến độ ${tienDo}`
    + (coVideo ? ` · giữ ${coVideo} bài mồ côi CÓ video` : '') + (nul ? ` · ${nul} bài slug NULL (giữ)` : ''));
  for (const s of chuongMo) console.log(`    chương: ${s.title.split('|||').pop()}`);
  tongBai += mo.length; tongChuong += chuongMo.length;
  if (APPLY && mo.length) {
    await prisma.lesson.deleteMany({ where: { id: { in: [...moIds] } } });
    if (chuongMo.length) await prisma.courseSection.deleteMany({ where: { id: { in: chuongMo.map((s) => s.id) } } });
    const con = await prisma.lesson.count({ where: { section: { courseId: course.id }, lessonType: { not: LOAI_BO_CONG_CU } } });
    await prisma.course.update({ where: { id: course.id }, data: { totalLessons: con } }).catch(() => {});
    console.log(`  ✂ đã xoá ${mo.length} bài + ${chuongMo.length} chương; còn ${con} bài`);
  }
}
console.log(`${APPLY ? 'ĐÃ XOÁ' : 'SẼ XOÁ (chạy thử)'}: ${tongBai} bài · ${tongChuong} chương`);
await prisma.$disconnect();
