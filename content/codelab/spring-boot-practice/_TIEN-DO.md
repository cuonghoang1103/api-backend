## Chương 17, 19, 20 và 21

| Bài | Chọn | Java | SQL | Maven |
|---|---:|---:|---:|---:|
| 17.1 Dockerfile | 2 | 2 | 0 | 0 |
| 17.2 Cấu hình | 2 | 2 | 0 | 0 |
| 17.3 GitHub Actions | 2 | 2 | 0 | 0 |
| 17.4 Compose | 2 | 2 | 0 | 0 |
| 17.5 Lab | 0 | 0 | 0 | 1 |
| 19.1 View | 2 | 2 | 0 | 0 |
| 19.2 Thymeleaf | 2 | 2 | 0 | 0 |
| 19.3 Form | 2 | 2 | 0 | 0 |
| 19.4 Layout | 2 | 2 | 0 | 0 |
| 19.5 Đăng nhập | 2 | 2 | 0 | 0 |
| 19.6 Lab | 0 | 0 | 0 | 2 |
| 20.1 Document | 2 | 2 | 0 | 0 |
| 20.2 Spring Data | 2 | 2 | 0 | 0 |
| 20.3 Chỉ mục | 2 | 2 | 0 | 0 |
| 20.4 Đồng bộ | 2 | 2 | 0 | 0 |
| 20.5 Lab | 0 | 0 | 0 | 1 |
| 21.1 SPA | 3 | 1 | 0 | 0 |
| 21.2 Refresh | 2 | 2 | 0 | 0 |
| 21.3 Lỗi và CORS | 2 | 2 | 0 | 0 |
| 21.4 Triển khai | 2 | 2 | 0 | 0 |
| 21.5 Lab | 0 | 0 | 0 | 2 |
| Mới | 35 | 33 | 0 | 6 |
| Cả bộ | 191 | 167 | 30 | 55 |

Sáu dự án mới nằm trong `nguon/du-an`. 175 dùng MockEnvironment. 196 và 196b dựng HTML qua Thymeleaf và MockMvc để kiểm vị trí lỗi, phần đầu trang và tên chứa thẻ. 205 chạy Java trong bộ nhớ. 215 kiểm thuộc tính cookie và việc dùng lại mã đã đổi. 215b kiểm GET, OPTIONS và nguồn bị từ chối trong Spring MVC.

Câu chọn chương 15–16 và 17–21 có ví dụ bằng lời trong dữ liệu, bỏ khối đối chiếu khỏi đề. Mỗi đề trong phạm vi này có hai lỗi thường gặp. Các thẻ trùng đã được gộp. Trong 35 câu chọn mới, vị trí đáp án từ A đến D lần lượt có 11, 9, 8 và 7 câu. Sáu câu có đáp án dài nhất.

### Kiểm từ gốc repo

Đặt D là `content/codelab/spring-boot-practice/nguon`. Lệnh tổng hợp là `node "$D/_kiem.mjs"`. Lượt này chạy từng phần.

- `node "$D/_maven.mjs"` chạy 49 dự án sẵn có. Chạy riêng 175, 196, 196b, 205, 215 và 215b bằng cùng lệnh kèm mã dự án. Tổng 159 test đạt ở 55 bản lời giải. Bản đầu trượt đúng tên test. Sáu bản sai mới đều bị bắt.
- `node "$D/_kiem-khoa.mjs"` và lượt có `--public` đều qua. `node "$D/_http.mjs"` cần quyền mở cổng loopback. Chạy lại tại 127.0.0.1:8090 nhận 201, 200, 400, 404.
- `node "$D/_dung.mjs" --all` qua toàn bộ 169 bài Java và mô hình phụ. Mỗi bản khởi đầu và bản sai mẫu trượt ít nhất một ca.
- `node "$D/_pg.mjs" --track spring-boot-practice` và lượt có `--kho` đều qua 443 đề và 96 ca SQL trên PostgreSQL 14.19 qua socket Unix riêng.
- `node scripts/kiem-java-vao-ra.mjs --bo spring-boot-practice --song 1` qua 671 ca ở 167 đề, trong đó 337 ca ẩn. Máy chấm chạy lời giải hai lần và kiểm bản đầu.
- `node --import tsx "$D/_soat.mjs"`, `node "$D/_chu.mjs"` và `node "$D/_soat-java.mjs"` đều qua. Rà 2.658 gợi ý, không thấy câu trùng theo phép kiểm. Đối chiếu 331 ca theo bảng kết quả độc lập. Tính lại 132 ca mới từ lời đề bằng JavaScript và so từng kết quả, không thấy chênh lệch.
- `node --import tsx --test src/services/codeLab.practice.test.ts frontend/src/lib/codelabToc.test.ts` qua 40 test. TypeScript qua kiểm toàn backend và hai tệp mục lục, dịch vụ. Kiểm cú pháp sáu đoạn TS/TSX sau khi điền đáp án bằng transpileModule. Thiếu Next trong frontend/node_modules nên bỏ qua kiểm toàn frontend. `git diff --check` sạch.

