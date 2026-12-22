#!/usr/bin/env node
/**
 * Ghi thời lượng video THẬT vào CSDL, từ content/course-videos/_thoi-luong.json (đo bằng scripts/do-thoi-luong-video.mjs).
 *
 *   node scripts/thoi-luong-seed.mjs            # xem trước, không ghi
 *   node scripts/thoi-luong-seed.mjs --apply    # deploy.sh gọi bản này: một lần trước, một lần sau bước gắn video
 *
 * Ba việc, chạy lại không đổi gì:
 *   1. lesson_details.video_{vi,en}_seconds ← bộ đệm, khớp theo khoá R2 của link đang gắn. Video không có trong bộ đệm (vd
 *      admin tải lên từ trang quản trị) thì giữ số đã ghi lúc tải lên.
 *   2. lessons.video_duration_seconds = Việt + Anh. YouTube không tính ⇒ bài chỉ có YouTube, hay số cũ do trình phát của
 *      người xem ghi, về 0.
 *   3. courses.total_duration_seconds = tổng của khoá, mỗi tệp một lần.
 * KHÔNG đụng lesson_progress (đã xem tới đâu / hoàn thành) và không đổi updated_at của bài hay khoá.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Prisma, PrismaClient } from '@prisma/client';
import { docBoDem, giayCua, laYouTube } from './thoi-luong-video.lib.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Tính mọi thay đổi cần ghi từ dữ liệu đang có — hàm thuần, test được. */
export function tinhThayDoi(hang, dem) {
  const chiTiet = []; const bai = []; const chuaDo = [];
  const theoKhoa = new Map();
  for (const h of hang) {
    const en = h.urlEn || null;
    const cu = h.urlCu || h.urlBai || null;
    const vi = h.urlVi || (cu !== en ? cu : null);
    const mot = (url, dangCo) => (!h.coChiTiet || !url || laYouTube(url) ? null : giayCua(dem, url) ?? (dangCo > 0 ? dangCo : null));
    const giayVi = mot(vi, h.giayVi);
    const giayEn = mot(en, h.giayEn);
    if (h.coChiTiet && (giayVi !== h.giayVi || giayEn !== h.giayEn)) chiTiet.push({ id: h.id, vi: giayVi, en: giayEn });
    const moi = (giayVi ?? 0) + (giayEn ?? 0);
    if (moi !== h.giay) bai.push({ id: h.id, cu: h.giay, moi, khoa: h.khoa, ten: h.ten });
    const k = theoKhoa.get(h.courseId) ?? new Map();
    for (const [loai, url, giay] of [['VI', vi, giayVi], ['EN', en, giayEn]]) {
      if (!url || laYouTube(url)) continue;
      if (!giay) chuaDo.push(`${h.khoa}/${h.slug ?? h.id} (${loai})`);
      if (h.xuatBan) k.set(`${loai} ${url}`, Math.max(giay ?? 0, k.get(`${loai} ${url}`) ?? 0));
    }
    theoKhoa.set(h.courseId, k);
  }
  const tongKhoa = new Map([...theoKhoa].map(([id, m]) => [id, [...m.values()].reduce((t, g) => t + g, 0)]));
  return { chiTiet, bai, chuaDo, tongKhoa };
}

const gio = (s) => { const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`; };
const ten = (x) => String(x ?? '').split('|||').pop().trim().slice(0, 70);
const chia = (ds, n = 1000) => Array.from({ length: Math.ceil(ds.length / n) }, (_, i) => ds.slice(i * n, (i + 1) * n));

export async function chay(prisma, { apply, dem, log = console.log }) {
  const hang = await prisma.$queryRaw`
    SELECT l.id, l.slug, l.title AS ten, l.video_url AS "urlBai", l.video_duration_seconds AS giay, l.is_published AS "xuatBan",
           c.id AS "courseId", c.slug AS khoa, (d.id IS NOT NULL) AS "coChiTiet",
           d.video_url AS "urlCu", d.video_url_vi AS "urlVi", d.video_url_en AS "urlEn",
           d.video_vi_seconds AS "giayVi", d.video_en_seconds AS "giayEn"
    FROM lessons l
    JOIN course_sections cs ON cs.id = l.section_id
    JOIN courses c ON c.id = cs.course_id
    LEFT JOIN lesson_details d ON d.lesson_id = l.id
    ORDER BY l.id`;
  const { chiTiet, bai, chuaDo, tongKhoa } = tinhThayDoi(hang, dem);
  const khoaCu = await prisma.course.findMany({ select: { id: true, slug: true, totalDurationSeconds: true } });
  const khoa = khoaCu.map((c) => ({ id: c.id, slug: c.slug, cu: c.totalDurationSeconds, moi: tongKhoa.get(c.id) ?? 0 })).filter((c) => c.cu !== c.moi);

  if (apply) {
    for (const lo of chia(chiTiet)) {
      await prisma.$executeRaw`UPDATE lesson_details d SET video_vi_seconds = v.vi, video_en_seconds = v.en
        FROM (VALUES ${Prisma.join(lo.map((x) => Prisma.sql`(${x.id}::int, ${x.vi}::int, ${x.en}::int)`))}) AS v(id, vi, en) WHERE d.lesson_id = v.id`;
    }
    for (const lo of chia(bai)) {
      await prisma.$executeRaw`UPDATE lessons l SET video_duration_seconds = v.giay
        FROM (VALUES ${Prisma.join(lo.map((x) => Prisma.sql`(${x.id}::int, ${x.moi}::int)`))}) AS v(id, giay) WHERE l.id = v.id`;
    }
    for (const lo of chia(khoa)) {
      await prisma.$executeRaw`UPDATE courses c SET total_duration_seconds = v.giay
        FROM (VALUES ${Prisma.join(lo.map((x) => Prisma.sql`(${x.id}::int, ${x.moi}::int)`))}) AS v(id, giay) WHERE c.id = v.id`;
    }
  }

  log(`── thoi-luong-seed : ${apply ? 'APPLY' : 'DRY'} ──`);
  log(`  ${bai.length} bài đổi thời lượng (${bai.filter((b) => b.cu > 0 && b.moi === 0).length} về 0 vì số cũ không phải của video mình làm) · ${chiTiet.length} bài ghi số từng video · ${khoa.length} khoá đổi tổng`);
  [...bai].sort((a, b) => Math.abs(b.cu - b.moi) - Math.abs(a.cu - a.moi)).slice(0, 8)
    .forEach((b) => log(`    ${b.khoa} · ${ten(b.ten)}: ${gio(b.cu)} → ${gio(b.moi)}`));
  log(`  Tổng video mình làm: ${([...tongKhoa.values()].reduce((t, g) => t + g, 0) / 3600).toFixed(1)} giờ ở ${[...tongKhoa.values()].filter(Boolean).length} khoá`);
  if (chuaDo.length) {
    log(`  ⚠ ${chuaDo.length} video chưa có thời lượng (để trống, không giữ số cũ) ⇒ chạy: node scripts/do-thoi-luong-video.mjs. Ví dụ: ${chuaDo.slice(0, 5).join(', ')}`);
  }
  return { chiTiet: chiTiet.length, bai: bai.length, khoa: khoa.length, chuaDo: chuaDo.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const prisma = new PrismaClient();
  try {
    await chay(prisma, { apply: process.argv.includes('--apply'), dem: docBoDem(path.join(GOC, 'content/course-videos/_thoi-luong.json')) });
  } finally { await prisma.$disconnect(); }
}
