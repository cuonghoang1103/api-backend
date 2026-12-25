/**
 * Spring Boot: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 5), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/SPRING-BOOT-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 5,
 "tenEn": "Java 21, Spring Core, REST APIs, and Validation",
 "tenVi": "Java 21, Spring Core, REST API và Validation",
 "moTaEn": "Covers Spring Boot 4 fundamentals, modern Java 21 features, concurrency and JVM memory, IoC and AOP proxies, REST API design with Jackson 3, and Bean Validation with ProblemDetail. Includes 24 scenario-based questions and 2 hands-on Java 21 coding tasks.",
 "moTaVi": "Bao phủ nền tảng Spring Boot 4, Java 21 hiện đại, lập trình đồng thời và bộ nhớ JVM, IoC cùng proxy AOP, thiết kế REST API với Jackson 3, và Bean Validation kèm ProblemDetail. Gồm 24 câu trắc nghiệm tình huống và 2 bài lập trình Java 21 thực hành.",
 "cau": [
  {
   "ch": 0,
   "nguon": "sb-0-8-bat-dau-tai-day",
   "en": "Your team upgrades an old Spring Boot 2 service to Spring Boot 4 on Java 21 using Spring Boot 4's default starters (without deprecated compatibility modules). Choose TWO code or import changes you must make for it to compile cleanly.",
   "vi": "Nhóm bạn nâng cấp một dịch vụ Spring Boot 2 cũ lên Spring Boot 4 trên Java 21 với các starter mặc định của Boot 4 (không cài module tương thích cũ). Chọn HAI thay đổi mã nguồn hoặc import bắt buộc để dự án biên dịch được.",
   "pa": [
    [
     "Replace <code>javax.*</code> Jakarta EE imports with <code>jakarta.*</code>",
     "Đổi các import Jakarta EE từ <code>javax.*</code> sang <code>jakarta.*</code>"
    ],
    [
     "Update custom Jackson databind imports to <code>tools.jackson.databind</code>",
     "Đổi các import cấu hình Jackson databind sang <code>tools.jackson.databind</code>"
    ],
    [
     "Switch the embedded Tomcat server to an external <code>.war</code> deployment",
     "Chuyển Tomcat nhúng sang đóng gói <code>.war</code> chạy trên server ngoài"
    ],
    [
     "Replace Maven <code>pom.xml</code> with Gradle Kotlin build scripts",
     "Thay tệp Maven <code>pom.xml</code> bằng script build Gradle Kotlin"
    ],
    [
     "Swap the default Logback logger dependency for Log4j 2 core",
     "Đổi thư viện log mặc định Logback sang gói lõi Log4j 2"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Spring Boot 3 moved Jakarta EE packages from <code>javax.*</code> to <code>jakarta.*</code>, and Spring Boot 4 uses Jackson 3 by default, moving databind classes to <code>tools.jackson.databind</code> (unless opting into the deprecated <code>spring-boot-jackson2</code> module). Executable fat JARs with embedded Tomcat, Maven builds, and Logback remain fully supported defaults in Spring Boot 4.",
   "gtVi": "Spring Boot 3 đã đổi gói Jakarta EE từ <code>javax.*</code> sang <code>jakarta.*</code>, còn Spring Boot 4 mặc định dùng Jackson 3 với gói databind chuyển sang <code>tools.jackson.databind</code> (trừ khi tự thêm module <code>spring-boot-jackson2</code> đã deprecated). Tệp fat jar kèm Tomcat nhúng, Maven và Logback vẫn là mặc định được hỗ trợ đầy đủ ở Spring Boot 4."
  },
  {
   "ch": 0,
   "nguon": "sb-0-9-bat-dau-khi-khong-co",
   "en": "After a critical Log4j 2 vulnerability is announced, you run <code>unzip -l target/app.jar</code> on a default Spring Boot 4 service and see <code>logback-classic</code>, <code>logback-core</code>, <code>log4j-api</code>, and <code>log4j-to-slf4j</code>, with no <code>log4j-core</code>. What should you report to the team?",
   "vi": "Sau khi có cảnh báo lỗ hổng nghiêm trọng ở Log4j 2, bạn chạy <code>unzip -l target/app.jar</code> trên dịch vụ Spring Boot 4 mặc định và thấy <code>logback-classic</code>, <code>logback-core</code>, <code>log4j-api</code> và <code>log4j-to-slf4j</code>, không có <code>log4j-core</code>. Bạn nên báo cáo gì với nhóm?",
   "pa": [
    [
     "The app is not affected because <code>log4j-to-slf4j</code> routes <code>log4j-api</code> to Logback, without <code>log4j-core</code>",
     "Ứng dụng không bị ảnh hưởng vì <code>log4j-to-slf4j</code> nối <code>log4j-api</code> sang Logback, không có <code>log4j-core</code>"
    ],
    [
     "The app is vulnerable because any JAR containing <code>log4j-api</code> executes JNDI lookups during logging",
     "Ứng dụng vẫn dính lỗi vì bất kỳ tệp jar nào chứa <code>log4j-api</code> đều chạy tra cứu JNDI khi ghi log"
    ],
    [
     "The app is vulnerable because <code>logback-classic</code> delegates all formatted log strings to Log4j 2",
     "Ứng dụng vẫn dính lỗi vì <code>logback-classic</code> đẩy mọi chuỗi log định dạng sang cho Log4j 2 xử lý"
    ],
    [
     "You cannot tell from the fat JAR because Maven downloads logging drivers only after Tomcat starts",
     "Không thể kết luận từ tệp fat jar vì Maven chỉ tải trình ghi log về sau khi Tomcat khởi động"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Boot uses Logback by default; <code>log4j-api</code> is only the logging API facade, and <code>log4j-to-slf4j</code> bridges its calls from third-party libraries to SLF4J/Logback without including the vulnerable <code>log4j-core</code> engine. Treating <code>log4j-api</code> as the vulnerable engine is a common false alarm when auditing transitive dependencies.",
   "gtVi": "Spring Boot mặc định dùng Logback; <code>log4j-api</code> chỉ là giao diện API, còn <code>log4j-to-slf4j</code> làm cầu nối chuyển lời gọi từ thư viện ngoài sang SLF4J/Logback mà không có lõi <code>log4j-core</code> chứa lỗi. Nhầm <code>log4j-api</code> với lõi Log4j 2 là lỗi báo động giả rất hay gặp khi rà phụ thuộc bắc cầu."
  },
  {
   "ch": 0,
   "nguon": "sb-0-1-cai-dat",
   "en": "Your Spring Boot 4 service is running with PostgreSQL in Docker and default HikariCP settings. Someone stops the database container for 45 seconds; 5 seconds after the stop a user calls <code>GET /labs</code>, and after the container starts back up another request arrives. What happens?",
   "vi": "Dịch vụ Spring Boot 4 của bạn chạy với PostgreSQL trong Docker và cấu hình HikariCP mặc định. Ai đó tắt container CSDL trong 45 giây; 5 giây sau khi tắt có người gọi <code>GET /labs</code>, và sau khi container bật lại có một request khác gửi tới. Chuyện gì xảy ra?",
   "pa": [
    [
     "The first request waits ~30 s for HikariCP timeout and returns 500; once DB is back, the next call returns 200",
     "Request đầu chờ ~30 s tới lúc HikariCP hết giờ rồi trả 500; khi CSDL bật lại, request sau trả 200"
    ],
    [
     "The Spring Boot process exits immediately with code 1 when the DB stops and requires a manual restart",
     "Tiến trình Spring Boot lập tức sập với mã thoát 1 ngay khi CSDL tắt và bắt buộc khởi động lại thủ công"
    ],
    [
     "The first request fails with 500 in 10 ms, and the HikariCP pool stays broken until you restart the app",
     "Request đầu trả 500 ngay sau 10 ms, và pool HikariCP hỏng hẳn cho tới khi bạn khởi động lại ứng dụng"
    ],
    [
     "Spring Boot falls back to an embedded H2 database in memory and returns an empty list with HTTP 200",
     "Spring Boot tự chuyển sang cơ sở dữ liệu H2 nhúng trên RAM và trả danh sách rỗng cùng mã HTTP 200"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because the first call arrives 5 seconds into a 45-second outage, HikariCP's default 30-second <code>connectionTimeout</code> expires at second 35—before PostgreSQL returns—failing with HTTP 500 while the JVM stays up. Once PostgreSQL restarts, the pool self-heals on the next request without an application restart, unlike the misconception that the app crashes or stays permanently broken.",
   "gtVi": "Vì request đầu gọi ở giây thứ 5 của đợt tắt 45 giây, <code>connectionTimeout</code> mặc định 30 giây của HikariCP hết hạn ở giây 35—trước khi PostgreSQL bật lại—nên trả 500 trong khi JVM vẫn sống. Khi PostgreSQL bật lại, pool tự lành ngay ở request tiếp theo mà không cần khởi động lại app."
  },
  {
   "ch": 0,
   "nguon": "sb-0-2-cau-truc-du-an",
   "en": "In a Spring Boot 4 project using <code>JdbcClient</code>, the PostgreSQL driver dependency in <code>pom.xml</code> has <code>&lt;scope&gt;runtime&lt;/scope&gt;</code>. Why is that scope used?",
   "vi": "Trong dự án Spring Boot 4 dùng <code>JdbcClient</code>, dependency driver PostgreSQL ở <code>pom.xml</code> có <code>&lt;scope&gt;runtime&lt;/scope&gt;</code>. Vì sao dùng scope này?",
   "pa": [
    [
     "Code compiles against standard JDBC APIs only, while Maven still bundles the driver into the fat JAR",
     "Mã chỉ biên dịch theo chuẩn JDBC chung, còn Maven vẫn đóng gói driver vào fat jar để nạp lúc chạy"
    ],
    [
     "Maven excludes the PostgreSQL driver from the fat JAR and expects the production server to pre-install it",
     "Maven loại driver PostgreSQL khỏi fat jar và yêu cầu máy chủ production tự cài sẵn driver bên ngoài"
    ],
    [
     "The driver is loaded only during unit tests and is skipped whenever you launch the app with <code>java -jar</code>",
     "Driver chỉ được nạp khi chạy unit test và bị bỏ qua hoàn toàn mỗi khi chạy bằng lệnh <code>java -jar</code>"
    ],
    [
     "Spring Boot needs <code>runtime</code> scope to bypass <code>@ComponentScan</code> and prevent duplicate repository beans",
     "Spring Boot cần scope <code>runtime</code> để bỏ qua <code>@ComponentScan</code> và tránh sinh trùng bean repository"
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>runtime</code> scope, your Java classes cannot accidentally import PostgreSQL-specific driver internals at compile time, yet Maven still bundles the driver into <code>BOOT-INF/lib/</code> so JDBC can load it at runtime. Unlike <code>provided</code> or <code>test</code> scope, <code>runtime</code> dependencies are always included in the executable fat JAR.",
   "gtVi": "Với scope <code>runtime</code>, mã nguồn không vô tình import class nội bộ của driver lúc biên dịch, nhưng Maven vẫn đóng gói driver vào <code>BOOT-INF/lib/</code> để JDBC nạp lúc chạy. Khác với scope <code>provided</code> hay <code>test</code>, dependency <code>runtime</code> luôn nằm sẵn trong tệp fat jar chạy thẳng."
  },
  {
   "ch": 1,
   "nguon": "sb-1-2-pattern-matching",
   "en": "What happens when you compile this Java 21 code?<pre><code>sealed interface Payment permits Cash, Transfer {}\nrecord Cash(long amount) implements Payment {}\nrecord Transfer(long amount, String bank) implements Payment {}\n\nstatic String label(Payment p) {\n    return switch (p) {\n        case Cash(var a) -&gt; \"CASH \" + a;\n        case Transfer(var a, var b) -&gt; \"TX \" + b;\n        case Transfer(var a, var b) when a &gt; 5_000_000 -&gt; \"REVIEW \" + b;\n    };\n}</code></pre>",
   "vi": "Chuyện gì xảy ra khi biên dịch đoạn mã Java 21 này?<pre><code>sealed interface Payment permits Cash, Transfer {}\nrecord Cash(long amount) implements Payment {}\nrecord Transfer(long amount, String bank) implements Payment {}\n\nstatic String label(Payment p) {\n    return switch (p) {\n        case Cash(var a) -&gt; \"CASH \" + a;\n        case Transfer(var a, var b) -&gt; \"TX \" + b;\n        case Transfer(var a, var b) when a &gt; 5_000_000 -&gt; \"REVIEW \" + b;\n    };\n}</code></pre>",
   "pa": [
    [
     "Compilation fails because the guarded <code>Transfer</code> case is dominated by the preceding unguarded <code>Transfer</code> case",
     "Lỗi biên dịch vì nhánh <code>Transfer</code> có guard bị lấn át bởi nhánh <code>Transfer</code> tổng quát đứng trước"
    ],
    [
     "Compilation succeeds and a 6,000,000 transfer returns <code>\"REVIEW ...\"</code> because Java picks the most specific guard",
     "Biên dịch thành công và khoản 6.000.000 trả <code>\"REVIEW ...\"</code> vì Java tự chọn nhánh có guard cụ thể hơn"
    ],
    [
     "Compilation succeeds, but a 6,000,000 transfer silently matches the first <code>Transfer</code> branch and returns <code>\"TX ...\"</code>",
     "Biên dịch thành công, nhưng khoản 6.000.000 âm thầm rơi vào nhánh <code>Transfer</code> đầu và trả <code>\"TX ...\"</code>"
    ],
    [
     "Compilation fails because every <code>switch</code> expression on a <code>sealed interface</code> must end with a <code>default</code> branch",
     "Lỗi biên dịch vì mọi biểu thức <code>switch</code> trên <code>sealed interface</code> đều bắt buộc có nhánh <code>default</code> ở cuối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Java 21 pattern matching, an unguarded <code>case Transfer</code> matches every <code>Transfer</code>, making any following guarded <code>Transfer</code> branch unreachable, so <code>javac</code> rejects it as a dominated case. You must place the guarded <code>when</code> branch before the general one, and no <code>default</code> is needed because <code>Payment</code> is sealed.",
   "gtVi": "Trong pattern matching của Java 21, nhánh <code>Transfer</code> không có guard đã khớp mọi giá trị nên nhánh có <code>when</code> phía sau không bao giờ tới được, khiến <code>javac</code> báo lỗi bị lấn át (dominated). Phải đặt nhánh có guard lên trước, và không cần <code>default</code> vì <code>Payment</code> là kiểu <code>sealed</code>."
  },
  {
   "ch": 1,
   "nguon": "sb-1-3-generics-lambda",
   "en": "A developer writes this code to count rooms starting with <code>A</code>:<pre><code>var rooms = List.of(\"AI-01\", \"IOT-02\", \"NET-03\");\nint count = 0;\nrooms.forEach(r -&gt; { if (r.startsWith(\"A\")) count++; });</code></pre>What happens, and what is the cleanest fix?",
   "vi": "Một lập trình viên viết đoạn mã này để đếm phòng bắt đầu bằng chữ <code>A</code>:<pre><code>var rooms = List.of(\"AI-01\", \"IOT-02\", \"NET-03\");\nint count = 0;\nrooms.forEach(r -&gt; { if (r.startsWith(\"A\")) count++; });</code></pre>Chuyện gì xảy ra và cách sửa gọn nhất là gì?",
   "pa": [
    [
     "Compile error because captured locals must be effectively final; use <code>stream().filter(...).count()</code>",
     "Lỗi biên dịch vì biến cục bộ phải effectively final; hãy dùng <code>stream().filter(...).count()</code>"
    ],
    [
     "Compiles cleanly, but always prints <code>0</code> because Java passes primitive locals to lambdas by value",
     "Biên dịch bình thường, nhưng luôn ra <code>0</code> vì Java truyền biến kiểu nguyên thuỷ vào lambda theo tham trị"
    ],
    [
     "Compile error because <code>List.of</code> is immutable and its <code>forEach</code> forbids any external side effects",
     "Lỗi biên dịch vì <code>List.of</code> bất biến nên hàm <code>forEach</code> của nó cấm mọi tác dụng phụ bên trong"
    ],
    [
     "Compiles and prints <code>1</code> on one thread, but throws <code>ConcurrentModificationException</code> at runtime",
     "Biên dịch được và ra <code>1</code> khi chạy một luồng, nhưng ném <code>ConcurrentModificationException</code> lúc chạy thật"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Java requires local variables captured by a lambda to be final or effectively final because lambdas can outlive the stack frame or run on another thread, so <code>count++</code> fails to compile. Replacing the side-effecting loop with a stream <code>filter(...).count()</code> avoids mutable shared state altogether.",
   "gtVi": "Java bắt buộc biến cục bộ mà lambda bắt phải là final hoặc effectively final vì lambda có thể chạy sau hoặc trên luồng khác, nên <code>count++</code> bị chặn ngay lúc biên dịch. Dùng <code>filter(...).count()</code> của stream vừa gọn vừa tránh sửa biến ngoài."
  },
  {
   "ch": 1,
   "nguon": "sb-1-4-exception-java",
   "en": "What does this Java 21 program print?<pre><code>static class Res implements AutoCloseable {\n    final String name; final boolean fail;\n    Res(String n, boolean f) { name = n; fail = f; }\n    public void close() {\n        System.out.println(\"close \" + name);\n        if (fail) throw new IllegalStateException(\"close \" + name);\n    }\n}\npublic static void main(String[] args) {\n    try (var conn = new Res(\"conn\", false); var stmt = new Res(\"stmt\", true)) {\n        throw new RuntimeException(\"query failed\");\n    } catch (RuntimeException e) {\n        System.out.println(\"caught: \" + e.getMessage());\n        System.out.println(\"suppressed: \" + e.getSuppressed()[0].getMessage());\n    }\n}</code></pre>",
   "vi": "Chương trình Java 21 này in ra gì?<pre><code>static class Res implements AutoCloseable {\n    final String name; final boolean fail;\n    Res(String n, boolean f) { name = n; fail = f; }\n    public void close() {\n        System.out.println(\"close \" + name);\n        if (fail) throw new IllegalStateException(\"close \" + name);\n    }\n}\npublic static void main(String[] args) {\n    try (var conn = new Res(\"conn\", false); var stmt = new Res(\"stmt\", true)) {\n        throw new RuntimeException(\"query failed\");\n    } catch (RuntimeException e) {\n        System.out.println(\"caught: \" + e.getMessage());\n        System.out.println(\"suppressed: \" + e.getSuppressed()[0].getMessage());\n    }\n}</code></pre>",
   "pa": [
    [
     "<code>close stmt</code>, <code>close conn</code>, <code>caught: query failed</code>, <code>suppressed: close stmt</code>",
     "<code>close stmt</code>, <code>close conn</code>, <code>caught: query failed</code>, <code>suppressed: close stmt</code>"
    ],
    [
     "<code>close conn</code>, <code>close stmt</code>, <code>caught: query failed</code>, <code>suppressed: close stmt</code>",
     "<code>close conn</code>, <code>close stmt</code>, <code>caught: query failed</code>, <code>suppressed: close stmt</code>"
    ],
    [
     "<code>close stmt</code>, <code>close conn</code>, <code>caught: close stmt</code>, <code>suppressed: query failed</code>",
     "<code>close stmt</code>, <code>close conn</code>, <code>caught: close stmt</code>, <code>suppressed: query failed</code>"
    ],
    [
     "<code>close stmt</code>, then <code>conn.close()</code> is skipped and <code>caught: close stmt</code> is printed",
     "<code>close stmt</code>, sau đó bỏ qua <code>conn.close()</code> và in <code>caught: close stmt</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>try-with-resources</code> closes resources in reverse declaration order (<code>stmt</code> then <code>conn</code>) and still closes <code>conn</code> even if <code>stmt.close()</code> throws. The primary exception from the <code>try</code> body (<code>query failed</code>) is preserved, while the close failure is attached as a suppressed exception instead of masking the original error as old <code>try/finally</code> blocks often did.",
   "gtVi": "<code>try-with-resources</code> đóng tài nguyên theo thứ tự ngược lúc khai báo (<code>stmt</code> trước rồi tới <code>conn</code>) và vẫn đóng <code>conn</code> dù <code>stmt.close()</code> ném lỗi. Lỗi chính trong thân <code>try</code> (<code>query failed</code>) được giữ nguyên, còn lỗi khi đóng gắn vào <code>suppressed</code> chứ không đè mất lỗi gốc như <code>try/finally</code> cũ."
  },
  {
   "ch": 1,
   "nguon": "sb-1-5-collections",
   "en": "What does this Java 21 snippet print?<pre><code>static class Tag {\n    String code;\n    Tag(String c) { code = c; }\n    public boolean equals(Object o) { return o instanceof Tag t &amp;&amp; Objects.equals(code, t.code); }\n    public int hashCode() { return Objects.hashCode(code); }\n}\nvar set = new HashSet&lt;Tag&gt;();\nvar t = new Tag(\"AI-01\");\nset.add(t);\nt.code = \"AI-02\";\nSystem.out.println(set.contains(t) + \" \" + set.size() + \" \" + set.remove(t));</code></pre>",
   "vi": "Đoạn mã Java 21 này in ra gì?<pre><code>static class Tag {\n    String code;\n    Tag(String c) { code = c; }\n    public boolean equals(Object o) { return o instanceof Tag t &amp;&amp; Objects.equals(code, t.code); }\n    public int hashCode() { return Objects.hashCode(code); }\n}\nvar set = new HashSet&lt;Tag&gt;();\nvar t = new Tag(\"AI-01\");\nset.add(t);\nt.code = \"AI-02\";\nSystem.out.println(set.contains(t) + \" \" + set.size() + \" \" + set.remove(t));</code></pre>",
   "pa": [
    [
     "<code>false 1 false</code>",
     "<code>false 1 false</code>"
    ],
    [
     "<code>true 1 true</code>",
     "<code>true 1 true</code>"
    ],
    [
     "<code>false 0 false</code>",
     "<code>false 0 false</code>"
    ],
    [
     "<code>true 1 false</code>",
     "<code>true 1 false</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>t.code</code> changes after insertion, <code>t.hashCode()</code> changes, so <code>contains(t)</code> and <code>remove(t)</code> look in the bucket for <code>\"AI-02\"</code> while <code>t</code> is stranded in the bucket for <code>\"AI-01\"</code>. The entry stays stuck in the set (<code>size == 1</code>), which is why map/set keys should be immutable records and JPA entities should not hash on mutable DB-generated IDs.",
   "gtVi": "Khi sửa <code>t.code</code> sau lúc thêm vào, <code>hashCode()</code> đổi theo nên <code>contains(t)</code> và <code>remove(t)</code> tìm ở ngăn của <code>\"AI-02\"</code> trong khi đối tượng kẹt ở ngăn cũ của <code>\"AI-01\"</code>. Phần tử vẫn nằm đó (<code>size == 1</code>) nhưng không tìm hay xoá được, nên khoá của Set/Map phải bất biến."
  },
  {
   "ch": 2,
   "nguon": "sb-2-1-stream-api",
   "en": "What does this Java 21 snippet print?<pre><code>var labs = List.of(\"AI\", \"IoT\", \"Net\", \"Robot\");\nvar res = labs.stream()\n    .filter(s -&gt; { System.out.print(\"F:\" + s + \" \"); return s.contains(\"o\"); })\n    .map(s -&gt; { System.out.print(\"M:\" + s + \" \"); return s.toUpperCase(); })\n    .findFirst().orElse(\"-\");\nSystem.out.println(\"-&gt; \" + res);</code></pre>",
   "vi": "Đoạn mã Java 21 này in ra gì?<pre><code>var labs = List.of(\"AI\", \"IoT\", \"Net\", \"Robot\");\nvar res = labs.stream()\n    .filter(s -&gt; { System.out.print(\"F:\" + s + \" \"); return s.contains(\"o\"); })\n    .map(s -&gt; { System.out.print(\"M:\" + s + \" \"); return s.toUpperCase(); })\n    .findFirst().orElse(\"-\");\nSystem.out.println(\"-&gt; \" + res);</code></pre>",
   "pa": [
    [
     "<code>F:AI F:IoT M:IoT -&gt; IOT</code>",
     "<code>F:AI F:IoT M:IoT -&gt; IOT</code>"
    ],
    [
     "<code>F:AI F:IoT F:Net F:Robot M:IoT M:Robot -&gt; IOT</code>",
     "<code>F:AI F:IoT F:Net F:Robot M:IoT M:Robot -&gt; IOT</code>"
    ],
    [
     "<code>F:AI F:IoT F:Net F:Robot M:IoT -&gt; IOT</code>",
     "<code>F:AI F:IoT F:Net F:Robot M:IoT -&gt; IOT</code>"
    ],
    [
     "<code>-&gt; IOT</code> (side effects inside intermediate ops are skipped)",
     "<code>-&gt; IOT</code> (tác dụng phụ trong thao tác trung gian bị bỏ qua)"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Java streams evaluate lazily and vertically, one element at a time, and <code>findFirst()</code> short-circuits as soon as one match completes the pipeline. Unlike JavaScript array <code>filter().map()</code>, which eagerly filters all four items into an intermediate array first, <code>\"Net\"</code> and <code>\"Robot\"</code> are never touched.",
   "gtVi": "Stream Java chạy lười theo chiều dọc từng phần tử một, và <code>findFirst()</code> ngắt sớm ngay khi có phần tử đầu tiên đi hết pipeline. Khác với mảng JavaScript chạy háo hức lọc cả bốn phần tử trước rồi mới <code>map</code>, hai phần tử <code>\"Net\"</code> và <code>\"Robot\"</code> không hề bị đụng tới."
  },
  {
   "ch": 2,
   "nguon": "sb-2-3-thread-executor",
   "en": "A dashboard endpoint fetches lab info (300 ms), booking count (400 ms), and an external weather API (200 ms). The weather API occasionally throws 503. Which <code>CompletableFuture</code> design keeps total latency near 400 ms, protects the shared common pool, and still renders lab info and booking count when weather fails?",
   "vi": "Một endpoint bảng điều khiển gọi ba nguồn độc lập: thông tin lab (300 ms), số lượt đặt (400 ms) và API thời tiết ngoài (200 ms, thỉnh thoảng lỗi 503). Thiết kế <code>CompletableFuture</code> nào giữ độ trễ quanh 400 ms, không làm nghẽn common pool và vẫn trả thông tin lab cùng số lượt đặt khi thời tiết lỗi?",
   "pa": [
    [
     "Start all three via <code>supplyAsync(..., io)</code>, add <code>exceptionally</code>/<code>orTimeout</code> to weather, then combine and <code>join()</code>",
     "Chạy cả ba bằng <code>supplyAsync(..., io)</code>, gắn <code>exceptionally</code>/<code>orTimeout</code> cho thời tiết rồi ghép và <code>join()</code>"
    ],
    [
     "Call <code>supplyAsync</code> without an executor to use <code>ForkJoinPool.commonPool()</code>, and wrap the final <code>join()</code> in a single <code>try/catch</code>",
     "Gọi <code>supplyAsync</code> không truyền executor để dùng <code>ForkJoinPool.commonPool()</code>, rồi bọc lệnh <code>join()</code> cuối trong một khối <code>try/catch</code>"
    ],
    [
     "Chain the three calls inside nested <code>thenApply</code> callbacks on one future so each call starts right after the previous finishes",
     "Nối tiếp cả ba lời gọi bên trong các <code>thenApply</code> lồng nhau trên một future để mỗi lời gọi chạy ngay sau khi lời gọi trước xong"
    ],
    [
     "Submit all three to <code>Executors.newFixedThreadPool(1)</code> and call <code>future.get()</code> right after each <code>submit()</code> to catch errors",
     "Nộp cả ba vào <code>Executors.newFixedThreadPool(1)</code> rồi gọi ngay <code>future.get()</code> sau mỗi lần <code>submit()</code> để bắt lỗi sớm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Starting all three futures on a dedicated I/O executor overlaps their waiting times to ~400 ms without starving <code>ForkJoinPool.commonPool()</code>, and attaching <code>.exceptionally()</code> to the weather future turns a 503 into a fallback value so the other two results still render. Wrapping only the final <code>join()</code> in <code>try/catch</code> discards the lab and booking results whenever weather fails.",
   "gtVi": "Khởi chạy cả ba trên executor I/O riêng giúp chồng thời gian chờ còn ~400 ms mà không làm đói <code>commonPool</code>, còn <code>.exceptionally()</code> trên future thời tiết biến lỗi 503 thành giá trị dự phòng để hai nguồn kia vẫn hiển thị. Nếu chỉ <code>try/catch</code> quanh <code>join()</code> cuối thì lỗi thời tiết sẽ làm mất luôn cả ba kết quả."
  },
  {
   "ch": 2,
   "nguon": "sb-2-5-virtual-threads",
   "en": "You enable <code>spring.threads.virtual.enabled=true</code> on a Spring Boot 4 app using PostgreSQL with HikariCP's default pool of 10 connections. When 1,000 concurrent requests each run a 100 ms database query, roughly how long does the batch take and why?",
   "vi": "Bạn bật <code>spring.threads.virtual.enabled=true</code> cho ứng dụng Spring Boot 4 dùng PostgreSQL với pool HikariCP mặc định 10 kết nối. Khi 1.000 request đồng thời đều chạy một truy vấn CSDL mất 100 ms, cả đợt mất khoảng bao lâu và vì sao?",
   "pa": [
    [
     "About 10 seconds, because all 1,000 virtual threads still queue behind the 10 HikariCP connections",
     "Khoảng 10 giây, vì 1.000 virtual thread vẫn phải xếp hàng qua đúng 10 kết nối HikariCP"
    ],
    [
     "About 100 ms, because virtual threads let all 1,000 JDBC queries share the 10 TCP sockets simultaneously",
     "Khoảng 100 ms, vì virtual thread cho phép cả 1.000 truy vấn JDBC chạy song song qua cùng 10 socket TCP"
    ],
    [
     "About 500 ms, because Tomcat still caps active virtual threads at 200 concurrent requests by default",
     "Khoảng 500 ms, vì Tomcat mặc định vẫn giới hạn tối đa 200 virtual thread chạy đồng thời cùng một lúc"
    ],
    [
     "About 100 seconds, because Java 21 virtual threads cannot unmount while waiting on a HikariCP pool",
     "Khoảng 100 giây, vì virtual thread trên Java 21 không tháo được carrier khi chờ lấy kết nối HikariCP"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Virtual threads make thread waiting cheap, but they do not bypass downstream resource limits: 1,000 queries of 100 ms through a 10-connection pool run in 100 waves (~10 seconds). Thinking virtual threads multiplex 1,000 JDBC queries over 10 connections in 100 ms is a common misconception—DB pool size and PostgreSQL capacity remain the real bottleneck.",
   "gtVi": "Virtual thread chỉ gỡ trần số luồng chờ chứ không bỏ giới hạn hệ thống phía sau: 1.000 truy vấn 100 ms đi qua pool 10 kết nối vẫn thành 100 đợt (~10 giây). Hiểu nhầm rằng virtual thread làm 1.000 truy vấn xong trong 100 ms là bẫy phổ biến—cỡ pool và sức chịu của PostgreSQL mới là nút thắt thật."
  },
  {
   "ch": 2,
   "nguon": "sb-2-6-jvm-gc",
   "en": "A Spring Boot service adds a 100 KB report array into a <code>static final Map&lt;Long, byte[]&gt;</code> on every request without eviction. After a few hours it crashes with <code>OutOfMemoryError: Java heap space</code>. Which diagnosis and fix are right?",
   "vi": "Một dịch vụ Spring Boot thêm mảng báo cáo 100 KB vào một <code>static final Map&lt;Long, byte[]&gt;</code> ở mỗi request mà không xoá bớt. Sau vài giờ nó chết với <code>OutOfMemoryError: Java heap space</code>. Chẩn đoán và cách sửa nào đúng?",
   "pa": [
    [
     "Entries stay reachable from a GC root; inspect with <code>jcmd GC.class_histogram</code> and switch to a bounded LRU or Redis",
     "Mảng vẫn tới được từ gốc GC; soi bằng <code>jcmd GC.class_histogram</code> và đổi sang cache LRU có trần hoặc Redis"
    ],
    [
     "G1 GC missed old-generation arrays automatically; call <code>System.gc()</code> at the end of each request to free them",
     "G1 GC bỏ sót các mảng ở thế hệ già; chỉ cần gọi <code>System.gc()</code> ở cuối mỗi request để giải phóng bộ nhớ cho map"
    ],
    [
     "Switch from G1 GC to generational ZGC and double <code>-Xmx</code> so the static map grows safely without ever hitting OOM",
     "Đổi từ G1 GC sang ZGC phân thế hệ và tăng gấp đôi <code>-Xmx</code> để map static phình thoải mái mà không bao giờ OOM"
    ],
    [
     "Thread stack memory overflowed because byte arrays live on the thread stack; raise <code>-Xss</code> from 1 MB to 4 MB",
     "Tràn bộ nhớ stack của luồng vì mảng byte nằm trên stack; chỉ cần tăng cờ <code>-Xss</code> từ 1 MB lên 4 MB"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A static field is a GC root, so every entry kept in that unbounded map remains strongly reachable and constitutes a Java memory leak. Doubling <code>-Xmx</code> or switching to ZGC only delays the crash; you must bound or externalize the cache (and use <code>-XX:+ExitOnOutOfMemoryError</code> in production).",
   "gtVi": "Trường <code>static</code> là một gốc GC nên mọi phần tử trong map không giới hạn vẫn còn đường tham chiếu tới được, gây rò bộ nhớ thật sự trên Java. Tăng <code>-Xmx</code> hay đổi sang ZGC chỉ làm chết muộn hơn chứ không hết rò; cần đặt trần đuổi mục cũ (LRU/Caffeine) hoặc đẩy sang Redis."
  },
  {
   "ch": 3,
   "nguon": "sb-3-2-dependency-injection",
   "en": "<code>BookingService</code> injects <code>InvoiceService</code> through its constructor, and <code>InvoiceService</code> injects <code>BookingService</code> through its constructor. On Spring Boot 4 with default settings, what happens at startup and what is the best fix?",
   "vi": "<code>BookingService</code> tiêm <code>InvoiceService</code> qua constructor, còn <code>InvoiceService</code> lại tiêm <code>BookingService</code> qua constructor. Ở Spring Boot 4 với cấu hình mặc định, chuyện gì xảy ra lúc khởi động và cách sửa tốt nhất là gì?",
   "pa": [
    [
     "Startup fails with a cycle error; move shared logic into a third bean or decouple with events",
     "Khởi động báo lỗi vòng phụ thuộc; tách logic chung sang bean thứ ba hoặc tách rời bằng sự kiện"
    ],
    [
     "Startup succeeds because Spring Boot 4 automatically creates lazy CGLIB proxies for every circular constructor pair",
     "Khởi động thành công vì Spring Boot 4 tự sinh proxy CGLIB nạp lười cho mọi cặp constructor phụ thuộc vòng"
    ],
    [
     "Startup fails only on the first HTTP request; set <code>spring.main.allow-circular-references=true</code> as the permanent fix",
     "Chỉ lỗi ở request HTTP đầu tiên; bật <code>spring.main.allow-circular-references=true</code> là cách sửa triệt để nhất"
    ],
    [
     "Startup succeeds cleanly, and Spring silently passes <code>null</code> for one of the two constructor parameters",
     "Khởi động thành công bình thường, nhưng một trong hai tham số constructor bị Spring lặng lẽ tiêm <code>null</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Since Spring Boot 2.6, circular references are prohibited by default, and constructor cycles have no valid instantiation order anyway. Even setting <code>spring.main.allow-circular-references=true</code> cannot resolve a pure constructor cycle and is explicitly discouraged; breaking the cycle via a third bean or domain events fixes the design.",
   "gtVi": "Từ Spring Boot 2.6, tham chiếu vòng bị cấm mặc định, và vòng qua constructor vốn không có thứ tự tạo nào khả thi. Ngay cả cờ <code>allow-circular-references=true</code> cũng là giải pháp đường cùng và không gỡ được vòng constructor thuần; tách logic chung sang bean thứ ba hoặc dùng sự kiện mới là cách sửa đúng."
  },
  {
   "ch": 3,
   "nguon": "sb-3-4-bean-lifecycle",
   "en": "A developer attaches <code>@PreDestroy</code> to two beans: a <code>@Scope(\"prototype\")</code> <code>ExportJob</code> bean and a singleton <code>MetricsBuffer</code> bean. In production, neither hook runs when <code>ExportJob</code> finishes or when the container is OOMKilled with <code>SIGKILL</code> (exit 137). Why?",
   "vi": "Một lập trình viên gắn <code>@PreDestroy</code> lên hai bean: <code>ExportJob</code> có <code>@Scope(\"prototype\")</code> và singleton <code>MetricsBuffer</code>. Trên production, cả hai hàm đều không chạy khi <code>ExportJob</code> xong việc hay khi container bị OOMKill bằng <code>SIGKILL</code> (mã 137). Vì sao?",
   "pa": [
    [
     "Spring skips destroy callbacks on prototypes, and singleton <code>@PreDestroy</code> only runs on graceful shutdown, not <code>SIGKILL</code>",
     "Spring không gọi hàm huỷ cho prototype, còn <code>@PreDestroy</code> của singleton chỉ chạy khi tắt êm, không chạy khi <code>SIGKILL</code>"
    ],
    [
     "Spring Boot 4 disabled Jakarta <code>@PreDestroy</code> by default and requires implementing <code>DisposableBean</code> on every bean instead",
     "Spring Boot 4 tắt mặc định <code>@PreDestroy</code> của Jakarta và bắt buộc mọi bean phải cài interface <code>DisposableBean</code> thay thế"
    ],
    [
     "<code>@PreDestroy</code> runs on prototype beans only when injected via <code>ObjectProvider</code>, and runs on <code>SIGKILL</code> if marked <code>synchronized</code>",
     "<code>@PreDestroy</code> chỉ chạy cho prototype khi tiêm qua <code>ObjectProvider</code>, và chạy khi <code>SIGKILL</code> nếu gắn <code>synchronized</code>"
    ],
    [
     "<code>@PreDestroy</code> is only invoked by <code>SmartLifecycle.stop()</code> when the bean also declares a matching <code>@PostConstruct</code> method",
     "<code>@PreDestroy</code> chỉ được <code>SmartLifecycle.stop()</code> gọi khi bean đó có khai báo thêm một phương thức <code>@PostConstruct</code> đi kèm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "For <code>prototype</code> beans, Spring creates and initializes them and hands them off without tracking their destruction. For singletons, <code>@PreDestroy</code> runs only during graceful context shutdown (<code>ctx.close()</code> or <code>SIGTERM</code>), never on <code>SIGKILL</code> or exit 137, so you must not rely solely on <code>@PreDestroy</code> to persist critical data.",
   "gtVi": "Với bean <code>prototype</code>, Spring tạo và khởi tạo xong là quên luôn, không quản lý bước huỷ. Với singleton, <code>@PreDestroy</code> chỉ chạy khi ứng dụng tắt êm (<code>SIGTERM</code>, <code>ctx.close()</code>), không bao giờ chạy khi <code>SIGKILL</code> hay mã 137, nên đừng dựa vào nó để lưu dữ liệu quan trọng."
  },
  {
   "ch": 3,
   "nguon": "sb-3-5-proxy-aop",
   "en": "A <code>@Service</code> class has a <code>@Transactional</code> method (so Spring Boot wraps it in a CGLIB proxy) and also declares:<pre><code>private final JdbcClient db;\npublic final long countAll() {\n    return db.sql(\"SELECT count(*) FROM booking\").query(Long.class).single();\n}</code></pre>A controller calls <code>bookingService.countAll()</code>. What happens?",
   "vi": "Một <code>@Service</code> có hàm <code>@Transactional</code> (nên Spring Boot bọc nó bằng proxy CGLIB) và khai báo thêm:<pre><code>private final JdbcClient db;\npublic final long countAll() {\n    return db.sql(\"SELECT count(*) FROM booking\").query(Long.class).single();\n}</code></pre>Controller gọi <code>bookingService.countAll()</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Throws <code>NullPointerException</code> on <code>this.db</code> because CGLIB cannot override <code>final</code> and runs on the proxy",
     "Ném <code>NullPointerException</code> ở <code>this.db</code> vì CGLIB không ghi đè được <code>final</code> nên chạy trên proxy"
    ],
    [
     "Succeeds inside a read-only transaction because CGLIB automatically intercepts all <code>public</code> methods on the class",
     "Chạy thành công trong một giao dịch chỉ đọc vì CGLIB tự chặn được mọi phương thức <code>public</code> trong class"
    ],
    [
     "Spring Boot detects the <code>final</code> method during context refresh and fails fast with <code>BeanCreationException</code>",
     "Spring Boot phát hiện hàm <code>final</code> trong lúc khởi động context và dừng ngay với lỗi <code>BeanCreationException</code>"
    ],
    [
     "Runs normally on the real target bean, only skipping transaction management because <code>countAll()</code> has no <code>@Transactional</code>",
     "Chạy bình thường trên bean thật, chỉ bỏ qua giao dịch vì <code>countAll()</code> không gắn <code>@Transactional</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "CGLIB proxies work by generating a subclass and overriding non-final methods to delegate to the real target bean. Because a <code>final</code> method cannot be overridden, the call runs directly on the proxy instance—whose constructor was bypassed and whose <code>db</code> field is <code>null</code>—triggering a <code>NullPointerException</code>.",
   "gtVi": "Proxy CGLIB hoạt động bằng cách sinh lớp con rồi ghi đè các hàm để chuyển tiếp sang bean thật. Vì không ghi đè được hàm <code>final</code>, lời gọi chạy thẳng trên chính đối tượng proxy vốn có field <code>db</code> bằng <code>null</code>, gây <code>NullPointerException</code> thay vì chuyển sang bean thật."
  },
  {
   "ch": 3,
   "nguon": "sb-3-7-profile-config",
   "en": "Your app defines:<pre><code>@ConfigurationProperties(\"labflow.booking\")\n@Validated\nrecord BookingProps(@Min(1) @Max(8) int maxHours) {}</code></pre><code>application.yml</code> sets <code>max-hours: 4</code>, and someone starts the container with env var <code>LABFLOW_BOOKING_MAXHOURS=12</code>. What happens?",
   "vi": "Ứng dụng khai báo:<pre><code>@ConfigurationProperties(\"labflow.booking\")\n@Validated\nrecord BookingProps(@Min(1) @Max(8) int maxHours) {}</code></pre><code>application.yml</code> đặt <code>max-hours: 4</code>, và ai đó chạy container với biến môi trường <code>LABFLOW_BOOKING_MAXHOURS=12</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Startup fails fast with a binding error naming <code>labflow.booking.maxHours</code>, <code>12</code>, and the env var origin",
     "Khởi động dừng ngay với lỗi binding nêu rõ <code>labflow.booking.maxHours</code>, giá trị <code>12</code> và nguồn biến môi trường"
    ],
    [
     "Startup succeeds using <code>4</code> from <code>application.yml</code> because the invalid environment variable is silently skipped",
     "Khởi động thành công và dùng giá trị <code>4</code> trong <code>application.yml</code> vì biến môi trường sai bị lặng lẽ bỏ qua"
    ],
    [
     "Startup succeeds using <code>8</code> because Spring Boot clamps out-of-range <code>@Max</code> configuration values automatically",
     "Khởi động thành công và dùng <code>8</code> vì Spring Boot tự ép các giá trị cấu hình vượt <code>@Max</code> về cận trên"
    ],
    [
     "Startup succeeds with <code>12</code> because <code>@Validated</code> only checks HTTP controller inputs, not configuration records",
     "Khởi động thành công với <code>12</code> vì <code>@Validated</code> chỉ chạy trên tham số HTTP controller chứ không chạy trên record cấu hình"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Environment variables override <code>application.yml</code> via relaxed binding, so <code>12</code> wins over <code>4</code>, and <code>@Validated</code> triggers Bean Validation during startup binding. Rather than clamping or falling back to YAML, Spring Boot fails fast and prints the exact property, rejected value, and origin so misconfigurations never reach traffic.",
   "gtVi": "Biến môi trường ghi đè <code>application.yml</code> nhờ gắn linh hoạt (relaxed binding) nên giá trị <code>12</code> thắng <code>4</code>, và <code>@Validated</code> kiểm ngay lúc khởi động. Spring Boot không tự ép về 8 hay quay về file YAML mà dừng khởi động ngay, chỉ rõ thuộc tính và nguồn gây lỗi."
  },
  {
   "ch": 4,
   "nguon": "sb-4-1-restcontroller",
   "en": "A <code>@RestController</code> with <code>@RequestMapping(\"/rooms\")</code> defines only <code>@GetMapping</code>, <code>@PostMapping</code>, and <code>@GetMapping(\"/{id}\")</code> taking <code>@PathVariable long id</code>. Client A sends <code>DELETE /rooms</code>, and Client B sends <code>GET /rooms/abc</code>. What HTTP status codes does Spring MVC return?",
   "vi": "Một <code>@RestController</code> có <code>@RequestMapping(\"/rooms\")</code> chỉ khai báo <code>@GetMapping</code>, <code>@PostMapping</code> và <code>@GetMapping(\"/{id}\")</code> nhận <code>@PathVariable long id</code>. Client A gửi <code>DELETE /rooms</code>, Client B gửi <code>GET /rooms/abc</code>. Spring MVC trả mã HTTP nào?",
   "pa": [
    [
     "<code>405 Method Not Allowed</code> for Client A, and <code>400 Bad Request</code> for Client B",
     "<code>405 Method Not Allowed</code> cho Client A, và <code>400 Bad Request</code> cho Client B"
    ],
    [
     "<code>404 Not Found</code> for Client A, and <code>404 Not Found</code> for Client B",
     "<code>404 Not Found</code> cho Client A, và <code>404 Not Found</code> cho Client B"
    ],
    [
     "<code>405 Method Not Allowed</code> for Client A, and <code>500 Internal Server Error</code> for Client B",
     "<code>405 Method Not Allowed</code> cho Client A, và <code>500 Internal Server Error</code> cho Client B"
    ],
    [
     "<code>400 Bad Request</code> for Client A, and <code>404 Not Found</code> for Client B",
     "<code>400 Bad Request</code> cho Client A, và <code>404 Not Found</code> cho Client B"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>/rooms</code> exists in the mapping table for <code>GET</code> and <code>POST</code>, so <code>DELETE /rooms</code> returns <code>405</code> with an <code>Allow</code> header rather than <code>404</code>. <code>GET /rooms/abc</code> matches <code>/{id}</code>, fails string-to-<code>long</code> conversion with <code>MethodArgumentTypeMismatchException</code>, and returns <code>400</code> (unless the path pattern itself restricts digits with <code>{id:\\d+}</code>).",
   "gtVi": "Đường dẫn <code>/rooms</code> có trong bảng ánh xạ cho <code>GET</code> và <code>POST</code> nên <code>DELETE /rooms</code> trả <code>405</code> kèm header <code>Allow</code> chứ không phải <code>404</code>. Còn <code>GET /rooms/abc</code> khớp mẫu <code>/{id}</code> nhưng đổi <code>\"abc\"</code> sang <code>long</code> thất bại (<code>MethodArgumentTypeMismatchException</code>) nên trả <code>400</code>."
  },
  {
   "ch": 4,
   "nguon": "sb-4-2-dto",
   "en": "An endpoint returns a <code>Student</code> entity directly, which has a bidirectional <code>List&lt;Booking&gt;</code> plus <code>passwordHash</code> and <code>failedLogins</code>. On Spring Boot 4 / Jackson 3, calling <code>GET /me</code> returns HTTP 200 with 8 KB of deeply nested JSON cut off at depth 500. A teammate suggests adding <code>@JsonIgnore</code> on <code>Booking.getStudent()</code> and keeping the entity return type. Why is that fix still bad?",
   "vi": "Một endpoint trả thẳng entity <code>Student</code> (có quan hệ hai chiều <code>List&lt;Booking&gt;</code> cùng <code>passwordHash</code> và <code>failedLogins</code>). Trên Spring Boot 4 / Jackson 3, gọi <code>GET /me</code> ra HTTP 200 với 8 KB JSON lồng sâu bị cắt ở tầng 500. Đồng đội đề xuất gắn <code>@JsonIgnore</code> lên <code>Booking.getStudent()</code> và vẫn trả thẳng entity. Vì sao cách sửa đó vẫn dở?",
   "pa": [
    [
     "It stops the loop, but still leaks <code>passwordHash</code> and ties the API shape to entity fields",
     "Nó cắt được vòng lặp nhưng vẫn làm lộ <code>passwordHash</code> và trói API vào trường của entity"
    ],
    [
     "Jackson 3 ignores <code>@JsonIgnore</code> on JavaBean getters and only honors it on Java <code>record</code> components",
     "Jackson 3 bỏ qua <code>@JsonIgnore</code> trên getter của JavaBean và chỉ đọc annotation đó khi đặt trên thành phần <code>record</code>"
    ],
    [
     "Adding <code>@JsonIgnore</code> makes Spring MVC return <code>406 Not Acceptable</code> whenever the booking list is empty",
     "Gắn <code>@JsonIgnore</code> khiến Spring MVC trả <code>406 Not Acceptable</code> mỗi khi danh sách lượt đặt của sinh viên rỗng"
    ],
    [
     "It breaks the JPA relationship in PostgreSQL because <code>@JsonIgnore</code> prevents Hibernate from loading foreign keys",
     "Nó làm hỏng quan hệ JPA trong PostgreSQL vì <code>@JsonIgnore</code> ngăn Hibernate nạp các cột khoá ngoại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Putting <code>@JsonIgnore</code> on the back-reference only breaks the nesting cycle; every other getter on <code>Student</code>—including <code>passwordHash</code>, <code>failedLogins</code>, and any future sensitive column—still serializes into JSON unless blacklisted one by one. Returning a dedicated response record DTO whitelists exactly what clients may see and decouples API shape from entity refactoring.",
   "gtVi": "Gắn <code>@JsonIgnore</code> lên tham chiếu ngược chỉ dừng vòng lặp; mọi getter khác của <code>Student</code>—kể cả <code>passwordHash</code>, <code>failedLogins</code> hay cột nhạy cảm thêm sau này—vẫn bị ghi ra JSON. Trả về một record DTO riêng giúp chỉ định rõ danh sách cho phép và tách hợp đồng API khỏi bảng CSDL."
  },
  {
   "ch": 4,
   "nguon": "sb-4-3-requestbody",
   "en": "Your Spring Boot 4 <code>@RestController</code> defines <code>@PostMapping(value = \"/bookings\", consumes = MediaType.APPLICATION_JSON_VALUE)</code> taking <code>@RequestBody BookingRequest req</code> and returning a <code>BookingView</code> record DTO, with default Spring MVC message converters (no CSV converter configured). Client A sends <code>Content-Type: text/plain</code>; Client B sends valid JSON with <code>Accept: text/csv</code>. What status codes do they get?",
   "vi": "Một <code>@RestController</code> Spring Boot 4 khai báo <code>@PostMapping(value = \"/bookings\", consumes = MediaType.APPLICATION_JSON_VALUE)</code> nhận <code>@RequestBody BookingRequest req</code> và trả về record DTO <code>BookingView</code>, dùng bộ message converter mặc định của Spring MVC (không thêm converter CSV). Client A gửi <code>Content-Type: text/plain</code>; Client B gửi JSON hợp lệ kèm <code>Accept: text/csv</code>. Họ nhận mã trạng thái nào?",
   "pa": [
    [
     "Client A gets <code>415 Unsupported Media Type</code>; Client B gets <code>406 Not Acceptable</code>",
     "Client A nhận <code>415 Unsupported Media Type</code>; Client B nhận <code>406 Not Acceptable</code>"
    ],
    [
     "Client A gets <code>406 Not Acceptable</code>; Client B gets <code>415 Unsupported Media Type</code>",
     "Client A nhận <code>406 Not Acceptable</code>; Client B nhận <code>415 Unsupported Media Type</code>"
    ],
    [
     "Client A gets <code>400 Bad Request</code>; Client B gets <code>200 OK</code> with JSON ignoring <code>Accept</code>",
     "Client A nhận <code>400 Bad Request</code>; Client B nhận <code>200 OK</code> với JSON và bỏ qua header <code>Accept</code>"
    ],
    [
     "Client A gets <code>415 Unsupported Media Type</code>; Client B gets <code>400 Bad Request</code>",
     "Client A nhận <code>415 Unsupported Media Type</code>; Client B nhận <code>400 Bad Request</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Content-Type</code> describes the request body format, so an unsupported <code>text/plain</code> body produces <code>415 Unsupported Media Type</code>. <code>Accept</code> states what response formats the client can read; since the handler returns a <code>BookingView</code> DTO and none of Spring MVC's default message converters can serialize a DTO as <code>text/csv</code>, Client B gets <code>406 Not Acceptable</code>. Swapping 415 and 406 is a frequent mistake.",
   "gtVi": "<code>Content-Type</code> khai báo định dạng body gửi lên, nên gửi <code>text/plain</code> vào endpoint chỉ nhận JSON trả <code>415 Unsupported Media Type</code>. <code>Accept</code> nêu định dạng client đọc được khi nhận về; vì handler trả về record DTO <code>BookingView</code> và các converter mặc định của Spring MVC không ghi được DTO ra <code>text/csv</code>, Client B nhận <code>406 Not Acceptable</code>—rất hay bị nhớ ngược hai mã này."
  },
  {
   "ch": 4,
   "nguon": "sb-4-5-thiet-ke-rest",
   "en": "On a 1-million-row <code>bookings</code> table where 50 bookings share each <code>start_at</code> timestamp, a developer builds offset pagination <code>GET /bookings?sort=startAt,desc&amp;size=20</code> with <code>JdbcClient</code>. Assuming no concurrent writes while paging, they want to prevent SQL injection in <code>ORDER BY</code> and stop duplicate or missing rows caused by tied timestamps across pages. What should they implement?",
   "vi": "Trên bảng <code>bookings</code> một triệu dòng có 50 lượt trùng mỗi mốc <code>start_at</code>, lập trình viên làm phân trang offset <code>GET /bookings?sort=startAt,desc&amp;size=20</code> bằng <code>JdbcClient</code>. Giả sử không có ghi/xoá đồng thời lúc chuyển trang, họ muốn chặn SQL injection ở <code>ORDER BY</code> và hết lỗi trùng hoặc sót dòng do các mốc giờ trùng nhau. Nên làm thế nào?",
   "pa": [
    [
     "Whitelist allowed columns for <code>sort</code>, clamp <code>size</code>, and add a tie-breaker like <code>ORDER BY start_at DESC, id DESC</code>",
     "Dùng danh sách trắng cho <code>sort</code>, giới hạn <code>size</code> và thêm cột phá hoà <code>ORDER BY start_at DESC, id DESC</code>"
    ],
    [
     "Pass the user's <code>sort</code> string as a prepared statement parameter <code>ORDER BY ? DESC</code> and keep <code>size</code> unbounded",
     "Truyền chuỗi <code>sort</code> của client vào tham số <code>ORDER BY ? DESC</code> của prepared statement và giữ <code>size</code> tự do"
    ],
    [
     "Use <code>ORDER BY ? DESC</code> with a whitelist, and omit any tie-breaker because PostgreSQL always sorts equal timestamps by primary key",
     "Dùng <code>ORDER BY ? DESC</code> kèm danh sách trắng, và bỏ cột phá hoà vì PostgreSQL luôn tự sắp mốc giờ trùng theo khoá chính"
    ],
    [
     "Allow arbitrary column names after stripping single quotes from <code>sort</code>, and switch <code>LIMIT/OFFSET</code> to <code>SELECT DISTINCT</code>",
     "Cho phép mọi tên cột sau khi xoá dấu nháy đơn khỏi <code>sort</code>, rồi thêm <code>SELECT DISTINCT</code> vào câu <code>LIMIT/OFFSET</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prepared statement placeholders (<code>?</code>) bind values, not SQL column identifiers, so dynamic sorting must map client keys through a strict server-side whitelist (and clamp <code>size</code> to prevent huge responses). Appending a unique tie-breaker column (<code>id DESC</code>) makes row order deterministic across offset pages when timestamps tie (while handling concurrent writes or deep pages additionally calls for keyset pagination).",
   "gtVi": "Dấu <code>?</code> của prepared statement chỉ nhận giá trị chứ không nhận tên cột, nên phải ánh xạ tham số <code>sort</code> qua danh sách trắng phía server (và giới hạn <code>size</code>). Thêm cột phá hoà duy nhất (<code>id DESC</code>) giúp thứ tự cố định giữa các trang offset khi nhiều dòng trùng <code>start_at</code> (còn khi có ghi/xoá đồng thời hoặc trang sâu thì cần thêm phân trang keyset)."
  },
  {
   "ch": 5,
   "nguon": "sb-5-1-bean-validation",
   "en": "A profile DTO validates a nickname with <code>@Size(max = 5) String nick</code>. A user pastes <code>\"Hoàng\"</code> from macOS (stored in NFD as <code>a</code> + combining grave accent) and another enters <code>\"🐱🐱🐱\"</code> (three emojis). Bean Validation rejects both with 400. Why, and how should you handle this?",
   "vi": "DTO hồ sơ kiểm biệt danh bằng <code>@Size(max = 5) String nick</code>. Một người dùng dán chữ <code>\"Hoàng\"</code> từ macOS (dạng tổ hợp NFD gồm <code>a</code> + dấu huyền rời) và người khác nhập <code>\"🐱🐱🐱\"</code> (ba emoji). Bean Validation từ chối cả hai với 400. Vì sao và nên xử lý thế nào?",
   "pa": [
    [
     "<code>@Size</code> counts UTF-16 code units (6 for both); use generous limits and normalize user text to NFC",
     "<code>@Size</code> đếm đơn vị UTF-16 (cả hai đều là 6); hãy đặt giới hạn rộng và chuẩn hoá chuỗi về NFC"
    ],
    [
     "<code>@Size</code> counts UTF-8 byte length (over 5 bytes for Vietnamese and emojis); switch to <code>@Length</code> so Hibernate counts visual characters",
     "<code>@Size</code> đếm số byte UTF-8 (tiếng Việt và emoji đều quá 5 byte); hãy đổi sang <code>@Length</code> để Hibernate đếm ký tự hiển thị"
    ],
    [
     "Jackson 3 adds an invisible BOM prefix to non-ASCII JSON strings; set <code>spring.jackson.utf8=true</code> to strip it cleanly",
     "Jackson 3 tự chèn ký tự BOM ẩn vào chuỗi JSON ngoài ASCII; đặt <code>spring.jackson.utf8=true</code> để bỏ nó đi"
    ],
    [
     "<code>@Size</code> rejects any Unicode code point outside ASCII unless <code>@Pattern</code> explicitly enables Unicode matching mode",
     "<code>@Size</code> mặc định từ chối mọi ký tự Unicode ngoài bảng ASCII trừ khi gắn thêm <code>@Pattern</code> bật chế độ Unicode"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jakarta Bean Validation's <code>@Size</code> measures <code>CharSequence.length()</code>, which in Java counts UTF-16 code units: decomposed NFD Vietnamese adds combining marks (6 units) and each emoji uses a surrogate pair (3 × 2 = 6 units). Normalizing user text to NFC with <code>java.text.Normalizer</code> and leaving generous room in <code>@Size</code> prevents rejecting valid names.",
   "gtVi": "<code>@Size</code> của Bean Validation đo <code>String.length()</code> tức số đơn vị UTF-16: chữ có dấu tổ hợp NFD tốn thêm đơn vị cho dấu rời (thành 6) còn mỗi emoji tốn cặp 2 đơn vị (3 × 2 = 6). Chuẩn hoá về NFC bằng <code>java.text.Normalizer</code> và đặt giới hạn <code>@Size</code> đủ rộng sẽ tránh chặn nhầm tên hợp lệ."
  },
  {
   "ch": 5,
   "nguon": "sb-5-2-exception-handler-spring",
   "en": "During a PR review of a Spring Boot 4 <code>@RestControllerAdvice</code>, you spot two habits: returning <code>ex.getMessage()</code> directly in <code>@ExceptionHandler(DuplicateKeyException.class)</code>, and echoing each field's rejected value in the <code>ProblemDetail</code> validation <code>errors</code> list. Choose TWO concrete security or API risks with these habits.",
   "vi": "Khi review PR của một <code>@RestControllerAdvice</code> trên Spring Boot 4, bạn thấy hai thói quen: trả thẳng <code>ex.getMessage()</code> trong <code>@ExceptionHandler(DuplicateKeyException.class)</code>, và trả lại cả giá trị bị từ chối của từng trường trong mảng <code>errors</code> của <code>ProblemDetail</code>. Chọn HAI rủi ro bảo mật hoặc API cụ thể của hai cách làm này.",
   "pa": [
    [
     "<code>DuplicateKeyException.getMessage()</code> leaks internal SQL, table/column names, and database constraint names to attackers",
     "<code>DuplicateKeyException.getMessage()</code> làm lộ câu SQL nội bộ, tên bảng/cột và tên ràng buộc CSDL cho kẻ tấn công"
    ],
    [
     "Echoing rejected field values can leak sensitive inputs like passwords or reflect untrusted strings such as <code>&lt;script&gt;</code> into clients",
     "Trả lại giá trị bị từ chối có thể làm lộ dữ liệu nhạy cảm như mật khẩu hoặc phản xạ chuỗi độc hại như <code>&lt;script&gt;</code> về phía client"
    ],
    [
     "<code>ProblemDetail</code> drops any <code>detail</code> string longer than 100 characters and replaces the status with 500",
     "<code>ProblemDetail</code> sẽ cắt bỏ mọi chuỗi <code>detail</code> dài quá 100 ký tự và tự đổi mã trạng thái sang 500"
    ],
    [
     "<code>DuplicateKeyException</code> is a checked exception, so <code>@ExceptionHandler</code> will never intercept it from a controller",
     "<code>DuplicateKeyException</code> là checked exception nên <code>@ExceptionHandler</code> sẽ không bao giờ bắt được từ controller"
    ],
    [
     "<code>ResponseEntityExceptionHandler</code> strips custom properties like <code>errors</code> unless XML serialization is enabled",
     "<code>ResponseEntityExceptionHandler</code> tự xoá mọi thuộc tính mở rộng như <code>errors</code> trừ khi bật tuần tự hoá XML"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Spring's <code>DuplicateKeyException</code> wraps the driver's SQL and constraint details (such as <code>labs_code_key</code>), which aids reconnaissance if sent to clients instead of a fixed safe message. Similarly, echoing rejected values back in validation errors risks exposing secrets in logs/UI or enabling reflected XSS if a client renders them unsafely.",
   "gtVi": "<code>DuplicateKeyException</code> của Spring chứa nguyên câu SQL và tên ràng buộc (như <code>labs_code_key</code>), đưa ra ngoài sẽ giúp kẻ tấn công dò lược đồ thay vì trả câu thông báo cố định. Tương tự, lặp lại giá trị bị từ chối trong lỗi validate có thể làm lộ mật khẩu hoặc mở đường XSS nếu frontend hiển thị lại."
  },
  {
   "ch": 5,
   "nguon": "sb-5-3-custom-validator",
   "en": "You write a class-level <code>@BookingWindow</code> validator on <code>record NewBooking(@NotNull LocalDateTime startAt, @NotNull LocalDateTime endAt)</code> to verify <code>endAt.isAfter(startAt)</code>. Currently, missing <code>endAt</code> causes a <code>NullPointerException</code> inside your validator, and when <code>endAt &lt;= startAt</code> the error has no field name so the UI cannot highlight <code>endAt</code>. How do you fix both?",
   "vi": "Bạn viết validator mức lớp <code>@BookingWindow</code> trên <code>record NewBooking(@NotNull LocalDateTime startAt, @NotNull LocalDateTime endAt)</code> để kiểm <code>endAt.isAfter(startAt)</code>. Hiện tại thiếu <code>endAt</code> gây <code>NullPointerException</code> trong validator, còn khi <code>endAt &lt;= startAt</code> lỗi không có tên trường nên UI không gạch đỏ được ô <code>endAt</code>. Sửa cả hai thế nào?",
   "pa": [
    [
     "Return <code>true</code> when either date is <code>null</code>, and attach the error to <code>endAt</code> with <code>addPropertyNode(\"endAt\")</code>",
     "Trả <code>true</code> khi một trong hai ngày <code>null</code>, rồi gắn lỗi vào <code>endAt</code> bằng <code>addPropertyNode(\"endAt\")</code>"
    ],
    [
     "Return <code>false</code> when either field is <code>null</code>, and throw a <code>MethodArgumentNotValidException</code> pointing to <code>endAt</code> inside <code>isValid</code>",
     "Trả <code>false</code> khi một trong hai trường <code>null</code>, và tự ném <code>MethodArgumentNotValidException</code> trỏ vào <code>endAt</code> trong <code>isValid</code>"
    ],
    [
     "Move <code>@BookingWindow</code> onto the <code>endAt</code> component directly so Bean Validation passes both <code>startAt</code> and <code>endAt</code> to <code>isValid</code>",
     "Chuyển <code>@BookingWindow</code> xuống thẳng thành phần <code>endAt</code> để Bean Validation truyền cả <code>startAt</code> lẫn <code>endAt</code> vào <code>isValid</code>"
    ],
    [
     "Add <code>@Valid</code> to the <code>endAt</code> field and concatenate <code>\"endAt: \" + b.endAt()</code> directly into the violation message template",
     "Gắn thêm <code>@Valid</code> lên trường <code>endAt</code> và nối chuỗi <code>\"endAt: \" + b.endAt()</code> trực tiếp vào mẫu thông báo vi phạm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "By Bean Validation convention, cross-field validators return <code>true</code> when required fields are <code>null</code> so <code>@NotNull</code> reports missing fields once without causing an NPE or duplicate error. Calling <code>disableDefaultConstraintViolation()</code> and <code>addPropertyNode(\"endAt\")</code> moves the violation from the root object to the exact field—without ever concatenating untrusted user values into the template.",
   "gtVi": "Theo quy ước Bean Validation, validator liên trường trả <code>true</code> khi trường cần kiểm bị <code>null</code> để <code>@NotNull</code> báo thiếu một lần duy nhất, tránh NPE và lỗi trùng. Gọi <code>disableDefaultConstraintViolation()</code> rồi <code>addPropertyNode(\"endAt\")</code> giúp gắn lỗi đúng ô <code>endAt</code> mà không nối dữ liệu người dùng vào mẫu."
  },
  {
   "ch": 5,
   "nguon": "sb-5-4-validation-group",
   "en": "An endpoint binds form parameters with <code>@ModelAttribute BookingForm f</code>, where <code>BookingForm</code> is a JavaBean with <code>Long labId</code>, <code>String note</code>, and a nested <code>Account owner = new Account()</code> that has <code>setRole(String)</code>. A client posts <code>labId=1&amp;note=ok&amp;owner.role=ADMIN</code>. What happens, and what is the safest fix?",
   "vi": "Một endpoint gắn tham số form bằng <code>@ModelAttribute BookingForm f</code>, trong đó <code>BookingForm</code> là JavaBean có <code>Long labId</code>, <code>String note</code> và trường lồng <code>Account owner = new Account()</code> có <code>setRole(String)</code>. Client gửi <code>labId=1&amp;note=ok&amp;owner.role=ADMIN</code>. Chuyện gì xảy ra và cách vá an toàn nhất là gì?",
   "pa": [
    [
     "Spring's binder calls <code>getOwner().setRole(\"ADMIN\")</code>; fix by binding to a <code>record</code> with only allowed fields",
     "Binder gọi <code>getOwner().setRole(\"ADMIN\")</code>; sửa bằng cách gắn vào một <code>record</code> chỉ có các trường được phép"
    ],
    [
     "Spring rejects <code>owner.role</code> with <code>400 Bad Request</code> because <code>@ModelAttribute</code> only binds top-level scalar fields",
     "Spring từ chối <code>owner.role</code> với <code>400 Bad Request</code> vì <code>@ModelAttribute</code> chỉ gắn các trường đơn giản ở tầng ngoài cùng"
    ],
    [
     "Spring ignores <code>owner.role</code> automatically unless <code>@JsonProperty</code> is placed directly on <code>Account.setRole</code>",
     "Spring tự động bỏ qua <code>owner.role</code> trừ khi bạn gắn thêm annotation <code>@JsonProperty</code> trực tiếp lên hàm <code>Account.setRole</code>"
    ],
    [
     "The role is overwritten only if <code>spring.jackson.deserialization.fail-on-unknown-properties</code> is explicitly set to <code>false</code>",
     "Vai trò chỉ bị ghi đè khi thuộc tính <code>spring.jackson.deserialization.fail-on-unknown-properties</code> đang được đặt là <code>false</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>@ModelAttribute</code> uses Spring's data binder (not Jackson), which follows dot-separated paths into nested JavaBeans and calls setters like <code>getOwner().setRole(...)</code>. Binding into a Java <code>record</code> uses constructor binding for only the declared components (ignoring unknown paths like <code>owner.role</code>), eliminating nested graph over-posting.",
   "gtVi": "<code>@ModelAttribute</code> dùng data binder của Spring (không phải Jackson), có thể đi theo dấu chấm vào đối tượng JavaBean lồng nhau và gọi <code>getOwner().setRole(...)</code>. Đổi sang gắn vào <code>record</code> giúp chỉ gắn đúng các thành phần khai báo qua constructor, bỏ qua mọi đường dẫn lạ như <code>owner.role</code>."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>Implement the validation and response-formatting logic for a campus lab booking API in pure Java 21 (using records, sealed interfaces, pattern matching, and <code>java.time</code>). Assume <code>in</code>, <code>now</code>, and <code>outcome</code> are non-null, and all input timestamps have zero seconds.</p><p>Write two static methods inside class <code>Q1</code>:</p><ol><li><code>static ValidationOutcome validate(BookingInput in, LocalDateTime now)</code> checks all rules below (collect every violation, do not stop at the first error):<ul><li><code>labId</code>: if <code>null</code> or <code>&lt;= 0</code>, add <code>FieldError(\"labId\", \"MUST_BE_POSITIVE\")</code>.</li><li><code>studentId</code>: strip leading/trailing whitespace with <code>strip()</code>. If <code>null</code> or empty after stripping, add <code>FieldError(\"studentId\", \"REQUIRED\")</code>. Otherwise, it must match 2 uppercase ASCII letters + 6 digits (<code>^[A-Z]{2}(\\d{2})\\d{4}$</code>) where the 2-digit cohort is between <code>15</code> and <code>20</code> inclusive; if not, add <code>FieldError(\"studentId\", \"INVALID_FORMAT\")</code>.</li><li><code>startAt</code>: if <code>null</code>, add <code>FieldError(\"startAt\", \"REQUIRED\")</code>. Otherwise, it must be strictly after <code>now</code> (<code>startAt.isAfter(now)</code>); if not, add <code>FieldError(\"startAt\", \"MUST_BE_FUTURE\")</code>.</li><li><code>endAt</code>: if <code>null</code>, add <code>FieldError(\"endAt\", \"REQUIRED\")</code>.</li><li>Cross-field time window (run only when both <code>startAt != null</code> and <code>endAt != null</code>):<ul><li>If <code>!endAt.isAfter(startAt)</code>, add <code>FieldError(\"endAt\", \"MUST_BE_AFTER_START\")</code>.</li><li>Else if <code>Duration.between(startAt, endAt).toMinutes() &gt; 240</code>, add <code>FieldError(\"endAt\", \"MAX_240_MINUTES\")</code>.</li><li>Independently of duration, check opening hours: if <code>startAt.toLocalTime().isBefore(LocalTime.of(7, 0))</code> or <code>!endAt.toLocalDate().equals(startAt.toLocalDate())</code> or <code>endAt.toLocalTime().isAfter(LocalTime.of(21, 0))</code>, add <code>FieldError(\"startAt\", \"OUTSIDE_OPEN_HOURS\")</code>.</li></ul></li><li><code>note</code>: optional (<code>null</code> is valid). If non-null, call <code>strip()</code>; if empty after stripping, normalize it to <code>null</code>. Otherwise, if its stripped <code>length()</code> (UTF-16 code units) is <code>&gt; 120</code>, add <code>FieldError(\"note\", \"TOO_LONG\")</code>.</li><li>If there are any errors, sort them by <code>field</code> ascending then <code>code</code> ascending and return <code>new Rejected(400, \"urn:labflow:validation\", List.copyOf(errors))</code>.</li><li>If there are no errors, return <code>new Accepted(new BookingInput(in.labId(), normalizedStudentId, in.startAt(), in.endAt(), normalizedNote))</code>.</li></ul></li><li><code>static String formatOutcome(ValidationOutcome outcome)</code> uses a pattern-matching <code>switch</code> expression over the sealed <code>ValidationOutcome</code>:<ul><li>For <code>Accepted(var b)</code>: let <code>minutes = Duration.between(b.startAt(), b.endAt()).toMinutes()</code>, and return <code>\"201 lab=\" + b.labId() + \" student=\" + b.studentId() + \" mins=\" + minutes + \" note=\" + (b.note() == null ? \"-\" : b.note())</code>.</li><li>For <code>Rejected(var status, var type, var errors)</code>: return <code>status + \" \" + type + \" [\" + joined + \"]\"</code> where each error is <code>field + \":\" + code</code> joined by <code>\", \"</code>.</li></ul></li></ol>",
   "vi": "<p>Cài đặt phần kiểm tra dữ liệu đầu vào và định dạng kết quả cho API đặt phòng lab bằng Java 21 thuần (dùng record, sealed interface, pattern matching và <code>java.time</code>). Giả sử <code>in</code>, <code>now</code> và <code>outcome</code> khác <code>null</code>, và mọi mốc giờ đầu vào đều tròn phút (0 giây).</p><p>Viết hai phương thức static trong lớp <code>Q1</code>:</p><ol><li><code>static ValidationOutcome validate(BookingInput in, LocalDateTime now)</code> kiểm đủ mọi luật dưới đây (gom tất cả lỗi, không dừng ở lỗi đầu):<ul><li><code>labId</code>: nếu <code>null</code> hoặc <code>&lt;= 0</code>, thêm <code>FieldError(\"labId\", \"MUST_BE_POSITIVE\")</code>.</li><li><code>studentId</code>: cắt khoảng trắng hai đầu bằng <code>strip()</code>. Nếu <code>null</code> hoặc rỗng sau khi cắt, thêm <code>FieldError(\"studentId\", \"REQUIRED\")</code>. Ngược lại phải khớp 2 chữ cái ASCII in hoa + 6 chữ số (<code>^[A-Z]{2}(\\d{2})\\d{4}$</code>) với 2 số khoá từ <code>15</code> tới <code>20</code> (tính cả hai đầu); không khớp thì thêm <code>FieldError(\"studentId\", \"INVALID_FORMAT\")</code>.</li><li><code>startAt</code>: nếu <code>null</code>, thêm <code>FieldError(\"startAt\", \"REQUIRED\")</code>. Ngược lại phải sau <code>now</code> nghiêm ngặt (<code>startAt.isAfter(now)</code>); nếu không, thêm <code>FieldError(\"startAt\", \"MUST_BE_FUTURE\")</code>.</li><li><code>endAt</code>: nếu <code>null</code>, thêm <code>FieldError(\"endAt\", \"REQUIRED\")</code>.</li><li>Luật liên trường khung giờ (chỉ chạy khi cả <code>startAt != null</code> và <code>endAt != null</code>):<ul><li>Nếu <code>!endAt.isAfter(startAt)</code>, thêm <code>FieldError(\"endAt\", \"MUST_BE_AFTER_START\")</code>.</li><li>Ngược lại nếu <code>Duration.between(startAt, endAt).toMinutes() &gt; 240</code>, thêm <code>FieldError(\"endAt\", \"MAX_240_MINUTES\")</code>.</li><li>Độc lập với thời lượng, kiểm giờ mở cửa: nếu <code>startAt.toLocalTime().isBefore(LocalTime.of(7, 0))</code> hoặc <code>!endAt.toLocalDate().equals(startAt.toLocalDate())</code> hoặc <code>endAt.toLocalTime().isAfter(LocalTime.of(21, 0))</code>, thêm <code>FieldError(\"startAt\", \"OUTSIDE_OPEN_HOURS\")</code>.</li></ul></li><li><code>note</code>: tuỳ chọn (<code>null</code> là hợp lệ). Nếu khác <code>null</code>, gọi <code>strip()</code>; nếu rỗng sau khi cắt thì chuẩn hoá thành <code>null</code>. Ngược lại nếu <code>length()</code> sau khi cắt (tính theo đơn vị UTF-16) <code>&gt; 120</code>, thêm <code>FieldError(\"note\", \"TOO_LONG\")</code>.</li><li>Nếu có lỗi, sắp danh sách lỗi tăng dần theo <code>field</code> rồi theo <code>code</code> và trả <code>new Rejected(400, \"urn:labflow:validation\", List.copyOf(errors))</code>.</li><li>Nếu không có lỗi, trả <code>new Accepted(new BookingInput(in.labId(), normalizedStudentId, in.startAt(), in.endAt(), normalizedNote))</code>.</li></ul></li><li><code>static String formatOutcome(ValidationOutcome outcome)</code> dùng biểu thức <code>switch</code> với pattern matching trên kiểu sealed <code>ValidationOutcome</code>:<ul><li>Với <code>Accepted(var b)</code>: đặt <code>minutes = Duration.between(b.startAt(), b.endAt()).toMinutes()</code>, rồi trả <code>\"201 lab=\" + b.labId() + \" student=\" + b.studentId() + \" mins=\" + minutes + \" note=\" + (b.note() == null ? \"-\" : b.note())</code>.</li><li>Với <code>Rejected(var status, var type, var errors)</code>: trả <code>status + \" \" + type + \" [\" + joined + \"]\"</code> trong đó mỗi lỗi viết dạng <code>field + \":\" + code</code>, ngăn cách bởi <code>\", \"</code>.</li></ul></li></ol>",
   "cho": "import java.time.*;\nimport java.util.*;\nimport java.util.regex.*;\nimport java.util.stream.*;\n\npublic class Q1 {\n    record BookingInput(Long labId, String studentId, LocalDateTime startAt, LocalDateTime endAt, String note) {}\n    record FieldError(String field, String code) {}\n    sealed interface ValidationOutcome permits Accepted, Rejected {}\n    record Accepted(BookingInput normalized) implements ValidationOutcome {}\n    record Rejected(int status, String type, List<FieldError> errors) implements ValidationOutcome {}",
   "viet": "    static ValidationOutcome validate(BookingInput in, LocalDateTime now) {\n        // write your solution here\n        return new Rejected(400, \"urn:labflow:validation\", List.of());\n    }\n\n    static String formatOutcome(ValidationOutcome outcome) {\n        // write your solution here\n        return \"\";\n    }",
   "giai": "    private static final Pattern STUDENT_ID = Pattern.compile(\"^[A-Z]{2}(\\\\d{2})\\\\d{4}$\");\n    private static final LocalTime OPEN = LocalTime.of(7, 0);\n    private static final LocalTime CLOSE = LocalTime.of(21, 0);\n\n    static ValidationOutcome validate(BookingInput in, LocalDateTime now) {\n        List<FieldError> errors = new ArrayList<>();\n        if (in.labId() == null || in.labId() <= 0) {\n            errors.add(new FieldError(\"labId\", \"MUST_BE_POSITIVE\"));\n        }\n        String sid = in.studentId() == null ? \"\" : in.studentId().strip();\n        if (sid.isEmpty()) {\n            errors.add(new FieldError(\"studentId\", \"REQUIRED\"));\n        } else {\n            Matcher m = STUDENT_ID.matcher(sid);\n            if (!m.matches()) {\n                errors.add(new FieldError(\"studentId\", \"INVALID_FORMAT\"));\n            } else {\n                int cohort = Integer.parseInt(m.group(1));\n                if (cohort < 15 || cohort > 20) {\n                    errors.add(new FieldError(\"studentId\", \"INVALID_FORMAT\"));\n                }\n            }\n        }\n        if (in.startAt() == null) {\n            errors.add(new FieldError(\"startAt\", \"REQUIRED\"));\n        } else if (!in.startAt().isAfter(now)) {\n            errors.add(new FieldError(\"startAt\", \"MUST_BE_FUTURE\"));\n        }\n        if (in.endAt() == null) {\n            errors.add(new FieldError(\"endAt\", \"REQUIRED\"));\n        }\n        if (in.startAt() != null && in.endAt() != null) {\n            if (!in.endAt().isAfter(in.startAt())) {\n                errors.add(new FieldError(\"endAt\", \"MUST_BE_AFTER_START\"));\n            } else if (Duration.between(in.startAt(), in.endAt()).toMinutes() > 240) {\n                errors.add(new FieldError(\"endAt\", \"MAX_240_MINUTES\"));\n            }\n            if (in.startAt().toLocalTime().isBefore(OPEN)\n                    || !in.endAt().toLocalDate().equals(in.startAt().toLocalDate())\n                    || in.endAt().toLocalTime().isAfter(CLOSE)) {\n                errors.add(new FieldError(\"startAt\", \"OUTSIDE_OPEN_HOURS\"));\n            }\n        }\n        String note = null;\n        if (in.note() != null) {\n            String trimmed = in.note().strip();\n            if (!trimmed.isEmpty()) {\n                if (trimmed.length() > 120) {\n                    errors.add(new FieldError(\"note\", \"TOO_LONG\"));\n                } else {\n                    note = trimmed;\n                }\n            }\n        }\n        if (!errors.isEmpty()) {\n            errors.sort(Comparator.comparing(FieldError::field).thenComparing(FieldError::code));\n            return new Rejected(400, \"urn:labflow:validation\", List.copyOf(errors));\n        }\n        return new Accepted(new BookingInput(in.labId(), sid, in.startAt(), in.endAt(), note));\n    }\n\n    static String formatOutcome(ValidationOutcome outcome) {\n        return switch (outcome) {\n            case Accepted(var b) -> \"201 lab=\" + b.labId()\n                    + \" student=\" + b.studentId()\n                    + \" mins=\" + Duration.between(b.startAt(), b.endAt()).toMinutes()\n                    + \" note=\" + (b.note() == null ? \"-\" : b.note());\n            case Rejected(var status, var type, var errors) -> status + \" \" + type + \" [\"\n                    + errors.stream().map(e -> e.field() + \":\" + e.code()).collect(Collectors.joining(\", \"))\n                    + \"]\";\n        };\n    }",
   "chay": "    public static void main(String[] args) {\n        LocalDateTime now = LocalDateTime.of(2026, 11, 20, 8, 0);\n        List<BookingInput> cases = List.of(\n            // 1. Valid with whitespace normalization and blank note\n            new BookingInput(1L, \"  SE180123  \", LocalDateTime.of(2026, 11, 20, 9, 0), LocalDateTime.of(2026, 11, 20, 11, 30), \"   \"),\n            // 2. Valid boundary: exactly 240 mins, cohort 15 and 21:00 close, null note\n            new BookingInput(2L, \"AI150001\", LocalDateTime.of(2026, 11, 20, 17, 0), LocalDateTime.of(2026, 11, 20, 21, 0), null),\n            // 3. Valid boundary: cohort 20, 07:00 open on next day, non-empty note\n            new BookingInput(3L, \"CS209999\", LocalDateTime.of(2026, 11, 21, 7, 0), LocalDateTime.of(2026, 11, 21, 8, 0), \"  Bring ID  \"),\n            // 4. Boundary: startAt equals now (not strictly future)\n            new BookingInput(1L, \"SE180123\", now, LocalDateTime.of(2026, 11, 20, 9, 0), null),\n            // 5. Boundary: 241 minutes (exceeds 240)\n            new BookingInput(1L, \"SE180123\", LocalDateTime.of(2026, 11, 20, 9, 0), LocalDateTime.of(2026, 11, 20, 13, 1), null),\n            // 6. Cross-midnight slot (20:00 to next day 00:30): >240 mins AND outside same-day open hours\n            new BookingInput(1L, \"SE180123\", LocalDateTime.of(2026, 11, 20, 20, 0), LocalDateTime.of(2026, 11, 21, 0, 30), null),\n            // 7. Cohort out of range (14) and endAt equals startAt\n            new BookingInput(1L, \"SE140001\", LocalDateTime.of(2026, 11, 20, 10, 0), LocalDateTime.of(2026, 11, 20, 10, 0), null),\n            // 8. Cohort out of range (21) and starts before 07:00\n            new BookingInput(1L, \"SE210001\", LocalDateTime.of(2026, 11, 21, 6, 59), LocalDateTime.of(2026, 11, 21, 8, 0), null),\n            // 9. Missing startAt and endAt: cross-field check must not NPE\n            new BookingInput(null, \"  \", null, null, \"x\".repeat(121)),\n            // 10. Dirty multi-error input to verify error sorting\n            new BookingInput(0L, \"se180123\", LocalDateTime.of(2026, 11, 19, 20, 0), LocalDateTime.of(2026, 11, 19, 21, 30), \"a\".repeat(121))\n        );\n        for (int i = 0; i < cases.size(); i++) {\n            System.out.printf(Locale.ROOT, \"#%02d %s%n\", i + 1, formatOutcome(validate(cases.get(i), now)));\n        }\n    }\n}",
   "rubric": [
    [
     "fields",
     "Validates labId, studentId format/cohort, startAt/endAt null and future checks, and optional note",
     "Kiểm đủ labId, định dạng/khoá của studentId, kiểm null/tương lai cho startAt/endAt và note tuỳ chọn",
     1
    ],
    [
     "cross_field",
     "Handles cross-field duration, opening hours, and same-day rules safely when dates are null",
     "Kiểm đúng thời lượng, giờ mở cửa, cùng ngày và không NPE khi startAt/endAt là null",
     1
    ],
    [
     "normalize_sort",
     "Normalizes studentId/note whitespace and sorts errors deterministically by field then code",
     "Chuẩn hoá khoảng trắng cho studentId/note và sắp lỗi tất định theo field rồi code",
     1
    ],
    [
     "pattern_format",
     "Formats Accepted and Rejected outcomes accurately using a sealed pattern-matching switch",
     "Định dạng đúng Accepted và Rejected bằng biểu thức switch với pattern matching",
     1
    ]
   ],
   "sai": [
    [
     "Does not strip studentId before matching regex",
     "String sid = in.studentId() == null ? \"\" : in.studentId().strip();",
     "String sid = in.studentId() == null ? \"\" : in.studentId();"
    ],
    [
     "Allows startAt equal to now",
     "else if (!in.startAt().isAfter(now))",
     "else if (in.startAt().isBefore(now))"
    ],
    [
     "Rejects exact 240-minute boundary",
     "Duration.between(in.startAt(), in.endAt()).toMinutes() > 240",
     "Duration.between(in.startAt(), in.endAt()).toMinutes() >= 240"
    ],
    [
     "Forgets cohort 15..20 range check",
     "if (cohort < 15 || cohort > 20)",
     "if (cohort < 10 || cohort > 30)"
    ],
    [
     "Forgets same-day check on open hours",
     "|| !in.endAt().toLocalDate().equals(in.startAt().toLocalDate())",
     ""
    ],
    [
     "Forgets to sort errors before returning",
     "errors.sort(Comparator.comparing(FieldError::field).thenComparing(FieldError::code));",
     ""
    ]
   ],
   "dung": [
    [
     "Sorts errors via stream().sorted().toList()",
     "errors.sort(Comparator.comparing(FieldError::field).thenComparing(FieldError::code));\n            return new Rejected(400, \"urn:labflow:validation\", List.copyOf(errors));",
     "List<FieldError> sorted = errors.stream().sorted(Comparator.comparing(FieldError::field).thenComparing(FieldError::code)).toList();\n            return new Rejected(400, \"urn:labflow:validation\", sorted);"
    ],
    [
     "Extracts cohort via substring instead of regex group",
     "int cohort = Integer.parseInt(m.group(1));",
     "int cohort = Integer.parseInt(sid.substring(2, 4));"
    ]
   ],
   "ket_qua": "#01 201 lab=1 student=SE180123 mins=150 note=-\n#02 201 lab=2 student=AI150001 mins=240 note=-\n#03 201 lab=3 student=CS209999 mins=60 note=Bring ID\n#04 400 urn:labflow:validation [startAt:MUST_BE_FUTURE]\n#05 400 urn:labflow:validation [endAt:MAX_240_MINUTES]\n#06 400 urn:labflow:validation [endAt:MAX_240_MINUTES, startAt:OUTSIDE_OPEN_HOURS]\n#07 400 urn:labflow:validation [endAt:MUST_BE_AFTER_START, studentId:INVALID_FORMAT]\n#08 400 urn:labflow:validation [startAt:OUTSIDE_OPEN_HOURS, studentId:INVALID_FORMAT]\n#09 400 urn:labflow:validation [endAt:REQUIRED, labId:MUST_BE_POSITIVE, note:TOO_LONG, startAt:REQUIRED, studentId:REQUIRED]\n#10 400 urn:labflow:validation [labId:MUST_BE_POSITIVE, note:TOO_LONG, startAt:MUST_BE_FUTURE, startAt:OUTSIDE_OPEN_HOURS, studentId:INVALID_FORMAT]"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>Implement the core service class <code>BookingApi</code> for a REST booking API in pure Java 21, covering DTO projection, whitelisted sorting with tie-breaking, safe offset pagination, and <code>Idempotency-Key</code> handling for <code>POST</code>. Assume every <code>BookingEntity</code> field (except <code>internalNote</code>), <code>req</code>, and all fields of <code>req</code> are non-null, and <code>BookingApi</code> is used from a single thread (no synchronization required).</p><p>Implement two methods inside <code>static class BookingApi</code>:</p><ol><li><code>PageDto&lt;BookingDto&gt; list(String labCode, String sort, int page, int size)</code>:<ul><li>Clamp <code>size</code> into <code>[1, 50]</code> and clamp <code>page</code> to <code>&gt;= 0</code>.</li><li>Parse <code>sort</code>: if <code>null</code> or blank, default to <code>\"id,asc\"</code>. Split with <code>split(\",\", -1)</code> into field (stripped with <code>strip()</code>) and optional direction (stripped with <code>strip()</code>), ignoring any tokens beyond the second. Only <code>\"id\"</code>, <code>\"startAt\"</code>, and <code>\"hours\"</code> are allowed fields; for any other field (including empty, e.g. from <code>\",\"</code>), throw <code>new IllegalArgumentException(\"invalid sort: \" + field)</code>.</li><li>Direction is descending if a second token exists and equals <code>\"desc\"</code> ignoring case; otherwise ascending.</li><li>Filter stored entities: if <code>labCode != null &amp;&amp; !labCode.isBlank()</code>, keep only bookings whose <code>labCode</code> equals <code>labCode.strip()</code>.</li><li>Sort matching bookings by the chosen field in the chosen direction, ALWAYS breaking ties by <code>id</code> in the SAME direction (e.g., <code>startAt DESC, id DESC</code>).</li><li>Map each matching <code>BookingEntity</code> to <code>BookingDto</code> (omitting <code>internalNote</code>).</li><li>Compute <code>totalItems</code> and <code>totalPages = totalItems == 0 ? 0 : (int) Math.ceil((double) totalItems / size)</code>. Slice the requested page safely (if <code>(long) page * size &gt;= totalItems</code>, return an empty list).</li></ul></li><li><code>ApiResponse create(String idempotencyKey, CreateRequest req)</code>:<ul><li>Normalize <code>key = idempotencyKey == null ? \"\" : idempotencyKey.strip()</code>.</li><li>When a new booking is created, assign <code>id = nextId++</code> (initialized at <code>101</code>), add a <code>BookingEntity(id, req.labCode(), req.student(), req.hours(), req.startAt(), \"created\")</code> to <code>store</code>, and format body <code>\"id=\" + id + \" lab=\" + req.labCode() + \" student=\" + req.student()</code>.</li><li>If <code>key.isEmpty()</code> (no key): always create a new booking and return <code>new ApiResponse(201, false, body)</code>.</li><li>If <code>key</code> is non-empty and has NOT been seen before: create the booking, save <code>(req, body)</code> under <code>key</code>, and return <code>new ApiResponse(201, false, body)</code>.</li><li>If <code>key</code> was seen before with an equal <code>CreateRequest</code>: do NOT create another booking; return <code>new ApiResponse(201, true, savedBody)</code>.</li><li>If <code>key</code> was seen before with a different <code>CreateRequest</code>: do NOT create another booking; return <code>new ApiResponse(422, false, \"key reused with different payload\")</code>.</li></ul></li></ol>",
   "vi": "<p>Cài đặt lớp dịch vụ cốt lõi <code>BookingApi</code> cho một REST API đặt phòng bằng Java 21 thuần, gồm ánh xạ DTO, sắp xếp theo danh sách trắng có cột phá hoà, phân trang offset an toàn và xử lý <code>Idempotency-Key</code> cho <code>POST</code>. Giả sử mọi trường của <code>BookingEntity</code> (trừ <code>internalNote</code>), tham số <code>req</code> và các trường của <code>req</code> đều khác <code>null</code>, và <code>BookingApi</code> chỉ được gọi đơn luồng (không cần đồng bộ đa luồng).</p><p>Viết hai phương thức trong <code>static class BookingApi</code>:</p><ol><li><code>PageDto&lt;BookingDto&gt; list(String labCode, String sort, int page, int size)</code>:<ul><li>Giới hạn <code>size</code> trong đoạn <code>[1, 50]</code> và <code>page &gt;= 0</code>.</li><li>Phân tích <code>sort</code>: nếu <code>null</code> hoặc rỗng/chỉ có khoảng trắng thì mặc định <code>\"id,asc\"</code>. Tách bằng <code>split(\",\", -1)</code> thành tên trường (đã <code>strip()</code>) và chiều sắp tuỳ chọn (đã <code>strip()</code>), bỏ qua các phần tử từ thứ ba trở đi nếu có. Chỉ chấp nhận các trường <code>\"id\"</code>, <code>\"startAt\"</code>, <code>\"hours\"</code>; gặp trường khác (kể cả rỗng như từ <code>\",\"</code>) phải ném <code>new IllegalArgumentException(\"invalid sort: \" + field)</code>.</li><li>Chiều giảm dần khi có phần tử thứ hai và bằng <code>\"desc\"</code> (không phân biệt hoa thường); ngược lại tăng dần.</li><li>Lọc danh sách: nếu <code>labCode != null &amp;&amp; !labCode.isBlank()</code> thì giữ các lượt đặt có <code>labCode</code> khớp <code>labCode.strip()</code>.</li><li>Sắp các lượt khớp theo trường và chiều đã chọn, LUÔN phá hoà bằng <code>id</code> theo CÙNG chiều đó (ví dụ <code>startAt DESC, id DESC</code>).</li><li>Ánh xạ mỗi <code>BookingEntity</code> sang <code>BookingDto</code> (bỏ <code>internalNote</code>).</li><li>Tính <code>totalItems</code> và <code>totalPages = totalItems == 0 ? 0 : (int) Math.ceil((double) totalItems / size)</code>. Cắt trang an toàn (nếu <code>(long) page * size &gt;= totalItems</code> thì trả danh sách rỗng).</li></ul></li><li><code>ApiResponse create(String idempotencyKey, CreateRequest req)</code>:<ul><li>Chuẩn hoá <code>key = idempotencyKey == null ? \"\" : idempotencyKey.strip()</code>.</li><li>Khi tạo lượt đặt mới, gán <code>id = nextId++</code> (bắt đầu từ <code>101</code>), thêm <code>BookingEntity(id, req.labCode(), req.student(), req.hours(), req.startAt(), \"created\")</code> vào <code>store</code> và dựng body <code>\"id=\" + id + \" lab=\" + req.labCode() + \" student=\" + req.student()</code>.</li><li>Nếu <code>key.isEmpty()</code> (không có khoá): luôn tạo lượt mới và trả <code>new ApiResponse(201, false, body)</code>.</li><li>Nếu <code>key</code> khác rỗng và CHƯA từng thấy: tạo lượt mới, lưu <code>(req, body)</code> theo <code>key</code> và trả <code>new ApiResponse(201, false, body)</code>.</li><li>Nếu <code>key</code> đã tồn tại với <code>CreateRequest</code> giống hệt: KHÔNG tạo thêm; trả <code>new ApiResponse(201, true, savedBody)</code>.</li><li>Nếu <code>key</code> đã tồn tại với <code>CreateRequest</code> khác: KHÔNG tạo thêm; trả <code>new ApiResponse(422, false, \"key reused with different payload\")</code>.</li></ul></li></ol>",
   "cho": "import java.time.*;\nimport java.util.*;\nimport java.util.stream.*;\n\npublic class Q2 {\n    record BookingEntity(long id, String labCode, String student, int hours, LocalDateTime startAt, String internalNote) {}\n    record BookingDto(long id, String labCode, String student, int hours, LocalDateTime startAt) {}\n    record PageDto<T>(List<T> items, int page, int size, long totalItems, int totalPages) {}\n    record CreateRequest(String labCode, String student, int hours, LocalDateTime startAt) {}\n    record ApiResponse(int status, boolean replayed, String body) {}\n    record SavedIdem(CreateRequest request, String body) {}\n\n    static class BookingApi {\n        final List<BookingEntity> store;\n        final Map<String, SavedIdem> idem = new HashMap<>();\n        long nextId = 101;\n\n        BookingApi(List<BookingEntity> initial) {\n            this.store = new ArrayList<>(initial);\n        }",
   "viet": "        PageDto<BookingDto> list(String labCode, String sort, int page, int size) {\n            // write your solution here\n            return new PageDto<>(List.of(), 0, 1, 0, 0);\n        }\n\n        ApiResponse create(String idempotencyKey, CreateRequest req) {\n            // write your solution here\n            return new ApiResponse(500, false, \"\");\n        }\n    }",
   "giai": "        PageDto<BookingDto> list(String labCode, String sort, int page, int size) {\n            int safeSize = Math.clamp(size, 1, 50);\n            int safePage = Math.max(page, 0);\n            String rawSort = (sort == null || sort.isBlank()) ? \"id,asc\" : sort;\n            String[] parts = rawSort.split(\",\", -1);\n            String field = parts[0].strip();\n            boolean desc = parts.length > 1 && parts[1].strip().equalsIgnoreCase(\"desc\");\n\n            Comparator<BookingEntity> cmp = switch (field) {\n                case \"id\" -> Comparator.comparingLong(BookingEntity::id);\n                case \"startAt\" -> Comparator.comparing(BookingEntity::startAt).thenComparingLong(BookingEntity::id);\n                case \"hours\" -> Comparator.comparingInt(BookingEntity::hours).thenComparingLong(BookingEntity::id);\n                default -> throw new IllegalArgumentException(\"invalid sort: \" + field);\n            };\n            if (desc) {\n                cmp = cmp.reversed();\n            }\n\n            String filterLab = (labCode == null || labCode.isBlank()) ? null : labCode.strip();\n            List<BookingDto> matched = store.stream()\n                    .filter(b -> filterLab == null || b.labCode().equals(filterLab))\n                    .sorted(cmp)\n                    .map(b -> new BookingDto(b.id(), b.labCode(), b.student(), b.hours(), b.startAt()))\n                    .toList();\n\n            long total = matched.size();\n            int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);\n            long offset = (long) safePage * safeSize;\n            List<BookingDto> items;\n            if (offset >= total) {\n                items = List.of();\n            } else {\n                int from = (int) offset;\n                int to = (int) Math.min(offset + safeSize, total);\n                items = List.copyOf(matched.subList(from, to));\n            }\n            return new PageDto<>(items, safePage, safeSize, total, totalPages);\n        }\n\n        ApiResponse create(String idempotencyKey, CreateRequest req) {\n            String key = idempotencyKey == null ? \"\" : idempotencyKey.strip();\n            if (!key.isEmpty()) {\n                SavedIdem saved = idem.get(key);\n                if (saved != null) {\n                    if (!saved.request().equals(req)) {\n                        return new ApiResponse(422, false, \"key reused with different payload\");\n                    }\n                    return new ApiResponse(201, true, saved.body());\n                }\n            }\n            long id = nextId++;\n            store.add(new BookingEntity(id, req.labCode(), req.student(), req.hours(), req.startAt(), \"created\"));\n            String body = \"id=\" + id + \" lab=\" + req.labCode() + \" student=\" + req.student();\n            if (!key.isEmpty()) {\n                idem.put(key, new SavedIdem(req, body));\n            }\n            return new ApiResponse(201, false, body);\n        }\n    }",
   "chay": "    static void printPage(String tag, PageDto<BookingDto> p) {\n        String ids = p.items().stream().map(b -> b.id() + \":\" + b.labCode() + \":\" + b.hours() + \"h\").collect(Collectors.joining(\",\"));\n        System.out.printf(Locale.ROOT, \"%s p=%d s=%d total=%d pages=%d [%s]%n\", tag, p.page(), p.size(), p.totalItems(), p.totalPages(), ids);\n    }\n\n    public static void main(String[] args) {\n        LocalDateTime t1 = LocalDateTime.of(2026, 11, 20, 8, 0);\n        LocalDateTime t2 = LocalDateTime.of(2026, 11, 20, 10, 0);\n        BookingApi api = new BookingApi(List.of(\n            new BookingEntity(1, \"AI-01\", \"an\", 2, t1, \"secret-1\"),\n            new BookingEntity(2, \"IOT-02\", \"binh\", 3, t1, \"secret-2\"),\n            new BookingEntity(3, \"AI-01\", \"chi\", 2, t2, \"secret-3\"),\n            new BookingEntity(4, \"AI-01\", \"dung\", 4, t1, \"secret-4\"),\n            new BookingEntity(5, \"NET-03\", \"em\", 2, t2, \"secret-5\")\n        ));\n\n        // 1. Default sort (null) with clamped huge size\n        printPage(\"L1\", api.list(null, null, -2, 500));\n        // 2. Tied startAt descending -> tie-breaker id must also be descending (4 before 2 before 1)\n        printPage(\"L2\", api.list(null, \"startAt,DESC\", 0, 3));\n        printPage(\"L3\", api.list(null, \"startAt,desc\", 1, 3));\n        // 3. Filter by labCode with whitespace + hours asc + out-of-range page\n        printPage(\"L4\", api.list(\" AI-01 \", \"hours,asc\", 0, 2));\n        printPage(\"L5\", api.list(\"AI-01\", \"hours,asc\", 5, 2));\n        // 4. Filter with zero matches + size clamped up from 0\n        printPage(\"L6\", api.list(\"NONE-99\", \"id\", 0, 0));\n        // 5. SQL injection attempt in sort must throw IllegalArgumentException\n        try {\n            api.list(null, \"(SELECT 1 FROM pg_sleep(3))\", 0, 10);\n            System.out.println(\"L7 FAILED TO REJECT\");\n        } catch (IllegalArgumentException e) {\n            System.out.println(\"L7 caught: \" + e.getMessage());\n        }\n\n        // 6. Idempotency tests\n        CreateRequest r1 = new CreateRequest(\"AI-01\", \"lan\", 2, t2);\n        CreateRequest r2 = new CreateRequest(\"IOT-02\", \"lan\", 2, t2);\n        ApiResponse c1 = api.create(\"k-001\", r1);\n        ApiResponse c2 = api.create(\" k-001 \", r1);\n        ApiResponse c3 = api.create(\"k-001\", r2);\n        ApiResponse c4 = api.create(null, r1);\n        ApiResponse c5 = api.create(\"   \", r1);\n        for (var e : List.of(\"C1 \" + c1, \"C2 \" + c2, \"C3 \" + c3, \"C4 \" + c4, \"C5 \" + c5)) {\n            System.out.println(e);\n        }\n        printPage(\"L8\", api.list(\"AI-01\", \"id,desc\", 0, 4));\n    }\n}",
   "rubric": [
    [
     "whitelist_sort",
     "Enforces sort field whitelist and deterministic same-direction id tie-breaker",
     "Áp danh sách trắng cho trường sort và phá hoà tất định theo id cùng chiều",
     1
    ],
    [
     "pagination_clamp",
     "Clamps page/size safely, projects to BookingDto, and handles empty or out-of-range pages",
     "Giới hạn page/size an toàn, ánh xạ sang BookingDto và xử lý đúng trang rỗng hoặc vượt phạm vi",
     1
    ],
    [
     "idempotency_replay",
     "Replays 201 without creating duplicates when Idempotency-Key matches an equal payload",
     "Phát lại 201 không tạo trùng khi Idempotency-Key khớp cùng payload",
     1
    ],
    [
     "idempotency_edges",
     "Returns 422 on key reuse with different payload and creates fresh bookings when key is absent/blank",
     "Trả 422 khi dùng lại khoá với payload khác và tạo lượt mới khi không có khoá hoặc khoá rỗng",
     1
    ]
   ],
   "sai": [
    [
     "Forgets to clamp size",
     "int safeSize = Math.clamp(size, 1, 50);",
     "int safeSize = size <= 0 ? 1 : size;"
    ],
    [
     "Tie-breaker id stays ascending when sorting desc",
     "if (desc) {\n                cmp = cmp.reversed();\n            }",
     "if (desc) {\n                cmp = switch (field) {\n                    case \"id\" -> Comparator.comparingLong(BookingEntity::id).reversed();\n                    case \"startAt\" -> Comparator.comparing(BookingEntity::startAt).reversed().thenComparingLong(BookingEntity::id);\n                    default -> Comparator.comparingInt(BookingEntity::hours).reversed().thenComparingLong(BookingEntity::id);\n                };\n            }"
    ],
    [
     "Silently defaults unknown sort field instead of throwing",
     "default -> throw new IllegalArgumentException(\"invalid sort: \" + field);",
     "default -> Comparator.comparingLong(BookingEntity::id);"
    ],
    [
     "Replays 201 even when payload differs for same Idempotency-Key",
     "if (!saved.request().equals(req)) {\n                        return new ApiResponse(422, false, \"key reused with different payload\");\n                    }",
     ""
    ],
    [
     "Does not strip idempotencyKey before lookup",
     "String key = idempotencyKey == null ? \"\" : idempotencyKey.strip();",
     "String key = idempotencyKey == null ? \"\" : idempotencyKey;"
    ],
    [
     "Returns replayed=false on replayed response",
     "return new ApiResponse(201, true, saved.body());",
     "return new ApiResponse(201, false, saved.body());"
    ]
   ],
   "dung": [
    [
     "Slices page using stream().skip().limit()",
     "List<BookingDto> items;\n            if (offset >= total) {\n                items = List.of();\n            } else {\n                int from = (int) offset;\n                int to = (int) Math.min(offset + safeSize, total);\n                items = List.copyOf(matched.subList(from, to));\n            }",
     "List<BookingDto> items = matched.stream().skip(offset).limit(safeSize).toList();"
    ],
    [
     "Computes totalPages with integer ceiling division",
     "int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);",
     "int totalPages = (int) ((total + safeSize - 1) / safeSize);"
    ]
   ],
   "ket_qua": "L1 p=0 s=50 total=5 pages=1 [1:AI-01:2h,2:IOT-02:3h,3:AI-01:2h,4:AI-01:4h,5:NET-03:2h]\nL2 p=0 s=3 total=5 pages=2 [5:NET-03:2h,3:AI-01:2h,4:AI-01:4h]\nL3 p=1 s=3 total=5 pages=2 [2:IOT-02:3h,1:AI-01:2h]\nL4 p=0 s=2 total=3 pages=2 [1:AI-01:2h,3:AI-01:2h]\nL5 p=5 s=2 total=3 pages=2 []\nL6 p=0 s=1 total=0 pages=0 []\nL7 caught: invalid sort: (SELECT 1 FROM pg_sleep(3))\nC1 ApiResponse[status=201, replayed=false, body=id=101 lab=AI-01 student=lan]\nC2 ApiResponse[status=201, replayed=true, body=id=101 lab=AI-01 student=lan]\nC3 ApiResponse[status=422, replayed=false, body=key reused with different payload]\nC4 ApiResponse[status=201, replayed=false, body=id=102 lab=AI-01 student=lan]\nC5 ApiResponse[status=201, replayed=false, body=id=103 lab=AI-01 student=lan]\nL8 p=0 s=4 total=6 pages=2 [103:AI-01:2h,102:AI-01:2h,101:AI-01:2h,4:AI-01:4h]"
  }
 ]
});
