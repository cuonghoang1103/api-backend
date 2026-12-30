/**
 * system-design — Chapter 13 — Capstone: design LabFlow AI for scale / Chương 13 — Dự án cuối khoá: thiết kế LabFlow AI cho quy mô lớn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T09:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G13_1 from './giang/sysd-13-1.mjs';
import G13_2 from './giang/sysd-13-2.mjs';
import G13_3 from './giang/sysd-13-3.mjs';
import G13_4 from './giang/sysd-13-4.mjs';

export default {
  title: "Chapter 13 — Capstone: design LabFlow AI for scale|||Chương 13 — Dự án cuối khoá: thiết kế LabFlow AI cho quy mô lớn",
  description: "Từ đồ án (Spring Boot + React + PostgreSQL + AIoT) lên hệ phục vụ nhiều trường, có design doc và một phần dựng thật.",
  lessons: [
    {
      title: "13.1 — Requirements and estimates for 50 universities|||13.1 — Yêu cầu và ước lượng cho 50 trường",
      slug: "sysd-13-1-yeu-cau",
      type: "LESSON",
      isFreePreview: true,
      description: "Đề bài LabFlow AI cho 50 trường: tách ba loại tải, tính năm con số, đặt lời hứa SLO cho từng tính năng và so chi phí với trần ngân sách. Có câu hỏi dẫn, khung trống và thang chấm, không có đáp án sẵn.",
      content: `
${G13_1}
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.1 · Capstone: LabFlow AI at scale</span>
<h2>Before you draw a single box for 50 universities, settle the numbers, the promises and the budget</h2>
<p class="lead">This is the last chapter, and it is yours. For twelve chapters you practised on systems designed by someone else. Now you design one yourself: LabFlow AI, a lab booking and lab monitoring platform, grown from one university to 50. In this lesson you turn a short brief into numbers. Those numbers decide everything you draw in <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>.</p>

<div class="callout ok"><p><strong>How this chapter works.</strong> You get the brief, the questions to answer, the grading rules and hints. You do not get a finished LabFlow design. When you want to see a complete example, open one of the case studies you already know: FlyerLink (<a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">4.5</a>), PulseAPI (<a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5</a>), StagePass (<a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>) or CraftClass (<a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4</a>). Copy the way they think, not their numbers.</p></div>

<div class="callout ok"><p>↪ Reread if needed: <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2 Requirements</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 Estimation</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3 Cost</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4 SLO and error budget</a>, <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 (the LabFlow project)</a> and <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 (many tenants)</a>.</p></div>

<h3>1. One university to 50: what changes in kind, not only in size</h3>

<p>Cooking 200 meals a day in one student kitchen is one job. Running 50 canteens from one central kitchen is another. A slow oven in the small kitchen annoys one group. In the big one, a power cut in canteen 7 must not stop the other 49. Growing LabFlow is the same: you do not just multiply by 50. Three new problems appear.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Many tenants share one system</div><div class="lz-nsub">Each university has its own rooms, rules and private data. A student of university A must never see a room of university B, and one busy university must not slow down the others.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Three kinds of traffic hit the same backend</div><div class="lz-nsub">People browse and chat. Sensors send small messages all day and all night. Bookings are quiet for days, then explode for two minutes. Each kind needs its own estimate.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">It has to pay for itself</div><div class="lz-nsub">A student project can cost a few dollars a month. A service sold to 50 universities has income, so servers plus AI must stay well below that income.</div></div></div>
</div>

<h3>2. The brief</h3>

<p>Treat this table as what the customer told you. Every number is an <strong>assumption made up for this exercise</strong>, not data from a real university. You may change one, but write down why.</p>

<table>
  <thead><tr><th>Topic</th><th>What the customer says</th></tr></thead>
  <tbody>
    <tr><td>Size</td><td>50 universities, each about 12,000 students and 400 staff</td></tr>
    <tr><td>Daily use</td><td>18% of accounts are active on a normal school day, about 45 API calls per active person. The busiest moment is about 6 times the daily average</td></tr>
    <tr><td>Sensors</td><td>40 lab rooms per university, 8 sensors per room, one 180-byte message every 5 seconds. After a power or network cut, all devices reconnect together and send about 5 times the normal rate for a short while</td></tr>
    <tr><td>Booking rush</td><td>At 07:00 on Monday, up to 10 universities open exam-week booking together. Most requests arrive within 120 seconds and aim at a few popular rooms</td></tr>
    <tr><td>AI tutor</td><td>Answers questions about lab guides and shows the text while it is being written</td></tr>
    <tr><td>Safety</td><td>An overheating or power alarm must reach the lab technician even while booking is at its peak</td></tr>
    <tr><td>Money</td><td>Income target: 50 × $120 = $6,000 a month. Servers plus AI may use at most 25% of that</td></tr>
    <tr><td>Team</td><td>4 engineers, one region (Southeast Asia)</td></tr>
  </tbody>
</table>

<p>The customer also left things out. A good designer notices. Write an answer or an assumption for each question below before you calculate anything:</p>

<ul>
  <li>May two groups share one room at the same time, or never? What is the smallest booking slot?</li>
  <li>What should students see when booking is overloaded: a queue, an error, a waiting list?</li>
  <li>How long must raw sensor data be kept? Who reads data from two years ago, and how fast do they need it?</li>
  <li>What happens in the app when the AI provider is down for an hour?</li>
  <li>What will you <em>not</em> build this year? Name at least three things and give a reason for each.</li>
</ul>

<h3>3. Three kinds of traffic, five numbers</h3>

<p>Estimate each kind of traffic on its own line. For each one find the average, the peak, the size, and how strict it must be. This is the list you have to deliver:</p>

<table>
  <thead><tr><th>Number you need</th><th>Shape of the calculation</th><th>Which decision it feeds</th></tr></thead>
  <tbody>
    <tr><td>Average and peak API requests per second</td><td>active people × calls per person ÷ 86,400, then × peak factor</td><td>How many app copies, how much caching</td></tr>
    <tr><td>Average and peak sensor messages per second</td><td>number of sensors ÷ interval, then × reconnect factor</td><td>Whether one row per message is still reasonable</td></tr>
    <tr><td>Booking requests per second in the rush</td><td>people trying at the same time ÷ length of the rush</td><td>How to protect a few very popular rooms</td></tr>
    <tr><td>Storage after 1 year and after 5 years</td><td>messages per second × 86,400 × bytes × days, before and after compression</td><td>What stays fast, what moves to cheap storage</td></tr>
    <tr><td>Database connections in use</td><td>Little&#39;s law: requests per second × seconds each one holds a connection</td><td>Pool size, and whether to group writes</td></tr>
  </tbody>
</table>

<p>Here is the method on a small, different case, so you see the steps without getting your answer. Assume a city runs <strong>10 libraries</strong> with 3,000 members each. 10% are active per day and make 20 calls. Each library has 20 seat sensors that send 100 bytes every 10 seconds.</p>

<ul>
  <li>People: 10 × 3,000 × 10% = 3,000 active. 3,000 × 20 = 60,000 calls a day. 60,000 ÷ 86,400 ≈ 0.7 per second. With a peak factor of 5: about 3.5 per second.</li>
  <li>Sensors: 10 × 20 ÷ 10 = 20 messages per second. 20 × 86,400 × 100 bytes ≈ 173 MB a day, or about 63 GB a year.</li>
  <li>Connections: 20 writes per second × 0.005 seconds = 0.1 connection on average. One row per message is perfectly fine at this size.</li>
</ul>

<p>The conclusion is the important part: this library needs one server and one database, and nothing else. Your LabFlow numbers will lead somewhere else. Let them tell you where.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap: adding the three kinds of traffic into one &quot;average QPS&quot;.</strong> The sum hides both real dangers. Sensor data is large but can wait a second and be written in groups. Booking is tiny on average, but in the rush many people fight for the same few rows and no booking may be lost. One total number shows neither.</p></div>

<h3>4. Promises: not every feature deserves the same SLO</h3>

<p>An SLO is a promise with a number. Promising 99.99% for everything is expensive, and nobody needs it for a monthly report. Two facts help you choose:</p>

<ul>
  <li>99.9% over 30 days allows 43.2 minutes of downtime. 99% allows 7.2 hours.</li>
  <li>When a request needs several parts one after another, their availability multiplies. Three parts at 99.9% each give 0.999 × 0.999 × 0.999 ≈ 99.70%. So the more parts booking depends on, the less you can promise.</li>
</ul>

<p>Fill in one row for each feature: booking, sensor data and alarms, dashboards and reports, AI tutor. Then check your booking promise against the parts it depends on.</p>

<table>
  <thead><tr><th>Feature</th><th>Who is hurt when it fails</th><th>Availability</th><th>Speed (p99)</th><th>Data you may lose</th><th>Depends on</th></tr></thead>
  <tbody>
    <tr><td>Booking</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Sensor data and alarms</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Dashboards, reports</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>AI tutor</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<h3>5. The budget is a requirement too</h3>

<p>Compare at least three ways to run LabFlow and calculate the monthly cost of each from <em>your</em> numbers in section 3. For example: everything fully managed in a cloud, a small set of rented servers, and a mix. Use current price pages and write the date you looked. Then answer three questions:</p>

<ol>
  <li>Which single item is the biggest? Is it traffic out, storage, computing or AI?</li>
  <li>Which option stays below the ceiling, and what do you give up for it (work for the team, availability, speed)?</li>
  <li>What would the bill be if use doubled? Does the winner stay the same?</li>
</ol>

<h3>Hints, one step at a time</h3>

<p>Write your own version first. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Go from people to requests to bytes. If a number does not lead to a decision, delete it.</li>
  <li>Calculate the sensor line twice: normal, and in the minute after the power returns. Which of the two does your design have to survive?</li>
  <li>For booking, look at one popular room instead of the whole system. How many people want that one row in the same second?</li>
  <li>For storage, ask who reads the data. Data nobody opens after 30 days does not need a fast disk.</li>
  <li>When you are unsure about an assumption, calculate with half and with double. If your decision does not change, stop worrying about it.</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — finished examples to compare with</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">4.1</a>: requirements and estimates for the link shortener, written out completely.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>: how to compare monthly costs of several options.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>: availability in series and error budgets.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>: what makes a short booking rush hard.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>: how requirements and estimates look inside a finished design doc.</li>
</ul>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<p>Save this as <code>docs/capstone/01-requirements.yaml</code> in your own repo and replace every blank. It becomes part 1 of the document you defend in <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4</a>.</p>
<pre><code class="language-yaml"><span class="tok-comment"># docs/capstone/01-requirements.yaml  (frame: every blank is your job)</span>
project: LabFlow AI, 50 universities
assumptions_i_changed: []        <span class="tok-comment"># each entry: what, new value, why</span>

must_do:                         <span class="tok-comment"># 5 to 7 short sentences a customer understands</span>
  - ""
will_not_do:                     <span class="tok-comment"># at least 3, each with a reason</span>
  - what: ""
    why: ""

estimates:                       <span class="tok-comment"># value AND the calculation behind it</span>
  api_requests_per_second:      { average: null, peak: null, how: "" }
  sensor_messages_per_second:   { average: null, peak: null, how: "" }
  booking_requests_per_second:  { rush: null, how: "" }
  storage:                      { year_1: null, year_5: null, how: "" }
  database_connections:         { normal: null, rush: null, how: "" }

promises:                        <span class="tok-comment"># one block per feature</span>
  booking: { availability: null, p99_ms: null, data_loss_minutes: null }
  <span class="tok-comment"># TODO: sensors and alarms, reports, AI tutor</span>

budget:
  ceiling_usd_per_month: null    <span class="tok-comment"># from the brief</span>
  options_compared: []           <span class="tok-comment"># at least 3, with price source and date</span>

look_again_when:                 <span class="tok-comment"># numbers that force a new design</span>
  - ""</code></pre>
</details>

<h3>📏 How your work is graded</h3>

<table>
  <thead><tr><th>What is checked</th><th>Points</th><th>Full marks when</th></tr></thead>
  <tbody>
    <tr><td>Three kinds of traffic</td><td>25</td><td>Average and peak are separate for each one, and every value shows its calculation</td></tr>
    <tr><td>Storage and connections</td><td>20</td><td>Before and after compression are both there, and Little&#39;s law is used with a stated holding time</td></tr>
    <tr><td>Promises</td><td>20</td><td>Every feature has its own level, and the booking promise survives multiplying its parts</td></tr>
    <tr><td>Budget</td><td>20</td><td>At least three options, prices with source and date, the biggest item is named</td></tr>
    <tr><td>Honesty</td><td>15</td><td>Assumptions are marked as assumptions, and it is clear which one would change the design</td></tr>
  </tbody>
</table>

<p>Below 60 points, repair this part first. A design built on weak numbers cannot be defended later.</p>

<h3>Common mistakes</h3>

<ul>
  <li>Multiplying the one-university numbers by 50 and stopping there. Peaks do not simply add up, and tenants bring new requirements.</li>
  <li>Mixing bits and bytes, or MB and MiB, when estimating traffic and storage.</li>
  <li>Writing &quot;the system must be fast&quot;. A promise without a number cannot be tested.</li>
  <li>Giving no list of things you will not build. Then every reviewer adds one.</li>
  <li>Presenting assumed numbers as measured ones. In a review this costs you more trust than a wrong number.</li>
</ul>

<h3>What if…</h3>

<ul>
  <li>…one university wants its data on its own database? What does that change in cost and work, and what would you charge?</li>
  <li>…sensors send every 2 seconds instead of 5? Which line in your table breaks first?</li>
  <li>…somebody writes a script that books every room at 07:00? Which number in your brief shows it, and which rule stops it?</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>

<ol>
  <li>Fill in the traffic, storage and connection part of the frame by hand or with a short script. Keep the formulas visible.</li>
  <li>Change one assumption (100 universities, or a 2-second interval) and calculate again. Write down which decision changes.</li>
  <li>Explain your numbers to a friend in two minutes. Every time they ask &quot;where does that come from?&quot;, improve that line.</li>
</ol>

<p><strong>Done when:</strong> every blank in the frame has a value and a calculation, your booking promise fits its parts, one option stays below the ceiling, and you can name the assumption that worries you most.</p>

<h3>🗂 Key terms</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Tenant</span><span class="v">One customer (here: one university) that shares the system with others but must not see their data.</span></div>
  <div class="kv"><span class="k">Peak factor</span><span class="v">How many times higher the busiest moment is than the daily average.</span></div>
  <div class="kv"><span class="k">Reconnect storm</span><span class="v">Many devices come back at the same moment after a cut and send everything at once.</span></div>
  <div class="kv"><span class="k">Little&#39;s law</span><span class="v">Things in progress = arrivals per second × seconds each one takes. Used here for database connections.</span></div>
  <div class="kv"><span class="k">SLO</span><span class="v">A promise with a number, such as 99.9% of bookings answered per month.</span></div>
  <div class="kv"><span class="k">Non-goal</span><span class="v">Something you decide not to build, written down with a reason.</span></div>
</div>

<h3>📌 Summary</h3>

<ul>
  <li>Growing to 50 universities adds tenants, three kinds of traffic and a budget. It is not just × 50.</li>
  <li>Estimate people, sensors and bookings separately, each with average and peak.</li>
  <li>Give each feature its own promise, and check it against the parts it depends on.</li>
  <li>The brief gives assumptions. Say so, and show which one would change your design.</li>
  <li>Next: <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>, where every box needs one of these numbers as its reason.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Embracing Risk</span><span class="lc-sub">Why 100% is the wrong goal, and how to choose a level of availability.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Service Level Objectives</span><span class="lc-sub">How to pick what to measure and which number to promise.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Quick tables for back-of-the-envelope estimates.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.1 · Dự án cuối khoá: LabFlow AI ở quy mô lớn</span>
<h2>Trước khi vẽ một hộp nào cho 50 trường, hãy chốt con số, lời hứa và ngân sách</h2>
<p class="lead">Đây là chương cuối, và nó là của bạn. Mười hai chương trước bạn tập trên những hệ thống người khác thiết kế. Giờ bạn tự thiết kế một hệ: LabFlow AI, nền tảng đặt phòng lab và theo dõi phòng lab, lớn từ một trường lên 50 trường. Bài này giúp bạn biến một đề bài ngắn thành con số. Những con số đó quyết định mọi thứ bạn vẽ ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>.</p>

<div class="callout ok"><p><strong>Cách học chương này.</strong> Bạn được cho đề bài, câu hỏi phải trả lời, cách chấm và gợi ý. Bài không đưa bản thiết kế LabFlow hoàn chỉnh. Muốn xem ví dụ làm trọn vẹn, hãy mở lại các case study bạn đã học: FlyerLink (<a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">4.5</a>), PulseAPI (<a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5</a>), StagePass (<a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>) hoặc CraftClass (<a href="/courses/system-design/learn?lessonSlug=sysd-11-4-lab">11.4</a>). Học cách họ suy nghĩ, đừng chép con số của họ.</p></div>

<div class="callout ok"><p>↪ Ôn lại nếu cần: <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2 Yêu cầu</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 Ước lượng</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3 Chi phí</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4 SLO và ngân sách lỗi</a>, <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 (dự án LabFlow)</a> và <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 (nhiều tenant)</a>.</p></div>

<h3>1. Từ 1 trường lên 50 trường: khác về chất, không chỉ khác về lượng</h3>

<p>Nấu 200 suất mỗi ngày trong một căn bếp sinh viên là một chuyện. Nuôi 50 nhà ăn từ một bếp trung tâm là chuyện khác. Bếp nhỏ mà lò chậm thì một nhóm khó chịu. Bếp lớn mà nhà ăn số 7 mất điện thì 49 nhà ăn còn lại vẫn phải chạy. LabFlow lớn lên cũng vậy: không chỉ nhân 50. Có ba vấn đề mới xuất hiện.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều trường dùng chung một hệ thống</div><div class="lz-nsub">Mỗi trường có phòng, quy định và dữ liệu riêng. Sinh viên trường A không bao giờ được thấy phòng của trường B, và một trường đông không được làm các trường khác chậm theo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ba loại tải cùng đổ vào một backend</div><div class="lz-nsub">Con người lướt và hỏi AI. Cảm biến gửi gói tin nhỏ cả ngày lẫn đêm. Đặt phòng im ắng nhiều ngày rồi bùng lên trong hai phút. Mỗi loại cần một phép ước lượng riêng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nó phải tự nuôi được nó</div><div class="lz-nsub">Đồ án sinh viên tốn vài đô một tháng cũng được. Dịch vụ bán cho 50 trường thì có doanh thu, nên tiền máy chủ cộng tiền AI phải thấp hơn hẳn doanh thu đó.</div></div></div>
</div>

<h3>2. Đề bài</h3>

<p>Hãy xem bảng này là lời khách hàng nói với bạn. Mọi con số đều là <strong>giả định đặt ra cho bài tập</strong>, không phải số liệu của trường nào. Bạn được đổi, nhưng phải ghi lý do.</p>

<table>
  <thead><tr><th>Chủ đề</th><th>Khách hàng nói</th></tr></thead>
  <tbody>
    <tr><td>Quy mô</td><td>50 trường, mỗi trường khoảng 12.000 sinh viên và 400 giảng viên, nhân viên</td></tr>
    <tr><td>Dùng hằng ngày</td><td>18% tài khoản hoạt động trong một ngày học bình thường, mỗi người khoảng 45 lượt gọi API. Lúc đông nhất gấp khoảng 6 lần mức trung bình ngày</td></tr>
    <tr><td>Cảm biến</td><td>Mỗi trường 40 phòng lab, mỗi phòng 8 cảm biến, cứ 5 giây gửi một gói 180 byte. Sau khi mất điện hoặc mất mạng, mọi thiết bị nối lại cùng lúc và gửi gấp khoảng 5 lần bình thường trong một lúc ngắn</td></tr>
    <tr><td>Giờ cao điểm đặt phòng</td><td>07:00 thứ Hai, có thể tới 10 trường cùng mở đăng ký tuần thi. Phần lớn yêu cầu đổ về trong 120 giây và nhắm vào vài phòng được ưa thích</td></tr>
    <tr><td>Trợ lý AI</td><td>Trả lời câu hỏi về tài liệu lab, chữ hiện dần ra trong lúc viết</td></tr>
    <tr><td>An toàn</td><td>Báo động quá nhiệt hay rò điện phải tới được kỹ thuật viên kể cả khi đặt phòng đang cao điểm</td></tr>
    <tr><td>Tiền</td><td>Mục tiêu doanh thu: 50 × 120 USD = 6.000 USD mỗi tháng. Máy chủ cộng AI được dùng tối đa 25% số đó</td></tr>
    <tr><td>Đội ngũ</td><td>4 kỹ sư, một khu vực (Đông Nam Á)</td></tr>
  </tbody>
</table>

<p>Khách hàng cũng bỏ sót nhiều điều. Người thiết kế giỏi sẽ nhận ra. Trước khi tính bất cứ thứ gì, hãy viết câu trả lời hoặc giả định cho từng câu dưới đây:</p>

<ul>
  <li>Hai nhóm có bao giờ được dùng chung một phòng cùng lúc không? Khung giờ đặt nhỏ nhất là bao lâu?</li>
  <li>Khi đặt phòng quá tải, sinh viên nên thấy gì: hàng chờ, báo lỗi hay danh sách dự bị?</li>
  <li>Dữ liệu cảm biến thô phải giữ bao lâu? Ai đọc dữ liệu của hai năm trước, và họ cần nhanh cỡ nào?</li>
  <li>Nhà cung cấp AI ngừng một giờ thì ứng dụng sẽ ra sao?</li>
  <li>Năm nay bạn sẽ <em>không</em> làm gì? Nêu ít nhất ba việc, mỗi việc kèm lý do.</li>
</ul>

<h3>3. Ba loại tải, năm con số</h3>

<p>Ước lượng mỗi loại tải trên một dòng riêng. Với từng loại, tìm mức trung bình, mức đỉnh, kích thước và mức độ nghiêm ngặt. Đây là danh sách bạn phải nộp:</p>

<table>
  <thead><tr><th>Con số cần có</th><th>Dạng phép tính</th><th>Phục vụ quyết định nào</th></tr></thead>
  <tbody>
    <tr><td>Số yêu cầu API mỗi giây, trung bình và đỉnh</td><td>số người hoạt động × lượt gọi mỗi người ÷ 86.400, rồi × hệ số đỉnh</td><td>Cần mấy bản ứng dụng, cache nhiều tới đâu</td></tr>
    <tr><td>Số gói tin cảm biến mỗi giây, trung bình và đỉnh</td><td>số cảm biến ÷ chu kỳ gửi, rồi × hệ số nối lại</td><td>Mỗi gói ghi một dòng có còn hợp lý không</td></tr>
    <tr><td>Số yêu cầu đặt phòng mỗi giây lúc cao điểm</td><td>số người bấm cùng lúc ÷ độ dài cao điểm</td><td>Bảo vệ vài phòng rất đông người muốn bằng cách nào</td></tr>
    <tr><td>Dung lượng sau 1 năm và sau 5 năm</td><td>gói mỗi giây × 86.400 × số byte × số ngày, trước và sau khi nén</td><td>Cái gì để ở kho nhanh, cái gì chuyển sang kho rẻ</td></tr>
    <tr><td>Số kết nối CSDL đang dùng</td><td>Định luật Little: yêu cầu mỗi giây × số giây mỗi yêu cầu giữ kết nối</td><td>Cỡ pool, và có cần gom lô khi ghi không</td></tr>
  </tbody>
</table>

<p>Dưới đây là cách làm trên một ví dụ nhỏ và khác hẳn, để bạn thấy các bước mà không bị lộ đáp án. Giả sử một thành phố có <strong>10 thư viện</strong>, mỗi nơi 3.000 thành viên. Mỗi ngày 10% hoạt động, mỗi người 20 lượt gọi. Mỗi thư viện có 20 cảm biến ghế ngồi, cứ 10 giây gửi 100 byte.</p>

<ul>
  <li>Con người: 10 × 3.000 × 10% = 3.000 người. 3.000 × 20 = 60.000 lượt mỗi ngày. 60.000 ÷ 86.400 ≈ 0,7 lượt mỗi giây. Hệ số đỉnh 5 thì khoảng 3,5 lượt mỗi giây.</li>
  <li>Cảm biến: 10 × 20 ÷ 10 = 20 gói mỗi giây. 20 × 86.400 × 100 byte ≈ 173 MB mỗi ngày, khoảng 63 GB mỗi năm.</li>
  <li>Kết nối: 20 lượt ghi mỗi giây × 0,005 giây = trung bình 0,1 kết nối. Ở cỡ này, mỗi gói ghi một dòng hoàn toàn ổn.</li>
</ul>

<p>Phần đáng giá là kết luận: hệ thống thư viện này chỉ cần một máy chủ và một cơ sở dữ liệu, không cần gì thêm. Con số của LabFlow sẽ dẫn bạn tới chỗ khác. Hãy để chúng chỉ đường.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy: cộng ba loại tải thành một con số &quot;QPS trung bình&quot;.</strong> Tổng đó che mất cả hai mối nguy thật. Dữ liệu cảm biến lớn nhưng chờ được một giây và gom lại ghi một lần được. Đặt phòng thì trung bình rất nhỏ, nhưng lúc cao điểm nhiều người giành nhau vài dòng dữ liệu và không được mất lượt đặt nào. Một con số tổng không cho thấy điều nào cả.</p></div>

<h3>4. Lời hứa: không phải tính năng nào cũng cần cùng một mức SLO</h3>

<p>SLO là một lời hứa có con số. Hứa 99,99% cho mọi thứ thì rất đắt, mà báo cáo tháng thì chẳng ai cần tới mức đó. Hai điều sau giúp bạn chọn:</p>

<ul>
  <li>99,9% trong 30 ngày cho phép ngừng 43,2 phút. 99% cho phép 7,2 giờ.</li>
  <li>Khi một yêu cầu phải đi qua nhiều phần nối tiếp, độ sẵn sàng nhân với nhau. Ba phần, mỗi phần 99,9%, cho 0,999 × 0,999 × 0,999 ≈ 99,70%. Vậy đặt phòng phụ thuộc càng nhiều phần thì bạn hứa được càng ít.</li>
</ul>

<p>Điền một dòng cho mỗi tính năng: đặt phòng, dữ liệu cảm biến và báo động, bảng thống kê và báo cáo, trợ lý AI. Sau đó so lời hứa của đặt phòng với các phần nó phụ thuộc.</p>

<table>
  <thead><tr><th>Tính năng</th><th>Hỏng thì ai chịu thiệt</th><th>Độ sẵn sàng</th><th>Tốc độ (p99)</th><th>Được mất bao nhiêu dữ liệu</th><th>Phụ thuộc vào</th></tr></thead>
  <tbody>
    <tr><td>Đặt phòng</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Cảm biến và báo động</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Thống kê, báo cáo</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Trợ lý AI</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<h3>5. Ngân sách cũng là một yêu cầu</h3>

<p>So sánh ít nhất ba cách vận hành LabFlow và tính tiền mỗi tháng cho từng cách từ con số <em>của bạn</em> ở mục 3. Ví dụ: thuê dịch vụ quản lý toàn bộ trên cloud, thuê vài máy chủ nhỏ, và cách lai. Dùng bảng giá hiện hành và ghi ngày bạn tra. Rồi trả lời ba câu:</p>

<ol>
  <li>Khoản nào lớn nhất: băng thông ra, lưu trữ, tính toán hay AI?</li>
  <li>Cách nào nằm dưới trần, và đổi lại bạn mất gì (công sức của đội, độ sẵn sàng, tốc độ)?</li>
  <li>Nếu lượng dùng tăng gấp đôi thì hoá đơn là bao nhiêu? Phương án thắng có còn thắng không?</li>
</ol>

<h3>Gợi ý từng nấc</h3>

<p>Hãy tự viết bản của bạn trước. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Đi từ người, sang yêu cầu, sang byte. Con số nào không dẫn tới quyết định nào thì xoá.</li>
  <li>Tính dòng cảm biến hai lần: lúc bình thường và phút đầu sau khi có điện lại. Thiết kế của bạn phải sống sót qua lần nào?</li>
  <li>Với đặt phòng, hãy nhìn vào một phòng đông người muốn thay vì cả hệ thống. Trong cùng một giây có bao nhiêu người muốn đúng dòng dữ liệu đó?</li>
  <li>Với lưu trữ, hỏi ai sẽ đọc. Dữ liệu không ai mở sau 30 ngày thì không cần ổ đĩa nhanh.</li>
  <li>Không chắc về một giả định thì tính thử với một nửa và gấp đôi. Nếu quyết định không đổi, thôi lo về nó.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — ví dụ làm trọn vẹn để đối chiếu</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-4-1-yeu-cau-uoc-luong">4.1</a>: yêu cầu và ước lượng cho hệ rút gọn link, viết ra đầy đủ.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>: cách so chi phí hằng tháng giữa nhiều phương án.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>: độ sẵn sàng nối tiếp và ngân sách lỗi.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">9.1</a>: vì sao một đợt đặt chỗ ngắn lại khó.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>: yêu cầu và ước lượng trông thế nào trong một design doc hoàn chỉnh.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<p>Lưu thành <code>docs/capstone/01-requirements.yaml</code> trong repo của bạn và thay hết chỗ trống. Đây là phần 1 của bộ tài liệu bạn bảo vệ ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4</a>.</p>
<pre><code class="language-yaml"><span class="tok-comment"># docs/capstone/01-requirements.yaml  (khung: chỗ trống nào cũng là việc của bạn)</span>
project: LabFlow AI, 50 universities
assumptions_i_changed: []        <span class="tok-comment"># mỗi mục: đổi gì, giá trị mới, vì sao</span>

must_do:                         <span class="tok-comment"># 5 tới 7 câu ngắn mà khách hàng hiểu được</span>
  - ""
will_not_do:                     <span class="tok-comment"># ít nhất 3 việc, mỗi việc kèm lý do</span>
  - what: ""
    why: ""

estimates:                       <span class="tok-comment"># giá trị VÀ phép tính đứng sau nó</span>
  api_requests_per_second:      { average: null, peak: null, how: "" }
  sensor_messages_per_second:   { average: null, peak: null, how: "" }
  booking_requests_per_second:  { rush: null, how: "" }
  storage:                      { year_1: null, year_5: null, how: "" }
  database_connections:         { normal: null, rush: null, how: "" }

promises:                        <span class="tok-comment"># mỗi tính năng một khối</span>
  booking: { availability: null, p99_ms: null, data_loss_minutes: null }
  <span class="tok-comment"># TODO: cảm biến và báo động, báo cáo, trợ lý AI</span>

budget:
  ceiling_usd_per_month: null    <span class="tok-comment"># lấy từ đề bài</span>
  options_compared: []           <span class="tok-comment"># ít nhất 3, kèm nguồn giá và ngày tra</span>

look_again_when:                 <span class="tok-comment"># con số nào buộc bạn thiết kế lại</span>
  - ""</code></pre>
</details>

<h3>📏 Bài của bạn được chấm thế nào</h3>

<table>
  <thead><tr><th>Kiểm gì</th><th>Điểm</th><th>Đạt trọn khi</th></tr></thead>
  <tbody>
    <tr><td>Ba loại tải</td><td>25</td><td>Mỗi loại có trung bình và đỉnh riêng, con số nào cũng kèm phép tính</td></tr>
    <tr><td>Lưu trữ và kết nối</td><td>20</td><td>Có cả trước và sau khi nén, dùng Định luật Little với thời gian giữ kết nối nói rõ</td></tr>
    <tr><td>Lời hứa</td><td>20</td><td>Mỗi tính năng một mức riêng, lời hứa đặt phòng vẫn đúng sau khi nhân các phần phụ thuộc</td></tr>
    <tr><td>Ngân sách</td><td>20</td><td>Ít nhất ba phương án, giá có nguồn và ngày tra, chỉ ra khoản lớn nhất</td></tr>
    <tr><td>Trung thực</td><td>15</td><td>Giả định được ghi là giả định, nói rõ giả định nào sẽ làm đổi thiết kế</td></tr>
  </tbody>
</table>

<p>Dưới 60 điểm thì sửa phần này trước đã. Thiết kế dựng trên con số yếu thì về sau không bảo vệ nổi.</p>

<h3>Lỗi hay gặp</h3>

<ul>
  <li>Lấy số của một trường nhân 50 rồi dừng. Các mức đỉnh không cộng thẳng vào nhau, và nhiều trường dùng chung sinh ra yêu cầu mới.</li>
  <li>Lẫn bit với byte, hoặc MB với MiB, khi tính băng thông và dung lượng.</li>
  <li>Viết &quot;hệ thống phải nhanh&quot;. Lời hứa không có con số thì không kiểm được.</li>
  <li>Không ghi những việc sẽ không làm. Khi đó người review nào cũng thêm vào một việc.</li>
  <li>Trình bày số giả định như số đo được. Trong buổi review, việc này làm mất lòng tin nhiều hơn một con số sai.</li>
</ul>

<h3>Nếu như…</h3>

<ul>
  <li>…một trường muốn dữ liệu nằm ở cơ sở dữ liệu riêng? Chi phí và công việc thay đổi ra sao, bạn sẽ tính giá thế nào?</li>
  <li>…cảm biến gửi mỗi 2 giây thay vì 5? Dòng nào trong bảng của bạn gãy trước?</li>
  <li>…có người viết script đặt sạch phòng lúc 07:00? Con số nào trong đề bài để lộ việc đó, và quy tắc nào chặn được?</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>

<ol>
  <li>Điền phần tải, lưu trữ và kết nối trong khung, tính tay hoặc bằng một script ngắn. Giữ công thức cho người khác nhìn thấy.</li>
  <li>Đổi một giả định (100 trường, hoặc chu kỳ 2 giây) rồi tính lại. Ghi xem quyết định nào thay đổi.</li>
  <li>Giải thích các con số cho một người bạn trong hai phút. Mỗi lần họ hỏi &quot;số này ở đâu ra?&quot; thì sửa lại dòng đó.</li>
</ol>

<p><strong>Đạt khi:</strong> chỗ trống nào trong khung cũng có giá trị và phép tính, lời hứa đặt phòng khớp với các phần phụ thuộc, có một phương án nằm dưới trần chi phí, và bạn nói được giả định nào làm bạn lo nhất.</p>

<h3>🗂 Thuật ngữ chính</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Tenant</span><span class="v">Một khách hàng (ở đây là một trường) dùng chung hệ thống với người khác nhưng không được thấy dữ liệu của họ.</span></div>
  <div class="kv"><span class="k">Hệ số đỉnh</span><span class="v">Lúc đông nhất gấp mấy lần mức trung bình ngày.</span></div>
  <div class="kv"><span class="k">Bão nối lại</span><span class="v">Rất nhiều thiết bị cùng quay lại sau khi mất điện, mất mạng và gửi mọi thứ một lúc.</span></div>
  <div class="kv"><span class="k">Định luật Little</span><span class="v">Số việc đang xử lý = số việc tới mỗi giây × số giây mỗi việc. Ở đây dùng để tính kết nối CSDL.</span></div>
  <div class="kv"><span class="k">SLO</span><span class="v">Lời hứa có con số, ví dụ 99,9% lượt đặt phòng mỗi tháng được trả lời.</span></div>
  <div class="kv"><span class="k">Phi mục tiêu</span><span class="v">Việc bạn quyết định không làm, ghi lại kèm lý do.</span></div>
</div>

<h3>📌 Tóm tắt</h3>

<ul>
  <li>Lên 50 trường là thêm nhiều tenant, ba loại tải và một ngân sách. Không chỉ là nhân 50.</li>
  <li>Ước lượng riêng con người, cảm biến và đặt phòng, loại nào cũng có trung bình và đỉnh.</li>
  <li>Mỗi tính năng một lời hứa riêng, và phải so với các phần nó phụ thuộc.</li>
  <li>Đề bài đưa giả định. Hãy nói rõ như vậy và chỉ ra giả định nào sẽ làm đổi thiết kế.</li>
  <li>Tiếp theo: <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>, nơi mỗi hộp bạn vẽ phải có một con số ở đây làm lý do.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Embracing Risk</span><span class="lc-sub">Vì sao 100% là mục tiêu sai, và cách chọn mức sẵn sàng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Service Level Objectives</span><span class="lc-sub">Chọn đo cái gì và hứa con số nào.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Bảng tra nhanh cho các phép ước lượng.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.2 — Architecture: services, data, events, IoT ingestion|||13.2 — Kiến trúc: dịch vụ, dữ liệu, sự kiện, thu nhận IoT",
      slug: "sysd-13-2-kien-truc",
      type: "LESSON",
      isFreePreview: true,
      description: "Sáu quyết định kiến trúc bạn phải tự đưa ra cho LabFlow AI, mỗi quyết định gắn với một con số ở Bài 13.1. Có câu hỏi dẫn, ba câu chuyện để thử sơ đồ, gợi ý từng nấc và khung trống để điền.",
      content: `
${G13_2}
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.2 · Capstone: LabFlow AI at scale</span>
<h2>From numbers to boxes: services, data, events and sensor intake</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Lesson 13.1</a> you wrote down traffic, promises and a budget. Now you turn them into an architecture. One rule holds for the whole lesson: <strong>a box is allowed on the drawing only when a number or a promise from 13.1 needs it</strong>. If you cannot name that number, leave the box out.</p>

<div class="callout ok"><p><strong>What you get here:</strong> six decisions to make, questions that guide each one, links to finished examples, and blank frames. The answers for LabFlow are yours. There is more than one good design, and a simple one with clear reasons beats a big one without.</p></div>

<div class="callout ok"><p>↪ Reread if needed: <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1 Choosing a database</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3 Queues</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 No double booking</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Monolith or microservices</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 (many tenants)</a>.</p></div>

<h3>1. Start small, then let the numbers add parts</h3>

<p>Think of a central kitchen for 50 canteens with four cooks. Nobody builds 15 separate kitchens for four people: they would spend the day carrying notes around. But they do keep the loading dock away from the front counter, because trucks unloading all night must not block the guests. The kitchen is split by <strong>kind of work</strong>, not by fashion.</p>

<p>Work in this order:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Draw the smallest version</span><span class="lz-d">One app, one database, files in object storage. Write next to it what it can handle.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Put your numbers on it</span><span class="lz-d">Go through the five numbers from 13.1. Which one breaks the small version first?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix only that spot</span><span class="lz-d">Add one part, write the reason, then test the next number.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stop when all numbers fit</span><span class="lz-d">What you did not add is worth writing down too, with the number that would bring it back.</span></div>
</div>

<h3>2. Six decisions you have to make</h3>

<p>For each decision write three lines: what you chose, which number or promise asked for it, and which option you turned down.</p>

<h4>Decision 1: how many programs run?</h4>

<ul>
  <li>Requirement: a flood of sensor messages must not slow down booking, and a long AI answer must not hold up other requests.</li>
  <li>Ask yourself: which work has a different rhythm (all day, two minutes, half a minute per answer)? Which of these can live as modules in one program, and which needs its own process? Four people have to run all of it, also at night.</li>
  <li>Compare with: <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a> (EduHive splits exactly one part, and only after measuring).</li>
</ul>

<h4>Decision 2: where does each kind of data live?</h4>

<ul>
  <li>Requirement: bookings must be exact, sensor history must be cheap, lab videos must not eat the budget.</li>
  <li>Ask yourself: how is each kind written and read? One row at a time or a time range? Could one database do two of these jobs at your size? How long do you keep the raw sensor data, and what replaces it later?</li>
  <li>Compare with: <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">3.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a> (what video traffic really costs).</li>
</ul>

<h4>Decision 3: how do you make double booking impossible?</h4>

<ul>
  <li>Requirement: two groups never hold the same room at the same time, even when the same request arrives twice.</li>
  <li>Ask yourself: who has the last word, your code or the database? What does the loser of a race see? What happens to the confirmation email when the server stops right after saving?</li>
  <li>Compare with: <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.4</a>.</li>
</ul>

<h4>Decision 4: how do sensor messages travel?</h4>

<ul>
  <li>Requirement: survive the minute after a power cut, lose at most what you promised in 13.1, and still raise alarms on time.</li>
  <li>Ask yourself: what holds the messages while the database catches up? How many rows do you write at once? Does an alarm wait in the same line as normal readings? What stops one broken device that sends 1,000 messages a second?</li>
  <li>Compare with: <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Streams)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>.</li>
</ul>

<h4>Decision 5: how do you keep universities apart?</h4>

<ul>
  <li>Requirement: no request, cache entry, file link or sensor topic ever shows data of another university.</li>
  <li>Ask yourself: where does the server learn which university is asking, and why must that never come from the request body? In how many places is it checked? If a developer forgets one check, does a second one catch it?</li>
  <li>Compare with: <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a> (what filtering too late does to a small university).</li>
</ul>

<h4>Decision 6: what does the AI tutor need?</h4>

<ul>
  <li>Requirement: stay inside the monthly budget, never block booking, and keep working in some form when the provider is down.</li>
  <li>Ask yourself: who counts the tokens, per person and per university? What happens at the limit? What do you show when the provider does not answer? Which private data must never be sent to it?</li>
  <li>Compare with: <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a> (long connections), <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a> (counting limits across several servers).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap: copying the drawing of a big company.</strong> Their drawing answers their numbers and their team of hundreds. If your drawing has Kafka, Kubernetes and ten services, a reviewer will ask one question: &quot;Which number needs this?&quot; For every box, have the answer ready or delete the box.</p></div>

<h3>3. Follow three requests from start to end</h3>

<p>A drawing full of boxes looks finished long before it is. Prove yours by walking three stories through it. For each story write 5 to 8 steps and mark the moment when the data is safe.</p>

<table>
  <thead><tr><th>Story</th><th>Your steps must show</th><th>Then break it</th></tr></thead>
  <tbody>
    <tr><td>Two students book room A3 at 07:00:00</td><td>Who wins, where that is decided, what the other one sees, when the email leaves</td><td>The server stops between saving and sending</td></tr>
    <tr><td>A sensor reports 71 °C</td><td>The path of the reading, the path of the alarm, how long each takes</td><td>The database is down for 10 minutes</td></tr>
    <tr><td>A student asks the tutor about a private lab guide</td><td>Where the right to read is checked, where the cost is counted, how the text comes back</td><td>The provider answers after 40 seconds</td></tr>
  </tbody>
</table>

<h3>4. What breaks, and who notices</h3>

<p>Every part you added can fail. Fill in one row for each box on your drawing. An empty last column means the design is not finished.</p>

<table>
  <thead><tr><th>Part that fails</th><th>What still works</th><th>What the user sees</th><th>How you find out</th><th>What you do</th></tr></thead>
  <tbody>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<p>For a finished table of this kind, look at the failure section in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> (EduHive) and <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a> (StagePass).</p>

<h3>Hints, one step at a time</h3>

<p>Write your own version first. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Sort the work into &quot;must answer now&quot;, &quot;may take a few seconds&quot; and &quot;may run tonight&quot;. The borders between these groups are good candidates for a queue.</li>
  <li>Compare your normal and your worst sensor number with what one PostgreSQL server can write row by row and in groups. Test it on your machine instead of guessing.</li>
  <li>A cache may disappear at any time. A queue may not. Can both live in one store with one memory policy?</li>
  <li>Think about the promise for booking: each extra part it must pass through makes the promise harder to keep. What can you move out of its way?</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — finished examples to compare with</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">2.6</a>: StudySpot, room booking for many campuses, grown step by step.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5</a>: PulseAPI, many customers on one system with fair limits.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5</a>: GuildTalk, long connections and messages that must not get lost.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>: StagePass, a rush on a few seats.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>: EduHive, splitting off one hot part.</li>
</ul>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<p>Save it as <code>docs/capstone/02-architecture.md</code>. The frame shows what to write, not what to choose.</p>
<pre><code class="language-text"># LabFlow AI for 50 universities: architecture

## 1. Smallest version and where it breaks
Drawing: ...
First number from 13.1 that breaks it: ...

## 2. Parts on the final drawing
| Part | Job in one sentence | Number or promise that needs it | Turned down instead |
|------|---------------------|---------------------------------|---------------------|
| ...  | ...                 | ...                             | ...                 |

## 3. Data
| Data | Store | Written how, read how | Kept how long | What if we lose it |
|------|-------|-----------------------|---------------|--------------------|
| bookings        | ... | ... | ... | ... |
| sensor readings | ... | ... | ... | ... |
| videos, guides  | ... | ... | ... | ... |
| AI usage        | ... | ... | ... | ... |

## 4. Rules the database itself enforces
- no double booking: TODO, name the kind of constraint and the columns
- university separation: TODO, name every place that checks it

## 5. Events (name, who sends, who reads, what if it arrives twice)
- ...

## 6. Three stories, step by step
- booking: ...
- sensor alarm: ...
- AI question: ...

## 7. Not added yet, and the number that would change my mind
- ...</code></pre>
</details>

<h3>📏 How your work is graded</h3>

<table>
  <thead><tr><th>What is checked</th><th>Points</th><th>Full marks when</th></tr></thead>
  <tbody>
    <tr><td>Reasons</td><td>25</td><td>Every box points to a number or a promise in 13.1</td></tr>
    <tr><td>Booking</td><td>20</td><td>The database refuses a double booking even if your code has a bug, and a repeated request does no harm</td></tr>
    <tr><td>Sensors</td><td>20</td><td>The worst minute from 13.1 fits, alarms do not wait behind normal readings, and the possible loss is stated</td></tr>
    <tr><td>Separation</td><td>15</td><td>All places are listed (database, cache, files, sensor channels, AI) and one of them is a second safety net</td></tr>
    <tr><td>Failure</td><td>10</td><td>The table has a row for every box</td></tr>
    <tr><td>Simplicity</td><td>10</td><td>Four people can run it, and section 7 names what was left out</td></tr>
  </tbody>
</table>

<h3>Common mistakes</h3>

<ul>
  <li>Checking in code whether a room is free, then saving. Between those two moments somebody else saves too.</li>
  <li>Sending the email or the event right after saving, without a plan for a stop in between.</li>
  <li>Putting cache and queue in one Redis that is allowed to delete old keys. One day it deletes your queue.</li>
  <li>Leaving the university out of a cache key. The first visitor fills the cache, and the next one sees the wrong data.</li>
  <li>Saying &quot;Kafka is needed because it is big data&quot;. Say the number of messages per second instead.</li>
</ul>

<h3>Explaining it in an interview</h3>

<p>Interviewers often ask &quot;Why did you not use X?&quot;. A good answer has three parts: the number you have, the limit of the simple option, and the number that would make you switch. Try it for microservices, Kafka and a separate database per university. And stay honest: if you designed it but never ran it at that size, say so. &quot;This is a design, I tested one part of it on my own machine&quot; is a strong sentence, because the next question will not embarrass you.</p>

<h3>🧪 Practice (15–20 min)</h3>

<ol>
  <li>Draw the smallest version on paper. Put your five numbers next to it and circle the first one that does not fit.</li>
  <li>Write decisions 1 and 4 in three lines each.</li>
  <li>Walk the booking story through your drawing with a friend who tries to break it.</li>
</ol>

<p><strong>Done when:</strong> every box has a reason, all six decisions have a rejected option, the three stories run to the end even when you break something, and you can explain the drawing in three minutes.</p>

<h3>🗂 Key terms</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Modular monolith</span><span class="v">One program with clear inner borders. Cheap to run, and easy to split later.</span></div>
  <div class="kv"><span class="k">Constraint</span><span class="v">A rule the database enforces, no matter what the code does.</span></div>
  <div class="kv"><span class="k">Outbox</span><span class="v">Saving an event in the same transaction as the data, so that it cannot get lost, and sending it afterwards.</span></div>
  <div class="kv"><span class="k">Batch</span><span class="v">Writing many rows in one go instead of one at a time.</span></div>
  <div class="kv"><span class="k">Noisy neighbour</span><span class="v">One customer who uses so much that the others become slow.</span></div>
  <div class="kv"><span class="k">Degrade</span><span class="v">Switching off something less important so that the important part survives.</span></div>
</div>

<h3>📌 Summary</h3>

<ul>
  <li>A box needs a number. No number, no box.</li>
  <li>Split by rhythm of work, not by fashion, and only as far as four people can manage.</li>
  <li>Let the database refuse double bookings, and let a queue absorb the sensor storm.</li>
  <li>Three stories and a failure table show whether the drawing works.</li>
  <li>Next: in <a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">Lesson 13.3</a> you build one thin slice of it and measure.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 model</span><span class="lc-sub">A simple way to draw systems so that others understand them.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/ddl-constraints.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL docs: Constraints</span><span class="lc-sub">Which rules the database can enforce for you.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/reference/eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis docs: Key eviction</span><span class="lc-sub">What Redis deletes when memory is full, and why a queue needs a different setting than a cache.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord: How Discord Stores Trillions of Messages</span><span class="lc-sub">A real team choosing storage by how data is written and read.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.2 · Dự án cuối khoá: LabFlow AI ở quy mô lớn</span>
<h2>Từ con số tới hộp: dịch vụ, dữ liệu, sự kiện và đường nhận cảm biến</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Bài 13.1</a>, bạn đã ghi ra tải, lời hứa và ngân sách. Giờ bạn biến chúng thành kiến trúc. Cả bài chỉ có một luật: <strong>một hộp chỉ được lên sơ đồ khi có con số hoặc lời hứa ở 13.1 cần tới nó</strong>. Không nêu được con số đó thì bỏ hộp ra.</p>

<div class="callout ok"><p><strong>Bài này cho bạn:</strong> sáu quyết định phải đưa ra, câu hỏi dẫn cho từng quyết định, link tới ví dụ làm trọn vẹn và khung trống. Câu trả lời cho LabFlow là của bạn. Có nhiều thiết kế tốt, và một thiết kế đơn giản có lý do rõ ràng thắng một thiết kế to mà không nói được vì sao.</p></div>

<div class="callout ok"><p>↪ Ôn lại nếu cần: <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1 Chọn cơ sở dữ liệu</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3 Hàng đợi</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 Chống đặt trùng</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Monolith hay microservices</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 (nhiều tenant)</a>.</p></div>

<h3>1. Bắt đầu nhỏ, rồi để con số thêm từng phần</h3>

<p>Hãy nghĩ tới bếp trung tâm nuôi 50 nhà ăn mà chỉ có bốn đầu bếp. Không ai xây 15 căn bếp riêng cho bốn người: cả ngày họ sẽ chỉ chạy đi chuyển giấy. Nhưng họ vẫn để cửa nhập hàng cách xa quầy phục vụ, vì xe tải dỡ hàng suốt đêm không được chặn lối của khách. Căn bếp được chia theo <strong>loại việc</strong>, không theo mốt.</p>

<p>Làm theo thứ tự này:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Vẽ bản nhỏ nhất</span><span class="lz-d">Một ứng dụng, một cơ sở dữ liệu, tệp để ở kho đối tượng. Ghi bên cạnh nó chịu được bao nhiêu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt con số của bạn lên đó</span><span class="lz-d">Lần lượt đưa năm con số ở 13.1 vào. Con số nào làm bản nhỏ này gãy trước?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chỉ sửa đúng chỗ đó</span><span class="lz-d">Thêm một phần, ghi lý do, rồi thử con số tiếp theo.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dừng khi mọi con số đều vừa</span><span class="lz-d">Những thứ bạn không thêm cũng đáng ghi lại, kèm con số nào sẽ khiến bạn phải thêm.</span></div>
</div>

<h3>2. Sáu quyết định bạn phải đưa ra</h3>

<p>Với mỗi quyết định, viết ba dòng: bạn chọn gì, con số hay lời hứa nào đòi hỏi điều đó, và bạn đã loại phương án nào.</p>

<h4>Quyết định 1: có bao nhiêu chương trình chạy riêng?</h4>

<ul>
  <li>Yêu cầu: cảm biến gửi dồn dập không được làm đặt phòng chậm theo, và một câu trả lời AI dài không được giữ chân các yêu cầu khác.</li>
  <li>Tự hỏi: việc nào có nhịp khác hẳn (cả ngày, hai phút, nửa phút cho một câu trả lời)? Việc nào chỉ cần là module trong một chương trình, việc nào cần tiến trình riêng? Bốn người phải vận hành tất cả, kể cả ban đêm.</li>
  <li>Đối chiếu với: <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a> (EduHive chỉ tách đúng một phần, và chỉ sau khi đã đo).</li>
</ul>

<h4>Quyết định 2: mỗi loại dữ liệu nằm ở đâu?</h4>

<ul>
  <li>Yêu cầu: đặt phòng phải chính xác, lịch sử cảm biến phải rẻ, video lab không được ăn hết ngân sách.</li>
  <li>Tự hỏi: mỗi loại được ghi và đọc theo kiểu nào? Từng dòng hay theo khoảng thời gian? Ở cỡ của bạn, một cơ sở dữ liệu có kiêm được hai việc không? Giữ dữ liệu cảm biến thô bao lâu, về sau thay bằng gì?</li>
  <li>Đối chiếu với: <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">3.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">11.3</a> (băng thông video thật sự tốn bao nhiêu).</li>
</ul>

<h4>Quyết định 3: làm sao để không thể đặt trùng?</h4>

<ul>
  <li>Yêu cầu: hai nhóm không bao giờ giữ cùng một phòng cùng một lúc, kể cả khi một yêu cầu tới hai lần.</li>
  <li>Tự hỏi: ai có tiếng nói cuối cùng, mã của bạn hay cơ sở dữ liệu? Người thua trong cuộc đua nhìn thấy gì? Máy chủ dừng ngay sau khi lưu thì email xác nhận sẽ ra sao?</li>
  <li>Đối chiếu với: <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.4</a>.</li>
</ul>

<h4>Quyết định 4: gói tin cảm biến đi đường nào?</h4>

<ul>
  <li>Yêu cầu: sống sót qua phút đầu sau khi có điện lại, mất dữ liệu không quá mức bạn hứa ở 13.1, và báo động vẫn kịp giờ.</li>
  <li>Tự hỏi: cái gì giữ gói tin trong lúc cơ sở dữ liệu chưa ghi kịp? Mỗi lần ghi bao nhiêu dòng? Báo động có phải xếp chung hàng với số đo bình thường không? Cái gì chặn một thiết bị hỏng gửi 1.000 gói mỗi giây?</li>
  <li>Đối chiếu với: <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Stream)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>.</li>
</ul>

<h4>Quyết định 5: tách các trường ra khỏi nhau bằng cách nào?</h4>

<ul>
  <li>Yêu cầu: không yêu cầu, mục cache, link tệp hay kênh cảm biến nào làm lộ dữ liệu của trường khác.</li>
  <li>Tự hỏi: máy chủ biết ai thuộc trường nào từ đâu, và vì sao không bao giờ được lấy từ thân yêu cầu? Có bao nhiêu chỗ kiểm? Nếu một lập trình viên quên một chỗ, còn lớp nào đỡ không?</li>
  <li>Đối chiếu với: <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-10-2-goi-y">10.2</a> (lọc quá muộn làm hại một trường nhỏ ra sao).</li>
</ul>

<h4>Quyết định 6: trợ lý AI cần gì?</h4>

<ul>
  <li>Yêu cầu: nằm trong ngân sách tháng, không bao giờ chặn đặt phòng, và vẫn dùng được ở mức nào đó khi nhà cung cấp ngừng.</li>
  <li>Tự hỏi: ai đếm token, theo người và theo trường? Chạm trần thì chuyện gì xảy ra? Nhà cung cấp không trả lời thì bạn hiện gì? Dữ liệu riêng nào không bao giờ được gửi đi?</li>
  <li>Đối chiếu với: <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a> (kết nối dài), <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a> (đếm hạn mức trên nhiều máy chủ).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy: chép sơ đồ của một công ty lớn.</strong> Sơ đồ đó trả lời cho con số của họ và đội hàng trăm người của họ. Nếu sơ đồ của bạn có Kafka, Kubernetes và mười dịch vụ, người review chỉ cần hỏi một câu: &quot;Con số nào cần tới cái này?&quot; Hộp nào không có câu trả lời thì xoá.</p></div>

<h3>3. Đi theo ba yêu cầu từ đầu tới cuối</h3>

<p>Một sơ đồ đầy hộp trông như đã xong từ rất lâu trước khi nó thật sự xong. Hãy chứng minh bằng cách cho ba câu chuyện đi qua nó. Mỗi câu chuyện viết 5 tới 8 bước và đánh dấu lúc nào dữ liệu đã an toàn.</p>

<table>
  <thead><tr><th>Câu chuyện</th><th>Các bước phải cho thấy</th><th>Rồi thử làm hỏng</th></tr></thead>
  <tbody>
    <tr><td>Hai sinh viên cùng đặt phòng A3 lúc 07:00:00</td><td>Ai thắng, điều đó được quyết ở đâu, người kia thấy gì, email đi lúc nào</td><td>Máy chủ dừng giữa lúc lưu và lúc gửi</td></tr>
    <tr><td>Một cảm biến báo 71 °C</td><td>Đường đi của số đo, đường đi của báo động, mỗi đường mất bao lâu</td><td>Cơ sở dữ liệu ngừng 10 phút</td></tr>
    <tr><td>Một sinh viên hỏi trợ lý về tài liệu nội bộ</td><td>Quyền đọc được kiểm ở đâu, chi phí được đếm ở đâu, chữ trả về bằng cách nào</td><td>Nhà cung cấp 40 giây sau mới trả lời</td></tr>
  </tbody>
</table>

<h3>4. Cái gì hỏng, và ai nhận ra</h3>

<p>Phần nào bạn thêm vào cũng có thể hỏng. Điền một dòng cho mỗi hộp trên sơ đồ. Cột cuối còn trống nghĩa là thiết kế chưa xong.</p>

<table>
  <thead><tr><th>Phần bị hỏng</th><th>Cái gì vẫn chạy</th><th>Người dùng thấy gì</th><th>Bạn biết bằng cách nào</th><th>Bạn làm gì</th></tr></thead>
  <tbody>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<p>Muốn xem một bảng loại này đã điền xong, mở phần xử lý hỏng hóc ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> (EduHive) và <a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a> (StagePass).</p>

<h3>Gợi ý từng nấc</h3>

<p>Hãy tự viết bản của bạn trước. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Xếp việc thành &quot;phải trả lời ngay&quot;, &quot;chậm vài giây được&quot; và &quot;để đêm nay chạy cũng được&quot;. Ranh giới giữa các nhóm thường là chỗ đặt hàng đợi.</li>
  <li>So mức cảm biến bình thường và mức xấu nhất của bạn với sức ghi của một máy PostgreSQL, khi ghi từng dòng và khi ghi theo lô. Hãy thử trên máy bạn thay vì đoán.</li>
  <li>Cache biến mất lúc nào cũng được. Hàng đợi thì không. Hai thứ đó có ở chung một kho với một chính sách bộ nhớ được không?</li>
  <li>Nghĩ tới lời hứa cho đặt phòng: mỗi phần nó phải đi qua làm lời hứa khó giữ hơn. Bạn dời được gì ra khỏi đường đi của nó?</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — ví dụ làm trọn vẹn để đối chiếu</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-2-6-lab">2.6</a>: StudySpot, đặt phòng cho nhiều cơ sở, lớn lên từng bước.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5</a>: PulseAPI, nhiều khách hàng trên một hệ thống với hạn mức công bằng.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5</a>: GuildTalk, kết nối dài và tin nhắn không được mất.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>: StagePass, nhiều người giành nhau ít chỗ.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>: EduHive, tách riêng một phần nóng.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<p>Lưu thành <code>docs/capstone/02-architecture.md</code>. Khung chỉ cho biết phải viết gì, không cho biết nên chọn gì.</p>
<pre><code class="language-text"># LabFlow AI cho 50 trường: kiến trúc

## 1. Bản nhỏ nhất và chỗ nó gãy
Sơ đồ: ...
Con số đầu tiên ở 13.1 làm nó gãy: ...

## 2. Các phần trên sơ đồ cuối cùng
| Phần | Việc của nó trong một câu | Con số hoặc lời hứa cần tới nó | Đã loại phương án nào |
|------|---------------------------|--------------------------------|-----------------------|
| ...  | ...                       | ...                            | ...                   |

## 3. Dữ liệu
| Dữ liệu | Kho | Ghi thế nào, đọc thế nào | Giữ bao lâu | Mất thì sao |
|---------|-----|--------------------------|-------------|-------------|
| lượt đặt phòng   | ... | ... | ... | ... |
| số đo cảm biến   | ... | ... | ... | ... |
| video, tài liệu  | ... | ... | ... | ... |
| lượng dùng AI    | ... | ... | ... | ... |

## 4. Luật do chính cơ sở dữ liệu giữ
- không đặt trùng: TODO, nêu loại ràng buộc và các cột
- tách các trường: TODO, nêu mọi chỗ kiểm

## 5. Sự kiện (tên, ai gửi, ai đọc, tới hai lần thì sao)
- ...

## 6. Ba câu chuyện, từng bước
- đặt phòng: ...
- báo động cảm biến: ...
- hỏi AI: ...

## 7. Chưa thêm, và con số nào khiến tôi đổi ý
- ...</code></pre>
</details>

<h3>📏 Bài của bạn được chấm thế nào</h3>

<table>
  <thead><tr><th>Kiểm gì</th><th>Điểm</th><th>Đạt trọn khi</th></tr></thead>
  <tbody>
    <tr><td>Lý do</td><td>25</td><td>Hộp nào cũng trỏ về một con số hoặc lời hứa ở 13.1</td></tr>
    <tr><td>Đặt phòng</td><td>20</td><td>Cơ sở dữ liệu từ chối đặt trùng kể cả khi mã của bạn có lỗi, và yêu cầu lặp lại không gây hại</td></tr>
    <tr><td>Cảm biến</td><td>20</td><td>Phút xấu nhất ở 13.1 vẫn vừa, báo động không xếp sau số đo thường, nói rõ có thể mất bao nhiêu</td></tr>
    <tr><td>Tách trường</td><td>15</td><td>Liệt kê đủ mọi chỗ (cơ sở dữ liệu, cache, tệp, kênh cảm biến, AI), có một chỗ là lưới đỡ thứ hai</td></tr>
    <tr><td>Hỏng hóc</td><td>10</td><td>Bảng có một dòng cho mỗi hộp</td></tr>
    <tr><td>Đơn giản</td><td>10</td><td>Bốn người vận hành được, mục 7 nêu những gì đã bỏ lại</td></tr>
  </tbody>
</table>

<h3>Lỗi hay gặp</h3>

<ul>
  <li>Kiểm phòng trống bằng mã rồi mới lưu. Giữa hai khoảnh khắc đó, người khác cũng kịp lưu.</li>
  <li>Gửi email hoặc sự kiện ngay sau khi lưu mà không tính tới lúc máy dừng ở giữa.</li>
  <li>Để cache và hàng đợi chung một Redis được phép xoá khoá cũ. Một ngày nó xoá luôn hàng đợi của bạn.</li>
  <li>Quên mã trường trong khoá cache. Người đầu tiên nạp cache, người kế tiếp thấy nhầm dữ liệu.</li>
  <li>Nói &quot;cần Kafka vì là dữ liệu lớn&quot;. Hãy nói số gói tin mỗi giây.</li>
</ul>

<h3>Khi giải thích trong buổi phỏng vấn</h3>

<p>Người phỏng vấn hay hỏi &quot;Sao không dùng X?&quot;. Câu trả lời tốt có ba phần: con số bạn đang có, giới hạn của cách đơn giản, và con số khiến bạn chuyển sang cách khác. Hãy thử với microservices, Kafka và cơ sở dữ liệu riêng cho từng trường. Và luôn nói thật: nếu bạn thiết kế nhưng chưa từng chạy ở cỡ đó, hãy nói rõ. &quot;Đây là bản thiết kế, tôi đã thử một phần của nó trên máy mình&quot; là một câu rất mạnh, vì câu hỏi tiếp theo sẽ không làm bạn bí.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>

<ol>
  <li>Vẽ bản nhỏ nhất ra giấy. Đặt năm con số của bạn bên cạnh và khoanh con số đầu tiên không vừa.</li>
  <li>Viết quyết định 1 và quyết định 4, mỗi cái ba dòng.</li>
  <li>Cho câu chuyện đặt phòng đi qua sơ đồ, cùng một người bạn cố tìm cách làm nó hỏng.</li>
</ol>

<p><strong>Đạt khi:</strong> hộp nào cũng có lý do, cả sáu quyết định đều nêu phương án đã loại, ba câu chuyện chạy tới cuối kể cả khi bạn làm hỏng một chỗ, và bạn giải thích được sơ đồ trong ba phút.</p>

<h3>🗂 Thuật ngữ chính</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Modular monolith</span><span class="v">Một chương trình có ranh giới rõ ở bên trong. Vận hành rẻ, sau này tách dễ.</span></div>
  <div class="kv"><span class="k">Ràng buộc</span><span class="v">Luật do cơ sở dữ liệu giữ, mã có làm gì cũng không vượt được.</span></div>
  <div class="kv"><span class="k">Outbox</span><span class="v">Lưu sự kiện trong cùng giao dịch với dữ liệu để không bị mất, rồi mới gửi đi.</span></div>
  <div class="kv"><span class="k">Gom lô</span><span class="v">Ghi nhiều dòng một lần thay vì từng dòng.</span></div>
  <div class="kv"><span class="k">Hàng xóm ồn ào</span><span class="v">Một khách hàng dùng nhiều tới mức những người khác bị chậm.</span></div>
  <div class="kv"><span class="k">Giảm bớt có chủ đích</span><span class="v">Tắt bớt phần ít quan trọng để phần quan trọng sống sót.</span></div>
</div>

<h3>📌 Tóm tắt</h3>

<ul>
  <li>Có con số mới có hộp. Không có con số thì không vẽ.</li>
  <li>Tách theo nhịp của công việc, không theo mốt, và chỉ tới mức bốn người lo nổi.</li>
  <li>Để cơ sở dữ liệu từ chối đặt trùng, để hàng đợi đỡ cơn bão cảm biến.</li>
  <li>Ba câu chuyện và một bảng hỏng hóc cho biết sơ đồ có chạy được không.</li>
  <li>Tiếp theo: ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">Bài 13.3</a> bạn dựng thật một lát mỏng của nó rồi đo.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4</span><span class="lc-sub">Cách vẽ hệ thống đơn giản để người khác hiểu được.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/ddl-constraints.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL: Constraints</span><span class="lc-sub">Những luật mà cơ sở dữ liệu giữ giúp bạn được.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/reference/eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Redis: Key eviction</span><span class="lc-sub">Redis xoá gì khi hết bộ nhớ, và vì sao hàng đợi cần cài đặt khác cache.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord: How Discord Stores Trillions of Messages</span><span class="lc-sub">Một đội thật chọn kho lưu trữ theo cách dữ liệu được ghi và đọc.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.3 — Build a vertical slice on Docker + VPS + Cloudflare|||13.3 — Dựng một lát cắt dọc trên Docker + VPS + Cloudflare",
      slug: "sysd-13-3-dung-thu",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng thật một lát cắt dọc (đặt phòng và nhận cảm biến) bằng Docker Compose theo thứ tự có bằng chứng từng bước, thử tải trung thực bằng k6, rồi so số đo với ước lượng để giữ, chỉnh hoặc thiết kế lại.",
      content: `
${G13_3}
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.3 · Capstone: LabFlow AI at scale</span>
<h2>Build one thin slice for real, put load on it, and compare it with your estimate</h2>
<p class="lead">A design on paper always works. In this lesson you build one narrow path through your architecture from <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>, from the front door to the database, and measure it. The goal is not a finished product. The goal is to find out where your numbers from <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Lesson 13.1</a> were wrong while it is still cheap to change them.</p>

<div class="callout ok"><p><strong>What you get here:</strong> requirements, the order of work with a proof for each step, frames with TODOs and a table for your measurements. No finished config and no finished load script: the values in them are exactly the decisions you have to make.</p></div>

<div class="callout ok"><p>↪ Reread if needed: <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">Docker 10.5 (nginx in front)</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 (memory limits)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy 8.5 (small servers)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">nginx 3.2 (headers to the app)</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Load Testing, Chapter 3</a>.</p></div>

<h3>1. What a vertical slice is</h3>

<p>Imagine opening a chain of 50 restaurants. One team spends three months on wallpaper and menus for all rooms, and finds out on opening day that the kitchen fan cannot handle the smoke. A better team first builds <strong>one</strong> lane: door, counter, stove, cash desk. Then they cook for a full house and see where the smoke collects. That lane is a vertical slice: thin, but it goes all the way through.</p>

<p>Your slice must contain two paths, because they pull in opposite directions:</p>

<table>
  <thead><tr><th>Path</th><th>Requirement</th><th>Leave out for now</th></tr></thead>
  <tbody>
    <tr><td>Booking</td><td>Book a room for a time slot. Two people who try at once: exactly one succeeds. Sending the same request twice creates one booking.</td><td>Payment, calendar page, reminders</td></tr>
    <tr><td>Sensor intake</td><td>Accept readings, save them in groups, never lose one that you answered with &quot;received&quot;.</td><td>Real devices, charts, alarms by SMS</td></tr>
  </tbody>
</table>

<h3>2. Rules for the environment</h3>

<ul>
  <li>Everything runs with Docker Compose. Your laptop is enough. A small rented server is optional, for example one with 4 to 6 GB of memory, because that is where limits hurt first.</li>
  <li>Every container has a memory limit, and the limits together stay below the memory of the machine. Leave some for the operating system.</li>
  <li>Only the web server is reachable from outside. The database and Redis are not.</li>
  <li>Images carry the commit they were built from, so you always know which version you measured.</li>
  <li>Load tests run only against <strong>your own</strong> test environment. Never against a school system, a shared server or somebody else&#39;s site, and not through a CDN without reading its rules for load tests first.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap: building images on the small server itself.</strong> Building needs far more memory and disk than running. On a full machine the operating system kills a process, and it may well pick your database. Build on another machine, push the image to a registry, and let the server only download it. <code>cuongthai.com</code> works this way too, after its disk filled up with build leftovers (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</p></div>

<h3>3. Build in this order, with a proof each time</h3>

<p>Do not start all containers and hope. After each step, collect the proof in the right column. If you do not have it, do not go on.</p>

<table>
  <thead><tr><th>Step</th><th>What you build</th><th>Proof</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Database with the booking table and its rule</td><td>Two overlapping inserts by hand: the second is refused by the database</td></tr>
    <tr><td>2</td><td>Booking endpoint</td><td>50 requests at once for one slot: 1 success, 49 polite refusals, 1 row in the table</td></tr>
    <tr><td>3</td><td>Sensor endpoint, queue, worker</td><td>Stop the worker, send 1,000 readings, start it again: 1,000 rows</td></tr>
    <tr><td>4</td><td>Web server in front</td><td>The app logs the real address of the visitor, not the address of the proxy</td></tr>
    <tr><td>5</td><td>Health check and restart</td><td>Stop the database: the health check turns red. Start it: green again without your help</td></tr>
    <tr><td>6</td><td>Load test</td><td>The table in section 5 is filled in</td></tr>
  </tbody>
</table>

<p>Step 4 looks harmless and is the most common reason for a useless test. If every visitor seems to come from one address, your own rate limit blocks everybody at once.</p>

<h3>4. A load test that does not fool you</h3>

<p>Three things make test results look better than reality:</p>

<ul>
  <li><strong>Waiting politely.</strong> In a <em>closed</em> test, each virtual user waits for an answer before sending the next request. When the server slows down, the test slows down with it, and the bad moments are hardly measured. In an <em>open</em> test, requests arrive at a fixed rate no matter what, like real students at 07:00. This mistake is known as coordinated omission.</li>
  <li><strong>Fast refusals.</strong> A server that answers &quot;429 too many requests&quot; is very fast. If you mix these answers into your latency, a system that locks everybody out looks excellent. Count results by status code first, then look at speed.</li>
  <li><strong>Wrong errors.</strong> When 50 people want one room, 49 answers with &quot;409 already taken&quot; are correct behaviour, not failures. Decide before the test which codes are expected.</li>
</ul>

<p>For the difference between open and closed tests with numbers, see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Load Testing 2.6</a>.</p>

<h3>5. Measure, compare, decide</h3>

<p>Write your estimate into the table <strong>before</strong> you run the test. Otherwise you will adjust it without noticing.</p>

<table>
  <thead><tr><th>What</th><th>Estimate (13.1)</th><th>Measured</th><th>Difference</th><th>Decision</th></tr></thead>
  <tbody>
    <tr><td>Bookings per second before p99 passes your promise</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Double bookings after the test</td><td>0</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Sensor messages per second without a growing queue</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Time until the queue is empty after a storm</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Memory of each container at the peak</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Database connections at the peak</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<p>Give every row one of three decisions:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">KEEP</span><span class="v">Close enough. Write down the reserve you have left.</span></div>
  <div class="kv"><span class="k">TUNE</span><span class="v">A setting is wrong (pool size, batch size, limit). Change <em>one</em> thing and measure again.</span></div>
  <div class="kv"><span class="k">REDESIGN</span><span class="v">No setting will fix it. Go back to 13.2, change the design and write an ADR about it.</span></div>
</div>

<p>Next to the table, write what you measured on: machine, memory, versions, data size, where the load came from. A laptop result does not prove what a production server can do. It proves which part gives in first, and that is worth a lot.</p>

<h3>Hints, one step at a time</h3>

<p>Write your own version first. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Which of the two paths is more likely to surprise you? Build that one first.</li>
  <li>Add up the memory limits before you start anything. If the sum is larger than the machine, the test ends with exit code 137.</li>
  <li>For the storm, multiply your normal sensor rate as the brief says. Watch the length of the queue, not only the speed of the endpoint.</li>
  <li>Is p99 suddenly great? Check the status codes before you celebrate.</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — finished examples to compare with</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>: StagePass, many people for few seats, with a complete check at the end.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>: ways to let the database refuse an overlap.</li>
  <li><a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Load Testing 3.6</a>: writing a k6 script step by step.</li>
  <li><a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>: limits and exit code 137.</li>
  <li><a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy 7.4</a>: a smoke test after each release.</li>
</ul>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<p>Two frames. They show which decisions exist, not the values. As they stand, neither will run.</p>
<pre><code class="language-yaml"><span class="tok-comment"># compose.yml (frame)</span>
services:
  web:            <span class="tok-comment"># the only service with a public port</span>
    image: ""     <span class="tok-comment"># TODO: tag that contains the commit</span>
    ports: []     <span class="tok-comment"># TODO</span>
    mem_limit: "" <span class="tok-comment"># TODO</span>
  api:
    image: ""
    mem_limit: "" <span class="tok-comment"># TODO: how did you get this number?</span>
    environment: {}      <span class="tok-comment"># TODO: secrets come from outside this file</span>
    healthcheck: {}      <span class="tok-comment"># TODO: what does "healthy" mean, database included?</span>
    depends_on: {}       <span class="tok-comment"># TODO: wait for "healthy", not only for "started"</span>
  worker:
    mem_limit: ""
    stop_grace_period: "" <span class="tok-comment"># TODO: long enough to finish one batch</span>
  db:
    mem_limit: ""
    volumes: []   <span class="tok-comment"># TODO: what survives a restart?</span>
  queue:
    mem_limit: ""
    command: []   <span class="tok-comment"># TODO: what must it do when memory is full? what is saved to disk?</span></code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// load-test.js for k6 (frame)</span>
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

const won = new Counter('booking_won');
const taken = new Counter('booking_taken');     <span class="tok-comment">// 409: expected, not a failure</span>
const blocked = new Counter('blocked_by_limit'); <span class="tok-comment">// 429: must stay near zero here</span>
const bookingTime = new Trend('booking_ms', true);

export const options = {
  scenarios: {
    booking: { executor: 'TODO: open or closed?', exec: 'booking' /* TODO: rate, stages */ },
    sensors: { executor: 'TODO', exec: 'sensors' /* TODO: normal rate, then the storm */ },
  },
  thresholds: {
    <span class="tok-comment">// TODO: your promises from 13.1. When does the test count as failed?</span>
  },
};

