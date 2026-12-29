/**
 * Tiếng cảm thán của CuongMini (24/12/2026): danh sách tiếng, giọng, luật kêu và luật im. Thuần, không đụng DOM, có test (tieng.test.ts).
 * Tệp tiếng nằm ở public/sounds/cuongmini/cam-than/<giọng>/<tên>-<1|2>.mp3; lời gốc, cách tạo và ghi nguồn: scripts/giong-cuongmini/CAM-THAN.md.
 * Tên tiếng trùng tên động tác của bộ diễn mới (components/cuongmini/dien), để sau này một động tác chỉ tra một tên.
 */
import type { ViecRobot } from '../dang';
import { trangCam } from '../loiNhan/trangCam';

export const CAC_TIENG = ['chao', 'phanKhich', 'cuoiTit', 'hoi', 'ngacNhien', 'tuHao', 'ngai', 'ngap', 'tiec', 'coVu', 'dangNghi', 'nghiRa', 'dung', 'xongBai'] as const;
export type TenTieng = (typeof CAC_TIENG)[number];
export const CAC_GIONG = ['nana', 'viet', 'mochi', 'trung', 'trung-robot'] as const;
export type GiongRobot = (typeof CAC_GIONG)[number];
export const GIONG_MAC_DINH: GiongRobot = 'nana';
/** Dữ liệu cũ hay lạ thì về giọng mặc định. */
export const docGiong = (x: unknown): GiongRobot => ((CAC_GIONG as readonly unknown[]).includes(x) ? (x as GiongRobot) : GIONG_MAC_DINH);
export const AM_MAC_DINH = 0.7;

/** Giọng này có thu câu nói bằng tiếng gì; null là chưa thu, chỉ kêu cảm thán, không mượn giọng khác nói hộ. Lời tiếng Trung: scripts/giong-cuongmini/song-zh.json; bản chất robot chỉ có tiếng cảm thán. */
export type TiengCau = 'ja' | 'vi' | 'en' | 'zh';
export const TIENG_CAU: Record<GiongRobot, TiengCau | null> = { nana: 'ja', viet: 'vi', mochi: 'en', trung: 'zh', 'trung-robot': null };
/** Giọng gốc của CuongMini ở mỗi thứ tiếng: câu ở sảnh ngoại ngữ, và mọi lời nó nói trong trang học của tiếng ấy. */
export const GIONG_SANH = { en: 'mochi', ja: 'nana', zh: 'trung' } as const satisfies Record<string, GiongRobot>;
/**
 * MỘT GIỌNG (29/12/2026): ngoài khu ngoại ngữ, mọi trang dùng giọng chọn ở Cài đặt (mặc định tiếng Nhật). Trong trang học của một thứ tiếng thì nó nói đúng tiếng ấy bằng
 * giọng gốc của nó, vì người đang nghe tiếng Trung mà tai lọt tiếng Nhật là rối. Thứ tiếng chưa có giọng (null) thì nó im, chỉ hiện chữ. `duong` đã bỏ tiền tố ngôn ngữ giao diện.
 */
export function giongO(duong: string, chon: GiongRobot): GiongRobot | null { const m = /^\/language\/([a-z]{2})(?:\/|$)/.exec(duong); return m ? ((GIONG_SANH as Record<string, GiongRobot>)[m[1]] ?? null) : chon; }
/** Chữ trên đầu CuongMini. Không theo ngôn ngữ của giao diện: có người để web tiếng Anh mà muốn đọc lời nó bằng tiếng Việt. */
export const CAC_PHU_DE = ['vi', 'en', 'tat'] as const; export type PhuDe = (typeof CAC_PHU_DE)[number];
export const docPhuDe = (x: unknown): PhuDe => ((CAC_PHU_DE as readonly unknown[]).includes(x) ? (x as PhuDe) : 'vi');
/** Bị bấm: mỗi phản ứng (ranh.ts › phanUngBam) một tiếng hợp với nó. */
export const TIENG_KHI_CHOC: Partial<Record<ViecRobot, TenTieng>> = { nhot: 'cuoiTit', nhay: 'phanKhich', doi: 'hoi', chong: 'tiec', vay: 'chao', ngai: 'ngai', coVu: 'coVu', nhayMat: 'cuoiTit', ngacNhien: 'ngacNhien', chupAnh: 'tuHao' };

