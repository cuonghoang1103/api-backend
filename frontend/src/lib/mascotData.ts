/**
 * My Language: câu CuongMini nói ở các trang luyện, và nét mặt hợp với từng chuyện vừa xảy ra.
 *
 * Từ 24/12/2026 chỉ còn CuongMini. Trước đó là năm con gấu trúc thay phiên nhau (Bíp, Sensei, Zippy, Gấu Lười, Sage); chủ web muốn cả khu Ngoại ngữ một linh vật.
 * Dữ liệu và hàm thuần, không React; components/language/mascot/ vẽ.
 */

/** 'wow': màn viết chữ Hán bắn khi viết đúng ngay lần đầu. */
export type Emotion = 'happy' | 'cheer' | 'think' | 'sad' | 'wow';

export type Context =
  | 'welcome'   // vào trang
  | 'streak'    // chuỗi ngày, combo
  | 'levelUp'   // xong một cấp
  | 'done';     // đạt mục tiêu ngày

export const TEN_LINH_VAT = 'CuongMini';

const LINES: Record<Emotion, string[]> = {
  happy: ['Học tiếp nào!', 'Hôm nay học gì đây?', 'Mình sẵn sàng rồi nè!', 'Bắt đầu thôi!'],
  cheer: ['Tuyệt vời! 🎉', 'Giỏi quá đi!', 'Chuẩn không cần chỉnh!', 'Yeahhh, đúng rồi!'],
  think: ['Để mình nghĩ chút…', 'Câu này hơi khó ha?', 'Từ từ, đừng vội nhé.'],
  sad: ['Không sao, thử lại nhé!', 'Suýt đúng rồi, tiếc ghê!', 'Sai một lần, nhớ mười lần!', 'Đừng buồn, mình học tiếp nha!'],
  wow: ['Ối, đúng ngay lần đầu! 😲', 'Wow, bạn nhớ nhanh thật!', 'Không tin nổi luôn!'],
};
/** Bản tiếng Anh, cùng nhóm, cùng số câu (cùng seed ⇒ cùng vị trí câu). */
const LINES_EN: typeof LINES = {
  happy: ["Let's keep going!", 'What shall we learn today?', "I'm ready!", "Let's start!"],
  cheer: ['Wonderful! 🎉', 'You nailed it!', 'Spot on!', 'Yes, that is right!'],
  think: ['Let me think…', 'A bit tricky, right?', 'Take your time.'],
  sad: ['No worries, try again!', 'So close!', 'One mistake helps you remember!', 'Chin up, we go again!'],
  wow: ['Right the first time! 😲', 'Wow, you remember fast!', 'I can hardly believe it!'],
};

export const camXucTheo = (context: Context): Emotion => (context === 'welcome' ? 'happy' : 'cheer');

/** Chuỗi ⇒ số nguyên ổn định, để cùng một bài thì cùng một câu, không xáo mỗi lần vẽ lại. */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Một câu theo nét mặt. Có `seed` thì luôn ra cùng câu; không có thì ngẫu nhiên, đừng gọi trong lúc vẽ (chữ sẽ nhảy). */
export function getLine(emotion: Emotion, seed?: string | number, nn: 'vi' | 'en' = 'vi'): string {
  const bank = (nn === 'en' ? LINES_EN : LINES)[emotion];
  return bank[seed === undefined ? Math.floor(Math.random() * bank.length) : (typeof seed === 'number' ? Math.abs(Math.floor(seed)) : hash(seed)) % bank.length];
}
