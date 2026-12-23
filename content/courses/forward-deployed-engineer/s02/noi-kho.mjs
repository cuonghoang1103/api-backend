/** 2.6 — Nói chuyện khó: phản biện giải pháp của người trả tiền, chuyện cắt người, khi nào từ chối. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, tomTat, phongVan } from '../_chung.mjs';

export default bai({
  slug: 'fde-2-6-noi-chuyen-kho', chuong: 2, so: '2.6',
  en: 'The difficult conversations', vi: 'Những cuộc nói chuyện khó',
  moTa: 'Tell the person who pays that the wish does not fit the facts, deal with job cuts honestly, and know when to say no.|||Nói với người trả tiền rằng mong muốn không khớp với sự thật, xử lý chuyện cắt người cho ngay thẳng, và biết khi nào nên từ chối.',
  L: (t, en) => `
<p class="lead">${t(
    'You now know three things Dung does not want to hear: there are {{phieu_ngay}} tickets and not 150, an AI tool will not shorten the wait, and saved hours do not pay for the project. This lesson is about saying them so that he is glad you did.',
    'Giờ bạn biết ba điều anh Dũng không muốn nghe: có {{phieu_ngay}} phiếu chứ không phải 150, công cụ AI không rút ngắn được thời gian chờ, và giờ công tiết kiệm không đủ trả cho dự án. Bài này nói về cách nói ra để anh thấy may là bạn đã nói.')}</p>

<h3>${t('A good doctor', 'Bác sĩ giỏi')}</h3>
<p>${t('A good doctor does not say "you were wrong to come". Nor does she hide the result. She says what she found, what it means for you, and what we do next. In that order, in one breath.', 'Bác sĩ giỏi không nói "chị lo hão". Cũng không giấu kết quả. Bác sĩ nói mình tìm thấy gì, điều đó có nghĩa gì với chị, và giờ mình làm gì. Đúng thứ tự đó, liền một hơi.')}</p>

<h3>${t('Finding, meaning, next step', 'Tìm thấy gì, nghĩa là gì, làm gì tiếp')}</h3>
${chu(t(`You:   Dung, thank you for the time with your team. I found something you may
       not expect. There are {{phieu_ngay}} tickets a day, not 150.
Dung:  Only {{phieu_ngay}}? Then why is everybody always on the phone?
You:   They are calling your customers for the drivers. That is also why people
       wait. A ticket needs {{phut_xu_ly}} minutes of work, but it lies there for about {{phut_cho_mo}}
       before anybody sees it. New tickets make no sound.
Dung:  So the chatbot...
You:   A chatbot would answer in a second, and for about half of these questions it
       would have to guess. Vy was told "this afternoon" last Tuesday. The parcel
       never reached her customer.
       What I suggest: next week a sound and one person on duty. That costs almost
       nothing and shortens the wait. At the same time a screen that shows the
       facts, so that the answer is correct. After two weeks we look at the
       numbers, and you decide whether we go on. A bot that answers alone can be
       decided in March.
Dung:  And that is ready before Tet?
You:   The first part in two weeks. I would like to show you the plan on two pages.`, `Bạn:   Anh Dũng, cảm ơn anh đã cho em ngồi cùng nhóm. Em tìm thấy một điều có thể
       anh không ngờ. Mỗi ngày có {{phieu_ngay}} phiếu, không phải 150.
Dũng:  Có {{phieu_ngay}} thôi à? Vậy sao lúc nào mấy bạn cũng cầm điện thoại?
Bạn:   Các bạn gọi khách giúp tài xế anh ạ. Cũng vì vậy mà khách phải chờ. Xử lý một
       phiếu mất {{phut_xu_ly}} phút, nhưng phiếu nằm đó chừng {{phut_cho_mo}} phút mới có người thấy.
       Phiếu mới tới không kêu.
Dũng:  Vậy chatbot...
Bạn:   Chatbot trả lời sau một giây, mà với khoảng một nửa câu hỏi loại này nó phải
       đoán. Thứ Ba rồi chị Vy được trả lời "chiều nay". Đơn đó không bao giờ tới
       được khách của chị.
       Em đề nghị: tuần tới có tiếng chuông và mỗi giờ một bạn trực. Gần như không
       tốn gì mà giảm được thời gian chờ. Cùng lúc, một màn hình bày sẵn thông tin
       đơn, để câu trả lời đúng. Sau hai tuần mình cùng xem số, rồi anh quyết có đi
       tiếp không. Còn bot tự trả lời thì để tháng Ba hãy bàn.
Dũng:  Vậy có kịp trước Tết không?
Bạn:   Phần đầu hai tuần. Em xin đưa anh xem kế hoạch trên hai trang.`))}
<p>${t('Four things happened there.', 'Trong đoạn đó có bốn điều.')}</p>
<ol>
<li>${t('<strong>Nobody was blamed.</strong> Not Khoa, not the drivers, and not Dung for his 150.', '<strong>Không ai bị trách.</strong> Không phải anh Khoa, không phải tài xế, cũng không phải anh Dũng vì con số 150.')}</li>
<li>${t('<strong>His feeling was explained.</strong> Somebody really is on the phone all the time: about {{goi_toi_ngay}} calls a day come in as tickets, and the team’s own calls for drivers come on top. Nobody has counted those yet; say so.', '<strong>Cảm giác của anh được giải thích.</strong> Đúng là lúc nào cũng có người cầm điện thoại: mỗi ngày chừng {{goi_toi_ngay}} cuộc gọi tới thành phiếu, cộng thêm các cuộc nhóm gọi đi giúp tài xế. Phần gọi đi chưa ai đếm; hãy nói rõ như vậy.')}</li>
<li>${t('<strong>His goal stayed.</strong> Better answers before Tet. Only the way changed.', '<strong>Mục tiêu của anh vẫn còn.</strong> Trả lời tốt hơn trước Tết. Chỉ có đường đi là khác.')}</li>
<li>${t('<strong>He still decides.</strong> The bot is not refused; it has a date.', '<strong>Anh vẫn là người quyết.</strong> Con bot không bị từ chối; nó có một cái hẹn.')}</li>
</ol>
<p>${t('Tell him alone first, never in front of his team. People can change their minds in private.', 'Hãy nói riêng với anh trước, đừng nói trước mặt cả nhóm. Khi chỉ có hai người, người ta mới đổi ý được.')}</p>

<h3>${t('Jobs', 'Chuyện việc làm của người khác')}</h3>
<p>${t('Dung is thinking about two dismissals and asked you not to tell Hanh. You will meet this in real life, probably in your first year. Some solid ground:', 'Anh Dũng đang nghĩ tới việc cho hai người nghỉ và dặn bạn đừng nói với chị Hạnh. Ngoài đời bạn sẽ gặp chuyện này, có khi ngay năm đầu. Có vài điểm tựa chắc chắn:')}</p>
<ul>
<li>${t('<strong>It is his decision, not yours.</strong> You are there for facts, not to choose who stays.', '<strong>Đó là quyết định của anh, không phải của bạn.</strong> Bạn ở đó vì sự thật, không phải để chọn ai ở lại.')}</li>
<li>${t('<strong>Give him the fact that matters:</strong> tickets fill about {{pct_ngay}}% of the team’s day. Cutting two of four people because of tickets would hit the other {{pct_ngay_con}}%, the second deliveries and the typed orders, which nobody has measured.', '<strong>Đưa cho anh sự thật đáng kể nhất:</strong> phiếu chỉ chiếm chừng {{pct_ngay}}% ngày làm việc của nhóm. Bớt hai trong bốn người vì chuyện phiếu là đụng vào {{pct_ngay_con}}% còn lại, tức việc hẹn giao lại và nhập đơn, thứ chưa ai đo.')}</li>
<li>${t('<strong>Name the risk to the project:</strong> "If your team thinks the tool will replace them, they will not correct its mistakes, and it will not get better."', '<strong>Nói rõ rủi ro cho dự án:</strong> "Nếu mọi người nghĩ công cụ này để thay mình, họ sẽ không sửa lỗi giúp nó, và nó sẽ không khá lên được."')}</li>
<li>${t('<strong>Do not lie.</strong> If Hanh asks whether jobs are at risk, do not say "no". Say: "That is a question for your director. I have asked him to talk to you about it." Then do ask him.', '<strong>Đừng nói dối.</strong> Nếu chị Hạnh hỏi có ai mất việc không, đừng đáp "không". Hãy nói: "Chuyện đó phải hỏi anh Dũng ạ. Em đã đề nghị anh nói chuyện với chị." Rồi bạn hãy đề nghị anh thật.')}</li>
</ul>

<h3>${t('When to say no', 'Khi nào nên từ chối')}</h3>
${bang([t('Situation', 'Tình huống'), t('Your answer', 'Bạn trả lời')], [
    [t('The numbers do not support the project, and the customer wants it anyway', 'Con số không ủng hộ dự án mà khách vẫn muốn làm'), t('Say it in writing once, offer the small version, then respect the decision', 'Nói một lần bằng văn bản, đề nghị bản nhỏ, rồi tôn trọng quyết định')],
    [t('You are asked to promise accuracy you cannot reach', 'Bị yêu cầu hứa độ chính xác không thể đạt'), t('No. Offer to measure together', 'Không. Đề nghị cùng đo')],
    [t('Customer data shall go to a private account or a free tool', 'Muốn đưa dữ liệu khách hàng vào tài khoản riêng hoặc công cụ miễn phí'), t('No, whoever is asking', 'Không, dù ai yêu cầu')],
    [t('The system is meant to deceive: a bot that claims to be a person, hidden fees, invented reviews', 'Hệ thống dùng để lừa: bot nhận mình là người thật, phí ẩn, đánh giá bịa'), t('No, and leave', 'Không, và rời đi')],
  ])}
<p>${t('Declining well is short: the reason, what you can do, and the door left open. "I cannot promise 99%. I can measure it with you for two weeks for a fixed price. After that you decide."', 'Từ chối khéo thì ngắn: lý do, điều mình làm được, và để ngỏ cửa. "Em không hứa được 99%. Em có thể cùng anh đo trong hai tuần với giá cố định. Sau đó anh quyết."')}</p>
${bay(t('Trap — bad news wrapped in cotton wool.', 'Bẫy — bọc tin xấu trong bông.'), t(
    '"Overall it looks very promising, there are just a few small data topics." Dung hears "promising" and tells his boss. Two months later the "small topics" are half of all answers. Say the number.',
    '"Nhìn chung rất khả quan, chỉ còn vài vấn đề nhỏ về dữ liệu." Anh Dũng nghe thấy chữ "khả quan" và báo lên sếp. Hai tháng sau, "vấn đề nhỏ" hoá ra là một nửa số câu trả lời. Hãy nói con số.'))}
${cauAnh([
    ['I found something you may not expect.', 'Em tìm thấy một điều có thể anh không ngờ.', 'Opening bad or surprising news', 'Mở đầu tin xấu hoặc tin bất ngờ'],
    ['The goal stays the same. I suggest a different way to reach it.', 'Mục tiêu vẫn vậy. Em đề nghị một đường đi khác.', 'Rejecting a solution without rejecting the person', 'Bác giải pháp mà không bác người'],
    ['I cannot promise that. What I can do is…', 'Điều đó em không hứa được. Điều em làm được là…', 'Saying no', 'Khi từ chối'],
    ['That is a question for your director. I will ask him to talk to you.', 'Chuyện đó phải hỏi giám đốc. Em sẽ nhờ anh ấy nói chuyện với chị.', 'You know something you may not pass on', 'Khi biết điều không được phép nói lại'],
  ], en)}
${phongVan([
    [t('Tell me about a time you disagreed with a customer.', 'Kể về một lần bạn không đồng ý với khách.'), t('Situation, what they wanted, the number that spoke against it, how you said it, what happened. End with what they gained.', 'Bối cảnh, họ muốn gì, con số nào nói ngược lại, bạn nói ra thế nào, kết quả ra sao. Kết bằng điều họ được lợi.')],
    [t('The customer insists on a bad idea. What do you do?', 'Khách khăng khăng làm một ý tồi. Bạn làm gì?'), t('Say it clearly once with evidence, offer the smallest version that tests the idea, agree on what would prove it wrong, then help them do it well.', 'Nói rõ một lần kèm bằng chứng, đề nghị bản nhỏ nhất để thử ý đó, thống nhất điều gì sẽ chứng minh nó sai, rồi giúp họ làm cho tốt.')],
  ], en)}
${tap(en, t('three minutes with Dung', 'ba phút với anh Dũng'), 25, `<p>${t('Give CuongMini this role, then speak or type your three minutes:', 'Giao vai này cho CuongMini, rồi nói hoặc gõ phần ba phút của bạn:')}</p>
${chu(t(`You are Dung, head of operations. You want an AI chatbot before Tet and you are
short of time. Interrupt me once. Say "my competitor already has one". If I blame
anybody or hide a number, get annoyed. If I explain clearly and give you a choice,
become calmer. At the end, leave the role and tell me: which number did you
remember, and what was unclear?`, `Bạn là anh Dũng, giám đốc vận hành. Anh muốn có chatbot AI trước Tết và rất ít
thời gian. Ngắt lời mình một lần. Nói câu "bên đối thủ người ta có rồi". Nếu mình
trách ai hoặc giấu con số thì tỏ ra bực. Nếu mình giải thích rõ và cho anh chọn thì
dịu lại. Cuối cùng thoát vai và cho mình biết: anh nhớ được con số nào, chỗ nào
chưa rõ?`))}`, t('"Dung" remembers one number and knows what he has to decide.', '"anh Dũng" nhớ được một con số và biết mình phải quyết điều gì.'), null)}
${tomTat([
    t('Finding, meaning, next step, in private and without blame.', 'Tìm thấy gì, nghĩa là gì, làm gì tiếp; nói riêng và không đổ lỗi.'),
    t('Keep confidences, never lie, and bring the question back to the person who owns it.', 'Giữ lời, không nói dối, và đưa câu hỏi về cho người phải trả lời nó.'),
    t('A good no contains a reason and an offer.', 'Một lời từ chối tốt có lý do và có đề nghị.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-7-lab-chot-pham-vi', t('Lab 2: write the scope', 'Lab 2: viết bản phạm vi'))}.</p>`,
});
