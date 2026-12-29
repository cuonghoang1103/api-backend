/**
 * Tên bằng tiếng Anh của khoá tiếng Trung cho giao diện EN: tên khoá, tên bài, tên các phần. Nội dung bài vẫn ở data.ts + bai/
 * (tiếng Việt). Phần nào chưa có ở đây thì hiện tên gốc. chu/chu.test.ts đối chiếu với dữ liệu.
 */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';
import type { Lesson } from '@/components/sach-hoc/types';

/** Tên bài theo số bài (Bài 0 → 20). Câu tiếng Trung và cấp HSK lấy từ tên gốc. */
const TEN = [
  'Pinyin and tones, from initials and finals to basic strokes', 'Hello, thank you, sorry', 'Names, surnames, 是 and 吗 questions', 'Nationality, 不, 也, 呢', 'Family, 有/没有, 几, 的, measure words 个/口',
  'Numbers 0–99, age with 多大/几岁', 'Dates and weekdays, 今天/明天/昨天', 'Telling the time, daily routine', 'Shopping, 块/毛, 要, 这/那', 'Food and drink, 想, 还是, 杯/碗', 'Where things are, 在, 这儿/那儿, 上下里前后',
  'Getting around, 去, 坐, 怎么', 'Study and work, 在 + place + verb', 'Hobbies and abilities, 喜欢, 会, 能', 'The weather, 太…了, 很', 'What you did, 了, 没', 'What you are doing, 在…呢', 'Phone calls and meeting up, 吧, 一起',
  'Health, 怎么样, 有点儿', 'Describing your day', 'Review and mock test',
];
const KHUON: Record<string, string> = { 'hoi-thoai': 'Dialogue', 'tu-vung': 'Vocabulary', 'ngu-phap': 'Grammar', 'han-tu': 'Characters', nghe: 'Listening', noi: 'Speaking', 'bai-tap': 'Exercises', 'kiem-tra': 'Checkpoint test', 'thi-thu': 'Mock HSK 1 test' };
const RIENG: Record<string, { title: string; goal?: string }> = {
  'bat-dau': { title: 'Start here: the path from zero to HSK 6', goal: 'See what the course teaches, how the HSK path works, and where Vietnamese speakers have an edge or slip up.' },
  'b0-thanh-mau': { title: 'Initials (声母): the 21 opening consonants' }, 'b0-van-mau': { title: 'Finals (韵母): 36 simple, compound and nasal finals' }, 'b0-thanh-dieu': { title: 'The four tones and the neutral tone (声调)' },
  'b0-bien-dieu': { title: 'Tone changes: 3rd + 3rd, the half third, 不 and 一' }, 'b0-quy-tac': { title: 'Spelling rules: y/w, ü, iu/ui/un, spacing' }, 'b0-net-chu': { title: 'Basic strokes, stroke order and 10 common radicals' },
  'b0-chao-hoi': { title: 'First greetings: 你好, 谢谢, 对不起, 再见' }, 'b0-bai-tap': { title: 'Lesson 0 exercises: pinyin, tones, tone changes' },
};

function bai(l: Lesson): { title?: string; goal?: string } | undefined {
  if (RIENG[l.id]) return RIENG[l.id];
  const m = /^b(\d+)-(.+)$/.exec(l.id), ten = m && KHUON[m[2]];
  return ten ? { title: `${ten} · Lesson ${m[1]}` } : undefined;
}

export const CH_EN: KhoaEn = {
  title: 'Chinese from zero to HSK 6',
  giaSu: 'Chinese tutor',
  loai: { kana: 'Pinyin', kanji: 'Characters' },
  ngay: (d) => {
    const en = TEN[d.n - 1];
    if (!en) return undefined;
    const cap = /^(HSK \d) · /.exec(d.title ?? '')?.[1], cau = /^(?:HSK \d · )?([\u3400-\u9fff…]+) — /.exec(d.title ?? '')?.[1];
    return `${cap ? `${cap} · ` : ''}${cau ? `${cau} — ` : ''}${en}`;
  },
  bai,
};
