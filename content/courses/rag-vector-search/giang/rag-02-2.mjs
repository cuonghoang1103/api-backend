/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-02-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-02-2', 'Fixed-size chunking with overlap', 'Chia theo kích thước cố định có chồng lấn (overlap)', [
  [1, 'Fixed-size chunking with overlap', 'Chia theo kích thước cố định, có chồng lấn',
    '<p>The simplest knife: cut after every 256 pieces, wherever that is. It knows nothing of articles or sentences and works with every text in the world: contracts, messages, transcripts. That is why every tutorial begins with it, and why so many projects never get beyond it.</p>',
    '<p>Con dao đơn giản nhất: cứ đủ 256 mảnh chữ thì cắt, bất kể đang ở đâu. Nó không biết gì về điều khoản hay câu cú, và dùng được với mọi loại chữ trên đời: hợp đồng, tin nhắn, bản ghi âm. Vì vậy bài hướng dẫn nào cũng bắt đầu bằng nó. Và cũng vì vậy mà rất nhiều dự án dừng luôn ở nó.</p>'],
  [2, 'The knife', 'Con dao',
    '<p>At most six pieces, two of them repeated. We cut between words and count in word pieces, because the limit of the model counts in word pieces.</p>',
    '<p>Nhiều nhất sáu mảnh, hai mảnh lặp lại. Ta cắt ở giữa các từ và đếm bằng mảnh chữ, vì giới hạn của mô hình đếm theo mảnh chữ.</p>'],
  [3, '⏸ Which size is best?', '⏸ Cỡ nào tốt nhất?',
    '<p>Watch the column “whole”: 27, 26, 28.</p>',
    '<p>Nhìn cột “whole”: 27, 26, 28.</p>'],
  [4, 'Look at the cut with your own eyes', 'Nhìn tận mắt nhát cắt',
    '<p>The overlap heals the edge, not the content: a piece that begins in the middle of article 35 and ends in article 36 is still two halves, and has no name.</p>',
    '<p>Chồng lấn chữa mép cắt, không chữa nội dung: đoạn bắt đầu giữa Điều 35 và kết thúc ở Điều 36 vẫn là hai nửa, và không có tên.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>For that you must know where a rule begins and ends: next lesson.</p>',
    '<p>Muốn vậy phải biết quy định bắt đầu và kết thúc ở đâu: bài sau.</p>'],
  [6, 'Practice, 45 minutes', 'Thực hành, 45 phút',
    '<p>Try every phrase with the computer. That is quicker than a proof, and you see the rule yourself.</p>',
    '<p>Hãy cho máy thử mọi cụm từ. Như vậy nhanh hơn chứng minh, và bạn tự thấy quy luật.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: cut where the author has already cut.</p>',
    '<p>Bài tiếp: cắt ở chỗ tác giả đã cắt sẵn.</p>'],
]);
