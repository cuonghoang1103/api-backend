# Java Core chuyên sâu · Mục 0 đến Chương 14

Có 206 đề cho 68 bài, trong đó 145 đề Java và 61 câu trắc nghiệm. Các bài Java có thể nộp trên web hoặc chạy node cham.mjs tại máy. Chương 14 không có bài lab riêng trong khóa nên dự án gắn với bài 14.2.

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
| 8 | 2 | 0 | 0 | 4 | 0 | 1 | 1 | 0 | 5 | 1 | 14 |
| 9 | 1 | 0 | 0 | 4 | 0 | 1 | 1 | 0 | 4 | 1 | 12 |
| 10 | 1 | 0 | 0 | 2 | 0 | 1 | 1 | 0 | 1 | 1 | 7 |
| 11 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 1 | 6 |
| 12 | 1 | 0 | 0 | 3 | 0 | 1 | 1 | 0 | 1 | 1 | 8 |
| 13 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 2 | 2 | 1 | 9 |
| 14 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 1 | 6 |

Ký hiệu trong báo cáo. a là hợp đồng lớp, b sửa mã cũ, c điều tra, d sắp lại mã, e viết kiểm thử, f phiếu công việc, g phỏng vấn.

| Phạm vi | EASY | MEDIUM | HARD |
|---|---:|---:|---:|
| Mục 0–6 trước | 69 | 30 | 34 |
| Mục 0–6 sau | 71 | 44 | 18 |
| Cả bộ | 93 | 85 | 28 |

| Khuôn | a | b | c | d | e | f | g | Góp ý | Lab |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mục 0–6 trước | 34 | 3 | 13 | 4 | 8 | 11 | 3 | 0 | 7 |
| Mục 0–6 sau | 11 | 3 | 26 | 4 | 8 | 11 | 3 | 10 | 7 |
| Cả bộ | 11 | 3 | 43 | 4 | 17 | 19 | 5 | 28 | 15 |

## Phạm vi

Mục 0–6 có 76 bài Java ngoài dự án. Tôi chuyển 23 bài từ hợp đồng lớp sang 13 bài điều tra và 10 bài góp ý mã. Failure at the read site xuống EASY, 8 phút. Closing price lookup xuống MEDIUM, 16 phút vì người học phải lần từ Report qua Schedule để tìm dòng cần sửa trong 65 dòng mã. Bảng độ khó tính cả câu chọn đáp án.

Chương 7–14 có 38 bài học với 73 đề mới, gồm 62 đề Java, 11 câu chọn đáp án và 8 dự án trong số đề Java. Mỗi bài lý thuyết có từ 1 đến 3 bài Java. Nhiều bài chỉ có một đề thực hành, mật độ thấp hơn Chương 2–6. Những bài có nội dung cần cờ riêng của JVM hoặc tính năng thử nghiệm được giới hạn ở phần đọc hoặc thay bằng nội dung chạy được trên JDK 21. Không có bài cần chấm thủ công trong bộ này.

Phần đa luồng dùng chốt hoặc phép đồng bộ có điều kiện. Các bài tạo tối đa 16 tác vụ trên luồng ảo theo dữ liệu đề. Các nhóm luồng cố định mới có tối đa 2 luồng. Giới hạn 128 luồng được rà từ mã và dữ liệu, chưa đo tổng luồng nội bộ của JVM. Mỗi ca có giới hạn 8 giây trên máy chấm, heap tối đa 384 MB. Các bài mới không gọi mạng. Dự án 14.2 chỉ kiểm kho trong bộ nhớ bằng đầu vào có mốc giây. Chưa kiểm TCP, lưu đĩa hay khôi phục sau sự cố.

## Kết quả chạy

Môi trường thử là Node 26.8.1 và OpenJDK 21.0.9. Lệnh chạy tại gốc kho. Bản nộp trên web dùng khuôn `java-vao-ra` với nhiều tệp `src/*.java`. Máy chấm chạy cục bộ bằng cùng mã chấm vào ra. Thư mục tạm được đặt trong cây làm việc. Lệnh chạy tại máy của học viên là `node cham.mjs`.

