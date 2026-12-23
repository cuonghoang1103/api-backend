/**
 * SWP391 · mục "Viết user story" của bài 2.2 (23/12/2026). Đề cương FLM 04/09/2026 đòi từ 12 user story ở mốc 1.
 * Ví dụ lấy từ LabFlow, cùng luật với bài 3.11: trên 30 chỗ phải duyệt, huỷ trước 2 giờ, check-in ±15 phút.
 */
import { bi } from './_slides.mjs';

const link = (slug, chu) => `<a href="/courses/software-development-project/learn?lessonSlug=${slug}">${chu}</a>`;
const bang = (dau, hang) => `<table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const c = (s) => `<code>${s}</code>`;
const ma = (s) => `<pre><code class="language-text">${s.trim().replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;

export const vietUserStory = bi(`<h3>Writing user stories</h3>
<p>A <strong>user story</strong> says in one sentence who wants something, what they want, and why. The syllabus of 04/09/2026 asks for at least <strong>12</strong> of them in the SRS at milestone 1. If your class follows the lecturer's slides, the same sentence goes into the <em>Description</em> field of a use case.</p>
<p>Under the new syllabus, add a table to section 1.3 (User Requirements) of the SRS with the columns ID, user story, use case and priority, then list the acceptance criteria below it. The template has no section for stories, so check this place with your teacher.</p>
${ma(`
As a <role>,
I want to <do something>,
so that <I get this benefit>.`)}
<ul>
<li><strong>Role</strong> — one of your actors, never "user" or "the system".</li>
<li><strong>Do something</strong> — one action the person finishes, not a button.</li>
<li><strong>Benefit</strong> — the reason. If you cannot write it, ask the customer whether the feature is needed.</li>
</ul>
<h4>Acceptance criteria: when is it finished?</h4>
<p>The sentence alone cannot be tested. Under it, write a few <strong>acceptance criteria</strong> in three parts: the situation, the action, the result.</p>
${ma(`
Given <the situation before>
When  <the person does this>
Then  <the system does that>`)}
<p>Write at least one for the normal case and one for a refusal. Each criterion becomes a test case later (${link('swp391-5-2-system-test-template3', '5.2')}).</p>
<h4>Three stories from LabFlow, a lab booking system</h4>
<p><strong>US-01 — Book a lab room.</strong> As a Student, I want to book a free lab room so that I have a place to do my lab work.</p>
${ma(`
AC1  Given room A101 has 25 seats and is free from 9:00 to 11:00 tomorrow
     When  I book it for that time
     Then  the booking is CONFIRMED and I receive a QR code
AC2  Given room B201 has 40 seats and is free at that time
     When  I book it
     Then  the booking is PENDING_APPROVAL and the Lab Manager sees it in the queue
AC3  Given another student has already booked A101 from 10:00 to 12:00
     When  I book A101 from 9:00 to 11:00
     Then  the system refuses and shows the free times`)}
<p><strong>US-02 — Cancel a booking.</strong> As a Student, I want to cancel my booking so that other students can use the room.</p>
${ma(`
AC1  Given my booking starts at 14:00
     When  I cancel it at 11:30
     Then  the booking is CANCELLED and the room is free again from 14:00
AC2  Given my booking starts at 14:00
     When  I try to cancel it at 12:30
     Then  the system refuses, because less than 2 hours remain`)}
<p><strong>US-03 — Check a student in.</strong> As Lab Staff, I want to scan a student's QR code so that I know who is using the room.</p>
${ma(`
AC1  Given a CONFIRMED booking that starts at 9:00
     When  I scan its QR code at 9:10
     Then  the booking is CHECKED_IN
AC2  Given a CONFIRMED booking that starts at 9:00
     When  I scan its QR code at 8:30
     Then  the system refuses and shows the time check-in opens, 8:45`)}
<p>Notice the numbers: 40 seats, 12:30, 8:45. "The system handles it properly" cannot be tested; "the booking is CANCELLED" can.</p>
<h4>From use cases to stories</h4>
<p>Use cases and user stories work together. A use case is one complete task of an actor, with all its paths. A story is a smaller piece you can build and show within a few days.</p>
<ol>
<li>Start with one story for each use case, using its normal flow.</li>
<li>If the story is too big, give an alternative flow its own story. "Book a room" and "Join the waiting list when the room is full" are two stories.</li>
<li>Turn each exception into an acceptance criterion, not into a story.</li>
<li>Write the use-case ID next to the story, for example US-02 (UC-14), and use the same ID on the GitLab issue.</li>
</ol>
<h4>Check each story with INVEST</h4>
${bang(['Letter', 'Question', 'Warning sign'], [
    ['<strong>I</strong>ndependent', 'Can we build it without waiting for another unfinished story?', 'Five stories that only work together'],
    ['<strong>N</strong>egotiable', 'Does it leave the design open?', '"I want a blue button at the top right"'],
    ['<strong>V</strong>aluable', 'Does the person in the story gain something?', '"As a developer, I want a reservation table"'],
    ['<strong>E</strong>stimable', 'Can the team guess the effort?', 'Nobody knows what "smart search" means'],
    ['<strong>S</strong>mall', 'Is it small enough for one member to finish several like it in one iteration?', '"As an Admin, I want to manage everything"'],
    ['<strong>T</strong>estable', 'Can someone else run the criteria and say pass or fail?', '"The page should be fast and easy to use"'],
  ])}
<h4>Try it</h4>
<p>This story fails INVEST: "As a user, I want a good approval screen so that approving is convenient." Rewrite it for LabFlow with two acceptance criteria.</p>
<details><summary>One good answer</summary><div class="dap-an"><p>As a <strong>Lab Manager</strong>, I want to reject a booking request with a reason so that the student can fix it and ask again.</p>
${ma(`
AC1  Given a booking that is PENDING_APPROVAL
     When  I reject it and write "Please add the course name to the purpose"
     Then  the booking is REJECTED, the time slot is free, and the student gets the reason by email
AC2  Given a booking that is PENDING_APPROVAL
     When  I reject it and leave the reason empty
     Then  the system refuses and asks for a reason`)}
<p>The role is a real actor, the action is one decision, and both criteria can be tested.</p></div></details>
<h4>What a list of 12 looks like</h4>
<p>This is a <strong>sample</strong> so that you can picture the finished table. It belongs to LabFlow; your team must write the stories of its own topic. The priorities follow MoSCoW: Must, Should, Could.</p>
${bang(["ID", "User story", "Use case", "Priority"], [
    ["US-01", "As a Student, I want to book a free lab room so that I have a place to do my lab work.", "Book a room", "Must"],
    ["US-02", "As a Student, I want to cancel my booking so that other students can use the room.", "Cancel a booking", "Must"],
    ["US-04", "As a Student, I want to join the waiting list when a room is full so that I get the room if someone cancels.", "Join the waiting list", "Could"],
    ["US-05", "As a Student, I want to see my bookings so that I remember where and when to go.", "View my bookings", "Must"],
    ["US-06", "As a Student, I want to check out when I leave so that the room is recorded as returned.", "Check out", "Should"],
    ["US-03", "As Lab Staff, I want to scan a student's QR code so that I know who is using the room.", "Check in", "Must"],
    ["US-07", "As Lab Staff, I want to see today's bookings so that I can prepare the rooms in time.", "View today's bookings", "Should"],
    ["US-08", "As a Lab Manager, I want to approve a request for a large room so that it is used for a good reason.", "Approve a request", "Must"],
    ["US-09", "As a Lab Manager, I want to reject a request with a reason so that the student can fix it and ask again.", "Reject a request", "Must"],
    ["US-10", "As a Lab Manager, I want to see the requests waiting for approval so that I answer the oldest ones first.", "View the approval queue", "Should"],
    ["US-11", "As an Admin, I want to add a room with its number of seats so that students can book it.", "Add a room", "Must"],
    ["US-12", "As an Admin, I want to change the opening hours of a room so that nobody books it while it is closed.", "Set opening hours", "Should"],
  ])}
<p>To make yours, list the actors first, then write down what each one comes to the system to finish.</p>
<p class="ghi-chu">To go deeper: <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-5-user-story-ac">user stories and acceptance criteria in the course "One-person project, five roles"</a>.</p>
<div class="callout"><strong>For milestone 1 (syllabus of 04/09/2026):</strong> 12 stories is the minimum. Three to five stories for each main actor usually gets you there. Check that every ${c('status')} change in your ${link('swp391-3-11-so-do-trang-thai', 'state diagram (3.11)')} belongs to a story or a timer rule.</div>`,

`<h3>Viết user story</h3>
<p><strong>User story</strong> nói trong một câu: ai muốn, muốn gì, và để làm gì. Đề cương 04/09/2026 đòi từ <strong>12</strong> user story trong SRS ở mốc 1. Nếu lớp bạn theo slide giảng viên, chính câu này điền vào trường <em>Description</em> của use case.</p>
<p>Theo đề cương mới, thêm một bảng vào mục 1.3 (User Requirements) của SRS với các cột mã, user story, use case, độ ưu tiên, rồi ghi tiêu chí chấp nhận bên dưới. Mẫu SRS không có mục riêng cho story, nên hãy hỏi giảng viên đặt ở đây có được không.</p>
${ma(`
Là <vai trò>,
tôi muốn <làm một việc>,
để <được lợi ích này>.`)}
<ul>
<li><strong>Vai trò</strong> — một actor của hệ thống, đừng ghi "người dùng" hay "hệ thống".</li>
<li><strong>Làm một việc</strong> — một việc người đó làm xong được, không phải một nút bấm.</li>
<li><strong>Lợi ích</strong> — lý do. Không viết ra được thì hãy hỏi khách hàng xem có cần tính năng này không.</li>
</ul>
<p class="ghi-chu">SRS nộp bằng tiếng Anh thì dùng mẫu: As a … , I want to … , so that …</p>
<h4>Tiêu chí chấp nhận: thế nào là xong?</h4>
<p>Một câu story thì chưa kiểm thử được. Bên dưới nó, hãy viết vài <strong>tiêu chí chấp nhận</strong> (acceptance criteria) gồm ba phần: tình huống, thao tác, kết quả.</p>
${ma(`
Given <tình huống trước đó>
When  <người dùng làm việc này>
Then  <hệ thống làm việc kia>`)}
<p>Viết ít nhất một tiêu chí cho trường hợp bình thường và một cho trường hợp bị từ chối. Sau này mỗi tiêu chí thành một test case (${link('swp391-5-2-system-test-template3', '5.2')}).</p>
<h4>Ba story của LabFlow, hệ thống đặt phòng lab</h4>
<p><strong>US-01 — Đặt phòng lab.</strong> Là sinh viên, tôi muốn đặt một phòng lab còn trống để có chỗ làm bài lab.</p>
${ma(`
AC1  Given phòng A101 có 25 chỗ và trống từ 9:00 tới 11:00 ngày mai
     When  tôi đặt phòng đúng khung giờ đó
     Then  lượt đặt ở trạng thái CONFIRMED và tôi nhận được mã QR
AC2  Given phòng B201 có 40 chỗ và trống trong khung giờ đó
     When  tôi đặt phòng này
     Then  lượt đặt ở PENDING_APPROVAL và quản lý phòng lab thấy nó trong hàng chờ
AC3  Given sinh viên khác đã đặt A101 từ 10:00 tới 12:00
     When  tôi đặt A101 từ 9:00 tới 11:00
     Then  hệ thống từ chối và hiện các khung giờ còn trống`)}
<p><strong>US-02 — Huỷ lượt đặt.</strong> Là sinh viên, tôi muốn huỷ lượt đặt của mình để sinh viên khác dùng được phòng.</p>
${ma(`
AC1  Given lượt đặt của tôi bắt đầu lúc 14:00
     When  tôi huỷ lúc 11:30
     Then  lượt đặt ở CANCELLED và phòng trống trở lại từ 14:00
AC2  Given lượt đặt của tôi bắt đầu lúc 14:00
     When  tôi huỷ lúc 12:30
     Then  hệ thống từ chối, vì còn chưa tới 2 giờ`)}
<p><strong>US-03 — Check-in cho sinh viên.</strong> Là nhân viên phòng lab, tôi muốn quét mã QR của sinh viên để biết ai đang dùng phòng.</p>
${ma(`
AC1  Given một lượt đặt CONFIRMED bắt đầu lúc 9:00
     When  tôi quét mã QR lúc 9:10
     Then  lượt đặt chuyển sang CHECKED_IN
AC2  Given một lượt đặt CONFIRMED bắt đầu lúc 9:00
     When  tôi quét mã QR lúc 8:30
     Then  hệ thống từ chối và hiện giờ bắt đầu nhận check-in là 8:45`)}
<p>Để ý các con số: 40 chỗ, 12:30, 8:45. "Hệ thống xử lý hợp lý" thì không kiểm thử được; "lượt đặt ở CANCELLED" thì được.</p>
<h4>Từ use case tách ra story</h4>
<p>Use case và user story đi cùng nhau. Use case là trọn một việc của actor, với mọi đường đi. Story là một phần nhỏ hơn, làm xong và trình diễn được trong vài ngày.</p>
<ol>
<li>Bắt đầu bằng một story cho mỗi use case, lấy từ normal flow.</li>
<li>Story to quá thì tách alternative flow thành story riêng. "Đặt phòng" và "Vào danh sách chờ khi phòng kín" là hai story.</li>
<li>Exception thì viết thành tiêu chí chấp nhận, đừng viết thành story.</li>
<li>Ghi mã use case bên cạnh story, ví dụ US-02 (UC-14), và dùng đúng mã đó trên issue GitLab.</li>
</ol>
<h4>Tự kiểm từng story bằng INVEST</h4>
${bang(['Chữ', 'Câu hỏi', 'Dấu hiệu hỏng'], [
    ['<strong>I</strong>ndependent (độc lập)', 'Làm được mà không phải chờ story khác còn dang dở?', 'Năm story phải xong hết mới chạy được'],
    ['<strong>N</strong>egotiable (còn bàn được)', 'Có để ngỏ cách thiết kế không?', '"Tôi muốn nút màu xanh ở góc phải"'],
    ['<strong>V</strong>aluable (có ích)', 'Người trong story có được lợi gì không?', '"Là lập trình viên, tôi muốn có bảng reservation"'],
    ['<strong>E</strong>stimable (ước lượng được)', 'Nhóm đoán được công sức không?', 'Không ai rõ "tìm kiếm thông minh" là gì'],
    ['<strong>S</strong>mall (nhỏ)', 'Có đủ nhỏ để một người làm xong vài cái như vậy trong một iteration không?', '"Là admin, tôi muốn quản lý mọi thứ"'],
    ['<strong>T</strong>estable (kiểm thử được)', 'Người khác chạy theo tiêu chí rồi nói được đạt hay không?', '"Trang phải nhanh và dễ dùng"'],
  ])}
<h4>Tự làm</h4>
<p>Story này không đạt INVEST: "Là người dùng, tôi muốn có màn hình duyệt thật tốt để việc duyệt được thuận tiện." Hãy viết lại cho LabFlow, kèm hai tiêu chí chấp nhận.</p>
<details><summary>Một đáp án tốt</summary><div class="dap-an"><p>Là <strong>quản lý phòng lab</strong>, tôi muốn từ chối một yêu cầu đặt phòng kèm lý do để sinh viên sửa và xin lại.</p>
${ma(`
AC1  Given một lượt đặt đang PENDING_APPROVAL
     When  tôi từ chối và ghi "Hãy ghi thêm tên môn vào mục đích"
     Then  lượt đặt ở REJECTED, khung giờ được trả lại, và sinh viên nhận lý do qua email
AC2  Given một lượt đặt đang PENDING_APPROVAL
     When  tôi từ chối mà để trống lý do
     Then  hệ thống không cho và yêu cầu ghi lý do`)}
<p>Vai trò là một actor thật, thao tác là một quyết định, và cả hai tiêu chí đều kiểm thử được.</p></div></details>
<h4>Danh sách 12 story trông ra sao</h4>
<p>Đây là danh sách <strong>mẫu để hình dung</strong> bảng hoàn chỉnh. Nó là của LabFlow; nhóm bạn phải viết story của đề tài mình. Độ ưu tiên ghi theo MoSCoW: Must (bắt buộc), Should (nên có), Could (có thì tốt).</p>
${bang(["Mã", "User story", "Use case", "Ưu tiên"], [
    ["US-01", "Là sinh viên, tôi muốn đặt một phòng lab còn trống để có chỗ làm bài lab.", "Đặt phòng", "Must"],
    ["US-02", "Là sinh viên, tôi muốn huỷ lượt đặt của mình để sinh viên khác dùng được phòng.", "Huỷ lượt đặt", "Must"],
    ["US-04", "Là sinh viên, tôi muốn vào danh sách chờ khi phòng đã kín để có phòng nếu ai đó huỷ.", "Vào danh sách chờ", "Could"],
    ["US-05", "Là sinh viên, tôi muốn xem các lượt đặt của mình để nhớ phải tới đâu và lúc nào.", "Xem lượt đặt của tôi", "Must"],
    ["US-06", "Là sinh viên, tôi muốn trả phòng khi ra về để hệ thống ghi nhận phòng đã được trả.", "Trả phòng", "Should"],
    ["US-03", "Là nhân viên phòng lab, tôi muốn quét mã QR của sinh viên để biết ai đang dùng phòng.", "Check-in", "Must"],
    ["US-07", "Là nhân viên phòng lab, tôi muốn xem các lượt đặt hôm nay để chuẩn bị phòng kịp giờ.", "Xem lượt đặt hôm nay", "Should"],
    ["US-08", "Là quản lý phòng lab, tôi muốn duyệt yêu cầu mượn phòng lớn để phòng được dùng đúng việc.", "Duyệt yêu cầu", "Must"],
    ["US-09", "Là quản lý phòng lab, tôi muốn từ chối một yêu cầu kèm lý do để sinh viên sửa và xin lại.", "Từ chối yêu cầu", "Must"],
    ["US-10", "Là quản lý phòng lab, tôi muốn xem các yêu cầu đang chờ duyệt để trả lời yêu cầu cũ nhất trước.", "Xem hàng chờ duyệt", "Should"],
    ["US-11", "Là admin, tôi muốn thêm một phòng kèm số chỗ để sinh viên đặt được phòng đó.", "Thêm phòng", "Must"],
    ["US-12", "Là admin, tôi muốn đổi giờ mở cửa của một phòng để không ai đặt vào lúc phòng đóng.", "Đặt giờ mở cửa", "Should"],
  ])}
<p>Để làm bảng của nhóm, hãy kê các actor trước, rồi ghi việc mỗi người vào hệ thống để làm cho xong.</p>
<p class="ghi-chu">Muốn học sâu hơn: <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-5-user-story-ac">user story và tiêu chí chấp nhận ở khoá "Dự án một mình 5 vai"</a>.</p>
<div class="callout"><strong>Cho mốc 1 (đề cương 04/09/2026):</strong> 12 story là mức tối thiểu. Mỗi actor chính có ba tới năm story thì thường là đủ. Kiểm thêm: mỗi lần đổi ${c('status')} trong ${link('swp391-3-11-so-do-trang-thai', 'sơ đồ trạng thái (3.11)')} phải thuộc về một story hoặc một luật hẹn giờ.</div>`);
