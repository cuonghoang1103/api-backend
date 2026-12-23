/** 1.5 — Đo mức hiện tại (baseline) bằng SQL; bẫy closed_at. Kết quả chạy thật từ _ma.mjs. */
import { bai, bang, bash, bay, cauAnh, cl, fd, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-1-5-do-muc-hien-tai', chuong: 1, so: '1.5',
  en: 'Measure today, before you change anything', vi: 'Đo mức hiện tại, trước khi đổi bất cứ gì',
  moTa: 'Count tickets per day, reply times and repeats with SQL, and catch a column that lies.|||Đếm phiếu mỗi ngày, thời gian trả lời và số lần hỏi lại bằng SQL, và bắt quả tang một cột nói dối.',
  L: (t, en) => `
<p class="lead">${t(
    'In three months someone will ask: "Did it help?" You can answer only if you measured before you started. That first measurement is called the <strong>baseline</strong>, and nobody can go back and take it later.',
    'Ba tháng nữa sẽ có người hỏi: "Có đỡ hơn không?" Bạn chỉ trả lời được nếu đã đo trước khi bắt đầu. Lần đo đầu tiên đó gọi là <strong>baseline (mức ban đầu)</strong>, và không ai quay ngược lại để đo bù được.')}</p>

<h3>${t('Step on the scale first', 'Bước lên cân trước đã')}</h3>
<p>${t('Someone who starts a diet without weighing themselves will feel lighter after a week. The feeling may even be true. They just cannot show it to anybody.', 'Người bắt đầu ăn kiêng mà không cân thử thì sau một tuần cũng thấy mình nhẹ hơn. Có khi đúng thật. Chỉ là không chứng minh được với ai.')}</p>

<h3>${t('Question 1: how many tickets a day?', 'Câu 1: mỗi ngày bao nhiêu phiếu?')}</h3>
<p>${t('Dung said 150. Save this as <code>theo-ngay.sql</code> and run it with <code>hoi.py</code>.', 'Anh Dũng nói 150. Lưu đoạn này thành <code>theo-ngay.sql</code> rồi chạy bằng <code>hoi.py</code>.')}</p>
${sql(CODE['c15-theo-ngay.sql'])}
${bash('python3 hoi.py theo-ngay.sql')}
${ra(OUT['c15-theo-ngay.sql'])}
<p>${t(
    'Two pieces are new. <code>strftime(\'%w\', …)</code> turns a date into the day of the week, 1 for Monday. <code>COUNT(DISTINCT date(…))</code> counts how many different Mondays there were, so the last column is an average per day.',
    'Có hai thứ mới. <code>strftime(\'%w\', …)</code> đổi ngày thành thứ trong tuần, 1 là thứ Hai. <code>COUNT(DISTINCT date(…))</code> đếm xem có mấy ngày thứ Hai khác nhau, nhờ vậy cột cuối là trung bình mỗi ngày.')}</p>
<p>${t(
    '1,296 tickets in 24 working days make <strong>54 a day</strong>, a third of what Dung felt. Mondays are the worst with 68.5. Hanh was right about Mondays, and Dung’s feeling has a cause too: he walks past a room where the phone keeps ringing.',
    '1.296 phiếu trong 24 ngày làm việc là <strong>54 phiếu một ngày</strong>, bằng một phần ba điều anh Dũng cảm thấy. Thứ Hai tệ nhất với 68,5. Chị Hạnh nói đúng về thứ Hai, còn cảm giác của anh Dũng cũng có lý do: anh đi ngang một căn phòng điện thoại reo liên tục.')}</p>

<h3>${t('Question 2: how long do customers wait?', 'Câu 2: khách phải chờ bao lâu?')}</h3>
${sql(CODE['c15-thoi-gian.sql'])}
${ra(OUT['c15-thoi-gian.sql'])}
<p>${t(
    '<code>julianday</code> turns a time into a number of days, so subtracting gives days; times 1,440 gives minutes, times 24 gives hours. First reply after <strong>36.7 minutes</strong>, closed after <strong>4.4 hours</strong>.',
    '<code>julianday</code> đổi thời điểm thành số ngày, nên trừ nhau ra số ngày; nhân 1.440 ra phút, nhân 24 ra giờ. Trả lời đầu tiên sau <strong>36,7 phút</strong>, đóng phiếu sau <strong>4,4 giờ</strong>.')}</p>
<p>${t('4.4 hours is what the monthly report says. Before you repeat it, ask when tickets are closed.', '4,4 giờ chính là số trong báo cáo tháng. Trước khi nhắc lại nó, hãy hỏi phiếu được đóng vào lúc nào.')}</p>
${sql(CODE['c15-gio-dong.sql'])}
${ra(OUT['c15-gio-dong.sql'])}
<p>${t(
    '918 of 1,284 closed tickets, 71%, were closed in the hour after 17:00. No customer has a problem that ends exactly before the agents go home. The column <code>closed_at</code> does not say when the problem was solved. It says when Hanh’s team cleans up. Her interview had already told us.',
    '918 trên 1.284 phiếu đã đóng, tức 71%, được đóng trong khoảng từ 17 giờ tới 18 giờ. Không khách nào có vấn đề kết thúc đúng lúc nhân viên sắp về. Cột <code>closed_at</code> không cho biết khi nào vấn đề được giải quyết. Nó cho biết khi nào nhóm chị Hạnh dọn dẹp. Buổi phỏng vấn đã nói trước điều này.')}</p>
${bay(t('Trap — a column name is a promise nobody checked.', 'Bẫy — tên cột là lời hứa chưa ai kiểm.'), t(
    'Had you built an assistant to "cut the closing time from 4.4 hours to 1", you could have reached the goal by closing tickets earlier. No customer would have noticed. Before you use a time column, look at the hours in it. A tall bar at one hour means a habit or a nightly job, not reality.',
    'Nếu bạn dựng trợ lý để "giảm thời gian đóng từ 4,4 giờ xuống 1 giờ", bạn có thể đạt mục tiêu chỉ bằng cách bấm đóng sớm hơn. Không khách nào thấy khác. Trước khi dùng một cột thời gian, hãy xem nó dồn vào giờ nào. Một cột cao vọt ở một giờ là dấu của thói quen hoặc của tác vụ chạy đêm, không phải của thực tế.'))}

<h3>${t('Question 3: how many ask twice?', 'Câu 3: bao nhiêu người phải hỏi lại?')}</h3>
${sql(CODE['c15-hoi-lai.sql'])}
${ra(OUT['c15-hoi-lai.sql'])}
<p>${t(
    'Read it as: "Count the tickets for which an earlier ticket exists, about the same order, less than a quarter of a day before." At least 81. More than that in reality, because 43% of the tickets have no order code in the field.',
    'Đọc là: "Đếm những phiếu mà trước đó chưa tới một phần tư ngày đã có một phiếu khác về cùng đơn." Ít nhất 81. Thực tế còn nhiều hơn, vì 43% số phiếu để trống ô mã đơn.')}</p>

<h3>${t('Question 4: what are they about?', 'Câu 4: họ hỏi về chuyện gì?')}</h3>
${ra(OUT['c15-loai.sql'])}
<p>${t(
    'Nobody can build on this column. 485 empty, 103 "other", and five names for a late order. You will label 50 tickets yourself in the lab. That takes 20 minutes and is more honest than any chart of this column.',
    'Không ai xây gì lên cột này được. 485 ô trống, 103 ô "khác", và năm cái tên cho cùng chuyện đơn trễ. Ở bài lab, bạn sẽ tự gán nhãn 50 phiếu. Việc đó mất 20 phút và trung thực hơn mọi biểu đồ vẽ từ cột này.')}</p>

<h3>${t('Work time is not waiting time', 'Giờ công khác giờ chờ')}</h3>
${bang(['', t('Measures', 'Đo cái gì'), t('Source', 'Lấy từ'), t('Today', 'Hôm nay')], [
    [t('<strong>Work time</strong>', '<strong>Giờ công</strong>'), t('How long hands are busy', 'Tay người bận bao lâu'), t('Stopwatch, 40 tickets', 'Bấm giờ, 40 phiếu'), t('4 min 48 s per ticket', '4 phút 48 giây một phiếu')],
    [t('<strong>Waiting time</strong>', '<strong>Giờ chờ</strong>'), t('How long the customer waits', 'Khách chờ bao lâu'), '<code>opened_at → first_reply_at</code>', t('36.7 minutes', '36,7 phút')],
  ])}
<p>${t(
    'Multiply: 54 tickets × 288 seconds = 4.3 hours of work a day. Four agents work 32 hours together. So answering tickets fills <strong>about 14%</strong> of their day. Something else fills the rest, and the customer’s request never mentioned it. Ask Hanh tomorrow: "What else does the team do?" This one multiplication may be the most valuable line of your whole study.',
    'Nhân thử: 54 phiếu × 288 giây = 4,3 giờ công một ngày. Bốn nhân viên cộng lại làm 32 giờ. Vậy trả lời phiếu chỉ chiếm <strong>chừng 14%</strong> ngày làm việc của họ. Phần còn lại là việc khác, và yêu cầu của khách không hề nhắc tới. Ngày mai hãy hỏi chị Hạnh: "Ngoài ra nhóm mình còn làm gì ạ?" Một phép nhân này có thể là dòng đáng giá nhất của cả đợt khảo sát.')}</p>
${cl('info', `<p>${t(
    '<strong>Hanh answered:</strong> "Mostly we call customers for the drivers, to arrange a second delivery. And we type orders for shops that send lists on Zalo." Write it down. It is outside the request, and it may be worth more than the request.',
    '<strong>Chị Hạnh trả lời:</strong> "Chủ yếu tụi chị gọi khách giúp tài xế, hẹn giao lại lần hai. Rồi nhập đơn cho những shop gửi danh sách qua Zalo." Ghi lại. Chuyện này nằm ngoài yêu cầu, và có thể đáng giá hơn chính yêu cầu.')}</p>`)}

<h3>${t('The baseline sheet', 'Bảng mức ban đầu')}</h3>
<p>${t('One table, kept unchanged until the end of the project. Save it as <code>khao-sat/muc-ban-dau.md</code>.', 'Một bảng, giữ nguyên tới hết dự án. Lưu thành <code>khao-sat/muc-ban-dau.md</code>.')}</p>
${bang([t('Number', 'Con số'), t('Value', 'Giá trị'), t('How measured', 'Đo bằng cách'), t('Weak point', 'Chỗ yếu')], [
    [t('Tickets per working day', 'Phiếu mỗi ngày làm việc'), '54', t('SQL, 2–28 Nov 2026', 'SQL, 2–28/11/2026'), t('One month, not Tet', 'Mới một tháng, chưa có Tết')],
    [t('First reply, mean', 'Trả lời đầu, trung bình'), t('36.7 min', '36,7 phút'), 'SQL', t('Office hours only', 'Chỉ tính giờ hành chính')],
    [t('Work time per ticket', 'Giờ công một phiếu'), '4:48', t('Stopwatch', 'Bấm giờ'), t('One agent, 40 tickets', 'Một nhân viên, 40 phiếu')],
    [t('Second question within 6 hours', 'Hỏi lại trong 6 giờ'), t('at least 81', 'ít nhất 81'), 'SQL', t('43% without code', '43% không có mã')],
  ])}
${cauAnh([
    ['Can we agree on these numbers as our starting point?', 'Mình thống nhất lấy các con số này làm điểm xuất phát nhé?', 'After you present the baseline', 'Sau khi trình bày mức ban đầu'],
    ['This column shows when tickets were closed, not when they were solved.', 'Cột này cho biết lúc đóng phiếu, không phải lúc giải quyết xong.', 'Explaining a misleading number', 'Khi giải thích một con số gây hiểu lầm'],
  ], en)}
${tap(en, t('two more questions', 'hai câu nữa'), 20, `<ol><li>${t('Which channel waits longest for the first reply?', 'Kênh nào phải chờ câu trả lời đầu tiên lâu nhất?')}</li><li>${t('How many tickets arrive before noon?', 'Bao nhiêu phiếu tới trước 12 giờ trưa?')}</li></ol>`,
    t('you can say in one sentence what each number means for the customer.', 'bạn nói được trong một câu mỗi con số có nghĩa gì với khách.'),
    `${sql(`SELECT channel, ROUND(AVG((julianday(first_reply_at) - julianday(opened_at)) * 1440), 1) AS phut
FROM tickets GROUP BY channel ORDER BY phut DESC;

SELECT SUM(time(opened_at) < '12:00:00') AS truoc_trua, COUNT(*) AS tat_ca FROM tickets;`)}
<p>${t('Run them one at a time. The channels differ by only a few minutes, so no channel is being neglected. More than half of the tickets come before noon, which matters when you plan who watches the assistant.', 'Chạy từng câu. Các kênh chỉ lệch nhau vài phút, nên không có kênh nào bị bỏ rơi. Hơn nửa số phiếu tới trước trưa, điều này quan trọng khi bạn xếp ai theo dõi trợ lý.')}</p>`)}
${thuatNgu([
    ['Baseline', t('The numbers before any change', 'Các con số trước khi thay đổi')], ['<code>COUNT(DISTINCT x)</code>', t('How many different values, not how many rows', 'Có bao nhiêu giá trị khác nhau, không phải bao nhiêu dòng')],
    ['<code>EXISTS (…)</code>', t('True if the inner query finds at least one row', 'Đúng nếu câu bên trong tìm được ít nhất một dòng')],
  ], en)}
${tomTat([
    t('Measure before you change anything. Nobody can do it later.', 'Đo trước khi đổi bất cứ gì. Sau này không ai đo bù được.'),
    t('Look at the hours inside a time column before you trust it.', 'Xem giờ giấc bên trong một cột thời gian rồi hãy tin nó.'),
    t('Work time and waiting time are two different problems.', 'Giờ công và giờ chờ là hai vấn đề khác nhau.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-6-du-lieu-co-that-khong', t('1.6 is the data really there?', '1.6 dữ liệu có thật không?'))}</p>`,
});
