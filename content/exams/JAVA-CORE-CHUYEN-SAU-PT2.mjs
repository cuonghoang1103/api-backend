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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 9,
 "tenEn": "Java Core · I/O, streams and concurrency",
 "tenVi": "Java Core · I/O, stream và đa luồng",
 "moTaEn": "Chapter 5 – Chapter 9. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Chương 5 – Chương 9. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "<p><b>Chapter 5</b> · A service wraps IOException in a domain exception. How can support still inspect the original stack?</p>",
   "vi": "<p><b>Chương 5</b> · Dịch vụ bọc IOException trong exception nghiệp vụ. Làm sao để đội hỗ trợ vẫn xem được stack gốc?</p>",
   "pa": [
    [
     "Pass the cause to the constructor",
     "Truyền cause vào constructor"
    ],
    [
     "Copy only the error message",
     "Chỉ chép thông báo lỗi"
    ],
    [
     "Create a fresh IOException",
     "Tạo IOException mới"
    ],
    [
     "Return a generic error code",
     "Trả mã lỗi chung"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Pass the cause to the constructor</b> The chain keeps the original object.<br><b>Copy only the error message</b> Text drops stack frames.<br><b>Create a fresh IOException</b> Its stack starts here.<br><b>Return a generic error code</b> A code carries no cause.",
   "gtVi": "<b>Truyền cause vào constructor</b> Chuỗi giữ đối tượng gốc.<br><b>Chỉ chép thông báo lỗi</b> Văn bản làm mất stack frame.<br><b>Tạo IOException mới</b> Stack mới bắt đầu tại đây.<br><b>Trả mã lỗi chung</b> Mã lỗi không chứa cause."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "<p><b>Chapter 5</b> · A file reader uses the default charset. The format specifies UTF-8. What makes decoding portable?</p>",
   "vi": "<p><b>Chương 5</b> · Trình đọc dùng charset mặc định. Định dạng quy định UTF-8. Làm gì để đọc nhất quán giữa các máy?</p>",
   "pa": [
    [
     "Specify UTF-8 at the reader",
     "Chỉ định UTF-8 ở reader"
    ],
    [
     "Increase the buffer size",
     "Tăng kích thước buffer"
    ],
    [
     "Rename the file to .txt",
     "Đổi đuôi tệp thành .txt"
    ],
    [
     "Convert after decoding",
     "Chuyển đổi sau khi đọc"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Specify UTF-8 at the reader</b> The decoder matches the format.<br><b>Increase the buffer size</b> Capacity does not select encoding.<br><b>Rename the file to .txt</b> Extensions do not set charset.<br><b>Convert after decoding</b> Bad decoding may lose information.",
   "gtVi": "<b>Chỉ định UTF-8 ở reader</b> Bộ giải mã khớp định dạng.<br><b>Tăng kích thước buffer</b> Dung lượng không chọn encoding.<br><b>Đổi đuôi tệp thành .txt</b> Đuôi tệp không đặt charset.<br><b>Chuyển đổi sau khi đọc</b> Giải mã sai có thể mất dữ liệu."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "en": "<p><b>Chapter 5</b> · A socket write consumes only part of a flipped buffer. How do you resume without losing bytes?</p>",
   "vi": "<p><b>Chương 5</b> · Ghi socket chỉ dùng một phần buffer đã flip. Tiếp tục thế nào để không mất byte?</p>",
   "pa": [
    [
     "Write again from current position",
     "Ghi tiếp từ position hiện tại"
    ],
    [
     "Rewind before the next write",
     "Rewind trước khi ghi tiếp"
    ],
    [
     "Clear before the next write",
     "Clear trước khi ghi tiếp"
    ],
    [
     "Flip before the next write",
     "Flip trước khi ghi tiếp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Write again from current position</b> The write advanced past sent data.<br><b>Rewind before the next write</b> That repeats sent data.<br><b>Clear before the next write</b> That exposes unused capacity.<br><b>Flip before the next write</b> That selects the sent prefix.",
   "gtVi": "<b>Ghi tiếp từ position hiện tại</b> Lệnh ghi đã đi qua phần gửi xong.<br><b>Rewind trước khi ghi tiếp</b> Cách này gửi lại dữ liệu cũ.<br><b>Clear trước khi ghi tiếp</b> Cách này đưa cả vùng thừa vào lượt ghi.<br><b>Flip trước khi ghi tiếp</b> Cách này chọn đoạn đầu đã gửi."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "<p><b>Chapter 5</b> · A batch job must replace a file, never leave a half-written version visible. The filesystem supports atomic moves. What fits?</p>",
   "vi": "<p><b>Chương 5</b> · Job phải thay tệp mà người đọc không thấy bản viết dở. Hệ thống tệp hỗ trợ atomic move. Cách nào phù hợp?</p>",
   "pa": [
    [
     "Write a sibling then move atomically",
     "Ghi tệp cùng thư mục rồi move nguyên tử"
    ],
    [
     "Truncate then write in small chunks",
     "Cắt rỗng rồi ghi từng đoạn nhỏ"
    ],
    [
     "Flush after each line in place",
     "Ghi tại chỗ rồi flush mỗi dòng"
    ],
    [
     "Delete then recreate the file",
     "Xoá rồi tạo lại tệp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Write a sibling then move atomically</b> Publication happens in one step.<br><b>Truncate then write in small chunks</b> Readers can see a prefix.<br><b>Flush after each line in place</b> Flush exposes partial data.<br><b>Delete then recreate the file</b> The path can disappear.",
   "gtVi": "<b>Ghi tệp cùng thư mục rồi move nguyên tử</b> Bản mới xuất hiện trong một bước.<br><b>Cắt rỗng rồi ghi từng đoạn nhỏ</b> Người đọc có thể thấy đoạn đầu.<br><b>Ghi tại chỗ rồi flush mỗi dòng</b> Flush để lộ dữ liệu dở.<br><b>Xoá rồi tạo lại tệp</b> Đường dẫn có thể biến mất."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "<p><b>Chapter 5</b> · A method catches a checked exception just to rethrow it unchanged. What can simplify it?</p>",
   "vi": "<p><b>Chương 5</b> · Hàm bắt checked exception chỉ để ném lại nguyên vẹn. Làm gì để đơn giản hơn?</p>",
   "pa": [
    [
     "Declare it and let it propagate",
     "Khai báo và để lỗi lan ra"
    ],
    [
     "Return null on every failure",
     "Trả null khi có lỗi"
    ],
    [
     "Catch Throwable and continue",
     "Bắt Throwable rồi tiếp tục"
    ],
    [
     "Wrap it without a cause",
     "Bọc lỗi mà bỏ cause"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Declare it and let it propagate</b> The caller receives the same failure.<br><b>Return null on every failure</b> That changes the contract.<br><b>Catch Throwable and continue</b> This hides failures and errors.<br><b>Wrap it without a cause</b> The original chain is lost.",
   "gtVi": "<b>Khai báo và để lỗi lan ra</b> Bên gọi nhận cùng lỗi.<br><b>Trả null khi có lỗi</b> Cách này đổi hợp đồng.<br><b>Bắt Throwable rồi tiếp tục</b> Cách này che cả lỗi nghiêm trọng.<br><b>Bọc lỗi mà bỏ cause</b> Chuỗi lỗi gốc bị mất."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-1-lambda-ben-trong",
   "en": "<p><b>Chapter 6</b> · Which change makes a lambda capturing local int limit fail to compile?</p>",
   "vi": "<p><b>Chương 6</b> · Thay đổi nào khiến lambda bắt biến int cục bộ limit không biên dịch được?</p>",
   "pa": [
    [
     "Reassign limit after capture",
     "Gán lại limit sau khi bắt"
    ],
    [
     "Read limit again later",
     "Đọc limit thêm lần nữa"
    ],
    [
     "Pass limit to another method",
     "Truyền limit cho hàm khác"
    ],
    [
     "Declare limit explicitly final",
     "Khai báo limit là final"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Reassign limit after capture</b> It ceases to be effectively final.<br><b>Read limit again later</b> Reading leaves it unchanged.<br><b>Pass limit to another method</b> Passing a copy is legal.<br><b>Declare limit explicitly final</b> Final permits capture.",
   "gtVi": "<b>Gán lại limit sau khi bắt</b> Biến mất tính effectively final.<br><b>Đọc limit thêm lần nữa</b> Đọc không đổi giá trị.<br><b>Truyền limit cho hàm khác</b> Truyền bản sao hợp lệ.<br><b>Khai báo limit là final</b> Final cho phép bắt biến."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · What does the pipeline return?</p><pre><code>System.out.println(Stream.of(4, 1, 3, 2).limit(2).sorted().toList());</code></pre>",
   "vi": "<p><b>Chương 6</b> · Pipeline trả gì?</p><pre><code>System.out.println(Stream.of(4, 1, 3, 2).limit(2).sorted().toList());</code></pre>",
   "pa": [
    [
     "[1, 4]",
     "[1, 4]"
    ],
    [
     "[1, 2]",
     "[1, 2]"
    ],
    [
     "[4, 1]",
     "[4, 1]"
    ],
    [
     "[3, 4]",
     "[3, 4]"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>[1, 4]</b> Limit selects the prefix first.<br><b>[1, 2]</b> This would require sorting first.<br><b>[4, 1]</b> Sorted changes the order.<br><b>[3, 4]</b> The pipeline never selects the largest pair.",
   "gtVi": "<b>[1, 4]</b> Limit lấy đoạn đầu trước.<br><b>[1, 2]</b> Muốn vậy phải sắp xếp trước.<br><b>[4, 1]</b> Sorted đổi thứ tự.<br><b>[3, 4]</b> Pipeline không chọn hai số lớn nhất."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · A reviewer wants to reuse a stream after findFirst. What should the code retain?</p>",
   "vi": "<p><b>Chương 6</b> · Người review muốn dùng lại stream sau findFirst. Nên giữ gì?</p>",
   "pa": [
    [
     "The source for a fresh stream",
     "Nguồn để tạo stream mới"
    ],
    [
     "The same stream in a final field",
     "Cùng stream trong trường final"
    ],
    [
     "The result of calling sequential",
     "Kết quả gọi sequential"
    ],
    [
     "The stream after calling close",
     "Stream sau khi gọi close"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The source for a fresh stream</b> Terminal operations consume streams.<br><b>The same stream in a final field</b> Final cannot restore it.<br><b>The result of calling sequential</b> Mode does not reset consumption.<br><b>The stream after calling close</b> Closing prevents reuse.",
   "gtVi": "<b>Nguồn để tạo stream mới</b> Thao tác cuối tiêu thụ stream.<br><b>Cùng stream trong trường final</b> Final không khôi phục stream.<br><b>Kết quả gọi sequential</b> Đổi chế độ không đặt lại lượt duyệt.<br><b>Stream sau khi gọi close</b> Đóng stream ngăn dùng lại."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · A parallel reduction uses subtraction and changes with partitioning. What property is missing?</p>",
   "vi": "<p><b>Chương 6</b> · Reduction song song dùng phép trừ và đổi kết quả khi chia lô khác. Thiếu tính chất gì?</p>",
   "pa": [
    [
     "Associativity of the operation",
     "Tính kết hợp của phép toán"
    ],
    [
     "Uniqueness of the input",
     "Tính duy nhất của đầu vào"
    ],
    [
     "Sorting of the elements",
     "Thứ tự sắp xếp phần tử"
    ],
    [
     "Immutability of the list",
     "Tính bất biến của list"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Associativity of the operation</b> Grouping changes subtraction.<br><b>Uniqueness of the input</b> Distinct numbers still fail.<br><b>Sorting of the elements</b> Sorted data can regroup.<br><b>Immutability of the list</b> An immutable source does not fix arithmetic.",
   "gtVi": "<b>Tính kết hợp của phép toán</b> Đổi cách đặt ngoặc làm đổi hiệu.<br><b>Tính duy nhất của đầu vào</b> Các số khác nhau vẫn gặp lỗi.<br><b>Thứ tự sắp xếp phần tử</b> Dữ liệu đã sắp vẫn có thể chia nhóm khác.<br><b>Tính bất biến của list</b> Nguồn bất biến không sửa phép toán."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · You need the first matching item in encounter order, with early termination. Which pipelines work on an ordered stream? Choose TWO.</p>",
   "vi": "<p><b>Chương 6</b> · Bạn cần phần tử khớp đầu tiên theo thứ tự duyệt và dừng sớm. Pipeline nào phù hợp với stream có thứ tự? Chọn HAI.</p>",
   "pa": [
    [
     "<code>filter(p).findFirst()</code>",
     "<code>filter(p).findFirst()</code>"
    ],
    [
     "<code>filter(p).limit(1).findAny()</code>",
     "<code>filter(p).limit(1).findAny()</code>"
    ],
    [
     "<code>limit(1).filter(p).findFirst()</code>",
     "<code>limit(1).filter(p).findFirst()</code>"
    ],
    [
     "<code>filter(p).findAny()</code>",
     "<code>filter(p).findAny()</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b><code>filter(p).findFirst()</code></b> FindFirst respects encounter order.<br><b><code>filter(p).limit(1).findAny()</code></b> Only the first match remains.<br><b><code>limit(1).filter(p).findFirst()</code></b> This can miss later matches.<br><b><code>filter(p).findAny()</code></b> Any match is allowed.",
   "gtVi": "<b><code>filter(p).findFirst()</code></b> FindFirst giữ thứ tự duyệt.<br><b><code>filter(p).limit(1).findAny()</code></b> Chỉ còn kết quả đầu tiên.<br><b><code>limit(1).filter(p).findFirst()</code></b> Cách này bỏ sót kết quả phía sau.<br><b><code>filter(p).findAny()</code></b> Bất kỳ kết quả nào cũng được phép."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-1-tung-phien-ban",
   "en": "<p><b>Chapter 7</b> · A team builds on 21 but supports Java 17. Which javac option also limits available platform APIs?</p>",
   "vi": "<p><b>Chương 7</b> · Nhóm build trên 21 nhưng hỗ trợ Java 17. Tuỳ chọn javac nào giới hạn cả API nền tảng?</p>",
   "pa": [
    [
     "<code>--release 17</code>",
     "<code>--release 17</code>"
    ],
    [
     "<code>-target 17</code>",
     "<code>-target 17</code>"
    ],
    [
     "<code>-source 17</code>",
     "<code>-source 17</code>"
    ],
    [
     "<code>-encoding UTF-8</code>",
     "<code>-encoding UTF-8</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>--release 17</code></b> It selects the target API set.<br><b><code>-target 17</code></b> Bytecode version alone is insufficient.<br><b><code>-source 17</code></b> Syntax alone is insufficient.<br><b><code>-encoding UTF-8</code></b> This controls source decoding.",
   "gtVi": "<b><code>--release 17</code></b> Cờ này chọn bộ API đích.<br><b><code>-target 17</code></b> Chỉ đổi phiên bản bytecode chưa đủ.<br><b><code>-source 17</code></b> Chỉ giới hạn cú pháp chưa đủ.<br><b><code>-encoding UTF-8</code></b> Cờ này chi phối giải mã nguồn."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "<p><b>Chapter 7</b> · A named module app needs to compile against a public package of lib. The package is already exported. What is missing in app?</p>",
   "vi": "<p><b>Chương 7</b> · Module app cần biên dịch với package public của lib đã export. App còn thiếu gì?</p>",
   "pa": [
    [
     "<code>requires lib;</code>",
     "<code>requires lib;</code>"
    ],
    [
     "<code>exports lib;</code>",
     "<code>exports lib;</code>"
    ],
    [
     "<code>opens lib;</code>",
     "<code>opens lib;</code>"
    ],
    [
     "<code>uses lib;</code>",
     "<code>uses lib;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>requires lib;</code></b> This gives app readability.<br><b><code>exports lib;</code></b> Exports exposes app’s own packages.<br><b><code>opens lib;</code></b> Opens concerns reflection.<br><b><code>uses lib;</code></b> Uses declares a service type.",
   "gtVi": "<b><code>requires lib;</code></b> App có quyền đọc lib.<br><b><code>exports lib;</code></b> Exports công khai package của app.<br><b><code>opens lib;</code></b> Opens liên quan reflection.<br><b><code>uses lib;</code></b> Uses khai báo kiểu dịch vụ."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-3-nang-cap-java",
   "en": "<p><b>Chapter 7</b> · After a runtime upgrade, a library accesses internal JDK classes. Which long-term fix reduces upgrade risk?</p>",
   "vi": "<p><b>Chương 7</b> · Sau nâng cấp runtime, thư viện truy cập lớp nội bộ JDK. Cách sửa lâu dài nào giảm rủi ro?</p>",
   "pa": [
    [
     "Upgrade to supported public APIs",
     "Nâng cấp sang API public được hỗ trợ"
    ],
    [
     "Freeze the old classpath forever",
     "Giữ classpath cũ mãi"
    ],
    [
     "Suppress all compiler warnings",
     "Tắt mọi cảnh báo biên dịch"
    ],
    [
     "Recompile without changing dependencies",
     "Biên dịch lại giữ nguyên dependency"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Upgrade to supported public APIs</b> Public contracts are stable targets.<br><b>Freeze the old classpath forever</b> The runtime can still change.<br><b>Suppress all compiler warnings</b> Warnings do not control access.<br><b>Recompile without changing dependencies</b> The internal calls remain.",
   "gtVi": "<b>Nâng cấp sang API public được hỗ trợ</b> Hợp đồng public là đích ổn định hơn.<br><b>Giữ classpath cũ mãi</b> Runtime vẫn có thể thay đổi.<br><b>Tắt mọi cảnh báo biên dịch</b> Cảnh báo không chi phối quyền truy cập.<br><b>Biên dịch lại giữ nguyên dependency</b> Lời gọi nội bộ vẫn còn."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "<p><b>Chapter 7</b> · A module exposes an API but wants to hide implementation classes from ordinary clients. What should it export?</p>",
   "vi": "<p><b>Chương 7</b> · Module công khai API nhưng muốn ẩn lớp cài đặt với client thông thường. Nên export gì?</p>",
   "pa": [
    [
     "Only the API package",
     "Chỉ package API"
    ],
    [
     "Only the implementation package",
     "Chỉ package cài đặt"
    ],
    [
     "Both packages without restriction",
     "Cả hai package vô điều kiện"
    ],
    [
     "Neither package to any client",
     "Không package nào cho client"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Only the API package</b> Clients can use the public contract.<br><b>Only the implementation package</b> That exposes the wrong types.<br><b>Both packages without restriction</b> Clients can couple to internals.<br><b>Neither package to any client</b> The API stays inaccessible.",
   "gtVi": "<b>Chỉ package API</b> Client dùng được hợp đồng public.<br><b>Chỉ package cài đặt</b> Cách này lộ sai nhóm kiểu.<br><b>Cả hai package vô điều kiện</b> Client có thể phụ thuộc chi tiết bên trong.<br><b>Không package nào cho client</b> API vẫn không truy cập được."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-1-thread-vong-doi",
   "en": "<p><b>Chapter 8</b> · A worker fills an ordinary array. The caller returns from join on that worker. What follows?</p>",
   "vi": "<p><b>Chương 8</b> · Worker điền mảng thường. Bên gọi đã join worker thành công. Điều gì đúng?</p>",
   "pa": [
    [
     "The caller can see completed writes",
     "Bên gọi thấy các lần ghi đã xong"
    ],
    [
     "Each element still needs volatile",
     "Mỗi phần tử vẫn cần volatile"
    ],
    [
     "Only the array length is visible",
     "Chỉ độ dài mảng được nhìn thấy"
    ],
    [
     "A sleep is needed after join",
     "Cần sleep sau join"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The caller can see completed writes</b> Termination and join establish happens-before.<br><b>Each element still needs volatile</b> Join already supplies visibility.<br><b>Only the array length is visible</b> The guarantee includes element writes.<br><b>A sleep is needed after join</b> A delay adds no ordering.",
   "gtVi": "<b>Bên gọi thấy các lần ghi đã xong</b> Kết thúc và join tạo happens-before.<br><b>Mỗi phần tử vẫn cần volatile</b> Join đã đảm bảo khả năng nhìn thấy.<br><b>Chỉ độ dài mảng được nhìn thấy</b> Đảm bảo bao gồm ghi phần tử.<br><b>Cần sleep sau join</b> Trì hoãn không thêm thứ tự đồng bộ."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-2-jmm-happens-before",
   "en": "<p><b>Chapter 8</b> · A producer writes data then sets volatile ready to true once. A reader sees true. Which change breaks publication?</p>",
   "vi": "<p><b>Chương 8</b> · Bên ghi cập nhật dữ liệu rồi đặt volatile ready thành true một lần. Bên đọc thấy true. Thay đổi nào phá cơ chế công bố?</p>",
   "pa": [
    [
     "Write data after setting ready",
     "Ghi dữ liệu sau khi đặt ready"
    ],
    [
     "Read data after checking ready",
     "Đọc dữ liệu sau khi kiểm tra ready"
    ],
    [
     "Compute data before setting ready",
     "Tính dữ liệu trước khi đặt ready"
    ],
    [
     "Keep ready volatile and single-use",
     "Giữ ready volatile và dùng một lần"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Write data after setting ready</b> Later writes lack that ordering.<br><b>Read data after checking ready</b> That preserves the acquire order.<br><b>Compute data before setting ready</b> Earlier work remains ordered.<br><b>Keep ready volatile and single-use</b> The publication edge remains.",
   "gtVi": "<b>Ghi dữ liệu sau khi đặt ready</b> Lần ghi sau không được bảo đảm thứ tự đó.<br><b>Đọc dữ liệu sau khi kiểm tra ready</b> Cách này giữ đúng thứ tự đọc.<br><b>Tính dữ liệu trước khi đặt ready</b> Việc trước đó vẫn có thứ tự.<br><b>Giữ ready volatile và dùng một lần</b> Quan hệ công bố vẫn còn."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-3-synchronized-ben-trong",
   "en": "<p><b>Chapter 8</b> · Two instances each have a synchronized instance method updating one static counter. Why can updates disappear?</p>",
   "vi": "<p><b>Chương 8</b> · Hai instance có hàm synchronized riêng cùng cập nhật bộ đếm static. Vì sao có thể mất lượt tăng?</p>",
   "pa": [
    [
     "The receivers have separate monitors",
     "Hai đối tượng có monitor riêng"
    ],
    [
     "Static fields have separate copies",
     "Trường static có bản sao riêng"
    ],
    [
     "Synchronized methods release on entry",
     "Hàm synchronized nhả khoá khi vào"
    ],
    [
     "The counter belongs to each thread",
     "Bộ đếm thuộc từng thread"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The receivers have separate monitors</b> The shared field lacks a common lock.<br><b>Static fields have separate copies</b> Both instances share the field.<br><b>Synchronized methods release on entry</b> The method acquires on entry.<br><b>The counter belongs to each thread</b> Static storage is shared here.",
   "gtVi": "<b>Hai đối tượng có monitor riêng</b> Trường chung thiếu khoá chung.<br><b>Trường static có bản sao riêng</b> Hai instance dùng chung trường.<br><b>Hàm synchronized nhả khoá khi vào</b> Hàm lấy khoá khi vào.<br><b>Bộ đếm thuộc từng thread</b> Ở đây vùng static được chia sẻ."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-4-lock-aqs",
   "en": "<p><b>Chapter 8</b> · A worker must abandon a lock wait when interrupted. Which entry step waits without a deadline and supports that? Assume proper release elsewhere.</p>",
   "vi": "<p><b>Chương 8</b> · Worker phải bỏ chờ khoá khi bị interrupt. Bước vào nào chờ không giới hạn thời gian và hỗ trợ việc đó? Giả sử khoá được nhả đúng chỗ.</p>",
   "pa": [
    [
     "<code>lock.lockInterruptibly(); work();</code>",
     "<code>lock.lockInterruptibly(); work();</code>"
    ],
    [
     "<code>lock.lock(); work();</code>",
     "<code>lock.lock(); work();</code>"
    ],
    [
     "<code>synchronized (lock) { work(); }</code>",
     "<code>synchronized (lock) { work(); }</code>"
    ],
    [
     "<code>if (lock.tryLock()) work();</code>",
     "<code>if (lock.tryLock()) work();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>lock.lockInterruptibly(); work();</code></b> It can throw InterruptedException while waiting.<br><b><code>lock.lock(); work();</code></b> It continues waiting for ownership.<br><b><code>synchronized (lock) { work(); }</code></b> Monitor entry is not interruptible.<br><b><code>if (lock.tryLock()) work();</code></b> This returns immediately instead of waiting.",
   "gtVi": "<b><code>lock.lockInterruptibly(); work();</code></b> Có thể ném InterruptedException khi chờ.<br><b><code>lock.lock(); work();</code></b> Lệnh vẫn chờ lấy khoá.<br><b><code>synchronized (lock) { work(); }</code></b> Chờ vào monitor không thể ngắt bằng interrupt.<br><b><code>if (lock.tryLock()) work();</code></b> Lệnh trả ngay, không chờ."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-5-atomic-cas",
   "en": "<p><b>Chapter 8</b> · A CAS update function writes an audit entry inside updateAndGet. What can go wrong under contention?</p>",
   "vi": "<p><b>Chương 8</b> · Hàm cập nhật CAS ghi audit bên trong updateAndGet. Khi tranh chấp có thể sai gì?</p>",
   "pa": [
    [
     "One update can log several times",
     "Một cập nhật có thể ghi log nhiều lần"
    ],
    [
     "Each attempt reserves the counter",
     "Mỗi lần thử giữ riêng bộ đếm"
    ],
    [
     "The function always runs once",
     "Hàm luôn chạy đúng một lần"
    ],
    [
     "The logger makes CAS exclusive",
     "Logger đảm bảo CAS độc quyền"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>One update can log several times</b> Failed attempts can rerun the function.<br><b>Each attempt reserves the counter</b> CAS does not reserve a lock.<br><b>The function always runs once</b> Retries invalidate that assumption.<br><b>The logger makes CAS exclusive</b> Logging cannot serialize the entire update.",
   "gtVi": "<b>Một cập nhật có thể ghi log nhiều lần</b> Lần thử thất bại có thể gọi lại hàm.<br><b>Mỗi lần thử giữ riêng bộ đếm</b> CAS không giữ khoá.<br><b>Hàm luôn chạy đúng một lần</b> Thử lại phá giả định đó.<br><b>Logger đảm bảo CAS độc quyền</b> Ghi log không tuần tự hoá cả lượt cập nhật."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-1-threadpoolexecutor",
   "en": "<p><b>Chapter 9</b> · A pool with core size 4, max 32 and an unbounded queue has four busy workers. What happens to the next task under normal conditions?</p>",
   "vi": "<p><b>Chương 9</b> · Pool core 4, max 32 và queue không giới hạn có bốn worker bận. Bình thường task tiếp theo sẽ thế nào?</p>",
   "pa": [
    [
     "It joins the queue",
     "Vào hàng đợi"
    ],
    [
     "It creates worker five",
     "Tạo worker thứ năm"
    ],
    [
     "It runs on the caller",
     "Chạy trên thread gọi"
    ],
    [
     "It replaces a busy task",
     "Thay task đang bận"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>It joins the queue</b> Queueing precedes growth beyond core.<br><b>It creates worker five</b> The queue accepts the task.<br><b>It runs on the caller</b> Rejection has not occurred.<br><b>It replaces a busy task</b> Submission does not preempt workers.",
   "gtVi": "<b>Vào hàng đợi</b> Xếp hàng trước khi tăng quá core.<br><b>Tạo worker thứ năm</b> Queue vẫn nhận task.<br><b>Chạy trên thread gọi</b> Chưa có từ chối.<br><b>Thay task đang bận</b> Nộp task không cướp quyền worker."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "en": "<p><b>Chapter 9</b> · Two independent futures must both succeed before computing a total. Which combinator lets its callback receive both values directly?</p>",
   "vi": "<p><b>Chương 9</b> · Hai future độc lập phải cùng thành công mới tính tổng. Hàm kết hợp nào truyền trực tiếp cả hai giá trị cho callback?</p>",
   "pa": [
    [
     "<code>first.thenCombine(second, (a,b) -&gt; fn(a,b))</code>",
     "<code>first.thenCombine(second, (a,b) -&gt; fn(a,b))</code>"
    ],
    [
     "<code>first.thenApply(value -&gt; fn(value))</code>",
     "<code>first.thenApply(value -&gt; fn(value))</code>"
    ],
    [
     "<code>first.applyToEither(second, value -&gt; fn(value))</code>",
     "<code>first.applyToEither(second, value -&gt; fn(value))</code>"
    ],
    [
     "<code>CompletableFuture.allOf(first, second)</code>",
     "<code>CompletableFuture.allOf(first, second)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>first.thenCombine(second, (a,b) -&gt; fn(a,b))</code></b> It combines two successful results.<br><b><code>first.thenApply(value -&gt; fn(value))</code></b> It receives one value.<br><b><code>first.applyToEither(second, value -&gt; fn(value))</code></b> One completion can suffice.<br><b><code>CompletableFuture.allOf(first, second)</code></b> It returns a future of Void.",
   "gtVi": "<b><code>first.thenCombine(second, (a,b) -&gt; fn(a,b))</code></b> Hàm kết hợp hai kết quả thành công.<br><b><code>first.thenApply(value -&gt; fn(value))</code></b> Hàm nhận một giá trị.<br><b><code>first.applyToEither(second, value -&gt; fn(value))</code></b> Một lượt hoàn thành có thể đã đủ.<br><b><code>CompletableFuture.allOf(first, second)</code></b> Hàm trả future kiểu Void."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-4-dong-bo-hoa",
   "en": "<p><b>Chapter 9</b> · A latch gates startup until all three workers report. Which changes prevent indefinite waiting when a worker fails? Choose TWO.</p>",
   "vi": "<p><b>Chương 9</b> · Latch chặn khởi động tới khi ba worker báo xong. Thay đổi nào giúp tránh chờ vô hạn khi worker lỗi? Chọn HAI.</p>",
   "pa": [
    [
     "Count down in finally",
     "Gọi countDown trong finally"
    ],
    [
     "Use timed await and handle timeout",
     "Dùng await có hạn và xử lý timeout"
    ],
    [
     "Increase the initial count",
     "Tăng số đếm ban đầu"
    ],
    [
     "Count down only on success",
     "Chỉ countDown khi thành công"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Count down in finally</b> Failure still signals completion.<br><b>Use timed await and handle timeout</b> The caller can stop waiting.<br><b>Increase the initial count</b> More signals are required.<br><b>Count down only on success</b> A failure leaves a missing signal.",
   "gtVi": "<b>Gọi countDown trong finally</b> Lỗi vẫn báo đã xong.<br><b>Dùng await có hạn và xử lý timeout</b> Bên gọi có thể dừng chờ.<br><b>Tăng số đếm ban đầu</b> Cần thêm tín hiệu.<br><b>Chỉ countDown khi thành công</b> Khi lỗi sẽ thiếu tín hiệu."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-5-threadlocal-scopedvalue",
   "en": "<p><b>Chapter 9</b> · A pool reuses workers across tenants. Which cleanup prevents request context leaking after exceptions?</p>",
   "vi": "<p><b>Chương 9</b> · Pool tái dùng worker giữa tenant. Dọn dẹp thế nào để tránh rò context sau exception?</p>",
   "pa": [
    [
     "Remove ThreadLocal in finally",
     "Gọi remove ThreadLocal trong finally"
    ],
    [
     "Remove on the submitting thread",
     "Gọi remove trên thread gửi"
    ],
    [
     "Clear only on successful return",
     "Chỉ xoá khi trả về thành công"
    ],
    [
     "Set the context once at startup",
     "Đặt context một lần khi khởi động"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Remove ThreadLocal in finally</b> Every exit clears the worker’s entry.<br><b>Remove on the submitting thread</b> That clears another thread’s entry.<br><b>Clear only on successful return</b> Failures skip cleanup.<br><b>Set the context once at startup</b> Workers serve different requests.",
   "gtVi": "<b>Gọi remove ThreadLocal trong finally</b> Mọi đường thoát đều xoá mục của worker.<br><b>Gọi remove trên thread gửi</b> Lệnh xoá mục của thread khác.<br><b>Chỉ xoá khi trả về thành công</b> Khi lỗi sẽ bỏ qua dọn dẹp.<br><b>Đặt context một lần khi khởi động</b> Worker phục vụ nhiều request."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-2-forkjoin-scheduled",
   "en": "<p><b>Chapter 9</b> · A periodic maintenance job must wait ten seconds after each run finishes. Which scheduling policy fits?</p>",
   "vi": "<p><b>Chương 9</b> · Job bảo trì phải chờ mười giây sau khi mỗi lượt kết thúc. Chính sách nào phù hợp?</p>",
   "pa": [
    [
     "Schedule with fixed delay",
     "Lập lịch fixed delay"
    ],
    [
     "Schedule at fixed rate",
     "Lập lịch fixed rate"
    ],
    [
     "Schedule once after ten seconds",
     "Đặt lịch một lần sau mười giây"
    ],
    [
     "Submit immediately to a pool",
     "Gửi ngay vào pool"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Schedule with fixed delay</b> Delay starts at completion.<br><b>Schedule at fixed rate</b> Deadlines follow planned starts.<br><b>Schedule once after ten seconds</b> It lacks repetition.<br><b>Submit immediately to a pool</b> Submission sets no interval.",
   "gtVi": "<b>Lập lịch fixed delay</b> Độ trễ tính từ khi hoàn thành.<br><b>Lập lịch fixed rate</b> Mốc chạy dựa vào lịch bắt đầu.<br><b>Đặt lịch một lần sau mười giây</b> Cách này thiếu lặp lại.<br><b>Gửi ngay vào pool</b> Gửi task không đặt khoảng cách chạy."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "points": 4,
   "en": "<p><b>Chapter 5</b> · <code>scan</code></p><p>Implement <code>static List&lt;Integer&gt; scan(java.nio.ByteBuffer data)</code>. Read complete frames from the current position to the limit. Each frame starts with an unsigned byte length followed by that many payload bytes. Return the unsigned byte sum per frame, including zero for an empty frame. Leave position at the first incomplete header or at the limit. Preserve the limit.</p>",
   "vi": "<p><b>Chương 5</b> · <code>scan</code></p><p>Viết <code>static List&lt;Integer&gt; scan(ByteBuffer data)</code>. Đọc các frame đầy đủ từ position đến limit. Mỗi frame bắt đầu bằng một byte độ dài không dấu rồi đến đúng số byte payload đó. Trả tổng byte không dấu theo frame, kể cả 0 với frame rỗng. Để position ở đầu header chưa đủ dữ liệu hoặc tại limit. Giữ nguyên limit.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    // Frame length is one byte.",
   "viet": "// scan",
   "chay": "    public static void main(String[] args) throws Exception {\n        for (byte[] bytes : List.of(new byte[]{9,2,-1,1,0,3,2}, new byte[]{9,1,5,0},\n                                  new byte[]{9,-1,3}, new byte[]{9})) {\n            var data = java.nio.ByteBuffer.wrap(bytes).position(1);\n            System.out.println(scan(data) + \" @\" + data.position() + \"/\" + data.limit());\n        }\n    }\n}",
   "giai": "    static List<Integer> scan(java.nio.ByteBuffer data) {\n        var sums = new ArrayList<Integer>();\n        while (data.hasRemaining()) {\n            int length = Byte.toUnsignedInt(data.get());\n            if (length > data.remaining()) {\n                data.position(data.position() - 1);\n                break;\n            }\n            int sum = 0;\n            for (int i = 0; i < length; i++) sum += Byte.toUnsignedInt(data.get());\n            sums.add(sum);\n        }\n        return sums;\n    }",
   "ket_qua": "[256, 0] @5/7\n[5, 0] @4/4\n[] @1/3\n[] @1/1",
   "rubric": [
    [
     "part1",
     "Decode unsigned lengths",
     "Đọc độ dài không dấu",
     1
    ],
    [
     "part2",
     "Sum unsigned bytes",
     "Cộng byte không dấu",
     1
    ],
    [
     "part3",
     "Keep partial frames unread",
     "Giữ frame dở chưa đọc",
     1
    ],
    [
     "part4",
     "Respect position and limit",
     "Tôn trọng position và limit",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "data.position(data.position() - 1);",
     "data.position(data.limit());"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Byte.toUnsignedInt(data.get())",
     "(data.get() & 255)"
    ]
   ]
  },
  {
   "id": "PT2-B",
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "points": 4,
   "en": "<p><b>Chapter 9</b> · <code>quote</code></p><p>Implement <code>static CompletableFuture&lt;Integer&gt; quote(CompletableFuture&lt;Integer&gt; base, CompletableFuture&lt;Integer&gt; fee)</code>. Return immediately. Add both successful values. If fee fails, use zero for it. A base failure must still fail the result. Do not change either input.</p>",
   "vi": "<p><b>Chương 9</b> · <code>quote</code></p><p>Viết <code>static CompletableFuture&lt;Integer&gt; quote(CompletableFuture&lt;Integer&gt; base, CompletableFuture&lt;Integer&gt; fee)</code>. Trả về ngay. Cộng hai giá trị khi thành công. Nếu fee lỗi thì dùng 0 cho phí. Nếu base lỗi thì kết quả vẫn phải lỗi. Không sửa hai đầu vào.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    static CompletableFuture<Integer> failed() {\n        return CompletableFuture.failedFuture(new IllegalStateException());\n    }",
   "viet": "// quote",
   "chay": "    public static void main(String[] args) throws Exception {\n        var base = new CompletableFuture<Integer>();\n        var fee = new CompletableFuture<Integer>();\n        var result = quote(base, fee);\n        fee.complete(3);\n        System.out.println(result.isDone());\n        base.complete(8);\n        System.out.println(result.join());\n        System.out.println(quote(base, failed()).join());\n        System.out.println(quote(failed(), fee).isCompletedExceptionally());\n        System.out.println(quote(failed(), failed()).isCompletedExceptionally());\n    }\n}",
   "giai": "    static CompletableFuture<Integer> quote(CompletableFuture<Integer> base,\n                                            CompletableFuture<Integer> fee) {\n        return base.thenCombine(fee.exceptionally(error -> 0), Integer::sum);\n    }",
   "ket_qua": "false\n11\n8\ntrue\ntrue",
   "rubric": [
    [
     "part1",
     "Compose without blocking",
     "Kết hợp không chặn",
     1
    ],
    [
     "part2",
     "Add successful results",
     "Cộng kết quả thành công",
     1
    ],
    [
     "part3",
     "Recover fee only",
     "Chỉ phục hồi lỗi phí",
     1
    ],
    [
     "part4",
     "Preserve inputs and base errors",
     "Giữ đầu vào và lỗi base",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "fee.exceptionally(error -> 0)",
     "fee.exceptionally(error -> -1)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Integer::sum",
     "(a, b) -> a + b"
    ]
   ]
  }
 ]
});
