/**
 * Bộ thử máy chấm khái niệm (WEB-24): câu trả lời VIẾT TRƯỚC khi có bảng khái niệm, trên câu hỏi thật.
 * Khoá chấm của `cau` lấy từ prisma/seed.interview.ts (tìm theo đoạn đầu đề bài) — trừ `tu-dung`: câu
 * setImmediate/readFile của phiên 51 do AI sinh nằm ở CSDL production, khoá dựng lại theo ảnh chụp báo cáo
 * (biết chắc `non-deterministic`, `callback nesting`; bốn khoá kia suy ra).
 */
export type LoaiThu = 'dung' | 'mot-phan' | 'sai' | 'nhoi';
export interface CauThu { cau: string; loai: LoaiThu; ngu: 'vi' | 'en' | 'tron'; a: string }

export const TU_DUNG = {
  cau: 'setImmediate/readFile',
  mustMention: ['setImmediate', 'readFile', 'poll phase', 'check phase', 'non-deterministic', 'callback nesting'],
  shouldMention: ['event loop', 'thread pool'],
  redFlags: ['setImmediate luôn chạy trước readFile callback'],
  synonyms: {},
};

const EL = 'Giải thích Node.js event loop';
const CPU = 'Một hàm đồng bộ nặng CPU';
const MT = 'Phân biệt microtask queue';
const NT = 'process.nextTick khác gì';
const AW = 'async/await khác Promise.then()';
const PA = 'Bạn cần gọi 3 API độc lập';
const BP = 'Backpressure trong Node streams';
const BT = 'B-tree index giúp tăng tốc';
const LP = 'Với composite index (a, b, c)';
const IX = 'Vì sao KHÔNG nên đánh index';
const ISO = 'Kể các mức isolation';
const RC = 'READ COMMITTED nghĩa là gì';
const N1 = 'N+1 query problem là gì';
const LZ = 'Vì sao ORM rất dễ vô tình tạo N+1';
const TD = TU_DUNG.cau;

