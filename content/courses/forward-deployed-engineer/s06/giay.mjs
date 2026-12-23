/** 6.2 — Vẽ giấy trước, thử năm việc với Linh; sự thật cạnh câu nháp; chống bấm bừa bằng ma sát đúng chỗ. */
import { bai, bang, bay, cauAnh, chu, cl, cs, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-6-2-man-hinh-duyet', chuong: 6, so: '6.2',
  en: 'Designing the approval screen with Linh', vi: 'Thiết kế màn hình duyệt cùng Linh',
  moTa: 'A paper version first, five small tasks for Linh, facts next to the draft, and friction exactly where blind clicking would hurt.|||Vẽ ra giấy trước, năm việc nhỏ cho Linh thử, sự thật nằm cạnh câu nháp, và cố ý làm chậm đúng chỗ mà bấm bừa sẽ gây hại.',
  L: (t, en) => `
<p class="lead">${t(
    'You could build the screen this afternoon and show it to Linh on Monday. She would say "nice", because she is polite and it is finished. Take a pencil instead. Nobody is polite to a pencil drawing.',
    'Bạn có thể dựng màn hình ngay chiều nay rồi thứ Hai cho Linh xem. Linh sẽ khen "đẹp ạ", vì bạn ấy lịch sự và nó đã làm xong rồi. Hãy cầm cây bút chì. Không ai lịch sự với một bản vẽ bút chì.')}</p>

<h3>${t('A dress rehearsal with chairs', 'Buổi tập kịch với mấy cái ghế')}</h3>
<p>${t('Before a theatre builds its scenery, the actors rehearse with chairs: this one is the door, that one is the window. In half an hour they notice that the door is on the wrong side. Moving a chair costs nothing.', 'Trước khi dựng cảnh, đoàn kịch tập với mấy cái ghế: cái này là cửa ra vào, cái kia là cửa sổ. Nửa tiếng là họ thấy cửa nằm sai bên. Dời một cái ghế thì chẳng tốn gì.')}</p>

<h3>${t('What belongs on the paper', 'Trên giấy phải có gì')}</h3>
<p>${t('Linh told you in November what she would like to lose: copying codes to and fro. And you measured that searching takes {{pct_tim}}% of her time. So the first thing on the screen is not the draft. It is the facts.', 'Hồi tháng Mười Một, Linh đã nói muốn bỏ việc nào: chép mã qua chép mã lại. Và bạn đo được tìm kiếm chiếm {{pct_tim}}% thời gian của Linh. Vậy thứ đầu tiên trên màn hình không phải là câu nháp. Là sự thật.')}</p>
${chu(t(`+-- waiting (23) ----------+-- Cua hang My pham Trang, 09:56 -------------------------+
| 09:46 Tiem Sach Nam      |  "the order says delivered but my customer has not got it" |
|   parcel lost?           |                                                            |
| 09:56 Cua hang My pham.. |  Order       CT120298           Depot   North              |
| > says delivered but ..  |  Promised    21 Nov                                        |
| 10:12 ...                |  Last scan   DELIVERED, 23 Nov 18:30  (16 hours ago)       |
|                          |                                                            |
|                          |  Reply (written by the assistant, you are responsible)     |
|                          |  [ ..................................................... ]  |
|                          |  ! the check has a doubt: calls a fresh scan old           |
|                          |                                                            |
|                          |  [Send  Ctrl Enter]  [Write it myself  1-4]  [Later  Esc]  |
+--------------------------+------------------------------------------------------------+`, `+-- đang chờ (23) ---------+-- Cửa hàng Mỹ phẩm Trang, 09:56 -------------------------+
| 09:46 Tiệm Sách Nam      |  "đơn thấy ghi đã giao mà khách nói chưa nhận được ạ"      |
|   mất hàng rồi phải ko   |                                                            |
| 09:56 Cửa hàng Mỹ phẩm.. |  Đơn         CT120298           Kho     Bắc                |
| > ghi đã giao mà khách.. |  Hẹn         21/11                                         |
| 10:12 ...                |  Quét cuối   ĐÃ GIAO, 23/11 18:30  (16 giờ trước)          |
|                          |                                                            |
|                          |  Câu trả lời (trợ lý soạn, bạn chịu trách nhiệm)           |
|                          |  [ ..................................................... ]  |
|                          |  ! máy còn nghi: nói lượt quét cũ, trong khi còn mới       |
|                          |                                                            |
|                          |  [Gửi  Ctrl Enter]   [Tự viết  1-4]   [Để sau  Esc]        |
+--------------------------+------------------------------------------------------------+`))}

<h3>${t('Five tasks, and you keep quiet', 'Năm việc, và bạn ngồi im')}</h3>
<p>${t('Print it, put it in front of Linh and be the computer: when she touches a button, you change the paper. Give her tasks, not explanations.', 'In ra, đặt trước mặt Linh, và bạn đóng vai cái máy: bạn ấy chạm nút nào thì bạn đổi tờ giấy. Giao việc, đừng giải thích.')}</p>
${bang([t('Say this', 'Bạn nói'), t('Watch for', 'Để ý xem')], [
    [t('"Answer the oldest one."', '"Em trả lời phiếu chờ lâu nhất nhé."'), t('Does she read the draft or the facts first?', 'Linh đọc câu nháp hay sự thật trước?')],
    [t('"This draft is wrong. What now?"', '"Câu nháp này sai. Giờ em làm gì?"'), t('Does she find the way to write her own?', 'Có tìm ra chỗ tự viết không?')],
    [t('"Your phone rings in the middle of it."', '"Đang làm dở thì điện thoại reo."'), t('What happens to the open ticket?', 'Phiếu đang mở thì sao?')],
    [t('"Phuc is already on this one."', '"Phiếu này Phúc đang làm rồi."'), t('Does she notice it before typing?', 'Linh có thấy trước khi gõ không?')],
    [t('"The assistant is switched off today."', '"Hôm nay trợ lý bị tắt."'), t('Can she still work?', 'Vẫn làm việc được chứ?')],
  ])}
<p>${t('Five people show you most of the problems, and at Co Trang the whole team is four. Write down where the finger hesitates. In our story Linh said two things: "I cannot see how old the scan is" and "I always work with the keyboard, the mouse is over there." Both are in the next lesson.', 'Năm người là đủ thấy phần lớn vấn đề, mà cả nhóm ở Cò Trắng chỉ có bốn. Ghi lại chỗ nào ngón tay ngập ngừng. Trong câu chuyện này, Linh nói hai điều: "em không thấy lượt quét cũ cỡ nào" và "em toàn dùng bàn phím, chuột ở tận đằng kia". Cả hai có trong bài sau.')}</p>

<h3>${t('Designing against blind clicking', 'Thiết kế để người ta không bấm bừa')}</h3>
<p>${t('On day one Linh reads every draft. On day twenty, after 400 good ones, her finger is faster than her eyes. That is not laziness, every human works like this. You cannot forbid it. You can make the wrong click harder than the right one.', 'Ngày đầu, Linh đọc từng câu. Ngày hai mươi, sau 400 câu tốt, ngón tay bạn ấy nhanh hơn mắt. Đó không phải là lười, ai cũng vậy. Bạn không cấm được. Nhưng bạn làm được cho cú bấm sai khó hơn cú bấm đúng.')}</p>
${bang([t('Idea', 'Cách làm'), t('Why it helps', 'Vì sao có ích')], [
    [t('The facts stand above the draft, large', 'Sự thật nằm trên câu nháp, chữ to'), t('The eye passes them on its way', 'Mắt đi ngang qua nó trước')],
    [t('A draft with a doubt cannot be sent unchanged', 'Câu nháp mà máy còn nghi thì không gửi nguyên được'), t('The hand has to stop exactly where it matters', 'Tay phải dừng đúng chỗ đáng dừng')],
    [t('"I have called the driver" is a tick, not a sentence', '"Đã gọi tài xế" là một ô phải đánh dấu, không chỉ là câu chữ'), t('The promise becomes an action (5.3)', 'Lời hứa trở thành việc làm (5.3)')],
    [t('No "approve all" button. Ever', 'Không có nút "duyệt tất cả". Không bao giờ'), t('It would be pressed on the first Monday', 'Có nó thì thứ Hai đầu tiên sẽ có người bấm')],
    [t('No countdown, no ranking of the fastest', 'Không đếm ngược, không xếp hạng ai nhanh nhất'), t('What you measure, people deliver', 'Đo cái gì thì người ta làm cho được cái đó')],
  ])}
<p>${t('Friction is a medicine: too little does nothing, too much gets thrown away. If every draft needs three ticks, Linh will tick without reading, and you are back where you started. Put it only where the check has a real doubt.', 'Sự vướng víu cũng như thuốc: ít quá thì vô ích, nhiều quá thì người ta vứt đi. Câu nào cũng phải đánh ba dấu thì Linh sẽ đánh mà không đọc, và bạn quay về chỗ cũ. Chỉ đặt nó ở chỗ máy thật sự còn nghi.')}</p>
<p>${t('Can you find out whether people still read? Yes, honestly. Agree with Hanh that now and then a draft with a planted mistake appears, tell the whole team about it beforehand, and stop it before it can reach a customer. It is a fire drill. Done secretly it would be a trap, and you would lose the team in one afternoon.', 'Có cách nào biết mọi người còn đọc không? Có, và làm đàng hoàng. Thống nhất với chị Hạnh là thỉnh thoảng sẽ có một câu nháp cài sẵn chỗ sai, báo trước cho cả nhóm, và chặn nó lại trước khi tới khách. Đó là diễn tập chữa cháy. Làm lén thì thành cái bẫy, và bạn mất lòng cả nhóm trong một buổi chiều.')}</p>
${bay(t('Trap — designing for the boss.', 'Bẫy — thiết kế cho sếp.'), t(
    'Dung would love a chart in the middle, a logo and a green number that grows. Linh looks at this screen for seven hours a day. Everything that does not help her answer the ticket in front of her costs her attention. Dung gets his chart on Friday, on his own page.',
    'Anh Dũng sẽ thích một biểu đồ ở giữa, một cái logo và một con số xanh đang tăng. Linh nhìn màn hình này bảy tiếng một ngày. Thứ gì không giúp trả lời phiếu trước mặt đều lấy bớt sự chú ý của Linh. Anh Dũng có biểu đồ vào thứ Sáu, ở trang riêng của anh.'))}
${cl('info', `<p>${t(`Screens that work with a keyboard and a screen reader follow known rules: ${cs('react', 'rx-8-4-a11y', 'accessibility')} in the React course. They help Linh today and a blind colleague tomorrow.`, `Màn hình dùng được bằng bàn phím và trình đọc màn hình có luật sẵn: bài ${cs('react', 'rx-8-4-a11y', 'khả năng tiếp cận')} của khoá React. Nó giúp Linh hôm nay, và một đồng nghiệp khiếm thị ngày mai.`)}</p>`)}
${cauAnh([
    ['This is only paper. Please tell me what is wrong with it.', 'Đây mới là giấy thôi. Bạn chỉ giúp mình chỗ nào chưa ổn.', 'Opening the test', 'Mở đầu buổi thử'],
    ['What would you do now?', 'Giờ bạn sẽ làm gì?', 'She asks you what a button does', 'Khi người thử hỏi nút này để làm gì'],
    ['You could not find it. That is my mistake, not yours.', 'Bạn không tìm ra. Đó là lỗi của mình, không phải của bạn.', 'She feels tested', 'Khi người thử thấy như đang bị chấm điểm'],
  ], en)}
${tap(en, t('test a paper screen', 'thử một màn hình giấy'), 40, `<p>${t('Draw the approval screen on paper, without looking at ours. Test it with one person who is not in IT, using three of the five tasks. Do not explain anything.', 'Tự vẽ màn hình duyệt ra giấy, đừng nhìn bản ở trên. Thử với một người không làm IT, dùng ba trong năm việc. Đừng giải thích gì.')}</p>`,
    t('you changed the drawing because of something the person did, not because of something they said.', 'bạn sửa bản vẽ vì một điều người đó làm, không phải vì một điều người đó nói.'),
    `<p>${t('Typical first findings: the draft is read before the facts, nobody sees who is already answering, and "Cancel" makes people afraid that the message is lost. "Later" is a better word.', 'Ba phát hiện hay gặp nhất: câu nháp bị đọc trước sự thật, không ai thấy phiếu đang có người trả lời, và nút "Huỷ" làm người ta sợ mất tin nhắn. Chữ "Để sau" thì hơn.')}</p>`)}
${thuatNgu([
    [t('Paper prototype', 'Paper prototype (bản thử bằng giấy)'), t('A drawing that people use as if it were real', 'Bản vẽ được dùng như thể nó là thật')],
    [t('Automation bias', 'Automation bias (tin máy quá mức)'), t('We check less, the more often the machine was right', 'Máy càng hay đúng thì người càng ít kiểm')],
    [t('Friction', 'Friction (cố ý làm chậm)'), t('A small obstacle on purpose, at a dangerous place', 'Một trở ngại nhỏ, đặt cố ý ở chỗ nguy hiểm')],
  ], en)}
${tomTat([
    t('Paper gets honest answers, finished screens get compliments.', 'Giấy thì được nghe lời thật, màn hình làm xong thì được khen.'),
    t('Facts first, draft second.', 'Sự thật trước, câu nháp sau.'),
    t('Slow the hand only where the check has a doubt.', 'Chỉ làm chậm bàn tay ở chỗ máy còn nghi.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-3-dung-trang-duyet', t('6.3 building the approval page', '6.3 dựng trang duyệt trên web'))}.</p>`,
});
