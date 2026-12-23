/**
 * Bảng `lesson_previews`: đồng bộ (rút + nạp phần soạn) và đọc ra cho sơ đồ khoá, trang xem trước, giáo trình.
 *
 * ⛔ Bảng và mọi hàm ở đây KHÔNG mang thân bài đầy đủ hay link video. Phần chỉ người có quyền xem bài mới nhận
 * (mô phỏng, các khối lệnh) do `docGiaoTrinh` cắt theo `quyenXemBai` — cùng luật học thử với trang học.
 */
import { BAI_TINH_TIEN_DO } from '../baiKhongTinh.js';
import { createHash } from 'node:crypto';
import { Prisma, type LessonPreview } from '@prisma/client';
import { prisma } from '../../../config/database.js';
import { AppError } from '../../../middleware/errorHandler.js';
import { taoGopLuot } from '../../../utils/hangDoi.js';
import { logger } from '../../../utils/logger.js';
import { taoLruByte } from '../../../utils/lruByte.js';
import { pickLang } from '../../../utils/songNgu.js';
import { laRiengAdmin, quyenXemBai } from '../quyenNoiDung.js';
import { COT_QUYEN, hieuLucKhoa } from '../cheDoQuyen.js';
import { loai, toHtml, toMau, LOP, type Mau } from '../toMau/toMauLenh.js';
import { LA_SHELL, tenShiki, toMauKhoi } from '../toMau/toMauKhoi.js';
import { chonCauHoi, type CauQuiz } from './cauHoi.js';
import { banCua, soChuKhach } from './chiMuc.js';
import { NHAY_THAT } from './dom.js';
import { COT_RUT, COT_SOAN, type BaiSoan, type CauHoiBai, type HinhBai, type Khoi, type ManhNghia, type Phan, type TepSoan } from './kieu.js';
import { laTiengViet, noiBai, PHIEN_BAN_RUT, rutXemTruoc, soCuaBai, type BaiNoi, type KetQuaRut, type LenhRut, type MoXeRut, type NgonNgu } from './rut.js';

const J = (v: unknown) => (v == null ? Prisma.DbNull : (v as Prisma.InputJsonValue));
export const bamSoanCua = (v: unknown) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
/** Quiz không phải bài đọc. */
const KHONG_RUT = new Set(['QUIZ', 'EXAM', 'TEST']);

interface HangBai { id: number; slug: string | null; title: string; chuong: string; viTri: bigint; thuTu: bigint; bam: string; loai: string; coEn: boolean }

export interface KetQuaDongBo { khoa: string; bai: number; rut: number; boQua: number; noi: number }

