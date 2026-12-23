/** 10.3 — Hồ sơ bàn giao có máy soát: tên người chứ không phải phòng ban, người thay, đã làm thử; nơi thứ hai cho bản sao lưu; danh sách chưa xong; quyền trả lại. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-10-3-ban-giao', chuong: 10, so: '10.3',
  en: 'The handover', vi: 'Buổi bàn giao',
  moTa: 'A name for everything, a second name for the day the first one is ill, and the list of what is not finished.|||Việc gì cũng có một cái tên, có tên thứ hai cho ngày người thứ nhất ốm, và danh sách những gì chưa xong.',
  L: (t, en) => `
<p class="lead">${t(
    'Back to Tuesday, 26 January, the last day. (You have just seen what February will be like. Keep it in mind.) At 14:00 Dung, Hanh, Khoa and you sit at one table. At 17:00 your account on the server is closed. What has to be true at 17:01?',
    'Quay lại thứ Ba, 26/1, ngày cuối cùng. (Bạn vừa thấy trước tháng Hai sẽ ra sao. Hãy nhớ lấy.) 14:00, anh Dũng, chị Hạnh, anh Khoa và bạn ngồi chung một bàn. 17:00, tài khoản của bạn trên máy chủ bị khoá. Tới 17:01, điều gì phải đúng?')}</p>
${cl('info', `<p>${t(`Handing <em>code</em> to another developer (map, risks, upgrade notes): ${cs('doc-code-cu-va-refactor', 'lgc-9-3-ban-giao', 'lesson 9.3 of the legacy code course')}. Here the people who take over are not developers.`, `Bàn giao <em>mã nguồn</em> cho một lập trình viên khác (bản đồ, rủi ro, ghi chú nâng cấp): ${cs('doc-code-cu-va-refactor', 'lgc-9-3-ban-giao', 'bài 9.3 khoá đọc code cũ')}. Ở đây, người nhận không phải lập trình viên.`)}</p>`)}

<h3>${t('Two weeks with somebody else’s cat', 'Hai tuần trông mèo giùm')}</h3>
<p>${t('Your neighbour goes away. A bad one says "it is easy, she eats everything" and is gone. A good one leaves a sheet: food, how much, the vet’s number, she hides under the bed when it thunders. He names a cousin who has the second key. And before he leaves, <em>you</em> feed the cat once while he watches.', 'Hàng xóm đi vắng. Người vô tâm nói "dễ lắm, nó ăn gì cũng được" rồi đi mất. Người chu đáo để lại một tờ giấy: ăn gì, bao nhiêu, số của bác sĩ thú y, trời sấm thì nó chui xuống gầm giường. Họ ghi tên một người em họ giữ chìa khoá thứ hai. Và trước khi đi, <em>bạn</em> tự cho mèo ăn một lần trong lúc họ đứng xem.')}</p>

<h3>${t('Who has it from Wednesday?', 'Từ thứ Tư, ai giữ?')}</h3>
<p>${t('One line for each thing that somebody has to look after. Here is the first list, <code>ban-giao-dau.csv</code>, written on Monday evening. Read it before you read on. What would go wrong?', 'Mỗi thứ cần có người trông là một dòng. Đây là danh sách đầu, <code>ban-giao-dau.csv</code>, viết tối thứ Hai. Đọc nó trước đã, rồi hãy đọc tiếp. Chỗ nào sẽ hỏng?')}</p>
${ma('text', CODE['ban-giao-dau.csv'])}
${en ? '<p class="ghi-chu">thing, who has it, who stands in, where it is written, last tried on, tried by whom. Rows: the running page (Khoa, "you") · backup ("IT", nobody, tried by "you") · drafts still right (Hanh, Ngan) · teaching new people (Ngan, Hanh) · the monthly bill of the model (Dung, Dung) · the Friday report (Hanh, Khoa, never tried).</p>' : ''}
<p>${t('Then let a program read it, one that is not polite. Save as <code>ban_giao.py</code>:', 'Rồi để một chương trình không biết nể nang đọc nó. Lưu thành <code>ban_giao.py</code>:')}</p>
${da('<code>ban_giao.py</code>', py(CODE['ban_giao.py']))}
${bash('python3 ban_giao.py ban-giao-dau.csv viec-con-mo.csv')}
${ra(OUT['10_ban_giao_dau'])}
${en ? '<p class="ghi-chu">{{bg_sai}} complaints. "The page: your name is still there, and from the 27th you are not." "Backup: IT is not the name of a person." "If IT is ill, who does it?" "You have tried it, IT has not." "The bill: Dung is ill, who does it?" "There is no file hop-dong.md." "Last tried on 8 January, more than a week ago." "The Friday report: nobody has tried it." Then the access that you give back on the 26th.</p>' : ''}
${bang([t('Rule', 'Luật'), t('Because', 'Vì')], [
    [t('A person, not a department', 'Tên người, không phải tên phòng'), t('"IT does the backup" means that each of two people believes the other one does it', '"IT lo sao lưu" nghĩa là hai người, ai cũng tưởng người kia lo')],
    [t('A second person', 'Có người thứ hai'), t('Hanh has a child, Khoa has holidays, both have the flu in the same week', 'Chị Hạnh có con nhỏ, anh Khoa có ngày phép, và có tuần cả hai cùng cúm')],
    [t('Tried within the last week, by that person. The list has a column for who', 'Chính người đó đã làm thử, trong vòng một tuần. Danh sách có cột ghi ai thử'), t('What you showed them is not what they can do', 'Thứ bạn cho xem không phải là thứ họ làm được')],
    [t('The paper exists', 'Tờ giấy có thật'), t('"It is in the contract" and nobody knows where the contract is', '"Có ghi trong hợp đồng đó", mà không ai biết hợp đồng nằm đâu')],
  ])}
<p>${t('After an afternoon of work, and one missing page that you now had to write (<code>TIEN-MO-HINH.md</code>, about the monthly bill):', 'Sau một buổi chiều chữa lại, và sau khi viết nốt một trang còn thiếu (<code>TIEN-MO-HINH.md</code>, về hoá đơn hằng tháng):')}</p>
${da(t('<code>ban-giao.csv</code>, <code>viec-con-mo.csv</code> and the missing page', '<code>ban-giao.csv</code>, <code>viec-con-mo.csv</code> và trang còn thiếu'), ma('text', CODE['ban-giao.csv']) + ma('text', CODE['viec-con-mo.csv']) + chu(CODE['TIEN-MO-HINH.md']))}
${bash('python3 ban_giao.py ban-giao.csv viec-con-mo.csv')}
${ra(OUT['10_ban_giao'])}
<p>${t('The program can check that a name stands there. It cannot check that the person knows about it. Read the list aloud at the table, and each one says "yes, that is me".', 'Chương trình kiểm được là có một cái tên. Nó không kiểm được là người đó có biết hay không. Hãy đọc to danh sách ở bàn họp, và từng người nói "đúng, việc đó của tôi".')}</p>

<h3>${t('The second place for the backup', 'Nơi thứ hai cho bản sao lưu')}</h3>
<p>${t('Look at the corrected list again. The line "backup" has become "rebuild on another computer from the USB disk". Having made a copy is not the thing that has to be tried. Coming back from it is.', 'Nhìn lại danh sách đã chữa. Dòng "bản sao lưu" đã thành "dựng lại trên máy khác từ ổ USB". Thứ cần làm thử không phải là chép được một bản. Là từ bản đó mà quay lại được.')}</p>
<p>${t('Lab 8 left an open point: all backups lie on the same disk as the page. Khoa has decided: an <strong>encrypted</strong> USB disk in his drawer, changed every Friday. (Encrypted, because it holds messages of customers, and a drawer is not a safe.) Copying is one line. Knowing that the copy is good takes the rest. Save as <code>chep_noi_hai.py</code>, next to <code>van_hanh.py</code>:', 'Lab 8 để lại một chỗ hở: mọi bản sao lưu đều nằm cùng ổ đĩa với trang. Anh Khoa đã quyết: một ổ USB <strong>có mã hoá</strong> trong ngăn kéo của anh, thứ Sáu nào cũng đổi. (Mã hoá, vì trong đó có lời nhắn của khách, mà ngăn kéo thì không phải két sắt.) Chép thì chỉ một dòng. Biết chắc bản chép còn tốt thì cần mấy dòng còn lại. Lưu thành <code>chep_noi_hai.py</code>, cạnh <code>van_hanh.py</code>:')}</p>
${py(CODE['chep_noi_hai.py'])}
<p>${t('We tried it first without a disk, and then with a folder that only looked like one:', 'Bọn mình thử trước khi có ổ, rồi thử với một thư mục chỉ trông giống ổ đĩa:')}</p>
${bash('python3 chep_noi_hai.py /media/usb-khoa')}
${ra(OUT['10_noi_hai_thieu'] + '\n\n' + OUT['10_noi_hai'])}
${en ? '<p class="ghi-chu">First: "I do NOT see /media/usb-khoa. The disk is not plugged in, or the network is down." Then: "Copied and opened there: {{d_phieu}} tickets …" and "BUT both places are on the same disk. If it dies, you lose both."</p>' : ''}
<p>${t('The last line is the point. On Linux, a folder <code>/media/usb-khoa</code> can exist while nothing is plugged in. Everything is copied without an error, onto the same disk, for months. (We have run this on one computer with folders, not with a real USB disk. Do that in the lab.)', 'Dòng cuối mới là chỗ đáng tiền. Trên Linux, thư mục <code>/media/usb-khoa</code> vẫn có thể tồn tại khi chẳng cắm gì vào. Mọi thứ được chép không một lỗi, lên đúng cái ổ cũ, suốt mấy tháng. (Bọn mình mới chạy trên một máy với các thư mục, chưa thử với ổ USB thật. Bạn thử điều đó trong lab.)')}</p>

<h3>${t('Now the server is dead', 'Giờ thì máy chủ chết hẳn')}</h3>
<p>${t('A copy that nobody has ever come back from is a hope. So we took an empty folder, as if it were a new computer, and allowed ourselves only what lies on the disk. The first attempt failed: <code>khoi-phuc</code> worked, and then the page did not start. The customer’s system was not connected yet, and nobody had loaded the tickets of the day. No paper said so. Now one does. Add these lines to the end of <code>SO-TAY-VAN-HANH.md</code>:', 'Bản sao mà chưa ai từng quay lại từ đó thì mới chỉ là một niềm hy vọng. Vậy nên bọn mình lấy một thư mục trống, coi như máy mới, và chỉ cho phép dùng những gì nằm trên ổ. Lần đầu hỏng: <code>khoi-phuc</code> được, rồi trang không bật lên. Hệ thống của khách chưa nối lại, và chưa ai nạp phiếu trong ngày. Không tờ giấy nào ghi điều đó. Giờ thì có. Thêm mấy dòng này vào cuối <code>SO-TAY-VAN-HANH.md</code>:')}</p>
${chu(CODE['SO-TAY-MUC-7.md'].trim())}
${en ? '<p class="ghi-chu">Number 7: the server is completely dead, rebuild on another computer. Needed: the disk (encrypted, password in an envelope with Tam), the package and its sixteen characters, two programs. Copy into an empty folder · install and choose the version · unpack the settings that Hanh had changed · connect the customer’s system again · restore the newest copy · load the tickets, then switch on · in real use: real clock, scheduler and service. Every Friday: plug in, copy, remove properly, put away. What lies in a drawer deletes nothing; old copies go when the disk is plugged in again.</p>' : ''}
<p>${t('Following exactly these steps, with a ticket that Linh had answered before the backup and a <code>bac.json</code> that Hanh had changed:', 'Làm đúng từng bước đó, với một phiếu Linh đã trả lời trước lúc sao lưu và một tệp <code>bac.json</code> chị Hạnh đã sửa:')}</p>
${ra(OUT['10_may_chet'])}
${en ? '<p class="ghi-chu">Restored · new tickets loaded · switched on. Last lines: the answered ticket is still answered, and the file of Hanh is back.</p>' : ''}
<p>${t('(<code>nap</code> says "51", because the file with the drafts had to be made again. The ticket that Linh had answered stays answered: 21 are waiting, not 22.)', '(<code>nap</code> ghi "51" vì tệp câu nháp phải làm lại từ đầu. Phiếu Linh đã trả lời thì vẫn là đã trả lời: còn 21 phiếu chờ, không phải 22.)')}</p>

<h3>${t('What is not finished', 'Những gì chưa xong')}</h3>
<p>${t('Nothing is ever finished. The question is only whether they hear it from you today, or find it in April. Four entries, each with a person, a date, and what happens if nobody does it:', 'Chẳng có gì xong hẳn bao giờ. Chỉ còn hai khả năng: hôm nay họ nghe bạn nói, hoặc tháng Tư họ tự tìm ra. Bốn mục, mỗi mục có người, có ngày, và chuyện gì xảy ra nếu không ai làm:')}</p>
${bang([t('Open', 'Còn mở'), t('Who, until', 'Ai, trước ngày'), t('If nobody does it', 'Không ai làm thì')], [
    [t('Tell the shops the promised day when a parcel is accepted', 'Báo ngày hẹn cho shop ngay lúc nhận hàng'), t('Dung, 15 February', 'anh Dũng, 15/2'), t('They go on asking when nothing is late', 'Họ vẫn hỏi khi đơn chưa hề trễ')],
    [t('The watchman says "I am here" every morning at 8:00', 'Mỗi sáng 8:00 người gác nhắn "tôi đây"'), t('you, 26 February', 'bạn, 26/2'), t('If the watchman dies, nobody notices', 'Người gác chết thì không ai biết')],
    [t('Read the key with <code>bi_mat.doc</code>, not from the environment', 'Đọc khoá bằng <code>bi_mat.doc</code>, không qua biến môi trường'), t('you, 26 February', 'bạn, 26/2'), t('Whoever gets onto the server can read it', 'Ai vào được máy chủ là đọc được')],
    [t('The key of the accounting software has no end date', 'Khoá phần mềm kế toán chưa có ngày hết hạn'), t('Tam, 29 January', 'chị Tâm, 29/1'), t('One day receipts can no longer be written', 'Một ngày nào đó phiếu thu không ghi được')],
  ])}
<p>${t('The first line comes from the meeting in lesson 9.3. Dung did ask the sales team, and the answer was: "The date is on the slip, small, at the bottom right." So the shops <em>are</em> told, and nobody reads it. It becomes one sentence in the message that they get anyway. (The answer of the sales team is invented. That {{p_som_pct}} of 100 questions come before the promised day has passed is from the data.)', 'Dòng đầu là từ buổi họp ở bài 9.3. Anh Dũng có hỏi bên bán hàng thật, và câu trả lời là: "Ngày hẹn in trên phiếu mà, chữ nhỏ, góc dưới bên phải." Vậy là shop <em>có</em> được báo, chỉ là không ai đọc. Việc cần làm còn đúng một câu, thêm vào tin nhắn mà họ vốn vẫn nhận. (Câu trả lời của bên bán hàng là đặt ra. Còn {{p_som_pct}} trên 100 câu hỏi tới khi chưa qua ngày hẹn thì lấy từ dữ liệu.)')}</p>
<p>${t('Two lines carry your own name, in February. Is that allowed? Yes, because the scope says 3.2 million a month after the end, and this is what it pays for. Without such an agreement your name may not stand anywhere on this list. (Contracts: Chapter 11.)', 'Hai dòng ghi tên chính bạn, trong tháng Hai. Có được không? Được, vì bản phạm vi ghi sau khi xong là 3,2 triệu một tháng, và đây là việc mà khoản đó trả cho. Không có thoả thuận như vậy thì tên bạn không được nằm ở dòng nào trong danh sách. (Chuyện hợp đồng: Chương 11.)')}</p>
${cl('warn', `<p>${t('<strong>And two bigger ones, which only exist in this course:</strong> the page has no real login and sends no real message (lesson 8.7). With a real customer both must be finished and accepted before anybody works with it. If you ever hand over with such a gap, it is not an entry in a list. It is the first sentence of the meeting.', '<strong>Còn hai chuyện lớn hơn, chỉ có trong khoá này:</strong> trang chưa có đăng nhập thật và chưa gửi tin thật (bài 8.7). Với khách thật, cả hai phải xong và được nghiệm thu trước khi có người dùng. Nếu có lúc bạn phải bàn giao khi còn hở như vậy, nó không phải là một mục trong danh sách. Nó là câu đầu tiên của buổi họp.')}</p>`)}

<h3>${t('Forty-five minutes', 'Bốn mươi lăm phút')}</h3>
${chu(t(`Tuesday, 26 January, 14:00                              Dung, Hanh, Khoa, Ngan, you

 0  Khoa starts the page from the runbook. You sit on your hands.
10  Hanh switches the assistant off and on again, and says when she would do it.
15  Ngan takes one ticket and explains to Dung what she is looking at.
20  The list "who has it": read aloud, each one says yes.
30  The list "not finished": read aloud. Questions.
40  Access: Khoa closes your account while you watch. Three signatures.
45  Cake.`, `Thứ Ba, 26/1, 14:00                          anh Dũng, chị Hạnh, anh Khoa, chị Ngân, bạn

 0  Anh Khoa bật trang theo sổ tay. Bạn ngồi yên hai tay.
10  Chị Hạnh tắt rồi bật lại trợ lý, và nói khi nào chị sẽ làm vậy.
15  Chị Ngân trả lời một phiếu, giảng cho anh Dũng chị đang nhìn cái gì.
20  Danh sách "ai giữ": đọc to, từng người nói đúng.
30  Danh sách "chưa xong": đọc to. Hỏi đáp.
40  Quyền: anh Khoa khoá tài khoản của bạn ngay trước mắt bạn. Ba chữ ký.
45  Bánh kem.`))}
<p>${t('Notice who talks. If you speak for more than ten of these minutes, it is a presentation and not a handover. And at 17:00 you run the book of access from lesson 8.3 once more, for tomorrow:', 'Để ý xem ai nói. Trong bốn mươi lăm phút đó mà bạn nói quá mười phút thì đó là buổi thuyết trình, không phải bàn giao. Và lúc 17:00, chạy lại sổ ghi quyền của bài 8.3 một lần nữa, cho ngày mai:')}</p>
${bash('python3 so_quyen.py 2027-01-27')}
${ra(OUT['10_quyen'])}
${en ? '<p class="ghi-chu">Checked for 27 January: the key of the accounting software has no end date (ask Tam); your account on the server, the chat group and the copy of the database are overdue and still in the book; the VPN never had an end date. Below: your last day, four boxes to tick, each with the name of the person who confirms.</p>' : ''}
<p>${t('Four boxes, and each has a person who confirms. Do not close them alone. If something is stolen in March, you want Khoa to say: "No, that was closed. I did it myself."', 'Bốn ô, ô nào cũng có người xác nhận. Đừng tự đóng một mình. Tháng Ba mà có chuyện mất mát gì, bạn muốn anh Khoa nói được: "Không, cái đó khoá rồi. Chính tôi khoá."')}</p>
${bay(t('Trap — "you can call me any time".', 'Bẫy — "có gì anh chị cứ gọi em".'), t(
    'It is meant warmly, and it undoes the whole handover. Why should Khoa open the runbook, if you answer in two minutes? Say when and how: "Fridays from 9 to 11, by email. If the page is down: number 6 of the runbook." The first time he calls anyway, ask: "What does the page say?"',
    'Nói vậy là có lòng, mà nó phá hết cả buổi bàn giao. Việc gì anh Khoa phải mở sổ tay, khi hỏi bạn thì hai phút là có? Hãy nói rõ lúc nào và bằng cách nào: "Thứ Sáu từ 9 tới 11 giờ, qua email. Trang sập thì theo mục 6 trong sổ." Lần đầu anh vẫn gọi, hãy hỏi: "Trong sổ ghi sao anh?"'))}
${cauAnh([
    ['From Wednesday this is yours. Who stands in when you are ill?', 'Từ thứ Tư, việc này là của anh. Anh ốm thì ai làm thay?', 'Going through the list of owners', 'Khi đọc danh sách người giữ'],
    ['Here is what is not finished, before you find it yourselves.', 'Đây là những gì chưa xong, em nói trước khi anh chị tự tìm ra.', 'Opening the honest part', 'Khi mở đầu phần nói thật'],
    ['Please close my account now, while I am here.', 'Anh khoá tài khoản của em luôn đi, lúc em còn ngồi đây.', 'The last five minutes', 'Năm phút cuối cùng'],
  ], en)}
${tap(en, t('hand over something of yours', 'bàn giao một việc của chính bạn'), 25, `<p>${t('Choose something that only you can do: the club’s page, the family’s wifi, the shared expenses. Write five rows for <code>ban-giao.csv</code> and three open points. Run <code>ban_giao.py</code>. Then give one of the things away for a week.', 'Chọn một thứ mà chỉ mình bạn làm được: trang của câu lạc bộ, wifi của gia đình, quỹ chung của phòng. Viết năm dòng cho <code>ban-giao.csv</code> và ba việc còn mở. Chạy <code>ban_giao.py</code>. Rồi giao hẳn một việc cho người khác trong một tuần.')}</p>`,
    t('during that week you were asked, and you answered with the place where it is written.', 'trong tuần đó có người hỏi bạn, và bạn trả lời bằng chỗ đã ghi.'),
    `<p>${t('Family wifi: the password is on a card at the router; stands in: your sister; tried: she restarted it herself on Sunday while you were out. Open: the contract is in your name and ends in August, if nobody extends it, the whole house is offline.', 'Wifi gia đình: mật khẩu ghi trên tấm thẻ cạnh cục phát; người thay: em gái; đã thử: Chủ nhật em tự khởi động lại lúc bạn đi vắng. Còn mở: hợp đồng đứng tên bạn, tháng Tám hết hạn, không ai gia hạn thì cả nhà mất mạng.')}</p>`)}
${thuatNgu([
    [t('Handover', 'Handover (bàn giao)'), t('The day from which others carry it', 'Ngày mà từ đó người khác gánh việc này')],
    [t('Bus factor', 'Bus factor'), t('How many people may be missing before the work stops', 'Vắng mấy người thì việc đứng lại')],
    [t('Support window', 'Giờ hỗ trợ (support window)'), t('The hours in which you may be asked', 'Khung giờ được phép hỏi bạn')],
  ], en)}
${tomTat([
    t('A name, a second name, and a day on which they tried it.', 'Một cái tên, một cái tên thứ hai, và ngày họ đã làm thử.'),
    t('Say what is not finished before they find it.', 'Nói ra chỗ chưa xong trước khi họ tự tìm thấy.'),
    t('On the last day the others work, and you sit still.', 'Ngày cuối, người khác làm, còn bạn ngồi yên.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-4-playbook', t('10.4 from one customer to a playbook', '10.4 từ một khách thành playbook'))}.</p>`,
});
