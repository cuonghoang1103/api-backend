/**
 * SỐ LIỆU CỦA MỌI KHOÁ cho CuongMini (WEB-63, 24/12/2026): số bài, số chương, kỳ, giờ video, có video chưa, giá.
 *
 * Lấy từ đúng các nguồn mà thẻ khoá ở /courses đang dùng (`course.routes.ts › /chuong-trinh`): cột `total_lessons`, `tongThoiLuongTheoKhoa`,
 * `truongQuyen`, `demBaiDaSoan`, và làm tròn giờ giống `chuong-trinh/chu.ts › dinhGio`, để câu trả lời khớp con số người hỏi đang nhìn thấy.
 * Không chép cứng con số nào. Giữ 5 phút trong RAM, làm mới ở nền; đọc hỏng thì trả bản cũ hoặc rỗng, không chặn câu trả lời.
 */
import { KY_HOC, kyHopLe, SO_KY } from '../../config/chuongTrinhKhoaHoc.js';
import { logger } from '../../utils/logger.js';

export interface SoLieuKhoa {
  slug: string;
  /** "EN|||VI" như trong CSDL. */
  ten: string;
  ma: string | null;
  /** Kỳ trong chương trình 15 kỳ của /courses. */
  ky: number | null; thuTu: number | null;
  /** Học kỳ của môn Academy (theo khung FPT); null = khoá ở /courses. */
  hocKy: string | null;
  soBai: number; soChuong: number;
  /** Video tự làm, tính bằng giây; `thieuDo` = còn video chưa đo nên thẻ ghi "hơn …". */
  giay: number; thieuDo: boolean;
  /** Số bài có video, tính cả video tham khảo YouTube. */
  soBaiVideo: number;
  kieu: string; gia: number; giaGiam: number | null; mienPhiToi: string | null;
  level: string | null; dangSoan: boolean;
}

export async function docSoLieu(): Promise<SoLieuKhoa[]> {
  const [{ prisma }, { cauHinhQuyen, truongQuyen }, { tongThoiLuongTheoKhoa }, { demBaiDaSoan, laDangSoan }] = await Promise.all([
    import('../../config/database.js'), import('../course/cheDoQuyen.js'), import('../course/thoiLuongVideo.js'), import('../khoaDaSoan.js'),
  ]);
  const ds = await prisma.course.findMany({
    where: { isPublished: true, status: { notIn: ['COMING_SOON', 'ADMIN_ONLY'] } }, orderBy: { id: 'asc' }, take: 3000,
    select: {
      id: true, slug: true, title: true, courseCode: true, level: true, totalLessons: true, loTrinhKy: true, loTrinhThuTu: true,
      semesterId: true, accessType: true, isFree: true, price: true, discountPrice: true, discountExpiresAt: true,
      semester: { select: { name: true } }, _count: { select: { sections: true } },
    },
  });
  if (!ds.length) return [];
  const ids = ds.map((c) => c.id);
  const [cfg, giay, soan, video] = await Promise.all([
    cauHinhQuyen(), tongThoiLuongTheoKhoa(ids), demBaiDaSoan(ids),
    prisma.$queryRaw<Array<{ id: number; n: number }>>`
      SELECT cs.course_id AS id, count(*)::int AS n FROM lessons l JOIN course_sections cs ON cs.id = l.section_id LEFT JOIN lesson_details d ON d.lesson_id = l.id
      WHERE l.is_published = true AND l.lesson_type <> 'TOOLKIT' AND COALESCE(NULLIF(l.video_url, ''), NULLIF(d.video_url, ''), NULLIF(d.video_url_vi, ''), NULLIF(d.video_url_en, ''), NULLIF(d.video_url_yt, '')) IS NOT NULL
      GROUP BY 1`.then((r) => new Map(r.map((x) => [x.id, x.n]))),
  ]);
  return ds.map((c): SoLieuKhoa => {
    const q = truongQuyen(c, cfg); const t = giay.get(c.id); const conGiam = !c.discountExpiresAt || c.discountExpiresAt.getTime() > Date.now();
    return {
      slug: c.slug, ten: c.title, ma: c.courseCode, ky: c.semesterId == null && kyHopLe(c.loTrinhKy) ? c.loTrinhKy : null, thuTu: c.loTrinhThuTu,
      hocKy: c.semesterId == null ? null : c.semester?.name ?? 'Academy', soBai: c.totalLessons, soChuong: c._count.sections, giay: t?.giay ?? 0, thieuDo: !!t && t.soDaDo < t.soVideo,
      soBaiVideo: video.get(c.id) ?? 0, kieu: q.accessType, gia: q.price, giaGiam: conGiam && q.discountPrice != null && q.discountPrice < q.price ? q.discountPrice : null, mienPhiToi: q.mienPhiToi, level: c.level, dangSoan: laDangSoan(soan.get(c.id)),
    };
  });
}

