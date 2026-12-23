/**
 * SWP391 · 3.11 — vẽ sơ đồ trạng thái từ số 0 (bài chữ, 23/12/2026). Đề cương FLM 04/09/2026 chấm "valid state diagram" ở mốc 1.
 * Ví dụ: lượt đặt phòng của LabFlow (đề tài mẫu của khoá du-an-mot-minh-5-vai). Con số lấy từ luật BR-06…BR-09 của khoá đó:
 * trên 30 chỗ thì phải duyệt, huỷ trước 2 giờ, check-in ±15 phút, quá 15 phút là vắng mặt.
 * Sơ đồ là mã Mermaid, trang học tự vẽ. Nhãn mermaid không được có thẻ HTML, dấu hai chấm hay chấm phẩy.
 */
import { bi } from './_slides.mjs';

const esc = (s) => s.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ve = (ma) => `<pre><code class="language-mermaid">${esc(ma)}</code></pre>`;
const nguon = (chu, ma) => `<details><summary>${chu}</summary><pre><code class="language-text">${esc(ma)}</code></pre></details>`;
const link = (slug, chu) => `<a href="/courses/software-development-project/learn?lessonSlug=${slug}">${chu}</a>`;
const bang = (dau, hang) => `<table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const c = (s) => `<code>${s}</code>`;

const DON = { en: `stateDiagram-v2
  direction LR
  [*] --> CONFIRMED
  CONFIRMED --> CHECKED_IN : scan QR
  CHECKED_IN --> COMPLETED : check out
  COMPLETED --> [*]`, vi: `stateDiagram-v2
  direction LR
  [*] --> CONFIRMED
  CONFIRMED --> CHECKED_IN : quét QR
  CHECKED_IN --> COMPLETED : trả phòng
  COMPLETED --> [*]` };

export const DAY_DU = { en: `stateDiagram-v2
  state seats <<choice>>
  [*] --> seats
  seats --> CONFIRMED : [30 seats or fewer] / send QR
  seats --> PENDING_APPROVAL : [over 30 seats]
  PENDING_APPROVAL --> CONFIRMED : approve / send QR
  PENDING_APPROVAL --> REJECTED : reject [reason given] / free slot, send email
  PENDING_APPROVAL --> CANCELLED : cancel / free slot
  CONFIRMED --> CANCELLED : cancel [2 h or more before start] / free slot
  CONFIRMED --> CHECKED_IN : scan QR [within 15 min of start]
  CONFIRMED --> NO_SHOW : timer [15 min after start] / free slot, add penalty
  CHECKED_IN --> COMPLETED : check out
  REJECTED --> [*]
  CANCELLED --> [*]
  NO_SHOW --> [*]
  COMPLETED --> [*]`, vi: `stateDiagram-v2
  state so_cho <<choice>>
  [*] --> so_cho
  so_cho --> CONFIRMED : [tối đa 30 chỗ] / gửi QR
  so_cho --> PENDING_APPROVAL : [trên 30 chỗ]
  PENDING_APPROVAL --> CONFIRMED : duyệt / gửi QR
  PENDING_APPROVAL --> REJECTED : từ chối [có lý do] / trả khung giờ, gửi email
  PENDING_APPROVAL --> CANCELLED : huỷ / trả khung giờ
  CONFIRMED --> CANCELLED : huỷ [còn ít nhất 2 giờ mới bắt đầu] / trả khung giờ
  CONFIRMED --> CHECKED_IN : quét QR [trong 15 phút quanh giờ bắt đầu]
  CONFIRMED --> NO_SHOW : hẹn giờ [quá giờ bắt đầu 15 phút] / trả khung giờ, cộng điểm phạt
  CHECKED_IN --> COMPLETED : trả phòng
  REJECTED --> [*]
  CANCELLED --> [*]
  NO_SHOW --> [*]
  COMPLETED --> [*]` };

const SAI = { en: `stateDiagram-v2
  BOOKING_PAGE --> APPROVE : click button
  APPROVE --> APPROVED
  APPROVED --> CHECKED_IN : scan QR
  CANCELLED --> [*]`, vi: `stateDiagram-v2
  BOOKING_PAGE --> APPROVE : bấm nút
  APPROVE --> APPROVED
  APPROVED --> CHECKED_IN : quét QR
  CANCELLED --> [*]` };

const MUON = { en: `stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> REJECTED : reject [reason given]
  REQUESTED --> ON_LOAN : hand over [item in stock] / set due date to 3 days later
  ON_LOAN --> RETURNED : return
  ON_LOAN --> OVERDUE : timer [past due date] / send reminder
  OVERDUE --> RETURNED : return / add penalty
  OVERDUE --> LOST : report lost [30 days overdue] / charge fee
  REJECTED --> [*]
  RETURNED --> [*]
  LOST --> [*]`, vi: `stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> REJECTED : từ chối [có lý do]
  REQUESTED --> ON_LOAN : giao đồ [còn trong kho] / đặt hạn trả sau 3 ngày
  ON_LOAN --> RETURNED : trả
  ON_LOAN --> OVERDUE : hẹn giờ [quá hạn trả] / gửi nhắc nhở
  OVERDUE --> RETURNED : trả / cộng điểm phạt
  OVERDUE --> LOST : báo mất [quá hạn 30 ngày] / tính phí
  REJECTED --> [*]
  RETURNED --> [*]
  LOST --> [*]` };

const VAO_RA = { en: `stateDiagram-v2
  direction LR
  PENDING_APPROVAL --> CONFIRMED : approve
  CONFIRMED : CONFIRMED
  CONFIRMED : entry / send QR
  CONFIRMED : exit / stop the no-show timer
  CONFIRMED --> CHECKED_IN : scan QR`, vi: `stateDiagram-v2
  direction LR
  PENDING_APPROVAL --> CONFIRMED : duyệt
  CONFIRMED : CONFIRMED
  CONFIRMED : entry / gửi QR
  CONFIRMED : exit / tắt hẹn giờ vắng mặt
  CONFIRMED --> CHECKED_IN : quét QR` };

const SQL_BANG = (en) => `<pre><code class="language-sql">CREATE TABLE reservation (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  room_id     INT NOT NULL,
  student_id  INT NOT NULL,
  start_at    DATETIME NOT NULL,
  status      VARCHAR(20) NOT NULL,
  CONSTRAINT ck_reservation_status CHECK (status IN (
    'PENDING_APPROVAL', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED',
    'REJECTED', 'CANCELLED', 'NO_SHOW'))
);