/** hai tiếng bất kỳ cách nhau */ export const GIAN_CACH = 1_500;
/** cùng một tiếng cách nhau */ export const LAP_LAI = 8_000;
/** tiếng của khung chat (đang nghĩ, nghĩ ra) thưa hơn: hỏi đáp liên tục mà câu nào cũng kêu thì mệt */ export const GIAN_CHAT = 60_000; const TIENG_CHAT: readonly TenTieng[] = ['dangNghi', 'nghiRa'];
export interface CanhTieng { bat: boolean; duong: string; daCham: boolean; an: boolean; video: boolean; nhac: boolean; ghiAm: boolean; /** đang có giọng khác: CuongMini ở sảnh, đọc bài, cuộc gọi */ dangNoi: boolean; /** ms từ tiếng trước, từ lần trước của chính tiếng này, từ tiếng chat trước; null = chưa có */ tuTruoc: number | null; tuCung: number | null; tuChat: number | null }
export type LyDoIm = 'tat' | 'chuaCham' | 'cam' | 'an' | 'ghiAm' | 'video' | 'nhac' | 'dangNoi' | 'day' | 'lap' | 'chat';
/** null = được kêu; không thì vì sao im. Tới không đúng lúc thì bỏ luôn, không xếp hàng. */
export function imVi(ten: TenTieng, c: CanhTieng): LyDoIm | null {
  if (!c.bat) return 'tat'; if (!c.daCham) return 'chuaCham'; if (trangCam(c.duong)) return 'cam'; if (c.an) return 'an'; if (c.ghiAm) return 'ghiAm'; if (c.video) return 'video'; if (c.nhac) return 'nhac'; if (c.dangNoi) return 'dangNoi';
  if (c.tuTruoc !== null && c.tuTruoc < GIAN_CACH) return 'day'; if (c.tuCung !== null && c.tuCung < LAP_LAI) return 'lap'; if (TIENG_CHAT.includes(ten) && c.tuChat !== null && c.tuChat < GIAN_CHAT) return 'chat'; return null;
}
/** Tiếng bật ra sau lúc gọi bao lâu (giây): xong bài thường kèm tiếng chuông nhỏ của thông báo, nói sau chuông. */
export const treCua = (t: TenTieng): number => (t === 'xongBai' ? 0.28 : 0);
export const laTiengChat = (t: TenTieng) => TIENG_CHAT.includes(t);
/** Từ 22 giờ tới trước 6 giờ sáng, theo giờ máy, nhỏ còn một nửa. */
export const heSoDem = (gio: number): number => (gio >= 22 || gio < 6 ? 0.5 : 1);
/** Thanh âm lượng 0..1 ra độ to thật: tai nghe theo cấp số nên bình phương cho đều tay. */
export const doTo = (am: number, gio: number): number => Math.min(1, Math.max(0, am)) ** 2 * heSoDem(gio);
export const duongTieng = (g: GiongRobot, t: TenTieng, cach: 1 | 2): string => `/sounds/cuongmini/cam-than/${g}/${t}-${cach}.mp3?v=1`;

export const TEN_GIONG: Record<GiongRobot, { vi: [string, string]; en: [string, string] }> = {
  nana: { vi: ['Tiếng Nhật', 'Nana, mặc định'], en: ['Japanese', 'Nana, the default'] }, viet: { vi: ['Tiếng Việt', 'Giọng sáng, chút robot'], en: ['Vietnamese', 'Bright, a little robotic'] }, mochi: { vi: ['Tiếng Anh', 'Mochi'], en: ['English', 'Mochi'] },
  trung: { vi: ['Tiếng Trung', 'Giọng thường'], en: ['Chinese', 'Natural voice'] }, 'trung-robot': { vi: ['Tiếng Trung', 'Chất robot'], en: ['Chinese', 'Robot voice'] },
};
/** VOICEVOX bắt buộc ghi nguồn ở nơi người dùng xem được. */
export const NGUON_NANA = 'VOICEVOX:春歌ナナ (CV:春歌ナナ)'; export const NGUON_TRUNG = 'Kokoro-82M (hexgrad), LongMaoData'; export const NGUON_MOCHI = 'Chatterbox (Resemble AI)'; export const NGUON_VIET = 'CuongMiniVer8';
