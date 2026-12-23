/** 4.2 — Hết giờ chờ KHÔNG có nghĩa là chưa ghi. Dấu của mình trong ô ghi chú; thống nhất "một lần" với kế toán. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-2-thu-lai-chong-trung', chuong: 4, so: '4.2',
  en: 'Retry when money is involved', vi: 'Thử lại khi có dính tới tiền',
  moTa: 'Forty receipts become fifty because of a friendly retry. How to repeat a call without booking the money twice, in software that offers no help.|||Bốn mươi phiếu thu thành năm mươi vì một lần thử lại tốt bụng. Cách gọi lại mà không ghi tiền hai lần, trong một phần mềm không giúp gì bạn.',
  L: (t, en) => `
<p class="lead">${t(
    'The accounting software is sometimes slow and sometimes busy. Everybody knows the remedy: try again. This afternoon you will watch that remedy invent {{gui_thua_tien}} million VND.',
    'Phần mềm kế toán lúc thì chậm, lúc thì bận. Ai cũng biết cách chữa: gọi lại. Chiều nay bạn sẽ thấy chính cách chữa đó bịa ra {{gui_thua_tien}} triệu đồng.')}</p>

<h3>${t('Did the message arrive?', 'Tin nhắn tới chưa?')}</h3>
<p>${t('You ask your brother by text to send your mother 500,000 dong. No answer. You text again. That evening your mother has a million: he read both messages and simply did not reply. No answer never told you whether the thing was done. It told you only that you do not know.', 'Bạn nhắn anh trai chuyển cho mẹ 500.000 đồng. Không thấy trả lời. Bạn nhắn lại. Tối đó mẹ nhận một triệu: anh đọc cả hai tin, chỉ là không nhắn lại. Không trả lời chưa bao giờ có nghĩa là việc chưa làm. Nó chỉ nói rằng bạn không biết.')}</p>

<h3>${t('The friendly retry', 'Lần thử lại tốt bụng')}</h3>
<p>${t('The program below sends forty receipts of 19 November and tries again after every "maybe later" error. Restart the accounting software first, so that its books are empty. Save as <code>gui_ngay_tho.py</code> and make sure <code>sach.db</code> from Lab 3 is in the folder.', 'Chương trình dưới đây gửi bốn mươi phiếu thu của ngày 19/11, gặp lỗi kiểu "lát nữa thử lại" thì gửi lại. Khởi động lại phần mềm kế toán trước để sổ của nó trống. Lưu thành <code>gui_ngay_tho.py</code>, và nhớ có <code>sach.db</code> của Lab 3 trong thư mục.')}</p>
${py(CODE['gui_ngay_tho.py'])}
${bash('python3 gui_ngay_tho.py')}
${ra(OUT['gui_ngay_tho.py'])}
${en ? '<p class="ghi-chu">"To send: {{gui_can}} receipts. Accounting received: {{gui_tho}} receipts."</p>' : ''}
<p>${t('No error message. {{gui_tho}} receipts instead of {{gui_can}}, {{gui_thua_tien}} million too much. Look at what happened with each of the {{gui_thua}} extra ones:', 'Không một dòng báo lỗi. {{gui_tho}} phiếu thay vì {{gui_can}}, dư {{gui_thua_tien}} triệu. Xem chuyện gì xảy ra với từng phiếu trong {{gui_thua}} phiếu dư:')}</p>
${ve(t(`sequenceDiagram
  participant B as Your program
  participant K as Accounting
  B->>K: Receipt for the fifth order
  K->>K: Written as PT00005
  Note over B: 0.4 seconds are over, gives up waiting
  K-->>B: Written, but nobody is listening
  B->>K: Receipt for the fifth order again
  K->>K: Written as PT00006`, `sequenceDiagram
  participant B as Chương trình của bạn
  participant K as Kế toán
  B->>K: Phiếu thu cho đơn thứ năm
  K->>K: Đã ghi thành PT00005
  Note over B: Hết 0,4 giây, thôi không chờ
  K-->>B: Đã ghi rồi, mà không ai nghe
  B->>K: Lại phiếu thu cho đơn thứ năm
  K->>K: Ghi tiếp thành PT00006`))}

<h3>${t('Which errors may be repeated, here?', 'Ở đây lỗi nào được thử lại?')}</h3>
${bang([t('What you see', 'Bạn thấy gì'), t('Was it written?', 'Đã ghi chưa?'), t('What to do', 'Làm gì')], [
    [t('<code>"ok": false</code>, for example a wrong date', '<code>"ok": false</code>, ví dụ sai ngày'), t('No', 'Chưa'), t('Never repeat. Show it to a person', 'Đừng thử lại. Đưa cho người xem')],
    [t('503 "busy", 429 "too fast"', '503 "đang bận", 429 "gọi nhanh quá"'), t('Here no, you have tested it. Elsewhere, ask', 'Ở đây thì chưa, bạn đã thử. Chỗ khác thì phải hỏi'), t('Wait a little, then repeat', 'Chờ một chút rồi thử lại')],
    [t('500, 502, 504', '500, 502, 504'), t('<strong>Nobody knows</strong>: it may have failed after writing', '<strong>Không ai biết</strong>: có thể nó hỏng sau khi đã ghi'), t('Look first, then decide', 'Nhìn trước đã, rồi mới quyết')],
    [t('Time over, connection lost', 'Hết giờ chờ, đứt kết nối'), t('<strong>Nobody knows</strong>', '<strong>Không ai biết</strong>'), t('Look first, then decide', 'Nhìn trước đã, rồi mới quyết')],
  ])}

<h3>${t('Leave your own mark', 'Để lại dấu của mình')}</h3>
<p>${t(
    `Modern payment systems accept an <em>idempotency key</em>: the same key twice counts once. ${cs('api-design', 'api-5-1-idempotency', 'API Design explains it')}. This software is from 2016 and has no such thing. But it has a comment field that it returns, and a list that you can search. That is enough. Put a mark into the comment that belongs to this one fact, and search for the mark before you write.`,
    `Hệ thanh toán đời mới nhận một <em>idempotency key</em>: gửi cùng một khoá hai lần thì tính một. ${cs('api-design', 'api-5-1-idempotency', 'Khoá API Design có giảng')}. Phần mềm này đời 2016, không có thứ đó. Nhưng nó có một ô ghi chú mà nó trả lại cho mình, và một danh sách tìm được. Vậy là đủ. Ghi vào ô ghi chú một cái dấu chỉ thuộc về đúng sự việc này, và trước khi ghi thì tìm cái dấu đó.`)}</p>
<p>${t('Save as <code>gui_an_toan.py</code>:', 'Lưu thành <code>gui_an_toan.py</code>:')}</p>
${py(CODE['gui_an_toan.py'])}
<p>${t('Restart the accounting software again and run it. The program sends the whole batch twice, on purpose:', 'Khởi động lại phần mềm kế toán rồi chạy. Chương trình cố ý gửi cả mẻ hai lần:')}</p>
${ra(OUT['gui_an_toan.py'])}
<p>${t('Exact, to the last dong. Three details make it work:', 'Khớp tới từng đồng. Có ba chi tiết làm nên chuyện:')}</p>
<ol>
<li>${t('<strong>The mark is made of facts</strong>, order and day, not of a random number or the current time. After a crash the program makes the same mark again.', '<strong>Dấu được làm từ sự việc</strong>, là mã đơn và ngày, không phải số ngẫu nhiên hay giờ hiện tại. Máy sập rồi chạy lại vẫn ra đúng cái dấu đó.')}</li>
<li>${t('<strong>It searches before every attempt</strong>, also before the first one. Perhaps yesterday’s run got that far.', '<strong>Lần nào cũng tìm trước</strong>, kể cả lần đầu. Biết đâu lượt chạy hôm qua đã làm tới đó.')}</li>
<li>${t('<strong>The pauses grow</strong>: 0.05, 0.1, 0.2 seconds. A busy machine that is asked faster and faster only gets busier.', '<strong>Quãng nghỉ dài dần</strong>: 0,05 rồi 0,1 rồi 0,2 giây. Máy đang bận mà bị hỏi dồn dập thì chỉ càng bận.')}</li>
</ol>
${cl('warn', `<p>${t('<strong>Be honest about the gap.</strong> Between the search and the writing, a second copy of your program could do the same. And a very slow request might be written only after you have searched. So run exactly one sender, and compare both sides every evening with <code>doi_chieu.py</code> from lesson 3.5. The mark prevents nearly all duplicates. The comparison finds the rest.', '<strong>Nói thật về khe hở.</strong> Giữa lúc tìm và lúc ghi, một bản thứ hai của chương trình có thể làm y như vậy. Và một yêu cầu quá chậm có khi được ghi sau lúc bạn đã tìm xong. Vì vậy chỉ chạy đúng một chương trình gửi, và mỗi tối so hai bên bằng <code>doi_chieu.py</code> của bài 3.5. Cái dấu chặn gần hết phiếu trùng. Phép so tìm ra phần còn lại.')}</p>`)}

<h3>${t('What does "once" mean to Tam?', 'Với chị Tâm, "một lần" nghĩa là gì?')}</h3>
<p>${t('This is not a technical question. A parcel comes back, is sent again and paid on another day: one receipt or two? Somebody pays half now and half tomorrow? Your mark is the answer to these questions, so let her decide it and write it down.', 'Đây không phải câu hỏi kỹ thuật. Đơn bị trả về, gửi lại, và thu tiền vào ngày khác: một phiếu hay hai? Khách trả nửa hôm nay, nửa ngày mai thì sao? Cái dấu của bạn chính là câu trả lời, nên hãy để chị quyết và ghi lại.')}</p>
${chu(t(`What counts as one receipt (agreed with Tam, 1 December 2026)

- One order, one day of delivery = one receipt. Mark: CT-Trang/<order>/<day>
- Delivered again on another day = a new receipt.
- Paid in parts: not automatic. The order goes to Tam's list.
- A receipt is never changed or deleted by the program. Corrections: Tam only.`, `Thế nào là một phiếu thu (thống nhất với chị Tâm, 1/12/2026)

- Một đơn, một ngày giao = một phiếu. Dấu: CT-Trang/<mã đơn>/<ngày>
- Giao lại vào ngày khác = phiếu mới.
- Trả làm nhiều lần: không tự động. Đơn đó vào danh sách của chị Tâm.
- Chương trình không bao giờ sửa hay xoá phiếu. Đính chính: chỉ chị Tâm.`))}
${bay(t('Trap — three refunds for one parcel.', 'Bẫy — ba lần hoàn tiền cho một đơn.'), t(
    'A shop complains, and an agent clicks "refund". The screen hangs. She clicks again, and again. Each click makes a new random key, so the software sees three different wishes. The key must be made when the <em>decision</em> is made, not when the button is pressed: one complaint, one refund, however often somebody clicks.',
    'Shop khiếu nại, nhân viên bấm "hoàn tiền". Màn hình đứng. Chị bấm nữa, rồi bấm nữa. Mỗi lần bấm sinh ra một khoá ngẫu nhiên mới, nên phần mềm thấy ba mong muốn khác nhau. Khoá phải được tạo lúc <em>quyết định</em>, không phải lúc bấm nút: một khiếu nại, một lần hoàn, bấm bao nhiêu lần cũng vậy.'))}
${cl('info', `<p>${t(`<strong>Foundations:</strong> how long to wait and how to spread retries is in ${cs('background-jobs', 'job-2-1-retry', 'retry')}; why "exactly once" does not exist is in ${cs('background-jobs', 'job-3-1-at-least-once', 'at least once')}.`, `<strong>Phần nền:</strong> chờ bao lâu và rải các lần thử lại thế nào thì ở bài ${cs('background-jobs', 'job-2-1-retry', 'thử lại')}; vì sao không có chuyện "đúng một lần" thì ở bài ${cs('background-jobs', 'job-3-1-at-least-once', 'ít nhất một lần')}.`)}</p>`)}
${cauAnh([
    ['A timeout does not mean that nothing happened. It means that we do not know.', 'Hết giờ chờ không có nghĩa là chưa làm gì. Nó nghĩa là mình không biết.', 'Explaining duplicates to a manager', 'Khi giải thích vì sao bị trùng'],
    ['What counts as one receipt for you?', 'Với chị, thế nào thì tính là một phiếu thu?', 'Before you design the mark', 'Trước khi thiết kế cái dấu'],
    ['The program never corrects a receipt. It puts it on your list.', 'Chương trình không bao giờ sửa phiếu. Nó đưa vào danh sách của chị.', 'Reassuring accounting', 'Để kế toán yên tâm'],
  ], en)}
${tap(en, t('choose the mark', 'chọn cái dấu'), 15, `<p>${t('Which mark would you use for (a) one monthly fee per shop, (b) an SMS "your parcel arrives today", (c) a refund after a complaint?', 'Bạn dùng dấu gì cho (a) phí hằng tháng của mỗi shop, (b) tin SMS "hôm nay hàng tới", (c) một lần hoàn tiền sau khiếu nại?')}</p>`,
    t('each mark stays the same when the program starts again tomorrow.', 'dấu nào cũng vẫn như cũ khi ngày mai chương trình chạy lại.'),
    `<p>${t('(a) shop and month, <code>phi/52/2026-11</code>. (b) order and day of delivery: a second attempt on the next day is a new message. (c) the number of the complaint. Not the order: one order can have two justified complaints.', '(a) shop và tháng, <code>phi/52/2026-11</code>. (b) mã đơn và ngày giao: hôm sau giao lại thì là tin mới. (c) số của phiếu khiếu nại. Không dùng mã đơn: một đơn có thể có hai khiếu nại đều đúng.')}</p>`)}
${thuatNgu([
    [t('Timeout', 'Timeout (hết giờ chờ)'), t('You stopped waiting. The other side may have finished', 'Bạn thôi không chờ. Bên kia có thể đã làm xong')],
    [t('Idempotent', 'Idempotent (gọi lại vẫn như một lần)'), t('Doing it five times has the same result as doing it once', 'Làm năm lần cho cùng kết quả như làm một lần')],
    [t('Backoff', 'Backoff (nghỉ dài dần)'), t('Every pause before a retry is longer than the last one', 'Mỗi lần thử lại nghỉ lâu hơn lần trước')],
  ], en)}
${tomTat([
    t('No answer means: unknown. Look before you repeat.', 'Không có trả lời nghĩa là: chưa biết. Nhìn trước khi làm lại.'),
    t('The mark is built from facts, and the owner of the money defines what "once" is.', 'Dấu làm từ sự việc, và người giữ tiền quyết thế nào là "một lần".'),
    t('Compare both sides every day. Trust the comparison, not the program.', 'Mỗi ngày so hai bên. Tin phép so, đừng tin chương trình.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-3-webhook', t('4.3 behind the customer’s firewall', '4.3 phía sau tường lửa của khách'))}.</p>`,
});
