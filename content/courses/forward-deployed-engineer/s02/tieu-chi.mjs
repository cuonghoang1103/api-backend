/** 2.4 — Tiêu chí thành công: số kết quả, số canh chừng, số chất lượng, luật dừng. */
import { bai, bang, bay, cauAnh, cl, fd, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-2-4-tieu-chi-thanh-cong', chuong: 2, so: '2.4',
  en: 'What counts as success?', vi: 'Thế nào là thành công?',
  moTa: 'Agree on one goal, two or three numbers that must not get worse, and the day you stop.|||Thống nhất một mục tiêu, hai ba con số không được phép tệ đi, và khi nào thì dừng.',
  L: (t, en) => `
<p class="lead">${t(
    'If success is not defined before the work starts, it is defined afterwards by whoever is most annoyed. Half an hour now saves a month of argument.',
    'Nếu không định nghĩa thành công trước khi làm, thì sau đó người bực mình nhất sẽ định nghĩa nó. Nửa giờ lúc này đỡ được một tháng tranh cãi.')}</p>

<h3>${t('The cobras', 'Chuyện rắn hổ mang')}</h3>
<p>${t('There is an old story, probably not quite true, about a city that paid a reward for every dead cobra. People began to breed cobras. A number that you reward will grow. It does not have to mean that the snakes disappear.', 'Có một chuyện xưa, chắc không đúng hẳn, kể rằng một thành phố trả tiền thưởng cho mỗi con rắn hổ mang chết. Người ta bèn nuôi rắn. Con số nào được thưởng thì sẽ tăng. Điều đó không có nghĩa là rắn biến mất.')}</p>

<h3>${t('Three kinds of numbers', 'Ba loại con số')}</h3>
${bang([t('Kind', 'Loại'), t('Question', 'Câu hỏi'), t('For Co Trang', 'Với Cò Trắng'), t('Today', 'Hôm nay'), t('Goal after 8 weeks', 'Mục tiêu sau 8 tuần')], [
    [t('<strong>Result</strong> (only one)', '<strong>Kết quả</strong> (chỉ một)'), t('What does the customer get?', 'Khách được gì?'), t('Time to the first reply for "where is my order"', 'Thời gian tới câu trả lời đầu, phiếu "đơn ở đâu"'), t('{{cho_hoi_don}} min', '{{cho_hoi_don}} phút'), t('under 15 min', 'dưới 15 phút')],
    [t('<strong>Watch</strong> (2–3)', '<strong>Canh chừng</strong> (2–3)'), t('What must not get worse?', 'Cái gì không được tệ đi?'), t('Second question within 6 hours', 'Hỏi lại trong 6 giờ'), t('{{hoi_lai}} a month', '{{hoi_lai}} một tháng'), t('not more than {{hoi_lai}}', 'không quá {{hoi_lai}}')],
    ['', '', t('Replies with a wrong fact', 'Câu trả lời sai sự thật'), t('unknown', 'chưa biết'), t('at most 1 in 100 checked', 'nhiều nhất 1 trong 100 câu được kiểm')],
    [t('<strong>Quality</strong> of our part', '<strong>Chất lượng</strong> phần mình làm'), t('Is our tool any good?', 'Công cụ của mình có tốt không?'), t('Drafts sent without changes', 'Câu nháp gửi đi không phải sửa'), '—', t('70 in 100', '70 trên 100')],
  ])}
<p>${t('The goals are our proposal; Dung and Hanh have to agree. Where today’s value is "unknown", measuring it is the first task, or you will never be able to say whether it got worse.', 'Các mục tiêu này là đề xuất của mình; anh Dũng và chị Hạnh phải đồng ý. Chỗ nào ghi "chưa biết" thì việc đầu tiên là đo nó, nếu không sẽ chẳng bao giờ nói được nó có tệ đi hay không.')}</p>

<h3>${t('A goal needs a mechanism', 'Mục tiêu phải có cơ chế')}</h3>
<p>${t('Where does "15 minutes" come from? Not from a wish. Add up what the plan makes possible:', '"15 phút" ở đâu ra? Không phải từ ước muốn. Hãy cộng những gì kế hoạch cho phép:')}</p>
${bang([t('Part of the wait', 'Khúc chờ'), t('Today', 'Hôm nay'), t('With the plan', 'Theo kế hoạch'), t('Who moves it', 'Ai đẩy được')], [
    [t('Until somebody opens the ticket', 'Tới lúc có người mở phiếu'), t('about {{phut_cho_mo}} min', 'chừng {{phut_cho_mo}} phút'), t('5 min until the sound, 5 until the person on duty is free', '5 phút thì chuông kêu, 5 phút nữa người trực rảnh tay'), t('Hanh’s duty plan', 'Lịch trực của chị Hạnh')],
    [t('Work on the ticket', 'Xử lý phiếu'), t('{{phut_xu_ly}} min', '{{phut_xu_ly}} phút'), t('5 min or less', '5 phút hoặc ít hơn'), t('Our screen with the facts', 'Màn hình thông tin của mình')],
  ])}
<p>${t(
    'Together 15. Look at the last column: <strong>two thirds of the goal depend on Hanh’s duty plan and not on your software.</strong> Write that into the scope. If the plan is dropped in week three, nobody can blame the tool for a number that was never in its hands. And if you had written "10 minutes thanks to AI", an interviewer would ask you one question: "What happens in the other {{phut_cho_mo}} minutes?"',
    'Cộng lại là 15. Nhìn cột cuối: <strong>hai phần ba mục tiêu nằm ở lịch trực của chị Hạnh, không nằm ở phần mềm của bạn.</strong> Hãy ghi điều đó vào bản phạm vi. Nếu tới tuần thứ ba lịch trực bị bỏ, không ai trách công cụ vì một con số vốn không nằm trong tay nó. Còn nếu bạn viết "10 phút nhờ AI", người phỏng vấn sẽ hỏi đúng một câu: "{{phut_cho_mo}} phút kia có chuyện gì?"')}</p>

<h3>${t('Why you need the watch numbers', 'Vì sao cần con số canh chừng')}</h3>
<p>${t(
    'Imagine a goal with only the first row. The easiest way to answer in under 15 minutes is to send "We are checking, please wait" within a second. The number is perfect. Vy still knows nothing, so she asks again. The second row catches exactly that.',
    'Hãy hình dung mục tiêu chỉ có dòng đầu. Cách dễ nhất để trả lời dưới 15 phút là gửi "Bên em đang kiểm tra, chị chờ chút" trong một giây. Con số hoàn hảo. Chị Vy vẫn chẳng biết gì, nên chị hỏi lại. Dòng thứ hai bắt đúng trò đó.')}</p>
<p>${t('For every goal, ask like a cheat: <strong>"How could I reach this number without helping anybody?"</strong> Then add the number that would expose you.', 'Với mỗi mục tiêu, hãy hỏi như một kẻ gian: <strong>"Làm sao đạt con số này mà chẳng giúp được ai?"</strong> Rồi thêm con số sẽ làm lộ trò đó.')}</p>

<h3>${t('Write it so that nobody can argue', 'Viết sao cho khỏi cãi nhau')}</h3>
${bang([t('Vague', 'Mơ hồ'), t('Clear', 'Rõ ràng')], [
    [t('Faster replies', 'Trả lời nhanh hơn'), t('Mean minutes from <code>opened_at</code> to <code>first_reply_at</code>, tickets about late orders, working hours, one full week', 'Số phút trung bình từ <code>opened_at</code> tới <code>first_reply_at</code>, phiếu hỏi đơn, giờ làm việc, trọn một tuần')],
    [t('The AI should be accurate', 'AI phải chính xác'), t('Every Friday Hanh picks 100 sent replies at random; at most 1 contains a wrong status, time or place', 'Mỗi thứ Sáu chị Hạnh chọn ngẫu nhiên 100 câu đã gửi; nhiều nhất 1 câu sai trạng thái, giờ hoặc nơi')],
    [t('Agents like it', 'Nhân viên thích dùng'), t('In week 8, at least 3 of 4 agents open the tool every working day', 'Ở tuần thứ 8, ít nhất 3 trong 4 nhân viên mở công cụ mỗi ngày làm việc')],
  ])}
<p>${t('A clear criterion names the data, the moment, the person who measures and the limit. If two people could compute it and get different answers, it is not finished.', 'Một tiêu chí rõ ràng nêu được dữ liệu, thời điểm, người đo và ngưỡng. Nếu hai người tính ra hai đáp án khác nhau thì nó chưa xong.')}</p>
${sql(CODE['c24-ket-qua.sql'])}
${ra(OUT['c24-ket-qua.sql'])}
<p class="ghi-chu">${t('Today’s value, with the five spellings agents typed. From week 1 on, use proper labels.', 'Giá trị hôm nay, tính theo năm cách viết nhân viên đã gõ. Từ tuần 1 trở đi thì dùng nhãn tử tế.')}</p>

<h3>${t('Agree on when to stop', 'Thống nhất khi nào thì dừng')}</h3>
<ul>
<li>${t('<strong>Stop at once</strong> if a customer receives another customer’s data, or if two wrong promises go out on one day. Hanh can press the button alone, without asking anyone.', '<strong>Dừng ngay</strong> nếu một khách nhận được dữ liệu của khách khác, hoặc trong một ngày có hai câu hứa sai được gửi đi. Chị Hạnh được tự bấm nút, không phải hỏi ai.')}</li>
<li>${t('<strong>Stop the project</strong> if after four weeks fewer than 40 of 100 drafts are sent unchanged. Then we find out why, or we end it and keep option A.', '<strong>Dừng dự án</strong> nếu sau bốn tuần chưa tới 40 trên 100 câu nháp được gửi mà không sửa. Khi đó tìm nguyên nhân, hoặc kết thúc và giữ lại phương án A.')}</li>
</ul>
<p>${t('Customers trust a person who names the point of failure in advance. It also protects you: nobody is dragged along for half a year out of pride.', 'Khách tin người dám nêu trước điểm thất bại. Điều đó cũng bảo vệ bạn: không ai bị kéo lê nửa năm chỉ vì tự ái.')}</p>
${bay(t('Trap — a goal that depends on others.', 'Bẫy — mục tiêu phụ thuộc người khác.'), t(
    '"Late deliveries fall by 20%" sounds good, but drivers and traffic decide that, not your tool. Choose a number that your work can move, and mention the bigger one as a hope.',
    '"Đơn trễ giảm 20%" nghe rất hay, nhưng điều đó do tài xế và kẹt xe quyết định, không phải công cụ của bạn. Hãy chọn con số mà việc của bạn đẩy được, còn con số lớn kia chỉ ghi là điều mong muốn.'))}
${cl('info', `<p>${t(
    '<strong>From real job ads:</strong> the Vietmap ad asks for success criteria agreed with business users, and for weekly accuracy measured on labelled examples. You have just done the first half. The second half is Chapter 7.',
    '<strong>Từ tin tuyển thật:</strong> tin của Vietmap đòi định nghĩa tiêu chí thành công cùng người dùng nghiệp vụ, và đo độ đúng hằng tuần trên bộ mẫu có nhãn. Bạn vừa làm xong nửa đầu. Nửa sau nằm ở Chương 7.')}</p>`)}
${cauAnh([
    ['How will we both know that this worked?', 'Làm sao để cả hai bên cùng biết việc này thành công?', 'Opening the discussion about criteria', 'Mở đầu phần bàn tiêu chí'],
    ['Which number must not get worse?', 'Con số nào không được phép tệ đi?', 'Finding watch numbers', 'Tìm con số canh chừng'],
    ['If we are below 40 after four weeks, I suggest we stop.', 'Nếu sau bốn tuần vẫn dưới 40, em đề nghị mình dừng.', 'Agreeing on the end in advance', 'Thống nhất trước điểm dừng'],
  ], en)}
${tap(en, t('criteria for the library', 'tiêu chí cho thư viện'), 20, `<p>${t('For the library from lesson 2.1: one result number, two watch numbers, one stopping rule. Write each one so that a stranger could measure it.', 'Với thư viện ở bài 2.1: một con số kết quả, hai con số canh chừng, một luật dừng. Viết sao cho người lạ cũng đo được.')}</p>`,
    t('you can explain how a cheat would reach your result number, and which watch number catches it.', 'bạn nói được kẻ gian sẽ đạt con số kết quả bằng cách nào, và con số canh chừng nào bắt được.'),
    `<p>${t('Result: share of books returned by the due date, per month. Watch: number of loans per month (a cheat could simply lend less), complaints about messages. Stop: more than 5 in 100 students ask not to be contacted.', 'Kết quả: tỷ lệ sách trả đúng hạn, theo tháng. Canh chừng: số lượt mượn mỗi tháng (kẻ gian chỉ cần cho mượn ít đi), số lời than phiền về tin nhắn. Dừng: khi hơn 5 trên 100 sinh viên xin đừng nhắn nữa.')}</p>`)}
${thuatNgu([
    [t('Guardrail metric', 'Guardrail metric (con số canh chừng)'), t('A number that must not get worse while you improve another', 'Con số không được tệ đi trong lúc bạn cải thiện con số khác')],
    [t('Acceptance criteria', 'Acceptance criteria (tiêu chí nghiệm thu)'), t('Conditions under which the customer accepts the work', 'Các điều kiện để khách nghiệm thu')],
  ], en)}
${tomTat([
    t('One result, two or three watch numbers, one quality number.', 'Một con số kết quả, hai ba con số canh chừng, một con số chất lượng.'),
    t('Think like a cheat before you sign.', 'Nghĩ như kẻ gian trước khi ký.'),
    t('Agree in advance on when to stop.', 'Thống nhất trước khi nào thì dừng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-5-ban-pham-vi', t('2.5 the scope document', '2.5 bản phạm vi'))}.</p>`,
});
