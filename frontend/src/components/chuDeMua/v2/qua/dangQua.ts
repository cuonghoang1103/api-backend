/**
 * Dáng và nhịp của cảnh "ông Noel tặng quà" (24/12/2026). Chỉ có số liệu, có test (quaNoel.test.ts). Hệ toạ độ và ý nghĩa từng số xem cuongmini/dang.ts.
 * Lúc chạy, hai tay KHÔNG vung: chủ web từng chê tay "ngoảy ngoảy đáng sợ". Tay chìa sẵn ra phía trước để đón, chỉ có chân bước ngắn.
 */
import { TRANG_THAI, type Dang } from '../../../cuongmini/dang';

const d = (o: Partial<Dang>): Dang => ({ ...TRANG_THAI.thuong, ...o });
/** Đón quà ở bên phải, thân hơi ngả ra sau, mặt ngước lên. */
const don = { r: 1, hy: -1, hx: -7, hr: -10, q: 0.52, lx: 3, ly: -5, tT: [112, 131], tP: [153, 104], eT: 1.3, eP: 1.1, sau: 'P', mat: 'mo', mieng: 'o' } as const;
const om = { tT: [59, 135], tP: [109, 135], eT: 1.1, eP: 1.1 } as const;
export const DQ = {
  dung: d({}),
  /** thấy ông Noel ở trên, phía trái */ ngo: d({ tP: [114, 134], r: -2, hy: -2, hr: 6, q: -0.4, lx: -3, ly: -5, tT: [38, 130], mat: 'mo', mieng: 'nho' }),
  /* bước sang trái hai bước, tay trái giơ lên chào sẵn */
  sangT1: d({ tP: [114, 134], y: -2, r: -5, hy: -2, hr: 7, q: -0.45, lx: -3, ly: -5, tT: [23, 92], eT: 0.6, cT: [62, 140, -8], cP: [96, 145, 0], mat: 'mo', mieng: 'cuoi' }),
  sangT2: d({ tP: [114, 134], y: 0, r: -4, hy: -2, hr: 7, q: -0.45, lx: -3, ly: -5, tT: [20, 88], eT: 0.6, cT: [66, 145, 0], cP: [90, 141, 8], mat: 'mo', mieng: 'cuoi' }),
  vay1: d({ tP: [114, 134], y: -1, r: -4, hy: -2, hr: 8, q: -0.4, lx: -2, ly: -5, tT: [16, 94], eT: 0.6, mat: 'cuoi', mieng: 'to' }),
  vay2: d({ tP: [114, 134], y: -1, r: -4, hy: -2, hr: 6, q: -0.4, lx: -2, ly: -5, tT: [27, 84], eT: 0.6, mat: 'cuoi', mieng: 'to' }),
  /** quà vừa rời tay ông Noel */ oa: d({ y: -5, s: 1.02, hy: -2, hr: 3, q: -0.15, lx: -1, ly: -6, tT: [32, 106], tP: [136, 106], eT: 0.6, eP: 0.6, cT: [68, 141, 6], cP: [100, 141, -6], mat: 'ngac', mieng: 'o' }),
  /* chạy sang phải: bốn bước ngắn, tay giữ nguyên phía trước */
  chay1: d({ ...don, y: -3, r: 7, hr: -6, q: 0.5, tT: [108, 131], tP: [147, 107], cT: [74, 141, 12], cP: [104, 144, -6] }),
  chay2: d({ ...don, y: 0, r: 7, hr: -6, q: 0.52, tT: [108, 131], tP: [147, 107], cT: [98, 145, 0], cP: [78, 142, 12] }),
  chay3: d({ ...don, y: -3, r: 7, hr: -6, q: 0.52, tT: [108, 131], tP: [147, 107], cT: [76, 141, 12], cP: [104, 144, -6] }),
  /** chờ quà: gối hơi chùng, tay chìa cao */ san: d({ ...don, y: 1, s: 0.98, cT: [70, 145, 0], cP: [102, 145, 0] }),
  nhap: d({ ...don, y: 4, s: 0.95, tT: [111, 134], tP: [152, 108], cT: [69, 146, 0], cP: [103, 146, 0] }),
  /** quà vừa chạm tay */ cham: d({ ...don, y: 2, s: 0.97, hr: -6, ly: -1, tT: [116, 128], tP: [156, 120], cT: [70, 145, 0], cP: [102, 145, 0] }),
  /** nhún xuống vì sức nặng */ nhun: d({ y: 8, s: 0.88, r: 6, hy: 2, hr: 2, q: 0.5, lx: 2, ly: 3, tT: [100, 139], tP: [144, 137], eT: 0.9, eP: 0.8, cT: [66, 146, 0], cP: [104, 146, 0], sau: 'P', mat: 'nheo', mieng: 'mim' }),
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
export const CHAY_DON: readonly Buoc[] = [['oa', 200, 200, -62], ['chay1', 170, 0, -46], ['chay2', 150, 0, -30], ['chay3', 150, 0, -14], ['san', 190, 0, 0], ['nhap', 140, 0, 0], ['san', 140, 0, 0]];
export const BAT_DUOC: readonly Buoc[] = [['cham', 60, 0], ['nhun', 130, 130], ['sang', 260, 520], ['lay', 160, 20], ['nhay', 200, 50], ['xuong', 170, 30], ['nhay', 200, 50], ['xuong', 170, 40], ['omMoi', 300, 1900]];
/** Lúc ôm quà chờ: lặp mãi, phần lớn là đứng yên. */
export const CHO: readonly Buoc[] = [['om', 420, 2300], ['omNham', 0, 140], ['om', 0, 1500], ['nghe', 420, 380], ['lac1', 150, 10], ['lac2', 160, 10], ['lac1', 160, 10], ['lac2', 160, 10], ['nghe', 200, 700], ['omMoi', 380, 2400], ['om', 380, 2100], ['omNham', 0, 140]];
export const MO_NAP: readonly Buoc[] = [['nen', 190, 110], ['bat', 130, 420], ['ngam', 300, 300], ['lay', 160, 10], ['nhay', 200, 60], ['xuong', 170, 30], ['nhay', 200, 60], ['xuong', 170, 60], ['ngam2', 320, 700], ['ngam', 380, 700]];
export const CAT_DI: readonly Buoc[] = [['om', 200, 100], ['dat', 520, 260]];
export const dai = (ds: readonly Buoc[]) => ds.reduce((a, b) => a + b[1] + b[2], 0);
export const giuaTay = (t: TenDang): [number, number] => { const { tT, tP } = DQ[t]; return [(tT[0] + tP[0]) / 2, (tT[1] + tP[1]) / 2]; };
