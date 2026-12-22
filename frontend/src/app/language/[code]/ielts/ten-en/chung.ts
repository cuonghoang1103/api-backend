/**
 * Tên bằng tiếng Anh của khoá IELTS (năm tập) cho giao diện EN: tên khoá, tên ngày, tên bài, tên nút. Nội dung bài vẫn ở data.ts +
 * ngay/ (tiếng Việt) và không đổi. Mỗi tập một tệp cạnh đây nên mở tập nào chỉ tải tên của tập đó.
 * Test chu/khoaAnh.test.ts đối chiếu với mục lục: thiếu bài nào là đỏ.
 */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';
import type { Lesson } from '@/components/sach-hoc/types';
import { TEN_NGAY } from '../dia/tenNgay';

/** Nhãn dùng chung của năm tập: dải chọn tập và các trang đi kèm. */
const CHUOI: Record<string, string> = {
  'Mất gốc → 4.0 · 15 ngày': 'Beginner → 4.0 · 15 days', 'Band 4.0 → 5.0 · 24 ngày': 'Band 4.0 → 5.0 · 24 days', 'Band 5.0 → 6.0 · 30 ngày': 'Band 5.0 → 6.0 · 30 days',
  'Band 6.0 → 7.0 · 30 ngày': 'Band 6.0 → 7.0 · 30 days', 'Band 7.0 → 8.0 · 30 ngày': 'Band 7.0 → 8.0 · 30 days',
  '🌱 Chưa biết gì? Học Tiếng Anh từ số 0 (Nền tảng A0, 28 ngày) trước': '🌱 New to English? Start with English from zero (A0, 28 days)',
  '📗 Tập 2 (band 4.0 → 5.0, 24 ngày) →': '📗 Book 2 (band 4.0 → 5.0, 24 days) →', '📘 Tập 3 (band 5.0 → 6.0, 30 ngày) →': '📘 Book 3 (band 5.0 → 6.0, 30 days) →',
  '📙 Tập 4 (band 6.0 → 7.0, 30 ngày) →': '📙 Book 4 (band 6.0 → 7.0, 30 days) →', '📕 Tập 5 (band 7.0 → 8.0, 30 ngày) →': '📕 Book 5 (band 7.0 → 8.0, 30 days) →',
  '📘 Học tiếp Tập 3 (band 5.0 → 6.0) →': '📘 Next: Book 3 (band 5.0 → 6.0) →', '📙 Học tiếp Tập 4 (band 6.0 → 7.0) →': '📙 Next: Book 4 (band 6.0 → 7.0) →', '📕 Học tiếp Tập 5 (band 7.0 → 8.0) →': '📕 Next: Book 5 (band 7.0 → 8.0) →',
  '← Tập 1 (mất gốc → 4.0) — ôn lại ngày còn yếu': '← Book 1 (beginner → 4.0): go back over weak days', '← Tập 2 (4.0 → 5.0) — ôn lại ngày còn yếu': '← Book 2 (4.0 → 5.0): go back over weak days',
  '← Tập 3 (5.0 → 6.0) — ôn lại ngày còn yếu': '← Book 3 (5.0 → 6.0): go back over weak days', '← Tập 4 (6.0 → 7.0) — ôn lại ngày còn yếu': '← Book 4 (6.0 → 7.0): go back over weak days',
  '← Tập 1 (mất gốc → 4.0)': '← Book 1 (beginner → 4.0)', '← Tập 2 (4.0 → 5.0)': '← Book 2 (4.0 → 5.0)', '← Tập 3 (5.0 → 6.0)': '← Book 3 (5.0 → 6.0)',
  '🖥️ Online Test — thi trên máy tính (Reading · Listening · Writing)': '🖥️ Online test on a computer (Reading · Listening · Writing)',
  '🖥️ Online Test — thi trên máy tính (Reading · Listening · Writing · Speaking)': '🖥️ Online test on a computer (Reading · Listening · Writing · Speaking)',
  '🃏 Flashcards 100 từ/ngày (lặp lại ngắt quãng)': '🃏 Flashcards, 100 words a day (spaced repetition)', '📒 Sổ lỗi tự động': '📒 Automatic mistake log',
  '🃏 Flashcards (bộ "Từ của khoá — Tập 2")': '🃏 Flashcards (Book 2 word set)', '🃏 Flashcards (bộ "Từ của khoá — Tập 3")': '🃏 Flashcards (Book 3 word set)',
  '🃏 Flashcards (bộ "Từ của khoá — Tập 4")': '🃏 Flashcards (Book 4 word set)', '🃏 Flashcards (bộ "Từ của khoá — Tập 5")': '🃏 Flashcards (Book 5 word set)',
  '📊 Nhận xét tuần của CuongMini — số liệu, điểm yếu, kế hoạch tuần sau': '📊 Weekly review by CuongMini: your numbers, weak spots and a plan for next week',
  '🎯 Phòng thi thử (đề đủ 3 phần)': '🎯 Mock exam room (full three-part papers)', '📚 Luyện thêm theo chặng (0 → 7.5)': '📚 Extra practice by stage (0 → 7.5)',
  '🗂️ Kho đề Speaking + Writing — bài mẫu band 7 & 8': '🗂️ Speaking and Writing question bank with band 7 and 8 model answers',
};
const BAND = ['0 → 4.0', '4.0 → 5.0', '5.0 → 6.0', '6.0 → 7.0', '7.0 → 8.0'];

/** `ten`: khoá "<ngày>-<phần>" ("7-ngu-phap"), bỏ tiền tố của tập ("d", "t2d"…). Bài tập cuối ngày theo một khuôn. */
export function khoaIeltsEn(tap: 1 | 2 | 3 | 4 | 5, ten: Record<string, string>): KhoaEn {
  const bai = (l: Lesson): { title?: string; goal?: string } | undefined => {
    if (l.id.endsWith('bat-dau')) {
      return tap === 1 ? { title: 'Start here', goal: 'See what IELTS is, what this course teaches and how to study a little every day without burning out.' }
        : { title: `Start Book ${tap} (band ${BAND[tap - 1]})`, goal: `See how Book ${tap} takes you from band ${BAND[tap - 1].replace('→', 'to')}, what each day covers and what you should be able to do by the end.` };
    }
    if (l.id.endsWith('tra-cong-thuc')) return { title: tap === 1 ? 'Reference: all formulas' : `Book ${tap} reference: formulas`, goal: 'Every grammar formula and every Speaking and Writing frame on one page, each with the day that teaches it.' };
    if (l.id.endsWith('tra-tu-vung')) return { title: tap === 1 ? 'Reference: all vocabulary' : `Book ${tap} reference: vocabulary`, goal: 'Find any word you have learned (type English or Vietnamese), filter by day, hide the meanings to test yourself, and practise with flashcards.' };
    const m = /^(?:t\d)?d(\d+)-(.+)$/.exec(l.id);
    if (!m) return undefined;
    const t = ten[`${m[1]}-${m[2]}`] ?? (m[2] === 'bai-tap' ? `Day ${m[1]} exercises` : undefined);
    return t ? { title: t } : undefined;
  };
  return { title: `IELTS four skills · Book ${tap}`, giaSu: 'IELTS tutor', ngay: (d) => TEN_NGAY[`sach${tap}`]?.[d.n - 1]?.[0], bai, chuoi: CHUOI };
}
