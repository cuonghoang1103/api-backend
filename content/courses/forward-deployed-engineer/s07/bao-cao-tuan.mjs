/** 7.6 — Báo cáo tuần: hai tuần nhật ký GIẢ LẬP, trung bình đẹp mà kho Đông hỏng, đọc mười ca bằng tay, dựng biểu đồ bằng Superset 6.1 (đã làm thật trên máy). */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-6-bao-cao-tuan', chuong: 7, so: '7.6',
  en: 'The weekly report, in Superset', vi: 'Báo cáo tuần, dựng bằng Superset',
  moTa: 'Three numbers on Friday, a chart that Hanh opens without you, and a week in which every average is green while one depot is on fire.|||Ba con số vào thứ Sáu, một biểu đồ chị Hạnh tự mở không cần bạn, và một tuần mà mọi số trung bình đều xanh trong khi một kho đang cháy.',
  L: (t, en) => `
<p class="lead">${t(
    'In the scope document you promised a report every Friday: waiting time, drafts sent unchanged, wrong facts. The pilot has now run for two weeks. You could type three numbers into a message. Better: Hanh opens the numbers herself, whenever she likes, also when you are gone.',
    'Trong bản phạm vi, bạn đã hứa mỗi thứ Sáu một báo cáo: thời gian chờ, tỷ lệ câu nháp gửi nguyên, số câu sai. Bản chạy thử đã được hai tuần. Bạn có thể gõ ba con số vào tin nhắn. Nhưng tốt hơn là chị Hạnh tự mở ra xem, lúc nào cũng được, kể cả khi bạn không còn ở đó.')}</p>
${cl('warn', `<p>${t('<strong>These two weeks are simulated.</strong> Co Trang does not exist, so nobody could use the assistant. A program made the log, and we hid something in it for you to find. With a real customer you read the table <code>nhat_ky</code> of lesson 6.6 instead. Everything after that is the same.', '<strong>Hai tuần này là giả lập.</strong> Cò Trắng không có thật, nên chưa ai dùng trợ lý cả. Nhật ký do một chương trình dựng ra, và bọn mình có giấu một thứ trong đó để bạn tìm. Với khách thật thì bạn đọc bảng <code>nhat_ky</code> của bài 6.6. Từ đó trở đi mọi việc đều giống nhau.')}</p>`)}
${da('<code>hai_tuan.py</code>', py(CODE['hai_tuan.py']))}
${bash('python3 hai_tuan.py')}
${ra(OUT['hai_tuan.py'])}
${en ? '<p class="ghi-chu">{{b_phieu}} SIMULATED tickets, 11 to 23 January 2027, written to duyet-2-tuan.csv and bao-cao.db.</p>' : ''}

<h3>${t('The dashboard of a car', 'Bảng đồng hồ của xe hơi')}</h3>
<p>${t('A modern car measures hundreds of things. The driver sees speed, fuel and a red lamp. The rest waits in a socket for the mechanic. If all of it were on the dashboard, he would look at nothing, and drive into a tree with perfect information.', 'Xe đời mới đo cả trăm thứ. Người lái chỉ thấy tốc độ, xăng và một cái đèn đỏ. Phần còn lại nằm trong ổ cắm, chờ thợ máy. Nếu bày hết lên bảng đồng hồ thì anh ta chẳng nhìn gì cả, và đâm vào gốc cây với đầy đủ thông tin.')}</p>
${bang([t('On the first page', 'Trang đầu'), t('Agreed goal', 'Mục tiêu đã hẹn'), t('What you do when it is missed', 'Hụt thì làm gì')], [
    [t('Minutes until the first answer', 'Số phút tới câu trả lời đầu tiên'), t('under 15', 'dưới 15'), t('Look at the duty plan, not at the software', 'Xem lại lịch trực, đừng xem phần mềm')],
    [t('Of 100 drafts, sent unchanged', 'Trên 100 câu nháp, gửi nguyên'), '70', t('Read ten that were changed', 'Đọc mười câu bị sửa')],
    [t('Drafts rejected because of wrong facts', 'Câu nháp bị bỏ vì sai sự thật'), t('as few as possible, each one is read', 'càng ít càng tốt, câu nào cũng đọc'), t('Read all of them, today', 'Đọc hết, ngay hôm nay')],
  ])}
<p>${t('A number belongs on the first page only if somebody does something different when it changes. "Tokens used" fails this test. Khoa may want it, on page three.', 'Một con số chỉ được lên trang đầu nếu khi nó đổi thì có người làm khác đi. "Số token đã dùng" không qua được câu hỏi này. Anh Khoa có thể cần, cho nó vào trang ba.')}</p>

<h3>${t('First the queries', 'Truy vấn trước đã')}</h3>
<p>${t('Never begin in the chart tool. Begin with queries that you understand, then you can tell when a chart is lying. Save as <code>bao_cao.py</code>:', 'Đừng bao giờ bắt đầu trong công cụ vẽ. Hãy bắt đầu bằng truy vấn mà bạn hiểu, rồi bạn mới nhận ra lúc biểu đồ nói dối. Lưu thành <code>bao_cao.py</code>:')}</p>
${py(CODE['bao_cao.py'])}
${bash('python3 bao_cao.py')}
${ra(OUT['bao_cao.py'])}
${en ? '<p class="ghi-chu">Block 1, whole team: week, tickets, minutes until the first answer, with draft, sent unchanged, changed, rejected (each of 100), wrong facts (count). Block 2: wrong facts per 100 drafts, by depot (Bắc North, Nam South, Đông East). Block 3: the ten last rejected drafts, with reason, last scan and the customer’s message.</p>' : ''}
<p>${t('Read the first block as Dung would. Waiting: {{b1_cho}}, then {{b2_cho}} minutes, goal 15. Sent unchanged: {{b1_nguyen}}, then {{b2_nguyen}}, goal 70. Everything green. If you stop here, you go home early and you are wrong. Look one column to the right: wrong facts, {{b1_sai}}, then {{b2_sai}}.', 'Đọc khối đầu như anh Dũng sẽ đọc. Chờ: {{b1_cho}} rồi {{b2_cho}} phút, mục tiêu 15. Gửi nguyên: {{b1_nguyen}} rồi {{b2_nguyen}}, mục tiêu 70. Cái gì cũng xanh. Dừng ở đây thì bạn được về sớm, và bạn sai. Nhìn sang cột cuối: sai sự thật, {{b1_sai}} rồi {{b2_sai}}.')}</p>
<p>${t('Then divide. By agent? No, see below. By depot: North {{b2_bac}}, South {{b2_nam}}, East {{b2_dong}} of 100. One depot is on fire, and the average of three had covered it.', 'Rồi chia nhỏ ra. Chia theo nhân viên? Không, xem bên dưới. Chia theo kho: Bắc {{b2_bac}}, Nam {{b2_nam}}, Đông {{b2_dong}} trên 100. Một kho đang cháy, và con số trung bình của cả ba đã che mất nó.')}</p>

<h3>${t('Ten failures, read by hand', 'Tự đọc mười ca hỏng')}</h3>
<p>${t('Numbers say where. Only reading says why. Look at the third block: nearly all are from the East, the last scan says "out for delivery", and the customer writes "we have received it, why does it still say so?" The assistant repeats the system correctly. The system is wrong.', 'Con số cho biết hỏng ở đâu. Chỉ có đọc mới biết vì sao. Nhìn khối thứ ba: gần như đều là kho Đông, lượt quét cuối ghi "đang đi giao", còn khách thì nhắn "nhận rồi, sao còn báo vậy?". Trợ lý nhắc lại đúng điều hệ thống ghi. Chính hệ thống sai.')}</p>
${chu(t(`You:   Khoa, since Wednesday "delivered" has been arriving too late at the East depot.
       Did anything change there on Wednesday?
