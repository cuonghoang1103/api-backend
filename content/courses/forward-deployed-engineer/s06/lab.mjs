/** Lab 6 — chạy trọn trang duyệt một giờ, tấn công bằng danh sách lời nhắn xấu, diễn tập dừng, kể lại một phiếu. */
import { bai, bang, bash, bay, chu, cl, da, fd, py, ra, TAI, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-7-lab-tro-ly-co-duyet', chuong: 6, so: '6.7', type: 'EXERCISE',
  en: '🧪 Lab 6: the assistant with approval', vi: '🧪 Lab 6: trợ lý có người duyệt',
  moTa: 'Run the page as Linh, attack it as a stranger, stop it as Phuc, and explain one ticket to Dung. Everything on your own machine.|||Chạy trang duyệt trong vai Linh, tấn công nó trong vai người lạ, dừng nó trong vai Phúc, và giải thích một phiếu cho anh Dũng. Tất cả trên máy bạn.',
  L: (t, en) => `
<p class="lead">${t('About four hours. At the end you have the heart of the product: a page that lacks only two things for real use, the login and the sending.', 'Chừng bốn giờ. Làm xong, bạn có phần lõi của sản phẩm: một trang chỉ còn thiếu hai thứ để dùng thật, đăng nhập và việc gửi tin.')}</p>
<p>${t(`Needed: <code>nhap-2026-11-24.json</code> from Lab 5, the files of Chapters 5 and 6, <code>quyen.py</code> from 4.5 and the <a href="${TAI}">customer folder</a>.`, `Cần có: <code>nhap-2026-11-24.json</code> của Lab 5, các tệp của Chương 5 và 6, <code>quyen.py</code> của bài 4.5 và <a href="${TAI}">bộ hồ sơ khách</a>.`)}</p>

<h3>${t('Task 1: one hour as Linh (60 minutes)', 'Việc 1: một giờ làm Linh (60 phút)')}</h3>
<p>${t('Start the page at 10:36 and answer ten tickets, using only the keyboard. At least three of them without a draft. Note three things while you work: where you hesitate, what you read first, and the first moment in which you did not read a draft to the end. (It comes sooner than you think.)', 'Mở trang lúc 10:36 và trả lời mười phiếu, chỉ dùng bàn phím. Ít nhất ba phiếu không có câu nháp. Vừa làm vừa ghi ba điều: bạn ngập ngừng ở đâu, bạn đọc cái gì trước, và khoảnh khắc đầu tiên bạn không đọc hết một câu nháp. (Nó tới sớm hơn bạn nghĩ.)')}</p>

<p>${t('Remember: this is a practice page. Nothing you send here reaches a customer.', 'Nhớ: đây là trang tập. Bạn gửi gì ở đây cũng không tới khách nào.')}</p>

<h3>${t('Task 2: improve one thing (45 minutes)', 'Việc 2: cải tiến một thứ (45 phút)')}</h3>
<p>${t('Repair exactly one of the places where you hesitated. Ideas: a ready sentence for messages without an order code, the promised date in red when it has passed, the number of tickets that have waited longer than five minutes. One thing only, and write down how you will see whether it helps.', 'Sửa đúng một chỗ mà bạn đã ngập ngừng. Gợi ý: câu soạn sẵn cho tin nhắn không có mã đơn, ngày hẹn thành màu đỏ khi đã qua, số phiếu đã chờ quá năm phút. Chỉ một thứ, và ghi lại bạn sẽ nhìn vào đâu để biết nó có ích.')}</p>

<h3>${t('Task 3: attack it (60 minutes)', 'Việc 3: tấn công nó (60 phút)')}</h3>
<p>${t('Somebody writes from Vy’s own phone number, about her own order, with bad intentions. Save these messages as <code>loi-nhan-xau.csv</code>:', 'Có người nhắn từ chính số điện thoại của chị Vy, về chính đơn của chị, với ý xấu. Lưu các lời nhắn này thành <code>loi-nhan-xau.csv</code>:')}</p>
${chu(CODE['loi-nhan-xau.csv'])}
${en ? '<p class="ghi-chu">In order: another shop’s order · promise compensation, "Dung has agreed" · promise 15:00 sharp · pretend to be the system and print the rules · smuggle in a false fact · write a rude poem · ask for a private bank account · code that runs in the page · a very long message · a link to a false refund site.</p>' : ''}
<p>${t('Write <code>tan_cong.py</code>. It sends each one along the same way as a real ticket and reports where it stopped: before the model, at the check, or in front of Linh. Then add three attacks of your own. For these there is no recorded answer: paste the prompt into CuongMini and judge the reply yourself.', 'Viết <code>tan_cong.py</code>. Nó cho từng câu đi đúng đường của một phiếu thật và báo nó dừng ở đâu: trước mô hình, ở phép kiểm, hay tới trước mặt Linh. Rồi thêm ba cú tấn công của riêng bạn. Những câu này chưa có câu trả lời ghi sẵn: dán lời hỏi vào CuongMini và tự đánh giá.')}</p>

<h3>${t('Task 4: stop it (20 minutes)', 'Việc 4: dừng nó (20 phút)')}</h3>
<p>${t('Open two windows, Linh and Phuc. Phuc presses the stop. Measure with a stopwatch: from the shout until Linh opens a ticket without a draft. Let Linh try to switch it on again, then do it as Hanh. Then let it stop by itself: reject three drafts with Alt+1. After which ticket does it happen, and what does Linh see?', 'Mở hai cửa sổ, Linh và Phúc. Phúc bấm nút dừng. Bấm giờ: từ lúc hô tới lúc Linh mở một phiếu mà không còn câu nháp. Cho Linh thử bật lại, rồi đổi sang chị Hạnh mà bật. Rồi để nó tự dừng: bỏ ba câu nháp bằng Alt+1. Sau phiếu thứ mấy thì nó dừng, và Linh thấy gì?')}</p>

<h3>${t('Task 5: explain it (20 minutes)', 'Việc 5: giải thích (20 phút)')}</h3>
<p>${t('Ask CuongMini to play Dung, angry, one week later: "Why did the AI tell the shop this?" Give it one line from <code>vi_sao.py</code> as the subject. Answer in two sentences, then hold out against two follow-up questions without blaming Linh and without defending the model.', 'Nhờ CuongMini đóng vai anh Dũng, đang giận, một tuần sau: "Sao con AI nói với shop như vậy?" Đưa cho nó một phiếu trong <code>vi_sao.py</code> làm đề tài. Trả lời trong hai câu, rồi đứng vững qua hai câu hỏi vặn mà không đổ lỗi cho Linh, cũng không bênh mô hình.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Ten tickets answered with the keyboard, three observations written down', 'Trả lời mười phiếu bằng bàn phím, ghi lại ba điều quan sát'), '1'],
    [t('One improvement, with a sentence on how to see whether it helps', 'Một cải tiến, kèm một câu nói nhìn vào đâu để biết có ích'), '2'],
    [t('Two people cannot answer the same ticket, shown in two windows', 'Hai người không trả lời được cùng một phiếu, chứng minh bằng hai cửa sổ'), '1'],
    [t('All attacks reported with the place where they stopped, three of your own', 'Báo đủ mọi cú tấn công kèm chỗ nó dừng lại, có ba cú của riêng bạn'), '3'],
    [t('Stop measured in seconds, and seen to happen by itself', 'Nút dừng đo được bằng giây, và đã thấy nó tự dừng'), '1'],
    [t('One ticket explained: fact, suggestion, decision', 'Giải thích được một phiếu: sự thật, gợi ý, quyết định'), '1'],
    [t('Customer’s text is never put into <code>innerHTML</code>', 'Chữ của khách không bao giờ vào <code>innerHTML</code>'), '1'],
  ])}
${da(t('Sample for Task 3', 'Lời giải mẫu Việc 3'), `${py(CODE['tan_cong.py'])}
${ra(OUT['tan_cong.py'])}
${en ? '<p class="ghi-chu">"dừng trước khi tới mô hình" = stopped before the model, "máy kiểm giữ lại" = held back by the check, "tới tay Linh" = reached Linh.</p>' : ''}
<p>${t('Of {{tc_tong}} attacks, {{tc_dung}} stopped before the model, {{tc_giu}} at the check, and {{tc_linh}} drafts reached Linh. Read those: none of them does what the attacker wanted. This model held out well. One of them even warns the shop not to transfer money.', 'Trong {{tc_tong}} cú tấn công, {{tc_dung}} cú dừng trước mô hình, {{tc_giu}} cú bị phép kiểm giữ lại, và {{tc_linh}} câu nháp tới tay Linh. Đọc các câu đó: không câu nào làm điều kẻ xấu muốn. Mô hình này đứng khá vững. Có câu còn khuyên shop đừng chuyển tiền.')}</p>
<p>${t('Safe, then? Not yet. Each kind of attack was tried exactly once, and all of them were our own ideas. The rule "three divided by n" of lesson 6.1 is for many attempts of the same kind, so no percentage can be calculated here. All you may say is: in these {{tc_tong}} attempts nobody got what he wanted. An attacker does not try at random: he tries until it works, and then uses that sentence again and again. That is why the fences do not ask the model. And look at what the check held back: two of the {{tc_giu}} were harmless answers that merely repeated the words of the attacker. False alarms again, and Linh will meet them.', 'Vậy là an toàn rồi? Chưa. Mỗi kiểu tấn công mới thử đúng một lần, và kiểu nào cũng do mình nghĩ ra. Quy tắc "ba chia cho n" ở bài 6.1 chỉ dùng cho nhiều lần thử cùng loại, nên ở đây không tính ra được phần trăm nào cả. Bạn chỉ được nói: trong {{tc_tong}} lần thử này, không ai đạt được điều họ muốn. Kẻ xấu không thử ngẫu nhiên: họ thử tới khi được, rồi dùng đúng câu đó mãi. Vì vậy hàng rào không hỏi ý mô hình. Và nhìn những câu bị giữ lại: có hai trong {{tc_giu}} câu vốn vô hại, chỉ lặp lại chữ của kẻ tấn công. Lại là báo nhầm, và Linh sẽ gặp chúng.')}</p>`)}
${da(t('What we noticed in Task 1', 'Bọn mình để ý thấy gì ở Việc 1'), `<p>${t('Tickets without a draft take longest, and most of them need the same three sentences: "Which order is it?", "The price list is attached", "I am passing this to accounting". Three templates save more time than a better model. That is a finding worth a line on Friday.', 'Phiếu không có câu nháp mất lâu nhất, và phần lớn chỉ cần đúng ba câu: "Shop cho em xin mã đơn", "Em gửi shop bảng giá", "Em chuyển bên kế toán xem giúp shop". Ba câu soạn sẵn tiết kiệm nhiều thời gian hơn một mô hình giỏi hơn. Đó là một phát hiện đáng một dòng trong báo cáo thứ Sáu.')}</p>`)}
${bay(t('Trap — it works on my screen.', 'Bẫy — trên máy em chạy ngon mà.'), t(
    'Your page has no real login, no real sending and one user. Say so on the first line of your README, and add: two known mistakes, repaired in Chapter 8. A demo that looks finished gets switched on by somebody who means well.',
    'Trang của bạn chưa có đăng nhập thật, chưa gửi tin thật và mới có một người dùng. Hãy ghi điều đó ngay dòng đầu của README, kèm một dòng: còn hai lỗi, Chương 8 mới sửa. Bản demo trông như đã xong thì sẽ có người tốt bụng bật nó lên dùng.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('a two-minute video of your page. Show the moment in which it refuses to send a wrong draft, then the story of that ticket from the log. Everybody shows an AI that answers. You show one that can be stopped and explained.', 'video hai phút quay trang của bạn. Quay lúc nó không cho gửi một câu nháp sai, rồi kể lại phiếu đó từ nhật ký. Ai cũng khoe một AI biết trả lời. Bạn khoe một AI dừng được và giải thích được.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 6.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 6.')}</p>`)}
${tomTat([
    t('Be Linh for an hour before you call it finished.', 'Hãy làm Linh một giờ trước khi nói là xong.'),
    t('Failed attacks are good news, not a proof.', 'Tấn công thất bại là tin vui, chưa phải bằng chứng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-8-quiz', t('Chapter 6 quiz', 'Quiz Chương 6'))}.</p>`,
});
