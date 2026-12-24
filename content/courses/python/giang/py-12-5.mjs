/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-12-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-12-5', 'A program that others can run: logs, alerts, self-check', 'Chương trình người khác chạy được: nhật ký, cảnh báo, tự kiểm', [
  [1, 'A program that others can run', 'Chương trình người khác chạy được',
    '<p>A program is finished when somebody else can look after it. How to train people and hold a handover belongs to the course Forward Deployed Engineer. Here you write the part inside the program that makes it possible: it says itself whether it is well.</p>',
    '<p>Một chương trình chỉ xong khi người khác trông được nó. Đào tạo người ta ra sao, họp bàn giao thế nào thì khoá Forward Deployed Engineer dạy. Ở đây bạn viết phần nằm trong chương trình để chuyện đó làm được: nó tự nói mình đang khoẻ hay không.</p>'],
  [2, '⏸ Who notices?', '⏸ Ai nhận ra?',
    '<p>The third line is the one that gets forgotten. A dead program sends no mail that it is dead. The heartbeat turns it round: after every good run the program calls an address, and a service on another computer raises the alarm when the call does not come.</p>',
    '<p>Dòng thứ ba là dòng hay bị quên. Chương trình đã chết thì không gửi thư báo mình chết. Nhịp tim đảo chuyện này lại: sau mỗi lượt chạy tốt, chương trình gọi một địa chỉ, và một dịch vụ ở máy khác báo động khi lời gọi đó không tới.</p>'],
  [3, 'doctor: for the new computer', 'doctor: cho máy mới',
    '<p>Not: when was the last run. A program that fails every morning also “ran today”.</p>',
    '<p>Không phải: lần gần nhất chạy là khi nào. Chương trình sáng nào cũng hỏng thì cũng “hôm nay có chạy”.</p>'],
  [4, 'The log: what, how much, what was refused', 'Nhật ký: đã làm gì, từ chối gì',
    '<p>The log is limited to five old files of one megabyte each, so it never fills the disk.</p>',
    '<p>Nhật ký chỉ giữ năm tệp cũ, mỗi tệp một megabyte, nên không bao giờ làm đầy đĩa.</p>'],
  [5, 'A README for somebody at 06:45', 'README cho người đọc lúc 06:45',
    '<p>This table is called a runbook. It is the most valuable part of the README.</p>',
    '<p>Bảng này gọi là runbook. Nó là phần đáng giá nhất của README.</p>'],
  [6, 'A new Python, without fear', 'Lên Python mới mà không sợ',
    '<p>The output is the function <code>differences</code>, which you write in the practice: it compares two workbooks cell by cell. Beware of comparing only as far as the smaller table: a new driver in the new report would go unnoticed.</p>',
    '<p>Output này là của hàm <code>differences</code> mà bạn viết trong phần thực hành: nó so hai tệp Excel từng ô. Chỉ so theo bảng nhỏ hơn là lỗi kinh điển: báo cáo mới có thêm một tài xế mà không ai nhận ra.</p>'],
  [7, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>Repair the README where the person hesitated. The appendix of the lesson has all sixty-six tests, to compare with yours.</p>',
    '<p>Sửa README ở chỗ người ấy ngập ngừng. Phụ lục của bài có đủ sáu mươi sáu test để bạn so với bộ test của mình.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next, the last lesson: one request, 28 files, and nobody beside you.</p>',
    '<p>Tiếp theo là bài cuối: một yêu cầu, 28 tệp, và không có ai bên cạnh.</p>'],
]);
