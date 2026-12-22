/**
 * Tên bằng tiếng Anh của khoá Dekiru cho giao diện EN: tên khoá, tên bài, các mục theo khuôn chung (từ vựng, ngữ pháp…), tên nhóm.
 * Nội dung bài vẫn ở data.ts + bai/ (tiếng Việt). Mục nào chưa có ở đây thì hiện tên gốc. chu/chu.test.ts đối chiếu với dữ liệu.
 */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';
import type { Lesson } from '@/components/sach-hoc/types';
import { CACH_DOC } from './ga/tenGa';
import { tenBuoiEn } from './tenBuoiEn';

/** Mục theo khuôn: phần sau "b<số>-" của mã mục. */
const KHUON: Record<string, string> = {
  'hoi-thoai': 'Dialogue', 'tu-vung': 'Vocabulary', 'hinh-tu': 'Picture vocabulary', 'ngu-phap': 'Grammar', kanji: 'Kanji in the vocabulary', 'han-lop': 'Class kanji', nghe: 'Listening',
  noi: 'Speaking', doc: 'Reading', 'bai-tap': 'Homework', 'tap-viet': 'Handwriting', sach: 'By the textbook', 'luyen-nho': 'Memory practice', 'luyen-cau': 'Sentences both ways',
  'han-tu': 'New kanji', viet: 'Writing', 'doc-to': 'Reading aloud', 'buoi-slide-1': 'Lecture slides, part 1', 'buoi-slide-2': 'Lecture slides, part 2', 'buoi-slide-3': 'Lecture slides, part 3', 'de-thi-50': '50-question tests',
  'kiem-tra-ngan-hang': 'Lesson test 1: question bank', 'kiem-tra-viet': 'Lesson test 2: written paper', 'kiem-tra-doc-hieu': 'Lesson test 3: reading', 'kiem-tra-noi': 'Lesson test 4: speaking', 'kiem-tra-noi-ai': 'Lesson test 5: speaking with AI',
  'lt-1-tu-vung': 'Extra practice 1: vocabulary', 'lt-2-han-tu': 'Extra practice 2: kanji', 'lt-3-ngu-phap': 'Extra practice 3: grammar', 'lt-3-noi-cau': 'Extra practice 3: joining sentences', 'lt-3-chia-the': 'Extra practice 3: verb forms',
  'lt-4-phan-biet': 'Extra practice 4: choosing the right pattern', 'lt-4-van-canh': 'Extra practice 4: context and reading', 'lt-4-tinh-huong': 'Extra practice 4: workplace situations', 'lt-4-ngu-phap': 'Extra practice 4: grammar', 'lt-5-tong-hop': 'Extra practice 5: mixed test',
};
/** Bộ luyện thêm: phần sau "lt-b<số>-". */
const LUYEN_THEM: Record<string, string> = {
  'lo-trinh': 'read first', 'tu-vung': 'vocabulary', 'chu-han': 'kanji', 'ngu-phap-1': 'grammar 1', 'ngu-phap-2': 'grammar 2', 'ngu-phap-3': 'grammar 3', 'ngu-phap-4': 'grammar 4', 'ngu-phap-tron': 'mixed grammar', 'np-1': 'grammar 1', 'np-2': 'grammar 2', 'np-3': 'grammar 3',
  'ngu-phap-gio-ngay': 'times and dates', 'hoi-thoai': 'dialogues', 'doc-hieu': 'reading', nghe: 'listening', 'noi-viet': 'speaking and writing', 'de-tong-hop': 'full practice paper', 'on-tong': 'final review', 'de-kiem-tra': 'kana test',
  'hiragana-hang': 'hiragana by row', 'cap-nham': 'look-alike kana', 'am-duc-ghep': 'voiced and combined kana', 'am-dac-biet': 'small っ, long vowels, ん, は・へ・を', katakana: 'katakana', 'doc-tu-viet': 'reading real words, handwriting',
  'the-te': 'て form', 'the-tu-dien': 'dictionary form', 'the-nai': 'ない form', 'the-thuong': 'た form and plain form', 'n-desu': '普通形 ＋ んです', 'ta-koto': 'た form and ことがあります', 'the-tara': 'たら and ても forms',
};
const RIENG: Record<string, { title: string; goal?: string }> = {
  'bat-dau': { title: 'Start here', goal: 'See what the course covers, how the JPD exam works, and how to study each day to keep up with class.' },
  'chia-dong-tu': { title: 'Verb and adjective forms, Lessons 3–15', goal: 'Tell the verb groups apart, make every form in the textbook, and know which pattern uses it and in which lesson.' },
  'on-tap-the': { title: 'Card review: vocabulary, kanji, grammar (8 ways)', goal: 'Review the vocabulary, class kanji and grammar patterns of any lesson in 8 ways, from flashcards to a 20-question test.' },
  'cuongmini-kana': { title: 'CuongMini_Kana Practice', goal: 'Practise kana first, then the kanji, vocabulary and grammar of any lesson, 10–15 minutes a day.' },
  'de-luyen-b6-7': { title: 'Practice test, Lessons 6–7: vocabulary, kanji, grammar (40 questions)', goal: 'Get used to the 20% test on Lessons 6–7: 10 vocabulary, 12 kanji and 18 grammar questions, each explained with the ポイント to review.' },
  'on113-cau-truc': { title: 'JPD113 review (Lessons 1–3): speaking exam format, scoring, 27 sample questions, study plan', goal: 'Know the parts of the JPD113 speaking exam, how it is marked and what the 27 sample questions ask, with a strategy and a 7-day plan.' }, 'on113-ngu-phap-tu-vung': { title: 'JPD113 review (Lessons 1–3): grammar ポイント 1–23 and all the vocabulary', goal: 'All the grammar of Lessons 1–3 (23 ポイント), the key vocabulary and the numbers you need for the speaking exam, with exercises to check yourself.' },
  'on113-doc-to': { title: 'JPD113 review (Lessons 1–3): reading aloud for 40 points', goal: 'After 30 seconds of preparation, read aloud 100–110 characters with 4 kanji words without furigana, 4 katakana words and 70–80 hiragana, without a slip.' }, 'on113-noi-mau': { title: 'JPD113 review (Lessons 1–3): model answers to 27 speaking questions', goal: 'Answer all 27 sample questions in full sentences with the right particles and はい／いいえ, answer from a picture, and rehearse a whole exam.' },
  'on113-de-tong-hop': { title: 'JPD113 review (Lessons 1–3): full practice paper (45 min, 100 points, 77 questions)', goal: 'Do a timed paper that covers Lessons 1–3, mark it yourself and see what to practise before the JPD113 speaking exam.' }, 'on113-loi-mat-diem': { title: 'JPD113 review (Lessons 1–3): mistakes that cost points, and how to fix them', goal: 'Spot and fix the 20 most common mistakes in Lessons 1–3 (numbers, particles, はい／いいえ, negatives, question words) and see what each one costs.' },
  'cuoi-ky-cau-truc': { title: 'JPD123 final (Lessons 4–7): format, scoring, strategy for each part', goal: 'Know the parts of the JPD123 final and how speaking is marked, with a strategy and a 7-day plan.' }, 'cuoi-ky-ngu-phap': { title: 'All the grammar of Lessons 4–7 on one page', goal: 'ONE page with all the grammar of Lessons 4–7: formulas, examples in romaji, question–answer pairs, confusing pairs and common mistakes.' }, 'cuoi-ky-chu-han': { title: 'Kanji of Lessons 4–7: 42 characters, readings, common words, look-alikes', goal: 'Read and recognise all 42 kanji of Lessons 4–7 in words, as in the exam, and tell look-alikes apart.' },
  'cuoi-ky-chia-dong-tu': { title: 'Conjugation: ます form, て form and their patterns, with practice', goal: 'Spot groups 1 / 2 / 3, make the ます form and above all the て form of the 49 class verbs, then use them in てください・ています・ましょうか.' }, 'cuoi-ky-nghe': { title: 'Listening, Lessons 4–7: 43 new recordings in the exam style', goal: 'Practise the listening formats of the final: numbers, times and places, ○ ×, gap filling, long dialogues, each with answers and traps.' }, 'cuoi-ky-noi': { title: 'JPD123 speaking exam: guide, model answers, picture questions, reading aloud', goal: 'Know how the speaking exam runs (Reading 45 + Q&A 45 + manner 10), have an answer for EVERY question type in Lessons 4–7, and know what to do when you miss a word.' },
  'cuoi-ky-de-luyen': { title: 'JPD123 final practice paper: 8 parts, 100+ questions, explained', goal: 'Try a full timed paper (particles, question words, multiple choice, word forms, reading, translation, kanji), mark it and find your weak spots.' }, 'cuoi-ky-chua-slot': { title: 'Slot 20 (Test 2) and Slot 30 (review), worked through in detail', goal: 'Rework every question of the class review slides (文法復習 ×4, 漢字 ×4, 聴解 Lessons 4–7) and see why each answer is right.' },
  'b0-hiragana': { title: 'Hiragana: the 46 basic kana' }, 'b0-dakuon': { title: 'Voiced kana (が ざ だ ば ぱ) and combined kana (きゃ しゅ ちょ…)' }, 'b0-katakana': { title: 'Katakana: writing loanwords' },
  'b0-am-dac-biet': { title: 'Small っ, long vowels, ん, and the particles は・へ・を' }, 'b0-chao-hoi': { title: 'Greetings, classroom phrases and exam-room manners' }, 'b0-bai-tap': { title: 'Lesson 0 exercises: all the kana' },
};

