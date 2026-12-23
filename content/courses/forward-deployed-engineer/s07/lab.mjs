/** Lab 7 — đo từng nhãn, chấm mù rồi so với hai người chấm, đặt cửa trước git commit và xem nó chặn, viết báo cáo tuần đầu. */
import { bai, bang, bash, bay, cl, da, fd, ma, py, ra, TAI, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-7-lab-evals', chuong: 7, so: '7.7', type: 'EXERCISE',
  en: '🧪 Lab 7: rules against model on the same tickets', vi: '🧪 Lab 7: luật và mô hình trên cùng bộ phiếu',
  moTa: 'Measure label by label, judge fifteen drafts before the machines do, let git refuse a bad prompt, and write the first weekly report.|||Đo từng nhãn một, chấm mười lăm câu nháp trước khi máy chấm, để git từ chối một lời hỏi tệ, và viết báo cáo tuần đầu tiên.',
  L: (t, en) => `
<p class="lead">${t('About four hours. At the end you can answer "how do you know?" with a file instead of a feeling.', 'Chừng bốn giờ. Làm xong, câu "sao em biết?" được trả lời bằng một tệp, không phải bằng cảm giác.')}</p>
<p>${t(`Needed: the files of Chapters 5 to 7 and the <a href="${TAI}">customer folder</a>. The answers of the model for versions 1 to 4 are recorded, so everything here runs without a key and without cost. For a version of your own there is no recorded answer: use real mode from lesson 5.6, or paste the seven known cases into CuongMini.`, `Cần có: các tệp của Chương 5 tới 7 và <a href="${TAI}">bộ hồ sơ khách</a>. Câu trả lời của mô hình cho bản 1 tới bản 4 đã được ghi sẵn, nên cả bài này chạy không cần khoá và không tốn tiền. Bản do bạn tự nghĩ thì chưa có câu ghi sẵn: dùng chế độ gọi thật ở bài 5.6, hoặc dán bảy ca từng sai vào CuongMini.`)}</p>

<h3>${t('Task 1: label by label (50 minutes)', 'Việc 1: từng nhãn một (50 phút)')}</h3>
<p>${t('Lesson 7.2 looked at one label. Write <code>tung_nhan.py</code>: for every label, how many tickets did each of the three ways find, with the old and with the new table? Then answer in one sentence each:', 'Bài 7.2 mới nhìn một nhãn. Viết <code>tung_nhan.py</code>: với mỗi nhãn, mỗi cách trong ba cách tìm ra bao nhiêu phiếu, với bảng cũ và bảng mới? Rồi trả lời mỗi câu bằng một câu:')}</p>
<ol>
<li>${t('Which label would hurt most if you used only the model with the old table?', 'Nếu chỉ dùng mô hình với bảng cũ thì nhãn nào gây hại nhất?')}</li>
<li>${t('For which label do you have too few tickets to say anything?', 'Nhãn nào có quá ít phiếu để nói được điều gì?')}</li>
<li>${t('Which column do you show Hanh?', 'Bạn đưa chị Hạnh xem cột nào?')}</li>
</ol>

<h3>${t('Task 2: judge first, then compare (60 minutes)', 'Việc 2: chấm trước, so sau (60 phút)')}</h3>
<p>${t('Save <code>cham_ban_3.py</code> from the solution, but do not read on there. This command shows 15 drafts of version 3 and no marks:', 'Lưu <code>cham_ban_3.py</code> ở phần lời giải, nhưng khoan đọc tiếp ở đó. Lệnh này hiện 15 câu nháp của bản 3, không kèm điểm:')}</p>
${bash('python3 cham_ban_3.py doc')}
<p>${t('Write two marks for each on paper: true? understandable? Then run it without <code>doc</code> and compare. Where the three of you disagree (you, the rules, the model), write down who is right and why. At least once it should not be you. For five of them, also ask a friend.', 'Ghi hai điểm cho mỗi câu ra giấy: đúng sự thật không, khách hiểu không? Rồi chạy lại không có <code>doc</code> và so. Chỗ nào ba bên lệch nhau (bạn, luật, mô hình) thì ghi ai đúng và vì sao. Ít nhất một lần, người đúng không phải là bạn. Năm câu trong đó, nhờ thêm một người bạn chấm.')}</p>

<h3>${t('Task 3: git says no (50 minutes)', 'Việc 3: git nói không (50 phút)')}</h3>
<p>${t('Make the folder a git repository and put the gate in front of the commit:', 'Biến thư mục thành kho git và đặt cửa trước lệnh commit:')}</p>
${bash(`git init
cat > .git/hooks/pre-commit <<'EOF'
#!/bin/sh
exec python3 cua.py "$(cat DANG_DUNG)" "$(cat THU)" hua-som
EOF
chmod +x .git/hooks/pre-commit
echo 3 > DANG_DUNG
echo 4 > THU
git add cua.py DANG_DUNG THU
git commit -m "${t('Dung’s sentence', 'câu của anh Dũng')}"`)}
<p>${t('No commit may appear in <code>git log</code>. Then try version 3 against version 2: it must pass. Last, find a mistake that all your rules still let through. Write one more rule for it, as with <code>hua_som</code>, and show that version 3 still passes.', 'Trong <code>git log</code> không được có commit nào. Rồi thử bản 3 so với bản 2: phải qua. Cuối cùng, tìm một lỗi mà mọi luật của bạn vẫn để lọt. Viết thêm một luật cho nó, như đã làm với <code>hua_som</code>, và chứng minh bản 3 vẫn qua được.')}</p>

<h3>${t('Task 4: the first weekly report (50 minutes)', 'Việc 4: báo cáo tuần đầu tiên (50 phút)')}</h3>
<p>${t('Run <code>hai_tuan.py</code> after changing two lines: another depot, another day, for example the South from 14 January. Give the file to a friend, or wait until tomorrow. Then find the fire with <code>bao_cao.py</code> only, and write six lines to Dung: three numbers, why, what you did, what you need. Superset is optional here.', 'Sửa hai dòng trong <code>hai_tuan.py</code> rồi chạy: kho khác, ngày khác, chẳng hạn kho Nam từ 14/1. Đưa tệp cho một người bạn, hoặc để tới mai. Rồi chỉ dùng <code>bao_cao.py</code> mà tìm ra đám cháy, và viết sáu dòng cho anh Dũng: ba con số, vì sao, đã làm gì, cần gì. Ở đây Superset là phần làm thêm.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Table with every label and three answers, one of them "too few to say"', 'Bảng đủ mọi nhãn và ba câu trả lời, trong đó có một câu "ít quá chưa nói được"'), '2'],
    [t('15 drafts judged before the machines, every difference decided with a reason', '15 câu nháp chấm trước khi xem máy, mỗi chỗ lệch đều có người đúng kèm lý do'), '2'],
    [t('git refuses version 4 and accepts version 3', 'git từ chối bản 4 và nhận bản 3'), '2'],
    [t('One new rule with the draft that it was made for', 'Một luật mới, kèm câu nháp đã làm bạn nghĩ ra nó'), '1'],
    [t('Report of six lines, finding depot and day without being told', 'Báo cáo sáu dòng, tự tìm ra kho và ngày'), '2'],
    [t('Nowhere a percentage without the number of cases', 'Không chỗ nào có phần trăm mà thiếu số ca'), '1'],
  ])}
${da(t('Sample for Task 1', 'Lời giải mẫu Việc 1'), `${py(CODE['tung_nhan.py'])}
${ra(OUT['tung_nhan.py'])}
${en ? '<p class="ghi-chu">found / all. Columns: rules only, model only, rules first, each with table 1 and table 2.</p>' : ''}
<p>${t('1. Damaged or lost: the model alone misses two of thirteen, and both shops would get a "where is my parcel" answer while their 48 hours run. With the rules in front, all thirteen are found, because the rules know the word "broken". Thirteen is not many either: say "thirteen of thirteen", never "100 percent". 2. Prices: seven tickets. Three of seven or seven of seven, you cannot say more than "better". 3. Only the last one, and next to it the old one. The rest is your homework, not hers.', '1. Hư hỏng, mất: chỉ dùng mô hình thì sót hai trên mười ba, và hai shop đó sẽ nhận câu trả lời kiểu "đơn ở đâu" trong khi 48 giờ của họ đang trôi. Có luật đứng trước thì tìm đủ mười ba, vì luật biết chữ "vỡ". Mười ba cũng chưa phải nhiều: hãy nói "mười ba trên mười ba", đừng nói "100 phần trăm". 2. Hỏi giá: có bảy phiếu. Ba trên bảy hay bảy trên bảy thì cũng chỉ nói được là "khá hơn". 3. Chỉ cột cuối, đặt cạnh cột cũ. Phần còn lại là bài của bạn, không phải của chị.')}</p>`)}
${da(t('Sample for Task 2', 'Lời giải mẫu Việc 2'), `${py(CODE['cham_ban_3.py'])}
${ra(OUT['cham_ban_3.py'])}
${en ? '<p class="ghi-chu">nháp = draft, luật = verdict of the rules, AI = verdict of the model. 5368 and 6002: says sorry for a delay on the promised day itself. 5977: does not say that the last scan was "arrived at the depot". Last line: {{l3_nghi}} of {{nk_tong}} drafts are doubted by at least one judge.</p>' : ''}
<p>${t('Rules and model agree on one draft, 5368. On the other two the rules see nothing, and the model is right. 6002 says sorry for being slow on the very day of the promise, with a word that our rule does not know (lesson 7.3 tells why we did not add it). 5977 has the time of the scan, but not the place. A new rule for it could be: the draft must contain the kind of the last scan.', 'Luật và mô hình cùng chê một câu, 5368. Ở hai câu kia, luật không thấy gì, còn mô hình nói đúng. 6002 xin lỗi vì chậm ngay trong ngày hẹn, bằng một chữ mà luật chưa biết (bài 7.3 kể vì sao bọn mình không thêm chữ đó). 5977 thì có giờ quét mà không có chỗ quét. Một luật mới cho nó có thể là: câu nháp phải nhắc tới loại của lượt quét cuối.')}</p>`)}
${da(t('Sample for Task 3', 'Lời giải mẫu Việc 3'), `${ra(OUT.cua_4_luat)}
<p>${t('Then nothing: no commit. That silence is the result you wanted. A rule for 5977, inside <code>cham()</code>. It is a weak one: it only asks for the last word of the scan. And it comes from a locked ticket, so write that next to it:', 'Rồi không có gì nữa: không có commit. Sự im lặng đó chính là kết quả bạn muốn. Luật cho câu 5977, đặt trong <code>cham()</code>. Nó còn yếu: chỉ đòi chữ cuối của lượt quét. Và nó tới từ một phiếu khoá, nên hãy ghi điều đó ngay bên cạnh:')}</p>
${ma('python', `    if st['quet_cuoi'] and st['quet_cuoi'].split()[-1] not in cau:      # ${t('last word of the scan: kho, giao, hàng', 'chữ cuối của lượt quét: kho, giao, hàng')}
        loi.append('${t('không nói lượt quét cuối là gì', 'không nói lượt quét cuối là gì')}')`)}`)}
${bay(t('Trap — repairing until the locked part is perfect.', 'Bẫy — sửa tới khi phần khoá cũng hoàn hảo.'), t(
    'In Task 2 you read drafts from the locked part. Look into <code>so-mo-khoa.csv</code>: your own programs have signed there, again and again. From now on this part is no longer locked, and you have to say so. For the next version you need a hundred fresh tickets from January. Real projects collect them every week, on the way.',
    'Ở Việc 2, bạn đã đọc câu nháp của phần khoá. Mở <code>so-mo-khoa.csv</code> ra xem: chính các chương trình của bạn đã ký tên vào đó, hết lần này tới lần khác. Từ giờ nó không còn là phần khoá nữa, và bạn phải nói ra điều đó. Bản tiếp theo cần một trăm phiếu mới của tháng 1. Dự án thật thì gom chúng mỗi tuần, tiện tay mà làm.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('one page. Left: a friendly sentence that scored {{n_tong}} of {{n_tong}}. Right: the draft that shows why it did not go live. Below: the command that stopped it. In an interview this page starts a conversation of ten minutes, and you know every line of it.', 'một trang giấy. Bên trái: một câu thân thiện được điểm {{n_tong}} trên {{n_tong}}. Bên phải: câu nháp cho thấy vì sao nó không được lên. Bên dưới: cái lệnh đã chặn nó. Trong buổi phỏng vấn, trang này mở ra mười phút nói chuyện, và bạn thuộc từng dòng của nó.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 7.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 7.')}</p>`)}
${tomTat([
    t('Judge before you look at the marks of the machine.', 'Chấm trước khi nhìn điểm của máy.'),
    t('A gate is real when it has refused somebody.', 'Cửa chỉ có thật khi nó đã từng từ chối ai đó.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-8-quiz', t('Chapter 7 quiz', 'Quiz Chương 7'))}.</p>`,
});
