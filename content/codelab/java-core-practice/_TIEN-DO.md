# Java Core chuyên sâu · Mục 0 đến Chương 14

Có 216 đề cho 68 bài, trong đó 155 đề Java và 61 câu trắc nghiệm. Các bài Java có thể nộp trên web hoặc chạy node cham.mjs tại máy. Chương 14 không có bài lab riêng trong khóa nên dự án gắn với bài 14.2.

## Phân bố

| Chương | Chọn | a | b | c | d | e | f | g | Góp ý | Lab | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 6 | 2 | 0 | 2 | 0 | 1 | 1 | 0 | 0 | 1 | 13 |
| 1 | 11 | 3 | 0 | 4 | 0 | 1 | 1 | 0 | 1 | 1 | 22 |
| 2 | 6 | 2 | 1 | 3 | 1 | 2 | 1 | 1 | 1 | 1 | 19 |
| 3 | 11 | 2 | 2 | 4 | 1 | 1 | 2 | 2 | 2 | 1 | 28 |
| 4 | 6 | 1 | 0 | 5 | 0 | 1 | 2 | 0 | 3 | 1 | 19 |
| 5 | 6 | 1 | 0 | 6 | 0 | 1 | 3 | 0 | 1 | 1 | 19 |
| 6 | 4 | 0 | 0 | 2 | 2 | 1 | 1 | 0 | 2 | 1 | 13 |
| 7 | 3 | 0 | 0 | 1 | 0 | 2 | 1 | 0 | 3 | 1 | 11 |
| 8 | 2 | 0 | 0 | 6 | 0 | 1 | 1 | 0 | 5 | 1 | 16 |
| 9 | 1 | 0 | 0 | 6 | 0 | 1 | 1 | 0 | 4 | 1 | 14 |
| 10 | 1 | 0 | 0 | 3 | 0 | 1 | 1 | 0 | 1 | 1 | 8 |
| 11 | 1 | 0 | 0 | 2 | 0 | 1 | 1 | 0 | 1 | 1 | 7 |
| 12 | 1 | 0 | 0 | 4 | 0 | 1 | 1 | 0 | 1 | 1 | 9 |
| 13 | 1 | 0 | 0 | 2 | 0 | 1 | 1 | 2 | 2 | 1 | 10 |
| 14 | 1 | 0 | 0 | 3 | 0 | 1 | 1 | 0 | 1 | 1 | 8 |

Ký hiệu trong báo cáo. a là hợp đồng lớp, b sửa mã cũ, c điều tra, d sắp lại mã, e viết kiểm thử, f phiếu công việc, g phỏng vấn.

| Phạm vi | EASY | MEDIUM | HARD |
|---|---:|---:|---:|
| Mục 0–6 trước | 69 | 30 | 34 |
| Mục 0–6 sau | 71 | 44 | 18 |
| Cả bộ | 93 | 85 | 38 |

| Khuôn | a | b | c | d | e | f | g | Góp ý | Lab |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mục 0–6 trước | 34 | 3 | 13 | 4 | 8 | 11 | 3 | 0 | 7 |
| Mục 0–6 sau | 11 | 3 | 26 | 4 | 8 | 11 | 3 | 10 | 7 |
| Cả bộ | 11 | 3 | 53 | 4 | 17 | 19 | 5 | 28 | 15 |

## Phạm vi

Mục 0–6 có 76 bài Java ngoài dự án. Tôi chuyển 23 bài từ hợp đồng lớp sang 13 bài điều tra và 10 bài góp ý mã. Failure at the read site xuống EASY, 8 phút. Closing price lookup xuống MEDIUM, 16 phút vì người học phải lần từ Report qua Schedule để tìm dòng cần sửa trong 65 dòng mã. Bảng độ khó tính cả câu chọn đáp án.

Chương 7–14 có 38 bài học với 83 đề, gồm 72 đề Java, 11 câu chọn đáp án và 8 dự án trong số đề Java. Mỗi bài lý thuyết có từ 1 đến 3 bài Java. Nhiều bài chỉ có một đề thực hành, mật độ thấp hơn Chương 2–6. Những bài có nội dung cần cờ riêng của JVM hoặc tính năng thử nghiệm được giới hạn ở phần đọc hoặc thay bằng nội dung chạy được trên JDK 21. Không có bài cần chấm thủ công trong bộ này.

