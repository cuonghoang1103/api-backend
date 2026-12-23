/** Quiz Chương 6 — 12 câu. Đáp án rải: 2 1 3 0 1 2 0 3 2 1 3 0. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-6-8-quiz', chuong: 6, ten: ['An agent under control', 'Agent có kiểm soát'],
  moTa: '12 situations: levels, screens, two people on one ticket, fences, the stop and the log.|||12 tình huống: mức tự chủ, màn hình, hai người một phiếu, hàng rào, nút dừng và nhật ký.',
  cau: [
    Q('fde6q1', 'What sets the highest level of autonomy that a step may ever have?|||Điều gì định ra mức tự chủ cao nhất mà một bước được phép có?', [
      'How new the model is|||Mô hình mới tới đâu', 'How many tickets arrive every day|||Mỗi ngày có bao nhiêu phiếu tới', 'What happens when it is wrong|||Sai thì chuyện gì xảy ra', 'How much the manager likes it|||Sếp thích nó tới đâu'], 2,
      'How bad, can it be undone, will somebody notice. Quality decides how fast you climb, not how high.|||Hại cỡ nào, có lùi được không, có ai thấy không. Chất lượng quyết định leo nhanh hay chậm, không quyết định được leo tới đâu.'),
    Q('fde6q2', '{{d_nhap}} drafts in a row were right. What do you know about the error rate?|||{{d_nhap}} câu nháp liền đều đúng. Bạn biết gì về tỷ lệ sai?', [
      'It is 0|||Nó bằng 0', 'It may still be above 10%|||Nó vẫn có thể trên 10%', 'It is certainly below 1%|||Chắc chắn nó dưới 1%', 'Nothing can be said, ever|||Không bao giờ nói được điều gì'], 1,
      'Three divided by {{d_nhap}} is about 14%. For "at most 1 in 100" you need about 300 flawless ones.|||Ba chia cho {{d_nhap}} là chừng 14%. Muốn nói "nhiều nhất 1 trên 100" thì cần chừng 300 câu không sai.'),
    Q('fde6q3', 'You show Linh a pencil drawing of the screen. Why not the finished page?|||Bạn cho Linh xem bản vẽ bút chì. Sao không phải trang làm xong?', [
      'Paper is easier to carry around|||Giấy dễ mang theo hơn', 'She cannot use a computer well|||Linh dùng máy tính chưa thạo', 'Because the law asks for a drawing|||Vì luật đòi phải có bản vẽ', 'She dares to say what is wrong|||Linh dám nói chỗ nào chưa ổn'], 3,
      'Finished things get compliments. A drawing gets corrections, and correcting it takes a rubber.|||Thứ làm xong thì được khen. Bản vẽ thì được sửa, và sửa nó chỉ cần cục tẩy.'),
    Q('fde6q4', 'After 400 good drafts nobody reads them properly any more. What helps most?|||Sau 400 câu nháp tốt, không ai còn đọc kỹ. Cách nào có ích nhất?', [
      'Stop the hand only where the check has a doubt|||Chỉ chặn tay ở chỗ máy còn nghi', 'Three ticks to set for every single draft, always|||Câu nháp nào cũng phải đánh ba dấu', 'A ranking of the fastest agents|||Bảng xếp hạng nhân viên nhanh nhất', 'A stern email to the team|||Một email nhắc nhở nghiêm khắc'], 0,
      'Friction everywhere is ticked away without reading. Friction at the right place makes the eye return.|||Chỗ nào cũng vướng thì người ta đánh dấu mà không đọc. Vướng đúng chỗ thì mắt mới quay lại nhìn.'),
    Q('fde6q5', 'Linh and Phuc open the same ticket in the same second. What decides?|||Linh và Phúc mở cùng một phiếu trong cùng một giây. Cái gì quyết định?', [
      'The page shows a warning to both|||Trang web hiện một dòng cảnh báo cho cả hai người', 'One UPDATE that changes a row for only one of them|||Một câu UPDATE chỉ đổi được dòng cho một người', 'The agent who has worked there longer|||Người làm ở đó lâu hơn', 'Both answer, and the shop chooses the better reply|||Cả hai trả lời, shop chọn câu hay hơn'], 1,
      'Reading first and writing later leaves a gap for both. One statement in the database has no gap.|||Đọc trước rồi ghi sau thì có khe hở cho cả hai. Một câu lệnh trong CSDL thì không có khe.'),
    Q('fde6q6', 'A draft was written at 10:39, Linh opens the ticket at 14:07, and there is a new scan. What should she see?|||Câu nháp soạn lúc 10:39, Linh mở phiếu lúc 14:07, và đã có lượt quét mới. Linh nên thấy gì?', [
      'The draft, as usual|||Câu nháp, như mọi khi', 'The draft and a clock|||Câu nháp kèm một cái đồng hồ', 'The new facts and no draft|||Sự thật mới, và không có câu nháp', 'An error message with the number 409|||Một thông báo lỗi kỹ thuật có số 409'], 2,
      'The sentence was true when it was written. Facts are fetched again on opening, and an outdated draft goes away with a reason.|||Câu đó đúng vào lúc nó được viết. Mở phiếu thì lấy lại sự thật, và câu nháp đã cũ bị bỏ, có nói lý do.'),
    Q('fde6q7', '"The prompt forbids it to delete anything." What do you answer?|||"Lời hỏi đã cấm nó xoá rồi mà." Bạn trả lời sao?', [
      'It must not have the right to delete at all|||Nó phải không có quyền xoá ngay từ đầu', 'Good, then we are safe|||Tốt, vậy là an toàn', 'Write it in capital letters as well|||Viết thêm bằng chữ in hoa cho chắc', 'Let us repeat it three times in the prompt|||Mình nhắc lại ba lần trong lời hỏi'], 0,
      'A sentence is a sign, a missing right is a fence. What does not exist cannot be misused.|||Một câu chữ là tấm biển, không có quyền mới là hàng rào. Thứ không tồn tại thì không ai lạm dụng được.'),
    Q('fde6q8', 'All the attacks in your test were stopped. What do you do next?|||Mọi cú phá trong phép thử đều bị chặn. Bạn làm gì tiếp?', [
      'Delete the test, it is no longer needed|||Xoá phép thử, hết cần rồi', 'Tell the customer that the system cannot be broken|||Báo khách là hệ thống không thể bị phá', 'Run it once more to be sure|||Chạy lại lần nữa cho chắc', 'Take one fence down and see whether it notices|||Tháo thử một hàng rào xem nó có báo không'], 3,
      'A test that cannot fail says nothing. After that, look for an attack nobody has thought of.|||Phép thử không bao giờ hỏng thì không nói lên điều gì. Sau đó đi tìm cú phá mà chưa ai nghĩ tới.'),
    Q('fde6q9', 'What may continue when somebody presses the emergency stop?|||Có người bấm nút dừng khẩn thì cái gì vẫn chạy tiếp?', [
      'Nothing, everything has to be dark|||Không gì cả, phải tắt hết', 'Only the drafts|||Chỉ câu nháp', 'The list, the facts and the bell|||Danh sách phiếu, sự thật và chuông', 'The drafts for polite customers|||Câu nháp, nhưng chỉ cho khách lịch sự'], 2,
      'If the stop also takes the tools away, nobody dares to press it on a busy Monday.|||Nút dừng mà lấy mất cả đồ nghề thì thứ Hai bận rộn không ai dám bấm.'),
    Q('fde6q10', 'Which signal makes the assistant stop by itself?|||Tín hiệu nào làm trợ lý tự dừng?', [
      'A slow internet connection|||Mạng internet chậm', 'Three drafts rejected for wrong facts|||Ba câu nháp bị bỏ vì sai sự thật', 'One draft with an unfriendly tone|||Một câu nháp giọng chưa thân thiện', 'A customer who writes in capital letters|||Một khách nhắn toàn chữ in hoa'], 1,
      'Three among twenty would almost never happen if the goal of 1 in 100 were met. Something has changed.|||Nếu đạt mục tiêu 1 trên 100 thì hầu như không bao giờ có ba câu sai trong hai mươi. Đã có gì đó thay đổi.'),
    Q('fde6q11', 'A shop complains about an answer from last week. What must the log contain?|||Shop khiếu nại về một câu trả lời tuần trước. Nhật ký phải có gì?', [
      'Only the name of the agent|||Chỉ tên nhân viên', 'Today’s status of the order|||Trạng thái hôm nay của đơn', 'A link to the website of the model’s maker|||Đường dẫn tới trang của mô hình', 'The facts as they were at that moment|||Sự thật đúng như lúc đó'], 3,
      'Today’s facts blame the wrong person. You need what was known, what was suggested and what was sent.|||Lấy sự thật của hôm nay thì trách nhầm người. Cần biết lúc đó biết gì, máy gợi ý gì, và đã gửi gì.'),
    Q('fde6q12', 'Dung wants to use the log to see who rejects the most drafts. What do you say?|||Anh Dũng muốn dùng nhật ký để xem ai bỏ nhiều câu nháp nhất. Bạn nói gì?', [
      '"Then they stop rejecting, and we go blind."|||"Vậy thì không ai dám bỏ nữa, và mình thành mù."', '"Good idea, I will add a chart for that."|||"Ý hay, để em thêm một biểu đồ."', '"Only if you do not tell the team."|||"Dạ được, miễn là anh đừng nói với cả nhóm."', '"The software cannot do that."|||"Phần mềm không làm được cái đó."'], 0,
      'Rejected drafts feed the emergency stop and the evals. Punish them and the numbers turn green while the quality falls.|||Câu nháp bị bỏ là nguồn của nút tự dừng và của việc đo ở Chương 7. Phạt việc đó thì con số đẹp lên còn chất lượng đi xuống.'),
  ],
});
