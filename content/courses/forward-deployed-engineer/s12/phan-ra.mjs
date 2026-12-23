/** 12.2 — Năm đề phân rã có bấm giờ. Mọi công ty và con số trong đề là ĐẶT RA; lĩnh vực lấy theo tin tuyển ở bài 12.1. Mỗi đề có thẻ sự thật cho người đóng vai. */
import { bai, bang, bay, cauAnh, chu, cl, cs, da, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

/** Một đề: câu mở, thẻ cho người đóng vai (chỉ nói khi được hỏi), một cách cắt tốt, chỗ hay trượt. */
const de = (t, { so, linhVuc, mo, the, cat, truot }) => `
<h4>${t(`Case ${so}: ${linhVuc[0]}`, `Đề ${so}: ${linhVuc[1]}`)}</h4>
<p><strong>"${t(...mo)}"</strong></p>
${da(t('Card for whoever plays the customer. Only answer what is asked', 'Thẻ cho người đóng vai khách. Hỏi tới đâu nói tới đó'), `<ul>${the.map((x) => `<li>${t(...x)}</li>`).join('\n')}</ul>`)}
${da(t('One good way to cut it. Open after your own', 'Một cách cắt tốt. Tự làm xong rồi mở'), `<ul>${cat.map((x) => `<li>${t(...x)}</li>`).join('\n')}</ul>
<p><strong>${t('Where people slip', 'Chỗ hay trượt')}:</strong> ${t(...truot)}</p>`)}`;

export default bai({
  slug: 'fde-12-2-case-phan-ra', chuong: 12, so: '12.2',
  en: 'Decomposition cases', vi: 'Đề phân rã',
  moTa: 'Five vague sentences from HR, accounting, maps, a steel hall and a hotel chain. A clock, a card for your partner and a scale of ten points.|||Năm câu mơ hồ, từ phòng nhân sự, kế toán, bản đồ, xưởng thép và một chuỗi khách sạn. Có đồng hồ, có thẻ cho người tập cùng và thang mười điểm.',
  L: (t, en) => `
<p class="lead">${t(
    '"Our staff ask HR questions all day long. We want a chatbot." Then the interviewer leans back and looks at you. The clock is running. What is your first sentence?',
    '"Nhân viên bên anh hỏi phòng nhân sự suốt ngày. Anh muốn một con chatbot." Rồi người phỏng vấn ngả lưng ra ghế, nhìn bạn. Đồng hồ đang chạy. Câu đầu tiên của bạn là gì?')}</p>
${cl('info', `<p>${t(`How to cut a problem, and the plan for 45 minutes: ${fd('fde-2-1-phan-ra', 'lesson 2.1')}. Drawing servers and databases is another round: ${cs('interview-prep', 'pv-7-3-system-design', 'system design')}. Here you only practise. All firms and figures are invented; the fields are those of the ads in lesson 12.1.`, `Cách cắt một bài toán, và kế hoạch cho 45 phút: ${fd('fde-2-1-phan-ra', 'bài 2.1')}. Vẽ máy chủ với cơ sở dữ liệu là một vòng khác: ${cs('interview-prep', 'pv-7-3-system-design', 'system design')}. Ở đây chỉ luyện. Công ty và con số đều là đặt ra; lĩnh vực thì theo các tin tuyển ở bài 12.1.`)}</p>`)}

<h3>${t('The first three minutes, twice', 'Ba phút đầu, hai lần')}</h3>
<p>${t('Same sentence, two applicants. Read both aloud.', 'Cùng một câu, hai ứng viên. Hãy đọc to cả hai.')}</p>
${chu(t(`A   Okay! So I would use RAG. We put the HR handbook into a vector database, and
    then a model like Claude answers. For the front end maybe Zalo or a web page.
    For security we use login ...
    (Four minutes. The interviewer has not said one word.)

B   May I ask a few things first? Who is asked the most, and by whom?
    - Ms Thu. By everybody, about 35 times a day.
B   Has somebody counted that?
    - I counted yesterday.
B   What do they ask?
    - How many days of leave they have left. More than half of it.
B   And where does Ms Thu look that up?
    - In her Excel file. She updates it at the end of the month.
B   So on the 20th, even she does not really know?
    - ... No. She calls the department.
B   Then let me say it back: people do not ask because there is no chatbot. They ask
    because nobody can see the number. If I build a bot on that file, it will give a
    wrong answer, politely and at once. May I show you what I would do first?`, `A   Dạ! Vậy em sẽ dùng RAG. Mình đưa sổ tay nhân sự vào cơ sở dữ liệu vector, rồi một
    mô hình như Claude trả lời. Giao diện thì chắc Zalo hoặc một trang web.
    Bảo mật thì mình có đăng nhập ...
    (Bốn phút. Người phỏng vấn chưa nói được chữ nào.)

B   Em hỏi mấy điều trước được không ạ? Ai bị hỏi nhiều nhất, và ai hỏi?
    - Chị Thu. Ai cũng hỏi, một ngày chừng 35 lần.
B   Có ai đếm con số đó chưa ạ?
    - Hôm qua anh đếm.
B   Họ hỏi gì ạ?
    - Còn bao nhiêu ngày phép. Hơn một nửa là câu đó.
B   Rồi chị Thu tra ở đâu ạ?
    - Trong file Excel của chị. Cuối tháng chị mới cập nhật.
B   Vậy ngày 20 thì chính chị cũng không biết chắc?
    - ... Ừ. Chị phải gọi hỏi phòng ban.
B   Em xin nhắc lại: mọi người hỏi không phải vì thiếu chatbot. Họ hỏi vì không ai nhìn
    thấy con số đó. Nếu em dựng bot trên file này, nó sẽ trả lời sai, vừa lễ phép vừa
    nhanh. Em trình bày việc em sẽ làm đầu tiên được không ạ?`))}
<p>${t('A knows more technology, perhaps. B has found out in five questions that the project would have failed. B has not solved anything yet, and is already ahead.', 'A có khi biết nhiều công nghệ hơn. B thì sau năm câu hỏi đã tìm ra là dự án này sẽ hỏng. B chưa giải được gì, mà đã đi trước.')}</p>

<h3>${t('Five questions that nearly always fit', 'Năm câu hỏi gần như lúc nào cũng dùng được')}</h3>
<ol>
<li>${t('Who has the problem, and how often?', 'Ai gặp vấn đề, bao lâu một lần?')}</li>
<li>${t('What happens today, step by step, the last time it happened?', 'Lần gần nhất chuyện đó xảy ra, người ta đã làm từng bước thế nào?')}</li>
<li>${t('Where does the information come from, and is it right?', 'Thông tin lấy ở đâu ra, và nó có đúng không?')}</li>
<li>${t('What would be different if it worked? Which number?', 'Nếu làm được thì điều gì khác đi? Con số nào?')}</li>
<li>${t('What must never happen?', 'Chuyện gì tuyệt đối không được xảy ra?')}</li>
</ol>
<p>${t('Learn the order by heart, not the words. When you are nervous, you can hold on to it.', 'Hãy thuộc thứ tự, không cần thuộc từng chữ. Lúc run, bạn có cái để bám vào.')}</p>

<h3>${t('Five cases', 'Năm đề')}</h3>
<p>${t('One a day, 45 minutes each. With a friend: give her the card. Alone: ask CuongMini, "Play the customer in this case. Here is your card. Only answer what I ask. Do not help me. After 45 minutes give me points with this scale." Then paste the card and the scale.', 'Mỗi ngày một đề, mỗi đề 45 phút. Có bạn tập cùng thì đưa bạn ấy cái thẻ. Tập một mình thì nhờ CuongMini: "Đóng vai khách trong đề này. Đây là thẻ của bạn. Chỉ trả lời điều tôi hỏi. Đừng gợi ý. Hết 45 phút thì chấm tôi theo thang này." Rồi dán thẻ và thang điểm vào.')}</p>
${de(t, { so: 1, linhVuc: ['human resources', 'nhân sự'],
    mo: ['Our staff ask HR questions all day long. We want a chatbot.', 'Nhân viên bên anh hỏi phòng nhân sự suốt ngày. Anh muốn một con chatbot.'],
    the: [['420 employees, three people in HR. About 35 questions a day, counted once, yesterday.', '420 nhân viên, phòng nhân sự ba người. Chừng 35 câu hỏi một ngày, mới đếm một lần, hôm qua.'], ['More than half: "How many days of leave do I have left?" The rest: insurance, forms, pay slips.', 'Hơn một nửa: "Em còn mấy ngày phép?" Còn lại: bảo hiểm, biểu mẫu, phiếu lương.'], ['The leave stands in Ms Thu’s Excel file, updated at the end of the month from paper forms.', 'Số phép nằm trong file Excel của chị Thu, cuối tháng mới nhập từ đơn giấy.'], ['The handbook is from 2024 and has been changed twice, by email.', 'Sổ tay nhân sự có từ 2024, đã sửa hai lần, bằng email.'], ['Nobody may see the pay of another person. That happened once, there was trouble.', 'Không ai được thấy lương của người khác. Từng bị một lần, rất ầm ĩ.']],
    cat: [['Goal: nobody has to ask how many days are left. Today about 20 questions a day.', 'Mục tiêu: không ai phải hỏi còn mấy ngày phép. Hôm nay chừng 20 câu một ngày.'], ['The path of one case: leave taken → paper form → Thu’s pile → end of the month → file. The number is wrong for up to a month. This is the place.', 'Đường đi của một ca: nghỉ phép → đơn giấy → chồng giấy của chị Thu → cuối tháng → file. Con số sai tới cả tháng. Chỗ hỏng nằm ở đây.'], ['Version one: the form goes in on the day it is signed, and everybody sees his or her own number after login. No AI at all.', 'Bản một: đơn ký ngày nào nhập ngày đó, và ai cũng tự xem được số của mình sau khi đăng nhập. Chưa có AI nào.'], ['Second: the handbook in one valid version. Only then a search with the source shown.', 'Thứ hai: sổ tay còn đúng một bản có hiệu lực. Sau đó mới tới tìm kiếm có kèm nguồn.'], ['Left out: pay. Biggest risk: Thu enters forms late, as before. Cheap test: two weeks with one department.', 'Bỏ ra: lương. Rủi ro lớn nhất: đơn vẫn nhập trễ như cũ. Cách thử rẻ: hai tuần với một phòng.']],
    truot: ['they begin with the handbook, because a chatbot likes documents, and never ask what the most frequent question is.', 'bắt đầu từ cuốn sổ tay, vì chatbot hợp với tài liệu, mà không hỏi câu nào được hỏi nhiều nhất.'] })}
${de(t, { so: 2, linhVuc: ['accounting', 'kế toán'],
    mo: ['Closing the month takes nine days. Make it three.', 'Chốt sổ tháng mất chín ngày. Làm sao còn ba ngày cho chị.'],
    the: [['Five of the nine days are waiting: for invoices from 14 branches. Two always come last.', 'Năm trong chín ngày là ngồi chờ: chờ hoá đơn từ 14 chi nhánh. Hai chi nhánh lúc nào cũng gửi sau cùng.'], ['Two days: 2,000 lines of the bank statement are matched by hand.', 'Hai ngày: khớp tay 2.000 dòng sao kê ngân hàng.'], ['Mistakes are found on day eight. Then everything goes back.', 'Tới ngày thứ tám mới thấy sai. Rồi mọi thứ phải làm lại.'], ['The chief accountant signs. She is liable for it by law.', 'Kế toán trưởng ký. Theo luật, chị chịu trách nhiệm.'], ['Nobody has ever asked the two late branches why.', 'Chưa ai từng hỏi hai chi nhánh gửi trễ là vì sao.']],
    cat: [['Goal: from nine to three working days, without more corrections afterwards.', 'Mục tiêu: từ chín xuống ba ngày làm việc, mà sau đó không phải sửa nhiều hơn.'], ['Follow one invoice: sold on the 3rd, in a drawer until the 31st, in accounting on the 5th of the next month. For 28 days nobody touches it.', 'Đi theo một hoá đơn: chi nhánh bán ngày 3, giấy nằm trong ngăn kéo tới ngày 31, tới phòng kế toán ngày 5 tháng sau. Hai mươi tám ngày nằm trong ngăn kéo.'], ['Five of nine is waiting. No program that calculates faster touches it.', 'Năm trong chín là chờ. Không chương trình tính nhanh nào đụng tới phần đó.'], ['First: invoices come in during the month, a list shows every morning what is missing from whom. Call the two late branches.', 'Trước tiên: hoá đơn gửi dần trong tháng, sáng nào cũng có danh sách ai còn thiếu gì. Gọi cho hai chi nhánh hay trễ.'], ['Then match the bank lines: equal amount and equal code by rule, the rest on a list for a person. Count how many remain before talking about AI.', 'Rồi khớp sao kê: trùng số tiền và trùng mã thì khớp bằng luật, còn lại vào danh sách cho người xem. Đếm xem còn bao nhiêu đã, rồi hãy nói tới AI.'], ['The program never posts by itself. It suggests, she signs. Nothing new is switched on between the 25th and the 5th.', 'Chương trình không bao giờ tự ghi sổ. Nó đề nghị, chị ký. Từ ngày 25 tới mùng 5 không bật thứ gì mới.'], ['Biggest risk: the two branches stay late. Cheap test: one month, only these two, sending every week. Left out: posting.', 'Rủi ro lớn nhất: hai chi nhánh vẫn gửi trễ. Thử rẻ: một tháng, chỉ hai chi nhánh đó, gửi mỗi tuần. Bỏ ra: phần ghi sổ.']],
    truot: ['they automate the two days that are interesting and leave the five that are boring.', 'tự động hoá hai ngày thú vị, và bỏ mặc năm ngày nhàm chán.'] })}
${de(t, { so: 3, linhVuc: ['maps and delivery', 'bản đồ và giao hàng'],
    mo: ['Our drivers lose a lot of time finding the right entrance of apartment blocks. Can AI solve that?', 'Tài xế bên anh mất nhiều thời gian tìm đúng cửa vào chung cư. AI giải được không em?'],
    the: [['300 drivers. At apartment blocks a delivery takes about six minutes longer. A guess of the team leader.', '300 tài xế. Giao ở chung cư lâu hơn chừng sáu phút. Trưởng nhóm đoán vậy.'], ['40 buildings make up half of all these deliveries.', '40 toà nhà chiếm một nửa số lần giao kiểu này.'], ['Experienced drivers know the entrances. They write hints in a Zalo group.', 'Tài xế lâu năm biết cửa nào. Họ mách nhau trong nhóm Zalo.'], ['The pin on the map lies in the middle of the building. GPS jumps between tall houses.', 'Ghim trên bản đồ nằm giữa toà nhà. GPS nhảy lung tung giữa nhà cao tầng.'], ['Some entrances are only open for delivery until 21:00.', 'Có cửa chỉ cho giao hàng tới 21:00.']],
    cat: [['Goal: at the 40 buildings, no more than two minutes longer than at an ordinary house.', 'Mục tiêu: ở 40 toà nhà, từ lúc tới nơi tới lúc đưa hàng không lâu hơn nhà thường quá hai phút.'], ['Follow one delivery: at the pin, around the building, call the customer, find the entrance, hand over. Time each part.', 'Đi theo một lần giao: tới ghim, vòng quanh toà nhà, gọi khách, tìm ra cửa, đưa hàng. Bấm giờ từng đoạn.'], ['First measure: minutes between arriving and handing over, for 40 buildings and for ordinary houses. Six minutes is a guess.', 'Đo trước: số phút từ lúc tới nơi tới lúc đưa hàng, ở 40 toà và ở nhà thường. Sáu phút mới là đoán.'], ['The knowledge exists. It is in the heads of the old drivers.', 'Kiến thức đã có sẵn. Nó nằm trong đầu các tài xế cũ.'], ['Version one: 40 buildings, one point on the map, one photo, opening times. Three experienced drivers do it in a week.', 'Bản một: 40 toà, mỗi toà một điểm trên bản đồ, một tấm hình, giờ mở cửa. Ba tài xế lâu năm làm trong một tuần.'], ['Second: a button "the entrance was somewhere else". Two reports for the same place: somebody checks.', 'Thứ hai: một nút "cửa ở chỗ khác". Hai người báo cùng một chỗ thì có người đi kiểm.'], ['Biggest risk: the six minutes are lost in the lift, not at the entrance. Cheap test: one afternoon beside a driver.', 'Rủi ro lớn nhất: sáu phút nằm ở thang máy chứ không ở cửa. Thử rẻ: đi cùng một tài xế một buổi.'], ['Left out: finding entrances from thousands of stopping points. Following drivers all day is personal data. Say so.', 'Bỏ ra: suy ra cửa từ hàng nghìn điểm dừng. Theo dõi vị trí tài xế cả ngày là dữ liệu cá nhân. Hãy nói ra.']],
    truot: ['they design a model for the whole city, although 40 buildings are half of the problem.', 'thiết kế mô hình cho cả thành phố, trong khi 40 toà nhà đã là một nửa vấn đề.'] })}
${de(t, { so: 4, linhVuc: ['a steel hall', 'xưởng thép'],
    mo: ['The cutting machines stop again and again. I want an AI that warns me before.', 'Máy cắt cứ dừng hoài. Anh muốn AI báo trước cho anh.'],
    the: [['Four machines, together about six stops a week.', 'Bốn máy, cộng lại chừng sáu lần dừng một tuần.'], ['The stops are in a notebook, by hand: time and "machine 3 stopped". Rarely a reason.', 'Lần dừng ghi tay trong sổ: giờ và "máy 3 dừng". Ít khi ghi lý do.'], ['There are no sensors. The machines are from 2009.', 'Không có cảm biến nào. Máy từ năm 2009.'], ['The shift leader says, if asked: "Half of the time we simply have no steel at the table."', 'Trưởng ca nói, nếu được hỏi: "Nửa số lần là do hết thép trên bàn thôi."'], ['One hour of standing costs about 4 million.', 'Dừng một giờ mất chừng 4 triệu.']],
    cat: [['Goal: from six stops to three a week; measure the hours too.', 'Mục tiêu: từ sáu lần dừng xuống ba lần một tuần; đo cả số giờ.'], ['Follow the last stop: it stops, who notices, who is called, what is waited for, when does it run again?', 'Đi theo lần dừng gần nhất: máy dừng, ai thấy, gọi ai, chờ gì, chạy lại lúc nào?'], ['There is nothing yet from which a model could learn. Say it kindly and early.', 'Chưa có gì để mô hình học. Hãy nói nhẹ nhàng, và nói sớm.'], ['Two weeks: a sheet with five boxes for the reason, at each machine. That costs one afternoon.', 'Hai tuần: ở mỗi máy một tờ giấy có năm ô lý do để đánh dấu. Tốn một buổi chiều.'], ['If half is missing steel: this is a question of supply. A lamp that calls the store is enough.', 'Nếu một nửa là hết thép: đây là chuyện cấp hàng. Một cái đèn gọi kho là đủ.'], ['What remains: which machine, which part? Perhaps a replacement every six weeks solves it.', 'Phần còn lại: máy nào, bộ phận nào? Có khi cứ sáu tuần thay một lần là xong.'], ['Biggest risk: nobody fills in the sheet. Cheap test: one machine, three days. Left out: sensors and AI, until the sheets show what is left.', 'Rủi ro lớn nhất: không ai điền tờ giấy. Thử rẻ: một máy, ba ngày. Bỏ ra: cảm biến và AI, tới khi mấy tờ giấy cho thấy còn lại gì.']],
    truot: ['they accept the word "AI" from the question and never ask whether anything has been recorded.', 'nhận luôn chữ "AI" trong câu hỏi, và không hỏi xem đã có gì được ghi lại chưa.'] })}
${de(t, { so: 5, linhVuc: ['a hotel chain, in English', 'chuỗi khách sạn, làm bằng tiếng Anh'],
    mo: ['We run 40 hotels in three countries. Every morning each manager decides which rooms to repair first. Do it with AI.', 'We run 40 hotels in three countries. Every morning each manager decides which rooms to repair first. Do it with AI.'],
    the: [['5,200 rooms. Requests come by app, by telephone and on paper, in three languages.', '5.200 phòng. Yêu cầu sửa tới qua ứng dụng, điện thoại và giấy, bằng ba thứ tiếng.'], ['The same broken shower is often reported three times.', 'Một vòi sen hỏng hay bị báo ba lần.'], ['Two or three technicians per hotel. They know the building better than anybody.', 'Mỗi khách sạn hai, ba thợ. Họ rành toà nhà hơn ai hết.'], ['A closed room costs a night. But water near electricity must never wait.', 'Phòng đóng cửa thì mất tiền một đêm. Nhưng nước rỉ gần điện thì không bao giờ được chờ.'], ['The managers decide well, when they have a list. They spend an hour a day making the list.', 'Quản lý quyết rất ổn, khi đã có danh sách. Họ mất một giờ mỗi ngày để làm ra danh sách đó.']],
    cat: [['Goal: the list is ready at 7:00. Deciding was never the problem.', 'Mục tiêu: 7:00 có sẵn danh sách. Chuyện quyết định vốn không phải vấn đề.'], ['Steps: collect three channels → same thing reported twice → kind of damage → dangerous? → order → person confirms.', 'Các bước: gom ba kênh → báo trùng → loại hỏng hóc → có nguy hiểm không → xếp thứ tự → người xác nhận.'], ['Biggest risk: something dangerous slips down the list. So danger is a rule and goes to the top, no model may put it lower. Cheap test: the 200 old requests below.', 'Rủi ro lớn nhất: một chỗ nguy hiểm bị trôi xuống dưới. Vì vậy nguy hiểm là luật, luôn lên đầu, không mô hình nào được hạ nó xuống. Thử rẻ: 200 yêu cầu cũ ở ý dưới.'], ['A model fits for reading three languages and finding doubles. Check it on 200 old requests that a technician has labelled.', 'Mô hình hợp với việc đọc ba thứ tiếng và tìm báo trùng. Kiểm nó trên 200 yêu cầu cũ do thợ gán nhãn.'], ['Version one: one hotel, two weeks. Count how often the manager changes the order. Left out: deciding.', 'Bản một: một khách sạn, hai tuần. Đếm xem quản lý đổi thứ tự bao nhiêu lần. Bỏ ra: phần quyết định.']],
    truot: ['they replace the decision, which works, instead of the list, which costs an hour.', 'đi thay phần quyết định, vốn đang ổn, thay vì phần làm danh sách, vốn mất một giờ.'] })}

<h3>${t('Give yourself points', 'Tự chấm điểm')}</h3>
<p>${t('Record the 45 minutes, listen the next day, and be strict. For two-point lines: 0 no, 1 half, 2 clearly.', 'Ghi âm 45 phút đó, hôm sau nghe lại, và chấm cho nghiêm. Dòng hai điểm: 0 là không, 1 là một nửa, 2 là rõ ràng.')}</p>
${bang([t('What can be heard on the recording', 'Nghe được gì trong bản ghi âm'), t('Points', 'Điểm')], [
    [t('In the first five minutes only questions, and one of them about the last real case', 'Năm phút đầu chỉ có câu hỏi, trong đó có câu về một ca thật gần nhất'), '2'],
    [t('Asked where the information comes from and whether it is right', 'Đã hỏi thông tin lấy ở đâu và có đúng không'), '2'],
    [t('Goal in one sentence with a number, and the customer said yes to it', 'Mục tiêu trong một câu, có con số, và khách đã gật'), '1'],
    [t('Followed one case from beginning to end and marked where the time is lost', 'Đi theo một ca từ đầu tới cuối và chỉ ra chỗ mất thời gian'), '2'],
    [t('A first version that is useful alone, and what is left out was said', 'Bản đầu tiên đứng riêng cũng có ích, và nói rõ bỏ lại gì'), '1'],
    [t('The biggest risk, with a cheap test', 'Rủi ro lớn nhất, kèm cách thử rẻ'), '1'],
    [t('Reacted to a hint, and finished in time', 'Có phản ứng với gợi ý, và xong đúng giờ'), '1'],
  ])}
<p>${t('Below 7: do the same case again tomorrow, not a new one. (The scale is ours. No company has published one.)', 'Dưới 7: mai làm lại đúng đề đó, đừng sang đề mới. (Thang này của bọn mình. Chưa thấy công ty nào công bố thang của họ.)')}</p>

<h3>${t('Mistakes that end the round', 'Lỗi làm hỏng cả vòng')}</h3>
${bang([t('Mistake', 'Lỗi'), t('What to say instead', 'Nói gì thay vào')], [
    [t('A solution in the first minute', 'Phút đầu đã có giải pháp'), t('"I have an idea, but may I ask three things first?"', '"Em có một ý, nhưng cho em hỏi ba điều trước."')],
    [t('A box with "AI" in the drawing', 'Trong hình vẽ có một ô ghi "AI"'), t('What goes in, what comes out, how do I check it?', 'Vào cái gì, ra cái gì, kiểm bằng cách nào?')],
    [t('Silence for two minutes', 'Im lặng hai phút'), t('"I am deciding between two ways: ..."', '"Em đang phân vân giữa hai cách: ..."')],
    [t('Defending an idea against a hint', 'Cãi lại lời gợi ý'), t('"Good point. Then I would change this:"', '"Dạ đúng ạ. Vậy em đổi chỗ này:"')],
  ])}
${bay(t('Trap — a learned text.', 'Bẫy — bài thuộc lòng.'), t(
    'After ten cases you have a beautiful text: "First I would clarify the stakeholders." Interviewers hear it every week. The questions must grow out of the last answer. In case 4 the best question is "What does the shift leader say?", and it stands in no guide.',
    'Tập mười đề xong, bạn có một bài văn rất đẹp: "Trước hết em xin làm rõ các bên liên quan." Người phỏng vấn tuần nào cũng nghe. Câu hỏi phải mọc ra từ câu trả lời vừa rồi. Ở đề 4, câu hay nhất là "Trưởng ca nói sao ạ?", và không sách nào ghi câu đó.'))}
${cauAnh([
    ['May I ask a few questions before I suggest anything?', 'Em hỏi vài câu trước khi đề xuất được không ạ?', 'Your first sentence', 'Câu đầu tiên của bạn'],
    ['Can we walk through the last time this happened?', 'Mình đi lại từng bước lần gần nhất chuyện này xảy ra nhé?', 'To get from opinions to facts', 'Để đi từ ý kiến sang sự thật'],
    ['I would not use AI for this part. A rule is enough.', 'Phần này em sẽ không dùng AI. Một luật là đủ.', 'Showing judgement', 'Cho thấy bạn biết cân nhắc'],
    ['If I only had two weeks, I would do this part.', 'Nếu chỉ có hai tuần, em sẽ làm phần này.', 'Choosing the first version', 'Khi chọn bản đầu tiên'],
  ], en)}
${tap(en, t('write a sixth case', 'viết đề thứ sáu'), 40, `<p>${t('Take an office that you know: the training office of your school, a clinic, your aunt’s shop. Write the vague sentence, five facts for the card, and one fact that turns everything round. Give it to a friend and play the customer.', 'Chọn một nơi bạn biết: phòng đào tạo của trường, phòng khám, tiệm của cô bạn. Viết câu mơ hồ, năm sự thật cho cái thẻ, và một sự thật làm đảo ngược mọi thứ. Đưa cho bạn bè làm, còn bạn đóng vai khách.')}</p>`,
    t('your friend found the turning fact, or you know which question would have found it.', 'bạn của bạn tìm ra sự thật đảo ngược đó, hoặc bạn biết câu hỏi nào sẽ tìm ra nó.'),
    `<p>${t('"Students do not come to the consultation hours. We need an app for appointments." Card: Monday 9 to 10, everybody has class then · 3 students a week · the questions come by email at night, about 40 · two lecturers answer, one does not. The turning fact: the hour lies in the middle of the timetable. No app repairs that.', '"Sinh viên không tới giờ tư vấn. Cần làm app đặt lịch." Thẻ: thứ Hai 9 tới 10 giờ, giờ đó ai cũng có tiết · mỗi tuần 3 bạn tới · câu hỏi gửi qua email buổi tối, chừng 40 · hai thầy cô trả lời, một người thì không. Sự thật đảo ngược: giờ tư vấn nằm ngay giữa thời khoá biểu. Không app nào chữa được.')}</p>`)}
${thuatNgu([
    [t('Case', 'Case (đề tình huống)'), t('A short invented problem to think about aloud', 'Một bài toán ngắn, đặt ra, để nghĩ thành tiếng')],
    [t('Clarifying question', 'Clarifying question (câu hỏi làm rõ)'), t('A question whose answer changes your plan', 'Câu hỏi mà câu trả lời làm bạn đổi kế hoạch')],
    [t('Walking skeleton', 'Walking skeleton'), t('The smallest version that goes from beginning to end', 'Bản nhỏ nhất mà đi được từ đầu tới cuối')],
  ], en)}
${tomTat([
    t('First ask, then say the goal back, then cut.', 'Hỏi trước, nhắc lại mục tiêu, rồi mới cắt.'),
    t('Follow one case and look for the waiting.', 'Đi theo một ca, và tìm chỗ nằm chờ.'),
    t('Useful alone, small, and say what is left out.', 'Nhỏ, đứng riêng cũng có ích, và nói rõ bỏ lại gì.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-3-take-home', t('12.3 the task at home', '12.3 bài làm ở nhà'))}.</p>`,
});