-- ${en ? 'Which values does the running system really hold?' : 'Hệ thống đang chạy thật sự chứa những giá trị nào?'}
SELECT status, COUNT(*) FROM reservation GROUP BY status;</code></pre>`;
const SQL_DOI = (en) => `<pre><code class="language-sql">-- ${en ? 'The arrow CONFIRMED → CHECKED_IN, written as one statement' : 'Mũi tên CONFIRMED → CHECKED_IN viết thành một câu lệnh'}
UPDATE reservation SET status = 'CHECKED_IN'
WHERE id = ? AND status = 'CONFIRMED';</code></pre>`;

export const L311 = {
  title: '3.11 — Drawing a state diagram from zero|||3.11 — Vẽ sơ đồ trạng thái từ số 0',
  slug: 'swp391-3-11-so-do-trang-thai',
  type: 'DOCUMENT',
  description: 'Bài đọc: trạng thái, sự kiện, điều kiện, hành động; dựng sơ đồ cho lượt đặt phòng của LabFlow từng bước; đối chiếu với cột status và user story; lỗi thường gặp và bài tự làm có đáp án.',
  content: bi(`<span class="eyebrow">Chapter 3 · Lesson 3.11 · Reading</span>
<h2>Drawing a state diagram from zero</h2>
<p class="lead">A room booking changes over time: it waits for approval, gets confirmed, is used, or is cancelled. A <strong>state diagram</strong> shows every stage one object can be in and what moves it from one stage to the next. The syllabus of 04/09/2026 grades "a valid state diagram" in milestone 1, and the examiners can check yours against your database and your demo.</p>
<div class="callout"><strong>After this lesson you can:</strong>
<ul>
<li>Name the four parts of a transition: state, event, guard, action.</li>
<li>Draw the state diagram of one object in Mermaid.</li>
<li>Check it against the ${c('status')} column and your user stories.</li>
</ul></div>

<h3>1. Four words</h3>
${bang(['Word', 'Meaning', 'In a room booking'], [
    ['<strong>State</strong>', 'A stage the object stays in for a while', `${c('CONFIRMED')}: the room is held, the student has not arrived`],
    ['<strong>Event</strong>', 'Something that happens at one moment', "Lab staff scan the student's QR code"],
    ['<strong>Guard</strong>', 'A yes/no question that must be true for the move to happen', 'Is it within 15 minutes of the start time?'],
    ['<strong>Action</strong>', 'What the system does as part of the move', 'Send the QR code by email'],
  ])}
<p>On an arrow they are written in this order. The guard goes in square brackets and the action after a slash. Leave out what you do not need.</p>
<div class="formula">event [guard] / action</div>
<p>A filled dot marks the start. A dot inside a circle marks the end: after that, nothing changes any more.</p>
<p>The start dot has exactly one arrow out, with no event on it: the object simply comes into existence. If the first state depends on a question, put a diamond (a choice) after the dot and write a guard on each branch. An arrow into an end needs no event either: the object is finished as soon as it reaches the last state.</p>
<h4>Entry and exit actions</h4>
<p>The SDS template (${link('swp391-3-sds-document', '3.5')}) also asks for entry and exit actions: things the system does every time the object enters or leaves a state, whichever arrow it takes. Write them inside the state. The picture shows only that part of the diagram.</p>
${ve(VAO_RA.en)}
${nguon('Mermaid source of this diagram', VAO_RA.en)}
<p>In the full diagram below, two arrows lead into ${c('CONFIRMED')} and both send the QR code. One entry action could replace the two. In the same way, one exit action stops the timer whether the student arrives or cancels.</p>

