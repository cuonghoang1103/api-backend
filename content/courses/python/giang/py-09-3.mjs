/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-09-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-09-3', 'When async helps and when it does not', 'Khi nào async có ích, khi nào không', [
  [1, 'When async helps and when it does not', 'Khi nào async có ích, khi nào không',
    '<p>“Move to async, it is faster” is half true, and has broken many programs. This lesson measures the other half and ends with a table for the wall.</p>',
    '<p>“Chuyển sang async là nhanh hơn” đúng có một nửa, và đã làm hỏng nhiều chương trình. Bài này đo nửa còn lại, và kết thúc bằng một cái bảng bạn có thể dán lên tường.</p>'],
  [2, 'Four measurements', 'Bốn phép đo',
    '<p>⏸ Guess before you look: four calculations in <code>gather</code>, how much faster? Not at all. To calculate in parallel you need several processes, lesson 9.5.</p>',
    '<p>⏸ Đoán trước khi nhìn: bốn phép tính nằm trong <code>gather</code> thì nhanh gấp mấy? Không nhanh hơn chút nào. Muốn tính song song thì cần nhiều tiến trình, Bài 9.5.</p>'],
  [3, 'One blocking line, and everybody stands still', 'Một dòng chặn là cả nhà đứng lại',
    '<p>On a web server this means that all users wait for one. <code>await asyncio.to_thread(function, argument)</code> moves the call to another thread, and the loop runs on.</p>',
    '<p>Trên máy chủ web thì nghĩa là mọi người dùng cùng chờ một người. <code>await asyncio.to_thread(hàm, đối_số)</code> chuyển lời gọi sang một luồng khác, và vòng lặp chạy tiếp.</p>'],
  [4, '⏸ The table for the wall', '⏸ Cái bảng dán tường',
    '<p>Cover the two right columns with your hand and answer first.</p>',
    '<p>Lấy tay che hai cột bên phải và tự trả lời trước.</p>'],
  [5, 'Async has a price', 'Async có cái giá',
    '<p>The core from lesson 6.4 stays free of async. That also makes it easy to test.</p>',
    '<p>Phần lõi ở Bài 6.4 vẫn không dính tới async. Nhờ vậy cũng dễ test.</p>'],
  [6, '🔐 One request stops the service', '🔐 Một request làm đứng cả dịch vụ',
    '<p>The heartbeat of the program on slide three is exactly such an alarm.</p>',
    '<p>Cái nhịp tim trong chương trình ở trang ba chính là một cái báo động như vậy.</p>'],
  [7, 'Practice, 20 minutes: one line', 'Thực hành, 20 phút: một dòng',
    '<p><code>gather</code> can only change over where somebody says await. <code>old_export</code> blocks the only thread, so the second call begins when the first is finished.</p>',
    '<p><code>gather</code> chỉ chuyển việc được ở chỗ có người nói await. <code>old_export</code> chặn luồng duy nhất, nên lời gọi thứ hai chỉ bắt đầu khi lời gọi thứ nhất đã xong.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: five mistakes that are silent on your computer and loud in production.</p>',
    '<p>Bài tiếp: năm lỗi im lặng trên máy mình và ồn ào trên máy chủ.</p>'],
]);