| Lệnh | Kết quả |
|---|---|
| `node content/codelab/java-core-practice/nguon/_dung.mjs` | Dựng theo từng chương, cuối cùng 206 đề cho 68 bài. Lệnh ghi kết quả bằng `cham.mjs --record` và dùng lại dữ liệu đã có khi mã không đổi. |
| `node scripts/kiem-java-vao-ra.mjs --bo java-core-practice --ghi --song 4` | Mục 0–6 đạt 83/83 bài, 332 ca, 166 ca ẩn, 2 luật, 0 lỗi. Bản trung gian cả bộ đạt 141 bài, 515 ca trước khi thêm 4 bài. |
| `node scripts/kiem-java-vao-ra.mjs --bo java-core-practice --ghi --song 3` | Bản cuối đạt 145/145 bài, 527 ca, 237 ca ẩn, 2 luật. Không có lỗi. Ca chậm nhất 156 ms. Hai mã đầu chỉ trượt nhờ ca ẩn. Tệp `_thu-cong.json` chứa `{}`. Giảm số tiến trình để giữ giới hạn ba tiến trình Java ở phần B. |
| `node scripts/codelab-xuat-de.mjs --track java-core-practice --kho` | Sau khi gắn máy chấm, 133 đề ở phần A và 206 đề ở bản cuối khớp nguồn. |
| `node scripts/codelab-kiem-noi-dung.mjs --track java-core-practice --chi jvc --chi-tiet` | Không phát hiện lỗi trong 61 câu chọn đáp án. Đáp án a/b/c/d lần lượt 15/13/13/20. |
| `node content/codelab/java-core-practice/nguon/_kiem.mjs` | 145 lời giải đạt 527 ca và khớp kết quả khi chạy lại. Cả 145 mã đầu và 145 bản sai biên dịch được và trượt. 61 câu chọn đáp án qua cả hai bộ chấm tĩnh. Loại đúng 183 phương án nhiễu. |
| `node content/codelab/java-core-practice/nguon/_do.mjs` | 3.001 lượt chạy, gồm 527 ca Java và 61 chương trình trắc nghiệm, cộng 19 lượt bổ sung cho từng ca trong 127 ca thuộc 44 đề có từ khóa đa luồng. Mỗi ca nhóm này chạy 20 lần liên tiếp, đầu ra trùng nhau. RSS cao nhất 57.819.136 byte ở JFR event fields. Lượt lâu nhất 0,181328 giây ở Switching task execution. Dùng Python resource và time.monotonic, chỉ tính tiến trình Java, không tính javac. |
| `node --import … --test frontend/src/lib/codelabToc.test.ts` | 20/20 đạt. Dùng bộ phân giải đuôi .ts qua registerHooks của Node vì thiếu tsx. |
| `node --input-type=module` | Đối chiếu 68 bài ngoài quiz và 206 tên đề với 1.734 tệp JSON của các bộ khác. Không thiếu bài, không trùng tên tiếng Anh. Kiểm 15 nhóm mục lục ở cả hai ngôn ngữ với dữ liệu thật. |
| `git diff --check` | Không phát hiện lỗi khoảng trắng trên tệp đã được Git theo dõi. |

