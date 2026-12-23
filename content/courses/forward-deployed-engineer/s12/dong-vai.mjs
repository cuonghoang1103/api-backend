/** 12.4 — Người phỏng vấn đóng vai khách: anh Dũng giận, anh Khoa im lặng, đổi yêu cầu khi đang viết mã, không biết câu trả lời. Đoạn thoại là đặt ra; phi_1.py, phi_2.py chạy thật. */
import { bai, bang, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-12-4-dong-vai-khach', chuong: 12, so: '12.4',
  en: 'The interviewer plays the customer', vi: 'Người phỏng vấn đóng vai khách',
  moTa: 'An angry Dung, a silent Khoa, a changed requirement in the middle of your code, and the moment in which you do not know.|||Một anh Dũng đang giận, một anh Khoa im lặng, yêu cầu đổi khi bạn đang viết mã, và lúc bạn không biết trả lời sao.',
  L: (t, en) => `
<p class="lead">${t(
    'The interviewer closes the laptop. "From now on I am your customer. Your assistant sent something wrong to my biggest shop. In three weeks our contract ends. Well?" Two seconds ago he was friendly. Your heart beats faster. That is intended.',
    'Người phỏng vấn gập máy lại. "Từ giờ anh là khách của em. Trợ lý của em vừa gửi một câu sai cho shop lớn nhất của anh. Ba tuần nữa hết hợp đồng. Em nói sao?" Hai giây trước anh ấy còn vui vẻ. Tim bạn đập nhanh. Họ cố ý làm vậy.')}</p>
${cl('info', `<p>${t(`Thinking aloud while coding, taking hints: ${cs('interview-prep', 'pv-7-2-live-coding', 'live coding')}. Not understanding an English question: ${cs('interview-prep', 'pv-8-4-khi-khong-hieu', 'lesson 8.4')}. The honest incident message you know from ${fd('fde-8-8-su-co', 'lesson 8.8')}. Here you practise the person opposite.`, `Nghĩ thành tiếng khi viết mã, nhận gợi ý: ${cs('interview-prep', 'pv-7-2-live-coding', 'code trực tiếp')}. Không hiểu câu hỏi tiếng Anh: ${cs('interview-prep', 'pv-8-4-khi-khong-hieu', 'bài 8.4')}. Tin báo sự cố nói thật thì bạn đã học ở ${fd('fde-8-8-su-co', 'bài 8.8')}. Ở đây ta tập với con người ngồi đối diện.`)}</p>`)}

<h3>${t('The waiter with the wrong soup', 'Anh phục vụ bưng nhầm tô')}</h3>
<p>${t('The guest has had fish soup, and he is allergic to fish. One waiter explains how orders are entered into the till. Another one says: "Stop eating, please. Are you all right? I am taking it away and I am bringing the kitchen. In two minutes I am back." Same mistake. The guest forgives only one of them.', 'Khách bị dị ứng cá, mà tô vừa bưng ra là canh cá. Một anh phục vụ giải thích máy tính tiền nhận món thế nào. Anh kia nói: "Anh dừng ăn giúp em. Anh có sao không? Em bưng tô này đi và gọi bếp ra. Hai phút nữa em quay lại." Cùng một lỗi. Khách chỉ tha cho một người.')}</p>

<h3>${t('Scene 1: Dung is angry', 'Cảnh 1: anh Dũng đang giận')}</h3>
<p>${t('Four sentences, in this order: <strong>safe now</strong> · <strong>what I know</strong> · <strong>what I do not know</strong> · <strong>when you hear from me again</strong>. And before that, one breath.', 'Bốn câu, đúng thứ tự: <strong>giờ đã an toàn chưa</strong> · <strong>em biết gì</strong> · <strong>em chưa biết gì</strong> · <strong>bao giờ em báo lại</strong>. Và trước đó, một hơi thở.')}</p>
${chu(t(`Dung:  Your machine sent nonsense to my biggest customer!
You:   That is bad, and I understand that you are angry. (breath)
       The drafts are switched off since ten minutes ago, your people write by hand.
       I know of one message, ticket 6069. It said "delivered", it was not.
       I do not know yet whether there are others. I am reading all of today's now.
       At eleven I call you, also if I am not finished.
Dung:  Why did nobody notice?
You:   Linh pressed send without reading. That is not her fault. She has read two
       hundred good ones. I should have made the page stop her.
Dung:  And the contract?
You:   That is your decision, and today is the wrong day for it. First the shop. Shall I
       write the message to them, and you correct it?`, `Dũng:  Cái máy của em vừa viết bậy cho khách lớn nhất của anh!
Bạn:   Dạ, chuyện này tệ, và anh giận là đúng. (một hơi thở)
       Câu nháp em đã tắt mười phút trước, các bạn đang tự viết tay.
       Em biết một tin sai, phiếu 6069. Nó ghi "đã giao" mà chưa giao.
       Em chưa biết còn tin nào khác không. Em đang đọc lại hết các tin hôm nay.
       Mười một giờ em gọi anh, kể cả khi em chưa xong.
Dũng:  Sao không ai phát hiện?
Bạn:   Linh bấm gửi mà không đọc. Không phải lỗi của bạn ấy. Bạn ấy đã đọc hai trăm câu
       đúng rồi. Đáng ra em phải làm cho trang chặn lại.
Dũng:  Thế còn hợp đồng?
Bạn:   Cái đó anh quyết, và hôm nay không phải ngày để quyết. Lo cho shop trước đã anh.
       Em soạn tin gửi họ, anh sửa giúp em nhé?`))}
<p>${t('What people do under pressure instead: explain the technology ("the model hallucinated"), promise ("it will never happen again"), or make themselves small ("I am so terribly sorry", five times). None of the three helps the shop.', 'Còn khi bị ép, người ta hay làm gì? Giải thích công nghệ ("mô hình bị ảo giác ạ"), hứa ("sẽ không bao giờ có lần sau"), hoặc co rúm lại ("em xin lỗi, em xin lỗi", năm lần). Cả ba đều không giúp gì cho shop.')}</p>

<h3>${t('Scene 2: Khoa says nothing', 'Cảnh 2: anh Khoa im lặng')}</h3>
<p>${t('Some interviewers play the opposite. Arms crossed, answers of one word. The mistake here is to fill the silence with talking. Three things that open a door:', 'Có người phỏng vấn đóng vai ngược lại. Khoanh tay, trả lời một chữ. Lỗi ở đây là nói cho đầy khoảng im lặng. Ba điều mở được cửa:')}</p>
${bang([t('You notice', 'Bạn thấy'), t('You say', 'Bạn nói'), t('Why it works', 'Vì sao có tác dụng')], [
    [t('"Hm." "We will see."', '"Ừ." "Để xem."'), t('"What went wrong the last time somebody installed something here?"', '"Lần trước có người cài thứ gì đó ở đây, trục trặc chỗ nào hả anh?"'), t('He has a story. Everybody in IT has one', 'Anh ấy có một câu chuyện. Dân IT ai cũng có')],
    [t('He looks at the screen, not at you', 'Anh nhìn màn hình, không nhìn bạn'), t('"What do you need to be able to turn off?"', '"Anh cần tự tắt được những gì ạ?"'), t('Gives control back to him', 'Trả quyền kiểm soát lại cho anh')],
    [t('Silence', 'Im lặng'), t('Wait. Count to five in your head', 'Đợi. Đếm thầm tới năm'), t('He was perhaps thinking', 'Có khi anh đang nghĩ')],
  ])}

<h3>${t('Scene 3: coding while somebody talks', 'Cảnh 3: vừa viết mã vừa bị hỏi')}</h3>
<p>${t('"Write a function for the delivery fee. In town 20,000, outside 30,000, two kilos included, then 5,000 per kilo." After eight minutes:', '"Em viết hàm tính phí giao. Nội thành 20.000, ngoại thành 30.000, hai ký đầu đã gồm, sau đó mỗi ký 5.000." Tám phút sau:')}</p>
${py(CODE['phi_1.py'])}
${ra(OUT['12_phi_1'])}
<p>${t('Good: names, a comment where the rule is not obvious, two tests. Then: "Oh, and big shops get ten percent off. By the way, yesterday there was a parcel with a negative fee, how is that possible?" Two things at once, and the second one is the important one.', 'Ổn: có tên rõ, có chú thích ở chỗ quy định không hiển nhiên, có hai phép thử. Rồi: "À, shop lớn được giảm mười phần trăm. Mà hôm qua có đơn phí bị âm, sao lại vậy em?" Hai chuyện một lúc, và chuyện thứ hai mới là chuyện quan trọng.')}</p>
${chu(t(`You:   Two things. The negative fee first, it is costing you money. In my function a fee
       can only be negative if ... let me see. The base is positive, the extra is at
       least 0. So not in here. Unless a discount above 100 percent comes in later,
       and I will stop that. A wrong weight would give a wrong fee here, but not a
       negative one. Can I see the parcel?
You:   Two questions about the rule. Two and a half kilos: half a kilo more, or a full one?
Dung:  Half a kilo. We are fair.
You:   And the discount: does it belong to the parcel or to the shop?
Dung:  To the shop.
You:   Then it comes from outside, and the function gets a percentage. My two old tests
       must still pass, I run them first.`, `Bạn:   Có hai chuyện ạ. Em xem phí âm trước, vì nó đang làm anh mất tiền. Trong hàm của em
       phí chỉ âm được khi ... để em xem. Giá gốc là số dương, phần thêm nhỏ nhất là 0.
       Vậy không phải ở đây. Trừ khi sau này có mức giảm hơn 100 phần trăm, em sẽ chặn
       luôn. Cân nặng sai thì hàm này ra phí sai, nhưng không âm. Em xem đơn đó được
       không ạ?
Bạn:   Còn quy định thì em hỏi hai câu. Hai ký rưỡi thì tính nửa ký hay tròn một ký ạ?
Dũng:  Nửa ký thôi. Bên anh tính đúng.
Bạn:   Còn giảm giá: giảm theo đơn hay theo shop ạ?
Dũng:  Theo shop.
Bạn:   Vậy nó đến từ bên ngoài, hàm chỉ nhận một tỷ lệ. Hai phép thử cũ vẫn phải đạt,
       em chạy chúng trước.`))}
${da(t('The function after the change', 'Hàm sau khi đổi'), `${py(CODE['phi_2.py'])}
${ra(OUT['12_phi_2'])}
${en ? '<p class="ghi-chu">"Not calculated: weight -1 kg, check the parcel" · "Not calculated: no price for this region yet" · "Not calculated: discount of 150 percent, check the customer table".</p>' : ''}
<p>${t('A weight of -1 no longer quietly costs 20,000, it asks for the parcel to be checked. A region without a price does not crash with a riddle. And a discount of 150 percent, the only way to a negative fee in here, is stopped. Nobody has asked for these three. Say it: "I have added three checks, because you spoke of a strange parcel."', 'Cân nặng -1 giờ không lặng lẽ ra 20.000 nữa, mà báo xem lại đơn. Vùng chưa có giá thì không sập với một câu khó hiểu. Còn mức giảm 150 phần trăm, con đường duy nhất dẫn tới phí âm trong hàm này, thì bị chặn. Cả ba đều không ai yêu cầu. Hãy nói ra: "Em thêm ba phép kiểm, vì anh vừa nhắc tới một đơn lạ."')}</p>`)}
<p>${t('Typing in silence for ten minutes is worse than a wrong line. If you need quiet, ask for it: "Give me two minutes to write this, then I explain."', 'Gõ im lặng mười phút thì tệ hơn viết sai một dòng. Cần yên tĩnh thì xin: "Cho em hai phút viết phần này, rồi em giải thích."')}</p>

<h3>${t('Scene 4: you do not know', 'Cảnh 4: bạn không biết')}</h3>
<p>${t('"How would you roll this out on Kubernetes across three regions?" You have never seen Kubernetes. Four parts, twenty seconds:', '"Em triển khai cái này trên Kubernetes ở ba vùng thế nào?" Bạn chưa thấy Kubernetes bao giờ. Bốn phần, hai mươi giây:')}</p>
${chu(t(`I have not done that.                                                 honest
I have installed one server without internet, with a way back.        what I have done
I would need to know why there are three regions: distance or law?    what I would ask
And I would ask your colleague who runs it today to sit next to me.   how I would learn`, `Em chưa làm việc đó.                                                  nói thật
Em đã cài một máy chủ không có internet, có đường lùi.                việc em đã làm
Em cần biết vì sao có ba vùng: vì khoảng cách hay vì luật ạ?          điều em sẽ hỏi
Và em sẽ xin ngồi cạnh bạn đang vận hành nó hôm nay.                  cách em sẽ học`))}
<p>${t('Never bluff. The interviewer asks three questions deep, and he does this for a living. "I do not know" costs you one point. A bluff costs you all the points before it.', 'Đừng bao giờ nói bừa. Người phỏng vấn hỏi sâu ba tầng, và đó là nghề của họ. "Em không biết" làm bạn mất một điểm. Nói bừa làm mất hết các điểm trước đó.')}</p>

<h3>${t('Six cards to practise', 'Sáu thẻ để tập')}</h3>
<p>${t('Five minutes each. A friend or CuongMini plays: "Stay in the role. Do not help. Become calmer when I say what is safe and when you hear from me again. Become harder if I explain technology or promise too much. Afterwards tell me which sentence was best and which was worst." Cards 4 to 6 in English: write three key words, no sentences.', 'Mỗi thẻ năm phút. Bạn bè hoặc CuongMini đóng: "Giữ đúng vai. Đừng gợi ý. Dịu lại khi tôi nói giờ đã an toàn chưa và bao giờ báo lại. Gắt hơn nếu tôi giải thích công nghệ hoặc hứa quá. Xong thì nói câu nào hay nhất, câu nào dở nhất." Thẻ 4 tới 6 làm bằng tiếng Anh: chỉ ghi ba từ khoá, không viết sẵn câu.')}</p>
${bang(['', t('You hear', 'Bạn nghe'), t('What is behind it. Read afterwards', 'Đằng sau là gì. Tập xong hãy đọc')], [
    ['1', t('Accountant: "I will not use this. My numbers were right for eleven years."', 'Chị kế toán: "Chị không dùng đâu. Mười một năm nay số của chị đúng."'), t('She is afraid of being replaced. Ask what costs her the evenings', 'Chị sợ bị thay thế. Hãy hỏi việc nào làm chị phải ở lại buổi tối')],
    ['2', t('Owner: "My friend’s firm does this in two days with ChatGPT."', 'Chủ xưởng: "Công ty bạn anh làm bằng ChatGPT, hai ngày là xong."'), t('Perhaps true for a demo. Offer to try it together on ten real cases', 'Có khi đúng, với bản demo. Hãy rủ thử chung trên mười ca thật')],
    ['3', t('HR head: "Please also show me who asks the most questions."', 'Trưởng phòng nhân sự: "Em cho chị xem luôn ai hỏi nhiều nhất nhé."'), t('That is watching people. Offer the kinds of question, not the names', 'Đó là theo dõi con người. Hãy đưa loại câu hỏi, không đưa tên')],
    ['4', '<em>"You promised this for Friday. It is Friday."</em>', t('Say what is done today, what is not, a new day, and what you leave out for it', 'Nói hôm nay xong gì, chưa xong gì, ngày mới, và bỏ bớt gì để kịp')],
    ['5', '<em>"Just give the AI admin rights, it is faster."</em>', t('Say no to the right, yes to the speed: which step is slow?', 'Nói không với quyền, nói có với tốc độ: bước nào đang chậm?')],
    ['6', '<em>"Can you guarantee 100 percent?"</em>', t('No. Say the number you have measured, and what catches the rest', 'Không. Nói con số đã đo, và cái gì đỡ phần còn lại')],
  ])}

<h3>${t('Scale (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Can be heard on the recording', 'Nghe được trong bản ghi âm'), t('Points', 'Điểm')], [
    [t('The first sentence was about the other person, not about you or the system', 'Câu đầu tiên nói về người kia, không nói về mình hay hệ thống'), '2'],
    [t('Said what is safe or stopped now', 'Nói được giờ cái gì đã dừng hoặc đã an toàn'), '1'],
    [t('Separated "I know" from "I do not know yet"', 'Tách rõ "em biết" và "em chưa biết"'), '2'],
    [t('A time for the next message', 'Có giờ báo lại'), '1'],
    [t('Promised nothing that you cannot keep, and blamed nobody', 'Không hứa điều không giữ được, không đổ lỗi cho ai'), '2'],
    [t('Asked at least one question', 'Có ít nhất một câu hỏi'), '1'],
    [t('Speaking speed at the end was not faster than at the beginning', 'Cuối buổi không nói nhanh hơn đầu buổi'), '1'],
  ])}
${bay(t('Trap — winning the argument.', 'Bẫy — cãi thắng.'), t(
    'Card 2: you prove that the friend’s firm is lying. You are right, and the customer is silent. In a role-play nobody gives points for being right. Ask: could this person ring me tomorrow without losing face?',
    'Thẻ 2: bạn chứng minh được là công ty kia nói dối. Bạn đúng, và khách im lặng. Trong vòng đóng vai không ai cho điểm vì bạn đúng. Hãy tự hỏi: mai người này gọi lại cho mình được không, mà không thấy mất mặt?'))}
${cauAnh([
    ['You are right to be angry. Here is what is safe now.', 'Anh giận là đúng. Đây là những gì giờ đã an toàn.', 'The first ten seconds of bad news', 'Mười giây đầu khi báo tin xấu'],
    ['I know this much. The rest I will know by eleven.', 'Em biết chừng này. Phần còn lại, mười một giờ em sẽ biết.', '"What happened?"', '"Chuyện gì xảy ra?"'],
    ['I have not done that yet. Here is the closest thing I have done.', 'Em chưa làm việc đó. Đây là việc gần nhất em từng làm.', 'You do not know the answer', 'Khi không biết câu trả lời'],
    ['Give me a moment to think.', 'Cho em nghĩ một chút.', 'Better than "uhm" three times', 'Hay hơn "ờm" ba lần'],
  ], en)}
${tap(en, t('card 4, three times', 'thẻ 4, ba lần'), 25, `<ol>
<li>${t('Once in your own language, recorded, two minutes.', 'Một lần bằng tiếng Việt, ghi âm, hai phút.')}</li>
<li>${t('Once in English, slowly, short sentences.', 'Một lần bằng tiếng Anh, nói chậm, câu ngắn.')}</li>
<li>${t('Listen. Cross out one sentence that helps nobody. Then once more in English.', 'Nghe lại. Gạch một câu không giúp được ai. Rồi nói lại lần nữa bằng tiếng Anh.')}</li>
</ol>`, t('the third recording is shorter than the second, and has a day and a time in it.', 'bản ghi thứ ba ngắn hơn bản thứ hai, và trong đó có một ngày, một giờ.'),
    `<p><em>"You are right, I said Friday. The list works today, you can use it this afternoon. The report does not work yet. It will be there on Tuesday at noon. If you need it on Monday, I leave out the chart. Which is better for you?"</em></p>
<p>${t('Five short sentences and a question. No "unfortunately", no reason nobody asked for.', '"Anh nói đúng, em hẹn thứ Sáu. Danh sách thì hôm nay chạy rồi, chiều nay anh dùng được. Báo cáo thì chưa. Trưa thứ Ba sẽ có. Nếu anh cần thứ Hai thì em bỏ phần biểu đồ. Anh thấy cách nào hơn?" Mấy câu ngắn và một câu hỏi. Không có "rất tiếc", không kể lý do khi chưa ai hỏi.')}</p>`)}
${thuatNgu([
    [t('Role-play', 'Role-play (đóng vai)'), t('One plays the customer, the other one works', 'Một người đóng khách, một người làm việc')],
    [t('De-escalate', 'De-escalate (hạ nhiệt)'), t('Make a hot talk calmer without giving in', 'Làm cuộc nói chuyện dịu lại mà không phải nhượng bừa')],
    [t('Save face', 'Save face (giữ thể diện)'), t('Give somebody a way back without shame', 'Cho người ta một lối lui mà không xấu hổ')],
  ], en)}
${tomTat([
    t('Safe now, what I know, what I do not know, when I call.', 'Giờ đã an toàn, em biết gì, chưa biết gì, bao giờ em gọi.'),
    t('One word answers: ask for the last time, then wait.', 'Khách trả lời một chữ: hỏi chuyện lần trước, rồi đợi.'),
    t('Not knowing costs one point, bluffing costs all.', 'Không biết thì mất một điểm, nói bừa thì mất hết.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-5-sau-cau-chuyen', t('12.5 six stories', '12.5 sáu câu chuyện'))}.</p>`,
});