/** Rút lại các bài đổi nội dung của một khoá rồi nối bài liên quan. Chạy lại vô hại. */
export async function dongBoKhoa(courseId: number, slug: string, ep = false): Promise<KetQuaDongBo> {
  // Băm ngay trong CSDL: không kéo thân bài của những bài không đổi về (cả kho gần 300 MB).
  const bai = await prisma.$queryRaw<HangBai[]>`
    SELECT l.id, l.slug, l.title, cs.title AS "chuong", l.lesson_type AS "loai",
           row_number() OVER (PARTITION BY cs.id ORDER BY l.sort_order, l.id) AS "viTri",
           row_number() OVER (ORDER BY cs.sort_order, cs.id, l.sort_order, l.id) AS "thuTu",
           md5(COALESCE(l.content, '')) AS "bam", COALESCE(l.content LIKE '%class="ml-en%', false) AS "coEn"
    FROM lessons l JOIN course_sections cs ON cs.id = l.section_id
    WHERE cs.course_id = ${courseId}
    ORDER BY cs.sort_order, cs.id, l.sort_order, l.id`;
  const dung = bai.filter((b) => !KHONG_RUT.has(b.loai.toUpperCase()));
  const kq: KetQuaDongBo = { khoa: slug, bai: dung.length, rut: 0, boQua: 0, noi: 0 };
  if (!dung.length) return kq;
  const cu = await prisma.lessonPreview.findMany({
    where: { lessonId: { in: dung.map((b) => b.id) } },
    select: { lessonId: true, ngonNgu: true, bamNoiDung: true, soanTay: true, nguonDuLieu: true, nhac: true, nenHocTruoc: true, dungLaiO: true },
  });
  const theo = new Map(cu.map((c) => [`${c.lessonId}:${c.ngonNgu}`, c]));
  const so = new Map(dung.map((b) => [b.id, soCuaBai(pickLang(b.title, 'vi'), pickLang(b.chuong, 'vi'), Number(b.viTri))]));
  const nhacMoi = new Map<string, unknown>();

  for (const b of dung) {
    const bam = `${b.bam}:${PHIEN_BAN_RUT}`;
    const ngon: NgonNgu[] = b.coEn ? ['vi', 'en'] : ['vi'];
    const can = ngon.filter((n) => ep || theo.get(`${b.id}:${n}`)?.bamNoiDung !== bam);
    if (!can.length) { kq.boQua += 1; continue; }
    const noiDung = (await prisma.lesson.findUnique({ where: { id: b.id }, select: { content: true } }))?.content ?? '';
    for (const n of can) {
      const truoc = theo.get(`${b.id}:${n}`);
      let r: KetQuaRut;
      try { r = rutXemTruoc(noiDung, { so: so.get(b.id) ?? null, ngonNgu: n }); } catch (e) {
        logger.warn('[xemTruoc] không rút được', { bai: b.slug, loi: (e as Error).message }); continue;
      }
      const giu = new Set(truoc?.soanTay ?? []);
      const du: Record<string, unknown> = {
        cauHoi: r.cauHoi, lienTuong: J(r.lienTuong), namDuoc: r.namDuoc, khaiNiem: r.khaiNiem, thucHanh: J(r.thucHanh), nguon: r.nguon,
        chuyenThat: r.chuyenThat, lenh: J(r.lenh.length ? r.lenh : null), moXe: J(r.moXe.length ? r.moXe : null),
      };
      for (const c of COT_RUT) if (giu.has(c)) delete du[c];
      // Dòng người soạn khoá trọn (nhãn 'soan', không kê cột nào) ⇒ chỉ cập nhật phần nối bài.
      const rieng = truoc?.nguonDuLieu === 'soan' && !truoc.soanTay.length ? {} : du;
      const chung = { nhac: { so: r.nhac, slug: r.nhacSlug }, dangSoan: r.dangSoan, bamNoiDung: bam };
      nhacMoi.set(`${b.id}:${n}`, chung.nhac);
      await prisma.lessonPreview.upsert({
        where: { lessonId_ngonNgu: { lessonId: b.id, ngonNgu: n } },
        create: { lessonId: b.id, ngonNgu: n, ...(du as object), ...chung },
        update: { ...(rieng as object), ...chung },
      });
    }
    kq.rut += 1;
  }

  // Nối bài theo bản tiếng Việt (bản có ở mọi bài) rồi ghi cho cả hai ngôn ngữ; chỉ ghi khi thật sự đổi.
  const nhacCua = (id: number) => (nhacMoi.get(`${id}:vi`) ?? theo.get(`${id}:vi`)?.nhac ?? {}) as { so?: string[]; slug?: string[] };
  const noi = noiBai(dung.map((b): BaiNoi => ({ id: b.id, slug: b.slug, so: so.get(b.id) ?? null, thuTu: Number(b.thuTu), nhac: nhacCua(b.id).so ?? [], nhacSlug: nhacCua(b.id).slug ?? [] })));
  const bang = (a: number[] | undefined, b: number[]) => (a ?? []).join() === b.join();
  for (const b of dung) {
    const x = noi.get(b.id)!;
    const c = theo.get(`${b.id}:vi`);
    const daGhi = nhacMoi.has(`${b.id}:vi`) && !c; // dòng vừa tạo: mặc định rỗng
    if (c ? bang(c.nenHocTruoc, x.nenHocTruoc) && bang(c.dungLaiO, x.dungLaiO) : daGhi && !x.nenHocTruoc.length && !x.dungLaiO.length) continue;
    await prisma.lessonPreview.updateMany({ where: { lessonId: b.id }, data: x });
    kq.noi += 1;
  }
  await chonCauHoiKhoa(courseId, dung.map((b) => ({ id: b.id, chuong: b.chuong, title: b.title, so: so.get(b.id) ?? null })));
  return kq;
}

/** Chia câu quiz của từng chương về đúng bài; chỉ ghi bài đổi, không đụng bài đã có người soạn ba câu. */
async function chonCauHoiKhoa(courseId: number, bai: { id: number; chuong: string; title: string; so: string | null }[]): Promise<void> {
  const quiz = await prisma.lesson.findMany({
    where: { section: { courseId }, isPublished: true, details: { quizData: { not: Prisma.DbNull } } },
    select: { section: { select: { title: true } }, details: { select: { quizData: true } } },
  });
  const theoChuong = new Map<string, CauQuiz[]>();
  for (const q of quiz) {
    const ds = (q.details?.quizData as { questions?: CauQuiz[] } | null)?.questions;
    if (Array.isArray(ds)) theoChuong.set(q.section.title, [...(theoChuong.get(q.section.title) ?? []), ...ds]);
  }
  const hang = await prisma.lessonPreview.findMany({
    where: { lessonId: { in: bai.map((b) => b.id) } },
    select: { lessonId: true, ngonNgu: true, dangSoan: true, cauHoi: true, namDuoc: true, khaiNiem: true, cauHoi3: true, soanTay: true, nguonDuLieu: true },
  });
  const thongTin = new Map(bai.map((b) => [b.id, b]));
  for (const chuong of new Set(bai.map((b) => b.chuong))) for (const n of ['vi', 'en'] as const) {
    const ds = hang.filter((h) => h.ngonNgu === n && !h.dangSoan && thongTin.get(h.lessonId)!.chuong === chuong);
    if (!ds.length) continue;
    const chon = chonCauHoi(theoChuong.get(chuong) ?? [], ds.map((h) => ({
      id: h.lessonId, so: thongTin.get(h.lessonId)!.so,
      chu: [pickLang(thongTin.get(h.lessonId)!.title, n), h.cauHoi, ...(h.namDuoc as string[]), ...(h.khaiNiem as { ten: string; nghia: string }[]).map((k) => `${k.ten} ${k.nghia}`)].join(' '),
    })), n);
    for (const h of ds) {
      if (h.soanTay.includes('cauHoi3') || (h.nguonDuLieu === 'soan' && !h.soanTay.length)) continue;
      const moi = chon.get(h.lessonId) ?? null;
      // JSONB trả khoá theo thứ tự riêng ⇒ so theo từng trường.
      const nen = (v: unknown) => JSON.stringify(((v as CauHoiBai[] | null) ?? []).map((c) => [c.hoi, c.dapAn, c.dung, c.vi]));
      if (nen(moi) !== nen(h.cauHoi3)) await prisma.lessonPreview.update({ where: { lessonId_ngonNgu: { lessonId: h.lessonId, ngonNgu: n } }, data: { cauHoi3: J(moi) } });
    }
  }
}

