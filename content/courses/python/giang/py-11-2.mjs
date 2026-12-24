/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-11-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-11-2', 'Fetching data concurrently with httpx + asyncio', 'Lấy dữ liệu song song bằng httpx + asyncio', [
  [1, 'Fetching data concurrently with httpx + asyncio', 'Lấy dữ liệu song song bằng httpx + asyncio',
    '<p>One file of about 120 lines, and nothing in it is new: the client of 8.1, the errors of 8.2, gate and clock of 9.2, the safe writing of 5.2. New is that they now have to live together.</p>',
    '<p>Một tệp khoảng 120 dòng, và trong đó không có gì mới: client của 8.1, các lỗi của 8.2, cổng và đồng hồ của 9.2, ghi an toàn của 5.2. Cái mới là giờ chúng phải sống chung.</p>'],
  [2, 'The way of one question', 'Đường đi của một câu hỏi',
    '<p>⏸ Why is an incomplete answer used, but not kept? Yesterday is null: normal today, wrong next week.</p>',
    '<p>⏸ Vì sao câu trả lời thiếu thì vẫn dùng, nhưng không giữ? Hôm qua là null: hôm nay thì bình thường, tuần sau thì sai.</p>'],
  [3, 'The model checks what the program relies on', 'Model kiểm đúng thứ chương trình dựa vào',
    '<p><code>same_length</code> and <code>strict=True</code> guard the same place twice. That is fine: the first gives a good sentence, the second never lets anything through.</p>',
    '<p><code>same_length</code> và <code>strict=True</code> canh cùng một chỗ hai lần. Vậy cũng tốt: cái đầu cho câu báo rõ, cái sau thì không để lọt gì.</p>'],
  [4, 'One city that fails is a line in the report', 'Một thành phố hỏng là một dòng trong báo cáo',
    '<p>Expected failures become data in <code>failed</code>. Our own mistakes stop everything through the TaskGroup, as in lesson 9.7.</p>',
    '<p>Lỗi dự tính biến thành dữ liệu trong <code>failed</code>. Lỗi của chính mình thì dừng tất cả qua TaskGroup, như ở Bài 9.7.</p>'],
  [5, 'With the real service', 'Thử với dịch vụ thật',
    '<p>MOON has the longitude 905, a place that does not exist. We put it in to see a refusal every time.</p>',
    '<p>MOON có kinh độ 905, một chỗ không có thật. Ta cố ý thêm vào để lần nào cũng thấy một lời từ chối.</p>'],
  [6, 'Trap: a key that is too short', 'Bẫy: bộ nhớ đệm có khoá thiếu',
    '<p>And if somebody corrects the coordinates in cities.csv, the old place must not answer for the new one.</p>',
    '<p>Và khi có người sửa toạ độ trong cities.csv thì chỗ cũ không được trả lời thay chỗ mới.</p>'],
  [7, 'Practice, 60 minutes', 'Thực hành, 60 phút',
    '<p>⏸ Sixty minutes.</p>',
    '<p>⏸ Sáu mươi phút.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next, the core: two tables in, one honest answer out.</p>',
    '<p>Bài tiếp là phần lõi: hai bảng vào, một câu trả lời trung thực ra.</p>'],
]);
