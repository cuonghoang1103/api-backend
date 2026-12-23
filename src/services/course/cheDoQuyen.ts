/**
 * CHẾ ĐỘ QUYỀN KHOÁ HỌC do admin đặt, không cần deploy (22/12/2026) — trang /admin/quyen-khoa-hoc.
 *
 * Trả lời MỘT câu: khoá này hiện miễn phí khi có tài khoản, chỉ Pro, hay trả phí riêng? (và cho học thử mấy bài). Ai được vào
 * thì do quyenNoiDung.ts quyết, dựa trên câu trả lời ở đây.
 *
 * Thứ tự: lựa chọn riêng của khoá → cột trong CSDL nếu khoá đã là PAID/CODE từ trước → mức chung của Courses / Academy.
 * Chưa ai đặt gì ⇒ mức chung = FREE ⇒ đúng hành vi cũ.
 *
 * Lưu ở `app_settings` (JSON), KHÔNG ở cột `courses.access_type`: seed nội dung chạy mỗi lần deploy và từng ghi đè cột đó. Vì thế
 * cũng không cần migration. Nhật ký thay đổi: cùng bảng, khoá `..._nhat_ky`.
 *
 * Người đã ghi danh TRƯỚC khi khoá hết miễn phí giữ quyền học (`giuNguoiCu`, mặc định bật): xem `giuTu`.
 */
import { prisma } from '../../config/database.js';
import { LA_VAI_QUAN_TRI } from '../../utils/vaiTroQuanTri.js';
import { AppError } from '../../middleware/errorHandler.js';
import { SO_BAI_HOC_THU } from './hangSoHocThu.js';

export const KHOA_CAU_HINH = 'khoa_hoc_quyen';
export const KHOA_NHAT_KY = 'khoa_hoc_quyen_nhat_ky';
const TRAN_NHAT_KY = 300;
export const TRAN_BAI_THU = 5;

export type CheDoChung = 'FREE' | 'PRO';
export type CheDoRieng = 'CHUNG' | 'FREE' | 'PRO' | 'PAID';
export type KieuTruyCap = 'FREE' | 'PRO' | 'PAID' | 'CODE';
export type PhamVi = 'courses' | 'academy';

interface MucBase {
  /** ISO. Tới lúc đó khoá vẫn miễn phí dù chế độ là PRO/PAID. */
  mienPhiToi?: string | null;
  /** 0–5; null = theo cấp trên. */
  soBaiThu?: number | null;
  /** ISO — lúc thôi miễn phí. Ghi danh trước mốc này thì giữ quyền. Máy chủ tự ghi. */
  doiLuc?: string | null;
}
export interface MucChung extends MucBase { cheDo: CheDoChung }
export interface MucRieng extends MucBase { cheDo: CheDoRieng }
export interface CauHinhQuyen {
  phienBan: number;
  giuNguoiCu: boolean;
  chung: Record<PhamVi, MucChung>;
  /** Khoá = id khoá (id giữ nguyên qua mỗi lần seed; slug thì admin đổi được). */
  khoa: Record<string, MucRieng>;
}

export const MAC_DINH: CauHinhQuyen = { phienBan: 0, giuNguoiCu: true, chung: { courses: { cheDo: 'FREE' }, academy: { cheDo: 'FREE' } }, khoa: {} };

/** Các cột cần để tính — mọi `select` khoá đi qua đây phải có đủ. */
export interface KhoaXet { id: number; semesterId: number | null; accessType: string; isFree: boolean; price: unknown }
export const COT_QUYEN = { id: true, semesterId: true, accessType: true, isFree: true, price: true } as const;

export interface HieuLuc {
  kieu: KieuTruyCap;
  /** Chế độ sẽ áp khi hết đợt miễn phí (bằng `kieu` nếu không có đợt nào). */
  goc: KieuTruyCap;
  nguon: 'KHOA' | 'CSDL' | 'CHUNG';
  /** Đang trong đợt miễn phí có hạn ⇒ hạn đó. */
  mienPhiToi: string | null;
  /** Ghi danh trước mốc này được giữ quyền; null = không áp dụng (khoá trả phí/mã từ trước, hoặc admin tắt `giuNguoiCu`). */
  giuTu: Date | null;
  soBaiThu: number | null;
}

export const phamViCua = (c: Pick<KhoaXet, 'semesterId'>): PhamVi => (c.semesterId == null ? 'courses' : 'academy');
const luc = (s?: string | null) => (s ? new Date(s).getTime() : 0);

