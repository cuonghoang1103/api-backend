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
   "en": "<p><b>Section 0</b> · What does this code print?</p><pre><code>const [first, ...rest] = [\"A\", \"B\", \"C\"];\nconsole.log(first + rest.length);</code></pre>",
   "vi": "<p><b>Mục 0</b> · Đoạn mã in ra gì?</p><pre><code>const [first, ...rest] = [\"A\", \"B\", \"C\"];\nconsole.log(first + rest.length);</code></pre>",
   "pa": [
    [
     "A2",
     "A2"
    ],
    [
     "A3",
     "A3"
    ],
    [
     "B2",
     "B2"
    ],
    [
     "A1",
     "A1"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A2</b> Rest collects two items.<br><b>A3</b> The first item is excluded.<br><b>B2</b> First starts at index zero.<br><b>A1</b> Both B and C remain.",
   "gtVi": "<b>A2</b> Rest gom hai mục.<br><b>A3</b> Mục đầu bị loại.<br><b>B2</b> First bắt đầu ở chỉ số 0.<br><b>A1</b> Cả B và C còn lại."
  },
  {
   "ch": 0,
   "nguon": "rx-0-3-js-cho-react",
   "en": "<p><b>Section 0</b> · What does this code print?</p><pre><code>const data = {name: \"red\", size: 2};\nconst next = {...data, size: 4};\nconsole.log(data.size, next.size);</code></pre>",
   "vi": "<p><b>Mục 0</b> · Đoạn mã in ra gì?</p><pre><code>const data = {name: \"red\", size: 2};\nconst next = {...data, size: 4};\nconsole.log(data.size, next.size);</code></pre>",
   "pa": [
    [
     "2 4",
     "2 4"
    ],
    [
     "4 4",
     "4 4"
    ],
    [
     "2 2",
     "2 2"
    ],
    [
     "4 2",
     "4 2"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>2 4</b> The later property wins in the copy.<br><b>4 4</b> The source stays intact.<br><b>2 2</b> The explicit size overrides the spread.<br><b>4 2</b> The objects are reversed here.",
   "gtVi": "<b>2 4</b> Thuộc tính sau thắng trong bản sao.<br><b>4 4</b> Nguồn giữ nguyên.<br><b>2 2</b> Size viết sau ghi đè spread.<br><b>4 2</b> Hai object bị đảo."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "<p><b>Section 0</b> · A JSX expression uses <code>items.map(x =&gt; &lt;li&gt;{x}&lt;/li&gt;)</code>. Items are unique stable strings. What is missing?</p>",
   "vi": "<p><b>Mục 0</b> · JSX dùng <code>items.map(x =&gt; &lt;li&gt;{x}&lt;/li&gt;)</code>. Các mục là chuỗi duy nhất ổn định. Thiếu gì?</p>",
   "pa": [
    [
     "A key on each li",
     "Key trên từng li"
    ],
    [
     "A key on the outer ul",
     "Key trên ul ngoài"
    ],
    [
     "A ref on every string",
     "Ref trên từng chuỗi"
    ],
    [
     "A state for each label",
     "State cho từng nhãn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A key on each li</b> It lets React match siblings.<br><b>A key on the outer ul</b> It cannot identify each child.<br><b>A ref on every string</b> Refs serve a different purpose.<br><b>A state for each label</b> Labels already come from input.",
   "gtVi": "<b>Key trên từng li</b> Key giúp React ghép các mục ngang hàng.<br><b>Key trên ul ngoài</b> Nó không định danh từng con.<br><b>Ref trên từng chuỗi</b> Ref có mục đích khác.<br><b>State cho từng nhãn</b> Nhãn đã có trong đầu vào."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "<p><b>Chapter 1</b> · A parent renders <code>&lt;Badge label=\"A\" {...props} /&gt;</code> and props contains label B. Which label reaches Badge?</p>",
   "vi": "<p><b>Chương 1</b> · Parent render <code>&lt;Badge label=\"A\" {...props} /&gt;</code> và props chứa label B. Badge nhận nhãn nào?</p>",
   "pa": [
    [
     "B from the spread",
     "B từ spread"
    ],
    [
     "A from the literal",
     "A từ literal"
    ],
    [
     "Both as an array",
     "Cả hai trong mảng"
    ],
    [
     "Neither as undefined",
     "Không nhãn nào, nhận undefined"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>B from the spread</b> The later assignment wins.<br><b>A from the literal</b> The spread comes later.<br><b>Both as an array</b> Duplicate props overwrite.<br><b>Neither as undefined</b> The final value is present.",
   "gtVi": "<b>B từ spread</b> Lần gán sau thắng.<br><b>A từ literal</b> Spread đứng sau.<br><b>Cả hai trong mảng</b> Prop trùng ghi đè nhau.<br><b>Không nhãn nào, nhận undefined</b> Giá trị cuối có tồn tại."
  },
  {
   "ch": 1,
   "nguon": "rx-1-3-danh-sach",
   "en": "<p><b>Chapter 1</b> · A table groups records by day. The same record IDs can appear under different days. When is reusing the ID as key valid?</p>",
   "vi": "<p><b>Chương 1</b> · Bảng nhóm bản ghi theo ngày, ID có thể lặp giữa ngày. Khi nào được dùng lại ID làm key?</p>",
   "pa": [
    [
     "Each day has separate siblings",
     "Mỗi ngày có nhóm con riêng"
    ],
    [
     "Rows share one flat array",
     "Dòng cùng một mảng phẳng"
    ],
    [
     "Every row has the same parent",
     "Mọi dòng có cùng parent"
    ],
    [
     "The day names are hidden",
     "Tên ngày bị ẩn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Each day has separate siblings</b> Keys need sibling uniqueness.<br><b>Rows share one flat array</b> Repeated IDs collide there.<br><b>Every row has the same parent</b> They belong to one key scope.<br><b>The day names are hidden</b> Visibility does not set scope.",
   "gtVi": "<b>Mỗi ngày có nhóm con riêng</b> Key cần duy nhất giữa các mục ngang hàng.<br><b>Dòng cùng một mảng phẳng</b> ID lặp sẽ xung đột.<br><b>Mọi dòng có cùng parent</b> Chúng cùng phạm vi key.<br><b>Tên ngày bị ẩn</b> Hiển thị không quyết định phạm vi."
  },
  {
   "ch": 1,
   "nguon": "rx-1-4-chia-nho",
   "en": "<p><b>Chapter 1</b> · A dashboard renders the same panel twice with different titles. Where should the titles come from?</p>",
   "vi": "<p><b>Chương 1</b> · Dashboard render panel hai lần với tiêu đề khác nhau. Tiêu đề nên lấy từ đâu?</p>",
   "pa": [
    [
     "A prop per panel",
     "Prop riêng từng panel"
    ],
    [
     "One mutable global",
     "Một biến global mutable"
    ],
    [
     "A single fixed literal",
     "Một literal cố định"
    ],
    [
     "A random title on render",
     "Tiêu đề ngẫu nhiên khi render"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A prop per panel</b> Each instance receives its own title.<br><b>One mutable global</b> Both instances can read the same value.<br><b>A single fixed literal</b> Both panels would match.<br><b>A random title on render</b> The value becomes unstable.",
   "gtVi": "<b>Prop riêng từng panel</b> Mỗi instance nhận tiêu đề riêng.<br><b>Một biến global mutable</b> Hai instance có thể đọc cùng giá trị.<br><b>Một literal cố định</b> Hai panel sẽ giống nhau.<br><b>Tiêu đề ngẫu nhiên khi render</b> Giá trị trở nên bất ổn."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "<p><b>Chapter 2</b> · A handler calls <code>setN(v =&gt; v * 2)</code> then <code>setN(v =&gt; v + 1)</code>. Starting at 3, what value is queued for the next render?</p>",
   "vi": "<p><b>Chương 2</b> · Handler gọi <code>setN(v =&gt; v * 2)</code> rồi <code>setN(v =&gt; v + 1)</code>. Từ 3, giá trị cho lần render tới là gì?</p>",
   "pa": [
    [
     "7",
     "7"
    ],
    [
     "8",
     "8"
    ],
    [
     "6",
     "6"
    ],
    [
     "4",
     "4"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>7</b> The second updater receives six.<br><b>8</b> This reverses the order.<br><b>6</b> The addition still runs.<br><b>4</b> The first update is included.",
   "gtVi": "<b>7</b> Updater thứ hai nhận 6.<br><b>8</b> Cách này đảo thứ tự.<br><b>6</b> Phép cộng vẫn chạy.<br><b>4</b> Cập nhật đầu được tính."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "<p><b>Chapter 2</b> · A child calls <code>onRemove(id)</code> in a click handler. A parent supplies <code>onRemove={() =&gt; remove(activeId)}</code>. What is the risk?</p>",
   "vi": "<p><b>Chương 2</b> · Con gọi <code>onRemove(id)</code> trong click handler. Parent truyền <code>onRemove={() =&gt; remove(activeId)}</code>. Rủi ro là gì?</p>",
   "pa": [
    [
     "The active row may be removed",
     "Dòng đang active có thể bị xoá"
    ],
    [
     "Both IDs are always removed",
     "Cả hai ID luôn bị xoá"
    ],
    [
     "The callback cannot run",
     "Callback không chạy được"
    ],
    [
     "The ID becomes the event object",
     "ID trở thành object sự kiện"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The active row may be removed</b> The wrapper ignores the argument.<br><b>Both IDs are always removed</b> There is one remove call.<br><b>The callback cannot run</b> Extra arguments are allowed in JavaScript.<br><b>The ID becomes the event object</b> The child passes its own ID.",
   "gtVi": "<b>Dòng đang active có thể bị xoá</b> Wrapper bỏ qua đối số.<br><b>Cả hai ID luôn bị xoá</b> Chỉ gọi remove một lần.<br><b>Callback không chạy được</b> JavaScript cho phép đối số thừa.<br><b>ID trở thành object sự kiện</b> Con truyền ID của mình."
  },
  {
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "en": "<p><b>Chapter 2</b> · What does this code print?</p><pre><code>const rows = [{id: 1}, {id: 2}];\nconst next = rows.filter(x =&gt; x.id !== 1);\nconsole.log(rows.length, next[0] === rows[1]);</code></pre>",
   "vi": "<p><b>Chương 2</b> · Đoạn mã in ra gì?</p><pre><code>const rows = [{id: 1}, {id: 2}];\nconst next = rows.filter(x =&gt; x.id !== 1);\nconsole.log(rows.length, next[0] === rows[1]);</code></pre>",
   "pa": [
    [
     "2 true",
     "2 true"
    ],
    [
     "1 true",
     "1 true"
    ],
    [
     "2 false",
     "2 false"
    ],
    [
     "1 false",
     "1 false"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>2 true</b> Filter preserves surviving references.<br><b>1 true</b> Filter leaves the input length intact.<br><b>2 false</b> The objects are shared.<br><b>1 false</b> Neither mutation nor cloning occurs.",
   "gtVi": "<b>2 true</b> Filter giữ tham chiếu còn lại.<br><b>1 true</b> Filter giữ độ dài đầu vào.<br><b>2 false</b> Object được dùng chung.<br><b>1 false</b> Không sửa hay sao chép object."
  },
  {
   "ch": 2,
   "nguon": "rx-2-4-dat-state",
   "en": "<p><b>Chapter 2</b> · A page displays the subtotal of a cart. Why keep it out of state if prices and counts are already available?</p>",
   "vi": "<p><b>Chương 2</b> · Trang hiện tổng phụ giỏ hàng. Vì sao không cần lưu state nếu đã có giá và số lượng?</p>",
   "pa": [
    [
     "It can be derived every render",
     "Có thể tính khi render"
    ],
    [
     "It can never change after mount",
     "Không thể đổi sau mount"
    ],
    [
     "It is automatically persisted",
     "Tự động được lưu lâu dài"
    ],
    [
     "It must depend on a timer",
     "Phải phụ thuộc timer"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>It can be derived every render</b> There is no second source to reconcile.<br><b>It can never change after mount</b> Prices can change.<br><b>It is automatically persisted</b> Rendering adds no persistence.<br><b>It must depend on a timer</b> The cart supplies the inputs.",
   "gtVi": "<b>Có thể tính khi render</b> Không cần đồng bộ nguồn thứ hai.<br><b>Không thể đổi sau mount</b> Giá có thể đổi.<br><b>Tự động được lưu lâu dài</b> Render không thêm lưu trữ.<br><b>Phải phụ thuộc timer</b> Giỏ hàng đã có đầu vào."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "<p><b>Chapter 3</b> · A controlled input trims spaces on every keystroke. Users cannot type a space between words. What should change?</p>",
   "vi": "<p><b>Chương 3</b> · Input controlled trim mỗi lần gõ. Người dùng không gõ được dấu cách giữa từ. Nên sửa gì?</p>",
   "pa": [
    [
     "Keep raw text until validation",
     "Giữ chữ gốc tới lúc validate"
    ],
    [
     "Trim before setting state",
     "Trim trước khi set state"
    ],
    [
     "Remove spaces during rendering",
     "Bỏ dấu cách khi render"
    ],
    [
     "Reset state after every space",
     "Reset state sau mỗi dấu cách"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep raw text until validation</b> The intermediate trailing space survives.<br><b>Trim before setting state</b> The trailing space still disappears.<br><b>Remove spaces during rendering</b> The displayed value loses them.<br><b>Reset state after every space</b> This discards the draft.",
   "gtVi": "<b>Giữ chữ gốc tới lúc validate</b> Dấu cách cuối tạm thời được giữ.<br><b>Trim trước khi set state</b> Dấu cách cuối vẫn mất.<br><b>Bỏ dấu cách khi render</b> Giá trị hiển thị mất dấu cách.<br><b>Reset state sau mỗi dấu cách</b> Cách này bỏ bản nháp."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "<p><b>Chapter 3</b> · A schema transforms a numeric field. The UI needs an editable empty draft. What belongs in the controlled input state?</p>",
   "vi": "<p><b>Chương 3</b> · Schema chuyển đổi trường số. UI cần bản nháp rỗng có thể sửa. Nên lưu gì trong state input controlled?</p>",
   "pa": [
    [
     "The raw input string",
     "Chuỗi đầu vào gốc"
    ],
    [
     "Only the final positive number",
     "Chỉ số dương cuối cùng"
    ],
    [
     "Only the validity flag",
     "Chỉ cờ hợp lệ"
    ],
    [
     "The schema object itself",
     "Chính object schema"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The raw input string</b> It can represent an empty draft.<br><b>Only the final positive number</b> This cannot represent blank input.<br><b>Only the validity flag</b> The typed value is lost.<br><b>The schema object itself</b> Rules do not store the draft.",
   "gtVi": "<b>Chuỗi đầu vào gốc</b> Chuỗi biểu diễn được bản nháp rỗng.<br><b>Chỉ số dương cuối cùng</b> Số này không biểu diễn ô trống.<br><b>Chỉ cờ hợp lệ</b> Giá trị đã gõ bị mất.<br><b>Chính object schema</b> Quy tắc không giữ bản nháp."
  },
  {
   "ch": 3,
   "nguon": "rx-3-3-loi",
   "en": "<p><b>Chapter 3</b> · A request fails after the user edits the form again. Which design avoids showing an old server error on a new value?</p>",
   "vi": "<p><b>Chương 3</b> · Request lỗi sau khi người dùng sửa form lần nữa. Thiết kế nào tránh hiện lỗi server cũ trên giá trị mới?</p>",
   "pa": [
    [
     "Match errors to the submitted version",
     "Ghép lỗi với phiên bản đã gửi"
    ],
    [
     "Apply every error to the latest draft",
     "Áp mọi lỗi vào bản nháp mới nhất"
    ],
    [
     "Clear the form on every failure",
     "Xoá form mỗi khi lỗi"
    ],
    [
     "Disable edits after every response",
     "Tắt sửa sau mỗi phản hồi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Match errors to the submitted version</b> Only relevant errors are shown.<br><b>Apply every error to the latest draft</b> The draft may differ.<br><b>Clear the form on every failure</b> This loses new edits.<br><b>Disable edits after every response</b> That cannot resolve stale errors.",
   "gtVi": "<b>Ghép lỗi với phiên bản đã gửi</b> Chỉ lỗi còn liên quan được hiện.<br><b>Áp mọi lỗi vào bản nháp mới nhất</b> Bản nháp có thể khác.<br><b>Xoá form mỗi khi lỗi</b> Cách này mất chỉnh sửa mới.<br><b>Tắt sửa sau mỗi phản hồi</b> Cách này không xử lý lỗi cũ."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "<p><b>Chapter 4</b> · Two effects each subscribe to a separate external source. Only one source changes. How can the team avoid reconnecting the other?</p>",
   "vi": "<p><b>Chương 4</b> · Hai effect đăng ký hai nguồn ngoài riêng. Chỉ một nguồn đổi. Làm sao tránh kết nối lại nguồn kia?</p>",
   "pa": [
    [
     "Keep separate dependency lists",
     "Giữ dependency riêng từng effect"
    ],
    [
     "Merge the subscriptions and dependencies",
     "Gộp đăng ký và dependency"
    ],
    [
     "Use a new object for both dependencies",
     "Dùng object mới cho cả hai"
    ],
    [
     "Remove cleanup from both effects",
     "Bỏ cleanup ở cả hai"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep separate dependency lists</b> Each synchronizes its own source.<br><b>Merge the subscriptions and dependencies</b> Either change restarts both.<br><b>Use a new object for both dependencies</b> New references trigger effects.<br><b>Remove cleanup from both effects</b> Old subscriptions can leak.",
   "gtVi": "<b>Giữ dependency riêng từng effect</b> Mỗi effect đồng bộ nguồn riêng.<br><b>Gộp đăng ký và dependency</b> Đổi một bên khởi động lại cả hai.<br><b>Dùng object mới cho cả hai</b> Tham chiếu mới kích hoạt effect.<br><b>Bỏ cleanup ở cả hai</b> Đăng ký cũ có thể rò."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "<p><b>Chapter 4</b> · A click exports a report. The team stores an export flag and watches it in an effect. Why move export to the handler?</p>",
   "vi": "<p><b>Chương 4</b> · Click xuất báo cáo. Nhóm lưu cờ xuất và theo dõi bằng effect. Vì sao chuyển thao tác vào handler?</p>",
   "pa": [
    [
     "The action belongs to the click",
     "Thao tác gắn với click"
    ],
    [
     "The handler always runs at mount",
     "Handler luôn chạy khi mount"
    ],
    [
     "The effect cannot call a function",
     "Effect không gọi được hàm"
    ],
    [
     "The flag guarantees exactly one export",
     "Cờ đảm bảo xuất đúng một lần"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The action belongs to the click</b> It can run once per user intent.<br><b>The handler always runs at mount</b> Mount alone does not click.<br><b>The effect cannot call a function</b> Effects can call functions.<br><b>The flag guarantees exactly one export</b> Repeated clicks can share one flag.",
   "gtVi": "<b>Thao tác gắn với click</b> Thao tác chạy theo từng ý định.<br><b>Handler luôn chạy khi mount</b> Mount không tự click.<br><b>Effect không gọi được hàm</b> Effect gọi hàm được.<br><b>Cờ đảm bảo xuất đúng một lần</b> Nhiều click có thể dùng chung cờ."
  },
  {
   "ch": 4,
   "nguon": "rx-4-4-custom-hook",
   "en": "<p><b>Chapter 4</b> · A custom hook returns a cleanup function from inside an effect. A caller expects that function as the hook result. What is wrong?</p>",
   "vi": "<p><b>Chương 4</b> · Custom hook trả hàm cleanup bên trong effect. Bên gọi chờ hàm đó làm kết quả hook. Sai ở đâu?</p>",
   "pa": [
    [
     "The effect owns that cleanup",
     "Effect quản lý cleanup đó"
    ],
    [
     "Cleanup runs during every click",
     "Cleanup chạy mỗi lần click"
    ],
    [
     "Hooks can only return JSX",
     "Hook chỉ trả JSX"
    ],
    [
     "React forwards all nested returns",
     "React chuyển mọi return lồng nhau"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The effect owns that cleanup</b> The hook must return its own API.<br><b>Cleanup runs during every click</b> Clicks need not restart effects.<br><b>Hooks can only return JSX</b> Hooks can return data and functions.<br><b>React forwards all nested returns</b> The inner return belongs to setup.",
   "gtVi": "<b>Effect quản lý cleanup đó</b> Hook phải trả API riêng.<br><b>Cleanup chạy mỗi lần click</b> Click không nhất thiết chạy lại effect.<br><b>Hook chỉ trả JSX</b> Hook trả dữ liệu và hàm được.<br><b>React chuyển mọi return lồng nhau</b> Return bên trong thuộc setup."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "<p><b>Chapter 5</b> · What does this code print?</p><pre><code>const s = {count: 2};\nconst reduce = (x, n) =&gt; ({...x, count: x.count + n});\nconst out = [3, -1].reduce(reduce, s);\nconsole.log(s.count, out.count);</code></pre>",
   "vi": "<p><b>Chương 5</b> · Đoạn mã in ra gì?</p><pre><code>const s = {count: 2};\nconst reduce = (x, n) =&gt; ({...x, count: x.count + n});\nconst out = [3, -1].reduce(reduce, s);\nconsole.log(s.count, out.count);</code></pre>",
   "pa": [
    [
     "2 4",
     "2 4"
    ],
    [
     "4 4",
     "4 4"
    ],
    [
     "2 1",
     "2 1"
    ],
    [
     "2 5",
     "2 5"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>2 4</b> Both steps copy and accumulate.<br><b>4 4</b> The original is untouched.<br><b>2 1</b> The second step uses the first result.<br><b>2 5</b> The subtraction also runs.",
   "gtVi": "<b>2 4</b> Hai bước đều sao chép và cộng dồn.<br><b>4 4</b> Bản gốc không bị sửa.<br><b>2 1</b> Bước hai dùng kết quả bước đầu.<br><b>2 5</b> Phép trừ cũng chạy."
  },
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "<p><b>Chapter 5</b> · A context value is a function. The provider creates a fresh function on every render. Why can consumers update even with identical behavior?</p>",
   "vi": "<p><b>Chương 5</b> · Context chứa hàm mới mỗi render. Vì sao consumer có thể cập nhật dù hành vi giống nhau?</p>",
   "pa": [
    [
     "The value has a new identity",
     "Giá trị có danh tính mới"
    ],
    [
     "React compares the source text",
     "React so văn bản nguồn"
    ],
    [
     "Functions always force a remount",
     "Hàm luôn ép mount lại"
    ],
    [
     "The provider resets every child key",
     "Provider reset mọi key con"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The value has a new identity</b> Context compares by Object.is.<br><b>React compares the source text</b> Source text is not the comparison.<br><b>Functions always force a remount</b> A context update can preserve state.<br><b>The provider resets every child key</b> Keys need not change.",
   "gtVi": "<b>Giá trị có danh tính mới</b> Context so bằng Object.is.<br><b>React so văn bản nguồn</b> Văn bản nguồn không được dùng để so.<br><b>Hàm luôn ép mount lại</b> Cập nhật context có thể giữ state.<br><b>Provider reset mọi key con</b> Key không nhất thiết đổi."
  },
  {
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "en": "<p><b>Chapter 5</b> · What does this code print?</p><pre><code>const p = new URLSearchParams(\"tag=red&amp;tag=sky\");\np.set(\"tag\", \"emerald\");\nconsole.log(p.getAll(\"tag\").join(\",\") + \"/\" + p.has(\"tag\"));</code></pre>",
   "vi": "<p><b>Chương 5</b> · Đoạn mã in ra gì?</p><pre><code>const p = new URLSearchParams(\"tag=red&amp;tag=sky\");\np.set(\"tag\", \"emerald\");\nconsole.log(p.getAll(\"tag\").join(\",\") + \"/\" + p.has(\"tag\"));</code></pre>",
   "pa": [
    [
     "emerald/true",
     "emerald/true"
    ],
    [
     "red,sky,emerald/true",
     "red,sky,emerald/true"
    ],
    [
     "emerald,sky/true",
     "emerald,sky/true"
    ],
    [
     "red,sky/true",
     "red,sky/true"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>emerald/true</b> Set replaces existing values.<br><b>red,sky,emerald/true</b> That needs append.<br><b>emerald,sky/true</b> Set removes other occurrences.<br><b>red,sky/true</b> The parameter was updated.",
   "gtVi": "<b>emerald/true</b> Set thay các giá trị đã có.<br><b>red,sky,emerald/true</b> Muốn vậy cần append.<br><b>emerald,sky/true</b> Set bỏ các mục trùng còn lại.<br><b>red,sky/true</b> Tham số đã được cập nhật."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "<p><b>Chapter 6</b> · Two requests differ only by locale. The cache returns the wrong translation after switching language. Which key design fixes isolation?</p>",
   "vi": "<p><b>Chương 6</b> · Hai request chỉ khác locale. Cache trả sai bản dịch sau khi đổi ngôn ngữ. Thiết kế key nào tách dữ liệu?</p>",
   "pa": [
    [
     "Include locale and resource ID",
     "Gồm locale và ID tài nguyên"
    ],
    [
     "Include only the resource ID",
     "Chỉ gồm ID tài nguyên"
    ],
    [
     "Include only the locale",
     "Chỉ gồm locale"
    ],
    [
     "Use a fixed global key",
     "Dùng key toàn cục cố định"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Include locale and resource ID</b> Both inputs affect the response.<br><b>Include only the resource ID</b> Languages collide.<br><b>Include only the locale</b> Resources collide.<br><b>Use a fixed global key</b> Every response shares the slot.",
   "gtVi": "<b>Gồm locale và ID tài nguyên</b> Cả hai đầu vào ảnh hưởng phản hồi.<br><b>Chỉ gồm ID tài nguyên</b> Các ngôn ngữ trùng key.<br><b>Chỉ gồm locale</b> Các tài nguyên trùng key.<br><b>Dùng key toàn cục cố định</b> Mọi phản hồi dùng chung chỗ."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "<p><b>Chapter 6</b> · A mutation invalidates a list but the details still show the old title. What is missing?</p>",
   "vi": "<p><b>Chương 6</b> · Mutation invalidate list nhưng chi tiết vẫn hiện tiêu đề cũ. Thiếu gì?</p>",
   "pa": [
    [
     "Update or invalidate the detail key",
     "Cập nhật hoặc invalidate key chi tiết"
    ],
    [
     "Refresh only the list again",
     "Chỉ refresh lại list"
    ],
    [
     "Change the detail heading color",
     "Đổi màu tiêu đề chi tiết"
    ],
    [
     "Increase staleTime for details",
     "Tăng staleTime cho chi tiết"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Update or invalidate the detail key</b> It has a separate cache entry.<br><b>Refresh only the list again</b> This misses the detail entry.<br><b>Change the detail heading color</b> Styling cannot refresh data.<br><b>Increase staleTime for details</b> Stale data can persist longer.",
   "gtVi": "<b>Cập nhật hoặc invalidate key chi tiết</b> Chi tiết có mục cache riêng.<br><b>Chỉ refresh lại list</b> Cách này bỏ qua mục chi tiết.<br><b>Đổi màu tiêu đề chi tiết</b> Style không làm mới dữ liệu.<br><b>Tăng staleTime cho chi tiết</b> Dữ liệu cũ có thể tồn tại lâu hơn."
  },
  {
   "ch": 6,
   "nguon": "rx-6-4-loi-api",
   "en": "<p><b>Chapter 6</b> · A client receives HTTP 204 after deleting a record. What should it avoid?</p>",
   "vi": "<p><b>Chương 6</b> · Client nhận HTTP 204 sau khi xoá bản ghi. Nên tránh gì?</p>",
   "pa": [
    [
     "Parsing an absent JSON body",
     "Parse JSON khi không có body"
    ],
    [
     "Checking the status code",
     "Kiểm tra mã trạng thái"
    ],
    [
     "Updating affected views",
     "Cập nhật view bị ảnh hưởng"
    ],
    [
     "Ending the pending state",
     "Kết thúc trạng thái chờ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Parsing an absent JSON body</b> A 204 has no body.<br><b>Checking the status code</b> The status identifies success.<br><b>Updating affected views</b> The deletion changes data.<br><b>Ending the pending state</b> The request has completed.",
   "gtVi": "<b>Parse JSON khi không có body</b> 204 không có body.<br><b>Kiểm tra mã trạng thái</b> Mã báo thành công.<br><b>Cập nhật view bị ảnh hưởng</b> Xoá làm thay đổi dữ liệu.<br><b>Kết thúc trạng thái chờ</b> Request đã hoàn thành."
  },
  {
   "ch": 6,
   "nguon": "rx-6-1-fetch",
   "en": "<p><b>Chapter 6</b> · A user changes filters twice while requests are active. Each response carries a request sequence number. Which result is safe to display?</p>",
   "vi": "<p><b>Chương 6</b> · Người dùng đổi bộ lọc hai lần khi request đang chạy. Mỗi phản hồi có số thứ tự request. Kết quả nào an toàn để hiển thị?</p>",
   "pa": [
    [
     "The current sequence only",
     "Chỉ số thứ tự hiện tại"
    ],
    [
     "The last arrival only",
     "Chỉ phản hồi đến cuối"
    ],
    [
     "The largest response only",
     "Chỉ phản hồi lớn nhất"
    ],
    [
     "The first successful response",
     "Phản hồi thành công đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The current sequence only</b> It matches the latest intent.<br><b>The last arrival only</b> Arrival can be out of order.<br><b>The largest response only</b> Size ignores intent.<br><b>The first successful response</b> It may belong to an older filter.",
   "gtVi": "<b>Chỉ số thứ tự hiện tại</b> Nó khớp ý định mới nhất.<br><b>Chỉ phản hồi đến cuối</b> Phản hồi có thể tới lệch thứ tự.<br><b>Chỉ phản hồi lớn nhất</b> Kích thước không xét ý định.<br><b>Phản hồi thành công đầu</b> Nó có thể thuộc bộ lọc cũ."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "<p><b>Chapter 7</b> · A router displays <code>/orders/42</code>. A child needs the ID from the URL after reload. What supplies it?</p>",
   "vi": "<p><b>Chương 7</b> · Router hiển thị <code>/orders/42</code>. Con cần ID từ URL sau reload. Nguồn nào cung cấp ID?</p>",
   "pa": [
    [
     "A dynamic route segment",
     "Đoạn route động"
    ],
    [
     "A local click counter",
     "Bộ đếm click cục bộ"
    ],
    [
     "A hidden button label",
     "Nhãn nút ẩn"
    ],
    [
     "A remembered object reference",
     "Tham chiếu object đã nhớ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A dynamic route segment</b> The matched segment carries 42.<br><b>A local click counter</b> A reload resets local state.<br><b>A hidden button label</b> Labels need not match URLs.<br><b>A remembered object reference</b> Reload loses memory.",
   "gtVi": "<b>Đoạn route động</b> Đoạn khớp chứa 42.<br><b>Bộ đếm click cục bộ</b> Reload reset state cục bộ.<br><b>Nhãn nút ẩn</b> Nhãn không nhất thiết khớp URL.<br><b>Tham chiếu object đã nhớ</b> Reload mất bộ nhớ."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "<p><b>Chapter 7</b> · A guard redirects to login before the session check finishes. A valid user sees a login flash. What state is missing?</p>",
   "vi": "<p><b>Chương 7</b> · Guard chuyển tới login trước khi kiểm tra session xong. Người dùng hợp lệ thấy màn đăng nhập thoáng qua. Thiếu trạng thái gì?</p>",
   "pa": [
    [
     "Session check pending",
     "Đang kiểm tra session"
    ],
    [
     "Login always required",
     "Luôn yêu cầu đăng nhập"
    ],
    [
     "Access always granted",
     "Luôn cấp truy cập"
    ],
    [
     "Route permanently missing",
     "Route luôn vắng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Session check pending</b> The guard should wait for evidence.<br><b>Login always required</b> This redirects valid users too.<br><b>Access always granted</b> It bypasses the guard.<br><b>Route permanently missing</b> The route exists.",
   "gtVi": "<b>Đang kiểm tra session</b> Guard cần chờ kết quả.<br><b>Luôn yêu cầu đăng nhập</b> Cách này chuyển cả người hợp lệ.<br><b>Luôn cấp truy cập</b> Cách này bỏ qua guard.<br><b>Route luôn vắng</b> Route có tồn tại."
  },
  {
   "ch": 7,
   "nguon": "rx-7-3-cau-truc",
   "en": "<p><b>Chapter 7</b> · A feature imports a page from another feature just to format a date. What should move?</p>",
   "vi": "<p><b>Chương 7</b> · Feature import cả trang của feature khác chỉ để định dạng ngày. Nên chuyển gì?</p>",
   "pa": [
    [
     "The shared formatting helper",
     "Helper định dạng dùng chung"
    ],
    [
     "The whole second page",
     "Cả trang thứ hai"
    ],
    [
     "All route definitions",
     "Mọi định nghĩa route"
    ],
    [
     "The application root",
     "Root ứng dụng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The shared formatting helper</b> Both can depend on a small utility.<br><b>The whole second page</b> That keeps unrelated code coupled.<br><b>All route definitions</b> Routing is unrelated.<br><b>The application root</b> This creates broad dependencies.",
   "gtVi": "<b>Helper định dạng dùng chung</b> Cả hai dùng được tiện ích nhỏ.<br><b>Cả trang thứ hai</b> Cách này giữ phụ thuộc không liên quan.<br><b>Mọi định nghĩa route</b> Routing không liên quan.<br><b>Root ứng dụng</b> Cách này tạo phụ thuộc rộng."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "<p><b>Chapter 8</b> · A memoized child receives <code>onClick={() =&gt; save(id)}</code>. The parent changes unrelated state. What breaks prop equality?</p>",
   "vi": "<p><b>Chương 8</b> · Con dùng memo nhận <code>onClick={() =&gt; save(id)}</code>. Parent đổi state khác. Điều gì phá so sánh prop?</p>",
   "pa": [
    [
     "A fresh function each render",
     "Hàm mới mỗi render"
    ],
    [
     "A stable numeric ID",
     "ID số ổn định"
    ],
    [
     "The same child type",
     "Cùng kiểu component con"
    ],
    [
     "A fixed label string",
     "Chuỗi nhãn cố định"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A fresh function each render</b> The closure has new identity.<br><b>A stable numeric ID</b> Equal numbers compare equal.<br><b>The same child type</b> Type stability favors reuse.<br><b>A fixed label string</b> Equal strings compare equal.",
   "gtVi": "<b>Hàm mới mỗi render</b> Closure có danh tính mới.<br><b>ID số ổn định</b> Số bằng nhau so ra bằng.<br><b>Cùng kiểu component con</b> Kiểu ổn định giúp dùng lại.<br><b>Chuỗi nhãn cố định</b> Chuỗi bằng nhau so ra bằng."
  },
  {
   "ch": 8,
   "nguon": "rx-8-3-lazy",
   "en": "<p><b>Chapter 8</b> · A lazy report chunk rejects during loading. Which layer can present a local failure message?</p>",
   "vi": "<p><b>Chương 8</b> · Chunk báo cáo lazy bị lỗi khi tải. Lớp nào hiện thông báo lỗi cục bộ?</p>",
   "pa": [
    [
     "A surrounding error boundary",
     "Error boundary bao ngoài"
    ],
    [
     "A Suspense fallback alone",
     "Chỉ fallback Suspense"
    ],
    [
     "An unrelated button handler",
     "Handler nút không liên quan"
    ],
    [
     "A CSS loading animation",
     "Animation loading CSS"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A surrounding error boundary</b> The rejected import becomes a render error.<br><b>A Suspense fallback alone</b> Suspense handles waiting.<br><b>An unrelated button handler</b> It cannot catch that render.<br><b>A CSS loading animation</b> CSS cannot handle rejection.",
   "gtVi": "<b>Error boundary bao ngoài</b> Import lỗi trở thành lỗi render.<br><b>Chỉ fallback Suspense</b> Suspense xử lý lúc chờ.<br><b>Handler nút không liên quan</b> Handler không bắt được lượt render đó.<br><b>Animation loading CSS</b> CSS không xử lý rejection."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "<p><b>Chapter 8</b> · A form highlights an invalid field. What allows assistive technology to associate the message with the input?</p>",
   "vi": "<p><b>Chương 8</b> · Form đánh dấu trường sai. Làm sao để công nghệ hỗ trợ liên kết thông báo với input?</p>",
   "pa": [
    [
     "Reference the message ID with aria-describedby",
     "Trỏ ID thông báo bằng aria-describedby"
    ],
    [
     "Use matching background colors",
     "Dùng màu nền giống nhau"
    ],
    [
     "Put the message in a tooltip only",
     "Chỉ đặt thông báo trong tooltip"
    ],
    [
     "Give the message a larger font",
     "Tăng cỡ chữ thông báo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Reference the message ID with aria-describedby</b> The description is associated with the control.<br><b>Use matching background colors</b> Colors provide no relationship.<br><b>Put the message in a tooltip only</b> The association is still missing.<br><b>Give the message a larger font</b> Size does not identify the field.",
   "gtVi": "<b>Trỏ ID thông báo bằng aria-describedby</b> Mô tả được nối với trường.<br><b>Dùng màu nền giống nhau</b> Màu không tạo liên kết.<br><b>Chỉ đặt thông báo trong tooltip</b> Vẫn thiếu liên kết.<br><b>Tăng cỡ chữ thông báo</b> Cỡ chữ không định danh trường."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "<p><b>Chapter 9</b> · A test expects a warning to be absent. Which Testing Library query returns null instead of throwing when no match exists?</p>",
   "vi": "<p><b>Chương 9</b> · Test kỳ vọng cảnh báo vắng mặt. Query Testing Library nào trả null thay vì ném lỗi khi không khớp?</p>",
   "pa": [
    [
     "<code>queryByRole</code>",
     "<code>queryByRole</code>"
    ],
    [
     "<code>getByRole</code>",
     "<code>getByRole</code>"
    ],
    [
     "<code>findByRole</code>",
     "<code>findByRole</code>"
    ],
    [
     "<code>getAllByRole</code>",
     "<code>getAllByRole</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>queryByRole</code></b> It permits zero matches.<br><b><code>getByRole</code></b> It requires a match.<br><b><code>findByRole</code></b> It waits for a match.<br><b><code>getAllByRole</code></b> It requires one or more matches.",
   "gtVi": "<b><code>queryByRole</code></b> Query cho phép không có kết quả.<br><b><code>getByRole</code></b> Query cần kết quả khớp.<br><b><code>findByRole</code></b> Query chờ kết quả khớp.<br><b><code>getAllByRole</code></b> Query cần ít nhất một kết quả."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "<p><b>Chapter 9</b> · A test uses waitFor to check that a save completed. Its callback returns false while waiting. Why can it pass too early?</p>",
   "vi": "<p><b>Chương 9</b> · Test dùng waitFor để kiểm tra đã lưu xong. Callback trả false khi đang chờ. Vì sao test có thể qua quá sớm?</p>",
   "pa": [
    [
     "The callback must throw to retry",
     "Callback cần ném lỗi để thử lại"
    ],
    [
     "The query must always return an array",
     "Query luôn phải trả mảng"
    ],
    [
     "The timeout must be zero",
     "Timeout phải bằng 0"
    ],
    [
     "The callback must remove the button",
     "Callback phải xoá nút"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The callback must throw to retry</b> A normal return counts as success.<br><b>The query must always return an array</b> Return shape does not force retries.<br><b>The timeout must be zero</b> A shorter deadline cannot fix the callback.<br><b>The callback must remove the button</b> The test should observe the update.",
   "gtVi": "<b>Callback cần ném lỗi để thử lại</b> Trả về bình thường được tính là thành công.<br><b>Query luôn phải trả mảng</b> Kiểu kết quả không ép thử lại.<br><b>Timeout phải bằng 0</b> Rút hạn không sửa callback.<br><b>Callback phải xoá nút</b> Test cần quan sát cập nhật."
  },
  {
   "ch": 9,
   "nguon": "rx-9-3-hook",
   "en": "<p><b>Chapter 9</b> · A hook schedules a timer and cancels it on unmount. Which test exposes missing cleanup?</p>",
   "vi": "<p><b>Chương 9</b> · Hook đặt timer và huỷ khi unmount. Test nào phát hiện thiếu cleanup?</p>",
   "pa": [
    [
     "Unmount then advance the fake clock",
     "Unmount rồi tiến clock giả"
    ],
    [
     "Advance only before unmount",
     "Chỉ tiến clock trước unmount"
    ],
    [
     "Read the initial hook result",
     "Đọc kết quả hook ban đầu"
    ],
    [
     "Mock the entire timer hook",
     "Giả cả hook quản lý timer"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Unmount then advance the fake clock</b> A leaked timer can now fire.<br><b>Advance only before unmount</b> The timer may legitimately fire.<br><b>Read the initial hook result</b> Cleanup has not run.<br><b>Mock the entire timer hook</b> This removes the code under test.",
   "gtVi": "<b>Unmount rồi tiến clock giả</b> Timer bị rò có thể chạy.<br><b>Chỉ tiến clock trước unmount</b> Timer có thể chạy hợp lệ.<br><b>Đọc kết quả hook ban đầu</b> Cleanup chưa chạy.<br><b>Giả cả hook quản lý timer</b> Cách này bỏ mã cần test."
  },
  {
   "ch": 9,
   "nguon": "rx-9-4-phong-van",
   "en": "<p><b>Chapter 9</b> · An interview test should detect that a disabled submit button still sends a request. What is the decisive assertion?</p>",
   "vi": "<p><b>Chương 9</b> · Test phỏng vấn cần phát hiện nút submit disabled vẫn gửi request. Assertion nào quyết định?</p>",
   "pa": [
    [
     "No write reaches the mock server",
     "Không có lượt ghi tới server giả"
    ],
    [
     "The button has a gray class",
     "Nút có class màu xám"
    ],
    [
     "The component rendered once",
     "Component render một lần"
    ],
    [
     "The heading remains visible",
     "Tiêu đề vẫn hiện"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>No write reaches the mock server</b> This checks the side effect.<br><b>The button has a gray class</b> Style cannot prove behavior.<br><b>The component rendered once</b> Render count misses requests.<br><b>The heading remains visible</b> Visibility is unrelated.",
   "gtVi": "<b>Không có lượt ghi tới server giả</b> Cách này kiểm tra tác dụng phụ.<br><b>Nút có class màu xám</b> Style không chứng minh hành vi.<br><b>Component render một lần</b> Số render bỏ qua request.<br><b>Tiêu đề vẫn hiện</b> Hiển thị không liên quan."
  },
  {
   "ch": 10,
   "nguon": "rx-10-1-thiet-ke",
   "en": "<p><b>Chapter 10</b> · A week grid uses one date string per column. Why avoid generating column keys from translated day names?</p>",
   "vi": "<p><b>Chương 10</b> · Lưới tuần dùng chuỗi ngày cho mỗi cột. Vì sao tránh lấy key từ tên thứ đã dịch?</p>",
   "pa": [
    [
     "A locale switch changes the keys",
     "Đổi locale làm đổi key"
    ],
    [
     "Translated names always sort by date",
     "Tên dịch luôn sắp theo ngày"
    ],
    [
     "React requires numeric keys",
     "React bắt buộc key là số"
    ],
    [
     "Every date has the same label",
     "Mọi ngày cùng nhãn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A locale switch changes the keys</b> This can reset column state.<br><b>Translated names always sort by date</b> Alphabetical order can differ.<br><b>React requires numeric keys</b> Strings are supported.<br><b>Every date has the same label</b> Different days can have different names.",
   "gtVi": "<b>Đổi locale làm đổi key</b> Cách này có thể reset state cột.<br><b>Tên dịch luôn sắp theo ngày</b> Thứ tự chữ có thể khác.<br><b>React bắt buộc key là số</b> Chuỗi được hỗ trợ.<br><b>Mọi ngày cùng nhãn</b> Ngày khác có thể có tên khác."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "<p><b>Chapter 10</b> · A booking edit fails with a slot conflict. Which recovery preserves the user’s work?</p>",
   "vi": "<p><b>Chương 10</b> · Sửa lịch lỗi vì trùng giờ. Cách phục hồi nào giữ công sức người dùng?</p>",
   "pa": [
    [
     "Refresh slots and keep the draft",
     "Làm mới giờ và giữ nháp"
    ],
    [
     "Retry the same slot indefinitely",
     "Thử lại giờ cũ vô hạn"
    ],
    [
     "Clear all contact details",
     "Xoá mọi thông tin liên hệ"
    ],
    [
     "Keep the rejected slot confirmed",
     "Giữ giờ bị từ chối như đã xác nhận"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Refresh slots and keep the draft</b> The user can choose another time.<br><b>Retry the same slot indefinitely</b> The conflict may persist.<br><b>Clear all contact details</b> Those edits are unrelated.<br><b>Keep the rejected slot confirmed</b> The server did not accept it.",
   "gtVi": "<b>Làm mới giờ và giữ nháp</b> Người dùng chọn được giờ khác.<br><b>Thử lại giờ cũ vô hạn</b> Xung đột có thể còn.<br><b>Xoá mọi thông tin liên hệ</b> Các chỉnh sửa đó không liên quan.<br><b>Giữ giờ bị từ chối như đã xác nhận</b> Server không nhận giờ đó."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "<p><b>Chapter 10</b> · A calendar is usable with a mouse but keyboard users cannot reach a slot. Which test detects the gap?</p>",
   "vi": "<p><b>Chương 10</b> · Lịch dùng được với chuột nhưng bàn phím không tới được khung giờ. Test nào phát hiện?</p>",
   "pa": [
    [
     "Navigate with Tab and activate a slot",
     "Dùng Tab rồi kích hoạt khung giờ"
    ],
    [
     "Click the slot with a mouse",
     "Click khung giờ bằng chuột"
    ],
    [
     "Check only the color contrast",
     "Chỉ kiểm tra độ tương phản"
    ],
    [
     "Read the booking API response",
     "Đọc phản hồi API đặt lịch"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Navigate with Tab and activate a slot</b> This exercises keyboard access.<br><b>Click the slot with a mouse</b> That follows the working path.<br><b>Check only the color contrast</b> Contrast does not prove focusability.<br><b>Read the booking API response</b> The API cannot test keyboard navigation.",
   "gtVi": "<b>Dùng Tab rồi kích hoạt khung giờ</b> Cách này thử truy cập bàn phím.<br><b>Click khung giờ bằng chuột</b> Cách này đi theo đường đã hoạt động.<br><b>Chỉ kiểm tra độ tương phản</b> Tương phản không chứng minh focus được.<br><b>Đọc phản hồi API đặt lịch</b> API không thử điều hướng bàn phím."
  },
  {
   "ch": 11,
   "nguon": "rx-11-1-virtual-dom",
   "en": "<p><b>Chapter 11</b> · A component logs during render, but the user never sees that version. Which explanation fits concurrent rendering?</p>",
   "vi": "<p><b>Chương 11</b> · Component ghi log khi render nhưng người dùng không thấy phiên bản đó. Giải thích nào phù hợp với concurrent rendering?</p>",
   "pa": [
    [
     "React can discard unfinished work",
     "React có thể bỏ lượt chưa xong"
    ],
    [
     "Every render writes to the DOM",
     "Mọi render đều ghi DOM"
    ],
    [
     "Console logs force a commit",
     "Log console ép commit"
    ],
    [
     "React always remounts on logging",
     "React luôn mount lại khi ghi log"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>React can discard unfinished work</b> Rendering can precede a cancelled commit.<br><b>Every render writes to the DOM</b> Only committed changes reach the DOM.<br><b>Console logs force a commit</b> Logging does not schedule a commit.<br><b>React always remounts on logging</b> Logging does not change identity.",
   "gtVi": "<b>React có thể bỏ lượt chưa xong</b> Render có thể diễn ra trước commit bị huỷ.<br><b>Mọi render đều ghi DOM</b> Chỉ thay đổi đã commit tới DOM.<br><b>Log console ép commit</b> Ghi log không lên lịch commit.<br><b>React luôn mount lại khi ghi log</b> Log không đổi danh tính."
  },
  {
   "ch": 11,
   "nguon": "rx-11-2-key-identity",
   "en": "<p><b>Chapter 11</b> · A component moves between two different parents but keeps its key. What can happen to its local draft?</p>",
   "vi": "<p><b>Chương 11</b> · Component chuyển giữa hai parent khác nhau nhưng giữ key. Chuyện gì có thể xảy ra với nháp cục bộ?</p>",
   "pa": [
    [
     "The draft resets on remount",
     "Nháp reset khi mount lại"
    ],
    [
     "The draft follows the key globally",
     "Nháp đi theo key toàn cục"
    ],
    [
     "The draft becomes a prop",
     "Nháp trở thành prop"
    ],
    [
     "The draft is saved to storage",
     "Nháp được lưu vào storage"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The draft resets on remount</b> Keys are scoped to siblings.<br><b>The draft follows the key globally</b> Keys do not provide global identity.<br><b>The draft becomes a prop</b> React does not promote local state.<br><b>The draft is saved to storage</b> Remounting adds no storage.",
   "gtVi": "<b>Nháp reset khi mount lại</b> Key có phạm vi ngang hàng.<br><b>Nháp đi theo key toàn cục</b> Key không định danh toàn cục.<br><b>Nháp trở thành prop</b> React không tự nâng state cục bộ.<br><b>Nháp được lưu vào storage</b> Mount lại không thêm lưu trữ."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "<p><b>Chapter 11</b> · A portal renders a menu outside a clipping container. Which relationship remains for context?</p>",
   "vi": "<p><b>Chương 11</b> · Portal render menu ngoài container cắt nội dung. Quan hệ nào vẫn giữ với context?</p>",
   "pa": [
    [
     "The original React ancestry",
     "Cây tổ tiên React gốc"
    ],
    [
     "The closest DOM ancestor only",
     "Chỉ tổ tiên DOM gần nhất"
    ],
    [
     "The document root alone",
     "Chỉ root document"
    ],
    [
     "The nearest CSS selector",
     "Selector CSS gần nhất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The original React ancestry</b> Providers follow the React tree.<br><b>The closest DOM ancestor only</b> DOM placement does not decide context.<br><b>The document root alone</b> Portals keep their logical parent.<br><b>The nearest CSS selector</b> CSS does not supply React context.",
   "gtVi": "<b>Cây tổ tiên React gốc</b> Provider theo cây React.<br><b>Chỉ tổ tiên DOM gần nhất</b> Vị trí DOM không quyết định context.<br><b>Chỉ root document</b> Portal giữ parent logic.<br><b>Selector CSS gần nhất</b> CSS không cấp React context."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "<p><b>Chapter 12</b> · A Suspense fallback never appears for a fetch started inside useEffect. Why?</p>",
   "vi": "<p><b>Chương 12</b> · Fallback Suspense không hiện với fetch bắt đầu trong useEffect. Vì sao?</p>",
   "pa": [
    [
     "The effect does not suspend render",
     "Effect không suspend render"
    ],
    [
     "The promise must resolve first",
     "Promise phải hoàn thành trước"
    ],
    [
     "The fallback needs a random key",
     "Fallback cần key ngẫu nhiên"
    ],
    [
     "The request must use POST",
     "Request phải dùng POST"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The effect does not suspend render</b> Fetching starts after commit.<br><b>The promise must resolve first</b> A pending resource is what suspends.<br><b>The fallback needs a random key</b> Keys do not connect effects to Suspense.<br><b>The request must use POST</b> HTTP method is unrelated.",
   "gtVi": "<b>Effect không suspend render</b> Fetch bắt đầu sau commit.<br><b>Promise phải hoàn thành trước</b> Tài nguyên đang chờ mới suspend.<br><b>Fallback cần key ngẫu nhiên</b> Key không nối effect với Suspense.<br><b>Request phải dùng POST</b> Phương thức HTTP không liên quan."
  },
  {
   "ch": 12,
   "nguon": "rx-12-2-transition",
   "en": "<p><b>Chapter 12</b> · A team expects useDeferredValue to cap requests at one per second. What should they add if the API requires that limit?</p>",
   "vi": "<p><b>Chương 12</b> · Nhóm mong useDeferredValue giới hạn một request mỗi giây. Nếu API yêu cầu giới hạn này, nên thêm gì?</p>",
   "pa": [
    [
     "An explicit request rate limiter",
     "Bộ giới hạn tốc độ request riêng"
    ],
    [
     "A second useDeferredValue call",
     "Lời gọi useDeferredValue thứ hai"
    ],
    [
     "A Suspense boundary around the input",
     "Suspense boundary quanh input"
    ],
    [
     "A memoized request result component",
     "Component kết quả request dùng memo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>An explicit request rate limiter</b> Deferral schedules rendering without a fixed interval.<br><b>A second useDeferredValue call</b> Two deferrals still set no interval.<br><b>A Suspense boundary around the input</b> Fallback controls presentation.<br><b>A memoized request result component</b> Skipping renders does not bound network frequency.",
   "gtVi": "<b>Bộ giới hạn tốc độ request riêng</b> Trì hoãn render không quy định chu kỳ cố định.<br><b>Lời gọi useDeferredValue thứ hai</b> Hai lần trì hoãn vẫn không đặt chu kỳ.<br><b>Suspense boundary quanh input</b> Fallback chi phối hiển thị.<br><b>Component kết quả request dùng memo</b> Bỏ render không giới hạn tần suất gọi mạng."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "<p><b>Chapter 12</b> · A submit button reads useFormStatus in the component that returns the form itself. Why does it miss the pending state?</p>",
   "vi": "<p><b>Chương 12</b> · Nút gửi đọc useFormStatus trong chính component trả form. Vì sao bỏ sót pending?</p>",
   "pa": [
    [
     "The hook needs a descendant component",
     "Hook cần component con bên trong form"
    ],
    [
     "The hook requires an external timer",
     "Hook cần timer bên ngoài"
    ],
    [
     "The action must return JSX",
     "Action phải trả JSX"
    ],
    [
     "The input needs a unique key",
     "Input cần key duy nhất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The hook needs a descendant component</b> It reads an enclosing form.<br><b>The hook requires an external timer</b> Form status comes from React.<br><b>The action must return JSX</b> The return type does not fix ancestry.<br><b>The input needs a unique key</b> Keys cannot supply form context.",
   "gtVi": "<b>Hook cần component con bên trong form</b> Hook đọc form bao ngoài.<br><b>Hook cần timer bên ngoài</b> Trạng thái form đến từ React.<br><b>Action phải trả JSX</b> Kiểu trả về không sửa quan hệ tổ tiên.<br><b>Input cần key duy nhất</b> Key không cấp context form."
  },
  {
   "ch": 12,
   "nguon": "rx-12-4-compiler-rsc",
   "en": "<p><b>Chapter 12</b> · A client module imports a server-only database helper to avoid an extra component. What boundary issue arises?</p>",
   "vi": "<p><b>Chương 12</b> · Module client import helper cơ sở dữ liệu chỉ chạy server để bớt component. Ranh giới gặp vấn đề gì?</p>",
   "pa": [
    [
     "The client graph now depends on server code",
     "Cây client phụ thuộc mã server"
    ],
    [
     "The helper runs on the server automatically",
     "Helper tự chạy trên server"
    ],
    [
     "The client becomes a Server Component",
     "Client trở thành Server Component"
    ],
    [
     "The database is serialized as JSX",
     "Cơ sở dữ liệu được tuần tự hoá thành JSX"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The client graph now depends on server code</b> Client imports must be browser-compatible.<br><b>The helper runs on the server automatically</b> An ordinary import is not a remote call.<br><b>The client becomes a Server Component</b> The client boundary remains.<br><b>The database is serialized as JSX</b> Imports do not serialize resources.",
   "gtVi": "<b>Cây client phụ thuộc mã server</b> Import client phải tương thích trình duyệt.<br><b>Helper tự chạy trên server</b> Import thường không gọi từ xa.<br><b>Client trở thành Server Component</b> Ranh giới client vẫn còn.<br><b>Cơ sở dữ liệu được tuần tự hoá thành JSX</b> Import không tuần tự hoá tài nguyên."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "<p><b>Chapter 13</b> · A headless combobox changes its highlighted item on ArrowDown. When should selection commit if the contract requires explicit confirmation?</p>",
   "vi": "<p><b>Chương 13</b> · Combobox headless đổi mục highlight khi nhấn ArrowDown. Khi nào chốt lựa chọn nếu hợp đồng yêu cầu xác nhận rõ ràng?</p>",
   "pa": [
    [
     "On Enter or explicit selection",
     "Khi Enter hoặc chọn trực tiếp"
    ],
    [
     "On every highlighted item",
     "Mỗi khi đổi highlight"
    ],
    [
     "On every pointer movement",
     "Mỗi khi di chuột"
    ],
    [
     "On the first render",
     "Khi render đầu tiên"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>On Enter or explicit selection</b> Highlight and commitment are separate.<br><b>On every highlighted item</b> Navigation alone would commit.<br><b>On every pointer movement</b> Movement is not confirmation.<br><b>On the first render</b> The user has not chosen yet.",
   "gtVi": "<b>Khi Enter hoặc chọn trực tiếp</b> Highlight và chốt lựa chọn tách biệt.<br><b>Mỗi khi đổi highlight</b> Chỉ điều hướng cũng chốt.<br><b>Mỗi khi di chuột</b> Di chuột chưa phải xác nhận.<br><b>Khi render đầu tiên</b> Người dùng chưa chọn."
  },
  {
   "ch": 13,
   "nguon": "rx-13-3-danh-sach-dai",
   "en": "<p><b>Chapter 13</b> · A virtual list assumes fixed row height. Some rows wrap into two lines. Which symptom best points to that assumption?</p>",
   "vi": "<p><b>Chương 13</b> · List ảo giả định chiều cao dòng cố định. Một số dòng xuống hai hàng. Triệu chứng nào chỉ rõ vấn đề này?</p>",
   "pa": [
    [
     "Scroll offsets drift from actual rows",
     "Offset cuộn lệch so với dòng thật"
    ],
    [
     "Filtering loses the selected ID",
     "Lọc làm mất ID đã chọn"
    ],
    [
     "Rows render twice in development",
     "Dòng render hai lần khi phát triển"
    ],
    [
     "A reordered row keeps another draft",
     "Dòng đổi chỗ giữ nháp của dòng khác"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Scroll offsets drift from actual rows</b> Position estimates accumulate error.<br><b>Filtering loses the selected ID</b> Selection belongs to state management.<br><b>Rows render twice in development</b> Strict Mode can repeat renders regardless of height.<br><b>A reordered row keeps another draft</b> That points to item identity.",
   "gtVi": "<b>Offset cuộn lệch so với dòng thật</b> Ước tính vị trí tích luỹ sai số.<br><b>Lọc làm mất ID đã chọn</b> Lựa chọn thuộc quản lý state.<br><b>Dòng render hai lần khi phát triển</b> Strict Mode có thể lặp render dù chiều cao nào.<br><b>Dòng đổi chỗ giữ nháp của dòng khác</b> Dấu hiệu này liên quan danh tính mục."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "<p><b>Chapter 13</b> · A currency label must follow the viewer’s locale but keep the price in VND. Which inputs should the formatter receive?</p>",
   "vi": "<p><b>Chương 13</b> · Nhãn tiền tệ theo locale người xem nhưng giá vẫn tính bằng VND. Formatter cần đầu vào nào?</p>",
   "pa": [
    [
     "Viewer locale and currency VND",
     "Locale người xem và tiền tệ VND"
    ],
    [
     "Viewer locale and inferred currency",
     "Locale người xem và tiền tệ suy ra"
    ],
    [
     "Only a fixed decimal separator",
     "Chỉ dấu thập phân cố định"
    ],
    [
     "Only an exchange rate",
     "Chỉ tỷ giá"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Viewer locale and currency VND</b> Presentation and currency are distinct.<br><b>Viewer locale and inferred currency</b> The viewer may use another currency.<br><b>Only a fixed decimal separator</b> Locales differ in more than separators.<br><b>Only an exchange rate</b> No currency conversion is requested.",
   "gtVi": "<b>Locale người xem và tiền tệ VND</b> Cách hiện và đơn vị tiền tách biệt.<br><b>Locale người xem và tiền tệ suy ra</b> Người xem có thể dùng tiền khác.<br><b>Chỉ dấu thập phân cố định</b> Locale khác nhau nhiều hơn dấu phân cách.<br><b>Chỉ tỷ giá</b> Không cần đổi tiền."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "<p><b>Chapter 14</b> · A page hides an admin action when the user lacks permission. What must still protect the write?</p>",
   "vi": "<p><b>Chương 14</b> · Trang ẩn thao tác quản trị khi người dùng thiếu quyền. Điều gì vẫn phải bảo vệ lượt ghi?</p>",
   "pa": [
    [
     "Server-side authorization",
     "Phân quyền ở server"
    ],
    [
     "A hidden menu item",
     "Mục menu ẩn"
    ],
    [
     "A disabled client route",
     "Route client bị tắt"
    ],
    [
     "A minified component name",
     "Tên component minify"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Server-side authorization</b> Clients can send requests directly.<br><b>A hidden menu item</b> Hiding affects presentation only.<br><b>A disabled client route</b> The endpoint remains reachable.<br><b>A minified component name</b> Names cannot enforce permissions.",
   "gtVi": "<b>Phân quyền ở server</b> Client có thể gửi request trực tiếp.<br><b>Mục menu ẩn</b> Ẩn chỉ ảnh hưởng hiển thị.<br><b>Route client bị tắt</b> Endpoint vẫn có thể được gọi.<br><b>Tên component minify</b> Tên không áp được quyền."
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "<p><b>Chapter 14</b> · An API response is HTML instead of the expected JSON. The server returned 200. Which check catches the mismatch early?</p>",
   "vi": "<p><b>Chương 14</b> · API trả HTML thay vì JSON dù server trả 200. Phép kiểm nào phát hiện sớm?</p>",
   "pa": [
    [
     "Check the response media type",
     "Kiểm tra media type phản hồi"
    ],
    [
     "Check only the success status",
     "Chỉ kiểm tra trạng thái thành công"
    ],
    [
     "Check the request timestamp",
     "Kiểm tra timestamp request"
    ],
    [
     "Check the current route key",
     "Kiểm tra key route hiện tại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Check the response media type</b> HTML differs from JSON at the boundary.<br><b>Check only the success status</b> Both formats can return 200.<br><b>Check the request timestamp</b> Time cannot identify the format.<br><b>Check the current route key</b> The key cannot validate the response.",
   "gtVi": "<b>Kiểm tra media type phản hồi</b> HTML khác JSON ngay ở ranh giới.<br><b>Chỉ kiểm tra trạng thái thành công</b> Cả hai định dạng có thể trả 200.<br><b>Kiểm tra timestamp request</b> Thời gian không định danh định dạng.<br><b>Kiểm tra key route hiện tại</b> Key không validate phản hồi."
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "<p><b>Chapter 14</b> · A production-only error appears after a build. What helps reproduce the actual browser code locally?</p>",
   "vi": "<p><b>Chương 14</b> · Lỗi chỉ xuất hiện trên production sau build. Cách nào giúp tái hiện mã trình duyệt thực tế ở máy cá nhân?</p>",
   "pa": [
    [
     "Serve the built assets locally",
     "Phục vụ asset đã build tại máy"
    ],
    [
     "Run only the dev server",
     "Chỉ chạy dev server"
    ],
    [
     "Open only the source file",
     "Chỉ mở tệp nguồn"
    ],
    [
     "Read only the package list",
     "Chỉ đọc danh sách gói"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Serve the built assets locally</b> This exercises production output.<br><b>Run only the dev server</b> Development transforms can differ.<br><b>Open only the source file</b> That skips bundling.<br><b>Read only the package list</b> Dependencies omit the emitted code.",
   "gtVi": "<b>Phục vụ asset đã build tại máy</b> Cách này thử đầu ra production.<br><b>Chỉ chạy dev server</b> Biến đổi ở dev có thể khác.<br><b>Chỉ mở tệp nguồn</b> Cách này bỏ qua bundling.<br><b>Chỉ đọc danh sách gói</b> Dependency thiếu mã sinh ra."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "<p><b>Chapter 14</b> · A profile request returns after logout. Which safeguards prevent the old result from filling the next session’s view? Choose TWO.</p>",
   "vi": "<p><b>Chương 14</b> · Request hồ sơ trả về sau khi logout. Cách nào ngăn kết quả cũ điền vào view của phiên sau? Chọn HAI.</p>",
   "pa": [
    [
     "Reject results from an old session ID",
     "Loại kết quả từ ID phiên cũ"
    ],
    [
     "Scope the cache to each session",
     "Tách cache theo từng phiên"
    ],
    [
     "Keep one shared profile slot",
     "Giữ một chỗ hồ sơ chung"
    ],
    [
     "Hide the profile while logging out",
     "Ẩn hồ sơ khi đang logout"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Reject results from an old session ID</b> The check rejects stale writes.<br><b>Scope the cache to each session</b> The next session reads another entry.<br><b>Keep one shared profile slot</b> The old request can still write there.<br><b>Hide the profile while logging out</b> The late response can still update state.",
   "gtVi": "<b>Loại kết quả từ ID phiên cũ</b> Phép kiểm loại lượt ghi cũ.<br><b>Tách cache theo từng phiên</b> Phiên sau đọc mục khác.<br><b>Giữ một chỗ hồ sơ chung</b> Request cũ vẫn ghi vào đó.<br><b>Ẩn hồ sơ khi đang logout</b> Phản hồi muộn vẫn sửa state."
  }
 ],
 "lap_trinh": []
});