Khoa:  No. Nothing. ... Well, the six new phones. Dung bought them in the end.
You:   Good! Do they have a SIM card?
Khoa:  ... They send over the wifi of the depot. In the evening.`, `Bạn:   Anh Khoa ơi, từ thứ Tư, lượt quét "đã giao" của kho Đông về trễ quá.
       Hôm thứ Tư ở đó có gì thay đổi không anh?
Khoa:  Không. Có gì đâu. ... À, sáu cái điện thoại mới. Cuối cùng anh Dũng cũng mua.
Bạn:   Hay quá! Mà máy có gắn SIM không anh?
Khoa:  ... Nó gửi qua wifi ở kho. Buổi tối.`))}
<p>${t('Six SIM cards. No new prompt, no bigger model. And until they arrive, one line in the program: for the East depot no draft when the last scan says "out for delivery". The page shows the facts and Linh writes herself.', 'Sáu cái SIM. Không cần lời hỏi mới, không cần mô hình lớn hơn. Và trong lúc chờ SIM thì thêm một dòng vào chương trình: với kho Đông, lượt quét cuối là "đang đi giao" thì đừng soạn nháp. Trang vẫn hiện sự thật, còn Linh tự viết.')}</p>
<p>${t('By the way: the automatic stop of lesson 6.5 would have pulled the brake on that Wednesday, after three wrong facts among twenty drafts. We left it out of the simulation, so that you can see two whole weeks. The stop says <em>something is wrong</em>. The report says <em>where</em>.', 'Nhân tiện: nút tự dừng ở bài 6.5 đáng lẽ đã kéo phanh ngay hôm thứ Tư đó, sau ba câu sai trong hai mươi câu. Bản giả lập bỏ nó ra để bạn thấy đủ hai tuần. Nút dừng nói <em>có gì đó sai</em>. Báo cáo nói <em>sai ở đâu</em>.')}</p>

<h3>${t('Now the chart: Superset', 'Giờ mới tới biểu đồ: Superset')}</h3>
<p>${t('Superset is a free program that turns a database into charts in the browser. It runs on the customer’s own machine, which Khoa likes. Many companies already have it, or Metabase or Power BI: then use theirs. We tried the following on a Mac, version 6.1.0, on 23 December 2026.', 'Superset là phần mềm miễn phí biến CSDL thành biểu đồ trên trình duyệt. Nó chạy ngay trên máy của khách, nên anh Khoa thích. Nhiều công ty đã có sẵn nó, hoặc Metabase, Power BI: vậy thì dùng cái của họ. Các bước sau bọn mình đã làm thật trên máy Mac, bản 6.1.0, ngày 23/12/2026.')}</p>
${bash(`python3 -m pip install uv
uv venv --python 3.11 ss
curl -LO https://raw.githubusercontent.com/apache/superset/6.1.0/requirements/base.txt
grep '^[a-z].*==' base.txt > chot.txt
uv pip install --python ss/bin/python apache-superset==6.1.0 -r chot.txt`)}
<p>${t('The list <code>chot.txt</code> is not decoration. Without it, on that day, <code>superset db upgrade</code> stopped with these two errors, one after the other, because newer versions of its helpers no longer fit:', 'Danh sách <code>chot.txt</code> không phải để cho đẹp. Hôm đó, bỏ nó đi thì <code>superset db upgrade</code> dừng với hai lỗi sau, hết lỗi này tới lỗi kia, vì các thư viện phụ đã ra bản mới không còn khớp:')}</p>
${ra(`ModuleNotFoundError: No module named 'rich'
TypeError: SupersetMetastoreCache.__init__() got an unexpected keyword argument 'ignore_delete_many_errors'`)}
<p>${t('Then a small settings file, <code>superset_config.py</code>, and the first start:', 'Rồi một tệp cấu hình nhỏ, <code>superset_config.py</code>, và khởi động lần đầu:')}</p>
${ma('python', `SECRET_KEY = '${t('replace-with-a-long-random-text', 'thay-bang-mot-chuoi-dai-ngau-nhien')}'
PREVENT_UNSAFE_DB_CONNECTIONS = False      # ${t('only on your practice machine: Superset normally refuses SQLite files', 'chỉ cho máy tập: mặc định Superset không cho đọc tệp SQLite')}`)}
${bash(`export SUPERSET_CONFIG_PATH=$PWD/superset_config.py FLASK_APP=superset SUPERSET_HOME=$PWD/nha
ss/bin/superset db upgrade
ss/bin/superset fab create-admin --username hanh --firstname Hanh --lastname CSKH --email hanh@example.com --password tap
ss/bin/superset init
ss/bin/superset run -p 8088`)}
<p>${t('Without the second settings line it answers <code>SQLiteDialect_pysqlite cannot be used as a data source for security reasons.</code> That is sensible: a file path would let anybody with an account read files of the server. At Co Trang the log is in PostgreSQL, and Superset gets its own read-only account, as in lesson 3.1.', 'Thiếu dòng cấu hình thứ hai thì nó trả lời <code>SQLiteDialect_pysqlite cannot be used as a data source for security reasons.</code> Từ chối vậy là đúng: cho nhập đường dẫn tệp thì ai có tài khoản cũng đọc được tệp trên máy chủ. Ở Cò Trắng, nhật ký nằm trong PostgreSQL, và Superset có tài khoản chỉ đọc của riêng nó, như bài 3.1.')}</p>
<p>${t('Open <code>http://127.0.0.1:8088</code> and click:', 'Mở <code>http://127.0.0.1:8088</code> rồi bấm:')}</p>
<ol>
<li>${t('Settings → Database Connections (address <code>/databaseview/list/</code>) → <strong>+ Database</strong> → SQLite. As SQLAlchemy URI: <code>sqlite:////full/path/bao-cao.db</code>, with four slashes. Test connection, Connect.', 'Settings → Database Connections (địa chỉ <code>/databaseview/list/</code>) → <strong>+ Database</strong> → SQLite. Ô SQLAlchemy URI: <code>sqlite:////đường/dẫn/đầy/đủ/bao-cao.db</code>, bốn dấu gạch. Test connection, rồi Connect.')}</li>
<li>${t('Datasets → <strong>+ Dataset</strong>: database SQLite, schema main, table <code>duyet</code>. Create and explore dataset. Chart type: Bar Chart.', 'Datasets → <strong>+ Dataset</strong>: database SQLite, schema main, table <code>duyet</code>. Create and explore dataset. Kiểu biểu đồ: Bar Chart.')}</li>
<li>${t('X-axis: <code>ngay</code>. Time Grain: <em>Week starting Monday</em>. Dimensions: <code>kho</code>. Metrics → Custom SQL:', 'X-axis: <code>ngay</code>. Time Grain: <em>Week starting Monday</em>. Dimensions: <code>kho</code>. Metrics → Custom SQL:')}
${sql("100.0 * SUM(ly_do = 'sai sự thật') / SUM(co_nhap)")}</li>
<li>${t('Create chart. Save, give it a name, and under "Add to dashboard" type a new name: Friday report. Save &amp; go to dashboard.', 'Create chart. Bấm Save, đặt tên, và ở ô "Add to dashboard" gõ một tên mới: Báo cáo thứ Sáu. Save &amp; go to dashboard.')}</li>
</ol>
<p>${t('One bar towers over the others: depot East, second week. Now set the grain to <em>Day</em> for a moment. The bars jump wildly, because a depot has only about eight drafts a day, and one wrong draft makes more than ten percent. Too fine a grain shows noise, too coarse a grain hides the fire. A week fits here.', 'Một cột cao vọt lên: kho Đông, tuần thứ hai. Giờ thử đổi Time Grain về <em>Day</em> một lát. Các cột nhảy loạn, vì mỗi kho mỗi ngày chỉ có chừng tám câu nháp, sai một câu là đã hơn mười phần trăm. Chia quá mịn thì thấy toàn nhiễu, chia quá thô thì che mất đám cháy. Ở đây, theo tuần là vừa.')}</p>