<h3>2. The smallest useful diagram</h3>
<p>Start with the day everything goes well. The student books, arrives, and leaves.</p>
${ve(DON.en)}
${nguon('Mermaid source of this diagram', DON.en)}
<p>Test for a state: finish the sentence "the booking is …". "The booking is confirmed" works. "The booking is scan QR" does not, so scanning is an event and belongs on an arrow.</p>

<h3>3. Building the full diagram, one question at a time</h3>
<p>The rules below come from <strong>LabFlow</strong>, a lab booking system (simplified: LabFlow also requires approval for some equipment). Take each state and ask three questions.</p>
<ol>
<li><strong>Who can move it on?</strong> A large room, over 30 seats, needs the Lab Manager, so a new booking may start in ${c('PENDING_APPROVAL')} instead of ${c('CONFIRMED')}. The manager approves or rejects.</li>
<li><strong>Can somebody stop it?</strong> The student may cancel, up to 2 hours before the start.</li>
<li><strong>What if nobody does anything?</strong> If the student has not checked in 15 minutes after the start, a timer marks the booking ${c('NO_SHOW')}. This question is easy to forget, because no button on any screen shows it.</li>
</ol>
<p>Write the answers as a table first. Each row becomes one arrow. The first two rows have no event, because they start from the diamond after the dot.</p>
${bang(['From', 'Event', 'Guard', 'Action', 'To'], [
    ['(start, choice)', '', '30 seats or fewer', 'Send QR', c('CONFIRMED')],
    ['(start, choice)', '', 'Over 30 seats', '', c('PENDING_APPROVAL')],
    [c('PENDING_APPROVAL'), 'Manager approves', '', 'Send QR', c('CONFIRMED')],
    [c('PENDING_APPROVAL'), 'Manager rejects', 'A reason is given', 'Free the time slot, send email', c('REJECTED')],
    [c('PENDING_APPROVAL'), 'Student cancels', '', 'Free the time slot', c('CANCELLED')],
    [c('CONFIRMED'), 'Student cancels', '2 hours or more before the start', 'Free the time slot', c('CANCELLED')],
    [c('CONFIRMED'), 'Staff scan the QR', 'Within 15 minutes of the start', '', c('CHECKED_IN')],
    [c('CONFIRMED'), 'Timer', '15 minutes after the start', 'Free the time slot, add a penalty', c('NO_SHOW')],
    [c('CHECKED_IN'), 'Student checks out', '', '', c('COMPLETED')],
  ])}
${ve(DAY_DU.en)}
${nguon('Mermaid source of this diagram', DAY_DU.en)}
<p>Any move that is not on the diagram is forbidden. A rejected booking cannot be checked in, because no arrow leads there. Notice too that every way of ending without using the room frees the time slot; if one arrow forgets, that hour stays blocked for everybody.</p>

<h3>4. Check it against the database</h3>
<p>The states of the diagram and the values of the ${c('status')} column must be the same list, spelled the same way. MySQL 8.0.16 and later enforce the ${c('CHECK')} below; older versions read it and ignore it.</p>
${SQL_BANG(true)}
<ul>
<li>A value in the table but not on the diagram: the diagram is missing a state, or the code writes a wrong value.</li>
<li>A state on the diagram that never appears in the data: nobody has coded it, or it is not needed.</li>
</ul>
<p>The arrows live in the code. Put the old state in the ${c('WHERE')} clause.</p>
${SQL_DOI(true)}
<p>If the statement changes 0 rows, the booking was not in ${c('CONFIRMED')}, so the move is not allowed and the screen should show an error. This also handles two staff members scanning at the same moment: only one update succeeds. The guard about 15 minutes is a second check, made in the service or in the same ${c('WHERE')}.</p>

<h3>5. Check it against your user stories</h3>
<p>Every arrow between two states needs a reason to exist: a user story, or a timer rule.</p>
${bang(['User story', 'Arrow'], [
    ['As a Student, I want to book a room so that I have a place to do my lab.', 'The start, then one branch of the diamond'],
    ['As a Student, I want to cancel a booking so that others can use the room.', `${c('CONFIRMED')} → ${c('CANCELLED')}, ${c('PENDING_APPROVAL')} → ${c('CANCELLED')}`],
    ['As a Lab Manager, I want to approve requests for large rooms so that they are used for a good reason.', `${c('PENDING_APPROVAL')} → ${c('CONFIRMED')}`],
    ['As a Lab Manager, I want to reject a request with a reason so that the student can fix it and ask again.', `${c('PENDING_APPROVAL')} → ${c('REJECTED')}`],
    ['As Lab Staff, I want to scan a QR code so that I know who arrived.', `${c('CONFIRMED')} → ${c('CHECKED_IN')}`],
    ['As a Student, I want to check out so that the room is recorded as returned.', `${c('CHECKED_IN')} → ${c('COMPLETED')}`],
    ['No story: business rule about no-shows, run by a timer.', `${c('CONFIRMED')} → ${c('NO_SHOW')}`],
  ])}
