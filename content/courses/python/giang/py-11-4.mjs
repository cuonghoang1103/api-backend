/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-11-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-11-4', 'Testing the tool and course wrap-up', 'Test công cụ và tổng kết khoá', [
  [1, 'Testing the tool and course wrap-up', 'Test công cụ và tổng kết khoá',
    '<p>The table with the six cases of lesson 11.1 now becomes code. Then you close the project properly and look back at eleven chapters.</p>',
    '<p>Bảng sáu ca của Bài 11.1 giờ biến thành mã. Sau đó bạn khép dự án lại cho đàng hoàng, và nhìn lại mười một chương.</p>'],
  [2, 'Every test is a bad day of the service', 'Mỗi test là một ngày xấu của dịch vụ',
    '<p>The last test is different: its text is copied from a real answer. If the service changes its format, tests with invented answers stay green for ever. So ask the real service once a month.</p>',
    '<p>Test cuối thì khác: nội dung chép từ một câu trả lời thật. Nếu dịch vụ đổi định dạng, test dùng câu trả lời bịa sẽ xanh mãi mãi. Vì vậy mỗi tháng hãy thử dịch vụ thật một lần.</p>'],
  [3, 'Numbers that give a mistake away', 'Con số làm lộ cái sai',
    '<p>⏸ Why 10 orders with 5 late, next to 90 with none? The average of the daily shares would give 25. Counted by orders it is 5. A greater-than instead of greater-or-equal loses the rainy day with exactly 5.0 mm. And counting the unknown day as dry changes the 5.0. Every wrong way gives another number.</p>',
    '<p>⏸ Vì sao 10 đơn trễ 5, đứng cạnh 90 đơn không trễ đơn nào? Lấy trung bình tỉ lệ từng ngày sẽ ra 25, tính theo số đơn thì ra 5. Viết lớn hơn thay vì lớn hơn hoặc bằng thì mất ngày mưa đúng 5,0 mm. Tính ngày thiếu số liệu là ngày khô thì số 5.0 sẽ đổi. Cách làm sai nào cũng ra số khác.</p>'],
  [4, 'The whole tool, from the command line', 'Cả công cụ, từ dòng lệnh',
    '<p>Good output goes to the standard output, everything about problems to the error output, and the exit code says it once more for other programs.</p>',
    '<p>Kết quả ra đầu ra chuẩn, mọi chuyện về vấn đề ra đầu ra lỗi, và mã thoát nói lại lần nữa cho chương trình khác.</p>'],
  [5, 'The gate, and an empty folder', 'Cổng kiểm, và một thư mục trống',
    '<p>Put the four checks into a script or into GitHub Actions, so that nobody has to remember them.</p>',
    '<p>Hãy đưa bốn phép kiểm vào một tệp script hoặc GitHub Actions để không ai phải nhớ.</p>'],
  [6, 'What you can do now', 'Bạn làm được gì rồi',
    '<p>⏸ Go through it honestly. Then put the project on GitHub. In an interview three sentences are enough: what was the question, which decision was hard, what would I do differently today.</p>',
    '<p>⏸ Hãy đi qua danh sách này một cách thật thà. Rồi đưa dự án lên GitHub. Phỏng vấn thì ba câu là đủ: câu hỏi ban đầu là gì, quyết định nào khó, và nếu làm lại hôm nay thì làm khác chỗ nào.</p>'],
  [7, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Ninety minutes, and one hour of a friend.</p>',
    '<p>⏸ Chín mươi phút, và một giờ của một người bạn.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Chapter 12: a real job of an office, from forty minutes by hand to a program that runs at half past six.</p>',
    '<p>Chương 12: một việc thật của văn phòng, từ bốn mươi phút làm tay tới một chương trình chạy lúc sáu rưỡi.</p>'],
]);
