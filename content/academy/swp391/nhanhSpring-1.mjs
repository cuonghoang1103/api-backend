/**
 * SWP391 · nhánh React + Spring Boot + PostgreSQL (26/12/2026) — phần dùng chung + R.1 (chọn nhánh, xin duyệt, chia việc).
 * Căn cứ: guide của giảng viên đề nghị JDK + NetBeans + MySQL (bài 0.6, 1.1); đề cương FLM 04/09/2026 (sylID 14177), mục StudentTasks:
 * chọn đề tài và công nghệ rồi xin giảng viên duyệt trước khi làm; CLO4 ghi Java/.NET/Node.js.
 */
const a = (khoa, slug, chu) => `<a href="/courses/${khoa}/learn?lessonSlug=${slug}">${chu}</a>`;
export const L = {
  swp: (s, c) => a('software-development-project', s, c),
  fer: (s, c) => a('front-end-web-development-with-react', s, c),
  sb: (s, c) => a('spring-boot', s, c),
  pg: (s, c) => a('postgresql', s, c),
  git: (s, c) => a('git', s, c),
  tst: (s, c) => a('testing', s, c),
  swt: (s, c) => a('software-testing', s, c),
  ide: (s, c) => a('ide-va-do-nghe-dev', s, c),
};
export const bang = (dau, hang) => `<div class="table-wrap"><table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
export const ds = (muc, the = 'ul') => `<${the}>\n${muc.map((x) => `<li>${x}</li>`).join('\n')}\n</${the}>`;
export const mo = (ten, ma) => `<details><summary>${ten}</summary>${ma}</details>`;
const esc = (s) => s.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const chu = (s) => `<pre><code class="language-text">${esc(s)}</code></pre>`;
export const ve = (ma) => `<pre><code class="language-mermaid">${esc(ma)}</code></pre>`;

/** Khối giống hệt nhau ở hai thứ tiếng (mã, output): chỉ in MỘT lần, nằm giữa hai cặp ml-en/ml-vi. Chỉ dùng ở tầng ngoài cùng của bài. */
export const chung = (html) => `\u0000${html}\u0000`;
/** Ghép bản Anh và bản Việt; các khối chung() phải trùng nhau và cùng thứ tự. */
export const songNgu = (bi, en, vi) => {
  const a = en.split('\u0000');
  const b = vi.split('\u0000');
  if (a.length !== b.length) throw new Error(`nhanhSpring: số khối chung lệch (${a.length} và ${b.length})`);
  return a.map((x, i) => {
    if (i % 2) {
      if (x !== b[i]) throw new Error(`nhanhSpring: khối chung số ${(i + 1) / 2} khác nhau giữa hai thứ tiếng`);
      return x;
    }
    return x.trim() || b[i].trim() ? bi(x.trim(), b[i].trim()) : '';
  }).filter(Boolean).join('\n');
};

const TIN = {
  en: `
Dear <teacher>,
Team <code> would like to ask before we start coding.

Topic: Library lending for a small faculty library.
Stack we propose: React (front end), Spring Boot on Java 21 (back end), PostgreSQL.
Why: 3 of us passed FER202 and all 5 of us finished the Java web subject.

1. Do you accept this stack? If not, we use Servlet/JSP + MySQL as in the guide.
2. How will you run our project: from our README, or only during the demo?
3. If our class counts LOC: how do you count a screen that has a React page and an API?
4. Do you want the SDS with two package diagrams (front end and back end)?
5. Is a PostgreSQL script in the tag enough, or do you also need a MySQL one?

We will show the skeleton running on all 5 laptops on <date>.`,
  vi: `
Em chào thầy/cô,
Nhóm <mã nhóm> xin hỏi trước khi bắt đầu viết mã ạ.

Đề tài: quản lý mượn trả sách cho thư viện khoa.
Công nghệ nhóm đề xuất: React (giao diện), Spring Boot trên Java 21 (máy chủ), PostgreSQL.
Lý do: 3 bạn đã qua FER202, cả 5 bạn đã học xong môn Java web.

1. Thầy/cô có đồng ý công nghệ này không ạ? Nếu không, nhóm dùng Servlet/JSP + MySQL như hướng dẫn.
2. Thầy/cô sẽ tự chạy dự án theo README, hay chỉ xem lúc demo ạ?
3. Nếu lớp mình tính LOC: một màn hình có trang React và API thì tính thế nào ạ?
4. SDS có cần hai sơ đồ package (giao diện và máy chủ) không ạ?
5. Trong tag chỉ cần script PostgreSQL, hay cần cả bản MySQL ạ?