### Năm đề cần duyệt kỹ

17.1-2 giả định các lớp phụ thuộc tuyến tính. 17.3-4 chỉ xét lượt chưa hoàn thành. 19.2-2 mô phỏng hai ký tự, còn 19.6 kiểm HTML thật. 20.5 chỉ mô phỏng phân trang trong Java. 21.5-1 dùng mã ngẫu nhiên trong bộ nhớ, trả mã người mượn để test vòng đời cookie. Chưa chạy Docker, MongoDB hay trình duyệt. Dữ liệu explain lấy từ bài 20.3, dòng 460–462.

### Ghi chú về khóa học

Ở `content/courses/spring-boot/s20-mongodb.mjs`, dòng 122 ghi 16 MB. Dòng 55 ghi giới hạn 16.777.216 byte, chia cho 1.048.576 ở dòng 56 được 16 MiB. Nên thống nhất đơn vị.

Ở `content/courses/spring-boot/s21-react-spring.mjs`, dòng 181 nói mã chèn qua XSS không đọc được biến trong module. Cần phân biệt với khả năng đọc dữ liệu từ phản hồi. Dòng 324 ghi nhận lượt refresh thành công 200 khi trang vẫn mở. HttpOnly bảo vệ giá trị cookie nhưng không bảo vệ thân phản hồi mà JavaScript được phép đọc.

## Chương 15 và 16

| Bài | Chọn | Java | PostgreSQL | Maven |
|---|---:|---:|---:|---:|
| 15.1 Actuator | 2 | 2 | 0 | 0 |
| 15.2 Micrometer | 1 | 2 | 1 | 0 |
| 15.3 Trace | 2 | 2 | 0 | 0 |
| 15.4 Lab | 0 | 0 | 0 | 1 |
| 16.1 HikariCP | 2 | 2 | 0 | 0 |
| 16.2 Luồng ảo | 2 | 2 | 0 | 0 |
| 16.3 Đo tải | 2 | 1 | 1 | 0 |
| 16.4 Spring và Node | 2 | 2 | 0 | 0 |
| 16.5 Lab | 0 | 0 | 0 | 1 |

30 đề mới. Từ gốc repo, đặt D là `content/codelab/spring-boot-practice/nguon`.

- `node "$D/_maven.mjs" 154 165` chạy riêng từng dự án. Sáu test đạt, hai bản đầu và hai bản sai trượt đúng như dự kiến. Actuator và Micrometer dùng registry Prometheus thật trong bộ nhớ. HikariCP dùng H2 2.3.232.
- `java -Djdk.tracePinnedThreads=short "$D/_Pin.java"` ghi reason:MONITOR tại dòng 4 trên Java 21.
- `node "$D/_dung.mjs"` và `node scripts/codelab-xuat-de.mjs --track spring-boot-practice --chi <slug>` dựng từng bài. Với hai bài SQL dùng `node "$D/_pg.mjs" --track spring-boot-practice --chi <slug>` thay lệnh xuất. PostgreSQL 14.19 qua 6 ca mới, kiểm lại 96 ca toàn bộ.
- `node scripts/kiem-java-vao-ra.mjs --bo spring-boot-practice --chi __<slug>.json --song 1` qua 52 ca mới hai lần. Bản đầu và lỗi mẫu đều bị bắt. `node "$D/_soat-java.mjs"` rà 134 bài, đối chiếu 199 ca, không có sai lệch.
- `node --import tsx "$D/_soat.mjs"` và `node "$D/_chu.mjs"` qua 369 đề, 2.214 gợi ý, không có câu trùng. `node --import tsx --test frontend/src/lib/codelabToc.test.ts src/services/codeLab.practice.test.ts` qua 40 test. `git diff --check` sạch.

