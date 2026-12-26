/** FER202 · bài 0.2, 0.3, 0.4 (Vite hay CRA), tổng kết, trang PE và FE: phần bổ sung 26/12/2026. */
import { bi } from './_slides.mjs';

const K = '/courses/front-end-web-development-with-react/learn?lessonSlug=';
const bai = (slug, chu) => `<a href="${K}${slug}">${chu}</a>`;

const VITE_CRA = [
  bi(
    `<h3 id="vite-cra">Vite or Create React App: which one, and when</h3>
<p>Both make the same thing: a React project with a development server. The React code inside is <b>the same</b>. What differs is the commands, some file names and the names of environment variables.</p>
<ul>
<li><b>Create React App (CRA)</b> is what the slides, many exam papers and the LabFlow project use. The React team stopped recommending it for new projects in February 2025, but old projects still run.</li>
<li><b>Vite</b> is what most new projects use. The project milestones of this course use it too.</li>
</ul>
<p><b>Rule:</b> if somebody <b>gives</b> you a project (exam, lab, LabFlow, a team), keep the tool it already has. Open <code>package.json</code>: <code>react-scripts</code> means CRA, <code>vite</code> means Vite. If you <b>create</b> the project yourself and nobody asked for CRA, use Vite.</p>`,
    `<h3 id="vite-cra">Vite hay Create React App: dùng cái nào, khi nào</h3>
<p>Cả hai làm cùng một việc: tạo dự án React có máy chủ phát triển. Mã React bên trong <b>giống nhau</b>. Khác ở lệnh, vài tên file và tên biến môi trường.</p>
<ul>
<li><b>Create React App (CRA)</b> là thứ slide, nhiều đề thi và dự án LabFlow đang dùng. Nhóm React đã thôi khuyên dùng nó cho dự án mới từ tháng 2/2025, nhưng dự án cũ vẫn chạy.</li>
<li><b>Vite</b> là thứ đa số dự án mới dùng. Các mốc dự án của khoá này cũng dùng Vite.</li>
</ul>
<p><b>Quy tắc:</b> nếu người khác <b>đưa</b> cho bạn dự án (đề thi, lab, LabFlow, nhóm), hãy giữ công cụ nó đang có. Mở <code>package.json</code>: thấy <code>react-scripts</code> là CRA, thấy <code>vite</code> là Vite. Nếu bạn <b>tự tạo</b> dự án và không ai yêu cầu CRA, hãy dùng Vite.</p>`,
  ),
  bi(
    `<table><thead><tr><th></th><th>Vite</th><th>Create React App</th></tr></thead><tbody>
<tr><td>Create</td><td><code>npm create vite@latest my-app -- --template react</code></td><td><code>npx create-react-app my-app</code></td></tr>
<tr><td>First install</td><td><code>npm install</code> (you run it)</td><td>done by the generator</td></tr>
<tr><td>Run while coding</td><td><code>npm run dev</code></td><td><code>npm start</code></td></tr>
<tr><td>Address</td><td><code>http://localhost:5173</code></td><td><code>http://localhost:3000</code></td></tr>
<tr><td>Build</td><td><code>npm run build</code>, result in <code>dist/</code></td><td><code>npm run build</code>, result in <code>build/</code></td></tr>
<tr><td>Look at the build</td><td><code>npm run preview</code></td><td><code>npx serve -s build</code></td></tr>
<tr><td>Test</td><td>add Vitest yourself</td><td><code>npm test</code> (Jest is included)</td></tr>
<tr><td>HTML page</td><td><code>index.html</code> in the root</td><td><code>public/index.html</code></td></tr>
<tr><td>First file to run</td><td><code>src/main.jsx</code></td><td><code>src/index.js</code></td></tr>
<tr><td>Files with JSX</td><td>must end in <code>.jsx</code></td><td><code>.js</code> or <code>.jsx</code></td></tr>
<tr><td>Variable in <code>.env</code></td><td><code>VITE_API_URL=…</code></td><td><code>REACT_APP_API_URL=…</code></td></tr>
<tr><td>Read it in code</td><td><code>import.meta.env.VITE_API_URL</code></td><td><code>process.env.REACT_APP_API_URL</code></td></tr>
<tr><td>Development or production?</td><td><code>import.meta.env.MODE</code></td><td><code>process.env.NODE_ENV</code></td></tr>
</tbody></table>`,
    `<table><thead><tr><th></th><th>Vite</th><th>Create React App</th></tr></thead><tbody>
<tr><td>Tạo dự án</td><td><code>npm create vite@latest my-app -- --template react</code></td><td><code>npx create-react-app my-app</code></td></tr>
<tr><td>Cài gói lần đầu</td><td><code>npm install</code> (bạn tự chạy)</td><td>trình tạo làm sẵn</td></tr>
<tr><td>Chạy khi viết mã</td><td><code>npm run dev</code></td><td><code>npm start</code></td></tr>
<tr><td>Địa chỉ</td><td><code>http://localhost:5173</code></td><td><code>http://localhost:3000</code></td></tr>
<tr><td>Build</td><td><code>npm run build</code>, kết quả ở <code>dist/</code></td><td><code>npm run build</code>, kết quả ở <code>build/</code></td></tr>
<tr><td>Xem thử bản build</td><td><code>npm run preview</code></td><td><code>npx serve -s build</code></td></tr>
<tr><td>Kiểm thử</td><td>tự thêm Vitest</td><td><code>npm test</code> (có sẵn Jest)</td></tr>
<tr><td>Trang HTML</td><td><code>index.html</code> ở gốc</td><td><code>public/index.html</code></td></tr>
<tr><td>File chạy đầu tiên</td><td><code>src/main.jsx</code></td><td><code>src/index.js</code></td></tr>
<tr><td>File chứa JSX</td><td>phải có đuôi <code>.jsx</code></td><td><code>.js</code> hoặc <code>.jsx</code></td></tr>
<tr><td>Biến trong <code>.env</code></td><td><code>VITE_API_URL=…</code></td><td><code>REACT_APP_API_URL=…</code></td></tr>
<tr><td>Đọc trong mã</td><td><code>import.meta.env.VITE_API_URL</code></td><td><code>process.env.REACT_APP_API_URL</code></td></tr>
<tr><td>Đang phát triển hay đã build?</td><td><code>import.meta.env.MODE</code></td><td><code>process.env.NODE_ENV</code></td></tr>
</tbody></table>`,
  ),
  bi(
    `<p><b>Three things to know about <code>.env</code>.</b> Put the file in the root of the project, next to <code>package.json</code>. Restart the server after every change. A name without the prefix is not passed on: in a real Vite 8.3.4 build, <code>API_URL</code> came out as <code>undefined</code> while <code>VITE_API_URL</code> was there. The value is copied into the JavaScript that every visitor downloads, so never put a password in it.</p>
<p><b>React 18 or 19?</b> Both generators install React 19 today, and this course follows React 18. After creating the project run <code>npm i react@18 react-dom@18</code>. Everything in Chapters 1 to 12 works the same; the main visible difference is that React 19 ignores <code>propTypes</code> (Exercise 19).</p>
<div class="pitfall"><b>Moving an exercise from CRA to Vite.</b> Rename each file with JSX from <code>.js</code> to <code>.jsx</code>. If you forget, Vite stops with <code>Unexpected JSX expression</code> and <code>JSX syntax is disabled</code>. Then change the prefix in <code>.env</code> and the way it is read.</div>`,
    `<p><b>Ba điều cần biết về <code>.env</code>.</b> Đặt file ở gốc dự án, cạnh <code>package.json</code>. Sửa xong phải khởi động lại máy chủ. Tên thiếu tiền tố thì không được chuyển vào mã: trong một lần build thật bằng Vite 8.3.4, <code>API_URL</code> ra <code>undefined</code> còn <code>VITE_API_URL</code> thì có. Giá trị bị chép vào file JavaScript mà mọi người xem đều tải về, nên đừng bao giờ để mật khẩu ở đó.</p>
<p><b>React 18 hay 19?</b> Hiện nay cả hai trình tạo đều cài React 19, còn khoá này theo React 18. Tạo dự án xong hãy chạy <code>npm i react@18 react-dom@18</code>. Mọi thứ từ Chương 1 đến 12 chạy như nhau; khác biệt dễ thấy nhất là React 19 bỏ qua <code>propTypes</code> (Exercise 19).</p>
<div class="pitfall"><b>Chuyển bài tập từ CRA sang Vite.</b> Đổi đuôi mỗi file có JSX từ <code>.js</code> sang <code>.jsx</code>. Quên thì Vite dừng với <code>Unexpected JSX expression</code> và <code>JSX syntax is disabled</code>. Sau đó đổi tiền tố trong <code>.env</code> và cách đọc nó.</div>`,
  ),
].join('\n');

