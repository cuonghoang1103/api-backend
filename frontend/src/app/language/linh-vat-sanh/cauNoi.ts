/**
 * Câu tiếng Anh CuongMini nói ở sảnh /language (24/12/2026). Mức A1 tới A2, câu ngắn, không có con số nào phải đọc.
 * `id` là tên tệp tiếng ở /language/cuongmini/<id>.mp3 (thu sẵn, xem scripts/giong-cuongmini/). Đổi chữ `en` thì phải thu lại câu đó.
 */
import type { CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';

export type NhomCau = 'moi' | 'quayLai' | 'nho' | 'nhoLam' | 'on' | 'chuoi' | 'tiep' | 'en' | 'ja' | 'zh' | 'vao' | 'bam';
export interface CauNoi { id: string; nhom: NhomCau; en: string; vi: string; mat: CamXucCuongMini }
const c = (id: string, nhom: NhomCau, en: string, vi: string, mat: CamXucCuongMini = 'vui'): CauNoi => ({ id, nhom, en, vi, mat });

export const CAU_NOI: readonly CauNoi[] = [
  c('moi-1', 'moi', "Hi! I'm CuongMini. Let's learn together!", 'Chào bạn! Mình là CuongMini. Mình cùng học nhé!', 'vay'),
  c('moi-2', 'moi', 'Pick a shop and come in!', 'Chọn một tiệm rồi vào nhé!', 'vay'),
  c('moi-3', 'moi', 'A little every day is enough.', 'Mỗi ngày một chút là đủ.'),
  c('quaylai-1', 'quayLai', 'Welcome back! Are you ready for a new lesson?', 'Mừng bạn quay lại! Sẵn sàng học bài mới chưa?', 'vay'),
  c('quaylai-2', 'quayLai', 'Good to see you! What shall we learn today?', 'Gặp bạn vui quá! Hôm nay học gì nào?', 'vay'),
  c('nho-1', 'nho', "I missed you! Let's do one small lesson.", 'Mình nhớ bạn! Học một bài nhỏ nhé.', 'vay'),
  c('nho-2', 'nho', 'Where have you been? I kept your seat.', 'Bạn đi đâu vậy? Mình giữ chỗ cho bạn đây.', 'nghe'),
  c('nholam-1', 'nhoLam', "It's been a long time. I'm so happy to see you!", 'Lâu quá rồi. Gặp lại bạn mình vui lắm!', 'mung'),
  c('nholam-2', 'nhoLam', "Don't worry. We can start again, step by step.", 'Đừng lo. Mình bắt đầu lại, từng bước một.', 'vay'),
  c('on-1', 'on', 'You have some cards to review today.', 'Hôm nay bạn có vài thẻ cần ôn.', 'nghe'),
  c('on-2', 'on', 'Review first, then a new lesson!', 'Ôn trước, rồi học bài mới!'),
  c('on-3', 'on', 'Old words want to say hello.', 'Mấy từ cũ muốn chào bạn đó.', 'vay'),
  c('chuoi-1', 'chuoi', 'You study every day. Amazing!', 'Ngày nào bạn cũng học. Giỏi quá!', 'mung'),
  c('chuoi-2', 'chuoi', 'Great job! One more step today.', 'Tốt lắm! Hôm nay thêm một bước nữa nhé.'),
  c('tiep-1', 'tiep', "Let's go on with your lesson!", 'Mình học tiếp bài của bạn nhé!'),
  c('tiep-2', 'tiep', 'Your lesson is waiting for you.', 'Bài học đang chờ bạn đó.', 'nghe'),
  c('en-1', 'en', "This is the English shop. Let's listen to some music!", 'Đây là tiệm tiếng Anh. Mình nghe nhạc nào!'),
  c('en-2', 'en', 'English? Good choice!', 'Tiếng Anh à? Chọn hay đó!'),
  c('en-3', 'en', 'Say it with me: practice makes perfect!', 'Đọc theo mình nhé: có công mài sắt, có ngày nên kim!', 'nghe'),
  c('ja-1', 'ja', 'This is the Japanese station. All aboard!', 'Đây là ga tiếng Nhật. Lên tàu thôi!'),
  c('ja-2', 'ja', 'Japanese? The train is ready!', 'Tiếng Nhật à? Tàu sẵn sàng rồi!'),
  c('ja-3', 'ja', "Let's take the train to Japanese!", 'Mình lên tàu đi học tiếng Nhật nào!', 'mung'),
  c('zh-1', 'zh', 'This is the Chinese shop. So many characters!', 'Đây là tiệm tiếng Trung. Nhiều chữ ghê!'),
  c('zh-2', 'zh', "Chinese? Let's open a drawer!", 'Tiếng Trung à? Mình mở một ngăn tủ nào!'),
  c('zh-3', 'zh', 'Every drawer has a new word.', 'Ngăn nào cũng có một từ mới.', 'nghe'),
  c('vao-1', 'vao', 'Come in!', 'Mời vào!', 'vay'),
  c('vao-2', 'vao', "Let's go!", 'Đi thôi!', 'vay'),
  c('vao-3', 'vao', 'Follow me!', 'Theo mình nhé!', 'vay'),
  c('bam-1', 'bam', 'Hee hee, that tickles!', 'Hi hi, nhột quá!', 'mung'),
  c('bam-2', 'bam', 'You can do it!', 'Bạn làm được mà!', 'mung'),
  c('bam-3', 'bam', 'I like learning with you.', 'Mình thích học cùng bạn.', 'vay'),
  c('bam-4', 'bam', 'Listen, repeat, and smile.', 'Nghe, đọc theo, rồi mỉm cười.', 'nghe'),
  c('bam-5', 'bam', 'Mistakes are okay. Try again!', 'Sai cũng không sao. Thử lại nào!'),
  c('bam-6', 'bam', 'What is your favorite word?', 'Bạn thích từ nào nhất?', 'nghe'),
  c('bam-7', 'bam', 'Drink some water, then study!', 'Uống miếng nước rồi học nhé!'),
  c('bam-8', 'bam', 'Speak slowly. Speak clearly.', 'Nói chậm thôi. Nói cho rõ.', 'nghe'),
  c('bam-9', 'bam', "Let's learn one new word now.", 'Giờ mình học một từ mới nhé.'),
  c('bam-10', 'bam', 'You are doing very well.', 'Bạn đang làm rất tốt.', 'mung'),
  c('bam-11', 'bam', 'Good morning! Good evening! Hello!', 'Chào buổi sáng! Chào buổi tối! Xin chào!', 'vay'),
  c('bam-12', 'bam', "Don't give up. I'm here with you.", 'Đừng bỏ cuộc. Có mình ở đây.', 'vay'),
];

export interface TinhHinhSanh { vangNgay: number | null; due: number; streak?: number; dangHoc: boolean }
/** Vắng lâu trước hết, rồi thẻ cần ôn, chuỗi ngày, vừa quay lại, đang học dở, người mới. */
export function nhomTheoTinhHinh({ vangNgay: v, due, streak, dangHoc }: TinhHinhSanh): NhomCau {
  if (v !== null && v >= 7) return 'nhoLam'; if (v !== null && v >= 3) return 'nho'; if (due > 0) return 'on'; if (streak && streak >= 3) return 'chuoi'; if (v !== null && v >= 1) return 'quayLai'; return dangHoc ? 'tiep' : 'moi';
}
/** Một câu trong nhóm, tránh câu vừa nói. */
export function chonCau(nhom: NhomCau, truoc?: string, ngau = Math.random()): CauNoi {
  const ds = CAU_NOI.filter((x) => x.nhom === nhom && x.id !== truoc); return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))];
}
