/** Quiz Chương 9 — 12 câu. Đáp án rải: 1 3 0 2 3 1 2 0 1 3 0 2. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-9-8-quiz', chuong: 9, ten: ['Working with people', 'Làm việc với người'],
  moTa: '12 situations: demos, messages, late news, two angry departments, one phone call, a lift, and Ngan.|||12 tình huống: demo, tin nhắn, tin trễ, hai phòng đang bực nhau, một cuộc gọi, cái thang máy, và chị Ngân.',
  cau: [
    Q('fde9q1', 'You have five minutes in front of Dung. What do you write first?|||Bạn có năm phút trước mặt anh Dũng. Bạn viết gì trước tiên?', [
      'The slide about the architecture|||Trang về kiến trúc', 'The question at the end|||Câu hỏi ở cuối', 'Your own introduction|||Phần tự giới thiệu', 'A list of all buttons on the page|||Danh sách mọi nút trên trang'], 1,
      'Everything he does not need for this answer can go. The architecture usually goes first.|||Thứ gì anh không cần để trả lời câu đó thì bỏ. Thường kiến trúc ra đi đầu tiên.'),
    Q('fde9q2', 'Why do you let the tool refuse something during the demo, on purpose?|||Vì sao cố ý để công cụ từ chối một việc ngay trong buổi demo?', [
      'It fills the remaining time|||Để lấp cho đủ giờ', 'To test it in front of everybody|||Để thử nó trước mặt mọi người', 'To make the people in the room laugh|||Để cả phòng được một trận cười', 'They see that it can stop|||Họ thấy nó biết dừng'], 3,
      'Everybody expects that it works. Few expect that it says no, and exactly that is the reason to trust it.|||Ai cũng đoán là nó chạy. Ít ai ngờ nó biết nói không, mà đó mới là lý do để tin.'),
    Q('fde9q3', 'In the middle of the demo the page freezes. What do you do?|||Đang demo thì trang đứng im. Bạn làm gì?', [
      'After ten seconds, show the recording|||Đợi mười giây, rồi mở bản quay sẵn', 'Open the terminal and repair it|||Mở terminal ra sửa', 'Explain the possible technical reasons|||Giải thích các lý do kỹ thuật có thể', 'Apologise and move the meeting to next week|||Xin lỗi và dời buổi họp sang tuần sau'], 0,
      'One floor down: recording, then paper. The question at the end needs no screen.|||Xuống một tầng: bản quay, rồi bản giấy. Câu hỏi cuối thì không cần màn hình.'),
    Q('fde9q4', 'Dung, Hanh and Khoa get three different texts. What must be the same?|||Anh Dũng, chị Hạnh, anh Khoa nhận ba lời khác nhau. Cái gì phải giống nhau?', [
      'The length|||Độ dài', 'The first sentence|||Câu mở đầu', 'The numbers|||Con số', 'The hour at which they are sent|||Giờ gửi đi'], 2,
      'They will compare on Tuesday. With two different numbers nobody believes any of the three.|||Thứ Ba họ sẽ đem ra so. Có hai con số khác nhau thì không ai tin tin nào nữa.'),
    Q('fde9q5', 'It is Tuesday. Friday is probably too early, but you are not certain. When do you write?|||Hôm nay thứ Ba. Thứ Sáu có lẽ không kịp, nhưng bạn chưa chắc. Khi nào thì báo?', [
      'On Friday, when it is certain|||Thứ Sáu, khi đã chắc chắn', 'When somebody asks you about it|||Khi có người hỏi tới', 'On Thursday evening, after one more try|||Tối thứ Năm, sau khi cố thêm một lần', 'Today, with two ways to choose from|||Hôm nay, kèm hai cách để chọn'], 3,
      'Would you be surprised if it still worked? Then write now. Today they can still move something.|||Nếu kịp thì bạn có ngạc nhiên không? Có thì viết ngay. Hôm nay họ còn xoay xở được.'),
    Q('fde9q6', 'Four days of searching, no result. What does your update say?|||Bốn ngày tìm mà không ra. Bản cập nhật viết gì?', [
      '"Several improvements were made"|||"Đã thực hiện nhiều cải tiến"', 'Which causes are ruled out|||Những nguyên nhân đã loại', 'Nothing, you wait for next week|||Không viết, đợi tuần sau', 'A long description of your working days|||Kể dài về mấy ngày làm việc'], 1,
      'A closed door is a result. Add what more searching would cost, and whether it is worth it.|||Đóng được một cánh cửa là một kết quả. Thêm: tìm tiếp thì tốn bao nhiêu, và có đáng không.'),
    Q('fde9q7', 'Phong and Hanh blame each other. What do you do before the meeting?|||Anh Phong và chị Hạnh đổ lỗi cho nhau. Trước buổi họp bạn làm gì?', [
      'Send both a table of mistakes|||Gửi cả hai một bảng kê lỗi', 'Ask Dung who is right|||Hỏi anh Dũng xem ai đúng', 'Talk to each of them alone|||Nói chuyện riêng với từng người', 'Nothing, a meeting should be spontaneous|||Không làm gì, họp thì cứ để tự nhiên'], 2,
      'And ask each side which number you should check. Who has chosen the question accepts the answer.|||Và hỏi mỗi bên muốn bạn kiểm con số nào. Ai đã chọn câu hỏi thì chịu câu trả lời.'),
    Q('fde9q8', 'Which number does not belong on the table between two departments?|||Con số nào không nên có trên bảng giữa hai phòng?', [
      'Scans for each driver|||Lượt quét của từng tài xế', 'Questions for 100 parcels|||Số câu hỏi trên 100 đơn', 'Tickets without a fresh scan|||Số phiếu không có lượt quét mới', 'Questions before the promised day|||Số câu hỏi khi chưa qua ngày hẹn'], 0,
      'Places and processes, never persons. Otherwise next month the numbers are beautiful and useless.|||Nơi chốn và quy trình, không bao giờ là con người. Không thì tháng sau con số đẹp và vô dụng.'),
    Q('fde9q9', 'On the phone: "…then you have to roll it over in the portal." You missed two words. What do you say?|||Trong điện thoại: "…then you have to roll it over in the portal." Bạn lỡ hai từ. Bạn nói gì?', [
      '"Sorry, my English is bad."|||"Sorry, my English is bad."', '"I have to do what in the portal?"|||"I have to do what in the portal?"', '"Yes, yes, thank you."|||"Yes, yes, thank you."', '"Please repeat everything slowly from the beginning."|||"Please repeat everything slowly from the beginning."'], 1,
      'Repeat what you caught and put the question into the hole. She answers with three words instead of all of it.|||Lặp lại phần đã nghe được, đặt câu hỏi đúng chỗ thủng. Chị ấy chỉ cần đáp ba từ thay vì nói lại hết.'),
    Q('fde9q10', 'In the customer’s lift your colleague asks "So how bad is their data?" What do you answer?|||Trong thang máy của khách, đồng nghiệp hỏi "Dữ liệu bên này tệ cỡ nào?". Bạn đáp gì?', [
      'The truth, but quietly|||Nói thật, nhưng nói nhỏ', 'A joke, so that nobody is hurt|||Một câu đùa cho nhẹ nhàng', 'The truth, but in English|||Nói thật, nhưng bằng tiếng Anh', '"Tonight, at the hotel."|||"Tối nay, về khách sạn."'], 3,
      'Behind you stands somebody’s cousin. That is true in every lift of every customer.|||Sau lưng bạn là em họ của ai đó. Thang máy của khách nào cũng vậy.'),
    Q('fde9q11', 'Ngan never uses the drafts. Which question helps most?|||Chị Ngân không bao giờ dùng câu nháp. Câu hỏi nào giúp được nhiều nhất?', [
      '"Which ones must a person write?"|||"Tin nào phải để người viết?"', '"Why don’t you use it?"|||"Sao chị không dùng nó?"', '"Do you know how much time it saves?"|||"Chị biết nó đỡ được bao nhiêu giờ không?"', '"Shall I ask Dung to explain it to you?"|||"Hay để em nhờ anh Dũng nói chuyện với chị?"'], 0,
      'It asks for her knowledge, not for an excuse. She knows things that no table of labels contains.|||Câu đó hỏi kinh nghiệm của chị, không bắt chị bào chữa. Chị biết những điều không bảng nhãn nào có.'),
    Q('fde9q12', 'Ngan signs all ten answers with her name. Should the program do this for her?|||Chị Ngân ký tên dưới cả mười câu. Chương trình có nên ký thay chị không?', [
      'Yes, that saves ten seconds each time|||Có, mỗi lần đỡ được mười giây', 'Yes, but in a smaller font|||Có, nhưng chữ nhỏ hơn', 'No, a name means "I have read it"|||Không, ký tên nghĩa là "tôi đã đọc"', 'No, customers do not like names in messages|||Không, khách không thích thấy tên trong tin'], 2,
      'An automatic signature is worth nothing. Say no to her, with this reason, and she will understand it.|||Ký tự động thì chữ ký không còn giá trị. Nói không với chị, kèm lý do này, chị sẽ hiểu.'),
  ],
});