/** THUẦN. */
export function hieuLuc(c: KhoaXet, cfg: CauHinhQuyen, bayGio = Date.now()): HieuLuc {
  const chung = cfg.chung[phamViCua(c)];
  const rieng = cfg.khoa[String(c.id)];
  const soBaiThu = rieng?.soBaiThu ?? chung.soBaiThu ?? null;
  const csdl: KieuTruyCap = c.accessType === 'CODE' ? 'CODE'
    : c.accessType === 'FREE' || (c.isFree && Number(c.price) <= 0) ? 'FREE' : 'PAID';

  let goc: KieuTruyCap; let nguon: HieuLuc['nguon']; let toi = 0; let doi = 0;
  if (rieng && rieng.cheDo !== 'CHUNG') {
    goc = rieng.cheDo; nguon = 'KHOA'; toi = luc(rieng.mienPhiToi); doi = luc(rieng.doiLuc);
  } else if (!rieng && csdl !== 'FREE') {
    // Khoá PAID/CODE có từ trước tính năng này: luật cũ y nguyên (ghi danh hồi miễn phí KHÔNG mở được khoá trả phí).
    return { kieu: csdl, goc: csdl, nguon: 'CSDL', mienPhiToi: null, giuTu: null, soBaiThu };
  } else {
    goc = chung.cheDo; nguon = 'CHUNG'; toi = Math.max(luc(chung.mienPhiToi), luc(rieng?.mienPhiToi)); doi = Math.max(luc(chung.doiLuc), luc(rieng?.doiLuc));
  }
  if (goc === 'FREE') return { kieu: 'FREE', goc, nguon, mienPhiToi: null, giuTu: null, soBaiThu };
  if (toi > bayGio) return { kieu: 'FREE', goc, nguon, mienPhiToi: new Date(toi).toISOString(), giuTu: null, soBaiThu };
  const moc = Math.max(doi, toi);
  return { kieu: goc, goc, nguon, mienPhiToi: null, giuTu: cfg.giuNguoiCu && moc ? new Date(moc) : null, soBaiThu };
}

/** Trường quyền trả cho client: thay ba cột CSDL bằng giá trị đang hiệu lực. */
export function truongQuyen(c: KhoaXet & { discountPrice?: unknown }, cfg: CauHinhQuyen) {
  const h = hieuLuc(c, cfg);
  const traPhi = h.kieu === 'PAID';
  return {
    accessType: h.kieu as string,
    isFree: h.kieu === 'FREE',
    price: traPhi || h.nguon === 'CSDL' ? Number(c.price) : 0,
    discountPrice: (traPhi || h.nguon === 'CSDL') && c.discountPrice ? Number(c.discountPrice) : undefined,
    /** Đợt miễn phí có hạn (ISO) — trang khoá hiện "Miễn phí tới …". */
    mienPhiToi: h.mienPhiToi,
  };
}

// ───────────── Đọc / ghi ─────────────

let dem: { v: CauHinhQuyen; het: number } | null = null;
/** Bộ đệm 10 giây cho tiến trình khác; tiến trình vừa lưu thì xoá ngay. */
const TTL_MS = 10_000;

function docJson(s: string | null | undefined): CauHinhQuyen {
  if (!s) return structuredClone(MAC_DINH);
  const r = JSON.parse(s) as Partial<CauHinhQuyen>;
  return {
    phienBan: r.phienBan ?? 0, giuNguoiCu: r.giuNguoiCu !== false,
    chung: { courses: r.chung?.courses ?? { cheDo: 'FREE' }, academy: r.chung?.academy ?? { cheDo: 'FREE' } },
    khoa: r.khoa ?? {},
  };
}

export async function cauHinhQuyen(): Promise<CauHinhQuyen> {
  if (dem && dem.het > Date.now()) return dem.v;
  const r = await prisma.appSetting.findUnique({ where: { key: KHOA_CAU_HINH } });
  // JSON hỏng ⇒ ném (500), KHÔNG lùi về mặc định: mặc định là miễn phí, lùi êm sẽ mở toang khoá trả phí mà không ai biết.
  const v = docJson(r?.value);
  dem = { v, het: Date.now() + TTL_MS };
  return v;
}
export const xoaDemQuyen = () => { dem = null; };
/** Chỉ cho test: giữ cấu hình mặc định trong tiến trình này — các tệp test chạy song song trên cùng một CSDL. Ngoài `node --test` thì không làm gì. */
export const giuMacDinhChoTest = () => { if (process.env.NODE_TEST_CONTEXT) dem = { v: structuredClone(MAC_DINH), het: Infinity }; };

