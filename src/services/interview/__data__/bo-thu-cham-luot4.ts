/**
 * Bộ đo lần hai của máy chấm phủ ý (WEB-24, lượt bốn 22/12/2026).
 *
 * `TAI_LAP`: ba câu của phiên 52 dựng lại theo ảnh chụp (biết chắc các khoá báo thiếu và câu trả lời; khoá còn lại suy ra)
 * — dùng để CHỈNH. `DO_MOI`: viết và chốt TRƯỚC khi sửa máy chấm; nhưng cùng một người viết bộ này và bảng khái niệm nên số
 * đo LẠC QUAN. `DO_SAU`: viết SAU khi chốt máy chấm, chạy một lần, không chỉnh gì theo nó — số đáng tin hơn. Khoá viết
 * theo kiểu ngân hàng AI sinh: phần lớn tiếng Anh, có tên hàm, không có đồng nghĩa riêng.
 */
export interface CauDo {
  ten: string; mustMention: string[]; shouldMention: string[]; redFlags: string[]; synonyms?: Record<string, string[]>; dapAn: string;
  dung: string[]; sai: string[];
}

export const TAI_LAP: CauDo[] = [
  {
    ten: 'worker_threads trao đổi dữ liệu', mustMention: ['message passing', 'parentPort.postMessage', 'message event'], shouldMention: ['structured clone', 'SharedArrayBuffer'], redFlags: [],
    dapAn: 'Worker và luồng chính trao đổi bằng message passing: worker gọi parentPort.postMessage, luồng chính nghe message event. Dữ liệu được sao chép bằng structured clone.',
    dung: ['Worker chạy trên luồng riêng nên không dùng chung biến với luồng chính. Hai bên gửi thông điệp cho nhau: worker gọi postMessage, luồng chính lắng nghe sự kiện message để nhận kết quả.'], sai: [],
  },
  {
    ten: 'thứ tự các callback trong cùng một pha', mustMention: ['FIFO', 'insertion order', 'event loop'], shouldMention: ['phase'], redFlags: [],
    dapAn: 'Mỗi pha của event loop có một hàng đợi FIFO, callback chạy theo insertion order.',
    dung: ['Mỗi pha có hàng đợi riêng, vào trước ra trước. Callback nào đăng ký trước thì chạy trước.'], sai: [],
  },
  {
    ten: 'Promise và setTimeout', mustMention: ['microtask', 'macrotask', 'event loop'], shouldMention: ['call stack', 'drain'], redFlags: [], synonyms: { microtask: ['promise', 'micro task'], macrotask: ['settimeout', 'task queue'] },
    dapAn: 'Callback của Promise là microtask nên chạy trước setTimeout, vốn là macrotask. Event loop rút cạn microtask rồi mới lấy macrotask.',
    dung: ['Promise nằm ở hàng đợi vi tác vụ, được chạy hết trước khi vòng lặp sự kiện lấy tác vụ lớn như setTimeout, nên Promise chạy trước setTimeout.'],
    sai: ['setTimeout chạy trước Promise vì thời gian chờ bằng 0, còn Promise phải chờ mạng trả về.'],
  },
];

