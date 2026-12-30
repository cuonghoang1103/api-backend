/**
 * Máy chấm Java không chấm được (tắt, bận, bản cũ…): câu cho người học, chọn theo `code` của backend.
 * Vì sao không dùng `message`: errorHandler thay mọi câu của lỗi 5xx bằng "Internal Server Error" (chống lộ lỗi nội bộ), chỉ `code` đi qua được.
 * Mọi câu ở đây đều nói "chưa chấm được", không câu nào nói bài sai.
 */
import { dich } from '../../../lib/dich';

const tuChay = () => dich(' Bạn chạy trên máy rồi dán kết quả vào khung Kiểm bài để so nhé.', ' You can run it on your machine and paste the output into the check panel to compare.');

/** `inRa`: đề Java nhiều tệp, so chữ in ra (có đường tự chạy). Mã lạ hoặc không phải lỗi máy chấm ⇒ null. */
export function loiMayCham(code: string | null | undefined, inRa = false): string | null {
  if (!code?.startsWith('CODELAB_MAY_CHAM')) return null;
  const them = inRa ? tuChay() : dich(' JavaScript và Python vẫn chấm ngay trong trình duyệt.', ' JavaScript and Python are still graded in your browser.');
  switch (code) {
    case 'CODELAB_MAY_CHAM_CU': return dich('Chưa chấm được bài này: máy chấm Java đang chạy bản cũ, chưa biết chấm bài nhiều tệp. Đây không phải lỗi bài của bạn.', 'This one cannot be graded yet: the Java grader is an older version that does not know multi-file problems. Nothing is wrong with your code.') + them;
    case 'CODELAB_MAY_CHAM_TRAN_NGAY': return dich('Hôm nay bạn đã dùng hết lượt chấm Java, mai chấm tiếp nhé.', 'You have used all your Java runs for today. Come back tomorrow.') + them;
    case 'CODELAB_MAY_CHAM_BAN': return dich('Chưa chấm được: máy chấm Java đang bận. Thử lại sau ít phút nhé.', 'Not graded yet: the Java grader is busy. Try again in a few minutes.');
    case 'CODELAB_MAY_CHAM_KHOI_DONG': return dich('Chưa chấm được: máy chấm Java đang khởi động lại. Thử lại sau khoảng một phút.', 'Not graded yet: the Java grader is restarting. Try again in about a minute.');
    case 'CODELAB_MAY_CHAM_TAT': case 'CODELAB_MAY_CHAM_CHUA_BAT': return dich('Chưa chấm được: máy chấm Java đang tắt. Thử lại sau ít phút.', 'Not graded yet: the Java grader is off. Try again in a few minutes.') + them;
    default: return dich('Chưa chấm được: máy chấm Java trả lời hỏng, không phải lỗi bài của bạn. Bấm lại lần nữa nhé.', 'Not graded yet: the Java grader sent a broken reply. Nothing is wrong with your code, please press the button again.');
  }
}
