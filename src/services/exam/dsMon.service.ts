/**
 * Danh sách môn và danh sách đề của một môn (EX-12, 22/12/2026). Thay cho `GET /exams` 857 KB ở trang chọn môn: trang đầu
 * chỉ tải khoảng 220 dòng tổng hợp, đề của môn nào thì tải khi mở môn đó.
 */
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { getPreferences, updatePreferences, type NgayThi } from '../userPreferences.service.js';
import { coMayChamTrinhDuyet } from '../codeLab.cham.js';
import { kieuDe, tinhDapAn, trangDeAnh, type DapAn } from './deAnh.js';
import { deHien, NGUON_KHO } from './deAn.js';
import { lichSuThi } from './lichSu.js';
import { diemDat, hocKyDe, loaiDe, ngonMon, nhanDe, type LoaiDe } from './loaiDe.js';
import { timMon } from './moPhong.service.js';
import { MO_PHONG_MON } from './moPhongConfig.js';
import { thongTinMon, type NhomMon } from './monThi.js';

export interface MonThi {
  ma: string; ten: string; ky: number | null; nhom: NhomMon; web: boolean; tuKhoa: string;
  /** Ảnh bìa của khoá, đúng ảnh Academy và Courses đang hiện. */
  bia: string | null;
  /** Đường dẫn khoá học của môn; null khi khoá chưa mở hoặc chưa có bài nào. */
  hoc: string | null;
  fe: number; pe: number; pt: number;
  /** Học kỳ của các đề ("SU26"), để tìm "FER202 SP26". */
  kys: string[];
  /** Đủ câu dạng chữ có đáp án để tạo đề trộn. */
  coTron: boolean;
}

/** Trường của khoá để dựng bìa và nút "Học môn này". Đếm bài thật thay cho cột total_lessons (cột đó có thể cũ). */
const CHON_KHOA = { slug: true, thumbnailUrl: true, status: true, isPublished: true, sections: { where: { lessons: { some: { isPublished: true } } }, take: 1, select: { id: true } } } as const;
const biaVaHoc = (c: { slug: string; thumbnailUrl: string | null; status: string; isPublished: boolean; sections: Array<{ id: number }> }) =>
  ({ bia: c.thumbnailUrl || null, hoc: c.isPublished && c.status === 'PUBLISHED' && c.sections.length ? `/courses/${c.slug}` : null });

const soKy = (ten?: string | null) => Number(/(\d+)/.exec(ten ?? '')?.[1]) || null;
let nho: { luc: number; v: MonThi[] } | null = null;

export async function dsMon(): Promise<MonThi[]> {
  if (nho && Date.now() - nho.luc < 60_000) return nho.v;
  const de = await prisma.exam.findMany({
    where: await deHien(),
    select: {
      kind: true, peType: true, code: true, title: true, _count: { select: { questions: true } },
      courseId: true,
    },
  });
  const khoa = new Map((await prisma.course.findMany({ where: { id: { in: [...new Set(de.map((e) => e.courseId))] } }, select: { id: true, title: true, courseCode: true, academyType: true, semester: { select: { name: true } }, ...CHON_KHOA } })).map((c) => [c.id, c]));
  const peLab = await prisma.codeExercise.groupBy({ by: ['trackId'], where: { kind: 'pe', status: 'PUBLISHED', track: { status: 'PUBLISHED', slug: { endsWith: '-practice' } } }, _count: { _all: true } });
  const track = await prisma.codeTrack.findMany({ where: { id: { in: peLab.map((x) => x.trackId) } }, select: { id: true, slug: true } });
  const labTheoMa = new Map(track.map((t) => [t.slug.replace(/-practice$/, ''), peLab.find((x) => x.trackId === t.id)?._count._all ?? 0]));

  const chu = new Map((await prisma.$queryRaw<Array<{ course_id: number; n: number }>>`
    SELECT e.course_id, count(*)::int AS n FROM exam_questions q JOIN exams e ON e.id = q.exam_id
    WHERE e.is_published AND e.source <> ${NGUON_KHO} AND e.kind = 'FE' AND q.kind = 'MCQ' AND cardinality(q.correct_indexes) > 0 GROUP BY e.course_id`).map((r) => [r.course_id, r.n]));

  const m = new Map<number, MonThi & { ds: Set<string> }>();
  for (const e of de) {
    if (!e._count.questions) continue; // đề chưa có câu thì không đếm (EX-08)
    const c = khoa.get(e.courseId)!;
    const web = c.academyType !== 'FPT' || !c.courseCode;
    const ma = web ? c.slug : c.courseCode!;
    let a = m.get(c.id);
    if (!a) {
      const { ten, nhom, tuKhoa } = thongTinMon(ma, c.title);
      a = { ma, ten, nhom, tuKhoa, ...biaVaHoc(c), ky: web ? null : soKy(c.semester?.name), web, fe: 0, pe: web ? 0 : labTheoMa.get(ma.toLowerCase()) ?? 0, pt: 0, kys: [], coTron: (chu.get(c.id) ?? 0) >= 10, ds: new Set() };
      m.set(c.id, a);
    }
    a[loaiDe(e).toLowerCase() as 'fe' | 'pe' | 'pt'] += 1;
    const k = hocKyDe(e)?.ky; if (k) a.ds.add(k);
  }
  const v = [...m.values()].map(({ ds, ...x }) => ({ ...x, kys: [...ds].sort() })).sort((a, b) => a.ma.localeCompare(b.ma));
  nho = { luc: Date.now(), v };
  return v;
}
export const quenDsMon = () => { nho = null; };