Năm đề cần duyệt kỹ gồm 15.1-2 vì mô hình bỏ ngưỡng kiểm lặp, 15.2-2 vì giả định thời điểm đặt lại, 15.3-4 vì đầu vào đã chuẩn hóa, 16.1-1 vì biểu đồ giả lập và 16.4-2 vì chỉ mô phỏng việc đồng bộ. Chưa chạy trình duyệt hoặc đo tải Tomcat.

Bài 16.1 trong `content/courses/spring-boot/s16-hieu-nang.mjs` có hai điểm lệch giữa số đo và lời giảng. Dòng 18, OUT161A ghi active 0 idle 10 pending 0, nhưng dòng 200 mô tả active 9–10, idle 0–1, pending 90. Cũng trong OUT161A, lỗi chờ ghi 2001 ms và waiting=87, còn dòng 206 trích 2000 ms và waiting=88. Giá trị 90 có thể dùng làm ước tính khi 100 lượt cùng cần 10 kết nối, cần phân biệt với ảnh chụp thật.

## Vòng 3

| Chương | Chọn | Java | PostgreSQL | Maven | Tổng |
|---|---:|---:|---:|---:|---:|
| 7 | 10 | 10 | 5 | 2 | 27 |
| 8 | 12 | 10 | 3 | 2 | 27 |
| 9 | 21 | 14 | 0 | 2 | 37 |
| 11 | 15 | 10 | 0 | 2 | 27 |

118 đề mới, 241 đề toàn bộ. Bản nháp kỹ thuật ở `nguon/loi-giai-y/`. Từ gốc repo, chạy lần lượt các lệnh sau. PostgreSQL cần quyền tạo bộ nhớ chia sẻ và socket Unix trong thư mục làm việc.

```sh
node content/codelab/spring-boot-practice/nguon/_maven.mjs 76 m8 85 m9 97 m10 116 m12
node content/codelab/spring-boot-practice/nguon/_dung.mjs --all
node content/codelab/spring-boot-practice/nguon/_pg.mjs --track spring-boot-practice
node --import tsx content/codelab/spring-boot-practice/nguon/_soat.mjs
node content/codelab/spring-boot-practice/nguon/_chu.mjs
```

Java mới đạt 176 ca, Maven đạt 28 test, PostgreSQL 14.19 kiểm lại 90 ca toàn bộ. Các bản đầu và bản sai bị bắt. Mục lục và dịch vụ qua 40 test. Kho có Flyway 12.4.0, Spring Security 7.1.2, Testcontainers 2.0.5. H2 dùng 2.3.232 vì thiếu 2.4.240. Chưa chạy Docker hay PGlite. JWT dùng bộ đọc giả trong test.

## Vòng 2

Đã viết lại 123 đề song ngữ. `node content/codelab/spring-boot-practice/nguon/_kiem.mjs` thoát 0. Java đạt 164 ca, PostgreSQL 14.19 đạt 66 kiểm, Maven đạt 86 test. Backend qua TypeScript, frontend thiếu Next.js. Chưa chạy PGlite.

`node content/codelab/spring-boot-practice/nguon/_chu.mjs` đối chiếu 519c20b51. Giữ đáp án và ca chấm. Dự án ảnh thêm hai test. Có 738 gợi ý riêng biệt. Dò câu nguyên văn từ 22 ký tự ngoài khối mã, không phát hiện câu trùng giữa các đề.

| Bài | Trước | Sau |
|---|---|---|
| 3.4 | In A rồi B | Hai luồng cùng đọc AB khi A tạm dừng |
| 3.6 | Nhớ tên tệp | Tìm lớp thiếu trong JAR |
| 4.2 | MIC | Tách USB MIC khỏi mã tủ |
| 5.7 | Kiểm chữ ký | Ảnh cụt trả 415 khi full=true |
| 6.4 | Kiểm chỉ mục | So ba kế hoạch EXPLAIN |

## Vòng 1

# Spring Boot · Quầy mượn thiết bị

Bản DRAFT cho 31 bài học, gồm 23 bài thường, 4 lab và 4 mốc dự án. Mỗi bài thường có 5 đề, mỗi lab và mốc có một dự án. Tổng 123 đề song ngữ. Bỏ qua quiz và phần Java hiện đại của Chương 1–2. Bài 3.0 và 5.7 có trong bộ này.

## Theo bài

