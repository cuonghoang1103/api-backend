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
   "en": "<p><b>Chapter 10</b> · The booking grid and its sidebar must agree on the displayed week. Which design survives navigation from either control?</p>",
   "vi": "<p><b>Chương 10</b> · Lưới đặt lịch và thanh bên phải hiển thị cùng tuần. Thiết kế nào vẫn đúng khi điều hướng từ cả hai nơi?</p>",
   "pa": [
    [
     "Share one week identifier",
     "Dùng chung một ID tuần"
    ],
    [
     "Let each view choose its own week",
     "Mỗi view tự chọn tuần"
    ],
    [
     "Copy the week once at mount",
     "Chép tuần một lần khi mount"
    ],
    [
     "Infer the week from the first slot",
     "Suy tuần từ khung giờ đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Share one week identifier</b> Both views derive from one source.<br><b>Let each view choose its own week</b> Navigation can update only one.<br><b>Copy the week once at mount</b> Later changes are missed.<br><b>Infer the week from the first slot</b> The grid can be empty.",
   "gtVi": "<b>Dùng chung một ID tuần</b> Hai view lấy từ cùng nguồn.<br><b>Mỗi view tự chọn tuần</b> Điều hướng có thể chỉ cập nhật một bên.<br><b>Chép tuần một lần khi mount</b> Thay đổi sau bị bỏ sót.<br><b>Suy tuần từ khung giờ đầu</b> Lưới có thể rỗng."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "<p><b>Chapter 10</b> · A booking edit changes the time but keeps the ID. The grid still shows the old slot after success. What should the update cover?</p>",
   "vi": "<p><b>Chương 10</b> · Sửa lịch đổi giờ nhưng giữ ID. Lưới vẫn hiện giờ cũ sau khi thành công. Cần cập nhật gì?</p>",
   "pa": [
    [
     "Both affected time slots",
     "Cả hai khung giờ bị ảnh hưởng"
    ],
    [
     "Only the patient’s display name",
     "Chỉ tên hiển thị bệnh nhân"
    ],
    [
     "Only the new slot’s label",
     "Chỉ nhãn giờ mới"
    ],
    [
     "Only the booking form draft",
     "Chỉ bản nháp form đặt lịch"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Both affected time slots</b> The old slot opens and the new one fills.<br><b>Only the patient’s display name</b> That leaves availability stale.<br><b>Only the new slot’s label</b> The old slot stays blocked.<br><b>Only the booking form draft</b> The grid reads server data.",
   "gtVi": "<b>Cả hai khung giờ bị ảnh hưởng</b> Giờ cũ trống, giờ mới bị chiếm.<br><b>Chỉ tên hiển thị bệnh nhân</b> Cách này giữ tình trạng trống cũ.<br><b>Chỉ nhãn giờ mới</b> Giờ cũ vẫn bị chặn.<br><b>Chỉ bản nháp form đặt lịch</b> Lưới đọc dữ liệu server."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "<p><b>Chapter 10</b> · A grid marks unavailable times only with red. How can a screen reader distinguish them?</p>",
   "vi": "<p><b>Chương 10</b> · Lưới chỉ đánh dấu giờ hết chỗ bằng màu đỏ. Làm sao để trình đọc màn hình phân biệt?</p>",
   "pa": [
    [
     "Expose availability in text and semantics",
     "Thể hiện tình trạng bằng chữ và ngữ nghĩa"
    ],
    [
     "Use a darker shade of red",
     "Dùng màu đỏ đậm hơn"
    ],
    [
     "Make the grid slightly wider",
     "Tăng nhẹ chiều rộng lưới"
    ],
    [
     "Hide unavailable hours visually",
     "Ẩn giờ hết chỗ về mặt hiển thị"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Expose availability in text and semantics</b> The state is available without color.<br><b>Use a darker shade of red</b> Color alone carries no spoken state.<br><b>Make the grid slightly wider</b> Width adds no information.<br><b>Hide unavailable hours visually</b> The user loses the time context.",
   "gtVi": "<b>Thể hiện tình trạng bằng chữ và ngữ nghĩa</b> Có thể biết trạng thái mà không cần màu.<br><b>Dùng màu đỏ đậm hơn</b> Chỉ màu không truyền trạng thái qua giọng đọc.<br><b>Tăng nhẹ chiều rộng lưới</b> Chiều rộng không thêm thông tin.<br><b>Ẩn giờ hết chỗ về mặt hiển thị</b> Người dùng mất ngữ cảnh thời gian."
  },
  {
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "en": "<p><b>Chapter 10</b> · A user switches weeks while a booking form is open. The draft refers to a slot outside the new week. What is safest before confirmation?</p>",
   "vi": "<p><b>Chương 10</b> · Người dùng đổi tuần khi form đặt lịch đang mở. Bản nháp trỏ tới giờ ngoài tuần mới. Làm gì an toàn trước khi xác nhận?</p>",
   "pa": [
    [
     "Show the exact date and recheck availability",
     "Hiện đúng ngày và kiểm tra lại chỗ trống"
    ],
    [
     "Replace the date with the first visible day",
     "Thay ngày bằng ngày đầu đang thấy"
    ],
    [
     "Hide the date and keep only the hour",
     "Ẩn ngày, chỉ giữ giờ"
    ],
    [
     "Submit the displayed week automatically",
     "Tự gửi tuần đang hiển thị"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Show the exact date and recheck availability</b> The intent and current slot are explicit.<br><b>Replace the date with the first visible day</b> That changes the user’s choice silently.<br><b>Hide the date and keep only the hour</b> The hour is ambiguous across weeks.<br><b>Submit the displayed week automatically</b> A week does not identify the chosen slot.",
   "gtVi": "<b>Hiện đúng ngày và kiểm tra lại chỗ trống</b> Ý định và giờ hiện tại đều rõ.<br><b>Thay ngày bằng ngày đầu đang thấy</b> Cách này âm thầm đổi lựa chọn.<br><b>Ẩn ngày, chỉ giữ giờ</b> Cùng giờ có thể thuộc nhiều tuần.<br><b>Tự gửi tuần đang hiển thị</b> Tuần không định danh giờ đã chọn."
  },
  {
   "ch": 10,
   "nguon": "rx-10-3-chat-luong",
   "en": "<p><b>Chapter 10</b> · A booking test passes on a fast connection but fails on a slow one. Which fixture tests the pending state deterministically?</p>",
   "vi": "<p><b>Chương 10</b> · Test đặt lịch qua khi mạng nhanh nhưng lỗi khi mạng chậm. Fixture nào kiểm tra trạng thái chờ ổn định?</p>",
   "pa": [
    [
     "Hold the response until the assertion",
     "Giữ phản hồi tới lúc assertion"
    ],
    [
     "Sleep for a fixed short interval",
     "Sleep một khoảng ngắn cố định"
    ],
    [
     "Use only the production server",
     "Chỉ dùng máy chủ production"
    ],
    [
     "Assert after the success message",
     "Assert sau thông báo thành công"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Hold the response until the assertion</b> The test controls the pending window.<br><b>Sleep for a fixed short interval</b> The response may arrive sooner.<br><b>Use only the production server</b> Network timing varies.<br><b>Assert after the success message</b> The pending state is over.",
   "gtVi": "<b>Giữ phản hồi tới lúc assertion</b> Test kiểm soát khoảng chờ.<br><b>Sleep một khoảng ngắn cố định</b> Phản hồi có thể tới sớm hơn.<br><b>Chỉ dùng máy chủ production</b> Thời gian mạng biến động.<br><b>Assert sau thông báo thành công</b> Trạng thái chờ đã kết thúc."
  },
  {
   "ch": 10,
   "nguon": "rx-10-4-tong-ket",
   "en": "<p><b>Chapter 10</b> · A static deployment works locally. The production page requests scripts from the domain root although the app lives under /clinic/. What should the build reflect?</p>",
   "vi": "<p><b>Chương 10</b> · Bản tĩnh chạy ở máy cá nhân. Production tải script từ gốc domain dù app nằm dưới /clinic/. Build cần phản ánh gì?</p>",
   "pa": [
    [
     "The deployment base path",
     "Đường dẫn base khi triển khai"
    ],
    [
     "The user’s time zone",
     "Múi giờ người dùng"
    ],
    [
     "The component tree depth",
     "Độ sâu cây component"
    ],
    [
     "The number of booking routes",
     "Số route đặt lịch"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The deployment base path</b> Asset URLs need the correct prefix.<br><b>The user’s time zone</b> Time does not resolve paths.<br><b>The component tree depth</b> Nesting does not control asset URLs.<br><b>The number of booking routes</b> Route count cannot fix the prefix.",
   "gtVi": "<b>Đường dẫn base khi triển khai</b> URL tài nguyên cần đúng tiền tố.<br><b>Múi giờ người dùng</b> Thời gian không phân giải đường dẫn.<br><b>Độ sâu cây component</b> Lồng component không chi phối URL tài nguyên.<br><b>Số route đặt lịch</b> Số route không sửa tiền tố."
  },
  {
   "ch": 11,
   "nguon": "rx-11-1-virtual-dom",
   "en": "<p><b>Chapter 11</b> · A parent renders again with identical text. Which observation distinguishes rendering from DOM mutation?</p>",
   "vi": "<p><b>Chương 11</b> · Parent render lại với cùng văn bản. Quan sát nào phân biệt render và thay đổi DOM?</p>",
   "pa": [
    [
     "Compare render logs with DOM mutations",
     "So log render với thay đổi DOM"
    ],
    [
     "Count only component invocations",
     "Chỉ đếm lần gọi component"
    ],
    [
     "Count all JSX expressions",
     "Đếm mọi biểu thức JSX"
    ],
    [
     "Compare source file lengths",
     "So độ dài tệp nguồn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Compare render logs with DOM mutations</b> React can reuse the existing DOM.<br><b>Count only component invocations</b> Calls need not commit changes.<br><b>Count all JSX expressions</b> Source count says little about updates.<br><b>Compare source file lengths</b> File size misses runtime behavior.",
   "gtVi": "<b>So log render với thay đổi DOM</b> React có thể dùng lại DOM hiện có.<br><b>Chỉ đếm lần gọi component</b> Lời gọi có thể không commit thay đổi.<br><b>Đếm mọi biểu thức JSX</b> Số biểu thức không nói về cập nhật.<br><b>So độ dài tệp nguồn</b> Kích thước bỏ qua hành vi runtime."
  },
  {
   "ch": 11,
   "nguon": "rx-11-2-key-identity",
   "en": "<p><b>Chapter 11</b> · A chat pane should preserve draft text when only the page theme changes. Which identity should remain stable?</p>",
   "vi": "<p><b>Chương 11</b> · Khung chat cần giữ nháp khi chỉ đổi theme. Danh tính nào nên giữ ổn định?</p>",
   "pa": [
    [
     "The pane’s type and key",
     "Kiểu và key của khung chat"
    ],
    [
     "A key derived from the theme",
     "Key tính từ theme"
    ],
    [
     "A wrapper chosen by theme",
     "Wrapper chọn theo theme"
    ],
    [
     "A fresh pane definition",
     "Định nghĩa pane mới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The pane’s type and key</b> React can match the same pane.<br><b>A key derived from the theme</b> Changing it resets state.<br><b>A wrapper chosen by theme</b> Replacing the ancestor remounts descendants.<br><b>A fresh pane definition</b> The type changes.",
   "gtVi": "<b>Kiểu và key của khung chat</b> React ghép được cùng khung.<br><b>Key tính từ theme</b> Đổi key làm reset state.<br><b>Wrapper chọn theo theme</b> Thay tổ tiên làm con mount lại.<br><b>Định nghĩa pane mới</b> Kiểu thay đổi."
  },
  {
   "ch": 11,
   "nguon": "rx-11-3-strict-mode-ref",
   "en": "<p><b>Chapter 11</b> · A component stores an interval ID in a ref. Why is that useful?</p>",
   "vi": "<p><b>Chương 11</b> · Component lưu ID interval trong ref. Vì sao hữu ích?</p>",
   "pa": [
    [
     "The ID survives renders without a repaint",
     "ID giữ qua render mà không kích hoạt render mới"
    ],
    [
     "The ID becomes a visible counter",
     "ID trở thành bộ đếm hiển thị"
    ],
    [
     "The interval clears itself automatically",
     "Interval tự xoá"
    ],
    [
     "The ID is shared across all instances",
     "ID dùng chung giữa các instance"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The ID survives renders without a repaint</b> The ref stores mutable bookkeeping.<br><b>The ID becomes a visible counter</b> Ref changes do not trigger rendering.<br><b>The interval clears itself automatically</b> Cleanup must still clear it.<br><b>The ID is shared across all instances</b> Each instance has its own ref.",
   "gtVi": "<b>ID giữ qua render mà không kích hoạt render mới</b> Ref giữ dữ liệu quản lý có thể sửa.<br><b>ID trở thành bộ đếm hiển thị</b> Đổi ref không kích hoạt render.<br><b>Interval tự xoá</b> Cleanup vẫn phải xoá.<br><b>ID dùng chung giữa các instance</b> Mỗi instance có ref riêng."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "<p><b>Chapter 11</b> · A portal menu is placed under body. The team expects CSS inherited from a card to follow it. Which rule decides the menu’s inherited font?</p>",
   "vi": "<p><b>Chương 11</b> · Menu portal đặt dưới body. Nhóm mong CSS kế thừa từ card đi theo menu. Quy tắc nào quyết định font kế thừa?</p>",
   "pa": [
    [
     "Follow the actual DOM ancestors",
     "Theo tổ tiên DOM thực tế"
    ],
    [
     "Follow the component’s React ancestors",
     "Theo tổ tiên React của component"
    ],
    [
     "Follow the nearest Suspense boundary",
     "Theo Suspense boundary gần nhất"
    ],
    [
     "Follow the portal’s key value",
     "Theo giá trị key của portal"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Follow the actual DOM ancestors</b> CSS inheritance follows DOM placement.<br><b>Follow the component’s React ancestors</b> That governs React context.<br><b>Follow the nearest Suspense boundary</b> Suspense controls loading UI.<br><b>Follow the portal’s key value</b> Keys identify siblings.",
   "gtVi": "<b>Theo tổ tiên DOM thực tế</b> CSS kế thừa theo vị trí DOM.<br><b>Theo tổ tiên React của component</b> Cây này chi phối React context.<br><b>Theo Suspense boundary gần nhất</b> Suspense quản lý UI khi tải.<br><b>Theo giá trị key của portal</b> Key định danh phần tử ngang hàng."
  },
  {
   "ch": 11,
   "nguon": "rx-11-4-portal-error-boundary",
   "en": "<p><b>Chapter 11</b> · A chart throws during render. The surrounding page must remain usable. Where should an error boundary sit?</p>",
   "vi": "<p><b>Chương 11</b> · Biểu đồ ném lỗi khi render. Phần còn lại phải dùng được. Nên đặt error boundary ở đâu?</p>",
   "pa": [
    [
     "Immediately around the chart",
     "Ngay quanh biểu đồ"
    ],
    [
     "Inside the failing chart’s output",
     "Trong output của biểu đồ lỗi"
    ],
    [
     "Around the whole application only",
     "Chỉ quanh toàn ứng dụng"
    ],
    [
     "Inside the network client alone",
     "Chỉ trong network client"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Immediately around the chart</b> Only the chart subtree needs fallback.<br><b>Inside the failing chart’s output</b> The chart may throw before returning.<br><b>Around the whole application only</b> The entire page may be replaced.<br><b>Inside the network client alone</b> This cannot catch render errors.",
   "gtVi": "<b>Ngay quanh biểu đồ</b> Chỉ cây con biểu đồ cần fallback.<br><b>Trong output của biểu đồ lỗi</b> Biểu đồ có thể lỗi trước khi return.<br><b>Chỉ quanh toàn ứng dụng</b> Cả trang có thể bị thay.<br><b>Chỉ trong network client</b> Cách này không bắt lỗi render."
  },
  {
   "ch": 11,
   "nguon": "rx-11-3-strict-mode-ref",
   "en": "<p><b>Chapter 11</b> · A callback ref registers nodes in a map. Which changes prevent stale entries when rows disappear? Choose TWO.</p>",
   "vi": "<p><b>Chương 11</b> · Callback ref đăng ký node vào map. Thay đổi nào tránh mục cũ khi dòng biến mất? Chọn HAI.</p>",
   "pa": [
    [
     "Return a cleanup that deletes the entry",
     "Trả cleanup xoá mục"
    ],
    [
     "Delete on a null callback without cleanup",
     "Xoá khi callback nhận null nếu không có cleanup"
    ],
    [
     "Append every node without removal",
     "Thêm mọi node mà không xoá"
    ],
    [
     "Store every node under a random key",
     "Lưu mỗi node bằng key ngẫu nhiên"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Return a cleanup that deletes the entry</b> React 19 supports ref cleanup.<br><b>Delete on a null callback without cleanup</b> Detachment can signal null.<br><b>Append every node without removal</b> Detached nodes remain retained.<br><b>Store every node under a random key</b> Old keys remain in the map.",
   "gtVi": "<b>Trả cleanup xoá mục</b> React 19 hỗ trợ cleanup ref.<br><b>Xoá khi callback nhận null nếu không có cleanup</b> Khi gỡ có thể nhận null.<br><b>Thêm mọi node mà không xoá</b> Node đã gỡ vẫn bị giữ.<br><b>Lưu mỗi node bằng key ngẫu nhiên</b> Key cũ vẫn trong map."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "<p><b>Chapter 12</b> · A profile and its activity feed suspend independently. The profile should appear as soon as it is ready. Which boundary design fits?</p>",
   "vi": "<p><b>Chương 12</b> · Hồ sơ và feed hoạt động suspend độc lập. Hồ sơ cần hiện ngay khi sẵn sàng. Đặt boundary thế nào?</p>",
   "pa": [
    [
     "Give each panel its own Suspense",
     "Mỗi panel có Suspense riêng"
    ],
    [
     "Wrap both in one outer Suspense only",
     "Chỉ bọc cả hai bằng một Suspense ngoài"
    ],
    [
     "Use one spinner outside React",
     "Dùng một spinner ngoài React"
    ],
    [
     "Remove both local boundaries",
     "Bỏ cả hai boundary cục bộ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Give each panel its own Suspense</b> One panel can reveal independently.<br><b>Wrap both in one outer Suspense only</b> The panels reveal together.<br><b>Use one spinner outside React</b> It cannot coordinate suspended subtrees.<br><b>Remove both local boundaries</b> There is no local loading fallback.",
   "gtVi": "<b>Mỗi panel có Suspense riêng</b> Một panel có thể hiện độc lập.<br><b>Chỉ bọc cả hai bằng một Suspense ngoài</b> Hai panel hiện cùng nhau.<br><b>Dùng một spinner ngoài React</b> Spinner không điều phối cây con suspend.<br><b>Bỏ cả hai boundary cục bộ</b> Không có fallback tải cục bộ."
  },
  {
   "ch": 12,
   "nguon": "rx-12-2-transition",
   "en": "<p><b>Chapter 12</b> · A transition starts a report refresh. Before it commits, the user switches to a different report. Which assumption is unsafe?</p>",
   "vi": "<p><b>Chương 12</b> · Transition bắt đầu làm mới báo cáo. Trước khi commit, người dùng đổi sang báo cáo khác. Giả định nào không an toàn?</p>",
   "pa": [
    [
     "Every intermediate render will commit",
     "Mọi lượt render trung gian đều commit"
    ],
    [
     "The urgent update can take priority",
     "Cập nhật gấp có thể được ưu tiên"
    ],
    [
     "The report calculation should be pure",
     "Phép tính báo cáo cần thuần"
    ],
    [
     "The UI can indicate pending work",
     "UI có thể báo đang xử lý"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Every intermediate render will commit</b> React may interrupt and restart work.<br><b>The urgent update can take priority</b> That is a supported scheduling behavior.<br><b>The report calculation should be pure</b> Replaying pure work is safe.<br><b>The UI can indicate pending work</b> The pending flag serves that purpose.",
   "gtVi": "<b>Mọi lượt render trung gian đều commit</b> React có thể ngắt rồi làm lại.<br><b>Cập nhật gấp có thể được ưu tiên</b> Đây là hành vi lập lịch được hỗ trợ.<br><b>Phép tính báo cáo cần thuần</b> Chạy lại phép tính thuần là an toàn.<br><b>UI có thể báo đang xử lý</b> Cờ pending phục vụ việc đó."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "<p><b>Chapter 12</b> · A form action returns validation errors. Which state should drive the field messages?</p>",
   "vi": "<p><b>Chương 12</b> · Form action trả lỗi validation. State nào nên điều khiển thông báo từng trường?</p>",
   "pa": [
    [
     "The returned action state",
     "State action trả về"
    ],
    [
     "The initial default values",
     "Giá trị mặc định ban đầu"
    ],
    [
     "The previous pending flag",
     "Cờ pending trước đó"
    ],
    [
     "The form’s CSS class",
     "Class CSS của form"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The returned action state</b> It carries the latest errors.<br><b>The initial default values</b> They lack the response.<br><b>The previous pending flag</b> Pending describes progress only.<br><b>The form’s CSS class</b> Styling lacks error details.",
   "gtVi": "<b>State action trả về</b> Nó chứa lỗi mới nhất.<br><b>Giá trị mặc định ban đầu</b> Chúng thiếu phản hồi.<br><b>Cờ pending trước đó</b> Pending chỉ mô tả tiến độ.<br><b>Class CSS của form</b> Style thiếu chi tiết lỗi."
  },
  {
   "ch": 12,
   "nguon": "rx-12-3-actions",
   "en": "<p><b>Chapter 12</b> · A message appears optimistically while sending. The server rejects it. What should the confirmed list contain?</p>",
   "vi": "<p><b>Chương 12</b> · Tin nhắn hiện tạm khi đang gửi. Server từ chối. Danh sách đã xác nhận nên chứa gì?</p>",
   "pa": [
    [
     "Only the previously confirmed messages",
     "Chỉ tin nhắn đã xác nhận trước đó"
    ],
    [
     "The failed message as confirmed",
     "Tin lỗi dưới dạng đã xác nhận"
    ],
    [
     "An extra copy of the failed message",
     "Thêm một bản sao tin lỗi"
    ],
    [
     "No previous messages at all",
     "Không còn tin trước đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Only the previously confirmed messages</b> The failed item never became durable.<br><b>The failed message as confirmed</b> The server rejected the write.<br><b>An extra copy of the failed message</b> Duplication cannot confirm it.<br><b>No previous messages at all</b> The failure concerns one write.",
   "gtVi": "<b>Chỉ tin nhắn đã xác nhận trước đó</b> Mục lỗi chưa được lưu.<br><b>Tin lỗi dưới dạng đã xác nhận</b> Server từ chối ghi.<br><b>Thêm một bản sao tin lỗi</b> Nhân đôi không xác nhận được.<br><b>Không còn tin trước đó</b> Lỗi chỉ liên quan một lượt ghi."
  },
  {
   "ch": 12,
   "nguon": "rx-12-4-compiler-rsc",
   "en": "<p><b>Chapter 12</b> · A Server Component reads a database and passes data to a Client Component. What should cross the boundary?</p>",
   "vi": "<p><b>Chương 12</b> · Server Component đọc cơ sở dữ liệu rồi truyền dữ liệu cho Client Component. Nên chuyển gì qua ranh giới?</p>",
   "pa": [
    [
     "Serializable display data",
     "Dữ liệu hiển thị tuần tự hoá được"
    ],
    [
     "The live database connection",
     "Kết nối cơ sở dữ liệu đang mở"
    ],
    [
     "An arbitrary server closure",
     "Closure server bất kỳ"
    ],
    [
     "The server process object",
     "Object tiến trình server"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Serializable display data</b> The client needs the result.<br><b>The live database connection</b> A connection cannot travel as a prop.<br><b>An arbitrary server closure</b> Ordinary functions cannot cross as data.<br><b>The server process object</b> It belongs to the server runtime.",
   "gtVi": "<b>Dữ liệu hiển thị tuần tự hoá được</b> Client cần kết quả.<br><b>Kết nối cơ sở dữ liệu đang mở</b> Kết nối không truyền như prop được.<br><b>Closure server bất kỳ</b> Hàm thường không truyền như dữ liệu.<br><b>Object tiến trình server</b> Object thuộc runtime server."
  },
  {
   "ch": 12,
   "nguon": "rx-12-1-suspense-use",
   "en": "<p><b>Chapter 12</b> · A component reads a promise with use. Which source avoids creating an uncached promise on every render?</p>",
   "vi": "<p><b>Chương 12</b> · Component đọc promise bằng use. Nguồn nào tránh tạo promise chưa cache mỗi lần render?</p>",
   "pa": [
    [
     "A stable promise supplied by the server",
     "Promise ổn định từ server"
    ],
    [
     "A fresh fetch inside render",
     "Fetch mới trong render"
    ],
    [
     "A new Promise in the return expression",
     "New Promise trong biểu thức return"
    ],
    [
     "A new async wrapper per read",
     "Wrapper async mới mỗi lượt đọc"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A stable promise supplied by the server</b> The same resource can be read again.<br><b>A fresh fetch inside render</b> Each call creates a new promise.<br><b>A new Promise in the return expression</b> The identity changes each render.<br><b>A new async wrapper per read</b> An async call returns another promise.",
   "gtVi": "<b>Promise ổn định từ server</b> Có thể đọc lại cùng tài nguyên.<br><b>Fetch mới trong render</b> Mỗi lệnh tạo promise mới.<br><b>New Promise trong biểu thức return</b> Danh tính đổi mỗi render.<br><b>Wrapper async mới mỗi lượt đọc</b> Lời gọi async trả promise khác."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "<p><b>Chapter 13</b> · A headless menu should support two visual themes. Which responsibility should remain shared?</p>",
   "vi": "<p><b>Chương 13</b> · Menu headless cần hỗ trợ hai theme. Trách nhiệm nào nên dùng chung?</p>",
   "pa": [
    [
     "Keyboard navigation and selection",
     "Điều hướng bàn phím và chọn"
    ],
    [
     "Every pixel of the border",
     "Từng pixel viền"
    ],
    [
     "The brand’s exact palette",
     "Bảng màu chính xác của thương hiệu"
    ],
    [
     "Each page’s background image",
     "Ảnh nền từng trang"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keyboard navigation and selection</b> Behavior can survive visual changes.<br><b>Every pixel of the border</b> Border belongs to styling.<br><b>The brand’s exact palette</b> Themes need different palettes.<br><b>Each page’s background image</b> Page decoration is independent.",
   "gtVi": "<b>Điều hướng bàn phím và chọn</b> Hành vi giữ được khi đổi giao diện.<br><b>Từng pixel viền</b> Viền thuộc style.<br><b>Bảng màu chính xác của thương hiệu</b> Theme cần bảng màu khác nhau.<br><b>Ảnh nền từng trang</b> Trang trí trang độc lập."
  },
  {
   "ch": 13,
   "nguon": "rx-13-2-hook-styling",
   "en": "<p><b>Chapter 13</b> · Two features define a global class named title. Which change prevents accidental cross-feature styling?</p>",
   "vi": "<p><b>Chương 13</b> · Hai feature định nghĩa class toàn cục title. Cách nào tránh style tác động chéo?</p>",
   "pa": [
    [
     "Scope classes with CSS Modules",
     "Giới hạn class bằng CSS Modules"
    ],
    [
     "Import both styles twice",
     "Import cả hai style hai lần"
    ],
    [
     "Use the same global selector later",
     "Dùng lại selector toàn cục ở sau"
    ],
    [
     "Move both files to one directory",
     "Chuyển hai tệp tới cùng thư mục"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Scope classes with CSS Modules</b> Local names get distinct selectors.<br><b>Import both styles twice</b> The selectors still collide.<br><b>Use the same global selector later</b> The cascade still affects both.<br><b>Move both files to one directory</b> Paths do not scope CSS.",
   "gtVi": "<b>Giới hạn class bằng CSS Modules</b> Tên cục bộ có selector riêng.<br><b>Import cả hai style hai lần</b> Selector vẫn xung đột.<br><b>Dùng lại selector toàn cục ở sau</b> Cascade vẫn tác động cả hai.<br><b>Chuyển hai tệp tới cùng thư mục</b> Đường dẫn không giới hạn CSS."
  },
  {
   "ch": 13,
   "nguon": "rx-13-3-danh-sach-dai",
   "en": "<p><b>Chapter 13</b> · A virtual list unmounts off-screen rows. How can a draft survive scrolling away and back?</p>",
   "vi": "<p><b>Chương 13</b> · List ảo unmount dòng ngoài màn hình. Làm sao giữ bản nháp khi cuộn đi rồi quay lại?</p>",
   "pa": [
    [
     "Store drafts above rows by ID",
     "Lưu nháp phía trên theo ID"
    ],
    [
     "Keep the draft only in row state",
     "Chỉ giữ nháp trong state dòng"
    ],
    [
     "Use the viewport position as ID",
     "Dùng vị trí trong viewport làm ID"
    ],
    [
     "Reset all drafts on scroll",
     "Reset mọi nháp khi cuộn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Store drafts above rows by ID</b> Unmounting a row leaves the draft intact.<br><b>Keep the draft only in row state</b> Unmounting discards it.<br><b>Use the viewport position as ID</b> Another row can occupy that slot.<br><b>Reset all drafts on scroll</b> This discards user edits.",
   "gtVi": "<b>Lưu nháp phía trên theo ID</b> Unmount dòng vẫn giữ nháp.<br><b>Chỉ giữ nháp trong state dòng</b> Unmount làm mất state.<br><b>Dùng vị trí trong viewport làm ID</b> Dòng khác có thể chiếm vị trí.<br><b>Reset mọi nháp khi cuộn</b> Cách này bỏ chỉnh sửa."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "<p><b>Chapter 13</b> · A CMS supplies rich text. Which approaches prevent untrusted HTML from becoming executable markup? Choose TWO.</p>",
   "vi": "<p><b>Chương 13</b> · CMS cấp văn bản có định dạng. Cách nào ngăn HTML không tin cậy trở thành markup thực thi được? Chọn HAI.</p>",
   "pa": [
    [
     "Render it as plain text if formatting is optional",
     "Render dạng chữ nếu không cần định dạng"
    ],
    [
     "Sanitize with an allowlist before HTML insertion",
     "Lọc theo danh sách cho phép trước khi chèn HTML"
    ],
    [
     "Trust all strings from authenticated editors",
     "Tin mọi chuỗi từ editor đã đăng nhập"
    ],
    [
     "Remove only script tags with a regex",
     "Chỉ xoá thẻ script bằng regex"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Render it as plain text if formatting is optional</b> React escapes text.<br><b>Sanitize with an allowlist before HTML insertion</b> The sanitizer removes unsafe markup.<br><b>Trust all strings from authenticated editors</b> Authentication does not sanitize content.<br><b>Remove only script tags with a regex</b> Other active markup remains possible.",
   "gtVi": "<b>Render dạng chữ nếu không cần định dạng</b> React escape văn bản.<br><b>Lọc theo danh sách cho phép trước khi chèn HTML</b> Bộ lọc loại markup nguy hiểm.<br><b>Tin mọi chuỗi từ editor đã đăng nhập</b> Xác thực không làm sạch nội dung.<br><b>Chỉ xoá thẻ script bằng regex</b> Markup hoạt động khác vẫn có thể còn."
  },
  {
   "ch": 13,
   "nguon": "rx-13-4-bao-mat-i18n",
   "en": "<p><b>Chapter 13</b> · A clinic’s date must display in its own local time even for travelers. What should the formatter specify?</p>",
   "vi": "<p><b>Chương 13</b> · Ngày của phòng khám phải hiện theo giờ tại đó kể cả khi khách đi xa. Formatter nên chỉ định gì?</p>",
   "pa": [
    [
     "The clinic’s time zone",
     "Múi giờ phòng khám"
    ],
    [
     "Only the browser language",
     "Chỉ ngôn ngữ trình duyệt"
    ],
    [
     "Only the date separator",
     "Chỉ dấu phân cách ngày"
    ],
    [
     "The viewer’s current offset",
     "Offset hiện tại của người xem"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The clinic’s time zone</b> It fixes the calendar interpretation.<br><b>Only the browser language</b> Language does not fix zone.<br><b>Only the date separator</b> Formatting cannot select the day.<br><b>The viewer’s current offset</b> That may differ from the clinic.",
   "gtVi": "<b>Múi giờ phòng khám</b> Nó xác định cách tính ngày.<br><b>Chỉ ngôn ngữ trình duyệt</b> Ngôn ngữ không xác định múi giờ.<br><b>Chỉ dấu phân cách ngày</b> Định dạng không chọn ngày.<br><b>Offset hiện tại của người xem</b> Offset có thể khác phòng khám."
  },
  {
   "ch": 13,
   "nguon": "rx-13-1-compound-headless",
   "en": "<p><b>Chapter 13</b> · A compound Tabs component must support nested groups. Which design isolates selection?</p>",
   "vi": "<p><b>Chương 13</b> · Component Tabs dạng compound phải hỗ trợ nhóm lồng nhau. Thiết kế nào tách riêng lựa chọn?</p>",
   "pa": [
    [
     "Provide context per tab group",
     "Cấp context mỗi nhóm tab"
    ],
    [
     "Keep one global active index",
     "Giữ một index active toàn cục"
    ],
    [
     "Use one module-level mutable flag",
     "Dùng cờ mutable cấp module"
    ],
    [
     "Read the first tab in the document",
     "Đọc tab đầu trong document"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Provide context per tab group</b> Children read their nearest group.<br><b>Keep one global active index</b> Both groups share one selection.<br><b>Use one module-level mutable flag</b> Instances can overwrite each other.<br><b>Read the first tab in the document</b> That ignores group ownership.",
   "gtVi": "<b>Cấp context mỗi nhóm tab</b> Con đọc nhóm gần nhất.<br><b>Giữ một index active toàn cục</b> Hai nhóm dùng chung lựa chọn.<br><b>Dùng cờ mutable cấp module</b> Các instance có thể ghi đè nhau.<br><b>Đọc tab đầu trong document</b> Cách này bỏ qua nhóm sở hữu."
  },
  {
   "ch": 14,
   "nguon": "rx-14-1-xac-thuc",
   "en": "<p><b>Chapter 14</b> · A user signs out and another signs in on the same tab. Which action prevents a flash of the first user’s private data?</p>",
   "vi": "<p><b>Chương 14</b> · Một người đăng xuất rồi người khác đăng nhập cùng tab. Cách nào tránh hiện thoáng dữ liệu riêng của người đầu?</p>",
   "pa": [
    [
     "Clear or partition private caches",
     "Xoá hoặc phân tách cache riêng"
    ],
    [
     "Keep one global profile entry",
     "Giữ một mục hồ sơ toàn cục"
    ],
    [
     "Reset only the navigation title",
     "Chỉ reset tiêu đề điều hướng"
    ],
    [
     "Increase the cache lifetime",
     "Tăng thời gian sống cache"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Clear or partition private caches</b> Data belongs to an identity.<br><b>Keep one global profile entry</b> The next user can see stale data.<br><b>Reset only the navigation title</b> Private records remain cached.<br><b>Increase the cache lifetime</b> Old data remains available longer.",
   "gtVi": "<b>Xoá hoặc phân tách cache riêng</b> Dữ liệu thuộc một danh tính.<br><b>Giữ một mục hồ sơ toàn cục</b> Người sau có thể thấy dữ liệu cũ.<br><b>Chỉ reset tiêu đề điều hướng</b> Bản ghi riêng vẫn trong cache.<br><b>Tăng thời gian sống cache</b> Dữ liệu cũ tồn tại lâu hơn."
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "<p><b>Chapter 14</b> · A real API returns a successful response with an unexpected shape. What should the client do before rendering?</p>",
   "vi": "<p><b>Chương 14</b> · API thật trả thành công nhưng dữ liệu sai cấu trúc. Client nên làm gì trước khi render?</p>",
   "pa": [
    [
     "Validate the response contract",
     "Validate hợp đồng phản hồi"
    ],
    [
     "Cast the response to the expected type",
     "Ép kiểu phản hồi theo kiểu mong đợi"
    ],
    [
     "Assume every field exists",
     "Giả định mọi trường đều có"
    ],
    [
     "Retry forever without validation",
     "Thử lại mãi không validate"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Validate the response contract</b> Transport success does not prove shape.<br><b>Cast the response to the expected type</b> A cast performs no runtime check.<br><b>Assume every field exists</b> Missing fields can break rendering.<br><b>Retry forever without validation</b> The same invalid shape may recur.",
   "gtVi": "<b>Validate hợp đồng phản hồi</b> Thành công khi truyền không chứng minh cấu trúc.<br><b>Ép kiểu phản hồi theo kiểu mong đợi</b> Ép kiểu không kiểm tra lúc chạy.<br><b>Giả định mọi trường đều có</b> Trường thiếu có thể gây lỗi render.<br><b>Thử lại mãi không validate</b> Cấu trúc sai có thể lặp lại."
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "<p><b>Chapter 14</b> · A frontend build embeds a private service credential. What design keeps it out of browsers?</p>",
   "vi": "<p><b>Chương 14</b> · Build frontend nhúng thông tin xác thực riêng. Thiết kế nào giữ thông tin ngoài trình duyệt?</p>",
   "pa": [
    [
     "Call the service through a backend",
     "Gọi dịch vụ qua backend"
    ],
    [
     "Rename the client variable",
     "Đổi tên biến client"
    ],
    [
     "Minify the bundle twice",
     "Minify bundle hai lần"
    ],
    [
     "Store the key in a hidden input",
     "Lưu khoá ở input ẩn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Call the service through a backend</b> Only the server needs the credential.<br><b>Rename the client variable</b> The value remains in shipped code.<br><b>Minify the bundle twice</b> Minification does not hide values.<br><b>Store the key in a hidden input</b> Users can inspect the DOM.",
   "gtVi": "<b>Gọi dịch vụ qua backend</b> Chỉ server cần thông tin xác thực.<br><b>Đổi tên biến client</b> Giá trị vẫn nằm trong mã gửi đi.<br><b>Minify bundle hai lần</b> Minify không giấu giá trị.<br><b>Lưu khoá ở input ẩn</b> Người dùng xem được DOM."
  },
  {
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "en": "<p><b>Chapter 14</b> · An API returns HTML for missing routes and JSON for valid routes. A client treats all HTTP 200 responses as JSON. What evidence should it inspect when a new endpoint fails?</p>",
   "vi": "<p><b>Chương 14</b> · API trả HTML cho route thiếu và JSON cho route hợp lệ. Client coi mọi phản hồi 200 là JSON. Nên xem bằng chứng nào khi endpoint mới lỗi?</p>",
   "pa": [
    [
     "The final URL and response body",
     "URL cuối và body phản hồi"
    ],
    [
     "Only the request’s Accept header",
     "Chỉ header Accept của request"
    ],
    [
     "Only the successful status code",
     "Chỉ mã trạng thái thành công"
    ],
    [
     "Only the TypeScript response type",
     "Chỉ kiểu phản hồi TypeScript"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The final URL and response body</b> A fallback page may have answered.<br><b>Only the request’s Accept header</b> A preference does not prove the returned format.<br><b>Only the successful status code</b> Both bodies can arrive with 200.<br><b>Only the TypeScript response type</b> It cannot validate runtime data.",
   "gtVi": "<b>URL cuối và body phản hồi</b> Trang fallback có thể đã trả lời.<br><b>Chỉ header Accept của request</b> Tuỳ chọn không chứng minh định dạng trả về.<br><b>Chỉ mã trạng thái thành công</b> Cả hai body có thể đi kèm 200.<br><b>Chỉ kiểu phản hồi TypeScript</b> Kiểu không kiểm tra dữ liệu lúc chạy."
  },
  {
   "ch": 14,
   "nguon": "rx-14-3-build-deploy",
   "en": "<p><b>Chapter 14</b> · After deploy, a browser receives old HTML referencing missing assets. Which policy reduces this mismatch?</p>",
   "vi": "<p><b>Chương 14</b> · Sau deploy, trình duyệt nhận HTML cũ trỏ tới asset đã mất. Chính sách nào giảm lệch?</p>",
   "pa": [
    [
     "Revalidate HTML and version assets",
     "Revalidate HTML và đặt phiên bản asset"
    ],
    [
     "Cache HTML forever under one URL",
     "Cache HTML mãi ở một URL"
    ],
    [
     "Reuse asset names for changed content",
     "Dùng lại tên asset cho nội dung mới"
    ],
    [
     "Delete all scripts before publishing HTML",
     "Xoá mọi script trước khi công bố HTML"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Revalidate HTML and version assets</b> Fresh HTML points at current files.<br><b>Cache HTML forever under one URL</b> Old references can persist.<br><b>Reuse asset names for changed content</b> Caches can serve mixed versions.<br><b>Delete all scripts before publishing HTML</b> Clients can encounter a gap.",
   "gtVi": "<b>Revalidate HTML và đặt phiên bản asset</b> HTML mới trỏ tới tệp hiện tại.<br><b>Cache HTML mãi ở một URL</b> Tham chiếu cũ có thể tồn tại.<br><b>Dùng lại tên asset cho nội dung mới</b> Cache có thể trả phiên bản lẫn lộn.<br><b>Xoá mọi script trước khi công bố HTML</b> Client có thể gặp khoảng trống."
  },
  {
   "ch": 14,
   "nguon": "rx-14-4-phong-van",
   "en": "<p><b>Chapter 14</b> · An interviewer asks how to diagnose a blank production page. Which first step separates a missing chunk from a render failure?</p>",
   "vi": "<p><b>Chương 14</b> · Người phỏng vấn hỏi cách chẩn đoán trang production trắng. Bước nào phân biệt thiếu chunk với lỗi render?</p>",
   "pa": [
    [
     "Inspect network requests and console errors",
     "Xem request mạng và lỗi console"
    ],
    [
     "Rewrite every component immediately",
     "Viết lại mọi component ngay"
    ],
    [
     "Increase all network timeouts",
     "Tăng mọi timeout mạng"
    ],
    [
     "Replace colors in the stylesheet",
     "Thay màu trong stylesheet"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Inspect network requests and console errors</b> The two failures leave different evidence.<br><b>Rewrite every component immediately</b> That discards evidence.<br><b>Increase all network timeouts</b> A missing file remains missing.<br><b>Replace colors in the stylesheet</b> Styling cannot identify either failure.",
   "gtVi": "<b>Xem request mạng và lỗi console</b> Hai lỗi để lại dấu hiệu khác nhau.<br><b>Viết lại mọi component ngay</b> Cách này bỏ bằng chứng.<br><b>Tăng mọi timeout mạng</b> Tệp thiếu vẫn thiếu.<br><b>Thay màu trong stylesheet</b> Style không xác định được hai lỗi này."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "ch": 10,
   "nguon": "rx-10-2-xay-dung",
   "points": 5,
   "en": "<p><b>Chapter 10</b> · <code>openings</code></p><p>Write <code>openings(slots, bookings, ignoreId)</code>. Return available slot IDs in input order. Each slot and booking has a room and integer start and end, with start below end. Intervals include start and exclude end. A slot is unavailable if it overlaps a booking in the same room, skipping the booking with ID ignoreId. Keep inputs intact.</p>",
   "vi": "<p><b>Chương 10</b> · <code>openings</code></p><p>Viết <code>openings(slots, bookings, ignoreId)</code>. Trả ID khung giờ còn trống theo thứ tự đầu vào. Mỗi slot và booking có room và hai số nguyên start, end với start nhỏ hơn end. Khoảng tính cả start, loại end. Slot bị chiếm khi giao với booking cùng phòng, bỏ qua booking có ID ignoreId. Giữ đầu vào.</p>",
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
   "en": "<p><b>Chapter 13</b> · <code>formatMoney</code></p><p>Write <code>formatMoney(cents, locale)</code> for a shared price label. Use Intl.NumberFormat with USD and exactly two fractional digits. Cents is a safe integer in the range -1000000 to 1000000. Display negative amounts with the locale’s standard currency sign. For a zero amount, including negative zero, use positive zero. The locale is supported by the runtime. Return the formatted string.</p>",
   "vi": "<p><b>Chương 13</b> · <code>formatMoney</code></p><p>Viết <code>formatMoney(cents, locale)</code> cho nhãn giá dùng chung. Dùng Intl.NumberFormat với USD và đúng hai chữ số thập phân. Cents là số nguyên an toàn từ -1000000 tới 1000000. Hiện số âm theo quy ước tiền tệ của locale. Với số 0, kể cả âm 0, dùng dương 0. Locale được runtime hỗ trợ. Trả chuỗi đã định dạng.</p>",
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