export default {
  'fer202-0-4-tai-lieu-cai-dat': VITE_CRA,

  'fer202-1-ex2-first-app': bi(
    `<h3>The same exercise with Vite</h3><p>If you use Vite, the entry file is <code>src/main.jsx</code>, the component is <code>src/App.jsx</code>, you start with <code>npm run dev</code> and open port 5173. The full comparison of commands and variables is in ${bai('fer202-0-4-tai-lieu-cai-dat', 'lesson 0.4')}.</p>`,
    `<h3>Cùng bài này nhưng dùng Vite</h3><p>Nếu dùng Vite thì file khởi động là <code>src/main.jsx</code>, component là <code>src/App.jsx</code>, bạn chạy bằng <code>npm run dev</code> và mở cổng 5173. Bảng so sánh đầy đủ lệnh và biến nằm ở ${bai('fer202-0-4-tai-lieu-cai-dat', 'bài 0.4')}.</p>`,
  ),

  'fer202-0-2-dieu-kien-qua-mon': bi(
    `<h3>What the numbers mean for you</h3>
<p>The course mark is the sum of five parts: Assignment 15%, Labs 20%, Practical Exam 20%, two Progress Tests 15% in total, Final Exam 30%.</p>
<table><thead><tr><th>Part</th><th>Your mark (example)</th><th>Weight</th><th>Gives</th></tr></thead><tbody><tr><td>Assignment</td><td>8</td><td>0.15</td><td>1.20</td></tr><tr><td>Labs</td><td>9</td><td>0.20</td><td>1.80</td></tr><tr><td>Practical Exam</td><td>4</td><td>0.20</td><td>0.80</td></tr><tr><td>Progress Tests</td><td>6</td><td>0.15</td><td>0.90</td></tr><tr><td>Final Exam</td><td>4</td><td>0.30</td><td>1.20</td></tr><tr><td><b>Total</b></td><td></td><td></td><td><b>5.90: pass</b></td></tr></tbody></table>
<p>Now change one number: Final Exam 3.5 instead of 4. The total is still 5.75, above 5, and the result is <b>fail</b>, because the Final Exam has its own minimum of 4. Protect the two minimums first, then improve the average.</p>
<h3>What to do from the first week</h3>
<ol><li>Write the date of every lab in your calendar. Six labs together count as much as the Practical Exam, and you can do them calmly at home.</li><li>After each chapter write one exercise again from an empty file. The Practical Exam gives you 85 minutes and no time to search.</li><li>Keep a list of the errors you met and how you solved them. It is the best revision paper you can own.</li><li>Count your absences. 60 sessions, more than 20% absent means no exam: that is more than 12 sessions.</li></ol>
<p>Rules can change from term to term. If your lecturer or FLM says something different, follow them, not this page.</p>
<h3>Check yourself</h3>
<p>Assignment 7, Labs 8, Practical 6, Progress 5, Final 5: what is the total and is it a pass? <b>Answer:</b> 1.05 + 1.60 + 1.20 + 0.75 + 1.50 = 6.10, and both minimums are met, so pass.</p>`,
    `<h3>Các con số này nghĩa là gì với bạn</h3>
<p>Điểm môn là tổng của năm phần: Assignment 15%, Labs 20%, Practical Exam 20%, hai Progress Test tổng 15%, Final Exam 30%.</p>
<table><thead><tr><th>Phần</th><th>Điểm của bạn (ví dụ)</th><th>Trọng số</th><th>Góp vào</th></tr></thead><tbody><tr><td>Assignment</td><td>8</td><td>0,15</td><td>1,20</td></tr><tr><td>Labs</td><td>9</td><td>0,20</td><td>1,80</td></tr><tr><td>Practical Exam</td><td>4</td><td>0,20</td><td>0,80</td></tr><tr><td>Progress Tests</td><td>6</td><td>0,15</td><td>0,90</td></tr><tr><td>Final Exam</td><td>4</td><td>0,30</td><td>1,20</td></tr><tr><td><b>Tổng</b></td><td></td><td></td><td><b>5,90: qua</b></td></tr></tbody></table>
<p>Giờ đổi một con số: Final Exam 3,5 thay vì 4. Tổng vẫn là 5,75, trên 5, mà kết quả là <b>trượt</b>, vì Final Exam có mức sàn riêng là 4. Hãy giữ chắc hai mức sàn trước, rồi mới nâng trung bình.</p>
<h3>Nên làm gì từ tuần đầu</h3>
<ol><li>Ghi ngày nộp từng lab vào lịch. Sáu lab cộng lại nặng bằng Practical Exam, mà bạn được làm thong thả ở nhà.</li><li>Sau mỗi chương, viết lại một bài thực hành từ file trống. Practical Exam cho 85 phút, không đủ giờ để đi tìm.</li><li>Giữ một danh sách lỗi đã gặp và cách đã sửa. Đó là tờ ôn thi tốt nhất bạn có.</li><li>Đếm số buổi vắng. Môn có 60 buổi, vắng quá 20% là không được thi: tức là quá 12 buổi.</li></ol>
<p>Quy định có thể đổi theo kỳ. Nếu giảng viên hoặc FLM nói khác thì theo họ, đừng theo trang này.</p>
<h3>Tự kiểm</h3>
<p>Assignment 7, Labs 8, Practical 6, Progress 5, Final 5: tổng bao nhiêu và có qua không? <b>Đáp án:</b> 1,05 + 1,60 + 1,20 + 0,75 + 1,50 = 6,10, cả hai mức sàn đều đạt, nên qua.</p>`,
  ),

  'fer202-0-3-chuan-dau-ra': bi(
    `<h3>What each outcome looks like in practice</h3>
<table><thead><tr><th>CLO</th><th>You have it when you can…</th><th>Prove it with</th></tr></thead><tbody>
<tr><td>1, 2</td><td>create a project, run it, and explain what <code>main.jsx</code> or <code>index.js</code> does</td><td>${bai('fer202-1-ex2-first-app', 'Exercise 2')}</td></tr>
<tr><td>3</td><td>turn an array into a list with <code>filter</code> and <code>map</code>, without looking it up</td><td>${bai('fer202-3-ex4-jsx-es6', 'Exercise 4')}</td></tr>
<tr><td>4</td><td>build a page that is one column on a phone and three on a laptop</td><td>${bai('fer202-4-ex6-grid-layout', 'Exercise 6')}, ${bai('fer202-4-ex10-react-bootstrap', 'Exercise 10')}</td></tr>
<tr><td>5</td><td>write a form with error messages and open <code>/users/2</code> directly</td><td>${bai('fer202-4-ex8-form-controls', 'Exercise 8')}, ${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}</td></tr>
<tr><td>6</td><td>explain why three <code>setCount(count + 1)</code> give +1</td><td>${bai('fer202-6-ex18-state-snapshot', 'Exercise 18')}</td></tr>
<tr><td>7</td><td>read, add, change and delete a record through an API and show an error</td><td>${bai('fer202-11-ex27-axios', 'Exercise 27')}</td></tr>
<tr><td>8</td><td>draw the path of one click through action, reducer and store</td><td>${bai('fer202-12-ex24-intro-redux', 'Exercise 24')}</td></tr>
<tr><td>9</td><td>use an AI tool, check its code by running it, and say honestly where you used it</td><td>every lab</td></tr>
</tbody></table>
<h3>A path that fits real life</h3>
<ol><li><b>Weeks 1 and 2:</b> Chapters 1 to 3. If <code>map</code>, <code>filter</code> and spread are not automatic, stay here longer. Everything later stands on them.</li><li><b>Weeks 3 to 5:</b> Chapters 4 to 7. Labs start to look like real pages.</li><li><b>Weeks 6 and 7:</b> Chapter 8. The hardest part of the course; do it slowly.</li><li><b>Weeks 8 and 9:</b> Chapters 9 to 11. After them you can build a complete small application.</li><li><b>Week 10:</b> Chapter 12, then old papers.</li></ol>
<p>On each day: read one lesson, type its code, do one of the "Do it yourself" tasks. Ninety minutes of typing teaches more than three hours of watching.</p>
<h3>About AI tools (CLO9)</h3>
<p>Ask for an explanation or a hint before you ask for the whole answer. Run what you receive, and be able to explain every line you hand in. In the exam there is only you. If your class has rules about AI, follow them and say where you used it.</p>`,
    `<h3>Từng chuẩn trông thế nào khi làm thật</h3>
<table><thead><tr><th>CLO</th><th>Bạn đạt khi làm được…</th><th>Chứng minh bằng</th></tr></thead><tbody>
<tr><td>1, 2</td><td>tạo dự án, chạy nó, và nói được <code>main.jsx</code> hay <code>index.js</code> làm gì</td><td>${bai('fer202-1-ex2-first-app', 'Exercise 2')}</td></tr>
<tr><td>3</td><td>biến một mảng thành danh sách bằng <code>filter</code> và <code>map</code> mà không phải tra</td><td>${bai('fer202-3-ex4-jsx-es6', 'Exercise 4')}</td></tr>
<tr><td>4</td><td>dựng trang một cột trên điện thoại và ba cột trên laptop</td><td>${bai('fer202-4-ex6-grid-layout', 'Exercise 6')}, ${bai('fer202-4-ex10-react-bootstrap', 'Exercise 10')}</td></tr>
<tr><td>5</td><td>viết form có thông báo lỗi và mở thẳng <code>/users/2</code></td><td>${bai('fer202-4-ex8-form-controls', 'Exercise 8')}, ${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}</td></tr>
<tr><td>6</td><td>giải thích vì sao ba lần <code>setCount(count + 1)</code> chỉ cộng 1</td><td>${bai('fer202-6-ex18-state-snapshot', 'Exercise 18')}</td></tr>
<tr><td>7</td><td>đọc, thêm, sửa, xoá một bản ghi qua API và hiện lỗi</td><td>${bai('fer202-11-ex27-axios', 'Exercise 27')}</td></tr>
<tr><td>8</td><td>vẽ đường đi của một cú bấm qua action, reducer và store</td><td>${bai('fer202-12-ex24-intro-redux', 'Exercise 24')}</td></tr>
<tr><td>9</td><td>dùng công cụ AI, kiểm mã nó đưa bằng cách chạy thật, và nói thật mình đã dùng ở đâu</td><td>mọi lab</td></tr>
</tbody></table>
<h3>Một lộ trình vừa sức</h3>
<ol><li><b>Tuần 1 và 2:</b> Chương 1 đến 3. Nếu <code>map</code>, <code>filter</code> và spread chưa thành phản xạ thì ở lại lâu hơn. Mọi phần sau dựa trên chúng.</li><li><b>Tuần 3 đến 5:</b> Chương 4 đến 7. Lab bắt đầu giống trang thật.</li><li><b>Tuần 6 và 7:</b> Chương 8. Phần khó nhất của môn; làm chậm thôi.</li><li><b>Tuần 8 và 9:</b> Chương 9 đến 11. Xong phần này bạn dựng được một ứng dụng nhỏ hoàn chỉnh.</li><li><b>Tuần 10:</b> Chương 12, rồi làm đề cũ.</li></ol>
<p>Mỗi ngày: đọc một bài, tự gõ mã của bài, làm một câu trong phần "Tự làm". Chín mươi phút tự gõ dạy bạn nhiều hơn ba giờ ngồi xem.</p>
<h3>Về công cụ AI (CLO9)</h3>
<p>Hãy xin lời giải thích hoặc gợi ý trước khi xin cả bài giải. Chạy thử thứ bạn nhận được, và phải giải thích được từng dòng bạn nộp. Trong phòng thi chỉ có mình bạn. Nếu lớp có quy định về AI thì làm theo và ghi rõ đã dùng ở đâu.</p>`,
  ),

  'fer202-wrap-up': bi(
    `<h3>Can you really do it? A ten-line test</h3>
<p>Take an empty file for each line. If one takes longer than the time given, go back to that lesson.</p>
<table><thead><tr><th>Task, without notes</th><th>Time</th><th>Lesson</th></tr></thead><tbody>
<tr><td>List with search and delete</td><td>15 min</td><td>${bai('fer202-5-ex11-component-2', 'Exercise 11')}</td></tr>
<tr><td>Form with four fields and error messages</td><td>20 min</td><td>${bai('fer202-4-ex8-form-controls', 'Exercise 8')}</td></tr>
<tr><td>List page and detail page with <code>useParams</code></td><td>15 min</td><td>${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}</td></tr>
<tr><td>Read and delete through json-server, with an error message</td><td>20 min</td><td>${bai('fer202-11-ex27-axios', 'Exercise 27')}</td></tr>
<tr><td>Share a cart with Context or Redux</td><td>25 min</td><td>${bai('fer202-12-ex24-intro-redux', 'Exercise 24')}</td></tr>
</tbody></table>
<h3>The evening before the Practical Exam</h3>
<ol><li>Create a project and run it once, so that you know your computer is ready.</li><li>Check the version of json-server that your papers use (${bai('fer202-11-ex26-json-server', 'Exercise 26')} shows the differences).</li><li>Do one old paper with a clock. Stop at the time limit even if it is not finished, and see where the minutes went.</li><li>Sleep. A tired person does not see a missing bracket.</li></ol>
<h3>What comes after FER202</h3>
<ul><li>A real server for your React app: ${bai('fer202-11-6-json-server-sang-spring', 'lesson 11.6, from json-server to Spring Boot')}.</li><li>Your course project: put it on GitHub with a README that has a picture, the commands to run it and one sentence on what you built. That is what an employer opens first.</li></ul>`,
    `<h3>Bạn làm được thật chưa? Bài thử năm dòng</h3>
<p>Mỗi dòng lấy một file trống. Dòng nào mất nhiều hơn thời gian ghi ở đây thì quay lại bài đó.</p>
<table><thead><tr><th>Việc, không nhìn ghi chú</th><th>Thời gian</th><th>Bài</th></tr></thead><tbody>
<tr><td>Danh sách có tìm kiếm và xoá</td><td>15 phút</td><td>${bai('fer202-5-ex11-component-2', 'Exercise 11')}</td></tr>
<tr><td>Form bốn ô có thông báo lỗi</td><td>20 phút</td><td>${bai('fer202-4-ex8-form-controls', 'Exercise 8')}</td></tr>
<tr><td>Trang danh sách và trang chi tiết với <code>useParams</code></td><td>15 phút</td><td>${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}</td></tr>
<tr><td>Đọc và xoá qua json-server, có thông báo lỗi</td><td>20 phút</td><td>${bai('fer202-11-ex27-axios', 'Exercise 27')}</td></tr>
<tr><td>Dùng chung giỏ hàng bằng Context hoặc Redux</td><td>25 phút</td><td>${bai('fer202-12-ex24-intro-redux', 'Exercise 24')}</td></tr>
</tbody></table>
<h3>Buổi tối trước ngày thi thực hành</h3>
<ol><li>Tạo một dự án và chạy thử một lần, để chắc máy đã sẵn sàng.</li><li>Xem đề của bạn dùng json-server bản nào (${bai('fer202-11-ex26-json-server', 'Exercise 26')} có bảng khác nhau).</li><li>Làm một đề cũ có bấm giờ. Hết giờ thì dừng dù chưa xong, rồi xem thời gian đã đi đâu.</li><li>Ngủ đủ. Người mệt không nhìn ra dấu ngoặc bị thiếu.</li></ol>
<h3>Sau FER202 học gì</h3>
<ul><li>Máy chủ thật cho app React của bạn: ${bai('fer202-11-6-json-server-sang-spring', 'bài 11.6, từ json-server sang Spring Boot')}.</li><li>Dự án cuối khoá: đưa lên GitHub kèm README có một ảnh, các lệnh để chạy và một câu nói bạn đã làm gì. Đó là thứ nhà tuyển dụng mở ra đầu tiên.</li></ul>`,
  ).replace('A ten-line test', 'A five-line test'),

  'fer202-final-exam-pe': bi(
    `<h3>A plan for the 85 minutes</h3>
<table><thead><tr><th>Minutes</th><th>What you do</th></tr></thead><tbody>
<tr><td>0 to 10</td><td>Read the whole paper. Underline names of files, routes, fields and buttons: the marker looks for exactly those. Run the given project and the API before writing anything.</td></tr>
<tr><td>10 to 20</td><td>Create all pages empty, with their routes. Now every address opens something.</td></tr>
<tr><td>20 to 60</td><td>Show the data first, then search or filter, then the form. After each part look at the browser.</td></tr>
<tr><td>60 to 75</td><td>Error messages, the empty list, the layout with Bootstrap.</td></tr>
<tr><td>75 to 85</td><td>Stop adding. Reload everything, read the Console, check the names against the paper, submit in the required form.</td></tr>
</tbody></table>
<h3>The mistakes that cost the most</h3>
<ul>
<li><b>The project does not start.</b> A missing import or bracket gives zero for everything that works. Keep it running all the time and undo the last change if it breaks.</li>
<li><b>Wrong version of json-server.</b> <code>data.map is not a function</code> or an empty list. See ${bai('fer202-11-ex26-json-server', 'Exercise 26')}.</li>
<li><b>Id as text or number.</b> <code>useParams</code> gives text. See ${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}.</li>
<li><b>State changed in place.</b> <code>push</code> and <code>sort</code> on the state array: the screen does not follow.</li>
<li><b>One big component.</b> Papers often give marks for splitting into components, so follow the names in the paper.</li>
</ul>
<h3>Practise like this</h3>
<p>Take one paper from the Exam room. First time: no clock, look up what you need, finish it. Two days later: the same paper with a clock and no notes. Only then take a new paper. Three papers done twice are better than ten papers read once.</p>`,
    `<h3>Kế hoạch cho 85 phút</h3>
<table><thead><tr><th>Phút</th><th>Bạn làm gì</th></tr></thead><tbody>
<tr><td>0 đến 10</td><td>Đọc hết đề. Gạch chân tên file, route, trường và nút: người chấm tìm đúng những tên đó. Chạy dự án cho sẵn và API trước khi viết gì.</td></tr>
<tr><td>10 đến 20</td><td>Tạo mọi trang ở dạng trống, kèm route. Lúc này địa chỉ nào cũng mở ra được gì đó.</td></tr>
<tr><td>20 đến 60</td><td>Hiện dữ liệu trước, rồi tìm kiếm hoặc lọc, rồi form. Xong mỗi phần thì nhìn trình duyệt.</td></tr>
<tr><td>60 đến 75</td><td>Thông báo lỗi, trường hợp danh sách rỗng, bố cục bằng Bootstrap.</td></tr>
<tr><td>75 đến 85</td><td>Thôi không thêm nữa. Tải lại mọi trang, đọc Console, so tên với đề, nộp đúng dạng yêu cầu.</td></tr>
</tbody></table>
<h3>Những lỗi mất nhiều điểm nhất</h3>
<ul>
<li><b>Dự án không khởi động được.</b> Thiếu một import hay dấu ngoặc là mất hết điểm của phần đang chạy đúng. Hãy để nó chạy suốt và hoàn tác thay đổi cuối nếu nó hỏng.</li>
<li><b>Sai bản json-server.</b> <code>data.map is not a function</code> hoặc danh sách rỗng. Xem ${bai('fer202-11-ex26-json-server', 'Exercise 26')}.</li>
<li><b>Id là chữ hay số.</b> <code>useParams</code> trả về chữ. Xem ${bai('fer202-9-ex21-resource-ids', 'Exercise 21')}.</li>
<li><b>Sửa state tại chỗ.</b> Dùng <code>push</code> hay <code>sort</code> trên mảng state: màn hình không đổi theo.</li>
<li><b>Một component khổng lồ.</b> Đề thường cho điểm việc chia component, nên hãy theo đúng tên trong đề.</li>
</ul>
<h3>Luyện như thế nào</h3>
<p>Lấy một đề trong Phòng thi. Lần một: không bấm giờ, cần gì thì tra, làm cho xong. Hai ngày sau: đúng đề đó, có bấm giờ, không ghi chú. Sau đó mới sang đề mới. Ba đề làm hai lần tốt hơn mười đề chỉ đọc qua.</p>`,
  ),

  'fer202-final-exam-fe': bi(
    `<h3>What to revise, in this order</h3>
<table><thead><tr><th>Topic</th><th>A question you must answer at once</th></tr></thead><tbody>
<tr><td>Hooks</td><td>When does an effect with <code>[]</code> run? After the first display, and its clean-up when the component leaves.</td></tr>
<tr><td>State</td><td>What does <code>setCount(count + 1)</code> three times give? +1.</td></tr>
<tr><td>Props</td><td>Can a component change its props? No, it asks the parent through a function.</td></tr>
<tr><td>Lists</td><td>Why a <code>key</code>? So that React knows which item is which when the list changes.</td></tr>
<tr><td>Router</td><td><code>Link</code> or <code>a</code>? <code>Link</code> does not reload the page.</td></tr>
<tr><td>HTTP</td><td>Does <code>fetch</code> go to <code>catch</code> on 404? No, check <code>res.ok</code>. Axios does.</td></tr>
<tr><td>Redux</td><td>May a reducer call an API? No, it must be pure; that belongs in a thunk.</td></tr>
<tr><td>Bootstrap</td><td>How many columns in a row, and from which width does <code>md</code> work? 12, and 768 px.</td></tr>
</tbody></table>
<h3>How to read a question with code</h3>
<ol><li>Read the question under the code first: does it ask for the output, the error, or the best way?</li><li>Follow the code line by line with a pencil and write the value of each variable.</li><li>Look for the usual traps: a missing <code>return</code>, <code>=</code> instead of <code>===</code>, <code>onClick={f()}</code>, an index used as key, a changed array.</li><li>Two answers look almost the same? The difference between them is what the question is about.</li></ol>
<p>Papers follow the slides. If a question is about <code>npx create-react-app</code>, class components or <code>componentDidMount</code>, answer as in the slides, even if you write new code in another way.</p>
<p>After a mock test do not only read the right answer. For every wrong one write why your choice is wrong. That sentence is what you remember in the exam room.</p>`,
    `<h3>Ôn gì, theo thứ tự này</h3>
<table><thead><tr><th>Chủ đề</th><th>Câu bạn phải trả lời được ngay</th></tr></thead><tbody>
<tr><td>Hooks</td><td>Effect có <code>[]</code> chạy khi nào? Sau lần hiện đầu tiên, và phần dọn dẹp chạy khi component rời đi.</td></tr>
<tr><td>State</td><td>Gọi <code>setCount(count + 1)</code> ba lần ra gì? Cộng 1.</td></tr>
<tr><td>Props</td><td>Component có sửa được props của nó không? Không, nó nhờ cha qua một hàm.</td></tr>
<tr><td>Danh sách</td><td>Vì sao cần <code>key</code>? Để React biết mục nào là mục nào khi danh sách đổi.</td></tr>
<tr><td>Router</td><td><code>Link</code> hay <code>a</code>? <code>Link</code> không tải lại trang.</td></tr>
<tr><td>HTTP</td><td><code>fetch</code> gặp 404 có vào <code>catch</code> không? Không, phải kiểm <code>res.ok</code>. Axios thì có.</td></tr>
<tr><td>Redux</td><td>Reducer có được gọi API không? Không, nó phải thuần khiết; việc đó thuộc về thunk.</td></tr>
<tr><td>Bootstrap</td><td>Một hàng có mấy cột, <code>md</code> bắt đầu từ bề rộng nào? 12, và 768 px.</td></tr>
</tbody></table>
<h3>Cách đọc câu hỏi có mã</h3>
<ol><li>Đọc câu hỏi dưới đoạn mã trước: nó hỏi kết quả in ra, lỗi, hay cách tốt nhất?</li><li>Đi theo từng dòng bằng bút chì và ghi giá trị mỗi biến.</li><li>Tìm các bẫy quen: thiếu <code>return</code>, <code>=</code> thay vì <code>===</code>, <code>onClick={f()}</code>, dùng chỉ số làm key, mảng bị sửa tại chỗ.</li><li>Hai đáp án gần giống nhau? Chỗ khác nhau giữa chúng chính là điều câu hỏi muốn kiểm.</li></ol>
<p>Đề bám theo slide. Gặp câu về <code>npx create-react-app</code>, class component hay <code>componentDidMount</code> thì trả lời theo slide, dù bạn viết mã mới theo cách khác.</p>
<p>Làm đề thử xong, đừng chỉ đọc đáp án đúng. Với mỗi câu sai, viết ra vì sao lựa chọn của bạn sai. Câu đó là thứ bạn nhớ trong phòng thi.</p>`,
  ),
};
