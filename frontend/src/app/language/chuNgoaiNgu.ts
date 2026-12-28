/** Chữ của trang /language, hai thứ tiếng. */
export const CHU = {
  vi: {
    h1: 'Học ngoại ngữ',
    chonTiem: 'Bấm một tiệm rồi chọn mục tiêu học.', chonMuc: 'Chọn điều bạn muốn học ở danh sách dưới đây.',
    dangHoc: (t: string, bai: number, due: number) => `Bạn đang học ${t}${bai ? `, đã xong ${bai} bài` : ''}${due ? `, có ${due} thẻ cần ôn hôm nay` : ''}.`,
    tiep: (t: string, k?: string) => `Học tiếp ${t}${k ? `: ${k}` : ''}`, hoiMucTieu: 'Bạn muốn học gì?', doiMucTieu: 'Đổi mục tiêu', doiKhoa: 'Đổi khoá', boQua: 'Bỏ qua câu hỏi', cacMucTieu: 'Các khoá', dangHocKhoa: 'Đang học', on: (n: number) => `Ôn ${n} thẻ`,
    danhSach: 'Danh sách', sang: 'Trời sáng', toi: 'Trời tối',
    cacKhoa: 'Chọn khoá học', vaoTiep: 'Học tiếp', hocGi: { en: 'Giao tiếp, IELTS, IT', ja: 'Nói, bảng chữ, JLPT', zh: 'Nói, viết chữ, HSK' }, daHoc: (n: number) => (n ? `Đã học ${n}\u00a0bài` : 'Chưa học bài\u00a0nào'), canOn: (n: number) => `${n}\u00a0thẻ cần\u00a0ôn`,
    luyen: (t: string) => `Luyện thêm ${t}`, luyenMo: 'Đổi ngôn ngữ ở đây, rồi chọn một món trên quầy.', bamRobot: 'Nghe CuongMini nói một câu', pro: 'Gói Pro',
    tuNgay: 'Từ của ngày', hocTu: 'Học từ vựng', sapMo: 'Sắp mở cửa',
    dsTen: 'Tất cả trang học', dsMo: 'Mọi thứ ở trang này, viết thành chữ.', tuVung: (n: string) => `${n} từ`, muc: (n: string) => `${n} mục`, sapCo: 'sắp có',
    loi: 'Chưa tải được tiến độ. Bạn vẫn vào học được bình thường.', dangNhap: 'Đăng nhập để tiến độ theo bạn sang máy khác.',
    nguon: 'Cửa tiệm và đồ vật tự dựng bằng Blender. Vân gỗ: Poly Haven (CC0). Giọng tiếng Anh của CuongMini do máy đọc: Chatterbox (MIT). Phông Archivo, Ma Shan Zheng (OFL).',
  },
  en: {
    h1: 'Learn a language',
    chonTiem: 'Pick a shop, then choose what you want to learn.', chonMuc: 'Choose what you want to learn from the list below.',
    dangHoc: (t: string, bai: number, due: number) => `You are learning ${t}${bai ? `, ${bai} lesson${bai > 1 ? 's' : ''} done` : ''}${due ? `, ${due} card${due > 1 ? 's' : ''} to review today` : ''}.`,
    tiep: (t: string, k?: string) => `Continue ${t}${k ? `: ${k}` : ''}`, hoiMucTieu: 'What is your goal?', doiMucTieu: 'Change goal', doiKhoa: 'Switch course', boQua: 'Skip this question', cacMucTieu: 'Courses', dangHocKhoa: 'Learning now', on: (n: number) => `Review ${n} card${n > 1 ? 's' : ''}`,
    danhSach: 'List', sang: 'Daylight', toi: 'Night',
    cacKhoa: 'Choose a course', vaoTiep: 'Continue', hocGi: { en: 'Speaking, IELTS, IT', ja: 'Speaking, kana, JLPT', zh: 'Speaking, writing, HSK' }, daHoc: (n: number) => (n ? `${n} lesson${n > 1 ? 's' : ''} done` : 'Not started yet'), canOn: (n: number) => `${n} card${n > 1 ? 's' : ''} to review`,
    luyen: (t: string) => `More ${t} practice`, luyenMo: 'Switch language here, then pick something from the counter.', bamRobot: 'Hear CuongMini say something', pro: 'Pro plan',
    tuNgay: 'Word of the day', hocTu: 'Vocabulary', sapMo: 'Opening soon',
    dsTen: 'All study pages', dsMo: 'Everything on this page, in plain text.', tuVung: (n: string) => `${n} words`, muc: (n: string) => `${n} items`, sapCo: 'coming soon',
    loi: 'Your progress did not load. You can still study as usual.', dangNhap: 'Log in to keep your progress on every device.',
    nguon: 'Shops and objects made by us in Blender. Wood texture: Poly Haven (CC0). CuongMini’s English voice is computer-made: Chatterbox (MIT). Fonts: Archivo, Ma Shan Zheng (OFL).',
  },
} as const;
export type ChuNN = (typeof CHU)['vi' | 'en'];
