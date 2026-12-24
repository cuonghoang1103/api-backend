/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-01-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-01-3', 'Similarity metrics: cosine, dot product, Euclidean', 'Độ đo tương đồng: cosine, dot product, Euclidean', [
  [1, 'Similarity metrics: cosine, dot product, Euclidean', 'Độ đo tương đồng: cosine, dot product, Euclidean',
    '<p>Every library and every database asks: cosine, inner product or L2? It sounds like a decision for mathematicians. With our vectors all three give the same list. The real decision comes afterwards, when somebody asks: “From how many points on does it count as found?”</p>',
    '<p>Thư viện và cơ sở dữ liệu nào cũng hỏi: cosine, inner product hay L2? Nghe như quyết định của dân toán. Với vector của ta, cả ba cho cùng một danh sách. Quyết định thật tới sau đó, khi có người hỏi: “Thế từ bao nhiêu điểm trở lên thì tính là tìm thấy?”</p>'],
  [2, 'Three rulers', 'Ba cái thước',
    '<p>Some models are made for the dot product with different lengths. The page of the model says which ruler belongs to it. Use that one, later in the database as well.</p>',
    '<p>Có mô hình được làm riêng cho tích vô hướng với độ dài khác nhau. Trang của mô hình ghi thước nào đi với nó. Hãy dùng đúng thước đó, kể cả sau này trong cơ sở dữ liệu.</p>'],
  [3, '⏸ And if the length is not 1?', '⏸ Còn nếu độ dài không phải 1?',
    '<p>If one passage wins everything in your own project, look at the lengths first.</p>',
    '<p>Nếu trong dự án của bạn có một đoạn thắng hết mọi câu, hãy xem độ dài trước.</p>'],
  [4, 'The trap: “above 0.8 it is found”', 'Cái bẫy: “trên 0,8 là tìm thấy”',
    '<p>Each x is the highest score of one question. The search always brings five passages, even for a question about a dog in the office. Look at “missed”: they lie right among the found ones, near and wrong. And from 0.86 on, everybody who types on a phone hears “not in the documents”.</p>',
    '<p>Mỗi dấu x là điểm cao nhất của một câu hỏi. Tìm kiếm lúc nào cũng mang về năm đoạn, kể cả với câu hỏi về con chó trong văn phòng. Nhìn dòng “missed”: chúng nằm lẫn ngay giữa các câu tìm được, gần, mà sai. Và từ mức 0,86 trở lên, ai cầm điện thoại hỏi cũng nhận câu “không có trong tài liệu”.</p>'],
  [5, 'What a score really says', 'Điểm số thật ra nói gì',
    '<p>The authors of the model say so on their page: because of the training, its scores lie between 0.7 and 1.0, and only the order has a meaning.</p>',
    '<p>Tác giả mô hình nói ngay trên trang của họ: do cách huấn luyện, điểm nằm trong khoảng 0,7 tới 1,0, và chỉ thứ tự mới có nghĩa.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>The limit was chosen with these same questions. The honest way: choose it without the question that is being tested, one after the other.</p>',
    '<p>Ngưỡng này được chọn bằng chính các câu đó. Cách trung thực: chọn ngưỡng mà không dùng câu đang đem ra thử, lần lượt từng câu.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: what does it cost, and how often?</p>',
    '<p>Bài tiếp: tốn bao nhiêu, và tốn mấy lần?</p>'],
]);
