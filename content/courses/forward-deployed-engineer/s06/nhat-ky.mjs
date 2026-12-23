/** 6.6 — Nhật ký quyết định: ghi sự thật LÚC ĐÓ, gợi ý, người quyết; trả lời "sao nó nói vậy?"; lưu 90 ngày, ai được xem. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-6-nhat-ky-quyet-dinh', chuong: 6, so: '6.6',
  en: 'The decision log', vi: 'Nhật ký quyết định',
  moTa: 'What was known, what was suggested, who decided and what was sent. How to answer "why did it say that?" a week later, and when to delete it all.|||Lúc đó biết gì, máy gợi ý gì, ai quyết, đã gửi gì. Cách trả lời câu "sao nó nói vậy?" sau một tuần, và khi nào thì xoá hết.',
  L: (t, en) => `
<p class="lead">${t(
    'A week later a shop owner calls Dung: "Your people told me it was delivered. It was not!" Dung calls you: "Why did the AI say that?" You have about ten minutes before somebody decides that the AI was at fault, or Linh.',
    'Một tuần sau, một chủ shop gọi anh Dũng: "Bên em nói đã giao. Có giao đâu!" Anh Dũng gọi bạn: "Sao con AI nói vậy?" Bạn có chừng mười phút, trước khi có người kết luận là lỗi của AI, hoặc lỗi của Linh.')}</p>

<h3>${t('The logbook of a ship', 'Sổ hải trình')}</h3>
<p>${t('A captain writes: "02:10, fog, saw a light ahead, turned to port." He does not write "I steered well". If the ship hits something, everybody can see what he knew at 02:10 and what he did with it. That is all a logbook has to do, and it protects him more often than it accuses him.', 'Thuyền trưởng ghi: "02:10, sương mù, thấy ánh đèn phía trước, bẻ lái sang trái." Ông không ghi "tôi lái giỏi". Tàu có đụng gì thì ai cũng thấy lúc 02:10 ông biết gì và đã làm gì với điều đó. Sổ hải trình chỉ cần làm được chừng đó, và nó bênh ông nhiều hơn là buộc tội ông.')}</p>

<h3>${t('Four things per answer', 'Bốn điều cho mỗi câu trả lời')}</h3>
${bang([t('Write down', 'Ghi lại'), t('Because later …', 'Vì sau này …')], [
    [t('<strong>The facts as they were at that moment</strong>', '<strong>Sự thật đúng như lúc đó</strong>'), t('the order has moved on. If you look today, you see today’s facts and blame the wrong person', 'đơn hàng đã đi tiếp. Hôm nay mà tra thì chỉ thấy sự thật của hôm nay, rồi trách nhầm người')],
    [t('The suggestion, word for word', 'Câu gợi ý, nguyên văn'), t('"the AI wrote something like …" helps nobody', '"hình như AI viết là …" thì chẳng giúp được ai')],
    [t('What was really sent, and by whom', 'Câu thật sự đã gửi, và ai gửi'), t('the draft and the message are often different', 'câu nháp và tin nhắn thường khác nhau')],
    [t('Why a draft was rejected, or a doubt overruled', 'Vì sao bỏ câu nháp, hoặc vì sao vượt qua cảnh báo'), t('this is the raw material of Chapter 7', 'đây là nguyên liệu của Chương 7')],
  ])}
<p>${t('You have been writing this log since lesson 6.3: look at <code>ghi(…, \'gửi\', …)</code> in <code>kho_duyet.py</code>. Now make it readable. Save as <code>vi_sao.py</code> ("why"):', 'Bạn đã ghi nhật ký này từ bài 6.3 rồi: xem dòng <code>ghi(…, \'gửi\', …)</code> trong <code>kho_duyet.py</code>. Giờ làm cho nó đọc được. Lưu thành <code>vi_sao.py</code>:')}</p>
${py(CODE['vi_sao.py'])}
<p>${t('And a short play, <code>dien_tap.py</code>, with one bad draft, one draft that has become old, and the stop:', 'Và một màn diễn ngắn, <code>dien_tap.py</code>, có một câu nháp dở, một câu nháp đã cũ, và nút dừng:')}</p>
${py(CODE['dien_tap.py'])}
${bash('python3 dien_tap.py')}
${ra(OUT['dien_tap.py'])}
${en ? '<p class="ghi-chu">Linh tries to send the draft unchanged and is stopped: "does not say that the system shows the parcel as delivered". Then the story of ticket 6071: opened 14:06:00, sent 14:06:41, what was known, what the machine suggested, what was sent, reason "wrong facts". Then a draft that was dropped because of a newer scan, and the stop: two seconds later no draft, the facts still there.</p>' : ''}
<p>${t('Now you can answer Dung in two sentences. "The assistant suggested something else. Linh wrote that the system shows it as delivered at 18:07, and that was true: the system does say so, the driver scanned it." The problem is neither the AI nor Linh. It is a parcel that was scanned as delivered and is not there. You have turned a question of guilt into a question for the depot.', 'Giờ bạn trả lời anh Dũng được trong hai câu. "Trợ lý gợi ý một câu khác. Linh viết là hệ thống ghi đã giao lúc 18:07, và đúng là như vậy: hệ thống có ghi, tài xế đã quét." Vấn đề không phải AI, cũng không phải Linh. Là một đơn hàng đã quét giao mà hàng không có ở đó. Bạn vừa biến câu hỏi lỗi của ai thành câu hỏi cho kho.')}</p>

<h3>${t('Nobody rewrites it, not even you', 'Không ai viết lại nó, kể cả bạn')}</h3>
<p>${t('Two triggers in the database refuse to change the log or to delete young lines. You tried it in lesson 6.4. This is not protection against a determined administrator: whoever owns the file can remove the triggers. It protects against bugs, against tidy colleagues, and against the moment in which you are tempted yourself. If more is needed, send a copy to a place where Khoa has the key and you do not.', 'Hai trigger trong CSDL từ chối sửa nhật ký và từ chối xoá những dòng còn mới. Bạn đã thử ở bài 6.4. Nó không chống được một quản trị viên cố ý: ai giữ tệp thì gỡ được trigger. Nó chống lỗi phần mềm, chống đồng nghiệp ưa dọn dẹp, và chống cái lúc chính bạn cũng muốn sửa. Cần chắc hơn thì gửi một bản sao tới nơi mà anh Khoa giữ chìa, còn bạn thì không.')}</p>

<h3>${t('How long, and who may read it?', 'Lưu bao lâu, ai được đọc?')}</h3>
<p>${t('The log contains customers’ messages and the working day of four people. Both are reasons to keep it short and closed.', 'Nhật ký chứa lời nhắn của khách và cả ngày làm việc của bốn con người. Cả hai đều là lý do để lưu ngắn thôi, và khép kín.')}</p>
${chu(t(`Decision log, rules (signed by Hanh and Khoa, 16 December)

Kept        90 days. Complaints reach us within 60, so there is a month to spare.
Then        deleted every night by don_dem.py: the log, the tickets with the
            messages, and the draft files. Friday numbers stay, without names.
Reads       Hanh, for a complaint or for the weekly half hour.
            You, only together with Hanh. Dung gets numbers, not lines.
Not for     comparing agents, wages, warnings. Written down and told to the team.
Contains    facts, draft, answer, name, time. The message stands in the table of
            tickets and is deleted at the same time. Phone numbers are masked
            before anything is written into the log.`, `Nhật ký quyết định, quy định (chị Hạnh và anh Khoa ký, 16/12)

Lưu         90 ngày. Khiếu nại tới trong vòng 60 ngày, nên còn dư một tháng.
Sau đó      mỗi đêm don_dem.py xoá: nhật ký, bảng phiếu có lời nhắn, và tệp câu
            nháp. Con số thứ Sáu thì giữ lại, không kèm tên người.
Ai đọc      chị Hạnh, khi có khiếu nại hoặc trong nửa tiếng hằng tuần.
            Bạn, chỉ khi ngồi cùng chị Hạnh. Anh Dũng nhận con số, không nhận từng dòng.
Không dùng  để so sánh nhân viên, tính lương, kỷ luật. Đã viết ra và nói với cả nhóm.
Có gì       sự thật, câu nháp, câu trả lời, tên, giờ. Lời nhắn nằm ở bảng phiếu và
            bị xoá cùng lúc. Số điện thoại bị che trước khi ghi vào nhật ký.`))}
<p>${t('A rule that nobody carries out is a lie with a signature. So write the program that keeps the promise, <code>don_dem.py</code>, and let the scheduler of the computer start it every night:', 'Quy định mà không ai thực hiện thì là lời nói dối có chữ ký. Vì vậy hãy viết chương trình giữ lời hứa đó, <code>don_dem.py</code>, và để bộ hẹn giờ của máy gọi nó mỗi đêm:')}</p>
${py(CODE['don_dem.py'])}
${ra(OUT['don_dem.py'])}
${en ? '<p class="ghi-chu">First line: a phone number that Linh typed appears in the log only as [SDT]. After 89 days nothing is deleted. After 91 days: 2 lines of the log and all {{d_phieu}} tickets are gone, 2 younger lines are left.</p>' : ''}
<p>${t('Check a backup, too: a copy from March that still contains the messages of November breaks the rule just as well.', 'Nhớ cả bản sao lưu: một bản sao từ tháng Ba mà còn lời nhắn của tháng Mười Một thì cũng là phạm quy định.')}</p>
<p>${t('The third block is the one that decides whether your log is honest. If Linh fears that "rejected a draft" counts against her, she will stop rejecting, and the emergency stop of lesson 6.5 goes blind. It is the trap with the stopwatch from Chapter 1 again.', 'Đoạn thứ ba quyết định nhật ký của bạn có thật hay không. Nếu Linh sợ "bỏ câu nháp" bị tính là điểm trừ, bạn ấy sẽ thôi bỏ, và nút tự dừng ở bài 6.5 thành mù. Lại đúng cái bẫy đồng hồ bấm giờ ở Chương 1.')}</p>
<p>${t('The 90 and 60 days are an example, agreed inside an invented company. For a real customer, ask how late complaints arrive and which laws apply. In Vietnam, begin with the Law on Personal Data Protection, 91/2025/QH15, and Decree 356/2025/NĐ-CP. We found no number of days there, but we have not read the full text. Chapter 11 returns to this.', 'Con số 90 và 60 ngày là ví dụ, thống nhất trong một công ty hư cấu. Với khách thật thì hỏi khiếu nại tới muộn nhất bao lâu, và luật nào áp dụng. Ở Việt Nam thì bắt đầu từ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP. Bọn mình chưa thấy ở đó quy định số ngày lưu cụ thể, nhưng cũng chưa đọc toàn văn. Chương 11 quay lại chuyện này.')}</p>
${bay(t('Trap — logging only the errors.', 'Bẫy — chỉ ghi khi có lỗi.'), t(
    'It saves space, and it makes the log useless. Without the good cases you cannot say how often something goes wrong, and "why did it say that?" is mostly asked about answers that looked perfectly normal on that day.',
    'Tiết kiệm chỗ, mà làm nhật ký thành vô dụng. Không có ca tốt thì bạn không nói được sai bao nhiêu phần trăm, và câu "sao nó nói vậy?" thường hỏi về những câu mà hôm đó trông hoàn toàn bình thường.'))}
${cl('info', `<p>${t(`Logs for programmers (errors, durations, request numbers) are something else: ${cs('nodejs', 'nodejs-15-1-log-co-cau-truc', 'structured logs')}. An audit trail for logins and rights is in ${cs('authentication', 'auth-11-4-nhat-ky-kiem-toan', 'the audit log')}. The decision log is written so that Hanh can read it.`, `Log cho lập trình viên (lỗi, thời gian chạy, số yêu cầu) là chuyện khác: bài ${cs('nodejs', 'nodejs-15-1-log-co-cau-truc', 'log có cấu trúc')}. Dấu vết đăng nhập và phân quyền thì ở bài ${cs('authentication', 'auth-11-4-nhat-ky-kiem-toan', 'nhật ký kiểm toán')}. Nhật ký quyết định thì viết để chị Hạnh đọc được.`)}</p>`)}
${cauAnh([
    ['This is what the system knew at 14:06, and this is what was sent.', 'Lúc 14:06 hệ thống biết chừng này, và đây là câu đã gửi.', 'Answering "why did it say that?"', 'Khi trả lời câu "sao nó nói vậy?"'],
    ['The log is for finding causes, not for finding culprits.', 'Nhật ký để tìm nguyên nhân, không để tìm thủ phạm.', 'Introducing it to the team', 'Khi giới thiệu cho cả nhóm'],
    ['After 90 days it is gone. We keep the numbers, not the names.', 'Sau 90 ngày là hết. Bên em giữ con số, không giữ tên.', 'Somebody asks about privacy', 'Khi có người hỏi về quyền riêng tư'],
  ], en)}
${tap(en, t('ten minutes for Dung', 'mười phút cho anh Dũng'), 20, `<p>${t('Work on five tickets in your approval page, reject at least one draft. Then run <code>python3 vi_sao.py &lt;number&gt;</code> for each and answer in at most two sentences: why was this sent?', 'Xử lý năm phiếu trên trang duyệt của bạn, bỏ ít nhất một câu nháp. Rồi chạy <code>python3 vi_sao.py &lt;số phiếu&gt;</code> cho từng phiếu và trả lời trong tối đa hai câu: vì sao lại gửi câu này?')}</p>`,
    t('somebody who was not there understands your two sentences.', 'người không có mặt lúc đó đọc hai câu của bạn là hiểu.'),
    `<p>${t('A good pattern: "At 10:41 the last scan was from 21 November. The assistant wrote that openly, Linh sent it unchanged after calling the driver." Fact, suggestion, decision. No adjectives.', 'Một khuôn tốt: "Lúc 10:41, lượt quét cuối là từ 21/11. Trợ lý viết thẳng điều đó, Linh gọi tài xế xong rồi gửi nguyên câu." Sự thật, gợi ý, quyết định. Không có tính từ.')}</p>`)}
${thuatNgu([
    [t('Decision log', 'Decision log (nhật ký quyết định)'), t('Who decided what, knowing what', 'Ai quyết gì, khi biết những gì')],
    [t('Append-only', 'Append-only (chỉ ghi thêm)'), t('Lines are added, never changed', 'Chỉ thêm dòng, không bao giờ sửa')],
    [t('Retention period', 'Retention period (thời hạn lưu)'), t('After this time the data is deleted', 'Hết thời gian này thì dữ liệu bị xoá')],
  ], en)}
${tomTat([
    t('Log the facts as they were, not as they are.', 'Ghi sự thật như lúc đó, không phải như bây giờ.'),
    t('Fact, suggestion, decision, message. Good cases, too.', 'Sự thật, gợi ý, quyết định, câu đã gửi. Cả những ca tốt.'),
    t('A log that is used against people stops being true.', 'Nhật ký mà dùng để trị người thì sẽ thôi nói thật.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-7-lab-tro-ly-co-duyet', t('Lab 6: the assistant with approval', 'Lab 6: trợ lý có người duyệt'))}.</p>`,
});
