/** 8.8 — Sáng thứ Hai, trang trống trơn, mọi thứ xanh: máy chủ mới để giờ gốc. Chặn thiệt hại trước; nhắn anh Dũng; báo cáo không đổ lỗi. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-8-su-co', chuong: 8, so: '8.8',
  en: 'The incident', vi: 'Sự cố',
  moTa: 'Monday, 9:40, an empty list and no error anywhere. Stop the damage, tell Dung, find the cause, and write a report in which nobody is guilty.|||Thứ Hai, 9:40, một danh sách trống và không dòng lỗi nào. Chặn thiệt hại, nhắn anh Dũng, tìm nguyên nhân, và viết một báo cáo không ai có tội.',
  L: (t, en) => `
<p class="lead">${t(
    'Monday, 25 January, 9:40. The day before your last day. Your telephone rings, it is Hanh: "Vy is on the other line and shouting. She has been waiting since eight. But the page says that nobody is waiting." You open the page. She is right. It is empty, calm and beautiful.',
    'Thứ Hai, 25/1, 9:40. Mai là ngày cuối của bạn. Điện thoại reo, chị Hạnh: "Chị Vy đang la bên máy kia. Chờ từ tám giờ tới giờ. Mà trang thì ghi không có ai chờ hết." Bạn mở trang ra. Chị nói đúng. Nó trống trơn, yên ả và đẹp.')}</p>

<h3>${t('Water on the floor', 'Nước tràn ra sàn')}</h3>
<p>${t('You come home and stand in water. Do you look for the broken pipe first? No. You close the main valve, then you lift the carpet, and then you look for the pipe, with a torch and dry feet. An engineer’s reflex is the wrong way round: the riddle is so interesting. And meanwhile the water rises.', 'Bạn về nhà và giẫm phải nước. Bạn có đi tìm ống bể trước không? Không. Bạn khoá van tổng, rồi cuốn thảm lên, rồi mới cầm đèn đi tìm chỗ bể, chân đã khô. Phản xạ của kỹ sư thì ngược lại: câu đố hấp dẫn quá mà. Và trong lúc đó nước cứ dâng.')}</p>

<h3>${t('Minutes 0 to 5: close the valve', 'Phút 0 tới 5: khoá van')}</h3>
${bang([t('Time', 'Giờ'), t('What you do', 'Bạn làm gì'), t('What you do not do', 'Bạn không làm gì')], [
    ['9:41', t('"Hanh, everybody answers from the mailbox, like in October. Now."', '"Chị Hạnh ơi, cả nhóm trả lời trong hộp thư, như hồi tháng Mười. Ngay bây giờ ạ."'), t('Ask her to reload the page', 'Bảo chị tải lại trang xem')],
    ['9:43', t('Count: how many messages since 8:00? {{v_den}}. Two people take the oldest first', 'Đếm: từ 8:00 tới giờ bao nhiêu tin? {{v_den}}. Hai người làm từ tin cũ nhất'), t('Look for the bug', 'Đi tìm lỗi')],
    ['9:45', t('Three lines to Dung', 'Ba dòng cho anh Dũng'), t('Wait until you know more', 'Đợi biết rõ hơn rồi mới nhắn')],
  ])}
<p>${t('This works only because the old way still exists. In lesson 6.5 the stop left the list and the facts alive, here even the list is wrong. So the runbook has number 6: use the mailbox. Whoever switches off the old way on the first day has no valve.', 'Làm được vậy chỉ vì cách cũ vẫn còn đó. Ở bài 6.5, nút dừng để lại danh sách và sự thật, còn ở đây tới danh sách cũng sai. Vì vậy sổ tay mới có mục 6: dùng hộp thư. Ai bỏ cách cũ ngay ngày đầu thì không còn cái van nào.')}</p>
${chu(t(`9:45  to Dung, Hanh, Khoa
The assistant has shown an empty list since this morning. {{v_den}} shops wrote, the oldest
at 8:02. The team has been answering from the mailbox since 9:41, oldest first.
We do not know the cause yet. Next message at 10:15, also if there is no news.

10:15
All {{v_den}} are answered. Cause found: since last night the clock of the server has
been 7 hours behind. The page stays off until that is repaired and tested.
Next message at 11:30.

11:30
Repaired, tested by Khoa and Linh. The page is on again. No shop received a wrong
answer from it. Report tomorrow at 10:00, one page.`, `9:45  gửi anh Dũng, chị Hạnh, anh Khoa
Từ sáng nay trợ lý hiện danh sách trống. Có {{v_den}} shop đã nhắn, sớm nhất lúc
8:02. Cả nhóm trả lời trong hộp thư từ 9:41, tin cũ trước.
Bên em chưa biết nguyên nhân. 10:15 em nhắn tiếp, kể cả khi chưa có gì mới.

10:15
Đã trả lời đủ {{v_den}} tin. Tìm ra nguyên nhân: từ tối qua, đồng hồ máy chủ chậm
7 tiếng. Trang vẫn tắt cho tới khi sửa và thử xong.
11:30 em nhắn tiếp.

11:30
Đã sửa, anh Khoa và Linh đã thử. Trang chạy lại rồi. Không shop nào nhận câu trả
lời sai từ trang. 10:00 mai có báo cáo, một trang.`))}
<p>${t('Four things in each message: what people notice, what is being done for them, what you know and do not know, and when you write again. The last one is the most important. It saves you twelve telephone calls while you are thinking.', 'Tin nào cũng có bốn thứ: mọi người thấy gì, đang làm gì cho họ, biết gì và chưa biết gì, và khi nào nhắn tiếp. Thứ cuối quan trọng nhất. Nó đỡ cho bạn mười hai cuộc gọi trong lúc đang suy nghĩ.')}</p>

<h3>${t('Minutes 5 to 35: now the pipe', 'Phút 5 tới 35: giờ mới tới cái ống')}</h3>
<p>${t('Begin with the question that solves most incidents: what has changed since it last worked? On Saturday all was well. "Nothing," says Khoa. Then: "Well, on Sunday I moved everything to the new server. It is much faster." Ask the new machine, as you once asked the old one, with <code>hoi_may.py</code>. Eleven lines, and one of them reads:', 'Bắt đầu bằng câu hỏi giải được phần lớn sự cố: từ lần cuối nó còn chạy tới giờ, cái gì đã đổi? Thứ Bảy vẫn ổn. "Có đổi gì đâu", anh Khoa nói. Rồi: "À, Chủ nhật anh chuyển hết sang máy chủ mới. Nhanh hơn nhiều." Hãy hỏi cái máy mới, như bạn từng hỏi cái máy cũ, bằng <code>hoi_may.py</code>. Mười một dòng, và một dòng ghi:')}</p>
${ra('giờ trên máy                     25/01/2027 02:58, lệch giờ gốc +0000')}
${en ? '<p class="ghi-chu">Time on this machine: 02:58, distance to UTC: +0000.</p>' : ''}
<p class="ghi-chu">${t('(Date and hour belong to the story. On our test machine, with the time zone set to UTC, the line has exactly this form.)', '(Ngày giờ là của câu chuyện. Trên máy thử của bọn mình, khi đặt múi giờ UTC, dòng này in ra đúng dạng như vậy.)')}</p>
<p>${t('It is 9:58. The new server runs on UTC, like most servers in the world. The database of Co Trang writes Vietnamese time, and writes nowhere that it does. So your program compares "ticket from 8:02" with "now it is 2:58" and concludes: that ticket has not arrived yet. No error, no crash. Every single line of the program did what it says.', 'Bây giờ là 9:58. Máy chủ mới chạy giờ gốc UTC, như phần lớn máy chủ trên đời. CSDL của Cò Trắng ghi giờ Việt Nam, và không ghi ở đâu là nó ghi giờ Việt Nam. Thế là chương trình của bạn so "phiếu lúc 8:02" với "bây giờ là 2:58" rồi kết luận: phiếu đó chưa tới. Không lỗi, không sập. Dòng mã nào cũng làm đúng điều nó viết.')}</p>
<p>${t('Do not believe it, reproduce it. <code>su_co.py</code> runs the same page with the same tickets of 24 November, only with the time zone of the new server:', 'Đừng tin, hãy dựng lại. <code>su_co.py</code> chạy đúng trang đó với đúng các phiếu ngày 24/11, chỉ đổi múi giờ thành của máy mới:')}</p>
${da('<code>su_co.py</code>', py(CODE['su_co.py']))}
${bash('python3 su_co.py')}
${ra(OUT['8_su_co'])}
${en ? '<p class="ghi-chu">9:40: the page believes it is 02:40 and shows 0 tickets, in truth {{v_den}} have arrived. 15:30: it shows {{v_hien_chieu}}, in truth {{v_den_chieu}}. Opening each ticket at 15:30: {{v_sai}} show wrong facts, without any error message, for example "arrived at the depot" although the parcel was delivered at 12:12.</p>' : ''}
<p>${t('Now you see how lucky the morning was. The empty list was loud, a customer shouted. The second half would have been silent: in the afternoon the morning’s tickets appear, Linh opens them, and {{v_sai}} times the page tells her with a straight face that a delivered parcel is still at the depot. The facts on the page, the part that everybody trusts.', 'Giờ bạn mới thấy buổi sáng còn may. Danh sách trống thì ồn ào, có khách la. Nửa sau thì sẽ im lặng: buổi chiều, phiếu của buổi sáng hiện ra, Linh mở, và {{v_sai}} lần trang nói tỉnh bơ rằng đơn đã giao vẫn còn nằm ở kho. Mà đó là phần sự thật trên trang, phần ai cũng tin.')}</p>

<h3>${t('The repair, and the way it goes in', 'Cách chữa, và đường nó đi vào')}</h3>
<p>${t('Khoa can set the clock of the machine, and he does, that closes the valve for today. But the next server will come. The program must not depend on it. One new file, and one line at the top of each program that is started:', 'Anh Khoa chỉnh lại múi giờ của máy được, và anh làm ngay, vậy là hôm nay yên. Nhưng rồi sẽ có máy chủ tiếp theo. Chương trình không được phụ thuộc vào chuyện đó. Một tệp mới, và một dòng ở đầu mỗi chương trình được gọi:')}</p>
${py(CODE['dong_ho.py'])}
${ma('diff', OUT['8_diff_1_2'])}
${bash('python3 su_co.py da-sua')}
${ra(OUT['8_su_co_sua'])}
<p>${t('Also today, also on the day before your last, it goes through the gate: package 1.2, change request, Khoa presses. An incident is the moment in which everybody wants to skip the steps, and the moment in which the second mistake happens.', 'Hôm nay cũng vậy, sát ngày cuối cũng vậy, nó phải đi qua cửa: gói 1.2, phiếu thay đổi, anh Khoa bấm. Sự cố là lúc ai cũng muốn bỏ qua các bước, và cũng là lúc lỗi thứ hai xảy ra.')}</p>

<h3>${t('Tuesday, 10:00: one page without a culprit', 'Thứ Ba, 10:00: một trang không có thủ phạm')}</h3>
<p>${t('"Khoa forgot the time zone" is true and useless. Next year another person will forget something else. Ask instead: why could one person’s forgetting stay unnoticed for 100 minutes? There you find things that can be repaired.', '"Anh Khoa quên múi giờ" thì đúng, và vô dụng. Sang năm sẽ có người khác quên chuyện khác. Hãy hỏi: vì sao một người quên mà 100 phút không ai biết? Ở đó mới có những thứ sửa được.')}</p>
${chu(t(`Empty list on 25 January                             for Dung, Hanh, Khoa

What the shops felt   {{v_den}} shops waited, the longest 1 hour 39 minutes. No wrong answer.
Timeline              Sun 22:00 new server · Mon 8:02 first message · 9:40 Vy calls
                      9:41 mailbox · 10:15 all answered · 11:30 repaired and tested
Cause                 The program trusted the clock of the machine. The new machine
                      runs on UTC. Our mistake, since version 1.0.
Why nobody saw it     The signal "waiting tickets" was green: an empty list has no
                      waiting tickets. The signal "clock" would have rung, but its own
                      schedule "8 to 17" uses the same wrong clock. The watchman was
                      still asleep, until 15:00.
What helped           The mailbox still worked. Everybody knew number 6.

We change             1. The program sets its own time and refuses to run otherwise.
                         Done, version 1.2.
                      2. Moving to a new server: hoi_may.py first, then compare the two
                         printouts. In the runbook since today. Khoa.
                      3. The watchman runs day and night. Every morning at 8:00 it writes
                         "I am here" into the team chat. No message means trouble.
                         By 29 January. Hanh reads, Khoa sets it up.`, `Danh sách trống ngày 25/1                            gửi anh Dũng, chị Hạnh, anh Khoa

Các shop chịu gì      {{v_den}} shop phải chờ, lâu nhất 1 giờ 39 phút. Không có câu trả lời sai.
Diễn biến             CN 22:00 máy chủ mới · T2 8:02 tin đầu tiên · 9:40 chị Vy gọi
                      9:41 hộp thư · 10:15 trả lời đủ · 11:30 sửa và thử xong
Nguyên nhân           Chương trình tin đồng hồ của máy. Máy mới chạy giờ UTC.
                      Lỗi của bên em, có từ bản 1.0.
Vì sao không ai thấy  Tín hiệu "phiếu chờ" xanh: danh sách trống thì không có phiếu
                      nào chờ. Tín hiệu "đồng hồ" đáng lẽ phải kêu, nhưng lịch chạy
                      "8 tới 17" của nó cũng dùng chính cái đồng hồ sai đó. Người gác
                      còn ngủ, tới tận 15:00.
Điều đã giúp          Hộp thư vẫn dùng được. Ai cũng thuộc mục 6.

Sẽ đổi                1. Chương trình tự đặt giờ của mình, sai giờ thì không chạy.
                         Xong, bản 1.2.
                      2. Chuyển máy chủ: chạy hoi_may.py trước, rồi so hai bản in.
                         Đã vào sổ tay từ hôm nay. Anh Khoa.
                      3. Người gác chạy cả ngày lẫn đêm. Mỗi sáng 8:00 nó nhắn "tôi đây"
                         vào nhóm chat. Không thấy tin là có chuyện.
                         Trước 29/1. Chị Hạnh đọc, anh Khoa cài.`))}
<p>${t('Read "Why nobody saw it" twice. In lesson 8.6 you wrote <code>*/5 8-17 * * 1-6</code> into the scheduler, and it looked reasonable, to us as well. But eight o’clock on the new server is three in the afternoon in Vietnam. A watchman must not share a clock, a cable or a power socket with the thing he watches.', 'Đọc mục "Vì sao không ai thấy" hai lần. Ở bài 8.6, bạn đã ghi <code>*/5 8-17 * * 1-6</code> vào bộ hẹn giờ, và nó trông hợp lý, cả với bọn mình. Nhưng tám giờ trên máy chủ mới là ba giờ chiều ở Việt Nam. Người gác không được dùng chung đồng hồ, chung dây mạng hay chung ổ điện với thứ mà mình canh.')}</p>
<p>${t('Look at the second change. The line about the clock had been on Khoa’s printout since 7 January. We even told you to look at it twice. Nobody compared, because nobody had a reason to. That is not carelessness, that is a missing step.', 'Nhìn thay đổi thứ hai. Dòng về đồng hồ đã nằm trong tờ in của anh Khoa từ 7/1. Bọn mình còn dặn bạn nhìn nó hai lần. Không ai so, vì không ai có lý do để so. Đó không phải là cẩu thả, đó là một bước còn thiếu.')}</p>
${cl('info', `<p>${t(`More about reports that prevent the next incident: ${cs('observability-monitoring', 'obs-11-4-ban-ghi-lai', 'the written record')}. Roles in a big incident: ${cs('incident-response', 'ir-5-1-vai-tro', 'incident command')} (being written). <strong>Practise:</strong> ask CuongMini to play Dung at 9:50. He asks "Whose fault is it?" three times. You have done well if he goes back to work, and nobody has been named.`, `Đọc thêm về báo cáo ngăn được sự cố kế tiếp: ${cs('observability-monitoring', 'obs-11-4-ban-ghi-lai', 'bản ghi lại')}. Các vai trong một sự cố lớn: ${cs('incident-response', 'ir-5-1-vai-tro', 'chỉ huy sự cố')} (đang soạn). <strong>Tập nói:</strong> nhờ CuongMini đóng vai anh Dũng lúc 9:50. Anh hỏi "Lỗi của ai?" ba lần. Bạn làm tốt nếu anh quay lại làm việc, mà không có tên ai bị nhắc.`)}</p>`)}
${bay(t('Trap — "it is fixed, no need to bother the shops".', 'Bẫy — "sửa rồi, khỏi báo khách làm gì".'), t(
    'This time no wrong answer left the house. If one had, you would have to find each of them in the log and write to each shop, with the sentence from lesson 6.5. A customer forgives a mistake that you report. The same mistake, found by the customer on Thursday, is a lie.',
    'Lần này không câu trả lời sai nào bay đi. Nếu có, bạn phải lần từng câu trong nhật ký và nhắn từng shop, bằng câu đã soạn sẵn ở bài 6.5. Khách tha cho một lỗi mà bạn tự báo. Cũng lỗi đó mà thứ Năm khách tự tìm ra thì thành lời nói dối.'))}