Lượt kiểm trước bản cuối phát hiện bài 8.3 thiếu ca ẩn và lời giải sai mẫu ở 13.2 vẫn đạt. Tôi thêm ca giữ khóa khác và thay bản sai bằng cách bỏ kiểm sau khi đổi nhãn. Lượt kiểm cuối qua cả hai bài. Các bản Java gửi cho học viên vẫn có thời hạn 3 giây trong `cham.mjs` và heap 96 MiB. Phép đo riêng dùng giới hạn 8 giây và heap 384 MiB.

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
| 8.5 | Conditional reservation | Góp ý | EASY | 8 | 15 | 17 | 3 |
| 8.5 | Atomic update checks | e | MEDIUM | 18 | 35 | 38 | 3 |
| 8.5 | Reward reservation | f | MEDIUM | 19 | 16 | 17 | 3 |
| 8.6 | Sharded inventory | Lab | HARD | 75 | 44 | 44 | 4 |
| 9.1 | Executor backlog | Góp ý | EASY | 8 | 28 | 30 | 3 |
| 9.1 | Full queue response | c | MEDIUM | 20 | 29 | 34 | 3 |
| 9.2 | Cancelled reminders | Góp ý | EASY | 8 | 21 | 22 | 3 |
| 9.2 | Overlapping partitions | c | MEDIUM | 18 | 22 | 25 | 3 |
| 9.3 | Order failure label | Góp ý | EASY | 8 | 15 | 17 | 3 |
| 9.3 | Two-source estimate | f | MEDIUM | 18 | 17 | 19 | 4 |
| 9.4 | Immediate intake | Góp ý | EASY | 8 | 18 | 18 | 3 |
| 9.4 | Admission limit tests | e | MEDIUM | 18 | 38 | 42 | 3 |
| 9.5 | Previous request identity | c | MEDIUM | 16 | 20 | 26 | 3 |
| 9.5 | Nested request context | c | MEDIUM | 18 | 24 | 29 | 3 |
| 9.6 | One lookup for many callers | Lab | HARD | 75 | 76 | 86 | 3 |
| 10.1 | Opposite transfers | Góp ý | MEDIUM | 17 | 16 | 19 | 3 |
| 10.1 | Failed lock acquisition | c | MEDIUM | 20 | 47 | 58 | 3 |
| 10.2 | Switching task execution | c | MEDIUM | 16 | 15 | 25 | 3 |
| 10.2 | Results in submission order | f | MEDIUM | 20 | 17 | 27 | 3 |
| 10.3 | Duplicate reservation tests | e | MEDIUM | 18 | 35 | 50 | 3 |
| 10.4 | Warehouse exchange | Lab | HARD | 75 | 43 | 56 | 3 |
| 11.1 | Order snapshot | Góp ý | EASY | 8 | 19 | 20 | 3 |
| 11.1 | Two-line shipping labels | f | MEDIUM | 19 | 13 | 17 | 3 |
| 11.2 | Auditing decorator tests | e | MEDIUM | 18 | 36 | 41 | 3 |
| 11.2 | Subscriptions during dispatch | c | MEDIUM | 18 | 26 | 27 | 3 |
| 11.3 | Channel pricing | Lab | HARD | 75 | 49 | 54 | 3 |
| 12.1 | Slow requests in the tail | c | MEDIUM | 18 | 18 | 21 | 3 |
| 12.1 | Percentile boundary tests | e | MEDIUM | 18 | 37 | 44 | 3 |
| 12.2 | JFR event fields | Góp ý | MEDIUM | 14 | 32 | 37 | 3 |
| 12.3 | Application caller in a trace | c | MEDIUM | 17 | 33 | 38 | 3 |
| 12.4 | Closed sessions retaining images | c | EASY | 8 | 20 | 20 | 3 |
| 12.5 | Logging overhead | f | MEDIUM | 18 | 21 | 23 | 3 |
| 12.6 | Fleet latency report | Lab | HARD | 75 | 37 | 54 | 3 |
| 13.1 | IDs from console input | Góp ý | EASY | 8 | 13 | 14 | 3 |
| 13.2 | First appearance order | Góp ý | MEDIUM | 16 | 24 | 24 | 3 |
| 13.2 | Testing keys after relabeling | e | MEDIUM | 18 | 64 | 72 | 3 |
| 13.3 | Failed downloads and permits | c | MEDIUM | 18 | 21 | 27 | 3 |
| 13.3 | Rejection accounting | f | MEDIUM | 20 | 38 | 39 | 3 |
| 13.4 | Token bucket with refill | g | HARD | 30 | 18 | 29 | 3 |
| 13.5 | First repeated sample | g | HARD | 28 | 17 | 23 | 3 |
| 13.6 | Bounded dispatch queue | Lab | HARD | 75 | 68 | 83 | 3 |
| 14.1 | Remaining lifetime | c | MEDIUM | 18 | 15 | 20 | 5 |
| 14.1 | Overflow-safe increments | f | MEDIUM | 18 | 21 | 26 | 4 |
| 14.2 | A stored sentinel value | Góp ý | MEDIUM | 16 | 14 | 18 | 3 |
| 14.2 | In-memory CTCache | Lab | HARD | 75 | 48 | 85 | 4 |
| 14.3 | Evidence for counter updates | e | MEDIUM | 18 | 34 | 37 | 3 |