/** Lưu mười bài liền nhau là một lượt rút, không phải mười lượt chạy chồng lên nhau trên cùng một khoá. */
const gopKhoa = taoGopLuot(async (courseId: number) => {
  try {
    const c = await prisma.course.findUnique({ where: { id: courseId }, select: { slug: true } });
    if (c) await dongBoKhoa(courseId, c.slug);
  } catch (e) { logger.warn('[xemTruoc] đồng bộ sau khi lưu bài hỏng', { courseId, loi: (e as Error).message }); }
}, 3000, 20_000);
/** Sau khi admin lưu một bài: hẹn rút lại khoá chứa nó (chỉ bài đổi mới tốn công). Lỗi không được làm hỏng việc lưu. */
export async function dongBoTheoBai(sectionId: number): Promise<void> {
  try {
    const s = await prisma.courseSection.findUnique({ where: { id: sectionId }, select: { courseId: true } });
    if (s) gopKhoa(s.courseId);
  } catch (e) { logger.warn('[xemTruoc] không hẹn được lượt đồng bộ', { sectionId, loi: (e as Error).message }); }
}

/** Nạp phần soạn tay của một khoá. Cột nào có trong tệp thì ghi nhãn `soan`, bộ rút không đụng nữa. */
export async function napTepSoan(tep: TepSoan): Promise<{ nap: number; boQua: number; lac: string[] }> {
  const bai = await prisma.lesson.findMany({ where: { slug: { in: Object.keys(tep.bai) }, section: { course: { slug: tep.khoa } } }, select: { id: true, slug: true } });
  const id = new Map(bai.map((b) => [b.slug!, b.id]));
  const kq = { nap: 0, boQua: 0, lac: Object.keys(tep.bai).filter((s) => !id.has(s)) };
  for (const [slug, b] of Object.entries(tep.bai)) {
    const lessonId = id.get(slug);
    if (!lessonId) continue;
    for (const n of ['vi', 'en'] as const) {
      const d = b[n];
      if (!d) continue;
      const bam = bamSoanCua([b.trangThai, d]);
      const cu = await prisma.lessonPreview.findUnique({ where: { lessonId_ngonNgu: { lessonId, ngonNgu: n } }, select: { bamSoan: true, soanTay: true } });
      if (cu?.bamSoan === bam) { kq.boQua += 1; continue; }
      const cot = COT_SOAN.filter((c) => d[c] !== undefined);
      const du = Object.fromEntries(cot.map((c) => [c, c === 'cauHoi' ? d[c] : J(d[c])]));
      // Bản nháp không được chiếm chỗ của phần rút đang hiện ⇒ chỉ ghi những cột bộ rút không có.
      const rut = new Set<string>(COT_RUT);
      if (b.trangThai !== 'da-soat') for (const c of cot) if (rut.has(c)) delete du[c];
      const soanTay = [...new Set([...(cu?.soanTay ?? []).filter((c) => c === 'moTa'), ...Object.keys(du)])];
      const chung = { ...(du as object), trangThai: b.trangThai, bamSoan: bam, nguonDuLieu: 'soan', soanTay };
      await prisma.lessonPreview.upsert({ where: { lessonId_ngonNgu: { lessonId, ngonNgu: n } }, create: { lessonId, ngonNgu: n, ...chung }, update: chung });
      kq.nap += 1;
    }
  }
  return kq;
}

