import { Prisma, type GrowthEvent, type GrowthProfile } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { linkBai } from '../search/khoaTheoChuDe.js';
import { dauNgay, doiNgay, ngayDiaPhuong } from './ngay.js';
import { khoaViec } from './luat.js';
import { catTieuDe, idChuDe, LOAI_TIEN_DO, maBaiCu, tenBuoi, tenIelts, tenTuDong } from './tenSuKien.js';
import { language, skill } from './kiemTra.js';
import { ghiSo, suKien, type DongSo, type Tx } from './soDiem.js';

function bai(slug: string, id: number) {
  const { pathname, search } = new URL(linkBai(slug, id));
  return (pathname + search).length <= 300 ? pathname + search : '/courses';
}

async function traChuDe(tx: Tx, keys: string[]) {
  const ids = keys.map(idChuDe).filter((id): id is number => id != null);
  const ds = ids.length ? await tx.langVocabCategory.findMany({ where: { id: { in: ids } },
    select: { id: true, name: true, language: { select: { code: true } } } }) : [];
  return new Map(ds.map(c => [c.language.code + ':vocab:' + c.id, c.name]));
}

// Chỉ tra lại những dòng cũ còn chứa mã trong trang đang đọc, không quét thêm tiến độ.
export async function docSuKien(tx: Tx, ds: GrowthEvent[]) {
  const keys = ds.map(maBaiCu);
  const ten = await traChuDe(tx, keys);
  return ds.map((e, i) => {
    const lessonKey = keys[i], chuDe = ten.get(e.language + ':' + lessonKey);
    if (!chuDe || !e.language) return suKien(e);
    const { title } = tenBuoi({ nn: e.language, lessonKey, chuDe });
    return { ...suKien(e), title: catTieuDe(title) };
  });
}

export async function dongBo(tx: Tx, p: GrowthProfile, now: Date) {
  const { userId, timezone } = p;
  const ngay = (d: Date) => ngayDiaPhuong(d, timezone);
  const ganDay = { gte: dauNgay(doiNgay(ngay(now), -2), timezone), lte: now };
  const ds: DongSo[] = [];
  const khoa = await tx.lessonProgress.findMany({
    where: { enrollment: { userId }, isCompleted: true, completedAt: ganDay },
    select: { lessonId: true, completedAt: true, watchTimeSeconds: true, lesson: { select: {
      title: true, section: { select: { course: { select: { slug: true } } } },
    } } },
  });
  for (const k of khoa) ds.push({ sourceKey: 'lesson:' + k.lessonId, sourceType: 'LESSON', title: tenTuDong(k.lesson.title),
    localDate: ngay(k.completedAt!), createdAt: k.completedAt!, category: 'SCHOOL',
    minutes: Math.floor(k.watchTimeSeconds / 60) || null, link: bai(k.lesson.section.course.slug, k.lessonId) });
  const hoc = await tx.nhiemVuHoc.findMany({ where: { userId, trangThai: 'DAT', OR: [
    { chamLuc: ganDay }, { chamLuc: null, updatedAt: ganDay },
  ] }, select: { id: true, tieuDe: true, chamLuc: true, updatedAt: true } });
  for (const h of hoc) ds.push({ sourceKey: 'study:' + h.id, sourceType: 'STUDY', title: tenTuDong(h.tieuDe),
    localDate: ngay(h.chamLuc ?? h.updatedAt), createdAt: h.chamLuc ?? h.updatedAt, category: 'SCHOOL', link: '/hoc-tap' });

  function them(key: string, luc: Date, nn: string, title: string, skill?: string, link = '/language/' + nn) {
    const localDate = ngay(luc);
    ds.push({ sourceKey: khoaViec(0, 'lang:' + key, localDate), sourceType: 'LANGUAGE', title, localDate,
      category: 'LANGUAGE', language: nn, skill, link, createdAt: luc });
  }
  const lang = await tx.langLessonProgress.findMany({ where: { userId, lastCompletedAt: ganDay, language: { code: { in: language.options } } },
    select: { lessonKey: true, lastCompletedAt: true, language: { select: { code: true } } } });
  const theoMa = await traChuDe(tx, lang.map(l => l.lessonKey));
  for (const l of lang) {
    const { title, skill } = tenBuoi({ nn: l.language.code, lessonKey: l.lessonKey,
      chuDe: theoMa.get(l.language.code + ':' + l.lessonKey) });
    them(l.lessonKey, l.lastCompletedAt!, l.language.code, title, skill, '/language/' + l.language.code + '/practice');
  }
  const ielts = await tx.ieltsProgress.findMany({ where: { userId, updatedAt: ganDay, xong: true,
    kind: { in: LOAI_TIEN_DO } } });
  for (const i of ielts) {
    const { nn, title, skill } = tenIelts(i.stage, i.kind, i.muc);
    them('ielts:' + i.id, i.updatedAt, nn, title, skill);
  }
  const ctl = await tx.ctlBaiAiHoc.findMany({ where: { userId, xongLuc: ganDay, bai: { anLuc: null } },
    select: { baiId: true, xongLuc: true, bai: { select: { nn: true, chuDe: true } } } });
  for (const c of ctl) them('ctl:' + c.baiId, c.xongLuc!, c.bai.nn, tenBuoi(c.bai).title);
  await ghiSo(tx, p, ds.sort((a, b) => +new Date(a.createdAt!) - +new Date(b.createdAt!)), true);
}

