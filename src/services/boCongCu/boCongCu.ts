/**
 * 🧰 BỘ CÔNG CỤ (23/12/2026) — cần cài gì trước khi học. Dữ liệu tĩnh `content/bo-cong-cu/`, đọc một lần:
 *   cong-cu.json     — mỗi công cụ một chỗ: để làm gì, link tải chính thức, lệnh cài, phiên bản, giấy phép, cách kiểm, lỗi hay gặp
 *   nhom-video.json  — 1 video chung + các video theo nhóm; mỗi nhóm có "một việc, hai cách" (ứng dụng / dòng lệnh)
 *   video.json       — { "<mã tập>": { url, giay, poster? } } điền khi tập đã lên R2
 *   nghe.json        — trang /bo-cong-cu xếp theo nghề
 *   khoa/<slug>.json — khoá dùng công cụ nào, mức nào, ở bài nào
 * Tên và link bài lấy từ CSDL lúc trả về ⇒ bài đổi tên hay chưa có thì link tự biến mất, không bao giờ chết.
 */
import fs from 'node:fs';
import path from 'node:path';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../middleware/errorHandler.js';
import { toMauBai } from '../course/toMau/index.js';
import { khungPhien } from './khungPhien.js';
import { videoChinh, videoNhomChoKhoa, type VideoCongCu } from './videoKhoa.js';

export interface HaiNgu { vi: string; en: string }
export type HeDieuHanh = 'windows' | 'macos' | 'linux';
/** Chuỗi người học phải chép (chuỗi kết nối…). */
export interface OChep { nhan: HaiNgu; giaTri: string }
export interface CongCu {
  id: string; ten: string; nhom: string; loai: 'giao-dien' | 'terminal' | 'nen' | 'online'; lam: HaiNgu;
  tai: Partial<Record<HeDieuHanh | 'chung', string>>; lenhCai?: Partial<Record<HeDieuHanh, string>>;
  phienBan?: string; ngayKiem: string; taiMB?: number;
  giayPhep: HaiNgu & { loai: 'mien-phi' | 'ma-nguon-mo' | 'co-dieu-kien' | 'co-ban-tra-phi' };
  lenhKiem?: string; kiemBangMat?: HaiNgu; yeuCau?: HaiNgu; loi?: HaiNgu[]; hocKy?: { khoa: string; bai?: string };
  lenhKiemO?: Partial<Record<HeDieuHanh, string>>; luuYO?: Partial<Record<HeDieuHanh, HaiNgu>>; /** máy không chạy được thì dùng gì thay */ thayO?: Partial<Record<HeDieuHanh, HaiNgu>>; chep?: OChep;
}
export type MucDung = 'ngay' | 'toi' | 'nangcao';
export interface KhoaCongCu {
  khoa: string; ma?: string; ngayKiem: string; sau: string; caiDat?: string;
  congCu: Array<{ id: string; muc: MucDung; phienBan?: string; bai?: string; soBai: number; ghiChu?: HaiNgu; phu?: boolean; /** có sẵn khi làm theo bài, không cài riêng */ sanCo?: boolean; /** không bắt buộc */ tuyChon?: boolean; /** … trừ các máy này */ canO?: HeDieuHanh[]; /** chỉ hiện ở các máy này */ chiO?: HeDieuHanh[]; chep?: OChep }>;
  nhomVideo: string[]; oTruong?: Array<{ truong: HaiNgu; oDay: HaiNgu }>; khongCai?: Array<HaiNgu & { link?: string }>;
}
export interface NhomVideo { id: string; ma: string; ten: HaiNgu; ngan: HaiNgu; congCu: string[]; viec: HaiNgu; ungDung: string; buoc: HaiNgu[]; phien: string; ngon?: string; khac: HaiNgu; diLam: HaiNgu }
export type VideoTep = VideoCongCu
interface Kho {
  ngayKiem: string; nhom: Array<HaiNgu & { id: string }>; congCu: Map<string, CongCu>;
  chung: { id: string; ten: HaiNgu }; nhomVideo: NhomVideo[]; video: Record<string, VideoTep>;
  nghe: Array<HaiNgu & { id: string; congCu: string[]; khoa: string[] }>; khoa: Map<string, KhoaCongCu>;
}

export const THU_MUC_BCC = path.join(process.cwd(), 'content', 'bo-cong-cu');
let kho: Kho | null = null;
export function khoBoCongCu(goc = THU_MUC_BCC): Kho {
  if (kho && goc === THU_MUC_BCC) return kho;
  const doc = <T>(t: string) => JSON.parse(fs.readFileSync(path.join(goc, t), 'utf8')) as T;
  const cc = doc<{ ngayKiem: string; nhom: Kho['nhom']; congCu: CongCu[] }>('cong-cu.json');
  const nv = doc<{ chung: Kho['chung']; nhom: NhomVideo[] }>('nhom-video.json');
  const k: Kho = {
    ngayKiem: cc.ngayKiem, nhom: cc.nhom, congCu: new Map(cc.congCu.map((c) => [c.id, c])), chung: nv.chung, nhomVideo: nv.nhom,
    video: doc<Record<string, VideoTep>>('video.json'), nghe: doc<Kho['nghe']>('nghe.json'),
    khoa: new Map(fs.readdirSync(path.join(goc, 'khoa')).filter((f) => f.endsWith('.json')).map((f) => {
      const o = doc<KhoaCongCu>(path.join('khoa', f)); return [o.khoa, o] as const;
    })),
  };
  if (goc === THU_MUC_BCC) kho = k;
  return k;
}

