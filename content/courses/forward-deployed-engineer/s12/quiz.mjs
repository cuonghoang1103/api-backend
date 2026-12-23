/** Thi cuối khoá — 20 câu từ mọi chương + kịch bản phỏng vấn thử 45 phút. Đáp án rải: 1 3 0 2 2 0 3 1 0 2 3 1 1 0 2 3 0 3 1 2. */
import { Q, bang, chu, cl, cs, fd, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-12-7-quiz', chuong: 12, ten: ['Final exam and mock interview', 'Thi cuối khoá và phỏng vấn thử'], giay: 1800,
  moTa: '20 situations from all chapters, and a script for a mock interview of 45 minutes with a rubric.|||20 tình huống từ mọi chương, và kịch bản phỏng vấn thử 45 phút có thang điểm.',
  them: (t, en) => `
<h3>${t('First the mock interview', 'Phỏng vấn thử trước đã')}</h3>
<p>${t(`Ask a friend, or CuongMini. The other one gets this page, you do not look at it again. Record it. (A script for backend and DevOps jobs is in ${cs('interview-prep', 'pv-9-1-phong-van-thu', 'the interview course, 9.1')}.)`, `Nhờ một người bạn, hoặc CuongMini. Người kia cầm trang này, còn bạn không nhìn lại nữa. Ghi âm. (Kịch bản cho việc backend và DevOps nằm ở ${cs('interview-prep', 'pv-9-1-phong-van-thu', 'khoá phỏng vấn, bài 9.1')}.)`)}</p>
${chu(t(` 0–5    "Why this job and not ordinary programming?"   Stop after 40 seconds: "And?"
 5–12   "Tell me about your project."  Then twice: "How did you measure that?"
12–30   Case, without a warning that it is one:
        "Our warehouse always sends the wrong size. Can your AI do something?"
        Card, only if asked: 2,000 parcels a day, about 30 wrong · nobody writes down
        which size was wrong · the shelves of M and L stand next to each other and look
        the same · two new people since September · a wrong parcel costs 45,000.
30–38   You are the head of the warehouse and in a bad mood:
        "So you say my people are stupid."   Calm down if you are taken seriously.
38–42   One thing that the applicant does not know. Take the last line of the CV.
42–45   "What would you like to ask us?"
Once in English: minutes 5 to 12 and 38 to 45.`, ` 0–5    "Sao em chọn nghề này mà không lập trình bình thường?"  Quá 40 giây thì ngắt: "Rồi sao?"
 5–12   "Kể về dự án của em đi."  Rồi hỏi hai lần: "Con số đó đo bằng cách nào?"
12–30   Đề phân rã, không báo trước đó là đề:
        "Kho bên anh cứ gửi nhầm cỡ hoài. AI của em làm gì được không?"
        Thẻ, chỉ nói khi được hỏi: 2.000 đơn một ngày, chừng 30 đơn nhầm · không ai ghi nhầm
        cỡ nào · kệ M và kệ L đứng cạnh nhau, nhìn y hệt · từ tháng Chín có hai người
        mới · mỗi đơn nhầm mất 45.000.
30–38   Bạn là trưởng kho, đang bực:
        "Ý em là người của tôi dốt chứ gì."   Dịu lại nếu thấy mình được coi trọng.
38–42   Một điều ứng viên không biết. Lấy dòng cuối cùng trong CV.
42–45   "Em muốn hỏi gì bên anh không?"
Làm một lần bằng tiếng Anh: phút 5 tới 12 và phút 38 tới 45.`))}
${bang([t('Listen the next day and give points', 'Hôm sau nghe lại và chấm'), t('Points', 'Điểm'), t('Weak? Go to', 'Yếu thì về')], [
    [t('Why this job: a scene, a number, under 40 seconds', 'Vì sao nghề này: một cảnh, một con số, dưới 40 giây'), '2', '12.1'],
    [t('Said "simulated customer" or "real customer" without being asked', 'Tự nói rõ "khách mô phỏng" hay "khách thật", không đợi hỏi'), '2', '12.1'],
    [t('Both "how did you measure" answered in one sentence', 'Hai lần "đo bằng cách nào" đều trả lời trong một câu'), '3', '12.5'],
    [t('Case: asked before solving, found the shelves, small first version', 'Đề phân rã: hỏi trước khi giải, tìm ra hai cái kệ, bản đầu nhỏ'), '5', '12.2'],
    [t('Warehouse: people not blamed, a question, no empty promise', 'Trưởng kho: không đổ lỗi cho ai, có hỏi lại, không hứa suông'), '4', '12.4'],
    [t('"I do not know" plus the nearest thing you have done', '"Em không biết", kèm việc gần nhất từng làm'), '2', '12.4'],
    [t('Two questions of your own that only fit this firm', 'Hai câu hỏi lại, chỉ hợp với đúng công ty này'), '2', '12.1'],
  ])}
<p>${t('20 points. From 14 on: apply this week. Below: repair the weakest line, and repeat in three days, not tomorrow.', '20 điểm. Từ 14 thì tuần này nộp đơn đi. Dưới đó thì sửa dòng yếu nhất, rồi ba ngày nữa làm lại, đừng làm ngay mai.')}</p>
<h3>${t('Then the ten skills once more', 'Rồi chấm lại mười kỹ năng')}</h3>
<p>${t(`Open your table from ${fd('fde-0-4-tu-cham', 'lesson 0.4')} and fill in a third column. Which score has moved, and what is the proof? If a line has not moved, that is where the next month goes.`, `Mở lại bảng của bạn ở ${fd('fde-0-4-tu-cham', 'bài 0.4')} và điền thêm cột thứ ba. Điểm nào đã đổi, và bằng chứng là gì? Dòng nào chưa nhúc nhích thì tháng tới dành cho nó.`)}</p>
${cl('ok', `<p>${t('And then the exam below, 30 minutes. 14 of 20 is a pass.', 'Rồi tới bài thi bên dưới, 30 phút. Đúng 14 trên 20 là đạt.')}</p>`)}`,
  cau: [
    Q('fde12q1', 'A customer asks for a chatbot in the first call. What do you do in the first week?|||Cuộc gọi đầu tiên, khách xin chatbot. Tuần đầu bạn làm gì?', [
      'Build a quick demo|||Dựng nhanh một bản demo', 'Sit next to the people who answer|||Ngồi cạnh người trả lời', 'Compare three models|||So sánh ba mô hình', 'Write an offer with three prices in it|||Viết báo giá có ba mức'], 1,
      'At Co Trang {{phut_cho_mo}} of {{cho}} minutes were waiting. No demo would have shown that. (Chapter 1)|||Ở Cò Trắng, {{phut_cho_mo}} trong {{cho}} phút là nằm chờ. Không bản demo nào cho thấy điều đó. (Chương 1)'),
    Q('fde12q2', 'Which piece of work is cut well?|||Miếng cắt nào là tốt?', [
      '"The front end"|||"Phần front end"', '"Understand the customers"|||"Hiểu khách hàng"', '"Choose a model and a database"|||"Chọn mô hình và cơ sở dữ liệu"', '"Find the order code in a message"|||"Tìm mã đơn trong lời nhắn"'], 3,
      'It can be checked alone, helps even if the project stops tomorrow, and takes a few days. (Chapter 2)|||Kiểm riêng được, mai dự án dừng vẫn có ích, và làm vài ngày là xong. (Chương 2)'),
    Q('fde12q3', 'The accountant’s total and yours differ by one percent. What next?|||Tổng của kế toán và của bạn lệch một phần trăm. Rồi sao?', [
      'Compare line by line|||So từng dòng một', 'One percent is good enough|||Một phần trăm là ổn', 'Correct your total to hers|||Sửa tổng của mình theo chị', 'Ask IT for a newer copy|||Xin IT bản sao mới hơn'], 0,
      'Large mistakes in both directions can cancel out. (Chapter 3)|||Nhiều lỗi lớn ngược chiều nhau có thể triệt tiêu nhau. (Chương 3)'),
    Q('fde12q4', 'You sent a receipt and got no answer. What do you know?|||Bạn gửi một phiếu thu và không thấy trả lời. Bạn biết gì?', [
      'It was not saved|||Phiếu chưa được ghi', 'It was saved|||Phiếu đã được ghi', 'Nothing, so read back first|||Chưa biết gì, đọc lại đã', 'The other side has crashed for good|||Phía bên kia đã sập hẳn'], 2,
      'Blind repetition made {{gui_tho}} receipts instead of {{gui_can}}. (Chapter 4)|||Cứ gửi lại một cách ngây thơ thì ra {{gui_tho}} phiếu thay vì {{gui_can}}. (Chương 4)'),
    Q('fde12q5', 'Three versions of the refund rule lie in the folder. Which one does the assistant quote?|||Trong thư mục có ba bản quy định đền bù. Trợ lý trích bản nào?', [
      'The newest file|||Tệp mới nhất', 'The most similar text|||Đoạn giống nhất', 'The one signed as valid|||Bản có người ký xác nhận', 'A summary of all three versions|||Bản tóm tắt gộp cả ba'], 2,
      'A search finds what is similar. What is in force, a person decides, once, in writing. (Chapter 5)|||Máy tìm ra thứ giống. Còn bản nào có hiệu lực thì con người quyết, một lần, bằng chữ. (Chương 5)'),
    Q('fde12q6', 'What makes the emergency stop trustworthy?|||Điều gì làm nút dừng khẩn cấp đáng tin?', [
      'Somebody pressed it last week|||Tuần trước có người bấm', 'It is large and red|||Nó to và màu đỏ', 'It is described in the runbook|||Nó có trong sổ tay vận hành', 'Only you know where it is|||Chỉ bạn biết nó ở đâu'], 0,
      'A stop that nobody has ever pressed is a hope. (Chapters 6 and 10)|||Nút dừng chưa ai bấm bao giờ thì mới là hy vọng. (Chương 6 và 10)'),
    Q('fde12q7', 'A new version gets {{n_tong}} of {{n_tong}}. What do you do before it goes live?|||Bản mới được {{n_tong}} trên {{n_tong}}. Trước khi cho lên, bạn làm gì?', [
      'Nothing, that is perfect|||Không gì cả, tuyệt đối rồi', 'Run the same test again|||Chạy lại đúng phép thử đó', 'Tell the customer the number|||Báo khách con số này', 'Read ten of the drafts|||Đọc mười câu trong đó'], 3,
      'The rules did not know the mistake "will be delivered soon". A reader sees it at once. (Chapter 7)|||Luật chưa biết lỗi "sẽ sớm được giao". Người đọc thì thấy ngay. (Chương 7)'),
    Q('fde12q8', '9:43, the page is empty and customers are waiting. First?|||9:43, trang trống trơn, khách đang chờ. Việc đầu tiên?', [
      'Look for the bug|||Đi tìm lỗi', 'Go back to the old way|||Quay về cách làm cũ', 'Restart the server twice|||Khởi động lại máy hai lần', 'Write the report|||Viết báo cáo'], 1,
      'Close the main valve first, then look for the pipe. (Chapter 8)|||Khoá van tổng trước, rồi mới tìm chỗ bể. (Chương 8)'),
    Q('fde12q9', 'What belongs at the end of a demo?|||Cuối buổi demo phải có gì?', [
      'A question for a decision|||Một câu hỏi cần quyết định', 'A slide with "Thank you"|||Một trang ghi "Cảm ơn"', 'A list of all the functions|||Danh sách mọi chức năng', 'The technical architecture|||Kiến trúc kỹ thuật'], 0,
      'Without a decision everybody goes back to work and nothing has changed. (Chapter 9)|||Không có quyết định thì ai về việc nấy, và chẳng có gì đổi. (Chương 9)'),
    Q('fde12q10', 'Five weeks after you left, "sent unchanged" stands at {{q5_nguyen}} of 100. Is all well?|||Bạn đi năm tuần, "gửi nguyên" là {{q5_nguyen}} trên 100. Ổn chưa?', [
      'Yes, the goal was 70|||Ổn, mục tiêu là 70', 'No, it has to be 100|||Chưa, phải được 100', 'Look how long each draft was open|||Xem mỗi câu được mở bao lâu', 'Yes, as long as nobody complains to us|||Ổn, miễn là không ai phàn nàn'], 2,
      'Only {{q5_nhin}} of them had been looked at for 8 seconds or longer. (Chapter 10)|||Chỉ {{q5_nhin}} câu trong đó được nhìn từ 8 giây trở lên. (Chương 10)'),
    Q('fde12q11', 'How do you protect the assistant against sentences that try to trick it?|||Làm sao bảo vệ trợ lý trước những câu tìm cách lừa nó?', [
      'Ask it in the prompt not to be fooled|||Dặn nó trong lời hỏi là đừng để bị lừa', 'Use the most expensive model|||Dùng mô hình đắt nhất', 'Block messages longer than 200 words|||Chặn tin dài hơn 200 chữ', 'Assume it is fooled, limit what gets out|||Coi như đã bị lừa, giới hạn thứ lọt ra'], 3,
      'Hands first: what can it reach? Then only words you know. (Chapter 11)|||Nhìn tay trước: nó với tới được gì? Rồi chỉ cho phép từ đã quen. (Chương 11)'),
    Q('fde12q12', 'A customer wants 20 million of work for 12. What do you change?|||Khách muốn việc 20 triệu với giá 12. Bạn đổi gì?', [
      'The price|||Giá tiền', 'The amount of work|||Lượng công việc', 'The quality, quietly|||Chất lượng, và im lặng', 'Nothing, you leave at once|||Không gì cả, bỏ về luôn'], 1,
      'Less money, less work, said openly. (Chapter 11)|||Bớt tiền thì bớt việc, và nói ra. (Chương 11)'),
    Q('fde12q13', 'The interviewer says: "Our staff ask HR all day. We want a chatbot." Your first sentence?|||Người phỏng vấn: "Nhân viên hỏi phòng nhân sự suốt ngày. Anh muốn chatbot." Câu đầu của bạn?', [
      '"I would use RAG with a vector database"|||"Em sẽ dùng RAG với CSDL vector"', '"May I ask what they ask most often?"|||"Cho em hỏi họ hay hỏi gì nhất ạ?"', '"Which budget do you have for this?"|||"Bên anh có ngân sách bao nhiêu?"', '"Chatbots never work"|||"Chatbot chẳng bao giờ dùng được"'], 1,
      'More than half ask for a number that is not even up to date. A bot would only be wrong faster. (12.2)|||Hơn một nửa hỏi một con số vốn đã cũ. Có bot thì chỉ sai nhanh hơn. (12.2)'),
    Q('fde12q14', 'In the total the night shift loses three times as much steel. What do you do before you tell the owner?|||Tính tổng thì ca đêm hụt thép gấp ba. Trước khi báo ông chủ, bạn làm gì?', [
      'Divide by one more column|||Chia thêm một cột nữa', 'Build the alarm for the night|||Dựng báo động cho ca đêm', 'Ask for the names of the people|||Xin tên những người trực', 'Round the numbers for him|||Làm tròn số cho anh dễ đọc'], 0,
      'On the same scale both shifts were equal. The night shift only used the broken one more often. (12.3)|||Trên cùng một cái cân thì hai ca như nhau. Ca đêm chỉ dùng cái cân hỏng nhiều hơn. (12.3)'),
    Q('fde12q15', 'What is the first line of a README for the owner of a workshop?|||Dòng đầu tiên trong README gửi cho chủ xưởng?', [
      'How to install Python|||Cách cài Python', 'Which libraries you have used|||Bạn dùng thư viện nào', 'What he can do on Monday|||Thứ Hai anh ấy làm gì', 'A thank-you for the interesting task|||Lời cảm ơn vì đề hay'], 2,
      'He reads one line. It should be the one that changes something. (12.3)|||Anh ấy đọc đúng một dòng. Hãy để đó là dòng làm được việc. (12.3)'),
    Q('fde12q16', 'In the role-play the customer shouts. Which sentence comes first?|||Trong vòng đóng vai, khách quát. Câu nào nói trước?', [
      '"The model hallucinated"|||"Mô hình bị ảo giác ạ"', '"That will certainly never happen again"|||"Sẽ không bao giờ có lần sau"', '"Please calm down first"|||"Anh bình tĩnh đã ạ"', '"It is off, you are right to be angry"|||"Em tắt rồi, anh giận là đúng"'], 3,
      'What is safe now, and the feeling taken seriously. Explanations come later. (12.4)|||Giờ cái gì đã an toàn, và cảm giác của khách được coi trọng. Giải thích thì để sau. (12.4)'),
    Q('fde12q17', '"Have you worked with Kubernetes?" You have not.|||"Em làm Kubernetes chưa?" Bạn chưa làm.', [
      '"No. The closest thing I did was this"|||"Chưa. Gần nhất em làm cái này"', '"Yes, a little"|||"Dạ có, một chút"', '"Nobody needs that any more"|||"Giờ không ai cần cái đó nữa"', '"I can learn everything in two days"|||"Cái gì em học hai ngày cũng xong"'], 0,
      'Not knowing costs a point. A bluff costs all the points before it. (12.4)|||Không biết thì mất một điểm. Nói bừa thì mất hết điểm trước đó. (12.4)'),
    Q('fde12q18', 'How do you speak about Co Trang in an interview?|||Đi phỏng vấn, bạn nói về Cò Trắng thế nào?', [
      '"My customer, a delivery company"|||"Khách của em, một hãng chuyển phát"', '"I must not say who it is"|||"Em không được nói là ai"', 'Not at all, it is only a course|||Không nhắc tới, chỉ là khoá học', '"Simulated customer, real program"|||"Khách mô phỏng, chương trình thật"'], 3,
      'Say it before they ask. After that everything else is believed. (12.1)|||Nói trước khi họ hỏi. Từ đó mọi điều khác mới được tin. (12.1)'),
    Q('fde12q19', 'Your first real customer wants to send you the order list right now, by chat. You?|||Khách thật đầu tiên muốn gửi ngay danh sách đơn qua chat. Bạn làm gì?', [
      'Take it and delete it later|||Nhận rồi xoá sau', 'Ask to sign the page first|||Xin ký tờ giấy trước đã', 'Ask for only half of the list|||Chỉ xin một nửa danh sách', 'Let an AI remove the names from it first|||Nhờ một AI bỏ tên ra trước'], 1,
      'First the agreement: which data, what for, how long. And not through a chat. (12.6)|||Thoả thuận trước: dữ liệu nào, làm gì, giữ bao lâu. Và không gửi qua chat. (12.6)'),
    Q('fde12q20', 'Your real project failed: the customer went back to paper. What do you show in the interview?|||Dự án thật của bạn hỏng: khách quay lại dùng giấy. Đi phỏng vấn bạn đưa ra gì?', [
      'Another project instead|||Một dự án khác', 'The program, without this detail|||Chương trình, giấu chi tiết đó', 'The page of results with this line in it|||Trang kết quả, có ghi dòng đó', 'The customer’s data as a proof of it|||Dữ liệu của khách để làm chứng'], 2,
      'Who counted honestly and knows why it failed has done the job. (12.6)|||Ai đếm cho thật và biết vì sao hỏng thì người đó đã làm đúng nghề. (12.6)'),
  ],
});
