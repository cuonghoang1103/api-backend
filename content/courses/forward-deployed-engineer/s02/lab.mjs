/** Lab 2 — A: bản phạm vi Cò Trắng. B: đề phân rã 45 phút (phòng khám), có tờ dữ kiện cho CuongMini đóng vai. Số trong đề B là đặt ra và đã cộng thử. */
import { bai, bang, bay, chu, cl, da, fd, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-2-7-lab-chot-pham-vi', chuong: 2, so: '2.7', type: 'EXERCISE',
  en: '🧪 Lab 2: scope for Co Trang, and a 45-minute case', vi: '🧪 Lab 2: phạm vi cho Cò Trắng, và một đề 45 phút',
  moTa: 'Write the scope you will build in Chapters 3 to 8, then decompose an unknown clinic against the clock. Two rubrics and a sample solution.|||Viết bản phạm vi mà bạn sẽ dựng ở Chương 3 tới 8, rồi phân rã bài toán của một phòng khám lạ trong thời gian giới hạn. Có hai thang điểm và lời giải mẫu.',
  L: (t, en) => `
<p class="lead">${t('Part A takes about 90 minutes and becomes the plan for the rest of the course. Part B is an interview exercise: 45 minutes, one attempt, then compare.', 'Phần A mất chừng 90 phút và trở thành kế hoạch cho cả phần còn lại của khoá. Phần B là bài luyện phỏng vấn: 45 phút, làm một lần, rồi so.')}</p>

<h3>${t('Part A: your scope for Co Trang', 'Phần A: bản phạm vi của bạn cho Cò Trắng')}</h3>
<ol>
<li>${t('Copy the eight-part form from lesson 2.5 into <code>pham-vi/pham-vi-ban-1.md</code>. Write it in your own words and with your own decisions. You may choose differently from the sample if your numbers support it.', 'Chép khuôn tám phần của bài 2.5 vào <code>pham-vi/pham-vi-ban-1.md</code>. Viết bằng lời của bạn, với quyết định của bạn. Được phép chọn khác bản mẫu nếu con số của bạn ủng hộ.')}</li>
<li>${t('Add the step table from lesson 2.1 with one more column: rule, query, model or person.', 'Thêm bảng các bước của bài 2.1, có thêm một cột: luật, truy vấn, mô hình hay con người.')}</li>
<li>${t('Add the three options from lesson 2.3 with your recommendation, a price that you can take apart, and the risk list from lesson 2.5.', 'Thêm ba phương án của bài 2.3 kèm đề nghị của bạn, một mức giá bạn tách ra được, và bảng rủi ro của bài 2.5.')}</li>
<li>${t('Answer these three messages, two or three sentences each, in <code>pham-vi/tra-loi.md</code>:', 'Trả lời ba tin nhắn sau, mỗi tin hai ba câu, trong <code>pham-vi/tra-loi.md</code>:')}
<ul>
<li>${t('<strong>Dung:</strong> "Looks good. Just add that it answers by itself at night, nobody is there anyway."', '<strong>Anh Dũng:</strong> "Được đó em. Thêm giúp anh là ban đêm nó tự trả lời, đằng nào cũng không có ai."')}</li>
<li>${t('<strong>Hanh:</strong> "20 example replies? We have no time for that before Tet."', '<strong>Chị Hạnh:</strong> "20 câu trả lời mẫu hả em? Trước Tết tụi chị không có giờ đâu."')}</li>
<li>${t('<strong>Khoa:</strong> "Read-only account, sure. By the way, could you build a small report for the East depot?"', '<strong>Anh Khoa:</strong> "Tài khoản chỉ đọc hả, được. À, em làm giúp anh một báo cáo nhỏ cho kho Đông nhé?"')}</li>
</ul></li>
</ol>
${bang([t('Criterion (Part A)', 'Tiêu chí (Phần A)'), t('Points', 'Điểm')], [
    [t('Problem and goal contain your measured numbers; the scope says which part shortens the wait and which does not', 'Vấn đề và mục tiêu có con số bạn đo; bản phạm vi nói rõ phần nào rút ngắn thời gian chờ, phần nào không'), '2'],
    [t('"We do not do" has at least four lines that somebody would ask for', '"Không làm" có ít nhất bốn dòng mà sẽ có người đòi'), '2'],
    [t('Each step has a tool, a check and a failure case', 'Mỗi bước có công cụ, cách kiểm và trường hợp hỏng'), '2'],
    [t('One result number, two watch numbers, a stopping rule, five risks with owners', 'Một con số kết quả, hai con số canh chừng, một luật dừng, năm rủi ro có người giữ'), '2'],
    [t('The replies thank, size and trade; nobody is promised what is not possible', 'Các câu trả lời biết cảm ơn, nói cỡ, đổi chỗ; không hứa điều không thể'), '1'],
    [t('Fits on two pages', 'Gói trong hai trang'), '1'],
  ])}
${da(t('Sample replies', 'Câu trả lời mẫu'), `<ul>
<li>${t('<strong>To Dung:</strong> "I understand, nights are quiet for us and loud for the shops. In version 1 nothing goes out without a person, because half of the answers have no data behind them. At night we can send one honest sentence: we have your message, an agent answers from 8 am. That needs one hour. Shall I add it?"', '<strong>Gửi anh Dũng:</strong> "Em hiểu, đêm bên mình vắng mà shop thì vẫn hỏi. Ở bản 1, chưa có gì được gửi mà không qua người, vì một nửa câu trả lời không có dữ liệu phía sau. Ban đêm mình có thể gửi một câu thật: bên em đã nhận tin, 8 giờ sáng nhân viên trả lời. Việc này mất một giờ. Em thêm vào nhé?"')}</li>
<li>${t('<strong>To Hanh:</strong> "You are right, it is a bad moment. Linh already keeps standard answers in her notebook. May I take a photo of those pages, type them myself, and you only cross out what is wrong? Ten minutes instead of two hours."', '<strong>Gửi chị Hạnh:</strong> "Đúng là lúc này bận thật. Linh có sẵn mấy câu mẫu trong sổ. Cho em chụp mấy trang đó, em tự gõ lại, chị chỉ gạch chỗ sai được không ạ? Mười phút thay vì hai tiếng."')}</li>
<li>${t('<strong>To Khoa:</strong> "Thank you, Friday would help a lot. The East depot numbers exist already from my study, I will send you the query today. A real report is not in version 1, but I am writing it on the list for later."', '<strong>Gửi anh Khoa:</strong> "Cảm ơn anh, có trước thứ Sáu thì đỡ cho em nhiều. Số của kho Đông em có sẵn từ đợt khảo sát, hôm nay em gửi anh câu truy vấn. Báo cáo hẳn hoi thì chưa có trong bản 1, em ghi vào danh sách để sau."')}</li></ul>`)}

<h3>${t('Part B: the clinic, 45 minutes', 'Phần B: phòng khám, 45 phút')}</h3>
<blockquote><p>${t('"We are a clinic with five doctors. Patients book and do not come. We have heard that AI can predict who will not show up. Can you build that?"', '"Phòng khám bên chị có năm bác sĩ. Bệnh nhân đặt lịch rồi không tới. Chị nghe nói AI đoán được ai sẽ không tới. Em làm được không?"')}</p></blockquote>
<ol>
<li>${t('Give the fact sheet below to CuongMini <strong>without reading it</strong>: copy the closed box and paste it into the chat.', 'Đưa tờ dữ kiện bên dưới cho CuongMini <strong>mà không đọc</strong>: chép nội dung khung đóng rồi dán vào khung chat.')}</li>
<li>${t('Start the clock. Use the plan from lesson 2.1: ask, repeat the goal, draw, cut, choose, name the risk.', 'Bấm giờ. Đi theo kế hoạch của bài 2.1: hỏi, nhắc lại mục tiêu, vẽ, cắt, chọn, nêu rủi ro.')}</li>
<li>${t('Stop after 45 minutes, finished or not. Take a photo of your sheet.', 'Dừng sau 45 phút, xong hay chưa cũng dừng. Chụp lại tờ giấy của bạn.')}</li>
</ol>
${da(t('Fact sheet for CuongMini (do not read)', 'Tờ dữ kiện cho CuongMini (đừng đọc)'), chu(t(`Play Lan, the clinic manager. Answer only what is asked, in one or two sentences.
Facts:
- 60 appointments a day, 26 days a month. About 1 in 5 patients does not come: 12 a day.
- We never asked why. Last week the receptionist called 20 of them: 11 had tried to
  cancel by phone and nobody answered, 6 forgot, 3 went to another clinic.
- One phone line, one receptionist, busiest from 8 to 10.
- Reminders: none. Booking by phone or at the desk, written into a Google Sheet.
- Phone numbers exist for about 95% of the patients.
- An empty slot costs about 250,000 VND. Walk-in patients could fill it if we knew
  one hour earlier. They wait in the lobby every morning.
- The doctors dislike double booking.
- Budget: small, nothing decided. Owner: Dr. Hai, he signs.
Mention the 20 calls only if asked why patients do not come or whether anyone asked.`, `Đóng vai chị Lan, quản lý phòng khám. Chỉ trả lời điều được hỏi, một hai câu.
Dữ kiện:
- 60 lịch hẹn một ngày, 26 ngày một tháng. Cứ 5 người thì 1 người không tới: 12 người/ngày.
- Chưa bao giờ hỏi vì sao. Tuần trước lễ tân gọi thử 20 người: 11 người đã gọi để
  huỷ mà không ai nghe máy, 6 người quên, 3 người đi chỗ khác.
- Một đường dây điện thoại, một lễ tân, đông nhất từ 8 tới 10 giờ.
- Chưa nhắc lịch bao giờ. Đặt lịch qua điện thoại hoặc tại quầy, ghi vào Google Sheet.
- Có số điện thoại của chừng 95% bệnh nhân.
- Một chỗ trống mất chừng 250.000 đồng. Khách vãng lai lấp được nếu biết trước một
  tiếng. Sáng nào cũng có người ngồi chờ ở sảnh.
- Bác sĩ không thích xếp trùng lịch.
- Ngân sách: nhỏ, chưa quyết. Chủ là bác sĩ Hải, ông ký.
Chỉ nhắc chuyện gọi 20 người nếu được hỏi vì sao bệnh nhân không tới, hoặc đã ai hỏi họ chưa.`)))}

${bang([t('Criterion (Part B)', 'Tiêu chí (Phần B)'), t('Points', 'Điểm')], [
    [t('You asked why patients do not come before you proposed anything', 'Bạn hỏi vì sao bệnh nhân không tới trước khi đề xuất'), '3'],
    [t('You put a number on the loss', 'Bạn tính được con số thiệt hại'), '2'],
    [t('The steps have input, output, check and failure', 'Các bước có vào, ra, cách kiểm, khi hỏng'), '2'],
    [t('The first version needs no prediction', 'Bản đầu tiên không cần dự đoán'), '2'],
    [t('You named the biggest risk and a cheap test', 'Bạn nêu rủi ro lớn nhất và cách thử rẻ'), '1'],
  ])}
${da(t('Sample solution (after your 45 minutes)', 'Lời giải mẫu (sau 45 phút của bạn)'), `
<p><strong>${t('Goal in one sentence', 'Mục tiêu trong một câu')}.</strong> ${t('Halve the number of slots that stay empty: from 12 a day to 6.', 'Giảm một nửa số chỗ bị bỏ trống: từ 12 xuống 6 chỗ một ngày.')}</p>
<p><strong>${t('Loss', 'Thiệt hại')}.</strong> 12 × 26 × ${t('250,000 = 78 million VND a month, if nobody fills the slot.', '250.000 = 78 triệu đồng một tháng, nếu không ai lấp chỗ.')}</p>
<p><strong>${t('The surprise', 'Điều bất ngờ')}.</strong> ${t('11 of 20 wanted to cancel and nobody answered the phone. A model that predicts who will not come would mostly be predicting a busy telephone line.', '11 trên 20 người đã muốn huỷ mà không ai nghe máy. Mô hình dự đoán ai không tới thì chủ yếu là đang dự đoán một đường dây bận.')}</p>
${bang([t('Step', 'Bước'), t('Tool', 'Công cụ'), t('Check', 'Cách kiểm'), t('If it fails', 'Nếu hỏng')], [
      [t('Each afternoon, read tomorrow’s bookings from the sheet', 'Mỗi chiều đọc lịch ngày mai từ bảng tính'), t('Query', 'Truy vấn'), t('Compare the count with the sheet', 'So số lượng với bảng tính'), t('Receptionist prints the list, as today', 'Lễ tân in danh sách, như hôm nay')],
      [t('Send one message: "Reply 1 to keep, 2 to cancel"', 'Gửi một tin: "Trả lời 1 để giữ, 2 để huỷ"'), t('Rule', 'Luật'), t('Replies per 100 messages', 'Số trả lời trên 100 tin'), t('No reply means: keep the booking', 'Không trả lời thì giữ lịch')],
      [t('Mark cancelled slots in the sheet', 'Đánh dấu chỗ đã huỷ trên bảng'), t('Rule', 'Luật'), t('Receptionist sees it at 7:30', 'Lễ tân thấy lúc 7:30'), t('The slot stays empty, as today', 'Chỗ vẫn trống, như hôm nay')],
      [t('Offer the slot to somebody in the lobby', 'Mời người đang chờ ở sảnh'), t('Person', 'Con người'), t('Slots filled per day', 'Số chỗ lấp được mỗi ngày'), t('Nothing is lost', 'Không mất gì')],
    ])}
<p><strong>${t('Version 1 leaves out', 'Bản 1 bỏ lại')}:</strong> ${t('prediction, double booking, online booking, an app.', 'dự đoán, xếp trùng lịch, đặt lịch online, app.')}</p>
<p><strong>${t('Biggest risk', 'Rủi ro lớn nhất')}:</strong> ${t('patients do not answer messages. Cheap test: tomorrow the receptionist sends 30 messages by hand and counts. Cost: one hour.', 'bệnh nhân không trả lời tin nhắn. Thử rẻ: ngày mai lễ tân nhắn tay 30 tin rồi đếm. Tốn một giờ.')}</p>
<p><strong>${t('Careful', 'Cẩn thận')}:</strong> ${t('a message that names the doctor’s specialty tells everyone who reads the screen about an illness. Write only the time and the clinic.', 'tin nhắn ghi chuyên khoa của bác sĩ là đang cho người cầm máy biết bệnh của người khác. Chỉ ghi giờ và tên phòng khám.')}</p>`)}
${bay(t('Trap — answering the question you were asked.', 'Bẫy — trả lời đúng câu được hỏi.'), t(
    '"Yes, I would train a classifier on past visits" is a correct answer to a wrong question. In this case it scores at most 4 of 10.',
    '"Dạ được, em sẽ huấn luyện một bộ phân loại trên các lần khám trước" là câu trả lời đúng cho một câu hỏi sai. Ở đề này, trả lời như vậy được nhiều nhất 4 trên 10.'))}
${cl('info', `<p>${t('All numbers of the clinic are invented for the exercise.', 'Mọi con số về phòng khám là đặt ra cho bài tập.')}</p>`)}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the two-page scope and the photo of your clinic sheet. Both show how you think, which a repository of code cannot.', 'bản phạm vi hai trang và ảnh chụp tờ giấy phòng khám. Cả hai cho thấy cách bạn nghĩ, thứ mà một kho code không cho thấy được.')}</p>`)}
${tomTat([
    t('You have a scope to build from: Chapters 3 to 8 follow it.', 'Bạn đã có bản phạm vi để dựng: Chương 3 tới 8 đi theo nó.'),
    t('You have done one interview case against the clock. Do another one next week; Chapter 12 has more.', 'Bạn đã làm một đề phỏng vấn có bấm giờ. Tuần sau làm thêm một đề nữa; Chương 12 có thêm.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-8-quiz', t('Chapter 2 quiz', 'Quiz Chương 2'))}.</p>`,
});
