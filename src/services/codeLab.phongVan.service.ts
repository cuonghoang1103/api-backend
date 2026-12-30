/**
 * Code Lab — "Luyện phỏng vấn" (07/12/2026) — phần đọc CSDL.
 *
 * `GET /code-lab/phong-van` trả MỘT gói cho cả trang (~200–400 đề, không kèm đề bài/lời giải):
 * bộ đề, dạng bài (module) theo thứ tự học, từng đề + tỉ lệ đạt (lượt nộp đạt / mọi lượt nộp,
 * mọi người), bài mỗi ngày; đăng nhập ⇒ thêm trạng thái từng đề, streak, lịch 12 tuần.
 * Không có bảng mới — xem đầu tệp codeLab.phongVan.ts.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { MODE_DOI_CHIEU } from './codeLab.cham.js';
import { PHONG_VAN_TRACKS, batDauLich, chonBaiNgay, ngayVN, tiLeDat, tinhChuoi, type ChuoiNgay } from './codeLab.phongVan.js';

export interface PvDe {
  id: number;
  slug: string;
  title: string;
  trackSlug: string;
  moduleId: number;
  difficulty: string;
  minutes: number | null;
  points: number;
  kind: string;
  /** Có máy chấm trên web (js/ts/sql…) hay tự chấm trên máy (manual). */
  graded: boolean;
  solveCount: number;
  /** Tỉ lệ đạt (%) trên mọi lượt nộp của mọi người; chưa ai nộp ⇒ null. */
  acceptance: number | null;
  submissions: number;
}

export interface PvCuaToi {
  /** exerciseId → trạng thái + số lượt nộp của chính mình. */
  status: Record<number, { s: 'SOLVED' | 'IN_PROGRESS'; n: number; solvedAt: string | null }>;
  streak: ChuoiNgay;
  /** Lịch hoạt động: ngày (giờ VN) → { nop: số lượt nộp, dat: số lượt đạt }. */
  hoatDong: Record<string, { nop: number; dat: number }>;
  tuNgay: string;
  tongNop: number;
}

export interface PvGoi {
  homNay: string;
  tracks: Array<{ id: number; slug: string; name: string; color: string | null; language: string }>;
  patterns: Array<{ id: number; trackSlug: string; slug: string; name: string; sortOrder: number }>;
  problems: PvDe[];
  daily: number | null;
  me: PvCuaToi | null;
}

// Loại máy chấm chỉ có thể làm trên máy người học — trạng thái do họ tự đánh dấu.
const TU_CHAM = new Set(['manual']);

