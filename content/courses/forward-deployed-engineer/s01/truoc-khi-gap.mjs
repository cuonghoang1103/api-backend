/** 1.1 — Từ email đầu tiên tới buổi gặp: tách vấn đề khỏi giải pháp, ghi giả thuyết, chọn người cần gặp. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';

export default bai({
  slug: 'fde-1-1-truoc-khi-gap', chuong: 1, so: '1.1',
  en: 'Before the first meeting', vi: 'Trước buổi gặp đầu tiên',
  moTa: 'Read the request, separate the problem from the solution, write your guesses down, and choose whom to meet.|||Đọc yêu cầu, tách vấn đề khỏi giải pháp, viết ra điều mình đoán, và chọn người cần gặp.',
  L: (t, en) => `
<p class="lead">${t(
    'Customers rarely tell you their problem. They tell you the solution they have in mind. This lesson turns one email into a page of questions, so that the first meeting is spent learning, not guessing.',
    'Khách hiếm khi nói vấn đề của họ. Họ nói giải pháp mà họ đang nghĩ tới. Bài này biến một email thành một trang câu hỏi, để buổi gặp đầu tiên dùng cho việc tìm hiểu chứ không phải đoán mò.')}</p>

<h3>${t('At the pharmacy', 'Ở tiệm thuốc')}</h3>
<p>${t(
    'Someone walks into a pharmacy and says: "Give me antibiotics." A bad pharmacist sells them. A good one asks: "What happened, and since when?" It turns out to be an allergy. "I want an AI chatbot" is the same sentence.',
    'Một người vào tiệm thuốc và nói: "Bán cho tôi kháng sinh." Dược sĩ dở thì bán luôn. Dược sĩ giỏi hỏi: "Anh bị sao, từ hôm nào?" Hoá ra là dị ứng. "Anh muốn làm chatbot AI" chính là câu nói đó.')}</p>

<h3>${t('Read the email twice', 'Đọc email hai lần')}</h3>
<p>${t('Open <code>email-mo-dau.md</code>. This is what Dung wrote:', 'Mở <code>email-mo-dau.md</code>. Anh Dũng viết:')}</p>
<blockquote><p>${t(
    'We deliver parcels inside the city and our four support agents cannot keep up. We get a good 150 tickets a day, and nine out of ten ask "where is my order". I want an AI chatbot that answers automatically instead of them, running before Tet. Please send me a price and a schedule.',
    'Bên anh giao hàng nội thành, bốn bạn chăm sóc khách không kịp trả lời. Mỗi ngày cả trăm rưỡi phiếu, chín phần mười là hỏi "đơn của tôi ở đâu". Anh muốn làm chatbot AI trả lời tự động thay các bạn ấy, chạy được trước Tết. Em báo giá và thời gian giúp anh nhé.')}</p></blockquote>
<p>${t('The second time, sort every sentence into one of four boxes.', 'Lần thứ hai, xếp từng câu vào một trong bốn ô.')}</p>
${bang([t('Box', 'Ô'), t('What Dung wrote', 'Anh Dũng viết gì'), t('What you do', 'Bạn làm gì')], [
    [t('<strong>Pain</strong>: what hurts', '<strong>Chỗ đau</strong>'), t('Agents cannot keep up', 'Nhân viên không kịp trả lời'), t('Ask for the last time it hurt', 'Hỏi lần đau gần nhất')],
    [t('<strong>Claim</strong>: a number or a "fact"', '<strong>Điều khẳng định</strong>: con số, "sự thật"'), t('150 a day · nine out of ten', '150 phiếu một ngày · chín phần mười'), t('Check it in the data', 'Kiểm trong dữ liệu')],
    [t('<strong>Solution</strong>: how they imagine the end', '<strong>Giải pháp</strong> họ hình dung'), t('An AI chatbot instead of the agents', 'Chatbot AI thay nhân viên'), t('Write it down, do not agree or argue yet', 'Ghi lại, chưa đồng ý cũng chưa cãi')],
    [t('<strong>Limit</strong>: time, money, rules', '<strong>Ràng buộc</strong>: thời gian, tiền, luật'), t('Before Tet', 'Trước Tết'), t('Ask what happens if it is late', 'Hỏi nếu trễ thì sao')],
  ])}
<p>${t(
    'The pain is real: somebody does not get an answer. The rest is a guess made by a busy man. And he asks for a price. If you send one now, you are pricing his guess.',
    'Chỗ đau thì có thật: có người hỏi mà không được trả lời. Phần còn lại là phỏng đoán của một người bận. Rồi anh ấy hỏi giá. Báo giá lúc này là báo giá cho điều anh ấy đoán.')}</p>

<h3>${t('Write your own guesses before you go', 'Viết ra điều mình đoán trước khi đi')}</h3>
<p>${t(
    'You have guesses too. On paper they can be proved wrong. In your head they quietly choose which answers you hear. Each guess gets a way to check it.',
    'Bạn cũng có điều mình đoán. Viết ra giấy thì có thể chứng minh là sai. Để trong đầu thì nó lặng lẽ chọn giúp bạn chỉ nghe những câu hợp ý. Mỗi điều đoán phải kèm một cách kiểm.')}</p>
${bang([t('Guess', 'Đoán'), t('Would be wrong if', 'Sai nếu'), t('How to check', 'Kiểm bằng cách')], [
    [t('Most tickets ask about late orders', 'Phần lớn phiếu hỏi về đơn trễ'), t('they are fewer than half', 'chưa tới một nửa'), t('Label 50 tickets by hand', 'Tự gán nhãn 50 phiếu')],
    [t('The answer is already in the system', 'Câu trả lời đã có sẵn trong hệ thống'), t('agents have to call drivers', 'nhân viên phải gọi tài xế'), t('Sit with an agent; count the calls', 'Ngồi cạnh nhân viên; đếm số cuộc gọi')],
    [t('Agents spend most of the time typing', 'Nhân viên mất thời gian nhất ở việc gõ chữ'), t('searching takes longer', 'việc tìm kiếm lâu hơn'), t('A stopwatch', 'Bấm giờ')],
    [t('The agents want this project', 'Nhân viên muốn có dự án này'), t('they fear for their jobs', 'họ sợ mất việc'), t('Ask them, without their boss in the room', 'Hỏi họ khi không có sếp ở đó')],
  ])}

<h3>${t('Whom to meet', 'Cần gặp ai')}</h3>
<p>${t('One conversation gives you one view. Meet at least one person of each kind.', 'Một cuộc nói chuyện chỉ cho một góc nhìn. Hãy gặp ít nhất một người của mỗi loại.')}</p>
${ve(t(`flowchart TD
  D[Dung<br>decides and pays] --> H[Hanh<br>leads the team]
  H --> L[Linh<br>does the work]
  K[Khoa<br>owns the data] --> L
  T[Tam<br>handles the money] --> L
  V[Vy<br>the customer's customer] --> L`, `flowchart TD
  D[Dũng<br>quyết và trả tiền] --> H[Hạnh<br>trưởng nhóm]
  H --> L[Linh<br>người làm việc đó]
  K[Khoa<br>giữ dữ liệu] --> L
  T[Tâm<br>giữ sổ tiền] --> L
  V[Vy<br>khách của khách] --> L`).replace(/<br>/g, ', '))}
${bang([t('Kind of person', 'Loại người'), t('What only they know', 'Điều chỉ họ biết'), t('If you skip them', 'Bỏ qua thì')], [
    [t('Decides and pays', 'Quyết và trả tiền'), t('What counts as success, how much it may cost', 'Thế nào là thành công, được tiêu bao nhiêu'), t('A good product nobody approves', 'Làm tốt mà không ai duyệt')],
    [t('Does the work every day', 'Làm việc đó mỗi ngày'), t('What really happens, step by step', 'Thực tế diễn ra thế nào, từng bước'), t('You automate a process that does not exist', 'Bạn tự động hoá một quy trình không có thật')],
    [t('Owns the data', 'Giữ dữ liệu'), t('What is missing and why', 'Thiếu gì và vì sao thiếu'), t('A surprise in week six', 'Bất ngờ ở tuần thứ sáu')],
    [t('Can block it', 'Có quyền chặn'), t('Rules, fears, old wounds', 'Luật lệ, nỗi lo, chuyện cũ'), t('It stops one day before launch', 'Bị dừng một ngày trước khi chạy')],
    [t('The customer’s customer', 'Khách của khách'), t('Whether any of this helps them', 'Những thứ này có giúp gì họ không'), t('You make agents faster and customers angrier', 'Nhân viên nhanh hơn còn khách thì bực hơn')],
  ])}

<h3>${t('The reply', 'Email trả lời')}</h3>
<p>${t('Short, friendly, no price yet, with a clear reason and a date.', 'Ngắn, thân thiện, chưa có giá, có lý do rõ ràng và có ngày.')}</p>
${chu(t(`Hi Dung,

Thank you. Tuesday 9:00 works for me.

I will send a price on Monday 30 November. First I would like to see how a
ticket is handled today, so that the price is for the right thing.

On Tuesday, could I have:
- 25 minutes with you
- 30 minutes with Hanh, and one hour next to an agent while she works
- 30 minutes with whoever looks after the order system

If possible, a copy of November's orders and tickets. Read-only is enough.`, `Chào anh Dũng,

Cảm ơn anh. Thứ Ba 9 giờ em qua được ạ.

Em gửi báo giá vào thứ Hai 30/11. Trước đó em muốn xem hiện nay một phiếu
được xử lý thế nào, để báo giá cho đúng việc cần làm.

Thứ Ba, anh sắp xếp giúp em:
- 25 phút với anh
- 30 phút với chị Hạnh, và một tiếng ngồi cạnh một bạn đang trả lời khách
- 30 phút với người phụ trách hệ thống đơn hàng

Nếu được, cho em xin bản sao đơn và phiếu của tháng 11. Chỉ cần quyền đọc.`))}
${bay(t('Trap — the price in the first reply.', 'Bẫy — báo giá ngay ở email đầu.'), t(
    'It feels helpful, and the number stays in everybody’s head for the rest of the project. If you are pushed, give the price of the <em>study</em>: two days, fixed cost, and at the end a one-page finding that the customer keeps, whatever they decide.',
    'Nghe thì nhiệt tình, nhưng con số đó sẽ nằm trong đầu mọi người tới hết dự án. Nếu bị hỏi dồn, hãy báo giá cho phần <em>khảo sát</em>: hai ngày, giá cố định, cuối cùng có một trang kết quả mà khách được giữ, dù họ quyết thế nào.'))}
${cl('warn', `<p>${t(
    '<strong>Security from the first email.</strong> Ask how files should be sent. A customer database attached to an ordinary email stays in two mailboxes for years. A link that expires, or a USB stick handed over in person, is better.',
    '<strong>Giữ an toàn từ email đầu.</strong> Hãy hỏi tệp nên gửi bằng cách nào. CSDL khách hàng đính kèm email thường sẽ nằm lại trong hai hộp thư nhiều năm. Dùng link có hạn, hoặc USB trao tay, thì tốt hơn.')}</p>`)}
${cauAnh([
    ['Before I send a price, I would like to see how the work is done today.', 'Trước khi báo giá, em muốn xem hiện nay việc này được làm thế nào.', 'The customer asks for a price at once', 'Khách hỏi giá ngay'],
    ['Who else would be affected if this changes?', 'Nếu thay đổi chuyện này thì còn ai bị ảnh hưởng?', 'Finding people nobody mentioned', 'Tìm ra người chưa ai nhắc tới'],
    ['Read-only access is enough for me.', 'Em chỉ cần quyền đọc thôi ạ.', 'Asking for data', 'Khi xin dữ liệu'],
  ], en)}
${tap(en, t('a clinic writes to you', 'một phòng khám nhắn cho bạn'), 25, `<blockquote><p>${t(
    '"Patients forget their appointments, about 30% do not come. We need an app with notifications. How much, and can it be done in a month?"',
    '"Bệnh nhân hay quên lịch, chừng 30% không tới. Phòng khám cần một cái app có thông báo. Giá bao nhiêu, một tháng xong được không em?"')}</p></blockquote>
<ol><li>${t('Sort the message into the four boxes.', 'Xếp tin nhắn vào bốn ô.')}</li><li>${t('Write three guesses, each with "wrong if" and a check.', 'Viết ba điều đoán, mỗi điều có "sai nếu" và cách kiểm.')}</li><li>${t('Name the people you want to meet.', 'Kể tên những người cần gặp.')}</li></ol>`,
    t('no sentence of yours proposes a solution.', 'không câu nào của bạn đề xuất giải pháp.'),
    `<p><strong>${t('Boxes', 'Bốn ô')}.</strong> ${t('Pain: empty chairs. Claim: 30%. Solution: an app. Limit: one month.', 'Chỗ đau: ghế trống. Khẳng định: 30%. Giải pháp: app. Ràng buộc: một tháng.')}</p>
<p><strong>${t('Guesses', 'Điều đoán')}.</strong> ${t(
      '(1) They forget. Wrong if most who missed say they could not reach the clinic to cancel; check by calling 15 of them. (2) 30% is about right. Wrong if the book shows less; count last month. (3) Patients would install an app. Wrong if they are mostly over 60; look at the waiting room.',
      '(1) Họ quên. Sai nếu phần lớn người vắng nói là gọi huỷ lịch không được; kiểm bằng cách gọi 15 người. (2) 30% là đúng. Sai nếu sổ hẹn cho thấy ít hơn; đếm tháng trước. (3) Bệnh nhân chịu cài app. Sai nếu phần lớn trên 60 tuổi; nhìn phòng chờ là biết.')}</p>
<p><strong>${t('People', 'Người cần gặp')}.</strong> ${t('The owner, the receptionist, one doctor, two patients who missed a visit.', 'Chủ phòng khám, lễ tân, một bác sĩ, hai bệnh nhân đã lỡ hẹn.')}</p>`)}
${thuatNgu([
    [t('Discovery', 'Discovery (khảo sát)'), t('Finding out what is really going on before proposing anything', 'Tìm hiểu chuyện gì đang thật sự diễn ra trước khi đề xuất')],
    [t('Hypothesis', 'Hypothesis (giả thuyết)'), t('A guess written so that it can be proved wrong', 'Điều mình đoán, viết sao cho có thể chứng minh là sai')],
  ], en)}
${tomTat([
    t('Pain, claim, solution, limit: sort the request before you answer it.', 'Chỗ đau, điều khẳng định, giải pháp, ràng buộc: xếp yêu cầu vào ô trước khi trả lời.'),
    t('Write your guesses together with what would prove them wrong.', 'Viết điều mình đoán kèm thứ sẽ chứng minh nó sai.'),
    t('Meet whoever decides, whoever does the work, whoever owns the data, and their customer.', 'Gặp người quyết, người làm, người giữ dữ liệu, và khách của họ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-2-phong-van', t('1.2 questions that bring facts', '1.2 câu hỏi lấy được sự thật'))}.</p>`,
});