/** Chế độ đang hiệu lực của một khoá. */
export async function hieuLucKhoa(c: KhoaXet): Promise<HieuLuc> {
  return hieuLuc(c, await cauHinhQuyen());
}

// ───────────── Admin đổi ─────────────

export interface YeuCauDoi {
  giuNguoiCu?: boolean;
  chung?: Partial<Record<PhamVi, Omit<MucChung, 'doiLuc'>>>;
  /** null = bỏ lựa chọn riêng (về theo CSDL / mức chung). */
  khoa?: Record<string, Omit<MucRieng, 'doiLuc'> | null>;
  /** Giá (VND) cho khoá chuyển sang PAID — ghi vào `courses.price`. */
  gia?: Record<string, number>;
}

function mucSach<T extends CheDoRieng>(m: { cheDo: T; mienPhiToi?: string | null; soBaiThu?: number | null }, duoc: readonly CheDoRieng[], ten: string) {
  if (!duoc.includes(m.cheDo)) throw new AppError(`${ten}: chế độ không hợp lệ`, 400, 'VALIDATION');
  if (m.mienPhiToi && Number.isNaN(new Date(m.mienPhiToi).getTime())) throw new AppError(`${ten}: ngày miễn phí không hợp lệ`, 400, 'VALIDATION');
  if (m.soBaiThu != null && !(Number.isInteger(m.soBaiThu) && m.soBaiThu >= 0 && m.soBaiThu <= TRAN_BAI_THU)) {
    throw new AppError(`${ten}: số bài học thử phải từ 0 tới ${TRAN_BAI_THU}`, 400, 'VALIDATION');
  }
  return { cheDo: m.cheDo, mienPhiToi: m.mienPhiToi ? new Date(m.mienPhiToi).toISOString() : null, soBaiThu: m.soBaiThu ?? null };
}

const MOC_KHONG = { semesterId: null, accessType: 'FREE', isFree: true, price: 0 };
const iso = (d: Date | null | undefined) => d?.toISOString() ?? null;

/** THUẦN: cấu hình mới + mốc "thôi miễn phí" của từng chỗ bị đổi. */
export function apDung(cu: CauHinhQuyen, y: YeuCauDoi, khoaCoSan: Map<string, KhoaXet>, bayGio = Date.now()): CauHinhQuyen {
  const moi = structuredClone(cu);
  const xet = { ...cu, giuNguoiCu: true }; // mốc phải tính cả khi công tắc giữ người cũ đang tắt, để bật lại còn dùng được
  if (y.giuNguoiCu !== undefined) moi.giuNguoiCu = y.giuNguoiCu;
  for (const pv of ['courses', 'academy'] as const) {
    const m = y.chung?.[pv];
    if (!m) continue;
    // Đang miễn phí ⇒ mốc là bây giờ; đang chỉ-Pro sẵn ⇒ giữ mốc cũ (người Pro tự ghi danh sau mốc đó không được "giữ quyền").
    const truoc = hieuLuc({ ...MOC_KHONG, id: 0, semesterId: pv === 'academy' ? 1 : null }, xet, bayGio);
    moi.chung[pv] = { ...mucSach(m, ['FREE', 'PRO'], pv), doiLuc: truoc.kieu === 'FREE' ? new Date(bayGio).toISOString() : iso(truoc.giuTu) };
  }
  for (const [id, m] of Object.entries(y.khoa ?? {})) {
    const c = khoaCoSan.get(id);
    if (!c) throw new AppError(`Không có khoá id ${id}`, 404, 'COURSE_NOT_FOUND');
    if (m === null) { delete moi.khoa[id]; continue; }
    const truoc = hieuLuc(c, xet, bayGio);
    moi.khoa[id] = { ...mucSach(m, ['CHUNG', 'FREE', 'PRO', 'PAID'], `Khoá ${id}`), doiLuc: truoc.kieu === 'FREE' ? new Date(bayGio).toISOString() : iso(truoc.giuTu) };
    if (m.cheDo === 'PAID' && !(Number(y.gia?.[id] ?? c.price) > 0)) throw new AppError('Khoá trả phí riêng cần có giá lớn hơn 0', 400, 'PRICE_REQUIRED');
  }
  moi.phienBan = cu.phienBan + 1;
  return moi;
}

