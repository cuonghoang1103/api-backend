# Rà mã chạy Java Core · chương 1–4, 6, 8–12

Đã quét EN và VI của 57 bài, kể cả bài kiểm tra. 12.7 không có khối lệnh thuộc phạm vi. Đơn vị kiểm là một nhóm mã trong một bài. Các lệnh cùng tệp được gộp, kể cả khi thay cờ JVM. Cột tệp ghi tên dùng khi thử, có thể là tên lớp nếu bài không đặt tên tệp.

- **361 nhóm đã thử dịch**, gồm 247 nhóm qua bước dịch đầu và 114 nhóm bị javac từ chối, kể cả đoạn trích và ví dụ cố ý lỗi. Đã gọi java cho 243 nhóm. Bốn nhóm chỉ cần javac hoặc javap. Riêng 4.2 thiếu mô tả mô-đun chính, số qua bước đầu có tính mô-đun model của bài đó.
- **107 tham chiếu khác** chỉ có tham chiếu, lệnh, đoạn minh hoạ hoặc đầu ra. Không tìm thấy nguồn tương ứng trong workspace. Không tính các tệp này là lỗi Java. Tên xuất hiện ở bài thực hành và quiz cũng được giữ để dễ tìm.
- **Sửa trong bài chữ** ở 8.1 về thời điểm bắt đầu tắt JVM, 9.3 về executor và 9.4 về Sync. Bổ sung ba chương trình ở 8.3 cùng nhãn kết quả, sửa số dòng JFR và phân biệt trích đoạn với chương trình riêng ở 8.4–8.7, 9.1–9.7. Các chương khác giữ nguyên.
- **Riêng chương 8 và 9**, chạy được cả 21 ví dụ đủ mã trong bài. 49 khối còn lại được thử dịch như tệp riêng nhưng chỉ là trích đoạn. Không dùng đầu ra của chương trình ngoài để xác nhận một đoạn trích chạy được.

## Cách đọc

Chạy OpenJDK 21.0.9, tối đa 3 tác vụ, tách thư mục trong `.thu/`, giới hạn 60 giây mỗi tiến trình, socket mạng chỉ dùng loopback. Mã EN và VI giống nhau được chạy chung. Trích lệnh, mã và kết quả bằng `node .thu/trich.mjs`. Chạy bằng `python3 -B .thu/chay.py` với các biến thể trong `.thu/ca.txt`. Các lượt bổ sung và cách dựng lại bảng ghi ở `.thu/README.md`.

**Có (a/b)** nghĩa là tìm đủ b dòng của mẫu được đối chiếu trong kết quả, bỏ qua dòng phụ, thứ tự, khoảng trắng, thời gian, địa chỉ, mã luồng và số dòng nguồn. So từng ngôn ngữ và lấy số khớp thấp hơn. **Một phần** giữ nguyên các khác biệt còn lại, gồm số đo, log GC/JIT, kết quả tranh chấp và các phần minh hoạ từ công cụ khác. Đây là so sánh dòng mẫu, không chứng nhận toàn bộ log. **—** nghĩa là không có phép thử tương ứng hoặc chưa đủ dữ liệu để so. Cột chạy cho biết tiến trình hoàn tất, độc lập với độ khớp.

Các lệnh cần nguồn ngoài, script chay.sh, tệp ghi sẵn hoặc môi trường khác không được giả lập thành kết quả đạt. Với 12.3 đã lấy dump mới của chính chương trình. Với 12.2 dùng dữ liệu giả hoàn toàn. Không dùng lệnh shell lấy thẳng từ nội dung bài.

## Lệnh kiểm JVM không cần tệp nguồn

Chạy `python3 -B .thu/flags.py` riêng cho 50 lượt, gồm lệnh lặp và hai biến thể số CPU trong bảng kết quả. 48 lượt thành công. Hai lần thử cùng cờ đã bỏ ở 8.3 đều lỗi đúng như bài.

| Bài | Lệnh hoặc cờ đi kèm java -version | Kết quả kiểm |
|---|---|---|
| 1.2 | `-XX:+PrintFlagsFinal` | Khớp ClassUnloading, MaxMetaspaceSize và MetaspaceSize. |
| 1.3 | `-Xmx`, `-XX:ObjectAlignmentInBytes=16` | UseCompressedOops bật ở 1, 16, 31 GiB, tắt ở 32 và 33 GiB, bật lại ở 60 GiB với căn hàng 16. Kiểu địa chỉ cơ sở phụ thuộc lần chạy. |
| 1.4 | `-XX:+UseG1GC`, `-XX:+UseShenandoahGC` | Cả hai khởi động. G1HeapRegionSize đạt 1, 1, 1, 4, 16 MiB theo năm cỡ heap mẫu. |
| 1.5 | `-XX:ActiveProcessorCount`, ngưỡng JIT | CICompilerCount đạt 2, 2, 3 với 1, 2, 4 CPU. Các ngưỡng Tier3, Tier4 và inline khớp bảng. |
| 2.2 | `-XX:+PrintFlagsFinal` | StringTableSize bằng 65536. |
| 8.3 | `-XX:+UseBiasedLocking` | Unrecognized VM option. EliminateLocks vẫn bật. |
| 10.3 | `-XX:+UnlockDiagnosticVMOptions -XX:+PrintFlagsFinal` | ContendedPaddingWidth bằng 128. |
| 1.5, 2.3, 3.1–3.4, 4.1–4.3, 6.1–6.2, 8.1–8.3, 12.3 | `java -version` | OpenJDK 21.0.9 tại máy kiểm. Bản chụp Linux trong 12.3 có cả 21.0.13. |

## Mã chạy hoặc dịch được (230)

