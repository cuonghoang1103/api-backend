import type { GrowthProfile } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { linkBai } from '../search/khoaTheoChuDe.js';
import { dauNgay, doiNgay, ngayDiaPhuong } from './ngay.js';
import { khoaViec } from './luat.js';
import { language, skill } from './kiemTra.js';
import { ghiSo, suKien, type DongSo, type Tx } from './soDiem.js';

function bai(slug: string, id: number) {
  const { pathname, search } = new URL(linkBai(slug, id));
  return (pathname + search).length <= 300 ? pathname + search : '/courses';
}
const kyNang: Record<string, string> = { vocab: 'VOCAB', listenings: 'LISTEN', readings: 'READ', writings: 'WRITE', speakings: 'SPEAK' };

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
  for (const k of khoa) ds.push({ sourceKey: 'lesson:' + k.lessonId, sourceType: 'LESSON', title: k.lesson.title,
    localDate: ngay(k.completedAt!), createdAt: k.completedAt!, category: 'SCHOOL',
    minutes: Math.floor(k.watchTimeSeconds / 60) || null, link: bai(k.lesson.section.course.slug, k.lessonId) });
  const hoc = await tx.nhiemVuHoc.findMany({ where: { userId, trangThai: 'DAT', OR: [
    { chamLuc: ganDay }, { chamLuc: null, updatedAt: ganDay },
  ] }, select: { id: true, tieuDe: true, chamLuc: true, updatedAt: true } });
  for (const h of hoc) ds.push({ sourceKey: 'study:' + h.id, sourceType: 'STUDY', title: h.tieuDe,
    localDate: ngay(h.chamLuc ?? h.updatedAt), createdAt: h.chamLuc ?? h.updatedAt, category: 'SCHOOL', link: '/hoc-tap' });

  function them(key: string, luc: Date, nn: string, title: string, skill?: string, link = '/language/' + nn) {
    const localDate = ngay(luc);
    ds.push({ sourceKey: khoaViec(0, 'lang:' + key, localDate), sourceType: 'LANGUAGE', title, localDate,
      category: 'LANGUAGE', language: nn, skill, link, createdAt: luc });
  }
  const lang = await tx.langLessonProgress.findMany({ where: { userId, lastCompletedAt: ganDay, language: { code: { in: language.options } } },
    select: { lessonKey: true, lastCompletedAt: true, language: { select: { code: true, name: true } } } });
  for (const l of lang) them(l.lessonKey, l.lastCompletedAt!, l.language.code, l.language.name + ' · ' + l.lessonKey,
    kyNang[l.lessonKey.split(':')[0]], '/language/' + l.language.code + '/practice');
  const ielts = await tx.ieltsProgress.findMany({ where: { userId, updatedAt: ganDay, xong: true,
    kind: { in: [...Object.keys(kyNang), 'units', 'exercises', 'bai', 'baitap'] } } });
  for (const i of ielts) {
    const nn = /^(dekiru|jp)/.test(i.stage) ? 'ja' : i.stage === 'ch1' ? 'zh' : 'en';
    them('ielts:' + i.id, i.updatedAt, nn, i.stage + ' · ' + i.muc, kyNang[i.kind]);
  }
  const ctl = await tx.ctlBaiAiHoc.findMany({ where: { userId, xongLuc: ganDay, bai: { anLuc: null } },
    select: { baiId: true, xongLuc: true, bai: { select: { nn: true, chuDe: true } } } });
  for (const c of ctl) them('ctl:' + c.baiId, c.xongLuc!, c.bai.nn, c.bai.chuDe);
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
      }), mucTieu, ganDay: ganDay.map(suKien) };
  }));
}

export async function lienKet(userId: number, q: string) {
  const ten = { contains: q, mode: 'insensitive' as const };
  const [khoa, phong, tap, hoc] = await Promise.all([
    prisma.lesson.findMany({ where: { title: ten, isPublished: true, section: { course: { isPublished: true, status: { notIn: ['COMING_SOON', 'ADMIN_ONLY'] } } },
      OR: [{ isFreePreview: true }, { section: { course: { enrollments: { some: { userId, status: 'ACTIVE' } } } } }] }, select: { id: true, title: true, section: {
        select: { course: { select: { slug: true } } } } }, take: 12 }),
    prisma.language.findMany({ where: { code: { in: language.options }, isActive: true, OR: [{ name: ten }, { nameEn: ten }, { code: ten }] },
      select: { name: true, code: true } }),
    prisma.langVocabCategory.findMany({ where: { name: ten, language: { code: { in: language.options }, isActive: true } },
      select: { name: true, id: true, language: { select: { code: true } } }, take: 12 }),
    prisma.nhiemVuHoc.findMany({ where: { userId, tieuDe: ten }, select: { id: true, tieuDe: true }, take: 10 }),
  ]);
  return [
    ...phong.map(x => ({ linkLabel: x.name, linkUrl: '/language/' + x.code, language: x.code, activityKey: null })),
    ...khoa.map(x => ({ linkLabel: x.title, linkUrl: bai(x.section.course.slug, x.id), activityKey: 'lesson:' + x.id })),
    ...tap.map(x => ({ linkLabel: x.name, linkUrl: '/language/' + x.language.code + '/practice',
      activityKey: 'lang:vocab:' + x.id, language: x.language.code, skill: 'VOCAB' })),
    ...hoc.map(x => ({ linkLabel: x.tieuDe, linkUrl: '/hoc-tap', activityKey: 'study:' + x.id })),
  ].map(x => ({ ...x, linkLabel: x.linkLabel.slice(0, 120) }));
}
