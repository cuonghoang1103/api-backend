/** Chữ của trình làm quiz trong bài — hai ngôn ngữ (22/12/2026). */
const VI = {
  tieuDe: 'Quiz — Kiểm tra kiến thức', trong: 'Quiz chưa có câu hỏi.',
  tomTat: (tong: number, mc: number, tl: number, diem: number) => `${tong} câu (${mc} trắc nghiệm${tl ? ` · ${tl} tự luận` : ''}) · ${diem} điểm trắc nghiệm`,
  gioiHan: (phut: number) => `Thời gian: ${phut}\u00a0phút, tính từ lúc bạn bấm Bắt đầu.`, khongGioiHan: 'Không giới hạn thời gian.',
  lamLaiTuDo: 'Bạn làm lại được bao nhiêu lần cũng được; phần lớn câu sẽ xếp lại đáp án ở mỗi lượt. Bấm phím A–D để chọn nhanh.',
  batDau: 'Bắt đầu', gio: 'Giờ', phut: 'Phút', giay: 'Giây', conLai: 'Thời gian còn lại',
  ketQua: (d: number, t: number) => `Kết quả trắc nghiệm: ${d}/${t} điểm`, dungCau: (d: number, t: number) => `Đúng ${d}/${t} câu`, hetGio: 'hết giờ',
  tuDoiChieu: (n: number) => `${n} câu tự luận tự đối chiếu đáp án mẫu`, lamLai: 'Làm lại',
  tuLuan: 'Tự luận', chonMot: 'Chọn một', chonNhieu: 'Chọn các đáp án đúng', nhapTraLoi: 'Nhập câu trả lời…',
  dapAnMau: 'Đáp án mẫu:', chinhXac: '✓ Chính xác!', chuaDung: '✗ Chưa đúng', chuaTraLoi: '— Chưa trả lời', giaiThich: 'Giải thích',
  dapAnDung: 'đáp án đúng', banChon: 'bạn chọn',
  daTraLoi: (a: number, b: number) => `Đã trả lời ${a}/${b} câu`, nopBai: 'Nộp bài',
};
const EN: typeof VI = {
  tieuDe: 'Quiz — Check your knowledge', trong: 'This quiz has no questions yet.',
  tomTat: (tong, mc, tl, diem) => `${tong} questions (${mc} multiple choice${tl ? ` · ${tl} essay` : ''}) · ${diem} multiple-choice points`,
  gioiHan: (phut) => `Time limit: ${phut}\u00a0min, counted from when you press Start.`, khongGioiHan: 'No time limit.',
  lamLaiTuDo: 'Retake it as often as you like; most questions reorder their answers each time. Press A–D to choose quickly.',
  batDau: 'Start', gio: 'Hr', phut: 'Min', giay: 'Sec', conLai: 'Time left',
  ketQua: (d, t) => `Multiple-choice score: ${d}/${t} points`, dungCau: (d, t) => `${d}/${t} correct`, hetGio: 'time is up',
  tuDoiChieu: (n) => `${n} essay question${n > 1 ? 's' : ''} to check against the model answer`, lamLai: 'Retake',
  tuLuan: 'Essay', chonMot: 'Choose one', chonNhieu: 'Choose all correct answers', nhapTraLoi: 'Type your answer…',
  dapAnMau: 'Model answer:', chinhXac: '✓ Correct!', chuaDung: '✗ Not quite', chuaTraLoi: '— Not answered', giaiThich: 'Explanation',
  dapAnDung: 'correct answer', banChon: 'your choice',
  daTraLoi: (a, b) => `${a}/${b} answered`, nopBai: 'Submit',
};
export const CHU_QUIZ: Record<'vi' | 'en', typeof VI> = { vi: VI, en: EN };