| Bài | Chọn | Java | SQL | Maven | Tổng |
|---|---:|---:|---:|---:|---:|
| 3.0 Bản đồ request | 2 | 2 | 0 | 1 | 5 |
| 3.1 IoC | 2 | 2 | 0 | 1 | 5 |
| 3.2 Dependency injection | 2 | 2 | 0 | 1 | 5 |
| 3.3 Stereotype | 2 | 2 | 0 | 1 | 5 |
| 3.4 Vòng đời | 2 | 2 | 0 | 1 | 5 |
| 3.5 Proxy | 2 | 2 | 0 | 1 | 5 |
| 3.6 Auto-configuration | 2 | 2 | 0 | 1 | 5 |
| 3.7 Profile | 2 | 2 | 0 | 1 | 5 |
| 3.8 Lab 3 | 0 | 0 | 0 | 1 | 1 |
| Mốc 4 | 0 | 0 | 0 | 1 | 1 |
| 4.1 Mapping | 1 | 2 | 1 | 1 | 5 |
| 4.2 DTO | 1 | 2 | 1 | 1 | 5 |
| 4.3 RequestBody | 1 | 2 | 1 | 1 | 5 |
| 4.4 DispatcherServlet | 1 | 2 | 1 | 1 | 5 |
| 4.5 REST | 1 | 2 | 1 | 1 | 5 |
| 4.6 Lab 4 | 0 | 0 | 0 | 1 | 1 |
| Mốc 5 | 0 | 0 | 0 | 1 | 1 |
| 5.1 Bean Validation | 1 | 2 | 1 | 1 | 5 |
| 5.2 ProblemDetail | 1 | 2 | 1 | 1 | 5 |
| 5.3 Validator | 1 | 2 | 1 | 1 | 5 |
| 5.4 Nhóm | 1 | 2 | 1 | 1 | 5 |
| 5.5 Lab 5 | 0 | 0 | 0 | 1 | 1 |
| Mốc 6 | 0 | 0 | 0 | 1 | 1 |
| 5.7 Ảnh | 1 | 2 | 1 | 1 | 5 |
| 6.1 Entity | 1 | 1 | 2 | 1 | 5 |
| 6.2 Persistence context | 1 | 1 | 2 | 1 | 5 |
| 6.3 Quan hệ | 1 | 1 | 2 | 1 | 5 |
| 6.4 JPQL | 1 | 1 | 2 | 1 | 5 |
| 6.5 Giao dịch | 1 | 1 | 2 | 1 | 5 |
| 6.6 Lab 6 | 0 | 0 | 0 | 1 | 1 |
| Mốc 7 | 0 | 0 | 0 | 1 | 1 |
| Tổng | 31 | 41 | 20 | 31 | 123 |

Tỷ lệ lần lượt 25,2%, 33,3%, 16,3% và 25,2%. Bậc học nằm trong tags. Hai bậc Như đi làm và Phỏng vấn cùng dùng HARD. Mỗi câu chọn có bốn phương án, xáo theo nội dung. Một câu có đáp án dài hơn hẳn ba phương án còn lại. Đã rà tên tiếng Anh với các tệp đề JSON hiện có trong content/codelab và tên tiếng Việt trong bộ mới. Chưa đối chiếu CSDL của website.

## Đường đi của dự án

- 3.8 và mốc 4 dùng đồng hồ cố định, tiêm luật mượn và từ chối cấu hình không hợp lệ.
- 4.6 và mốc 5 dùng lại Counter trong GET /loans/preview. POST cấp biên nhận có Location. GET theo id đọc lại phiếu từ bộ nhớ.
- 5.5 và mốc 6 giữ API, kích hoạt kiểm lồng ở điểm nhận form và trả ProblemDetail với mã lỗi từng trường.
- 6.6 và mốc 7 chuyển POST và GET phiếu sang JPA, giữ kiểm ngày và xử lý lỗi, thêm trạng thái thiết bị và kiểm giao dịch. Bản cuối tập trung vào phiếu, bỏ endpoint preview. Các test chạy tuần tự. Chưa chứng minh hai quầy mượn đồng thời an toàn. Bài SQL 6.5 kiểm ràng buộc riêng phần cho phiếu chưa trả.

Các dự án đều có pom.xml, mã ứng dụng và DeskTest.java. Bản đầu ở nguon/du-an/<mã>/khoi-dau, lời giải ở loi-giai chỉ chứa phần thay đổi. Chép đè phần thay đổi lên bản đầu để chạy. Mỗi đề JSON chứa trọn cả hai bản. Mã 30 là bài 3.0, m4 là mốc 4. Các dự án dùng dữ liệu hư cấu của quầy, không dùng mã giải LabFlow.

## Chạy lại