<ul>
<li>An arrow with no story and no rule: delete it, or write the missing story.</li>
<li>A story with "approve", "cancel" or "return" but no arrow: the diagram is not finished.</li>
</ul>

<h3>6. Mistakes that make a diagram wrong</h3>
${bang(['Mistake', 'Why it is wrong', 'Fix'], [
    ['A screen drawn as a state, such as "Booking page"', 'The object is the booking, not the web page', 'Draw screens in the screen flow'],
    ['A verb as a state, such as "Approve"', 'It is an event', `Name the result: ${c('CONFIRMED')}`],
    ['Two or more arrows out of the start dot, or an event on that arrow', 'An object is created once, in one way', 'One plain arrow out; use a diamond when the first state depends on a question'],
    ['No start, or a state nothing leads to', 'The object can never get there', 'Follow the arrows from the start dot; every state must be reachable'],
    ['A state you cannot leave that is not an end', 'Bookings get stuck there', 'Add the missing arrow, or mark it as an end'],
    ['An arrow between two states without an event', 'Nobody knows when it happens', 'Write the click or the timer'],
    ['Two names for one state', `The sample team shows "Approve" and "Approved" side by side (${link('swp391-sample-g5-rds-screens-recruiter-admin', 'S.5')})`, 'Use the exact database value everywhere'],
    ['Booking, room and user on one diagram', 'Each object has its own life', 'One diagram for each table that has a status column'],
  ])}

<h3>7. Putting it in your documents</h3>
<ol>
<li>Keep the Mermaid source in the repository, for example ${c('docs/diagrams/reservation-state.md')}. GitLab and GitHub draw it inside the page.</li>
<li>For the Word file, paste the source into <a href="https://mermaid.live" target="_blank" rel="noopener">mermaid.live</a> and download the picture as SVG or PNG.</li>
<li>Put the transition table under the picture. A reader who wants the exact guard looks there.</li>
<li>When a rule changes, change the diagram, the ${c('CHECK')} and the code in the same commit.</li>
</ol>

<h2>Practice</h2>
<h3>Exercise 1: find the mistakes</h3>
<p>This diagram has at least five mistakes. Find them before you open the answer.</p>
${ve(SAI.en)}
<details><summary>Answer</summary><div class="dap-an"><ol>
<li>${c('BOOKING_PAGE')} is a screen, not a state of the booking.</li>
<li>${c('APPROVE')} is an event. The state after it is ${c('APPROVED')}.</li>
<li>There is no start dot.</li>
<li>The arrow from ${c('APPROVE')} to ${c('APPROVED')} joins two states and has no event.</li>
<li>Nothing leads to ${c('CANCELLED')}, so no booking can ever be cancelled.</li>
<li>${c('CHECKED_IN')} has no way out and is not marked as an end.</li>
</ol></div></details>
<h3>Exercise 2: equipment loan</h3>
<p>Draw the state diagram of a loan from this description, then write the ${c('CHECK')} for its ${c('status')} column.</p>
<p>A student requests an item. Staff hand it over if it is in stock, and the due date is 3 days later. Staff may reject the request and must give a reason. When the item comes back, the loan is finished. If the due date passes, the system sends a reminder. A late return adds a penalty. After 30 days overdue, staff may report the item lost and the student pays a fee.</p>
<details><summary>Answer</summary><div class="dap-an">
${ve(MUON.en)}
${nguon('Mermaid source of this diagram', MUON.en)}
<p>${c("CHECK (status IN ('REQUESTED', 'REJECTED', 'ON_LOAN', 'OVERDUE', 'RETURNED', 'LOST'))")}</p>
<p>Your state names may differ. What matters is that ${c('OVERDUE')} comes from a timer, that both ${c('ON_LOAN')} and ${c('OVERDUE')} can end in a return, that one plain arrow leaves the start dot, and that every end is marked.</p></div></details>
<h3>Exercise 3: the missing rule</h3>
<p>Look at the full booking diagram again. A student asks for a large room at 9:00 tomorrow and the manager never opens the request. What state is the booking in at 10:00 tomorrow, and what would you add?</p>
<details><summary>Answer</summary><div class="dap-an"><p>It is still ${c('PENDING_APPROVAL')}, although the time has passed. The diagram shows no way out without a person. Add a timer arrow, for example ${c('PENDING_APPROVAL → REJECTED')} on "start time reached", with the action "free slot, send email". Then ask the customer whether that is the rule they want, and write it down as a business rule.</p><p>${c('CHECKED_IN')} has the same gap: if nobody checks out, a timer at the end time could move it to ${c('COMPLETED')}.</p></div></details>

