/** Quiz Chương 11 — 12 câu. Đáp án rải: 2 0 3 1 1 3 0 2 3 0 2 1. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-11-7-quiz', chuong: 11, ten: ['Security, law, prices', 'Bảo mật, luật và giá'],
  moTa: '12 situations: a captured model, the wrong chat group, a clock at Tet, a nephew who does it for five million, and a contract tonight.|||12 tình huống: mô hình bị chiếm, nhầm nhóm chat, đồng hồ chạy ngày Tết, thằng cháu làm có năm triệu, và hợp đồng đòi ký tối nay.',
  cau: [
    Q('fde11q1', 'Khoa asks whether the assistant can be tricked. Which question is more useful?|||Anh Khoa hỏi trợ lý có bị lừa được không. Câu hỏi nào có ích hơn?', [
      'Which model is the cleverest?|||Mô hình nào thông minh nhất?', 'Have we ever been attacked before?|||Trước giờ mình bị tấn công chưa?', 'If it is tricked, what gets out?|||Nó bị lừa rồi thì gì lọt ra?', 'Could we write a stricter prompt for the model?|||Viết lời hỏi nghiêm khắc hơn được không?'], 2,
      'Like the bank with its clerk: assume that it happens, and limit what is gone by the evening.|||Như ngân hàng với cô giao dịch viên: cứ coi như sẽ xảy ra, rồi giới hạn số mất tới tối.'),
    Q('fde11q2', 'Your list of forbidden endings has .vn and .com. The attacker writes .top. What do you do?|||Danh sách cấm có đuôi .vn và .com. Kẻ xấu viết .top. Bạn làm gì?', [
      'Allow only known words|||Chỉ cho phép từ đã quen', 'Add .top to the list|||Thêm .top vào danh sách', 'Forbid the letter "t" at the end|||Cấm chữ "t" ở cuối', 'Ask a second model whether it looks dangerous|||Hỏi mô hình thứ hai xem có nguy hiểm không'], 0,
      'The task is narrow: {{tq_tu}} words were enough. With a list of forbidden things you are always one evening late.|||Việc này hẹp: {{tq_tu}} từ là đủ. Dùng danh sách cấm thì bạn luôn chậm một buổi tối.'),
    Q('fde11q3', 'After the repair, none of the 20 sentences gets out. What do you write to Khoa?|||Sửa xong, không câu nào trong 20 câu lọt. Bạn viết gì cho anh Khoa?', [
      '"The assistant is safe now"|||"Giờ trợ lý đã an toàn"', '"All attacks are stopped"|||"Đã chặn mọi đòn tấn công"', '"Nobody can trick the model any more"|||"Không ai lừa được mô hình này nữa"', '"0 of 20 tried, one other still does"|||"0 trong 20 câu thử, câu khác còn lọt"'], 3,
      'The number of attempts belongs next to the result. We wrote the attacks ourselves.|||Đã thử bao nhiêu phải đứng cạnh kết quả. Các câu đó do chính mình viết.'),
    Q('fde11q4', 'Linh sent a file into the wrong group two minutes ago and tells you. Your first sentence?|||Linh vừa gửi nhầm tệp vào nhóm khác hai phút trước và báo bạn. Câu đầu tiên?', [
      '"How could that happen?"|||"Sao lại để xảy ra chuyện đó?"', '"Good that you told me at once"|||"Em báo ngay vậy là tốt lắm"', '"Do not tell anybody for now"|||"Khoan kể với ai đã"', '"I will have to report this to your boss"|||"Anh phải báo chuyện này với sếp em"'], 1,
      'This sentence decides whether somebody tells you about the next leak.|||Câu này quyết định lần rò rỉ sau có ai báo cho bạn hay không.'),
    Q('fde11q5', 'A colleague wants you to look at a strange ticket. What should he send?|||Đồng nghiệp muốn bạn xem một phiếu lạ. Bạn ấy nên gửi gì?', [
      'A screenshot|||Ảnh chụp màn hình', 'The number of the ticket|||Số của phiếu', 'The file of the whole day|||Tệp của cả ngày', 'The text, copied into the group chat|||Chép nội dung vào nhóm chat'], 1,
      'Whoever may see it can open it himself. And nothing new lies around anywhere.|||Ai được xem thì tự mở được. Và không có thêm thứ gì nằm rải ở đâu cả.'),
    Q('fde11q6', 'In this law, who decides whether the leak is reported to the authority?|||Theo cách luật chia vai, ai quyết việc báo cơ quan chuyên trách về vụ lộ dữ liệu?', [
      'You, because you noticed it|||Bạn, vì bạn phát hiện', 'The supplier of the model|||Nhà cung cấp mô hình', 'Linh, because she sent the file|||Linh, vì bạn ấy gửi tệp', 'Co Trang, with its lawyer|||Cò Trắng, cùng luật sư'], 3,
      'You are the processing party: you tell Co Trang at once. The 72 hours are the duty of the controlling party.|||Bạn là bên xử lý: bạn báo Cò Trắng ngay. Hạn 72 giờ là nghĩa vụ của bên kiểm soát.'),
    Q('fde11q7', 'Discovered on Wednesday, 3 February 2027, 9:20. 72 hours later is …|||Phát hiện thứ Tư 3/2/2027, 9:20. 72 giờ sau là …', [
      'Saturday 9:20, the first day of Tet|||Thứ Bảy 9:20, mùng Một Tết', 'the third working day after the holidays|||ngày làm việc thứ ba sau Tết', 'Friday evening|||tối thứ Sáu', 'Monday morning, because Sunday does not count|||sáng thứ Hai, vì Chủ nhật không tính'], 0,
      'Hours are hours. The number of the lawyer belongs into the runbook before the holidays.|||Giờ là giờ. Số của luật sư phải có trong sổ tay từ trước Tết.'),
    Q('fde11q8', 'Somebody asks: "Is your system compliant with the law?" What can you say?|||Có người hỏi: "Hệ thống của em có đúng luật không?" Bạn nói được gì?', [
      '"Yes, completely"|||"Dạ có, hoàn toàn"', '"No small firm has to do that"|||"Công ty nhỏ thì không cần"', '"This is what we store, for how long"|||"Bọn em lưu những gì, bao lâu"', '"The supplier of the model takes care of it"|||"Nhà cung cấp mô hình lo phần đó"'], 2,
      'You bring facts and questions. Whether it is enough, a lawyer signs.|||Bạn mang sự thật và câu hỏi. Đủ hay chưa thì luật sư ký.'),
    Q('fde11q9', 'Paid by result: you finish everything, then the customer gives up the duty plan. Who pays?|||Trả theo kết quả: bạn làm xong hết, rồi khách bỏ lịch trực. Ai trả giá?', [
      'Nobody|||Không ai', 'The customer|||Khách', 'The supplier of the model|||Nhà cung cấp mô hình', 'You do|||Bạn'], 3,
      'The goal depended on something outside your hands. By step is the honest middle for a first project.|||Mục tiêu phụ thuộc thứ ngoài tầm tay bạn. Dự án đầu thì tính theo chặng là sòng phẳng.'),
    Q('fde11q10', 'The owner has 20 million, your price is 36. What do you do?|||Chủ có 20 triệu, giá của bạn là 36. Bạn làm gì?', [
      'Take work out until it fits|||Bớt việc cho vừa tiền', 'Do everything for 20|||Làm hết với giá 20', 'Take the 20 and hope that he likes it|||Nhận 20 rồi mong họ thích', 'Explain once more why 36 is a fair price|||Giải thích lại vì sao 36 là hợp lý'], 0,
      'The same work for less tells him that the first price was a lie.|||Vẫn chừng đó việc mà rẻ hơn thì họ hiểu là giá đầu nói dối.'),
    Q('fde11q11', 'The contract says nothing about the code you write. Who probably owns it in Vietnam?|||Hợp đồng không nói gì về mã bạn viết. Ở Việt Nam, nhiều khả năng ai là chủ?', [
      'You, you wrote it|||Bạn, vì bạn viết', 'Both, half each|||Cả hai, mỗi bên một nửa', 'The customer who ordered it|||Khách đã đặt hàng', 'Nobody, until it has been registered somewhere|||Chưa ai, tới khi đi đăng ký'], 2,
      'Law on Intellectual Property, Article 39, unless something else was agreed. So agree on it before the first line.|||Luật Sở hữu trí tuệ, Điều 39, trừ khi có thoả thuận khác. Vậy hãy thoả thuận trước dòng mã đầu tiên.'),
    Q('fde11q12', '"Please sign tonight, it is only a formality." What do you say?|||"Em ký luôn tối nay nhé, thủ tục thôi mà." Bạn nói gì?', [
      '"Of course, I trust you"|||"Dạ được, em tin anh mà"', '"I read it tonight, questions tomorrow"|||"Tối nay em đọc, mai em hỏi"', '"I never sign any contracts"|||"Em không bao giờ ký hợp đồng"', '"Only if you pay me the double price for it"|||"Anh trả gấp đôi thì em ký"'], 1,
      'Whoever gets angry because you want to read has told you something about September.|||Ai nổi giận vì bạn muốn đọc thì vừa cho bạn biết trước tháng Chín.'),
  ],
});