Từ gốc repo, với JDK 21 trên PATH, Maven, Node 26, các gói đã có của repo, kho .m2-offline và PostgreSQL cục bộ.

```bash
node content/codelab/spring-boot-practice/nguon/_kiem.mjs
```

Lệnh chạy lần lượt từng phần và dựng lại JSON. Tối đa hai tiến trình Java đồng thời khi chạy thông thường. Maven dùng JDK của lệnh java trên PATH, không dùng JDK 27 mặc định của mvn trên máy này. Cần quyền tạo bộ nhớ chia sẻ cho cụm PostgreSQL tạm và chạy hai ứng dụng tuần tự ở 127.0.0.1:8090. Dữ liệu thử và thư mục biên dịch được xóa sau khi chạy. Không chạy lệnh này đồng thời với một lượt xuất đề khác.

Nếu có đúng PGlite 0.5.8 và pgvector 0.0.9 tại node_modules gốc, lệnh dùng bộ xuất gốc. Khi thiếu, _pg.mjs chạy PostgreSQL trong thư mục tạm, socket Unix riêng, không mở TCP. Nó thay tầng thực thi SQL trong bộ xuất ở bộ nhớ của tiến trình bằng psql, giữ cách tạo kịch bản và đối chiếu của chamSql.ts. Các truy vấn đọc được bọc bằng WITH và row_to_json để chuyển bảng kết quả. Không gọi lệnh tự cài gói. Đường dự phòng phục vụ các truy vấn của bộ này, không phải bộ chạy PGlite tổng quát.

## Kết quả thực đo

Các bước dưới đây đã chạy riêng trong quá trình soạn. Chưa chạy nguyên lệnh tổng sau khi ghép. Từ gốc repo, đặt D=content/codelab/spring-boot-practice/nguon để dùng các lệnh trong bảng.

| Lệnh | Kết quả |
|---|---|
| `node "$D/_maven.mjs"` | 31 dự án, 80/80 test lời giải ở lượt đầu. Bản khởi đầu trượt đúng các test định trước. |
| `node "$D/_maven.mjs" 46 m5 55 m6 66 m7` | Chạy lại sáu dự án nối tiếp sau khi thêm kiểm preview, GET và thân lỗi. Tổng hiện tại 84/84 test đạt, 41 test bản đầu trượt đúng tên. |
| `node "$D/_maven.mjs" 66 m7` | 3/3 mỗi bài sau khi sửa truy cập proxy. GET trả device=Mic thay vì null. |
| `node "$D/_http.mjs"` | 4 lệnh curl thật. Bài 4.6 có 201 và 200, bài 5.5 có 400 và 404. Bỏ header Date khi lưu để kết quả ổn định. |
| `node "$D/_kiem-khoa.mjs"` | Thí nghiệm riêng về validate, 1/1. Xem bên dưới. |
| `node "$D/_dung.mjs" --all` | 41 lời giải, 41 bản đầu, 41 bản cài lỗi đều biên dịch. Bản đầu và bản cài lỗi đều trượt ít nhất một ca mỗi đề. Có dấu vết ArrayIndexOutOfBoundsException ở 4.1. |
| `node "$D/_pg.mjs" --track spring-boot-practice` | PostgreSQL 14.19. Xuất 123 đề, kiểm lại 66 phép kiểm của 20 bài SQL. Từng bản đầu và câu sai mẫu đều bị bắt. |
| `node "$D/_pg.mjs" --track spring-boot-practice --kho` | 123 đề khớp nguồn, chạy lại 66 kiểm SQL. |
| `node scripts/kiem-java-vao-ra.mjs --bo spring-boot-practice --song 1` | 41/41 đề, 164 ca gồm 82 ẩn. Hai lượt lời giải giống nhau. 3 bản đầu chỉ trượt nhờ ca ẩn. |
| `node --import tsx "$D/_soat.mjs"` | Đủ 31 bài, đúng liên kết khóa và mục lục, không trùng tên trong phạm vi đã rà. 31 manual không có chayTaiMay. |
| `node --import tsx --test src/services/codeLab.practice.test.ts frontend/src/lib/codelabToc.test.ts` | 40/40. Bản CLI tsx không tạo được IPC trong sandbox, chuyển sang dùng Node import. |
| `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit --pretty false` | Backend đạt sau khi tăng heap từ 4 GB. |
| `node_modules/.bin/tsc --noEmit --pretty false --target ES2022 --module NodeNext --moduleResolution NodeNext --strict --skipLibCheck src/services/codeLab.practice.ts frontend/src/lib/codelabToc.ts` | Hai tệp tích hợp đạt. |
| `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false -p frontend/tsconfig.json` | Lỗi TS2307 do thiếu next, next-intl, @sentry/nextjs, zustand và các gói khác. Lượt đầu hết heap. Chưa build frontend vì thiếu dependencies, không cài thêm. |
| `git diff --check` | Đạt cho hai tệp tích hợp đã theo dõi. |

