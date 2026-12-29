/** Tên bằng tiếng Anh của khoá Quay vlog và dạy khoá cho giao diện EN. Nội dung bài ở data.ts và ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "vld": "<ngày>-<phần>". */
const TEN: Record<string, string> = {
  '1-nghe': 'Listen: what do you say in the first ten seconds?', '1-noi-theo': 'Repeat and swap: hook, promise, start, close', '1-tu-noi': 'Answer picky viewers and record your opening and ending',
  '2-nghe': 'Listen: who is this channel for?', '2-noi-theo': 'Repeat and swap: how long, who for, what is coming', '2-tu-noi': 'Answer an interviewer and introduce your channel in 45 seconds',
  '3-nghe': 'Listen: a day that did not go as planned', '3-noi-theo': 'Repeat and swap: doing it, just did it, ended up doing it', '3-tu-noi': 'Say what you are doing now and record a 60-second vlog',
  '4-nghe': "Listen: a tour of Trinh's office", '4-noi-theo': 'Repeat and swap: where things are and how they feel', '4-tu-noi': 'Answer visitors and give a 60-second tour', '4-kiem-tra': 'Checkpoint test 1 (Days 1–4)',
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
  },
};