Phần đa luồng dùng chốt hoặc phép đồng bộ có điều kiện. Các bài tạo tối đa 16 tác vụ trên luồng ảo theo dữ liệu đề. Các nhóm luồng cố định mới có tối đa 2 luồng. Giới hạn 128 luồng được rà từ mã và dữ liệu, chưa đo tổng luồng nội bộ của JVM. Mỗi ca có giới hạn 8 giây trên máy chấm, heap tối đa 384 MB. Các bài mới không gọi mạng. Dự án 14.2 chỉ kiểm kho trong bộ nhớ bằng đầu vào có mốc giây. Chưa kiểm TCP, lưu đĩa hay khôi phục sau sự cố.

## Lời giải và góp ý mã

Đếm từ theo khoảng trắng sau khi bỏ thẻ HTML và khối mã pre. Tính cả tiêu đề, mã ngắn trong câu và phần phỏng vấn. Số giữa là trung vị. Cột trước lấy từ 145 bài Java trên nhánh lúc bắt đầu.

| Phạm vi | Việt thấp | Việt giữa | Việt cao | Anh thấp | Anh giữa | Anh cao |
|---|---:|---:|---:|---:|---:|---:|
| 145 bài trước | 46 | 64 | 307 | 34 | 53 | 266 |
| 145 bài sau | 156 | 210 | 299 | 150 | 163 | 273 |
| 155 bài sau | 156 | 210 | 299 | 150 | 162 | 273 |

Tất cả 28 bài góp ý mã có tình huống riêng, lập luận của người viết và mẫu phản hồi. Học viên nộp mã Java đã sửa. Bộ sinh kiểm số từ từng ngôn ngữ khi xuất. Dữ liệu giải thích nằm trong `nguon/_dien-giai.mjs`, phần dựng HTML nằm trong `nguon/_giai-thich.mjs`.

## Mười bài HARD mới

Các bài có ba ca mỗi bài. Mã đầu và lời giải có 81–105 dòng Java. Bản đầu được chạy thật để ghi triệu chứng. Bài chuyển tiền phát hiện vòng chờ qua hai kế hoạch lấy khóa, rồi chạy hai giao dịch thật sau khi sửa. Bài hàng in lấy trực tiếp trạng thái và khung gọi từ ThreadMXBean.dumpAllThreads. Dữ liệu bài nằm trong `nguon/_su-co.mjs`.

| Bài | Tên | Tình huống | Tệp | Đầu | Giải | Ca |
|---|---|---|---:|---:|---:|---:|
| 8.4 | Cancelled export cleanup | Ngắt khi đang giữ giấy phép | 4 | 83 | 85 | 3 |
| 8.5 | Lost debit under contention | Hai lần trừ trên số dư cũ | 4 | 82 | 86 | 3 |
| 9.1 | Starved order workers | Tác vụ cha giữ hết luồng | 4 | 82 | 82 | 3 |
| 9.3 | Out-of-order refreshes | Phiên bản cũ về sau | 5 | 81 | 89 | 3 |
| 10.1 | Crossed transfers | Vòng chờ giữa hai tài khoản | 4 | 86 | 86 | 3 |
| 11.2 | Listener retention after logout | Hủy đúng hàm đã đăng ký | 4 | 82 | 82 | 3 |
| 12.3 | Print queue lock convoy | Dấu vết luồng chờ monitor | 4 | 105 | 103 | 3 |
| 13.3 | Lost acknowledgement and duplicate orders | Gửi lại khi mất xác nhận | 5 | 87 | 91 | 3 |
| 14.2 | Stale catalog after an update | Cập nhật giá trong bộ đệm | 5 | 83 | 86 | 3 |
| 14.3 | Consistent snapshot under updates | Chụp giá và tổng cùng lúc | 4 | 82 | 82 | 3 |

