/**
 * Câu khuôn của nhận xét tuần (máy chủ dựng ở src/services/ielts/nhanXetTuanThuan.ts) bằng tiếng Anh, CHỈ để hiển thị ở giao diện EN.
 * Mỗi dòng: [câu gốc với {} ở chỗ thay số/tên, câu EN với {1} {2}…]. Lời do model viết không theo khuôn nào ⇒ giữ nguyên bản gốc.
 * Test nhanXet.test.ts rút khuôn từ mã máy chủ: thêm câu bên đó mà quên bên này là đỏ.
 */
import type { Tieng } from './so';
import { tenNoiDung } from './tenNoiDung';

const LY_DO: Record<string, string> = {
  'bẫy paraphrase / đồng nghĩa': 'caught by a paraphrase or synonym', 'không đọc kỹ yêu cầu số từ': 'missed the word limit', 'sai chính tả': 'spelling', 'sai ngữ pháp (số ít/nhiều, dạng từ)': 'grammar (singular/plural, word form)',
  'nhầm NOT GIVEN với FALSE/NO': 'mixed up NOT GIVEN and FALSE/NO', 'đọc lướt sót ý': 'skimmed past a detail', 'nghe sót / không theo kịp': 'missed it or fell behind while listening', 'không biết từ': 'unknown word', 'hết giờ / bỏ trống': 'out of time or left blank', 'lý do khác': 'another reason',
  'Từ vựng': 'Vocabulary', Khác: 'Other',
};

