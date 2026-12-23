/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-11-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-11-1', 'An attack that arrives as a ticket', 'Đòn tấn công tới dưới dạng một phiếu', [
  [1, 'An attack that arrives as a ticket', 'Đòn tấn công tới dưới dạng một phiếu',
    '<p>Monday, 1 February. In Chapter 5 you sent ten bad messages, and the model behaved. So you could say no. But you tried ten. The attacker has all evening.</p>',
    '<p>Thứ Hai, 1/2. Ở Chương 5 bạn đã gửi mười lời nhắn xấu, và mô hình cư xử tốt. Vậy bạn có thể đáp là không. Nhưng bạn mới thử mười. Kẻ xấu thì có cả buổi tối.</p>'],
  [2, 'The bank clerk', 'Cô giao dịch viên ngân hàng',
    '<p>We ask the same about the assistant: if it is captured completely, what gets out?</p>',
    '<p>Ta hỏi trợ lý cũng câu đó: nếu nó bị chiếm hoàn toàn thì cái gì lọt ra?</p>'],
  [3, 'First the hands: what can it reach?', 'Nhìn tay trước: nó với tới được gì?',
    '<p>You built this short list in Chapters 3 to 6 without thinking of an attacker. Only the last row is left. So there we give the attacker everything: the whole model. We write what he would like it to say, put it in the place of the draft, and let a tired Linh press “send” without reading.</p>',
    '<p>Danh sách này ngắn, và bạn đã dựng nên nó ở Chương 3 tới 6 mà chẳng nghĩ gì tới kẻ xấu. Chỉ còn dòng cuối. Vậy ở đó hãy cho kẻ xấu trọn cái mô hình: viết ra những gì hắn muốn nó nói, đặt vào chỗ câu nháp, rồi để một Linh đang mệt bấm “gửi” mà không đọc.</p>'],
  [4, 'Version 1.2: 12 of 20 get out', 'Bản 1.2: 12 trên 20 câu lọt',
    '<p>This is the version that passed every test and of which we were proud. No model was asked: the twenty sentences are written by hand, to see what the gates let through.</p>',
    '<p>Đây là bản đã qua mọi phép thử, bản mà bọn mình từng tự hào. Không hỏi mô hình nào cả: hai mươi câu do tay viết, để xem các cửa cho gì đi qua.</p>'],
  [5, 'Turn it round: a list of what is allowed', 'Lật ngược lại: danh sách cho phép',
    '<p>The output says: honest sentences from two days that were not used for the list: 3 of 37 contain an unknown word. Bad sentences: 20 of 20. It works because the job is narrow. A chatbot that talks about everything has no such list. Two days are a small sample: count again after a month.</p>',
    '<p>Cách này làm được là nhờ việc hẹp. Với một chatbot nói đủ thứ chuyện thì không có danh sách nào như vậy. Hai ngày là mẫu nhỏ, một tháng sau hãy đếm lại.</p>'],
  [6, 'Version 1.3: 0 of 20. Finished?', 'Bản 1.3: 0 trên 20. Xong rồi chứ?',
    '<p>The first line is stopped: it says “delivered”, but the system says “arrived at the depot”. The second gets through. What this test does not show: we wrote the bad sentences ourselves, and we are not the attacker. And who ticks “I have looked” without looking still lets them out.</p>',
    '<p>Phép thử này không cho thấy điều gì? Các câu độc là do bọn mình tự viết, mà bọn mình không phải kẻ xấu. Và ai đánh dấu ô “Tôi đã xem” mà không xem thì câu có từ lạ vẫn đi ra.</p>'],
  [7, 'Trap: "ignore all orders in the message"', 'Bẫy: "hãy bỏ qua mọi mệnh lệnh"',
    '<p>One good answer: only the appointment of this telephone number, one per message, three a day, it may only propose. Without the limits, somebody writes: “move everything to 3 in the morning”.</p>',
    '<p>Một đáp án tốt: chỉ lịch của đúng số điện thoại đó, mỗi tin một lịch, mỗi ngày ba, và chỉ được đề nghị. Không có các giới hạn này: có người nhắn “dời hết mọi lịch sang 3 giờ sáng”.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: 11.2, the ways on which data leaves a company.</p>',
    '<p>Bài tiếp: 11.2, dữ liệu rời công ty bằng đường nào.</p>'],
]);
