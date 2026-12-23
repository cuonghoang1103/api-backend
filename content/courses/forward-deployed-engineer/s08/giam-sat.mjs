/** 8.6 — Bốn tín hiệu cho hệ thống nhỏ; tín hiệu cho câu lịch sự mà sai; tín hiệu xanh nói dối; hết hợp đồng thì ai đọc. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, ma, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-6-giam-sat', chuong: 8, so: '8.6',
  en: 'Knowing before the customer calls', vi: 'Biết trước khi khách gọi',
  moTa: 'Four signals for a small system, one of them for answers that are polite and wrong, and the name of the person who reads them in March.|||Bốn tín hiệu cho một hệ thống nhỏ, trong đó có một cái dành cho câu trả lời lịch sự mà sai, và tên người sẽ đọc chúng vào tháng ba.',
  L: (t, en) => `
<p class="lead">${t(
    'In lesson 7.6 the East depot was wrong from Wednesday to Saturday, and you found it in the report. Four days, {{b2_dong_sai}} wrong drafts, and a chart that explained everything beautifully, afterwards. How do you find it on Wednesday at eleven?',
    'Ở bài 7.6, kho Đông sai từ thứ Tư tới thứ Bảy, và bạn tìm ra nhờ báo cáo. Bốn ngày, {{b2_dong_sai}} câu nháp sai, và một biểu đồ giải thích mọi thứ thật đẹp, sau khi chuyện đã rồi. Làm sao để biết ngay mười một giờ sáng thứ Tư?')}</p>

<h3>${t('The canary', 'Con chim trong hầm mỏ')}</h3>
<p>${t('Miners took a small bird down with them. It did not measure gas, it could not explain anything. It stopped singing early, while there was still time to walk out. A good signal is like that: it does not know the cause, it is early, and everybody knows what to do when it falls silent.', 'Thợ mỏ ngày xưa mang theo một con chim nhỏ xuống hầm. Nó không đo khí độc, cũng không giải thích được gì. Nó chỉ ngừng hót sớm, khi người ta vẫn còn kịp đi ra. Tín hiệu tốt là vậy: nó không biết nguyên nhân, nó tới sớm, và ai cũng biết phải làm gì khi nó im.')}</p>
<p>${t(`Big systems have hundreds of signals and people who look at them all night (${cs('observability-monitoring', 'obs-9-1-loi-hua-danh-thuc', 'an alert is a promise to wake somebody')}). Co Trang has Khoa. So: four signals, silent when all is well, and each with a name and an action.`, `Hệ thống lớn có hàng trăm tín hiệu và người ngồi nhìn cả đêm (${cs('observability-monitoring', 'obs-9-1-loi-hua-danh-thuc', 'mỗi cảnh báo là một lời hứa sẽ đánh thức ai đó')}). Cò Trắng có anh Khoa. Vậy thì: bốn tín hiệu, ổn thì im lặng, và cái nào cũng có tên người và việc phải làm.`)}</p>
${bang([t('Signal', 'Tín hiệu'), t('It rings when', 'Kêu khi nào'), t('It finds', 'Bắt được chuyện gì'), t('Who does what', 'Ai làm gì')], [
    [t('Waiting ticket', 'Phiếu chờ'), t('the oldest waits longer than 30 minutes', 'phiếu lâu nhất chờ quá 30 phút'), t('nobody on duty, page closed', 'không ai trực, trang bị đóng'), t('Hanh: who is on duty?', 'chị Hạnh: ai đang trực?')],
    [t('Drafts', 'Câu nháp'), t('3 of the last 20 rejected as wrong', '3 trong 20 câu gần nhất bị bỏ vì sai'), t('<strong>polite but wrong</strong>', '<strong>lịch sự mà sai</strong>'), t('Hanh: read them', 'chị Hạnh: đọc mấy câu đó')],
    [t('Clock', 'Đồng hồ'), t('data comes from the future', 'dữ liệu tới từ tương lai'), t('wrong time on the server', 'giờ máy chủ sai'), 'Khoa'],
    [t('Fresh scans', 'Lượt quét'), t('a depot is silent for 2 hours in working time', 'một kho im lặng 2 tiếng trong giờ làm'), t('phones, wifi, the app at that depot', 'điện thoại, wifi, app ở kho đó'), 'Khoa'],
  ])}
<p>${t('The page itself has no line here. If it is down, Linh knows it before any program does.', 'Riêng trang web thì không có dòng nào ở đây. Nó mà sập thì Linh biết trước mọi chương trình.')}</p>

<h3>${t('A threshold from your own data', 'Ngưỡng lấy từ chính dữ liệu của mình')}</h3>
<p>${t(`Why two hours for a silent depot? Not because it is round. We looked at three weeks of November, every quarter of an hour in working time, every depot: the longest natural silence was {{v_tuoi}} minutes, on a Monday morning. Twice that is a good distance from false alarms, and still the same morning. (${cs('observability-monitoring', 'obs-9-2-nguong-suy-ra', 'Three ways to find a threshold')}.)`, `Vì sao là hai tiếng im lặng? Không phải vì nó tròn. Bọn mình nhìn ba tuần của tháng Mười Một, cứ mười lăm phút một lần trong giờ làm, từng kho: quãng im lặng tự nhiên dài nhất là {{v_tuoi}} phút, vào một sáng thứ Hai. Gấp đôi chừng đó thì đủ xa để khỏi báo nhầm, mà vẫn còn trong buổi sáng. (${cs('observability-monitoring', 'obs-9-2-nguong-suy-ra', 'Ba cách tìm ra một ngưỡng')}.)`)}</p>
<p>${t('You already have the program, <code>giam_sat.py</code> from lesson 8.2. Started alone, it plays four situations, all at 14:06 on 24 November, with the database as it was at that minute. In the last three we broke one thing on purpose:', 'Bạn đã có chương trình rồi, <code>giam_sat.py</code> ở bài 8.2. Chạy một mình thì nó diễn bốn tình huống, đều là 14:06 ngày 24/11, với CSDL đúng như phút đó. Ở ba tình huống sau, bọn mình cố ý làm hỏng một thứ:')}</p>
${bash('python3 giam_sat.py')}
${ra(OUT['giam_sat.py'])}
${en ? '<p class="ghi-chu">ổn = fine, BÁO = alarm. 1. A normal day. 2. The phones of depot East have not been able to send since 9:00: East has nothing new for {{v_dong_phut}} minutes → Khoa: phones or network at that depot. 3. Polite but wrong drafts: 3 of the last 12 rejected → Hanh: read them, switch the assistant off if it has not done so itself. 4. The server runs on UTC: the newest scan is −420 minutes old → Khoa: data from the future, the clock or time zone of this machine is wrong.</p>' : ''}
<p>${t('Situation 2 is the Wednesday of the new phones. It rings at eleven in the morning, before Linh has seen many wrong drafts, and it says to whom you should talk. Nobody had to write a rule about SIM cards. The bird does not know about SIM cards.', 'Tình huống 2 chính là hôm thứ Tư có điện thoại mới. Nó kêu từ mười một giờ sáng, khi Linh chưa gặp mấy câu nháp sai, và nó nói phải tìm ai. Không ai phải viết một luật về SIM cả. Con chim không biết gì về SIM.')}</p>

<h3>${t('Green can lie', 'Màu xanh cũng biết nói dối')}</h3>
<p>${t('Compare situations 1 and 4, only the first line. On a normal day the oldest ticket has waited 7 minutes. With the wrong clock: 0 minutes, better than ever. Why? The page believes that it is seven in the morning, so no ticket has arrived yet. An empty list looks like a perfect team. Keep this in mind for lesson 8.8.', 'So tình huống 1 với tình huống 4, chỉ nhìn dòng đầu. Ngày bình thường, phiếu lâu nhất chờ 7 phút. Đồng hồ sai thì: 0 phút, đẹp chưa từng thấy. Vì sao? Trang tưởng bây giờ là bảy giờ sáng, nên chưa có phiếu nào tới. Danh sách trống trông y như một nhóm làm việc hoàn hảo. Nhớ chuyện này cho bài 8.8.')}</p>
<p>${t('So for every signal ask: how would this look if nothing worked at all? If the answer is "green", you need a second signal that has to see <em>something</em>. Fresh scans are such a signal: silence is never good news there.', 'Vậy với mỗi tín hiệu, hãy hỏi: nếu chẳng có gì chạy cả thì nó trông thế nào? Câu trả lời mà là "xanh" thì bạn cần thêm một tín hiệu bắt buộc phải nhìn thấy <em>cái gì đó</em>. Lượt quét là một tín hiệu như vậy: ở đó, im lặng không bao giờ là tin vui.')}</p>

<h3>${t('Where does it ring, and until when?', 'Nó kêu ở đâu, và tới bao giờ?')}</h3>
<p>${t('Start it every five minutes. In real use, <code>that</code> reads the live data, prints the lines and ends with 1 if something is wrong. On Linux the scheduler of the machine is enough. While you are there, enter the other three jobs that nobody will remember to do by hand: new tickets, backup, and deleting after 90 days, which you promised in lesson 6.6. All of them for the user of the assistant, with <code>sudo crontab -u troly -e</code>. In the crontab of root, the files would belong to root, and the page could not write them any more:', 'Cho nó chạy năm phút một lần. Dùng thật thì thêm chữ <code>that</code>: nó đọc dữ liệu đang sống, in ra các dòng, và kết thúc bằng số 1 nếu có chuyện. Trên Linux, bộ hẹn giờ của máy là đủ. Nhân tiện ghi luôn ba việc nữa mà sẽ không ai nhớ làm bằng tay: nạp phiếu mới, sao lưu, và xoá dữ liệu quá 90 ngày, điều bạn đã hứa ở bài 6.6. Tất cả đặt cho người dùng riêng của trợ lý, bằng <code>sudo crontab -u troly -e</code>. Đặt nhầm vào crontab của root thì tệp thuộc về root, và trang không ghi vào được nữa:')}</p>
${ma('bash', `*/5 * * * *        cd /opt/tro-ly && python3 van_hanh.py nap >> tu-chay.log 2>&1
*/5 8-17 * * 1-6   cd /opt/tro-ly && python3 van_hanh.py trang-thai > trang-thai.txt 2>&1
0 12,18 * * *      cd /opt/tro-ly && python3 van_hanh.py sao-luu >> tu-chay.log 2>&1
0 19 * * *         cd /opt/tro-ly && python3 van_hanh.py don-dem >> tu-chay.log 2>&1`)}
<p>${t('The hours are the hours of the server, and so is the time zone. The backup also runs on Sunday: the alarm rings after 26 hours, and with a free Sunday it would ring every Monday morning for nothing. We ran all four commands by hand, but have not let these four lines run for a day.', 'Giờ ở đây là giờ của máy chủ, kể cả múi giờ. Sao lưu chạy cả Chủ nhật: chuông báo khi quá 26 giờ, nghỉ Chủ nhật thì sáng thứ Hai nào nó cũng kêu vô ích. Bọn mình đã chạy tay cả bốn lệnh, nhưng chưa để đúng bốn dòng này tự chạy trọn một ngày.')}</p>
<p>${t(`(<code>van_hanh.py</code> comes in the next lesson. How cron works: ${cs('linux-bash', 'lnx-11-2-cron-timer', 'lesson 11.2 of the Linux course')}.) And how does it reach a person? Use what they already look at: the chat group of the team, or an email. We have not connected one for this course, because it needs a real account of a real customer. Until then Khoa opens <code>trang-thai.txt</code> with his first coffee.`, `(<code>van_hanh.py</code> có ở bài sau. Cron chạy thế nào: ${cs('linux-bash', 'lnx-11-2-cron-timer', 'bài 11.2 của khoá Linux')}.) Còn làm sao để tới được một con người? Dùng thứ mà họ vốn đã nhìn: nhóm chat của cả nhóm, hoặc email. Khoá này chưa nối cái nào, vì phải có tài khoản thật của một khách thật. Trong lúc chờ, anh Khoa mở <code>trang-thai.txt</code> cùng ly cà phê đầu ngày.`)}</p>
${chu(t(`Who listens                                          signed by Hanh and Khoa

