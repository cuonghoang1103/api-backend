/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-12-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-12-3', 'Calculate and write the Excel report people already know', 'Tính và ghi ra tệp Excel mà mọi người đã quen', [
  [1, 'The Excel report people already know', 'Tệp Excel mà mọi người đã quen',
    '<p>The office has used this form for years: red head, totals at the top, the day in line two. If your report looks different, everybody has to learn again, and nobody asked for that. So do not draw a new table. Fill in theirs.</p>',
    '<p>Văn phòng đã dùng mẫu này nhiều năm: đầu bảng màu đỏ, tổng ở trên cùng, ngày ở dòng hai. Báo cáo của bạn mà trông khác thì ai cũng phải học lại, và đâu có ai yêu cầu chuyện đó. Vậy đừng vẽ bảng mới, hãy điền vào mẫu của họ.</p>'],
  [2, 'What openpyxl keeps and what it loses', 'openpyxl giữ gì, làm mất gì',
    '<p>The template is a file of the program: ask Ms Hoa for an empty form and keep it inside the package.</p>',
    '<p>Tệp mẫu là một tệp của chương trình: xin chị Hoa một mẫu trống rồi để nó trong gói.</p>'],
  [3, 'Two totals side by side', 'Hai tổng đứng cạnh nhau',
    '<p>B3 is the formula of the office, D3 is the number that the program calculated from the orders. This is called a control total.</p>',
    '<p>B3 là công thức của văn phòng, D3 là con số chương trình tính từ các đơn. Cách này gọi là tổng đối chiếu.</p>'],
  [4, 'Filling in the form', 'Điền vào mẫu',
    '<p>One occupied file must not cost the whole morning.</p>',
    '<p>Một tệp đang bị mở không được làm hỏng cả buổi sáng.</p>'],
  [5, 'The second sheet: only what needs a person', 'Trang hai: chỉ thứ cần người xem',
    '<p>⏸ Row 7 to row 500: how many drivers fit? 494. Number 495 falls out, and without the second total you learn it at the end of the year.</p>',
    '<p>⏸ Từ dòng 7 tới dòng 500 chứa được mấy tài xế? 494. Người thứ 495 rơi ra ngoài, và không có tổng thứ hai thì tới lúc quyết toán năm bạn mới biết.</p>'],
  [6, '🔐 A driver called =HYPERLINK(…)', '🔐 Tài xế tên là =HYPERLINK(…)',
    '<p>This is formula injection, which you met in lesson 5.7. The last line of the output of the lesson ends with an s: the name was written as text.</p>',
    '<p>Đây là chèn công thức, bạn đã gặp ở Bài 5.7. Dòng cuối trong output của bài có chữ s: tên đã được ghi dưới dạng chữ.</p>'],
  [7, 'Practice, 60 minutes', 'Thực hành, 60 phút',
    '<p>Try it yourself first; the core of the solution stands below.</p>',
    '<p>Hãy tự viết trước; phần chính của lời giải nằm ở dưới.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: it ran on your screen. At half past six there is no screen.</p>',
    '<p>Bài tiếp: trên màn hình của bạn nó chạy được. Lúc sáu rưỡi thì không có màn hình nào.</p>'],
]);
