/** 9.3 — Kho Đông và chăm sóc khách đổ lỗi nhau; gặp riêng trước; bảng số cho thấy mỗi bên đúng một phần; biên bản trong ngày. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-3-hop', chuong: 9, so: '9.3',
  en: 'Two departments that disagree', vi: 'Hai phòng không đồng ý với nhau',
  moTa: 'The depot blames customer care, customer care blames the depot. Two talks before the meeting, one table with numbers, and notes on the same day.|||Kho đổ cho chăm sóc khách, chăm sóc khách đổ cho kho. Hai cuộc nói chuyện trước buổi họp, một bảng số, và biên bản ngay trong ngày.',
  L: (t, en) => `
<p class="lead">${t(
    'In your demo, Phong from the East depot said nothing. In the corridor he said a lot. "Her people call my drivers forty times a day. That is why we are late." An hour later Hanh: "If they scanned their parcels, nobody would have to call." Both are angry, both are right, and both look at you.',
    'Trong buổi demo, anh Phong kho Đông không nói gì. Ra hành lang thì anh nói nhiều. "Bên đó gọi tài xế anh một ngày bốn chục cuộc. Vậy nên mới trễ." Một tiếng sau, chị Hạnh: "Họ chịu quét thì đâu ai phải gọi." Cả hai đều bực, cả hai đều đúng, và cả hai đều nhìn bạn.')}</p>
${cl('info', `<p>${t(`Sentences for a meeting in English, asking for the floor, disagreeing politely: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-6-3-hop', 'lesson 6.3 of Technical English')}. This lesson is about what you do before anybody sits down.`, `Mẫu câu cho buổi họp bằng tiếng Anh, xin nói, không đồng ý cho lịch sự: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-6-3-hop', 'bài 6.3 của khoá Tiếng Anh kỹ thuật')}. Bài này nói về việc bạn làm trước khi mọi người ngồi xuống.`)}</p>`)}

<h3>${t('The upstairs neighbour', 'Hàng xóm tầng trên')}</h3>
<p>${t('Water drips from the ceiling. If both families meet for the first time in the staircase, wet and in pyjamas, they will talk about character. If the plumber has been in both kitchens before, he puts a photograph of the pipe on the table. Then two families look at a pipe, not at each other.', 'Nước nhỏ từ trần xuống. Nếu hai nhà gặp nhau lần đầu ngay cầu thang, ướt sũng và mặc đồ ngủ, họ sẽ nói về tính nết của nhau. Nếu anh thợ nước đã vào bếp cả hai nhà từ trước, anh đặt tấm hình cái ống lên bàn. Lúc đó hai nhà cùng nhìn cái ống, không nhìn nhau.')}</p>

<h3>${t('Before the meeting: two kitchens', 'Trước buổi họp: vào hai căn bếp')}</h3>
<p>${t('Fifteen minutes with each of them, alone, at their place of work. You ask the same three questions, and you say one sentence at the end.', 'Mười lăm phút với mỗi người, riêng, ngay chỗ làm của họ. Bạn hỏi cùng ba câu, và cuối buổi nói một câu.')}</p>
${chu(t(`1. What does a bad day look like for you?
2. What do you think the other side does not see?
3. What would you be ready to change, if they changed something too?

At the end: "I will bring numbers for both sides. Is there one that you want me to check?"`, `1. Một ngày tệ của anh chị thì trông thế nào?
2. Theo anh chị, bên kia không thấy điều gì?
3. Nếu bên kia chịu đổi một thứ, thì bên mình sẵn sàng đổi gì?

Cuối buổi: "Em sẽ mang số của cả hai bên. Có con số nào anh chị muốn em kiểm giúp không?"`))}
${bang(['', t('Phong, East depot', 'Anh Phong, kho Đông'), t('Hanh, customer care', 'Chị Hạnh, chăm sóc khách')], [
    [t('A bad day', 'Một ngày tệ'), t('Nine drivers, telephones ring while they drive', 'Chín tài xế, đang chạy xe thì điện thoại reo'), t('"Where is it?" twenty times, and no scan', '"Đơn đâu rồi?" hai mươi lần, mà không có lượt quét')],
    [t('The others do not see', 'Bên kia không thấy'), t('The old phones freeze on the scan screen', 'Điện thoại cũ cứ tới màn hình quét là treo'), t('We only call when nothing has been scanned for a day', 'Quá một ngày không có lượt quét tụi chị mới gọi')],
    [t('Would change', 'Sẵn sàng đổi'), t('Scan at the door, even by hand', 'Quét ngay lúc giao, ghi tay cũng được'), t('One call per hour, all questions together', 'Mỗi giờ gọi một cuộc, gom hết câu hỏi')],
    [t('Check for me', 'Kiểm giúp'), t('"How often do they ask before the parcel is even late?"', '"Bao nhiêu lần họ hỏi khi đơn còn chưa trễ?"'), t('"How often is there really no scan?"', '"Bao nhiêu lần thật sự không có lượt quét?"')],
  ])}
<p>${t('The last line is the most valuable. Each of them has given you a number that they expect to win with. Bring both. Whoever has chosen the question himself cannot call the answer unfair.', 'Dòng cuối quý nhất. Mỗi người vừa đưa bạn một con số mà họ tin là mình sẽ thắng. Hãy mang cả hai. Ai đã tự chọn câu hỏi thì không chê câu trả lời là thiên vị được.')}</p>

<h3>${t('Both numbers on one table', 'Hai con số, một cái bảng')}</h3>
<p>${t('Save as <code>hai_phong.py</code>. It looks at every ticket of November that surely asks about an order, and at the last scan as it was at that moment:', 'Lưu thành <code>hai_phong.py</code>. Nó xem mọi phiếu của tháng Mười Một chắc chắn là hỏi đơn, và lượt quét cuối đúng như lúc đó:')}</p>
${da('<code>hai_phong.py</code>', py(CODE['hai_phong.py']))}
${bash('python3 hai_phong.py')}
${ra(OUT['9_hai'])}
${en ? '<p class="ghi-chu">For each depot (Bắc North, Nam South, Đông East): questions for each 100 parcels · tickets whose last scan was older than a day or missing · tickets that came although the promised day had not passed.</p>' : ''}
<ul>
<li>${t('<strong>Hanh is right.</strong> The East gets {{p_dong_hoi}} questions for 100 parcels, the North {{p_bac_hoi}}. And in {{p_dong_cu_pct}} percent of them there was no fresh scan, in the North {{p_bac_cu_pct}}.', '<strong>Chị Hạnh đúng.</strong> Kho Đông có {{p_dong_hoi}} câu hỏi trên 100 đơn, kho Bắc {{p_bac_hoi}}. Và {{p_dong_cu_pct}} phần trăm số đó không có lượt quét mới, kho Bắc thì {{p_bac_cu_pct}}.')}</li>
<li>${t('<strong>Phong is right.</strong> {{p_dong_som_pct}} percent of the questions about his depot came when the parcel was not late at all.', '<strong>Anh Phong đúng.</strong> {{p_dong_som_pct}} phần trăm câu hỏi về kho anh tới lúc đơn chưa hề trễ.')}</li>
<li>${t('<strong>And a third thing nobody had said.</strong> This second share is about the same in all three depots, {{p_som_tong}} of {{p_phieu_tong}} together. So it is not about the East. Perhaps nobody tells the shops the promised day when they hand the parcel over? That would be a sentence in a form, and it belongs to neither of the two. It is a guess, so it goes onto the list as a question.', '<strong>Và một điều thứ ba chưa ai nói ra.</strong> Tỷ lệ thứ hai này gần như nhau ở cả ba kho, cộng lại {{p_som_tong}} trên {{p_phieu_tong}}. Vậy nó không phải chuyện của kho Đông. Hay là lúc gửi hàng không ai báo cho các shop ngày hẹn? Nếu vậy thì chỉ thiếu một dòng chữ trong biểu mẫu, và nó không thuộc về bên nào trong hai bên. Đây mới là phỏng đoán, nên nó vào danh sách dưới dạng câu hỏi.')}</li>
</ul>
<p>${t('And Phong’s "forty calls a day"? The table cannot say whether he is right. It does not count calls, it counts tickets, and only those which surely ask about an order: {{p_dong_phieu}} about his depot in November. One ticket can lead to three calls, and some calls come without any ticket. These are two different things. Whoever holds one against the other loses Phong for good, and is wrong as well. Ask him to count for two days, together with you.', 'Còn "một ngày bốn chục cuộc" của anh Phong? Cái bảng không nói được anh đúng hay sai. Nó không đếm cuộc gọi, nó đếm phiếu, và chỉ những phiếu chắc chắn là hỏi đơn: {{p_dong_phieu}} phiếu về kho anh trong tháng Mười Một. Một phiếu có thể sinh ra ba cuộc gọi, và có cuộc gọi chẳng có phiếu nào. Đó là hai thứ khác nhau. Ai đem thứ này ra bắt bẻ thứ kia thì mất lòng anh Phong, mà còn sai nữa. Hãy rủ anh cùng đếm thử hai ngày.')}</p>
<p>${t('Read the numbers to each of them <em>alone</em> first, on the day before. Nobody should hear in front of others that he is only half right.', 'Hãy đọc con số cho từng người nghe <em>riêng</em> trước, vào hôm trước buổi họp. Không ai đáng phải nghe trước mặt người khác rằng mình chỉ đúng một nửa.')}</p>
${bay(t('Trap — the table that decides who is guilty.', 'Bẫy — cái bảng để xem ai có lỗi.'), t(
    'One more column is easy: calls per agent, scans per driver. Then the meeting has a loser, and next month the numbers are beautiful, because people have learned to look after them. Numbers about places and processes, never about persons.',
    'Thêm một cột nữa thì dễ thôi: số cuộc gọi của từng nhân viên, số lượt quét của từng tài xế. Lúc đó buổi họp có người thua, và tháng sau con số rất đẹp, vì mọi người đã học được cách chăm cho nó đẹp. Con số chỉ nói về nơi chốn và quy trình, không bao giờ nói về một con người.'))}

<h3>${t('Thirty minutes', 'Ba mươi phút')}</h3>
${chu(t(`Tuesday, 19 January, 14:00, at the East depot       Phong, Hanh, Dung, you

 0  "You both told me what a bad day is like. I read it to you, tell me if it is wrong."
 5  The table. One minute of silence to read. Then: "What surprises you?"
12  Only one question: "What can each side do by Friday, without money?"
22  What needs money or Dung: write down, not discuss.
27  Each person says his own task aloud, with a day.
30  End. Whoever wants to go on talking may do so in the yard.`, `Thứ Ba 19/1, 14:00, tại kho Đông                    anh Phong, chị Hạnh, anh Dũng, bạn

 0  "Anh chị đều đã kể em nghe một ngày tệ. Em đọc lại, sai chỗ nào anh chị sửa."
 5  Cái bảng. Một phút im lặng để đọc. Rồi: "Có gì làm anh chị bất ngờ không?"
12  Chỉ một câu hỏi: "Từ giờ tới thứ Sáu, mỗi bên làm được gì mà không tốn tiền?"
22  Việc cần tiền hoặc cần anh Dũng: ghi lại, không bàn.
27  Mỗi người tự nói to việc của mình, kèm ngày.
30  Hết. Ai muốn nói tiếp thì ra sân.`))}
<p>${t('Notice the place. Hanh has never seen the depot. Four minutes in the yard, next to a phone that freezes, do more than your table.', 'Để ý chỗ họp. Chị Hạnh chưa bao giờ tới kho. Bốn phút đứng ngoài sân, cạnh một cái điện thoại đang treo, có ích hơn cái bảng của bạn.')}</p>

<h3>${t('The same day, eight lines', 'Ngay trong ngày, tám dòng')}</h3>
${chu(t(`Scans and calls at the East depot                    19 January, sent 16:10

Agreed   Hanh   One call per hour to the depot, all questions together.  From Wed 20
         Phong  Every parcel is scanned at the door. If the phone
                freezes: photo of the slip into the group.               From Wed 20
         Dung   Decides about the six phones.                            By Wed 20
         you    The page shows shops the promised day in every answer.   By Fri 22
Open     Do the shops hear the promised day when they send a parcel?     Dung asks sales
Next     Ten minutes by phone, Friday 29, 14:00. Same table, new numbers.

Is something wrong? Please tell me by tomorrow noon.`, `Lượt quét và cuộc gọi ở kho Đông                     19/1, gửi lúc 16:10

Đã hẹn    Chị Hạnh  Mỗi giờ gọi kho một cuộc, gom hết câu hỏi.           Từ thứ Tư 20
          Anh Phong Đơn nào cũng quét ngay lúc giao. Máy treo thì chụp
                    tờ phiếu gửi vào nhóm.                               Từ thứ Tư 20
          Anh Dũng  Quyết chuyện sáu cái điện thoại.                     Trước thứ Tư 20
          bạn       Câu trả lời nào trên trang cũng có ngày hẹn.         Trước thứ Sáu 22
Còn mở    Lúc gửi hàng, shop có được báo ngày hẹn không?                 Anh Dũng hỏi bên bán hàng
Lần tới   Mười phút qua điện thoại, thứ Sáu 29, 14:00. Vẫn cái bảng đó, số mới.

Có gì sai không ạ? Anh chị báo em trước trưa mai.`))}
<p>${t('You know how it goes on: on Wednesday Dung really buys the six phones, without SIM cards, and lesson 7.6 begins. Even a good meeting solves one problem and opens a door to the next. That is why the table comes back on the 29th.', 'Chuyện sau đó thì bạn biết rồi: thứ Tư, anh Dũng mua sáu cái điện thoại thật, không gắn SIM, và bài 7.6 bắt đầu. Buổi họp tốt cũng chỉ giải một chuyện rồi mở cửa cho chuyện kế tiếp. Vì vậy ngày 29 cái bảng đó lại được mở ra.')}</p>
${cauAnh([
    ['What do you think the other side does not see?', 'Theo anh, bên kia không thấy điều gì?', 'Talking to each side before the meeting', 'Khi nói chuyện riêng với từng bên'],
    ['You are both right, about different things.', 'Hai bên đều đúng, mỗi bên đúng một chuyện.', 'The first sentence after the table', 'Câu đầu tiên sau khi đưa cái bảng'],
    ['Please say your own task aloud, with a day.', 'Mỗi người tự nói việc của mình giúp em, kèm ngày.', 'Three minutes before the end', 'Ba phút trước khi hết giờ'],
  ], en)}
${tap(en, t('reception against doctors', 'quầy và bác sĩ'), 25, `<p>${t('The reception says: "The doctors are always half an hour late." The doctors say: "The reception puts two patients into one slot." Write the number that each side would ask you to check, where you would find it, and one change for each side that costs nothing.', 'Quầy nói: "Bác sĩ lúc nào cũng trễ nửa tiếng." Bác sĩ nói: "Quầy xếp hai bệnh nhân một giờ." Viết con số mà mỗi bên sẽ nhờ bạn kiểm, lấy ở đâu, và mỗi bên một thay đổi không tốn tiền.')}</p>`,
    t('neither of the two numbers contains the name of a person.', 'cả hai con số đều không có tên của một người nào.'),
    `<p>${t('For the reception: minutes between the appointment and the first entry in the patient file, by hour of the day, not by doctor. For the doctors: share of slots with two names. Perhaps you find a third thing: both happen on Monday morning, because the weekend’s calls are all put into the first two hours. Change: the reception keeps one empty slot at 9:30, the doctors begin with the short visits.', 'Cho quầy: số phút từ giờ hẹn tới dòng đầu tiên trong hồ sơ bệnh nhân, chia theo giờ trong ngày, không chia theo bác sĩ. Cho bác sĩ: tỷ lệ khung giờ có hai cái tên. Có khi bạn tìm ra điều thứ ba: cả hai chuyện đều dồn vào sáng thứ Hai, vì mọi cuộc gọi cuối tuần bị nhét vào hai giờ đầu. Thay đổi: quầy chừa một khung trống lúc 9:30, bác sĩ khám ca ngắn trước.')}</p>`)}
${thuatNgu([
    [t('Pre-meeting', 'Gặp trước (pre-meeting)'), t('A talk with each side before they sit together', 'Nói chuyện riêng với từng bên trước khi họ ngồi chung')],
    [t('Action item', 'Action item (việc đã hẹn)'), t('Who, what, by which day', 'Ai, việc gì, ngày nào')],
    [t('Neutral number', 'Con số trung lập'), t('About a place or a process, never about a person', 'Nói về nơi chốn hay quy trình, không nói về một người')],
  ], en)}
${tomTat([
    t('Visit both kitchens before the meeting.', 'Vào bếp cả hai nhà trước buổi họp.'),
    t('Bring the number that each side has asked for.', 'Mang tới con số mà chính mỗi bên đã nhờ.'),
    t('Notes on the same day: who, what, which day.', 'Biên bản ngay trong ngày: ai, việc gì, ngày nào.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-4-tieng-anh-tai-cho', t('9.4 English on site', '9.4 nói tiếng Anh ở chỗ khách'))}.</p>`,
});
