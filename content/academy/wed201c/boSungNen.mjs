/**
 * WED201c · phần tự học cho mười bài mở đầu (0.1–0.3, 1.1, 2.1, 2.2, 3.1, 4.1, 5.1, trang TE), 26/12/2026.
 * Năm bài nền dựng chung một trang "Study Corner"; mã ở ./nenWeb-ma.mjs, đã mở bằng Chromium. File này viết tay.
 */
import { bi } from '../fer202/_slides.mjs';
import { dung, html, css, js, out, tep, boSung } from '../fer202/_thucHanh.mjs';
import { HTML_1, CSS_1, CSS_2, JS_1, HTML_3_NHOM, HTML_3_FORM, HTML_4, CSS_4, JS_4 } from './nenWeb-ma.mjs';

export { boSung };
const bai = (slug, chu) => `<a href="/academy/courses/web-design/learn?lessonSlug=${slug}">${chu}</a>`;
const wf = (slug, chu) => `<a href="/courses/web-foundations/learn?lessonSlug=${slug}">${chu}</a>`;

export const nenWeb = {
  'wed201c-gioi-thieu': bi(
    `<h3>One small page, three languages</h3>
<p>Make a file <code>hello.html</code>, paste this and open it with a double click. You will see each language do its own work.</p>
${html('<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Hello</title>\n  <style>\n    h1 { color: navy; }              /* CSS: how it looks */\n  </style>\n</head>\n<body>\n  <h1>Hello, web</h1>                <!-- HTML: what it is -->\n  <button>Say hi</button>\n  <script>\n    const button = document.querySelector("button");\n    button.addEventListener("click", () => {\n      button.textContent = "Hi!";    // JavaScript: what it does\n    });\n  </script>\n</body>\n</html>')}
<p>Now take the languages away one at a time. Delete the <code>&lt;style&gt;</code> block: the title becomes black and everything still works. Delete the <code>&lt;script&gt;</code>: the button does nothing. Delete the <code>&lt;h1&gt;</code>: the content itself is gone. This is why you learn HTML first.</p>
<h3>What you will be able to do</h3>
<table><thead><tr><th>After</th><th>You can</th></tr></thead><tbody>
<tr><td>Chapter 1</td><td>write a page with headings, links, images, a table and a form, and explain why each tag was chosen</td></tr>
<tr><td>Chapter 2</td><td>turn a drawing into a page: colours, spacing, columns</td></tr>
<tr><td>Chapter 3</td><td>build a search box, a form with messages, a menu that opens</td></tr>
<tr><td>Chapter 4</td><td>make the same page comfortable on a phone and on a laptop</td></tr>
<tr><td>Chapter 5</td><td>plan, build and publish a whole site, which is also the skill the practical exam asks for</td></tr>
</tbody></table>
<h3>How to study each chapter</h3>
<ol><li>Watch the short video lesson to get the idea.</li><li>Do its practice part. Lessons 1.1, 2.1, 2.2, 3.1 and 4.1 build <b>one page</b> together, step by step, so do them in this order.</li><li>Read the deep lessons (numbers 1.5 to 1.8, 2.6 to 2.11 and so on) when you need details or before the exam.</li><li>Do the lab, then the quiz.</li></ol>
<p>Start with ${bai('wed201c-cai-dat', 'lesson 0.3')} to prepare your computer. ${bai('wed201c-d0-4-bat-dau-tai-day', 'Lesson 0.4')} has the full study plan.</p>
<h3>Check yourself</h3>
<ul><li>A page shows the right text in the wrong colour. Which language do you open? <b>CSS.</b></li><li>A menu does not open when pressed. Which one? <b>JavaScript.</b></li><li>A screen reader does not announce the title. Which one? <b>HTML.</b></li></ul>`,
    `<h3>Một trang nhỏ, ba ngôn ngữ</h3>
<p>Tạo file <code>hello.html</code>, dán đoạn này rồi nhấp đúp để mở. Bạn sẽ thấy mỗi ngôn ngữ làm việc của mình.</p>
${html('<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Hello</title>\n  <style>\n    h1 { color: navy; }              /* CSS: trông thế nào */\n  </style>\n</head>\n<body>\n  <h1>Hello, web</h1>                <!-- HTML: nó là gì -->\n  <button>Say hi</button>\n  <script>\n    const button = document.querySelector("button");\n    button.addEventListener("click", () => {\n      button.textContent = "Hi!";    // JavaScript: nó làm gì\n    });\n  </script>\n</body>\n</html>')}
<p>Giờ hãy bỏ từng ngôn ngữ một. Xoá khối <code>&lt;style&gt;</code>: tiêu đề thành màu đen, mọi thứ vẫn chạy. Xoá <code>&lt;script&gt;</code>: nút bấm không làm gì. Xoá <code>&lt;h1&gt;</code>: chính nội dung biến mất. Vì vậy bạn học HTML trước.</p>
<h3>Học xong bạn làm được gì</h3>
<table><thead><tr><th>Sau</th><th>Bạn làm được</th></tr></thead><tbody>
<tr><td>Chương 1</td><td>viết trang có tiêu đề, liên kết, ảnh, bảng và form, và nói được vì sao chọn từng thẻ</td></tr>
<tr><td>Chương 2</td><td>biến một bản vẽ thành trang: màu, khoảng cách, chia cột</td></tr>
<tr><td>Chương 3</td><td>làm ô tìm kiếm, form có thông báo, menu mở ra đóng vào</td></tr>
<tr><td>Chương 4</td><td>làm cho chính trang đó dễ dùng cả trên điện thoại lẫn laptop</td></tr>
<tr><td>Chương 5</td><td>lên kế hoạch, dựng và đăng cả một site, cũng là kỹ năng bài thi thực hành hỏi tới</td></tr>
</tbody></table>
<h3>Học mỗi chương như thế nào</h3>
<ol><li>Xem bài video ngắn để nắm ý chính.</li><li>Làm phần thực hành của bài đó. Các bài 1.1, 2.1, 2.2, 3.1 và 4.1 cùng dựng <b>một trang</b>, từng bước một, nên hãy làm đúng thứ tự này.</li><li>Đọc các bài đi sâu (số 1.5 đến 1.8, 2.6 đến 2.11, v.v.) khi cần chi tiết hoặc trước khi thi.</li><li>Làm lab, rồi làm quiz.</li></ol>
<p>Bắt đầu bằng ${bai('wed201c-cai-dat', 'bài 0.3')} để chuẩn bị máy. ${bai('wed201c-d0-4-bat-dau-tai-day', 'Bài 0.4')} có lộ trình đầy đủ.</p>
<h3>Tự kiểm</h3>
<ul><li>Trang hiện đúng chữ nhưng sai màu. Bạn mở ngôn ngữ nào? <b>CSS.</b></li><li>Bấm menu mà không mở. Ngôn ngữ nào? <b>JavaScript.</b></li><li>Trình đọc màn hình không đọc tiêu đề. Ngôn ngữ nào? <b>HTML.</b></li></ul>`,
  ),

  'wed201c-dieu-kien-qua-mon': bi(
    `<h3>Work through the formula with real numbers</h3>
<table><thead><tr><th>TE</th><th>PE</th><th>Bonus</th><th>(TE + PE) / 2</th><th>FR</th><th>Result</th></tr></thead><tbody>
<tr><td>6</td><td>5</td><td>0</td><td>5.5</td><td>5.5</td><td>pass</td></tr>
<tr><td>9</td><td>3.5</td><td>1</td><td>6.25</td><td>7.25</td><td><b>fail</b>: PE is below 4</td></tr>
<tr><td>4</td><td>5</td><td>0</td><td>4.5</td><td>4.5</td><td><b>fail</b>: FR is below 5</td></tr>
<tr><td>4</td><td>5</td><td>1</td><td>4.5</td><td>5.5</td><td>pass, thanks to the bonus</td></tr>
</tbody></table>
<p>Two lessons from the table. A high theory mark cannot rescue a weak practical exam. And the bonus for finishing the MOOCs on time can be the difference between fail and pass.</p>
<h3>Dates decide more than talent here</h3>
<ol><li>Write the deadline of every MOOC in your calendar today, with a reminder one week before.</li><li>Do not leave the last MOOC for the last week. Some assignments are marked by other learners, and you have to wait for them.</li><li>Save each certificate as a PDF as soon as you get it, in one folder with your student ID in the name of the file.</li><li>Check the name on your Coursera account now. The certificate shows that name.</li></ol>
<h3>What to practise for each part</h3>
<table><thead><tr><th>Part</th><th>Practise</th><th>Where</th></tr></thead><tbody>
<tr><td>TE, 60 questions in 60 minutes</td><td>quick, exact knowledge: what a tag means, which rule wins</td><td>${bai('wed201c-d6-1-on-te', 'T.1')}, the quiz of each chapter</td></tr>
<tr><td>PE, one task in 120 minutes</td><td>building a page from an empty folder, with a clock</td><td>${bai('wed201c-d6-2-on-pe', 'T.2')}, ${bai('wed201c-d6-3-lab', 'T.3')}</td></tr>
</tbody></table>
<p>Rules can change between terms. If your lecturer or FLM says something else, follow them.</p>
<h3>Check yourself</h3>
<p>TE 7, PE 4, no bonus. Pass? <b>Yes:</b> FR is 5.5 and both parts are at least 4. Now TE 5, PE 4.5, no bonus? <b>No:</b> FR is 4.75.</p>`,
    `<h3>Thử công thức với số thật</h3>
<table><thead><tr><th>TE</th><th>PE</th><th>Bonus</th><th>(TE + PE) / 2</th><th>FR</th><th>Kết quả</th></tr></thead><tbody>
<tr><td>6</td><td>5</td><td>0</td><td>5,5</td><td>5,5</td><td>qua</td></tr>
<tr><td>9</td><td>3,5</td><td>1</td><td>6,25</td><td>7,25</td><td><b>trượt</b>: PE dưới 4</td></tr>
<tr><td>4</td><td>5</td><td>0</td><td>4,5</td><td>4,5</td><td><b>trượt</b>: FR dưới 5</td></tr>
<tr><td>4</td><td>5</td><td>1</td><td>4,5</td><td>5,5</td><td>qua, nhờ điểm thưởng</td></tr>
</tbody></table>
<p>Bảng này cho hai bài học. Điểm lý thuyết cao không cứu được bài thực hành yếu. Và điểm thưởng nhờ xong MOOC đúng hạn có thể là khoảng cách giữa trượt và qua.</p>
<h3>Ở môn này, ngày tháng quan trọng hơn năng khiếu</h3>
<ol><li>Ngay hôm nay, ghi hạn của từng MOOC vào lịch, đặt nhắc trước một tuần.</li><li>Đừng để MOOC cuối tới tuần cuối. Có bài do học viên khác chấm, và bạn phải chờ họ.</li><li>Có chứng chỉ nào thì lưu ngay thành PDF, gom vào một thư mục, tên file có mã số sinh viên.</li><li>Kiểm tên trên tài khoản Coursera ngay bây giờ. Chứng chỉ sẽ ghi đúng tên đó.</li></ol>
<h3>Mỗi phần cần luyện gì</h3>
<table><thead><tr><th>Phần</th><th>Luyện</th><th>Ở đâu</th></tr></thead><tbody>
<tr><td>TE, 60 câu trong 60 phút</td><td>kiến thức nhanh và chính xác: thẻ này nghĩa là gì, luật nào thắng</td><td>${bai('wed201c-d6-1-on-te', 'T.1')}, quiz của từng chương</td></tr>
<tr><td>PE, một bài trong 120 phút</td><td>dựng một trang từ thư mục trống, có bấm giờ</td><td>${bai('wed201c-d6-2-on-pe', 'T.2')}, ${bai('wed201c-d6-3-lab', 'T.3')}</td></tr>
</tbody></table>
<p>Quy định có thể đổi giữa các kỳ. Nếu giảng viên hoặc FLM nói khác thì theo họ.</p>
<h3>Tự kiểm</h3>
<p>TE 7, PE 4, không thưởng. Có qua không? <b>Có:</b> FR là 5,5 và cả hai phần đều từ 4 trở lên. Còn TE 5, PE 4,5, không thưởng? <b>Không:</b> FR là 4,75.</p>`,
  ),

  'wed201c-cai-dat': dung({
    de: [
      ['A folder that you can open in VS Code, with a page that refreshes itself when you save.', 'Một thư mục mở được bằng VS Code, có một trang tự làm mới khi bạn lưu.'],
      ['You can read the size of a box and an error message in DevTools.', 'Bạn đọc được kích thước một hộp và một dòng báo lỗi trong DevTools.'],
    ],
    buoc: [
      ['<p><b>1.</b> Install VS Code from <code>code.visualstudio.com</code>, and Chrome or Edge if you have neither.</p><p><b>2.</b> Make a folder <code>study-corner</code> in a place you can find again, for example Documents/wed201c. Use no spaces and no accents in names: they become strange characters in an address.</p><p><b>3.</b> In VS Code choose File, Open Folder and select that folder. Always open the <b>folder</b>, not a single file, so that links between files work.</p><p><b>4.</b> Create <code>index.html</code>. Type <code>!</code> and press Tab: VS Code writes the skeleton of a page. Put <code>&lt;h1&gt;It works&lt;/h1&gt;</code> in the body and save (Ctrl+S, on a Mac Cmd+S).</p><p><b>5.</b> Open the Extensions panel, install <b>Live Server</b>, then right-click <code>index.html</code> and choose Open with Live Server.</p>',
        '<p><b>1.</b> Cài VS Code từ <code>code.visualstudio.com</code>, và Chrome hoặc Edge nếu máy chưa có.</p><p><b>2.</b> Tạo thư mục <code>study-corner</code> ở chỗ dễ tìm, ví dụ Documents/wed201c. Tên không có dấu cách và không có dấu tiếng Việt: vào địa chỉ web chúng thành ký tự lạ.</p><p><b>3.</b> Trong VS Code chọn File, Open Folder rồi chọn thư mục đó. Luôn mở cả <b>thư mục</b>, không mở một file lẻ, để các file nối với nhau được.</p><p><b>4.</b> Tạo <code>index.html</code>. Gõ <code>!</code> rồi nhấn Tab: VS Code viết sẵn khung trang. Đặt <code>&lt;h1&gt;It works&lt;/h1&gt;</code> vào body rồi lưu (Ctrl+S, trên Mac là Cmd+S).</p><p><b>5.</b> Mở mục Extensions, cài <b>Live Server</b>, rồi bấm chuột phải vào <code>index.html</code> và chọn Open with Live Server.</p>'],
      ['<table><thead><tr><th>DevTools tab (F12)</th><th>Use it for</th></tr></thead><tbody><tr><td>Elements</td><td>see the tags and the CSS rules; change a value to try it (the file does not change)</td></tr><tr><td>Computed</td><td>the real size of a box: content, padding, border, margin</td></tr><tr><td>Console</td><td>red lines are JavaScript errors, with the file and the line</td></tr><tr><td>Network</td><td>files that were not found (404)</td></tr><tr><td>Device toolbar (Ctrl+Shift+M)</td><td>see the page at the width of a phone</td></tr></tbody></table>',
        '<table><thead><tr><th>Thẻ trong DevTools (F12)</th><th>Dùng để</th></tr></thead><tbody><tr><td>Elements</td><td>xem thẻ và luật CSS; đổi một giá trị để thử (file không đổi)</td></tr><tr><td>Computed</td><td>kích thước thật của hộp: content, padding, border, margin</td></tr><tr><td>Console</td><td>dòng đỏ là lỗi JavaScript, kèm tên file và số dòng</td></tr><tr><td>Network</td><td>file nào không tìm thấy (404)</td></tr><tr><td>Device toolbar (Ctrl+Shift+M)</td><td>xem trang ở bề rộng điện thoại</td></tr></tbody></table>'],
    ],
    kq: [['<p>The browser shows "It works" at an address like <code>http://127.0.0.1:5500/index.html</code>. Change the text and save: the page changes without you pressing reload.</p>', '<p>Trình duyệt hiện "It works" ở địa chỉ dạng <code>http://127.0.0.1:5500/index.html</code>. Sửa chữ rồi lưu: trang tự đổi mà bạn không phải tải lại.</p>']],
    loi: [
      [['The file opens as plain text', 'File mở ra thành chữ thường'], 'Its real name is <code>index.html.txt</code>. Turn on "File name extensions" in Windows Explorer and rename it.', 'Tên thật của nó là <code>index.html.txt</code>. Bật "File name extensions" trong Windows Explorer rồi đổi tên.'],
      [['You save but nothing changes', 'Lưu rồi mà không thấy đổi'], 'A white dot on the tab means the file is not saved. Or you are looking at another file: compare the address with the path in VS Code.', 'Chấm trắng trên thẻ file nghĩa là chưa lưu. Hoặc bạn đang xem file khác: so địa chỉ với đường dẫn trong VS Code.'],
      [['Vietnamese letters look broken', 'Chữ tiếng Việt bị vỡ'], 'Add <code>&lt;meta charset="UTF-8"&gt;</code> in the head and save the file as UTF-8.', 'Thêm <code>&lt;meta charset="UTF-8"&gt;</code> vào head và lưu file dạng UTF-8.'],
    ],
    kiem: [['Right-click the title, choose Inspect, and read its width in the Computed tab.', 'Bấm chuột phải vào tiêu đề, chọn Inspect, và đọc bề rộng của nó ở thẻ Computed.'], ['Type <code>2 + 3</code> in the Console and press Enter. You get 5.', 'Gõ <code>2 + 3</code> trong Console rồi Enter. Bạn nhận 5.']],
    tu: [
      ['Open any website you like and change its main title in the Elements tab. Reload the page.', 'Double-click the text in Elements. After the reload the old text is back, because you only changed your own copy.', 'Mở một website bạn thích và đổi tiêu đề chính trong thẻ Elements. Sau đó tải lại trang.', 'Nhấp đúp vào chữ trong Elements. Tải lại thì chữ cũ trở về, vì bạn chỉ sửa bản trên máy mình.'],
      ['Install the extension Prettier and make VS Code tidy the file on every save.', 'Settings, search "format on save" and tick it. Then choose Prettier as the default formatter.', 'Cài tiện ích Prettier và cho VS Code tự sắp xếp mã mỗi lần lưu.', 'Vào Settings, tìm "format on save" và đánh dấu. Sau đó chọn Prettier làm trình định dạng mặc định.'],
    ],
  }) + bi(`<p>The next step is ${bai('wed201c-html', 'lesson 1.1')}, where this folder becomes a real page. If your computer is not ready, ${wf('wf-0-3-cai-dat-may', 'Web Foundations 0.3')} goes through the installation slowly.</p>`, `<p>Bước tiếp là ${bai('wed201c-html', 'bài 1.1')}, nơi thư mục này thành một trang thật. Nếu máy chưa sẵn sàng, ${wf('wf-0-3-cai-dat-may', 'Nền tảng Web 0.3')} hướng dẫn cài đặt chậm từng bước.</p>`),

  'wed201c-html': dung({
    mo: [['<h3>Practice: build the page "Study Corner"</h3><p>You will build one page over five lessons. Today only HTML, so it will look plain. That is right: first the content, then the clothes.</p>', '<h3>Thực hành: dựng trang "Study Corner"</h3><p>Bạn sẽ dựng một trang qua năm bài. Hôm nay chỉ có HTML nên trang trông mộc. Như vậy là đúng: nội dung trước, quần áo sau.</p>']],
    de: [
      ['A page for a study club: name and menu at the top, a short introduction, three groups, a form to join, a line at the bottom.', 'Trang cho một câu lạc bộ học tập: tên và menu ở trên, lời giới thiệu ngắn, ba nhóm, form đăng ký, một dòng ở cuối.'],
      ['Every part uses the tag that says what it is.', 'Mỗi phần dùng đúng thẻ nói lên nó là gì.'],
    ],
    buoc: [
      ['<p><b>1. Read the skeleton.</b> A tag has a name in angle brackets. Most come in pairs: <code>&lt;p&gt;</code> opens, <code>&lt;/p&gt;</code> closes. What stands between them is the content. An <b>attribute</b> gives extra information: in <code>&lt;a href="#join"&gt;</code> the name is <code>href</code> and the value is <code>#join</code>.</p><table><thead><tr><th>Line</th><th>Why it is there</th></tr></thead><tbody><tr><td><code>&lt;!DOCTYPE html&gt;</code></td><td>tells the browser to use the modern rules</td></tr><tr><td><code>lang="en"</code></td><td>screen readers and translators know the language</td></tr><tr><td><code>charset="UTF-8"</code></td><td>accents and emoji are shown correctly</td></tr><tr><td><code>name="viewport"</code></td><td>a phone uses its real width (lesson 4.1 measures this)</td></tr><tr><td><code>&lt;title&gt;</code></td><td>the text on the browser tab and in search results</td></tr></tbody></table>',
        '<p><b>1. Đọc bộ khung.</b> Thẻ có tên nằm trong ngoặc nhọn. Phần lớn đi thành cặp: <code>&lt;p&gt;</code> mở, <code>&lt;/p&gt;</code> đóng. Phần nằm giữa là nội dung. <b>Thuộc tính</b> cho thêm thông tin: trong <code>&lt;a href="#join"&gt;</code> tên là <code>href</code>, giá trị là <code>#join</code>.</p><table><thead><tr><th>Dòng</th><th>Vì sao cần</th></tr></thead><tbody><tr><td><code>&lt;!DOCTYPE html&gt;</code></td><td>bảo trình duyệt dùng luật hiện đại</td></tr><tr><td><code>lang="en"</code></td><td>trình đọc màn hình và công cụ dịch biết trang viết tiếng gì</td></tr><tr><td><code>charset="UTF-8"</code></td><td>chữ có dấu và emoji hiện đúng</td></tr><tr><td><code>name="viewport"</code></td><td>điện thoại dùng đúng bề rộng thật (bài 4.1 đo điều này)</td></tr><tr><td><code>&lt;title&gt;</code></td><td>chữ trên thẻ trình duyệt và trong kết quả tìm kiếm</td></tr></tbody></table>'],
      ['<p><b>2. Type the page.</b> Type it yourself, do not paste. Your fingers learn the pairs.</p>', '<p><b>2. Gõ trang này.</b> Hãy tự gõ, đừng dán. Ngón tay bạn sẽ quen với các cặp thẻ.</p>'],
      tep('index.html', html(HTML_1)),
      ['<p><b>3. Understand the choices.</b></p><table><thead><tr><th>Tag</th><th>Use it when</th></tr></thead><tbody><tr><td><code>header</code>, <code>footer</code></td><td>the top and the bottom of the page</td></tr><tr><td><code>nav</code></td><td>the group of main links</td></tr><tr><td><code>main</code></td><td>the content of this page; only once</td></tr><tr><td><code>section</code></td><td>a part with its own heading</td></tr><tr><td><code>article</code></td><td>a piece that makes sense alone: a post, a product, a group</td></tr><tr><td><code>div</code></td><td>only for layout, when no other tag fits</td></tr><tr><td><code>h1</code> to <code>h3</code></td><td>the outline of the page, like a table of contents. Do not choose them for their size.</td></tr><tr><td><code>label for</code> + <code>input id</code></td><td>the same word joins them: clicking the label puts the cursor in the box</td></tr></tbody></table>',
        '<p><b>3. Hiểu vì sao chọn như vậy.</b></p><table><thead><tr><th>Thẻ</th><th>Dùng khi</th></tr></thead><tbody><tr><td><code>header</code>, <code>footer</code></td><td>phần đầu và phần cuối trang</td></tr><tr><td><code>nav</code></td><td>nhóm liên kết chính</td></tr><tr><td><code>main</code></td><td>nội dung riêng của trang; chỉ một lần</td></tr><tr><td><code>section</code></td><td>một phần có tiêu đề riêng</td></tr><tr><td><code>article</code></td><td>một mẩu đứng riêng vẫn có nghĩa: bài viết, sản phẩm, nhóm học</td></tr><tr><td><code>div</code></td><td>chỉ để dàn trang, khi không thẻ nào khác hợp</td></tr><tr><td><code>h1</code> đến <code>h3</code></td><td>dàn ý của trang, giống mục lục. Đừng chọn theo cỡ chữ.</td></tr><tr><td><code>label for</code> + <code>input id</code></td><td>cùng một từ nối chúng lại: bấm vào nhãn thì con trỏ nhảy vào ô</td></tr></tbody></table>'],
    ],
    kq: [
      ['<p>Black text on white, blue links, one thing under another. The browser built this tree. Read it from your own page in the Elements tab:</p>', '<p>Chữ đen nền trắng, liên kết màu xanh, thứ này nằm dưới thứ kia. Trình duyệt đã dựng cây sau. Hãy đối chiếu với trang của bạn ở thẻ Elements:</p>'],
      out('body\n  header\n    p\n    nav\n      a\n      a\n  main\n    section          h1, p\n    section#groups   h2, article × 3 (each: h3, p)\n    section#join     h2, form (label, input, label, input, button)\n  footer\n    p'),
      ['<p>The form already checks itself, without any JavaScript. Results in Chromium:</p><table><thead><tr><th>You do</th><th>The browser answers</th></tr></thead><tbody><tr><td>press Send with empty boxes</td><td>jumps to "Your name": Please fill out this field.</td></tr><tr><td>email <code>lan</code></td><td>Please include an "@" in the email address.</td></tr><tr><td>correct values</td><td>the address ends with <code>?name=Lan&amp;email=lan%40example.com#join</code></td></tr></tbody></table><p>The last line shows what <code>name</code> is for: it is the name under which the value is sent.</p>',
        '<p>Form đã tự kiểm được mà chưa cần JavaScript. Kết quả trong Chromium:</p><table><thead><tr><th>Bạn làm</th><th>Trình duyệt trả lời</th></tr></thead><tbody><tr><td>bấm Send khi các ô trống</td><td>nhảy tới "Your name": Please fill out this field.</td></tr><tr><td>email <code>lan</code></td><td>Please include an "@" in the email address.</td></tr><tr><td>điền đúng</td><td>địa chỉ kết thúc bằng <code>?name=Lan&amp;email=lan%40example.com#join</code></td></tr></tbody></table><p>Dòng cuối cho thấy <code>name</code> để làm gì: giá trị được gửi đi dưới tên đó.</p>'],
    ],
    loi: [
      [['Everything after one title is big and bold', 'Mọi thứ sau một tiêu đề đều to và đậm'], 'A closing tag is missing, often <code>&lt;/h2&gt;</code>. Look for a red name in VS Code.', 'Thiếu thẻ đóng, thường là <code>&lt;/h2&gt;</code>. Tìm tên thẻ màu đỏ trong VS Code.'],
      [['Clicking the label does nothing', 'Bấm vào nhãn không có gì xảy ra'], '<code>for</code> must equal the <code>id</code> of the input, not its <code>name</code>.', '<code>for</code> phải bằng <code>id</code> của ô nhập, không phải <code>name</code>.'],
      [['A value is missing after sending', 'Gửi xong thiếu một giá trị'], 'The input has no <code>name</code>.', 'Ô nhập không có <code>name</code>.'],
      [['A menu link does not move the page', 'Bấm link menu mà trang không nhảy'], '<code>href="#join"</code> needs an element with <code>id="join"</code>, spelled the same way. On a very short page there is also nothing to scroll.', '<code>href="#join"</code> cần một phần tử có <code>id="join"</code> viết y hệt. Trang quá ngắn thì cũng không có gì để cuộn.'],
    ],
    kiem: [
      ['Paste the code into <code>validator.w3.org</code> (Validate by Direct Input) and read every message.', 'Dán mã vào <code>validator.w3.org</code> (mục Validate by Direct Input) và đọc từng thông báo.'],
      ['Read only the headings, from top to bottom: Learn together / Groups / HTML and CSS, JavaScript, Java basics / Join a group. Do they tell the story of the page?', 'Chỉ đọc các tiêu đề từ trên xuống: Learn together / Groups / HTML and CSS, JavaScript, Java basics / Join a group. Chúng có kể được nội dung trang không?'],
      ['Use the page with the Tab key only: links, boxes and button must all be reachable.', 'Dùng trang chỉ bằng phím Tab: liên kết, ô nhập và nút đều phải tới được.'],
    ],
    tu: [
      ['Add a section "Timetable" with a real table: day, group, room.', '<code>table</code>, inside it <code>caption</code>, <code>thead</code> with <code>th scope="col"</code>, and <code>tbody</code>. ' + bai('wed201c-d1-7-anh-lien-ket-bang', 'Lesson 1.7') + ' explains tables.',
        'Thêm phần "Timetable" bằng bảng thật: ngày, nhóm, phòng.', '<code>table</code>, bên trong có <code>caption</code>, <code>thead</code> với <code>th scope="col"</code>, và <code>tbody</code>. ' + bai('wed201c-d1-7-anh-lien-ket-bang', 'Bài 1.7') + ' giải thích về bảng.'],
      ['Let the user choose a group in the form.', 'A <code>select</code> with a <code>label</code>. Make the first <code>option</code> have an empty <code>value</code> and the select <code>required</code>.',
        'Cho người dùng chọn nhóm trong form.', 'Một <code>select</code> kèm <code>label</code>. Cho <code>option</code> đầu có <code>value</code> rỗng và đặt <code>required</code> cho select.'],
      ['Add a second page <code>about.html</code> with a photo and link the two pages.', 'Link with <code>href="about.html"</code>. The <code>alt</code> of the photo says what is in it; for pure decoration write <code>alt=""</code>.',
        'Thêm trang thứ hai <code>about.html</code> có một ảnh và nối hai trang với nhau.', 'Liên kết bằng <code>href="about.html"</code>. <code>alt</code> của ảnh nói trong ảnh có gì; ảnh chỉ để trang trí thì viết <code>alt=""</code>.'],
    ],
  }) + bi(`<p><b>Keep this folder.</b> ${bai('wed201c-css-basics', 'Lesson 2.1')} gives the page its colours. For the details of the tree and the tags, read ${bai('wed201c-d1-6-dom-ngu-nghia', 'lesson 1.6')}.</p>`, `<p><b>Giữ thư mục này.</b> ${bai('wed201c-css-basics', 'Bài 2.1')} sẽ cho trang có màu. Muốn hiểu kỹ về cây và các thẻ, đọc ${bai('wed201c-d1-6-dom-ngu-nghia', 'bài 1.6')}.</p>`),

  'wed201c-css-basics': dung({
    mo: [['<h3>Practice: give Study Corner its clothes</h3><p>Take the folder from ' + bai('wed201c-html', 'lesson 1.1') + '. You will not change the content, only add one file and one line.</p>', '<h3>Thực hành: mặc quần áo cho Study Corner</h3><p>Lấy lại thư mục ở ' + bai('wed201c-html', 'bài 1.1') + '. Bạn không đổi nội dung, chỉ thêm một file và một dòng.</p>']],
    de: [
      ['One CSS file that colours the header, limits the width of the text and turns each group into a card.', 'Một file CSS tô màu phần đầu, giới hạn bề rộng chữ và biến mỗi nhóm thành một thẻ.'],
      ['Be able to say, for any box, how wide it is and why.', 'Với hộp nào bạn cũng nói được nó rộng bao nhiêu và vì sao.'],
    ],
    buoc: [
      ['<p><b>1. Connect the file.</b> Create <code>style.css</code> next to <code>index.html</code>, and add this line before <code>&lt;/head&gt;</code>:</p>', '<p><b>1. Nối file.</b> Tạo <code>style.css</code> cạnh <code>index.html</code>, rồi thêm dòng này trước <code>&lt;/head&gt;</code>:</p>'],
      html('<link rel="stylesheet" href="style.css">'),
      ['<p><b>2. Learn to read a rule.</b> <code>.card { padding: 16px; }</code> means: find every element with the class card, and set its padding to 16 pixels.</p><table><thead><tr><th>Selector</th><th>Finds</th></tr></thead><tbody><tr><td><code>header</code></td><td>every header tag</td></tr><tr><td><code>.card</code></td><td>every element with <code>class="card"</code></td></tr><tr><td><code>#join</code></td><td>the one element with <code>id="join"</code></td></tr><tr><td><code>.card h3</code></td><td>an h3 somewhere inside a card (a space means "inside")</td></tr><tr><td><code>header, footer</code></td><td>both (a comma means "and also")</td></tr><tr><td><code>.card:hover</code></td><td>a card while the mouse is over it</td></tr></tbody></table>',
        '<p><b>2. Tập đọc một luật.</b> <code>.card { padding: 16px; }</code> nghĩa là: tìm mọi phần tử có class card, đặt padding của nó là 16 pixel.</p><table><thead><tr><th>Bộ chọn</th><th>Tìm</th></tr></thead><tbody><tr><td><code>header</code></td><td>mọi thẻ header</td></tr><tr><td><code>.card</code></td><td>mọi phần tử có <code>class="card"</code></td></tr><tr><td><code>#join</code></td><td>phần tử duy nhất có <code>id="join"</code></td></tr><tr><td><code>.card h3</code></td><td>h3 nằm đâu đó bên trong card (dấu cách nghĩa là "bên trong")</td></tr><tr><td><code>header, footer</code></td><td>cả hai (dấu phẩy nghĩa là "và cả")</td></tr><tr><td><code>.card:hover</code></td><td>thẻ đang được rê chuột lên</td></tr></tbody></table>'],
      ['<p><b>3. Write the file.</b> Save after each numbered part and look at the browser.</p>', '<p><b>3. Viết file.</b> Lưu sau mỗi phần đánh số và nhìn trình duyệt.</p>'],
      tep('style.css', css(CSS_1)),
      ['<p><b>4. See the box model with your own eyes.</b> Put this at the end of the file, look at the width of a card in the Computed tab, then delete the first rule (<code>box-sizing</code>) and look again.</p>', '<p><b>4. Tự mắt nhìn mô hình hộp.</b> Đặt đoạn này ở cuối file, xem bề rộng thẻ trong mục Computed, rồi xoá luật đầu tiên (<code>box-sizing</code>) và xem lại.</p>'],
      css('.card {\n  width: 300px;\n}'),
    ],
    kq: [
      ['<table><thead><tr><th></th><th>Real width of the card</th><th>How it is counted</th></tr></thead><tbody><tr><td>with <code>border-box</code></td><td>300 px</td><td>padding and border are inside the 300</td></tr><tr><td>without it</td><td>334 px</td><td>300 + 16 + 16 (padding) + 1 + 1 (border)</td></tr></tbody></table><p>Measured in Chromium. Remove the test rule afterwards. At a window of 1200 px, <code>main</code> is 1000 px wide and stands in the middle.</p>',
        '<table><thead><tr><th></th><th>Bề rộng thật của thẻ</th><th>Tính thế nào</th></tr></thead><tbody><tr><td>có <code>border-box</code></td><td>300 px</td><td>padding và border nằm trong con số 300</td></tr><tr><td>không có</td><td>334 px</td><td>300 + 16 + 16 (padding) + 1 + 1 (border)</td></tr></tbody></table><p>Đo trong Chromium. Đo xong hãy xoá luật thử. Khi cửa sổ rộng 1200 px, <code>main</code> rộng 1000 px và nằm giữa.</p>'],
      ['<p><b>Which rule wins?</b> Give the first card title <code>id="first" class="hot"</code> and add these rules:</p>', '<p><b>Luật nào thắng?</b> Cho tiêu đề thẻ đầu tiên <code>id="first" class="hot"</code> rồi thêm các luật này:</p>'],
      css('#first { color: green; }\n.hot { color: orange; }\nh3 { color: red; }'),
      ['<p>The title is <b>green</b>, although red is written last. The other titles are red. An id is stronger than a class, and a class is stronger than a tag. The order in the file only decides between equals.</p>', '<p>Tiêu đề đó màu <b>xanh lá</b>, dù màu đỏ viết sau cùng. Các tiêu đề khác màu đỏ. Id mạnh hơn class, class mạnh hơn thẻ. Thứ tự trong file chỉ phân định khi hai bên mạnh ngang nhau.</p>'],
    ],
    loi: [
      [['No style at all', 'Không có kiểu nào cả'], 'The Network tab shows 404 for the CSS file: wrong name or wrong folder in <code>href</code>.', 'Thẻ Network báo 404 cho file CSS: sai tên hoặc sai thư mục trong <code>href</code>.'],
      [['One rule has no effect and neither has the next one', 'Một luật không có tác dụng, luật ngay sau cũng vậy'], 'A missing <code>}</code> or <code>;</code>. In Elements a bad line is crossed out with a yellow sign.', 'Thiếu <code>}</code> hoặc <code>;</code>. Trong Elements, dòng sai bị gạch và có dấu vàng.'],
      [['The rule is there but crossed out', 'Luật có đó nhưng bị gạch ngang'], 'A stronger rule won. Elements shows it above. Do not add <code>!important</code>; make the selectors simpler.', 'Có luật mạnh hơn thắng. Elements hiện nó ở phía trên. Đừng thêm <code>!important</code>; hãy làm bộ chọn đơn giản hơn.'],
      [['<code>.card</code> does not work', '<code>.card</code> không chạy'], 'In HTML write <code>class="card"</code>, without the dot. The dot belongs only to CSS.', 'Trong HTML viết <code>class="card"</code>, không có dấu chấm. Dấu chấm chỉ dùng trong CSS.'],
    ],
    kiem: [
      ['Cover the code and explain what <code>margin: 0 auto</code> does to <code>main</code>.', 'Che mã lại và giải thích <code>margin: 0 auto</code> làm gì với <code>main</code>.'],
      ['Say the difference: padding is the space inside the border, margin the space outside it.', 'Nói được khác nhau: padding là khoảng trống bên trong viền, margin là khoảng trống bên ngoài.'],
      ['Make the header text grey <code>#64748b</code> on the blue background and look at the contrast number in the colour picker. Below 4.5 is hard to read.', 'Đổi chữ phần đầu thành xám <code>#64748b</code> trên nền xanh và xem số tương phản trong bảng chọn màu. Dưới 4.5 là khó đọc.'],
    ],
    tu: [
      ['Put the colours into variables, then change the whole page to green in one place.', '<code>:root { --main: #1e3a8a; }</code> and then <code>background: var(--main);</code> in every rule that uses the blue.',
        'Đưa màu vào biến, rồi đổi cả trang sang xanh lá ở một chỗ.', '<code>:root { --main: #1e3a8a; }</code> rồi viết <code>background: var(--main);</code> ở mọi luật đang dùng màu xanh đó.'],
      ['Show clearly which element has the focus when somebody uses the keyboard.', '<code>:focus-visible { outline: 3px solid orange; outline-offset: 2px; }</code>. Then walk through the page with Tab.',
        'Cho thấy rõ phần tử nào đang được chọn khi người dùng dùng bàn phím.', '<code>:focus-visible { outline: 3px solid orange; outline-offset: 2px; }</code>. Sau đó đi khắp trang bằng Tab.'],
      ['Style the table you added in lesson 1.1.', '<code>border-collapse: collapse</code>, padding for <code>th, td</code>, and <code>tbody tr:nth-child(even)</code> for the striped rows.',
        'Tạo kiểu cho bảng bạn thêm ở bài 1.1.', '<code>border-collapse: collapse</code>, padding cho <code>th, td</code>, và <code>tbody tr:nth-child(even)</code> cho các dòng xen màu.'],
    ],
  }) + bi(`<p>The cards still stand one under another and touch each other. ${bai('wed201c-flexbox-grid', 'Lesson 2.2')} puts them side by side. More on selectors: ${bai('wed201c-d2-6-selector-specificity', 'lesson 2.6')}; on boxes: ${bai('wed201c-d2-7-box-model', 'lesson 2.7')}.</p>`, `<p>Các thẻ vẫn xếp chồng và dính vào nhau. ${bai('wed201c-flexbox-grid', 'Bài 2.2')} sẽ xếp chúng cạnh nhau. Muốn sâu hơn về bộ chọn: ${bai('wed201c-d2-6-selector-specificity', 'bài 2.6')}; về hộp: ${bai('wed201c-d2-7-box-model', 'bài 2.7')}.</p>`),

  'wed201c-flexbox-grid': dung({
    mo: [['<h3>Practice: put the parts of Study Corner in place</h3><p>One idea makes both tools easy: you write the layout on the <b>parent</b>, and it arranges its <b>direct children</b>.</p>', '<h3>Thực hành: xếp các phần của Study Corner vào chỗ</h3><p>Một ý làm cho cả hai công cụ dễ hiểu: bạn viết bố cục ở <b>phần tử cha</b>, và nó sắp xếp các <b>con trực tiếp</b> của mình.</p>']],
    de: [
      ['Header in one row: name on the left, menu on the right.', 'Phần đầu nằm một hàng: tên bên trái, menu bên phải.'],
      ['Cards in columns. The number of columns follows the width of the window by itself.', 'Các thẻ xếp thành cột. Số cột tự theo bề rộng cửa sổ.'],
    ],
    buoc: [
      ['<p><b>1. Give the cards a parent of their own.</b> In <code>index.html</code>, put a <code>div</code> around the three articles, after the <code>h2</code>. Otherwise the title would become a cell of the grid too.</p>', '<p><b>1. Cho các thẻ một phần tử cha riêng.</b> Trong <code>index.html</code>, đặt một <code>div</code> bao ba article, sau <code>h2</code>. Không có nó thì tiêu đề cũng thành một ô của lưới.</p>'],
      html('<h2>Groups</h2>\n<div class="cards">\n  <article class="card">…</article>\n  <article class="card">…</article>\n  <article class="card">…</article>\n</div>'),
      ['<p><b>2. Add the layout</b> at the end of <code>style.css</code>:</p>', '<p><b>2. Thêm phần bố cục</b> vào cuối <code>style.css</code>:</p>'],
      tep('style.css', css(CSS_2)),
      ['<p><b>3. Read the long line slowly.</b> <code>repeat(auto-fit, minmax(240px, 1fr))</code> says: make as many columns as fit, none smaller than 240 px, and share the space that is left equally (<code>1fr</code> is one share).</p><p>Calculate it for a window of 768 px: <code>main</code> has 24 px of padding on each side, so 720 px remain. Three columns would need 3 × 240 + 2 × 16 = 752 px. That does not fit, so there are two columns of (720 - 16) / 2 = 352 px.</p>',
        '<p><b>3. Đọc chậm dòng dài.</b> <code>repeat(auto-fit, minmax(240px, 1fr))</code> nói: tạo nhiều cột hết mức vừa chỗ, không cột nào nhỏ hơn 240 px, phần còn dư thì chia đều (<code>1fr</code> là một phần).</p><p>Thử tính với cửa sổ 768 px: <code>main</code> có 24 px padding mỗi bên, nên còn 720 px. Ba cột cần 3 × 240 + 2 × 16 = 752 px. Không vừa, nên chỉ có hai cột, mỗi cột (720 - 16) / 2 = 352 px.</p>'],
    ],
    kq: [
      ['<p>Measured in Chromium, no horizontal scrolling at any width:</p>', '<p>Đo trong Chromium, không bề rộng nào bị cuộn ngang:</p>'],
      ['<table><thead><tr><th>Window</th><th>Columns</th><th>Width of each</th></tr></thead><tbody><tr><td>360 px</td><td>1</td><td>312 px</td></tr><tr><td>600 px</td><td>2</td><td>268 px</td></tr><tr><td>768 px</td><td>2</td><td>352 px</td></tr><tr><td>1200 px</td><td>3</td><td>about 307 px</td></tr></tbody></table>',
        '<table><thead><tr><th>Cửa sổ</th><th>Số cột</th><th>Mỗi cột rộng</th></tr></thead><tbody><tr><td>360 px</td><td>1</td><td>312 px</td></tr><tr><td>600 px</td><td>2</td><td>268 px</td></tr><tr><td>768 px</td><td>2</td><td>352 px</td></tr><tr><td>1200 px</td><td>3</td><td>khoảng 307 px</td></tr></tbody></table>'],
      ['<table><thead><tr><th>Question</th><th>Flexbox</th><th>Grid</th></tr></thead><tbody><tr><td>Directions</td><td>one: a row or a column</td><td>two: rows and columns together</td></tr><tr><td>Who decides the size?</td><td>mostly the content</td><td>mostly the lines you draw</td></tr><tr><td>Typical use</td><td>menu, buttons in a row, icon beside text</td><td>card list, photo gallery, whole page</td></tr><tr><td>Centre something</td><td><code>justify-content</code> + <code>align-items</code></td><td><code>place-items: center</code></td></tr></tbody></table>',
        '<table><thead><tr><th>Câu hỏi</th><th>Flexbox</th><th>Grid</th></tr></thead><tbody><tr><td>Mấy chiều</td><td>một: hàng hoặc cột</td><td>hai: hàng và cột cùng lúc</td></tr><tr><td>Ai quyết định kích thước?</td><td>chủ yếu là nội dung</td><td>chủ yếu là các đường bạn kẻ</td></tr><tr><td>Hay dùng cho</td><td>menu, dãy nút, biểu tượng cạnh chữ</td><td>danh sách thẻ, thư viện ảnh, cả trang</td></tr><tr><td>Căn giữa</td><td><code>justify-content</code> + <code>align-items</code></td><td><code>place-items: center</code></td></tr></tbody></table>'],
    ],
    loi: [
      [['<code>display: flex</code> changes nothing', '<code>display: flex</code> không đổi gì'], 'You wrote it on the child. It belongs to the parent of the things you want to arrange.', 'Bạn viết nó ở phần tử con. Nó thuộc về cha của những thứ bạn muốn xếp.'],
      [['<code>align-items: center</code> seems to do nothing', '<code>align-items: center</code> như không có tác dụng'], 'The parent is exactly as high as its content, so there is no room to move. Give it a height, for example <code>min-height: 60vh</code>.', 'Cha cao vừa bằng nội dung nên không có chỗ để dịch. Cho nó chiều cao, ví dụ <code>min-height: 60vh</code>.'],
      [['Left and right are swapped with up and down', 'Trái phải và trên dưới bị đổi vai'], 'With <code>flex-direction: column</code> the main direction is vertical, so <code>justify-content</code> now works vertically.', 'Với <code>flex-direction: column</code>, trục chính là chiều dọc, nên <code>justify-content</code> giờ tác động theo chiều dọc.'],
      [['A long word or a big image pushes the page wider', 'Một từ dài hoặc ảnh lớn đẩy trang rộng ra'], 'Items do not shrink below their content. Give the item <code>min-width: 0</code> and images <code>max-width: 100%</code>.', 'Phần tử không co nhỏ hơn nội dung. Cho nó <code>min-width: 0</code> và cho ảnh <code>max-width: 100%</code>.'],
    ],
    kiem: [
      ['Calculate the columns for a window of 1000 px, then check. Free width 952; three columns need 752, four need 1008. So three.', 'Tự tính số cột cho cửa sổ 1000 px rồi kiểm lại. Còn 952 px; ba cột cần 752, bốn cột cần 1008. Vậy là ba.'],
      ['In Elements press the small "grid" badge beside <code>.cards</code>: the browser draws the lines.', 'Trong Elements, bấm nhãn nhỏ "grid" cạnh <code>.cards</code>: trình duyệt vẽ các đường kẻ.'],
    ],
    tu: [
      ['Delete two of the three cards. The last one becomes as wide as the page. Stop that.', 'Change <code>auto-fit</code> to <code>auto-fill</code>: the empty columns stay and the card keeps its size.',
        'Xoá hai trong ba thẻ. Thẻ còn lại giãn hết bề ngang trang. Hãy ngăn việc đó.', 'Đổi <code>auto-fit</code> thành <code>auto-fill</code>: các cột trống được giữ và thẻ giữ kích thước.'],
      ['Add a link "Read more" that stays at the bottom of every card, even when the texts have different lengths.', 'Make the card itself <code>display: flex; flex-direction: column</code> and give the link <code>margin-top: auto</code>.',
        'Thêm link "Read more" luôn nằm sát đáy thẻ, kể cả khi chữ dài ngắn khác nhau.', 'Cho chính thẻ <code>display: flex; flex-direction: column</code> và cho link <code>margin-top: auto</code>.'],
      ['Draw a page with a sidebar of 240 px and content that takes the rest.', '<code>grid-template-columns: 240px 1fr</code>. Test it at 360 px too: it will be too narrow, and lesson 4.1 solves this.',
        'Dựng trang có cột bên 240 px và nội dung chiếm phần còn lại.', '<code>grid-template-columns: 240px 1fr</code>. Thử cả ở 360 px: sẽ quá chật, và bài 4.1 xử lý chuyện này.'],
    ],
  }) + bi(`<p>Next: ${bai('wed201c-javascript', 'lesson 3.1')} makes the page react. In depth: ${bai('wed201c-d2-10-flexbox', '2.10 Flexbox')} and ${bai('wed201c-d2-11-grid', '2.11 Grid')}.</p>`, `<p>Tiếp theo: ${bai('wed201c-javascript', 'bài 3.1')} làm cho trang biết phản hồi. Đi sâu: ${bai('wed201c-d2-10-flexbox', '2.10 Flexbox')} và ${bai('wed201c-d2-11-grid', '2.11 Grid')}.</p>`),

  'wed201c-javascript': dung({
    mo: [['<h3>Practice: make Study Corner react</h3><p>Almost every script on a page has the same three parts: <b>find</b> an element, <b>wait</b> for something to happen, <b>change</b> the page.</p>', '<h3>Thực hành: làm cho Study Corner biết phản hồi</h3><p>Gần như đoạn script nào trên trang cũng có ba phần: <b>tìm</b> phần tử, <b>chờ</b> chuyện gì đó xảy ra, <b>đổi</b> trang.</p>']],
    de: [
      ['The groups come from an array. A search box filters them while the user types.', 'Các nhóm lấy từ một mảng. Ô tìm kiếm lọc chúng ngay khi người dùng gõ.'],
      ['The form answers on the page, without reloading it.', 'Form trả lời ngay trên trang, không tải lại.'],
    ],
    buoc: [
      ['<p><b>1. Connect the script</b> in the head, after the CSS line. <code>defer</code> means: run it after the whole page has been read.</p>', '<p><b>1. Nối script</b> vào head, sau dòng CSS. <code>defer</code> nghĩa là: chạy sau khi đã đọc xong cả trang.</p>'],
      html('<script src="app.js" defer></script>'),
      ['<p><b>2. Prepare the places.</b> Replace the section of the groups. The three articles go away, because JavaScript will draw them:</p>', '<p><b>2. Chuẩn bị chỗ.</b> Thay phần các nhóm. Ba article được bỏ đi, vì JavaScript sẽ vẽ chúng:</p>'],
      html(HTML_3_NHOM),
      ['<p>In the form add an <code>id</code> and an empty line for the answer:</p>', '<p>Ở form, thêm <code>id</code> và một dòng trống cho câu trả lời:</p>'],
      html(HTML_3_FORM),
      ['<p><b>3. Write the script.</b></p>', '<p><b>3. Viết script.</b></p>'],
      tep('app.js', js(JS_1)),
      ['<p><b>4. Follow one letter.</b> The user types <code>j</code>. The browser fires <code>input</code>. The function reads <code>search.value</code>, keeps the groups whose name contains j, and calls <code>show</code>. <code>show</code> empties the list and draws only those. The data in <code>groups</code> never changes, so deleting the letter brings everything back.</p><p>Why <code>textContent</code> and not <code>innerHTML</code>? With <code>innerHTML</code>, a name typed by a user could contain tags and run code on your page. <code>textContent</code> always shows plain text.</p>',
        '<p><b>4. Theo dõi một chữ cái.</b> Người dùng gõ <code>j</code>. Trình duyệt phát sự kiện <code>input</code>. Hàm đọc <code>search.value</code>, giữ lại nhóm có tên chứa j, rồi gọi <code>show</code>. <code>show</code> làm trống danh sách và chỉ vẽ những nhóm đó. Dữ liệu trong <code>groups</code> không hề đổi, nên xoá chữ đi thì mọi thứ trở lại.</p><p>Vì sao dùng <code>textContent</code> mà không dùng <code>innerHTML</code>? Với <code>innerHTML</code>, tên do người dùng gõ có thể chứa thẻ và chạy mã trên trang của bạn. <code>textContent</code> luôn chỉ hiện chữ.</p>'],
    ],
    kq: [
      ['<table><thead><tr><th>You do</th><th>You see (Chromium)</th></tr></thead><tbody><tr><td>open the page</td><td>3 group(s)</td></tr><tr><td>type <code>java</code></td><td>2 group(s): JavaScript, Java basics</td></tr><tr><td>type <code>css</code></td><td>1 group(s): HTML and CSS</td></tr><tr><td>type <code>xyz</code></td><td>0 group(s)</td></tr><tr><td>name <code>A</code>, then Send</td><td>Please write your full name.</td></tr><tr><td>name <code>Lan</code>, then Send</td><td>Thank you, Lan. See you soon! The boxes are empty again and the address did not change.</td></tr></tbody></table>',
        '<table><thead><tr><th>Bạn làm</th><th>Bạn thấy (Chromium)</th></tr></thead><tbody><tr><td>mở trang</td><td>3 group(s)</td></tr><tr><td>gõ <code>java</code></td><td>2 group(s): JavaScript, Java basics</td></tr><tr><td>gõ <code>css</code></td><td>1 group(s): HTML and CSS</td></tr><tr><td>gõ <code>xyz</code></td><td>0 group(s)</td></tr><tr><td>tên <code>A</code> rồi Send</td><td>Please write your full name.</td></tr><tr><td>tên <code>Lan</code> rồi Send</td><td>Thank you, Lan. See you soon! Các ô trống lại và địa chỉ không đổi.</td></tr></tbody></table>'],
    ],
    loi: [
      ['<code>Cannot read properties of null (reading &#39;addEventListener&#39;)</code>', '<code>querySelector</code> found nothing. Either <code>defer</code> is missing, so the script ran before the page existed, or the id is spelled differently.', '<code>querySelector</code> không tìm thấy gì. Hoặc thiếu <code>defer</code> nên script chạy khi trang chưa có, hoặc id viết khác.'],
      [['The answer appears and disappears at once', 'Câu trả lời hiện rồi mất ngay'], '<code>event.preventDefault()</code> is missing: the browser sends the form and loads the page again.', 'Thiếu <code>event.preventDefault()</code>: trình duyệt gửi form và tải lại trang.'],
      [['The list grows with every letter', 'Danh sách dài thêm sau mỗi chữ'], 'You forgot <code>list.replaceChildren()</code> before drawing.', 'Quên <code>list.replaceChildren()</code> trước khi vẽ.'],
      [['Nothing works and the page is quiet', 'Không có gì chạy, trang im lặng'], 'Open the Console first. One red line stops the whole file. Its right side shows the file and the line.', 'Mở Console trước tiên. Một dòng đỏ làm dừng cả file. Bên phải dòng đó có tên file và số dòng.'],
    ],
    kiem: [
      ['Add a fourth group to the array. The page must show it, with no change in the HTML.', 'Thêm nhóm thứ tư vào mảng. Trang phải hiện nó mà không sửa HTML.'],
      ['Put <code>console.log(word)</code> in the search function and watch the Console while you type.', 'Đặt <code>console.log(word)</code> trong hàm tìm kiếm và nhìn Console khi gõ.'],
      ['Explain without the code: what are the three parts find, wait, change in the form?', 'Giải thích mà không nhìn mã: ba phần tìm, chờ, đổi ở form là những gì?'],
    ],
    tu: [
      ['Show "No group found" instead of an empty space.', 'In <code>show</code>: if <code>items.length === 0</code>, write the sentence into <code>count</code>.',
        'Hiện "No group found" thay vì khoảng trống.', 'Trong <code>show</code>: nếu <code>items.length === 0</code> thì ghi câu đó vào <code>count</code>.'],
      ['Add a button "Save" on every card that marks the card, using only one listener.', 'Listen on <code>#list</code>. In the handler use <code>event.target.closest("button")</code>, and return if it is null.',
        'Thêm nút "Save" trên mỗi thẻ để đánh dấu thẻ, chỉ dùng một listener.', 'Lắng nghe ở <code>#list</code>. Trong hàm xử lý dùng <code>event.target.closest("button")</code>, và dừng nếu nó là null.'],
      ['Remember the name after the page is closed.', '<code>localStorage.setItem("name", name)</code> on send, and read it with <code>getItem</code> when the page opens. It can be <code>null</code> the first time.',
        'Nhớ tên người dùng sau khi đóng trang.', '<code>localStorage.setItem("name", name)</code> khi gửi, và đọc bằng <code>getItem</code> khi mở trang. Lần đầu nó có thể là <code>null</code>.'],
    ],
  }) + bi(`<p>Next: ${bai('wed201c-responsive', 'lesson 4.1')} makes the page work on a phone. If arrays and functions are still new, read ${bai('wed201c-d3-6-ham-mang-vong-lap', 'lesson 3.6')} first. All about the DOM is in ${bai('wed201c-d3-7-dom-api', 'lesson 3.7')}.</p>`, `<p>Tiếp theo: ${bai('wed201c-responsive', 'bài 4.1')} làm cho trang dùng được trên điện thoại. Nếu mảng và hàm còn mới với bạn, đọc ${bai('wed201c-d3-6-ham-mang-vong-lap', 'bài 3.6')} trước. Mọi thứ về DOM nằm ở ${bai('wed201c-d3-7-dom-api', 'bài 3.7')}.</p>`),

  'wed201c-responsive': dung({
    mo: [['<h3>Practice: Study Corner on a phone</h3><p>Mobile-first means: the rules outside any media query are for the small screen. <code>@media (min-width: 768px)</code> then <b>adds</b> what a larger screen needs. You only add, you never undo.</p>', '<h3>Thực hành: Study Corner trên điện thoại</h3><p>Mobile-first nghĩa là: các luật nằm ngoài media query dành cho màn hình nhỏ. Sau đó <code>@media (min-width: 768px)</code> <b>thêm</b> những gì màn hình lớn cần. Bạn chỉ thêm, không phải gỡ ra.</p>']],
    de: [
      ['On a phone the menu is hidden behind a button. From 768 px it is always visible.', 'Trên điện thoại, menu ẩn sau một nút. Từ 768 px thì luôn hiện.'],
      ['The title grows smoothly with the screen. No width has a horizontal scroll bar.', 'Tiêu đề lớn dần theo màn hình. Không bề rộng nào có thanh cuộn ngang.'],
    ],
    buoc: [
      ['<p><b>1. Check the viewport line.</b> It has been in your head since lesson 1.1. On an emulated phone with a screen of 390 px, the page was laid out at <b>390 px with</b> the line and at <b>980 px without</b> it. At 980 px no phone rule works and the text is tiny.</p><p><b>2. Change the header.</b> The button has <code>aria-expanded</code>, so a screen reader can say whether the menu is open:</p>', '<p><b>1. Kiểm dòng viewport.</b> Nó có trong head từ bài 1.1. Trên điện thoại giả lập có màn hình 390 px, trang được dàn ở <b>390 px khi có</b> dòng này và ở <b>980 px khi không có</b>. Ở 980 px thì không luật nào cho điện thoại chạy, và chữ bé xíu.</p><p><b>2. Sửa header.</b> Nút có <code>aria-expanded</code> để trình đọc màn hình nói được menu đang mở hay đóng:</p>'],
      html(HTML_4),
      ['<p><b>3. Add to the end of <code>style.css</code>:</b></p>', '<p><b>3. Thêm vào cuối <code>style.css</code>:</b></p>'],
      tep('style.css', css(CSS_4)),
      ['<p><b>4. Add to the end of <code>app.js</code>.</b> JavaScript only switches a class on and off. How the menu looks stays in the CSS.</p>', '<p><b>4. Thêm vào cuối <code>app.js</code>.</b> JavaScript chỉ bật và tắt một class. Menu trông thế nào vẫn do CSS quyết định.</p>'],
      tep('app.js', js(JS_4)),
      ['<p><b>5. Read <code>clamp(1.6rem, 5vw, 2.6rem)</code>:</b> use 5% of the window width, but never less than 1.6rem (25.6 px) and never more than 2.6rem (41.6 px).</p>', '<p><b>5. Đọc <code>clamp(1.6rem, 5vw, 2.6rem)</code>:</b> dùng 5% bề rộng cửa sổ, nhưng không dưới 1.6rem (25,6 px) và không quá 2.6rem (41,6 px).</p>'],
    ],
    kq: [
      ['<table><thead><tr><th>Window</th><th>Button</th><th>Menu</th><th>Title size</th><th>Card columns</th></tr></thead><tbody><tr><td>360 px</td><td>visible</td><td>closed, opens under the name</td><td>25.6 px</td><td>1</td></tr><tr><td>767 px</td><td>visible</td><td>closed, opens under the name</td><td>38.35 px</td><td>2</td></tr><tr><td>768 px</td><td>hidden</td><td>always visible</td><td>38.4 px</td><td>2</td></tr><tr><td>1200 px</td><td>hidden</td><td>always visible</td><td>41.6 px</td><td>3</td></tr></tbody></table><p>Measured in Chromium; no width scrolls sideways. The cards needed no media query: the grid from lesson 2.2 already does it.</p>',
        '<table><thead><tr><th>Cửa sổ</th><th>Nút</th><th>Menu</th><th>Cỡ tiêu đề</th><th>Số cột thẻ</th></tr></thead><tbody><tr><td>360 px</td><td>hiện</td><td>đóng, mở ra dưới tên</td><td>25,6 px</td><td>1</td></tr><tr><td>767 px</td><td>hiện</td><td>đóng, mở ra dưới tên</td><td>38,35 px</td><td>2</td></tr><tr><td>768 px</td><td>ẩn</td><td>luôn hiện</td><td>38,4 px</td><td>2</td></tr><tr><td>1200 px</td><td>ẩn</td><td>luôn hiện</td><td>41,6 px</td><td>3</td></tr></tbody></table><p>Đo trong Chromium; không bề rộng nào cuộn ngang. Các thẻ không cần media query: lưới ở bài 2.2 đã lo việc đó.</p>'],
    ],
    loi: [
      [['It works when you narrow the window but not on a real phone', 'Thu nhỏ cửa sổ thì chạy, mở trên điện thoại thật thì không'], 'The viewport line is missing.', 'Thiếu dòng viewport.'],
      [['The media query has no effect', 'Media query không có tác dụng'], 'It stands <b>above</b> the normal rule. Both are equally strong, so the later one wins. Put media queries after the rules they change.', 'Nó nằm <b>trên</b> luật thường. Hai luật mạnh ngang nhau nên cái viết sau thắng. Đặt media query sau luật mà nó thay đổi.'],
      [['A horizontal scroll bar on the phone', 'Có thanh cuộn ngang trên điện thoại'], 'Something has a fixed width. Find it with <code>* { outline: 1px solid red; }</code>, then use <code>max-width: 100%</code>.', 'Có thứ gì đó mang bề rộng cố định. Tìm nó bằng <code>* { outline: 1px solid red; }</code>, rồi dùng <code>max-width: 100%</code>.'],
      [['The open menu is invisible to a screen reader', 'Trình đọc màn hình không biết menu đang mở'], '<code>aria-expanded</code> does not change. Update it at the same moment as the class.', '<code>aria-expanded</code> không đổi. Cập nhật nó cùng lúc với class.'],
    ],
    kiem: [
      ['DevTools, device toolbar: drag the width slowly from 320 to 1200. Stop wherever something looks wrong; that width is where your page needs a breakpoint.', 'DevTools, thanh thiết bị: kéo bề rộng chậm từ 320 đến 1200. Chỗ nào trông sai thì dừng lại; bề rộng đó là nơi trang cần breakpoint.'],
      ['Open the page on your own phone. If the phone is on the same Wi-Fi: the IP address of your computer, then <code>:5500</code>.', 'Mở trang bằng chính điện thoại của bạn. Nếu cùng Wi-Fi: gõ địa chỉ IP của máy tính, rồi <code>:5500</code>.'],
      ['Zoom the browser to 200%. Everything must still be readable, without sideways scrolling.', 'Phóng to trình duyệt 200%. Mọi thứ vẫn phải đọc được và không cuộn ngang.'],
    ],
    tu: [
      ['Close the menu after a link in it is pressed.', 'Listen on <code>#menu</code>. If the target is a link, remove <code>open</code> and set <code>aria-expanded</code> to <code>false</code>.',
        'Đóng menu sau khi bấm một liên kết trong đó.', 'Lắng nghe ở <code>#menu</code>. Nếu bấm trúng liên kết thì bỏ <code>open</code> và đặt <code>aria-expanded</code> thành <code>false</code>.'],
      ['From 900 px, show the groups and the form side by side.', 'Put both sections in one parent and give it <code>grid-template-columns: 2fr 1fr</code> inside the media query.',
        'Từ 900 px, cho phần nhóm và form nằm cạnh nhau.', 'Đặt hai section vào một phần tử cha và cho nó <code>grid-template-columns: 2fr 1fr</code> trong media query.'],
      ['Add dark colours for people whose system is dark.', '<code>@media (prefers-color-scheme: dark)</code>. It is one minute of work if the colours are variables, as in the first task of lesson 2.1.',
        'Thêm màu tối cho người dùng để máy ở chế độ tối.', '<code>@media (prefers-color-scheme: dark)</code>. Rất nhanh nếu màu đã nằm trong biến như câu đầu phần tự làm của bài 2.1.'],
    ],
  }) + bi(`<p>You now have a complete small site made by yourself. Put it online with ${bai('wed201c-a11y-xuat-ban', 'lesson 1.4')}, then plan a bigger one in ${bai('wed201c-capstone', 'lesson 5.1')}. In depth: ${bai('wed201c-d4-2-media-query', 'lesson 4.2')}.</p>`, `<p>Giờ bạn có một site nhỏ hoàn chỉnh do chính mình làm. Đưa nó lên mạng theo ${bai('wed201c-a11y-xuat-ban', 'bài 1.4')}, rồi lên kế hoạch cho site lớn hơn ở ${bai('wed201c-capstone', 'bài 5.1')}. Đi sâu: ${bai('wed201c-d4-2-media-query', 'bài 4.2')}.</p>`),

  'wed201c-capstone': bi(
    `<h3>A plan you can follow for one week</h3>
<table><thead><tr><th>Day</th><th>Work</th><th>Finished when</th></tr></thead><tbody>
<tr><td>1</td><td>Choose one visitor and one thing they want to do. Write the list of pages. Draw each page on paper, phone first.</td><td>somebody else understands the drawing without your help</td></tr>
<tr><td>2</td><td>HTML of all pages, real texts, no CSS</td><td>the validator shows no error and the headings make sense</td></tr>
<tr><td>3</td><td>Colours and fonts as variables, header, footer, layout for the phone</td><td>it looks right at 360 px</td></tr>
<tr><td>4</td><td>Media queries for tablet and laptop</td><td>no sideways scrolling from 320 to 1200 px</td></tr>
<tr><td>5</td><td>JavaScript: one useful thing, such as a filter or a form with messages</td><td>the Console is empty</td></tr>
<tr><td>6</td><td>Alt texts, keyboard, contrast, small images, Lighthouse</td><td>every red item is repaired or explained</td></tr>
<tr><td>7</td><td>Put it online, test on a phone, write the README</td><td>a friend can open the link</td></tr>
</tbody></table>
<h3>Subjects of the right size</h3>
<ul><li>A page for a small shop or café that you know: menu, opening hours, how to find it.</li><li>A site for a student club: groups, timetable, a form to join. You already have its beginning from lessons 1.1 to 4.1.</li><li>Your own portfolio: three projects, each with a picture, the problem and what you did. You will use this one when you look for a job.</li></ul>
<p>Three pages finished are better than ten pages half finished.</p>
<h3>Check your site as a strict reader</h3>
<table><thead><tr><th>Question</th><th>How to check</th></tr></thead><tbody>
<tr><td>Does every page have one <code>h1</code>, a <code>title</code> and a <code>lang</code>?</td><td>Elements tab, search with Ctrl+F</td></tr>
<tr><td>Can you do everything with the keyboard?</td><td>put the mouse away and use Tab and Enter</td></tr>
<tr><td>Do all links and images load?</td><td>Network tab, look for 404</td></tr>
<tr><td>Does a wrong form entry get a clear answer?</td><td>send it empty, then with a wrong email</td></tr>
<tr><td>Can you explain every line?</td><td>choose a line at random and say why it is there</td></tr>
</tbody></table>
<h3>If you are stuck</h3>
<p>Make the problem smaller: a new empty file with only the part that fails. In most cases you see the mistake before you finish it. The full process with examples: ${bai('wed201c-d5-2-pha-thiet-ke', '5.2 Design')}, ${bai('wed201c-d5-3-pha-code', '5.3 Code')}, ${bai('wed201c-d5-4-kiem-sua-nop', '5.4 Check and hand in')}.</p>`,
    `<h3>Kế hoạch cho một tuần</h3>
<table><thead><tr><th>Ngày</th><th>Việc</th><th>Xong khi</th></tr></thead><tbody>
<tr><td>1</td><td>Chọn một người xem và một việc họ muốn làm. Viết danh sách trang. Vẽ từng trang ra giấy, bản điện thoại trước.</td><td>người khác nhìn bản vẽ là hiểu, bạn không phải giải thích</td></tr>
<tr><td>2</td><td>HTML của mọi trang, chữ thật, chưa có CSS</td><td>trình kiểm chuẩn không báo lỗi và các tiêu đề đọc lên có nghĩa</td></tr>
<tr><td>3</td><td>Màu và phông chữ thành biến, phần đầu, phần cuối, bố cục cho điện thoại</td><td>trông ổn ở 360 px</td></tr>
<tr><td>4</td><td>Media query cho máy tính bảng và laptop</td><td>không cuộn ngang từ 320 đến 1200 px</td></tr>
<tr><td>5</td><td>JavaScript: một việc có ích, như bộ lọc hoặc form có thông báo</td><td>Console trống</td></tr>
<tr><td>6</td><td>Chữ alt, bàn phím, độ tương phản, ảnh nhẹ, Lighthouse</td><td>mục đỏ nào cũng đã sửa hoặc giải thích được</td></tr>
<tr><td>7</td><td>Đưa lên mạng, thử trên điện thoại, viết README</td><td>một người bạn mở được link</td></tr>
</tbody></table>
<h3>Đề tài vừa sức</h3>
<ul><li>Trang cho một quán hoặc cửa hàng nhỏ mà bạn biết: thực đơn, giờ mở cửa, đường đến.</li><li>Site cho một câu lạc bộ sinh viên: các nhóm, lịch, form đăng ký. Bạn đã có phần đầu từ bài 1.1 đến 4.1.</li><li>Portfolio của chính bạn: ba dự án, mỗi cái có một ảnh, vấn đề và việc bạn đã làm. Bạn sẽ dùng nó khi đi xin việc.</li></ul>
<p>Ba trang làm xong tốt hơn mười trang làm dở.</p>
<h3>Kiểm site của mình như một người khó tính</h3>
<table><thead><tr><th>Câu hỏi</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Trang nào cũng có một <code>h1</code>, có <code>title</code> và <code>lang</code> chứ?</td><td>thẻ Elements, tìm bằng Ctrl+F</td></tr>
<tr><td>Làm được mọi việc bằng bàn phím không?</td><td>cất chuột đi, dùng Tab và Enter</td></tr>
<tr><td>Liên kết và ảnh có tải đủ không?</td><td>thẻ Network, tìm 404</td></tr>
<tr><td>Điền form sai có được trả lời rõ không?</td><td>gửi khi trống, rồi gửi với email sai</td></tr>
<tr><td>Bạn giải thích được từng dòng không?</td><td>chọn đại một dòng và nói vì sao nó ở đó</td></tr>
</tbody></table>
<h3>Khi bị kẹt</h3>
<p>Hãy thu nhỏ vấn đề: một file mới, trống, chỉ có phần đang hỏng. Đa số trường hợp bạn thấy lỗi trước khi viết xong file đó. Quy trình đầy đủ có ví dụ: ${bai('wed201c-d5-2-pha-thiet-ke', '5.2 Thiết kế')}, ${bai('wed201c-d5-3-pha-code', '5.3 Viết mã')}, ${bai('wed201c-d5-4-kiem-sua-nop', '5.4 Kiểm và nộp')}.</p>`,
  ),

  'wed201c-final-exam-fe': bi(
    `<h3>What to know for the 60 questions</h3>
<p>You have one minute for each question. These points come from the content of the course; the real paper may ask others.</p>
<table><thead><tr><th>Topic</th><th>Answer without thinking</th></tr></thead><tbody>
<tr><td>HTML</td><td><code>alt</code> describes an image; <code>for</code> matches the <code>id</code>; <code>main</code> appears once; <code>name</code> is what the form sends</td></tr>
<tr><td>Selectors</td><td><code>.a .b</code> means b inside a; <code>.a.b</code> means one element with both classes; id beats class beats tag</td></tr>
<tr><td>Box model</td><td>from inside to outside: content, padding, border, margin; <code>border-box</code> puts padding and border into the width</td></tr>
<tr><td>Units</td><td><code>rem</code> follows the root font size, <code>em</code> the element's own font size, <code>vw</code> the window</td></tr>
<tr><td>Position</td><td><code>absolute</code> looks for the nearest ancestor with a position; <code>fixed</code> normally stays with the window</td></tr>
<tr><td>Flex and Grid</td><td><code>justify-content</code> works along the main axis, <code>align-items</code> across it</td></tr>
<tr><td>JavaScript</td><td><code>===</code> compares type too; an array starts at 0; <code>const</code> cannot be assigned again, but its content can change</td></tr>
<tr><td>Responsive</td><td>mobile-first uses <code>min-width</code>; without the viewport line a phone pretends to be wide</td></tr>
</tbody></table>
<h3>Three small questions to warm up</h3>
<ol>
<li>A box has <code>width: 200px; padding: 10px; border: 5px solid</code> and no <code>box-sizing</code>. How wide is it?<details><summary>Answer</summary><p>230 px: 200 + 2 × 10 + 2 × 5.</p></details></li>
<li>What does <code>"5" + 1</code> give in JavaScript?<details><summary>Answer</summary><p>The text <code>"51"</code>. With a text on one side, <code>+</code> joins. <code>"5" - 1</code> gives the number 4.</p></details></li>
<li><code>p { color: red }</code> comes after <code>.note { color: blue }</code>. Which colour has <code>&lt;p class="note"&gt;</code>?<details><summary>Answer</summary><p>Blue. A class is stronger than a tag, so the order does not matter.</p></details></li>
</ol>
<h3>The last week</h3>
<ol><li>Do the quiz of each chapter again. Write down only the questions you got wrong.</li><li>For each of them read the matching lesson and make a small file that proves the answer.</li><li>Do the mock paper ${bai('wed201c-d6-4-quiz', 'T.4')} with a clock.</li><li>Do not forget the other half: ${bai('wed201c-d6-3-lab', 'the practical mock paper, T.3')}.</li></ol>`,
    `<h3>Cần nắm gì cho 60 câu</h3>
<p>Mỗi câu bạn có một phút. Các ý này rút từ nội dung môn học; đề thật có thể hỏi điều khác.</p>
<table><thead><tr><th>Chủ đề</th><th>Phải trả lời được ngay</th></tr></thead><tbody>
<tr><td>HTML</td><td><code>alt</code> mô tả ảnh; <code>for</code> khớp với <code>id</code>; <code>main</code> chỉ có một; <code>name</code> là tên form gửi đi</td></tr>
<tr><td>Bộ chọn</td><td><code>.a .b</code> là b nằm trong a; <code>.a.b</code> là một phần tử có cả hai class; id thắng class, class thắng thẻ</td></tr>
<tr><td>Mô hình hộp</td><td>từ trong ra ngoài: content, padding, border, margin; <code>border-box</code> tính padding và border vào width</td></tr>
<tr><td>Đơn vị</td><td><code>rem</code> theo cỡ chữ gốc, <code>em</code> theo cỡ chữ của chính phần tử, <code>vw</code> theo cửa sổ</td></tr>
<tr><td>Định vị</td><td><code>absolute</code> tìm tổ tiên gần nhất có position; <code>fixed</code> thường đứng yên theo cửa sổ</td></tr>
<tr><td>Flex và Grid</td><td><code>justify-content</code> theo trục chính, <code>align-items</code> theo trục vuông góc</td></tr>
<tr><td>JavaScript</td><td><code>===</code> so cả kiểu; mảng bắt đầu từ 0; <code>const</code> không gán lại được, nhưng nội dung bên trong vẫn đổi được</td></tr>
<tr><td>Responsive</td><td>mobile-first dùng <code>min-width</code>; thiếu dòng viewport thì điện thoại giả làm màn hình rộng</td></tr>
</tbody></table>
<h3>Ba câu nhỏ để khởi động</h3>
<ol>
<li>Hộp có <code>width: 200px; padding: 10px; border: 5px solid</code> và không có <code>box-sizing</code>. Nó rộng bao nhiêu?<details><summary>Đáp án</summary><p>230 px: 200 + 2 × 10 + 2 × 5.</p></details></li>
<li><code>"5" + 1</code> trong JavaScript ra gì?<details><summary>Đáp án</summary><p>Chuỗi <code>"51"</code>. Có một bên là chữ thì <code>+</code> nối lại. <code>"5" - 1</code> thì ra số 4.</p></details></li>
<li><code>p { color: red }</code> viết sau <code>.note { color: blue }</code>. Thẻ <code>&lt;p class="note"&gt;</code> màu gì?<details><summary>Đáp án</summary><p>Xanh. Class mạnh hơn thẻ nên thứ tự không quan trọng.</p></details></li>
</ol>
<h3>Tuần cuối</h3>
<ol><li>Làm lại quiz của từng chương. Chỉ ghi lại những câu bạn sai.</li><li>Với mỗi câu đó, đọc lại bài tương ứng và viết một file nhỏ chứng minh đáp án.</li><li>Làm đề thử ${bai('wed201c-d6-4-quiz', 'T.4')} có bấm giờ.</li><li>Đừng quên nửa còn lại: ${bai('wed201c-d6-3-lab', 'đề thực hành mô phỏng, T.3')}.</li></ol>`,
  ),
};
