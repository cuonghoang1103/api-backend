/** Tên bằng tiếng Anh của khoá Bắc cầu nghe–nói cho giao diện EN. Nội dung bài ở data.ts và ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "bcd": "<ngày>-<phần>". */
const TEN: Record<string, string> = {
  '1-nghe': 'Listen: first time at the English corner', '1-noi-theo': 'Repeat and swap: hometown, home and work', '1-tu-noi': 'Surprise questions and a 30-second introduction',
  '2-nghe': 'Listen: a normal day', '2-noi-theo': 'Repeat and swap: before, after, how long', '2-tu-noi': 'Surprise questions and your day in 45 seconds',
  '3-nghe': 'Listen: a phone call on a noisy street', '3-noi-theo': 'Repeat and swap: ask about the one part you missed', '3-tu-noi': 'Ask back fast and pass on a voice message',
  '4-nghe': 'Listen: the floating market and the mic', '4-noi-theo': 'Repeat and swap: tell a story, ask for more', '4-tu-noi': 'Surprise questions and your weekend in one minute',
  '5-nghe': 'Listen: a photo at the café', '5-noi-theo': 'Review and connect: four days in one talk', '5-tu-noi': 'One-minute talk: me and my week', '5-kiem-tra': 'Checkpoint test 1 (Days 1–4)',
};
/** Ngày chưa soạn: [chủ đề, bài tự nói], cùng thứ tự với MUC_LUC ở data.ts. */
const SAP_CO: Record<number, [string, string]> = {
  6: ['plans', 'weekend plans and reasons'], 7: ['making arrangements', 'invite, pick a time, confirm'], 8: ['asking for help and short computer commands', 'ask a favor and say yes'],
  9: ['asking the way outdoors', 'directions near your home'], 10: ['review of Days 6–9', 'plan a day out'], 11: ['shopping', 'ask, try, buy or walk away'], 12: ['comparing two things', 'choose one and say why'],
  13: ['health', 'say what is wrong and ask to go home'], 14: ['work', 'describe your job in one minute'], 15: ['review of Days 11–14', 'present a product or a job'],
  16: ['explaining a step on screen', 'guide someone through four steps'], 17: ['short stories', 'a one-minute story'], 18: ['simple opinions', 'opinion, reason, example'],
  19: ['making a short video', 'record 60 seconds and recover from mistakes'], 20: ['full review', 'a two-minute talk'],
};

export const BAC_CAU_EN: KhoaEn = {
  title: 'Listening and speaking bridge · A1 to A2',
  giaSu: 'English tutor',
  bai: (l) => {
    if (l.id === 'bc-bat-dau') return { title: 'Start here: from single sentences to a one-minute talk', goal: 'See who the course is for, which days are ready, what each day covers and how to change the audio speed.' };
    if (l.id === 'bc-tra-cum-cau') return { title: 'Reference: phrases in this course', goal: 'Find any phrase you have learned, filter by day, hide the meanings to test yourself and play the audio.' };
    const m = /^bcd(\d+)-(.+)$/.exec(l.id);
    if (!m) return undefined;
    const n = Number(m[1]), sap = SAP_CO[n];
    const t = TEN[`${n}-${m[2]}`] ?? (m[2] === 'kiem-nhanh' ? `Day ${n} quick check` : undefined)
      ?? (sap && ({ 1: `Listen: ${sap[0]}`, 2: `Repeat and swap: ${sap[0]}`, 3: `Speak up: ${sap[1]}`, 4: n % 5 ? `Day ${n} quick check` : `Checkpoint test ${n / 5}` } as Record<string, string>)[m[2]]);
    return t ? { title: t } : undefined;
  },
  chuoi: {
    'Học trước: Tiếng Anh từ số 0': 'Before this: English from zero',
    'Học tiếp: Tiếng Anh giao tiếp 30 ngày (A2 → B2)': 'Next: Everyday English, 30 days (A2 → B2)',
    '1000 câu nền: luyện dịch hai chiều': '1,000 core sentences: translate both ways',
  },
};
