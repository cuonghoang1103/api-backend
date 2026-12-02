/**
 * CT Language — PRO DÙNG THỬ 15 NGÀY (02/12/2026, chủ app chốt: "chỉ CT Language", "mỗi tài khoản 1 lần").
 *
 * Mục đích: kéo người dùng thật dùng thử full để lấy góp ý / báo lỗi. Ai đăng nhập app CT Language (hoặc trang học ngoại
 * ngữ trên web gọi `POST /ctlanguage/pro-thu`) lần đầu ⇒ được Pro **của CT Language** `CTL_PRO_THU_NGAY` ngày (mặc định 15,
 * 0 = tắt hẳn, kể cả người đang trong hạn). KHÔNG đụng `users.is_pro` ⇒ không mở Pro web (AI Code, AI Chat Pro, CT Work…).
 *
 * Lưu: `app_settings` key `ctl_pro_thu:<userId>` = ISO thời điểm kích hoạt (không cần migration). Có dòng = đã nhận rồi,
 * hết hạn không nhận lại. Mọi chỗ kiểm Pro trong `services/ctlanguage/*` + route ctlanguage gọi `isProCtl` thay vì
 * `isProEffective`.
 */
import { prisma } from '../../config/database.js';
import { isProEffective } from '../pro.service.js';

const NGAY_MS = 86_400_000;
export const soNgayProThu = (): number => {
  const n = Number(process.env.CTL_PRO_THU_NGAY ?? 15);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 90) : 0;
};
const khoa = (userId: number) => `ctl_pro_thu:${userId}`;

/** Bộ nhớ đệm 60 s cho hàng chục lượt kiểm Pro mỗi màn (null = chưa nhận dùng thử). */
const DEM = new Map<number, { batDau: Date | null; luc: number }>();
async function docBatDau(userId: number): Promise<Date | null> {
  const c = DEM.get(userId);
  if (c && Date.now() - c.luc < 60_000) return c.batDau;
  const row = await prisma.appSetting.findUnique({ where: { key: khoa(userId) } });
  const d = row?.value ? new Date(row.value) : null;
  const batDau = d && !Number.isNaN(d.getTime()) ? d : null;
  if (DEM.size > 5000) DEM.clear();
  DEM.set(userId, { batDau, luc: Date.now() });
  return batDau;
}

export interface TrangThaiProThu { soNgay: number; daNhan: boolean; conHan: boolean; batDau: string | null; hetHan: string | null; conNgay: number }

export function trangThai(batDau: Date | null, bayGio: Date): TrangThaiProThu {
  const soNgay = soNgayProThu();
  if (!batDau) return { soNgay, daNhan: false, conHan: false, batDau: null, hetHan: null, conNgay: 0 };
  const het = new Date(batDau.getTime() + soNgay * NGAY_MS);
  const conHan = soNgay > 0 && bayGio < het;
  return { soNgay, daNhan: true, conHan, batDau: batDau.toISOString(), hetHan: het.toISOString(), conNgay: conHan ? Math.ceil((het.getTime() - bayGio.getTime()) / NGAY_MS) : 0 };
}

/** Trạng thái dùng thử (không kích hoạt). */
export async function xemProThu(userId: number, bayGio = new Date()): Promise<TrangThaiProThu> {
  return trangThai(await docBatDau(userId), bayGio);
}

/** Kích hoạt MỘT lần / tài khoản (gọi lại vô hại — trả trạng thái hiện có). Tắt bằng env ⇒ không tạo dòng mới. */
export async function kichHoatProThu(userId: number, bayGio = new Date()): Promise<TrangThaiProThu & { moiKichHoat: boolean }> {
  const co = await docBatDau(userId);
  if (co || soNgayProThu() === 0) return { ...trangThai(co, bayGio), moiKichHoat: false };
  // createMany + skipDuplicates: hai thiết bị gọi cùng lúc không làm lỗi / không ghi đè mốc cũ.
  await prisma.appSetting.createMany({ data: [{ key: khoa(userId), value: bayGio.toISOString() }], skipDuplicates: true });
  DEM.delete(userId);
  const batDau = await docBatDau(userId);
  return { ...trangThai(batDau, bayGio), moiKichHoat: !!batDau && Math.abs(batDau.getTime() - bayGio.getTime()) < 5_000 };
}

/** Pro trong CT Language = Pro thật (web/App Store/admin) HOẶC đang trong hạn dùng thử. */
export async function isProCtl(userId?: number | null): Promise<boolean> {
  if (!userId) return false;
  if (await isProEffective(userId)) return true;
  return trangThai(await docBatDau(userId), new Date()).conHan;
}
