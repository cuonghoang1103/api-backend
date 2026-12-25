/**
 * Spring Boot: đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 6 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/SPRING-BOOT-PT2.mjs --apply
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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 6,
 "den": 12,
 "tenEn": "JPA, Transactions, Flyway, Security, Testing, and API Integration",
 "tenVi": "JPA, Giao dịch, Flyway, Bảo mật, Kiểm thử và Tích hợp API",
 "moTaEn": "Covers JPA entity lifecycle, concurrency control, Flyway migrations, Spring Security 7 with JWT, API hardening, testing layers, and frontend integration on Java 21 and Spring Boot 4. Includes 24 practical multiple-choice scenarios and 2 standalone Java 21 coding tasks.",
 "moTaVi": "Đề kiểm tra vòng đời entity JPA, kiểm soát đồng thời, migration Flyway, Spring Security 7 với JWT, vá lỗ hổng API, các tầng kiểm thử và tích hợp frontend trên Java 21, Spring Boot 4. Gồm 24 câu trắc nghiệm tình huống thực tế và 2 bài lập trình Java 21 thuần.",
 "cau": [
  {
   "ch": 6,
   "nguon": "sb-6-2-persistence-context",
   "en": "Inside a <code>@Transactional</code> method, your code runs:<pre><code>Lab lab = em.find(Lab.class, id); // capacity is 30\nlab.setCapacity(77);\nem.detach(lab);\n</code></pre>The transaction then commits normally. What capacity is stored in PostgreSQL afterward, and how do you persist 77 if detaching is required?",
   "vi": "Bên trong một phương thức <code>@Transactional</code>, mã chạy:<pre><code>Lab lab = em.find(Lab.class, id); // capacity đang là 30\nlab.setCapacity(77);\nem.detach(lab);\n</code></pre>Sau đó giao dịch commit bình thường. Giá trị <code>capacity</code> nào nằm trong PostgreSQL, và sửa thế nào nếu bắt buộc phải detach?",
   "pa": [
    [
     "30 remains in PostgreSQL because <code>detach()</code> drops pending changes; call <code>em.flush()</code> before <code>em.detach(lab)</code>.",
     "Vẫn là 30 vì <code>detach()</code> vứt bỏ thay đổi đang chờ trong context; cần gọi <code>em.flush()</code> trước <code>em.detach(lab)</code>."
    ],
    [
     "77 is saved in PostgreSQL because calling <code>setCapacity(77)</code> immediately sends an <code>UPDATE</code> statement.",
     "CSDL lưu 77 vì ngay khi gọi <code>setCapacity(77)</code> trên entity đang quản lý, Hibernate gửi luôn câu <code>UPDATE</code>."
    ],
    [
     "Commit fails with <code>EntityNotFoundException</code> because Hibernate rejects detaching a dirty entity before flush.",
     "Lúc commit ném <code>EntityNotFoundException</code> vì Hibernate không cho tách một entity đã đổi field khi chưa flush."
    ],
    [
     "30 remains in PostgreSQL unless you call <code>em.refresh(lab)</code> right before <code>em.detach(lab)</code> to sync state.",
     "Vẫn là 30 trừ khi bạn gọi <code>em.refresh(lab)</code> ngay trước <code>em.detach(lab)</code> để đồng bộ thay đổi xuống bảng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Dirty checking only sends SQL when the persistence context flushes. Calling <code>em.detach(lab)</code> removes the entity and discards its pending change without warning, so <code>em.flush()</code> must run first. Calling <code>em.refresh(lab)</code> would do the opposite: it reloads 30 from the database and overwrites your in-memory change.",
   "gtVi": "Dirty checking chỉ gửi câu UPDATE khi persistence context flush. Gọi <code>em.detach(lab)</code> bỏ luôn entity cùng thay đổi đang chờ mà không cảnh báo, nên cần gọi <code>em.flush()</code> trước. Gọi <code>em.refresh(lab)</code> còn đi ngược lại vì nó nạp lại 30 từ CSDL và đè lên giá trị vừa sửa trong bộ nhớ."
  },
  {
   "ch": 6,
   "nguon": "sb-6-3-quan-he-jpa",
   "en": "Entity <code>Feedback</code> maps its parent room with <code>@ManyToOne(cascade = CascadeType.ALL) @JoinColumn(name = \"lab_id\") private Lab lab;</code>. Room <code>AI-03</code> has only one feedback row left, no other table references this room, and an admin deletes that single <code>Feedback</code> row. What happens in PostgreSQL?",
   "vi": "Entity <code>Feedback</code> ánh xạ phòng cha bằng <code>@ManyToOne(cascade = CascadeType.ALL) @JoinColumn(name = \"lab_id\") private Lab lab;</code>. Phòng <code>AI-03</code> chỉ còn duy nhất một dòng góp ý, không bảng nào khác tham chiếu phòng này, và quản trị viên xoá dòng <code>Feedback</code> đó. Chuyện gì xảy ra trong PostgreSQL?",
   "pa": [
    [
     "Hibernate deletes the feedback row and then cascades the delete to room <code>AI-03</code> without error.",
     "Hibernate xoá dòng góp ý rồi lan thao tác xoá sang cả phòng <code>AI-03</code> mà không báo lỗi."
    ],
    [
     "Hibernate deletes only the feedback row because <code>CascadeType.ALL</code> on <code>@ManyToOne</code> ignores remove operations.",
     "Hibernate chỉ xoá dòng góp ý vì <code>CascadeType.ALL</code> đặt trên <code>@ManyToOne</code> chỉ lan truyền thao tác lưu và cập nhật."
    ],
    [
     "Hibernate sets <code>feedback.lab_id</code> to <code>NULL</code> and leaves the <code>AI-03</code> row untouched in the <code>labs</code> table.",
     "Hibernate đặt <code>feedback.lab_id</code> thành <code>NULL</code> trước khi xoá góp ý và giữ nguyên dòng <code>AI-03</code> trong bảng <code>labs</code>."
    ],
    [
     "PostgreSQL immediately throws a foreign-key violation because deleting a child row cannot reference a parent in <code>labs</code>.",
     "PostgreSQL lập tức báo lỗi ràng buộc khoá ngoại vì lệnh xoá trên bảng con không được phép chạm vào bảng cha <code>labs</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>CascadeType.ALL</code> includes <code>REMOVE</code>, so deleting the child propagates <code>DELETE</code> to the referenced <code>Lab</code>. Because no other feedback row or other table references <code>AI-03</code>, PostgreSQL does not block the delete and the room disappears silently. Foreign-key violations only happen if another row still references that room, which is why you should never cascade <code>REMOVE</code> or <code>ALL</code> from <code>@ManyToOne</code>.",
   "gtVi": "<code>CascadeType.ALL</code> bao gồm cả <code>REMOVE</code>, nên xoá con sẽ lan lệnh <code>DELETE</code> sang thực thể <code>Lab</code> được tham chiếu. Vì không còn dòng góp ý hay bảng nào khác tham chiếu <code>AI-03</code>, PostgreSQL không cản và cả phòng bị xoá lặng lẽ. Lỗi khoá ngoại chỉ nổ nếu còn dòng khác đang trỏ tới phòng đó; tuyệt đối không đặt <code>REMOVE</code> hay <code>ALL</code> trên <code>@ManyToOne</code>."
  },
  {
   "ch": 6,
   "nguon": "sb-6-4-jpql-query",
   "en": "Inside one <code>@Transactional</code> method, you load <code>Booking b</code> (whose status is <code>PENDING</code>), then call a repository method annotated with <code>@Modifying @Query(\"update Booking b set b.status = 'CANCELLED' where b.status = 'PENDING' and b.startAt &lt; :t\")</code> (default attributes) that updates 100 rows including <code>b</code>. Immediately afterward in the same transaction, what does <code>b.getStatus()</code> return?",
   "vi": "Trong cùng một phương thức <code>@Transactional</code>, bạn nạp <code>Booking b</code> (đang là <code>PENDING</code>), rồi gọi phương thức repository có <code>@Modifying @Query(\"update Booking b set b.status = 'CANCELLED' where b.status = 'PENDING' and b.startAt &lt; :t\")</code> (giữ thuộc tính mặc định), cập nhật 100 dòng gồm cả <code>b</code>. Ngay sau đó trong cùng giao dịch, <code>b.getStatus()</code> trả về gì?",
   "pa": [
    [
     "<code>PENDING</code>, because a bulk <code>@Modifying</code> query runs directly in SQL and bypasses the persistence context.",
     "<code>PENDING</code>, vì truy vấn cập nhật hàng loạt <code>@Modifying</code> chạy thẳng xuống CSDL và bỏ qua persistence context."
    ],
    [
     "<code>CANCELLED</code>, because Hibernate synchronizes every managed entity whose primary key matches the bulk <code>UPDATE</code>.",
     "<code>CANCELLED</code>, vì Hibernate tự động đồng bộ lại trạng thái mọi entity đang quản lý có khoá chính nằm trong câu <code>UPDATE</code>."
    ],
    [
     "<code>CANCELLED</code>, because <code>@Modifying</code> enables <code>clearAutomatically = true</code> by default and reloads stale fields.",
     "<code>CANCELLED</code>, vì <code>@Modifying</code> mặc định bật <code>clearAutomatically = true</code> và tự nạp lại các trường bị thay đổi."
    ],
    [
     "It throws <code>OptimisticLockException</code> because the database row no longer matches the snapshot in the first-level cache.",
     "Ném <code>OptimisticLockException</code> vì dòng trong CSDL không còn khớp với ảnh chụp đang giữ trong cache cấp một."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A bulk JPQL <code>UPDATE</code> executes directly against PostgreSQL without updating entities already held in the first-level cache, so <code>b</code> stays stale with <code>PENDING</code> until refreshed or reloaded. <code>clearAutomatically</code> defaults to <code>false</code>, not <code>true</code>, so you must set <code>@Modifying(clearAutomatically = true, flushAutomatically = true)</code> or run the bulk update in its own transaction.",
   "gtVi": "Câu JPQL <code>UPDATE</code> hàng loạt chạy thẳng xuống PostgreSQL mà không cập nhật các entity đã nạp sẵn trong cache cấp một, nên <code>b</code> vẫn giữ <code>PENDING</code> cho tới khi refresh hoặc nạp lại. Thuộc tính <code>clearAutomatically</code> mặc định là <code>false</code> chứ không phải <code>true</code>, nên nếu còn dùng entity sau đó cần khai <code>@Modifying(clearAutomatically = true, flushAutomatically = true)</code> hoặc tách giao dịch."
  },
  {
   "ch": 6,
   "nguon": "sb-6-5-transaction",
   "en": "A <code>@Transactional</code> service method loads a <code>Wallet</code>, calls an external payment API that takes 2 seconds, and then updates the wallet. Under 30 concurrent requests with a 10-connection HikariCP pool and a 3-second connection timeout, 10 requests fail with HTTP 500 while PostgreSQL CPU stays near 0%. What is the cause and fix?",
   "vi": "Một phương thức service có <code>@Transactional</code> nạp <code>Wallet</code>, gọi API thanh toán bên ngoài mất 2 giây rồi mới cập nhật ví. Khi 30 request tới cùng lúc với pool HikariCP 10 kết nối và timeout 3 giây, 10 request nhận HTTP 500 dù CPU của PostgreSQL gần như bằng 0%. Nguyên nhân và cách sửa?",
   "pa": [
    [
     "Each transaction holds a JDBC connection during the 2-second HTTP wait; move the HTTP call outside <code>@Transactional</code>.",
     "Mỗi giao dịch giữ một kết nối JDBC suốt 2 giây chờ HTTP làm cạn pool; hãy đưa lời gọi HTTP ra ngoài <code>@Transactional</code>."
    ],
    [
     "HikariCP drops idle connections after 2 seconds inside transactions; set <code>readOnly = true</code> so connections return sooner.",
     "HikariCP tự ngắt kết nối rảnh sau 2 giây trong giao dịch; đặt <code>readOnly = true</code> để kết nối được trả sớm về pool."
    ],
    [
     "Spring's CGLIB proxy serializes calls to a <code>@Transactional</code> method; switch to <code>Propagation.REQUIRES_NEW</code> for concurrency.",
     "Proxy CGLIB của Spring bắt các lời gọi <code>@Transactional</code> chạy nối tiếp nhau; đổi sang <code>Propagation.REQUIRES_NEW</code> để chạy song song."
    ],
    [
     "PostgreSQL locks the entire <code>wallets</code> table during <code>findById</code>; raise <code>hibernate.jdbc.batch_size</code> to shorten lock time.",
     "PostgreSQL khoá toàn bộ bảng <code>wallets</code> khi gọi <code>findById</code>; tăng <code>hibernate.jdbc.batch_size</code> để rút ngắn thời gian giữ khoá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A transaction holds one database connection from <code>BEGIN</code> until <code>COMMIT</code>, so 10 concurrent 2-second external calls saturate a 10-connection pool and force the last 10 requests past the 3-second timeout. Keep transactions short: read first, run network I/O outside any transaction, and open a brief transaction only to persist the result. Adding <code>REQUIRES_NEW</code> would not release the connection and can worsen pool pressure.",
   "gtVi": "Một giao dịch giữ chặt một kết nối từ <code>BEGIN</code> tới <code>COMMIT</code>, nên 10 lời gọi ngoài mất 2 giây đủ chiếm trọn pool 10 kết nối và khiến 10 request cuối quá timeout 3 giây. Hãy giữ giao dịch thật ngắn: đọc dữ liệu, gọi mạng bên ngoài giao dịch rồi mới mở giao dịch ngắn để ghi. Dùng <code>REQUIRES_NEW</code> không hề nhả kết nối mà còn dễ làm cạn pool nhanh hơn."
  },
  {
   "ch": 7,
   "nguon": "sb-7-1-n-cong-1",
   "en": "Entity <code>Lab</code> defines two <code>List</code> collections: <code>@OneToMany List&lt;Booking&gt; bookings</code> and <code>@ElementCollection List&lt;String&gt; rules</code>. You execute:<pre><code>select l from Lab l join fetch l.bookings join fetch l.rules\n</code></pre>What happens in Hibernate 7, and how should you fix it?",
   "vi": "Entity <code>Lab</code> có hai collection kiểu <code>List</code>: <code>@OneToMany List&lt;Booking&gt; bookings</code> và <code>@ElementCollection List&lt;String&gt; rules</code>. Bạn chạy:<pre><code>select l from Lab l join fetch l.bookings join fetch l.rules\n</code></pre>Chuyện gì xảy ra ở Hibernate 7, và cách sửa đúng là gì?",
   "pa": [
    [
     "Hibernate throws <code>MultipleBagFetchException</code> before sending SQL; fetch each collection in a separate query inside the same transaction.",
     "Hibernate ném <code>MultipleBagFetchException</code> trước khi gửi SQL; hãy fetch từng collection bằng hai câu riêng trong cùng một giao dịch."
    ],
    [
     "Hibernate automatically splits the JPQL into two <code>SELECT</code> queries and merges both lists into each <code>Lab</code> entity.",
     "Hibernate tự tách câu JPQL thành hai lệnh <code>SELECT</code> độc lập rồi ghép kết quả cả hai danh sách vào từng entity <code>Lab</code>."
    ],
    [
     "PostgreSQL rejects the query as invalid SQL; replace <code>join fetch</code> with <code>@EntityGraph</code> to combine both lists into one join.",
     "PostgreSQL từ chối vì sai cú pháp SQL; chỉ cần đổi sang <code>@EntityGraph</code> để gom cả hai danh sách vào một phép join duy nhất."
    ],
    [
     "Adding <code>select distinct l</code> to the JPQL eliminates the Cartesian product in SQL and allows Hibernate to fetch both lists safely.",
     "Chỉ cần thêm <code>select distinct l</code> vào đầu JPQL là triệt tiêu tích Descartes trong SQL và Hibernate fetch được cả hai danh sách."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Joining two unordered <code>List</code> collections (bags) in a single SQL query creates a Cartesian product where Hibernate cannot distinguish real duplicates, so it fails immediately with <code>MultipleBagFetchException</code>. Running two separate <code>join fetch</code> queries within the same transaction lets the persistence context attach both collections cleanly without Cartesian bloat. Switching to <code>@EntityGraph</code> or adding <code>distinct</code> does not remove the underlying multi-bag join problem.",
   "gtVi": "Join hai <code>List</code> (bag) trong cùng một câu SQL sinh tích Descartes khiến Hibernate không phân biệt được dòng trùng thật, nên nó báo <code>MultipleBagFetchException</code> ngay khi tạo truy vấn. Chạy hai câu <code>join fetch</code> riêng trong cùng một giao dịch giúp persistence context tự ghép cả hai danh sách vào đúng các đối tượng <code>Lab</code>. Đổi sang <code>@EntityGraph</code> hay thêm <code>distinct</code> không xoá được tích Descartes."
  },
  {
   "ch": 7,
   "nguon": "sb-7-3-propagation",
   "en": "Your app uses a HikariCP pool of 10 connections. A <code>@Transactional</code> (<code>REQUIRED</code>) booking method queries PostgreSQL, pauses briefly, and then calls another bean's <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> audit method while the outer transaction is open. When 10 requests arrive simultaneously, all 10 fail with <code>CannotCreateTransactionException</code>. Why?",
   "vi": "Ứng dụng dùng pool HikariCP 10 kết nối. Phương thức đặt chỗ <code>@Transactional</code> (<code>REQUIRED</code>) đọc PostgreSQL rồi gọi phương thức ghi nhật ký <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> ở bean khác khi giao dịch ngoài đang mở. Khi 10 request tới cùng lúc, cả 10 đều lỗi <code>CannotCreateTransactionException</code>. Vì sao?",
   "pa": [
    [
     "Each outer transaction keeps 1 connection while waiting for a 2nd for <code>REQUIRES_NEW</code>, exhausting the pool.",
     "Mỗi giao dịch ngoài giữ 1 kết nối khi chờ kết nối thứ 2 cho <code>REQUIRES_NEW</code>, làm cạn kiệt pool."
    ],
    [
     "<code>JpaTransactionManager</code> rejects <code>REQUIRES_NEW</code> under load because savepoints do not allow parallel writes.",
     "<code>JpaTransactionManager</code> từ chối <code>REQUIRES_NEW</code> vì savepoint PostgreSQL không hỗ trợ ghi song song."
    ],
    [
     "Entering <code>REQUIRES_NEW</code> rolls back the outer transaction first, making HikariCP rebuild all 10 connections.",
     "Vào <code>REQUIRES_NEW</code> buộc giao dịch ngoài rollback trước, làm HikariCP mở lại toàn bộ 10 kết nối."
    ],
    [
     "<code>REQUIRES_NEW</code> takes an <code>ACCESS EXCLUSIVE</code> lock on <code>audit_log</code>, blocking other threads.",
     "<code>REQUIRES_NEW</code> lấy khoá <code>ACCESS EXCLUSIVE</code> lên bảng <code>audit_log</code> và chặn các luồng khác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>REQUIRES_NEW</code> suspends the caller's transaction without releasing its JDBC connection and acquires a second connection from the pool. With 10 concurrent requests on a 10-connection pool, all 10 hold one connection and wait forever for a second until HikariCP times out. Unlike <code>NESTED</code>, <code>REQUIRES_NEW</code> uses a separate connection rather than a JDBC savepoint, so you must size the pool accordingly or emit audit events after commit.",
   "gtVi": "<code>REQUIRES_NEW</code> tạm treo giao dịch ngoài nhưng vẫn giữ nguyên kết nối JDBC của nó rồi xin thêm kết nối thứ hai từ pool. Với 10 request cùng lúc trên pool 10 kết nối, cả 10 đều cầm một kết nối và chờ kết nối thứ hai cho tới khi HikariCP hết giờ. Khác với <code>NESTED</code> dùng savepoint trên cùng kết nối, <code>REQUIRES_NEW</code> cần hai kết nối mỗi request nên phải định cỡ pool hoặc tách việc ghi nhật ký ra sự kiện."
  },
  {
   "ch": 7,
   "nguon": "sb-7-4-isolation",
   "en": "To prevent lost updates on a wallet, you annotate the service method with <code>@Transactional(isolation = Isolation.SERIALIZABLE)</code>. Under concurrent load, PostgreSQL rejects conflicting transactions with SQLState <code>40001</code> (<code>CannotAcquireLockException</code>). A developer puts a <code>for</code> loop with <code>try/catch</code> <em>inside</em> that <code>@Transactional</code> method to retry the update. What happens?",
   "vi": "Để chặn lost update trên ví điểm, bạn gắn <code>@Transactional(isolation = Isolation.SERIALIZABLE)</code> cho phương thức service. Khi chạy đồng thời, PostgreSQL từ chối giao dịch xung đột với SQLState <code>40001</code> (<code>CannotAcquireLockException</code>). Một bạn đặt vòng <code>for</code> kèm <code>try/catch</code> <em>bên trong</em> phương thức <code>@Transactional</code> đó để thử lại. Chuyện gì xảy ra?",
   "pa": [
    [
     "Retrying inside the same transaction fails because a <code>40001</code> transaction is already aborted; the retry loop must wrap the call from outside.",
     "Thử lại trong cùng giao dịch sẽ hỏng vì giao dịch dính <code>40001</code> đã chết; vòng thử lại phải bọc bên ngoài ranh giới <code>@Transactional</code>."
    ],
    [
     "Retrying inside works cleanly because catching <code>CannotAcquireLockException</code> tells PostgreSQL to issue a fresh MVCC snapshot.",
     "Thử lại bên trong chạy bình thường vì việc bắt <code>CannotAcquireLockException</code> báo cho PostgreSQL cấp ngay một snapshot MVCC mới."
    ],
    [
     "The retry loop never triggers because <code>CannotAcquireLockException</code> is a checked exception that commits before reaching <code>catch</code>.",
     "Vòng thử lại không bao giờ chạy vì <code>CannotAcquireLockException</code> là checked exception nên giao dịch đã commit trước khi vào khối <code>catch</code>."
    ],
    [
     "You do not need retries at all if you switch PostgreSQL to <code>Isolation.READ_UNCOMMITTED</code>, which stops <code>40001</code> and lost updates.",
     "Không cần thử lại nếu chuyển sang <code>Isolation.READ_UNCOMMITTED</code> trên PostgreSQL vì mức đó vừa tránh <code>40001</code> vừa chặn lost update."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When PostgreSQL detects a serialization conflict (<code>40001</code>), the current transaction is aborted and cannot commit or acquire a new snapshot. The retry loop must live in the caller outside <code>@Transactional</code> so each attempt starts a brand-new transaction and reads fresh committed state. PostgreSQL also maps <code>READ_UNCOMMITTED</code> to <code>READ_COMMITTED</code>, which does not prevent lost updates.",
   "gtVi": "Khi PostgreSQL báo lỗi tuần tự hoá <code>40001</code>, giao dịch hiện tại đã hỏng và không thể xin snapshot mới hay commit được nữa. Vòng thử lại bắt buộc phải nằm ở bên gọi phía ngoài <code>@Transactional</code> để mỗi lần thử mở một giao dịch mới hoàn toàn từ đầu. Đổi sang <code>READ_UNCOMMITTED</code> cũng không giúp gì vì PostgreSQL chạy nó như <code>READ_COMMITTED</code> và vẫn bị lost update."
  },
  {
   "ch": 7,
   "nguon": "sb-7-5-khoa-lac-quan",
   "en": "Two concurrent transactions run a wallet transfer using <code>@Lock(LockModeType.PESSIMISTIC_WRITE)</code>: Request 1 transfers from wallet 1 to wallet 2 (locking 1 then 2), while Request 2 transfers from wallet 2 to wallet 1 (locking 2 then 1). PostgreSQL aborts one request with SQLState <code>40P01</code> (<code>deadlock detected</code>). What is the right fix?",
   "vi": "Hai giao dịch đồng thời chạy hàm chuyển điểm dùng <code>@Lock(LockModeType.PESSIMISTIC_WRITE)</code>: Request 1 chuyển ví 1 sang ví 2 (khoá 1 rồi 2), Request 2 chuyển ví 2 sang ví 1 (khoá 2 rồi 1). PostgreSQL huỷ một bên với SQLState <code>40P01</code> (<code>deadlock detected</code>). Cách sửa đúng là gì?",
   "pa": [
    [
     "Acquire row locks in a consistent global order (such as locking the smaller wallet ID first) in every transfer.",
     "Luôn khoá hai ví theo một thứ tự toàn cục cố định (chẳng hạn khoá ví có ID nhỏ trước) ở mọi lệnh chuyển."
    ],
    [
     "Raise PostgreSQL's <code>deadlock_timeout</code> to 10 seconds so both transactions have enough time to finish.",
     "Tăng <code>deadlock_timeout</code> lên 10 giây để cả hai giao dịch có đủ thời gian chạy xong mà không bị huỷ."
    ],
    [
     "Switch to <code>Isolation.REPEATABLE_READ</code> because snapshot isolation skips row locks on <code>FOR NO KEY UPDATE</code>.",
     "Đổi sang <code>Isolation.REPEATABLE_READ</code> vì snapshot loại bỏ nhu cầu giữ khoá dòng của <code>FOR NO KEY UPDATE</code>."
    ],
    [
     "Add <code>synchronized</code> to the <code>@Transactional</code> method so instances never lock rows concurrently.",
     "Thêm từ khoá <code>synchronized</code> lên phương thức <code>@Transactional</code> để không khoá dòng cùng lúc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A deadlock requires a circular wait; acquiring row locks in a consistent ascending ID order makes cycles impossible, so all concurrent transfers succeed. Raising <code>deadlock_timeout</code> only makes PostgreSQL wait longer before still killing one transaction, and Java's <code>synchronized</code> neither works across multiple instances nor covers the transaction commit boundary outside the method.",
   "gtVi": "Deadlock xảy ra khi hai giao dịch chờ nhau thành vòng tròn; khoá các dòng theo thứ tự ID tăng dần cố định xoá bỏ hoàn toàn vòng chờ nên mọi lệnh chuyển đều thành công. Tăng <code>deadlock_timeout</code> chỉ làm PostgreSQL chờ lâu hơn trước khi vẫn giết một bên, còn <code>synchronized</code> của Java không có tác dụng trên nhiều bản ứng dụng và vẫn bỏ hở phần commit ngoài phương thức."
  },
  {
   "ch": 8,
   "nguon": "sb-8-1-vi-sao-flyway",
   "en": "Following least privilege, Flyway connects as schema owner <code>postgres</code> while the app connects as <code>labflow_app</code>, which previously received <code>GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public</code>. After deploying <code>V4__lab_types.sql</code> creating table <code>lab_types</code>, the app fails with <code>ERROR: permission denied for table lab_types</code>. Why, and how do you fix it permanently?",
   "vi": "Theo nguyên tắc quyền tối thiểu, Flyway kết nối bằng chủ bảng <code>postgres</code> còn ứng dụng chạy bằng <code>labflow_app</code>, trước đó đã được cấp <code>GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public</code>. Sau khi chạy <code>V4__lab_types.sql</code> tạo bảng mới <code>lab_types</code>, ứng dụng báo <code>ERROR: permission denied for table lab_types</code>. Vì sao và sửa dứt điểm thế nào?",
   "pa": [
    [
     "<code>GRANT ON ALL TABLES</code> skips new tables; <code>GRANT</code> on <code>lab_types</code> now and run <code>ALTER DEFAULT PRIVILEGES FOR ROLE postgres</code> for future ones.",
     "<code>GRANT ON ALL TABLES</code> chỉ áp bảng sẵn có; <code>GRANT</code> cho <code>lab_types</code> và đặt <code>ALTER DEFAULT PRIVILEGES FOR ROLE postgres</code> cho bảng mới."
    ],
    [
     "Flyway revokes DML grants whenever a new versioned file runs; set <code>spring.flyway.user=labflow_app</code> so the app owns every table.",
     "Flyway thu hồi quyền DML mỗi khi chạy tệp migration mới; hãy đặt <code>spring.flyway.user=labflow_app</code> để ứng dụng làm chủ mọi bảng."
    ],
    [
     "<code>ddl-auto=validate</code> blocks non-owner roles from querying new tables until you start the app once with <code>ddl-auto=update</code>.",
     "<code>ddl-auto=validate</code> chặn tài khoản không phải chủ sở hữu đọc bảng mới cho tới khi bạn khởi động một lần với <code>ddl-auto=update</code>."
    ],
    [
     "PostgreSQL denies non-owner reads on tables with a <code>varchar</code> primary key unless you grant <code>USAGE ON ALL SEQUENCES</code> again.",
     "PostgreSQL từ chối tài khoản thường đọc bảng có khoá chính kiểu <code>varchar</code> trừ khi bạn chạy lại lệnh <code>USAGE ON ALL SEQUENCES</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In PostgreSQL, <code>GRANT ... ON ALL TABLES</code> applies only to tables present at the moment the command executes, and <code>ALTER DEFAULT PRIVILEGES</code> is not retroactive—it only covers objects created afterward. To fix both existing and future migrations, run <code>GRANT</code> on <code>lab_types</code> (or all current tables and sequences) now and configure <code>ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public</code> for tables and sequences. Making the runtime role the table owner would break least privilege and allow SQL injection to run <code>DROP TABLE</code>.",
   "gtVi": "Trong PostgreSQL, <code>GRANT ... ON ALL TABLES</code> chỉ có hiệu lực với các bảng đã có tại thời điểm chạy lệnh, còn <code>ALTER DEFAULT PRIVILEGES</code> không có tác dụng hồi tố—nó chỉ áp cho đối tượng tạo về sau. Để sửa dứt điểm, cần cấp <code>GRANT</code> cho bảng <code>lab_types</code> đã tạo (cùng các bảng và sequence hiện có) và đặt sẵn <code>ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public</code> cho cả bảng lẫn sequence của các migration tương lai. Cho tài khoản chạy ứng dụng làm chủ bảng sẽ phá vỡ nguyên tắc quyền tối thiểu và biến SQL injection thành <code>DROP TABLE</code>."
  },
  {
   "ch": 8,
   "nguon": "sb-8-3-seed-data",
   "en": "Choose TWO best practices for managing a reporting SQL view (<code>lab_summary</code>) that evolves over time and sample development bookings in Flyway without breaking production or blocking future versioned migrations.",
   "vi": "Chọn HAI cách làm đúng khi dùng Flyway để quản lý một SQL view báo cáo (<code>lab_summary</code>) thỉnh thoảng thay đổi và bộ lượt đặt mẫu cho môi trường phát triển mà không làm hỏng production hay chặn các migration phiên bản sau.",
   "pa": [
    [
     "Put the view in a repeatable migration (<code>R__lab_summary.sql</code>) using <code>CREATE OR REPLACE VIEW</code> so Flyway re-applies it when edited.",
     "Đặt view trong migration lặp lại (<code>R__lab_summary.sql</code>) với <code>CREATE OR REPLACE VIEW</code> để Flyway tự chạy lại mỗi khi nội dung đổi."
    ],
    [
     "Keep dev sample data in a separate <code>classpath:db/dev</code> location enabled only under the <code>dev</code> profile as an idempotent <code>R__</code> script.",
     "Đặt dữ liệu mẫu ở thư mục <code>classpath:db/dev</code> chỉ bật trong profile <code>dev</code> dưới dạng tệp lặp lại <code>R__</code> có tính idempotent."
    ],
    [
     "Edit <code>V1__create_labs.sql</code> whenever the view adds a column and run <code>flyway.repair()</code> automatically on every production boot.",
     "Sửa thẳng tệp <code>V1__create_labs.sql</code> mỗi khi view thêm cột rồi cấu hình chạy <code>flyway.repair()</code> tự động mỗi lần production khởi động."
    ],
    [
     "Number the dev seed file <code>V9000__dev_bookings.sql</code> inside <code>db/dev</code> so it always executes after regular migrations on dev machines.",
     "Đánh số tệp dữ liệu mẫu là <code>V9000__dev_bookings.sql</code> trong <code>db/dev</code> để nó luôn chạy sau các migration thường trên máy dev."
    ],
    [
     "Insert a default admin user with a fixed plaintext password in <code>R__seed_admin.sql</code> so every environment starts with a known login.",
     "Chèn sẵn tài khoản quản trị kèm mật khẩu cố định vào <code>R__seed_admin.sql</code> để mọi môi trường đều có sẵn tài khoản đăng nhập."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Repeatable migrations (<code>R__</code>) have no version number and re-run after versioned scripts whenever their checksum changes, making them ideal for views and idempotent dev-only seed scripts loaded via a <code>dev</code> profile location. Numbering dev data as <code>V9000</code> advances the dev database version to 9000 and blocks later migrations like <code>V6</code>, while editing <code>V1</code> or putting passwords in migrations violates immutability and security.",
   "gtVi": "Migration lặp lại (<code>R__</code>) không mang số phiên bản và tự chạy lại sau các tệp <code>V</code> mỗi khi checksum đổi, rất hợp cho view và dữ liệu mẫu chỉ-dev đặt trong location riêng của profile <code>dev</code>. Đánh số <code>V9000</code> đẩy CSDL dev lên bản 9000 và chặn các migration sau như <code>V6</code>, còn sửa <code>V1</code> hay ghi mật khẩu trong migration vừa phá tính bất biến vừa lộ bí mật."
  },
  {
   "ch": 8,
   "nguon": "sb-8-4-flyway-ci",
   "en": "During a rolling deployment on PostgreSQL 16, v1 instances still read <code>labs.capacity</code> while v2 instances will read <code>labs.seats</code>. Running a single <code>ALTER TABLE labs RENAME COLUMN capacity TO seats;</code> immediately causes v1 to return HTTP 500. Which approach achieves zero-downtime renaming?",
   "vi": "Trong một lần deploy cuốn chiếu trên PostgreSQL 16, các bản v1 đang đọc <code>labs.capacity</code> còn bản v2 sẽ đọc <code>labs.seats</code>. Chạy một bước <code>ALTER TABLE labs RENAME COLUMN capacity TO seats;</code> khiến v1 lập tức trả HTTP 500. Cách nào đổi tên cột mà không downtime?",
   "pa": [
    [
     "Expand first (add <code>seats</code>, backfill, sync both columns), roll out v2 and stop all v1 instances, then contract later.",
     "Mở rộng trước (thêm <code>seats</code>, chép dữ liệu, đồng bộ hai cột), lên v2 rồi tắt hết v1, sau đó mới thu gọn bỏ cột cũ."
    ],
    [
     "Prefix the single <code>RENAME COLUMN</code> migration with <code>SET lock_timeout = '2s';</code> so v1 keeps reading <code>capacity</code> from cache until shutdown.",
     "Thêm <code>SET lock_timeout = '2s';</code> ở đầu tệp <code>RENAME COLUMN</code> để bản v1 vẫn đọc được <code>capacity</code> từ bộ đệm cho tới khi tắt."
    ],
    [
     "Put <code>executeInTransaction=false</code> in a <code>.sql.conf</code> sidecar file so PostgreSQL aliases both column names during the rolling deploy.",
     "Đặt <code>executeInTransaction=false</code> trong tệp <code>.sql.conf</code> đi kèm để PostgreSQL giữ bí danh cho cả hai tên cột trong lúc deploy."
    ],
    [
     "Deploy v2 first while leaving <code>capacity</code> unchanged, then enable <code>ddl-auto=update</code> so Hibernate copies values to <code>seats</code> live.",
     "Triển khai v2 trước khi đổi bảng, rồi bật <code>ddl-auto=update</code> để Hibernate vừa tạo cột <code>seats</code> vừa tự chép dữ liệu lúc đang chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Zero-downtime schema evolution uses expand/contract: the expand migration keeps both <code>capacity</code> and <code>seats</code> valid and synchronized (via trigger or dual-write) while v1 and v2 coexist, and the contract migration removes the trigger and old column (preserving constraints like <code>CHECK</code>) only after every v1 instance is gone. Setting <code>lock_timeout</code> avoids lock-queue outages, not column-name incompatibility.",
   "gtVi": "Đổi schema không downtime theo mô hình expand/contract: bước mở rộng giữ cả <code>capacity</code> lẫn <code>seats</code> cùng tồn tại và đồng bộ (qua trigger hoặc ghi kép) trong khi v1 và v2 chạy song song, rồi bước thu gọn chỉ gỡ trigger và cột cũ (nhớ giữ các ràng buộc như <code>CHECK</code>) sau khi đã tắt hết v1. <code>lock_timeout</code> chỉ tránh nghẽn hàng chờ khoá chứ không giúp v1 đọc được cột đã bị đổi tên."
  },
  {
   "ch": 9,
   "nguon": "sb-9-1-security-filter-chain",
   "en": "In a Spring Boot 4 / Spring Security 7 <code>SecurityFilterChain</code> bean, a developer writes:<pre><code>http.authorizeHttpRequests(a -&gt; a\n    .anyRequest().authenticated()\n    .requestMatchers(HttpMethod.GET, \"/labs\").permitAll());\n</code></pre>What happens when the application starts?",
   "vi": "Trong bean <code>SecurityFilterChain</code> trên Spring Boot 4 / Spring Security 7, một lập trình viên viết:<pre><code>http.authorizeHttpRequests(a -&gt; a\n    .anyRequest().authenticated()\n    .requestMatchers(HttpMethod.GET, \"/labs\").permitAll());\n</code></pre>Chuyện gì xảy ra khi ứng dụng khởi động?",
   "pa": [
    [
     "Startup fails with <code>IllegalStateException</code> because no matcher may follow <code>anyRequest()</code>.",
     "Khởi động lỗi ngay với <code>IllegalStateException</code> vì không được đặt matcher nào sau <code>anyRequest()</code>."
    ],
    [
     "The app starts normally and <code>GET /labs</code> stays public because specific matchers override <code>anyRequest()</code>.",
     "Ứng dụng khởi động bình thường và <code>GET /labs</code> vẫn mở vì luật cụ thể ưu tiên hơn <code>anyRequest()</code>."
    ],
    [
     "The app starts with a warning and <code>GET /labs</code> requires login because <code>anyRequest()</code> matches first.",
     "Ứng dụng khởi động kèm cảnh báo và <code>GET /labs</code> đòi đăng nhập vì <code>anyRequest()</code> khớp trước."
    ],
    [
     "Compilation fails on Spring Security 7 because <code>authorizeHttpRequests</code> was replaced by <code>authorizeRequests</code>.",
     "Mã không biên dịch được trên Spring Security 7 vì <code>authorizeHttpRequests</code> bị thay bằng <code>authorizeRequests</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Security evaluates authorization rules top-to-bottom and rejects any matcher declared after <code>anyRequest()</code> at startup with <code>IllegalStateException</code>, preventing silent dead rules. Also note the reverse of the last distractor: <code>authorizeRequests()</code> was removed in Spring Security 7, while <code>authorizeHttpRequests()</code> is the current API.",
   "gtVi": "Spring Security xét luật phân quyền từ trên xuống dưới và chặn ngay lúc khởi động bằng <code>IllegalStateException</code> nếu có <code>requestMatchers</code> đặt sau <code>anyRequest()</code>, tránh luật chết lặng lẽ. Lưu ý thêm ở Spring Security 7, chính <code>authorizeRequests()</code> mới bị gỡ, còn <code>authorizeHttpRequests()</code> là API hiện hành."
  },
  {
   "ch": 9,
   "nguon": "sb-9-3-dang-nhap-jwt",
   "en": "On Spring Boot 4 / Spring Security 7, your <code>/auth/login</code> endpoint builds the JWT <code>roles</code> claim from <code>Authentication</code>:<pre><code>List&lt;String&gt; roles = auth.getAuthorities().stream()\n    .map(GrantedAuthority::getAuthority)\n    .map(s -&gt; s.substring(\"ROLE_\".length()))\n    .toList();\n</code></pre>When a student logs in with username and password, what unexpected value appears inside the JWT <code>roles</code> array, and how do you fix it?",
   "vi": "Trên Spring Boot 4 / Spring Security 7, endpoint <code>/auth/login</code> tạo claim <code>roles</code> cho JWT như sau:<pre><code>List&lt;String&gt; roles = auth.getAuthorities().stream()\n    .map(GrantedAuthority::getAuthority)\n    .map(s -&gt; s.substring(\"ROLE_\".length()))\n    .toList();\n</code></pre>Khi sinh viên đăng nhập bằng mật khẩu, giá trị lạ nào xuất hiện trong mảng <code>roles</code> của JWT và sửa thế nào?",
   "pa": [
    [
     "<code>\"R_PASSWORD\"</code> appears from stripping 5 chars off <code>FACTOR_PASSWORD</code>; filter with <code>s.startsWith(\"ROLE_\")</code> first.",
     "Xuất hiện <code>\"R_PASSWORD\"</code> do cắt 5 ký tự đầu của <code>FACTOR_PASSWORD</code>; cần lọc <code>s.startsWith(\"ROLE_\")</code> trước khi cắt."
    ],
    [
     "<code>\"ANONYMOUS\"</code> appears because <code>AnonymousAuthenticationFilter</code> runs before login; remove that filter from the chain.",
     "Xuất hiện <code>\"ANONYMOUS\"</code> vì <code>AnonymousAuthenticationFilter</code> chạy trước bước đăng nhập; cần gỡ filter đó khỏi chuỗi."
    ],
    [
     "It throws <code>StringIndexOutOfBoundsException</code> for every login because Spring Security 7 dropped the <code>ROLE_</code> prefix from users.",
     "Ném <code>StringIndexOutOfBoundsException</code> ở mọi lần đăng nhập vì Spring Security 7 đã bỏ tiền tố <code>ROLE_</code> khỏi <code>UserDetails</code>."
    ],
    [
     "<code>\"BEARER\"</code> appears because <code>AuthenticationManager</code> adds the token scheme; configure <code>JwtDecoder</code> to strip it.",
     "Xuất hiện <code>\"BEARER\"</code> vì <code>AuthenticationManager</code> tự gắn kiểu token; cần cấu hình <code>JwtDecoder</code> để tự bỏ giá trị đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Security 7 records how the user authenticated by adding a <code>FactorGrantedAuthority</code> such as <code>FACTOR_PASSWORD</code> to <code>authorities</code>. Blindly slicing 5 characters off every authority turns <code>FACTOR_PASSWORD</code> into <code>R_PASSWORD</code>; filtering for <code>s.startsWith(\"ROLE_\")</code> before calling <code>substring</code> keeps only real roles.",
   "gtVi": "Spring Security 7 ghi lại yếu tố xác thực bằng cách thêm <code>FactorGrantedAuthority</code> như <code>FACTOR_PASSWORD</code> vào danh sách <code>authorities</code>. Cắt mù quáng 5 ký tự đầu của mọi quyền sẽ biến <code>FACTOR_PASSWORD</code> thành <code>R_PASSWORD</code>; chỉ cần lọc <code>s.startsWith(\"ROLE_\")</code> trước khi gọi <code>substring</code> để giữ đúng các vai trò thật."
  },
  {
   "ch": 9,
   "nguon": "sb-9-5-refresh-token",
   "en": "In a <code>@Transactional</code> <code>rotate(String rawToken)</code> service method, your code loads the token row with <code>SELECT ... FOR UPDATE</code>. When it detects reuse of an already-rotated refresh token, it runs <code>UPDATE refresh_tokens SET revoked_at = now() WHERE family = ? AND revoked_at IS NULL</code> and then immediately executes <code>throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, \"reused\")</code>. The client gets HTTP 401 and logs print \"revoked 2 tokens\", yet the newer sibling token <code>RT2</code> still returns HTTP 200. Why?",
   "vi": "Trong phương thức service <code>@Transactional</code> <code>rotate(String rawToken)</code>, mã nạp dòng token bằng <code>SELECT ... FOR UPDATE</code>. Khi phát hiện refresh token đã xoay bị dùng lại, mã chạy <code>UPDATE refresh_tokens SET revoked_at = now() WHERE family = ? AND revoked_at IS NULL</code> rồi lập tức <code>throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, \"reused\")</code>. Client nhận 401 và log in \"đã thu hồi 2 token\", nhưng token mới hơn <code>RT2</code> cùng họ vẫn gọi được 200. Vì sao?",
   "pa": [
    [
     "Throwing unchecked <code>ResponseStatusException</code> rolls back the <code>UPDATE</code>; return a status result instead.",
     "Ném unchecked <code>ResponseStatusException</code> làm rollback câu <code>UPDATE</code>; hãy trả về đối tượng trạng thái."
    ],
    [
     "<code>FOR UPDATE</code> only locks the reused row, so PostgreSQL ignores the <code>UPDATE</code> on sibling row <code>RT2</code> in the same family.",
     "<code>FOR UPDATE</code> chỉ khoá đúng dòng bị dùng lại nên PostgreSQL bỏ qua câu <code>UPDATE</code> trên dòng anh em <code>RT2</code> cùng họ."
    ],
    [
     "The <code>UPDATE</code> committed, but <code>RT2</code> stays valid for 60 extra seconds because <code>JwtTimestampValidator</code> applies clock skew.",
     "Câu <code>UPDATE</code> đã commit nhưng <code>RT2</code> vẫn sống thêm 60 giây vì <code>JwtTimestampValidator</code> áp độ lệch đồng hồ mặc định lên refresh token."
    ],
    [
     "<code>ResponseStatusException</code> skips controller advice and clears the HTTP cookie without flushing the Hibernate session.",
     "<code>ResponseStatusException</code> bỏ qua controller advice và xoá cookie HTTP mà không gọi flush trên phiên Hibernate."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring's <code>@Transactional</code> rolls back on any unchecked exception leaving the method, and <code>ResponseStatusException</code> extends <code>RuntimeException</code>. Even though the log ran and 401 was returned, the revocation <code>UPDATE</code> was rolled back so the stolen family stayed active; returning a result enum/record lets the transaction commit before the controller responds with 401.",
   "gtVi": "<code>@Transactional</code> của Spring tự rollback với mọi unchecked exception thoát khỏi phương thức, mà <code>ResponseStatusException</code> kế thừa <code>RuntimeException</code>. Dù dòng log vẫn in và client vẫn nhận 401, lệnh <code>UPDATE</code> thu hồi đã bị huỷ nên họ token bị trộm vẫn sống; hãy trả về trạng thái để giao dịch commit rồi để controller trả 401."
  },
  {
   "ch": 9,
   "nguon": "sb-9-6-phan-quyen-role",
   "en": "You place <code>@PreAuthorize(\"hasRole('ADMIN')\")</code> on <code>PATCH /bookings/{id}/approve</code> and map JWT <code>\"roles\"</code> to <code>ROLE_...</code> authorities correctly. Yet when a <code>STUDENT</code> calls the endpoint, it returns HTTP 200 and startup logs show zero warnings. What is missing?",
   "vi": "Bạn gắn <code>@PreAuthorize(\"hasRole('ADMIN')\")</code> lên <code>PATCH /bookings/{id}/approve</code> và đã cấu hình converter đổi claim <code>\"roles\"</code> thành quyền <code>ROLE_...</code> đúng chuẩn. Thế nhưng khi một <code>STUDENT</code> gọi endpoint đó, server trả HTTP 200 và log khởi động không có cảnh báo nào. Thiếu gì?",
   "pa": [
    [
     "No <code>@Configuration</code> class has <code>@EnableMethodSecurity</code>, so Spring Security silently ignores every <code>@PreAuthorize</code> annotation.",
     "Chưa có lớp <code>@Configuration</code> nào gắn <code>@EnableMethodSecurity</code>, nên Spring Security lặng lẽ bỏ qua mọi annotation <code>@PreAuthorize</code>."
    ],
    [
     "<code>hasRole('ADMIN')</code> only checks session logins; JWT endpoints must use <code>hasAuthority('ADMIN')</code> without the role prefix.",
     "<code>hasRole('ADMIN')</code> chỉ kiểm phiên đăng nhập cookie; endpoint dùng JWT bắt buộc phải viết <code>hasAuthority('ADMIN')</code> không có tiền tố."
    ],
    [
     "<code>@PreAuthorize</code> works only on <code>@Service</code> beans and is never intercepted when placed directly on a <code>@RestController</code>.",
     "<code>@PreAuthorize</code> chỉ hoạt động trên bean <code>@Service</code> và không bao giờ được proxy chặn khi đặt trực tiếp trên <code>@RestController</code>."
    ],
    [
     "Spring Security 7 disables method security whenever <code>SessionCreationPolicy.STATELESS</code> is set unless CSRF protection is on.",
     "Spring Security 7 tự tắt bảo mật cấp phương thức khi bật <code>SessionCreationPolicy.STATELESS</code> trừ khi giữ bật bảo vệ CSRF."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Method security is opt-in: without <code>@EnableMethodSecurity</code> on a configuration class, the application starts normally with no warning and all <code>@PreAuthorize</code> rules are skipped. Note also that <code>hasAuthority('ADMIN')</code> would reject even admins when authorities are prefixed with <code>ROLE_ADMIN</code>, which is why you should always verify 403 with a non-privileged account.",
   "gtVi": "Bảo mật cấp phương thức phải được bật tường minh: thiếu <code>@EnableMethodSecurity</code> trên lớp cấu hình thì ứng dụng vẫn khởi động không cảnh báo và bỏ qua toàn bộ <code>@PreAuthorize</code>. Lưu ý thêm <code>hasAuthority('ADMIN')</code> thậm chí còn chặn cả admin khi quyền mang tiền tố <code>ROLE_ADMIN</code>, nên luôn phải test bằng tài khoản thiếu quyền để chắc chắn nhận 403."
  },
  {
   "ch": 10,
   "nguon": "sb-10-2-idor",
   "en": "To fix an IDOR vulnerability on <code>GET /bookings/{id}</code>, a teammate proposes switching booking IDs from sequential <code>Long</code> values to random UUID v4s while keeping only <code>.anyRequest().authenticated()</code> and no ownership check. How should you respond in code review?",
   "vi": "Để vá lỗi IDOR ở <code>GET /bookings/{id}</code>, một bạn trong nhóm đề xuất đổi khoá chính lượt đặt từ số <code>Long</code> tăng dần sang UUID v4 ngẫu nhiên, giữ nguyên <code>.anyRequest().authenticated()</code> và không cần kiểm quyền sở hữu. Bạn nên góp ý thế nào khi review mã?",
   "pa": [
    [
     "Reject as a standalone fix: UUIDs slow enumeration, but leaked IDs still expose data without a server ownership check.",
     "Chưa đủ để vá: UUID chỉ cản dò tuần tự, còn khi ID bị lộ thì người lạ vẫn đọc được nếu server không kiểm chủ."
    ],
    [
     "Approve it: 122 random bits in UUID v4 stop guessing and satisfy OWASP API1 (BOLA) with zero extra queries.",
     "Chấp nhận: 122 bit ngẫu nhiên của UUID v4 khiến không thể đoán và đạt OWASP API1 (BOLA) không tốn truy vấn."
    ],
    [
     "Reject only because UUID v4 fragments indexes; switching to time-ordered UUID v7 solves both speed and IDOR.",
     "Chỉ từ chối vì UUID v4 phân mảnh chỉ mục; đổi sang UUID v7 theo thời gian giải quyết cả hiệu năng lẫn IDOR."
    ],
    [
     "Approve it if unknown UUIDs return HTTP 404 instead of 403, which stops users from viewing others' bookings.",
     "Chấp nhận nếu UUID không tồn tại trả 404 thay vì 403, như vậy người dùng không xem được lượt của người khác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unpredictable IDs are defense-in-depth against sequential scraping, never an authorization boundary. IDs leak through shared URLs, browser history, logs, and other API responses, so every object endpoint must verify ownership via <code>@PreAuthorize</code> or an owner-scoped <code>WHERE</code> clause (and return the same 403 or 404 for both unauthorized and missing IDs).",
   "gtVi": "ID khó đoán chỉ là lớp phòng thủ phụ chống quét tuần tự chứ không bao giờ thay được phân quyền. ID vẫn có thể lộ qua đường dẫn chia sẻ, lịch sử trình duyệt, log hay phản hồi API khác, nên mọi tuyến đối tượng bắt buộc phải kiểm chủ qua <code>@PreAuthorize</code> hoặc mệnh đề <code>WHERE</code> theo chủ (và trả cùng mã 403 hoặc 404 cho cả hai trường hợp không phải của bạn và không có)."
  },
  {
   "ch": 10,
   "nguon": "sb-10-3-injection-jpql",
   "en": "An endpoint supports dynamic sorting (<code>?sort=...&amp;dir=...</code>) in a native SQL query. A teammate tries to stop SQL injection by writing <code>ORDER BY :sort</code> and binding the user input via <code>setParameter(\"sort\", sort)</code>. What happens, and what is the right fix?",
   "vi": "Một endpoint hỗ trợ sắp xếp động (<code>?sort=...&amp;dir=...</code>) trong native query. Một bạn định chặn SQL injection bằng cách viết <code>ORDER BY :sort</code> rồi gắn đầu vào qua <code>setParameter(\"sort\", sort)</code>. Chuyện gì xảy ra và cách sửa đúng là gì?",
   "pa": [
    [
     "PostgreSQL treats <code>:sort</code> as a constant literal (no sorting); map client keys via a server allow-list to fixed columns.",
     "PostgreSQL coi <code>:sort</code> là hằng chuỗi (không sắp xếp); hãy ánh xạ khoá client qua allow-list ở server sang tên cột cố định."
    ],
    [
     "Binding <code>:sort</code> safely sorts by the requested column because PostgreSQL resolves string parameters to column identifiers before planning.",
     "Gắn tham số <code>:sort</code> vừa an toàn vừa sắp xếp đúng cột vì PostgreSQL tự đổi chuỗi tham số thành tên cột trước khi lập kế hoạch truy vấn."
    ],
    [
     "Concatenating <code>JpaSort.unsafe(sort)</code> fixes sorting safely because Spring Data strips quotes and semicolons before building SQL.",
     "Ghép bằng <code>JpaSort.unsafe(sort)</code> giúp sắp xếp an toàn vì Spring Data tự lọc bỏ dấu nháy và dấu chấm phẩy trước khi sinh SQL."
    ],
    [
     "Stripping <code>;</code> from <code>sort</code> before string concatenation prevents all SQL injection attacks, including blind data extraction.",
     "Chỉ cần xoá dấu <code>;</code> khỏi chuỗi <code>sort</code> trước khi nối vào <code>ORDER BY</code> là chặn được mọi dạng SQL injection, kể cả injection mù."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Query parameters bind data values, never SQL identifiers like column names or sort directions, so <code>ORDER BY :sort</code> orders by a constant string. Instead, validate the client's sort key against a server-side allow-list map (returning 400 for unknown keys) and restrict direction strictly to <code>asc</code> or <code>desc</code>. Stripping semicolons still leaves expression-based blind attacks like <code>CASE WHEN ... pg_sleep(2)</code> wide open.",
   "gtVi": "Tham số bind chỉ truyền giá trị dữ liệu chứ không truyền định danh SQL như tên cột hay hướng sắp xếp, nên <code>ORDER BY :sort</code> chỉ sắp theo một hằng số. Cách đúng là ánh xạ khoá người dùng qua danh sách cho phép phía server (trả 400 nếu khoá lạ) và ép hướng đúng <code>asc</code> hoặc <code>desc</code>. Chỉ xoá dấu chấm phẩy vẫn để hở hoàn toàn đòn injection mù bằng biểu thức <code>CASE WHEN ... pg_sleep(2)</code>."
  },
  {
   "ch": 10,
   "nguon": "sb-10-5-rate-limit-secret",
   "en": "A developer accidentally commits the real production <code>LABFLOW_JWT_SECRET</code> in <code>application.properties</code>, pushes it to the shared repo, notices 10 minutes later, replaces it with <code>${LABFLOW_JWT_SECRET}</code> in a second commit, and pushes again. What is true, and what must be the FIRST step?",
   "vi": "Một lập trình viên lỡ commit khoá ký production <code>LABFLOW_JWT_SECRET</code> thật trong <code>application.properties</code> và đẩy lên kho Git dùng chung; 10 phút sau phát hiện ra, sửa lại thành <code>${LABFLOW_JWT_SECRET}</code> ở commit thứ hai rồi đẩy tiếp. Điều gì đúng, và bước ĐẦU TIÊN phải làm là gì?",
   "pa": [
    [
     "The secret remains in Git history (found instantly by <code>gitleaks</code>); rotate the signing key first and audit logs before any history cleanup.",
     "Bí mật vẫn còn trong lịch sử Git (<code>gitleaks</code> quét ra ngay); phải xoay khoá ký trước tiên rồi rà log xem có bị dùng chưa trước khi dọn lịch sử."
    ],
    [
     "Since the latest commit on <code>main</code> is clean, future clones will not contain the key; simply add <code>gitleaks</code> to CI to stop future leaks.",
     "Vì commit mới nhất trên <code>main</code> đã sạch nên ai clone về sau sẽ không thấy khoá; chỉ cần thêm <code>gitleaks</code> vào CI cho các commit tới."
    ],
    [
     "Run <code>git filter-repo</code> and force-push first to erase the commit; once rewritten, rotating the JWT secret is no longer needed on a private repo.",
     "Chạy <code>git filter-repo</code> và force-push trước để xoá commit; sau khi viết lại lịch sử thì không cần xoay khoá JWT nữa vì kho là riêng tư."
    ],
    [
     "Set <code>management.endpoint.env.show-values=never</code> so Spring Boot masks the exposed key in both Git history and runtime memory.",
     "Đặt <code>management.endpoint.env.show-values=never</code> để Spring Boot che khoá đã lộ ở cả lịch sử Git lẫn bộ nhớ khi ứng dụng chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Removing a secret in a later commit does not erase it from Git history—anyone who clones or already fetched the repo can read the earlier commit, and scanners like <code>gitleaks</code> catch it immediately. Always treat a pushed secret as compromised: rotate the key and invalidate old sessions first, audit access logs, and only optionally rewrite history afterward.",
   "gtVi": "Xoá bí mật ở commit sau không làm nó biến mất khỏi lịch sử Git—ai clone kho đều đọc được commit cũ và công cụ như <code>gitleaks</code> tìm ra ngay. Mọi bí mật đã đẩy lên phải coi như công khai: bước đầu tiên luôn là xoay khoá mới, vô hiệu phiên cũ và kiểm tra log, còn viết lại lịch sử chỉ làm sau cùng (nếu cần)."
  },
  {
   "ch": 11,
   "nguon": "sb-11-2-mockito",
   "en": "In a unit test annotated with <code>@ExtendWith(MockitoExtension.class)</code>, you write:<pre><code>when(labs.findByCode(any())).thenReturn(Optional.empty());\n// test calls svc.dat(...) which fails time validation before touching labs\n</code></pre>No line during the test ever calls <code>labs.findByCode(...)</code>. What happens when the test runs?",
   "vi": "Trong test đơn vị có <code>@ExtendWith(MockitoExtension.class)</code>, bạn viết:<pre><code>when(labs.findByCode(any())).thenReturn(Optional.empty());\n// test gọi svc.dat(...) và bị chặn ở bước kiểm khung giờ trước khi chạm labs\n</code></pre>Không dòng nào trong lượt chạy gọi tới <code>labs.findByCode(...)</code>. Chuyện gì xảy ra khi chạy test?",
   "pa": [
    [
     "Mockito fails the test with <code>UnnecessaryStubbingException</code> because <code>MockitoExtension</code> enables strict stubbing by default.",
     "Mockito đánh hỏng test với <code>UnnecessaryStubbingException</code> vì <code>MockitoExtension</code> mặc định bật chế độ strict stubbing."
    ],
    [
     "The test passes cleanly because Mockito only checks unused stubs when <code>verifyNoMoreInteractions(labs)</code> is invoked explicitly.",
     "Test vẫn chạy xanh vì Mockito chỉ kiểm tra các stub thừa khi bạn chủ động gọi <code>verifyNoMoreInteractions(labs)</code> ở cuối test."
    ],
    [
     "Mockito throws <code>InvalidUseOfMatchersException</code> because <code>any()</code> cannot be used on a mock that is never verified afterward.",
     "Mockito ném <code>InvalidUseOfMatchersException</code> vì không được dùng matcher <code>any()</code> trên mock mà sau đó không gọi <code>verify</code>."
    ],
    [
     "The test passes with a deprecation warning because unused stubs are treated as lenient unless <code>@StrictStubs</code> is placed on the class.",
     "Test chạy xanh kèm một dòng cảnh báo vì các stub không dùng tới mặc định là lenient trừ khi lớp test gắn thêm <code>@StrictStubs</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>MockitoExtension</code> enforces strict stubbing by default and fails the test with <code>UnnecessaryStubbingException</code> whenever a stub is never invoked or invoked with mismatched arguments. This catches dead setup code and tests that no longer exercise the path their name claims; use <code>lenient()</code> only when sharing setup intentionally across tests.",
   "gtVi": "<code>MockitoExtension</code> mặc định bật strict stubbing và báo lỗi <code>UnnecessaryStubbingException</code> khi có stub không được gọi tới hoặc gọi sai đối số. Nhờ vậy bạn phát hiện sớm test bị lệch đường chạy so với ý định; chỉ dùng <code>lenient()</code> khi cố ý dùng chung phần chuẩn bị cho nhiều test khác nhau."
  },
  {
   "ch": 11,
   "nguon": "sb-11-3-mockmvc",
   "en": "You add <code>@WebMvcTest(BookingController.class)</code> to test your controller, and the test context fails to start with: <code>Parameter 2 of constructor in BookingController required a bean of type 'jakarta.persistence.EntityManager' that could not be found.</code> Why did this happen, and what is the cleanest fix?",
   "vi": "Bạn thêm <code>@WebMvcTest(BookingController.class)</code> để test controller, nhưng context không khởi động được và báo: <code>Parameter 2 of constructor in BookingController required a bean of type 'jakarta.persistence.EntityManager' that could not be found.</code> Vì sao xảy ra và cách sửa sạch nhất là gì?",
   "pa": [
    [
     "<code>@WebMvcTest</code> loads only the web slice, not JPA; move the query out of the controller into a repository/service and mock the service with <code>@MockitoBean</code>.",
     "<code>@WebMvcTest</code> chỉ nạp lát cắt web, không nạp JPA; hãy chuyển truy vấn từ controller sang repository/service rồi dùng <code>@MockitoBean</code> cho service."
    ],
    [
     "<code>@WebMvcTest</code> requires adding <code>@EnableJpaRepositories</code> on the test class so Spring Boot auto-configures an in-memory <code>EntityManager</code>.",
     "<code>@WebMvcTest</code> cần gắn thêm <code>@EnableJpaRepositories</code> lên lớp test để Spring Boot tự khởi tạo một <code>EntityManager</code> trong bộ nhớ."
    ],
    [
     "Spring Boot 4 replaced <code>@WebMvcTest</code> with <code>@DataJpaTest</code> for controllers that read data; change the slice annotation to <code>@DataJpaTest</code>.",
     "Spring Boot 4 đã thay <code>@WebMvcTest</code> bằng <code>@DataJpaTest</code> cho controller có đọc dữ liệu; hãy đổi annotation lát cắt sang <code>@DataJpaTest</code>."
    ],
    [
     "Adding <code>@Import(SecurityConfig.class)</code> disables JPA beans in slice tests; remove the security import so <code>EntityManager</code> can load.",
     "Việc dùng <code>@Import(SecurityConfig.class)</code> tắt auto-configuration của JPA trong lát cắt; bỏ dòng import bảo mật đi thì <code>EntityManager</code> sẽ nạp được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A web slice intentionally excludes repositories and JPA so controller tests stay fast and focused on HTTP behavior. A controller depending directly on <code>EntityManager</code> is a layering smell; moving the query into a repository called via a service lets you keep the web slice clean with <code>@MockitoBean</code> (which replaced <code>@MockBean</code> in Spring Boot 4).",
   "gtVi": "Lát cắt web cố ý không nạp tầng JPA và repository để test controller chạy nhanh và chỉ tập trung vào HTTP. Controller tiêm thẳng <code>EntityManager</code> là dấu hiệu lẫn tầng; chuyển truy vấn về repository gọi qua service sẽ giúp test lát cắt gọn gàng với <code>@MockitoBean</code> (thay cho <code>@MockBean</code> trên Spring Boot 4)."
  },
  {
   "ch": 11,
   "nguon": "sb-11-5-test-security",
   "en": "Choose TWO accurate statements about testing a secured Spring Boot 4 JWT API using <code>@WithMockUser</code>, MockMvc's <code>jwt()</code> post-processor, and real signed JWTs over <code>RANDOM_PORT</code>.",
   "vi": "Chọn HAI phát biểu đúng khi kiểm thử một API dùng JWT trên Spring Boot 4 bằng <code>@WithMockUser</code>, bộ hậu xử lý <code>jwt()</code> của MockMvc và JWT ký thật qua <code>RANDOM_PORT</code>.",
   "pa": [
    [
     "Neither <code>@WithMockUser</code> nor <code>jwt()</code> exercises signature or expiration checks; testing expired or tampered tokens requires sending a real <code>Authorization: Bearer</code> token.",
     "Cả <code>@WithMockUser</code> lẫn <code>jwt()</code> đều bỏ qua bước kiểm chữ ký và hạn dùng; muốn test token hết hạn hay bị sửa phải gửi header <code>Authorization: Bearer</code> thật."
    ],
    [
     "<code>@WithMockUser</code> (for name/role checks) and <code>jwt()</code> (when code reads <code>Jwt</code> claims) fit role-matrix and IDOR tests with real security config and DB checks on 403.",
     "<code>@WithMockUser</code> (kiểm tên/vai trò) và <code>jwt()</code> (khi mã đọc claim từ <code>Jwt</code>) hợp cho test ma trận quyền và IDOR với cấu hình thật và kiểm CSDL khi 403."
    ],
    [
     "MockMvc's <code>jwt()</code> signs a real HS256 token with your configured secret, so it automatically verifies signature integrity and clock skew in <code>JwtDecoder</code>.",
     "Hàm <code>jwt()</code> của MockMvc tự ký một token HS256 thật bằng bí mật cấu hình nên tự kiểm tra luôn tính toàn vẹn chữ ký và độ lệch đồng hồ trong <code>JwtDecoder</code>."
    ],
    [
     "To test expired-token rejection without changing clock skew, you must call <code>Thread.sleep(65_000)</code> after login because <code>JwtEncoder</code> refuses past <code>expiresAt</code> values.",
     "Để test từ chối token hết hạn mà không đổi clock skew, bắt buộc phải <code>Thread.sleep(65_000)</code> sau khi đăng nhập vì <code>JwtEncoder</code> từ chối ký <code>expiresAt</code> trong quá khứ."
    ],
    [
     "Annotating an end-to-end test with <code>@SpringBootTest(webEnvironment = RANDOM_PORT)</code> automatically rolls back database writes after each test just like <code>@DataJpaTest</code>.",
     "Test đầu-cuối gắn <code>@SpringBootTest(webEnvironment = RANDOM_PORT)</code> tự động rollback mọi thay đổi CSDL sau mỗi hàm test giống hệt <code>@DataJpaTest</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>@WithMockUser</code> and <code>jwt()</code> inject an already-authenticated principal into the security context without running <code>JwtDecoder</code>, so they cannot test signature tampering or expiration. <code>@WithMockUser</code> works when authorization relies on <code>Authentication.getName()</code> and roles, while <code>jwt()</code> supplies a <code>JwtAuthenticationToken</code> when endpoints or IDOR checks read <code>@AuthenticationPrincipal Jwt</code> or token claims. For expired tokens, you can encode a real JWT with <code>expiresAt</code> more than 60 seconds in the past—no sleeping needed—and remember <code>RANDOM_PORT</code> tests commit on server threads so you must clean up in <code>@AfterEach</code>.",
   "gtVi": "<code>@WithMockUser</code> và <code>jwt()</code> đặt thẳng đối tượng đã xác thực vào security context mà không qua <code>JwtDecoder</code>, nên không kiểm được chữ ký giả hay hết hạn. <code>@WithMockUser</code> phù hợp khi phân quyền chỉ dựa trên <code>Authentication.getName()</code> và vai trò, còn khi endpoint hay kiểm IDOR đọc <code>@AuthenticationPrincipal Jwt</code> hoặc claim trong token thì cần dùng <code>jwt()</code>. Muốn test token hết hạn không cần ngủ chờ mà chỉ cần tự ký JWT có <code>expiresAt</code> lùi quá 60 giây; ngoài ra test <code>RANDOM_PORT</code> không tự rollback nên phải dọn dữ liệu ở <code>@AfterEach</code>."
  },
  {
   "ch": 12,
   "nguon": "sb-12-1-openapi-spring",
   "en": "Your project uses <code>springdoc-openapi-starter-webmvc-ui</code> in dev to serve <code>/v3/api-docs</code> and Swagger UI for generating TypeScript types. Before deploying to production on the public Internet, what should you configure and why?",
   "vi": "Dự án dùng <code>springdoc-openapi-starter-webmvc-ui</code> ở môi trường dev để mở <code>/v3/api-docs</code> và Swagger UI phục vụ sinh kiểu TypeScript. Trước khi triển khai lên production công khai trên Internet, bạn cần cấu hình gì và vì sao?",
   "pa": [
    [
     "Disable both in prod (<code>springdoc.api-docs.enabled=false</code>, <code>springdoc.swagger-ui.enabled=false</code>) or require admin auth so attackers do not get a full route map.",
     "Tắt cả hai ở prod (<code>springdoc.api-docs.enabled=false</code>, <code>springdoc.swagger-ui.enabled=false</code>) hoặc khoá sau quyền quản trị để không lộ bản đồ API."
    ],
    [
     "Leave <code>/v3/api-docs</code> publicly accessible in production because <code>openapi-fetch</code> downloads the OpenAPI JSON from the server in the browser before every request.",
     "Giữ công khai <code>/v3/api-docs</code> ở production vì thư viện <code>openapi-fetch</code> trong trình duyệt cần tải tệp JSON OpenAPI từ server trước mỗi lần gọi API."
    ],
    [
     "Disable only Swagger UI and leave <code>/v3/api-docs</code> open to the public, because raw OpenAPI JSON omits admin routes, error codes, and parameter constraints.",
     "Chỉ cần tắt Swagger UI còn <code>/v3/api-docs</code> để công khai được, vì tệp JSON OpenAPI thô không liệt kê tuyến quản trị, mã lỗi hay ràng buộc tham số."
    ],
    [
     "No extra properties are needed because Spring Boot 4 automatically disables both <code>/v3/api-docs</code> and Swagger UI whenever <code>spring-boot-starter-security</code> is present.",
     "Không cần cấu hình thêm vì Spring Boot 4 tự động tắt cả <code>/v3/api-docs</code> lẫn Swagger UI ngay khi trong dự án có phụ thuộc <code>spring-boot-starter-security</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Springdoc enables both endpoints by default and logs a startup warning telling you to disable them in production. Leaving <code>/v3/api-docs</code> public gives attackers an exact blueprint of every route, parameter, and error code; meanwhile, <code>openapi-typescript</code> runs at build time in CI/dev, so production browsers never fetch <code>/v3/api-docs</code>.",
   "gtVi": "Springdoc mở sẵn cả hai tuyến theo mặc định và in cảnh báo lúc khởi động nhắc tắt ở production. Để công khai <code>/v3/api-docs</code> sẽ trao nguyên bản đồ mọi endpoint, tham số và mã lỗi cho kẻ tấn công; trong khi đó <code>openapi-typescript</code> sinh kiểu ở lúc build nên trình duyệt production không hề cần tải <code>/v3/api-docs</code>."
  },
  {
   "ch": 12,
   "nguon": "sb-12-2-thiet-ke-api-fe",
   "en": "Your API serializes a booking start time from Java's <code>LocalDateTime</code> as <code>\"2026-11-25T09:00:00\"</code> (no offset). The React app passes it into <code>new Date(s)</code>. A student in Hanoi (UTC+7) and a lecturer visiting London (UTC+0) open the same booking. What goes wrong and how should you design timestamps?",
   "vi": "API trả giờ đặt phòng từ <code>LocalDateTime</code> dưới dạng <code>\"2026-11-25T09:00:00\"</code> (không múi giờ). Trang React đưa thẳng chuỗi này vào <code>new Date(s)</code>. Một sinh viên ở Hà Nội (UTC+7) và một giảng viên đang công tác ở London (UTC+0) cùng mở lượt đặt đó. Điều gì sai và nên thiết kế ngày giờ thế nào?",
   "pa": [
    [
     "Each browser assumes its local timezone (7 hours apart); send <code>OffsetDateTime</code>/<code>Instant</code> for event moments, or render wall-clock times as plain text.",
     "Mỗi trình duyệt đoán theo múi giờ máy (lệch 7 tiếng); gửi <code>OffsetDateTime</code>/<code>Instant</code> cho thời điểm sự kiện, hoặc in giờ địa phương như chữ không qua <code>new Date()</code>."
    ],
    [
     "<code>new Date(\"2026-11-25T09:00:00\")</code> always parses ISO date-times without an offset as UTC in JavaScript, so both browsers represent the exact same instant without any shift.",
     "Hàm <code>new Date(\"2026-11-25T09:00:00\")</code> trong JavaScript luôn hiểu chuỗi ISO không có độ lệch là giờ UTC, nên cả hai trình duyệt đều ra đúng cùng một thời điểm không bị lệch."
    ],
    [
     "Jackson in Spring Boot 4 automatically appends the server's timezone offset to <code>LocalDateTime</code>, so the 7-hour shift only occurs if the backend uses <code>Instant</code>.",
     "Jackson trên Spring Boot 4 tự động nối thêm độ lệch múi giờ của máy chủ vào <code>LocalDateTime</code>, nên lỗi lệch 7 tiếng chỉ xảy ra khi backend chuyển sang dùng <code>Instant</code>."
    ],
    [
     "Java's <code>LocalDateTime</code> cannot be serialized to JSON without setting <code>spring.jackson.time-zone</code>, so both browsers receive <code>Invalid Date</code> unless you return epoch seconds.",
     "Kiểu <code>LocalDateTime</code> của Java không thể tuần tự hoá ra JSON nếu thiếu <code>spring.jackson.time-zone</code>, nên cả hai trình duyệt đều ra <code>Invalid Date</code> trừ khi trả số giây epoch."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In JavaScript, an ISO date-time string without a timezone suffix (<code>Z</code> or <code>+07:00</code>) is parsed in the browser's local timezone, turning <code>2026-11-25T09:00:00</code> into <code>02:00Z</code> in Hanoi and <code>09:00Z</code> in London. Use <code>OffsetDateTime</code> or <code>Instant</code> for unambiguous moments, or if a booking represents a fixed local wall-clock time at a campus, document it and format the string directly without <code>new Date()</code>.",
   "gtVi": "Trong JavaScript, chuỗi ngày giờ ISO không có hậu tố múi giờ (<code>Z</code> hoặc <code>+07:00</code>) được hiểu theo múi giờ máy người dùng, biến <code>2026-11-25T09:00:00</code> thành <code>02:00Z</code> ở Hà Nội và <code>09:00Z</code> ở London. Hãy dùng <code>OffsetDateTime</code> hoặc <code>Instant</code> cho thời điểm sự kiện; nếu là giờ treo tường cố định tại phòng lab thì ghi rõ trong hợp đồng và định dạng trực tiếp như chữ thay vì gọi <code>new Date()</code>."
  },
  {
   "ch": 12,
   "nguon": "sb-12-4-gan-vao-react",
   "en": "In local development, Vite proxies <code>/api</code> from <code>http://localhost:5173</code> to Spring Boot on <code>localhost:8080</code> with <code>changeOrigin: true</code>, while Spring Boot's CORS allow-list contains only <code>https://labflow.example</code>. When the React page calls <code>POST /api/v1/auth/login</code>, Spring Boot rejects it with <code>403 Invalid CORS request</code> even though the browser sent a same-origin request. Why, and how do you fix it?",
   "vi": "Khi phát triển cục bộ, Vite proxy đường dẫn <code>/api</code> từ <code>http://localhost:5173</code> sang Spring Boot ở <code>localhost:8080</code> với <code>changeOrigin: true</code>, còn danh sách CORS của Spring Boot chỉ cho <code>https://labflow.example</code>. Khi trang React gọi <code>POST /api/v1/auth/login</code>, Spring Boot trả <code>403 Invalid CORS request</code> dù trình duyệt đang gọi cùng origin. Vì sao và sửa thế nào?",
   "pa": [
    [
     "Browsers attach <code>Origin</code> on same-origin <code>POST</code> and <code>changeOrigin</code> only rewrites <code>Host</code>; strip <code>origin</code> in the proxy hook or allow localhost in dev CORS.",
     "Trình duyệt vẫn gửi <code>Origin</code> cho <code>POST</code> cùng origin mà <code>changeOrigin</code> chỉ sửa <code>Host</code>; gỡ header <code>origin</code> ở proxy hoặc thêm localhost vào CORS dev."
    ],
    [
     "Vite's <code>server.proxy</code> only forwards <code>GET</code> by default and rewrites <code>POST</code> into <code>OPTIONS</code>, which Spring rejects with <code>403</code>.",
     "Cấu hình <code>server.proxy</code> của Vite chỉ chuyển tiếp <code>GET</code> và đổi <code>POST</code> thành <code>OPTIONS</code>, nên Spring từ chối <code>403</code>."
    ],
    [
     "React 19 <code>StrictMode</code> sends <code>POST /api/v1/auth/login</code> twice in dev, so Spring's CORS filter blocks the duplicate request with <code>403</code>.",
     "Chế độ <code>StrictMode</code> của React 19 gửi <code>POST /api/v1/auth/login</code> hai lần lúc dev, khiến bộ lọc CORS chặn request trùng với <code>403</code>."
    ],
    [
     "Spring Boot rejects proxied requests missing <code>X-Forwarded-Host</code> with <code>403 Invalid CORS request</code>; set <code>server.forward-headers-strategy=framework</code>.",
     "Spring Boot chặn request qua proxy thiếu <code>X-Forwarded-Host</code> bằng lỗi <code>403 Invalid CORS request</code>; bật <code>server.forward-headers-strategy=framework</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Browsers include an <code>Origin</code> header on same-origin <code>POST</code> requests, and Vite's <code>changeOrigin: true</code> only updates the <code>Host</code> header—forwarding <code>Origin: http://localhost:5173</code> unchanged to <code>localhost:8080</code>. Spring sees a mismatched origin not in its allow-list and returns <code>403 Invalid CORS request</code>; removing the <code>origin</code> header in <code>proxy.on(\"proxyReq\", ...)</code> (or adding the dev origin in dev config) solves it cleanly.",
   "gtVi": "Trình duyệt vẫn gắn header <code>Origin</code> cho mọi lệnh <code>POST</code> kể cả khi cùng origin, còn <code>changeOrigin: true</code> của Vite chỉ sửa header <code>Host</code> mà chuyển nguyên <code>Origin: http://localhost:5173</code> sang cổng 8080. Spring thấy origin không khớp danh sách cho phép nên trả <code>403 Invalid CORS request</code>; gỡ header <code>origin</code> trong <code>proxy.on(\"proxyReq\", ...)</code> (hoặc thêm origin dev vào CORS) sẽ xử lý triệt để."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Implement the core booking rules of a lab booking service in pure Java 21, covering time-window validation, half-open overlap checks, daily student quota, optimistic locking (<code>version</code>), IDOR-safe cancellation, and atomic batch rollback.</p><p>You are given records <code>Lab(code, capacity, active)</code>, <code>Booking(id, labCode, studentCode, startMin, endMin, status, version)</code>, <code>BookingReq(labCode, studentCode, startMin, endMin)</code>, <code>Outcome(httpStatus, code, booking)</code>, and mutable <code>Store</code> (holding <code>labs</code>, <code>bookings</code>, and <code>nextId</code> starting at 1). All bookings in a <code>Store</code> belong to a single booking day; minutes are measured from midnight (e.g., 420 = 07:00, 1320 = 22:00).</p><p>Implement four static methods:</p><ul><li><code>createBooking(Store store, BookingReq req)</code> — validate in this exact order:<ol><li>Window &amp; input check (return <code>400</code>, <code>\"BAD_WINDOW\"</code>, <code>null</code>): reject if <code>req</code> is null, <code>labCode</code> or <code>studentCode</code> is null or blank (<code>isBlank()</code>), <code>startMin &gt;= endMin</code>, either time is not a multiple of 15, duration <code>endMin - startMin</code> is &lt; 30 or &gt; 240, or <code>startMin &lt; 420</code> or <code>endMin &gt; 1320</code>.</li><li>Lab lookup: missing lab ⇒ <code>404</code>, <code>\"LAB_NOT_FOUND\"</code>, <code>null</code>; inactive lab ⇒ <code>422</code>, <code>\"LAB_INACTIVE\"</code>, <code>null</code>.</li><li>Overlap check: if any non-<code>CANCELLED</code> booking in the same lab overlaps half-open <code>[startMin, endMin)</code> (i.e. <code>b.startMin &lt; req.endMin &amp;&amp; b.endMin &gt; req.startMin</code>; back-to-back slots do NOT overlap) ⇒ <code>409</code>, <code>\"SLOT_TAKEN\"</code>, <code>null</code>.</li><li>Daily quota: if the same student already has 2 or more non-<code>CANCELLED</code> bookings across all labs in <code>store.bookings</code> ⇒ <code>409</code>, <code>\"QUOTA_EXCEEDED\"</code>, <code>null</code>.</li><li>Create and append <code>Booking</code> with <code>id = store.nextId++</code>, <code>status = lab.capacity() &gt; 30 ? \"PENDING\" : \"CONFIRMED\"</code>, <code>version = 0</code>. Return <code>201</code>, <code>\"CREATED\"</code>, created booking.</li></ol></li><li><code>approve(Store store, long id, int expectedVersion, String actorRole)</code>:<ol><li>If <code>actorRole</code> is not <code>\"ADMIN\"</code> ⇒ <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code>.</li><li>If booking <code>id</code> does not exist ⇒ <code>404</code>, <code>\"NOT_FOUND\"</code>, <code>null</code>.</li><li>If <code>b.version() != expectedVersion</code> ⇒ <code>409</code>, <code>\"STALE_VERSION\"</code>, <code>b</code>.</li><li>If <code>b.status()</code> is not <code>\"PENDING\"</code> ⇒ <code>422</code>, <code>\"BAD_TRANSITION\"</code>, <code>b</code>.</li><li>Replace in <code>store.bookings</code> with <code>status = \"APPROVED\"</code> and <code>version = b.version() + 1</code>; return <code>200</code>, <code>\"APPROVED\"</code>, updated booking.</li></ol></li><li><code>cancel(Store store, long id, String actorCode, String actorRole)</code>:<ol><li>Let <code>isAdmin = \"ADMIN\".equals(actorRole)</code>. If booking <code>id</code> does not exist ⇒ <code>404</code>, <code>\"NOT_FOUND\"</code>, <code>null</code> when <code>isAdmin</code>, else <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code> (hiding ID existence from non-admins).</li><li>If <code>!isAdmin</code> and <code>!b.studentCode().equals(actorCode)</code> ⇒ <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code>.</li><li>If already <code>\"CANCELLED\"</code> ⇒ <code>422</code>, <code>\"ALREADY_CANCELLED\"</code>, <code>b</code>.</li><li>Replace in <code>store.bookings</code> with <code>status = \"CANCELLED\"</code> and <code>version = b.version() + 1</code>; return <code>200</code>, <code>\"CANCELLED\"</code>, updated booking.</li></ol></li><li><code>createBatchAtomic(Store store, List&lt;BookingReq&gt; requests)</code>: assume <code>requests</code> is non-null (if empty, leave <code>store</code> unchanged and return an empty list). Snapshot <code>store.bookings</code> and <code>store.nextId</code>, then process requests in order via <code>createBooking</code>. Collect outcomes. On the first outcome with <code>httpStatus != 201</code>, roll back both <code>store.bookings</code> and <code>store.nextId</code> to the snapshot, stop processing, and return the outcomes collected so far (including the failing one). If all succeed, keep changes and return all outcomes.</li></ul>",
   "vi": "<p>Cài đặt các quy tắc cốt lõi của dịch vụ đặt phòng lab bằng Java 21 thuần: kiểm khung giờ, kiểm trùng khoảng nửa mở, hạn mức trong ngày, khoá lạc quan (<code>version</code>), huỷ có chặn IDOR, và đặt theo lô nguyên tử (hoàn tác khi lỗi).</p><p>Đề cho sẵn các record <code>Lab(code, capacity, active)</code>, <code>Booking(id, labCode, studentCode, startMin, endMin, status, version)</code>, <code>BookingReq(labCode, studentCode, startMin, endMin)</code>, <code>Outcome(httpStatus, code, booking)</code> và lớp <code>Store</code> (chứa <code>labs</code>, <code>bookings</code>, và <code>nextId</code> bắt đầu từ 1). Mọi lượt đặt trong một <code>Store</code> thuộc cùng một ngày; giờ tính bằng phút kể từ 00:00 (ví dụ 420 = 07:00, 1320 = 22:00).</p><p>Viết bốn phương thức static:</p><ul><li><code>createBooking(Store store, BookingReq req)</code> — kiểm đúng theo thứ tự:<ol><li>Kiểm đầu vào và khung giờ (trả <code>400</code>, <code>\"BAD_WINDOW\"</code>, <code>null</code>): từ chối nếu <code>req</code> là null, <code>labCode</code> hoặc <code>studentCode</code> là null hoặc rỗng/chỉ gồm khoảng trắng (<code>isBlank()</code>), <code>startMin &gt;= endMin</code>, giờ không tròn 15 phút, thời lượng <code>endMin - startMin</code> &lt; 30 hoặc &gt; 240, hoặc <code>startMin &lt; 420</code> hay <code>endMin &gt; 1320</code>.</li><li>Tìm phòng: không có phòng ⇒ <code>404</code>, <code>\"LAB_NOT_FOUND\"</code>, <code>null</code>; phòng đang tạm ngưng (<code>!active</code>) ⇒ <code>422</code>, <code>\"LAB_INACTIVE\"</code>, <code>null</code>.</li><li>Kiểm trùng: nếu có lượt đặt khác chưa <code>CANCELLED</code> cùng phòng bị chồng khoảng nửa mở <code>[startMin, endMin)</code> (tức <code>b.startMin &lt; req.endMin &amp;&amp; b.endMin &gt; req.startMin</code>; nối đuôi nhau KHÔNG tính là trùng) ⇒ <code>409</code>, <code>\"SLOT_TAKEN\"</code>, <code>null</code>.</li><li>Hạn mức ngày: nếu cùng sinh viên đã có từ 2 lượt đặt trở lên chưa <code>CANCELLED</code> (tính trên mọi phòng trong <code>store.bookings</code>) ⇒ <code>409</code>, <code>\"QUOTA_EXCEEDED\"</code>, <code>null</code>.</li><li>Tạo và thêm <code>Booking</code> với <code>id = store.nextId++</code>, <code>status = lab.capacity() &gt; 30 ? \"PENDING\" : \"CONFIRMED\"</code>, <code>version = 0</code>. Trả <code>201</code>, <code>\"CREATED\"</code> kèm lượt vừa tạo.</li></ol></li><li><code>approve(Store store, long id, int expectedVersion, String actorRole)</code>:<ol><li>Nếu <code>actorRole</code> không phải <code>\"ADMIN\"</code> ⇒ <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code>.</li><li>Không tìm thấy <code>id</code> ⇒ <code>404</code>, <code>\"NOT_FOUND\"</code>, <code>null</code>.</li><li>Nếu <code>b.version() != expectedVersion</code> ⇒ <code>409</code>, <code>\"STALE_VERSION\"</code>, <code>b</code>.</li><li>Nếu <code>b.status()</code> không phải <code>\"PENDING\"</code> ⇒ <code>422</code>, <code>\"BAD_TRANSITION\"</code>, <code>b</code>.</li><li>Cập nhật trong <code>store.bookings</code> với <code>status = \"APPROVED\"</code> và <code>version = b.version() + 1</code>; trả <code>200</code>, <code>\"APPROVED\"</code> kèm bản mới.</li></ol></li><li><code>cancel(Store store, long id, String actorCode, String actorRole)</code>:<ol><li>Đặt <code>isAdmin = \"ADMIN\".equals(actorRole)</code>. Nếu không có lượt <code>id</code> ⇒ trả <code>404</code>, <code>\"NOT_FOUND\"</code>, <code>null</code> nếu là admin, ngược lại trả <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code> (không lộ ID có tồn tại hay không).</li><li>Nếu <code>!isAdmin</code> và <code>!b.studentCode().equals(actorCode)</code> ⇒ <code>403</code>, <code>\"FORBIDDEN\"</code>, <code>null</code>.</li><li>Nếu đã là <code>\"CANCELLED\"</code> ⇒ <code>422</code>, <code>\"ALREADY_CANCELLED\"</code>, <code>b</code>.</li><li>Cập nhật trong <code>store.bookings</code> với <code>status = \"CANCELLED\"</code> và <code>version = b.version() + 1</code>; trả <code>200</code>, <code>\"CANCELLED\"</code> kèm bản mới.</li></ol></li><li><code>createBatchAtomic(Store store, List&lt;BookingReq&gt; requests)</code>: giả sử <code>requests</code> khác null (nếu rỗng thì giữ nguyên <code>store</code> và trả danh sách rỗng). Chụp lại <code>store.bookings</code> và <code>store.nextId</code>, rồi chạy từng phần tử bằng <code>createBooking</code> và gom kết quả. Hễ gặp kết quả đầu tiên có <code>httpStatus != 201</code> thì hoàn tác cả <code>store.bookings</code> lẫn <code>store.nextId</code> về bản chụp, dừng ngay và trả danh sách kết quả đã gom (gồm cả phần tử lỗi). Nếu tất cả đều 201 thì giữ thay đổi và trả đủ kết quả.</li></ul>",
   "cho": "import java.util.*;\n\npublic class PT2A {\n    record Lab(String code, int capacity, boolean active) {}\n    record Booking(long id, String labCode, String studentCode, int startMin, int endMin, String status, int version) {}\n    record BookingReq(String labCode, String studentCode, int startMin, int endMin) {}\n    record Outcome(int httpStatus, String code, Booking booking) {}\n\n    static final class Store {\n        final Map<String, Lab> labs;\n        final List<Booking> bookings = new ArrayList<>();\n        long nextId = 1;\n\n        Store(List<Lab> labList) {\n            Map<String, Lab> m = new LinkedHashMap<>();\n            for (Lab l : labList) m.put(l.code(), l);\n            this.labs = Collections.unmodifiableMap(m);\n        }\n    }",
   "viet": "    static Outcome createBooking(Store store, BookingReq req) {\n        // write your solution here\n        return new Outcome(501, \"NOT_IMPLEMENTED\", null);\n    }\n\n    static Outcome approve(Store store, long id, int expectedVersion, String actorRole) {\n        // write your solution here\n        return new Outcome(501, \"NOT_IMPLEMENTED\", null);\n    }\n\n    static Outcome cancel(Store store, long id, String actorCode, String actorRole) {\n        // write your solution here\n        return new Outcome(501, \"NOT_IMPLEMENTED\", null);\n    }\n\n    static List<Outcome> createBatchAtomic(Store store, List<BookingReq> requests) {\n        // write your solution here\n        return List.of();\n    }",
   "chay": "    static String fmt(Outcome o) {\n        if (o.booking() == null) return o.httpStatus() + \" \" + o.code();\n        Booking b = o.booking();\n        return o.httpStatus() + \" \" + o.code() + \" #\" + b.id() + \" \" + b.labCode() + \" \" + b.studentCode()\n            + \" \" + b.startMin() + \"-\" + b.endMin() + \" \" + b.status() + \" v\" + b.version();\n    }\n\n    public static void main(String[] args) {\n        Store store = new Store(List.of(\n            new Lab(\"IOT-01\", 24, true),\n            new Lab(\"HALL-01\", 60, true),\n            new Lab(\"OLD-01\", 20, false)\n        ));\n\n        // Window & lab edge cases\n        System.out.println(\"01: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 480, 480))));\n        System.out.println(\"02: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 485, 545))));\n        System.out.println(\"03: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 480, 495))));\n        System.out.println(\"04: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 480, 735))));\n        System.out.println(\"05: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 405, 480))));\n        System.out.println(\"06: \" + fmt(createBooking(store, new BookingReq(\"NO-LAB\", \"S1\", 480, 540))));\n        System.out.println(\"07: \" + fmt(createBooking(store, new BookingReq(\"OLD-01\", \"S1\", 480, 540))));\n\n        // Valid bookings + back-to-back boundary + overlap + quota\n        System.out.println(\"08: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 480, 600))));\n        System.out.println(\"09: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S2\", 600, 720))));\n        System.out.println(\"10: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S2\", 585, 630))));\n        System.out.println(\"11: \" + fmt(createBooking(store, new BookingReq(\"HALL-01\", \"S1\", 720, 780))));\n        System.out.println(\"12: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 780, 840))));\n\n        // Optimistic locking approve + role check\n        System.out.println(\"13: \" + fmt(approve(store, 3, 0, \"STUDENT\")));\n        System.out.println(\"14: \" + fmt(approve(store, 3, 1, \"ADMIN\")));\n        System.out.println(\"15: \" + fmt(approve(store, 1, 0, \"ADMIN\")));\n        System.out.println(\"16: \" + fmt(approve(store, 3, 0, \"ADMIN\")));\n        System.out.println(\"17: \" + fmt(approve(store, 3, 0, \"ADMIN\")));\n        System.out.println(\"18: \" + fmt(approve(store, 3, 1, \"ADMIN\")));\n\n        // IDOR-safe cancel + freeing slot and quota\n        System.out.println(\"19: \" + fmt(cancel(store, 1, \"S2\", \"STUDENT\")));\n        System.out.println(\"20: \" + fmt(cancel(store, 999, \"S2\", \"STUDENT\")));\n        System.out.println(\"21: \" + fmt(cancel(store, 999, \"admin\", \"ADMIN\")));\n        System.out.println(\"22: \" + fmt(cancel(store, 1, \"S1\", \"STUDENT\")));\n        System.out.println(\"23: \" + fmt(cancel(store, 1, \"S1\", \"STUDENT\")));\n        System.out.println(\"24: \" + fmt(createBooking(store, new BookingReq(\"IOT-01\", \"S1\", 480, 600))));\n\n        // Atomic batch: fail on 2nd => full rollback including nextId\n        List<Outcome> b1 = createBatchAtomic(store, List.of(\n            new BookingReq(\"IOT-01\", \"S3\", 900, 960),\n            new BookingReq(\"IOT-01\", \"S3\", 930, 990)\n        ));\n        System.out.println(\"25: batch1=\" + b1.stream().map(PT2A::fmt).toList() + \" count=\" + store.bookings.size() + \" nextId=\" + store.nextId);\n\n        // Atomic batch: all succeed\n        List<Outcome> b2 = createBatchAtomic(store, List.of(\n            new BookingReq(\"IOT-01\", \"S3\", 900, 960),\n            new BookingReq(\"HALL-01\", \"S3\", 960, 1020)\n        ));\n        System.out.println(\"26: batch2=\" + b2.stream().map(PT2A::fmt).toList() + \" count=\" + store.bookings.size() + \" nextId=\" + store.nextId);\n    }\n}",
   "giai": "    static Outcome createBooking(Store store, BookingReq req) {\n        if (req == null || req.labCode() == null || req.labCode().isBlank()\n                || req.studentCode() == null || req.studentCode().isBlank()) {\n            return new Outcome(400, \"BAD_WINDOW\", null);\n        }\n        int dur = req.endMin() - req.startMin();\n        if (req.startMin() >= req.endMin() || req.startMin() % 15 != 0 || req.endMin() % 15 != 0\n                || dur < 30 || dur > 240 || req.startMin() < 420 || req.endMin() > 1320) {\n            return new Outcome(400, \"BAD_WINDOW\", null);\n        }\n        Lab lab = store.labs.get(req.labCode());\n        if (lab == null) return new Outcome(404, \"LAB_NOT_FOUND\", null);\n        if (!lab.active()) return new Outcome(422, \"LAB_INACTIVE\", null);\n\n        for (Booking b : store.bookings) {\n            if (!\"CANCELLED\".equals(b.status()) && b.labCode().equals(req.labCode())\n                    && b.startMin() < req.endMin() && b.endMin() > req.startMin()) {\n                return new Outcome(409, \"SLOT_TAKEN\", null);\n            }\n        }\n\n        int activeCount = 0;\n        for (Booking b : store.bookings) {\n            if (!\"CANCELLED\".equals(b.status()) && b.studentCode().equals(req.studentCode())) {\n                activeCount++;\n            }\n        }\n        if (activeCount >= 2) return new Outcome(409, \"QUOTA_EXCEEDED\", null);\n\n        String status = lab.capacity() > 30 ? \"PENDING\" : \"CONFIRMED\";\n        Booking created = new Booking(store.nextId++, req.labCode(), req.studentCode(),\n                req.startMin(), req.endMin(), status, 0);\n        store.bookings.add(created);\n        return new Outcome(201, \"CREATED\", created);\n    }\n\n    static Outcome approve(Store store, long id, int expectedVersion, String actorRole) {\n        if (!\"ADMIN\".equals(actorRole)) return new Outcome(403, \"FORBIDDEN\", null);\n        int idx = -1;\n        for (int i = 0; i < store.bookings.size(); i++) {\n            if (store.bookings.get(i).id() == id) { idx = i; break; }\n        }\n        if (idx < 0) return new Outcome(404, \"NOT_FOUND\", null);\n        Booking b = store.bookings.get(idx);\n        if (b.version() != expectedVersion) return new Outcome(409, \"STALE_VERSION\", b);\n        if (!\"PENDING\".equals(b.status())) return new Outcome(422, \"BAD_TRANSITION\", b);\n        Booking updated = new Booking(b.id(), b.labCode(), b.studentCode(),\n                b.startMin(), b.endMin(), \"APPROVED\", b.version() + 1);\n        store.bookings.set(idx, updated);\n        return new Outcome(200, \"APPROVED\", updated);\n    }\n\n    static Outcome cancel(Store store, long id, String actorCode, String actorRole) {\n        boolean isAdmin = \"ADMIN\".equals(actorRole);\n        int idx = -1;\n        for (int i = 0; i < store.bookings.size(); i++) {\n            if (store.bookings.get(i).id() == id) { idx = i; break; }\n        }\n        if (idx < 0) return isAdmin ? new Outcome(404, \"NOT_FOUND\", null) : new Outcome(403, \"FORBIDDEN\", null);\n        Booking b = store.bookings.get(idx);\n        if (!isAdmin && !b.studentCode().equals(actorCode)) return new Outcome(403, \"FORBIDDEN\", null);\n        if (\"CANCELLED\".equals(b.status())) return new Outcome(422, \"ALREADY_CANCELLED\", b);\n        Booking updated = new Booking(b.id(), b.labCode(), b.studentCode(),\n                b.startMin(), b.endMin(), \"CANCELLED\", b.version() + 1);\n        store.bookings.set(idx, updated);\n        return new Outcome(200, \"CANCELLED\", updated);\n    }\n\n    static List<Outcome> createBatchAtomic(Store store, List<BookingReq> requests) {\n        List<Booking> snap = new ArrayList<>(store.bookings);\n        long snapNextId = store.nextId;\n        List<Outcome> out = new ArrayList<>();\n        for (BookingReq req : requests) {\n            Outcome o = createBooking(store, req);\n            out.add(o);\n            if (o.httpStatus() != 201) {\n                store.bookings.clear();\n                store.bookings.addAll(snap);\n                store.nextId = snapNextId;\n                break;\n            }\n        }\n        return out;\n    }",
   "rubric": [
    [
     "window-overlap-quota",
     "Validates time windows, half-open overlap (ignoring CANCELLED), and daily quota >= 2",
     "Kiểm đúng khung giờ, trùng khoảng nửa mở (bỏ qua CANCELLED) và hạn mức ngày >= 2",
     1
    ],
    [
     "optimistic-approve",
     "Enforces ADMIN role, optimistic version check, PENDING transition, and version increment",
     "Kiểm đúng quyền ADMIN, version lạc quan, trạng thái PENDING và tăng version",
     1
    ],
    [
     "idor-cancel",
     "Enforces owner/ADMIN cancel authorization and hides non-existent IDs with 403 for non-admins",
     "Chặn IDOR khi huỷ (chỉ chủ hoặc ADMIN) và giấu ID không tồn tại bằng 403 cho người không phải ADMIN",
     1
    ],
    [
     "atomic-batch",
     "Rolls back both bookings list and nextId when any item in createBatchAtomic fails",
     "Hoàn tác trọn vẹn cả danh sách lượt đặt lẫn nextId khi có một mục lỗi trong createBatchAtomic",
     1
    ]
   ],
   "sai": [
    [
     "closed-interval-overlap",
     "b.startMin() < req.endMin() && b.endMin() > req.startMin()",
     "b.startMin() <= req.endMin() && b.endMin() >= req.startMin()"
    ],
    [
     "ignore-cancelled-missing",
     "if (!\"CANCELLED\".equals(b.status()) && b.labCode().equals(req.labCode())",
     "if (b.labCode().equals(req.labCode())"
    ],
    [
     "quota-off-by-one",
     "if (activeCount >= 2) return new Outcome(409, \"QUOTA_EXCEEDED\", null);",
     "if (activeCount > 2) return new Outcome(409, \"QUOTA_EXCEEDED\", null);"
    ],
    [
     "approve-no-version-bump",
     "b.startMin(), b.endMin(), \"APPROVED\", b.version() + 1);",
     "b.startMin(), b.endMin(), \"APPROVED\", b.version());"
    ],
    [
     "cancel-leaks-404",
     "if (idx < 0) return isAdmin ? new Outcome(404, \"NOT_FOUND\", null) : new Outcome(403, \"FORBIDDEN\", null);",
     "if (idx < 0) return new Outcome(404, \"NOT_FOUND\", null);"
    ],
    [
     "batch-no-rollback",
     "store.bookings.clear();\n                store.bookings.addAll(snap);\n                store.nextId = snapNextId;",
     "/* forgot rollback */"
    ]
   ],
   "dung": [
    [
     "stream-overlap-and-quota",
     "        for (Booking b : store.bookings) {\n            if (!\"CANCELLED\".equals(b.status()) && b.labCode().equals(req.labCode())\n                    && b.startMin() < req.endMin() && b.endMin() > req.startMin()) {\n                return new Outcome(409, \"SLOT_TAKEN\", null);\n            }\n        }\n\n        int activeCount = 0;\n        for (Booking b : store.bookings) {\n            if (!\"CANCELLED\".equals(b.status()) && b.studentCode().equals(req.studentCode())) {\n                activeCount++;\n            }\n        }\n        if (activeCount >= 2) return new Outcome(409, \"QUOTA_EXCEEDED\", null);",
     "        boolean overlap = store.bookings.stream().anyMatch(b -> !\"CANCELLED\".equals(b.status())\n                && b.labCode().equals(req.labCode()) && b.startMin() < req.endMin() && b.endMin() > req.startMin());\n        if (overlap) return new Outcome(409, \"SLOT_TAKEN\", null);\n        long activeCount = store.bookings.stream()\n                .filter(b -> !\"CANCELLED\".equals(b.status()) && b.studentCode().equals(req.studentCode())).count();\n        if (activeCount >= 2) return new Outcome(409, \"QUOTA_EXCEEDED\", null);"
    ]
   ],
   "ket_qua": "01: 400 BAD_WINDOW\n02: 400 BAD_WINDOW\n03: 400 BAD_WINDOW\n04: 400 BAD_WINDOW\n05: 400 BAD_WINDOW\n06: 404 LAB_NOT_FOUND\n07: 422 LAB_INACTIVE\n08: 201 CREATED #1 IOT-01 S1 480-600 CONFIRMED v0\n09: 201 CREATED #2 IOT-01 S2 600-720 CONFIRMED v0\n10: 409 SLOT_TAKEN\n11: 201 CREATED #3 HALL-01 S1 720-780 PENDING v0\n12: 409 QUOTA_EXCEEDED\n13: 403 FORBIDDEN\n14: 409 STALE_VERSION #3 HALL-01 S1 720-780 PENDING v0\n15: 422 BAD_TRANSITION #1 IOT-01 S1 480-600 CONFIRMED v0\n16: 200 APPROVED #3 HALL-01 S1 720-780 APPROVED v1\n17: 409 STALE_VERSION #3 HALL-01 S1 720-780 APPROVED v1\n18: 422 BAD_TRANSITION #3 HALL-01 S1 720-780 APPROVED v1\n19: 403 FORBIDDEN\n20: 403 FORBIDDEN\n21: 404 NOT_FOUND\n22: 200 CANCELLED #1 IOT-01 S1 480-600 CANCELLED v1\n23: 422 ALREADY_CANCELLED #1 IOT-01 S1 480-600 CANCELLED v1\n24: 201 CREATED #4 IOT-01 S1 480-600 CONFIRMED v0\n25: batch1=[201 CREATED #5 IOT-01 S3 900-960 CONFIRMED v0, 409 SLOT_TAKEN] count=4 nextId=5\n26: batch2=[201 CREATED #5 IOT-01 S3 900-960 CONFIRMED v0, 201 CREATED #6 HALL-01 S3 960-1020 PENDING v0] count=6 nextId=7"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Implement an HS256 JWT signer, verifier, and role/ownership authorization gate using only the Java 21 standard library (<code>javax.crypto.Mac</code>, <code>java.util.Base64</code>, <code>java.security.MessageDigest</code>).</p><p>You are given <code>VerifyResult(int httpStatus, String error, String subject, Set&lt;String&gt; authorities)</code> and three JSON helpers: <code>buildPayload(iss, sub, iat, exp, roles)</code>, <code>parseFlatJson(json)</code> (parses string/integer fields), and <code>parseRoles(json)</code> (parses the <code>roles</code> string array). Use these helpers directly: test string values (<code>iss</code>, <code>sub</code>, <code>roles</code>) contain no quotes or brackets, and all epoch timestamps/skews use plain <code>long</code> arithmetic without overflow.</p><p>Implement three static methods:</p><ul><li><code>signHs256(String subject, List&lt;String&gt; roles, String issuer, long iatEpochSec, long ttlSec, String secret)</code>:<ol><li>If <code>secret</code> is null or its UTF-8 byte length is &lt; 32 (256 bits), throw <code>IllegalArgumentException(\"secret too short\")</code>.</li><li>Encode header <code>{\"alg\":\"HS256\"}</code> and payload from <code>buildPayload(issuer, subject, iatEpochSec, iatEpochSec + ttlSec, roles)</code> using Base64URL without padding.</li><li>Compute HMAC-SHA256 over the UTF-8 bytes of <code>headerB64 + \".\" + payloadB64</code> with <code>secret</code>, Base64URL-encode without padding, and return <code>headerB64 + \".\" + payloadB64 + \".\" + sigB64</code>.</li></ol></li><li><code>verifyHs256(String token, String secret, String expectedIssuer, long nowEpochSec, long clockSkewSec)</code> — assume <code>secret</code> (a valid key of at least 32 UTF-8 bytes) and <code>expectedIssuer</code> are non-null; validate in this exact order (on failure return <code>401</code> with <code>subject = null</code> and empty authorities):<ol><li>If <code>token</code> is null or blank (<code>isBlank()</code>), does not split into exactly 3 parts via <code>split(\"\\\\.\", -1)</code>, or header/payload part is empty (<code>isEmpty()</code>) ⇒ <code>\"malformed\"</code>.</li><li>Base64URL-decode header and parse with <code>parseFlatJson</code> (invalid Base64URL or missing <code>alg</code> ⇒ <code>\"malformed\"</code>). If <code>alg</code> is not <code>\"HS256\"</code> ⇒ <code>\"unsupported_alg\"</code>.</li><li>If the signature part is empty (<code>isEmpty()</code>), invalid Base64URL, or does not match the expected HMAC-SHA256 bytes using constant-time <code>MessageDigest.isEqual</code> ⇒ <code>\"invalid_signature\"</code>.</li><li>Base64URL-decode payload (invalid Base64URL ⇒ <code>\"malformed\"</code>) and parse with <code>parseFlatJson</code>. If <code>iss</code> does not equal <code>expectedIssuer</code> ⇒ <code>\"invalid_issuer\"</code>.</li><li>Read <code>exp</code> from <code>parseFlatJson(payloadJson)</code> and parse with <code>Long.parseLong</code> (null or <code>NumberFormatException</code> ⇒ <code>\"malformed\"</code>). If <code>nowEpochSec &gt; exp + clockSkewSec</code> ⇒ <code>\"expired\"</code>.</li><li>Extract <code>sub</code> (null or blank via <code>isBlank()</code> ⇒ <code>\"malformed\"</code>). Map each non-blank role (<code>!role.isBlank()</code>) from <code>parseRoles(payloadJson)</code> to <code>\"ROLE_\" + role</code> (do not double-prefix if already starting with <code>ROLE_</code>) inside a sorted <code>TreeSet</code>. Return <code>200</code>, <code>\"OK\"</code>, <code>sub</code>, authorities.</li></ol></li><li><code>authorize(VerifyResult auth, String requiredRole, String resourceOwner)</code>:<ol><li>If <code>auth == null || auth.httpStatus() != 200</code> ⇒ return <code>401</code>.</li><li>If <code>requiredRole</code> is non-null and non-blank (<code>!isBlank()</code>), require <code>\"ROLE_\" + requiredRole</code> (no double prefix) in <code>auth.authorities()</code>; otherwise return <code>403</code>.</li><li>If <code>resourceOwner</code> is non-null and non-blank (<code>!isBlank()</code>), allow only if <code>auth.authorities().contains(\"ROLE_ADMIN\")</code> or <code>resourceOwner.equals(auth.subject())</code>; otherwise return <code>403</code>.</li><li>Otherwise return <code>200</code>.</li></ol></li></ul>",
   "vi": "<p>Cài đặt bộ ký JWT HS256, bộ xác thực token và cổng phân quyền theo vai trò/chủ sở hữu chỉ bằng thư viện chuẩn Java 21 (<code>javax.crypto.Mac</code>, <code>java.util.Base64</code>, <code>java.security.MessageDigest</code>).</p><p>Đề cho sẵn <code>VerifyResult(int httpStatus, String error, String subject, Set&lt;String&gt; authorities)</code> và ba hàm phụ JSON: <code>buildPayload(iss, sub, iat, exp, roles)</code>, <code>parseFlatJson(json)</code> (đọc trường chuỗi/số nguyên) và <code>parseRoles(json)</code> (đọc mảng chuỗi <code>roles</code>). Hãy dùng trực tiếp các hàm phụ này: mọi chuỗi đầu vào (<code>iss</code>, <code>sub</code>, <code>roles</code>) là chuỗi đơn giản không chứa dấu ngoặc kép hay ngoặc vuông, và mọi mốc thời gian/độ lệch dùng phép toán <code>long</code> thường không tràn số.</p><p>Viết ba phương thức static:</p><ul><li><code>signHs256(String subject, List&lt;String&gt; roles, String issuer, long iatEpochSec, long ttlSec, String secret)</code>:<ol><li>Nếu <code>secret</code> là null hoặc độ dài theo byte UTF-8 &lt; 32 (256 bit), ném <code>IllegalArgumentException(\"secret too short\")</code>.</li><li>Mã hoá Base64URL không padding cho header <code>{\"alg\":\"HS256\"}</code> và payload sinh từ <code>buildPayload(issuer, subject, iatEpochSec, iatEpochSec + ttlSec, roles)</code>.</li><li>Tính HMAC-SHA256 trên byte UTF-8 của <code>headerB64 + \".\" + payloadB64</code> bằng <code>secret</code>, mã hoá Base64URL không padding rồi trả về <code>headerB64 + \".\" + payloadB64 + \".\" + sigB64</code>.</li></ol></li><li><code>verifyHs256(String token, String secret, String expectedIssuer, long nowEpochSec, long clockSkewSec)</code> — giả sử <code>secret</code> (khoá hợp lệ tối thiểu 32 byte UTF-8) và <code>expectedIssuer</code> khác null; kiểm đúng theo thứ tự (lỗi thì trả <code>401</code>, <code>subject = null</code>, tập quyền rỗng):<ol><li>Nếu <code>token</code> là null hoặc rỗng/chỉ gồm khoảng trắng (<code>isBlank()</code>), không tách ra đúng 3 phần bằng <code>split(\"\\\\.\", -1)</code>, hoặc phần header/payload rỗng (<code>isEmpty()</code>) ⇒ <code>\"malformed\"</code>.</li><li>Giải mã Base64URL header rồi đọc bằng <code>parseFlatJson</code> (lỗi Base64URL hoặc thiếu <code>alg</code> ⇒ <code>\"malformed\"</code>). Nếu <code>alg</code> khác <code>\"HS256\"</code> ⇒ <code>\"unsupported_alg\"</code>.</li><li>Nếu phần chữ ký rỗng (<code>isEmpty()</code>), lỗi Base64URL hoặc không khớp chữ ký HMAC-SHA256 khi so bằng <code>MessageDigest.isEqual</code> ⇒ <code>\"invalid_signature\"</code>.</li><li>Giải mã Base64URL payload (lỗi Base64URL ⇒ <code>\"malformed\"</code>) và đọc bằng <code>parseFlatJson</code>. Nếu <code>iss</code> khác <code>expectedIssuer</code> ⇒ <code>\"invalid_issuer\"</code>.</li><li>Lấy <code>exp</code> từ <code>parseFlatJson(payloadJson)</code> và chuyển bằng <code>Long.parseLong</code> (null hoặc <code>NumberFormatException</code> ⇒ <code>\"malformed\"</code>). Nếu <code>nowEpochSec &gt; exp + clockSkewSec</code> ⇒ <code>\"expired\"</code>.</li><li>Lấy <code>sub</code> (null hoặc rỗng/chỉ gồm khoảng trắng theo <code>isBlank()</code> ⇒ <code>\"malformed\"</code>). Đổi từng vai trò không trống (<code>!role.isBlank()</code>) từ <code>parseRoles(payloadJson)</code> sang <code>\"ROLE_\" + role</code> (không gắn lặp nếu đã có <code>ROLE_</code>) trong một <code>TreeSet</code>. Trả <code>200</code>, <code>\"OK\"</code>, <code>sub</code>, tập quyền.</li></ol></li><li><code>authorize(VerifyResult auth, String requiredRole, String resourceOwner)</code>:<ol><li>Nếu <code>auth == null || auth.httpStatus() != 200</code> ⇒ trả <code>401</code>.</li><li>Nếu <code>requiredRole</code> khác null và không rỗng/chỉ gồm khoảng trắng (<code>!isBlank()</code>), đòi có <code>\"ROLE_\" + requiredRole</code> (không gắn lặp) trong <code>auth.authorities()</code>; thiếu thì trả <code>403</code>.</li><li>Nếu <code>resourceOwner</code> khác null và không rỗng/chỉ gồm khoảng trắng (<code>!isBlank()</code>), chỉ cho qua nếu có <code>\"ROLE_ADMIN\"</code> hoặc <code>resourceOwner.equals(auth.subject())</code>; ngược lại trả <code>403</code>.</li><li>Đạt hết thì trả <code>200</code>.</li></ol></li></ul>",
   "cho": "import java.nio.charset.StandardCharsets;\nimport java.security.MessageDigest;\nimport java.util.*;\nimport java.util.regex.Matcher;\nimport java.util.regex.Pattern;\nimport javax.crypto.Mac;\nimport javax.crypto.spec.SecretKeySpec;\n\npublic class PT2B {\n    record VerifyResult(int httpStatus, String error, String subject, Set<String> authorities) {}\n\n    static String buildPayload(String iss, String sub, long iat, long exp, List<String> roles) {\n        StringBuilder sb = new StringBuilder();\n        sb.append(\"{\\\"iss\\\":\\\"\").append(iss).append(\"\\\",\\\"sub\\\":\\\"\").append(sub)\n          .append(\"\\\",\\\"iat\\\":\").append(iat).append(\",\\\"exp\\\":\").append(exp).append(\",\\\"roles\\\":[\");\n        for (int i = 0; i < roles.size(); i++) {\n            if (i > 0) sb.append(',');\n            sb.append('\"').append(roles.get(i)).append('\"');\n        }\n        sb.append(\"]}\");\n        return sb.toString();\n    }\n\n    static Map<String, String> parseFlatJson(String json) {\n        Map<String, String> map = new LinkedHashMap<>();\n        Matcher m = Pattern.compile(\"\\\"([^\\\"]+)\\\"\\\\s*:\\\\s*(?:\\\"([^\\\"]*)\\\"|(-?\\\\d+))\").matcher(json);\n        while (m.find()) {\n            map.put(m.group(1), m.group(2) != null ? m.group(2) : m.group(3));\n        }\n        return map;\n    }\n\n    static List<String> parseRoles(String json) {\n        Matcher arr = Pattern.compile(\"\\\"roles\\\"\\\\s*:\\\\s*\\\\[([^\\\\]]*)\\\\]\").matcher(json);\n        if (!arr.find()) return List.of();\n        List<String> out = new ArrayList<>();\n        Matcher item = Pattern.compile(\"\\\"([^\\\"]*)\\\"\").matcher(arr.group(1));\n        while (item.find()) out.add(item.group(1));\n        return out;\n    }",
   "viet": "    static String signHs256(String subject, List<String> roles, String issuer, long iatEpochSec, long ttlSec, String secret) {\n        // write your solution here\n        return \"e30.e30.sig\";\n    }\n\n    static VerifyResult verifyHs256(String token, String secret, String expectedIssuer, long nowEpochSec, long clockSkewSec) {\n        // write your solution here\n        return new VerifyResult(501, \"not_implemented\", null, Set.of());\n    }\n\n    static int authorize(VerifyResult auth, String requiredRole, String resourceOwner) {\n        // write your solution here\n        return 501;\n    }",
   "chay": "    static String fmt(VerifyResult r) {\n        return r.httpStatus() + \" \" + r.error() + \" sub=\" + r.subject() + \" auth=\" + r.authorities();\n    }\n\n    public static void main(String[] args) throws Exception {\n        String secret = \"labflow-test-secret-key-at-least-32-bytes!\";\n        String otherSecret = \"another-different-secret-key-32-bytes-long!\";\n        long t0 = 1_800_000_000L;\n\n        // 1. Short secret rejected\n        try {\n            signHs256(\"lan\", List.of(\"STUDENT\"), \"labflow\", t0, 900, \"too-short-16byte\");\n            System.out.println(\"01: UNEXPECTED_OK\");\n        } catch (IllegalArgumentException e) {\n            System.out.println(\"01: REJECTED_SHORT_SECRET\");\n        }\n\n        // 2. Valid student & admin tokens\n        String lanTok = signHs256(\"lan\", List.of(\"STUDENT\"), \"labflow\", t0, 900, secret);\n        String admTok = signHs256(\"admin\", List.of(\"ADMIN\", \"STUDENT\"), \"labflow\", t0, 900, secret);\n        System.out.println(\"02: parts=\" + lanTok.split(\"\\\\.\", -1).length + \" noPad=\" + (!lanTok.contains(\"=\")));\n        VerifyResult lanV = verifyHs256(lanTok, secret, \"labflow\", t0 + 100, 60);\n        VerifyResult admV = verifyHs256(admTok, secret, \"labflow\", t0 + 100, 60);\n        System.out.println(\"03: \" + fmt(lanV));\n        System.out.println(\"04: \" + fmt(admV));\n\n        // 3. Expiration boundary with clock skew (exp = t0 + 900, skew = 60)\n        System.out.println(\"05: \" + fmt(verifyHs256(lanTok, secret, \"labflow\", t0 + 960, 60)));\n        System.out.println(\"06: \" + fmt(verifyHs256(lanTok, secret, \"labflow\", t0 + 961, 60)));\n        System.out.println(\"07: \" + fmt(verifyHs256(lanTok, secret, \"labflow\", t0 + 901, 0)));\n\n        // 4. Tampered payload (STUDENT -> ADMIN with original signature)\n        String[] p = lanTok.split(\"\\\\.\", -1);\n        String rawPay = new String(Base64.getUrlDecoder().decode(p[1]), StandardCharsets.UTF_8);\n        String fakePay = Base64.getUrlEncoder().withoutPadding()\n                .encodeToString(rawPay.replace(\"STUDENT\", \"ADMIN\").getBytes(StandardCharsets.UTF_8));\n        System.out.println(\"08: \" + fmt(verifyHs256(p[0] + \".\" + fakePay + \".\" + p[2], secret, \"labflow\", t0 + 10, 60)));\n\n        // 5. alg=none attack & alg=RS256 confusion attack (valid HMAC under secret)\n        String noneH = Base64.getUrlEncoder().withoutPadding().encodeToString(\"{\\\"alg\\\":\\\"none\\\"}\".getBytes(StandardCharsets.UTF_8));\n        System.out.println(\"09: \" + fmt(verifyHs256(noneH + \".\" + fakePay + \".\", secret, \"labflow\", t0 + 10, 60)));\n\n        String rsH = Base64.getUrlEncoder().withoutPadding().encodeToString(\"{\\\"alg\\\":\\\"RS256\\\"}\".getBytes(StandardCharsets.UTF_8));\n        Mac mac = Mac.getInstance(\"HmacSHA256\");\n        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), \"HmacSHA256\"));\n        String rsSig = Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal((rsH + \".\" + p[1]).getBytes(StandardCharsets.UTF_8)));\n        System.out.println(\"10: \" + fmt(verifyHs256(rsH + \".\" + p[1] + \".\" + rsSig, secret, \"labflow\", t0 + 10, 60)));\n\n        // 6. Wrong secret, wrong issuer, malformed\n        System.out.println(\"11: \" + fmt(verifyHs256(lanTok, otherSecret, \"labflow\", t0 + 10, 60)));\n        String otherIss = signHs256(\"lan\", List.of(\"STUDENT\"), \"other-app\", t0, 900, secret);\n        System.out.println(\"12: \" + fmt(verifyHs256(otherIss, secret, \"labflow\", t0 + 10, 60)));\n        System.out.println(\"13: \" + fmt(verifyHs256(\"not-a-jwt\", secret, \"labflow\", t0 + 10, 60)));\n\n        // 7. Authorization gate (role + IDOR)\n        VerifyResult failed = verifyHs256(\"bad.tok.en\", secret, \"labflow\", t0, 60);\n        System.out.println(\"14: unauth=\" + authorize(failed, \"STUDENT\", null)\n            + \" stuAdmin=\" + authorize(lanV, \"ADMIN\", null)\n            + \" admAdmin=\" + authorize(admV, \"ADMIN\", null));\n        System.out.println(\"15: ownSelf=\" + authorize(lanV, null, \"lan\")\n            + \" ownOther=\" + authorize(lanV, null, \"binh\")\n            + \" admOther=\" + authorize(admV, null, \"binh\"));\n    }\n}",
   "giai": "    private static byte[] hmacSha256(String data, String secret) {\n        try {\n            Mac mac = Mac.getInstance(\"HmacSHA256\");\n            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), \"HmacSHA256\"));\n            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));\n        } catch (Exception e) {\n            throw new IllegalStateException(e);\n        }\n    }\n\n    static String signHs256(String subject, List<String> roles, String issuer, long iatEpochSec, long ttlSec, String secret) {\n        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {\n            throw new IllegalArgumentException(\"secret too short\");\n        }\n        Base64.Encoder enc = Base64.getUrlEncoder().withoutPadding();\n        String hB64 = enc.encodeToString(\"{\\\"alg\\\":\\\"HS256\\\"}\".getBytes(StandardCharsets.UTF_8));\n        String pB64 = enc.encodeToString(buildPayload(issuer, subject, iatEpochSec, iatEpochSec + ttlSec, roles).getBytes(StandardCharsets.UTF_8));\n        String input = hB64 + \".\" + pB64;\n        String sigB64 = enc.encodeToString(hmacSha256(input, secret));\n        return input + \".\" + sigB64;\n    }\n\n    static VerifyResult verifyHs256(String token, String secret, String expectedIssuer, long nowEpochSec, long clockSkewSec) {\n        if (token == null || token.isBlank()) return new VerifyResult(401, \"malformed\", null, Set.of());\n        String[] parts = token.split(\"\\\\.\", -1);\n        if (parts.length != 3 || parts[0].isEmpty() || parts[1].isEmpty()) {\n            return new VerifyResult(401, \"malformed\", null, Set.of());\n        }\n        Base64.Decoder dec = Base64.getUrlDecoder();\n        String headerJson;\n        try {\n            headerJson = new String(dec.decode(parts[0]), StandardCharsets.UTF_8);\n        } catch (IllegalArgumentException e) {\n            return new VerifyResult(401, \"malformed\", null, Set.of());\n        }\n        String alg = parseFlatJson(headerJson).get(\"alg\");\n        if (alg == null) return new VerifyResult(401, \"malformed\", null, Set.of());\n        if (!\"HS256\".equals(alg)) return new VerifyResult(401, \"unsupported_alg\", null, Set.of());\n\n        if (parts[2].isEmpty()) return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        byte[] actualSig;\n        try {\n            actualSig = dec.decode(parts[2]);\n        } catch (IllegalArgumentException e) {\n            return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        }\n        byte[] expectedSig = hmacSha256(parts[0] + \".\" + parts[1], secret);\n        if (!MessageDigest.isEqual(expectedSig, actualSig)) {\n            return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        }\n\n        String payloadJson;\n        try {\n            payloadJson = new String(dec.decode(parts[1]), StandardCharsets.UTF_8);\n        } catch (IllegalArgumentException e) {\n            return new VerifyResult(401, \"malformed\", null, Set.of());\n        }\n        Map<String, String> claims = parseFlatJson(payloadJson);\n        if (!expectedIssuer.equals(claims.get(\"iss\"))) {\n            return new VerifyResult(401, \"invalid_issuer\", null, Set.of());\n        }\n        long exp;\n        try {\n            String expStr = claims.get(\"exp\");\n            if (expStr == null) return new VerifyResult(401, \"malformed\", null, Set.of());\n            exp = Long.parseLong(expStr);\n        } catch (NumberFormatException e) {\n            return new VerifyResult(401, \"malformed\", null, Set.of());\n        }\n        if (nowEpochSec > exp + clockSkewSec) {\n            return new VerifyResult(401, \"expired\", null, Set.of());\n        }\n        String sub = claims.get(\"sub\");\n        if (sub == null || sub.isBlank()) return new VerifyResult(401, \"malformed\", null, Set.of());\n\n        Set<String> auths = new TreeSet<>();\n        for (String role : parseRoles(payloadJson)) {\n            if (!role.isBlank()) {\n                auths.add(role.startsWith(\"ROLE_\") ? role : \"ROLE_\" + role);\n            }\n        }\n        return new VerifyResult(200, \"OK\", sub, Collections.unmodifiableSet(auths));\n    }\n\n    static int authorize(VerifyResult auth, String requiredRole, String resourceOwner) {\n        if (auth == null || auth.httpStatus() != 200) return 401;\n        if (requiredRole != null && !requiredRole.isBlank()) {\n            String needed = requiredRole.startsWith(\"ROLE_\") ? requiredRole : \"ROLE_\" + requiredRole;\n            if (!auth.authorities().contains(needed)) return 403;\n        }\n        if (resourceOwner != null && !resourceOwner.isBlank()) {\n            if (!auth.authorities().contains(\"ROLE_ADMIN\") && !resourceOwner.equals(auth.subject())) return 403;\n        }\n        return 200;\n    }",
   "rubric": [
    [
     "sign-hs256",
     "Enforces 256-bit minimum secret length and signs Base64URL header.payload with HmacSHA256",
     "Kiểm độ dài bí mật tối thiểu 256 bit và ký Base64URL header.payload bằng HmacSHA256",
     1
    ],
    [
     "alg-and-sig",
     "Rejects non-HS256 algorithms (none/RS256) and verifies signature in constant time",
     "Từ chối thuật toán khác HS256 (none/RS256) và so chữ ký theo thời gian hằng",
     1
    ],
    [
     "claims-and-roles",
     "Validates issuer, exp with clock skew, and converts roles to ROLE_ authorities",
     "Kiểm đúng issuer, exp kèm độ lệch đồng hồ và đổi roles thành quyền ROLE_",
     1
    ],
    [
     "authz-gate",
     "Enforces 401/403 for unauthenticated callers, missing role, and non-owner access",
     "Trả đúng 401/403 cho chưa xác thực, thiếu vai trò và truy cập tài nguyên người khác",
     1
    ]
   ],
   "sai": [
    [
     "skip-short-secret",
     "if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {\n            throw new IllegalArgumentException(\"secret too short\");\n        }",
     "/* skipped key length check */"
    ],
    [
     "skip-alg-check",
     "if (!\"HS256\".equals(alg)) return new VerifyResult(401, \"unsupported_alg\", null, Set.of());",
     "/* accepted any alg */"
    ],
    [
     "ignore-clock-skew",
     "if (nowEpochSec > exp + clockSkewSec) {",
     "if (nowEpochSec > exp) {"
    ],
    [
     "skip-issuer-check",
     "if (!expectedIssuer.equals(claims.get(\"iss\"))) {\n            return new VerifyResult(401, \"invalid_issuer\", null, Set.of());\n        }",
     "/* skipped issuer check */"
    ],
    [
     "missing-role-prefix",
     "auths.add(role.startsWith(\"ROLE_\") ? role : \"ROLE_\" + role);",
     "auths.add(role);"
    ],
    [
     "skip-owner-check",
     "if (!auth.authorities().contains(\"ROLE_ADMIN\") && !resourceOwner.equals(auth.subject())) return 403;",
     "/* IDOR: skipped owner check */"
    ]
   ],
   "dung": [
    [
     "compare-b64url-sig",
     "        byte[] actualSig;\n        try {\n            actualSig = dec.decode(parts[2]);\n        } catch (IllegalArgumentException e) {\n            return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        }\n        byte[] expectedSig = hmacSha256(parts[0] + \".\" + parts[1], secret);\n        if (!MessageDigest.isEqual(expectedSig, actualSig)) {\n            return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        }",
     "        String expectedB64 = Base64.getUrlEncoder().withoutPadding()\n                .encodeToString(hmacSha256(parts[0] + \".\" + parts[1], secret));\n        if (!MessageDigest.isEqual(expectedB64.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))) {\n            return new VerifyResult(401, \"invalid_signature\", null, Set.of());\n        }"
    ]
   ],
   "ket_qua": "01: REJECTED_SHORT_SECRET\n02: parts=3 noPad=true\n03: 200 OK sub=lan auth=[ROLE_STUDENT]\n04: 200 OK sub=admin auth=[ROLE_ADMIN, ROLE_STUDENT]\n05: 200 OK sub=lan auth=[ROLE_STUDENT]\n06: 401 expired sub=null auth=[]\n07: 401 expired sub=null auth=[]\n08: 401 invalid_signature sub=null auth=[]\n09: 401 unsupported_alg sub=null auth=[]\n10: 401 unsupported_alg sub=null auth=[]\n11: 401 invalid_signature sub=null auth=[]\n12: 401 invalid_issuer sub=null auth=[]\n13: 401 malformed sub=null auth=[]\n14: unauth=401 stuAdmin=403 admAdmin=200\n15: ownSelf=200 ownOther=403 admOther=200"
  }
 ]
});
