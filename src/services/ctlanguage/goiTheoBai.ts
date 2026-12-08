/**
 * CT Language — GỌI CUONGMINI THEO BÀI HỌC (08/12/2026): nạp dữ liệu bài + câu hỏi tranh, nối vào luồng gọi.
 * Luật thuần (điểm phủ, chọn điểm, prompt, báo cáo): `goiTheoBaiThuan.ts`. Luồng tiếng: `goiCuongMini.ts › chayLuotGoi`.
 *
 * Nguồn bài: JSON sách học `/sach-hoc/dekiru/bai-<n>.json` (cùng nguồn web + app, đọc qua `hocLieu/sachHoc.ts`, đệm theo
 * phiên bản). Câu hỏi tranh: các bước có `pt` của đề thi nói JPD113 / JPD123 / DEKIRU-NOI (`thiNoi.ts › khoDeNoi`).
 */
import { AppError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { mucLuc, noiDungBuoi, timBuoi, type MucLucSach } from '../hocLieu/sachHoc.js';
import { khoDeNoi } from './thiNoi.js';
import type { DeNoi } from './thiNoiThuan.js';
import {
  BAI_TOI_DA, NHOM_NHANH, chonKe, chuDeTheoBai, cauMoDauBai, diemMau, docCheDo, docPhamVi, docTienDo, dsDiem, tomTatDiem,
  tranhChoApp, tranhDangHien, vaoDiem,
  type CheDoBai, type DiemPhu, type MucBaiTho, type PhamVi, type TienDo, type TranhHoi,
} from './goiTheoBaiThuan.js';

const SACH = 'dekiru';

/** Nội dung một bài (rỗng nếu bài không có trong sách). Lỗi mạng ⇒ ném (route báo "thử lại"). */
async function napBai(ml: MucLucSach, n: number): Promise<MucBaiTho[]> {
  const b = timBuoi(ml, n);
  if (!b) return [];
  return (await noiDungBuoi(SACH, b, ml.phienBan)) as MucBaiTho[];
}

/** Câu hỏi TRANH theo số ポイント (đề JPD/DEKIRU-NOI có `pt`). Đệm 10 phút. */
let nhoTranh: { luc: number; m: Map<number, TranhHoi[]> } | null = null;
export function tranhTheoPt(khoRieng?: Map<string, DeNoi>): Map<number, TranhHoi[]> {
  if (!khoRieng && nhoTranh && Date.now() - nhoTranh.luc < 10 * 60_000) return nhoTranh.m;
  const m = new Map<number, TranhHoi[]>();
  const de = [...(khoRieng ?? khoDeNoi()).values()].filter((d) => d.kyThi === 'JPD').sort((a, b) => (a.cap === b.cap ? (a.thuTu ?? 0) - (b.thuTu ?? 0) : a.cap.localeCompare(b.cap)));
  for (const d of de) {
    d.buoc.forEach((b, i) => {
      if (!b.pt?.length || !b.anh || b.kieu !== 'hoi') return;
      const t: TranhHoi = {
        ma: `${d.id}#${i}`, de: d.id, anh: b.anh, moTaAnh: (b.moTaAnh ?? '').slice(0, 900), goiY: b.the?.goiY ?? [],
        hoi: (b.hoi ?? b.loi).replace(/^つぎに、/, ''), ...(b.hien ? { hien: b.hien.replace(/^つぎに、/, '') } : {}), mau: b.mau ?? '',
      };
      for (const p of b.pt) m.set(p, [...(m.get(p) ?? []), t]);
    });
  }
  if (!khoRieng) nhoTranh = { luc: Date.now(), m };
  return m;
}

const nhoDs = new Map<string, { ds: DiemPhu[]; cam: string[] }>();

/** Danh sách điểm cần phủ cho phạm vi + chế độ (+ mẫu câu của 2 bài kế — để cấm dùng). */
export async function dsDiemPhamVi(phamVi: PhamVi, cheDo: CheDoBai): Promise<{ ds: DiemPhu[]; cam: string[] }> {
  let ml: MucLucSach;
  try { ml = await mucLuc(SACH); } catch (e) {
    logger.warn('[goi-theo-bai] không đọc được mục lục sách', { error: (e as Error).message });
    throw new AppError('Chưa tải được dữ liệu bài học — bạn thử lại sau ít phút nhé.', 503, 'CTL_BAI_CHUA_TAI');
  }
  const khoa = `${ml.phienBan}:${phamVi.bai.join(',')}:${cheDo}`;
  const co = nhoDs.get(khoa);
  if (co) return co;
  const duLieu = new Map<number, MucBaiTho[]>();
  try {
    for (const n of phamVi.bai) duLieu.set(n, await napBai(ml, n));
  } catch (e) {
    logger.warn('[goi-theo-bai] không đọc được bài', { error: (e as Error).message });
    throw new AppError('Chưa tải được dữ liệu bài học — bạn thử lại sau ít phút nhé.', 503, 'CTL_BAI_CHUA_TAI');
  }
  const ds = dsDiem(phamVi, duLieu, cheDo, tranhTheoPt());
  if (!ds.length) throw new AppError(cheDo === 'nhap-vai' ? 'Các bài đã chọn chưa có hội thoại để nhập vai — chọn Luyện phản xạ nhé.' : 'Các bài đã chọn chưa có mẫu câu để luyện nói (bài ôn/thi thử).', 400, 'CTL_BAI_TRONG');
  // Mẫu câu của 2 bài ngay sau phạm vi — "chưa học, không được dùng". Hỏng thì bỏ qua (không chặn buổi gọi).
  const cam: string[] = [];
  const max = phamVi.bai[phamVi.bai.length - 1]!;
  for (const n of [max + 1, max + 2]) {
    if (n > BAI_TOI_DA || phamVi.bai.includes(n)) continue;
    try { for (const d of diemMau(n, await napBai(ml, n))) cam.push(...(d.mau ?? []).map((m) => m.cong)); } catch { /* bỏ qua */ }
  }
  const kq = { ds, cam: [...new Set(cam)].slice(0, 30) };
  if (nhoDs.size > 200) nhoDs.clear();
  nhoDs.set(khoa, kq);
  return kq;
}

/** Danh mục cho app: các bài có mẫu câu + nhóm chọn nhanh. Không nạp nội dung bài (mục lục đủ biết bài nào có gì). */
export async function danhMucBai() {
  let ml: MucLucSach;
  try { ml = await mucLuc(SACH); } catch {
    throw new AppError('Chưa tải được dữ liệu bài học — bạn thử lại sau ít phút nhé.', 503, 'CTL_BAI_CHUA_TAI');
  }
  const bai = ml.buoi
    .filter((b) => typeof b.so === 'number' && b.so >= 1 && b.so <= BAI_TOI_DA && b.bai.some((x) => x.id === `b${b.so}-ngu-phap`))
    .map((b) => ({
      so: b.so!, ten: b.ten,
      tieuDe: b.bai.find((x) => x.id === `b${b.so}-hoi-thoai`)?.title?.replace(/^Hội thoại:\s*/, '').slice(0, 80) ?? '',
      coHoiThoai: b.bai.some((x) => x.id === `b${b.so}-hoi-thoai`),
      mon: b.so! <= 3 ? 'JPD113' : b.so! <= 7 ? 'JPD123' : undefined,
    }));
  return {
    sach: SACH, phienBan: ml.phienBan, bai,
    nhanh: NHOM_NHANH.map((n) => ({ id: n.id, ten: n.ten, bai: [...n.bai], capThi: n.capThi })),
    cheDo: [
      { id: 'phan-xa', ten: 'Luyện phản xạ', moTa: 'Hỏi–đáp nhanh đúng từ vựng + mẫu câu của bài, phủ hết từng điểm, sai sửa ngay bằng tiếng Việt' },
      { id: 'nhap-vai', ten: 'Nhập vai', moTa: 'Diễn lại từng cảnh hội thoại của bài — bạn đóng một vai' },
      { id: 'thi-thu', ten: 'Thi nói thử', moTa: 'Giám khảo AI hỏi theo đề thi nói của trường (JPD113 / JPD123 / đề theo bài)' },
    ],
  };
}

/** Danh sách điểm (tóm tắt) cho app hiện trước buổi. */
export async function diemChoApp(q: { bai?: unknown; cheDo?: unknown }) {
  const phamVi = docPhamVi({ sach: SACH, bai: String(q.bai ?? '').split(',') });
  if (!phamVi) throw new AppError('Chọn ít nhất một bài.', 400, 'CTL_BAI_SAI');
  const cheDo = docCheDo(q.cheDo);
  const { ds } = await dsDiemPhamVi(phamVi, cheDo);
  return { phamVi, cheDo, tong: ds.length, ds: ds.map(tomTatDiem) };
}

export interface SuKienPhu {
  type: 'phu';
  tienDo: TienDo;
  dang: (ReturnType<typeof tomTatDiem> & { tranh: ReturnType<typeof tranhChoApp> }) | null;
  tong: number;
  daPhu: number;
  xong: boolean;
}

export function suKienPhu(ds: DiemPhu[], td: TienDo): SuKienPhu {
  const d = ds.find((x) => x.id === td.dang) ?? null;
  return {
    type: 'phu', tienDo: td, dang: d ? { ...tomTatDiem(d), tranh: tranhChoApp(tranhDangHien(ds, td)) } : null,
    tong: ds.length, daPhu: td.dat.length, xong: td.dat.length >= ds.length,
  };
}

/** Chuẩn bị MỘT lượt gọi theo bài: điểm đang luyện (lượt mở đầu: chọn điểm đầu), điểm kế, chủ đề cho model. */
export async function chuanBiLuotBai(raw: { phamVi?: unknown; cheDo?: unknown; tienDo?: unknown }, moDau: boolean) {
  const phamVi = docPhamVi(raw.phamVi);
  if (!phamVi) throw new AppError('Chọn ít nhất một bài để luyện.', 400, 'CTL_BAI_SAI');
  const cheDo = docCheDo(raw.cheDo);
  const { ds, cam } = await dsDiemPhamVi(phamVi, cheDo);
  let td = docTienDo(raw.tienDo, ds);
  if (!td.dang || td.dat.includes(td.dang)) {
    // Lượt mở đầu (hoặc tiến độ cũ đã đạt điểm đang luyện) ⇒ vào điểm kế theo thứ tự.
    if (moDau || !td.dang) td = vaoDiem(ds, td, chonKe(ds, td, null)?.id ?? null);
  }
  const ke = chonKe(ds, td, td.dang);
  const moDauCau = cauMoDauBai(phamVi, cheDo, ds, ds.find((d) => d.id === td.dang) ?? null, td);
  const chuDe = chuDeTheoBai({ phamVi, cheDo, ds, td, ke, cam, moDau: moDauCau });
  return { phamVi, cheDo, ds, td, ke, chuDe };
}