export interface AnhHuong {
  /** Khoá đang miễn phí sẽ thôi miễn phí. */
  khoaHetMienPhi: number;
  khoaThanhMienPhi: number;
  khoaDoiKhac: number;
  khoaDoiBaiThu: number;
  /** Người (không tính Pro) đang ghi danh các khoá bị siết: giữ quyền / mất quyền. */
  nguoiGiuQuyen: number;
  nguoiMatQuyen: number;
  /** Tài khoản thường: từ nay không vào được các khoá bị siết nếu chưa ghi danh. */
  taiKhoanThuong: number;
  viDu: string[];
}

async function tinhAnhHuong(cu: CauHinhQuyen, moi: CauHinhQuyen): Promise<AnhHuong> {
  const ds = await prisma.course.findMany({ where: { isPublished: true }, select: { ...COT_QUYEN, title: true } });
  const a: AnhHuong = { khoaHetMienPhi: 0, khoaThanhMienPhi: 0, khoaDoiKhac: 0, khoaDoiBaiThu: 0, nguoiGiuQuyen: 0, nguoiMatQuyen: 0, taiKhoanThuong: 0, viDu: [] };
  const siet = new Map<number, Date | null>();
  for (const c of ds) {
    const x = hieuLuc(c, cu); const y = hieuLuc(c, moi);
    if (x.kieu !== y.kieu) {
      if (x.kieu === 'FREE') a.khoaHetMienPhi++; else if (y.kieu === 'FREE') a.khoaThanhMienPhi++; else a.khoaDoiKhac++;
      if (a.viDu.length < 5) a.viDu.push(c.title.split('|||').pop()!.trim());
    }
    if ((x.soBaiThu ?? SO_BAI_HOC_THU) !== (y.soBaiThu ?? SO_BAI_HOC_THU)) a.khoaDoiBaiThu++;
    // Siết = khoá thôi miễn phí, hoặc vẫn không miễn phí nhưng người cũ thôi được giữ quyền.
    if (y.kieu !== 'FREE' && (x.kieu === 'FREE' || iso(x.giuTu) !== iso(y.giuTu))) siet.set(c.id, y.giuTu);
  }
  if (siet.size) {
    const thuong = { OR: [{ isPro: false }, { proExpiresAt: { lt: new Date() } }], roles: { none: { role: LA_VAI_QUAN_TRI } } };
    const gd = await prisma.enrollment.findMany({
      where: { courseId: { in: [...siet.keys()] }, status: { in: ['ACTIVE', 'COMPLETED'] }, source: { notIn: ['PAID', 'CODE'] }, user: thuong }, select: { userId: true, courseId: true, enrolledAt: true },
    });
    const giu = new Set<number>(); const mat = new Set<number>();
    for (const e of gd) { const t = siet.get(e.courseId); (t && e.enrolledAt < t ? giu : mat).add(e.userId); }
    a.nguoiGiuQuyen = giu.size; a.nguoiMatQuyen = mat.size;
    a.taiKhoanThuong = await prisma.user.count({ where: { enabled: true, kind: { not: 'AGENT' }, ...thuong } });
  }
  return a;
}

const moTaMuc = (m: MucBase & { cheDo: string } | null | undefined) =>
  !m ? 'mặc định' : [m.cheDo, m.mienPhiToi ? `miễn phí tới ${m.mienPhiToi.slice(0, 10)}` : '', m.soBaiThu != null ? `${m.soBaiThu} bài thử` : ''].filter(Boolean).join(' · ');

export interface DongNhatKy { luc: string; userId: number; ten: string; doi: Array<{ gi: string; tu: string; sang: string }>; anhHuong: AnhHuong }

async function chuanBi(y: YeuCauDoi) {
  const ids = Object.keys(y.khoa ?? {}).map(Number);
  if (ids.length > 200 || ids.some((i) => !Number.isInteger(i))) throw new AppError('Danh sách khoá không hợp lệ', 400, 'VALIDATION');
  for (const g of Object.values(y.gia ?? {})) if (!(Number.isInteger(g) && g >= 1000 && g <= 100_000_000)) throw new AppError('Giá phải từ 1.000 tới 100.000.000 đ', 400, 'VALIDATION');
  const ds = ids.length ? await prisma.course.findMany({ where: { id: { in: ids } }, select: { ...COT_QUYEN, title: true } }) : [];
  return { ds, map: new Map<string, KhoaXet>(ds.map((c) => [String(c.id), c])) };
}

/** Xem trước cho hộp xác nhận — không ghi gì. */
export async function xemTruocDoi(y: YeuCauDoi): Promise<AnhHuong> {
  const cu = docJson((await prisma.appSetting.findUnique({ where: { key: KHOA_CAU_HINH } }))?.value);
  return tinhAnhHuong(cu, apDung(cu, y, (await chuanBi(y)).map));
}