<h3>${t('One number too many', 'Thừa một con số')}</h3>
<p>${t('Dung sees the dashboard and is delighted. "Can you add a bar for each agent?" Technically: one click, the name is in the log. Remember lesson 6.6. The day this chart appears, nobody rejects a draft any more, the wrong facts drop to zero, and the only alarm you have is dead. Say it in one sentence: "The people who press <em>wrong</em> are the reason we found the phones."', 'Anh Dũng xem trang tổng và rất thích. "Thêm cho anh mỗi nhân viên một cột được không?" Về kỹ thuật thì một cú bấm, tên có sẵn trong nhật ký. Nhớ lại bài 6.6. Ngày biểu đồ đó xuất hiện là ngày không ai dám bỏ câu nháp nữa, số câu sai rơi về không, và cái chuông duy nhất của bạn chết. Nói gọn trong một câu: "Nhờ có người dám bấm <em>sai</em> mà mình mới tìm ra mấy cái điện thoại."')}</p>
${chu(t(`Week 2, 18 to 23 January                               to Dung, Hanh, Khoa

Waiting       {{b2_cho}} minutes (goal 15)
Sent as is    {{b2_nguyen}} of 100 (goal 70)
Wrong facts   {{b2_sai}} drafts, all stopped by a person. {{b2_dong_sai}} of them: depot East, since Wednesday.
Why           The six new phones have no SIM card and send in the evening.
We did        No drafts for "out for delivery" at the East depot, until that is solved.
We need       Six SIM cards. Khoa, by Monday?`, `Tuần 2, 18 tới 23/1                        gửi anh Dũng, chị Hạnh, anh Khoa

Thời gian chờ  {{b2_cho}} phút (mục tiêu 15)
Gửi nguyên     {{b2_nguyen}} trên 100 (mục tiêu 70)
Sai sự thật    {{b2_sai}} câu nháp, đều được người chặn lại. {{b2_dong_sai}} câu là của kho Đông, từ thứ Tư.
Vì sao         Sáu điện thoại mới không có SIM, tới tối mới gửi lượt quét.
Đã làm         Tạm không soạn nháp cho đơn "đang đi giao" của kho Đông.
Đang cần       Sáu cái SIM. Thứ Hai có được không anh Khoa?`))}
${bay(t('Trap — a dashboard instead of a report.', 'Bẫy — có trang biểu đồ rồi thì khỏi báo cáo.'), t(
    'Charts do not ring. In the first month everybody opens the page, in the third nobody. Send these six lines every Friday, with one link, and finish with something you need. A report that needs nothing is not read twice.',
    'Biểu đồ không tự kêu. Tháng đầu ai cũng mở, tháng thứ ba thì không còn ai. Mỗi thứ Sáu hãy gửi sáu dòng như trên, kèm một đường link, và kết thúc bằng một thứ bạn cần. Báo cáo mà không cần gì thì không ai đọc lần thứ hai.'))}
