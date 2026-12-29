/** Tên bằng tiếng Anh của khoá Bắc cầu nghe–nói cho giao diện EN. Nội dung bài ở data.ts và ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "bcd": "<ngày>-<phần>". */
const TEN: Record<string, string> = {
  '1-nghe': 'Listen: first time at the English corner', '1-noi-theo': 'Repeat and swap: hometown, home and work', '1-tu-noi': 'Surprise questions and a 30-second introduction',
  '2-nghe': 'Listen: a normal day', '2-noi-theo': 'Repeat and swap: before, after, how long', '2-tu-noi': 'Surprise questions and your day in 45 seconds',
  '3-nghe': 'Listen: a phone call on a noisy street', '3-noi-theo': 'Repeat and swap: ask about the one part you missed', '3-tu-noi': 'Ask back fast and pass on a voice message',
  '4-nghe': 'Listen: the floating market and the mic', '4-noi-theo': 'Repeat and swap: tell a story, ask for more', '4-tu-noi': 'Surprise questions and your weekend in one minute',
  '5-nghe': 'Listen: a photo at the café', '5-noi-theo': 'Review and connect: four days in one talk', '5-tu-noi': 'One-minute talk: me and my week', '5-kiem-tra': 'Checkpoint test 1 (Days 1–4)',
  '6-nghe': 'Listen: what are you doing this weekend?', '6-noi-theo': 'Repeat and swap: sure, planned or maybe', '6-tu-noi': 'Surprise questions and your weekend plans',
  '7-nghe': 'Listen: finding a time for two', '7-noi-theo': 'Repeat and swap: suggest, change, confirm', '7-tu-noi': 'Surprise invitations and a full arrangement',
  '8-nghe': 'Listen: getting the room ready', '8-noi-theo': 'Repeat and swap: ask, agree, say not now', '8-tu-noi': 'Surprise requests and voice commands for your computer',
  '9-nghe': 'Listen: a lost visitor', '9-noi-theo': 'Repeat and swap: look for, go along, arrive', '9-tu-noi': 'Repeat directions back and guide someone near your home',
  '10-nghe': 'Listen: four friends, one morning', '10-noi-theo': 'Review and connect: a plan people can follow', '10-tu-noi': 'Longer talk: plan a day out', '10-kiem-tra': 'Checkpoint test 2 (Days 6–9)',
  '11-nghe': 'Listen: headphones for the flight', '11-noi-theo': 'Repeat and swap: this one, that one, another one', '11-tu-noi': 'Surprise questions and something you bought',
  '12-nghe': 'Listen: two microphones', '12-noi-theo': 'Repeat and swap: better, best, not as good', '12-tu-noi': 'Surprise questions and choosing one of two',
  '13-nghe': 'Listen: no voice on filming day', '13-noi-theo': 'Repeat and swap: what is wrong, what you need', '13-tu-noi': 'Surprise questions and asking for a day off',
  '14-nghe': 'Listen: a day at the repair shop', '14-noi-theo': 'Repeat and swap: what you look after, what you have to do', '14-tu-noi': 'Surprise questions and your job in one minute',
  '15-nghe': 'Listen: Vy speaks to twelve people', '15-noi-theo': 'Review and connect: a talk people believe', '15-tu-noi': '75-second talk: something you use or your job', '15-kiem-tra': 'Checkpoint test 3 (Days 11–14)',
  '16-nghe': 'Listen: where is the blue button?', '16-noi-theo': 'Repeat and swap: where to look, what to do, what you see', '16-tu-noi': 'Help someone who is stuck and guide four steps',
  '17-nghe': 'Listen: a funny story on the train', '17-noi-theo': 'Repeat and swap: I was doing this when that happened', '17-tu-noi': 'Surprise questions and your story in one minute',
  '18-nghe': 'Listen: learning with videos or books?', '18-noi-theo': 'Repeat and swap: opinion, reason, example', '18-tu-noi': 'Surprise questions and one opinion in 45 seconds',
  '19-nghe': 'Listen: a first video at the repair shop', '19-noi-theo': 'Repeat and swap: open, slip, keep going, close', '19-tu-noi': 'Answer while the camera is on and record 60 seconds',
  '20-nghe': 'Listen: the night before a new job', '20-noi-theo': 'Review and connect: twelve situations from the course', '20-tu-noi': 'Two-minute talk: me, a story, an opinion, what is next', '20-kiem-tra': 'Final test (Days 1–19)',
};

export const BAC_CAU_EN: KhoaEn = {
  title: 'Listening and speaking bridge · A1 to A2',
  giaSu: 'English tutor',
  bai: (l) => {
    if (l.id === 'bc-bat-dau') return { title: 'Start here: from single sentences to a one-minute talk', goal: 'See who the course is for, how the 20 days fit together, what each day covers and how to change the audio speed.' };
    if (l.id === 'bc-tra-cum-cau') return { title: 'Reference: phrases in this course', goal: 'Find any phrase you have learned, filter by day, hide the meanings to test yourself and play the audio.' };
    const m = /^bcd(\d+)-(.+)$/.exec(l.id);
    if (!m) return undefined;
    const n = Number(m[1]);
    const t = TEN[`${n}-${m[2]}`] ?? (m[2] === 'kiem-nhanh' ? `Day ${n} quick check` : undefined);
    return t ? { title: t } : undefined;
  },
  chuoi: {
    'Học trước: Tiếng Anh từ số 0': 'Before this: English from zero',
    'Học tiếp: Tiếng Anh giao tiếp 30 ngày (A2 → B2)': 'Next: Everyday English, 30 days (A2 → B2)',
    'Học tiếp: Quay vlog và dạy khoá bằng tiếng Anh (12 ngày)': 'Next: Vlogging and teaching in English (12 days)',
    'Kiểm tra nói A2, B1, B2 (tự thu âm, tự chấm)': 'Speaking check A2, B1, B2 (record and score yourself)',
    'Hỏi đáp: 160 câu trả lời ngắn và đầy đủ': 'Q&A: 160 questions with short and full answers',
    'Học tiếp: Ra lệnh cho trợ lý và họp bằng tiếng Anh (8 ngày)': 'Next: Voice commands and meetings in English (8 days)',
    '1000 câu nền: luyện dịch hai chiều': '1,000 core sentences: translate both ways',
  },
};