## Kết quả chạy

Môi trường thử là Node 26.8.1 và OpenJDK 21.0.9. Lệnh chạy tại gốc kho. Bản nộp trên web dùng khuôn `java-vao-ra` với nhiều tệp `src/*.java`. Máy chấm chạy cục bộ bằng cùng mã chấm vào ra. Thư mục tạm được đặt trong cây làm việc. Lệnh chạy tại máy của học viên là `node cham.mjs`.

| Lệnh | Kết quả |
|---|---|
| `node content/codelab/java-core-practice/nguon/_dung.mjs` | Xuất 216 đề thuộc 68 bài học. Ghi đầu ra thực tế cho 10 bài mới cùng kết quả của mã đầu. |
| `node scripts/kiem-java-vao-ra.mjs --bo java-core-practice --ghi --song 3` | 155/155 bài Java đạt 557 ca, gồm 247 ca ẩn và 2 luật kiểm mã. Không có bài thủ công hoặc lỗi. Ca chậm nhất 151 ms. Hai mã đầu chỉ bị loại nhờ ca ẩn. |
| `node scripts/codelab-xuat-de.mjs --track java-core-practice --kho` | 216 đề sạch sau khi xuất lại từ nguồn. |
| `node scripts/codelab-kiem-noi-dung.mjs --track java-core-practice --chi jvc --chi-tiet` | 61 câu chọn đáp án không có lỗi máy phát hiện được. Phân bố a/b/c/d là 15/13/13/20. |
| `node content/codelab/java-core-practice/nguon/_kiem.mjs` | 155 lời giải qua 557 ca và khớp ở lượt chạy lại. 155 mã khởi đầu và 155 bản sai đều biên dịch rồi trượt. Cả hai bộ chấm tĩnh công nhận 61 câu đúng và loại 183 phương án nhiễu. |
| `node content/codelab/java-core-practice/nguon/_do.mjs` | 3.430 lượt chạy. Tất cả 148 ca thuộc 51 đề có dấu hiệu dùng đa luồng được chạy 20 lần liên tiếp, đầu ra khớp. Thời gian cao nhất 0,287581 giây ở Sharded inventory. RSS cao nhất 57.098.240 byte ở JFR event fields. Đo bằng Python resource và time.monotonic, chỉ tính tiến trình Java. |
| `node --input-type=module` | Đối chiếu 155 bài với bản sinh trước khi sửa lời giải. Dữ liệu vào, đầu ra mẫu và dạng chấm khớp. Sáu bài mới có thêm kiểm tra dữ liệu và trạng thái. Kiểm độ dài hai ngôn ngữ và xác nhận đủ 28 mẫu phản hồi. |
| `node content/codelab/java-core-practice/nguon/_kiem.mjs jvc-8-4- jvc-9-1- jvc-9-3- jvc-13-3- jvc-14-2- jvc-14-3-` | Chạy lại sáu bài học sau khi bổ sung kiểm tra. 17 bài Java đạt 53 ca, 17 bản đầu và 17 bản sai đều biên dịch rồi trượt. Hai câu trắc nghiệm đạt. |
| `git diff --check` | Đạt. |

Các bản Java gửi cho học viên vẫn có thời hạn 3 giây trong `cham.mjs` và heap 96 MiB. Phép đo riêng dùng giới hạn 8 giây và heap 384 MiB. Chưa kiểm nộp bài qua giao diện web, triển khai máy chấm trên máy chủ hoặc tổng số luồng nội bộ JVM. Chưa có đánh giá độc lập về chất lượng tiếng Anh hay thời gian học thực tế.

## Các điểm cần duyệt

