/** Quiz Chương 4 — 12 câu. Đáp án rải: 2 0 3 1 2 3 0 1 3 2 1 0. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-4-10-quiz', chuong: 4, ten: ['Connecting to old systems', 'Nối vào hệ thống cũ'],
  moTa: '12 situations: wrong manuals, retries, firewalls, queues, logins, other people’s tools and the accountant’s calendar.|||12 tình huống: tài liệu sai, thử lại, tường lửa, hàng đợi, đăng nhập, đồ nghề của người khác và cuốn lịch của kế toán.',
  cau: [
    Q('fde4q1', 'The example in the manual fails. What do you do next?|||Ví dụ trong tài liệu chạy không được. Bạn làm gì tiếp?', [
      'Rewrite your client in another language|||Viết lại chương trình bằng ngôn ngữ khác', 'Wait until the vendor has answered your email|||Chờ bên cung cấp trả lời email', 'Change one thing per call and note each answer|||Mỗi lần gọi đổi một thứ, ghi lại câu trả lời', 'Ask Khoa for the source code|||Xin anh Khoa mã nguồn'], 2,
      'The running system is the truth. One change per call tells you which of the differences mattered.|||Hệ thống đang chạy mới là sự thật. Mỗi lần đổi một thứ thì biết đúng chỗ khác biệt nào gây ra chuyện.'),
    Q('fde4q2', 'The software answers 200 with "ok": false. What does your program have to do?|||Phần mềm trả mã 200 kèm "ok": false. Chương trình của bạn phải làm gì?', [
      'Treat it as an error and read the reason|||Coi đó là lỗi và đọc lý do', 'Count it as a success, 200 means everything is fine|||Tính là thành công, mã 200 nghĩa là ổn', 'Send it again until ok is true|||Gửi lại tới khi ok thành true', 'Ignore the body|||Bỏ qua phần thân'], 0,
      'Old software often puts the error into the body. One function decides what an answer means; the rest of the code trusts it.|||Phần mềm cũ hay để lỗi trong phần thân. Một hàm duy nhất quyết định câu trả lời nghĩa là gì, phần còn lại tin vào nó.'),
    Q('fde4q3', 'You sent a receipt and the time ran out. What do you know?|||Bạn gửi một phiếu thu và hết giờ chờ. Bạn biết chắc điều gì?', [
      'It was not written|||Phiếu chưa được ghi', 'It was written|||Phiếu đã được ghi', 'The software has crashed and must be restarted|||Phần mềm đã sập và cần khởi động lại', 'Nothing yet, you have to look|||Chưa biết gì, phải nhìn đã'], 3,
      'The other side may have finished while you stopped listening. In the lesson this produced {{gui_thua}} extra receipts.|||Bên kia có thể đã làm xong lúc bạn thôi không nghe. Trong bài, chuyện này sinh ra {{gui_thua}} phiếu dư.'),
    Q('fde4q4', 'Which mark protects a refund after a complaint from being paid twice?|||Dấu nào giúp một lần hoàn tiền sau khiếu nại không bị trả hai lần?', [
      'A new random number for every click|||Mỗi lần bấm một số ngẫu nhiên mới', 'The number of the complaint|||Số của phiếu khiếu nại', 'The current time in milliseconds|||Giờ hiện tại tính bằng mili giây', 'The name of the agent who clicks the button|||Tên nhân viên bấm nút'], 1,
      'The mark must describe the decision, so that a second click makes the same mark. Time and random numbers change with every click.|||Dấu phải mô tả quyết định, để bấm lần hai vẫn ra đúng dấu đó. Giờ và số ngẫu nhiên thì mỗi lần bấm một khác.'),
    Q('fde4q5', 'Khoa will not allow incoming connections. The news may be ten minutes late. What do you choose?|||Anh Khoa không cho kết nối từ ngoài vào. Tin có thể trễ mười phút. Bạn chọn gì?', [
      'A free tunnel tool, only for the pilot|||Một công cụ đào hầm miễn phí, chỉ dùng lúc thử', 'A webhook on an unusual port|||Webhook ở một cổng ít ai biết', 'Asking regularly from inside|||Đều đặn hỏi từ trong ra', 'Asking every second from ten machines, to be safe|||Hỏi mỗi giây từ mười máy cho chắc'], 2,
      'Polling needs no open door. A hidden tunnel breaks Khoa’s trust and often the contract.|||Hỏi định kỳ không cần mở cửa nào. Đào hầm lén thì mất lòng tin của anh Khoa, nhiều khi mất cả hợp đồng.'),
    Q('fde4q6', 'Events arrive as 1, 2, 4, 3. Your program remembers only "last = 4". What happens?|||Sự kiện tới theo thứ tự 1, 2, 4, 3. Chương trình chỉ nhớ "cuối cùng = 4". Chuyện gì xảy ra?', [
      'Event 4 is handled twice|||Sự kiện 4 được làm hai lần', 'Nothing, the server will send 3 again on the next day|||Không sao, hôm sau máy chủ gửi lại số 3', 'The list becomes longer|||Danh sách dài ra', 'Event 3 is never seen|||Không bao giờ thấy sự kiện 3'], 3,
      'Look back a few numbers and remember what is already done. The overlap costs nothing.|||Hãy lùi lại vài số và nhớ những gì đã làm. Phần trùng nhau chẳng tốn gì.'),
    Q('fde4q7', 'Where do you keep the list of jobs at Co Trang?|||Ở Cò Trắng, bạn để danh sách việc ở đâu?', [
      'In one SQLite file next to the program|||Trong một tệp SQLite cạnh chương trình', 'In a new table in the customer’s database|||Trong một bảng mới ở CSDL của khách', 'In memory, that is the fastest|||Trong bộ nhớ, nhanh nhất', 'In a Redis server that you install at night|||Trong một Redis bạn tự cài vào ban đêm'], 0,
      'Your account may only read their database, and Khoa allows no new software. A file survives a restart; memory does not.|||Tài khoản của bạn chỉ được đọc CSDL của họ, và anh Khoa không cho cài gì mới. Tệp thì sống qua lần khởi động lại, bộ nhớ thì không.'),
    Q('fde4q8', 'A receipt over 0 dong is refused by the software. What should the queue do?|||Phiếu 0 đồng bị phần mềm từ chối. Hàng đợi nên làm gì?', [
      'Try it again every minute|||Mỗi phút thử lại một lần', 'Set it aside with the reason for a person|||Để riêng kèm lý do cho người xem', 'Delete it, it is only zero|||Xoá đi, có 0 đồng thôi mà', 'Change the amount to 1 dong so that it passes|||Đổi thành 1 đồng cho nó qua'], 1,
      'A refusal does not get better by repeating. Perhaps cash was collected and somebody forgot to type it, and only a person can find out.|||Bị từ chối thì gửi lại cũng vậy thôi. Có khi đã thu tiền mà quên gõ, và chỉ con người mới tìm ra.'),
    Q('fde4q9', 'An agent left last month, and her phone still opens your tool. The account was closed on time. Why?|||Một nhân viên đã nghỉ tháng trước mà điện thoại vẫn mở được công cụ. Tài khoản đã khoá đúng ngày. Vì sao?', [
      'SSO does not work on phones|||SSO chưa bao giờ chạy được trên điện thoại', 'Khoa has forgotten the password|||Anh Khoa quên mật khẩu', 'The firewall was switched off for one evening|||Tường lửa bị tắt một buổi tối', 'Your session lives longer than her job|||Phiên của bạn sống lâu hơn việc làm của cô ấy'], 3,
      'SSO guards only the entrance. Keep sessions short and ask the directory again before important actions.|||SSO chỉ gác ở cổng. Hãy để phiên ngắn, và hỏi lại danh bạ trước những việc quan trọng.'),
    Q('fde4q10', 'Which job is right for a flow in n8n that Hanh owns?|||Việc nào hợp với một luồng n8n do chị Hạnh giữ?', [
      'Paying refunds to shops|||Trả tiền hoàn cho shop sau khi khiếu nại', 'Calculating the drivers’ pay at the end of the month|||Tính lương tài xế cuối tháng', 'A reminder at 17:00 whose text often changes|||Tin nhắc lúc 17:00, câu chữ hay đổi', 'Sending receipts to accounting|||Gửi phiếu thu sang kế toán'], 2,
      'Words and times change often and a mistake is harmless, so the owner should be able to change it. The other three move money.|||Câu chữ và giờ giấc hay đổi, sai cũng không hại, nên người giữ phải tự sửa được. Ba việc kia đều dính tới tiền.'),
    Q('fde4q11', 'Your key for Odoo works today. What is still missing?|||Khoá Odoo của bạn hôm nay chạy tốt. Còn thiếu gì?', [
      'A copy of the key in the repository|||Một bản sao của khoá trong kho code', 'Its end date and the name of who renews it|||Ngày hết hạn và tên người gia hạn', 'Administrator rights, in case you need them later|||Quyền quản trị, phòng khi cần', 'A second key for your phone|||Một khoá nữa cho điện thoại'], 1,
      'Keys expire, often after you have left. Without a date and a name the tool stops one morning and nobody knows why.|||Khoá có hạn, và thường hết hạn lúc bạn đã đi. Không có ngày và tên người thì một sáng công cụ dừng, chẳng ai hiểu vì sao.'),
    Q('fde4q12', 'On 5 December a receipt for 30 November turns up. What does your program do?|||Ngày 5/12 lòi ra một phiếu thu của 30/11. Chương trình của bạn làm gì?', [
      'Puts it on Tam’s list, she decides the month|||Đưa vào danh sách của chị Tâm, chị quyết tháng', 'Writes it into November, that is the true date|||Ghi vào tháng Mười Một, đó là ngày thật', 'Writes it with today’s date|||Ghi bằng ngày hôm nay', 'Throws it away because November is closed|||Bỏ phiếu đó đi, vì tháng Mười Một đã khoá sổ rồi'], 0,
      'November may already be closed and reported. Where a late receipt belongs is an accounting decision, not a technical one.|||Tháng Mười Một có thể đã khoá sổ và báo cáo xong. Phiếu muộn tính vào đâu là quyết định kế toán, không phải kỹ thuật.'),
  ],
});
