/** 8.7 — Sổ tay viết cho người mệt: gõ gì, thấy gì; chương trình thử chính cuốn sổ; anh Khoa làm thử còn bạn ngồi im. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-7-runbook', chuong: 8, so: '8.7',
  en: 'The runbook', vi: 'Sổ tay vận hành',
  moTa: 'One page for somebody who is tired: what to type, what must appear. A program checks the page, then Khoa tries it while you say nothing.|||Một trang cho người đang mệt: gõ gì, phải thấy gì. Một chương trình thử chính trang đó, rồi anh Khoa làm thử còn bạn không nói gì.',
  L: (t, en) => `
<p class="lead">${t(
    'Sunday, 21:40. The office has no power, the UPS has given up, and Khoa is standing in the dark server room with the telephone between ear and shoulder. He did not write your program. He last thought of it nine days ago. What does he need to read now?',
    'Chủ nhật, 21:40. Văn phòng mất điện, bộ lưu điện đã cạn, và anh Khoa đứng trong phòng máy chủ tối om, điện thoại kẹp giữa vai và tai. Anh không viết ra chương trình của bạn. Lần cuối anh nghĩ tới nó là chín ngày trước. Lúc này anh cần đọc cái gì?')}</p>

<h3>${t('The card in the seat pocket', 'Tờ giấy trong túi ghế máy bay')}</h3>
<p>${t('In every aeroplane there is a card about emergencies. It does not explain how engines work. It has pictures, few words, and one action per picture. The manual for the mechanics has thousands of pages and is also necessary, but nobody puts it into the seat pocket.', 'Máy bay nào cũng có một tờ hướng dẫn thoát hiểm. Nó không giải thích động cơ chạy ra sao. Nó có hình, ít chữ, mỗi hình một việc. Sách cho thợ máy thì dày hàng nghìn trang, và cũng cần thiết, nhưng không ai nhét nó vào túi ghế.')}</p>

<h3>${t('First make the work small', 'Trước hết làm cho việc nhỏ lại')}</h3>
<p>${t('A runbook is as long as the work is complicated. If starting takes seven commands, no page can save you. So first there is one program with one word for each job: on, off, status, back up, restore, and two that run by themselves. Save as <code>van_hanh.py</code>, next to <code>cai_dat.py</code>:', 'Việc rắc rối tới đâu thì sổ tay dài tới đó. Bật lên mà mất bảy lệnh thì không trang giấy nào cứu nổi. Vì vậy trước tiên là một chương trình, mỗi việc một chữ: bật, tắt, trạng thái, sao lưu, khôi phục, và hai việc tự chạy. Lưu thành <code>van_hanh.py</code>, cạnh <code>cai_dat.py</code>:')}</p>
${py(CODE['van_hanh.py'])}
${bash('python3 van_hanh.py nap\npython3 van_hanh.py bat\npython3 van_hanh.py sao-luu\npython3 van_hanh.py trang-thai')}
${ra(OUT['8_nap_dau'] + '\n' + OUT['8_bat'] + '\n' + OUT['8_sao_luu'] + '\n' + OUT['8_trang_thai'])}
${en ? '<p class="ghi-chu">"22 new tickets, 10 drafts." "Version 1.0 is on, PRACTICE clock, 22 tickets are waiting." "Backed up and opened as a test: 22 tickets, and 7 settings files." Then the state: version, clock, page running, age of the last backup, age of the last loading of tickets, and the four signals of lesson 8.6. The alarm about waiting tickets is right: in the practice data nobody has answered since 8:00.</p>' : ''}
${bang([t('Small decision', 'Quyết định nhỏ'), t('Because it is 21:40', 'Vì đang là 21:40')], [
    [t('A backup is opened and counted before the program says "done"', 'Bản sao được mở ra đếm thử, rồi mới báo là xong'), t(`An empty file is also a file. More: ${cs('deploy-vps', 'deploy-10-4-kiem-chung', 'the only proof is a restore')}`, `Tệp rỗng cũng là một tệp. Đọc thêm: ${cs('deploy-vps', 'deploy-10-4-kiem-chung', 'bằng chứng duy nhất là một cú phục hồi')}`)],
    [t('Restoring takes the newest backup that still opens', 'Khôi phục tự lấy bản mới nhất còn mở được'), t('He should not have to choose between fourteen file names', 'Anh không phải chọn giữa mười bốn cái tên tệp')],
    [t('The broken database is moved aside, not deleted', 'CSDL hỏng được dời sang bên, không xoá'), t('Tomorrow somebody wants to know why. It contains messages of customers, so it goes after 90 days like the rest', 'Mai sẽ có người muốn biết vì sao. Nó chứa lời nhắn của khách, nên quá 90 ngày cũng phải đi')],
    [t('No database but backups exist: it refuses to start', 'Mất tệp CSDL mà còn bản sao lưu: không chịu bật'), t('It would create an empty one, and tickets already answered would be answered again', 'Bật lên là nó tự tạo tệp trống, và phiếu trả lời rồi sẽ được trả lời lần nữa')],
    [t('It says what is lost', 'Nó nói rõ mất những gì'), t('Hanh must hear it before Linh notices', 'Chị Hạnh phải nghe trước khi Linh phát hiện')],
    [t('An error names the page of the runbook', 'Báo lỗi thì chỉ luôn mục trong sổ'), t('Nobody searches at 21:40', '21:40 thì không ai đi tìm')],
  ])}

<h3>${t('"Done", said the machine', '"Xong rồi", máy nói vậy')}</h3>
<p>${t('Look at <code>khoi_phuc</code> once more, at the line with <code>-journal</code>. It was missing in our first version. The restore printed "Đã khôi phục", the start printed "Đã bật", and the database was broken. We had copied a healthy backup and made it ill ourselves.', 'Nhìn lại <code>khoi_phuc</code>, chỗ dòng có chữ <code>-journal</code>. Bản đầu của bọn mình thiếu dòng đó. Lệnh khôi phục in "Đã khôi phục", lệnh bật in "Đã bật", mà CSDL thì hỏng. Bọn mình chép về một bản sao lành, rồi tự tay làm nó bệnh.')}</p>
<p>${t('While SQLite writes, it keeps the old pages in a second file, <code>duyet.db-journal</code>. If the power fails, this file stays, and the next start uses it to undo the half-finished work. Very good, as long as it still belongs to the same database. We had exchanged the database and left the journal. See it yourself, in a temporary folder. Save as <code>thu_mat_dien.py</code>:', 'Trong lúc ghi, SQLite cất các trang cũ vào một tệp thứ hai, <code>duyet.db-journal</code>. Mất điện thì tệp này còn sót lại, và lần mở sau SQLite dùng nó để gỡ phần làm dở. Rất tốt, với điều kiện nó vẫn đi cùng đúng CSDL đó. Bọn mình đã thay CSDL mà để nguyên tệp kia. Hãy tự xem, trong một thư mục tạm. Lưu thành <code>thu_mat_dien.py</code>:')}</p>
${da('<code>thu_mat_dien.py</code>', py(CODE['thu_mat_dien.py']))}
${ra(OUT['thu_mat_dien.py'])}
${en ? '<p class="ghi-chu">Way 1: only copy the backup over it. Left over: duyet.db, duyet.db-journal. Copied, no error at all. Opened: database disk image is malformed. Way 2: move the journal away first, then copy. Opened: intact, 400 tickets.</p>' : ''}
<p>${t('(The program writes a lot at once, so that it always happens. The page writes a little at a time, there it is rare. Rare means: on a Sunday, to somebody else.)', '(Chương trình này cố ý ghi thật nhiều một lúc để lần nào cũng gặp. Trang thì mỗi lần ghi một ít, nên hiếm khi. Hiếm có nghĩa là: vào một tối Chủ nhật, và người gặp là người khác.)')}</p>
<p>${t('"Copied without an error" is what the program <em>did</em>. "Khoa can work again" is what he wants to know. So every message now stands after a check of the second kind:', '"Chép không lỗi" là việc chương trình <em>đã làm</em>. "Dùng lại được rồi" mới là điều anh Khoa muốn biết. Vì vậy giờ câu báo nào cũng đứng sau một phép kiểm loại thứ hai:')}</p>
${bang([t('It says', 'Máy nói'), t('Before, it had checked', 'Trước đây nó kiểm'), t('Now it checks', 'Giờ nó kiểm')], [
    ['Đã khôi phục', t('the backup, before copying', 'bản sao lưu, trước khi chép'), t('the file that will be used, after copying: intact, same number of tickets', 'tệp sắp dùng, sau khi chép: còn nguyên, đủ số phiếu')],
    ['Đã bật', t('that the start page opens', 'trang chủ có mở ra'), t('that the list of tickets can be read, and it prints how many', 'danh sách phiếu có đọc được, và in ra bao nhiêu phiếu')],
    [t('data: no change', 'dữ liệu: không đổi'), t('nothing', 'không kiểm gì'), t('up, back, and one answer sent each time (lesson 8.4)', 'lên, lùi, và mỗi lần gửi thử một câu (bài 8.4)')],
  ])}

<h3>${t('Then the page', 'Rồi mới tới trang giấy')}</h3>
<p>${t('Each entry has the same two lines: what to type, and what must appear. No reasons, no background. Save as <code>SO-TAY-VAN-HANH.md</code>, print it, and tape it to the server. (A runbook in a wiki is unreachable exactly when the network is down.)', 'Mục nào cũng có đúng hai dòng: gõ gì, và phải thấy gì. Không giải thích, không kể lể. Lưu thành <code>SO-TAY-VAN-HANH.md</code>, in ra, và dán lên máy chủ. (Sổ tay để trên wiki thì đúng lúc mất mạng là không mở được.)')}</p>
${chu(CODE['SO-TAY-VAN-HANH.md'])}
${en ? '<p class="ghi-chu">Runbook of the reply assistant. "Written for somebody who is tired. Each entry: what to type, what must appear. If it looks different, go to number 6." 1 Is it all right this morning? · 2 Off and on (tell Hanh first; without the page the team answers from the mailbox) · 3 Backup · 4 The page’s database is broken · 5 New version and something looks strange · 6 It does not look like this book: tell Hanh to use the mailbox, take a photo, copy the last 20 lines of the log, call the person on duty, with the name until 26 January and the name after that.</p>' : ''}

<h3>${t('Test one: the program reads the book', 'Phép thử thứ nhất: chương trình đọc sổ')}</h3>
<p>${t('Books grow old. You rename a command in March, and the page still says the old one. Because every entry has the same form, a program can follow the page word by word and compare. Save as <code>thu_so_tay.py</code>, and run it in a folder where two versions are installed:', 'Sổ tay thì sẽ cũ đi. Tháng ba bạn đổi tên một lệnh, mà trang giấy vẫn ghi tên cũ. Vì mục nào cũng cùng một dạng, nên chương trình làm theo được từng chữ rồi so. Lưu thành <code>thu_so_tay.py</code>, và chạy trong thư mục đã cài hai bản:')}</p>
${da('<code>thu_so_tay.py</code>', py(CODE['thu_so_tay.py']))}
${ra(OUT['8_so_tay'])}
${en ? '<p class="ghi-chu">Ten commands from five entries, all "đúng" (right). Last line: the runbook matches the software.</p>' : ''}

<h3>${t('Test two: Khoa reads the book', 'Phép thử thứ hai: anh Khoa đọc sổ')}</h3>
<p>${t('The program cannot tell you whether a person understands. So on Friday you break something, a copy of course, and leave the room. He has the page, you have paper and a watch. You may not help. Every time he stops, frowns or asks the air, you write down the time and the line.', 'Chương trình không cho bạn biết con người có hiểu hay không. Vậy thứ Sáu, bạn làm hỏng một thứ, dĩ nhiên là trên bản sao, rồi ngồi ra xa. Anh có trang giấy, bạn có tờ ghi chú và đồng hồ. Bạn không được giúp. Mỗi lần anh dừng lại, nhíu mày, hay hỏi bâng quơ, bạn ghi giờ và số dòng.')}</p>
${chu(t(`Runbook, tried by Khoa                               Friday, 8 January, 15:00
Broken on purpose: 6,000 bytes in the middle of duyet.db overwritten

0:00  types the command of number 2. Sees: "It could NOT be started ... number 4."
0:50  number 4. Where is the folder tro-ly?                      -> write the full path
2:10  restored. Reads "work after the backup is lost". "Which work?"
                                                                 -> print the time of the backup bigger
2:40  page is on. Does not tell Hanh.                            -> line 1 of number 4: call Hanh
Total 2 min 40. Goal 5 minutes. Three repairs in the page, none in the program.`, `Sổ tay, anh Khoa làm thử                             thứ Sáu 8/1, 15:00
Cố ý làm hỏng: ghi đè 6.000 byte ở giữa tệp duyet.db

0:00  gõ lệnh ở mục 2. Thấy: "KHÔNG bật được ... mục 4".
0:50  mục 4. Thư mục tro-ly nằm đâu?                             -> ghi đủ đường dẫn
2:10  khôi phục xong. Đọc "việc làm sau lúc sao lưu thì mất". "Việc nào?"
                                                                 -> in giờ của bản sao to hơn
2:40  trang chạy lại. Quên báo chị Hạnh.                          -> dòng đầu mục 4: gọi chị Hạnh
Tổng cộng 2 phút 40. Mục tiêu 5 phút. Ba chỗ sửa trong sổ, không chỗ nào trong chương trình.`))}
<p>${t('(The story is invented, the failure is not: in Lab 8 you overwrite the same 6,000 bytes and see the same message.)', '(Câu chuyện là đặt ra, còn cú hỏng thì thật: ở Lab 8, bạn ghi đè đúng 6.000 byte đó và thấy đúng thông báo đó.)')}</p>
${ra(OUT['8_bat_hong'] + '\n\n' + OUT['8_khoi_phuc'])}

<h3>${t('From practice to real', 'Từ bản tập sang dùng thật')}</h3>
<p>${t('Until now the clock of the page always starts at 10:36 on 24 November. For practice that is a gift. On Khoa’s server it would be a trap: the watchman would report "154 minutes" today, tomorrow and at Christmas, and nobody would notice that he is dreaming. One small file changes it, for the page, for the scheduler and for every command that Khoa types by hand:', 'Tới giờ, đồng hồ của trang luôn bắt đầu từ 10:36 ngày 24/11. Để tập thì tiện. Trên máy chủ của anh Khoa thì nó là cái bẫy: người gác sẽ báo "154 phút" hôm nay, ngày mai và cả Giáng sinh, mà không ai biết nó đang mơ. Một tệp nhỏ đổi điều đó, cho trang, cho bộ hẹn giờ, và cho mọi lệnh anh Khoa gõ tay:')}</p>
${bash('echo bay-gio > GIO_DAU\npython3 van_hanh.py trang-thai      # dòng đầu phải ghi "giờ thật"')}
${bang([t('What has to happen', 'Việc phải có người làm'), t('Who does it', 'Ai làm'), t('State', 'Tình trạng')], [
    [t('New tickets into the page', 'Đưa phiếu mới vào trang'), t('the scheduler, every five minutes: <code>nap</code>', 'bộ hẹn giờ, năm phút một lần: <code>nap</code>'), t('works on the practice data; asks the model only for tickets it has not seen', 'chạy được trên dữ liệu tập; chỉ hỏi mô hình cho phiếu chưa gặp')],
    [t('Backup', 'Sao lưu'), t('the scheduler, 12:00 and 18:00: <code>sao-luu</code>', 'bộ hẹn giờ, 12:00 và 18:00: <code>sao-luu</code>'), t('works. The copy to a second place is still open', 'chạy được. Chép sang nơi thứ hai thì chưa')],
    [t('Deleting after 90 days', 'Xoá sau 90 ngày'), t('the scheduler, 19:00: <code>don-dem</code>', 'bộ hẹn giờ, 19:00: <code>don-dem</code>'), t('works. Nobody has waited 90 days, we moved the clock', 'chạy được. Chưa ai đợi đủ 90 ngày, bọn mình vặn đồng hồ')],
    [t('Tickets of the customer’s system', 'Phiếu từ hệ thống của khách'), t('Khoa: a read-only account', 'anh Khoa: tài khoản chỉ đọc'), t('<strong>not done</strong>: here it is the file <code>cotrang.db</code>', '<strong>chưa làm</strong>: ở đây là tệp <code>cotrang.db</code>')],
    [t('Login, and the message to the customer', 'Đăng nhập, và gửi tin tới khách'), t('you and Khoa', 'bạn và anh Khoa'), t('<strong>not done</strong>: the page is still the practice version of Chapter 6', '<strong>chưa làm</strong>: trang vẫn là bản tập của Chương 6')],
  ])}
<p>${t('The last two lines need the real system of a real customer, so this course cannot do them for you. Copy the table into your handover all the same. A list with "not done" in it is worth more than one without.', 'Hai dòng cuối cần hệ thống thật của một khách thật, nên khoá này không làm thay bạn được. Dù vậy, hãy chép bảng này vào hồ sơ bàn giao. Một danh sách có chữ "chưa làm" đáng giá hơn một danh sách không có.')}</p>

<h3>${t('Starting by itself', 'Tự bật lại')}</h3>
<p>${t('On Sunday night the server restarts, you know it from lesson 8.1. The page must come back without anybody. On Linux, systemd does this. File <code>/etc/systemd/system/tro-ly.service</code>:', 'Đêm Chủ nhật máy chủ khởi động lại, bạn biết điều đó từ bài 8.1. Trang phải tự trở lại mà không cần ai. Trên Linux, systemd làm việc này. Tệp <code>/etc/systemd/system/tro-ly.service</code>:')}</p>
${ma('ini', `[Unit]
Description=Tro ly tra loi

[Service]
User=troly
Type=forking
PIDFile=/opt/tro-ly/trang.pid
WorkingDirectory=/opt/tro-ly
ExecStart=/usr/bin/python3 /opt/tro-ly/van_hanh.py bat
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target`)}
<p>${t(`We tried these settings on a real Linux machine with <code>systemd-run</code>: we killed the page with <code>kill -9</code>, and two seconds later it was back. We have not installed this exact file, not restarted the whole machine, not tried the Windows task scheduler, and none of this has run on the server of a real customer. So on the first evening, restart the machine once while you are still there. What each line means: ${cs('linux-bash', 'lnx-11-1-systemd-unit', 'lesson 11.1 of the Linux course')}. With this service, <code>tat</code> and <code>bat</code> in the runbook become <code>systemctl stop</code> and <code>start</code>. Change the page on the same day.`, `Bọn mình đã thử các thiết lập này trên một máy Linux thật bằng <code>systemd-run</code>: giết trang bằng <code>kill -9</code>, hai giây sau nó trở lại. Bọn mình chưa cài đúng tệp này, chưa khởi động lại cả máy, chưa thử bộ hẹn giờ của Windows, và chưa có phần nào ở đây chạy trên máy chủ của một khách thật. Vì vậy, ngay tối đầu tiên, hãy khởi động lại máy một lần lúc bạn còn ở đó. Từng dòng nghĩa là gì: ${cs('linux-bash', 'lnx-11-1-systemd-unit', 'bài 11.1 của khoá Linux')}. Có dịch vụ này rồi thì <code>tat</code> và <code>bat</code> trong sổ đổi thành <code>systemctl stop</code> và <code>start</code>. Sửa trang giấy ngay trong ngày.`)}</p>
${bay(t('Trap — "see the documentation for details".', 'Bẫy — "chi tiết xem tài liệu".'), t(
    'There is one sentence that turns every runbook into decoration: "Check whether the service is healthy." How? What does healthy look like? If a line contains "check", "make sure" or "if necessary", a decision is missing. Make it now, while you are awake.',
    'Có một câu biến mọi cuốn sổ thành đồ trang trí: "Kiểm tra xem dịch vụ có ổn không." Kiểm bằng cách nào? Ổn thì trông ra sao? Dòng nào có chữ "kiểm tra", "đảm bảo", "nếu cần" là dòng đó còn thiếu một quyết định. Hãy quyết ngay bây giờ, lúc bạn còn tỉnh.'))}
${cauAnh([
    ['Type this. You must see that.', 'Gõ cái này. Phải thấy cái kia.', 'The whole style of a runbook', 'Cả cách viết của một cuốn sổ tay'],
    ['Please try it without me. I will just take notes.', 'Anh làm thử mà không có em nha. Em chỉ ngồi ghi.', 'Starting the test', 'Lúc bắt đầu buổi thử'],
    ['Good, then the page is wrong, not you.', 'Hay quá, vậy là tờ giấy sai, không phải anh sai.', 'Somebody apologises because he is stuck', 'Khi người ta xin lỗi vì bị kẹt'],
  ], en)}
${tap(en, t('a page for your own home', 'một trang cho chính nhà bạn'), 25, `<p>${t('Write a runbook for something that only you can do at home: the internet router, the water pump, grandmother’s tablet. At most half a page: what to type or press, what must appear, and number 6. Give it to somebody and go into another room.', 'Viết sổ tay cho một việc mà ở nhà chỉ bạn làm được: cục phát wifi, cái máy bơm, máy tính bảng của bà. Nhiều nhất nửa trang: bấm gì, phải thấy gì, và mục số 6. Đưa cho một người, rồi đi sang phòng khác.')}</p>`,
    t('that person did it without calling you, and you have repaired at least two lines.', 'người đó làm xong mà không gọi bạn, và bạn đã sửa ít nhất hai dòng.'),
    `<p>${t('What usually breaks: "press the button" (there are three), "wait a moment" (how long?), and the light that is called green by you and yellow by your mother. Take a photo of the right button and draw an arrow. This is the same work as at Co Trang, only the tea is better.', 'Chỗ hay hỏng: "bấm cái nút" (có ba nút), "chờ một chút" (bao lâu?), và cái đèn mà bạn gọi là xanh còn mẹ gọi là vàng. Chụp hình đúng cái nút rồi vẽ mũi tên. Việc này y như ở Cò Trắng, chỉ là trà ngon hơn.')}</p>`)}
${thuatNgu([
    ['Runbook', t('What to do, step by step, when something has to be done or repaired', 'Phải làm gì, từng bước, khi cần vận hành hoặc chữa')],
    [t('Recovery time', 'Thời gian khôi phục'), t('From "it is broken" to "people work again"', 'Từ lúc "hỏng rồi" tới lúc "mọi người làm lại được"')],
    [t('Recovery point', 'Điểm khôi phục'), t('How much of the newest work is lost', 'Mất bao nhiêu việc vừa làm gần nhất')],
  ], en)}
${tomTat([
    t('Make the work small, then the page is short.', 'Làm cho việc nhỏ lại thì trang giấy sẽ ngắn.'),
    t('Type this, see that. Nothing else.', 'Gõ cái này, thấy cái kia. Không gì khác.'),
    t('The page is finished when somebody else has used it.', 'Trang giấy chỉ xong khi có người khác đã dùng nó.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-8-su-co', t('8.8 the incident', '8.8 sự cố'))}.</p>`,
});
