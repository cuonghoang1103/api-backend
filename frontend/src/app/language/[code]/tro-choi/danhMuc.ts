import type { MoTaGame } from './Chung';

/** Trò đã có nguyên mẫu web. Mã + luật điểm của `cau-chu` khớp `GAME_CTL` máy chủ và `CauChuCTL.moTa` bên iOS. */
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
  cachHien: [
    { ma: 'nghia', ten: 'Ảnh + nghĩa → câu chữ Nhật', moTa: 'Đề hiện ảnh và nghĩa, đọc to từ. Cá mang chữ Nhật.' },
    { ma: 'chu', ten: 'Chữ Nhật → câu nghĩa', moTa: 'Đề hiện chữ Nhật (không đọc). Cá mang nghĩa tiếng Việt.' },
    { ma: 'nghe', ten: 'Chỉ nghe → câu nghĩa', moTa: 'Đề không hiện chữ, chỉ đọc to. Cá mang nghĩa tiếng Việt.' },
  ],
  soTuToiThieu: 8,
  // Nhãn cá phải vừa thân cá: bỏ câu chào dài.
  // Bỏ mẫu có 〜 (その〜, 〜階…): nghĩa kiểu "cái ~ đó" dễ nhầm với それ ⇒ không công bằng khi câu nhanh.
  locDe: (de) => de.filter((m) => m.chu.length <= 8 && !/[。、？〜～]/.test(m.chu)),
  macDinh: { bai: [1, 2, 3], cheDo: '60-giay', cachHien: 'nghia', kana: true },
  coMayChu: true,
};

/** Trò MỚI (chưa có bên iOS, chưa khai ở máy chủ ⇒ điểm chỉ lưu trên máy). */
export const GAME_TAI_THINH: MoTaGame = {
  ma: 'tai-thinh',
  ten: 'Gấu Tai Thính',
  khauHieu: 'Nghe một từ — chạm đúng bức ảnh. Không tiếng Việt chen giữa: tai nối thẳng âm với hình.',
  mau: ['#ff7a45', '#e2553f'],
  huongDan: [
    ['🔊', 'Gấu đọc một từ. Chạm bức ảnh đúng nghĩa (phím 1–4, phím cách để nghe lại).'],
    ['🪜', 'Từ mới: nghe + thấy chữ. Từ đang nhớ: chỉ nghe. Từ nhớ khá: nhìn ảnh tự chọn chữ Nhật.'],
    ['🏮', 'Mỗi từ đúng thắp một đèn lồng. Sai ⇒ từ quay lại sau 3 câu, phải đúng mới thắp (đèn vàng).'],
    ['⚡', 'Mỗi câu 10 điểm · combo ×2 (tối đa +10) · đáp trong 3 giây +5.'],
  ],
  cheDo: [
    { ma: 'vuot-chang', ten: 'Ôn 12 từ', moTa: 'Không tính giờ. Thắp đủ 12 đèn lồng là xong — khoảng 2 phút.' },
    { ma: '60-giay', ten: '60 giây', moTa: 'Một phút, nghe và chạm càng nhiều càng tốt.' },
  ],
  cachHien: [
    { ma: 'chu-doc', ten: 'Tự động theo sổ nhớ', moTa: 'Khuyên dùng — mỗi từ ra đúng bậc khó hợp với mức bạn đang nhớ.' },
    { ma: 'nghe', ten: 'Chỉ nghe → chọn ảnh', moTa: 'Luyện tai thuần: không hiện chữ.' },
    { ma: 'chu', ten: 'Nhìn ảnh → chọn chữ', moTa: 'Tự gọi tên: thấy ảnh, chọn đúng chữ Nhật.' },
  ],
  soTuToiThieu: 8,
  // Trò chọn ẢNH: bỏ mẫu trừu tượng có 〜 (ảnh không tả nổi) và câu chào dài.
  locDe: (de) => de.filter((m) => m.chu.length <= 10 && !/[。？〜～]/.test(m.chu)),
  macDinh: { bai: [1, 2, 3], cheDo: 'vuot-chang', cachHien: 'chu-doc', kana: true },
  coMayChu: false,
};