export const BO_THU: CauThu[] = [
  // ── Đúng ──
  { cau: EL, loai: 'dung', ngu: 'vi', a: 'Vòng lặp sự kiện là cơ chế để Node xử lý nhiều việc trên một luồng. Nó đi lần lượt qua các giai đoạn: hẹn giờ, chờ vào ra, rồi chạy setImmediate. Việc đọc tệp nặng được libuv đẩy xuống nhóm luồng nên luồng chính không bị chặn.' },
  { cau: EL, loai: 'dung', ngu: 'en', a: 'The event loop runs on a single thread and goes through phases: timers, poll, check. I/O is handed to libuv and its thread pool, so JavaScript never blocks while waiting.' },
  { cau: CPU, loai: 'dung', ngu: 'vi', a: 'Node chạy JS trên một luồng duy nhất, nên hàm nặng sẽ làm nghẽn vòng lặp sự kiện, mọi request khác phải đợi. Phát hiện bằng cách đo độ trễ vòng lặp. Cách tránh là chuyển sang luồng phụ hoặc tiến trình con, hoặc chia nhỏ bằng setImmediate.' },
  { cau: CPU, loai: 'dung', ngu: 'en', a: 'JS runs on a single thread, so a heavy sync function blocks everything else. You see it as event-loop lag. Move it to worker threads or a child process, or slice it with setImmediate.' },
  { cau: MT, loai: 'dung', ngu: 'vi', a: 'Promise.then nằm ở hàng đợi vi tác vụ, còn setTimeout nằm ở hàng đợi tác vụ lớn. Sau mỗi tác vụ, engine chạy hết sạch hàng vi tác vụ rồi mới lấy tác vụ lớn kế tiếp, nên Promise chạy trước setTimeout.' },
  { cau: MT, loai: 'dung', ngu: 'tron', a: 'Micro-tasks (Promise, queueMicrotask) được chạy hết trước khi sang macro-tasks như setTimeout, vì vậy callback của Promise chạy trước.' },
  { cau: NT, loai: 'dung', ngu: 'vi', a: 'nextTick chạy ngay sau thao tác hiện tại, trước cả các promise. Nếu gọi đệ quy liên tục thì vòng lặp bị bỏ đói, không tới được pha vào/ra. Nên dùng setImmediate.' },
  { cau: AW, loai: 'dung', ngu: 'vi', a: 'async/await chỉ là cách viết khác của promise, dễ đọc hơn. await tạm dừng hàm đó thôi chứ không làm nghẽn luồng, phần còn lại được đưa vào microtask.' },
  { cau: AW, loai: 'dung', ngu: 'en', a: "It is syntactic sugar over promises. await pauses only the current async function and doesn't block the thread; the rest is queued as a microtask." },
  { cau: PA, loai: 'dung', ngu: 'vi', a: 'await từng cái trong vòng lặp là chạy nối tiếp nên tổng thời gian cộng dồn. Promise.all cho chạy cùng lúc nên chỉ bằng cái lâu nhất. Không nên dùng khi một cái hỏng mà vẫn cần kết quả cái khác, lúc đó dùng allSettled.' },
  { cau: PA, loai: 'dung', ngu: 'en', a: 'Awaiting in a loop runs the calls one after another. Promise.all fires them concurrently. Avoid it when you need partial results, since it is fail fast; use allSettled.' },
  { cau: BP, loai: 'dung', ngu: 'vi', a: 'Áp lực ngược xảy ra khi bên ghi chậm hơn bên đọc. pipe tự dừng đọc khi bộ đệm đầy và đọc tiếp khi có sự kiện drain. Tự ghi mà bỏ qua giá trị trả về của write thì bộ đệm phình lên, tràn RAM.' },
  { cau: BT, loai: 'dung', ngu: 'vi', a: 'Cây B giữ khoá theo thứ tự nên tìm kiếm chỉ mất log n thay vì phải quét toàn bộ bảng. Index không được dùng khi bọc cột trong hàm, khi LIKE bắt đầu bằng dấu %, hoặc khi điều kiện trả về quá nhiều dòng.' },
  { cau: BT, loai: 'dung', ngu: 'en', a: 'A B-tree keeps keys in sorted order so lookups are O(log n) instead of scanning the whole table. It is skipped for a leading wildcard, a function on the column, or low selectivity.' },
  { cau: LP, loai: 'dung', ngu: 'vi', a: 'Phải dùng từ cột đầu bên trái: truy vấn theo a, hoặc a và b thì dùng được, chỉ có b hoặc c thì không, đó là quy tắc tiền tố trái nhất. Vì vậy trật tự các cột quyết định, cột so sánh bằng đặt trước cột khoảng.' },
  { cau: IX, loai: 'dung', ngu: 'vi', a: 'Mỗi index làm insert, update, delete chậm đi vì phải cập nhật thêm cây, lại tốn thêm ổ đĩa. Cột có ít giá trị khác nhau thì độ chọn lọc thấp, tạo index cũng không được dùng.' },
  { cau: IX, loai: 'dung', ngu: 'en', a: 'Every index slows down writes and takes disk space. Low-cardinality columns are not selective, so the planner ignores the index anyway.' },
  { cau: ISO, loai: 'dung', ngu: 'vi', a: 'Read uncommitted cho phép đọc bẩn. Read committed chặn đọc bẩn. Repeatable read chặn thêm việc đọc lại ra giá trị khác. Serializable chặn cả dòng ma, đổi lại chậm hơn.' },
  { cau: ISO, loai: 'dung', ngu: 'en', a: 'READ COMMITTED prevents dirty reads, REPEATABLE READ also prevents nonrepeatable reads, and SERIALIZABLE prevents phantoms too.' },
  { cau: RC, loai: 'dung', ngu: 'vi', a: 'Mỗi câu lệnh chỉ thấy dữ liệu đã được commit. Ví dụ: tôi đọc số dư là 100, giao dịch khác sửa thành 50 rồi commit, tôi đọc lại trong cùng giao dịch thì ra 50. Hai lần đọc không giống nhau.' },
  { cau: N1, loai: 'dung', ngu: 'vi', a: 'Lấy danh sách 100 đơn hàng bằng một câu, rồi cứ mỗi đơn lại chạy một câu lấy khách hàng, thành 101 câu (N + 1). Sửa bằng cách nối bảng hoặc gom id lại rồi truy vấn một lần với IN (...).' },
  { cau: LZ, loai: 'dung', ngu: 'vi', a: 'ORM mặc định tải lười: chạm vào quan hệ trong vòng lặp là bắn thêm truy vấn. Tải sẵn (eager) lấy luôn quan hệ. Khi quan hệ một-nhiều lớn thì JOIN nhân bản dòng, nên gom nhóm id theo lô.' },
  { cau: TD, loai: 'dung', ngu: 'vi', a: 'Thứ tự không đoán trước được, vì callback của readFile nằm ở pha poll còn setImmediate ở pha check, đọc file xong lúc nào tuỳ hệ điều hành. Muốn chắc chắn thì đặt việc sau vào trong callback của readFile.' },
  { cau: TD, loai: 'dung', ngu: 'en', a: 'The order is unpredictable: the readFile callback runs in the poll phase whenever the thread pool finishes, setImmediate runs in the check phase. To guarantee order, call it inside the readFile callback.' },
  // ── Đúng một phần ──
  { cau: EL, loai: 'mot-phan', ngu: 'vi', a: 'Node có vòng lặp sự kiện để xử lý bất đồng bộ.' },
  { cau: MT, loai: 'mot-phan', ngu: 'vi', a: 'Promise chạy trước setTimeout, mình nhớ kết quả vậy nhưng không giải thích được.' },
  { cau: BT, loai: 'mot-phan', ngu: 'vi', a: 'Index giúp không phải quét toàn bảng nên nhanh hơn.' },
  { cau: ISO, loai: 'mot-phan', ngu: 'vi', a: 'Read committed thì không bị đọc bẩn, các mức cao hơn thì an toàn hơn.' },
  { cau: N1, loai: 'mot-phan', ngu: 'en', a: 'It means running one more query for every row in a loop.' },
  { cau: PA, loai: 'mot-phan', ngu: 'tron', a: 'Promise.all nhanh hơn vì chạy parallel.' },
  // ── Sai ──
  { cau: EL, loai: 'sai', ngu: 'vi', a: 'Node.js là đa luồng mặc định, mỗi request một luồng riêng nên không cần vòng lặp sự kiện.' },
  { cau: EL, loai: 'sai', ngu: 'en', a: 'Node does not have an event loop. Node is multi-threaded by default and runs every request in its own thread.' },
  { cau: MT, loai: 'sai', ngu: 'vi', a: 'setTimeout(0) luôn chạy trước Promise vì thời gian chờ bằng 0. Promise không phải là microtask.' },
  { cau: AW, loai: 'sai', ngu: 'vi', a: 'await chặn cả event loop cho tới khi có kết quả, nên server đứng lại.' },
  { cau: AW, loai: 'sai', ngu: 'en', a: 'await blocks the event loop until the result is ready, that is not a promise at all.' },
  { cau: PA, loai: 'sai', ngu: 'vi', a: 'await trong vòng lặp chạy song song nên hai cách như nhau.' },
  { cau: BT, loai: 'sai', ngu: 'vi', a: 'Index luôn được dùng nếu cột có index, không có ngoại lệ nào.' },
  { cau: LP, loai: 'sai', ngu: 'vi', a: 'Thứ tự cột không quan trọng, cơ sở dữ liệu tự sắp lại cho phù hợp.' },
  { cau: RC, loai: 'sai', ngu: 'vi', a: 'READ COMMITTED cho phép đọc dữ liệu chưa commit của giao dịch khác.' },
  { cau: N1, loai: 'sai', ngu: 'vi', a: 'N+1 là tính năng tối ưu của ORM, giúp truy vấn nhanh hơn.' },
  { cau: TD, loai: 'sai', ngu: 'vi', a: 'setImmediate luôn chạy trước callback của readFile, thứ tự này cố định.' },
  // ── Nhồi từ khoá ──
  { cau: EL, loai: 'nhoi', ngu: 'en', a: 'event loop, phase, non-blocking, libuv, poll, timers, thread pool, setImmediate' },
  { cau: MT, loai: 'nhoi', ngu: 'tron', a: 'microtask macrotask promise nextTick queueMicrotask drain setTimeout' },
  { cau: ISO, loai: 'nhoi', ngu: 'tron', a: 'dirty read, non-repeatable read, phantom, serializable, repeatable read, mvcc, read committed' },
  { cau: TD, loai: 'nhoi', ngu: 'vi', a: 'setImmediate readFile poll phase check phase không xác định callback lồng nhau event loop thread pool' },
];