export interface DeCuaMon {
  id: number; nguon: 'EXAM' | 'CODELAB'; loai: LoaiDe; ma: string | null; ky: string | null; nam: number | null; nhan: string; soCau: number | null; phut: number;
  /** CHU = bản chữ · ANH = chỉ có ảnh trang đề · CHU_ANH = bản chữ kèm ảnh gốc. */
  dang: 'CHU' | 'ANH' | 'CHU_ANH';
  kind: 'FE' | 'PE'; peType: string | null; coDapAn: DapAn; /** Đáp án đọc tự động, chưa có người soát. */ thamKhao: boolean; coGiven: boolean; coMayCham: boolean; that: boolean; luu: boolean;
  /** PE làm ở phòng nộp .zip (tự chấm theo tiêu chí) thay vì gõ bài trên trang. */
  peZip: boolean;
  my: { diem: number | null; thang: number; dat: boolean | null; luot: number | null; dangDo: { duong: string; daLam: number; soCau: number; cheDo: string } | null } | null;
}

export async function deCuaMon(ma: string, userId?: number) {
  const mon = await timMon(ma);
  const course = await prisma.course.findUniqueOrThrow({ where: { id: mon.id }, select: { semester: { select: { name: true } }, ...CHON_KHOA } });
  const web = mon.ma === mon.slug;
  const rows = await prisma.exam.findMany({
    where: { courseId: mon.id, ...(await deHien()) },
    select: { id: true, kind: true, peType: true, code: true, title: true, durationMinutes: true, attachmentUrl: true, source: true, sortOrder: true, _count: { select: { questions: true } } },
  });
  const ids = rows.map((r) => r.id);
  const anh = ids.length ? await prisma.$queryRaw<Array<{ exam_id: number; co_anh: number; mcq: number; mcq_dap: number }>>`
    SELECT exam_id, count(*) FILTER (WHERE image_url IS NOT NULL)::int AS co_anh, count(*) FILTER (WHERE kind = 'MCQ')::int AS mcq,
      count(*) FILTER (WHERE kind = 'MCQ' AND cardinality(correct_indexes) > 0)::int AS mcq_dap
    FROM exam_questions WHERE exam_id = ANY(${ids}) GROUP BY exam_id` : [];
  const theoDe = new Map(anh.map((a) => [a.exam_id, a]));

  const lab = web ? [] : await prisma.codeExercise.findMany({
    where: { kind: 'pe', status: 'PUBLISHED', track: { slug: `${mon.ma.toLowerCase()}-practice`, status: 'PUBLISHED' } },
    select: { id: true, title: true, estimatedMinutes: true, gradeKind: true, testsJson: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });
  const moi = userId ? (await lichSuThi(userId, 500)).filter((l) => l.ma === mon.ma) : [];
  const luot = moi.filter((l) => l.cheDo !== 'cuongmini');
  const luu = new Set(userId && ids.length ? (await prisma.examBookmark.findMany({ where: { userId, examId: { in: ids } }, select: { examId: true } })).map((b) => b.examId) : []);
  const rieng = !!MO_PHONG_MON[mon.ma.toUpperCase()]?.rieng;

  const de: DeCuaMon[] = rows.filter((e) => e._count.questions > 0).map((e) => {
    const k = kieuDe(e, mon.ma, e._count.questions);
    const a = theoDe.get(e.id); const ky = hocKyDe(e);
    const chiAnh = !!a && a.mcq === 0 && a.co_anh === e._count.questions;
    const t = chiAnh && k.kind === 'FE' ? trangDeAnh(mon.ma, e.code) : null;
    const cua = luot.filter((l) => l.examId === e.id);
    const xong = cua.find((l) => l.diem != null && l.cheDo === 'thi') ?? cua.find((l) => l.diem != null);
    const nop = xong ?? cua.find((l) => l.lyDo !== 'DANG_LAM' && l.lyDo !== 'HET_GIO');
    // Đang thi dở được ưu tiên; không có thì phòng ôn đang mở.
    const doDang = cua.find((l) => l.lyDo === 'DANG_LAM') ?? moi.find((l) => l.examId === e.id && l.lyDo === 'DANG_LAM');
    return {
      id: e.id, nguon: 'EXAM', loai: loaiDe(e), ma: e.code, ky: ky?.ky ?? null, nam: ky?.nam ?? null, nhan: nhanDe(e), soCau: e._count.questions, phut: e.durationMinutes,
      dang: chiAnh ? 'ANH' : a?.co_anh ? 'CHU_ANH' : 'CHU', kind: k.kind, peType: k.peType,
      coDapAn: k.kind === 'PE' ? 'DU' : chiAnh ? tinhDapAn(t && t.pa.length === e._count.questions ? t.dap.filter(Boolean).length : 0, e._count.questions) : tinhDapAn(a?.mcq_dap ?? 0, a?.mcq ?? 0) === 'KHONG' && a?.mcq ? 'KHONG' : 'DU',
      thamKhao: !!t && t.pa.length === e._count.questions && t.dap.some(Boolean),
      coGiven: !!e.attachmentUrl, coMayCham: false, that: e.source !== 'SAMPLE', luu: luu.has(e.id),
      peZip: k.kind === 'PE' && loaiDe(e) === 'PE' && (k.peType === 'CODE' || rieng || !!ngonMon(mon.ma)),
      my: nop || doDang ? { diem: xong?.diem ?? null, thang: xong?.thang ?? 10, dat: xong?.dat ?? null, luot: nop?.id ?? null, dangDo: doDang ? { duong: doDang.duong, daLam: doDang.daLam, soCau: doDang.soCau, cheDo: doDang.cheDo } : null } : null,
    };
  });
  // Hai đề khác nhau mà nhãn giống hệt (cùng kỳ, cùng đợt): thêm mã đề để phân biệt.
  const dem = new Map<string, number>(); for (const d of de) dem.set(`${d.ky}|${d.nhan}`, (dem.get(`${d.ky}|${d.nhan}`) ?? 0) + 1);
  for (const d of de) if ((dem.get(`${d.ky}|${d.nhan}`) ?? 0) > 1 && d.dang !== 'ANH' && d.ma) d.nhan = d.nhan.split('|||').map((x) => `${x} (${d.ma})`).join('|||');
  const so = (d: DeCuaMon) => (d.nam ? d.nam * 10 + { SP: 1, SU: 2, FA: 3 }[d.ky!.slice(0, 2) as 'SP' | 'SU' | 'FA'] : 0);
  de.sort((a, b) => so(b) - so(a) || Number(a.dang === 'ANH') - Number(b.dang === 'ANH') || a.nhan.split('|||')[1].localeCompare(b.nhan.split('|||')[1], 'vi', { numeric: true }) || a.id - b.id);
  for (const e of lab) {
    de.push({ id: e.id, nguon: 'CODELAB', loai: 'PE', ma: null, ky: null, nam: null, nhan: e.title.includes('|||') ? e.title : `${e.title}|||${e.title}`, soCau: null, phut: e.estimatedMinutes || 85, dang: 'CHU', kind: 'PE', peType: 'CODE', coDapAn: 'DU', thamKhao: false, coGiven: true, coMayCham: coMayChamTrinhDuyet(e.testsJson, e.gradeKind), that: false, luu: false, peZip: true, my: null });
  }
  const { ten, nhom, tuKhoa } = thongTinMon(mon.ma, mon.title);
  return {
    mon: {
      ma: mon.ma, slug: mon.slug, courseId: mon.id, ten, nhom, tuKhoa, ...biaVaHoc(course), web, ky: web ? null : soKy(course.semester?.name),
      fe: de.filter((d) => d.loai === 'FE').length, pe: de.filter((d) => d.loai === 'PE').length, pt: de.filter((d) => d.loai === 'PT').length, diemDat: diemDat(10),
    },
    de,
    dangDo: luot.filter((l) => l.lyDo === 'DANG_LAM').slice(0, 6),
  };
}

/** Phần riêng của người học trên trang chọn môn: điểm cao nhất mỗi môn và lượt đang dở. */
export async function monCuaToi(userId: number) {
  const ls = await lichSuThi(userId, 500);
  const diem: Record<string, number> = {};
  for (const l of ls) if (l.diem != null && l.cheDo !== 'cuongmini' && l.thang) diem[l.ma] = Math.max(diem[l.ma] ?? 0, Math.round((l.diem / l.thang) * 100) / 10);
  const ngayThi = (await getPreferences(userId)).preferences.phongThi?.ngayThi ?? {};
  return { diem, dangDo: ls.filter((l) => l.lyDo === 'DANG_LAM').slice(0, 6), soLuot: ls.length, ngayThi };
}

/** Đặt hoặc bỏ ngày thi của một môn. Lưu trong preferences của người dùng, không cần bảng mới. */
export async function datNgayThi(userId: number, b: { ma?: unknown; ngay?: unknown; loai?: unknown }): Promise<Record<string, NgayThi>> {
  const mon = await timMon(String(b.ma ?? ''));
  if (b.ngay != null && !(typeof b.ngay === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(b.ngay) && !Number.isNaN(Date.parse(b.ngay)))) throw new AppError('Ngày thi không hợp lệ', 400);
  const r = await updatePreferences(userId, { preferences: { phongThi: { ngayThi: { [mon.ma]: b.ngay == null ? null : { ngay: b.ngay, loai: b.loai } } } } });
  return r.preferences.phongThi?.ngayThi ?? {};
}
