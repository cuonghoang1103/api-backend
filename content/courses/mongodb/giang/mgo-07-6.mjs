/** Giảng theo slide — bài 7.6 (deck mgo-07-6, 20 slide). EN + VI viết tự nhiên cho người mới. */
import { walkMgo } from '../_slides.mjs';

export default walkMgo(
  'mgo-07-6',
  'Lab: survive a node failure without losing an order',
  'Lab: sống sót khi mất một máy mà không mất đơn hàng',
  [
    [
      1,
      'Lab: survive a node failure without losing an order',
      `<p>Lesson 7.6 is the hands-on lab that ties Chapters 6 and 7 together. We run a real three-node MongoDB 8.0 replica set, stream orders into it continuously, and deliberately break the cluster with split-brain partitions and node crashes. First we watch a common "fast" configuration lose 478 confirmed orders, then we build the resilient version that achieves zero lost, zero duplicate, and zero wrongly reported orders.</p>`,
      `<p>Bài 7.6 là bài lab thực hành gom toàn bộ kiến thức Chương 6 và Chương 7 lại với nhau. Ta chạy một <strong>replica set</strong> (cụm bản sao) MongoDB 8.0 ba máy thật, đặt đơn liên tục rồi cố tình làm hỏng cụm bằng lỗi chia cắt mạng và sập máy. Trước hết ta chứng kiến một cấu hình "cho nhanh" hay gặp làm mất tới 478 đơn đã xác nhận, rồi viết lại phiên bản bền vững đạt 0 mất, 0 trùng, 0 báo sai.</p>`,
    ],
    [
      2,
      'What you will prove in this lab',
      `<p>Everything in this lab answers one question every customer cares about: "I got the confirmation — is my order really there?" You will break a live cluster on purpose, measure three strict invariants using <code>readConcern: "majority"</code>, combine four safety pillars from Chapters 6 and 7, and defend your design under review.</p>`,
      `<p>Mọi thứ trong bài lab này xoay quanh một câu hỏi rất thực tế của khách hàng: "Tôi nhận được xác nhận rồi — đơn của tôi có thật sự nằm đó không?" Bạn sẽ chủ động làm hỏng cụm đang chạy, đo ba bất biến nghiêm ngặt bằng <code>readConcern: "majority"</code>, kết hợp bốn trụ cột an toàn từ Chương 6–7, và chuẩn bị bảo vệ thiết kế trước người review.</p>`,
    ],
    [
      3,
      'Everyday example first: the isolated order clerk',
      `<p>Before looking at code, picture three order clerks who share one master ledger. Clerk 1's radio breaks, so he cannot reach Clerks 2 and 3, yet customers still walk up to his window. He writes orders on his own notepad and hands out "Confirmed!" receipts, while Clerks 2 and 3 elect a new lead; when Clerk 1 reconnects, his unshared slips are thrown out to match the team. That is exactly what happens in MongoDB when a split-brain meets <code>w: 1</code>.</p>`,
      `<p>Trước khi nhìn mã, hãy hình dung ba nhân viên bán hàng dùng chung một cuốn sổ cái. Bộ đàm của nhân viên 1 bị đứt nên mất liên lạc với hai người kia, nhưng khách vẫn đứng trước quầy của anh ta. Anh ghi tạm vào sổ tay riêng rồi phát phiếu "Đã xác nhận!", trong khi hai người còn lại bầu trưởng quầy mới; lúc kết nối lại, những tờ ghi chép riêng lẻ đó bị huỷ để khớp với số đông. Trong MongoDB, sự kết hợp giữa <strong>split-brain</strong> (não chia đôi) và <code>w: 1</code> hoạt động y hệt như vậy.</p>`,
    ],
    [
      4,
      'Lab topology: why two networks create a split-brain',
      `<p>The Docker Compose setup in <code>_demo/rs</code> intentionally defines two networks: the replica-set network connecting <code>r1</code>, <code>r2</code>, and <code>r3</code>, and a separate application network <code>ud</code> shared only by <code>app</code> and <code>r1</code>. Running <code>hon-loan.sh cat-mang r1</code> unplugs <code>r1</code> from the replica-set network while leaving <code>app</code> talking to <code>r1</code> — just like an app server sitting in the same rack as an isolated primary. For about ten seconds, <code>r1</code> still believes it is primary while <code>r2</code> and <code>r3</code> elect a new one.</p>`,
      `<p>Tệp Docker Compose trong <code>_demo/rs</code> cố ý tạo hai mạng riêng: mạng replica set nối <code>r1</code>, <code>r2</code>, <code>r3</code>, và mạng ứng dụng <code>ud</code> chỉ nối <code>app</code> với <code>r1</code>. Lệnh <code>hon-loan.sh cat-mang r1</code> rút <code>r1</code> khỏi mạng replica set nhưng vẫn giữ đường nối từ <code>app</code> tới <code>r1</code> — giống hệt máy chủ ứng dụng đặt chung phòng máy với primary bị cô lập. Trong chừng mười giây, <code>r1</code> vẫn tưởng mình là primary trong khi <code>r2</code> và <code>r3</code> bầu primary mới.</p>`,
    ],
    [
      5,
      'The chaos harness & three invariants (lab7.mjs)',
      `<p>The provided harness <code>lab7.mjs</code> drives the experiment in four stages: it places one order every ~20 ms for <code>GIAY</code> seconds, lets <code>hon-loan.sh</code> inject a fault, waits <code>CHO</code> seconds for failover and rollback to settle, and finally reconciles with <code>readConcern: "majority"</code>. It checks three invariants: <strong>LOST</strong> (confirmed but missing), <strong>DUPLICATE</strong> (one order number stored more than once), and <strong>WRONGLY REPORTED</strong> (told failed yet actually saved). You never modify <code>lab7.mjs</code> — you only plug in your own module via <code>CHE_DO</code>.</p>`,
      `<p>Bộ chạy thử phát sẵn <code>lab7.mjs</code> điều khiển thí nghiệm qua bốn bước: đặt một đơn mỗi ~20 ms trong <code>GIAY</code> giây, để <code>hon-loan.sh</code> gây sự cố, chờ <code>CHO</code> giây cho cụm bầu lại và rollback xong, rồi đối chiếu bằng <code>readConcern: "majority"</code>. Nó đếm ba bất biến: <strong>MẤT</strong> (báo thành công mà không có), <strong>TRÙNG</strong> (một mã đơn có hơn một tài liệu), và <strong>BÁO SAI</strong> (báo thất bại mà đơn vẫn tồn tại). Bạn không sửa <code>lab7.mjs</code> — chỉ cắm tệp cài đặt của riêng mình qua biến <code>CHE_DO</code>.</p>`,
    ],
    [
      6,
      'Inside lab7.mjs: the test loop & reconciliation',
      `<p>Looking at the core lines of <code>lab7.mjs</code> reveals two subtle details. First, it creates a <em>non-unique</em> index on <code>maDon</code> on purpose so naive retries can expose duplicate documents; your solution will enforce uniqueness through <code>_id: maDon</code>. Second, reconciliation reads with <code>readConcern: { level: 'majority' }</code> so it inspects only durable majority-committed data, then compares <code>baoOk</code> and <code>baoLoi</code> against what truly survived.</p>`,
      `<p>Đọc đoạn mã lõi của <code>lab7.mjs</code> sẽ thấy hai chi tiết rất đáng chú ý. Thứ nhất, nó cố ý tạo chỉ mục <code>maDon</code> <em>không</em> duy nhất (non-unique) để lỗi chèn trùng ở bản ngây thơ lộ ra; còn lời giải sẽ chặn trùng bằng cấu trúc khi gán <code>_id: maDon</code>. Thứ hai, bước đối chiếu đọc với <code>readConcern: { level: 'majority' }</code> để chỉ nhìn dữ liệu đã chốt trên đa số, rồi so <code>baoOk</code> và <code>baoLoi</code> với những đơn thực sự sống sót.</p>`,
    ],
    [
      7,
      'Step 1: the naive "make it fast" code',
      `<p>Here is <code>lab7-ngay-tho.mjs</code>, representing the "fast" defaults still seen in legacy projects. It sets <code>w=1</code> and <code>retryWrites=false</code>, sets no socket or connect timeouts, and catches an error by running a second <code>insertOne</code> without specifying <code>_id</code>. Every one of those choices is a ticking bomb: <code>w=1</code> invites rollbacks, no timeouts invite 30-second hangs, and a fresh auto-generated <code>_id</code> on retry invites double-charging the customer.</p>`,
      `<p>Đây là <code>lab7-ngay-tho.mjs</code>, đại diện cho kiểu cấu hình "cho nhanh" rất hay gặp ở dự án cũ. Nó đặt <code>w=1</code>, tắt <code>retryWrites=false</code>, không cấu hình timeout cho socket hay kết nối, và khi gặp lỗi thì gọi lại <code>insertOne</code> mà không chỉ định <code>_id</code>. Mỗi lựa chọn đều là một quả bom nổ chậm: <code>w=1</code> dễ bị rollback, thiếu timeout dễ treo hàng chục giây, còn tự sinh <code>_id</code> mới khi thử lại dễ làm trùng đơn và trừ tiền khách hai lần.</p>`,
    ],
    [
      8,
      'Watching the naive version lose 478 orders',
      `<p>Running the naive code through a 20-second network cut on <code>r1</code> produces a chilling result from a real MongoDB 8.0 run: 1,423 orders were confirmed to customers, 0 errors were logged by the app, and yet <strong>478 orders are completely gone</strong>. Inspecting <code>/data/db/rollback/</code> inside container <code>mgo-r1</code> finds all 478 missing documents dumped into a single <code>removed.*.bson</code> file. Silent data loss with zero exceptions is the worst kind of production bug.</p>`,
      `<p>Chạy bản ngây thơ qua 20 giây cắt mạng trên <code>r1</code> cho ra kết quả rùng mình trên MongoDB 8.0 thật: ứng dụng báo thành công cho khách 1.423 đơn, không ghi nhận một lỗi nào, vậy mà <strong>478 đơn đã biến mất hoàn toàn</strong>. Kiểm tra thư mục <code>/data/db/rollback/</code> bên trong container <code>mgo-r1</code> thấy đúng 478 tài liệu bị đẩy vào một tệp <code>removed.*.bson</code>. Mất dữ liệu âm thầm mà không bắn ra ngoại lệ nào là kiểu lỗi sản xuất đáng sợ nhất.</p>`,
    ],
    [
      9,
      'Timeline of a silent disaster (split-brain + w: 1)',
      `<p>Follow the timeline left to right to see why those 478 orders vanished. At 10 seconds, <code>cat-mang r1</code> isolates <code>r1</code>; during the next ~10 seconds of split-brain, <code>r1</code> keeps acknowledging <code>w: 1</code> writes locally while <code>r2</code> and <code>r3</code> elect a new primary. Once <code>r1</code> detects it cannot see a majority, it steps down, and when it rejoins at 30 seconds it must roll back its un-replicated writes to match the majority.</p>`,
      `<p>Hãy lần theo dòng thời gian từ trái sang phải để hiểu vì sao 478 đơn biến mất. Ở giây thứ 10, <code>cat-mang r1</code> cô lập <code>r1</code>; trong khoảng 10 giây split-brain kế tiếp, <code>r1</code> vẫn xác nhận từng lệnh ghi <code>w: 1</code> tại chỗ trong khi <code>r2</code> và <code>r3</code> bầu primary mới. Tới khi <code>r1</code> nhận ra mình không còn thấy đa số thì nó nhường chức, và lúc cắm mạng lại ở giây 30, nó buộc phải <strong>rollback</strong> (hoàn tác) toàn bộ các lệnh ghi chưa kịp nhân bản để khớp với đa số.</p>`,
    ],
    [
      10,
      'The four pillars of zero-loss orders',
      `<p>Surviving both split-brain and sudden crashes requires four ideas working together, each drawn directly from Chapters 6 and 7. First, <code>w: "majority"</code> guarantees an acknowledged write can never be rolled back. Second, setting <code>_id = maDon</code> makes order creation idempotent so <code>E11000</code> on a retry means "already saved". Third, retrying unknown errors with backoff up to a 60-second deadline bridges elections. Fourth, bounded timeouts stop dead sockets from hanging requests indefinitely.</p>`,
      `<p>Để sống sót qua cả split-brain lẫn sập máy đột ngột, ta cần bốn trụ cột phối hợp chặt chẽ từ Chương 6 và 7. Thứ nhất, <code>w: "majority"</code> bảo đảm lệnh ghi đã xác nhận không bao giờ bị rollback. Thứ hai, gán <code>_id = maDon</code> giúp thao tác tạo đơn có tính <strong>idempotent</strong> (thử lại nhiều lần vẫn chỉ ra một kết quả), nên mã lỗi <code>E11000</code> khi thử lại nghĩa là đơn đã lưu xong. Thứ ba, thử lại các lỗi chưa rõ kết quả theo giãn cách tăng dần tới hạn 60 giây để vượt qua thời gian bầu cử. Thứ tư, đặt timeout rõ ràng để socket chết không treo yêu cầu vô hạn.</p>`,
    ],
    [
      11,
      'Common traps vs. resilient design',
      `<p>Compare the naive column with the resilient column side by side. The key mental shift is distinguishing errors with a known outcome (like schema validation) from errors with an <em>unknown outcome</em> (network drop, timeout, primary step-down). When an outcome is unknown, you must retry with the <strong>same</strong> unique <code>_id</code> and treat <code>E11000</code> as confirmation — never generate a fresh ID and never give up on the first hiccup.</p>`,
      `<p>Đặt cột ngây thơ cạnh cột bền vững sẽ thấy rõ sự khác biệt cốt lõi. Bước chuyển tư duy quan trọng nhất là phân biệt lỗi đã rõ kết quả (như sai kiểm hợp lệ) với lỗi <em>chưa biết kết quả</em> (đứt mạng, hết giờ, primary nhường chức). Khi chưa rõ kết quả, bạn phải thử lại với <strong>cùng</strong> một <code>_id</code> duy nhất và xem <code>E11000</code> là dấu hiệu đã lưu thành công — tuyệt đối không sinh ID mới và không bỏ cuộc ngay ở lỗi đầu tiên.</p>`,
    ],
    [
      12,
      'Full solution: lab7-giai.mjs',
      `<p>The entire production-grade solution fits in fourteen lines of JavaScript. The URI enables <code>w=majority</code>, <code>retryWrites=true</code>, <code>socketTimeoutMS=5000</code>, <code>connectTimeoutMS=5000</code>, and <code>serverSelectionTimeoutMS=15000</code>. Inside <code>datDon</code>, every attempt inserts with <code>_id: maDon</code>; if MongoDB throws duplicate-key code <code>11000</code>, we immediately return <code>true</code>. Otherwise we log the error, check the 60-second deadline, sleep with linear backoff capped at 2 seconds, and retry.</p>`,
      `<p>Toàn bộ lời giải đạt chuẩn sản xuất gói gọn trong mười bốn dòng JavaScript. Chuỗi <code>URI</code> bật <code>w=majority</code>, <code>retryWrites=true</code> cùng ba mức timeout: <code>socketTimeoutMS=5000</code>, <code>connectTimeoutMS=5000</code> và <code>serverSelectionTimeoutMS=15000</code>. Trong <code>datDon</code>, mỗi lần ghi đều dùng <code>_id: maDon</code>; nếu MongoDB trả mã trùng khoá <code>11000</code>, ta lập tức trả về <code>true</code>. Ngược lại, ta ghi log, kiểm tra hạn chót 60 giây, nghỉ giãn dần tối đa 2 giây rồi thử lại.</p>`,
    ],
    [
      13,
      'Solution under split-brain: 0 / 0 / 0 (ĐẠT)',
      `<p>Watch what happens when <code>lab7-giai.mjs</code> hits the exact same 20-second split-brain. Because of <code>w: "majority"</code>, the isolated <code>r1</code> cannot confirm the write; after ~10 seconds it steps down and throws <code>MongoWriteConcernError: Primary stepped down while waiting for replication</code>. Our loop retries the same <code>_id</code> until the new primary is elected: order <code>giai-00406</code> waits 20.6 seconds and succeeds, and reconciliation reports <strong>0 lost, 0 duplicate, 0 wrongly reported</strong>.</p>`,
      `<p>Hãy xem <code>lab7-giai.mjs</code> ứng phó với đúng kịch bản split-brain 20 giây đó ra sao. Nhờ <code>w: "majority"</code>, nút <code>r1</code> bị cô lập không thể tự ý xác nhận; sau khoảng 10 giây nó nhường chức và bắn lỗi <code>MongoWriteConcernError: Primary stepped down while waiting for replication</code>. Vòng lặp thử lại cùng <code>_id</code> cho tới khi tìm được primary mới: đơn <code>giai-00406</code> chờ 20,6 giây rồi thành công, và kết quả đối chiếu đạt <strong>0 mất, 0 trùng, 0 báo sai</strong>.</p>`,
    ],
    [
      14,
      'Solution under primary crash: 0 / 0 / 0 (ĐẠT)',
      `<p>Now we kill <code>r1</code> outright with <code>hon-loan.sh giet</code> instead of partitioning it. This time the first error is <code>MongoServerSelectionError</code> hitting our 5,000 ms <code>connectTimeoutMS</code> instead of hanging for over 30 seconds. Order <code>giai2-00409</code> recovers in 15.6 seconds, and all 1,029 orders reconcile cleanly at 0 / 0 / 0. The comparison table sums up all three real MongoDB 8.0 runs: you trade a brief latency spike for 100% data integrity.</p>`,
      `<p>Lần này ta giết hẳn <code>r1</code> bằng <code>hon-loan.sh giet</code> thay vì cắt mạng. Lỗi đầu tiên xuất hiện là <code>MongoServerSelectionError</code> chạm đúng ngưỡng <code>connectTimeoutMS</code> 5.000 ms thay vì treo quá 30 giây. Đơn <code>giai2-00409</code> hồi phục sau 15,6 giây, và cả 1.029 đơn đối chiếu sạch sẽ 0 / 0 / 0. Bảng so sánh gom cả ba lượt chạy thật trên MongoDB 8.0: ta đổi một nhịp chờ ngắn lấy sự toàn vẹn dữ liệu tuyệt đối.</p>`,
    ],
    [
      15,
      'Your lab tasks & grading rubric (10 points)',
      `<p>Here is your exact checklist to earn full marks. Copy the naive file to <code>lab7-cua-ban.mjs</code>, edit only <code>URI</code> and <code>datDon</code>, and run both the split-brain and primary-kill scenarios three times each, logging the three counts and longest wait. Pay close attention to the rubric: losing even a single order across all six runs drops the 3-point criterion to zero, and the half-page incident note is worth 2 full points.</p>`,
      `<p>Đây là danh sách việc cần làm để lấy trọn 10 điểm. Chép tệp ngây thơ sang <code>lab7-cua-ban.mjs</code>, chỉ sửa <code>URI</code> và <code>datDon</code>, rồi chạy cả kịch bản split-brain lẫn giết primary, mỗi kịch bản ba lần và ghi lại ba con số cùng thời gian chờ lâu nhất. Lưu ý kỹ thang điểm: chỉ cần mất một đơn duy nhất trong sáu lần chạy là mất trắng 3 điểm mục đầu, và ghi chú sự cố dài nửa trang chiếm trọn 2 điểm.</p>`,
    ],
    [
      16,
      'Defend your design: 5 reviewer questions',
      `<p>A strong engineer can explain <em>why</em> every line is there. Study these five questions a senior reviewer will ask: why <code>retryWrites=true</code> alone cannot survive rollbacks or long elections, what UX and HTTP status (<code>503</code>/<code>504</code>) to return during slow failovers, why the client must generate the order ID for idempotency, why replaying rollback files is a terrible recovery plan, and how adding a payment gateway requires end-to-end idempotency keys and an outbox or saga.</p>`,
      `<p>Một kỹ sư vững nghề phải giải thích được <em>vì sao</em> từng dòng mã có mặt ở đó. Hãy nắm chắc năm câu hỏi người review sẽ đặt: vì sao chỉ <code>retryWrites=true</code> không đủ chống rollback hay bầu cử dài; hiển thị gì cho khách và trả mã HTTP nào (<code>503</code>/<code>504</code>) khi hết hạn 60 giây; vì sao client phải tự sinh mã đơn để bảo đảm idempotent; vì sao chèn lại tệp rollback là kế hoạch tồi; và khi thêm cổng thanh toán cần gửi khoá idempotency kèm mẫu outbox hoặc saga.</p>`,
    ],
    [
      17,
      'In production & your course project (Milestone 7)',
      `<p>Zooming out, resilient writes form a four-layer stack: the client supplies an idempotency key, your API runs a bounded retry loop that treats <code>E11000</code> as success, the driver enforces <code>w: majority</code> and 5-second timeouts, and the replica set commits to a majority. For Milestone 7 of your course project, point this exact chaos harness at your own create endpoint and include the counts in your report. If you want to see how split-brain plays out at internet scale, follow the link to Distributed Systems 3.2 and its GitHub 2018 case study.</p>`,
      `<p>Nhìn tổng thể, ghi dữ liệu bền vững là một chồng bốn tầng: client gửi khoá idempotency, API chạy vòng thử lại có hạn chót và xem <code>E11000</code> là thành công, driver ép <code>w: majority</code> cùng timeout 5 giây, và replica set chốt dữ liệu trên đa số. Với Mốc 7 của dự án khoá học, hãy đặt đúng bộ kiểm thử hỗn loạn này trước endpoint tạo dữ liệu của bạn và đưa kết quả vào báo cáo. Muốn tìm hiểu thêm về split-brain ở quy mô lớn, bạn có thể đọc bài Hệ thống phân tán 3.2 với sự cố GitHub 2018.</p>`,
    ],
    [
      18,
      'Key terms to remember',
      `<p>Lock in five terms you will see throughout distributed databases and backend interviews: <strong>split-brain</strong>, <strong>rollback file</strong>, <strong>idempotent create</strong>, <strong>unknown outcome</strong>, and <strong>chaos test</strong>. Notice how they form one story — a chaos test triggers split-brain, which exposes rollback files unless you combine majority writes with idempotent creates and careful retries on unknown outcomes.</p>`,
      `<p>Hãy ghi nhớ năm thuật ngữ cốt lõi bạn sẽ gặp liên tục trong cơ sở dữ liệu phân tán và phỏng vấn backend: <strong>split-brain</strong> (não chia đôi), <strong>rollback file</strong> (tệp hoàn tác), <strong>idempotent create</strong> (tạo bất biến khi lặp lại), <strong>unknown outcome</strong> (kết quả chưa biết), và <strong>chaos test</strong> (kiểm thử hỗn loạn). Cả năm khái niệm nối thành một mạch: kiểm thử hỗn loạn tạo split-brain, làm lộ tệp rollback nếu bạn không kết hợp ghi đa số với tạo idempotent và thử lại đúng cách.</p>`,
    ],
    [
      19,
      'Check yourself',
      `<p>Pause before peeking at the green box and test your understanding on three questions: why the naive app saw zero errors while losing 478 orders, why catching <code>E11000</code> on a retry returns <code>true</code>, and which two URI timeouts stop dead sockets or vanished hosts from stalling requests past 30 seconds.</p>`,
      `<p>Hãy dừng lại trước khi nhìn hộp xanh và tự trả lời ba câu hỏi: vì sao bản ngây thơ không thấy lỗi nào dù mất 478 đơn, vì sao bắt được <code>E11000</code> lúc thử lại thì trả về <code>true</code>, và hai tham số timeout nào trong URI giúp chặn socket chết hoặc máy biến mất làm treo yêu cầu quá 30 giây.</p>`,
    ],
    [
      20,
      'Summary & next steps',
      `<p>To wrap up: never trust <code>w: 1</code> for business-critical writes — we saw it silently lose 478 of 1,423 confirmed orders. Combine <code>w: "majority"</code>, client-chosen <code>_id</code>, bounded backoff retries on unknown errors, and short socket/connect timeouts to reach 0 / 0 / 0 across both split-brain and crash tests. Next, wire this harness into Milestone 7, explore Distributed Systems 3.2 for deeper failover theory, or check Lesson 8.4 if your project uses Spring Data MongoDB.</p>`,
      `<p>Tóm lại: đừng bao giờ tin <code>w: 1</code> cho dữ liệu quan trọng như đơn hàng — ta vừa thấy nó âm thầm làm mất 478 trên 1.423 đơn đã xác nhận. Hãy kết hợp <code>w: "majority"</code>, khoá <code>_id</code> do client chọn, vòng thử lại giãn dần cho lỗi chưa biết kết quả và timeout ngắn để đạt 0 / 0 / 0 qua cả split-brain lẫn sập máy. Bước tiếp theo: gắn bộ chạy này vào Mốc 7, đọc thêm Hệ thống phân tán 3.2, hoặc xem Bài 8.4 nếu bạn dùng Spring Data MongoDB.</p>`,
    ],
  ]
);