export function booking() {
  <span class="tok-comment">// TODO 1: choose a room. Everyone on one room, or spread out? Why?</span>
  <span class="tok-comment">// TODO 2: which header makes a repeated request harmless?</span>
  <span class="tok-comment">// TODO 3: send, then count 201, 409, 429 and everything else separately</span>
  <span class="tok-comment">// TODO 4: add the time only for answers that really reached the booking code</span>
}

export function sensors() {
  <span class="tok-comment">// TODO: one request with how many readings? Which answer means "safely received"?</span>
}</code></pre>
</details>

<h3>📏 How your work is graded</h3>

<table>
  <thead><tr><th>What is checked</th><th>Points</th><th>Full marks when</th></tr></thead>
  <tbody>
    <tr><td>Correctness</td><td>30</td><td>0 double bookings after the load test, and no confirmed reading is missing</td></tr>
    <tr><td>Honest test</td><td>25</td><td>Open model, results split by status code, estimate written down before the run</td></tr>
    <tr><td>Safe environment</td><td>15</td><td>Limits add up, only one public port, no secrets in the repo</td></tr>
    <tr><td>Decisions</td><td>20</td><td>Each row has KEEP, TUNE or REDESIGN with one sentence, and at least one thing was changed and measured again</td></tr>
    <tr><td>Repeatable</td><td>10</td><td>Another person can run it with your README and gets similar results</td></tr>
  </tbody>
