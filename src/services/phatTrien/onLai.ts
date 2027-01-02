import { cachNgay, ngayDiaPhuong } from './ngay.js';

export const MOC_ON = [1, 3, 7, 21];

export function canOn(v: { hocDuocLuc: Date; onLanCuoi: string | null; onLaiNgay: string | null }, ngay: string, timezone: string) {
  if (v.onLanCuoi === ngay) return false;
  if (v.onLaiNgay) return v.onLaiNgay <= ngay;
  return MOC_ON.includes(cachNgay(ngayDiaPhuong(v.hocDuocLuc, timezone), ngay));
}
