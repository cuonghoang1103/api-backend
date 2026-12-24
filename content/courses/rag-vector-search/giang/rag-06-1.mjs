/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-06-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-06-1', 'Why retrieval alone is not enough', 'Vì sao chỉ tìm kiếm thôi chưa đủ', [
  [1, 'Why retrieval alone is not enough', 'Vì sao chỉ tìm kiếm thôi chưa đủ',
    '<p>The librarian brings ten books in two seconds. She has not read them; she knows the shelves. Now somebody sits down, opens each of the ten and says: this one, and perhaps that one too. If the second person read the whole library, it would take a year. Ten books take a minute.</p>',
    '<p>Người thủ thư mang tới mười cuốn sách trong hai giây. Cô chưa đọc chúng; cô thuộc kệ. Giờ có người ngồi xuống, mở từng cuốn trong mười cuốn đó và nói: cuốn này, và có lẽ cả cuốn kia. Người thứ hai mà đọc cả thư viện thì mất một năm. Đọc mười cuốn thì mất một phút.</p>'],
  [2, 'Two different questions', 'Hai câu hỏi khác nhau',
    '<p>This step is called reranking: a slower and better judge puts a short list into a new order.</p>',
    '<p>Bước này gọi là rerank: một giám khảo chậm hơn và giỏi hơn xếp lại một danh sách ngắn.</p>'],
  [3, 'First measure the ceiling', 'Trước hết hãy đo cái trần',
    '<p>The columns say: the right rule stands among the first 1, 5, 10 or 20.</p>',
    '<p>Các cột cho biết: quy định đúng nằm trong 1, 5, 10 hay 20 hạng đầu.</p>'],
  [4, '⏸ What fusion buries', '⏸ Thứ bị chôn khi ghép',
    '<p>Fusion rewards what both judges like a little, and forgets what one of them likes very much.</p>',
    '<p>Ghép thì thưởng cho ai được cả hai giám khảo thích vừa vừa, và quên người chỉ được một giám khảo thích rất nhiều.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Thirty-five minutes.</p>',
    '<p>⏸ Ba mươi lăm phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: read both together, or each alone.</p>',
    '<p>Bài tiếp: đọc chung, hay đọc riêng.</p>'],
]);
