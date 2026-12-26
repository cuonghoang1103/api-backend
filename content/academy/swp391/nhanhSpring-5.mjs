/** SWP391 · R.5 — chuẩn bị demo và hỏi đáp cho nhánh React + Spring Boot (26/12/2026) + quiz R. */
import { bash, out } from '../../courses/spring-boot/_chung.mjs';
import { L, bang, ds, mo, chu } from './nhanhSpring-1.mjs';

const hoiDap = (t, muc) => muc.map(([h, yeu, y, xem, vi, gh]) => `<details><summary>${h}</summary>
<p><strong>${t('Weak answer', 'Trả lời yếu')}</strong>: ${yeu}</p>
<ul>
<li><strong>${t('Point', 'Ý chính')}</strong>: ${y}</li>
<li><strong>${t('Show', 'Cho xem')}</strong>: ${xem}</li>
<li><strong>${t('Why', 'Vì sao')}</strong>: ${vi}</li>
<li><strong>${t('Limit', 'Giới hạn')}</strong>: ${gh}</li>
</ul></details>`).join('\n');

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  return `<span class="eyebrow">${t('React + Spring Boot track · R.5', 'Nhánh React + Spring Boot · R.5')}</span>
<h2>${t('The demo and the questions', 'Demo và phần hỏi đáp')}</h2>
<p class="lead">${t(
    'A demo with three programs has more places to fail than a demo with one. This lesson gives you a script, data you can reset in seconds, a plan for each failure, and honest answers to the questions a panel likes to ask about this stack.',
    'Demo có ba chương trình thì có nhiều chỗ để hỏng hơn demo có một chương trình. Bài này cho bạn một kịch bản, bộ dữ liệu trả về ban đầu trong vài giây, phương án cho từng loại hỏng, và cách trả lời trung thực những câu hội đồng hay hỏi về công nghệ này.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Show one complete story, not a list of screens.', 'Trình diễn một câu chuyện trọn vẹn, không đọc danh sách màn hình.'),
    t('Bring the demo data back to the start at any time.', 'Đưa dữ liệu demo về ban đầu bất cứ lúc nào.'),
    t('Continue calmly when something breaks.', 'Bình tĩnh đi tiếp khi có thứ bị hỏng.'),
    t('Answer with evidence, also about AI.', 'Trả lời kèm bằng chứng, kể cả câu hỏi về AI.'),
  ])}
<p>${t('Slides and the 15-minute plan of the whole presentation are in', 'Slide và kế hoạch 15 phút cho cả buổi nằm ở')} ${L.swp('swp391-7-3-presentation-template-demo-qa', t('lesson 7.3', 'bài 7.3'))}. ${t('This lesson covers only the live part.', 'Bài này chỉ nói phần chạy trực tiếp.')}</p>

<h2>${t('A 5-minute script', 'Kịch bản 5 phút')}</h2>
<p>${t('Example with the library sample. Every step is possible with the demo data of', 'Ví dụ với dự án thư viện. Bước nào cũng làm được với dữ liệu demo ở')} ${L.swp('swp391-r-3-mot-chuc-nang', 'R.3')}.</p>
${bang([t('Time', 'Lúc'), t('Do', 'Làm'), t('Say', 'Nói')], [
    ['0:00', t('open the page', 'mở trang'), t('"This is the desk of the librarian. Four books are out, one is overdue."', '"Đây là quầy của thủ thư. Có bốn cuốn đang được mượn, một cuốn quá hạn."')],
    ['0:30', t('lend Clean Code to SE0001', 'cho SE0001 mượn Clean Code'), t('"The loan is saved. The due date is 14 days later. One copy fewer is left."', '"Lượt mượn đã lưu. Hạn trả là 14 ngày sau. Số bản còn lại giảm một."')],
    ['1:30', t('lend to SE0002', 'cho SE0002 mượn'), t('"This member has an overdue book, so BR-04 refuses. The input stays."', '"Bạn đọc này có sách quá hạn nên BR-04 từ chối. Dữ liệu đã nhập vẫn còn."')],
    ['2:15', t('lend to SE0003', 'cho SE0003 mượn'), t('"Three books already: BR-01."', '"Đã giữ ba cuốn: BR-01."')],
    ['3:00', t('show the table in the database tool', 'mở bảng trong công cụ cơ sở dữ liệu'), t('"Here is the row that was just saved."', '"Đây là dòng vừa được lưu."')],
    ['3:45', t('run <code>LastCopyTest</code>', 'chạy <code>LastCopyTest</code>'), t('"Two librarians lend the last copy at the same moment. Exactly one succeeds."', '"Hai thủ thư cùng cho mượn bản cuối. Đúng một người thành công."')],
    ['4:30', t('back to the page', 'quay lại trang'), t('"Not finished: sending reminders by e-mail. It is issue 41."', '"Phần chưa xong: gửi e-mail nhắc hạn. Đó là issue 41."')],
  ])}
${ds([
    t('One person drives, the owner of the function speaks.', 'Một người thao tác, người giữ chức năng nói.'),
    t('Say what you will do before you click.', 'Nói mình sắp làm gì rồi mới bấm.'),
    t('Show at least one refusal. It proves that the rules live in the back end.', 'Cho xem ít nhất một lần bị từ chối. Nó chứng minh luật nằm ở máy chủ.'),
    t('Do not show a feature that has never worked twice in a row.', 'Đừng trình diễn chức năng chưa từng chạy đúng hai lần liên tiếp.'),
  ])}

<h2>${t('Demo data', 'Dữ liệu demo')}</h2>
<p>${t('Good demo data has a purpose for every row: one normal member, one overdue, one at the limit, one book with no copy left. Dates are written as "today minus 20 days" in the migration, so the overdue loan is still overdue on the real day. Use invented names, never real classmates.', 'Dữ liệu demo tốt thì dòng nào cũng có mục đích: một bạn đọc bình thường, một quá hạn, một chạm giới hạn, một cuốn hết bản. Ngày tháng trong migration viết dạng "hôm nay trừ 20 ngày", nên tới ngày demo thật lượt quá hạn vẫn quá hạn. Dùng tên bịa, không dùng tên bạn cùng lớp.')}</p>
<p>${t('Back to the start: stop Spring Boot, then', 'Trả về ban đầu: dừng Spring Boot, rồi')}</p>
${bash(t(`
# as the PostgreSQL administrator; this deletes everything in the database "library"
psql -U postgres -c 'drop database library with (force)' -c 'create database library owner library'
# start Spring Boot again: Flyway creates the tables and the demo data`, `
# bằng tài khoản quản trị PostgreSQL; lệnh này xóa sạch cơ sở dữ liệu "library"
psql -U postgres -c 'drop database library with (force)' -c 'create database library owner library'
# khởi động lại Spring Boot: Flyway tạo bảng và dữ liệu demo`))}
<p>${t('We did this several times while preparing the lesson. The sample was ready again about 3 seconds after the start of Spring Boot. Practise it: check the name of the database twice, and never run it on a server.', 'Chúng tôi đã làm vậy nhiều lần khi soạn bài. Dự án mẫu sẵn sàng lại khoảng 3 giây sau khi khởi động Spring Boot. Hãy tập trước: đọc tên cơ sở dữ liệu hai lần, và không bao giờ chạy lệnh này trên máy chủ thật.')}</p>
<div class="callout"><strong>${t('Demo data must not reach the real system.', 'Dữ liệu demo không được đi vào hệ thống thật.')}</strong><p>${t('In the sample it is a normal migration, which is fine for a course project. If your team also deploys a public version, keep it in a separate folder that only the demo uses:', 'Trong mẫu, nó là một migration bình thường, đủ dùng cho đồ án. Nếu nhóm còn đưa bản công khai lên mạng, hãy để nó ở thư mục riêng chỉ dùng khi demo:')} ${L.sb('sb-8-3-seed-data', 'Spring Boot 8.3')}.</p></div>

