/** Lab 8 — cài vào thư mục trống lúc tắt mạng, theo đúng sổ tay của mình; ba cú hỏng có chủ ý; khôi phục có bấm giờ; người khác làm thử. */
import { bai, bang, bash, bay, cl, da, fd, ma, ra, TAI, tomTat } from '../_chung.mjs';
import { OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-9-lab-trien-khai', chuong: 8, so: '8.9', type: 'EXERCISE',
  en: '🧪 Lab 8: deploy, break it, bring it back', vi: '🧪 Lab 8: triển khai, làm hỏng, dựng lại',
  moTa: 'Install with the network off, from one file and your own page. Then break it three times on purpose and stop the clock.|||Cài lúc đã tắt mạng, từ một tệp duy nhất và trang giấy của chính bạn. Rồi cố ý làm hỏng ba lần, có bấm giờ.',
  L: (t, en) => `
<p class="lead">${t('About four hours. At the end you own a package, an installer, a runbook and four times on paper. This is the part of the job that most portfolios do not show at all.', 'Chừng bốn giờ. Làm xong, bạn có một gói cài, một chương trình cài, một cuốn sổ tay và bốn con số bấm giờ. Đây là phần việc mà hầu hết hồ sơ xin việc không hề có.')}</p>
<p>${t(`Needed: all files of Chapters 5 to 8 in your working folder, and the <a href="${TAI}">customer folder</a>. A second computer is best for Task 1. If you have none, an empty folder with the network switched off is a fair replacement.`, `Cần có: mọi tệp của Chương 5 tới 8 trong thư mục làm việc, và <a href="${TAI}">bộ hồ sơ khách</a>. Việc 1 mà có máy thứ hai thì tốt nhất. Không có thì dùng một thư mục trống và tắt mạng, cũng được.`)}</p>
${cl('warn', `<p>${t('Break only copies. Everything in this lab happens in the folder <code>tro-ly</code>, and the page listens only on your own machine.', 'Chỉ làm hỏng bản sao. Mọi thứ trong lab này nằm gọn trong thư mục <code>tro-ly</code>, và trang chỉ nghe trên chính máy bạn.')}</p>`)}

<h3>${t('Task 1: install without a network (70 minutes)', 'Việc 1: cài lúc không có mạng (70 phút)')}</h3>
<p>${t('Pack version 1.0. Read the sixteen characters aloud to somebody, or into a voice message. Put exactly four things into the empty folder: the zip, <code>cai_dat.py</code>, <code>van_hanh.py</code> and the runbook. Switch the network off. Now install, with the characters from the voice message, not from the screen.', 'Đóng gói bản 1.0. Đọc mười sáu chữ đó cho một người nghe, hoặc ghi vào tin nhắn thoại. Đặt đúng bốn thứ vào thư mục trống: tệp zip, <code>cai_dat.py</code>, <code>van_hanh.py</code> và sổ tay. Tắt mạng. Giờ thì cài, dùng mười sáu chữ nghe từ tin nhắn thoại, không nhìn màn hình.')}</p>
<p>${t('The database of the customer is not in your package, that is right. Give the practice server one, cut at 10:36, and prepare the day:', 'CSDL của khách không nằm trong gói, và như vậy là đúng. Hãy đưa cho máy tập một bản, cắt ở 10:36, rồi chuẩn bị dữ liệu trong ngày:')}</p>
${bash(`python3 cat_csdl.py "2026-11-24 10:36:00" tro-ly/du-lieu/cotrang.db
cd tro-ly
python3 van_hanh.py nap
python3 van_hanh.py bat
python3 van_hanh.py trang-thai`)}
<p>${t('Time 1: from the empty folder to "Đã bật bản 1.0".', 'Bấm giờ 1: từ thư mục trống tới lúc thấy "Đã bật bản 1.0".')}</p>

<h3>${t('Task 2: break it three times (80 minutes)', 'Việc 2: làm hỏng ba lần (80 phút)')}</h3>
<p>${t('Before each one: back up, write down what you expect to see, start the watch. Repair with the runbook only. If the page does not help, repair the page.', 'Trước mỗi lần: sao lưu, ghi ra bạn đoán sẽ thấy gì, bấm giờ. Chỉ chữa bằng sổ tay. Trang giấy không giúp được thì sửa trang giấy.')}</p>
<p><strong>${t('A. The power is gone.', 'A. Mất điện.')}</strong> ${t('Kill the page without warning, then bring it back:', 'Giết trang không báo trước, rồi dựng lại:')}</p>
${bash('kill -9 $(cat trang.pid)')}
<p>${t('Then run <code>thu_mat_dien.py</code> of lesson 8.7 and write one sentence: why was "copied without an error" not enough?', 'Rồi chạy <code>thu_mat_dien.py</code> của bài 8.7 và viết một câu: vì sao "chép không lỗi" vẫn chưa đủ?')}</p>
<p><strong>${t('B. The database is damaged.', 'B. CSDL bị hỏng.')}</strong> ${t('Switch the page off, answer nothing else, overwrite 6,000 bytes, switch it on:', 'Tắt trang, đừng làm gì khác, ghi đè 6.000 byte, rồi bật lại:')}</p>
${bash(`python3 van_hanh.py tat
python3 -c "f = open('du-lieu/duyet.db', 'r+b'); f.seek(100); f.write(b'x' * 6000); f.close()"
python3 van_hanh.py bat`)}
<p><strong>${t('C. The new version is bad.', 'C. Bản mới bị tệ.')}</strong> ${t('Build your own version 1.1 with the changes of lesson 8.4, install it with a change request, and do not create <code>bac.json</code>. Linh sees no drafts any more, and the program says nothing about it. Go back to 1.0, and type <code>lui</code> a second time, as people do. Then do it again, properly.', 'Tự dựng bản 1.1 với các chỗ sửa ở bài 8.4, cài nó kèm phiếu thay đổi, và cố ý không tạo <code>bac.json</code>. Linh không còn thấy câu nháp nào, và chương trình không nói gì về chuyện đó. Lùi về 1.0, và gõ <code>lui</code> thêm lần nữa, như người ta vẫn hay làm. Rồi làm lại cho đúng.')}</p>
<p>${t('Times 2 to 4: from "it is broken" to "Linh can answer a ticket".', 'Bấm giờ 2 tới 4: từ lúc "hỏng rồi" tới lúc "Linh trả lời được một phiếu".')}</p>

<h3>${t('Task 3: the Monday (40 minutes)', 'Việc 3: ngày thứ Hai đó (40 phút)')}</h3>
<p>${t('Play the incident yourself. The page must take the moment 09:40 in Vietnam and run on a machine that thinks in UTC (on Windows, change the time zone of the machine instead, we have not tested that):', 'Tự diễn lại sự cố. Trang phải lấy đúng khoảnh khắc 09:40 ở Việt Nam, và chạy trên một máy nghĩ theo giờ UTC (trên Windows thì đổi múi giờ của máy, cách này bọn mình chưa thử):')}</p>
${bash(`python3 van_hanh.py tat
TZ=UTC GIO_DAU=2026-11-24T09:40:00+07:00 python3 van_hanh.py bat`)}
<p>${t('Open the page: what does it say at the top, and how many tickets? Then build version 1.2 as in lesson 8.8, bring it in through the gate, and start it with the same two settings. Write the three messages to Dung with the times of your own watch.', 'Mở trang: trên cùng ghi mấy giờ, và có bao nhiêu phiếu? Rồi dựng bản 1.2 như bài 8.8, đưa nó vào qua cửa, và bật lại với đúng hai thiết lập đó. Viết ba tin nhắn cho anh Dũng, dùng giờ trên đồng hồ của chính bạn.')}</p>

<h3>${t('Task 4: somebody else (40 minutes)', 'Việc 4: một người khác (40 phút)')}</h3>
<p>${t('Give your runbook to a person who has never seen the project. Break the database as in 2B before he or she comes in. Say nothing. Write down every stop. Then repair the page and run <code>thu_so_tay.py</code> until it finds nothing.', 'Đưa sổ tay cho một người chưa từng thấy dự án. Làm hỏng CSDL như 2B trước khi người đó vào. Không nói gì. Ghi lại mọi chỗ dừng. Rồi sửa trang giấy, và chạy <code>thu_so_tay.py</code> tới khi nó không tìm ra gì nữa.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Installed with the network off, a wrong code was refused first', 'Cài được lúc tắt mạng, và đã thử một mã sai để thấy nó từ chối'), '2'],
    [t('No file with customer data in the package, shown with <code>tim_con_sot.py</code>', 'Trong gói không có tệp nào chứa dữ liệu khách, chứng minh bằng <code>tim_con_sot.py</code>'), '1'],
    [t('Three failures, each with a guess before and a time after', 'Ba cú hỏng, mỗi cú có lời đoán trước và số phút sau'), '3'],
    [t('Change request that a stranger can act on', 'Phiếu thay đổi mà người lạ cầm là làm được'), '1'],
    [t('Three messages, none of them names a guilty person', 'Ba tin nhắn, không tin nào nêu tên người có lỗi'), '1'],
    [t('Runbook used by somebody else, with the list of repairs', 'Sổ tay đã được người khác dùng, kèm danh sách chỗ đã sửa'), '2'],
  ])}
${da(t('What the search says about the package', 'Tìm trong gói thì thấy gì'), `${ra(OUT['8_goi_sach'])}
${en ? '<p class="ghi-chu">Two files are reported with things that look like phone numbers: a program and the recorded answers.</p>' : ''}
<p>${t('Do not panic, and do not wave it away. Open both. In <code>shop_that.py</code> the numbers are examples in a comment, invented ones. In <code>cau-ghi-san.json</code> they are not phone numbers at all, but keys of recorded answers that happen to begin with 0 and nine digits. Two false alarms, and you know it because you looked. No database, no order codes: the package is clean.', 'Đừng hoảng, và cũng đừng phẩy tay cho qua. Mở cả hai ra. Trong <code>shop_that.py</code>, đó là số ví dụ trong chú thích, số bịa. Trong <code>cau-ghi-san.json</code>, đó không phải số điện thoại, mà là khoá của các câu trả lời ghi sẵn, tình cờ bắt đầu bằng số 0 và chín chữ số. Hai lần báo nhầm, và bạn biết vậy vì bạn đã xem. Không có CSDL, không có mã đơn: gói sạch.')}</p>`)}
${da(t('What you should see in 2B', 'Bạn sẽ thấy gì ở 2B'), `${ra(OUT['8_bat_hong'] + '\n\n' + OUT['8_khoi_phuc'])}
${en ? '<p class="ghi-chu">"It could NOT be started. Last line of trang.log: … database disk image is malformed. Go to number 4 of the runbook." Then: "Restored from duyet-…db in 0.0 seconds: 22 tickets. Work done after the backup is lost, tell Hanh."</p>' : ''}
<p>${t('The restore itself takes no time. Almost all of your minutes are reading, searching and doubting. This is why the page matters more than a faster program.', 'Bản thân việc khôi phục không mất chút thời gian nào. Gần như mọi phút của bạn là đọc, tìm và phân vân. Vì vậy trang giấy quan trọng hơn một chương trình nhanh hơn.')}</p>`)}
${da(t('What you should see in Task 3', 'Bạn sẽ thấy gì ở Việc 3'), `<p>${t('Before: 02:40 at the top and no ticket. With version 1.2 and the same settings: 09:40 and {{v_den}} tickets. If your page still shows 02:40, the line <code>import dong_ho</code> is not the first import: <code>trang_duyet.py</code> reads the start time while it is being loaded.', 'Trước: trên cùng ghi 02:40 và không có phiếu nào. Với bản 1.2 và đúng các thiết lập đó: 09:40 và {{v_den}} phiếu. Trang vẫn ghi 02:40 thì dòng <code>import dong_ho</code> chưa phải dòng import đầu tiên: <code>trang_duyet.py</code> đọc giờ bắt đầu ngay lúc nó được nạp.')}</p>
${ma('json', '{"bac": 3, "ai": []}')}
<p>${t('And if the tickets are there but no drafts: this file, <code>du-lieu/bac.json</code>, is missing. Step 3 shows them to everybody.', 'Còn nếu có phiếu mà không có câu nháp: thiếu tệp này, <code>du-lieu/bac.json</code>. Bậc 3 thì ai cũng thấy.')}</p>`)}
${bay(t('Trap — the backup on the same disk.', 'Bẫy — bản sao lưu nằm cùng một ổ đĩa.'), t(
    'All your backups lie in <code>tro-ly/sao-luu/</code>. That helps against a damaged file, and not at all against a dead disk, fire or theft. Write into your report: "copy to a second place: not done, needs a decision by Khoa". An honest gap with a name is better than a silent one.',
    'Mọi bản sao của bạn nằm trong <code>tro-ly/sao-luu/</code>. Vậy thì cứu được khi hỏng một tệp, và không cứu được gì khi chết ổ đĩa, cháy hay mất trộm. Hãy ghi vào báo cáo: "chép sang nơi thứ hai: chưa làm, chờ anh Khoa quyết". Một lỗ hổng có tên, nói ra thật thà, vẫn hơn một lỗ hổng im lặng.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('one table with four times: installed without a network, back after a power cut, back after a damaged database, back after a bad version. Under it the photo of your runbook with somebody else’s pencil marks. In an interview you will be asked "Have you run something in production?" This is an honest answer, even before you have.', 'một bảng có bốn con số: cài xong lúc không có mạng, dựng lại sau khi mất điện, sau khi hỏng CSDL, sau một bản tệ. Bên dưới là hình chụp cuốn sổ tay của bạn, có vết bút chì của người khác. Phỏng vấn thế nào cũng hỏi "em từng vận hành cái gì thật chưa?". Đây là một câu trả lời thật thà, kể cả khi bạn chưa.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 8.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 8.')}</p>`)}
${tomTat([
    t('Install once with the network off, and you know what was missing.', 'Cài một lần lúc tắt mạng là biết còn thiếu gì.'),
    t('Most of the time in a failure is reading, not repairing.', 'Phần lớn thời gian lúc hỏng là để đọc, không phải để chữa.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-10-quiz', t('Chapter 8 quiz', 'Quiz Chương 8'))}.</p>`,
});
