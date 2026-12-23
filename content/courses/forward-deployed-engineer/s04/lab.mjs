/** Lab 4 — đồng bộ phiếu thu sang phần mềm kế toán giả: dò, gửi qua hàng đợi, giết giữa chừng, chứng minh bằng con số. */
import { bai, bang, bash, bay, chu, cl, da, fd, py, ra, tomTat, TAI } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-9-lab-noi-erp', chuong: 4, so: '4.9', type: 'EXERCISE',
  en: '🧪 Lab 4: connect to Co Trang’s accounting system', vi: '🧪 Lab 4: nối vào phần mềm kế toán của Cò Trắng',
  moTa: 'Software that is slow, fails and accepts duplicates. Send two days of receipts, kill your own program halfway, and prove to Ms Tam that every dong is right.|||Một phần mềm vừa chậm, vừa lỗi, vừa nhận trùng. Gửi phiếu thu của hai ngày, tự tay giết chương trình giữa chừng, và chứng minh với chị Tâm rằng đúng từng đồng.',
  L: (t, en) => `
<p class="lead">${t('About three hours. You need two terminal windows, <code>sach.db</code> from Lab 3 and the programs of this chapter. Everything runs on your machine, so you may break it as often as you like.', 'Chừng ba giờ. Cần hai cửa sổ terminal, <code>sach.db</code> của Lab 3 và các chương trình của chương này. Mọi thứ chạy trên máy bạn, nên cứ làm hỏng bao nhiêu lần tuỳ thích.')}</p>
<p>${t(`Software and manual are in <code>ke-toan/</code> of the <a href="${TAI}">customer folder</a>.`, `Phần mềm và tài liệu nằm ở <code>ke-toan/</code> trong <a href="${TAI}">bộ hồ sơ khách</a>.`)}</p>

<h3>${t('Task 1: the honest manual (25 minutes)', 'Việc 1: bản tài liệu nói thật (25 phút)')}</h3>
<p>${t('Write <code>tich-hop/API-THAT.md</code> in your project folder: one page that replaces the manual from 2016. For creating, listing and events: the real request, the real answer, and which errors may be repeated. Every line must come from a call you made. Add at least one thing that lesson 4.1 did not show, for example how the list behaves when there are more than 20 receipts.', 'Viết <code>tich-hop/API-THAT.md</code> trong thư mục dự án: một trang thay cho tài liệu 2016. Với việc tạo phiếu, xem danh sách và sự kiện: yêu cầu thật, câu trả lời thật, và lỗi nào được thử lại. Dòng nào cũng phải từ một lần gọi của chính bạn. Thêm ít nhất một điều bài 4.1 chưa nói, ví dụ danh sách ra sao khi có hơn 20 phiếu.')}</p>

<h3>${t('Task 2: two days through the queue (60 minutes)', 'Việc 2: hai ngày đi qua hàng đợi (60 phút)')}</h3>
<p>${t('Write <code>dong_bo.py</code>. It takes the delivered cash orders of the South depot from 19 and 20 November, puts them into the queue and works until nothing is waiting. Rules:', 'Viết <code>dong_bo.py</code>. Nó lấy các đơn đã giao có thu tiền của kho Nam trong ngày 19 và 20/11, cho vào hàng đợi, rồi làm tới khi không còn việc nào chờ. Luật:')}</p>
<ul>
<li>${t('It reads only <code>sach.db</code>. The customer’s database is not touched.', 'Chỉ đọc <code>sach.db</code>. Không đụng vào CSDL của khách.')}</li>
<li>${t('If the accounting software does not answer, it stops after three tries and leaves everything waiting. A wrong key stops it at once.', 'Phần mềm kế toán không trả lời thì sau ba lần nó dừng, mọi việc vẫn nằm chờ. Sai khoá thì dừng ngay.')}</li>
<li>${t('It may be started at any time, as often as you like, and never creates a second receipt.', 'Chạy lúc nào, bao nhiêu lần cũng được, và không bao giờ tạo phiếu thứ hai.')}</li>
<li>${t('It ends with a comparison: what should be there, what is there. Read the receipts back from the accounting software. Do not ask your own queue.', 'Kết thúc bằng một phép so: đáng lẽ có gì, thực tế có gì. Đọc lại phiếu thu từ phần mềm kế toán. Đừng hỏi hàng đợi của chính bạn.')}</li>
</ul>

<h3>${t('Task 3: pull the plug (30 minutes)', 'Việc 3: rút phích cắm (30 phút)')}</h3>
<p>${t('Restart the accounting software and delete your queue file, so that you begin with empty books. Start the sync, press Ctrl+C in the middle, look at the queue, start it again. Then a third time, although nothing is left to do. The comparison must be perfect after the second and the third run.', 'Khởi động lại phần mềm kế toán và xoá tệp hàng đợi, để bắt đầu với sổ trống. Chạy đồng bộ, bấm Ctrl+C giữa chừng, xem hàng đợi, rồi chạy lại. Rồi chạy lần thứ ba dù chẳng còn việc gì. Sau lần hai và lần ba, phép so phải khớp hoàn toàn.')}</p>
<p>${t('Then the other direction. Stop <em>the accounting software</em> first, delete the queue file and run the sync twice within two minutes. Nothing may turn into "failed". Now switch the software on and run the sync once more: everything arrives.', 'Rồi tới chiều ngược lại. Tắt <em>phần mềm kế toán</em> trước, xoá tệp hàng đợi, và chạy đồng bộ hai lần trong vòng hai phút. Không việc nào được thành "hỏng". Giờ bật phần mềm lên và chạy đồng bộ thêm lần nữa: mọi phiếu đều tới nơi.')}</p>

<h3>${t('Task 4: when "done" is a lie (25 minutes)', 'Việc 4: khi "xong" là nói dối (25 phút)')}</h3>
<p>${t('Now restart <em>only</em> the accounting software. Its memory is empty, as if IT had restored a backup from last week. Leave your queue file where it is and run the sync. What does the queue say, and what does the comparison say? Write three lines: how would Tam find out without your comparison, and what should your program do?', 'Giờ <em>chỉ</em> khởi động lại phần mềm kế toán. Bộ nhớ của nó trống, như thể IT vừa phục hồi bản sao lưu tuần trước. Để nguyên tệp hàng đợi rồi chạy đồng bộ. Hàng đợi nói gì, phép so nói gì? Viết ba dòng: không có phép so thì chị Tâm biết bằng cách nào, và chương trình của bạn nên làm gì?')}</p>

<h3>${t('Task 5: half a page for Ms Tam (30 minutes)', 'Việc 5: nửa trang cho chị Tâm (30 phút)')}</h3>
<p>${t('She will not read code. Give her four numbers (receipts, sum in the system, sum in accounting, difference), the list of receipts that need her, the sentence "The program never changes or deletes a receipt", and the days on which it does not run. Read it aloud. More than one minute is too long.', 'Chị sẽ không đọc code. Đưa chị bốn con số (số phiếu, tổng bên hệ thống, tổng bên kế toán, phần lệch), danh sách phiếu cần chị xem, câu "Chương trình không bao giờ sửa hay xoá phiếu", và những ngày nó không chạy. Đọc to lên. Quá một phút là dài.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('The honest manual: every statement comes from a call, with at least one new finding', 'Tài liệu nói thật: câu nào cũng từ một lần gọi, có ít nhất một phát hiện mới'), '2'],
    [t('Both days arrive completely, the comparison reads the other side', 'Đủ cả hai ngày, phép so đọc từ phía bên kia'), '2'],
    [t('Your program killed, or the other side switched off: no receipt missing, none twice', 'Chương trình bị giết, hoặc bên kia bị tắt: không thiếu phiếu nào, không phiếu nào hai lần'), '2'],
    [t('Refused receipts keep their reason and reach a person', 'Phiếu bị từ chối còn nguyên lý do và tới tay người'), '1'],
    [t('Task 4 is explained correctly', 'Giải thích đúng việc 4'), '1'],
    [t('Tam’s half page is understandable in one minute', 'Nửa trang của chị Tâm hiểu được trong một phút'), '1'],
    [t('No key in the code; it comes from an environment variable', 'Không có khoá trong code; khoá lấy từ biến môi trường'), '1'],
  ])}
${da(t('Sample for Tasks 2 and 3 (open after your own)', 'Lời giải mẫu Việc 2 và 3 (mở sau khi tự làm)'), `<p>${t('It builds on <code>hang_doi.py</code>, <code>gui_an_toan.py</code> and <code>doi_chieu.py</code>. The first call pretends that the power fails after 50 attempts.', 'Nó đứng trên <code>hang_doi.py</code>, <code>gui_an_toan.py</code> và <code>doi_chieu.py</code>. Lần gọi đầu giả vờ mất điện sau 50 lượt làm.')}</p>
${py(CODE['dong_bo.py'])}
${ra(OUT['dong_bo.py'])}
${en ? '<p class="ghi-chu">First line: the power fails halfway, {{db_xong1}} done (xong), {{db_cho1}} waiting (cho). Second line: started again, {{db_don}} done. Then the groups from lesson 3.5: all {{db_don}} equal, nothing else.</p>' : ''}
<p>${t('50 attempts gave only {{db_xong1}} receipts, because some were answered with 503 or too late and went back into the list. In the end {{db_don}} of {{db_don}} match.', '50 lượt làm mới được {{db_xong1}} phiếu, vì có lượt gặp 503 hoặc trả lời quá trễ nên quay lại danh sách. Cuối cùng khớp {{db_don}} trên {{db_don}}.')}</p>`)}
${da(t('Sample for Task 4', 'Lời giải mẫu Việc 4'), `${ra(OUT.dong_bo_lech)}
<p>${t('The queue proudly reports {{db_don}} done. The books are empty: all {{db_don}} lie in the last group, "delivered in the system but not in the sheet". This is not invented for the exercise. It happened to us while building this lab, and only the comparison noticed it. Tam would have found out at the end of the month.', 'Hàng đợi tự hào báo {{db_don}} việc đã xong. Sổ thì trống: cả {{db_don}} nằm ở nhóm cuối, "hệ thống đã giao, sổ không có". Chuyện này không phải bịa ra để làm đề. Nó xảy ra thật khi bọn mình dựng lab này, và chỉ có phép so phát hiện. Còn chị Tâm thì cuối tháng mới biết.')}</p>
<p>${t('What to do: not repair silently. {{db_don}} missing receipts on one day is not a hiccup, it is an event. Stop, tell Khoa and Tam, and send again only after they have said what happened. A good threshold: up to three missing receipts go to the list, more than three stop the program.', 'Nên làm gì: đừng lặng lẽ sửa. Một ngày mà mất {{db_don}} phiếu thì không phải trục trặc vặt, đó là sự cố. Dừng lại, báo anh Khoa và chị Tâm, họ nói rõ chuyện gì xảy ra rồi mới gửi lại. Một ngưỡng hợp lý: thiếu tới ba phiếu thì đưa vào danh sách, hơn ba phiếu thì chương trình dừng.')}</p>`)}
${da(t('Sample for Task 5', 'Lời giải mẫu Việc 5'), chu(t(`Receipts 19 and 20 November, South depot

