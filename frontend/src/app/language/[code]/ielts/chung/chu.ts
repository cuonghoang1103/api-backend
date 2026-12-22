/** Chữ giao diện hai thứ tiếng của thư mục này. VI là khuôn: EN thiếu hoặc thừa khoá thì tsc báo lỗi. */
export type Lg = 'vi' | 'en';

const vi = {
  tap2: 'Tập 2',
  tap3: 'Tập 3',
  tap4: 'Tập 4',
  tap5: 'Tập 5',
  soLoi: 'Sổ lỗi',
  chuNho: 'Chữ nhỏ hơn',
  chuTo: 'Chữ to hơn',
  kieuChu: 'Đổi kiểu chữ bài đọc (có chân / không chân)',
  sang: 'Giao diện sáng',
  toi: 'Giao diện tối',
  lyParaphrase: 'Bẫy paraphrase / đồng nghĩa',
  lySoTu: 'Không đọc kỹ yêu cầu số từ',
  lyChinhTa: 'Sai chính tả',
  lyNguPhap: 'Sai ngữ pháp (số ít/nhiều, dạng từ)',
  lyNotGiven: 'Nhầm NOT GIVEN với FALSE/NO',
  lyDocLuot: 'Đọc lướt sót ý / sai vị trí',
  lyNgheSot: 'Nghe sót / không theo kịp',
  lyKhongBietTu: 'Không biết từ',
  lyHetGio: 'Hết giờ / bỏ trống',
  lyKhac: 'Lý do khác',
  tuVung: 'Từ vựng',
};

const en: typeof vi = {
  tap2: 'Book 2',
  tap3: 'Book 3',
  tap4: 'Book 4',
  tap5: 'Book 5',
  soLoi: 'Error log',
  chuNho: 'Smaller text',
  chuTo: 'Larger text',
  kieuChu: 'Switch reading font (serif / sans-serif)',
  sang: 'Light theme',
  toi: 'Dark theme',
  lyParaphrase: 'Fell for a paraphrase or synonym',
  lySoTu: 'Missed the word limit',
  lyChinhTa: 'Spelling mistake',
  lyNguPhap: 'Grammar (singular/plural, word form)',
  lyNotGiven: 'Confused NOT GIVEN with FALSE/NO',
  lyDocLuot: 'Skimmed past the idea / wrong place',
  lyNgheSot: 'Missed it / could not keep up',
  lyKhongBietTu: 'Unknown word',
  lyHetGio: 'Ran out of time / left blank',
  lyKhac: 'Other reason',
  tuVung: 'Vocabulary',
};

export const CHU: Record<Lg, typeof vi> = { vi, en };
