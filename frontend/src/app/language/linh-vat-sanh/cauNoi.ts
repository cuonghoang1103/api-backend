/**
 * Câu CuongMini nói ở sảnh /language và lúc vừa vào khoá (24/12/2026). Chưa chọn tiệm nào thì nói tiếng Anh; tới tiệm nào thì nói đúng tiếng đó.
 * Tiếng Anh mức A1 tới A2 (bảng ở tệp này), tiếng Nhật N5 và tiếng Trung HSK 1 (cauNhatTrung.ts). Câu ngắn, không có con số nào phải đọc.
 * `id` là tên tệp tiếng ở /sounds/cuongmini/<id>.mp3 (thu sẵn, xem scripts/giong-cuongmini/). Đổi chữ thì phải thu lại câu đó.
 */
import type { CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import { CAU_NHAT_TRUNG } from './cauNhatTrung';

export type NhomCau = 'moi' | 'quayLai' | 'nho' | 'nhoLam' | 'on' | 'chuoi' | 'tiep' | 'en' | 'ja' | 'zh' | 'vao' | 'vaoJa' | 'vaoZh' | 'chaoEn' | 'chaoJa' | 'chaoZh' | 'bam' | 'ranh' | 'ranhJa' | 'ranhZh' | 'lai' | 'laiJa' | 'laiZh';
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
  // Câu nói lúc rảnh, cứ nửa phút một câu.
  c('ranh-1', 'ranh', "It's nice to sit here with you.", 'Ngồi đây với bạn thích thật.', 'nghe'),
  c('ranh-2', 'ranh', 'What did you do today? Tell me in English!', 'Hôm nay bạn làm gì? Kể mình nghe bằng tiếng Anh nhé!', 'nghe'),
  c('ranh-3', 'ranh', "Look around. It's so pretty here!", 'Nhìn quanh xem. Ở đây đẹp quá!', 'vui'),
  c('ranh-4', 'ranh', 'I like small steps. They go far.', 'Mình thích những bước nhỏ. Đi mãi cũng xa.', 'vui'),
  c('ranh-5', 'ranh', 'Say hello to a friend in English today.', 'Hôm nay thử chào một người bạn bằng tiếng Anh nhé.', 'vay'),
  c('ranh-6', 'ranh', "Can you hear me? I'm practicing too!", 'Bạn nghe mình rõ không? Mình cũng đang luyện đó!', 'nghe'),
  c('ranh-7', 'ranh', 'My favorite word is friend.', 'Từ mình thích nhất là friend, bạn bè.', 'vui'),
  c('ranh-8', 'ranh', "Take a deep breath. Ready? Let's go!", 'Hít thật sâu nào. Sẵn sàng chưa? Đi thôi!', 'vui'),
  c('ranh-9', 'ranh', 'Do you like music? Songs teach us new words.', 'Bạn thích nhạc không? Bài hát dạy mình từ mới đó.', 'nghe'),
  c('ranh-10', 'ranh', "I'm not sleepy. Well, maybe a little.", 'Mình không buồn ngủ đâu. À thì, chắc một chút.', 'vui'),
  c('ranh-11', 'ranh', 'Read one line out loud. Your voice is great!', 'Đọc to một dòng đi. Giọng bạn hay lắm!', 'mung'),
  c('ranh-12', 'ranh', 'Every big tree was once a small seed.', 'Cây lớn nào cũng từng là hạt nhỏ.', 'vui'),
  c('ranh-13', 'ranh', 'Any door is a good door. Just knock!', 'Cửa nào cũng hay. Cứ gõ đi!', 'vay'),
  c('ranh-14', 'ranh', 'I can wait. Take your time.', 'Mình đợi được mà. Bạn cứ thong thả.', 'vay'),
  c('ranh-15', 'ranh', 'Let me think. Hmm, I like today!', 'Để mình nghĩ xem. Ừm, mình thích hôm nay!', 'vui'),
  c('ranh-16', 'ranh', 'Questions are good. Ask me anything!', 'Hỏi là tốt. Hỏi mình gì cũng được!', 'vay'),
  c('ranh-17', 'ranh', 'Did you smile today? I did!', 'Hôm nay bạn cười chưa? Mình cười rồi!', 'mung'),
  c('ranh-18', 'ranh', 'New words are like new friends.', 'Từ mới cũng như bạn mới vậy.', 'vui'),
  c('ranh-19', 'ranh', 'My battery is full of happy words!', 'Pin của mình đầy ắp những từ vui!', 'mung'),
  c('ranh-20', 'ranh', 'Close your eyes and say one new word.', 'Nhắm mắt lại và đọc một từ mới nào.', 'nghe'),
  c('ranh-21', 'ranh', 'Short lessons are good lessons.', 'Bài ngắn là bài hay.', 'vui'),
  c('ranh-22', 'ranh', 'Wow, you came here! That makes my day.', 'Oa, bạn tới rồi! Mình vui cả ngày luôn.', 'mung'),
  c('ranh-23', 'ranh', "Let's play! Find something blue and say its name.", 'Chơi nào! Tìm một thứ màu xanh dương rồi gọi tên nó.', 'vui'),
  c('ranh-24', 'ranh', "I'm a little robot, and I love to listen.", 'Mình là robot nhỏ, và mình rất thích lắng nghe.', 'nghe'),
  c('ranh-25', 'ranh', "Choose a door. I'll go with you!", 'Chọn một cánh cửa đi. Mình đi cùng bạn!', 'vay'),
  // Gặp lại ở tiệm, và mỗi câu dạy một từ hay một mẹo nhỏ (25/12/2026).
  c('lai-1', 'lai', 'Oh, you came back!', 'Ơ, bạn quay lại rồi!', 'vay'),
  c('lai-2', 'lai', 'Welcome back to the English shop!', 'Mừng bạn quay lại tiệm tiếng Anh!', 'vay'),
  c('lai-3', 'lai', 'English again? Yay!', 'Lại tiếng Anh à? Thích quá!', 'vay'),
  c('lai-4', 'lai', 'I saved this spot for you.', 'Mình giữ chỗ này cho bạn đó.', 'vay'),
  c('lai-5', 'lai', 'You and me, one more time!', 'Mình với bạn, thêm lần nữa nào!', 'vay'),
  c('lai-6', 'lai', 'Hello again, my friend!', 'Chào lại nhé, bạn của mình!', 'vay'),
  c('ranh-26', 'ranh', 'Hello, hi, hey. They all say the same thing!', 'Hello, hi, hey. Đều là lời chào cả!', 'nghe'),
  c('ranh-27', 'ranh', 'Cute means lovely. Like me!', 'Cute là dễ thương. Giống mình đấy!', 'nghe'),
  c('ranh-28', 'ranh', 'Say thank you, and people smile.', 'Nói thank you là ai cũng cười.', 'nghe'),
  c('ranh-29', 'ranh', 'Small words are big helpers!', 'Từ nhỏ mà giúp được nhiều lắm!', 'vui'),
  c('ranh-30', 'ranh', 'Water. Say it with me: water!', 'Water là nước. Đọc cùng mình: water!', 'nghe'),
  c('ranh-31', 'ranh', 'Good job means you did well.', 'Good job nghĩa là bạn làm tốt lắm.', 'nghe'),
  c('ranh-32', 'ranh', 'I love songs. Sing one line every day.', 'Mình mê bài hát. Mỗi ngày hát một câu nhé.', 'nghe'),
  c('ranh-33', 'ranh', 'Read the sign on a door. That is English, too!', 'Đọc biển trên cửa đi. Đó cũng là tiếng Anh!', 'nghe'),
  c('ranh-34', 'ranh', "Happy, happier, happiest. That's you today!", 'Vui, vui hơn, vui nhất. Là bạn hôm nay đó!', 'nghe'),
  c('ranh-35', 'ranh', 'See you soon means we meet again.', 'See you soon nghĩa là mình sẽ sớm gặp lại.', 'nghe'),
  c('ranh-36', 'ranh', 'Count your steps in English. Ready?', 'Đếm bước chân bằng tiếng Anh nhé. Sẵn sàng chưa?', 'nghe'),
  c('ranh-37', 'ranh', 'Point at a cup and say: cup!', 'Chỉ vào cái cốc và nói: cup!', 'nghe'),
  c('ranh-38', 'ranh', 'Little by little means step by step.', 'Little by little nghĩa là từng chút một.', 'nghe'),
  c('ranh-39', 'ranh', 'Ask me why. Why is a great word!', 'Hỏi mình tại sao đi. Why là một từ rất hay!', 'nghe'),
];
/** Câu chào lúc vừa vào khoá tiếng Anh dùng lại các câu đã thu ở trên. */
const CHAO_ANH = ['quaylai-1', 'tiep-1', 'moi-3', 'bam-2', 'bam-8'];
export const CAU_NOI: readonly CauNoi[] = [...CAU_ANH, ...CAU_NHAT_TRUNG];

