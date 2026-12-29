/**
 * Mọi lối vào học của từng ngôn ngữ, ngoài khoá chính. Dùng cho các quầy dưới con phố (vật thật, `hinh`) và cho "Danh sách"
 * (chữ thường, đủ mọi trang). Thêm một trang học: thêm ở đây là hiện ở cả hai nơi. Tệp thuần, có test (doNghe.test.ts).
 */
import type { MaTieng } from '@/lib/tienDoBaKhoa';

export type Hinh = 'the' | 'dai' | 'so' | 'dien' | 'choi' | 'thi' | 'but' | 'cap' | 'abc' | 'cau' | 'coc' | 'thu' | 'sach';
type Hai = { vi: string; en: string };
export type DoNghe = {
  href: string; ten: Hai; mo: Hai;
  /** Có hình ⇒ bày trên quầy; không ⇒ chỉ ở Danh sách. */
  hinh?: Hinh;
  /** Cần gói Pro. */
  pro?: boolean;
  /** Tên cột trong `counts` của máy chủ, để ghi số mục thật (0 ⇒ "sắp có"). */
  dem?: 'alphabet' | 'words' | 'grammar' | 'listening' | 'conversation' | 'reading' | 'qna';
};
const h = (vi: string, en: string): Hai => ({ vi, en });

const CHUNG = (c: MaTieng): DoNghe[] => [
  { href: `/language/${c}/hoc-tu-vung`, hinh: 'the', ten: h('Học từ vựng', 'Vocabulary'), mo: c === 'en' ? h('Theo ngày, chủ đề, chuyên ngành', 'By day, topic or field') : h('Theo cấp, theo chủ đề', 'By level or topic') },
  { href: `/language/${c}/podcast`, hinh: 'dai', ten: h('Podcast', 'Podcasts'), mo: h('Nghe từng câu, chạm từ để tra', 'Line by line, tap a word to look it up') },
  { href: `/language/notebook?code=${c}`, hinh: 'so', ten: h('Sổ tay', 'Notebook'), mo: h('Từ và câu bạn đã lưu', 'Words and sentences you saved') },
  { href: `/language/${c}/tro-choi`, hinh: 'choi', ten: h('Trò chơi', 'Games'), mo: h('Câu Chữ, Tai Thính, Đối Đáp', 'Three quick word games') },
  { href: `/language/${c}/roleplay`, hinh: 'dien', pro: true, ten: h('Luyện nói', 'Speaking'), mo: h('Nhập vai, trò chuyện với AI', 'Role-play with AI') },
];
const NGANH = (c: MaTieng): DoNghe => ({ href: `/language/${c}/so-chuyen-nganh`, hinh: 'cap', ten: h('Từ chuyên ngành', 'Work vocabulary'), mo: c === 'en' ? h('Theo môn học và theo nghề', 'By university course and job') : h('Theo nghề, cho người đi làm', 'By job') });

