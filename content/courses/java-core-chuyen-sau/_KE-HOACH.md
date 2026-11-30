# Kế hoạch — khoá `java-core-chuyen-sau` (Java Core chuyên sâu — JVM, Collections, đa luồng & phỏng vấn) — 30/11/2026

Yêu cầu người dùng: đọc bài "phỏng vấn Java backend 3–4 năm hỏi gì", muốn web có ĐỦ kiến thức đó; dặn **"ĐỪNG TRÙNG"**.
Rà 30/11: web đã có Spring Boot, PostgreSQL, MongoDB, Redis, Kafka (khung), system design (khung), cloud, DSA, interview-prep, tiếng Anh,
AI coding, đọc code cũ; Academy có PRO192 (+ ⭐ Chuyên sâu CS.1–CS.8 dạng bài tập), LAB211, CSD201, PRJ301. **Thiếu: Java Core chuyên sâu**
dạng LÝ THUYẾT BÊN TRONG + chẩn đoán + phỏng vấn theo cấp độ. Khoá này lấp đúng chỗ đó.

## 1. Khung
Khung `content/courses/java-core-chuyen-sau.mjs`, prefix bài `jvc`: Mục 0 + 14 chương, **54 bài khung** (+ 1 lab + 1 quiz mỗi chương 0–13 do dây
chuyền thêm ⇒ **82 mục**; chương 14 là dự án cuối khoá, không lab/quiz riêng).
Mục 0 bắt đầu (6 ý) + bản đồ "đã có ở đâu" + đọc mã nguồn JDK/JLS/JVMS/JEP · 1 JVM (bytecode, classloader, vùng nhớ + header đối tượng, GC chuyên sâu, JIT) ·
2 kiểu dữ liệu/String/hợp đồng đối tượng · 3 Collections từ mã nguồn (ArrayList, HashMap + treeify, LinkedHashMap/TreeMap, ConcurrentHashMap) ·
4 generics/reflection/annotation + proxy · 5 exception/I/O/NIO · 6 lambda & stream bên trong · 7 Java 8→27, JPMS, nâng cấp ·
8–10 ĐA LUỒNG (vòng đời, JMM/happens-before, synchronized, Lock/AQS, CAS; ThreadPoolExecutor, ForkJoin, CompletableFuture, synchronizer, ThreadLocal/ScopedValue;
deadlock/livelock, virtual thread bên trong, kiểm thử đồng thời) · 11 mẫu thiết kế trong JDK · 12 hiệu năng & chẩn đoán (đo đúng, JFR, thread dump, heap dump, tối ưu) ·
13 phỏng vấn (3 ngân hàng câu hỏi fresher / 1–2 năm / 3–4 năm + bài code đặc trưng Java + phỏng vấn thử) · 14 dự án cuối khoá **CTCache**
(máy chủ cache khoá-giá trị Java thuần; mỗi chương có "🛠 Mốc dự án").

## 2. CHỐNG TRÙNG — đã có ở đâu → khoá này đi sâu thêm gì
Bảng đầy đủ từng bài (dây chuyền đọc và bộ kiểm máy bắt buộc link): scratchpad `agy-a-java-core-chuyen-sau/ngu-canh/DA-CO.md`. Tóm tắt:

