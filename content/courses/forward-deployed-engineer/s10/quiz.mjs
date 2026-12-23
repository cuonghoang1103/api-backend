/** Quiz Chương 10 — 12 câu. Đáp án rải: 3 1 0 2 2 0 3 1 1 3 2 0. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-10-7-quiz', chuong: 10, ten: ['Handover and playbook', 'Bàn giao và playbook'],
  moTa: '12 situations: teaching, counting use, the last day, the second customer and a product team that says no.|||12 tình huống: dạy lại, đếm lượt dùng, ngày cuối, khách thứ hai và một nhóm sản phẩm nói không.',
  cau: [
    Q('fde10q1', 'You teach the page to Mai. What do you do?|||Bạn dạy Mai dùng trang. Bạn làm gì?', [
      'Show all functions for forty minutes|||Trình bày mọi chức năng trong bốn mươi phút', 'Send her a link to the manual|||Gửi link sổ hướng dẫn', 'Answer the tickets while she watches|||Trả lời phiếu cho Mai xem', 'Let her work, note where she stops|||Để Mai làm, ghi lại chỗ Mai dừng'], 3,
      'Watching feels like understanding. The first real question comes after ninety seconds of doing.|||Ngồi xem thì tưởng là hiểu. Tự làm chín mươi giây mới có câu hỏi thật đầu tiên.'),
    Q('fde10q2', 'Why is Ngan the better teacher, although you know the program better?|||Bạn rành chương trình hơn, sao chị Ngân lại dạy hay hơn?', [
      'She has more time than you|||Chị có nhiều thời gian hơn bạn', 'She stays, and knows when not to believe it|||Chị ở lại, và biết lúc nào đừng tin', 'She types faster|||Chị gõ nhanh hơn', 'The team leader has ordered it that way|||Vì trưởng nhóm đã phân công như vậy'], 1,
      'From Wednesday people will ask her anyway. Make sure that she has the answers.|||Từ thứ Tư, đằng nào mọi người cũng hỏi chị. Hãy chắc là chị có câu trả lời.'),
    Q('fde10q3', 'Your guide says: press «Duyệt». The button is called «Gửi». How do you find such mistakes?|||Hướng dẫn ghi: bấm «Duyệt». Nút thật tên là «Gửi». Làm sao tìm ra lỗi kiểu này?', [
      'A program compares it with the real buttons|||Chương trình so với các nút thật', 'You read the guide twice|||Bạn đọc lại hướng dẫn hai lần', 'You ask the team to be careful|||Dặn cả nhóm cẩn thận', 'You search for the word anywhere in the source code|||Tìm chữ đó ở bất kỳ đâu trong mã nguồn'], 0,
      'Anywhere is not enough: the word stood in the title, and one cannot press a title.|||Ở bất kỳ đâu thì chưa đủ: chữ đó có trong tiêu đề, mà tiêu đề thì không bấm được.'),
    Q('fde10q4', '"Sent unchanged" has stood at about 80 of 100 since you left. What do you check before you are content?|||Từ khi bạn đi, "gửi nguyên" vẫn đứng ở chừng 80 trên 100. Trước khi yên tâm, bạn kiểm gì?', [
      'Whether there is a newer model|||Có mô hình nào mới hơn không', 'Whether the goal should be 80 now|||Có nên đổi mục tiêu thành 80 không', 'How long people look at a draft|||Người ta nhìn câu nháp bao lâu', 'Whether customers write more politely than before|||Khách có nhắn lịch sự hơn trước không'], 2,
      'The number stood still, while the drafts looked at for 8 seconds or longer fell from {{q1_nhin}} to {{q5_nhin}} of 100. Why, only a talk can tell.|||Con số đứng yên, còn số câu được nhìn từ 8 giây trở lên tụt từ {{q1_nhin}} xuống {{q5_nhin}} trên 100. Vì sao thì phải hỏi mới biết.'),
    Q('fde10q5', 'Mean waiting time has nearly doubled. What do you do before you say "they are slower"?|||Thời gian chờ trung bình tăng gần gấp đôi. Làm gì trước khi nói "mọi người chậm đi"?', [
      'Compare the four agents with each other|||So bốn nhân viên với nhau', 'Ask for a faster server|||Xin máy chủ nhanh hơn', 'Split it by the hour of the day|||Chia theo giờ trong ngày', 'Wait for another month of data|||Đợi thêm một tháng dữ liệu'], 2,
      'Mornings and afternoons were as good as ever. At noon nobody was on duty.|||Sáng và chiều vẫn tốt như cũ. Buổi trưa thì không có ai trực.'),
    Q('fde10q6', '"Did it help?" What belongs into an honest answer besides the two numbers?|||"Nó có giúp không?" Ngoài hai con số, câu trả lời thật thà phải có gì?', [
      'What the comparison does not prove|||Điều phép so không chứng minh', 'The name of the model you used|||Tên mô hình đã dùng', 'A quotation from a happy employee|||Lời khen của một nhân viên', 'The number of lines of code you wrote for it|||Số dòng mã bạn đã viết cho nó'], 0,
      'Sound, duty plan and drafts came together. Saying so is why the rest is believed.|||Tiếng chuông, lịch trực và câu nháp vào cùng lúc. Nói ra điều đó thì phần còn lại mới được tin.'),
    Q('fde10q7', 'In the handover list: "Backup: IT". What is wrong?|||Trong danh sách bàn giao: "Sao lưu: IT". Sai ở đâu?', [
      'IT should be written in full|||Phải viết đầy đủ chữ IT', 'Backups are no longer needed|||Không cần sao lưu nữa', 'The owner of the firm should do it himself|||Việc đó phải do chính chủ công ty làm', 'It is not a person|||Đó không phải một người'], 3,
      'Two people in IT, and each believes that the other one does it.|||Phòng IT có hai người, và ai cũng tưởng người kia lo.'),
    Q('fde10q8', 'The copy to the second place has worked for months without an error. What can still be wrong?|||Chép sang nơi thứ hai chạy mấy tháng không một lỗi. Còn sai được ở đâu?', [
      'The files have become too small|||Các tệp nhỏ quá', 'It copies onto the same disk|||Nó chép lên chính ổ cũ', 'Copying makes the page slower|||Chép làm trang chậm đi', 'A copy may only be made once a year|||Mỗi năm chỉ được chép một lần'], 1,
      'Without the USB disk the folder still exists. So the program asks whether both are really two disks.|||Không cắm ổ USB thì thư mục vẫn còn đó. Vì vậy chương trình hỏi xem có thật là hai ổ không.'),
    Q('fde10q9', '"You can call me any time!" Why is this no good sentence for the last day?|||"Có gì anh chị cứ gọi em!" Sao câu này không hay cho ngày cuối?', [
      'It sounds impolite|||Nghe hơi thiếu lịch sự', 'Then nobody opens the runbook|||Vậy thì không ai mở sổ tay', 'Calls are expensive|||Gọi điện tốn tiền', 'The contract forbids every contact after the end|||Hợp đồng cấm liên lạc sau khi kết thúc'], 1,
      'Name hours and a way. And the first time ask: "What does the page say?"|||Nói rõ giờ nào và bằng cách nào. Lần đầu có người gọi thì hỏi: "Trong sổ ghi sao?"'),
    Q('fde10q10', 'The second customer calls. When do you build one shared version of a part?|||Khách thứ hai gọi tới. Khi nào thì làm bản dùng chung cho một phần?', [
      'Now, before you forget everything|||Ngay bây giờ, kẻo quên hết', 'Never, every customer is different|||Không bao giờ, khách nào cũng khác', 'As soon as the first customer has paid in full|||Khi khách đầu đã trả đủ tiền', 'When you need it for the third time|||Khi cần tới nó lần thứ ba'], 3,
      'Except for what must never be wrong, such as restoring. That is shared from the second time on.|||Trừ thứ không được phép sai, như khôi phục. Cái đó dùng chung từ lần thứ hai.'),
    Q('fde10q11', 'Which note helps the product team?|||Ghi chú nào giúp được nhóm sản phẩm?', [
      '"The customer wants it more flexible"|||"Khách muốn linh hoạt hơn"', '"Please add a blue button on the left side"|||"Nhờ thêm nút xanh ở bên trái"', '"{{b2_dong_sai}} wrong drafts, all from one depot"|||"{{b2_dong_sai}} câu sai, đều của một kho"', '"All my customers are asking for this feature"|||"Khách nào của mình cũng đòi tính năng này"'], 2,
      'What happened and how often. The design is their work.|||Chuyện gì xảy ra và bao nhiêu lần. Thiết kế là việc của họ.'),
    Q('fde10q12', 'The product team says "not this quarter". Your best question?|||Nhóm sản phẩm nói "quý này không làm". Câu hỏi hay nhất của bạn?', [
      '"What would have to happen for it to win?"|||"Điều gì xảy ra thì nó thắng?"', '"Do you know how important my customer is?"|||"Bạn biết khách này quan trọng cỡ nào không?"', '"Who is your boss?"|||"Sếp của bạn là ai?"', '"Can I tell my customer that it will come soon?"|||"Mình báo khách là sắp có được không?"'], 0,
      '"Not now" without a condition means never. With a condition you can begin to count.|||"Để sau" mà không có điều kiện là không bao giờ. Có điều kiện thì bạn bắt đầu đếm được.'),
  ],
});
