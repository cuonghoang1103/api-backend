/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-3', 'Querying nearest neighbours', 'Truy vấn hàng xóm gần nhất', [
  [1, 'Querying nearest neighbours', 'Truy vấn hàng xóm gần nhất',
    '<p>One query does all the work of Chapter 2: date, rights, the five nearest pieces. It has ten lines, and there are at least five ways of writing it that look the same and are either slow or wrong.</p>',
    '<p>Một truy vấn làm trọn việc của Chương 2: ngày, quyền, năm đoạn gần nhất. Nó dài mười dòng, và có ít nhất năm cách viết trông y như nhau mà hoặc chậm, hoặc sai.</p>'],
  [2, 'The search of Sao Mai', 'Cách tìm của Sao Mai',
    '<p>PostgreSQL removes what is forbidden and then takes the best five of the rest. The old handbook answers only the question of 2025, the disciplinary register only the personnel office. Every value travels as a parameter and is never glued into the text of the query.</p>',
    '<p>PostgreSQL bỏ những gì bị cấm rồi mới lấy năm đoạn tốt nhất trong phần còn lại. Sổ tay cũ chỉ trả lời câu hỏi của năm 2025, sổ kỷ luật chỉ trả lời phòng nhân sự. Mọi giá trị đi theo đường tham số, không bao giờ dán vào chữ của truy vấn.</p>'],
  [3, '⏸ The index that nobody uses', '⏸ Cái index không ai dùng',
    '<p>With vectors of length one both rulers give the same order. PostgreSQL does not know that.</p>',
    '<p>Với vector dài 1 thì hai thước cho cùng thứ tự. PostgreSQL không biết điều đó.</p>'],
  [4, '⏸ The sieve meets the index', '⏸ Cái sàng gặp cái index',
    '<p>A hundred thousand rows, a hundred teams, and somebody may only see team 7: one thousand rows. Five ways to ask for his ten nearest.</p>',
    '<p>Một trăm nghìn dòng, một trăm nhóm, và có người chỉ được xem nhóm 7: một nghìn dòng. Năm cách hỏi mười dòng gần nhất cho người đó.</p>'],
  [5, 'Narrow sieve, wide sieve', 'Sàng hẹp, sàng rộng',
    '<p>In between, at five or ten percent, you choose: some tens of milliseconds with everything, or a few milliseconds with four fifths of it.</p>',
    '<p>Khoảng giữa, năm hay mười phần trăm, thì bạn chọn: vài chục mili giây mà đủ hết, hay vài mili giây mà được bốn phần năm.</p>'],
  [6, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Fifty minutes.</p>',
    '<p>⏸ Năm mươi phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: how big, how fast, and from when on?</p>',
    '<p>Bài tiếp: bao lớn, bao nhanh, và từ khi nào?</p>'],
]);
