/** Tên in trên bìa đĩa và hoạ tiết của bìa. Chỉ là nhãn trang trí: tên bài thật luôn nằm ở tờ ghi cạnh đĩa. */
import type { Course } from '@/components/sach-hoc/course';
import type { Day } from '@/components/sach-hoc/types';

/** Tập 1: tên ngắn tiếng Anh theo điểm chính của từng ngày. Tập khác chưa đặt thì suy từ tên bài đầu tiên. */
const TAP_1 = [
  'Simple Present', 'Keywords', 'Pronouns', 'Yes or No', 'Countable Nouns', 'My Opinion', 'Adjectives & Adverbs', 'Free Time',
  'Past & Present', 'Habits', 'Collocation', 'Not Given', 'Modal Verbs', 'Both Views', 'Passive Voice',
];
export function tenDia(course: Course, day: Day): { ten: string; lang?: string } {
  const t = course.stage === 'sach1' ? TAP_1[day.n - 1] : undefined;
  if (t) return { ten: t, lang: 'en' };
  const goc = (day.title ?? day.lessons[0]?.title ?? '').replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');
  const anh = goc.match(/\(([A-Za-z][A-Za-z &'’/-]{3,28})\)/)?.[1];
  if (anh) return { ten: anh, lang: 'en' };
  return { ten: goc.split(/\s*[:—(,]\s*/)[0] || course.dayName(day.n) };
}

const DEN = '#17110f', CAM = '#E8501C', HONG = '#EFA5B4', VANG = '#F2BC2E', KEM = '#F1E9E2', DO = '#9E2213', XAM = '#C9C2B6';
/** [nền, hoạ tiết 1, hoạ tiết 2, chữ] — chữ luôn đủ tương phản với nền. */
const BO: [string, string, string, string][] = [
  [VANG, DEN, CAM, DEN], [HONG, DO, KEM, '#7a1609'], [CAM, DEN, VANG, DEN], [KEM, CAM, DEN, DEN], [DEN, HONG, CAM, HONG],
  [DO, VANG, KEM, VANG], [XAM, DEN, DO, DEN], [VANG, DO, DEN, '#7a1609'], [DEN, KEM, CAM, KEM], [CAM, KEM, DEN, DEN],
];
function hoaTiet(i: number): string {
  const [n, a, b] = BO[i % BO.length];
  const che = `linear-gradient(${n} 45%, transparent 45.2%), `;
  return [
    `radial-gradient(circle at 50% 118%, ${a} 0 15%, ${b} 15.2% 24%, ${a} 24.2% 33%, ${b} 33.2% 42%, ${a} 42.2% 51%, transparent 51.2%)`,
    `radial-gradient(circle at 68% 66%, ${a} 0 27%, transparent 27.4%), linear-gradient(90deg, transparent 0 68%, ${b} 68.2%)`,
    `linear-gradient(transparent 0 46%, ${a} 46.2% 51%, transparent 51.2% 55%, ${a} 55.2% 62%, transparent 62.2% 66%, ${a} 66.2% 76%, transparent 76.2% 80%, ${a} 80.2%)`,
    `repeating-conic-gradient(from 0deg at 50% 100%, ${a} 0 7.5deg, transparent 7.8deg 15deg) 0 100%/100% 60% no-repeat`,
    `${che}radial-gradient(circle, ${a} 0 34%, transparent 36%) 0 100%/20% 20%`,
    `${che}linear-gradient(135deg, transparent 0 50%, ${a} 50.2% 58%, transparent 58.2% 63%, ${b} 63.2% 71%, transparent 71.2% 76%, ${a} 76.2% 84%, transparent 84.2% 89%, ${b} 89.2%)`,
    `radial-gradient(circle at 26% 74%, ${a} 0 19%, transparent 19.4%), radial-gradient(circle at 74% 74%, ${b} 0 19%, transparent 19.4%)`,
  ][(i * 3) % 7];
}
export function kieuBia(i: number, ten: string) {
  const [nen, , , chu] = BO[i % BO.length];
  const dai = Math.max(...ten.split(' ').map((w) => w.length));
  const co = Math.min(ten.split(' ').length > 2 ? 12.4 : 18.5, 136 / Math.max(dai, 7));
  return { nen, chu, hinh: hoaTiet(i), co: `${co}cqw` };
}