1. **0.9 · Class resource path** chủ yếu luyện tìm tài nguyên lớp. Học viên chỉ xem phần trợ giúp jcmd, chưa chẩn đoán JVM sống.
2. **1.4 · Reference queue cleanup** chủ động đưa tham chiếu vào hàng đợi. Ca kiểm chứng cách dọn hàng, chưa quan sát được quá trình GC.
3. **4.1 · Failure at the read site** chỉ có một phần tử sai kiểu. Bài phù hợp để đọc dấu vết lỗi đầu tiên, chưa có dữ liệu trộn nhiều kiểu.
4. **7.4 · Migration inventory** gom lớp theo module khi chạy trên classpath. Bài chưa phân tích module-info.java hay phụ thuộc bắc cầu.
5. **8.3 · Monitor ownership** phân biệt khóa đúng, khóa khác và ngoài vùng đồng bộ. Hàm sửa chỉ cần một lời gọi Thread.holdsLock.
6. **10.1 · Opposite transfers** kiểm thứ tự lấy khóa bằng mảng. Bài lab 10.4 mới thực hiện giao dịch trên hai luồng.
7. **12.2 · JFR event fields** đọc siêu dữ liệu thật, nhưng chưa mở bản ghi hoặc phân tích điểm nóng trong JMC.
8. **12.4 · Closed sessions retaining images** kiểm liên kết còn trong bản đồ. Bài chưa cho người học đọc cây đối tượng giữ bộ nhớ trong tệp heap dump.

## Kích thước mã

Số dòng tính mọi tệp Java, gồm dòng trống. Bỏ máy chấm và dữ liệu.