<h2>${t('Fewer programs on the demo laptop', 'Bớt chương trình trên máy demo')}</h2>
<p>${t('For the demo you do not need Vite. Build the page once and let Spring Boot serve it:', 'Khi demo bạn không cần Vite. Hãy build trang một lần rồi để Spring Boot phục vụ luôn:')}</p>
${bash(`
cd frontend
npm run build
# copy the content of frontend/dist into backend/src/main/resources/static
# restart Spring Boot, then open http://localhost:8080`)}
<p>${t('We tried it with the sample: the same Playwright script passed on port 8080.', 'Chúng tôi đã thử với dự án mẫu: đúng kịch bản Playwright đó chạy đạt ở cổng 8080.')}</p>
${out(`
ok   normal loan -> Nguyen Van An has "Clean Code" until
ok   list and copies are refreshed -> 5 open loans, Clean Code (2 left)`)}
${ds([
    t('Do not commit the copied files. Add <code>backend/src/main/resources/static/</code> to <code>.gitignore</code>, or copy them only on the demo laptop.', 'Đừng commit các tệp vừa chép. Thêm <code>backend/src/main/resources/static/</code> vào <code>.gitignore</code>, hoặc chỉ chép trên máy demo.'),
    t('With React Router, reloading a deep address such as <code>/loans/5</code> gives 404 in this set-up. Start from the home page, or add a forward to <code>index.html</code>.', 'Nếu dùng React Router, tải lại một địa chỉ sâu như <code>/loans/5</code> sẽ bị 404 ở cách này. Hãy bắt đầu từ trang chủ, hoặc thêm đoạn chuyển tiếp về <code>index.html</code>.'),
  ])}