${cauAnh([
    ['We do not know the cause yet. I will write again at 10:15.', 'Bên em chưa biết nguyên nhân. 10:15 em nhắn tiếp.', 'Five minutes after it began', 'Năm phút sau khi sự cố bắt đầu'],
    ['What has changed since it last worked?', 'Từ lần cuối nó còn chạy tới giờ, cái gì đã đổi?', 'First question about the cause', 'Câu đầu tiên khi tìm nguyên nhân'],
    ['The question is why nobody could notice it.', 'Câu hỏi là vì sao không ai nhận ra được.', 'Somebody asks who did it', 'Khi có người hỏi ai gây ra'],
  ], en)}
${tap(en, t('three lines at 7:10', 'ba dòng lúc 7:10'), 15, `<p>${t('The clinic’s program has sent 60 patients a reminder with yesterday’s date. The first patients are already on their way. It is 7:10, the doctor calls you. Write down your first three actions with the time, and the first message to the doctor.', 'Chương trình của phòng khám đã gửi cho 60 bệnh nhân tin nhắc ghi ngày hôm qua. Mấy bệnh nhân đầu đã lên đường. Bây giờ là 7:10, bác sĩ gọi bạn. Viết ba việc đầu tiên kèm giờ, và tin nhắn đầu tiên cho bác sĩ.')}</p>`,
    t('none of your three actions is looking for the bug.', 'không việc nào trong ba việc là đi tìm lỗi.'),
    `<p>${t('7:11 switch the program off, before the 8:00 round goes out. 7:13 list of the 60 patients to the reception, those with an appointment today first, they call. 7:20 message: "60 patients received a wrong date. The reception is calling them now, today’s patients first. Whoever comes by mistake is seen. We do not know the cause. I will write at 8:00." The second sentence of the doctor’s own rule: nobody is sent home.', '7:11 tắt chương trình, trước lượt gửi 8:00. 7:13 đưa quầy danh sách 60 bệnh nhân, ai có lịch hôm nay thì gọi trước. 7:20 nhắn: "60 bệnh nhân nhận tin sai ngày. Quầy đang gọi, người có lịch hôm nay trước. Ai lỡ tới nhầm thì vẫn được khám. Chưa biết nguyên nhân. 8:00 em nhắn tiếp." Câu "vẫn được khám" phải hỏi bác sĩ trước khi viết.')}</p>`)}
${thuatNgu([
    [t('Mitigation', 'Mitigation (chặn thiệt hại)'), t('Ending the harm, before the cause is known', 'Chấm dứt cái hại, khi chưa biết nguyên nhân')],
    ['Postmortem', t('The written report after an incident', 'Báo cáo viết sau sự cố')],
    ['UTC', t('The world’s reference time. Vietnam is 7 hours ahead', 'Giờ gốc của thế giới. Việt Nam đi trước 7 tiếng')],
  ], en)}
${tomTat([
    t('Close the valve, then look for the pipe.', 'Khoá van trước, rồi mới tìm chỗ bể.'),
    t('Say when you will write again, and do it.', 'Nói khi nào nhắn tiếp, và làm đúng vậy.'),
    t('Do not ask who. Ask why it could stay unnoticed.', 'Đừng hỏi ai. Hãy hỏi vì sao không ai nhận ra.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-9-lab-trien-khai', '🧪 Lab 8')}.</p>`,
});
