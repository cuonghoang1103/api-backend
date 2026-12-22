/**
 * "Instructions to candidates" của màn trước khi thi — số bài, số câu, số phút lấy TỪ ĐỀ và lượt đang mở
 * (23/12/2026). Trước đây là chữ chết: Sàng lọc (30 câu, 10 phút) không có mục riêng nên hiện hướng dẫn Reading
 * "3 passages and 40 questions, 60 minutes"; luyện một bài đọc cũng hiện như thi đủ đề.
 * Kiểm mọi đề: frontend/src/lib/ielts/huongDanThi.test.ts.
 */
import type { De, DeNoi, DangCau, Nhom } from './de/types';

/** Speaking có màn riêng (PhongNoi). Thêm kỹ năng mới mà quên hướng dẫn ⇒ TypeScript báo thiếu nhánh. */
export type DeCoManTruoc = Exclude<De, DeNoi>;
export type LuotThi = { de: DeCoManTruoc; cheDo: 'practice' | 'full'; phanChon: number[]; phut: number | null };
type HaiThu = { en: string[]; vi: string[] };

const so = (n: number, en: string) => `${n} ${en}${n === 1 ? '' : 's'}`;
export const demCau = (nhom: Nhom[]) => nhom.reduce((n, g) => n + g.den - g.tu + 1, 0);

/** Nội dung một nhóm câu của phần Sàng lọc. */
const NOI_DUNG: Partial<Record<DangCau, { en: string; vi: string }>> = {
  mcq: { en: 'grammar and vocabulary (choose A, B, C or D)', vi: 'ngữ pháp và từ vựng (chọn A, B, C hoặc D)' },
  tfng: { en: 'True / False / Not Given about one short passage', vi: 'True / False / Not Given về một đoạn đọc ngắn' },
};

export function huongDanThi({ de, cheDo, phanChon, phut }: LuotThi): HaiThu {
  const du = cheDo === 'full';
  const bai = du ? 'test' : 'practice';
  const gio = phut ? { en: `You have ${so(phut, 'minute')}.`, vi: `${phut} phút` } : { en: 'There is no time limit.', vi: 'không giới hạn thời gian' };
  const nop = {
    en: `Click Submit when you have finished.${phut ? ' The test ends automatically when the time is up.' : ''}`,
    vi: phut ? 'Hết giờ hệ thống tự nộp; có thể Submit sớm.' : 'Làm xong thì bấm Submit.',
  };
  const co = 'Use the Review flag for questions you want to return to.';

  switch (de.kyNang) {
    case 'doc': {
      const phan = de.phan.filter((p) => phanChon.includes(p.so)), cau = demCau(phan.flatMap((p) => p.nhom));
      return {
        en: [
          `The ${bai} has ${so(phan.length, 'passage')} and ${so(cau, 'question')}. ${gio.en}`,
          'Answer ALL the questions. Type your answers in the boxes or select from the options. Spelling matters.',
          'Follow the word limit in each instruction (e.g. ONE WORD ONLY). Answers over the limit are marked wrong.',
          `You may highlight text and make notes. ${co}`,
          nop.en,
        ],
        vi: [
          `${phan.length} bài đọc, ${cau} câu, ${gio.vi}${phut ? ' — không có thời gian chép đáp án thêm như thi giấy' : ''}.`,
          'Chính tả phải đúng; vượt giới hạn số từ là sai dù có chứa đáp án.', nop.vi,
        ],
      };
    }
    case 'nghe': {
      const phan = de.phan.filter((p) => phanChon.includes(p.so)), cau = demCau(phan.flatMap((p) => p.nhom));
      const dien = 'Answer the questions as you listen. Type numbers as figures, spell names as they are spelled.';
      if (!du) return {
        en: [
          `The practice has ${so(phan.length, 'part')} and ${so(cau, 'question')}. ${gio.en}`,
          'You play each part yourself. You can replay a line and change the speed.', dien, nop.en,
        ],
        vi: [`${phan.length} Part, ${cau} câu, ${gio.vi}.`, 'Tự bấm phát từng Part, nghe lại từng câu và đổi tốc độ được.', nop.vi],
      };
      return {
        en: [
          `You will hear ${so(phan.length, 'part')} with ${so(cau, 'question')}. Each part is played ONCE only. Before each part you have time to read the questions.`, dien,
          'At the end of the recording you have 2 minutes to check your answers before the test is submitted automatically.',
          'Check your headphones and adjust the volume now — you can also change the volume during the test.',
        ],
        vi: [
          `Băng phát MỘT lần, liền ${phan.length} Part (${cau} câu); vừa nghe vừa trả lời (bản máy không có 10 phút chép đáp án).`,
          'Hết băng có 2 phút kiểm tra, rồi tự nộp.', 'Kiểm tai nghe + âm lượng trước khi Start.',
        ],
      };
    }
    case 'viet': {
      const task = de.task.filter((t) => phanChon.includes(t.so)), hai = task.length > 1;
      return {
        en: [
          `The ${bai} has ${so(task.length, 'task')}. ${gio.en} ${task.map((t) => `Task ${t.so}: at least ${t.minTu} words, about ${t.phut} minutes.`).join(' ')}`,
          `${hai ? 'Task 2 contributes twice as much as Task 1 to your Writing score. ' : ''}Under-length answers lose marks.`,
          'Type your answers in the response boxes. A live word count is shown. There is no spell-checker.',
          `${hai ? 'You may switch between tasks at any time. ' : ''}${nop.en}`,
        ],
        vi: [
          `${task.length} bài, ${gio.vi}: ${task.map((t) => `Task ${t.so} ≥ ${t.minTu} từ (≈ ${t.phut}′)`).join(', ')}${hai ? '; Task 2 tính gấp đôi' : ''}.`,
          'Không có kiểm tra chính tả; đếm từ hiện trực tiếp.', 'Sau khi nộp, AI chấm 4 tiêu chí (band ước tính).',
        ],
      };
    }
    case 'sangloc': {
      const nhom = de.phan.filter((p) => phanChon.includes(p.so)).flatMap((p) => p.nhom), cau = demCau(nhom);
      const ke = (lg: 'en' | 'vi') => nhom.map((g) => ({ g, t: NOI_DUNG[g.dang]?.[lg] })).filter((x) => x.t);
      return {
        en: [
          `The screening has ${so(cau, 'question')}. ${gio.en}`,
          ke('en').map(({ g, t }) => `Questions ${g.tu}–${g.den}: ${t}.`).join(' '),
          'The questions get harder as you go. Answer as many as you can: a wrong answer does not lose marks.',
          co, nop.en,
        ],
        vi: [
          `${cau} câu, ${gio.vi}: ${ke('vi').map(({ g, t }) => `câu ${g.tu}–${g.den} ${t}`).join('; ')}.`,
          'Câu khó dần. Làm được bao nhiêu thì làm, trả lời sai không bị trừ điểm.', nop.vi,
        ],
      };
    }
  }
}