/** Tiếng nào đã thu xong. Chưa có tiếng thì chỉ hiện chữ, không đọc thay bằng tiếng khác. */
export const CO_TIENG: Record<TiengNoi, boolean> = { en: true, ja: true, zh: true };
export const NHOM_VAO: Record<TiengNoi, NhomCau> = { en: 'vao', ja: 'vaoJa', zh: 'vaoZh' };
export const NHOM_CHAO: Record<TiengNoi, NhomCau> = { en: 'chaoEn', ja: 'chaoJa', zh: 'chaoZh' };
/** Tách {chữ|cách đọc} thành từng đoạn để vẽ chữ nhỏ trên đầu. */
export const tachDoc = (chu: string): [chu: string, doc?: string][] => chu.split(/(\{[^{}|]+\|[^{}|]+\})/).filter(Boolean).map((x) => { const m = /^\{([^|]+)\|([^}]+)\}$/.exec(x); return m ? [m[1], m[2]] : [x]; });
export const chuTron = (chu: string) => tachDoc(chu).map(([x]) => x).join('');

/** Câu nói lúc rảnh của từng tiếng, và lượt tiếng khi chưa đứng ở tiệm nào: Anh, Nhật xen kẽ, thỉnh thoảng Trung. */
export const NHOM_RANH: Record<TiengNoi, readonly NhomCau[]> = { en: ['ranh', 'bam'], ja: ['ranhJa', 'ja'], zh: ['ranhZh', 'zh'] };
const LUOT_TIENG: readonly TiengNoi[] = ['en', 'ja', 'en', 'zh', 'ja'];
export const tiengLuot = (lan: number, dangO: TiengNoi | null, co: Record<TiengNoi, boolean> = CO_TIENG): TiengNoi => dangO ?? LUOT_TIENG.filter((t) => co[t])[lan % LUOT_TIENG.filter((t) => co[t]).length];
export interface TinhHinhSanh { vangNgay: number | null; due: number; streak?: number; dangHoc: boolean }
/** Vắng lâu trước hết, rồi thẻ cần ôn, chuỗi ngày, vừa quay lại, đang học dở, người mới. */
export function nhomTheoTinhHinh({ vangNgay: v, due, streak, dangHoc }: TinhHinhSanh): NhomCau {
  if (v !== null && v >= 7) return 'nhoLam'; if (v !== null && v >= 3) return 'nho'; if (due > 0) return 'on'; if (streak && streak >= 3) return 'chuoi'; if (v !== null && v >= 1) return 'quayLai'; return dangHoc ? 'tiep' : 'moi';
}
/** Một câu trong nhóm, tránh câu vừa nói. */
export function chonCau(nhom: NhomCau, truoc?: string, ngau = Math.random()): CauNoi {
  const ds = CAU_NOI.filter((x) => (nhom === 'chaoEn' ? CHAO_ANH.includes(x.id) : x.nhom === nhom) && x.id !== truoc); return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))];
}
/** Đứng một chỗ thì bao lâu nói câu kế tiếp (ms). `yen`: người dùng đã thôi động tay bao lâu. Quá 90 giây thì thưa dần, quá bốn phút thì thôi (null), động lại là nói tiếp. */
export const nghiSanh = (yen: number, ngau = Math.random()): number | null => (yen > 240_000 ? null : yen > 150_000 ? 45_000 : yen > 90_000 ? 24_000 : 8_000 + ngau * 6_000);
/** nhớ bao nhiêu câu gần nhất để không lặp */ export const NHO_SANH = 24;
/** Tới tiệm: câu mời của tiệm và câu gặp lại trước, hết câu mới thì lấy sang câu lúc rảnh. */
export const NHOM_TIEM: Record<TiengNoi, readonly NhomCau[]> = { en: ['en', 'lai'], ja: ['ja', 'laiJa'], zh: ['zh', 'laiZh'] };
export function chonCauTiem(tieng: TiengNoi, gan: readonly string[], ngau = Math.random()): CauNoi { const con = CAU_NOI.filter((x) => NHOM_TIEM[tieng].includes(x.nhom) && !gan.includes(x.id)); return con.length ? con[Math.min(con.length - 1, Math.floor(ngau * con.length))] : chonCauRanh(tieng, gan, ngau); }
/** Một câu lúc rảnh, không trùng các câu gần đây; nói hết rồi thì lấy câu đã lâu nhất. `dai`: người học vừa chạm vào robot, chọn trong nửa câu dài hơn cho nó nói nhiều. */
export function chonCauRanh(tieng: TiengNoi, gan: readonly string[], ngau = Math.random(), dai = false): CauNoi {
  let ds = CAU_NOI.filter((x) => NHOM_RANH[tieng].includes(x.nhom)); if (dai) { const giua = ds.map((x) => x.en.length).sort((a, b) => a - b)[ds.length >> 1]; const lon = ds.filter((x) => x.en.length >= giua); if (lon.some((x) => !gan.includes(x.id))) ds = lon; } const con = ds.filter((x) => !gan.includes(x.id)); if (con.length) return con[Math.min(con.length - 1, Math.floor(ngau * con.length))];
  return ds.reduce((a, b) => (gan.lastIndexOf(b.id) < gan.lastIndexOf(a.id) ? b : a));
}