<h2>${t('When something breaks', 'Khi có thứ bị hỏng')}</h2>
${bang([t('What happens', 'Chuyện gì xảy ra'), t('First 30 seconds', '30 giây đầu'), t('Prepared before', 'Chuẩn bị từ trước')], [
    [t('no internet', 'không có mạng'), t('continue: nothing in the demo needs it', 'đi tiếp: demo không cần mạng'), t('everything runs on the laptop; no fonts or pictures from the web', 'mọi thứ chạy trên máy; không lấy font, ảnh từ mạng')],
    [t('the page shows "Cannot load the page: Request failed (502)"', 'trang hiện "Cannot load the page: Request failed (502)"'), t('say "the back end is not answering", restart it in its terminal', 'nói "máy chủ chưa trả lời", khởi động lại ở cửa sổ của nó'), t('two terminals already open, commands in the history', 'mở sẵn hai cửa sổ, lệnh có sẵn trong lịch sử')],
    [t('port already in use', 'cổng đã bị chiếm'), t('stop the old program', 'dừng chương trình cũ'), t('restart the laptop one hour before; open only what you need', 'khởi động lại máy trước một giờ; chỉ mở thứ cần')],
    [t('wrong data on the screen', 'dữ liệu trên màn hình sai'), t('reset, and talk about the design while it starts', 'trả dữ liệu về đầu, nói về thiết kế trong lúc chờ'), t('the reset command in a file', 'lệnh trả về đầu nằm sẵn trong một tệp')],
    [t('the laptop dies', 'máy hỏng'), t('second laptop, same tag', 'máy thứ hai, cùng tag'), t('both rehearsed on the same day', 'cả hai máy đã tổng duyệt trong ngày')],
    [t('a function fails in front of the panel', 'một chức năng lỗi trước mặt hội đồng'), t('say what you expected, open the log, move on after one minute', 'nói mình chờ kết quả gì, mở log, sau một phút thì đi tiếp'), t('a video of the full script, recorded with this version', 'video quay trọn kịch bản với đúng phiên bản này')],
  ])}
<p>${t('If you play the video, say that it is a video and when it was recorded. Never present it as live.', 'Nếu phải chiếu video, hãy nói rõ đó là video và quay lúc nào. Đừng bao giờ giả như đang chạy trực tiếp.')}</p>
<h3>${t('Checklist', 'Danh sách kiểm')}</h3>
${bang([t('When', 'Lúc nào'), t('Check', 'Kiểm')], [
    [t('One week before', 'Trước một tuần'), t('no new features; only fixes. Tag the version.', 'không thêm chức năng; chỉ sửa lỗi. Gắn tag cho phiên bản.')],
    [t('Two days before', 'Trước hai ngày'), t('full rehearsal with a clock, on the demo laptop, from the tag. Record the video.', 'tổng duyệt có bấm giờ, trên đúng máy demo, chạy từ tag. Quay video.')],
    [t('The day before', 'Trước một ngày'), t('each member explains another member\'s function in one minute', 'mỗi người giải thích chức năng của bạn khác trong một phút')],
    [t('30 minutes before', 'Trước 30 phút'), t('charger, screen cable, notifications off, large font, data reset, one full run', 'sạc, dây màn hình, tắt thông báo, chữ to, trả dữ liệu về đầu, chạy thử trọn một lượt')],
  ])}