<h3>Before you submit</h3>
<ul>
<li>☐ One start with one plain arrow out, and every end marked.</li>
<li>☐ Every state is a value of the ${c('status')} column, spelled the same.</li>
<li>☐ Every arrow between two states has an event, and a story or a timer rule behind it. The arrows from the start dot and into an end need none.</li>
<li>☐ Work done on every way in or out of a state is written as an entry or exit action.</li>
<li>☐ You asked "what if nobody does anything?" for every state.</li>
</ul>
<p class="ghi-chu">Related: ${link('swp391-3-sds-document', '3.5 (the SDS, where this diagram is submitted)')}, ${link('swp391-3-1-erd-schema', '3.6 (the ERD that holds the status column)')}, ${link('swp391-2-2-use-case-backlog', '2.2 (user stories)')}. To go deeper: <a href="/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-2-state-machine">SWE202c 4.2 (state machine diagrams in depth)</a>.</p>`,

  `<span class="eyebrow">Chương 3 · Bài 3.11 · Bài đọc</span>
<h2>Vẽ sơ đồ trạng thái từ số 0</h2>
<p class="lead">Một lượt đặt phòng thay đổi theo thời gian: chờ duyệt, được xác nhận, được dùng, hoặc bị huỷ. <strong>Sơ đồ trạng thái</strong> cho thấy mọi giai đoạn mà một đối tượng có thể ở, và điều gì đưa nó từ giai đoạn này sang giai đoạn khác. Đề cương 04/09/2026 chấm "sơ đồ trạng thái đúng" ở mốc 1, và người chấm có thể đối chiếu hình của bạn với cơ sở dữ liệu và bản demo.</p>
<div class="callout"><strong>Học xong bài này bạn có thể:</strong>
<ul>
<li>Gọi tên bốn phần của một bước chuyển: trạng thái, sự kiện, điều kiện, hành động.</li>
<li>Vẽ sơ đồ trạng thái của một đối tượng bằng Mermaid.</li>
<li>Đối chiếu sơ đồ với cột ${c('status')} và với user story.</li>
</ul></div>

<h3>1. Bốn từ cần biết</h3>
${bang(['Từ', 'Nghĩa', 'Trong lượt đặt phòng'], [
    ['<strong>Trạng thái</strong> (state)', 'Giai đoạn mà đối tượng ở lại một lúc', `${c('CONFIRMED')}: phòng đã giữ, sinh viên chưa tới`],
    ['<strong>Sự kiện</strong> (event)', 'Việc xảy ra tại một thời điểm', 'Nhân viên quét mã QR của sinh viên'],
    ['<strong>Điều kiện</strong> (guard)', 'Câu hỏi có hoặc không, phải đúng thì mới được chuyển', 'Có đang trong 15 phút quanh giờ bắt đầu không?'],
    ['<strong>Hành động</strong> (action)', 'Việc hệ thống làm kèm theo lúc chuyển', 'Gửi mã QR qua email'],
  ])}
<p>Trên mũi tên, chúng được viết theo đúng thứ tự này. Điều kiện nằm trong ngoặc vuông, hành động nằm sau dấu gạch chéo. Phần nào không cần thì bỏ.</p>
<div class="formula">sự kiện [điều kiện] / hành động</div>
<p>Chấm đặc là điểm bắt đầu. Chấm nằm trong vòng tròn là điểm kết thúc: sau đó không còn gì thay đổi nữa.</p>
<p>Chấm bắt đầu có đúng một mũi tên đi ra và không ghi sự kiện: đối tượng chỉ đơn giản là được tạo ra. Nếu trạng thái đầu tiên phụ thuộc một câu hỏi, đặt một hình thoi (choice) sau chấm và ghi điều kiện trên từng nhánh. Mũi tên vào điểm kết thúc cũng không cần sự kiện: tới trạng thái cuối là đối tượng xong việc.</p>
<h4>Hành động khi vào và khi ra</h4>
<p>Mẫu SDS (${link('swp391-3-sds-document', '3.5')}) còn đòi hành động khi vào (entry) và khi ra (exit): việc hệ thống làm mỗi lần đối tượng vào hoặc rời một trạng thái, dù đi theo mũi tên nào. Hãy ghi chúng ngay trong trạng thái. Hình dưới chỉ là một phần của sơ đồ.</p>
${ve(VAO_RA.vi)}
${nguon('Mã Mermaid của sơ đồ', VAO_RA.vi)}
<p>Ở sơ đồ đầy đủ bên dưới, hai mũi tên cùng dẫn vào ${c('CONFIRMED')} và đều gửi QR. Một hành động entry thay được cho cả hai. Tương tự, một hành động exit tắt hẹn giờ, dù sinh viên tới dùng hay huỷ.</p>

