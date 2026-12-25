/**
 * Spring Boot: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 13 tới 21), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/SPRING-BOOT-PT3.mjs --apply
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
 "thuTu": 3,
 "ma": "PT3",
 "tu": 13,
 "den": 21,
 "tenEn": "Production Spring Boot: Caching, Async, Observability, Performance, Delivery, Views, MongoDB & SPA",
 "tenVi": "Spring Boot thực chiến: Cache, việc nền, quan sát, hiệu năng, Docker/CI, Thymeleaf, MongoDB & SPA",
 "moTaEn": "Assesses practical Spring Boot 4 and Java 21 skills across Redis caching, background work and outbox messaging, Actuator/Micrometer/tracing, HikariCP and virtual threads, Docker/CI hardening, modular monolith design, Thymeleaf views, MongoDB, and React SPA integration. Combines scenario-based multiple-choice debugging with two pure Java 21 coding tasks simulating bounded caching and outbox delivery.",
 "moTaVi": "Đánh giá kỹ năng Spring Boot 4 và Java 21 thực chiến từ cache Redis, việc nền và outbox, quan sát hệ thống (Actuator, Micrometer, tracing), tối ưu HikariCP và virtual thread, Docker/CI, thiết kế modular monolith, trang Thymeleaf, MongoDB tới ghép nối React SPA. Gồm các câu trắc nghiệm tình huống xử lý sự cố và hai bài lập trình Java 21 thuần mô phỏng cache có hạn và cơ chế phát tin outbox.",
 "cau": [
  {
   "ch": 13,
   "nguon": "sb-13-1-cache-abstraction",
   "en": "A catalog service backed by Redis (using a shared <code>GenericJacksonJsonRedisSerializer</code> with default typing enabled) caches lab lookups with <code>@Cacheable(cacheNames = \"lab\", key = \"#code\")</code> returning <code>Optional&lt;LabInfo&gt;</code>; the <code>GET /api/v1/labs/{code}</code> controller unwraps the <code>Optional</code> to return a <code>LabInfo</code> response. Another developer adds a helper in a different service to reuse that cache:<pre><code>@Cacheable(cacheNames = \"lab\", key = \"#code\")\npublic Integer capacityOf(String code) {\n    return db.queryForObject(\"select capacity from labs where code = ?\", Integer.class, code);\n}</code></pre>For a cold code <code>HW-04</code>, <code>capacityOf(\"HW-04\")</code> runs first, and then a user calls <code>GET /api/v1/labs/HW-04</code>. What happens?",
   "vi": "Service danh mục dùng Redis với <code>GenericJacksonJsonRedisSerializer</code> chung (đã bật ghi kiểu) đang cache tra cứu phòng bằng <code>@Cacheable(cacheNames = \"lab\", key = \"#code\")</code> trả về <code>Optional&lt;LabInfo&gt;</code>; controller <code>GET /api/v1/labs/{code}</code> bóc <code>Optional</code> đó để trả về <code>LabInfo</code>. Một đồng đội thêm hàm phụ ở service khác và dùng chung tên cache đó:<pre><code>@Cacheable(cacheNames = \"lab\", key = \"#code\")\npublic Integer capacityOf(String code) {\n    return db.queryForObject(\"select capacity from labs where code = ?\", Integer.class, code);\n}</code></pre>Với mã <code>HW-04</code> chưa có trong cache, <code>capacityOf(\"HW-04\")</code> chạy trước rồi người dùng gọi <code>GET /api/v1/labs/HW-04</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>GET /api/v1/labs/HW-04</code> fails with <code>ClassCastException</code> (HTTP 500) until the entry expires or is evicted, because an <code>Integer</code> sits under the same key.",
     "<code>GET /api/v1/labs/HW-04</code> ném <code>ClassCastException</code> (HTTP 500) cho tới khi khoá hết hạn hoặc bị xoá, vì đang có một <code>Integer</code> nằm ở đúng khoá đó."
    ],
    [
     "Both calls succeed because Spring automatically appends the method signature and return type to every Redis cache key when <code>key = \"#code\"</code> is specified.",
     "Cả hai lời gọi đều chạy đúng vì Spring tự ghép tên phương thức và kiểu trả về vào mỗi khoá Redis ngay cả khi đã khai báo tường minh <code>key = \"#code\"</code>."
    ],
    [
     "Spring detects that the cached JSON value is not a <code>LabInfo</code>, silently discards the mismatched entry, queries PostgreSQL, and overwrites the key cleanly.",
     "Spring phát hiện giá trị JSON trong cache không phải <code>LabInfo</code> nên tự bỏ qua mục lệch kiểu, gọi lại PostgreSQL rồi ghi đè khoá đó mà không báo lỗi."
    ],
    [
     "The application refuses to start because <code>@EnableCaching</code> validates that every <code>@Cacheable</code> method sharing a cache name declares the same return type.",
     "Ứng dụng không khởi động được vì <code>@EnableCaching</code> kiểm tra lúc khởi động và cấm hai phương thức <code>@Cacheable</code> chung tên cache trả hai kiểu khác nhau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Spring Cache stores values as untyped objects keyed only by cache name plus the evaluated key, so both methods collide on the <code>lab</code> cache entry for <code>HW-04</code>. With a shared <code>GenericJacksonJsonRedisSerializer</code>, <code>capacityOf</code> stores JSON <code>20</code> which deserializes as an <code>Integer</code>; Spring wraps it in <code>Optional</code> and unwrapping it as <code>LabInfo</code> triggers a runtime <code>ClassCastException</code> (whereas a fixed-type <code>JacksonJsonRedisSerializer&lt;&gt;(LabInfo.class)</code> would fail with <code>SerializationException</code>). Always give each value type its own cache name.",
   "gtVi": "Spring Cache lưu giá trị như <code>Object</code> theo đúng tên cache cộng khoá, nên hai hàm đụng nhau tại mục <code>HW-04</code> của cache <code>lab</code>. Với <code>GenericJacksonJsonRedisSerializer</code> dùng chung, <code>capacityOf</code> lưu JSON <code>20</code> và giải mã ra <code>Integer</code>; Spring bọc nó vào <code>Optional</code> nên khi controller bóc ra kiểu <code>LabInfo</code> sẽ ném <code>ClassCastException</code> (còn nếu dùng <code>JacksonJsonRedisSerializer&lt;&gt;(LabInfo.class)</code> cố định kiểu thì sẽ lỗi <code>SerializationException</code>). Quy tắc là mỗi kiểu giá trị dùng một tên cache riêng."
  },
  {
   "ch": 13,
   "nguon": "sb-13-2-redis-cache",
   "en": "To replace Java serialization in Redis, a team configures <code>new GenericJacksonJsonRedisSerializer(JsonMapper.builder().build())</code> with no type metadata enabled. The first call to a <code>@Cacheable</code> method returning <code>LabInfo</code> succeeds and writes readable JSON to Redis. What happens on the second call, and what is the safe fix?",
   "vi": "Để thay tuần tự hoá JDK trong Redis, nhóm cấu hình <code>new GenericJacksonJsonRedisSerializer(JsonMapper.builder().build())</code> mà không bật ghi kiểu. Lần gọi đầu tới hàm <code>@Cacheable</code> trả về <code>LabInfo</code> chạy ổn và lưu JSON đọc được trong Redis. Chuyện gì xảy ra ở lần gọi thứ hai, và sửa thế nào cho an toàn?",
   "pa": [
    [
     "It deserializes into a <code>LinkedHashMap</code> and throws <code>ClassCastException</code>; fix with <code>JacksonJsonRedisSerializer&lt;&gt;(LabInfo.class)</code> or an allow-listed type validator.",
     "Nó giải mã ra <code>LinkedHashMap</code> rồi ném <code>ClassCastException</code>; sửa bằng <code>JacksonJsonRedisSerializer&lt;&gt;(LabInfo.class)</code> hoặc danh sách kiểu cho phép."
    ],
    [
     "It deserializes into a <code>LinkedHashMap</code> and throws <code>ClassCastException</code>; fix it by calling <code>enableUnsafeDefaultTyping()</code> so Jackson can instantiate any class on the classpath.",
     "Nó giải mã ra <code>LinkedHashMap</code> rồi ném <code>ClassCastException</code>; sửa bằng cách gọi <code>enableUnsafeDefaultTyping()</code> để Jackson tự dựng lại được mọi lớp có trên classpath."
    ],
    [
     "It returns the cached <code>LabInfo</code> cleanly because Spring passes the annotated method's return type into <code>GenericJacksonJsonRedisSerializer</code> on every cache hit.",
     "Nó trả về đúng <code>LabInfo</code> đã cache vì Spring tự truyền kiểu trả về của phương thức gắn <code>@Cacheable</code> vào <code>GenericJacksonJsonRedisSerializer</code> ở mỗi lần trúng cache."
    ],
    [
     "It fails on the first write with <code>SerializationException</code> because Jackson JSON serializers refuse to serialize Java <code>record</code> types unless they implement <code>Serializable</code>.",
     "Nó hỏng ngay ở lần ghi đầu với <code>SerializationException</code> vì bộ tuần tự hoá JSON của Jackson từ chối ghi <code>record</code> Java nếu không khai báo <code>Serializable</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without type information, <code>GenericJacksonJsonRedisSerializer</code> only knows to read a generic object, producing a <code>LinkedHashMap</code> that fails when cast to <code>LabInfo</code>. Calling <code>enableUnsafeDefaultTyping()</code> is dangerous because anyone able to write to Redis can inject arbitrary gadget classes; use a fixed-type serializer per cache or a <code>BasicPolymorphicTypeValidator</code> allow-list.",
   "gtVi": "Không có thông tin kiểu, <code>GenericJacksonJsonRedisSerializer</code> chỉ đọc ra <code>LinkedHashMap</code> nên ép sang <code>LabInfo</code> sẽ ném <code>ClassCastException</code>. Dùng <code>enableUnsafeDefaultTyping()</code> là bẫy bảo mật vì ai ghi được vào Redis có thể dựng lớp tuỳ ý; hãy dùng serializer cố định kiểu cho từng cache hoặc <code>BasicPolymorphicTypeValidator</code> chỉ cho phép package của ứng dụng."
  },
  {
   "ch": 13,
   "nguon": "sb-13-3-cache-invalidation",
   "en": "<code>RedisCacheManagerBuilder.transactionAware()</code> is already enabled. Request A misses cache on <code>NET-02</code>, reads <code>ACTIVE</code> from PostgreSQL, then stalls for 1.5 s before writing to Redis. Meanwhile Request B commits <code>MAINTENANCE</code> and evicts <code>NET-02</code>. Request A resumes and writes <code>ACTIVE</code> into Redis for the next 10 minutes. Which approach genuinely limits this stale-cache bug?",
   "vi": "Đã bật <code>RedisCacheManagerBuilder.transactionAware()</code>. Request A trượt cache cho <code>NET-02</code>, đọc thấy <code>ACTIVE</code> từ PostgreSQL rồi khựng 1,5 giây trước khi ghi Redis. Trong lúc đó Request B commit trạng thái <code>MAINTENANCE</code> và xoá khoá <code>NET-02</code>. Request A chạy tiếp và ghi đè <code>ACTIVE</code> vào Redis suốt 10 phút. Cách nào thật sự thu hẹp lỗi dữ liệu cũ này?",
   "pa": [
    [
     "Combine a short, acceptable TTL with a delayed second eviction after commit—or store versioned values/leases so older reads cannot overwrite newer state.",
     "Dùng TTL đủ ngắn kết hợp xoá cache lần hai có trễ sau commit, hoặc lưu kèm số phiên bản/lease để bản đọc cũ không ghi đè được bản mới hơn."
    ],
    [
     "Replace <code>@CacheEvict</code> with <code>@CachePut</code> on Request B so the new <code>MAINTENANCE</code> value is written right after commit and blocks Request A's stale write.",
     "Thay <code>@CacheEvict</code> bằng <code>@CachePut</code> ở Request B để ghi ngay giá trị <code>MAINTENANCE</code> mới sau commit, qua đó chặn bản ghi cũ của Request A."
    ],
    [
     "Mark Request A's method <code>@Transactional(isolation = SERIALIZABLE)</code> so PostgreSQL prevents Request A from writing outdated data into Redis.",
     "Gắn <code>@Transactional(isolation = SERIALIZABLE)</code> cho hàm của Request A để PostgreSQL chặn Request A ghi dữ liệu đã cũ ngược trở lại vào Redis."
    ],
    [
     "Enable <code>sync = true</code> on Request A's <code>@Cacheable</code> annotation so Redis automatically rejects any cache write that started before an eviction.",
     "Bật <code>sync = true</code> trên <code>@Cacheable</code> của Request A để Redis tự động từ chối mọi lệnh ghi cache được khởi phát trước một lệnh xoá khoá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because Request A's write to Redis happens after Request B has already committed and evicted, a bounded TTL caps exposure, delayed double-delete cleans up the stale write shortly afterward, and version/lease checks reject stale overwrites. Switching Request B to <code>@CachePut</code> does not help because Request A's delayed write still lands afterward and overwrites the fresh value.",
   "gtVi": "Vì lệnh ghi Redis của Request A diễn ra sau khi Request B đã commit và xoá khoá, ta cần TTL ngắn làm trần, xoá lần hai có trễ để dọn bản cũ, hoặc kiểm tra phiên bản/lease. Đổi sang <code>@CachePut</code> không sửa được vì lần ghi chậm của Request A vẫn tới sau và ghi đè giá trị mới bằng giá trị cũ."
  },
  {
   "ch": 14,
   "nguon": "sb-14-1-async",
   "en": "A Spring Boot service configures its async task executor with:<pre><code>spring.task.execution.pool.core-size=4\nspring.task.execution.pool.max-size=8\nspring.task.execution.pool.queue-capacity=20</code></pre>A burst submits 100 independent 1-second <code>@Async</code> tasks at the exact same instant. What happens immediately upon submission?",
   "vi": "Một ứng dụng Spring Boot cấu hình executor cho <code>@Async</code> như sau:<pre><code>spring.task.execution.pool.core-size=4\nspring.task.execution.pool.max-size=8\nspring.task.execution.pool.queue-capacity=20</code></pre>Một đợt tải gửi 100 tác vụ <code>@Async</code> độc lập (mỗi việc mất 1 giây) trong cùng một khoảnh khắc. Chuyện gì xảy ra ngay lúc gửi?",
   "pa": [
    [
     "28 tasks are accepted (4 core threads, 20 queued, then 4 extra threads up to max 8), and the remaining 72 calls throw <code>TaskRejectedException</code>.",
     "28 việc được nhận (4 luồng lõi, 20 vào hàng đợi, rồi tạo thêm 4 luồng tới trần 8), còn 72 lời gọi sau ném <code>TaskRejectedException</code>."
    ],
    [
     "24 tasks are accepted (4 core threads plus 20 queued) and 76 are rejected, because <code>ThreadPoolExecutor</code> ignores <code>max-size</code> whenever a bounded queue is configured.",
     "24 việc được nhận (4 luồng lõi cộng 20 trong hàng đợi) và 76 việc bị từ chối, vì <code>ThreadPoolExecutor</code> bỏ qua <code>max-size</code> khi hàng đợi có giới hạn."
    ],
    [
     "All 100 tasks are accepted and finish in about 13 seconds across 8 worker threads, because extra tasks wait on the calling thread until queue space opens.",
     "Cả 100 việc đều được nhận và chạy xong trong khoảng 13 giây trên 8 luồng, vì các việc vượt quá sẽ chờ trên luồng gọi tới khi hàng đợi trống."
    ],
    [
     "8 tasks start immediately on 8 threads, 20 enter the queue, and the remaining 72 are silently dropped without notifying the caller or throwing an exception.",
     "8 việc chạy ngay trên 8 luồng, 20 việc vào hàng đợi, còn 72 việc sau bị bỏ qua lặng lẽ mà không báo cho nơi gọi hay ném ngoại lệ nào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Java's <code>ThreadPoolExecutor</code> fills core threads (4), then fills the queue (20), and only then spawns extra threads up to <code>max-size</code> (4 more, totaling 8 active + 20 queued = 28 accepted), rejecting the remaining 72 with <code>TaskRejectedException</code> under the default abort policy. It does not silently drop tasks or block the caller unless you explicitly configure a different rejection policy.",
   "gtVi": "<code>ThreadPoolExecutor</code> của Java lấp đầy 4 luồng lõi, rồi lấp đầy 20 chỗ hàng đợi, sau đó mới tạo thêm 4 luồng lên trần 8 (tổng 8 đang chạy + 20 đang chờ = 28 việc nhận), và 72 việc còn lại ném <code>TaskRejectedException</code> theo chính sách mặc định. Nó không âm thầm bỏ việc hay tự chặn luồng gọi trừ khi bạn đổi chính sách từ chối."
  },
  {
   "ch": 14,
   "nguon": "sb-14-3-application-event",
   "en": "Inside a <code>@Transactional</code> method, a service inserts a booking row, calls <code>events.publishEvent(new BookingCreated(id))</code>, and then runs 300 ms of extra checks that may throw a <code>RuntimeException</code>. The listener is written as:<pre><code>@Async\n@EventListener\npublic void onCreated(BookingCreated e) {\n    Booking b = repo.findById(e.id()).orElseThrow();\n    mailer.sendConfirmation(b);\n}</code></pre>What production bug does this cause?",
   "vi": "Trong một phương thức <code>@Transactional</code>, service chèn một lượt đặt, gọi <code>events.publishEvent(new BookingCreated(id))</code>, rồi chạy thêm 300 ms kiểm tra có thể ném <code>RuntimeException</code>. Listener được viết như sau:<pre><code>@Async\n@EventListener\npublic void onCreated(BookingCreated e) {\n    Booking b = repo.findById(e.id()).orElseThrow();\n    mailer.sendConfirmation(b);\n}</code></pre>Cách viết này gây lỗi gì ở production?",
   "pa": [
    [
     "The listener runs before commit on a worker thread, so <code>findById</code> can miss the row and it still fires on rollback.",
     "Listener chạy trên luồng nền trước khi commit, nên <code>findById</code> dễ không thấy dòng và vẫn chạy cả khi rollback."
    ],
    [
     "Spring refuses to start with <code>IllegalStateException</code> because <code>@Async</code> cannot pair with <code>@EventListener</code>.",
     "Spring từ chối khởi động với <code>IllegalStateException</code> vì <code>@Async</code> không đi chung được với <code>@EventListener</code>."
    ],
    [
     "The HTTP request still blocks during email sending because <code>publishEvent</code> waits for every listener to finish.",
     "Request HTTP vẫn bị chặn suốt lúc gửi email vì <code>publishEvent</code> luôn chờ mọi listener chạy xong."
    ],
    [
     "The worker thread reuses the caller's open JDBC connection, causing PostgreSQL to throw a concurrent transaction error when both threads query at once.",
     "Luồng nền dùng lại kết nối JDBC đang mở của luồng request, khiến PostgreSQL ném lỗi xung đột giao dịch khi hai luồng truy vấn cùng lúc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A plain <code>@EventListener</code> is triggered immediately inside <code>publishEvent</code>, so adding <code>@Async</code> dispatches it to another thread while the caller's transaction is still uncommitted; PostgreSQL hides uncommitted rows from other transactions and a later rollback will not cancel the already-dispatched listener. Use <code>@TransactionalEventListener</code> (or <code>@ApplicationModuleListener</code>) so it runs only after commit.",
   "gtVi": "<code>@EventListener</code> thường được kích hoạt ngay trong <code>publishEvent</code>, nên thêm <code>@Async</code> sẽ đẩy nó sang luồng khác khi giao dịch gốc chưa commit; kết nối khác của PostgreSQL không thấy dòng chưa commit và rollback về sau cũng không rút lại được việc đã gửi. Cần dùng <code>@TransactionalEventListener</code> (hoặc <code>@ApplicationModuleListener</code>) để chỉ chạy sau commit."
  },
  {
   "ch": 14,
   "nguon": "sb-14-5-rabbitmq",
   "en": "A RabbitMQ queue already holds a backlog of 100 messages, each taking 100 ms to process. The team starts a Spring Boot instance configured with <code>spring.rabbitmq.listener.simple.concurrency=5</code> while leaving <code>prefetch</code> at Spring AMQP's default (250). The backlog still takes ~10 seconds instead of ~2 seconds. Why, and what fixes it?",
   "vi": "Một hàng đợi RabbitMQ đang tồn sẵn 100 tin nhắn, mỗi tin xử lý mất 100 ms. Nhóm bật một instance Spring Boot với <code>spring.rabbitmq.listener.simple.concurrency=5</code> và để nguyên <code>prefetch</code> mặc định của Spring AMQP (250). Cả 100 tin vẫn mất ~10 giây thay vì ~2 giây. Vì sao, và sửa thế nào?",
   "pa": [
    [
     "The first consumer grabs all 100 unacked messages up to prefetch 250, starving the other four; lower <code>prefetch</code> (e.g., 1–10).",
     "Consumer đầu tiên ôm hết cả 100 tin chưa ack theo prefetch 250 khiến bốn consumer kia rảnh; cần hạ <code>prefetch</code> (như 1–10)."
    ],
    [
     "Spring AMQP uses one thread per queue; split the backlog across five queues bound to the same exchange.",
     "Spring AMQP chỉ dùng một luồng mỗi hàng; cần tách tồn đọng sang năm hàng riêng gắn chung exchange."
    ],
    [
     "RabbitMQ forces single-consumer mode under auto-ack; switch to manual ack so all five consumers pull in parallel.",
     "RabbitMQ ép chế độ một consumer khi bật auto-ack; đổi sang ack thủ công để cả năm consumer cùng kéo tin."
    ],
    [
     "With JSON conversion enabled, <code>JacksonJsonMessageConverter</code> synchronizes deserialization across all listener threads; create one converter bean per consumer.",
     "Khi bật chuyển đổi JSON, <code>JacksonJsonMessageConverter</code> đồng bộ hoá bước giải mã trên mọi luồng listener; cần tạo mỗi consumer một bean converter riêng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prefetch limits how many unacknowledged messages RabbitMQ pushes to a single consumer; with the default 250, the first consumer subscribed to a pre-filled 100-message queue receives all 100 messages immediately while the other four stay idle. Setting a small <code>prefetch</code> (such as 1 for slow work) distributes the backlog evenly across all five consumers, cutting total time from ~10 s to ~2 s.",
   "gtVi": "Prefetch giới hạn số tin chưa ack mà RabbitMQ đẩy cho mỗi consumer; với mức mặc định 250, consumer kết nối đầu tiên vào hàng đang có sẵn 100 tin sẽ ôm hết cả 100 tin trong khi bốn consumer còn lại không có việc. Đặt <code>prefetch</code> nhỏ (như 1 cho việc chậm) giúp chia đều tồn đọng cho cả năm consumer, giảm thời gian từ ~10 giây xuống ~2 giây."
  },
  {
   "ch": 15,
   "nguon": "sb-15-1-actuator",
   "en": "A team is hardening Spring Boot Actuator in production for a booking API where PostgreSQL is mandatory and Redis is an optional cache. Which TWO configurations follow production best practices? (Choose TWO)",
   "vi": "Một nhóm đang siết bảo mật Spring Boot Actuator cho API đặt phòng ở production, nơi PostgreSQL là bắt buộc còn Redis chỉ là cache tuỳ chọn. HAI cấu hình nào đúng chuẩn vận hành? (Chọn HAI)",
   "pa": [
    [
     "Run Actuator on a dedicated internal <code>management.server.port</code> unreachable from the public load balancer, and set <code>management.endpoints.web.exposure.include=health,info,prometheus</code>.",
     "Chạy Actuator trên <code>management.server.port</code> riêng chỉ mạng nội bộ tới được, và chỉ mở đúng <code>management.endpoints.web.exposure.include=health,info,prometheus</code>."
    ],
    [
     "Include <code>db</code> in the <code>readiness</code> health group while keeping external dependencies (<code>db</code>, <code>redis</code>) out of <code>liveness</code> so a database outage does not trigger a restart storm.",
     "Đưa <code>db</code> vào nhóm <code>readiness</code> nhưng giữ mọi phụ thuộc ngoài (<code>db</code>, <code>redis</code>) khỏi <code>liveness</code> để sự cố CSDL không gây bão khởi động lại."
    ],
    [
     "Expose <code>env</code> and <code>heapdump</code> publicly as long as <code>management.endpoint.env.show-values=never</code> is active, because masking prevents JWT secrets from leaking.",
     "Mở công khai <code>env</code> và <code>heapdump</code> miễn là đã giữ <code>management.endpoint.env.show-values=never</code>, vì việc che giá trị giúp khoá JWT không thể bị lộ."
    ],
    [
     "Point Kubernetes <code>livenessProbe</code> at <code>/actuator/health</code> and include <code>redis</code> in <code>readiness</code> so any Redis downtime immediately restarts all API pods.",
     "Trỏ <code>livenessProbe</code> của Kubernetes vào <code>/actuator/health</code> và thêm <code>redis</code> vào <code>readiness</code> để khi Redis sập thì mọi pod API tự khởi động lại ngay."
    ],
    [
     "Disable CSRF and configure <code>permitAll()</code> on <code>EndpointRequest.toAnyEndpoint()</code> in a high-priority security chain so ops tools never hit HTTP 403.",
     "Tắt CSRF và đặt <code>permitAll()</code> cho <code>EndpointRequest.toAnyEndpoint()</code> trong một chuỗi bảo mật ưu tiên cao để công cụ vận hành không bao giờ gặp 403."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Isolating Actuator on an internal management port with minimal exposure prevents leaking sensitive endpoints like <code>heapdump</code> (which dumps raw secrets from JVM memory even when <code>env</code> masks them), and keeping dependencies out of <code>liveness</code> avoids pointless restart loops when PostgreSQL or Redis fails. Opening <code>toAnyEndpoint()</code> with <code>permitAll()</code> and CSRF disabled lets anyone mutate log levels or download memory dumps.",
   "gtVi": "Tách Actuator sang cổng quản trị nội bộ và chỉ mở ba endpoint cần thiết giúp tránh lộ <code>heapdump</code> (chứa nguyên bí mật trong bộ nhớ JVM dù <code>env</code> đã che), còn giữ phụ thuộc ngoài khỏi <code>liveness</code> tránh bão khởi động lại khi CSDL hay Redis gặp sự cố. Mở <code>permitAll()</code> cho <code>toAnyEndpoint()</code> kèm tắt CSRF còn để người lạ đổi mức log hoặc tải bộ nhớ."
  },
  {
   "ch": 15,
   "nguon": "sb-15-2-micrometer-prometheus",
   "en": "An API handles both business errors (409 <code>SLOT_TAKEN</code>, 422 <code>QUOTA_EXCEEDED</code>) and unexpected exceptions (500 <code>INTERNAL</code>) inside a global <code>@RestControllerAdvice</code> returning <code>ProblemDetail</code>. On <code>/actuator/prometheus</code>, <code>http_server_requests_seconds_count</code> reports <code>exception=\"none\"</code> even after hundreds of 409s and 500s, so the team cannot graph errors by business cause. What is the right fix?",
   "vi": "Một API xử lý cả lỗi nghiệp vụ (409 <code>SLOT_TAKEN</code>, 422 <code>QUOTA_EXCEEDED</code>) lẫn lỗi không lường trước (500 <code>INTERNAL</code>) trong một <code>@RestControllerAdvice</code> chung trả <code>ProblemDetail</code>. Trên <code>/actuator/prometheus</code>, <code>http_server_requests_seconds_count</code> vẫn hiện <code>exception=\"none\"</code> sau hàng trăm lỗi 409 và 500, khiến nhóm không vẽ được biểu đồ theo nguyên nhân. Cách sửa đúng là gì?",
   "pa": [
    [
     "Increment a custom Micrometer counter in the advice tagged with bounded error <code>code</code> and HTTP <code>status</code>.",
     "Tăng một counter Micrometer riêng trong advice gắn nhãn mã lỗi <code>code</code> hữu hạn và <code>status</code> HTTP."
    ],
    [
     "Tag <code>http.server.requests</code> with the user's email and raw URL to inspect each 409 and 500 in Prometheus.",
     "Gắn email người gọi và URL thô lên <code>http.server.requests</code> để tra từng lỗi 409 và 500 trong Prometheus."
    ],
    [
     "Remove <code>@ExceptionHandler(Exception.class)</code> so Spring leaves errors unhandled and fills the <code>exception</code> tag.",
     "Xoá <code>@ExceptionHandler(Exception.class)</code> để Spring không bắt lỗi và tự điền tên lớp vào nhãn <code>exception</code>."
    ],
    [
     "Register a <code>Gauge</code> named <code>api.errors.created</code> that increments on failures and stores error text.",
     "Đăng ký một <code>Gauge</code> tên <code>api.errors.created</code> tăng mỗi khi lỗi và lưu danh sách thông báo lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Once a <code>@RestControllerAdvice</code> handles an exception, Spring MVC considers it resolved and records <code>exception=\"none\"</code> on <code>http.server.requests</code>; counting inside the advice with bounded tags like <code>code</code> and <code>status</code> gives clean Prometheus breakdowns without cardinality explosion. Putting user emails or raw URLs into metric tags creates unbounded time series that can exhaust JVM and Prometheus memory.",
   "gtVi": "Khi <code>@RestControllerAdvice</code> đã xử lý ngoại lệ, Spring MVC coi như xong và ghi <code>exception=\"none\"</code> ở <code>http.server.requests</code>; đếm ngay trong advice với nhãn hữu hạn <code>code</code> và <code>status</code> giúp vẽ biểu đồ rõ mà không bùng nổ chuỗi thời gian. Gắn email hay URL thô vào nhãn số đo sẽ sinh vô hạn chuỗi và ăn cạn bộ nhớ ứng dụng lẫn Prometheus."
  },
  {
   "ch": 15,
   "nguon": "sb-15-3-logging-traceid",
   "en": "A developer writes a servlet filter to attach a request ID to log lines, paired with a plain-text console pattern that prints <code>[%X{requestId}]</code>:<pre><code>String id = req.getHeader(\"X-Request-Id\");\nif (id == null) id = UUID.randomUUID().toString();\nMDC.put(\"requestId\", id);\nchain.doFilter(req, res);</code></pre>Which pair of problems does this code introduce?",
   "vi": "Một lập trình viên viết servlet filter gắn mã request vào log, chạy cùng mẫu log chữ thường trên console có in <code>[%X{requestId}]</code>:<pre><code>String id = req.getHeader(\"X-Request-Id\");\nif (id == null) id = UUID.randomUUID().toString();\nMDC.put(\"requestId\", id);\nchain.doFilter(req, res);</code></pre>Đoạn mã này gây ra cặp lỗi nào?",
   "pa": [
    [
     "Reused Tomcat threads retain stale <code>requestId</code> in MDC for logs outside this filter, and unvalidated headers allow log injection.",
     "Luồng Tomcat dùng lại giữ sót <code>requestId</code> cho log ngoài phạm vi filter, còn header chưa kiểm mở cửa cho log injection."
    ],
    [
     "Spring Boot throws an error on the second request because <code>MDC.put</code> cannot overwrite keys, and non-UUID headers return 400.",
     "Spring Boot ném lỗi ở request sau vì <code>MDC.put</code> không ghi đè được khoá cũ, còn giá trị không phải UUID sẽ tự bị trả 400."
    ],
    [
     "Tomcat clears <code>MDC</code> automatically after every response finishes, so only calling <code>UUID.randomUUID()</code> slows the worker thread.",
     "Tomcat tự xoá sạch <code>MDC</code> ngay khi gửi xong phản hồi, nên chỉ việc gọi <code>UUID.randomUUID()</code> mới làm chậm luồng xử lý."
    ],
    [
     "Setting <code>requestId</code> overwrites Micrometer's <code>traceId</code>, and reading the header forces 100% trace sampling on every call.",
     "Đặt <code>requestId</code> làm ghi đè <code>traceId</code> của Micrometer, còn đọc header này sẽ ép lấy mẫu 100% trace cho mọi request."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Tomcat reuses worker threads, so omitting <code>try { ... } finally { MDC.remove(\"requestId\"); }</code> leaves the old <code>requestId</code> in MDC after the request finishes—polluting container logs, earlier filters before this filter runs, or requests/paths that bypass this filter until overwritten. Although Tomcat rejects raw CR/LF in HTTP headers, trusting unvalidated <code>X-Request-Id</code> values in a plain-text pattern still allows log injection (forging fake fields or breaking log parsers with spaces and delimiters). Always validate against a strict regex like <code>[A-Za-z0-9-]{8,64}</code>, clean up in <code>finally</code>, and use structured JSON logs in production.",
   "gtVi": "Tomcat tái sử dụng luồng, nên thiếu <code>try { ... } finally { MDC.remove(\"requestId\"); }</code> khiến <code>requestId</code> cũ nằm sót trong MDC sau khi request xong—lọt vào log của container, các filter chạy trước filter này, hoặc các đường dẫn không đi qua filter cho tới khi bị ghi đè. Dù Tomcat chặn CR/LF trong header HTTP, tin nguyên văn <code>X-Request-Id</code> trên mẫu log chữ thường vẫn gây log injection (chèn khoảng trắng, dấu phân tách hay trường giả làm lệch bộ đọc log). Luôn kiểm header bằng mẫu chặt như <code>[A-Za-z0-9-]{8,64}</code>, dọn trong <code>finally</code> và dùng log JSON ở production."
  },
  {
   "ch": 16,
   "nguon": "sb-16-1-hikari-pool",
   "en": "A public search endpoint runs a slow 3-second SQL query on a service with a 10-connection HikariCP pool (<code>connection-timeout=2000</code>). When one caller keeps 20 concurrent requests firing continuously at that endpoint, ~74% of normal users' requests to <code>GET /api/v1/labs</code> fail. Setting PostgreSQL <code>statement_timeout=1s</code> drops normal-user failures to ~10% instead of 0%. Why, and what finishes the fix?",
   "vi": "Một endpoint tìm kiếm công khai chạy truy vấn SQL chậm 3 giây trên dịch vụ có pool HikariCP 10 kết nối (<code>connection-timeout=2000</code>). Khi một người bắn lặp liên tục 20 request song song vào đó, ~74% request của người dùng thật tới <code>GET /api/v1/labs</code> bị hỏng. Đặt <code>statement_timeout=1s</code> ở PostgreSQL giảm lỗi người dùng thật xuống ~10% nhưng chưa về 0%. Vì sao, và thêm gì để dứt điểm?",
   "pa": [
    [
     "20 continuous 1-second queries still saturate the 10-connection pool; add a bulkhead cap on the slow endpoint returning 503.",
     "20 truy vấn 1 giây chạy liên tục vẫn kín pool 10 kết nối; thêm vách ngăn giới hạn endpoint nặng trả 503 ngay khi quá ngưỡng."
    ],
    [
     "HikariCP ignores <code>statement_timeout</code> until <code>connection-timeout</code> returns to 30s; raising both stops normal users timing out.",
     "HikariCP bỏ qua <code>statement_timeout</code> của PostgreSQL cho tới khi nâng <code>connection-timeout</code> lên 30 giây; tăng cả hai sẽ hết lỗi."
    ],
    [
     "Raise <code>maximum-pool-size</code> to 100 so continuous slow queries and normal reads never contend for database connections.",
     "Nâng <code>maximum-pool-size</code> lên 100 để truy vấn chậm chạy liên tục và lượt đọc thường không tranh giành kết nối CSDL."
    ],
    [
     "Enable <code>open-in-view=true</code> so <code>GET /api/v1/labs</code> can reuse open database connections without waiting in HikariCP.",
     "Bật <code>open-in-view=true</code> để <code>GET /api/v1/labs</code> tái sử dụng ngay kết nối đang mở mà không phải xếp hàng chờ HikariCP."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even when each bad query is cancelled after 1 s, 20 continuous parallel callers still saturate a 10-connection pool; a bulkhead caps how many pool connections the slow endpoint can consume (returning 503 immediately once its 3 slots are full), keeping the remaining connections free for normal traffic. Raising the pool to 100 just moves contention into PostgreSQL and still lets an attacker with 100 concurrent callers exhaust it.",
   "gtVi": "Dù mỗi truy vấn chậm bị huỷ sau 1 giây, 20 request bắn lặp song song liên tục vẫn đủ chiếm kín pool 10 kết nối; vách ngăn giới hạn endpoint nặng chỉ được dùng tối đa vài kết nối (quá là trả 503 ngay) để giữ phần pool còn lại cho người dùng thật. Nâng pool lên 100 chỉ dời nghẽn vào PostgreSQL và kẻ tấn công chỉ cần tăng số luồng gọi là lại cạn."
  },
  {
   "ch": 16,
   "nguon": "sb-16-2-virtual-threads-tomcat",
   "en": "On a 2-CPU Java 21 Spring Boot container, a team enables <code>spring.threads.virtual.enabled=true</code> to speed up two endpoints under 200 concurrent users: <code>/login</code> (CPU-bound BCrypt cost 10, ~70 ms) and <code>/bookings</code> (holds a connection from a 10-connection PostgreSQL pool with <code>connection-timeout=2s</code> mapped to HTTP 503 for 200 ms). What actually happens?",
   "vi": "Trên container Spring Boot chạy Java 21 có 2 CPU, một nhóm bật <code>spring.threads.virtual.enabled=true</code> để tăng tốc hai endpoint dưới 200 người dùng đồng thời: <code>/login</code> (thuần CPU với BCrypt cost 10, ~70 ms) và <code>/bookings</code> (giữ 1 kết nối trong pool PostgreSQL 10 kết nối suốt 200 ms, <code>connection-timeout=2s</code> ánh xạ sang HTTP 503). Thực tế chuyện gì xảy ra?",
   "pa": [
    [
     "Neither gains throughput: <code>/bookings</code> stays capped at ~50 req/s (timeouts return 503) and <code>/login</code> stays CPU-bound with worse p95.",
     "Cả hai không tăng thông lượng: <code>/bookings</code> vẫn chạm trần ~50 req/s (quá hạn chờ trả 503), còn <code>/login</code> kẹt 2 CPU với p95 tệ hơn."
    ],
    [
     "Both endpoints multiply throughput because virtual threads run in parallel without OS context switches for both BCrypt and JDBC waits.",
     "Cả hai endpoint tăng mạnh thông lượng vì virtual thread chạy song song không tốn chuyển ngữ cảnh hệ điều hành cho cả BCrypt lẫn JDBC."
    ],
    [
     "<code>/bookings</code> jumps to ~200 req/s by multiplexing SQL queries over each open connection, while <code>/login</code> throughput stays unchanged.",
     "<code>/bookings</code> vọt lên ~200 req/s nhờ ghép nhiều truy vấn SQL chạy chung trên từng kết nối mở, còn <code>/login</code> thì giữ nguyên tốc độ."
    ],
    [
     "<code>/login</code> cuts its p95 latency in half because Java virtual threads use preemptive CPU time-slicing for heavy BCrypt hashing work.",
     "<code>/login</code> giảm một nửa độ trễ p95 nhờ virtual thread của Java chia lát CPU kiểu giành quyền cho tác vụ băm mật khẩu BCrypt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Virtual threads only lift the thread-count bottleneck on blocking I/O; they do not create extra database connections (10 / 0.2 s = 50 req/s max, so under 200 concurrent users the ~4 s queue exceeds <code>connection-timeout=2s</code> and excess requests return 503) or extra CPU cores. For CPU-bound BCrypt, Java's virtual-thread <code>ForkJoinPool</code> scheduler is non-preemptive (and work-stealing queues do not time-slice fairly like OS platform threads), so some requests finish in ~70 ms while queued ones starve, making tail latency (p95) markedly worse.",
   "gtVi": "Virtual thread chỉ gỡ nút thắt số luồng khi chờ I/O, không đẻ thêm kết nối CSDL (10 ÷ 0,2 s = tối đa 50 req/s, nên với 200 người dùng đồng thời thời gian xếp hàng ~4 s vượt <code>connection-timeout=2s</code> khiến phần dư trả 503) hay thêm nhân CPU. Với việc thuần CPU như BCrypt, bộ xếp lịch <code>ForkJoinPool</code> của virtual thread không giành quyền (non-preemptive) và không chia lát công bằng như platform thread của hệ điều hành, nên có request xong sau ~70 ms trong khi nhiều request xếp hàng bị đói CPU làm p95 tệ hơn hẳn."
  },
  {
   "ch": 16,
   "nguon": "sb-16-3-do-tai",
   "en": "On a 200,000-row <code>bookings</code> table, the daily schedule query runs:<pre><code>SELECT * FROM bookings\nWHERE lab_id = :lab AND status IN ('PENDING','CONFIRMED')\n  AND start_at &lt; :dayEnd AND end_at &gt; :dayStart\nORDER BY start_at</code></pre>After adding a B-tree index on <code>(lab_id, start_at)</code>, <code>EXPLAIN ANALYZE</code> still scans and filters out ~6,800 older rows of that lab. Every booking is guaranteed by business rule to last at most 4 hours. How do you make the index scan touch only a few rows?",
   "vi": "Trên bảng <code>bookings</code> 200.000 dòng, câu lấy lịch trong ngày chạy:<pre><code>SELECT * FROM bookings\nWHERE lab_id = :lab AND status IN ('PENDING','CONFIRMED')\n  AND start_at &lt; :dayEnd AND end_at &gt; :dayStart\nORDER BY start_at</code></pre>Sau khi thêm chỉ mục B-tree trên <code>(lab_id, start_at)</code>, <code>EXPLAIN ANALYZE</code> vẫn đọc và loại bỏ ~6.800 dòng cũ của phòng đó. Quy tắc nghiệp vụ bảo đảm mọi lượt đặt dài tối đa 4 giờ. Sửa thế nào để chỉ mục chỉ quét vài dòng?",
   "pa": [
    [
     "Add a lower bound <code>AND start_at &gt;= :dayStart - interval '240 minute'</code> so PostgreSQL performs a tight index range scan on <code>(lab_id, start_at)</code>.",
     "Thêm cận dưới <code>AND start_at &gt;= :dayStart - interval '240 minute'</code> để PostgreSQL quét một khoảng hẹp trên chỉ mục <code>(lab_id, start_at)</code>."
    ],
    [
     "Change <code>ORDER BY start_at</code> to <code>ORDER BY start_at DESC</code> so PostgreSQL stops scanning the B-tree as soon as it passes <code>:dayStart</code>.",
     "Đổi <code>ORDER BY start_at</code> thành <code>ORDER BY start_at DESC</code> để PostgreSQL tự dừng quét chỉ mục B-tree ngay khi đi qua mốc <code>:dayStart</code>."
    ],
    [
     "Drop the B-tree index and rely on the GiST exclusion constraint index on <code>(lab_id, tsrange(start_at, end_at, '[)'))</code>, which this query matches automatically.",
     "Xoá chỉ mục B-tree và để PostgreSQL tự dùng chỉ mục GiST của ràng buộc loại trừ trên <code>(lab_id, tsrange(start_at, end_at, '[)'))</code> cho câu truy vấn này."
    ],
    [
     "Move <code>status</code> to the first column of the index as <code>(status, lab_id, start_at)</code> so PostgreSQL skips every historical row before <code>:dayStart</code>.",
     "Đưa cột <code>status</code> lên đầu chỉ mục thành <code>(status, lab_id, start_at)</code> để PostgreSQL bỏ qua toàn bộ các dòng cũ trước <code>:dayStart</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without a lower bound on <code>start_at</code>, <code>start_at &lt; :dayEnd</code> matches every past booking for that lab back to day one, forcing PostgreSQL to fetch and filter them by <code>end_at &gt; :dayStart</code>. Using the 4-hour maximum duration rule to add <code>start_at &gt;= :dayStart - 4h</code> narrows the B-tree range to a 28-hour slice; changing <code>ORDER BY</code> direction or moving <code>status</code> first still has no lower bound on <code>start_at</code>.",
   "gtVi": "Khi thiếu cận dưới cho <code>start_at</code>, điều kiện <code>start_at &lt; :dayEnd</code> khớp toàn bộ lịch sử cũ của phòng đó rồi mới lọc bằng <code>end_at &gt; :dayStart</code>. Tận dụng quy tắc dài tối đa 4 giờ để thêm <code>start_at &gt;= :dayStart - 4 giờ</code> thu hẹp khoảng quét B-tree xuống 28 giờ; đảo chiều <code>ORDER BY</code> hay đưa <code>status</code> lên trước đều không tạo cận dưới cho <code>start_at</code>."
  },
  {
   "ch": 17,
   "nguon": "sb-17-1-dockerfile-spring",
   "en": "To avoid copying a <code>.env</code> file into a Docker image, a developer passes a private package registry token via <code>--build-arg</code>:<pre><code>FROM eclipse-temurin:21-jre\nARG REGISTRY_TOKEN\nRUN fetch-internal-pkg --token \"$REGISTRY_TOKEN\"\nCOPY app.jar /app/app.jar</code></pre>After pushing the image to a registry, is the token safe from someone who pulls the image?",
   "vi": "Để tránh chép tệp <code>.env</code> vào image Docker, một lập trình viên truyền token của kho gói nội bộ bằng <code>--build-arg</code>:<pre><code>FROM eclipse-temurin:21-jre\nARG REGISTRY_TOKEN\nRUN fetch-internal-pkg --token \"$REGISTRY_TOKEN\"\nCOPY app.jar /app/app.jar</code></pre>Sau khi đẩy image lên registry, token đó có an toàn trước người kéo được image không?",
   "pa": [
    [
     "No—<code>ARG</code> values used in <code>RUN</code> stay in <code>docker history</code> and logs; use <code>--mount=type=secret</code> and rotate the token.",
     "Không—<code>ARG</code> dùng trong <code>RUN</code> còn nguyên ở <code>docker history</code> và log; dùng <code>--mount=type=secret</code> và đổi token."
    ],
    [
     "Yes—unlike <code>ENV</code>, <code>ARG</code> exists only during <code>docker build</code> and leaves zero trace in image layers or metadata once the image is pushed.",
     "Có—khác với <code>ENV</code>, <code>ARG</code> chỉ tồn tại lúc <code>docker build</code> và không để lại dấu vết nào trong lớp hay siêu dữ liệu của image sau khi đẩy lên."
    ],
    [
     "Yes—adding <code>RUN unset REGISTRY_TOKEN</code> right after fetching removes the token from the final image.",
     "Có—thêm <code>RUN unset REGISTRY_TOKEN</code> ngay sau khi tải gói là xoá sạch token khỏi image cuối."
    ],
    [
     "No—only because <code>.dockerignore</code> is missing <code>REGISTRY_TOKEN</code>, so BuildKit logs it in history.",
     "Không—chỉ vì <code>.dockerignore</code> thiếu <code>REGISTRY_TOKEN</code> nên BuildKit ghi nó vào lịch sử."
    ]
   ],
   "so_dung": 1,
   "gtEn": "BuildKit records build arguments referenced by <code>RUN</code> steps in image history (visible with <code>docker history --no-trunc</code>) as well as CI build logs, and an <code>unset</code> step in a later layer cannot erase prior history. Use BuildKit secret mounts (<code>RUN --mount=type=secret</code>), which never write to a layer or history, and always rotate any secret that was ever baked into a pushed image.",
   "gtVi": "BuildKit ghi nguyên văn đối số <code>ARG</code> được bước <code>RUN</code> dùng vào lịch sử image (đọc được bằng <code>docker history --no-trunc</code>) lẫn log CI, và <code>unset</code> ở bước sau không xoá được lịch sử cũ. Hãy dùng secret mount (<code>RUN --mount=type=secret</code>) để bí mật không bao giờ thành lớp hay lịch sử, và luôn đổi bí mật đã lỡ đi theo image."
  },
  {
   "ch": 17,
   "nguon": "sb-17-3-github-actions-spring",
   "en": "A repository adds a GitHub Actions workflow:<pre><code>on: pull_request_target\njobs:\n  verify:\n    runs-on: ubuntu-24.04\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n        with:\n          ref: ${{ github.event.pull_request.head.sha }}\n          allow-unsafe-pr-checkout: true\n      - run: mvn -B verify</code></pre><code>actionlint</code> reports zero errors on this file. Why is it still critically dangerous for public repositories accepting fork PRs?",
   "vi": "Một repo thêm workflow GitHub Actions như sau:<pre><code>on: pull_request_target\njobs:\n  verify:\n    runs-on: ubuntu-24.04\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1\n        with:\n          ref: ${{ github.event.pull_request.head.sha }}\n          allow-unsafe-pr-checkout: true\n      - run: mvn -B verify</code></pre>Chạy <code>actionlint</code> không báo lỗi nào. Vì sao workflow này vẫn cực kỳ nguy hiểm với repo công khai nhận PR từ fork?",
   "pa": [
    [
     "<code>pull_request_target</code> exposes base secrets and write permissions, so running untrusted fork code via <code>mvn verify</code> leaks secrets.",
     "<code>pull_request_target</code> mang bí mật và quyền ghi của repo gốc, nên chạy mã fork qua <code>mvn verify</code> sẽ làm lộ bí mật."
    ],
    [
     "Checking out <code>head.sha</code> breaks Maven dependency downloads whenever <code>actions/checkout</code> is pinned to a full commit SHA.",
     "Checkout <code>head.sha</code> làm hỏng bước tải thư viện Maven mỗi khi <code>actions/checkout</code> được ghim theo SHA commit đầy đủ."
    ],
    [
     "It is safe once <code>actionlint</code> passes, because GitHub automatically strips repo secrets when <code>ref</code> points to a fork commit.",
     "Workflow đã an toàn khi <code>actionlint</code> qua, vì GitHub tự gỡ mọi bí mật của repo gốc khi <code>ref</code> trỏ tới commit của fork."
    ],
    [
     "The only risk is omitting <code>permissions: contents: read</code>; adding it makes running fork code under <code>pull_request_target</code> safe.",
     "Rủi ro duy nhất là thiếu <code>permissions: contents: read</code>; thêm dòng đó là chạy mã fork dưới <code>pull_request_target</code> sẽ an toàn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>pull_request_target</code> runs in the context of the base repository with access to secrets and elevated token permissions; enabling <code>allow-unsafe-pr-checkout: true</code> overrides <code>actions/checkout</code> v7's safeguard so it checks out the fork's <code>head.sha</code>, and running <code>mvn verify</code> executes attacker-controlled tests and plugins—a classic \"pwn request\" that <code>actionlint</code> does not catch. Use plain <code>on: pull_request</code> whenever building or testing untrusted PR code.",
   "gtVi": "<code>pull_request_target</code> chạy trong ngữ cảnh repo gốc kèm quyền truy cập bí mật và token có quyền ghi; bật <code>allow-unsafe-pr-checkout: true</code> bỏ qua lớp chặn mặc định của <code>actions/checkout</code> v7 để checkout <code>head.sha</code> của fork, rồi <code>mvn verify</code> chạy test và plugin do kẻ tấn công sửa—đây là lỗ hổng \"pwn request\" mà <code>actionlint</code> không tự bắt được. Hãy dùng <code>on: pull_request</code> thường khi build hoặc test mã PR không tin cậy."
  },
  {
   "ch": 18,
   "nguon": "sb-18-1-thiet-ke-capstone",
   "en": "In a Spring Modulith booking app, <code>bookings</code> stores <code>lab_id</code> as a plain <code>bigint</code> with no foreign key or JPA relation to <code>catalog</code>. When <code>GET /api/v1/bookings/mine</code> returns a page of 20 bookings and needs each lab's code, how should <code>BookingService</code> fetch the lab info without violating module boundaries or causing N+1 queries?",
   "vi": "Trong ứng dụng Spring Modulith, bảng <code>bookings</code> lưu <code>lab_id</code> như một cột <code>bigint</code> thường, không có khoá ngoại hay quan hệ JPA sang <code>catalog</code>. Khi <code>GET /api/v1/bookings/mine</code> trả về một trang 20 lượt đặt và cần mã từng phòng, <code>BookingService</code> nên lấy thông tin phòng thế nào để vừa giữ ranh giới module vừa tránh N+1?",
   "pa": [
    [
     "Collect distinct <code>labId</code>s from the page and call one batch method on <code>catalog</code>'s public interface.",
     "Gom các <code>labId</code> của trang rồi gọi một phương thức theo lô trên interface công khai của <code>catalog</code>."
    ],
    [
     "Inject <code>catalog.internal.LabRepository</code> into <code>BookingService</code> and run a JPQL <code>JOIN FETCH</code>.",
     "Tiêm thẳng <code>catalog.internal.LabRepository</code> vào <code>BookingService</code> rồi chạy JPQL <code>JOIN FETCH</code>."
    ],
    [
     "Call <code>LabCatalog.findById</code> inside <code>page.map(...)</code> because Spring Modulith batches cross-module calls.",
     "Gọi <code>LabCatalog.findById</code> trong <code>page.map(...)</code> vì Spring Modulith tự gom lô lời gọi xuyên module."
    ],
    [
     "Mark the <code>catalog</code> module as <code>ApplicationModule.Type.OPEN</code> so <code>Booking</code> can declare a <code>@ManyToOne</code> field directly to the <code>Lab</code> entity.",
     "Đánh dấu module <code>catalog</code> là <code>ApplicationModule.Type.OPEN</code> để entity <code>Booking</code> khai báo thẳng trường <code>@ManyToOne</code> trỏ tới entity <code>Lab</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Exposing a batch lookup like <code>Map&lt;Long, LabInfo&gt; theoIds(Collection&lt;Long&gt; ids)</code> on <code>catalog</code>'s public API keeps <code>Lab</code> and <code>LabRepository</code> encapsulated inside <code>catalog.internal</code> while resolving the whole page in one SQL query. Calling a single-item method inside <code>page.map(...)</code> causes N+1 queries because Spring Modulith does not auto-batch method calls.",
   "gtVi": "Công khai một hàm tra theo lô như <code>Map&lt;Long, LabInfo&gt; theoIds(Collection&lt;Long&gt; ids)</code> trên API của <code>catalog</code> giúp giữ kín <code>Lab</code> và <code>LabRepository</code> trong <code>catalog.internal</code> mà vẫn nạp cả trang chỉ bằng một câu SQL. Gọi hàm tìm từng phòng trong <code>page.map(...)</code> sẽ gây N+1 vì Spring Modulith không tự gom lô lời gọi phương thức."
  },
  {
   "ch": 18,
   "nguon": "sb-18-2-xay-api",
   "en": "A student has already booked 4 hours this week (weekly quota is 6 hours). They open two browser tabs and submit two 3-hour bookings at the exact same moment for two <em>different</em> labs with different <code>Idempotency-Key</code> headers. Why doesn't the exclusion constraint on <code>(lab_id, tsrange)</code> catch this, and what in PostgreSQL cleanly stops both bookings from passing the quota check?",
   "vi": "Một sinh viên đã đặt 4 giờ trong tuần (hạn mức tuần là 6 giờ). Người đó mở hai tab trình duyệt và bấm đặt cùng lúc hai lượt 3 giờ ở hai phòng <em>khác nhau</em> với hai <code>Idempotency-Key</code> khác nhau. Vì sao ràng buộc loại trừ trên <code>(lab_id, tsrange)</code> không chặn được ca này, và cách nào trong PostgreSQL chặn gọn hai lượt cùng vượt hạn mức?",
   "pa": [
    [
     "Different labs do not conflict on <code>lab_id</code>; call <code>pg_advisory_xact_lock(ownerId)</code> to serialize requests per user.",
     "Khác phòng nên không đụng <code>lab_id</code>; gọi <code>pg_advisory_xact_lock(ownerId)</code> để xếp hàng giao dịch theo từng người."
    ],
    [
     "Different labs bypass the constraint; <code>@Version</code> on <code>Booking</code> rejects the second concurrent <code>INSERT</code>.",
     "Khác phòng nên qua ràng buộc; <code>@Version</code> trên <code>Booking</code> tự từ chối lệnh <code>INSERT</code> thứ hai."
    ],
    [
     "Calling <code>saveAndFlush(...)</code> instead of <code>save(...)</code> forces PostgreSQL to serialize weekly quota checks.",
     "Gọi <code>saveAndFlush(...)</code> thay cho <code>save(...)</code> ép PostgreSQL xếp hàng các lần kiểm hạn mức tuần."
    ],
    [
     "Adding a <code>UNIQUE (owner_id, lab_id)</code> index prevents a student from exceeding weekly hours across two tabs.",
     "Thêm chỉ mục <code>UNIQUE (owner_id, lab_id)</code> chặn sinh viên vượt hạn mức giờ tuần từ hai tab."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The exclusion constraint only prevents overlapping times on the same <code>lab_id</code>, whereas a weekly quota spans multiple rows across labs for one owner; <code>pg_advisory_xact_lock(ownerId)</code> serializes only that user's booking transactions until commit so the second tab sees the first tab's committed hours. <code>@Version</code> only detects concurrent updates to the same existing row, not two independent inserts.",
   "gtVi": "Ràng buộc loại trừ chỉ chặn trùng giờ trên cùng <code>lab_id</code>, còn hạn mức tuần trải trên nhiều dòng của cùng một người; <code>pg_advisory_xact_lock(ownerId)</code> chỉ xếp hàng các giao dịch của đúng người đó tới khi commit nên tab thứ hai thấy đủ số giờ đã đặt. <code>@Version</code> chỉ bắt xung đột khi sửa cùng một dòng đã tồn tại, không chặn được hai lệnh chèn mới."
  },
  {
   "ch": 19,
   "nguon": "sb-19-2-thymeleaf-co-ban",
   "en": "A gear record has <code>id = 10</code> and <code>name = \"&lt;script&gt;alert(1)&lt;/script&gt;\"</code> (created earlier through the REST API). A Thymeleaf view renders:<pre><code>&lt;h2 th:utext=\"${g.name}\"&gt;name&lt;/h2&gt;\n&lt;a th:href=\"@{/admin/gear/{id}(id=${g.id}, ref='list')}\"&gt;link&lt;/a&gt;</code></pre>What HTML is sent to a staff member's browser?",
   "vi": "Một bản ghi thiết bị có <code>id = 10</code> và <code>name = \"&lt;script&gt;alert(1)&lt;/script&gt;\"</code> (tạo trước đó qua REST API). Trang Thymeleaf dựng đoạn sau:<pre><code>&lt;h2 th:utext=\"${g.name}\"&gt;name&lt;/h2&gt;\n&lt;a th:href=\"@{/admin/gear/{id}(id=${g.id}, ref='list')}\"&gt;link&lt;/a&gt;</code></pre>Trình duyệt của nhân viên nhận được HTML nào?",
   "pa": [
    [
     "<code>&lt;h2&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/h2&gt;</code> (XSS) and <code>&lt;a href=\"/admin/gear/10?ref=list\"&gt;link&lt;/a&gt;</code>.",
     "<code>&lt;h2&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/h2&gt;</code> (XSS) và <code>&lt;a href=\"/admin/gear/10?ref=list\"&gt;link&lt;/a&gt;</code>."
    ],
    [
     "<code>&lt;h2&gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;&lt;/h2&gt;</code> and <code>&lt;a href=\"/admin/gear/10?ref=list\"&gt;link&lt;/a&gt;</code>.",
     "<code>&lt;h2&gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;&lt;/h2&gt;</code> và <code>&lt;a href=\"/admin/gear/10?ref=list\"&gt;link&lt;/a&gt;</code>."
    ],
    [
     "<code>&lt;h2&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/h2&gt;</code> and HTTP 500 because <code>ref</code> is not a placeholder in <code>/admin/gear/{id}</code>.",
     "<code>&lt;h2&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/h2&gt;</code> và lỗi HTTP 500 vì <code>ref</code> không có biến giữ chỗ tương ứng trong <code>/admin/gear/{id}</code>."
    ],
    [
     "<code>&lt;h2&gt;alert(1)&lt;/h2&gt;</code> (script tags stripped by Spring Security) and <code>&lt;a href=\"/admin/gear/10/list\"&gt;link&lt;/a&gt;</code>.",
     "<code>&lt;h2&gt;alert(1)&lt;/h2&gt;</code> (Spring Security tự cắt thẻ script) và <code>&lt;a href=\"/admin/gear/10/list\"&gt;link&lt;/a&gt;</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>th:utext</code> outputs unescaped HTML, injecting the raw <code>&lt;script&gt;</code> tag into the staff browser (stored XSS—always use <code>th:text</code> for user data). In Thymeleaf URL expressions <code>@{...}</code>, named parameters matching a path variable fill <code>{id}</code> while extra parameters like <code>ref='list'</code> automatically become query string parameters (<code>?ref=list</code>).",
   "gtVi": "<code>th:utext</code> in nguyên HTML không thoát ký tự nên chèn thẳng thẻ <code>&lt;script&gt;</code> vào trình duyệt nhân viên (stored XSS—luôn dùng <code>th:text</code> cho dữ liệu người dùng). Với biểu thức URL <code>@{...}</code>, tham số trùng biến đường dẫn điền vào <code>{id}</code> còn tham số dư như <code>ref='list'</code> tự thành query string (<code>?ref=list</code>)."
  },
  {
   "ch": 19,
   "nguon": "sb-19-4-layout-fragment",
   "en": "A shared layout file defines:<pre><code>&lt;header th:fragment=\"header(title)\"&gt;\n  &lt;h1 th:text=\"${title}\"&gt;Title&lt;/h1&gt;\n  &lt;form th:action=\"@{/logout}\" method=\"post\"&gt;&lt;button&gt;Sign out&lt;/button&gt;&lt;/form&gt;\n&lt;/header&gt;</code></pre>An admin page includes it with <code>&lt;div class=\"top\" th:replace=\"~{fragments/layout :: header('Club gear')}\"&gt;placeholder&lt;/div&gt;</code>. What is true about the rendered HTML?",
   "vi": "Một tệp layout dùng chung khai báo:<pre><code>&lt;header th:fragment=\"header(title)\"&gt;\n  &lt;h1 th:text=\"${title}\"&gt;Title&lt;/h1&gt;\n  &lt;form th:action=\"@{/logout}\" method=\"post\"&gt;&lt;button&gt;Sign out&lt;/button&gt;&lt;/form&gt;\n&lt;/header&gt;</code></pre>Trang quản trị nhúng nó bằng <code>&lt;div class=\"top\" th:replace=\"~{fragments/layout :: header('Club gear')}\"&gt;placeholder&lt;/div&gt;</code>. Điều nào đúng với HTML được dựng ra?",
   "pa": [
    [
     "The host <code>&lt;div class=\"top\"&gt;</code> tag is removed and replaced by <code>&lt;header&gt;...&lt;/header&gt;</code>, and Thymeleaf still injects the hidden <code>_csrf</code> input inside the logout form.",
     "Thẻ chủ <code>&lt;div class=\"top\"&gt;</code> bị gỡ bỏ và thay bằng <code>&lt;header&gt;...&lt;/header&gt;</code>, và Thymeleaf vẫn tự thêm ô ẩn <code>_csrf</code> vào form đăng xuất."
    ],
    [
     "The host <code>&lt;div class=\"top\"&gt;</code> wrapper stays around <code>&lt;header&gt;</code>, and you must add <code>_csrf</code> manually because fragments bypass CSRF token injection.",
     "Thẻ bọc <code>&lt;div class=\"top\"&gt;</code> vẫn được giữ quanh <code>&lt;header&gt;</code>, và bạn phải tự thêm ô <code>_csrf</code> vì fragment bỏ qua cơ chế chèn CSRF token."
    ],
    [
     "The host <code>&lt;div class=\"top\"&gt;</code> tag is replaced by <code>&lt;header&gt;</code>, but <code>_csrf</code> is omitted because the form has no <code>th:object</code> attribute bound to a model DTO.",
     "Thẻ chủ <code>&lt;div class=\"top\"&gt;</code> bị thay bằng <code>&lt;header&gt;</code>, nhưng ô <code>_csrf</code> không được sinh vì form không gắn <code>th:object</code> với một DTO trong model."
    ],
    [
     "The host <code>&lt;div class=\"top\"&gt;</code> wrapper stays around <code>&lt;header&gt;</code> and <code>_csrf</code> is injected, because <code>th:replace</code> and <code>th:insert</code> both keep the host element.",
     "Thẻ bọc <code>&lt;div class=\"top\"&gt;</code> vẫn giữ nguyên quanh <code>&lt;header&gt;</code> và có ô <code>_csrf</code>, vì cả <code>th:replace</code> lẫn <code>th:insert</code> đều giữ lại phần tử chủ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>th:replace</code> swaps out the host element completely (use <code>th:insert</code> when you want to keep the host tag and its classes), and any POST form using <code>th:action</code> automatically receives Spring Security's hidden <code>_csrf</code> field—even inside a fragment and without <code>th:object</code>.",
   "gtVi": "<code>th:replace</code> gỡ bỏ hoàn toàn phần tử chủ rồi đặt fragment vào chỗ đó (dùng <code>th:insert</code> nếu muốn giữ thẻ chủ cùng class của nó), và mọi form POST dùng <code>th:action</code> đều tự nhận ô ẩn <code>_csrf</code> của Spring Security ngay cả khi nằm trong fragment và không có <code>th:object</code>."
  },
  {
   "ch": 19,
   "nguon": "sb-19-5-form-login",
   "en": "On a Thymeleaf admin page, a developer wraps a \"Delete gear\" form in <code>sec:authorize=\"hasRole('ADMIN')\"</code> so <code>STAFF</code> users cannot see the button. However, the admin <code>SecurityFilterChain</code> allows <code>.anyRequest().hasAnyRole(\"STAFF\", \"ADMIN\")</code> and the <code>POST /admin/gear/{id}/delete</code> handler has no <code>@PreAuthorize</code>. Can a logged-in <code>STAFF</code> user delete gear?",
   "vi": "Trên trang quản trị Thymeleaf, lập trình viên bọc form \"Xoá thiết bị\" bằng <code>sec:authorize=\"hasRole('ADMIN')\"</code> để tài khoản <code>STAFF</code> không thấy nút. Tuy nhiên chuỗi <code>SecurityFilterChain</code> của trang quản trị cho phép <code>.anyRequest().hasAnyRole(\"STAFF\", \"ADMIN\")</code> và hàm <code>POST /admin/gear/{id}/delete</code> không gắn <code>@PreAuthorize</code>. Tài khoản <code>STAFF</code> đã đăng nhập có xoá được thiết bị không?",
   "pa": [
    [
     "Yes—<code>sec:authorize</code> only hides HTML markup; <code>STAFF</code> can still send a direct <code>POST</code> with their session cookie and <code>_csrf</code> token.",
     "Có—<code>sec:authorize</code> chỉ ẩn HTML; <code>STAFF</code> vẫn gửi thẳng lệnh <code>POST</code> kèm cookie phiên và <code>_csrf</code> token của mình được."
    ],
    [
     "No—<code>thymeleaf-extras-springsecurity6</code> registers a server route rule when <code>sec:authorize</code> wraps a form.",
     "Không—<code>thymeleaf-extras-springsecurity6</code> tự tạo luật chặn ở tuyến server khi <code>sec:authorize</code> bọc form."
    ],
    [
     "No—Spring Security returns 403 because CSRF tokens are bound to the role checked in <code>sec:authorize</code>.",
     "Không—Spring Security trả 403 vì CSRF token gắn chặt với đúng vai trò khai báo trong <code>sec:authorize</code>."
    ],
    [
     "Yes, but only if CSRF protection was disabled on the admin security chain, because a <code>STAFF</code> user cannot read a valid <code>_csrf</code> token from any admin page.",
     "Có, nhưng chỉ khi chuỗi bảo mật trang quản trị đã tắt CSRF, vì người dùng <code>STAFF</code> không thể lấy được <code>_csrf</code> token hợp lệ từ trang quản trị nào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>sec:authorize</code> is purely a UI convenience that hides markup during template rendering; a logged-in <code>STAFF</code> user already has a valid session cookie and can read their own <code>_csrf</code> token from any other form on <code>/admin/gear</code> to POST directly to the delete URL. Always enforce role checks on the server route or with <code>@PreAuthorize</code>.",
   "gtVi": "<code>sec:authorize</code> chỉ là tiện ích giao diện để ẩn HTML lúc dựng template; tài khoản <code>STAFF</code> đã đăng nhập sẵn có cookie phiên và lấy được <code>_csrf</code> token của chính mình từ bất kỳ form nào trên <code>/admin/gear</code> để gửi thẳng POST tới URL xoá. Luôn kiểm tra quyền ở tuyến server hoặc bằng <code>@PreAuthorize</code>."
  },
  {
   "ch": 20,
   "nguon": "sb-20-1-mongo-vi-sao",
   "en": "An equipment-club app stores reviews in MongoDB and wants to add public comments on popular items that may grow indefinitely over years. One developer suggests embedding all comments inside the single <code>gear</code> document so one read returns everything; another suggests a separate <code>comments</code> collection referencing <code>gearId</code>. Which choice is right, and what must the app still handle?",
   "vi": "Ứng dụng quản lý thiết bị CLB lưu đánh giá trong MongoDB và muốn thêm phần bình luận công khai có thể tăng không giới hạn qua nhiều năm. Một bạn đề xuất nhúng toàn bộ bình luận vào mảng trong chính document <code>gear</code> để đọc một lần là đủ; bạn kia đề xuất tách ra collection <code>comments</code> tham chiếu <code>gearId</code>. Chọn cách nào đúng, và ứng dụng vẫn phải tự lo việc gì?",
   "pa": [
    [
     "Use a separate <code>comments</code> collection to avoid MongoDB's 16 MB limit, and validate <code>gearId</code> in code since there are no foreign keys.",
     "Tách collection <code>comments</code> để tránh trần 16 MB mỗi document, và tự kiểm <code>gearId</code> trong mã vì MongoDB không có khoá ngoại."
    ],
    [
     "Embed all comments in <code>gear</code> because MongoDB automatically splits documents over 16 MB into linked chunks.",
     "Nhúng toàn bộ bình luận vào <code>gear</code> vì MongoDB tự tách document vượt 16 MB thành nhiều mảnh nối nhau."
    ],
    [
     "Use a separate <code>comments</code> collection with a MongoDB foreign-key constraint on <code>gearId</code> to reject bad IDs.",
     "Tách collection <code>comments</code> kèm khoá ngoại MongoDB trên <code>gearId</code> để CSDL tự chặn id sai."
    ],
    [
     "Embed comments in MongoDB and also move active equipment loans into the same document so MongoDB replaces PostgreSQL's unique double-booking constraints.",
     "Nhúng bình luận vào MongoDB và chuyển luôn lượt mượn thiết bị vào cùng document để MongoDB thay thế ràng buộc chống mượn trùng của PostgreSQL."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unbounded arrays embedded in one document eventually fail with a 16 MB BSON size error, so unbounded child records belong in their own collection referencing the parent ID. Because MongoDB enforces no foreign-key constraints (accepting an insert for a nonexistent <code>gearId</code>), application logic must verify the reference—and contested transactional data like loans still belongs in PostgreSQL.",
   "gtVi": "Mảng tăng không giới hạn nhúng trong một document sẽ sớm chạm trần cứng 16 MB của BSON và bị từ chối ghi, nên cần tách ra collection riêng lưu <code>gearId</code>. Vì MongoDB không có khoá ngoại (vẫn nhận document trỏ tới <code>gearId</code> không tồn tại), mã ứng dụng phải tự kiểm tham chiếu—và dữ liệu có tranh chấp như lượt mượn vẫn nên ở PostgreSQL."
  },
  {
   "ch": 20,
   "nguon": "sb-20-3-mongo-query-index",
   "en": "A review search endpoint runs:<pre><code>mongo.find(query(where(\"author\").regex(q)).limit(20), Review.class)</code></pre>where <code>author</code> has an ascending index <code>author_1</code> and <code>q</code> comes straight from <code>@RequestParam</code>. What goes wrong when callers send <code>q=.*</code> or <code>q=(x+x+)+y</code>, and how do you fix a prefix search properly?",
   "vi": "Một endpoint tìm kiếm đánh giá chạy:<pre><code>mongo.find(query(where(\"author\").regex(q)).limit(20), Review.class)</code></pre>trong đó <code>author</code> có chỉ mục tăng dần <code>author_1</code> và <code>q</code> lấy thẳng từ <code>@RequestParam</code>. Chuyện gì xảy ra khi người gọi gửi <code>q=.*</code> hoặc <code>q=(x+x+)+y</code>, và sửa thế nào cho chức năng tìm theo tiền tố?",
   "pa": [
    [
     "Raw regex lets callers match everything (<code>.*</code>) or force heavy scans; bound length and use <code>regex(\"^\" + Pattern.quote(q))</code>.",
     "Regex thô cho khớp mọi dòng (<code>.*</code>) hoặc ép quét nặng; giới hạn độ dài và dùng <code>regex(\"^\" + Pattern.quote(q))</code>."
    ],
    [
     "Spring Data MongoDB automatically escapes regex metacharacters in <code>Criteria.regex(q)</code>, so the only bug is that <code>author_1</code> must be a descending index for prefix lookups.",
     "Spring Data MongoDB tự thoát các ký tự đặc biệt trong <code>Criteria.regex(q)</code>, nên lỗi duy nhất là <code>author_1</code> phải là chỉ mục giảm dần mới dùng được cho tìm tiền tố."
    ],
    [
     "Switching to derived <code>findByAuthorRegex(String q)</code> automatically anchors with <code>^</code> and blocks <code>.*</code>.",
     "Đổi sang <code>findByAuthorRegex(String q)</code> trong repository sẽ tự neo <code>^</code> và chặn được <code>.*</code>."
    ],
    [
     "Only <code>(x+x+)+y</code> is risky because MongoDB rejects <code>.*</code>; add a TTL index on <code>author</code> to stop scans.",
     "Chỉ <code>(x+x+)+y</code> mới đáng lo vì MongoDB chặn <code>.*</code>; thêm chỉ mục TTL trên <code>author</code> để ngăn quét."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Passing raw user input into <code>regex(q)</code> lets callers supply regex syntax like <code>.*</code> (matching everything) or slow patterns that scan hundreds of thousands of documents, and unanchored patterns like <code>/Lan/</code> must scan far more index keys than anchored <code>/^Lan/</code>. Escaping with <code>Pattern.quote(q)</code>, anchoring with <code>^</code>, and enforcing length bounds restores safe, index-backed prefix search.",
   "gtVi": "Đưa chuỗi thô vào <code>regex(q)</code> mở cửa cho mẫu <code>.*</code> khớp mọi bản ghi hoặc mẫu quay lui ép quét cả trăm nghìn document, đồng thời mẫu không neo như <code>/Lan/</code> phải duyệt gần nửa chỉ mục thay vì 20 khoá như <code>/^Lan/</code>. Thoát ký tự bằng <code>Pattern.quote(q)</code>, neo đầu bằng <code>^</code> và giới hạn độ dài mới an toàn và tận dụng đúng chỉ mục."
  },
  {
   "ch": 21,
   "nguon": "sb-21-1-kien-truc-spa",
   "en": "A React app on <code>http://localhost:4173</code> calls <code>POST http://localhost:8090/api/auth/refresh</code> with header <code>X-Requested-With: gearweb</code> inside <code>useEffect(() =&gt; { refresh().then(setMe); }, [])</code>. Spring only allows origin <code>http://localhost:5173</code>. When opened on port 4173, the page stays stuck on \"Checking session...\" forever. What happened?",
   "vi": "Một app React ở <code>http://localhost:4173</code> gọi <code>POST http://localhost:8090/api/auth/refresh</code> kèm header <code>X-Requested-With: gearweb</code> trong <code>useEffect(() =&gt; { refresh().then(setMe); }, [])</code>. Spring chỉ cho phép origin <code>http://localhost:5173</code>. Khi mở trang ở cổng 4173, giao diện kẹt mãi ở \"Checking session...\". Chuyện gì đã xảy ra?",
   "pa": [
    [
     "Preflight <code>OPTIONS</code> fails CORS (403, no allow header), so <code>fetch</code> rejects with <code>TypeError</code> and <code>setMe</code> never runs.",
     "Preflight <code>OPTIONS</code> trượt CORS (403, thiếu header cho phép) nên <code>fetch</code> reject với <code>TypeError</code> và <code>setMe</code> không chạy."
    ],
    [
     "The browser sends the <code>POST</code> directly without preflight, receives HTTP 403, and <code>refresh()</code> hangs forever waiting for <code>res.json()</code> on an empty body.",
     "Trình duyệt gửi thẳng <code>POST</code> không cần preflight, nhận mã 403, rồi <code>refresh()</code> bị treo vĩnh viễn khi chờ <code>res.json()</code> trên phần thân rỗng."
    ],
    [
     "<code>fetch</code> resolves with <code>status === 0</code> and <code>ok === true</code>, keeping the loading banner mounted.",
     "<code>fetch</code> resolve với <code>status === 0</code> và <code>ok === true</code>, làm dòng chữ đang tải giữ nguyên."
    ],
    [
     "<code>vite preview</code> strips <code>X-Requested-With</code> on cross-origin calls, leaving Spring hanging open.",
     "<code>vite preview</code> xoá <code>X-Requested-With</code> khi khác origin, khiến Spring giữ kết nối mở mãi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A custom header like <code>X-Requested-With</code> triggers a CORS preflight <code>OPTIONS</code>; because <code>http://localhost:4173</code> is not allowed, Spring responds 403 without <code>Access-Control-Allow-Origin</code>, the actual <code>POST</code> is never sent, and <code>fetch</code> rejects with a network <code>TypeError</code>. Without a rejection handler (<code>.then(setMe, () =&gt; setMe(null))</code>), the loading state never clears.",
   "gtVi": "Header tuỳ biến <code>X-Requested-With</code> buộc trình duyệt gửi preflight <code>OPTIONS</code>; vì <code>http://localhost:4173</code> không có trong danh sách, Spring trả 403 không kèm <code>Access-Control-Allow-Origin</code>, lệnh <code>POST</code> thật không được gửi và <code>fetch</code> bị reject với <code>TypeError</code>. Thiếu nhánh xử lý lỗi (<code>.then(setMe, () =&gt; setMe(null))</code>) nên trạng thái đang tải kẹt mãi."
  },
  {
   "ch": 21,
   "nguon": "sb-21-3-cors-loi",
   "en": "A React frontend talks to a Spring Boot API across two origins using Bearer JWTs, an <code>HttpOnly</code> <code>SameSite=Strict</code> refresh cookie, and <code>ProblemDetail</code> errors. Which TWO statements are true? (Choose TWO)",
   "vi": "Một frontend React gọi API Spring Boot ở hai origin khác nhau, dùng JWT Bearer, cookie refresh <code>HttpOnly</code> <code>SameSite=Strict</code> và lỗi <code>ProblemDetail</code>. HAI phát biểu nào sau đây là đúng? (Chọn HAI)",
   "pa": [
    [
     "<code>allowedOriginPatterns(\"*\")</code> with <code>allowCredentials(true)</code> reflects any <code>Origin</code>, letting a hostile page on a sibling subdomain or another port on the same host (same site) steal an access token via the refresh endpoint.",
     "<code>allowedOriginPatterns(\"*\")</code> kèm <code>allowCredentials(true)</code> phản chiếu mọi <code>Origin</code>, khiến trang xấu ở subdomain anh em hoặc cổng khác cùng máy (cùng site) lấy được access token qua endpoint refresh."
    ],
    [
     "On a <code>POST</code> endpoint with <code>@PreAuthorize(\"hasRole('STAFF')\")</code> and <code>@Valid @RequestBody</code>, a logged-in non-staff user sending an invalid body can receive HTTP 400 validation errors before 403.",
     "Trên endpoint <code>POST</code> có <code>@PreAuthorize(\"hasRole('STAFF')\")</code> và <code>@Valid @RequestBody</code>, thành viên thường gửi thân JSON lỗi có thể nhận HTTP 400 theo trường trước khi gặp 403."
    ],
    [
     "The React client should clear auth state and redirect to <code>/login</code> on both HTTP 401 and HTTP 403 responses, because both mean the user's token has expired.",
     "Phía React nên xoá trạng thái đăng nhập và đẩy người dùng về <code>/login</code> cho cả hai mã HTTP 401 lẫn 403, vì cả hai đều báo hiệu token đã hết hạn."
    ],
    [
     "Any <code>@Bean</code> returning <code>CorsConfigurationSource</code> is automatically picked up by <code>.cors(Customizer.withDefaults())</code> regardless of the bean's method name.",
     "Bất kỳ <code>@Bean</code> nào trả về <code>CorsConfigurationSource</code> đều được <code>.cors(Customizer.withDefaults())</code> tự tìm thấy mà không phụ thuộc vào tên phương thức tạo bean."
    ],
    [
     "Enabling <code>allowCredentials(true)</code> automatically allows custom request headers such as <code>X-Requested-With</code> during CORS preflight checks without listing them in <code>allowedHeaders</code>.",
     "Bật <code>allowCredentials(true)</code> sẽ tự động cho phép các header tuỳ biến như <code>X-Requested-With</code> đi qua bước preflight CORS mà không cần khai báo trong <code>allowedHeaders</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Reflected origins with credentials let any same-site page (including another port or compromised sibling subdomain, which <code>SameSite=Strict</code> still treats as the same site) read responses from credentialed requests; and Spring MVC binds and validates <code>@Valid @RequestBody</code> before method-level <code>@PreAuthorize</code> runs. By contrast, 403 means authenticated-but-forbidden (do not log out), custom headers must be listed in <code>allowedHeaders</code>, and Spring Security's default CORS lookup expects the bean name <code>corsConfigurationSource</code>.",
   "gtVi": "Phản chiếu mọi origin kèm credentials cho phép trang cùng site (kể cả khác cổng hay subdomain anh em bị chiếm, vốn vẫn vượt qua <code>SameSite=Strict</code>) đọc phản hồi từ endpoint dùng cookie; ngoài ra Spring MVC kiểm <code>@Valid @RequestBody</code> trước khi <code>@PreAuthorize</code> ở mức phương thức chạy. Ngược lại, 403 là thiếu quyền (không được đăng xuất), header tuỳ biến phải khai trong <code>allowedHeaders</code>, và cấu hình mặc định của Spring Security tìm đúng tên bean <code>corsConfigurationSource</code>."
  },
  {
   "ch": 21,
   "nguon": "sb-21-4-deploy-spa-api",
   "en": "A React build and Spring API are deployed behind nginx at <code>http://gear.test:8080</code> (same origin). In <code>nginx.conf</code>, the <code>/api/</code> block has:<pre><code>location /api/ {\n    proxy_pass http://api:8090;\n    proxy_set_header Host $host;\n}</code></pre><code>GET /api/gear</code> works, but <code>POST /api/auth/login</code> fails with <code>403 Invalid CORS request</code>. Why, and what fixes it?",
   "vi": "Bản build React và API Spring được triển khai sau nginx ở địa chỉ <code>http://gear.test:8080</code> (cùng origin). Trong <code>nginx.conf</code>, khối <code>/api/</code> viết:<pre><code>location /api/ {\n    proxy_pass http://api:8090;\n    proxy_set_header Host $host;\n}</code></pre><code>GET /api/gear</code> chạy được nhưng <code>POST /api/auth/login</code> trả <code>403 Invalid CORS request</code>. Vì sao, và sửa thế nào?",
   "pa": [
    [
     "<code>$host</code> drops <code>:8080</code>, making Spring treat the same-origin POST as cross-origin; switch to <code>Host $http_host</code>.",
     "<code>$host</code> bỏ mất cổng <code>:8080</code> nên Spring coi POST cùng origin là khác origin; đổi sang <code>Host $http_host</code>."
    ],
    [
     "Browsers omit the <code>Origin</code> header on same-origin <code>POST</code> requests, which causes Spring's CORS filter to reject them with 403; add <code>proxy_set_header Origin \"*\";</code> in nginx.",
     "Trình duyệt bỏ header <code>Origin</code> trên các lệnh <code>POST</code> cùng origin khiến bộ lọc CORS của Spring từ chối với 403; thêm <code>proxy_set_header Origin \"*\";</code> trong nginx."
    ],
    [
     "<code>proxy_pass http://api:8090;</code> without a trailing slash turns <code>POST</code> into <code>OPTIONS</code>; add a trailing slash.",
     "<code>proxy_pass http://api:8090;</code> thiếu gạch chéo cuối biến <code>POST</code> thành <code>OPTIONS</code>; cần thêm dấu gạch chéo."
    ],
    [
     "<code>Cache-Control: no-cache</code> on <code>location /</code> blocks JSON bodies to <code>/api/</code>; move <code>try_files</code> into <code>/api/</code>.",
     "<code>Cache-Control: no-cache</code> ở <code>location /</code> chặn thân JSON sang <code>/api/</code>; dời <code>try_files</code> vào <code>/api/</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Browsers attach an <code>Origin</code> header to every <code>POST</code>, even same-origin ones; Spring checks whether a request is cross-origin by comparing <code>Origin</code> to the incoming request's host and port. Because nginx's <code>$host</code> drops <code>:8080</code>, Spring sees port 80 versus port 8080 and rejects it with 403; forwarding <code>$http_host</code> preserves the original host and port.",
   "gtVi": "Trình duyệt gửi header <code>Origin</code> trên mọi lệnh <code>POST</code> kể cả cùng origin, và Spring xác định có khác origin không bằng cách so <code>Origin</code> với host và cổng của request. Do <code>$host</code> của nginx làm mất <code>:8080</code>, Spring thấy cổng 80 khác cổng 8080 nên chặn 403; đổi sang <code>$http_host</code> sẽ giữ nguyên cả tên máy lẫn cổng."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Implement a bounded, deterministic in-memory cache with TTL, LRU eviction, negative-caching protection, and Micrometer-style counters—modeling the caching behavior from Chapters 13 and 15 without any external libraries.</p><p>Complete the nested class <code>TtlLruCache</code> with constructor <code>TtlLruCache(int capacity, long defaultTtlMs)</code> (assume <code>capacity &gt;= 1</code>, <code>defaultTtlMs &gt; 0</code>) and four methods:</p><ul><li><code>String getOrLoad(String key, long nowMs, Function&lt;String, String&gt; loader, Long ttlOverrideMs)</code>:<ul><li>An entry is <b>live</b> if and only if <code>expiresAtMs &gt; nowMs</code>; if <code>expiresAtMs &lt;= nowMs</code>, it is expired.</li><li>If <code>key</code> is present and live: increment <code>hits</code>, mark <code>key</code> as most recently used (LRU), and return its value without calling <code>loader</code>.</li><li>Otherwise (missing or expired): if present and expired, remove it (do <em>not</em> increment <code>evictions</code>); increment <code>misses</code>; call <code>String loaded = loader.apply(key)</code>.</li><li><b>Negative-caching guard</b>: if <code>loaded == null</code>, do not store anything, do not increment <code>puts</code>, and return <code>null</code>.</li><li>Determine <code>ttl = (ttlOverrideMs != null) ? ttlOverrideMs : defaultTtlMs</code>. If <code>ttl &lt;= 0</code>, do not store anything, do not increment <code>puts</code>, and return <code>loaded</code>.</li><li>Before storing, remove all entries currently expired at <code>nowMs</code> (do <em>not</em> count these in <code>evictions</code>). If the cache size is still <code>&gt;= capacity</code>, remove the least-recently-used live entry and increment <code>evictions</code>.</li><li>Store <code>new Entry(loaded, nowMs + ttl)</code> as most recently used, increment <code>puts</code>, and return <code>loaded</code>.</li></ul></li><li><code>boolean evict(String key)</code>: remove <code>key</code> if present (do not increment <code>evictions</code>); return <code>true</code> if removed, <code>false</code> otherwise.</li><li><code>int purgeExpired(long nowMs)</code>: remove all entries with <code>expiresAtMs &lt;= nowMs</code> (do not increment <code>evictions</code>) and return how many were removed.</li><li><code>Stats stats(long nowMs)</code>: return <code>new Stats(hits, misses, puts, evictions, liveCount)</code> where <code>liveCount</code> is the number of stored entries with <code>expiresAtMs &gt; nowMs</code>.</li></ul>",
   "vi": "<p>Cài đặt một bộ nhớ đệm (cache) có giới hạn kích thước, chạy tất định trong bộ nhớ, hỗ trợ TTL, loại bỏ theo LRU, chống cache giá trị rỗng và thống kê hit/miss kiểu Micrometer—mô phỏng phần cache của Chương 13 và 15 chỉ bằng Java chuẩn.</p><p>Hoàn thiện lớp lồng <code>TtlLruCache</code> với constructor <code>TtlLruCache(int capacity, long defaultTtlMs)</code> (giả sử <code>capacity &gt;= 1</code>, <code>defaultTtlMs &gt; 0</code>) và bốn phương thức:</p><ul><li><code>String getOrLoad(String key, long nowMs, Function&lt;String, String&gt; loader, Long ttlOverrideMs)</code>:<ul><li>Một mục còn <b>hiệu lực</b> khi và chỉ khi <code>expiresAtMs &gt; nowMs</code>; nếu <code>expiresAtMs &lt;= nowMs</code> thì coi như đã hết hạn.</li><li>Nếu <code>key</code> có sẵn và còn hiệu lực: tăng <code>hits</code>, cập nhật <code>key</code> thành vừa dùng gần nhất (LRU), và trả về giá trị mà không gọi <code>loader</code>.</li><li>Ngược lại (không có hoặc đã hết hạn): nếu đang có mà hết hạn thì xoá đi (<em>không</em> tăng <code>evictions</code>); tăng <code>misses</code>; gọi <code>String loaded = loader.apply(key)</code>.</li><li><b>Chống cache rỗng</b>: nếu <code>loaded == null</code> thì không lưu, không tăng <code>puts</code>, trả về <code>null</code>.</li><li>Tính <code>ttl = (ttlOverrideMs != null) ? ttlOverrideMs : defaultTtlMs</code>. Nếu <code>ttl &lt;= 0</code> thì không lưu, không tăng <code>puts</code>, trả về <code>loaded</code>.</li><li>Trước khi lưu, dọn mọi mục đã hết hạn tại <code>nowMs</code> (<em>không</em> cộng vào <code>evictions</code>). Nếu số phần tử vẫn <code>&gt;= capacity</code> thì loại mục còn sống ít được dùng gần đây nhất (LRU) và tăng <code>evictions</code>.</li><li>Lưu <code>new Entry(loaded, nowMs + ttl)</code> ở vị trí vừa dùng gần nhất, tăng <code>puts</code> và trả về <code>loaded</code>.</li></ul></li><li><code>boolean evict(String key)</code>: xoá <code>key</code> nếu tồn tại (không tăng <code>evictions</code>); trả <code>true</code> nếu đã xoá, ngược lại <code>false</code>.</li><li><code>int purgeExpired(long nowMs)</code>: xoá mọi mục có <code>expiresAtMs &lt;= nowMs</code> (không tăng <code>evictions</code>) và trả về số mục đã xoá.</li><li><code>Stats stats(long nowMs)</code>: trả về <code>new Stats(hits, misses, puts, evictions, liveCount)</code> với <code>liveCount</code> là số mục đang lưu có <code>expiresAtMs &gt; nowMs</code>.</li></ul>",
   "cho": "import java.util.*;\nimport java.util.function.Function;\n\npublic class PT3A {\n    record Entry(String value, long expiresAtMs) {}\n    record Stats(int hits, int misses, int puts, int evictions, int size) {}\n\n    static String fmt(Stats s) {\n        double total = s.hits() + s.misses();\n        double ratio = total == 0 ? 0.0 : (s.hits() * 100.0) / total;\n        return String.format(Locale.ROOT, \"hits=%d misses=%d puts=%d evictions=%d size=%d hitRate=%.1f%%\",\n                s.hits(), s.misses(), s.puts(), s.evictions(), s.size(), ratio);\n    }",
   "viet": "    static class TtlLruCache {\n        TtlLruCache(int capacity, long defaultTtlMs) {\n            // write your solution here\n        }\n\n        String getOrLoad(String key, long nowMs, Function<String, String> loader, Long ttlOverrideMs) {\n            // write your solution here\n            return null;\n        }\n\n        boolean evict(String key) {\n            // write your solution here\n            return false;\n        }\n\n        int purgeExpired(long nowMs) {\n            // write your solution here\n            return 0;\n        }\n\n        Stats stats(long nowMs) {\n            // write your solution here\n            return new Stats(0, 0, 0, 0, 0);\n        }\n    }",
   "chay": "    public static void main(String[] args) {\n        Map<String, String> db = new LinkedHashMap<>();\n        db.put(\"IOT-01\", \"Lab IoT\");\n        db.put(\"NET-02\", \"Lab Net\");\n        db.put(\"AI-03\", \"Lab AI\");\n        db.put(\"HW-04\", \"Lab HW\");\n        int[] loads = {0};\n        Function<String, String> loader = k -> {\n            loads[0]++;\n            return db.get(k);\n        };\n\n        // Case 1: basic miss/hit + LRU ordering on capacity 2\n        TtlLruCache c = new TtlLruCache(2, 1000L);\n        System.out.println(\"1a:\" + c.getOrLoad(\"IOT-01\", 0, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"1b:\" + c.getOrLoad(\"IOT-01\", 200, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"1c:\" + c.getOrLoad(\"NET-02\", 300, loader, null) + \" loads=\" + loads[0]);\n        // Hit IOT-01 so NET-02 becomes LRU\n        System.out.println(\"1d:\" + c.getOrLoad(\"IOT-01\", 400, loader, null) + \" loads=\" + loads[0]);\n        // Insert AI-03 -> must evict NET-02, keeping IOT-01\n        System.out.println(\"1e:\" + c.getOrLoad(\"AI-03\", 500, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"1f:\" + c.getOrLoad(\"IOT-01\", 600, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"1g:\" + c.getOrLoad(\"NET-02\", 700, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"1s:\" + fmt(c.stats(700)));\n\n        // Case 2: exact expiry boundary (expiresAtMs == nowMs is expired)\n        db.put(\"IOT-01\", \"Lab IoT v2\");\n        System.out.println(\"2a:\" + c.getOrLoad(\"IOT-01\", 1000, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"2b:\" + c.getOrLoad(\"IOT-01\", 1999, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"2s:\" + fmt(c.stats(1999)));\n\n        // Case 3: negative-caching guard (null) and non-positive TTL override\n        System.out.println(\"3a:\" + c.getOrLoad(\"NOPE-1\", 2000, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"3b:\" + c.getOrLoad(\"NOPE-1\", 2050, loader, null) + \" loads=\" + loads[0]);\n        System.out.println(\"3c:\" + c.getOrLoad(\"HW-04\", 2100, loader, 0L) + \" loads=\" + loads[0]);\n        System.out.println(\"3d:\" + c.getOrLoad(\"HW-04\", 2150, loader, -50L) + \" loads=\" + loads[0]);\n        System.out.println(\"3s:\" + fmt(c.stats(2150)));\n\n        // Case 4: expired slot reclaimed before capacity eviction + explicit evict + purgeExpired\n        TtlLruCache c2 = new TtlLruCache(2, 1000L);\n        c2.getOrLoad(\"IOT-01\", 0, loader, 500L); // expires at 500\n        c2.getOrLoad(\"NET-02\", 100, loader, 2000L); // expires at 2100\n        // At t=500, IOT-01 is expired -> inserting AI-03 must purge IOT-01, NOT count a capacity eviction\n        c2.getOrLoad(\"AI-03\", 500, loader, 1000L); // expires at 1500\n        System.out.println(\"4a:\" + fmt(c2.stats(500)));\n        System.out.println(\"4b:\" + fmt(c2.stats(1600)));\n        System.out.println(\"4c:evict=\" + c2.evict(\"NET-02\") + \",\" + c2.evict(\"MISSING\"));\n        System.out.println(\"4d:purged=\" + c2.purgeExpired(1600));\n        System.out.println(\"4e:\" + fmt(c2.stats(1600)));\n    }\n}",
   "giai": "    static class TtlLruCache {\n        private final int capacity;\n        private final long defaultTtlMs;\n        private final LinkedHashMap<String, Entry> map;\n        private int hits;\n        private int misses;\n        private int puts;\n        private int evictions;\n\n        TtlLruCache(int capacity, long defaultTtlMs) {\n            this.capacity = capacity;\n            this.defaultTtlMs = defaultTtlMs;\n            this.map = new LinkedHashMap<>(16, 0.75f, true);\n        }\n\n        String getOrLoad(String key, long nowMs, Function<String, String> loader, Long ttlOverrideMs) {\n            Entry existing = map.get(key);\n            if (existing != null) {\n                if (existing.expiresAtMs() > nowMs) {\n                    hits++;\n                    return existing.value();\n                }\n                map.remove(key);\n            }\n            misses++;\n            String loaded = loader.apply(key);\n            if (loaded == null) {\n                return null;\n            }\n            long ttl = ttlOverrideMs != null ? ttlOverrideMs : defaultTtlMs;\n            if (ttl <= 0) {\n                return loaded;\n            }\n            purgeExpired(nowMs);\n            if (map.size() >= capacity) {\n                String lruKey = map.keySet().iterator().next();\n                map.remove(lruKey);\n                evictions++;\n            }\n            map.put(key, new Entry(loaded, nowMs + ttl));\n            puts++;\n            return loaded;\n        }\n\n        boolean evict(String key) {\n            return map.remove(key) != null;\n        }\n\n        int purgeExpired(long nowMs) {\n            int removed = 0;\n            Iterator<Map.Entry<String, Entry>> it = map.entrySet().iterator();\n            while (it.hasNext()) {\n                if (it.next().getValue().expiresAtMs() <= nowMs) {\n                    it.remove();\n                    removed++;\n                }\n            }\n            return removed;\n        }\n\n        Stats stats(long nowMs) {\n            int live = 0;\n            for (Entry e : map.values()) {\n                if (e.expiresAtMs() > nowMs) {\n                    live++;\n                }\n            }\n            return new Stats(hits, misses, puts, evictions, live);\n        }\n    }",
   "rubric": [
    [
     "hit-ttl",
     "Correct hit/miss tracking and strict expiry check (expiresAtMs > nowMs) without calling loader on hit",
     "Đếm hit/miss và kiểm tra hết hạn chặt (expiresAtMs > nowMs) đúng, không gọi loader khi trúng cache",
     1
    ],
    [
     "lru-order",
     "True LRU eviction refreshing recency on cache hits and evicting the least-recently-used live entry",
     "Loại đúng theo LRU: cập nhật thứ tự dùng gần nhất khi trúng cache và loại mục ít dùng nhất khi đầy",
     1
    ],
    [
     "guards",
     "Skips caching null values and non-positive TTL overrides without incrementing puts",
     "Không lưu giá trị null hoặc TTL <= 0 và không tăng bộ đếm puts",
     1
    ],
    [
     "purge-stats",
     "Purges expired entries before capacity eviction without counting them as evictions, and reports accurate live size in stats",
     "Dọn mục hết hạn trước khi loại vì đầy (không cộng vào evictions), hỗ trợ evict/purgeExpired và trả đúng số mục còn sống trong stats",
     1
    ]
   ],
   "sai": [
    [
     "fifo-instead-of-lru",
     "this.map = new LinkedHashMap<>(16, 0.75f, true);",
     "this.map = new LinkedHashMap<>(16, 0.75f, false);"
    ],
    [
     "wrong-expiry-boundary",
     "if (existing.expiresAtMs() > nowMs) {",
     "if (existing.expiresAtMs() >= nowMs) {"
    ],
    [
     "caches-null-values",
     "if (loaded == null) {\n                return null;\n            }",
     "if (loaded == null) {\n                map.put(key, new Entry(null, nowMs + defaultTtlMs));\n                puts++;\n                return null;\n            }"
    ],
    [
     "no-purge-before-eviction",
     "purgeExpired(nowMs);\n            if (map.size() >= capacity) {",
     "if (map.size() >= capacity) {"
    ],
    [
     "stats-counts-expired",
     "int live = 0;\n            for (Entry e : map.values()) {\n                if (e.expiresAtMs() > nowMs) {\n                    live++;\n                }\n            }\n            return new Stats(hits, misses, puts, evictions, live);",
     "return new Stats(hits, misses, puts, evictions, map.size());"
    ]
   ],
   "dung": [
    [
     "manual-lru-reinsert",
     "this.map = new LinkedHashMap<>(16, 0.75f, true);\n        }\n\n        String getOrLoad(String key, long nowMs, Function<String, String> loader, Long ttlOverrideMs) {\n            Entry existing = map.get(key);\n            if (existing != null) {\n                if (existing.expiresAtMs() > nowMs) {\n                    hits++;\n                    return existing.value();\n                }",
     "this.map = new LinkedHashMap<>();\n        }\n\n        String getOrLoad(String key, long nowMs, Function<String, String> loader, Long ttlOverrideMs) {\n            Entry existing = map.get(key);\n            if (existing != null) {\n                if (existing.expiresAtMs() > nowMs) {\n                    map.remove(key);\n                    map.put(key, existing);\n                    hits++;\n                    return existing.value();\n                }"
    ]
   ],
   "ket_qua": "1a:Lab IoT loads=1\n1b:Lab IoT loads=1\n1c:Lab Net loads=2\n1d:Lab IoT loads=2\n1e:Lab AI loads=3\n1f:Lab IoT loads=3\n1g:Lab Net loads=4\n1s:hits=3 misses=4 puts=4 evictions=2 size=2 hitRate=42.9%\n2a:Lab IoT v2 loads=5\n2b:Lab IoT v2 loads=5\n2s:hits=4 misses=5 puts=5 evictions=2 size=1 hitRate=44.4%\n3a:null loads=6\n3b:null loads=7\n3c:Lab HW loads=8\n3d:Lab HW loads=9\n3s:hits=4 misses=9 puts=5 evictions=2 size=0 hitRate=30.8%\n4a:hits=0 misses=3 puts=3 evictions=0 size=2 hitRate=0.0%\n4b:hits=0 misses=3 puts=3 evictions=0 size=1 hitRate=0.0%\n4c:evict=true,false\n4d:purged=1\n4e:hits=0 misses=3 puts=3 evictions=0 size=0 hitRate=0.0%"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Implement a deterministic simulator for the <b>transactional outbox relay + idempotent consumer + retry/DLQ</b> pattern from Chapter 14 (Lessons 14.4 and 14.5).</p><p>Complete <code>static Summary simulate(List&lt;OutboxRow&gt; initialRows, List&lt;BrokerRule&gt; rules, List&lt;DispatchStep&gt; steps, int batchSize, int maxRetries, long initialBackoffMs)</code>:</p><ul><li>Each input <code>OutboxRow</code> starts in state <code>PENDING</code> with <code>attempts = 0</code> and its given <code>nextAttemptAtMs</code>. Maintain an empty set of processed <code>msgId</code> values for the idempotent consumer.</li><li>Process each <code>DispatchStep</code> in order at timestamp <code>step.nowMs()</code>:<ul><li>Select up to <code>batchSize</code> rows that satisfy <b>all three</b> conditions: <code>committed == true</code>, state is <code>PENDING</code>, and <code>nextAttemptAtMs &lt;= step.nowMs()</code>, ordered by <code>id</code> ascending. (Rows with <code>committed == false</code> must never be dispatched.)</li><li>For each selected row in ascending <code>id</code> order:<ul><li>Increment <code>row.attempts</code> and <code>totalDeliveries</code>.</li><li><b>Idempotent consumer check first</b>: if <code>processedMsgIds</code> already contains <code>row.msgId()</code>, increment <code>duplicatesSkipped</code>; if <code>step.crashAfterSend()</code> is true, stop this tick immediately (leaving the row <code>PENDING</code>), otherwise mark the row <code>SENT</code>.</li><li>Otherwise, find the first <code>BrokerRule</code> in <code>rules</code> whose <code>payloadPrefix</code> matches <code>row.payload().startsWith(rule.payloadPrefix())</code> (if none matches, <code>failTimes = 0</code>).</li><li>Delivery <b>fails</b> if <code>row.attempts &lt;= failTimes</code>:<ul><li>Boot 4 retry semantics: a row gets 1 initial attempt plus up to <code>maxRetries</code> retries (<code>1 + maxRetries</code> total attempts). If <code>row.attempts &gt; maxRetries</code>, mark the row <code>DEAD</code> and append <code>row.msgId()</code> to <code>dlqMsgIds</code>.</li><li>Otherwise keep it <code>PENDING</code> and schedule exponential backoff: <code>nextAttemptAtMs = step.nowMs() + (initialBackoffMs &lt;&lt; (row.attempts - 1))</code>.</li><li><code>step.crashAfterSend()</code> is ignored on failed deliveries; continue processing the remaining rows in this tick.</li></ul></li><li>Delivery <b>succeeds</b> if <code>row.attempts &gt; failTimes</code>:<ul><li>Add <code>row.msgId()</code> to <code>processedMsgIds</code> and increment <code>uniqueProcessed</code>.</li><li>If <code>step.crashAfterSend()</code> is true, the relay crashes right before marking <code>SENT</code>: leave the row <code>PENDING</code> (keeping its current <code>nextAttemptAtMs</code>) and stop processing the rest of this tick immediately.</li><li>Otherwise mark the row <code>SENT</code>.</li></ul></li></ul></li></ul></li><li>After all steps finish, return <code>Summary(sentRows, deadRows, pendingCommittedRows, totalDeliveries, uniqueProcessed, duplicatesSkipped, dlqMsgIds)</code>, where <code>pendingCommittedRows</code> counts only <code>committed == true</code> rows still in <code>PENDING</code>.</li></ul>",
   "vi": "<p>Cài đặt bộ mô phỏng tất định cho mẫu <b>transactional outbox relay + consumer idempotent + retry/DLQ</b> ở Chương 14 (Bài 14.4 và 14.5).</p><p>Hoàn thiện hàm <code>static Summary simulate(List&lt;OutboxRow&gt; initialRows, List&lt;BrokerRule&gt; rules, List&lt;DispatchStep&gt; steps, int batchSize, int maxRetries, long initialBackoffMs)</code>:</p><ul><li>Mỗi <code>OutboxRow</code> ban đầu ở trạng thái <code>PENDING</code>, <code>attempts = 0</code> và giữ <code>nextAttemptAtMs</code> đã cho. Consumer giữ một tập rỗng <code>processedMsgIds</code> để chống xử lý trùng theo <code>msgId</code>.</li><li>Xử lý lần lượt từng <code>DispatchStep</code> ở mốc <code>step.nowMs()</code>:<ul><li>Chọn tối đa <code>batchSize</code> dòng thoả <b>cả ba</b> điều kiện: <code>committed == true</code>, trạng thái là <code>PENDING</code> và <code>nextAttemptAtMs &lt;= step.nowMs()</code>, sắp theo <code>id</code> tăng dần. (Dòng có <code>committed == false</code> tuyệt đối không được gửi.)</li><li>Với từng dòng đã chọn theo thứ tự <code>id</code> tăng dần:<ul><li>Tăng <code>row.attempts</code> và <code>totalDeliveries</code>.</li><li><b>Kiểm chống trùng trước</b>: nếu <code>processedMsgIds</code> đã chứa <code>row.msgId()</code>, tăng <code>duplicatesSkipped</code>; nếu <code>step.crashAfterSend()</code> là true thì dừng ngay lượt quét này (giữ dòng ở <code>PENDING</code>), ngược lại đánh dấu dòng là <code>SENT</code>.</li><li>Ngược lại, tìm <code>BrokerRule</code> đầu tiên trong <code>rules</code> mà <code>row.payload().startsWith(rule.payloadPrefix())</code> (không khớp cái nào thì <code>failTimes = 0</code>).</li><li>Giao tin <b>thất bại</b> nếu <code>row.attempts &lt;= failTimes</code>:<ul><li>Theo quy tắc retry của Boot 4: một dòng có 1 lần đầu cộng tối đa <code>maxRetries</code> lần thử lại (tổng <code>1 + maxRetries</code> lần). Nếu <code>row.attempts &gt; maxRetries</code>, đánh dấu dòng là <code>DEAD</code> và thêm <code>row.msgId()</code> vào <code>dlqMsgIds</code>.</li><li>Ngược lại giữ <code>PENDING</code> và đặt backoff nhân đôi: <code>nextAttemptAtMs = step.nowMs() + (initialBackoffMs &lt;&lt; (row.attempts - 1))</code>.</li><li>Bỏ qua <code>step.crashAfterSend()</code> khi giao thất bại và tiếp tục xử lý các dòng còn lại trong lượt quét này.</li></ul></li><li>Giao tin <b>thành công</b> nếu <code>row.attempts &gt; failTimes</code>:<ul><li>Thêm <code>row.msgId()</code> vào <code>processedMsgIds</code> và tăng <code>uniqueProcessed</code>.</li><li>Nếu <code>step.crashAfterSend()</code> là true, relay sập ngay trước khi đánh dấu <code>SENT</code>: giữ dòng ở <code>PENDING</code> (giữ nguyên <code>nextAttemptAtMs</code>) và dừng ngay phần còn lại của lượt quét này.</li><li>Ngược lại đánh dấu dòng là <code>SENT</code>.</li></ul></li></ul></li></ul></li><li>Sau khi chạy hết mọi bước, trả về <code>Summary(sentRows, deadRows, pendingCommittedRows, totalDeliveries, uniqueProcessed, duplicatesSkipped, dlqMsgIds)</code>, trong đó <code>pendingCommittedRows</code> chỉ đếm các dòng có <code>committed == true</code> vẫn còn <code>PENDING</code>.</li></ul>",
   "cho": "import java.util.*;\n\npublic class PT3B {\n    record OutboxRow(long id, String msgId, String payload, boolean committed, long nextAttemptAtMs) {}\n    record BrokerRule(String payloadPrefix, int failTimes) {}\n    record DispatchStep(long nowMs, boolean crashAfterSend) {}\n    record Summary(int sentRows, int deadRows, int pendingCommittedRows,\n                   int totalDeliveries, int uniqueProcessed, int duplicatesSkipped,\n                   List<String> dlqMsgIds) {}\n\n    static String fmt(String label, Summary s) {\n        return String.format(Locale.ROOT,\n                \"%s: sent=%d dead=%d pending=%d deliveries=%d unique=%d dup=%d dlq=%s\",\n                label, s.sentRows(), s.deadRows(), s.pendingCommittedRows(),\n                s.totalDeliveries(), s.uniqueProcessed(), s.duplicatesSkipped(), s.dlqMsgIds());\n    }",
   "viet": "    static Summary simulate(List<OutboxRow> initialRows, List<BrokerRule> rules,\n                            List<DispatchStep> steps, int batchSize,\n                            int maxRetries, long initialBackoffMs) {\n        // write your solution here\n        return new Summary(0, 0, 0, 0, 0, 0, List.of());\n    }",
   "chay": "    public static void main(String[] args) {\n        List<BrokerRule> rules = List.of(\n                new BrokerRule(\"tmp2-\", 2),\n                new BrokerRule(\"poison-\", 99)\n        );\n\n        // Scenario 1: committed vs uncommitted + batchSize limit + ascending id order\n        List<OutboxRow> s1Rows = List.of(\n                new OutboxRow(3, \"m3\", \"ok-3\", true, 0),\n                new OutboxRow(1, \"m1\", \"ok-1\", true, 0),\n                new OutboxRow(2, \"m2\", \"ok-2\", false, 0),\n                new OutboxRow(4, \"m4\", \"ok-4\", true, 0)\n        );\n        System.out.println(fmt(\"S1-batch1\", simulate(s1Rows, rules, List.of(new DispatchStep(100, false)), 2, 2, 500)));\n        System.out.println(fmt(\"S1-batch2\", simulate(s1Rows, rules,\n                List.of(new DispatchStep(100, false), new DispatchStep(200, false)), 2, 2, 500)));\n\n        // Scenario 2: transient failure with exponential backoff (500ms, then 1000ms) & Boot 4 maxRetries=2 (3 attempts)\n        List<OutboxRow> s2Rows = List.of(\n                new OutboxRow(10, \"m-tmp\", \"tmp2-booking\", true, 0),\n                new OutboxRow(11, \"m-bad\", \"poison-booking\", true, 0)\n        );\n        // Ticks at 0 (fail #1 -> +500), 400 (too early), 500 (fail #2 -> +1000), 1200 (too early for +1000, would run if linear +500), 1500 (attempt #3: tmp2 succeeds, poison -> DEAD)\n        List<DispatchStep> s2Steps = List.of(\n                new DispatchStep(0, false),\n                new DispatchStep(400, false),\n                new DispatchStep(500, false),\n                new DispatchStep(1200, false),\n                new DispatchStep(1500, false)\n        );\n        System.out.println(fmt(\"S2-backoff-1200\", simulate(s2Rows, rules, s2Steps.subList(0, 4), 10, 2, 500)));\n        System.out.println(fmt(\"S2-backoff-1500\", simulate(s2Rows, rules, s2Steps, 10, 2, 500)));\n        // With maxRetries=1 (only 2 attempts), tmp2-booking must also go to DLQ\n        System.out.println(fmt(\"S2-maxRetry1\", simulate(s2Rows, rules, s2Steps, 10, 1, 500)));\n\n        // Scenario 3: crash right after send -> redelivery deduplicated by consumer + remaining batch deferred\n        List<OutboxRow> s3Rows = List.of(\n                new OutboxRow(20, \"m-20\", \"ok-20\", true, 0),\n                new OutboxRow(21, \"m-21\", \"ok-21\", true, 0)\n        );\n        System.out.println(fmt(\"S3-crash-only\", simulate(s3Rows, rules,\n                List.of(new DispatchStep(100, true)), 10, 2, 500)));\n        System.out.println(fmt(\"S3-crash-recover\", simulate(s3Rows, rules,\n                List.of(new DispatchStep(100, true), new DispatchStep(200, false)), 10, 2, 500)));\n\n        // Scenario 4: duplicate msgId across two outbox rows + future nextAttemptAtMs\n        List<OutboxRow> s4Rows = List.of(\n                new OutboxRow(30, \"dup-id\", \"ok-a\", true, 0),\n                new OutboxRow(31, \"dup-id\", \"poison-ignored-on-dup\", true, 0),\n                new OutboxRow(32, \"future-id\", \"ok-future\", true, 5000)\n        );\n        System.out.println(fmt(\"S4-dup-future\", simulate(s4Rows, rules,\n                List.of(new DispatchStep(100, false)), 10, 2, 500)));\n    }\n}",
   "giai": "    static Summary simulate(List<OutboxRow> initialRows, List<BrokerRule> rules,\n                            List<DispatchStep> steps, int batchSize,\n                            int maxRetries, long initialBackoffMs) {\n        class RowState {\n            final OutboxRow row;\n            String state = \"PENDING\";\n            int attempts = 0;\n            long nextAttemptAtMs;\n\n            RowState(OutboxRow row) {\n                this.row = row;\n                this.nextAttemptAtMs = row.nextAttemptAtMs();\n            }\n        }\n\n        List<RowState> rows = new ArrayList<>();\n        for (OutboxRow r : initialRows) {\n            rows.add(new RowState(r));\n        }\n        rows.sort(Comparator.comparingLong(r -> r.row.id()));\n\n        Set<String> processed = new HashSet<>();\n        List<String> dlq = new ArrayList<>();\n        int totalDeliveries = 0;\n        int uniqueProcessed = 0;\n        int duplicatesSkipped = 0;\n\n        for (DispatchStep step : steps) {\n            List<RowState> batch = new ArrayList<>();\n            for (RowState r : rows) {\n                if (r.row.committed() && r.state.equals(\"PENDING\") && r.nextAttemptAtMs <= step.nowMs()) {\n                    batch.add(r);\n                    if (batch.size() == batchSize) {\n                        break;\n                    }\n                }\n            }\n            for (RowState r : batch) {\n                r.attempts++;\n                totalDeliveries++;\n                if (processed.contains(r.row.msgId())) {\n                    duplicatesSkipped++;\n                    if (step.crashAfterSend()) {\n                        break;\n                    }\n                    r.state = \"SENT\";\n                    continue;\n                }\n                int failTimes = 0;\n                for (BrokerRule rule : rules) {\n                    if (r.row.payload().startsWith(rule.payloadPrefix())) {\n                        failTimes = rule.failTimes();\n                        break;\n                    }\n                }\n                if (r.attempts <= failTimes) {\n                    if (r.attempts > maxRetries) {\n                        r.state = \"DEAD\";\n                        dlq.add(r.row.msgId());\n                    } else {\n                        long delay = initialBackoffMs << (r.attempts - 1);\n                        r.nextAttemptAtMs = step.nowMs() + delay;\n                    }\n                } else {\n                    processed.add(r.row.msgId());\n                    uniqueProcessed++;\n                    if (step.crashAfterSend()) {\n                        break;\n                    }\n                    r.state = \"SENT\";\n                }\n            }\n        }\n\n        int sent = 0;\n        int dead = 0;\n        int pending = 0;\n        for (RowState r : rows) {\n            if (r.state.equals(\"SENT\")) {\n                sent++;\n            } else if (r.state.equals(\"DEAD\")) {\n                dead++;\n            } else if (r.row.committed()) {\n                pending++;\n            }\n        }\n        return new Summary(sent, dead, pending, totalDeliveries, uniqueProcessed, duplicatesSkipped, dlq);\n    }",
   "rubric": [
    [
     "poll-filter",
     "Polls only committed PENDING rows due at nowMs in ascending id order respecting batchSize",
     "Chỉ chọn dòng đã commit, đang PENDING và đến hạn tại nowMs theo thứ tự id tăng dần và đúng batchSize",
     1
    ],
    [
     "retry-backoff",
     "Applies Boot 4 maxRetries (1 + maxRetries attempts) with exponential backoff before moving to DLQ",
     "Áp đúng quy tắc retry của Boot 4 (1 + maxRetries lần thử) cùng backoff nhân đôi trước khi đưa vào DLQ",
     1
    ],
    [
     "crash-redelivery",
     "Handles crashAfterSend by leaving row PENDING and stopping the tick, allowing later redelivery",
     "Xử lý crashAfterSend bằng cách giữ dòng ở PENDING và dừng lượt quét để lần sau gửi lại",
     1
    ],
    [
     "idempotent-consumer",
     "Deduplicates redelivered or repeated msgId values before rule execution and counts unique/duplicate deliveries accurately",
     "Khử trùng theo msgId trước khi áp luật lỗi và đếm chính xác tổng lượt giao, lượt xử lý duy nhất và lượt bỏ qua trùng",
     1
    ]
   ],
   "sai": [
    [
     "dispatches-uncommitted",
     "if (r.row.committed() && r.state.equals(\"PENDING\") && r.nextAttemptAtMs <= step.nowMs()) {",
     "if (r.state.equals(\"PENDING\") && r.nextAttemptAtMs <= step.nowMs()) {"
    ],
    [
     "off-by-one-max-retries",
     "if (r.attempts > maxRetries) {",
     "if (r.attempts >= maxRetries) {"
    ],
    [
     "constant-backoff-not-exponential",
     "long delay = initialBackoffMs << (r.attempts - 1);",
     "long delay = initialBackoffMs;"
    ],
    [
     "missing-idempotency-dedup",
     "if (processed.contains(r.row.msgId())) {\n                    duplicatesSkipped++;\n                    if (step.crashAfterSend()) {\n                        break;\n                    }\n                    r.state = \"SENT\";\n                    continue;\n                }",
     "if (false && processed.contains(r.row.msgId())) {\n                    duplicatesSkipped++;\n                    continue;\n                }"
    ],
    [
     "forgets-crash-stops-tick",
     "uniqueProcessed++;\n                    if (step.crashAfterSend()) {\n                        break;\n                    }\n                    r.state = \"SENT\";",
     "uniqueProcessed++;\n                    if (step.crashAfterSend()) {\n                        continue;\n                    }\n                    r.state = \"SENT\";"
    ]
   ],
   "dung": [
    [
     "stream-batch-selection",
     "List<RowState> batch = new ArrayList<>();\n            for (RowState r : rows) {\n                if (r.row.committed() && r.state.equals(\"PENDING\") && r.nextAttemptAtMs <= step.nowMs()) {\n                    batch.add(r);\n                    if (batch.size() == batchSize) {\n                        break;\n                    }\n                }\n            }",
     "List<RowState> batch = rows.stream()\n                    .filter(r -> r.row.committed() && r.state.equals(\"PENDING\") && r.nextAttemptAtMs <= step.nowMs())\n                    .limit(batchSize)\n                    .toList();"
    ]
   ],
   "ket_qua": "S1-batch1: sent=2 dead=0 pending=1 deliveries=2 unique=2 dup=0 dlq=[]\nS1-batch2: sent=3 dead=0 pending=0 deliveries=3 unique=3 dup=0 dlq=[]\nS2-backoff-1200: sent=0 dead=0 pending=2 deliveries=4 unique=0 dup=0 dlq=[]\nS2-backoff-1500: sent=1 dead=1 pending=0 deliveries=6 unique=1 dup=0 dlq=[m-bad]\nS2-maxRetry1: sent=0 dead=2 pending=0 deliveries=4 unique=0 dup=0 dlq=[m-tmp, m-bad]\nS3-crash-only: sent=0 dead=0 pending=2 deliveries=1 unique=1 dup=0 dlq=[]\nS3-crash-recover: sent=2 dead=0 pending=0 deliveries=3 unique=2 dup=1 dlq=[]\nS4-dup-future: sent=2 dead=0 pending=1 deliveries=2 unique=1 dup=1 dlq=[]"
  }
 ]
});
