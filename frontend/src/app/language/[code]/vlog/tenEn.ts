/** Tên bằng tiếng Anh của khoá Quay vlog và dạy khoá cho giao diện EN. Nội dung bài ở data.ts và ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "vld": "<ngày>-<phần>". */
const TEN: Record<string, string> = {
  '1-nghe': 'Listen: what do you say in the first ten seconds?', '1-noi-theo': 'Repeat and swap: hook, promise, start, close', '1-tu-noi': 'Answer picky viewers and record your opening and ending',
  '2-nghe': 'Listen: who is this channel for?', '2-noi-theo': 'Repeat and swap: how long, who for, what is coming', '2-tu-noi': 'Answer an interviewer and introduce your channel in 45 seconds',
  '3-nghe': 'Listen: a day that did not go as planned', '3-noi-theo': 'Repeat and swap: doing it, just did it, ended up doing it', '3-tu-noi': 'Say what you are doing now and record a 60-second vlog',
  '4-nghe': "Listen: a tour of Trinh's office", '4-noi-theo': 'Repeat and swap: where things are and how they feel', '4-tu-noi': 'Answer visitors and give a 60-second tour', '4-kiem-tra': 'Checkpoint test 1 (Days 1–4)',
  '5-nghe': 'Listen: put the paper down', '5-noi-theo': 'Repeat and swap: stay on track, say it more simply', '5-tu-noi': 'Say it again more simply and talk for 75 seconds from five key words',
  '6-nghe': 'Listen: the first minute of lesson one', '6-noi-theo': 'Repeat and swap: what we cover, what you need, how we go', '6-tu-noi': 'Reassure your students and open a lesson in 60 seconds',
  '7-nghe': 'Listen: what is Git like?', '7-noi-theo': 'Repeat and swap: define it, compare it, say what it does', '7-tu-noi': 'Answer simple questions and explain one idea in 60 seconds',
  '8-nghe': 'Listen: typing and talking', '8-noi-theo': 'Repeat and swap: point to the place, point to the change', '8-tu-noi': 'Guide lost students and record a 90-second demo', '8-kiem-tra': 'Checkpoint test 2 (Days 5–8)',
  '9-nghe': "Listen: don't be afraid of red text", '9-noi-theo': 'Repeat and swap: read it, guess, try, fix', '9-tu-noi': 'Help from a distance and fix one error in 90 seconds',
  '10-nghe': 'Listen: the first live Q&A', '10-noi-theo': 'Repeat and swap: invite questions, check, promise an answer', '10-tu-noi': 'Six student questions and a 90-second Q&A video',
  '11-nghe': 'Listen: homework and feedback', '11-noi-theo': 'Repeat and swap: give a task, praise, suggest', '11-tu-noi': 'Answer homework messages, then give a task and feedback',
  '12-nghe': 'Listen: the last minute of a course', '12-noi-theo': 'Repeat and swap: recap, one idea, one action', '12-tu-noi': 'Questions after class and a 3-minute mini lesson', '12-kiem-tra': 'Final test (Days 9–12, with review of 1–8)',
};

export const VLOG_EN: KhoaEn = {
  title: 'Vlogging and teaching in English · A2 to B1',
  giaSu: 'English tutor',
  bai: (l) => {
    if (l.id === 'vl-bat-dau') return { title: 'Start here: from speaking to recording', goal: 'See who the course is for, what the 12 days cover and what you need before you record.' };
    if (l.id === 'vl-tra-cum-cau') return { title: 'Reference: phrases in this course', goal: 'Find any phrase you have learned, filter by day, hide the meanings to test yourself and play the audio.' };
    const m = /^vld(\d+)-(.+)$/.exec(l.id);
    if (!m) return undefined;
    const t = TEN[`${m[1]}-${m[2]}`] ?? (m[2] === 'kiem-nhanh' ? `Day ${m[1]} quick check` : undefined);
    return t ? { title: t } : undefined;
  },
  chuoi: {
    'Học trước: Bắc cầu nghe nói A1 → A2': 'Before this: Listening and speaking bridge, A1 → A2',
    'Học song song: Tiếng Anh giao tiếp 30 ngày (A2 → B2)': 'Alongside: Everyday English, 30 days (A2 → B2)',
    'Kiểm tra nói A2, B1, B2 (tự thu âm, tự chấm)': 'Speaking check A2, B1, B2 (record and score yourself)',
    'Hỏi đáp: 160 câu trả lời ngắn và đầy đủ': 'Q&A: 160 questions with short and full answers',
    'Học song song: Ra lệnh cho trợ lý và họp bằng tiếng Anh (8 ngày)': 'Alongside: Voice commands and meetings in English (8 days)',
  },
};