| Chủ đề | Đã có (chỉ nhắc 1 đoạn + link) | Khoá này đi sâu thêm |
|---|---|---|
| Lịch sử Java, cài JDK | PRO192 bắt đầu tại đây, cài môi trường | nhịp 6 tháng + LTS tới JDK 27 (đã kiểm JEP trên openjdk.org), phỏng vấn 1–4 năm kiểm gì |
| JVM, GC | spring-boot 2.6 (vùng nhớ, GC cơ bản, JFR nhập môn); OS-dev 7.4, 8.5; PRO192 CS.5 (bài tập bytecode/khởi tạo/rò rỉ/JIT) | class file + constant pool + 5 lệnh invoke, classloader + rò rỉ Metaspace, header đối tượng/compressed oops, G1/ZGC/Shenandoah + ĐỌC log GC, reference types, tiered JIT/deopt/AOT cache |
| Kiểu dữ liệu, equals/hashCode | spring-boot 1.5 (hợp đồng bị phá); PRO192 CS.4; CSD201 7.2 | Integer cache từ mã nguồn, IEEE 754, BigDecimal equals≠compareTo, compareTo nhất quán equals, khoá đổi sau put, pass-by-value |
| Collections | spring-boot 1.5 ("Bên trong HashMap", HashDoS); CSD201 1.4, 7.4, A.1 | đọc TỪNG HÀM HashMap.java/ConcurrentHashMap.java (JDK 21), thí nghiệm `--add-opens` xem bảng thật, treeify 8/6/64, LRU, NavigableMap, WeakHashMap, sequenced collections |
| Generics, lambda, stream, Optional | spring-boot 1.3, 2.1, 2.2; PRO192 CS.1, CS.2 | bridge method, reifiable, super type token; invokedynamic + LambdaMetafactory; Spliterator, Collector tự viết, Gatherers |
| Exception, I/O | spring-boot 1.4; debug 2.2; PRO192 6.1, 9.1; LAB211 5.2 | chi phí stack trace, finally/suppressed, các OOM, exception mất trong submit; decorator/đệm/JEP 400; deserialization gadget + JEP 290/415; NIO Selector chạy thật |
| Java 8→21, nâng cấp | spring-boot 1.1/1.2/2.5; PRO192 CS.3; **doc-code-cu 7.1–7.5** (8→17/21, javax→jakarta, OpenRewrite) | bảng 8→27 theo JEP, JPMS, nâng 17→21→25 phía runtime (cờ -XX bị gỡ, Security Manager, Unsafe, agent động) |
| Đa luồng | spring-boot 2.3–2.5; OS-dev 3.1, 4.2, 4.6, 5.1–5.3, 6.1–6.2; PRO192 CS.8; debug 8.1 | happens-before theo JLS 17, DCL, monitor/biased locking, AQS từ mã nguồn, ABA/VarHandle, 7 tham số ThreadPoolExecutor từ mã nguồn, CF luồng nào chạy gì, synchronizer, ThreadLocalMap/ScopedValue, virtual thread bên trong (JEP 491), jcstress |
| Mẫu thiết kế | PRO192 CS.7, N2.1; SWD392 | mẫu ngay trong MÃ NGUỒN JDK |
| Hiệu năng, chẩn đoán | OS-dev 15.7, 15.8; spring-boot 16.3; debug 8.4; PRO192 CS.5 | bẫy benchmark riêng của JVM + JMH, `jfr` CLI theo sự kiện, CPU 100 %/treo/tranh chấp khoá bằng thread dump, heap dump + MAT |
| Phỏng vấn | interview-prep 4.5 (9 câu Java/OOP/Spring), 4.6, 7.1, 9.1; spring-boot lab câu hỏi; OS-dev 16.6 | 75 câu MỚI chia 3 cấp, mỗi câu có câu đào sâu "vì sao" + lỗi trả lời hay gặp; bài code đặc trưng Java; kịch bản 60 phút chỉ Java Core |

## 3. Sản xuất nội dung
Dây chuyền: scratchpad `~/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/` (HUONG-DAN.txt). Soạn `claude -p` claude-sonnet-5-5 (cờ `soan-cc.bat`,
khe chung `khoa-cc/khe-1..4`, CC_TOI_DA=4 — chia với các làn khác) ⇒ `kiem.mjs` (output đối chiếu lần chạy thật JDK 21.0.9; link bài khoá khác phải có thật;
bài có dòng "Đã có" phải link ít nhất 1 bài đó) ⇒ soát claude -p ⇒ sửa ⇒ `ghep.mjs` ghép từng chương vào `java-core-chuyen-sau/sNN-*.mjs` + `_da-soan.mjs`
(KHÔNG commit). Ngữ cảnh: `ngu-canh/SU-THAT-DA-KIEM.md` (JEP từng bản JDK 9–27 đã đối chiếu openjdk.org; hằng số JDK 21 đã kiểm trong mã nguồn),
`ngu-canh/jdk-src/` (mã nguồn JDK 21 trích từ src.zip), `ngu-canh/da-co/` (bài đã có, xuất từ content/).
Ảnh AI (ít): chỗ giữ `<!--ANH:ai-jvc-…-->` ⇒ `node anh-repo.mjs` ⇒ `scripts/hinh/ai/java-core.json` ⇒ `npx tsx scripts/hinh/ve-ai.mts --nhom java-core` ⇒ ghép lại.

## 4. Lộ trình đi kèm
`/roadmap/phong-van-java-backend` — `src/services/roadmap.seed.phong-van-java.ts` + `content/roadmap/phong-van-java-backend.json`
(12 chặng, 34 bước; mỗi bước: vì sao hỏi + câu hay hỏi có ý trả lời mẫu + link thẳng bài đã có; phần Java Core trỏ bài jvc "(sắp có)").
Sinh bằng `~/Documents/claude-scratch-ae6/jvc-tmp/lo-trinh-java.mjs` (kiểm mọi slug). Khi chương jvc soạn xong ⇒ bỏ đuôi "(sắp có)" bằng cách đổi `s(...)`
thành bài đã soạn trong tệp sinh rồi chạy lại.

## 5. Trước khi seed/deploy
- Ảnh bìa: `node scripts/course-cover-offline.mjs --slug java-core-chuyen-sau`.
- Khoá công khai ở dạng khung (bài chưa soạn hiện "Đang soạn") — đúng quy ước `_chung/khung.mjs`.
- Roadmap seed tự chạy trong deploy (`roadmap-seed.mjs --force`, giữ dấu "đã xong").