| Bài | Tệp | Dịch | Chạy | Khớp mẫu | Ghi chú |
|---|---|---|---|---|---|
| 1.1 | `Invokes.java` | Có | — | Một phần (21/23) |  |
| 1.1 | `Mau.java` | Có | Có | Một phần (45/46) | Mau in xin chao 14 15. Thiếu Vong trong cùng lệnh. Đã dịch Mau cho 8, 11, 17, 21. |
| 1.3 | `01-bo-cuc.java` | Có | Có | Có (16/16) |  |
| 1.3 | `03-bang-co.java` | Có | Có | Có (28/28) |  |
| 1.3 | `05-tuoi-doi-tuong.java` | Có | Có | Có (12/12) |  |
| 1.3 | `09-escape.java` | Có | Có | Một phần (11/15) |  |
| 1.3 | `10-nmt.java` | Có | Có | Có (15/15) |  |
| 1.3 | `13-histogram.java` | Có | Có | Một phần (5/8) |  |
| 1.3 | `DoSau.java` | Có | Có | Một phần (4/10) | Độ sâu ngăn xếp thay đổi theo JIT. |
| 1.3 | `GuongClass.java` | Có | Có | Có (4/4) |  |
| 1.3 | `Khung.java` | Có | — | Một phần (51/53) |  |
| 1.3 | `MarkWord.java` | Có | Có | Một phần (14/17) |  |
| 1.3 | `SoiKhung.java` | Có | Có | Có (15/15) |  |
| 1.4 | `01-the-he.java` | Có | Có | Một phần (11/29) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `02-chu-ky-g1.java` | Có | Có | Một phần (20/37) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `03-the-nho.java` | Có | Có | Một phần (8/12) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `04-muc-tieu-dung.java` | Có | Có | Một phần (36/68) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `05-humongous.java` | Có | Có | Một phần (10/12) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `06-tham-chieu.java` | Có | Có | Một phần (10/11) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `07-cleaner.java` | Có | Có | Có (9/9) |  |
| 1.4 | `08-finalize.java` | Có | Có | Một phần (21/22) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.4 | `LuongHeThong.java` | Có | Có | Có (7/7) |  |
| 1.4 | `PhanTichLog.java` | Có | Có | Một phần (2/6) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `01-nong-len.java` | Có | Có | Một phần (19/21) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `03-che-do.java` | Có | Có | Có (5/5) |  |
| 1.5 | `04-inline.java` | Có | Có | Một phần (9/12) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `04b-inline-gia.java` | Có | Có | Một phần (4/7) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `05-deopt.java` | Có | Có | Một phần (6/24) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `06-benchmark-bay.java` | Có | Có | Một phần (4/5) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `08-cot.java` | Có | Có | Một phần (10/13) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.5 | `12-method-lon.java` | Có | Có | Một phần (4/19) | Số liệu GC hoặc biên dịch JIT thay đổi. |
| 1.6 | `02-khoi-tao.java` | Có | Có | Có (19/19) |  |
| 1.6 | `04b-phan-tich-log.java` | Có | Có | Một phần (4/9) | Bộ phân tích nhận đúng A, B, C trên log mới. |
| 1.6 | `05-khoi-dong-nong.java` | Có | Có | Một phần (28/39) |  |
| 1.6 | `06-do-ctcache.java` | Có | Có | Có (9/9) |  |
| 1.6 | `DoKhoiDau.java` | Có | Có | Một phần (2/3) |  |
| 1.6 | `FinallyBytecode.java` | Có | Có | Có (33/33) |  |
| 1.6 | `HistogramCTCache.java` | Có | Có | Một phần (2/6) |  |
| 1.6 | `PhanTichKhoiDau.java` | Có | Có | Khác số đo | Đếm được Pause cho cả 3 log mới. Tên và số lần GC khác bản ghi cũ. |
| 1.6 | `ReturnFinally.java` | Có | Có | Có (11/11) |  |
| 1.7 | `Fin.java` | Có | Có | Có (3/3) |  |
| 1.7 | `KhoiTao.java` | Có | Có | Có (4/4) |  |
| 2.1 | `BayBoxing.java` | Có | Có | Có (12/12) |  |
| 2.1 | `CanhBao.java` | Có | Có | Có (5/5) |  |
| 2.1 | `ChiPhiBoxing.java` | Có | Có | Có (7/7) |  |
| 2.1 | `ComparatorTru.java` | Có | Có | Có (4/4) |  |
| 2.1 | `IntegerCacheDemo.java` | Có | Có | Có (27/27) |  |
| 2.1 | `UnboxingNpe.java` | Có | Có | Một phần (23/24) | Thông báo NPE của biến rong phụ thuộc thông tin gỡ lỗi. |
| 2.2 | `02-pool-intern.java` | Có | Có | Có (14/14) |  |
| 2.2 | `04-noi-chuoi.java` | Có | Có | Một phần (47/51) |  |
| 2.2 | `04f-stack.java` | Có | Có | Có (9/9) |  |
| 2.2 | `05-builder-buffer.java` | Có | Có | Một phần (12/14) |  |
| 2.2 | `06-unicode.java` | Có | Có | Có (20/20) |  |
| 2.3 | `01-compare-equals.java` | Có | Có | Có (14/14) |  |
| 2.3 | `02-so-sanh-gan-bang.java` | Có | Có | Có (12/12) |  |
| 2.3 | `03-khoa-doi.java` | Có | Có | Có (26/26) |  |
| 2.3 | `04-pass-by-value.java` | Có | Có | Có (11/11) |  |
| 2.3 | `05-ban-sao-phong-thu.java` | Có | Có | Có (14/14) |  |
| 2.3 | `06-record-nong.java` | Có | Có | Có (11/11) |  |
| 2.3 | `07-this-thoat.java` | Có | Có | Có (6/6) |  |
| 2.3 | `Goc.java` | Có | — | Có (3/3) |  |
| 2.4 | `01-phieu1-so.java` | Có | Có | Có (6/6) |  |
| 2.4 | `02-phieu2-chuoi.java` | Có | Có | Một phần (15/18) |  |
| 2.4 | `03-phieu3-khoa.java` | Có | Có | Có (8/8) |  |
| 2.4 | `04-tien-loi.java` | Có | Có | Có (6/6) |  |
| 2.4 | `06-moc2-kieu.java` | Có | Có | Có (19/19) | Chạy lớp Moc2Kieu sau khi dịch, chạy tệp trực tiếp chọn Khoa và thiếu main. |
| 2.5 | `09-ngoai-quiz.java` | Có | Có | Có (5/5) |  |
| 2.5 | `Diem.java` | Có | Có | Có (4/4) |  |
| 2.5 | `GiaTriThu.java` | Có | Có | Có (3/3) |  |
| 2.5 | `HoChuoi.java` | Có | Có | Có (12/12) |  |
| 2.5 | `HopSo.java` | Có | Có | Có (5/5) |  |
| 2.5 | `KhoaSua.java` | Có | Có | Có (6/6) |  |
| 2.5 | `KhongPhanBiet.java` | Có | Có | Có (7/7) |  |
| 2.5 | `KyTu.java` | Có | Có | Có (6/6) |  |
| 2.5 | `Tien.java` | Có | Có | Có (9/9) |  |
| 3.1 | `02-xoa-giua.java` | Có | Có | Có (18/18) | Phải ghép hai khối mã trước và sau phần giải thích. |
| 3.1 | `03-modcount.java` | Có | Có | Có (19/19) |  |
| 3.1 | `04-cme.java` | Có | Có | Có (14/14) |  |
| 3.1 | `05-da-luong.java` | Có | Có | Một phần (5/12) |  |
| 3.1 | `06-sublist.java` | Có | Có | Có (22/22) |  |
| 3.1 | `07-asList-listOf.java` | Có | Có | Có (44/44) |  |
| 3.1 | `08-arraydeque.java` | Có | Có | Có (30/30) |  |
| 3.1 | `09-bo-nho.java` | Có | Có | Một phần (8/12) |  |
| 3.1 | `ForEachDemo.java` | Có | Có | Có (22/22) |  |
| 3.1 | `RemoveIntDemo.java` | Có | Có | Có (6/6) |  |
| 3.1 | `SequencedDemo.java` | Có | Có | Có (7/7) |  |
| 3.2 | `01-hash-spread.java` | Có | Có | Có (21/21) |  |
| 3.3 | `01-thu-tu.java` | Có | Có | Có (11/11) |  |
| 3.3 | `02-lru.java` | Có | Có | Một phần (16/42) |  |
| 3.4 | `01-check-then-act.java` | Có | Có | Có (3/3) |  |
| 3.4 | `02-nhin-vao-bang.java` | Có | Có | Có (7/7) |  |
| 3.4 | `03-khoa-nut-dau.java` | Có | Có | Một phần (8/20) | Có giá trị phụ thuộc lịch luồng. |
| 3.4 | `04-dem-size.java` | Có | Có | Một phần (6/9) | Có giá trị phụ thuộc lịch luồng. |
| 3.4 | `06-compute-mot-lan.java` | Có | Có | Một phần (3/5) | Có giá trị phụ thuộc lịch luồng. |
| 3.4 | `07-iterator-yeu.java` | Có | Có | Có (11/11) |  |
| 3.4 | `08-copy-on-write.java` | Có | Có | Có (12/12) |  |
| 3.4 | `09-skip-list.java` | Có | Có | Có (13/13) |  |
| 3.4 | `10-vi-sao-cam-null.java` | Có | Có | Một phần (5/7) | Có giá trị phụ thuộc lịch luồng. |
| 3.4 | `13-resize-forwarding.java` | Có | Có | Có (4/4) |  |
| 3.4 | `15-cache-future.java` | Có | Có | Có (4/4) |  |
| 3.5 | `01-phieu1-list.java` | Có | Có | Có (10/10) |  |
| 3.5 | `02-phieu2-hashmap.java` | Có | Có | Có (17/17) |  |
| 3.5 | `03-phieu3-lru.java` | Có | Có | Có (25/25) |  |
| 3.5 | `04-phieu4-chm.java` | Có | Có | Một phần (12/15) |  |
| 3.6 | `01-xoa-trong-vong.java` | Có | Có | Có (3/3) |  |
| 3.6 | `02-ba-list.java` | Có | Có | Có (4/4) |  |
| 3.6 | `03-resize.java` | Có | Có | Có (5/5) |  |
| 3.6 | `04-cay-hoa.java` | Có | Có | Có (4/4) |  |
| 3.6 | `05-lru.java` | Có | Có | Có (5/5) |  |
| 3.6 | `06-heap.java` | Có | Có | Có (4/4) |  |
| 3.6 | `07-kiem-roi-ghi.java` | Có | Có | Có (2/2) |  |
| 3.6 | `08-duyet-va-sua.java` | Có | Có | Có (4/4) |  |
| 4.1 | `01-bridge.java` | Có | Có | Một phần (39/40) |  |
| 4.1 | `02-reifiable.java` | Có | Có | Có (17/17) |  |
| 4.1 | `04-heap-pollution.java` | Có | Có | Một phần (21/24) |  |
| 4.1 | `05-can-de-quy.java` | Có | Có | Có (11/11) |  |
| 4.1 | `06-type-token.java` | Có | Có | Một phần (20/33) |  |
| 4.1 | `06b-anon-outer.java` | Có | — | Một phần (5/8) |  |
| 4.1 | `07-nap-chong-tinh.java` | Có | Có | Có (12/12) |  |
| 4.1 | `08-ctcache-key.java` | Có | Có | Có (3/3) |  |
| 4.1 | `09-jdk-mang.java` | Có | Có | Có (6/6) |  |
| 4.1 | `CaCongTy.java` | Có | Có | Có (4/4) |  |
| 4.2 | `01-class-member.java` | Có | Có | Có (22/22) |  |
| 4.2 | `02-set-accessible.java` | Có | Có | Có (17/17) |  |
| 4.2 | `03-chi-phi.java` | Có | Có | Một phần (7/31) |  |
| 4.2 | `04-ben-trong-invoke.java` | Có | Có | Có (13/13) |  |
| 4.2 | `05-methodhandle.java` | Có | Có | Có (13/13) |  |
| 4.2 | `06-varhandle.java` | Có | Có | Một phần (9/10) |  |
| 4.2 | `07-record.java` | Có | Có | Có (17/17) |  |
| 4.2 | `07b-mapper.java` | Có | Có | Có (5/5) |  |
| 4.2 | `08-ctcache-lenh.java` | Có | Có | Có (12/12) |  |
| 4.2 | `09-bay.java` | Có | Có | Có (8/8) |  |
| 4.3 | `01-retention.java` | Có | Có | Một phần (11/20) |  |
| 4.3 | `03-doc-annotation.java` | Có | Có | Có (18/18) |  |
| 4.3 | `04-mini-di.java` | Có | Có | Có (14/14) |  |
| 4.3 | `05-proxy-co-ban.java` | Có | Có | Có (36/36) |  |
| 4.3 | `05b-dump-proxy.java` | Có | Có | Có (45/45) |  |
| 4.3 | `06-mini-tx.java` | Có | Có | Có (48/48) |  |
| 4.3 | `08-ke-thua.java` | Có | Có | Có (18/18) |  |
| 4.4 | `01-phieu1-generics.java` | Có | Có | Có (14/14) |  |
| 4.4 | `02-phieu2-reflection.java` | Có | Có | Có (12/12) |  |
| 4.4 | `03-phieu3-annotation-proxy.java` | Có | Có | Có (20/20) |  |
| 4.5 | `01-bridge-method.java` | Có | Có | Có (5/5) |  |
| 4.5 | `02-varargs-heap.java` | Có | Có | Có (3/3) |  |
| 4.5 | `03-type-token.java` | Có | Có | Có (4/4) |  |
| 4.5 | `04-reflection-module-record.java` | Có | Có | Một phần (6/8) |  |
| 4.5 | `05-method-vs-handle.java` | Có | Có | Có (4/4) |  |
| 4.5 | `06-retention-inherited.java` | Có | Có | Một phần (5/6) |  |
| 4.5 | `07-proxy-self-call.java` | Có | Có | Có (6/6) |  |
| 6.1 | `01-lambda-bytecode.java` | Có | Có | Một phần (41/59) |  |
| 6.1 | `02-bat-bien-va-tai-dung.java` | Có | Có | Một phần (10/14) |  |
| 6.1 | `02b-do-cap-phat.java` | Có | Có | Một phần (1/3) |  |
| 6.1 | `03-bon-loai-method-ref.java` | Có | Có | Một phần (52/72) |  |
| 6.1 | `04-this-va-ro-ri.java` | Có | Có | Có (24/24) |  |
| 6.1 | `05-checked-exception.java` | Có | Có | Có (10/10) |  |
| 6.1 | `06-serializable-lambda.java` | Có | Có | Có (8/8) |  |
| 6.1 | `07-tinh-huong-thuc-te.java` | Có | Có | Có (12/12) |  |
| 6.2 | `01-pipeline-va-co.java` | Có | Có | Có (14/14) |  |
| 6.2 | `02-spliterator-va-dac-tinh.java` | Có | Có | Có (18/18) |  |
| 6.2 | `03-stateful-va-unordered.java` | Có | Có | Một phần (12/14) | Có giá trị phụ thuộc lịch luồng. |
| 6.2 | `04-custom-collector.java` | Có | Có | Một phần (11/12) | Có giá trị phụ thuộc lịch luồng. |
| 6.2 | `05-parallel-spliterator-va-pool.java` | Có | Có | Có (14/14) |  |
| 6.2 | `06-tolist-va-mapmulti.java` | Có | Có | Có (9/9) |  |
| 6.4 | `01-lambda-capture.java` | Có | Có | Có (3/3) |  |
| 6.4 | `02-method-ref-trap.java` | Có | Có | Có (5/5) |  |
| 6.4 | `03-this-and-checked.java` | Có | Có | Có (3/3) |  |
| 6.4 | `04-pipeline-sized-peek.java` | Có | Có | Có (4/4) |  |
| 6.4 | `05-spliterator-flags.java` | Có | Có | Có (3/3) |  |
| 6.4 | `06-custom-collector.java` | Có | Có | Một phần (3/4) |  |
| 6.4 | `07-parallel-commonpool.java` | Có | Có | Có (5/5) |  |
| 6.4 | `08-tolist-mapmulti.java` | Có | Có | Có (4/4) |  |
| 8.1 | `01-sau-trang-thai-jstack.java` | Có | Có | Có (42/42) |  |
| 8.1 | `02-start-vs-run.java` | Có | Có | Có (13/13) |  |
| 8.1 | `03-giao-thuc-interrupt.java` | Có | Có | Có (16/16) |  |
| 8.1 | `04-sleep-wait-yield-join.java` | Có | Có | Có (17/17) |  |
| 8.1 | `05-luong-daemon.java` | Có | Có | Có (7/7) |  |
| 8.1 | `05b-daemon-finally.java` | Có | Có | Có (2/2) |  |
| 8.1 | `06-uncaught-handler.java` | Có | Có | Có (8/8) |  |
| 8.2 | `01-sap-xep-lai-lenh.java` | Có | Có | Đúng cơ chế | Số lần đọc đồng thời hai số 0 thay đổi. Với volatile luôn là 0 trong các lượt thử. |
| 8.2 | `02-happens-before-volatile.java` | Có | Có | Đúng cơ chế | Bản volatile cấp vượt, AtomicInteger cấp đúng 10000. |
| 8.2 | `03-final-field-va-this-escape.java` | Có | Có | Có (9/9) |  |
| 8.2 | `04-dcl-hong-va-sua.java` | Có | Có | Có (48/48) |  |
| 8.2 | `05-holder-va-enum-singleton.java` | Có | Có | Có (12/12) |  |
| 8.3 | `01-bytecode-monitor.java` | Có | Có | Có (57/57) |  |
| 8.3 | `01c-khong-ngat-block.java` | Có | Có | Có (3/3) |  |
| 8.3 | `02-trang-thai-khoa.java` | Có | Có | Có (16/16) |  |
| 8.3 | `03-tai-nhap-va-wait-nhieu-tang.java` | Có | Có | Có (17/17) |  |
| 8.3 | `05-bay-khoa-string-integer.java` | Có | Có | Có (23/23) | Đã thay ba dòng chú thích bằng mã chạy. 3 cảnh báo, bộ đếm đổi khoá 196682, khoá riêng 200000. |
| 8.3 | `06-virtual-thread-pinning-jfr.java` | Có | Có | Có (36/36) | Đã đọc jdk.VirtualThreadPinned. Vị trí sleep trong mã bài là dòng 23. |
| 9.5 | `07-trace-vthread-locals.java` | Có | Có | Có (4/4) |  |
| 10.2 | `01-mount-unmount-carrier-hop.java` | Có | Có | Một phần (8/17) | Có giá trị phụ thuộc lịch luồng. |
| 10.2 | `02-scheduler-fifo-and-nonpreemptive.java` | Có | Có | Một phần (6/9) | Có giá trị phụ thuộc lịch luồng. |
| 10.2 | `03-pinning-clinit-and-jfr.java` | Có | Có | Một phần (26/29) | Có giá trị phụ thuộc lịch luồng. |
| 10.2 | `04-semaphore-bulkhead-failfast.java` | Có | Có | Một phần (2/4) | Có giá trị phụ thuộc lịch luồng. |
| 10.2 | `05-structured-concurrency-preview.java` | Có | Có | Một phần (25/26) | Bản VI có profile=SUCCESS khi inventory lỗi. Trạng thái phụ thuộc thời điểm huỷ. |
| 10.2 | `06-when-vt-does-not-help.java` | Có | Có | Có (7/7) |  |
| 11.3 | `01-phieu1-creational-flyweight-builder-singleton.java` | Có | Có | Một phần (18/19) |  |
| 11.3 | `02-phieu2-decorator-adapter-proxy.java` | Có | Có | Có (12/12) |  |
| 11.3 | `03-phieu3-iterator-strategy-template-flow-command.java` | Có | Có | Một phần (12/13) |  |
| 11.3 | `04-ctcache-moc11.java` | Có | Có | Có (6/6) |  |
| 12.2 | `CustomEventAndStreaming.java` | Có | Có | Có (4/4) |  |
| 12.2 | `JfrThreeBottlenecks.java` | Có | Có | Một phần (2/4) | Giá trị sink thay đổi giữa các luồng. Đã tạo JFR, chưa đối chiếu các bảng jfr view. |
| 12.2 | `SecretLeakDemo.java` | Có | Có | Đúng tác dụng | Dùng hai giá trị giả. JFR ban đầu có cả hai, sau scrub không còn giá trị nào. |
| 12.3 | `04-phan-tich-dump.java` | Có | Có | Một phần (18/22) | Dùng ba bộ dump mới từ chính ví dụ, không có tệp txt gốc. |
| 12.3 | `05-hang-fixed.java` | Có | Có | Có (1/1) |  |
| 12.3 | `12-juc-owner.java` | Có | Có | Có (8/8) | jcmd Thread.print -l thấy report-job giữ khoá mà req-1 đang chờ. |
| 12.3 | `13-key-rule-loop.java` | Có | Có | Có (2/2) |  |
| 12.4 | `01-histogram-leak.java` | Có | Có | Một phần (12/18) |  |
| 12.4 | `02-sawtooth.java` | Có | Có | Có (12/12) |  |
| 12.4 | `05-dump-secrets.java` | Có | Có | Một phần (2/3) |  |
| 12.4 | `06-retained.java` | Có | Có | Có (8/8) |  |
| 12.4 | `ChainLeak.java` | Có | Có | Một phần (25/27) |  |
| 12.5 | `01-cap-phat.java` | Có | Có | Một phần (16/17) |  |
| 12.5 | `02-boxing-dem.java` | Có | Có | Có (3/3) |  |
| 12.5 | `03-noi-chuoi.java` | Có | Có | Một phần (3/5) |  |
| 12.5 | `04-dat-san.java` | Có | Có | Có (10/10) |  |
| 12.5 | `05-regex.java` | Có | Có | Có (7/7) |  |
| 12.5 | `06-exception-dieu-khien.java` | Có | Có | Có (4/4) |  |
| 12.5 | `07-log.java` | Có | Có | Một phần (6/8) |  |
| 12.5 | `08-log-dong-bo.java` | Có | Có | Có (3/3) |  |
| 12.5 | `09-ty-trong.java` | Có | Có | Khác số đo | Tỷ trọng chờ đo được 99,5%, mẫu 99,8%. |
| 12.5 | `12-doc-jfr.java` | Có | Có | Khác số đo | Phân bố mẫu cấp phát trong JFR mới khác mẫu bài. |
| 12.5 | `13-lean-khac-biet.java` | Có | Có | Có (8/8) |  |
| 12.6 | `01-phieu1-baocao.java` | Có | Có | Có (2/2) |  |
| 12.6 | `01b-phieu1-sua.java` | Có | Có | Một phần (2/3) |  |
| 12.6 | `02b-phieu2-sua.java` | Có | Có | Có (2/2) |  |
| 12.6 | `03-phieu3-ro.java` | Có | Có | Một phần (3/6) |  |
| 12.6 | `03b-phieu3-sua.java` | Có | Có | Có (3/3) |  |
| 12.6 | `04-ctcache-moc12.java` | Có | Có | Một phần (8/10) |  |
| 12.6 | `05-bay-shouldcommit.java` | Có | Có | Có (3/3) |  |

