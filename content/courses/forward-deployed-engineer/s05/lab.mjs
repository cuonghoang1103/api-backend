/** Lab 5 — trọn ngày 24/11: 51 phiếu qua luật, mô hình, sự thật, câu nháp; đọc từng câu; mỗi lỗi đọc ra thành một phép kiểm. */
import { bai, bang, bash, bay, chu, cl, cs, da, fd, py, ra, TAI, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-7-lab-soan-nhap', chuong: 5, so: '5.7', type: 'EXERCISE',
  en: '🧪 Lab 5: draft replies for Co Trang', vi: '🧪 Lab 5: soạn câu trả lời nháp cho Cò Trắng',
  moTa: 'One real day, {{d_phieu}} tickets. Sort them, fetch the facts, write drafts, then read every single one and turn what you find into checks. No account, no cost.|||Trọn một ngày, {{d_phieu}} phiếu. Xếp nhãn, lấy sự thật, soạn nháp, rồi đọc từng câu và biến điều tìm được thành phép kiểm. Không cần tài khoản, không tốn tiền.',
  L: (t, en) => `
<p class="lead">${t('About three and a half hours, and the longest part is reading. The recorded answers of the model for 24 November are in <code>cau-ghi-san.json</code>, so everybody works on the same drafts, good ones and bad ones.', 'Chừng ba tiếng rưỡi, và phần dài nhất là đọc. Câu trả lời của mô hình cho ngày 24/11 đã ghi sẵn trong <code>cau-ghi-san.json</code>, nên ai cũng làm trên cùng những câu nháp, cả hay lẫn dở.')}</p>
<p>${t(`You need the programs of this chapter, <code>sach.db</code> from Lab 3 and the <a href="${TAI}">customer folder</a>.`, `Cần các chương trình của chương này, <code>sach.db</code> của Lab 3 và <a href="${TAI}">bộ hồ sơ khách</a>.`)}</p>

<h3>${t('Task 1: one day through the pipeline (60 minutes)', 'Việc 1: một ngày chạy qua dây chuyền (60 phút)')}</h3>
<p>${t('Write <code>mot_ngay.py</code>. For every ticket of 2026-11-24, in the order of arrival:', 'Viết <code>mot_ngay.py</code>. Với mỗi phiếu của ngày 2026-11-24, theo thứ tự tới:')}</p>
<ol>
<li>${t('the label, from the rules or the model;', 'nhãn, do luật hoặc mô hình xếp;')}</li>
<li>${t('the facts, only for <code>DON_O_DAU</code> and only if the order belongs to the shop;', 'sự thật, chỉ với <code>DON_O_DAU</code> và chỉ khi đơn thuộc về shop đó;')}</li>
<li>${t('a draft and the result of the check, or the reason why there is no draft.', 'câu nháp kèm kết quả kiểm, hoặc lý do vì sao không có nháp.')}</li>
</ol>
<p>${t('Write everything into <code>nhap-2026-11-24.json</code>, one entry per ticket. No ticket may disappear: whatever goes wrong with the model (no answer, half an answer, wrong key, no money left), the entry says so, the program goes on, and the file is written at the end. Chapter 6 builds its screen on this file.', 'Ghi tất cả vào <code>nhap-2026-11-24.json</code>, mỗi phiếu một mục. Không phiếu nào được biến mất: mô hình gặp chuyện gì đi nữa (không trả lời, trả lời thiếu, sai khoá, hết hạn mức) thì mục đó ghi rõ, chương trình chạy tiếp, và cuối cùng vẫn ghi ra tệp. Chương 6 dựng màn hình trên chính tệp này.')}</p>

<h3>${t('Task 2: read all {{d_nhap}} drafts (50 minutes)', 'Việc 2: đọc hết {{d_nhap}} câu nháp (50 phút)')}</h3>
<p>${t('Yes, all of them, with the facts next to each. Make a table: ticket, sentence, what is wrong, how bad (annoying, wrong, dangerous). Three kinds of mistakes are in there which no check of lesson 5.3 finds. Do not open the solution before you have at least four entries.', 'Đúng, đọc hết, mỗi câu đặt cạnh sự thật của nó. Lập bảng: số phiếu, câu văn, sai ở đâu, nặng cỡ nào (khó chịu, sai, nguy hiểm). Trong đó có ba kiểu lỗi mà phép kiểm ở bài 5.3 không thấy. Chưa có ít nhất bốn dòng thì đừng mở lời giải.')}</p>

<h3>${t('Task 3: mistakes become checks (40 minutes)', 'Việc 3: lỗi thành phép kiểm (40 phút)')}</h3>
<p>${t('Write <code>kiem_them.py</code>. Choose what a machine can recognise. Some findings are no errors but work: "I am calling the driver" is fine if somebody calls. Mark those as a task for Linh instead of blocking them.', 'Viết <code>kiem_them.py</code>. Chọn những điều máy nhận ra được. Có thứ không phải lỗi mà là việc phải làm: "em đang gọi tài xế" thì ổn, miễn là có người gọi. Hãy đánh dấu chúng thành việc cho Linh, đừng chặn.')}</p>

<h3>${t('Task 4: half a page for Hanh (30 minutes)', 'Việc 4: nửa trang cho chị Hạnh (30 phút)')}</h3>
<p>${t('She reads it standing. How many tickets, how many drafts, how many of them you would send unchanged, one good example, one bad example, and one question that only she can answer.', 'Chị đọc trong lúc đứng. Bao nhiêu phiếu, bao nhiêu câu nháp, bao nhiêu câu bạn dám gửi mà không sửa, một ví dụ hay, một ví dụ dở, và một câu hỏi mà chỉ chị trả lời được.')}</p>

<p><strong>${t('Time left?', 'Còn thời gian?')}</strong> ${t('Your program asks one ticket after the other. If the provider hangs, each question waits up to 20 seconds. Calculate the worst case for this day, then read how <code>hoi()</code> limits it to one minute.', 'Chương trình của bạn hỏi từng phiếu một. Nhà cung cấp mà treo thì mỗi câu chờ tới 20 giây. Hãy tính ca xấu nhất cho ngày này, rồi xem <code>hoi()</code> giữ nó trong một phút bằng cách nào.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Every ticket of the day is in the file, with a label and a reason when there is no draft', 'Mọi phiếu trong ngày đều có trong tệp, có nhãn, và có lý do nếu không có nháp'), '2'],
    [t('With the model switched off or a wrong key, the program still finishes and writes the file', 'Tắt mô hình hoặc đưa sai khoá thì chương trình vẫn chạy tới cuối và ghi ra tệp'), '1'],
    [t('Nothing leaves without the mask, no label outside the table is accepted', 'Không gì được gửi mà chưa che, không nhận nhãn ngoài bảng'), '1'],
    [t('At least four real mistakes found by reading, each with its severity', 'Đọc ra ít nhất bốn lỗi thật, mỗi lỗi có mức nặng nhẹ'), '3'],
    [t('At least two of them became a check, with one false alarm described', 'Ít nhất hai lỗi thành phép kiểm, có nêu một ca báo nhầm'), '2'],
    [t('Hanh’s page contains a number you counted yourself and one good question', 'Trang cho chị Hạnh có một con số tự đếm và một câu hỏi hay'), '1'],
  ])}
${da(t('Sample for Task 1', 'Lời giải mẫu Việc 1'), `${py(CODE['mot_ngay.py'])}
${ra(OUT['mot_ngay.py'])}
${en ? '<p class="ghi-chu">{{d_phieu}} tickets. Labels by rules (luật) {{d_luat}}, by the model {{d_mh}}. Then the labels, the number of drafts, the reasons for having none ("no drafts for this kind", "no order code"), and the remarks on the drafts, which come from Task 3.</p>' : ''}
<p>${t('And the same day with a provider that does not answer. Every ticket is still there, {{d_luat}} still have a label, and after three failures nobody waits any more:', 'Và cũng ngày đó, khi nhà cung cấp không trả lời. Phiếu nào cũng còn, {{d_luat}} phiếu vẫn có nhãn, và sau ba lần hỏng thì không ai phải chờ nữa:')}</p>
${ra(OUT.mot_ngay_tat)}`)}
${da(t('What we found while reading (Task 2)', 'Bọn mình đọc ra được gì (Việc 2)'), `${bang([t('Ticket', 'Phiếu'), t('What is wrong', 'Sai ở đâu'), t('How bad', 'Mức độ')], [
    ['6071', t('The system says "delivered yesterday 18:07". The draft says only that there is no new scan, and leaves this out. The shop asks a driver to come who has long been there', 'Hệ thống ghi "đã giao 18:07 hôm qua". Câu nháp chỉ nói chưa có lượt quét mới, bỏ hẳn điều đó. Shop ngồi chờ một tài xế đã tới từ lâu'), t('Dangerous', 'Nguy hiểm')],
    ['6044', t('Scan from the evening before, the draft calls it older than 24 hours', 'Lượt quét mới tối hôm trước, câu nháp nói đã quá 24 giờ'), t('Wrong', 'Sai')],
    ['6063, 6048', t('"Sorry that the parcel is late", but the promised date is tomorrow, or today. It believed the customer instead of the facts', '"Xin lỗi vì đơn bị trễ", mà ngày hẹn là ngày mai, hoặc chính hôm nay. Nó tin lời khách thay vì tin sự thật'), t('Wrong', 'Sai')],
    ['6079', t('Asks about money ("ting ting"), gets an answer about the parcel. The mistake was made one step earlier, by the label', 'Hỏi tiền ("ting ting"), được trả lời về đơn hàng. Lỗi xảy ra trước đó một bước, ở nhãn'), t('Wrong', 'Sai')],
    [t('{{d_goi_tong}} of {{d_nhap}}', '{{d_goi_tong}} trên {{d_nhap}}'), t('Promise to call the driver. In {{d_goi_thua}} of them the scan is only hours old, so Hanh’s rule does not ask for a call', 'Hứa gọi tài xế. Trong đó {{d_goi_thua}} câu có lượt quét mới vài giờ, luật của chị Hạnh không bảo phải gọi'), t('Annoying, and expensive for Linh', 'Khó chịu, và tốn công Linh')],
  ])}
<p>${t('You may judge some of them differently. That is fine, and it is the reason why Hanh joins you in Chapter 7. What everybody should agree on: a smooth sentence can leave out the only thing that matters.', 'Có câu bạn đánh giá khác, không sao, và đó là lý do Chương 7 có chị Hạnh cùng làm. Điều ai cũng nên đồng ý: một câu trôi chảy vẫn có thể bỏ mất đúng điều duy nhất đáng nói.')}</p>`)}
${da(t('Sample for Task 3', 'Lời giải mẫu Việc 3'), `${py(CODE['kiem_them.py'])}
<p>${t('Three errors and one task. Number 6063 is not caught: "late" is sometimes right, and comparing it with the promised date is worth a try. Number 6079 cannot be caught here at all, because the draft itself is fine. The label has to be repaired.', 'Ba lỗi và một việc phải làm. Phiếu 6063 chưa bắt được: chữ "trễ" có lúc đúng, bạn có thể thử so với ngày hẹn. Phiếu 6079 thì ở đây không thể bắt được, vì bản thân câu nháp không sai. Phải sửa ở chỗ gán nhãn.')}</p>`)}
${da(t('Sample for Task 4', 'Lời giải mẫu Việc 4'), chu(t(`Hanh, here is 24 November with drafts (nothing was sent)

{{d_phieu}} tickets, {{d_nhap}} drafts. We only write drafts for "where is my order".
{{d_goi}} of them I would send as they are, once the driver has really been called.
Please judge ten yourself.

Good:   6069, Vy: names the old scan, promises no time.
Bad:    6071: the system says "delivered yesterday", the draft forgot to say so.
        We now stop drafts like that.

One question: {{d_goi_thua}} drafts say "I am calling the driver" although the last scan is
only hours old. Shall that sentence appear only when it is older than a day?`, `Chị Hạnh ơi, đây là ngày 24/11 có thêm câu nháp (chưa gửi câu nào)

{{d_phieu}} phiếu, {{d_nhap}} câu nháp. Chỉ soạn cho loại "đơn ở đâu".
{{d_goi}} câu em dám gửi nguyên như vậy, miễn là có người gọi tài xế thật.
Chị xem thử mười câu giúp em.

Hay:   6069, chị Vy: nói rõ lượt quét đã cũ, không hứa giờ.
Dở:    6071: hệ thống ghi "đã giao hôm qua" mà câu nháp quên nói.
       Giờ gặp câu như vậy thì máy chặn lại rồi ạ.

Một câu hỏi: {{d_goi_thua}} câu nháp viết "em đang gọi tài xế" dù lượt quét cuối mới vài
giờ. Câu này chỉ nên có khi đã quá một ngày, đúng không chị?`)))}
${bay(t('Trap — repairing the prompt after every mistake.', 'Bẫy — gặp lỗi nào cũng sửa ngay lời hỏi.'), t(
    'You find 6071 and add "always mention a delivery" to the prompt. It works, you find the next one, add a line, and after ten lines the first mistake is back. Collect the mistakes first. In Chapter 7 you change one thing and run all of them again.',
    'Bạn thấy phiếu 6071, liền thêm "luôn nói nếu đã giao" vào lời hỏi. Được. Thấy lỗi tiếp, thêm một dòng nữa, và sau mười dòng thì lỗi đầu quay lại. Hãy gom lỗi trước đã. Ở Chương 7, bạn đổi một thứ rồi chạy lại tất cả.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('your table from Task 2. Anybody can show a demo that works. "I read all {{d_nhap}} drafts of one day, found four kinds of mistakes, and here is which of them a machine can catch" is what interviewers remember.', 'cái bảng ở Việc 2. Ai cũng khoe được một bản demo chạy ngon. "Tôi đọc hết {{d_nhap}} câu nháp của một ngày, tìm ra bốn kiểu lỗi, và đây là những kiểu máy bắt được" mới là điều người phỏng vấn nhớ.')}</p>`)}
${cl('info', `<p>${t(`Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 5. Want to stream the answer or build a chat instead? That is ${cs('llm-apps', 'llm-3-1-vi-sao-streaming', 'another course')}.`, `Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 5. Muốn làm chữ hiện dần hay một khung chat thì đó là chuyện của ${cs('llm-apps', 'llm-3-1-vi-sao-streaming', 'khoá khác')}.`)}</p>`)}
${tomTat([
    t('A pipeline never loses a ticket, even when the model is silent.', 'Dây chuyền không bao giờ làm mất phiếu, kể cả khi mô hình im lặng.'),
    t('Read before you count. Count before you repair.', 'Đọc trước khi đếm. Đếm trước khi sửa.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-8-quiz', t('Chapter 5 quiz', 'Quiz Chương 5'))}.</p>`,
});
