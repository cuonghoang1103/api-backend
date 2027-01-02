import { scopeDate, todayIso } from '../../utils/dashboard.js';

export const MUI_GIO = 'Asia/Ho_Chi_Minh';
const MS = 86_400_000;

export function muiGioHopLe(tz: string) {
  if (!tz || /^[+-]/.test(tz)) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; }
  catch { return false; }
}

export function ngayDiaPhuong(luc: Date, timezone: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: timezone }).format(luc);
}

export function gioDiaPhuong(luc: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(luc);
}

// Chỉ cộng số ngày trên nhãn lịch, không cộng 24 giờ vào thời điểm địa phương.
export const doiNgay = (ngay: string, so: number) => todayIso(new Date(Date.parse(ngay) + so * MS));
export const cachNgay = (tu: string, den: string) => (Date.parse(den) - Date.parse(tu)) / MS;
export const thuHai = (ngay: string) => scopeDate('week', new Date(ngay));

// Thử độ lệch ở hai đầu ngày để chọn lần đầu khi đồng hồ lùi.
// Giờ bị bỏ qua lúc chuyển mùa không có thời điểm tương ứng.
export function lucDiaPhuong(ngay: string, gio: string, timezone: string) {
  const muc = Date.parse(ngay + 'T' + gio + ':00Z');
  for (const le of [-MS, MS]) {
    const mau = new Date(muc + le);
    const nhan = ngayDiaPhuong(mau, timezone) + 'T' + gioDiaPhuong(mau, timezone) + ':00Z';
    const luc = new Date(muc + +mau - Date.parse(nhan));
    if (ngayDiaPhuong(luc, timezone) === ngay && gioDiaPhuong(luc, timezone) === gio) return luc;
  }
  return null;
}

export function tuanCanNhin(ngay: string, gio: string) {
  const tu = thuHai(ngay);
  if (ngay === tu) return doiNgay(tu, -7);
  return ngay === doiNgay(tu, 6) && gio >= '18:00' ? tu : null;
}

// Tìm thời điểm đầu tiên của ngày, kể cả nơi đổi giờ mùa hè lúc nửa đêm.
export function dauNgay(ngay: string, timezone: string) {
  const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone });
  let lo = Date.parse(ngay) - MS, hi = lo + 2 * MS;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fmt.format(mid) < ngay) lo = mid + 1;
    else hi = mid;
  }
  return new Date(lo);
}

export function haiKy(ngay: string) {
  return { nay: { tu: doiNgay(ngay, -29), den: ngay }, truoc: { tu: doiNgay(ngay, -59), den: doiNgay(ngay, -30) } };
}

export function trongGio(gio: string, tu: string, den: string) {
  return tu < den ? gio >= tu && gio < den : gio >= tu || gio < den;
}