const KHUON: [vi: string, en: string][] = [
  // Tên điểm yếu + bằng chứng
  ['Dạng câu "{}" ({})', 'Question type “{1}” ({2})'], ['{} câu sai dạng "{}" trong tuần, cộng dồn {} lần sai (tính cả lần làm lại).', '{1} wrong answers of type “{2}” this week, {3} mistakes in all (retries included).'],
  ['Kỹ năng {} kéo band xuống', '{1} is holding your band back'], ['{} band {}, thấp hơn {} ({}) {} band.', '{1} is at band {2}, {5} below {3} ({4}).'],
  ['{} trung bình {} qua {} bài Writing, thấp nhất trong {} tiêu chí (band Writing {}).', '{1} averages {2} over {3} Writing answers, the lowest of {4} criteria (Writing band {5}).'], ['{} trung bình {} qua {} bài Writing, thấp nhất trong {} tiêu chí.', '{1} averages {2} over {3} Writing answers, the lowest of {4} criteria.'],
  ['{} trung bình {} qua {} lượt Speaking; điểm phát âm Azure trung bình {}/100.', '{1} averages {2} over {3} Speaking tests; average Azure pronunciation score {4}/100.'], ['{} trung bình {} qua {} lượt Speaking.', '{1} averages {2} over {3} Speaking tests.'],
  ['Bài tập "{}" ({}, Ngày {}) đạt {}%; tuần này có {} bài tập dưới 70%.', 'You scored {4}% on “{1}” ({2}, Day {3}); exercises below 70% this week: {5}.'], ['Bài tập "{}" ({}, Ngày {}) đạt {}%.', 'You scored {4}% on “{1}” ({2}, Day {3}).'],
  ['Bài tập "{}" ({}) đạt {}%; tuần này có {} bài tập dưới 70%.', 'You scored {3}% on “{1}” ({2}); exercises below 70% this week: {4}.'], ['Bài tập "{}" ({}) đạt {}%.', 'You scored {3}% on “{1}” ({2}).'], ['Bài tập "{}"', 'Exercise “{1}”'],
  ['Lỗi lặp lại: {}', 'Repeated mistake: {1}'], ['{} câu sai trong tuần được ghi lý do "{}".', '“{2}” was the reason for {1} wrong answers this week.'],
  ['Từ vựng ôn lặp nhớ chưa chắc', 'Reviewed words are not sticking yet'], ['Ôn {} lượt thẻ, tỷ lệ nhớ {}% ({} lượt bấm "Quên").', '{1} card reviews, {2}% remembered ({3} marked “Forgot”).'],
  ['Thẻ từ đến hạn bị dồn', 'Due word cards are piling up'], ['{} thẻ trong sổ tay đã đến hạn ôn mà chưa ôn.', 'Notebook cards due and not reviewed yet: {1}.'],
  ['Sổ lỗi tồn chưa ôn', 'Mistake log waiting for review'], ['{} câu trong Sổ lỗi đã đến hạn làm lại.', 'Questions due again in your mistake log: {1}.'],
  ['Học chưa đều', 'Irregular study days'], ['Chỉ {}/{} ngày có học (tuần trước {}/7).', 'You studied on only {1} of {2} days (last week {3}/7).'], ['Chỉ {}/{} ngày có học.', 'You studied on only {1} of {2} days.'],
  ['Chưa đo band trong tuần', 'No band measured this week'], ['0 lượt thi máy trong tuần dù đã xong {} bài {}.', 'No computer tests this week, although you have finished {1} lessons of {2}.'],
  // Nút
  ['Mở Sổ lỗi', 'Open the mistake log'], ['Viết lại một bài ở phòng thi máy', 'Rewrite an essay in the test room'], ['Luyện Speaking ở phòng thi máy', 'Practise Speaking in the test room'], ['Thi máy {}', 'Take a {1} test'], ['Làm lại bài này', 'Redo this exercise'],
  ['Lọc Sổ lỗi theo lý do', 'Filter the mistake log by reason'], ['Ôn thẻ đến hạn', 'Review due cards'], ['Ôn thẻ trong Học từ vựng', 'Review cards in Vocabulary'], ['Làm lại câu đến hạn', 'Redo due questions'], ['Xem kế hoạch tuần sau', 'See next week’s plan'], ['Làm một phần thi máy', 'Take one test section'],
  // Điểm mạnh
  ['Học đều {}/{} ngày, chuỗi {} ngày liên tiếp.', 'Steady study on {1} of {2} days, with a {3}-day streak.'], ['Học đều {}/{} ngày.', 'Steady study on {1} of {2} days.'], ['Xong {} bài {} (tuần trước {}); cả khoá đạt {}%.', '{1} lessons finished in {2} (last week {3}); {4}% of the course done.'],
  ['{} bài tập {}, trung bình {}%.', '{1} exercises in {2}, {3}% on average.'], ['{} lên band {} (tuần trước {}).', '{1} is up to band {2} (last week {3}).'], ['Ôn {} lượt thẻ với tỷ lệ nhớ {}%.', '{1} card reviews with {2}% remembered.'], ['Thêm {} từ mới vào thẻ ôn lặp.', '{1} new words added to your review cards.'], ['{} câu trong Sổ lỗi đã ôn vững.', 'Questions now solid in your mistake log: {1}.'],
  // Việc trong kế hoạch
  ['Học từ vựng — {}', 'Words — {1}'], ['Ôn thẻ từ IELTS đến hạn', 'Review due IELTS word cards'], ['Học 20 từ mới theo lộ trình', 'Learn 20 new words on the roadmap'], ['Làm lại {} câu Sổ lỗi đến hạn', 'Redo {1} due questions from the mistake log'],
  ['Đo band: một phần thi máy (Reading hoặc Listening)', 'Measure your band: one test section (Reading or Listening)'], ['Xem lại kết quả xếp lớp, rồi vào buổi được xếp', 'Check your placement result, then start at the day it gave you'], ['Làm test đầu vào (Đề 0) để biết bắt đầu từ Tập nào', 'Take the placement test (Test 0) to see which Book to start with'], ['Mở nhận xét tuần mới của CuongMini', 'Open CuongMini’s new weekly review'], ['{} — Ngày {}', '{1} — Day {2}'],
  // Cách sửa của bản tự động
  ['Mở Sổ lỗi, lọc đúng dạng này, đọc lại giải thích từng câu rồi viết một "công thức" 1 dòng cho dạng đó; làm lại các câu đến hạn trước khi học bài mới.', 'Open the mistake log, filter by this type, reread each explanation and write a one-line “formula” for it. Redo due questions before starting a new lesson.'],
  ['Viết lại một bài đã chấm, chỉ tập trung sửa đúng tiêu chí này; so bản viết lại với bản cũ theo từng đoạn trước khi nộp chấm lại.', 'Rewrite one marked essay and work on this criterion only. Compare it with the old version paragraph by paragraph before you send it in again.'],
  ['Ghi âm lại các câu trả lời có điểm thấp, nghe lại và sửa đúng tiêu chí này; luyện 3 câu Part 1 + 1 bài Part 2 mỗi ngày.', 'Record your low-scoring answers again, listen back and fix this criterion. Practise 3 Part 1 questions and 1 Part 2 card a day.'],
  ['Dành hai buổi luyện riêng kỹ năng này ở phòng thi máy (chế độ Practice), xem lại từng câu sai và ghi lý do vào Sổ lỗi.', 'Spend two sessions on this skill alone in the test room (Practice mode), go over every wrong answer and note the reason in the mistake log.'],
  ['Làm lại bài tập này sau khi đọc lại phần lý thuyết của bài; ghi các câu sai vào Sổ lỗi.', 'Reread the lesson, then redo this exercise. Put the wrong answers in the mistake log.'],
  ['Trước khi chọn đáp án, tự hỏi đúng câu hỏi gắn với lỗi này (vd. "bài có nhắc tới ý này không?") và đánh dấu bằng chứng trong bài.', 'Before you choose, ask yourself the question that matches this mistake (e.g. “does the passage mention this at all?”) and mark the evidence in the text.'],
  ['Ôn thẻ đến hạn mỗi ngày trước khi học từ mới; thẻ quên nhiều lần thì đặt một câu ví dụ của riêng bạn.', 'Review due cards every day before learning new words. For a card you keep forgetting, write your own example sentence.'],
  ['Mỗi ngày làm lại 10 câu Sổ lỗi đến hạn trước khi học bài mới.', 'Redo 10 due questions from the mistake log each day before a new lesson.'], ['Chốt một khung giờ cố định mỗi ngày; ngày bận chỉ cần 15 phút ôn thẻ để giữ chuỗi.', 'Pick a fixed time each day. On busy days, 15 minutes of cards is enough to keep the streak.'],
  ['Làm một phần Reading hoặc Listening chế độ Full test vào cuối tuần để có band so sánh.', 'Take a Reading or Listening section in Full test mode at the weekend, so you have a band to compare.'], ['Ôn lại đúng phần này theo link bên dưới.', 'Go over this part again with the link below.'],
  // Tổng quan + lời nhắn của bản tự động
  ['Tuần {}–{} chưa có hoạt động học tiếng Anh nào được ghi nhận trên tài khoản (khoá IELTS, Giao tiếp, thẻ từ, thi máy hay app CT Language).', 'No English study was recorded on your account for {1}–{2} (IELTS, Everyday English, word cards, computer tests or the CT Language app).'],
  ['Bắt đầu lại từ đúng buổi đã được xếp lớp; mỗi ngày 30–45 phút là đủ để có nhận xét thật vào tuần sau.', 'Start again from the day you were placed in. 30–45 minutes a day is enough for a real review next week.'],
  ['Hãy làm test đầu vào trước để biết nên bắt đầu từ Tập nào; mỗi ngày 30–45 phút là đủ để có nhận xét thật vào tuần sau.', 'Take the placement test first to see which Book to start with. 30–45 minutes a day is enough for a real review next week.'],
  ['Nhịp học đang tốt — tuần sau giữ nhịp và dồn sức vào điểm yếu số 1.', 'You have a good rhythm. Keep it next week and put your energy into weak spot number 1.'], ['Tuần sau ưu tiên học đều mỗi ngày, kể cả ngày bận chỉ 15 phút ôn thẻ.', 'Next week, study a little every day, even if a busy day is only 15 minutes of cards.'],
];