Receipts: {{db_don}}. System: {{db_tien}} dong. Accounting: {{db_tien}} dong.
Difference: 0.
Needs you: nothing on these two days.

The program never changes or deletes a receipt. It does not run from the 1st to
the 5th, while you close the month. If the difference is not 0, it stops and
writes to you and Khoa.`, `Phiếu thu ngày 19 và 20/11, kho Nam

Số phiếu: {{db_don}}. Hệ thống: {{db_tien}} đồng. Kế toán: {{db_tien}} đồng.
Lệch: 0.
Cần chị xem: hai ngày này không có gì.

Chương trình không bao giờ sửa hay xoá phiếu. Từ mùng 1 tới mùng 5, lúc chị chốt
sổ, nó không chạy. Phần lệch khác 0 thì nó dừng và nhắn cho chị với anh Khoa.`)))}
${bay(t('Trap — asking yourself whether you did well.', 'Bẫy — tự hỏi mình làm có tốt không.'), t(
    'Many syncs report success by counting their own successes. That is a pupil who marks his own test. Always read back from the other side, with a different question than the one you wrote with.',
    'Nhiều bộ đồng bộ báo thành công bằng cách đếm thành công của chính nó. Như học sinh tự chấm bài mình. Hãy luôn đọc lại từ phía bên kia, bằng một câu hỏi khác với câu lúc ghi.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('"Connected a legacy accounting API with a wrong manual, no idempotency and random timeouts. A naive retry created {{gui_tho}} receipts instead of {{gui_can}}. Mine survived a crash and matched {{db_don}} of {{db_don}}, verified by reading back." Keep the honest manual next to it: it shows how you work.', '"Nối một API kế toán đời cũ, tài liệu sai, không chống trùng, hay hết giờ chờ. Thử lại kiểu ngây thơ tạo ra {{gui_tho}} phiếu thay vì {{gui_can}}. Bản của tôi bị giết giữa chừng vẫn khớp {{db_don}} trên {{db_don}}, kiểm bằng cách đọc lại từ phía kia." Để kèm bản tài liệu nói thật: nó cho thấy cách bạn làm việc.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, modules 4.2, 4.3 and 4.4.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, phần 4.2, 4.3 và 4.4.')}</p>`)}
${tomTat([
    t('A sync is finished when it survives being killed.', 'Bộ đồng bộ chỉ xong khi nó sống sót qua việc bị giết.'),
    t('Proof comes from the other side.', 'Bằng chứng phải lấy từ phía bên kia.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-10-quiz', t('Chapter 4 quiz', 'Quiz Chương 4'))}.</p>`,
});
