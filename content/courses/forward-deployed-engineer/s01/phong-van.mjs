/** 1.2 — Phỏng vấn: hỏi chuyện đã xảy ra, lần theo con số, ghi tách sự thật và ý kiến. Trích từ _khach/phat/phong-van. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, thuatNgu, tomTat, da } from '../_chung.mjs';

export default bai({
  slug: 'fde-1-2-phong-van', chuong: 1, so: '1.2',
  en: 'Interviews: questions that bring facts', vi: 'Phỏng vấn: câu hỏi lấy được sự thật',
  moTa: 'Ask about the last time, follow every number to its source, and keep facts apart from opinions.|||Hỏi về lần gần nhất, lần theo từng con số tới nơi nó sinh ra, và tách sự thật khỏi ý kiến.',
  L: (t, en) => `
<p class="lead">${t(
    'People are polite. Ask "Would an AI assistant help you?" and they say yes. The answer costs them nothing and tells you nothing. Ask about something that already happened, and you get facts.',
    'Người ta hay lịch sự. Hỏi "Có trợ lý AI thì chị thấy đỡ không?", họ sẽ đáp là có. Câu trả lời đó không tốn gì của họ và cũng không cho bạn biết gì. Hãy hỏi về chuyện đã xảy ra, bạn sẽ có sự thật.')}</p>

<h3>${t('Asking about a diet', 'Hỏi chuyện ăn uống')}</h3>
<p>${t(
    '"Do you eat healthily?" "Yes, quite." "What did you eat yesterday?" "Er… instant noodles, twice." Both answers are honest. Only the second is useful.',
    '"Bạn ăn uống lành mạnh không?" "Cũng khá." "Hôm qua bạn ăn gì?" "Ờ… mì gói, hai bữa." Cả hai câu đều thật lòng. Chỉ câu sau là dùng được.')}</p>

<h3>${t('Five rules', 'Năm quy tắc')}</h3>
${bang([t('Rule', 'Quy tắc'), t('Weak question', 'Câu hỏi yếu'), t('Strong question', 'Câu hỏi mạnh')], [
    [t('<strong>1. Ask about the last time</strong>', '<strong>1. Hỏi về lần gần nhất</strong>'), t('How do you usually handle tickets?', 'Chị thường xử lý phiếu thế nào?'), t('Tell me about the last ticket you handled.', 'Chị kể em nghe phiếu gần nhất chị xử lý.')],
    [t('<strong>2. Follow the number</strong>', '<strong>2. Lần theo con số</strong>'), t('So 150 a day?', 'Vậy là 150 phiếu một ngày ạ?'), t('Where does the number 150 come from?', 'Con số 150 anh lấy ở đâu?')],
    [t('<strong>3. Ask to see it</strong>', '<strong>3. Xin cho xem</strong>'), t('Is the report useful?', 'Báo cáo có ích không chị?'), t('Could you open last month’s report?', 'Chị mở báo cáo tháng trước cho em xem với?')],
    [t('<strong>4. Do not put the answer into the question</strong>', '<strong>4. Đừng nhét câu trả lời vào câu hỏi</strong>'), t('Searching takes too long, doesn’t it?', 'Tìm kiếm mất thời gian quá phải không?'), t('Which part of the work annoys you most?', 'Phần nào trong việc này làm bạn bực nhất?')],
    [t('<strong>5. Stay silent for three seconds</strong>', '<strong>5. Im lặng ba giây</strong>'), t('Filling every pause', 'Chỗ nào ngừng cũng nói chen vào'), t('Wait. The second half of the answer is the good half', 'Cứ chờ. Nửa sau của câu trả lời mới là nửa hay')],
  ])}
<p>${t('And the best last question in any interview: <strong>"What should I have asked, but did not?"</strong>', 'Và câu kết hay nhất cho mọi buổi phỏng vấn: <strong>"Có điều gì lẽ ra em nên hỏi mà chưa hỏi không ạ?"</strong>')}</p>

<h3>${t('Questions for each role', 'Câu hỏi cho từng vai')}</h3>
<p>${t('Use these with a real customer. Pick four or five; a conversation is not a form. Every one of them asks about something that happened or can be shown.', 'Dùng được với khách thật. Chọn bốn năm câu thôi; đây là buổi nói chuyện, không phải tờ khai. Câu nào cũng hỏi về chuyện đã xảy ra hoặc thứ đưa ra xem được.')}</p>
${da(t('The person who pays', 'Người trả tiền'), `<ol><li>${t('When did this last cost you money or a customer?', 'Lần gần nhất chuyện này làm anh mất tiền hoặc mất khách là khi nào?')}</li><li>${t('What have you tried already, and why did it stop?', 'Anh đã thử cách nào chưa, và vì sao dừng?')}</li><li>${t('Suppose it is a success in six months. What do you see that you do not see today?', 'Giả sử sáu tháng nữa thành công. Lúc đó anh thấy điều gì mà hôm nay chưa thấy?')}</li><li>${t('Who else has to agree?', 'Còn ai phải đồng ý nữa không?')}</li><li>${t('What must it never do?', 'Điều gì nó tuyệt đối không được làm?')}</li><li>${t('What range of money were you thinking of?', 'Anh đang nghĩ tới khoảng tiền nào?')}</li><li>${t('What happens if you do nothing?', 'Nếu không làm gì thì sao?')}</li></ol>`)}
${da(t('The team lead', 'Trưởng nhóm'), `<ol><li>${t('Walk me through yesterday, from the first hour.', 'Chị kể em nghe ngày hôm qua, từ giờ đầu tiên.')}</li><li>${t('Which day or hour is the worst, and why?', 'Ngày nào, giờ nào mệt nhất, vì sao?')}</li><li>${t('Who sees a new case first?', 'Việc mới tới thì ai thấy đầu tiên?')}</li><li>${t('What do new people get wrong in their first month?', 'Người mới tháng đầu hay sai chỗ nào?')}</li><li>${t('Which report do you fill in, and who reads it?', 'Chị phải làm báo cáo nào, và ai đọc nó?')}</li><li>${t('What are you afraid this project will change?', 'Chị ngại dự án này sẽ làm thay đổi điều gì?')}</li></ol>`)}
${da(t('The person who does the work', 'Người trực tiếp làm'), `<ol><li>${t('Could you do one now while I watch?', 'Bạn làm thử một việc cho mình xem được không?')}</li><li>${t('What do you do when the system does not know?', 'Khi phần mềm không có thông tin thì bạn làm sao?')}</li><li>${t('What do you keep on paper, in your phone or in your head?', 'Có gì bạn ghi ra giấy, lưu trong điện thoại, hay nhớ trong đầu không?')}</li><li>${t('What do you copy from one place to another?', 'Bạn phải chép cái gì từ chỗ này sang chỗ kia?')}</li><li>${t('Which case do you hope somebody else takes?', 'Loại việc nào bạn mong người khác nhận giúp?')}</li><li>${t('If one step could disappear, which one?', 'Nếu được bỏ một bước, bạn bỏ bước nào?')}</li></ol>`)}
${da(t('IT, the owner of the data', 'IT, người giữ dữ liệu'), `<ol><li>${t('Which table would you trust with your own money, and which not?', 'Bảng nào anh dám lấy tiền túi ra đảm bảo là đúng, bảng nào không?')}</li><li>${t('Who writes into this field: a person, an app, a night job?', 'Ô này do ai ghi: người, app, hay tác vụ chạy đêm?')}</li><li>${t('What changed in the last two years?', 'Hai năm nay hệ thống đổi những gì?')}</li><li>${t('How do I get read-only access, and how long does it take?', 'Em xin quyền chỉ đọc bằng cách nào, mất bao lâu?')}</li><li>${t('When must I not touch the system?', 'Giờ nào em không được đụng vào hệ thống?')}</li><li>${t('What broke last time somebody connected to it?', 'Lần trước có người nối vào thì hỏng chuyện gì?')}</li></ol>`)}
${da(t('Accounting', 'Kế toán'), `<ol><li>${t('Show me one line from the first paper to the final sum.', 'Chị chỉ em một dòng, từ tờ giấy đầu tiên tới con số cuối.')}</li><li>${t('Where do two sums have to match?', 'Hai con số nào bắt buộc phải khớp nhau?')}</li><li>${t('What do you correct by hand, and how do you mark it?', 'Chỗ nào chị sửa tay, và đánh dấu thế nào?')}</li><li>${t('On which date does everything have to be finished?', 'Tới ngày nào thì mọi thứ phải xong?')}</li><li>${t('Which mistake costs the most?', 'Sai chỗ nào thì tốn kém nhất?')}</li><li>${t('Who may see these numbers?', 'Ai được xem các con số này?')}</li></ol>`)}
${da(t('Their customer', 'Khách của khách'), `<ol><li>${t('When did you last have to ask them something?', 'Lần gần nhất chị phải hỏi họ là khi nào?')}</li><li>${t('What did you need to know at that moment?', 'Lúc đó chị cần biết điều gì?')}</li><li>${t('What did you do while you waited?', 'Trong lúc chờ chị làm gì?')}</li><li>${t('What would a wrong answer cost you?', 'Một câu trả lời sai làm chị thiệt hại gì?')}</li><li>${t('What do others do better?', 'Bên khác làm tốt hơn ở chỗ nào?')}</li><li>${t('What do you wish they told you without being asked?', 'Chị ước họ báo trước điều gì mà không đợi chị hỏi?')}</li></ol>`)}
<h3>${t('Watch the rules at work', 'Xem các quy tắc chạy thật')}</h3>
<p>${t('Now open <code>phong-van/1-dung.en.md</code>. Rule 2 in action:', 'Giờ hãy mở <code>phong-van/1-dung.vi.md</code>. Quy tắc 2 khi dùng thật:')}</p>
<blockquote><p>${t('<strong>Q: Where does the number 150 tickets a day come from?</strong><br>It is a guess. Whenever I walk past the room I hear phones ringing. Check it in the system.', '<strong>Hỏi: Con số trăm rưỡi phiếu một ngày anh lấy ở đâu?</strong><br>Anh ước chừng thôi. Đi ngang phòng lúc nào cũng nghe điện thoại reo. Em xem trong hệ thống ấy.')}</p></blockquote>
<p>${t('One question turned a "fact" into a guess, and Dung was not offended. Then Hanh, rule 1 followed by a number:', 'Một câu hỏi biến "sự thật" thành phỏng đoán, mà anh Dũng không hề phật ý. Tới chị Hạnh, quy tắc 1 rồi tới con số:')}</p>
<blockquote><p>${t('<strong>Q: How long does one ticket usually take?</strong><br>About three minutes. The report says several hours, because we close all tickets together at half past five, before going home. I still use that number in the monthly report.', '<strong>Hỏi: Một phiếu thường mất bao lâu?</strong><br>Chừng ba phút. Nhưng trên báo cáo ghi mấy tiếng, vì tụi chị đóng phiếu một lượt lúc năm rưỡi, trước khi về. Báo cáo tháng chị vẫn lấy số đó.')}</p></blockquote>
<p>${t(
    'Read that again. The official monthly report is wrong, everyone in the room knows it, and nobody told the boss. You could stare at the database for a week and never guess why.',
    'Đọc lại câu đó. Báo cáo tháng chính thức là sai, cả phòng đều biết, và chưa ai nói với sếp. Bạn có nhìn CSDL cả tuần cũng không đoán ra vì sao.')}</p>

<h3>${t('Write notes in four columns', 'Ghi chép thành bốn cột')}</h3>
<p>${t('Within an hour after each conversation, sort your notes. Memory fills the gaps with your own ideas very quickly.', 'Trong vòng một giờ sau mỗi cuộc nói chuyện, hãy sắp lại ghi chép. Trí nhớ sẽ rất nhanh lấp chỗ trống bằng ý của chính bạn.')}</p>
${bang([t('Fact (it happened)', 'Sự thật (đã xảy ra)'), t('Opinion or guess', 'Ý kiến, phỏng đoán'), t('Their exact words', 'Nguyên văn lời họ'), t('To check', 'Cần kiểm')], [
    [t('The March chatbot was switched off after two weeks', 'Chatbot tháng Ba bị tắt sau hai tuần'), t('150 tickets a day', '150 phiếu một ngày'), t('"This time I want real AI"', '"Lần này anh muốn AI thật"'), t('Count tickets per day', 'Đếm phiếu mỗi ngày')],
    [t('Tickets are closed together at 17:30', 'Phiếu được đóng một lượt lúc 17:30'), t('Three minutes per ticket', 'Ba phút một phiếu'), t('"Letting it talk to customers by itself, I would not dare"', '"Để nó tự nói với khách thì chị không dám"'), t('Time {{qs}} tickets', 'Bấm giờ {{qs}} phiếu')],
    [t('East depot drivers are called by phone', 'Tài xế kho Đông phải gọi điện mới hỏi được'), t('"All the data is there" (Khoa)', '"Dữ liệu đủ hết" (anh Khoa)'), t('"Copying codes back and forth"', '"Chép mã qua chép mã lại"'), t('Scans per depot', 'Số lượt quét theo kho')],
  ])}

<h3>${t('Put the conversations side by side', 'Đặt các cuộc nói chuyện cạnh nhau')}</h3>
<p>${t('The truth usually sits where two people disagree.', 'Sự thật thường nằm ở chỗ hai người nói khác nhau.')}</p>
${bang([t('Question', 'Câu hỏi'), t('Says one', 'Người này nói'), t('Says another', 'Người kia nói'), t('Settled by', 'Phân xử bằng')], [
    [t('How many tickets a day?', 'Mỗi ngày bao nhiêu phiếu?'), t('Dung: 150', 'Dũng: 150'), t('Nobody has counted', 'Chưa ai đếm'), t('SQL, lesson 1.5', 'SQL, bài 1.5')],
    [t('How long is one ticket?', 'Một phiếu mất bao lâu?'), t('Hanh: 3 minutes', 'Hạnh: 3 phút'), t('The report: several hours', 'Báo cáo: mấy tiếng'), t('A stopwatch, lesson 1.3', 'Bấm giờ, bài 1.3')],
    [t('Is delivery data complete?', 'Dữ liệu giao hàng có đủ không?'), t('Khoa: all of it', 'Khoa: đủ hết'), t('Linh: the East depot is often empty', 'Linh: kho Đông hay trống'), t('SQL, lesson 1.6', 'SQL, bài 1.6')],
    [t('Fast or correct?', 'Cần nhanh hay cần đúng?'), t('Dung: automatic answers', 'Dũng: trả lời tự động'), t('Vy: "Slow and correct is better"', 'Vy: "Thà chậm mà đúng"'), t('A decision in Chapter 2', 'Quyết định ở Chương 2')],
  ])}
${bay(t('Trap — believing the most important person.', 'Bẫy — tin người có chức cao nhất.'), t(
    'Dung decides about the money, but he has not answered a ticket for years. Khoa knows the database, but not that agents live without scans from the East depot. For each question ask: who <em>does</em> this every day?',
    'Anh Dũng quyết chuyện tiền, nhưng nhiều năm rồi anh không trả lời phiếu nào. Anh Khoa rành CSDL, nhưng không biết nhân viên đang phải sống thiếu lượt quét của kho Đông. Với mỗi câu hỏi, hãy tự hỏi: ai <em>làm</em> việc này mỗi ngày?'))}
${cl('warn', `<p>${t(
    '<strong>What people tell you in confidence.</strong> Dung says he may cut two jobs and asks you not to tell Hanh. Keep that out of shared notes, and never pretend not to know if somebody asks you directly. Lesson 2.6 shows what to do with it.',
    '<strong>Điều người ta nói riêng với bạn.</strong> Anh Dũng nói có thể giảm hai người và dặn đừng kể với chị Hạnh. Đừng ghi điều đó vào ghi chép dùng chung, và cũng đừng giả vờ không biết nếu có người hỏi thẳng. Bài 2.6 nói cách xử lý.')}</p>`)}
${cauAnh([
    ['Tell me about the last time this happened.', 'Kể cho tôi lần gần nhất chuyện này xảy ra.', 'Opening question in almost every interview', 'Câu mở đầu cho gần như mọi buổi'],
    ['Where does that number come from?', 'Con số đó lấy từ đâu ra?', 'Somebody quotes a number', 'Khi ai đó đưa ra một con số'],
    ['Could you show me?', 'Bạn cho tôi xem được không?', 'Somebody describes a screen or a file', 'Khi ai đó tả một màn hình hay tệp'],
    ['Let me say it back to make sure I got it right.', 'Để tôi nhắc lại xem mình hiểu đúng chưa.', 'Before you leave, or when your English lets you down', 'Trước khi ra về, hoặc khi nghe tiếng Anh không kịp'],
    ['What should I have asked, but did not?', 'Có điều gì tôi nên hỏi mà chưa hỏi không?', 'The last question', 'Câu cuối cùng'],
  ], en)}

${tap(en, t('interview Hanh, with CuongMini', 'phỏng vấn chị Hạnh cùng CuongMini'), 30, `<ol>
<li>${t('Open the chat on this page and paste:', 'Mở khung chat trên trang này và dán:')}
${chu(t(`You are Hanh, support team lead at a parcel company. You are polite but worried
that the project will cost your team their jobs. Facts you know: four agents;
Mondays are worst; tickets are closed together at 17:30; you think a ticket takes
three minutes; nobody uses the "type" column;
new tickets make no sound and each agent sees only her own. Answer briefly and only what I ask.
Do not help me. After 10 questions, stop and tell me which of my questions were
leading or about the future.`, `Bạn là chị Hạnh, trưởng nhóm chăm sóc khách của một công ty giao hàng. Chị lịch sự
nhưng lo dự án này làm nhân viên mất việc. Những điều chị biết: nhóm có bốn người;
thứ Hai mệt nhất; phiếu được đóng một lượt lúc 17:30; chị nghĩ một phiếu mất ba
phút; không ai dùng cột "loại";
phiếu mới không kêu và mỗi bạn chỉ thấy phiếu của mình. Trả lời ngắn, đúng điều được hỏi. Đừng giúp mình.
Sau 10 câu hỏi thì dừng, chỉ ra câu nào của mình là câu gợi ý sẵn hoặc hỏi về
tương lai.`))}</li>
<li>${t('Ask ten questions. Take notes in four columns.', 'Hỏi mười câu. Ghi chép theo bốn cột.')}</li>
<li>${t('Compare your facts with <code>2-hanh.en.md</code>.', 'So sự thật bạn có với <code>2-hanh.vi.md</code>.')}</li>
</ol>`, t('you found the 17:30 habit without mentioning it first, and at most two questions were leading.', 'bạn tìm ra thói quen 17:30 mà không tự nhắc tới trước, và nhiều nhất hai câu bị chê là gợi ý sẵn.'), null)}
${thuatNgu([
    [t('Leading question', 'Leading question (câu gợi ý sẵn)'), t('A question that contains the answer you hope for', 'Câu hỏi chứa sẵn câu trả lời mình mong')],
    [t('Open question', 'Open question (câu hỏi mở)'), t('Cannot be answered with yes or no', 'Không trả lời được bằng có hoặc không')],
  ], en)}
${tomTat([
    t('Past events are facts. Opinions about the future are politeness.', 'Chuyện đã xảy ra là sự thật. Ý kiến về tương lai thường chỉ là lịch sự.'),
    t('Every number has a birthplace. Go there.', 'Con số nào cũng có nơi sinh ra. Hãy tìm tới đó.'),
    t('Look for the places where two people disagree.', 'Tìm những chỗ hai người nói khác nhau.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-3-ngoi-canh', t('1.3 sitting next to Linh', '1.3 ngồi cạnh Linh'))}.</p>`,
});
