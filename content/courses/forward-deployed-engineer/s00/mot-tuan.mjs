/** 0.2 — Một tuần làm việc của FDE. Lịch là MINH HOẠ (ghi rõ trong bài), dựng quanh khách Cò Trắng. */
import { bai, bang, bay, cauAnh, chu, cl, tap, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-0-2-mot-tuan', chuong: 0, so: '0.2',
  en: 'A week in the job', vi: 'Một tuần làm việc',
  moTa: 'An example week at the customer, the weekly update that keeps trust, and the small habits that save projects.|||Một tuần mẫu ở chỗ khách, bản cập nhật cuối tuần giữ được lòng tin, và những thói quen nhỏ cứu dự án.',
  L: (t, en) => `
<p class="lead">${t(
    'New FDEs are often surprised by how little of the week is typing code. Here is one example week, the third one at Co Trang Delivery. It is an illustration, not a measurement; your weeks will differ.',
    'Người mới làm FDE hay ngạc nhiên vì phần gõ code trong tuần ít hơn mình tưởng. Đây là một tuần mẫu, tuần thứ ba ở Cò Trắng. Nó là minh hoạ, không phải số đo; tuần của bạn sẽ khác.')}</p>
${bang([t('Day', 'Ngày'), t('Morning', 'Sáng'), t('Afternoon', 'Chiều')], [
    [t('Mon', 'Hai'), t('Sit with the support team during the busiest hours', 'Ngồi cùng nhóm chăm sóc khách vào giờ đông nhất'), t('Write down 12 cases the assistant got wrong. Fix two', 'Ghi 12 ca trợ lý trả lời sai. Sửa hai ca')],
    [t('Tue', 'Ba'), t('Code: read order status from the new depot list', 'Code: đọc trạng thái đơn theo danh sách kho mới'), t('Call with Khoa (IT) about the read-only account. Wait', 'Gọi anh Khoa (IT) về tài khoản chỉ đọc. Chờ')],
    [t('Wed', 'Tư'), t('Demo to Linh and Mai, 20 minutes. They stop using one button', 'Demo cho Linh và Mai, 20 phút. Hai bạn không đụng tới một nút'), t('Remove that button. Write tests', 'Bỏ nút đó. Viết test')],
    [t('Thu', 'Năm'), t('Visit the East depot, watch two drivers scan', 'Xuống kho Đông, xem hai tài xế quét mã'), t('Tell your product team what you saw', 'Kể lại cho nhóm sản phẩm của mình')],
    [t('Fri', 'Sáu'), t('Measure: how many drafts were sent unchanged this week?', 'Đo: tuần này bao nhiêu câu nháp được gửi mà không sửa?'), t('Write the weekly update. No deployment after noon', 'Viết cập nhật tuần. Không triển khai gì sau buổi trưa')],
  ])}
<p>${t(
    'Count the coding blocks: about three out of ten. The other seven decide whether those three were spent on the right thing.',
    'Đếm số khung giờ viết code: chừng ba trên mười. Bảy khung còn lại quyết định ba khung đó có làm đúng việc không.')}</p>

<h3>${t('Three things nobody tells you', 'Ba điều ít ai kể')}</h3>
<ol>
<li>${t('<strong>You wait a lot.</strong> For an account, an answer, a decision. Always have a second task that does not depend on anyone.', '<strong>Bạn phải chờ rất nhiều.</strong> Chờ tài khoản, chờ câu trả lời, chờ quyết định. Lúc nào cũng nên có sẵn việc thứ hai không phụ thuộc ai.')}</li>
<li>${t('<strong>The best information comes in the corridor.</strong> At the coffee machine someone says "we never use that column". Write it down within the hour.', '<strong>Thông tin hay nhất đến ở hành lang.</strong> Đứng pha cà phê có người buột miệng "cột đó tụi em có dùng đâu". Ghi lại ngay trong giờ đó.')}</li>
<li>${t('<strong>You belong to two companies.</strong> The customer pays, your own team builds the product. When they disagree, say so to both, early.', '<strong>Bạn thuộc về hai công ty.</strong> Khách trả tiền, còn nhóm của bạn làm sản phẩm. Khi hai bên khác ý, hãy nói ra với cả hai, và nói sớm.')}</li>
</ol>

<h3>${t('The weekly update', 'Bản cập nhật cuối tuần')}</h3>
<p>${t(
    'One short message every Friday does more for trust than a perfect demo in month three. Five lines: done, number, problem, need, next.',
    'Một tin ngắn mỗi chiều thứ Sáu giữ lòng tin tốt hơn một bản demo hoàn hảo ở tháng thứ ba. Năm dòng: đã xong, con số, vướng gì, cần gì, tuần sau.')}</p>
${chu(`Subject: Co Trang assistant, week 3

Done:    Drafts now include the last scan time for the North and South depots.
Number:  61 of 100 checked drafts were sent without changes (last week: 48).
Problem: East depot orders have few scans, so the assistant says "I don't know" there.
Need:    Khoa, could you create the read-only account by Tuesday?
Next:    Drafts for address changes. Demo on Wednesday, 10:00.`)}
<p>${t('The number went up, and the problem is stated just as plainly. A customer who hears about problems from you stops looking for them elsewhere.', 'Con số tăng, và chỗ vướng cũng được nói thẳng như vậy. Khách nghe được vấn đề từ chính bạn thì không còn phải đi dò ở chỗ khác.')} ${en ? '' : 'Bản tiếng Việt của tin này: đã xong (câu nháp có giờ quét cuối của kho Bắc và kho Nam), con số (61 trên 100 câu nháp gửi đi không phải sửa, tuần trước 48), vướng (kho Đông ít lượt quét nên trợ lý trả lời "tôi không biết"), cần (nhờ anh Khoa tạo tài khoản chỉ đọc trước thứ Ba), tuần sau (câu nháp cho việc đổi địa chỉ, demo 10 giờ thứ Tư).'}</p>
${cl('info', `<p>${t('The numbers in this message are invented to show the format. You will produce real ones in Chapter 7.', 'Các con số trong tin này là đặt ra để minh hoạ khuôn mẫu. Ở Chương 7 bạn sẽ tự đo ra con số thật.')}</p>`)}
${bay(t('Trap — the silent week.', 'Bẫy — tuần im lặng.'), t(
    'Something goes wrong, so you decide to write "when it is fixed". By then the customer has told their boss that nothing is happening. Send the message on Friday anyway: "It is not working yet. This is what we know."',
    'Có chuyện trục trặc, bạn định "sửa xong rồi báo". Tới lúc đó khách đã nói với sếp của họ là chẳng thấy gì. Cứ gửi tin vào thứ Sáu: "Chưa chạy được. Tới giờ bên em biết những điều này."'))}
<h3>${t('What a dishonest person could do here', 'Kẻ xấu lợi dụng chỗ này thế nào')}</h3>
<p>${t(
    'You are new, friendly, and people hand you passwords. An attacker copies exactly that: "Hi, I am from the AI project, can you send me the database login?" Protect the customer from people who pretend to be you: ask for accounts only in the agreed channel, never accept a shared password by chat, and tell everybody on day one what you will never ask for.',
    'Bạn là người mới, thân thiện, và mọi người đưa mật khẩu cho bạn. Kẻ tấn công bắt chước đúng điều đó: "Chào chị, em bên dự án AI, chị gửi em mật khẩu CSDL với." Hãy bảo vệ khách khỏi kẻ giả làm bạn: chỉ xin tài khoản qua kênh đã thống nhất, không nhận mật khẩu dùng chung qua tin nhắn, và ngay ngày đầu nói với mọi người bạn sẽ không bao giờ hỏi điều gì.')}</p>
${cauAnh([
    ['Can I sit next to you for an hour and just watch?', 'Mình ngồi cạnh bạn một tiếng, chỉ xem thôi được không?', 'First day with a new team', 'Ngày đầu với nhóm mới'],
    ['It is not working yet. Here is what we know so far.', 'Hiện chưa chạy được. Tới giờ bên mình biết những điều này.', 'Bad news in the weekly update', 'Báo tin xấu trong cập nhật tuần'],
    ['I am blocked on the database account. Who can help today?', 'Mình đang kẹt ở tài khoản CSDL. Hôm nay ai giúp được?', 'You are waiting for access', 'Khi đang chờ cấp quyền'],
  ], en)}
${tap(en, t('write Friday’s message', 'viết tin thứ Sáu'), 15, `<p>${t('Think of your current school or side project. Write its five-line update for this week: done, number, problem, need, next. The number must be something you can count.', 'Nghĩ tới đồ án hay dự án riêng bạn đang làm. Viết bản cập nhật năm dòng cho tuần này: đã xong, con số, vướng gì, cần gì, tuần sau. Con số phải là thứ đếm được.')}</p>`,
    t('someone outside the project understands it in 30 seconds and knows what you need from them.', 'người ngoài dự án đọc 30 giây là hiểu, và biết bạn cần gì ở họ.'),
    chu(t(`Done:    Login works with the school account.
Number:  6 of 9 planned screens open without errors.
Problem: The list of rooms is typed by hand and already wrong twice.
Need:    Minh, can you ask the office for the official room list?
Next:    Booking screen. Show it to two real users on Thursday.`, `Đã xong:   Đăng nhập được bằng tài khoản trường.
Con số:    6 trên 9 màn hình dự kiến mở ra không lỗi.
Vướng:     Danh sách phòng nhập tay, đã sai hai lần.
Cần:       Minh hỏi văn phòng xin danh sách phòng chính thức giúp nhé?
Tuần sau:  Màn hình đặt phòng. Thứ Năm cho hai người dùng thật xem.`)))}
${tomTat([
    t('Most of the week goes into watching, talking, measuring and writing.', 'Phần lớn tuần làm dành cho quan sát, nói chuyện, đo và viết.'),
    t('Send five honest lines every Friday, also when things go badly.', 'Mỗi thứ Sáu gửi năm dòng trung thực, kể cả khi mọi thứ đang tệ.'),
    t('Have a second task ready for the hours you wait.', 'Luôn có sẵn việc thứ hai cho những giờ phải chờ.'),
  ], en)}`,
});