Nhóm em sẽ cho thầy/cô xem khung dự án chạy trên cả 5 máy vào ngày <ngày>.`,
};

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  return `<span class="eyebrow">${t('React + Spring Boot track · R.1', 'Nhánh React + Spring Boot · R.1')}</span>
<h2>${t('Should your team choose this track?', 'Nhóm bạn có nên chọn nhánh này không?')}</h2>
<p class="lead">${t(
    'The main chapters use Servlet/JSP and MySQL, as the teacher\'s guide recommends. This track is for teams whose teacher has agreed to React, Spring Boot and PostgreSQL. This lesson helps you decide, ask, and split the work.',
    'Các chương chính dùng Servlet/JSP và MySQL theo hướng dẫn của giảng viên. Nhánh này dành cho nhóm đã được giảng viên đồng ý dùng React, Spring Boot và PostgreSQL. Bài này giúp bạn quyết định, xin duyệt và chia việc.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Decide with facts, not with feelings.', 'Quyết định dựa trên sự thật, không theo cảm tính.'),
    t('Get a written yes from your teacher before writing code.', 'Có câu đồng ý bằng chữ của giảng viên trước khi viết mã.'),
    t('Give each of the 5 members complete screens, plus one shared duty.', 'Chia cho mỗi người trong 5 người những màn hình trọn vẹn, cộng một việc chung.'),
    t('Know what to do if the answer is no.', 'Biết phải làm gì nếu câu trả lời là không.'),
  ])}

<h2>${t('What the documents say', 'Tài liệu của môn nói gì')}</h2>
${ds([
    t(`The teacher's guide recommends JDK, NetBeans and MySQL. It allows another stack only when the teacher agrees (${L.swp('swp391-tai-lieu-cong-cu', 'lesson 0.6')}).`,
      `Hướng dẫn của giảng viên đề nghị JDK, NetBeans và MySQL. Công nghệ khác chỉ được dùng khi giảng viên đồng ý (${L.swp('swp391-tai-lieu-cong-cu', 'bài 0.6')}).`),
    t('The FLM syllabus of 04/09/2026 asks students to choose the topic and the technology stack and get the teacher\'s approval <strong>before implementing</strong>. Its CLO4 names Java, .NET and Node.js for web applications.',
      'Đề cương FLM ngày 04/09/2026 yêu cầu sinh viên chọn đề tài và công nghệ rồi xin giảng viên duyệt <strong>trước khi làm</strong>. CLO4 của đề cương ghi ứng dụng web bằng Java, .NET hoặc Node.js.'),
  ])}
<p>${t(
    'So this track is possible, but it is never automatic. Your class teacher decides.',
    'Vậy nhánh này làm được, nhưng không bao giờ là đương nhiên. Người quyết định là giảng viên lớp bạn.')}</p>

<h2>${t('Compare the two', 'So sánh hai hướng')}</h2>
${bang(['', 'Servlet/JSP + MySQL', 'React + Spring Boot + PostgreSQL'], [
    [t('Programs running on your laptop', 'Số chương trình phải bật trên máy'), t('2: Tomcat, MySQL', '2: Tomcat, MySQL'), t('3: Vite (the React dev server), Spring Boot, PostgreSQL', '3: Vite (máy chủ dev của React), Spring Boot, PostgreSQL')],
    [t('Languages in one screen', 'Ngôn ngữ trong một màn hình'), 'Java, JSP, SQL', 'JavaScript, Java, SQL'],
    [t('Teacher\'s samples', 'Mẫu của giảng viên'), t('fit directly', 'dùng được ngay'), t('must be adapted (this track shows how)', 'phải chỉnh lại (nhánh này chỉ cách)')],
    [t('Extra things to learn', 'Thứ phải học thêm'), t('little after PRJ301', 'ít, nếu đã học PRJ301'), 'JSON API, JPA, Flyway, CORS/proxy'],
    [t('Typical late problem', 'Rắc rối thường gặp lúc cuối'), t('SQL and rules mixed into servlets', 'SQL và luật nghiệp vụ nằm lẫn trong servlet'), t('front end and back end do not agree on the JSON', 'giao diện và máy chủ không khớp nhau về JSON')],
    [t('Useful after the subject', 'Lợi ích sau môn học'), t('you understand how the web works underneath', 'hiểu web chạy bên dưới thế nào'), t('close to how many companies build web systems', 'gần với cách nhiều công ty làm hệ thống web')],
  ])}
