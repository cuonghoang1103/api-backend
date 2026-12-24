/**
 * Dáng và nhịp của cảnh "ông Noel tặng quà" (24/12/2026). Chỉ có số liệu, có test (quaNoel.test.ts). Hệ toạ độ và ý nghĩa từng số xem cuongmini/dang.ts.
 * Lúc chạy, hai tay KHÔNG vung: chủ web từng chê tay "ngoảy ngoảy đáng sợ". Tay giơ sẵn hai bên đầu để đón, chỉ có chân bước ngắn.
 */
import { TRANG_THAI, type Dang } from '../../../cuongmini/dang';

const d = (o: Partial<Dang>): Dang => ({ ...TRANG_THAI.thuong, ...o });
/** Đón quà từ trên rơi xuống: hai tay giơ hai bên đầu, lòng bàn tay ngửa, mặt ngước. Tay không với quá chiều dài cánh tay (37), quaNoel.test.ts giữ. */
const don = { hy: -2, ly: -6, tT: [21, 87], tP: [147, 87], eT: 0.9, eP: 0.9, mat: 'mo', mieng: 'o', vat: [{ ten: 'longTay', neo: 'T', truoc: true }, { ten: 'longTay', neo: 'P', truoc: true }] } as const;
const om = { tT: [59, 135], tP: [109, 135], eT: 1.1, eP: 1.1 } as const;
export const DQ = {
  dung: d({}),
  /** thấy ông Noel ở trên, phía trái */ ngo: d({ tP: [114, 134], r: -2, hy: -2, hr: 6, q: -0.4, lx: -3, ly: -5, tT: [38, 130], mat: 'mo', mieng: 'nho' }),
  /* bước sang trái hai bước, tay trái giơ lên chào sẵn */
  sangT1: d({ tP: [114, 134], y: -2, r: -5, hy: -2, hr: 7, q: -0.45, lx: -3, ly: -5, tT: [25, 94], eT: 0.6, cT: [62, 140, -8], cP: [96, 145, 0], mat: 'mo', mieng: 'cuoi' }),
  sangT2: d({ tP: [114, 134], y: 0, r: -4, hy: -2, hr: 7, q: -0.45, lx: -3, ly: -5, tT: [24, 92], eT: 0.6, cT: [66, 145, 0], cP: [90, 141, 8], mat: 'mo', mieng: 'cuoi' }),
  vay1: d({ tP: [114, 134], y: -1, r: -4, hy: -2, hr: 8, q: -0.4, lx: -2, ly: -5, tT: [20, 96], eT: 0.6, mat: 'cuoi', mieng: 'to' }),
  vay2: d({ tP: [114, 134], y: -1, r: -4, hy: -2, hr: 6, q: -0.4, lx: -2, ly: -5, tT: [30, 87], eT: 0.6, mat: 'cuoi', mieng: 'to' }),
  /** quà vừa rời tay ông Noel */ oa: d({ y: -5, s: 1.02, hy: -2, hr: 3, q: -0.15, lx: -1, ly: -6, tT: [22, 98], tP: [146, 98], eT: 0.8, eP: 0.8, cT: [68, 141, 6], cP: [100, 141, -6], mat: 'ngac', mieng: 'o' }),
  /* chạy sang phải: ba bước ngắn, hai tay giữ nguyên trên cao */
  chay1: d({ ...don, y: -3, r: 3, hr: -3, q: 0.06, tT: [23, 87], tP: [150, 90], cT: [76, 140, 10], cP: [100, 145, 0] }),
  chay2: d({ ...don, y: 0, r: 3, hr: -3, q: 0.06, tT: [23, 88], tP: [150, 91], cT: [92, 145, 0], cP: [84, 141, 10] }),
  chay3: d({ ...don, y: -3, r: 3, hr: -3, q: 0.06, tT: [23, 87], tP: [150, 90], cT: [76, 140, 10], cP: [100, 145, 0] }),
  /* nhích phải, nhích trái canh cho hộp rơi đúng giữa hai tay, mắt nhìn theo hộp */
  canhP: d({ ...don, y: -1, r: 3, hr: -5, lx: -3, tT: [23, 85], tP: [150, 90], cT: [72, 145, 0], cP: [103, 141, 6] }),
  canhT: d({ ...don, y: -1, r: -3, hr: 4, lx: 2, tT: [18, 90], tP: [145, 85], cT: [65, 141, -6], cP: [96, 145, 0] }),
  /** đứng đúng chỗ, gối chùng, chờ hộp tới */ san: d({ ...don, y: 2, s: 0.97, tT: [21, 89], tP: [147, 89], cT: [68, 145, 0], cP: [100, 145, 0] }),
  /** hai tay khép lại đúng lúc hộp tới trước ngực */ chup: d({ y: 1, s: 0.98, hy: -1, ly: 1, tT: [57, 123], tP: [111, 123], eT: 1.2, eP: 1.2, cT: [68, 145, 0], cP: [100, 145, 0], mat: 'mo', mieng: 'o' }),
  /** nhún xuống vì sức nặng */ nhun: d({ y: 8, s: 0.87, hy: 3, ly: 3, tT: [58, 141], tP: [110, 141], eT: 1.1, eP: 1.1, cT: [66, 146, 0], cP: [102, 146, 0], mat: 'nheo', mieng: 'mim' }),
  /** kéo quà vào lòng, mắt sáng lên */ sang: d({ ...om, y: -4, s: 1.03, hr: -3, tT: [59, 130], tP: [109, 130], cT: [70, 142, 0], cP: [98, 142, 0], mat: 'mo', mieng: 'to' }),
  lay: d({ ...om, y: 6, s: 0.9, tT: [59, 139], tP: [109, 139], cT: [68, 146, 0], cP: [100, 146, 0], mat: 'cuoi', mieng: 'cuoi' }),
  nhay: d({ ...om, y: -17, s: 1.03, hr: -3, tT: [59, 119], tP: [109, 119], cT: [66, 133, 12], cP: [102, 133, -12], mat: 'cuoi', mieng: 'to' }),
  xuong: d({ ...om, y: 5, s: 0.93, tT: [59, 139], tP: [109, 139], mat: 'cuoi', mieng: 'cuoi' }),
  /* ôm quà chờ */
  om: d({ ...om, mat: 'lim', mieng: 'cuoi' }), omNham: d({ ...om, mat: 'nham', mieng: 'cuoi' }), omMoi: d({ ...om, r: -2, hr: -7, tT: [58, 134], tP: [108, 134], mat: 'cuoi', mieng: 'cuoi' }),
  /* lắc hộp nghe thử: nâng hộp lên cạnh má, nghiêng đầu */
  nghe: d({ ...om, r: 2, hy: 1, hr: 9, lx: -1, ly: 4, tT: [60, 131], tP: [110, 128], mat: 'cui', mieng: 'nho' }),
  lac1: d({ ...om, r: -1, hy: 1, hr: 10, ly: 4, tT: [55, 133], tP: [105, 126], mat: 'cui', mieng: 'o' }), lac2: d({ ...om, r: 3, hy: 1, hr: 8, ly: 4, tT: [65, 126], tP: [115, 133], mat: 'cui', mieng: 'o' }),
  /** nén người trước khi nắp bật */ nen: d({ ...om, y: 6, s: 0.9, hy: 3, ly: 5, tT: [59, 142], tP: [109, 142], mat: 'nheo', mieng: 'mim' }),
  /** nắp vừa bật */ bat: d({ y: -6, s: 1.04, hy: -4, hr: -4, ly: -5, tT: [57, 131], tP: [111, 131], cT: [68, 141, 6], cP: [100, 141, -6], mat: 'ngac', mieng: 'to' }),
  ngam: d({ ...om, hy: -2, hr: -7, ly: -5, mat: 'mo', mieng: 'to' }), ngam2: d({ ...om, r: 2, hy: -2, hr: 6, lx: 3, ly: -5, mat: 'cuoi', mieng: 'to' }),
  /** đặt quà xuống cạnh chân phải */ dat: d({ x: 2, y: 8, r: 11, s: 0.92, hy: 3, hr: 6, q: 0.6, lx: 2, ly: 4, tT: [122, 146], tP: [156, 144], eT: 0.6, eP: 0.6, cT: [66, 146, 0], cP: [100, 146, 0], sau: 'P', mat: 'cui', mieng: 'cuoi' }),
} as const satisfies Record<string, Dang>;
export type TenDang = keyof typeof DQ;
/** [dáng, ms chuyển tới, ms đứng lại, dời ngang so với chỗ đứng (đơn vị hình)] */
export type Buoc = readonly [TenDang, number, number, number?];
/** Trước lúc quà rời xe: ngước nhìn, bước tới hai bước, vẫy. */
export const THAY: readonly Buoc[] = [['ngo', 340, 260, 0], ['sangT1', 190, 10, -22], ['sangT2', 170, 10, -36], ['sangT1', 190, 10, -56], ['vay1', 200, 40, -62], ['vay2', 190, 20, -62], ['vay1', 190, 20, -62], ['vay2', 190, 20, -62], ['vay1', 190, 60, -62]];
/** Từ lúc quà rời xe tới lúc đứng sẵn. Phần còn lại của đường rơi thì đứng chờ. */
export const CHAY_DON: readonly Buoc[] = [['oa', 200, 170, -62], ['chay1', 170, 0, -42], ['chay2', 150, 0, -22], ['chay3', 150, 0, 0], ['canhP', 190, 50, 12], ['canhT', 210, 50, -9], ['san', 170, 0, 0]];
/** Khép tay: bắt đầu trước lúc hộp tới đúng chừng này. */
export const KHEP: Buoc = ['chup', 125, 400];
export const BAT_DUOC: readonly Buoc[] = [['nhun', 140, 140], ['sang', 260, 520], ['lay', 160, 20], ['nhay', 200, 50], ['xuong', 170, 30], ['nhay', 200, 50], ['xuong', 170, 40], ['omMoi', 300, 1900]];
/** Lúc ôm quà chờ: lặp mãi, phần lớn là đứng yên. */
export const CHO: readonly Buoc[] = [['om', 420, 2300], ['omNham', 0, 140], ['om', 0, 1500], ['nghe', 420, 380], ['lac1', 140, 20], ['lac2', 140, 20], ['lac1', 140, 20], ['lac2', 140, 20], ['nghe', 200, 700], ['omMoi', 380, 2400], ['om', 380, 2100], ['omNham', 0, 140]];
export const MO_NAP: readonly Buoc[] = [['nen', 190, 110], ['bat', 130, 420], ['ngam', 300, 300], ['lay', 160, 10], ['nhay', 200, 60], ['xuong', 170, 30], ['nhay', 200, 60], ['xuong', 170, 60], ['ngam2', 320, 700], ['ngam', 380, 700]];
export const CAT_DI: readonly Buoc[] = [['om', 200, 100], ['dat', 520, 260]];
export const dai = (ds: readonly Buoc[]) => ds.reduce((a, b) => a + b[1] + b[2], 0);
export const giuaTay = (t: TenDang): [number, number] => { const { tT, tP } = DQ[t]; return [(tT[0] + tP[0]) / 2, (tT[1] + tP[1]) / 2]; };