## Giới hạn kiểm chứng

jcmd -h in trợ giúp. Lần thử jcmd với PID của tiến trình Demo riêng và lệnh VM.version hết hạn 5 giây sau khi in PID. Không dùng dữ liệu giả để thay thế. Đã đọc javap -c java.util.Objects, javap -c java.lang.Integer và đoạn Integer.valueOf trong khóa. Chưa kiểm trực tiếp giao diện hoặc build frontend vì thiếu phụ thuộc. Thời lượng học là ước lượng. Các bài 0–1 có ít đề hơn các chương sau.

## Chỗ trong khóa nên sửa

- `s00-how-to-learn-java-core-in-depth.mjs` dòng 21 và 474 viết `128 == 128` ra false. Hai literal int cho true. Đoạn thực hành dùng hai biến Integer. Mình trích nguyên lớp BayPhongVan, chạy `javac --release 21 BayPhongVan.java` rồi `javap -c BayPhongVan`. Thấy `Integer.valueOf` và `if_acmpne`. `java BayPhongVan` in `Cau 1: 128 == 128  -> false`, còn `java -XX:AutoBoxCacheMax=256 BayPhongVan` in `Cau 1: 128 == 128  -> true`. Nên ghi rõ kiểu và cấu hình, như phần giải thích ở dòng 2846.
- Cùng tệp, dòng 664 viết `BigDecimal("2.0").equals("2.00")`. Ví dụ chạy ở dòng 631 so hai BigDecimal. Nếu so với String thì khác kiểu, nên không minh họa được khác biệt về scale. Nên dùng đúng hai đối tượng như trong mã.
- `s03-collections-from-the-inside.mjs` dòng 1283 và 2712 giải thích rằng số lớn hơn 127 nên mỗi số là một đối tượng riêng. Dòng 1295 thực tế tạo các giá trị khác nhau bằng `1000 + i`. Tính khác nhau của giá trị đủ để tách đối tượng. Mốc 127 chỉ là giới hạn mặc định của bộ nhớ đệm trên máy thử, như phép chạy trên cho thấy.

- `s11-design-patterns-inside-the-jdk.mjs` dòng 108 và 735 mô tả ListN không chứa null là đủ để List.copyOf trả lại cùng đối tượng. Điều kiện ở dòng 60 và 687 kiểm cờ `!c.allowNulls`. Trên JDK 21.0.9, tôi tạo `a = Stream.of("a", "b", "c").toList()` và `b = List.of("a", "b", "c")`. Cả hai đều là `java.util.ImmutableCollections$ListN` và không có phần tử null. Lệnh `java -Djava.io.tmpdir=. content/codelab/java-core-practice/nguon/_ListN.java` in `false` cho `List.copyOf(a) == a` và `true` cho `List.copyOf(b) == b`. Tệp thử đã dọn. Nên nêu rõ điều kiện cờ của bản JDK đang phân tích.

Đã kiểm `javap -c Main` cho bài 1.1 số 1 trên JDK 21.0.9. Lệnh in `5: i2b` và `15: iand`. Phần log G1 trong 1.4 số 6 trích từ `java -Xmx96m -XX:+UseG1GC -Xlog:gc=info:stdout:none -cp out Main`. Số dung lượng tùy lần chạy. Thời gian dừng đã được bỏ khỏi trích đoạn.
