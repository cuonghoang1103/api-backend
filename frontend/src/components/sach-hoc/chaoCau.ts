/**
 * Câu CuongMini nói ở màn chào mỗi ngày (ChaoBuoiSang.tsx). Thuần, có test.
 * Câu Nhật, Trung ghi sẵn dấu `|` ở ranh giới cụm: màn hình chỉ được xuống dòng ở đó (Safari chưa có `word-break: auto-phrase`), lúc đọc thì bỏ dấu.
 */
export type NgonNgu = 'en' | 'ja' | 'zh';
export type Chuoi = { chuoi: number; kyLuc: number; tongNgay: number; daHocHomNay: boolean; ngay: { day: string; viec: number }[] };

/* ── Lời chào theo ngôn ngữ đang học. Phụ đề theo ngôn ngữ giao diện: từ điển chu/chung.ts › chaoPhu, chuoiPhu, tienDoPhu ──
 * Câu nào cũng do chính CuongMini nói, thu sẵn (29/12/2026). Mỗi câu có một mã, mã là tên tệp trong public/sounds/cuongmini/chao-khoa/<tiếng>/,
 * chữ trên bảng ghép từ đúng những câu được nói nên không bao giờ lệch. Đổi chữ ở đây thì phải thu lại: danh sách lời đã thu nằm ở
 * scripts/giong-cuongmini/chao-khoa.json, test đối chiếu từng câu. Số bài không đọc, vì số đã hiện ở thanh tiến độ. */
/** Chuỗi dài hơn chừng này ngày thì dùng câu chung, số thật vẫn hiện ở ô chuỗi. */ export const NGAY_THU = 30;
/** Tiếng nào đã thu đủ và soát xong. Chưa thu thì bảng chỉ hiện chữ, không mượn giọng khác. Chép tệp vào rồi mới đổi thành true (có test). */ export const DA_THU: Record<NgonNgu, boolean> = { ja: true, en: true, zh: true };
export type Cau = { /** chữ trên bảng */ noi: string; /** mã các câu nói nối nhau */ tep: string[] };
export const buoiChao = (gio: number): 0 | 1 | 2 => (gio < 11 ? 0 : gio < 18 ? 1 : 2);
const RIENG: Record<NgonNgu, Record<string, string>> = {
  ja: {
    'chao-0': 'おはよう|ございます！|おかえりなさい。|今日も|いい|一日を！', 'chao-1': 'こんにちは！|おかえりなさい。|今日も|一緒に|がんばりましょう！', 'chao-2': 'こんばんは！|おかえりなさい。|今日も|お疲れさまでした！',
    moi: '今日から|新しい|連続記録を|始めましょう！', 'ngay-1': '連続記録、|1日目です！', 'ngay-nhieu': 'もう|30日以上|続いています！|すごいです！', 'them-nhieu': '今日も|続けましょう！', 'ky-luc': '新記録です！',
    'tien-do': 'これが|今の|進み具合です。|この調子で|いきましょう！', 'tu-dau': '最初の|レッスンから|始めましょう！',
  },
  zh: {
    'chao-0': '早上好！|欢迎回来，|今天|也要|开心哦！', 'chao-1': '下午好！|欢迎回来，|今天|我们|一起|学习吧！', 'chao-2': '晚上好！|欢迎回来，|今天|辛苦了！',
    moi: '从今天起，|开始|新的|连续记录吧！', 'ngay-1': '连续记录，|第1天！', 'ngay-nhieu': '你|已经|连续学习|30多天了！', 'them-nhieu': '今天|也要|继续哦！', 'ky-luc': '这是|新纪录！',
    'tien-do': '这是|你现在的|学习进度，|做得|很好！', 'tu-dau': '我们|从第一课|开始吧！',
  },
  en: {
    'chao-0': 'Good morning! Welcome back. Have a wonderful day!', 'chao-1': "Good afternoon! Welcome back. Let's learn something new today!", 'chao-2': 'Good evening! Welcome back. Great job showing up today!',
    moi: "Let's start a new streak today!", 'ngay-1': "It's day one of your streak!", 'ngay-nhieu': "You've kept your streak going for over 30 days!", 'them-nhieu': 'One lesson today keeps it going!', 'ky-luc': "That's a new record!",
    'tien-do': 'This is your progress so far. Keep it up!', 'tu-dau': "Let's begin with your first lesson!",
  },
};
/** Mấy ngày này giọng Trung đọc câu kia lệch thanh ở mọi bản thu nên nói cách khác, nghĩa như nhau. */ const KHAC_ZH = new Set([4, 18, 22, 25, 26]);
/** Chữ của một câu theo mã. `ngay-<n>`: đã học n ngày liền; `them-<n>`: hôm nay học nữa là thành n ngày. */
export function cauCua(nn: NgonNgu, ma: string): string {
  const r = RIENG[nn][ma]; if (r) return r; const [loai, so] = ma.split('-'); const n = Number(so);
  if (loai === 'ngay') return nn === 'ja' ? `${n}日連続で|勉強しています！` : nn === 'zh' ? `你|已经|连续学习|${n}天了！` : `You're on ${n === 8 || n === 11 || n === 18 ? 'an' : 'a'} ${n}-day streak!`;
  return nn === 'ja' ? `今日も|勉強すれば、|${n}日連続です！` : nn === 'zh' ? `${KHAC_ZH.has(n) ? '学完|今天的课' : '今天|学完一课'}，|就是|${n}天了！` : `One lesson today makes it ${n}!`;
}
/** Mọi câu phải có tệp tiếng. */
export const MA_CAU: readonly string[] = [...Object.keys(RIENG.ja).filter((x) => x !== 'ngay-1'), ...Array.from({ length: NGAY_THU }, (_, i) => `ngay-${i + 1}`), ...Array.from({ length: NGAY_THU }, (_, i) => `them-${i + 2}`)];
const ghep = (nn: NgonNgu, tep: string[]): Cau => ({ tep, noi: tep.map((x) => cauCua(nn, x)).join(nn === 'en' ? ' ' : '|') });
export const loiChao = (nn: NgonNgu, gio: number): Cau => ghep(nn, [`chao-${buoiChao(gio)}`]);
export const laKyLuc = (c: Chuoi): boolean => c.chuoi > 1 && c.chuoi >= c.kyLuc;
export function loiChuoi(nn: NgonNgu, c: Chuoi): Cau {
  // Hôm nay chưa học: chuỗi đang "treo", học một bài là +1.
  const n = c.chuoi; if (n <= 0) return ghep(nn, ['moi']); const lon = n > NGAY_THU;
  return ghep(nn, [lon ? 'ngay-nhieu' : `ngay-${n}`, ...(c.daHocHomNay ? [] : [lon ? 'them-nhieu' : `them-${n + 1}`]), ...(laKyLuc(c) ? ['ky-luc'] : [])]);
}
export const loiTienDo = (nn: NgonNgu, xong: number): Cau => ghep(nn, [xong > 0 ? 'tien-do' : 'tu-dau']);
/** Bỏ dấu ngăn cụm để đọc thành tiếng. */
export const choDoc = (x: string) => x.replace(/\|/g, '');
/** Tên bài trong dữ liệu có khi mở đầu bằng hình biểu tượng; ở đây chỉ cần chữ. */
export const boHinh = (x: string) => x.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s{2,}/g, ' ').trim();
