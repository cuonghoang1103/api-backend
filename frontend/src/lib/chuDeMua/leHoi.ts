/**
 * Danh sách lễ hội của lớp mùa (24/12/2026): tên, mùa nền, đồ CuongMini đội, và LỊCH tự động. Thuần, có test (leHoi.test.ts).
 * Người dùng chọn một thứ duy nhất (`LuaChon`); bên dưới vẫn lưu hai khoá cũ (chủ đề mùa + lễ) nên lựa chọn trước đây và script chống nháy
 * trong layout không phải đổi. Danh sách máy chủ nhận nằm ở src/services/giaoDien/giaoDienWeb.ts › LE_HOP_LE, test khoá hai bên khớp nhau.
 */
import { amSangDuong } from './amLich';
import type { ChuDe, Mua } from './logic';

export type Le = 'tet' | 'trungThu' | 'halloween' | 'noel' | 'namMoi' | 'valentine' | 'phuNu' | 'quocLe' | 'sinhNhat';
/** Theo lịch · chỉ mùa, không lễ · bật sẵn một lễ. */
export type DatLe = 'tuDong' | 'tat' | Le;
export const CAC_LE: readonly Le[] = ['tet', 'valentine', 'phuNu', 'quocLe', 'trungThu', 'halloween', 'noel', 'namMoi', 'sinhNhat'];
export const CAC_DAT_LE: readonly DatLe[] = ['tuDong', 'tat', ...CAC_LE];
export const parseDatLe = (raw: unknown): DatLe => (typeof raw === 'string' && (CAC_DAT_LE as readonly string[]).includes(raw) ? (raw as DatLe) : 'tuDong');

/** Ngày sinh nhật CuongThai [tháng, ngày]. null = chưa đặt: không tự bật. */
export const NGAY_SINH_NHAT = null as readonly [number, number] | null;
/** Lễ nào đã có hiệu ứng riêng; lễ chưa làm xong thì không hiện trong bảng chọn và không tự bật. */
export const LE_SAN_SANG: ReadonlySet<Le> = new Set<Le>(['tet', 'valentine', 'phuNu', 'quocLe', 'trungThu', 'halloween', 'noel', 'namMoi', 'sinhNhat']);

/** Mùa làm nền màu khi người dùng chọn thẳng lễ đó. */
export const MUA_CUA_LE: Record<Le, Mua> = { tet: 'xuan', valentine: 'xuan', phuNu: 'xuan', quocLe: 'ha', trungThu: 'thu', halloween: 'thu', noel: 'dong', namMoi: 'dong', sinhNhat: 'xuan' };

const cach = (a: Date, b: Date) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 86_400_000);
export const ngayTet = (nam: number): Date => amSangDuong(1, 1, nam);
export const ngayTrungThu = (nam: number): Date => amSangDuong(15, 8, nam);
/** Lễ của một ngày, theo lịch. Hai lễ trùng nhau thì lễ đứng trước trong hàm thắng. `tatCa` = kể cả lễ chưa có hiệu ứng (test). */
export function leTheoNgay(ngay: Date = new Date(), tatCa = false): Le | null {
  const th = ngay.getMonth() + 1, n = ngay.getDate(), nam = ngay.getFullYear(), v = th * 100 + n;
  const chon = (): Le | null => {
    const t = cach(ngay, ngayTet(nam)); if (t >= -7 && t <= 6) return 'tet'; // từ khoảng 23 tháng Chạp tới mùng 7
    if ((v >= 429 && v <= 501) || v === 901 || v === 902) return 'quocLe';
    if (NGAY_SINH_NHAT && th === NGAY_SINH_NHAT[0] && n === NGAY_SINH_NHAT[1]) return 'sinhNhat';
    const r = cach(ngay, ngayTrungThu(nam)); if (r >= -6 && r <= 1) return 'trungThu';
    if (v === 213 || v === 214) return 'valentine';
    if (v === 307 || v === 308 || v === 1019 || v === 1020) return 'phuNu';
    if (v >= 1025 && v <= 1031) return 'halloween';
    if (v >= 1220 && v <= 1226) return 'noel';
    if (v === 1231 || v === 101 || v === 102) return 'namMoi';
    return null;
  };
  const le = chon(); return le && (tatCa || LE_SAN_SANG.has(le)) ? le : null;
}
export const giaiLe = (dat: DatLe, ngay: Date = new Date()): Le | null => (dat === 'tat' ? null : dat === 'tuDong' ? leTheoNgay(ngay) : dat);

// ── Một lựa chọn duy nhất cho người dùng ─────────────────────────────────────────────────────────
export type LuaChon = 'tat' | 'tuDong' | Mua | Le;
export const CAC_LUA_CHON: readonly LuaChon[] = ['tuDong', 'tat', 'xuan', 'ha', 'thu', 'dong', ...CAC_LE.filter((l) => LE_SAN_SANG.has(l))];
export const laLe = (l: string): l is Le => (CAC_LE as readonly string[]).includes(l);
export const tuLuaChon = (l: LuaChon): { chuDe: ChuDe; le: DatLe } => (l === 'tat' ? { chuDe: 'macDinh', le: 'tat' } : l === 'tuDong' ? { chuDe: 'tuDong', le: 'tuDong' } : laLe(l) ? { chuDe: MUA_CUA_LE[l], le: l } : { chuDe: l, le: 'tat' });
export const raLuaChon = (chuDe: ChuDe, le: DatLe): LuaChon => (chuDe === 'macDinh' ? 'tat' : le !== 'tuDong' && le !== 'tat' ? le : chuDe);