<div class="callout"><strong>${t('Four questions. Choose this track only with four yeses.', 'Bốn câu hỏi. Chỉ chọn nhánh này khi cả bốn câu đều là có.')}</strong>
${ds([
    t('Has the teacher agreed in writing?', 'Giảng viên đã đồng ý bằng chữ chưa?'),
    t('Can at least 3 members already build a React page that calls an API?', 'Có ít nhất 3 người đã tự làm được một trang React gọi API chưa?'),
    t('Is every member willing to write both the React page and the Java code of their own screens?', 'Mỗi người có chịu viết cả trang React lẫn mã Java cho màn hình của mình không?'),
    t('Can the empty skeleton run on all 5 laptops by the end of week 1?', 'Khung dự án rỗng có chạy được trên cả 5 máy trước cuối tuần 1 không?'),
  ], 'ol')}</div>
<p>${t(
    'One no means: stay with Servlet/JSP and MySQL. A finished simple system scores better than an unfinished modern one.',
    'Chỉ cần một câu không thì hãy ở lại với Servlet/JSP và MySQL. Hệ thống đơn giản mà xong được điểm tốt hơn hệ thống hiện đại mà dang dở.')}</p>

<h2>${t('Ask the teacher', 'Xin giảng viên duyệt')}</h2>
<p>${t('Send this in the channel your class uses, so the answer is on record. Change the parts in angle brackets and the reasons: they must be true for your team.', 'Gửi vào kênh lớp bạn đang dùng để câu trả lời được lưu lại. Sửa các chỗ trong dấu ngoặc nhọn và phần lý do: những gì viết phải đúng với nhóm bạn.')}</p>
${chu(TIN[en ? 'en' : 'vi'])}
<p>${t('Copy the answer into the repository, for example in <code>docs/decisions.md</code>, with the date.', 'Chép câu trả lời vào repository, ví dụ file <code>docs/decisions.md</code>, có ghi ngày.')}</p>
<p><strong>${t('If the answer is no', 'Nếu câu trả lời là không')}</strong>: ${t(
    'you lose very little. The topic, use cases, business rules, ERD, Git habits and test cases stay the same. Follow',
    'bạn gần như không mất gì. Đề tài, use case, luật nghiệp vụ, ERD, thói quen Git và ca kiểm thử giữ nguyên. Hãy theo')} ${L.swp('swp391-4-code-one-screen-mvc', t('lesson 4.4', 'bài 4.4'))} ${t('for the code. You can still practise this track in the summer.', 'cho phần mã. Nhánh này để dành luyện vào kỳ nghỉ.')}</p>

<h2>${t('Split the work for 5 people', 'Chia việc cho 5 người')}</h2>
<div class="pitfall co-tieu-de"><strong>${t('Do not split into "2 front end, 3 back end".', 'Đừng chia "2 người giao diện, 3 người máy chủ".')}</strong>
<p>${t(
    'In the lecturer\'s plan each member is graded on their own complete screens. A front-end-only member cannot explain the rule or the SQL behind the page. Both halves also wait for each other every week.',
    'Theo cách chấm trong slide của giảng viên, mỗi người được chấm trên các màn hình trọn vẹn của chính mình. Người chỉ làm giao diện sẽ không giải thích được luật và SQL phía sau. Hai nửa còn phải chờ nhau mỗi tuần.')}</p></div>
<p>${t(
    'Split by <strong>vertical slice</strong>: one person owns a function from the table to the page. Here is an example for the library topic.',
    'Hãy chia theo <strong>lát cắt dọc</strong> (vertical slice): một người giữ một chức năng từ bảng dữ liệu tới trang web. Ví dụ với đề tài thư viện:')}</p>
