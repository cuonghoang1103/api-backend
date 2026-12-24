/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-06-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-06-2', 'Cross-encoders vs bi-encoders', 'Cross-encoder so với bi-encoder', [
  [1, 'Cross-encoders vs bi-encoders', 'Cross-encoder so với bi-encoder',
    '<p>Our vectors have one great strength and one weakness, and the two are the same thing: the vector of each rule was calculated before anybody asked.</p>',
    '<p>Vector của ta có một điểm mạnh lớn và một điểm yếu, và hai điểm đó là một: vector của mỗi quy định được tính trước khi có ai hỏi.</p>'],
  [2, 'Two ways of reading', 'Hai cách đọc',
    '<p>It was trained with hundreds of thousands of real search questions and the passages that answer them.</p>',
    '<p>Nó được huấn luyện bằng hàng trăm nghìn câu hỏi tìm kiếm thật kèm đoạn chữ trả lời chúng.</p>'],
  [3, '⏸ Which judge has an opinion?', '⏸ Giám khảo nào có chính kiến?',
    '<p>These numbers have no unit. Only the order within one and the same question has a meaning; there is no “above zero is right”.</p>',
    '<p>Các con số này không có đơn vị. Chỉ thứ tự trong cùng một câu hỏi mới có nghĩa; không có mức nào kiểu “trên 0 là đúng”.</p>'],
  [4, '⏸ Then why not only the good judge?', '⏸ Vậy sao không chỉ dùng giám khảo giỏi?',
    '<p>Seven seconds for 359 pieces. For a million it would be hours.</p>',
    '<p>Bảy giây cho 359 mẩu. Với một triệu mẩu thì là hàng giờ.</p>'],
  [5, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: three judges, one table.</p>',
    '<p>Bài tiếp: ba giám khảo, một bảng điểm.</p>'],
]);