## Ca cố ý gây lỗi, kẹt luồng, OOM và kiểm tra chẩn đoán (34)

| Bài | Tệp | Dịch | Chạy | Khớp mẫu | Ghi chú |
|---|---|---|---|---|---|
| 1.2 | `05-deadlock-khoi-tao.java` | Không | — | — | Ví dụ deadlock lúc khởi tạo. Thiếu lớp ngoài và mã khởi động. |
| 1.3 | `HetBoNho.java` | Không | — | — | Chưa tới OOM. Thiếu List, ArrayList, ByteBuffer. |
| 1.5 | `07-khoi-dong.java` | Có | Có và lỗi | — | JAR gồm cả KhoiDong$Don. 4 lệnh đầu chạy, 3 ca CDS dùng thư mục hoặc JAR khác bị từ chối. |
| 1.6 | `03-gc-ba-ca.java` | Có | Có | Một phần (27/34) | A bắt OOM, B và C hoàn tất. |
| 1.7 | `Ncdfe.java` | Có | Có | Có (3/3) |  |
| 2.2 | `01-ben-trong-string.java` | Có | Có và lỗi | — | Không mở java.lang gây InaccessibleObjectException, mở lại chạy được. |
| 3.4 | `05-compute-bay.java` | Có | Có | Có (12/12) |  |
| 3.4 | `14-treo-cho-jstack.java` | Có | Có | Có (14/14) | SIGQUIT của JVM thử xác nhận một deadlock, hai luồng BLOCKED. |
| 4.1 | `03-cam.java` | Không | — | Có (19/19) | javac từ chối đúng dự kiến. |
| 4.1 | `04b-safevarargs-sai.java` | Không | — | Có (5/5) | javac từ chối đúng dự kiến. |
| 4.1 | `05b-can-sai.java` | Không | — | Sai chẩn đoán | Thiếu List và Dog nên javac chưa kiểm được cận Comparable như mẫu. |
| 4.1 | `07b-nap-chong-sai.java` | Không | — | Có (9/9) | javac từ chối đúng dự kiến. |
| 4.3 | `02-target-loi.java` | Không | — | Có (3/3) | javac từ chối đúng dự kiến. |
| 4.3 | `Main.java` | Lỗi rồi đạt | Bản sửa | Có (10/10) | Route + RouteProcessor từ bài. Handlers trùng tuyến bị từ chối, bản sửa sinh RouteTable và Main chạy. |
| 6.1 | `04b-shadow-sai.java` | Không | — | Có (3/3) | javac từ chối đúng dự kiến. |
| 6.1 | `05b-checked-sai.java` | Không | — | Có (3/3) | javac từ chối đúng dự kiến. |
| 8.3 | `03b-nested-jstack.java` | Có | Có | Có (13/13) | Đã bổ sung. Holder đợi inner, vẫn giữ outer. Notifier BLOCKED trên outer. Ngắt holder sau khi chụp. |
| 8.3 | `04-wait-notify-vong-while.java` | Có | Có | Đúng cơ chế | Đã bổ sung main. if ghi nhận 0 hoặc 9 lần thức dậy rỗng. while bằng 0. notify kẹt ở 1/400, notifyAll đạt 400/400. |
| 9.1 | `03-bay-executors-oom.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.3 | `06-deadlock-chet-doi-pool.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.6 | `03-phieu3-completablefuture-va-chet-doi.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.7 | `05-cf-loi-timeout-cancel-chetdoi.java` | — | — | — | Thiếu nguồn. Tên tệp xuất hiện trong ca sự cố. |
| 10.1 | `02-dump-reentrant-deadlock.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.1 | `04-java-livelock-repro.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.1 | `05-unfair-vs-fair-starvation.java` | — | — | — | Thiếu nguồn. Tên tệp xuất hiện trong ca sự cố. |
| 10.1 | `06-nested-pool-starvation.java` | — | — | — | Thiếu nguồn. Tên tệp xuất hiện trong ca sự cố. |
| 10.4 | `01-phieu1-deadlock-livelock-starvation.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.5 | `01-deadlock-jmx-va-diem-mu.java` | — | — | — | Thiếu nguồn. Tên tệp xuất hiện trong ca sự cố. |
| 10.5 | `02-tie-lock-trylock-livelock.java` | — | — | — | Thiếu nguồn. Tên tệp xuất hiện trong ca sự cố. |
| 12.3 | `00-regex-growth.java` | Có | Dừng 60 s | Có (3/3) | Khớp tới n=14 như phần trích. Không hoàn tất vòng lặp tới n=18 trong 60 giây. |
| 12.3 | `01-ctcache-su-co.java` | Có | Chỉ bản ngắn | Một phần (34/38) | cpu, hang, lock 60 chạm giới hạn. Chạy thêm 8, 8, 10 giây, mỗi chế độ lấy ba bản chụp. |
| 12.4 | `03-oom-kinds.java` | Có | Có | Một phần (11/22) | Đã thấy cả heap, array, direct và metaspace. Chương trình tự bắt OOM. |
| 12.4 | `04-oom-twice.java` | Có | Có và lỗi | — | Lần sau báo tệp đã tồn tại. ExitOnOutOfMemoryError thoát mã 3. |
| 12.6 | `02-phieu2-treo.java` | Có | Có | Có (19/19) | Các worker chờ nhau, findDeadlockedThreads trả null. |

