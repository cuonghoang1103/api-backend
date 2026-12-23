/** 9.2 — Một bộ số, ba tin nhắn; trễ thì báo sớm; tuần không có kết quả. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-2-cap-nhat-tuan', chuong: 9, so: '9.2',
  en: 'Updates for three readers', vi: 'Cập nhật cho ba người đọc',
  moTa: 'Dung has one minute, Hanh needs names, Khoa needs dates. Three messages, one set of numbers, and what to write when there is nothing to show.|||Anh Dũng có một phút, chị Hạnh cần tên người, anh Khoa cần ngày. Ba tin nhắn, một bộ số, và viết gì khi tuần đó chẳng có gì để khoe.',
  L: (t, en) => `
<p class="lead">${t(
    'In lesson 7.6 you wrote six good lines and sent them to three people. Dung read two of them. Hanh did not find what her team should do. Khoa found the word "SIM" on Monday. The report was right. It was right for nobody in particular.',
    'Ở bài 7.6, bạn viết sáu dòng rất ổn và gửi cho ba người. Anh Dũng đọc hai dòng. Chị Hạnh không thấy nhóm mình phải làm gì. Anh Khoa tới thứ Hai mới thấy chữ "SIM". Báo cáo đúng. Nó đúng, mà không dành cho ai cả.')}</p>

<h3>${t('One football match, three phone calls', 'Một trận bóng, ba cuộc gọi')}</h3>
<p>${t('Your brother asks how the match was: "Three to one, and the second goal, unbelievable!" Your mother asks: "Nobody was hurt, I will be home at ten." The trainer asks: "Their left side is slow, we must train corners on Tuesday." The same match, not one lie, and none of the three would be happy with the answer for another.', 'Em trai hỏi trận đấu sao rồi: "Ba một, mà bàn thứ hai thì khỏi nói!" Mẹ hỏi: "Không ai bị gì, mười giờ con về." Huấn luyện viên hỏi: "Cánh trái bên kia chậm, thứ Ba mình phải tập phạt góc." Cùng một trận, không câu nào sai, và không ai trong ba người vui nếu nhận câu trả lời dành cho người khác.')}</p>
${bang([t('Reader', 'Người đọc'), t('Reads', 'Đọc ở đâu'), t('Asks silently', 'Hỏi thầm'), t('So the first words are', 'Nên mấy chữ đầu phải là')], [
    [t('Dung', 'Anh Dũng'), t('on the telephone, between two meetings', 'trên điện thoại, giữa hai cuộc họp'), t('Is it all right? Do I have to do something?', 'Ổn không? Anh có phải làm gì không?'), t('the one number, then the decision', 'đúng một con số, rồi tới việc cần quyết')],
    [t('Hanh', 'Chị Hạnh'), t('at her desk, with the team around her', 'ở bàn làm việc, cả nhóm xung quanh'), t('Who has to do what differently on Monday?', 'Thứ Hai ai phải làm gì khác?'), t('what happened to her people, with ticket numbers', 'chuyện gì xảy ra với nhóm chị, kèm số phiếu')],
    [t('Khoa', 'Anh Khoa'), t('late in the evening, alone', 'tối muộn, một mình'), t('What exactly, by when?', 'Chính xác là gì, hạn khi nào?'), t('since when, what, by which day', 'từ hôm nào, cái gì, hạn ngày nào')],
  ])}

<h3>${t('One set of numbers', 'Một bộ số')}</h3>
<p>${t('Three texts bring a new danger: that they contain three different numbers. On Tuesday Dung and Khoa compare, and from then on nobody believes any of them. So the numbers come from one place, and the texts only choose. Save as <code>ba_nguoi_doc.py</code>:', 'Viết ba tin thì có thêm một nguy cơ: ba tin mang ba con số khác nhau. Thứ Ba anh Dũng và anh Khoa đem ra so, và từ đó không ai tin tin nào nữa. Vì vậy con số chỉ lấy ở một chỗ, còn lời văn thì chỉ chọn. Lưu thành <code>ba_nguoi_doc.py</code>:')}</p>
${py(CODE['ba_nguoi_doc.py'])}
${bash('python3 hai_tuan.py\npython3 ba_nguoi_doc.py')}
${ra(OUT['9_ba'])}
${en ? `<p class="ghi-chu">To Dung: "Customers wait {{b2_cho}} minutes, the goal of 15 is reached. One decision for you: six SIM cards for the new phones at the East depot, to end the {{b2_dong_sai}} wrong drafts of this week. Please answer yes or not yet." To Hanh: "{{b2_sai}} drafts were rejected as wrong, {{b2_dong_sai}} from the East depot, since 20 January. Please tell the team: for East parcels that say 'out for delivery', call the depot first. Examples: tickets … {{b2_nguyen}} of 100 were sent unchanged, your people read carefully." To Khoa: "Since 20 January the 'delivered' scans of the East depot arrive only in the evening, since the day the six new phones came into use. Needed: SIM cards for six phones, before Monday 25 January. Until then no drafts for these parcels."</p>` : ''}
${cl('warn', `<p>${t('These are the simulated weeks of lesson 7.6. The form is what you should take with you, not the numbers.', 'Đây là hai tuần giả lập của bài 7.6. Thứ nên mang theo là cách viết, không phải con số.')}</p>`)}
<p>${t('Notice what is missing for Dung: the East depot’s percentage, the word "scan", the name of any program. And notice the praise for Hanh’s team. It is a fact from the same table, and she can read it out on Monday.', 'Để ý thứ không có trong tin cho anh Dũng: tỷ lệ của kho Đông, chữ "lượt quét", tên của bất kỳ chương trình nào. Và để ý lời khen cho nhóm chị Hạnh. Đó là một con số trong cùng bảng, và chị đọc to lên được vào thứ Hai.')}</p>
<p>${t('Should all three see all three messages? Yes, put them into one shared place. Different texts are service. Different truths are not.', 'Cả ba người có nên đọc được cả ba tin không? Có, để chung vào một chỗ. Lời khác nhau là chu đáo. Sự thật khác nhau thì không.')}</p>

<h3>${t('Late? Then early', 'Trễ? Vậy thì báo sớm')}</h3>
<p>${t(`How to write the message itself, in five parts: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-4-3-bao-tre', 'reporting a delay')}. The harder question is <em>when</em>. People wait until they are sure, and they are sure on the last day. Use another moment: write as soon as you would be surprised if it still worked.`, `Viết tin báo trễ thế nào, gồm năm phần: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-4-3-bao-tre', 'báo trễ hạn')}. Câu khó hơn là <em>khi nào</em>. Người ta đợi tới khi chắc chắn, mà chắc chắn thì là ngày cuối. Hãy dùng một mốc khác: viết ngay khi bạn sẽ thấy ngạc nhiên nếu nó vẫn kịp.`)}</p>
${bang([t('Day', 'Ngày'), t('What you know', 'Bạn biết gì'), t('What the customer can still do', 'Khách còn làm được gì')], [
    [t('Tuesday', 'Thứ Ba'), t('"I would be surprised if Friday still works"', '"Kịp thứ Sáu thì mình cũng ngạc nhiên"'), t('Move the training, tell the team, choose what comes first', 'Dời buổi tập huấn, báo cả nhóm, chọn phần nào làm trước')],
    [t('Thursday', 'Thứ Năm'), t('"It will not work"', '"Không kịp rồi"'), t('Cancel, with an apology to eleven people', 'Huỷ, và xin lỗi mười một người')],
    [t('Friday, 16:00', 'Thứ Sáu, 16:00'), t('"It did not work"', '"Đã không kịp"'), t('Nothing. Only remember it', 'Không gì cả. Chỉ còn nhớ')],
  ])}
${chu(t(`To Dung, Tuesday 9:20
The address changes will probably not be ready on Friday. I would say one chance
in five. The reason is the accounting key, which we got on Monday instead of Thursday.
Not affected: everything Linh uses today.
Two ways: (A) Friday without address changes, (B) all of it on Wednesday the 27th.
I recommend A. If I hear nothing by 17:00 today, I will do A.`, `Gửi anh Dũng, thứ Ba 9:20
Phần đổi địa chỉ có lẽ không kịp thứ Sáu. Em đoán năm phần chỉ còn một. Lý do là
khoá phần mềm kế toán: thứ Hai mới có, đáng lẽ là thứ Năm tuần trước.
Không ảnh hưởng: mọi thứ Linh đang dùng hôm nay.
Có hai cách: (A) thứ Sáu giao phần còn lại, chưa có đổi địa chỉ, (B) thứ Tư 27 giao đủ.
Em đề nghị A. Tới 17:00 hôm nay mà anh chưa trả lời thì em làm theo A.`))}
<p>${t('The last line does half of the work. Dung is not lazy, he has forty such questions a day. With this line, silence is an answer. Use it only for things that can be undone, and never for money.', 'Dòng cuối làm hết nửa phần việc. Anh Dũng không lười, mỗi ngày anh có bốn chục câu hỏi như vậy. Có dòng này thì im lặng cũng là một câu trả lời. Chỉ dùng nó cho việc lùi lại được, và không bao giờ dùng cho chuyện tiền.')}</p>

<h3>${t('The week without results', 'Tuần không có kết quả gì')}</h3>
<p>${t('It will come. You looked for something for four days and found nothing. The temptation is to fill the page: "Several improvements were made." Everybody who has ever worked smells that. Write down what the four days have bought:', 'Rồi sẽ có tuần như vậy. Bạn tìm một thứ suốt bốn ngày mà không ra. Cám dỗ là viết cho đầy trang: "Đã thực hiện nhiều cải tiến." Ai từng đi làm cũng ngửi ra. Hãy viết xem bốn ngày đó đã mua được gì:')}</p>
${chu(t(`This week nothing new is visible.
I looked for the reason why 5 tickets a day arrive without a sender. I have ruled out
three causes: the Zalo connection, the import at night, our own filter.
Left is the old website form. The firm that built it answers on Tuesday.
If it is not the form either, I suggest that we stop and live with it: 5 of {{phieu_ngay}}.
That would cost about 10 minutes a day. More searching costs more.`, `Tuần này không có gì mới để xem.
Em tìm nguyên nhân vì sao mỗi ngày có 5 phiếu tới mà không có tên người gửi. Đã loại
được ba chỗ: kết nối Zalo, lần nhập ban đêm, bộ lọc của mình.
Còn lại là cái biểu mẫu cũ trên trang web. Hãng làm ra nó hẹn thứ Ba trả lời.
Nếu cũng không phải nó, em đề nghị mình dừng và sống chung: 5 trên {{phieu_ngay}} phiếu.
Như vậy tốn chừng 10 phút một ngày. Tìm tiếp thì tốn hơn.`))}
<p>${t('(Invented, to show the form.) Three doors closed is a result. And the last two lines show that you are watching their money, not your pride.', '(Tin này đặt ra để minh hoạ.) Đóng được ba cánh cửa là một kết quả. Và hai dòng cuối cho thấy bạn đang giữ tiền cho họ, không giữ thể diện cho mình.')}</p>
${bay(t('Trap — the watermelon.', 'Bẫy — quả dưa hấu.'), t(
    `Green outside, red inside. "All on track" for three weeks, and then a disaster that everybody in the team had known about. If you are worried, the report must look worried, in the first line. (${cs('agile-teamwork', 'agl-6-3-bao-cao', 'more about honest colours')})`,
    `Vỏ xanh ruột đỏ. Ba tuần liền "mọi thứ đúng tiến độ", rồi vỡ ra một chuyện mà cả nhóm đều đã biết. Bạn đang lo thì báo cáo phải trông như đang lo, ngay dòng đầu. (${cs('agile-teamwork', 'agl-6-3-bao-cao', 'đọc thêm về màu thật thà')})`))}
${cauAnh([
    ['One decision for you today, the rest can wait.', 'Hôm nay có một việc cần anh quyết, phần còn lại để sau được.', 'First line to a busy person', 'Dòng đầu gửi cho người bận'],
    ['I would be surprised if we still made it by Friday.', 'Kịp thứ Sáu thì em cũng ngạc nhiên.', 'Warning early, before you are certain', 'Báo sớm, khi chưa chắc chắn'],
    ['Nothing new to show this week. Here is what we have ruled out.', 'Tuần này không có gì mới để xem. Đây là những chỗ đã loại được.', 'A week without results', 'Tuần không có kết quả'],
  ], en)}
${tap(en, t('three messages from one fact', 'ba tin từ một chuyện'), 20, `<p>${t('At the clinic 12 of 80 reminders last week came back: the telephone number was wrong. Write three messages, at most 50 words each: to the owner, to the reception, to the nephew who knows computers.', 'Ở phòng khám, tuần rồi có 12 trong 80 tin nhắc bị trả lại: số điện thoại sai. Viết ba tin, mỗi tin nhiều nhất 50 chữ: cho chủ phòng khám, cho quầy, cho người cháu rành máy tính.')}</p>`,
    t('each message would be useless if you sent it to one of the other two.', 'tin nào gửi nhầm cho hai người kia thì cũng thành vô dụng.'),
    `<p>${t('Owner: "12 of 80 patients got no reminder. Nothing to decide, the reception repairs it this week." Reception: "Please ask these 12 patients for their number at the next visit, list attached. And read every new number back aloud." Nephew: "Since Monday the form accepts numbers with 9 digits. Please require 10. By Thursday?"', 'Chủ: "12 trong 80 bệnh nhân không nhận được tin nhắc. Không có gì phải quyết, tuần này quầy sửa." Quầy: "Lần khám tới, nhờ các bạn hỏi lại số của 12 bệnh nhân trong danh sách kèm theo. Và số mới nào cũng đọc lại thành tiếng." Người cháu: "Từ thứ Hai, biểu mẫu nhận cả số có 9 chữ số. Anh bắt buộc đủ 10 giúp em. Thứ Năm được không ạ?"')}</p>`)}
${thuatNgu([
    [t('Stakeholder', 'Stakeholder (người liên quan)'), t('Somebody who decides, uses or pays', 'Người quyết, người dùng, hoặc người trả tiền')],
    [t('Default decision', 'Quyết định mặc định'), t('What happens if nobody answers in time', 'Điều sẽ xảy ra nếu không ai trả lời đúng hạn')],
    [t('Escalation', 'Escalation (báo lên)'), t('Telling somebody who can decide, before it is too late', 'Báo cho người quyết được, trước khi quá muộn')],
  ], en)}
${tomTat([
    t('One set of numbers, one text for each reader.', 'Một bộ số, mỗi người đọc một tin.'),
    t('Write when you would be surprised if it still worked.', 'Viết ngay khi kịp thì chính bạn cũng ngạc nhiên.'),
    t('A closed door is a result.', 'Loại được một khả năng cũng là một kết quả.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-3-hop', t('9.3 two departments that disagree', '9.3 hai phòng không đồng ý với nhau'))}.</p>`,
});