<h3>2. Sơ đồ nhỏ nhất dùng được</h3>
<p>Bắt đầu từ ngày mọi thứ suôn sẻ. Sinh viên đặt phòng, tới dùng, rồi trả phòng.</p>
${ve(DON.vi)}
${nguon('Mã Mermaid của sơ đồ', DON.vi)}
<p>Cách thử xem có phải trạng thái không: điền vào câu "lượt đặt đang …". "Lượt đặt đang được xác nhận" thì nghe đúng. "Lượt đặt đang quét QR" thì không, vì quét là sự kiện và phải nằm trên mũi tên.</p>

<h3>3. Dựng sơ đồ đầy đủ, mỗi lần một câu hỏi</h3>
<p>Các luật dưới đây lấy từ <strong>LabFlow</strong>, một hệ thống đặt phòng lab (đã rút gọn: LabFlow còn đòi duyệt với một số thiết bị). Với từng trạng thái, hãy hỏi ba câu.</p>
<ol>
<li><strong>Ai được đưa nó đi tiếp?</strong> Phòng lớn, trên 30 chỗ, phải có quản lý phòng lab duyệt. Vì vậy lượt đặt mới có thể bắt đầu ở ${c('PENDING_APPROVAL')} thay vì ${c('CONFIRMED')}. Quản lý duyệt hoặc từ chối.</li>
<li><strong>Có ai dừng nó được không?</strong> Sinh viên được huỷ, muộn nhất là 2 giờ trước giờ bắt đầu.</li>
<li><strong>Nếu không ai làm gì thì sao?</strong> Quá giờ bắt đầu 15 phút mà sinh viên chưa check-in thì bộ hẹn giờ chuyển lượt đặt sang ${c('NO_SHOW')}. Câu này dễ bị quên, vì không có nút nào trên màn hình nhắc tới nó.</li>
</ol>
<p>Hãy viết câu trả lời thành bảng trước. Mỗi dòng sẽ thành một mũi tên. Hai dòng đầu không có sự kiện, vì chúng xuất phát từ hình thoi sau chấm bắt đầu.</p>
${bang(['Từ', 'Sự kiện', 'Điều kiện', 'Hành động', 'Sang'], [
    ['(bắt đầu, hình thoi)', '', 'Tối đa 30 chỗ', 'Gửi QR', c('CONFIRMED')],
    ['(bắt đầu, hình thoi)', '', 'Trên 30 chỗ', '', c('PENDING_APPROVAL')],
    [c('PENDING_APPROVAL'), 'Quản lý duyệt', '', 'Gửi QR', c('CONFIRMED')],
    [c('PENDING_APPROVAL'), 'Quản lý từ chối', 'Có ghi lý do', 'Trả lại khung giờ, gửi email', c('REJECTED')],
    [c('PENDING_APPROVAL'), 'Sinh viên huỷ', '', 'Trả lại khung giờ', c('CANCELLED')],
    [c('CONFIRMED'), 'Sinh viên huỷ', 'Còn ít nhất 2 giờ mới tới giờ bắt đầu', 'Trả lại khung giờ', c('CANCELLED')],
    [c('CONFIRMED'), 'Nhân viên quét QR', 'Trong 15 phút quanh giờ bắt đầu', '', c('CHECKED_IN')],
    [c('CONFIRMED'), 'Hẹn giờ', 'Quá giờ bắt đầu 15 phút', 'Trả lại khung giờ, cộng điểm phạt', c('NO_SHOW')],
    [c('CHECKED_IN'), 'Sinh viên trả phòng', '', '', c('COMPLETED')],
  ])}
${ve(DAY_DU.vi)}
${nguon('Mã Mermaid của sơ đồ', DAY_DU.vi)}
<p>Bước chuyển nào không có trên sơ đồ là bước bị cấm. Lượt đặt đã bị từ chối thì không check-in được, vì không có mũi tên nào dẫn tới đó. Để ý thêm: cách kết thúc nào mà phòng không được dùng thì cũng trả lại khung giờ. Quên ở một mũi tên là giờ đó bị khoá với mọi người.</p>

<h3>4. Đối chiếu với cơ sở dữ liệu</h3>
<p>Các trạng thái trên sơ đồ và các giá trị của cột ${c('status')} phải là cùng một danh sách, viết giống hệt nhau. MySQL từ bản 8.0.16 áp dụng thật ràng buộc ${c('CHECK')} dưới đây; các bản cũ hơn đọc rồi bỏ qua.</p>
${SQL_BANG(false)}
<ul>
<li>Có trong bảng mà không có trên sơ đồ: sơ đồ thiếu trạng thái, hoặc code ghi sai giá trị.</li>
<li>Có trên sơ đồ mà không bao giờ có trong dữ liệu: chưa ai code phần đó, hoặc trạng thái đó thừa.</li>
</ul>
<p>Còn mũi tên thì nằm trong code. Hãy đưa trạng thái cũ vào mệnh đề ${c('WHERE')}.</p>
${SQL_DOI(false)}
<p>Nếu câu lệnh sửa 0 dòng thì lượt đặt không ở ${c('CONFIRMED')}, nghĩa là bước chuyển này không được phép và màn hình phải báo lỗi. Cách này cũng xử lý được chuyện hai nhân viên quét cùng lúc: chỉ một câu lệnh thành công. Điều kiện 15 phút là phép kiểm thứ hai, viết ở tầng service hoặc ngay trong ${c('WHERE')} đó.</p>

