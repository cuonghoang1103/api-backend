# Rà soát slide Java Core chương 8–9

## Sáu chỗ đã sửa ở bài chữ EN và VI

Trích và giải mã riêng các khối HTML của EN và VI, mỗi bản chạy trong một thư mục sạch trên OpenJDK 21.0.9. Ba ví dụ socket chỉ dùng loopback. Số đo cũ là mẫu tham khảo, thời gian, tên luồng và số lần ghi phụ thuộc lần chạy.

| Bài | Trước → sau | Lệnh đã chạy và đối chiếu |
|---|---|---|
| 5.3 · 04–06 | Thiếu phần chạy → thêm đo và dọn tệp, vòng chọn và máy khách, AIO đọc ghi từng phần và thử BIO | `java -Djava.io.tmpdir=. 04-zero-copy-transferto.java`, `java -Djava.io.tmpdir=. 05-selector-echo-server.java`, `java -Djava.io.tmpdir=. 06-bio-nio-aio-so-sanh.java` → 33 554 432 B, 20/20 khách, 21 lệnh, bật/tắt OP_WRITE 1/1, HELLO_AIO 9 B, WAL 40 B. BIO tuần tự và luồng ảo lần lượt 1767/123 ms (EN), 1754/91 ms (VI). |
| 5.3 · transferTo | Thoát sớm hoặc quay mãi → đủ byte mới xong, phân biệt EOF sớm với chưa tiến thêm, báo lỗi ở đích chặn và giải thích khi cần đợi OP_WRITE | `java -Djava.io.tmpdir=. 04-zero-copy-transferto.java` → Files.mismatch trả -1, hai lượt TCP đều khop=true. Kiểm thêm bằng `java Zero.java` trong thư mục tạm. Trích nguyên hai vòng lặp, dùng kênh đích trả 0 và tệp bị thu về 0 byte sau khi lấy kích thước. Cả hai vòng báo No progress và Unexpected EOF đúng từng nhánh. |
| 5.3 · Selector | Gộp hai tập khoá và giả định register luôn bị chặn → keys() an toàn đa luồng, tập được chọn và tập đã huỷ thì không, nêu hiệu lực ở lượt chọn sau | `java -Djava.io.tmpdir=. 05-selector-echo-server.java` → một luồng duyệt selectedKeys(), wakeup() khi các khách hoàn tất. Đây là minh hoạ, không phải phép chứng minh an toàn luồng. |
| 7.1 | Mọi lớp đều mang dấu preview → chỉ lớp phụ thuộc preview | `javac --enable-preview --release 21 Plain.java Preview.java`, `javap -v Plain.class Preview.class` → lớp trống 65.0, lớp có trường StructuredTaskScope<?> 65.65535. |
| 7.2 | Chỉ có khai báo và Main → đủ năm lớp/giao diện và bước đóng gói | `javac -d out-mods --module-source-path mods $(find mods -name '*.java')` → `java --module-path out-mods --module ct.cache.cli/ct.cache.cli.Main` → `javap -v out-mods/ct.cache.memory/module-info.class` → `jar --create` cho từng module → `jdeps --module-path mlib` với -s và --print-module-deps → `jlink` theo mục 5 → `./jlink-ctcache/bin/ctcache`, `./jlink-ctcache/bin/java --list-modules`. Hai lần đều thấy InMemoryStore, active-jwt, version=1, chặn đọc secret, lớp khởi động có 48 rồi 5 mô-đun. `./jlink-ctcache/bin/java --describe-module java.naming` báo java.naming not found như bài. |
| 7.3 | Thiếu Main và biến thể 17 → đủ nguồn trong 05-mrjar | `javac --release` 8, 17, 21 → `jar --create` với --release 17 và 21 → `jar tf`, `unzip -p`, `java -jar build/demo5/ct-codec-mr.jar`, `javap -v` ba lớp → 52/61/65, chọn versions/21, 435443616368652d7632. `jdeps` thiếu --multi-release báo lỗi như bài, `jdeps --multi-release 17 -v` và `jdeps --multi-release 21 -v` đều thấy HexFormat. Trên cùng JDK 21, chạy thêm `java -Djdk.util.jar.version=17 -jar` và `java -Djdk.util.jar.enableMultiRelease=false -jar` với cùng JAR, hai nhánh 17 và base in cùng mã hex. |

Các lệnh trên dùng mã trích từ hai bản bài chữ, trừ hai lớp đối chứng preview và bộ thử trả 0 tạo riêng khi kiểm tra. Với 7.2, đã kiểm chuỗi CTCache từ mã nguồn tới ảnh chạy, cả bước đóng gói ba JAR trong bài, `jdeps --jdk-internals` sau khi dịch 04b và ảnh tối thiểu `jlink --add-modules java.base,java.logging`. Với 7.3, đã kiểm chuỗi MR-JAR ở mục 5. Không dùng các ví dụ riêng như split package và JAR legacy làm đầu vào cho CTCache.

## Đối chiếu slide với từng mục h3 kỹ thuật

