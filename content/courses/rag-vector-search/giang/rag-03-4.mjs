/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-4', 'Sizing and maintaining a vector index', 'Định cỡ và bảo trì index vector', [
  [1, 'Sizing and maintaining a vector index', 'Định cỡ và bảo trì index vector',
    '<p>“Will it still work with a million passages?” Every meeting asks that. You can answer with a pencil, because here everything grows in a straight line. Only two things have to be tried: how much precision you can leave out, and how fast your computer is.</p>',
    '<p>“Một triệu đoạn thì còn chạy nổi không?” là câu cuộc họp nào cũng hỏi. Bạn trả lời được bằng bút chì, vì mọi thứ ở đây tăng đều theo đường thẳng. Chỉ hai điều phải thử: bỏ bớt được bao nhiêu độ chính xác, và máy của bạn nhanh tới đâu.</p>'],
  [2, 'Space: with a pencil', 'Chỗ chứa: tính bằng bút chì',
    '<p>Rows times numbers times four bytes, and the index once more.</p>',
    '<p>Số dòng nhân số chiều nhân bốn byte, rồi cộng thêm index.</p>'],
  [3, '⏸ What can be left out?', '⏸ Bỏ bớt được gì?',
    '<p>“One bit is enough” is true for some models, useless for others, and needs a subtraction for a third kind. That is why we measure.</p>',
    '<p>“Một bit là đủ” thì đúng với vài mô hình, vô dụng với mô hình khác, và với loại thứ ba thì cần thêm một phép trừ. Vì thế ta mới phải đo.</p>'],
  [4, 'From when on do I need an index?', 'Từ khi nào thì cần index?',
    '<p>The language model needs one to several seconds for its answer. Nobody notices the search in front of it.</p>',
    '<p>Mô hình ngôn ngữ cần từ một tới vài giây để trả lời. Phần tìm ở phía trước thì chẳng ai nhận ra.</p>'],
  [5, 'Looking after it', 'Bảo trì',
    '<p>Many of the large models offer shorter vectors. Measure what the short version loses.</p>',
    '<p>Nhiều mô hình lớn cho xin vector ngắn hơn. Hãy đo xem bản ngắn mất gì.</p>'],
  [6, 'Practice, 40 minutes', 'Thực hành, 40 phút',
    '<p>With this little program you answer the question of every meeting in one minute.</p>',
    '<p>Với chương trình nhỏ này, bạn trả lời câu hỏi của mọi cuộc họp trong một phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: Qdrant, Milvus, Pinecone. When?</p>',
    '<p>Bài tiếp: Qdrant, Milvus, Pinecone. Khi nào?</p>'],
]);