const RIENG: Record<MaTieng, DoNghe[]> = {
  en: [
    { href: '/language/en/ielts/thi-may', hinh: 'thi', ten: h('Thi thử', 'Mock tests'), mo: h('Đề IELTS trên máy, có tính giờ', 'IELTS on computer, timed') },
    { href: '/language/en/de-thi', hinh: 'sach', ten: h('Bài xếp lớp', 'Placement test'), mo: h('Xem mình đang ở mức A1 đến B2', 'Find your level, A1 to B2') },
    { href: '/language/en/nen-tang', hinh: 'abc', ten: h('Bắt đầu từ số 0', 'Start from zero'), mo: h('28 ngày cho người chưa biết gì', '28 days for complete beginners') },
    { href: '/language/en/bac-cau', ten: h('Bắc cầu nghe nói', 'A1 to A2 bridge'), mo: h('20 ngày, từ câu đơn tới bài nói 2 phút', '20 days, from single sentences to a two-minute talk') },
    { href: '/language/en/vlog', ten: h('Quay vlog, dạy khoá', 'Vlog and teach'), mo: h('12 ngày, từ lời mở video tới bài dạy 3 phút', '12 days, from a video opening to a three-minute lesson') },
    { href: '/language/en/lenh-hop', ten: h('Ra lệnh và họp', 'Commands and meetings'), mo: h('8 ngày, từ lệnh cho trợ lý tới chốt việc trong họp', '8 days, from assistant commands to closing a meeting') },
    { href: '/language/en/kiem-tra-noi', ten: h('Kiểm tra nói', 'Speaking check'), mo: h('Ba bài A2, B1, B2, tự thu âm và tự chấm', 'Three tests, A2 to B2: record and score yourself') },
    { href: '/language/en/cau-nen', hinh: 'cau', ten: h('1000 câu nền', '1000 core sentences'), mo: h('30 ngày, dịch hai chiều', '30 days, both directions') },
    { href: '/language/en/giao-tiep', hinh: 'coc', ten: h('Giao tiếp', 'Conversation'), mo: h('30 ngày hội thoại đời thường', '30 days of everyday talk') },
    { href: '/language/en/nhan-xet-tuan', hinh: 'thu', ten: h('Nhận xét tuần', 'Weekly review'), mo: h('Điểm yếu và kế hoạch tuần sau', 'Weak spots and a plan') },
    NGANH('en'),
  ],
  ja: [
    { href: '/language/ja/de-thi', hinh: 'thi', ten: h('Thi thử', 'Mock tests'), mo: h('Đề JLPT N5 đến N3, bài xếp lớp', 'JLPT N5 to N3, placement test') },
    { href: '/language/ja/alphabet', hinh: 'abc', dem: 'alphabet', ten: h('Bảng chữ cái', 'Kana'), mo: h('Hiragana, katakana', 'Hiragana and katakana') },
    { href: '/language/ja/hanzi', hinh: 'but', ten: h('Viết chữ Hán', 'Write kanji'), mo: h('Nét mẫu, tô theo, tự viết', 'See, trace, then write') },
    { href: '/language/ja/jp', hinh: 'sach', ten: h('Khoá JLPT tự học', 'JLPT self-study'), mo: h('Từ con số 0, cấp N5', 'From zero, N5') },
    NGANH('ja'),
  ],
  zh: [
    { href: '/language/zh/de-thi', hinh: 'thi', ten: h('Thi thử', 'Mock tests'), mo: h('Đề HSK 1 đến 5, HSKK, bài xếp lớp', 'HSK 1 to 5, HSKK, placement test') },
    { href: '/language/zh/viet-chu', hinh: 'but', ten: h('Viết chữ', 'Write characters'), mo: h('Từng nét, đủ HSK 1 đến 9', 'Stroke by stroke, HSK 1 to 9') },
    { href: '/language/zh/han-viet', hinh: 'sach', ten: h('Cầu Hán Việt', 'Sino-Vietnamese'), mo: h('Đoán nghĩa từ âm Hán Việt', 'Guess meaning from Vietnamese') },
    { href: '/language/zh/alphabet', hinh: 'abc', dem: 'alphabet', ten: h('Pinyin', 'Pinyin'), mo: h('Âm và thanh điệu', 'Sounds and tones') },
    NGANH('zh'),
  ],
};
/** Trang luyện theo kỹ năng, công cụ và số liệu: chỉ ở Danh sách. */
const THEM = (c: MaTieng): DoNghe[] => [
  ...(c === 'en' ? [{ href: '/language/en/alphabet', dem: 'alphabet' as const, ten: h('Bảng chữ cái', 'Alphabet'), mo: h('Chữ cái và phát âm', 'Letters and sounds') }] : []),
  ...(c === 'ja' ? [{ href: '/language/ja/han-viet', ten: h('Cầu Hán Việt', 'Sino-Vietnamese'), mo: h('Đoán nghĩa từ âm Hán Việt', 'Guess meaning from Vietnamese') }] : []),
  ...(c === 'zh' ? [{ href: '/language/zh/hanzi', ten: h('Viết chữ Hán theo bài', 'Hanzi by lesson'), mo: h('Nét mẫu, tô theo, tự viết', 'See, trace, then write') }] : []),
  { href: `/language/${c}/vocab`, dem: 'words', ten: h('Kho từ vựng', 'Word bank'), mo: h('Thẻ theo chủ đề, ôn thẻ đến hạn', 'Cards by topic, reviews') },
  { href: `/language/${c}/grammar`, dem: 'grammar', ten: h('Ngữ pháp', 'Grammar'), mo: h('Tra cấu trúc câu', 'Look up patterns') },
  // Không ghi số mục: trang này còn dẫn vào kho Podcast theo cấp, đếm bảng riêng ra 0 là báo nhầm "sắp có" cho Nhật và Trung.
  { href: `/language/${c}/listening`, ten: h('Nghe', 'Listening'), mo: h('Theo cấp, có lời dịch và câu hỏi', 'By level, with scripts and questions') },
  { href: `/language/${c}/conversation`, dem: 'conversation', ten: h('Hội thoại', 'Dialogues'), mo: h('Mẫu câu hằng ngày', 'Everyday dialogues') },
  { href: `/language/${c}/reading`, dem: 'reading', ten: h('Đọc', 'Reading'), mo: h('Theo cấp, có dịch, nghe và câu hỏi', 'By level, with audio and questions') },
  { href: `/language/${c}/qna`, dem: 'qna', ten: h('Hỏi đáp', 'Q&A'), mo: c === 'en' ? h('Phỏng vấn, việc IT, quay vlog, đời sống', 'Interviews, IT work, vlogging, daily life') : h('Câu hỏi thường gặp', 'Common questions') },
  { href: `/language/${c}/writing`, pro: true, ten: h('Luyện viết', 'Writing'), mo: h('AI chữa bài và chấm điểm', 'AI marks your writing') },
  { href: `/language/${c}/translate`, pro: true, ten: h('Dịch văn bản', 'Translate'), mo: h('Hai chiều, có giải thích', 'Both ways, explained') },
  { href: `/language/${c}/grammar-check`, pro: true, ten: h('Kiểm tra ngữ pháp', 'Grammar check'), mo: h('Soi lỗi và sửa', 'Find and fix mistakes') },
  { href: `/language/${c}/roadmap`, ten: h('Lộ trình', 'Roadmap'), mo: h('Từng chặng từ số 0', 'Step by step') },
  { href: `/language/${c}/practice`, ten: h('Luyện tập', 'Practice'), mo: h('Bài ngắn mỗi ngày, chuỗi ngày', 'Short daily sets, streak') },
  { href: `/language/${c}/stats`, ten: h('Thống kê', 'Statistics'), mo: h('Tiến độ và thẻ đến hạn', 'Progress and due cards') },
  { href: `/language/${c}?hub=1`, ten: h('Mọi kỹ năng', 'All skills'), mo: h('Trang chọn theo kỹ năng', 'Pick by skill') },
];

type CoHinh = DoNghe & { hinh: Hinh };
/** Đồ bày trên quầy của một ngôn ngữ. */
export const doTrenQuay = (c: MaTieng): CoHinh[] => [...CHUNG(c), ...RIENG[c]].filter((d): d is CoHinh => !!d.hinh);
/** Đủ mọi trang học của một ngôn ngữ. */
export const moiDoNghe = (c: MaTieng): DoNghe[] => [...CHUNG(c), ...RIENG[c], ...THEM(c)];
