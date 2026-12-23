/** Quiz Chương 8 — 12 câu. Đáp án rải: 2 0 3 1 2 0 1 3 2 1 0 3. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-8-10-quiz', chuong: 8, ten: ['DevOps at the customer', 'DevOps ở chỗ khách'],
  moTa: '12 situations: places, packages, keys, change requests, steps, signals, the runbook and one bad Monday.|||12 tình huống: chỗ chạy, gói cài, khoá, phiếu thay đổi, các bậc, tín hiệu, sổ tay và một thứ Hai tồi tệ.',
  cau: [
    Q('fde8q1', '"Just for the pilot, let it run on my private server." What is the biggest problem?|||"Chạy thử thôi mà, để tạm trên máy riêng của em." Vấn đề lớn nhất là gì?', [
      'Private servers are slower|||Máy riêng thì chậm hơn', 'It costs you a little electricity|||Bạn tốn chút tiền điện', 'It stays there, with their data|||Nó ở lại đó, cùng dữ liệu của họ', 'The address looks unprofessional|||Địa chỉ trông thiếu chuyên nghiệp'], 2,
      'Nothing lives longer than a temporary solution. In June you are the night shift of a delivery company.|||Không gì sống lâu bằng giải pháp tạm. Tới tháng sáu bạn là ca trực đêm của một công ty giao hàng.'),
    Q('fde8q2', 'Why do you read the code of the file over the phone, if a list of checksums is already inside the zip?|||Trong tệp zip đã có danh sách mã kiểm, sao còn đọc mã qua điện thoại?', [
      'Who changes the zip changes the list too|||Ai sửa được tệp thì sửa luôn danh sách', 'The phone is encrypted better|||Điện thoại mã hoá tốt hơn', 'Because Khoa cannot open a zip file by himself|||Vì anh Khoa không tự mở được tệp zip', 'The list inside is only for Windows|||Danh sách bên trong chỉ dành cho Windows'], 0,
      'The proof has to travel on a different road from the thing it proves.|||Bằng chứng phải đi bằng đường khác với thứ mà nó chứng minh.'),
    Q('fde8q3', 'You downloaded a library on your Mac. On the customer’s Linux, pip says "from versions: none". Why?|||Bạn tải thư viện trên Mac. Tới máy Linux của khách, pip báo "from versions: none". Vì sao?', [
      'The USB stick is broken|||USB bị hỏng', 'pip needs the internet for every installation|||pip cài gì cũng cần internet', 'The library is no longer supported by anybody|||Thư viện đó không còn ai hỗ trợ', 'The file is for another kind of machine|||Tệp đó dành cho loại máy khác'], 3,
      'Its name ends in macosx…arm64. Download again and say for which platform and Python version.|||Tên nó có đuôi macosx…arm64. Tải lại, nói rõ cho hệ máy nào và bản Python nào.'),
    Q('fde8q4', 'A key has to be replaced, nothing has leaked. Which order?|||Phải thay một cái khoá, chưa lộ gì cả. Thứ tự nào?', [
      'Cancel, create, replace|||Huỷ, tạo, thay', 'Create, replace, wait, cancel|||Tạo, thay, chờ, huỷ', 'Replace, cancel, create|||Thay, huỷ, tạo', 'Create, cancel, replace, wait|||Tạo, huỷ, thay, chờ'], 1,
      'For a while both are valid. Waiting shows whether another program still uses the old one.|||Có một lúc cả hai cùng dùng được. Chờ thì mới thấy còn chương trình nào khác dùng khoá cũ.'),
    Q('fde8q5', 'It is your last day. Khoa has closed your accounts. What can he not close?|||Ngày cuối của bạn. Anh Khoa đã khoá các tài khoản. Cái gì anh không khoá được?', [
      'The VPN|||VPN', 'The read account of the database|||Tài khoản đọc CSDL', 'The copies on your laptop|||Bản sao trong máy bạn', 'The chat group of the support team|||Nhóm chat của đội chăm sóc khách'], 2,
      'Search in the bin and in the downloads too. From tomorrow a stolen laptop is your incident.|||Tìm cả trong thùng rác và thư mục tải về. Từ mai, máy bị mất cắp là sự cố của bạn.'),
    Q('fde8q6', 'A change of two lines is ready. Which question found the old mistake in the log?|||Một thay đổi hai dòng đã sẵn sàng. Câu hỏi nào tìm ra lỗi cũ trong nhật ký?', [
      '"What will the log say next week?"|||"Tuần sau nhật ký sẽ kể thế nào?"', '"Is the code short enough?"|||"Mã đã đủ ngắn chưa?"', '"Do all the tests run in under one minute?"|||"Các phép thử chạy dưới một phút chứ?"', '"Which editor was used?"|||"Đã dùng trình soạn thảo nào?"'], 0,
      'The log wrote that Phuc saw a draft which nobody had shown him. All tests were green.|||Nhật ký ghi là Phúc đã thấy một câu nháp mà không ai cho anh xem. Mọi phép thử đều xanh.'),
    Q('fde8q7', 'Khoa has two minutes for your change request. What must be on it besides "what" and "why"?|||Anh Khoa có hai phút cho phiếu thay đổi. Ngoài "đổi gì" và "vì sao", phải có gì?', [
      'Your CV|||Lý lịch của bạn', 'How it was tested, and how to go back|||Đã thử thế nào, và lùi ra sao', 'The complete source code|||Toàn bộ mã nguồn', 'An explanation of how the language model works|||Phần giải thích mô hình ngôn ngữ chạy thế nào'], 1,
      'He has to know how he gets out before he goes in. Both ways complete, both to copy.|||Anh phải biết đường ra trước khi bước vào. Cả hai đường viết đủ, chép được.'),
    Q('fde8q8', 'Linh, two days, 22 drafts, none wrong. Next step?|||Linh, hai ngày, 22 câu nháp, không câu nào sai. Lên bậc chưa?', [
      'Yes, zero mistakes is perfect|||Lên, không sai câu nào là hoàn hảo', 'Yes, but only for the afternoon shift|||Lên, nhưng chỉ cho ca chiều', 'Back to zero, something is suspicious|||Lùi về 0, có gì đó đáng ngờ', 'Stay, 22 are too few to know|||Ở lại, 22 câu còn ít quá'], 3,
      'Three divided by 22 is 14 percent. The door opens at 50 drafts, as agreed.|||Ba chia cho 22 là 14 phần trăm. Cửa mở ở 50 câu nháp, như đã hẹn.'),
    Q('fde8q9', 'The signal "waiting tickets" is green with 0 minutes, on a Monday at 9:40. What do you think?|||Tín hiệu "phiếu chờ" xanh, 0 phút, lúc 9:40 sáng thứ Hai. Bạn nghĩ gì?', [
      'The team has become very fast|||Cả nhóm đã nhanh lên hẳn', 'The signal can be deleted now|||Giờ xoá được tín hiệu này rồi', 'How would it look if nothing worked?|||Không gì chạy thì nó ra sao?', 'It is a holiday for all customers in the country|||Hôm nay cả nước nghỉ lễ'], 2,
      'Exactly like this. An empty list has no waiting tickets, so you need a signal that must see something.|||Y như vậy. Danh sách trống thì không có phiếu chờ, nên cần một tín hiệu bắt buộc phải thấy cái gì đó.'),
    Q('fde8q10', 'Which line belongs into a runbook?|||Dòng nào đáng nằm trong sổ tay vận hành?', [
      '"Make sure that the service is healthy"|||"Đảm bảo dịch vụ hoạt động ổn định"', '"Type this. You must see: Đã bật bản"|||"Gõ lệnh này. Phải thấy: Đã bật bản"', '"The program was written in Python"|||"Chương trình viết bằng Python"', '"If necessary, contact the vendor"|||"Nếu cần thì liên hệ nhà cung cấp"'], 1,
      'Somebody tired needs an action and a sign that it worked. "Make sure" hides a decision nobody has made.|||Người đang mệt cần một việc và một dấu hiệu là đã xong. "Đảm bảo" thì giấu một quyết định chưa ai quyết.'),
    Q('fde8q11', 'The page is empty and shops are waiting. Your first action?|||Trang trống trơn, các shop đang chờ. Việc đầu tiên của bạn?', [
      'The team answers from the mailbox|||Cả nhóm trả lời trong hộp thư', 'You read the log of the last night|||Bạn đọc nhật ký đêm qua', 'You ask who changed something on Sunday|||Bạn hỏi hôm Chủ nhật ai đã đổi gì', 'You restart the server|||Bạn khởi động lại máy chủ'], 0,
      'Close the valve first. The riddle can wait ten minutes, the shops cannot.|||Khoá van trước. Câu đố chờ được mười phút, các shop thì không.'),
    Q('fde8q12', 'Report after the incident: "Khoa forgot the time zone." What is wrong with this sentence?|||Báo cáo sau sự cố: "Anh Khoa quên múi giờ." Câu này sai ở đâu?', [
      'It is too short for a report|||Quá ngắn so với một báo cáo', 'Time zones are never the cause|||Múi giờ không bao giờ là nguyên nhân', 'It should first be checked by a lawyer|||Phải cho luật sư xem trước', 'It repairs nothing for next time|||Nó không sửa được gì cho lần sau'], 3,
      'Ask why it stayed unnoticed for 100 minutes. The program that sets its own time is an answer, a name is not.|||Hãy hỏi vì sao 100 phút không ai biết. Chương trình tự đặt giờ của mình là một câu trả lời, một cái tên thì không.'),
  ],
});