${cl('info', `<p>${t(`Reports must not slow down the shop: ${cs('data-engineering', 'dataeng-0-2-khong-bao-cao-tren-prod', 'why reports do not run on the production database')} (being written). How to tell a story with data: ${cs('statistics-data-science', 'stats-ds-11-1-ke-chuyen', 'storytelling')} (being written).`, `Báo cáo không được làm chậm việc bán hàng: ${cs('data-engineering', 'dataeng-0-2-khong-bao-cao-tren-prod', 'vì sao không chạy báo cáo trên CSDL chính')} (đang soạn). Kể chuyện bằng dữ liệu: ${cs('statistics-data-science', 'stats-ds-11-1-ke-chuyen', 'kể chuyện')} (đang soạn).`)}</p>`)}
${cauAnh([
    ['The average is fine. One depot is not.', 'Trung bình thì ổn. Một kho thì không.', 'Everybody looks at the first number and relaxes', 'Khi ai cũng nhìn con số đầu rồi thở phào'],
    ['Did anything change there on Wednesday?', 'Hôm thứ Tư ở đó có gì thay đổi không anh?', 'You know when it began, but not why', 'Khi biết nó bắt đầu lúc nào mà chưa biết vì sao'],
    ['What would you do differently if this number changed?', 'Con số này mà đổi thì anh sẽ làm gì khác đi?', 'Somebody asks for one more chart', 'Khi có người xin thêm một biểu đồ'],
  ], en)}