<h2>${t('Questions about this stack', 'Câu hỏi về công nghệ này')}</h2>
<p>${t('Use the frame of', 'Dùng khung trả lời ở')} ${L.swp('swp391-p-6-cau-hoi-hoi-dong', 'P.6')}: ${t('point, show, why, limit. Try to answer before you open each one. The answers describe the sample: change them to what is true in your project.', 'ý chính, cho xem, vì sao, giới hạn. Hãy tự trả lời trước khi mở từng câu. Các câu trả lời này nói về dự án mẫu: sửa lại cho đúng với dự án của bạn.')}</p>
${hoiDap(t, [
    [t('Why React and Spring Boot, not Servlet/JSP?', 'Vì sao dùng React và Spring Boot, không dùng Servlet/JSP?'),
      t('"Because it is modern."', '"Vì nó hiện đại ạ."'),
      t('the teacher approved it, and three of us already knew React.', 'giảng viên đã duyệt, và ba bạn trong nhóm đã biết React.'),
      t('<code>docs/decisions.md</code> with the date and the answer.', '<code>docs/decisions.md</code> có ngày và câu trả lời.'),
      t('the same API can serve the page now and a mobile app later.', 'cùng một API phục vụ được trang web bây giờ và ứng dụng di động sau này.'),
      t('it cost us about a week of learning, and three programs must run.', 'nhóm mất khoảng một tuần để học, và phải chạy ba chương trình.')],
    [t('Can I break your rule by calling the API without the page?', 'Tôi gọi thẳng API, không qua trang web, thì có phá được luật không?'),
      t('"The page checks everything."', '"Trang web kiểm hết rồi ạ."'),
      t('no. The rules are in <code>LoanService</code>.', 'không ạ. Luật nằm ở <code>LoanService</code>.'),
      t('call it with <code>curl</code> for SE0003 and get 409 with BR-01.', 'gọi bằng <code>curl</code> với SE0003 và nhận 409 kèm BR-01.'),
      t('anyone can skip the page, so the page only helps the user.', 'ai cũng bỏ qua được trang, nên trang chỉ để giúp người dùng.'),
      t('there is no sign-in in the sample; in the project the role check is another layer.', 'dự án mẫu chưa có đăng nhập; trong dự án thật, kiểm vai trò là một lớp nữa.')],
    [t('Two people take the last copy at the same time. What happens?', 'Hai người cùng lấy bản cuối cùng một lúc thì sao?'),
      t('"That never happens."', '"Không bao giờ xảy ra đâu ạ."'),
      t('exactly one gets it.', 'đúng một người được.'),
      t('<code>LastCopyTest</code>, and the UPDATE with <code>availableCopies &gt; 0</code>.', '<code>LastCopyTest</code>, và câu UPDATE có <code>availableCopies &gt; 0</code>.'),
      t('checking and subtracting is one step in the database.', 'kiểm và trừ là một bước duy nhất trong cơ sở dữ liệu.'),
      t('the test uses two threads on one machine, not hundreds of users.', 'test dùng hai luồng trên một máy, không phải hàng trăm người dùng.')],
    [t('What does @Transactional do here?', '@Transactional ở đây làm gì?'),
      t('"Spring needs it."', '"Spring cần có nó ạ."'),
      t('taking the copy and saving the loan succeed together or are both undone.', 'lấy sách và lưu lượt mượn cùng thành công, hoặc cùng bị hủy.'),
      t('the two lines in <code>lend</code>.', 'hai dòng đó trong <code>lend</code>.'),
      t('otherwise an error between them would lose a copy.', 'nếu không, lỗi xảy ra ở giữa sẽ làm mất một bản sách.'),
      t('it does not undo an e-mail that was already sent.', 'nó không thu hồi được e-mail đã gửi.')],
    [t('Where is your SQL? Did JPA write it all?', 'SQL của các em đâu? JPA viết hết à?'),
      t('"We do not need SQL."', '"Nhóm em không cần SQL ạ."'),
      t('the tables are our own SQL; the simple queries come from JPA and we know what they are.', 'bảng là SQL nhóm em tự viết; câu truy vấn đơn giản do JPA sinh và nhóm biết nó là gì.'),
      t('<code>V1__create_library.sql</code> and section 3.3d of the SDS.', '<code>V1__create_library.sql</code> và mục 3.3d của SDS.'),
      t('less repeated code, while constraints stay in the database.', 'đỡ mã lặp lại, còn ràng buộc vẫn nằm trong cơ sở dữ liệu.'),
      t('for reports with many groups we would write SQL by hand.', 'báo cáo phải gộp nhóm nhiều thì nhóm sẽ viết SQL tay.')],
    [t('Which part did you write, and which part did AI write?', 'Phần nào em viết, phần nào AI viết?'),
      t('"We did not use AI" (when the log has 30 rows).', '"Nhóm em không dùng AI" (trong khi sổ ghi có 30 dòng).'),
      t('AI drafted the first version of the form and two tests. I changed the error handling and wrote the rules.', 'AI viết nháp bản đầu của biểu mẫu và hai test. Em sửa phần xử lý lỗi và tự viết các luật.'),
      t('the rows in the AI usage report and the commits after them.', 'các dòng trong báo cáo dùng AI và các commit sau đó.'),
      t('its first test passed even when the rule was removed, so we rewrote it.', 'test đầu của nó vẫn xanh khi bỏ luật đi, nên nhóm viết lại.'),
      t('I can explain every line of my function; please choose one.', 'em giải thích được mọi dòng trong chức năng của em; thầy/cô cứ chọn một dòng ạ.')],
    [t('Change it now: the limit is 5 books, not 3.', 'Sửa ngay đi: giới hạn là 5 cuốn, không phải 3.'),
      t('changing only the text on the page.', 'chỉ sửa chữ trên trang.'),
      t('one constant, then the test and the document.', 'một hằng số, rồi tới test và tài liệu.'),
      t('<code>MAX_OPEN_LOANS</code>, run the tests, see one turn red, correct the expected number.', '<code>MAX_OPEN_LOANS</code>, chạy test, thấy một test đỏ, sửa con số mong đợi.'),
      t('the rule is written in one place, so one change is enough.', 'luật chỉ viết ở một chỗ nên sửa một lần là đủ.'),
      t('if the library must change it often, it should be a setting in the database.', 'nếu thư viện hay đổi con số này thì nên để thành cài đặt trong cơ sở dữ liệu.')],
  ])}
