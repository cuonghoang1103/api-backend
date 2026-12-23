/** 9.6 — Chị Ngân không muốn dùng: chị đang giữ điều gì; mời chị thử đầu tiên; đọc mười chỗ sửa của chị thành yêu cầu; sửa công cụ. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-6-nguoi-khong-muon-doi', chuong: 9, so: '9.6',
  en: 'People who do not want it', vi: 'Người không muốn thay đổi',
  moTa: 'Ngan has answered customers for nine years and does not want your drafts. What is she protecting, and what do her ten corrections tell you?|||Chị Ngân trả lời khách đã chín năm và không muốn câu nháp của bạn. Chị đang giữ điều gì, và mười chỗ chị sửa nói với bạn điều gì?',
  L: (t, en) => `
<p class="lead">${t(
    'Monday, 18 January, step 2. You followed lesson 8.5 and chose the colleague who says that she is faster without it: Ngan. Now she sees the drafts. She presses Alt+4 each time, "I have to write this one myself", and types. She is not slower than Linh. At lunch she says: "I was here before you, and I will be here after you."',
    'Thứ Hai, 18/1, bậc 2. Bạn làm theo bài 8.5, chọn đúng người bảo rằng không có nó còn nhanh hơn: chị Ngân. Giờ chị thấy câu nháp rồi. Lần nào chị cũng bấm Alt+4, "phiếu này phải tự viết", rồi gõ. Chị không chậm hơn Linh. Bữa trưa chị nói: "Chị ở đây trước em, và em đi rồi chị vẫn ở đây."')}</p>
<p>${t('(Ngan’s nine years and her corrections are invented for this lesson. The drafts that she corrects are real answers of the model.)', '(Chín năm của chị Ngân và những chỗ chị sửa là đặt ra cho bài này. Còn các câu nháp chị sửa là câu trả lời thật của mô hình.)')}</p>

<h3>${t('Grandmother’s kitchen', 'Căn bếp của bà ngoại')}</h3>
<p>${t('You give your grandmother an electric rice cooker. She thanks you and puts it on the cupboard. Is she afraid of technology? She feels with her hand when the rice is ready, she has cooked for forty people at weddings, and now a button is supposed to know it better. If you say "it saves time", you have not understood what the pot was for.', 'Bạn tặng bà ngoại cái nồi cơm điện. Bà cảm ơn, rồi cất lên nóc tủ. Bà sợ công nghệ sao? Bà sờ tay là biết cơm chín, bà từng nấu đám cưới cho bốn chục người, vậy mà giờ một cái nút lại rành hơn bà. Bạn mà nói "cái này đỡ tốn giờ" thì bạn chưa hiểu cái nồi kia để làm gì.')}</p>

<h3>${t('What is she protecting?', 'Chị đang giữ điều gì?')}</h3>
<p>${t('"She resists change" is a description of your impatience. Assume that a person with nine years has a reason, and find out which one. There are not many:', '"Chị ấy chống thay đổi" là câu mô tả sự nóng ruột của bạn. Hãy tin rằng người có chín năm trong nghề thì phải có lý do, và đi tìm xem là lý do nào. Không có nhiều loại đâu:')}</p>
${bang([t('She protects', 'Giữ điều gì'), t('You hear', 'Bạn nghe thấy'), t('What helps', 'Cái gì giúp được'), t('What makes it worse', 'Cái gì làm tệ hơn')], [
    [t('Her customers', 'Khách của mình'), t('"Vy notices at once if a machine writes."', '"Máy viết là chị Vy biết liền."'), t('Let her change the wording for everybody', 'Để chị sửa lời văn cho cả nhóm cùng dùng'), t('"The customers do not mind."', '"Khách không để ý đâu chị."')],
    [t('Her skill', 'Tay nghề của mình'), t('"I am faster without it."', '"Không có nó chị còn nhanh hơn."'), t('Ask her which tickets are hard, and learn', 'Hỏi chị phiếu nào mới khó, và học'), t('Statistics about her speed', 'Đưa thống kê tốc độ của chị')],
    [t('Her job', 'Việc làm của mình'), t('nothing. She becomes silent when you come in', 'không gì cả. Bạn vào thì chị im'), t('The truth, from Dung and not from you (lesson 2.6)', 'Sự thật, từ anh Dũng chứ không phải từ bạn (bài 2.6)'), t('"Nobody will lose anything."', '"Không ai mất gì đâu."')],
    [t('Her evenings', 'Buổi tối của mình'), t('"And who repairs it when you are gone?"', '"Rồi em đi thì ai sửa?"'), t('The runbook, with a name in it (lesson 8.7)', 'Sổ tay, có ghi tên người (bài 8.7)'), t('"It never fails."', '"Nó không hỏng đâu."')],
    [t('Her memory', 'Chuyện cũ còn nhớ'), t('"We had a chatbot in March."', '"Hồi tháng Ba có con chatbot rồi."'), t('"What went wrong then?" and a real answer', '"Hồi đó hỏng ở đâu vậy chị?" và nghe thật'), t('"This one is different."', '"Lần này khác mà."')],
  ])}
<p>${t('You find out by sitting next to her, not by asking "why don’t you use it?" That question has only one polite answer. Ask instead: "Which of today’s messages would you never give to a machine?" Then keep quiet.', 'Muốn biết thì ngồi cạnh chị, đừng hỏi "sao chị không dùng?". Câu đó chỉ có một cách trả lời lịch sự. Hãy hỏi: "Trong các tin hôm nay, tin nào chị không bao giờ giao cho máy?" Rồi im lặng.')}</p>
${chu(t(`Ngan:  This one. "Never mind, then." Three words. Do you see it?
You:   ... No.
Ngan:  He is not asking about the parcel. He is leaving. If I send him the last scan
       now, we have lost him. I call him.
You:   How do you know?
Ngan:  He always writes with a smiley. Today he does not.`, `Ngân:  Tin này nè. "Thôi khỏi em." Ba chữ. Em thấy không?
Bạn:   ... Dạ không.
Ngân:  Ảnh đâu có hỏi đơn. Ảnh sắp bỏ mình đó. Giờ mà gửi ảnh cái lượt quét cuối là
       mất khách luôn. Chị gọi cho ảnh.
Bạn:   Sao chị biết?
Ngân:  Lúc nào ảnh nhắn cũng có mặt cười. Hôm nay không có.`))}
<p>${t('No label in your table covers "Never mind, then". She has just given you the most useful sentence of the month, and she is right to write such answers herself. Ask whether you may add the ticket to the difficult ones of lesson 7.1, with her name next to it.', 'Không nhãn nào trong bảng của bạn dành cho "Thôi khỏi em". Chị vừa cho bạn câu quý nhất trong tháng, và chị tự viết những câu như vậy là đúng. Hãy xin phép đưa phiếu đó vào bộ ca khó ở bài 7.1, ghi tên chị bên cạnh.')}</p>

<h3>${t('Make her the first tester', 'Mời chị thử đầu tiên')}</h3>
<p>${t('A fan tells you that it is nice. A sceptic tells you where it breaks. So do not try to convince her, hire her. Do not say "please try it", say what you need from her and for how long:', 'Người hâm mộ thì khen đẹp. Người hoài nghi thì chỉ cho bạn chỗ nó gãy. Vì vậy đừng cố thuyết phục, hãy "thuê" chị. Đừng nói "chị thử giúp em", hãy nói bạn cần gì ở chị và trong bao lâu:')}</p>
${chu(t(`"For ten tickets, would you do something for me? Take the draft, and change it until
you would put your own name under it. I do not want to know whether you like it. I want
to see what you change. Half an hour, and after that you decide whether you use it."`, `"Chị giúp em mười phiếu thôi được không? Chị lấy câu nháp, sửa tới khi chị dám ký tên
mình bên dưới. Em không hỏi chị có thích nó không. Em muốn xem chị sửa những gì.
Nửa tiếng thôi, xong rồi dùng hay không là chị quyết."`))}
<p>${t('She did it. The page keeps the draft and the sent text (lesson 6.6), so you can put them next to each other. Save her answers as <code>ngan-sua.csv</code> and read them with <code>sua_gi.py</code>:', 'Chị làm thật. Trang giữ cả câu nháp lẫn câu đã gửi (bài 6.6), nên bạn đặt chúng cạnh nhau được. Lưu các câu của chị thành <code>ngan-sua.csv</code>, và đọc bằng <code>sua_gi.py</code>:')}</p>
${chu(CODE['ngan-sua.csv'])}
${en ? '<p class="ghi-chu">Ten answers as Ngan sent them. Each begins with "Hello, shop …" and the name, uses "last night" and "today is the promised day" instead of dates, and ends with her name.</p>' : ''}
${da('<code>sua_gi.py</code>', py(CODE['sua_gi.py']))}
${bash('python3 sua_gi.py')}
${ra(OUT['9_sua'])}
${en ? '<p class="ghi-chu">10 drafts corrected and sent. Greets with the name of the shop: 10. Signs with her own name: 10. Says "last night", "today" instead of dates: 9. Changes a fact (time, order code): 0. Removes a superfluous sentence at the end: 3.</p>' : ''}
<p>${t('Read the fourth line first. No time and no order code was changed, in ten of ten cases. The strictest reader in the building trusts your numbers. Nearly everything else she does is one wish: it should sound as if a person speaks to a person whom she knows.', 'Đọc dòng thứ tư trước. Mười trên mười câu, không giờ nào, không mã đơn nào bị đổi. Người đọc khó tính nhất trong toà nhà tin con số của bạn. Gần như mọi thứ khác chị sửa đều là một mong muốn: câu trả lời phải nghe như người nói với người, mà người đó mình quen.')}</p>
<p>${t('<strong>But the zero says less than it seems to.</strong> The program sees what was changed, not what was left out. Read the pair of ticket 6054 with your own eyes:', '<strong>Nhưng con số 0 đó nói ít hơn bạn tưởng.</strong> Chương trình chỉ thấy điều bị đổi, không thấy điều bị bỏ. Hãy tự mắt đọc cặp câu của phiếu 6054:')}</p>
${chu(OUT['9_6054'])}
${en ? '<p class="ghi-chu">Draft: "… last scan: out for delivery at 09:06 on 24 November, the promised day was 22 November …" Sent: "Hello, shop An Khang, parcel CT120519 is out for delivery at 09:06 this morning. Ngan"</p>' : ''}
<p>${t('She dropped the promised day, and that parcel was two days late. Is it tact, because the shop knows it anyway? Or a habit that hides bad news? You cannot see that in the text. It is the one of her ten corrections that you should ask her about.', 'Chị bỏ hẳn ngày hẹn, mà đơn đó đã trễ hai ngày. Là khéo léo, vì đằng nào shop cũng biết rồi? Hay là một thói quen giấu tin xấu? Nhìn chữ thì không biết được. Trong mười chỗ chị sửa, đây là chỗ đáng đem đi hỏi chị.')}</p>

<h3>${t('Change the tool, not the person', 'Sửa công cụ, đừng sửa con người')}</h3>
${bang([t('Her correction', 'Chỗ chị sửa'), t('What you change', 'Bạn đổi gì'), t('Think first', 'Nghĩ kỹ trước đã')], [
    [t('The shop’s name', 'Tên shop'), t('The program puts it in front, it knows the name', 'Chương trình tự đặt lên đầu, nó biết tên mà'), t('The model still never sees the name (lesson 5.1)', 'Mô hình vẫn không bao giờ thấy tên đó (bài 5.1)')],
    [t('"last night", "today"', '"tối qua", "hôm nay"'), t('The program writes the day, when the ticket is <strong>opened</strong>', 'Chương trình viết ngày theo cách nói, vào lúc phiếu được <strong>mở</strong>'), t('A draft from the morning, sent the next day, would lie', 'Nháp soạn hôm nay mà mai mới gửi thì "tối qua" thành nói dối')],
    [t('Her signature', 'Chữ ký'), t('Nothing for now', 'Chưa đổi gì'), t('Under her name should stand only what she has read. An automatic signature makes that worthless', 'Dưới tên chị chỉ nên là thứ chị đã đọc. Ký tự động thì chữ ký mất giá trị')],
    [t('The last sentence', 'Câu thừa ở cuối'), t('One line fewer in the prompt, then through the gate of lesson 7.4', 'Bớt một ý trong lời hỏi, rồi đi qua cửa ở bài 7.4'), t('Compare with the old version, as always', 'So với bản cũ, như mọi khi')],
  ])}
<p>${t('The third line is the interesting one. She asked for a shortcut with her ten corrections, and the right answer is no, with a reason. She will respect this more than three yeses.', 'Dòng thứ ba mới hay. Mười chỗ sửa của chị là một lời xin cho nhanh hơn, và câu trả lời đúng là không, kèm lý do. Chị sẽ nể điều đó hơn ba lần gật đầu.')}</p>
<p>${t('On Friday Hanh shows the new version to the team and says one sentence: "The greeting is from Ngan." You did not say it, you only asked Hanh to. Ngan still writes half of her answers herself. That is fine. Your goal was correct answers in fifteen minutes, not obedience.', 'Thứ Sáu, chị Hạnh cho cả nhóm xem bản mới và nói một câu: "Lời chào là của chị Ngân." Bạn không nói câu đó, bạn chỉ nhờ chị Hạnh nói. Chị Ngân vẫn tự viết một nửa số câu trả lời. Vậy cũng được. Mục tiêu của bạn là câu trả lời đúng trong mười lăm phút, không phải là sự vâng lời.')}</p>
${bay(t('Trap — the list of those who do not use it.', 'Bẫy — danh sách ai chưa chịu dùng.'), t(
    'Dung sees that one of the two hardly presses "send as it is", and he can count who it is. Ask him to wait two weeks, and give him the reason: "She found three things that everybody else had accepted." If he orders her to use it, she will press the button without reading. Then you have lost your best check.',
    'Anh Dũng thấy một trong hai người hầu như không bấm "gửi nguyên", và anh đếm ra được là ai. Hãy xin anh đợi hai tuần, và nói lý do: "Chị ấy tìm ra ba chỗ mà mọi người khác đều bỏ qua." Anh mà ra lệnh phải dùng thì chị sẽ bấm nút mà không đọc. Lúc đó bạn mất người kiểm giỏi nhất.'))}
${cl('info', `<p>${t(`When it is not about a tool but about a quarrel in your own team: ${cs('agile-teamwork', 'agl-6-5-thanh-vien', 'difficult team members')}. <strong>Practise:</strong> ask CuongMini to play Ngan. "You have nine years of experience, you are polite, and you will not say why you do not use the tool unless the person asks a good question." You have won when you know what she protects, and she has not promised to use it.`, `Khi không phải chuyện công cụ mà là chuyện trong chính nhóm mình: ${cs('agile-teamwork', 'agl-6-5-thanh-vien', 'thành viên khó làm việc cùng')}. <strong>Tập nói:</strong> nhờ CuongMini đóng vai chị Ngân. "Chị có chín năm kinh nghiệm, lịch sự, và chỉ nói lý do không dùng công cụ khi người ta hỏi đúng câu." Bạn thắng khi biết chị đang giữ điều gì, mà chị không phải hứa là sẽ dùng.`)}</p>`)}
${cauAnh([
    ['Which of today’s messages would you never give to a machine?', 'Trong các tin hôm nay, tin nào chị không bao giờ giao cho máy?', 'Sitting next to a sceptic', 'Khi ngồi cạnh người hoài nghi'],
    ['Change it until you would put your own name under it.', 'Chị sửa tới khi chị dám ký tên mình bên dưới.', 'Asking a sceptic to test', 'Khi mời người hoài nghi thử'],
    ['The greeting is from Ngan.', 'Lời chào là của chị Ngân.', 'Giving credit in front of the team', 'Ghi công trước cả nhóm'],
  ], en)}
${tap(en, t('the doctor and the reminders', 'bác sĩ và tin nhắc'), 20, `<p>${t('At the clinic an old doctor writes all reminders by hand, on paper. The owner says: "He is just stubborn." Write three things he might be protecting, one question for each, and a job for him that takes half an hour.', 'Ở phòng khám, một bác sĩ lớn tuổi viết mọi lời nhắc bằng tay, trên giấy. Chủ phòng khám nói: "Ông ấy cố chấp thôi." Viết ba điều ông có thể đang giữ, mỗi điều một câu hỏi, và một việc nhờ ông làm mất nửa tiếng.')}</p>`,
    t('none of your questions begins with "why don’t you".', 'không câu hỏi nào bắt đầu bằng "sao bác không".'),
    `<p>${t('His patients ("Which patient would not understand a message on the telephone?"), his care ("What do you write that a machine would leave out?"), his memory ("Has something been sent wrongly before?"). The job: he corrects ten messages until he would sign them. Perhaps he adds one line, "come with your daughter", and that line is worth the whole project.', 'Bệnh nhân của ông ("Bệnh nhân nào nhận tin trên điện thoại sẽ không hiểu ạ?"), sự chăm chút của ông ("Bác hay viết thêm điều gì mà máy sẽ bỏ sót?"), chuyện cũ ("Trước đây có lần nào gửi nhầm chưa ạ?"). Việc nhờ: ông sửa mười tin tới khi dám ký tên. Có khi ông thêm một dòng, "nhớ đi cùng con gái", và dòng đó đáng giá cả dự án.')}</p>`)}
${thuatNgu([
    ['Adoption', t('People really use it, without being told', 'Người ta dùng thật, không cần ai nhắc')],
    [t('Sceptic', 'Người hoài nghi'), t('Somebody whose doubt has a reason', 'Người mà nỗi nghi ngờ có lý do')],
    [t('Champion', 'Champion (người ủng hộ)'), t('A user who explains it to the others', 'Người dùng tự đi giải thích cho người khác')],
  ], en)}
${tomTat([
    t('Ask what the person protects, not why she refuses.', 'Hỏi người ta đang giữ điều gì, đừng hỏi vì sao từ chối.'),
    t('Corrections are requirements, written for free.', 'Mỗi chỗ sửa là một yêu cầu, viết sẵn cho bạn miễn phí.'),
    t('Give the credit in front of the team.', 'Ghi công người ta trước cả nhóm.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-7-lab-buoi-demo', '🧪 Lab 9')}.</p>`,
});
