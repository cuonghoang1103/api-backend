/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-09-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-09-1', 'Incremental indexing on document changes', 'Đánh index tăng dần khi tài liệu thay đổi', [
  [1, 'Incremental indexing on document changes', 'Đánh index tăng dần khi tài liệu thay đổi',
    '<p>At ten in the morning the personnel office corrects a wrong number in the handbook. The sync program runs at half past two at night. For sixteen hours the assistant quotes the wrong number, with a source, and neatly marked.</p>',
    '<p>Mười giờ sáng, phòng nhân sự sửa một con số sai trong sổ tay. sync.py chạy lúc hai rưỡi đêm. Suốt mười sáu tiếng, trợ lý trích con số sai, có nguồn, có tô sáng hẳn hoi.</p>'],
  [2, 'The list of jobs lies in PostgreSQL', 'Danh sách việc nằm ngay trong PostgreSQL',
    '<p>For some hundred changes a day PostgreSQL is enough as a queue. When you need more is the subject of the course on background jobs.</p>',
    '<p>Mỗi ngày vài trăm thay đổi thì PostgreSQL làm hàng đợi là đủ. Khi nào cần hơn là chuyện của khoá Background Jobs.</p>'],
  [3, '⏸ Seven saves, how many jobs?', '⏸ Bảy lần lưu, mấy việc?',
    '<p>Three jobs. There is one kind of half a file that no check sees: the last rule is cut off in the middle of a sentence.</p>',
    '<p>Ba việc. Có một kiểu đứt mà không phép kiểm nào thấy: quy định cuối cùng bị cụt giữa câu.</p>'],
  [4, '⏸ A new model, row by row, while people ask?', '⏸ Đổi mô hình dần từng dòng, trong lúc mọi người hỏi?',
    '<p>The vectors of two models have the same length and nothing else in common. We mixed them on purpose.</p>',
    '<p>Vector của hai mô hình dài bằng nhau, và ngoài ra không có gì chung. Ta cố ý trộn chúng.</p>'],
  [5, 'Fill beside it, measure, exchange once', 'Điền bên cạnh, đo, tráo một lần',
    '<p>The name of the model hangs on the column as a comment. An old worker that comes with vectors of the old model is refused.</p>',
    '<p>Tên mô hình gắn vào cột như một lời ghi chú. Người thợ cũ mang vector của mô hình cũ tới thì bị từ chối.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty-five minutes.</p>',
    '<p>⏸ Bốn mươi lăm phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: gone from the search is not yet gone.</p>',
    '<p>Bài tiếp: tìm không ra chưa phải là đã mất.</p>'],
]);
