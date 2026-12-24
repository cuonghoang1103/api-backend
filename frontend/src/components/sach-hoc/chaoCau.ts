/**
 * Câu CuongMini nói ở màn chào mỗi ngày (ChaoBuoiSang.tsx). Thuần, có test.
 * Câu Nhật, Trung ghi sẵn dấu `|` ở ranh giới cụm: màn hình chỉ được xuống dòng ở đó (Safari chưa có `word-break: auto-phrase`), lúc đọc thì bỏ dấu.
 */
export type NgonNgu = 'en' | 'ja' | 'zh';
export type Chuoi = { chuoi: number; kyLuc: number; tongNgay: number; daHocHomNay: boolean; ngay: { day: string; viec: number }[] };

/* ── Lời chào theo ngôn ngữ đang học. Phụ đề theo ngôn ngữ giao diện: từ điển chu/chung.ts › chaoPhu, chuoiPhu, tienDoPhu ── */
export type Cau = { noi: string };
export const buoiChao = (gio: number): 0 | 1 | 2 => (gio < 11 ? 0 : gio < 18 ? 1 : 2);
export function loiChao(nn: NgonNgu, gio: number): Cau {
  const buoi = buoiChao(gio);
  if (nn === 'ja') return [
    { noi: 'おはよう|ございます！|おかえりなさい。|今日も|いい|一日を！' },
    { noi: 'こんにちは！|おかえりなさい。|今日も|一緒に|がんばりましょう！' },
    { noi: 'こんばんは！|おかえりなさい。|今日も|お疲れさまでした！' },
  ][buoi]!;
  if (nn === 'zh') return [
    { noi: '早上好！|欢迎回来，|祝你|今天|愉快！' },
    { noi: '下午好！|欢迎回来，|今天|我们|一起|加油吧！' },
    { noi: '晚上好！|欢迎回来，|今天|辛苦了！' },
  ][buoi]!;
  return [
    { noi: 'Good morning! Welcome back. Have a wonderful day!' },
    { noi: "Good afternoon! Welcome back. Let's learn something new today!" },
    { noi: 'Good evening! Welcome back. Great job showing up today!' },
  ][buoi]!;
}
export function loiChuoi(nn: NgonNgu, c: Chuoi): Cau {
  // Hôm nay chưa học: chuỗi đang "treo" — học một bài là +1.
  const n = c.chuoi;
  const moi = c.daHocHomNay ? n : n + 1;
  if (n === 0) return nn === 'ja'
    ? { noi: '今日から|新しい|連続記録を|始めましょう！' }
    : nn === 'zh' ? { noi: '今天|开始|新的|连续记录吧！' }
      : { noi: "Let's start a new streak today!" };
  const kyLuc = n > 1 && n >= c.kyLuc;
  if (nn === 'ja') return {
    noi: `${n}日連続で|勉強しています！${c.daHocHomNay ? '' : `|今日も|一課|やれば|${moi}日に|なります。`}${kyLuc ? '|新記録です！' : ''}`,
  };
  if (nn === 'zh') return {
    noi: `你|已经|连续学习|${n}天了！${c.daHocHomNay ? '' : `|今天|再学一课|就是|${moi}天。`}${kyLuc ? '|新纪录！' : ''}`,
  };
  return {
    noi: `You're on a ${n}-day streak!${c.daHocHomNay ? '' : ` One lesson today makes it ${moi}.`}${kyLuc ? ' A new record!' : ''}`,
  };
}
export function loiTienDo(nn: NgonNgu, xong: number, tong: number): Cau {
  if (nn === 'ja') return { noi: `全部で|${tong}レッスンの|うち、|${xong}レッスンが|終わりました。` };
  if (nn === 'zh') return { noi: `一共|${tong}课，|你|已经|学完了|${xong}课。` };
  return { noi: `You've finished ${xong} of ${tong} lessons.` };
}
/** Bỏ dấu ngăn cụm để đọc thành tiếng. */
export const choDoc = (x: string) => x.replace(/\|/g, '');
/** Tên bài trong dữ liệu có khi mở đầu bằng hình biểu tượng; ở đây chỉ cần chữ. */
export const boHinh = (x: string) => x.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s{2,}/g, ' ').trim();
