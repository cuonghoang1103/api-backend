/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-08-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-08-5', 'Pages, limits, and going on', 'Phân trang, hạn mức, chạy tiếp', [
  [1, 'Pages, limits, and going on', 'Phân trang, hạn mức, chạy tiếp',
    '<p>You get them page by page, with a limit such as “60 calls a minute”. On your side stand a generator that hides the pages, a small clock, and a bookmark.</p>',
    '<p>Bạn nhận từng trang, kèm hạn mức kiểu “60 lời gọi mỗi phút”. Phía bạn là một generator giấu chuyện trang đi, một cái đồng hồ nhỏ, và một cái đánh dấu trang.</p>'],
  [2, 'A generator hides the pages', 'Generator giấu chuyện trang đi',
    '<p>The user writes an ordinary <code>for</code> loop. Whoever stops early makes only one call.</p>',
    '<p>Người dùng viết một vòng <code>for</code> bình thường. Dừng sớm thì chỉ tốn một lời gọi.</p>'],
  [3, 'The data moves while you read', 'Dữ liệu dịch chuyển trong lúc bạn đọc',
    '<p>⏸ Look at the second row: which order is missing in your report, and who will ever notice? The total catches most cases, not all: one row deleted and one added leaves it unchanged.</p>',
    '<p>⏸ Nhìn hàng dưới: đơn nào thiếu trong báo cáo, và ai sẽ nhận ra? So tổng bắt được phần lớn, không phải tất cả: xoá một dòng và thêm một dòng thì tổng vẫn thế.</p>'],
  [4, 'Keep the pace', 'Giữ nhịp',
    '<p>Eleven calls, twenty a second: half a second. Trying again after <code>Retry-After</code> remains the second net.</p>',
    '<p>Mười một lời gọi, hai mươi lần mỗi giây: nửa giây. Thử lại theo <code>Retry-After</code> vẫn là lớp lưới thứ hai.</p>'],
  [5, 'A bookmark for after the crash', 'Dấu trang cho lúc sập',
    '<p>The order is what matters: data to the disk first, bookmark second. A crash in between, and this page is fetched again; <code>truncate</code> removes the first copy. The other way round, a page is missing and nobody ever learns of it.</p>',
    '<p>Quan trọng là thứ tự: dữ liệu xuống đĩa trước, dấu trang sau. Sập ở giữa thì trang đó được lấy lại, và <code>truncate</code> bỏ bản trước đi. Làm ngược lại thì thiếu một trang mà không bao giờ có ai biết.</p>'],
  [6, 'Trap: while True believes everything', 'Bẫy: while True tin vô điều kiện',
    '<p>And store only the fields you need. A full copy of all customers on a laptop is the second leak, waiting.</p>',
    '<p>Và chỉ lưu những trường cần dùng. Bản tải đầy đủ mọi khách hàng nằm trên laptop là vụ rò rỉ thứ hai đang chờ.</p>'],
  [7, 'Practice: read_all', 'Thực hành: read_all',
    '<p>Thirty-five minutes, no network: in the test, <code>get</code> is simply a dict.</p>',
    '<p>Ba mươi lăm phút, không cần mạng: trong phép thử, <code>get</code> chỉ là một dict.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: a client for a partner on a very bad day.</p>',
    '<p>Tiếp theo là lab: một client cho đối tác vào một ngày rất tệ.</p>'],
]);