${tap(en, t('three numbers for the clinic', 'ba con số cho phòng khám'), 20, `<p>${t('The clinic’s owner wants "a dashboard with everything". Choose three numbers for the first page. For each: the goal, and who does what when it is missed. Then name one number that you would refuse, with the reason.', 'Chủ phòng khám muốn "một trang có đủ mọi thứ". Chọn ba con số cho trang đầu. Mỗi con số: mục tiêu, và hụt thì ai làm gì. Rồi nêu một con số bạn sẽ từ chối, kèm lý do.')}</p>`,
    t('all three numbers have a name behind them, and none of them measures a single person.', 'cả ba con số đều có tên người lo, và không con số nào đo riêng một người.'),
    `<p>${t('Patients who did not come (goal under 5 of 100; reception calls the next on the list). Reminders with a wrong time (goal 0; the owner stops the program the same day). Minutes until a "fever" message is read (goal 10; the doctor changes the duty plan). Refused: messages per receptionist. She would answer the easy ones first.', 'Bệnh nhân hẹn mà không tới (mục tiêu dưới 5 trên 100; quầy gọi người kế tiếp). Tin nhắc sai giờ (mục tiêu 0; chủ phòng khám tắt chương trình ngay trong ngày). Số phút tới khi có người đọc tin báo sốt (mục tiêu 10; bác sĩ đổi lịch trực). Từ chối: số tin mỗi người ở quầy trả lời. Có nó thì ai cũng chọn tin dễ trả lời trước.')}</p>`)}
${thuatNgu([
    ['Dashboard', t('One page with the few numbers people act on', 'Một trang với vài con số mà người ta dựa vào để làm')],
    ['Superset', t('Free software for charts from a database', 'Phần mềm miễn phí vẽ biểu đồ từ CSDL')],
    [t('Segment', 'Chia nhóm (segment)'), t('The same number, divided by depot, day, kind', 'Cùng một con số, chia theo kho, ngày, loại')],
  ], en)}
${tomTat([
    t('Three numbers, and each one has a person who acts.', 'Ba con số, và mỗi con số có một người hành động.'),
    t('Divide the average before you believe it.', 'Chia nhỏ con số trung bình ra rồi hãy tin.'),
    t('Numbers say where, ten tickets say why.', 'Con số nói ở đâu, mười phiếu nói vì sao.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-7-lab-evals', '🧪 Lab 7')}.</p>`,
});
