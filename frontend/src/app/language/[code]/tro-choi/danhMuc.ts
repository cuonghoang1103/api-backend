import type { MoTaGame } from './Chung';
import { TEN_CHU, type CauDoiDap, type MucCoKhoa, type MucTroChoi, type NnGame } from './khung';

const laTu = (de: MucCoKhoa[]) => de as MucTroChoi[];

/** Gấu Câu Chữ — mã + luật điểm khớp `GAME_CTL['cau-chu']` máy chủ và `CauChuCTL.moTa` bên iOS. */
export const GAME_CAU_CHU: MoTaGame = {
  ma: 'cau-chu',
  ten: 'Gấu Câu Chữ',
  khauHieu: 'Cá mang chữ bơi dưới hồ — nghe đề, thả câu đúng con cá. Câu nhanh, câu liền tay, đừng nhầm cá!',
  mau: ['#2fa3d6', '#1c63c9'],
  huongDan: [
    ['🎣', 'Chạm con cá mang đáp án đúng — lưỡi câu lao tới giật cá lên giỏ.'],
    ['⚡', 'Mỗi câu 10 điểm · combo ×2 (tối đa +10) · câu nhanh +5 · cá vàng (từ khó) +15.'],
    ['♥', 'Vượt chặng: nhầm cá hoặc để cá chán mồi là mất tim. Qua chặng k thưởng 20×k, cứ 3 chặng hồi 1 tim.'],
    ['🧠', 'Từ sai quay lại sau 3 câu, và ván sau ra trước (sổ nhớ dùng chung mọi trò).'],
  ],
  cheDo: [
    { ma: '60-giay', ten: '60 giây', moTa: 'Một phút, câu được bao nhiêu cá thì câu. Cá bơi nhanh dần.' },
    { ma: 'vuot-chang', ten: 'Vượt chặng', moTa: 'Ba tim. Mỗi chặng nhiều cá hơn, ít giờ hơn.' },
  ],
  cachHien: (nn: NnGame) => [
    { ma: 'nghia', ten: `Ảnh + nghĩa → câu ${TEN_CHU[nn]}`, moTa: `Đề hiện ảnh và nghĩa, đọc to từ. Cá mang ${TEN_CHU[nn]}.` },
    { ma: 'chu', ten: `${TEN_CHU[nn][0]!.toUpperCase()}${TEN_CHU[nn].slice(1)} → câu nghĩa`, moTa: `Đề hiện ${TEN_CHU[nn]} (không đọc). Cá mang nghĩa tiếng Việt.` },
    { ma: 'nghe', ten: 'Chỉ nghe → câu nghĩa', moTa: 'Đề không hiện chữ, chỉ đọc to. Cá mang nghĩa tiếng Việt.' },
  ],
  soTuToiThieu: 8,
  loaiDe: 'tu',
  // Nhãn cá phải vừa thân cá: bỏ câu chào dài. Bỏ mẫu có 〜 (その〜, 〜階…): nghĩa kiểu "cái ~ đó" dễ nhầm với それ.
  locDe: (de, nn) => laTu(de).filter((m) => m.chu.length <= (nn === 'en' ? 16 : 8) && !/[。、？〜～]/.test(m.chu)),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3'] : [], cheDo: '60-giay', cachHien: 'nghia', kana: true }),
  coMayChu: true,
  donVi: 'từ',
};

