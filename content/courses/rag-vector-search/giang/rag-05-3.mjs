/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-05-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-05-3', 'Combining scores: reciprocal rank fusion', 'Kết hợp điểm số: reciprocal rank fusion', [
  [1, 'Combining scores: reciprocal rank fusion', 'Kết hợp điểm số: reciprocal rank fusion',
    '<p>The search by meaning gives points from 0.78 to 0.92, the search by words from 0.001 to 0.1. Whoever adds them has hardly any second search. Figure skating and gymnastics have known this trouble for a long time, and solved it: take the places.</p>',
    '<p>Tìm theo nghĩa cho điểm từ 0,78 tới 0,92, tìm theo từ cho từ 0,001 tới 0,1. Cộng hai điểm lại thì cách thứ hai có cũng như không. Trượt băng và thể dục dụng cụ gặp chuyện này với điểm số từ lâu, và đã giải xong: lấy thứ hạng.</p>'],
  [2, '⏸ Why not simply add?', '⏸ Sao không cộng luôn?',
    '<p>Whoever stands high in both lists wins; whoever is only in one still has a chance. The sixty makes the first places less steep, so that one list alone cannot decide. It comes from the paper of 2009 and is no law of nature.</p>',
    '<p>Ai đứng cao ở cả hai danh sách thì thắng; ai chỉ có ở một danh sách vẫn còn cơ hội. Số sáu mươi làm khoảng cách ở các hạng đầu bớt dốc, để một mình một danh sách không quyết được. Nó đến từ bài báo năm 2009, không phải định luật.</p>'],
  [3, '⏸ Does it help us?', '⏸ Nó có giúp được ta không?',
    '<p>This is the line you should print first: how many are found by at least one of the two?</p>',
    '<p>Đây là dòng nên in ra trước tiên: bao nhiêu câu mà ít nhất một bên tìm được?</p>'],
  [4, 'When is it worth it?', 'Khi nào thì đáng?',
    '<p>An honest result is still a result.</p>',
    '<p>Kết quả nói thật thì vẫn là kết quả.</p>'],
  [5, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Thirty-five minutes.</p>',
    '<p>⏸ Ba mươi lăm phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: everything in one query, and an address book for articles.</p>',
    '<p>Bài tiếp: tất cả trong một truy vấn, và một cuốn sổ địa chỉ cho điều luật.</p>'],
]);
