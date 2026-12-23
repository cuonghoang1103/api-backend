/** 4.4 — Hàng đợi trong một tệp SQLite của mình (tài khoản ở 3.1 không được ghi vào CSDL khách). Việc hỏng phải có người thấy; tải Tết. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-4-hang-doi', chuong: 4, so: '4.4',
  en: 'A queue where you may not install anything', vi: 'Hàng đợi ở nơi không được cài thêm gì',
  moTa: 'No Redis, no cloud, one old server. A work list in a single file, failed jobs that a person sees, and three times the load before Tet.|||Không Redis, không đám mây, một máy chủ cũ. Danh sách việc trong một tệp, việc hỏng có người thấy, và tải gấp ba trước Tết.',
  L: (t, en) => `
<p class="lead">${t(
    'Your sender works while everything stays switched on. At Co Trang the server restarts at noon because of an update, and nobody knows which of the {{thu_ngay}} receipts have been sent. You need a list that survives this. And Khoa has one rule: nothing new gets installed on his server.',
    'Chương trình gửi của bạn chạy tốt chừng nào mọi thứ còn bật. Ở Cò Trắng, máy chủ khởi động lại giữa trưa vì cập nhật, và không ai biết trong {{thu_ngay}} phiếu thu thì đã gửi được phiếu nào. Bạn cần một danh sách sống sót qua chuyện đó. Mà anh Khoa có một luật: không cài thêm gì lên máy chủ của anh.')}</p>

<h3>${t('Order slips in a kitchen', 'Phiếu gọi món trong bếp')}</h3>
<p>${t('A waiter pins a slip to the board. A cook takes one, puts it next to his pan and removes it when the plate is out. If the light goes off, the slips are still there. A dish that cannot be made is not thrown under the table: the slip goes back to the waiter, who talks to the guest.', 'Phục vụ ghim phiếu lên bảng. Đầu bếp lấy một phiếu, đặt cạnh chảo, món ra rồi mới bỏ phiếu đi. Mất điện thì phiếu vẫn còn đó. Món nào không nấu được thì phiếu không bị ném xuống gầm bàn: nó quay lại chỗ phục vụ, để người đó nói với khách.')}</p>
${ve(t(`stateDiagram-v2
  cho: cho (waiting)
  dang: dang (being done)
  xong: xong (done)
  tuchoi: hong, refused
  chuabiet: hong, unknown
  [*] --> cho
  cho --> dang: worker takes one
  dang --> xong: receipt written
  dang --> cho: no answer, fewer than 3 tries
  dang --> tuchoi: this receipt is wrong
  dang --> chuabiet: 3 tries without an answer
  tuchoi --> cho: a person corrected it
  chuabiet --> cho: a person looked, nothing there`, `stateDiagram-v2
  cho: chờ
  dang: đang làm
  xong: xong
  tuchoi: hỏng, bị từ chối
  chuabiet: hỏng, chưa biết đã ghi chưa
  [*] --> cho
  cho --> dang: thợ lấy một việc
  dang --> xong: đã ghi phiếu thu
  dang --> cho: không trả lời, chưa đủ 3 lần
  dang --> tuchoi: riêng phiếu này sai
  dang --> chuabiet: 3 lần không ai trả lời
  tuchoi --> cho: có người sửa xong
  chuabiet --> cho: có người tìm, không thấy phiếu`))}

<h3>${t('Where may this list live?', 'Danh sách này được nằm ở đâu?')}</h3>
${bang([t('Place', 'Chỗ'), t('At Co Trang', 'Ở Cò Trắng')], [
    [t('Redis with BullMQ', 'Redis với BullMQ'), t(`A good answer in your own company, see ${cs('background-jobs', 'job-0-1-mo-hinh', 'Queues & Background Jobs')}. Here it is a new service that Khoa must learn, update and restart`, `Đáp án tốt ở công ty của bạn, xem khoá ${cs('background-jobs', 'job-0-1-mo-hinh', 'Hàng đợi và việc chạy nền')}. Ở đây nó là một dịch vụ mới mà anh Khoa phải học, cập nhật và khởi động lại`)],
    [t('A table in the customer’s database', 'Một bảng trong CSDL của khách'), t('Your account from lesson 3.1 can only read, and that promise is worth more than a table', 'Tài khoản xin ở bài 3.1 chỉ được đọc, và lời hứa đó quý hơn một cái bảng')],
    [t('<strong>One SQLite file next to your program</strong>', '<strong>Một tệp SQLite cạnh chương trình</strong>'), t('Nothing to install, Python brings it along. The backup is one command, also while it is running: <code>sqlite3 viec.db ".backup sao-luu.db"</code>', 'Không phải cài gì, Python có sẵn. Sao lưu bằng một lệnh, kể cả lúc đang chạy: <code>sqlite3 viec.db ".backup sao-luu.db"</code>')],
  ])}
<p>${t('Save as <code>hang_doi.py</code>. Restart the accounting software before you run it, otherwise your numbers differ from the ones below.', 'Lưu thành <code>hang_doi.py</code>. Khởi động lại phần mềm kế toán trước khi chạy, không thì con số của bạn sẽ khác bên dưới.')}</p>
${py(CODE['hang_doi.py'])}
${bash('python3 hang_doi.py')}
${ra(OUT['hang_doi.py'])}
${en ? '<p class="ghi-chu">hong = failed, xong = done. "Needs a person: CT129999 after 1 try, refused: invalid amount." "Tried more than once: {{hd_thu_lai}} jobs."</p>' : ''}
<p>${t('Twenty-three were put in, one of them twice by mistake. Twenty-one are done, one waits for a person, none is lost. Read the code again and find the four places where a real customer would have been hurt:', 'Đã cho vào hai mươi ba việc, trong đó một việc bị thêm nhầm hai lần. Hai mươi mốt việc xong, một việc chờ người, không việc nào mất. Đọc lại code và tìm bốn chỗ mà nếu làm ẩu thì khách thật sẽ chịu thiệt:')}</p>
<ol>
<li>${t('<code>UNIQUE (ma, ngay)</code> with <code>INSERT OR IGNORE</code>: adding the same order for the same day twice changes nothing. A second delivery on another day is a new receipt, exactly as agreed with Tam in lesson 4.2. The rule of the queue and the rule of the mark must be the same.', '<code>UNIQUE (ma, ngay)</code> với <code>INSERT OR IGNORE</code>: thêm cùng một đơn, cùng một ngày hai lần thì không có gì thay đổi. Giao lại vào ngày khác là phiếu mới, đúng như đã thống nhất với chị Tâm ở bài 4.2. Luật của hàng đợi phải trùng với luật của cái dấu.')}</li>
<li>${t('One single <code>UPDATE … RETURNING</code> takes a job and marks it. With a SELECT followed by an UPDATE, two workers could take the same slip. (It needs SQLite 3.35 or newer: <code>python3 -c "import sqlite3; print(sqlite3.sqlite_version)"</code>.)', 'Chỉ một câu <code>UPDATE … RETURNING</code> vừa lấy việc vừa đánh dấu. Tách thành SELECT rồi UPDATE thì hai người thợ có thể cầm cùng một phiếu. (Cần SQLite 3.35 trở lên: <code>python3 -c "import sqlite3; print(sqlite3.sqlite_version)"</code>.)')}</li>
<li>${t('A refused job is not repeated. A receipt over 0 dong stays wrong, however often you send it.', 'Việc bị từ chối thì không gửi lại. Phiếu 0 đồng có gửi bao nhiêu lần cũng vẫn sai.')}</li>
<li>${t('The reason is stored with the job, and there are two kinds. "Refused: invalid amount" means it was certainly not written. "Not known whether it was written" means somebody must search for the mark before typing it in, otherwise it is booked twice.', 'Lý do được lưu cùng việc, và có hai loại. "Bị từ chối: số tiền không hợp lệ" nghĩa là chắc chắn chưa ghi. "Chưa biết đã ghi chưa" nghĩa là phải có người tìm cái dấu trước khi nhập tay, không thì thành hai phiếu.')}</li>
</ol>

<h3>${t('When the other side is dead', 'Khi phía bên kia đã chết')}</h3>
<p>${t('Now stop the accounting software, delete <code>viec.db</code> and run the program again:', 'Giờ tắt phần mềm kế toán, xoá <code>viec.db</code> rồi chạy lại:')}</p>
${ra(OUT.hang_doi_tat)}
${en ? '<p class="ghi-chu">"The accounting software does not answer. Stopping this round, the next round goes on."</p>' : ''}
<p>${t('Three jobs in a row without an answer, and <code>lam_het</code> stops. Everything still waits (cho), nothing is lost. A first version of this lesson did not do that. It kept going, and half a minute of restart turned a whole day of receipts into "failed", which Tam would have had to check one by one. Ask at every error: is this about <em>one job</em> or about <em>the whole system</em>?', 'Ba việc liền không ai trả lời thì <code>lam_het</code> dừng. Mọi việc vẫn chờ (cho), không mất gì. Bản đầu của bài này không làm vậy. Nó cứ chạy tiếp, và chỉ nửa phút khởi động lại đã biến phiếu thu của cả ngày thành "hỏng", chị Tâm phải dò từng cái. Gặp lỗi nào cũng hãy hỏi: đây là chuyện của <em>một việc</em>, hay của <em>cả hệ thống</em>?')}</p>
${bang([t('Error', 'Lỗi'), t('Concerns', 'Là chuyện của'), t('The queue', 'Hàng đợi')], [
    [t('The amount is 0', 'Số tiền bằng 0'), t('One job', 'Một việc'), t('sets it aside and goes on', 'để riêng việc đó, làm tiếp')],
    [t('No answer, three jobs in a row', 'Ba việc liền không ai trả lời'), t('The other machine', 'Máy bên kia'), t('stops this round, tries again in five minutes', 'dừng lượt này, năm phút sau thử lại')],
    [t('Wrong key', 'Sai khoá'), t('Everything', 'Tất cả'), t('stops completely and tells Khoa. The job goes back to waiting and the try is not counted', 'dừng hẳn, báo anh Khoa. Việc quay về chờ, lượt đó không tính')],
  ])}
<p>${t('Let the computer’s own scheduler start the program every five minutes: cron on Linux, Task Scheduler on Windows. Each start is one round. That is all the machinery you need.', 'Để bộ hẹn giờ có sẵn của máy gọi chương trình năm phút một lần: cron trên Linux, Task Scheduler trên Windows. Mỗi lần gọi là một lượt. Máy móc chỉ cần chừng đó.')}</p>

<h3>${t('Failed jobs need an owner', 'Việc hỏng phải có chủ')}</h3>
<p>${t('The saddest table in software is the one with 4,000 failed jobs that nobody has ever opened. Decide before the first day who looks, when, and what they can do. For Co Trang it fits into one message at 17:00:', 'Bảng buồn nhất trong phần mềm là bảng có 4.000 việc hỏng mà chưa ai mở ra xem. Hãy quyết trước ngày đầu tiên: ai xem, lúc nào, và họ làm được gì. Với Cò Trắng, một tin nhắn lúc 17:00 là đủ:')}</p>
${chu(t(`To Tam, every day at 17:00, also when everything is fine

Receipts sent today: 20. Two need you:
CT129999: refused, the amount is 0. Please check whether cash was collected.
          If yes, enter it yourself. If no, press "Not needed".
CT120014: we do not know whether it was written. Search for
          CT-Trang/CT120014/2026-11-19 in the comments first. Enter it only
          if you find nothing.`, `Gửi chị Tâm, 17:00 mỗi ngày, kể cả khi mọi thứ đều ổn

Hôm nay đã gửi 20 phiếu thu. Hai phiếu cần chị:
CT129999: bị từ chối vì số tiền bằng 0. Chị xem giúp đơn này có thu tiền không.
          Có thu thì chị nhập tay. Không thì bấm "Bỏ qua".
CT120014: chưa biết đã ghi hay chưa. Chị tìm CT-Trang/CT120014/2026-11-19
          trong ô ghi chú trước. Không thấy thì mới nhập tay.`))}
<p>${t('"Also when everything is fine" is not decoration. If the message comes only with bad news, a day without a message can mean two things: all is well, or the program is dead.', '"Kể cả khi mọi thứ đều ổn" không phải để cho đẹp. Nếu chỉ có chuyện mới nhắn, thì một ngày im lặng có hai nghĩa: mọi thứ ổn, hoặc chương trình đã chết.')}</p>

<h3>${t('Three times the load at Tet', 'Tải gấp ba dịp Tết')}</h3>
<p>${t('Dung says that the weeks before Tet bring about three times as many parcels. Do not build anything yet. Calculate: {{thu_ngay}} receipts a day become {{tet_thu}}. If one takes two seconds, that is {{tet_phut}} minutes of work for one worker. The queue simply takes longer, and nobody is waiting for it.', 'Anh Dũng nói mấy tuần trước Tết hàng nhiều gấp chừng ba lần. Khoan dựng gì thêm. Tính đã: {{thu_ngay}} phiếu một ngày thành {{tet_thu}}. Mỗi phiếu mất hai giây thì một người thợ làm hết {{tet_phut}} phút. Hàng đợi chỉ dài ra một chút, và không ai phải đứng chờ nó.')}</p>
<p>${t('So what does break at Tet? The people. Three times the parcels bring three times the questions, and at that moment nobody has a free hour for a new tool. This is why the scope stops building in the middle of January and only measures after that.', 'Vậy tới Tết cái gì mới gãy? Con người. Hàng gấp ba thì câu hỏi cũng gấp ba, và đúng lúc đó không ai rảnh một tiếng để làm quen công cụ mới. Vì vậy bản phạm vi dừng dựng từ giữa tháng Một, sau đó chỉ đo.')}</p>
${bay(t('Trap — faster is not always kinder.', 'Bẫy — nhanh hơn chưa chắc đã tốt hơn.'), t(
    'Twenty workers would finish in a minute. They would also send twenty calls at once to software from 2016 on the machine that prints the delivery lists. Your queue has a second duty: it protects the old system from you. One worker, and a short pause between jobs.',
    'Hai mươi người thợ thì một phút là xong. Nhưng chúng cũng gửi hai mươi lời gọi cùng lúc vào một phần mềm đời 2016, trên đúng cái máy đang in danh sách giao hàng. Hàng đợi còn có bổn phận thứ hai: che cho hệ thống cũ khỏi chính bạn. Một người thợ, và nghỉ một chút giữa hai việc.'))}
${cauAnh([
    ['It needs no new software on your server. It is one file.', 'Không cần cài thêm gì lên máy chủ của anh. Nó là một tệp thôi.', 'Talking to a careful IT person', 'Khi nói với người làm IT cẩn thận'],
    ['Who should see the jobs that failed, and at what time?', 'Việc bị hỏng thì ai xem, và xem lúc mấy giờ ạ?', 'Before the first day of use', 'Trước ngày chạy đầu tiên'],
    ['The queue gets longer, but nobody is waiting for it.', 'Hàng đợi dài ra, nhưng không ai phải đứng chờ nó.', 'Explaining the load at Tet', 'Khi giải thích tải dịp Tết'],
  ], en)}
${tap(en, t('the slip that stays next to the pan', 'tờ phiếu nằm mãi cạnh chảo'), 20, `<p>${t('The machine dies while a job is <code>dang</code>. What happens to it after the restart? Look at the code, then write the one line that repairs it. Why is it safe here?', 'Máy chết đúng lúc một việc đang ở trạng thái <code>dang</code>. Khởi động lại thì việc đó ra sao? Đọc code, rồi viết một dòng để chữa. Vì sao ở đây làm vậy là an toàn?')}</p>`,
    t('you can say in one sentence why the repair cannot create a second receipt.', 'bạn nói được trong một câu vì sao cách chữa không tạo ra phiếu thứ hai.'),
    `<p>${t('It stays <code>dang</code> for ever, because the worker only takes <code>cho</code>. At the start of the program: <code>UPDATE viec SET trang_thai = \'cho\' WHERE trang_thai = \'dang\'</code>. Safe for two reasons: there is only one worker, so nobody else can be busy with it, and <code>gui()</code> searches for its mark before it writes.', 'Nó nằm ở <code>dang</code> mãi mãi, vì thợ chỉ lấy việc <code>cho</code>. Lúc chương trình bắt đầu, chạy: <code>UPDATE viec SET trang_thai = \'cho\' WHERE trang_thai = \'dang\'</code>. An toàn vì hai lẽ: chỉ có một người thợ nên không ai khác đang làm nó, và <code>gui()</code> tìm dấu của mình trước khi ghi.')}</p>`)}
${thuatNgu([
    [t('Queue', 'Queue (hàng đợi)'), t('A list of jobs that survives a restart', 'Danh sách việc còn nguyên sau khi máy khởi động lại')],
    [t('Worker', 'Worker (người thợ)'), t('The program that takes one job after the other', 'Chương trình lấy từng việc ra làm')],
    [t('Dead letter', 'Dead letter (việc hỏng)'), t('A job that has given up and waits for a person', 'Việc đã thôi thử, nằm chờ người xem')],
  ], en)}
${tomTat([
    t('Use what is already there. One file can be a queue.', 'Dùng thứ đang có. Một tệp cũng làm hàng đợi được.'),
    t('Every failed job has a reason, an owner and a time. If the other side is dead, stop and wait.', 'Việc hỏng nào cũng có lý do, có chủ và có giờ xem. Phía bên kia đã chết thì dừng lại mà chờ.'),
    t('Calculate the peak before you build for it.', 'Tính tải đỉnh trước khi dựng thêm gì cho nó.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-5-dang-nhap-sso', t('4.5 using the customer’s logins', '4.5 dùng tài khoản của khách'))}.</p>`,
});