/** Gấu Tai Thính — trò MỚI (iOS dựng theo docs/ctl-parity.md); `GAME_CTL['tai-thinh']` = 25 điểm/câu. */
export const GAME_TAI_THINH: MoTaGame = {
  ma: 'tai-thinh',
  ten: 'Gấu Tai Thính',
  khauHieu: 'Nghe một từ — chạm đúng bức ảnh. Không tiếng Việt chen giữa: tai nối thẳng âm với hình.',
  mau: ['#ff7a45', '#e2553f'],
  huongDan: [
    ['🔊', 'Gấu đọc một từ. Chạm bức ảnh đúng nghĩa (phím 1–4, phím cách để nghe lại).'],
    ['🪜', 'Từ mới: nghe + thấy chữ. Từ đang nhớ: chỉ nghe. Từ nhớ khá: nhìn ảnh tự chọn chữ.'],
    ['🏮', 'Mỗi từ đúng thắp một đèn lồng. Sai ⇒ từ quay lại sau 3 câu, phải đúng mới thắp (đèn vàng).'],
    ['⚡', 'Mỗi câu 10 điểm · combo ×2 (tối đa +10) · đáp trong 3 giây +5.'],
  ],
  cheDo: [
    { ma: 'vuot-chang', ten: 'Ôn 12 từ', moTa: 'Không tính giờ. Thắp đủ 12 đèn lồng là xong — khoảng 2 phút.' },
    { ma: '60-giay', ten: '60 giây', moTa: 'Một phút, nghe và chạm càng nhiều càng tốt.' },
  ],
  cachHien: (nn) => [
    { ma: 'chu-doc', ten: 'Tự động theo sổ nhớ', moTa: 'Khuyên dùng — mỗi từ ra đúng bậc khó hợp với mức bạn đang nhớ.' },
    { ma: 'nghe', ten: 'Chỉ nghe → chọn ảnh', moTa: 'Luyện tai thuần: không hiện chữ.' },
    { ma: 'chu', ten: 'Nhìn ảnh → chọn chữ', moTa: `Tự gọi tên: thấy ảnh, chọn đúng ${TEN_CHU[nn]}.` },
  ],
  soTuToiThieu: 8,
  loaiDe: 'tu',
  // Trò chọn ẢNH: chỉ từ có ảnh không lộ đáp án + không trừu tượng (loai-anh.json), bỏ mẫu 〜 và câu dài.
  locDe: (de, nn) => laTu(de).filter((m) => m.chonAnh && m.chu.length <= (nn === 'en' ? 20 : 10) && !/[。？〜～]/.test(m.chu)),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3'] : [], cheDo: 'vuot-chang', cachHien: 'chu-doc', kana: true }),
  coMayChu: true,
  donVi: 'từ',
};

/** Gấu Đối Đáp — trò MỚI: bạn hỏi → chọn câu đáp / dạng ngữ pháp đúng trước khi hết giờ. `GAME_CTL['doi-dap']` = 30. */
export const GAME_DOI_DAP: MoTaGame = {
  ma: 'doi-dap',
  ten: 'Gấu Đối Đáp',
  khauHieu: 'Bạn hỏi một câu — vài giây để chọn câu đáp đúng. Phản xạ hội thoại và ngữ pháp trong ngữ cảnh.',
  mau: ['#2bb38a', '#167a6b'],
  huongDan: [
    ['💬', 'Bạn bên kia nói (có giọng đọc). Chạm bong bóng đáp đúng (phím 1–4, phím cách để nghe lại).'],
    ['⏳', 'Vòng giờ chạy quanh bong bóng. Đáp trong nửa giờ đầu +5 điểm.'],
    ['📖', 'Sai hay hết giờ ⇒ hiện câu đúng + vì sao, Gấu đọc lại — nói to theo một lần. Câu đó quay lại sau 3 câu.'],
    ['⚡', 'Mỗi câu 10 điểm · combo ×2 (tối đa +10). Vượt chặng: 3 tim, mỗi chặng ít giờ hơn.'],
  ],
  cheDo: [
    { ma: 'vuot-chang', ten: 'Vượt chặng', moTa: 'Ba tim. Mỗi chặng 5 câu, giờ mỗi câu ngắn dần.' },
    { ma: '60-giay', ten: '60 giây', moTa: 'Một phút, đáp càng nhiều càng tốt.' },
  ],
  cachHien: (nn) => (nn === 'ja'
    ? [
      { ma: 'hoi-dap', ten: 'Hỏi – đáp', moTa: 'Bạn Nhật nói một câu (có giọng) — chọn câu đáp tự nhiên. Đúng dạng thi nói hỏi–đáp.' },
      { ma: 'ngu-phap', ten: 'Mọi câu ngữ pháp', moTa: 'Thêm câu chọn trợ từ, chia động từ, chọn từ — luyện ngữ pháp tốc độ.' },
    ]
    : [{ ma: 'ngu-phap', ten: 'Ngữ pháp tốc độ', moTa: 'Câu trắc nghiệm của thư viện ngữ pháp — chọn dạng đúng điền chỗ trống.' }]),
  soTuToiThieu: 8,
  loaiDe: 'cau',
  locDe: (de, _nn, lc) => (lc.cachHien === 'hoi-dap' ? (de as CauDoiDap[]).filter((c) => c.hd) : de),
  macDinh: (nn) => ({ bo: nn === 'ja' ? ['dk1', 'dk2', 'dk3', 'dk4'] : nn === 'zh' ? ['cap:HSK1'] : ['cap:A1'], cheDo: 'vuot-chang', cachHien: nn === 'ja' ? 'hoi-dap' : 'ngu-phap', kana: true }),
  coMayChu: true,
  donVi: 'câu',
};

export const TAT_CA_GAME = [GAME_CAU_CHU, GAME_TAI_THINH, GAME_DOI_DAP];
