/** Chữ giao diện hai thứ tiếng của thư mục này. VI là khuôn: EN thiếu hoặc thừa khoá thì tsc báo lỗi. */
export type Lg = 'vi' | 'en';

const vi = {
  chiCoAnh: 'IELTS chỉ có ở mục Tiếng Anh.',
  mo: 'Mở',
};

const en: typeof vi = {
  chiCoAnh: 'IELTS is only available under English.',
  mo: 'Open',
};

export const CHU: Record<Lg, typeof vi> = { vi, en };