export async function getPhongVan(opts: { userId: number | null; admin?: boolean; now?: Date }): Promise<PvGoi> {
  const now = opts.now ?? new Date();
  const homNay = ngayVN(now);
  const trackRows = await prisma.codeTrack.findMany({
    where: { slug: { in: [...PHONG_VAN_TRACKS] }, ...(opts.admin ? {} : { status: 'PUBLISHED' }) },
    select: { id: true, slug: true, name: true, color: true, language: true },
  });
  const tracks = [...trackRows].sort((a, b) => PHONG_VAN_TRACKS.indexOf(a.slug) - PHONG_VAN_TRACKS.indexOf(b.slug));
  const slugById = new Map(tracks.map((t) => [t.id, t.slug]));
  const trackIds = tracks.map((t) => t.id);
  if (!trackIds.length) return { homNay, tracks: [], patterns: [], problems: [], daily: null, me: null };

  const [modules, exercises] = await Promise.all([
    prisma.codeModule.findMany({
      where: { trackId: { in: trackIds } },
      select: { id: true, trackId: true, slug: true, name: true, sortOrder: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    }),
    prisma.codeExercise.findMany({
      where: { trackId: { in: trackIds }, ...(opts.admin ? {} : { status: 'PUBLISHED' }) },
      select: {
        id: true, slug: true, title: true, trackId: true, moduleId: true, difficulty: true,
        estimatedMinutes: true, points: true, kind: true, gradeKind: true, solveCount: true, sortOrder: true,
      },
    }),
  ]);
  const ids = exercises.map((e) => e.id);

  // Tỉ lệ đạt: một lượt groupBy cho mọi đề (chỉ lượt NỘP — "Chạy thử" không ghi hàng).
  const agg = ids.length
    ? await prisma.codeSubmission.groupBy({ by: ['exerciseId', 'accepted'], where: { exerciseId: { in: ids }, mode: { not: MODE_DOI_CHIEU } }, _count: { _all: true } })
    : [];
  const dem = new Map<number, { dat: number; tong: number }>();
  for (const r of agg) {
    const x = dem.get(r.exerciseId) ?? { dat: 0, tong: 0 };
    x.tong += r._count._all;
    if (r.accepted) x.dat += r._count._all;
    dem.set(r.exerciseId, x);
  }

  const modOrder = new Map(modules.map((m, i) => [m.id, i]));
  const problems: PvDe[] = exercises
    .sort((a, b) => (modOrder.get(a.moduleId) ?? 1e9) - (modOrder.get(b.moduleId) ?? 1e9) || a.sortOrder - b.sortOrder || a.id - b.id)
    .map((e) => {
      const d = dem.get(e.id);
      return {
        id: e.id,
        slug: e.slug,
        title: e.title,
        trackSlug: slugById.get(e.trackId) ?? '',
        moduleId: e.moduleId,
        difficulty: e.difficulty,
        minutes: e.estimatedMinutes,
        points: e.points,
        kind: e.kind,
        graded: !!e.gradeKind && !TU_CHAM.has(e.gradeKind),
        solveCount: e.solveCount,
        acceptance: tiLeDat(d?.dat ?? 0, d?.tong ?? 0),
        submissions: d?.tong ?? 0,
      };
    });

  // Bài mỗi ngày: đề luyện (practice) CÓ máy chấm của bộ đầu tiên.
  const boDau = tracks[0]?.slug;
  const daily = chonBaiNgay(homNay, problems.filter((p) => p.trackSlug === boDau && p.graded && p.kind === 'practice').map((p) => p.id));

  const patterns = modules
    .filter((m) => slugById.has(m.trackId))
    .map((m) => ({ id: m.id, trackSlug: slugById.get(m.trackId)!, slug: m.slug, name: m.name, sortOrder: m.sortOrder }));

  const me = opts.userId ? await cuaToi(opts.userId, trackIds, ids, homNay) : null;
  return { homNay, tracks, patterns, problems, daily, me };
}

async function cuaToi(userId: number, trackIds: number[], ids: number[], homNay: string): Promise<PvCuaToi> {
  const tuNgay = batDauLich(homNay);
  const [prog, luotTheoDe, theoNgay, ngayDat] = await Promise.all([
    prisma.codeProgress.findMany({
      where: { userId, exerciseId: { in: ids } },
      select: { exerciseId: true, status: true, solvedAt: true },
    }),
    prisma.codeSubmission.groupBy({ by: ['exerciseId'], where: { userId, exerciseId: { in: ids }, mode: { not: MODE_DOI_CHIEU } }, _count: { _all: true } }),
    // created_at là timestamp KHÔNG múi giờ lưu giờ UTC (Prisma) ⇒ +7 giờ = giờ VN.
    prisma.$queryRaw<Array<{ d: string; nop: bigint; dat: bigint }>>(Prisma.sql`
      SELECT to_char(s.created_at + interval '7 hours', 'YYYY-MM-DD') AS d,
             COUNT(*)::bigint AS nop,
             COUNT(*) FILTER (WHERE s.accepted)::bigint AS dat
      FROM code_submissions s JOIN code_exercises e ON e.id = s.exercise_id
      WHERE s.user_id = ${userId} AND s.mode <> ${MODE_DOI_CHIEU} AND e.track_id IN (${Prisma.join(trackIds)})
        AND s.created_at + interval '7 hours' >= ${tuNgay}::date
      GROUP BY 1
    `),
    // Mọi ngày có lượt ĐẠT (toàn bộ lịch sử) + ngày tự đánh dấu đã giải (đề chấm trên máy) ⇒ streak.
    prisma.$queryRaw<Array<{ d: string }>>(Prisma.sql`
      SELECT DISTINCT to_char(s.created_at + interval '7 hours', 'YYYY-MM-DD') AS d
      FROM code_submissions s JOIN code_exercises e ON e.id = s.exercise_id
      WHERE s.user_id = ${userId} AND s.accepted AND e.track_id IN (${Prisma.join(trackIds)})
      UNION
      SELECT DISTINCT to_char(p.solved_at + interval '7 hours', 'YYYY-MM-DD') AS d
      FROM code_progress p JOIN code_exercises e ON e.id = p.exercise_id
      WHERE p.user_id = ${userId} AND p.status = 'SOLVED' AND p.solved_at IS NOT NULL AND e.track_id IN (${Prisma.join(trackIds)})
    `),
  ]);

  const nTheoDe = new Map(luotTheoDe.map((r) => [r.exerciseId, r._count._all]));
  const status: PvCuaToi['status'] = {};
  for (const p of prog) {
    status[p.exerciseId] = { s: p.status === 'SOLVED' ? 'SOLVED' : 'IN_PROGRESS', n: nTheoDe.get(p.exerciseId) ?? 0, solvedAt: p.solvedAt?.toISOString() ?? null };
  }
  // Có lượt nộp mà chưa có hàng tiến độ (hiếm — tiến độ ghi cùng lượt nộp) ⇒ vẫn là "đang làm".
  for (const [id, n] of nTheoDe) if (!status[id]) status[id] = { s: 'IN_PROGRESS', n, solvedAt: null };

  const hoatDong: PvCuaToi['hoatDong'] = {};
  let tongNop = 0;
  for (const r of theoNgay) {
    hoatDong[r.d] = { nop: Number(r.nop), dat: Number(r.dat) };
    tongNop += Number(r.nop);
  }
  // Ngày chỉ có "tự đánh dấu đã giải" (không có lượt nộp) vẫn hiện trên lịch như một lượt đạt.
  for (const { d } of ngayDat) if (d >= tuNgay && !hoatDong[d]) hoatDong[d] = { nop: 0, dat: 1 };

  return { status, streak: tinhChuoi(ngayDat.map((r) => r.d), homNay), hoatDong, tuNgay, tongNop };
}