${bang([t('Member', 'Người'), t('Function (pages + API + tables + tests)', 'Chức năng (trang + API + bảng + test)'), t('Shared duty', 'Việc chung')], [
    ['A', t('sign-in, profile, member accounts', 'đăng nhập, hồ sơ, tài khoản bạn đọc'), t('Leader: plan, weekly report, questions to the teacher', 'Trưởng nhóm: kế hoạch, báo cáo tuần, hỏi giảng viên')],
    ['B', t('books, categories, copies', 'sách, thể loại, số bản'), t('Documents: joins the SRS and SDS', 'Tài liệu: ghép SRS và SDS')],
    ['C', t('lend a book, return a book, loan history', 'cho mượn, trả sách, lịch sử mượn'), t('Quality: review checklist, test rounds', 'Chất lượng: danh sách soát, các vòng test')],
    ['D', t('reservations, fines', 'đặt trước, tiền phạt'), t('Release: migrations, tags, demo database', 'Phát hành: migration, tag, dữ liệu demo')],
    ['E', t('dashboard, reports, reminders', 'trang tổng quan, báo cáo, nhắc hạn'), t('Interface: shared layout, menu, colours', 'Giao diện: khung chung, menu, màu sắc')],
  ])}
<p>${t('Two days of shared work come first, done together: the skeleton of', 'Trước đó cả nhóm làm chung hai ngày: khung dự án ở')} ${L.swp('swp391-r-2-dung-khung', 'R.2')}, ${t(
    'one error format, one page format, the layout. After that each person works on a branch.',
    'một định dạng lỗi, một định dạng phân trang, khung giao diện. Sau đó mỗi người làm trên nhánh riêng.')} ${t('Roles and the Definition of Done are in', 'Vai trò và Definition of Done nằm ở')} ${L.swp('swp391-p-1-ban-do-ca-ky', 'P.1')}, ${t('the team charter in', 'hợp đồng nhóm ở')} ${L.swp('swp391-p-2-hop-dong-nhom-git-flow', 'P.2')}.</p>
${bang([t('Week', 'Tuần'), t('What must be true', 'Điều phải đạt được')], [
    ['1', t('teacher\'s answer saved; skeleton runs on 5 laptops; one merged pull request per person', 'đã lưu câu trả lời của giảng viên; khung chạy trên 5 máy; mỗi người có một pull request được merge')],
    ['2', t('SRS and ERD agreed; the JSON of every API written down before coding', 'thống nhất SRS và ERD; viết xong JSON của từng API trước khi viết mã')],
    ['3', t('each person has one complete function, tested, on <code>main</code>', 'mỗi người có một chức năng trọn vẹn, có test, đã vào <code>main</code>')],
  ])}
<p>${t('These three weeks are this course\'s suggestion. Put your real deadlines on top of them.', 'Ba tuần này là gợi ý của khóa học. Hãy đặt hạn nộp thật của lớp bạn lên trước.')}</p>