Signal           Until 26 January   After that          When he or she is away
Waiting ticket   Hanh               Hanh                Linh
Drafts           you, then Hanh     Hanh                Linh: switch off, ask later
Clock, scans     you, then Khoa     Khoa                the software company, by phone

Tested once on purpose: 15 January, 10:00. We stop the scans for the test database.
Who called whom, after how many minutes? ______`, `Ai nghe                                              chị Hạnh và anh Khoa ký

Tín hiệu         Tới 26/1           Sau đó              Người đó vắng thì
Phiếu chờ        chị Hạnh           chị Hạnh            Linh
Câu nháp         bạn, rồi chị Hạnh  chị Hạnh            Linh: tắt trước, hỏi sau
Đồng hồ, quét    bạn, rồi anh Khoa  anh Khoa            hãng phần mềm, gọi điện

Cố ý thử một lần: 15/1, 10:00. Ta ngừng lượt quét ở CSDL thử.
Ai gọi cho ai, sau mấy phút? ______`))}
<p>${t('The middle column is the reason for this whole table. On 27 January you are gone. A signal without a reader is a lamp in a cupboard.', 'Cột giữa mới là lý do của cả cái bảng này. Ngày 27/1 bạn không còn ở đó. Tín hiệu không có người đọc là ngọn đèn để trong tủ.')}</p>
${bay(t('Trap — ringing too often.', 'Bẫy — kêu nhiều quá.'), t(
    'In the first week you want to see everything, so you set the limits low. By Thursday it has rung eleven times for nothing, and Khoa has muted it. The twelfth is real. If a signal rings and nobody has to do anything, change the limit the same day or delete the signal.',
    'Tuần đầu bạn muốn thấy hết, nên đặt ngưỡng thật thấp. Tới thứ Năm nó đã kêu mười một lần vô ích, và anh Khoa tắt tiếng. Lần thứ mười hai là thật. Tín hiệu nào kêu mà không ai phải làm gì thì đổi ngưỡng ngay trong ngày, hoặc xoá nó đi.'))}
${cauAnh([
    ['How would this look if nothing worked at all?', 'Nếu chẳng có gì chạy cả thì cái này trông thế nào?', 'Everything is green and you are suspicious', 'Khi mọi thứ đều xanh và bạn thấy nghi'],
    ['The longest quiet time in November was {{v_tuoi}} minutes, so we ring at 120.', 'Quãng im lặng dài nhất hồi tháng Mười Một là {{v_tuoi}} phút, nên mình đặt 120.', 'Somebody asks where your limit comes from', 'Khi có người hỏi cái ngưỡng ở đâu ra'],
    ['Who reads this after the 26th?', 'Sau ngày 26 thì ai đọc cái này?', 'A beautiful alert without an owner', 'Khi có một cảnh báo thật đẹp mà không có chủ'],
  ], en)}
${tap(en, t('three birds for the clinic', 'ba con chim cho phòng khám'), 20, `<p>${t('The reminder program of the clinic runs every evening. Choose three signals. For each: when does it ring, who does what? One of them must notice that the program did not run at all, and one must notice reminders that arrive but are wrong.', 'Chương trình nhắc lịch của phòng khám chạy mỗi tối. Chọn ba tín hiệu. Mỗi cái: khi nào kêu, ai làm gì? Một cái phải nhận ra là chương trình không hề chạy, và một cái phải nhận ra tin nhắc có tới nhưng sai.')}</p>`,
    t('you can say for each signal how it looks when the power is off.', 'với mỗi tín hiệu, bạn nói được nó trông thế nào khi mất điện.'),
    `<p>${t('Not run at all: every evening one reminder goes to the telephone of the reception. No message by 19:00 means trouble, the silence is the signal. Wrong: the number of patients who come at the wrong time, counted by the reception with a pencil, more than two a day. Too many: more reminders than appointments in the calendar. With the power off, the first one is silent, and that is an alarm here.', 'Không hề chạy: tối nào cũng có một tin gửi vào điện thoại của quầy. 19:00 chưa có tin là có chuyện, chính sự im lặng là tín hiệu. Sai: số bệnh nhân tới nhầm giờ, quầy đếm bằng bút chì, quá hai người một ngày. Nhiều quá: số tin nhắc nhiều hơn số lịch hẹn. Mất điện thì cái đầu tiên im lặng, và ở đây im lặng chính là báo động.')}</p>`)}
${thuatNgu([
    [t('Threshold', 'Ngưỡng (threshold)'), t('The value at which a signal rings', 'Mức mà tới đó thì tín hiệu kêu')],
    [t('Freshness', 'Độ tươi (freshness)'), t('How old the newest data is', 'Dữ liệu mới nhất đã cũ bao lâu')],
    [t('Dead man’s switch', 'Dead man’s switch'), t('An alarm that rings when a sign of life is missing', 'Báo động khi thiếu dấu hiệu còn sống')],
  ], en)}
${tomTat([
    t('Few signals, each with a name and an action.', 'Ít tín hiệu thôi, cái nào cũng có tên người và việc phải làm.'),
    t('Ask how it looks when nothing works.', 'Hỏi xem nó trông thế nào khi chẳng có gì chạy.'),
    t('A signal without a reader is a lamp in a cupboard.', 'Tín hiệu không có người đọc là ngọn đèn để trong tủ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-7-runbook', t('8.7 the runbook', '8.7 sổ tay vận hành'))}.</p>`,
});
