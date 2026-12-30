import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "react",
 "ten": [
  "React",
  "React"
 ],
 "ngon": "javascript",
 "may": [
  "Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
  "JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM"
 ],
 "duoi": ".js",
 "lenh": "node Q1.js",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 10,
 "den": 14,
 "tenEn": "React · React 19 and production",
 "tenVi": "React · React 19 và production",
 "moTaEn": "Chapter 10 – Chapter 14. 30 multiple-choice questions and two coding tasks. Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
 "moTaVi": "Chương 10 – Chương 14. 30 câu trắc nghiệm và hai bài lập trình. JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM",
 "cau": [
  {
   "ch": 10,
   "nguon": "rx-10-1-thiet-ke",
   "en": "The booking page has a week grid and a small calendar in the sidebar. Clicking \"next week\" above the grid leaves the calendar on the old week, and the other way round. Where should the displayed week live?",
   "vi": "Trang đặt lịch có lưới tuần và một cuốn lịch nhỏ ở thanh bên. Bấm \"tuần sau\" phía trên lưới thì cuốn lịch vẫn ở tuần cũ, và ngược lại. Tuần đang hiện nên nằm ở đâu?",
   "pa": [
    [
     "Once, in their common parent, for example as <code>weekStart</code>",
     "Một chỗ duy nhất, ở cha chung, ví dụ tên <code>weekStart</code>"
    ],
    [
     "In each of the two, with an effect that copies changes across",
     "Ở cả hai, với một effect chép thay đổi sang bên kia"
    ],
    [
     "In the grid, and the calendar reads it from the first slot shown",
     "Ở lưới, còn cuốn lịch suy ra từ khung giờ đầu tiên đang hiện"
    ],
    [
     "In the calendar, and the grid copies it once when it mounts",
     "Ở cuốn lịch, còn lưới chép lại một lần lúc được gắn vào"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Both controls show and change the same fact. If the parent holds it, each of them receives the value and a function to change it, and disagreement is impossible.<br>• Two copies joined by effects disagree for one render after every click. With two effects pointing at each other you can also build a loop.<br>• A week without any slots, such as a holiday, has no first slot. The calendar would then not know what to show.<br>• A copy made at mount is right exactly once.<br>On a real page the URL is a good parent: with <code>?week=2026-10-05</code> both parts read the same value, and the week survives a reload.",
   "gtVi": "Hai điều khiển cùng hiện và cùng đổi một sự thật. Cha giữ nó thì mỗi bên nhận giá trị cùng một hàm để đổi, và không thể lệch nhau.<br>• Hai bản sao nối bằng effect thì lệch nhau một lần render sau mỗi cú bấm. Hai effect trỏ vào nhau còn dễ thành vòng lặp.<br>• Tuần không có khung giờ nào, chẳng hạn tuần nghỉ lễ, thì không có khung đầu tiên. Khi đó cuốn lịch không biết hiện gì.<br>• Bản chép lúc gắn vào chỉ đúng đúng một lần.<br>Ở trang thật, URL là một người cha tốt: với <code>?week=2026-10-05</code>, hai phần đọc cùng một giá trị, và tải lại trang vẫn còn đúng tuần."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "Appointment <code>a-17</code> moves from Monday to Thursday. The server confirms, but Monday 09:00 still looks taken. The slots of each day are cached under <code>[\"slots\", date]</code>. Which keys must be refreshed after the move?",
   "vi": "Lịch hẹn <code>a-17</code> chuyển từ thứ Hai sang thứ Năm. Máy chủ đã xác nhận, nhưng 09:00 thứ Hai vẫn hiện là có người. Khung giờ của từng ngày được cache dưới <code>[\"slots\", date]</code>. Sau khi chuyển phải làm mới những key nào?",
   "pa": [
    [
     "Those of Monday and of Thursday",
     "Key của thứ Hai và của thứ Năm"
    ],
    [
     "Only that of Thursday, where the appointment is now",
     "Chỉ key của thứ Năm, nơi lịch hẹn đang nằm"
    ],
    [
     "Only <code>[\"appointments\", \"a-17\"]</code>, as the ID is the same",
     "Chỉ <code>[\"appointments\", \"a-17\"]</code>, vì ID không đổi"
    ],
    [
     "None, since the answer already contains the new time",
     "Không key nào, vì câu trả lời đã có giờ mới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Moving is two changes: one place becomes free and another is taken. Both cached days are now wrong, so both have to go.<br>• With Thursday alone you get exactly the reported bug. It is easy to miss, because everybody looks at the new place when testing.<br>• The unchanged ID helps you find the appointment. The slot lists are separate entries and know nothing about it.<br>• The answer describes the appointment, not the two days. Nothing reaches their entries by itself.<br>The old date is gone once the form has been overwritten, so pass it along: <code>mutate({ id, from, to })</code>. Or invalidate the prefix <code>[\"slots\"]</code>: a few more requests, and nothing can be forgotten.",
   "gtVi": "Chuyển lịch là hai thay đổi: một chỗ trống ra và một chỗ bị chiếm. Cả hai ngày trong cache đều sai, nên phải làm mới cả hai.<br>• Chỉ làm mới thứ Năm thì ra đúng lỗi được báo. Dễ sót, vì lúc thử ai cũng nhìn vào chỗ mới.<br>• ID không đổi giúp tìm ra lịch hẹn. Danh sách khung giờ là mục riêng, không biết gì về ID đó.<br>• Câu trả lời mô tả lịch hẹn, không mô tả hai ngày kia. Không có gì tự đi tới các mục đó.<br>Ngày cũ mất ngay khi form bị ghi đè, nên hãy truyền nó theo: <code>mutate({ id, from, to })</code>. Hoặc invalidate theo tiền tố <code>[\"slots\"]</code>: tốn thêm vài request, nhưng không quên được chỗ nào."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "In the grid, a taken slot differs from a free one only by its red background. A blind user hears \"09:00 button\" for both. What do you change?",
   "vi": "Trong lưới, khung giờ đã có người chỉ khác khung trống ở nền đỏ. Người khiếm thị nghe \"09:00 nút\" cho cả hai. Bạn sửa gì?",
   "pa": [
    [
     "Write \"Taken\" in the button and set <code>disabled</code> on it",
     "Ghi \"Đã có người\" trong nút và đặt <code>disabled</code> cho nó"
    ],
    [
     "Use a darker red, to reach a contrast ratio of 4.5:1",
     "Dùng màu đỏ đậm hơn để đạt độ tương phản 4,5:1"
    ],
    [
     "Add <code>title=\"Taken\"</code> to the cell around the button",
     "Thêm <code>title=\"Taken\"</code> vào ô bao quanh nút"
    ],
    [
     "Hide taken slots with <code>visibility: hidden</code>",
     "Ẩn khung đã có người bằng <code>visibility: hidden</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A colour exists only for the eye. Text is read aloud, and <code>disabled</code> is announced as \"unavailable\". It also prevents the click. Colour-blind users profit from the text too.<br>• A better contrast helps people who see badly, but it remains a colour.<br>• A <code>title</code> on the cell is not part of the button's name, so somebody who moves with Tab never hears it. It does not appear on touch screens either.<br>• <code>visibility: hidden</code> also removes the element from the accessibility tree. The user cannot tell whether 09:00 is taken or the clinic is closed.<br>The guideline behind it is WCAG 1.4.1: colour must never be the only carrier of information. If users should be able to reach taken slots with Tab, use <code>aria-disabled=\"true\"</code> and ignore the click yourself.",
   "gtVi": "Màu chỉ có nghĩa với mắt. Chữ thì được đọc lên, và <code>disabled</code> được đọc là \"không dùng được\". Nó còn chặn luôn cú bấm. Người mù màu cũng hưởng lợi từ dòng chữ.<br>• Tương phản cao hơn giúp người mắt kém, nhưng nó vẫn là màu.<br>• <code>title</code> đặt ở ô thì không thuộc tên của nút, nên người di chuyển bằng Tab không bao giờ nghe thấy. Màn hình cảm ứng cũng không hiện nó.<br>• <code>visibility: hidden</code> gỡ phần tử khỏi cả cây trợ năng. Người dùng không biết 09:00 đã có người hay phòng khám nghỉ.<br>Nguyên tắc đằng sau là WCAG 1.4.1: màu không bao giờ được là thứ duy nhất mang thông tin. Nếu muốn vẫn Tab tới được khung đã có người thì dùng <code>aria-disabled=\"true\"</code> và tự bỏ qua cú bấm."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "A user picks Tuesday 14:00 and starts filling in the form. To check something, they move the grid to the next week and then return to the form. What should happen before the booking is confirmed?",
   "vi": "Người dùng chọn 14:00 thứ Ba rồi điền form. Để xem lại vài thứ, họ chuyển lưới sang tuần sau rồi quay về form. Trước khi xác nhận đặt lịch thì nên làm gì?",
   "pa": [
    [
     "Show the full date and time, and ask the server if it is still free",
     "Hiện đủ ngày giờ, và hỏi máy chủ xem còn trống không"
    ],
    [
     "Move the draft to Tuesday 14:00 of the week now on the screen",
     "Chuyển bản nháp sang 14:00 thứ Ba của tuần đang hiện"
    ],
    [
     "Show only \"Tuesday 14:00\", since the user chose it personally",
     "Chỉ hiện \"14:00 thứ Ba\", vì chính người dùng đã chọn"
    ],
    [
     "Clear the draft, since its slot is no longer visible in the grid",
     "Xoá bản nháp, vì khung giờ của nó không còn hiện trên lưới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Looking at another week is not a choice of another appointment. The draft keeps the slot, and the confirmation says which day that is. Since time has passed, the slot may be gone, and only the server knows.<br>• Moving the draft books a day nobody asked for. This happens by accident when the form stores only the weekday and takes the date from the grid.<br>• With another week on the screen, \"Tuesday\" is ambiguous, and the user will read it as the visible one.<br>• Clearing throws work away because of a mere glance at the calendar.<br>Store an absolute value such as <code>2026-10-06T14:00+07:00</code> in the draft, never \"column 2, row 5\". The check before confirming is a courtesy; the server still has to refuse a double booking when saving.",
   "gtVi": "Xem một tuần khác không phải là chọn lịch khác. Bản nháp giữ khung giờ, và bước xác nhận nói rõ đó là ngày nào. Vì đã qua một lúc nên khung đó có thể đã mất, chỉ máy chủ biết.<br>• Dời bản nháp là đặt một ngày chẳng ai yêu cầu. Chuyện này lỡ xảy ra khi form chỉ lưu thứ trong tuần rồi lấy ngày từ lưới.<br>• Khi màn hình đang ở tuần khác, \"thứ Ba\" trở nên mập mờ, và người dùng sẽ hiểu là thứ Ba đang nhìn thấy.<br>• Xoá là vứt công sức của người ta chỉ vì họ liếc qua cuốn lịch.<br>Trong bản nháp hãy lưu giá trị tuyệt đối như <code>2026-10-06T14:00+07:00</code>, đừng lưu \"cột 2, dòng 5\". Kiểm trước khi xác nhận là phép lịch sự; lúc lưu, máy chủ vẫn phải từ chối đặt trùng."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "The test \"the Confirm button is disabled while booking\" is green on your laptop and fails about once in ten runs on CI. The mocked API answers after a random 0 to 50 ms. How do you make it reliable?",
   "vi": "Test \"nút Xác nhận bị khoá trong lúc đặt\" xanh trên máy bạn và trên CI cứ khoảng mười lần thì đỏ một. API giả trả lời sau 0 tới 50 ms ngẫu nhiên. Làm sao cho test này chắc chắn?",
   "pa": [
    [
     "Let the mock wait for a promise that the test resolves after the check",
     "Cho API giả chờ một promise mà test chỉ hoàn tất sau khi kiểm xong"
    ],
    [
     "Raise the delay of the mock to 500 ms, so there is enough time to check",
     "Tăng độ trễ của API giả lên 500 ms để có đủ thời gian kiểm"
    ],
    [
     "Configure CI to repeat failed tests three times before reporting them",
     "Cấu hình CI chạy lại test đỏ ba lần rồi mới báo"
    ],
    [
     "Check the button after the success message, when everything is stable",
     "Kiểm nút sau khi có thông báo thành công, lúc mọi thứ đã ổn định"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The test wants to see a state that lasts only as long as the request. If the test decides when the request ends, that state stays for as long as necessary, on any machine.<br>• 500 ms makes the failure rarer and every run slower. On a busy CI machine it can still go wrong.<br>• Repeating hides the problem, and with it real race conditions in your code.<br>• After the success message the button is no longer in the state you wanted to test.<br>With MSW: <code>const gate = Promise.withResolvers();</code>, in the handler <code>await gate.promise</code>, in the test first <code>expect(button).toBeDisabled()</code>, then <code>gate.resolve()</code>. A test should wait for events, not for time.",
   "gtVi": "Test muốn nhìn một trạng thái chỉ kéo dài bằng request. Nếu chính test quyết định lúc nào request xong thì trạng thái đó ở lại bao lâu cũng được, trên máy nào cũng vậy.<br>• 500 ms làm lỗi hiếm hơn và lần chạy nào cũng chậm đi. Máy CI đang bận thì vẫn hỏng được.<br>• Chạy lại là giấu vấn đề, giấu luôn cả những lỗi tranh chấp thật trong mã của bạn.<br>• Sau thông báo thành công, nút không còn ở trạng thái bạn muốn kiểm nữa.<br>Với MSW: <code>const gate = Promise.withResolvers();</code>, trong handler <code>await gate.promise</code>, trong test thì trước hết <code>expect(button).toBeDisabled()</code>, sau đó <code>gate.resolve()</code>. Test nên chờ sự kiện, đừng chờ thời gian."
  },
  {
   "ch": 10,
   "nguon": "rx-10-4-tong-ket",
   "en": "The app is published at <code>https://example.com/clinic/</code>. The page is white, and the Network tab shows 404 for <code>https://example.com/assets/index-a1b2.js</code>. Locally everything works. What is missing?",
   "vi": "Ứng dụng được đưa lên <code>https://example.com/clinic/</code>. Trang trắng, tab Network báo 404 cho <code>https://example.com/assets/index-a1b2.js</code>. Chạy ở máy thì tốt. Thiếu cái gì?",
   "pa": [
    [
     "<code>base: \"/clinic/\"</code> in <code>vite.config.ts</code>",
     "<code>base: \"/clinic/\"</code> in <code>vite.config.ts</code>"
    ],
    [
     "<code>root: \"/clinic/\"</code> in <code>vite.config.ts</code>",
     "<code>root: \"/clinic/\"</code> in <code>vite.config.ts</code>"
    ],
    [
     "<code>basename: \"/clinic\"</code> in <code>createBrowserRouter</code>",
     "<code>basename: \"/clinic\"</code> in <code>createBrowserRouter</code>"
    ],
    [
     "<code>outDir: \"clinic\"</code> in <code>vite.config.ts</code>",
     "<code>outDir: \"clinic\"</code> in <code>vite.config.ts</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Look at the address that failed: the folder <code>/clinic/</code> is missing in front of <code>assets</code>. Vite writes these addresses into <code>index.html</code> while building and assumes the root of the domain unless <code>base</code> says otherwise.<br>• <code>root</code> is the folder of the source code on your disk, where Vite looks for <code>index.html</code>. The names are similar, the subject is not.<br>• The router's <code>basename</code> is needed as well, otherwise the routes will not match under <code>/clinic</code>. But the router is inside the script that could not be loaded.<br>• <code>outDir</code> changes where the finished files are stored on the build machine.<br>Set both <code>base</code> and <code>basename</code>, ideally with <code>basename: import.meta.env.BASE_URL</code>, so that there is only one place to change. Try it before publishing with <code>vite build &amp;&amp; vite preview</code>.",
   "gtVi": "Hãy nhìn địa chỉ bị lỗi: thiếu thư mục <code>/clinic/</code> trước <code>assets</code>. Vite ghi các địa chỉ này vào <code>index.html</code> lúc build, và coi như ứng dụng nằm ở gốc tên miền nếu <code>base</code> không nói khác.<br>• <code>root</code> là thư mục mã nguồn trên đĩa, nơi Vite tìm <code>index.html</code>. Tên thì giống, việc thì khác.<br>• <code>basename</code> của router cũng cần, không có thì route không khớp dưới <code>/clinic</code>. Nhưng router nằm trong chính tệp script không tải được.<br>• <code>outDir</code> đổi chỗ cất kết quả trên máy build.<br>Hãy đặt cả <code>base</code> lẫn <code>basename</code>, tốt nhất là <code>basename: import.meta.env.BASE_URL</code> để chỉ phải sửa một chỗ. Thử trước khi đưa lên bằng <code>vite build &amp;&amp; vite preview</code>."
  },
  {
   "ch": 11,
   "nguon": "rx-11-1-virtual-dom",
   "en": "A colleague sees the log <code>render ClinicHeader</code> twenty times and says: \"React rewrites the header in the page twenty times, that's why it is slow.\" How do you check whether the page was really changed?",
   "vi": "Đồng nghiệp thấy dòng log <code>render ClinicHeader</code> hai mươi lần và bảo: \"React ghi lại phần đầu trang hai mươi lần nên mới chậm.\" Làm sao kiểm xem trang có thật sự bị đổi không?",
   "pa": [
    [
     "Watch the header's node with a <code>MutationObserver</code>",
     "Theo dõi nút DOM của phần đầu trang bằng <code>MutationObserver</code>"
    ],
    [
     "Count the logs again with Strict Mode switched off",
     "Đếm lại số dòng log sau khi tắt Strict Mode"
    ],
    [
     "Count the header's renders in the React Profiler",
     "Đếm số lần render của phần đầu trang trong React Profiler"
    ],
    [
     "Compare the header's props before and after each log",
     "So props của phần đầu trang trước và sau mỗi dòng log"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Rendering means that React calls your function and gets a description. Then it compares that with the previous one and touches the page only where they differ. If the text is the same, the observer reports nothing. DevTools can show it as well: changed nodes flash in the Elements panel.<br>• Without Strict Mode the number halves in development. It still counts function calls.<br>• The Profiler measures renders and commits, so it repeats the colleague's number in a nicer form.<br>• The same props suggest that the render was unnecessary. They say nothing about what happened to the page.<br>So twenty renders may be harmless. They cost something only if the function itself is expensive, and that is what the Profiler is good for.",
   "gtVi": "Render nghĩa là React gọi hàm của bạn và nhận về một bản mô tả. Sau đó nó so với bản trước và chỉ đụng vào trang ở chỗ khác nhau. Chữ vẫn vậy thì observer không báo gì. DevTools cũng cho thấy: nút nào đổi sẽ nháy trong bảng Elements.<br>• Tắt Strict Mode thì con số khi phát triển giảm một nửa. Nó vẫn chỉ đếm số lần gọi hàm.<br>• Profiler đo số lần render và commit, tức là nhắc lại con số của đồng nghiệp dưới dạng đẹp hơn.<br>• Props giống nhau gợi ý rằng lần render đó thừa. Nó không cho biết trang có bị đổi không.<br>Vậy hai mươi lần render có thể vô hại. Nó chỉ tốn khi bản thân hàm nặng, và Profiler giỏi ở đúng chỗ đó."
  },
  {
   "ch": 11,
   "nguon": "rx-11-2-key-identity",
   "en": "Users lose a half-typed chat message when they switch between the light and dark theme. The message is kept in the state of <code>ChatPane</code>. Which version keeps it?",
   "vi": "Người dùng mất tin nhắn đang gõ dở khi đổi giao diện sáng tối. Tin nhắn nằm trong state của <code>ChatPane</code>. Bản nào giữ được nó?",
   "pa": [
    [
     "<code>&lt;div className={theme}&gt;&lt;ChatPane /&gt;&lt;/div&gt;</code>",
     "<code>&lt;div className={theme}&gt;&lt;ChatPane /&gt;&lt;/div&gt;</code>"
    ],
    [
     "<code>&lt;div className={theme}&gt;&lt;ChatPane key={theme} /&gt;&lt;/div&gt;</code>",
     "<code>&lt;div className={theme}&gt;&lt;ChatPane key={theme} /&gt;&lt;/div&gt;</code>"
    ],
    [
     "<code>theme === \"dark\" ? &lt;section&gt;&lt;ChatPane /&gt;&lt;/section&gt; : &lt;div&gt;&lt;ChatPane /&gt;&lt;/div&gt;</code>",
     "<code>theme === \"dark\" ? &lt;section&gt;&lt;ChatPane /&gt;&lt;/section&gt; : &lt;div&gt;&lt;ChatPane /&gt;&lt;/div&gt;</code>"
    ],
    [
     "<code>theme === \"dark\" ? &lt;DarkFrame&gt;&lt;ChatPane /&gt;&lt;/DarkFrame&gt; : &lt;LightFrame&gt;&lt;ChatPane /&gt;&lt;/LightFrame&gt;</code>",
     "<code>theme === \"dark\" ? &lt;DarkFrame&gt;&lt;ChatPane /&gt;&lt;/DarkFrame&gt; : &lt;LightFrame&gt;&lt;ChatPane /&gt;&lt;/LightFrame&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React keeps state as long as the same component type stays at the same place in the tree with the same key. With <code>&lt;div className={theme}&gt;</code> only an attribute changes, so nothing is rebuilt.<br>• A key that depends on the theme tells React explicitly: this is another pane now.<br>• <code>section</code> and <code>div</code> are different types. React removes the old branch with everything in it and builds a new one, even though <code>ChatPane</code> looks the same in both.<br>• The same applies to two different wrapper components. <code>DarkFrame</code> and <code>LightFrame</code> occur most often, because they read so nicely.<br>When state disappears \"by itself\", look upwards for a type or a key that has changed. The cure is one wrapper with a prop: <code>&lt;Frame theme={theme}&gt;</code>.",
   "gtVi": "React giữ state chừng nào cùng loại component còn ở cùng chỗ trong cây với cùng key. Với <code>&lt;div className={theme}&gt;</code> thì chỉ một thuộc tính đổi, nên không có gì bị dựng lại.<br>• Key phụ thuộc giao diện là nói thẳng với React: giờ đây là một khung khác.<br>• <code>section</code> và <code>div</code> là hai loại khác nhau. React gỡ nhánh cũ cùng mọi thứ trong đó rồi dựng nhánh mới, dù <code>ChatPane</code> ở hai bên trông giống hệt.<br>• Hai component bọc khác nhau cũng vậy. Kiểu <code>DarkFrame</code> và <code>LightFrame</code> gặp nhiều nhất, vì đọc lên thấy gọn.<br>Khi state \"tự nhiên\" biến mất, hãy nhìn lên phía trên tìm loại hoặc key đã đổi. Cách chữa là một component bọc duy nhất có prop: <code>&lt;Frame theme={theme}&gt;</code>."
  },
  {
   "ch": 11,
   "nguon": "rx-11-3-strict-mode-ref",
   "en": "A timer has Start and Stop buttons. <code>onStop</code> needs the ID that <code>setInterval</code> returned in <code>onStart</code>. The ID is never shown on the page. Which way of storing it fits best?",
   "vi": "Một đồng hồ có nút Bắt đầu và Dừng. <code>onStop</code> cần ID mà <code>setInterval</code> trả về trong <code>onStart</code>. ID này không bao giờ hiện trên trang. Cách cất nào hợp nhất?",
   "pa": [
    [
     "<code>const idRef = useRef(null)</code>: it survives renders and causes none",
     "<code>const idRef = useRef(null)</code>: còn nguyên qua các lần render và không gây render"
    ],
    [
     "<code>let id = null</code> in the component: it survives renders and causes none",
     "<code>let id = null</code> trong component: còn nguyên qua các lần render và không gây render"
    ],
    [
     "<code>let id = null</code> above the component: each instance gets its own variable",
     "<code>let id = null</code> phía trên component: mỗi thể hiện có biến riêng"
    ],
    [
     "<code>const idRef = useRef(null)</code>: React clears the interval on unmount",
     "<code>const idRef = useRef(null)</code>: React tự dừng interval khi gỡ component"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A ref is a small box that belongs to one instance and remains the same between renders. Writing to it does not trigger a render, which suits a value nobody sees.<br>• A <code>let</code> inside the component is created anew on each render. After the first tick, Stop would find <code>null</code>.<br>• A variable above the component exists once per file. With two timers on the page, the second overwrites the ID of the first.<br>• \"React clears the interval on unmount\" has the right code and the wrong reason. React knows nothing about the number in the box. Clearing it is your job, in the cleanup of an effect.<br>Rule of thumb: if the page shows it, use state; if only handlers or effects need it, use a ref.",
   "gtVi": "Ref là một cái hộp nhỏ thuộc về một thể hiện và giữ nguyên giữa các lần render. Ghi vào nó không gây render, hợp với giá trị chẳng ai nhìn thấy.<br>• <code>let</code> bên trong component được tạo mới ở mỗi lần render. Sau nhịp đầu tiên, Dừng chỉ thấy <code>null</code>.<br>• Biến phía trên component chỉ có một cho cả tệp. Trang có hai đồng hồ thì cái sau ghi đè ID của cái trước.<br>• \"React tự dừng interval\" viết mã đúng mà lý do sai. React không biết con số trong hộp là gì. Dừng nó là việc của bạn, trong phần dọn dẹp của effect.<br>Mẹo nhớ: trang có hiện thì dùng state; chỉ hàm xử lý hay effect cần thì dùng ref."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "<code>.card</code> sets <code>font-family: Georgia</code>. A menu is opened inside the card with <code>createPortal(&lt;Menu /&gt;, document.body)</code> and appears in Arial, the font of <code>body</code>. Why?",
   "vi": "<code>.card</code> đặt <code>font-family: Georgia</code>. Một menu được mở bên trong thẻ bằng <code>createPortal(&lt;Menu /&gt;, document.body)</code> và lại hiện chữ Arial, phông của <code>body</code>. Vì sao?",
   "pa": [
    [
     "CSS inherits through the DOM, and there the menu is a child of <code>body</code>",
     "CSS thừa kế theo cây DOM, mà ở đó menu là con của <code>body</code>"
    ],
    [
     "CSS inherits through the React tree, and a portal starts a new React tree",
     "CSS thừa kế theo cây React, mà portal mở ra một cây React mới"
    ],
    [
     "Content of a portal is put into a shadow root, which keeps styles out",
     "Nội dung portal được đặt trong shadow root, nơi chặn kiểu dáng bên ngoài"
    ],
    [
     "Content of a portal is mounted before the styles of the card are applied",
     "Nội dung portal được gắn vào trước khi kiểu của thẻ có hiệu lực"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A portal has two addresses. In the page, its nodes are where you sent them, here under <code>body</code>. In React, it is still a child of the card. The browser calculates styles and knows only the first address.<br>• It is still the same React tree. That is why the menu can read the card's context, and a click in the menu even bubbles to the card's <code>onClick</code>.<br>• React does not create a shadow root. Global rules such as <code>button { … }</code> apply to the menu as usual.<br>• Inheritance is always up to date. The order of mounting does not matter.<br>Give the menu its own class, or put variables such as <code>--font</code> on <code>:root</code>. The advantage in return: <code>overflow: hidden</code> on the card no longer cuts the menu off.",
   "gtVi": "Portal có hai địa chỉ. Trên trang, các nút DOM của nó nằm ở nơi bạn gửi tới, ở đây là dưới <code>body</code>. Trong React, nó vẫn là con của thẻ. Trình duyệt tính kiểu dáng và chỉ biết địa chỉ thứ nhất.<br>• Vẫn là cùng một cây React. Nhờ vậy menu đọc được context của thẻ, và cú bấm trong menu còn lan tới <code>onClick</code> của thẻ.<br>• React không tạo shadow root. Luật chung như <code>button { … }</code> vẫn áp cho menu như thường.<br>• Thừa kế lúc nào cũng được tính theo hiện tại. Thứ tự gắn vào không quan trọng.<br>Hãy cho menu một class riêng, hoặc đặt biến như <code>--font</code> ở <code>:root</code>. Đổi lại được cái lợi: <code>overflow: hidden</code> của thẻ không cắt mất menu nữa."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "Some patients have broken measurement data, and <code>VitalsChart</code> throws while rendering. The whole patient page then disappears. Only the chart should be replaced by a message. What do you do?",
   "vi": "Vài bệnh nhân có số đo bị hỏng, và <code>VitalsChart</code> ném lỗi khi render. Cả trang bệnh nhân biến mất theo. Chỉ biểu đồ nên được thay bằng một lời nhắn. Bạn làm gì?",
   "pa": [
    [
     "<code>&lt;ErrorBoundary fallback={&lt;ChartError /&gt;}&gt;&lt;VitalsChart /&gt;&lt;/ErrorBoundary&gt;</code>",
     "<code>&lt;ErrorBoundary fallback={&lt;ChartError /&gt;}&gt;&lt;VitalsChart /&gt;&lt;/ErrorBoundary&gt;</code>"
    ],
    [
     "<code>&lt;ErrorBoundary fallback={&lt;ChartError /&gt;}&gt;&lt;PatientPage /&gt;&lt;/ErrorBoundary&gt;</code>",
     "<code>&lt;ErrorBoundary fallback={&lt;ChartError /&gt;}&gt;&lt;PatientPage /&gt;&lt;/ErrorBoundary&gt;</code>"
    ],
    [
     "<code>&lt;Suspense fallback={&lt;ChartError /&gt;}&gt;&lt;VitalsChart /&gt;&lt;/Suspense&gt;</code>",
     "<code>&lt;Suspense fallback={&lt;ChartError /&gt;}&gt;&lt;VitalsChart /&gt;&lt;/Suspense&gt;</code>"
    ],
    [
     "<code>try { return &lt;VitalsChart /&gt;; } catch { return &lt;ChartError /&gt;; }</code>",
     "<code>try { return &lt;VitalsChart /&gt;; } catch { return &lt;ChartError /&gt;; }</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a component throws, React looks upwards for the nearest boundary and replaces <b>everything</b> inside it with the fallback. So the position decides how much is lost: directly around the chart, only the chart goes.<br>• Around the page, the header, notes and buttons disappear too, which is the present situation with a nicer text.<br>• <code>Suspense</code> is for waiting. An error passes straight through it.<br>• <code>&lt;VitalsChart /&gt;</code> only creates a description. React calls the component later, when your <code>try</code> block has long been left. It catches nothing.<br>Put a coarse boundary around each route as well, for the errors nobody thought of. When the user opens another patient, the boundary has to be reset, for example with <code>key={patientId}</code>.",
   "gtVi": "Khi một component ném lỗi, React đi ngược lên tìm boundary gần nhất và thay <b>mọi thứ</b> bên trong nó bằng nội dung dự phòng. Vì vậy vị trí quyết định mất bao nhiêu: đặt sát quanh biểu đồ thì chỉ mất biểu đồ.<br>• Đặt quanh cả trang thì phần đầu, ghi chú và các nút cũng mất, tức là tình trạng hiện nay với lời lẽ đẹp hơn.<br>• <code>Suspense</code> dành cho việc chờ. Lỗi đi thẳng qua nó.<br>• <code>&lt;VitalsChart /&gt;</code> chỉ tạo bản mô tả. React gọi component về sau, khi khối <code>try</code> của bạn đã xong từ lâu. Nó chẳng bắt được gì.<br>Cũng nên có một boundary lớn quanh mỗi route cho những lỗi không ai ngờ. Khi người dùng mở bệnh nhân khác thì phải đặt lại boundary, ví dụ bằng <code>key={patientId}</code>."
  },
  {
   "ch": 11,
   "nguon": "rx-11-3-strict-mode-ref",
   "en": "To scroll to a row, a list collects its DOM nodes in a <code>Map</code>. Rows get deleted, but the map keeps growing. Choose TWO callbacks for React 19 that keep it clean.<pre><code>&lt;li key={row.id} ref={/* ? */}&gt;</code></pre>",
   "vi": "Để cuộn tới một dòng, danh sách gom các nút DOM của nó vào một <code>Map</code>. Dòng bị xoá mà map cứ lớn lên. Chọn HAI callback dùng cho React 19 giữ được map sạch.<pre><code>&lt;li key={row.id} ref={/* ? */}&gt;</code></pre>",
   "pa": [
    [
     "<code>node =&gt; { map.set(row.id, node); return () =&gt; { map.delete(row.id); }; }</code>",
     "<code>node =&gt; { map.set(row.id, node); return () =&gt; { map.delete(row.id); }; }</code>"
    ],
    [
     "<code>node =&gt; { if (node) map.set(row.id, node); else map.delete(row.id); }</code>",
     "<code>node =&gt; { if (node) map.set(row.id, node); else map.delete(row.id); }</code>"
    ],
    [
     "<code>node =&gt; { if (node) map.set(row.id, node); }</code>",
     "<code>node =&gt; { if (node) map.set(row.id, node); }</code>"
    ],
    [
     "<code>node =&gt; { map.set(node, row.id); }</code>",
     "<code>node =&gt; { map.set(node, row.id); }</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Since version 19 a ref callback may return a cleanup function, just like an effect. If it returns none, React does what it always did and calls the callback with <code>null</code> when the node is removed. Both ways offer a moment to delete the entry.<br>• With <code>if (node)</code> and no <code>else</code>, the callback receives that <code>null</code> and ignores it. The removed node stays in the map, and so does its memory.<br>• <code>map.set(node, row.id)</code> uses the node as the key. With <code>null</code> it adds one more entry instead of removing one, and looking up a row by its ID no longer works.<br>Use one style at a time: if a cleanup is returned, the call with <code>null</code> does not happen. And note the braces in <code>() =&gt; { map.delete(row.id); }</code>; TypeScript rejects ref callbacks that return anything else by accident, such as <code>node =&gt; (x = node)</code>.",
   "gtVi": "Từ bản 19, callback của ref được trả về một hàm dọn dẹp, giống effect. Không trả về thì React làm như xưa nay: gọi callback với <code>null</code> khi nút bị gỡ. Cả hai cách đều có một thời điểm để xoá mục.<br>• Có <code>if (node)</code> mà không có <code>else</code> thì callback nhận <code>null</code> đó rồi lờ đi. Nút đã gỡ vẫn nằm trong map, chiếm luôn cả bộ nhớ.<br>• <code>map.set(node, row.id)</code> lấy nút làm khoá. Gặp <code>null</code> thì nó thêm một mục nữa chứ không bớt, và không tra dòng theo ID được nữa.<br>Mỗi lần chỉ dùng một kiểu: đã trả về hàm dọn dẹp thì không có lời gọi với <code>null</code>. Để ý ngoặc nhọn trong <code>() =&gt; { map.delete(row.id); }</code>; TypeScript từ chối callback lỡ trả về thứ khác, như <code>node =&gt; (x = node)</code>."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "The profile loads in 400 ms, the activity feed in 3 seconds. Both suspend. At present the user sees a single spinner for 3 seconds. Which structure shows the profile after 400 ms?",
   "vi": "Hồ sơ tải mất 400 ms, dòng hoạt động mất 3 giây. Cả hai đều suspend. Hiện người dùng thấy một biểu tượng tải suốt 3 giây. Cấu trúc nào hiện hồ sơ sau 400 ms?",
   "pa": [
    [
     "<code>&lt;Suspense&gt;&lt;Profile /&gt;&lt;/Suspense&gt;&lt;Suspense&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>",
     "<code>&lt;Suspense&gt;&lt;Profile /&gt;&lt;/Suspense&gt;&lt;Suspense&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>"
    ],
    [
     "<code>&lt;Suspense&gt;&lt;Profile /&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>",
     "<code>&lt;Suspense&gt;&lt;Profile /&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>"
    ],
    [
     "<code>&lt;Suspense&gt;&lt;Suspense&gt;&lt;Profile /&gt;&lt;/Suspense&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>",
     "<code>&lt;Suspense&gt;&lt;Suspense&gt;&lt;Profile /&gt;&lt;/Suspense&gt;&lt;Feed /&gt;&lt;/Suspense&gt;</code>"
    ],
    [
     "<code>&lt;Suspense&gt;&lt;Feed&gt;&lt;Profile /&gt;&lt;/Feed&gt;&lt;/Suspense&gt;</code>",
     "<code>&lt;Suspense&gt;&lt;Feed&gt;&lt;Profile /&gt;&lt;/Feed&gt;&lt;/Suspense&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "(The fallbacks are left out here.) A boundary shows its content only when everything inside it is ready. With one boundary each, the profile does not have to wait for its slow neighbour.<br>• One boundary around both is the present state: the slowest decides.<br>• A boundary around the profile inside the common one looks finer, but the feed suspends in the <b>outer</b> boundary. Its spinner covers the profile as well, although that has a boundary of its own.<br>• <code>&lt;Feed&gt;&lt;Profile /&gt;&lt;/Feed&gt;</code> even makes the profile a child of the feed, so it cannot appear before it.<br>Do not wrap every little thing, though. Ten boundaries mean ten spinners and a page that jumps about. Group what the user reads together, and reserve space with a skeleton of the right height. React also keeps a fallback for about 300 ms once it is on the screen, so that nothing flickers.",
   "gtVi": "(Ở đây đã lược phần fallback.) Một ranh giới chỉ hiện nội dung khi mọi thứ bên trong đã sẵn sàng. Mỗi phần một ranh giới thì hồ sơ không phải chờ hàng xóm chậm chạp.<br>• Một ranh giới quanh cả hai chính là tình trạng hiện nay: cái chậm nhất quyết định.<br>• Thêm ranh giới quanh hồ sơ ở bên trong ranh giới chung trông tinh hơn, nhưng dòng hoạt động suspend ở ranh giới <b>ngoài</b>. Biểu tượng tải của nó che luôn hồ sơ, dù hồ sơ có ranh giới riêng.<br>• <code>&lt;Feed&gt;&lt;Profile /&gt;&lt;/Feed&gt;</code> còn biến hồ sơ thành con của dòng hoạt động, nên không thể hiện trước.<br>Nhưng đừng bọc từng thứ lặt vặt. Mười ranh giới là mười biểu tượng tải và một trang nhảy lung tung. Hãy gom những thứ người dùng đọc cùng nhau, và chừa chỗ bằng khung xương có chiều cao đúng. React cũng giữ fallback đã hiện thêm khoảng 300 ms để màn hình khỏi nháy."
  },
  {
   "ch": 12,
   "nguon": "rx-12-2-transition",
   "en": "A click on a tab renders a heavy report. Someone adds <code>sendAnalytics(report)</code> to the body of <code>Report</code>. The statistics now list reports that users never saw. Why?<pre><code>const [isPending, startTransition] = useTransition();\n\nfunction onTab(id) {\n  startTransition(() =&gt; setReport(id));\n}</code></pre>",
   "vi": "Bấm vào một tab thì render một báo cáo nặng. Có người thêm <code>sendAnalytics(report)</code> vào thân của <code>Report</code>. Giờ thống kê có cả những báo cáo người dùng chưa từng thấy. Vì sao?<pre><code>const [isPending, startTransition] = useTransition();\n\nfunction onTab(id) {\n  startTransition(() =&gt; setReport(id));\n}</code></pre>",
   "pa": [
    [
     "React may render a transition and then discard it without a commit",
     "React có thể render một transition rồi bỏ đi mà không commit"
    ],
    [
     "React delays a transition, so the previous report is sent again",
     "React hoãn transition, nên báo cáo trước đó bị gửi thêm lần nữa"
    ],
    [
     "React runs a transition in a worker, where <code>report</code> is a copy",
     "React chạy transition trong worker, nơi <code>report</code> là một bản sao"
    ],
    [
     "React commits a transition twice, once for each priority",
     "React commit một transition hai lần, mỗi mức ưu tiên một lần"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A transition can be interrupted by a more urgent update. If the user picks report B while A is still being rendered, the click updates <code>isPending</code> at once. React drops the unfinished work on A for that and then renders B. The function for A has already run, and with it the call to <code>sendAnalytics</code>.<br>• The old report stays visible in the meantime, but the extra entries are for reports that never appeared, not for repeated ones.<br>• Everything runs on the main thread. React merely pauses now and then to let the browser react.<br>• There is one commit at most. Double calls in development come from Strict Mode.<br>This is why a component has to be pure. Move the call into <code>useEffect(() =&gt; { sendAnalytics(report); }, [report])</code>: effects run only for renders that were really shown.",
   "gtVi": "Transition có thể bị một cập nhật gấp hơn ngắt ngang. Nếu người dùng chọn báo cáo B lúc A còn đang render, cú bấm cập nhật <code>isPending</code> ngay. Vì vậy React bỏ phần việc dở của A, rồi render B. Hàm cho A thì đã chạy rồi, kéo theo cả lời gọi <code>sendAnalytics</code>.<br>• Trong lúc đó báo cáo cũ vẫn hiện, nhưng các mục thừa là báo cáo chưa từng xuất hiện chứ không phải báo cáo bị lặp.<br>• Mọi thứ chạy trên luồng chính. React chỉ thỉnh thoảng dừng lại cho trình duyệt phản hồi.<br>• Nhiều nhất là một lần commit. Gọi hai lần khi phát triển là do Strict Mode.<br>Đây là lý do component phải thuần. Hãy chuyển lời gọi vào <code>useEffect(() =&gt; { sendAnalytics(report); }, [report])</code>: effect chỉ chạy cho những lần render thật sự được hiện ra."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "On failure the action returns <code>{ errors: { phone: \"Invalid number\" } }</code>. Which expression shows this message under the phone field?<pre><code>const [state, formAction, isPending] =\n  useActionState(savePatient, { errors: {} });</code></pre>",
   "vi": "Khi có lỗi, action trả về <code>{ errors: { phone: \"Invalid number\" } }</code>. Biểu thức nào hiện lời nhắn này dưới ô số điện thoại?<pre><code>const [state, formAction, isPending] =\n  useActionState(savePatient, { errors: {} });</code></pre>",
   "pa": [
    [
     "<code>{state.errors.phone}</code>",
     "<code>{state.errors.phone}</code>"
    ],
    [
     "<code>{formAction.errors.phone}</code>",
     "<code>{formAction.errors.phone}</code>"
    ],
    [
     "<code>{isPending.errors.phone}</code>",
     "<code>{isPending.errors.phone}</code>"
    ],
    [
     "<code>{savePatient.errors.phone}</code>",
     "<code>{savePatient.errors.phone}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>useActionState</code> stores what the action returns and hands it to you as the first value. Before the first submission this is the second argument, <code>{ errors: {} }</code>. That is why reading <code>state.errors.phone</code> is safe from the beginning.<br>• <code>formAction</code> is the function for <code>&lt;form action={formAction}&gt;</code>. It sends, it holds no result.<br>• <code>isPending</code> is <code>true</code> or <code>false</code>, good for disabling the button.<br>• <code>savePatient</code> is your own function and stays the same all the time.<br>Remember that the action receives the previous state first: <code>async function savePatient(prev, formData)</code>. Forgetting <code>prev</code> and calling <code>.get</code> on the first parameter is the usual beginner's mistake. On success, return the same shape, <code>{ errors: {} }</code>, otherwise the next render crashes.",
   "gtVi": "<code>useActionState</code> cất thứ action trả về và đưa cho bạn ở vị trí đầu tiên. Trước lần gửi đầu, đó là đối số thứ hai, <code>{ errors: {} }</code>. Nhờ vậy đọc <code>state.errors.phone</code> an toàn ngay từ đầu.<br>• <code>formAction</code> là hàm dành cho <code>&lt;form action={formAction}&gt;</code>. Nó gửi đi, không chứa kết quả.<br>• <code>isPending</code> là <code>true</code> hoặc <code>false</code>, dùng để khoá nút.<br>• <code>savePatient</code> là hàm của bạn, lúc nào cũng vậy.<br>Nhớ rằng action nhận state trước đó ở vị trí đầu: <code>async function savePatient(prev, formData)</code>. Quên <code>prev</code> rồi gọi <code>.get</code> trên tham số đầu là lỗi người mới hay gặp. Khi thành công cũng trả về cùng hình dạng, <code>{ errors: {} }</code>, không thì lần render sau sẽ sập."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "The confirmed messages are <code>[\"Hi\"]</code>. The user sends \"Are you open?\", and it appears at once. The server rejects it, and the action ends without calling <code>setMessages</code>. What does the list show then?<pre><code>const [shown, addOptimistic] =\n  useOptimistic(messages, (list, text) =&gt; [...list, text]);</code></pre>",
   "vi": "Các tin đã xác nhận là <code>[\"Hi\"]</code>. Người dùng gửi \"Are you open?\" và nó hiện ngay. Máy chủ từ chối, và action kết thúc mà không gọi <code>setMessages</code>. Khi đó danh sách hiện gì?<pre><code>const [shown, addOptimistic] =\n  useOptimistic(messages, (list, text) =&gt; [...list, text]);</code></pre>",
   "pa": [
    [
     "Only \"Hi\", since <code>shown</code> falls back to <code>messages</code>",
     "Chỉ \"Hi\", vì <code>shown</code> trở về theo <code>messages</code>"
    ],
    [
     "Both, since <code>addOptimistic</code> has changed <code>messages</code>",
     "Cả hai, vì <code>addOptimistic</code> đã sửa <code>messages</code>"
    ],
    [
     "Both, until the user removes the failed message",
     "Cả hai, cho tới khi người dùng xoá tin bị lỗi"
    ],
    [
     "Nothing, since an error empties the optimistic list",
     "Không có gì, vì lỗi làm rỗng danh sách lạc quan"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The optimistic value is a layer on top of the real one, and it exists only while the action is running. When the action ends, React calculates <code>shown</code> from <code>messages</code> again, and that still contains only \"Hi\".<br>• <code>addOptimistic</code> never touches <code>messages</code>. You have to do that yourself after success.<br>• Nobody needs to tidy up. That is the benefit over a hand-made copy in state.<br>• Only the layer goes. The confirmed messages stay.<br>The text the user typed is gone too, though, and that is annoying. Catch the error, put the text back into the input, or show it as \"not sent\" with a retry button.",
   "gtVi": "Giá trị lạc quan là một lớp phủ trên giá trị thật, và chỉ tồn tại khi action đang chạy. Action kết thúc thì React tính lại <code>shown</code> từ <code>messages</code>, mà trong đó vẫn chỉ có \"Hi\".<br>• <code>addOptimistic</code> không bao giờ đụng vào <code>messages</code>. Việc đó bạn phải tự làm sau khi thành công.<br>• Không ai phải dọn dẹp. Đó là cái lợi so với tự giữ một bản sao trong state.<br>• Chỉ lớp phủ mất đi. Các tin đã xác nhận còn nguyên.<br>Có điều chữ người dùng vừa gõ cũng mất theo, và như vậy rất bực. Hãy bắt lỗi rồi trả chữ về ô nhập, hoặc hiện tin là \"chưa gửi được\" kèm nút thử lại."
  },
  {
   "ch": 12,
   "nguon": "rx-12-4-compiler-rsc",
   "en": "A Server Component loads a doctor from the database and renders <code>&lt;SlotPicker … /&gt;</code>, a Client Component. Which prop can be passed?",
   "vi": "Một Server Component tải bác sĩ từ CSDL rồi render <code>&lt;SlotPicker … /&gt;</code>, một Client Component. Prop nào truyền được?",
   "pa": [
    [
     "<code>slots={doctor.slots.map(s =&gt; ({ id: s.id, start: s.start }))}</code>",
     "<code>slots={doctor.slots.map(s =&gt; ({ id: s.id, start: s.start }))}</code>"
    ],
    [
     "<code>loadSlots={() =&gt; db.slot.findMany({ where: { doctorId } })}</code>",
     "<code>loadSlots={() =&gt; db.slot.findMany({ where: { doctorId } })}</code>"
    ],
    [
     "<code>connection={db}</code>",
     "<code>connection={db}</code>"
    ],
    [
     "<code>doctor={new DoctorModel(row)}</code>",
     "<code>doctor={new DoctorModel(row)}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The two components run on different machines. Whatever crosses over is written as text and rebuilt in the browser, so it has to be data: plain objects, arrays, strings, numbers, and also <code>Date</code>, <code>Map</code>, <code>Set</code> and promises.<br>• A normal function cannot be sent, because its closure with <code>db</code> lives on the server. The page fails with \"Functions cannot be passed directly to Client Components\", for a dynamic page only when it is opened. The exception is a function marked <code>\"use server\"</code>; the browser then receives a reference and calls it over the network.<br>• A database connection is an open socket plus methods.<br>• An instance of your own class would lose its methods, so React refuses it.<br>Choose the fields deliberately, as <code>slots</code> does here. Whoever passes the whole <code>doctor</code> row also sends the phone number and salary to everyone who opens the page source.",
   "gtVi": "Hai component chạy trên hai máy khác nhau. Thứ gì đi qua thì được ghi thành chữ rồi dựng lại trong trình duyệt, nên nó phải là dữ liệu: object thường, mảng, chuỗi, số, và cả <code>Date</code>, <code>Map</code>, <code>Set</code>, promise.<br>• Hàm thường không gửi được, vì closure của nó với <code>db</code> nằm trên máy chủ. Trang hỏng với lỗi \"Functions cannot be passed directly to Client Components\"; trang động thì tới lúc mở mới thấy. Ngoại lệ là hàm đánh dấu <code>\"use server\"</code>; khi đó trình duyệt nhận một tham chiếu và gọi nó qua mạng.<br>• Kết nối CSDL là một socket đang mở cùng các phương thức.<br>• Đối tượng của class tự viết sẽ mất phương thức, nên React từ chối.<br>Hãy chọn từng trường có chủ ý, như <code>slots</code> ở đây. Ai truyền cả dòng <code>doctor</code> là gửi luôn số điện thoại và mức lương cho bất cứ người nào mở mã nguồn trang."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "This Client Component shows its fallback for ever and sends one request after another. Which change fixes it?<pre><code>function Bio({ id }) {\n  const bio = use(fetchBio(id));\n  return &lt;p&gt;{bio.text}&lt;/p&gt;;\n}</code></pre>",
   "vi": "Client Component này hiện fallback mãi và gửi hết request này tới request khác. Thay đổi nào sửa được?<pre><code>function Bio({ id }) {\n  const bio = use(fetchBio(id));\n  return &lt;p&gt;{bio.text}&lt;/p&gt;;\n}</code></pre>",
   "pa": [
    [
     "The Server Component calls <code>fetchBio(id)</code> and passes the promise as a prop",
     "Server Component gọi <code>fetchBio(id)</code> rồi truyền promise xuống qua prop"
    ],
    [
     "<code>Bio</code> creates the promise one line earlier, <code>const p = fetchBio(id)</code>, then <code>use(p)</code>",
     "<code>Bio</code> tạo promise sớm hơn một dòng, <code>const p = fetchBio(id)</code>, rồi <code>use(p)</code>"
    ],
    [
     "<code>Bio</code> becomes an <code>async function</code> and reads <code>await fetchBio(id)</code> in place of <code>use</code>",
     "<code>Bio</code> thành <code>async function</code> và đọc <code>await fetchBio(id)</code> thay cho <code>use</code>"
    ],
    [
     "<code>Bio</code> calls <code>use(Promise.resolve(fetchBio(id)))</code>, so that the promise is native",
     "<code>Bio</code> gọi <code>use(Promise.resolve(fetchBio(id)))</code> để promise là loại gốc"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>use</code> needs the <b>same</b> promise at every attempt. When <code>Bio</code> suspends and is tried again, its body runs once more and creates a new promise, which is again unfinished. A promise from outside stays the same between the attempts.<br>• An extra line changes nothing. The call is still in the body and runs each time.<br>• Async components exist only on the server. In a Client Component React reports an error, and <code>await</code> would start a new request on each render too.<br>• <code>Promise.resolve</code> returns a native promise unchanged. The new <code>fetchBio</code> call is still there.<br><code>useState(() =&gt; fetchBio(id))</code> in <code>Bio</code> is no safe place either: React does not keep the state of a component that suspended before it was mounted. Without Server Components, take a cache outside the component; <code>useSuspenseQuery</code> from TanStack Query does exactly this, keyed by <code>[\"bio\", id]</code>.",
   "gtVi": "<code>use</code> cần <b>cùng một</b> promise ở mọi lần thử. Khi <code>Bio</code> suspend rồi được thử lại, thân hàm chạy thêm lần nữa và tạo promise mới, lại chưa xong. Promise lấy từ bên ngoài thì giữ nguyên giữa các lần thử.<br>• Thêm một dòng không đổi được gì. Lời gọi vẫn nằm trong thân hàm và lần nào cũng chạy.<br>• Component async chỉ có trên máy chủ. Trong Client Component thì React báo lỗi, và <code>await</code> cũng phát request mới ở mỗi lần render.<br>• <code>Promise.resolve</code> trả về nguyên promise gốc. Lời gọi <code>fetchBio</code> mới vẫn còn đó.<br><code>useState(() =&gt; fetchBio(id))</code> trong <code>Bio</code> cũng không phải chỗ an toàn: React không giữ state của component đã suspend trước khi được gắn vào. Không có Server Component thì lấy một cache nằm ngoài component; <code>useSuspenseQuery</code> của TanStack Query làm đúng việc này, theo khoá <code>[\"bio\", id]</code>."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "Two products share a <code>useMenu</code> hook but look completely different. Which piece of code belongs in the hook?",
   "vi": "Hai sản phẩm dùng chung hook <code>useMenu</code> nhưng trông khác hẳn nhau. Đoạn mã nào thuộc về hook?",
   "pa": [
    [
     "<code>if (e.key === \"ArrowDown\") setActive(i =&gt; (i + 1) % count);</code>",
     "<code>if (e.key === \"ArrowDown\") setActive(i =&gt; (i + 1) % count);</code>"
    ],
    [
     "<code>const itemClass = active ? \"bg-teal-600\" : \"bg-white\";</code>",
     "<code>const itemClass = active ? \"bg-teal-600\" : \"bg-white\";</code>"
    ],
    [
     "<code>const panelWidth = Math.max(240, triggerWidth);</code>",
     "<code>const panelWidth = Math.max(240, triggerWidth);</code>"
    ],
    [
     "<code>return &lt;ul className=\"menu\"&gt;{items.map(renderItem)}&lt;/ul&gt;;</code>",
     "<code>return &lt;ul className=\"menu\"&gt;{items.map(renderItem)}&lt;/ul&gt;;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Headless means: the hook knows how a menu <b>behaves</b>, the product decides how it <b>looks</b>. Arrow keys, the active entry, closing with Escape and the ARIA attributes are the same in every design, and they are the hard part.<br>• The class names contain the colours of one brand. The second product would have to fight against them.<br>• The same goes for a minimum width.<br>• As soon as the hook returns finished markup, it is a component with a fixed structure. The other design may need <code>div</code>s and icons.<br>Typically such a hook returns functions like <code>getItemProps(index)</code>, with <code>role</code>, <code>id</code>, <code>aria-selected</code> and handlers. Downshift, React Aria and TanStack Table work this way, so look there before building your own.",
   "gtVi": "Headless nghĩa là: hook biết menu <b>hoạt động</b> ra sao, còn sản phẩm quyết định nó <b>trông</b> thế nào. Phím mũi tên, mục đang chọn, đóng bằng Escape và các thuộc tính ARIA thì thiết kế nào cũng như nhau, và đó mới là phần khó.<br>• Tên class chứa màu của một thương hiệu. Sản phẩm thứ hai sẽ phải chống lại chúng.<br>• Chiều rộng tối thiểu cũng vậy.<br>• Hook mà trả về markup làm sẵn thì nó là một component có cấu trúc cố định. Thiết kế kia có khi cần <code>div</code> và biểu tượng.<br>Thường thì hook kiểu này trả về các hàm như <code>getItemProps(index)</code>, gồm <code>role</code>, <code>id</code>, <code>aria-selected</code> và hàm xử lý. Downshift, React Aria và TanStack Table làm theo cách này, nên xem ở đó trước khi tự viết."
  },
  {
   "ch": 13,
   "nguon": "rx-13-2-hook-styling",
   "en": "<code>billing.css</code> and <code>booking.css</code> both contain <code>.title { … }</code>. Since billing was added, the headings on the booking page are red. Which change makes such collisions impossible, even with features written in the future?",
   "vi": "<code>billing.css</code> và <code>booking.css</code> đều có <code>.title { … }</code>. Từ khi thêm phần thanh toán, tiêu đề ở trang đặt lịch hoá đỏ. Thay đổi nào khiến kiểu đụng độ này không thể xảy ra, kể cả với tính năng viết sau này?",
   "pa": [
    [
     "Rename the files to <code>*.module.css</code> and use <code>styles.title</code>",
     "Đổi tên tệp thành <code>*.module.css</code> và dùng <code>styles.title</code>"
    ],
    [
     "Import <code>booking.css</code> last, so that its rules win",
     "Import <code>booking.css</code> sau cùng để luật của nó thắng"
    ],
    [
     "Write <code>.title</code> in <code>booking.css</code> with <code>!important</code>",
     "Viết <code>.title</code> trong <code>booking.css</code> kèm <code>!important</code>"
    ],
    [
     "Import <code>billing.css</code> only inside <code>BillingPage.tsx</code>",
     "Chỉ import <code>billing.css</code> trong <code>BillingPage.tsx</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "With CSS Modules the build turns <code>title</code> into something unique, such as <code>_title_x7k2_1</code>, and <code>styles.title</code> gives you that name. Two files can no longer mean the same class, however many there are.<br>• The order repairs one page and damages the other. After code splitting, the order can even depend on which page was visited first.<br>• <code>!important</code> starts an arms race. The next feature needs it too.<br>• Many expect an import in <code>BillingPage.tsx</code> to be enough. An import is not a scope: once the file has been loaded, its rules apply to the whole document, and they stay after the user has left the page.<br>Only class names are protected. A rule such as <code>h2 { color: red }</code> in a module file is still global, and that is a common surprise.",
   "gtVi": "Với CSS Modules, lúc build <code>title</code> được đổi thành tên duy nhất như <code>_title_x7k2_1</code>, và <code>styles.title</code> đưa bạn tên đó. Hai tệp không thể cùng chỉ một class nữa, có bao nhiêu tệp cũng vậy.<br>• Đổi thứ tự là chữa trang này, hỏng trang kia. Khi đã tách mã, thứ tự còn có thể phụ thuộc trang nào được mở trước.<br>• <code>!important</code> mở ra cuộc chạy đua. Tính năng sau cũng sẽ cần nó.<br>• Nhiều người tưởng chỉ import trong <code>BillingPage.tsx</code> là đủ. Import không phải phạm vi: tệp đã tải thì luật của nó áp cho cả tài liệu, và ở lại sau khi người dùng rời trang.<br>Chỉ tên class được bảo vệ. Luật như <code>h2 { color: red }</code> trong tệp module vẫn là luật chung, và chỗ này hay làm người ta bất ngờ."
  },
  {
   "ch": 13,
   "nguon": "rx-13-3-danh-sach-dai",
   "en": "A virtualised list of 5,000 patients has a note field in each row. A nurse types a note, scrolls down to check something, comes back, and the note is empty. Where should the text be kept?",
   "vi": "Danh sách ảo hoá 5.000 bệnh nhân có ô ghi chú ở mỗi dòng. Y tá gõ một ghi chú, cuộn xuống xem vài thứ, quay lại thì ghi chú trống. Nên giữ chữ ở đâu?",
   "pa": [
    [
     "Above the list, in an object with the patient ID as the key",
     "Phía trên danh sách, trong một object có khoá là ID bệnh nhân"
    ],
    [
     "Above the list, in an array with the visible row number as the index",
     "Phía trên danh sách, trong mảng có chỉ số là số dòng đang hiện"
    ],
    [
     "In each row, in a <code>useState</code> that starts with an empty string",
     "Trong từng dòng, bằng <code>useState</code> khởi đầu là chuỗi rỗng"
    ],
    [
     "In each row, in a <code>useRef</code>, as refs are not lost in renders",
     "Trong từng dòng, bằng <code>useRef</code>, vì ref không mất qua các lần render"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Virtualising means that only the visible rows exist. A row that scrolls out is unmounted, and its state goes with it. Whatever has to survive must live in something that stays mounted, and it must be filed under something that identifies the patient.<br>• The visible row number belongs to a place on the screen. After scrolling, row 3 is another patient, and the note would be attached to the wrong person. In a clinic this is the worst variant.<br>• <code>useState</code> in the row is the bug itself.<br>• A ref survives renders but not unmounting. These are two different things.<br>A <code>Map</code> in a store or React Hook Form with <code>notes.${id}</code> does the same job. Test it with a real scroll container, since a short test list never unmounts anything.",
   "gtVi": "Ảo hoá nghĩa là chỉ những dòng nhìn thấy mới tồn tại. Dòng cuộn ra ngoài bị gỡ, state đi theo. Thứ gì phải sống sót thì phải nằm ở nơi không bị gỡ, và phải cất theo cái gì đó nhận ra được bệnh nhân.<br>• Số dòng đang hiện thuộc về một chỗ trên màn hình. Cuộn đi thì dòng 3 là bệnh nhân khác, và ghi chú bị gắn nhầm người. Ở phòng khám đây là kiểu tệ nhất.<br>• <code>useState</code> trong dòng chính là lỗi đang gặp.<br>• Ref sống qua các lần render nhưng không sống qua việc bị gỡ. Đó là hai chuyện khác nhau.<br><code>Map</code> trong một store, hoặc React Hook Form với <code>notes.${id}</code>, cũng làm được. Hãy thử với khung cuộn thật, vì danh sách ngắn trong test chẳng bao giờ gỡ dòng nào."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "Editors write health articles in a CMS, and the page shows them with <code>dangerouslySetInnerHTML</code>. One editor account was hacked and an article contained <code>&lt;img src=x onerror=\"…\"&gt;</code>. Choose TWO approaches that stop such code from running.",
   "vi": "Biên tập viên viết bài sức khoẻ trong CMS, trang hiện bài bằng <code>dangerouslySetInnerHTML</code>. Một tài khoản biên tập bị chiếm và có bài chứa <code>&lt;img src=x onerror=\"…\"&gt;</code>. Chọn HAI cách khiến mã như vậy không chạy được.",
   "pa": [
    [
     "Pass the HTML through DOMPurify with a list of allowed tags first",
     "Cho HTML qua DOMPurify với danh sách thẻ được phép trước đã"
    ],
    [
     "Store Markdown and render it to React elements without raw HTML",
     "Lưu Markdown rồi render thành phần tử React, không nhận HTML thô"
    ],
    [
     "Remove every <code>&lt;script&gt;…&lt;/script&gt;</code> with a regular expression first",
     "Xoá mọi <code>&lt;script&gt;…&lt;/script&gt;</code> bằng biểu thức chính quy trước đã"
    ],
    [
     "Accept articles only from editors who signed in with two factors",
     "Chỉ nhận bài của biên tập viên đăng nhập hai lớp"
    ]
   ],
   "so_dung": 2,
   "gtEn": "An allowlist keeps the few things you know, such as <code>p</code>, <code>b</code> and <code>a</code>, and drops the rest, including <code>onerror</code>. Rendering to React elements avoids the HTML parser altogether: what is not known Markdown appears as text.<br>• The regular expression does not even touch the attack described here, as it contains no <code>script</code> tag. A list of forbidden things is never complete.<br>• Two factors make a takeover less likely. Once it has happened, or if the editor pastes something harmful unknowingly, the code still runs. Who wrote it does not say whether it is safe.<br>Sanitise at the moment of display or with the same library on the server, and add a Content Security Policy as a second line of defence. Be careful with links as well: <code>href=\"javascript:…\"</code> must also be filtered. React 19 blocks such an address only in its own <code>&lt;a&gt;</code> elements, not in an HTML string.",
   "gtVi": "Danh sách cho phép giữ lại vài thứ bạn biết, như <code>p</code>, <code>b</code>, <code>a</code>, và bỏ phần còn lại, gồm cả <code>onerror</code>. Render thành phần tử React thì không đụng tới bộ đọc HTML: thứ gì không phải Markdown sẽ hiện ra như chữ.<br>• Biểu thức chính quy còn chẳng chạm tới cuộc tấn công ở đây, vì nó không có thẻ <code>script</code> nào. Danh sách thứ bị cấm không bao giờ đủ.<br>• Hai lớp làm việc chiếm tài khoản khó hơn. Khi đã bị chiếm, hoặc biên tập viên lỡ dán thứ độc hại, mã vẫn chạy. Ai viết không cho biết nội dung có an toàn không.<br>Hãy lọc ngay lúc hiển thị, hoặc bằng cùng thư viện trên máy chủ, và thêm Content Security Policy làm lớp chắn thứ hai. Để ý cả đường dẫn: <code>href=\"javascript:…\"</code> cũng phải bị lọc. React 19 chỉ chặn địa chỉ kiểu này trong phần tử <code>&lt;a&gt;</code> của chính nó, không chặn trong chuỗi HTML."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "A patient books from Paris an appointment at the clinic in Ho Chi Minh City. The API sends <code>2026-10-01T00:30:00Z</code>. The page has to show 07:30, the clinic's time, for everyone. Which options do you pass to <code>Intl.DateTimeFormat(\"vi-VN\", …)</code>?",
   "vi": "Một bệnh nhân ở Paris đặt lịch khám tại phòng khám ở TP. Hồ Chí Minh. API gửi <code>2026-10-01T00:30:00Z</code>. Với ai trang cũng phải hiện 07:30, giờ của phòng khám. Bạn truyền tuỳ chọn nào cho <code>Intl.DateTimeFormat(\"vi-VN\", …)</code>?",
   "pa": [
    [
     "<code>{ timeStyle: \"short\", timeZone: \"Asia/Ho_Chi_Minh\" }</code>",
     "<code>{ timeStyle: \"short\", timeZone: \"Asia/Ho_Chi_Minh\" }</code>"
    ],
    [
     "<code>{ timeStyle: \"short\", timeZoneName: \"short\" }</code>",
     "<code>{ timeStyle: \"short\", timeZoneName: \"short\" }</code>"
    ],
    [
     "<code>{ timeStyle: \"short\", hourCycle: \"h23\" }</code>",
     "<code>{ timeStyle: \"short\", hourCycle: \"h23\" }</code>"
    ],
    [
     "<code>{ timeStyle: \"short\" }</code>",
     "<code>{ timeStyle: \"short\" }</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The <code>Z</code> time is one exact moment. To show it on a clock you have to say <b>whose</b> clock, and that is <code>timeZone</code>. Without it, JavaScript takes the zone of the device.<br>• <code>timeZoneName</code> only asks for the name of the zone to be printed next to the time. Together with <code>timeStyle</code> it even throws a <code>TypeError</code>.<br>• <code>hourCycle</code> chooses between 12 and 24 hours. In Paris the page would say 02:30, neatly formatted.<br>• <code>timeStyle</code> alone is the trap: <code>vi-VN</code> sounds like Vietnam, but it is a language and its formats, not a place. In Vietnam it looks correct, so nobody notices during testing.<br>Run your tests with <code>TZ=America/New_York</code> once. And store the zone with the clinic, not in the code, as soon as there is a second branch abroad.",
   "gtVi": "Giờ có <code>Z</code> là một thời điểm chính xác. Muốn hiện nó lên đồng hồ thì phải nói đồng hồ <b>của ai</b>, đó là <code>timeZone</code>. Không ghi thì JavaScript lấy múi giờ của thiết bị.<br>• <code>timeZoneName</code> chỉ yêu cầu in tên múi giờ bên cạnh giờ. Dùng chung với <code>timeStyle</code> nó còn ném <code>TypeError</code>.<br>• <code>hourCycle</code> chọn giữa kiểu 12 và 24 giờ. Ở Paris trang sẽ ghi 02:30, định dạng rất gọn.<br>• Chỉ có <code>timeStyle</code> là cái bẫy: <code>vi-VN</code> nghe như Việt Nam, nhưng nó là ngôn ngữ và cách viết, không phải địa điểm. Ở Việt Nam nó trông đúng, nên lúc thử không ai nhận ra.<br>Hãy chạy test một lần với <code>TZ=America/New_York</code>. Và lưu múi giờ theo phòng khám chứ đừng ghi trong mã, ngay khi có chi nhánh thứ hai ở nước ngoài."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "A page has a <code>&lt;Tabs&gt;</code> group, and one of its panels contains another <code>&lt;Tabs&gt;</code> group. Choosing a tab in the inner group must not change the outer one. How should <code>Tabs</code> pass on the active tab?",
   "vi": "Trang có một nhóm <code>&lt;Tabs&gt;</code>, và một bảng của nó lại chứa nhóm <code>&lt;Tabs&gt;</code> khác. Chọn tab ở nhóm trong không được đổi nhóm ngoài. <code>Tabs</code> nên truyền tab đang chọn xuống bằng cách nào?",
   "pa": [
    [
     "Each <code>&lt;Tabs&gt;</code> renders its own provider with its own state",
     "Mỗi <code>&lt;Tabs&gt;</code> render provider riêng với state riêng"
    ],
    [
     "One provider at the top of the app holds the active tab",
     "Một provider ở đầu ứng dụng giữ tab đang chọn"
    ],
    [
     "One Zustand store holds the active tab for all groups",
     "Một store Zustand giữ tab đang chọn cho mọi nhóm"
    ],
    [
     "Each <code>&lt;Tab&gt;</code> finds its group with <code>document.querySelector</code>",
     "Mỗi <code>&lt;Tab&gt;</code> tìm nhóm của nó bằng <code>document.querySelector</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>useContext</code> takes the nearest provider above. The tabs of the inner group find the inner provider, those of the outer group the outer one. The nesting of the components settles the question without any names.<br>• One provider for the whole app has room for one active tab. Choosing \"Tab 2\" inside would select \"Tab 2\" outside as well.<br>• The store has the same problem. You could add a group ID to every call, and then the user of the component has to invent IDs and keep them unique.<br>• <code>querySelector</code> returns the first match in the document, normally the outer group. It also does not notice when the state changes.<br>The IDs that connect a tab with its panel (<code>aria-controls</code>) must differ between the groups too. <code>useId()</code> in each <code>&lt;Tabs&gt;</code> provides them.",
   "gtVi": "<code>useContext</code> lấy provider gần nhất phía trên. Tab của nhóm trong gặp provider trong, tab của nhóm ngoài gặp provider ngoài. Cách lồng component tự giải quyết, không cần đặt tên gì.<br>• Một provider cho cả ứng dụng chỉ chứa được một tab đang chọn. Chọn \"Tab 2\" bên trong thì bên ngoài cũng nhảy sang \"Tab 2\".<br>• Store cũng vướng y vậy. Có thể thêm ID nhóm vào mọi lời gọi, nhưng khi đó người dùng component phải nghĩ ra ID và giữ cho khỏi trùng.<br>• <code>querySelector</code> trả về phần tử khớp đầu tiên trong tài liệu, thường là nhóm ngoài. Nó cũng không hay biết khi state đổi.<br>ID nối một tab với bảng của nó (<code>aria-controls</code>) cũng phải khác nhau giữa các nhóm. Gọi <code>useId()</code> trong mỗi <code>&lt;Tabs&gt;</code> là có."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "At the reception computer, An signs out and Binh signs in without reloading the page. For half a second Binh sees An's appointments. The app uses TanStack Query with the key <code>[\"my-appointments\"]</code>. Which line belongs in the sign-out function?",
   "vi": "Ở máy quầy tiếp tân, An đăng xuất rồi Bình đăng nhập mà không tải lại trang. Trong nửa giây Bình thấy lịch hẹn của An. Ứng dụng dùng TanStack Query với key <code>[\"my-appointments\"]</code>. Dòng nào thuộc về hàm đăng xuất?",
   "pa": [
    [
     "<code>queryClient.clear();</code>",
     "<code>queryClient.clear();</code>"
    ],
    [
     "<code>queryClient.invalidateQueries();</code>",
     "<code>queryClient.invalidateQueries();</code>"
    ],
    [
     "<code>queryClient.refetchQueries();</code>",
     "<code>queryClient.refetchQueries();</code>"
    ],
    [
     "<code>queryClient.setDefaultOptions({ queries: { staleTime: 0 } });</code>",
     "<code>queryClient.setDefaultOptions({ queries: { staleTime: 0 } });</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The key does not say whose appointments these are, so Binh's page finds An's data in the cache and shows it while loading. <code>clear()</code> removes the data itself.<br>• <code>invalidateQueries</code> only marks it as old. Old data is still displayed until the new arrives, normally a pleasant feature and here a leak.<br>• <code>refetchQueries</code> loads mounted and unmounted queries again. An's data stays until the answers come in, and after signing out these are just 401 errors.<br>• <code>staleTime: 0</code> is the default. It decides when to load again, not whether to show.<br>In addition put the user into the key, <code>[\"my-appointments\", userId]</code>, so that the mistake cannot come back through another door. Think of the other places too: Zustand stores with <code>persist</code>, <code>localStorage</code>, a service worker cache.",
   "gtVi": "Key không nói đây là lịch của ai, nên trang của Bình tìm thấy dữ liệu của An trong cache và hiện nó trong lúc tải. <code>clear()</code> xoá chính dữ liệu đó.<br>• <code>invalidateQueries</code> chỉ đánh dấu là cũ. Dữ liệu cũ vẫn được hiện tới khi có dữ liệu mới, bình thường là tính năng dễ chịu, ở đây là rò rỉ.<br>• <code>refetchQueries</code> tải lại cả query đang gắn lẫn không gắn. Dữ liệu của An còn đó tới khi có câu trả lời, mà sau khi đăng xuất thì chỉ toàn lỗi 401.<br>• <code>staleTime: 0</code> là mặc định. Nó quyết định khi nào tải lại, không quyết định có hiện hay không.<br>Ngoài ra hãy đưa người dùng vào key, <code>[\"my-appointments\", userId]</code>, để lỗi này không quay lại bằng cửa khác. Nghĩ tới cả những chỗ khác: store Zustand có <code>persist</code>, <code>localStorage</code>, cache của service worker."
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "After a backend release, <code>GET /doctors</code> still returns 200, but <code>fullName</code> is now called <code>name</code>. TypeScript is green, and the page crashes in <code>doctor.fullName.split(\" \")</code>. What would have reported the real cause at the place where the data arrives?",
   "vi": "Sau một bản phát hành của backend, <code>GET /doctors</code> vẫn trả 200, nhưng <code>fullName</code> nay tên là <code>name</code>. TypeScript xanh, còn trang sập ở <code>doctor.fullName.split(\" \")</code>. Cách nào đã báo đúng nguyên nhân ngay chỗ dữ liệu đi vào?",
   "pa": [
    [
     "<code>const doctors = z.array(Doctor).parse(await res.json());</code>",
     "<code>const doctors = z.array(Doctor).parse(await res.json());</code>"
    ],
    [
     "<code>const doctors = (await res.json()) as Doctor[];</code>",
     "<code>const doctors = (await res.json()) as Doctor[];</code>"
    ],
    [
     "<code>const doctors: Doctor[] = await res.json();</code>",
     "<code>const doctors: Doctor[] = await res.json();</code>"
    ],
    [
     "<code>const doctors = (await res.json()) satisfies Doctor[];</code>",
     "<code>const doctors = (await res.json()) satisfies Doctor[];</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "TypeScript disappears when the code is built, so in the browser nobody compares the answer with the type. <code>parse</code> does it while the program is running, and its error names the field: <code>fullName</code>, expected string, received undefined.<br>• <code>as</code> is a promise you give to the compiler. It checks nothing.<br>• The annotation looks more honest than <code>as</code>. But <code>res.json()</code> returns <code>any</code>, and <code>any</code> fits everywhere.<br>• <code>satisfies</code> is a check, though only at compile time, and <code>any</code> passes that one too.<br>With <code>type Doctor = z.infer&lt;typeof Doctor&gt;</code> you write the shape only once. In production you may prefer <code>safeParse</code>: report the error to your monitoring and show an understandable message in place of a white page.",
   "gtVi": "TypeScript biến mất khi build, nên trong trình duyệt không ai so câu trả lời với kiểu. <code>parse</code> làm việc đó lúc chương trình chạy, và lỗi của nó nêu đúng tên trường: <code>fullName</code>, cần string, nhận undefined.<br>• <code>as</code> là lời hứa bạn đưa cho trình biên dịch. Nó không kiểm gì cả.<br>• Ghi kiểu cho biến trông đàng hoàng hơn <code>as</code>. Nhưng <code>res.json()</code> trả về <code>any</code>, mà <code>any</code> thì hợp với mọi thứ.<br>• <code>satisfies</code> là một phép kiểm, nhưng chỉ lúc biên dịch, và <code>any</code> cũng qua luôn.<br>Với <code>type Doctor = z.infer&lt;typeof Doctor&gt;</code>, bạn chỉ viết hình dạng một lần. Trên production có thể dùng <code>safeParse</code>: báo lỗi về hệ thống giám sát và hiện lời nhắn dễ hiểu thay cho trang trắng."
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "The page sends SMS reminders through a paid service. The key is in <code>VITE_SMS_KEY</code>, and somebody found it in the JavaScript file and used it. The key has been replaced. How should the new one be used?",
   "vi": "Trang gửi tin nhắn SMS nhắc lịch qua một dịch vụ trả tiền. Khoá nằm trong <code>VITE_SMS_KEY</code>, và có người tìm thấy nó trong tệp JavaScript rồi đem dùng. Khoá đã được thay. Khoá mới nên dùng thế nào?",
   "pa": [
    [
     "The browser calls your own API, which adds the key on the server",
     "Trình duyệt gọi API của bạn, và API gắn khoá ở phía máy chủ"
    ],
    [
     "The browser reads the key from <code>SMS_KEY</code>, without the <code>VITE_</code> prefix",
     "Trình duyệt đọc khoá từ <code>SMS_KEY</code>, không có tiền tố <code>VITE_</code>"
    ],
    [
     "The browser fetches the key from your API shortly before sending",
     "Trình duyệt lấy khoá từ API của bạn ngay trước khi gửi"
    ],
    [
     "The browser decrypts a key that was encrypted during the build",
     "Trình duyệt giải mã một khoá đã được mã hoá lúc build"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Whatever the browser knows, the visitor knows as well. The key must stay on a machine you control. The browser only says \"send the reminder for appointment 17\", and your server checks who is asking and how often.<br>• Without the prefix Vite does not put the value into the bundle. That is safe, but <code>import.meta.env.SMS_KEY</code> is then <code>undefined</code> and nothing works.<br>• A key fetched at the last moment is visible in the Network tab.<br>• To decrypt it, the browser needs the second key, and that one is in the bundle too.<br>The server route needs protection of its own: sign-in, a limit per user, and a fixed text. Otherwise strangers send SMS at your expense without ever seeing the key.",
   "gtVi": "Trình duyệt biết gì thì khách truy cập cũng biết cái đó. Khoá phải nằm ở máy do bạn kiểm soát. Trình duyệt chỉ nói \"gửi nhắc lịch cho cuộc hẹn 17\", còn máy chủ của bạn kiểm xem ai đang hỏi và hỏi bao nhiêu lần.<br>• Bỏ tiền tố thì Vite không đưa giá trị vào gói. Như vậy an toàn, nhưng <code>import.meta.env.SMS_KEY</code> là <code>undefined</code> và không gửi được gì.<br>• Khoá lấy vào phút chót thì nhìn thấy ngay trong tab Network.<br>• Muốn giải mã, trình duyệt cần khoá thứ hai, mà khoá đó cũng nằm trong gói.<br>Route phía máy chủ cũng cần được bảo vệ: phải đăng nhập, giới hạn theo người, và nội dung tin cố định. Không thì người lạ vẫn gửi SMS bằng tiền của bạn mà chẳng cần thấy khoá."
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "A new call fails with <code>Unexpected token '&lt;', \"&lt;!doctype \"... is not valid JSON</code>. The status is 200, and the backend team says the endpoint works. What do you look at first?",
   "vi": "Một lời gọi mới báo lỗi <code>Unexpected token '&lt;', \"&lt;!doctype \"... is not valid JSON</code>. Mã trạng thái là 200, và nhóm backend bảo endpoint vẫn chạy. Bạn nhìn vào đâu trước?",
   "pa": [
    [
     "The URL that was requested and the body that came back",
     "URL đã được gọi và phần thân trả về"
    ],
    [
     "The request's <code>Accept</code> header and the CORS settings",
     "Header <code>Accept</code> của request và cấu hình CORS"
    ],
    [
     "The TypeScript type of the response and its fields",
     "Kiểu TypeScript của phản hồi và các trường của nó"
    ],
    [
     "The status code and the number of attempts made",
     "Mã trạng thái và số lần đã thử lại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>&lt;!doctype</code> is the beginning of a web page. So somebody answered with HTML, most likely your own frontend server: it returns <code>index.html</code> with 200 for every address it does not know. The URL shows it, for example <code>/doctors</code> without <code>/api</code>, or a relative address that was completed from <code>/booking/</code>.<br>• A CORS problem ends in a network error, not in a readable text. And many servers ignore <code>Accept</code>.<br>• The type exists only for the compiler and has not seen this answer.<br>• The status is known: 200. That is what makes the case misleading.<br>Build the check into your API function: if <code>res.headers.get(\"content-type\")</code> does not contain <code>application/json</code>, throw an error with the URL. Next time the message explains itself.",
   "gtVi": "<code>&lt;!doctype</code> là phần mở đầu của một trang web. Vậy có ai đó đã trả về HTML, nhiều khả năng là chính máy chủ frontend của bạn: nó trả <code>index.html</code> kèm 200 cho mọi địa chỉ nó không biết. URL cho thấy điều đó, ví dụ <code>/doctors</code> thiếu <code>/api</code>, hoặc địa chỉ tương đối được ghép từ <code>/booking/</code>.<br>• Lỗi CORS kết thúc bằng lỗi mạng chứ không ra chữ đọc được. Và nhiều máy chủ bỏ qua <code>Accept</code>.<br>• Kiểu chỉ có với trình biên dịch và chưa từng thấy câu trả lời này.<br>• Mã trạng thái thì biết rồi: 200. Chính nó làm ca này đánh lừa người ta.<br>Hãy đưa phép kiểm vào hàm gọi API: <code>res.headers.get(\"content-type\")</code> không chứa <code>application/json</code> thì ném lỗi kèm URL. Lần sau thông báo tự giải thích."
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "After each release, some visitors get a white page until they press Ctrl+F5. Their browser uses an old <code>index.html</code> that asks for <code>assets/index-a1b2.js</code>, and this file has been replaced by <code>index-c3d4.js</code>. Which cache headers fit?",
   "vi": "Sau mỗi bản phát hành, vài khách thấy trang trắng cho tới khi bấm Ctrl+F5. Trình duyệt của họ dùng <code>index.html</code> cũ, đòi <code>assets/index-a1b2.js</code>, mà tệp này đã bị thay bằng <code>index-c3d4.js</code>. Header cache nào hợp?",
   "pa": [
    [
     "<code>index.html</code>: <code>no-cache</code>; <code>assets/*</code>: <code>max-age=31536000, immutable</code>",
     "<code>index.html</code>: <code>no-cache</code>; <code>assets/*</code>: <code>max-age=31536000, immutable</code>"
    ],
    [
     "<code>index.html</code>: <code>max-age=31536000, immutable</code>; <code>assets/*</code>: <code>no-cache</code>",
     "<code>index.html</code>: <code>max-age=31536000, immutable</code>; <code>assets/*</code>: <code>no-cache</code>"
    ],
    [
     "<code>index.html</code>: <code>max-age=86400</code>; <code>assets/*</code>: <code>max-age=86400</code>",
     "<code>index.html</code>: <code>max-age=86400</code>; <code>assets/*</code>: <code>max-age=86400</code>"
    ],
    [
     "<code>index.html</code>: <code>no-store</code>; <code>assets/*</code>: <code>no-store</code>, and no hash in the names",
     "<code>index.html</code>: <code>no-store</code>; <code>assets/*</code>: <code>no-store</code>, và bỏ mã băm trong tên"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The HTML keeps its name and changes its content, so the browser has to ask each time; <code>no-cache</code> means \"you may keep it, but ask before using it\". A file with a hash in its name never changes its content, so it can be kept for a year.<br>• The reverse order nails the visitor to the old HTML for a year.<br>• One day for both looks balanced. It still means up to one day with an HTML file that points to missing scripts.<br>• Without any cache the page is correct and every visit loads everything again. You lose the speed the hashes were made for.<br>Also keep the assets of the last releases on the server for a while. A tab opened before the release will otherwise fail when it loads the next lazy page.",
   "gtVi": "Tệp HTML giữ nguyên tên mà đổi nội dung, nên trình duyệt phải hỏi mỗi lần; <code>no-cache</code> nghĩa là \"được giữ, nhưng hỏi trước khi dùng\". Tệp có mã băm trong tên thì không bao giờ đổi nội dung, nên giữ một năm cũng được.<br>• Đảo ngược lại là đóng đinh khách vào HTML cũ suốt một năm.<br>• Mỗi thứ một ngày trông cân bằng. Nó vẫn nghĩa là có tới một ngày dùng tệp HTML trỏ vào script không còn.<br>• Không cache gì thì trang đúng, nhưng lần nào vào cũng tải lại tất cả. Bạn mất đúng cái tốc độ mà mã băm sinh ra để có.<br>Cũng nên giữ tệp của vài bản trước trên máy chủ một thời gian. Không thì tab mở từ trước bản phát hành sẽ hỏng khi tải trang lazy kế tiếp."
  },
  {
   "ch": 14,
   "nguon": "rx-14-4-phong-van",
   "en": "Interview: \"After a deploy, production shows a white page. It works on your machine. You have one minute with the browser. Is a file missing, or did the app crash while rendering?\" What do you check?",
   "vi": "Phỏng vấn: \"Sau khi deploy, production hiện trang trắng. Trên máy bạn thì chạy. Bạn có một phút với trình duyệt. Thiếu tệp, hay ứng dụng sập khi render?\" Bạn xem gì?",
   "pa": [
    [
     "Network tab for failed <code>.js</code> files, and the first red line in the console",
     "Tab Network tìm tệp <code>.js</code> bị lỗi, và dòng đỏ đầu tiên trong console"
    ],
    [
     "Elements tab for an empty <code>&lt;div id=\"root\"&gt;</code>, and its computed styles",
     "Tab Elements xem <code>&lt;div id=\"root\"&gt;</code> có rỗng không, và kiểu dáng của nó"
    ],
    [
     "React Profiler for the slowest component, and its number of renders",
     "React Profiler tìm component chậm nhất, và số lần render của nó"
    ],
    [
     "The server's log for errors 500, and the response times of the API",
     "Log máy chủ tìm lỗi 500, và thời gian phản hồi của API"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The two causes leave different traces. A missing file shows as a red 404, or as HTML in place of JavaScript, and none of your code ran. A crash shows all files with 200 and an error such as \"Cannot read properties of undefined\" with a stack trace.<br>• An empty <code>root</code> is the same in both cases. It confirms the white page and separates nothing.<br>• The Profiler needs a running app, and in a normal production build it is switched off.<br>• API errors can trigger a crash, but they come one step later. A missing asset often does not appear as a 500 at all.<br>Good continuation for the interview: missing file → <code>base</code>, cache of <code>index.html</code>, incomplete upload. Crash → source map, missing environment variable, unexpected API data. Then: roll back first, analyse afterwards.",
   "gtVi": "Hai nguyên nhân để lại dấu vết khác nhau. Thiếu tệp thì thấy 404 màu đỏ, hoặc HTML nằm ở chỗ đáng ra là JavaScript, và mã của bạn chưa chạy dòng nào. Sập khi render thì mọi tệp đều 200 kèm một lỗi như \"Cannot read properties of undefined\" có stack trace.<br>• <code>root</code> rỗng thì ca nào cũng vậy. Nó xác nhận trang trắng chứ không phân biệt được gì.<br>• Profiler cần ứng dụng đang chạy, và ở bản production thường nó bị tắt.<br>• Lỗi API có thể gây sập, nhưng đó là bước sau. Còn thiếu tệp tĩnh thường chẳng hiện thành lỗi 500.<br>Nói tiếp trong buổi phỏng vấn: thiếu tệp → <code>base</code>, cache của <code>index.html</code>, tải lên chưa đủ. Sập → source map, thiếu biến môi trường, dữ liệu API lạ. Rồi: quay lui trước, phân tích sau."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "points": 5,
   "en": "<p>The week grid must show which slots can still be booked. When an appointment is being moved, its own old time counts as free, otherwise it would block itself.</p><p>Implement <code>openings(slots, bookings, ignoreId)</code>:</p><ul><li>Return the IDs of the free slots, in the order of <code>slots</code>.</li><li>Slots and bookings have a <code>room</code> and whole numbers <code>start</code> and <code>end</code>, with <code>start &lt; end</code>. The start belongs to the interval, the end does not.</li><li>A slot is taken if it overlaps a booking in the <b>same room</b>.</li><li>Skip the booking whose ID is <code>ignoreId</code>. It can be <code>null</code>.</li><li>Do not change the inputs.</li></ul><p><b>Example.</b> All in room C, slots <code>u</code> = 9 to 10 and <code>v</code> = 10 to 12, booking <code>k</code> = 11 to 13.</p><ul><li><code>openings(slots, bookings, null)</code> returns <code>[\"u\"]</code>. <code>v</code> and <code>k</code> share the time from 11 to 12.</li><li><code>openings(slots, bookings, \"k\")</code> returns <code>[\"u\", \"v\"]</code>, since the booking being moved does not count.</li><li>A booking from 12 to 13 would not touch <code>v</code>: one ends at the moment the other begins.</li></ul><p><b>Grading, one point each:</b> overlap, also when one interval lies inside the other; intervals that only touch; room and <code>ignoreId</code>; order kept and inputs unchanged.</p>",
   "vi": "<p>Lưới tuần phải cho thấy khung giờ nào còn đặt được. Khi đang dời một lịch hẹn, giờ cũ của chính nó được coi là trống, không thì nó tự chặn mình.</p><p>Viết <code>openings(slots, bookings, ignoreId)</code>:</p><ul><li>Trả ID của các khung còn trống, theo thứ tự trong <code>slots</code>.</li><li>Khung giờ và lịch hẹn có <code>room</code> cùng hai số nguyên <code>start</code>, <code>end</code>, với <code>start &lt; end</code>. Điểm đầu thuộc khoảng, điểm cuối thì không.</li><li>Khung giờ bị chiếm nếu giao với một lịch hẹn trong <b>cùng phòng</b>.</li><li>Bỏ qua lịch hẹn có ID là <code>ignoreId</code>. Nó có thể là <code>null</code>.</li><li>Không sửa đầu vào.</li></ul><p><b>Ví dụ.</b> Tất cả ở phòng C, khung <code>u</code> = 9 tới 10 và <code>v</code> = 10 tới 12, lịch hẹn <code>k</code> = 11 tới 13.</p><ul><li><code>openings(slots, bookings, null)</code> trả <code>[\"u\"]</code>. <code>v</code> và <code>k</code> chung nhau khoảng 11 tới 12.</li><li><code>openings(slots, bookings, \"k\")</code> trả <code>[\"u\", \"v\"]</code>, vì lịch đang dời thì không tính.</li><li>Lịch hẹn từ 12 tới 13 thì không đụng <code>v</code>: cái này hết đúng lúc cái kia bắt đầu.</li></ul><p><b>Cách chấm, mỗi ý một điểm:</b> xét giao nhau, kể cả khi khoảng này nằm gọn trong khoảng kia; khoảng chỉ chạm nhau; phòng và <code>ignoreId</code>; giữ thứ tự và không sửa đầu vào.</p>",
   "cho": "const slots = [[0,2],[2,5],[5,6],[1,7]].map(([start,end], id) => ({id, start, end, room: \"A\"}));\nconst bookings = [{id: \"old\", room: \"A\", start: 2, end: 5}, {id: \"x\", room: \"B\", start: 0, end: 8}];",
   "viet": "// openings",
   "chay": "for (const id of [null, \"old\", \"x\"]) console.log(openings(slots, bookings, id).join(\",\"));\nconsole.log(openings([], bookings, null).length, slots.length);",
   "giai": "function openings(slots, bookings, ignoreId) {\n  return slots.filter(slot => !bookings.some(b =>\n    b.id !== ignoreId && b.room === slot.room &&\n    slot.start < b.end && b.start < slot.end\n  )).map(slot => slot.id);\n}",
   "ket_qua": "0,2\n0,1,2,3\n0,2\n0 4",
   "rubric": [
    [
     "part1",
     "Check overlaps at both boundaries",
     "Kiểm tra giao nhau ở hai biên",
     4
    ],
    [
     "part2",
     "Respect room and ignored booking",
     "Xét phòng và lịch được bỏ qua",
     4
    ],
    [
     "part3",
     "Preserve input and output order",
     "Giữ đầu vào và thứ tự kết quả",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "slot.start < b.end",
     "slot.start <= b.end"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "slot.start < b.end && b.start < slot.end",
     "Math.max(slot.start, b.start) < Math.min(slot.end, b.end)"
    ]
   ]
  },
  {
   "id": "PT3-B",
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "points": 5,
   "en": "<p>Prices arrive from the API in cents, so that no rounding errors occur. One shared function turns them into text for visitors from different countries.</p><p>Implement <code>formatMoney(cents, locale)</code>:</p><ul><li><code>cents</code> is a whole number from −1000000 to 1000000. The amount is always in US dollars.</li><li>Use <code>Intl.NumberFormat</code> with the given <code>locale</code> and exactly two decimal places.</li><li>Negative amounts are written the way the locale does it for money.</li><li>For zero, and also for <code>-0</code>, show an ordinary zero without a minus sign.</li><li>Return the formatted text.</li></ul><p><b>Example.</b> <code>formatMoney(990, \"en-US\")</code> returns <code>$9.90</code>. <code>formatMoney(-990, \"de-DE\")</code> returns <code>-9,90 $</code>: comma instead of point and the sign of the currency at the end, but still dollars, because the locale never converts money.</p><p><b>Grading, one point each:</b> cents divided by 100; US dollars with the locale's way of writing; two decimals and a correct minus; no <code>-$0.00</code>. JavaScript has a negative zero, and <code>Intl</code> prints it with a minus sign. In German texts the space before <code>$</code> is a non-breaking one; the tests replace it before printing.</p>",
   "vi": "<p>API gửi giá tiền theo cent để không bị sai số làm tròn. Một hàm dùng chung đổi nó thành chữ cho khách từ nhiều nước.</p><p>Viết <code>formatMoney(cents, locale)</code>:</p><ul><li><code>cents</code> là số nguyên từ −1000000 tới 1000000. Số tiền luôn là đô la Mỹ.</li><li>Dùng <code>Intl.NumberFormat</code> với <code>locale</code> được cho và đúng hai chữ số thập phân.</li><li>Số âm viết theo cách locale đó viết tiền.</li><li>Với số 0, kể cả <code>-0</code>, hiện số 0 bình thường, không có dấu trừ.</li><li>Trả về chuỗi đã định dạng.</li></ul><p><b>Ví dụ.</b> <code>formatMoney(990, \"en-US\")</code> trả <code>$9.90</code>. <code>formatMoney(-990, \"de-DE\")</code> trả <code>-9,90 $</code>: dấu phẩy thay dấu chấm và ký hiệu tiền ở cuối, nhưng vẫn là đô la, vì locale không bao giờ quy đổi tiền.</p><p><b>Cách chấm, mỗi ý một điểm:</b> chia cent cho 100; đô la Mỹ theo cách viết của locale; hai chữ số thập phân và dấu trừ đúng; không ra <code>-$0.00</code>. JavaScript có số 0 âm, và <code>Intl</code> in nó kèm dấu trừ. Trong chữ tiếng Đức, dấu cách trước <code>$</code> là loại không ngắt dòng; phần kiểm sẽ thay nó trước khi in.</p>",
   "cho": "const cases = [[-0, \"en-US\"], [15, \"en-US\"], [-225, \"en-US\"], [123456, \"de-DE\"], [50, \"de-DE\"]];",
   "viet": "// formatMoney",
   "chay": "for (const [cents, locale] of cases) {\n  console.log(formatMoney(cents, locale).replaceAll(\"\\u00a0\", \" \"));\n}",
   "giai": "function formatMoney(cents, locale) {\n  const formatter = new Intl.NumberFormat(locale, {\n    style: \"currency\", currency: \"USD\",\n    minimumFractionDigits: 2, maximumFractionDigits: 2\n  });\n  return formatter.format(cents === 0 ? 0 : cents / 100);\n}",
   "ket_qua": "$0.00\n$0.15\n-$2.25\n1.234,56 $\n0,50 $",
   "rubric": [
    [
     "part1",
     "Convert cents and normalize negative zero",
     "Đổi cent và chuẩn hoá âm 0",
     4
    ],
    [
     "part2",
     "Apply currency and locale",
     "Áp đơn vị tiền và locale",
     4
    ],
    [
     "part3",
     "Keep two digits and the correct sign",
     "Giữ hai chữ số và đúng dấu",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "cents === 0 ? 0 : cents / 100",
     "cents / 100"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "cents === 0 ? 0 : cents / 100",
     "(cents || 0) / 100"
    ]
   ]
  }
 ]
});
