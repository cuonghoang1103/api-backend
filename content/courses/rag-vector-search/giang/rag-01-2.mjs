/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-01-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-01-2', 'Generating embeddings via API', 'Sinh embedding qua API', [
  [1, 'Generating embeddings via API', 'Sinh embedding qua API',
    '<p>So far the model is a file on your disk. In many companies it stands behind an address: text goes out, vectors come back. For your program hardly anything changes, only that there is a network in between, and that your text leaves the house.</p>',
    '<p>Tới giờ mô hình là một tệp trên đĩa của bạn. Ở nhiều công ty, nó nằm sau một địa chỉ: chữ gửi đi, vector gửi về. Với chương trình của bạn thì gần như không khác, chỉ là ở giữa có mạng, và chữ của bạn ra khỏi nhà.</p>'],
  [2, '⏸ What can go wrong here?', '⏸ Ở đây có gì hỏng được?',
    '<p>To practise without a key, the lesson puts our own model behind such an address, thirty lines, and it sends its answers in reverse on purpose. One hundred texts per call: a round trip costs 50 to 300 milliseconds whether it carries one text or a hundred.</p>',
    '<p>Để tập mà không cần khoá, bài học đặt chính mô hình của ta sau một địa chỉ như vậy, ba mươi dòng, và nó cố ý gửi câu trả lời ngược. Mỗi lần gọi một trăm đoạn: một lượt đi về tốn 50 tới 300 mili giây, dù chở một đoạn hay một trăm đoạn.</p>'],
  [3, '⏸ Two sentences look alike. Are they equal?', '⏸ Hai câu trông y hệt. Có bằng nhau không?',
    '<p>On the screen the two are the same. For the computer one sentence has 35 characters, the other 45.</p>',
    '<p>Trên màn hình thì hai câu giống nhau. Với máy tính, một câu có 35 ký tự, câu kia 45.</p>'],
  [4, 'Two little words in front', 'Hai chữ nhỏ đứng trước',
    '<p>This is the honest order of arguments.</p>',
    '<p>Đó là thứ tự lý lẽ trung thực.</p>'],
  [5, 'Many at once: how much is calculated?', 'Tính theo lô: phải tính bao nhiêu?',
    '<p>The numbers count positions the model has to calculate. The hits hardly change, 23 or 24 instead of 24, but nothing can be repeated any more. With a full model on a graphics card you will decide differently, and measure again.</p>',
    '<p>Các con số đếm số vị trí mà mô hình phải tính. Số câu tìm được hầu như không đổi, 23 hoặc 24 thay vì 24, nhưng không gì lặp lại được nữa. Có mô hình đầy đủ trên card đồ hoạ thì bạn sẽ quyết khác, và lại phải đo.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>A text that is too large is an error with its position. Do not cut it silently. Time limits and retries are the same as with every API: Python 8.2.</p>',
    '<p>Đoạn nào quá lớn thì báo lỗi kèm vị trí. Đừng lặng lẽ cắt. Giới hạn thời gian và thử lại thì giống mọi API khác: Python 8.2.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: three rulers, and a trap with the number 0.8.</p>',
    '<p>Bài tiếp: ba cái thước, và cái bẫy mang tên 0,8.</p>'],
]);