<div class="pitfall co-tieu-de"><strong>${t('Honesty rules for the panel', 'Nguyên tắc trung thực trước hội đồng')}</strong>
${ds([
    t('Do not claim a test, a user or a number that you cannot show.', 'Đừng nhận một test, một người dùng hay một con số mà bạn không cho xem được.'),
    t('"I do not know, but I would look here first" is a good answer. Then open that file.', '"Em chưa biết, nhưng em sẽ xem ở đây trước" là câu trả lời tốt. Sau đó mở tệp đó ra.'),
    t('If a teammate wrote it, say so and let them answer.', 'Phần bạn khác viết thì nói rõ và để bạn ấy trả lời.'),
    t('Record AI use every week, not the night before:', 'Ghi việc dùng AI hằng tuần, không dồn tới đêm trước:') + ` ${L.swp('swp391-8-2-ai-usage-log', t('lesson 8.2', 'bài 8.2'))}.`,
  ])}</div>

<h2>${t('Your turn', 'Tự làm')}</h2>
${ds([
    t('Write your own 5-minute script with at least two refusals. Run it three times in a row without a mistake.', 'Viết kịch bản 5 phút của nhóm, có ít nhất hai lần bị từ chối. Chạy ba lần liên tiếp không lỗi.'),
    t('Pull a plug on purpose: stop Spring Boot in the middle of a rehearsal. The speaker must continue within one minute.', 'Cố ý gây hỏng: tắt Spring Boot giữa buổi tổng duyệt. Người nói phải đi tiếp được trong một phút.'),
    t('Do the live change (3 to 5 books) with a clock. Stop at 5 minutes and look at what slowed you down.', 'Tập sửa tại chỗ (3 thành 5 cuốn) có bấm giờ. Dừng ở phút thứ 5 và xem điều gì làm bạn chậm.')
      + mo(t('Hint', 'Gợi ý'), `<p>${t('Which test contains the number 3? Which acceptance criterion? Is the message on the page built from the constant?', 'Test nào có số 3? Tiêu chí chấp nhận nào có? Thông báo trên trang có lấy từ hằng số không?')}</p>`),
  ], 'ol')}
