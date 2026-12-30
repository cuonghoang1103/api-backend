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
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 14,
 "tenEn": "React · Final exam",
 "tenVi": "React · Thi cuối khoá",
 "moTaEn": "Section 0 – Chapter 14. 50 multiple-choice questions",
 "moTaVi": "Mục 0 – Chương 14. 50 câu trắc nghiệm",
 "cau": [
  {
   "ch": 0,
   "nguon": "rx-0-3-js-cho-react",
   "en": "A queue display shows who is next and how many are waiting behind. What does this print?<pre><code>const [first, ...rest] = [\"A\", \"B\", \"C\"];\nconsole.log(first + rest.length);</code></pre>",
   "vi": "Bảng xếp hàng hiện ai tới lượt và còn bao nhiêu người chờ phía sau. Đoạn này in ra gì?<pre><code>const [first, ...rest] = [\"A\", \"B\", \"C\"];\nconsole.log(first + rest.length);</code></pre>",
   "pa": [
    [
     "<code>A2</code>",
     "<code>A2</code>"
    ],
    [
     "<code>A3</code>",
     "<code>A3</code>"
    ],
    [
     "<code>B2</code>",
     "<code>B2</code>"
    ],
    [
     "<code>AB,C</code>",
     "<code>AB,C</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>first</code> takes the first element, and <code>...rest</code> collects <b>what is left</b> in a new array: <code>[\"B\", \"C\"]</code>, length 2. A string plus a number is joined as text.<br>• <code>A3</code> counts the whole array. <code>rest</code> does not include the element already taken.<br>• <code>B2</code> starts counting at 1, but position 0 belongs to <code>first</code>.<br>• <code>AB,C</code> is what <code>first + rest</code> would print, with the array turned into text.<br>The same syntax removes a prop before passing on the others: <code>const { label, ...inputProps } = props</code>.",
   "gtVi": "<code>first</code> lấy phần tử đầu, còn <code>...rest</code> gom <b>phần còn lại</b> vào mảng mới: <code>[\"B\", \"C\"]</code>, độ dài 2. Chuỗi cộng số thì nối thành chữ.<br>• <code>A3</code> là đếm cả mảng. <code>rest</code> không gồm phần tử đã lấy ra.<br>• <code>B2</code> là đếm từ 1, trong khi vị trí 0 thuộc về <code>first</code>.<br>• <code>AB,C</code> là thứ <code>first + rest</code> sẽ in, khi mảng bị đổi thành chữ.<br>Cũng cú pháp này tách một prop ra trước khi truyền phần còn lại: <code>const { label, ...inputProps } = props</code>."
  },
  {
   "ch": 0,
   "nguon": "rx-0-3-js-cho-react",
   "en": "A label editor keeps the old settings for \"Undo\". What does this print?<pre><code>const data = { name: \"red\", size: 2 };\nconst next = { ...data, size: 4 };\nconsole.log(data.size, next.size);</code></pre>",
   "vi": "Trình sửa nhãn giữ lại cấu hình cũ để \"Hoàn tác\". Đoạn này in ra gì?<pre><code>const data = { name: \"red\", size: 2 };\nconst next = { ...data, size: 4 };\nconsole.log(data.size, next.size);</code></pre>",
   "pa": [
    [
     "<code>2 4</code>",
     "<code>2 4</code>"
    ],
    [
     "<code>4 4</code>",
     "<code>4 4</code>"
    ],
    [
     "<code>2 2</code>",
     "<code>2 2</code>"
    ],
    [
     "<code>4 2</code>",
     "<code>4 2</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>{ ...data }</code> copies the fields into a new object. <code>size: 4</code> comes later and replaces the copied value, only in the new object.<br>• <code>4 4</code> would be right for <code>const next = data; next.size = 4</code>, where two names mean one object.<br>• <code>2 2</code> would be right if the order were reversed: <code>{ size: 4, ...data }</code>. What is written last wins.<br>• <code>4 2</code> mixes the two objects up.<br>Undo works here because <code>data</code> was left alone. Remember that only the top level is copied; a nested object is still shared.",
   "gtVi": "<code>{ ...data }</code> chép các trường sang object mới. <code>size: 4</code> viết sau nên thay giá trị vừa chép, chỉ trong object mới.<br>• <code>4 4</code> đúng với <code>const next = data; next.size = 4</code>, khi hai tên cùng chỉ một object.<br>• <code>2 2</code> đúng nếu đảo thứ tự: <code>{ size: 4, ...data }</code>. Cái viết sau cùng thắng.<br>• <code>4 2</code> là lẫn hai object với nhau.<br>Hoàn tác chạy được vì <code>data</code> không bị đụng tới. Nhớ là chỉ tầng ngoài cùng được chép; object lồng bên trong vẫn dùng chung."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "<code>tags</code> is a list of different strings, for example <code>[\"urgent\", \"child\"]</code>. The console says that each child in a list should have a unique \"key\" prop. Which line is right?",
   "vi": "<code>tags</code> là danh sách các chuỗi khác nhau, ví dụ <code>[\"urgent\", \"child\"]</code>. Console nói mỗi phần tử trong danh sách cần prop \"key\" riêng. Dòng nào đúng?",
   "pa": [
    [
     "<code>tags.map(t =&gt; &lt;li key={t}&gt;{t}&lt;/li&gt;)</code>",
     "<code>tags.map(t =&gt; &lt;li key={t}&gt;{t}&lt;/li&gt;)</code>"
    ],
    [
     "<code>tags.map(t =&gt; &lt;li id={t}&gt;{t}&lt;/li&gt;)</code>",
     "<code>tags.map(t =&gt; &lt;li id={t}&gt;{t}&lt;/li&gt;)</code>"
    ],
    [
     "<code>tags.map(t =&gt; &lt;li key={Math.random()}&gt;{t}&lt;/li&gt;)</code>",
     "<code>tags.map(t =&gt; &lt;li key={Math.random()}&gt;{t}&lt;/li&gt;)</code>"
    ],
    [
     "<code>tags.map(t =&gt; &lt;li key=\"tag\"&gt;{t}&lt;/li&gt;)</code>",
     "<code>tags.map(t =&gt; &lt;li key=\"tag\"&gt;{t}&lt;/li&gt;)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A key must be unique among its siblings and stay the same from render to render. The strings are different, so each can be its own key.<br>• <code>id</code> is an attribute for the page. React does not use it to compare, and the warning stays.<br>• A random key silences the warning and does the greatest damage: every render throws all rows away and builds them again.<br>• One key for all is not unique. React then warns about duplicates and may drop or repeat rows.<br>If the same tag could occur twice, the string would no longer do, and you would need an ID.",
   "gtVi": "Key phải khác nhau giữa các anh em và giữ nguyên từ lần render này sang lần khác. Các chuỗi đều khác nhau nên mỗi chuỗi làm key của chính nó được.<br>• <code>id</code> là thuộc tính của trang. React không dùng nó để so, và cảnh báo vẫn còn.<br>• Key ngẫu nhiên làm im cảnh báo mà hại nhất: lần render nào cũng bỏ hết các dòng rồi dựng lại.<br>• Một key cho tất cả thì không còn riêng. React sẽ cảnh báo trùng, và có thể làm mất hoặc lặp dòng.<br>Nếu một nhãn có thể xuất hiện hai lần thì chuỗi không dùng làm key được nữa, khi đó cần ID."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "A teammate writes <code>&lt;Button className=\"wide\"&gt;Save&lt;/Button&gt;</code> and complains that the button has lost its normal look. Which class does the <code>&lt;button&gt;</code> in the page get?<pre><code>function Button(props) {\n  return &lt;button className=\"btn\" {...props} /&gt;;\n}</code></pre>",
   "vi": "Đồng đội viết <code>&lt;Button className=\"wide\"&gt;Save&lt;/Button&gt;</code> rồi kêu nút mất kiểu dáng thường ngày. Thẻ <code>&lt;button&gt;</code> trên trang nhận class nào?<pre><code>function Button(props) {\n  return &lt;button className=\"btn\" {...props} /&gt;;\n}</code></pre>",
   "pa": [
    [
     "<code>wide</code>",
     "<code>wide</code>"
    ],
    [
     "<code>btn</code>",
     "<code>btn</code>"
    ],
    [
     "<code>btn wide</code>",
     "<code>btn wide</code>"
    ],
    [
     "<code>wide btn</code>",
     "<code>wide btn</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The spread is written after <code>className=\"btn\"</code>, and <code>props</code> contains a <code>className</code> too. Later wins, so <code>btn</code> is replaced completely.<br>• <code>btn</code> would be the result if the spread came first: <code>{...props} className=\"btn\"</code>. Then the caller could change nothing.<br>• The two combinations are what one hopes for. React does not merge class names. It treats <code>className</code> like any other prop.<br>To merge, do it yourself: <code>function Button({ className = \"\", ...rest })</code> and <code>className={\"btn \" + className}</code>. The order also matters for <code>type</code>: put <code>type=\"button\"</code> <b>before</b> the spread as a default that callers may override.",
   "gtVi": "Phần trải ra viết sau <code>className=\"btn\"</code>, mà trong <code>props</code> cũng có <code>className</code>. Viết sau thì thắng, nên <code>btn</code> bị thay hẳn.<br>• <code>btn</code> là kết quả nếu trải ra trước: <code>{...props} className=\"btn\"</code>. Khi đó nơi gọi không đổi được gì.<br>• Hai cách ghép là điều ta mong. React không gộp tên class. Nó coi <code>className</code> như mọi prop khác.<br>Muốn gộp thì tự làm: <code>function Button({ className = \"\", ...rest })</code> và <code>className={\"btn \" + className}</code>. Thứ tự cũng quan trọng với <code>type</code>: đặt <code>type=\"button\"</code> <b>trước</b> phần trải ra để làm mặc định mà nơi gọi đổi được."
  },
  {
   "ch": 1,
   "nguon": "rx-1-3-danh-sach",
   "en": "A schedule shows a list per day. Doctor <code>d1</code> works on Monday and on Tuesday, so <code>key=\"d1\"</code> occurs twice on the page. Is that a problem?<pre><code>days.map(day =&gt; (\n  &lt;ul key={day.date}&gt;\n    {day.doctors.map(d =&gt; &lt;li key={d.id}&gt;{d.name}&lt;/li&gt;)}\n  &lt;/ul&gt;\n))</code></pre>",
   "vi": "Lịch trực hiện mỗi ngày một danh sách. Bác sĩ <code>d1</code> làm cả thứ Hai lẫn thứ Ba, nên <code>key=\"d1\"</code> có mặt hai lần trên trang. Như vậy có sao không?<pre><code>days.map(day =&gt; (\n  &lt;ul key={day.date}&gt;\n    {day.doctors.map(d =&gt; &lt;li key={d.id}&gt;{d.name}&lt;/li&gt;)}\n  &lt;/ul&gt;\n))</code></pre>",
   "pa": [
    [
     "No, keys only have to be unique among the children of one parent",
     "Không, key chỉ cần riêng giữa các con của cùng một cha"
    ],
    [
     "No, React adds the position to a key that was used before in the component",
     "Không, React tự thêm vị trí vào key đã được dùng trước đó trong component"
    ],
    [
     "Yes, the second <code>d1</code> takes over the state of the first one",
     "Có, <code>d1</code> thứ hai sẽ chiếm state của <code>d1</code> thứ nhất"
    ],
    [
     "Yes, keys have to be unique within the whole component",
     "Có, key phải riêng trong toàn bộ component"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React compares the children of one element with the previous children of the <b>same</b> element. Monday's <code>&lt;ul&gt;</code> and Tuesday's are separate, so the two rows never meet.<br>• \"React adds the position\" ends in the right result for the wrong reason: React changes no keys. Two equal keys in <b>one</b> list cause a warning and lost rows.<br>• State belongs to the place in the tree plus the key. Different parents mean different places.<br>• Many confuse keys with <code>id</code> attributes. Those really must be unique in the whole document.<br>If the schedule became one flat list, <code>d1</code> would be there twice among siblings. Then combine: <code>key={day.date + \"-\" + d.id}</code>.",
   "gtVi": "React so các con của một phần tử với các con trước đó của <b>chính</b> phần tử ấy. <code>&lt;ul&gt;</code> của thứ Hai và của thứ Ba tách nhau, nên hai dòng này không bao giờ gặp nhau.<br>• \"React tự thêm vị trí\" đúng kết quả mà sai lý do: React không sửa key nào cả. Hai key giống nhau trong <b>một</b> danh sách gây cảnh báo và mất dòng.<br>• State thuộc về chỗ đứng trong cây cộng với key. Khác cha là khác chỗ.<br>• Nhiều người lẫn key với thuộc tính <code>id</code>. Cái đó thì đúng là phải riêng trong cả tài liệu.<br>Nếu lịch trực trở thành một danh sách phẳng, <code>d1</code> sẽ có hai lần giữa các anh em. Khi đó hãy ghép: <code>key={day.date + \"-\" + d.id}</code>."
  },
  {
   "ch": 1,
   "nguon": "rx-1-4-chia-nho",
   "en": "<code>StatCard</code> contains the fixed heading \"Today\". The dashboard now needs a second card, \"This week\", and next month perhaps a third. Which change to <code>StatCard</code> is made once and then never again?",
   "vi": "<code>StatCard</code> chứa sẵn tiêu đề cố định \"Hôm nay\". Trang tổng quan giờ cần thẻ thứ hai, \"Tuần này\", và tháng sau có thể thêm thẻ thứ ba. Cách sửa <code>StatCard</code> nào chỉ làm một lần rồi thôi?",
   "pa": [
    [
     "Take the heading as a prop: <code>&lt;StatCard title=\"This week\" /&gt;</code>",
     "Nhận tiêu đề qua prop: <code>&lt;StatCard title=\"This week\" /&gt;</code>"
    ],
    [
     "Take a number and look the heading up: <code>&lt;StatCard variant={2} /&gt;</code>",
     "Nhận một con số rồi tra tiêu đề: <code>&lt;StatCard variant={2} /&gt;</code>"
    ],
    [
     "Read the heading from a variable that the page sets beforehand",
     "Đọc tiêu đề từ một biến mà trang đặt trước đó"
    ],
    [
     "Copy the file to <code>StatCardWeek</code> and change the heading there",
     "Chép tệp thành <code>StatCardWeek</code> rồi sửa tiêu đề trong đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "What differs from card to card comes in from outside. With <code>title</code> as a prop the card does not know which headings exist, so a new one needs no change in it.<br>• With <code>variant</code> the card has to contain the list of all headings, and each new card means editing it again.<br>• A shared variable has one value. When React renders both cards, both may show the last one, and nobody sees from the JSX where it comes from.<br>• A copy is quick today. In a month one of them gets a bug fix and the other does not.<br>Signs that a prop is missing: <code>if (page === \"...\")</code> inside a component, or two files that differ in one line.",
   "gtVi": "Cái gì khác nhau giữa các thẻ thì đưa từ ngoài vào. Có prop <code>title</code> thì thẻ không cần biết có những tiêu đề nào, nên thêm tiêu đề mới không phải sửa nó.<br>• Với <code>variant</code>, thẻ phải chứa danh sách mọi tiêu đề, và mỗi thẻ mới lại phải sửa nó.<br>• Biến dùng chung chỉ có một giá trị. Khi React render hai thẻ, có thể cả hai hiện giá trị cuối, và nhìn JSX không ai biết nó từ đâu ra.<br>• Chép tệp thì hôm nay nhanh. Tháng sau một bản được vá lỗi còn bản kia thì không.<br>Dấu hiệu thiếu prop: có <code>if (page === \"...\")</code> trong component, hoặc hai tệp chỉ khác nhau một dòng."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "<code>n</code> is 3. What is shown after one click?<pre><code>function onClick() {\n  setN(n + 1);\n  setN(v =&gt; v * 2);\n}</code></pre>",
   "vi": "<code>n</code> đang là 3. Sau một lần bấm thì hiện ra mấy?<pre><code>function onClick() {\n  setN(n + 1);\n  setN(v =&gt; v * 2);\n}</code></pre>",
   "pa": [
    [
     "<code>8</code>",
     "<code>8</code>"
    ],
    [
     "<code>6</code>",
     "<code>6</code>"
    ],
    [
     "<code>4</code>",
     "<code>4</code>"
    ],
    [
     "<code>7</code>",
     "<code>7</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "React puts both updates into a queue and works through them in order. The first is the finished value 4, since <code>n</code> is 3 in this render. The second is a function and receives the result so far: 4 × 2 = 8.<br>• <code>6</code> assumes that the function sees the old <code>n</code>. It receives the value from the queue, not the one from the render.<br>• <code>4</code> assumes that only the first call counts, or that one call per click is allowed.<br>• <code>7</code> is the reverse order, 3 × 2 + 1.<br>Swap the two lines and think again: <code>setN(v =&gt; v * 2)</code> gives 6, then <code>setN(n + 1)</code> replaces it with 4. A plain value overwrites everything before it.",
   "gtVi": "React cho cả hai cập nhật vào hàng đợi rồi xử lý theo thứ tự. Cái đầu là giá trị có sẵn 4, vì trong lần render này <code>n</code> là 3. Cái sau là hàm và nhận kết quả tới lúc đó: 4 × 2 = 8.<br>• <code>6</code> là tưởng hàm nhìn thấy <code>n</code> cũ. Nó nhận giá trị trong hàng đợi, không phải giá trị của lần render.<br>• <code>4</code> là tưởng chỉ lời gọi đầu được tính, hoặc mỗi lần bấm chỉ được gọi một lần.<br>• <code>7</code> là thứ tự ngược lại, 3 × 2 + 1.<br>Thử đổi chỗ hai dòng rồi nghĩ lại: <code>setN(v =&gt; v * 2)</code> cho 6, sau đó <code>setN(n + 1)</code> thay bằng 4. Giá trị thường thì ghi đè mọi thứ trước nó."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "Row 5 is highlighted (<code>activeId</code> is 5). The user clicks the bin icon in row 8. Which appointment is removed?<pre><code>// Row\n&lt;button onClick={() =&gt; onRemove(item.id)}&gt;…&lt;/button&gt;\n\n// parent\n&lt;Row item={item} onRemove={() =&gt; remove(activeId)} /&gt;</code></pre>",
   "vi": "Dòng 5 đang được tô sáng (<code>activeId</code> là 5). Người dùng bấm biểu tượng thùng rác ở dòng 8. Lịch hẹn nào bị xoá?<pre><code>// Row\n&lt;button onClick={() =&gt; onRemove(item.id)}&gt;…&lt;/button&gt;\n\n// parent\n&lt;Row item={item} onRemove={() =&gt; remove(activeId)} /&gt;</code></pre>",
   "pa": [
    [
     "Number 5, as the parent ignores the ID it receives",
     "Số 5, vì component cha bỏ qua ID nó nhận được"
    ],
    [
     "Number 8, as the row passes on its own ID to the parent",
     "Số 8, vì dòng đó truyền ID của chính nó lên cho cha"
    ],
    [
     "Both, as each component removes one appointment",
     "Cả hai, vì mỗi component xoá một lịch"
    ],
    [
     "Neither, as the function takes no parameter",
     "Không lịch nào, vì hàm không nhận tham số"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The row does call <code>onRemove(8)</code>. But the parent's arrow function has no parameter, so JavaScript drops the 8 without a word, and <code>remove(5)</code> runs.<br>• The row does its part correctly. What happens with the ID is decided by the function it was given.<br>• There is one call to <code>remove</code>.<br>• In JavaScript, extra arguments are allowed. Only TypeScript could complain, and it does not either: a function with fewer parameters fits.<br>Write <code>onRemove={remove}</code> or <code>onRemove={id =&gt; remove(id)}</code>. While testing, always choose a row that is <b>not</b> selected. Otherwise this bug stays invisible.",
   "gtVi": "Dòng 8 có gọi <code>onRemove(8)</code>. Nhưng hàm mũi tên của cha không có tham số, nên JavaScript lặng lẽ bỏ số 8, và <code>remove(5)</code> chạy.<br>• Dòng làm đúng phần của nó. ID được dùng ra sao là do hàm nó nhận được quyết định.<br>• Chỉ có một lời gọi <code>remove</code>.<br>• JavaScript cho phép thừa đối số. Chỉ TypeScript mới có thể phàn nàn, mà nó cũng không: hàm ít tham số hơn vẫn hợp kiểu.<br>Hãy viết <code>onRemove={remove}</code> hoặc <code>onRemove={id =&gt; remove(id)}</code>. Khi thử, luôn chọn một dòng <b>không</b> được tô sáng. Không thì lỗi này không lộ ra."
  },
  {
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "en": "Rows are filtered before they are shown. What does this print?<pre><code>const rows = [{ id: 1 }, { id: 2 }];\nconst next = rows.filter(r =&gt; r.id !== 1);\nconsole.log(rows.length, next[0] === rows[1]);</code></pre>",
   "vi": "Các dòng được lọc trước khi hiện. Đoạn này in ra gì?<pre><code>const rows = [{ id: 1 }, { id: 2 }];\nconst next = rows.filter(r =&gt; r.id !== 1);\nconsole.log(rows.length, next[0] === rows[1]);</code></pre>",
   "pa": [
    [
     "<code>2 true</code>",
     "<code>2 true</code>"
    ],
    [
     "<code>2 false</code>",
     "<code>2 false</code>"
    ],
    [
     "<code>1 true</code>",
     "<code>1 true</code>"
    ],
    [
     "<code>1 false</code>",
     "<code>1 false</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>filter</code> returns a new array and leaves <code>rows</code> alone, hence 2. The objects are not copied: <code>next[0]</code> and <code>rows[1]</code> are the same object, hence <code>true</code>.<br>• <code>2 false</code> expects a deep copy. Neither <code>filter</code> nor <code>map</code>, <code>slice</code> or the spread makes one.<br>• The two answers with 1 confuse <code>filter</code> with <code>splice</code>, which removes from the original.<br>For React this is ideal. The new array says \"something changed\", and the unchanged objects let <code>memo</code> skip their rows. The other side of the coin: <code>next[0].done = true</code> also changes <code>rows[1]</code>.",
   "gtVi": "<code>filter</code> trả về mảng mới và để yên <code>rows</code>, nên là 2. Các object thì không được chép: <code>next[0]</code> và <code>rows[1]</code> là cùng một object, nên là <code>true</code>.<br>• <code>2 false</code> là chờ một bản chép sâu. Cả <code>filter</code> lẫn <code>map</code>, <code>slice</code> hay dấu ba chấm đều không làm vậy.<br>• Hai phương án có số 1 là lẫn <code>filter</code> với <code>splice</code>, hàm xoá ngay trên mảng gốc.<br>Với React thế này là lý tưởng. Mảng mới báo \"có gì đó đổi\", còn object giữ nguyên cho phép <code>memo</code> bỏ qua dòng của chúng. Mặt trái: <code>next[0].done = true</code> cũng đổi luôn <code>rows[1]</code>."
  },
  {
   "ch": 2,
   "nguon": "rx-2-4-dat-state",
   "en": "The cart page of the clinic's shop starts with four lines of state. Three of them can go. Which one has to stay?",
   "vi": "Trang giỏ hàng của quầy thuốc mở đầu bằng bốn dòng state. Ba dòng bỏ được. Dòng nào phải giữ?",
   "pa": [
    [
     "<code>const [items, setItems] = useState([]); // { id, price, qty }</code>",
     "<code>const [items, setItems] = useState([]); // { id, price, qty }</code>"
    ],
    [
     "<code>const [subtotal, setSubtotal] = useState(0); // sum of price * qty</code>",
     "<code>const [subtotal, setSubtotal] = useState(0); // sum of price * qty</code>"
    ],
    [
     "<code>const [itemCount, setItemCount] = useState(0); // sum of qty</code>",
     "<code>const [itemCount, setItemCount] = useState(0); // sum of qty</code>"
    ],
    [
     "<code>const [isEmpty, setIsEmpty] = useState(true);</code>",
     "<code>const [isEmpty, setIsEmpty] = useState(true);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prices and quantities cannot be worked out from anything else on the page. The other three can be worked out from them, in one line each.<br>• <code>items.reduce((s, i) =&gt; s + i.price * i.qty, 0)</code> is the subtotal.<br>• <code>items.reduce((s, i) =&gt; s + i.qty, 0)</code> is the count.<br>• <code>items.length === 0</code> tells you whether the cart is empty.<br>With four states, every \"add\", \"remove\" and \"change quantity\" has to call four setters in agreement. Look for the smallest set of facts from which everything else follows. This is a frequent interview exercise: you are given a screen and asked what the state is.",
   "gtVi": "Giá và số lượng không suy ra được từ thứ gì khác trên trang. Ba cái kia thì suy ra được từ chúng, mỗi cái một dòng.<br>• <code>items.reduce((s, i) =&gt; s + i.price * i.qty, 0)</code> là tổng tiền.<br>• <code>items.reduce((s, i) =&gt; s + i.qty, 0)</code> là số món.<br>• <code>items.length === 0</code> cho biết giỏ có trống không.<br>Có bốn state thì mỗi lần \"thêm\", \"bỏ\", \"đổi số lượng\" phải gọi bốn setter cho khớp nhau. Hãy tìm bộ dữ kiện nhỏ nhất mà mọi thứ khác suy ra được. Đây là bài phỏng vấn hay gặp: đưa một màn hình rồi hỏi state gồm những gì."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "Patients cannot type \"Van An\" into the name field: the space vanishes at once and they get \"VanAn\". The name should still be saved without spaces at the ends. What do you change?<pre><code>&lt;input value={name} onChange={e =&gt; setName(e.target.value.trim())} /&gt;</code></pre>",
   "vi": "Bệnh nhân không gõ được \"Van An\" vào ô tên: dấu cách biến mất ngay và ra \"VanAn\". Tên lưu xuống vẫn phải không có dấu cách ở hai đầu. Bạn sửa gì?<pre><code>&lt;input value={name} onChange={e =&gt; setName(e.target.value.trim())} /&gt;</code></pre>",
   "pa": [
    [
     "Keep the text as typed, and call <code>trim()</code> when submitting",
     "Giữ nguyên chữ đã gõ, và gọi <code>trim()</code> lúc gửi"
    ],
    [
     "Use <code>trimEnd()</code>, as only the last space is the problem",
     "Dùng <code>trimEnd()</code>, vì chỉ dấu cách cuối gây chuyện"
    ],
    [
     "Store the text as typed, and show <code>value={name.trim()}</code>",
     "Lưu nguyên chữ đã gõ, và hiện <code>value={name.trim()}</code>"
    ],
    [
     "Use <code>defaultValue</code>, and keep <code>trim()</code> in <code>onChange</code>",
     "Dùng <code>defaultValue</code>, và giữ <code>trim()</code> trong <code>onChange</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "At the moment the user presses the space bar, the space <b>is</b> at the end: \"Van \". Trimming takes it away before the next letter arrives. Clean the value when it is finished, not while it is being written.<br>• <code>trimEnd()</code> removes precisely this space.<br>• With <code>value={name.trim()}</code> the state is right, yet the field shows \"Van\". The next letter is added to what is displayed, and the result is \"VanA\".<br>• <code>defaultValue</code> makes typing work, since the field manages itself. But then the state has no more influence on it: a \"Clear\" button would do nothing.<br>In general: normalising while typing (upper case, digits only, phone numbers) needs care, because the user is in the middle of something.",
   "gtVi": "Ngay lúc người dùng bấm phím cách, dấu cách <b>đang</b> ở cuối: \"Van \". Cắt đi là nó mất trước khi chữ kế tiếp tới. Hãy làm sạch khi giá trị đã xong, đừng làm lúc đang viết.<br>• <code>trimEnd()</code> xoá đúng dấu cách này.<br>• Với <code>value={name.trim()}</code> thì state đúng, nhưng ô hiện \"Van\". Chữ kế tiếp nối vào phần đang hiện, thành ra \"VanA\".<br>• <code>defaultValue</code> thì gõ được, vì ô tự quản lý. Nhưng khi đó state không còn điều khiển được nó: nút \"Xoá\" sẽ không làm gì.<br>Nói chung, chuẩn hoá trong lúc gõ (viết hoa, chỉ nhận số, số điện thoại) phải cẩn thận, vì người dùng đang làm dở."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "Nobody can enter a weight of 62.5: after \"62.\" the dot disappears. The field is <code>type=\"text\"</code> with <code>inputMode=\"decimal\"</code>. What should the state contain while the user is typing?<pre><code>&lt;input value={weight} onChange={e =&gt; setWeight(Number(e.target.value))} /&gt;</code></pre>",
   "vi": "Không ai nhập được cân nặng 62.5: gõ tới \"62.\" thì dấu chấm biến mất. Ô này là <code>type=\"text\"</code> với <code>inputMode=\"decimal\"</code>. Trong lúc người dùng gõ, state nên chứa gì?<pre><code>&lt;input value={weight} onChange={e =&gt; setWeight(Number(e.target.value))} /&gt;</code></pre>",
   "pa": [
    [
     "The text <code>\"62.\"</code>, which the schema converts on submit",
     "Chữ <code>\"62.\"</code>, để schema đổi sang số lúc gửi"
    ],
    [
     "The number, but converted with <code>parseFloat</code>",
     "Con số, nhưng đổi bằng <code>parseFloat</code>"
    ],
    [
     "The number, and <code>\"\"</code> when the result is <code>NaN</code>",
     "Con số, và <code>\"\"</code> khi kết quả là <code>NaN</code>"
    ],
    [
     "The number, and a flag that a dot was typed",
     "Con số, và một cờ cho biết đã gõ dấu chấm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Number(\"62.\")</code> is 62, and React writes 62 back into the field. A half-typed number is not a number yet, so keep it as the text it is.<br>• <code>parseFloat(\"62.\")</code> is 62 too. In addition it turns \"62kg\" into 62 without complaint.<br>• Handling <code>NaN</code> helps with \"abc\". Here the result is a perfectly good number, only a different text.<br>• A flag deals with the dot, then come \"-\", \"1e\" and \"0.0\". You would be rebuilding the text piece by piece.<br>This is why Zod schemas have an input and an output type: <code>z.coerce.number()</code> accepts the text and returns the number. In Vietnam also accept the comma: <code>\"62,5\".replace(\",\", \".\")</code> before converting.",
   "gtVi": "<code>Number(\"62.\")</code> là 62, và React ghi 62 trở lại ô. Số gõ dở thì chưa phải là số, nên cứ giữ nó dưới dạng chữ.<br>• <code>parseFloat(\"62.\")</code> cũng là 62. Nó còn biến \"62kg\" thành 62 mà không kêu ca gì.<br>• Xử lý <code>NaN</code> có ích với \"abc\". Ở đây kết quả là một số hoàn toàn hợp lệ, chỉ là chữ khác đi.<br>• Cờ thì lo được dấu chấm, sau đó tới \"-\", \"1e\" rồi \"0.0\". Bạn sẽ phải dựng lại đoạn chữ từng mảnh một.<br>Vì vậy schema Zod có kiểu vào và kiểu ra: <code>z.coerce.number()</code> nhận chữ và trả về số. Ở Việt Nam nên nhận cả dấu phẩy: <code>\"62,5\".replace(\",\", \".\")</code> trước khi đổi."
  },
  {
   "ch": 3,
   "nguon": "rx-3-3-loi",
   "en": "The user sends the username \"an\". While waiting they change it to \"anna\". Then the answer arrives: \"already taken\". The message now stands under \"anna\", which is free. How do you prevent that and still allow editing?",
   "vi": "Người dùng gửi tên đăng nhập \"an\". Trong lúc chờ, họ đổi thành \"anna\". Rồi câu trả lời về: \"đã có người dùng\". Thông báo giờ nằm dưới \"anna\", một tên còn trống. Làm sao tránh mà vẫn cho sửa?",
   "pa": [
    [
     "Store the error with the value sent, and show it only if both match",
     "Lưu lỗi kèm giá trị đã gửi, và chỉ hiện khi trùng với ô"
    ],
    [
     "Remove the error in <code>onChange</code>, so that typing always clears it",
     "Xoá lỗi trong <code>onChange</code>, để cứ gõ là lỗi mất"
    ],
    [
     "Put the field back to \"an\", so that the message fits the content",
     "Đưa ô về \"an\" để thông báo khớp với nội dung"
    ],
    [
     "Show the error for three seconds, then remove it automatically",
     "Hiện lỗi ba giây rồi tự gỡ đi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The answer is about \"an\", not about whatever happens to be in the field now. Store <code>{ value: \"an\", message }</code> and render it while <code>error?.value === username</code>. If the user goes back to \"an\", the message is there again, and rightly so.<br>• Clearing on input is a good habit, but here the typing happened <b>before</b> the error arrived. Nothing clears it afterwards.<br>• Putting \"an\" back deletes what the user has just written.<br>• For three seconds the message is still wrong, and people who read slowly miss the real ones.<br>The idea is the same as with search results that come back in the wrong order: an answer is only worth something together with its question.",
   "gtVi": "Câu trả lời nói về \"an\", không nói về thứ đang tình cờ nằm trong ô. Hãy lưu <code>{ value: \"an\", message }</code> và chỉ hiện khi <code>error?.value === username</code>. Người dùng quay lại \"an\" thì thông báo hiện lại, và như vậy là đúng.<br>• Xoá lỗi khi gõ là thói quen tốt, nhưng ở đây việc gõ xảy ra <b>trước</b> khi lỗi về. Sau đó không còn gì xoá nó.<br>• Đưa ô về \"an\" là xoá mất thứ người dùng vừa viết.<br>• Trong ba giây đó thông báo vẫn sai, còn người đọc chậm thì lỡ mất những thông báo đúng.<br>Ý này giống với kết quả tìm kiếm về sai thứ tự: câu trả lời chỉ có giá trị khi đi cùng câu hỏi của nó."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "Every switch between sound on and off cuts the chat connection for a second. What is the right change?<pre><code>useEffect(() =&gt; {\n  const chat = connect(roomId);\n  const audio = openAudio(soundOn);\n  return () =&gt; { chat.close(); audio.close(); };\n}, [roomId, soundOn]);</code></pre>",
   "vi": "Mỗi lần bật tắt âm thanh, kết nối chat đứt một giây. Sửa thế nào cho đúng?<pre><code>useEffect(() =&gt; {\n  const chat = connect(roomId);\n  const audio = openAudio(soundOn);\n  return () =&gt; { chat.close(); audio.close(); };\n}, [roomId, soundOn]);</code></pre>",
   "pa": [
    [
     "Two effects, one with <code>[roomId]</code> and one with <code>[soundOn]</code>",
     "Hai effect, một cái <code>[roomId]</code> và một cái <code>[soundOn]</code>"
    ],
    [
     "One effect with <code>[roomId]</code>, as the room is what matters",
     "Một effect với <code>[roomId]</code>, vì phòng mới là thứ quan trọng"
    ],
    [
     "One effect without cleanup, so that nothing gets closed",
     "Một effect không dọn dẹp, để không có gì bị đóng"
    ],
    [
     "One effect with <code>[{ roomId, soundOn }]</code> as its dependency",
     "Một effect với phần phụ thuộc là <code>[{ roomId, soundOn }]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "An effect starts and stops as a whole. If two things are to start and stop at different times, they need two effects, each with its own cleanup and its own list.<br>• With <code>[roomId]</code> alone the connection is calm, but switching the sound does nothing until the next change of room.<br>• Without cleanup nothing is interrupted, and each click adds one more connection and one more audio channel.<br>• The object is new on every render, so both would restart all the time.<br>Split effects by what they connect to, not by when they happen to run. A good test is a sentence: \"This effect keeps X in step with Y.\" If you need an \"and\", make two.",
   "gtVi": "Một effect bắt đầu và dừng nguyên khối. Hai việc cần bắt đầu và dừng vào lúc khác nhau thì cần hai effect, mỗi cái có phần dọn dẹp và danh sách riêng.<br>• Chỉ <code>[roomId]</code> thì kết nối yên ổn, nhưng bật tắt âm thanh không có tác dụng tới khi đổi phòng.<br>• Không dọn dẹp thì không có gì bị ngắt, và mỗi lần bấm là thêm một kết nối cùng một kênh âm thanh.<br>• Object đó mới ở mọi lần render, nên cả hai khởi động lại liên tục.<br>Hãy tách effect theo thứ nó kết nối tới, đừng tách theo lúc nó tình cờ chạy. Cách thử hay là đặt câu: \"Effect này giữ X khớp với Y.\" Phải dùng chữ \"và\" thì làm thành hai."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "The user clicks Export once and gets one file. Then they change a filter and a second file is downloaded without a click. What is the best fix?<pre><code>const [exporting, setExporting] = useState(false);\nuseEffect(() =&gt; {\n  if (exporting) exportReport(filters);\n}, [exporting, filters]);\n\n&lt;button onClick={() =&gt; setExporting(true)}&gt;Export&lt;/button&gt;</code></pre>",
   "vi": "Người dùng bấm Xuất một lần và nhận một tệp. Sau đó họ đổi bộ lọc thì tệp thứ hai tự tải xuống dù không bấm. Cách sửa nào tốt nhất?<pre><code>const [exporting, setExporting] = useState(false);\nuseEffect(() =&gt; {\n  if (exporting) exportReport(filters);\n}, [exporting, filters]);\n\n&lt;button onClick={() =&gt; setExporting(true)}&gt;Export&lt;/button&gt;</code></pre>",
   "pa": [
    [
     "Call <code>exportReport(filters)</code> directly in the click handler",
     "Gọi thẳng <code>exportReport(filters)</code> trong hàm xử lý bấm"
    ],
    [
     "Take <code>filters</code> out of the dependencies and mute the lint rule",
     "Bỏ <code>filters</code> khỏi mảng phụ thuộc và tắt luật lint"
    ],
    [
     "Set <code>exporting</code> back to <code>false</code> at the end of the effect",
     "Đặt <code>exporting</code> về <code>false</code> ở cuối effect"
    ],
    [
     "Remember in a ref that this report was exported already",
     "Ghi vào ref rằng báo cáo này đã xuất rồi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The export happens because of a click, so it belongs into the click. State, effect and dependencies disappear, and with them the bug.<br>• Without <code>filters</code> there is no second file. But the flag stays <code>true</code>, so the second click on Export does nothing.<br>• Resetting works in simple cases. It still needs an extra render, and in development Strict Mode can start the export twice when the component mounts with the flag set.<br>• With the ref the user cannot export the same report again even if they want to.<br>Look for this pattern in reviews: a boolean that is set only to trigger an effect. It is nearly always a function call in disguise.",
   "gtVi": "Việc xuất xảy ra vì có cú bấm, nên nó thuộc về cú bấm. State, effect và mảng phụ thuộc biến mất, lỗi cũng theo đó mà hết.<br>• Bỏ <code>filters</code> thì không có tệp thứ hai. Nhưng cờ vẫn là <code>true</code>, nên bấm Xuất lần hai không có gì xảy ra.<br>• Đặt lại cờ thì chạy được trong ca đơn giản. Nó vẫn tốn thêm một lần render, và khi phát triển, Strict Mode có thể xuất hai lần nếu component được gắn vào lúc cờ đang bật.<br>• Có ref thì người dùng muốn xuất lại đúng báo cáo đó cũng không được.<br>Khi duyệt mã hãy để ý mẫu này: một boolean được đặt chỉ để kích hoạt effect. Gần như luôn luôn đó là một lời gọi hàm trá hình."
  },
  {
   "ch": 4,
   "nguon": "rx-4-4-custom-hook",
   "en": "The caller writes <code>const stop = usePolling(load)</code> and later <code>stop()</code>. This fails with \"stop is not a function\". Why?<pre><code>function usePolling(load) {\n  useEffect(() =&gt; {\n    const id = setInterval(load, 5000);\n    return () =&gt; clearInterval(id);\n  }, [load]);\n}</code></pre>",
   "vi": "Nơi gọi viết <code>const stop = usePolling(load)</code> rồi về sau gọi <code>stop()</code>. Báo lỗi \"stop is not a function\". Vì sao?<pre><code>function usePolling(load) {\n  useEffect(() =&gt; {\n    const id = setInterval(load, 5000);\n    return () =&gt; clearInterval(id);\n  }, [load]);\n}</code></pre>",
   "pa": [
    [
     "The function goes to React, and the hook itself returns nothing",
     "Hàm đó được trả cho React, còn bản thân hook không trả về gì"
    ],
    [
     "The function is ready only after the first interval of 5 seconds",
     "Hàm đó chỉ có sau chu kỳ 5 giây đầu tiên"
    ],
    [
     "A hook may return only values and JSX, but never a function",
     "Hook chỉ được trả về giá trị và JSX, không được trả về hàm"
    ],
    [
     "React has already called the function, so it is empty by now",
     "React đã gọi hàm đó rồi, nên giờ nó rỗng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "There are two functions here. The inner <code>return</code> ends the function you handed to <code>useEffect</code>, and React keeps the result as the cleanup. <code>usePolling</code> has no <code>return</code> of its own, so the caller gets <code>undefined</code>.<br>• No amount of waiting helps. The value is <code>undefined</code> for good.<br>• Hooks may return anything. <code>useState</code> returns a function in second place.<br>• A function is not used up by a call.<br>If the caller should be able to stop, keep the ID in a ref: <code>const stop = () =&gt; clearInterval(ref.current);</code> and <code>return stop;</code> at the end of the hook. The cleanup remains for the case that the component is removed.",
   "gtVi": "Ở đây có hai hàm. <code>return</code> bên trong kết thúc hàm bạn đưa cho <code>useEffect</code>, và React giữ kết quả đó làm hàm dọn dẹp. <code>usePolling</code> không có <code>return</code> của riêng nó, nên nơi gọi nhận <code>undefined</code>.<br>• Chờ bao lâu cũng vô ích. Giá trị là <code>undefined</code> mãi mãi.<br>• Hook trả về gì cũng được. <code>useState</code> trả về một hàm ở vị trí thứ hai.<br>• Hàm không bị \"dùng hết\" sau một lần gọi.<br>Muốn nơi gọi dừng được thì giữ ID trong ref: <code>const stop = () =&gt; clearInterval(ref.current);</code> và <code>return stop;</code> ở cuối hook. Phần dọn dẹp vẫn giữ cho trường hợp component bị gỡ."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "A stock counter is tested with a list of actions and without React. What does this print?<pre><code>const start = { count: 2 };\nconst reducer = (state, n) =&gt; ({ ...state, count: state.count + n });\nconst end = [3, -1].reduce(reducer, start);\nconsole.log(start.count, end.count);</code></pre>",
   "vi": "Bộ đếm tồn kho được thử bằng một danh sách action, không cần React. Đoạn này in ra gì?<pre><code>const start = { count: 2 };\nconst reducer = (state, n) =&gt; ({ ...state, count: state.count + n });\nconst end = [3, -1].reduce(reducer, start);\nconsole.log(start.count, end.count);</code></pre>",
   "pa": [
    [
     "<code>2 4</code>",
     "<code>2 4</code>"
    ],
    [
     "<code>4 4</code>",
     "<code>4 4</code>"
    ],
    [
     "<code>2 1</code>",
     "<code>2 1</code>"
    ],
    [
     "<code>2 2</code>",
     "<code>2 2</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>reduce</code> passes the result of one step on to the next: 2 + 3 = 5, then 5 − 1 = 4. Each step creates a new object, so <code>start</code> still has 2.<br>• <code>4 4</code> would mean that <code>start</code> is changed. That happens with <code>state.count += n; return state;</code>.<br>• <code>2 1</code> applies the last action to the starting value and forgets the first.<br>• <code>2 2</code> applies none, or thinks that +3 and −1 cancel out.<br>This is how you test a <code>useReducer</code> reducer: a list of actions, one expected end state, no rendering. The name of the hook comes from this very method.",
   "gtVi": "<code>reduce</code> đưa kết quả của bước này cho bước sau: 2 + 3 = 5, rồi 5 − 1 = 4. Mỗi bước tạo object mới, nên <code>start</code> vẫn là 2.<br>• <code>4 4</code> nghĩa là <code>start</code> bị sửa. Chuyện đó xảy ra với <code>state.count += n; return state;</code>.<br>• <code>2 1</code> là áp action cuối vào giá trị ban đầu rồi quên action đầu.<br>• <code>2 2</code> là không áp cái nào, hoặc tưởng +3 và −1 triệt tiêu nhau.<br>Kiểm reducer của <code>useReducer</code> đúng như thế này: một danh sách action, một state cuối mong đợi, không cần render. Tên của hook cũng lấy từ chính hàm này."
  },
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "The value of <code>SaveContext</code> is a function that always does the same. Still, all 40 consumers render whenever <code>Page</code> renders for some unrelated reason. Which line stops that?<pre><code>function Page({ id, children }) {\n  return &lt;SaveContext value={() =&gt; save(id)}&gt;{children}&lt;/SaveContext&gt;;\n}</code></pre>",
   "vi": "Giá trị của <code>SaveContext</code> là một hàm lúc nào cũng làm cùng một việc. Vậy mà cả 40 nơi đọc đều render mỗi khi <code>Page</code> render vì lý do không liên quan. Dòng nào chặn được?<pre><code>function Page({ id, children }) {\n  return &lt;SaveContext value={() =&gt; save(id)}&gt;{children}&lt;/SaveContext&gt;;\n}</code></pre>",
   "pa": [
    [
     "<code>const onSave = useCallback(() =&gt; save(id), [id]);</code>",
     "<code>const onSave = useCallback(() =&gt; save(id), [id]);</code>"
    ],
    [
     "<code>const onSave = useCallback(() =&gt; save(id));</code>",
     "<code>const onSave = useCallback(() =&gt; save(id));</code>"
    ],
    [
     "<code>const onSave = useRef(() =&gt; save(id));</code>",
     "<code>const onSave = useRef(() =&gt; save(id));</code>"
    ],
    [
     "<code>const onSave = useMemo(() =&gt; save(id), [id]);</code>",
     "<code>const onSave = useMemo(() =&gt; save(id), [id]);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "(In each case <code>onSave</code> is then used as the value.) React compares context values with <code>Object.is</code>. An arrow function in the JSX is a new object every time, whatever it does. <code>useCallback</code> returns the same function until <code>id</code> changes.<br>• Without a dependency list, <code>useCallback</code> returns a new function on every render. That is easily overlooked, because nothing complains.<br>• <code>useRef</code> returns a stable box, but the consumers would get the box, not the function. And <code>.current</code> would save the first <code>id</code> for ever.<br>• <code>useMemo</code> <b>calls</b> its function, so it would save while rendering and hand over the result. <code>useMemo(() =&gt; () =&gt; save(id), [id])</code> would be right.<br>Because <code>children</code> comes from outside, it is not rendered again. That is why the context value is the only cause left here.",
   "gtVi": "(Ở mỗi phương án, <code>onSave</code> sau đó được dùng làm giá trị.) React so giá trị context bằng <code>Object.is</code>. Hàm mũi tên viết trong JSX lần nào cũng là đối tượng mới, dù làm việc gì. <code>useCallback</code> trả về cùng một hàm cho tới khi <code>id</code> đổi.<br>• Thiếu mảng phụ thuộc thì <code>useCallback</code> trả hàm mới ở mọi lần render. Chỗ này dễ sót vì không có gì báo.<br>• <code>useRef</code> trả về một cái hộp ổn định, nhưng nơi đọc nhận cái hộp chứ không phải hàm. Và <code>.current</code> sẽ mãi lưu <code>id</code> đầu tiên.<br>• <code>useMemo</code> <b>gọi</b> luôn hàm của nó, tức là lưu ngay trong lúc render rồi đưa ra kết quả. <code>useMemo(() =&gt; () =&gt; save(id), [id])</code> mới đúng.<br>Vì <code>children</code> từ ngoài đưa vào nên nó không bị render lại. Do đó ở đây chỉ còn giá trị context là nguyên nhân."
  },
  {
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "en": "The URL holds two filters called <code>tag</code>. The user picks a new one. What does this print?<pre><code>const p = new URLSearchParams(\"tag=red&amp;tag=sky\");\np.set(\"tag\", \"emerald\");\nconsole.log(p.getAll(\"tag\").join(\",\") + \"/\" + p.has(\"tag\"));</code></pre>",
   "vi": "URL đang có hai bộ lọc cùng tên <code>tag</code>. Người dùng chọn một nhãn mới. Đoạn này in ra gì?<pre><code>const p = new URLSearchParams(\"tag=red&amp;tag=sky\");\np.set(\"tag\", \"emerald\");\nconsole.log(p.getAll(\"tag\").join(\",\") + \"/\" + p.has(\"tag\"));</code></pre>",
   "pa": [
    [
     "<code>emerald/true</code>",
     "<code>emerald/true</code>"
    ],
    [
     "<code>emerald,sky/true</code>",
     "<code>emerald,sky/true</code>"
    ],
    [
     "<code>red,sky,emerald/true</code>",
     "<code>red,sky,emerald/true</code>"
    ],
    [
     "<code>red,sky/true</code>",
     "<code>red,sky/true</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>set</code> means \"from now on there is exactly this one\": it changes the first <code>tag</code> and deletes all the others.<br>• <code>emerald,sky</code> would replace only the first and keep the second.<br>• <code>red,sky,emerald</code> is the result of <code>append</code>, which adds an entry.<br>• <code>red,sky</code> treats the parameters as immutable. They are not: <code>set</code> changes <code>p</code> itself.<br>For checkboxes with several tags use <code>append</code> and <code>delete(\"tag\", \"sky\")</code>; for a single choice use <code>set</code>. And read with <code>getAll</code>, since <code>get(\"tag\")</code> returns only the first.",
   "gtVi": "<code>set</code> nghĩa là \"từ giờ chỉ có đúng cái này\": nó sửa <code>tag</code> đầu tiên và xoá mọi cái còn lại.<br>• <code>emerald,sky</code> là chỉ thay cái đầu và giữ cái thứ hai.<br>• <code>red,sky,emerald</code> là kết quả của <code>append</code>, hàm thêm một mục.<br>• <code>red,sky</code> là coi bộ tham số này bất biến. Không phải vậy: <code>set</code> sửa ngay trên <code>p</code>.<br>Ô đánh dấu chọn nhiều nhãn thì dùng <code>append</code> và <code>delete(\"tag\", \"sky\")</code>; chọn một thì dùng <code>set</code>. Khi đọc hãy dùng <code>getAll</code>, vì <code>get(\"tag\")</code> chỉ trả về cái đầu."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "Article 7 is loaded with <code>fetch(\"/api/articles/7?lang=\" + lang)</code>. After switching from Vietnamese to English the text stays Vietnamese for minutes. Which key fixes it?",
   "vi": "Bài viết số 7 được tải bằng <code>fetch(\"/api/articles/7?lang=\" + lang)</code>. Đổi từ tiếng Việt sang tiếng Anh rồi mà chữ vẫn là tiếng Việt mấy phút liền. Key nào sửa được?",
   "pa": [
    [
     "<code>queryKey: [\"article\", 7, lang]</code>",
     "<code>queryKey: [\"article\", 7, lang]</code>"
    ],
    [
     "<code>queryKey: [\"article\", 7]</code>",
     "<code>queryKey: [\"article\", 7]</code>"
    ],
    [
     "<code>queryKey: [\"article\", lang]</code>",
     "<code>queryKey: [\"article\", lang]</code>"
    ],
    [
     "<code>queryKey: [\"article\", 7, Date.now()]</code>",
     "<code>queryKey: [\"article\", 7, Date.now()]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The key is the label on the drawer. Two different answers need two different labels, so everything that changes the answer belongs in it: here the ID and the language.<br>• Without <code>lang</code> both languages share one drawer, and whoever comes first fills it. That is the bug.<br>• Without the ID all articles in one language share a drawer. Opening article 8 shows article 7.<br>• With <code>Date.now()</code> each render makes a new key. Nothing is ever found, and the requests do not stop.<br>Simple check in a review: every variable used in <code>queryFn</code> must also appear in <code>queryKey</code>. The ESLint rule <code>@tanstack/query/exhaustive-deps</code> does this for you.",
   "gtVi": "Key là cái nhãn dán trên ngăn kéo. Hai câu trả lời khác nhau cần hai nhãn khác nhau, nên thứ gì làm câu trả lời đổi thì phải nằm trong đó: ở đây là ID và ngôn ngữ.<br>• Thiếu <code>lang</code> thì hai ngôn ngữ chung một ngăn, ai tới trước thì lấp trước. Đó là lỗi đang gặp.<br>• Thiếu ID thì mọi bài của một ngôn ngữ chung một ngăn. Mở bài 8 lại thấy bài 7.<br>• Có <code>Date.now()</code> thì mỗi lần render là một key mới. Không bao giờ tìm thấy gì, và request chạy không dứt.<br>Cách kiểm đơn giản khi duyệt mã: biến nào dùng trong <code>queryFn</code> cũng phải có trong <code>queryKey</code>. Luật ESLint <code>@tanstack/query/exhaustive-deps</code> làm giúp việc này."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "Renaming a doctor calls <code>invalidateQueries({ queryKey: [\"doctors\"] })</code>. The list shows the new name, the detail page the old one. The detail query uses the key <code>[\"doctor\", id]</code>. What do you add?",
   "vi": "Đổi tên bác sĩ thì gọi <code>invalidateQueries({ queryKey: [\"doctors\"] })</code>. Danh sách hiện tên mới, trang chi tiết hiện tên cũ. Query chi tiết dùng key <code>[\"doctor\", id]</code>. Bạn thêm gì?",
   "pa": [
    [
     "<code>invalidateQueries({ queryKey: [\"doctor\", id] })</code>",
     "<code>invalidateQueries({ queryKey: [\"doctor\", id] })</code>"
    ],
    [
     "<code>invalidateQueries({ queryKey: [\"doctors\", id] })</code>",
     "<code>invalidateQueries({ queryKey: [\"doctors\", id] })</code>"
    ],
    [
     "<code>invalidateQueries({ queryKey: [\"doctors\"], exact: true })</code>",
     "<code>invalidateQueries({ queryKey: [\"doctors\"], exact: true })</code>"
    ],
    [
     "<code>refetchQueries({ queryKey: [\"doctors\"] })</code>",
     "<code>refetchQueries({ queryKey: [\"doctors\"] })</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Invalidating works by comparing the beginning of the key, element by element. <code>\"doctors\"</code> and <code>\"doctor\"</code> are two different words, so the detail entry was never touched.<br>• <code>[\"doctors\", id]</code> looks very similar, but no query has this key. The call finds nothing and does not tell you.<br>• <code>exact: true</code> narrows the search down further.<br>• <code>refetchQueries</code> loads the list once more.<br>The better cure for the future is one common beginning: <code>[\"doctors\", \"list\"]</code> and <code>[\"doctors\", \"detail\", id]</code>. Then a single <code>[\"doctors\"]</code> reaches both. Many teams keep all keys in one file for this purpose.",
   "gtVi": "Invalidate so phần đầu của key, từng phần tử một. <code>\"doctors\"</code> và <code>\"doctor\"</code> là hai từ khác nhau, nên mục chi tiết chưa hề bị đụng tới.<br>• <code>[\"doctors\", id]</code> nhìn rất giống, nhưng không query nào có key này. Lời gọi không tìm thấy gì và cũng không báo.<br>• <code>exact: true</code> còn thu hẹp phạm vi tìm hơn nữa.<br>• <code>refetchQueries</code> là tải lại danh sách thêm lần nữa.<br>Cách chữa lâu dài là cho chung phần đầu: <code>[\"doctors\", \"list\"]</code> và <code>[\"doctors\", \"detail\", id]</code>. Khi đó chỉ cần <code>[\"doctors\"]</code> là chạm tới cả hai. Nhiều nhóm để mọi key trong một tệp cũng vì vậy."
  },
  {
   "ch": 6,
   "nguon": "rx-6-4-loi-api",
   "en": "Deleting works on the server, but the page reports \"Unexpected end of JSON input\". The API answers <code>204 No Content</code>. Which last line of the shared <code>request()</code> function is right?",
   "vi": "Máy chủ đã xoá xong, nhưng trang báo \"Unexpected end of JSON input\". API trả <code>204 No Content</code>. Dòng cuối nào của hàm dùng chung <code>request()</code> là đúng?",
   "pa": [
    [
     "<code>return res.status === 204 ? null : res.json();</code>",
     "<code>return res.status === 204 ? null : res.json();</code>"
    ],
    [
     "<code>return res.ok ? res.json() : null;</code>",
     "<code>return res.ok ? res.json() : null;</code>"
    ],
    [
     "<code>return res.json() ?? null;</code>",
     "<code>return res.json() ?? null;</code>"
    ],
    [
     "<code>return JSON.parse(await res.text());</code>",
     "<code>return JSON.parse(await res.text());</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "204 means success with an empty body. <code>res.json()</code> tries to read a JSON value from nothing and fails. So the case has to be recognised before parsing.<br>• <code>res.ok</code> is <code>true</code> for 204 as well, since it covers 200 to 299. In exchange, real errors would now silently become <code>null</code>.<br>• <code>??</code> looks at the promise that <code>json()</code> returns, and a promise is never <code>null</code>. The rejection comes later.<br>• <code>JSON.parse(\"\")</code> throws the same error.<br>Annoying about this bug: the record is gone, but the user reads \"failed\", clicks again and gets a 404. If your API sometimes sends an empty 200, read the text first: <code>const t = await res.text(); return t ? JSON.parse(t) : null;</code>.",
   "gtVi": "204 nghĩa là thành công với phần thân rỗng. <code>res.json()</code> cố đọc một giá trị JSON từ chỗ không có gì nên hỏng. Vậy phải nhận ra trường hợp này trước khi phân tích.<br>• <code>res.ok</code> với 204 cũng là <code>true</code>, vì nó gồm từ 200 tới 299. Đổi lại, lỗi thật giờ lặng lẽ thành <code>null</code>.<br>• <code>??</code> nhìn vào promise mà <code>json()</code> trả về, mà promise thì không bao giờ là <code>null</code>. Lỗi tới sau đó.<br>• <code>JSON.parse(\"\")</code> ném cùng lỗi ấy.<br>Cái khó chịu của lỗi này: bản ghi đã mất, nhưng người dùng đọc thấy \"thất bại\", bấm lại và nhận 404. Nếu API của bạn đôi khi trả 200 rỗng thì đọc chữ trước: <code>const t = await res.text(); return t ? JSON.parse(t) : null;</code>."
  },
  {
   "ch": 6,
   "nguon": "rx-6-1-fetch",
   "en": "Two quick filter changes start requests 1 and 2. The answers can arrive in any order. Which condition shows only the right result?<pre><code>const latest = useRef(0);\n\nasync function load(filter) {\n  const mine = ++latest.current;\n  const data = await fetchDoctors(filter);\n  if (/* ? */) setDoctors(data);\n}</code></pre>",
   "vi": "Đổi bộ lọc nhanh hai lần làm request 1 và 2 cùng chạy. Câu trả lời có thể về theo thứ tự bất kỳ. Điều kiện nào chỉ hiện đúng kết quả cần hiện?<pre><code>const latest = useRef(0);\n\nasync function load(filter) {\n  const mine = ++latest.current;\n  const data = await fetchDoctors(filter);\n  if (/* ? */) setDoctors(data);\n}</code></pre>",
   "pa": [
    [
     "<code>mine === latest.current</code>",
     "<code>mine === latest.current</code>"
    ],
    [
     "<code>mine &gt; 0</code>",
     "<code>mine &gt; 0</code>"
    ],
    [
     "<code>mine === latest.current - 1</code>",
     "<code>mine === latest.current - 1</code>"
    ],
    [
     "<code>data.length &gt; 0</code>",
     "<code>data.length &gt; 0</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>mine</code> is the number this call was given, <code>latest.current</code> the number of the newest call. If they are equal, nobody has asked again since then. The answer to request 1 finds a 2 in the ref and is dropped.<br>• <code>mine &gt; 0</code> is always true, so the last arrival wins. This is the original bug.<br>• <code>latest.current - 1</code> accepts precisely the outdated request.<br>• \"Not empty\" is no measure: the right answer to a narrow filter may well be an empty list.<br>It works because <code>mine</code> is a separate constant for each call, while the ref is shared. With an effect, an <code>ignore</code> flag in the cleanup does the same. <code>AbortController</code> additionally saves the server and the network the work.",
   "gtVi": "<code>mine</code> là số mà lời gọi này được cấp, <code>latest.current</code> là số của lời gọi mới nhất. Bằng nhau nghĩa là từ đó tới giờ chưa ai hỏi lại. Câu trả lời của request 1 thấy trong ref là 2 nên bị bỏ.<br>• <code>mine &gt; 0</code> lúc nào cũng đúng, nên cái về sau cùng thắng. Đó là lỗi ban đầu.<br>• <code>latest.current - 1</code> lại nhận đúng cái request đã cũ.<br>• \"Không rỗng\" không phải thước đo: với bộ lọc hẹp, câu trả lời đúng có thể chính là danh sách rỗng.<br>Cách này chạy được vì <code>mine</code> là hằng số riêng của từng lời gọi, còn ref thì dùng chung. Trong effect, cờ <code>ignore</code> ở phần dọn dẹp làm việc tương tự. <code>AbortController</code> còn đỡ việc cho máy chủ và mạng."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "An email contains the link <code>https://clinic.example/orders/42</code>. The route is <code>{ path: \"/orders/:id\", element: &lt;Order /&gt; }</code>. How does <code>Order</code> find out which order to load, even in a freshly opened browser?",
   "vi": "Một email chứa link <code>https://clinic.example/orders/42</code>. Route là <code>{ path: \"/orders/:id\", element: &lt;Order /&gt; }</code>. Làm sao <code>Order</code> biết phải tải đơn nào, kể cả trong trình duyệt vừa mở?",
   "pa": [
    [
     "<code>const { id } = useParams();</code>",
     "<code>const { id } = useParams();</code>"
    ],
    [
     "<code>const { id } = useLocation().state;</code>",
     "<code>const { id } = useLocation().state;</code>"
    ],
    [
     "<code>const id = useSearchParams()[0].get(\"id\");</code>",
     "<code>const id = useSearchParams()[0].get(\"id\");</code>"
    ],
    [
     "<code>const { id } = useOutletContext();</code>",
     "<code>const { id } = useOutletContext();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The part <code>:id</code> in the path is a placeholder. The router compares it with the address and passes <code>\"42\"</code> to <code>useParams</code>. All that is needed is in the link.<br>• <code>state</code> is filled by a <code>&lt;Link state={...}&gt;</code> inside the app. Somebody who comes from an email has none: <code>state</code> is <code>null</code>, and the destructuring crashes. It works in every test that begins on the list page.<br>• Search parameters come after the question mark, as in <code>/orders?id=42</code>.<br>• The outlet context comes from a parent route that would have to know the ID itself first.<br>The value is always a string, <code>\"42\"</code>. Convert and check it before using it, because anyone can type <code>/orders/abc</code>.",
   "gtVi": "Phần <code>:id</code> trong đường dẫn là chỗ trống. Router so nó với địa chỉ rồi đưa <code>\"42\"</code> cho <code>useParams</code>. Mọi thứ cần thiết đều có trong link.<br>• <code>state</code> do một <code>&lt;Link state={...}&gt;</code> trong ứng dụng đưa vào. Người tới từ email thì không có: <code>state</code> là <code>null</code>, và tách object sẽ sập. Nó chạy tốt trong mọi lần thử bắt đầu từ trang danh sách.<br>• Tham số tìm kiếm nằm sau dấu hỏi, như <code>/orders?id=42</code>.<br>• Context của outlet đến từ route cha, mà cha thì trước đó cũng phải tự biết ID.<br>Giá trị luôn là chuỗi, <code>\"42\"</code>. Hãy đổi và kiểm trước khi dùng, vì ai cũng gõ được <code>/orders/abc</code>."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "Signed-in users who reload <code>/account</code> see the login page for half a second before they return. <code>useSession()</code> gives <code>user = null</code> until <code>/me</code> has answered. What do you change in the guard?<pre><code>function RequireUser() {\n  const { user } = useSession();\n  return user ? &lt;Outlet /&gt; : &lt;Navigate to=\"/login\" replace /&gt;;\n}</code></pre>",
   "vi": "Người đã đăng nhập tải lại <code>/account</code> thì thấy trang đăng nhập nửa giây rồi mới quay về. <code>useSession()</code> cho <code>user = null</code> tới khi <code>/me</code> trả lời. Bạn sửa gì ở lớp gác?<pre><code>function RequireUser() {\n  const { user } = useSession();\n  return user ? &lt;Outlet /&gt; : &lt;Navigate to=\"/login\" replace /&gt;;\n}</code></pre>",
   "pa": [
    [
     "Return a loading view while the session check is still running",
     "Trả về màn hình chờ khi việc kiểm phiên còn đang chạy"
    ],
    [
     "Return <code>&lt;Outlet /&gt;</code> while the check runs, and redirect afterwards",
     "Trả về <code>&lt;Outlet /&gt;</code> khi đang kiểm, sau đó mới chuyển hướng"
    ],
    [
     "Navigate without <code>replace</code>, so that the user can return",
     "Chuyển trang không có <code>replace</code> để người dùng quay lại được"
    ],
    [
     "Put the redirect in a <code>useEffect</code>, so that it runs later",
     "Đặt việc chuyển hướng trong <code>useEffect</code> để nó chạy muộn hơn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "There are three situations: signed in, not signed in, and <b>not known yet</b>. The code has only two, so it treats \"not known\" as \"no\". Let <code>useSession</code> also return <code>status</code> and handle <code>\"checking\"</code> first.<br>• Showing the page meanwhile lets strangers see its frame, and its requests start and fail with 401.<br>• <code>replace</code> concerns the history, not the decision.<br>• An effect runs a few milliseconds later, but <code>/me</code> needs half a second. Now an empty page flashes before the login page does.<br>The same three states appear everywhere: a list that says \"no results\" while it is still loading is the same mistake.",
   "gtVi": "Có ba tình huống: đã đăng nhập, chưa đăng nhập, và <b>chưa biết</b>. Mã chỉ có hai, nên coi \"chưa biết\" là \"chưa\". Hãy để <code>useSession</code> trả thêm <code>status</code> và xử lý <code>\"checking\"</code> trước tiên.<br>• Cho hiện trang trong lúc đó thì người lạ thấy được khung trang, và các request của nó chạy rồi hỏng với 401.<br>• <code>replace</code> liên quan tới lịch sử, không liên quan tới quyết định.<br>• Effect chạy muộn hơn vài mili giây, mà <code>/me</code> cần nửa giây. Giờ thì trang trống nháy lên trước trang đăng nhập.<br>Ba trạng thái này gặp ở khắp nơi: danh sách ghi \"không có kết quả\" trong khi còn đang tải là cùng một lỗi."
  },
  {
   "ch": 7,
   "nguon": "rx-7-3-cau-truc",
   "en": "The calendar became 180 KB larger overnight. Its only change was <code>import { formatDate } from \"@/features/billing/InvoicePage\"</code>. That file also imports a PDF library, which runs code when loaded. What is the best solution?",
   "vi": "Chỉ sau một đêm phần lịch nặng thêm 180 KB. Thay đổi duy nhất là <code>import { formatDate } from \"@/features/billing/InvoicePage\"</code>. Tệp đó còn import một thư viện PDF, thứ chạy mã ngay khi được tải. Giải pháp nào tốt nhất?",
   "pa": [
    [
     "Move <code>formatDate</code> to <code>shared/date.ts</code> and import it from there in both",
     "Chuyển <code>formatDate</code> sang <code>shared/date.ts</code> và cả hai bên import từ đó"
    ],
    [
     "Load <code>InvoicePage</code> with <code>lazy</code> in the calendar, only for <code>formatDate</code>",
     "Tải <code>InvoicePage</code> bằng <code>lazy</code> trong phần lịch, chỉ để lấy <code>formatDate</code>"
    ],
    [
     "Write <code>import { formatDate as fd }</code>, so that only this function is taken",
     "Viết <code>import { formatDate as fd }</code> để chỉ lấy đúng hàm này"
    ],
    [
     "Move <code>InvoicePage</code> into the calendar feature, since both need it now",
     "Chuyển <code>InvoicePage</code> vào phần lịch, vì giờ cả hai đều cần nó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Importing one function loads the whole file, and everything that file imports. The bundler may drop unused parts, but not a library that does something when it is loaded. A small file without heavy imports solves both the size and the dependency between the features.<br>• <code>lazy</code> is for components. A formatting function would suddenly be asynchronous.<br>• The name after <code>as</code> is just another name in this file.<br>• The invoice page has nothing to do with the calendar. Only the helper is shared.<br>Bundle size is a good alarm for wrong dependencies. Tools such as <code>rollup-plugin-visualizer</code> show in a minute which import has brought what along.",
   "gtVi": "Import một hàm là tải cả tệp, cùng mọi thứ tệp đó import. Bundler có thể bỏ phần không dùng, nhưng không bỏ được thư viện có chạy gì đó khi được tải. Một tệp nhỏ không kéo theo thứ nặng giải quyết cả dung lượng lẫn sự phụ thuộc giữa hai phần.<br>• <code>lazy</code> dành cho component. Hàm định dạng bỗng dưng thành bất đồng bộ.<br>• Tên sau <code>as</code> chỉ là một cái tên khác trong tệp này.<br>• Trang hoá đơn chẳng liên quan gì tới lịch. Chỉ hàm tiện ích là dùng chung.<br>Dung lượng gói là chuông báo tốt cho phụ thuộc sai chỗ. Công cụ như <code>rollup-plugin-visualizer</code> cho thấy trong một phút import nào kéo theo cái gì."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "<code>Panel</code> is wrapped in <code>memo</code>, and its text never changes. Still, it renders on every keystroke in <code>Page</code>. Why?<pre><code>function Page() {\n  const [q, setQ] = useState(\"\");\n  return (\n    &lt;&gt;\n      &lt;input value={q} onChange={e =&gt; setQ(e.target.value)} /&gt;\n      &lt;Panel&gt;&lt;p&gt;Opening hours: 7:30 to 17:00&lt;/p&gt;&lt;/Panel&gt;\n    &lt;/&gt;\n  );\n}</code></pre>",
   "vi": "<code>Panel</code> được bọc trong <code>memo</code>, và chữ của nó không bao giờ đổi. Vậy mà nó render ở mỗi phím gõ trong <code>Page</code>. Vì sao?<pre><code>function Page() {\n  const [q, setQ] = useState(\"\");\n  return (\n    &lt;&gt;\n      &lt;input value={q} onChange={e =&gt; setQ(e.target.value)} /&gt;\n      &lt;Panel&gt;&lt;p&gt;Opening hours: 7:30 to 17:00&lt;/p&gt;&lt;/Panel&gt;\n    &lt;/&gt;\n  );\n}</code></pre>",
   "pa": [
    [
     "<code>&lt;p&gt;…&lt;/p&gt;</code> creates a new element object, so <code>children</code> differs each time",
     "<code>&lt;p&gt;…&lt;/p&gt;</code> tạo object phần tử mới, nên <code>children</code> lần nào cũng khác"
    ],
    [
     "<code>memo</code> compares the text of the children, and that takes a render",
     "<code>memo</code> so phần chữ của các con, và việc đó cần một lần render"
    ],
    [
     "<code>memo</code> works only for components that receive no props at all",
     "<code>memo</code> chỉ có tác dụng với component không nhận prop nào"
    ],
    [
     "<code>Panel</code> stands next to the input, and siblings in React always render together",
     "<code>Panel</code> đứng cạnh ô nhập, mà trong React anh em thì luôn render cùng nhau"
    ]
   ],
   "so_dung": 1,
   "gtEn": "JSX is a function call that returns an object. What stands between the tags is the prop <code>children</code>, and each render of <code>Page</code> builds it anew. <code>memo</code> sees a different object and lets <code>Panel</code> render.<br>• <code>memo</code> compares props by identity and never looks inside.<br>• Props are fine. They only have to stay the same.<br>• It is the parent that renders its children. Siblings do not affect each other.<br>Move the element out of the component: <code>const hours = &lt;p&gt;Opening hours…&lt;/p&gt;;</code> at file level, then <code>&lt;Panel&gt;{hours}&lt;/Panel&gt;</code>. Even better here: put the input with its state into a component of its own, and <code>Page</code> no longer renders at all.",
   "gtVi": "JSX là một lời gọi hàm trả về object. Phần nằm giữa hai thẻ là prop <code>children</code>, và mỗi lần <code>Page</code> render lại tạo nó mới. <code>memo</code> thấy object khác nên để <code>Panel</code> render.<br>• <code>memo</code> so prop theo chính đối tượng, không bao giờ nhìn vào bên trong.<br>• Có prop thì không sao. Miễn là chúng giữ nguyên.<br>• Cha mới là bên render các con. Anh em không ảnh hưởng nhau.<br>Hãy đưa phần tử ra ngoài component: <code>const hours = &lt;p&gt;Opening hours…&lt;/p&gt;;</code> ở cấp tệp, rồi <code>&lt;Panel&gt;{hours}&lt;/Panel&gt;</code>. Ở đây còn cách hay hơn: cho ô nhập cùng state của nó vào component riêng, và <code>Page</code> không render nữa."
  },
  {
   "ch": 8,
   "nguon": "rx-8-3-lazy",
   "en": "On a train, the file for the lazy <code>Report</code> cannot be downloaded, and the whole app disappears. <code>Report</code> stands inside <code>&lt;Suspense fallback={&lt;Spinner /&gt;}&gt;</code>. What makes a message with \"Try again\" appear in its place?",
   "vi": "Trên tàu, tệp của <code>Report</code> tải kiểu lazy không tải được, và cả ứng dụng biến mất. <code>Report</code> nằm trong <code>&lt;Suspense fallback={&lt;Spinner /&gt;}&gt;</code>. Cách nào để hiện lời nhắn kèm nút \"Thử lại\" ở đúng chỗ đó?",
   "pa": [
    [
     "An error boundary around the <code>Suspense</code>",
     "Một error boundary bọc ngoài <code>Suspense</code>"
    ],
    [
     "A second <code>Suspense</code> around the first one",
     "Một <code>Suspense</code> thứ hai bọc ngoài cái đầu"
    ],
    [
     "A <code>try/catch</code> around <code>lazy(() =&gt; import(…))</code>",
     "Một <code>try/catch</code> quanh <code>lazy(() =&gt; import(…))</code>"
    ],
    [
     "A timeout in the <code>Spinner</code> component",
     "Một mốc hết giờ trong component <code>Spinner</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Suspense</code> handles waiting. When the download fails, the promise is rejected, and React throws the error while rendering. Only an error boundary catches that. Without one, React removes the whole tree.<br>• Another <code>Suspense</code> waits as well and lets errors through.<br>• <code>lazy(...)</code> returns at once and the <code>import</code> has not even begun. The error comes later, outside the <code>try</code>.<br>• When the error occurs, the spinner has already been removed. A timer in it does not run any more.<br>Note for \"Try again\": <code>lazy</code> remembers the failed attempt. Resetting the boundary alone shows the same error; create the lazy component anew or reload the page.",
   "gtVi": "<code>Suspense</code> lo việc chờ. Tải hỏng thì promise bị từ chối, và React ném lỗi đó trong lúc render. Chỉ error boundary bắt được. Không có thì React gỡ cả cây.<br>• Thêm một <code>Suspense</code> thì cũng chỉ chờ, và để lỗi đi qua.<br>• <code>lazy(...)</code> trả về ngay và <code>import</code> còn chưa bắt đầu. Lỗi tới sau, nằm ngoài khối <code>try</code>.<br>• Khi lỗi xảy ra, biểu tượng tải đã bị gỡ rồi. Đồng hồ trong đó không còn chạy.<br>Lưu ý cho nút \"Thử lại\": <code>lazy</code> nhớ lần tải hỏng. Chỉ đặt lại boundary thì vẫn hiện lỗi đó; phải tạo lại component lazy hoặc tải lại trang."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "Under the phone field appears \"10 digits, please\" in red. A screen reader user hears only \"Phone, edit text\". Which input makes the message part of what is read out?<pre><code>&lt;label htmlFor=\"phone\"&gt;Phone&lt;/label&gt;\n{/* input */}\n&lt;p id=\"phone-error\"&gt;10 digits, please&lt;/p&gt;</code></pre>",
   "vi": "Dưới ô số điện thoại hiện dòng đỏ \"10 digits, please\". Người dùng trình đọc màn hình chỉ nghe \"Phone, ô nhập\". Ô nhập nào khiến lời nhắn được đọc kèm?<pre><code>&lt;label htmlFor=\"phone\"&gt;Phone&lt;/label&gt;\n{/* input */}\n&lt;p id=\"phone-error\"&gt;10 digits, please&lt;/p&gt;</code></pre>",
   "pa": [
    [
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-describedby=\"phone-error\" /&gt;</code>",
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-describedby=\"phone-error\" /&gt;</code>"
    ],
    [
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" title=\"phone-error\" /&gt;</code>",
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" title=\"phone-error\" /&gt;</code>"
    ],
    [
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-labelledby=\"phone-error\" /&gt;</code>",
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-labelledby=\"phone-error\" /&gt;</code>"
    ],
    [
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-controls=\"phone-error\" /&gt;</code>",
     "<code>&lt;input id=\"phone\" aria-invalid=\"true\" aria-controls=\"phone-error\" /&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>aria-describedby</code> takes the ID of another element and has its text read after the name and the role. <code>aria-invalid</code> adds that the entry is wrong.<br>• <code>title</code> takes a text, not an ID. The user would hear \"phone-error\".<br>• <code>aria-labelledby</code> <b>replaces</b> the label. The field would now be called \"10 digits, please\", and the word \"Phone\" is lost.<br>• <code>aria-controls</code> expresses that one element operates another, for example a button and its menu. It is not read out as a description.<br>Set <code>aria-describedby</code> only while the message exists. If the message should be announced as soon as it appears, give it <code>role=\"alert\"</code>.",
   "gtVi": "<code>aria-describedby</code> nhận ID của một phần tử khác và cho đọc chữ của nó sau tên và vai trò. <code>aria-invalid</code> báo thêm rằng giá trị đang sai.<br>• <code>title</code> nhận một đoạn chữ chứ không nhận ID. Người dùng sẽ nghe \"phone-error\".<br>• <code>aria-labelledby</code> <b>thay</b> luôn nhãn. Ô sẽ mang tên \"10 digits, please\", và chữ \"Phone\" mất.<br>• <code>aria-controls</code> nói rằng phần tử này điều khiển phần tử kia, như nút và menu của nó. Nó không được đọc như lời mô tả.<br>Chỉ đặt <code>aria-describedby</code> khi lời nhắn đang có. Muốn lời nhắn được đọc ngay lúc hiện ra thì cho nó <code>role=\"alert\"</code>."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "After valid input, no warning may be on the page. Which line passes when there is no warning and fails with a clear message when there is one?",
   "vi": "Sau khi nhập đúng, trên trang không được có cảnh báo nào. Dòng nào xanh khi không có cảnh báo và đỏ với thông báo rõ ràng khi có?",
   "pa": [
    [
     "<code>expect(screen.queryByRole(\"alert\")).not.toBeInTheDocument();</code>",
     "<code>expect(screen.queryByRole(\"alert\")).not.toBeInTheDocument();</code>"
    ],
    [
     "<code>expect(screen.getByRole(\"alert\")).not.toBeInTheDocument();</code>",
     "<code>expect(screen.getByRole(\"alert\")).not.toBeInTheDocument();</code>"
    ],
    [
     "<code>expect(await screen.findByRole(\"alert\")).toBeNull();</code>",
     "<code>expect(await screen.findByRole(\"alert\")).toBeNull();</code>"
    ],
    [
     "<code>expect(screen.getAllByRole(\"alert\")).toHaveLength(0);</code>",
     "<code>expect(screen.getAllByRole(\"alert\")).toHaveLength(0);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>query…</code> returns <code>null</code> when nothing is found, and that is just what this check needs. The other two families consider \"not found\" an error.<br>• <code>getByRole</code> throws before <code>expect</code> gets a chance. The test is red precisely when the page is right.<br>• <code>findByRole</code> waits for up to a second and then rejects, also when everything is fine.<br>• <code>getAllByRole</code> throws as well if there is no match. An empty array never comes back; <code>queryAllByRole</code> would return one.<br>To remember it: <code>get</code> for \"must be there\", <code>find</code> for \"will come\", <code>query</code> for \"must not be there\". Use <code>query</code> for nothing else, since a missing element otherwise gives poor error messages.",
   "gtVi": "<code>query…</code> trả <code>null</code> khi không tìm thấy, đúng thứ phép kiểm này cần. Hai họ còn lại coi \"không tìm thấy\" là lỗi.<br>• <code>getByRole</code> ném lỗi trước khi <code>expect</code> kịp làm gì. Test đỏ đúng lúc trang đang đúng.<br>• <code>findByRole</code> chờ tới một giây rồi báo lỗi, kể cả khi mọi thứ đều ổn.<br>• <code>getAllByRole</code> không có kết quả cũng ném lỗi. Không bao giờ nhận được mảng rỗng; <code>queryAllByRole</code> mới trả mảng rỗng.<br>Cách nhớ: <code>get</code> cho \"phải có\", <code>find</code> cho \"sẽ có\", <code>query</code> cho \"không được có\". Đừng dùng <code>query</code> cho việc khác, vì khi thiếu phần tử nó cho thông báo lỗi rất kém."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "This test stays green although the save function is never called. Why?<pre><code>await user.click(saveButton);\nawait waitFor(() =&gt; onSave.mock.calls.length === 1);</code></pre>",
   "vi": "Test này vẫn xanh dù hàm lưu chưa từng được gọi. Vì sao?<pre><code>await user.click(saveButton);\nawait waitFor(() =&gt; onSave.mock.calls.length === 1);</code></pre>",
   "pa": [
    [
     "<code>waitFor</code> repeats only when the callback throws, and <code>false</code> is no error",
     "<code>waitFor</code> chỉ thử lại khi callback ném lỗi, mà <code>false</code> không phải lỗi"
    ],
    [
     "<code>waitFor</code> gives up after 1,000 ms and then lets the test go on normally",
     "<code>waitFor</code> bỏ cuộc sau 1.000 ms rồi để test chạy tiếp như thường"
    ],
    [
     "<code>waitFor</code> needs an <code>async</code> callback, otherwise it is skipped",
     "<code>waitFor</code> cần callback <code>async</code>, không thì bị bỏ qua"
    ],
    [
     "<code>waitFor</code> watches the page, and a mock function is not part of it",
     "<code>waitFor</code> theo dõi trang, mà hàm giả thì không thuộc trang"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>waitFor</code> calls the function until it finishes <b>without an exception</b>. Whatever it returns does not matter. Here it finishes at the first attempt with <code>false</code>, and the test is satisfied.<br>• When time runs out, <code>waitFor</code> rejects and the test is red.<br>• A normal function is allowed and usual.<br>• It does also react to changes in the page, but besides that it tries again every 50 ms, so mocks can be tested.<br>Write <code>await waitFor(() =&gt; expect(onSave).toHaveBeenCalledTimes(1));</code>. <code>expect</code> throws until the condition holds. Make it a habit to break the code once and see the test turn red; this mistake would have shown up immediately.",
   "gtVi": "<code>waitFor</code> gọi hàm tới khi nó chạy xong <b>mà không ném lỗi</b>. Trả về gì không quan trọng. Ở đây nó xong ngay lần đầu với <code>false</code>, và test thế là hài lòng.<br>• Hết giờ thì <code>waitFor</code> báo lỗi và test đỏ.<br>• Hàm thường là được phép, và là cách viết thông dụng.<br>• Nó có phản ứng khi trang đổi, nhưng ngoài ra cứ 50 ms lại thử một lần, nên kiểm hàm giả được.<br>Hãy viết <code>await waitFor(() =&gt; expect(onSave).toHaveBeenCalledTimes(1));</code>. <code>expect</code> ném lỗi cho tới khi điều kiện đúng. Nên tập thói quen làm hỏng mã một lần để thấy test đỏ; lỗi này sẽ lộ ngay."
  },
  {
   "ch": 9,
   "nguon": "rx-9-3-hook",
   "en": "<code>useReminder(onRemind)</code> calls <code>onRemind</code> after 10 seconds. It must not fire if the user has left the page by then. Which test fails when <code>clearTimeout</code> is missing in the hook?<pre><code>vi.useFakeTimers();\nconst { unmount } = renderHook(() =&gt; useReminder(onRemind));</code></pre>",
   "vi": "<code>useReminder(onRemind)</code> gọi <code>onRemind</code> sau 10 giây. Nếu lúc đó người dùng đã rời trang thì không được gọi. Test nào đỏ khi hook thiếu <code>clearTimeout</code>?<pre><code>vi.useFakeTimers();\nconst { unmount } = renderHook(() =&gt; useReminder(onRemind));</code></pre>",
   "pa": [
    [
     "<code>unmount(); vi.advanceTimersByTime(10_000); expect(onRemind).not.toHaveBeenCalled();</code>",
     "<code>unmount(); vi.advanceTimersByTime(10_000); expect(onRemind).not.toHaveBeenCalled();</code>"
    ],
    [
     "<code>vi.advanceTimersByTime(10_000); unmount(); expect(onRemind).toHaveBeenCalledTimes(1);</code>",
     "<code>vi.advanceTimersByTime(10_000); unmount(); expect(onRemind).toHaveBeenCalledTimes(1);</code>"
    ],
    [
     "<code>vi.advanceTimersByTime(9_999); unmount(); expect(onRemind).not.toHaveBeenCalled();</code>",
     "<code>vi.advanceTimersByTime(9_999); unmount(); expect(onRemind).not.toHaveBeenCalled();</code>"
    ],
    [
     "<code>unmount(); expect(onRemind).not.toHaveBeenCalled();</code>",
     "<code>unmount(); expect(onRemind).not.toHaveBeenCalled();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The mistake shows only when the time runs out <b>after</b> leaving. So: leave first, then let the clock run, then check that nothing has happened.<br>• Expecting one call tests the normal case: the reminder comes while the user is there. It is useful, and it is green with or without cleanup.<br>• Stopping at 9,999 ms leaves in time but never lets the last millisecond pass. The forgotten timer is still waiting when the test ends.<br>• The same goes for <code>unmount()</code> without moving the clock at all.<br>Put <code>vi.useRealTimers()</code> in <code>afterEach</code>. Otherwise the next test inherits the stopped clock, and <code>findBy</code> waits until the timeout.",
   "gtVi": "Lỗi chỉ lộ khi thời gian hết <b>sau lúc</b> rời đi. Vậy: rời trước, rồi cho đồng hồ chạy, rồi kiểm rằng không có gì xảy ra.<br>• Mong đợi một lần gọi là kiểm ca bình thường: lời nhắc tới khi người dùng còn ở đó. Nó có ích, và xanh dù có dọn dẹp hay không.<br>• Dừng ở 9.999 ms thì rời kịp lúc nhưng không cho mili giây cuối trôi qua. Đồng hồ bị bỏ quên vẫn đang chờ khi test kết thúc.<br>• Chỉ <code>unmount()</code> mà không chỉnh đồng hồ thì cũng vậy.<br>Hãy đặt <code>vi.useRealTimers()</code> trong <code>afterEach</code>. Không thì test sau thừa hưởng cái đồng hồ đứng im, và <code>findBy</code> chờ tới hết giờ."
  },
  {
   "ch": 9,
   "nguon": "rx-9-4-phong-van",
   "en": "A locked Pay button is styled grey with <code>aria-disabled=\"true\"</code>, but its click handler still charges the card. Which assertion after <code>await user.click(payButton)</code> reveals this?",
   "vi": "Nút Thanh toán đang khoá được tô xám với <code>aria-disabled=\"true\"</code>, nhưng hàm xử lý bấm vẫn trừ tiền thẻ. Sau <code>await user.click(payButton)</code>, phép kiểm nào làm lộ điều này?",
   "pa": [
    [
     "<code>expect(paymentRequests).toHaveLength(0);</code>",
     "<code>expect(paymentRequests).toHaveLength(0);</code>"
    ],
    [
     "<code>expect(payButton).toHaveAttribute(\"aria-disabled\", \"true\");</code>",
     "<code>expect(payButton).toHaveAttribute(\"aria-disabled\", \"true\");</code>"
    ],
    [
     "<code>expect(payButton).toHaveClass(\"btn-disabled\");</code>",
     "<code>expect(payButton).toHaveClass(\"btn-disabled\");</code>"
    ],
    [
     "<code>expect(screen.queryByText(\"Paid\")).not.toBeInTheDocument();</code>",
     "<code>expect(screen.queryByText(\"Paid\")).not.toBeInTheDocument();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "What matters is whether money moves. So the test counts what reaches the payment API; <code>paymentRequests</code> is an array that the MSW handler fills.<br>• The attribute is there, that was the whole idea. Unlike the real <code>disabled</code>, <code>aria-disabled</code> only announces the state and stops nothing.<br>• The class is about the colour.<br>• The text \"Paid\" appears only after the answer has arrived. Checked straight after the click, it is still missing although the request is on its way.<br>Before counting, give a wrongly sent request time to arrive, for example by waiting for some visible end state. Interviewers like the reasoning behind it: test the effect on the world, not the look of the button.",
   "gtVi": "Điều quan trọng là tiền có bị trừ không. Vì vậy test đếm thứ tới được API thanh toán; <code>paymentRequests</code> là mảng do handler của MSW ghi vào.<br>• Thuộc tính thì có đó, ý đồ ban đầu là vậy. Khác với <code>disabled</code> thật, <code>aria-disabled</code> chỉ thông báo trạng thái chứ không chặn gì.<br>• Class thì nói về màu.<br>• Chữ \"Paid\" chỉ hiện sau khi có câu trả lời. Kiểm ngay sau cú bấm thì nó vẫn chưa có dù request đang trên đường.<br>Trước khi đếm, hãy cho request gửi nhầm có thời gian tới nơi, ví dụ chờ một trạng thái cuối nhìn thấy được. Người phỏng vấn thích cách nghĩ đằng sau: kiểm tác động ra bên ngoài, đừng kiểm vẻ ngoài của nút."
  },
  {
   "ch": 10,
   "nguon": "rx-10-1-thiet-ke",
   "en": "Each column of the week grid has a small note field and uses <code>key={dayName}</code>, for example \"Monday\". When the user switches the app to Vietnamese, all notes are lost. Which key avoids that?",
   "vi": "Mỗi cột của lưới tuần có một ô ghi chú nhỏ và dùng <code>key={dayName}</code>, ví dụ \"Monday\". Khi người dùng đổi ứng dụng sang tiếng Việt, mọi ghi chú mất hết. Key nào tránh được?",
   "pa": [
    [
     "The date, such as <code>2026-10-05</code>",
     "Ngày, như <code>2026-10-05</code>"
    ],
    [
     "The short day name, such as <code>Mon</code>",
     "Tên ngày viết tắt, như <code>Mon</code>"
    ],
    [
     "The language with the day, such as <code>en-Monday</code>",
     "Ngôn ngữ kèm tên ngày, như <code>en-Monday</code>"
    ],
    [
     "The displayed date, such as <code>10/5/2026</code>",
     "Ngày như đang hiện, như <code>10/5/2026</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "\"Monday\" becomes \"Thứ Hai\". For React the column \"Monday\" has disappeared and another has been added, so it builds a new one with an empty field. The ISO date is the same in every language.<br>• The short name is translated too.<br>• With the language in the key the change is certain rather than merely probable.<br>• The displayed date looks neutral, but in Vietnamese it is written <code>5/10/2026</code>. A new text is a new key.<br>General rule: keys come from data, never from text meant for people. That also helps when moving to another week: with dates the columns really are different days, and each note stays with its own day.",
   "gtVi": "\"Monday\" thành \"Thứ Hai\". Với React, cột \"Monday\" đã biến mất và có cột khác được thêm vào, nên nó dựng cột mới với ô trống. Ngày dạng ISO thì ngôn ngữ nào cũng như nhau.<br>• Tên viết tắt cũng được dịch.<br>• Có ngôn ngữ trong key thì chắc chắn đổi, chứ không chỉ là có thể đổi.<br>• Ngày như đang hiện trông trung tính, nhưng tiếng Việt viết là <code>5/10/2026</code>. Chữ mới là key mới.<br>Nguyên tắc chung: key lấy từ dữ liệu, không bao giờ lấy từ chữ dành cho người đọc. Điều này cũng có ích khi sang tuần khác: dùng ngày thì các cột đúng là những ngày khác, và ghi chú nào ở lại với ngày đó."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "A patient has filled in six fields and presses Confirm. The answer is 409: someone took 14:00 a moment ago. What should happen on the page?",
   "vi": "Bệnh nhân đã điền sáu ô rồi bấm Xác nhận. Câu trả lời là 409: vừa có người lấy khung 14:00. Trang nên làm gì?",
   "pa": [
    [
     "Reload the free slots, keep the six fields and ask for another time",
     "Tải lại các khung trống, giữ sáu ô đã điền và mời chọn giờ khác"
    ],
    [
     "Reload the page, so that the slots and the form are both up to date",
     "Tải lại trang để cả khung giờ lẫn form đều mới"
    ],
    [
     "Send the request again until 14:00 becomes free once more",
     "Gửi lại request cho tới khi 14:00 trống trở lại"
    ],
    [
     "Book 14:30 for the patient and mention it in the message",
     "Đặt luôn 14:30 cho bệnh nhân và báo trong lời nhắn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only one thing is wrong, the time. Name, phone and reason are still valid. Fresh slots prevent the patient from choosing something that is gone again.<br>• Reloading gives fresh slots and wipes the form. Few people fill it in twice.<br>• 409 is a decision, not a disturbance. The same request will get the same answer.<br>• Perhaps the patient has a meeting at 14:30. Suggest it, but let them decide.<br>Technically: store the contact details separately from the chosen slot, set only the slot to <code>null</code>, invalidate <code>[\"slots\", date]</code>, and move the focus to the message above the grid.",
   "gtVi": "Chỉ có một thứ sai, đó là giờ. Tên, số điện thoại và lý do vẫn dùng được. Khung giờ mới tải giúp bệnh nhân khỏi chọn phải thứ đã mất lần nữa.<br>• Tải lại trang thì có khung giờ mới và xoá sạch form. Ít ai điền lại lần hai.<br>• 409 là một quyết định, không phải trục trặc. Cùng request thì cùng câu trả lời.<br>• Có thể 14:30 bệnh nhân bận họp. Gợi ý thì được, nhưng để họ quyết định.<br>Về kỹ thuật: lưu thông tin liên hệ tách khỏi khung giờ đã chọn, chỉ đặt khung giờ về <code>null</code>, invalidate <code>[\"slots\", date]</code>, rồi đưa tiêu điểm tới lời nhắn phía trên lưới."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "The free slots are <code>&lt;div onClick={…}&gt;</code>. All tests are green, but a user without a mouse cannot book. Which test would have been red?",
   "vi": "Các khung trống là <code>&lt;div onClick={…}&gt;</code>. Mọi test đều xanh, nhưng người không dùng chuột thì không đặt được. Test nào đáng ra đã đỏ?",
   "pa": [
    [
     "<code>await user.tab(); expect(slot).toHaveFocus(); await user.keyboard(\"{Enter}\");</code>",
     "<code>await user.tab(); expect(slot).toHaveFocus(); await user.keyboard(\"{Enter}\");</code>"
    ],
    [
     "<code>await user.click(slot); expect(onPick).toHaveBeenCalledTimes(1);</code>",
     "<code>await user.click(slot); expect(onPick).toHaveBeenCalledTimes(1);</code>"
    ],
    [
     "<code>fireEvent.click(slot); expect(onPick).toHaveBeenCalledTimes(1);</code>",
     "<code>fireEvent.click(slot); expect(onPick).toHaveBeenCalledTimes(1);</code>"
    ],
    [
     "<code>expect(slot).toBeVisible(); expect(slot).toHaveTextContent(\"09:00\");</code>",
     "<code>expect(slot).toBeVisible(); expect(slot).toHaveTextContent(\"09:00\");</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>div</code> cannot take the focus, so <code>toHaveFocus</code> fails at the first step. The test does what the user without a mouse does.<br>• <code>user.click</code> clicks with a mouse, and that works.<br>• <code>fireEvent.click</code> sends the event directly to the element. It would even work on things nobody can reach.<br>• Visible with the right text is what the slot is for those who can see and use a mouse.<br>Then finish the test with <code>expect(onPick)…</code>, since focus alone does not book anything. Replacing the <code>div</code> with <code>&lt;button&gt;</code> turns it green without a further line of code. Automatic checkers such as axe often miss a clickable <code>div</code>, so this test is worth having.",
   "gtVi": "<code>div</code> không nhận tiêu điểm được, nên <code>toHaveFocus</code> đỏ ngay bước đầu. Test làm đúng việc mà người không dùng chuột sẽ làm.<br>• <code>user.click</code> là bấm bằng chuột, mà bấm chuột thì chạy.<br>• <code>fireEvent.click</code> gửi thẳng sự kiện tới phần tử. Nó còn chạy cả với thứ không ai chạm tới được.<br>• Nhìn thấy và đúng chữ là trải nghiệm của người nhìn được và dùng chuột.<br>Sau đó kết thúc test bằng <code>expect(onPick)…</code>, vì chỉ có tiêu điểm thì chưa đặt được gì. Thay <code>div</code> bằng <code>&lt;button&gt;</code> là test xanh, không cần thêm dòng nào. Công cụ tự động như axe hay bỏ sót <code>div</code> bấm được, nên test này đáng có."
  },
  {
   "ch": 11,
   "nguon": "rx-11-1-virtual-dom",
   "en": "<code>deferredQ</code> comes from <code>useDeferredValue(q)</code>. The user quickly types \"car\". The console shows <code>render c</code>, <code>render ca</code>, <code>render car</code>, but the list on the screen jumped straight from \"c\" to \"car\". What happened to \"ca\"?<pre><code>const Results = memo(function Results({ q }) {\n  console.log(\"render \" + q);\n  return &lt;SlowList q={q} /&gt;;\n});\n// &lt;Results q={deferredQ} /&gt;</code></pre>",
   "vi": "<code>deferredQ</code> lấy từ <code>useDeferredValue(q)</code>. Người dùng gõ nhanh \"car\". Console hiện <code>render c</code>, <code>render ca</code>, <code>render car</code>, nhưng danh sách trên màn hình nhảy thẳng từ \"c\" sang \"car\". Chuyện gì đã xảy ra với \"ca\"?<pre><code>const Results = memo(function Results({ q }) {\n  console.log(\"render \" + q);\n  return &lt;SlowList q={q} /&gt;;\n});\n// &lt;Results q={deferredQ} /&gt;</code></pre>",
   "pa": [
    [
     "React began it, then dropped the unfinished work for a newer value",
     "React đã bắt đầu, rồi bỏ phần việc dở để làm giá trị mới hơn"
    ],
    [
     "React put it on the page, but the browser drew only the last state",
     "React đã đưa nó lên trang, nhưng trình duyệt chỉ vẽ trạng thái cuối"
    ],
    [
     "Strict Mode ran the function an extra time with an invented value",
     "Strict Mode chạy hàm thêm một lần với một giá trị tự nghĩ ra"
    ],
    [
     "<code>memo</code> recognised the value and returned the stored result of \"c\"",
     "<code>memo</code> nhận ra giá trị và trả lại kết quả đã lưu của \"c\""
    ]
   ],
   "so_dung": 1,
   "gtEn": "A deferred render has low priority. When the \"r\" arrives while the list for \"ca\" is still being calculated, React stops, throws the partial result away and starts with \"car\". The log line had already been printed by then.<br>• What was never finished is never handed to the page. DevTools would show no change for \"ca\".<br>• Strict Mode repeats a render with the <b>same</b> props.<br>• <code>memo</code> compares with the previous props. \"ca\" is different from \"c\", so it lets the render go ahead, otherwise there would be no log.<br>So a log in the body tells you that React has tried something, not that the user has seen it. For the latter, log in <code>useEffect</code>.",
   "gtVi": "Lần render bị hoãn có mức ưu tiên thấp. Khi chữ \"r\" tới lúc danh sách cho \"ca\" còn đang tính, React dừng, bỏ kết quả dở và làm lại với \"car\". Lúc đó dòng log đã in ra rồi.<br>• Thứ chưa làm xong thì không bao giờ được đưa lên trang. DevTools sẽ không thấy thay đổi nào cho \"ca\".<br>• Strict Mode lặp lại lần render với <b>cùng</b> props.<br>• <code>memo</code> so với props trước đó. \"ca\" khác \"c\" nên nó cho render, không thì đã chẳng có dòng log.<br>Vậy log trong thân hàm cho biết React đã thử, không cho biết người dùng đã thấy. Muốn biết điều sau thì log trong <code>useEffect</code>."
  },
  {
   "ch": 11,
   "nguon": "rx-11-2-key-identity",
   "en": "On a board, a card is dragged from \"Waiting\" to \"In progress\". The columns are two <code>&lt;Column&gt;</code> components, and the card has <code>key={card.id}</code> in both. A half-written comment in the card's state is gone after the move. Why?",
   "vi": "Trên bảng công việc, một thẻ được kéo từ \"Đang chờ\" sang \"Đang làm\". Hai cột là hai component <code>&lt;Column&gt;</code>, và ở cả hai thẻ đều có <code>key={card.id}</code>. Bình luận viết dở trong state của thẻ mất sau khi chuyển. Vì sao?",
   "pa": [
    [
     "Keys are compared within one parent, so the card is mounted anew",
     "Key chỉ được so trong cùng một cha, nên thẻ bị gắn mới lại"
    ],
    [
     "Dragging removes the DOM node, and the state is stored in the node",
     "Kéo thả gỡ nút DOM, mà state thì lưu trong nút đó"
    ],
    [
     "The key is used twice, so React resets both cards for safety",
     "Key bị dùng hai lần, nên React đặt lại cả hai thẻ cho an toàn"
    ],
    [
     "The card gets new props, and new props reset the local state",
     "Thẻ nhận props mới, mà props mới thì đặt lại state cục bộ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In the first column a child is missing, so React removes it with its state. In the second there is a new child, so React creates it. That both have the same key is noticed by no one.<br>• State lives in React's own tree, not in the DOM.<br>• At no time do two cards with this key stand under the same parent. And React does not reset for safety.<br>• New props leave the state alone. This belief leads many to write unnecessary effects.<br>Move the draft up to the board: <code>drafts[card.id]</code>. Then it belongs to the card, wherever that is displayed. Moving something in the tree while keeping its state is not possible in React with a key alone.",
   "gtVi": "Ở cột đầu thiếu đi một con, nên React gỡ nó cùng state. Ở cột sau có thêm một con, nên React tạo mới. Hai bên có cùng key thì cũng chẳng ai để ý.<br>• State nằm trong cây riêng của React, không nằm trong DOM.<br>• Không lúc nào có hai thẻ mang key này dưới cùng một cha. Và React cũng không đặt lại \"cho an toàn\".<br>• Props mới không đụng tới state. Niềm tin này khiến nhiều người viết ra những effect thừa.<br>Hãy đưa bản nháp lên cấp bảng: <code>drafts[card.id]</code>. Khi đó nó thuộc về thẻ, dù thẻ hiện ở đâu. Chỉ dùng key thì React không thể dời một phần của cây mà giữ được state."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "<code>Menu</code> is rendered into <code>document.body</code> and calls <code>useContext(ThemeContext)</code>. Which value does it get?<pre><code>&lt;ThemeContext value=\"light\"&gt;\n  &lt;ThemeContext value=\"dark\"&gt;\n    &lt;Card&gt;{createPortal(&lt;Menu /&gt;, document.body)}&lt;/Card&gt;\n  &lt;/ThemeContext&gt;\n&lt;/ThemeContext&gt;</code></pre>",
   "vi": "<code>Menu</code> được render vào <code>document.body</code> và gọi <code>useContext(ThemeContext)</code>. Nó nhận giá trị nào?<pre><code>&lt;ThemeContext value=\"light\"&gt;\n  &lt;ThemeContext value=\"dark\"&gt;\n    &lt;Card&gt;{createPortal(&lt;Menu /&gt;, document.body)}&lt;/Card&gt;\n  &lt;/ThemeContext&gt;\n&lt;/ThemeContext&gt;</code></pre>",
   "pa": [
    [
     "<code>\"dark\"</code>, from the nearest provider in the React tree",
     "<code>\"dark\"</code>, từ provider gần nhất trong cây React"
    ],
    [
     "<code>\"light\"</code>, from the provider nearest to the top of the page",
     "<code>\"light\"</code>, từ provider gần đầu trang nhất"
    ],
    [
     "The default value, as there is no provider above <code>body</code>",
     "Giá trị mặc định, vì phía trên <code>body</code> không có provider"
    ],
    [
     "None, as <code>useContext</code> throws an error inside a portal",
     "Không có, vì <code>useContext</code> ném lỗi trong portal"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>createPortal</code> changes only where the DOM nodes are placed. For React, <code>Menu</code> is still a child of <code>Card</code>, and going up from there the first provider is the one with <code>\"dark\"</code>.<br>• The nearest one decides, not the outermost.<br>• \"The default value\" follows the DOM. Context does not travel through the DOM; providers do not even leave a node there.<br>• Hooks work in a portal as anywhere else.<br>Events follow the React tree too: a click in the menu reaches the <code>onClick</code> of <code>Card</code>. That is often a surprise when the card opens a page on click. Then stop the event at the menu.",
   "gtVi": "<code>createPortal</code> chỉ đổi chỗ đặt các nút DOM. Với React, <code>Menu</code> vẫn là con của <code>Card</code>, và đi ngược lên từ đó thì provider đầu tiên là cái mang <code>\"dark\"</code>.<br>• Cái gần nhất quyết định, không phải cái ngoài cùng.<br>• \"Giá trị mặc định\" là đi theo DOM. Context không đi qua DOM; provider còn chẳng để lại nút nào ở đó.<br>• Hook chạy trong portal như ở mọi nơi khác.<br>Sự kiện cũng đi theo cây React: bấm trong menu thì <code>onClick</code> của <code>Card</code> cũng nhận. Hay gây bất ngờ khi bấm vào thẻ là mở trang. Khi đó hãy chặn sự kiện ngay tại menu."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "The skeleton never appears. For a second the user sees an empty list, then the data. What is the reason?<pre><code>function Slots() {\n  const [slots, setSlots] = useState([]);\n  useEffect(() =&gt; { loadSlots().then(setSlots); }, []);\n  return &lt;SlotList slots={slots} /&gt;;\n}\n\n&lt;Suspense fallback={&lt;Skeleton /&gt;}&gt;&lt;Slots /&gt;&lt;/Suspense&gt;</code></pre>",
   "vi": "Khung xương không bao giờ hiện. Trong một giây người dùng thấy danh sách trống, rồi mới có dữ liệu. Lý do là gì?<pre><code>function Slots() {\n  const [slots, setSlots] = useState([]);\n  useEffect(() =&gt; { loadSlots().then(setSlots); }, []);\n  return &lt;SlotList slots={slots} /&gt;;\n}\n\n&lt;Suspense fallback={&lt;Skeleton /&gt;}&gt;&lt;Slots /&gt;&lt;/Suspense&gt;</code></pre>",
   "pa": [
    [
     "<code>Slots</code> finishes rendering normally, so there is nothing to wait for",
     "<code>Slots</code> render xong bình thường, nên không có gì để chờ"
    ],
    [
     "<code>loadSlots</code> answers too fast, as fallbacks appear only after a full second",
     "<code>loadSlots</code> trả lời quá nhanh, vì fallback chỉ hiện sau tròn một giây"
    ],
    [
     "<code>Suspense</code> has to stand inside <code>Slots</code>, directly around <code>SlotList</code>",
     "<code>Suspense</code> phải nằm trong <code>Slots</code>, ngay quanh <code>SlotList</code>"
    ],
    [
     "<code>useState</code> starts with <code>[]</code>, and only <code>null</code> triggers the fallback",
     "<code>useState</code> khởi đầu là <code>[]</code>, mà chỉ <code>null</code> mới kích hoạt fallback"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Suspense</code> reacts when a component stops <b>while rendering</b> because something is not ready: through <code>use(promise)</code>, <code>lazy</code>, or <code>useSuspenseQuery</code>. An effect runs after rendering. By then <code>Slots</code> has long delivered its result, an empty list.<br>• There is no minimum time for a first load.<br>• The place does not matter as long as nothing inside suspends.<br>• The state's value means nothing to React. <code>null</code> would show an empty page.<br>Either stay with the effect and have a loading state of your own, <code>if (slots === null) return &lt;Skeleton /&gt;</code>, or load with <code>useSuspenseQuery</code> and leave the boundary as it is. A mixture of the two does not work.",
   "gtVi": "<code>Suspense</code> phản ứng khi một component dừng lại <b>trong lúc render</b> vì có thứ chưa sẵn sàng: qua <code>use(promise)</code>, <code>lazy</code> hoặc <code>useSuspenseQuery</code>. Effect chạy sau khi render. Lúc đó <code>Slots</code> đã đưa ra kết quả từ lâu, là danh sách trống.<br>• Lần tải đầu không có mức thời gian tối thiểu nào.<br>• Đặt ở đâu cũng vậy, khi bên trong không có gì suspend.<br>• Giá trị của state không có nghĩa gì với React. <code>null</code> thì hiện trang trống.<br>Hoặc vẫn dùng effect và tự có trạng thái tải, <code>if (slots === null) return &lt;Skeleton /&gt;</code>, hoặc tải bằng <code>useSuspenseQuery</code> và để nguyên ranh giới. Trộn nửa nọ nửa kia thì không chạy."
  },
  {
   "ch": 12,
   "nguon": "rx-12-2-transition",
   "en": "The search API allows one request per second. The page uses <code>useDeferredValue(q)</code> as the query key and still gets <code>429 Too Many Requests</code> on fast computers. What is missing?",
   "vi": "API tìm kiếm cho phép mỗi giây một request. Trang dùng <code>useDeferredValue(q)</code> làm query key mà trên máy nhanh vẫn nhận <code>429 Too Many Requests</code>. Thiếu cái gì?",
   "pa": [
    [
     "A debounce or throttle with a fixed time before the request",
     "Debounce hoặc throttle với thời gian cố định trước khi gọi"
    ],
    [
     "A second <code>useDeferredValue</code> applied to the deferred value",
     "Một <code>useDeferredValue</code> thứ hai áp lên giá trị đã hoãn"
    ],
    [
     "A <code>startTransition</code> around <code>setQ</code> in the <code>onChange</code> handler of the field",
     "Một <code>startTransition</code> quanh <code>setQ</code> trong hàm <code>onChange</code> của ô nhập"
    ],
    [
     "A <code>memo</code> around the list that displays the results",
     "Một <code>memo</code> quanh danh sách hiện kết quả"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>useDeferredValue</code> waits until the computer has time, not for a number of milliseconds. A fast machine always has time, so every letter gets through as its own value and starts a request.<br>• Deferring twice is again \"as soon as there is time\".<br>• A transition also changes only the priority of rendering. With a controlled input it makes typing itself sluggish as well.<br>• <code>memo</code> saves rendering and does not influence the network.<br>Rendering slow: <code>useDeferredValue</code>. Too many requests: a timer. Often you want both. And treat 429 with a pause before the next attempt, since other tabs share the same limit.",
   "gtVi": "<code>useDeferredValue</code> chờ tới khi máy rảnh, không chờ một số mili giây. Máy nhanh thì lúc nào cũng rảnh, nên chữ cái nào cũng lọt qua thành một giá trị riêng và phát một request.<br>• Hoãn hai lần thì vẫn là \"rảnh là làm\".<br>• Transition cũng chỉ đổi mức ưu tiên của việc render. Với ô có điều khiển, nó còn làm chính việc gõ bị ì.<br>• <code>memo</code> đỡ việc render, không ảnh hưởng tới mạng.<br>Render chậm thì dùng <code>useDeferredValue</code>. Quá nhiều request thì dùng đồng hồ. Nhiều khi cần cả hai. Gặp 429 thì nghỉ một lúc rồi mới thử lại, vì các tab khác cũng chung giới hạn đó."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "The button never shows \"Saving…\", although the action takes two seconds. What do you change?<pre><code>function NoteForm() {\n  const { pending } = useFormStatus();\n  return (\n    &lt;form action={saveNote}&gt;\n      &lt;textarea name=\"note\" /&gt;\n      &lt;button&gt;{pending ? \"Saving…\" : \"Save\"}&lt;/button&gt;\n    &lt;/form&gt;\n  );\n}</code></pre>",
   "vi": "Nút không bao giờ hiện \"Đang lưu…\" dù action mất hai giây. Bạn sửa gì?<pre><code>function NoteForm() {\n  const { pending } = useFormStatus();\n  return (\n    &lt;form action={saveNote}&gt;\n      &lt;textarea name=\"note\" /&gt;\n      &lt;button&gt;{pending ? \"Saving…\" : \"Save\"}&lt;/button&gt;\n    &lt;/form&gt;\n  );\n}</code></pre>",
   "pa": [
    [
     "Move the button and the hook to a component inside the form",
     "Chuyển nút cùng hook sang một component nằm trong form"
    ],
    [
     "Give the form an <code>id</code> and pass it to <code>useFormStatus(id)</code>",
     "Cho form một <code>id</code> rồi truyền vào <code>useFormStatus(id)</code>"
    ],
    [
     "Use <code>onSubmit={saveNote}</code>, as the hook listens to events",
     "Dùng <code>onSubmit={saveNote}</code>, vì hook nghe các sự kiện"
    ],
    [
     "Return <code>{ pending: true }</code> from <code>saveNote</code> before the request starts",
     "Trả về <code>{ pending: true }</code> từ <code>saveNote</code> trước khi gửi request"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>useFormStatus</code> asks the nearest <code>&lt;form&gt;</code> <b>above</b> the component. <code>NoteForm</code> renders the form itself, so there is none above it, and <code>pending</code> stays <code>false</code>. A <code>&lt;SaveButton /&gt;</code> inside the form has one.<br>• The hook takes no parameters.<br>• With <code>onSubmit</code> React does not know the action at all, and the hook never reports anything.<br>• A function returns once. When <code>saveNote</code> returns, it is finished.<br>If you prefer to keep everything in one component, <code>useActionState</code> gives you <code>isPending</code> right there. <code>useFormStatus</code> is meant for reusable buttons which should work in any form without props.",
   "gtVi": "<code>useFormStatus</code> hỏi <code>&lt;form&gt;</code> gần nhất ở <b>phía trên</b> component. <code>NoteForm</code> tự vẽ ra form, nên phía trên nó không có form nào, và <code>pending</code> luôn là <code>false</code>. Một <code>&lt;SaveButton /&gt;</code> nằm trong form thì có.<br>• Hook này không nhận tham số.<br>• Dùng <code>onSubmit</code> thì React không hề biết tới action, và hook chẳng bao giờ báo gì.<br>• Hàm chỉ trả về một lần. <code>saveNote</code> trả về nghĩa là đã xong.<br>Muốn giữ mọi thứ trong một component thì <code>useActionState</code> cho bạn <code>isPending</code> ngay tại đó. <code>useFormStatus</code> dành cho nút dùng lại nhiều nơi, đặt vào form nào cũng chạy mà không cần prop."
  },
  {
   "ch": 12,
   "nguon": "rx-12-4-compiler-rsc",
   "en": "<code>DoctorCard.tsx</code> begins with <code>\"use client\"</code> and imports <code>getDoctor</code> from <code>db.ts</code>. The build stops because <code>db.ts</code> contains <code>import \"server-only\"</code>. What would happen if you simply deleted that line?",
   "vi": "<code>DoctorCard.tsx</code> mở đầu bằng <code>\"use client\"</code> và import <code>getDoctor</code> từ <code>db.ts</code>. Build dừng vì <code>db.ts</code> có <code>import \"server-only\"</code>. Nếu cứ xoá dòng đó đi thì sao?",
   "pa": [
    [
     "<code>db.ts</code> and its imports would be bundled for the browser",
     "<code>db.ts</code> cùng những gì nó import sẽ bị đóng gói cho trình duyệt"
    ],
    [
     "<code>getDoctor</code> would run on the server and send back the result",
     "<code>getDoctor</code> sẽ chạy trên máy chủ rồi gửi kết quả về"
    ],
    [
     "<code>DoctorCard</code> would turn into a Server Component by itself",
     "<code>DoctorCard</code> sẽ tự chuyển thành Server Component"
    ],
    [
     "<code>getDoctor</code> would be removed, as the browser cannot use it",
     "<code>getDoctor</code> sẽ bị loại bỏ, vì trình duyệt không dùng được"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>\"use client\"</code> applies to the file <b>and everything it imports</b>. The line <code>server-only</code> is a guard that somebody put there on purpose. Without it the bundler tries to pack the database driver, and any secret written in the file ends up in public JavaScript.<br>• Only functions marked <code>\"use server\"</code> are called over the network. An import does not become a request.<br>• The type is decided by the directive, not by what the file needs.<br>• The bundler sees that the function is used and keeps it.<br>Load the data in the Server Component above and pass on the few fields the card shows. If the card has to load something later on a click, use an API route or a Server Action.",
   "gtVi": "<code>\"use client\"</code> áp cho tệp đó <b>và mọi thứ nó import</b>. Dòng <code>server-only</code> là lính gác do ai đó cố ý đặt. Bỏ đi thì bundler cố đóng gói cả driver CSDL, và bí mật nào viết trong tệp sẽ nằm trong JavaScript công khai.<br>• Chỉ hàm đánh dấu <code>\"use server\"</code> mới được gọi qua mạng. Một lệnh import không tự biến thành request.<br>• Loại component do chỉ thị quyết định, không do tệp cần gì.<br>• Bundler thấy hàm có được dùng nên giữ lại.<br>Hãy tải dữ liệu ở Server Component phía trên rồi truyền xuống vài trường mà thẻ hiện. Nếu thẻ phải tải thêm khi có người bấm thì dùng API route hoặc Server Action."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "In a medicine search, the arrow keys move the highlight, and choosing a medicine adds it to the prescription. The requirement says: \"Nothing may be added without confirmation.\" Which handler fits?",
   "vi": "Trong ô tìm thuốc, phím mũi tên dời dòng tô sáng, còn chọn một thuốc thì thêm nó vào đơn. Yêu cầu ghi: \"Không được thêm gì khi chưa xác nhận.\" Hàm xử lý nào hợp?",
   "pa": [
    [
     "<code>if (key === \"ArrowDown\") highlight(next); if (key === \"Enter\") add(items[active]);</code>",
     "<code>if (key === \"ArrowDown\") highlight(next); if (key === \"Enter\") add(items[active]);</code>"
    ],
    [
     "<code>if (key === \"ArrowDown\") { highlight(next); add(items[next]); }</code>",
     "<code>if (key === \"ArrowDown\") { highlight(next); add(items[next]); }</code>"
    ],
    [
     "<code>if (key === \"ArrowDown\") highlight(next); if (key === \"Tab\") add(items[active]);</code>",
     "<code>if (key === \"ArrowDown\") highlight(next); if (key === \"Tab\") add(items[active]);</code>"
    ],
    [
     "<code>if (key === \"ArrowDown\") highlight(next); // and add(items[active]) in onBlur</code>",
     "<code>if (key === \"ArrowDown\") highlight(next); // and add(items[active]) in onBlur</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Highlighting and choosing are two things. The arrows only look around, Enter says \"this one\".<br>• Adding on every arrow key puts each medicine passed on the way into the prescription. \"Selection follows focus\" is fine for tabs, where nothing is lost by it.<br>• Tab means \"go to the next field\". Some comboboxes do accept with Tab, but nobody presses it as a confirmation here.<br>• <code>onBlur</code> also fires when the user clicks somewhere else or changes windows.<br>Escape must close the list without choosing. And in Vietnamese check <code>isComposing</code> before handling Enter, since the key may only complete a word.",
   "gtVi": "Tô sáng và chọn là hai việc khác nhau. Mũi tên chỉ để xem qua, Enter mới nói \"lấy cái này\".<br>• Thêm ở mỗi phím mũi tên là đưa hết các thuốc lướt qua vào đơn. \"Chọn theo tiêu điểm\" hợp với tab, nơi làm vậy chẳng mất gì.<br>• Tab nghĩa là \"sang ô kế tiếp\". Có combobox nhận chọn bằng Tab, nhưng ở đây không ai bấm nó để xác nhận.<br>• <code>onBlur</code> cũng chạy khi người dùng bấm ra chỗ khác hoặc đổi cửa sổ.<br>Escape phải đóng danh sách mà không chọn gì. Với tiếng Việt, hãy kiểm <code>isComposing</code> trước khi xử lý Enter, vì phím đó có thể chỉ để hoàn tất một từ."
  },
  {
   "ch": 13,
   "nguon": "rx-13-3-danh-sach-dai",
   "en": "A virtual list calculates <code>top = index * 48</code>. Since long names wrap onto a second line, rows overlap, and the further down you scroll, the less \"jump to patient 900\" hits the right place. What fixes the cause?",
   "vi": "Danh sách ảo hoá tính <code>top = index * 48</code>. Từ khi tên dài xuống dòng thứ hai, các dòng đè lên nhau, và càng cuộn xuống thì \"nhảy tới bệnh nhân 900\" càng lệch. Cách nào sửa đúng nguyên nhân?",
   "pa": [
    [
     "Measure each row, and add up the real heights for <code>top</code>",
     "Đo từng dòng, rồi cộng chiều cao thật để ra <code>top</code>"
    ],
    [
     "Render more rows above and below the visible area",
     "Render thêm dòng ở phía trên và dưới vùng nhìn thấy"
    ],
    [
     "Use the patient ID as the key of each row",
     "Dùng ID bệnh nhân làm key của mỗi dòng"
    ],
    [
     "Replace 48 with 96, the height of a wrapped row",
     "Thay 48 bằng 96, chiều cao của dòng bị xuống hàng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The formula is right only if every row is 48 pixels high. Each wrapped row adds an error, and the errors add up: after 200 of them you are 200 lines off. So the position must be the sum of the real heights. TanStack Virtual does this with <code>measureElement</code> plus an <code>estimateSize</code> for rows not seen yet.<br>• More rows (<code>overscan</code>) help against white flashes when scrolling fast. They are placed wrongly as well.<br>• The key keeps state with the right patient. Positions do not depend on it.<br>• With 96 nothing overlaps any more. Instead there are gaps under all the short names.<br>The alternative is a decision about design: keep names on one line with <code>text-overflow: ellipsis</code>. Then 48 is right again, and the list is simpler and faster.",
   "gtVi": "Công thức chỉ đúng khi dòng nào cũng cao 48 pixel. Mỗi dòng bị xuống hàng thêm một chút sai, và sai số cộng dồn: sau 200 dòng như vậy là lệch 200 hàng chữ. Vậy vị trí phải là tổng chiều cao thật. TanStack Virtual làm việc này bằng <code>measureElement</code>, kèm <code>estimateSize</code> cho dòng chưa thấy.<br>• Thêm dòng (<code>overscan</code>) giúp đỡ nháy trắng khi cuộn nhanh. Các dòng đó cũng nằm sai chỗ.<br>• Key giữ state đi đúng với bệnh nhân. Vị trí không phụ thuộc vào nó.<br>• Dùng 96 thì hết đè nhau. Đổi lại là khoảng trống dưới mọi tên ngắn.<br>Cách khác là quyết định về thiết kế: giữ tên trên một dòng bằng <code>text-overflow: ellipsis</code>. Khi đó 48 lại đúng, danh sách đơn giản và nhanh hơn."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "An examination costs 350,000 Vietnamese dong for everyone. A visitor from Germany should read the number in the German way of writing. Which call is right?<pre><code>const locale = navigator.language; // \"de-DE\"</code></pre>",
   "vi": "Một lần khám giá 350.000 đồng với mọi người. Khách từ Đức nên đọc con số theo cách viết của Đức. Lời gọi nào đúng?<pre><code>const locale = navigator.language; // \"de-DE\"</code></pre>",
   "pa": [
    [
     "<code>new Intl.NumberFormat(locale, { style: \"currency\", currency: \"VND\" })</code>",
     "<code>new Intl.NumberFormat(locale, { style: \"currency\", currency: \"VND\" })</code>"
    ],
    [
     "<code>new Intl.NumberFormat(locale, { style: \"currency\", currency: currencyOf(locale) })</code>",
     "<code>new Intl.NumberFormat(locale, { style: \"currency\", currency: currencyOf(locale) })</code>"
    ],
    [
     "<code>new Intl.NumberFormat(\"vi-VN\", { style: \"currency\", currency: locale })</code>",
     "<code>new Intl.NumberFormat(\"vi-VN\", { style: \"currency\", currency: locale })</code>"
    ],
    [
     "<code>new Intl.NumberFormat(locale, { style: \"currency\" })</code>",
     "<code>new Intl.NumberFormat(locale, { style: \"currency\" })</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two separate questions: how does the reader write numbers (<code>locale</code>), and what money is it (<code>currency</code>). The first depends on the visitor, the second on the price.<br>• Taking the currency from the visitor turns 350,000 dong into 350,000 euros. The format is perfect and the price is wrong by a factor of thousands.<br>• <code>\"de-DE\"</code> is not a currency code. This throws a <code>RangeError</code>.<br>• Without <code>currency</code> you get a <code>TypeError</code>. The browser does not guess, and that is a good thing.<br>If you want to offer euros, convert with an exchange rate on the server first and then format the result with <code>currency: \"EUR\"</code>. Formatting never converts.",
   "gtVi": "Đây là hai câu hỏi tách nhau: người đọc viết số thế nào (<code>locale</code>), và đó là tiền gì (<code>currency</code>). Câu đầu tuỳ khách, câu sau tuỳ giá.<br>• Lấy loại tiền theo khách là biến 350.000 đồng thành 350.000 euro. Định dạng thì hoàn hảo, giá thì sai hàng nghìn lần.<br>• <code>\"de-DE\"</code> không phải mã tiền tệ. Cái này ném <code>RangeError</code>.<br>• Thiếu <code>currency</code> thì nhận <code>TypeError</code>. Trình duyệt không đoán, và như vậy là tốt.<br>Muốn hiện giá euro thì đổi theo tỷ giá ở máy chủ trước, rồi định dạng kết quả với <code>currency: \"EUR\"</code>. Định dạng không bao giờ quy đổi giúp bạn."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "Receptionists do not see the \"Delete doctor\" button. Your lead asks: \"Prove that they cannot delete a doctor.\" Which test is the proof?",
   "vi": "Tiếp tân không thấy nút \"Xoá bác sĩ\". Trưởng nhóm bảo: \"Chứng minh là họ không xoá được bác sĩ.\" Test nào là bằng chứng?",
   "pa": [
    [
     "Send <code>DELETE /doctors/7</code> with a receptionist's token and expect 403",
     "Gửi <code>DELETE /doctors/7</code> bằng token của tiếp tân và mong đợi 403"
    ],
    [
     "Render the page as a receptionist and expect no Delete button",
     "Render trang với vai tiếp tân và mong đợi không có nút Xoá"
    ],
    [
     "Open <code>/admin/doctors</code> as a receptionist and expect a redirect to <code>/</code>",
     "Mở <code>/admin/doctors</code> với vai tiếp tân và mong đợi bị chuyển về <code>/</code>"
    ],
    [
     "Search the bundle for <code>deleteDoctor</code> and expect no match",
     "Tìm <code>deleteDoctor</code> trong gói build và mong đợi không thấy"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Everything in the browser can be bypassed: with DevTools or <code>curl</code> you can send any request without a button. Only the server can refuse, so the test has to ask the server.<br>• A missing button is good for a tidy page. It says nothing about the API.<br>• A redirect in the router says nothing about the API either. Whoever sends the request directly never comes past it.<br>• Removing the function from the bundle would only hide the address, and addresses can be guessed. It is also needed for the admins.<br>Use a valid receptionist's token. Without any token you get 401, and that would only prove that strangers are kept out. Check the database afterwards too: is doctor 7 still there?",
   "gtVi": "Mọi thứ trong trình duyệt đều vòng qua được: có DevTools hoặc <code>curl</code> là gửi được request bất kỳ mà không cần nút. Chỉ máy chủ mới từ chối được, nên test phải hỏi máy chủ.<br>• Không có nút thì trang gọn gàng. Nó không nói gì về API.<br>• Chuyển hướng ở router cũng không nói gì về API. Ai gửi thẳng request thì không hề đi qua đó.<br>• Bỏ hàm khỏi gói chỉ giấu được địa chỉ, mà địa chỉ thì đoán được. Hơn nữa quản trị viên vẫn cần nó.<br>Hãy dùng token hợp lệ của tiếp tân. Không có token thì nhận 401, và như vậy chỉ chứng minh người lạ bị chặn. Sau đó kiểm cả CSDL: bác sĩ số 7 còn không?"
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "In a hotel, the Wi-Fi answers <b>every</b> request with its own login page, status 200. Your app then crashes deep inside a component. Which check in <code>request()</code> catches this first, before <code>res.json()</code>?",
   "vi": "Ở khách sạn, Wi-Fi trả lời <b>mọi</b> request bằng trang đăng nhập của nó, mã 200. Ứng dụng của bạn sau đó sập tận sâu trong một component. Phép kiểm nào trong <code>request()</code> bắt được chuyện này sớm nhất, trước <code>res.json()</code>?",
   "pa": [
    [
     "<code>res.headers.get(\"content-type\")?.includes(\"application/json\")</code>",
     "<code>res.headers.get(\"content-type\")?.includes(\"application/json\")</code>"
    ],
    [
     "<code>res.headers.get(\"accept\")?.includes(\"application/json\")</code>",
     "<code>res.headers.get(\"accept\")?.includes(\"application/json\")</code>"
    ],
    [
     "<code>res.ok &amp;&amp; res.status === 200</code>",
     "<code>res.ok &amp;&amp; res.status === 200</code>"
    ],
    [
     "<code>res.body !== null</code>",
     "<code>res.body !== null</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Content-Type</code> states what the body <b>is</b>. A login page says <code>text/html</code>, so you can stop with an understandable message, for instance \"No proper connection to the clinic\".<br>• <code>Accept</code> is what you <b>asked for</b>, and it belongs to the request. On a response it is <code>null</code>, so this check would reject everything.<br>• The status is 200, and that is what makes the case tricky.<br>• The body is there, it just contains the wrong thing.<br>The header can lie as well, so a schema check afterwards still makes sense. The two answer different questions: is it JSON, and is it <b>our</b> JSON?",
   "gtVi": "<code>Content-Type</code> cho biết phần thân <b>là gì</b>. Trang đăng nhập ghi <code>text/html</code>, nên bạn dừng lại được với lời nhắn dễ hiểu, chẳng hạn \"Chưa kết nối được tới phòng khám\".<br>• <code>Accept</code> là thứ bạn <b>đã yêu cầu</b>, và nó thuộc về request. Trên phản hồi nó là <code>null</code>, nên phép kiểm này sẽ từ chối tất cả.<br>• Mã là 200, chính vì vậy ca này mới khó.<br>• Phần thân có đó, chỉ là chứa nhầm thứ.<br>Header cũng có thể sai, nên kiểm bằng schema ở bước sau vẫn đáng làm. Hai phép kiểm trả lời hai câu khác nhau: có phải JSON không, và có phải JSON <b>của mình</b> không?"
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "Production reports an error that never occurs with <code>npm run dev</code>. How do you get closest to what the visitors' browsers are running, on your own machine?",
   "vi": "Production báo một lỗi không bao giờ xảy ra với <code>npm run dev</code>. Làm sao để trên máy mình chạy được thứ gần nhất với thứ trình duyệt của khách đang chạy?",
   "pa": [
    [
     "<code>npm run build &amp;&amp; npx vite preview</code>",
     "<code>npm run build &amp;&amp; npx vite preview</code>"
    ],
    [
     "<code>NODE_ENV=production npm run dev</code>",
     "<code>NODE_ENV=production npm run dev</code>"
    ],
    [
     "<code>npm run dev -- --force</code>",
     "<code>npm run dev -- --force</code>"
    ],
    [
     "<code>npx tsc -b &amp;&amp; npm run dev</code>",
     "<code>npx tsc -b &amp;&amp; npm run dev</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>vite build</code> creates the minified, split files, and <code>vite preview</code> serves just these. That includes the differences that cause such bugs: <code>import.meta.env.PROD</code>, no Strict Mode double calls, changed order of the CSS, code removed as unused, lazy files.<br>• The variable changes the mode of some libraries. The dev server still delivers single unbundled files.<br>• <code>--force</code> renews the cache of prepared dependencies. It helps with strange errors after an update, in development.<br>• <code>tsc</code> checks types and does not change what runs.<br>Use the same environment values as in production, because <code>VITE_…</code> is written into the files while building. And switch on <code>build.sourcemap</code>, so that the stack trace shows your lines, not <code>index-a1b2.js:1:48213</code>.",
   "gtVi": "<code>vite build</code> tạo ra các tệp đã nén và tách nhỏ, <code>vite preview</code> phục vụ đúng những tệp đó. Như vậy có đủ các khác biệt gây ra loại lỗi này: <code>import.meta.env.PROD</code>, không còn gọi hai lần của Strict Mode, thứ tự CSS đổi, mã bị loại vì tưởng không dùng, các tệp lazy.<br>• Biến đó đổi chế độ của vài thư viện. Máy chủ dev vẫn giao từng tệp lẻ chưa đóng gói.<br>• <code>--force</code> làm mới cache của các thư viện chuẩn bị sẵn. Nó có ích khi gặp lỗi lạ sau khi nâng cấp, trong lúc phát triển.<br>• <code>tsc</code> kiểm kiểu, không đổi thứ được chạy.<br>Hãy dùng cùng giá trị môi trường như production, vì <code>VITE_…</code> được ghi thẳng vào tệp lúc build. Và bật <code>build.sourcemap</code> để stack trace chỉ ra dòng của bạn chứ không phải <code>index-a1b2.js:1:48213</code>."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "An signs out while his profile is still loading. Binh signs in, and then An's profile arrives and appears on Binh's page. Choose TWO changes, each of which prevents this.",
   "vi": "An đăng xuất khi hồ sơ của anh còn đang tải. Bình đăng nhập, rồi hồ sơ của An về tới và hiện trên trang của Bình. Chọn HAI thay đổi mà mỗi cái đều ngăn được chuyện này.",
   "pa": [
    [
     "Remember the session ID when sending, and drop the answer if it has changed",
     "Nhớ ID phiên lúc gửi, và bỏ câu trả lời nếu ID đã đổi"
    ],
    [
     "File the answer under <code>[\"profile\", sessionId]</code>, and read only one's own key",
     "Cất câu trả lời dưới <code>[\"profile\", sessionId]</code>, và chỉ đọc key của mình"
    ],
    [
     "Empty the store in the sign-out function, right after the token is deleted",
     "Làm rỗng store trong hàm đăng xuất, ngay sau khi xoá token"
    ],
    [
     "Hide the profile area until the sign-out request has been completed",
     "Ẩn vùng hồ sơ cho tới khi request đăng xuất hoàn tất"
    ]
   ],
   "so_dung": 2,
   "gtEn": "The dangerous answer comes <b>after</b> the change of user. So either it is recognised as late, or it is put in a place where Binh does not look.<br>• Emptying the store is right and necessary. But the late answer fills it again afterwards. Most people stop here, because in a quick test it seems to work.<br>• Hiding ends when the sign-out is completed. An's answer may take longer than that.<br>In practice you do both and abort running requests as well, with an <code>AbortController</code> per session or <code>queryClient.cancelQueries()</code> before <code>clear()</code>. For the test: hold An's response back, switch users, then release it.",
   "gtVi": "Câu trả lời nguy hiểm về <b>sau</b> khi đã đổi người. Vậy hoặc nó bị nhận ra là về trễ, hoặc nó được cất vào chỗ Bình không nhìn tới.<br>• Làm rỗng store là đúng và cần. Nhưng câu trả lời về trễ sẽ lấp nó lại. Phần lớn mọi người dừng ở đây, vì thử nhanh thì thấy có vẻ ổn.<br>• Việc ẩn kết thúc khi đăng xuất xong. Câu trả lời của An có thể còn lâu hơn thế.<br>Thực tế thì làm cả hai, và huỷ luôn các request đang chạy, bằng một <code>AbortController</code> cho mỗi phiên hoặc <code>queryClient.cancelQueries()</code> trước <code>clear()</code>. Còn khi viết test: giữ phản hồi của An lại, đổi người dùng, rồi mới thả ra."
  }
 ],
 "lap_trinh": []
});
