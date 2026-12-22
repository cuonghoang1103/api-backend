/** Tên đề, bộ đề và mức band trong `de/` viết tiếng Việt; giao diện tiếng Anh đổi các nhãn cố định lúc hiện. */
const DOI: [RegExp, string][] = [
  [/^25 câu ngữ pháp \+ từ vựng A1 → B2 · 5 câu True\/False\/Not Given trên đoạn đọc ngắn$/, '25 grammar and vocabulary questions, A1 → B2 · 5 True/False/Not Given questions on a short text'],
  [/^Làm TRƯỚC khi học — xếp đúng tập \+ ngày$/, 'Take it BEFORE you start to find your book + day'],
  [/Test đầu vào/g, 'Placement test'],
  [/Sàng lọc/g, 'Screening'],
  [/\(bậc thang\)/g, '(graded)'],
  [/Thi cuối Tập (\d+)/g, 'End of Book $1'],
  [/thi cuối Tập (\d+)/g, 'end of Book $1'],
  [/Giữa Tập (\d+)/g, 'Mid Book $1'],
  [/giữa Tập (\d+)/g, 'mid Book $1'],
  [/Đầu Tập (\d+)/g, 'Start of Book $1'],
  [/sau Ngày (\d+)/g, 'after Day $1'],
  [/Kho đề Nói/g, 'Speaking bank'],
  [/Kho đề/g, 'Task bank'],
  [/Tập (\d+)/g, 'Book $1'],
  [/Ngày (\d+)/g, 'Day $1'],
  [/Đề (\d+)/g, 'Mock $1'],
  [/^Giới thiệu$/, 'Introduction'],
  [/Câu nối$/, 'Follow-up question'],
];
export const nhanDe = (lg: 'vi' | 'en', s: string) => (lg === 'vi' ? s : DOI.reduce((t, [tim, thay]) => t.replace(tim, thay), s));