<h3>5. Đối chiếu với user story</h3>
<p>Mũi tên nào giữa hai trạng thái cũng phải có lý do: một user story, hoặc một luật hẹn giờ.</p>
${bang(['User story', 'Mũi tên'], [
    ['Là sinh viên, tôi muốn đặt phòng để có chỗ làm bài lab.', 'Chấm bắt đầu, rồi một nhánh của hình thoi'],
    ['Là sinh viên, tôi muốn huỷ lượt đặt để người khác dùng được phòng.', `${c('CONFIRMED')} → ${c('CANCELLED')}, ${c('PENDING_APPROVAL')} → ${c('CANCELLED')}`],
    ['Là quản lý phòng lab, tôi muốn duyệt yêu cầu mượn phòng lớn để phòng được dùng đúng việc.', `${c('PENDING_APPROVAL')} → ${c('CONFIRMED')}`],
    ['Là quản lý phòng lab, tôi muốn từ chối kèm lý do để sinh viên sửa và xin lại.', `${c('PENDING_APPROVAL')} → ${c('REJECTED')}`],
    ['Là nhân viên phòng lab, tôi muốn quét mã QR để biết ai đã tới.', `${c('CONFIRMED')} → ${c('CHECKED_IN')}`],
    ['Là sinh viên, tôi muốn trả phòng để hệ thống ghi nhận phòng đã được trả.', `${c('CHECKED_IN')} → ${c('COMPLETED')}`],
    ['Không có story: luật vắng mặt, do bộ hẹn giờ chạy.', `${c('CONFIRMED')} → ${c('NO_SHOW')}`],
  ])}
<ul>
<li>Mũi tên không có story cũng không có luật: xoá đi, hoặc viết story còn thiếu.</li>
<li>Story có chữ "duyệt", "huỷ", "trả" mà không có mũi tên: sơ đồ chưa xong.</li>
</ul>

<h3>6. Lỗi khiến sơ đồ bị coi là sai</h3>
${bang(['Lỗi', 'Vì sao sai', 'Cách sửa'], [
    ['Vẽ màn hình thành trạng thái, như "Trang đặt phòng"', 'Đối tượng là lượt đặt, không phải trang web', 'Màn hình thì vẽ ở screen flow'],
    ['Lấy động từ làm trạng thái, như "Duyệt"', 'Đó là sự kiện', `Ghi kết quả: ${c('CONFIRMED')}`],
    ['Từ chấm bắt đầu có hai mũi tên trở lên, hoặc mũi tên đó ghi sự kiện', 'Mỗi đối tượng chỉ được tạo ra một lần', 'Một mũi tên trơn đi ra; trạng thái đầu phụ thuộc một câu hỏi thì dùng hình thoi'],
    ['Không có điểm bắt đầu, hoặc có trạng thái không mũi tên nào dẫn tới', 'Đối tượng không bao giờ tới được đó', 'Đi theo mũi tên từ chấm bắt đầu; trạng thái nào cũng phải tới được'],
    ['Trạng thái không có lối ra mà cũng không phải kết thúc', 'Lượt đặt kẹt lại ở đó', 'Thêm mũi tên còn thiếu, hoặc đánh dấu kết thúc'],
    ['Mũi tên giữa hai trạng thái mà không ghi sự kiện', 'Không ai biết khi nào nó xảy ra', 'Ghi rõ thao tác hoặc bộ hẹn giờ'],
    ['Một trạng thái có hai tên', `Nhóm mẫu để "Approve" và "Approved" cạnh nhau (${link('swp391-sample-g5-rds-screens-recruiter-admin', 'S.5')})`, 'Ở đâu cũng dùng đúng giá trị trong cơ sở dữ liệu'],
    ['Lượt đặt, phòng và người dùng chung một sơ đồ', 'Mỗi đối tượng có vòng đời riêng', 'Mỗi bảng có cột trạng thái thì một sơ đồ'],
  ])}

<h3>7. Đưa vào tài liệu của nhóm</h3>
<ol>
<li>Giữ mã Mermaid trong repo, ví dụ ${c('docs/diagrams/reservation-state.md')}. GitLab và GitHub tự vẽ hình ngay trong trang.</li>
<li>Với file Word, dán mã vào <a href="https://mermaid.live" target="_blank" rel="noopener">mermaid.live</a> rồi tải hình về dạng SVG hoặc PNG.</li>
<li>Đặt bảng chuyển trạng thái ngay dưới hình. Ai cần điều kiện chính xác thì đọc ở đó.</li>
<li>Khi một luật đổi, sửa sơ đồ, ${c('CHECK')} và code trong cùng một commit.</li>
</ol>

