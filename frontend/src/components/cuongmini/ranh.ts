/**
 * LÚC RẢNH CuongMini làm gì, bao lâu một trò, bị bấm thì phản ứng ra sao. Thuần, không đụng DOM, có test (phanUng/phanUng.test.ts).
 * Tên trò: tên việc của bản cũ (KICH_BAN) thì bản nào cũng diễn được; `m:<động tác>` chỉ có khi máy diễn mới đã tải xong.
 */
import type { ViecRobot } from './dang';
import type { TenDongTac } from './dien/kho';
import type { MucVui } from './gan/mucVui';

export type TroRanh = ViecRobot | `m:${TenDongTac}`;
export interface CanhRanh { /** máy diễn mới đã sẵn */ moi: boolean; em?: boolean; dong?: boolean; khuya?: boolean; nhac?: boolean }
/** Trang thường: trò nào cũng được, miễn đứng tại chỗ (dáng đi thì trượt chân) và không báo tin buồn. */
export const KHO_VUI: readonly TroRanh[] = ['vay', 'cacao', 'sach', 'viet', 'taiNghe', 'nhunNhay', 'nhay', 'ngap', 'nhayMat', 'chupAnh', 'bongBong', 'ngai', 'coVu', 'ngacNhien', 'ruHoc',
  'm:ngoi', 'm:ngoiCaCao', 'm:donDo', 'm:omDo', 'm:camDen', 'm:vitCaoSu', 'm:goCode', 'm:goNhanh', 'm:batBo', 'm:deploy', 'm:gitCommit', 'm:saoChayDuoc', 'm:testXanh', 'm:nghiRa', 'm:goNguc', 'm:langNghe', 'm:toMo', 'm:thaTim', 'm:nhayXoay', 'm:muaMung', 'm:vuonVai', 'm:vayHaiTay'];
/** Trang học, phòng ôn: trò êm, không nhảy nhót, không tên lửa. */
export const KHO_EM: readonly TroRanh[] = ['sach', 'viet', 'cacao', 'taiNghe', 'ngap', 'nhayMat', 'ngai', 'm:ngoi', 'm:ngoiCaCao', 'm:goNguc', 'm:langNghe', 'm:nghiRa', 'm:camDen', 'm:omDo', 'm:vitCaoSu', 'm:donDo', 'm:toMo', 'm:vuonVai', 'm:gaiDau', 'm:thaTim'];
const TUYET: readonly TroRanh[] = ['tuyet', 'm:dapTuyet', 'm:truot', 'm:hungTuyet', 'm:nem']; const NGU: readonly TroRanh[] = ['khuya', 'ngap', 'cacao', 'm:ngoiCaCao', 'm:vuonVai']; const NHAC: readonly TroRanh[] = ['nhunNhay', 'taiNghe'];

/** số trò gần nhất không được lặp */ export const NHO_TRO = 8;
const lay = (ds: readonly TroRanh[], x: number): TroRanh => ds[Math.min(ds.length - 1, Math.floor(x * ds.length))];
export function chonTro(gan: readonly TroRanh[], c: CanhRanh, ngau = Math.random()): TroRanh {
  const x = (ngau * 97.31) % 1; const duoc = (ds: readonly TroRanh[], nho: number) => { const cam = gan.slice(-nho); return ds.filter((t) => (c.moi || !t.startsWith('m:')) && !cam.includes(t)); };
  if (c.em) { const ds = KHO_EM.filter((t) => c.moi || !t.startsWith('m:')); return lay(duoc(ds, Math.min(NHO_TRO, ds.length - 2)), ngau); }
  /* Đang có nhạc thì nhún theo nhạc nhiều hơn hẳn: chỉ cần khác trò vừa làm. */ if (c.nhac && ngau < 0.45 && !NHAC.includes(gan[gan.length - 1])) return lay(duoc(NHAC, 2), x);
  if (c.khuya && ngau < 0.34) { const ds = duoc(NGU, NHO_TRO); if (ds.length) return lay(ds, x); }
  return lay(duoc(c.dong ? [...KHO_VUI, ...TUYET] : KHO_VUI, NHO_TRO), c.khuya ? x : ngau);
}
/** Nghỉ trước trò kế (ms). Trò đầu tới sớm để ai mở trang cũng thấy nó sống. */
export function nghiTro({ dau, em, muc = 'vui' }: { dau?: boolean; em?: boolean; muc?: MucVui }, ngau = Math.random()): number { const [a, b] = em ? (dau ? [8_000, 12_000] : [16_000, 26_000]) : dau ? [5_000, 7_000] : [10_000, 16_000]; return (a + ngau * (b - a)) * (muc === 'yen' ? 3.5 : muc === 'vua' ? 1.7 : 1); }
/** Lúc rảnh có được lên tiếng không: thưa (2 tới 3 phút một tiếng), không ở trang học, không ban đêm, chỉ mức Vui nhộn. Luật im chung (boTieng.ts) vẫn xét sau. */
export const coTiengRanh = ({ nay, truoc, em, gio, muc }: { nay: number; truoc: number; em: boolean; gio: number; muc: MucVui }, ngau = Math.random()): boolean => muc === 'vui' && !em && gio >= 6 && gio < 22 && nay - truoc >= 120_000 + ngau * 60_000;

const CHAM: readonly ViecRobot[] = ['nhot', 'nhay', 'vay', 'ngai', 'coVu', 'nhayMat', 'ngacNhien', 'chupAnh'];
/** Bị bấm: mỗi lần một phản ứng khác; chọc dồn dập (lần thứ mấy liền nhau) thì dỗi rồi chóng mặt. */
export function phanUngBam(lan: number, gan: readonly string[], ngau = Math.random()): ViecRobot { if (lan >= 7) return 'chong'; if (lan >= 4) return 'doi'; const ds = CHAM.filter((v) => !gan.slice(-4).includes(v)); return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))]; }