Kho ngoại tuyến có Boot 4.1.2, Hibernate ORM 7.4.13.Final, JDK 21.0.9 và Maven 3.9.11. H2 2.4.240 theo BOM không có, dùng bản 2.3.232 có sẵn. Các bài JPA dùng H2 trong RAM, không đo khóa, kế hoạch thực thi hoặc kiểu dữ liệu PostgreSQL qua JPA. Dấu vết 6.3 đo 4 statement cho 3 thiết bị riêng, còn 1 khi fetch join. Bộ SQL dùng PostgreSQL 14.19, không phải bản 18 WASM. Chưa chạy Chromium, chưa kiểm qua máy chấm web thật. Starter cho bài upload chỉ kiểm chữ ký, không chứng nhận ảnh hợp lệ.

## Năm đề cần duyệt kỹ

1. **3.4 Ink from the last slip**. Hai lần gọi tuần tự cho thấy rò dữ liệu, chưa buộc người học giải thích interleaving khi có hai thread.
2. **3.6 Configuration registry**. Chủ yếu kiểm nhớ tên tệp. Ví dụ đối chiếu dùng ApplicationContextRunner đăng ký trực tiếp, chưa đo tìm lớp từ JAR.
3. **4.2 Public labels**. Bài đổi DTO chỉ dùng token một từ. Tên có khoảng trắng hay trường lồng sẽ cần định dạng đầu vào khác.
4. **5.7 First eight bytes**. Bài nhận đúng chữ ký dù phần còn lại hỏng. Đề đã giới hạn rõ việc lọc sơ bộ, chưa kiểm ảnh bị cắt cụt.
5. **6.4 Desk index**. Kiểm catalog thay vì kế hoạch thực thi. Chuỗi từ pg_get_indexdef và pg_get_expr cần đối chiếu thêm trên PGlite 18.

Lời giải ngắn hơn nhiều bài Java Core vòng 6. Bài Java có thêm đoạn đối chiếu mã cài lỗi và kết quả chạy thật. Các câu chọn ngắn tập trung vào một quyết định và một phản ví dụ. Đề SQL ngoài Chương 6 dùng tình huống dữ liệu phía sau API để luyện truy vấn. Một số bài kiểm thử qua mô hình Java, không yêu cầu viết JUnit từ đầu.

## Ghi chú về khóa học

- Bài 6.1, content/courses/spring-boot/s06-jpa.mjs dòng 65, 97, 257. Câu về @Column và validate dễ khiến người học kỳ vọng Hibernate kiểm hết nullable, unique và length. Thí nghiệm _kiem-khoa.mjs tạo code varchar(80) cho phép null, chứa hai giá trị A, trong khi entity khai báo nullable=false, unique=true, length=20. Trên H2 2.3.232, Hibernate 7.4.13.Final vẫn khởi động với ddl-auto=validate. Dòng thật từ test bên dưới. Kết luận giới hạn ở cấu hình đã đo. Nên kiểm ràng buộc riêng bằng migration hoặc kiểm schema.

  ```text
  OBS validate=OK
  OBS [{CHARACTER_MAXIMUM_LENGTH=80, IS_NULLABLE=YES}]
  OBS [{ID=1, CODE=null}, {ID=2, CODE=A}, {ID=3, CODE=A}]
  ```

- Bài 6.1, dòng 66, ghi constructor không đối số phải là protected. Cách viết nên nêu cả public. Lệnh `node "$D/_kiem-khoa.mjs" --public` thay bằng public Probe() và đạt 1/1, cùng ba dòng OBS. Đây là kiểm chứng trên bản Hibernate của bộ luyện.
- Bài 6.3 cần chú ý cách lấy dữ liệu qua proxy. Khi nối GET vào 6.6, truy cập trực tiếp l.device.code cho phản hồi thật `200 {"id":1,"device":null,"days":2}`. Qua l.device.code() trong transaction, kết quả là `200 {"id":1,"device":"Mic","days":2}`. Đây là phát hiện trên mã luyện, không quy thành lỗi của bài giảng.