</table>

<h3>Common mistakes</h3>

<ul>
  <li>Running the load generator on the same small machine as the system. Then you measure how they fight for the CPU.</li>
  <li>Testing with an empty database. Ten rows are always fast.</li>
  <li>Changing three settings at once. If it gets better, you will not know why.</li>
  <li>Answering &quot;received&quot; to a sensor before the reading is stored anywhere safe.</li>
  <li>Reporting only the average. One slow answer in a hundred hides easily behind it.</li>
</ul>

<h3>Real failures that a slice would have shown</h3>

<ul>
  <li><strong>Knight Capital, 1 August 2012.</strong> New code was not copied to one of eight servers, and an old, unused function woke up there. In about 45 minutes the company lost more than $460 million, according to the order of the US regulator (SEC). The lesson for you: one release script for all machines, and a check after the release that every copy runs the same commit.</li>
  <li><strong>Slack, 22 February 2022.</strong> A routine update emptied caches faster than usual, the database had to answer instead and was overloaded. The lesson for you: also run your load test once with an empty cache.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>

<ol>
  <li>Do steps 1 and 2 of the table: the rule in the database and 50 requests at once. This is the heart of the slice.</li>
  <li>Write your estimates into the table from section 5.</li>
  <li>Plan the rest: which step will take you longest, and what do you cut if time runs out?</li>
