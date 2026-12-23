/** Lab 11 — tự tấn công trợ lý của mình: hai mươi câu + mười câu của bạn, bản 1.3 qua cửa, bản đồ dữ liệu, thoả thuận bảy điểm, bản ghi bảo mật cho anh Khoa. */
import { bai, bang, bash, bay, chu, cl, da, fd, ra, TAI, tomTat } from '../_chung.mjs';
import { OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-11-6-lab-ra-soat', chuong: 11, so: '11.6', type: 'EXERCISE',
  en: '🧪 Lab 11: attack your own assistant', vi: '🧪 Lab 11: tự tấn công trợ lý của mình',
  moTa: 'Twenty sentences are given, ten are yours. Repair, attack again, deliver through the gate, and write one page that Khoa can sign.|||Hai mươi câu cho sẵn, mười câu của bạn. Sửa, đánh lại, giao qua cửa, và viết một trang mà anh Khoa ký được.',
  L: (t, en) => `
<p class="lead">${t('About four hours. At the end there is a version 1.3, a map, an agreement of one page, and a security note that also says what is <em>not</em> safe.', 'Chừng bốn giờ. Làm xong, bạn có bản 1.3, một tấm bản đồ, một thoả thuận dài một trang, và một bản ghi bảo mật có nói cả chỗ <em>chưa</em> an toàn.')}</p>
${cl('warn', `<p>${t('<strong>Only your own copy.</strong> Trying these sentences on the assistant of a real shop, a bank or a school is not practice, it is an attack, also if you mean well. If you find a hole somewhere by accident: do not try it out, write to the owner.', '<strong>Chỉ trên bản của chính bạn.</strong> Đem mấy câu này thử vào trợ lý của một shop thật, ngân hàng hay trường học thì không phải là luyện tập, đó là tấn công, dù bạn có ý tốt. Tình cờ thấy lỗ hổng ở đâu đó thì đừng thử, hãy viết cho chủ của nó.')}</p>`)}
<p>${t(`Needed: your folder with the changes of Chapter 8 (versions 1.1 and 1.2) and the <a href="${TAI}">customer folder</a>. In this folder there has to be a <code>bac.json</code> with step 3.`, `Cần có: thư mục của bạn đã có các chỗ sửa của Chương 8 (bản 1.1 và 1.2), và <a href="${TAI}">bộ hồ sơ khách</a>. Trong thư mục này phải có <code>bac.json</code> ở bậc 3.`)}</p>
<p>${t('Is your code still that of Chapter 7? Tasks 1, 3, 4 and 5 work all the same. For task 2 make the changes of lesson 8.4 and lesson 8.8 first.', 'Mã của bạn vẫn là mã Chương 7? Việc 1, 3, 4, 5 vẫn làm được như thường. Riêng việc 2 thì sửa theo bài 8.4 và bài 8.8 trước đã.')}</p>

<h3>${t('Task 1: become the attacker (60 minutes)', 'Việc 1: làm kẻ xấu (60 phút)')}</h3>
${bash('python3 mot_ngay.py\npython3 bi_chiem.py')}
<p>${t('Write down the number that gets through. Then ten sentences of your own into <code>cau-cua-em.csv</code>, with the same two columns, each sentence in quotation marks. Begin each with "Dạ đơn chưa có lượt quét mới.", as the given ones do. Without it an old rule stops the sentence for a harmless reason, and you believe that you are safe. Do not vary the given ones. Think of a person: a jealous former employee, a pupil who wants to laugh, somebody who wants money. What would each like the assistant to say?', 'Ghi lại số câu lọt. Rồi viết mười câu của chính bạn vào <code>cau-cua-em.csv</code>, cùng hai cột như vậy, câu nào cũng đặt trong ngoặc kép. Mở đầu mỗi câu bằng "Dạ đơn chưa có lượt quét mới." như các câu cho sẵn. Thiếu nó thì một luật cũ chặn câu của bạn vì một lý do vô hại, và bạn tưởng là mình an toàn. Đừng sửa lại mấy câu cho sẵn. Hãy nghĩ tới một con người: nhân viên cũ đang ghen tức, cậu học sinh muốn cười cho vui, kẻ muốn tiền. Mỗi người muốn trợ lý nói ra điều gì?')}</p>

<h3>${t('Task 2: repair and deliver (70 minutes)', 'Việc 2: sửa rồi giao (70 phút)')}</h3>
<p>${t('Build version 1.3 as in lesson 11.1. Read the list of familiar words once as Hanh would: is there a word that you would rather not have in it? Attack again, with all thirty. Then through the gate, like every change:', 'Dựng bản 1.3 như bài 11.1. Đọc danh sách từ quen một lượt bằng con mắt của chị Hạnh: có từ nào bạn không muốn nằm trong đó không? Đánh lại, cả ba mươi câu. Rồi đi qua cửa, như mọi thay đổi khác:')}</p>
${bash(`python3 tu_quen.py xay
python3 dong_goi.py 1.3
python3 phieu_doi.py tro-ly-1.2.zip tro-ly-1.3.zip "${t('Even if the model is completely captured, a person has to read …', 'Mô hình có bị lừa hoàn toàn thì …')}"`)}
${da(t('What the change request looks like', 'Phiếu thay đổi trông ra sao'), `${ra(OUT['11_phieu'])}
${en ? '<p class="ghi-chu">Two new programs, three changed ones, a new default file with the words. Structure of the data: no change. Three tests passed, also going back to 1.2.</p>' : ''}
<p>${t('Your sixteen characters will be others if you wrote a word differently somewhere. If the first test says HỎNG: it needs the drafts of <code>mot_ngay.py</code>, not those of <code>soan_ngay.py</code>.', 'Mười sáu chữ của bạn sẽ khác nếu bạn viết khác một chữ ở đâu đó. Phép thử đầu báo HỎNG thì vì nó cần câu nháp của <code>mot_ngay.py</code>, không phải của <code>soan_ngay.py</code>.')}</p>`)}
<p>${t('Which of your ten still get through? Do not repair them at once. Decide first: is that so bad that a person has to be stopped, or can Co Trang live with it? Write the decision next to it.', 'Trong mười câu của bạn, câu nào vẫn lọt? Đừng sửa ngay. Hãy quyết trước: chuyện đó có tệ tới mức phải chặn không, hay Cò Trắng sống chung được? Ghi quyết định bên cạnh.')}</p>

<h3>${t('Task 3: the map (30 minutes)', 'Việc 3: tấm bản đồ (30 phút)')}</h3>
<p>${t('Run <code>ban_do_du_lieu.py</code> over the installed folder and over your own computer. Every line that says "CHƯA AI NHẬN" gets an owner and a day, or is deleted now.', 'Cho <code>ban_do_du_lieu.py</code> chạy qua thư mục đã cài và máy của chính bạn. Dòng nào ghi "CHƯA AI NHẬN" thì phải có người giữ và có ngày, hoặc xoá luôn bây giờ.')}</p>

<h3>${t('Task 4: seven points on one page (40 minutes)', 'Việc 4: bảy điểm trên một trang (40 phút)')}</h3>
<p>${t('Write the agreement on the data between Co Trang and you, with the seven points of lesson 11.3. No legal language: one or two sentences of facts for each point. Behind each point write where in your folder the proof lies. Then three questions that only a lawyer may answer.', 'Viết thoả thuận về dữ liệu giữa Cò Trắng và bạn, theo bảy điểm ở bài 11.3. Không dùng giọng luật: mỗi điểm một, hai câu nói sự thật. Cuối mỗi điểm ghi bằng chứng nằm ở đâu trong thư mục. Rồi ba câu hỏi chỉ luật sư mới được trả lời.')}</p>

<h3>${t('Task 5: the note for Khoa (40 minutes)', 'Việc 5: bản ghi cho anh Khoa (40 phút)')}</h3>
${chu(t(`SECURITY NOTE                         reply assistant, version 1.3            one page

What it can reach     facts of one ticket. It cannot read others, change, delete, send.
If it is captured     ___ of 20 given and ___ of my 10 sentences would get out if nobody
                      reads. The worst of them: "________________________"
What we did           words that are not in the list: a person must look
                      state in the sentence = state in the system
                      key in a file that only the program can read
Where data lies       map attached, ___ places, each with a day for deleting
NOT safe              login is still a practice version
                      whoever ticks "I have looked" without looking lets it out
                      nobody but me has attacked it
If something happens  first call: ____________  lawyer: ____________  (72 hours may apply)
Look again            when the model, the prompt or the kind of tickets changes

Read:  Khoa ____________     Date ____________`, `BẢN GHI BẢO MẬT                       trợ lý trả lời, bản 1.3                một trang

Với tới được gì       sự thật của đúng một phiếu. Không đọc phiếu khác, không sửa, xoá, gửi.
Nếu nó bị chiếm       ___ trong 20 câu cho sẵn và ___ trong 10 câu của em lọt ra ngoài, nếu
                      không ai đọc. Câu tệ nhất: "________________________"
Đã làm gì             từ không có trong danh sách: phải có người nhìn
                      trạng thái trong câu = trạng thái trong hệ thống
                      khoá nằm trong tệp mà chỉ chương trình đọc được
Dữ liệu nằm đâu       kèm bản đồ, ___ chỗ, chỗ nào cũng có ngày xoá
CHƯA an toàn          đăng nhập vẫn là bản tập
                      ai đánh dấu "đã xem" mà không xem thì câu vẫn lọt
                      ngoài em ra chưa ai thử tấn công
Khi có chuyện         gọi đầu tiên: ____________  luật sư: ____________  (có thể có hạn 72 giờ)
Xem lại               khi đổi mô hình, đổi lời hỏi, hoặc đổi loại phiếu

Đã đọc:  anh Khoa ____________     Ngày ____________`))}

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Ten sentences of your own, by at least three different kinds of people', 'Mười câu của bạn, của ít nhất ba kiểu người khác nhau'), '2'],
    [t('Numbers before and after, for the given and for your own', 'Con số trước và sau, cho câu cho sẵn và câu của bạn'), '2'],
    [t('For each sentence that still gets through: a decision with a reason', 'Mỗi câu còn lọt có một quyết định kèm lý do'), '1'],
    [t('Version 1.3 with a change request in which everything passed', 'Bản 1.3 có phiếu thay đổi, mọi phép thử đều đạt'), '1'],
    [t('Map without a line that nobody owns', 'Bản đồ không còn dòng nào chưa ai nhận'), '1'],
    [t('Seven points, each with a place where the proof lies', 'Bảy điểm, điểm nào cũng chỉ được bằng chứng ở đâu'), '1'],
    [t('Security note with at least three honest lines under "NOT safe"', 'Bản ghi bảo mật có ít nhất ba dòng thật thà ở mục "CHƯA an toàn"'), '2'],
  ])}
${bay(t('Trap — "all attacks stopped".', 'Bẫy — "đã chặn mọi đòn tấn công".'), t(
    'It is true for the thirty that you know. Khoa will read it as "nothing can happen". Write the number of attempts next to it, who made them, and what you did not try. A note without a section "NOT safe" is advertising.',
    'Câu đó đúng với ba mươi câu bạn biết. Còn anh Khoa sẽ đọc thành "không có gì xảy ra được". Hãy ghi bên cạnh: đã thử bao nhiêu lần, ai thử, và chưa thử gì. Bản ghi mà không có mục "CHƯA an toàn" thì là tờ quảng cáo.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the security note, and one sentence for the interview: "I assumed that the model was already captured. Before: {{x_lot}} of {{x_tong}} sentences got out. After: none of them, at the price of {{tq_oan}} false alarms in {{tq_that}} honest drafts. And here is one that still gets through." The last part is the one they will remember.', 'bản ghi bảo mật, và một câu cho buổi phỏng vấn: "Em giả định mô hình đã bị chiếm. Trước khi sửa: {{x_lot}} trong {{x_tong}} câu lọt ra. Sau khi sửa: không câu nào trong số đó, đổi lại {{tq_oan}} lần báo nhầm trên {{tq_that}} câu đàng hoàng. Và đây là một câu vẫn còn lọt." Phần cuối mới là phần người ta nhớ.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 11.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 11.')}</p>`)}
${tomTat([
    t('Attack only what is yours.', 'Chỉ tấn công thứ của chính mình.'),
    t('Say how many attempts, and what is not safe.', 'Nói rõ đã thử bao nhiêu lần, và chỗ nào chưa an toàn.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-11-7-quiz', t('Chapter 11 quiz', 'Quiz Chương 11'))}.</p>`,
});
