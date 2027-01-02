import { scopeDate, type TaskScope } from '../../utils/dashboard.js';
import { doiNgay, thuHai } from './ngay.js';

export const TRAN_NGHI = 4;
export type MucLich = {
  khoa: string; loai: 'LOP' | 'THI' | 'VIEC' | 'HOC_TAP'; id: number; tieuDe: string; phu: string | null;
  ngay: string; batDau: string | null; ketThuc: string | null; phong: string | null; mau: string | null;
  trangThai: 'CHUA' | 'XONG' | 'CO' | 'VANG' | 'PHEP'; href: string | null; chongGio: boolean;
};

type Khoang = Pick<MucLich, 'ngay' | 'batDau' | 'ketThuc'>;

// Khoảng nửa mở. Trong mỗi ngày, chỉ cần so với mục kết thúc muộn nhất đã gặp.
export function danhDauChongGio<T extends Khoang>(ds: T[]) {
  const muc = ds.map(v => ({ ...v, chongGio: false })).sort((a, b) =>
    a.ngay.localeCompare(b.ngay) || (a.batDau ?? '24:00').localeCompare(b.batDau ?? '24:00'));
  let xaNhat: typeof muc[number] | undefined;
  let den = '';
  for (const v of muc) {
    if (!v.batDau || !v.ketThuc || v.batDau === v.ketThuc) continue;
    // Khối qua nửa đêm chỉ so phần thuộc ngày bắt đầu.
    const het = v.ketThuc < v.batDau ? '24:00' : v.ketThuc;
    if (xaNhat && xaNhat.ngay === v.ngay && v.batDau < den) v.chongGio = xaNhat.chongGio = true;
    if (!xaNhat || xaNhat.ngay !== v.ngay || het > den) {
      xaNhat = v;
      den = het;
    }
  }
  return muc;
}

export function ngayTrongTuan(ngay: string) {
  const tu = thuHai(ngay);
  return Array.from({ length: 7 }, (_, i) => doiNgay(tu, i));
}

// Cùng ranh giới với sinhViecLap. Việc theo tuần/tháng mang ngày đầu kỳ.
export function kyLap(v: { scope: string; repeat: string; date: string }, ngay: string) {
  if (v.repeat === 'none' || v.date >= ngay) return null;
  const scope = v.scope === 'today'
    ? v.repeat === 'weekly' ? 'week' : v.repeat === 'monthly' ? 'month' : 'today'
    : v.scope as TaskScope;
  const ky = scopeDate(scope, new Date(ngay));
  if (v.date >= ky) return null;
  return v.scope === 'today' ? ngay : ky;
}

export function goiYTuan(so: {
  ngayCoLam: number; viec: { dat: number; xong: number }; hayHoan: { soLan: number }[];
  nghi: { mon: string; daVang: number; conDuoc: number }[]; lop: { co: number; vang: number; phep: number };
}) {
  const { ngayCoLam, viec: { dat, xong }, hayHoan, nghi, lop } = so;
  const ds: { ma: string; bien: Record<string, string | number> }[] = [];
  if (ngayCoLam >= 3) ds.push({ ma: 'DEU_TAY', bien: { ngayCoLam } });
  const sapTran = nghi.filter(n => n.conDuoc <= 1).sort((a, b) => a.conDuoc - b.conDuoc)[0];
  if (sapTran) ds.push({ ma: 'SAP_TRAN_NGHI', bien: { ...sapTran } });
  if (hayHoan[0]?.soLan >= 3) ds.push({ ma: 'HOAN_NHIEU', bien: { soLan: hayHoan[0].soLan } });
  if (dat > 0 && dat >= 2 * xong) ds.push({ ma: 'DAT_QUA_NHIEU', bien: { dat, xong } });
  if (ngayCoLam < 3) {
    const trong = !dat && !ngayCoLam && !lop.co && !lop.vang && !lop.phep;
    ds.push(trong ? { ma: 'TUAN_TRONG', bien: {} } : { ma: 'HOC_IT_NGAY', bien: { ngayCoLam } });
  }
  return ds.slice(0, 2);
}