export async function ngoaiNgu(userId: number) {
  return Promise.all(language.options.map(async language => {
    const where = { userId, language, revokedAt: null, sourceType: 'LANGUAGE' };
    const [nhom, mucTieu, ganDay] = await Promise.all([
      prisma.growthEvent.groupBy({ by: ['skill'], where, _sum: { minutes: true }, _count: true }),
      prisma.growthGoal.findMany({ where: { userId, language, category: 'LANGUAGE' } }),
      prisma.growthEvent.findMany({ where, orderBy: [{ localDate: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }], take: 20 }),
    ]);
    return { language, soBuoi: nhom.reduce((s, x) => s + x._count, 0), phut: nhom.reduce((s, x) => s + (x._sum.minutes ?? 0), 0),
      kyNang: skill.options.map(skill => {
        const k = nhom.find(x => x.skill === skill);
        return { skill, soBuoi: k?._count ?? 0, phut: k?._sum.minutes ?? 0 };
      }), mucTieu, ganDay: await docSuKien(prisma, ganDay) };
  }));
}

function timBai(userId: number, q: string) {
  const tu = q.normalize('NFC').toLowerCase().split(/\s+/).filter(t => t && !['bài', 'học', 'khoá', 'khóa'].includes(t));
  // Xếp hạng trước LIMIT. strpos tìm nguyên văn cả khi từ có % hoặc _.
  const loc = [...new Set(tu)].map(t => Prisma.sql`AND (strpos(lower(l.title), ${t}) > 0 OR strpos(lower(c.title), ${t}) > 0)`);
  return prisma.$queryRaw<{ id: number; title: string; slug: string; khoa: string }[]>`
    SELECT l.id, l.title, c.slug, c.title AS khoa
    FROM lessons l JOIN course_sections s ON s.id = l.section_id JOIN courses c ON c.id = s.course_id
    WHERE l.is_published AND c.is_published AND c.status = 'PUBLISHED'
      ${loc.length ? Prisma.join(loc, ' ') : Prisma.empty}
    ORDER BY EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.id AND e.user_id = ${userId}
      AND e.status = 'ACTIVE' AND (e.expires_at IS NULL OR e.expires_at > NOW())) DESC,
      s.sort_order, l.sort_order, l.id
    LIMIT 12`;
}

export async function lienKet(userId: number, q: string) {
  const ten = { contains: q, mode: 'insensitive' as const };
  const [khoa, phong, tap, hoc] = await Promise.all([
    timBai(userId, q),
    prisma.language.findMany({ where: { code: { in: language.options }, isActive: true, OR: [{ name: ten }, { nameEn: ten }, { code: ten }] },
      select: { name: true, code: true } }),
    prisma.langVocabCategory.findMany({ where: { name: ten, language: { code: { in: language.options }, isActive: true } },
      select: { name: true, id: true, language: { select: { code: true } } }, take: 12 }),
    prisma.nhiemVuHoc.findMany({ where: { userId, tieuDe: ten }, select: { id: true, tieuDe: true }, take: 10 }),
  ]);
  return [
    ...phong.map(x => ({ linkLabel: x.name, linkUrl: '/language/' + x.code, language: x.code, activityKey: null })),
    ...khoa.map(x => ({ linkLabel: x.title, khoa: x.khoa, linkUrl: bai(x.slug, x.id), activityKey: 'lesson:' + x.id })),
    ...tap.map(x => ({ linkLabel: x.name, linkUrl: '/language/' + x.language.code + '/practice',
      activityKey: 'lang:vocab:' + x.id, language: x.language.code, skill: 'VOCAB' })),
    ...hoc.map(x => ({ linkLabel: x.tieuDe, linkUrl: '/hoc-tap', activityKey: 'study:' + x.id })),
  ];
}