function bai(l: Lesson): { title?: string; goal?: string } | undefined {
  if (RIENG[l.id]) return RIENG[l.id];
  const lt = /^lt-b(\d+)-(.+)$/.exec(l.id);
  if (lt) return LUYEN_THEM[lt[2]] ? { title: `Extra practice, ${LUYEN_THEM[lt[2]]} · Lesson ${lt[1]}` } : undefined;
  const sl = /^slide-tong-hop-b(\d+)$/.exec(l.id);
  if (sl) return { title: `Vocabulary and grammar slides · Lesson ${sl[1]}` };
  const m = /^b(\d+)-(.+)$/.exec(l.id), ten = m && KHUON[m[2]];
  const t = ten ? `${ten} · Lesson ${m[1]}` : tenBuoiEn(l);
  return t ? { title: t } : undefined;
}

export const DEKIRU_EN: KhoaEn = {
  title: 'Japanese できる日本語 · Lessons 0–15 by the book → N2',
  giaSu: 'Japanese tutor',
  loai: { review: 'Textbook' },
  /** "旅行の計画 — Travel plans · N4": giữ tên Nhật và cấp, vì sơ đồ tuyến chia chặng theo cấp trong tên. */
  ngay: (d) => {
    const en = CACH_DOC[d.n - 1]?.[2];
    if (!en) return undefined;
    const jp = d.title?.includes(' — ') ? `${d.title.split(' — ')[0]} — ` : '', cap = / · (N[2-4]): /.exec(d.title ?? '')?.[1];
    return `${jp}${en}${cap ? ` · ${cap}` : ''}`;
  },
  bai,
  chuoi: {
    'Bắt đầu': 'Start', 'Đọc trước: bài này có gì, học theo lộ trình nào.': 'Read first: what is in the lesson and which path to follow.',
    'Trên lớp': 'In class', 'Học theo từng buổi như trên lớp: buổi theo khung lớp, slot, slide bài giảng.': 'Follow the class session by session: slots and lecture slides.',
    'Từ vựng': 'Vocabulary', 'Từ mới của bài → từ bằng hình → luyện thêm từ vựng.': 'New words → picture words → extra practice.',
    'Chữ viết & chữ Hán': 'Kana and kanji', 'Bảng chữ (Bài 0), chữ Hán của lớp, chữ Hán trong từ vựng, tập viết.': 'Kana (Lesson 0), class kanji, kanji in the vocabulary, handwriting.',
    'Ngữ pháp': 'Grammar', 'Tổng quan ngữ pháp của bài → luyện từng phần → trộn cả bài.': 'Overview → one point at a time → everything mixed.',
    'Hội thoại': 'Dialogue', 'Hội thoại của bài, đọc to kiểu đề thi, hội thoại luyện thêm.': 'The lesson dialogue, exam-style reading aloud, extra dialogues.',
    Nghe: 'Listening', 'Luyện nghe của bài rồi nghe thêm, từ chậm đến bẫy.': 'Lesson listening, then more, from slow to tricky.',
    'Đọc hiểu': 'Reading', 'Đoạn đọc từ ngắn đến dài.': 'Texts from short to long.',
    'Nói & viết': 'Speaking and writing', 'Luyện nói theo đề thi, viết, luyện câu 2 chiều.': 'Exam-style speaking, writing, sentences both ways.',
    'Ôn tập & kiểm tra': 'Review and tests', 'Bài tập về nhà, luyện nhớ, đề tổng hợp, kiểm tra và thi thử.': 'Homework, memory practice, mixed papers, tests and mock exams.',
    'Theo sách': 'Textbook', 'Đi theo từng trang sách — tra khi cần.': 'Page by page through the book, for reference.',
    '① Hội thoại — nghe và hiểu tình huống': '① Dialogue: listen and follow the situation', 'Xem đầu tiên: biết bài này nói về chuyện gì.': 'Watch first to see what the lesson is about.',
    '② Từ vựng — học từ trước khi học câu': '② Vocabulary: words before sentences', 'Từ vựng của bài, chia theo chủ đề.': 'The lesson’s words by topic.',
    '③ Ngữ pháp — từng điểm một': '③ Grammar: one point at a time', 'Học đúng thứ tự ポイント; xem xong làm bài tập nhỏ trong bài.': 'Follow the ポイント in order, then do the short exercises.',
    '④ Chữ Hán của lớp': '④ Class kanji', 'Cách đọc, nghĩa và từ thường gặp của chữ Hán lớp học.': 'Readings, meanings and common words.',
    '⑤ Luyện nghe': '⑤ Listening', 'Nghe có chủ đích, làm đề.': 'Focused listening and test questions.',
    '⑥ Luyện nói — dạng câu hỏi thi': '⑥ Speaking: exam questions', 'Tập nói theo dạng thi, tự ghi âm đối chiếu.': 'Practise the exam format, record yourself and compare.',
    '⑦ Ôn lại theo từng buổi trên lớp': '⑦ Review by class session', 'Xem khi muốn ôn đúng buổi trên lớp hoặc đối chiếu slide.': 'For going over one session or checking the slides.',
    '⑧ Chữa bài tập & đề của môn': '⑧ Worked exercises and papers', 'Làm đề trước, rồi xem video để so đáp án và cách làm.': 'Do the paper first, then compare answers and methods with the video.',
    '⑨ Ôn cuối kỳ (cả Bài 4–7)': '⑨ Final exam review (Lessons 4–7)', 'Tuần trước kỳ thi: cấu trúc đề, ngữ pháp, chữ Hán, thi nói.': 'The week before the exam: format, grammar, kanji, speaking.',
    '⑩ Luyện thêm': '⑩ Extra practice', 'Bài luyện thêm từ dễ đến khó.': 'More practice, from easy to hard.',
  },
};