</ol>

<p><strong>Done when:</strong> 50 simultaneous requests give exactly one booking, the full slice passes all six proofs (this takes longer than 20 minutes, plan several evenings), and the table shows measured numbers next to your estimates.</p>

<h3>🗂 Key terms</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Vertical slice</span><span class="v">One narrow feature built through all layers, from the entrance to the database.</span></div>
  <div class="kv"><span class="k">Open model</span><span class="v">A load test where requests arrive at a set rate, whether the server keeps up or not.</span></div>
  <div class="kv"><span class="k">Coordinated omission</span><span class="v">The test waits together with the slow server and so misses the worst moments.</span></div>
  <div class="kv"><span class="k">p99</span><span class="v">99 of 100 answers are faster than this value.</span></div>
  <div class="kv"><span class="k">Smoke test</span><span class="v">A few quick checks right after a release: does it start, does the main path work?</span></div>
  <div class="kv"><span class="k">Exit code 137</span><span class="v">The process was killed from outside, very often because memory ran out.</span></div>
</div>

<h3>📌 Summary</h3>

<ul>
  <li>Build one narrow path all the way through before you build wide.</li>
  <li>Each step needs a proof. &quot;It starts&quot; is not one.</li>
  <li>Test with an open model, and look at status codes before you look at speed.</li>
  <li>Write the estimate first, then the measurement, then KEEP, TUNE or REDESIGN.</li>
  <li>Next: <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4</a>, where you put everything into one package and defend it.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6: Open and closed models</span><span class="lc-sub">Why the way requests arrive changes the result.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/compose-file/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker docs: Compose services</span><span class="lc-sub">Every setting you can use in the frame above.</span></span>