export async function luuCauHinh(y: YeuCauDoi, phienBan: number, nguoi: { id: number; ten: string }): Promise<{ cauHinh: CauHinhQuyen; anhHuong: AnhHuong }> {
  const { ds, map } = await chuanBi(y);
  const kq = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${KHOA_CAU_HINH}))`;
    const cu = docJson((await tx.appSetting.findUnique({ where: { key: KHOA_CAU_HINH } }))?.value);
    if (cu.phienBan !== phienBan) throw new AppError('Có người vừa đổi cấu hình này. Tải lại trang rồi thử lại.', 409, 'CONFIG_CONFLICT');
    const moi = apDung(cu, y, map);
    const anhHuong = await tinhAnhHuong(cu, moi);
    const doi: DongNhatKy['doi'] = [];
    if (cu.giuNguoiCu !== moi.giuNguoiCu) doi.push({ gi: 'Giữ quyền người đã ghi danh', tu: cu.giuNguoiCu ? 'có' : 'không', sang: moi.giuNguoiCu ? 'có' : 'không' });
    for (const pv of ['courses', 'academy'] as const) if (y.chung?.[pv]) doi.push({ gi: pv === 'courses' ? 'Mức chung Courses' : 'Mức chung Academy', tu: moTaMuc(cu.chung[pv]), sang: moTaMuc(moi.chung[pv]) });
    for (const c of ds) {
      const g = y.gia?.[String(c.id)];
      doi.push({ gi: c.title.split('|||').pop()!.trim().slice(0, 120), tu: moTaMuc(cu.khoa[c.id]) + (g ? ` · ${Number(c.price)} đ` : ''), sang: moTaMuc(moi.khoa[c.id]) + (g ? ` · ${g} đ` : '') });
      if (g) await tx.course.update({ where: { id: c.id }, data: { price: g } });
    }
    const nk = await tx.appSetting.findUnique({ where: { key: KHOA_NHAT_KY } });
    const dong: DongNhatKy = { luc: new Date().toISOString(), userId: nguoi.id, ten: nguoi.ten, doi, anhHuong };
    for (const [key, value] of [[KHOA_CAU_HINH, JSON.stringify(moi)], [KHOA_NHAT_KY, JSON.stringify([dong, ...(nk?.value ? JSON.parse(nk.value) as DongNhatKy[] : [])].slice(0, TRAN_NHAT_KY))]] as const) {
      await tx.appSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }
    return { cauHinh: moi, anhHuong };
  }, { timeout: 30_000 });
  xoaDemQuyen();
  return kq;
}

export async function nhatKyQuyen(soDong = 50): Promise<DongNhatKy[]> {
  const r = await prisma.appSetting.findUnique({ where: { key: KHOA_NHAT_KY } });
  return r?.value ? (JSON.parse(r.value) as DongNhatKy[]).slice(0, soDong) : [];
}

/** Bản CÔNG KHAI cho trang /pro, trang khoá, app: hiện đang miễn phí tới đâu. Không lộ cấu hình từng khoá. */
export async function quyenHocCongKhai() {
  const cfg = await cauHinhQuyen();
  const ds = await prisma.course.findMany({ where: { isPublished: true, status: { not: 'COMING_SOON' } }, select: COT_QUYEN });
  const dem2 = { courses: { FREE: 0, PRO: 0, PAID: 0, CODE: 0 }, academy: { FREE: 0, PRO: 0, PAID: 0, CODE: 0 } };
  for (const c of ds) dem2[phamViCua(c)][hieuLuc(c, cfg).kieu]++;
  const mot = (pv: PhamVi) => {
    const h = hieuLuc({ ...MOC_KHONG, id: 0, semesterId: pv === 'academy' ? 1 : null }, cfg);
    return { cheDo: h.kieu as CheDoChung, mienPhiToi: h.mienPhiToi, soBaiThu: h.soBaiThu ?? SO_BAI_HOC_THU, soKhoa: dem2[pv] };
  };
  const courses = mot('courses'); const academy = mot('academy');
  return {
    courses, academy,
    /** Pro có mở thêm khoá nào không ⇒ false thì ĐỪNG quảng cáo "Pro mở mọi khoá". */
    proMoThemKhoa: [courses, academy].some((x) => x.soKhoa.PRO + x.soKhoa.PAID + x.soKhoa.CODE > 0),
  };
}