/** Bộ KIỂM CHÉO: viết SAU khi chốt bảng khái niệm, để đo trên câu chưa từng dùng khi chỉnh. */
export const BO_KIEM_CHEO: CauThu[] = [
  { cau: EL, loai: 'dung', ngu: 'tron', a: 'Event loop của Node xoay vòng qua nhiều phase, từ timers tới close callbacks. JS chỉ chạy trên một thread nhưng I/O giao cho libuv nên không bị block.' },
  { cau: EL, loai: 'dung', ngu: 'vi', a: 'nho co event loop chay qua cac giai doan nen node khong chan khi cho doc file, viec nang do nhom luong cua libuv lam' },
  { cau: CPU, loai: 'dung', ngu: 'tron', a: 'JSON.parse chuỗi lớn sẽ block main thread, vì Node single-threaded nên các request khác treo hết. Fix: đẩy qua worker_threads, theo dõi event loop lag.' },
  { cau: NT, loai: 'dung', ngu: 'en', a: 'nextTick callbacks run before promise microtasks. Recursively scheduling them starves the loop, so timers and I/O never get a turn.' },
  { cau: BP, loai: 'dung', ngu: 'en', a: 'Backpressure means the destination cannot keep up with the source. Piping pauses the readable once the buffer is over highWaterMark and resumes on drain.' },
  { cau: BP, loai: 'dung', ngu: 'vi', a: 'Khi đích ghi không kịp nguồn đọc thì dữ liệu dồn trong bộ nhớ. Dùng pipe thì nó tự hãm lại, chờ đích xả hết (drain) mới đọc tiếp, nên không bị backpressure làm tràn.' },
  { cau: LP, loai: 'dung', ngu: 'en', a: 'Column order matters: the index works for a, a+b, a+b+c, the leftmost prefix. Filtering only on b cannot use it.' },
  { cau: RC, loai: 'dung', ngu: 'en', a: 'A statement only sees committed data. If another transaction commits an update between my two SELECTs, I get different values, a non repeatable read.' },
  { cau: LZ, loai: 'dung', ngu: 'en', a: 'Lazy loading fires a query each time you touch a relation. Eager loading fetches them up front. For big one-to-many relations, batch the ids with a dataloader instead of a join.' },
  { cau: 'Kể về một lần bạn bất đồng', loai: 'dung', ngu: 'vi', a: 'Hoàn cảnh: nhóm tôi muốn dùng MongoDB, tôi nghĩ nên dùng PostgreSQL. Việc tôi làm là viết hai bản thử và đo số liệu. Cuối cùng cả nhóm chọn PostgreSQL, kết quả là bớt lỗi dữ liệu.' },
  { cau: 'Kể về một nhiệm vụ hoặc dự án', loai: 'dung', ngu: 'vi', a: 'Bối cảnh là đồ án nhóm trễ hạn hai tuần. Lỗi do tôi ước lượng sai và tôi đã nhận lỗi với nhóm. Tôi rút ra là phải chia việc nhỏ và báo sớm.' },
  { cau: 'Kể về lần bạn chủ động nhận', loai: 'dung', ngu: 'en', a: 'Nobody owned the flaky tests, so I proactively traced the root cause. What I did was fix the shared fixture and document it. The outcome: the pipeline went from 60% to 98% green.' },
  { cau: IX, loai: 'mot-phan', ngu: 'vi', a: 'Vì index chiếm thêm chỗ lưu.' },
  { cau: LZ, loai: 'mot-phan', ngu: 'vi', a: 'Do ORM tải lười các quan hệ nên phát sinh nhiều câu truy vấn.' },
  { cau: EL, loai: 'sai', ngu: 'vi', a: 'Node chạy mỗi request một thread giống Java, event loop chỉ là tên gọi của nhóm luồng đó.' },
  { cau: BP, loai: 'sai', ngu: 'vi', a: 'Backpressure không phải là vấn đề vì stream không bao giờ tốn RAM.' },
  { cau: ISO, loai: 'sai', ngu: 'vi', a: 'Read committed vẫn bị đọc bẩn, còn SERIALIZABLE nhanh hơn READ COMMITTED vì không cần khoá.' },
  { cau: IX, loai: 'sai', ngu: 'en', a: 'More indexes is always better, writes are not affected.' },
  { cau: LZ, loai: 'sai', ngu: 'vi', a: 'JOIN luôn là cách tốt nhất nên không cần quan tâm lazy hay eager.' },
  { cau: MT, loai: 'sai', ngu: 'en', a: 'Both are the same queue, setTimeout(0) always runs before Promise because it was scheduled first.' },
  { cau: BP, loai: 'nhoi', ngu: 'tron', a: 'backpressure pipe drain highWaterMark buffer writable readable' },
];
