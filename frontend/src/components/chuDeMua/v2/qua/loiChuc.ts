/** Lời chúc trong thiệp, [tiếng Việt, tiếng Anh]. Không hứa quà có giá trị, không giảm giá, không Pro. `di` là đường dẫn có thật trên web (quaNoel.test.ts kiểm). */
export interface LoiChuc { chu: readonly [string, string]; di?: { href: string; nhan: readonly [string, string] } }
const LINUX = { href: '/courses/linux-bash', nhan: ['Học thử vài lệnh Linux', 'Try a few Linux commands'] } as const;
const LENH = { href: '/tu-dien-lenh', nhan: ['Mở từ điển lệnh', 'Open the command dictionary'] } as const;
const LAB = { href: '/code-lab', nhan: ['Giải một bài nhỏ ở Code Lab', 'Solve a small Code Lab task'] } as const;
const LO_TRINH = { href: '/roadmap', nhan: ['Xem các lộ trình học', 'See the learning roadmaps'] } as const;
export const LOI_CHUC: readonly LoiChuc[] = [
  { chu: ['Giáng sinh an lành nha bạn. Hôm nay nghỉ một chút cũng được, mai mình học tiếp.', 'Merry Christmas! It is fine to rest today. We can pick up the lesson tomorrow.'] },
  { chu: ['Chúc bạn một mùa Noel ấm áp, có người thương ở cạnh và có gì đó ngon để ăn.', 'Wishing you a warm Christmas with people you love and something good to eat.'] },
  { chu: ['Chúc code của bạn chạy ngay lần đầu. Mà nếu chưa chạy thì mình cùng tìm lỗi.', 'May your code run on the first try. If it does not, we will find the bug together.'], di: LAB },
  { chu: ['Cả năm qua bạn đã cố gắng nhiều rồi. Tự thưởng cho mình một ngày vui nha.', 'You have worked hard all year. Treat yourself to a happy day.'] },
  { chu: ['Chúc bạn tối nay ngủ ngon, sáng mai dậy thấy bài khó hôm qua tự nhiên dễ hiểu.', 'Sleep well tonight. May the hard lesson from yesterday make sense in the morning.'] },
  { chu: ['Một món quà nhỏ: gõ cal trong terminal là ra tờ lịch tháng này, xem còn mấy ngày nữa hết năm.', 'A tiny gift: type cal in a terminal to see this month and count the days left in the year.'], di: LINUX },
  { chu: ['Chúc bạn commit nhẹ nhàng, merge không xung đột, và nhớ lưu bài trước khi đi chơi.', 'May your commits be small and your merges go without conflicts. Save your work before you head out.'], di: LENH },
  { chu: ['Gửi bạn một cái ôm từ CuongMini. Tay mình ngắn nhưng ôm chặt lắm.', 'Here is a hug from CuongMini. Short arms, tight hug.'] },
  { chu: ['Nếu tối nay bạn đang học một mình thì mình ngồi đây với bạn nha.', 'If you are studying alone tonight, I will sit here with you.'] },
  { chu: ['Chúc năm tới bạn học được một thứ mà năm nay bạn còn thấy sợ.', 'Next year, may you learn one thing that still scares you today.'], di: LO_TRINH },
  { chu: ['Nhắn cho bố mẹ hoặc một người bạn cũ một câu đi, chắc họ vui lắm.', 'Send a short message to your parents or an old friend. It will make their day.'] },
  { chu: ['Chúc bạn Noel vui, tay ấm, bụng no, và không có lỗi nào lúc nửa đêm.', 'Have a merry Christmas: warm hands, a full belly and no midnight bugs.'] },
];
