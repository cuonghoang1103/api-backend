/** Lab 10 — thư mục người khác chạy được; một người bạn cài mà không hỏi; hồ sơ qua máy soát; trước và sau trên một trang; playbook. */
import { bai, bang, bash, bay, cl, da, fd, ra, TAI, tomTat } from '../_chung.mjs';
import { OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-10-6-lab-ban-giao', chuong: 10, so: '10.6', type: 'EXERCISE',
  en: '🧪 Lab 10: hand Co Trang over', vi: '🧪 Lab 10: bàn giao Cò Trắng',
  moTa: 'A folder, a friend, and your telephone in another room. What the friend asks afterwards is your list of repairs.|||Một thư mục, một người bạn, và điện thoại của bạn để ở phòng khác. Những gì bạn ấy hỏi sau đó chính là danh sách phải sửa.',
  L: (t, en) => `
<p class="lead">${t('About four hours, and one hour of a friend. This lab puts nine chapters into one folder. It is also the folder that you will open in an interview.', 'Chừng bốn giờ, và một giờ của một người bạn. Lab này gom chín chương vào một thư mục. Đó cũng là thư mục bạn sẽ mở ra khi phỏng vấn.')}</p>
<p>${t(`Needed: everything from Chapters 6 to 10, the <a href="${TAI}">customer folder</a>, a friend with a computer and Python 3.9 or newer. The friend needs no experience in programming. A USB disk, if you have one.`, `Cần có: mọi thứ từ Chương 6 tới 10, <a href="${TAI}">bộ hồ sơ khách</a>, một người bạn có máy tính và Python 3.9 trở lên. Bạn ấy không cần biết lập trình. Có ổ USB thì càng tốt.`)}</p>
${cl('warn', `<p>${t('Give your friend the invented data of this course only. If your project had a real customer, this folder would never leave the building.', 'Chỉ đưa bạn mình dữ liệu bịa của khoá này. Nếu dự án là của khách thật thì thư mục này không bao giờ được ra khỏi cửa.')}</p>`)}

<h3>${t('Task 1: the folder (70 minutes)', 'Việc 1: thư mục (70 phút)')}</h3>
${bang([t('In the folder', 'Trong thư mục'), t('From', 'Lấy từ'), t('For whom', 'Cho ai')], [
    ['<code>DOC-TRUOC.md</code>', t('new, at most 15 lines', 'mới, nhiều nhất 15 dòng'), t('everybody: what is this, begin where', 'mọi người: đây là gì, bắt đầu từ đâu')],
    [t('<code>tro-ly-1.2.zip</code>, <code>cai_dat.py</code>, <code>van_hanh.py</code>, <code>chep_noi_hai.py</code>', '<code>tro-ly-1.2.zip</code>, <code>cai_dat.py</code>, <code>van_hanh.py</code>, <code>chep_noi_hai.py</code>'), t('lesson 8.2, lesson 8.7, lesson 10.3', 'bài 8.2, bài 8.7, bài 10.3'), 'Khoa'],
    ['<code>SO-TAY-VAN-HANH.md</code>', t('lesson 8.7', 'bài 8.7'), 'Khoa'],
    ['<code>huong-dan-nhan-vien.md</code>, <code>huong-dan-nguoi-giu.md</code>', t('lesson 10.1', 'bài 10.1'), t('the team, Hanh', 'cả nhóm, chị Hạnh')],
    ['<code>ban-giao.csv</code>, <code>viec-con-mo.csv</code>, <code>so-quyen.csv</code>', t('lesson 10.3, lesson 8.3', 'bài 10.3, bài 8.3'), t('all who sign', 'mọi người ký')],
    [t('the list of known mistakes', 'danh sách lỗi đã biết'), t('lesson 7.5', 'bài 7.5'), t('Hanh', 'chị Hạnh')],
  ])}
<p>${t('Then run the three programs that check paper. All three have to end without a complaint:', 'Rồi chạy ba chương trình soát giấy tờ. Cả ba phải kết thúc mà không chê gì:')}</p>
${bash('python3 thu_huong_dan.py\npython3 ban_giao.py ban-giao.csv viec-con-mo.csv\npython3 thu_so_tay.py        # trong thư mục tro-ly, đã cài hai bản')}

<h3>${t('Task 2: the friend (60 minutes)', 'Việc 2: người bạn (60 phút)')}</h3>
<p>${t('Give the folder and the sixteen characters. Say one sentence: "Bring the page up and answer five tickets." Then go into another room and leave your telephone there, too. The friend writes down every question that he or she would have asked, with the time.', 'Đưa thư mục và mười sáu chữ. Nói đúng một câu: "Bật cái trang lên rồi trả lời năm phiếu giúp mình." Rồi sang phòng khác, và cất điện thoại đi. Bạn ấy ghi lại mọi câu hỏi mà mình đã định hỏi, kèm giờ.')}</p>
<p>${t('After an hour you come back and read. Each question is a line that is missing. Repair the paper, not the friend. If the page did not run at all, that is the best result of the whole course: now you know it, and not Khoa in March.', 'Một giờ sau bạn quay lại và đọc. Mỗi câu hỏi là một dòng còn thiếu. Sửa trang giấy, đừng sửa người bạn. Nếu trang không chạy nổi thì đó là kết quả quý nhất của cả khoá: bây giờ bạn biết, chứ không phải anh Khoa vào tháng Ba.')}</p>

<h3>${t('Task 3: the second place (20 minutes)', 'Việc 3: nơi thứ hai (20 phút)')}</h3>
<p>${t('Back up, then copy to a real USB disk with <code>chep_noi_hai.py</code>. The last line about the same disk must be gone. Pull the disk out and run it again: what does it say? On a Mac the disk is at <code>/Volumes/…</code>, on Windows at <code>E:\\</code> or similar (we have not tried Windows). No disk? Then write into the report: "second place not tested".', 'Sao lưu, rồi chép sang một ổ USB thật bằng <code>chep_noi_hai.py</code>. Dòng cuối về cùng một ổ đĩa phải biến mất. Rút ổ ra và chạy lại: nó nói gì? Trên Mac, ổ nằm ở <code>/Volumes/…</code>, trên Windows là <code>E:\\</code> hay tương tự (bọn mình chưa thử Windows). Không có ổ thì ghi vào báo cáo: "nơi thứ hai chưa thử".')}</p>

<h3>${t('Task 4: before and after (40 minutes)', 'Việc 4: trước và sau (40 phút)')}</h3>
<p>${t('Run <code>truoc_sau.py</code>, and write the message to Dung yourself: at most ten lines, one decision, one sentence about what the comparison does not prove. Then change the first week, and see how easily one could cheat:', 'Chạy <code>truoc_sau.py</code>, và tự viết tin nhắn cho anh Dũng: nhiều nhất mười dòng, một việc cần quyết, một câu về điều mà phép so không chứng minh. Rồi đổi tuần bắt đầu, và xem gian lận dễ tới mức nào:')}</p>
${bash('python3 truoc_sau.py nam-tuan.db 2027-02-15\npython3 truoc_sau.py nam-tuan.db 2027-01-25')}
<p>${t('The second one looks better. It contains the two weeks in which you were just gone. Which one do you send, and what do you write next to it?', 'Lần thứ hai trông đẹp hơn. Trong đó có hai tuần bạn vừa mới đi. Bạn gửi bản nào, và ghi gì bên cạnh?')}</p>

<h3>${t('Task 5: your playbook (50 minutes)', 'Việc 5: playbook của bạn (50 phút)')}</h3>
<p>${t('Begin with the one from lesson 10.4 and make it yours: which weeks were different for you? What took longer? Add two mistakes of your own. Then hold it against a second customer from this course, the clinic with the reminders. Which lines do not fit at all?', 'Bắt đầu từ bản ở bài 10.4 rồi biến nó thành của bạn: tuần nào của bạn khác? Việc nào lâu hơn? Thêm hai lỗi của chính bạn. Rồi đem áp vào khách thứ hai trong khoá này, phòng khám với phần nhắc lịch. Dòng nào hoàn toàn không hợp?')}</p>
${da(t('A thought about the clinic', 'Gợi ý về phòng khám'), `<p>${t('"Fits when" fails already: there are no questions to answer, there are messages to send. The steps for the page and the drafts fall away. Discovery, scope, the account, steps, the runbook, the handover: all of them stay. So you have two playbooks, and they share more than half of their lines. That shared half is the job. The rest is one kind of project.', '"Hợp khi" đã trượt ngay: ở đó không có câu hỏi để trả lời, chỉ có tin cần gửi. Các bước về trang duyệt và câu nháp rơi ra. Khảo sát, phạm vi, xin tài khoản, từng bậc một, sổ tay, bàn giao: tất cả ở lại. Vậy là bạn có hai playbook, và chúng chung nhau hơn một nửa số dòng. Nửa chung đó chính là nghề này. Phần còn lại chỉ là một loại dự án.')}</p>`)}

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('The friend brought the page up without asking you', 'Người bạn bật được trang mà không hỏi bạn'), '2'],
    [t('List of the friend’s questions, and the repaired lines', 'Danh sách câu hỏi của bạn ấy, và những dòng đã sửa'), '2'],
    [t('Three checks of the paper without a complaint', 'Ba phép soát giấy tờ không chê gì'), '1'],
    [t('Second place for the backup: tried, or honestly marked as not tried', 'Nơi thứ hai cho bản sao lưu: đã thử, hoặc ghi thật là chưa thử'), '1'],
    [t('Message to Dung with one decision and one honest limit', 'Tin nhắn cho anh Dũng có một việc cần quyết và một giới hạn nói thật'), '2'],
    [t('Playbook with two mistakes of your own', 'Playbook có hai lỗi của chính bạn'), '2'],
  ])}
${da(t('What the first run in Task 4 shows', 'Lần chạy thứ nhất ở việc 4 trông ra sao'), `${ra(OUT['10_truoc_sau'])}
<p>${t('This is the honest one, from 15 February. With 25 January the waiting time falls by several minutes, although nothing about today has changed. Send the later one, because it shows how things are now, and mention the earlier weeks in one line.', 'Đây là bản thật thà, từ 15/2. Lấy từ 25/1 thì thời gian chờ đẹp hơn mấy phút, dù hôm nay chẳng có gì thay đổi. Hãy gửi bản sau, vì nó cho thấy bây giờ ra sao, và nhắc mấy tuần đầu bằng một dòng.')}</p>`)}
${bay(t('Trap — helping "just a little".', 'Bẫy — "chỉ giúp một chút thôi".'), t(
    'The friend sits there and sighs, and you call from the next room: "It is the second file!" With these four words the test is over. You have learned that you are friendly. You wanted to learn whether your folder works without you.',
    'Bạn ấy ngồi thở dài, và bạn gọi vọng từ phòng bên: "Tệp thứ hai đó!" Mấy chữ thôi là bài thử kết thúc. Bạn vừa biết được là mình tốt bụng. Còn điều cần biết là thư mục đó có tự đứng được khi không có bạn hay không.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the folder on GitHub (invented data only), and three lines on top: "Somebody without programming experience installed this alone in __ minutes. She asked __ questions, the answers are now in the runbook. What is still open stands in <code>viec-con-mo.csv</code>." Many applicants show code. Few show that somebody else could work with it.', 'thư mục này trên GitHub (chỉ dữ liệu bịa), và ba dòng ở trên cùng: "Một người không biết lập trình đã tự cài xong trong __ phút. Bạn ấy có __ câu hỏi, câu trả lời giờ đã nằm trong sổ tay. Những gì còn mở ghi ở <code>viec-con-mo.csv</code>." Nhiều người nộp đơn cho xem mã. Ít người cho thấy có ai khác dùng được nó.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 10.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 10.')}</p>`)}
${tomTat([
    t('Your folder is finished when it works without you.', 'Thư mục chỉ xong khi nó chạy được mà không cần bạn.'),
    t('Every question of the friend is a missing line.', 'Mỗi câu hỏi của người bạn là một dòng còn thiếu.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-7-quiz', t('Chapter 10 quiz', 'Quiz Chương 10'))}.</p>`,
});
