import type { MoTaGame } from './Chung';
import { TEN_CHU, type CauDoiDap, type MucCoKhoa, type MucTroChoi, type NnGame } from './khung';
import { CHU, type Lg } from './chu';

const laTu = (de: MucCoKhoa[]) => de as MucTroChoi[];

/** Gấu Câu Chữ — mã + luật điểm khớp `GAME_CTL['cau-chu']` máy chủ và `CauChuCTL.moTa` bên iOS. */
const taoCauChu = (lg: Lg): MoTaGame => ({
  ma: 'cau-chu',
  ten: CHU[lg].ccTen,
  khauHieu: CHU[lg].ccKhau,
  mau: ['#2fa3d6', '#1c63c9'],
  huongDan: [
    ['🎣', CHU[lg].cc1],
    ['⚡', CHU[lg].cc2],
    ['♥', CHU[lg].cc3],
    ['🧠', CHU[lg].cc4],
  ],
  cheDo: [
    { ma: '60-giay', ten: CHU[lg].giay60, moTa: CHU[lg].cc60 },
    { ma: 'vuot-chang', ten: CHU[lg].vuotChang, moTa: CHU[lg].ccVuot },
  ],
  cachHien: (nn: NnGame) => [
    { ma: 'nghia', ten: CHU[lg].cachNghia(TEN_CHU(lg)[nn]), moTa: CHU[lg].cachNghiaMo(TEN_CHU(lg)[nn]) },
    { ma: 'chu', ten: CHU[lg].cachChu(TEN_CHU(lg)[nn][0]!.toUpperCase(), TEN_CHU(lg)[nn].slice(1)), moTa: CHU[lg].cachChuMo(TEN_CHU(lg)[nn]) },
    { ma: 'nghe', ten: CHU[lg].cachNghe, moTa: CHU[lg].cachNgheMo },
  ],
  soTuToiThieu: 8,
  loaiDe: 'tu',
  // Nhãn cá phải vừa thân cá: bỏ câu chào dài. Bỏ mẫu có 〜 (その〜, 〜階…): nghĩa kiểu "cái ~ đó" dễ nhầm với それ.
  locDe: (de, nn) => laTu(de).filter((m) => m.chu.length <= (nn === 'en' ? 16 : 8) && !/[。、？〜～]/.test(m.chu)),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3'] : [], cheDo: '60-giay', cachHien: 'nghia', kana: true }),
  coMayChu: true,
  donVi: CHU[lg].donViTu,
});

/** Gấu Tai Thính — trò MỚI (iOS dựng theo docs/ctl-parity.md); `GAME_CTL['tai-thinh']` = 25 điểm/câu. */
const taoTaiThinh = (lg: Lg): MoTaGame => ({
  ma: 'tai-thinh',
  ten: CHU[lg].ttTen,
  khauHieu: CHU[lg].ttKhau,
  mau: ['#ff7a45', '#e2553f'],
  huongDan: [
    ['🔊', CHU[lg].tt1],
    ['🪜', CHU[lg].tt2],
    ['🏮', CHU[lg].tt3],
    ['⚡', CHU[lg].tt4],
  ],
  cheDo: [
    { ma: 'vuot-chang', ten: CHU[lg].on12, moTa: CHU[lg].on12Mo },
    { ma: '60-giay', ten: CHU[lg].giay60, moTa: CHU[lg].tt60 },
  ],
  cachHien: (nn) => [
    { ma: 'chu-doc', ten: CHU[lg].tuDong, moTa: CHU[lg].tuDongMo },
    { ma: 'nghe', ten: CHU[lg].chiNghe, moTa: CHU[lg].chiNgheMo },
    { ma: 'chu', ten: CHU[lg].nhinAnh, moTa: CHU[lg].nhinAnhMo(TEN_CHU(lg)[nn]) },
  ],
  soTuToiThieu: 8,
  loaiDe: 'tu',
  // Trò chọn ẢNH: chỉ từ có ảnh không lộ đáp án + không trừu tượng (loai-anh.json), bỏ mẫu 〜 và câu dài.
  locDe: (de, nn) => laTu(de).filter((m) => m.chonAnh && m.chu.length <= (nn === 'en' ? 20 : 10) && !/[。？〜～]/.test(m.chu)),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3'] : [], cheDo: 'vuot-chang', cachHien: 'chu-doc', kana: true }),
  coMayChu: true,
  donVi: CHU[lg].donViTu,
});

/** Gấu Đối Đáp — trò MỚI: bạn hỏi → chọn câu đáp / dạng ngữ pháp đúng trước khi hết giờ. `GAME_CTL['doi-dap']` = 30. */
const taoDoiDap = (lg: Lg): MoTaGame => ({
  ma: 'doi-dap',
  ten: CHU[lg].ddTen,
  khauHieu: CHU[lg].ddKhau,
  mau: ['#2bb38a', '#167a6b'],
  huongDan: [
    ['💬', CHU[lg].dd1],
    ['⏳', CHU[lg].dd2],
    ['📖', CHU[lg].dd3],
    ['⚡', CHU[lg].dd4],
  ],
  cheDo: [
    { ma: 'vuot-chang', ten: CHU[lg].vuotChang, moTa: CHU[lg].ddVuot },
    { ma: '60-giay', ten: CHU[lg].giay60, moTa: CHU[lg].dd60 },
  ],
  cachHien: (nn) => (nn === 'ja'
    ? [
      { ma: 'hoi-dap', ten: CHU[lg].hoiDap, moTa: CHU[lg].hoiDapMo },
      { ma: 'ngu-phap', ten: CHU[lg].moiNguPhap, moTa: CHU[lg].moiNguPhapMo },
    ]
    : [{ ma: 'ngu-phap', ten: CHU[lg].nguPhapTocDo, moTa: CHU[lg].nguPhapTocDoMo }]),
  soTuToiThieu: 8,
  loaiDe: 'cau',
  locDe: (de, _nn, lc) => (lc.cachHien === 'hoi-dap' ? (de as CauDoiDap[]).filter((c) => c.hd) : de),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3', 'dk4'] : nn === 'zh' ? ['cap:HSK1'] : ['cap:A1'], cheDo: 'vuot-chang', cachHien: nn === 'ja' ? 'hoi-dap' : 'ngu-phap', kana: true }),
  coMayChu: true,
  donVi: CHU[lg].donViCau,
});

/** Dựng sẵn hai thứ tiếng: mô tả trò giữ nguyên danh tính giữa các lần vẽ (sảnh dùng nó làm phụ thuộc của effect). */
const hai = (tao: (lg: Lg) => MoTaGame): Record<Lg, MoTaGame> => ({ vi: tao('vi'), en: tao('en') });
export const GAME_CAU_CHU = hai(taoCauChu);
export const GAME_TAI_THINH = hai(taoTaiThinh);
export const GAME_DOI_DAP = hai(taoDoiDap);
