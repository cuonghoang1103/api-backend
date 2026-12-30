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
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "React · Components, forms and effects",
 "tenVi": "React · Component, form và effect",
 "moTaEn": "Section 0 – Chapter 4. 30 multiple-choice questions and two coding tasks. Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
 "moTaVi": "Mục 0 – Chương 4. 30 câu trắc nghiệm và hai bài lập trình. JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM",
 "cau": [
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "Patients can leave a public message. One wrote <code>I &lt;3 this clinic</code>, and it must appear exactly like that. Which JSX is correct and safe?",
   "vi": "Bệnh nhân có thể để lại lời nhắn công khai. Một người viết <code>I &lt;3 this clinic</code>, và nó phải hiện đúng như vậy. JSX nào vừa đúng vừa an toàn?",
   "pa": [
    [
     "<code>&lt;p&gt;{message}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{message}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p&gt;{escapeHtml(message)}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{escapeHtml(message)}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p&gt;{encodeURIComponent(message)}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{encodeURIComponent(message)}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p dangerouslySetInnerHTML={{ __html: message }} /&gt;</code>",
     "<code>&lt;p dangerouslySetInnerHTML={{ __html: message }} /&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React puts a string between braces into the page as text, never as HTML. The <code>&lt;</code> stays a character, and a message containing <code>&lt;script&gt;</code> is simply displayed.<br>• Escaping it yourself first does the work twice. The reader sees <code>I &amp;lt;3 this clinic</code>. This is a habit from template engines that do not escape.<br>• <code>encodeURIComponent</code> is for parts of a URL and turns spaces into <code>%20</code>.<br>• <code>dangerouslySetInnerHTML</code> parses the message as HTML. Any visitor could then run code in the browsers of all the others.<br>Interview answer in one sentence: JSX escapes text by default, and the name of the exception is long and ugly on purpose.",
   "gtVi": "React đưa chuỗi nằm trong ngoặc nhọn vào trang dưới dạng chữ, không bao giờ coi là HTML. Dấu <code>&lt;</code> vẫn là một ký tự, và lời nhắn chứa <code>&lt;script&gt;</code> cũng chỉ hiện ra như chữ.<br>• Tự escape trước là làm việc đó hai lần. Người đọc sẽ thấy <code>I &amp;lt;3 this clinic</code>. Thói quen này đến từ các bộ khuôn không tự escape.<br>• <code>encodeURIComponent</code> dành cho phần của URL và biến dấu cách thành <code>%20</code>.<br>• <code>dangerouslySetInnerHTML</code> đọc lời nhắn như HTML. Khi đó khách nào cũng chạy được mã trong trình duyệt của mọi người khác.<br>Trả lời phỏng vấn trong một câu: JSX tự escape chữ, và cách lách luật mang cái tên dài, xấu một cách có chủ ý."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "An invoice line gets two numbers as props, <code>fee = 200</code> and <code>tax = 20</code>, and must show the total <code>220</code>. Which JSX does it?",
   "vi": "Một dòng hoá đơn nhận hai số qua props, <code>fee = 200</code> và <code>tax = 20</code>, và phải hiện tổng <code>220</code>. JSX nào làm được?",
   "pa": [
    [
     "<code>&lt;td&gt;{fee + tax}&lt;/td&gt;</code>",
     "<code>&lt;td&gt;{fee + tax}&lt;/td&gt;</code>"
    ],
    [
     "<code>&lt;td&gt;{fee} + {tax}&lt;/td&gt;</code>",
     "<code>&lt;td&gt;{fee} + {tax}&lt;/td&gt;</code>"
    ],
    [
     "<code>&lt;td&gt;{fee}{tax}&lt;/td&gt;</code>",
     "<code>&lt;td&gt;{fee}{tax}&lt;/td&gt;</code>"
    ],
    [
     "<code>&lt;td&gt;fee + tax&lt;/td&gt;</code>",
     "<code>&lt;td&gt;fee + tax&lt;/td&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Everything inside one pair of braces is a JavaScript expression, so the addition happens first and the result is displayed.<br>• With two pairs of braces the plus sign lies outside, so it is ordinary text: <code>200 + 20</code>.<br>• <code>{fee}{tax}</code> places two texts next to each other and shows <code>20020</code>. It looks plausible on a screen, which makes it the dangerous one.<br>• Without braces, JSX treats the words as text and shows <code>fee + tax</code>.<br>One more trap: if the values come from an input they are strings, and then even <code>{fee + tax}</code> gives <code>20020</code>. Convert when you read the input.",
   "gtVi": "Mọi thứ trong một cặp ngoặc nhọn là một biểu thức JavaScript, nên phép cộng chạy trước rồi kết quả mới hiện ra.<br>• Hai cặp ngoặc thì dấu cộng nằm ngoài, thành chữ bình thường: <code>200 + 20</code>.<br>• <code>{fee}{tax}</code> đặt hai đoạn chữ cạnh nhau và hiện <code>20020</code>. Trên màn hình nó trông hợp lý, nên lại là cái nguy hiểm nhất.<br>• Không có ngoặc thì JSX coi đó là chữ và hiện <code>fee + tax</code>.<br>Còn một cái bẫy: giá trị lấy từ ô nhập là chuỗi, khi đó kể cả <code>{fee + tax}</code> cũng ra <code>20020</code>. Hãy đổi sang số lúc đọc ô nhập."
  },
  {
   "ch": 0,
   "nguon": "rx-0-1-cai-dat",
   "en": "Your project builds. A colleague clones it a week later, runs <code>npm install</code>, gets newer versions of three libraries, and the build breaks. What makes both machines install exactly the same versions?",
   "vi": "Dự án build được trên máy bạn. Một tuần sau đồng nghiệp clone về, chạy <code>npm install</code>, nhận ba thư viện bản mới hơn và build hỏng. Cách nào khiến hai máy cài đúng cùng phiên bản?",
   "pa": [
    [
     "Commit <code>package-lock.json</code> and install with <code>npm ci</code>",
     "Commit <code>package-lock.json</code> và cài bằng <code>npm ci</code>"
    ],
    [
     "Commit <code>package-lock.json</code> and install with <code>npm update</code>",
     "Commit <code>package-lock.json</code> và cài bằng <code>npm update</code>"
    ],
    [
     "Commit <code>package.json</code> and delete <code>node_modules</code> first",
     "Commit <code>package.json</code> và xoá <code>node_modules</code> trước"
    ],
    [
     "Commit <code>.nvmrc</code>, so that both use the same Node version",
     "Commit <code>.nvmrc</code> để hai máy dùng cùng bản Node"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>package.json</code> usually contains ranges such as <code>^5.2.0</code>, which allow newer releases. The lockfile records the exact version of every package, including the indirect ones, and <code>npm ci</code> installs precisely that list or stops with an error.<br>• <code>npm update</code> does the opposite: it moves to the newest versions within the ranges and rewrites the lockfile.<br>• A clean folder removes leftovers, but the ranges are then resolved again, with today's versions.<br>• The same Node version is worth having. It does not decide which version of a library gets installed.<br>On CI always use <code>npm ci</code>. If someone has put <code>package-lock.json</code> in <code>.gitignore</code>, that is the first thing to undo.",
   "gtVi": "<code>package.json</code> thường ghi khoảng như <code>^5.2.0</code>, cho phép lấy bản mới hơn. Tệp khoá ghi đúng phiên bản của từng gói, kể cả gói gián tiếp, và <code>npm ci</code> cài đúng danh sách đó hoặc dừng báo lỗi.<br>• <code>npm update</code> làm điều ngược lại: lên bản mới nhất trong khoảng cho phép rồi ghi lại tệp khoá.<br>• Thư mục sạch thì bỏ được đồ thừa, nhưng các khoảng lại được tính lại, theo phiên bản của hôm nay.<br>• Cùng bản Node là điều nên có. Nó không quyết định thư viện nào được cài ở bản nào.<br>Trên CI luôn dùng <code>npm ci</code>. Nếu ai đó đã cho <code>package-lock.json</code> vào <code>.gitignore</code> thì gỡ ra là việc đầu tiên."
  },
  {
   "ch": 0,
   "nguon": "rx-0-3-js-cho-react",
   "en": "The array holds three doctors, but the list on the page is empty, and there is no error. What do you change?<pre><code>&lt;ul&gt;\n  {doctors.map(d =&gt; {\n    &lt;li key={d.id}&gt;{d.name}&lt;/li&gt;\n  })}\n&lt;/ul&gt;</code></pre>",
   "vi": "Mảng có ba bác sĩ mà danh sách trên trang lại trống, và không có lỗi nào. Bạn sửa gì?<pre><code>&lt;ul&gt;\n  {doctors.map(d =&gt; {\n    &lt;li key={d.id}&gt;{d.name}&lt;/li&gt;\n  })}\n&lt;/ul&gt;</code></pre>",
   "pa": [
    [
     "Replace the braces after <code>=&gt;</code> with parentheses",
     "Thay ngoặc nhọn sau <code>=&gt;</code> bằng ngoặc tròn"
    ],
    [
     "Replace <code>map</code> with <code>forEach</code>, since nothing is stored",
     "Thay <code>map</code> bằng <code>forEach</code>, vì không lưu gì"
    ],
    [
     "Move the <code>map</code> call into a <code>useEffect</code> that fills state",
     "Đưa lời gọi <code>map</code> vào <code>useEffect</code> để nạp state"
    ],
    [
     "Use the index as the key, since <code>d.id</code> may be missing",
     "Dùng chỉ số làm key, vì <code>d.id</code> có thể bị thiếu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "After <code>=&gt;</code>, a brace opens a function body. The body creates an element and throws it away, because there is no <code>return</code>. <code>map</code> therefore produces three times <code>undefined</code>, and React renders nothing for <code>undefined</code>. With parentheses the element itself is the return value; writing <code>return</code> works as well.<br>• <code>forEach</code> always returns <code>undefined</code>, so the list would stay empty for good.<br>• An effect would run the same faulty function a little later.<br>• A wrong key causes a warning or lost row state. It does not hide the rows.<br>ESLint has a rule for this, <code>array-callback-return</code>. Turn it on and this bug is found while you type.",
   "gtVi": "Sau <code>=&gt;</code>, ngoặc nhọn mở ra một thân hàm. Thân hàm tạo phần tử rồi bỏ đi, vì không có <code>return</code>. Do đó <code>map</code> cho ra ba lần <code>undefined</code>, và React không vẽ gì với <code>undefined</code>. Dùng ngoặc tròn thì chính phần tử là giá trị trả về; viết <code>return</code> cũng được.<br>• <code>forEach</code> luôn trả <code>undefined</code>, nên danh sách trống vĩnh viễn.<br>• Đưa vào effect thì vẫn là hàm hỏng đó, chạy muộn hơn một chút.<br>• Key sai gây cảnh báo hoặc mất trạng thái của dòng, không làm dòng biến mất.<br>ESLint có luật cho chuyện này, <code>array-callback-return</code>. Bật lên là lỗi lộ ra ngay lúc gõ."
  },
  {
   "ch": 0,
   "nguon": "rx-0-9-bat-dau-khi-khong-co",
   "en": "A badge shows the number of unread messages, red if there are any and grey if not. After \"Mark all as read\" it shows 0 but stays red. Which change makes this <b>kind</b> of bug impossible?<pre><code>const [count, setCount] = useState(3);\nconst [color, setColor] = useState(\"red\");\n\nfunction markAllRead() {\n  setCount(0);\n}</code></pre>",
   "vi": "Một huy hiệu hiện số tin chưa đọc, có tin thì đỏ, không thì xám. Sau khi bấm \"Đánh dấu đã đọc\", nó hiện 0 mà vẫn đỏ. Thay đổi nào khiến <b>loại</b> lỗi này không thể xảy ra?<pre><code>const [count, setCount] = useState(3);\nconst [color, setColor] = useState(\"red\");\n\nfunction markAllRead() {\n  setCount(0);\n}</code></pre>",
   "pa": [
    [
     "Compute it: <code>const color = count &gt; 0 ? \"red\" : \"gray\"</code>",
     "Tính ra: <code>const color = count &gt; 0 ? \"red\" : \"gray\"</code>"
    ],
    [
     "Call <code>setColor(\"gray\")</code> inside <code>markAllRead</code> as well",
     "Gọi thêm <code>setColor(\"gray\")</code> trong <code>markAllRead</code>"
    ],
    [
     "Set the colour in a <code>useEffect</code> that depends on <code>count</code>",
     "Đặt màu trong một <code>useEffect</code> phụ thuộc <code>count</code>"
    ],
    [
     "Keep the count and the colour together in one state object",
     "Để số đếm và màu chung trong một object state"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The colour follows from the count, so it is not state of its own. A computed value cannot disagree with its source, because it is worked out again on every render.<br>• A second setter repairs this button. The next developer who writes <code>setCount</code> somewhere else can forget it again.<br>• The effect gets there in the end, after one render in which the badge says 0 in red. It is also more code than the calculation.<br>• One object still has two fields, and somebody can still update only one of them.<br>Before you write <code>useState</code>, ask: can I calculate this from what I already have? If yes, it does not belong in state.",
   "gtVi": "Màu suy ra được từ số đếm, nên nó không phải một state riêng. Giá trị tính ra không thể lệch với nguồn của nó, vì mỗi lần render lại được tính lại.<br>• Thêm một setter là sửa được nút này. Người sau viết <code>setCount</code> ở chỗ khác lại có thể quên.<br>• Effect rồi cũng đưa về đúng, sau một lần render mà huy hiệu ghi 0 trên nền đỏ. Nó cũng dài hơn phép tính.<br>• Một object vẫn có hai trường, và vẫn có người chỉ sửa một trường.<br>Trước khi viết <code>useState</code>, hãy hỏi: có tính ra được từ thứ mình đang có không? Nếu có thì nó không thuộc về state."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "<code>Fact</code> returns a <code>&lt;dt&gt;</code> and a <code>&lt;dd&gt;</code> side by side. The stylesheet uses <code>dl &gt; dt</code> and <code>dl &gt; dd</code>, so <b>no</b> element may appear between them and the <code>&lt;dl&gt;</code>. What should enclose the two?",
   "vi": "<code>Fact</code> trả về một <code>&lt;dt&gt;</code> và một <code>&lt;dd&gt;</code> đứng cạnh nhau. CSS dùng <code>dl &gt; dt</code> và <code>dl &gt; dd</code>, nên <b>không</b> được có phần tử nào chen giữa chúng và <code>&lt;dl&gt;</code>. Bọc hai phần tử này bằng gì?",
   "pa": [
    [
     "<code>&lt;&gt;…&lt;/&gt;</code>",
     "<code>&lt;&gt;…&lt;/&gt;</code>"
    ],
    [
     "<code>&lt;div&gt;…&lt;/div&gt;</code>",
     "<code>&lt;div&gt;…&lt;/div&gt;</code>"
    ],
    [
     "<code>&lt;span&gt;…&lt;/span&gt;</code>",
     "<code>&lt;span&gt;…&lt;/span&gt;</code>"
    ],
    [
     "<code>&lt;div style={{ display: \"contents\" }}&gt;…&lt;/div&gt;</code>",
     "<code>&lt;div style={{ display: \"contents\" }}&gt;…&lt;/div&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A component returns one value, and a Fragment groups several elements into one without leaving anything in the page. In the DOM, <code>dt</code> and <code>dd</code> are direct children of <code>dl</code>.<br>• A <code>div</code> is a real element, so the child selectors stop matching.<br>• So is a <code>span</code>, however small it looks.<br>• <code>display: contents</code> removes the box from the layout, which often rescues a grid. The element is still in the DOM, though, and <code>dl &gt; dt</code> still does not match.<br><code>&lt;&gt;</code> is the short form of <code>&lt;Fragment&gt;</code>. You need the long form when you have to give it a <code>key</code>.",
   "gtVi": "Component trả về một giá trị, và Fragment gộp vài phần tử thành một mà không để lại gì trên trang. Trong DOM, <code>dt</code> và <code>dd</code> là con trực tiếp của <code>dl</code>.<br>• <code>div</code> là phần tử thật, nên bộ chọn con trực tiếp không khớp nữa.<br>• <code>span</code> cũng vậy, dù trông nhỏ.<br>• <code>display: contents</code> bỏ cái hộp ra khỏi bố cục, nhiều khi cứu được grid. Nhưng phần tử vẫn nằm trong DOM, và <code>dl &gt; dt</code> vẫn không khớp.<br><code>&lt;&gt;</code> là cách viết tắt của <code>&lt;Fragment&gt;</code>. Cần gắn <code>key</code> thì phải dùng dạng đầy đủ."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "This page shows an empty frame. The doctor's name and the button are missing. Which line completes <code>Card</code>?<pre><code>function Card(props) {\n  return &lt;div className=\"card\"&gt;{/* ? */}&lt;/div&gt;;\n}\n\n&lt;Card title=\"Doctor\"&gt;\n  &lt;h3&gt;Dr. An&lt;/h3&gt;\n  &lt;button&gt;Book&lt;/button&gt;\n&lt;/Card&gt;</code></pre>",
   "vi": "Trang này hiện một khung trống. Thiếu cả tên bác sĩ lẫn nút bấm. Dòng nào hoàn thiện <code>Card</code>?<pre><code>function Card(props) {\n  return &lt;div className=\"card\"&gt;{/* ? */}&lt;/div&gt;;\n}\n\n&lt;Card title=\"Doctor\"&gt;\n  &lt;h3&gt;Dr. An&lt;/h3&gt;\n  &lt;button&gt;Book&lt;/button&gt;\n&lt;/Card&gt;</code></pre>",
   "pa": [
    [
     "<code>{props.children}</code>",
     "<code>{props.children}</code>"
    ],
    [
     "<code>&lt;props.children /&gt;</code>",
     "<code>&lt;props.children /&gt;</code>"
    ],
    [
     "<code>{props.content}</code>",
     "<code>{props.content}</code>"
    ],
    [
     "<code>{props.title}</code>",
     "<code>{props.title}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Whatever you write between the opening and closing tag arrives as the prop <code>children</code>. The component decides where to put it.<br>• <code>&lt;props.children /&gt;</code> treats the value as a component. It is a list of finished elements, so React stops with \"Element type is invalid\".<br>• <code>content</code> would only exist if the caller wrote <code>content={...}</code>. Other frameworks use the name for this, React does not.<br>• <code>title</code> shows the word \"Doctor\" and still not the two elements.<br>This is composition: <code>Card</code> knows nothing about doctors, so it can frame anything. It is usually a better answer than adding <code>showButton</code>, <code>buttonText</code> and ten more props.",
   "gtVi": "Những gì viết giữa thẻ mở và thẻ đóng tới nơi dưới dạng prop <code>children</code>. Component quyết định đặt nó ở đâu.<br>• <code>&lt;props.children /&gt;</code> coi giá trị đó là một component. Nó là danh sách phần tử đã tạo xong, nên React dừng với lỗi \"Element type is invalid\".<br>• <code>content</code> chỉ có khi nơi gọi viết <code>content={...}</code>. Vài framework khác dùng tên này, React thì không.<br>• <code>title</code> hiện chữ \"Doctor\" mà vẫn thiếu hai phần tử kia.<br>Đây là cách ghép component: <code>Card</code> không biết gì về bác sĩ nên bọc được mọi thứ. Thường tốt hơn là thêm <code>showButton</code>, <code>buttonText</code> rồi mười prop nữa."
  },
  {
   "ch": 1,
   "nguon": "rx-1-1-component",
   "en": "Buying one voucher sometimes creates three orders. <code>VoucherRow</code> calls <code>buy(id)</code> in the body of the component. Where does the call belong?",
   "vi": "Mua một voucher đôi khi tạo ra ba đơn. <code>VoucherRow</code> gọi <code>buy(id)</code> ngay trong thân component. Lời gọi này phải nằm ở đâu?",
   "pa": [
    [
     "In the <code>onClick</code> handler of the Buy button",
     "Trong hàm xử lý <code>onClick</code> của nút Mua"
    ],
    [
     "In a <code>useEffect</code> with an empty dependency array",
     "Trong một <code>useEffect</code> có mảng phụ thuộc rỗng"
    ],
    [
     "In a <code>useMemo</code> that depends on the voucher's ID",
     "Trong một <code>useMemo</code> phụ thuộc ID của voucher"
    ],
    [
     "In the function that initialises a <code>useState</code>",
     "Trong hàm khởi tạo của một <code>useState</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React may run the body whenever it likes: when the parent renders, twice in Strict Mode, or for a version it later discards. It must only calculate what to show. A purchase happens because someone clicked, so it belongs to the click.<br>• An effect with <code>[]</code> buys the voucher as soon as the row appears, without a click, and twice in development.<br>• <code>useMemo</code> runs during rendering as well. React may also forget a memoised value and calculate it again.<br>• The initialiser runs during the first render, again without anyone asking for a purchase.<br>Ask \"why does this code run?\". If the answer is \"because the user did something\", use a handler. If it is \"because the component is on the screen\", use an effect.",
   "gtVi": "React có thể chạy thân component bất cứ lúc nào: khi cha render, hai lần trong Strict Mode, hoặc cho một phiên bản rồi bỏ. Thân chỉ được tính xem phải hiện gì. Mua hàng xảy ra vì có người bấm, nên nó thuộc về cú bấm.<br>• Effect với <code>[]</code> mua ngay khi dòng xuất hiện, không cần bấm, và mua hai lần khi phát triển.<br>• <code>useMemo</code> cũng chạy trong lúc render. React còn được phép quên giá trị đã nhớ rồi tính lại.<br>• Hàm khởi tạo chạy ở lần render đầu, cũng chẳng ai yêu cầu mua.<br>Hãy hỏi \"vì sao đoạn mã này chạy?\". Trả lời \"vì người dùng làm gì đó\" thì dùng hàm xử lý sự kiện. Trả lời \"vì component đang ở trên màn hình\" thì dùng effect."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "Which call renders <code>0 slots</code>?<pre><code>function SlotCount({ limit = 10 }) {\n  return &lt;p&gt;{limit} slots&lt;/p&gt;;\n}</code></pre>",
   "vi": "Lời gọi nào hiện ra <code>0 slots</code>?<pre><code>function SlotCount({ limit = 10 }) {\n  return &lt;p&gt;{limit} slots&lt;/p&gt;;\n}</code></pre>",
   "pa": [
    [
     "<code>&lt;SlotCount limit={0} /&gt;</code>",
     "<code>&lt;SlotCount limit={0} /&gt;</code>"
    ],
    [
     "<code>&lt;SlotCount limit={null} /&gt;</code>",
     "<code>&lt;SlotCount limit={null} /&gt;</code>"
    ],
    [
     "<code>&lt;SlotCount limit={undefined} /&gt;</code>",
     "<code>&lt;SlotCount limit={undefined} /&gt;</code>"
    ],
    [
     "<code>&lt;SlotCount /&gt;</code>",
     "<code>&lt;SlotCount /&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A default in destructuring is used only when the value is <code>undefined</code>. Zero is a value like any other, so it stays 0.<br>• <code>null</code> is not <code>undefined</code>, so the default is skipped as well. But React shows nothing for <code>null</code>, and the page says <code> slots</code>. APIs often send <code>null</code> for \"no value\", which is how this appears in practice.<br>• An explicit <code>undefined</code> counts as missing and gives <code>10 slots</code>.<br>• Leaving the prop out gives <code>10 slots</code> too.<br>Compare <code>limit || 10</code>, which would turn 0 into 10. Destructuring defaults do not have that problem, but they do not protect you from <code>null</code> either.",
   "gtVi": "Giá trị mặc định khi tách prop chỉ được dùng khi giá trị là <code>undefined</code>. Số 0 là một giá trị như mọi giá trị khác, nên nó vẫn là 0.<br>• <code>null</code> không phải <code>undefined</code> nên cũng không lấy mặc định. Nhưng React không hiện gì với <code>null</code>, và trang ghi <code> slots</code>. API hay gửi <code>null</code> cho \"không có giá trị\", ngoài đời lỗi này đến từ đó.<br>• Ghi rõ <code>undefined</code> thì coi như thiếu, ra <code>10 slots</code>.<br>• Bỏ hẳn prop cũng ra <code>10 slots</code>.<br>So với <code>limit || 10</code>, cách này sẽ biến 0 thành 10. Giá trị mặc định khi tách prop không mắc lỗi đó, nhưng cũng không bảo vệ bạn khỏi <code>null</code>."
  },
  {
   "ch": 1,
   "nguon": "rx-1-3-danh-sach",
   "en": "Each item renders a <code>&lt;dt&gt;</code> and a <code>&lt;dd&gt;</code> inside <code>&lt;&gt;…&lt;/&gt;</code>. React warns that each child in a list needs a unique key. Where does the key go?<pre><code>&lt;dl&gt;\n  {facts.map(f =&gt; (\n    &lt;&gt;\n      &lt;dt&gt;{f.label}&lt;/dt&gt;\n      &lt;dd&gt;{f.text}&lt;/dd&gt;\n    &lt;/&gt;\n  ))}\n&lt;/dl&gt;</code></pre>",
   "vi": "Mỗi mục hiện một <code>&lt;dt&gt;</code> và một <code>&lt;dd&gt;</code> nằm trong <code>&lt;&gt;…&lt;/&gt;</code>. React cảnh báo mỗi phần tử trong danh sách cần key riêng. Đặt key ở đâu?<pre><code>&lt;dl&gt;\n  {facts.map(f =&gt; (\n    &lt;&gt;\n      &lt;dt&gt;{f.label}&lt;/dt&gt;\n      &lt;dd&gt;{f.text}&lt;/dd&gt;\n    &lt;/&gt;\n  ))}\n&lt;/dl&gt;</code></pre>",
   "pa": [
    [
     "On the group: <code>&lt;Fragment key={f.id}&gt;</code> instead of <code>&lt;&gt;</code>",
     "Ở cụm: <code>&lt;Fragment key={f.id}&gt;</code> thay cho <code>&lt;&gt;</code>"
    ],
    [
     "On both elements: <code>&lt;dt key={f.id}&gt;</code> and <code>&lt;dd key={f.id}&gt;</code>",
     "Ở cả hai phần tử: <code>&lt;dt key={f.id}&gt;</code> và <code>&lt;dd key={f.id}&gt;</code>"
    ],
    [
     "On the first element only: <code>&lt;dt key={f.id}&gt;</code>",
     "Chỉ ở phần tử đầu: <code>&lt;dt key={f.id}&gt;</code>"
    ],
    [
     "On the container: <code>&lt;dl key={facts.length}&gt;</code>",
     "Ở phần tử bao ngoài: <code>&lt;dl key={facts.length}&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The key belongs to the outermost thing that the <code>map</code> callback returns, because those are the items React compares. Here that is the Fragment, and the short form <code>&lt;&gt;</code> cannot carry attributes.<br>• Keys on <code>dt</code> and <code>dd</code> are read inside the Fragment, where the two are not a list. The Fragments themselves still have no key and the warning stays.<br>• The same goes for the first element alone.<br>• A key on <code>dl</code> identifies the whole list. With <code>facts.length</code> the list would even be rebuilt whenever an item is added.<br>Import it with <code>import { Fragment } from \"react\"</code>.",
   "gtVi": "Key thuộc về thứ ngoài cùng mà hàm trong <code>map</code> trả ra, vì đó là các mục React đem so. Ở đây là Fragment, mà dạng tắt <code>&lt;&gt;</code> không mang thuộc tính được.<br>• Key trên <code>dt</code> và <code>dd</code> được đọc bên trong Fragment, nơi hai phần tử này không phải danh sách. Bản thân các Fragment vẫn thiếu key và cảnh báo còn nguyên.<br>• Chỉ đặt ở phần tử đầu cũng vậy.<br>• Key trên <code>dl</code> nhận diện cả danh sách. Dùng <code>facts.length</code> thì mỗi lần thêm mục, cả danh sách còn bị dựng lại.<br>Nhập nó bằng <code>import { Fragment } from \"react\"</code>."
  },
  {
   "ch": 1,
   "nguon": "rx-1-4-chia-nho",
   "en": "Three pages show \"loading\", \"failed\" or \"empty\" in the same style, each for different data. You extract a shared <code>StatusView</code>. What should it receive or do?",
   "vi": "Ba trang hiện \"đang tải\", \"lỗi\" hoặc \"trống\" cùng một kiểu, mỗi trang cho dữ liệu khác nhau. Bạn tách ra <code>StatusView</code> dùng chung. Nó nên nhận hoặc làm gì?",
   "pa": [
    [
     "Receive <code>status</code> and <code>message</code> as props and only draw them",
     "Nhận <code>status</code> và <code>message</code> qua props rồi chỉ vẽ ra"
    ],
    [
     "Receive a <code>page</code> name and choose the URL to load from it",
     "Nhận tên <code>page</code> rồi dựa vào đó chọn URL để tải"
    ],
    [
     "Load the data of all three pages and draw the current one",
     "Tải dữ liệu của cả ba trang rồi vẽ trang hiện tại"
    ],
    [
     "Read the current route and decide the message by itself",
     "Đọc route hiện tại rồi tự quyết định lời nhắn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The part that is really the same is the drawing. When it depends on nothing but its props, a fourth page can use it without anyone opening the file, and a test only has to pass two values.<br>• With a <code>page</code> prop the shared component has to know every page. Each new page adds one more branch.<br>• Loading everything couples the pages through their data and makes three requests where one is needed.<br>• Reading the route hides the dependency: the same component shows something else in another place, and a test needs a router.<br>Split along the reasons to change. The style of a message changes for one reason, the address of an API for another.",
   "gtVi": "Phần thật sự giống nhau là phần vẽ. Khi nó không phụ thuộc gì ngoài props thì trang thứ tư dùng được mà không ai phải mở tệp đó, và test chỉ cần truyền hai giá trị.<br>• Có prop <code>page</code> thì component dùng chung phải biết hết các trang. Mỗi trang mới là thêm một nhánh.<br>• Tải hết là buộc các trang vào nhau qua dữ liệu, và gửi ba request khi chỉ cần một.<br>• Đọc route là giấu đi sự phụ thuộc: cùng component mà đặt chỗ khác lại hiện khác, và test phải dựng thêm router.<br>Hãy tách theo lý do thay đổi. Kiểu dáng lời nhắn đổi vì một lý do, địa chỉ API đổi vì lý do khác."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "A sidebar shows the clinic's branches in alphabetical order. Since it was added, the map next to it, which receives the <b>same</b> array, numbers the branches in the wrong order. Choose TWO ways to sort in the sidebar without disturbing the map.",
   "vi": "Thanh bên hiện các chi nhánh theo bảng chữ cái. Từ khi có nó, bản đồ bên cạnh, vốn nhận <b>cùng</b> mảng đó, đánh số sai thứ tự. Chọn HAI cách sắp xếp trong thanh bên mà không ảnh hưởng tới bản đồ.",
   "pa": [
    [
     "<code>const sorted = branches.toSorted(byName);</code>",
     "<code>const sorted = branches.toSorted(byName);</code>"
    ],
    [
     "<code>const sorted = [...branches].sort(byName);</code>",
     "<code>const sorted = [...branches].sort(byName);</code>"
    ],
    [
     "<code>const sorted = branches.sort(byName).slice();</code>",
     "<code>const sorted = branches.sort(byName).slice();</code>"
    ],
    [
     "<code>const sorted = useMemo(() =&gt; branches.sort(byName), [branches]);</code>",
     "<code>const sorted = useMemo(() =&gt; branches.sort(byName), [branches]);</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>sort</code> rearranges the array it is called on, and both components hold a reference to that one array. You need a new array <b>before</b> sorting. <code>toSorted</code> creates it for you, the spread does it by hand.<br>• <code>slice()</code> at the end copies too late. By then the original is already sorted.<br>• <code>useMemo</code> decides how often the function runs, not what it does. The very first run changes the shared array.<br>Props are read-only for the receiver, and that includes everything inside them. Other methods that change the array in place: <code>reverse</code>, <code>splice</code>, <code>push</code>, <code>fill</code>.",
   "gtVi": "<code>sort</code> xếp lại chính mảng nó được gọi trên đó, mà hai component cùng giữ tham chiếu tới một mảng. Bạn cần mảng mới <b>trước khi</b> sắp. <code>toSorted</code> tạo giúp, còn dấu ba chấm là tự tay tạo.<br>• <code>slice()</code> ở cuối thì chép quá muộn. Lúc đó bản gốc đã bị sắp rồi.<br>• <code>useMemo</code> quyết định hàm chạy bao nhiêu lần, không đổi việc hàm làm. Ngay lần chạy đầu đã sửa mảng dùng chung.<br>Props là để bên nhận đọc thôi, kể cả mọi thứ nằm trong đó. Các hàm khác cũng sửa ngay trên mảng: <code>reverse</code>, <code>splice</code>, <code>push</code>, <code>fill</code>."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "<code>loadDraft</code> reads and parses a big draft from <code>localStorage</code> in 40 ms. Since <code>const [draft, setDraft] = useState(loadDraft())</code> was added, typing in the form lags. Which line keeps the feature and removes the lag?",
   "vi": "<code>loadDraft</code> đọc và phân tích một bản nháp lớn từ <code>localStorage</code> hết 40 ms. Từ khi thêm <code>const [draft, setDraft] = useState(loadDraft())</code>, gõ trong form bị giật. Dòng nào giữ tính năng mà hết giật?",
   "pa": [
    [
     "<code>useState(loadDraft)</code>",
     "<code>useState(loadDraft)</code>"
    ],
    [
     "<code>useState(() =&gt; loadDraft)</code>",
     "<code>useState(() =&gt; loadDraft)</code>"
    ],
    [
     "<code>useState({ ...loadDraft() })</code>",
     "<code>useState({ ...loadDraft() })</code>"
    ],
    [
     "<code>useState(loadDraft() ?? null)</code>",
     "<code>useState(loadDraft() ?? null)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "JavaScript evaluates the arguments before calling a function, so <code>useState(loadDraft())</code> reads the storage on <b>every</b> render and React then ignores the result. If you pass the function itself, React calls it once, for the first render.<br>• <code>() =&gt; loadDraft</code> returns the function without calling it. The state would be a function, not a draft. The correct long form is <code>() =&gt; loadDraft()</code>.<br>• Spreading or adding <code>?? null</code> changes the value, and <code>loadDraft()</code> is still called every time.<br>The initialiser must be pure, since Strict Mode calls it twice in development. For a cheap value such as <code>useState(0)</code> there is nothing to gain.",
   "gtVi": "JavaScript tính các đối số trước khi gọi hàm, nên <code>useState(loadDraft())</code> đọc kho ở <b>mọi</b> lần render rồi React bỏ kết quả đi. Truyền chính hàm đó vào thì React chỉ gọi một lần, cho lần render đầu.<br>• <code>() =&gt; loadDraft</code> trả về hàm mà không gọi nó. State sẽ là một hàm chứ không phải bản nháp. Dạng dài viết đúng là <code>() =&gt; loadDraft()</code>.<br>• Trải ra hoặc thêm <code>?? null</code> chỉ đổi giá trị, còn <code>loadDraft()</code> vẫn bị gọi mỗi lần.<br>Hàm khởi tạo phải thuần, vì khi phát triển Strict Mode gọi nó hai lần. Với giá trị rẻ như <code>useState(0)</code> thì làm vậy chẳng được gì."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "A form has a \"Preview\" button that should only open a panel. Clicking it opens the panel and also sends the form. Which change fixes that?<pre><code>&lt;form onSubmit={save}&gt;\n  …\n  &lt;button onClick={() =&gt; setOpen(true)}&gt;Preview&lt;/button&gt;\n  &lt;button&gt;Send&lt;/button&gt;\n&lt;/form&gt;</code></pre>",
   "vi": "Form có nút \"Xem trước\" chỉ để mở một bảng. Bấm vào thì bảng mở nhưng form cũng bị gửi đi. Sửa thế nào?<pre><code>&lt;form onSubmit={save}&gt;\n  …\n  &lt;button onClick={() =&gt; setOpen(true)}&gt;Preview&lt;/button&gt;\n  &lt;button&gt;Send&lt;/button&gt;\n&lt;/form&gt;</code></pre>",
   "pa": [
    [
     "Give the Preview button <code>type=\"button\"</code>",
     "Thêm <code>type=\"button\"</code> cho nút Preview"
    ],
    [
     "Give the Preview button <code>type=\"reset\"</code>",
     "Thêm <code>type=\"reset\"</code> cho nút Preview"
    ],
    [
     "Call <code>e.stopPropagation()</code> in its <code>onClick</code>",
     "Gọi <code>e.stopPropagation()</code> trong <code>onClick</code> của nó"
    ],
    [
     "Give the Send button <code>type=\"submit\"</code>",
     "Thêm <code>type=\"submit\"</code> cho nút Send"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inside a form, a <code>&lt;button&gt;</code> without a type is a submit button. That is HTML, not React. <code>type=\"button\"</code> gives it no default action.<br>• <code>reset</code> has a default action of its own: it puts every uncontrolled field back to its initial value. The preview would be empty.<br>• <code>stopPropagation</code> keeps the click from reaching parent handlers. Submitting is the browser's default action, and only <code>preventDefault</code> stops that.<br>• Send already is a submit button. Naming the type does not change the other one.<br>Many teams give every button an explicit type, and ESLint can enforce it (<code>react/button-has-type</code>).",
   "gtVi": "Trong form, <code>&lt;button&gt;</code> không ghi type là nút gửi. Đó là luật của HTML chứ không phải của React. <code>type=\"button\"</code> làm nó không có hành động mặc định.<br>• <code>reset</code> lại có hành động mặc định riêng: đưa mọi ô không điều khiển về giá trị ban đầu. Bản xem trước sẽ trống trơn.<br>• <code>stopPropagation</code> ngăn cú bấm lan tới hàm xử lý của phần tử cha. Gửi form là hành động mặc định của trình duyệt, chỉ <code>preventDefault</code> mới chặn được.<br>• Send vốn đã là nút gửi. Ghi rõ type ra không làm nút kia đổi.<br>Nhiều nhóm ghi type cho mọi nút, và ESLint ép được chuyện này (<code>react/button-has-type</code>)."
  },
  {
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "en": "One appointment in <code>rows</code> has to be marked as done. <code>Row</code> is wrapped in <code>memo</code>, and the 199 other rows should not render again. Which update fits?",
   "vi": "Cần đánh dấu một lịch hẹn trong <code>rows</code> là đã xong. <code>Row</code> được bọc trong <code>memo</code>, và 199 dòng còn lại không nên render lại. Cách cập nhật nào phù hợp?",
   "pa": [
    [
     "<code>rows.map(r =&gt; r.id === id ? { ...r, done: true } : r)</code>",
     "<code>rows.map(r =&gt; r.id === id ? { ...r, done: true } : r)</code>"
    ],
    [
     "<code>rows.map(r =&gt; ({ ...r, done: r.done || r.id === id }))</code>",
     "<code>rows.map(r =&gt; ({ ...r, done: r.done || r.id === id }))</code>"
    ],
    [
     "<code>rows.map(r =&gt; { if (r.id === id) r.done = true; return r; })</code>",
     "<code>rows.map(r =&gt; { if (r.id === id) r.done = true; return r; })</code>"
    ],
    [
     "<code>rows.filter(r =&gt; r.id === id).map(r =&gt; ({ ...r, done: true }))</code>",
     "<code>rows.filter(r =&gt; r.id === id).map(r =&gt; ({ ...r, done: true }))</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>memo</code> skips a row when its props are the same objects as before. <code>map</code> with the condition outside creates a new object for the one changed row and passes all the others through untouched.<br>• <code>({ ...r, done: … })</code> for every row gives the right data but copies all 200. Every row has a new identity, so <code>memo</code> skips nothing.<br>• <code>r.done = true</code> changes the old object in place. The array is new, but the changed row still has the same reference, so precisely the row that should update is skipped.<br>• <code>filter</code> throws away the other 199 rows.<br>\"New object for what changed, old object for the rest\" is called structural sharing. Immer does it for you.",
   "gtVi": "<code>memo</code> bỏ qua một dòng khi props của nó vẫn là những object cũ. <code>map</code> với điều kiện nằm ngoài tạo object mới cho đúng dòng thay đổi và để nguyên mọi dòng khác.<br>• <code>({ ...r, done: … })</code> cho mọi dòng thì dữ liệu đúng nhưng chép cả 200 dòng. Dòng nào cũng thành object mới nên <code>memo</code> chẳng bỏ qua được dòng nào.<br>• <code>r.done = true</code> sửa ngay trên object cũ. Mảng thì mới, nhưng dòng bị sửa vẫn giữ tham chiếu cũ, nên đúng cái dòng cần cập nhật lại bị bỏ qua.<br>• <code>filter</code> vứt mất 199 dòng kia.<br>\"Object mới cho phần thay đổi, object cũ cho phần còn lại\" gọi là chia sẻ cấu trúc. Immer làm giúp bạn việc này."
  },
  {
   "ch": 2,
   "nguon": "rx-2-4-dat-state",
   "en": "A patient list is refreshed every minute. The detail panel keeps showing an old phone number, although the list already has the new one. What do you change?<pre><code>const [selected, setSelected] = useState(null);\n// in a row:\n&lt;button onClick={() =&gt; setSelected(patient)}&gt;Open&lt;/button&gt;</code></pre>",
   "vi": "Danh sách bệnh nhân được làm mới mỗi phút. Bảng chi tiết cứ hiện số điện thoại cũ dù trong danh sách đã có số mới. Bạn sửa gì?<pre><code>const [selected, setSelected] = useState(null);\n// in a row:\n&lt;button onClick={() =&gt; setSelected(patient)}&gt;Open&lt;/button&gt;</code></pre>",
   "pa": [
    [
     "Store only the ID and find the patient in the list while rendering",
     "Chỉ lưu ID rồi tìm bệnh nhân trong danh sách khi render"
    ],
    [
     "Store a deep copy, so that the refresh cannot touch the object",
     "Lưu một bản chép sâu để lần làm mới không đụng tới object"
    ],
    [
     "Store the row index and read <code>patients[index]</code> while rendering",
     "Lưu chỉ số dòng rồi đọc <code>patients[index]</code> khi render"
    ],
    [
     "Store the ID and the object, and set both in the click handler",
     "Lưu cả ID lẫn object, và đặt cả hai trong hàm xử lý bấm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The refresh creates new objects, while the state still holds the old one. With just the ID in state, <code>patients.find(p =&gt; p.id === selectedId)</code> always returns the current version.<br>• A copy freezes the old data even more firmly.<br>• The index is current as long as nothing moves. When a new patient appears at the top, the panel shows somebody else, and in a clinic that is worse than an old number.<br>• Two pieces of state for one fact have to be kept in step, and the refresh updates neither.<br>Also decide what happens when <code>find</code> returns <code>undefined</code>: the patient may have been removed while the panel was open.",
   "gtVi": "Mỗi lần làm mới tạo ra các object mới, còn state vẫn giữ object cũ. Trong state chỉ có ID thì <code>patients.find(p =&gt; p.id === selectedId)</code> luôn trả về bản hiện tại.<br>• Bản chép làm dữ liệu cũ đóng băng còn chắc hơn.<br>• Chỉ số đúng chừng nào chưa có gì dịch chỗ. Có bệnh nhân mới lên đầu danh sách là bảng hiện nhầm người khác, ở phòng khám thì tệ hơn số cũ nhiều.<br>• Hai state cho một sự thật thì phải giữ chúng khớp nhau, mà lần làm mới chẳng cập nhật cái nào.<br>Cũng cần quyết định khi <code>find</code> trả <code>undefined</code> thì sao: bệnh nhân có thể đã bị xoá trong lúc bảng đang mở."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "Clicking a time slot should add it to the selection, but nothing changes on the screen. Which line works?<pre><code>const [chosen, setChosen] = useState(new Set());\n\nfunction choose(slotId) {\n  chosen.add(slotId);\n  setChosen(chosen);\n}</code></pre>",
   "vi": "Bấm một khung giờ thì phải thêm nó vào phần đã chọn, nhưng màn hình không đổi gì. Dòng nào chạy đúng?<pre><code>const [chosen, setChosen] = useState(new Set());\n\nfunction choose(slotId) {\n  chosen.add(slotId);\n  setChosen(chosen);\n}</code></pre>",
   "pa": [
    [
     "<code>setChosen(prev =&gt; new Set(prev).add(slotId));</code>",
     "<code>setChosen(prev =&gt; new Set(prev).add(slotId));</code>"
    ],
    [
     "<code>setChosen(prev =&gt; prev.add(slotId));</code>",
     "<code>setChosen(prev =&gt; prev.add(slotId));</code>"
    ],
    [
     "<code>setChosen(chosen.add(slotId));</code>",
     "<code>setChosen(chosen.add(slotId));</code>"
    ],
    [
     "<code>chosen.add(slotId); setChosen(prev =&gt; prev);</code>",
     "<code>chosen.add(slotId); setChosen(prev =&gt; prev);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React compares the new state with the old one using <code>Object.is</code>. The same <code>Set</code> object means \"nothing changed\", whatever is inside. <code>new Set(prev)</code> creates a new object, and <code>add</code> returns that new set.<br>• <code>prev.add(...)</code> returns <code>prev</code> itself. The functional form looks modern but does not make a copy.<br>• <code>chosen.add(...)</code> returns <code>chosen</code>, the same object again.<br>• Returning <code>prev</code> tells React explicitly that nothing has changed.<br>The selected slot may even appear later, when something else causes a render, and then the bug looks random. <code>Map</code>, <code>Date</code> and class instances behave the same way: to change them in state, build a new one.",
   "gtVi": "React so state mới với state cũ bằng <code>Object.is</code>. Vẫn là đối tượng <code>Set</code> đó thì nghĩa là \"không có gì đổi\", bên trong có gì cũng vậy. <code>new Set(prev)</code> tạo đối tượng mới, và <code>add</code> trả về chính set mới đó.<br>• <code>prev.add(...)</code> trả về chính <code>prev</code>. Viết dạng hàm trông hiện đại nhưng không hề chép.<br>• <code>chosen.add(...)</code> trả về <code>chosen</code>, vẫn đối tượng cũ.<br>• Trả lại <code>prev</code> là nói thẳng với React rằng không có gì đổi.<br>Khung giờ đã chọn thậm chí có thể hiện ra về sau, khi có thứ khác gây render, và lúc đó lỗi trông như ngẫu nhiên. <code>Map</code>, <code>Date</code> và đối tượng của class cũng vậy: muốn đổi trong state thì tạo cái mới."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "The Delete button opens \"Are you sure?\". Meanwhile a live update re-sorts the list, the user confirms, and the wrong appointment is deleted. What must the dialog remember when it opens?",
   "vi": "Nút Xoá mở hộp thoại \"Bạn có chắc không?\". Trong lúc đó một cập nhật trực tiếp xếp lại danh sách, người dùng xác nhận và lịch hẹn bị xoá là lịch khác. Khi mở ra, hộp thoại phải nhớ cái gì?",
   "pa": [
    [
     "The appointment's ID",
     "ID của lịch hẹn"
    ],
    [
     "The row's position in the list",
     "Vị trí của dòng trong danh sách"
    ],
    [
     "The patient's full name",
     "Họ tên đầy đủ của bệnh nhân"
    ],
    [
     "The position and the sort order",
     "Vị trí cùng với kiểu sắp xếp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Between opening and confirming, time passes and the list can change. An ID still means the same appointment afterwards, wherever it now stands.<br>• A position describes a place, not a record. After the update another appointment stands there.<br>• Two patients can have the same name, and one patient can have several appointments.<br>• Knowing the sort order does not help when a new appointment has been inserted.<br>The same thought applies to every delayed action: undo buttons, requests in progress, drag and drop. Also show the name and time in the dialog, so that the user can notice a mistake.",
   "gtVi": "Giữa lúc mở và lúc xác nhận có một khoảng thời gian, và danh sách có thể đổi. ID thì về sau vẫn chỉ đúng lịch hẹn đó, dù nó đang đứng ở đâu.<br>• Vị trí tả một chỗ, không tả một bản ghi. Sau cập nhật, chỗ đó là lịch khác.<br>• Hai bệnh nhân có thể trùng tên, và một bệnh nhân có thể có vài lịch.<br>• Biết kiểu sắp xếp cũng vô ích khi có lịch mới chen vào.<br>Suy nghĩ này áp cho mọi việc xảy ra trễ: nút hoàn tác, request đang chạy, kéo thả. Cũng nên hiện tên và giờ trong hộp thoại để người dùng kịp nhận ra nhầm lẫn."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "The note field is uncontrolled: <code>&lt;textarea name=\"note\" defaultValue=\"none\" /&gt;</code>. Which expression in <code>onSubmit={e =&gt; …}</code> gives what the user has typed?",
   "vi": "Ô ghi chú là ô không điều khiển: <code>&lt;textarea name=\"note\" defaultValue=\"none\" /&gt;</code>. Trong <code>onSubmit={e =&gt; …}</code>, biểu thức nào cho ra chữ người dùng đã gõ?",
   "pa": [
    [
     "<code>new FormData(e.currentTarget).get(\"note\")</code>",
     "<code>new FormData(e.currentTarget).get(\"note\")</code>"
    ],
    [
     "<code>e.currentTarget.elements.note.defaultValue</code>",
     "<code>e.currentTarget.elements.note.defaultValue</code>"
    ],
    [
     "<code>e.currentTarget.getAttribute(\"note\")</code>",
     "<code>e.currentTarget.getAttribute(\"note\")</code>"
    ],
    [
     "<code>e.currentTarget.value</code>",
     "<code>e.currentTarget.value</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In an uncontrolled field the browser keeps the current text. <code>FormData</code> collects the current value of every named field, and in a submit handler <code>currentTarget</code> is the form.<br>• <code>defaultValue</code> is the text the field started with, so you would always save <code>none</code>. The property next to it, <code>value</code>, would be right.<br>• <code>getAttribute</code> reads an attribute of the <code>&lt;form&gt;</code> tag, and the form has no attribute called <code>note</code>.<br>• <code>e.currentTarget.value</code> is a habit from <code>onChange</code>, where the target is the field. A form has no <code>value</code>, so you get <code>undefined</code>.<br>Uncontrolled fields are a good choice when you need the value only on submit. The <code>name</code> attribute is then essential, because <code>FormData</code> ignores fields without one.",
   "gtVi": "Với ô không điều khiển, trình duyệt giữ chữ hiện tại. <code>FormData</code> gom giá trị hiện tại của mọi ô có tên, và trong hàm xử lý submit thì <code>currentTarget</code> là form.<br>• <code>defaultValue</code> là chữ lúc ban đầu, nên bạn sẽ luôn lưu <code>none</code>. Thuộc tính ngay bên cạnh, <code>value</code>, mới đúng.<br>• <code>getAttribute</code> đọc thuộc tính của thẻ <code>&lt;form&gt;</code>, mà form không có thuộc tính nào tên <code>note</code>.<br>• <code>e.currentTarget.value</code> là thói quen từ <code>onChange</code>, nơi đích là ô nhập. Form không có <code>value</code>, nên nhận <code>undefined</code>.<br>Ô không điều khiển hợp khi chỉ cần giá trị lúc gửi. Khi đó <code>name</code> là bắt buộc, vì <code>FormData</code> bỏ qua ô không có tên."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "For a quantity field, an empty input must say \"Enter a quantity\" and <code>0</code> must say \"Must be at least 1\". Today both show the second message. Which validation gives the right messages?",
   "vi": "Với ô số lượng, để trống phải báo \"Hãy nhập số lượng\" và nhập <code>0</code> phải báo \"Ít nhất là 1\". Hiện cả hai đều báo câu thứ hai. Cách kiểm tra nào cho đúng thông báo?",
   "pa": [
    [
     "Check the trimmed text for emptiness, then convert it to a number",
     "Kiểm chữ đã bỏ khoảng trắng có rỗng không, rồi mới đổi sang số"
    ],
    [
     "Convert with <code>Number(text)</code>, then treat <code>NaN</code> as an empty input",
     "Đổi bằng <code>Number(text)</code>, rồi coi <code>NaN</code> là ô trống"
    ],
    [
     "Convert with <code>Number(text) || 1</code>, so that empty input is allowed",
     "Đổi bằng <code>Number(text) || 1</code> để ô trống được chấp nhận"
    ],
    [
     "Convert with <code>Number(text)</code>, then treat <code>0</code> as an empty input",
     "Đổi bằng <code>Number(text)</code>, rồi coi <code>0</code> là ô trống"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Number(\"\")</code> is 0, not <code>NaN</code>. After the conversion nobody can tell an empty field from a typed zero, so the check for \"empty\" must look at the text.<br>• Checking for <code>NaN</code> finds <code>abc</code> but never an empty field. Nearly everyone expects <code>NaN</code> here.<br>• <code>|| 1</code> hides both mistakes and orders one piece without asking.<br>• Treating 0 as empty only swaps the problem: now a typed 0 gets the wrong message.<br>In Zod: <code>z.string().trim().min(1, \"Enter a quantity\").pipe(z.coerce.number().min(1, \"Must be at least 1\"))</code>. The text is checked first, then converted.",
   "gtVi": "<code>Number(\"\")</code> là 0 chứ không phải <code>NaN</code>. Đổi xong thì không ai phân biệt được ô trống với số 0 gõ vào, nên phép kiểm \"trống\" phải nhìn vào chữ.<br>• Kiểm <code>NaN</code> thì bắt được <code>abc</code> nhưng không bao giờ bắt được ô trống. Gần như ai cũng tưởng ở đây là <code>NaN</code>.<br>• <code>|| 1</code> giấu cả hai lỗi rồi tự đặt một cái mà không hỏi.<br>• Coi 0 là trống chỉ đổi chỗ vấn đề: giờ gõ 0 lại nhận sai thông báo.<br>Trong Zod: <code>z.string().trim().min(1, \"Enter a quantity\").pipe(z.coerce.number().min(1, \"Must be at least 1\"))</code>. Chữ được kiểm trước, sau đó mới đổi."
  },
  {
   "ch": 3,
   "nguon": "rx-3-3-loi",
   "en": "A registration form with eight fields is sent. The server answers 409: the username is taken. What should the form do?",
   "vi": "Một form đăng ký tám ô được gửi đi. Máy chủ trả 409: tên đăng nhập đã có người dùng. Form nên làm gì?",
   "pa": [
    [
     "Keep all values, show the message at the username field and focus it",
     "Giữ mọi giá trị, hiện thông báo ở ô tên đăng nhập và đưa con trỏ tới đó"
    ],
    [
     "Keep all values and show \"Something went wrong\" above the form",
     "Giữ mọi giá trị và hiện \"Đã có lỗi xảy ra\" phía trên form"
    ],
    [
     "Clear all the fields and show the message in a small toast",
     "Xoá mọi ô và hiện thông báo trong một hộp nhỏ góc màn hình"
    ],
    [
     "Send the form again with a number added to the username",
     "Gửi lại form với một con số thêm vào tên đăng nhập"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The user has one thing to correct, so take them to it and leave the other seven answers alone. Moving the focus also makes a screen reader announce the field together with its message.<br>• A general message at the top keeps the work but hides the reason. People then change the wrong field.<br>• Clearing everything punishes the user for something they could not have known. A toast also disappears before some have read it.<br>• Changing the name silently creates an account the user cannot find again.<br>In React Hook Form: <code>setError(\"username\", { message }, { shouldFocus: true })</code>. Connect the message to the input with <code>aria-describedby</code>.",
   "gtVi": "Người dùng chỉ phải sửa một chỗ, nên đưa họ tới đó và để yên bảy câu trả lời kia. Chuyển con trỏ tới ô cũng khiến trình đọc màn hình đọc tên ô kèm thông báo.<br>• Thông báo chung phía trên giữ được công sức nhưng giấu lý do. Người ta sẽ đi sửa nhầm ô.<br>• Xoá hết là phạt người dùng vì điều họ không thể biết trước. Hộp nhỏ còn biến mất trước khi có người kịp đọc.<br>• Lặng lẽ đổi tên là tạo ra một tài khoản mà người dùng không tìm lại được.<br>Trong React Hook Form: <code>setError(\"username\", { message }, { shouldFocus: true })</code>. Nối thông báo với ô nhập bằng <code>aria-describedby</code>."
  },
  {
   "ch": 3,
   "nguon": "rx-3-4-tieng-viet",
   "en": "A live search runs on every change. A user types \"bác sĩ\" with a Vietnamese input method and sees results jump for half-finished words. The field is controlled. What is the right behaviour while a word is being composed?",
   "vi": "Ô tìm kiếm trực tiếp chạy ở mỗi lần thay đổi. Người dùng gõ \"bác sĩ\" bằng bộ gõ tiếng Việt và thấy kết quả nhảy theo những từ dở dang. Ô này là ô có điều khiển. Khi một từ đang được ghép, xử lý thế nào là đúng?",
   "pa": [
    [
     "Update the field on every change, search after <code>compositionend</code>",
     "Cập nhật ô ở mọi lần đổi, tìm kiếm sau <code>compositionend</code>"
    ],
    [
     "Ignore every change event until <code>compositionend</code> has arrived",
     "Bỏ qua mọi sự kiện đổi cho tới khi có <code>compositionend</code>"
    ],
    [
     "Search on every change, but only after removing all the accents",
     "Tìm ở mọi lần đổi, nhưng bỏ hết dấu trước khi tìm"
    ],
    [
     "Set the field to <code>disabled</code> until <code>compositionend</code> has arrived",
     "Đặt ô thành <code>disabled</code> cho tới khi có <code>compositionend</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two things depend on the text: what the field shows and what is searched. The field must follow each key. The search can wait until the word is complete.<br>• If a controlled field ignores changes, React writes the old value back into it. That interrupts the composition and swallows letters.<br>• Removing accents makes searching more tolerant, a good idea on its own. The half-typed word is still searched on every key.<br>• A disabled field loses the focus, and typing stops altogether.<br>Check <code>event.nativeEvent.isComposing</code> in <code>onKeyDown</code> as well, since Enter may only confirm a word. And test on a real phone: tools such as <code>userEvent.type</code> do not produce composition events by themselves.",
   "gtVi": "Có hai thứ phụ thuộc vào chữ: ô hiện gì và tìm gì. Ô phải theo kịp từng phím. Việc tìm thì chờ được tới khi từ đã trọn.<br>• Ô có điều khiển mà bỏ qua thay đổi thì React ghi lại giá trị cũ vào ô. Việc ghép chữ bị ngắt và mất ký tự.<br>• Bỏ dấu giúp tìm kiếm dễ tính hơn, tự nó là ý hay. Nhưng từ gõ dở vẫn bị tìm ở mỗi phím.<br>• Ô bị vô hiệu thì mất con trỏ, và không gõ tiếp được nữa.<br>Cũng kiểm <code>event.nativeEvent.isComposing</code> trong <code>onKeyDown</code>, vì Enter có thể chỉ để chốt một từ. Và hãy thử trên điện thoại thật: công cụ như <code>userEvent.type</code> tự nó không tạo sự kiện ghép chữ."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "An end date must be later than the start date. The user should see the mistake before sending, and a request made with a script must be rejected as well. Choose TWO places for the rule.",
   "vi": "Ngày kết thúc phải sau ngày bắt đầu. Người dùng nên thấy lỗi trước khi gửi, và request gửi bằng script cũng phải bị từ chối. Chọn HAI chỗ đặt luật này.",
   "pa": [
    [
     "In the form's schema, with a check that reads both dates",
     "Trong schema của form, bằng phép kiểm đọc cả hai ngày"
    ],
    [
     "In the API handler, before the record is saved",
     "Trong hàm xử lý của API, trước khi lưu bản ghi"
    ],
    [
     "In the <code>required</code> attribute of both date inputs",
     "Trong thuộc tính <code>required</code> của cả hai ô ngày"
    ],
    [
     "In a <code>useEffect</code> that swaps the dates if they are reversed",
     "Trong một <code>useEffect</code> đổi chỗ hai ngày nếu bị ngược"
    ]
   ],
   "so_dung": 2,
   "gtEn": "The rule compares two fields, so it belongs to the object, not to one field. In Zod that is <code>.refine(v =&gt; v.end &gt; v.start, { path: [\"end\"], message })</code>, and <code>path</code> decides where the message appears. The server is the only place a script cannot go around.<br>• <code>required</code> checks that something was entered, nothing about the relation.<br>• Swapping the dates guesses what the user meant. Perhaps they mistyped the month, and now a wrong period is saved without a word.<br>Client-side validation is for comfort, server-side validation is for correctness. If both ends use TypeScript, share one schema so that the rules cannot drift apart.",
   "gtVi": "Luật này so hai ô, nên nó thuộc về cả object chứ không thuộc một ô. Trong Zod là <code>.refine(v =&gt; v.end &gt; v.start, { path: [\"end\"], message })</code>, trong đó <code>path</code> quyết định thông báo hiện ở đâu. Máy chủ là chỗ duy nhất script không vòng qua được.<br>• <code>required</code> chỉ kiểm có nhập gì chưa, không nói gì về quan hệ giữa hai ngày.<br>• Đổi chỗ hai ngày là đoán ý người dùng. Có thể họ gõ nhầm tháng, và giờ một khoảng sai được lưu mà không ai nói gì.<br>Kiểm ở client là cho tiện, kiểm ở máy chủ là cho đúng. Nếu cả hai phía dùng TypeScript thì chung một schema để hai bộ luật không lệch nhau."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "<code>agreed</code> is <code>true</code> in the saved draft, but the box is shown empty. A \"Clear form\" button sets <code>agreed</code> to <code>false</code>. Which prop makes the box always follow the state?<pre><code>&lt;input type=\"checkbox\" value={agreed}\n       onChange={e =&gt; setAgreed(e.target.checked)} /&gt;</code></pre>",
   "vi": "Trong bản nháp đã lưu, <code>agreed</code> là <code>true</code>, nhưng ô đánh dấu lại hiện trống. Nút \"Xoá form\" đặt <code>agreed</code> về <code>false</code>. Prop nào khiến ô luôn đi theo state?<pre><code>&lt;input type=\"checkbox\" value={agreed}\n       onChange={e =&gt; setAgreed(e.target.checked)} /&gt;</code></pre>",
   "pa": [
    [
     "<code>checked={agreed}</code>, in place of <code>value</code>",
     "<code>checked={agreed}</code>, thay cho <code>value</code>"
    ],
    [
     "<code>defaultChecked={agreed}</code>, in place of <code>value</code>",
     "<code>defaultChecked={agreed}</code>, thay cho <code>value</code>"
    ],
    [
     "<code>aria-checked={agreed}</code>, in addition to <code>value</code>",
     "<code>aria-checked={agreed}</code>, thêm bên cạnh <code>value</code>"
    ],
    [
     "<code>value={agreed ? \"on\" : \"off\"}</code>, as a string",
     "<code>value={agreed ? \"on\" : \"off\"}</code>, dạng chuỗi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "For a checkbox, the tick is the property <code>checked</code>. <code>value</code> is only the text that is sent with the form when the box is ticked. Text fields use <code>value</code> for their content, and that is where the mix-up comes from.<br>• <code>defaultChecked</code> sets the tick once, at the start. The draft would look right, and \"Clear form\" would no longer untick the box.<br>• <code>aria-checked</code> tells a screen reader something about a custom control. On a native checkbox it changes nothing visible and can contradict the real state.<br>• Changing the text in <code>value</code> does not touch the tick.<br>Radio buttons follow the same rule: <code>value</code> says which option it is, <code>checked</code> whether it is chosen.",
   "gtVi": "Với ô đánh dấu, dấu tích là thuộc tính <code>checked</code>. <code>value</code> chỉ là chữ được gửi kèm form khi ô được tích. Ô chữ dùng <code>value</code> cho nội dung, và nhầm lẫn bắt nguồn từ đó.<br>• <code>defaultChecked</code> đặt dấu tích một lần lúc đầu. Bản nháp trông sẽ đúng, nhưng \"Xoá form\" không bỏ tích được nữa.<br>• <code>aria-checked</code> cho trình đọc màn hình biết về một điều khiển tự chế. Trên ô đánh dấu có sẵn, nó không đổi gì nhìn thấy được và có khi mâu thuẫn với trạng thái thật.<br>• Đổi chữ trong <code>value</code> không đụng gì tới dấu tích.<br>Nút radio cũng theo luật này: <code>value</code> cho biết đó là lựa chọn nào, <code>checked</code> cho biết có đang được chọn không."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "Each time the page is opened and closed, one more resize listener stays behind. What is wrong?<pre><code>useEffect(() =&gt; {\n  window.addEventListener(\"resize\", () =&gt; setWidth(innerWidth));\n  return () =&gt;\n    window.removeEventListener(\"resize\", () =&gt; setWidth(innerWidth));\n}, []);</code></pre>",
   "vi": "Mỗi lần mở rồi đóng trang này lại có thêm một listener resize bị bỏ lại. Sai ở đâu?<pre><code>useEffect(() =&gt; {\n  window.addEventListener(\"resize\", () =&gt; setWidth(innerWidth));\n  return () =&gt;\n    window.removeEventListener(\"resize\", () =&gt; setWidth(innerWidth));\n}, []);</code></pre>",
   "pa": [
    [
     "The two arrow functions are different objects, so nothing is removed",
     "Hai hàm mũi tên là hai đối tượng khác nhau, nên không gỡ được gì"
    ],
    [
     "With <code>[]</code>, the cleanup function is never called when the page closes",
     "Với <code>[]</code>, hàm dọn dẹp không bao giờ được gọi khi đóng trang"
    ],
    [
     "<code>setWidth</code> is missing from the dependencies, so an old one is removed",
     "Thiếu <code>setWidth</code> trong mảng phụ thuộc, nên gỡ nhầm hàm cũ"
    ],
    [
     "<code>removeEventListener</code> works on elements, but not on <code>window</code> itself",
     "<code>removeEventListener</code> chỉ dùng cho phần tử, không dùng cho <code>window</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>removeEventListener</code> looks for the very function that was added. Two arrows with identical text are two objects, so it finds nothing, and it does not report an error either. Store the function once: <code>const onResize = () =&gt; setWidth(innerWidth);</code> and pass <code>onResize</code> to both calls.<br>• With <code>[]</code> the cleanup does run, once, when the component is removed. That is exactly when it is needed here.<br>• React guarantees that a state setter stays the same function, so leaving it out is allowed.<br>• <code>window</code> supports both methods.<br>An alternative is <code>addEventListener(\"resize\", fn, { signal })</code> with an <code>AbortController</code>; the cleanup is then just <code>controller.abort()</code>.",
   "gtVi": "<code>removeEventListener</code> đi tìm đúng cái hàm đã thêm vào. Hai hàm mũi tên giống hệt chữ vẫn là hai đối tượng, nên nó không tìm thấy gì, và cũng chẳng báo lỗi. Hãy giữ hàm một lần: <code>const onResize = () =&gt; setWidth(innerWidth);</code> rồi đưa <code>onResize</code> cho cả hai lời gọi.<br>• Với <code>[]</code>, hàm dọn dẹp vẫn chạy một lần, khi component bị gỡ. Ở đây đó đúng là lúc cần.<br>• React bảo đảm hàm đặt state luôn là cùng một hàm, nên bỏ nó ra khỏi mảng là được phép.<br>• <code>window</code> hỗ trợ cả hai hàm.<br>Cách khác là <code>addEventListener(\"resize\", fn, { signal })</code> cùng một <code>AbortController</code>; khi đó dọn dẹp chỉ là <code>controller.abort()</code>."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "<code>PatientTable</code> filters the rows and then reports the number of matches to its parent, which shows it in the header. The Profiler records <b>two</b> commits per keystroke. Which design needs only one?<pre><code>const visible = rows.filter(r =&gt; r.name.includes(query));\nuseEffect(() =&gt; { onCount(visible.length); }, [visible.length]);</code></pre>",
   "vi": "<code>PatientTable</code> lọc các dòng rồi báo số kết quả cho cha, để cha hiện ở đầu trang. Profiler ghi nhận <b>hai</b> lần commit cho mỗi phím gõ. Thiết kế nào chỉ cần một?<pre><code>const visible = rows.filter(r =&gt; r.name.includes(query));\nuseEffect(() =&gt; { onCount(visible.length); }, [visible.length]);</code></pre>",
   "pa": [
    [
     "Filter in the parent and pass <code>visible</code> to the table and the header",
     "Lọc ở cha rồi truyền <code>visible</code> cho cả bảng lẫn phần đầu trang"
    ],
    [
     "Report with <code>useLayoutEffect</code>, so that it runs before the paint",
     "Báo bằng <code>useLayoutEffect</code> để nó chạy trước khi vẽ"
    ],
    [
     "Report through a ref in the parent, so that no state is needed",
     "Báo qua một ref ở cha để không cần state"
    ],
    [
     "Report in the render body, right after the <code>filter</code> call",
     "Báo ngay trong thân render, liền sau lời gọi <code>filter</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two components need the same result, so it has to be calculated above both of them. The parent then has the rows and their number in the same render, and nothing has to be sent upwards.<br>• <code>useLayoutEffect</code> hides the intermediate picture from the user, but the parent still renders a second time.<br>• Writing to a ref does not cause a render, so the header keeps the old number.<br>• Calling the parent's setter while the child renders is an error: \"Cannot update a component while rendering a different component\".<br>In React, data flows down. An effect whose only job is to pass data <b>up</b> is a sign that the state lives too low in the tree.",
   "gtVi": "Hai component cần cùng một kết quả, nên phải tính nó ở phía trên cả hai. Khi đó cha có các dòng và số lượng ngay trong một lần render, chẳng cần gửi gì lên trên.<br>• <code>useLayoutEffect</code> giấu được hình trung gian khỏi mắt người dùng, nhưng cha vẫn render lần thứ hai.<br>• Ghi vào ref không gây render, nên đầu trang giữ con số cũ.<br>• Gọi hàm đặt state của cha trong lúc con đang render là lỗi: \"Cannot update a component while rendering a different component\".<br>Trong React, dữ liệu chảy xuống. Một effect mà việc duy nhất là chuyển dữ liệu <b>lên</b> là dấu hiệu state đang nằm quá thấp trong cây."
  },
  {
   "ch": 4,
   "nguon": "rx-4-3-vong-lap",
   "en": "The chat reconnects whenever the user edits their display name. <code>profile</code> is a new object after every edit. Which version connects again only when the room changes?<pre><code>useEffect(() =&gt; {\n  const socket = connect(profile.roomId);\n  return () =&gt; socket.close();\n}, [profile]);</code></pre>",
   "vi": "Phần chat kết nối lại mỗi khi người dùng sửa tên hiển thị. Sau mỗi lần sửa, <code>profile</code> là một object mới. Bản nào chỉ kết nối lại khi đổi phòng?<pre><code>useEffect(() =&gt; {\n  const socket = connect(profile.roomId);\n  return () =&gt; socket.close();\n}, [profile]);</code></pre>",
   "pa": [
    [
     "Read <code>const { roomId } = profile</code> first and depend on <code>[roomId]</code>",
     "Tách <code>const { roomId } = profile</code> ra trước rồi phụ thuộc <code>[roomId]</code>"
    ],
    [
     "Keep the code as it is and change the dependencies to <code>[]</code>",
     "Giữ nguyên mã và đổi mảng phụ thuộc thành <code>[]</code>"
    ],
    [
     "Copy it with <code>const p = { ...profile }</code> and depend on <code>[p]</code>",
     "Chép bằng <code>const p = { ...profile }</code> rồi phụ thuộc <code>[p]</code>"
    ],
    [
     "Wrap <code>connect</code> in <code>useCallback</code> and depend on <code>[connect]</code>",
     "Bọc <code>connect</code> trong <code>useCallback</code> rồi phụ thuộc <code>[connect]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React compares each dependency with <code>Object.is</code>. A string such as <code>\"room-7\"</code> equals itself, so editing the name leaves the dependency unchanged. An object is only equal to itself, and each edit creates a new one.<br>• <code>[]</code> never reconnects, not even when the user really changes rooms. Messages would go to the old room, and the lint rule warns about it.<br>• The copy is new on every render. This version reconnects even more often.<br>• <code>connect</code> was never the problem, and the effect would no longer notice a change of room.<br>Depend on the smallest value that the effect really reads. If it reads several fields, list them one by one.",
   "gtVi": "React so từng phần tử phụ thuộc bằng <code>Object.is</code>. Chuỗi như <code>\"room-7\"</code> bằng chính nó, nên sửa tên không làm phần phụ thuộc đổi. Object thì chỉ bằng chính nó, mà mỗi lần sửa lại tạo object mới.<br>• <code>[]</code> thì không bao giờ kết nối lại, kể cả khi người dùng đổi phòng thật. Tin nhắn sẽ gửi vào phòng cũ, và luật lint cũng cảnh báo.<br>• Bản chép là object mới ở mọi lần render. Cách này còn kết nối lại nhiều hơn.<br>• <code>connect</code> vốn không phải thủ phạm, và effect sẽ không nhận ra khi đổi phòng nữa.<br>Hãy phụ thuộc vào giá trị nhỏ nhất mà effect thật sự đọc. Nếu nó đọc vài trường thì liệt kê từng trường."
  },
  {
   "ch": 4,
   "nguon": "rx-4-4-custom-hook",
   "en": "<code>useShortcut</code> should listen to the keyboard only while <code>enabled</code> is true. After switching it off, React reports \"Rendered fewer hooks than expected\". What is the fix?<pre><code>function useShortcut(enabled, onKey) {\n  if (!enabled) return;\n  useEffect(() =&gt; {\n    window.addEventListener(\"keydown\", onKey);\n    return () =&gt; window.removeEventListener(\"keydown\", onKey);\n  }, [onKey]);\n}</code></pre>",
   "vi": "<code>useShortcut</code> chỉ nên nghe bàn phím khi <code>enabled</code> là true. Sau khi tắt đi, React báo \"Rendered fewer hooks than expected\". Sửa thế nào?<pre><code>function useShortcut(enabled, onKey) {\n  if (!enabled) return;\n  useEffect(() =&gt; {\n    window.addEventListener(\"keydown\", onKey);\n    return () =&gt; window.removeEventListener(\"keydown\", onKey);\n  }, [onKey]);\n}</code></pre>",
   "pa": [
    [
     "Move the <code>if</code> into the effect and add <code>enabled</code> to the dependencies",
     "Đưa <code>if</code> vào trong effect và thêm <code>enabled</code> vào mảng phụ thuộc"
    ],
    [
     "Replace the <code>if</code> by <code>enabled &amp;&amp; useEffect(...)</code> with the same body",
     "Thay <code>if</code> bằng <code>enabled &amp;&amp; useEffect(...)</code> với cùng thân hàm"
    ],
    [
     "Return an empty function instead of <code>undefined</code> when it is disabled",
     "Trả về một hàm rỗng thay cho <code>undefined</code> khi đang tắt"
    ],
    [
     "Call <code>useShortcut</code> only in components where <code>enabled</code> is true",
     "Chỉ gọi <code>useShortcut</code> trong component có <code>enabled</code> là true"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React finds the state of a hook by the order of the calls. That order has to be the same in every render, so <code>useEffect</code> must always be called. The condition goes inside: <code>if (!enabled) return;</code> as the first line of the effect. When <code>enabled</code> changes, the old listener is removed by the cleanup.<br>• <code>enabled &amp;&amp; useEffect(...)</code> is the same condition in shorter form, and the call still disappears.<br>• What the hook returns has nothing to do with it. The missing call is the problem.<br>• <code>enabled</code> can change while the component is on the screen, and then you would need an <code>if</code> around <code>useShortcut</code>, one level higher.<br>The ESLint rule <code>react-hooks/rules-of-hooks</code> finds this before you run the code.",
   "gtVi": "React tìm trạng thái của hook theo thứ tự các lời gọi. Thứ tự đó phải giống nhau ở mọi lần render, nên <code>useEffect</code> phải luôn được gọi. Điều kiện nằm bên trong: <code>if (!enabled) return;</code> làm dòng đầu của effect. Khi <code>enabled</code> đổi, listener cũ được gỡ nhờ hàm dọn dẹp.<br>• <code>enabled &amp;&amp; useEffect(...)</code> là cùng điều kiện đó viết ngắn hơn, lời gọi vẫn biến mất.<br>• Hook trả về gì không liên quan. Thiếu một lời gọi mới là vấn đề.<br>• <code>enabled</code> có thể đổi khi component đang trên màn hình, và khi đó bạn lại cần một <code>if</code> quanh <code>useShortcut</code>, chỉ là cao hơn một tầng.<br>Luật ESLint <code>react-hooks/rules-of-hooks</code> tìm ra lỗi này trước khi bạn chạy mã."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "After a user has visited 20 chat rooms, the screen is correct but the server counts 20 open connections from this browser. Which cleanup is right?<pre><code>useEffect(() =&gt; {\n  let active = true;\n  const socket = connect(roomId);\n  socket.on(\"message\", m =&gt; { if (active) add(m); });\n  return () =&gt; { active = false; };\n}, [roomId]);</code></pre>",
   "vi": "Sau khi người dùng ghé 20 phòng chat, màn hình vẫn đúng nhưng máy chủ đếm được 20 kết nối mở từ trình duyệt này. Hàm dọn dẹp nào đúng?<pre><code>useEffect(() =&gt; {\n  let active = true;\n  const socket = connect(roomId);\n  socket.on(\"message\", m =&gt; { if (active) add(m); });\n  return () =&gt; { active = false; };\n}, [roomId]);</code></pre>",
   "pa": [
    [
     "<code>return () =&gt; { active = false; socket.close(); };</code>",
     "<code>return () =&gt; { active = false; socket.close(); };</code>"
    ],
    [
     "<code>return () =&gt; { active = false; setMessages([]); };</code>",
     "<code>return () =&gt; { active = false; setMessages([]); };</code>"
    ],
    [
     "<code>return () =&gt; { active = false; connect(roomId); };</code>",
     "<code>return () =&gt; { active = false; connect(roomId); };</code>"
    ],
    [
     "<code>return () =&gt; { if (active) active = false; };</code>",
     "<code>return () =&gt; { if (active) active = false; };</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The flag makes the component deaf to old messages, but the sockets are still open and still receive data. Cleanup has to undo what the effect did: it opened a connection, so it must close one.<br>• Emptying the list changes what is displayed, not how many connections exist.<br>• <code>connect</code> in the cleanup opens yet another one.<br>• <code>if (active) active = false</code> is the same as before in more words.<br>The flag has its place for things that cannot be cancelled, such as a promise. For anything with a <code>close</code>, <code>abort</code>, <code>unsubscribe</code> or <code>clear</code> function, call it. Leaks like this are easy to miss because nothing looks wrong in the browser; the Network tab, filter WS, shows them.",
   "gtVi": "Cờ này làm component điếc với tin cũ, nhưng các socket vẫn mở và vẫn nhận dữ liệu. Dọn dẹp phải hoàn lại đúng việc effect đã làm: nó mở một kết nối thì phải đóng một kết nối.<br>• Xoá danh sách tin chỉ đổi thứ đang hiện, không đổi số kết nối.<br>• Gọi <code>connect</code> trong lúc dọn là mở thêm một cái nữa.<br>• <code>if (active) active = false</code> vẫn là bản cũ, chỉ dài dòng hơn.<br>Cờ có chỗ dùng của nó, với thứ không huỷ được như promise. Cái gì có hàm <code>close</code>, <code>abort</code>, <code>unsubscribe</code> hay <code>clear</code> thì hãy gọi hàm đó. Kiểu rò rỉ này dễ sót vì trên trình duyệt trông chẳng có gì sai; tab Network, lọc WS, sẽ cho thấy."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "A report total depends on <code>rows</code> and <code>year</code>. When the user picks another year, the old total flashes for a moment. In a code review, what do you suggest first?<pre><code>const [total, setTotal] = useState(0);\nuseEffect(() =&gt; {\n  setTotal(sumFor(rows, year));\n}, [rows, year]);</code></pre>",
   "vi": "Tổng của báo cáo phụ thuộc <code>rows</code> và <code>year</code>. Khi người dùng chọn năm khác, con số cũ nháy lên một chút. Lúc duyệt mã, bạn đề xuất gì trước tiên?<pre><code>const [total, setTotal] = useState(0);\nuseEffect(() =&gt; {\n  setTotal(sumFor(rows, year));\n}, [rows, year]);</code></pre>",
   "pa": [
    [
     "Write <code>const total = sumFor(rows, year)</code>, and measure how long it takes",
     "Viết <code>const total = sumFor(rows, year)</code>, rồi đo xem nó mất bao lâu"
    ],
    [
     "Reset the total to <code>null</code> at the start of the effect, and show a spinner",
     "Đặt tổng về <code>null</code> ở đầu effect, rồi hiện biểu tượng đang tải"
    ],
    [
     "Keep the effect, but put <code>total</code> in the dependency array as well",
     "Giữ effect, nhưng đưa thêm <code>total</code> vào mảng phụ thuộc"
    ],
    [
     "Move the calculation to a Web Worker, so that it cannot block typing",
     "Chuyển phép tính sang Web Worker để không chặn việc gõ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first render after the change still has the old state; the effect corrects it afterwards. Calculated during rendering, the total always belongs to the year on the screen, and two lines plus an extra render disappear.<br>• A spinner replaces the flash of an old number with a flash of a spinner.<br>• With <code>total</code> as a dependency the effect runs once more after each change, and the flash remains.<br>• A worker makes sense for calculations of hundreds of milliseconds. Nobody has measured anything yet.<br>If <code>sumFor</code> turns out to be slow, <code>useMemo(() =&gt; sumFor(rows, year), [rows, year])</code> is the next step. The order matters: correct, measured, then fast.",
   "gtVi": "Lần render đầu sau khi đổi năm vẫn mang state cũ; effect sửa lại sau đó. Tính ngay khi render thì tổng luôn thuộc về năm đang hiện, và bớt được hai dòng cùng một lần render.<br>• Biểu tượng tải chỉ thay cú nháy số cũ bằng cú nháy biểu tượng.<br>• Thêm <code>total</code> vào mảng phụ thuộc thì effect chạy thêm một lần sau mỗi thay đổi, và vẫn nháy.<br>• Worker hợp với phép tính vài trăm mili giây. Ở đây chưa ai đo gì cả.<br>Nếu <code>sumFor</code> đúng là chậm thì bước kế là <code>useMemo(() =&gt; sumFor(rows, year), [rows, year])</code>. Thứ tự quan trọng: đúng, đo, rồi mới nhanh."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "points": 5,
   "en": "<p>A stock page keeps its rows in state. Plus and minus buttons call <code>setRows(rows =&gt; adjust(rows, id, delta))</code>, and each <code>Row</code> is wrapped in <code>memo</code>. The update must therefore copy as little as possible.</p><p>Implement <code>adjust(rows, id, delta)</code>:</p><ul><li>Add the integer <code>delta</code> to <code>count</code> of the row with this <code>id</code>. IDs are unique.</li><li>The count never goes below 0.</li><li>If the ID does not exist, or the count ends up the same as before, return the <b>original array</b>.</li><li>Otherwise return a new array with one new row object. All other rows are the same objects as before.</li><li>Keep every other field and the order. Do not change the input; in the tests it is frozen.</li></ul><p><b>Example.</b> With <code>rows = [{id: \"m\", count: 1, unit: \"box\"}, {id: \"n\", count: 4, unit: \"box\"}]</code>:</p><ul><li><code>adjust(rows, \"n\", -9)</code> returns a new array. <code>n</code> has count 0, not −5, and still <code>unit: \"box\"</code>. The first element is the same object as <code>rows[0]</code>.</li><li><code>adjust(rows, \"m\", 0)</code> returns <code>rows</code> itself, since nothing has changed.</li></ul><p><b>Grading, one point each:</b> the right count, limited at 0; original array when nothing changes; unchanged rows reused; other fields kept and input untouched. Think of a row that is already at 0 and gets −3.</p>",
   "vi": "<p>Trang tồn kho giữ các dòng trong state. Nút cộng và trừ gọi <code>setRows(rows =&gt; adjust(rows, id, delta))</code>, và mỗi <code>Row</code> được bọc trong <code>memo</code>. Vì vậy lần cập nhật phải chép càng ít càng tốt.</p><p>Viết <code>adjust(rows, id, delta)</code>:</p><ul><li>Cộng số nguyên <code>delta</code> vào <code>count</code> của dòng có <code>id</code> này. ID không trùng nhau.</li><li>Số lượng không bao giờ xuống dưới 0.</li><li>Nếu ID không có, hoặc số lượng rốt cuộc vẫn như trước, thì trả về <b>mảng gốc</b>.</li><li>Ngược lại, trả về mảng mới với đúng một object dòng mới. Mọi dòng khác vẫn là object cũ.</li><li>Giữ mọi trường khác và thứ tự. Không sửa đầu vào; trong bài chấm nó đã bị đóng băng.</li></ul><p><b>Ví dụ.</b> Với <code>rows = [{id: \"m\", count: 1, unit: \"box\"}, {id: \"n\", count: 4, unit: \"box\"}]</code>:</p><ul><li><code>adjust(rows, \"n\", -9)</code> trả mảng mới. <code>n</code> có số lượng 0, không phải −5, và vẫn còn <code>unit: \"box\"</code>. Phần tử đầu là chính object <code>rows[0]</code>.</li><li><code>adjust(rows, \"m\", 0)</code> trả chính <code>rows</code>, vì không có gì đổi.</li></ul><p><b>Cách chấm, mỗi ý một điểm:</b> đúng số lượng và chặn ở 0; trả mảng gốc khi không đổi; dùng lại các dòng không đổi; giữ các trường khác và không sửa đầu vào. Hãy nghĩ tới dòng đang ở 0 mà nhận −3.</p>",
   "cho": "const rows = Object.freeze([\n  Object.freeze({id: \"a\", count: 2, unit: \"kg\"}),\n  Object.freeze({id: \"b\", count: 0, unit: \"L\"})\n]);",
   "viet": "// adjust",
   "chay": "for (const [id, delta] of [[\"a\", -7], [\"b\", 3], [\"a\", 0], [\"b\", -3], [\"x\", 1]]) {\n  const next = adjust(rows, id, delta);\n  console.log(next.map(r => r.count + r.unit).join(\",\"), next === rows,\n    next[0] === rows[0], next[1] === rows[1]);\n}",
   "giai": "function adjust(rows, id, delta) {\n  const index = rows.findIndex(row => row.id === id);\n  if (index < 0) return rows;\n  const row = rows[index];\n  const count = Math.max(0, row.count + delta);\n  if (count === row.count) return rows;\n  const next = rows.slice();\n  next[index] = {...row, count};\n  return next;\n}",
   "ket_qua": "0kg,0L false false true\n2kg,3L false true false\n2kg,0L true true true\n2kg,0L true true true\n2kg,0L true true true",
   "rubric": [
    [
     "part1",
     "Update the matching count and clamp it",
     "Cập nhật số lượng dòng khớp và chặn dưới",
     4
    ],
    [
     "part2",
     "Reuse all unchanged references",
     "Dùng lại mọi tham chiếu không đổi",
     4
    ],
    [
     "part3",
     "Preserve input and fields",
     "Giữ đầu vào và các trường",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "if (count === row.count) return rows;",
     "if (count === row.count) return rows.slice();"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "rows.slice()",
     "[...rows]"
    ]
   ]
  },
  {
   "id": "PT1-B",
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "points": 5,
   "en": "<p>In a booking form for a group, the user enters the first and the last seat number as text. Write the check that runs before sending.</p><p>Implement <code>validate(draft)</code>, where <code>draft</code> is <code>{start, end}</code> with two strings:</p><ul><li>Remove spaces at both ends first. What remains must consist of decimal digits only, with a value from 1 to 99. Leading zeros are allowed.</li><li>Return an object with an entry for each wrong field: <code>\"range\"</code> if the field breaks the rule above.</li><li>If both fields are valid but <code>end</code> is smaller than <code>start</code>, return <code>{end: \"order\"}</code>.</li><li>If everything is right, return <code>{}</code>. When both fields are wrong, <code>start</code> comes before <code>end</code>.</li></ul><p><b>Example.</b> <code>validate({start: \"7\", end: \"007\"})</code> returns <code>{}</code>, since both mean 7 and equal numbers are allowed. <code>validate({start: \"0\", end: \"3\"})</code> returns <code>{start: \"range\"}</code>. There is no <code>order</code> here, because the order is only checked when both numbers are valid.</p><p><b>Grading, one point each:</b> digits only; limits 1 and 99; order checked only for valid fields and by number, not as text; exactly the wrong fields in the result. <code>Number(\"4e1\")</code> is 40, so <code>Number</code> alone is not enough as a check.</p>",
   "vi": "<p>Trong form đặt chỗ cho đoàn, người dùng nhập số ghế đầu và số ghế cuối dưới dạng chữ. Hãy viết phần kiểm tra chạy trước khi gửi.</p><p>Viết <code>validate(draft)</code>, trong đó <code>draft</code> là <code>{start, end}</code> gồm hai chuỗi:</p><ul><li>Bỏ khoảng trắng ở hai đầu trước. Phần còn lại chỉ được gồm chữ số thập phân, giá trị từ 1 tới 99. Cho phép số 0 ở đầu.</li><li>Trả về một object có mục cho từng ô sai: <code>\"range\"</code> nếu ô đó phạm luật trên.</li><li>Nếu cả hai ô hợp lệ nhưng <code>end</code> nhỏ hơn <code>start</code>, trả <code>{end: \"order\"}</code>.</li><li>Nếu mọi thứ đúng, trả <code>{}</code>. Khi cả hai ô sai, <code>start</code> đứng trước <code>end</code>.</li></ul><p><b>Ví dụ.</b> <code>validate({start: \"7\", end: \"007\"})</code> trả <code>{}</code>, vì cả hai đều là 7 và hai số bằng nhau thì được phép. <code>validate({start: \"0\", end: \"3\"})</code> trả <code>{start: \"range\"}</code>. Ở đây không có <code>order</code>, vì chỉ xét thứ tự khi cả hai số đều hợp lệ.</p><p><b>Cách chấm, mỗi ý một điểm:</b> chỉ nhận chữ số; giới hạn 1 và 99; chỉ xét thứ tự khi hai ô hợp lệ và so theo số chứ không so theo chữ; kết quả gồm đúng những ô sai. <code>Number(\"4e1\")</code> là 40, nên chỉ dùng <code>Number</code> để kiểm thì chưa đủ.</p>",
   "cho": "const cases = [[\" 02 \", \"2\"], [\"9\", \"3\"], [\"\", \"100\"], [\"4e1\", \"5\"], [\"1\", \"99\"], [\"3\", \"0\"]];",
   "viet": "// validate",
   "chay": "for (const [start, end] of cases) console.log(JSON.stringify(validate({start, end})));",
   "giai": "function validate(draft) {\n  const errors = {};\n  for (const field of [\"start\", \"end\"]) {\n    const text = draft[field].trim();\n    if (!/^\\d+$/.test(text) || Number(text) < 1 || Number(text) > 99) {\n      errors[field] = \"range\";\n    }\n  }\n  if (!errors.start && !errors.end && Number(draft.end) < Number(draft.start)) {\n    errors.end = \"order\";\n  }\n  return errors;\n}",
   "ket_qua": "{}\n{\"end\":\"order\"}\n{\"start\":\"range\",\"end\":\"range\"}\n{\"start\":\"range\"}\n{}\n{\"end\":\"range\"}",
   "rubric": [
    [
     "part1",
     "Check full decimal strings and bounds",
     "Kiểm tra toàn chuỗi số và giới hạn",
     4
    ],
    [
     "part2",
     "Compare only valid endpoints",
     "Chỉ so khi hai đầu hợp lệ",
     4
    ],
    [
     "part3",
     "Return precise field errors",
     "Trả lỗi đúng từng trường",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "Number(draft.end) < Number(draft.start)",
     "Number(draft.end) <= Number(draft.start)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Number(text) > 99",
     "Number(text) >= 100"
    ]
   ]
  }
 ]
});
