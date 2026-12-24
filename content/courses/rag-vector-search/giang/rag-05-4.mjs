/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-05-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-05-4', 'A worked hybrid search query', 'Thực hành một truy vấn tìm kiếm lai hoàn chỉnh', [
  [1, 'A worked hybrid search query', 'Một truy vấn tìm kiếm lai hoàn chỉnh',
    '<p>So far two queries run one after the other, and Python joins them. Good for experiments. In real use one query is better: one round trip, one state of the data, one place for the sieve.</p>',
    '<p>Tới giờ hai truy vấn chạy nối nhau, rồi Python ghép lại. Để thử nghiệm thì tốt. Lúc chạy thật thì một truy vấn tốt hơn: một lượt đi về, một trạng thái dữ liệu, một chỗ đặt cái sàng.</p>'],
  [2, '⏸ A number is an address', '⏸ Con số là một địa chỉ',
    '<p>What has an address is looked up, not searched.</p>',
    '<p>Thứ có địa chỉ thì tra, đừng tìm.</p>'],
  [3, 'Five steps, each with a name', 'Năm bước, bước nào cũng có tên',
    '<p>row_number turns points into places. And id, part at the end of each ORDER BY keeps the order fixed when points are equal, so that a test gives the same twice.</p>',
    '<p>row_number đổi điểm thành hạng. Và id, part ở cuối mỗi ORDER BY giữ thứ tự cố định khi bằng điểm, để test chạy hai lần ra như nhau.</p>'],
  [4, 'The result', 'Kết quả',
    '<p>The vector of the question takes nine milliseconds, the query seven. With 359 pieces no index is needed.</p>',
    '<p>Vector của câu hỏi mất chín mili giây, truy vấn mất bảy. Với 359 mẩu thì chưa cần index nào.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: giving the accents back.</p>',
    '<p>Tiếp theo là lab: trả dấu lại cho chữ.</p>'],
]);