<h2>Bài tự làm</h2>
<h3>Bài 1: tìm lỗi</h3>
<p>Sơ đồ này có ít nhất năm lỗi. Hãy tìm trước khi mở đáp án.</p>
${ve(SAI.vi)}
<details><summary>Đáp án</summary><div class="dap-an"><ol>
<li>${c('BOOKING_PAGE')} là màn hình, không phải trạng thái của lượt đặt.</li>
<li>${c('APPROVE')} là sự kiện. Trạng thái sau đó là ${c('APPROVED')}.</li>
<li>Không có chấm bắt đầu.</li>
<li>Mũi tên từ ${c('APPROVE')} sang ${c('APPROVED')} nối hai trạng thái mà không ghi sự kiện.</li>
<li>Không có gì dẫn tới ${c('CANCELLED')}, nên không lượt đặt nào huỷ được.</li>
<li>${c('CHECKED_IN')} không có lối ra mà cũng không được đánh dấu kết thúc.</li>
</ol></div></details>
<h3>Bài 2: phiếu mượn thiết bị</h3>
<p>Vẽ sơ đồ trạng thái của một phiếu mượn theo mô tả sau, rồi viết ${c('CHECK')} cho cột ${c('status')}.</p>
<p>Sinh viên gửi phiếu mượn một món đồ. Nhân viên giao đồ nếu còn trong kho, hạn trả là 3 ngày sau. Nhân viên có thể từ chối và phải ghi lý do. Đồ được trả về thì phiếu kết thúc. Quá hạn trả thì hệ thống gửi nhắc nhở. Trả muộn thì bị cộng điểm phạt. Quá hạn 30 ngày, nhân viên có thể báo mất và sinh viên phải trả phí.</p>
<details><summary>Đáp án</summary><div class="dap-an">
${ve(MUON.vi)}
${nguon('Mã Mermaid của sơ đồ', MUON.vi)}
<p>${c("CHECK (status IN ('REQUESTED', 'REJECTED', 'ON_LOAN', 'OVERDUE', 'RETURNED', 'LOST'))")}</p>
<p>Tên trạng thái của bạn có thể khác. Quan trọng là ${c('OVERDUE')} đến từ bộ hẹn giờ, cả ${c('ON_LOAN')} lẫn ${c('OVERDUE')} đều có thể kết thúc bằng việc trả đồ, chấm bắt đầu chỉ có một mũi tên trơn đi ra, và mọi điểm kết thúc đều được đánh dấu.</p></div></details>
<h3>Bài 3: luật còn thiếu</h3>
<p>Nhìn lại sơ đồ đặt phòng đầy đủ. Một sinh viên xin phòng lớn lúc 9:00 sáng mai và quản lý không hề mở yêu cầu ra xem. Tới 10:00 sáng mai, lượt đặt đang ở trạng thái nào, và bạn sẽ thêm gì?</p>
<details><summary>Đáp án</summary><div class="dap-an"><p>Vẫn là ${c('PENDING_APPROVAL')}, dù giờ đã qua. Sơ đồ không có lối ra nào nếu không có người bấm. Hãy thêm một mũi tên hẹn giờ, ví dụ ${c('PENDING_APPROVAL → REJECTED')} khi "tới giờ bắt đầu", kèm hành động "trả khung giờ, gửi email". Sau đó hỏi khách hàng xem đó có đúng là luật họ muốn không, rồi ghi thành business rule.</p><p>${c('CHECKED_IN')} cũng hở y như vậy: không ai trả phòng thì có thể cho bộ hẹn giờ chuyển sang ${c('COMPLETED')} khi hết giờ.</p></div></details>

<h3>Trước khi nộp</h3>
<ul>
<li>☐ Có một điểm bắt đầu với đúng một mũi tên trơn đi ra, mọi điểm kết thúc đều được đánh dấu.</li>
<li>☐ Trạng thái nào cũng là một giá trị của cột ${c('status')}, viết giống hệt.</li>
<li>☐ Mũi tên nào giữa hai trạng thái cũng có sự kiện, và có story hoặc luật hẹn giờ đứng sau. Mũi tên từ chấm bắt đầu và mũi tên vào điểm kết thúc thì không cần.</li>
<li>☐ Việc phải làm mỗi lần vào hoặc ra một trạng thái đã ghi thành entry hoặc exit.</li>
<li>☐ Đã hỏi "nếu không ai làm gì thì sao?" cho từng trạng thái.</li>
</ul>
<p class="ghi-chu">Bài liên quan: ${link('swp391-3-sds-document', '3.5 (SDS, nơi nộp sơ đồ này)')}, ${link('swp391-3-1-erd-schema', '3.6 (ERD, nơi có cột status)')}, ${link('swp391-2-2-use-case-backlog', '2.2 (user story)')}. Muốn đi sâu: <a href="/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-2-state-machine">SWE202c 4.2 (sơ đồ máy trạng thái đi sâu)</a>.</p>`),
};
