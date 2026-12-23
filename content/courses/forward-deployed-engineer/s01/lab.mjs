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

<h3>${t('Task 2: label 50 tickets by hand (30 minutes)', 'Việc 2: tự gán nhãn 50 phiếu (30 phút)')}</h3>
<p>${t('Save this in the customer folder as <code>lay_50.py</code> and run it. It writes 50 random tickets into a file with an empty column.', 'Lưu đoạn này trong thư mục của khách thành <code>lay_50.py</code> rồi chạy. Nó ghi 50 phiếu ngẫu nhiên ra một tệp có cột trống.')}</p>
${py(CODE['lay_50.py'])}
${ra(OUT['lay_50.py'])}
<p>${t('Open <code>nhan-cua-toi.csv</code> in Excel or LibreOffice and fill in <code>loai</code> with one of these seven labels. Save as CSV again.', 'Mở <code>nhan-cua-toi.csv</code> bằng Excel hoặc LibreOffice, điền cột <code>loai</code> bằng một trong bảy nhãn dưới đây. Lưu lại đúng dạng CSV.')}</p>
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
<p>${t('Expect about 42 to 46 matches; a few messages can be read in two ways. If you disagree with the answer key and can say why, trust yourself and write the reason down: two careful people never agree on everything.', 'Khớp chừng 42 tới 46 phiếu là tốt; có vài lời nhắn hiểu hai cách đều được. Nếu bạn không đồng ý với đáp án và nói được lý do, hãy tin mình và ghi lý do lại: hai người cẩn thận cũng không bao giờ giống nhau hoàn toàn.')}</p>
${da(t('How many ask "where is my order"? (after you have labelled)', 'Bao nhiêu phiếu hỏi "đơn ở đâu"? (mở sau khi gán nhãn xong)'), `<p>${t(
    '28 of 50, or 56%. Dung said nine out of ten. But 50 is a small sample: chance alone can move such a share by about 14 points either way, so say "roughly half, somewhere between 42% and 70%". In the 40 tickets with the stopwatch it was 20, exactly half. Two samples that agree on "about half" are worth more than one precise-looking 56%.',
    '28 trên 50, tức 56%. Anh Dũng nói chín phần mười. Nhưng 50 là mẫu nhỏ: chỉ riêng may rủi đã có thể xê dịch chừng 14 điểm mỗi phía, nên hãy nói "khoảng một nửa, đâu đó từ 42% tới 70%". Trong 40 phiếu bấm giờ thì có 20, đúng một nửa. Hai mẫu cùng nói "khoảng một nửa" đáng tin hơn một con số 56% nhìn có vẻ chính xác.')}</p>
<div class="formula">${t('margin', 'sai số')} ≈ ${t('1.96 × √(0.56 × 0.44 / 50) ≈ 0.14', '1,96 × √(0,56 × 0,44 / 50) ≈ 0,14')}</div>`)}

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
<h4>${t('Co Trang Delivery: what we found in five days', 'Chuyển phát Cò Trắng: điều tìm ra sau năm ngày')}</h4>
<p><strong>${t('What we found.', 'Điều tìm ra.')}</strong> ${t(
      'Six old phones at the East depot leave customers without an answer: with app 1.4 only 28% of orders have a "driver is on the way" scan, against 85–87% elsewhere. Customers wait 37 minutes for a first reply, although replying fills only about 14% of the team’s day. About half of the tickets ask where a parcel is, not nine out of ten.',
      'Sáu điện thoại cũ ở kho Đông làm khách không có câu trả lời: với app 1.4, chỉ 28% số đơn có lượt quét "tài xế đang đi giao", nơi khác là 85–87%. Khách chờ 37 phút mới có câu trả lời đầu tiên, dù việc trả lời chỉ chiếm chừng 14% ngày làm việc của nhóm. Khoảng một nửa số phiếu hỏi đơn ở đâu, không phải chín phần mười.')}</p>
