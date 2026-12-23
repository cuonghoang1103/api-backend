/** 10.2 — Năm tuần GIẢ LẬP sau khi rời đi: "gửi nguyên" đứng yên, mà số câu được nhìn từ 8 giây trở lên tụt từ 75 xuống 53; giờ trưa không ai trực; so trước và sau cho thật thà. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-10-2-co-dung-that-khong', chuong: 10, so: '10.2',
  en: 'Is it really used?', vi: 'Có ai dùng thật không?',
  moTa: 'Five weeks after you left, the number that everybody watches has not moved. Something behind it has.|||Năm tuần sau khi bạn đi, con số mà ai cũng nhìn vẫn đứng yên. Thứ nằm sau nó thì không.',
  L: (t, en) => `
<p class="lead">${t(
    'Monday, 1 March 2027. You have been gone for five weeks. Dung writes: "Everybody uses it, it is great!" You are glad, and you do not believe him. Not because he is lying. He sees the page open on four screens. Open is not used, and used is not read.',
    'Thứ Hai, 1/3/2027. Bạn đi được năm tuần rồi. Anh Dũng nhắn: "Cả nhóm dùng hết em ơi, ngon lắm!" Bạn mừng, và bạn chưa tin. Không phải vì anh nói dối. Anh thấy bốn màn hình đều đang mở trang đó. Đang mở chưa phải là đang dùng, và đang dùng chưa phải là có đọc.')}</p>
${cl('warn', `<p>${t('<strong>These five weeks are simulated.</strong> A program wrote the log, and it hid something in it. But it wrote into the same tables as the real page, so <code>co_dung.py</code> reads a real <code>duyet.db</code> without a change. We tried that too, with one real click.', '<strong>Năm tuần này là giả lập.</strong> Nhật ký do một chương trình viết ra, và có giấu vài chuyện trong đó. Nhưng nó ghi vào đúng các bảng của trang thật, nên <code>co_dung.py</code> đọc được một tệp <code>duyet.db</code> thật mà không phải sửa gì. Bọn mình cũng đã thử với một lần bấm thật.')}</p>`)}

<h3>${t('The home trainer', 'Cái xe đạp tập trong nhà')}</h3>
<p>${t('Somebody buys one in January. In February it is still there, in the middle of the room, and if you ask, the answer is "I love it". Look at the handlebar. In week three, the first shirt hangs there. Nobody ever decided to stop. So do not ask whether they like it. Look for the shirt.', 'Tháng Giêng có người mua một cái. Tháng Hai nó vẫn đứng giữa nhà, và hỏi thì ai cũng bảo "thích lắm". Hãy nhìn cái tay lái. Tuần thứ ba, cái áo đầu tiên vắt lên đó. Chẳng ai từng quyết định là sẽ bỏ. Vậy đừng hỏi người ta có thích không. Hãy đi tìm cái áo.')}</p>

<h3>${t('Counting, without names', 'Đếm, mà không nêu tên')}</h3>
<p>${t('The log knows who opened what and when. Lesson 6.6 decided what it may be used for: Hanh reads it, you only next to her, and never to compare people. So the program prints weeks, not names. Save both files, <code>nam_tuan.py</code> writes the simulated weeks:', 'Nhật ký biết ai mở gì, lúc nào. Bài 6.6 đã quyết nó được dùng vào việc gì: chị Hạnh đọc, bạn chỉ đọc khi ngồi cạnh chị, và không bao giờ để so người với người. Vì vậy chương trình in ra tuần, không in tên. Lưu cả hai tệp, <code>nam_tuan.py</code> viết ra mấy tuần giả lập:')}</p>
${da('<code>nam_tuan.py</code>', py(CODE['nam_tuan.py']))}
${py(CODE['co_dung.py'])}
${bash('python3 nam_tuan.py\npython3 co_dung.py nam-tuan.db')}
${ra(OUT['10_nam_tuan'] + '\n\n' + OUT['10_co_dung'])}
${en ? '<p class="ghi-chu">Columns: week from · tickets · drafts · minutes of waiting · smallest number of people who opened it on a day · of 100 drafts sent unchanged · rejected as wrong · <strong>sent in under 8 seconds</strong> · asked again within 6 hours, of 100 tickets. Second table: waiting by the hour at which the customer wrote. (4 to 10 February: closed for Tet. The week of 8 February has three days.)</p>' : ''}
<p>${t('First look where everybody looks: sent unchanged, of 100. {{q1_nguyen}}, {{q2_nguyen}}, {{q3_nguyen}}, {{q4_nguyen}}, {{q5_nguyen}}. The goal was 70. With {{q1_nhap}} drafts, as in the first week, such a number moves by {{q_ngau}} up or down through chance alone. So nothing has changed. All four people open the page every day, the criterion of lesson 2.4 is met. Whoever reads the report on Friday is content.', 'Trước hết hãy nhìn vào chỗ ai cũng nhìn: gửi nguyên, trên 100 câu. {{q1_nguyen}}, {{q2_nguyen}}, {{q3_nguyen}}, {{q4_nguyen}}, {{q5_nguyen}}. Mục tiêu là 70. Với {{q1_nhap}} câu nháp như tuần đầu thì riêng may rủi đã làm con số đó lên xuống {{q_ngau}} điểm. Vậy là chẳng có gì thay đổi. Ngày nào cả bốn người cũng mở trang, đạt tiêu chí ở bài 2.4. Ai đọc báo cáo thứ Sáu cũng yên tâm.')}</p>
<p>${t('A number that stands still can still hide a change. It only says how often the button was pressed. Not after what.', 'Con số đứng yên vẫn có thể che một thay đổi. Nó chỉ nói cái nút được bấm bao nhiêu lần. Nó không nói trước khi bấm đã có chuyện gì.')}</p>

<h3>${t('The first shirt: a look that gets shorter', 'Cái áo thứ nhất: cái nhìn ngắn dần')}</h3>
<p>${t('Now take away the drafts that were sent in under 8 seconds: {{q1_voi}} of 100 in the first week, {{q5_voi}} in the fifth. What is left are the drafts that somebody looked at for at least 8 seconds before sending them unchanged: {{q1_nhin}} of 100 in the first week, in the fifth only {{q5_nhin}}. The same green number, and nearly one third of the looking is gone.', 'Giờ bỏ ra những câu gửi đi chưa tới 8 giây: tuần đầu {{q1_voi}} trên 100, tuần thứ năm {{q5_voi}}. Còn lại là những câu được nhìn ít nhất 8 giây rồi mới gửi nguyên: tuần đầu {{q1_nhin}} trên 100, tuần thứ năm chỉ còn {{q5_nhin}}. Vẫn con số xanh đó, mà gần một phần ba cái nhìn đã biến mất.')}</p>
<p>${t('Why? <strong>The log does not say.</strong> Perhaps the machine was right for weeks and the eyes became lazy. That happens to pilots, to doctors, and to you when you accept code from an AI. Perhaps they press quickly because a pile from noon is waiting at 13:30 (you will see it in a moment). A number says that they are faster. To learn why, you have to sit down next to them and ask.', 'Vì sao? <strong>Nhật ký không nói.</strong> Có lẽ máy đúng suốt mấy tuần nên mắt người lười đi. Phi công cũng vậy, bác sĩ cũng vậy, và bạn cũng vậy mỗi khi bấm nhận mã của AI. Cũng có lẽ họ bấm nhanh vì 13:30 có cả đống phiếu buổi trưa đang chờ (lát nữa bạn sẽ thấy). Con số nói là họ nhanh hơn. Muốn biết vì sao thì phải ngồi xuống cạnh họ mà hỏi.')}</p>
<p>${t('And be fair in the other direction, too. 8 seconds is our assumption for thirty words. Under it nobody can have read the draft. Above it we know only that the page was open: perhaps the person was reading, perhaps she was on the telephone.', 'Và cũng công bằng theo chiều kia. 8 giây là giả định của mình cho ba mươi chữ. Dưới mức đó thì không ai đọc kịp câu nháp. Trên mức đó, ta chỉ biết là trang đang mở: có thể người ta đang đọc, cũng có thể đang nghe điện thoại.')}</p>

<h3>${t('The second shirt: noon', 'Cái áo thứ hai: buổi trưa')}</h3>
<p>${t('Waiting has nearly doubled, from {{q1_cho}} to {{q5_cho}} minutes. If you stop here, you say "they are slower" and offend four people. Look at the second table. In the morning {{q5_sang}} minutes, in the afternoon {{q5_chieu}}: as good as ever. Between 11:30 and 13:30: {{q5_trua}}. Since Tet, nobody is on duty at noon.', 'Thời gian chờ tăng gần gấp đôi, từ {{q1_cho}} lên {{q5_cho}} phút. Dừng ở đây thì bạn sẽ nói "mọi người chậm đi", và làm mếch lòng bốn người. Nhìn bảng thứ hai. Buổi sáng {{q5_sang}} phút, buổi chiều {{q5_chieu}}: vẫn tốt như cũ. Từ 11:30 tới 13:30: {{q5_trua}}. Từ sau Tết, buổi trưa không có ai trực.')}</p>
<p>${t('Nobody decided that either. The duty plan hung on the wall until 3 February, and after the holidays nobody wrote a new one. The software has nothing to do with it, and it can do nothing about it. You had said so in December: two thirds of the goal depend on Hanh’s duty plan.', 'Cũng chẳng ai quyết định chuyện đó. Lịch trực dán trên tường tới ngày 3/2, rồi nghỉ Tết xong không ai viết tờ mới. Phần mềm không gây ra, và cũng không sửa được. Hồi tháng Mười Hai bạn đã nói rồi: hai phần ba mục tiêu nằm ở lịch trực của chị Hạnh.')}</p>
${bang([t('What you see', 'Thấy gì'), t('Easy, and wrong', 'Dễ, mà sai'), t('Helps', 'Có ích')], [
    [t('Sent after a very short look', 'Gửi sau một cái nhìn rất ngắn'), t('A warning window: "Have you really read it?" After two days they click that away, too', 'Thêm hộp hỏi "Bạn đã đọc chưa?". Hai ngày sau là họ bấm bỏ luôn cả nó'), t('Hanh shows the team one wrong answer that went out like this. Once a day the page may ask for one draft: "right or wrong, and why?"', 'Chị Hạnh cho cả nhóm xem một câu sai đã lọt đi theo kiểu đó. Mỗi ngày một lần, trang hỏi về một câu nháp: "đúng hay sai, vì sao?"')],
    [t('Noon without duty', 'Trưa không ai trực'), t('Let the machine answer alone at noon', 'Trưa thì cho máy tự trả lời'), t('A new piece of paper on the wall, with a name for each day', 'Một tờ giấy mới trên tường, mỗi ngày một cái tên')],
    [t('A week with three days', 'Một tuần chỉ có ba ngày'), t('Compare it with the others', 'Đem so với các tuần khác'), t('Leave it out, and say so', 'Bỏ nó ra, và nói rõ là đã bỏ')],
  ])}
<p>${t('If one person never opened the page, would this program show it? Only as a 3 instead of a 4. Then you do not search for the name. You ask Hanh whether everybody is well, and remember lesson 9.6.', 'Nếu có một người không bao giờ mở trang thì chương trình có cho thấy không? Có, nhưng chỉ là con số 3 thay vì 4. Lúc đó đừng đi tìm tên. Hãy hỏi chị Hạnh xem mọi người có ổn không, và nhớ lại bài 9.6.')}</p>

<h3>${t('Before and after, honestly', 'Trước và sau, nói cho thật')}</h3>
<p>${t('Now the question that Dung will be asked at the next dinner with other owners: "And did it help?" The same count for both sides, November from the database, February from the log. Save as <code>truoc_sau.py</code>:', 'Giờ tới câu mà anh Dũng sẽ bị hỏi trong bữa cơm với mấy ông chủ khác: "Rồi nó có giúp gì không?" Hai bên cùng một cách đếm, tháng Mười Một lấy từ CSDL, tháng Hai lấy từ nhật ký. Lưu thành <code>truoc_sau.py</code>:')}</p>
${da('<code>truoc_sau.py</code>', py(CODE['truoc_sau.py']))}
${bash('python3 truoc_sau.py')}
${ra(OUT['10_truoc_sau'])}
${en ? '<p class="ghi-chu">November 2026 · from 15 February · goal. Tickets a day; waiting, mean; waiting, the ticket in the middle; asked again within 6 hours, of 100; drafts sent unchanged, of 100; <em>of these, looked at for 8 seconds or longer</em>. Counted on {{phieu}} and {{ts_phieu}} tickets.</p>' : ''}
${chu(t(`Did it help?                                                 to Dung, 1 March

Yes. Customers wait {{ts_cho}} minutes instead of {{cho}}. We had promised 15, and we had
reached it until Tet ({{q1_cho}}). It was lost at noon, not in the software.
Second questions: not more than before ({{ts_lai1}}, now {{ts_lai2}} of 100).
What this does not prove: that the drafts did it. The sound, the duty plan and the drafts
came in the same weeks. And February is not November.
One decision: who is on duty from 11:30 to 13:30? With that, I expect 15 again.`, `Nó có giúp không?                                           gửi anh Dũng, 1/3

Có. Khách chờ {{ts_cho}} phút thay vì {{cho}}. Em đã hứa 15, và tới trước Tết thì đạt rồi
({{q1_cho}}). Chỗ hụt là buổi trưa, không phải phần mềm.
Hỏi lại lần hai: không nhiều hơn trước ({{ts_lai1}}, giờ {{ts_lai2}} trên 100).
Điều con số này KHÔNG chứng minh: là nhờ câu nháp. Tiếng chuông, lịch trực và câu nháp
vào cùng một đợt. Và tháng Hai không phải tháng Mười Một.
Một việc cần anh quyết: ai trực từ 11:30 tới 13:30? Có người trực thì em tin sẽ về lại 15.`))}
<p>${t('The third paragraph costs you nothing, and it is why Dung will believe the first. If somebody wants to know it exactly: switch the drafts off for two weeks for half of the tickets, chosen by a coin, and compare. Most customers do not want to know it that exactly. Say that the question is open.', 'Đoạn thứ ba không làm bạn mất gì, mà nhờ nó anh Dũng mới tin đoạn thứ nhất. Muốn biết thật chính xác thì tung đồng xu, tắt câu nháp cho một nửa số phiếu trong hai tuần, rồi so. Phần lớn khách không cần biết chính xác tới vậy. Cứ nói rõ là câu đó còn để ngỏ.')}</p>
<p>${t('And look at the ticket in the middle: {{ts_giua2}} minutes. Half of the customers wait about as long as promised. The mean is spoiled by one bad hour, the middle hides it. Show both, or show the hours.', 'Và nhìn phiếu đứng giữa: {{ts_giua2}} phút. Một nửa số khách chờ gần đúng như đã hứa. Số trung bình thì bị một khung giờ xấu kéo hỏng, số đứng giữa thì che mất khung giờ đó. Hãy đưa cả hai, hoặc đưa theo giờ.')}</p>
${bay(t('Trap — the survey.', 'Bẫy — phiếu khảo sát.'), t(
    '"How satisfied are you with the assistant, 1 to 5?" Average: 4.6. Four nice people have been nice to you. A survey measures whether they like you. Ask for the last time: "When did you last throw a draft away? What was wrong with it?" Somebody who has no answer has not been reading.',
    '"Bạn hài lòng với trợ lý ở mức nào, 1 tới 5?" Trung bình: 4,6. Bốn người dễ thương vừa dễ thương với bạn. Khảo sát đo xem người ta có quý bạn không. Hãy hỏi về lần gần nhất: "Lần gần nhất em bỏ câu nháp là khi nào? Nó sai chỗ nào?" Ai không trả lời được thì lâu rồi không đọc.'))}
<p>${t('Products with thousands of users draw curves of how many stay. With four users you do not need a curve. You need a chair next to them.', 'Sản phẩm có hàng nghìn người dùng thì vẽ đường cong xem bao nhiêu người ở lại. Có bốn người dùng thì bạn không cần đường cong. Bạn cần một cái ghế cạnh họ.')}</p>
${cauAnh([
    ['The number has not moved. What is behind it has.', 'Con số vẫn đứng yên. Thứ nằm sau nó thì đã khác.', 'Everybody else is content with the report', 'Khi mọi người khác đều yên tâm với báo cáo'],
    ['When did you last throw a draft away?', 'Lần gần nhất em bỏ một câu nháp là khi nào?', 'Instead of a survey', 'Thay cho phiếu khảo sát'],
    ['It helped, but I cannot say how much of it was the software.', 'Có giúp, nhưng em không dám nói bao nhiêu phần là nhờ phần mềm.', 'Reporting a result honestly', 'Khi báo kết quả cho thật thà'],
  ], en)}
${tap(en, t('the shirt at the clinic', 'cái áo ở phòng khám'), 20, `<p>${t('The reminders have been running for two months. The owner says: "Nobody complains any more!" Write three numbers that you would count, how each of them could look good although things are bad, and one question about "the last time".', 'Phần nhắc lịch chạy được hai tháng. Chủ phòng khám nói: "Không ai phàn nàn nữa!" Viết ba con số bạn sẽ đếm, mỗi con số có thể đẹp trong khi việc đang tệ như thế nào, và một câu hỏi về "lần gần nhất".')}</p>`,
    t('for each number you know which second number would expose it.', 'với mỗi con số, bạn biết con số thứ hai nào sẽ làm lộ nó.'),
    `<p>${t('Reminders sent per day: high, also if they go to dead numbers (expose: replies). Patients who do not come: fewer, also if fewer appointments were made (expose: appointments). Complaints: none, if nobody knows where to complain (expose: ask ten patients). Last time: "When did you last change a time by hand, and why?"', 'Số tin gửi mỗi ngày: cao, kể cả khi gửi vào số đã bỏ (lộ ra nhờ: số người trả lời). Số bệnh nhân không tới: ít đi, kể cả khi số lịch hẹn cũng ít đi (lộ ra nhờ: số lịch hẹn). Lời phàn nàn: không có, vì chẳng ai biết phàn nàn ở đâu (lộ ra nhờ: hỏi mười bệnh nhân). Lần gần nhất: "Lần cuối bạn tự tay sửa giờ là khi nào, vì sao?"')}</p>`)}
${thuatNgu([
    [t('Automation bias', 'Automation bias (tin máy quá)'), t('We stop checking a machine that is usually right', 'Máy thường đúng nên ta thôi không kiểm nữa')],
    [t('Vanity metric', 'Vanity metric (số để khoe)'), t('A number that rises and changes no decision', 'Con số cứ tăng mà không làm ai quyết khác đi')],
    [t('Median', 'Trung vị (median)'), t('The value in the middle: half are below it', 'Giá trị đứng giữa: một nửa nằm dưới nó')],
  ], en)}
${tomTat([
    t('Open is not used. Used is not read.', 'Đang mở chưa phải đang dùng. Đang dùng chưa phải có đọc.'),
    t('A number that stands still can hide a change.', 'Con số đứng yên vẫn có thể che một thay đổi.'),
    t('Say also what your comparison does not prove.', 'Nói luôn điều mà phép so của bạn không chứng minh.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-3-ban-giao', t('10.3 the handover', '10.3 buổi bàn giao'))}.</p>`,
});