<p>${t('Then take the quiz', 'Sau đó làm bài kiểm tra')}: ${L.swp('swp391-quiz-r', 'Quiz R')}.</p>`;
};
export const R5 = {
  title: 'R.5 — Demo and questions: script, demo data, plan B, honest answers (also about AI)|||R.5 — Demo và hỏi đáp: kịch bản, dữ liệu mẫu, phương án khi hỏng, trả lời trung thực (kể cả về AI)',
  slug: 'swp391-r-5-demo-hoi-dap',
  type: 'LESSON',
  description: 'Kịch bản 5 phút theo dữ liệu mẫu, trả dữ liệu về đầu, gộp giao diện vào Spring Boot để demo một chương trình, bảng xử lý khi hỏng, danh sách kiểm, bảy câu hội đồng hay hỏi kèm câu yếu và câu tốt.',
  than,
};

const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, explanation });
export const QR = {
  title: 'Quiz R — React + Spring Boot + PostgreSQL for the team project|||Quiz R — React + Spring Boot + PostgreSQL cho dự án nhóm',
  slug: 'swp391-quiz-r',
  type: 'QUIZ',
  description: 'Mười hai câu tình huống: xin duyệt công nghệ, chia việc, cấu hình, Git, luật nghiệp vụ, mã trạng thái, tranh chấp, test, SDS, demo và trả lời về AI.',
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      q('Your team wants to use React + Spring Boot. What comes first?|||Nhóm muốn dùng React + Spring Boot. Việc đầu tiên là gì?', ['Build the login page to impress the teacher|||Làm trang đăng nhập cho giảng viên thấy', 'Get the teacher\'s written approval|||Xin giảng viên đồng ý bằng chữ', 'Write the SDS|||Viết SDS', 'Buy a server|||Thuê máy chủ'], 1, 'The syllabus asks for approval of topic and stack before implementing.|||Đề cương yêu cầu duyệt đề tài và công nghệ trước khi làm.'),
      q('Which split of work fits the way members are graded?|||Cách chia việc nào hợp với cách chấm từng người?', ['2 people on React, 3 on Java|||2 người React, 3 người Java', 'One person codes, four write documents|||Một người viết mã, bốn người viết tài liệu', 'Each person owns complete functions, from table to page|||Mỗi người giữ chức năng trọn vẹn, từ bảng tới trang', 'Each person owns one database table|||Mỗi người giữ một bảng'], 2, 'Each member is graded on their own complete screens and must explain rule, SQL and page.|||Mỗi người được chấm trên màn hình trọn vẹn của mình và phải giải thích được luật, SQL và trang.'),
      q('In development the page calls /api/books on port 5173. Who sends the request to Spring Boot?|||Khi phát triển, trang gọi /api/books ở cổng 5173. Ai chuyển yêu cầu tới Spring Boot?', ['The browser|||Trình duyệt', 'PostgreSQL', 'The Vite dev server|||Máy chủ dev của Vite', 'Flyway'], 2, 'Vite forwards /api, so the browser sees one origin and CORS is not involved.|||Vite chuyển tiếp /api nên trình duyệt chỉ thấy một origin, không dính tới CORS.'),
      q('V1__create_library.sql is already on main. You need a new column. What do you do?|||V1__create_library.sql đã ở trên main. Bạn cần thêm cột. Làm gì?', ['Edit V1|||Sửa V1', 'Add a new migration with the next number|||Thêm migration mới với số kế tiếp', 'Set ddl-auto=update|||Đặt ddl-auto=update', 'Add the column by hand on each laptop|||Thêm tay trên từng máy'], 1, 'Flyway compares checksums. An edited old migration stops the app on every laptop that already ran it.|||Flyway so checksum. Sửa migration cũ làm ứng dụng không khởi động được trên máy đã chạy nó.'),
      q('Where should the database password be?|||Mật khẩu cơ sở dữ liệu nên nằm ở đâu?', ['In application.properties on GitHub|||Trong application.properties trên GitHub', 'In a VITE_ variable|||Trong một biến VITE_', 'In .env.example|||Trong .env.example', 'In an environment variable on each laptop|||Trong biến môi trường của từng máy'], 3, 'The repository holds only the name of the variable. VITE_ values are copied into public JavaScript.|||Repository chỉ giữ tên biến. Giá trị VITE_ bị chép vào JavaScript công khai.'),
      q('A member already holds 3 books (BR-01). The input is correct. Which status?|||Bạn đọc đã giữ 3 cuốn (BR-01). Dữ liệu nhập đúng. Trả mã nào?', ['200', '400', '404', '409'], 3, 'The request is valid but conflicts with the current state.|||Yêu cầu hợp lệ nhưng mâu thuẫn với trạng thái hiện tại.'),
      q('Why is the last copy taken with "UPDATE … WHERE available_copies > 0"?|||Vì sao lấy bản cuối bằng "UPDATE … WHERE available_copies > 0"?', ['It is shorter|||Vì ngắn hơn', 'Checking and subtracting happen in one step, so two users cannot both win|||Kiểm và trừ xảy ra trong một bước nên hai người không thể cùng được', 'JPA does not support SELECT|||JPA không hỗ trợ SELECT', 'It avoids indexes|||Để khỏi dùng chỉ mục'], 1, 'In the lesson, the "read, check, save" version gave the last copy to two people.|||Trong bài, cách "đọc, kiểm, lưu" đã đưa bản cuối cho cả hai người.'),
      q('LoanServiceTest gives the service a fixed clock. Why?|||LoanServiceTest đưa cho service một đồng hồ cố định. Vì sao?', ['The test runs faster|||Để test chạy nhanh hơn', 'The result does not depend on the day the test runs|||Kết quả không phụ thuộc ngày chạy test', 'PostgreSQL needs it|||PostgreSQL cần nó', 'To avoid time zones in Java|||Để tránh múi giờ trong Java'], 1, 'With the real date, a test for "due today" would be right on one day only.|||Dùng ngày thật thì test cho ca "hạn hôm nay" chỉ đúng vào một ngày.'),
      q('All tests are green. You delete the check of BR-04 and they are still green. What does that tell you?|||Mọi test đều xanh. Bạn xóa phần kiểm BR-04 mà test vẫn xanh. Điều đó nói lên gì?', ['The rule is not needed|||Luật không cần thiết', 'No test protects BR-04|||Không có test nào bảo vệ BR-04', 'The tests are broken|||Bộ test bị hỏng', 'Hibernate checks it|||Hibernate đã kiểm rồi'], 1, 'A useful test turns red when its rule disappears.|||Test có ích thì phải đỏ khi luật của nó biến mất.'),
      q('In the SDS, how should LoanForm (a React function component) appear?|||Trong SDS, LoanForm (component hàm của React) nên được thể hiện thế nào?', ['As a class with private fields|||Như một lớp có trường private', 'It should be left out|||Bỏ đi', 'In a component tree with props and state, and as a participant in the sequence|||Trong cây component kèm props và state, và là một thành phần trong sequence', 'As a database table|||Như một bảng dữ liệu'], 2, 'Draw what exists. A function component is not a class, but it takes part in the interaction.|||Vẽ đúng thứ đang có. Component hàm không phải lớp, nhưng có tham gia vào luồng.'),
      q('During the demo the live app fails and you play the recorded video. What do you say?|||Khi demo, ứng dụng hỏng và bạn chiếu video đã quay. Bạn nói gì?', ['Nothing, so that nobody notices|||Không nói gì để không ai để ý', 'That it is a recording, from which version and when|||Rằng đây là video, quay từ phiên bản nào, lúc nào', 'That it is running live on the server|||Rằng nó đang chạy trực tiếp trên máy chủ', 'That the laptop belongs to someone else|||Rằng máy này của người khác'], 1, 'A prepared recording is a fair plan B only when you say what it is.|||Video chuẩn bị sẵn là phương án dự phòng đàng hoàng chỉ khi bạn nói rõ nó là gì.'),
      q('The panel asks which parts AI wrote. Which answer is best?|||Hội đồng hỏi AI đã viết phần nào. Câu nào tốt nhất?', ['"We did not use it," although the log has entries|||"Nhóm em không dùng", dù sổ ghi có nhiều dòng', '"Everyone uses it"|||"Ai cũng dùng mà ạ"', 'Name the parts, show the log, say what you changed, offer to explain any line|||Nêu tên phần, mở sổ ghi, nói đã sửa gì, và sẵn sàng giải thích bất kỳ dòng nào', '"The leader knows"|||"Trưởng nhóm biết ạ"'], 2, 'Evidence and understanding are what the panel can check.|||Bằng chứng và sự hiểu là thứ hội đồng kiểm được.'),
    ],
  },
};