## Khối trích, thiếu main hoặc thiếu thành phần đi kèm (102)

| Bài | Tệp | Dịch | Chạy | Khớp mẫu | Ghi chú |
|---|---|---|---|---|---|
| 1.1 | `02-classtool.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 1.1 | `03-minivm.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 1.2 | `01-ba-bo-nap.java` | Không | — | — | Thiếu lớp bao quanh các phương thức. |
| 1.2 | `02-ba-pha.java` | Không | — | — | Khối BaPha kết thúc ở lớp lồng Khac, thiếu phần còn lại. |
| 1.2 | `03-uy-quyen.java` | Không | — | — | Thiếu khai báo doc. |
| 1.2 | `04-hai-loi.java` | Có | Không | — | Chỉ có CauHinh, không có main. |
| 1.2 | `06-ro-ri-loader.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 2.1 | `FloatDemo.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 2.1 | `Ieee754.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 2.1 | `Thu.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 2.1 | `TienBac.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 2.3 | `08-lop-long.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 2.4 | `05-tien-giai.java` | Không | — | — | Thiếu khai báo BigDecimal, List, RoundingMode. |
| 3.1 | `01-tang-suc-chua.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 3.2 | `02-chi-so-mat-na.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.2 | `03-bang-that.java` | Không | — | — | Khối bị cắt trước khi đóng đủ ngoặc. |
| 3.2 | `04-resize-lo-hi.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.2 | `05-treeify.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 3.2 | `06-untreeify.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.2 | `07-khoa-null.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.2 | `09-java7-vong-lap.java` | Không | — | — | Có ký hiệu rút gọn … trong mã. |
| 3.2 | `10-da-luong.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.3 | `03-chuoi-ben-trong.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.3 | `04-lru-da-luong.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.3 | `06-navigable.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.5 | `05b-bangbam.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.5 | `05c-lru.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 3.5 | `06-do-dac.java` | Không | — | — | Khối bị cắt trước khi đóng đủ ngoặc. |
| 4.2 | `Main.java` | Thiếu mô-đun | Có bổ sung | Sau bổ sung | Thiếu src-main/module-info.java. Chỉ chạy được sau khi thêm module app.main { requires app.model; } trong thư mục thử. Đã thử có và không có --add-opens. |
| 4.3 | `07-ghep-di-tx.java` | Không | — | — | Chỉ có Container, thiếu kiểu phụ trợ và import, gồm cả Transactional. |
| 4.4 | `05-ctcache-moc4.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 4.4 | `KiemTraLenhProcessor.java` | Không | — | — | Thiếu định nghĩa LenhCache để dịch bộ xử lý. |
| 4.5 | `TacVu.java` | Không | — | — | Vòng for nằm ngoài phương thức. |
| 6.3 | `01-phieu1-lambda-ro-ri.java` | Không | — | — | Thiếu khai báo Supplier. |
| 6.3 | `02-phieu2-pipeline-spliterator.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 6.3 | `03-phieu3-collector-va-tolist.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 6.3 | `04-phieu4-parallel-commonpool.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 6.3 | `05-ctcache-moc6.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.4 | `01-reentrantlock-tinh-nang.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.4 | `05-aqs-tu-viet-va-kiem-chung.java` | Không | — | — | Thiếu khai báo AbstractQueuedSynchronizer, compareAndSetState, setExclusiveOwnerThread. |
| 8.5 | `01-cas-loop-va-tac-dung-phu.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.5 | `02-aba-va-stamped-reference.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.5 | `03-longadder-striped64-soi.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.5 | `04-varhandle-access-modes.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.5 | `05-treiber-stack-va-onspinwait.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.6 | `01-phieu1-vong-doi-va-tat-gon.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.6 | `02-phieu2-jmm-va-bay-monitor.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.6 | `03-phieu3-lock-aqs-stamped.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.6 | `04-phieu4-atomic-aba-varhandle.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.6 | `05-ctcache-moc8.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `01-vong-doi-interrupt-daemon.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `02-jmm-piggyback-holder.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `03-monitor-nested-valuebased.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `04-reentrantlock-barging-condition.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `05-rwlock-upgrade-stamped.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `06-locksupport-permit-interrupt.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `07-cas-aba-longadder-varhandle.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 8.7 | `08-ctcache-review-traps.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.1 | `01-duong-di-execute.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.1 | `02-bon-chinh-sach-tu-choi.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.1 | `04-dinh-co-cpu-va-io.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.1 | `05-tat-pool-va-worker-chet.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.2 | `01-work-stealing-recursivetask.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.2 | `02-common-pool-va-co-lap.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.2 | `03-managed-blocker-bu-luong.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.2 | `05-exception-dung-lich-cam.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.3 | `01-ghep-viec-apply-compose-combine.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.3 | `04-allof-anyof-bay-fail-fast.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.4 | `01-latch-vs-barrier.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.4 | `02-semaphore-bulkhead-and-traps.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.4 | `03-phaser-and-exchanger.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.4 | `04-abq-vs-lbq-benchmark.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.4 | `05-synchronous-delay-priority-queues.java` | Không | — | — | Thiếu khai báo Delayed, TimeUnit. |
| 9.4 | `06-producer-consumer-poison-pill.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.5 | `01-threadlocal-map-internals.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.5 | `02-pool-leak-and-contamination.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.5 | `03-inheritable-threadlocal-and-propagation.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.5 | `04-mini-mdc-and-structured-logging.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.5 | `05-scopedvalue-preview-jdk21.java` | Không | — | — | Đã bật preview Java 21. Khối ScopedValue vẫn thiếu ngữ cảnh lớp và hàm. |
| 9.5 | `06-threadlocal-million-vthreads.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.6 | `01-phieu1-pool-va-chinh-sach-tu-choi.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.6 | `02-phieu2-forkjoin-va-lich-dinh-ky.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.6 | `04-phieu4-dong-bo-va-context-leak.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 9.6 | `05-ctcache-moc9.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.1 | `01-threadmxbean-blindspots.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.1 | `03-lock-ordering-and-trylock.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.3 | `01-green-test-hides-race.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.3 | `02-start-gate-stress-harness.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.3 | `03-visibility-jit-hoisting.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.3 | `04-false-sharing-contended.java` | Không | — | — | Thiếu khai báo Contended. |
| 10.3 | `05-ctcache-stress-checklist.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.4 | `02-phieu2-virtual-thread-pinning-va-bulkhead.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.4 | `03-phieu3-stress-harness-va-false-sharing.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 10.4 | `04-ctcache-moc10.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 11.1 | `02-builder-jdk-and-ctcache.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 11.1 | `03-flyweight-integer-cache.java` | Không | — | — | Thiếu khai báo Map, ConcurrentHashMap. |
| 11.1 | `04-five-singletons-concurrency.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 11.1 | `05-singleton-attacks-and-classloader.java` | Không | — | — | Thiếu khai báo Serializable, Serial. |
| 12.1 | `01-dce-and-constant-folding.java` | Có | Không | — | Lớp DceAndConstantFolding không có main. |
| 12.2 | `LiveJfrControl.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 12.3 | `06-lock-fixed.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |
| 12.3 | `08-idle-vs-lock.java` | Không | — | — | Đoạn trích thiếu lớp hoặc phương thức bao quanh. |

## Tên tệp chưa có nguồn độc lập để thử (102)

| Bài | Tệp | Dịch | Chạy | Khớp mẫu | Ghi chú |
|---|---|---|---|---|---|
| 1.1 | `04-define.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.1 | `Dispatch.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.1 | `Dung.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 1.1 | `Vong.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.2 | `07-soi-bang-jcmd.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 1.2 | `08-lop-sinh-luc-chay.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 1.2 | `Chao.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 1.2 | `Rieng.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.2 | `Tien.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.5 | `02-cap-do.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.5 | `10-dang-chay.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.5 | `11-intrinsic.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 1.6 | `01-finally.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.1 | `02-integer-cache.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.1 | `10-thuc-hanh-hoa-don.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.1 | `HoaDon.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `03-compact-strings.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `04e-vong-noi.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `07-va-cham-hash.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `09-intern-bo-nho.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `10-stringtable.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `11-bay-noi-chuoi.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.2 | `12-histogram.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.2 | `13-substring.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.3 | `08b-khong-dung-ngoai.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.3 | `09-kiem-hop-dong.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.4 | `07-moc2-do-bo-nho.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 2.4 | `09a-thuc-hanh-record.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 2.4 | `09b-thuc-hanh-loi.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.2 | `12-thu-tu-duyet.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 3.3 | `05-cay-do-den.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `07-dem-so-sanh.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `08-enummap.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `09-identity.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `10-weakhashmap.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 3.3 | `11-priorityqueue.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `12-sequenced.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 3.3 | `13-lru-vs-fifo.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 3.3 | `17-cho-tung-entry.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 3.5 | `05a-kieu.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 3.5 | `07-bo-nho.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 4.2 | `05b-javap-invokeexact.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 4.2 | `10-dung-unsafe.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 4.4 | `06-do-chi-phi-lenh.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 4.4 | `LenhCache.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 4.4 | `LenhDung.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 4.4 | `LenhSai.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.4 | `02-condition-bo-dem-gioi-han.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.4 | `03-readwritelock-nang-cap-ha-cap.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.4 | `04-stampedlock-lac-quan.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.4 | `06-locksupport-va-jstack.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.4 | `06b-locksupport-dump.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 8.7 | `01b-daemon-exit.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.2 | `03b-common-pool-max-spares.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.2 | `04-fixed-rate-vs-fixed-delay.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.3 | `02-luong-nao-chay-callback.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.3 | `03-xu-ly-loi-exceptionally-handle-whencomplete.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.3 | `05-timeout-cancel-khong-ngat.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.6 | `04b-scopedvalue-preview.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 9.7 | `01-tpe-duong-di-va-tu-choi.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `02-forkjoin-workstealing-managedblocker.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `03-scheduled-fixedrate-exception-cancel.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `04-cf-compose-luong-va-2vcpu.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `04b-cf-2vcpu.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `06-dong-bo-latch-barrier-semaphore-phaser.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `07-blockingqueue-va-poison-pill.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `08-threadlocal-scopedvalue-ctcache.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 9.7 | `08b-scopedvalue-preview.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.2 | `04b-hikari-pool-exhaustion.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.2 | `05c-practice4-joinuntil.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.4 | `02c-structured-concurrency-preview.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 10.4 | `04c-ctcache-moc10-structured.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 10.5 | `03-vt-hop-thuoc-tinh-scheduler.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `04-vt-pinning-clinit-va-jfr.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `05-vt-bulkhead.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `05b-structured-preview.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `06-test-xanh-gia-va-stress-gate.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `06b-jit-hoisting.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `07-false-sharing-contended-longadder.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 10.5 | `08-review-ctcache-moc10.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.1 | `01-static-factory-jdk.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `01-decorator-and-adapter-jdk.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `02-dynamic-proxy-ctcache.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `03-iterator-and-strategy-jdk.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `04-template-method-abstractlist-aqs.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `05-observer-flow-backpressure.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.2 | `06-command-runnable-callable.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 11.4 | `01-static-factory-va-builder.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `02-flyweight-va-jep390.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `03-singleton-va-tan-cong.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `04-decorator-va-adapter.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `05-dynamic-proxy-bay.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `06-iterator-va-strategy.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `07-template-flow-command.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 11.4 | `08-ctcache-tich-hop-mau.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
| 12.1 | `02-osr-and-warmup.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.1 | `03-profile-pollution-fork.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.1 | `04-percentiles-and-fanout.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.1 | `05-littles-law-threadpool.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.2 | `JfrOverheadMeasure.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.2 | `MyWorkload.java` | — | — | — | Lệnh gọi tệp ngoài. |
| 12.4 | `07-threadlocal-and-chain.java` | — | — | — | Tham chiếu hoặc lệnh gọi theo tên lớp. |
