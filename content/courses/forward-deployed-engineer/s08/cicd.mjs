/** 8.4 — Bạn dựng và thử, anh Khoa bấm; phiếu thay đổi hai phút; tự soát một mình và lỗi nhật ký đã nằm đó từ Chương 6. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-4-cicd-qua-nguoi-duyet', chuong: 8, so: '8.4',
  en: 'CI/CD when you may not deploy', vi: 'CI/CD khi bạn không được tự deploy',
  moTa: 'You build and test, Khoa presses the button. A change request he can judge in two minutes, and a bug that only a second look at your own code finds.|||Bạn dựng và thử, anh Khoa bấm nút. Một phiếu thay đổi anh xét xong trong hai phút, và một lỗi chỉ lộ ra khi bạn soát lại chính mã của mình.',
  L: (t, en) => `
<p class="lead">${t(
    'Friday, 8 January, after the acceptance. Hanh has one wish for Monday: "In the first week only Linh should see the drafts." That is a small change. At home you would push and it would be live in five minutes. Here the button belongs to Khoa, and Khoa has forty other things to do.',
    'Thứ Sáu, 8/1, vừa nghiệm thu xong. Chị Hạnh muốn một điều cho thứ Hai: "Tuần đầu chỉ Linh thấy câu nháp thôi." Thay đổi nhỏ xíu. Ở nhà thì bạn push một cái, năm phút sau là chạy. Ở đây cái nút là của anh Khoa, mà anh Khoa còn bốn chục việc khác.')}</p>

<h3>${t('The pharmacy counter', 'Quầy thuốc')}</h3>
<p>${t('The doctor writes, the pharmacist hands it out. She does not examine you again. She reads the slip: is it signed, is the amount possible, does it clash with the other medicine? Two minutes, and twice a year she catches something. If the slip is unreadable, she can do only two things: send you back, or trust blindly. Both are bad.', 'Bác sĩ kê đơn, dược sĩ đưa thuốc. Chị không khám lại. Chị đọc tờ đơn: có chữ ký không, liều có hợp lý không, có kỵ với thuốc kia không? Hai phút, và mỗi năm chị bắt được đôi lần. Đơn mà không đọc ra chữ thì chị chỉ còn hai cách: đuổi bạn về, hoặc nhắm mắt tin. Cách nào cũng tệ.')}</p>
${ve(`flowchart TD
  A["${t('You: change, test, pack', 'Bạn: sửa, thử, đóng gói')}"] --> B["${t('Change request, one page', 'Phiếu thay đổi, một trang')}"]
  B --> C{"${t('Khoa: two minutes', 'Anh Khoa: hai phút')}"}
  C -- "${t('no, or a question', 'chưa, hoặc có câu hỏi')}" --> A
  C -- "${t('yes', 'được')}" --> D["${t('He installs and switches', 'Anh cài và chuyển bản')}"]
  D --> E{"${t('Looks right?', 'Thấy ổn không?')}"}
  E -- "${t('no', 'không')}" --> F["${t('He goes back, then calls you', 'Anh lùi bản, rồi mới gọi bạn')}"]
  E -- "${t('yes', 'có')}" --> G["${t('Line in the log of changes', 'Ghi một dòng vào sổ thay đổi')}"]`)}
<p>${t(`On GitHub this picture is called an environment with a required reviewer (${cs('github-actions', 'ga-9-4-moi-truong', 'lesson 9.4 there')}). The idea needs no GitHub. It needs a package that cannot change any more and a page that a tired person can read.`, `Trên GitHub, hình này gọi là environment có người duyệt bắt buộc (${cs('github-actions', 'ga-9-4-moi-truong', 'bài 9.4 bên đó')}). Ý tưởng thì không cần GitHub. Nó cần một gói không thể đổi được nữa, và một trang giấy mà người đang mệt cũng đọc nổi.`)}</p>

<h3>${t('Reviewing alone', 'Soát code khi chỉ có một mình')}</h3>
<p>${t('Who sees drafts is decided by a small new file, <code>bac_thang.py</code>. Lesson 8.5 explains it, save it now. In <code>kho_duyet.py</code> it needs two lines: one import, and one more condition where the page decides whether to show a draft. Ten minutes. Done?', 'Ai thấy câu nháp là do một tệp nhỏ mới quyết, <code>bac_thang.py</code>. Bài 8.5 giải thích, bạn lưu luôn bây giờ. Trong <code>kho_duyet.py</code> chỉ cần hai dòng: một dòng import, và thêm một điều kiện ở chỗ trang quyết định có hiện câu nháp không. Mười phút. Xong chưa?')}</p>
${da('<code>bac_thang.py</code>', py(CODE['bac_thang.py']))}
<p>${t('You have no colleague here. So you ask the three questions that a colleague would ask, one day later, on paper:', 'Ở đây bạn không có đồng nghiệp. Vậy hãy tự hỏi ba câu mà một đồng nghiệp sẽ hỏi, để qua một đêm, và viết ra giấy:')}</p>
<ol>
<li>${t('Who else uses what I have just changed?', 'Còn ai dùng cái mình vừa đổi?')}</li>
<li>${t('What happens if the new file is missing or broken?', 'Tệp mới mà thiếu hoặc hỏng thì sao?')}</li>
<li>${t('What will the log say about this next week?', 'Tuần sau, nhật ký sẽ kể chuyện này thế nào?')}</li>
</ol>
<p>${t('Question 3 hurts. On Monday Phuc will see no draft and write by himself. And the log? It stores the draft of the ticket, whether somebody saw it or not. Then the report of lesson 7.6 counts his answer as "a draft that was changed". You check with a program instead of an opinion. It needs no new code at all, because today the assistant can already be switched off. Save as <code>thu_nhat_ky.py</code>:', 'Câu 3 làm bạn đau. Thứ Hai, Phúc sẽ không thấy câu nháp và tự viết. Còn nhật ký? Nó ghi câu nháp của phiếu, bất kể có ai thấy hay không. Vậy là báo cáo ở bài 7.6 sẽ đếm câu của Phúc thành "một câu nháp bị sửa". Đừng cãi bằng ý kiến, hãy kiểm bằng chương trình. Nó không cần mã mới, vì hôm nay trợ lý vốn đã tắt được rồi. Lưu thành <code>thu_nhat_ky.py</code>:')}</p>
${py(CODE['thu_nhat_ky.py'])}
${ra(OUT['8_nhat_ky_cu'])}
${en ? '<p class="ghi-chu">"Phuc sees a draft: False. The log says that he saw it: True. WRONG: the Friday report will count this as a draft that was changed."</p>' : ''}
<p>${t('The mistake is ours, and it is old. It has been in the page since Chapter 6: each time somebody switched the assistant off, the log went on telling the wrong story. Thirty checks, one reviewer and a whole chapter about measuring did not find it. A question did. So the change has six lines instead of two:', 'Lỗi này là của bọn mình, và nó cũ rồi. Nó nằm trong trang từ Chương 6: mỗi lần có người tắt trợ lý, nhật ký vẫn kể sai. Mấy chục phép kiểm, một người soát và cả một chương về đo lường đã không tìm ra. Một câu hỏi thì tìm ra. Vậy lần sửa này có sáu dòng, không phải hai:')}</p>
${ma('diff', OUT['8_diff_1_1'])}
${ra(OUT['8_nhat_ky_moi'])}
${cl('info', `<p>${t(`More on reviewing your own work, with and without AI: ${cs('du-an-mot-minh-5-vai', 'dm5-6-5-tu-review-code-ai', 'the lesson about self-review')}. Paste your diff into CuongMini with the three questions above. Ask it only for questions, not for new code.`, `Đọc thêm về tự soát việc của mình, có và không có AI: ${cs('du-an-mot-minh-5-vai', 'dm5-6-5-tu-review-code-ai', 'bài tự review code')}. Dán đoạn sửa vào CuongMini kèm ba câu hỏi trên. Chỉ nhờ nó đặt câu hỏi, đừng nhờ nó viết mã.`)}</p>`)}

<h3>${t('The page for Khoa', 'Trang giấy cho anh Khoa')}</h3>
<p>${t('You could write it by hand, and on a Friday you would write "small fix". So a program writes it, from the two packages. It also runs the tests, and it refuses if your folder is not exactly what lies in the package: you must test what you deliver. Save as <code>phieu_doi.py</code>:', 'Bạn có thể viết tay, và chiều thứ Sáu thì bạn sẽ viết "sửa chút xíu". Vì vậy một chương trình viết giùm, dựa trên hai gói. Nó chạy luôn các phép thử, và từ chối nếu thư mục của bạn không giống hệt trong gói: phải thử đúng cái sẽ giao. Lưu thành <code>phieu_doi.py</code>:')}</p>
${da('<code>phieu_doi.py</code>', py(CODE['phieu_doi.py']))}
${bash(`python3 dong_goi.py 1.1
python3 phieu_doi.py tro-ly-1.0.zip tro-ly-1.1.zip "${t('First week: only Linh sees drafts, decided by Hanh. …', 'Tuần đầu chỉ Linh thấy câu nháp, chị Hạnh quyết. …')}"`)}
${ra(OUT['8_phieu_1_1'])}
${en ? '<p class="ghi-chu">CHANGE REQUEST 1.0 → 1.1. Why · What changes (one new file, one edited: 6 lines added, 3 removed, 32 files untouched, structure of the data: no change) · Tested on exactly this package (passed: all eleven attacks stopped; drafts not worse; up to 1.1 and back to 1.0, the old version can still read and write) · How to install, no network, page off for about half a minute · If it goes wrong, how to go back.</p>' : ''}
${bang([t('Khoa’s question', 'Câu anh Khoa hỏi'), t('Where he finds the answer', 'Anh thấy câu trả lời ở đâu')], [
    [t('Is it worth waking up for?', 'Có đáng để mình ngồi dậy không?'), t('Why: one sentence, with the name of the person who wants it', 'Vì sao: một câu, có tên người cần nó')],
    [t('How much can break?', 'Hỏng thì hỏng cỡ nào?'), t('What changes: number of files, number of lines, does the structure of the data change', 'Đổi gì: mấy tệp, mấy dòng, cấu trúc dữ liệu có đổi không')],
    [t('Did anybody try it?', 'Có ai thử chưa?'), t('Tested, on this package. "Works for me" is not a line', 'Đã thử, trên đúng gói này. "Máy em chạy được" không phải là một dòng')],
    [t('What do I type, and how do I get out?', 'Mình gõ gì, và thoát ra bằng cách nào?'), t('Install and go back: both complete, both to copy', 'Cài và lùi: cả hai viết đủ, cả hai chép được')],
  ])}
<p>${t('One thing the program cannot know: version 1.1 shows drafts to nobody until the file <code>du-lieu/bac.json</code> exists. Write that by hand under "Install", with the content of the file. Otherwise Khoa installs on Monday at 8:05, Linh sees no drafts, and he goes back to 1.0, quite rightly.', 'Có một điều chương trình không biết: bản 1.1 không cho ai thấy câu nháp, chừng nào chưa có tệp <code>du-lieu/bac.json</code>. Hãy tự viết thêm điều đó dưới mục "Cài", kèm nội dung tệp. Không thì 8:05 sáng thứ Hai anh Khoa cài, Linh không thấy câu nháp nào, và anh lùi về 1.0, hoàn toàn đúng.')}</p>

<h3>${t('A sentence that was never checked', 'Một câu chưa từng được kiểm')}</h3>
<p>${t('Our first change request always ended with the line "The data in du-lieu/ is not touched". It sounded good. It was fixed text: the program would have printed it for any package. A reviewer built a version that renames one column, and the page still said it. Here is that version, two lines in <code>kho_duyet.mo()</code>:', 'Bản phiếu đầu tiên của bọn mình luôn có câu "Dữ liệu trong du-lieu/ không bị đụng tới". Nghe rất yên tâm. Nhưng đó là chữ viết cứng: gói nào chương trình cũng in y câu đó. Một người soát dựng thử một bản có đổi tên một cột, và tờ phiếu vẫn nói vậy. Bản đó đây, hai dòng trong <code>kho_duyet.mo()</code>:')}</p>
${ma('python', OUT['8_diff_xau'])}
<p>${t('It installs, it runs. Then something else goes wrong, and Khoa goes back. The old program asks for the old column:', 'Cài được, chạy được. Rồi có chuyện khác, và anh Khoa lùi bản. Chương trình cũ thì hỏi cái cột cũ:')}</p>
${ra(OUT['8_bat_sau_lui'])}
${en ? '<p class="ghi-chu">"NOT usable, so it has been switched off again: the page opens but cannot read the tickets. Last line of trang.log: … no such column: nguoi_giu. Just changed the version, up or down: runbook number 5. Otherwise: number 4."</p>' : ''}
<p>${t('And even this message is new. Before, <code>bat</code> only asked for the start page, got it, and printed "Đã bật bản 1.1", while Linh saw an empty list. <strong>Going back with the program is easy, going back with the data is not.</strong> If the new version changes tables or columns, the old one may not be able to read them any more.', 'Mà cả thông báo này cũng là mới có. Trước đó <code>bat</code> chỉ hỏi trang chủ, thấy mở được, và in "Đã bật bản 1.1", trong khi Linh nhìn một danh sách trống. <strong>Lùi chương trình thì dễ, lùi dữ liệu thì không.</strong> Bản mới có đổi bảng hay cột thì bản cũ có thể không đọc được nữa.')}</p>
<p>${t('So nobody promises it now, a program tries it: old version, new version, old version again, each time on the same data, each time with new tickets, each time open one and send an answer. Save as <code>thu_lui.py</code>, <code>phieu_doi.py</code> needs it:', 'Vì vậy giờ không ai hứa nữa, một chương trình làm thử: bản cũ, bản mới, rồi lại bản cũ, trên cùng một dữ liệu, lần nào cũng có phiếu mới tới, mở một phiếu và gửi một câu. Lưu thành <code>thu_lui.py</code>, <code>phieu_doi.py</code> cần nó:')}</p>
${da('<code>thu_lui.py</code>', py(CODE['thu_lui.py']))}
${ra(OUT['8_lui_xau'])}
${en ? '<p class="ghi-chu">"Structure of the data: CHANGED: phieu.ai_giu added, phieu.nguoi_giu gone → no such column. Back to the old version: NOT possible."</p>' : ''}
<p>${t('With this result <code>phieu_doi.py</code> prints no installation at all, it stops. And if you really need the new name? Do it in two versions. The first one only adds, it does not rename and does not delete, and the old version still runs on the new data. Removing the old column waits for a later version, when nobody will go back any more. We tried the harmless half too, a version that adds a column:', 'Gặp kết quả này thì <code>phieu_doi.py</code> không in phần cài đặt nữa, nó dừng lại. Còn nếu thật sự cần cái tên mới? Làm bằng hai bản. Bản đầu chỉ thêm, không đổi tên và không xoá, nên bản cũ vẫn chạy được trên dữ liệu mới. Dọn cột cũ để dành cho bản sau nữa, khi không còn ai lùi lại. Bọn mình thử luôn nửa lành, một bản chỉ thêm một cột:')}</p>
${ra(OUT['8_lui_them'])}
${en ? '<p class="ghi-chu">"CHANGED: phieu.ghi_chu added. Back to the old version: possible."</p>' : ''}
<p>${t('"Only adding" has one catch. If the new column <em>must</em> be filled, the old version does not know that. It can read everything, and its new tickets silently disappear. We built that one as well, and this is why every round brings new tickets:', '"Chỉ thêm" vẫn còn một cái bẫy. Cột mới mà <em>bắt buộc</em> phải có giá trị thì bản cũ không biết để điền. Nó đọc được mọi thứ, còn phiếu mới thì lặng lẽ biến mất. Bọn mình dựng luôn bản đó, và vì vậy lượt nào cũng có phiếu mới:')}</p>
${ra(OUT['8_lui_im'])}
${en ? '<p class="ghi-chu">"… new ticket … does not get in, and no error was reported. Back to the old version: NOT possible."</p>' : ''}

<h3>${t('When he says no', 'Khi anh nói không')}</h3>
${chu(t(`Khoa:  Not today. It is Friday, 16:30.
You:   It is only six lines ...
Khoa:  The one in September was only one line.
You:   Right. Then Monday at 8:15, after your lists? I will be next to you.
Khoa:  8:15. And you bring coffee.`, `Khoa:  Hôm nay thì không. Thứ Sáu, bốn rưỡi chiều rồi.
Bạn:   Có sáu dòng à anh ...
Khoa:  Cái hồi tháng Chín cũng có một dòng.
Bạn:   Dạ. Vậy 8:15 sáng thứ Hai, lúc anh in danh sách xong? Em ngồi cạnh anh.
Khoa:  8:15. Mà em mua cà phê.`))}
<p>${t('Never argue with the number of lines. Ask what happened in September. His "no" is experience that nobody has written down, and you have just learned a rule: no changes on Friday afternoon.', 'Đừng bao giờ cãi bằng số dòng. Hãy hỏi chuyện hồi tháng Chín là gì. Cái "không" của anh là kinh nghiệm chưa ai ghi lại, và bạn vừa học được một luật: chiều thứ Sáu thì không thay đổi gì.')}</p>
${bay(t('Trap — "just give me the password, it is faster".', 'Bẫy — "anh đưa em mật khẩu đi cho nhanh".'), t(
    'It is faster, and Khoa may even agree, because he is tired. From then on every problem on that server is yours, also the ones you did not cause. Two pairs of eyes are not bureaucracy. They are the reason why you can go home.',
    'Nhanh hơn thật, và có khi anh Khoa còn đồng ý, vì anh mệt. Từ lúc đó, mọi trục trặc trên máy chủ ấy là của bạn, kể cả những chuyện bạn không gây ra. Hai cặp mắt không phải là thủ tục rườm rà. Nhờ nó mà bạn được về nhà.'))}
${cauAnh([
    ['Two files, six lines. We have tried going back, with the data.', 'Hai tệp, sáu dòng. Bên em đã thử lùi, cùng với dữ liệu.', 'Handing over a change', 'Khi đưa một thay đổi'],
    ['What happened last time?', 'Lần trước xảy ra chuyện gì vậy anh?', 'Somebody says no without a reason', 'Khi có người nói không mà không nêu lý do'],
    ['I tested the package you have in your hand.', 'Em đã thử đúng cái gói anh đang cầm.', '"Did you test it?"', 'Khi bị hỏi "thử chưa?"'],
  ], en)}
${tap(en, t('repair this request', 'chữa lại phiếu này'), 15, `<p>${t('A real one: "Hi, please update, I fixed some things in the reminders and also improved the design a bit. Should work. Thanks!" Rewrite it as a page for the clinic’s nephew who knows computers. Invent what is missing, and mark what you invented.', 'Một phiếu có thật: "Chào anh, anh cập nhật giúp em, em sửa vài chỗ trong phần nhắc lịch và làm đẹp thêm chút. Chắc là chạy được. Cảm ơn anh!" Viết lại thành một trang cho người cháu rành máy tính của phòng khám. Chỗ nào thiếu thì bịa ra, và đánh dấu chỗ bạn bịa.')}</p>`,
    t('he can decide without calling you.', 'anh ấy quyết được mà không phải gọi cho bạn.'),
    `<p>${t('First, split it: two changes, two requests. The design can wait. Then: why (reminders leave at 3 a.m., the owner wants this repaired), what (one file, four lines, no patient data touched), tested (40 appointments, two of them around midnight), install, go back, and a time: not during opening hours.', 'Trước hết hãy tách ra: hai thay đổi, hai phiếu. Phần làm đẹp để sau. Rồi: vì sao (tin nhắc bay đi lúc 3 giờ sáng, chủ phòng khám yêu cầu sửa), đổi gì (một tệp, bốn dòng, không đụng dữ liệu bệnh nhân), đã thử (40 lịch hẹn, trong đó có hai lịch lúc nửa đêm), cài, lùi, và một giờ hẹn: không làm lúc phòng khám đang mở.')}</p>`)}
${thuatNgu([
    [t('Change request', 'Change request (phiếu thay đổi)'), t('What, why, tested how, and how to undo it', 'Đổi gì, vì sao, đã thử thế nào, lùi ra sao')],
    ['Rollback', t('Going back to the version before', 'Lùi về bản trước')],
    [t('Fail closed', 'Fail closed (hỏng thì đóng)'), t('When in doubt the program shows less, not more', 'Lúc không chắc, chương trình cho thấy ít hơn, không phải nhiều hơn')],
  ], en)}
${tomTat([
    t('Test exactly the package that you hand over.', 'Thử đúng cái gói mà bạn giao.'),
    t('Ask what the log will say next week.', 'Hỏi xem tuần sau nhật ký sẽ kể thế nào.'),
    t('Going back is tried before going forward, with the data.', 'Cách lùi được thử trước khi tiến, thử cùng với dữ liệu.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-5-chay-thu-tung-buoc', t('8.5 rolling out in steps', '8.5 đưa vào dùng từng bước'))}.</p>`,
});
