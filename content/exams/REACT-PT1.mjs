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
   "en": "<p><b>Section 0</b> · A banner must show a user’s plain text, even if it contains angle brackets. Which JSX fits?</p>",
   "vi": "<p><b>Mục 0</b> · Banner cần hiện nguyên văn nội dung người dùng kể cả dấu ngoặc nhọn. JSX nào phù hợp?</p>",
   "pa": [
    [
     "<code>&lt;p&gt;{message}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{message}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p&gt;{message.trim()}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{message.trim()}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p&gt;{message.length}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{message.length}&lt;/p&gt;</code>"
    ],
    [
     "<code>&lt;p&gt;{\"message\"}&lt;/p&gt;</code>",
     "<code>&lt;p&gt;{\"message\"}&lt;/p&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>&lt;p&gt;{message}&lt;/p&gt;</code></b> React treats the string as text.<br><b><code>&lt;p&gt;{message.trim()}&lt;/p&gt;</code></b> This can remove spaces.<br><b><code>&lt;p&gt;{message.length}&lt;/p&gt;</code></b> This shows a count.<br><b><code>&lt;p&gt;{\"message\"}&lt;/p&gt;</code></b> The quotes produce a literal.",
   "gtVi": "<b><code>&lt;p&gt;{message}&lt;/p&gt;</code></b> React coi chuỗi là văn bản.<br><b><code>&lt;p&gt;{message.trim()}&lt;/p&gt;</code></b> Cách này có thể bỏ dấu cách.<br><b><code>&lt;p&gt;{message.length}&lt;/p&gt;</code></b> Cách này hiện số lượng.<br><b><code>&lt;p&gt;{\"message\"}&lt;/p&gt;</code></b> Dấu nháy tạo chuỗi cố định."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "<p><b>Section 0</b> · A label should display the total of two numeric props. Which JSX evaluates the sum?</p>",
   "vi": "<p><b>Mục 0</b> · Nhãn cần hiện tổng hai prop số. JSX nào tính tổng?</p>",
   "pa": [
    [
     "<code>&lt;span&gt;{a + b}&lt;/span&gt;</code>",
     "<code>&lt;span&gt;{a + b}&lt;/span&gt;</code>"
    ],
    [
     "<code>&lt;span&gt;a + b&lt;/span&gt;</code>",
     "<code>&lt;span&gt;a + b&lt;/span&gt;</code>"
    ],
    [
     "<code>&lt;span&gt;{a}{b}&lt;/span&gt;</code>",
     "<code>&lt;span&gt;{a}{b}&lt;/span&gt;</code>"
    ],
    [
     "<code>&lt;span&gt;{\"a + b\"}&lt;/span&gt;</code>",
     "<code>&lt;span&gt;{\"a + b\"}&lt;/span&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>&lt;span&gt;{a + b}&lt;/span&gt;</code></b> Braces evaluate an expression.<br><b><code>&lt;span&gt;a + b&lt;/span&gt;</code></b> Plain text stays literal.<br><b><code>&lt;span&gt;{a}{b}&lt;/span&gt;</code></b> The values render separately.<br><b><code>&lt;span&gt;{\"a + b\"}&lt;/span&gt;</code></b> Quotes create a string.",
   "gtVi": "<b><code>&lt;span&gt;{a + b}&lt;/span&gt;</code></b> Ngoặc nhọn đánh giá biểu thức.<br><b><code>&lt;span&gt;a + b&lt;/span&gt;</code></b> Văn bản giữ nguyên.<br><b><code>&lt;span&gt;{a}{b}&lt;/span&gt;</code></b> Hai số hiển thị riêng.<br><b><code>&lt;span&gt;{\"a + b\"}&lt;/span&gt;</code></b> Dấu nháy tạo chuỗi."
  },
  {
   "ch": 0,
   "nguon": "rx-0-1-cai-dat",
   "en": "<p><b>Section 0</b> · Vite works locally but a teammate cannot reproduce the same dependency versions. Which file should both use with the same package manager?</p>",
   "vi": "<p><b>Mục 0</b> · Vite chạy ở máy bạn nhưng đồng đội không tái tạo được phiên bản dependency. Hai bên nên dùng tệp nào với cùng trình quản lý gói?</p>",
   "pa": [
    [
     "The committed lockfile",
     "Tệp lock đã lưu trong Git"
    ],
    [
     "The generated HTML file",
     "Tệp HTML sinh ra"
    ],
    [
     "The editor settings file",
     "Tệp cấu hình editor"
    ],
    [
     "The browser history file",
     "Tệp lịch sử trình duyệt"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The committed lockfile</b> It records resolved versions.<br><b>The generated HTML file</b> It lacks the dependency graph.<br><b>The editor settings file</b> Settings do not pin packages.<br><b>The browser history file</b> History tracks visits.",
   "gtVi": "<b>Tệp lock đã lưu trong Git</b> Tệp ghi các phiên bản đã chọn.<br><b>Tệp HTML sinh ra</b> Tệp thiếu cây phụ thuộc.<br><b>Tệp cấu hình editor</b> Cấu hình không ghim phiên bản gói.<br><b>Tệp lịch sử trình duyệt</b> Lịch sử ghi lượt truy cập."
  },
  {
   "ch": 0,
   "nguon": "rx-0-3-js-cho-react",
   "en": "<p><b>Section 0</b> · A component maps records to labels. Why is the result full of undefined values?</p><pre><code>rows.map(row =&gt; { row.label })</code></pre>",
   "vi": "<p><b>Mục 0</b> · Component map bản ghi sang nhãn. Vì sao kết quả toàn undefined?</p><pre><code>rows.map(row =&gt; { row.label })</code></pre>",
   "pa": [
    [
     "The block lacks a return",
     "Khối thiếu lệnh return"
    ],
    [
     "Map ignores object properties",
     "Map bỏ qua thuộc tính object"
    ],
    [
     "The arrow needs to be async",
     "Arrow cần khai báo async"
    ],
    [
     "The array must be sorted",
     "Mảng phải được sắp xếp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The block lacks a return</b> A block body needs an explicit return.<br><b>Map ignores object properties</b> The callback can read properties.<br><b>The arrow needs to be async</b> Async would produce promises.<br><b>The array must be sorted</b> Order cannot supply a return value.",
   "gtVi": "<b>Khối thiếu lệnh return</b> Thân khối cần return rõ ràng.<br><b>Map bỏ qua thuộc tính object</b> Callback đọc được thuộc tính.<br><b>Arrow cần khai báo async</b> Async sẽ tạo promise.<br><b>Mảng phải được sắp xếp</b> Thứ tự không tạo giá trị trả về."
  },
  {
   "ch": 0,
   "nguon": "rx-0-9-bat-dau-khi-khong-co",
   "en": "<p><b>Section 0</b> · A counter shows the right number but the wrong badge color after an update. Which design removes two independent updates?</p>",
   "vi": "<p><b>Mục 0</b> · Bộ đếm hiện đúng số nhưng sai màu sau cập nhật. Thiết kế nào bỏ việc cập nhật riêng hai thứ?</p>",
   "pa": [
    [
     "Derive color from the count",
     "Tính màu từ số đếm"
    ],
    [
     "Store color in another variable",
     "Lưu màu ở biến khác"
    ],
    [
     "Update color on a timer",
     "Đổi màu bằng bộ hẹn giờ"
    ],
    [
     "Cache the first color forever",
     "Giữ màu đầu tiên mãi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Derive color from the count</b> The same input drives both outputs.<br><b>Store color in another variable</b> The values can drift again.<br><b>Update color on a timer</b> The timer can lag behind.<br><b>Cache the first color forever</b> Later counts are ignored.",
   "gtVi": "<b>Tính màu từ số đếm</b> Cùng đầu vào quyết định cả hai.<br><b>Lưu màu ở biến khác</b> Hai giá trị vẫn có thể lệch.<br><b>Đổi màu bằng bộ hẹn giờ</b> Bộ hẹn giờ có thể chậm hơn.<br><b>Giữ màu đầu tiên mãi</b> Các số sau bị bỏ qua."
  },
  {
   "ch": 0,
   "nguon": "rx-0-2-jsx",
   "en": "<p><b>Section 0</b> · A component returns two adjacent headings. The layout must gain no wrapper element. What should enclose them?</p>",
   "vi": "<p><b>Mục 0</b> · Component trả hai tiêu đề cạnh nhau. Layout không được thêm thẻ bọc. Nên bao chúng bằng gì?</p>",
   "pa": [
    [
     "A JSX Fragment",
     "Một JSX Fragment"
    ],
    [
     "A new div element",
     "Một thẻ div mới"
    ],
    [
     "A new section element",
     "Một thẻ section mới"
    ],
    [
     "A new span element",
     "Một thẻ span mới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A JSX Fragment</b> It groups children without a DOM node.<br><b>A new div element</b> Div adds a node.<br><b>A new section element</b> Section changes the structure.<br><b>A new span element</b> Span also adds a node.",
   "gtVi": "<b>Một JSX Fragment</b> Nó gom children mà không thêm node DOM.<br><b>Một thẻ div mới</b> Div thêm node.<br><b>Một thẻ section mới</b> Section đổi cấu trúc.<br><b>Một thẻ span mới</b> Span cũng thêm node."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "<p><b>Chapter 1</b> · A Card should display arbitrary nested JSX inside its frame. What should it render there?</p>",
   "vi": "<p><b>Chương 1</b> · Card cần hiện JSX tuỳ ý lồng bên trong khung. Nên render gì ở đó?</p>",
   "pa": [
    [
     "<code>{props.children}</code>",
     "<code>{props.children}</code>"
    ],
    [
     "<code>{props.label}</code>",
     "<code>{props.label}</code>"
    ],
    [
     "<code>{props.title}</code>",
     "<code>{props.title}</code>"
    ],
    [
     "<code>{props.content}</code>",
     "<code>{props.content}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>{props.children}</code></b> Nested content arrives as children.<br><b><code>{props.label}</code></b> A label is a separate prop.<br><b><code>{props.title}</code></b> Title is a separate prop.<br><b><code>{props.content}</code></b> Content needs an explicit prop.",
   "gtVi": "<b><code>{props.children}</code></b> Nội dung lồng được truyền qua children.<br><b><code>{props.label}</code></b> Label là prop riêng.<br><b><code>{props.title}</code></b> Title là prop riêng.<br><b><code>{props.content}</code></b> Content cần được truyền riêng."
  },
  {
   "ch": 1,
   "nguon": "rx-1-1-component",
   "en": "<p><b>Chapter 1</b> · A row sends a request while rendering. A parent re-render sends it again. Where should an explicit purchase belong?</p>",
   "vi": "<p><b>Chương 1</b> · Dòng dữ liệu gửi request khi render. Parent render lại làm gửi lần nữa. Thao tác mua chủ động nên đặt ở đâu?</p>",
   "pa": [
    [
     "In the purchase handler",
     "Trong handler mua hàng"
    ],
    [
     "In the row’s return expression",
     "Trong biểu thức return của dòng"
    ],
    [
     "In a state initializer",
     "Trong hàm khởi tạo state"
    ],
    [
     "In a memo calculation",
     "Trong phép tính memo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>In the purchase handler</b> The user action triggers the write.<br><b>In the row’s return expression</b> Rendering can repeat.<br><b>In a state initializer</b> Initialization is unrelated to purchase intent.<br><b>In a memo calculation</b> Memo calculations must be pure.",
   "gtVi": "<b>Trong handler mua hàng</b> Thao tác người dùng kích hoạt ghi.<br><b>Trong biểu thức return của dòng</b> Render có thể lặp lại.<br><b>Trong hàm khởi tạo state</b> Khởi tạo không thể hiện ý định mua.<br><b>Trong phép tính memo</b> Phép tính memo cần thuần."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "<p><b>Chapter 1</b> · A parent passes an optional number. A child destructures <code>{limit = 10}</code>. Which value keeps the limit at zero?</p>",
   "vi": "<p><b>Chương 1</b> · Parent truyền số tuỳ chọn. Con destructure <code>{limit = 10}</code>. Giá trị nào giữ giới hạn bằng 0?</p>",
   "pa": [
    [
     "<code>limit={0}</code>",
     "<code>limit={0}</code>"
    ],
    [
     "<code>limit={void 0}</code>",
     "<code>limit={void 0}</code>"
    ],
    [
     "Leave limit out",
     "Bỏ qua limit"
    ],
    [
     "<code>limit={10}</code>",
     "<code>limit={10}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>limit={0}</code></b> Zero is supplied explicitly.<br><b><code>limit={void 0}</code></b> Undefined uses the default.<br><b>Leave limit out</b> Omission also uses the default.<br><b><code>limit={10}</code></b> This supplies ten.",
   "gtVi": "<b><code>limit={0}</code></b> Số 0 được truyền rõ ràng.<br><b><code>limit={void 0}</code></b> Undefined dùng mặc định.<br><b>Bỏ qua limit</b> Bỏ qua cũng dùng mặc định.<br><b><code>limit={10}</code></b> Cách này truyền số 10."
  },
  {
   "ch": 1,
   "nguon": "rx-1-3-danh-sach",
   "en": "<p><b>Chapter 1</b> · A list renders a heading and a description per item without a wrapper. Where should the stable key go?</p>",
   "vi": "<p><b>Chương 1</b> · Danh sách render tiêu đề và mô tả cho mỗi mục, không có thẻ bọc. Đặt key ổn định ở đâu?</p>",
   "pa": [
    [
     "On each explicit Fragment",
     "Trên từng Fragment viết đầy đủ"
    ],
    [
     "On each heading only",
     "Chỉ trên từng tiêu đề"
    ],
    [
     "On the surrounding list",
     "Trên danh sách bao ngoài"
    ],
    [
     "On each description only",
     "Chỉ trên từng mô tả"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>On each explicit Fragment</b> The Fragment is the list item.<br><b>On each heading only</b> The outer items remain unkeyed.<br><b>On the surrounding list</b> One key cannot identify siblings.<br><b>On each description only</b> The Fragment still lacks identity.",
   "gtVi": "<b>Trên từng Fragment viết đầy đủ</b> Fragment là phần tử danh sách.<br><b>Chỉ trên từng tiêu đề</b> Phần tử ngoài vẫn thiếu key.<br><b>Trên danh sách bao ngoài</b> Một key không định danh các mục ngang hàng.<br><b>Chỉ trên từng mô tả</b> Fragment vẫn thiếu danh tính."
  },
  {
   "ch": 1,
   "nguon": "rx-1-4-chia-nho",
   "en": "<p><b>Chapter 1</b> · Three pages use the same status display with different data sources. What belongs in the shared component?</p>",
   "vi": "<p><b>Chương 1</b> · Ba trang dùng cùng phần hiện trạng thái với nguồn dữ liệu khác nhau. Component chung nên chứa gì?</p>",
   "pa": [
    [
     "Rendering based on status props",
     "Render theo prop trạng thái"
    ],
    [
     "All three pages’ network calls",
     "Lời gọi mạng của cả ba trang"
    ],
    [
     "A separate status for every page",
     "State riêng cho từng trang"
    ],
    [
     "The current page’s route table",
     "Bảng route của trang hiện tại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Rendering based on status props</b> Each page can supply its own data.<br><b>All three pages’ network calls</b> This couples unrelated sources.<br><b>A separate status for every page</b> Copies can disagree.<br><b>The current page’s route table</b> Routing is outside display logic.",
   "gtVi": "<b>Render theo prop trạng thái</b> Mỗi trang tự cung cấp dữ liệu.<br><b>Lời gọi mạng của cả ba trang</b> Cách này gắn các nguồn độc lập với nhau.<br><b>State riêng cho từng trang</b> Bản sao có thể lệch nhau.<br><b>Bảng route của trang hiện tại</b> Routing nằm ngoài logic hiển thị."
  },
  {
   "ch": 1,
   "nguon": "rx-1-2-props",
   "en": "<p><b>Chapter 1</b> · A child needs a read-only list of labels. Which changes keep the parent’s order intact while displaying sorted labels? Choose TWO.</p>",
   "vi": "<p><b>Chương 1</b> · Con cần danh sách nhãn chỉ đọc. Cách nào giữ thứ tự của parent khi hiện nhãn đã sắp? Chọn HAI.</p>",
   "pa": [
    [
     "Use <code>labels.toSorted()</code>",
     "Use <code>labels.toSorted()</code>"
    ],
    [
     "Use <code>[...labels].sort()</code>",
     "Use <code>[...labels].sort()</code>"
    ],
    [
     "Use <code>labels.sort()</code>",
     "Use <code>labels.sort()</code>"
    ],
    [
     "Use <code>labels.reverse().sort()</code>",
     "Use <code>labels.reverse().sort()</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Use <code>labels.toSorted()</code></b> It returns a new array.<br><b>Use <code>[...labels].sort()</code></b> The copy receives the sort.<br><b>Use <code>labels.sort()</code></b> It mutates the input.<br><b>Use <code>labels.reverse().sort()</code></b> Both calls mutate the array.",
   "gtVi": "<b>Use <code>labels.toSorted()</code></b> Hàm trả mảng mới.<br><b>Use <code>[...labels].sort()</code></b> Bản sao được sắp xếp.<br><b>Use <code>labels.sort()</code></b> Hàm sửa đầu vào.<br><b>Use <code>labels.reverse().sort()</code></b> Cả hai lệnh sửa mảng."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "<p><b>Chapter 2</b> · A form has a costly pure initializer. Which call avoids evaluating it on each ordinary re-render?</p>",
   "vi": "<p><b>Chương 2</b> · Form có hàm khởi tạo thuần nhưng tốn kém. Lệnh nào tránh tính lại mỗi lần render thông thường?</p>",
   "pa": [
    [
     "<code>useState(buildDraft)</code>",
     "<code>useState(buildDraft)</code>"
    ],
    [
     "<code>useState(buildDraft())</code>",
     "<code>useState(buildDraft())</code>"
    ],
    [
     "<code>useState(buildDraft().value)</code>",
     "<code>useState(buildDraft().value)</code>"
    ],
    [
     "<code>useState({...buildDraft()})</code>",
     "<code>useState({...buildDraft()})</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>useState(buildDraft)</code></b> React can call it during initialization.<br><b><code>useState(buildDraft())</code></b> JavaScript calls it before useState.<br><b><code>useState(buildDraft().value)</code></b> Reading the field still needs the call.<br><b><code>useState({...buildDraft()})</code></b> Spread first evaluates the call.",
   "gtVi": "<b><code>useState(buildDraft)</code></b> React gọi hàm khi khởi tạo.<br><b><code>useState(buildDraft())</code></b> JavaScript gọi trước useState.<br><b><code>useState(buildDraft().value)</code></b> Đọc trường vẫn cần gọi hàm.<br><b><code>useState({...buildDraft()})</code></b> Spread vẫn phải tính lời gọi trước."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "<p><b>Chapter 2</b> · A submit button sits inside a form. A preview button must only open a panel. Which change prevents accidental submission?</p>",
   "vi": "<p><b>Chương 2</b> · Form có nút gửi. Nút xem trước chỉ được mở panel. Sửa gì để tránh gửi nhầm?</p>",
   "pa": [
    [
     "Set preview to <code>type=\"button\"</code>",
     "Đặt preview thành <code>type=\"button\"</code>"
    ],
    [
     "Set preview to <code>type=\"submit\"</code>",
     "Đặt preview thành <code>type=\"submit\"</code>"
    ],
    [
     "Set preview to <code>type=\"reset\"</code>",
     "Đặt preview thành <code>type=\"reset\"</code>"
    ],
    [
     "Leave the type unspecified",
     "Bỏ qua thuộc tính type"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Set preview to <code>type=\"button\"</code></b> The button gains no submit action.<br><b>Set preview to <code>type=\"submit\"</code></b> This explicitly submits.<br><b>Set preview to <code>type=\"reset\"</code></b> This resets form fields.<br><b>Leave the type unspecified</b> The default in a form is submit.",
   "gtVi": "<b>Đặt preview thành <code>type=\"button\"</code></b> Nút không còn hành động gửi.<br><b>Đặt preview thành <code>type=\"submit\"</code></b> Cách này yêu cầu gửi.<br><b>Đặt preview thành <code>type=\"reset\"</code></b> Cách này đặt lại trường form.<br><b>Bỏ qua thuộc tính type</b> Mặc định trong form là submit."
  },
  {
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "en": "<p><b>Chapter 2</b> · A list update should change only one row and retain references for untouched rows. Which operation fits?</p>",
   "vi": "<p><b>Chương 2</b> · Cập nhật list cần đổi đúng một dòng và giữ tham chiếu dòng khác. Thao tác nào phù hợp?</p>",
   "pa": [
    [
     "Map and copy only the match",
     "Map và chỉ sao chép dòng khớp"
    ],
    [
     "Map and copy every row",
     "Map và sao chép mọi dòng"
    ],
    [
     "Mutate the matched object",
     "Sửa trực tiếp object khớp"
    ],
    [
     "Replace the entire list with one row",
     "Thay cả list bằng một dòng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Map and copy only the match</b> Unchanged objects can be reused.<br><b>Map and copy every row</b> Every identity changes.<br><b>Mutate the matched object</b> Older snapshots see the write.<br><b>Replace the entire list with one row</b> Other rows disappear.",
   "gtVi": "<b>Map và chỉ sao chép dòng khớp</b> Có thể dùng lại object không đổi.<br><b>Map và sao chép mọi dòng</b> Mọi danh tính đều đổi.<br><b>Sửa trực tiếp object khớp</b> Snapshot cũ thấy thay đổi.<br><b>Thay cả list bằng một dòng</b> Dòng khác biến mất."
  },
  {
   "ch": 2,
   "nguon": "rx-2-4-dat-state",
   "en": "<p><b>Chapter 2</b> · A page stores a selected ID and the selected object. A refresh replaces the list. How can the detail stay current?</p>",
   "vi": "<p><b>Chương 2</b> · Trang lưu ID đã chọn và cả object được chọn. Refresh thay list. Làm sao chi tiết luôn mới?</p>",
   "pa": [
    [
     "Look up the ID during render",
     "Tra ID khi render"
    ],
    [
     "Keep the original object forever",
     "Giữ object ban đầu mãi"
    ],
    [
     "Store another copy in the child",
     "Lưu thêm bản sao trong con"
    ],
    [
     "Choose the first row on every refresh",
     "Chọn dòng đầu mỗi lần refresh"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Look up the ID during render</b> The latest list supplies the object.<br><b>Keep the original object forever</b> It can contain old fields.<br><b>Store another copy in the child</b> Another copy can drift.<br><b>Choose the first row on every refresh</b> This loses the user’s selection.",
   "gtVi": "<b>Tra ID khi render</b> List mới nhất cung cấp object.<br><b>Giữ object ban đầu mãi</b> Object có thể chứa trường cũ.<br><b>Lưu thêm bản sao trong con</b> Bản sao khác có thể lệch.<br><b>Chọn dòng đầu mỗi lần refresh</b> Cách này mất lựa chọn người dùng."
  },
  {
   "ch": 2,
   "nguon": "rx-2-1-use-state",
   "en": "<p><b>Chapter 2</b> · A state update returns the original object after changing a field. Why might the screen remain stale?</p>",
   "vi": "<p><b>Chương 2</b> · Cập nhật state trả lại object gốc sau khi sửa một trường. Vì sao màn hình có thể vẫn cũ?</p>",
   "pa": [
    [
     "React sees the same reference",
     "React thấy cùng tham chiếu"
    ],
    [
     "React sorts the object fields",
     "React sắp xếp trường object"
    ],
    [
     "React always delays object state",
     "React luôn trì hoãn state object"
    ],
    [
     "React requires a string state",
     "React yêu cầu state chuỗi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>React sees the same reference</b> Object.is can skip the update.<br><b>React sorts the object fields</b> Field order is irrelevant.<br><b>React always delays object state</b> The data type adds no such delay.<br><b>React requires a string state</b> Objects are supported.",
   "gtVi": "<b>React thấy cùng tham chiếu</b> Object.is có thể bỏ qua cập nhật.<br><b>React sắp xếp trường object</b> Thứ tự trường không liên quan.<br><b>React luôn trì hoãn state object</b> Kiểu dữ liệu không tạo độ trễ đó.<br><b>React yêu cầu state chuỗi</b> Object được hỗ trợ."
  },
  {
   "ch": 2,
   "nguon": "rx-2-2-su-kien",
   "en": "<p><b>Chapter 2</b> · A delete handler runs after a confirmation dialog. Which value should it capture to identify the original row after sorting?</p>",
   "vi": "<p><b>Chương 2</b> · Handler xoá chạy sau hộp thoại xác nhận. Cần giữ gì để xác định dòng ban đầu sau khi sort?</p>",
   "pa": [
    [
     "The stable row ID",
     "ID ổn định của dòng"
    ],
    [
     "The current array index",
     "Chỉ số mảng hiện tại"
    ],
    [
     "The visible row count",
     "Số dòng đang hiện"
    ],
    [
     "The current sort direction",
     "Chiều sắp xếp hiện tại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The stable row ID</b> It survives reordering.<br><b>The current array index</b> Indices can move to other rows.<br><b>The visible row count</b> A count identifies no row.<br><b>The current sort direction</b> Direction identifies no record.",
   "gtVi": "<b>ID ổn định của dòng</b> ID giữ nguyên khi đổi thứ tự.<br><b>Chỉ số mảng hiện tại</b> Chỉ số có thể trỏ tới dòng khác.<br><b>Số dòng đang hiện</b> Số lượng không định danh dòng.<br><b>Chiều sắp xếp hiện tại</b> Chiều sắp xếp không định danh bản ghi."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "<p><b>Chapter 3</b> · An uncontrolled input must supply its latest value on submit. Which source should the handler read?</p>",
   "vi": "<p><b>Chương 3</b> · Input uncontrolled cần cung cấp giá trị mới nhất khi gửi. Handler nên đọc nguồn nào?</p>",
   "pa": [
    [
     "The input’s current DOM value",
     "Giá trị DOM hiện tại của input"
    ],
    [
     "The original defaultValue prop",
     "Prop defaultValue ban đầu"
    ],
    [
     "The placeholder text",
     "Văn bản placeholder"
    ],
    [
     "The initial form schema",
     "Schema form ban đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The input’s current DOM value</b> The browser owns the edits.<br><b>The original defaultValue prop</b> It sets the initial value.<br><b>The placeholder text</b> A hint is separate from input.<br><b>The initial form schema</b> Rules do not contain user edits.",
   "gtVi": "<b>Giá trị DOM hiện tại của input</b> Trình duyệt quản lý các lần sửa.<br><b>Prop defaultValue ban đầu</b> Prop đặt giá trị đầu.<br><b>Văn bản placeholder</b> Gợi ý tách biệt với đầu vào.<br><b>Schema form ban đầu</b> Quy tắc không chứa nội dung đã sửa."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "<p><b>Chapter 3</b> · A schema accepts positive quantities. An empty field must show a required error before numeric conversion. What should run first?</p>",
   "vi": "<p><b>Chương 3</b> · Schema nhận số lượng dương. Ô trống phải báo bắt buộc trước khi đổi sang số. Nên làm gì trước?</p>",
   "pa": [
    [
     "Check trimmed text for emptiness",
     "Kiểm tra chuỗi sau trim có rỗng"
    ],
    [
     "Convert with Number immediately",
     "Đổi bằng Number ngay"
    ],
    [
     "Assign one as a default",
     "Gán mặc định bằng một"
    ],
    [
     "Clamp every value to one",
     "Ép mọi giá trị về một"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Check trimmed text for emptiness</b> This preserves the missing case.<br><b>Convert with Number immediately</b> Blank text can become zero.<br><b>Assign one as a default</b> This hides missing input.<br><b>Clamp every value to one</b> Invalid values become valid silently.",
   "gtVi": "<b>Kiểm tra chuỗi sau trim có rỗng</b> Cách này giữ riêng trường hợp thiếu.<br><b>Đổi bằng Number ngay</b> Chuỗi trắng có thể thành 0.<br><b>Gán mặc định bằng một</b> Cách này che đầu vào thiếu.<br><b>Ép mọi giá trị về một</b> Giá trị sai âm thầm thành hợp lệ."
  },
  {
   "ch": 3,
   "nguon": "rx-3-3-loi",
   "en": "<p><b>Chapter 3</b> · A server rejects a duplicate username. Which feedback helps the user recover without losing the rest of the form?</p>",
   "vi": "<p><b>Chương 3</b> · Máy chủ từ chối tên đăng nhập trùng. Phản hồi nào giúp sửa mà giữ các ô còn lại?</p>",
   "pa": [
    [
     "Keep values and focus the username",
     "Giữ dữ liệu và focus ô tên"
    ],
    [
     "Reset every field immediately",
     "Reset mọi ô ngay"
    ],
    [
     "Retry the unchanged form forever",
     "Thử lại form cũ vô hạn"
    ],
    [
     "Show success and close the form",
     "Báo thành công rồi đóng form"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep values and focus the username</b> The user can correct the offending field.<br><b>Reset every field immediately</b> Other edits are lost.<br><b>Retry the unchanged form forever</b> The conflict persists.<br><b>Show success and close the form</b> The server rejected the write.",
   "gtVi": "<b>Giữ dữ liệu và focus ô tên</b> Người dùng sửa đúng trường gây lỗi.<br><b>Reset mọi ô ngay</b> Các chỉnh sửa khác bị mất.<br><b>Thử lại form cũ vô hạn</b> Xung đột vẫn còn.<br><b>Báo thành công rồi đóng form</b> Máy chủ đã từ chối ghi."
  },
  {
   "ch": 3,
   "nguon": "rx-3-4-tieng-viet",
   "en": "<p><b>Chapter 3</b> · A live search should wait until Vietnamese composition ends. What should happen during composition?</p>",
   "vi": "<p><b>Chương 3</b> · Tìm kiếm trực tiếp cần chờ gõ tiếng Việt xong. Khi đang composition nên làm gì?</p>",
   "pa": [
    [
     "Keep editing but defer search",
     "Cho sửa nhưng hoãn tìm kiếm"
    ],
    [
     "Submit every intermediate value",
     "Gửi mọi giá trị trung gian"
    ],
    [
     "Clear the input after each key",
     "Xoá ô sau mỗi phím"
    ],
    [
     "Disable the input on first key",
     "Tắt input ở phím đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep editing but defer search</b> Intermediate text stays local.<br><b>Submit every intermediate value</b> Partial syllables trigger requests.<br><b>Clear the input after each key</b> This disrupts composition.<br><b>Disable the input on first key</b> The user cannot finish typing.",
   "gtVi": "<b>Cho sửa nhưng hoãn tìm kiếm</b> Văn bản trung gian giữ ở máy.<br><b>Gửi mọi giá trị trung gian</b> Âm tiết dở gây thêm request.<br><b>Xoá ô sau mỗi phím</b> Cách này phá quá trình gõ.<br><b>Tắt input ở phím đầu</b> Người dùng không gõ xong được."
  },
  {
   "ch": 3,
   "nguon": "rx-3-2-react-hook-form",
   "en": "<p><b>Chapter 3</b> · A form checks that the end date follows the start date. Which places can enforce this rule before saving? Choose TWO.</p>",
   "vi": "<p><b>Chương 3</b> · Form kiểm tra ngày kết thúc sau ngày bắt đầu. Có thể áp quy tắc này ở đâu trước khi lưu? Chọn HAI.</p>",
   "pa": [
    [
     "A schema checking both fields",
     "Schema kiểm tra cả hai trường"
    ],
    [
     "A server validation step",
     "Bước validate trên server"
    ],
    [
     "A required flag on each field",
     "Cờ required trên từng trường"
    ],
    [
     "A placeholder on the end field",
     "Placeholder ở trường kết thúc"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>A schema checking both fields</b> It can compare the pair.<br><b>A server validation step</b> It can reject invalid submissions.<br><b>A required flag on each field</b> Presence says nothing about order.<br><b>A placeholder on the end field</b> A hint cannot enforce ordering.",
   "gtVi": "<b>Schema kiểm tra cả hai trường</b> Schema so được cặp ngày.<br><b>Bước validate trên server</b> Server có thể từ chối dữ liệu sai.<br><b>Cờ required trên từng trường</b> Có đủ ngày chưa nói lên thứ tự.<br><b>Placeholder ở trường kết thúc</b> Gợi ý không ép được thứ tự."
  },
  {
   "ch": 3,
   "nguon": "rx-3-1-controlled",
   "en": "<p><b>Chapter 3</b> · A controlled checkbox always appears unchecked after a click. Which prop should follow the boolean state selected?</p>",
   "vi": "<p><b>Chương 3</b> · Checkbox controlled luôn bỏ chọn sau khi bấm. Prop nào phải theo state boolean selected?</p>",
   "pa": [
    [
     "<code>checked={selected}</code>",
     "<code>checked={selected}</code>"
    ],
    [
     "<code>value={selected}</code>",
     "<code>value={selected}</code>"
    ],
    [
     "<code>defaultChecked={selected}</code>",
     "<code>defaultChecked={selected}</code>"
    ],
    [
     "<code>name={fieldName}</code>",
     "<code>name={fieldName}</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>checked={selected}</code></b> It controls the selection.<br><b><code>value={selected}</code></b> It supplies submission data.<br><b><code>defaultChecked={selected}</code></b> It initializes uncontrolled input.<br><b><code>name={fieldName}</code></b> It names the form field.",
   "gtVi": "<b><code>checked={selected}</code></b> Prop này điều khiển trạng thái chọn.<br><b><code>value={selected}</code></b> Prop này cung cấp dữ liệu gửi.<br><b><code>defaultChecked={selected}</code></b> Prop này khởi tạo input uncontrolled.<br><b><code>name={fieldName}</code></b> Prop này đặt tên trường."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "<p><b>Chapter 4</b> · A resize effect adds a listener. Cleanup passes a fresh arrow to removeEventListener. What is wrong?</p>",
   "vi": "<p><b>Chương 4</b> · Effect resize thêm listener. Cleanup truyền arrow mới cho removeEventListener. Sai ở đâu?</p>",
   "pa": [
    [
     "Removal needs the same function",
     "Cần đúng hàm cũ để gỡ"
    ],
    [
     "Removal needs a new event name",
     "Cần tên sự kiện mới để gỡ"
    ],
    [
     "Cleanup must run before setup",
     "Cleanup phải chạy trước setup"
    ],
    [
     "The callback must return JSX",
     "Callback phải trả JSX"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Removal needs the same function</b> Listener identity must match.<br><b>Removal needs a new event name</b> The event type must match.<br><b>Cleanup must run before setup</b> The listener must exist first.<br><b>The callback must return JSX</b> Event listeners need no JSX.",
   "gtVi": "<b>Cần đúng hàm cũ để gỡ</b> Danh tính listener phải khớp.<br><b>Cần tên sự kiện mới để gỡ</b> Loại sự kiện phải khớp.<br><b>Cleanup phải chạy trước setup</b> Listener phải tồn tại trước.<br><b>Callback phải trả JSX</b> Listener không cần JSX."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "<p><b>Chapter 4</b> · A dashboard displays the number of visible rows. What avoids an extra commit after filtering?</p>",
   "vi": "<p><b>Chương 4</b> · Dashboard hiện số dòng đang thấy. Làm gì để tránh thêm một commit sau lọc?</p>",
   "pa": [
    [
     "Read the filtered array length",
     "Đọc độ dài mảng đã lọc"
    ],
    [
     "Set the count in an effect",
     "Đặt số đếm trong effect"
    ],
    [
     "Store a timer for the count",
     "Dùng timer cho số đếm"
    ],
    [
     "Fetch the count after every edit",
     "Fetch số đếm sau mỗi lần sửa"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Read the filtered array length</b> The value is available during render.<br><b>Set the count in an effect</b> The write can trigger another render.<br><b>Store a timer for the count</b> The update arrives later.<br><b>Fetch the count after every edit</b> This adds a network round trip.",
   "gtVi": "<b>Đọc độ dài mảng đã lọc</b> Giá trị có sẵn khi render.<br><b>Đặt số đếm trong effect</b> Lượt ghi có thể kích hoạt render nữa.<br><b>Dùng timer cho số đếm</b> Cập nhật đến sau.<br><b>Fetch số đếm sau mỗi lần sửa</b> Cách này thêm lượt gọi mạng."
  },
  {
   "ch": 4,
   "nguon": "rx-4-3-vong-lap",
   "en": "<p><b>Chapter 4</b> · An effect subscribes by room ID. A new display name should not reconnect the socket. What should the subscription depend on if it only reads the ID?</p>",
   "vi": "<p><b>Chương 4</b> · Effect đăng ký theo ID phòng. Đổi tên hiển thị không nên kết nối lại socket. Nếu chỉ đọc ID thì dependency nào phù hợp?</p>",
   "pa": [
    [
     "The primitive room ID",
     "ID phòng kiểu primitive"
    ],
    [
     "The whole profile object",
     "Cả object hồ sơ"
    ],
    [
     "A newly created options object",
     "Object tuỳ chọn mới tạo"
    ],
    [
     "The display name alone",
     "Chỉ tên hiển thị"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The primitive room ID</b> Only the subscription key matters.<br><b>The whole profile object</b> Unrelated edits may replace it.<br><b>A newly created options object</b> Its identity changes each render.<br><b>The display name alone</b> Room changes could be missed.",
   "gtVi": "<b>ID phòng kiểu primitive</b> Chỉ khoá đăng ký liên quan.<br><b>Cả object hồ sơ</b> Chỉnh sửa khác có thể thay object.<br><b>Object tuỳ chọn mới tạo</b> Danh tính đổi mỗi lần render.<br><b>Chỉ tên hiển thị</b> Có thể bỏ sót đổi phòng."
  },
  {
   "ch": 4,
   "nguon": "rx-4-4-custom-hook",
   "en": "<p><b>Chapter 4</b> · A custom hook attaches a listener only when enabled. How can it preserve hook order?</p>",
   "vi": "<p><b>Chương 4</b> · Custom hook gắn listener khi enabled. Làm sao giữ thứ tự hook?</p>",
   "pa": [
    [
     "Call useEffect always and guard inside",
     "Luôn gọi useEffect, kiểm tra bên trong"
    ],
    [
     "Call useEffect only when enabled",
     "Chỉ gọi useEffect khi enabled"
    ],
    [
     "Call useEffect inside a click handler",
     "Gọi useEffect trong click handler"
    ],
    [
     "Call useEffect inside a loop",
     "Gọi useEffect trong vòng lặp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Call useEffect always and guard inside</b> The hook call stays in place.<br><b>Call useEffect only when enabled</b> The call count changes.<br><b>Call useEffect inside a click handler</b> Handlers are outside rendering.<br><b>Call useEffect inside a loop</b> Loop calls violate hook rules.",
   "gtVi": "<b>Luôn gọi useEffect, kiểm tra bên trong</b> Lời gọi hook giữ nguyên vị trí.<br><b>Chỉ gọi useEffect khi enabled</b> Số lần gọi thay đổi.<br><b>Gọi useEffect trong click handler</b> Handler nằm ngoài render.<br><b>Gọi useEffect trong vòng lặp</b> Gọi trong vòng lặp vi phạm quy tắc hook."
  },
  {
   "ch": 4,
   "nguon": "rx-4-1-use-effect",
   "en": "<p><b>Chapter 4</b> · A team replaces an effect cleanup with a flag that ignores callbacks. The external subscription remains active. What still needs fixing?</p>",
   "vi": "<p><b>Chương 4</b> · Nhóm thay cleanup bằng cờ bỏ qua callback. Đăng ký bên ngoài vẫn hoạt động. Cần sửa gì?</p>",
   "pa": [
    [
     "Unsubscribe from the source",
     "Huỷ đăng ký với nguồn"
    ],
    [
     "Reset the local flag on render",
     "Reset cờ cục bộ khi render"
    ],
    [
     "Hide the component with CSS",
     "Ẩn component bằng CSS"
    ],
    [
     "Use a larger timeout value",
     "Dùng timeout lớn hơn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Unsubscribe from the source</b> The source can release resources.<br><b>Reset the local flag on render</b> The subscription still exists.<br><b>Hide the component with CSS</b> Hiding does not unsubscribe.<br><b>Use a larger timeout value</b> Time does not release the listener.",
   "gtVi": "<b>Huỷ đăng ký với nguồn</b> Nguồn có thể giải phóng tài nguyên.<br><b>Reset cờ cục bộ khi render</b> Đăng ký vẫn còn.<br><b>Ẩn component bằng CSS</b> Ẩn không huỷ đăng ký.<br><b>Dùng timeout lớn hơn</b> Thời gian không gỡ listener."
  },
  {
   "ch": 4,
   "nguon": "rx-4-2-khong-can",
   "en": "<p><b>Chapter 4</b> · An expensive calculation depends only on two props. A teammate puts it in an effect and stores the answer. What should they try first?</p>",
   "vi": "<p><b>Chương 4</b> · Phép tính tốn kém chỉ phụ thuộc hai prop. Đồng đội đặt trong effect và lưu kết quả. Nên thử gì trước?</p>",
   "pa": [
    [
     "Derive during render and measure",
     "Tính khi render rồi đo"
    ],
    [
     "Add the answer as a dependency",
     "Thêm kết quả vào dependency"
    ],
    [
     "Clear the answer before each render",
     "Xoá kết quả trước mỗi render"
    ],
    [
     "Store a second copy in context",
     "Lưu thêm bản sao trong context"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Derive during render and measure</b> This avoids derived state drift.<br><b>Add the answer as a dependency</b> The effect may trigger itself.<br><b>Clear the answer before each render</b> This creates extra updates.<br><b>Store a second copy in context</b> More copies need synchronization.",
   "gtVi": "<b>Tính khi render rồi đo</b> Cách này tránh lệch state dẫn xuất.<br><b>Thêm kết quả vào dependency</b> Effect có thể tự kích hoạt.<br><b>Xoá kết quả trước mỗi render</b> Cách này tạo thêm cập nhật.<br><b>Lưu thêm bản sao trong context</b> Thêm bản sao cần đồng bộ."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "ch": 2,
   "nguon": "rx-2-3-object-array",
   "points": 5,
   "en": "<p><b>Chapter 2</b> · <code>adjust</code></p><p>Write <code>adjust(rows, id, delta)</code> for a functional state update. IDs are unique. Add the integer delta to the matching row’s count but never go below zero. Return the original array for a missing ID or unchanged count. Otherwise copy only the changed row and its containing array. Preserve all fields and order.</p>",
   "vi": "<p><b>Chương 2</b> · <code>adjust</code></p><p>Viết <code>adjust(rows, id, delta)</code> cho cập nhật state theo hàm. ID duy nhất. Cộng delta nguyên vào count của dòng khớp nhưng không xuống dưới 0. Trả mảng gốc nếu thiếu ID hoặc số lượng không đổi. Nếu đổi, chỉ sao chép dòng đó và mảng chứa. Giữ mọi trường và thứ tự.</p>",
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
   "en": "<p><b>Chapter 3</b> · <code>validate</code></p><p>Write <code>validate(draft)</code> for a form accepting a range of seats. The strings start and end must be decimal digits only after trimming, with values from 1 to 99 inclusive. Leading zeros are allowed. Return an object containing only invalid fields with code range. If both are valid but end is smaller, return only end with code order. Insert start before end when both fail.</p>",
   "vi": "<p><b>Chương 3</b> · <code>validate</code></p><p>Viết <code>validate(draft)</code> cho form chọn dải ghế. Hai chuỗi start và end sau trim chỉ chứa chữ số thập phân, giá trị từ 1 tới 99 kể cả hai biên. Cho phép số 0 ở đầu. Trả object chỉ gồm trường sai với mã range. Nếu cả hai hợp lệ nhưng end nhỏ hơn, chỉ trả end với mã order. Khi cả hai sai, thêm start trước end.</p>",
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
