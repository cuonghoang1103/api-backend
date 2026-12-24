/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-5', 'Dedicated vector databases: Qdrant, Milvus, Weaviate, Chroma, FAISS and Pinecone: when to leave pgvector', 'Vector database chuyên dụng: Qdrant, Milvus, Weaviate, Chroma, FAISS và Pinecone: khi nào rời pgvector', [
  [1, 'Dedicated vector databases: when to leave pgvector', 'Vector database chuyên dụng: khi nào rời pgvector',
    '<p>Job adverts list them like magic names: Qdrant, Milvus, Weaviate, Chroma, FAISS, Pinecone. You should know what each is, be able to say in an interview when you would use it, and also why you did not.</p>',
    '<p>Tin tuyển dụng liệt kê chúng như những cái tên có phép: Qdrant, Milvus, Weaviate, Chroma, FAISS, Pinecone. Bạn cần biết mỗi cái là gì, nói được trong buổi phỏng vấn khi nào mình sẽ dùng, và cũng nói được vì sao mình đã không dùng.</p>'],
  [2, 'Three kinds', 'Ba loại',
    '<p>As of 23 December 2026, from the page of each project. All except FAISS can filter by labels, and all have HNSW or something like it.</p>',
    '<p>Tình hình ngày 23/12/2026, theo trang của từng dự án. Trừ FAISS, cái nào cũng lọc theo nhãn được, và cái nào cũng có HNSW hoặc tương tự.</p>'],
  [3, 'The price that is not on the price list', 'Cái giá không ghi trong bảng giá',
    '<p>Passages, users and rights stay in PostgreSQL in any case.</p>',
    '<p>Các đoạn, người dùng và quyền kiểu gì cũng vẫn nằm trong PostgreSQL.</p>'],
  [4, '⏸ Four questions before you leave', '⏸ Bốn câu hỏi trước khi rời đi',
    '<p>First the number that hurts, then the product.</p>',
    '<p>Trước hết là con số đang đau, rồi mới tới sản phẩm.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>One day of trying with your own questions beats every diagram.</p>',
    '<p>Một ngày thử bằng câu hỏi của mình đáng giá hơn mọi biểu đồ.</p>'],
  [6, 'Practice, 40 minutes: three places ask you', 'Thực hành, 40 phút: ba nơi hỏi ý bạn',
    '<p>What would make you change your mind? A hundred times as many questions; the result of the trial; a second person who wants to write.</p>',
    '<p>Điều gì làm bạn đổi ý? Số câu hỏi gấp một trăm lần; kết quả của phép thử; có người thứ hai muốn ghi vào đó.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: a search that proves itself.</p>',
    '<p>Tiếp theo là lab: một cách tìm tự chứng minh được.</p>'],
]);
