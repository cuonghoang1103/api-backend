import { bai, code } from './s03-bai.mjs';

const example = `
import { setTimeout as delay } from 'node:timers/promises';

export async function readFixture(read, parent) {
  const limit = 200;
  const deadline = performance.now() + limit;
  const signal = AbortSignal.any([parent, AbortSignal.timeout(limit)]);
  signal.throwIfAborted();
  const data = await read({ signal });
  signal.throwIfAborted();
  if (performance.now() >= deadline) {
    throw new DOMException('Read timed out', 'TimeoutError');
  }
  return data;
}

const read = async ({ signal }) => {
  await delay(250, undefined, { signal });
  return 'rooms';
};
`;

const retry = `
const fast = async () => {
  await delay(50);
  return 'rooms';
};
const busy = async () => {
  const start = performance.now();
  while (performance.now() - start < 240) {}
  return 'rooms';
};
for (const reader of [read, fast, busy]) {
  try {
    console.log(await readFixture(reader, new AbortController().signal));
  } catch (error) {
    console.log(error.name);
  }
}
`;

export default bai({
  title: "11.2 — Injecting faults in the lab: slow and broken connections, killed processes, full disks|||11.2 — Tiêm lỗi trong lab: kết nối chậm và đứt, tiến trình bị giết, đĩa đầy",
  slug: "vhl-11-2-tiem-loi",
  description: "Chạy proxy TCP cục bộ, đo p95 khi thêm trễ, cắt kết nối, dừng tiến trình con và thử hết hạn mức ghi.",
  file: "tiem-loi.mjs",
  output: `
before ok 20/20 p95_ms 8
slow ok 20/20 p95_ms 83
cut ok 0/20 p95_ms NA
worker_down ok 0/20 p95_ms NA
after ok 20/20 p95_ms 7
copy ok 20/20 p95_ms 5
copy_down ok 0/20 p95_ms NA
primary ok 20/20 p95_ms 4
quota_refused 50
quota_used 100
`,
  real: { en: code('javascript', example), vi: code('javascript', example) },
  en: `
<p class="lead">A developer stops a test database and sees an immediate error on the booking screen. The team ships a useful error message. A week later the database still accepts connections but answers very slowly. The message never appears while students are waiting, and the application runs out of slots for new requests.</p>
<p>You will create a small TCP proxy, vary its behaviour between batches and measure requests at the client. You will also distinguish a lost application process from a lost replica and test how a storage limit changes what can be saved.</p>
<h3>Three ways to lose an answer</h3>
<p>A connection can be refused before the application sends anything. It can disappear after the application has sent a request. It can also stay open while both ends wait. A client that handles one case well may behave quite differently in the other two.</p>
<p>A proxy sits between the caller and a service. It accepts one connection from the caller and opens another to the service. This makes it possible to change what a particular caller experiences without changing the service or the network used by your other applications.</p>
<pre><code class="language-text">client → local proxy → local worker
           ↑                ↓
       wait or cut ← small reply
           ↓
        client clock</code></pre>
<p>When you wait before forwarding the reply, the worker has already done its job. In a booking system that might mean the room is reserved even though the caller sees a timeout. Before retrying a write, check the result by a stable request identifier or use a key that prevents a second reservation.</p>
<p>When you cut a socket before forwarding the message, the worker in this exercise receives nothing. The two experiments can look identical to someone watching only the count of errors. Record the stage at which the fault is applied so that you know what the worker could have done.</p>
<h3>Choose the measurement before the fault</h3>
<p>We send twenty requests together and count a success only when the client sees the expected reply. For nineteen successes, the ratio is nineteen divided by twenty, or 95 percent. For zero successes there are no successful durations from which to compute a percentile.</p>
<p>For this exercise, order successful durations from shortest to longest. With twenty results, multiply twenty by 0.95 and round up to get position nineteen. That is the p95 using the nearest rank convention. The twentieth request can take much longer and still leave the reported value unchanged.</p>
<p>Measure from the start of the connection through closure. That includes operating system scheduling, the connection handshake and the time to deliver the reply. A timer inside the worker would miss the proxy delay, which is the very thing we want to see.</p>
<h3>A small local network</h3>
<p>Use Node 22 or later. The script launches a child from its own file, asks the operating system for a free port and receives the number over the private channel between parent and child. Both listeners bind to 127.0.0.1. There are no addresses to supply from a configuration file.</p>
<p>The worker recognises a tiny exchange. It sends OK when it sees the first bytes. The proxy handles one small exchange per connection, so there is no protocol parser or connection reuse. The real TCP sockets let us observe closure and delays without needing a database installation.</p>
<p>The driver waits for each batch to finish before changing mode. First it measures ordinary traffic. Then it holds replies for eighty milliseconds and cuts the next batch before forwarding. It restores ordinary forwarding, stops its own worker and measures the result before starting a replacement.</p>
<p>The replica is a second copy of the same small worker. The driver tests it directly and stops it while leaving the primary route available. This demonstrates separate process lifetimes. In a replica test, ask the client which server answered and verify the result against a known write before treating that reply as a successful recovery. There is no replicated database state or automatic promotion in the fixture.</p>
<p>Use Ctrl+C to stop. The parent closes the listener, destroys its sockets and signals only the children it started. A timer also requests cleanup after fifteen seconds. The final block runs on ordinary completion and exceptions. Each client has a separate half-second inactivity limit.</p>
<p>Save this as <code>tiem-loi.mjs</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>In this run all twenty ordinary requests succeeded. The added wait was visible in the next p95. Cutting the client connection and removing the worker each left zero successful requests, so the latency field says NA. A new worker restored the route. Stopping the copy left the primary able to answer.</p>
<p>The exact millisecond values vary with the machine and the load on its event loop. A port number can also change between starts. The output deliberately omits ports. Compare the change between the two healthy batches and the delayed batch in your own run.</p>
<h3>A disk that fills without touching the disk</h3>
<p>The final loop keeps a private allowance of 100 units. It accepts 60, then checks whether another 50 would take the total above the limit. The proposed 110 is too high. The rejected write consumes nothing, so a later write of 40 fits exactly.</p>
<p>This is an application quota. It does not exercise the operating system's treatment of partial writes or a database's recovery process. If a product saves a file and then records a row, test what a reader sees when the first step fails. It should never advertise a complete file that cannot be opened.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p><code>throwIfAborted()</code> only checks the signal. A busy event loop can delay the timeout signal, so we also check the clock before returning data. This rejects late results. It cannot force the reader to stop at exactly 200 ms.</p>
<p>Append this test to the <code>.mjs</code> file in an isolated lab. The first reader waits for 250 ms and gets cancelled. The next waits just 50 ms. The last deliberately blocks the event loop for 240 ms.</p>
${code("javascript", retry)}
<div class="out">AbortError
rooms
TimeoutError</div>
<p>Try again with a signal the caller has already aborted. Does the reader run?</p>
<p>For PostgreSQL or Redis, check whether the client library supports cancellation of work already sent. Releasing a caller can leave a query or command running. Compare the application count of active calls with the service's own view before deciding that your deadline freed capacity.</p>
<h3>Moving beyond one exchange</h3>
<p>Toxiproxy can provide a controlled route to an isolated PostgreSQL or Redis instance. Chaos Mesh lets a team describe experiments against selected workloads in Kubernetes. See <a href="/courses/incident-response/learn?lessonSlug=ir-11-3-cong-cu">the tool overview</a> for the differences. Keep the target list within the test environment and prove that clients actually use the chosen route.</p>
<p>For a database test, compare an existing pooled connection with a new one. A pooled connection may already be open when you change routing. A new connection might go through your proxy while the pool continues talking directly to the service.</p>
<h3>Common mistakes</h3>
<p>A team reports a faster p95 during a failure because slow requests disappeared from the successful sample. Put successes, attempts and timeouts beside every percentile and examine the failures separately.</p>
<p>Another team stops an application and concludes that replica failover works. The replacement process could still be talking to the original database. Test the identity and state of the reader that actually served the request.</p>
<h3>When volume grows tenfold</h3>
<p>Collect counts by route, connection age and operation. Ten times as many open sockets can make the measuring client the bottleneck. Run a control batch through the same driver and compare its CPU and outstanding requests with the trial.</p>
<h3>Abuse and defence</h3>
<p>A general proxy can relay traffic to unintended systems. Fix the destination to the listener created by the exercise, restrict the bind address and discard sockets on shutdown. Check that no external client can select a destination or trigger a process stop.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which batch tells you that losing the copy did not stop the primary?</p>
<details><summary>Read the result</summary><p>After copy_down shows zero successes, primary shows twenty. This establishes availability for that small exchange, not the freshness of database data.</p></details>
<p><strong>Advanced.</strong> Change the last quota request to 41. What remains?</p>
<details><summary>Check the arithmetic</summary><p>The accepted 60 remains. Both 50 and 41 would exceed the allowance, so both are refused and quota_used is 60.</p></details>
<p><strong>LabFlow.</strong> Select a read used by the room calendar. Specify where a delay should occur and how you will identify a lost reply after a successful write.</p>
<h3>Check your understanding</h3>
<p>Where does the eighty millisecond wait occur? A. Before the child starts. B. In the database. C. After the proxy receives the reply.</p>
<details><summary>Answer</summary><p>C follows the upstream data event. A would delay startup alone. B is impossible here because the worker has no database.</p></details>
<p>What does NA mean? A. No successful duration exists. B. The call took zero time. C. All calls were quick.</p>
<details><summary>Answer</summary><p>A describes an empty sample. B gives it a fabricated value and C contradicts the success count.</p></details>
<p>What happens to the rejected quota request? A. It reserves half the units. B. It leaves usage unchanged. C. It clears the previous allocation.</p>
<details><summary>Answer</summary><p>B follows the refusal branch. A assumes a partial allocation and C would discard accepted work.</p></details>
<p>Which test checks an old pooled connection? A. Restart every client first. B. Open only a new socket. C. Keep an existing connection through the change.</p>
<details><summary>Answer</summary><p>C preserves the condition under investigation. A removes old connections and B measures new ones only.</p></details>
<h3>At an interview</h3>
<p><strong>“Why test a slow service as well as a stopped one?”</strong></p>
<p>A stopped service can give me a quick refusal. A slow one can hold every slot in the pool. I'd measure how long callers keep those slots and whether unrelated requests can still get through.</p>
<p><strong>“What would you do if a booking reply disappeared?”</strong></p>
<p>I'd look up the booking by its original request key. If the write already committed, I'd return that result. Before allowing a retry I'd make sure the same key cannot reserve another room.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Next lesson</a> compares four ways of containing those delays.</p>
`,
  vi: `
<p class="lead">Một bạn trong đội tắt cơ sở dữ liệu thử nghiệm. Màn hình đặt phòng báo lỗi ngay, cả đội sửa lời nhắn cho dễ hiểu rồi đưa lên. Tuần sau cơ sở dữ liệu vẫn nhận kết nối nhưng trả lời rất chậm. Sinh viên chờ mãi chưa thấy lời nhắn, trong khi ứng dụng đã hết chỗ nhận lượt mới.</p>
<p>Bạn sẽ tự viết một proxy TCP nhỏ, đổi cách nó chuyển dữ liệu giữa các lô rồi đo từ phía người gọi. Bạn cũng sẽ thử riêng chuyện mất tiến trình ứng dụng, mất bản sao và hết dung lượng được cấp cho một lượt ghi.</p>
<h3>Ba cách mất câu trả lời</h3>
<p>Có lúc kết nối bị từ chối ngay từ lúc chưa gửi được gì. Có lúc gửi xong rồi đường truyền mới đứt. Cũng có khi kết nối vẫn mở, hai bên cứ đợi nhau. Chương trình xử lý tốt trường hợp thứ nhất vẫn có thể mắc kẹt ở hai trường hợp sau.</p>
<p>Proxy đứng giữa bên gọi và dịch vụ. Nó nhận một kết nối từ bên gọi rồi mở kết nối khác tới dịch vụ. Nhờ vậy, mình thay đổi được trải nghiệm của một nhóm nhỏ mà không đụng tới mạng của những ứng dụng khác trên máy.</p>
<pre><code class="language-text">Bên gọi → proxy cục bộ → tiến trình trả lời
             ↑                    ↓
       giữ lại hoặc cắt ← nhận câu trả lời
             ↓
       đồng hồ bên gọi</code></pre>
<p>Nếu mình giữ câu trả lời ở proxy, tiến trình phía sau đã làm xong việc. Với hệ thống đặt phòng, có thể phòng đã được giữ dù bên gọi báo hết hạn. Trước khi gửi lại lệnh ghi, hãy tra kết quả theo mã yêu cầu ban đầu hoặc dùng khoá chống đặt trùng.</p>
<p>Nếu mình cắt kết nối trước khi chuyển yêu cầu, tiến trình trong lab chẳng nhận được gì. Hai trường hợp có thể trông giống hệt nhau trên đồ thị đếm lỗi. Ghi rõ lỗi được tạo ở bước nào để biết bên kia đã có cơ hội làm những gì.</p>
<h3>Chốt cách đo trước khi thử</h3>
<p>Mình gửi 20 lượt cùng lúc, chỉ tính tốt khi bên gọi nhận đúng câu trả lời. Nếu 19 lượt thành công thì lấy 19 chia 20, được 95 phần trăm. Nếu cả 20 đều hỏng thì chẳng có thời gian thành công nào để tính phân vị.</p>
<p>Xếp thời gian của những lượt tốt từ ngắn tới dài. Với 20 kết quả, lấy 20 nhân 0,95 rồi làm tròn lên, được vị trí thứ 19. Đây là p95 theo cách lấy thứ hạng gần nhất (nearest rank). Lượt thứ 20 có thể chậm hơn rất nhiều mà con số ấy vẫn giữ nguyên.</p>
<p>Mình bấm giờ từ lúc bắt đầu kết nối đến khi đóng xong. Khoảng này gồm cả thời gian hệ điều hành xếp lịch, thiết lập kết nối và chuyển câu trả lời. Nếu đặt đồng hồ trong tiến trình trả lời thì lại bỏ qua đúng phần trễ ở proxy mà mình đang tìm.</p>
<h3>Dựng một mạng nhỏ trên máy</h3>
<p>Dùng Node 22 trở lên. Chương trình gọi lại chính tệp của mình để tạo tiến trình con, nhờ hệ điều hành chọn cổng trống rồi nhận số cổng qua kênh riêng giữa cha và con. Cả hai nơi nhận kết nối đều nghe trên 127.0.0.1. Bạn không cần đưa địa chỉ nào từ tệp cấu hình vào.</p>
<p>Tiến trình con nhận được những byte đầu tiên thì gửi OK. Proxy chỉ chuyển một lượt trao đổi ngắn cho mỗi kết nối, không phân tích giao thức hay dùng lại kết nối. Nhờ dùng TCP thật, mình quan sát được độ trễ và lúc đường truyền đóng ngay cả khi chưa cài cơ sở dữ liệu.</p>
<p>Chương trình đợi hết một lô rồi mới đổi chế độ. Đầu tiên mình đo lúc bình thường, sau đó giữ câu trả lời thêm 80 mili giây. Lô kế tiếp bị cắt trước khi chuyển tiếp. Mình trả proxy về chế độ thường, dừng tiến trình con vừa tạo, đo rồi khởi động một tiến trình thay thế.</p>
<p>Bản sao ở đây là một tiến trình thứ hai chạy cùng đoạn mã. Chương trình gọi thẳng tới bản sao rồi dừng nó, để đường tới máy chính vẫn mở. Phép thử cho thấy hai tiến trình sống độc lập. Khi thử bản sao thật, hãy hỏi bên gọi máy nào đã trả lời rồi đối chiếu với một lượt ghi đã biết trước khi tính là phục hồi thành công. Dữ liệu trong lab chỉ có câu trả lời mẫu, chưa có cơ chế nhân bản hay tự thăng cấp.</p>
<p>Nhấn Ctrl+C để dừng. Tiến trình cha đóng nơi nhận kết nối, huỷ các socket đang giữ và chỉ gửi tín hiệu tới con của mình. Sau 15 giây chương trình cũng tự yêu cầu dọn. Khối finally chạy khi hoàn tất hoặc gặp lỗi. Mỗi bên gọi còn có hạn chờ riêng là nửa giây không có hoạt động.</p>
<p>Lưu mã vào <code>tiem-loi.mjs</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Lần này cả 20 lượt đầu đều qua. Ở lô sau, p95 tăng gần đúng phần đợi thêm. Lúc cắt kết nối và lúc mất tiến trình con, không lượt nào thành công nên cột thời gian ghi NA. Tiến trình mới trả lời được. Khi bản sao dừng, đường tới máy chính vẫn phục vụ đủ.</p>
<p>Số mili giây thay đổi theo máy và lượng việc đang chạy trên vòng lặp sự kiện. Cổng cũng có thể đổi mỗi lần khởi động nên mình bỏ khỏi kết quả in ra. Bạn hãy so phần chênh giữa lô có trễ và hai lô bình thường trên chính máy mình.</p>
<h3>Thử hết chỗ mà không ghi ra ổ</h3>
<p>Vòng cuối dùng hạn mức riêng là 100 đơn vị. Lượt đầu chiếm 60. Lượt sau xin thêm 50, cộng lại thành 110 nên bị từ chối. Lượt thất bại không chiếm thêm chỗ, vì vậy lượt cuối xin 40 vẫn vừa khít.</p>
<p>Đây là hạn mức ở tầng ứng dụng. Nó chưa cho thấy hệ điều hành xử lý thế nào khi chỉ ghi được một phần tệp hay cơ sở dữ liệu khôi phục ra sao. Nếu sản phẩm lưu tệp rồi mới ghi một dòng vào bảng, hãy kiểm người đọc thấy gì khi bước đầu thất bại. Tránh báo có tệp hoàn chỉnh trong khi người dùng mở không được.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p><code>throwIfAborted()</code> chỉ kiểm tín hiệu huỷ. Nếu vòng lặp sự kiện bận, tín hiệu hết hạn có thể tới muộn. Vì vậy trước khi trả dữ liệu, ta kiểm thêm đồng hồ. Cách này loại kết quả muộn, nhưng không ép hàm đọc dừng ở đúng 200 ms.</p>
<p>Thêm đoạn sau vào cuối tệp <code>.mjs</code> để thử riêng. Lượt đầu đợi 250 ms và nhận tín hiệu huỷ. Lượt sau chỉ đợi 50 ms. Lượt cuối cố ý giữ vòng lặp bận 240 ms.</p>
${code("javascript", retry)}
<div class="out">AbortError
rooms
TimeoutError</div>
<p>Thử thêm một lần với tín hiệu đã bị bên gọi huỷ. Hàm đọc có được gọi không?</p>
<p>Với PostgreSQL hoặc Redis, hãy xem thư viện phía gọi có hỗ trợ huỷ việc đã gửi đi không. Phía ứng dụng có thể đã thôi chờ trong khi câu truy vấn vẫn chạy. So số lượt đang làm ở ứng dụng với số đo từ dịch vụ trước khi kết luận rằng đặt hạn đã trả lại tài nguyên.</p>
<h3>Khi cần thử nhiều hơn một lượt trao đổi</h3>
<p>Toxiproxy giúp tạo đường đi có kiểm soát tới PostgreSQL hoặc Redis trong môi trường riêng. Chaos Mesh cho phép mô tả thí nghiệm trên các nhóm tiến trình được chọn trong Kubernetes. Bạn có thể xem <a href="/courses/incident-response/learn?lessonSlug=ir-11-3-cong-cu">bài giới thiệu công cụ</a> để chọn. Giữ danh sách đích trong lab và kiểm xem bên gọi có thực sự đi qua đường ấy.</p>
<p>Khi thử với cơ sở dữ liệu, so một kết nối đang có trong nhóm với một kết nối mới. Đường cũ có thể đã mở trước khi bạn đổi cấu hình. Kết nối mới đi qua proxy trong khi cả nhóm cũ vẫn gọi thẳng tới dịch vụ.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội thấy p95 giảm lúc gặp sự cố nên tưởng dịch vụ nhanh hơn. Thực ra các lượt chậm đã rơi khỏi mẫu thành công. Đặt số lượt tốt, tổng lượt và số hết hạn cạnh từng phân vị rồi xem riêng các lượt hỏng.</p>
<p>Có người dừng ứng dụng rồi kết luận chuyển dự phòng cơ sở dữ liệu đã ổn. Tiến trình thay thế có thể vẫn gọi tới máy dữ liệu cũ. Kiểm danh tính và trạng thái của máy thực sự trả lời.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Đếm theo đường gọi, tuổi kết nối và loại thao tác. Khi số socket mở tăng mười lần, máy gửi tải có thể thành chỗ nghẽn. Chạy lô đối chứng bằng cùng chương trình rồi so CPU và số lượt đang đợi với lô thử.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Proxy cho chọn đích tuỳ ý có thể chuyển lưu lượng tới hệ thống ngoài phạm vi thử. Cố định đích vào nơi nhận do lab vừa tạo, chỉ nghe cục bộ và đóng socket khi thoát. Kiểm xem máy bên ngoài có điều khiển được đích hay lệnh dừng tiến trình không.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Lô nào cho thấy mất bản sao mà đường chính vẫn dùng được?</p>
<details><summary>Xem kết quả</summary><p>Sau dòng copy_down có số thành công bằng 0, dòng primary vẫn đạt 20. Mình mới biết lượt trao đổi nhỏ ấy còn hoạt động, chưa biết dữ liệu có mới hay không.</p></details>
<p><strong>Nâng cao.</strong> Đổi lượt xin cuối thành 41. Còn bao nhiêu chỗ đã dùng?</p>
<details><summary>Xem cách tính</summary><p>Đã nhận 60. Cả 50 lẫn 41 đều làm tổng vượt hạn mức nên bị từ chối. Dòng quota_used còn 60.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn lượt đọc lịch phòng, ghi nơi muốn thêm trễ và cách nhận ra trường hợp ghi đã xong nhưng câu trả lời bị mất.</p>
<h3>Tự kiểm tra</h3>
<p>Khoảng đợi 80 mili giây nằm ở đâu? A. Trước khi tạo tiến trình con. B. Trong cơ sở dữ liệu. C. Sau khi proxy nhận câu trả lời.</p>
<details><summary>Đáp án</summary><p>C đúng theo sự kiện nhận dữ liệu từ phía sau. A chỉ làm chậm khởi động. B không thể xảy ra vì lab chưa dùng cơ sở dữ liệu.</p></details>
<p>NA có nghĩa gì? A. Không có thời gian thành công để tính. B. Lượt gọi mất đúng không giây. C. Mọi lượt đều nhanh.</p>
<details><summary>Đáp án</summary><p>A mô tả mẫu rỗng. B tự gán cho mẫu một giá trị, C trái với số lượt thành công.</p></details>
<p>Lượt bị từ chối vì hết hạn mức làm gì? A. Giữ nửa số chỗ. B. Để nguyên lượng đã dùng. C. Xoá phần cấp trước đó.</p>
<details><summary>Đáp án</summary><p>B đúng theo nhánh từ chối. A giả định có cấp một phần, C làm mất phần đã nhận.</p></details>
<p>Muốn kiểm kết nối cũ thì làm sao? A. Khởi động lại mọi bên gọi. B. Chỉ mở socket mới. C. Giữ một kết nối xuyên qua lần đổi.</p>
<details><summary>Đáp án</summary><p>C giữ đúng điều kiện cần thử. A làm mất kết nối cũ và B chỉ đo đường mới.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Vì sao phải thử cả chậm lẫn tắt hẳn?”</strong></p>
<p>Máy tắt có thể trả lỗi rất nhanh. Máy chậm lại giữ hết chỗ trong nhóm kết nối. Em muốn đo mỗi lượt chiếm chỗ bao lâu và đường khác có còn lấy được kết nối không.</p>
<p><strong>“Mất câu trả lời đặt phòng thì em xử lý sao?”</strong></p>
<p>Em tra lượt đặt theo mã yêu cầu ban đầu. Nếu đã ghi xong thì em trả kết quả ấy. Trước khi cho gửi lại, em kiểm cùng mã đó không thể giữ thêm một phòng.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Bài kế tiếp</a> sẽ so bốn cách hạn chế tác động của độ trễ.</p>
`,
});
