/** Câu giải thích kết quả xếp lớp, hai thứ tiếng. VI là khuôn: EN thiếu hoặc thừa khoá thì tsc báo lỗi. */
type S = string | number;

const vi = {
  g1: 'học lại từ nền (mất gốc → 4.0)',
  g2: (sl: S) => `sàng lọc ${sl}/30 dưới 20 nên ôn nửa sau Tập 1; làm bài kiểm tra d6-kiem-tra trước khi vào Ngày 7`,
  g3: (sl: S) => `sàng lọc ${sl}/30 từ 20 trở lên cho thấy nền ngữ pháp đã đủ để vào thẳng Tập 2`,
  g45: 'làm bài kiểm tra chặng Ngày 12 trước, dưới 70 % thì lùi về Ngày 7',
  g50: 'chặng 5.0 → 6.0, trọng tâm Writing + paraphrase',
  g55: 'làm bài kiểm tra chặng Ngày 12 trước',
  g60: 'chặng 6.0 → 7.0; bài đầu tiên là Đề 6',
  g65: 'nửa sau Tập 4: độ chính xác, collocation, Passage 3 / Part 4',
  g70: 'chặng 7.0 → 8.0',
  g75: 'nửa sau Tập 5',
  g80: 'Tập 5 chỉ luyện đề — Đề 9–12 (Ngày 8 · 16 · 24 · 30) và các ngày mổ đề; nên đăng ký thi',
  tomTat: (ds: string, tong: S, sl: S) => `Band ước tính: ${ds} ⇒ Overall ${tong} (sàng lọc ${sl}/30).`,
  chiSangLoc: (sl: S) => `Mới có phần sàng lọc: ${sl}/30.`,
  duoi10: (sl: S) => `Sàng lọc ${sl}/30 dưới 10 ⇒ bắt đầu Tập 1 Ngày 1 (mất gốc → 4.0), không cần làm tiếp các phần sau.`,
  ngheDocYeu: (n: S, d: S) => `Listening ${n}/40 và Reading ${d}/40 đều dưới 8 ⇒ bắt đầu Tập 1 Ngày 1 để dựng lại nền nghe – đọc.`,
  tam: (sl: S, duoi20: boolean) => `Chưa có band 4 kỹ năng nên xếp TẠM theo sàng lọc (${sl}/30 ${duoi20 ? 'dưới 20 ⇒ Tập 1 Ngày 7' : 'từ 20 ⇒ Tập 2 Ngày 1'}); làm đủ test đầu vào để xếp chính xác.`,
  duoi35: 'Overall dưới 3.5 ⇒ bắt đầu Tập 1 Ngày 1 (mất gốc → 4.0).',
  yeuNhat: (ky: string, moc: S, tong: S, tap: S, ngay: S, ghiChu: string) => `${ky} ${moc} thấp hơn Overall ${tong} từ 2.0 band trở lên ⇒ xếp theo kỹ năng yếu nhất: Tập ${tap} Ngày ${ngay} (${ghiChu}) để không hụt nền.`,
  theoTong: (tong: S, tap: S, ngay: S, ghiChu: string) => `Overall ${tong} ⇒ bắt đầu Tập ${tap} Ngày ${ngay}: ${ghiChu}.`,
  onKem: (ky: string, tap: S) => `${ky} — bài ${ky} của Tập ${tap}, 1 bài/ngày trước bài chính`,
  lech1: (ds: string, tap: S) => `${ds} thấp hơn Overall từ 1.0 band ⇒ thêm đường ôn kèm từ Tập ${tap}.`,
};

const en: typeof vi = {
  g1: 'rebuild the basics (beginner → 4.0)',
  g2: (sl) => `a screening score of ${sl}/30 is below 20, so review the second half of Book 1; take the d6-kiem-tra check before Day 7`,
  g3: (sl) => `a screening score of ${sl}/30 (20 or more) shows your grammar is ready for Book 2`,
  g45: 'take the Day 12 stage check first; below 70% go back to Day 7',
  g50: 'stage 5.0 → 6.0, focusing on Writing and paraphrasing',
  g55: 'take the Day 12 stage check first',
  g60: 'stage 6.0 → 7.0; it opens with Mock 6',
  g65: 'second half of Book 4: accuracy, collocations, Passage 3 / Part 4',
  g70: 'stage 7.0 → 8.0',
  g75: 'second half of Book 5',
  g80: 'use Book 5 for tests only: Mocks 9–12 (Days 8 · 16 · 24 · 30) and the review days after them; you’re ready to book the real test',
  tomTat: (ds, tong, sl) => `Estimated bands: ${ds} ⇒ Overall ${tong} (screening ${sl}/30).`,
  chiSangLoc: (sl) => `Screening only so far: ${sl}/30.`,
  duoi10: (sl) => `Screening ${sl}/30 is below 10 ⇒ start at Book 1, Day 1 (beginner → 4.0). You don’t need to take the other papers.`,
  ngheDocYeu: (n, d) => `Listening ${n}/40 and Reading ${d}/40 are both below 8 ⇒ start at Book 1, Day 1 to rebuild your listening and reading basics.`,
  tam: (sl, duoi20) => `There aren’t bands for all 4 skills yet, so this is a PROVISIONAL placement from the screening (${sl}/30, ${duoi20 ? 'below 20 ⇒ Book 1, Day 7' : '20 or more ⇒ Book 2, Day 1'}). Finish the placement test for an accurate one.`,
  duoi35: 'Overall is below 3.5 ⇒ start at Book 1, Day 1 (beginner → 4.0).',
  yeuNhat: (ky, moc, tong, tap, ngay, ghiChu) => `${ky} ${moc} is at least 2.0 bands below Overall ${tong} ⇒ placed by your weakest skill: Book ${tap}, Day ${ngay} (${ghiChu}), so there are no gaps.`,
  theoTong: (tong, tap, ngay, ghiChu) => `Overall ${tong} ⇒ start at Book ${tap}, Day ${ngay}: ${ghiChu}.`,
  onKem: (ky, tap) => `${ky} — the ${ky} lessons in Book ${tap}, one a day before your main lesson`,
  lech1: (ds, tap) => `${ds}: at least 1.0 band below Overall ⇒ review alongside with Book ${tap}.`,
};

export const CHU_XEP_LOP = { vi, en };