/** Đồ CuongMini mang: gắn lên <html data-do="…">, bản vẽ ở components/cuongmini. Lễ trang nghiêm thì không đội gì. */
export type DoRobot = 'noel' | 'tet' | 'xuan' | 'thu' | 'ha' | 'halloween' | 'trungThu' | 'namMoi' | 'valentine' | 'phuNu' | 'sinhNhat';
export const doCuaRobot = (mua: Mua | null, le: Le | null): DoRobot | null => (!mua || le === 'quocLe' ? null : le ?? (mua === 'dong' ? 'noel' : mua));

export interface HaiThu { vi: string; en: string }
export const TEN_LUA_CHON: Record<LuaChon, { ten: HaiThu; moTa: HaiThu }> = {
  tuDong: { ten: { vi: 'Tự động', en: 'Automatic' }, moTa: { vi: 'Đổi theo mùa và ngày lễ', en: 'Follows the season and holidays' } },
  tat: { ten: { vi: 'Tắt', en: 'Off' }, moTa: { vi: 'Giao diện thường, không hiệu ứng', en: 'Plain look, no effects' } },
  xuan: { ten: { vi: 'Xuân', en: 'Spring' }, moTa: { vi: 'Cánh hoa anh đào rơi và đọng lại', en: 'Cherry petals fall and settle' } },
  ha: { ten: { vi: 'Hạ', en: 'Summer' }, moTa: { vi: 'Cát, vỏ sò, bong bóng chạm là vỡ', en: 'Sand, shells, bubbles that pop' } },
  thu: { ten: { vi: 'Thu', en: 'Autumn' }, moTa: { vi: 'Lá vàng rơi, gom được thành đống', en: 'Golden leaves you can sweep into piles' } },
  dong: { ten: { vi: 'Đông', en: 'Winter' }, moTa: { vi: 'Tuyết rơi và đọng trên các khung', en: 'Snow falls and settles on the panels' } },
  tet: { ten: { vi: 'Tết Nguyên Đán', en: 'Lunar New Year' }, moTa: { vi: 'Hoa mai, hoa đào, lì xì', en: 'Apricot and peach blossom, lucky envelopes' } },
  valentine: { ten: { vi: 'Valentine', en: "Valentine's Day" }, moTa: { vi: 'Tim nhỏ bay nhẹ', en: 'Little hearts drifting by' } },
  phuNu: { ten: { vi: 'Ngày Phụ nữ', en: "Women's Day" }, moTa: { vi: '8/3 và 20/10, cánh hoa hồng', en: '8 March and 20 October, rose petals' } },
  quocLe: { ten: { vi: '30/4 và 2/9', en: 'National days' }, moTa: { vi: 'Cờ đỏ sao vàng đứng yên', en: 'The national flag, standing still' } },
  trungThu: { ten: { vi: 'Trung thu', en: 'Mid-Autumn' }, moTa: { vi: 'Đèn ông sao, trăng rằm', en: 'Star lanterns and a full moon' } },
  halloween: { ten: { vi: 'Halloween', en: 'Halloween' }, moTa: { vi: 'Bí ngô lăn, dơi, mũ phù thuỷ', en: 'Rolling pumpkins, bats, a witch hat' } },
  noel: { ten: { vi: 'Noel', en: 'Christmas' }, moTa: { vi: 'Tuyết, dây đèn, xe tuần lộc', en: 'Snow, string lights, a reindeer sleigh' } },
  namMoi: { ten: { vi: 'Năm mới', en: 'New Year' }, moTa: { vi: 'Pháo hoa lúc vừa mở trang', en: 'Fireworks when a page opens' } },
  sinhNhat: { ten: { vi: 'Sinh nhật', en: 'Birthday' }, moTa: { vi: 'Bóng bay và giấy màu', en: 'Balloons and confetti' } },
};
/** Bấm vào CuongMini thì nó nói một câu. */
export const CAU_CHUC: Partial<Record<LuaChon, readonly HaiThu[]>> = {
  tet: [{ vi: 'Chúc mừng năm mới!', en: 'Happy Lunar New Year!' }, { vi: 'An khang thịnh vượng', en: 'Health and good fortune' }, { vi: 'Học một biết mười nhé', en: 'May every lesson stick' }],
  xuan: [{ vi: 'Xuân về rồi!', en: 'Spring is here!' }, { vi: 'Ngửi hoa rồi học tiếp nào', en: 'Smell the flowers, then back to it' }],
  thu: [{ vi: 'Nhiều lá quá!', en: 'So many leaves!' }, { vi: 'Quét lá giúp mình với', en: 'Help me sweep these up' }],
  halloween: [{ vi: 'Hù!', en: 'Boo!' }, { vi: 'Cho kẹo hay bị ghẹo?', en: 'Trick or treat?' }],
  ha: [{ vi: 'Nóng quá!', en: 'So hot!' }, { vi: 'Ăn kem không?', en: 'Ice cream?' }],
  trungThu: [{ vi: 'Trung thu vui vẻ!', en: 'Happy Mid-Autumn!' }, { vi: 'Trăng tròn quá!', en: 'What a moon!' }],
  valentine: [{ vi: 'Tặng bạn nè!', en: 'This is for you!' }], phuNu: [{ vi: 'Chúc bạn một ngày thật vui!', en: 'Have a lovely day!' }],
  sinhNhat: [{ vi: 'Chúc mừng sinh nhật CuongThai!', en: 'Happy birthday, CuongThai!' }], quocLe: [{ vi: 'Mừng ngày lễ của đất nước', en: 'Marking a national day' }],
  dong: [{ vi: 'Lạnh quá!', en: 'Brr, chilly!' }, { vi: 'Giữ ấm rồi học tiếp nhé', en: 'Stay warm and keep learning' }],
  noel: [{ vi: 'Giáng sinh an lành!', en: 'Merry Christmas!' }], namMoi: [{ vi: 'Chúc mừng năm mới!', en: 'Happy New Year!' }],
};
