import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "java-core-chuyen-sau",
 "ten": [
  "Java Core",
  "Java Core"
 ],
 "ngon": "java",
 "may": [
  "Java 21, standard library only",
  "Java 21, chỉ thư viện chuẩn"
 ],
 "duoi": ".java",
 "lenh": "java Q1.java",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 10,
 "den": 14,
 "tenEn": "Java Core · Production, interviews and CTCache",
 "tenVi": "Java Core · Production, phỏng vấn và CTCache",
 "moTaEn": "Chapter 10 – Chapter 14. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Chương 10 – Chương 14. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "<p><b>Chapter 10</b> · Two services acquire locks A and B in opposite orders. Which policy removes circular wait?</p>",
   "vi": "<p><b>Chương 10</b> · Hai dịch vụ lấy khoá A và B theo thứ tự ngược nhau. Chính sách nào loại bỏ chờ vòng?</p>",
   "pa": [
    [
     "Always acquire A before B",
     "Luôn lấy A trước B"
    ],
    [
     "Always release A before B",
     "Luôn nhả A trước B"
    ],
    [
     "Increase both thread priorities",
     "Tăng ưu tiên cả hai thread"
    ],
    [
     "Use fair locks in both services",
     "Dùng khoá fair ở cả hai"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Always acquire A before B</b> A common order excludes cycles.<br><b>Always release A before B</b> They may never reach release.<br><b>Increase both thread priorities</b> Priority leaves the cycle possible.<br><b>Use fair locks in both services</b> Fairness cannot break ownership cycles.",
   "gtVi": "<b>Luôn lấy A trước B</b> Thứ tự chung loại trừ vòng chờ.<br><b>Luôn nhả A trước B</b> Có thể không bao giờ tới bước nhả.<br><b>Tăng ưu tiên cả hai thread</b> Ưu tiên vẫn cho phép vòng chờ.<br><b>Dùng khoá fair ở cả hai</b> Fairness không phá vòng giữ khoá."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "<p><b>Chapter 10</b> · Both workers repeatedly back off together and retry without progress. What could reduce the symmetry?</p>",
   "vi": "<p><b>Chương 10</b> · Hai worker cùng lùi rồi thử lại liên tục mà không tiến triển. Làm gì để bớt đối xứng?</p>",
   "pa": [
    [
     "Randomize retry delays",
     "Chọn ngẫu nhiên độ trễ"
    ],
    [
     "Retry immediately together",
     "Cùng thử lại ngay"
    ],
    [
     "Double both delays equally",
     "Tăng gấp đôi cả hai độ trễ"
    ],
    [
     "Increase the retry limit",
     "Tăng giới hạn thử lại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Randomize retry delays</b> Retries can separate in time.<br><b>Retry immediately together</b> This keeps them aligned.<br><b>Double both delays equally</b> Identical timing can recur.<br><b>Increase the retry limit</b> Extra attempts can still collide.",
   "gtVi": "<b>Chọn ngẫu nhiên độ trễ</b> Hai lượt thử có thể lệch nhau.<br><b>Cùng thử lại ngay</b> Cách này giữ nhịp trùng nhau.<br><b>Tăng gấp đôi cả hai độ trễ</b> Thời điểm vẫn có thể trùng nhau.<br><b>Tăng giới hạn thử lại</b> Thêm lượt vẫn có thể va nhau."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "<p><b>Chapter 10</b> · A service uses virtual threads for blocking calls. The database allows 12 connections. What should control concurrent database use?</p>",
   "vi": "<p><b>Chương 10</b> · Dịch vụ dùng virtual thread cho lời gọi blocking. Cơ sở dữ liệu cho phép 12 kết nối. Nên giới hạn truy cập đồng thời bằng gì?</p>",
   "pa": [
    [
     "A bounded connection pool",
     "Pool kết nối có giới hạn"
    ],
    [
     "One virtual thread per row",
     "Một virtual thread mỗi dòng"
    ],
    [
     "A larger task queue alone",
     "Chỉ tăng hàng đợi task"
    ],
    [
     "An unbounded connection pool",
     "Pool kết nối không giới hạn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A bounded connection pool</b> The scarce resource is the connection.<br><b>One virtual thread per row</b> Row count does not enforce the limit.<br><b>A larger task queue alone</b> Capacity does not bound active calls.<br><b>An unbounded connection pool</b> It may exceed the server limit.",
   "gtVi": "<b>Pool kết nối có giới hạn</b> Kết nối là tài nguyên khan hiếm.<br><b>Một virtual thread mỗi dòng</b> Số dòng không áp giới hạn.<br><b>Chỉ tăng hàng đợi task</b> Dung lượng không giới hạn lời gọi đang chạy.<br><b>Pool kết nối không giới hạn</b> Pool có thể vượt giới hạn máy chủ."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-3-kiem-thu-dong-thoi",
   "en": "<p><b>Chapter 10</b> · A concurrency test sleeps before checking the output. How can it establish completion reliably?</p>",
   "vi": "<p><b>Chương 10</b> · Test đa luồng sleep trước khi kiểm tra kết quả. Làm sao xác nhận hoàn thành đáng tin cậy?</p>",
   "pa": [
    [
     "Wait for all task results",
     "Chờ kết quả mọi task"
    ],
    [
     "Sleep for twice as long",
     "Sleep lâu gấp đôi"
    ],
    [
     "Log the submission time",
     "Ghi giờ gửi task"
    ],
    [
     "Raise the test priority",
     "Tăng ưu tiên test"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Wait for all task results</b> Completion gives a synchronization point.<br><b>Sleep for twice as long</b> Timing remains uncertain.<br><b>Log the submission time</b> Submission precedes completion.<br><b>Raise the test priority</b> Priority gives no completion signal.",
   "gtVi": "<b>Chờ kết quả mọi task</b> Hoàn thành tạo điểm đồng bộ.<br><b>Sleep lâu gấp đôi</b> Thời điểm vẫn bất định.<br><b>Ghi giờ gửi task</b> Gửi task diễn ra trước hoàn thành.<br><b>Tăng ưu tiên test</b> Ưu tiên không báo hoàn thành."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "<p><b>Chapter 10</b> · A virtual thread does CPU work continuously. What sets the main throughput limit for many such tasks?</p>",
   "vi": "<p><b>Chương 10</b> · Virtual thread tính toán liên tục. Yếu tố chính nào giới hạn throughput khi có nhiều task như vậy?</p>",
   "pa": [
    [
     "Available CPU capacity",
     "Năng lực CPU sẵn có"
    ],
    [
     "Number of waiting sockets",
     "Số socket đang chờ"
    ],
    [
     "Number of thread names",
     "Số tên thread"
    ],
    [
     "Maximum connection count",
     "Số kết nối tối đa"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Available CPU capacity</b> Compute still consumes core time.<br><b>Number of waiting sockets</b> The work is CPU-bound.<br><b>Number of thread names</b> Names add no compute capacity.<br><b>Maximum connection count</b> No connection is involved.",
   "gtVi": "<b>Năng lực CPU sẵn có</b> Tính toán vẫn chiếm thời gian CPU.<br><b>Số socket đang chờ</b> Công việc bị giới hạn bởi CPU.<br><b>Số tên thread</b> Tên không tăng khả năng tính toán.<br><b>Số kết nối tối đa</b> Không có kết nối tham gia."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "<p><b>Chapter 11</b> · A factory must choose between two implementations without exposing either class to callers. Which return type fits?</p>",
   "vi": "<p><b>Chương 11</b> · Factory chọn giữa hai bản cài đặt mà muốn giấu cả hai lớp với bên gọi. Kiểu trả về nào phù hợp?</p>",
   "pa": [
    [
     "The common service interface",
     "Interface dịch vụ chung"
    ],
    [
     "The first concrete class",
     "Lớp cụ thể thứ nhất"
    ],
    [
     "The second concrete class",
     "Lớp cụ thể thứ hai"
    ],
    [
     "The factory’s own class",
     "Lớp của chính factory"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The common service interface</b> Both implementations satisfy it.<br><b>The first concrete class</b> The second need not extend it.<br><b>The second concrete class</b> The first may be unrelated.<br><b>The factory’s own class</b> A factory creates the service.",
   "gtVi": "<b>Interface dịch vụ chung</b> Hai bản cài đặt cùng đáp ứng.<br><b>Lớp cụ thể thứ nhất</b> Lớp thứ hai có thể không kế thừa nó.<br><b>Lớp cụ thể thứ hai</b> Lớp thứ nhất có thể không liên quan.<br><b>Lớp của chính factory</b> Factory tạo ra dịch vụ."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<p><b>Chapter 11</b> · A sort must change from price to delivery time per request. Which design keeps the sorting code fixed?</p>",
   "vi": "<p><b>Chương 11</b> · Mỗi request có thể đổi tiêu chí sắp xếp từ giá sang giờ giao hàng. Cách nào giữ nguyên mã sắp xếp?</p>",
   "pa": [
    [
     "Pass a Comparator per request",
     "Truyền Comparator mỗi request"
    ],
    [
     "Rewrite the sorting loop",
     "Viết lại vòng lặp sắp xếp"
    ],
    [
     "Replace each product’s identity",
     "Thay danh tính mỗi sản phẩm"
    ],
    [
     "Change the list’s capacity",
     "Đổi capacity của list"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Pass a Comparator per request</b> The comparison strategy varies.<br><b>Rewrite the sorting loop</b> That changes the algorithm.<br><b>Replace each product’s identity</b> Identity need not track ordering.<br><b>Change the list’s capacity</b> Storage does not select ordering.",
   "gtVi": "<b>Truyền Comparator mỗi request</b> Chiến lược so sánh thay đổi.<br><b>Viết lại vòng lặp sắp xếp</b> Cách này đổi thuật toán.<br><b>Thay danh tính mỗi sản phẩm</b> Danh tính không cần phụ thuộc thứ tự.<br><b>Đổi capacity của list</b> Vùng lưu trữ không chọn thứ tự."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<p><b>Chapter 11</b> · A wrapper times calls and delegates to the same interface. What preserves the original failure contract?</p>",
   "vi": "<p><b>Chương 11</b> · Wrapper đo thời gian rồi gọi đối tượng cùng interface. Cách nào giữ nguyên hợp đồng lỗi?</p>",
   "pa": [
    [
     "Record time in finally",
     "Ghi thời gian trong finally"
    ],
    [
     "Return a fallback from finally",
     "Trả giá trị thay thế trong finally"
    ],
    [
     "Catch and discard every error",
     "Bắt rồi bỏ mọi lỗi"
    ],
    [
     "Retry every failed call",
     "Thử lại mọi lời gọi lỗi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Record time in finally</b> The original exception can propagate.<br><b>Return a fallback from finally</b> Return can suppress the exception.<br><b>Catch and discard every error</b> Failures become invisible.<br><b>Retry every failed call</b> Retries can repeat side effects.",
   "gtVi": "<b>Ghi thời gian trong finally</b> Exception gốc vẫn lan ra được.<br><b>Trả giá trị thay thế trong finally</b> Return có thể nuốt exception.<br><b>Bắt rồi bỏ mọi lỗi</b> Lỗi bị che đi.<br><b>Thử lại mọi lời gọi lỗi</b> Thử lại có thể lặp tác dụng phụ."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "<p><b>Chapter 11</b> · Two threads reuse a mutable builder for independent requests. What prevents fields crossing requests?</p>",
   "vi": "<p><b>Chương 11</b> · Hai thread dùng lại builder mutable cho các request độc lập. Cách nào ngăn trường dữ liệu lẫn giữa request?</p>",
   "pa": [
    [
     "Create one builder per request",
     "Tạo builder riêng mỗi request"
    ],
    [
     "Share one builder across calls",
     "Dùng chung builder giữa các lượt"
    ],
    [
     "Synchronize only the build call",
     "Chỉ đồng bộ lệnh build"
    ],
    [
     "Mark the builder reference final",
     "Đặt tham chiếu builder final"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Create one builder per request</b> Intermediate state stays local.<br><b>Share one builder across calls</b> Writes can interleave.<br><b>Synchronize only the build call</b> Setters can still overlap.<br><b>Mark the builder reference final</b> Fields can still change.",
   "gtVi": "<b>Tạo builder riêng mỗi request</b> State trung gian nằm riêng.<br><b>Dùng chung builder giữa các lượt</b> Các lượt ghi có thể xen nhau.<br><b>Chỉ đồng bộ lệnh build</b> Setter vẫn có thể chồng nhau.<br><b>Đặt tham chiếu builder final</b> Các trường vẫn có thể đổi."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<p><b>Chapter 11</b> · A listener registry can change while callbacks run. Which designs prevent iterating a list being modified in place? Choose TWO.</p>",
   "vi": "<p><b>Chương 11</b> · Danh sách listener có thể đổi khi callback chạy. Cách nào tránh duyệt list đang bị sửa tại chỗ? Chọn HAI.</p>",
   "pa": [
    [
     "Copy under lock before dispatch",
     "Sao chép dưới khoá trước khi gọi"
    ],
    [
     "Use CopyOnWriteArrayList",
     "Dùng CopyOnWriteArrayList"
    ],
    [
     "Wrap the list in an unmodifiable view",
     "Bọc list bằng view chỉ đọc"
    ],
    [
     "Store the same list in a final field",
     "Giữ cùng list trong trường final"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Copy under lock before dispatch</b> Iteration uses a stable snapshot.<br><b>Use CopyOnWriteArrayList</b> Its iterator captures a snapshot.<br><b>Wrap the list in an unmodifiable view</b> The backing list can change.<br><b>Store the same list in a final field</b> Final protects the reference only.",
   "gtVi": "<b>Sao chép dưới khoá trước khi gọi</b> Lượt duyệt dùng snapshot ổn định.<br><b>Dùng CopyOnWriteArrayList</b> Iterator giữ snapshot.<br><b>Bọc list bằng view chỉ đọc</b> List gốc vẫn có thể đổi.<br><b>Giữ cùng list trong trường final</b> Final chỉ bảo vệ tham chiếu."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "en": "<p><b>Chapter 12</b> · Mean latency improves but customers still report stalls. What should the team inspect next?</p>",
   "vi": "<p><b>Chương 12</b> · Độ trễ trung bình giảm nhưng khách vẫn báo giật. Nhóm nên xem gì tiếp?</p>",
   "pa": [
    [
     "Tail percentiles by endpoint",
     "Phân vị đuôi theo endpoint"
    ],
    [
     "Only the fastest request",
     "Chỉ request nhanh nhất"
    ],
    [
     "Only the total request count",
     "Chỉ tổng số request"
    ],
    [
     "The average payload size",
     "Kích thước payload trung bình"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Tail percentiles by endpoint</b> They expose slow requests.<br><b>Only the fastest request</b> The minimum hides stalls.<br><b>Only the total request count</b> Volume omits latency.<br><b>The average payload size</b> Size cannot locate the tail.",
   "gtVi": "<b>Phân vị đuôi theo endpoint</b> Chúng cho thấy request chậm.<br><b>Chỉ request nhanh nhất</b> Giá trị nhỏ nhất che các lần giật.<br><b>Chỉ tổng số request</b> Số lượng không chứa độ trễ.<br><b>Kích thước payload trung bình</b> Kích thước không xác định đuôi trễ."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-2-jfr-jmc",
   "en": "<p><b>Chapter 12</b> · A spike lasts two seconds every hour. Which evidence can preserve the period before an alert?</p>",
   "vi": "<p><b>Chương 12</b> · Đột biến kéo dài hai giây mỗi giờ. Bằng chứng nào giữ được khoảng thời gian trước cảnh báo?</p>",
   "pa": [
    [
     "A continuous bounded JFR recording",
     "Bản ghi JFR liên tục có giới hạn"
    ],
    [
     "One dump taken after recovery",
     "Một dump sau khi phục hồi"
    ],
    [
     "A fresh recording after the alert",
     "Bản ghi mới sau cảnh báo"
    ],
    [
     "One startup log from yesterday",
     "Log khởi động hôm qua"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A continuous bounded JFR recording</b> Recent events remain available.<br><b>One dump taken after recovery</b> It captures only a later instant.<br><b>A fresh recording after the alert</b> Earlier events are missing.<br><b>One startup log from yesterday</b> It misses the spike.",
   "gtVi": "<b>Bản ghi JFR liên tục có giới hạn</b> Sự kiện gần đây vẫn còn.<br><b>Một dump sau khi phục hồi</b> Dump chỉ chụp thời điểm sau.<br><b>Bản ghi mới sau cảnh báo</b> Thiếu sự kiện trước đó.<br><b>Log khởi động hôm qua</b> Log bỏ qua đột biến."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-3-thread-dump-cpu",
   "en": "<p><b>Chapter 12</b> · An OS tool reports one hot native thread. How should you locate its Java frames in a platform thread dump?</p>",
   "vi": "<p><b>Chương 12</b> · Công cụ hệ điều hành báo một native thread ngốn CPU. Tìm frame Java của nó trong dump platform thread thế nào?</p>",
   "pa": [
    [
     "Match its native ID to nid",
     "Đối chiếu ID native với nid"
    ],
    [
     "Match its ID to heap size",
     "Đối chiếu ID với cỡ heap"
    ],
    [
     "Match the first RUNNABLE entry",
     "Chọn mục RUNNABLE đầu tiên"
    ],
    [
     "Match the longest thread name",
     "Chọn tên thread dài nhất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Match its native ID to nid</b> Convert the number base if needed.<br><b>Match its ID to heap size</b> Heap size identifies no thread.<br><b>Match the first RUNNABLE entry</b> Many threads can share that state.<br><b>Match the longest thread name</b> Name length says nothing about CPU.",
   "gtVi": "<b>Đối chiếu ID native với nid</b> Đổi hệ đếm nếu cần.<br><b>Đối chiếu ID với cỡ heap</b> Cỡ heap không định danh thread.<br><b>Chọn mục RUNNABLE đầu tiên</b> Nhiều thread có cùng trạng thái.<br><b>Chọn tên thread dài nhất</b> Độ dài tên không phản ánh CPU."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-4-heap-dump-ro-ri",
   "en": "<p><b>Chapter 12</b> · A heap dump contains many expired sessions. Which analysis identifies why they remain reachable?</p>",
   "vi": "<p><b>Chương 12</b> · Heap dump chứa nhiều session hết hạn. Phân tích nào tìm lý do chúng vẫn còn được tham chiếu?</p>",
   "pa": [
    [
     "Trace paths to GC roots",
     "Lần đường dẫn tới GC root"
    ],
    [
     "Sort sessions by creation date",
     "Sắp session theo ngày tạo"
    ],
    [
     "Compare process IDs",
     "So sánh ID tiến trình"
    ],
    [
     "Read compiler diagnostics",
     "Đọc chẩn đoán trình biên dịch"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Trace paths to GC roots</b> The chain identifies retainers.<br><b>Sort sessions by creation date</b> Age alone gives no path.<br><b>Compare process IDs</b> IDs do not describe references.<br><b>Read compiler diagnostics</b> Compilation omits live ownership.",
   "gtVi": "<b>Lần đường dẫn tới GC root</b> Chuỗi cho thấy ai giữ đối tượng.<br><b>Sắp session theo ngày tạo</b> Tuổi không cho biết đường dẫn.<br><b>So sánh ID tiến trình</b> ID không mô tả tham chiếu.<br><b>Đọc chẩn đoán trình biên dịch</b> Biên dịch không cho biết ai đang giữ."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-5-toi-uu-thuong-gap",
   "en": "<p><b>Chapter 12</b> · A profiler finds a hot loop repeatedly parsing the same immutable configuration. Which change targets that cost?</p>",
   "vi": "<p><b>Chương 12</b> · Profiler thấy vòng lặp nóng liên tục parse cùng cấu hình bất biến. Thay đổi nào xử lý đúng chi phí này?</p>",
   "pa": [
    [
     "Parse once before the loop",
     "Parse một lần trước vòng lặp"
    ],
    [
     "Create a parser per iteration",
     "Tạo parser mỗi lượt"
    ],
    [
     "Increase the heap alone",
     "Chỉ tăng heap"
    ],
    [
     "Rename the configuration field",
     "Đổi tên trường cấu hình"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Parse once before the loop</b> The result can be reused.<br><b>Create a parser per iteration</b> This adds construction work.<br><b>Increase the heap alone</b> Parsing still repeats.<br><b>Rename the configuration field</b> Naming leaves the work intact.",
   "gtVi": "<b>Parse một lần trước vòng lặp</b> Kết quả có thể dùng lại.<br><b>Tạo parser mỗi lượt</b> Cách này thêm việc khởi tạo.<br><b>Chỉ tăng heap</b> Vẫn parse lặp lại.<br><b>Đổi tên trường cấu hình</b> Đổi tên không giảm việc."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-1-cau-hoi-fresher",
   "en": "<p><b>Chapter 13</b> · An interviewer asks whether == is safe for comparing request IDs stored as Strings. Which answer works across inputs?</p>",
   "vi": "<p><b>Chương 13</b> · Người phỏng vấn hỏi dùng == so ID request kiểu String có an toàn không. Câu nào đúng với mọi đầu vào?</p>",
   "pa": [
    [
     "Use Objects.equals for nullable IDs",
     "Dùng Objects.equals với ID có thể null"
    ],
    [
     "Use == after reading from HTTP",
     "Dùng == sau khi đọc HTTP"
    ],
    [
     "Compare just the lengths",
     "Chỉ so độ dài"
    ],
    [
     "Compare just the hash codes",
     "Chỉ so hash code"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use Objects.equals for nullable IDs</b> It compares contents safely.<br><b>Use == after reading from HTTP</b> Equal text may have distinct identities.<br><b>Compare just the lengths</b> Many IDs have equal length.<br><b>Compare just the hash codes</b> Collisions are possible.",
   "gtVi": "<b>Dùng Objects.equals với ID có thể null</b> Hàm so nội dung an toàn.<br><b>Dùng == sau khi đọc HTTP</b> Cùng nội dung có thể khác đối tượng.<br><b>Chỉ so độ dài</b> Nhiều ID cùng độ dài.<br><b>Chỉ so hash code</b> Có thể trùng hash."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-2-cau-hoi-junior",
   "en": "<p><b>Chapter 13</b> · A candidate proposes a HashSet for fast membership. What must be tested when a key class overrides equals?</p>",
   "vi": "<p><b>Chương 13</b> · Ứng viên đề xuất HashSet để tra nhanh. Khi lớp khoá override equals cần kiểm tra gì?</p>",
   "pa": [
    [
     "Equal keys have equal hashes",
     "Khoá bằng nhau có cùng hash"
    ],
    [
     "Distinct keys have distinct hashes",
     "Khoá khác nhau có hash khác nhau"
    ],
    [
     "All keys have positive hashes",
     "Mọi khoá có hash dương"
    ],
    [
     "Hashes follow insertion order",
     "Hash theo thứ tự thêm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Equal keys have equal hashes</b> Lookup must reach the right bucket.<br><b>Distinct keys have distinct hashes</b> Collisions are legal.<br><b>All keys have positive hashes</b> Negative hashes are allowed.<br><b>Hashes follow insertion order</b> Order is irrelevant to equality.",
   "gtVi": "<b>Khoá bằng nhau có cùng hash</b> Tra cứu phải tới đúng bucket.<br><b>Khoá khác nhau có hash khác nhau</b> Trùng hash vẫn hợp lệ.<br><b>Mọi khoá có hash dương</b> Hash âm được phép.<br><b>Hash theo thứ tự thêm</b> Thứ tự không liên quan equality."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-3-cau-hoi-3-4-nam",
   "en": "<p><b>Chapter 13</b> · A candidate claims an atomic counter makes an entire quota check atomic. What follow-up exposes the gap?</p>",
   "vi": "<p><b>Chương 13</b> · Ứng viên nói bộ đếm atomic làm cả lượt kiểm tra hạn mức nguyên tử. Câu hỏi nào làm rõ lỗ hổng?</p>",
   "pa": [
    [
     "Can two callers pass before either increments?",
     "Hai bên có thể cùng qua trước khi tăng không?"
    ],
    [
     "Can the counter start at zero?",
     "Bộ đếm có thể bắt đầu từ 0 không?"
    ],
    [
     "Can the field be declared private?",
     "Có thể khai báo trường private không?"
    ],
    [
     "Can the counter be printed as text?",
     "Có thể in bộ đếm thành chữ không?"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Can two callers pass before either increments?</b> Separate steps can interleave.<br><b>Can the counter start at zero?</b> Initialization misses the race.<br><b>Can the field be declared private?</b> Visibility modifiers do not serialize access.<br><b>Can the counter be printed as text?</b> Formatting misses the invariant.",
   "gtVi": "<b>Hai bên có thể cùng qua trước khi tăng không?</b> Các bước riêng có thể xen nhau.<br><b>Bộ đếm có thể bắt đầu từ 0 không?</b> Khởi tạo không chỉ ra tranh chấp.<br><b>Có thể khai báo trường private không?</b> Quyền truy cập không tuần tự hoá thao tác.<br><b>Có thể in bộ đếm thành chữ không?</b> Định dạng bỏ qua bất biến."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-4-coding-dac-trung-java",
   "en": "<p><b>Chapter 13</b> · An interview task asks for the first unique character in a long ASCII string. Which approach gives linear time?</p>",
   "vi": "<p><b>Chương 13</b> · Bài phỏng vấn yêu cầu ký tự duy nhất đầu tiên trong chuỗi ASCII dài. Cách nào chạy tuyến tính?</p>",
   "pa": [
    [
     "Count then scan in input order",
     "Đếm rồi duyệt theo thứ tự gốc"
    ],
    [
     "Scan the whole string per character",
     "Quét cả chuỗi cho từng ký tự"
    ],
    [
     "Sort then return the first singleton",
     "Sắp xếp rồi lấy ký tự đơn đầu"
    ],
    [
     "Store all letters in a set",
     "Lưu mọi chữ vào set"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Count then scan in input order</b> Each pass is linear.<br><b>Scan the whole string per character</b> Repeated scans can be quadratic.<br><b>Sort then return the first singleton</b> Sorting loses input order.<br><b>Store all letters in a set</b> A set loses multiplicity.",
   "gtVi": "<b>Đếm rồi duyệt theo thứ tự gốc</b> Mỗi lượt đều tuyến tính.<br><b>Quét cả chuỗi cho từng ký tự</b> Quét lặp có thể tốn bậc hai.<br><b>Sắp xếp rồi lấy ký tự đơn đầu</b> Sắp xếp làm mất thứ tự gốc.<br><b>Lưu mọi chữ vào set</b> Set làm mất số lần xuất hiện."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "<p><b>Chapter 14</b> · A CTCache client reads an entry exactly at its expiry instant. The rule is valid strictly before expiry. What should the server do?</p>",
   "vi": "<p><b>Chương 14</b> · Client CTCache đọc mục đúng thời điểm hết hạn. Quy tắc chỉ hợp lệ trước mốc đó. Máy chủ nên làm gì?</p>",
   "pa": [
    [
     "Treat the entry as absent",
     "Coi mục như vắng"
    ],
    [
     "Serve it for one more read",
     "Trả mục thêm một lượt"
    ],
    [
     "Renew it on every lookup",
     "Gia hạn ở mọi lượt tra"
    ],
    [
     "Wait for the next cleanup",
     "Chờ lượt dọn tiếp theo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Treat the entry as absent</b> Equality is outside the valid interval.<br><b>Serve it for one more read</b> That extends the interval.<br><b>Renew it on every lookup</b> Lookup alone does not authorize renewal.<br><b>Wait for the next cleanup</b> Cleanup timing cannot define validity.",
   "gtVi": "<b>Coi mục như vắng</b> Bằng mốc nằm ngoài khoảng hợp lệ.<br><b>Trả mục thêm một lượt</b> Cách này kéo dài khoảng hợp lệ.<br><b>Gia hạn ở mọi lượt tra</b> Tra cứu không tự cho phép gia hạn.<br><b>Chờ lượt dọn tiếp theo</b> Lịch dọn không quyết định hiệu lực."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-2-ctcache-lam-mau",
   "en": "<p><b>Chapter 14</b> · A cache receives two commands in one TCP read. How should the parser decide where they split?</p>",
   "vi": "<p><b>Chương 14</b> · Cache nhận hai lệnh trong một lần đọc TCP. Parser xác định ranh giới thế nào?</p>",
   "pa": [
    [
     "Use the protocol’s framing rules",
     "Dùng quy tắc chia frame của giao thức"
    ],
    [
     "Use the socket read count alone",
     "Chỉ dùng số byte vừa đọc"
    ],
    [
     "Split at the buffer midpoint",
     "Chia ở giữa buffer"
    ],
    [
     "Use the arrival timestamp",
     "Dùng thời điểm nhận"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use the protocol’s framing rules</b> TCP supplies a byte stream.<br><b>Use the socket read count alone</b> Reads can combine messages.<br><b>Split at the buffer midpoint</b> Commands can differ in size.<br><b>Use the arrival timestamp</b> Timing does not encode boundaries.",
   "gtVi": "<b>Dùng quy tắc chia frame của giao thức</b> TCP cung cấp luồng byte.<br><b>Chỉ dùng số byte vừa đọc</b> Một lượt đọc có thể gộp thông điệp.<br><b>Chia ở giữa buffer</b> Lệnh có thể dài ngắn khác nhau.<br><b>Dùng thời điểm nhận</b> Thời gian không mã hoá ranh giới."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "<p><b>Chapter 14</b> · A cache demo claims persistence works. Which demonstration tests recovery?</p>",
   "vi": "<p><b>Chương 14</b> · Demo cache tuyên bố lưu đĩa hoạt động. Cách nào kiểm tra phục hồi?</p>",
   "pa": [
    [
     "Restart and verify saved values",
     "Khởi động lại rồi kiểm tra giá trị đã lưu"
    ],
    [
     "Read twice before shutdown",
     "Đọc hai lần trước khi tắt"
    ],
    [
     "Print the configured path",
     "In đường dẫn cấu hình"
    ],
    [
     "Count open file handles",
     "Đếm file handle đang mở"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Restart and verify saved values</b> A new process must reload them.<br><b>Read twice before shutdown</b> Memory may answer both reads.<br><b>Print the configured path</b> A path proves no data was saved.<br><b>Count open file handles</b> Handles do not validate contents.",
   "gtVi": "<b>Khởi động lại rồi kiểm tra giá trị đã lưu</b> Tiến trình mới phải tải lại.<br><b>Đọc hai lần trước khi tắt</b> RAM có thể trả cả hai lượt.<br><b>In đường dẫn cấu hình</b> Đường dẫn không chứng minh đã lưu dữ liệu.<br><b>Đếm file handle đang mở</b> Handle không xác nhận nội dung."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "<p><b>Chapter 14</b> · A team wants repeatable expiry tests without waiting in real time. Which changes help? Choose TWO.</p>",
   "vi": "<p><b>Chương 14</b> · Nhóm muốn test hết hạn lặp lại được mà không chờ thời gian thật. Thay đổi nào hữu ích? Chọn HAI.</p>",
   "pa": [
    [
     "Inject a controllable clock",
     "Tiêm clock điều khiển được"
    ],
    [
     "Advance the test clock explicitly",
     "Chủ động tiến clock thử nghiệm"
    ],
    [
     "Read wall time twice per check",
     "Đọc giờ thật hai lần mỗi lượt"
    ],
    [
     "Add random sleep before reads",
     "Sleep ngẫu nhiên trước khi đọc"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Inject a controllable clock</b> Tests choose exact instants.<br><b>Advance the test clock explicitly</b> Boundaries become reproducible.<br><b>Read wall time twice per check</b> Time can move between reads.<br><b>Add random sleep before reads</b> Random delay adds variance.",
   "gtVi": "<b>Tiêm clock điều khiển được</b> Test chọn được thời điểm chính xác.<br><b>Chủ động tiến clock thử nghiệm</b> Có thể tái hiện mốc biên.<br><b>Đọc giờ thật hai lần mỗi lượt</b> Thời gian có thể đổi giữa hai lượt.<br><b>Sleep ngẫu nhiên trước khi đọc</b> Độ trễ ngẫu nhiên tăng biến động."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "<p><b>Chapter 14</b> · A cache benchmark reports only hit latency with one client. What evidence supports a claim about mixed traffic?</p>",
   "vi": "<p><b>Chương 14</b> · Benchmark cache chỉ báo độ trễ hit với một client. Bằng chứng nào hỗ trợ nhận định về tải hỗn hợp?</p>",
   "pa": [
    [
     "Measure a stated read/write mix",
     "Đo tỷ lệ đọc ghi đã nêu rõ"
    ],
    [
     "Repeat only the hit workload",
     "Chỉ lặp lại tải toàn hit"
    ],
    [
     "Measure startup time instead",
     "Đo thời gian khởi động"
    ],
    [
     "Count lines in the implementation",
     "Đếm dòng mã cài đặt"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Measure a stated read/write mix</b> The workload matches the claim.<br><b>Repeat only the hit workload</b> Writes remain untested.<br><b>Measure startup time instead</b> Startup omits steady traffic.<br><b>Count lines in the implementation</b> Size cannot establish latency.",
   "gtVi": "<b>Đo tỷ lệ đọc ghi đã nêu rõ</b> Tải đo khớp nhận định.<br><b>Chỉ lặp lại tải toàn hit</b> Chưa thử ghi.<br><b>Đo thời gian khởi động</b> Khởi động bỏ qua tải ổn định.<br><b>Đếm dòng mã cài đặt</b> Độ dài mã không xác định độ trễ."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "points": 4,
   "en": "<p><b>Chapter 11</b> · <code>price</code></p><p>Implement <code>static Comparator&lt;Offer&gt; order()</code>. Rank available offers before sold-out ones, then lower prices first, then larger ratings first, then ID in natural String order. Prices and ratings span the full int range. Return a comparator suitable for sorting.</p>",
   "vi": "<p><b>Chương 11</b> · <code>price</code></p><p>Viết <code>static Comparator&lt;Offer&gt; order()</code>. Xếp hàng còn trước hàng hết, sau đó giá thấp trước, điểm cao trước, cuối cùng ID theo thứ tự tự nhiên của String. Giá và điểm có thể nhận mọi giá trị int. Trả comparator dùng để sắp xếp.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Offer(String id, boolean available, int cents, int rating) {}",
   "viet": "// price",
   "chay": "    public static void main(String[] args) throws Exception {\n        var items = List.of(new Offer(\"z\",false,1,5), new Offer(\"b\",true,9,2),\n            new Offer(\"a\",true,9,2), new Offer(\"c\",true,9,5),\n            new Offer(\"e\",true,Integer.MIN_VALUE,0), new Offer(\"d\",true,Integer.MAX_VALUE,6));\n        System.out.println(items.stream().sorted(order()).map(Offer::id).toList());\n        System.out.println(order().compare(items.getFirst(), items.getFirst()));\n    }\n}",
   "giai": "    static Comparator<Offer> order() {\n        return Comparator.comparing(Offer::available).reversed()\n            .thenComparingInt(Offer::cents)\n            .thenComparing(Comparator.comparingInt(Offer::rating).reversed())\n            .thenComparing(Offer::id);\n    }",
   "ket_qua": "[e, c, a, b, d, z]\n0",
   "rubric": [
    [
     "part1",
     "Prioritize availability",
     "Ưu tiên hàng còn",
     1
    ],
    [
     "part2",
     "Order prices safely",
     "Sắp giá an toàn",
     1
    ],
    [
     "part3",
     "Break ties by rating",
     "Phân hạng theo điểm",
     1
    ],
    [
     "part4",
     "Use ID as final tie-break",
     "Dùng ID khi vẫn hoà",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     ".thenComparing(Offer::id)",
     ".thenComparing(Offer::id, Comparator.reverseOrder())"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Comparator.comparing(Offer::available).reversed()",
     "Comparator.comparing((Offer o) -> !o.available())"
    ]
   ]
  },
  {
   "id": "PT3-B",
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "points": 4,
   "en": "<p><b>Chapter 12</b> · <code>tail</code></p><p>Implement <code>static List&lt;String&gt; tail(List&lt;Sample&gt; samples, long threshold)</code>. For each endpoint compute p95 by nearest rank, the value at one-based rank ceil(0.95 × count) in ascending order. Return endpoint names whose p95 strictly exceeds threshold, sorted by name. Do not change the input.</p>",
   "vi": "<p><b>Chương 12</b> · <code>tail</code></p><p>Viết <code>static List&lt;String&gt; tail(List&lt;Sample&gt; samples, long threshold)</code>. Tính p95 từng endpoint theo nearest rank, lấy giá trị ở hạng ceil(0.95 × số mẫu) tính từ 1 sau khi sắp tăng. Trả tên endpoint có p95 lớn hơn hẳn threshold, sắp theo tên. Giữ nguyên đầu vào.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Sample(String path, long millis) {}",
   "viet": "// tail",
   "chay": "    public static void main(String[] args) throws Exception {\n        var samples = new ArrayList<Sample>();\n        samples.add(new Sample(\"z\",101));\n        samples.add(new Sample(\"equal\",100));\n        samples.add(new Sample(\"a\",102));\n        samples.add(new Sample(\"b\",180));\n        for (int i = 0; i < 19; i++) {\n            samples.add(new Sample(\"b\",1));\n            if (i < 18) samples.add(new Sample(\"a\",2));\n        }\n        System.out.println(tail(samples,100));\n        System.out.println(tail(samples,0));\n        System.out.println(tail(List.of(),0));\n    }\n}",
   "giai": "    static List<String> tail(List<Sample> samples, long threshold) {\n        var groups = new TreeMap<String,List<Long>>();\n        for (var s : samples) {\n            groups.computeIfAbsent(s.path(), key -> new ArrayList<>()).add(s.millis());\n        }\n        var result = new ArrayList<String>();\n        groups.forEach((path, values) -> {\n            values.sort(null);\n            int rank = values.size() - values.size() / 20;\n            if (values.get(rank - 1) > threshold) result.add(path);\n        });\n        return result;\n    }",
   "ket_qua": "[a, z]\n[a, b, equal, z]\n[]",
   "rubric": [
    [
     "part1",
     "Group per endpoint",
     "Nhóm theo endpoint",
     1
    ],
    [
     "part2",
     "Compute nearest rank",
     "Tính nearest rank",
     1
    ],
    [
     "part3",
     "Apply strict threshold",
     "Áp ngưỡng nghiêm ngặt",
     1
    ],
    [
     "part4",
     "Sort output only",
     "Sắp đầu ra",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "> threshold",
     ">= threshold"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "values.size() - values.size() / 20",
     "(int)((95L * values.size() + 99) / 100)"
    ]
   ]
  }
 ]
});
