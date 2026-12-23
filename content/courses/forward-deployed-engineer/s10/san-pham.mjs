/** 10.5 — Mỗi điều thấy ở chỗ khách đi về một trong ba nơi; bản ghi một trang có bằng chứng; khi nhóm sản phẩm nói không. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-10-5-phan-hoi-san-pham', chuong: 10, so: '10.5',
  en: 'Bringing it back to the product', vi: 'Mang về cho sản phẩm',
  moTa: 'What you saw at the customer goes to one of three places. One page for the product team, with a count in it, and what you do when they say no.|||Điều bạn thấy ở chỗ khách sẽ đi về một trong ba nơi. Một trang cho nhóm sản phẩm, trong đó có con số, và làm gì khi họ nói không.',
  L: (t, en) => `
<p class="lead">${t(
    'If you work as an FDE for a firm that sells a product, the visit has a second result. In 76 of the 185 ads of Start here (1/2), feedback to the product team is part of the job. The usual feedback looks like this: "The customer wants a dark mode and it should be more flexible." Nobody can do anything with it.',
    'Nếu bạn làm FDE cho một hãng bán sản phẩm, chuyến đi còn một kết quả thứ hai. 76 trong 185 tin tuyển ở bài Bắt đầu tại đây (1/2) ghi luôn việc phản hồi cho nhóm sản phẩm. Phản hồi thường gặp trông như vầy: "Khách muốn có giao diện tối, và nó nên linh hoạt hơn." Không ai làm gì được với câu đó.')}</p>
<p>${t('So let us imagine: the page of Chapters 6 to 8 is a product of your firm, there are nine other FDEs, and a team of six people who build it. (Invented, like Co Trang.)', 'Vậy hãy hình dung: cái trang của Chương 6 tới 8 là sản phẩm của hãng bạn, có chín FDE khác nữa, và một nhóm sáu người dựng nó. (Đặt ra, như Cò Trắng.)')}</p>

<h3>${t('The waiter and the kitchen', 'Người phục vụ và nhà bếp')}</h3>
<p>${t('Two waiters come into the kitchen. One calls: "The guests don’t like the soup!" The cook shrugs. The other says: "Eleven of forty bowls came back tonight, all half full, all from the terrace. It is cold by the time I get there." No opinion about the soup at all, and the cook already reaches for the lids.', 'Hai người phục vụ chạy vào bếp. Một người la: "Khách không thích món súp!" Bếp trưởng nhún vai. Người kia nói: "Tối nay bốn mươi tô thì mười một tô bưng về, đều còn một nửa, đều là bàn ngoài sân. Ra tới đó thì nguội rồi." Không một lời chê súp, mà bếp trưởng đã với tay lấy nắp đậy.')}</p>

<h3>${t('Three places', 'Ba nơi')}</h3>
<p>${t('Not everything you saw belongs to the product team. Go through your notes and give each entry exactly one address:', 'Không phải điều gì bạn thấy cũng thuộc về nhóm sản phẩm. Đi qua sổ ghi, và cho mỗi mục đúng một địa chỉ:')}</p>
${bang([t('What you saw at Co Trang', 'Điều bạn thấy ở Cò Trắng'), t('Goes to', 'Về nơi nào'), t('Why', 'Vì sao')], [
    [t('{{p_som_tong}} of {{p_phieu_tong}} questions come before the promised day has passed', '{{p_som_tong}} trên {{p_phieu_tong}} câu hỏi tới khi chưa qua ngày hẹn'), t('<strong>The customer</strong>', '<strong>Khách</strong>'), t('One sentence in their own message to the shops. Even if it stopped all of them: about {{hen_gio}} hours of work a month. No software needed', 'Chỉ cần một câu trong tin nhắn của chính họ gửi shop. Dù có hết sạch những câu hỏi đó: chừng {{hen_gio}} giờ công một tháng. Không cần phần mềm nào')],
    [t('The key of the accounting software came late, because nobody knew whom to ask', 'Khoá phần mềm kế toán tới trễ, vì không ai biết phải xin ai'), t('<strong>The playbook</strong>', '<strong>Playbook</strong>'), t('The next FDE can avoid it. Nobody can program it away', 'FDE kế tiếp tránh được. Không ai lập trình cho nó biến mất được')],
    [t('One depot sends bad data, and we had to change the program to stop drafts only there', 'Một kho gửi dữ liệu hỏng, và mình phải sửa chương trình để ngừng nháp riêng cho kho đó'), t('<strong>The product</strong>', '<strong>Sản phẩm</strong>'), t('It will happen again elsewhere, and only the product can make it a switch', 'Chỗ khác rồi cũng sẽ gặp, và chỉ sản phẩm mới biến nó thành một công tắc được')],
    [t('Hanh would like the button in blue', 'Chị Hạnh thích cái nút màu xanh dương'), t('<strong>Your notebook</strong>', '<strong>Sổ tay của bạn</strong>'), t('Once is a taste. The third time it is a finding', 'Một lần là sở thích. Tới lần thứ ba mới là một phát hiện')],
  ])}
<p>${t('The first line is the most frequent surprise of this job: the best idea of the visit needs no product at all. Whoever hands everything to the product team buries the one entry that matters under twelve others.', 'Dòng đầu là điều bất ngờ hay gặp nhất của nghề này: ý hay nhất của cả chuyến đi lại chẳng cần sản phẩm nào. Ai đưa hết mọi thứ cho nhóm sản phẩm thì chôn đúng mục đáng làm dưới mười hai mục khác.')}</p>

<h3>${t('One page', 'Một trang')}</h3>
${chu(t(`PRODUCT NOTE                                            27 January 2027, one page

WHAT HAPPENED   On 20 January the scans of one depot began to arrive hours late.
                For that depot the drafts were wrong and polite.
HOW OFTEN       {{b2_dong_sai}} wrong drafts in one week, all from this depot. Other depots: 1.
                (Simulated weeks of lesson 7.6)
WHAT IT COST    Every one was caught by a person. I changed one line of code and
                needed a new version, a change request and Khoa. Half a day.
WHAT I NEED     The team leader can stop drafts for one group (here: a depot)
                by herself, at once, without a new version.
WHAT I DO NOT KNOW  Whether other customers have such a group. I asked the nine others:
                2 say yes (a warehouse, a language), 4 no, 3 have not answered.
WHAT WE DO UNTIL THEN  The line of code. It stands in the playbook.
WHO TO ASK      Hanh. She has agreed to a call of 20 minutes.

I do not propose a design. Three tickets to look at: 7648, 7626, 7624.`, `GHI CHÚ CHO SẢN PHẨM                                         27/1/2027, một trang

CHUYỆN GÌ       Từ 20/1, lượt quét của một kho về trễ mấy tiếng.
                Với kho đó, câu nháp sai mà vẫn lịch sự.
BAO NHIÊU LẦN   {{b2_dong_sai}} câu nháp sai trong một tuần, đều của kho này. Các kho khác: 1.
                (Hai tuần giả lập ở bài 7.6)
TỐN GÌ          Câu nào cũng được người chặn lại. Mình sửa một dòng mã, mà phải ra
                bản mới, viết phiếu thay đổi, nhờ anh Khoa. Mất nửa ngày.
CẦN GÌ          Trưởng nhóm tự ngừng câu nháp cho một nhóm (ở đây là một kho),
                ngay lúc đó, không cần bản mới.
CHƯA BIẾT       Khách khác có nhóm nào như vậy không. Đã hỏi chín bạn kia:
                2 có (một nhà kho, một ngôn ngữ), 4 không, 3 chưa trả lời.
TRONG LÚC CHỜ   Vẫn dùng dòng mã đó. Có ghi trong playbook.
HỎI AI          Chị Hạnh. Chị đồng ý nói chuyện 20 phút.

Mình không đề xuất thiết kế. Ba phiếu để xem: 7648, 7626, 7624.`))}
${bang([t('Line', 'Dòng'), t('Without it', 'Thiếu nó thì')], [
    [t('How often', 'Bao nhiêu lần'), t('It is an anecdote. The loudest FDE wins', 'Chỉ là chuyện kể. FDE nào nói to nhất thì thắng')],
    [t('What I need, not how', 'Cần gì, không phải làm thế nào'), t('You get your own button, exactly as you described it, and it does not fit the other nine', 'Bạn nhận đúng cái nút mình tả, và nó không hợp với chín bạn kia')],
    [t('What I do not know', 'Điều chưa biết'), t('They find it out themselves, and then they believe nothing else on the page', 'Họ tự phát hiện ra, rồi thôi tin mọi dòng còn lại')],
    [t('Until then', 'Trong lúc chờ'), t('It sounds like a fire, and next time nobody comes running', 'Nghe như đang cháy nhà, và lần sau không ai chạy tới nữa')],
  ])}
<p>${t('Before you write "the customer needs", ask the customer once more what happened, not what he wants. "I want filters" often means: "last Monday I could not find one ticket."', 'Trước khi viết "khách cần", hãy hỏi lại khách xem đã xảy ra chuyện gì, đừng hỏi khách muốn gì. "Chị muốn có bộ lọc" thường nghĩa là: "Thứ Hai rồi chị tìm không ra một cái phiếu."')}</p>

<h3>${t('When they say no', 'Khi họ nói không')}</h3>
${chu(t(`Product:  Good note. We will not do it this quarter.
You:      Okay. May I ask what it lost against?
Product:  Login with the customer's own accounts. Seven of ten customers wait for it.
You:      I would have chosen the same. What would have to be true for this one to win?
Product:  A third customer. Or one wrong answer that really got out.
You:      Then I count. I will ask the three who have not answered, and I write again
          on the day when one of the two happens. Can we write that down?`, `Sản phẩm:  Ghi chú hay đó. Nhưng quý này bọn mình không làm.
Bạn:       Dạ. Cho mình hỏi nó thua cái gì vậy?
Sản phẩm:  Đăng nhập bằng tài khoản của chính khách. Mười khách thì bảy đang chờ.
Bạn:       Mình mà chọn thì cũng chọn vậy. Vậy điều gì xảy ra thì cái này thắng?
Sản phẩm:  Có khách thứ ba. Hoặc một câu sai lọt ra ngoài thật.
Bạn:       Vậy mình sẽ đếm. Mình hỏi nốt ba bạn chưa trả lời, và ngày nào một trong hai
           chuyện đó xảy ra thì mình viết lại. Mình ghi điều này xuống được không?`))}
<p>${t('Three things in this talk. You asked what it lost against, because then you learn what your firm really cares about. You asked for a condition, because "not now" without a condition means never. And you did not say "but my customer".', 'Ba điều trong cuộc nói chuyện này. Bạn hỏi nó thua cái gì, nhờ vậy biết hãng mình thật sự coi trọng điều gì. Bạn xin một điều kiện, vì "để sau" mà không có điều kiện thì là không bao giờ. Và bạn không hề nói "nhưng khách của em".')}</p>
<p>${t('Now tell Hanh. On the same day, in her words: "They will not build the switch this quarter. Until then, call me and it takes half a day. I ask again when a third customer has it." She will not be happy. She will know that you had asked.', 'Rồi báo chị Hạnh. Ngay trong ngày, bằng lời của chị: "Quý này họ chưa làm cái công tắc. Trong lúc chờ thì chị gọi em, mất nửa ngày. Có khách thứ ba gặp chuyện này thì em hỏi lại." Chị sẽ không vui. Nhưng chị biết là bạn đã hỏi thật.')}</p>
${bay(t('Trap — promising the product.', 'Bẫy — hứa thay cho sản phẩm.'), t(
    'In the meeting with Dung somebody asks "will the next version have this?" It is so easy to say "I think so". Next month it is "you promised". You may say what exists, what you will do yourself, and whom you will ask. The rest belongs to six people who are not in the room.',
    'Đang họp với anh Dũng thì có người hỏi "bản tới có cái này không em?". Nói "chắc là có" dễ quá. Tháng sau nó thành "em hứa rồi mà". Bạn được nói cái đang có, việc chính bạn sẽ làm, và bạn sẽ hỏi ai. Phần còn lại thuộc về sáu người không có mặt trong phòng.'))}
${cl('info', `<p>${t('<strong>Practise:</strong> ask CuongMini to play the head of the product team. "You have six people and forty requests. You are friendly. You say no, unless the note contains a count, and you never explain by yourself what won." You have done well when you leave with a condition.', '<strong>Tập nói:</strong> nhờ CuongMini đóng vai trưởng nhóm sản phẩm. "Bạn có sáu người và bốn chục yêu cầu. Bạn thân thiện. Bạn từ chối nếu ghi chú không có con số nào, và không bao giờ tự nói ra cái gì đã thắng." Bạn làm tốt khi ra về với một điều kiện.')}</p>`)}
${cauAnh([
    ['I can tell you what happened and how often. The design is yours.', 'Mình kể được chuyện gì đã xảy ra và bao nhiêu lần. Thiết kế là phần của các bạn.', 'Handing over a product note', 'Khi đưa ghi chú cho nhóm sản phẩm'],
    ['What did it lose against?', 'Nó thua cái gì vậy?', 'Your request was refused', 'Khi yêu cầu của bạn bị từ chối'],
    ['I cannot promise that, but I can tell you whom I will ask.', 'Em không hứa được, nhưng em nói được em sẽ hỏi ai.', 'The customer asks about the next version', 'Khi khách hỏi về bản kế tiếp'],
  ], en)}
${tap(en, t('from wish to note', 'từ mong muốn thành ghi chú'), 25, `<p>${t('Take an app that you use every day and that annoys you. For three days, write down each time it happens: when, what you wanted to do, what it cost you. Then write the one-page note, with "what I do not know". Send it, if there is an address.', 'Lấy một ứng dụng bạn dùng hằng ngày và hay làm bạn bực. Trong ba ngày, mỗi lần bị thì ghi lại: lúc nào, đang định làm gì, mất gì. Rồi viết ghi chú một trang, có dòng "điều chưa biết". Có địa chỉ thì gửi thật.')}</p>`,
    t('the note contains a number and no design.', 'ghi chú có một con số và không có bản thiết kế nào.'),
    `<p>${t('"Bus app, 3 days, 14 trips. Five times the bus was shown although it had left, I waited 9 to 22 minutes. Need: know that it is gone. Do not know: whether it is only line 8. Until then: I ask the driver of the bus before." An app team can start with that on Monday.', '"App xe buýt, 3 ngày, 14 chuyến. Năm lần app vẫn hiện xe dù xe đã chạy qua, mình đợi từ 9 tới 22 phút. Cần: biết là xe đã đi. Chưa biết: có phải chỉ tuyến 8 bị không. Trong lúc chờ: hỏi bác tài chuyến trước." Nhóm làm app đọc xong là thứ Hai bắt tay vào được.')}</p>`)}
${thuatNgu([
    ['Workaround', t('What we do until it is repaired properly', 'Cách làm tạm trong lúc chờ sửa cho đúng')],
    ['Roadmap', t('What the product team will do next, and what not', 'Những gì nhóm sản phẩm sẽ làm tiếp, và những gì không')],
    [t('Field feedback', 'Phản hồi từ thực địa'), t('What people saw at the customer, with a count', 'Điều người ta thấy ở chỗ khách, có con số')],
  ], en)}
${tomTat([
    t('Customer, playbook, product: one address for each finding.', 'Khách, playbook, sản phẩm: mỗi điều một địa chỉ.'),
    t('Say what happened and how often. Leave the design to them.', 'Kể chuyện gì xảy ra và bao nhiêu lần. Thiết kế để họ lo.'),
    t('"No" is only an answer with a condition.', '"Không" chỉ là câu trả lời khi có kèm điều kiện.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-6-lab-ban-giao', '🧪 Lab 10')}.</p>`,
});