196 trang, 196 đoạn EN và 196 đoạn VI. Các cột đánh số theo mục h3, mỗi ô là số trang tính từ bìa. Dấu gạch ngang nghĩa là bài chữ không có mục mang số này. Không bỏ mục kỹ thuật nào. Số kiểu hình không tính bìa, bảng tra, cửa sổ lệnh, câu đoán, phỏng vấn hay thực hành. Một hình tô lần lượt bốn hàng chỉ tính một lần.

| Bài | Trang | Kiểu hình | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Thực hành |
|---|---:|---:|---|---|---|---|---|---|---|---|---|---|---|
| 8.1 | 20 | 8 | 2 | 2–4, 6 | 4–5 | 12–14 | 7–11, 15 | 16 | 17 | 18 | 18–19 | 19 | 20 |
| 8.2 | 19 | 8 | 4 | 2–3 | 5–6 | 4, 7–12 | 13–14 | 15 | 16 | 17 | 17 | 18 | 19 |
| 8.3 | 19 | 8 | 2 | 2–3 | 4–6 | 7–11 | 12–14 | 15 | 16 | 17 | 17 | 18 | 19 |
| 8.4 | 18 | 8 | — | 2–5 | 6–9 | 10–12 | 13 | 14 | 15 | 16 | 16 | 17 | 18 |
| 8.5 | 19 | 8 | — | 2 | 3–5 | 6–12 | 13–15 | 16 | 6–10, 17 | 17 | 17 | 18 | 19 |
| 9.1 | 20 | 9 | — | 2–4 | 5–11 | 12–14 | 15 | 16, 20 | 17–18 | 18 | 19 | — | 20 |
| 9.2 | 19 | 9 | — | 2–6 | 7–8 | 9 | 10 | 11–13 | 14–16 | 17 | 17 | 18 | 19 |
| 9.3 | 21 | 8 | — | 2–5 | 6–8 | 9 | 10–12 | 13 | 14–18 | 19 | 18–19 | 20 | 21 |
| 9.4 | 20 | 8 | — | 2–3 | 4–9 | 10–11 | 12–13 | 14 | 15–17 | 18 | 18 | 19 | 20 |
| 9.5 | 21 | 8 | — | 2–4 | 5–11 | 12–14 | 15 | 16–17 | 18 | 19 | 19 | 20 | 21 |

## Những chỗ cần đối chiếu trong bài chữ

Giữ nguyên `s08` và `s09`. Các đối chứng dưới đây chạy cục bộ trên OpenJDK 21.0.9.

- **8.1, s08 dòng 978 và 1964**. Câu tổng kết khẳng định JVM tắt ngay và daemon không chạy finally. Hết luồng thường bắt đầu quá trình tắt. Trong phép thử, một shutdown hook mở chốt rồi đợi daemon kết thúc. `java .qa/Evidence.java` in lần lượt `shutdown hook` và `daemon finally`. Điểm quan trọng là không có bảo đảm daemon kịp dọn dẹp. Trang 16 dùng cách diễn đạt này.
- **9.3, s09 dòng 2570 và 3039**. Chỉ định executor đảm bảo chuyển việc cho executor đó, nhưng việc đổi luồng phụ thuộc cách nó chạy. Thử `CompletableFuture.completedFuture("ok").thenApplyAsync(v -> here == Thread.currentThread(), Runnable::run).join()` với `here` là luồng hiện tại cho kết quả true. Trang 7 chỉ kết luận về pool B của lần đo.
- **9.4, s09 dòng 3481, 3535, 4202 và 4256**. Bài ghi CountDownLatch kế thừa trực tiếp AQS. `javap -p java.util.concurrent.CountDownLatch 'java.util.concurrent.CountDownLatch$Sync'` cho thấy latch giữ trường sync. Chính lớp Sync bên trong kế thừa AbstractQueuedSynchronizer, khớp đoạn mã ở dòng 3459 và 4180.

## Kiểm tra tại máy

- Node v26.8.1. `node --check` đạt trên 33 tệp MJS mới hoặc đã sửa. Nạp lại 176 trang chương 5–7 và 196 trang chương 8–9. Mỗi bài mới có 18–21 trang, tiêu đề và thứ tự khớp cả hai lời giảng. Mỗi câu đoán có ba phương án và lời giải kế tiếp. Đối chiếu lệnh và đoạn kết quả hiển thị với chuỗi trong bài chữ, không chạy lại các phép đo chương 8–9.
- Đo chữ và giao nhau bằng `beRong`. Nội dung mỗi slide có 25–45 từ tiếng Anh, không tính khung điều hướng và dấu câu đứng riêng. Chữ nhỏ nhất 38 px, tiêu đề và kết luận từ 44 px. Lời Việt 60–75 từ. Dựng bằng Sharp ở 1920 × 1080, xem từng trang trên bảng ảnh và xem lại các trang đã chỉnh. Chưa đối chiếu bằng Chrome.
- `node --test scripts/kiem-slide.test.mjs` trước và sau đều 4/5. Ca kiểm ảnh toàn kho dừng khi nạp FER202 do thiếu `content/academy/fer202/noiSpring-ma.mjs`. Ca đối chiếu tiêu đề đạt. `git diff --check` đạt. Không thay đổi test, khuôn chung hoặc chỉ mục giảng, chưa tải ảnh lên CDN.