/** Kê khai hình của một khoá (`content/lesson-images/<khoá>.json`) — hình đã được soát từng tấm trước khi vào tệp. */
export interface TepHinh { khoa?: string; bai: Record<string, Omit<HinhBai, 'alt' | 'chuThich'> & { alt: string | { vi?: string; en?: string }; chuThich?: string | { vi?: string; en?: string } }> }
/** Nạp hình vào cột `hinh` của cả hai ngôn ngữ. Hình không phụ thuộc `trangThai` của phần chữ. Bài không còn trong kê khai ⇒ gỡ hình. */
export async function napTepHinh(khoa: string, tep: TepHinh['bai']): Promise<{ nap: number; go: number; boQua: number; lac: string[] }> {
  const bai = await prisma.lesson.findMany({ where: { section: { course: { slug: khoa } }, slug: { not: null } }, select: { id: true, slug: true, xemTruoc: { select: { ngonNgu: true, hinh: true, soanTay: true } } } });
  const theo = new Map(bai.map((b) => [b.slug!, b]));
  const kq = { nap: 0, go: 0, boQua: 0, lac: Object.keys(tep).filter((s) => !theo.has(s)) };
  const chon = (v: string | { vi?: string; en?: string } | undefined, n: NgonNgu) => (typeof v === 'string' ? v : v?.[n] || v?.vi || '');
  for (const b of bai) {
    const h = tep[b.slug!];
    const ngon: NgonNgu[] = b.xemTruoc.some((x) => x.ngonNgu === 'en') ? ['vi', 'en'] : ['vi'];
    for (const n of ngon) {
      const cu = b.xemTruoc.find((x) => x.ngonNgu === n)?.hinh as unknown as HinhBai | null | undefined;
      if (!h) {
        if (cu) { await prisma.lessonPreview.update({ where: { lessonId_ngonNgu: { lessonId: b.id, ngonNgu: n } }, data: { hinh: Prisma.DbNull } }); kq.go += 1; }
        continue;
      }
      const alt = chon(h.alt, n);
      // Thiếu cỡ thì trang bị nhảy khi ảnh về; thiếu alt thì máy đọc màn hình không biết gì ⇒ không nhận.
      if (!h.url || !(h.rong > 0) || !(h.cao > 0) || !alt) { if (n === 'vi') kq.lac.push(`${b.slug} (thiếu url/rộng/cao/alt)`); continue; }
      const moi: HinhBai = { url: h.url, ...(h.url800 ? { url800: h.url800 } : {}), rong: h.rong, cao: h.cao, alt, chuThich: chon(h.chuThich, n), ...(h.loiNhac ? { loiNhac: h.loiNhac } : {}), ...(h.bamMoTa ? { bamMoTa: h.bamMoTa } : {}) };
      if (cu && (Object.keys(moi) as (keyof HinhBai)[]).every((k) => cu[k] === moi[k])) { kq.boQua += 1; continue; }
      await prisma.lessonPreview.upsert({ where: { lessonId_ngonNgu: { lessonId: b.id, ngonNgu: n } }, create: { lessonId: b.id, ngonNgu: n, hinh: J(moi) }, update: { hinh: J(moi) } });
      kq.nap += 1;
    }
  }
  return kq;
}

export interface MoTaCu { hoc: string; canBiet: string; lamDuoc: string; ketHop: string; canBietBai?: string[]; ketHopBai?: string[]; ketHopKhoa?: string[]; chuong?: { hoc: string; lamDuoc: string } }
/** Nhập 4 ý mỗi bài của `content/roadmap-khoa/<khoá>.json` (postgresql, nodejs…) vào cột `mo_ta`, nhãn `soan`. */
export async function napRoadmapCu(khoa: string, meta: { bai: Record<string, MoTaCu>; chuong?: Record<string, { hoc: string; lamDuoc: string }> }): Promise<{ nap: number; boQua: number }> {
  const bai = await prisma.lesson.findMany({ where: { section: { course: { slug: khoa } }, slug: { not: null } }, select: { id: true, slug: true, xemTruoc: { where: { ngonNgu: 'vi' }, select: { moTa: true, soanTay: true } } } });
  const kq = { nap: 0, boQua: 0 };
  for (const b of bai) {
    const m = meta.bai[b.slug!];
    const c = meta.chuong?.[b.slug!];
    if (!m && !c) continue;
    const moTa = { ...(m ?? { hoc: '', canBiet: '', lamDuoc: '', ketHop: '' }), ...(c ? { chuong: c } : {}) };
    const cu = b.xemTruoc[0];
    // JSONB không giữ thứ tự khoá ⇒ so bằng chuỗi đã xếp khoá.
    const xep = (o: unknown) => JSON.stringify(o, Object.keys({ ...(o as object), hoc: 1, lamDuoc: 1 }).sort());
    if (cu?.moTa && xep(cu.moTa) === xep(moTa)) { kq.boQua += 1; continue; }
    const chung = { moTa: moTa as unknown as Prisma.InputJsonValue, nguonDuLieu: 'soan', soanTay: [...new Set([...(cu?.soanTay ?? []), 'moTa'])] };
    await prisma.lessonPreview.upsert({ where: { lessonId_ngonNgu: { lessonId: b.id, ngonNgu: 'vi' } }, create: { lessonId: b.id, ngonNgu: 'vi', ...chung }, update: chung });
    kq.nap += 1;
  }
  return kq;
}

