/** 11.4 — Ba cách tính tiền, bốn kết cục, ai chịu rủi ro nào; chạy thử có trả tiền; bị chê đắt thì bớt việc, không bớt giá. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-11-4-bao-gia-chay-thu', chuong: 11, so: '11.4',
  en: 'Prices and the paid trial', vi: 'Báo giá và chạy thử có trả tiền',
  moTa: 'Per day, per step or per result: three ways to share out bad luck. A trial that ends with a decision, and what to say when the price is too high.|||Theo ngày, theo chặng hay theo kết quả: ba cách chia nhau chuyện xui. Bản chạy thử kết thúc bằng một quyết định, và nói gì khi bị chê đắt.',
  L: (t, en) => `
<p class="lead">${t(
    'The bookshops from lesson 10.4 write: "Could you do two weeks for free, so that we can see whether it works? And what does the whole thing cost?" Your heart says yes to both, at any price. Before you answer, calculate who pays when things go wrong.',
    'Chuỗi nhà sách ở bài 10.4 nhắn: "Bên em làm miễn phí hai tuần cho bọn anh xem có chạy không nhé? Mà trọn gói thì bao nhiêu?" Lòng bạn muốn gật cả hai, giá nào cũng được. Trước khi trả lời, hãy tính xem lúc trục trặc thì ai trả.')}</p>
${cl('info', `<p>${t(`Fixed price, time and material, dedicated team in outsourcing firms: ${cs('agile-teamwork', 'agl-9-1-mo-hinh-hop-dong', 'contract models')}. How to estimate days: ${cs('agile-teamwork', 'agl-9-6-uoc-luong-man-day', 'lesson 9.6')}. Where the 36 million of Co Trang came from: ${fd('fde-2-5-ban-pham-vi', 'lesson 2.5')}.`, `Trọn gói, theo thời gian, đội riêng ở công ty gia công: ${cs('agile-teamwork', 'agl-9-1-mo-hinh-hop-dong', 'các kiểu hợp đồng')}. Ước lượng số ngày: ${cs('agile-teamwork', 'agl-9-6-uoc-luong-man-day', 'bài 9.6')}. 36 triệu của Cò Trắng ở đâu ra: ${fd('fde-2-5-ban-pham-vi', 'bài 2.5')}.`)}</p>`)}

<h3>${t('Three taxis', 'Ba chiếc taxi')}</h3>
<p>${t('To the airport. The first driver switches the meter on: if there is a traffic jam, you pay. The second says "300 thousand, whatever happens": if there is a jam, he pays, and so he asks for a little more. The third says "you only pay if you catch the flight": he drives like mad, he only takes passengers who leave early, and if you forget your passport, you will have an argument.', 'Ra sân bay. Tài xế thứ nhất bật đồng hồ: kẹt xe thì bạn trả. Người thứ hai nói "300 nghìn, có gì cũng vậy": kẹt xe thì anh chịu, nên anh lấy cao hơn một chút. Người thứ ba nói "kịp chuyến bay thì mới lấy tiền": anh phóng như điên, chỉ nhận khách đi sớm, và lỡ bạn quên hộ chiếu thì hai bên cãi nhau.')}</p>

<h3>${t('Four endings', 'Bốn kết cục')}</h3>
<p>${t('Do not compare the prices, compare the endings. The program takes the assumed prices of lesson 2.5: 25 days of 1.2 million, or three steps of 12 million. For "by result" we assume 6 million at the start and 44 more if the 15 minutes are reached. Save as <code>bao_gia.py</code>:', 'Đừng so giá, hãy so kết cục. Chương trình dùng các đơn giá giả định ở bài 2.5: 25 ngày, mỗi ngày 1,2 triệu, hoặc ba chặng, mỗi chặng 12 triệu. Với cách "theo kết quả", bọn mình giả định trả trước 6 triệu, đạt 15 phút thì thêm 44. Lưu thành <code>bao_gia.py</code>:')}</p>
${da('<code>bao_gia.py</code>', py(CODE['bao_gia.py']))}
${bash('python3 bao_gia.py')}
${ra(OUT['11_bao_gia'])}
${en ? '<p class="ghi-chu">Columns: by day · by step · by result. In each: what the customer pays, and what you get per day of work, in million VND. Rows: as planned · harder than expected, 40 days · the customer stops after step one · finished, but the customer gave up the duty plan. A day of work is worth 1.2.</p>' : ''}
${bang(['', t('Who carries the bad luck?', 'Ai chịu phần xui?'), t('Good for', 'Hợp khi')], [
    [t('By day', 'Theo ngày'), t('the customer. 40 days cost him 48 instead of 30, you always get 1.2', 'khách. 40 ngày thì họ trả 48 thay vì 30, còn bạn lúc nào cũng được 1,2'), t('nobody can say yet what the work is: week 1', 'chưa ai nói được việc gồm những gì: tuần 1')],
    [t('By step', 'Theo chặng'), t('you, within a step. With 40 days you fall to 0.9. He can leave after each one', 'bạn, trong phạm vi một chặng. 40 ngày thì bạn tụt còn 0,9. Hết mỗi chặng họ được quyền dừng'), t('the steps are clear and each one is worth something alone', 'các chặng đã rõ, và chặng nào đứng riêng cũng có ích')],
    [t('By result', 'Theo kết quả'), t('you, for everything, also for what is not in your hands. In the last row you did all the work and get 0.2 a day', 'bạn, chịu tất cả, kể cả thứ không nằm trong tay bạn. Ở dòng cuối, bạn làm đủ việc mà được 0,2 một ngày'), t('the number depends on you alone. That is rare', 'con số chỉ phụ thuộc vào bạn. Hiếm lắm')],
  ])}
<p>${t('The last row is not invented out of thin air. In lesson 10.2 the 15 minutes were lost at noon, because nobody wrote a new duty plan. The software was the same. With "by result" you would have paid for that piece of paper.', 'Dòng cuối không phải tự nhiên mà có. Ở bài 10.2, mốc 15 phút bị hụt vào buổi trưa, vì không ai viết lịch trực mới. Phần mềm thì vẫn vậy. Tính "theo kết quả" thì bạn là người trả tiền cho tờ giấy đó.')}</p>
<p>${t('For most first projects, by step is the honest middle: he knows the price, he can stop, and neither of you can be ruined.', 'Với phần lớn dự án đầu tiên, theo chặng là mức giữa sòng phẳng: họ biết giá, họ dừng được, và không bên nào chết vì bên kia.')}</p>

<h3>${t('The trial that costs something', 'Bản chạy thử có trả tiền')}</h3>
<p>${t('"Two weeks for free" sounds like no risk. Look at what happens on the other side: nobody finds time to sit down with you, the account comes in week two, and at the end somebody says "interesting" and nobody has decided anything. What costs nothing is on nobody’s list. The trial must cost something, and end with a yes or a no:', '"Miễn phí hai tuần" nghe như không có rủi ro. Hãy nhìn phía bên kia: không ai có giờ ngồi với bạn, tài khoản tới tuần thứ hai mới có, và cuối cùng có người nói "hay đó", mà không ai quyết gì cả. Thứ không tốn tiền thì không nằm trong danh sách của ai. Bản chạy thử phải tốn chút gì đó, và kết thúc bằng một câu có hoặc không:')}</p>
${chu(t(`Trial for the bookshops                                  two weeks, 12 million VND (assumed)

Question      Does a third of your messages ask for something that lies in your system?
We do         sit with the team for two days · count 200 messages · look at the data ·
              show one screen with real facts, not yet a draft
You do        name one person who has two hours a week · read-only account by day 3 ·
              decide on day 14 at 10:00, all who decide are in the room
Afterwards    YES: step two, the 12 million were step one.
              NO:  you keep the count, the map of your data and the reasons.
Not included  a finished tool, answers written by a machine, all six shops
If the account has not come by day 5, we stop, and you pay for the days worked.`, `Bản chạy thử cho nhà sách                                hai tuần, 12 triệu đồng (giả định)

Câu hỏi       Có đúng một phần ba tin nhắn hỏi thứ đã nằm sẵn trong hệ thống không?
Bọn em làm    ngồi cùng nhóm hai ngày · đếm 200 tin nhắn · xem dữ liệu ·
              cho xem một màn hình có thông tin thật, chưa có câu nháp
Anh chị làm   cử một người, mỗi tuần hai giờ · tài khoản chỉ đọc trước ngày thứ 3 ·
              quyết lúc 10:00 ngày thứ 14, ai có quyền quyết đều có mặt
Sau đó        CÓ:    sang chặng hai, 12 triệu này chính là chặng một.
              KHÔNG: anh chị giữ bảng đếm, bản đồ dữ liệu, và các lý do.
Không gồm     công cụ hoàn chỉnh, câu trả lời do máy viết, cả sáu cửa hàng
Tới ngày thứ 5 mà chưa có tài khoản thì bọn em dừng, và anh chị trả cho số ngày đã làm.`))}
<p>${t('The best line is the one that begins with NO. It says that the money is not lost if the answer is no. Then a no is allowed, and only then is the yes worth something.', 'Dòng hay nhất là dòng bắt đầu bằng KHÔNG. Nó nói là câu trả lời có là không thì tiền cũng không mất trắng. Nhờ vậy người ta được phép nói không, và chỉ khi đó tiếng có mới đáng giá.')}</p>

<h3>${t('"That is too expensive"', '"Đắt quá em ơi"')}</h3>
${chu(t(`Owner:  36 million? My nephew does websites for five.
You:    That is a big difference. What does he do for the five?
Owner:  ... I don't know. A website.
You:    May I ask: too expensive compared with what it brings, or more than you
        have this quarter?
Owner:  I have 20 at the most.
You:    Then let us see what fits into 20. We leave out the drafts. You get the screen
        with the facts and the sound. That part is useful alone, and needs no AI.
        24 is step one and two. Could you find four more, or shall we begin with one shop?`, `Chủ:   36 triệu á? Thằng cháu anh làm website có năm triệu.
Bạn:   Chênh nhiều thật. Năm triệu thì bạn ấy làm những gì ạ?
Chủ:   ... Anh không biết nữa. Thì website.
Bạn:   Cho em hỏi: đắt so với cái nó mang lại, hay là nhiều hơn khoản anh có trong quý này?
Chủ:   Anh có nhiều nhất 20.
Bạn:   Vậy mình xem 20 thì vừa được gì. Bỏ phần câu nháp ra. Anh có màn hình thông tin và
       tiếng chuông. Riêng phần đó đã đỡ công tra đơn, và chưa cần AI. Chặng một và hai là 24.
       Anh xoay thêm được bốn không, hay mình bắt đầu với một cửa hàng thôi?`))}
<p>${t('"Too expensive" has two meanings, and you must ask which. If it brings too little, he is right: calculate again (lesson 2.3), and perhaps advise against it. If the money is not there, take something <em>out</em>. If you give the same for less, he learns one thing: the first price was a lie.', '"Đắt quá" có hai nghĩa, và phải hỏi xem là nghĩa nào. Nếu là mang lại ít quá thì họ đúng: tính lại (bài 2.3), và có khi khuyên đừng làm. Nếu là chưa có đủ tiền thì <em>bớt việc ra</em>. Còn vẫn chừng đó việc mà bạn hạ giá thì họ học được đúng một điều: giá đầu tiên là nói dối.')}</p>
${bay(t('Trap — the friendly price.', 'Bẫy — giá quen biết.'), t(
    'You ask for half, "because it is my first one". In week five it is hard, you have another job, and at that price every hour hurts you. The customer notices it before you do. If you want to give a discount, write the full price, write the reason, and write that it ends: "36, minus 12 for being allowed to tell the story publicly."',
    'Bạn lấy một nửa, "vì đây là dự án đầu tay". Tới tuần thứ năm thì khó, bạn còn việc khác, và với giá đó giờ nào làm cũng thấy xót. Khách nhận ra trước cả bạn. Muốn giảm thì cứ ghi giá đầy đủ, ghi lý do, và ghi là chỉ lần này: "36, bớt 12 vì được phép kể lại công khai."'))}
${cl('info', `<p>${t('<strong>Practise:</strong> ask CuongMini to play the owner of the bookshops. "You like the young person, but you bargain with everybody. You mention your nephew. You agree if something is left out for less money. You become suspicious if the price falls and the work stays the same."', '<strong>Tập nói:</strong> nhờ CuongMini đóng vai chủ chuỗi nhà sách. "Bạn quý người trẻ này, nhưng ai bạn cũng trả giá. Bạn nhắc tới thằng cháu. Bạn đồng ý nếu bớt việc để bớt tiền. Bạn nghi ngờ nếu giá giảm mà việc vẫn y nguyên."')}</p>`)}
${cauAnh([
    ['Too expensive compared with what it brings, or more than you have right now?', 'Đắt so với cái nó mang lại, hay nhiều hơn khoản anh đang có?', 'The first question after "too expensive"', 'Câu hỏi đầu tiên sau chữ "đắt quá"'],
    ['For 24 million I can do this part, and it is useful by itself.', 'Với 24 triệu em làm được phần này, và riêng phần này cũng đã có ích.', 'Taking work out instead of lowering the price', 'Bớt việc thay vì hạ giá'],
    ['The trial ends with a decision. A no is fine.', 'Bản chạy thử kết thúc bằng một quyết định. Trả lời không cũng được.', 'Agreeing on a trial', 'Khi thoả thuận về bản chạy thử'],
  ], en)}
${tap(en, t('an offer for the clinic', 'báo giá cho phòng khám'), 30, `<p>${t('The clinic wants the reminders. You estimate 10 days. Choose your price per day. Write: three steps with prices, what each one is worth alone, and a trial with a question that can be answered with yes or no. Put your numbers into <code>bao_gia.py</code>. In which ending do you earn less than half of your day’s price?', 'Phòng khám muốn làm phần nhắc lịch. Bạn ước lượng 10 ngày. Tự chọn giá một ngày công. Viết: ba chặng có giá, mỗi chặng đứng riêng thì ích gì, và một bản chạy thử có câu hỏi trả lời được bằng có hoặc không. Đưa số của bạn vào <code>bao_gia.py</code>. Kết cục nào làm bạn được chưa tới nửa giá một ngày công?')}</p>`,
    t('you know the ending that would hurt you, and one sentence in the offer prevents it.', 'bạn biết kết cục nào làm mình đau, và trong báo giá có một câu ngăn nó.'),
    `<p>${t('Usual result: the harder one, 20 days instead of 10, with a fixed price. The sentence: "Included are reminders by one channel. Every further channel is a step of its own." Trial question: "Do at least 60 of 100 patients answer the message?"', 'Thường là: khó hơn dự tính, 20 ngày thay vì 10, mà giá cố định. Câu ngăn: "Đã gồm nhắc lịch qua một kênh. Thêm kênh nào là thêm một chặng." Câu hỏi của bản chạy thử: "Có ít nhất 60 trên 100 bệnh nhân trả lời tin nhắn không?"')}</p>`)}
${thuatNgu([
    [t('Time and material', 'Theo thời gian (T&amp;M)'), t('You are paid for the days you work', 'Trả theo số ngày làm')],
    [t('Milestone', 'Milestone (chặng)'), t('A finished part with its own price', 'Một phần làm xong, có giá riêng')],
    [t('Paid pilot', 'Paid pilot (chạy thử có trả tiền)'), t('Small, short, and it ends with a decision', 'Nhỏ, ngắn, và kết thúc bằng một quyết định')],
  ], en)}
${tomTat([
    t('Compare the endings, not the prices.', 'So các kết cục, đừng so giá.'),
    t('Less money, less work. Never the same work.', 'Bớt tiền thì bớt việc. Đừng bao giờ vẫn chừng đó việc.'),
    t('A trial needs a price, a question and a day for the decision.', 'Chạy thử phải có giá, có câu hỏi, và có ngày quyết.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-11-5-hop-dong', t('11.5 reading a contract', '11.5 đọc hợp đồng'))}.</p>`,
});