const videoCua = (k: Kho, id: string) => k.video[id] ?? null;
const dungNhom = async (k: Kho, { phien, ngon, ...n }: NhomVideo, cfg?: KhoaCongCu) => ({ ...n, phienHtml: (await toMauBai(khungPhien({ phien, ngon }))) ?? '', video: cfg ? videoNhomChoKhoa(cfg, n.id, k.video) : videoCua(k, n.id) });
interface BaiTomTat { id: number; slug: string; ten: string; chuong: string }
async function layBai(khoa: string, slugs: string[]): Promise<Map<string, BaiTomTat>> {
  if (!slugs.length) return new Map();
  const ds = await prisma.lesson.findMany({
    where: { slug: { in: [...new Set(slugs)] }, isPublished: true, section: { course: { slug: khoa, isPublished: true } } },
    select: { id: true, slug: true, title: true, section: { select: { title: true } } },
  });
  return new Map(ds.map((b) => [b.slug!, { id: b.id, slug: b.slug!, ten: b.title, chuong: b.section.title }]));
}

/** Bài học kỹ của từng công cụ (khoá khác), gom một truy vấn. */
async function layHocKy(ds: CongCu[], khoaNay: string) {
  const can = ds.filter((c) => c.hocKy && c.hocKy.khoa !== khoaNay);
  if (!can.length) return new Map<string, { khoa: string; tenKhoa: string; bai?: string; tenBai?: string }>();
  const khoa = await prisma.course.findMany({
    where: { slug: { in: [...new Set(can.map((c) => c.hocKy!.khoa))] }, isPublished: true },
    select: { slug: true, title: true, sections: { select: { lessons: { where: { isPublished: true, slug: { in: can.map((c) => c.hocKy!.bai).filter((x): x is string => Boolean(x)) } }, select: { slug: true, title: true } } } } },
  });
  const theo = new Map(khoa.map((k) => [k.slug, { ten: k.title, bai: new Map(k.sections.flatMap((s) => s.lessons).map((l) => [l.slug, l.title])) }]));
  return new Map(can.flatMap((c) => {
    const k = theo.get(c.hocKy!.khoa); if (!k) return [];
    const tenBai = c.hocKy!.bai ? k.bai.get(c.hocKy!.bai) : undefined;
    return [[c.id, { khoa: c.hocKy!.khoa, tenKhoa: k.ten, ...(tenBai ? { bai: c.hocKy!.bai, tenBai } : {}) }] as const];
  }));
}

/** GET /bo-cong-cu/khoa/:slug — đủ để dựng bài Bộ công cụ và khối trong ngăn Tài liệu. */
export async function boCongCuCuaKhoa(slug: string) {
  const k = khoBoCongCu(); const o = k.khoa.get(slug);
  if (!o) throw new NotFoundError('Khoá này không cần cài công cụ riêng');
  const cc = o.congCu.map((x) => ({ x, c: k.congCu.get(x.id)! })).filter((y) => y.c);
  const [bai, hoc] = await Promise.all([
    layBai(slug, [...cc.map((y) => y.x.bai), o.caiDat].filter((s): s is string => Boolean(s))),
    layHocKy(cc.map((y) => y.c), slug),
  ]);
  return {
    khoa: slug, ngayKiem: o.ngayKiem, baiCaiDat: (o.caiDat && bai.get(o.caiDat)) || null,
    congCu: cc.map(({ x, c }) => {
      const { hocKy: _bo, ...giu } = c;
      return { ...giu, muc: x.muc, phienBanKhoa: x.phienBan ?? null, ghiChu: x.ghiChu ?? null, sanCo: Boolean(x.sanCo), tuyChon: Boolean(x.tuyChon), ...(x.canO ? { canO: x.canO } : {}), ...(x.chiO ? { chiO: x.chiO } : {}), ...(x.chep ? { chep: x.chep } : {}), dungO: (x.bai && bai.get(x.bai)) || null, hocKy: hoc.get(c.id) ?? null };
    }),
    oTruong: o.oTruong ?? [], khongCai: o.khongCai ?? [],
    videoKhoa: videoChinh(o, k.video, k.chung.id),
    videoChung: { ...k.chung, video: videoCua(k, k.chung.id) },
    nhom: await Promise.all(o.nhomVideo.map((id) => k.nhomVideo.find((n) => n.id === id)).filter((n): n is NhomVideo => Boolean(n)).map((n) => dungNhom(k, n, o))),
  };
}

/** GET /bo-cong-cu — trang tổng theo nghề. Khoá chưa mở công khai thì không hiện. */
export async function tongBoCongCu() {
  const k = khoBoCongCu();
  const khoa = await prisma.course.findMany({ where: { slug: { in: [...new Set(k.nghe.flatMap((n) => n.khoa))] }, isPublished: true }, select: { slug: true, title: true } });
  const ten = new Map(khoa.map((c) => [c.slug, c.title]));
  return {
    ngayKiem: k.ngayKiem, nhom: k.nhom, congCu: [...k.congCu.values()].map(({ hocKy: _bo, ...c }) => c),
    nghe: k.nghe.map((n) => ({ ...n, khoa: n.khoa.filter((s) => ten.has(s)).map((s) => ({ slug: s, ten: ten.get(s)! })) })),
    videoChung: { ...k.chung, video: videoCua(k, k.chung.id) },
    nhomVideo: await Promise.all(k.nhomVideo.map((n) => dungNhom(k, n))),
  };
}