</a>
<a class="link-card" href="https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">SEC order on Knight Capital (PDF)</span><span class="lc-sub">The primary source for the 2012 incident.</span></span>
</a>
<a class="link-card" href="https://slack.engineering/slacks-incident-on-2-22-22/" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Slack Engineering: Slack’s Incident on 2-22-22</span><span class="lc-sub">How an emptied cache brought down a database.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.3 · Dự án cuối khoá: LabFlow AI ở quy mô lớn</span>
<h2>Dựng thật một lát mỏng, cho nó chịu tải, rồi so với ước lượng của bạn</h2>
<p class="lead">Thiết kế trên giấy thì lúc nào cũng chạy. Ở bài này bạn dựng một đường hẹp xuyên qua kiến trúc của <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>, từ cửa trước tới cơ sở dữ liệu, rồi đo nó. Mục tiêu không phải sản phẩm hoàn chỉnh. Mục tiêu là tìm ra con số nào ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Bài 13.1</a> bị sai khi việc sửa còn rẻ.</p>

<div class="callout ok"><p><strong>Bài này cho bạn:</strong> yêu cầu, thứ tự làm kèm bằng chứng cho từng bước, khung có TODO và bảng để điền số đo. Không có tệp cấu hình hay script thử tải làm sẵn: các giá trị trong đó chính là những quyết định bạn phải đưa ra.</p></div>

<div class="callout ok"><p>↪ Ôn lại nếu cần: <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">Docker 10.5 (đặt nginx phía trước)</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 (hạn mức bộ nhớ)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy 8.5 (máy chủ nhỏ)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-2-header-len-upstream">nginx 3.2 (header gửi lên ứng dụng)</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Thử tải, Chương 3</a>.</p></div>

<h3>1. Lát cắt dọc là gì</h3>

