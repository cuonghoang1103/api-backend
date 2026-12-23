/** 9.5 — Ba ngày ở chỗ khách: chuẩn bị, giờ đầu tiên, bữa trưa, thang máy; dọn máy trước khi đi và khi về. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-9-5-o-cho-khach', chuong: 9, so: '9.5',
  en: 'Three days at the customer', vi: 'Ba ngày ở chỗ khách',
  moTa: 'What you prepare before the journey, what you do in the first hour, and what you never discuss in their lift.|||Chuẩn bị gì trước chuyến đi, giờ đầu tiên làm gì, và chuyện gì không bao giờ nói trong thang máy của họ.',
  L: (t, en) => `
<p class="lead">${t(
    'So far you came to Co Trang by motorbike. The next customer sits 1,700 kilometres away, and you have three days. Everything you forget costs a tenth of the visit. And everything you say in the taxi is heard by somebody.',
    'Tới giờ bạn tới Cò Trắng bằng xe máy. Khách kế tiếp ở cách 1.700 cây số, và bạn có ba ngày. Quên thứ gì là mất một phần mười chuyến đi. Còn nói gì trên taxi thì cũng có người nghe.')}</p>
<p>${t('Many job ads for this profession ask for travel, some up to half of the time (lesson 0.7 shows one). Before you say yes in the interview, know what such a week is like: early flights, hotel desks, dinners with strangers. Some people love it. It is honest to find out that you do not.', 'Nhiều tin tuyển của nghề này đòi đi công tác, có tin ghi tới một nửa thời gian (bài 0.7 có một tin). Trước khi gật đầu trong buổi phỏng vấn, hãy biết một tuần như vậy ra sao: bay sớm, làm việc ở bàn khách sạn, ăn tối với người lạ. Có người mê. Nhận ra mình không hợp cũng là một điều thật thà.')}</p>

<h3>${t('A guest for three nights', 'Khách ở lại ba đêm')}</h3>
<p>${t('A good guest arrives with his own toothbrush, asks where to put the shoes, eats what is there and leaves the room as he found it. He does not open cupboards. If he sees a crack in the wall, he tells the hosts, not the neighbours. Everybody remembers him, and he is invited again.', 'Khách tốt tự mang bàn chải, hỏi để giày ở đâu, ăn món nhà có, và lúc về thì phòng y như lúc tới. Khách không mở tủ. Thấy tường nứt thì nói với chủ nhà, không nói với hàng xóm. Ai cũng nhớ người khách đó, và mời lại lần nữa.')}</p>

<h3>${t('Five days before', 'Năm ngày trước')}</h3>
${chu(t(`To the person who invites you
[ ] Who will I sit next to, on which day? Three names, not "the team".
[ ] Which room or desk, which network, who lets me in at 8:30?
[ ] Is there a day on which nobody has time? (month-end, delivery day, a holiday)
[ ] What should I bring as an ID? May I bring my own laptop?
[ ] What must be true on the evening of day 3 for you to say "it was worth it"?

For yourself
[ ] The five questions I can only answer there. Everything else is done by phone.
[ ] Package and runbook on a stick, encrypted. The page works without a network.
[ ] A paper drawing, a pen, a socket strip, an adapter, a shirt more than days.
[ ] Who from my own company answers the phone while I am in meetings?`, `Hỏi người mời mình
[ ] Em ngồi cạnh ai, ngày nào? Ba cái tên, không phải "cả nhóm".
[ ] Phòng nào, bàn nào, mạng nào, 8:30 ai ra mở cửa?
[ ] Có ngày nào không ai rảnh không ạ? (chốt tháng, ngày giao hàng, ngày lễ)
[ ] Em cần mang giấy tờ gì? Có được mang máy của em vào không?
[ ] Tối ngày thứ ba, điều gì phải thành sự thật thì anh chị nói "đáng công"?

Phần của mình
[ ] Năm câu chỉ tới tận nơi mới trả lời được. Còn lại thì gọi điện.
[ ] Gói cài và sổ tay trong USB, đã mã hoá. Trang chạy được khi không có mạng.
[ ] Một bản vẽ giấy, bút, ổ cắm nối dài, đầu chuyển, dư một cái áo sơ mi.
[ ] Lúc mình đang họp thì ai ở công ty mình nghe điện thoại?`))}
<p>${t('The fifth question to the customer is the plan of your visit. If the answer is "that Linh can work with it alone", you know what to do on every one of the three days, and what to leave out.', 'Câu thứ năm hỏi khách chính là kế hoạch của chuyến đi. Nếu câu trả lời là "Linh tự làm được một mình", bạn biết ngay ba ngày đó phải làm gì, và bỏ bớt gì.')}</p>
<p>${t(`Then clean your laptop. It will lie in a taxi, an X-ray tray and a hotel room. Run <code>tim_con_sot.py</code> of lesson 8.3 over it, and leave behind every copy that this journey does not need. What to do if it is stolen anyway: ${cs('agile-teamwork', 'agl-10-4-thiet-bi', 'the first hour after losing a laptop')}.`, `Rồi dọn máy tính. Nó sẽ nằm trên taxi, trong khay soi hành lý và trong phòng khách sạn. Chạy <code>tim_con_sot.py</code> của bài 8.3, và để ở nhà mọi bản sao mà chuyến này không cần. Lỡ vẫn bị lấy mất thì làm gì: ${cs('agile-teamwork', 'agl-10-4-thiet-bi', 'giờ đầu tiên sau khi mất laptop')}.`)}</p>
${bash('python3 tim_con_sot.py ~/Documents')}

<h3>${t('The first hour', 'Giờ đầu tiên')}</h3>
${bang([t('Time', 'Giờ'), t('What you do', 'Bạn làm gì'), t('Why', 'Vì sao')], [
    ['8:20', t('You are there, ten minutes early, not thirty', 'Có mặt sớm mười phút, đừng sớm ba mươi'), t('Thirty minutes early means that somebody has to look after you', 'Sớm ba mươi phút thì có người phải bỏ việc ra tiếp bạn')],
    ['8:30', t('At the gate: name, company, who expects you. You wear the badge where it can be seen, all day', 'Ở cổng: tên, công ty, ai đang chờ mình. Đeo thẻ chỗ dễ thấy, cả ngày'), t('The guard and the reception know everybody. They will decide whether people are friendly to you', 'Bác bảo vệ và bạn lễ tân quen hết mọi người. Nhờ họ mà người ta thân thiện với bạn')],
    ['8:40', t('"Where may I sit? What may I not touch? Where is the coffee?"', '"Em ngồi đâu ạ? Có gì em không được đụng vào? Pha cà phê ở đâu ạ?"'), t('Three questions that show respect and cost nothing', 'Ba câu cho thấy mình biết phép, và không tốn gì')],
    ['8:50', t('You greet everybody in the room by name, and write down where they sit', 'Chào từng người trong phòng bằng tên, rồi vẽ lại ai ngồi đâu'), t('Tomorrow you still know the names. Almost nobody manages that', 'Mai bạn vẫn nhớ tên. Hầu như không ai làm được vậy')],
    ['9:00', t('Two minutes in front of the team: who I am, what I do here until Wednesday, <strong>what I will never ask you for</strong> (passwords)', 'Hai phút trước cả nhóm: em là ai, tới thứ Tư em làm gì ở đây, <strong>em sẽ không bao giờ xin gì</strong> (mật khẩu)'), t('People who are not told invent a reason. "They are cutting jobs" is always the first one', 'Không ai nói thì người ta tự đoán lý do. Câu đoán đầu tiên luôn là "sắp cắt người"')],
  ])}

<h3>${t('Lunch, dinner, the lift', 'Bữa trưa, bữa tối, thang máy')}</h3>
<p>${t('Eat with the people who do the work, not only with the manager. You will hear more about the software over a bowl of noodles than in two meetings. Listen, and do not turn it into an interview: no notebook on the table. Write it down afterwards, within the hour.', 'Ăn trưa với người làm việc trực tiếp, đừng chỉ ăn với sếp. Một tô bún cho bạn biết về phần mềm nhiều hơn hai buổi họp. Cứ nghe, đừng biến bữa ăn thành buổi phỏng vấn: không để sổ trên bàn. Ghi lại sau, trong vòng một giờ.')}</p>
<p>${t('Never in the lift, the taxi, the café opposite, or the smoking corner:', 'Không bao giờ nói ở thang máy, taxi, quán cà phê đối diện, hay góc hút thuốc:')}</p>
${bang([t('Topic', 'Chuyện'), t('Who is standing behind you', 'Ai đang đứng sau lưng'), t('Instead', 'Thay vào đó')], [
    [t('What you think of their code, their data, their Khoa', 'Bạn nghĩ gì về mã, về dữ liệu, về anh Khoa của họ'), t('his cousin', 'em họ của anh'), t('In the hotel, or not at all', 'Về khách sạn hãy nói, hoặc thôi')],
    [t('Other customers, also without a name', 'Khách khác, kể cả khi không nêu tên'), t('somebody who worked there last year', 'người năm ngoái còn làm ở đó'), t('"A similar company" is a name in a small town', '"Một công ty tương tự" ở thành phố nhỏ thì cũng là nêu tên')],
    [t('Prices, contracts, who may lose the job', 'Giá, hợp đồng, ai có thể mất việc'), t('the person it is about', 'chính người đó'), t('Only in a closed room, with the one who asked', 'Chỉ trong phòng kín, với đúng người hỏi')],
    [t('Your own company’s problems', 'Chuyện không hay của công ty bạn'), t('Dung', 'anh Dũng'), t('Call your own manager in the evening', 'Tối gọi cho sếp của mình')],
  ])}
<p>${t('And your screen: on the plane the person next to you has eyes as well. Turn off the preview of messages before you connect to their projector.', 'Còn màn hình của bạn: người ngồi cạnh trên máy bay cũng có mắt. Tắt phần xem trước tin nhắn, rồi mới nối vào máy chiếu của họ.')}</p>

<h3>${t('Each evening, fifteen minutes', 'Mỗi tối, mười lăm phút')}</h3>
${chu(t(`Day 1, 21:00                                   to my own team, not to the customer

Seen      The depot has two doors. Parcels through the small one are never scanned.
Surprise  Ngan has worked here for nine years and nobody has asked her anything.
Open      2 of my 5 questions
Tomorrow  Sit next to Ngan until 11. Small door with Phong at 14:00.
Promise   I said I would send Hanh the drawing. -> sent 20:40`, `Ngày 1, 21:00                                  gửi nhóm của mình, không gửi khách

Đã thấy    Kho có hai cửa. Hàng đi cửa nhỏ thì không bao giờ được quét.
Bất ngờ    Chị Ngân làm ở đây chín năm mà chưa ai hỏi chị điều gì.
Còn mở     2 trong 5 câu hỏi
Ngày mai   Ngồi cạnh chị Ngân tới 11 giờ. 14:00 xem cửa nhỏ cùng anh Phong.
Đã hứa     Em nói sẽ gửi chị Hạnh bản vẽ. -> đã gửi 20:40`))}
<p>${t('The line "Promise" is the one that decides whether you are invited again. You promise ten small things in three days without noticing it. Whoever keeps all ten seems like a magician.', 'Dòng "Đã hứa" quyết định bạn có được mời lại hay không. Trong ba ngày, bạn hứa mười việc nhỏ mà không để ý. Ai giữ đủ cả mười thì trông như có phép.')}</p>

<h3>${t('Before you leave', 'Trước khi về')}</h3>
<ul>
<li>${t('Thirty minutes with the person who invited you: the five questions, answered or not. The sentence from before the journey: was it worth it?', 'Ba mươi phút với người đã mời: năm câu hỏi, câu nào trả lời được, câu nào chưa. Và câu trước chuyến đi: có đáng công không?')}</li>
<li>${t('Badge, key, guest network: give back, sign out. One line in the book of access.', 'Thẻ, chìa khoá, mạng cho khách: trả lại, đăng xuất. Một dòng trong sổ ghi quyền.')}</li>
<li>${t('Look at the whiteboard. Your drawing contains the names of their systems. Ask whether you may photograph it, then wipe it.', 'Nhìn lại cái bảng trắng. Hình bạn vẽ có tên các hệ thống của họ. Xin phép chụp lại, rồi lau đi.')}</li>
<li>${t('Say thank you to the guard.', 'Cảm ơn bác bảo vệ.')}</li>
</ul>
${bay(t('Trap — three days full of meetings.', 'Bẫy — ba ngày kín lịch họp.'), t(
    'The host means well and fills your calendar: seven departments, forty minutes each. You will hear seven times how it should be. Ask for half of the time without appointments: "I would like to sit in the depot until lunch." You travelled 1,700 kilometres to <em>see</em> something.',
    'Chủ nhà có lòng, xếp kín lịch cho bạn: bảy phòng ban, mỗi phòng bốn mươi phút. Bạn sẽ nghe bảy lần mọi thứ đáng lẽ phải ra sao. Hãy xin một nửa thời gian không có hẹn: "Em muốn ngồi ở kho tới trưa." Bạn đi 1.700 cây số là để <em>nhìn thấy</em> một thứ gì đó.'))}
${cauAnh([
    ['What must be true on Wednesday evening for you to say it was worth it?', 'Tối thứ Tư, điều gì phải thành sự thật thì anh chị thấy đáng công?', 'Five days before the visit', 'Năm ngày trước chuyến đi'],
    ['Where may I sit, and what should I not touch?', 'Em ngồi đâu ạ, và có gì em không nên đụng vào?', 'The first ten minutes', 'Mười phút đầu tiên'],
    ['I would like to spend the morning in the depot, without appointments.', 'Em muốn ở kho cả buổi sáng, không hẹn gặp ai.', 'Your calendar is full before you have arrived', 'Khi lịch đã kín trước lúc bạn tới'],
  ], en)}
${tap(en, t('one hour as a guest', 'một giờ làm khách'), 60, `<p>${t('Visit a place where you know nobody: a friend’s workplace, a workshop, a school office. Ask for one hour. Before: five questions that you can only answer there. During: no notebook at the table. Afterwards, within the hour: the five lines of the evening note.', 'Tới một nơi mà bạn không quen ai: chỗ làm của một người bạn, một xưởng sửa xe, văn phòng một trường học. Xin một giờ. Trước đó: năm câu chỉ tới nơi mới trả lời được. Trong lúc đó: không để sổ trên bàn. Sau đó, trong vòng một giờ: năm dòng của bản ghi buổi tối.')}</p>`,
    t('the line "Surprise" is not empty, and you have kept every promise by the next evening.', 'dòng "Bất ngờ" không bỏ trống, và tới tối hôm sau bạn đã giữ mọi lời hứa.'),
    `<p>${t('Typical surprises: the most important list hangs on the wall and not in the computer. The person at the door knows more than the manager. And typical forgotten promises: "I will send you the link." Send it from the bus.', 'Bất ngờ hay gặp: danh sách quan trọng nhất treo trên tường chứ không nằm trong máy. Người ngồi ở cửa biết nhiều hơn quản lý. Còn lời hứa hay quên: "để mình gửi link cho". Hãy gửi ngay trên xe buýt.')}</p>`)}
${thuatNgu([
    [t('On-site', 'On-site (tại chỗ)'), t('At the customer’s place, not by video', 'Ở chỗ khách, không phải qua video')],
    [t('Guest network', 'Mạng cho khách'), t('A network for visitors, separated from the company’s own', 'Mạng dành cho khách, tách khỏi mạng nội bộ')],
    [t('Exit meeting', 'Buổi chào về'), t('Half an hour before leaving: what is done, what is open', 'Nửa giờ trước khi về: xong gì, còn mở gì')],
  ], en)}
${tomTat([
    t('Travel for the questions that need your eyes.', 'Đi vì những câu hỏi cần tới đôi mắt của bạn.'),
    t('Tell everybody in the first hour what you will never ask for.', 'Ngay giờ đầu, nói với mọi người bạn sẽ không bao giờ xin gì.'),
    t('Keep the ten small promises.', 'Giữ đủ mười lời hứa nhỏ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-6-nguoi-khong-muon-doi', t('9.6 people who do not want it', '9.6 người không muốn thay đổi'))}.</p>`,
});
