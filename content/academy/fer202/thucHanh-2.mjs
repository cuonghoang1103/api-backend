/** FER202 · phần làm từng bước cho Exercise 16, 17, 18, 20, 21, 22, 23, 26, 27, 24. Mã: ./thucHanh-ma.mjs (đã chạy thật 26/12/2026). */
import { dung, js, bash, json, out, tep, cacTep } from './_thucHanh.mjs';
import { MA } from './thucHanh-ma.mjs';

const bai = (slug, chu) => `<a href="/courses/front-end-web-development-with-react/learn?lessonSlug=${slug}">${chu}</a>`;
const J = MA.ex26['db.json'];

export default {
  'fer202-6-ex16-event-handling': dung({
    mo: [['<p>The demo above uses <code>alert</code>, which stops the page and hides the order of events. The version below writes every event into a list, so you can <b>see</b> the order.</p>', '<p>Bản demo ở trên dùng <code>alert</code>, vừa chặn trang vừa che mất thứ tự sự kiện. Bản dưới đây ghi mỗi sự kiện vào một danh sách, nên bạn <b>nhìn thấy</b> được thứ tự.</p>']],
    de: [
      ['Attach handlers for click, typing, a key press and submit.', 'Gắn hàm xử lý cho bấm chuột, gõ chữ, nhấn phím và gửi form.'],
      ['Pass a value to a handler, stop the page from reloading, and stop an event from travelling up.', 'Truyền giá trị cho hàm xử lý, chặn trang tải lại, và chặn sự kiện lan lên trên.'],
    ],
    buoc: [
      ['<p><b>1.</b> You give React a <b>function</b>, and React calls it later. <code>onClick={save}</code> gives the function. <code>onClick={save()}</code> calls it now. When you need to pass a value, wrap it: <code>onClick={() =&gt; sayHello("React")}</code>.</p><p><b>2.</b> The function receives an event object <code>e</code>. Three things you use every week: <code>e.target.value</code> (the text in the box), <code>e.key</code> (the key) and <code>e.preventDefault()</code> (cancel what the browser does by itself).</p><p><b>3.</b> An event starts at the element you clicked and travels up through its parents. This is called <b>bubbling</b>. <code>e.stopPropagation()</code> ends the journey.</p>',
        '<p><b>1.</b> Bạn đưa cho React một <b>hàm</b>, React sẽ gọi sau. <code>onClick={save}</code> là đưa hàm. <code>onClick={save()}</code> là gọi ngay. Khi cần truyền giá trị thì bọc lại: <code>onClick={() =&gt; sayHello("React")}</code>.</p><p><b>2.</b> Hàm nhận một object sự kiện <code>e</code>. Ba thứ tuần nào bạn cũng dùng: <code>e.target.value</code> (chữ trong ô), <code>e.key</code> (phím) và <code>e.preventDefault()</code> (huỷ việc trình duyệt tự làm).</p><p><b>3.</b> Sự kiện bắt đầu ở phần tử bạn bấm rồi đi lên qua các phần tử cha. Việc này gọi là <b>nổi bọt (bubbling)</b>. <code>e.stopPropagation()</code> chấm dứt chuyến đi đó.</p>'],
      tep('src/App.jsx', js(MA.ex16['App.jsx'])),
      ['<p><code>write</code> uses <code>(old) =&gt; [...old, line]</code> because one click can write two lines. With <code>[...log, line]</code> the second line would replace the first. ' + bai('fer202-6-ex18-state-snapshot', 'Exercise 18') + ' explains why.</p>', '<p><code>write</code> dùng <code>(old) =&gt; [...old, line]</code> vì một lần bấm có thể ghi hai dòng. Nếu viết <code>[...log, line]</code> thì dòng thứ hai đè mất dòng đầu. ' + bai('fer202-6-ex18-state-snapshot', 'Exercise 18') + ' giải thích vì sao.</p>'],
    ],
    kq: [
      ['<p>Do this in order: press Say hello, type <code>abc</code> and press Enter, press Bubbles, press Stops. The list shows:</p>', '<p>Làm lần lượt: bấm Say hello, gõ <code>abc</code> rồi Enter, bấm Bubbles, bấm Stops. Danh sách hiện:</p>'],
      out('1. Hello React\n2. submitted: abc\n3. inner A\n4. outer\n5. inner B'),
      ['<p>Bubbles wrote two lines, from the inside to the outside. Stops wrote only one. Esc empties the box.</p>', '<p>Bubbles ghi hai dòng, từ trong ra ngoài. Stops chỉ ghi một. Phím Esc làm trống ô nhập.</p>'],
    ],
    loi: [
      [['The handler runs when the page opens, not on click', 'Hàm chạy lúc mở trang chứ không phải lúc bấm'], 'You called it: <code>onClick={sayHello("React")}</code>. Wrap it in an arrow function.', 'Bạn đã gọi nó: <code>onClick={sayHello("React")}</code>. Bọc trong hàm mũi tên.'],
      ['<code>Expected &#96;onClick&#96; listener to be a function, instead got a value of &#96;string&#96; type</code>', 'You wrote <code>onclick="save()"</code> as in HTML. In JSX: <code>onClick={save}</code>.', 'Bạn viết kiểu HTML <code>onClick="save()"</code>. Trong JSX: <code>onClick={save}</code>.'],
      [['A Delete or Close button sends the form', 'Nút Delete hay Close lại gửi form'], 'A button inside a form has the type submit by default. Give it <code>type="button"</code>.', 'Nút nằm trong form mặc định có kiểu submit. Cho nó <code>type="button"</code>.'],
      [['Clicking Delete on a card also opens the card', 'Bấm Delete trên thẻ lại mở luôn thẻ'], 'The click bubbles to the card. Use <code>e.stopPropagation()</code> in the button.', 'Cú bấm nổi bọt lên thẻ. Dùng <code>e.stopPropagation()</code> ở nút.'],
    ],
    kiem: [
      ['Before pressing Bubbles, write down the two lines you expect and their order.', 'Trước khi bấm Bubbles, viết ra hai dòng bạn đoán và thứ tự của chúng.'],
      ['Remove <code>e.preventDefault()</code> and press Send: the list disappears because the page reloads. Put it back.', 'Bỏ <code>e.preventDefault()</code> rồi bấm Send: danh sách biến mất vì trang tải lại. Trả lại như cũ.'],
    ],
    tu: [
      ['Send the text with Ctrl+Enter from a textarea.', 'In <code>onKeyDown</code> check <code>e.ctrlKey &amp;&amp; e.key === "Enter"</code>. On a Mac check <code>e.metaKey</code> too.',
        'Gửi chữ bằng Ctrl+Enter từ ô nhập nhiều dòng.', 'Trong <code>onKeyDown</code>, kiểm <code>e.ctrlKey &amp;&amp; e.key === "Enter"</code>. Trên Mac kiểm thêm <code>e.metaKey</code>.'],
      ['Build a window that closes when you click the dark background but not when you click inside it.', 'Put the close handler on the background. Close only if <code>e.target === e.currentTarget</code>.',
        'Làm một cửa sổ đóng khi bấm nền tối nhưng không đóng khi bấm bên trong.', 'Gắn hàm đóng ở nền. Chỉ đóng khi <code>e.target === e.currentTarget</code>.'],
      ['Write one <code>change</code> function for three boxes: name, email, phone.', 'Give each box a <code>name</code> and use <code>[e.target.name]: e.target.value</code>.',
        'Viết một hàm <code>change</code> dùng chung cho ba ô: tên, email, điện thoại.', 'Cho mỗi ô một <code>name</code> và dùng <code>[e.target.name]: e.target.value</code>.'],
    ],
  }),

  'fer202-6-ex17-render-commit': dung({
    mo: [['<p>Compare it with a restaurant. <b>Trigger</b>: you order. <b>Render</b>: the kitchen prepares the plate, that is, React calls your function and gets JSX. <b>Commit</b>: the waiter puts the plate on the table, that is, React changes the real page. The kitchen can work without anything on the table changing.</p>', '<p>Hãy so với một quán ăn. <b>Trigger</b>: bạn gọi món. <b>Render</b>: bếp chuẩn bị đĩa, tức là React gọi hàm của bạn và nhận JSX. <b>Commit</b>: người phục vụ đặt đĩa lên bàn, tức là React sửa trang thật. Bếp có thể làm việc mà trên bàn không có gì thay đổi.</p>']],
    de: [
      ['Make the three steps visible in the Console.', 'Làm cho ba bước hiện ra trong Console.'],
      ['Prove that a render does not always change the page.', 'Chứng minh rằng render không phải lúc nào cũng làm trang thay đổi.'],
    ],
    buoc: [
      ['<p><b>1.</b> For this lesson only, remove <code>&lt;StrictMode&gt;</code> from the entry file. In development it renders everything twice, which makes the output hard to read.</p><p><b>2.</b> Paste the component. <code>console.log</code> in the body of the function runs during render. The one in <code>useEffect</code> runs after commit.</p>', '<p><b>1.</b> Riêng bài này, bỏ <code>&lt;StrictMode&gt;</code> ở file khởi động. Khi phát triển nó render mọi thứ hai lần nên khó đọc kết quả.</p><p><b>2.</b> Dán component. <code>console.log</code> trong thân hàm chạy lúc render. Cái nằm trong <code>useEffect</code> chạy sau commit.</p>'],
      tep('src/App.jsx', js(MA.ex17['App.jsx'])),
      ['<p><b>3.</b> Open the Console, clear it, and press the buttons one at a time. Guess the lines first.</p>', '<p><b>3.</b> Mở Console, xoá sạch, rồi bấm từng nút một. Đoán trước các dòng rồi mới bấm.</p>'],
    ],
    kq: [
      ['<p>Real Console output with React 18.3.1:</p>', '<p>Kết quả Console thật với React 18.3.1:</p>'],
      out('open the page     render App 0 · render Price 100 · committed 0\npress Count       render App 1 · render Price 100 · committed 1\npress Same value  render App 1\npress it again    (nothing)\npress Raise price render App 1 · render Price 110'),
      ['<ul><li><b>Count</b> also renders <code>Price</code>, although the price did not change: when a parent renders, its children render too.</li><li>In the real page only <b>one</b> text changed (measured with a MutationObserver). The word you typed in the box is still there, because React did not touch the box.</li><li><b>Same value</b>: React may call your function once more to be sure, but nothing is committed. After that it does not even call it.</li><li>With <code>StrictMode</code> every render line appears twice. That is normal and only happens in development.</li></ul>',
        '<ul><li><b>Count</b> làm <code>Price</code> render theo dù giá không đổi: cha render thì con cũng render.</li><li>Trên trang thật chỉ <b>một</b> chỗ chữ thay đổi (đo bằng MutationObserver). Chữ bạn gõ trong ô vẫn còn, vì React không đụng tới ô đó.</li><li><b>Same value</b>: React có thể gọi hàm thêm một lần cho chắc, nhưng không commit gì. Những lần sau nó không gọi nữa.</li><li>Có <code>StrictMode</code> thì mỗi dòng render hiện hai lần. Chuyện này bình thường và chỉ xảy ra khi phát triển.</li></ul>'],
    ],
    loi: [
      [['Every line appears twice', 'Dòng nào cũng hiện hai lần'], '<code>StrictMode</code> is on. It is not a bug.', '<code>StrictMode</code> đang bật. Đây không phải lỗi.'],
      ['<code>Too many re-renders</code>', 'You set state in the body of the function. Render sets state, which renders again, without end. Set state in a handler or an effect.', 'Bạn đặt state ngay trong thân hàm. Render đặt state, state lại gây render, không dừng. Hãy đặt state trong hàm xử lý hoặc effect.'],
      [['You try to save time by avoiding every render', 'Bạn cố tránh mọi lần render cho nhanh'], 'A render that changes nothing is usually very cheap. Measure with the Profiler first.', 'Một lần render không đổi gì thường rất rẻ. Hãy đo bằng Profiler trước.'],
    ],
    kiem: [
      ['Say in one sentence: the difference between render and commit.', 'Nói trong một câu: render khác commit ở đâu.'],
      ['Which three things can start a render? (first display, a state change, a render of the parent)', 'Ba việc nào có thể gây ra render? (hiện lần đầu, state đổi, cha render)'],
    ],
    tu: [
      ['Stop <code>Price</code> from rendering when only the count changes.', 'Wrap it: <code>const Price = memo(function Price({ value }) { … })</code>. Then press Count and read the Console.',
        'Làm cho <code>Price</code> không render khi chỉ có count đổi.', 'Bọc lại: <code>const Price = memo(function Price({ value }) { … })</code>. Sau đó bấm Count và đọc Console.'],
      ['Record one press of Count with the React DevTools Profiler and find the time of the commit.', 'Install the React Developer Tools extension, open the Profiler tab, press the round button, press Count, press the round button again.',
        'Ghi lại một lần bấm Count bằng Profiler của React DevTools và tìm thời gian commit.', 'Cài tiện ích React Developer Tools, mở thẻ Profiler, bấm nút tròn, bấm Count, bấm nút tròn lần nữa.'],
    ],
  }),

  'fer202-6-ex18-state-snapshot': dung({
    mo: [['<p>The rule in one sentence: <b>inside one render, <code>count</code> is a constant</b>. <code>setCount</code> does not change it. It asks React for a new render, and only the next render gets the new number.</p>', '<p>Quy tắc trong một câu: <b>trong một lần render, <code>count</code> là hằng số</b>. <code>setCount</code> không sửa nó. Nó xin React một lần render mới, và chỉ lần render sau mới có số mới.</p>']],
    de: [
      ['Show the mistake: three calls, only +1.', 'Cho thấy lỗi: gọi ba lần mà chỉ cộng 1.'],
      ['Correct it with an updater function, and see that a timer also reads the old number.', 'Sửa bằng hàm updater, và thấy rằng bộ hẹn giờ cũng đọc số cũ.'],
    ],
    buoc: [
      ['<p>Paste this component, open the Console, and press the buttons from left to right.</p>', '<p>Dán component này, mở Console, rồi bấm các nút từ trái sang phải.</p>'],
      tep('src/App.jsx', js(MA.ex18['App.jsx'])),
      ['<p>Now read what React puts in its queue. Suppose <code>count</code> is 4 when you press "+5 then +1":</p><table><thead><tr><th>In the queue</th><th>Value before</th><th>Value after</th></tr></thead><tbody><tr><td>replace with 9 (4 + 5)</td><td>4</td><td>9</td></tr><tr><td><code>c =&gt; c + 1</code></td><td>9</td><td>10</td></tr></tbody></table><p>A plain value means "replace". A function means "take the newest value and calculate".</p>',
        '<p>Bây giờ đọc xem React xếp gì vào hàng đợi. Giả sử <code>count</code> đang là 4 khi bạn bấm "+5 then +1":</p><table><thead><tr><th>Trong hàng đợi</th><th>Giá trị trước</th><th>Giá trị sau</th></tr></thead><tbody><tr><td>thay bằng 9 (4 + 5)</td><td>4</td><td>9</td></tr><tr><td><code>c =&gt; c + 1</code></td><td>9</td><td>10</td></tr></tbody></table><p>Truyền giá trị nghĩa là "thay thế". Truyền hàm nghĩa là "lấy giá trị mới nhất rồi tính".</p>'],
    ],
    kq: [
      out('press            page   console\n+3 (wrong)       1      right after set: 0\n+3               4\n+5 then +1       10\nLater            11     (one second later) in timeout: 10'),
      ['<p>The timer prints 10 while the page shows 11. The function in the timer was made during the render in which <code>count</code> was 10, and it keeps that number.</p>', '<p>Bộ hẹn giờ in 10 trong khi trang hiện 11. Hàm trong bộ hẹn giờ được tạo ở lần render mà <code>count</code> là 10, và nó giữ con số đó.</p>'],
    ],
    loi: [
      [['<code>console.log</code> right after <code>setCount</code> shows the old number', '<code>console.log</code> ngay sau <code>setCount</code> hiện số cũ'], 'Correct behaviour. Keep the new value in a variable: <code>const next = count + 1; setCount(next);</code> and use <code>next</code>.', 'Đúng như thiết kế. Giữ giá trị mới trong một biến: <code>const next = count + 1; setCount(next);</code> rồi dùng <code>next</code>.'],
      [['A clock made with <code>setInterval</code> stops at 1', 'Đồng hồ dùng <code>setInterval</code> đứng ở 1'], 'The effect ran once and always reads 0. Write <code>setSeconds((s) =&gt; s + 1)</code>.', 'Effect chỉ chạy một lần nên luôn đọc số 0. Viết <code>setSeconds((s) =&gt; s + 1)</code>.'],
      [['Two changes to an object, only the last one stays', 'Sửa object hai lần, chỉ còn lần cuối'], 'Both copied the same old object. Use <code>setForm((f) =&gt; ({ ...f, name }))</code>.', 'Cả hai đều chép cùng object cũ. Dùng <code>setForm((f) =&gt; ({ ...f, name }))</code>.'],
    ],
    kiem: [
      ['Without running it: from 0, what does <code>setCount(count + 1); setCount((c) =&gt; c + 1); setCount(count + 1);</code> give? (1: the last line replaces everything with 0 + 1)', 'Không chạy: từ 0, <code>setCount(count + 1); setCount((c) =&gt; c + 1); setCount(count + 1);</code> cho ra mấy? (1: dòng cuối thay tất cả bằng 0 + 1)'],
      ['How many renders does one press of "+3" cause? (one; React waits until the handler ends)', 'Một lần bấm "+3" gây mấy lần render? (một; React đợi hàm xử lý chạy xong)'],
    ],
    tu: [
      ['Build a stopwatch with Start, Stop and Reset.', 'Keep the interval id in <code>useRef</code>. Use the updater form inside the interval and clear it on Stop.',
        'Làm đồng hồ bấm giờ có Start, Stop và Reset.', 'Giữ id của interval trong <code>useRef</code>. Dùng dạng updater bên trong interval và xoá nó khi Stop.'],
      ['Write a "like" button that cannot go wrong when pressed very fast while a request is running.', 'Use the updater form when the answer arrives, because the number may have changed since the press.',
        'Viết nút "like" không sai số khi bấm rất nhanh trong lúc yêu cầu đang chạy.', 'Dùng dạng updater khi có kết quả trả về, vì con số có thể đã đổi kể từ lúc bấm.'],
    ],
  }),

  'fer202-9-ex20-decoupling-routes': dung({
    mo: [['<p>The piece above shows the idea in two files. Here is a project you can run, in which every feature owns a folder with its own routes. It behaves the same with React Router 6.28 and 7.18.</p>', '<p>Đoạn ở trên cho thấy ý tưởng trong hai file. Đây là dự án chạy được, mỗi tính năng có thư mục và route riêng. Nó chạy giống nhau với React Router 6.28 và 7.18.</p>']],
    de: [
      ['Take the route list out of <code>App</code> and split it by feature.', 'Đưa danh sách route ra khỏi <code>App</code> và chia theo tính năng.'],
      ['Every page keeps the same navigation bar. An unknown address shows "Page not found".', 'Trang nào cũng giữ cùng một thanh điều hướng. Địa chỉ lạ thì hiện "Page not found".'],
    ],
    buoc: [
      ['<p><b>1.</b> <code>npm install react-router-dom</code>. Wrap the app in <code>BrowserRouter</code> once, in the entry file:</p>', '<p><b>1.</b> <code>npm install react-router-dom</code>. Bọc app trong <code>BrowserRouter</code> một lần, ở file khởi động:</p>'],
      tep('src/main.jsx', js(MA.ex20['main.jsx'])),
      ['<p><b>2.</b> The layout holds what never changes. <code>&lt;Outlet /&gt;</code> is the empty place where the matching page appears.</p>', '<p><b>2.</b> Layout giữ phần không đổi. <code>&lt;Outlet /&gt;</code> là chỗ trống để trang khớp địa chỉ hiện vào.</p>'],
      tep('src/Layout.jsx', js(MA.ex20['Layout.jsx'])),
      ['<p><b>3.</b> Each feature exports an array of <code>&lt;Route&gt;</code> elements. They are items of an array, so each needs a <code>key</code>. Paths inside a parent are written without the first slash. <code>index</code> means "the page for the address of the parent itself".</p>', '<p><b>3.</b> Mỗi tính năng export một mảng các phần tử <code>&lt;Route&gt;</code>. Chúng là phần tử của mảng nên cần <code>key</code>. Đường dẫn bên trong route cha viết không có dấu gạch chéo đầu. <code>index</code> nghĩa là "trang cho đúng địa chỉ của route cha".</p>'],
      tep('src/features/general/routes.jsx', js(MA.ex20['features/general/routes.jsx'])),
      tep('src/features/products/routes.jsx', js(MA.ex20['features/products/routes.jsx'])),
      ['<p><b>4.</b> <code>App</code> only puts the pieces together. A new feature means one new import and one new line.</p>', '<p><b>4.</b> <code>App</code> chỉ ghép các phần. Thêm tính năng mới nghĩa là thêm một dòng import và một dòng ghép.</p>'],
      tep('src/App.jsx', js(MA.ex20['App.jsx'])),
    ],
    kq: [
      ['<table><thead><tr><th>Address</th><th>Page</th><th>Marked link</th></tr></thead><tbody><tr><td><code>/</code></td><td>Home</td><td>Home</td></tr><tr><td><code>/about</code></td><td>About</td><td>About</td></tr><tr><td><code>/products</code></td><td>Products, All products</td><td>Products</td></tr><tr><td><code>/products/new</code></td><td>Products, Add a product</td><td>Products</td></tr><tr><td><code>/abc</code></td><td>Page not found</td><td>none</td></tr></tbody></table><p>With version 6 you may see two yellow "Future Flag Warning" lines. They only announce version 7.</p>',
        '<table><thead><tr><th>Địa chỉ</th><th>Trang</th><th>Link được đánh dấu</th></tr></thead><tbody><tr><td><code>/</code></td><td>Home</td><td>Home</td></tr><tr><td><code>/about</code></td><td>About</td><td>About</td></tr><tr><td><code>/products</code></td><td>Products, All products</td><td>Products</td></tr><tr><td><code>/products/new</code></td><td>Products, Add a product</td><td>Products</td></tr><tr><td><code>/abc</code></td><td>Page not found</td><td>không có</td></tr></tbody></table><p>Với bản 6, bạn có thể thấy hai dòng vàng "Future Flag Warning". Chúng chỉ báo trước về bản 7.</p>'],
    ],
    loi: [
      ['<code>useRoutes() may be used only in the context of a &lt;Router&gt; component</code>', '<code>BrowserRouter</code> is missing in the entry file.', 'Thiếu <code>BrowserRouter</code> ở file khởi động.'],
      ['<code>[ProductRoutes] is not a &lt;Route&gt; component</code>', 'You wrote a component <code>&lt;ProductRoutes /&gt;</code> inside <code>&lt;Routes&gt;</code>. Only <code>Route</code> and fragments are allowed there, so export an array and write <code>{productRoutes}</code>.', 'Bạn viết component <code>&lt;ProductRoutes /&gt;</code> trong <code>&lt;Routes&gt;</code>. Ở đó chỉ nhận <code>Route</code> và fragment, nên hãy export mảng và viết <code>{productRoutes}</code>.'],
      [['The address changes but the inner page is empty', 'Địa chỉ đổi nhưng phần trong trống'], 'The parent has no <code>&lt;Outlet /&gt;</code>.', 'Route cha không có <code>&lt;Outlet /&gt;</code>.'],
      [['The Home link is always marked', 'Link Home lúc nào cũng được đánh dấu'], 'Every address starts with <code>/</code>. Add <code>end</code> to that <code>NavLink</code>.', 'Địa chỉ nào cũng bắt đầu bằng <code>/</code>. Thêm <code>end</code> vào <code>NavLink</code> đó.'],
    ],
    kiem: [
      ['Type <code>/products/new</code> straight into the address bar and press Enter. It must work without going through the menu.', 'Gõ thẳng <code>/products/new</code> vào thanh địa chỉ rồi Enter. Nó phải chạy mà không cần đi qua menu.'],
      ['<code>App.jsx</code> does not import any page, only route lists.', '<code>App.jsx</code> không import trang nào, chỉ import danh sách route.'],
    ],
    tu: [
      ['Add a feature <code>cart</code> with the address <code>/cart</code>.', 'One new folder, one new array, two new lines in <code>App</code>, one link in the layout.',
        'Thêm tính năng <code>cart</code> có địa chỉ <code>/cart</code>.', 'Một thư mục mới, một mảng mới, hai dòng mới trong <code>App</code>, một link trong layout.'],
      ['Allow <code>/products/new</code> only for a signed-in person.', 'Write a component that returns <code>&lt;Outlet /&gt;</code> or <code>&lt;Navigate to="/" replace /&gt;</code>, and use it as the parent <code>element</code>.',
        'Chỉ cho người đã đăng nhập vào <code>/products/new</code>.', 'Viết component trả về <code>&lt;Outlet /&gt;</code> hoặc <code>&lt;Navigate to="/" replace /&gt;</code>, rồi dùng nó làm <code>element</code> của route cha.'],
    ],
  }),

  'fer202-9-ex21-resource-ids': dung({
    de: [
      ['A list of users. Clicking a name opens <code>/users/:id</code> and shows that user.', 'Danh sách người dùng. Bấm vào tên thì mở <code>/users/:id</code> và hiện người đó.'],
      ['An id that does not exist must give a clear message, not a broken page.', 'Id không tồn tại phải cho thông báo rõ ràng, không phải trang hỏng.'],
    ],
    buoc: [
      ['<p>One pattern, many addresses: <code>/users/:id</code> matches <code>/users/1</code>, <code>/users/2</code> and even <code>/users/abc</code>. The part after the colon is the name of the parameter, and <code>useParams()</code> gives it back under the same name.</p><p>The entry file is the same as in ' + bai('fer202-9-ex20-decoupling-routes', 'Exercise 20') + ' (<code>BrowserRouter</code> around <code>App</code>). Then create four files:</p>', '<p>Một mẫu, nhiều địa chỉ: <code>/users/:id</code> khớp với <code>/users/1</code>, <code>/users/2</code> và cả <code>/users/abc</code>. Phần sau dấu hai chấm là tên tham số, và <code>useParams()</code> trả nó lại đúng tên đó.</p><p>File khởi động giống ' + bai('fer202-9-ex20-decoupling-routes', 'Exercise 20') + ' (<code>BrowserRouter</code> bọc <code>App</code>). Sau đó tạo bốn file:</p>'],
      cacTep(MA.ex21),
      ['<p>Three details. <code>Number(id)</code>, because everything in an address is text. The <code>if (!user)</code> stands <b>before</b> the JSX that reads <code>user.firstName</code>. <code>&lt;Navigate replace /&gt;</code> sends the first page to the list without leaving a step in the history, so the Back button does not trap the user.</p>', '<p>Ba chi tiết. <code>Number(id)</code>, vì mọi thứ trong địa chỉ đều là chữ. <code>if (!user)</code> đứng <b>trước</b> phần JSX đọc <code>user.firstName</code>. <code>&lt;Navigate replace /&gt;</code> chuyển trang đầu sang danh sách mà không để lại bước nào trong lịch sử, nên nút Back của trình duyệt không làm người dùng bị kẹt.</p>'],
    ],
    kq: [
      ['<table><thead><tr><th>You do</th><th>Address</th><th>You see</th></tr></thead><tbody><tr><td>open the app</td><td><code>/users</code></td><td>John, Mary, Lan</td></tr><tr><td>click Mary</td><td><code>/users/2</code></td><td>Mary Thompson, Age: 35</td></tr><tr><td>type an address by hand</td><td><code>/users/99</code></td><td>No user has id 99. Back to the list</td></tr><tr><td>type an address by hand</td><td><code>/users/abc</code></td><td>No user has id abc. Back to the list</td></tr></tbody></table>',
        '<table><thead><tr><th>Bạn làm</th><th>Địa chỉ</th><th>Bạn thấy</th></tr></thead><tbody><tr><td>mở app</td><td><code>/users</code></td><td>John, Mary, Lan</td></tr><tr><td>bấm Mary</td><td><code>/users/2</code></td><td>Mary Thompson, Age: 35</td></tr><tr><td>tự gõ địa chỉ</td><td><code>/users/99</code></td><td>No user has id 99. Back to the list</td></tr><tr><td>tự gõ địa chỉ</td><td><code>/users/abc</code></td><td>No user has id abc. Back to the list</td></tr></tbody></table>'],
    ],
    loi: [
      [['"No user" for every id', 'Id nào cũng báo không có'], 'You compare <code>1 === "1"</code>. Convert one side. If the ids of your API are text, as in json-server 1.0, compare text with text: <code>String(u.id) === id</code>.', 'Bạn so <code>1 === "1"</code>. Đổi kiểu một bên. Nếu id của API là chữ, như json-server 1.0, hãy so chữ với chữ: <code>String(u.id) === id</code>.'],
      ['<code>Cannot read properties of undefined (reading "firstName")</code>', 'The check for a missing user is absent.', 'Thiếu bước kiểm người dùng không tồn tại.'],
      [['<code>id</code> is <code>undefined</code>', '<code>id</code> là <code>undefined</code>'], 'The name in the path and the name in the braces differ, for example <code>:userId</code> and <code>{ id }</code>.', 'Tên trong path và tên trong ngoặc nhọn khác nhau, ví dụ <code>:userId</code> và <code>{ id }</code>.'],
      [['The whole page flashes on every click', 'Bấm link nào cả trang cũng nháy'], 'You used <code>&lt;a href&gt;</code>. Use <code>&lt;Link to&gt;</code>.', 'Bạn dùng <code>&lt;a href&gt;</code>. Hãy dùng <code>&lt;Link to&gt;</code>.'],
    ],
    kiem: [
      ['Open <code>/users/3</code> in a new tab: Lan must appear directly.', 'Mở <code>/users/3</code> ở thẻ mới: phải thấy Lan ngay.'],
      ['Add a fourth user to <code>users.js</code>: the list and the detail page both work, with no other change.', 'Thêm người thứ tư vào <code>users.js</code>: danh sách và trang chi tiết đều chạy, không phải sửa gì khác.'],
    ],
    tu: [
      ['Add Previous and Next links on the detail page.', 'Find the position with <code>findIndex</code>, then link to the ids of its neighbours. Hide the link at each end.',
        'Thêm link Previous và Next ở trang chi tiết.', 'Tìm vị trí bằng <code>findIndex</code>, rồi link tới id của người liền kề. Ẩn link ở hai đầu.'],
      ['Load the user from json-server instead of the array.', '<code>useEffect</code> with <code>[id]</code> as dependency. You need three outcomes: loading, not found (404) and found.',
        'Lấy người dùng từ json-server thay vì từ mảng.', '<code>useEffect</code> phụ thuộc <code>[id]</code>. Bạn cần ba kết cục: đang tải, không thấy (404) và thấy.'],
      ['Add <code>/users/:id/edit</code> with a form that already contains the current name.', 'Set the start value of the state from the user you found. Save, then <code>navigate</code> back.',
        'Thêm <code>/users/:id/edit</code> với form đã điền sẵn tên hiện tại.', 'Đặt giá trị khởi đầu của state từ người vừa tìm được. Lưu xong thì <code>navigate</code> về.'],
    ],
  }),

  'fer202-9-ex22-optional-link': dung({
    mo: [['<p>Two ways to put a choice into the address. Use a <b>path parameter</b> when the choice names a section of the site: <code>/users/active</code>. Use <b>query parameters</b> when the choices are many and can be combined: <code>?sort=age&amp;q=b</code>. In both cases a person can copy the address and send it to a friend, who sees the same list.</p>', '<p>Có hai cách đưa lựa chọn vào địa chỉ. Dùng <b>tham số đường dẫn</b> khi lựa chọn là một mục của trang: <code>/users/active</code>. Dùng <b>tham số truy vấn</b> khi có nhiều lựa chọn và chúng kết hợp được: <code>?sort=age&amp;q=b</code>. Cách nào thì người dùng cũng chép được địa chỉ gửi cho bạn mình, và người kia thấy đúng danh sách đó.</p>']],
    de: [
      ['One page for <code>/users</code>, <code>/users/active</code> and <code>/users/locked</code>.', 'Một trang cho <code>/users</code>, <code>/users/active</code> và <code>/users/locked</code>.'],
      ['Search and sort through the query, and move between lists with links that do not reload the page.', 'Tìm và sắp xếp qua phần truy vấn, và chuyển danh sách bằng link không tải lại trang.'],
    ],
    buoc: [
      ['<p><b>1.</b> Since version 6.5 a question mark makes a part optional: <code>:status?</code>. One line replaces the two nested routes above; both ways are correct.</p>', '<p><b>1.</b> Từ bản 6.5, dấu hỏi làm cho một phần thành tuỳ chọn: <code>:status?</code>. Một dòng thay cho hai route lồng ở trên; cả hai cách đều đúng.</p>'],
      tep('src/App.jsx', js(MA.ex22['App.jsx'])),
      ['<p><b>2.</b> <code>useSearchParams</code> looks like <code>useState</code>, but the value lives in the address. <code>params.get("sort")</code> gives text or <code>null</code>, so give a default with <code>??</code>.</p>', '<p><b>2.</b> <code>useSearchParams</code> trông giống <code>useState</code>, nhưng giá trị nằm trong địa chỉ. <code>params.get("sort")</code> trả về chữ hoặc <code>null</code>, nên dùng <code>??</code> để có giá trị mặc định.</p>'],
      tep('src/Users.jsx', js(MA.ex22['Users.jsx'])),
      ['<p><b>3.</b> <code>setParam</code> copies the current parameters before it changes one. Without the copy, sorting would erase the search. <code>replace: true</code> avoids one step in the history for every letter typed.</p>', '<p><b>3.</b> <code>setParam</code> chép các tham số hiện có trước khi đổi một cái. Không chép thì bấm sắp xếp sẽ xoá mất phần tìm kiếm. <code>replace: true</code> tránh việc mỗi chữ gõ vào lại thêm một bước lịch sử.</p>'],
    ],
    kq: [
      ['<table><thead><tr><th>Step</th><th>Address</th><th>List</th></tr></thead><tbody><tr><td>open</td><td><code>/users</code></td><td>An (41), Binh (30), Chi (22)</td></tr><tr><td>Active</td><td><code>/users/active</code></td><td>Binh, Chi</td></tr><tr><td>Sort by age</td><td><code>/users/active?sort=age</code></td><td>Chi, Binh</td></tr><tr><td>type b</td><td><code>/users/active?sort=age&amp;q=b</code></td><td>Binh</td></tr><tr><td>All</td><td><code>/users</code></td><td>An, Binh, Chi: the query is gone</td></tr></tbody></table>',
        '<table><thead><tr><th>Bước</th><th>Địa chỉ</th><th>Danh sách</th></tr></thead><tbody><tr><td>mở trang</td><td><code>/users</code></td><td>An (41), Binh (30), Chi (22)</td></tr><tr><td>Active</td><td><code>/users/active</code></td><td>Binh, Chi</td></tr><tr><td>Sort by age</td><td><code>/users/active?sort=age</code></td><td>Chi, Binh</td></tr><tr><td>gõ b</td><td><code>/users/active?sort=age&amp;q=b</code></td><td>Binh</td></tr><tr><td>All</td><td><code>/users</code></td><td>An, Binh, Chi: phần truy vấn mất</td></tr></tbody></table>'],
    ],
    loi: [
      [['Two links that differ only in <code>?sort=</code> are both marked as active', 'Hai link chỉ khác nhau ở <code>?sort=</code> đều được đánh dấu'], '<code>NavLink</code> compares only the path, not the query. For sort links use <code>Link</code> and mark the current one yourself from <code>params</code>. The small demo above has this limit.', '<code>NavLink</code> chỉ so đường dẫn, không so phần truy vấn. Với link sắp xếp, dùng <code>Link</code> và tự đánh dấu dựa vào <code>params</code>. Bản demo nhỏ ở trên có giới hạn này.'],
      [['Choosing a status loses the search', 'Chọn trạng thái thì mất phần tìm kiếm'], 'A new address starts with an empty query. Keep it with <code>to={{ pathname: "/users/active", search: params.toString() }}</code>.', 'Địa chỉ mới bắt đầu với truy vấn rỗng. Giữ lại bằng <code>to={{ pathname: "/users/active", search: params.toString() }}</code>.'],
      [['<code>?page=2</code> plus 1 gives 21', '<code>?page=2</code> cộng 1 ra 21'], 'Query values are text. Write <code>Number(params.get("page") ?? 1)</code>.', 'Giá trị truy vấn là chữ. Viết <code>Number(params.get("page") ?? 1)</code>.'],
    ],
    kiem: [
      ['Set a search and a sort, reload the page: the same list appears.', 'Đặt tìm kiếm và sắp xếp, tải lại trang: vẫn đúng danh sách đó.'],
      ['Press the browser Back button after going from All to Active: you return to All.', 'Đi từ All sang Active rồi bấm Back của trình duyệt: bạn về lại All.'],
    ],
    tu: [
      ['Add a page number to the query, with Previous and Next.', 'Return to page 1 whenever the search changes: delete <code>page</code> in the same copy where you set <code>q</code>.',
        'Thêm số trang vào truy vấn, có Previous và Next.', 'Về trang 1 mỗi khi chữ tìm kiếm đổi: xoá <code>page</code> ngay trong bản sao mà bạn đặt <code>q</code>.'],
      ['Show "Unknown list" for <code>/users/xyz</code>.', 'Compare <code>status</code> with an array of allowed values before filtering.',
        'Hiện "Unknown list" khi vào <code>/users/xyz</code>.', 'So <code>status</code> với một mảng giá trị cho phép trước khi lọc.'],
    ],
  }),

  'fer202-10-ex23-lazy': dung({
    mo: [['<p>Without lazy loading, a visitor downloads the code of every page before seeing the first one. With <code>lazy</code>, the build tool cuts the code of a feature into its own file, and the browser asks for that file only when the feature is shown.</p>', '<p>Không có lazy loading, người xem phải tải mã của mọi trang trước khi thấy trang đầu. Với <code>lazy</code>, công cụ build cắt mã của một tính năng ra file riêng, và trình duyệt chỉ xin file đó khi tính năng được hiện.</p>']],
    de: [
      ['Two features, User and Post, each in its own file and each reading data from an API.', 'Hai tính năng User và Post, mỗi cái ở file riêng và tự đọc dữ liệu từ API.'],
      ['Load the code of a feature only when its button is pressed, and show something during the wait.', 'Chỉ tải mã của tính năng khi bấm nút của nó, và hiện gì đó trong lúc chờ.'],
    ],
    buoc: [
      ['<p><b>1.</b> Start the fake API from ' + bai('fer202-11-ex26-json-server', 'Exercise 26') + ' on port 3001. It needs <code>users</code> and <code>posts</code>.</p><p><b>2.</b> Both features fetch data in the same way, so write that part once as a custom hook. <code>AbortController</code> cancels the request if the user leaves before the answer comes.</p>', '<p><b>1.</b> Mở API giả ở ' + bai('fer202-11-ex26-json-server', 'Exercise 26') + ' tại cổng 3001. Nó cần có <code>users</code> và <code>posts</code>.</p><p><b>2.</b> Hai tính năng lấy dữ liệu giống nhau, nên viết phần đó một lần thành custom hook. <code>AbortController</code> huỷ yêu cầu nếu người dùng rời đi trước khi có kết quả.</p>'],
      tep('src/useFetch.js', js(MA.ex23['useFetch.js'])), tep('src/User.jsx', js(MA.ex23['User.jsx'])), tep('src/Post.jsx', js(MA.ex23['Post.jsx'])),
      ['<p><b>3.</b> <code>lazy</code> receives a function that calls <code>import()</code>. Write both <code>lazy</code> lines at the top of the file, outside the component. <code>Suspense</code> shows its <code>fallback</code> while the file is on its way.</p>', '<p><b>3.</b> <code>lazy</code> nhận một hàm gọi <code>import()</code>. Viết hai dòng <code>lazy</code> ở đầu file, bên ngoài component. <code>Suspense</code> hiện <code>fallback</code> trong lúc file đang được tải.</p>'],
      tep('src/App.jsx', js(MA.ex23['App.jsx'])),
    ],
    kq: [
      ['<p>There are two different waits: "Loading code" (from <code>Suspense</code>) and "Loading users" (from your own hook, waiting for data). Files the browser asked for, in the order of the clicks (names shortened):</p>', '<p>Có hai lần chờ khác nhau: "Loading code" (của <code>Suspense</code>) và "Loading users" (của hook bạn viết, chờ dữ liệu). Các file trình duyệt đã xin, theo thứ tự bấm (tên đã rút gọn):</p>'],
      out('open the page   main.js\npress Users     User.js  (+ the shared useFetch file)  http://localhost:3001/users\npress Posts     Post.js  http://localhost:3001/posts\npress Users     http://localhost:3001/users          (the code is not downloaded again)'),
      ['<p>Build with <code>npm run build</code> and you see the cut on disk. Real output of Vite 8.3.4:</p>', '<p>Chạy <code>npm run build</code> là thấy phần cắt ra trên đĩa. Kết quả thật của Vite 8.3.4:</p>'],
      out('dist/assets/User-DyflU6MR.js        0.34 kB\ndist/assets/Post-BDCZvjYu.js        0.34 kB\ndist/assets/useFetch-Be4xED94.js    0.38 kB\ndist/assets/index-CvkGKCip.js     142.85 kB'),
      ['<p>Here the two features are tiny, so nothing is gained. Split what is large and not needed at once: an admin page, a chart, a text editor.</p>', '<p>Ở đây hai tính năng rất nhỏ nên chưa lợi gì. Hãy tách thứ vừa lớn vừa chưa cần ngay: trang quản trị, biểu đồ, trình soạn thảo.</p>'],
    ],
    loi: [
      [['The fallback appears again and again, the state is lost', 'Fallback hiện đi hiện lại, state bị mất'], '<code>lazy(…)</code> is written inside the component, so every render makes a new one. Move it to the top of the file.', 'Bạn viết <code>lazy(…)</code> bên trong component nên mỗi lần render lại tạo cái mới. Đưa ra đầu file.'],
      ['<code>Element type is invalid. Received a promise that resolves to: undefined</code>', 'The file has no default export. Add it, or write <code>lazy(() =&gt; import("./User").then((m) =&gt; ({ default: m.User })))</code>.', 'File không có default export. Thêm vào, hoặc viết <code>lazy(() =&gt; import("./User").then((m) =&gt; ({ default: m.User })))</code>.'],
      ['<code>A component suspended while responding to synchronous input</code>', 'There is no <code>Suspense</code> above the lazy component.', 'Không có <code>Suspense</code> bọc phía trên component lazy.'],
      [['The code is still in one file', 'Mã vẫn nằm trong một file'], 'Somewhere there is also a normal <code>import User from "./User"</code>. One is enough to bring the code back into the main file.', 'Ở đâu đó vẫn còn dòng thường <code>import User from "./User"</code>. Chỉ một dòng là đủ kéo mã về file chính.'],
    ],
    kiem: [
      ['DevTools, Network tab, filter JS: the file of the feature appears at the first press and never again.', 'DevTools, thẻ Network, lọc JS: file của tính năng xuất hiện ở lần bấm đầu và không lặp lại.'],
      ['Set the network to Slow 4G in the same tab: now you can read the fallback.', 'Đặt mạng thành Slow 4G ngay trong thẻ đó: bây giờ bạn đọc kịp fallback.'],
    ],
    tu: [
      ['Load whole pages lazily with React Router.', 'Replace the <code>import</code> of each page by <code>lazy</code> and put one <code>Suspense</code> around <code>&lt;Outlet /&gt;</code>, so the menu stays visible.',
        'Tải lười cả trang với React Router.', 'Thay <code>import</code> của mỗi trang bằng <code>lazy</code> và đặt một <code>Suspense</code> quanh <code>&lt;Outlet /&gt;</code> để menu vẫn hiện.'],
      ['Start the download when the mouse moves over the button, before the click.', 'Keep the function: <code>const loadUser = () =&gt; import("./User")</code>. Give it to <code>lazy</code> and also call it in <code>onMouseEnter</code>. The browser downloads the file only once.',
        'Bắt đầu tải khi rê chuột lên nút, trước khi bấm.', 'Giữ lại hàm: <code>const loadUser = () =&gt; import("./User")</code>. Đưa cho <code>lazy</code> và gọi luôn trong <code>onMouseEnter</code>. Trình duyệt chỉ tải file một lần.'],
    ],
  }),

  'fer202-11-ex26-json-server': dung({
    mo: [['<p><b>Read this before you type anything.</b> There are two generations of json-server and they do not behave the same. The slides, most videos and most old exam solutions use 0.17. A plain <code>npx json-server</code> or <code>npm install json-server</code> gives you the 1.0 beta today. Many hours are lost because the code follows one version and the computer runs the other. Check first: <code>npx json-server --version</code>.</p>', '<p><b>Đọc phần này trước khi gõ.</b> json-server có hai đời và chúng chạy không giống nhau. Slide, phần lớn video và lời giải đề cũ dùng 0.17. Gõ <code>npx json-server</code> hay <code>npm install json-server</code> hôm nay thì nhận bản 1.0 beta. Rất nhiều giờ bị mất vì mã viết theo bản này còn máy chạy bản kia. Hãy kiểm trước: <code>npx json-server --version</code>.</p>'],
    ['<table><thead><tr><th></th><th>0.17</th><th>1.0 beta</th></tr></thead><tbody><tr><td>Install</td><td><code>npm install -D json-server@0.17.4</code></td><td><code>npm install -D json-server</code></td></tr><tr><td>Run</td><td><code>npx json-server --watch db.json --port 3001</code></td><td><code>npx json-server db.json --port 3001</code> (it always watches the file)</td></tr><tr><td>Page 1, two rows</td><td><code>?_page=1&amp;_limit=2</code></td><td><code>?_page=1&amp;_per_page=2</code></td></tr><tr><td>Answer to a page</td><td>an array; the total is in the header <code>X-Total-Count</code></td><td>an object: <code>{ first, prev, next, last, pages, items, data }</code></td></tr><tr><td>Sort descending</td><td><code>?_sort=title&amp;_order=desc</code></td><td><code>?_sort=-title</code></td></tr><tr><td>Search text</td><td><code>?q=notes</code> or <code>?title_like=notes</code></td><td><code>?title:contains=notes</code></td></tr><tr><td>Parent and children</td><td><code>_embed</code>, <code>_expand</code></td><td><code>_embed</code> for both</td></tr><tr><td>New id</td><td>number, one higher than the last</td><td>random text such as <code>"uS2b4O04Z9Q"</code>; an id that you send is replaced</td></tr></tbody></table>',
      '<table><thead><tr><th></th><th>0.17</th><th>1.0 beta</th></tr></thead><tbody><tr><td>Cài</td><td><code>npm install -D json-server@0.17.4</code></td><td><code>npm install -D json-server</code></td></tr><tr><td>Chạy</td><td><code>npx json-server --watch db.json --port 3001</code></td><td><code>npx json-server db.json --port 3001</code> (luôn tự theo dõi file)</td></tr><tr><td>Trang 1, hai dòng</td><td><code>?_page=1&amp;_limit=2</code></td><td><code>?_page=1&amp;_per_page=2</code></td></tr><tr><td>Kết quả của một trang</td><td>một mảng; tổng số nằm ở header <code>X-Total-Count</code></td><td>một object: <code>{ first, prev, next, last, pages, items, data }</code></td></tr><tr><td>Sắp giảm dần</td><td><code>?_sort=title&amp;_order=desc</code></td><td><code>?_sort=-title</code></td></tr><tr><td>Tìm chữ</td><td><code>?q=notes</code> hoặc <code>?title_like=notes</code></td><td><code>?title:contains=notes</code></td></tr><tr><td>Cha và con</td><td><code>_embed</code>, <code>_expand</code></td><td><code>_embed</code> cho cả hai</td></tr><tr><td>Id mới</td><td>số, hơn số cuối một đơn vị</td><td>chữ ngẫu nhiên như <code>"uS2b4O04Z9Q"</code>; id bạn gửi lên bị thay</td></tr></tbody></table>'],
    ['<p>The 1.0 column was run on 1.0.0-beta.15. The 0.17 column was checked against the README and source code of v0.17.4; it was not run for this lesson. <b>If the exam or lab gives you a project, use the version written in its <code>package.json</code></b>: run <code>npm install</code> there and do not install another one.</p>', '<p>Cột 1.0 đã chạy thật trên 1.0.0-beta.15. Cột 0.17 đã đối chiếu với README và mã nguồn của bản v0.17.4, bài này chưa chạy bản đó. <b>Nếu đề thi hay lab cho sẵn dự án, hãy dùng đúng bản ghi trong <code>package.json</code> của nó</b>: chạy <code>npm install</code> ở đó và đừng cài bản khác.</p>']],
    de: [
      ['Get a working REST API from one JSON file, with no server code.', 'Có một REST API chạy được từ một file JSON, không viết mã máy chủ.'],
      ['Read, add, change and delete a record, and serve a file from the folder <code>public</code>.', 'Đọc, thêm, sửa, xoá một bản ghi, và phục vụ một file từ thư mục <code>public</code>.'],
    ],
    buoc: [
      ['<p><b>1.</b> Create <code>db.json</code> in the root of the project, next to <code>package.json</code>, not in <code>src</code>. Each top-level name becomes an address. This file replaces the shorter one above.</p>', '<p><b>1.</b> Tạo <code>db.json</code> ở gốc dự án, cạnh <code>package.json</code>, không để trong <code>src</code>. Mỗi tên ở tầng ngoài cùng thành một địa chỉ. File này thay cho bản ngắn ở trên.</p>'],
      tep('db.json', json(J)),
      ['<p><b>2.</b> Add a command to <code>package.json</code>, so that nobody in the team has to remember it (for 0.17 add <code>--watch</code>):</p>', '<p><b>2.</b> Thêm một lệnh vào <code>package.json</code> để cả nhóm khỏi phải nhớ (với 0.17 thì thêm <code>--watch</code>):</p>'],
      json('"scripts": {\n  "api": "json-server db.json --port 3001"\n}'),
      ['<p><b>3.</b> Run <code>npm run api</code> in one terminal and the React app in a <b>second</b> terminal. Both must keep running.</p><p><b>4.</b> Try the API before writing any React. GET works in the browser. For the others use Postman, or curl (Git Bash or macOS):</p>', '<p><b>3.</b> Chạy <code>npm run api</code> ở một terminal và app React ở terminal <b>thứ hai</b>. Cả hai phải chạy cùng lúc.</p><p><b>4.</b> Thử API trước khi viết React. GET thì mở bằng trình duyệt. Các lệnh khác dùng Postman, hoặc curl (Git Bash hay macOS):</p>'],
      bash('curl http://localhost:3001/posts/1\ncurl "http://localhost:3001/posts?_page=1&_per_page=2"\ncurl -X POST http://localhost:3001/posts -H "Content-Type: application/json" -d \'{"title":"New"}\'\ncurl -X PATCH http://localhost:3001/posts/2 -H "Content-Type: application/json" -d \'{"title":"Edited"}\'\ncurl -X DELETE http://localhost:3001/posts/3'),
    ],
    kq: [
      ['<p>Real answers from 1.0.0-beta.15:</p>', '<p>Kết quả thật từ 1.0.0-beta.15:</p>'],
      out('GET    /posts/1                    { "id": "1", "title": "Hello", "userId": "1" }\nGET    /posts?_page=1&_per_page=2  { "first": 1, "prev": null, "next": 2, "last": 2, "pages": 2, "items": 3, "data": [ …2 posts… ] }\nPOST   /posts                      { "id": "uS2b4O04Z9Q", "title": "New" }\nPATCH  /posts/2                    { "id": "2", "title": "Edited", "userId": "2" }\nPUT    /posts/2 {"title":"Put only title"}   { "title": "Put only title", "id": "2" }   ← userId is gone\nGET    /posts/99                   404  { "error": "Not Found" }'),
      ['<p>Open <code>db.json</code>: the changes are written there. <b>PATCH</b> changes only the fields you send. <b>PUT</b> replaces the whole record, so the fields you leave out disappear.</p>', '<p>Mở <code>db.json</code>: các thay đổi đã được ghi vào đó. <b>PATCH</b> chỉ sửa trường bạn gửi. <b>PUT</b> thay cả bản ghi, nên trường nào không gửi thì mất.</p>'],
    ],
    loi: [
      [['<code>data.map is not a function</code>', '<code>data.map is not a function</code>'], 'You asked version 1.0 for a page and got an object. The rows are in <code>data.data</code> (fetch) or <code>res.data.data</code> (axios).', 'Bạn xin một trang ở bản 1.0 và nhận object. Các dòng nằm trong <code>data.data</code> (fetch) hoặc <code>res.data.data</code> (axios).'],
      [['An empty list, status 200, no error', 'Danh sách rỗng, mã 200, không báo lỗi'], 'You used <code>_limit</code>, <code>_order</code> or <code>q</code> with 1.0. It treats an unknown name as a field to compare, finds none and returns <code>[]</code>.', 'Bạn dùng <code>_limit</code>, <code>_order</code> hay <code>q</code> với bản 1.0. Nó coi tên lạ là một trường cần so, không thấy nên trả <code>[]</code>.'],
      [['<code>/posts?userId=1</code> gives <code>[]</code> although the data is there', '<code>/posts?userId=1</code> ra <code>[]</code> dù có dữ liệu'], 'In 1.0 beta.15 the query turns <code>1</code> into a number, and the number 1 is not equal to the text <code>"1"</code>. Store <code>"userId": 1</code> as a number if you filter by it. But <code>_embed</code> needs the text form, because ids are text. If you need both, load the list and filter in React.', 'Ở 1.0 beta.15, truy vấn đổi <code>1</code> thành số, mà số 1 không bằng chữ <code>"1"</code>. Muốn lọc theo nó thì lưu <code>"userId": 1</code> dạng số. Nhưng <code>_embed</code> lại cần dạng chữ, vì id là chữ. Nếu cần cả hai, hãy tải danh sách rồi lọc trong React.'],
      ['<code>Failed to fetch</code> / <code>ERR_CONNECTION_REFUSED</code>', 'The API terminal is closed, or the port is different.', 'Terminal của API đã đóng, hoặc sai cổng.'],
      ['<code>EADDRINUSE</code>', 'Another program uses that port, often your own older terminal. Close it or change <code>--port</code>.', 'Chương trình khác đang dùng cổng đó, thường là terminal cũ của chính bạn. Đóng nó hoặc đổi <code>--port</code>.'],
    ],
    kiem: [
      ['You can say which version you run and show its page answer from memory.', 'Bạn nói được mình đang chạy bản nào và nhớ dạng kết quả phân trang của nó.'],
      ['Stop the API, start it again: the post you added is still there.', 'Tắt API rồi mở lại: bài bạn thêm vẫn còn.'],
    ],
    tu: [
      ['Get every user together with their posts in one request.', '<code>/users?_embed=posts</code>. It works because each post has <code>userId</code>, the name of the parent in the singular plus <code>Id</code>.',
        'Lấy mọi người dùng kèm bài viết của họ trong một yêu cầu.', '<code>/users?_embed=posts</code>. Chạy được vì mỗi bài có <code>userId</code>, tức tên cha ở số ít cộng <code>Id</code>.'],
      ['Write <code>getPage(page)</code> that returns <code>{ rows, totalPages }</code> with both versions.', 'If the body is an array it is 0.17: read the header <code>X-Total-Count</code> and divide by the page size. Otherwise use <code>data</code> and <code>pages</code>.',
        'Viết <code>getPage(page)</code> trả về <code>{ rows, totalPages }</code> và chạy được với cả hai bản.', 'Nếu nội dung là mảng thì đó là 0.17: đọc header <code>X-Total-Count</code> rồi chia cho cỡ trang. Nếu không thì dùng <code>data</code> và <code>pages</code>.'],
      ['Move on to a real backend.', 'Continue with ' + bai('fer202-11-6-json-server-sang-spring', 'lesson 11.6') + ' after ' + bai('fer202-11-ex27-axios', 'Exercise 27') + '.',
        'Chuyển sang backend thật.', 'Học tiếp ' + bai('fer202-11-6-json-server-sang-spring', 'bài 11.6') + ' sau khi xong ' + bai('fer202-11-ex27-axios', 'Exercise 27') + '.'],
    ],
  }),

  'fer202-11-ex27-axios': dung({
    mo: [['<p>The component above only reads. Below is the full set of four operations against your own API from ' + bai('fer202-11-ex26-json-server', 'Exercise 26') + ', with errors shown to the user.</p>', '<p>Component ở trên chỉ đọc. Dưới đây là đủ bốn thao tác, chạy với API của chính bạn ở ' + bai('fer202-11-ex26-json-server', 'Exercise 26') + ', có hiện lỗi cho người dùng.</p>']],
    de: [
      ['Read a list with axios and show the three situations: loading, error, data.', 'Đọc danh sách bằng axios và hiện ba tình huống: đang tải, lỗi, có dữ liệu.'],
      ['Extend it with POST, a change and DELETE.', 'Mở rộng với POST, sửa và DELETE.'],
    ],
    buoc: [
      ['<p><b>1.</b> <code>npm install axios</code>, and start the API: <code>npx json-server db.json --port 3001</code>.</p><p><b>2.</b> Put every call in one file. The components then never contain an address, and when the backend changes you edit one file.</p>', '<p><b>1.</b> <code>npm install axios</code>, và mở API: <code>npx json-server db.json --port 3001</code>.</p><p><b>2.</b> Đặt mọi lệnh gọi vào một file. Component sẽ không chứa địa chỉ nào, và khi backend đổi thì bạn chỉ sửa một file.</p>'],
      tep('src/api.js', js(MA.ex27['api.js'])),
      ['<p><b>3.</b> The screen. After a successful change you do not have to load the list again: put the record that the server <b>returned</b> into the state. It contains the real id.</p>', '<p><b>3.</b> Màn hình. Sau khi thay đổi thành công, bạn không cần tải lại danh sách: đưa bản ghi máy chủ <b>trả về</b> vào state. Trong đó có id thật.</p>'],
      tep('src/App.jsx', js(MA.ex27['App.jsx'])),
      ['<p><code>run</code> gathers the error handling of three buttons in one place. The order matters: the state changes only <b>after</b> <code>await</code>, so a failed delete does not remove the row from the screen.</p>', '<p><code>run</code> gom việc xử lý lỗi của ba nút vào một chỗ. Thứ tự rất quan trọng: state chỉ đổi <b>sau</b> <code>await</code>, nên xoá thất bại thì dòng vẫn còn trên màn hình.</p>'],
    ],
    kq: [
      ['<table><thead><tr><th>You do</th><th>You see</th></tr></thead><tbody><tr><td>open</td><td>Hello, React notes, CSS notes</td></tr><tr><td>add "Axios notes"</td><td>a fourth row</td></tr><tr><td>Add ! on it</td><td>Axios notes!</td></tr><tr><td>change a post that someone else has deleted</td><td>Server said 404, the list stays</td></tr><tr><td>stop the API and press Delete</td><td>Network Error, the list stays</td></tr></tbody></table><p>Run with axios 1.7.9 and json-server 1.0.0-beta.15.</p>',
        '<table><thead><tr><th>Bạn làm</th><th>Bạn thấy</th></tr></thead><tbody><tr><td>mở trang</td><td>Hello, React notes, CSS notes</td></tr><tr><td>thêm "Axios notes"</td><td>dòng thứ tư</td></tr><tr><td>bấm Add ! ở dòng đó</td><td>Axios notes!</td></tr><tr><td>sửa bài đã bị người khác xoá</td><td>Server said 404, danh sách giữ nguyên</td></tr><tr><td>tắt API rồi bấm Delete</td><td>Network Error, danh sách giữ nguyên</td></tr></tbody></table><p>Chạy với axios 1.7.9 và json-server 1.0.0-beta.15.</p>'],
      ['<table><thead><tr><th></th><th>fetch</th><th>axios</th></tr></thead><tbody><tr><td>Body</td><td><code>await res.json()</code></td><td><code>res.data</code></td></tr><tr><td>404 or 500</td><td>no error; check <code>res.ok</code> yourself</td><td>goes to <code>catch</code>; the status is <code>err.response.status</code></td></tr><tr><td>Send an object</td><td><code>JSON.stringify</code> and a header</td><td>give the object</td></tr><tr><td>Installed</td><td>part of the browser</td><td>a package</td></tr></tbody></table>',
        '<table><thead><tr><th></th><th>fetch</th><th>axios</th></tr></thead><tbody><tr><td>Nội dung</td><td><code>await res.json()</code></td><td><code>res.data</code></td></tr><tr><td>404 hay 500</td><td>không báo lỗi; tự kiểm <code>res.ok</code></td><td>rơi vào <code>catch</code>; mã nằm ở <code>err.response.status</code></td></tr><tr><td>Gửi object</td><td><code>JSON.stringify</code> và một header</td><td>đưa thẳng object</td></tr><tr><td>Cài đặt</td><td>có sẵn trong trình duyệt</td><td>một gói phải cài</td></tr></tbody></table>'],
    ],
    loi: [
      ['<code>posts.map is not a function</code>', 'You stored <code>res</code> instead of <code>res.data</code>, or asked json-server 1.0 for a page (then use <code>res.data.data</code>).', 'Bạn lưu <code>res</code> thay vì <code>res.data</code>, hoặc xin json-server 1.0 một trang (khi đó dùng <code>res.data.data</code>).'],
      ['<code>Cannot read properties of undefined (reading "status")</code>', 'With a network failure there is no <code>err.response</code>. Check it before you read the status, as <code>run</code> does.', 'Khi mất mạng thì không có <code>err.response</code>. Kiểm nó trước khi đọc mã, như hàm <code>run</code>.'],
      [['The list loads twice', 'Danh sách tải hai lần'], '<code>StrictMode</code> runs effects twice in development. It is not a bug.', '<code>StrictMode</code> chạy effect hai lần khi phát triển. Không phải lỗi.'],
      [['Requests repeat without end', 'Yêu cầu lặp mãi không dừng'], 'The <code>[]</code> of <code>useEffect</code> is missing.', 'Thiếu <code>[]</code> của <code>useEffect</code>.'],
    ],
    kiem: [
      ['Reload after each change: the list from the server equals what you had on the screen.', 'Tải lại sau mỗi thay đổi: danh sách từ máy chủ phải giống thứ bạn vừa thấy.'],
      ['Stop the API and reload: a message appears, not a white page.', 'Tắt API rồi tải lại: phải hiện thông báo, không phải trang trắng.'],
    ],
    tu: [
      ['Lock the button while a request is running.', 'A state <code>busy</code>: true before <code>await work()</code>, false in <code>finally</code>. Give the buttons <code>disabled={busy}</code>.',
        'Khoá nút trong lúc yêu cầu đang chạy.', 'Một state <code>busy</code>: true trước <code>await work()</code>, false trong <code>finally</code>. Cho các nút <code>disabled={busy}</code>.'],
      ['Replace "Add !" by real editing: a box with Save and Cancel in the row.', 'Keep <code>editingId</code> and <code>draft</code> in state. Show the box only in the row whose id equals <code>editingId</code>.',
        'Thay "Add !" bằng sửa thật: ô nhập có Save và Cancel ngay trong dòng.', 'Giữ <code>editingId</code> và <code>draft</code> trong state. Chỉ hiện ô nhập ở dòng có id bằng <code>editingId</code>.'],
      ['Ask before deleting.', '<code>if (!window.confirm("Delete this post?")) return;</code> is enough for an exam. In a project use a Modal.',
        'Hỏi lại trước khi xoá.', '<code>if (!window.confirm("Delete this post?")) return;</code> là đủ cho bài thi. Trong dự án thì dùng Modal.'],
    ],
  }),

  'fer202-12-ex24-intro-redux': dung({
    mo: [['<p>With <code>useState</code> the number lives inside one component. With Redux it lives in a <b>store</b> outside all components. A component reads with <code>useSelector</code> and asks for a change with <code>dispatch</code>. The code above is cut into pieces; here is the project that runs.</p>', '<p>Với <code>useState</code>, con số nằm trong một component. Với Redux, nó nằm trong một <b>store</b> ở ngoài mọi component. Component đọc bằng <code>useSelector</code> và xin thay đổi bằng <code>dispatch</code>. Mã ở trên cắt thành từng mẩu; đây là dự án chạy được.</p>']],
    de: [
      ['Install Redux Toolkit and connect a counter to a store.', 'Cài Redux Toolkit và nối bộ đếm với store.'],
      ['Two components share the number without passing any prop.', 'Hai component dùng chung con số mà không truyền prop nào.'],
    ],
    buoc: [
      ['<p><b>1.</b> <code>npm install @reduxjs/toolkit react-redux</code>. The first package builds the store, the second connects it to React.</p><p><b>2.</b> A slice is one part of the state with its rules. <code>state.value += 1</code> looks like a direct change, which is normally forbidden. Here it is allowed: the toolkit records it and makes a new object for you (library Immer). <code>createSlice</code> also writes the action creators.</p>', '<p><b>1.</b> <code>npm install @reduxjs/toolkit react-redux</code>. Gói đầu dựng store, gói sau nối nó với React.</p><p><b>2.</b> Slice là một phần của state kèm luật của nó. <code>state.value += 1</code> trông như sửa trực tiếp, việc bình thường bị cấm. Ở đây thì được: bộ công cụ ghi lại thao tác và tạo object mới giúp bạn (thư viện Immer). <code>createSlice</code> viết luôn các action creator.</p>'],
      tep('src/counterSlice.js', js(MA.ex24['counterSlice.js'])),
      ['<p><b>3.</b> The store collects the slices. The name on the left, <code>counter</code>, is the name you use later in <code>state.counter</code>.</p>', '<p><b>3.</b> Store gom các slice. Tên bên trái, <code>counter</code>, là tên bạn dùng sau này trong <code>state.counter</code>.</p>'],
      tep('src/store.js', js(MA.ex24['store.js'])), tep('src/main.jsx', js(MA.ex24['main.jsx'])),
      ['<p><b>4.</b> <code>Header</code> only reads, <code>Buttons</code> only sends. Neither knows the other.</p>', '<p><b>4.</b> <code>Header</code> chỉ đọc, <code>Buttons</code> chỉ gửi. Hai bên không biết gì về nhau.</p>'],
      tep('src/App.jsx', js(MA.ex24['App.jsx'])),
      ['<p>What happens at one click on +5: <code>addAmount(5)</code> makes the object <code>{ type: "counter/addAmount", payload: 5 }</code>. <code>dispatch</code> sends it to the store. The reducer calculates the new state. <code>useSelector</code> in <code>Header</code> sees a new value, so <code>Header</code> renders.</p>', '<p>Chuyện xảy ra khi bấm +5: <code>addAmount(5)</code> tạo object <code>{ type: "counter/addAmount", payload: 5 }</code>. <code>dispatch</code> gửi nó tới store. Reducer tính state mới. <code>useSelector</code> trong <code>Header</code> thấy giá trị mới nên <code>Header</code> render.</p>'],
    ],
    kq: [
      out('start   Total: 0\n+1      Total: 1\n+5      Total: 6\n-1      Total: 5\nReset   Total: 0'),
      ['<p>Run with Redux Toolkit 2.17.0, react-redux 9.3.2 and React 18.3.1. The slides show the older way with <code>createStore</code> and <code>switch</code>. The idea is the same; know both for the exam, write this one in projects.</p>', '<p>Chạy với Redux Toolkit 2.17.0, react-redux 9.3.2 và React 18.3.1. Slide dạy cách cũ với <code>createStore</code> và <code>switch</code>. Ý tưởng giống nhau; hãy hiểu cả hai để đi thi, và viết theo cách này trong dự án.</p>'],
    ],
    loi: [
      ['<code>could not find react-redux context value</code>', 'There is no <code>Provider</code> around <code>App</code>.', 'Không có <code>Provider</code> bọc <code>App</code>.'],
      ['<code>Cannot read properties of undefined (reading "value")</code>', 'The name in <code>configureStore</code> and the name in <code>useSelector</code> differ.', 'Tên trong <code>configureStore</code> và tên trong <code>useSelector</code> khác nhau.'],
      ['<code>Detected an action creator with type "counter/increment" being dispatched</code>', 'You wrote <code>dispatch(increment)</code>. Only this yellow line appears and the number does not change. Call it: <code>dispatch(increment())</code>.', 'Bạn viết <code>dispatch(increment)</code>. Chỉ có dòng vàng này hiện ra và con số không đổi. Phải gọi nó: <code>dispatch(increment())</code>.'],
    ],
    kiem: [
      ['Install the Redux DevTools extension: each click adds a line such as <code>counter/increment</code>, and you can go back in time.', 'Cài tiện ích Redux DevTools: mỗi lần bấm thêm một dòng như <code>counter/increment</code>, và bạn lùi lại được.'],
      ['Draw the circle from memory: component, action, reducer, store, component.', 'Tự vẽ vòng tròn từ trí nhớ: component, action, reducer, store, component.'],
    ],
    tu: [
      ['Add a second slice <code>theme</code> with <code>toggle</code> and change the background.', 'One new file, one new line in <code>store.js</code>. The slices do not touch each other.',
        'Thêm slice thứ hai <code>theme</code> có <code>toggle</code> và đổi màu nền.', 'Một file mới, một dòng mới trong <code>store.js</code>. Các slice không đụng nhau.'],
      ['Build a cart slice: add, remove, change the quantity.', 'State <code>{ items: [] }</code>. In <code>add</code> look for the same id first. Compute the total in <code>useSelector</code>; do not store it.',
        'Làm slice giỏ hàng: thêm, bỏ, đổi số lượng.', 'State <code>{ items: [] }</code>. Trong <code>add</code>, tìm id trùng trước. Tính tổng tiền trong <code>useSelector</code>, đừng lưu nó.'],
      ['Decide: should the text in a search box live in Redux?', 'Ask who else needs it. If only one component reads it, keep <code>useState</code>. Redux is for data that distant parts of the app share.',
        'Hãy quyết định: chữ trong ô tìm kiếm có nên nằm trong Redux không?', 'Hỏi xem ai khác cần nó. Nếu chỉ một component đọc thì giữ <code>useState</code>. Redux dành cho dữ liệu mà các phần ở xa nhau cùng dùng.'],
    ],
  }),
};
