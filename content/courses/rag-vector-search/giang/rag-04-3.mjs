/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-04-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-04-3', 'Ingestion pipeline: upsert chunks idempotently', 'Pipeline nạp dữ liệu: upsert chunk không trùng lặp', [
  [1, 'Ingestion pipeline: upsert chunks idempotently', 'Pipeline nạp dữ liệu: upsert chunk không trùng lặp',
    '<p>load.py throws everything away and starts from nothing. With 297 rules that takes a moment, and in that moment nobody can ask. What we want is a program that looks: what is new, what is different, what is gone? And then does exactly that and no more, on Monday, on Tuesday, and when somebody starts it twice by mistake.</p>',
    '<p>load.py vứt hết rồi làm lại từ đầu. Với 297 quy định thì chỉ mất một lát, nhưng trong lát đó không ai hỏi được gì. Thứ ta muốn là một chương trình biết nhìn: cái gì mới, cái gì khác, cái gì đã mất? Rồi làm đúng chừng đó, không hơn, vào thứ Hai, vào thứ Ba, và cả khi ai đó lỡ chạy hai lần.</p>'],
  [2, 'Compare fingerprints', 'So dấu vân tay',
    '<p>The word for it is idempotent: done twice, the result is the same as done once.</p>',
    '<p>Chữ cho việc này là idempotent: làm hai lần thì kết quả như làm một lần.</p>'],
  [3, '⏸ A week at Sao Mai', '⏸ Một tuần ở Sao Mai',
    '<p>Everything that happens in real life: a change, taking it back, a forgotten date, a deleted file, a file copied only half, and the network drive: first half missing, then gone.</p>',
    '<p>Mọi chuyện ngoài đời vẫn xảy ra: một lần sửa, rút lại lần sửa, quên ghi ngày, xoá một tệp, một tệp mới chép được phần đầu, và ổ đĩa mạng: trước thiếu một nửa, sau mất hẳn.</p>'],
  [4, 'Trap: ten percent, but of what?', 'Bẫy: một phần mười, nhưng của cái gì?',
    '<p>If a person has looked, uv run sync.py 0.5 allows up to a half. And whoever types 50 instead is asked whether he means 0.5.</p>',
    '<p>Có người đã xem thì uv run sync.py 0.5 cho phép xoá tới một nửa. Còn ai lỡ gõ 50 thì được hỏi lại có phải ý bạn là 0.5.</p>'],
  [5, 'While somebody is asking', 'Trong lúc có người đang hỏi',
    '<p>And an advisory lock is the sign “at work” on the door: whoever starts the program a second time gets an error.</p>',
    '<p>Và advisory lock là tấm biển “đang làm việc” treo ở cửa: ai chạy chương trình lần thứ hai thì nhận lỗi.</p>'],
  [6, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Forty-five minutes.</p>',
    '<p>⏸ Bốn mươi lăm phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: the cheapest comparison is the one that is not made.</p>',
    '<p>Bài tiếp: phép so rẻ nhất là phép so không phải làm.</p>'],
]);
