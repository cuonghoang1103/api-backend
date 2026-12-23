/** 0.3 — Đọc tin tuyển thật. Tin Vietmap, Palantir, OpenAI mở đọc 23/12/2026; ý trong bảng là tóm tắt, không chép nguyên văn. */
import { bai, bang, bay, chu, fd, ng, tap, tomTat, thuatNgu } from '../_chung.mjs';

const VMAP = 'https://freehire.me/jobs/forward-deployed-engineer-fde-vietmap-7risfqrh';

export default bai({
  slug: 'fde-0-3-doc-tin-tuyen', chuong: 0, so: '0.3',
  en: 'Reading a real job ad', vi: 'Đọc một tin tuyển thật',
  moTa: 'Take one Vietnamese FDE ad apart: what the work is, what proof they want, and what you can show today.|||Mổ một tin tuyển FDE ở Việt Nam: việc thật là gì, họ muốn bằng chứng nào, hôm nay bạn đưa ra được gì.',
  L: (t, en) => `
<p class="lead">${t(
    'A job ad is the cheapest interview preparation there is. Read it as an engineer: every line is either a <strong>task</strong>, a <strong>proof they want to see</strong>, or decoration.',
    'Tin tuyển là cách chuẩn bị phỏng vấn rẻ nhất. Hãy đọc nó như một kỹ sư: mỗi dòng hoặc là một <strong>việc phải làm</strong>, hoặc là một <strong>bằng chứng họ muốn thấy</strong>, hoặc chỉ để trang trí.')}</p>

<h3>${t('The ad', 'Tin tuyển')}</h3>
<p>${t(
    `Vietmap, a digital map company, looks for an FDE in Ho Chi Minh City: 15–20 million VND a month, Monday to Friday, posted on 20 November and updated on 17 December 2026 (${ng(VMAP, 'read on 23 Dec 2026')}). Ads disappear; if this one is gone, do the exercise with any other. The table below is a summary in our own words.`,
    `Vietmap, công ty bản đồ số, tuyển FDE ở TP.HCM: 15–20 triệu một tháng, thứ Hai tới thứ Sáu, đăng 20/11, cập nhật 17/12/2026 (${ng(VMAP, 'xem ngày 23/12/2026')}). Tin tuyển rồi sẽ bị gỡ; nếu không còn, hãy làm bài tập với tin khác. Bảng dưới là tóm tắt bằng lời của mình.`)}</p>
${bang([t('What the ad describes', 'Tin mô tả'), t('Kind', 'Loại'), t('The question behind it', 'Câu hỏi đằng sau'), t('Chapter', 'Chương')], [
    [t('Map processes with people in accounting, HR, logistics, and define what success means', 'Khảo sát quy trình với người làm kế toán, nhân sự, hậu cần, và định nghĩa thế nào là thành công'), t('Task', 'Việc'), t('Can you talk to people who do not write code?', 'Bạn nói chuyện được với người không viết code không?'), '1, 2'],
    [t('Check that the input data really exists in the source systems', 'Kiểm dữ liệu đầu vào có thật trong hệ thống nguồn'), t('Task', 'Việc'), t('Have you ever been fooled by an empty column?', 'Bạn đã từng bị một cột trống đánh lừa chưa?'), '1, 3'],
    [t('Build agents with a screen where people accept, edit or reject', 'Dựng agent có màn hình để người dùng nhận, sửa hoặc từ chối'), t('Task', 'Việc'), t('Do you know that AI must not act alone?', 'Bạn có hiểu AI không được tự quyết không?'), '5, 6'],
    [t('Guardrails: read-only queries, blocked destructive actions, a record limit, an emergency stop', 'Rào chắn: truy vấn chỉ đọc, chặn thao tác phá huỷ, giới hạn số bản ghi, dừng khẩn cấp'), t('Task', 'Việc'), t('What happens on the day it goes wrong?', 'Ngày nó làm sai thì chuyện gì xảy ra?'), '6, 11'],
    [t('Report honest numbers, and say so when a process does not suit AI', 'Báo con số trung thực, và nói rõ khi một quy trình không hợp với AI'), t('Task', 'Việc'), t('Will you tell us no?', 'Bạn có dám nói không với bên anh không?'), '2, 7'],
    [t('Weekly accuracy on a labelled test set', 'Đo độ đúng hằng tuần trên bộ mẫu gán nhãn'), t('Task', 'Việc'), t('How do you know it works?', 'Làm sao bạn biết nó chạy đúng?'), '7'],
    [t('Python, some JavaScript, SQL with joins and grouping', 'Python, một ít JavaScript, SQL có nối bảng và gộp nhóm'), t('Proof', 'Bằng chứng'), t('Show me code', 'Cho xem code'), '3, 4'],
    [t('At least one system on the Claude or OpenAI API', 'Ít nhất một hệ thống trên API của Claude hoặc OpenAI'), t('Proof', 'Bằng chứng'), t('Show me something that runs', 'Cho xem thứ đang chạy'), '5'],
    [t('A project with real users and a measured result; formal employment is not required', 'Một dự án có người dùng thật và kết quả đo được; không bắt buộc từng đi làm chính thức'), t('Proof', 'Bằng chứng'), t('Who used it, and what changed?', 'Ai đã dùng, và điều gì thay đổi?'), '10, 12'],
    [t('Nice to have: n8n, Superset, Odoo or SAP, Jira, evals, MCP', 'Lợi thế: n8n, Superset, Odoo hoặc SAP, Jira, evals, MCP'), t('Bonus', 'Điểm cộng'), t('Have you met business software before?', 'Bạn từng gặp phần mềm doanh nghiệp chưa?'), '4, 7'],
  ])}
<p>${t(
    'Notice what is missing: no number of years, no degree, no list of ten frameworks. The hard line is the last but one: <strong>real users and a measured result</strong>.',
    'Để ý những thứ không có: không ghi số năm, không đòi bằng cấp, không có danh sách mười framework. Dòng khó là dòng áp chót: <strong>người dùng thật và kết quả đo được</strong>.')}</p>

<h3>${t('Turn the ad into a to-do list', 'Biến tin tuyển thành danh sách việc')}</h3>
<p>${t('Make three columns: what they ask, what I can show today, what I will do about the gap. Write only things another person could check.', 'Kẻ ba cột: họ đòi gì, hôm nay mình đưa ra được gì, phần thiếu thì làm gì. Chỉ ghi thứ người khác kiểm được.')}</p>
${bang([t('They ask', 'Họ đòi'), t('I can show today', 'Đưa ra được hôm nay'), t('Gap, and what I will do', 'Phần thiếu, và sẽ làm gì')], [
    ['SQL JOIN', t('Class project: 6 tables, a report query with two joins', 'Đồ án môn học: 6 bảng, một câu báo cáo nối hai lần'), t('Never used messy data. Chapter 3', 'Chưa gặp dữ liệu bừa bộn. Chương 3')],
    [t('Real users', 'Người dùng thật'), t('A room booking page, used by my class of 32 for one month', 'Trang đặt phòng, lớp mình 32 người dùng trong một tháng'), t('No measurement. Count bookings and mistakes this week', 'Chưa đo gì. Tuần này đếm lượt đặt và số lỗi')],
    [t('LLM system', 'Hệ thống LLM'), t('Nothing', 'Chưa có'), t('The Co Trang assistant, Chapters 5–7', 'Trợ lý Cò Trắng, Chương 5–7')],
  ])}
${bay(t('Trap — "familiar with".', 'Bẫy — "có biết qua".'), t(
    'A CV line such as "familiar with Docker, Kafka, Kubernetes" proves nothing and invites the hardest questions. Replace it with one sentence: what you built, who used it, what number changed.',
    'Dòng CV kiểu "có biết Docker, Kafka, Kubernetes" không chứng minh được gì mà lại mời gọi những câu hỏi khó nhất. Hãy thay bằng một câu: đã dựng gì, ai dùng, con số nào thay đổi.'))}

<h3>${t('Warning signs in an ad', 'Dấu hiệu đáng ngờ trong tin')}</h3>
<ul>
<li>${t('It never says what you build, only "drive transformation".', 'Không hề nói bạn dựng cái gì, chỉ có "dẫn dắt chuyển đổi số".')}</li>
<li>${t('Commission is a large part of the pay: this is a sales job.', 'Hoa hồng chiếm phần lớn thu nhập: đây là việc bán hàng.')}</li>
<li>${t('Nobody is named as your team. Ask in the interview: "Who reviews my code?"', 'Không thấy nói bạn làm cùng nhóm nào. Khi phỏng vấn hãy hỏi: "Ai review code của em?"')}</li>
<li>${t('<strong>They ask for money, or for a photo of your ID card, before any interview.</strong> That is fraud, common in job groups. Look up the company’s own website and apply there.', '<strong>Đòi tiền cọc, hoặc đòi ảnh căn cước, khi chưa phỏng vấn gì.</strong> Đó là lừa đảo, rất hay gặp trong các nhóm việc làm. Hãy tự tìm trang chính của công ty và nộp ở đó.')}</li>
</ul>

${tap(en, t('take one ad apart', 'mổ một tin tuyển'), 40, `<ol>
<li>${t('Find one FDE, solutions engineer or AI engineer ad that is open today. Save the link and the date.', 'Tìm một tin FDE, solutions engineer hoặc AI engineer đang mở. Lưu link và ngày.')}</li>
<li>${t('Mark every line: task, proof, bonus or decoration.', 'Đánh dấu từng dòng: việc, bằng chứng, điểm cộng, hay trang trí.')}</li>
<li>${t('Fill in the three-column table for the five most important lines.', 'Điền bảng ba cột cho năm dòng quan trọng nhất.')}</li>
<li>${t('Circle the one gap that would hurt most in an interview.', 'Khoanh một chỗ thiếu sẽ đau nhất khi phỏng vấn.')}</li>
</ol>`, t('every entry in "I can show" is something you could open on a laptop in one minute.', 'mọi thứ ở cột "đưa ra được" đều mở ra cho người khác xem được trong một phút.'), null)}
${chu(t(`my-gaps.md
Ad: <company>, <link>, read on <date>
Biggest gap: no project with a measured result
First step this week: count how many people used my booking page`, `phan-thieu.md
Tin: <công ty>, <link>, xem ngày <ngày>
Thiếu lớn nhất: chưa có dự án nào có kết quả đo được
Việc đầu tiên tuần này: đếm xem bao nhiêu người đã dùng trang đặt phòng`))}
${thuatNgu([
    ['Guardrail', t('A limit built into the system that holds even when a person or the AI makes a mistake', 'Giới hạn cài sẵn trong hệ thống, vẫn giữ được khi người hay AI làm sai')],
    ['Agent', t('A program where a language model chooses the next step, for example which query to run', 'Chương trình mà mô hình ngôn ngữ tự chọn bước tiếp theo, ví dụ chạy truy vấn nào')],
    ['n8n', t('A tool for connecting services by drawing a flow', 'Công cụ nối các dịch vụ bằng cách vẽ luồng')],
  ], en)}
${tomTat([
    t('Split an ad into tasks, proofs and decoration.', 'Tách tin tuyển thành việc, bằng chứng và phần trang trí.'),
    t('The strongest proof is a small project with real users and one number.', 'Bằng chứng mạnh nhất là một dự án nhỏ có người dùng thật và một con số.'),
    t('Save the link and the date: ads change.', 'Lưu link và ngày: tin tuyển thay đổi.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-0-4-tu-cham', t('0.4 where do you stand today?', '0.4 hôm nay bạn đang ở đâu?'))}</p>`,
});
