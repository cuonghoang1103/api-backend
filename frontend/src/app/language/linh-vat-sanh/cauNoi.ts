/**
 * Câu CuongMini nói ở sảnh /language và lúc vừa vào khoá (24/12/2026). Chưa chọn tiệm nào thì nói tiếng Anh; tới tiệm nào thì nói đúng tiếng đó.
 * Tiếng Anh mức A1 tới A2 (bảng ở tệp này), tiếng Nhật N5 và tiếng Trung HSK 1 (cauNhatTrung.ts). Câu ngắn, không có con số nào phải đọc.
 * `id` là tên tệp tiếng ở /sounds/cuongmini/<id>.mp3 (thu sẵn, xem scripts/giong-cuongmini/). Đổi chữ thì phải thu lại câu đó.
 */
import type { CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import { CAU_NHAT_TRUNG } from './cauNhatTrung';

export type NhomCau = 'moi' | 'quayLai' | 'nho' | 'nhoLam' | 'on' | 'chuoi' | 'tiep' | 'en' | 'ja' | 'zh' | 'vao' | 'vaoJa' | 'vaoZh' | 'chaoEn' | 'chaoJa' | 'chaoZh' | 'bam';
export type TiengNoi = 'en' | 'ja' | 'zh';
/** `chu`: câu nói, ghi cách đọc dạng {日本語|にほんご}. `latin`: romaji hoặc pinyin cả câu. `vi`, `en`: nghĩa (câu tiếng Anh thì `en` chính là câu nói). */
export interface CauNoi { id: string; nhom: NhomCau; tieng: TiengNoi; chu: string; latin?: string; en: string; vi: string; mat: CamXucCuongMini }
const c = (id: string, nhom: NhomCau, en: string, vi: string, mat: CamXucCuongMini = 'vui'): CauNoi => ({ id, nhom, tieng: 'en', chu: en, en, vi, mat });

const CAU_ANH: readonly CauNoi[] = [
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
  c('bam-13', 'bam', 'Which language do you like today?', 'Hôm nay bạn thích tiếng nào?', 'nghe'),
  c('bam-14', 'bam', 'One word, one smile, one step.', 'Một từ, một nụ cười, một bước.'),
  c('bam-15', 'bam', "Let's take it slow and have fun!", 'Mình học từ từ và thật vui nhé!'),
  c('bam-16', 'bam', 'You are my best friend!', 'Bạn là bạn thân của mình!', 'mung'),
  c('en-4', 'en', 'Hello! Come and learn English with me.', 'Chào bạn! Vào học tiếng Anh với mình nhé.', 'vay'),
  c('en-5', 'en', 'English is fun. Let me show you!', 'Tiếng Anh vui lắm. Để mình chỉ cho!'),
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
/** Câu chào lúc vừa vào khoá tiếng Anh dùng lại các câu đã thu ở trên. */
const CHAO_ANH = ['quaylai-1', 'tiep-1', 'moi-3', 'bam-2', 'bam-8'];
export const CAU_NOI: readonly CauNoi[] = [...CAU_ANH, ...CAU_NHAT_TRUNG];

/** Tiếng nào đã thu xong. Chưa có tiếng thì chỉ hiện chữ, không đọc thay bằng tiếng khác. */
export const CO_TIENG: Record<TiengNoi, boolean> = { en: true, ja: false, zh: false };
export const NHOM_VAO: Record<TiengNoi, NhomCau> = { en: 'vao', ja: 'vaoJa', zh: 'vaoZh' };
export const NHOM_CHAO: Record<TiengNoi, NhomCau> = { en: 'chaoEn', ja: 'chaoJa', zh: 'chaoZh' };
/** Tách {chữ|cách đọc} thành từng đoạn để vẽ chữ nhỏ trên đầu. */
export const tachDoc = (chu: string): [chu: string, doc?: string][] => chu.split(/(\{[^{}|]+\|[^{}|]+\})/).filter(Boolean).map((x) => { const m = /^\{([^|]+)\|([^}]+)\}$/.exec(x); return m ? [m[1], m[2]] : [x]; });
export const chuTron = (chu: string) => tachDoc(chu).map(([x]) => x).join('');

export interface TinhHinhSanh { vangNgay: number | null; due: number; streak?: number; dangHoc: boolean }
/** Vắng lâu trước hết, rồi thẻ cần ôn, chuỗi ngày, vừa quay lại, đang học dở, người mới. */
export function nhomTheoTinhHinh({ vangNgay: v, due, streak, dangHoc }: TinhHinhSanh): NhomCau {
  if (v !== null && v >= 7) return 'nhoLam'; if (v !== null && v >= 3) return 'nho'; if (due > 0) return 'on'; if (streak && streak >= 3) return 'chuoi'; if (v !== null && v >= 1) return 'quayLai'; return dangHoc ? 'tiep' : 'moi';
}
/** Một câu trong nhóm, tránh câu vừa nói. */
export function chonCau(nhom: NhomCau, truoc?: string, ngau = Math.random()): CauNoi {
  const ds = CAU_NOI.filter((x) => (nhom === 'chaoEn' ? CHAO_ANH.includes(x.id) : x.nhom === nhom) && x.id !== truoc); return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))];
}