| Bài | Tên | Khuôn | Độ khó | Phút | Đầu | Giải | Ca |
|---|---|---|---|---:|---:|---:|---:|
| 0.8 | Service runtime | c | EASY | 8 | 13 | 15 | 4 |
| 0.8 | Runtime type display | f | MEDIUM | 15 | 19 | 20 | 4 |
| 0.9 | Class resource path | a | EASY | 8 | 20 | 22 | 3 |
| 0.9 | Arithmetic in javap | c | MEDIUM | 18 | 13 | 13 | 4 |
| 0.1 | Nullable labels | a | EASY | 8 | 15 | 17 | 4 |
| 0.1 | Division contract checks | e | MEDIUM | 18 | 34 | 36 | 4 |
| 0.2 | Class inventory | Lab | HARD | 65 | 46 | 51 | 4 |
| 1.1 | Parameter offsets | Góp ý | EASY | 8 | 21 | 21 | 4 |
| 1.1 | Early method selection | c | MEDIUM | 20 | 22 | 23 | 4 |
| 1.2 | Defining loaders | c | EASY | 8 | 18 | 21 | 3 |
| 1.2 | Startup discovery | f | MEDIUM | 20 | 35 | 35 | 4 |
| 1.3 | Active frames | a | EASY | 8 | 13 | 15 | 4 |
| 1.3 | Reusable buffer snapshot | c | MEDIUM | 16 | 20 | 22 | 4 |
| 1.4 | Reference queue cleanup | a | EASY | 8 | 21 | 25 | 4 |
| 1.4 | Bounded draining | e | MEDIUM | 18 | 38 | 46 | 4 |
| 1.5 | Benchmark result consumption | a | EASY | 8 | 18 | 22 | 4 |
| 1.5 | Constants in a benchmark | c | MEDIUM | 20 | 13 | 14 | 4 |
| 1.6 | Plugin class probe | Lab | HARD | 70 | 30 | 35 | 4 |
| 2.1 | Absent readings | c | EASY | 8 | 22 | 22 | 4 |
| 2.1 | Rate limiter balance | a | MEDIUM | 18 | 40 | 42 | 4 |
| 2.1 | Missing scores | e | MEDIUM | 20 | 40 | 49 | 4 |
| 2.1 | Negative storage totals | c | MEDIUM | 16 | 28 | 28 | 4 |
| 2.2 | Message size | c | EASY | 8 | 15 | 17 | 4 |
| 2.2 | Export labels | f | MEDIUM | 18 | 25 | 28 | 4 |
| 2.2 | Dots in a mail template | b | MEDIUM | 20 | 64 | 64 | 4 |
| 2.2 | Message preview | g | HARD | 35 | 14 | 22 | 5 |
| 2.3 | Two stamp copies | Góp ý | EASY | 8 | 15 | 19 | 4 |
| 2.3 | Quote keys | a | HARD | 25 | 41 | 43 | 4 |
| 2.3 | Sealed dispatch | d | MEDIUM | 18 | 40 | 40 | 4 |
| 2.3 | Identity audit | e | MEDIUM | 20 | 41 | 47 | 4 |
| 2.4 | Quotes by source | Lab | HARD | 85 | 65 | 71 | 4 |
| 3.1 | Next scan | c | EASY | 8 | 20 | 22 | 4 |
| 3.1 | Missing dispatch rows | b | HARD | 25 | 66 | 66 | 5 |
| 3.1 | Shift handoff | d | MEDIUM | 20 | 41 | 40 | 4 |
| 3.1 | Undo a review pass | f | MEDIUM | 19 | 42 | 42 | 4 |
| 3.2 | Pending entries | Góp ý | EASY | 8 | 19 | 21 | 4 |
| 3.2 | Search tag index | a | MEDIUM | 20 | 37 | 40 | 4 |
| 3.2 | Expensive key lookups | c | HARD | 24 | 42 | 42 | 4 |
| 3.2 | Query memoization | g | HARD | 35 | 30 | 30 | 4 |
| 3.3 | Next arrival | c | EASY | 8 | 19 | 20 | 4 |
| 3.3 | Translation cache | a | HARD | 26 | 39 | 39 | 4 |
| 3.3 | Closing price lookup | b | MEDIUM | 16 | 65 | 65 | 4 |
| 3.3 | Range export | f | MEDIUM | 14 | 33 | 33 | 4 |
| 3.4 | First retry | Góp ý | EASY | 8 | 18 | 18 | 4 |
| 3.4 | Double claim | c | HARD | 35 | 48 | 47 | 4 |
| 3.4 | Reload defects | e | MEDIUM | 20 | 36 | 46 | 4 |
| 3.4 | Stale reservation cleanup | g | HARD | 35 | 35 | 35 | 4 |
| 3.5 | Document store with a cache | Lab | HARD | 100 | 98 | 115 | 5 |
| 4.1 | Runtime type check | Góp ý | EASY | 8 | 16 | 17 | 4 |
| 4.1 | Mixed input | c | MEDIUM | 17 | 21 | 23 | 4 |
| 4.1 | Failure at the read site | c | EASY | 8 | 14 | 16 | 4 |
| 4.1 | Element type contract | e | MEDIUM | 18 | 34 | 39 | 4 |
| 4.2 | Public columns | Góp ý | EASY | 8 | 27 | 27 | 4 |
| 4.2 | Configurable transformation | a | MEDIUM | 16 | 24 | 26 | 4 |
| 4.2 | Call-site signature mismatch | c | MEDIUM | 18 | 25 | 26 | 4 |
| 4.2 | Ordered export schema | f | MEDIUM | 15 | 24 | 27 | 4 |
| 4.3 | Operation names | Góp ý | EASY | 8 | 37 | 39 | 3 |
| 4.3 | Counting proxy | c | MEDIUM | 19 | 40 | 44 | 4 |
| 4.3 | Exceptions across a proxy | c | HARD | 25 | 45 | 51 | 4 |
| 4.3 | Selective audit | f | MEDIUM | 18 | 39 | 42 | 4 |
| 4.4 | Service audit board | Lab | HARD | 85 | 67 | 73 | 4 |
| 5.1 | Root cause | c | EASY | 8 | 16 | 19 | 4 |
| 5.1 | Orders becoming zero | c | MEDIUM | 12 | 21 | 18 | 4 |
| 5.1 | Background task failures | f | MEDIUM | 19 | 23 | 28 | 4 |
| 5.1 | Resource closure tests | e | MEDIUM | 18 | 57 | 63 | 4 |
| 5.2 | First file line | c | EASY | 8 | 19 | 21 | 4 |
| 5.2 | Nonblank line count | a | MEDIUM | 16 | 18 | 25 | 4 |
| 5.2 | Appending daily records | f | MEDIUM | 15 | 23 | 25 | 4 |
| 5.2 | Encoding mismatch | c | MEDIUM | 16 | 19 | 20 | 4 |
| 5.3 | Packet preview | Góp ý | EASY | 8 | 16 | 18 | 4 |
| 5.3 | Missing packet header | c | EASY | 8 | 15 | 17 | 4 |
| 5.3 | Reversed header bytes | c | MEDIUM | 16 | 14 | 16 | 4 |
| 5.3 | Complete frame count | f | HARD | 25 | 16 | 27 | 4 |
| 5.4 | Packet journal | Lab | HARD | 85 | 44 | 55 | 4 |
| 6.1 | Order surcharge | Góp ý | EASY | 8 | 15 | 17 | 4 |
| 6.1 | Alert thresholds | c | MEDIUM | 15 | 16 | 16 | 4 |
| 6.1 | Stale task configuration | c | MEDIUM | 19 | 20 | 19 | 4 |
| 6.1 | Deferred function tests | e | MEDIUM | 18 | 38 | 42 | 4 |
| 6.2 | Approved score total | Góp ý | EASY | 8 | 15 | 18 | 4 |
| 6.2 | Loop to stream | d | MEDIUM | 18 | 20 | 19 | 4 |
| 6.2 | Stream to loop | d | MEDIUM | 20 | 15 | 18 | 4 |
| 6.2 | Batch score collector | f | HARD | 28 | 28 | 39 | 4 |
| 6.3 | Delivery analytics | Lab | HARD | 90 | 55 | 61 | 4 |
| 7.1 | Last journal entry | Góp ý | EASY | 8 | 16 | 18 | 4 |
| 7.1 | Most recent record | f | MEDIUM | 18 | 16 | 18 | 4 |
| 7.2 | Dependency report | Góp ý | EASY | 8 | 18 | 20 | 3 |
| 7.2 | Exports and opens | c | MEDIUM | 19 | 14 | 17 | 3 |
| 7.3 | Migrated export list | Góp ý | EASY | 8 | 15 | 17 | 3 |
| 7.3 | Filter migration checks | e | MEDIUM | 18 | 34 | 36 | 3 |
| 7.3 | Testing a list migration | e | MEDIUM | 18 | 34 | 45 | 3 |
| 7.4 | Migration inventory | Lab | HARD | 75 | 34 | 36 | 4 |
| 8.1 | Late results | Góp ý | EASY | 8 | 17 | 19 | 3 |
| 8.1 | Lost cancellation signal | c | MEDIUM | 18 | 21 | 25 | 3 |
| 8.2 | Mutable snapshot | Góp ý | EASY | 8 | 17 | 19 | 3 |
| 8.2 | Premature publication | c | MEDIUM | 18 | 35 | 35 | 3 |
| 8.3 | Monitor ownership | Góp ý | EASY | 8 | 25 | 25 | 3 |
| 8.3 | Notification outside a lock | c | MEDIUM | 18 | 17 | 19 | 3 |
| 8.4 | Lock depth | Góp ý | EASY | 8 | 17 | 19 | 3 |
| 8.4 | Lock retained after failure | c | MEDIUM | 20 | 18 | 20 | 3 |
| 8.4 | Cancelled export cleanup | c | HARD | 35 | 83 | 85 | 3 |
| 8.5 | Conditional reservation | Góp ý | EASY | 8 | 15 | 17 | 3 |
| 8.5 | Atomic update checks | e | MEDIUM | 18 | 35 | 38 | 3 |
| 8.5 | Reward reservation | f | MEDIUM | 19 | 16 | 17 | 3 |
| 8.5 | Lost debit under contention | c | HARD | 35 | 82 | 86 | 3 |
| 8.6 | Sharded inventory | Lab | HARD | 75 | 44 | 44 | 4 |
| 9.1 | Executor backlog | Góp ý | EASY | 8 | 28 | 30 | 3 |
| 9.1 | Full queue response | c | MEDIUM | 20 | 29 | 34 | 3 |
| 9.1 | Starved order workers | c | HARD | 35 | 82 | 82 | 3 |
| 9.2 | Cancelled reminders | Góp ý | EASY | 8 | 21 | 22 | 3 |
| 9.2 | Overlapping partitions | c | MEDIUM | 18 | 22 | 25 | 3 |
| 9.3 | Order failure label | Góp ý | EASY | 8 | 15 | 17 | 3 |
| 9.3 | Two-source estimate | f | MEDIUM | 18 | 17 | 19 | 4 |
| 9.3 | Out-of-order refreshes | c | HARD | 35 | 81 | 89 | 3 |
| 9.4 | Immediate intake | Góp ý | EASY | 8 | 18 | 18 | 3 |
| 9.4 | Admission limit tests | e | MEDIUM | 18 | 38 | 42 | 3 |
| 9.5 | Previous request identity | c | MEDIUM | 16 | 20 | 26 | 3 |
| 9.5 | Nested request context | c | MEDIUM | 18 | 24 | 29 | 3 |
| 9.6 | One lookup for many callers | Lab | HARD | 75 | 76 | 86 | 3 |
| 10.1 | Opposite transfers | Góp ý | MEDIUM | 17 | 16 | 19 | 3 |
| 10.1 | Failed lock acquisition | c | MEDIUM | 20 | 47 | 58 | 3 |
| 10.1 | Crossed transfers | c | HARD | 35 | 86 | 86 | 3 |
| 10.2 | Switching task execution | c | MEDIUM | 16 | 15 | 25 | 3 |
| 10.2 | Results in submission order | f | MEDIUM | 20 | 17 | 27 | 3 |
| 10.3 | Duplicate reservation tests | e | MEDIUM | 18 | 35 | 50 | 3 |
| 10.4 | Warehouse exchange | Lab | HARD | 75 | 43 | 56 | 3 |
| 11.1 | Order snapshot | Góp ý | EASY | 8 | 19 | 20 | 3 |
| 11.1 | Two-line shipping labels | f | MEDIUM | 19 | 13 | 17 | 3 |
| 11.2 | Auditing decorator tests | e | MEDIUM | 18 | 36 | 41 | 3 |
| 11.2 | Subscriptions during dispatch | c | MEDIUM | 18 | 26 | 27 | 3 |
| 11.2 | Listener retention after logout | c | HARD | 35 | 82 | 82 | 3 |
| 11.3 | Channel pricing | Lab | HARD | 75 | 49 | 54 | 3 |
| 12.1 | Slow requests in the tail | c | MEDIUM | 18 | 18 | 21 | 3 |
| 12.1 | Percentile boundary tests | e | MEDIUM | 18 | 37 | 44 | 3 |
| 12.2 | JFR event fields | Góp ý | MEDIUM | 14 | 32 | 37 | 3 |
| 12.3 | Application caller in a trace | c | MEDIUM | 17 | 33 | 38 | 3 |
| 12.3 | Print queue lock convoy | c | HARD | 35 | 105 | 103 | 3 |
| 12.4 | Closed sessions retaining images | c | EASY | 8 | 20 | 20 | 3 |
| 12.5 | Logging overhead | f | MEDIUM | 18 | 21 | 23 | 3 |
| 12.6 | Fleet latency report | Lab | HARD | 75 | 37 | 54 | 3 |
| 13.1 | IDs from console input | Góp ý | EASY | 8 | 13 | 14 | 3 |
| 13.2 | First appearance order | Góp ý | MEDIUM | 16 | 24 | 24 | 3 |
| 13.2 | Testing keys after relabeling | e | MEDIUM | 18 | 64 | 72 | 3 |
| 13.3 | Failed downloads and permits | c | MEDIUM | 18 | 21 | 27 | 3 |
| 13.3 | Rejection accounting | f | MEDIUM | 20 | 38 | 39 | 3 |
| 13.3 | Lost acknowledgement and duplicate orders | c | HARD | 35 | 87 | 91 | 3 |
| 13.4 | Token bucket with refill | g | HARD | 30 | 18 | 29 | 3 |
| 13.5 | First repeated sample | g | HARD | 28 | 17 | 23 | 3 |
| 13.6 | Bounded dispatch queue | Lab | HARD | 75 | 68 | 83 | 3 |
| 14.1 | Remaining lifetime | c | MEDIUM | 18 | 15 | 20 | 5 |
| 14.1 | Overflow-safe increments | f | MEDIUM | 18 | 21 | 26 | 4 |
| 14.2 | A stored sentinel value | Góp ý | MEDIUM | 16 | 14 | 18 | 3 |
| 14.2 | In-memory CTCache | Lab | HARD | 75 | 48 | 85 | 4 |
| 14.2 | Stale catalog after an update | c | HARD | 35 | 83 | 86 | 3 |
| 14.3 | Evidence for counter updates | e | MEDIUM | 18 | 34 | 37 | 3 |
| 14.3 | Consistent snapshot under updates | c | HARD | 35 | 82 | 82 | 3 |

