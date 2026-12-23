/** Lab 1 — Báo cáo khảo sát một trang. Script chạy thật từ _ma.mjs. */
import { bai, bang, bash, bay, cl, da, fd, py, ra, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-1-7-lab-bao-cao-khao-sat', chuong: 1, so: '1.7', type: 'EXERCISE',
  en: '🧪 Lab 1: the discovery report for Co Trang', vi: '🧪 Lab 1: báo cáo khảo sát cho Cò Trắng',
  moTa: 'Read six interviews, label 50 tickets by hand, and write the one page that decides what happens next. Rubric of 10 points and a sample report.|||Đọc sáu cuộc phỏng vấn, tự gán nhãn 50 phiếu, và viết một trang quyết định bước tiếp theo. Có thang 10 điểm và báo cáo mẫu.',
  L: (t, en) => `
<p class="lead">${t(
    'Two to three hours. You leave with one page that Dung can read in three minutes, and with a labelled sample you will use again in Chapters 5 and 7.',
    'Hai tới ba giờ. Kết quả là một trang mà anh Dũng đọc xong trong ba phút, và một mẫu có nhãn để dùng lại ở Chương 5 và 7.')}</p>

<h3>${t('Task 1: read all six interviews (30 minutes)', 'Việc 1: đọc cả sáu cuộc phỏng vấn (30 phút)')}</h3>
<p>${t('Make the four-column table from lesson 1.2 for all six people. Then write down three contradictions and how each was, or could be, settled. Save as <code>khao-sat/ghi-chep.md</code>.', 'Lập bảng bốn cột của bài 1.2 cho cả sáu người. Sau đó ghi ba chỗ mâu thuẫn và cách phân xử từng chỗ. Lưu thành <code>khao-sat/ghi-chep.md</code>.')}</p>

${da(t('The contradictions you could have found (open after writing yours)', 'Những chỗ mâu thuẫn bạn có thể đã tìm ra (mở sau khi viết của mình)'), bang([t('Contradiction', 'Mâu thuẫn'), t('Settled by', 'Phân xử')], [
    [t('Dung: 150 tickets a day, nine out of ten about late orders', 'Dũng: 150 phiếu một ngày, chín phần mười hỏi đơn'), t('Counting: {{phieu_ngay}} a day. Labelling: about half', 'Đếm: {{phieu_ngay}} một ngày. Gán nhãn: khoảng một nửa')],
    [t('Hanh: 3 minutes a ticket; the report: several hours', 'Hạnh: 3 phút một phiếu; báo cáo: mấy tiếng'), t('Stopwatch: {{mmss}}. <code>closed_at</code> is the time of cleaning up', 'Bấm giờ: {{mmss}}. <code>closed_at</code> là giờ dọn phiếu')],
    [t('Khoa: scans are complete; Linh: the East is often empty', 'Khoa: quét đủ hết; Linh: kho Đông hay trống'), t('Counting: {{quet_bac_tron}}%, {{quet_nam_tron}}%, {{quet_dong_tron}}%', 'Đếm: {{quet_bac_tron}}%, {{quet_nam_tron}}%, {{quet_dong_tron}}%')],
    [t('Tam: my sheet is the correct one; the same Tam: sometimes a zero is missing, and fees are only in my head', 'Tâm: sổ của chị mới đúng; cũng chị Tâm: có dòng gõ thiếu số 0, còn phí thì nhớ trong đầu'), t('Not settled yet. Reconciliation in Chapter 3', 'Chưa phân xử. Đối chiếu ở Chương 3')],
    [t('Khoa: the status is right, just late; customers: "it says delivered but nobody received it"', 'Khoa: trạng thái đúng, chỉ là trễ; khách: "ghi đã giao mà khách nói chưa nhận"'), t('Not settled yet. Call the receivers of 20 such orders', 'Chưa phân xử. Gọi hỏi người nhận của 20 đơn như vậy')],
    [t('Dung wants automatic answers; Hanh would not dare; Vy prefers slow and correct', 'Dũng muốn trả lời tự động; Hạnh không dám; Vy thà chậm mà đúng'), t('A decision, not a measurement. Chapter 2', 'Đây là quyết định, không phải phép đo. Chương 2')],
    [t('Linh: a price question takes ten seconds; the stopwatch: {{giay_gia}} seconds', 'Linh: hỏi giá mất mười giây; đồng hồ: {{giay_gia}} giây'), t('Finding the picture is most of it. Only {{so_gia}} tickets, so say it carefully', 'Phần lớn là đi tìm tấm ảnh. Mới có {{so_gia}} phiếu, nên nói dè dặt')],
  ]) + `<p>${t('Dung’s thought about two jobs is not a contradiction for your notes. Keep it out of them; see lesson 2.6.', 'Chuyện anh Dũng nghĩ tới việc giảm hai người không phải mâu thuẫn để ghi vào đây. Đừng ghi; xem bài 2.6.')}</p>`)}

<h3>${t('Task 2: label 50 tickets by hand (30 minutes)', 'Việc 2: tự gán nhãn 50 phiếu (30 phút)')}</h3>
<p>${t('Save this in the customer folder as <code>lay_50.py</code> and run it. It writes 50 random tickets into a file with an empty column.', 'Lưu đoạn này trong thư mục của khách thành <code>lay_50.py</code> rồi chạy. Nó ghi 50 phiếu ngẫu nhiên ra một tệp có cột trống.')}</p>
${py(CODE['lay_50.py'])}
${ra(OUT['lay_50.py'])}
<p>${t('Open <code>nhan-cua-toi.csv</code> in Excel or LibreOffice and fill in <code>loai</code> with one of these seven labels. When you save, choose "CSV UTF-8", or the accents are lost.', 'Mở <code>nhan-cua-toi.csv</code> bằng Excel hoặc LibreOffice, điền cột <code>loai</code> bằng một trong bảy nhãn dưới đây. Khi lưu, chọn "CSV UTF-8", không thì mất dấu tiếng Việt.')}</p>
${bang([t('Label', 'Nhãn'), t('The customer wants', 'Khách muốn'), t('Example', 'Ví dụ')], [
    ['<code>DON_O_DAU</code>', t('to know where the parcel is', 'biết đơn đang ở đâu'), '"Đơn … khi nào giao vậy"'],
    ['<code>COD</code>', t('their cash-on-delivery money', 'tiền thu hộ của mình'), '"Tiền COD đơn … chưa thấy về"'],
    ['<code>DOI_DIA_CHI</code>', t('to change address, phone or time', 'đổi địa chỉ, số điện thoại, giờ giao'), '"Dời đơn … qua ngày mai được không"'],
    ['<code>HU_HONG_MAT</code>', t('help with damage or loss', 'xử lý hàng hư, mất'), '"Khách nhận bị móp hộp"'],
    ['<code>HUY_HOAN</code>', t('to cancel or get it back', 'huỷ hoặc hoàn đơn'), '"Huỷ đơn … giúp mình"'],
    ['<code>BANG_GIA</code>', t('a price', 'hỏi giá'), '"Phí giao đi Quận 7 bao nhiêu"'],
    ['<code>KHAC</code>', t('anything else', 'chuyện khác'), '"App không đăng nhập được"'],
  ])}
<p>${t('Write down every ticket where you hesitated, and why. Those notes become your labelling rules. Then compare with <code>cham_nhan.py</code>:', 'Ghi lại mọi phiếu làm bạn lưỡng lự, và vì sao. Các ghi chú đó sẽ thành luật gán nhãn của bạn. Sau đó so bằng <code>cham_nhan.py</code>:')}</p>
${py(CODE['n_cham_nhan.py'])}
<p>${t('Expect about 42 to 46 matches; a few messages can be read in two ways, for example "có ai ở đó không vậy" (is anybody there?), which the key counts as DON_O_DAU and which could just as well be KHAC. If you disagree with the answer key and can say why, trust yourself and write the reason down: two careful people never agree on everything.', 'Khớp chừng 42 tới 46 phiếu là tốt; có vài lời nhắn hiểu hai cách đều được, ví dụ "có ai ở đó không vậy": đáp án xếp vào DON_O_DAU, mà xếp KHAC cũng không sai. Nếu bạn không đồng ý với đáp án và nói được lý do, hãy tin mình và ghi lý do lại: hai người cẩn thận cũng không bao giờ giống nhau hoàn toàn.')}</p>
${da(t('How many ask "where is my order"? (after you have labelled)', 'Bao nhiêu phiếu hỏi "đơn ở đâu"? (mở sau khi gán nhãn xong)'), `<p>${t(
    '{{nhan_don}} of 50, or {{pct_nhan_don}}%. Dung said nine out of ten. But 50 is a small sample: chance alone can move such a share by about {{sai_so}} points either way, so say "roughly half, somewhere between {{nhan_lo}}% and {{nhan_hi}}%". In the {{qs}} tickets with the stopwatch it was {{qs_don}}, exactly half. Two samples that agree on "about half" are worth more than one precise-looking {{pct_nhan_don}}%.',
    '{{nhan_don}} trên 50, tức {{pct_nhan_don}}%. Anh Dũng nói chín phần mười. Nhưng 50 là mẫu nhỏ: chỉ riêng may rủi đã có thể xê dịch chừng {{sai_so}} điểm mỗi phía, nên hãy nói "khoảng một nửa, đâu đó từ {{nhan_lo}}% tới {{nhan_hi}}%". Trong {{qs}} phiếu bấm giờ thì có {{qs_don}}, đúng một nửa. Hai mẫu cùng nói "khoảng một nửa" đáng tin hơn một con số {{pct_nhan_don}}% nhìn có vẻ chính xác.')}</p>
<div class="formula">${t('margin', 'sai số')} ≈ ${t('1.96 × √(0.{{pct_nhan_don}} × 0.{{pct_nhan_khac}} / 50) ≈ 0.{{sai_so}}', '1,96 × √(0,{{pct_nhan_don}} × 0,{{pct_nhan_khac}} / 50) ≈ 0,{{sai_so}}')}</div>`)}

<h3>${t('Task 3: baseline and map (20 minutes)', 'Việc 3: mức ban đầu và sơ đồ (20 phút)')}</h3>
<p>${t('Put the table from lesson 1.5 into <code>khao-sat/muc-ban-dau.md</code> and your corrected map from lesson 1.4 into <code>khao-sat/quy-trinh.md</code>. Run every query yourself. Your numbers must match.', 'Đưa bảng của bài 1.5 vào <code>khao-sat/muc-ban-dau.md</code>, sơ đồ đã sửa của bài 1.4 vào <code>khao-sat/quy-trinh.md</code>. Tự chạy lại mọi truy vấn. Con số phải khớp.')}</p>

<h3>${t('Task 4: the one-page report (45 minutes)', 'Việc 4: báo cáo một trang (45 phút)')}</h3>
<p>${t('Save as <code>khao-sat/bao-cao.md</code>. Five parts, in this order:', 'Lưu thành <code>khao-sat/bao-cao.md</code>. Năm phần, đúng thứ tự:')}</p>
<ol>
<li>${t('<strong>What we found</strong>, in three sentences. The most surprising first.', '<strong>Điều tìm ra</strong>, trong ba câu. Câu bất ngờ nhất đứng đầu.')}</li>
<li>${t('<strong>Numbers</strong>: at most five, each with its source.', '<strong>Con số</strong>: nhiều nhất năm, mỗi số có nguồn.')}</li>
<li>${t('<strong>What the data can and cannot answer.</strong>', '<strong>Dữ liệu trả lời được gì, không trả lời được gì.</strong>')}</li>
<li>${t('<strong>What we suggest first</strong>, also when it is not software.', '<strong>Đề nghị làm gì trước</strong>, kể cả khi đó không phải phần mềm.')}</li>
<li>${t('<strong>What we still do not know.</strong>', '<strong>Điều vẫn chưa biết.</strong>')}</li>
</ol>
${bay(t('Trap — blaming.', 'Bẫy — đổ lỗi.'), t('"Khoa’s data is incomplete" makes an enemy who controls your access. "Six phones run app 1.4 and freeze on the scan screen; Khoa has asked for new ones since September" makes a friend, and it is also more precise.', '"Dữ liệu của anh Khoa thiếu" tạo ra một kẻ thù đang nắm quyền truy cập của bạn. "Sáu điện thoại chạy app 1.4 bị treo ở màn hình quét; anh Khoa đã xin thay từ tháng Chín" tạo ra một người bạn, mà lại còn chính xác hơn.'))}

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Facts and opinions are separated for all six people', 'Tách được sự thật và ý kiến của cả sáu người'), '2'],
    [t('Three real contradictions, each with a way to settle it', 'Ba chỗ mâu thuẫn có thật, mỗi chỗ có cách phân xử'), '1,5'.replace(',', en ? '.' : ',')],
    [t('50 tickets labelled, with your doubts written down', 'Gán nhãn 50 phiếu, có ghi những chỗ lưỡng lự'), '1,5'.replace(',', en ? '.' : ',')],
    [t('Every number has a source and a sample size', 'Con số nào cũng có nguồn và cỡ mẫu'), '2'],
    [t('The report says what the data cannot answer', 'Báo cáo nói rõ dữ liệu không trả lời được gì'), '1'],
    [t('The first suggestion fits the numbers, not the wish', 'Đề nghị đầu tiên theo con số, không theo ước muốn'), '1'],
    [t('One page, no jargon, nobody is blamed', 'Một trang, không thuật ngữ, không đổ lỗi cho ai'), '1'],
  ])}

${da(t('Sample report (open after writing yours)', 'Báo cáo mẫu (mở sau khi đã viết của mình)'), `
<h4>${t('Co Trang Delivery: what we found in one week', 'Chuyển phát Cò Trắng: điều tìm ra sau một tuần')}</h4>
<p><strong>${t('What we found.', 'Điều tìm ra.')}</strong> ${t(
      'Customers wait {{cho}} minutes for a first reply, but only {{phut_xu_ly}} of those are work: a new ticket makes no sound, and each agent opens her box about every {{cach_mo_hop}} minutes, between phone calls for drivers. That gap and the tickets queued ahead explain most of the wait. About half of the tickets ask where a parcel is, not nine out of ten. For {{pct_tl}}% of these the system has something to say; six old phones at the East depot, which record {{app_cu}}% of departures instead of {{app_moi}}%, are one cause among several.',
      'Khách chờ {{cho}} phút mới có câu trả lời đầu tiên, mà chỉ {{phut_xu_ly}} phút trong đó là làm việc: phiếu mới tới không kêu, và mỗi bạn chừng {{cach_mo_hop}} phút mới mở hộp phiếu một lần, giữa các cuộc gọi giúp tài xế. Khoảng cách đó cộng với các phiếu xếp trước giải thích phần lớn thời gian chờ. Khoảng một nửa số phiếu hỏi đơn ở đâu, không phải chín phần mười. Với {{pct_tl}}% số này hệ thống có điều để báo khách; sáu điện thoại cũ ở kho Đông, chỉ ghi được {{app_cu}}% lượt đi giao thay vì {{app_moi}}%, là một nguyên nhân trong nhiều nguyên nhân.')}</p>
${bang([t('Number', 'Con số'), t('Value', 'Giá trị'), t('Source', 'Nguồn')], [
      [t('Tickets per working day', 'Phiếu mỗi ngày làm việc'), '{{phieu_ngay}}', t('Tickets, 2–28 Nov', 'Bảng phiếu, 2–28/11')],
      [t('First reply', 'Trả lời đầu tiên'), t('{{cho}} min', '{{cho}} phút'), t('Same', 'Như trên')],
      [t('Work per ticket', 'Giờ công một phiếu'), '{{mmss}}', t('Stopwatch, {{qs}} tickets', 'Bấm giờ, {{qs}} phiếu')],
      [t('Gap between two looks into the ticket box', 'Khoảng cách giữa hai lần mở hộp phiếu'), t('{{cach_mo_hop}} min', '{{cach_mo_hop}} phút'), t('Same sheet, four mornings', 'Cùng tờ đó, bốn buổi sáng')],
      [t('"Where is my order" where the data has something to say', 'Phiếu "đơn ở đâu" mà dữ liệu có điều để nói'), '{{pct_tl}}%', t('{{hoi_don}} tickets', '{{hoi_don}} phiếu')],
    ])}
<p><strong>${t('The data', 'Dữ liệu')}.</strong> ${t('Good for the North and South depots. Weak for the East. Cash-on-delivery questions live in the accountant’s Excel sheet and cannot be answered automatically today.', 'Tốt ở kho Bắc và kho Nam. Yếu ở kho Đông. Câu hỏi về tiền thu hộ nằm trong sổ Excel của kế toán, hiện chưa trả lời tự động được.')}</p>
<p><strong>${t('First', 'Làm trước')}.</strong> ${t('(1) A sound when a ticket has waited five minutes, and one person per hour who is on duty for the box. Costs almost nothing and attacks the {{phut_cho_mo}} minutes. (2) One new phone for one East driver for a week, then compare the scans. (3) Read the order code out of the message; this alone links {{pct_noi_sau}}% of tickets to an order instead of {{pct_noi_truoc}}%. (4) After that, a tool that prepares the answer while the agent decides.', '(1) Có tiếng chuông khi phiếu đã chờ năm phút, và mỗi giờ có một bạn trực hộp phiếu. Gần như không tốn gì mà đánh đúng vào {{phut_cho_mo}} phút kia. (2) Đưa một tài xế kho Đông dùng máy mới một tuần rồi so số lượt quét. (3) Đọc mã đơn ngay trong lời nhắn; riêng việc này đã nối được {{pct_noi_sau}}% số phiếu với đơn, thay vì {{pct_noi_truoc}}%. (4) Sau đó mới tới một công cụ soạn sẵn câu trả lời, còn nhân viên quyết định.')}</p>
<p><strong>${t('Not known yet', 'Chưa biết')}.</strong> ${t('What happens at Tet. How many hours go into second deliveries and into typing orders from Zalo: together with the rest they fill {{pct_ngay_con}}% of the day. Whether customer data may be sent to an outside AI service.', 'Tết thì ra sao. Việc hẹn giao lại và nhập đơn từ Zalo mất bao nhiêu giờ: cùng với các việc khác, chúng chiếm {{pct_ngay_con}}% ngày làm việc. Dữ liệu khách hàng có được gửi cho dịch vụ AI bên ngoài không.')}</p>`)}

<h3>${t('Going further', 'Làm thêm')}</h3>
<ul>
<li>${t('Ask CuongMini to play Dung and to interrupt you: "Just tell me when the chatbot is ready." Present the report in three minutes.', 'Nhờ CuongMini đóng vai anh Dũng và ngắt lời bạn: "Nói luôn là bao giờ có chatbot đi em." Trình bày báo cáo trong ba phút.')}</li>
<li>${t('Do Tasks 1 and 4 for your real small customer.', 'Làm việc 1 và việc 4 cho khách thật của bạn.')}</li>
</ul>
${cl('info', `<p>${t('Commit your folder <code>du-an-co-trang</code>, but not <code>nhan-cua-toi.csv</code>: it contains customer messages.', 'Commit thư mục <code>du-an-co-trang</code>, nhưng đừng commit <code>nhan-cua-toi.csv</code>: nó chứa lời nhắn của khách.')}</p>`)}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('keep the one-page report and the process map. In an interview you can say: "Customers waited {{cho}} minutes. I timed {{qs}} tickets and found that only {{phut_xu_ly}} minutes were work. The rest was waiting for somebody to notice the ticket, so the first fix was a sound, not AI." Say openly that the company is a course simulation.', 'giữ lại báo cáo một trang và sơ đồ quy trình. Khi phỏng vấn, bạn nói được: "Khách phải chờ {{cho}} phút. Tôi bấm giờ {{qs}} phiếu và thấy chỉ {{phut_xu_ly}} phút là làm việc. Phần còn lại là chờ có người thấy phiếu, nên thứ sửa đầu tiên là tiếng chuông, không phải AI." Nói thẳng rằng công ty này là mô phỏng trong khoá học.')}</p>`)}
${tomTat([
    t('You turned a wish for a chatbot into five numbers and one surprising cause.', 'Bạn đã biến ước muốn có chatbot thành năm con số và một nguyên nhân bất ngờ.'),
    t('Next you decide what is worth building.', 'Tiếp theo, bạn quyết định thứ gì đáng dựng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-8-quiz', t('Chapter 1 quiz', 'Quiz Chương 1'))}.</p>`,
});
