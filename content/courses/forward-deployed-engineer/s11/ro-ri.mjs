/** 11.2 — Bản đồ dữ liệu trên máy chủ và máy mình, ai xoá; bốn đường rò; giờ đầu tiên sau khi gửi nhầm tệp. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-11-2-ro-ri', chuong: 11, so: '11.2',
  en: 'How data leaves a company', vi: 'Dữ liệu rời công ty bằng đường nào',
  moTa: 'Mostly not through a hacker. Through a file on a desktop, a helpful colleague and the wrong chat group. A map, and the first hour.|||Phần lớn không phải do hacker. Mà do một tệp trên màn hình nền, một đồng nghiệp tốt bụng và nhầm nhóm chat. Một tấm bản đồ, và giờ đầu tiên.',
  L: (t, en) => `
<p class="lead">${t(
    'Wednesday, 3 February, 9:20. Linh wants to show Hanh a strange draft. She sends the file of the day into the chat. Into the wrong one: "Co Trang and shops", forty shop owners. {{d_phieu}} messages of other shops, with order codes and names. Three people have already written "?".',
    'Thứ Tư, 3/2, 9:20. Linh muốn cho chị Hạnh xem một câu nháp lạ. Bạn ấy gửi tệp của cả ngày vào nhóm chat. Nhầm nhóm: "Cò Trắng và các shop", bốn chục chủ shop. {{d_phieu}} lời nhắn của các shop khác, có mã đơn, có tên. Ba người đã nhắn "?".')}</p>
<p>${t('Nobody broke in. No password was stolen. This is what most leaks look like that you will see. (The story is invented.)', 'Không ai đột nhập. Không mật khẩu nào bị mất. Phần lớn những lần rò rỉ bạn sẽ gặp trông như vậy. (Câu chuyện là đặt ra.)')}</p>
${cl('info', `<p>${t(`Real cases from big firms, and secrets in public code: ${cs('agile-teamwork', 'agl-10-7-su-co-that', 'lesson 10.7')}. A lost laptop: ${cs('agile-teamwork', 'agl-10-4-thiet-bi', 'lesson 10.4')}. How a small team handles an attack: ${cs('web-security', 'sec-9-3-ung-pho', 'incident handling')}.`, `Những vụ thật ở hãng lớn, và bí mật nằm trong mã công khai: ${cs('agile-teamwork', 'agl-10-7-su-co-that', 'bài 10.7')}. Mất laptop: ${cs('agile-teamwork', 'agl-10-4-thiet-bi', 'bài 10.4')}. Đội nhỏ xử lý khi bị tấn công: ${cs('web-security', 'sec-9-3-ung-pho', 'ứng phó sự cố')}.`)}</p>`)}

<h3>${t('Water in the house', 'Nước trong nhà')}</h3>
<p>${t('A burst pipe is loud, everybody runs. The damage in most houses comes from something else: a glass on the wooden table, a flower pot without a plate, a tap that drips behind the cupboard. To find those you do not need a plumber. You need to know every place in the house where there is water at all.', 'Ống nước vỡ thì ồn, ai cũng chạy tới. Nhưng ở phần lớn các nhà, hư hại tới từ thứ khác: ly nước trên bàn gỗ, chậu cây không có đĩa lót, cái vòi rỉ sau tủ bếp. Muốn tìm ra thì không cần thợ. Chỉ cần biết trong nhà chỗ nào có nước.')}</p>

<h3>${t('The map', 'Tấm bản đồ')}</h3>
<p>${t('Where does the data of Co Trang lie today, and who deletes it, and when? Guess a number of places first. Then let a program walk through the server and through your own computer. Save as <code>ban_do_du_lieu.py</code>:', 'Hôm nay dữ liệu của Cò Trắng đang nằm ở những đâu, ai xoá, và bao giờ? Hãy đoán số chỗ trước. Rồi cho một chương trình đi hết máy chủ và máy của chính bạn. Lưu thành <code>ban_do_du_lieu.py</code>:')}</p>
${da('<code>ban_do_du_lieu.py</code>', py(CODE['ban_do_du_lieu.py']))}
${bash('python3 ban_do_du_lieu.py /opt/tro-ly /Users/ban')}
${ra(OUT['11_ban_do'])}
${en ? '<p class="ghi-chu">For each file: number of order codes, number of telephone numbers, who deletes it and when. "CHƯA AI NHẬN" = nobody has taken this on. Last line: {{bd_chua}} places with data that nobody deletes.</p>' : ''}
<p>${t('We installed version 1.3 for this, used it, broke it once and restored it. Read the four lines without an owner.', 'Bọn mình cài bản 1.3 thật để chạy thử, dùng, làm hỏng một lần rồi khôi phục. Hãy đọc bốn dòng chưa có người nhận.')}</p>
${bang([t('Place', 'Chỗ'), t('What we found out', 'Tìm hiểu ra thì'), t('Now', 'Giờ')], [
    ['<code>cotrang.db</code>', t('The large one. All orders, all telephone numbers. Here it stands in for the customer’s own system, but a <em>copy</em> of it lay on the server because it was convenient', 'Cái lớn nhất. Mọi đơn, mọi số điện thoại. Ở đây nó đóng vai hệ thống của khách, nhưng nó là một <em>bản sao</em> nằm trên máy chủ, chỉ vì tiện'), t('Read directly with the read-only account. No copy', 'Đọc thẳng bằng tài khoản chỉ đọc. Không giữ bản sao')],
    ['<code>gui-anh-Khoa.json</code>', t('On your desktop, since January. You had wanted to show him something', 'Trên màn hình nền của bạn, từ tháng Một. Hồi đó bạn định cho anh Khoa xem một thứ'), t('Deleted, also from the bin. And the message to Khoa in which it was attached', 'Đã xoá, xoá cả trong thùng rác. Và cả tin nhắn gửi anh Khoa có kèm nó')],
    ['<code>cau-ghi-san.json</code>, <code>cai-dat.zip</code>', t('False alarms: numbers that look like telephone numbers (you met them in Lab 8). Not in real use', 'Báo nhầm: những dãy số trông như số điện thoại (bạn gặp rồi ở Lab 8). Khi dùng thật thì không có'), t('Written down, so that nobody searches again', 'Ghi lại, để khỏi ai tìm lần nữa')],
  ])}
<p>${t('The second one is the interesting one. You had closed every account on 26 January, and somebody had confirmed each one. This file needed no account.', 'Dòng thứ hai mới đáng nói. Ngày 26/1 bạn đã đóng mọi tài khoản, cái nào cũng có người xác nhận. Còn tệp này thì chẳng cần tài khoản nào.')}</p>

<h3>${t('Four roads out', 'Bốn con đường ra')}</h3>
${bang([t('Road', 'Đường'), t('At Co Trang', 'Ở Cò Trắng'), t('What closes it', 'Chặn bằng gì')], [
    [t('To help somebody', 'Vì muốn giúp'), t('A screenshot for Khoa, a file for a colleague, "look at this one"', 'Ảnh chụp cho anh Khoa, tệp cho đồng nghiệp, "coi cái này nè"'), t('The number of the ticket instead of the ticket. Whoever may see it can open it', 'Gửi số phiếu thay vì gửi phiếu. Ai được xem thì tự mở được')],
    [t('To try something', 'Vì muốn thử'), t('A copy for tests, a paste into a free chat page', 'Bản sao để test, dán vào một trang chat miễn phí'), t('Invented data for tests (3.6), and the page that Khoa signed (5.1)', 'Dữ liệu bịa để thử (3.6), và tờ giấy anh Khoa đã ký (5.1)')],
    [t('Because machines write along', 'Vì máy tự ghi lại'), t('Logs, error reports, backups, the bin', 'Nhật ký, báo lỗi, bản sao lưu, thùng rác'), t('No message text in logs, masked numbers (6.6), a day for deleting', 'Không ghi lời nhắn vào nhật ký, che số (6.6), có ngày xoá')],
    [t('Because nobody closed the door', 'Vì không ai đóng cửa'), t('The VPN from December, the student who left', 'VPN mở từ tháng Mười Hai, bạn thực tập đã nghỉ'), t('The book of access (8.3)', 'Sổ ghi quyền (8.3)')],
  ])}

<h3>${t('The first hour', 'Giờ đầu tiên')}</h3>
<p>${t('Back to 9:20. Linh is pale. The first sentence decides about the next leak: if she is shouted at now, nobody will tell you about it in summer.', 'Quay lại 9:20. Mặt Linh trắng bệch. Câu nói đầu tiên quyết định lần rò rỉ kế tiếp: giờ mà bạn ấy bị mắng thì tới hè có chuyện sẽ không ai báo cho bạn.')}</p>
${chu(t(` 9:20  "Good that you said it at once. Is it still there? Delete it for everybody."
 9:22  Deleted. Write down: which file, which group, how many people, from when to when.
       A photo of the group before it changes. Do NOT delete anything else.
 9:25  Hanh knows. She decides here, not you: it is their data, their customers.
 9:30  What was in it? Open the same file: {{d_phieu}} messages, names of shops, order codes.
       Telephone numbers? Run the map over it. (0. Good to know, not "I think none".)
 9:40  One message into the group, from Hanh:
         "A file with messages of other shops was sent here by mistake at 9:20 and
          deleted at 9:22. Please delete it if you saved it. We are writing to the
          shops concerned today."
 9:50  Who has to be told? Hanh and Dung call their lawyer. There can be a time limit
       (lesson 11.3), and it has been running since 9:20.
10:15  First thing that changes today: the file of the day can no longer be opened by
       the agents at all. They never needed it.`, ` 9:20  "Em nói ngay vậy là tốt lắm. Nó còn ở đó không? Xoá cho mọi người đi."
 9:22  Đã xoá. Ghi lại: tệp nào, nhóm nào, bao nhiêu người, từ mấy giờ tới mấy giờ.
       Chụp lại màn hình nhóm trước khi nó trôi. KHÔNG xoá thêm gì khác.
 9:25  Chị Hạnh biết. Chỗ này chị quyết, không phải bạn: dữ liệu của họ, khách của họ.
 9:30  Trong đó có gì? Mở đúng tệp đó: {{d_phieu}} lời nhắn, tên shop, mã đơn.
       Có số điện thoại không? Cho tấm bản đồ chạy qua. (0. Biết chắc, không phải "chắc là không".)
 9:40  Một tin vào nhóm, do chị Hạnh gửi:
         "Lúc 9:20 bên em gửi nhầm vào đây một tệp có lời nhắn của các shop khác, và đã
          xoá lúc 9:22. Anh chị nào lỡ lưu thì xoá giúp em. Hôm nay bên em sẽ nhắn cho
          những shop có liên quan."
 9:50  Phải báo cho ai nữa? Chị Hạnh và anh Dũng gọi luật sư. Có thể có thời hạn
       (bài 11.3), và nó đã chạy từ 9:20.
10:15  Thứ đầu tiên thay đổi ngay hôm nay: nhân viên không mở được tệp của cả ngày nữa.
       Trước giờ họ có cần tới nó đâu.`))}
${bang([t('Do', 'Nên'), t('Do not', 'Đừng')], [
    [t('Tell the customer at once, also at night, also with half of the facts', 'Báo khách ngay, kể cả ban đêm, kể cả mới biết một nửa'), t('Wait until you know everything', 'Đợi tới khi biết hết')],
    [t('Say what you know, what you do not know, and when you write again', 'Nói điều đã biết, điều chưa biết, và mấy giờ viết tiếp'), t('"Probably nobody has seen it"', '"Chắc không ai thấy đâu"')],
    [t('Keep the traces: logs, screenshots, times', 'Giữ dấu vết: nhật ký, ảnh chụp, giờ giấc'), t('Tidy up first', 'Dọn cho sạch đã')],
    [t('Let the customer decide who else is told', 'Để khách quyết xem báo thêm cho ai'), t('Write to their shops yourself', 'Tự ý viết cho các shop của họ')],
  ])}
<p>${t('And one line in the report, written as in lesson 8.8, without a guilty person: "The file of a whole day lay where agents could open it, and the two groups have similar names." Both can be repaired. Linh cannot, and need not.', 'Và một dòng trong báo cáo, viết như bài 8.8, không có người có lỗi: "Tệp của cả ngày nằm ở chỗ nhân viên mở được, và hai nhóm có tên gần giống nhau." Hai điều đó sửa được. Còn Linh thì không cần sửa.')}</p>
${bay(t('Trap — "it is only the test data".', 'Bẫy — "dữ liệu test thôi mà".'), t(
    'The copy for tests was made from the real one, because invented data is so much work. Six months later it lies in three places, and nobody guards it, for it is only the test data. If a file was real once, it is real.',
    'Bản để test được chép từ bản thật, vì bịa dữ liệu thì mất công. Sáu tháng sau nó nằm ở ba chỗ, và không ai canh, vì "dữ liệu test thôi mà". Tệp nào từng là thật thì vẫn là thật.'))}
${cl('info', `<p>${t('<strong>Practise:</strong> ask CuongMini to play Hanh at 9:25. "You are frightened and angry. You ask: how bad is it, whose fault is it, do I have to tell the police? You become calm when you hear times and numbers, and more angry when you hear \'do not worry\'."', '<strong>Tập nói:</strong> nhờ CuongMini đóng vai chị Hạnh lúc 9:25. "Chị đang sợ và giận. Chị hỏi: nặng tới đâu, lỗi của ai, có phải báo công an không? Chị bình tĩnh lại khi nghe giờ giấc và con số, và giận hơn khi nghe \'chị đừng lo\'."')}</p>`)}
${cauAnh([
    ['Thank you for telling me right away.', 'Cảm ơn bạn đã báo ngay.', 'The first sentence, always', 'Câu đầu tiên, lúc nào cũng vậy'],
    ['Here is what we know, and here is what we do not know yet.', 'Đây là điều đã biết, và đây là điều chưa biết.', 'Reporting in the first hour', 'Khi báo cáo trong giờ đầu'],
    ['Send me the ticket number, not the ticket.', 'Gửi mình số phiếu thôi, đừng gửi cả phiếu.', 'A colleague wants to show you something', 'Khi đồng nghiệp muốn cho xem gì đó'],
  ], en)}
${tap(en, t('the map of your own computer', 'bản đồ máy của chính bạn'), 25, `<p>${t('Run <code>ban_do_du_lieu.py</code> over your downloads folder and your desktop. (It only counts order codes and telephone numbers, so look with your own eyes as well.) Whose data lies there? Delete three files. For one of them write who would have to be told if your computer were stolen tonight.', 'Cho <code>ban_do_du_lieu.py</code> chạy qua thư mục tải về và màn hình nền của bạn. (Nó chỉ đếm mã đơn và số điện thoại, nên hãy nhìn bằng mắt nữa.) Ở đó có dữ liệu của ai? Xoá ba tệp. Chọn một tệp, viết ra: tối nay máy bị trộm thì phải báo cho những ai.')}</p>`,
    t('you found a file of somebody else that you had forgotten.', 'bạn tìm thấy một tệp của người khác mà mình đã quên.'),
    `<p>${t('Usual finds: a list of a class with telephone numbers, a photo of somebody’s identity card for a form, the CV of a friend, an export from a club. To be told: the friend, the club, and for the identity card the person herself, today. If that list feels embarrassing, delete the file today instead.', 'Những thứ hay thấy: danh sách lớp có số điện thoại, ảnh căn cước của ai đó để điền đơn, CV của một người bạn, tệp xuất ra của câu lạc bộ. Phải báo: người bạn, câu lạc bộ, và với tấm căn cước thì báo chính chủ, ngay hôm nay. Nghĩ tới danh sách đó mà thấy ngại thì xoá tệp ngay hôm nay đi.')}</p>`)}
${thuatNgu([
    [t('Data leak', 'Rò rỉ dữ liệu'), t('Data reaches somebody who may not have it, also without an attack', 'Dữ liệu tới tay người không được phép, kể cả khi không ai tấn công')],
    [t('Data map', 'Bản đồ dữ liệu'), t('Where it lies, who deletes it, when', 'Nằm ở đâu, ai xoá, bao giờ')],
    [t('Containment', 'Containment (chặn lan)'), t('First stop it, then explain it', 'Chặn trước, giải thích sau')],
  ], en)}
${tomTat([
    t('Know every place where the data lies.', 'Biết mọi chỗ dữ liệu đang nằm.'),
    t('Thank the person who tells you.', 'Cảm ơn người đã báo cho bạn.'),
    t('Tell the customer at once, with half of the facts.', 'Báo khách ngay, dù mới biết một nửa.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-11-3-luat-du-lieu', t('11.3 Vietnamese law on personal data', '11.3 luật Việt Nam về dữ liệu cá nhân'))}.</p>`,
});
