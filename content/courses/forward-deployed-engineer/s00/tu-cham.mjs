/** 0.4 — Tự chấm mình theo mười kỹ năng, bằng bằng chứng chứ không bằng cảm giác. */
import { bai, bang, bay, cl, kh, tap, tomTat } from '../_chung.mjs';

export default bai({
  slug: 'fde-0-4-tu-cham', chuong: 0, so: '0.4',
  en: 'Where do you stand today?', vi: 'Hôm nay bạn đang ở đâu?',
  moTa: 'Ten skills, four levels, each with a test you can do now, and a plan for the first twelve weeks.|||Mười kỹ năng, bốn mức, mỗi mức có phép thử làm được ngay, và kế hoạch mười hai tuần đầu.',
  L: (t, en) => `
<p class="lead">${t(
    'Feelings are poor judges of skill. In this lesson you give yourself a score from 0 to 3, but only for things you can prove. You will fill in the same table again after Chapter 12.',
    'Cảm giác chấm điểm rất tệ. Ở bài này bạn tự cho mình điểm từ 0 tới 3, nhưng chỉ tính thứ chứng minh được. Sau Chương 12 bạn sẽ điền lại đúng bảng này.')}</p>

<h3>${t('The four levels', 'Bốn mức')}</h3>
${bang([t('Score', 'Điểm'), t('Means', 'Nghĩa là')], [
    ['0', t('I have only heard of it', 'Mới nghe tên')],
    ['1', t('I did it once by following instructions', 'Làm được một lần khi có hướng dẫn')],
    ['2', t('I did it alone for something of my own', 'Tự làm được cho việc của mình')],
    ['3', t('I did it for other people, and it kept working', 'Đã làm cho người khác, và nó vẫn chạy')],
  ])}

<h3>${t('Ten skills, ten tests', 'Mười kỹ năng, mười phép thử')}</h3>
${bang([t('Skill', 'Kỹ năng'), t('Test for level 2', 'Phép thử cho mức 2'), t('Here', 'Học ở')], [
    [t('Asking', 'Hỏi chuyện'), t('Talk to someone for 20 minutes and write five facts, no opinions', 'Nói chuyện 20 phút với một người rồi ghi năm sự thật, không ý kiến'), t('Ch. 1', 'Chương 1')],
    [t('Measuring', 'Đo'), t('Say how long a daily task takes, from 20 timed cases', 'Nói được một việc hằng ngày mất bao lâu, từ 20 lần bấm giờ'), t('Ch. 1', 'Chương 1')],
    [t('Scoping', 'Chốt phạm vi'), t('Write what version 1 will <em>not</em> do', 'Viết ra những gì bản một sẽ <em>không</em> làm'), t('Ch. 2', 'Chương 2')],
    ['SQL', t('Join two tables and explain why a row is missing', 'Nối hai bảng và giải thích vì sao thiếu một dòng'), t('Ch. 3', 'Chương 3')],
    ['Python', t('Read a CSV, group it, write the result to a file', 'Đọc CSV, gộp nhóm, ghi kết quả ra tệp'), t('Ch. 3', 'Chương 3')],
    [t('Connecting systems', 'Nối hệ thống'), t('Call an API that fails sometimes, without creating duplicates', 'Gọi một API lúc được lúc không mà không tạo bản ghi trùng'), t('Ch. 4', 'Chương 4')],
    ['LLM', t('Get an answer as JSON and handle the case where it is broken', 'Lấy câu trả lời dạng JSON và xử lý được khi nó hỏng'), t('Ch. 5–6', 'Chương 5–6')],
    [t('Evaluating AI', 'Đo AI'), t('Compare two prompts on the same 30 labelled examples', 'So hai prompt trên cùng 30 ví dụ có nhãn'), t('Ch. 7', 'Chương 7')],
    [t('Running it', 'Vận hành'), t('Restart your app on another machine using only your notes', 'Dựng lại ứng dụng trên máy khác chỉ bằng ghi chép của mình'), t('Ch. 8', 'Chương 8')],
    [t('Explaining', 'Giải thích'), t('Tell a non-programmer in two minutes what went wrong', 'Nói cho người không biết code trong hai phút rằng cái gì hỏng'), t('Ch. 9–10', 'Chương 9–10')],
  ])}

<h3>${t('An example: Minh, final-year student', 'Ví dụ: Minh, sinh viên năm cuối')}</h3>
<p>${t('Minh is invented. His table looked like this.', 'Minh là nhân vật bịa ra. Bảng của bạn ấy như sau.')}</p>
${bang([t('Skill', 'Kỹ năng'), t('First guess', 'Tự đoán'), t('After the test', 'Sau khi thử'), t('Why', 'Vì sao')], [
    ['SQL', '3', '1', t('Could not explain why the join lost 12 rows', 'Không giải thích được vì sao nối bảng mất 12 dòng')],
    [t('Asking', 'Hỏi chuyện'), '1', '2', t('Helps his mother’s shop and already takes good notes', 'Hay phụ tiệm của mẹ, ghi chép tốt sẵn rồi')],
    ['LLM', '2', '1', t('The app crashed on the first broken JSON', 'Ứng dụng sập ngay lần JSON hỏng đầu tiên')],
  ])}
<p>${t('Two scores went down and one went up. That is normal: we overrate what we studied and overlook what we do every day.', 'Hai điểm giảm, một điểm tăng. Chuyện đó bình thường: ta hay chấm cao thứ đã học và bỏ qua thứ mình làm hằng ngày.')}</p>

<h3>${t('Read the result', 'Đọc kết quả')}</h3>
<ul>
<li>${t('<strong>Total 0–9:</strong> take the whole course in order. Start Python and SQL alongside.', '<strong>Tổng 0–9:</strong> học cả khoá theo thứ tự. Học kèm Python và SQL.')}</li>
<li>${t('<strong>10–19:</strong> do every lab, but you may read quickly where you scored 2.', '<strong>10–19:</strong> làm đủ mọi lab, chỗ nào được 2 thì đọc nhanh cũng được.')}</li>
<li>${t('<strong>20 or more:</strong> go straight to the labs and to a real customer.', '<strong>Từ 20:</strong> vào thẳng các lab và đi tìm khách thật.')}</li>
</ul>
<p>${t('These bands are a rule of thumb of this course, not a standard.', 'Các khoảng này là ước lượng riêng của khoá, không phải chuẩn chung.')} ${t('Weak Python?', 'Yếu Python?')} ${kh('python', 'Python')}. ${t('Weak SQL?', 'Yếu SQL?')} ${kh('postgresql', 'PostgreSQL')}. ${t('Weak English?', 'Yếu tiếng Anh?')} ${kh('tieng-anh-ky-thuat-di-lam', t('Technical English at work', 'Tiếng Anh kỹ thuật đi làm'))}.</p>
${bay(t('Trap — fixing everything at once.', 'Bẫy — sửa hết mọi thứ một lúc.'), t(
    'Ten weak skills are a reason to choose two. Pick the one that blocks the next chapter and the one that would hurt most in an interview.',
    'Có mười chỗ yếu thì càng phải chọn hai. Chọn chỗ đang chặn chương kế tiếp, và chỗ sẽ đau nhất khi phỏng vấn.'))}
${cl('info', `<p>${t(
    '<strong>Twelve weeks at 6 hours a week:</strong> weeks 1–2 Chapters 0–1 · weeks 3–4 Chapter 2 and a visit to your real customer · weeks 5–8 Chapters 3–5 · weeks 9–12 Chapters 6–8. The rest follows at the same pace.',
    '<strong>Mười hai tuần, mỗi tuần 6 giờ:</strong> tuần 1–2 Chương 0–1 · tuần 3–4 Chương 2 và một lần tới gặp khách thật của bạn · tuần 5–8 Chương 3–5 · tuần 9–12 Chương 6–8. Phần còn lại đi tiếp với nhịp đó.')}</p>`)}
${tap(en, t('your own table', 'bảng của riêng bạn'), 45, `<ol>
<li>${t('Guess all ten scores in one minute.', 'Đoán cả mười điểm trong một phút.')}</li>
<li>${t('Do at least four of the tests. Correct your scores.', 'Làm thật ít nhất bốn phép thử. Sửa lại điểm.')}</li>
<li>${t('Choose two skills. For each, write one task you can finish this week.', 'Chọn hai kỹ năng. Mỗi cái ghi một việc làm xong được trong tuần này.')}</li>
<li>${t('Save the file with today’s date in its name. You will need it in Chapter 12.', 'Lưu tệp, ghi ngày hôm nay vào tên. Chương 12 sẽ cần tới nó.')}</li>
</ol>`, t('every score of 2 or 3 has a link, a file or a name next to it.', 'điểm 2 hoặc 3 nào cũng có một link, một tệp hoặc một cái tên đi kèm.'), null)}
${tomTat([
    t('A score without proof is a wish.', 'Điểm không có bằng chứng chỉ là mong ước.'),
    t('Choose two skills, not ten.', 'Chọn hai kỹ năng, đừng chọn mười.'),
    t('Keep the table. Comparing it with the one after Chapter 12 will tell you what you learned.', 'Giữ bảng này lại. So với bảng sau Chương 12 là biết mình đã học được gì.'),
  ], en)}`,
});
