/**
 * Spring Boot: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 21), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/SPRING-BOOT-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "spring-boot",
 "ten": [
  "Spring Boot",
  "Spring Boot"
 ],
 "ngon": "java",
 "may": [
  "Java 21 or newer, JDK standard library only",
  "Java 21 trở lên, chỉ thư viện chuẩn của JDK"
 ],
 "duoi": ".java",
 "lenh": "java Q1.java",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 21,
 "tenEn": "Final Exam: the whole Spring Boot course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Spring Boot (50 câu)",
 "moTaEn": "Comprehensive exam covering Java 21 fundamentals, Spring IoC/AOP, REST APIs with Jackson 3, Bean Validation, JPA/Hibernate persistence, Flyway migrations, Spring Security 7 with JWT, and API hardening. Focuses on real-world debugging, architecture decisions, and production failure modes. Covers testing, OpenAPI and CORS, Redis caching, async/scheduled jobs, outbox and RabbitMQ, observability, performance tuning, Docker/CI, modular monoliths, Thymeleaf, MongoDB, and React SPA integration on Java 21 and Spring Boot 4. Focuses on real production scenarios, debugging, and architectural trade-offs.",
 "moTaVi": "Đề tổng hợp phủ từ nền tảng Java 21, Spring IoC/AOP, REST API với Jackson 3, Bean Validation, JPA/Hibernate, Flyway tới Spring Security 7 với JWT và phòng thủ API. Tập trung vào xử lý sự cố thực tế, chọn kiến trúc đúng và nhận diện lỗi hay gặp ở production. Đề kiểm tra kiến thức thực chiến từ chương 11 đến 21 trên Java 21 và Spring Boot 4: kiểm thử, OpenAPI và CORS, cache Redis, tác vụ nền, outbox và RabbitMQ, quan sát hệ thống, tối ưu hiệu năng, Docker/CI, modular monolith, Thymeleaf, MongoDB và tích hợp React SPA. Trọng tâm là xử lý tình huống, gỡ lỗi và chọn thiết kế đúng.",
 "cau": [
  {
   "ch": 0,
   "nguon": "sb-0-1-cai-dat",
   "en": "A developer sets up a Spring Boot 4 (Java 21) project on a Windows laptop. Even after installing Temurin JDK 21 and setting <code>JAVA_HOME</code> to <code>C:\\Program Files\\Temurin\\jdk-21\\bin</code>, running <code>java -version</code> prints <code>1.8.0_361</code> and <code>./mvnw package</code> fails with <code>JAVA_HOME is not defined correctly</code>. What fixes both problems?",
   "vi": "Một lập trình viên cài dự án Spring Boot 4 (Java 21) trên máy Windows. Dù đã cài Temurin JDK 21 và đặt <code>JAVA_HOME</code> là <code>C:\\Program Files\\Temurin\\jdk-21\\bin</code>, lệnh <code>java -version</code> vẫn in <code>1.8.0_361</code> còn <code>./mvnw package</code> báo <code>JAVA_HOME is not defined correctly</code>. Cách nào sửa được cả hai lỗi?",
   "pa": [
    [
     "Put Temurin 21's <code>bin</code> ahead of Java 8 in <code>PATH</code>, point <code>JAVA_HOME</code> to the JDK root (no <code>\\bin</code>), and open a new terminal.",
     "Đưa <code>bin</code> của Temurin 21 lên trước Java 8 trong <code>PATH</code>, trỏ <code>JAVA_HOME</code> về thư mục gốc JDK (bỏ <code>\\bin</code>), rồi mở terminal mới."
    ],
    [
     "Keep <code>JAVA_HOME</code> pointing to <code>\\bin</code> and pass <code>-Djava.version=21</code> to <code>./mvnw package</code> so Maven bypasses the Java 8 runtime.",
     "Giữ <code>JAVA_HOME</code> trỏ vào <code>\\bin</code> và truyền <code>-Djava.version=21</code> cho <code>./mvnw package</code> để Maven tự động bỏ qua bản Java 8 cũ."
    ],
    [
     "Install Apache Maven globally and run <code>mvn package</code>, because Maven Wrapper only detects Java 8 on Windows.",
     "Cài Apache Maven toàn cục rồi chạy <code>mvn package</code>, vì Maven Wrapper chỉ nhận Java 8 trên Windows."
    ],
    [
     "Set <code>&lt;java.version&gt;</code> in <code>pom.xml</code> to <code>1.8</code> so Spring Boot 4 compiles cleanly with the first Java on <code>PATH</code>.",
     "Đổi <code>&lt;java.version&gt;</code> trong <code>pom.xml</code> xuống <code>1.8</code> để Spring Boot 4 biên dịch bằng bản Java đầu tiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Windows resolves <code>java</code> using the first matching entry in <code>PATH</code>, so an older Java 8 directory listed earlier takes precedence, while Maven expects <code>JAVA_HOME</code> to point to the JDK root directory containing <code>bin</code> (not <code>bin</code> itself). Passing <code>-Djava.version=21</code> cannot fix a broken <code>JAVA_HOME</code>, and Spring Boot 4 requires at least Java 17.",
   "gtVi": "Windows chọn bản <code>java</code> đầu tiên tìm thấy trong <code>PATH</code> nên bản Java 8 đứng trước sẽ thắng, còn Maven đòi <code>JAVA_HOME</code> trỏ vào thư mục gốc JDK chứa <code>bin</code> chứ không trỏ thẳng vào <code>bin</code>. Truyền <code>-Djava.version=21</code> không sửa được <code>JAVA_HOME</code> sai, và Spring Boot 4 đòi tối thiểu Java 17."
  },
  {
   "ch": 0,
   "nguon": "sb-0-2-cau-truc-du-an",
   "en": "Your team wants to deploy a Spring Boot 4 service onto a Linux server that only has a Java 21 JRE installed (no standalone Tomcat), using a single <code>java -jar</code> command while keeping database credentials out of Git and out of the built JAR. Which setup satisfies both goals?",
   "vi": "Nhóm bạn cần triển khai một dịch vụ Spring Boot 4 lên máy chủ Linux chỉ có sẵn Java 21 JRE (không cài Tomcat riêng), chạy bằng đúng một lệnh <code>java -jar</code> nhưng không để mật khẩu CSDL lọt vào Git hay vào tệp JAR. Cách làm nào đạt cả hai yêu cầu?",
   "pa": [
    [
     "Keep <code>spring-boot-maven-plugin</code> to package an executable fat JAR with embedded Tomcat, keep only dev defaults in <code>application.yml</code>, and pass production secrets via environment variables.",
     "Giữ <code>spring-boot-maven-plugin</code> để đóng gói fat JAR kèm Tomcat nhúng, chỉ để cấu hình dev trong <code>application.yml</code>, và nạp mật khẩu production qua biến môi trường."
    ],
    [
     "Keep <code>spring-boot-maven-plugin</code> and place production passwords inside <code>application-prod.yml</code> in <code>src/main/resources</code>, because the plugin automatically strips secrets when building the JAR.",
     "Giữ <code>spring-boot-maven-plugin</code> rồi đặt mật khẩu production trong <code>application-prod.yml</code> ở <code>src/main/resources</code>, vì plugin này tự động loại bỏ các khoá nhạy cảm khi đóng gói tệp JAR."
    ],
    [
     "Remove <code>spring-boot-maven-plugin</code> to build a slim JAR, because Spring Boot 4 downloads Tomcat and starters at startup.",
     "Bỏ <code>spring-boot-maven-plugin</code> để tạo JAR gọn, vì Spring Boot 4 tự tải Tomcat và các starter lúc khởi động."
    ],
    [
     "Package as a WAR without Tomcat and commit <code>application.yml</code> to Git so the JRE runs the WAR directly via <code>java -jar</code>.",
     "Đóng gói thành WAR không kèm Tomcat rồi commit <code>application.yml</code> lên Git để JRE chạy thẳng bằng <code>java -jar</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>spring-boot-maven-plugin</code> builds the executable fat JAR containing embedded Tomcat and <code>BOOT-INF/lib</code> dependencies, while environment variables (like <code>SPRING_DATASOURCE_PASSWORD</code>) override <code>application.yml</code> without putting secrets into Git or the JAR. Any file under <code>src/main/resources</code> is copied verbatim into the JAR and Git history—the plugin never strips passwords.",
   "gtVi": "<code>spring-boot-maven-plugin</code> đóng gói fat JAR gồm Tomcat nhúng và toàn bộ thư viện trong <code>BOOT-INF/lib</code>, còn biến môi trường (như <code>SPRING_DATASOURCE_PASSWORD</code>) ghi đè <code>application.yml</code> mà không đưa bí mật vào Git hay tệp JAR. Mọi tệp trong <code>src/main/resources</code> đều được đóng nguyên vẹn vào JAR chứ plugin không hề lọc bỏ mật khẩu."
  },
  {
   "ch": 1,
   "nguon": "sb-1-1-record-var",
   "en": "What happens when you compile this Java 21 record?<pre><code>public record LabInput(String name, int capacity) {\n    private String normalizedNote;\n    public LabInput {\n        if (capacity &lt;= 0) throw new IllegalArgumentException(\"capacity &gt; 0\");\n        name = name.strip();\n    }\n}</code></pre>",
   "vi": "Chuyện gì xảy ra khi biên dịch record Java 21 sau?<pre><code>public record LabInput(String name, int capacity) {\n    private String normalizedNote;\n    public LabInput {\n        if (capacity &lt;= 0) throw new IllegalArgumentException(\"capacity &gt; 0\");\n        name = name.strip();\n    }\n}</code></pre>",
   "pa": [
    [
     "Compilation fails on <code>private String normalizedNote;</code> because a record cannot declare extra instance fields outside its header (only <code>static</code> fields are allowed).",
     "Biên dịch lỗi ở dòng <code>private String normalizedNote;</code> vì record không được khai báo thêm trường thể hiện ngoài danh sách thành phần (chỉ cho phép trường <code>static</code>)."
    ],
    [
     "Compilation fails on <code>name = name.strip();</code> because record component parameters are implicitly <code>final</code> and cannot be reassigned inside a compact constructor.",
     "Biên dịch lỗi ở dòng <code>name = name.strip();</code> vì tham số thành phần của record mặc định là <code>final</code> nên không thể gán lại giá trị trong compact constructor."
    ],
    [
     "Compilation fails because the compact constructor omits the explicit assignments <code>this.name = name;</code> and <code>this.capacity = capacity;</code> required to initialize final fields.",
     "Biên dịch lỗi vì compact constructor không viết tường minh hai câu gán <code>this.name = name;</code> và <code>this.capacity = capacity;</code> để khởi tạo các trường <code>final</code>."
    ],
    [
     "Compilation succeeds; <code>normalizedNote</code> defaults to <code>null</code> and is automatically excluded from the compiler-generated <code>equals</code>, <code>hashCode</code>, and <code>toString</code> methods.",
     "Biên dịch thành công; <code>normalizedNote</code> nhận giá trị mặc định là <code>null</code> và tự động được bỏ qua khỏi các phương thức <code>equals</code>, <code>hashCode</code> và <code>toString</code> do trình biên dịch sinh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A record's entire instance state must be declared in its component header, so adding a non-static field fails with <code>field declaration must be static</code>. Reassigning <code>name = name.strip()</code> in a compact constructor is valid and idiomatic: the compact constructor runs before the compiler automatically assigns the final fields.",
   "gtVi": "Toàn bộ trạng thái thể hiện của record phải nằm trong phần đầu khai báo, nên thêm trường không phải <code>static</code> sẽ báo lỗi <code>field declaration must be static</code>. Ngược lại, gán lại <code>name = name.strip()</code> trong compact constructor là hoàn toàn hợp lệ vì thân của nó chạy trước khi trình biên dịch tự gán các trường <code>final</code>."
  },
  {
   "ch": 1,
   "nguon": "sb-1-5-collections",
   "en": "A developer writes the following Java 21 snippet to filter out cancelled bookings and build a fixed map whose keys are asserted in order in a JSON test. Choose TWO real defects in this code.<pre><code>var bookings = new ArrayList&lt;&gt;(List.of(\"b1-cancelled\", \"b2\", \"b3-cancelled\"));\nfor (String b : bookings) {\n    if (b.endsWith(\"cancelled\")) bookings.remove(b);\n}\nMap&lt;String, Integer&gt; floors = Map.of(\"Alpha\", 1, \"Beta\", 2, \"Gamma\", 3, \"Delta\", 4);</code></pre>",
   "vi": "Một lập trình viên viết đoạn mã Java 21 sau để xoá lượt đặt đã huỷ và tạo một map cố định rồi kiểm tra thứ tự khoá trong bài test JSON. Chọn HAI lỗi thật sự có trong đoạn mã.<pre><code>var bookings = new ArrayList&lt;&gt;(List.of(\"b1-cancelled\", \"b2\", \"b3-cancelled\"));\nfor (String b : bookings) {\n    if (b.endsWith(\"cancelled\")) bookings.remove(b);\n}\nMap&lt;String, Integer&gt; floors = Map.of(\"Alpha\", 1, \"Beta\", 2, \"Gamma\", 3, \"Delta\", 4);</code></pre>",
   "pa": [
    [
     "Calling <code>bookings.remove(b)</code> inside the <code>for</code>-each loop throws <code>ConcurrentModificationException</code> even on a single thread; use <code>bookings.removeIf(...)</code> instead.",
     "Gọi <code>bookings.remove(b)</code> ngay trong vòng <code>for</code>-each sẽ ném <code>ConcurrentModificationException</code> kể cả khi chỉ chạy một luồng; nên dùng <code>bookings.removeIf(...)</code>."
    ],
    [
     "<code>Map.of(...)</code> intentionally randomizes iteration order across JVM runs, making ordered JSON or test assertions flaky; use <code>LinkedHashMap</code> or explicit sorting when order matters.",
     "<code>Map.of(...)</code> cố ý xáo thứ tự duyệt qua từng lần chạy JVM nên làm phép so JSON hay test theo thứ tự lúc đậu lúc trượt; cần thứ tự ổn định thì dùng <code>LinkedHashMap</code> hoặc sắp xếp rõ."
    ],
    [
     "<code>new ArrayList&lt;&gt;(List.of(...))</code> preserves the unmodifiable wrapper from <code>List.of</code>, so any attempt to remove an element from <code>bookings</code> throws <code>UnsupportedOperationException</code>.",
     "<code>new ArrayList&lt;&gt;(List.of(...))</code> vẫn giữ tính bất biến của <code>List.of</code>, nên mọi lệnh xoá phần tử trên <code>bookings</code> đều ném <code>UnsupportedOperationException</code> ngay ở phần tử đầu."
    ],
    [
     "Using <code>var</code> with <code>new ArrayList&lt;&gt;(List.of(...))</code> loses the element type and infers <code>ArrayList&lt;Object&gt;</code>, so the <code>for (String b : bookings)</code> loop fails to compile.",
     "Dùng <code>var</code> kèm <code>new ArrayList&lt;&gt;(List.of(...))</code> làm mất kiểu phần tử và suy thành <code>ArrayList&lt;Object&gt;</code>, khiến vòng lặp <code>for (String b : bookings)</code> không biên dịch được."
    ],
    [
     "<code>bookings.remove(b)</code> is safe inside a single-threaded <code>for</code>-each loop because <code>ConcurrentModificationException</code> only occurs when two threads mutate the list at the same time.",
     "<code>bookings.remove(b)</code> hoàn toàn an toàn trong vòng <code>for</code>-each đơn luồng vì <code>ConcurrentModificationException</code> chỉ xuất hiện khi hai luồng cùng sửa danh sách."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Modifying an <code>ArrayList</code> structurally during a <code>for</code>-each loop triggers fail-fast <code>ConcurrentModificationException</code> even in single-threaded code, and <code>Map.of</code> deliberately randomizes iteration order per JVM run. Note that <code>new ArrayList&lt;&gt;(List.of(...))</code> creates a mutable <code>ArrayList&lt;String&gt;</code> because the argument gives the diamond operator its type.",
   "gtVi": "Thay đổi cấu trúc <code>ArrayList</code> ngay trong vòng <code>for</code>-each kích hoạt cơ chế fail-fast và ném <code>ConcurrentModificationException</code> dù chỉ chạy một luồng, còn <code>Map.of</code> cố tình xáo thứ tự duyệt ở mỗi lần chạy JVM. Lưu ý <code>new ArrayList&lt;&gt;(List.of(...))</code> tạo ra <code>ArrayList&lt;String&gt;</code> sửa được vì đối số đã cho trình biên dịch đủ căn cứ suy kiểu."
  },
  {
   "ch": 2,
   "nguon": "sb-2-2-optional",
   "en": "During code review, you see a teammate write <code>record Student(String name, Optional&lt;String&gt; phone) implements Serializable {}</code> and change a repository query from <code>List&lt;Booking&gt;</code> to <code>Optional&lt;List&lt;Booking&gt;&gt;</code>. Why should you ask them to revise both?",
   "vi": "Khi review mã, bạn thấy đồng đội viết <code>record Student(String name, Optional&lt;String&gt; phone) implements Serializable {}</code> và đổi hàm repository từ <code>List&lt;Booking&gt;</code> thành <code>Optional&lt;List&lt;Booking&gt;&gt;</code>. Vì sao bạn nên yêu cầu sửa cả hai chỗ này?",
   "pa": [
    [
     "<code>Optional</code> is not <code>Serializable</code>, a field can still be <code>null</code> (three states), and an empty <code>List</code> already means \"none\".",
     "<code>Optional</code> không <code>Serializable</code>, field vẫn có thể bị <code>null</code> (ba trạng thái), và <code>List</code> rỗng đã đủ mang nghĩa \"không có\"."
    ],
    [
     "Java 21 forbids <code>Optional</code> as a record component or inside generic types like <code>Optional&lt;List&lt;T&gt;&gt;</code>, so both fail compilation.",
     "Java 21 cấm dùng <code>Optional</code> làm thành phần record hoặc bọc kiểu generic như <code>Optional&lt;List&lt;T&gt;&gt;</code>, nên cả hai đều lỗi biên dịch."
    ],
    [
     "Returning <code>Optional&lt;List&lt;Booking&gt;&gt;</code> adds an extra <code>SELECT count(*)</code>, while Jackson 3 cannot serialize <code>Optional</code> fields.",
     "Trả <code>Optional&lt;List&lt;Booking&gt;&gt;</code> thêm câu <code>SELECT count(*)</code>, còn Jackson 3 không tuần tự hoá được field <code>Optional</code>."
    ],
    [
     "<code>Optional</code> fields wrap every read in a synchronized lock on the record, causing contention across Tomcat threads.",
     "Field <code>Optional</code> tự bọc mọi lần đọc trong khoá đồng bộ trên record, gây nghẽn tranh chấp trên các luồng Tomcat."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Optional</code> was designed specifically for method return types that may have no single result: it intentionally does not implement <code>Serializable</code> (throwing <code>NotSerializableException</code>), a field holding <code>Optional</code> introduces a third state (<code>null</code>), and wrapping a collection in <code>Optional</code> adds boilerplate when <code>List.of()</code> already means empty. Contrary to the third distractor, Jackson 3 can serialize <code>Optional</code>—the problem is serialization via Java streams, JPA mapping, and three-state nullability.",
   "gtVi": "<code>Optional</code> được thiết kế riêng cho kiểu trả về của hàm có thể vắng một kết quả: nó cố tình không cài <code>Serializable</code> (ném <code>NotSerializableException</code>), đặt làm field tạo ra trạng thái thứ ba là chính nó bị <code>null</code>, còn bọc collection là thừa vì <code>List.of()</code> đã nói rõ là rỗng. Trái với phương án gây nhiễu thứ ba, Jackson 3 vẫn đọc ghi được <code>Optional</code>, nhưng Java serialization, ánh xạ JPA và trạng thái thứ ba mới là vấn đề thật."
  },
  {
   "ch": 2,
   "nguon": "sb-2-4-race-condition",
   "en": "A Spring Boot service keeps a shared <code>private static final SimpleDateFormat FMT = new SimpleDateFormat(\"yyyy-MM-dd\");</code> for parsing dates on every request, and a background worker loops on <code>while (!stop) { ... }</code> where <code>private static boolean stop = false;</code> is flipped to <code>true</code> by another thread. What happens under production load?",
   "vi": "Một dịch vụ Spring Boot giữ chung một <code>private static final SimpleDateFormat FMT = new SimpleDateFormat(\"yyyy-MM-dd\");</code> để parse ngày cho mọi request, còn một luồng nền chạy <code>while (!stop) { ... }</code> với <code>private static boolean stop = false;</code> do luồng khác gán thành <code>true</code>. Chuyện gì xảy ra khi chạy dưới tải thật?",
   "pa": [
    [
     "<code>SimpleDateFormat</code> corrupts internal state across threads (errors or wrong dates), and without <code>volatile</code> the JIT may cache <code>stop</code> forever.",
     "<code>SimpleDateFormat</code> dùng chung bị hỏng trạng thái (lỗi hoặc sai ngày), còn thiếu <code>volatile</code> khiến JIT đọc <code>stop</code> một lần rồi quay mãi."
    ],
    [
     "Declaring <code>FMT</code> as <code>static final</code> guarantees thread safety across Tomcat workers, while <code>stop</code> only needs <code>volatile</code> with two writers.",
     "Khai báo <code>FMT</code> là <code>static final</code> đã bảo đảm an toàn đa luồng trên các luồng Tomcat, còn <code>stop</code> chỉ cần <code>volatile</code> khi hai luồng cùng ghi."
    ],
    [
     "Adding <code>volatile</code> to <code>FMT</code> and <code>stop</code> fixes both bugs by synchronizing every method call on the referenced object.",
     "Thêm <code>volatile</code> cho cả <code>FMT</code> và <code>stop</code> sửa hết hai lỗi vì <code>volatile</code> khoá mọi lệnh gọi trên đối tượng."
    ],
    [
     "Both defects immediately throw <code>ConcurrentModificationException</code> on the first overlapping request, failing loudly in logs.",
     "Cả hai lỗi lập tức ném <code>ConcurrentModificationException</code> ngay ở request trùng đầu tiên nên lộ rõ trong log."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>SimpleDateFormat</code> stores intermediate parsing state in mutable fields, so sharing it across threads causes exceptions and—worse—silently parsed wrong dates (use immutable <code>DateTimeFormatter</code>). Without a happens-before edge such as <code>volatile</code>, the JIT compiler is allowed to cache <code>stop</code> in a register and turn the loop into <code>while (true)</code>; note that <code>final</code> only publishes the reference, not thread safety of a mutable object.",
   "gtVi": "<code>SimpleDateFormat</code> giữ trạng thái parse dở dang trong các trường sửa được, nên dùng chung qua nhiều luồng vừa văng lỗi vừa âm thầm trả ra ngày sai (hãy dùng <code>DateTimeFormatter</code> bất biến). Không có quan hệ happens-before như <code>volatile</code>, JIT được phép đọc <code>stop</code> một lần rồi biến vòng lặp thành chạy vô hạn; lưu ý <code>final</code> chỉ cố định tham chiếu chứ không làm đối tượng sửa được thành an toàn luồng."
  },
  {
   "ch": 3,
   "nguon": "sb-3-2-dependency-injection",
   "en": "A Spring Boot 4 app registers three <code>NotificationSender</code> beans: <code>@Component @Primary @Order(2) EmailSender</code>, <code>@Component(\"sms\") @Order(1) SmsSender</code>, and <code>@Component @Order(3) ZaloSender</code>. A service declares this constructor:<pre><code>BookingNotifier(@Qualifier(\"sms\") NotificationSender urgent,\n                List&lt;NotificationSender&gt; all,\n                Map&lt;String, NotificationSender&gt; byName)</code></pre>What does Spring inject?",
   "vi": "Một ứng dụng Spring Boot 4 đăng ký ba bean <code>NotificationSender</code>: <code>@Component @Primary @Order(2) EmailSender</code>, <code>@Component(\"sms\") @Order(1) SmsSender</code> và <code>@Component @Order(3) ZaloSender</code>. Một service khai báo constructor:<pre><code>BookingNotifier(@Qualifier(\"sms\") NotificationSender urgent,\n                List&lt;NotificationSender&gt; all,\n                Map&lt;String, NotificationSender&gt; byName)</code></pre>Spring sẽ tiêm gì vào ba tham số?",
   "pa": [
    [
     "<code>urgent</code> receives <code>SmsSender</code>, <code>all</code> contains <code>[SmsSender, EmailSender, ZaloSender]</code>, and <code>byName</code> has keys <code>emailSender</code>, <code>sms</code>, and <code>zaloSender</code>.",
     "<code>urgent</code> nhận <code>SmsSender</code>, <code>all</code> gồm <code>[SmsSender, EmailSender, ZaloSender]</code>, còn <code>byName</code> có các khoá <code>emailSender</code>, <code>sms</code> và <code>zaloSender</code>."
    ],
    [
     "<code>urgent</code> receives <code>EmailSender</code> because <code>@Primary</code> overrides <code>@Qualifier</code>, <code>all</code> is sorted alphabetically by bean name, and <code>byName</code> maps simple class names to beans.",
     "<code>urgent</code> nhận <code>EmailSender</code> vì <code>@Primary</code> luôn thắng <code>@Qualifier</code>, <code>all</code> xếp theo tên bean tăng dần, còn <code>byName</code> lấy tên class làm khoá."
    ],
    [
     "Startup fails with <code>NoUniqueBeanDefinitionException</code> because <code>@Primary</code> on <code>EmailSender</code> conflicts with <code>@Qualifier(\"sms\")</code> on the same injection point.",
     "Ứng dụng lỗi khởi động với <code>NoUniqueBeanDefinitionException</code> vì <code>@Primary</code> trên <code>EmailSender</code> xung đột trực tiếp với <code>@Qualifier(\"sms\")</code> ở cùng chỗ tiêm."
    ],
    [
     "<code>urgent</code> receives <code>SmsSender</code>, <code>all</code> contains only the single <code>@Primary</code> bean <code>EmailSender</code>, and <code>byName</code> contains only beans that explicitly specify a name in <code>@Component(\"...\")</code>.",
     "<code>urgent</code> nhận <code>SmsSender</code>, <code>all</code> chỉ chứa duy nhất bean <code>@Primary</code> là <code>EmailSender</code>, còn <code>byName</code> chỉ gom những bean có ghi tên tường minh trong <code>@Component(\"...\")</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "At a specific injection point, <code>@Qualifier(\"sms\")</code> overrides <code>@Primary</code>, while <code>@Primary</code> acts as the fallback when no qualifier is given. Injecting a <code>List</code> collects all matching beans ordered by <code>@Order</code>, and injecting a <code>Map&lt;String, T&gt;</code> keys every matching bean by its bean name (explicit or default lowerCamelCase).",
   "gtVi": "Tại một chỗ tiêm cụ thể, <code>@Qualifier(\"sms\")</code> thắng <code>@Primary</code>, còn <code>@Primary</code> chỉ là lựa chọn mặc định khi không ghi qualifier. Tiêm <code>List</code> gom mọi bean cùng kiểu theo thứ tự <code>@Order</code>, còn tiêm <code>Map&lt;String, T&gt;</code> dùng tên bean (đặt rõ hoặc mặc định lowerCamelCase) làm khoá cho tất cả các bean khớp."
  },
  {
   "ch": 3,
   "nguon": "sb-3-5-proxy-aop",
   "en": "In a Spring Boot 4 app, someone sets <code>spring.aop.proxy-target-class=false</code> while a controller injects the concrete class <code>JdbcLabService</code> (which implements <code>LabService</code> and has a <code>@Transactional</code> method). Meanwhile, in another service, a public <code>cleanup()</code> method calls <code>deleteLab(7)</code> in the same class, where <code>deleteLab</code> is guarded by an AOP <code>@AdminOnly</code> aspect. What happens in both cases?",
   "vi": "Trong ứng dụng Spring Boot 4, có người đặt <code>spring.aop.proxy-target-class=false</code> trong khi controller tiêm thẳng class <code>JdbcLabService</code> (cài interface <code>LabService</code> và có hàm <code>@Transactional</code>). Ở service khác, hàm public <code>cleanup()</code> gọi <code>deleteLab(7)</code> trong cùng class, nơi <code>deleteLab</code> được bảo vệ bằng aspect AOP <code>@AdminOnly</code>. Chuyện gì xảy ra ở cả hai chỗ?",
   "pa": [
    [
     "Injecting <code>JdbcLabService</code> fails at startup (the JDK proxy only implements <code>LabService</code>), and <code>cleanup()</code> bypasses <code>@AdminOnly</code> through <code>this.deleteLab(7)</code>.",
     "Tiêm <code>JdbcLabService</code> lỗi lúc khởi động (JDK proxy chỉ cài <code>LabService</code>), còn <code>cleanup()</code> gọi qua <code>this.deleteLab(7)</code> nên vượt kiểm tra <code>@AdminOnly</code>."
    ],
    [
     "Spring falls back to CGLIB whenever a concrete class is injected, and <code>@AdminOnly</code> still runs via compile-time weaving.",
     "Spring tự lùi về CGLIB khi tiêm class cụ thể, còn <code>@AdminOnly</code> vẫn chạy nhờ dệt bytecode lúc biên dịch."
    ],
    [
     "Startup succeeds because JDK proxies extend the target class, while <code>cleanup()</code> throws <code>NullPointerException</code> on target fields.",
     "Khởi động thành công vì JDK proxy kế thừa lớp đích, còn <code>cleanup()</code> ném <code>NullPointerException</code> ở các trường đích."
    ],
    [
     "Both fail during startup because Spring Boot 4 scans for self-invocation of AOP methods and aborts whenever a bypass exists.",
     "Cả hai lỗi lúc khởi động vì Spring Boot 4 quét trước mọi lời gọi tự thân tới hàm AOP và chặn ngay nếu có nguy cơ vượt qua."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>proxy-target-class=false</code>, Spring uses a JDK dynamic proxy (<code>$Proxy...</code>) that implements <code>LabService</code> but is not an instance of <code>JdbcLabService</code>, so injecting by concrete class fails at startup. Spring AOP relies on runtime proxies, so an internal <code>this.deleteLab(7)</code> call never passes through the proxy and silently skips <code>@AdminOnly</code>.",
   "gtVi": "Khi đặt <code>proxy-target-class=false</code>, Spring tạo JDK dynamic proxy (<code>$Proxy...</code>) chỉ cài <code>LabService</code> chứ không phải thể hiện của <code>JdbcLabService</code>, nên tiêm theo class cụ thể sẽ lỗi khởi động. Spring AOP chạy bằng proxy lúc chạy nên lời gọi nội bộ <code>this.deleteLab(7)</code> đi vòng qua proxy và âm thầm bỏ qua kiểm tra <code>@AdminOnly</code>."
  },
  {
   "ch": 3,
   "nguon": "sb-3-6-auto-configuration",
   "en": "You build a reusable starter JAR <code>labflow-sms-spring-boot-starter</code> in package <code>com.acme.sms</code> containing <code>@AutoConfiguration public class SmsAutoConfiguration</code> with a <code>@Bean @ConditionalOnMissingBean SmsSender</code> method. An app in <code>com.acme.labflow</code> adds the JAR to <code>pom.xml</code>, starts up, and fails with <code>NoSuchBeanDefinitionException</code> for <code>SmsSender</code>. What did you most likely omit?",
   "vi": "Bạn viết một thư viện starter <code>labflow-sms-spring-boot-starter</code> ở package <code>com.acme.sms</code> chứa <code>@AutoConfiguration public class SmsAutoConfiguration</code> có hàm <code>@Bean @ConditionalOnMissingBean SmsSender</code>. Ứng dụng ở package <code>com.acme.labflow</code> thêm JAR này vào <code>pom.xml</code> rồi chạy thì báo <code>NoSuchBeanDefinitionException</code> cho <code>SmsSender</code>. Bạn nhiều khả năng đã quên gì?",
   "pa": [
    [
     "Registering <code>com.acme.sms.SmsAutoConfiguration</code> in <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code> so Boot loads it.",
     "Khai báo <code>com.acme.sms.SmsAutoConfiguration</code> trong tệp <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code> để Boot nạp nó."
    ],
    [
     "Renaming the artifact to <code>spring-boot-starter-sms</code>, because Spring Boot 4 ignores auto-configuration classes inside JARs whose artifact ID does not start with <code>spring-boot-starter-</code>.",
     "Đổi tên artifact thành <code>spring-boot-starter-sms</code>, vì Spring Boot 4 chỉ nạp các lớp auto-configuration nằm trong những JAR có tên bắt đầu bằng <code>spring-boot-starter-</code>."
    ],
    [
     "Removing <code>@ConditionalOnMissingBean</code> from <code>smsSender()</code>, because Spring Boot evaluates auto-configuration before user beans and skips beans with that condition on an empty context.",
     "Gỡ <code>@ConditionalOnMissingBean</code> khỏi <code>smsSender()</code>, vì Spring Boot xét auto-configuration trước khi đọc bean của người dùng nên điều kiện này bị đánh giá sai khi context còn trống."
    ],
    [
     "Adding <code>@ComponentScan(\"com.acme.sms\")</code> on <code>SmsAutoConfiguration</code> itself so Spring Boot can discover the class on the classpath during startup.",
     "Gắn thêm <code>@ComponentScan(\"com.acme.sms\")</code> lên chính <code>SmsAutoConfiguration</code> để Spring Boot tự quét và tìm thấy lớp cấu hình này trên classpath lúc khởi động."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>@ComponentScan</code> only scans from the application's main package downward, so library auto-configurations are discovered exclusively via <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code>. Third-party starters should be named <code>*-spring-boot-starter</code>, and auto-configurations are evaluated after user configurations so <code>@ConditionalOnMissingBean</code> works as intended.",
   "gtVi": "<code>@ComponentScan</code> chỉ quét từ package của lớp main trở xuống nên auto-configuration trong thư viện chỉ được nạp qua tệp <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code>. Tên starter bên thứ ba vốn nên theo dạng <code>*-spring-boot-starter</code>, còn auto-configuration luôn được xét sau cấu hình người dùng để <code>@ConditionalOnMissingBean</code> lùi lại đúng lúc."
  },
  {
   "ch": 4,
   "nguon": "sb-4-3-requestbody",
   "en": "Your team upgrades a JSON API to Spring Boot 4 (Jackson 3) and wants to harden <code>POST /bookings</code> against malicious JSON payloads while customizing serialization rules. Which statement accurately reflects Jackson 3 defaults and what you still must protect?",
   "vi": "Nhóm bạn nâng cấp một JSON API lên Spring Boot 4 (Jackson 3) và muốn tuỳ biến cấu hình JSON đồng thời bảo vệ <code>POST /bookings</code> trước payload độc hại. Phát biểu nào đúng với mặc định của Jackson 3 và phần bạn vẫn phải tự chặn?",
   "pa": [
    [
     "Databind lives in <code>tools.jackson.databind</code> (customize via <code>JsonMapperBuilderCustomizer</code>) and caps nesting at 500, but body size is uncapped—limit it in a filter or proxy.",
     "Databind nằm ở <code>tools.jackson.databind</code> (sửa qua <code>JsonMapperBuilderCustomizer</code>) và chặn lồng quá 500 tầng, nhưng cỡ body chưa bị chặn—cần tự giới hạn ở filter hay proxy."
    ],
    [
     "Jackson 3 moves <code>@JsonProperty</code> and <code>@JsonIgnore</code> to <code>tools.jackson.annotation</code> and enforces a 100 KB JSON body limit by default, automatically rejecting larger payloads with HTTP 413.",
     "Jackson 3 chuyển cả <code>@JsonProperty</code> và <code>@JsonIgnore</code> sang <code>tools.jackson.annotation</code> đồng thời giới hạn mặc định body JSON ở mức 100 KB, tự động trả HTTP 413 với payload lớn hơn."
    ],
    [
     "Defining a fresh <code>@Bean JsonMapper</code> with <code>JsonMapper.builder().build()</code> keeps all Spring Boot 4 defaults intact while automatically rejecting unknown JSON fields with HTTP 400.",
     "Tự khai báo một <code>@Bean JsonMapper</code> mới bằng <code>JsonMapper.builder().build()</code> vẫn giữ nguyên mọi mặc định của Spring Boot 4 và tự động từ chối các trường JSON lạ bằng mã HTTP 400."
    ],
    [
     "Enabling polymorphic default typing via <code>@JsonTypeInfo(use = Id.CLASS)</code> prevents deep-nesting DoS attacks because Jackson 3 validates the target class before parsing nested JSON arrays.",
     "Bật định kiểu đa hình bằng <code>@JsonTypeInfo(use = Id.CLASS)</code> giúp chặn tấn công DoS lồng sâu vì Jackson 3 kiểm tra tên class đích trước khi phân tích các mảng JSON lồng nhau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Jackson 3, databind lives under <code>tools.jackson.databind</code> (annotations remain in <code>com.fasterxml.jackson.annotation</code>), <code>StreamReadConstraints</code> rejects nesting beyond 500 levels with 400, and <code>JsonMapperBuilderCustomizer</code> tweaks Boot's mapper without discarding defaults. However, Spring Boot / Tomcat do not reject a 30 MB JSON body by default, so a filter or reverse proxy limit is still required—and default typing with <code>Id.CLASS</code> opens RCE risks.",
   "gtVi": "Ở Jackson 3, databind chuyển sang <code>tools.jackson.databind</code> (annotation giữ nguyên ở <code>com.fasterxml.jackson.annotation</code>), <code>StreamReadConstraints</code> chặn độ lồng trên 500 tầng bằng 400, còn <code>JsonMapperBuilderCustomizer</code> chỉnh mapper mà không làm mất mặc định của Boot. Tuy nhiên Spring Boot và Tomcat không tự chặn body JSON 30 MB nên vẫn phải giới hạn ở filter hay proxy, và tuyệt đối không bật <code>Id.CLASS</code> vì nguy cơ RCE."
  },
  {
   "ch": 4,
   "nguon": "sb-4-4-dispatcher-servlet",
   "en": "A developer creates <code>@Component public class TimingInterceptor implements HandlerInterceptor</code> without adding a <code>WebMvcConfigurer</code>, and also adds a <code>RequestIdFilter extends OncePerRequestFilter</code> that puts <code>rid</code> in <code>MDC</code> and removes it in <code>finally</code>. In staging, <code>TimingInterceptor</code> never logs anything, and requests to <code>/missing</code> (404) show an empty <code>rid=</code> on the <code>BasicErrorController</code> log lines. Why?",
   "vi": "Một lập trình viên viết <code>@Component public class TimingInterceptor implements HandlerInterceptor</code> mà không tạo <code>WebMvcConfigurer</code>, và thêm <code>RequestIdFilter extends OncePerRequestFilter</code> đặt <code>rid</code> vào <code>MDC</code> rồi xoá ở <code>finally</code>. Trên staging, <code>TimingInterceptor</code> không chạy chút nào, còn request tới <code>/missing</code> (404) có <code>rid=</code> rỗng trên các dòng log của <code>BasicErrorController</code>. Vì sao?",
   "pa": [
    [
     "<code>HandlerInterceptor</code> needs <code>WebMvcConfigurer.addInterceptors</code>, and <code>OncePerRequestFilter</code> skips <code>ERROR</code> dispatches by default.",
     "<code>HandlerInterceptor</code> phải đăng ký qua <code>WebMvcConfigurer.addInterceptors</code>, còn <code>OncePerRequestFilter</code> mặc định bỏ qua <code>ERROR</code> dispatch."
    ],
    [
     "<code>HandlerInterceptor</code> beans only run on <code>POST</code> requests without <code>@Order</code>, and <code>/error</code> runs on another Tomcat thread without <code>MDC</code>.",
     "<code>HandlerInterceptor</code> chỉ chạy cho <code>POST</code> nếu thiếu <code>@Order</code>, còn <code>/error</code> chạy trên luồng Tomcat khác nên không thừa kế <code>MDC</code>."
    ],
    [
     "<code>RequestIdFilter</code> blocks interceptors before <code>DispatcherServlet</code>, and <code>MDC.remove</code> in <code>finally</code> clears <code>rid</code> before <code>doFilter</code> ends.",
     "<code>RequestIdFilter</code> chặn interceptor trước <code>DispatcherServlet</code>, còn <code>MDC.remove</code> ở <code>finally</code> xoá <code>rid</code> trước khi <code>doFilter</code> xong."
    ],
    [
     "Spring Boot 4 disables <code>HandlerInterceptor</code> when a custom <code>OncePerRequestFilter</code> exists, and 404 responses bypass the filter chain.",
     "Spring Boot 4 tắt <code>HandlerInterceptor</code> khi có <code>OncePerRequestFilter</code> tự viết, còn 404 bỏ qua hoàn toàn chuỗi filter servlet."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike servlet <code>Filter</code> beans, a <code>HandlerInterceptor</code> is never auto-registered by <code>@Component</code> alone—it must be added through <code>WebMvcConfigurer.addInterceptors</code>. When Tomcat forwards a 404 to <code>/error</code> (an <code>ERROR</code> dispatch), <code>OncePerRequestFilter</code> skips running a second time by default, so <code>rid</code> is empty unless you override <code>shouldNotFilterErrorDispatch()</code> or read it from a request attribute.",
   "gtVi": "Khác với <code>Filter</code> của servlet, <code>HandlerInterceptor</code> không tự được đăng ký chỉ bằng <code>@Component</code> mà phải khai trong <code>WebMvcConfigurer.addInterceptors</code>. Khi Tomcat chuyển tiếp 404 sang <code>/error</code> (lượt <code>ERROR</code> dispatch), <code>OncePerRequestFilter</code> mặc định bỏ qua nên <code>rid</code> trống trừ khi ghi đè <code>shouldNotFilterErrorDispatch()</code> hoặc giữ mã trong thuộc tính request."
  },
  {
   "ch": 5,
   "nguon": "sb-5-2-exception-handler-spring",
   "en": "Your Spring Boot 4 API enables <code>spring.mvc.problemdetails.enabled=true</code> and has a <code>@RestControllerAdvice extends ResponseEntityExceptionHandler</code> with a catch-all <code>@ExceptionHandler(Exception.class)</code> that logs the exception with an 8-character <code>errorId</code> and returns a 500 <code>ProblemDetail</code>. Someone starts staging with <code>--server.error.include-stacktrace=always</code> and triggers a <code>BadSqlGrammarException</code> from a typo in a SQL column name. What does the client receive?",
   "vi": "API Spring Boot 4 của bạn bật <code>spring.mvc.problemdetails.enabled=true</code> và có <code>@RestControllerAdvice extends ResponseEntityExceptionHandler</code> với hàm lưới cuối <code>@ExceptionHandler(Exception.class)</code> ghi log kèm <code>errorId</code> 8 ký tự rồi trả <code>ProblemDetail</code> 500. Ai đó chạy staging với <code>--server.error.include-stacktrace=always</code> và gặp <code>BadSqlGrammarException</code> do gõ sai tên cột SQL. Client nhận được gì?",
   "pa": [
    [
     "HTTP 500 with <code>Content-Type: application/problem+json</code> containing the generic message and <code>errorId</code>, with no SQL or stack trace leaked (and Boot 4 moved error properties to <code>spring.web.error.*</code> anyway).",
     "HTTP 500 với <code>Content-Type: application/problem+json</code> chỉ chứa thông báo chung và <code>errorId</code>, không lộ SQL hay stack trace (mà ở Boot 4 các khoá lỗi đã chuyển sang <code>spring.web.error.*</code>)."
    ],
    [
     "HTTP 500 with <code>Content-Type: application/json</code> containing the full stack trace and raw PostgreSQL error message, because <code>--server.error.include-stacktrace=always</code> overrides any <code>@RestControllerAdvice</code>.",
     "HTTP 500 với <code>Content-Type: application/json</code> chứa trọn vẹn stack trace và câu lỗi PostgreSQL gốc, vì cờ dòng lệnh <code>--server.error.include-stacktrace=always</code> luôn thắng mọi <code>@RestControllerAdvice</code>."
    ],
    [
     "HTTP 400 with <code>Content-Type: application/problem+json</code>, because <code>ResponseEntityExceptionHandler</code> intercepts all Spring Data JDBC exceptions and exposes the bad column name in <code>detail</code>.",
     "HTTP 400 với <code>Content-Type: application/problem+json</code>, vì <code>ResponseEntityExceptionHandler</code> tự bắt mọi ngoại lệ của Spring Data JDBC và điền tên cột sai vào trường <code>detail</code>."
    ],
    [
     "HTTP 409 with <code>Content-Type: application/problem+json</code>, because <code>spring.mvc.problemdetails.enabled=true</code> automatically translates database syntax errors into conflict responses before advice runs.",
     "HTTP 409 với <code>Content-Type: application/problem+json</code>, vì bật <code>spring.mvc.problemdetails.enabled=true</code> sẽ tự động đổi lỗi truy vấn CSDL sang mã xung đột trước khi vào advice."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>ResponseEntityExceptionHandler</code> handles Spring MVC exceptions, not JDBC errors, so <code>BadSqlGrammarException</code> falls through to your <code>@ExceptionHandler(Exception.class)</code>, returning a clean RFC 9457 <code>ProblemDetail</code> with only the correlation <code>errorId</code> while the SQL and stack trace stay in server logs. Moreover, Spring Boot 4 renamed <code>server.error.include-*</code> to <code>spring.web.error.include-*</code>, so the old flag is silently ignored.",
   "gtVi": "<code>ResponseEntityExceptionHandler</code> chỉ ánh xạ các ngoại lệ của Spring MVC chứ không xử lý lỗi JDBC, nên <code>BadSqlGrammarException</code> rơi vào lưới cuối <code>@ExceptionHandler(Exception.class)</code> và trả về <code>ProblemDetail</code> gọn sạch chỉ kèm <code>errorId</code> trong khi SQL và stack trace nằm ở log server. Ngoài ra ở Boot 4 khoá cũ <code>server.error.include-*</code> đã đổi thành <code>spring.web.error.include-*</code> nên cờ cũ bị bỏ qua im lặng."
  },
  {
   "ch": 5,
   "nguon": "sb-5-4-validation-group",
   "en": "A lab currently has <code>note = \"Bring student ID\"</code>. Your <code>PATCH /labs/{id}</code> endpoint must distinguish three intents: omitting <code>note</code> keeps it unchanged, sending <code>{\"note\": null}</code> clears it to <code>null</code>, and sending <code>{\"note\": \"Wear goggles\"}</code> replaces it. Which DTO design works reliably in Spring Boot 4 with Jackson 3's default configuration?",
   "vi": "Một phòng lab đang có <code>note = \"Mang thẻ sinh viên\"</code>. Endpoint <code>PATCH /labs/{id}</code> cần phân biệt ba ý định: không gửi <code>note</code> thì giữ nguyên, gửi <code>{\"note\": null}</code> thì xoá thành <code>null</code>, còn gửi <code>{\"note\": \"Đeo kính bảo hộ\"}</code> thì cập nhật. Thiết kế DTO nào chạy đúng trên Spring Boot 4 với cấu hình mặc định của Jackson 3?",
   "pa": [
    [
     "A class with setters and <code>Optional&lt;String&gt; note</code> (or <code>JsonNullable</code> / Merge Patch), because Jackson only calls the setter when the key exists, separating <code>null</code>, <code>Optional.empty()</code>, and value.",
     "Một class có setter với <code>Optional&lt;String&gt; note</code> (hoặc <code>JsonNullable</code> / Merge Patch): Jackson chỉ gọi setter khi có khoá, tách rõ <code>null</code>, <code>Optional.empty()</code> và giá trị."
    ],
    [
     "A Java <code>record PatchLab(Optional&lt;String&gt; name, Optional&lt;String&gt; note)</code>, because by default Jackson 3 passes <code>null</code> for omitted fields and <code>Optional.empty()</code> for explicit <code>null</code>.",
     "Một Java <code>record PatchLab(Optional&lt;String&gt; name, Optional&lt;String&gt; note)</code>, vì mặc định Jackson 3 truyền <code>null</code> khi vắng trường và <code>Optional.empty()</code> khi JSON ghi rõ <code>null</code>."
    ],
    [
     "A plain <code>record NaivePatch(String name, String note)</code> where the service updates every non-null field, because Jackson 3 deserializes explicit <code>{\"note\": null}</code> as an empty string <code>\"\"</code> so the service can clear it.",
     "Một <code>record NaivePatch(String name, String note)</code> thường và service chỉ gán các trường khác null, vì Jackson 3 chuyển <code>{\"note\": null}</code> thành chuỗi rỗng <code>\"\"</code> để service biết mà xoá."
    ],
    [
     "Reusing the <code>PUT</code> DTO with <code>@Validated(OnPatch.class)</code>, because passing a Spring validation group instructs Jackson 3 to ignore missing fields and preserve existing database values automatically.",
     "Dùng lại DTO của <code>PUT</code> kèm <code>@Validated(OnPatch.class)</code>, vì nhóm validation của Spring báo cho Jackson 3 tự bỏ qua các trường vắng mặt và giữ nguyên giá trị cũ trong CSDL."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Spring Boot 4 with Jackson 3's default configuration, an omitted <code>Optional</code> component on a Java <code>record</code> is populated as <code>Optional.empty()</code>—indistinguishable from explicit <code>\"note\": null</code>—so a record with <code>Optional</code> breaks three-state PATCH. Using a mutable class with setters (or <code>JsonNullable</code> / RFC 7396 JSON Merge Patch) leaves the field <code>null</code> when omitted and calls <code>setNote(Optional.empty())</code> only when <code>null</code> is sent.",
   "gtVi": "Trên Spring Boot 4 với cấu hình mặc định của Jackson 3, thành phần <code>Optional</code> bị bỏ qua trong một Java <code>record</code> vẫn được điền là <code>Optional.empty()</code>—không phân biệt được với khi client gửi <code>\"note\": null</code>—nên record có <code>Optional</code> hỏng với PATCH ba trạng thái. Dùng class có setter (hoặc <code>JsonNullable</code> / RFC 7396 JSON Merge Patch) giữ trường là <code>null</code> khi vắng và chỉ gọi <code>setNote(Optional.empty())</code> khi JSON thật sự gửi <code>null</code>."
  },
  {
   "ch": 6,
   "nguon": "sb-6-2-persistence-context",
   "en": "Lab 1 starts with <code>capacity = 30</code>. Method A runs inside <code>@Transactional</code>: it loads lab 1 via <code>em.find</code>, calls <code>l.setCapacity(77)</code>, and immediately calls <code>em.detach(l)</code> without flushing. Method B then runs in a new <code>@Transactional</code>: it loads lab 1 via <code>em.createNativeQuery(\"select * from labs where id = 1\", Lab.class).getSingleResult()</code>, calls <code>l.setCapacity(35)</code>, and returns without calling <code>save()</code>. What is <code>capacity</code> in PostgreSQL after Method A and after Method B?",
   "vi": "Phòng lab 1 ban đầu có <code>capacity = 30</code>. Hàm A chạy trong <code>@Transactional</code>: nạp lab 1 bằng <code>em.find</code>, gọi <code>l.setCapacity(77)</code> rồi gọi ngay <code>em.detach(l)</code> mà không flush. Tiếp đó hàm B chạy trong một <code>@Transactional</code> mới: nạp lab 1 bằng <code>em.createNativeQuery(\"select * from labs where id = 1\", Lab.class).getSingleResult()</code>, gọi <code>l.setCapacity(35)</code> rồi kết thúc mà không gọi <code>save()</code>. Giá trị <code>capacity</code> trong PostgreSQL sau hàm A và sau hàm B là bao nhiêu?",
   "pa": [
    [
     "<code>30</code> after Method A (detaching before flush drops pending changes) and <code>35</code> after Method B (native queries mapped to an entity class return managed entities).",
     "Sau hàm A là <code>30</code> (detach trước flush làm mất thay đổi) và sau hàm B là <code>35</code> (native query ánh xạ sang lớp entity vẫn trả entity managed)."
    ],
    [
     "<code>77</code> after Method A (<code>em.detach</code> flushes dirty fields before removing the entity) and <code>30</code> after Method B (native SQL queries always return detached objects outside the persistence context).",
     "Sau hàm A là <code>77</code> (<code>em.detach</code> tự flush các thay đổi trước khi gỡ entity) và sau hàm B là <code>30</code> (truy vấn SQL gốc luôn trả về đối tượng detached nằm ngoài persistence context)."
    ],
    [
     "<code>30</code> after Method A and <code>30</code> after Method B, because neither method calls <code>em.merge(l)</code> or <code>repository.save(l)</code> before the transaction commits.",
     "Sau hàm A là <code>30</code> và sau hàm B vẫn là <code>30</code>, vì cả hai hàm đều không gọi <code>em.merge(l)</code> hay <code>repository.save(l)</code> trước khi giao dịch commit."
    ],
    [
     "<code>77</code> after Method A and <code>35</code> after Method B, because Hibernate tracks every setter invocation on an <code>@Entity</code> instance regardless of detach state or query type.",
     "Sau hàm A là <code>77</code> và sau hàm B là <code>35</code>, vì Hibernate theo dõi mọi lần gọi setter trên một thể hiện <code>@Entity</code> bất kể trạng thái detach hay kiểu truy vấn nào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling <code>em.detach(l)</code> before <code>em.flush()</code> drops the entity and its unflushed changes from the persistence context without sending an <code>UPDATE</code>, leaving <code>30</code> in the database. Conversely, <code>createNativeQuery(..., Lab.class)</code> registers the loaded entity in the persistence context as managed, so dirty checking sends <code>UPDATE labs SET ... capacity = 35</code> on commit even without calling <code>save()</code>.",
   "gtVi": "Gọi <code>em.detach(l)</code> trước khi <code>em.flush()</code> sẽ vứt bỏ entity cùng thay đổi chưa gửi khỏi persistence context nên không có câu <code>UPDATE</code> nào chạy, CSDL vẫn là <code>30</code>. Ngược lại, <code>createNativeQuery(..., Lab.class)</code> vẫn đưa đối tượng nạp được vào persistence context ở trạng thái managed, nên dirty checking tự gửi câu <code>UPDATE</code> lên <code>35</code> lúc commit mà không cần gọi <code>save()</code>."
  },
  {
   "ch": 6,
   "nguon": "sb-6-3-quan-he-jpa",
   "en": "In a Hibernate 7 schema, <code>Feedback</code> has <code>@ManyToOne(cascade = CascadeType.ALL) @JoinColumn(name = \"lab_id\") private Lab lab;</code>, and <code>Lab</code> has <code>@ManyToMany @JoinTable(name = \"lab_equipment\", ...) private List&lt;Equipment&gt; equipmentList;</code> currently holding 4 items. What happens when you delete the only <code>Feedback</code> row of lab <code>AI-03</code>, and when you remove 1 item from <code>equipmentList</code> on another lab?",
   "vi": "Trong mô hình Hibernate 7, <code>Feedback</code> có <code>@ManyToOne(cascade = CascadeType.ALL) @JoinColumn(name = \"lab_id\") private Lab lab;</code>, còn <code>Lab</code> có <code>@ManyToMany @JoinTable(name = \"lab_equipment\", ...) private List&lt;Equipment&gt; equipmentList;</code> đang chứa 4 thiết bị. Chuyện gì xảy ra khi bạn xoá góp ý duy nhất của phòng <code>AI-03</code>, và khi gỡ 1 thiết bị khỏi <code>equipmentList</code> của một phòng khác?",
   "pa": [
    [
     "Deleting that <code>Feedback</code> cascades <code>REMOVE</code> and deletes lab <code>AI-03</code> itself, while removing 1 item from the <code>List</code> bag deletes all 4 rows for that lab from <code>lab_equipment</code> and re-inserts the remaining 3.",
     "Xoá góp ý đó kéo theo cascade <code>REMOVE</code> và xoá luôn phòng <code>AI-03</code>, còn gỡ 1 mục khỏi <code>List</code> (bag) khiến Hibernate xoá sạch cả 4 dòng của phòng trong <code>lab_equipment</code> rồi chèn lại 3 dòng còn lại."
    ],
    [
     "Hibernate ignores <code>CascadeType.ALL</code> on <code>@ManyToOne</code> to prevent deleting parent rows, while removing 1 item from <code>equipmentList</code> issues a single <code>DELETE FROM lab_equipment WHERE lab_id = ? AND equipment_id = ?</code>.",
     "Hibernate bỏ qua <code>CascadeType.ALL</code> trên <code>@ManyToOne</code> để bảo vệ bản ghi cha, còn gỡ 1 mục khỏi <code>equipmentList</code> chỉ gửi đúng một câu <code>DELETE FROM lab_equipment WHERE lab_id = ? AND equipment_id = ?</code>."
    ],
    [
     "Deleting that <code>Feedback</code> only sets <code>lab_id</code> to <code>NULL</code> unless <code>orphanRemoval = true</code> is also set, while removing 1 item from <code>equipmentList</code> deletes the <code>Equipment</code> entity row itself.",
     "Xoá góp ý đó chỉ đặt <code>lab_id</code> thành <code>NULL</code> trừ khi bật thêm <code>orphanRemoval = true</code>, còn gỡ 1 mục khỏi <code>equipmentList</code> sẽ xoá luôn dòng thiết bị trong bảng <code>equipment</code>."
    ],
    [
     "Both mappings fail during EntityManagerFactory startup because Hibernate 7 forbids <code>CascadeType.ALL</code> on <code>@ManyToOne</code> and requires <code>Set</code> instead of <code>List</code> on every <code>@ManyToMany</code> field.",
     "Cả hai ánh xạ đều làm lỗi lúc khởi tạo EntityManagerFactory vì Hibernate 7 cấm đặt <code>CascadeType.ALL</code> trên <code>@ManyToOne</code> và bắt buộc dùng <code>Set</code> thay cho <code>List</code> ở mọi <code>@ManyToMany</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Never put <code>CascadeType.ALL</code> or <code>REMOVE</code> on a <code>@ManyToOne</code> child-to-parent link: deleting the last <code>Feedback</code> silently deletes the referenced <code>Lab</code> (and if another feedback still references it, the delete blows up with a foreign-key violation). For <code>@ManyToMany</code>, an unordered <code>List</code> is a Hibernate bag, so removing one element deletes all join rows for that parent and re-inserts the rest—using a <code>Set</code> (or an explicit join entity) issues a single targeted <code>DELETE</code>.",
   "gtVi": "Tuyệt đối không đặt <code>CascadeType.ALL</code> hay <code>REMOVE</code> lên <code>@ManyToOne</code> từ con lên cha: xoá góp ý cuối cùng sẽ âm thầm xoá luôn phòng <code>Lab</code> (còn nếu phòng vẫn có góp ý khác thì văng lỗi khoá ngoại). Với <code>@ManyToMany</code>, <code>List</code> không có cột thứ tự là một bag nên gỡ 1 phần tử sẽ xoá hết rồi chèn lại phần còn lại; dùng <code>Set</code> (hoặc tách entity nối) mới sinh đúng 1 câu <code>DELETE</code>."
  },
  {
   "ch": 6,
   "nguon": "sb-6-4-jpql-query",
   "en": "Inside a single <code>@Transactional</code> service method, you load booking 32 (<code>status = \"PENDING\"</code>) via <code>repo.findById(32L)</code>, then execute:<pre><code>@Modifying\n@Query(\"update Booking b set b.status = 'CANCELLED' where b.status = 'PENDING' and b.startAt &lt; :t\")\nint cancelExpired(@Param(\"t\") LocalDateTime t);</code></pre>The query updates 100 rows including booking 32. Right afterward in the same transaction, you read <code>booking32.getStatus()</code>. What does it return and how should you fix this pitfall?",
   "vi": "Trong cùng một hàm service <code>@Transactional</code>, bạn nạp lượt đặt 32 (<code>status = \"PENDING\"</code>) bằng <code>repo.findById(32L)</code>, rồi gọi:<pre><code>@Modifying\n@Query(\"update Booking b set b.status = 'CANCELLED' where b.status = 'PENDING' and b.startAt &lt; :t\")\nint cancelExpired(@Param(\"t\") LocalDateTime t);</code></pre>Câu lệnh cập nhật 100 dòng gồm cả lượt 32. Ngay sau đó trong cùng giao dịch, bạn đọc <code>booking32.getStatus()</code>. Giá trị trả về là gì và nên xử lý bẫy này thế nào?",
   "pa": [
    [
     "It still returns <code>\"PENDING\"</code> because <code>@Modifying</code> bypasses the persistence context; use <code>clearAutomatically = true, flushAutomatically = true</code> or a separate transaction.",
     "Vẫn là <code>\"PENDING\"</code> vì <code>@Modifying</code> đi vòng persistence context; hãy đặt <code>clearAutomatically = true, flushAutomatically = true</code> hoặc tách giao dịch."
    ],
    [
     "It immediately returns <code>\"CANCELLED\"</code> because Hibernate parses the JPQL <code>SET</code> clause and synchronizes all matching managed entities in the first-level cache before returning the row count.",
     "Nó lập tức trả <code>\"CANCELLED\"</code> vì Hibernate phân tích mệnh đề <code>SET</code> của JPQL rồi tự đồng bộ lại mọi entity managed khớp điều kiện trong cache cấp 1 trước khi trả về số dòng."
    ],
    [
     "The <code>cancelExpired</code> call throws <code>OptimisticLockingFailureException</code> because booking 32 is already held in the current persistence context and cannot be bulk-updated in the same transaction.",
     "Lời gọi <code>cancelExpired</code> ném <code>OptimisticLockingFailureException</code> vì lượt đặt 32 đang nằm trong persistence context hiện tại nên không thể cập nhật hàng loạt trong cùng giao dịch."
    ],
    [
     "It returns <code>\"PENDING\"</code> only until you call <code>repo.save(booking32)</code>, which reloads the latest <code>\"CANCELLED\"</code> state from PostgreSQL and refreshes the in-memory object.",
     "Nó chỉ trả <code>\"PENDING\"</code> cho tới khi bạn gọi <code>repo.save(booking32)</code>, vì <code>save()</code> sẽ đọc lại trạng thái <code>\"CANCELLED\"</code> mới nhất từ PostgreSQL để làm tươi đối tượng trong bộ nhớ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "JPQL bulk <code>UPDATE</code>/<code>DELETE</code> statements go straight to PostgreSQL without updating entities already loaded in the persistence context, leaving <code>booking32</code> stale with <code>\"PENDING\"</code>. Setting <code>flushAutomatically = true</code> flushes pending changes first and <code>clearAutomatically = true</code> evicts stale entities so subsequent reads fetch fresh database state; calling <code>save()</code> would not reload it and could even overwrite it if mutated.",
   "gtVi": "Câu <code>UPDATE</code>/<code>DELETE</code> hàng loạt bằng JPQL đi thẳng xuống PostgreSQL mà không cập nhật các entity đã nạp sẵn trong persistence context, nên <code>booking32</code> vẫn cũ với <code>\"PENDING\"</code>. Đặt <code>flushAutomatically = true</code> để gửi thay đổi đang chờ trước và <code>clearAutomatically = true</code> để xoá cache cũ sao cho lần đọc sau lấy dữ liệu mới; gọi <code>save()</code> không hề nạp lại trạng thái từ CSDL."
  },
  {
   "ch": 7,
   "nguon": "sb-7-1-n-cong-1",
   "en": "Your <code>Lab</code> entity has two <code>List</code> collections: <code>@OneToMany List&lt;Booking&gt; bookings</code> and <code>@ElementCollection List&lt;String&gt; rules</code>. To avoid N+1 on a detail screen, a teammate runs:<pre><code>em.createQuery(\"select l from Lab l join fetch l.bookings join fetch l.rules\", Lab.class).getResultList();</code></pre>What happens at runtime and what is the right fix?",
   "vi": "Entity <code>Lab</code> có hai collection kiểu <code>List</code>: <code>@OneToMany List&lt;Booking&gt; bookings</code> và <code>@ElementCollection List&lt;String&gt; rules</code>. Để tránh N+1 trên màn hình chi tiết, đồng đội chạy:<pre><code>em.createQuery(\"select l from Lab l join fetch l.bookings join fetch l.rules\", Lab.class).getResultList();</code></pre>Chuyện gì xảy ra lúc chạy và cách sửa đúng là gì?",
   "pa": [
    [
     "Hibernate throws <code>MultipleBagFetchException</code> to avoid a Cartesian product; fix it with two separate <code>JOIN FETCH</code> queries inside the same transaction.",
     "Hibernate ném <code>MultipleBagFetchException</code> để chặn tích Descartes; sửa bằng cách chạy hai câu <code>JOIN FETCH</code> riêng trong cùng một giao dịch."
    ],
    [
     "Hibernate returns duplicate rows until you add <code>select distinct l</code>, which eliminates the Cartesian product in SQL and Java.",
     "Hibernate trả các dòng trùng cho tới khi thêm <code>select distinct l</code>, loại bỏ hoàn toàn tích Descartes ở cả SQL lẫn Java."
    ],
    [
     "Changing both fields from <code>List</code> to <code>Set</code> fixes the query with no downside, because PostgreSQL skips Cartesian joins for <code>Set</code>.",
     "Đổi cả hai trường từ <code>List</code> sang <code>Set</code> sửa gọn không có mặt trái, vì PostgreSQL không tạo tích Descartes với kiểu <code>Set</code>."
    ],
    [
     "Hibernate splits the query into two sequential SQL calls automatically whenever <code>default_batch_fetch_size</code> is configured.",
     "Hibernate tự tách câu JPQL thành hai câu SQL tuần tự mỗi khi cấu hình thêm thuộc tính <code>default_batch_fetch_size</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fetching two unordered <code>List</code> collections (bags) in a single JPQL query fails immediately with <code>MultipleBagFetchException</code>. Switching both to <code>Set</code> only hides the exception while still forcing PostgreSQL to transmit a Cartesian product (bookings × rules rows); executing two <code>JOIN FETCH</code> queries in one transaction lets the persistence context attach both initialized collections to the same <code>Lab</code> instances cleanly.",
   "gtVi": "Fetch hai <code>List</code> không thứ tự (bag) trong cùng một câu JPQL sẽ lỗi ngay với <code>MultipleBagFetchException</code>. Đổi bừa cả hai sang <code>Set</code> chỉ che đi exception chứ vẫn bắt PostgreSQL trả tích Descartes (số lượt đặt × số nội quy); chạy hai câu <code>JOIN FETCH</code> riêng trong cùng giao dịch giúp persistence context tự ghép cả hai danh sách đã nạp vào đúng các đối tượng <code>Lab</code>."
  },
  {
   "ch": 7,
   "nguon": "sb-7-3-propagation",
   "en": "A booking method annotated with <code>@Transactional</code> queries PostgreSQL, sleeps/works for 300 ms, and then calls <code>auditService.record(...)</code> which is annotated with <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code>. HikariCP is configured with <code>maximum-pool-size=10</code> and <code>connection-timeout=2000</code> (ms). Ten users call this endpoint at the exact same instant. What happens?",
   "vi": "Một hàm đặt chỗ gắn <code>@Transactional</code> truy vấn PostgreSQL, xử lý mất 300 ms rồi gọi <code>auditService.record(...)</code> gắn <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code>. Pool HikariCP đặt <code>maximum-pool-size=10</code> và <code>connection-timeout=2000</code> (ms). Mười người dùng gọi endpoint này vào đúng cùng một khoảnh khắc. Chuyện gì xảy ra?",
   "pa": [
    [
     "All 10 outer transactions hold the 10 connections while waiting for a second one for <code>REQUIRES_NEW</code>, causing a pool deadlock that times out (~2 s) and rolls back.",
     "Cả 10 giao dịch ngoài giữ sạch 10 kết nối trong lúc chờ xin kết nối thứ hai cho <code>REQUIRES_NEW</code>, gây khoá chết pool, hết giờ sau ~2 giây rồi rollback."
    ],
    [
     "<code>REQUIRES_NEW</code> reuses the outer transaction's JDBC connection by issuing a PostgreSQL <code>SAVEPOINT</code>, so all 10 requests commit both the booking and audit row in roughly 300 ms.",
     "<code>REQUIRES_NEW</code> dùng lại chính kết nối JDBC của giao dịch ngoài bằng cách tạo một <code>SAVEPOINT</code> trên PostgreSQL, nên cả 10 request đều commit trọn vẹn cả lượt đặt lẫn dòng nhật ký sau khoảng 300 ms."
    ],
    [
     "HikariCP temporarily spawns 10 overflow connections whenever Spring suspends an outer transaction, so all 10 requests succeed and the extra connections close immediately afterward.",
     "HikariCP tự mở tạm thêm 10 kết nối dự phòng mỗi khi Spring tạm treo một giao dịch ngoài, nên cả 10 request đều thành công rồi các kết nối phụ sẽ tự đóng ngay sau đó."
    ],
    [
     "The first 9 requests complete normally and only the 10th times out, because Spring queues <code>REQUIRES_NEW</code> audit calls onto a single shared background connection.",
     "Chín request đầu hoàn tất bình thường và chỉ request thứ 10 bị hết giờ, vì Spring xếp hàng các lời gọi nhật ký <code>REQUIRES_NEW</code> đi qua một kết nối nền dùng chung."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>REQUIRES_NEW</code> suspends the outer transaction (still holding its JDBC connection) and borrows a second connection from HikariCP to commit independently. When 10 concurrent requests exhaust a 10-connection pool at step 1, none can acquire a second connection, so they wait until <code>connection-timeout</code> expires and fail; unlike <code>NESTED</code>, <code>REQUIRES_NEW</code> never uses savepoints on the same connection.",
   "gtVi": "<code>REQUIRES_NEW</code> tạm treo giao dịch ngoài (vẫn đang cầm kết nối JDBC của nó) và mượn kết nối thứ hai từ HikariCP để commit độc lập. Khi 10 request đồng thời chiếm sạch pool 10 kết nối ngay bước đầu, không ai xin thêm được kết nối thứ hai nên tất cả treo tới hết <code>connection-timeout</code> rồi lỗi; khác với <code>NESTED</code>, <code>REQUIRES_NEW</code> không bao giờ dùng savepoint trên cùng một kết nối."
  },
  {
   "ch": 8,
   "nguon": "sb-8-2-viet-migration",
   "en": "Your production PostgreSQL database has already applied <code>V1__create_labs.sql</code> and <code>V2__create_bookings.sql</code>. A teammate edits <code>V1__create_labs.sql</code> to tighten <code>check (capacity &gt; 0)</code> to <code>check (capacity between 1 and 200)</code>. On deploy, Flyway aborts startup with <code>Migration checksum mismatch for migration version 1</code>. Another teammate suggests running <code>flyway.repair()</code> in production so the app boots. Why is that wrong, and what should you do?",
   "vi": "CSDL PostgreSQL production đã chạy <code>V1__create_labs.sql</code> và <code>V2__create_bookings.sql</code>. Một bạn sửa thẳng <code>V1__create_labs.sql</code> để siết <code>check (capacity &gt; 0)</code> thành <code>check (capacity between 1 and 200)</code>. Lúc deploy, Flyway chặn khởi động với lỗi <code>Migration checksum mismatch for migration version 1</code>. Một bạn khác đề xuất chạy <code>flyway.repair()</code> trên production cho ứng dụng lên lại. Vì sao cách đó sai và phải làm gì?",
   "pa": [
    [
     "<code>repair()</code> only updates the stored checksum without re-running <code>V1</code>, so production misses the new constraint; revert <code>V1</code> and ship a new <code>V3</code> migration.",
     "<code>repair()</code> chỉ đổi checksum đã lưu mà không chạy lại <code>V1</code>, khiến production thiếu ràng buộc mới; hãy trả <code>V1</code> về cũ và thêm migration <code>V3</code> mới."
    ],
    [
     "<code>repair()</code> rolls back and re-runs <code>V1</code> and <code>V2</code>, wiping production data; set <code>spring.flyway.out-of-order=true</code> instead.",
     "<code>repair()</code> hoàn tác rồi chạy lại <code>V1</code> và <code>V2</code> làm mất dữ liệu production; hãy bật <code>spring.flyway.out-of-order=true</code>."
    ],
    [
     "<code>repair()</code> is safe because Flyway diffs the altered <code>CHECK</code> clause in <code>V1</code> and runs an automatic <code>ALTER TABLE</code> on production.",
     "Chạy <code>repair()</code> là an toàn vì Flyway so mệnh đề <code>CHECK</code> mới trong <code>V1</code> và tự sinh câu <code>ALTER TABLE</code> trên production."
    ],
    [
     "Flyway only enforces checksums when <code>validate-migration-naming=true</code> is enabled, so disabling it lets production apply <code>V1</code>.",
     "Flyway chỉ kiểm checksum khi bật <code>validate-migration-naming=true</code>, nên tắt đi sẽ cho production áp bản <code>V1</code> mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Applied versioned migrations are immutable: <code>flyway.repair()</code> only aligns checksums in <code>flyway_schema_history</code> without re-executing <code>V1</code>, masking the drift between new databases (which get the new check) and production (which keeps the old one). Revert <code>V1</code> and ship the change forward in <code>V3</code> so every environment reaches the exact same schema.",
   "gtVi": "Migration có phiên bản đã áp là bất biến: <code>flyway.repair()</code> chỉ sửa lại checksum trong <code>flyway_schema_history</code> mà không chạy lại <code>V1</code>, che giấu sự lệch schema giữa CSDL mới dựng (có ràng buộc mới) và production (vẫn giữ ràng buộc cũ). Hãy trả <code>V1</code> về bản cũ và đưa thay đổi vào <code>V3</code> để mọi môi trường đi tới cùng một schema."
  },
  {
   "ch": 8,
   "nguon": "sb-8-4-flyway-ci",
   "en": "To avoid blocking writes on a busy PostgreSQL table, you create a standalone migration <code>V6__idx_bookings_status.sql</code> containing only:<pre><code>create index concurrently idx_bookings_status on bookings (status);</code></pre>When Flyway runs it with default Spring Boot settings, startup hangs indefinitely; <code>pg_stat_activity</code> shows <code>create index concurrently</code> waiting on a <code>virtualxid</code> lock while another Flyway connection sits <code>idle in transaction</code>. What is happening and how do you fix it?",
   "vi": "Để không chặn ghi trên một bảng PostgreSQL đông người dùng, bạn tạo tệp migration đứng riêng <code>V6__idx_bookings_status.sql</code> chỉ chứa:<pre><code>create index concurrently idx_bookings_status on bookings (status);</code></pre>Khi Flyway chạy nó với mặc định của Spring Boot, ứng dụng treo mãi không xong; <code>pg_stat_activity</code> hiện <code>create index concurrently</code> đang chờ khoá <code>virtualxid</code> trong khi một kết nối khác của Flyway ở trạng thái <code>idle in transaction</code>. Chuyện gì đang xảy ra và sửa thế nào?",
   "pa": [
    [
     "<code>CREATE INDEX CONCURRENTLY</code> waits for all older transactions—including Flyway's own lock transaction; fix it with <code>spring.flyway.postgresql.transactional-lock=false</code>.",
     "<code>CREATE INDEX CONCURRENTLY</code> phải chờ mọi giao dịch cũ—gồm chính giao dịch giữ khoá của Flyway; sửa bằng <code>spring.flyway.postgresql.transactional-lock=false</code>."
    ],
    [
     "Flyway forces every SQL file to run inside a single transaction by default, so you must add <code>executeInTransaction=true</code> in <code>V6__idx_bookings_status.sql.conf</code> to let PostgreSQL release the virtual lock.",
     "Flyway mặc định ép mọi tệp SQL chạy trong một giao dịch duy nhất, nên bạn phải thêm <code>executeInTransaction=true</code> trong tệp <code>V6__idx_bookings_status.sql.conf</code> để PostgreSQL nhả khoá ảo."
    ],
    [
     "<code>CREATE INDEX CONCURRENTLY</code> acquires an <code>ACCESS EXCLUSIVE</code> lock that conflicts with Hibernate's <code>ddl-auto=validate</code> check running in parallel during Spring Boot startup.",
     "<code>CREATE INDEX CONCURRENTLY</code> đòi khoá <code>ACCESS EXCLUSIVE</code> nên xung đột với bước kiểm tra <code>ddl-auto=validate</code> của Hibernate đang chạy song song lúc Spring Boot khởi động."
    ],
    [
     "Setting <code>lock_timeout = '2s'</code> at the top of <code>V6__idx_bookings_status.sql</code> makes PostgreSQL skip waiting on older transactions and build the concurrent index immediately.",
     "Đặt <code>lock_timeout = '2s'</code> ở đầu tệp <code>V6__idx_bookings_status.sql</code> sẽ khiến PostgreSQL bỏ qua bước chờ các giao dịch cũ và dựng chỉ mục đồng thời ngay lập tức."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Flyway already detects <code>CREATE INDEX CONCURRENTLY</code> and runs the script non-transactionally, but by default Flyway locks <code>flyway_schema_history</code> using a transaction on a separate connection—so the index build self-deadlocks waiting on Flyway's own lock transaction. Setting <code>spring.flyway.postgresql.transactional-lock=false</code> switches Flyway to a session-level advisory lock and resolves the hang.",
   "gtVi": "Flyway vốn đã nhận ra <code>CREATE INDEX CONCURRENTLY</code> và chạy tệp ngoài giao dịch, nhưng mặc định nó giữ khoá trên <code>flyway_schema_history</code> trong một giao dịch ở kết nối riêng—nên lệnh dựng chỉ mục tự treo chờ chính giao dịch giữ khoá của Flyway. Đặt <code>spring.flyway.postgresql.transactional-lock=false</code> chuyển Flyway sang khoá cấp phiên là hết treo."
  },
  {
   "ch": 9,
   "nguon": "sb-9-1-security-filter-chain",
   "en": "A developer writes this <code>SecurityFilterChain</code> bean in Spring Boot 4 (Spring Security 7):<pre><code>http.authorizeHttpRequests(a -&gt; a\n        .anyRequest().authenticated()\n        .requestMatchers(HttpMethod.GET, \"/labs\").permitAll())\n    .httpBasic(Customizer.withDefaults());</code></pre>After fixing that configuration and logging in with HTTP Basic as student <code>an</code>, they print <code>auth.getAuthorities()</code> and see both <code>ROLE_STUDENT</code> and <code>FactorGrantedAuthority [authority=FACTOR_PASSWORD, ...]</code>. Which statement is right?",
   "vi": "Một lập trình viên viết bean <code>SecurityFilterChain</code> sau trong Spring Boot 4 (Spring Security 7):<pre><code>http.authorizeHttpRequests(a -&gt; a\n        .anyRequest().authenticated()\n        .requestMatchers(HttpMethod.GET, \"/labs\").permitAll())\n    .httpBasic(Customizer.withDefaults());</code></pre>Sau khi sửa cấu hình đó và đăng nhập HTTP Basic bằng tài khoản sinh viên <code>an</code>, họ in <code>auth.getAuthorities()</code> và thấy cả <code>ROLE_STUDENT</code> lẫn <code>FactorGrantedAuthority [authority=FACTOR_PASSWORD, ...]</code>. Phát biểu nào đúng?",
   "pa": [
    [
     "Startup fails with <code>IllegalStateException</code> because <code>requestMatchers</code> follows <code>anyRequest()</code>, and <code>FACTOR_PASSWORD</code> is a Spring Security 7 factor authority.",
     "Khởi động lỗi <code>IllegalStateException</code> vì <code>requestMatchers</code> đứng sau <code>anyRequest()</code>, còn <code>FACTOR_PASSWORD</code> là quyền yếu tố mới của Spring Security 7."
    ],
    [
     "The original snippet starts cleanly because Spring Security 7 sorts specific paths ahead of <code>anyRequest()</code>, while <code>FACTOR_PASSWORD</code> is a built-in role granted only by <code>InMemoryUserDetailsManager</code>.",
     "Đoạn mã ban đầu khởi động bình thường vì Spring Security 7 tự đẩy các đường dẫn cụ thể lên trước <code>anyRequest()</code>, còn <code>FACTOR_PASSWORD</code> là vai trò mặc định chỉ <code>InMemoryUserDetailsManager</code> mới cấp."
    ],
    [
     "The original snippet starts cleanly but silently blocks <code>GET /labs</code> because <code>anyRequest()</code> matches first, while <code>FACTOR_PASSWORD</code> means password encoding was bypassed with <code>{noop}</code>.",
     "Đoạn mã ban đầu vẫn chạy nhưng âm thầm chặn <code>GET /labs</code> vì <code>anyRequest()</code> khớp trước, còn <code>FACTOR_PASSWORD</code> báo hiệu mật khẩu chưa được băm mà đang dùng <code>{noop}</code>."
    ],
    [
     "The original snippet fails to compile because <code>requestMatchers</code> and <code>anyRequest</code> were removed in Spring Security 7 at the same time as <code>WebSecurityConfigurerAdapter</code>.",
     "Đoạn mã ban đầu không biên dịch được vì <code>requestMatchers</code> và <code>anyRequest</code> đã bị gỡ bỏ ở Spring Security 7 cùng đợt với <code>WebSecurityConfigurerAdapter</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Security validates rule ordering at startup and throws <code>IllegalStateException</code> if any <code>requestMatchers</code> follows <code>anyRequest()</code>—it does not silently ignore it. In Spring Security 7, <code>FactorGrantedAuthority</code> (like <code>FACTOR_PASSWORD</code> or <code>FACTOR_BEARER</code>) records the authentication factor, so code that blindly maps every authority into a role list must filter for <code>ROLE_</code>.",
   "gtVi": "Spring Security kiểm tra thứ tự luật ngay lúc khởi động và ném <code>IllegalStateException</code> nếu có <code>requestMatchers</code> đứng sau <code>anyRequest()</code> chứ không bỏ qua im lặng. Ở Spring Security 7, <code>FactorGrantedAuthority</code> (như <code>FACTOR_PASSWORD</code> hay <code>FACTOR_BEARER</code>) ghi lại yếu tố xác thực đã dùng, nên mã chuyển đổi quyền sang vai trò không được gom mù quáng mọi authority."
  },
  {
   "ch": 9,
   "nguon": "sb-9-4-jwt-filter",
   "en": "Your Spring Boot 4 API uses <code>oauth2ResourceServer(o -&gt; o.jwt(...))</code> with a properly configured HS256 <code>JwtDecoder</code> and role converter. You send four requests to an <code>ADMIN</code>-only endpoint <code>GET /admin/users</code>:<br>1) Valid token whose payload was edited to <code>\"roles\":[\"ADMIN\"]</code> without re-signing<br>2) Unsigned token with header <code>{\"alg\":\"none\"}</code><br>3) Valid token of a <code>ROLE_STUDENT</code> user<br>4) Request with no <code>Authorization</code> header<br>What HTTP statuses and RFC 6750 errors does Spring Security return?",
   "vi": "API Spring Boot 4 của bạn dùng <code>oauth2ResourceServer(o -&gt; o.jwt(...))</code> với <code>JwtDecoder</code> HS256 và bộ đổi quyền đúng chuẩn. Bạn gửi bốn request tới endpoint chỉ dành cho <code>ADMIN</code> là <code>GET /admin/users</code>:<br>1) Token thật bị sửa payload thành <code>\"roles\":[\"ADMIN\"]</code> mà giữ nguyên chữ ký cũ<br>2) Token không chữ ký có header <code>{\"alg\":\"none\"}</code><br>3) Token hợp lệ của sinh viên mang <code>ROLE_STUDENT</code><br>4) Request không có header <code>Authorization</code><br>Spring Security trả về các mã HTTP và mã lỗi RFC 6750 nào?",
   "pa": [
    [
     "Requests 1 and 2 return <code>401</code> (<code>invalid_token</code>), request 3 returns <code>403</code> (<code>insufficient_scope</code>), and request 4 returns <code>401</code> with <code>WWW-Authenticate: Bearer</code>.",
     "Request 1 và 2 trả <code>401</code> (<code>invalid_token</code>), request 3 trả <code>403</code> (<code>insufficient_scope</code>), còn request 4 trả <code>401</code> kèm <code>WWW-Authenticate: Bearer</code>."
    ],
    [
     "Request 1 returns <code>401</code>, request 2 returns <code>200</code> unless you add a custom filter rejecting <code>alg: none</code>, request 3 returns <code>403</code>, and request 4 returns <code>401</code>.",
     "Request 1 trả <code>401</code>, request 2 trả <code>200</code> trừ khi bạn viết thêm filter tự chặn <code>alg: none</code>, request 3 trả <code>403</code>, còn request 4 trả <code>401</code>."
    ],
    [
     "Requests 1, 2, 3, and 4 all return <code>401</code> (<code>invalid_token</code>), because the resource server treats a missing <code>ADMIN</code> claim the same as an invalid bearer token.",
     "Cả bốn request 1, 2, 3 và 4 đều trả <code>401</code> (<code>invalid_token</code>), vì resource server coi việc thiếu quyền <code>ADMIN</code> giống hệt một bearer token không hợp lệ."
    ],
    [
     "Requests 1 and 2 return <code>403</code> (<code>invalid_signature</code>), request 3 returns <code>403</code> (<code>insufficient_scope</code>), and request 4 returns <code>401</code> without any <code>WWW-Authenticate</code> header.",
     "Request 1 và 2 trả <code>403</code> (<code>invalid_signature</code>), request 3 trả <code>403</code> (<code>insufficient_scope</code>), còn request 4 trả <code>401</code> và không gửi header <code>WWW-Authenticate</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring's Nimbus-based <code>JwtDecoder</code> enforces the configured algorithm itself, rejecting both a tampered signature and <code>alg: none</code> with <code>401</code> and <code>WWW-Authenticate: Bearer error=\"invalid_token\"</code>. A valid token that lacks the required role passes authentication and fails authorization with <code>403</code> (<code>insufficient_scope</code>), while a missing header fails with <code>401</code> and a <code>Bearer</code> challenge.",
   "gtVi": "<code>JwtDecoder</code> của Spring (dựa trên Nimbus) tự quyết thuật toán nên từ chối cả chữ ký bị sửa lẫn <code>alg: none</code> bằng <code>401</code> kèm <code>error=\"invalid_token\"</code>. Token hợp lệ nhưng thiếu vai trò vượt qua bước xác thực và bị chặn ở bước phân quyền với <code>403</code> (<code>insufficient_scope</code>), còn thiếu header trả <code>401</code> kèm <code>WWW-Authenticate: Bearer</code>."
  },
  {
   "ch": 9,
   "nguon": "sb-9-5-refresh-token",
   "en": "To implement refresh-token reuse detection inside a <code>@Transactional</code> service method, a developer writes:<pre><code>if (row.usedAt() != null) {\n    db.sql(\"update refresh_tokens set revoked_at = now() where family = ? and revoked_at is null\")\n      .param(row.family()).update();\n    throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, \"reused token\");\n}</code></pre>An attacker replays an already-rotated token <code>RT1</code>. The endpoint returns <code>401</code> and logs that 2 tokens were revoked, yet <code>RT2</code> (from the same family) still succeeds with <code>200</code> right afterward. Why?",
   "vi": "Để phát hiện dùng lại refresh token bên trong một hàm service <code>@Transactional</code>, một lập trình viên viết:<pre><code>if (row.usedAt() != null) {\n    db.sql(\"update refresh_tokens set revoked_at = now() where family = ? and revoked_at is null\")\n      .param(row.family()).update();\n    throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, \"reused token\");\n}</code></pre>Kẻ tấn công dùng lại token <code>RT1</code> đã xoay. Endpoint trả <code>401</code> và log báo đã thu hồi 2 token, nhưng ngay sau đó <code>RT2</code> (cùng họ) vẫn gọi <code>/auth/refresh</code> thành công với <code>200</code>. Vì sao?",
   "pa": [
    [
     "<code>ResponseStatusException</code> is unchecked, so throwing it rolls back the <code>@Transactional</code> method and undoes the <code>revoked_at</code> update; return a status result instead.",
     "<code>ResponseStatusException</code> là lỗi unchecked, nên ném nó làm <code>@Transactional</code> rollback và huỷ lệnh cập nhật <code>revoked_at</code>; hãy trả về trạng thái thay vì ném lỗi."
    ],
    [
     "<code>SELECT ... FOR UPDATE</code> locks only <code>RT1</code>'s row, so PostgreSQL skips updating <code>RT2</code> in the same <code>WHERE family = ?</code> statement.",
     "<code>SELECT ... FOR UPDATE</code> chỉ khoá dòng của <code>RT1</code> nên PostgreSQL bỏ qua không cập nhật <code>RT2</code> trong câu <code>WHERE family = ?</code>."
    ],
    [
     "<code>RT2</code> still works because JWTs are stateless and <code>revoked_at</code> only takes effect after the 60-second clock skew window.",
     "<code>RT2</code> vẫn chạy được vì JWT là stateless và cột <code>revoked_at</code> chỉ có hiệu lực sau hết 60 giây độ lệch đồng hồ."
    ],
    [
     "<code>JdbcClient.update()</code> buffers writes until <code>flush()</code> is called manually, so throwing early stops the <code>UPDATE</code> from running.",
     "<code>JdbcClient.update()</code> giữ lệnh ghi trong bộ đệm tới khi gọi <code>flush()</code>, nên ném lỗi sớm khiến câu <code>UPDATE</code> không chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring rolls back a <code>@Transactional</code> method on any unchecked exception, and <code>ResponseStatusException</code> extends <code>RuntimeException</code>—so the revocation <code>UPDATE</code> is silently undone even though the log line ran and the client received <code>401</code>. Returning a typed outcome (or revoking in a separate committed transaction) ensures the entire token family stays revoked; unlike JWT access tokens, refresh tokens ARE checked against the database.",
   "gtVi": "Spring tự động rollback phương thức <code>@Transactional</code> khi có ngoại lệ unchecked thoát ra, mà <code>ResponseStatusException</code> kế thừa <code>RuntimeException</code>—nên câu <code>UPDATE</code> thu hồi bị huỷ âm thầm dù log đã in và client nhận <code>401</code>. Trả về một kết quả trạng thái (hoặc commit việc thu hồi ở giao dịch riêng) mới giữ cả họ token bị khoá; khác với access token JWT, refresh token luôn được đối chiếu với CSDL."
  },
  {
   "ch": 10,
   "nguon": "sb-10-2-idor",
   "en": "In a booking API protected only by <code>anyRequest().authenticated()</code>, student Lan can read An's booking via <code>GET /bookings/18</code> (IDOR/BOLA) and approve it via <code>PATCH /bookings/18/approve</code> even though approval is admin-only (BFLA). A teammate suggests switching booking IDs from sequential integers to random <code>UUID v4</code> to close the hole. Choose TWO accurate statements.",
   "vi": "Trong một API đặt phòng chỉ bảo vệ bằng <code>anyRequest().authenticated()</code>, sinh viên Lan xem được lượt của An qua <code>GET /bookings/18</code> (IDOR/BOLA) và duyệt được qua <code>PATCH /bookings/18/approve</code> dù chức năng duyệt chỉ dành cho admin (BFLA). Một bạn đề xuất đổi ID từ số tăng dần sang <code>UUID v4</code> ngẫu nhiên để vá hẳn lỗ hổng. Chọn HAI phát biểu đúng.",
   "pa": [
    [
     "Random UUIDs hinder blind ID enumeration but do not fix IDOR/BOLA, because any leaked ID (from logs, shared links, or another endpoint) remains accessible without server-side ownership checks.",
     "UUID ngẫu nhiên làm khó việc dò lặp ID nhưng không vá được IDOR/BOLA, vì bất kỳ ID nào bị lộ (từ log, đường dẫn chia sẻ hay endpoint khác) vẫn truy cập được nếu server không kiểm quyền sở hữu."
    ],
    [
     "Closing both holes requires enforcing ownership on the object (via <code>@PreAuthorize</code> or a <code>WHERE ... AND owner = :me</code> query returning a consistent 403 or 404) and enforcing a role check such as <code>hasRole('ADMIN')</code> on approve.",
     "Để vá cả hai lỗ cần kiểm quyền sở hữu ở tầng đối tượng (qua <code>@PreAuthorize</code> hoặc mệnh đề <code>WHERE ... AND owner = :me</code> trả nhất quán 403 hoặc 404) và kiểm vai trò như <code>hasRole('ADMIN')</code> cho chức năng duyệt."
    ],
    [
     "Switching to <code>UUID v4</code> completely resolves BOLA because Spring Security's <code>AuthorizationFilter</code> verifies that random UUID path variables belong to the authenticated JWT subject.",
     "Đổi sang <code>UUID v4</code> giải quyết dứt điểm BOLA vì <code>AuthorizationFilter</code> của Spring Security tự đối chiếu tham số đường dẫn dạng UUID ngẫu nhiên với subject trong JWT đang đăng nhập."
    ],
    [
     "Returning <code>403 Forbidden</code> when another user's booking exists and <code>404 Not Found</code> when an ID does not exist is recommended because it prevents attackers from learning which IDs exist.",
     "Nên trả <code>403 Forbidden</code> khi lượt đặt của người khác có tồn tại và <code>404 Not Found</code> khi ID không tồn tại, vì cách tách mã này ngăn kẻ tấn công biết được ID nào đang có trong bảng."
    ],
    [
     "Hiding the Approve button and filtering out other students' bookings in the React frontend is sufficient once <code>anyRequest().authenticated()</code> blocks unauthenticated requests.",
     "Ẩn nút Duyệt và chỉ hiển thị lượt đặt của chính sinh viên trên giao diện React là đủ an toàn một khi backend đã có <code>anyRequest().authenticated()</code> chặn người chưa đăng nhập."
    ]
   ],
   "so_dung": 2,
   "gtEn": "UUIDs are a useful secondary layer against sequential scraping, never an authorization control; real protection requires server-side object ownership checks (BOLA) and role checks on privileged actions (BFLA). Returning <code>403</code> for existing foreign IDs and <code>404</code> for missing IDs actually leaks existence—both cases should return the same status code.",
   "gtVi": "UUID chỉ là lớp phụ chống dò tuần tự chứ không bao giờ thay được kiểm tra phân quyền; vá thật sự đòi hỏi server kiểm quyền sở hữu đối tượng (chống BOLA) và kiểm vai trò trên hành động nhạy cảm (chống BFLA). Trả <code>403</code> cho ID người khác và <code>404</code> cho ID không tồn tại ngược lại còn để lộ ID nào có thật—cả hai trường hợp phải trả cùng một mã trạng thái."
  },
  {
   "ch": 10,
   "nguon": "sb-10-5-rate-limit-secret",
   "en": "A developer accidentally commits the production <code>labflow.jwt.secret</code> inside <code>application.properties</code> and pushes to the team's Git repository. Five minutes later they push a second commit replacing the hardcoded key with <code>${LABFLOW_JWT_SECRET}</code>, so the latest working tree is clean. What is the true security state and the mandatory FIRST response?",
   "vi": "Một lập trình viên lỡ commit thẳng <code>labflow.jwt.secret</code> của production vào <code>application.properties</code> rồi push lên kho Git của nhóm. Năm phút sau họ push commit thứ hai thay khoá đó bằng <code>${LABFLOW_JWT_SECRET}</code> nên cây thư mục hiện tại đã sạch. Tình trạng bảo mật thật sự và bước xử lý ĐẦU TIÊN bắt buộc là gì?",
   "pa": [
    [
     "The key remains in Git history (tools like <code>gitleaks</code> find it immediately); rotate the JWT signing key and invalidate old sessions before any history cleanup.",
     "Khoá vẫn nằm trong lịch sử Git (công cụ như <code>gitleaks</code> quét ra ngay); phải xoay khoá ký JWT và vô hiệu phiên cũ trước khi tính chuyện dọn lịch sử."
    ],
    [
     "Rewriting history with <code>git filter-repo</code> and force-pushing removes the key everywhere, so rotating the JWT key is unnecessary.",
     "Dùng <code>git filter-repo</code> rồi force-push sẽ xoá sạch khoá ở mọi máy đã clone, nên không cần xoay khoá JWT."
    ],
    [
     "Because the second commit removed the key from <code>HEAD</code>, new builds are safe unless <code>/actuator/env</code> is also exposed.",
     "Vì commit hai đã gỡ khoá khỏi <code>HEAD</code> nên bản build mới an toàn, chỉ rủi ro khi <code>/actuator/env</code> bị mở công khai."
    ],
    [
     "Keeping the Git repo private prevents exploitation, so adding a pre-commit hook for future commits is enough without rotating.",
     "Giữ kho Git ở chế độ riêng tư ngăn được khai thác, nên chỉ cần cài pre-commit hook mà không cần đổi khoá hiện tại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Deleting a secret in a follow-up commit never removes it from earlier commits in Git history—anyone with repo access or a compromised clone can extract it instantly with <code>gitleaks</code>. The mandatory first step is to treat the secret as compromised and rotate it immediately (checking logs for misuse); rewriting history with <code>git filter-repo</code> is only optional cleanup afterward and cannot revoke copies already pulled.",
   "gtVi": "Xoá bí mật ở commit sau không hề xoá nó khỏi commit trước trong lịch sử Git—ai có quyền đọc kho hay có bản clone bị lộ đều trích ra ngay bằng <code>gitleaks</code>. Bước đầu tiên bắt buộc là coi khoá đã lộ và xoay khoá ngay lập tức (kèm soát log xem có bị dùng chưa); viết lại lịch sử bằng <code>git filter-repo</code> chỉ là bước dọn phụ sau đó và không thể thu hồi các bản sao đã bị kéo về."
  },
  {
   "ch": 11,
   "nguon": "sb-11-1-junit5",
   "en": "A developer adds <code>@TestInstance(TestInstance.Lifecycle.PER_CLASS)</code> to a JUnit Jupiter test class so <code>@BeforeAll</code> does not need to be <code>static</code>, and keeps a field <code>List&lt;String&gt; created = new ArrayList&lt;&gt;();</code> that each <code>@Test</code> appends to without clearing in <code>@BeforeEach</code>. What happens on CI, and what is the right fix?",
   "vi": "Một lập trình viên thêm <code>@TestInstance(TestInstance.Lifecycle.PER_CLASS)</code> vào lớp test JUnit Jupiter để <code>@BeforeAll</code> không cần <code>static</code>, và giữ trường <code>List&lt;String&gt; created = new ArrayList&lt;&gt;();</code> mà mỗi hàm <code>@Test</code> thêm phần tử vào nhưng không xoá trong <code>@BeforeEach</code>. Chuyện gì xảy ra trên CI, và sửa thế nào cho đúng?",
   "pa": [
    [
     "JUnit reuses one test instance across methods, so <code>created</code> leaks state and tests become order-dependent; keep default <code>PER_METHOD</code> or clear it in <code>@BeforeEach</code>.",
     "JUnit dùng chung một đối tượng test cho mọi hàm nên <code>created</code> rò trạng thái và test phụ thuộc thứ tự; giữ mặc định <code>PER_METHOD</code> hoặc xoá trong <code>@BeforeEach</code>."
    ],
    [
     "JUnit fails to start the class because <code>PER_CLASS</code> forbids mutable instance fields unless they are marked <code>static</code> or wrapped in a thread-safe collection.",
     "JUnit không khởi chạy được lớp test vì <code>PER_CLASS</code> cấm mọi trường thay đổi được trừ khi khai báo <code>static</code> hoặc dùng collection an toàn đa luồng."
    ],
    [
     "JUnit still creates a fresh instance before each <code>@Test</code> method and only reuses the object for <code>@BeforeAll</code>, so <code>created</code> stays empty at the start of every test.",
     "JUnit vẫn tạo đối tượng mới trước mỗi hàm <code>@Test</code> và chỉ dùng chung đối tượng cho <code>@BeforeAll</code>, nên <code>created</code> luôn rỗng khi bắt đầu từng test."
    ],
    [
     "The shared list causes order issues, so adding <code>@TestMethodOrder(MethodOrderer.MethodName.class)</code> is the recommended way to keep stateful tests reliable on CI.",
     "Danh sách dùng chung gây lệch thứ tự nên gắn thêm <code>@TestMethodOrder(MethodOrderer.MethodName.class)</code> là cách chuẩn để giữ test có trạng thái chạy ổn định trên CI."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default JUnit Jupiter uses <code>PER_METHOD</code>, creating a new test instance for every test method so instance fields reset automatically. With <code>PER_CLASS</code>, a single instance is reused across all tests, so mutable fields leak state and cause flaky, order-dependent failures. Pinning execution order with <code>@TestMethodOrder</code> only hides coupling between tests; isolated tests should either use <code>PER_METHOD</code> or reset shared fields in <code>@BeforeEach</code>.",
   "gtVi": "Mặc định JUnit Jupiter dùng vòng đời <code>PER_METHOD</code>, tạo đối tượng mới cho mỗi phương thức test nên các trường tự về trạng thái ban đầu. Khi chuyển sang <code>PER_CLASS</code>, một đối tượng phục vụ mọi test nên trường có thể sửa sẽ truyền trạng thái sang test sau và hỏng tuỳ thứ tự chạy. Dùng <code>@TestMethodOrder</code> chỉ che giấu việc test phụ thuộc nhau; cách đúng là giữ <code>PER_METHOD</code> hoặc dọn sạch trường trong <code>@BeforeEach</code>."
  },
  {
   "ch": 11,
   "nguon": "sb-11-4-testcontainers",
   "en": "In a <code>@SpringBootTest</code> with a Testcontainers PostgreSQL database, you insert a temporary lab record and then launch 10 threads via <code>ExecutorService</code> and <code>CountDownLatch</code> to book the same time slot concurrently. To avoid manual cleanup in <code>@AfterEach</code>, you annotate the test method with <code>@Transactional</code>. What happens when the test runs?",
   "vi": "Trong một <code>@SpringBootTest</code> dùng PostgreSQL của Testcontainers, bạn chèn một phòng lab tạm rồi chạy 10 luồng qua <code>ExecutorService</code> và <code>CountDownLatch</code> để cùng đặt một khung giờ. Để đỡ phải dọn tay trong <code>@AfterEach</code>, bạn gắn <code>@Transactional</code> lên phương thức test. Chuyện gì xảy ra khi chạy?",
   "pa": [
    [
     "Worker threads run separate transactions that cannot see the uncommitted lab row, and their commits are not rolled back; drop <code>@Transactional</code> and clean up in <code>@AfterEach</code>.",
     "Luồng con chạy giao dịch riêng nên không thấy phòng chưa commit, và dòng chúng commit không bị rollback; bỏ <code>@Transactional</code> và dọn ở <code>@AfterEach</code>."
    ],
    [
     "Spring automatically propagates the test thread's active transaction across all threads spawned by <code>ExecutorService</code>, so all 10 bookings succeed and roll back cleanly at the end.",
     "Spring tự động truyền giao dịch đang mở của luồng test sang mọi luồng con trong <code>ExecutorService</code>, nên cả 10 lượt đặt đều chạy được và tự rollback sạch khi test kết thúc."
    ],
    [
     "<code>@SpringBootTest</code> ignores <code>@Transactional</code> on test methods unless <code>@DataJpaTest</code> is also present, so the test runs normally and leaves no rows behind in PostgreSQL.",
     "<code>@SpringBootTest</code> bỏ qua <code>@Transactional</code> trên phương thức test trừ khi có thêm <code>@DataJpaTest</code>, nên test chạy bình thường và không để lại dòng thừa trong PostgreSQL."
    ],
    [
     "Testcontainers pauses the PostgreSQL container while a test transaction is open, causing <code>CountDownLatch.await()</code> to time out after 10 seconds with a connection error.",
     "Testcontainers tạm dừng container PostgreSQL trong lúc giao dịch test đang mở, làm <code>CountDownLatch.await()</code> hết giờ sau 10 giây với lỗi mất kết nối tới cơ sở dữ liệu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring binds a transaction to the current thread, so worker threads in an <code>ExecutorService</code> open independent database transactions. Under PostgreSQL's default isolation, those threads cannot see uncommitted setup rows from the test thread, and any transactions they commit survive the test thread's rollback. Concurrency tests on <code>@SpringBootTest</code> must run non-transactionally and clean up committed rows explicitly (for example in <code>@AfterEach</code>).",
   "gtVi": "Spring gắn giao dịch vào luồng hiện tại, nên các luồng làm việc trong <code>ExecutorService</code> mở các giao dịch độc lập. Ở mức cô lập mặc định của PostgreSQL, chúng không thấy dữ liệu chưa commit của luồng test, còn dữ liệu chúng tự commit lại không bị rollback khi test kết thúc. Test đồng thời với <code>@SpringBootTest</code> không được gắn <code>@Transactional</code> và phải tự dọn dữ liệu trong <code>@AfterEach</code>."
  },
  {
   "ch": 12,
   "nguon": "sb-12-1-openapi-spring",
   "en": "Your Spring Boot 4 API uses <code>springdoc-openapi-starter-webmvc-ui</code>, and React generates types via <code>openapi-typescript</code>. The generated <code>BookingView</code> marks every field optional (<code>id?: number</code>), and two controllers both have a <code>mine()</code> method, producing <code>mine</code> and <code>mine_1</code>. What is the cleanest fix?",
   "vi": "API Spring Boot 4 của bạn dùng <code>springdoc-openapi-starter-webmvc-ui</code>, còn React sinh kiểu bằng <code>openapi-typescript</code>. Kiểu <code>BookingView</code> sinh ra đánh dấu mọi trường đều tuỳ chọn (<code>id?: number</code>), và hai controller cùng có hàm <code>mine()</code> nên sinh ra <code>mine</code> và <code>mine_1</code>. Cách sửa gọn nhất là gì?",
   "pa": [
    [
     "Declare <code>@Schema(requiredProperties = {...})</code> on <code>BookingView</code> and give each endpoint an explicit unique <code>@Operation(operationId = \"...\")</code>.",
     "Khai báo <code>@Schema(requiredProperties = {...})</code> trên <code>BookingView</code> và đặt <code>@Operation(operationId = \"...\")</code> tường minh, duy nhất cho từng endpoint."
    ],
    [
     "Edit the generated <code>api-types.ts</code> to remove every <code>?</code> and rename <code>mine_1</code>, then configure <code>springdoc.default-produces-media-type=application/json</code>.",
     "Sửa thẳng tệp <code>api-types.ts</code> vừa sinh để xoá các dấu <code>?</code> và đổi tên <code>mine_1</code>, rồi đặt thêm <code>springdoc.default-produces-media-type=application/json</code>."
    ],
    [
     "Return JPA <code>@Entity</code> classes with <code>@Column(nullable = false)</code> instead of records, and move the two controllers into separate Java packages.",
     "Trả thẳng các lớp JPA <code>@Entity</code> có <code>@Column(nullable = false)</code> thay cho record, và tách hai controller ra hai package Java khác nhau."
    ],
    [
     "Add <code>oasdiff breaking</code> to CI so it rewrites optional response properties to required ones and deduplicates colliding <code>operationId</code> values during the build.",
     "Thêm <code>oasdiff breaking</code> vào bước CI để công cụ này tự đổi các trường phản hồi tuỳ chọn thành bắt buộc và tách các <code>operationId</code> trùng nhau lúc build."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default springdoc leaves <code>required</code> empty on response DTOs and derives <code>operationId</code> from Java method names (appending <code>_1</code> on collisions). Adding <code>@Schema(requiredProperties = ...)</code> on the response record and explicit <code>@Operation(operationId = ...)</code> values fixes the contract at the source. Hand-editing <code>api-types.ts</code> gets wiped out on the next codegen run, and <code>oasdiff</code> only compares specs rather than modifying them.",
   "gtVi": "Mặc định springdoc để trống danh sách <code>required</code> trên DTO trả về và lấy tên phương thức Java làm <code>operationId</code> (thêm <code>_1</code> khi trùng). Ghi <code>@Schema(requiredProperties = ...)</code> trên record phản hồi và đặt <code>@Operation(operationId = ...)</code> tường minh giải quyết tận gốc trên hợp đồng. Sửa tay <code>api-types.ts</code> sẽ bị ghi đè ở lần sinh kế tiếp, còn <code>oasdiff</code> chỉ so sánh hai bản đặc tả chứ không sửa tài liệu."
  },
  {
   "ch": 12,
   "nguon": "sb-12-4-gan-vao-react",
   "en": "In a React frontend talking to a Spring Boot API, a teammate's client middleware logs the user out on both <code>401</code> and <code>403</code>, and their booking form calls <code>crypto.randomUUID()</code> inside <code>onSubmit</code> to build the <code>Idempotency-Key</code> header. What two bugs will users experience?",
   "vi": "Trong frontend React gọi API Spring Boot, middleware của một bạn đăng xuất người dùng khi gặp cả <code>401</code> lẫn <code>403</code>, còn form đặt phòng gọi <code>crypto.randomUUID()</code> ngay bên trong <code>onSubmit</code> để tạo header <code>Idempotency-Key</code>. Người dùng sẽ gặp hai lỗi nào?",
   "pa": [
    [
     "<code>403</code> wrongly logs signed-in users out, and retrying after a dropped response sends a new key that cannot replay the saved booking.",
     "<code>403</code> đá người đã đăng nhập ra màn login, và bấm lại sau rớt mạng gửi khoá mới nên không phát lại được lượt đã lưu."
    ],
    [
     "Expired tokens (<code>401</code>) stay logged in, and generating a UUID inside <code>onSubmit</code> triggers a CORS preflight failure.",
     "Token hết hạn (<code>401</code>) giữ đăng nhập mãi, và sinh UUID trong <code>onSubmit</code> làm hỏng preflight CORS."
    ],
    [
     "<code>403</code> leaks the user's JWT into <code>localStorage</code>, and Spring rejects UUIDs from <code>crypto.randomUUID()</code> as too short.",
     "<code>403</code> làm lộ JWT vào <code>localStorage</code>, và Spring từ chối UUID từ <code>crypto.randomUUID()</code> vì quá ngắn."
    ],
    [
     "The browser caches <code>403</code> responses indefinitely, and reusing the same key after editing form fields would cause Spring to overwrite the previous booking in place.",
     "Trình duyệt cache phản hồi <code>403</code> vĩnh viễn, còn dùng lại cùng một khoá sau khi sửa ô nhập sẽ khiến Spring ghi đè trực tiếp lên lượt đặt cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>401</code> means the session is missing or expired (so logging out or refreshing is right), whereas <code>403</code> means the user is authenticated but lacks permission — logging them out hides the real error. Likewise, an <code>Idempotency-Key</code> must be created once per user intent (for example in a <code>useRef</code>, rotated only on form edits or success); minting a fresh UUID inside <code>onSubmit</code> breaks safe retries when a response is lost after the server saves.",
   "gtVi": "<code>401</code> nghĩa là phiên thiếu hoặc hết hạn (cần đăng xuất hoặc làm mới), còn <code>403</code> là đã đăng nhập nhưng không đủ quyền — đăng xuất lúc gặp <code>403</code> sẽ che mất lỗi thật. Tương tự, <code>Idempotency-Key</code> phải sinh một lần cho mỗi ý định đặt (giữ trong <code>useRef</code>, chỉ đổi khi sửa form hoặc đặt xong); sinh UUID mới trong <code>onSubmit</code> khiến lần bấm lại sau rớt mạng gửi khoá khác và mất tác dụng chống trùng."
  },
  {
   "ch": 13,
   "nguon": "sb-13-2-redis-cache",
   "en": "You declare a custom <code>@Bean RedisCacheConfiguration</code> in Spring Boot 4 to store JSON instead of JDK serialized bytes. After deploying, <code>spring.cache.redis.time-to-live=5m</code> in <code>application.properties</code> stops working, and when Redis freezes, <code>GET /api/v1/labs/IOT-01</code> hangs for ~60 seconds before returning HTTP <code>500</code>. What fixes both issues?",
   "vi": "Bạn khai báo một <code>@Bean RedisCacheConfiguration</code> riêng trong Spring Boot 4 để lưu JSON thay vì tuần tự hoá JDK. Sau khi deploy, <code>spring.cache.redis.time-to-live=5m</code> trong <code>application.properties</code> không còn tác dụng, và khi Redis bị treo, <code>GET /api/v1/labs/IOT-01</code> đứng hình khoảng 60 giây rồi trả HTTP <code>500</code>. Cách sửa nào giải quyết cả hai?",
   "pa": [
    [
     "Set <code>.entryTtl(...)</code> on your bean, lower <code>spring.data.redis.timeout</code> (e.g. <code>500ms</code>), and register a <code>CacheErrorHandler</code> so reads fall back to DB.",
     "Gọi <code>.entryTtl(...)</code> trên bean đó, hạ <code>spring.data.redis.timeout</code> (vd <code>500ms</code>), và thêm <code>CacheErrorHandler</code> để đọc thẳng CSDL."
    ],
    [
     "Move <code>spring.cache.redis.time-to-live=5m</code> to <code>application-prod.properties</code>, switch to <code>enableUnsafeDefaultTyping()</code>, and set <code>spring.cache.type=simple</code>.",
     "Chuyển <code>spring.cache.redis.time-to-live=5m</code> sang <code>application-prod.properties</code>, bật <code>enableUnsafeDefaultTyping()</code>, và đặt <code>spring.cache.type=simple</code>."
    ],
    [
     "Add <code>unless = \"#result == null\"</code> on <code>@Cacheable</code>, raise <code>connect-timeout=60s</code>, and catch <code>RedisException</code> in the controller.",
     "Gắn <code>unless = \"#result == null\"</code> lên <code>@Cacheable</code>, tăng <code>connect-timeout=60s</code>, và bắt <code>RedisException</code> ở controller."
    ],
    [
     "Add <code>@Transactional</code> on the <code>@Cacheable</code> method so Spring retries Redis for 5 minutes, and wrap the controller in <code>RedisCacheManagerBuilder.transactionAware()</code>.",
     "Thêm <code>@Transactional</code> lên <code>@Cacheable</code> để Spring tự thử lại Redis 5 phút, và bật <code>transactionAware()</code> cho cache manager."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Once you define a custom <code>RedisCacheConfiguration</code> bean, Boot no longer applies <code>spring.cache.redis.time-to-live</code> or key prefixes automatically, so you must set TTL on the bean itself. Lettuce also defaults to a 60-second command timeout and Spring's default cache error handler rethrows exceptions; shortening <code>spring.data.redis.timeout</code> and registering a <code>CacheErrorHandler</code> via <code>CachingConfigurer</code> keeps the API serving from PostgreSQL when Redis stalls.",
   "gtVi": "Khi bạn tự khai báo bean <code>RedisCacheConfiguration</code>, Spring Boot không còn tự áp dụng <code>spring.cache.redis.time-to-live</code> nên phải đặt <code>.entryTtl(...)</code> trực tiếp trên bean đó. Đồng thời Lettuce mặc định chờ lệnh tới 60 giây và handler lỗi mặc định của Spring Cache ném exception ra ngoài thành 500; hạ <code>spring.data.redis.timeout</code> cùng một <code>CacheErrorHandler</code> giúp API hỏng nhanh ở cache và đọc thẳng từ PostgreSQL."
  },
  {
   "ch": 13,
   "nguon": "sb-13-3-cache-invalidation",
   "en": "Two Spring Boot 4 instances share Redis (Spring Data Redis 4.1.2). After a deployment, 50 expensive report keys are populated within the same second with a fixed 10-minute TTL; 10 minutes later they all expire together and trigger a stampede on PostgreSQL. Choose TWO measures that genuinely mitigate this across both instances.",
   "vi": "Hai instance Spring Boot 4 dùng chung Redis (Spring Data Redis 4.1.2). Sau khi deploy, 50 khoá báo cáo đắt tiền được nạp trong cùng một giây với TTL cố định 10 phút; 10 phút sau chúng cùng hết hạn gây bùng tải xuống PostgreSQL. Chọn HAI biện pháp thực sự giảm bùng tải trên cả hai instance.",
   "pa": [
    [
     "Add random jitter to each entry's TTL via a custom <code>RedisCacheWriter.TtlFunction</code> so keys created together expire at staggered times.",
     "Cộng thêm độ lệch ngẫu nhiên (jitter) vào TTL bằng <code>RedisCacheWriter.TtlFunction</code> để các khoá tạo cùng lúc không hết hạn cùng giây."
    ],
    [
     "Combine <code>@Cacheable(..., sync = true)</code> with <code>RedisCacheWriter.lockingRedisCacheWriter(cf)</code> on that expensive cache, accepting per-cache locking in Redis.",
     "Kết hợp <code>@Cacheable(..., sync = true)</code> với <code>RedisCacheWriter.lockingRedisCacheWriter(cf)</code> cho cache đắt đó, chấp nhận khoá theo tên cache trong Redis."
    ],
    [
     "Add <code>sync = true</code> to <code>@Cacheable</code> while keeping Boot's default <code>RedisCacheManager</code>, since its default writer acquires a per-key lock in Redis automatically.",
     "Chỉ thêm <code>sync = true</code> lên <code>@Cacheable</code> và giữ nguyên <code>RedisCacheManager</code> mặc định của Boot vì writer mặc định đã tự khoá từng khoá trong Redis."
    ],
    [
     "Replace <code>@Cacheable</code> with <code>@CachePut</code> on the report read method so only the first thread queries PostgreSQL while the rest wait for Redis.",
     "Đổi <code>@Cacheable</code> thành <code>@CachePut</code> trên phương thức đọc báo cáo để chỉ luồng đầu tiên truy vấn PostgreSQL còn các luồng khác chờ Redis."
    ],
    [
     "Enable <code>RedisCacheManagerBuilder.transactionAware()</code> so Spring deduplicates concurrent cache misses and runs only one SQL query after commit.",
     "Bật <code>RedisCacheManagerBuilder.transactionAware()</code> để Spring gom các lần trượt cache đồng thời thành một câu truy vấn SQL duy nhất sau commit."
    ]
   ],
   "so_dung": 2,
   "gtEn": "TTL jitter spreads expirations over a window so keys written together do not expire in one spike, and <code>sync = true</code> paired with <code>lockingRedisCacheWriter</code> lets one instance compute while others wait (at the cost of a per-cache lock key). With Spring Data Redis 4.1.2's default non-locking writer, <code>sync = true</code> alone still lets 50 concurrent misses run 50 queries, while <code>@CachePut</code> always executes the method and <code>transactionAware()</code> only defers writes/evictions until commit.",
   "gtVi": "Thêm độ lệch ngẫu nhiên (jitter) vào TTL giúp các khoá không cùng hết hạn một lúc, còn <code>sync = true</code> đi cùng <code>lockingRedisCacheWriter</code> chỉ cho một instance tính lại (đổi lại khoá theo tên cache trong Redis). Với writer mặc định của Spring Data Redis 4.1.2, riêng <code>sync = true</code> vẫn để 50 lần trượt chạy 50 truy vấn, còn <code>@CachePut</code> luôn chạy lại hàm và <code>transactionAware()</code> chỉ hoãn ghi/xoá tới sau commit."
  },
  {
   "ch": 14,
   "nguon": "sb-14-2-scheduled",
   "en": "Two app instances using ShedLock with PostgreSQL (<code>JdbcTemplateLockProvider</code>) run a daily reminder job annotated with <code>@Scheduled(cron = \"0 0 7 * * MON-FRI\", zone = \"Asia/Ho_Chi_Minh\")</code> and <code>@SchedulerLock(name = \"remind\", lockAtMostFor = \"PT1M\")</code>, with no <code>lockAtLeastFor</code>. On peak Mondays the job takes 3 minutes; on quiet days it finishes in 200 ms, and the two hosts' clocks drift by 1 second. What two issues can occur, and how do you fix them?",
   "vi": "Hai instance dùng ShedLock với PostgreSQL (<code>JdbcTemplateLockProvider</code>) chạy job nhắc lịch gắn <code>@Scheduled(cron = \"0 0 7 * * MON-FRI\", zone = \"Asia/Ho_Chi_Minh\")</code> và <code>@SchedulerLock(name = \"remind\", lockAtMostFor = \"PT1M\")</code>, không đặt <code>lockAtLeastFor</code>. Thứ Hai cao điểm job chạy mất 3 phút; ngày vắng chỉ mất 200 ms, còn đồng hồ hai máy lệch nhau 1 giây. Hai lỗi nào có thể xảy ra và sửa ra sao?",
   "pa": [
    [
     "The lock expires mid-run on peak days and releases too early on quiet days; raise <code>lockAtMostFor</code> above max runtime, set <code>lockAtLeastFor</code>, and use <code>usingDbTime()</code>.",
     "Khoá hết hạn giữa chừng vào ngày cao điểm và nhả quá sớm vào ngày vắng; tăng <code>lockAtMostFor</code> quá thời gian chạy tối đa, thêm <code>lockAtLeastFor</code> và bật <code>usingDbTime()</code>."
    ],
    [
     "ShedLock kills the JVM thread at 1 minute on peak days and skips the next weekday on quiet days; set <code>spring.task.scheduling.pool.size=2</code> and remove <code>zone</code>.",
     "ShedLock ngắt luồng ở phút thứ nhất ngày cao điểm và bỏ qua ngày thường kế tiếp; đặt <code>spring.task.scheduling.pool.size=2</code> và bỏ <code>zone</code>."
    ],
    [
     "The 6-field Spring cron fails on startup and <code>@SchedulerLock</code> only locks within one JVM; switch to a 5-field Linux cron and <code>fixedDelay</code>.",
     "Cron 6 trường của Spring lỗi lúc khởi động và <code>@SchedulerLock</code> chỉ khoá trong một JVM; đổi sang cron 5 trường kiểu Linux và <code>fixedDelay</code>."
    ],
    [
     "ShedLock automatically extends <code>lockAtMostFor</code> while the method is running, so peak days are safe, and only quiet days fail because PostgreSQL rejects sub-second inserts into the lock table.",
     "ShedLock tự động gia hạn <code>lockAtMostFor</code> khi phương thức còn đang chạy nên ngày cao điểm an toàn, chỉ ngày vắng lỗi vì PostgreSQL từ chối lệnh chèn dưới một giây vào bảng khoá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "ShedLock does not interrupt a running method or auto-extend locks: if the job takes 3 minutes while <code>lockAtMostFor</code> is 1 minute, the second instance can acquire the expired lock and duplicate reminders. Conversely, when the job finishes in 200 ms with no <code>lockAtLeastFor</code>, instance A releases the lock before instance B's 1-second-slower clock triggers the same 07:00 tick. Setting a generous <code>lockAtMostFor</code>, a short <code>lockAtLeastFor</code>, and <code>usingDbTime()</code> on <code>JdbcTemplateLockProvider</code> (plus idempotent per-row updates) prevents both.",
   "gtVi": "ShedLock không tự gia hạn khoá và cũng không dừng luồng đang chạy: nếu job mất 3 phút mà <code>lockAtMostFor</code> chỉ 1 phút, khoá sẽ hết hạn giữa chừng và instance kia có thể giành khoá chạy trùng. Ngược lại, khi job xong trong 200 ms mà thiếu <code>lockAtLeastFor</code>, instance A nhả khoá trước khi đồng hồ lệch 1 giây của instance B chạm mốc 07:00 nên B chạy thêm lượt nữa. Tăng <code>lockAtMostFor</code>, thêm <code>lockAtLeastFor</code> và bật <code>usingDbTime()</code> trên <code>JdbcTemplateLockProvider</code> (cùng xử lý idempotent theo từng dòng) sẽ chặn được cả hai."
  },
  {
   "ch": 14,
   "nguon": "sb-14-4-outbox",
   "en": "To prevent duplicate messages if an outbox relay crashes right after publishing to RabbitMQ, a teammate proposes committing <code>UPDATE outbox SET sent_at = now()</code> <em>before</em> calling <code>rabbit.convertAndSend(...)</code>. Why is this change dangerous, and what is the right outbox contract?",
   "vi": "Để khỏi gửi tin trùng nếu relay outbox sập ngay sau khi đẩy sang RabbitMQ, một đồng đội đề xuất commit <code>UPDATE outbox SET sent_at = now()</code> <em>trước</em> khi gọi <code>rabbit.convertAndSend(...)</code>. Vì sao cách này nguy hiểm, và hợp đồng outbox đúng là gì?",
   "pa": [
    [
     "A crash after marking <code>sent_at</code> permanently loses the message; publish first, wait for broker confirm, mark <code>sent_at</code>, and deduplicate in an idempotent consumer.",
     "Sập sau khi đánh dấu <code>sent_at</code> sẽ mất tin vĩnh viễn; phải đẩy trước, chờ broker xác nhận, rồi mới đánh dấu <code>sent_at</code>, kèm bên nhận idempotent."
    ],
    [
     "PostgreSQL rolls back the committed <code>sent_at</code> update whenever <code>rabbit.convertAndSend(...)</code> throws, so both orders give the same guarantee.",
     "PostgreSQL tự rollback lệnh cập nhật <code>sent_at</code> đã commit khi <code>rabbit.convertAndSend(...)</code> lỗi, nên hai thứ tự như nhau."
    ],
    [
     "Setting <code>spring.rabbitmq.publisher-confirm-type=simple</code> joins PostgreSQL and RabbitMQ into one distributed exactly-once transaction without deduplication.",
     "Đặt <code>spring.rabbitmq.publisher-confirm-type=simple</code> gộp PostgreSQL và RabbitMQ thành giao dịch đúng-một-lần nên không cần chống trùng."
    ],
    [
     "Replacing the outbox table with <code>@TransactionalEventListener(AFTER_COMMIT)</code> calling <code>rabbit.convertAndSend(...)</code> eliminates both duplicates and message loss even while RabbitMQ is stopped.",
     "Bỏ bảng outbox và chuyển sang <code>@TransactionalEventListener(AFTER_COMMIT)</code> gọi <code>rabbit.convertAndSend(...)</code> sẽ loại bỏ cả tin trùng lẫn mất tin ngay cả khi RabbitMQ đang dừng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Once <code>sent_at</code> is committed, no relay will ever pick up that row again — so a crash or broker outage before publishing turns recoverable duplicates into unrecoverable message loss. The outbox pattern intentionally trades for at-least-once delivery (publish, wait for broker confirm, then mark sent) paired with an idempotent consumer (e.g., unique <code>msg_id</code> table inserted in the same DB transaction). Using only <code>AFTER_COMMIT</code> without an outbox still loses events if the app crashes or the broker is down right after commit.",
   "gtVi": "Khi <code>sent_at</code> đã commit, không relay nào chọn lại dòng đó nữa — nên nếu tiến trình sập hoặc broker hỏng trước khi tin tới nơi, bạn đánh đổi tin trùng (xử lý được) lấy mất tin vĩnh viễn (không cứu được). Hợp đồng outbox chuẩn là giao ít nhất một lần (đẩy tin, chờ publisher confirm, rồi mới đánh dấu) kết hợp bên nhận idempotent (bảng mã tin duy nhất trong cùng giao dịch). Chỉ dùng <code>AFTER_COMMIT</code> không có bảng outbox vẫn mất tin khi broker dừng hoặc app sập ngay sau commit."
  },
  {
   "ch": 14,
   "nguon": "sb-14-5-rabbitmq",
   "en": "A durable classic RabbitMQ queue <code>orders.events</code> (declared via <code>QueueBuilder.durable(\"orders.events\")</code>) is configured with <code>deadLetterExchange(\"orders.dlx\")</code>. Your Spring Boot 4 <code>@RabbitListener</code> uses default error-handling settings (retry disabled, <code>defaultRequeueRejected</code> at default). A poison message arrives and makes the listener throw <code>IllegalArgumentException</code>, followed by 50 valid messages. What happens?",
   "vi": "Một hàng đợi classic bền vững trên RabbitMQ là <code>orders.events</code> (khai báo bằng <code>QueueBuilder.durable(\"orders.events\")</code>) có gắn <code>deadLetterExchange(\"orders.dlx\")</code>. Hàm <code>@RabbitListener</code> trên Spring Boot 4 dùng cấu hình lỗi mặc định (chưa bật retry, giữ mặc định <code>defaultRequeueRejected</code>). Một tin độc tới làm listener ném <code>IllegalArgumentException</code>, ngay sau nó là 50 tin hợp lệ. Chuyện gì xảy ra?",
   "pa": [
    [
     "Spring requeues the failed message, so RabbitMQ redelivers it in an infinite loop, spiking CPU/logs and delaying valid messages without reaching <code>orders.dlx</code>.",
     "Spring trả tin lỗi về hàng đợi nên RabbitMQ giao lại liên tục, làm vọt CPU/log và làm chậm các tin hợp lệ mà không vào <code>orders.dlx</code>."
    ],
    [
     "RabbitMQ routes the poison message directly to <code>orders.dlx</code> on the first exception because <code>deadLetterExchange</code> is declared on the queue, and the 50 valid messages process immediately.",
     "RabbitMQ chuyển thẳng tin độc sang <code>orders.dlx</code> ngay ở lần lỗi đầu tiên vì hàng đợi đã khai báo <code>deadLetterExchange</code>, và 50 tin hợp lệ phía sau chạy ngay lập tức."
    ],
    [
     "Spring Boot 4 automatically retries the message 3 times with exponential backoff and then moves it to <code>orders.dlx</code> even when <code>spring.rabbitmq.listener.simple.retry.enabled</code> is false.",
     "Spring Boot 4 tự động thử lại tin đó 3 lần theo cấp số nhân rồi chuyển sang <code>orders.dlx</code> ngay cả khi <code>spring.rabbitmq.listener.simple.retry.enabled</code> đang tắt."
    ],
    [
     "Spring acknowledges the failed message to protect consumer throughput and discards it, leaving <code>orders.dlx</code> empty while the 50 valid messages continue normally.",
     "Spring tự ack tin bị lỗi để bảo vệ thông lượng của consumer rồi bỏ qua nó, khiến <code>orders.dlx</code> trống còn 50 tin hợp lệ tiếp tục được xử lý bình thường."
    ]
   ],
   "so_dung": 1,
   "gtEn": "RabbitMQ only dead-letters a rejected message when it is rejected with <code>requeue = false</code> (classic queues have no built-in <code>delivery-limit</code>, unlike RabbitMQ 4 quorum queues). By default Spring AMQP requeues messages on unhandled runtime exceptions, causing thousands of redeliveries per second, spiking CPU/logs, and delaying valid messages behind the poison pill. Enabling listener retry (with <code>max-retries</code> in Boot 4) causes Spring to reject without requeue once retries are exhausted (or set <code>defaultRequeueRejected=false</code> / throw <code>AmqpRejectAndDontRequeueException</code>), routing the message to <code>orders.dlx</code>.",
   "gtVi": "RabbitMQ chỉ chuyển tin bị từ chối sang dead-letter exchange khi cờ <code>requeue = false</code> (hàng đợi classic không có <code>delivery-limit</code> sẵn như quorum queue trên RabbitMQ 4). Mặc định Spring AMQP lại trả tin lỗi về hàng đợi (<code>requeue = true</code>), khiến tin độc bị giao lại hàng nghìn lần mỗi giây, đốt CPU, phình log và làm chậm các tin hợp lệ phía sau. Cần bật retry của listener (thuộc tính <code>max-retries</code> ở Boot 4) để sau khi hết lượt thử Spring từ chối không requeue và đẩy tin sang <code>orders.dlx</code>."
  },
  {
   "ch": 15,
   "nguon": "sb-15-2-micrometer-prometheus",
   "en": "In a Spring Modulith app, booking endpoints return HTTP <code>201</code> and publish persistent events handled asynchronously after commit. Recently, the notification listener failed for two hours while HTTP <code>201</code> stayed 100% healthy, so your 5xx alert never fired. Also, at 3 AM, a single slow request during a 5-second scrape pages on-call. Which observability change fixes both?",
   "vi": "Trong ứng dụng Spring Modulith, endpoint đặt phòng trả HTTP <code>201</code> và phát sự kiện bền vững để xử lý bất đồng bộ sau commit. Vừa rồi listener thông báo hỏng hai tiếng trong khi HTTP <code>201</code> vẫn đạt 100%, nên cảnh báo 5xx không kêu. Ngoài ra, lúc 3 giờ sáng chỉ một request chậm trong một kỳ scrape 5 giây cũng đánh thức người trực. Thay đổi nào sửa được cả hai?",
   "pa": [
    [
     "Add a <code>Gauge</code> counting incomplete <code>event_publication</code> rows with <code>for: 2m</code>, and guard the latency alert with <code>for:</code> plus a minimum traffic rate.",
     "Thêm <code>Gauge</code> đếm dòng chưa xong ở <code>event_publication</code> kèm <code>for: 2m</code>, và thêm <code>for:</code> cùng ngưỡng lưu lượng tối thiểu cho cảnh báo chậm."
    ],
    [
     "Add a <code>Counter</code> incremented on every HTTP <code>201</code> booking, and lower <code>scrape_interval</code> to <code>1s</code> so slow night requests average out.",
     "Thêm <code>Counter</code> tăng mỗi khi đặt phòng trả <code>201</code>, và hạ <code>scrape_interval</code> xuống <code>1s</code> để request chậm ban đêm tự triệt tiêu."
    ],
    [
     "Switch <code>http.server.requests</code> from histogram buckets to client-side <code>percentiles=0.95</code>, and remove <code>for:</code> from alert rules so Prometheus notifies immediately on every scrape.",
     "Chuyển <code>http.server.requests</code> từ bucket histogram sang <code>percentiles=0.95</code> tính sẵn ở app, và bỏ mục <code>for:</code> khỏi luật cảnh báo để Prometheus báo ngay mỗi kỳ scrape."
    ],
    [
     "Tag <code>labflow.api.errors</code> with each student's <code>email</code> and <code>bookingId</code> to verify every individual booking sent a notification.",
     "Gắn nhãn <code>email</code> và <code>bookingId</code> lên <code>labflow.api.errors</code> để kiểm xem từng lượt đặt đã sinh thông báo hay chưa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>Gauge</code> querying <code>event_publication where completion_date is null</code> stays near zero normally and rises when async listeners stall even though HTTP 201 looks healthy; adding <code>for: 2m</code> waits until the condition persists before moving from <code>pending</code> to <code>firing</code>. For latency alerts, combining <code>for:</code> with a minimum traffic condition (<code>and sum(rate(...)) &gt; ...</code>) avoids false pages from a single 3 AM request. Tagging metrics with <code>email</code> or <code>bookingId</code> would cause unbounded cardinality and bloat Prometheus memory.",
   "gtVi": "Một <code>Gauge</code> đếm số dòng có <code>completion_date is null</code> trong <code>event_publication</code> bình thường quanh mức 0 và sẽ tăng đứng yên khi listener nền hỏng dù API vẫn trả 201; kèm <code>for: 2m</code> giúp cảnh báo chỉ chuyển từ <code>pending</code> sang <code>firing</code> khi kẹt thật. Với cảnh báo chậm, kết hợp <code>for:</code> và điều kiện lưu lượng tối thiểu tránh báo động giả lúc 3 giờ sáng. Gắn <code>email</code> hay <code>bookingId</code> vào nhãn sẽ gây bùng nổ cardinality cho Prometheus."
  },
  {
   "ch": 15,
   "nguon": "sb-15-3-logging-traceid",
   "en": "Your Spring Boot 4 service sends telemetry to three stores: ECS JSON logs (with a request-ID filter at <code>Ordered.HIGHEST_PRECEDENCE + 2</code>, after HTTP observation and before Spring Security, that puts <code>requestId</code> in MDC, echoes <code>X-Trace-Id</code>, and logs each request), Prometheus metrics, and Jaeger via <code>spring-boot-starter-opentelemetry</code> with default sampling. A user reports a failed booking with <code>X-Request-Id: req-2611-0042</code> and <code>X-Trace-Id: 58e0afe...</code>. Which statement about these three telemetry stores is true?",
   "vi": "Dịch vụ Spring Boot 4 gửi dữ liệu quan sát tới ba nguồn: log JSON ECS (có filter đặt ở <code>Ordered.HIGHEST_PRECEDENCE + 2</code>, sau filter quan sát HTTP và trước Spring Security, ghi <code>requestId</code> vào MDC, trả lại <code>X-Trace-Id</code> và ghi log từng request), số đo Prometheus, và Jaeger qua <code>spring-boot-starter-opentelemetry</code> với mức lấy mẫu mặc định. Người dùng báo lỗi đặt phòng kèm <code>X-Request-Id: req-2611-0042</code> và <code>X-Trace-Id: 58e0afe...</code>. Nhận định nào về ba nguồn dữ liệu quan sát này là đúng?",
   "pa": [
    [
     "JSON logs definitely have the request (with both IDs), Prometheus only aggregates counts, and Jaeger may miss the trace because default sampling exports 10%.",
     "Log JSON chắc chắn có request (kèm cả hai mã), Prometheus chỉ đếm gộp, còn Jaeger có thể không có trace vì mặc định chỉ xuất mẫu 10%."
    ],
    [
     "Jaeger always stores the trace whenever <code>X-Trace-Id</code> is returned, while JSON logs omit <code>traceId</code> on the 90% of unsampled requests.",
     "Jaeger luôn lưu trace mỗi khi trả <code>X-Trace-Id</code>, còn log JSON bỏ trống <code>traceId</code> ở 90% request không lấy mẫu."
    ],
    [
     "Prometheus is guaranteed to contain a series labeled <code>requestId=\"req-2611-0042\"</code>, while Jaeger misses it because <code>HIGHEST_PRECEDENCE + 2</code> runs before OpenTelemetry opens a span.",
     "Prometheus chắc chắn có một chuỗi thời gian gắn nhãn <code>requestId=\"req-2611-0042\"</code>, còn Jaeger thiếu vì thứ tự <code>HIGHEST_PRECEDENCE + 2</code> chạy trước khi OpenTelemetry mở span."
    ],
    [
     "Neither logs nor Jaeger record this request if Spring Security returned <code>401</code>, since servlet filters run only after authentication succeeds.",
     "Cả log lẫn Jaeger đều không ghi request này nếu Spring Security trả <code>401</code>, vì filter servlet chỉ chạy sau khi xác thực xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Boot's default <code>management.tracing.sampling.probability</code> is <code>0.1</code>: every request still receives a <code>traceId</code> (visible in logs and <code>X-Trace-Id</code>), but only ~10% of traces are exported to Jaeger. Because the filter runs before Spring Security and logs every request, JSON logs capture 100% of requests including <code>401</code>/<code>403</code>, while Prometheus metrics aggregate counts and latencies without high-cardinality request IDs.",
   "gtVi": "Mức <code>management.tracing.sampling.probability</code> mặc định của Boot là <code>0.1</code>: request nào cũng được cấp <code>traceId</code> (hiện trong log và header <code>X-Trace-Id</code>), nhưng chỉ khoảng 10% trace được gửi sang Jaeger. Vì filter chạy trước chuỗi bảo mật và ghi log từng request, log JSON lưu đủ 100% request kể cả khi bị Security trả <code>401</code>/<code>403</code>, còn Prometheus chỉ lưu số đo gộp mà không gắn mã request riêng lẻ."
  },
  {
   "ch": 16,
   "nguon": "sb-16-1-hikari-pool",
   "en": "Three Spring Boot 4 instances share one PostgreSQL 16 database (2 vCPUs, <code>max_connections = 100</code>). A teammate sets <code>spring.datasource.hikari.maximum-pool-size=35</code> on every instance. Meanwhile, an export endpoint calls <code>dataSource.getConnection()</code>, closes the <code>Statement</code> and <code>ResultSet</code> in try-with-resources, but forgets to close the <code>Connection</code>. What happens, and how do you catch the leak?",
   "vi": "Ba instance Spring Boot 4 dùng chung một PostgreSQL 16 (2 vCPU, <code>max_connections = 100</code>). Một bạn đặt <code>spring.datasource.hikari.maximum-pool-size=35</code> cho mỗi instance. Cùng lúc, một endpoint xuất báo cáo gọi <code>dataSource.getConnection()</code>, đóng <code>Statement</code> và <code>ResultSet</code> trong try-with-resources nhưng quên đóng <code>Connection</code>. Chuyện gì xảy ra và bắt chỗ rò bằng cách nào?",
   "pa": [
    [
     "105 connections exceed PostgreSQL's 100 limit and overload 2 CPUs, while unclosed checkouts drain the pool; set <code>leak-detection-threshold</code> to log the leak's stack trace.",
     "105 kết nối vượt trần 100 của PostgreSQL và làm nghẽn 2 CPU, còn kết nối quên đóng làm cạn pool; đặt <code>leak-detection-threshold</code> để log stack trace chỗ mượn."
    ],
    [
     "HikariCP shares one 35-connection pool across all three JVMs so PostgreSQL stays under 100, and closing <code>Statement</code> returns its <code>Connection</code> to the pool.",
     "HikariCP dùng chung một pool 35 kết nối giữa cả ba JVM nên PostgreSQL vẫn dưới 100, và đóng <code>Statement</code> sẽ trả <code>Connection</code> về pool."
    ],
    [
     "Raising the pool to 35 triples PostgreSQL throughput on 2 CPUs, and <code>connection-timeout=30000</code> automatically closes leaked connections after 30 seconds.",
     "Nâng pool lên 35 giúp tăng gấp ba thông lượng trên 2 CPU, còn <code>connection-timeout=30000</code> tự động đóng kết nối bị rò sau 30 giây."
    ],
    [
     "Spring's <code>open-in-view=false</code> closes manually borrowed <code>DataSource.getConnection()</code> handles at the end of each HTTP request, so only <code>max_connections</code> needs to be raised to 200.",
     "Thiết lập <code>open-in-view=false</code> của Spring sẽ tự đóng các kết nối mượn tay từ <code>DataSource.getConnection()</code> khi kết thúc request HTTP, nên chỉ cần nâng <code>max_connections</code> lên 200."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each JVM runs its own HikariCP pool, so 3 × 35 = 105 connections exceeds PostgreSQL's default <code>max_connections = 100</code> (leaving no headroom for migrations or admin tools) and moves queueing into PostgreSQL where 2 CPUs thrash. Closing a <code>Statement</code> does not close its <code>Connection</code>, so repeated export calls drain the pool permanently; enabling <code>spring.datasource.hikari.leak-detection-threshold</code> (e.g., 10000 ms) logs the exact stack trace of the unclosed checkout.",
   "gtVi": "Mỗi JVM giữ một pool HikariCP riêng, nên 3 × 35 = 105 vượt giới hạn <code>max_connections = 100</code> của PostgreSQL (không chừa chỗ cho migration hay quản trị) và đẩy hàng đợi vào bên trong CSDL 2 CPU. Đóng <code>Statement</code> không đóng <code>Connection</code>, nên endpoint xuất báo cáo sẽ làm cạn sạch pool; bật <code>spring.datasource.hikari.leak-detection-threshold</code> (vd 10000 ms) giúp Hikari ghi lại đúng stack trace nơi đã mượn mà không trả."
  },
  {
   "ch": 16,
   "nguon": "sb-16-2-virtual-threads-tomcat",
   "en": "You enable <code>spring.threads.virtual.enabled=true</code> on a Spring Boot 4 service that calls an external school SSO API (capped at 20 concurrent requests) and formats dates on every request. A teammate proposes (1) placing virtual threads inside a fixed pool of 20 to protect the SSO API, and (2) caching <code>SimpleDateFormat</code> in a <code>ThreadLocal</code> to cut allocations. How should you review this?",
   "vi": "Bạn bật <code>spring.threads.virtual.enabled=true</code> cho dịch vụ Spring Boot 4 có gọi API SSO của trường (giới hạn 20 request đồng thời) và định dạng ngày ở mọi request. Một đồng đội đề xuất (1) gom virtual thread vào pool cố định 20 luồng để bảo vệ SSO, và (2) cache <code>SimpleDateFormat</code> trong <code>ThreadLocal</code> để giảm cấp phát. Bạn góp ý thế nào khi review?",
   "pa": [
    [
     "Reject both: never pool virtual threads — cap SSO with a <code>Semaphore</code> or bulkhead — and replace <code>ThreadLocal&lt;SimpleDateFormat&gt;</code> with an immutable <code>DateTimeFormatter</code>.",
     "Từ chối cả hai: không gom pool virtual thread — chặn SSO bằng <code>Semaphore</code> hay bulkhead — và đổi sang hằng <code>DateTimeFormatter</code> bất biến."
    ],
    [
     "Approve the 20-virtual-thread pool as standard backpressure, and reject <code>ThreadLocal</code> because Java 21 throws <code>UnsupportedOperationException</code> on virtual threads.",
     "Duyệt pool 20 virtual thread làm backpressure chuẩn, còn bỏ <code>ThreadLocal</code> vì Java 21 ném <code>UnsupportedOperationException</code> trên virtual thread."
    ],
    [
     "Approve <code>ThreadLocal&lt;SimpleDateFormat&gt;</code> because virtual threads share the carrier's <code>ThreadLocal</code> map, and cap SSO with <code>server.tomcat.threads.max=20</code>.",
     "Duyệt <code>ThreadLocal&lt;SimpleDateFormat&gt;</code> vì virtual thread dùng chung bảng <code>ThreadLocal</code> của carrier, và đặt <code>server.tomcat.threads.max=20</code>."
    ],
    [
     "Approve both suggestions for Java 21, because pooling virtual threads prevents carrier pinning and <code>ThreadLocal</code> reuses each <code>SimpleDateFormat</code> across thousands of Tomcat requests.",
     "Duyệt cả hai đề xuất trên Java 21, vì gom pool virtual thread giúp tránh ghim carrier thread còn <code>ThreadLocal</code> giúp tái sử dụng <code>SimpleDateFormat</code> qua hàng nghìn request Tomcat."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Virtual threads are cheap, unpooled, one-per-task objects — limit access to a constrained resource (like an external SSO API) using a <code>Semaphore</code> or bulkhead rather than pooling virtual threads. Virtual threads do support <code>ThreadLocal</code> (needed for MDC and <code>SecurityContext</code>), which is precisely why caching <code>SimpleDateFormat</code> in a <code>ThreadLocal</code> backfires: a brand-new instance is allocated for every single request and never reused. A single immutable <code>DateTimeFormatter</code> constant is thread-safe and allocation-free.",
   "gtVi": "Virtual thread nhẹ và được tạo mới cho mỗi tác vụ chứ không gom pool — hãy giới hạn tài nguyên có trần (như API SSO) bằng <code>Semaphore</code> hoặc bulkhead. Virtual thread vẫn hỗ trợ <code>ThreadLocal</code> (để MDC và <code>SecurityContext</code> chạy), và chính vì mỗi request có một virtual thread riêng nên cache <code>SimpleDateFormat</code> trong <code>ThreadLocal</code> lại tạo mới một đối tượng ở mọi request mà không bao giờ tái sử dụng; thay bằng hằng <code>DateTimeFormatter</code> bất biến."
  },
  {
   "ch": 16,
   "nguon": "sb-16-4-spring-vs-node",
   "en": "On a 2-CPU container, a teammate benchmarks your full Spring Boot API (JWT security, Prometheus histograms, OpenTelemetry tracing, per-row JDBC observation) against a bare <code>node:http</code> + <code>pg</code> script on a 1 ms <code>SELECT</code> query. Seeing Node run ~2.5× faster, they propose rewriting the backend in Node.js. What is the strongest evidence-based response?",
   "vi": "Trên container 2 CPU, một bạn đo tải API Spring Boot đầy đủ của nhóm (bảo mật JWT, histogram Prometheus, tracing OpenTelemetry, quan sát từng dòng JDBC) so với một script <code>node:http</code> + <code>pg</code> trần cho câu <code>SELECT</code> 1 ms. Thấy Node nhanh hơn ~2,5 lần, bạn đó đề xuất viết lại backend bằng Node.js. Phản hồi có căn cứ nhất là gì?",
   "pa": [
    [
     "The benchmark is unfair: middleware dominates a 1 ms query and 1-process Node uses one core for JS; trim per-row SQL tracing and extra histograms, then re-test with equal features and 2-core usage.",
     "Phép đo không ngang hàng: middleware áp đảo câu 1 ms còn Node 1 tiến trình chỉ chạy JS trên 1 nhân; hãy cắt tracing từng dòng/histogram thừa rồi đo lại ngang tính năng và đủ 2 nhân."
    ],
    [
     "Rewrite in Node.js because a single Node process automatically schedules JavaScript callbacks across both CPU cores, giving higher DB throughput than the JVM regardless of middleware.",
     "Nên viết lại bằng Node.js vì một tiến trình Node tự động phân phối các callback JavaScript lên cả hai nhân CPU, luôn cho thông lượng truy vấn CSDL cao hơn JVM bất kể middleware."
    ],
    [
     "Keep Spring Boot but disable JWT verification, Bean Validation, and global exception handlers on read endpoints so throughput matches the bare Node script while keeping per-row SQL tracing.",
     "Giữ Spring Boot nhưng tắt kiểm tra JWT, Bean Validation và bộ xử lý lỗi chung trên các endpoint đọc để thông lượng bằng script Node trần trong khi vẫn giữ nguyên tracing từng dòng SQL."
    ],
    [
     "Compile the Spring Boot app into a GraalVM native image, because native images eliminate security filter overhead and consistently achieve higher peak throughput than a warmed-up JIT compiler.",
     "Biên dịch ứng dụng Spring Boot thành GraalVM native image, vì bản native loại bỏ hoàn toàn chi phí filter bảo mật và luôn đạt thông lượng đỉnh cao hơn trình biên dịch JIT đã làm nóng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Comparing a full-stack API against a bare script on a 1 ms query measures middleware overhead (security filters, histograms, tracing, per-row JDBC observation) rather than language speed, and a single Node process runs JS on only 1 of the 2 CPUs. The right response is to trim costly non-essential observability (like per-row SQL tracing and unused histograms) and re-benchmark apples-to-apples (same features and 2-core utilization, e.g., 2-process <code>node:cluster</code>). In the course's controlled 2-CPU measurements, bare Spring Boot (~24k req/s) doubled 1-process Node (~12k req/s) and matched 2-process <code>node:cluster</code> (~23.7k req/s). Security/validation must never be removed for speed, and GraalVM native images improve startup/memory rather than peak JIT throughput.",
   "gtVi": "So API đầy đủ với script trần ở câu truy vấn 1 ms thực chất đang đo chi phí middleware (bảo mật, histogram, tracing, quan sát từng dòng JDBC) chứ không phải tốc độ ngôn ngữ, đồng thời Node 1 tiến trình chỉ chạy JS trên 1 trong 2 CPU. Cách xử lý đúng là cắt bớt quan sát tốn kém không cần thiết (như tracing từng dòng SQL, histogram thừa) rồi đo lại ngang hàng (cùng tính năng và khai thác đủ 2 nhân như <code>node:cluster</code> ×2). Trong phép đo kiểm soát của bài học trên 2 CPU, Spring Boot trần (~24 nghìn req/s) nhanh gấp đôi Node 1 tiến trình (~12 nghìn) và ngang <code>node:cluster</code> 2 tiến trình (~23,7 nghìn). Bảo mật/validate không bao giờ được tắt, còn GraalVM native image tối ưu khởi động và RAM chứ không vượt hiệu năng đỉnh của JIT."
  },
  {
   "ch": 17,
   "nguon": "sb-17-2-application-properties-docker",
   "en": "Your Spring Boot 4 container uses exec-form <code>ENTRYPOINT [\"java\", \"org.springframework.boot.loader.launch.JarLauncher\"]</code> (graceful shutdown enabled) and receives <code>LABFLOW_DB_PASSWORD</code> via <code>-e</code>. During a deploy, an in-flight 15-second request is cut off at ~10 seconds with container exit code <code>137</code>, and <code>docker inspect</code> reveals the database password in plain text. What fixes both?",
   "vi": "Container Spring Boot 4 dùng <code>ENTRYPOINT [\"java\", \"org.springframework.boot.loader.launch.JarLauncher\"]</code> dạng exec (bật sẵn tắt êm) và nhận <code>LABFLOW_DB_PASSWORD</code> qua cờ <code>-e</code>. Lúc deploy, một request đang chạy 15 giây bị cắt ngang ở giây thứ 10 với mã thoát container <code>137</code>, còn <code>docker inspect</code> hiện nguyên văn mật khẩu CSDL. Cách sửa nào giải quyết cả hai?",
   "pa": [
    [
     "Raise the stop grace period above the 15-second request and Boot's shutdown timeout, and mount secrets as files read via <code>SPRING_CONFIG_IMPORT=configtree:/run/secrets/</code>.",
     "Tăng thời gian ân hạn dừng container lớn hơn request 15 giây và hạn tắt của Boot, đồng thời gắn bí mật dạng tệp qua <code>SPRING_CONFIG_IMPORT=configtree:/run/secrets/</code>."
    ],
    [
     "Switch <code>ENTRYPOINT</code> to shell form <code>ENTRYPOINT java ...</code> so <code>/bin/sh</code> delays <code>SIGKILL</code> until the request finishes, and pass <code>LABFLOW_DB_PASSWORD</code> as a Dockerfile <code>ARG</code> instead of <code>-e</code>.",
     "Đổi <code>ENTRYPOINT</code> sang dạng shell <code>ENTRYPOINT java ...</code> để <code>/bin/sh</code> trì hoãn <code>SIGKILL</code> tới khi request xong, và truyền <code>LABFLOW_DB_PASSWORD</code> bằng <code>ARG</code> trong Dockerfile thay cho <code>-e</code>."
    ],
    [
     "Set <code>server.shutdown=immediate</code> so Tomcat finishes active requests before exiting, and set <code>management.endpoint.env.show-values=never</code> so <code>docker inspect</code> masks container environment variables.",
     "Đặt <code>server.shutdown=immediate</code> để Tomcat hoàn tất các request đang chạy rồi mới thoát, và đặt <code>management.endpoint.env.show-values=never</code> để <code>docker inspect</code> che các biến môi trường."
    ],
    [
     "Raise <code>-XX:MaxRAMPercentage=95</code> because exit code <code>137</code> always indicates an OOM kill, and add <code>.env</code> to <code>.dockerignore</code> so <code>docker inspect</code> stops displaying runtime variables.",
     "Tăng <code>-XX:MaxRAMPercentage=95</code> vì mã thoát <code>137</code> luôn là do bị OOM kill, và thêm <code>.env</code> vào <code>.dockerignore</code> để <code>docker inspect</code> ngừng hiển thị biến môi trường lúc chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Exit code <code>137</code> (128 + 9) means <code>SIGKILL</code>: here Docker's default 10-second stop timeout fired before the 15-second request finished, even though Java was PID 1 and began graceful shutdown. Raising <code>stop_grace_period</code> / <code>terminationGracePeriodSeconds</code> (above the slowest request and Boot's shutdown timeout) lets Java exit cleanly with <code>143</code>. Mounting secrets under <code>/run/secrets/</code> with <code>configtree:</code> keeps passwords out of <code>docker inspect</code> and <code>/proc/1/environ</code>, whereas shell form breaks <code>SIGTERM</code> delivery and <code>ARG</code> leaks into image history.",
   "gtVi": "Mã thoát <code>137</code> (128 + 9) là <code>SIGKILL</code>: dù Java đã là PID 1 và bắt đầu tắt êm, hạn chờ mặc định 10 giây của Docker hết trước khi request 15 giây xong nên Docker giết container. Tăng thời gian ân hạn dừng (lớn hơn request chậm nhất và thời hạn tắt của Boot) giúp Java thoát sạch với mã <code>143</code>. Gắn bí mật bằng tệp và nạp qua <code>configtree:/run/secrets/</code> giúp mật khẩu biến mất khỏi <code>docker inspect</code>, còn dạng shell làm mất tín hiệu <code>SIGTERM</code> và <code>ARG</code> ghi lộ bí mật vào lịch sử image."
  },
  {
   "ch": 17,
   "nguon": "sb-17-3-github-actions-spring",
   "en": "A GitHub Actions workflow on <code>pull_request</code> runs:<pre><code>- run: echo \"Checking PR: ${{ github.event.pull_request.title }}\"</code></pre>Separately, the <code>image</code> job pushes <code>ghcr.io/team/api:latest</code>, and production servers run <code>docker pull ghcr.io/team/api:latest</code> to deploy. What are the two risks and their proper fixes?",
   "vi": "Một workflow GitHub Actions chạy trên <code>pull_request</code> có bước:<pre><code>- run: echo \"Checking PR: ${{ github.event.pull_request.title }}\"</code></pre>Riêng job <code>image</code> đẩy lên <code>ghcr.io/team/api:latest</code>, và máy chủ production chạy <code>docker pull ghcr.io/team/api:latest</code> để deploy. Hai rủi ro và cách sửa đúng là gì?",
   "pa": [
    [
     "Inlining the PR title enables shell injection (pass it via <code>env:</code>), and <code>:latest</code> is a movable tag (tag by commit SHA and deploy by SHA or <code>@sha256:</code> digest).",
     "Chèn thẳng tiêu đề PR gây chèn lệnh shell (phải qua <code>env:</code>), còn <code>:latest</code> là tag dời được (gắn tag commit SHA và deploy theo SHA hay digest <code>@sha256:</code>)."
    ],
    [
     "<code>pull_request</code> leaks secrets to forks (switch to <code>pull_request_target</code>), and <code>ghcr.io</code> rejects pushing a second image to <code>:latest</code>.",
     "<code>pull_request</code> lộ bí mật cho fork (đổi sang <code>pull_request_target</code>), còn <code>ghcr.io</code> cấm đẩy image thứ hai lên <code>:latest</code>."
    ],
    [
     "GitHub Actions shell-escapes <code>${{ ... }}</code> automatically so <code>run:</code> is safe, whereas <code>:latest</code> fails to pull without <code>packages: write</code> on the host.",
     "GitHub Actions tự thoát ký tự shell cho <code>${{ ... }}</code> nên <code>run:</code> an toàn, chỉ <code>:latest</code> không kéo được nếu máy chủ thiếu quyền <code>packages: write</code>."
    ],
    [
     "Using <code>echo</code> on PR titles breaks Maven cache keys in <code>setup-java</code>, and pinning the image with <code>:latest</code> prevents Docker from using BuildKit layer cache on subsequent deploys.",
     "Dùng <code>echo</code> in tiêu đề PR làm hỏng khoá cache Maven của <code>setup-java</code>, còn gắn tag <code>:latest</code> khiến Docker không thể tái sử dụng cache lớp của BuildKit ở các lần deploy sau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitHub Actions substitutes <code>${{ ... }}</code> as raw text into the shell script before execution, so a crafted PR title like <code>\"; malicious_cmd; echo \"</code> runs arbitrary commands — always pass untrusted event fields through <code>env:</code>. Likewise, <code>:latest</code> is a movable label whose underlying digest changes whenever someone pushes again; tagging by commit SHA and pulling by immutable <code>@sha256:...</code> digest guarantees production runs the exact tested build.",
   "gtVi": "GitHub Actions dán nguyên văn <code>${{ ... }}</code> vào script shell trước khi chạy, nên tiêu đề PR chứa <code>\"; lệnh_độc; echo \"</code> sẽ thực thi lệnh tuỳ ý — phải đưa dữ liệu không tin cậy qua <code>env:</code> rồi dùng như biến shell có ngoặc kép. Tương tự, <code>:latest</code> là nhãn dời được nên dễ kéo nhầm bản khác; gắn tag theo commit SHA và deploy theo digest <code>@sha256:...</code> bất biến bảo đảm bạn chạy đúng bản CI đã kiểm."
  },
  {
   "ch": 18,
   "nguon": "sb-18-2-xay-api",
   "en": "In LabFlow, booking status transitions allow only <code>PENDING → CONFIRMED | REJECTED</code> and <code>PENDING | CONFIRMED → CANCELLED</code>, and manager decision endpoints verify optimistic locking (<code>version</code>) before applying a state transition. Booking <code>#4</code> is <code>PENDING</code> at <code>version = 0</code> on two managers' screens. Manager A approves it (<code>POST /api/v1/bookings/4/approve</code> with <code>{\"version\": 0}</code>) and gets <code>200</code> (<code>CONFIRMED</code>, <code>version = 1</code>). Manager B then calls <code>POST /api/v1/bookings/4/reject</code> first with <code>{\"version\": 0, \"reason\": \"exam\"}</code>, refreshes, and calls it again with <code>{\"version\": 1, \"reason\": \"exam\"}</code>. What does LabFlow return for Manager B's two requests?",
   "vi": "Trong LabFlow, máy trạng thái lượt đặt chỉ cho phép <code>PENDING → CONFIRMED | REJECTED</code> và <code>PENDING | CONFIRMED → CANCELLED</code>, và các endpoint quyết định của quản lý kiểm tra khoá lạc quan (<code>version</code>) trước khi chuyển trạng thái. Lượt đặt <code>#4</code> đang ở trạng thái <code>PENDING</code> với <code>version = 0</code> trên màn hình của hai quản lý. Quản lý A bấm duyệt (<code>POST /api/v1/bookings/4/approve</code> với <code>{\"version\": 0}</code>) và nhận <code>200</code> (<code>CONFIRMED</code>, <code>version = 1</code>). Quản lý B sau đó gọi <code>POST /api/v1/bookings/4/reject</code> lần một với <code>{\"version\": 0, \"reason\": \"exam\"}</code>, tải lại trang, rồi gọi lần hai với <code>{\"version\": 1, \"reason\": \"exam\"}</code>. LabFlow trả về gì cho hai request của B?",
   "pa": [
    [
     "First <code>409 STALE</code> (version mismatch), then <code>409 BAD_TRANSITION</code> (cannot reject a <code>CONFIRMED</code> booking).",
     "Lần một trả <code>409 STALE</code> (lệch phiên bản), lần hai trả <code>409 BAD_TRANSITION</code> (không từ chối lượt đã <code>CONFIRMED</code>)."
    ],
    [
     "First <code>409 BAD_TRANSITION</code> (already <code>CONFIRMED</code>), then <code>409 STALE</code> because <code>version = 1</code> was already used by Manager A.",
     "Lần một trả <code>409 BAD_TRANSITION</code> (đã <code>CONFIRMED</code>), lần hai trả <code>409 STALE</code> vì <code>version = 1</code> đã bị quản lý A dùng."
    ],
    [
     "First <code>400 VALIDATION</code> because <code>version</code> is outdated, then <code>403 FORBIDDEN</code> because another manager already approved it.",
     "Lần một trả <code>400 VALIDATION</code> vì <code>version</code> đã cũ, lần hai trả <code>403 FORBIDDEN</code> vì một quản lý khác đã duyệt trước đó."
    ],
    [
     "First <code>404 NOT_FOUND</code> because no <code>PENDING</code> row has <code>version = 0</code>, then <code>422 SLOT_TAKEN</code> when retrying at <code>version = 1</code>.",
     "Lần một trả <code>404 NOT_FOUND</code> vì không còn dòng <code>PENDING</code> có <code>version = 0</code>, lần hai trả <code>422 SLOT_TAKEN</code> khi gửi lại <code>version = 1</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "LabFlow checks optimistic version first (<code>b.getVersion() != version</code> → <code>409 STALE</code>) so a manager cannot overwrite a decision they have not seen. Once Manager B sends the current <code>version = 1</code>, the entity's state machine enforces that only <code>PENDING</code> bookings can be rejected, returning <code>409 BAD_TRANSITION</code> rather than silently overriding a <code>CONFIRMED</code> booking.",
   "gtVi": "LabFlow kiểm tra khoá lạc quan trước (<code>b.getVersion() != version</code> ⇒ <code>409 STALE</code>) để quản lý không ghi đè lên một thay đổi mình chưa thấy. Khi quản lý B gửi đúng <code>version = 1</code>, máy trạng thái của entity <code>Booking</code> kiểm tra chỉ lượt <code>PENDING</code> mới được từ chối và trả <code>409 BAD_TRANSITION</code> thay vì âm thầm đè lên lượt đã <code>CONFIRMED</code>."
  },
  {
   "ch": 18,
   "nguon": "sb-18-3-test-va-docker",
   "en": "In an end-to-end test for LabFlow, right after <code>POST /api/v1/bookings/5/approve</code> returns HTTP <code>200</code>, the test immediately calls <code>GET /api/v1/notifications/mine</code> and asserts that the approval notification is present. It passes most of the time locally but fails intermittently on CI with an empty list. Why, and what is the right fix?",
   "vi": "Trong test đầu-cuối của LabFlow, ngay sau khi <code>POST /api/v1/bookings/5/approve</code> trả HTTP <code>200</code>, test lập tức gọi <code>GET /api/v1/notifications/mine</code> và kiểm tra đã có thông báo được duyệt. Ở máy cá nhân nó hay xanh nhưng trên CI thỉnh thoảng đỏ với danh sách rỗng. Vì sao, và cách sửa đúng là gì?",
   "pa": [
    [
     "<code>@ApplicationModuleListener</code> runs asynchronously after commit, so HTTP <code>200</code> can arrive before the row is written; poll until ready with <code>Awaitility</code>.",
     "<code>@ApplicationModuleListener</code> chạy bất đồng bộ sau commit nên HTTP <code>200</code> có thể về trước khi ghi xong; hãy chờ bằng <code>Awaitility</code>."
    ],
    [
     "Move <code>NotificationRepository.save(...)</code> into <code>BookingService.quyetDinh(...)</code> so both tables commit synchronously in one transaction.",
     "Đưa <code>NotificationRepository.save(...)</code> vào <code>BookingService.quyetDinh(...)</code> để cả hai bảng commit đồng bộ trong một giao dịch."
    ],
    [
     "<code>@ApplicationModuleListener</code> buffers events in memory until the test's <code>ApplicationContext</code> closes, so the test must call <code>entityManager.flush()</code> before reading notifications.",
     "<code>@ApplicationModuleListener</code> giữ sự kiện trong bộ nhớ tới khi <code>ApplicationContext</code> của test đóng lại, nên test phải gọi <code>entityManager.flush()</code> trước khi đọc thông báo."
    ],
    [
     "<code>GET /api/v1/notifications/mine</code> reads a 10-minute Redis cache, so annotate the test method with <code>@CacheEvict</code> before asserting.",
     "<code>GET /api/v1/notifications/mine</code> đọc cache Redis 10 phút nên cần gắn <code>@CacheEvict</code> lên hàm test trước khi kiểm tra."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>@ApplicationModuleListener</code> combines <code>@TransactionalEventListener(AFTER_COMMIT)</code>, <code>@Async</code>, and <code>@Transactional(REQUIRES_NEW)</code>, so notification insertion happens on a background thread after the booking transaction commits and HTTP <code>200</code> returns. Polling with <code>Awaitility</code> (<code>await().atMost(...)</code>) waits only as long as needed without flaky fixed sleeps. Calling <code>NotificationRepository</code> directly from <code>BookingService</code> would break modular monolith boundaries (failing <code>KienTrucTest</code>) and couple notification latency into approvals.",
   "gtVi": "<code>@ApplicationModuleListener</code> gộp <code>@TransactionalEventListener(AFTER_COMMIT)</code>, <code>@Async</code> và <code>@Transactional(REQUIRES_NEW)</code>, nên thông báo được ghi trên luồng nền sau khi giao dịch đặt phòng commit và HTTP <code>200</code> đã trả về. Dùng <code>Awaitility</code> (<code>await().atMost(...)</code>) giúp chờ đúng lúc dữ liệu sẵn sàng mà không dùng sleep cứng. Gọi thẳng <code>NotificationRepository</code> từ <code>BookingService</code> sẽ phá ranh giới module (đỏ <code>KienTrucTest</code>) và kéo chậm bước duyệt."
  },
  {
   "ch": 19,
   "nguon": "sb-19-3-form-validation",
   "en": "Your app has both REST endpoints (<code>@RestController</code> plus a global <code>@RestControllerAdvice</code> returning <code>ProblemDetail</code>) and a Thymeleaf admin page (<code>@Controller</code>). On form validation failure, the admin handler returns <code>\"redirect:/admin/gear\"</code>, and when any other exception occurs in the admin controller, staff see raw JSON instead of an HTML error page. What fixes both?",
   "vi": "Ứng dụng của bạn có cả REST API (<code>@RestController</code> kèm một <code>@RestControllerAdvice</code> chung trả <code>ProblemDetail</code>) lẫn trang quản trị Thymeleaf (<code>@Controller</code>). Khi form quản trị có lỗi validate, handler đang trả <code>\"redirect:/admin/gear\"</code>, còn khi controller quản trị ném lỗi khác thì nhân viên thấy JSON thô thay vì trang HTML. Cách sửa nào giải quyết cả hai?",
   "pa": [
    [
     "Reload model data and return <code>\"admin/gear-list\"</code> directly on errors (keeping inputs and field errors), and scope the advice with <code>@RestControllerAdvice(annotations = RestController.class)</code>.",
     "Nạp lại model và trả thẳng <code>\"admin/gear-list\"</code> khi lỗi (giữ dữ liệu và lỗi ô), đồng thời giới hạn <code>@RestControllerAdvice(annotations = RestController.class)</code>."
    ],
    [
     "Keep <code>\"redirect:/admin/gear\"</code> so Post/Redirect/Get protects invalid submissions too, and add <code>produces = \"text/html\"</code> onto the global <code>@RestControllerAdvice</code> class.",
     "Giữ nguyên <code>\"redirect:/admin/gear\"</code> để mẫu Post/Redirect/Get bảo vệ cả lượt gửi form lỗi, và thêm thuộc tính <code>produces = \"text/html\"</code> lên lớp <code>@RestControllerAdvice</code> chung."
    ],
    [
     "Remove the <code>BindingResult</code> parameter so Spring MVC automatically re-renders the Thymeleaf template with field errors, and annotate the admin controller with <code>@RestController</code>.",
     "Bỏ tham số <code>BindingResult</code> khỏi hàm controller để Spring MVC tự dựng lại template Thymeleaf kèm lỗi từng ô, và đổi annotation trang quản trị sang <code>@RestController</code>."
    ],
    [
     "Move <code>BindingResult</code> after <code>Model</code> in the parameter list so Thymeleaf reads errors from the model, and set <code>spring.mvc.problemdetails.enabled=false</code> to restore HTML error pages.",
     "Đặt <code>BindingResult</code> đứng sau <code>Model</code> trong danh sách tham số để Thymeleaf đọc lỗi từ model, và tắt <code>spring.mvc.problemdetails.enabled=false</code> để khôi phục trang lỗi HTML."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Post/Redirect/Get is for <em>successful</em> POSTs; redirecting on validation errors discards the submitted form values and <code>BindingResult</code> errors, so invalid submissions should re-populate model attributes (like the table items) and return the view name directly. Scoping the API advice to <code>@RestControllerAdvice(annotations = RestController.class)</code> prevents it from hijacking exceptions from HTML <code>@Controller</code> classes and returning raw JSON. Placing <code>Model</code> between the form object and <code>BindingResult</code> actually breaks binding and throws <code>MethodArgumentNotValidException</code>.",
   "gtVi": "Post/Redirect/Get chỉ dùng sau POST <em>thành công</em>; chuyển hướng khi form có lỗi sẽ làm mất dữ liệu người dùng vừa gõ và mất lỗi <code>BindingResult</code>, nên cần nạp lại dữ liệu cho <code>Model</code> rồi trả thẳng tên view. Giới hạn <code>@RestControllerAdvice(annotations = RestController.class)</code> giúp advice của API không bắt nhầm lỗi từ <code>@Controller</code> HTML để trả JSON thô. Đặt <code>Model</code> chen giữa đối tượng form và <code>BindingResult</code> còn làm Spring ném <code>MethodArgumentNotValidException</code>."
  },
  {
   "ch": 19,
   "nguon": "sb-19-4-layout-fragment",
   "en": "Your app defines two <code>SecurityFilterChain</code> beans: <code>@Order(1)</code> matching all paths under <code>/admin/</code> plus <code>/login</code> and <code>/logout</code> (session + CSRF, requiring <code>ROLE_STAFF</code>) and <code>@Order(2)</code> matching all paths under <code>/api/</code> (stateless JWT). In a shared Thymeleaf header fragment, a teammate writes plain <code>&lt;form action=\"/logout\" method=\"post\"&gt;</code> (without <code>th:action</code>) and places an internal staff manual at <code>src/main/resources/static/docs/manual.pdf</code>. What happens?",
   "vi": "Ứng dụng có hai bean <code>SecurityFilterChain</code>: <code>@Order(1)</code> khớp mọi đường dẫn dưới <code>/admin/</code> cùng <code>/login</code>, <code>/logout</code> (session + CSRF, đòi <code>ROLE_STAFF</code>) và <code>@Order(2)</code> khớp mọi đường dẫn dưới <code>/api/</code> (JWT stateless). Trong fragment header Thymeleaf dùng chung, một bạn viết thẻ HTML thường <code>&lt;form action=\"/logout\" method=\"post\"&gt;</code> (không dùng <code>th:action</code>) và đặt tài liệu nội bộ nhân viên ở <code>src/main/resources/static/docs/manual.pdf</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Logout returns <code>403</code> because Thymeleaf only injects hidden <code>_csrf</code> with <code>th:action</code>, and <code>/docs/manual.pdf</code> is publicly downloadable without login.",
     "Đăng xuất trả <code>403</code> vì Thymeleaf chỉ chèn ô ẩn <code>_csrf</code> khi có <code>th:action</code>, còn <code>/docs/manual.pdf</code> tải được công khai không cần đăng nhập."
    ],
    [
     "Logout works because Spring Security exempts <code>/logout</code> from CSRF checks automatically, while <code>/docs/manual.pdf</code> returns <code>404</code> because <code>static/</code> only serves CSS and JS files.",
     "Đăng xuất vẫn chạy vì Spring Security tự miễn kiểm tra CSRF cho <code>/logout</code>, còn <code>/docs/manual.pdf</code> trả <code>404</code> vì thư mục <code>static/</code> chỉ phục vụ tệp CSS và JS."
    ],
    [
     "Thymeleaf injects <code>_csrf</code> into every <code>&lt;form method=\"post\"&gt;</code> even without <code>th:action</code>, while <code>/docs/manual.pdf</code> is automatically restricted to <code>ROLE_STAFF</code> by the first chain.",
     "Thymeleaf tự chèn <code>_csrf</code> vào mọi <code>&lt;form method=\"post\"&gt;</code> kể cả không có <code>th:action</code>, còn <code>/docs/manual.pdf</code> tự động bị chuỗi một khoá lại chỉ cho <code>ROLE_STAFF</code>."
    ],
    [
     "Submitting logout redirects to <code>/login?error</code> because Spring Security only accepts <code>GET /logout</code>, and <code>manual.pdf</code> is moved to <code>/admin/docs/manual.pdf</code> at build time.",
     "Bấm đăng xuất chuyển hướng về <code>/login?error</code> vì Spring Security chỉ nhận <code>GET /logout</code>, còn <code>manual.pdf</code> tự động được chuyển vào đường dẫn <code>/admin/docs/manual.pdf</code> lúc build."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Thymeleaf's Spring integration automatically adds the hidden <code>_csrf</code> field only to forms using <code>th:action</code>; plain HTML <code>action=\"/logout\"</code> omits it, so CSRF protection rejects <code>POST /logout</code> with <code>403</code>. Meanwhile, anything placed under <code>src/main/resources/static/</code> is served verbatim at the root path (<code>/docs/manual.pdf</code>), which matches neither the <code>/admin/</code> nor <code>/api/</code> chain and is therefore completely public.",
   "gtVi": "Tích hợp Spring của Thymeleaf chỉ tự thêm ô ẩn <code>_csrf</code> khi form dùng <code>th:action</code>; viết <code>action=\"/logout\"</code> thuần khiến request <code>POST /logout</code> thiếu token và bị trả <code>403</code>. Đồng thời mọi tệp trong <code>src/main/resources/static/</code> được phục vụ nguyên trạng ở đường dẫn gốc (<code>/docs/manual.pdf</code>), không khớp chuỗi <code>/admin/</code> hay <code>/api/</code> nên ai cũng tải được mà không cần đăng nhập."
  },
  {
   "ch": 19,
   "nguon": "sb-19-5-form-login",
   "en": "You configure two <code>SecurityFilterChain</code> beans: <code>@Order(1)</code> matching all paths under <code>/admin/</code> plus <code>/login</code> and <code>/logout</code> with <code>/login</code> permitted (<code>permitAll()</code>), <code>anyRequest().hasRole(\"STAFF\")</code>, and default <code>formLogin(f -&gt; f.loginPage(\"/login\"))</code>; and <code>@Order(2)</code> matching all paths under <code>/api/</code> with stateless <code>oauth2ResourceServer</code> JWT and <code>anyRequest().authenticated()</code>. On the custom Thymeleaf login form, a teammate writes <code>&lt;input name=\"email\" type=\"email\"&gt;</code> and <code>&lt;input name=\"password\" type=\"password\"&gt;</code> without calling <code>usernameParameter</code>. What happens when staff log in, and what do unauthenticated requests to <code>/admin/gear</code> vs <code>/api/loans/1</code> receive?",
   "vi": "Bạn cấu hình hai bean <code>SecurityFilterChain</code>: <code>@Order(1)</code> khớp mọi đường dẫn dưới <code>/admin/</code> cùng <code>/login</code>, <code>/logout</code> với <code>/login</code> cho phép <code>permitAll()</code>, <code>anyRequest().hasRole(\"STAFF\")</code> và <code>formLogin(f -&gt; f.loginPage(\"/login\"))</code> mặc định; và <code>@Order(2)</code> khớp mọi đường dẫn dưới <code>/api/</code> dùng <code>oauth2ResourceServer</code> JWT stateless cùng <code>anyRequest().authenticated()</code>. Trên form đăng nhập Thymeleaf, một bạn viết <code>&lt;input name=\"email\" type=\"email\"&gt;</code> và <code>&lt;input name=\"password\" type=\"password\"&gt;</code> mà không gọi <code>usernameParameter</code>. Chuyện gì xảy ra khi nhân viên đăng nhập, và request chưa đăng nhập tới <code>/admin/gear</code> so với <code>/api/loans/1</code> nhận mã gì?",
   "pa": [
    [
     "Login redirects to <code>/login?error</code> because default <code>formLogin</code> expects <code>name=\"username\"</code>; unauthenticated <code>/admin/gear</code> returns <code>302</code> to <code>/login</code> while <code>/api/loans/1</code> returns <code>401</code>.",
     "Đăng nhập chuyển về <code>/login?error</code> vì <code>formLogin</code> mặc định đọc <code>name=\"username\"</code>; gọi <code>/admin/gear</code> chưa đăng nhập nhận <code>302</code> còn <code>/api/loans/1</code> nhận <code>401</code>."
    ],
    [
     "Login succeeds because <code>UserDetailsService</code> detects any <code>type=\"email\"</code> field automatically; both unauthenticated <code>/admin/gear</code> and <code>/api/loans/1</code> return <code>302</code> to <code>/login</code>.",
     "Đăng nhập thành công vì <code>UserDetailsService</code> tự nhận ra ô có <code>type=\"email\"</code>; cả <code>/admin/gear</code> lẫn <code>/api/loans/1</code> khi chưa đăng nhập đều trả <code>302</code> về <code>/login</code>."
    ],
    [
     "Login fails with HTTP <code>400</code> JSON because the <code>email</code> parameter is unrecognized; unauthenticated <code>/admin/gear</code> returns <code>401</code> with <code>WWW-Authenticate: Bearer</code> just like <code>/api/loans/1</code>.",
     "Đăng nhập hỏng với JSON mã <code>400</code> vì tham số <code>email</code> không hợp lệ; chưa đăng nhập gọi <code>/admin/gear</code> trả <code>401</code> kèm <code>WWW-Authenticate: Bearer</code> y như <code>/api/loans/1</code>."
    ],
    [
     "Login succeeds using the shared BCrypt <code>PasswordEncoder</code>, while unauthenticated <code>/admin/gear</code> returns <code>403</code> because CSRF protection blocks every unauthenticated <code>GET</code> request.",
     "Đăng nhập thành công nhờ dùng chung <code>PasswordEncoder</code> BCrypt, còn <code>/admin/gear</code> khi chưa đăng nhập trả <code>403</code> vì cơ chế CSRF chặn mọi request <code>GET</code> chưa có phiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Security's <code>formLogin</code> reads form parameters named <code>username</code> and <code>password</code> by default, even when your <code>UserDetailsService</code> looks up accounts by email — sending <code>name=\"email\"</code> leaves the username blank and redirects to <code>/login?error</code> (and <code>/login</code> is permitted, avoiding a redirect loop). Separating the two chains with distinct <code>securityMatcher</code>s ensures browser pages redirect unauthenticated users (<code>302 /login</code>) while the <code>oauth2ResourceServer</code> API chain responds with HTTP <code>401</code> via its <code>BearerTokenAuthenticationEntryPoint</code>.",
   "gtVi": "<code>formLogin</code> mặc định của Spring Security đọc đúng hai trường <code>username</code> và <code>password</code> kể cả khi bạn đăng nhập bằng email — đặt <code>name=\"email\"</code> khiến tên đăng nhập trống và chuyển về <code>/login?error</code> (và <code>/login</code> đã được <code>permitAll()</code> nên không lặp chuyển hướng). Tách hai chuỗi bảo mật bằng <code>securityMatcher</code> riêng giúp trang quản trị chuyển hướng trình duyệt (<code>302 /login</code>), còn chuỗi API dùng <code>oauth2ResourceServer</code> trả đúng mã <code>401</code> qua <code>BearerTokenAuthenticationEntryPoint</code>."
  },
  {
   "ch": 20,
   "nguon": "sb-20-3-mongo-query-index",
   "en": "On a 200,000-document MongoDB <code>reviews</code> collection, you build <code>GET /api/stats/top-gear?days=30&amp;min=20</code> using <code>MongoTemplate.aggregate(...)</code> to find the top 5 gears with at least 20 reviews in the last 30 days. A teammate puts <code>group(\"gearId\")</code> before filtering <code>createdAt</code> and <code>reviews &gt;= 20</code>, and relies on <code>@Indexed</code> annotations without enabling auto-index creation. What is wrong and how do you fix it?",
   "vi": "Trên collection MongoDB <code>reviews</code> có 200.000 document, bạn viết <code>GET /api/stats/top-gear?days=30&amp;min=20</code> bằng <code>MongoTemplate.aggregate(...)</code> để tìm top 5 thiết bị có ít nhất 20 đánh giá trong 30 ngày gần nhất. Một bạn đặt <code>group(\"gearId\")</code> trước khi lọc <code>createdAt</code> và <code>reviews &gt;= 20</code>, và chỉ gắn <code>@Indexed</code> mà không bật tự tạo chỉ mục. Có gì sai và sửa thế nào?",
   "pa": [
    [
     "Grouping first scans everything without an index and <code>@Indexed</code> is off by default; put <code>match(createdAt)</code> before <code>group</code>, <code>match(reviews)</code> after, and create indexes explicitly.",
     "Nhóm trước quét toàn bộ không dùng chỉ mục và <code>@Indexed</code> mặc định tắt; đặt <code>match(createdAt)</code> trước <code>group</code>, <code>match(reviews)</code> sau, và tạo chỉ mục tường minh."
    ],
    [
     "MongoDB automatically pushes <code>match(createdAt &gt;= ...)</code> ahead of <code>group(\"gearId\")</code>, so just switch to <code>@CompoundIndex</code> on the class.",
     "MongoDB tự đẩy <code>match(createdAt &gt;= ...)</code> lên trước <code>group(\"gearId\")</code> nên chỉ cần đổi sang gắn <code>@CompoundIndex</code>."
    ],
    [
     "<code>MongoTemplate.aggregate(...)</code> cannot filter grouped counts like SQL <code>HAVING</code>, so load reviews with <code>findAll()</code> and aggregate in Java Streams.",
     "<code>MongoTemplate.aggregate(...)</code> không lọc được sau nhóm như <code>HAVING</code> nên phải gọi <code>findAll()</code> rồi gom nhóm bằng Java Stream."
    ],
    [
     "Adding a TTL index on <code>createdAt</code> with <code>expireAfterSeconds</code> set to 30 days automatically filters the aggregation to the last 30 days while keeping older reviews intact for historical reports.",
     "Tạo một chỉ mục TTL trên <code>createdAt</code> với <code>expireAfterSeconds</code> là 30 ngày sẽ tự lọc aggregation về 30 ngày gần nhất mà vẫn giữ nguyên các đánh giá cũ cho báo cáo lịch sử."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only leading pipeline stages can use an index, and once <code>$group</code> collapses documents by <code>gearId</code>, per-review <code>createdAt</code> values are gone — so the time-range <code>$match</code> (like <code>WHERE</code>) must come before <code>$group</code>, and the count <code>$match</code> (like <code>HAVING</code>) comes after. Also, Spring Data MongoDB disables auto-index creation by default so production startup does not block building indexes; create indexes explicitly in an <code>ApplicationRunner</code> or migration script. A TTL index permanently deletes expired documents rather than filtering reports.",
   "gtVi": "Chỉ các bước đầu của pipeline mới dùng được chỉ mục, và sau bước <code>$group</code> theo <code>gearId</code> thì các trường <code>createdAt</code> riêng lẻ không còn — nên phải đặt <code>$match</code> lọc ngày (như <code>WHERE</code>) trước <code>$group</code> và <code>$match</code> lọc tổng số bài (như <code>HAVING</code>) sau <code>$group</code>. Ngoài ra, Spring Data MongoDB mặc định tắt tự tạo chỉ mục từ <code>@Indexed</code>, nên cần tạo tường minh bằng <code>ApplicationRunner</code> hoặc script triển khai; còn chỉ mục TTL sẽ xoá hẳn document cũ chứ không chỉ lọc báo cáo."
  },
  {
   "ch": 20,
   "nguon": "sb-20-4-mongo-ket-hop",
   "en": "Your app stores equipment loans in PostgreSQL and records a mandatory audit log in MongoDB via an <code>@Async @TransactionalEventListener</code> calling <code>loanEventRepository.save(...)</code>. When MongoDB is stopped for 2 minutes, <code>POST /api/loans</code> still returns <code>201</code>, but after MongoDB recovers, those loans have no audit documents and async threads were blocked for 30 seconds each. Choose TWO improvements for a reliable, tamper-resistant audit trail.",
   "vi": "Ứng dụng lưu lượt mượn thiết bị ở PostgreSQL và ghi nhật ký kiểm toán bắt buộc sang MongoDB bằng <code>@Async @TransactionalEventListener</code> gọi <code>loanEventRepository.save(...)</code>. Khi MongoDB dừng 2 phút, <code>POST /api/loans</code> vẫn trả <code>201</code>, nhưng lúc MongoDB bật lại thì các lượt mượn đó mất hẳn nhật ký và các luồng async bị treo 30 giây mỗi lượt. Chọn HAI cải tiến để nhật ký kiểm toán tin cậy và khó bị sửa xoá.",
   "pa": [
    [
     "Write each audit event into a PostgreSQL outbox table in the same SQL transaction as the loan, and have a retrying relay copy it to MongoDB.",
     "Ghi sự kiện kiểm toán vào bảng outbox của PostgreSQL trong cùng giao dịch SQL với lượt mượn, rồi để một relay có thử lại chép sang MongoDB."
    ],
    [
     "Give the app's MongoDB audit user only <code>insert</code> and <code>find</code> privileges on <code>loan_events</code> (no update/delete/drop), and exclude PII like email or phone from event payloads.",
     "Chỉ cấp cho tài khoản MongoDB của app quyền <code>insert</code> và <code>find</code> trên <code>loan_events</code> (không sửa/xoá/drop), và không đưa dữ liệu cá nhân như email hay số điện thoại vào payload."
    ],
    [
     "Remove <code>@Async</code> from <code>@TransactionalEventListener</code> so Spring rolls back the PostgreSQL loan whenever MongoDB throws <code>MongoTimeoutException</code>.",
     "Bỏ <code>@Async</code> khỏi <code>@TransactionalEventListener</code> để Spring tự hoàn tác giao dịch mượn ở PostgreSQL mỗi khi MongoDB ném <code>MongoTimeoutException</code>."
    ],
    [
     "Replace <code>@TransactionalEventListener</code> with a plain <code>@EventListener</code> so Spring wraps PostgreSQL and MongoDB inside one atomic ACID transaction.",
     "Đổi <code>@TransactionalEventListener</code> thành <code>@EventListener</code> thường để Spring bọc cả PostgreSQL và MongoDB trong một giao dịch ACID nguyên tử duy nhất."
    ],
    [
     "Switch Testcontainers to <code>mongo:latest</code> and expose MongoDB on <code>-p 27017:27017</code> in Compose so the audit store stays reachable and automatically upgraded.",
     "Đổi Testcontainers sang <code>mongo:latest</code> và mở cổng MongoDB bằng <code>-p 27017:27017</code> trong Compose để kho kiểm toán luôn kết nối được và tự cập nhật bản mới nhất."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Eventual consistency only holds when delivery is guaranteed: persisting audit events to a PostgreSQL outbox in the same transaction plus a retrying relay prevents silent data loss when MongoDB is down. Limiting the MongoDB audit role to <code>insert</code> and <code>find</code> (and omitting PII) protects audit integrity even if the app is compromised. Removing <code>@Async</code> from an <code>AFTER_COMMIT</code> listener cannot roll back an already-committed SQL transaction, and a plain <code>@EventListener</code> writes phantom events on SQL rollback rather than creating a distributed ACID transaction.",
   "gtVi": "Nhất quán cuối cùng chỉ đúng khi việc chuyển dữ liệu được bảo đảm: lưu sự kiện vào bảng outbox trong cùng giao dịch PostgreSQL cộng relay thử lại giúp không mất nhật ký khi MongoDB sập. Giới hạn tài khoản MongoDB chỉ có quyền <code>insert</code>/<code>find</code> và bỏ dữ liệu cá nhân giúp bảo vệ tính nguyên vẹn nhật ký. Bỏ <code>@Async</code> khỏi listener <code>AFTER_COMMIT</code> không thể rollback giao dịch SQL đã commit, còn <code>@EventListener</code> thường ghi luôn sự kiện ma khi SQL rollback chứ không tạo giao dịch phân tán."
  },
  {
   "ch": 21,
   "nguon": "sb-21-3-cors-loi",
   "en": "On a Spring Boot 4 API, <code>POST /api/gear</code> has <code>@PreAuthorize(\"hasRole('STAFF')\")</code> and <code>@Valid @RequestBody CreateGear body</code>. In Playwright tests, a signed-in <code>MEMBER</code> (not <code>STAFF</code>) submits an empty form (<code>{\"name\":\"\",\"category\":\"\"}</code>) and gets HTTP <code>400</code> with field errors; when they submit valid values, they get <code>403 Forbidden</code>. Why, and how should the React form react to <code>400</code> vs <code>403</code>?",
   "vi": "Trên API Spring Boot 4, endpoint <code>POST /api/gear</code> có <code>@PreAuthorize(\"hasRole('STAFF')\")</code> và <code>@Valid @RequestBody CreateGear body</code>. Khi kiểm thử bằng Playwright, một <code>MEMBER</code> đã đăng nhập (không phải <code>STAFF</code>) gửi form rỗng (<code>{\"name\":\"\",\"category\":\"\"}</code>) lại nhận HTTP <code>400</code> kèm lỗi từng trường; gửi dữ liệu hợp lệ mới nhận <code>403 Forbidden</code>. Vì sao, và form React nên xử lý <code>400</code> so với <code>403</code> thế nào?",
   "pa": [
    [
     "<code>@Valid</code> runs during argument binding before <code>@PreAuthorize</code>; React should show <code>400</code> errors beside inputs and show a permission message on <code>403</code> without logging out.",
     "<code>@Valid</code> chạy lúc dựng tham số trước <code>@PreAuthorize</code>; React cần hiện lỗi <code>400</code> cạnh ô nhập và báo thiếu quyền khi gặp <code>403</code> mà không đăng xuất."
    ],
    [
     "<code>@PreAuthorize</code> only runs after the controller method returns unless CSRF is enabled; React should clear the in-memory access token and navigate to the login screen on both <code>400</code> and <code>403</code>.",
     "<code>@PreAuthorize</code> chỉ chạy sau khi phương thức controller trả về trừ khi bật CSRF; React nên xoá access token trong bộ nhớ và chuyển về trang đăng nhập khi gặp cả <code>400</code> lẫn <code>403</code>."
    ],
    [
     "Spring Security treats invalid JSON from a <code>MEMBER</code> as an expired JWT (<code>400</code>), so React should refresh on <code>400</code> and show field errors on <code>403</code>.",
     "Spring Security coi JSON lỗi từ <code>MEMBER</code> là JWT hết hạn (<code>400</code>), nên React cần gọi refresh ở <code>400</code> và hiện lỗi ô nhập ở <code>403</code>."
    ],
    [
     "<code>ProblemDetail</code> converts <code>AccessDeniedException</code> into <code>400</code> whenever any body field is blank, so remove <code>@Valid</code> for <code>@PreAuthorize</code> to run.",
     "<code>ProblemDetail</code> đổi <code>AccessDeniedException</code> sang <code>400</code> khi có ô rỗng, nên phải bỏ <code>@Valid</code> để <code>@PreAuthorize</code> chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring MVC deserializes and validates <code>@Valid @RequestBody</code> arguments before invoking the proxied controller method where <code>@PreAuthorize</code> is checked — so invalid payloads fail with <code>400</code> even for a <code>MEMBER</code>. On the React side, <code>400</code> maps <code>ProblemDetail</code> field errors next to each input (with <code>aria-invalid</code>), while <code>403</code> keeps the user signed in and explains they lack the required role (only <code>401</code> triggers token refresh or logout).",
   "gtVi": "Spring MVC giải mã và kiểm tra <code>@Valid @RequestBody</code> ở bước dựng tham số trước khi gọi vào proxy chứa <code>@PreAuthorize</code>, nên body rỗng trả <code>400</code> trước ngay cả với <code>MEMBER</code>. Phía React nên ánh xạ lỗi từng trường của <code>400</code> cạnh đúng ô nhập (kèm <code>aria-invalid</code>), còn với <code>403</code> thì giữ nguyên phiên đăng nhập và báo không đủ quyền (chỉ <code>401</code> mới làm mới token hoặc đăng xuất)."
  },
  {
   "ch": 21,
   "nguon": "sb-21-4-deploy-spa-api",
   "en": "You deploy a Vite React build and Spring Boot API on the same origin behind nginx, with <code>location /api/</code> proxying to Spring and <code>location /</code> using <code>try_files $uri /index.html;</code>. To speed up repeat visits, a teammate puts <code>add_header Cache-Control \"public, max-age=31536000, immutable\";</code> inside <code>location /</code> as well as <code>location /assets/</code>. What breaks after the next frontend deploy, and how should caching be configured?",
   "vi": "Bạn triển khai bản build React (Vite) và API Spring Boot cùng origin sau nginx, với <code>location /api/</code> proxy sang Spring và <code>location /</code> dùng <code>try_files $uri /index.html;</code>. Để tăng tốc lần tải sau, một bạn thêm <code>add_header Cache-Control \"public, max-age=31536000, immutable\";</code> vào cả <code>location /</code> lẫn <code>location /assets/</code>. Chuyện gì hỏng sau lần deploy frontend tiếp theo, và cấu hình cache thế nào mới đúng?",
   "pa": [
    [
     "Browsers keep stale <code>index.html</code> pointing to old hashed bundles; put <code>immutable</code> only on <code>location /assets/</code> and <code>no-cache</code> on <code>location /</code>.",
     "Trình duyệt giữ <code>index.html</code> cũ trỏ tới tệp JS băm đã xoá; chỉ đặt <code>immutable</code> cho <code>location /assets/</code> và <code>no-cache</code> cho <code>location /</code>."
    ],
    [
     "<code>location /</code> matches before <code>location /api/</code> in nginx, caching every <code>GET /api/*</code> JSON response for a year unless headers are removed.",
     "<code>location /</code> khớp trước <code>location /api/</code> trong nginx, làm mọi JSON <code>GET /api/*</code> bị cache một năm nếu không xoá header."
    ],
    [
     "<code>Cache-Control: immutable</code> disables <code>try_files</code> so deep links like <code>/loans/1</code> return <code>404</code> on reload; use <code>max-age=86400</code> instead.",
     "<code>Cache-Control: immutable</code> làm hỏng <code>try_files</code> khiến link sâu <code>/loans/1</code> trả <code>404</code> khi F5; đổi sang <code>max-age=86400</code>."
    ],
    [
     "Vite reuses the fixed filename <code>/assets/index.js</code> across deploys while changing <code>index.html</code> rarely, so you should set <code>no-cache</code> on <code>location /assets/</code> and <code>immutable</code> on <code>location /</code>.",
     "Vite giữ nguyên tên tệp <code>/assets/index.js</code> qua các lần deploy còn <code>index.html</code> hiếm khi đổi, nên phải đặt <code>no-cache</code> cho <code>location /assets/</code> và <code>immutable</code> cho <code>location /</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Vite includes a content hash in every filename under <code>/assets/</code> (e.g., <code>index-b2Cscg93.js</code>), making those files safe to cache as <code>immutable</code> for a year. <code>index.html</code> is the entry point referencing those hashed filenames, so caching it as <code>immutable</code> traps returning users on stale HTML that requests old assets removed in the new image; <code>location /</code> must send <code>Cache-Control: no-cache</code>. In nginx, the more specific prefix <code>location /api/</code> takes precedence over <code>location /</code>.",
   "gtVi": "Vite gắn mã băm nội dung vào tên mọi tệp dưới <code>/assets/</code> (vd <code>index-b2Cscg93.js</code>) nên cache <code>immutable</code> một năm là an toàn. Còn <code>index.html</code> là tệp đầu vào trỏ tới các tên tệp có mã băm đó, nên cache <code>immutable</code> khiến người dùng cũ tải mãi bản HTML cũ gọi các tệp JS đã bị xoá ở bản deploy mới; <code>location /</code> phải dùng <code>Cache-Control: no-cache</code>. Trong nginx, <code>location /api/</code> cụ thể hơn nên luôn ưu tiên hơn <code>location /</code>."
  }
 ],
 "lap_trinh": []
});
