/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-08-9.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-08-9', 'Lab 8: deploy, break, rebuild', 'Lab 8: triển khai, làm hỏng, dựng lại', [
  [1, 'Lab 8: deploy, break it, rebuild it', 'Lab 8: triển khai, làm hỏng, dựng lại',
    '<p>About four hours. You need all files of Chapters 5 to 8 in one folder. For job 1 a second machine is best; an empty folder with the network off is fine, too.</p>',
    '<p>Chừng bốn giờ. Cần mọi tệp của Chương 5 tới 8 trong thư mục làm việc. Việc 1 có máy thứ hai thì tốt nhất, không có thì dùng một thư mục trống và tắt mạng.</p>'],
  [2, 'Four jobs', 'Bốn việc',
    '<p>⏸ Stop the video at each job, do it, then come back.</p>',
    '<p>⏸ Tới việc nào thì dừng ở việc đó mà làm, xong hãy quay lại.</p>'],
  [3, 'Job 1: install without a network', 'Việc 1: cài lúc không có mạng',
    '<p>Try a wrong code, too, and see how it refuses.</p>',
    '<p>Nhớ thử cả một mã sai, để thấy nó từ chối.</p>'],
  [4, 'Job 2: three ways to break it', 'Việc 2: ba cách làm hỏng',
    '<p>The output: cannot start, the database is malformed, section 4 of the runbook. Then: restored in 0.0 seconds, 22 tickets. The restore itself costs no time. Nearly all your minutes are reading, searching and doubting.</p>',
    '<p>Bản thân việc khôi phục không mất chút thời gian nào. Gần như mọi phút của bạn là đọc, tìm và phân vân. Vì vậy trang giấy quan trọng hơn một chương trình nhanh hơn.</p>'],
  [5, 'Job 3: that Monday', 'Việc 3: ngày thứ Hai đó',
    '<p>On Windows change the time zone of the machine instead. We have not tried that way.</p>',
    '<p>Trên Windows thì đổi múi giờ của máy. Cách này bọn mình chưa thử.</p>'],
  [6, 'Job 4, and what a search finds', 'Việc 4, và tìm trong gói thì thấy gì',
    '<p>The output: 4 and 5 phone numbers in two files. No database, no order codes: the package is clean.</p>',
    '<p>Không có CSDL, không có mã đơn: gói sạch.</p>'],
  [7, 'Points, and a line for your portfolio', 'Thang điểm, và một dòng cho hồ sơ',
    '<p>For the portfolio: a table with four times, and a photo of your runbook with the pencil marks of somebody else. In the interview they ask: have you ever run something real? This is an honest answer. Next: the quiz of Chapter 8.</p>',
    '<p>Cho hồ sơ: một bảng có bốn con số, và hình chụp cuốn sổ tay có vết bút chì của người khác. Phỏng vấn thế nào cũng hỏi “em từng vận hành cái gì thật chưa?”. Bài tiếp: Quiz Chương 8.</p>'],
]);
