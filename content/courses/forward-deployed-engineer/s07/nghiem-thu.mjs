/** 7.5 — Ba ngày kiểm: xếp theo rủi ro, 30 phiếu trải đều các loại ca, Linh ngồi trước bàn phím, danh sách lỗi đã biết có chữ ký. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-5-nghiem-thu', chuong: 7, so: '7.5',
  en: 'Three days to test, and the customer signs', vi: 'Ba ngày để kiểm, rồi khách ký',
  moTa: 'You cannot test everything. Choose by damage, let Linh do the work while you keep quiet, and hand over a list of mistakes that you already know.|||Không thể kiểm hết. Chọn theo mức hại, để Linh làm còn bạn ngồi im, và giao kèm một danh sách những lỗi mà bạn đã biết.',
  L: (t, en) => `
<p class="lead">${t(
    'It is Wednesday, 6 January. The pilot begins on Monday. The numbers from the last lessons are good, but no person at Co Trang has said "yes, this is what we wanted" in writing. You have three days, a list of fifty things you could still check, and time for perhaps fifteen.',
    'Hôm nay là thứ Tư, 6/1. Thứ Hai bắt đầu chạy thử. Con số ở các bài trước đều đẹp, nhưng chưa ai ở Cò Trắng viết ra giấy "đúng, cái này là cái bọn anh cần". Bạn có ba ngày, một danh sách năm chục thứ có thể kiểm, và đủ giờ cho chừng mười lăm thứ.')}</p>

<h3>${t('Buying a used motorbike', 'Mua xe máy cũ')}</h3>
<p>${t('You have ten minutes with the seller. You do not begin with the mirror. Brakes first, then the frame, then the engine when it is cold, and the scratches last. Not because scratches are unimportant, but because nobody dies of them. And when you find something, you write it into the contract: "rear light broken, both know". That sentence prevents a quarrel in summer.', 'Bạn có mười phút với người bán. Bạn không xem gương trước. Xem phanh, rồi khung, rồi nổ máy lúc nguội, vết xước để sau cùng. Không phải vì vết xước không quan trọng, mà vì không ai chết vì nó. Và khi thấy chỗ hỏng, bạn ghi vào giấy: "đèn sau hư, hai bên đều biết". Câu đó tránh được một trận cãi nhau sau này.')}</p>

<h3>${t('Day 1: order by damage', 'Ngày 1: xếp theo mức hại')}</h3>
<p>${t('Two questions for each item: how bad if it goes wrong, and how likely? Only what is high in at least one of them gets time.', 'Mỗi thứ hỏi hai câu: hỏng thì hại cỡ nào, và có dễ hỏng không? Chỉ những thứ cao ở ít nhất một câu mới được dành thời gian.')}</p>
${bang([t('What could go wrong', 'Chuyện có thể hỏng'), t('Damage', 'Hại'), t('Likely', 'Dễ xảy ra'), t('How we check, and how long', 'Kiểm thế nào, mất bao lâu')], [
    [t('One shop sees the order of another', 'Shop này thấy đơn của shop kia'), t('very high', 'rất cao'), t('low', 'thấp'), t('<code>thu_rao.py</code> and three attempts by Khoa, 40 minutes', '<code>thu_rao.py</code> và ba lần thử của anh Khoa, 40 phút')],
    [t('A wrong fact is sent', 'Gửi đi một điều sai'), t('high', 'cao'), t('medium', 'vừa'), t('30 tickets with Linh, half a day', '30 phiếu cùng Linh, nửa ngày')],
    [t('The stop button does not work', 'Nút dừng không ăn'), t('high', 'cao'), t('low', 'thấp'), t('Drill from lesson 6.5, 20 minutes', 'Diễn tập như bài 6.5, 20 phút')],
    [t('Everybody works more slowly than before', 'Ai cũng làm chậm hơn trước'), t('high', 'cao'), t('medium', 'vừa'), t('Stopwatch, same 30 tickets', 'Bấm giờ, cũng trên 30 phiếu đó')],
    [t('No internet for an hour', 'Mất mạng một tiếng'), t('medium', 'vừa'), t('medium', 'vừa'), t('Pull the cable, 10 minutes', 'Rút dây, 10 phút')],
    [t('The page looks odd on a phone', 'Trang nhìn kỳ trên điện thoại'), t('none, nobody uses one', 'không có, chẳng ai dùng'), t('certain', 'chắc chắn'), t('Not at all. Say so', 'Không kiểm. Nói thẳng ra')],
  ])}
<p>${t('The last line is as important as the first. A test plan says what you will <em>not</em> check, and somebody at the customer nods to it.', 'Dòng cuối quan trọng không kém dòng đầu. Bản kế hoạch kiểm phải nói bạn sẽ <em>không</em> kiểm gì, và có người bên khách gật đầu với điều đó.')}</p>

<h3>${t('Day 2: which thirty tickets?', 'Ngày 2: ba mươi phiếu nào?')}</h3>
<p>${t('Taking thirty at random sounds fair. But rare cases hardly ever appear in such a handful, and rare cases are where surprises live. So this time you spread them, and take only tickets that nobody has used yet. Save as <code>chon_30.py</code>:', 'Bốc đại ba mươi phiếu nghe có vẻ công bằng. Nhưng một nắm như vậy hiếm khi có ca hiếm, mà bất ngờ thì hay nằm ở ca hiếm. Nên lần này bạn chia đều cho các loại, và chỉ lấy phiếu chưa ai dùng tới. Lưu thành <code>chon_30.py</code>:')}</p>
${py(CODE['chon_30.py'])}
${bash('python3 chon_30.py')}
${ra(OUT['chon_30.py'])}
${en ? '<p class="ghi-chu">Kinds of cases in the last four days: delivered · at the depot, old scan · no order code · at the depot · out for delivery · no scan yet · delivery failed, old scan · picked up, old scan · picked up · delivery failed · out for delivery, old scan. Then: how many were chosen, ticket numbers, and how often a random handful would miss this kind completely.</p>' : ''}
<p>${t('Six of the eleven kinds would be missing from a random handful more often than not. Remember what each sample is for: random tickets tell you the <em>rate</em> of mistakes, spread tickets tell you <em>which kinds</em> of mistakes exist. Never calculate a percentage from the spread ones.', 'Sáu trong mười một loại, nếu bốc đại thì quá nửa số lần là vắng mặt. Hãy nhớ mỗi cách lấy mẫu dùng để làm gì: phiếu bốc ngẫu nhiên cho biết <em>tỷ lệ</em> sai, phiếu chia đều cho biết có <em>những kiểu</em> sai nào. Đừng bao giờ tính phần trăm từ xấp phiếu chia đều.')}</p>

<h3>${t('Day 3: Linh at the keyboard', 'Ngày 3: Linh ngồi trước bàn phím')}</h3>
<p>${t('Acceptance is not a presentation. In a presentation you press the buttons, and you know which ones to avoid. Here Linh works, Hanh sits next to her, and you write. You may say one sentence: "What do you expect to happen now?"', 'Nghiệm thu không phải là thuyết trình. Thuyết trình thì bạn bấm nút, và bạn biết phải né nút nào. Ở đây Linh làm, chị Hạnh ngồi cạnh, còn bạn ghi. Bạn chỉ được nói một câu: "Linh nghĩ giờ chuyện gì sẽ xảy ra?"')}</p>
${chu(t(`Acceptance, 90 minutes                               Linh works, Hanh decides

1. 30 tickets from chon_30.py. For each: sent as it is / changed / rejected, why.
2. The same with the stopwatch: 10 tickets the old way, 10 with the page.
3. Phuc opens a ticket that Linh is holding.
4. Khoa asks for an order of another shop, three times, any way he likes.
5. Somebody shouts "stop". Seconds until no draft is shown: ____
6. The network cable is pulled out. Can Linh still answer?

Accepted when:  no wrong fact is sent, nobody sees a foreign order,
                stop under 60 seconds, not slower than the old way.
                (Hanh agreed to these lines on Tuesday, before anybody saw a result.)`, `Nghiệm thu, 90 phút                                Linh làm, chị Hạnh quyết

1. 30 phiếu của chon_30.py. Mỗi phiếu: gửi nguyên / sửa / bỏ, vì sao.
2. Cũng việc đó nhưng bấm giờ: 10 phiếu kiểu cũ, 10 phiếu bằng trang mới.
3. Phúc mở một phiếu mà Linh đang giữ.
4. Anh Khoa hỏi đơn của shop khác, ba lần, kiểu gì cũng được.
5. Có người hô "dừng". Bao nhiêu giây thì không còn câu nháp: ____
6. Rút dây mạng. Linh còn trả lời được không?

Đạt khi:        không gửi điều gì sai, không ai thấy đơn của người khác,
                dừng dưới 60 giây, không chậm hơn cách cũ.
                (Chị Hạnh chốt mấy dòng này từ thứ Ba, lúc chưa ai thấy kết quả.)`))}
<p>${t('Do not invent new conditions on this day, and do not accept any either. If Hanh says "it would be nice if it also…", write it on the list for later. The big conditions stand in the scope document, and it was signed when nobody was tired.', 'Ngày này đừng nghĩ thêm điều kiện mới, và cũng đừng nhận thêm. Chị Hạnh nói "giá mà nó còn…" thì ghi vào danh sách để sau. Các điều kiện lớn đã nằm trong bản phạm vi, ký từ lúc chưa ai mệt.')}</p>

<h3>${t('The list of known mistakes', 'Danh sách lỗi đã biết')}</h3>
<p>${t('Beginners hide this list. Professionals hand it over first. A customer who finds a mistake that you had not mentioned stops trusting everything you said. A customer who finds one that was on your list says: "Yes, number 2."', 'Người mới làm thì giấu danh sách này. Người có nghề đưa nó ra trước tiên. Khách tìm thấy một lỗi mà bạn không nói thì họ hết tin mọi điều bạn đã nói. Khách gặp một lỗi có trong danh sách thì họ bảo: "À, số 2."')}</p>
${chu(t(`Known on the day of acceptance                       Co Trang, reply assistant, version 3

1. Says sorry for a delay on the very day of delivery, although it is not late yet.
   {{nk_tong}} locked drafts were checked: 2 times. The rules see one of them.
   What Linh does: deletes the sentence.                    Repair: in January.
2. Messages without a word about the parcel ("is anybody there?") may be sorted wrongly.
   {{ek2_gop}} of {{e_khoa}} locked tickets were sorted correctly.
   What Linh does: nothing, she answers as before.          Repair: none planned.
3. Half of the parcels at depot East have scans that are late or missing. The draft then says
   "no new scan", which is true and does not help the shop.
   Not our software. See the report of week 1.              Depends on: Khoa, the phones.
4. A promise in words we have not thought of can pass the rules.
   What helps: ten drafts are read by a person every week.  Repair: never finished.

We have not checked: phones, English messages, more than 5 people at once.

Read and accepted:  Hanh ______________      Date ____________`, `Đã biết vào ngày nghiệm thu                          Cò Trắng, trợ lý trả lời, bản 3

1. Xin lỗi vì trễ ngay trong ngày hẹn giao, dù chưa trễ.
   Đã chấm {{nk_tong}} câu nháp ở phần khoá: gặp 2 lần. Luật chỉ thấy một.
   Linh làm gì: xoá câu đó đi.                              Sửa: trong tháng 1.
2. Tin nhắn không nhắc gì tới hàng ("có ai ở đó không") có thể bị xếp nhầm nhãn.
   Xếp đúng {{ek2_gop}} trên {{e_khoa}} phiếu ở phần khoá.
   Linh làm gì: không gì cả, trả lời như trước giờ.         Sửa: chưa định sửa.
3. Kho Đông: cứ hai đơn thì một đơn thiếu lượt quét hoặc quét trễ. Lúc đó câu nháp ghi
   "chưa có lượt quét mới": đúng, mà không giúp gì cho shop.
   Không phải do phần mềm này. Xem báo cáo tuần 1.          Chờ: anh Khoa, điện thoại.
4. Lời hứa viết bằng chữ mà bọn em chưa nghĩ ra thì có thể lọt qua luật.
   Cách đỡ: mỗi tuần có người đọc mười câu.                 Sửa: không bao giờ xong.

Chưa kiểm: điện thoại, tin nhắn tiếng Anh, hơn 5 người dùng cùng lúc.

Đã đọc và đồng ý:   chị Hạnh ______________      Ngày ____________`))}
<p>${t('Notice the form of each entry: what happens, how often, what the person does about it, who repairs it and when. "Sometimes inaccurate" is not an entry. It is a shrug.', 'Để ý cách viết mỗi mục: chuyện gì xảy ra, bao nhiêu lần, người dùng làm gì với nó, ai sửa và khi nào. "Đôi khi chưa chính xác" không phải là một mục. Đó là một cái nhún vai.')}</p>
${bay(t('Trap — "accepted, with small changes".', 'Bẫy — "nghiệm thu, còn vài sửa đổi nhỏ".'), t(
    'It sounds friendly, and in March nobody remembers which changes. Either it is accepted, and the list says what is open, or it is not, and the list says what is missing. Ask Hanh to choose one of the two sentences and to sign under it.',
    'Nghe dễ thương, và tới tháng ba thì không ai nhớ là sửa đổi nào. Hoặc là đạt, và danh sách ghi những gì còn mở, hoặc là chưa đạt, và danh sách ghi những gì còn thiếu. Nhờ chị Hạnh chọn một trong hai câu đó rồi ký ngay bên dưới.'))}
${cl('info', `<p>${t(`Where the accepted conditions came from: ${fd('fde-2-4-tieu-chi-thanh-cong', 'lesson 2.4')} and ${fd('fde-2-5-ban-pham-vi', 'the scope document')}. How to write automatic tests for the code itself: the course ${cs('testing', 'tst-9-3-bat-buoc', 'Testing')}.`, `Các điều kiện nghiệm thu từ đâu ra: ${fd('fde-2-4-tieu-chi-thanh-cong', 'bài 2.4')} và ${fd('fde-2-5-ban-pham-vi', 'bản phạm vi')}. Cách viết test tự động cho chính phần code: khoá ${cs('testing', 'tst-9-3-bat-buoc', 'Testing')}.`)}</p>`)}
${cauAnh([
    ['Here is what we have not tested.', 'Đây là những gì bọn em chưa kiểm.', 'The first minute of the meeting', 'Phút đầu tiên của buổi họp'],
    ['What do you expect to happen now?', 'Linh nghĩ giờ chuyện gì sẽ xảy ra?', 'Linh stops and looks at you', 'Khi Linh dừng lại và nhìn bạn'],
    ['That is number two on the list.', 'Cái đó là số hai trong danh sách.', 'Somebody finds a known mistake', 'Khi có người gặp một lỗi đã biết'],
  ], en)}
${tap(en, t('one day instead of three', 'một ngày thay vì ba'), 25, `<p>${t('For the clinic you have a single day. The program reminds patients of appointments and moves them on request. Choose five things to check out of these eight, and write one sentence about each of the three you leave out: wrong patient, wrong time, two people in one slot, slow page, spelling, a reminder at 3 a.m., a cancelled appointment that still gets a reminder, colours.', 'Với phòng khám, bạn chỉ có một ngày. Chương trình nhắc lịch cho bệnh nhân và dời lịch khi họ nhờ. Chọn năm thứ để kiểm trong tám thứ sau, và viết một câu về mỗi thứ trong ba thứ bị bỏ lại: nhầm bệnh nhân, nhầm giờ, hai người một giờ, trang chậm, lỗi chính tả, tin nhắc lúc 3 giờ sáng, lịch đã huỷ mà vẫn nhắc, màu sắc.')}</p>`,
    t('the customer could sign your three sentences.', 'khách có thể ký vào ba câu của bạn.'),
    `<p>${t('Check: wrong patient, wrong time, two in one slot, cancelled but reminded, 3 a.m. Leave out: slow page ("we saw no delay with two users, not measured with more"), spelling ("the texts were read once by the reception"), colours ("not checked, they can be changed later at no cost").', 'Kiểm: nhầm bệnh nhân, nhầm giờ, hai người một giờ, đã huỷ mà vẫn nhắc, 3 giờ sáng. Bỏ lại: trang chậm ("hai người dùng thì không thấy chậm, chưa đo với nhiều người hơn"), chính tả ("quầy đã đọc qua một lượt"), màu sắc ("chưa kiểm, sau này đổi không tốn gì").')}</p>`)}
${thuatNgu([
    ['UAT', t('User acceptance test: the user works, the customer decides', 'User acceptance test: người dùng làm, khách quyết')],
    [t('Stratified sample', 'Mẫu chia theo loại (stratified)'), t('Some of every kind, also of rare ones', 'Loại nào cũng có mặt, kể cả loại hiếm')],
    [t('Known issues', 'Known issues (lỗi đã biết)'), t('Mistakes both sides know about when they sign', 'Những lỗi mà lúc ký hai bên đều đã biết')],
  ], en)}
${tomTat([
    t('Check first what hurts most, and say what you leave out.', 'Kiểm thứ gây hại nhất trước, và nói rõ mình bỏ lại gì.'),
    t('Random tickets for the rate, spread tickets for the kinds.', 'Phiếu ngẫu nhiên để biết tỷ lệ, phiếu chia đều để biết có những kiểu nào.'),
    t('Hand over the known mistakes before anybody finds them.', 'Đưa danh sách lỗi đã biết trước khi có người tìm ra.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-6-bao-cao-tuan', t('7.6 the weekly report', '7.6 báo cáo tuần'))}.</p>`,
});
