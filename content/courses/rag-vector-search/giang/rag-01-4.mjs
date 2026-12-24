/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-01-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-01-4', 'Cost and re-embedding strategy', 'Chi phí và chiến lược nhúng lại', [
  [1, 'Cost and re-embedding strategy', 'Chi phí và chiến lược nhúng lại',
    '<p>Every Monday the collection is loaded again, because somebody might have changed a file. The program takes all passages and calculates all vectors, while in truth one of 297 has changed. With our small collection that costs about ten seconds. With three million passages it is more than a day, every week.</p>',
    '<p>Thứ Hai nào kho cũng được nạp lại, vì biết đâu có người sửa một tệp. Chương trình lấy mọi đoạn, tính mọi vector, trong khi thật ra trong 297 đoạn chỉ một đoạn đổi. Kho nhỏ như của ta thì mất chừng mười giây. Với ba triệu đoạn thì mất hơn một ngày, tuần nào cũng vậy.</p>'],
  [2, '⏸ Guess first: three million passages cost …', '⏸ Đoán trước đã: ba triệu đoạn tốn …',
    '<p>The expensive part of RAG is the model that writes the answers. That is Chapter 9.</p>',
    '<p>Phần đắt của RAG là mô hình viết câu trả lời. Chuyện đó ở Chương 9.</p>'],
  [3, 'Calculate each text only once', 'Mỗi đoạn chữ chỉ tính một lần',
    '<p>A small SQLite file is enough. And because the key belongs to the text, it does not matter if a passage gets another number, moves to another file, or stands in five documents.</p>',
    '<p>Một tệp SQLite nhỏ là đủ. Và vì khoá thuộc về đoạn chữ, nên đoạn có đổi mã số, dời sang tệp khác, hay xuất hiện trong năm tài liệu cũng không sao.</p>'],
  [4, '⏸ What belongs into the key?', '⏸ Trong khoá phải có những gì?',
    '<p>So the first part of the key is the name of the model with its version, the prefix and the limit.</p>',
    '<p>Vì vậy phần đầu của khoá là tên mô hình kèm phiên bản, tiền tố và giới hạn.</p>'],
  [5, 'A new model while everybody is using the old one', 'Đổi mô hình khi mọi người đang dùng',
    '<p>How this looks in a database, while documents keep changing, is part of Chapter 9.</p>',
    '<p>Trong cơ sở dữ liệu thì việc này trông ra sao, khi tài liệu vẫn đổi giữa chừng, là chuyện của Chương 9.</p>'],
  [6, '🔐 and practice', '🔐 và thực hành',
    '<p>One trap remains: the key uses NFC, but the calculation gets the text as it came. So bring the text to NFC once, at the entrance of the program, before the key and before the model.</p>',
    '<p>Còn một cái bẫy: khoá đưa chữ về NFC, nhưng phép tính lại nhận chữ như lúc nó tới. Vậy hãy đưa chữ về NFC một lần ngay cửa vào chương trình, trước cả khoá lẫn mô hình.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: one page that your boss can read.</p>',
    '<p>Tiếp theo là lab: một trang giấy mà sếp đọc được.</p>'],
]);