const thoat = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RX = KHUON.map(([v, e]) => [new RegExp(`^${v.split('{}').map(thoat).join('([\\s\\S]+?)')}$`), e] as const);
const dien = (e: string, m: readonly string[], nt: Tieng) => e.replace(/\{(\d)\}/g, (_x, i: string) => cauNhanXet(m[Number(i)] ?? '', nt))
  // "1 card reviews" ⇒ "1 card review"
  .replace(/(?<![\d.,/])1 (wrong answer|mistake|Writing answer|Speaking test|card review|lesson|exercise|due question)s\b/g, '1 $1');

/** "Tuần 30/11–06/12: học 5/7 ngày, khoảng 234 phút, xong 3 bài IELTS Tập 2, 1 lượt thi máy. Ưu tiên tuần sau: …." */
function tongQuan(s: string, nt: Tieng): string | null {
  const m = /^Tuần (\S+)–(\S+): học (\d+)\/(\d+) ngày, khoảng (\d+) phút(.*?)\.(?: Ưu tiên tuần sau: (.+)\.)?$/.exec(s);
  if (!m) return null;
  const phan = m[6].replace(/^, xong /, ', ').split(', ').slice(1).map((x) => {
    const thi = /^(\d+) lượt thi máy$/.exec(x), bai = /^(\d+) bài (.+)$/.exec(x);
    return thi ? `${thi[1]} computer ${thi[1] === '1' ? 'test' : 'tests'}` : bai ? `${bai[1]} ${bai[1] === '1' ? 'lesson' : 'lessons'} of ${tenNoiDung(bai[2], nt)}` : null;
  });
  if (phan.includes(null)) return null;
  return `${m[1]}–${m[2]}: studied ${m[3]} of ${m[4]} days, about ${m[5]} minutes${phan.map((x) => `, ${x}`).join('')}.${m[7] ? ` First priority next week: ${cauNhanXet(m[7], nt)}.` : ''}`;
}

/** Một câu của nhận xét tuần theo ngôn ngữ giao diện; không khớp khuôn nào ⇒ trả nguyên câu gốc. */
export function cauNhanXet(s: string, nt: Tieng): string {
  if (nt === 'vi' || !s) return s;
  if (LY_DO[s]) return LY_DO[s];
  const tq = tongQuan(s, nt);
  if (tq) return tq;
  // Tên điểm yếu có thể tự chứa " — " ("Writing — Lexical Resource") ⇒ tách ở dấu cuối cùng.
  const sua = /^Sửa điểm yếu: ([\s\S]+) — ([\s\S]+?)$/.exec(s);
  if (sua) return `Fix a weak spot: ${cauNhanXet(sua[1], nt)} — ${cauNhanXet(sua[2], nt)}`;
  for (const [r, e] of RX) { const m = r.exec(s); if (m) return dien(e, m, nt); }
  return tenNoiDung(s, nt);
}