<h2>${t('What to learn first', 'Cần học gì trước')}</h2>
${bang([t('You need to', 'Bạn cần'), t('Lesson', 'Bài học')], [
    [t('call an API from React and show its errors', 'gọi API từ React và hiện lỗi'), L.fer('fer202-11-6-json-server-sang-spring', t('FER202 11.6: from json-server to Spring Boot', 'FER202 11.6: từ json-server sang Spring Boot'))],
    [t('write a REST controller and return the right status', 'viết REST controller và trả đúng mã'), `${L.sb('sb-4-1-restcontroller', 'Spring Boot 4.1')}, ${L.sb('sb-4-5-thiet-ke-rest', '4.5')}, ${L.sb('sb-5-2-exception-handler-spring', '5.2')}`],
    [t('store data with JPA', 'lưu dữ liệu bằng JPA'), `${L.sb('sb-6-1-entity-repository', 'Spring Boot 6.1')}, ${L.sb('sb-6-3-quan-he-jpa', '6.3')}, ${L.sb('sb-6-5-transaction', '6.5')}`],
    [t('create tables with constraints', 'tạo bảng có ràng buộc'), `${L.pg('postgresql-3-2-khoa-ngoai', 'PostgreSQL 3.2')}, ${L.pg('postgresql-3-3-rang-buoc-cot', '3.3')}; ${t('coming from MySQL or SQL Server', 'chuyển từ MySQL, SQL Server')}: ${L.pg('postgresql-0-5-tu-sql-server-mysql', '0.5')}`],
    [t('change the database as a team', 'cả nhóm cùng sửa cấu trúc dữ liệu'), L.sb('sb-8-2-viet-migration', t('Spring Boot 8.2: Flyway migrations', 'Spring Boot 8.2: migration với Flyway'))],
    [t('sign in and check roles', 'đăng nhập và kiểm vai trò'), `${L.sb('sb-9-3-dang-nhap-jwt', 'Spring Boot 9.3')}, ${L.sb('sb-9-6-phan-quyen-role', '9.6')}, ${L.sb('sb-21-2-jwt-refresh-cookie', '21.2')}`],
    [t('work with branches and pull requests', 'làm việc với nhánh và pull request'), `${L.git('git-kd-7-mot-lan-va-moi-ngay', 'Git KĐ.7')}, ${L.git('git-6-1-giai-phau-pr', '6.1')}, ${L.git('git-3-3-xung-dot', '3.3')}`],
    [t('write tests', 'viết test'), `${L.sb('sb-11-1-junit5', 'Spring Boot 11.1')}, ${L.sb('sb-11-2-mockito', '11.2')}, ${L.swt('swt301-junit-hands-on', 'SWT301 8.5')}`],
  ])}

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${bang([t('Mistake', 'Lỗi'), t('What to do instead', 'Nên làm thế nào')], [
    [t('Coding first, asking later', 'Viết mã trước, hỏi sau'), t('No code before the written yes. Work on the SRS while you wait.', 'Chưa có câu đồng ý thì chưa viết mã. Trong lúc chờ, hãy làm SRS.')],
    [t('Adding Redis, microservices, Kubernetes "to look strong"', 'Thêm Redis, microservice, Kubernetes "cho oai"'), t('Each part you add is a part you must explain and a part that can fail in the demo.', 'Thêm phần nào là phải giải thích phần đó, và phần đó có thể hỏng lúc demo.')],
    [t('One strong member builds the base alone for three weeks', 'Một bạn giỏi tự dựng nền suốt ba tuần'), t('Limit the skeleton to two days. Everyone must be able to run and explain it.', 'Giới hạn khung trong hai ngày. Ai cũng phải chạy và giải thích được nó.')],
    [t('Changing the stack in week 5', 'Đổi công nghệ ở tuần 5'), t('Decide once, at the end of week 1.', 'Quyết định một lần, vào cuối tuần 1.')],
  ])}

<h2>${t('Your turn', 'Tự làm')}</h2>
${ds([
    t('Answer the four questions with your team. Write one piece of evidence next to each yes.', 'Cùng nhóm trả lời bốn câu hỏi. Cạnh mỗi câu có, ghi một bằng chứng.'),
    t('Rewrite the message for your real topic and send it.', 'Viết lại tin nhắn cho đề tài thật của nhóm rồi gửi.'),
    t('Fill the work table for your topic. Each row must contain a page, an API, a table and a test.', 'Điền bảng chia việc cho đề tài của nhóm. Mỗi dòng phải có trang, API, bảng và test.')
      + mo(t('Hint', 'Gợi ý'), `<p>${t('If a row has no table of its own, it is probably too small or it is only half of a function.', 'Nếu một dòng không có bảng riêng, có thể nó quá nhỏ hoặc chỉ là một nửa chức năng.')}</p>`),
  ], 'ol')}
<h3>${t('Check yourself', 'Tự kiểm')}</h3>
${ds([
    t('Where is the teacher\'s answer saved? Can every member open it?', 'Câu trả lời của giảng viên lưu ở đâu? Ai cũng mở được chưa?'),
    t('Pick a member at random. Can they name the table, the API and the page they own?', 'Chỉ bất kỳ một người. Bạn ấy kể được bảng, API và trang mình giữ không?'),
    t('What will the team do tomorrow if the answer is no?', 'Ngày mai nhóm làm gì nếu câu trả lời là không?'),
  ])}
<p>${t('Next', 'Bài sau')}: ${L.swp('swp391-r-2-dung-khung', t('R.2, build the skeleton', 'R.2, dựng khung dự án'))}.</p>`;
};
export const R1 = {
  title: 'R.1 — Should your team choose React + Spring Boot + PostgreSQL? Approval and splitting the work for 5|||R.1 — Có nên chọn React + Spring Boot + PostgreSQL? Xin duyệt và chia việc cho 5 người',
  slug: 'swp391-r-1-chon-nhanh',
  type: 'LESSON',
  description: 'So sánh với Servlet/JSP + MySQL, bốn câu hỏi để quyết định, mẫu tin nhắn xin giảng viên duyệt, cách chia việc theo lát cắt dọc cho 5 người, và những bài cần học trước.',
  than,
};