// ─── Câu chữ (THUẦN) ─────────────────────────────────────────────────────────

/** Cùng cách làm tròn với thẻ khoá: dưới 1 giờ ghi phút, còn lại một chữ số lẻ. */
export function chuGio(x: Pick<SoLieuKhoa, 'giay' | 'thieuDo'>, en: boolean): string {
  if (x.giay < 60) return '';
  const s = x.giay < 3600 ? `${Math.round(x.giay / 60)} ${en ? 'min' : 'phút'}` : `${(Math.round(x.giay / 360) / 10).toLocaleString(en ? 'en-US' : 'vi-VN')} ${en ? 'h' : 'giờ'}`;
  return x.thieuDo ? `${en ? 'over' : 'hơn'} ${s}` : s;
}
const MUC: Record<string, readonly [string, string]> = { BEGINNER: ['cơ bản', 'beginner'], INTERMEDIATE: ['trung cấp', 'intermediate'], ADVANCED: ['nâng cao', 'advanced'] };
const ngay = (iso: string) => { const d = new Date(Date.parse(iso) + 7 * 3600_000); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`; };

/** "kỳ 5; 121 bài; 14 chương; hơn 20,5 giờ video (98 bài có video); miễn phí; mức cơ bản". `boGia` (app iOS): không nêu số tiền. `gon`: dòng trong danh sách mọi khoá, đã xếp dưới tiêu đề kỳ nên bỏ kỳ, mức, và chữ "miễn phí". */
export function dongSoLieu(x: SoLieuKhoa, o: { en?: boolean; boGia?: boolean; gon?: boolean } = {}): string {
  const en = !!o.en; const L = (vi: string, e: string) => (en ? e : vi); const gio = chuGio(x, en); const tien = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;
  const gia = x.kieu === 'FREE' ? L('miễn phí', 'free') + (x.mienPhiToi ? L(` tới ${ngay(x.mienPhiToi)}`, ` until ${ngay(x.mienPhiToi)}`) : '')
    : x.kieu === 'PRO' ? L('cần tài khoản Pro', 'needs a Pro account') : x.kieu === 'CODE' ? L('vào bằng mã kích hoạt', 'needs an access code')
      : o.boGia ? L('khoá trả phí', 'paid course') : L(`giá ${tien(x.giaGiam ?? x.gia)}`, `price ${tien(x.giaGiam ?? x.gia)}`) + (x.giaGiam != null ? L(` (đang giảm từ ${tien(x.gia)})`, ` (reduced from ${tien(x.gia)})`) : '');
  return [
    o.gon ? '' : x.hocKy ? L(`môn Academy, ${x.hocKy}`, `Academy course, ${x.hocKy}`) : x.ky ? L(`kỳ ${x.ky}`, `term ${x.ky}`) : L('chưa xếp vào kỳ nào', 'not placed in a term yet'),
    L(`${x.soBai} bài`, `${x.soBai} lessons`), L(`${x.soChuong} chương`, `${x.soChuong} chapters`),
    x.soBaiVideo ? `${gio ? L(`${gio} video`, `${gio} of video`) : L('có video', 'has video')}${o.gon ? '' : L(` (${x.soBaiVideo} bài có video)`, ` (${x.soBaiVideo} lessons with video)`)}` : L('chưa có video', 'no video yet'),
    o.gon && gia === 'miễn phí' ? '' : gia, !o.gon && MUC[x.level ?? ''] ? L(`mức ${MUC[x.level!]![0]}`, `${MUC[x.level!]![1]} level`) : '', x.dangSoan ? L('đang soạn, chưa đủ bài', 'still being written') : '',
  ].filter(Boolean).join('; ');
}

/** Tổng của trang /courses: cùng phép tính với dòng "98 courses · 15 terms · 7,447 lessons · 787 hours of video". */
export function tongSoLieu(ds: readonly SoLieuKhoa[]): { khoa: number; ky: number; bai: number; gio: number; dangSoan: number; academy: number } {
  const c = ds.filter((x) => !x.hocKy);
  return { khoa: c.length, ky: SO_KY, bai: c.reduce((n, x) => n + x.soBai, 0), gio: Math.round(c.reduce((n, x) => n + x.giay, 0) / 3600), dangSoan: c.filter((x) => x.dangSoan).length, academy: ds.length - c.length };
}

/** Khoá ở /courses xếp theo kỳ, đúng thứ tự trên trang; cuối cùng là khoá chưa xếp kỳ. */
export function xepTheoKy(ds: readonly SoLieuKhoa[]): Array<{ ky: (typeof KY_HOC)[number] | null; mon: SoLieuKhoa[] }> {
  const c = ds.filter((x) => !x.hocKy); const tt = (a: SoLieuKhoa, b: SoLieuKhoa) => (a.thuTu ?? 1e9) - (b.thuTu ?? 1e9) || a.ten.localeCompare(b.ten);
  return [...KY_HOC.map((ky) => ({ ky, mon: c.filter((x) => x.ky === ky.so).sort(tt) })), { ky: null, mon: c.filter((x) => !x.ky).sort(tt) }].filter((x) => x.mon.length);
}

// ─── Bộ nhớ ──────────────────────────────────────────────────────────────────

const HAN_MS = 5 * 60_000;
let bang: { ds: SoLieuKhoa[]; luc: number } | null = null; let dang: Promise<SoLieuKhoa[]> | null = null; let hongToi = 0;
const lamMoi = () => (dang ??= docSoLieu().then((ds) => { bang = { ds, luc: Date.now() }; return ds; })
  .catch((e: unknown) => { hongToi = Date.now() + 60_000; logger.warn('số liệu khoá: không đọc được', { error: e instanceof Error ? e.message : String(e) }); return bang?.ds ?? []; }).finally(() => { dang = null; }));
/** Quá hạn thì trả bản cũ và làm mới ở nền. Lần đầu chờ tối đa `choMs`. Không bao giờ ném. */
export async function laySoLieu(choMs = 2500): Promise<SoLieuKhoa[]> {
  const nay = Date.now(); if (bang && nay - bang.luc < HAN_MS) return bang.ds;
  if (nay >= hongToi) void lamMoi(); if (bang) return bang.ds; if (!dang) return [];
  let hen: NodeJS.Timeout | undefined; return Promise.race([dang, new Promise<SoLieuKhoa[]>((r) => { hen = setTimeout(() => r([]), choMs); })]).finally(() => clearTimeout(hen));
}
export const soLieuCua = async (slug: string): Promise<SoLieuKhoa | undefined> => (await laySoLieu()).find((x) => x.slug === slug);
/** Chỉ cho test. */
export const datSoLieu = (ds: SoLieuKhoa[] | null): void => { bang = ds ? { ds, luc: Date.now() } : null; hongToi = 0; };