// ─── Đọc ra ───────────────────────────────────────────────────────────────
const boNhay = (s: string | null | undefined) => (s ?? '').replace(/`/g, '').replaceAll(NHAY_THAT, '`');

/** `GET /courses/:slug/roadmap`: 4 ý mỗi bài (khuôn cũ, app iOS/desktop vẫn đọc được) + phần rút. null = khoá chưa có gì. */
export async function docRoadmapTuBang(slug: string, ngon: NgonNgu = 'vi') {
  const khoa = await prisma.course.findUnique({ where: { slug }, select: { id: true, title: true, status: true, isPublished: true } });
  // Khoá riêng admin, khoá nháp: như không có — tuyến này không hỏi ai đang gọi.
  if (!khoa || !khoa.isPublished || laRiengAdmin(khoa)) return null;
  const hang = await prisma.lessonPreview.findMany({
    where: { ngonNgu: { in: ngon === 'en' ? ['en', 'vi'] : ['vi'] }, lesson: { isPublished: true, section: { courseId: khoa.id } } },
    select: {
      ngonNgu: true, cauHoi: true, namDuoc: true, khaiNiem: true, thucHanh: true, nguon: true, nenHocTruoc: true, dungLaiO: true, dangSoan: true, moTa: true,
      trangThai: true, soanTay: true, lesson: { select: { id: true, slug: true } },
    },
  });
  if (!hang.length) return null;
  const slugCua = new Map(hang.map((h) => [h.lesson.id, h.lesson.slug]));
  const thanhSlug = (ds: number[]) => ds.map((i) => slugCua.get(i)).filter((x): x is string => !!x);
  const chuong: Record<string, { hoc: string; lamDuoc: string }> = {};
  const bai: Record<string, unknown> = {};
  const khoaKhac = new Set<string>();
  // Dòng 'en' đè dòng 'vi' của cùng bài; bài không có bản tiếng Anh thì giữ bản tiếng Việt kèm nhãn ngôn ngữ.
  for (const h of hang.sort((a, b) => Number(a.ngonNgu === ngon) - Number(b.ngonNgu === ngon))) {
    if (!h.lesson.slug) continue;
    const m = h.moTa as unknown as MoTaCu | null;
    if (m?.chuong) chuong[h.lesson.slug] = m.chuong;
    const nam = h.namDuoc as string[];
    m?.ketHopKhoa?.forEach((k) => khoaKhac.add(k));
    bai[h.lesson.slug] = {
      hoc: m?.hoc || boNhay(h.cauHoi), canBiet: m?.canBiet ?? '', lamDuoc: m?.lamDuoc || (nam.length ? boNhay(nam.join(' ')) : ''), ketHop: m?.ketHop ?? '',
      canBietBai: m?.canBietBai?.length ? m.canBietBai : thanhSlug(h.nenHocTruoc),
      ketHopBai: m?.ketHopBai?.length ? m.ketHopBai : thanhSlug(h.dungLaiO),
      ...(m?.ketHopKhoa ? { ketHopKhoa: m.ketHopKhoa } : {}),
      ngonNgu: h.ngonNgu, dangSoan: h.dangSoan,
      namDuoc: nam.map(boNhay),
      khaiNiem: (h.khaiNiem as { ten: string; nghia: string }[]).map((k) => ({ ten: k.ten, nghia: boNhay(k.nghia) })),
      thucHanh: h.thucHanh ? { phut: (h.thucHanh as { phut: number | null }).phut } : null,
      nguon: h.nguon, nenHocTruoc: h.nenHocTruoc, dungLaiO: h.dungLaiO,
    };
  }
  const khoaTen = khoaKhac.size
    ? Object.fromEntries((await prisma.course.findMany({ where: { slug: { in: [...khoaKhac] }, isPublished: true }, select: { slug: true, title: true } })).map((c) => [c.slug, pickLang(c.title, ngon)]))
    : {};
  return { khoa: slug, ten: pickLang(khoa.title, ngon), phienBan: 2, chuong, bai, khoaTen };
}

const an = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Chữ có `mã` giữa hai dấu nháy ngược ⇒ HTML an toàn, mã đã tô màu. */
export function chuHtml(s: string | null | undefined): string {
  return (s ?? '').split('`').map((x, i, ds) => (i % 2 && i < ds.length - 1 ? `<code>${toHtml(x)}</code>` : an(i % 2 ? `\`${x}` : x))).join('').replaceAll(NHAY_THAT, '`');
}
const manhHtml = (ds: readonly ManhNghia[]) => ds.map((m) => (m.v ? `<span class="${LOP[m.v as Exclude<Mau, ''>]}">${an(m.t)}</span>` : an(m.t))).join('');
/** Dòng log hay lệnh viết thành chuỗi ⇒ tự tô. */
const dongHtml = (s: string | readonly ManhNghia[]) => (typeof s === 'string' ? s.split('\n').map((d) => toHtml(d)).join('\n') : manhHtml(s));
/** Lệnh hiện trong ô lệnh: tô như shell; mã của ngôn ngữ khác thì Shiki. */
async function lenhHtml(s: string | readonly ManhNghia[], ma?: string): Promise<string> {
  if (typeof s !== 'string') return manhHtml(s);
  if (ma && tenShiki(ma)) { const k = await toMauKhoi(s, ma); if (k) return manhHtml(k); }
  return manhHtml(toMau(s, 'lenh'));
}
const truongHtml = (ds: readonly ManhNghia[]) => ds.map((m) => ({ ten: m.v ? manhHtml([m]) : dongHtml(m.t), nghia: chuHtml(m.nghia) }));

async function khoiRa(k: Khoi & { ma?: string }) {
  switch (k.kieu) {
    case 'lenh': return {
      kieu: k.kieu, nhan: k.nhan, sac: k.sac, chep: k.lenh, tinh: !!k.tinh, hien: await lenhHtml(k.hien ?? k.lenh, k.ma), nhac: !k.hien && !k.ma,
      ketQua: k.ketQua.map((l) => l.map((d) => (k.sacKetQua ? manhHtml([{ v: k.sacKetQua, t: d }]) : loai(d) === 'log' ? toHtml(d, 'log') : dongHtml(d)))), giaiThich: k.giaiThich ? chuHtml(k.giaiThich) : undefined,
    };
    case 'mo-xe': return { kieu: k.kieu, muc: await Promise.all(k.muc.map(async (m) => ({ ten: m.ten, danhSo: !!m.danhSo, mau: typeof m.mau === 'string' && m.ma && !LA_SHELL.has(m.ma) && tenShiki(m.ma) ? await lenhHtml(m.mau, m.ma) : dongHtml(m.mau), truong: truongHtml(m.truong), chuGiai: m.chuGiai ? manhHtmlCach(m.chuGiai) : undefined }))) };
    case 'truong': return { kieu: k.kieu, muc: truongHtml(k.muc) };
    case 'dem': return { kieu: k.kieu, tieuDe: k.tieuDe, moTa: k.moTa ? chuHtml(k.moTa) : undefined, nhom: k.nhom };
    case 'buoc': return {
      kieu: k.kieu, nut: k.nut, dem: k.dem, trong: k.trong, ketLuan: k.ketLuan ? chuHtml(k.ketLuan) : undefined,
      buoc: k.buoc.map((b) => ({ tu: b.tu, den: b.den, nhan: b.nhan, ketQua: b.ketQua, nhanManh: !!b.nhanManh, dong: dongHtml(b.dong) })),
    };
    case 'chu': return { kieu: k.kieu, tieuDe: k.tieuDe, chu: chuHtml(k.chu) };
  }
}
/** Mổ xẻ do bộ rút lấy ⇒ cùng khuôn với phần soạn tay. */
const moXeRutThanhPhan = (ds: MoXeRut[], ngon: NgonNgu): Phan => {
  // Hai mẫu cùng tiêu đề thì đánh số để hai nút không trùng tên.
  const ten = (m: MoXeRut, i: number) => { const t = m.ten || (ngon === 'en' ? 'Sample' : 'Mẫu'); return ds.filter((x) => x.ten === m.ten).length > 1 ? `${t} ${ds.slice(0, i + 1).filter((x) => x.ten === m.ten).length}` : t; };
  return {
    tieuDe: ngon === 'en' ? 'Read it piece by piece' : 'Đọc từng phần',
    khoi: [{ kieu: 'mo-xe', muc: ds.map((m, i) => ({ ten: ten(m, i), mau: m.mau, ma: m.ma || undefined, truong: m.truong.map((t) => ({ v: '' as const, ...t })) })) }],
  };
};
const manhHtmlCach = (ds: { v: Mau; t: string }[]) => ds.map((m) => manhHtml([m])).join(', ');
async function phanRa(p: Phan | null | undefined) {
  if (!p?.khoi?.length) return undefined;
  return { tieuDe: p.tieuDe, nhan: p.nhan, gioiThieu: p.gioiThieu ? chuHtml(p.gioiThieu) : undefined, khoi: await Promise.all(p.khoi.map(khoiRa)) };
}
/** Lệnh do bộ rút lấy ⇒ cùng khuôn với phần soạn tay. */
const lenhRutThanhPhan = (ds: LenhRut[], ngon: NgonNgu): Phan => ({
  tieuDe: ngon === 'en' ? 'Commands to run' : 'Lệnh chạy được',
  khoi: ds.flatMap((l, i): Khoi[] => [
    ...(l.ten && l.ten !== ds[i - 1]?.ten ? [{ kieu: 'chu', tieuDe: l.ten, chu: '' } as Khoi] : []),
    { kieu: 'lenh', lenh: l.lenh, ketQua: [l.ketQua], tinh: true, giaiThich: l.giaiThich || undefined },
  ]),
});

const cauLamDuoc = (m: unknown) => { const s = (m as MoTaCu | null | undefined)?.lamDuoc?.trim(); return s ? [s] : []; };
/** Những cột của một dòng `lesson_previews` cần để dựng trang (kiểu Json để kiểm thử dựng tay được). */
export type HangXemTruoc = Pick<LessonPreview, 'ngonNgu' | 'dangSoan' | 'trangThai' | 'cauHoi' | 'lienTuong' | 'namDuoc' | 'khaiNiem' | 'thucHanh' | 'nguon' | 'chuyenThat' | 'lenh' | 'hinh' | 'noiLienTuong' | 'moXe' | 'moPhong' | 'cauHoi3'> & { moTa?: LessonPreview['moTa'] };
/** Dòng dữ liệu ⇒ phần nội dung trả cho web: chỉ phần đã soát, chữ đã thoát và tô màu, phần chưa có quyền thì cắt. */
export async function dungNoiDung(h: HangXemTruoc, xem: boolean) {
  const soat = h.trangThai === 'da-soat';
  const cot = <T>(c: keyof BaiSoan, v: unknown): T | null => (v == null || (!soat && !COT_RUT.includes(c as never)) ? null : (v as T));
  const lenh = h.lenh as unknown as Phan | LenhRut[] | null;
  const phanLenh = Array.isArray(lenh) ? (lenh.length ? lenhRutThanhPhan(lenh, h.ngonNgu as NgonNgu) : null) : lenh;
  const moPhong = cot<Phan>('moPhong', h.moPhong);
  const hinh = h.hinh as unknown as HinhBai | null;
  const noi = cot<BaiSoan['noiLienTuong']>('noiLienTuong', h.noiLienTuong);
  const lt = h.lienTuong as { ten: string; chu: string } | null;
  const th = h.thucHanh as { ten?: string; phut: number | null; de: string[]; dat: string | null } | null;
  const khoaPhan = xem ? [] : [...(moPhong ? ['moPhong'] : []), ...(phanLenh ? ['lenh'] : [])];
  return {
    ngonNgu: h.ngonNgu, dangSoan: h.dangSoan, khoaPhan,
    moDau: chuHtml(h.cauHoi),
    lienTuong: lt ? { ten: lt.ten, chu: chuHtml(lt.chu) } : null,
    hinh: hinh ? { url: hinh.url, url800: hinh.url800, rong: hinh.rong, cao: hinh.cao, alt: hinh.alt, chuThich: chuHtml(hinh.chuThich) } : null,
    noiLienTuong: noi?.cau?.length ? { cau: noi.cau.map((x) => ({ cau: x.cau, mau: dongHtml(x.mau) })), chuGiai: noi.chuGiai ? manhHtmlCach(noi.chuGiai) : undefined } : null,
    moXe: await phanRa(Array.isArray(h.moXe) ? (h.moXe.length ? moXeRutThanhPhan(h.moXe as unknown as MoXeRut[], h.ngonNgu as NgonNgu) : null) : cot<Phan>('moXe', h.moXe)),
    moPhong: xem ? await phanRa(moPhong) : undefined,
    lenh: xem ? await phanRa(phanLenh) : undefined,
    chuyenThat: (h.chuyenThat as { loai: string; ten: string; chu: string }[]).map((c) => ({ loai: c.loai, ten: chuHtml(c.ten), chu: chuHtml(c.chu) })),
    // Bài cũ không có mục Tóm tắt (PostgreSQL): lấy ý "học xong làm được gì" đã biên soạn cho sơ đồ khoá.
    namDuoc: ((h.namDuoc as string[]).length ? (h.namDuoc as string[]) : cauLamDuoc(h.moTa)).map(chuHtml),
    khaiNiem: (h.khaiNiem as { ten: string; nghia: string; v?: Mau }[]).map((k) => ({ ten: k.v ? manhHtml([{ v: k.v, t: k.ten }]) : dongHtml(k.ten), nghia: chuHtml(k.nghia) })),
    cauHoi3: (cot<NonNullable<BaiSoan['cauHoi3']>>('cauHoi3', h.cauHoi3) ?? []).map((c) => ({ hoi: chuHtml(c.hoi), dapAn: c.dapAn.map(chuHtml), dung: c.dung, vi: chuHtml(c.vi) })),
    thucHanh: th ? { ten: th.ten, phut: th.phut, de: th.de.map(chuHtml), dat: th.dat ? chuHtml(th.dat) : null } : null,
    nguon: h.nguon,
  };
}

type NoiDungRa = Awaited<ReturnType<typeof dungNoiDung>>;
/**
 * Dựng phần nội dung phải tô màu (Shiki) nên nhớ lại: trang này công khai, ai cũng mở được. Khoá có `capNhat` của dòng dữ liệu ⇒
 * bài đổi thì tự thành khoá mới, kể cả khi script ở tiến trình khác ghi. Quyền xem vẫn hỏi lại ở mỗi lượt, `xem` chỉ chọn bản nào.
 */
const demNoiDung = taoLruByte<NoiDungRa>({ tranByte: 16 * 1024 * 1024, tranMuc: 500, coCua: (v) => JSON.stringify(v).length * 2 });
export const _demNoiDung = demNoiDung;

/**
 * Trang giáo trình / xem trước của một bài. Người chưa có quyền xem bài nhận phần giới thiệu (câu mở, học được gì, khái niệm,
 * nguồn, ba câu hỏi, một mẫu mổ xẻ) và `khoaPhan` kê phần nào đang khoá.
 */
export async function docGiaoTrinh(khoaSlug: string, bai: string, userId: number | null | undefined, ngon: NgonNgu) {
  const loc = /^\d+$/.test(bai) ? { id: Number(bai) } : { slug: bai };
  const l = await prisma.lesson.findFirst({
    where: { ...loc, section: { course: { slug: khoaSlug } } },
    select: {
      id: true, slug: true, title: true, description: true, isPublished: true, videoDurationSeconds: true, sortOrder: true, lessonType: true, xemTruoc: true,
      section: { select: { id: true, title: true, sortOrder: true, course: { select: { ...COT_QUYEN, slug: true, title: true, status: true, isPublished: true } } } },
    },
  });
  const khoa = l?.section.course;
  if (!l || !khoa) throw new AppError('Lesson not found', 404);
  // Khoá riêng, khoá nháp, khoá sắp ra mắt (409), bài nháp: cùng câu trả lời với "không tồn tại". Lỗi quyền khác ⇒ vẫn xem được phần giới thiệu.
  let xem = false;
  try {
    const q = await quyenXemBai(userId, { id: l.id, courseId: khoa.id, isPublished: l.isPublished });
    xem = q.xem;
    if (!l.isPublished && !q.laAdmin) throw new AppError('Lesson not found', 404);
  } catch (e) {
    if ([404, 409].includes((e as AppError).statusCode) || !l.isPublished || !khoa.isPublished || laRiengAdmin(khoa)) throw new AppError('Lesson not found', 404);
  }
  const h = l.xemTruoc.find((x) => x.ngonNgu === ngon) ?? l.xemTruoc.find((x) => x.ngonNgu === 'vi');
  const vi = l.xemTruoc.find((x) => x.ngonNgu === 'vi');
  const viTri = await prisma.lesson.count({ where: { sectionId: l.section.id, ...BAI_TINH_TIEN_DO, OR: [{ sortOrder: { lt: l.sortOrder } }, { sortOrder: l.sortOrder, id: { lte: l.id } }] } });
  const so = soCuaBai(pickLang(l.title, 'vi'), pickLang(l.section.title, 'vi'), viTri);
  const tenDu = pickLang(l.title, ngon).replace(/^\s*\d{1,2}\.\d{1,2}\s*[—–:.-]\s*/, '');
  const [ten, ...phu] = tenDu.split(/:\s+/);
  const lienQuan = new Map((await prisma.lesson.findMany({
    where: { id: { in: [...(vi?.nenHocTruoc ?? []), ...(vi?.dungLaiO ?? [])] }, isPublished: true }, select: { id: true, slug: true, title: true },
  })).map((x) => [x.id, { id: x.id, slug: x.slug, ten: pickLang(x.title, ngon) }]));
  const ke = await prisma.lesson.findFirst({
    where: { isPublished: true, sectionId: l.section.id, OR: [{ sortOrder: { gt: l.sortOrder } }, { sortOrder: l.sortOrder, id: { gt: l.id } }] }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }], select: { slug: true, title: true },
  });
  // Bài liền trước / liền sau trong CẢ khoá (qua ranh giới chương), chỉ tính bài đọc được ở trang này.
  const thuTu = await prisma.lesson.findMany({
    where: { isPublished: true, slug: { not: null }, xemTruoc: { some: {} }, section: { courseId: khoa.id }, ...BAI_TINH_TIEN_DO },
    orderBy: [{ section: { sortOrder: 'asc' } }, { sectionId: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }], select: { id: true, slug: true, title: true },
  });
  const o = thuTu.findIndex((x) => x.id === l.id);
  const lienKe = (i: number) => { const x = o < 0 ? undefined : thuTu[i]; return x ? { slug: x.slug!, ten: pickLang(x.title, ngon) } : null; };
  const goc = {
    lienTruoc: lienKe(o - 1), lienSau: lienKe(o + 1),
    // Số liệu cho luật lập chỉ mục của web (frontend/src/lib/seo/giaoTrinhSeo.ts).
    seo: { ten: l.title, chuong: l.section.title, loai: l.lessonType, mienPhi: (await hieuLucKhoa(khoa)).kieu === 'FREE', soChu: h ? soChuKhach(h) : 0, ban: banCua(l.xemTruoc) },
    id: l.id, slug: l.slug, so, ten: ten!.trim(), tenPhu: phu.join(': ').trim() || null, videoGiay: l.videoDurationSeconds,
    khoa: { slug: khoa.slug, ten: pickLang(khoa.title, ngon) }, chuong: pickLang(l.section.title, ngon), xem,
    nenHocTruoc: (vi?.nenHocTruoc ?? []).map((i) => lienQuan.get(i)).filter(Boolean), dungLaiO: (vi?.dungLaiO ?? []).map((i) => lienQuan.get(i)).filter(Boolean),
    baiSau: ke ? { slug: ke.slug, so: soCuaBai(pickLang(ke.title, 'vi'), pickLang(l.section.title, 'vi'), viTri + 1), ten: pickLang(ke.title, ngon) } : null,
  };
  // Mô tả bài trong kho hầu hết chỉ có tiếng Việt: người đọc bản tiếng Anh thà không thấy còn hơn thấy lẫn.
  const moTa0 = pickLang(l.description ?? '', ngon);
  const moTa = ngon === 'en' && laTiengViet(moTa0) ? '' : moTa0;
  if (!h) return { ...goc, coNoiDung: false, ngonNgu: ngon, moTa };

  return { ...goc, coNoiDung: true, moTa, ...(await demNoiDung.layHoacTao(`${h.lessonId}:${h.ngonNgu}:${h.capNhat.getTime()}:${xem ? 1 : 0}`, () => dungNoiDung(h, xem))) };
}
export type GiaoTrinhRa = Awaited<ReturnType<typeof docGiaoTrinh>>;
