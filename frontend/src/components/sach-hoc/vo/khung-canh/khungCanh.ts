/**
 * KHUNG CẢNH HỌC (22/12/2026): nền quanh tờ giấy bài học — mặt bàn, ánh sáng, bốn mùa, phong cảnh. Dùng chung cho mọi khoá
 * có vỏ mới (tiếng Anh, Trung, Nhật). Tệp này THUẦN: danh sách cảnh, cảnh theo giờ thật, lựa chọn nhớ trên máy.
 *
 * Gắn vào một khoá:  const kc = useKhungCanh();
 *   <div data-canh={kc.canh ?? undefined} data-buoi={kc.buoi} style={{ position: 'relative', isolation: 'isolate' }}>
 *     <NenKhungCanh kc={kc} kieu="bai" />   (con ĐẦU TIÊN; 'ban' cho trang tổng quan)
 *     … <NutKhungCanh kc={kc} lop={lớp nút của khoá} /> …
 * Tờ giấy phải ĐỤC: hình động nằm sau giấy, không bao giờ sau chữ. Chữ đặt thẳng lên bàn phải có nền riêng.
 */
export type MaCanh = 'xuan' | 'ha' | 'thu' | 'dong' | 'mua-dem' | 'bien' | 'rung' | 'giay-tron';
export type ChonCanh = MaCanh | 'tu-dong';
export type Buoi = 'som' | 'ngay' | 'chieu' | 'toi';
export type AmNen = 'tat' | 'mua' | 'song' | 'gio';

export const DS_CANH: readonly { ma: ChonCanh; ten: string; mo: string; mau: string }[] = [
  { ma: 'tu-dong', ten: 'Theo thời gian thật', mo: 'Đổi theo giờ và mùa ở Việt Nam', mau: 'linear-gradient(100deg, #f7dbe0 0 25%, #cfe3b4 25% 50%, #f0b765 50% 75%, #dfe8ee 75%)' },
  { ma: 'xuan', ten: 'Xuân', mo: 'Hoa đào, nắng dịu', mau: 'radial-gradient(circle at 70% 35%, #ef8fa6 0 16%, transparent 17%), radial-gradient(circle at 34% 64%, #f6b9c6 0 12%, transparent 13%), #ecd3ad' },
  { ma: 'ha', ten: 'Hạ', mo: 'Nắng xiên, bóng lá', mau: 'linear-gradient(120deg, transparent 40%, rgba(255,250,214,.95) 41% 58%, transparent 59%), radial-gradient(circle at 18% 80%, #5d8a4a 0 26%, transparent 27%), #e6c795' },
  { ma: 'thu', ten: 'Thu', mo: 'Lá phong, gỗ ấm', mau: 'radial-gradient(circle at 28% 34%, #c9451c 0 15%, transparent 16%), radial-gradient(circle at 70% 66%, #e29a26 0 18%, transparent 19%), #cf9a5f' },
  { ma: 'dong', ten: 'Đông', mo: 'Tuyết nhẹ, cành thông', mau: 'radial-gradient(circle at 26% 30%, #fff 0 9%, transparent 10%), radial-gradient(circle at 70% 60%, #fff 0 12%, transparent 13%), #b9c6cd' },
  { ma: 'mua-dem', ten: 'Mưa đêm', mo: 'Cửa sổ, đèn phố xa', mau: 'radial-gradient(circle at 30% 70%, #f2b65a 0 10%, transparent 24%), radial-gradient(circle at 72% 62%, #7fb4d8 0 9%, transparent 24%), #1c2a3d' },
  { ma: 'bien', ten: 'Bình minh ở biển', mo: 'Trời hồng, sóng lặng', mau: 'radial-gradient(circle at 60% 46%, #fff3cf 0 12%, transparent 13%), linear-gradient(#f3a98c, #fbd9b0 48%, #5d9fa8 50%, #2f6f7c)' },
  { ma: 'rung', ten: 'Rừng sớm', mo: 'Sương và vệt nắng', mau: 'linear-gradient(115deg, transparent 38%, rgba(255,250,210,.75) 40% 48%, transparent 50%), linear-gradient(#dfe9d6, #7fa184 55%, #2f5a43)' },
  { ma: 'giay-tron', ten: 'Giấy trơn', mo: 'Không trang trí, nhẹ nhất', mau: '#e4dcd2' },
];
const MA = new Set<string>(DS_CANH.map((c) => c.ma));

/** Mùa ở miền Bắc Việt Nam và Đông Á: xuân 2–4, hạ 5–7, thu 8–10, đông 11–1. */
export const muaCua = (thang: number): MaCanh => (thang >= 2 && thang <= 4 ? 'xuan' : thang >= 5 && thang <= 7 ? 'ha' : thang >= 8 && thang <= 10 ? 'thu' : 'dong');
export const buoiCua = (gio: number): Buoi => (gio >= 5 && gio < 8 ? 'som' : gio >= 8 && gio < 17 ? 'ngay' : gio >= 17 && gio < 19 ? 'chieu' : 'toi');

/** Cảnh thật sẽ vẽ. "Theo thời gian thật" tính theo giờ Việt Nam (UTC+7), không theo múi giờ của máy. */
export function canhLuc(chon: ChonCanh, luc: Date): { canh: MaCanh; buoi: Buoi } {
  if (chon === 'tu-dong') {
    const vn = new Date(luc.getTime() + 7 * 3600_000);
    return { canh: muaCua(vn.getUTCMonth() + 1), buoi: buoiCua(vn.getUTCHours()) };
  }
  return { canh: chon, buoi: chon === 'mua-dem' ? 'toi' : chon === 'bien' || chon === 'rung' ? 'som' : 'ngay' };
}

export type LuaChon = { canh: ChonCanh; hieuUng: boolean };
export const MAC_DINH: LuaChon = { canh: 'tu-dong', hieuUng: true };
/** Mỗi người dùng trên máy một lựa chọn; chưa đăng nhập thì dùng chung một ô. */
export const khoaCanh = (nguoi: string | number | null | undefined) => `ct-khung-canh:${nguoi ?? 'khach'}`;
export function docLuaChon(tho: string | null): LuaChon {
  try {
    const x = JSON.parse(tho ?? 'null') as Partial<LuaChon> | null;
    return { canh: x && MA.has(String(x.canh)) ? (x.canh as ChonCanh) : MAC_DINH.canh, hieuUng: x?.hieuUng !== false };
  } catch { return MAC_DINH; }
}
