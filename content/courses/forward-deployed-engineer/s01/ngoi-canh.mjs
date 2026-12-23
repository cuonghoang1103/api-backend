/** 1.3 — Ngồi cạnh xem làm và bấm giờ. Số liệu: quan-sat-linh.csv + do_quan_sat.py (chạy thật). */
import { bai, bang, bash, bay, cauAnh, chu, cl, fd, py, ra, tap, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-1-3-ngoi-canh', chuong: 1, so: '1.3',
  en: 'Sit next to the person who does the work', vi: 'Ngồi cạnh người làm việc đó',
  moTa: 'How to watch without disturbing, what to write down, and what 40 timed tickets say about where the time goes.|||Cách quan sát mà không làm phiền, ghi lại những gì, và 40 phiếu bấm giờ nói gì về chỗ mất thời gian.',
  L: (t, en) => `
<p class="lead">${t(
    'People describe their work the way it should be. Their hands do it the way it is. An hour next to somebody shows you steps that no interview ever mentions, because they have become invisible to the person doing them.',
    'Người ta kể công việc theo cách nó nên diễn ra. Còn đôi tay thì làm theo cách nó đang diễn ra. Ngồi cạnh một tiếng, bạn thấy những bước mà không buổi phỏng vấn nào nhắc tới, vì chính người làm cũng không còn để ý.')}</p>

<h3>${t('Tying your shoes', 'Buộc dây giày')}</h3>
<p>${t(
    'Try to explain on the phone how you tie your shoelaces. You will skip half of it. Now let somebody watch you do it. Work that people repeat fifty times a day is like that.',
    'Thử giải thích qua điện thoại cách bạn buộc dây giày. Bạn sẽ bỏ sót một nửa. Còn để người khác nhìn bạn buộc thì khác hẳn. Việc lặp lại năm mươi lần một ngày cũng vậy.')}</p>

<h3>${t('How to do it well', 'Làm thế nào cho tốt')}</h3>
<ol>
<li>${t('<strong>Ask the person, not only the boss.</strong> "I want to see what makes the work slow. I am not checking you. May I sit here?"', '<strong>Xin phép chính người đó, đừng chỉ xin sếp.</strong> "Mình muốn xem điều gì làm việc này chậm. Mình không chấm điểm bạn. Mình ngồi đây được không?"')}</li>
<li>${t('<strong>Choose a normal day and a bad day.</strong> At Co Trang the bad day is Monday.', '<strong>Chọn một ngày bình thường và một ngày tệ.</strong> Ở Cò Trắng, ngày tệ là thứ Hai.')}</li>
<li>${t('<strong>Do not help and do not teach.</strong> If you show a shortcut, you are now watching your own process.', '<strong>Đừng giúp, đừng dạy.</strong> Bạn mà chỉ một phím tắt, từ lúc đó bạn đang xem quy trình của chính mình.')}</li>
<li>${t('<strong>Write times, not judgements.</strong> "08:44, copies the code, opens the second window", not "clumsy".', '<strong>Ghi giờ, đừng ghi nhận xét.</strong> "08:44, chép mã, mở cửa sổ thứ hai", không ghi "lóng ngóng".')}</li>
<li>${t('<strong>Keep questions for the pauses.</strong> "You opened a notebook just now. What is in it?"', '<strong>Để dành câu hỏi cho lúc nghỉ.</strong> "Lúc nãy bạn mở cuốn sổ. Trong đó có gì vậy?"')}</li>
<li>${t('<strong>Thank them and show what you wrote.</strong> They will correct you, and that is the best part.', '<strong>Cảm ơn và cho họ xem điều bạn ghi.</strong> Họ sẽ sửa cho bạn, và đó là phần quý nhất.')}</li>
</ol>

<h3>${t('What Linh’s hands told us', 'Đôi tay của Linh kể gì')}</h3>
<p>${t('One ticket, written down as it happened:', 'Một phiếu, ghi đúng như nó diễn ra:')}</p>
${chu(t(`08:44  Zalo message: "where is my order", no code in it
       copies the phone number, pastes it into the order system: nothing
       types it again with +84: found
       East depot, no scan today
       opens her own notebook, finds the driver's number, calls
       no answer, waits, calls again: "delivered in half an hour"
       types the reply by hand
08:51  done. The ticket stays open until 17:30`, `08:44  Khách nhắn Zalo: "đơn của mình tới đâu rồi", không có mã
       chép số điện thoại, dán vào phần mềm: không ra
       gõ lại với +84: ra
       kho Đông, hôm nay chưa có lượt quét nào
       mở cuốn sổ riêng, tìm số tài xế, gọi
       không ai nghe, chờ, gọi lại: "nửa tiếng nữa em giao"
       tự gõ câu trả lời
08:51  xong. Phiếu vẫn để mở tới 17:30`))}
<p>${t('Four windows, one paper notebook, two phone calls. In the interview it was called "looking up the order".', 'Bốn cửa sổ, một cuốn sổ giấy, hai cuộc gọi. Trong buổi phỏng vấn, tất cả chỉ được gọi là "tra đơn".')}</p>

<h3>${t('Forty tickets with a stopwatch', 'Bốn mươi phiếu và chiếc đồng hồ bấm giờ')}</h3>
<p>${t('You sat with Linh on two half-days and split each ticket into three parts: searching, calling, typing the reply. The times in seconds are in <code>quan-sat-linh.csv</code>. Save this as <code>do_quan_sat.py</code> in the customer folder:', 'Bạn ngồi với Linh hai buổi và tách mỗi phiếu thành ba phần: tìm, gọi điện, gõ trả lời. Thời gian tính bằng giây nằm trong <code>quan-sat-linh.csv</code>. Lưu đoạn sau thành <code>do_quan_sat.py</code> trong thư mục của khách:')}</p>
${py(CODE['do_quan_sat.py'])}
${bash('python3 do_quan_sat.py')}
${ra(OUT['do_quan_sat.py'])}
${en ? '<p class="ghi-chu">The program prints Vietnamese: phiếu = tickets, trung bình = mean, trung vị = median, giây = seconds. giay_tim = searching, giay_goi = calling, giay_go_tra_loi = typing. "đơn ở đâu" = where is my order.</p>' : ''}
<p>${t('Three findings, each worth more than a week of opinions:', 'Ba phát hiện, cái nào cũng đáng giá hơn một tuần nghe ý kiến:')}</p>
<ol>
<li>${t('<strong>A ticket takes 4 minutes 48 seconds, not 3.</strong> Hanh was not lying. People remember the easy ones.', '<strong>Một phiếu mất 4 phút 48 giây, không phải 3 phút.</strong> Chị Hạnh không nói dối. Người ta hay nhớ những phiếu dễ.')}</li>
<li>${t('<strong>Searching takes 43% of the time, typing 32%.</strong> An AI that only writes nice sentences attacks the smaller part.', '<strong>Tìm kiếm chiếm 43% thời gian, gõ chữ chỉ 32%.</strong> AI mà chỉ viết câu cho hay thì đang đánh vào phần nhỏ hơn.')}</li>
<li>${t('<strong>Calls take 25%, but only 14 of the 40 tickets had one.</strong> Few tickets, a lot of time: look there first.', '<strong>Gọi điện chiếm 25%, mà chỉ 14 trong 40 phiếu phải gọi.</strong> Ít phiếu mà tốn nhiều giờ: hãy nhìn vào đó trước.')}</li>
</ol>

<h3>${t('Mean and median', 'Trung bình và trung vị')}</h3>
<p>${t(
    'The mean is 288 seconds and the median 240. The <strong>median</strong> is the middle ticket when you line them up from short to long. The mean is higher because a few very long tickets pull it up. For planning hours, use the mean, since the total is what fills the day. To describe a typical ticket, use the median.',
    'Trung bình là 288 giây, trung vị là 240. <strong>Trung vị</strong> là phiếu đứng giữa khi xếp từ ngắn tới dài. Trung bình cao hơn vì vài phiếu rất dài kéo lên. Tính giờ công thì dùng trung bình, vì tổng số giờ mới lấp đầy ngày làm việc. Tả một phiếu điển hình thì dùng trung vị.')}</p>
${cl('warn', `<p>${t(
    '<strong>How far can you trust 40 tickets?</strong> It was one agent on two half-days, and people work a little differently when watched. Good enough to say "searching costs more than typing". Not good enough to say "exactly 43%". Write the sample size next to the number, always.',
    '<strong>Tin 40 phiếu tới đâu?</strong> Đó là một nhân viên trong hai buổi, và người ta làm hơi khác khi có người nhìn. Đủ để nói "tìm kiếm tốn hơn gõ chữ". Chưa đủ để nói "đúng 43%". Lúc nào cũng ghi cỡ mẫu cạnh con số.')}</p>`)}
${bay(t('Trap — turning the stopwatch on people.', 'Bẫy — biến đồng hồ thành roi.'), t(
    'If your sheet reaches the boss as "Linh: 4:48, Mai: 3:55", nobody will ever let you watch again, and you will have earned it. Report the work, not the worker. Remove names before the file leaves your laptop.',
    'Nếu bảng của bạn tới tay sếp dưới dạng "Linh: 4:48, Mai: 3:55" thì sẽ không ai cho bạn ngồi xem nữa, và như vậy là đáng. Hãy báo cáo về công việc, đừng báo cáo về người làm. Bỏ tên trước khi tệp rời khỏi máy bạn.'))}
${cauAnh([
    ['I am not checking you. I want to see what slows you down.', 'Mình không chấm điểm bạn. Mình muốn xem điều gì làm bạn chậm.', 'Before you sit down', 'Trước khi ngồi xuống'],
    ['What did you just do there?', 'Vừa rồi bạn làm gì ở chỗ đó vậy?', 'In a pause, about one concrete action', 'Lúc nghỉ, hỏi về một thao tác cụ thể'],
    ['Is today a normal day?', 'Hôm nay có phải một ngày bình thường không?', 'To judge your sample', 'Để biết mẫu có đại diện không'],
  ], en)}
${tap(en, t('watch somebody for 30 minutes', 'xem một người làm trong 30 phút'), 45, `<p>${t('Choose anyone who repeats a task: a cashier, a librarian, your mother cooking, a friend editing videos. Ask permission, watch at least five rounds, write times.', 'Chọn một người đang lặp lại một việc: thu ngân, thủ thư, mẹ bạn nấu ăn, bạn bè dựng video. Xin phép, xem ít nhất năm lượt, ghi giờ.')}</p>`,
    t('you can name one step the person did not mention before you watched.', 'bạn chỉ ra được một bước mà trước đó người ấy không hề kể.'), null)}
${tomTat([
    t('Watch first, ask in the pauses, never help.', 'Xem trước, hỏi lúc nghỉ, đừng giúp.'),
    t('Split the time into parts. The biggest part is where help counts.', 'Tách thời gian thành phần. Phần lớn nhất là chỗ đáng giúp.'),
    t('Report the work, never the worker.', 'Báo cáo công việc, đừng báo cáo người làm.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-4-ve-quy-trinh', t('1.4 drawing the process', '1.4 vẽ quy trình'))}.</p>`,
});