${bang([t('Number', 'Con số'), t('Value', 'Giá trị'), t('Source', 'Nguồn')], [
      [t('Tickets per working day', 'Phiếu mỗi ngày làm việc'), '54', t('Tickets, 2–28 Nov', 'Bảng phiếu, 2–28/11')],
      [t('First reply', 'Trả lời đầu tiên'), t('36.7 min', '36,7 phút'), t('Same', 'Như trên')],
      [t('Work per ticket', 'Giờ công một phiếu'), '4:48', t('Stopwatch, 40 tickets', 'Bấm giờ, 40 phiếu')],
      [t('Work per ticket with a phone call', 'Riêng phiếu phải gọi điện'), t('about 7 min', 'chừng 7 phút'), t('14 of those 40', '14 trong 40 phiếu đó')],
      [t('"Where is my order" that the data can answer', 'Phiếu "đơn ở đâu" mà dữ liệu trả lời được'), '51%', t('338 tickets', '338 phiếu')],
    ])}
<p><strong>${t('The data', 'Dữ liệu')}.</strong> ${t('Good for the North and South depots. Weak for the East. Cash-on-delivery questions live in the accountant’s Excel sheet and cannot be answered automatically today.', 'Tốt ở kho Bắc và kho Nam. Yếu ở kho Đông. Câu hỏi về tiền thu hộ nằm trong sổ Excel của kế toán, hiện chưa trả lời tự động được.')}</p>
<p><strong>${t('First', 'Làm trước')}.</strong> ${t('(1) Give one East driver a new phone for one week and compare the scans. (2) Read the order code out of the message; this alone links 77% of tickets to an order instead of 55%. (3) After that, a tool that prepares the answer while the agent decides.', '(1) Đưa một tài xế kho Đông dùng điện thoại mới một tuần rồi so số lượt quét. (2) Đọc mã đơn ngay trong lời nhắn; riêng việc này đã nối được 77% số phiếu với đơn, thay vì 55%. (3) Sau đó mới tới một công cụ soạn sẵn câu trả lời, còn nhân viên quyết định.')}</p>
<p><strong>${t('Not known yet', 'Chưa biết')}.</strong> ${t('What happens at Tet. What the team does in the other 86% of the day; Hanh mentions second deliveries and typing orders from Zalo. Whether customer data may be sent to an outside AI service.', 'Tết thì ra sao. 86% còn lại trong ngày nhóm làm gì; chị Hạnh nhắc tới việc hẹn giao lại và nhập đơn từ Zalo. Dữ liệu khách hàng có được gửi cho dịch vụ AI bên ngoài không.')}</p>`)}

<h3>${t('Going further', 'Làm thêm')}</h3>
<ul>
<li>${t('Ask CuongMini to play Dung and to interrupt you: "Just tell me when the chatbot is ready." Present the report in three minutes.', 'Nhờ CuongMini đóng vai anh Dũng và ngắt lời bạn: "Nói luôn là bao giờ có chatbot đi em." Trình bày báo cáo trong ba phút.')}</li>
<li>${t('Do Tasks 1 and 4 for your real small customer.', 'Làm việc 1 và việc 4 cho khách thật của bạn.')}</li>
</ul>
${cl('info', `<p>${t('Commit your folder <code>du-an-co-trang</code>, but not <code>nhan-cua-toi.csv</code>: it contains customer messages.', 'Commit thư mục <code>du-an-co-trang</code>, nhưng đừng commit <code>nhan-cua-toi.csv</code>: nó chứa lời nhắn của khách.')}</p>`)}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('keep the one-page report and the process map. In an interview you can say: "I measured 40 tickets with a stopwatch, then found that six old phones record 28% of their deliveries while the new ones record 85.5%." Say openly that the company is a course simulation.', 'giữ lại báo cáo một trang và sơ đồ quy trình. Khi phỏng vấn, bạn nói được: "Tôi bấm giờ 40 phiếu, rồi phát hiện sáu điện thoại cũ chỉ ghi được 28% lượt giao, còn máy mới ghi được 85,5%." Nói thẳng rằng công ty này là mô phỏng trong khoá học.')}</p>`)}
${tomTat([
    t('You turned a wish for a chatbot into five numbers and one surprising cause.', 'Bạn đã biến ước muốn có chatbot thành năm con số và một nguyên nhân bất ngờ.'),
    t('Next you decide what is worth building.', 'Tiếp theo, bạn quyết định thứ gì đáng dựng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-8-quiz', t('Chapter 1 quiz', 'Quiz Chương 1'))}.</p>`,
});