<p>Hãy tưởng tượng bạn mở chuỗi 50 nhà hàng. Một đội mất ba tháng chọn giấy dán tường và thực đơn cho mọi phòng, tới ngày khai trương mới biết quạt hút bếp không chịu nổi khói. Đội giỏi hơn dựng <strong>một</strong> làn trước: cửa vào, quầy gọi món, bếp, quầy thu tiền. Rồi họ nấu cho một nhà hàng kín khách và xem khói tụ ở đâu. Làn đó là lát cắt dọc: mỏng, nhưng đi xuyên suốt.</p>

<p>Lát cắt của bạn phải có hai đường, vì chúng kéo về hai hướng ngược nhau:</p>

<table>
  <thead><tr><th>Đường</th><th>Yêu cầu</th><th>Tạm bỏ qua</th></tr></thead>
  <tbody>
    <tr><td>Đặt phòng</td><td>Đặt một phòng cho một khung giờ. Hai người cùng bấm: đúng một người được. Gửi cùng một yêu cầu hai lần chỉ tạo một lượt đặt.</td><td>Thanh toán, trang lịch, nhắc lịch</td></tr>
    <tr><td>Nhận cảm biến</td><td>Nhận số đo, ghi theo lô, không làm mất số đo nào bạn đã trả lời là &quot;đã nhận&quot;.</td><td>Thiết bị thật, biểu đồ, báo động qua tin nhắn</td></tr>
  </tbody>
</table>

<h3>2. Luật cho môi trường chạy</h3>

