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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 9,
 "tenEn": "React · Shared state, data and testing",
 "tenVi": "React · State dùng chung, dữ liệu và test",
 "moTaEn": "Chapter 5 – Chapter 9. 30 multiple-choice questions and two coding tasks. Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
 "moTaVi": "Chương 5 – Chương 9. 30 câu trắc nghiệm và hai bài lập trình. JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM",
 "cau": [
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "<p><b>Chapter 5</b> · A provider returns a fresh value object every render. A consumer needs only a stable theme string. Which change isolates it from unrelated edits?</p>",
   "vi": "<p><b>Chương 5</b> · Provider tạo object mới mỗi render. Consumer chỉ cần chuỗi theme ổn định. Cách nào tách nó khỏi chỉnh sửa khác?</p>",
   "pa": [
    [
     "Provide theme separately",
     "Cung cấp theme riêng"
    ],
    [
     "Wrap the consumer in memo",
     "Bọc consumer bằng memo"
    ],
    [
     "Move the consumer deeper",
     "Đưa consumer xuống sâu hơn"
    ],
    [
     "Add a new key per render",
     "Thêm key mới mỗi render"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Provide theme separately</b> The theme value can stay equal.<br><b>Wrap the consumer in memo</b> Context changes bypass prop memoization.<br><b>Move the consumer deeper</b> It still subscribes to the value.<br><b>Add a new key per render</b> This forces remounting.",
   "gtVi": "<b>Cung cấp theme riêng</b> Giá trị theme có thể giữ nguyên.<br><b>Bọc consumer bằng memo</b> Đổi context vượt qua memo theo prop.<br><b>Đưa consumer xuống sâu hơn</b> Nó vẫn đăng ký nhận giá trị.<br><b>Thêm key mới mỗi render</b> Cách này ép mount lại."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "<p><b>Chapter 5</b> · A reducer handles a rejected action. What should it return when nothing changes?</p>",
   "vi": "<p><b>Chương 5</b> · Reducer xử lý action bị từ chối. Nên trả gì khi không có thay đổi?</p>",
   "pa": [
    [
     "The original state object",
     "Object state gốc"
    ],
    [
     "A fresh copy of the state",
     "Bản sao state mới"
    ],
    [
     "An empty state object",
     "Object state rỗng"
    ],
    [
     "The rejected action itself",
     "Chính action bị từ chối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The original state object</b> Identity signals a no-op.<br><b>A fresh copy of the state</b> This creates needless identity changes.<br><b>An empty state object</b> Existing data disappears.<br><b>The rejected action itself</b> An action describes an event.",
   "gtVi": "<b>Object state gốc</b> Danh tính báo không có thay đổi.<br><b>Bản sao state mới</b> Cách này đổi danh tính không cần thiết.<br><b>Object state rỗng</b> Dữ liệu hiện có biến mất.<br><b>Chính action bị từ chối</b> Action mô tả sự kiện."
  },
  {
   "ch": 5,
   "nguon": "rx-5-3-zustand",
   "en": "<p><b>Chapter 5</b> · A store persists preferences. Which data should be excluded to prevent a reload showing a request that no longer exists?</p>",
   "vi": "<p><b>Chương 5</b> · Store lưu preferences. Nên loại dữ liệu nào để reload không hiện request đã mất?</p>",
   "pa": [
    [
     "An in-flight request flag",
     "Cờ request đang chạy"
    ],
    [
     "The selected color theme",
     "Theme màu đã chọn"
    ],
    [
     "The preferred font size",
     "Cỡ chữ ưa thích"
    ],
    [
     "The preferred language",
     "Ngôn ngữ ưa thích"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>An in-flight request flag</b> The old request cannot resume from a flag.<br><b>The selected color theme</b> That is durable preference data.<br><b>The preferred font size</b> The user expects it to persist.<br><b>The preferred language</b> It remains meaningful on reload.",
   "gtVi": "<b>Cờ request đang chạy</b> Cờ không khôi phục được request cũ.<br><b>Theme màu đã chọn</b> Đây là tuỳ chọn lâu dài.<br><b>Cỡ chữ ưa thích</b> Người dùng mong giữ lại.<br><b>Ngôn ngữ ưa thích</b> Dữ liệu này vẫn có ý nghĩa khi reload."
  },
  {
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "en": "<p><b>Chapter 5</b> · A search page should open from a shared link in the same sort order. Where should the sort criterion live?</p>",
   "vi": "<p><b>Chương 5</b> · Trang tìm kiếm cần mở từ link chia sẻ với cùng thứ tự. Nên đặt tiêu chí sắp xếp ở đâu?</p>",
   "pa": [
    [
     "In a URL parameter",
     "Trong tham số URL"
    ],
    [
     "In a local ref",
     "Trong ref cục bộ"
    ],
    [
     "In a module variable",
     "Trong biến module"
    ],
    [
     "In an effect cleanup",
     "Trong cleanup của effect"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>In a URL parameter</b> It travels with the link.<br><b>In a local ref</b> Refs stay in one instance.<br><b>In a module variable</b> Other browsers cannot read it.<br><b>In an effect cleanup</b> Cleanup cannot encode the link.",
   "gtVi": "<b>Trong tham số URL</b> Nó đi theo link.<br><b>Trong ref cục bộ</b> Ref chỉ nằm trong một instance.<br><b>Trong biến module</b> Trình duyệt khác không đọc được.<br><b>Trong cleanup của effect</b> Cleanup không mã hoá link."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "<p><b>Chapter 5</b> · A reducer adds the current timestamp to a record. Replaying the same action must reproduce the state. What should change?</p>",
   "vi": "<p><b>Chương 5</b> · Reducer thêm thời điểm hiện tại vào bản ghi. Phát lại cùng action phải tái tạo state. Cần đổi gì?</p>",
   "pa": [
    [
     "Put the timestamp in the action",
     "Đưa timestamp vào action"
    ],
    [
     "Call Date.now in the reducer",
     "Gọi Date.now trong reducer"
    ],
    [
     "Read a mutable global clock",
     "Đọc clock global mutable"
    ],
    [
     "Generate a new random ID instead",
     "Tạo ID ngẫu nhiên mới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Put the timestamp in the action</b> Replay receives the same input.<br><b>Call Date.now in the reducer</b> Each replay can get a new time.<br><b>Read a mutable global clock</b> The external value can change.<br><b>Generate a new random ID instead</b> Randomness also breaks replay.",
   "gtVi": "<b>Đưa timestamp vào action</b> Phát lại nhận cùng đầu vào.<br><b>Gọi Date.now trong reducer</b> Mỗi lượt có thể lấy giờ mới.<br><b>Đọc clock global mutable</b> Giá trị bên ngoài có thể đổi.<br><b>Tạo ID ngẫu nhiên mới</b> Ngẫu nhiên cũng phá phát lại."
  },
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "<p><b>Chapter 5</b> · A reusable widget needs the nearest theme provider. Which arrangements supply a dark theme to it? Choose TWO.</p>",
   "vi": "<p><b>Chương 5</b> · Widget dùng lại cần theme từ provider gần nhất. Cách nào cung cấp theme tối? Chọn HAI.</p>",
   "pa": [
    [
     "Wrap the widget in a dark provider",
     "Bọc widget bằng provider tối"
    ],
    [
     "Nest a dark provider inside a light one",
     "Lồng provider tối trong provider sáng"
    ],
    [
     "Render a dark provider as a sibling",
     "Render provider tối ngang hàng"
    ],
    [
     "Place the dark provider inside the widget’s output",
     "Đặt provider tối trong output widget"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Wrap the widget in a dark provider</b> The widget is a descendant.<br><b>Nest a dark provider inside a light one</b> The inner provider wins for its children.<br><b>Render a dark provider as a sibling</b> Siblings do not provide context.<br><b>Place the dark provider inside the widget’s output</b> The widget reads above that provider.",
   "gtVi": "<b>Bọc widget bằng provider tối</b> Widget là phần tử con.<br><b>Lồng provider tối trong provider sáng</b> Provider trong ưu tiên với con của nó.<br><b>Render provider tối ngang hàng</b> Phần tử ngang hàng không cấp context.<br><b>Đặt provider tối trong output widget</b> Widget đọc context phía trên provider đó."
  },
  {
   "ch": 6,
   "nguon": "rx-6-1-fetch",
   "en": "<p><b>Chapter 6</b> · A search request is aborted when leaving the page. What should the error branch do with that intentional cancellation?</p>",
   "vi": "<p><b>Chương 6</b> · Request tìm kiếm bị huỷ khi rời trang. Nhánh lỗi nên xử lý lần huỷ chủ động này thế nào?</p>",
   "pa": [
    [
     "Ignore that cancellation",
     "Bỏ qua lần huỷ này"
    ],
    [
     "Display a server outage",
     "Báo máy chủ ngừng hoạt động"
    ],
    [
     "Retry the abandoned search",
     "Thử lại tìm kiếm đã bỏ"
    ],
    [
     "Delete all cached results",
     "Xoá mọi kết quả cache"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Ignore that cancellation</b> It is expected control flow.<br><b>Display a server outage</b> Cancellation proves no outage.<br><b>Retry the abandoned search</b> The page no longer needs it.<br><b>Delete all cached results</b> Other results remain useful.",
   "gtVi": "<b>Bỏ qua lần huỷ này</b> Đây là luồng dự kiến.<br><b>Báo máy chủ ngừng hoạt động</b> Huỷ không chứng minh máy chủ hỏng.<br><b>Thử lại tìm kiếm đã bỏ</b> Trang không còn cần kết quả.<br><b>Xoá mọi kết quả cache</b> Kết quả khác vẫn hữu ích."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "<p><b>Chapter 6</b> · Two widgets need the same raw query but different views. How can each transform data without rewriting the shared cache?</p>",
   "vi": "<p><b>Chương 6</b> · Hai widget dùng cùng query gốc nhưng cần cách hiển thị khác. Làm sao biến đổi mà không ghi lại cache chung?</p>",
   "pa": [
    [
     "Use select per observer",
     "Dùng select cho từng observer"
    ],
    [
     "Sort the cached array in place",
     "Sort trực tiếp mảng trong cache"
    ],
    [
     "Overwrite data on every render",
     "Ghi đè dữ liệu mỗi render"
    ],
    [
     "Store the view in a global variable",
     "Lưu view vào biến global"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use select per observer</b> Each observer derives its view.<br><b>Sort the cached array in place</b> That changes other readers’ data.<br><b>Overwrite data on every render</b> Views can fight over one cache.<br><b>Store the view in a global variable</b> Both widgets then share a mutable slot.",
   "gtVi": "<b>Dùng select cho từng observer</b> Mỗi observer tính view riêng.<br><b>Sort trực tiếp mảng trong cache</b> Cách này đổi dữ liệu bên đọc khác.<br><b>Ghi đè dữ liệu mỗi render</b> Hai view có thể tranh nhau ghi.<br><b>Lưu view vào biến global</b> Hai widget dùng chung chỗ có thể sửa."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "<p><b>Chapter 6</b> · Two optimistic edits touch different rows. The first fails after the second succeeds. Which rollback preserves the second?</p>",
   "vi": "<p><b>Chương 6</b> · Hai optimistic edit sửa hai dòng khác nhau. Lượt đầu lỗi sau khi lượt hai thành công. Rollback nào giữ lượt hai?</p>",
   "pa": [
    [
     "Undo only the failed row",
     "Chỉ hoàn tác dòng lỗi"
    ],
    [
     "Restore the whole old list",
     "Khôi phục cả list cũ"
    ],
    [
     "Clear the entire query cache",
     "Xoá hết cache query"
    ],
    [
     "Undo both rows in reverse order",
     "Hoàn tác hai dòng theo thứ tự ngược"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Undo only the failed row</b> The other change survives.<br><b>Restore the whole old list</b> That erases the later success.<br><b>Clear the entire query cache</b> This discards unrelated data.<br><b>Undo both rows in reverse order</b> The successful edit is lost.",
   "gtVi": "<b>Chỉ hoàn tác dòng lỗi</b> Thay đổi kia được giữ.<br><b>Khôi phục cả list cũ</b> Cách này xoá lượt thành công sau.<br><b>Xoá hết cache query</b> Cách này bỏ dữ liệu không liên quan.<br><b>Hoàn tác hai dòng theo thứ tự ngược</b> Lượt sửa thành công bị mất."
  },
  {
   "ch": 6,
   "nguon": "rx-6-4-loi-api",
   "en": "<p><b>Chapter 6</b> · A request for a deleted resource returns 404. What should a detail page show if the API guarantees permanent deletion?</p>",
   "vi": "<p><b>Chương 6</b> · Request tới tài nguyên đã xoá trả 404. Nếu API đảm bảo xoá vĩnh viễn, trang chi tiết nên hiện gì?</p>",
   "pa": [
    [
     "A missing-resource state",
     "Trạng thái không tìm thấy"
    ],
    [
     "A permanent loading spinner",
     "Spinner tải mãi"
    ],
    [
     "A successful empty record",
     "Bản ghi rỗng thành công"
    ],
    [
     "A continuous retry loop",
     "Vòng lặp thử lại liên tục"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A missing-resource state</b> The resource is gone.<br><b>A permanent loading spinner</b> The request has completed.<br><b>A successful empty record</b> Absence differs from an empty record.<br><b>A continuous retry loop</b> Retry cannot restore it.",
   "gtVi": "<b>Trạng thái không tìm thấy</b> Tài nguyên đã mất.<br><b>Spinner tải mãi</b> Request đã hoàn thành.<br><b>Bản ghi rỗng thành công</b> Vắng khác bản ghi rỗng.<br><b>Vòng lặp thử lại liên tục</b> Thử lại không khôi phục được."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "<p><b>Chapter 6</b> · A query still has data while a background refetch starts. Which UI keeps the page usable?</p>",
   "vi": "<p><b>Chương 6</b> · Query vẫn có dữ liệu khi refetch nền bắt đầu. UI nào giữ trang dùng được?</p>",
   "pa": [
    [
     "Keep data and mark refreshing",
     "Giữ dữ liệu và báo đang cập nhật"
    ],
    [
     "Replace everything with a spinner",
     "Thay mọi thứ bằng spinner"
    ],
    [
     "Render an empty state immediately",
     "Hiện trạng thái rỗng ngay"
    ],
    [
     "Show an error before the response",
     "Báo lỗi trước phản hồi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep data and mark refreshing</b> Existing results remain readable.<br><b>Replace everything with a spinner</b> This hides usable data.<br><b>Render an empty state immediately</b> The query already has data.<br><b>Show an error before the response</b> Fetching alone is not failure.",
   "gtVi": "<b>Giữ dữ liệu và báo đang cập nhật</b> Kết quả cũ vẫn đọc được.<br><b>Thay mọi thứ bằng spinner</b> Cách này che dữ liệu còn dùng được.<br><b>Hiện trạng thái rỗng ngay</b> Query đã có dữ liệu.<br><b>Báo lỗi trước phản hồi</b> Đang tải chưa phải lỗi."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "<p><b>Chapter 6</b> · A mutation updates a profile. The response contains the canonical name after server normalization. Which value should replace the optimistic one?</p>",
   "vi": "<p><b>Chương 6</b> · Mutation cập nhật hồ sơ. Phản hồi chứa tên chuẩn hoá từ server. Dùng giá trị nào thay bản lạc quan?</p>",
   "pa": [
    [
     "The returned canonical name",
     "Tên chuẩn trả về"
    ],
    [
     "The raw form input",
     "Đầu vào form gốc"
    ],
    [
     "The previous cached name",
     "Tên cũ trong cache"
    ],
    [
     "A locally generated alias",
     "Bí danh tạo ở máy"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The returned canonical name</b> It reflects persisted data.<br><b>The raw form input</b> It may differ after normalization.<br><b>The previous cached name</b> That undoes the update.<br><b>A locally generated alias</b> The server did not save it.",
   "gtVi": "<b>Tên chuẩn trả về</b> Nó phản ánh dữ liệu đã lưu.<br><b>Đầu vào form gốc</b> Nó có thể khác sau chuẩn hoá.<br><b>Tên cũ trong cache</b> Cách này hoàn tác cập nhật.<br><b>Bí danh tạo ở máy</b> Server không lưu tên này."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "<p><b>Chapter 7</b> · A user clicks a link to a detail route. The address changes but a button triggers a full reload. Which navigation preserves the SPA shell?</p>",
   "vi": "<p><b>Chương 7</b> · Người dùng bấm link tới trang chi tiết. Địa chỉ đổi nhưng nút làm tải lại cả trang. Cách điều hướng nào giữ SPA shell?</p>",
   "pa": [
    [
     "Use the router navigation API",
     "Dùng API điều hướng router"
    ],
    [
     "Assign window.location.href",
     "Gán window.location.href"
    ],
    [
     "Submit a plain GET form",
     "Gửi form GET thường"
    ],
    [
     "Call window.location.reload",
     "Gọi window.location.reload"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use the router navigation API</b> The router can update history locally.<br><b>Assign window.location.href</b> The browser loads a document.<br><b>Submit a plain GET form</b> Native submission navigates the document.<br><b>Call window.location.reload</b> It explicitly reloads the page.",
   "gtVi": "<b>Dùng API điều hướng router</b> Router có thể cập nhật history tại chỗ.<br><b>Gán window.location.href</b> Trình duyệt tải document.<br><b>Gửi form GET thường</b> Gửi mặc định điều hướng document.<br><b>Gọi window.location.reload</b> Lệnh chủ động tải lại trang."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "<p><b>Chapter 7</b> · A matched child route never appears inside its parent layout. The layout renders only a header. What is missing?</p>",
   "vi": "<p><b>Chương 7</b> · Route con đã khớp nhưng không hiện trong layout cha. Layout chỉ render header. Thiếu gì?</p>",
   "pa": [
    [
     "An Outlet in the layout",
     "Outlet trong layout"
    ],
    [
     "A second router in the header",
     "Router thứ hai trong header"
    ],
    [
     "A new root for every link",
     "Root mới cho từng link"
    ],
    [
     "A key on the route title",
     "Key trên tiêu đề route"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>An Outlet in the layout</b> It renders the matched child.<br><b>A second router in the header</b> This creates competing routing contexts.<br><b>A new root for every link</b> A link is not a rendering slot.<br><b>A key on the route title</b> Identity cannot render missing children.",
   "gtVi": "<b>Outlet trong layout</b> Outlet render con đã khớp.<br><b>Router thứ hai trong header</b> Cách này tạo context định tuyến cạnh tranh.<br><b>Root mới cho từng link</b> Link không phải vị trí render.<br><b>Key trên tiêu đề route</b> Danh tính không render con bị thiếu."
  },
  {
   "ch": 7,
   "nguon": "rx-7-3-cau-truc",
   "en": "<p><b>Chapter 7</b> · Two unrelated features import each other’s internal components. What improves the boundary?</p>",
   "vi": "<p><b>Chương 7</b> · Hai feature độc lập import component nội bộ của nhau. Cách nào cải thiện ranh giới?</p>",
   "pa": [
    [
     "Expose a small public API per feature",
     "Công khai API nhỏ cho từng feature"
    ],
    [
     "Re-export all internal files globally",
     "Xuất lại mọi tệp nội bộ toàn cục"
    ],
    [
     "Move every component into one file",
     "Dồn mọi component vào một tệp"
    ],
    [
     "Import deeper implementation paths",
     "Import đường dẫn nội bộ sâu hơn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Expose a small public API per feature</b> Dependencies become explicit.<br><b>Re-export all internal files globally</b> This increases accidental coupling.<br><b>Move every component into one file</b> File consolidation hides boundaries.<br><b>Import deeper implementation paths</b> Clients depend on private details.",
   "gtVi": "<b>Công khai API nhỏ cho từng feature</b> Phụ thuộc trở nên rõ ràng.<br><b>Xuất lại mọi tệp nội bộ toàn cục</b> Cách này tăng phụ thuộc vô tình.<br><b>Dồn mọi component vào một tệp</b> Gộp tệp che ranh giới.<br><b>Import đường dẫn nội bộ sâu hơn</b> Client phụ thuộc chi tiết riêng."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "<p><b>Chapter 7</b> · A layout needs a default child at the exact parent URL. Which route fits?</p>",
   "vi": "<p><b>Chương 7</b> · Layout cần con mặc định ở đúng URL cha. Route nào phù hợp?</p>",
   "pa": [
    [
     "An index child route",
     "Route con index"
    ],
    [
     "A child path named details",
     "Đường dẫn con details"
    ],
    [
     "A separate root router",
     "Router gốc riêng"
    ],
    [
     "A link to an external site",
     "Link tới trang ngoài"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>An index child route</b> It matches the parent path itself.<br><b>A child path named details</b> This needs an extra segment.<br><b>A separate root router</b> That does not define the child.<br><b>A link to an external site</b> It leaves the current router.",
   "gtVi": "<b>Route con index</b> Route khớp chính đường dẫn cha.<br><b>Đường dẫn con details</b> Cần thêm một đoạn đường dẫn.<br><b>Router gốc riêng</b> Cách này không định nghĩa con.<br><b>Link tới trang ngoài</b> Link rời router hiện tại."
  },
  {
   "ch": 7,
   "nguon": "rx-7-4-sang-nextjs",
   "en": "<p><b>Chapter 7</b> · A team needs server-rendered public pages and client-side filters. What is a sensible boundary in Next.js?</p>",
   "vi": "<p><b>Chương 7</b> · Nhóm cần trang public render trên server và bộ lọc phía client. Đặt ranh giới thế nào trong Next.js?</p>",
   "pa": [
    [
     "Keep the interactive filter client-side",
     "Để bộ lọc tương tác phía client"
    ],
    [
     "Move click handlers to server-only files",
     "Chuyển click handler sang tệp chỉ chạy server"
    ],
    [
     "Make every module a client entry",
     "Đặt mọi module làm điểm vào client"
    ],
    [
     "Use a server-only browser ref",
     "Dùng ref trình duyệt chỉ ở server"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Keep the interactive filter client-side</b> It needs event handling.<br><b>Move click handlers to server-only files</b> Browser events need client code.<br><b>Make every module a client entry</b> That expands shipped JavaScript.<br><b>Use a server-only browser ref</b> The server lacks the browser DOM.",
   "gtVi": "<b>Để bộ lọc tương tác phía client</b> Bộ lọc cần xử lý sự kiện.<br><b>Chuyển click handler sang tệp chỉ chạy server</b> Sự kiện trình duyệt cần mã client.<br><b>Đặt mọi module làm điểm vào client</b> Cách này tăng JavaScript gửi đi.<br><b>Dùng ref trình duyệt chỉ ở server</b> Server không có DOM trình duyệt."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "<p><b>Chapter 7</b> · A detail page needs a bookmarkable resource identity. What should the route carry?</p>",
   "vi": "<p><b>Chương 7</b> · Trang chi tiết cần định danh tài nguyên có thể bookmark. Route nên mang gì?</p>",
   "pa": [
    [
     "A stable resource ID",
     "ID tài nguyên ổn định"
    ],
    [
     "An in-memory object reference",
     "Tham chiếu object trong bộ nhớ"
    ],
    [
     "The current row’s array position",
     "Vị trí mảng của dòng hiện tại"
    ],
    [
     "The last clicked button label",
     "Nhãn nút bấm cuối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A stable resource ID</b> The URL can identify the record again.<br><b>An in-memory object reference</b> Reload loses it.<br><b>The current row’s array position</b> Sorting can change it.<br><b>The last clicked button label</b> Labels need not be unique.",
   "gtVi": "<b>ID tài nguyên ổn định</b> URL có thể xác định lại bản ghi.<br><b>Tham chiếu object trong bộ nhớ</b> Reload làm mất tham chiếu.<br><b>Vị trí mảng của dòng hiện tại</b> Sắp xếp có thể đổi vị trí.<br><b>Nhãn nút bấm cuối</b> Nhãn có thể trùng."
  },
  {
   "ch": 8,
   "nguon": "rx-8-1-do",
   "en": "<p><b>Chapter 8</b> · A profiler shows 60 row renders at 0.1 ms each and one chart render at 24 ms in the same interaction. Where should the team investigate first?</p>",
   "vi": "<p><b>Chương 8</b> · Profiler ghi 60 lượt render dòng, mỗi lượt 0,1 ms, và một lượt render biểu đồ 24 ms trong cùng thao tác. Nên điều tra đâu trước?</p>",
   "pa": [
    [
     "The chart’s render calculation",
     "Phép tính khi render biểu đồ"
    ],
    [
     "The most frequently rendered row",
     "Dòng render thường xuyên nhất"
    ],
    [
     "The combined row rendering work",
     "Tổng phần render các dòng"
    ],
    [
     "The number of chart components",
     "Số component biểu đồ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The chart’s render calculation</b> One chart costs four times the rows together.<br><b>The most frequently rendered row</b> Frequency alone ignores duration.<br><b>The combined row rendering work</b> The rows total only 6 ms.<br><b>The number of chart components</b> Component count misses actual cost.",
   "gtVi": "<b>Phép tính khi render biểu đồ</b> Một biểu đồ tốn gấp bốn tổng các dòng.<br><b>Dòng render thường xuyên nhất</b> Chỉ tần suất bỏ qua thời lượng.<br><b>Tổng phần render các dòng</b> Các dòng cộng lại chỉ 6 ms.<br><b>Số component biểu đồ</b> Số component bỏ qua chi phí thực tế."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "<p><b>Chapter 8</b> · A memoized row receives a new style object on every render. The color never changes. What helps it skip work?</p>",
   "vi": "<p><b>Chương 8</b> · Dòng dùng memo nhận style object mới mỗi render. Màu không đổi. Cách nào giúp bỏ qua việc thừa?</p>",
   "pa": [
    [
     "Pass a stable color string",
     "Truyền chuỗi màu ổn định"
    ],
    [
     "Pass a newly spread style",
     "Truyền style spread mới"
    ],
    [
     "Generate a new random key",
     "Tạo key ngẫu nhiên mới"
    ],
    [
     "Wrap the color in a new array",
     "Bọc màu trong mảng mới"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Pass a stable color string</b> Equal primitives pass shallow comparison.<br><b>Pass a newly spread style</b> Spread creates another object.<br><b>Generate a new random key</b> Identity changes force remounting.<br><b>Wrap the color in a new array</b> The array identity changes.",
   "gtVi": "<b>Truyền chuỗi màu ổn định</b> Primitive bằng nhau qua so sánh nông.<br><b>Truyền style spread mới</b> Spread tạo object khác.<br><b>Tạo key ngẫu nhiên mới</b> Đổi danh tính ép mount lại.<br><b>Bọc màu trong mảng mới</b> Danh tính mảng thay đổi."
  },
  {
   "ch": 8,
   "nguon": "rx-8-3-lazy",
   "en": "<p><b>Chapter 8</b> · A route loads a large chart used only after opening a report. Which change reduces initial script cost?</p>",
   "vi": "<p><b>Chương 8</b> · Route tải biểu đồ lớn chỉ dùng khi mở báo cáo. Cách nào giảm chi phí script ban đầu?</p>",
   "pa": [
    [
     "Dynamically import the chart",
     "Import động biểu đồ"
    ],
    [
     "Hide it with display:none",
     "Ẩn bằng display:none"
    ],
    [
     "Mount it behind a hidden div",
     "Mount sau div ẩn"
    ],
    [
     "Rename the chart module",
     "Đổi tên module biểu đồ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Dynamically import the chart</b> The chunk can load on demand.<br><b>Hide it with display:none</b> The static import remains.<br><b>Mount it behind a hidden div</b> Mounting still needs the code.<br><b>Rename the chart module</b> A name change does not split code.",
   "gtVi": "<b>Import động biểu đồ</b> Chunk có thể tải khi cần.<br><b>Ẩn bằng display:none</b> Import tĩnh vẫn còn.<br><b>Mount sau div ẩn</b> Mount vẫn cần mã.<br><b>Đổi tên module biểu đồ</b> Đổi tên không tách mã."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "<p><b>Chapter 8</b> · An icon-only button deletes a row. Which changes help users identify and activate it by keyboard or screen reader? Choose TWO.</p>",
   "vi": "<p><b>Chương 8</b> · Nút chỉ có icon xoá một dòng. Cách nào giúp nhận biết và kích hoạt bằng bàn phím hoặc trình đọc màn hình? Chọn HAI.</p>",
   "pa": [
    [
     "Use a native button",
     "Dùng button gốc"
    ],
    [
     "Provide a meaningful aria-label",
     "Cung cấp aria-label có nghĩa"
    ],
    [
     "Remove the focus outline",
     "Bỏ viền focus"
    ],
    [
     "Make the icon aria-hidden alone",
     "Chỉ đặt icon aria-hidden"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Use a native button</b> It supplies keyboard behavior.<br><b>Provide a meaningful aria-label</b> It supplies an accessible name.<br><b>Remove the focus outline</b> This hides focus location.<br><b>Make the icon aria-hidden alone</b> The control still needs a name.",
   "gtVi": "<b>Dùng button gốc</b> Nút hỗ trợ bàn phím.<br><b>Cung cấp aria-label có nghĩa</b> Nhãn cung cấp tên truy cập.<br><b>Bỏ viền focus</b> Cách này che vị trí focus.<br><b>Chỉ đặt icon aria-hidden</b> Nút vẫn cần tên."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "<p><b>Chapter 8</b> · A dialog closes after editing. Where should keyboard focus normally return if the opener still exists?</p>",
   "vi": "<p><b>Chương 8</b> · Dialog đóng sau chỉnh sửa. Focus bàn phím thường nên trở về đâu nếu nút mở vẫn còn?</p>",
   "pa": [
    [
     "The control that opened it",
     "Nút đã mở dialog"
    ],
    [
     "The first link on the page",
     "Link đầu trang"
    ],
    [
     "The hidden dialog footer",
     "Footer dialog đã ẩn"
    ],
    [
     "A random nearby element",
     "Phần tử ngẫu nhiên gần đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The control that opened it</b> The user can resume the task.<br><b>The first link on the page</b> This jumps away from the task.<br><b>The hidden dialog footer</b> Hidden content is unavailable.<br><b>A random nearby element</b> Focus becomes unpredictable.",
   "gtVi": "<b>Nút đã mở dialog</b> Người dùng tiếp tục được công việc.<br><b>Link đầu trang</b> Cách này nhảy khỏi công việc.<br><b>Footer dialog đã ẩn</b> Nội dung ẩn không dùng được.<br><b>Phần tử ngẫu nhiên gần đó</b> Focus trở nên khó đoán."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "<p><b>Chapter 8</b> · A custom memo comparison ignores a callback prop. What can happen when its closure changes?</p>",
   "vi": "<p><b>Chương 8</b> · Hàm so sánh memo bỏ qua prop callback. Khi closure đổi có thể xảy ra gì?</p>",
   "pa": [
    [
     "The child calls an old handler",
     "Con gọi handler cũ"
    ],
    [
     "The callback updates automatically",
     "Callback tự cập nhật"
    ],
    [
     "The child always remounts",
     "Con luôn mount lại"
    ],
    [
     "The parent stops rendering",
     "Parent ngừng render"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The child calls an old handler</b> The previous render can remain active.<br><b>The callback updates automatically</b> The child may skip rendering.<br><b>The child always remounts</b> Memo can preserve the instance.<br><b>The parent stops rendering</b> Child memo does not stop the parent.",
   "gtVi": "<b>Con gọi handler cũ</b> Lần render cũ có thể vẫn được dùng.<br><b>Callback tự cập nhật</b> Con có thể bỏ qua render.<br><b>Con luôn mount lại</b> Memo có thể giữ instance.<br><b>Parent ngừng render</b> Memo ở con không chặn parent."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "<p><b>Chapter 9</b> · A test finds a button by its CSS class. A style rename breaks the test despite identical behavior. What query is more robust?</p>",
   "vi": "<p><b>Chương 9</b> · Test tìm nút qua class CSS. Đổi tên style làm test lỗi dù hành vi giữ nguyên. Query nào bền hơn?</p>",
   "pa": [
    [
     "Role and accessible name",
     "Role và tên truy cập"
    ],
    [
     "The generated class hash",
     "Hash class sinh tự động"
    ],
    [
     "The third child node",
     "Node con thứ ba"
    ],
    [
     "The component source path",
     "Đường dẫn mã component"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Role and accessible name</b> They describe the user-facing control.<br><b>The generated class hash</b> It can change with builds.<br><b>The third child node</b> Layout changes can reorder nodes.<br><b>The component source path</b> It does not identify a DOM element.",
   "gtVi": "<b>Role và tên truy cập</b> Chúng mô tả nút người dùng thấy.<br><b>Hash class sinh tự động</b> Hash có thể đổi theo bản build.<br><b>Node con thứ ba</b> Layout có thể đổi thứ tự node.<br><b>Đường dẫn mã component</b> Đường dẫn không định danh phần tử DOM."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "<p><b>Chapter 9</b> · A spinner appears then disappears after a request. The test must fail if it never appeared. What sequence fits?</p>",
   "vi": "<p><b>Chương 9</b> · Spinner hiện rồi biến mất sau request. Test phải lỗi nếu spinner chưa từng hiện. Trình tự nào đúng?</p>",
   "pa": [
    [
     "Find it then wait for removal",
     "Tìm rồi chờ biến mất"
    ],
    [
     "Check absence immediately",
     "Kiểm tra vắng ngay"
    ],
    [
     "Check absence after a fixed delay",
     "Kiểm tra vắng sau độ trễ cố định"
    ],
    [
     "Inspect only the final response",
     "Chỉ xem phản hồi cuối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Find it then wait for removal</b> Both states are observed.<br><b>Check absence immediately</b> It could be too early.<br><b>Check absence after a fixed delay</b> Appearance is never verified.<br><b>Inspect only the final response</b> The response says nothing about UI.",
   "gtVi": "<b>Tìm rồi chờ biến mất</b> Cả hai trạng thái đều được quan sát.<br><b>Kiểm tra vắng ngay</b> Có thể còn quá sớm.<br><b>Kiểm tra vắng sau độ trễ cố định</b> Chưa xác minh lần xuất hiện.<br><b>Chỉ xem phản hồi cuối</b> Phản hồi không nói về UI."
  },
  {
   "ch": 9,
   "nguon": "rx-9-3-hook",
   "en": "<p><b>Chapter 9</b> · A hook computes output from a prop. How should a test detect a stale value after the prop changes?</p>",
   "vi": "<p><b>Chương 9</b> · Hook tính đầu ra từ prop. Test phát hiện giá trị cũ sau khi đổi prop thế nào?</p>",
   "pa": [
    [
     "Rerender with a different prop",
     "Rerender với prop khác"
    ],
    [
     "Mount two separate instances",
     "Mount hai instance riêng"
    ],
    [
     "Read only the initial result",
     "Chỉ đọc kết quả đầu"
    ],
    [
     "Mock the hook’s return value",
     "Giả kết quả trả về của hook"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Rerender with a different prop</b> The same instance receives new input.<br><b>Mount two separate instances</b> Fresh initialization can hide the bug.<br><b>Read only the initial result</b> No change is exercised.<br><b>Mock the hook’s return value</b> This bypasses the logic.",
   "gtVi": "<b>Rerender với prop khác</b> Cùng instance nhận đầu vào mới.<br><b>Mount hai instance riêng</b> Khởi tạo mới có thể che lỗi.<br><b>Chỉ đọc kết quả đầu</b> Chưa thử thay đổi.<br><b>Giả kết quả trả về của hook</b> Cách này bỏ qua logic."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "<p><b>Chapter 9</b> · A test passes alone but fails after another test overrides the network response. What should happen between tests?</p>",
   "vi": "<p><b>Chương 9</b> · Test chạy riêng thì qua nhưng lỗi sau test khác ghi đè phản hồi mạng. Nên làm gì giữa các test?</p>",
   "pa": [
    [
     "Reset per-test handlers",
     "Reset handler riêng từng test"
    ],
    [
     "Reuse the override globally",
     "Dùng lại override toàn cục"
    ],
    [
     "Increase the assertion timeout",
     "Tăng timeout assertion"
    ],
    [
     "Reorder tests permanently",
     "Cố định lại thứ tự test"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Reset per-test handlers</b> Defaults are restored.<br><b>Reuse the override globally</b> The leak persists.<br><b>Increase the assertion timeout</b> Timing cannot restore handlers.<br><b>Reorder tests permanently</b> This hides the dependency.",
   "gtVi": "<b>Reset handler riêng từng test</b> Mặc định được khôi phục.<br><b>Dùng lại override toàn cục</b> Rò trạng thái vẫn còn.<br><b>Tăng timeout assertion</b> Thời gian không khôi phục handler.<br><b>Cố định lại thứ tự test</b> Cách này che phụ thuộc."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "<p><b>Chapter 9</b> · A dialog test needs to find Save inside a particular dialog. Another identical button exists elsewhere. What fits?</p>",
   "vi": "<p><b>Chương 9</b> · Test cần tìm nút Save trong một dialog cụ thể. Nơi khác có nút giống hệt. Cách nào phù hợp?</p>",
   "pa": [
    [
     "Scope the query with within",
     "Giới hạn query bằng within"
    ],
    [
     "Take the first button globally",
     "Lấy nút đầu toàn trang"
    ],
    [
     "Select by shared CSS class",
     "Chọn theo class CSS chung"
    ],
    [
     "Remove the other button in the test",
     "Xoá nút kia trong test"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Scope the query with within</b> Only the dialog subtree is searched.<br><b>Take the first button globally</b> Order may select another button.<br><b>Select by shared CSS class</b> Both buttons can match.<br><b>Remove the other button in the test</b> That changes the tested page.",
   "gtVi": "<b>Giới hạn query bằng within</b> Chỉ cây con của dialog được tìm.<br><b>Lấy nút đầu toàn trang</b> Thứ tự có thể chọn nút khác.<br><b>Chọn theo class CSS chung</b> Cả hai nút có thể khớp.<br><b>Xoá nút kia trong test</b> Cách này đổi trang đang test."
  },
  {
   "ch": 9,
   "nguon": "rx-9-4-phong-van",
   "en": "<p><b>Chapter 9</b> · An interviewer asks for a regression test of an accidental double submission. What observation matters most?</p>",
   "vi": "<p><b>Chương 9</b> · Người phỏng vấn hỏi test hồi quy lỗi gửi hai lần. Quan sát nào quan trọng nhất?</p>",
   "pa": [
    [
     "Count writes during a pending request",
     "Đếm lượt ghi khi request đang chờ"
    ],
    [
     "Count component definitions",
     "Đếm định nghĩa component"
    ],
    [
     "Inspect the button’s CSS color",
     "Xem màu CSS của nút"
    ],
    [
     "Check the final success text only",
     "Chỉ xem chữ thành công cuối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Count writes during a pending request</b> This detects duplicate effects.<br><b>Count component definitions</b> Definitions do not measure submissions.<br><b>Inspect the button’s CSS color</b> Color does not prove behavior.<br><b>Check the final success text only</b> Two writes can show one message.",
   "gtVi": "<b>Đếm lượt ghi khi request đang chờ</b> Cách này phát hiện tác dụng phụ lặp.<br><b>Đếm định nghĩa component</b> Định nghĩa không đo lượt gửi.<br><b>Xem màu CSS của nút</b> Màu không chứng minh hành vi.<br><b>Chỉ xem chữ thành công cuối</b> Hai lượt ghi có thể hiện một thông báo."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "points": 5,
   "en": "<p><b>Chapter 5</b> · <code>filters</code></p><p>Write <code>setFilters(query, tags, page)</code>. Query is a URL search string. Preserve unrelated parameters with their order and repeats. Remove every old tag and page. Append nonempty tags after trimming, deduplicated in first encounter order, then page if the positive integer page exceeds 1. Return URLSearchParams serialization without a leading question mark.</p>",
   "vi": "<p><b>Chương 5</b> · <code>filters</code></p><p>Viết <code>setFilters(query, tags, page)</code>. Query là chuỗi tìm kiếm trên URL. Giữ tham số ngoài tag và page, kể cả thứ tự và mục lặp. Xoá mọi tag và page cũ. Thêm tag không rỗng sau trim, loại trùng theo thứ tự gặp đầu, rồi thêm page nếu số nguyên dương page lớn hơn 1. Trả chuỗi URLSearchParams không có dấu hỏi đầu.</p>",
   "cho": "const query = \"?q=a+b&tag=old&sort=time&q=x&page=9&tag=gone\";",
   "viet": "// filters",
   "chay": "console.log(setFilters(query, [\" red \", \"red\", \"\", \"x+y\", \"a b\"], 2));\nconsole.log(setFilters(query, [], 1));\nconsole.log(setFilters(\"page=2\", [\" \"], 1) === \"\");",
   "giai": "function setFilters(query, tags, page) {\n  const params = new URLSearchParams(query);\n  params.delete(\"tag\");\n  params.delete(\"page\");\n  const clean = new Set(tags.map(tag => tag.trim()));\n  for (const tag of clean) if (tag) params.append(\"tag\", tag);\n  if (page > 1) params.append(\"page\", String(page));\n  return params.toString();\n}",
   "ket_qua": "q=a+b&sort=time&q=x&tag=red&tag=x%2By&tag=a+b&page=2\nq=a+b&sort=time&q=x\ntrue",
   "rubric": [
    [
     "part1",
     "Preserve unrelated parameters",
     "Giữ tham số không liên quan",
     4
    ],
    [
     "part2",
     "Normalize and deduplicate tags",
     "Chuẩn hoá và loại trùng tag",
     4
    ],
    [
     "part3",
     "Encode values and omit page one",
     "Mã hoá giá trị và bỏ trang một",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "params.append(\"tag\", tag)",
     "params.set(\"tag\", tag)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "String(page)",
     "page.toString()"
    ]
   ]
  },
  {
   "id": "PT2-B",
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "points": 5,
   "en": "<p><b>Chapter 6</b> · <code>rollback</code></p><p>Write <code>rollback(rows, failed)</code> for an optimistic title edit. Each row has a unique id, title and revision. Only restore failed.previous when id and revision still match the failed operation. Keep revision unchanged. Return the original array if no change is needed. Otherwise copy only the affected row and array, keeping every other field.</p>",
   "vi": "<p><b>Chương 6</b> · <code>rollback</code></p><p>Viết <code>rollback(rows, failed)</code> cho lượt sửa tiêu đề lạc quan. Mỗi dòng có id duy nhất, title và revision. Chỉ khôi phục failed.previous nếu id và revision vẫn khớp thao tác lỗi. Giữ revision. Trả mảng gốc nếu không cần đổi. Nếu đổi, chỉ sao chép dòng bị ảnh hưởng và mảng, giữ mọi trường khác.</p>",
   "cho": "const rows = [{id: \"x\", title: \"new\", revision: 3}, {id: \"y\", title: \"other\", revision: 3}];",
   "viet": "// rollback",
   "chay": "for (const [id, revision, previous] of [[\"x\", 2, \"old\"], [\"x\", 3, \"old\"], [\"x\", 3, \"new\"], [\"z\", 3, \"old\"]]) {\n  const next = rollback(rows, {id, revision, previous});\n  console.log(next[0].title, next[0].revision, next === rows, next[1] === rows[1], rows[0].title);\n}",
   "giai": "function rollback(rows, failed) {\n  const row = rows.find(item => item.id === failed.id);\n  if (!row || row.revision !== failed.revision || row.title === failed.previous) return rows;\n  return rows.map(item => item === row ? {...item, title: failed.previous} : item);\n}",
   "ket_qua": "new 3 true true new\nold 3 false true new\nnew 3 true true new\nnew 3 true true new",
   "rubric": [
    [
     "part1",
     "Check operation identity",
     "Kiểm tra định danh thao tác",
     4
    ],
    [
     "part2",
     "Restore only the previous title",
     "Chỉ khôi phục tiêu đề trước",
     4
    ],
    [
     "part3",
     "Preserve newer edits and references",
     "Giữ chỉnh sửa mới và tham chiếu",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "row.revision !== failed.revision",
     "row.revision > failed.revision + 1"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "item === row",
     "item.id === failed.id"
    ]
   ]
  }
 ]
});