export const DO_MOI: CauDo[] = [
  {
    ten: 'HTTP keep-alive', mustMention: ['persistent connection', 'TCP handshake', 'reuse'], shouldMention: ['latency', 'timeout'], redFlags: ['keep-alive giữ trạng thái đăng nhập của người dùng'],
    dapAn: 'Keep-alive giữ persistent connection để nhiều request dùng lại một kết nối, bỏ được TCP handshake mỗi lần nên giảm latency.',
    dung: ['Kết nối được giữ mở sau khi trả lời xong, request sau dùng lại luôn nên khỏi phải bắt tay ba bước lần nữa, độ trễ giảm. Để lâu không dùng thì hết giờ chờ và đóng.', 'The connection stays open so later requests can reuse it, which skips another TCP handshake and cuts latency.'],
    sai: ['Keep-alive giữ trạng thái đăng nhập của người dùng để không phải đăng nhập lại.'],
  },
  {
    ten: 'Hash map va chạm', mustMention: ['collision', 'chaining', 'O(1)'], shouldMention: ['load factor', 'resize'], redFlags: ['hash map luôn O(1)'],
    dapAn: 'Hai khoá rơi cùng bucket là collision; xử lý bằng chaining hoặc open addressing. Trung bình O(1), xấu nhất O(n); load factor cao thì resize.',
    dung: ['Khi hai khoá băm ra cùng một ô thì gọi là đụng độ, thường nối các phần tử thành danh sách ở ô đó. Bình thường tra cứu O(1), nhưng nếu hệ số tải cao thì phải mở rộng bảng.', 'A collision happens when two keys land in the same bucket. Separate chaining keeps a list per bucket. Average lookup is O(1), and the table is resized once the load factor grows.'],
    sai: ['Hash map sắp xếp các khoá theo thứ tự tăng dần nên tìm bằng tìm kiếm nhị phân.'],
  },
  {
    ten: 'TCP và UDP', mustMention: ['reliable', 'ordering', 'connectionless'], shouldMention: ['retransmission', 'streaming'], redFlags: ['UDP đảm bảo thứ tự gói'],
    dapAn: 'TCP reliable, giữ ordering và gửi lại gói mất. UDP connectionless, nhanh hơn, hợp streaming.',
    dung: ['TCP tin cậy, giữ đúng thứ tự gói và gửi lại khi mất gói. UDP không cần thiết lập kết nối nên nhanh, hợp với gọi video, phát trực tiếp.', 'TCP is reliable and delivers data in order, retransmitting lost packets. UDP is connectionless and suits live streaming.'],
    sai: ['UDP đảm bảo thứ tự gói và tự gửi lại khi mất, còn TCP thì không.'],
  },
  {
    ten: 'useEffect dọn dẹp', mustMention: ['cleanup function', 'unmount', 'memory leak'], shouldMention: ['dependency array', 'subscription'], redFlags: ['cleanup chỉ chạy khi component mount'],
    dapAn: 'Effect trả về cleanup function; React gọi nó trước lần chạy effect sau và khi unmount, để tránh memory leak từ subscription.',
    dung: ['Trong effect mình trả về một hàm dọn dẹp, React gọi nó khi component bị gỡ khỏi màn hình hoặc trước lần chạy sau, để huỷ đăng ký và không bị rò rỉ bộ nhớ.', 'Return a cleanup function from the effect. React runs it before the next effect and when the component unmounts, so subscriptions do not cause a memory leak.'],
    sai: ['useEffect chạy trước khi render và không cần dọn dẹp gì vì React tự lo hết.'],
  },
  {
    ten: 'JWT và session', mustMention: ['stateless', 'signature', 'revoke'], shouldMention: ['refresh token', 'expiration'], redFlags: ['JWT được mã hoá nên không ai đọc được payload'],
    dapAn: 'JWT stateless, máy chủ chỉ kiểm signature; đổi lại khó revoke nên dùng expiration ngắn cùng refresh token.',
    dung: ['JWT thì máy chủ không phải lưu gì, chỉ kiểm chữ ký. Nhược điểm là khó thu hồi trước hạn, nên đặt thời gian sống ngắn và có token làm mới.', 'JWTs are stateless: the server only verifies the signature. They are hard to revoke, so keep the expiry short and use refresh tokens.'],
    sai: ['JWT được mã hoá nên không ai đọc được payload, có thể để mật khẩu trong đó.'],
  },
  {
    ten: 'Docker image và container', mustMention: ['image', 'container', 'read-only layer'], shouldMention: ['writable layer', 'shared kernel'], redFlags: ['container có hệ điều hành riêng đầy đủ'],
    dapAn: 'Image là mẫu gồm các read-only layer; container là bản đang chạy, thêm writable layer ở trên, dùng shared kernel với máy chủ.',
    dung: ['Image là khuôn, gồm nhiều lớp chỉ đọc. Container là một bản chạy từ image, có thêm lớp ghi được ở trên cùng và dùng chung nhân với máy chủ.', 'An image is a stack of read-only layers. A container is a running instance with a writable layer on top, sharing the host kernel.'],
    sai: ['Container có hệ điều hành riêng đầy đủ giống máy ảo nên khởi động rất lâu.'],
  },
  {
    ten: 'Khoá ngoại ON DELETE', mustMention: ['cascade', 'referential integrity', 'orphan'], shouldMention: ['restrict', 'set null'], redFlags: [],
    dapAn: 'Foreign key giữ referential integrity. ON DELETE CASCADE xoá dòng con theo, tránh orphan; RESTRICT chặn xoá; SET NULL bỏ liên kết.',
    dung: ['Khoá ngoại giữ toàn vẹn tham chiếu. CASCADE thì xoá cha là xoá luôn con, nên không còn dòng mồ côi. RESTRICT không cho xoá khi còn con.', 'It protects referential integrity. CASCADE deletes the children with the parent so no orphan rows are left, RESTRICT refuses the delete.'],
    sai: ['ON DELETE CASCADE giúp truy vấn nhanh hơn vì nó tạo chỉ mục cho cột.'],
  },
  {
    ten: 'Circuit breaker', mustMention: ['open state', 'half-open', 'cascading failure'], shouldMention: ['fallback', 'threshold'], redFlags: ['circuit breaker thử lại liên tục cho tới khi thành công'],
    dapAn: 'Khi lỗi vượt threshold, breaker sang open state và trả lỗi ngay, tránh cascading failure; sau một lúc half-open để thử lại.',
    dung: ['Lỗi vượt ngưỡng thì cầu dao mở, các lời gọi sau trả lỗi ngay chứ không chờ, nhờ vậy không bị hỏng dây chuyền. Một lúc sau chuyển sang nửa mở để thử vài lời gọi.', 'After failures cross a threshold the breaker goes to the open state and fails fast, which stops cascading failures. Then half-open lets a few trial calls through.'],
    sai: ['Circuit breaker thử lại liên tục cho tới khi thành công.'],
  },
  {
    ten: 'Git merge và rebase', mustMention: ['merge commit', 'linear history', 'rewrite history'], shouldMention: ['shared branch', 'conflict'], redFlags: ['rebase nhánh chung là an toàn'],
    dapAn: 'Merge tạo merge commit và giữ nguyên lịch sử; rebase cho linear history nhưng rewrite history nên không dùng trên shared branch.',
    dung: ['Merge tạo thêm một commit gộp, giữ nguyên lịch sử. Rebase cho lịch sử thẳng nhưng viết lại các commit, nên đừng làm trên nhánh nhiều người dùng chung.', 'Merging adds a merge commit. Rebasing gives a linear history but rewrites commits, so never do it on a shared branch.'],
    sai: ['Rebase và merge cho kết quả lịch sử giống hệt nhau, chỉ khác tên lệnh.'],
  },
  {
    ten: 'Đa hình trong Java', mustMention: ['override', 'runtime', 'dynamic dispatch'], shouldMention: ['overload', 'compile time'], redFlags: ['overload được quyết định lúc chạy'],
    dapAn: 'Override: phương thức nào chạy được quyết định ở runtime nhờ dynamic dispatch. Overload thì chọn ở compile time.',
    dung: ['Lớp con ghi đè phương thức của lớp cha, lúc chạy JVM nhìn đối tượng thật để chọn phương thức. Còn nạp chồng thì trình biên dịch chọn sẵn từ lúc biên dịch.', 'Subclasses override a method and the JVM picks the implementation at runtime by dynamic dispatch. Overloading is resolved at compile time.'],
    sai: ['Đa hình nghĩa là một lớp kế thừa được nhiều lớp cha cùng lúc trong Java.'],
  },
  {
    ten: 'Thứ tự middleware Express', mustMention: ['next()', 'registration order', 'error middleware'], shouldMention: ['authentication', '404 handler'], redFlags: [],
    dapAn: 'Middleware chạy theo registration order, mỗi cái gọi next() để đi tiếp. Error middleware đặt sau route. Xác thực chạy trước route.',
    dung: ['Middleware chạy đúng thứ tự khai báo, cái nào xong thì gọi next() để chuyển tiếp. Middleware xử lý lỗi có bốn tham số và đặt cuối cùng, sau các route.', 'They run in the order they are registered and call next() to continue. The error-handling middleware goes last, after the routes.'],
    sai: ['Middleware xử lý lỗi phải đặt trước route, Express tự sắp xếp lại nên thứ tự không quan trọng.'],
  },
  {
    ten: 'Cache-aside', mustMention: ['cache miss', 'read from database', 'invalidate'], shouldMention: ['TTL', 'stale data'], redFlags: ['ghi vào cache trước rồi mới ghi cơ sở dữ liệu'],
    dapAn: 'Đọc cache trước; cache miss thì read from database rồi ghi vào cache kèm TTL. Khi cập nhật thì ghi cơ sở dữ liệu trước rồi invalidate cache để không có stale data.',
    dung: ['Ứng dụng hỏi cache trước, không có thì lấy từ cơ sở dữ liệu rồi lưu lại kèm thời gian hết hạn. Sửa dữ liệu thì xoá khoá trong cache để không trả dữ liệu cũ.', 'Check the cache first. On a miss, read from the database and store the value with a TTL. On update, invalidate the key so you do not serve stale data.'],
    sai: ['Cache-aside là chép toàn bộ cơ sở dữ liệu vào RAM khi khởi động nên không bao giờ cần đọc đĩa nữa.'],
  },
];