<ul>
  <li>Mọi thứ chạy bằng Docker Compose. Laptop của bạn là đủ. Thuê thêm một máy chủ nhỏ là tuỳ chọn, ví dụ loại 4 tới 6 GB bộ nhớ, vì ở đó giới hạn lộ ra sớm nhất.</li>
  <li>Container nào cũng có hạn mức bộ nhớ, và cộng lại phải thấp hơn bộ nhớ của máy. Chừa một phần cho hệ điều hành.</li>
  <li>Chỉ web server mở ra ngoài. Cơ sở dữ liệu và Redis thì không.</li>
  <li>Ảnh Docker mang mã commit đã dựng ra nó, để bạn luôn biết mình đo phiên bản nào.</li>
  <li>Chỉ thử tải trên môi trường thử của <strong>chính bạn</strong>. Không bao giờ thử lên hệ thống của trường, máy chủ dùng chung hay trang của người khác, và không bắn qua CDN khi chưa đọc quy định thử tải của họ.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy: build ảnh ngay trên máy chủ nhỏ.</strong> Build tốn bộ nhớ và ổ đĩa hơn chạy rất nhiều. Khi máy hết chỗ, hệ điều hành sẽ giết một tiến trình, và rất có thể đó là cơ sở dữ liệu của bạn. Hãy build trên máy khác, đẩy ảnh lên registry, máy chủ chỉ việc tải về. <code>cuongthai.com</code> cũng làm vậy, sau khi ổ đĩa từng đầy vì rác của các lần build (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</p></div>

<h3>3. Dựng theo thứ tự này, bước nào cũng có bằng chứng</h3>

<p>Đừng bật hết container rồi hy vọng. Sau mỗi bước, lấy được bằng chứng ở cột phải thì mới đi tiếp.</p>

<table>
  <thead><tr><th>Bước</th><th>Dựng gì</th><th>Bằng chứng</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Cơ sở dữ liệu có bảng đặt phòng và luật của nó</td><td>Tự tay chèn hai lượt trùng giờ: lượt thứ hai bị cơ sở dữ liệu từ chối</td></tr>
    <tr><td>2</td><td>Endpoint đặt phòng</td><td>50 yêu cầu cùng lúc cho một khung giờ: 1 thành công, 49 từ chối lịch sự, bảng có 1 dòng</td></tr>
    <tr><td>3</td><td>Endpoint cảm biến, hàng đợi, worker</td><td>Dừng worker, gửi 1.000 số đo, bật lại: đủ 1.000 dòng</td></tr>
    <tr><td>4</td><td>Web server phía trước</td><td>Log của ứng dụng ghi đúng địa chỉ người dùng, không phải địa chỉ của proxy</td></tr>
    <tr><td>5</td><td>Kiểm sức khoẻ và khởi động lại</td><td>Dừng cơ sở dữ liệu: kiểm sức khoẻ chuyển đỏ. Bật lại: tự xanh, không cần bạn</td></tr>
    <tr><td>6</td><td>Thử tải</td><td>Bảng ở mục 5 đã điền xong</td></tr>
  </tbody>
</table>

<p>Bước 4 trông vô hại nhưng là lý do phổ biến nhất khiến cả buổi thử tải vô dụng. Nếu mọi người dùng trông như tới từ một địa chỉ, giới hạn tần suất của chính bạn sẽ chặn tất cả cùng lúc.</p>

<h3>4. Thử tải mà không bị chính nó đánh lừa</h3>

<p>Ba điều làm kết quả thử tải trông đẹp hơn sự thật:</p>

<ul>
  <li><strong>Chờ một cách lịch sự.</strong> Trong bài thử <em>đóng</em>, mỗi người dùng ảo đợi có trả lời rồi mới gửi tiếp. Máy chủ chậm thì bài thử cũng chậm theo, nên những lúc tệ nhất gần như không được đo. Trong bài thử <em>mở</em>, yêu cầu tới theo nhịp cố định bất kể thế nào, giống sinh viên thật lúc 07:00. Lỗi này có tên là coordinated omission.</li>
  <li><strong>Từ chối rất nhanh.</strong> Máy chủ trả &quot;429 quá nhiều yêu cầu&quot; thì cực nhanh. Trộn các câu trả lời đó vào độ trễ thì một hệ thống khoá cửa với tất cả mọi người trông vẫn tuyệt vời. Hãy đếm kết quả theo mã trạng thái trước, rồi mới xem tốc độ.</li>
  <li><strong>Đếm nhầm lỗi.</strong> Khi 50 người cùng muốn một phòng, 49 câu trả lời &quot;409 đã có người đặt&quot; là đúng, không phải lỗi. Hãy quyết định trước khi thử những mã nào là bình thường.</li>
</ul>

<p>Muốn xem khác biệt giữa thử mở và thử đóng bằng con số, mở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Thử tải 2.6</a>.</p>

<h3>5. Đo, so sánh, quyết định</h3>

<p>Ghi ước lượng vào bảng <strong>trước</strong> khi chạy. Nếu không, bạn sẽ vô thức sửa nó cho khớp.</p>

<table>
  <thead><tr><th>Đo gì</th><th>Ước lượng (13.1)</th><th>Đo được</th><th>Lệch</th><th>Quyết định</th></tr></thead>
  <tbody>
    <tr><td>Lượt đặt mỗi giây trước khi p99 vượt lời hứa</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Số lượt đặt trùng sau khi thử</td><td>0</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Gói cảm biến mỗi giây mà hàng đợi không dài thêm</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Thời gian hàng đợi cạn sau cơn bão</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Bộ nhớ từng container lúc đỉnh</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>Số kết nối CSDL lúc đỉnh</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
  </tbody>
</table>

<p>Mỗi dòng nhận một trong ba quyết định:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">KEEP</span><span class="v">Đủ sát. Ghi lại bạn còn dư bao nhiêu.</span></div>
  <div class="kv"><span class="k">TUNE</span><span class="v">Một cài đặt chưa đúng (cỡ pool, cỡ lô, hạn mức). Đổi <em>một</em> thứ rồi đo lại.</span></div>
  <div class="kv"><span class="k">REDESIGN</span><span class="v">Không cài đặt nào cứu được. Quay lại 13.2, sửa thiết kế và viết một ADR về nó.</span></div>
</div>

<p>Bên cạnh bảng, ghi rõ bạn đo trên cái gì: máy nào, bao nhiêu bộ nhớ, phiên bản nào, dữ liệu cỡ nào, tải bắn từ đâu. Kết quả trên laptop không chứng minh được máy chủ thật chịu bao nhiêu. Nó cho biết phần nào gục trước, và điều đó đã rất đáng giá.</p>

<h3>Gợi ý từng nấc</h3>

<p>Hãy tự viết bản của bạn trước. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Đường nào trong hai đường dễ làm bạn bất ngờ hơn? Dựng nó trước.</li>
  <li>Cộng các hạn mức bộ nhớ trước khi bật bất cứ thứ gì. Tổng lớn hơn máy thì buổi thử sẽ kết thúc bằng mã thoát 137.</li>
  <li>Với cơn bão, nhân mức cảm biến bình thường như đề bài nói. Theo dõi độ dài hàng đợi, đừng chỉ nhìn tốc độ của endpoint.</li>
  <li>p99 bỗng nhiên quá đẹp? Kiểm mã trạng thái trước khi ăn mừng.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — ví dụ làm trọn vẹn để đối chiếu</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-5-lab">9.5</a>: StagePass, nhiều người giành ít chỗ, có phần kiểm trọn vẹn ở cuối.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>: các cách để cơ sở dữ liệu từ chối trùng giờ.</li>
  <li><a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Thử tải 3.6</a>: viết script k6 từng bước.</li>
  <li><a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>: hạn mức và mã thoát 137.</li>
  <li><a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy 7.4</a>: kiểm khói sau mỗi lần phát hành.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<p>Hai khung. Chúng cho thấy có những quyết định nào, không cho giá trị. Để nguyên thì cả hai đều chưa chạy.</p>
<pre><code class="language-yaml"><span class="tok-comment"># compose.yml (khung)</span>
services:
  web:            <span class="tok-comment"># dịch vụ duy nhất mở cổng ra ngoài</span>
    image: ""     <span class="tok-comment"># TODO: tag có chứa mã commit</span>
    ports: []     <span class="tok-comment"># TODO</span>
    mem_limit: "" <span class="tok-comment"># TODO</span>
  api:
    image: ""
    mem_limit: "" <span class="tok-comment"># TODO: con số này ở đâu ra?</span>
    environment: {}      <span class="tok-comment"># TODO: khoá bí mật lấy từ ngoài tệp này</span>
    healthcheck: {}      <span class="tok-comment"># TODO: thế nào là "khoẻ", có tính cả cơ sở dữ liệu không?</span>
    depends_on: {}       <span class="tok-comment"># TODO: đợi tới khi "khoẻ", không chỉ "đã bật"</span>
  worker:
    mem_limit: ""
    stop_grace_period: "" <span class="tok-comment"># TODO: đủ lâu để làm xong một lô</span>
  db:
    mem_limit: ""
    volumes: []   <span class="tok-comment"># TODO: khởi động lại thì cái gì còn?</span>
  queue:
    mem_limit: ""
    command: []   <span class="tok-comment"># TODO: hết bộ nhớ thì nó làm gì? cái gì được lưu xuống đĩa?</span></code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// load-test.js cho k6 (khung)</span>
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

const won = new Counter('booking_won');
const taken = new Counter('booking_taken');     <span class="tok-comment">// 409: bình thường, không phải lỗi</span>
const blocked = new Counter('blocked_by_limit'); <span class="tok-comment">// 429: ở đây phải gần bằng 0</span>
const bookingTime = new Trend('booking_ms', true);

export const options = {
  scenarios: {
    booking: { executor: 'TODO: thu mo hay thu dong?', exec: 'booking' /* TODO: nhịp, các chặng */ },
    sensors: { executor: 'TODO', exec: 'sensors' /* TODO: nhịp thường, rồi cơn bão */ },
  },
  thresholds: {
    <span class="tok-comment">// TODO: các lời hứa ở 13.1. Khi nào thì tính là trượt?</span>
  },
};

export function booking() {
  <span class="tok-comment">// TODO 1: chọn phòng. Dồn hết vào một phòng hay trải ra? Vì sao?</span>
  <span class="tok-comment">// TODO 2: header nào giúp yêu cầu gửi lặp không gây hại?</span>
  <span class="tok-comment">// TODO 3: gửi, rồi đếm riêng 201, 409, 429 và mọi mã còn lại</span>
  <span class="tok-comment">// TODO 4: chỉ ghi thời gian của câu trả lời đã thật sự tới mã đặt phòng</span>
}

export function sensors() {
  <span class="tok-comment">// TODO: một yêu cầu chứa bao nhiêu số đo? Câu trả lời nào nghĩa là "đã nhận an toàn"?</span>
}</code></pre>
</details>

<h3>📏 Bài của bạn được chấm thế nào</h3>

<table>
  <thead><tr><th>Kiểm gì</th><th>Điểm</th><th>Đạt trọn khi</th></tr></thead>
  <tbody>
    <tr><td>Đúng đắn</td><td>30</td><td>0 lượt đặt trùng sau khi thử tải, không thiếu số đo nào đã xác nhận</td></tr>
    <tr><td>Thử trung thực</td><td>25</td><td>Mô hình mở, kết quả tách theo mã trạng thái, ước lượng ghi trước khi chạy</td></tr>
    <tr><td>Môi trường an toàn</td><td>15</td><td>Các hạn mức cộng lại vừa máy, chỉ một cổng mở ra ngoài, không có khoá bí mật trong repo</td></tr>
    <tr><td>Quyết định</td><td>20</td><td>Mỗi dòng có KEEP, TUNE hoặc REDESIGN kèm một câu, và có ít nhất một thứ đã đổi rồi đo lại</td></tr>
    <tr><td>Làm lại được</td><td>10</td><td>Người khác làm theo README của bạn chạy được và ra kết quả gần giống</td></tr>
  </tbody>
</table>

<h3>Lỗi hay gặp</h3>

<ul>
  <li>Chạy công cụ bắn tải trên cùng máy nhỏ với hệ thống. Khi đó bạn chỉ đo được chúng giành CPU của nhau.</li>
  <li>Thử với cơ sở dữ liệu trống. Mười dòng thì lúc nào cũng nhanh.</li>
  <li>Đổi ba cài đặt một lúc. Có tốt lên thì bạn cũng không biết nhờ cái nào.</li>
  <li>Trả lời &quot;đã nhận&quot; cho cảm biến khi số đo chưa nằm ở chỗ nào an toàn.</li>
  <li>Chỉ báo cáo mức trung bình. Một câu trả lời chậm trong một trăm nấp sau nó rất dễ.</li>
</ul>

<h3>Sự cố thật mà một lát cắt có thể cho thấy sớm</h3>

<ul>
  <li><strong>Knight Capital, 01/08/2012.</strong> Mã mới không được chép lên một trong tám máy chủ, và một chức năng cũ đã bỏ từ lâu thức dậy ở đó. Trong khoảng 45 phút công ty mất hơn 460 triệu USD, theo quyết định xử phạt của cơ quan quản lý chứng khoán Mỹ (SEC). Bài học cho bạn: một script phát hành cho mọi máy, và sau khi phát hành phải kiểm mọi bản đang chạy cùng một commit.</li>
  <li><strong>Slack, 22/02/2022.</strong> Một đợt cập nhật định kỳ làm cache trống nhanh hơn thường lệ, cơ sở dữ liệu phải trả lời thay và bị quá tải. Bài học cho bạn: hãy chạy thêm một lần thử tải với cache trống.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>

<ol>
  <li>Làm bước 1 và 2 trong bảng: luật trong cơ sở dữ liệu và 50 yêu cầu cùng lúc. Đây là trái tim của lát cắt.</li>
  <li>Ghi ước lượng của bạn vào bảng ở mục 5.</li>
  <li>Lên kế hoạch phần còn lại: bước nào lâu nhất, và thiếu giờ thì bạn cắt gì?</li>
</ol>

<p><strong>Đạt khi:</strong> 50 yêu cầu cùng lúc cho đúng một lượt đặt, cả lát cắt có đủ sáu bằng chứng (việc này lâu hơn 20 phút, hãy tính vài buổi tối), và bảng có số đo thật nằm cạnh ước lượng của bạn.</p>

<h3>🗂 Thuật ngữ chính</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Lát cắt dọc</span><span class="v">Một tính năng hẹp được dựng qua mọi tầng, từ cửa vào tới cơ sở dữ liệu.</span></div>
  <div class="kv"><span class="k">Mô hình mở</span><span class="v">Bài thử tải mà yêu cầu tới theo nhịp định sẵn, máy chủ theo kịp hay không cũng vậy.</span></div>
  <div class="kv"><span class="k">Coordinated omission</span><span class="v">Bài thử cùng chờ với máy chủ đang chậm nên bỏ sót những lúc tệ nhất.</span></div>
  <div class="kv"><span class="k">p99</span><span class="v">99 trên 100 câu trả lời nhanh hơn giá trị này.</span></div>
  <div class="kv"><span class="k">Kiểm khói</span><span class="v">Vài kiểm tra nhanh ngay sau khi phát hành: có lên không, đường chính có chạy không?</span></div>
  <div class="kv"><span class="k">Exit code 137</span><span class="v">Tiến trình bị giết từ bên ngoài, rất thường là do hết bộ nhớ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>

<ul>
  <li>Dựng một đường hẹp xuyên suốt trước khi dựng rộng ra.</li>
  <li>Bước nào cũng cần bằng chứng. &quot;Nó lên rồi&quot; không phải bằng chứng.</li>
  <li>Thử tải bằng mô hình mở, xem mã trạng thái trước khi xem tốc độ.</li>
  <li>Ghi ước lượng trước, rồi số đo, rồi KEEP, TUNE hoặc REDESIGN.</li>
  <li>Tiếp theo: <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4</a>, nơi bạn gom tất cả thành một bộ hồ sơ và bảo vệ nó.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6: Open and closed models</span><span class="lc-sub">Vì sao cách yêu cầu tới làm kết quả thay đổi.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/compose-file/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Docker: Compose services</span><span class="lc-sub">Mọi cài đặt dùng được trong khung ở trên.</span></span>
</a>
<a class="link-card" href="https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Quyết định của SEC về Knight Capital (PDF)</span><span class="lc-sub">Nguồn gốc của sự cố năm 2012.</span></span>
</a>
<a class="link-card" href="https://slack.engineering/slacks-incident-on-2-22-22/" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Slack Engineering: Slack’s Incident on 2-22-22</span><span class="lc-sub">Cache trống đã kéo sập cơ sở dữ liệu như thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.4 — Design doc, review and defending it|||13.4 — Design doc, review và bảo vệ",
      slug: "sysd-13-4-bao-ve",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom design doc, ba ADR và số đo thành một bộ hồ sơ không tự mâu thuẫn, review với ba chiếc mũ, tập trả lời theo A-N-T-R và bảo vệ trung thực. Có thang chấm cuối khoá.",
      content: `
${G13_4}
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.4 · Capstone: LabFlow AI at scale</span>
<h2>Put it into one package, let others attack it, then defend it</h2>
<p class="lead">You have numbers (<a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">13.1</a>), an architecture (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">13.2</a>) and measurements (<a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">13.3</a>). In this last lesson they become one design doc and three ADRs. Then you let friends attack them, repair what they find, and practise answering hard questions calmly and honestly.</p>

<div class="callout ok"><p><strong>What you get here:</strong> what the package must contain, how reviewers will read it, a way to answer questions, a list of questions to practise and the final grading table. The document and the answers about LabFlow are yours. A script written by someone else falls apart at the first follow-up question.</p></div>

<div class="callout ok"><p>↪ Reread if needed: <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Design doc</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADR</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Design review</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Agile 4.3 (receiving a review)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3</a>.</p></div>

<h3>1. The package</h3>

<p>Think of handing over a house. The buyer does not want your notebook. They want the plan, the papers for the important decisions and the test reports, and all three must agree. Your package has the same parts:</p>

<table>
  <thead><tr><th>File</th><th>Requirement</th></tr></thead>
  <tbody>
    <tr><td><code>design-doc.md</code></td><td>At most 2,500 words. A person who has never seen LabFlow understands the problem, the solution and the risks after one reading</td></tr>
    <tr><td><code>adr/</code></td><td>Three ADRs: the three decisions that would be the most expensive to undo. Each names two rejected options and a number that reopens it</td></tr>
    <tr><td><code>measurements.md</code></td><td>The table from 13.3, with the machine, versions and date. Raw results next to it</td></tr>
    <tr><td><code>diagrams/</code></td><td>Two drawings: who uses the system, and which parts run. Readable when printed in black and white</td></tr>
    <tr><td><code>review-log.md</code></td><td>Every comment you received, how serious it was and what you did about it</td></tr>
  </tbody>
</table>

<p>For the size and tone of a finished document, read the EduHive example in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> and the FleetGrid audit in <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5</a>.</p>

<h3>2. Does it agree with itself?</h3>

<p>Reviewers love contradictions, because they are easy to find and hard to explain away. Search for them before they do. Print the package and check with a pen:</p>

<ul>
  <li>Every number that appears in two files is the same in both, with the same unit.</li>
  <li>Every box on the drawing appears in the text, and the other way round.</li>
  <li>Every promise from 13.1 has either a measurement or the words &quot;not tested yet&quot;.</li>
  <li>Every REDESIGN from 13.3 really changed the design, and an ADR explains it.</li>
  <li>Each number is marked: assumed, calculated or measured.</li>
</ul>

<h3>3. A review with three hats</h3>

<p>Ask three people for 30 minutes and give each of them one role. One person can wear all three hats, one after the other. Send the document a day before. The author mostly listens and writes.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The operator</div><div class="lz-nsub">&quot;It is 3 in the morning and an alarm rings. What do I look at first? How do I go back to yesterday&#39;s version? Which part can I switch off?&quot;</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The attacker</div><div class="lz-nsub">&quot;I am a student at university A. How do I get to see something from university B? How do I run up your AI bill? How do I book all the rooms?&quot;</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The one who pays</div><div class="lz-nsub">&quot;What does it cost if use doubles? What would be cheaper? Which part do we not need this year?&quot;</div></div></div>
</div>

<p>Sort every comment into one of three levels before you discuss it. That keeps the meeting short:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Blocker</span><span class="v">Data can be lost, leak or be wrong, or a promise cannot be kept. The design does not pass until this is solved.</span></div>
  <div class="kv"><span class="k">Major</span><span class="v">It will hurt later. Fix it now, or write down why it can wait and until when.</span></div>
  <div class="kv"><span class="k">Nit</span><span class="v">A matter of taste or a typo. Fix it if it takes a minute.</span></div>
</div>

<p>&quot;I had not thought of that, I will check and write it into the log&quot; is a good answer in a review. Defending a mistake for ten minutes is not.</p>

<h3>4. Answering a hard question: A-N-T-R</h3>

<p>When someone asks &quot;why did you do it this way?&quot;, most people start telling the whole story. Four short steps work better:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">A</span><span class="lz-t">Answer</span><span class="lz-d">One sentence that answers the question. No introduction.</span></div>
  <div class="lz-step"><span class="lz-k">N</span><span class="lz-t">Number</span><span class="lz-d">The number behind it, and whether it was assumed, calculated or measured.</span></div>
  <div class="lz-step"><span class="lz-k">T</span><span class="lz-t">Trade-off</span><span class="lz-d">What you gave up, and which option you rejected.</span></div>
  <div class="lz-step"><span class="lz-k">R</span><span class="lz-t">Revisit</span><span class="lz-d">When you would decide differently.</span></div>
</div>

<p>An example from another system, the city libraries of Lesson 13.1. <em>&quot;Why does every sensor message become its own row?&quot;</em></p>

<blockquote><p><strong>(A)</strong> Because it is the simplest option and it is fast enough. <strong>(N)</strong> We calculated 20 messages per second. With 5 milliseconds for each write, that keeps a tenth of one connection busy. <strong>(T)</strong> We give up the smaller storage we would get from writing in groups. <strong>(R)</strong> If we ever have a hundred times as many sensors, we will measure again and then write in groups.</p></blockquote>

<p>That takes about 25 seconds. Notice that the speaker says &quot;calculated&quot;, not &quot;measured&quot;.</p>

<h3>5. Honesty is part of the grade</h3>

<ul>
  <li>Say what you built and what you only designed. &quot;I built booking and sensor intake. The AI part exists only on paper.&quot;</li>
  <li>Say where you measured. A result from a laptop is a result from a laptop.</li>
  <li>LabFlow with 50 universities is an exercise. Never present it as a system with real customers, in a CV or in an interview.</li>
  <li>Did a team or an AI assistant help you? Say which part was yours, and be able to explain all of it.</li>
  <li>When you do not know: &quot;I have not used it in practice. This is how I would find out.&quot; Then give a first step.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap: learning answers by heart.</strong> It sounds fluent until somebody asks &quot;and what if it is ten times more?&quot;. Learn your numbers and your reasons instead. The sentences will come on their own.</p></div>

<h3>6. The presentation and plan B</h3>

<p>Plan 15 minutes of talking and 10 to 15 minutes of questions. You decide the order. Make sure these things happen: the problem in one sentence, three numbers that shaped the design, one drawing, one live moment, one thing that went wrong and what you changed.</p>

<ul>
  <li>Show one thing live, the shorter the better. Two people booking the same room says more than a tour of the user interface.</li>
  <li>Record that same moment on video beforehand. If the live version does not work within 20 seconds, say so and start the video. Do not search for the bug in front of everybody.</li>
  <li>Say that it is a recording and when you made it.</li>
  <li>Practise twice with a clock. The first time always takes too long.</li>
</ul>

<h3>7. Questions to practise</h3>

<p>There are no model answers here, on purpose. For each question write your A-N-T-R in four short notes, not in full sentences.</p>

<ol>
  <li>Two students press &quot;Book&quot; in the same millisecond. Show me the exact place where one of them loses.</li>
  <li>The power comes back in ten universities at the same moment. What happens in the first minute?</li>
  <li>How do you prove that university A cannot see data of university B?</li>
  <li>Why this many services, and not one more or one fewer?</li>
  <li>Which part of your estimate was wrong, and what did you learn from it?</li>
  <li>Your AI provider triples the price tomorrow. What do you do this week?</li>
  <li>You have to save half of the budget. What goes first?</li>
  <li>What would you do differently if you started again today?</li>
</ol>

<h3>Hints, one step at a time</h3>

<p>Write your own version first. Open one hint at a time, and only when you are stuck.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Choose the three ADRs by asking: what would cost more than a week to undo?</li>
  <li>Write the summary of the design doc last. By then you know what matters.</li>
  <li>For each section, imagine the reviewer who likes it least. Which sentence will this person underline?</li>
  <li>The best story in a defence is usually something that failed in 13.3 and that you repaired.</li>
</ul>
</details>
<details><summary><strong>Hint 2 of 3 — finished examples to compare with</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>: a complete design doc for a fictional platform, with failure table and rejected options.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>: complete ADRs and how one replaces another.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>: six groups of questions reviewers ask, with weak and strong answers.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5</a>: CraftPay, how to argue about money and exactness.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-11-2-slide-demo-plan-b">Solo project 11.2</a>: slides, demo and plan B.</li>
</ul>
</details>
<details><summary><strong>Hint 3 of 3 — blank frame to fill in</strong></summary>
<p>Frames for the design doc, one ADR and the review log. The headings are a proposal, you may change them.</p>
<pre><code class="language-text"># design-doc.md
Status: draft | in review | accepted      Author:        Date:
1. Summary (5 sentences, written last)
2. Problem, users, what is NOT included
3. Numbers (assumed / calculated / measured, marked for each one)
4. Design: drawing, parts, three stories
5. What can fail, and what the user sees then
6. Options I rejected, and why
7. Rollout, and how to go back
8. Open questions I want help with

# adr/00X-short-title.md
Context: which situation and which number forced a decision?
Decision: one sentence, active voice
Rejected: option 1, because ... / option 2, because ...
Consequences: good ... / bad ... / what we now have to do
Look again when: a number we can measure

# review-log.md
| Who (hat) | Comment | Blocker / Major / Nit | What I did | Where to see it |
|-----------|---------|-----------------------|------------|-----------------|</code></pre>
</details>

<h3>📏 Final grade</h3>

<table>
  <thead><tr><th>What is checked</th><th>Points</th><th>Full marks when</th></tr></thead>
  <tbody>
    <tr><td>Problem and numbers</td><td>20</td><td>Clear limits, every number marked as assumed, calculated or measured</td></tr>
    <tr><td>Design</td><td>25</td><td>Every part has a reason, the three stories hold, the failure table is complete</td></tr>
    <tr><td>Evidence</td><td>20</td><td>The slice runs, the measurements can be repeated, and at least one thing was changed because of them</td></tr>
    <tr><td>Decisions</td><td>15</td><td>Three ADRs with real alternatives and a measurable trigger</td></tr>
    <tr><td>Review</td><td>10</td><td>All three hats, no open Blocker, every Major answered</td></tr>
    <tr><td>Defence</td><td>10</td><td>Short, honest answers, including &quot;I do not know&quot; where it is true</td></tr>
  </tbody>
</table>

<p>Passing needs 70 points <em>and</em> no open Blocker. A design that can double-book or leak data does not pass with any number of points.</p>

<h3>Common mistakes</h3>

<ul>
  <li>A 40-page document. Nobody reads it, so nobody finds the mistake on page 31.</li>
  <li>Rejected options that were never serious. Reviewers notice a straw man.</li>
  <li>Presenting a design without a single weak point. Name the weakest part yourself, before others do.</li>
  <li>Naming a technology as the reason: &quot;because Redis is fast&quot;. The reason is your number.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>

<ol>
  <li>Go through the five checks in section 2 and mark every contradiction.</li>
  <li>Choose three questions from section 7. Answer aloud, 30 seconds each, and record yourself.</li>
  <li>Listen to it. Did the first sentence answer the question? Did you say where the number came from?</li>
</ol>

<p><strong>Done when:</strong> the package has all five files, the review log has no open Blocker, you can answer all eight questions with your own numbers, and a friend can repeat your main idea in two sentences.</p>

<h3>🗂 Key terms</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Design doc</span><span class="v">A short document that explains a problem, a solution, its risks and the rejected options.</span></div>
  <div class="kv"><span class="k">ADR</span><span class="v">One page about one decision and its reasons.</span></div>
  <div class="kv"><span class="k">A-N-T-R</span><span class="v">Answer, Number, Trade-off, Revisit: an order for short answers used in this course.</span></div>
  <div class="kv"><span class="k">Blocker / Major / Nit</span><span class="v">Three levels of review comments, from &quot;must be solved&quot; to &quot;matter of taste&quot;.</span></div>
  <div class="kv"><span class="k">Plan B</span><span class="v">A recording or another path when the live demo fails.</span></div>
</div>

<h3>📌 Summary</h3>

<ul>
  <li>Numbers, design, decisions and measurements belong in one package that does not contradict itself.</li>
  <li>Let an operator, an attacker and a payer look at it before the real audience does.</li>
  <li>Answer first, then number, trade-off and the moment you would decide differently.</li>
  <li>Say what is built, what is designed and what you do not know.</li>
  <li>That was the last lesson. You started with estimating one website, and now you can design a system, test a part of it and stand up for it. Well done!</li>
</ul>

<a class="link-card" href="https://google.github.io/eng-practices/review/reviewer/comments.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Engineering Practices: writing review comments</span><span class="lc-sub">How to mark how serious a comment is, and how to stay kind.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering</span><span class="lc-sub">Free book. Useful for the questions of the operator.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 model</span><span class="lc-sub">For the two drawings in your package.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.4 · Dự án cuối khoá: LabFlow AI ở quy mô lớn</span>
<h2>Gom thành một bộ hồ sơ, để người khác soi, rồi bảo vệ nó</h2>
<p class="lead">Bạn đã có con số (<a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">13.1</a>), kiến trúc (<a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">13.2</a>) và số đo (<a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">13.3</a>). Ở bài cuối này, chúng trở thành một design doc và ba ADR. Sau đó bạn nhờ bạn bè soi, sửa những gì họ tìm ra, và tập trả lời câu hỏi khó một cách bình tĩnh, trung thực.</p>

<div class="callout ok"><p><strong>Bài này cho bạn:</strong> bộ hồ sơ phải có gì, người review sẽ đọc nó ra sao, một cách trả lời câu hỏi, danh sách câu hỏi để tập và bảng chấm cuối cùng. Tài liệu và câu trả lời về LabFlow là của bạn. Kịch bản do người khác viết sẽ vỡ ngay ở câu hỏi vặn đầu tiên.</p></div>

<div class="callout ok"><p>↪ Ôn lại nếu cần: <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Design doc</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADR</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Review thiết kế</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Agile 4.3 (nhận góp ý)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Luyện phỏng vấn 7.3</a>.</p></div>

<h3>1. Bộ hồ sơ</h3>

<p>Hãy nghĩ tới lúc bàn giao một căn nhà. Người mua không cần cuốn sổ nháp của bạn. Họ cần bản vẽ, giấy tờ của các quyết định quan trọng và biên bản kiểm tra, và cả ba phải khớp nhau. Bộ hồ sơ của bạn cũng có những phần đó:</p>

<table>
  <thead><tr><th>Tệp</th><th>Yêu cầu</th></tr></thead>
  <tbody>
    <tr><td><code>design-doc.md</code></td><td>Tối đa 2.500 từ. Người chưa từng thấy LabFlow đọc một lần là hiểu vấn đề, cách giải và rủi ro</td></tr>
    <tr><td><code>adr/</code></td><td>Ba ADR: ba quyết định mà đảo ngược sẽ tốn kém nhất. Mỗi cái nêu hai phương án đã loại và con số khiến phải xét lại</td></tr>
    <tr><td><code>measurements.md</code></td><td>Bảng ở 13.3, kèm máy đo, phiên bản và ngày. Kết quả thô để bên cạnh</td></tr>
    <tr><td><code>diagrams/</code></td><td>Hai sơ đồ: ai dùng hệ thống, và những phần nào đang chạy. In đen trắng vẫn đọc được</td></tr>
    <tr><td><code>review-log.md</code></td><td>Mọi góp ý bạn nhận được, mức nghiêm trọng và bạn đã làm gì với nó</td></tr>
  </tbody>
</table>

<p>Muốn biết độ dài và giọng văn của một tài liệu hoàn chỉnh, đọc ví dụ EduHive ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> và phần kiểm FleetGrid ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5</a>.</p>

<h3>2. Nó có tự mâu thuẫn không?</h3>

<p>Người review rất thích chỗ mâu thuẫn, vì dễ tìm mà khó chống chế. Hãy tìm trước họ. In bộ hồ sơ ra và cầm bút kiểm:</p>

<ul>
  <li>Con số nào xuất hiện ở hai tệp thì phải giống nhau, cùng đơn vị.</li>
  <li>Hộp nào trên sơ đồ cũng có trong phần chữ, và ngược lại.</li>
  <li>Lời hứa nào ở 13.1 cũng có số đo, hoặc có dòng chữ &quot;chưa kiểm&quot;.</li>
  <li>Mục REDESIGN nào ở 13.3 cũng đã thật sự làm đổi thiết kế, và có ADR giải thích.</li>
  <li>Mỗi con số được đánh dấu: giả định, tính ra hay đo được.</li>
</ul>

<h3>3. Buổi review với ba chiếc mũ</h3>

<p>Nhờ ba người, mỗi người 30 phút và một vai. Một người cũng có thể đội lần lượt cả ba mũ. Gửi tài liệu trước một ngày. Tác giả chủ yếu nghe và ghi.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Người vận hành</div><div class="lz-nsub">&quot;3 giờ sáng, chuông báo động reo. Tôi nhìn vào đâu trước? Quay về bản hôm qua bằng cách nào? Tắt được phần nào?&quot;</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ tấn công</div><div class="lz-nsub">&quot;Tôi là sinh viên trường A. Làm sao để xem được thứ của trường B? Làm sao để hoá đơn AI của bạn tăng vọt? Làm sao để chiếm hết phòng?&quot;</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Người trả tiền</div><div class="lz-nsub">&quot;Lượng dùng tăng gấp đôi thì tốn bao nhiêu? Cách nào rẻ hơn? Năm nay chưa cần phần nào?&quot;</div></div></div>
</div>

<p>Xếp mỗi góp ý vào một trong ba mức trước khi bàn. Buổi họp nhờ vậy ngắn lại:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Blocker</span><span class="v">Có thể mất, lộ hoặc sai dữ liệu, hoặc không giữ được lời hứa. Chưa giải quyết thì thiết kế chưa qua.</span></div>
  <div class="kv"><span class="k">Major</span><span class="v">Về sau sẽ đau. Sửa ngay, hoặc ghi rõ vì sao để sau được và tới khi nào.</span></div>
  <div class="kv"><span class="k">Nit</span><span class="v">Chuyện sở thích hoặc lỗi chính tả. Mất một phút thì sửa luôn.</span></div>
</div>

<p>&quot;Tôi chưa nghĩ tới điều đó, tôi sẽ kiểm và ghi vào nhật ký&quot; là một câu trả lời tốt trong buổi review. Cố bảo vệ một chỗ sai suốt mười phút thì không.</p>

<h3>4. Trả lời một câu hỏi khó: A-N-T-R</h3>

<p>Khi có người hỏi &quot;sao bạn làm thế này?&quot;, đa số bắt đầu kể từ đầu tới cuối. Bốn bước ngắn sau tốt hơn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">A</span><span class="lz-t">Answer</span><span class="lz-d">Một câu trả lời thẳng câu hỏi. Không mào đầu.</span></div>
  <div class="lz-step"><span class="lz-k">N</span><span class="lz-t">Number</span><span class="lz-d">Con số đứng sau, và nói rõ là giả định, tính ra hay đo được.</span></div>
  <div class="lz-step"><span class="lz-k">T</span><span class="lz-t">Trade-off</span><span class="lz-d">Bạn đã chấp nhận mất gì, và loại phương án nào.</span></div>
  <div class="lz-step"><span class="lz-k">R</span><span class="lz-t">Revisit</span><span class="lz-d">Khi nào bạn sẽ quyết định khác đi.</span></div>
</div>

<p>Ví dụ ở một hệ thống khác, các thư viện thành phố trong Bài 13.1. <em>&quot;Sao mỗi gói tin cảm biến lại ghi thành một dòng riêng?&quot;</em></p>

<blockquote><p><strong>(A)</strong> Vì đó là cách đơn giản nhất và đủ nhanh. <strong>(N)</strong> Chúng tôi tính ra 20 gói mỗi giây. Mỗi lần ghi 5 mili giây thì chỉ bận một phần mười kết nối. <strong>(T)</strong> Đổi lại, chúng tôi không có được phần dung lượng tiết kiệm nhờ ghi theo lô. <strong>(R)</strong> Nếu một ngày số cảm biến tăng gấp trăm lần, chúng tôi sẽ đo lại rồi chuyển sang ghi theo lô.</p></blockquote>

<p>Câu này mất khoảng 25 giây. Để ý người nói dùng từ &quot;tính ra&quot;, không nói &quot;đo được&quot;.</p>

<h3>5. Trung thực cũng được chấm điểm</h3>

<ul>
  <li>Nói rõ cái gì đã dựng, cái gì mới thiết kế. &quot;Tôi đã dựng phần đặt phòng và nhận cảm biến. Phần AI mới chỉ có trên giấy.&quot;</li>
  <li>Nói rõ đo ở đâu. Kết quả trên laptop là kết quả trên laptop.</li>
  <li>LabFlow với 50 trường là bài tập. Đừng bao giờ giới thiệu nó như hệ thống có khách hàng thật, dù trong CV hay lúc phỏng vấn.</li>
  <li>Có nhóm hoặc trợ lý AI giúp bạn? Nói rõ phần nào là của bạn, và phải giải thích được toàn bộ.</li>
  <li>Khi không biết: &quot;Tôi chưa dùng nó trong thực tế. Tôi sẽ tìm hiểu bằng cách này.&quot; Rồi nêu bước đầu tiên.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy: học thuộc câu trả lời.</strong> Nghe rất trôi chảy cho tới khi có người hỏi &quot;thế nếu gấp mười lần thì sao?&quot;. Hãy nhớ con số và lý do của bạn. Câu chữ sẽ tự tới.</p></div>

<h3>6. Buổi trình bày và phương án B</h3>

<p>Tính 15 phút trình bày và 10 tới 15 phút hỏi đáp. Thứ tự do bạn quyết. Miễn là có đủ: vấn đề trong một câu, ba con số đã định hình thiết kế, một sơ đồ, một lần chạy thật trước mặt mọi người, một chuyện đã hỏng và bạn đã sửa gì.</p>

<ul>
  <li>Chỉ chạy thật một thứ, càng ngắn càng tốt. Hai người cùng đặt một phòng nói được nhiều hơn một vòng đi dạo qua giao diện.</li>
  <li>Quay sẵn video đúng khoảnh khắc đó. Nếu 20 giây mà bản thật chưa chạy, nói rõ và mở video. Đừng ngồi tìm lỗi trước mặt mọi người.</li>
  <li>Nói rõ đó là bản ghi và ghi lúc nào.</li>
  <li>Tập hai lần có bấm giờ. Lần đầu lúc nào cũng lố giờ.</li>
</ul>

<h3>7. Câu hỏi để tập</h3>

<p>Phần này cố ý không có câu trả lời mẫu. Với mỗi câu, ghi A-N-T-R thành bốn gạch đầu dòng ngắn, đừng viết thành câu hoàn chỉnh.</p>

<ol>
  <li>Hai sinh viên bấm &quot;Đặt&quot; trong cùng một mili giây. Chỉ cho tôi đúng chỗ một người bị từ chối.</li>
  <li>Mười trường có điện lại cùng lúc. Phút đầu tiên chuyện gì xảy ra?</li>
  <li>Bạn chứng minh trường A không xem được dữ liệu của trường B bằng cách nào?</li>
  <li>Vì sao đúng bằng này dịch vụ, không hơn không kém?</li>
  <li>Phần nào trong ước lượng của bạn đã sai, và bạn học được gì?</li>
  <li>Ngày mai nhà cung cấp AI tăng giá gấp ba. Tuần này bạn làm gì?</li>
  <li>Bạn phải cắt nửa ngân sách. Cắt gì trước?</li>
  <li>Nếu hôm nay làm lại từ đầu, bạn sẽ làm khác điều gì?</li>
</ol>

<h3>Gợi ý từng nấc</h3>

<p>Hãy tự viết bản của bạn trước. Kẹt ở đâu thì mở từng nấc một.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Chọn ba ADR bằng cách hỏi: cái gì mà đảo ngược sẽ mất hơn một tuần?</li>
  <li>Viết phần tóm tắt của design doc sau cùng. Lúc đó bạn mới biết điều gì quan trọng.</li>
  <li>Với mỗi mục, hình dung người review khó tính nhất với nó. Người đó sẽ gạch chân câu nào?</li>
  <li>Câu chuyện hay nhất lúc bảo vệ thường là thứ đã hỏng ở 13.3 và bạn đã sửa được.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 2/3 — ví dụ làm trọn vẹn để đối chiếu</strong></summary>
<ul>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>: một design doc hoàn chỉnh của một nền tảng hư cấu, có bảng hỏng hóc và phương án đã loại.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>: các ADR hoàn chỉnh và cách một ADR thay thế ADR khác.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>: sáu nhóm câu hỏi người review hay hỏi, kèm câu trả lời yếu và mạnh.</li>
  <li><a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5</a>: CraftPay, cách lập luận về tiền và độ chính xác.</li>
  <li><a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-11-2-slide-demo-plan-b">Dự án một mình 5 vai 11.2</a>: slide, demo và phương án B.</li>
</ul>
</details>
<details><summary><strong>Gợi ý nấc 3/3 — khung trống để điền</strong></summary>
<p>Khung cho design doc, một ADR và nhật ký review. Các đề mục chỉ là đề xuất, bạn đổi được.</p>
<pre><code class="language-text"># design-doc.md
Trạng thái: nháp | đang review | đã duyệt      Tác giả:        Ngày:
1. Tóm tắt (5 câu, viết sau cùng)
2. Vấn đề, người dùng, những gì KHÔNG làm
3. Con số (đánh dấu từng số: giả định / tính ra / đo được)
4. Thiết kế: sơ đồ, các phần, ba câu chuyện
5. Cái gì có thể hỏng, khi đó người dùng thấy gì
6. Phương án tôi đã loại, và vì sao
7. Cách đưa lên, và cách quay về
8. Câu hỏi còn mở, tôi cần giúp

# adr/00X-ten-ngan.md
Bối cảnh: tình huống nào, con số nào buộc phải quyết định?
Quyết định: một câu, nói thẳng
Đã loại: phương án 1, vì ... / phương án 2, vì ...
Hệ quả: được ... / mất ... / từ nay phải làm thêm gì
Xem lại khi: một con số đo được

# review-log.md
| Ai (mũ nào) | Góp ý | Blocker / Major / Nit | Tôi đã làm gì | Xem ở đâu |
|-------------|-------|-----------------------|---------------|-----------|</code></pre>
</details>

<h3>📏 Bảng chấm cuối cùng</h3>

<table>
  <thead><tr><th>Kiểm gì</th><th>Điểm</th><th>Đạt trọn khi</th></tr></thead>
  <tbody>
    <tr><td>Vấn đề và con số</td><td>20</td><td>Ranh giới rõ, số nào cũng ghi là giả định, tính ra hay đo được</td></tr>
    <tr><td>Thiết kế</td><td>25</td><td>Phần nào cũng có lý do, ba câu chuyện đứng vững, bảng hỏng hóc đầy đủ</td></tr>
    <tr><td>Bằng chứng</td><td>20</td><td>Lát cắt chạy được, đo lại được, và có ít nhất một thứ đã đổi nhờ số đo</td></tr>
    <tr><td>Quyết định</td><td>15</td><td>Ba ADR có phương án thay thế thật và ngưỡng đo được</td></tr>
    <tr><td>Review</td><td>10</td><td>Đủ ba mũ, không còn Blocker, Major nào cũng đã được trả lời</td></tr>
    <tr><td>Bảo vệ</td><td>10</td><td>Trả lời ngắn, thật, kể cả &quot;tôi không biết&quot; khi đúng là vậy</td></tr>
  </tbody>
</table>

<p>Đạt khi từ 70 điểm <em>và</em> không còn Blocker. Một thiết kế còn để đặt trùng hoặc lộ dữ liệu thì bao nhiêu điểm cũng không đạt.</p>

<h3>Lỗi hay gặp</h3>

<ul>
  <li>Tài liệu 40 trang. Không ai đọc, nên cũng không ai tìm ra lỗi ở trang 31.</li>
  <li>Phương án bị loại chỉ dựng lên cho có. Người review nhận ra ngay.</li>
  <li>Trình bày một thiết kế không có điểm yếu nào. Hãy tự nêu phần yếu nhất trước khi người khác nêu.</li>
  <li>Lấy tên công nghệ làm lý do: &quot;vì Redis nhanh&quot;. Lý do phải là con số của bạn.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>

<ol>
  <li>Làm năm phép kiểm ở mục 2 và đánh dấu mọi chỗ mâu thuẫn.</li>
  <li>Chọn ba câu ở mục 7. Trả lời thành tiếng, mỗi câu 30 giây, và tự ghi âm.</li>
  <li>Nghe lại. Câu đầu tiên đã trả lời đúng câu hỏi chưa? Bạn có nói con số ở đâu ra không?</li>
</ol>

<p><strong>Đạt khi:</strong> bộ hồ sơ đủ năm tệp, nhật ký review không còn Blocker, bạn trả lời được cả tám câu bằng con số của mình, và một người bạn nhắc lại được ý chính của bạn trong hai câu.</p>

<h3>🗂 Thuật ngữ chính</h3>

<div class="kv-grid">
  <div class="kv"><span class="k">Design doc</span><span class="v">Tài liệu ngắn giải thích vấn đề, cách giải, rủi ro và các phương án đã loại.</span></div>
  <div class="kv"><span class="k">ADR</span><span class="v">Một trang về một quyết định và lý do của nó.</span></div>
  <div class="kv"><span class="k">A-N-T-R</span><span class="v">Answer, Number, Trade-off, Revisit: thứ tự trả lời ngắn gọn dùng trong khoá này.</span></div>
  <div class="kv"><span class="k">Blocker / Major / Nit</span><span class="v">Ba mức góp ý, từ &quot;phải giải quyết&quot; tới &quot;chuyện sở thích&quot;.</span></div>
  <div class="kv"><span class="k">Phương án B</span><span class="v">Bản ghi hoặc đường khác khi chạy thật bị hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>

<ul>
  <li>Con số, thiết kế, quyết định và số đo nằm trong một bộ hồ sơ không tự mâu thuẫn.</li>
  <li>Để người vận hành, kẻ tấn công và người trả tiền soi trước khi khán giả thật nhìn vào.</li>
  <li>Trả lời trước, rồi tới con số, đánh đổi và lúc bạn sẽ quyết khác.</li>
  <li>Nói rõ cái gì đã dựng, cái gì mới thiết kế, cái gì bạn chưa biết.</li>
  <li>Đây là bài cuối cùng. Bạn bắt đầu bằng việc ước lượng một trang web, và giờ bạn thiết kế được một hệ thống, thử được một phần của nó và đứng ra bảo vệ nó. Làm tốt lắm!</li>
</ul>

<a class="link-card" href="https://google.github.io/eng-practices/review/reviewer/comments.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Engineering Practices: viết góp ý review</span><span class="lc-sub">Cách ghi mức nghiêm trọng của góp ý mà vẫn tử tế.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering</span><span class="lc-sub">Sách miễn phí. Có ích cho các câu hỏi của người vận hành.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4</span><span class="lc-sub">Cho hai sơ đồ trong bộ hồ sơ.</span></span>
</a>
</div>
`,
    },
  ],
};
