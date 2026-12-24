/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-09-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-09-2', 'Deleting and expiring stale content', 'Xoá và loại bỏ nội dung đã cũ', [
  [1, 'Deleting and expiring stale content', 'Xoá và loại bỏ nội dung đã cũ',
    '<p>A driver leaves the company and asks for his name to be deleted from the system. You delete the disciplinary file, run the sync, ask the assistant: nothing. Finished? We follow the name.</p>',
    '<p>Một tài xế nghỉ việc và yêu cầu xoá tên mình khỏi hệ thống. Bạn xoá tệp hồ sơ kỷ luật, chạy sync.py, hỏi trợ lý: không có gì. Xong chưa? Ta lần theo cái tên đó.</p>'],
  [2, 'Expired is not deleted', 'Hết hiệu lực không phải là bị xoá',
    '<p>A successor is a rule of the same kind of document, with the same title, from the very next day. A guess, and when it is wrong it only rings once too often.</p>',
    '<p>Bản thay là quy định cùng loại tài liệu, cùng tiêu đề, có hiệu lực từ ngay hôm sau. Đây là phỏng đoán, và nhầm thì cùng lắm là báo động thừa.</p>'],
  [3, '⏸ Follow a name', '⏸ Lần theo một cái tên',
    '<p>The two files at the top of the list are there because we worked on a copy of the folder.</p>',
    '<p>Tệp sổ tay và passages.jsonl có mặt vì ta làm trên một bản chép của thư mục.</p>'],
  [4, 'Ten places to look', 'Mười chỗ phải tìm',
    '<p>⏸ Write this list for your own system while it is small. When somebody asks there is a deadline, and nobody finds ten places in a hurry.</p>',
    '<p>⏸ Hãy viết danh sách này cho hệ thống của bạn khi nó còn nhỏ. Khi có người yêu cầu thì sẽ có thời hạn, và không ai tìm kịp mười chỗ trong lúc vội.</p>'],
  [5, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: nobody calls you when it slowly becomes worse.</p>',
    '<p>Bài tiếp: nó dở dần thì chẳng ai gọi cho bạn.</p>'],
]);
