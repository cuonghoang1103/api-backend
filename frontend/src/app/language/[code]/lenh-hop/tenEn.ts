/** Tên bằng tiếng Anh của khoá Ra lệnh và họp cho giao diện EN. Nội dung bài ở data.ts và ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "lhd": "<ngày>-<phần>". */
const TEN: Record<string, string> = {
  '1-nghe': 'Listen: both hands in the dough', '1-noi-theo': 'Repeat and swap: name the exact thing you need', '1-tu-noi': 'Answer your assistant and start the day without a mouse',
  '2-nghe': 'Listen: do not send it yet', '2-noi-theo': 'Repeat and swap: change, add, take out, leave alone', '2-tu-noi': 'Stop it in time and edit an email by voice',
  '3-nghe': 'Listen: wrong folder!', '3-noi-theo': 'Repeat and swap: stop, undo, carry on', '3-tu-noi': 'React to updates and hand over a long job',
  '4-nghe': 'Listen: fifteen, not fifty', '4-noi-theo': 'Repeat and swap: this one, not that one', '4-tu-noi': 'Catch the mistake and hand over a whole job by voice', '4-kiem-tra': 'Checkpoint test 1 (Days 1–4)',
  '5-nghe': 'Listen: a five-minute stand-up', '5-noi-theo': 'Repeat and swap: done, doing, stuck, need', '5-tu-noi': 'Answer the team lead and give a 45-second update',
  '6-nghe': 'Listen: what is a soft launch?', '6-noi-theo': 'Repeat and swap: ask about the part you missed', '6-tu-noi': 'Five vague requests and asking until it is clear',
  '7-nghe': 'Listen: one more job before Monday?', '7-noi-theo': 'Repeat and swap: suggest, raise a concern, say no', '7-tu-noi': 'Five hard requests and a no with another option',
  '8-nghe': 'Listen: who does it, and by when?', '8-noi-theo': 'Repeat and swap: what, who, when', '8-tu-noi': 'The last two minutes and a 60-second wrap-up', '8-kiem-tra': 'Checkpoint test 2 (Days 5–8)',
};

export const LENH_HOP_EN: KhoaEn = {
  title: 'Voice commands and meetings in English · A2 to B1',
  giaSu: 'English tutor',
  bai: (l) => {
    if (l.id === 'lh-bat-dau') return { title: 'Start here: clear with machines, polite with people', goal: 'See who the course is for, what the 8 days cover and how to practice without a voice assistant.' };
    if (l.id === 'lh-tra-cum-cau') return { title: 'Reference: phrases in this course', goal: 'Find any phrase you have learned, filter by day, hide the meanings to test yourself and play the audio.' };
    const m = /^lhd(\d+)-(.+)$/.exec(l.id);
    if (!m) return undefined;
    const t = TEN[`${m[1]}-${m[2]}`] ?? (m[2] === 'kiem-nhanh' ? `Day ${m[1]} quick check` : undefined);
    return t ? { title: t } : undefined;
  },
  chuoi: {
    'Học trước: Bắc cầu nghe nói A1 → A2': 'Before this: Listening and speaking bridge, A1 → A2',
    'Học song song: Quay vlog và dạy khoá bằng tiếng Anh (12 ngày)': 'Alongside: Vlogging and teaching in English (12 days)',
    'Đọc thêm: Tiếng Anh kỹ thuật khi đi làm (ticket, email, họp khách)': 'Read more: Technical English at work (tickets, email, client meetings)',
  },
};
