/** 4.3 — Không ai gọi vào được: xin mở một cửa, hoặc hỏi định kỳ; sự kiện trùng, sai thứ tự; không lén đào hầm. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-3-webhook', chuong: 4, so: '4.3',
  en: 'Behind the customer’s firewall', vi: 'Phía sau tường lửa của khách',
  moTa: 'Nobody can call you from outside. Ask for one open door in writing, or go and ask regularly, and survive events that come twice or in the wrong order.|||Bên ngoài không gọi vào được. Xin mở đúng một cửa bằng văn bản, hoặc tự đi hỏi đều đặn, và sống sót khi sự kiện tới hai lần hay sai thứ tự.',
  L: (t, en) => `
<p class="lead">${t(
    'When Tam confirms the cash of a day, the accounting software knows which orders have been reconciled. Your tool should learn that quickly. In a tutorial the software would call your webhook. This software is from 2016 and cannot call anybody. And the next system on Dung’s list, a sales platform on the internet, could call, but Khoa’s door opens only from inside.',
    'Khi chị Tâm xác nhận tiền của một ngày, phần mềm kế toán biết đơn nào đã đối soát xong tiền. Công cụ của bạn cần biết sớm. Trong bài hướng dẫn thì phần mềm sẽ gọi webhook của bạn. Phần mềm này đời 2016, không biết gọi cho ai. Còn hệ thống kế tiếp trong danh sách của anh Dũng, một sàn bán hàng trên internet, thì biết gọi, nhưng cửa của anh Khoa chỉ mở từ bên trong.')}</p>

<h3>${t('A letter box or a visit', 'Hộp thư hay tự đi hỏi')}</h3>
<p>${t('Either the postman brings the letter to your house, or you walk to the post office every morning and ask. The first is faster. The second works even if you live behind a locked gate, and it needs nobody’s key.', 'Hoặc bưu tá mang thư tới nhà bạn, hoặc sáng nào bạn cũng ra bưu điện hỏi. Cách đầu nhanh hơn. Cách sau vẫn được dù nhà bạn ở sau một cánh cổng khoá, và không phải xin chìa của ai.')}</p>
${ve(t(`flowchart TD
  A[Something outside must reach your tool] --> B{Can the outside call in?}
  B -- yes, and IT agrees --> C[Webhook, one door, one sender]
  B -- no --> D{Is one minute late good enough?}
  D -- yes --> E[Polling, you ask from inside]
  D -- no --> F[Talk to IT about a relay they own]`, `flowchart TD
  A[Bên ngoài có tin cho công cụ của bạn] --> B{Bên ngoài gọi vào được không?}
  B -- được, và IT đồng ý --> C[Webhook, một cửa, một bên gửi]
  B -- không --> D{Trễ một phút có sao không?}
  D -- không sao --> E[Hỏi định kỳ, bạn hỏi từ trong ra]
  D -- không được trễ --> F[Bàn với IT về một trạm trung chuyển của họ]`))}
<p>${t('Ask the middle question honestly. "Reconciled" may be ten minutes late and nobody will notice. Most wishes for "real time" are wishes for "not tomorrow".', 'Hãy trả lời thật câu ở giữa. Tin "đã đối soát" trễ mười phút cũng không ai để ý. Phần lớn yêu cầu "theo thời gian thực" thật ra là "đừng để tới mai".')}</p>

<h3>${t('Asking for one door', 'Xin mở đúng một cửa')}</h3>
<p>${t('The accounting software stands in the same office, so no door is needed for it. For the sales platform on the internet it may be. Then send Khoa a request that he can enter into the firewall without a phone call. Seven lines, and the last one matters most:', 'Phần mềm kế toán ở cùng văn phòng nên không cần mở cửa nào. Còn với sàn bán hàng trên internet thì có khi cần. Lúc đó, gửi anh Khoa lời xin mà anh gõ thẳng vào tường lửa được, khỏi phải gọi lại. Bảy dòng, và dòng cuối quan trọng nhất:')}</p>
${chu(t(`From:       203.0.113.24 only (the sender's address, from their documentation)
To:         the tool server, 10.0.4.12
Port:       443, HTTPS only
Direction:  incoming
Carries:    order code and time. No names, no phone numbers.
Protected:  every message is signed; unsigned ones are refused and logged
Closes on:  31 January 2027, or when the pilot stops. I will remind you.`, `Từ:         chỉ 203.0.113.24 (địa chỉ bên gửi, lấy trong tài liệu của họ)
Tới:        máy chủ công cụ, 10.0.4.12
Cổng:       443, chỉ HTTPS
Chiều:      đi vào
Chở gì:     mã đơn và thời điểm. Không tên, không số điện thoại.
Bảo vệ:     tin nào cũng có chữ ký; tin không ký thì từ chối và ghi nhật ký
Đóng ngày:  31/1/2027, hoặc khi ngừng chạy thử. Em sẽ nhắc anh.`))}
<p class="ghi-chu">${t('Both addresses are examples from ranges that are reserved for that.', 'Hai địa chỉ trên là ví dụ, lấy từ dải dành riêng để làm ví dụ hoặc dùng nội bộ.')}</p>
${cl('info', `<p>${t(`Checking a signature, answering fast and working later: ${cs('api-design', 'api-10-4-nhan-webhook', 'receiving a webhook')} in API Design shows it step by step. Here we take the other road.`, `Kiểm chữ ký, trả lời nhanh rồi làm sau: bài ${cs('api-design', 'api-10-4-nhan-webhook', 'nhận webhook')} của khoá API Design làm từng bước. Ở đây ta đi đường còn lại.`)}</p>`)}

<h3>${t('Polling, done properly', 'Hỏi định kỳ, làm cho tử tế')}</h3>
<p>${t('The accounting software offers a list: <code>GET /api/su-kien?sau=3</code> gives all events after number 3. The naive program remembers the last number and asks for what comes after it. Two things break it, and both happen here. Event 4 is delivered twice. And event 3 arrives after event 4, so a program that has already noted "last = 4" never sees it.', 'Phần mềm kế toán có một danh sách: <code>GET /api/su-kien?sau=3</code> trả mọi sự kiện sau số 3. Chương trình ngây thơ nhớ số cuối cùng rồi hỏi tiếp từ đó. Có hai chuyện làm nó hỏng, và ở đây có đủ cả hai. Sự kiện 4 được gửi hai lần. Còn sự kiện 3 thì tới sau sự kiện 4, nên chương trình nào đã ghi "cuối cùng = 4" sẽ không bao giờ thấy nó.')}</p>
${py(CODE['hoi_su_kien.py'])}
${bash('python3 hoi_su_kien.py')}
${ra(OUT['hoi_su_kien.py'])}
${en ? '<p class="ghi-chu">First round: 6 events received, 5 handled ("xử lý" = handling). Second round: 4 received, 0 handled.</p>' : ''}
<p>${t('Six arrived, five were handled, in the right order. The second round looks back three numbers, gets four old events and does nothing. That is not waste. It is the price of never missing a late one, and it is cheap.', 'Sáu sự kiện tới, làm năm, đúng thứ tự. Lượt hai lùi lại ba số, nhận bốn sự kiện cũ và không làm gì. Đó không phải là phí công. Đó là giá phải trả để không sót cái tới muộn, và giá này rẻ.')}</p>
<p>${t('Three limits remain. If the machine dies after the work and before the file is saved, that event is handled again, so the work itself must survive being done twice, as in lesson 4.2. An event that is more than three numbers late is missed. So ask once a night from number 0: <code>moi(xu_ly, lui=10**9)</code>. Whatever is already done is skipped. And sorting helps only within one round: if event 3 arrives in the next round, it is handled after number 4. If the order matters for your work, compare the time inside the event.', 'Vẫn còn ba giới hạn. Máy chết sau khi làm xong mà chưa kịp ghi tệp thì sự kiện đó sẽ được làm lại, nên bản thân việc phải chịu được làm hai lần, như bài 4.2. Còn sự kiện tới muộn hơn ba số thì bị sót. Vì vậy mỗi đêm hỏi lại một lần từ số 0: <code>moi(xu_ly, lui=10**9)</code>. Cái nào làm rồi thì được bỏ qua. Và xếp thứ tự chỉ có tác dụng trong một lượt: sự kiện 3 tới ở lượt sau thì vẫn được làm sau số 4. Việc nào cần đúng thứ tự thì so thời điểm ghi trong sự kiện.')}</p>
${bang([t('How often?', 'Hỏi bao lâu một lần?'), t('Questions per day', 'Số lần hỏi mỗi ngày'), t('Judgement', 'Nhận xét')], [
    [t('Every second', 'Mỗi giây'), t('86,400', '86.400'), t('You are the slow report of lesson 3.1', 'Bạn thành cái báo cáo làm chậm máy ở bài 3.1')],
    [t('Every minute, 7:00 to 19:00', 'Mỗi phút, 7:00 tới 19:00'), '720', t('Good for this job', 'Hợp với việc này')],
    [t('Once at night', 'Mỗi đêm một lần'), '1', t('Good for reports, too late for Linh', 'Hợp với báo cáo, quá trễ với Linh')],
  ])}
${bay(t('Trap — the secret tunnel.', 'Bẫy — đường hầm bí mật.'), t(
    'There are free tools that make a machine in the office reachable from the whole internet with one command. It takes ten seconds and works at once. You have just opened a door in Khoa’s wall without telling him, and it may stay open after you leave. In many companies this ends the contract on the same day. Never do it, not even "only for the demo".',
    'Có những công cụ miễn phí chỉ cần một lệnh là cả internet vào được một máy trong văn phòng. Mười giây là xong, chạy ngay. Bạn vừa đục một cánh cửa trên tường của anh Khoa mà không báo anh, và có khi bạn đi rồi nó vẫn mở. Ở nhiều công ty, chuyện này chấm dứt hợp đồng ngay trong ngày. Đừng bao giờ làm, kể cả "chỉ để demo thôi".'))}
${cauAnh([
    ['Would ten minutes late be a problem for you?', 'Trễ mười phút thì có ảnh hưởng gì không ạ?', 'When somebody asks for real time', 'Khi ai đó đòi theo thời gian thực'],
    ['Our system only sends. Nobody can connect to it.', 'Hệ thống bên em chỉ gửi ra. Không ai nối vào được.', 'Explaining polling to IT', 'Khi giải thích với IT vì sao hỏi định kỳ'],
    ['Please put an end date on this rule.', 'Anh đặt luôn ngày hết hạn cho luật này giúp em.', 'Requesting a firewall rule', 'Khi xin mở tường lửa'],
  ], en)}
${tap(en, t('who should call whom?', 'ai nên gọi ai?'), 15, `<p>${t('Webhook or polling, and how often? (a) A bank confirms a transfer while the shop owner waits at the counter. (b) New price list from a supplier, changed twice a month. (c) A Zalo message for Linh.', 'Webhook hay hỏi định kỳ, và bao lâu một lần? (a) Ngân hàng xác nhận chuyển khoản, chủ shop đang đứng đợi ở quầy. (b) Bảng giá mới của nhà cung cấp, mỗi tháng đổi hai lần. (c) Tin Zalo gửi tới Linh.')}</p>`,
    t('each choice names what being late would cost.', 'mỗi lựa chọn nói rõ trễ thì mất gì.'),
    `<p>${t('(a) Webhook, a person is waiting; and one question to the bank after ten seconds in case it never comes. (b) Once a night. (c) Depends on the number: shops wait {{phut_cho_mo}} minutes until somebody opens a ticket, so one minute of polling is not what makes them wait.', '(a) Webhook, vì có người đang đợi; và sau mười giây thì tự hỏi ngân hàng một lần, phòng khi tin không tới. (b) Mỗi đêm một lần. (c) Phải nhìn con số: shop đang chờ {{phut_cho_mo}} phút mới có người mở phiếu, nên hỏi mỗi phút một lần không phải thứ làm họ phải chờ.')}</p>`)}
${thuatNgu([
    [t('Webhook', 'Webhook'), t('The other system calls you when something happens', 'Hệ thống kia gọi cho bạn khi có chuyện')],
    [t('Polling', 'Polling (hỏi định kỳ)'), t('You ask at regular times whether something happened', 'Bạn đều đặn hỏi xem có gì mới không')],
    [t('Firewall', 'Firewall (tường lửa)'), t('Decides who may open a connection to whom', 'Quyết định ai được mở kết nối tới ai')],
  ], en)}
${tomTat([
    t('Ask what "late" costs before you ask for a door.', 'Hỏi "trễ thì mất gì" trước khi xin mở cửa.'),
    t('Look back a little, remember what is done, sort before you work.', 'Lùi lại một chút, nhớ việc đã làm, xếp thứ tự rồi mới làm.'),
    t('No hidden tunnels, ever.', 'Không bao giờ đào hầm lén.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-4-hang-doi', t('4.4 a queue where you may not install anything', '4.4 hàng đợi ở nơi không được cài thêm gì'))}.</p>`,
});