export const DO_SAU: CauDo[] = [
  {
    ten: 'CORS preflight', mustMention: ['preflight', 'OPTIONS', 'Access-Control-Allow-Origin'], shouldMention: ['same-origin', 'custom header'], redFlags: [],
    dapAn: 'Trình duyệt gửi preflight OPTIONS trước request có header lạ; máy chủ trả Access-Control-Allow-Origin.',
    dung: ['Trước khi gửi request thật, trình duyệt hỏi máy chủ bằng một request OPTIONS xem có được phép không. Máy chủ phải trả header Access-Control-Allow-Origin khớp với trang gọi.'],
    sai: ['CORS là lỗi của máy chủ khi quá tải, tăng RAM là hết.'],
  },
  {
    ten: 'Event delegation', mustMention: ['event bubbling', 'parent element', 'event.target'], shouldMention: ['dynamic elements', 'fewer listeners'], redFlags: [],
    dapAn: 'Nhờ event bubbling, gắn một listener ở parent element rồi xem event.target; áp dụng cả cho phần tử thêm sau.',
    dung: ['Sự kiện nổi bọt lên cha nên chỉ cần gắn một hàm ở thẻ cha rồi nhìn event.target để biết con nào được bấm. Phần tử thêm sau cũng chạy luôn, và đỡ phải gắn nhiều hàm.', 'Events bubble up, so you attach one listener to the parent and check event.target. It also works for elements added later.'],
    sai: ['Event delegation là chuyển sự kiện từ trình duyệt sang máy chủ xử lý.'],
  },
  {
    ten: 'Debounce và throttle', mustMention: ['delay until quiet', 'fixed interval', 'fewer calls'], shouldMention: ['search input', 'scroll'], redFlags: [],
    dapAn: 'Debounce chờ tới khi ngừng thao tác mới gọi; throttle gọi tối đa một lần mỗi khoảng cố định.',
    dung: ['Debounce đợi người dùng ngừng gõ một lúc rồi mới gọi, hợp ô tìm kiếm. Throttle thì cứ mỗi khoảng thời gian cố định chỉ gọi một lần, hợp lúc cuộn trang. Cả hai để giảm số lần gọi.'],
    sai: ['Hai cái đều làm hàm chạy nhanh hơn nhờ dùng nhiều luồng.'],
  },
  {
    ten: 'Kubernetes liveness và readiness', mustMention: ['restart container', 'receive traffic', 'probe'], shouldMention: ['Service endpoints', 'startup'], redFlags: [],
    dapAn: 'Liveness probe hỏng thì kubelet restart container; readiness hỏng thì pod thôi receive traffic.',
    dung: ['Liveness hỏng thì kubelet khởi động lại container. Readiness hỏng thì pod chưa bị khởi động lại, chỉ không nhận lưu lượng cho tới khi sẵn sàng.', 'If the liveness probe fails the container is restarted. If readiness fails the pod stops receiving traffic but keeps running.'],
    sai: ['Readiness hỏng thì Kubernetes xoá luôn node.'],
  },
  {
    ten: 'String bất biến Java', mustMention: ['immutable', 'string pool', 'StringBuilder'], shouldMention: ['thread safe', 'hashCode'], redFlags: [],
    dapAn: 'String immutable nên dùng chung được trong string pool và thread safe; nối nhiều thì dùng StringBuilder.',
    dung: ['Chuỗi tạo ra rồi thì không sửa được, mỗi lần nối là sinh đối tượng mới. Nhờ vậy các chuỗi giống nhau dùng chung được trong bể chuỗi. Nối nhiều thì nên dùng StringBuilder.'],
    sai: ['String trong Java sửa được trực tiếp từng ký tự nên nối chuỗi rất nhanh.'],
  },
  {
    ten: 'Unit test tốt', mustMention: ['isolated', 'deterministic', 'fast'], shouldMention: ['arrange act assert', 'one behavior'], redFlags: [],
    dapAn: 'Unit test tốt thì isolated, deterministic, fast, mỗi test kiểm một hành vi.',
    dung: ['Test nên độc lập với nhau, không đụng mạng hay cơ sở dữ liệu, chạy lần nào cũng ra cùng kết quả và chạy nhanh. Mỗi test chỉ kiểm một việc.', 'Each test is isolated, gives the same result every time and runs in milliseconds. It checks a single behavior.'],
    sai: ['Unit test tốt là test gọi cả hệ thống thật và chạy theo đúng thứ tự.'],
  },
  {
    ten: 'nextTick và setImmediate', mustMention: ['process.nextTick', 'setImmediate', 'check phase'], shouldMention: ['starvation', 'current operation'], redFlags: [],
    dapAn: 'process.nextTick chạy trước setImmediate, ngay sau thao tác hiện tại; setImmediate chạy ở check phase.',
    dung: ['nextTick chạy ngay khi thao tác hiện tại xong, trước cả setImmediate. setImmediate phải đợi tới pha check của vòng lặp.'],
    sai: ['setImmediate chạy trước process.nextTick vì tên nó có nghĩa là ngay lập tức, còn check phase là của nextTick.'],
  },
];