## Giới hạn kiểm chứng

jcmd -h in trợ giúp. Lần thử jcmd với PID của tiến trình Demo riêng và lệnh VM.version hết hạn 5 giây sau khi in PID. Không dùng dữ liệu giả để thay thế. Đã đọc javap -c java.util.Objects, javap -c java.lang.Integer và đoạn Integer.valueOf trong khóa. Chưa kiểm trực tiếp giao diện hoặc build frontend vì thiếu phụ thuộc. Thời lượng học là ước lượng. Các bài 0–1 có ít đề hơn các chương sau.

## Chỗ trong khóa nên sửa

- `s00-how-to-learn-java-core-in-depth.mjs` dòng 21 và 474 viết `128 == 128` ra false. Hai literal int cho true. Đoạn thực hành dùng hai biến Integer. Mình trích nguyên lớp BayPhongVan, chạy `javac --release 21 BayPhongVan.java` rồi `javap -c BayPhongVan`. Thấy `Integer.valueOf` và `if_acmpne`. `java BayPhongVan` in `Cau 1: 128 == 128  -> false`, còn `java -XX:AutoBoxCacheMax=256 BayPhongVan` in `Cau 1: 128 == 128  -> true`. Nên ghi rõ kiểu và cấu hình, như phần giải thích ở dòng 2846.
- Cùng tệp, dòng 664 viết `BigDecimal("2.0").equals("2.00")`. Ví dụ chạy ở dòng 631 so hai BigDecimal. Nếu so với String thì khác kiểu, nên không minh họa được khác biệt về scale. Nên dùng đúng hai đối tượng như trong mã.
- `s03-collections-from-the-inside.mjs` dòng 1283 và 2712 giải thích rằng số lớn hơn 127 nên mỗi số là một đối tượng riêng. Dòng 1295 thực tế tạo các giá trị khác nhau bằng `1000 + i`. Tính khác nhau của giá trị đủ để tách đối tượng. Mốc 127 chỉ là giới hạn mặc định của bộ nhớ đệm trên máy thử, như phép chạy trên cho thấy.

- `s11-design-patterns-inside-the-jdk.mjs` dòng 108 và 735 mô tả ListN không chứa null là đủ để List.copyOf trả lại cùng đối tượng. Điều kiện ở dòng 60 và 687 kiểm cờ `!c.allowNulls`. Trên JDK 21.0.9, tôi tạo `a = Stream.of("a", "b", "c").toList()` và `b = List.of("a", "b", "c")`. Cả hai đều là `java.util.ImmutableCollections$ListN` và không có phần tử null. Lệnh `java -Djava.io.tmpdir=. content/codelab/java-core-practice/nguon/_ListN.java` in `false` cho `List.copyOf(a) == a` và `true` cho `List.copyOf(b) == b`. Tệp thử đã dọn. Nên nêu rõ điều kiện cờ của bản JDK đang phân tích.

Đã kiểm `javap -c Main` cho bài 1.1 số 1 trên JDK 21.0.9. Lệnh in `5: i2b` và `15: iand`. Phần log G1 trong 1.4 số 6 trích từ `java -Xmx96m -XX:+UseG1GC -Xlog:gc=info:stdout:none -cp out Main`. Số dung lượng tùy lần chạy. Thời gian dừng đã được bỏ khỏi trích đoạn.
