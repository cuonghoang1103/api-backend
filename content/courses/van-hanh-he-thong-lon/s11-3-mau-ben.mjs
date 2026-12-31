import { bai, code } from './s03-bai.mjs';

const example = `
const limit = 4;
let busy = 0;

export async function readSuggestions(load, signal) {
  if (busy >= limit) return { items: [], degraded: true };
  busy++;
  try {
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(200)]);
    return { items: await load(deadline), degraded: false };
  } finally {
    busy--;
  }
}
`;

export default bai({
  title: "11.3 — Resilience patterns proven by experiment: timeouts, retries with jitter, circuit breakers, bulkheads|||11.3 — Mẫu bền vững được chứng minh bằng thí nghiệm: timeout, thử lại có jitter, cầu dao, vách ngăn",
  slug: "vhl-11-3-mau-ben",
  description: "Đếm số lượt gọi và người bị ảnh hưởng khi đổi hạn chờ, lịch thử lại, cầu dao và vách ngăn.",
  file: "mau-ben.py",
  output: `
timeout None calls affected healthy_ok 10 16 0
timeout 2 calls affected healthy_ok 10 10 6
jitter False calls affected retry_peak 300 100 100
jitter True calls affected retry_peak 261 4 26
breaker False calls 100 affected 100
breaker True calls 5 affected 100
cap 10 calls affected healthy_ok 10 16 0
cap 4 calls affected healthy_ok 4 10 6
`,
  real: { en: code('javascript', example), vi: code('javascript', example) },
  en: `
<p class="lead">A class finishes at noon. Ten students open the recommendations panel just as its supplier starts responding slowly. Six others only want to check their bookings. Everyone gets the same spinning icon. The two pages have different URLs, but their requests compete for the same ten places in the application.</p>
<p>You will test four changes under controlled conditions. For each one, count how many calls reach the dependency and how many people miss the result they wanted. Sometimes the best change protects the rest of the system while the original feature stays unavailable.</p>
<h3>Follow the slot</h3>
<p>A slot represents permission to do one piece of work. It could be a connection borrowed from a pool or a place in a worker queue. The dependency is the service this work needs. A single waiting call can occupy a slot even when it consumes almost no CPU.</p>
<pre><code class="language-text">ten slots → slow recommendations → wait for a reply
          → booking checks       → need a free slot
                                    ↓
                      deadline or immediate refusal</code></pre>
<p>A timeout limits the wait. Suppose an operation has a total budget of 500 milliseconds. You spend 120 getting a connection and reserve 80 to format and deliver the answer. Subtract both from 500 and you have at most 300 for the remote call and any retries.</p>
<p>There is a difference between a caller giving up and the remote worker stopping. A timeout helps another caller only if the scarce resource becomes available. In the model below, cancellation releases the slot immediately. In a real system, verify that assumption using the count of active operations.</p>
<h3>Why everyone comes back together</h3>
<p>A retry sends the operation again. If a hundred clients fail together and all retry one second later, the next burst has a hundred calls. A second fixed wait produces the same burst again. There are now three hundred attempts for one hundred people.</p>
<p>Backoff increases the interval between attempts. Jitter adds randomness so clients using the same policy no longer return at the same instant. Give the first retry a window of one to five ticks and the next one a window of one to ten ticks. Count from the preceding failure each time.</p>
<p>Set an overall deadline as well as an attempt limit. A delay that ends after the caller has left is wasted work. Only repeat operations that are safe to repeat, and keep the same idempotency key when a write is designed to support retries.</p>
<h3>When waiting makes no sense</h3>
<p>A circuit breaker tracks recent outcomes. In the closed state calls pass through. Enough failures open the breaker and subsequent calls receive a quick refusal or a fallback. After a cooling period, a half-open breaker admits a small number of probes to check whether the service has recovered.</p>
<p>The name comes from an electrical breaker. If the fault persists, closing it repeatedly gives you more interruptions. In software, set a limit on probes and decide what evidence will close the breaker again. A single success from a cached response may tell you little about the operation that failed.</p>
<p>A bulkhead reserves capacity for separate classes of work. Picture a vessel with watertight compartments. One leak can flood a compartment without filling the rest. In our example, the recommendation path can occupy four of the ten slots. That leaves six for checking reservations.</p>
<h3>Run four comparisons</h3>
<p>Use Python 3. A tick lasts an imaginary hundred milliseconds. The script uses a local clock and a fixed random seed. It checks for a STOP file before each case. Ctrl+C ends the run, and there are no services or files to clean up.</p>
<p>The first and last comparisons use the same arrivals. Ten slow calls enter at tick zero and need twelve ticks to finish. Six checks arrive at tick three and need one tick. The fixture refuses checks that cannot start immediately. All ten original callers miss their deadline in either variant.</p>
<p>The retry test has one hundred distinct callers. The dependency fails before tick four and then answers immediately. Each caller can try at most three times. The script counts the largest number of retries in one tick, excluding the initial wave.</p>
<p>The breaker test sends a hundred calls in sequence to a dependency that always fails. After five failures it opens for the remainder of this short run. The program does not model the probe interval here.</p>
<p>Save this as <code>mau-ben.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>Without cancellation, every slot stays busy at tick three. With a two-tick timeout, all six checks get through. The number of slow calls stays at ten. The difference is six people who can now see their booking.</p>
<p>With a fixed retry interval, all attempts finish before tick four. With backoff and jitter, the dependency receives 261 calls and the largest retry wave falls to 26. Four people still fail. Here the retry window is long enough for recovery, and this fixture has no overall deadline.</p>
<p>The breaker reduces calls from a hundred to five. All hundred users still miss the feature. With the bulkhead, only four slow calls start, six are refused and six unrelated users get through. Count the refusal as an affected person even though no remote call was made.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This example limits concurrent recommendation reads in a single Node process. The limit check and increment happen before the first await. A full process returns an empty list with a flag that lets the interface explain why. The finally block releases the slot on success or failure.</p>
<p>Hold four test promises open, then request a fifth list. Expect the degraded flag and no fifth call to load. Reject a held promise, wait for its caller to finish and verify another read can enter. Repeat with a reader that honours the signal to check the deadline.</p>
<h3>What does the fallback promise?</h3>
<p>An empty list may mean there are no rooms or that a recommendation failed. Those cases need different messages. Decide which facts the user can still rely on. Showing an old recommendation with its update time can be acceptable, while claiming a room is available needs a fresh check.</p>
<p>For the breaker, test the recovery path as carefully as the refusal path. Give a probe a representative request, keep its cost small and watch the first group of normal calls after recovery. A sudden return to full demand can reopen the breaker immediately.</p>
<h3>Common mistakes</h3>
<p>A client and a gateway each allow three attempts. A developer counts three calls per user and plans for that rate. If each gateway attempt starts its own three calls, one request can generate nine. Trace the attempt numbers across boundaries.</p>
<p>Another team sets the timeout below the normal service time. Good responses now arrive after the deadline, and retries add load to a working dependency. Compare the policy with healthy tail latency and the user's remaining budget.</p>
<h3>When volume grows tenfold</h3>
<p>A limit of four per process becomes forty across ten workers. Compare the sum with downstream capacity and leave room for other callers. Track how much retry traffic each route contributes during recovery.</p>
<h3>Abuse and defence</h3>
<p>Protect the shared retry budget from a single account. Bound repeated attempts by caller and operation, and keep the recovery probes under service control. Verify that public requests cannot force a breaker to reset.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many booking checks survive when the recommendation cap is four?</p>
<details><summary>Calculate the capacity</summary><p>Ten minus four leaves six slots. All six checks pass and ten recommendation users remain affected.</p></details>
<p><strong>Advanced.</strong> Make the dependency recover at tick two in the retry test. What happens to the fixed schedule?</p>
<details><summary>Try the change</summary><p>Replace the tick four condition with tick two. The first retry still fails and the second succeeds. The fixed schedule sends 300 calls with a peak of 100 and zero affected users.</p></details>
<p><strong>LabFlow.</strong> Choose one optional panel and one essential operation. Propose a capacity split and a user message for the optional panel when its quota is exhausted.</p>
<h3>Check your understanding</h3>
<p>What does a timeout guarantee here? A. An earlier end to the wait. B. A committed write. C. A healthy supplier.</p>
<details><summary>Answer</summary><p>A describes the local limit. B depends on the remote outcome and C needs separate evidence.</p></details>
<p>What reduces the peak of simultaneous retries? A. A larger pool. B. Randomised delays. C. A fixed second attempt.</p>
<details><summary>Answer</summary><p>B spreads the calls. A changes capacity and C preserves the shared timing.</p></details>
<p>When the breaker opens, who still misses the feature? A. Only the first five. B. Nobody. C. All hundred callers.</p>
<details><summary>Answer</summary><p>C follows from the missing fallback. A ignores refused callers and B treats refusal as success.</p></details>
<p>Where should a bulkhead reserve capacity? A. Between competing classes of work. B. Only in logs. C. After all callers finish.</p>
<details><summary>Answer</summary><p>A protects work at admission. B changes visibility alone and C arrives too late.</p></details>
<h3>At an interview</h3>
<p><strong>“Would you add retries to an overloaded service?”</strong></p>
<p>I'd first find out which failures are transient and how many attempts the caller already makes. If there is spare time and the operation is safe to repeat, I'd try bounded retries with jitter and measure the extra load.</p>
<p><strong>“What would make you change the breaker threshold?”</strong></p>
<p>I'd look at the number of calls and the mix of failures. Five errors in six calls and five in a thousand mean different things. I'd test the new threshold against ordinary traffic and a known failure.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-4-tai-va-loi">Next lesson</a> adds a busy period to the experiment.</p>
`,
  vi: `
<p class="lead">Tan tiết buổi trưa, mười sinh viên mở bảng gợi ý đúng lúc dịch vụ gợi ý trả lời chậm. Sáu bạn khác chỉ muốn kiểm tra phòng đã đặt. Cả nhóm đều nhìn thấy vòng tròn quay. Hai trang đi theo hai đường khác nhau nhưng lại tranh nhau mười chỗ làm việc trong ứng dụng.</p>
<p>Bạn sẽ thử bốn cách xử lý rồi đếm số lượt tới dịch vụ phụ thuộc và số người không nhận được kết quả mong muốn. Có cách cứu được cả phần còn lại của ứng dụng dù tính năng ban đầu vẫn đang hỏng.</p>
<h3>Theo dõi một chỗ làm việc</h3>
<p>Một chỗ có thể là kết nối mượn từ nhóm dùng chung hoặc quyền chạy một việc trong nhóm tiến trình. Dịch vụ phụ thuộc (dependency) là nơi việc ấy cần gọi tới. Một lượt chờ gần như không dùng CPU vẫn có thể giữ chỗ rất lâu.</p>
<pre><code class="language-text">Mười chỗ → gợi ý trả lời chậm → đợi kết quả
         → kiểm tra lượt đặt  → cần chỗ trống
                                      ↓
                         hết hạn hoặc bị từ chối</code></pre>
<p>Hạn chờ (timeout) giới hạn thời gian đợi. Giả sử cả thao tác có 500 mili giây. Bạn mất 120 để lấy kết nối và dành 80 để dựng rồi gửi câu trả lời. Lấy 500 trừ hai phần ấy, còn nhiều nhất 300 mili giây cho cả lần gọi đi và các lần thử lại.</p>
<p>Bên gọi thôi chờ chưa chắc bên kia đã thôi làm. Đặt hạn chỉ giúp lượt sau nếu tài nguyên khan hiếm được trả lại. Trong mô hình dưới đây, huỷ là trả chỗ ngay. Khi làm thật, xem số việc đang chạy để kiểm giả định ấy.</p>
<h3>Vì sao cả đám lại quay lại cùng lúc?</h3>
<p>Thử lại (retry) là gửi lại thao tác. Một trăm bên gọi cùng gặp lỗi rồi đều đợi một giây thì giây sau lại có một trăm lượt tới. Đợi thêm một khoảng cố định nữa lại có một đợt y như vậy. Một trăm người đã sinh ra ba trăm lượt gọi.</p>
<p>Lùi dần (backoff) làm khoảng đợi dài lên qua mỗi lần. Thêm độ lệch ngẫu nhiên (jitter) giúp các bên dùng cùng quy tắc quay lại vào những lúc khác nhau. Mình cho lần thử lại đầu tiên chọn từ một tới năm nhịp, lần sau chọn từ một tới mười. Mỗi khoảng tính từ lần lỗi ngay trước đó.</p>
<p>Ngoài số lần tối đa, hãy đặt hạn chung. Nếu tới lúc thử lại mà người gọi đã bỏ đi thì lượt ấy chỉ tốn thêm tài nguyên. Chỉ lặp thao tác an toàn khi gửi lại. Với lệnh ghi có khoá chống trùng (idempotency key), giữ nguyên khoá qua các lần.</p>
<h3>Khi chờ thêm cũng chẳng ích gì</h3>
<p>Cầu dao (circuit breaker) theo dõi kết quả gần đây. Khi đóng, nó cho lượt gọi đi qua. Đủ nhiều lỗi thì cầu dao mở, các lượt sau nhận lời từ chối nhanh hoặc kết quả thay thế. Sau một khoảng nghỉ, trạng thái nửa mở cho một ít lượt thử qua để xem dịch vụ đã hồi phục chưa.</p>
<p>Bạn có thể hình dung cầu dao điện trong nhà. Chỗ chập còn đó thì cứ đóng lại cũng chỉ làm điện ngắt thêm lần nữa. Trong phần mềm, mình giới hạn số lượt thăm dò và chọn bằng chứng đủ để đóng lại. Một câu trả lời lấy từ bộ nhớ đệm chưa chắc cho biết thao tác bị lỗi đã chạy được.</p>
<p>Vách ngăn (bulkhead) dành sức phục vụ riêng cho từng loại việc. Tàu có khoang kín thì nước vào một khoang vẫn còn các khoang khác. Ở đây đường gợi ý được dùng tối đa bốn trong mười chỗ. Sáu chỗ còn lại đủ cho nhóm kiểm tra lượt đặt.</p>
<h3>Chạy bốn phép so</h3>
<p>Dùng Python 3. Mỗi nhịp tượng trưng cho một trăm mili giây. Chương trình dùng đồng hồ giả và hạt ngẫu nhiên cố định. Trước mỗi trường hợp nó kiểm tệp STOP. Bạn cũng có thể nhấn Ctrl+C. Lab không tạo dịch vụ hay tệp nào cần dọn.</p>
<p>Phép so đầu và cuối dùng cùng lịch tới. Mười lượt chậm bắt đầu ở nhịp không, cần 12 nhịp mới xong. Sáu lượt kiểm tra tới ở nhịp ba, mỗi lượt cần một nhịp. Nếu không có chỗ ngay thì bị từ chối. Cả mười người gọi gợi ý đều lỡ hạn trong hai cách.</p>
<p>Phép thử lại có một trăm người. Dịch vụ trả lỗi trước nhịp bốn rồi trả lời ngay từ nhịp bốn trở đi. Mỗi người được gọi tối đa ba lần. Chương trình đếm đợt thử lại lớn nhất trong một nhịp, bỏ qua đợt gọi đầu tiên.</p>
<p>Ở phép thử cầu dao, một trăm lượt đi lần lượt tới dịch vụ luôn lỗi. Qua năm lần thất bại, cầu dao mở tới hết buổi thử ngắn này. Phần thăm dò sau khi nghỉ chưa có trong mô hình.</p>
<p>Lưu mã vào <code>mau-ben.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Khi không huỷ, cả mười chỗ đều bận ở nhịp ba. Đặt hạn hai nhịp thì cả sáu lượt kiểm tra đều qua. Số lượt gọi chậm vẫn là mười. Thay đổi ở đây là sáu người đã xem được lượt đặt của mình.</p>
<p>Đợi cố định khiến mọi lần gọi kết thúc trước nhịp bốn. Khi lùi dần có jitter, dịch vụ nhận 261 lượt, đợt thử lại đông nhất còn 26. Bốn người vẫn thất bại. Khoảng thử lại trong mô hình đủ dài để gặp lúc dịch vụ đã hồi phục, vì bài này chưa đặt hạn chung.</p>
<p>Cầu dao giảm số lượt gọi từ một trăm xuống năm. Cả trăm người vẫn không dùng được tính năng. Với vách ngăn, chỉ bốn lượt chậm bắt đầu, sáu lượt bị từ chối và sáu người ở đường khác được phục vụ. Người bị từ chối vẫn chịu ảnh hưởng dù chưa có lượt gọi đi.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Đoạn Node giới hạn số lượt đọc gợi ý đồng thời trong một tiến trình. Mình kiểm rồi tăng bộ đếm trước lệnh await đầu tiên. Khi hết chỗ, hàm trả danh sách rỗng kèm cờ để giao diện giải thích. Khối finally trả lại chỗ dù bên kia thành công hay báo lỗi.</p>
<p>Giữ bốn lời hứa đang đợi, sau đó gọi đọc danh sách thứ năm. Bạn cần thấy cờ degraded và hàm load chưa được gọi lần thứ năm. Cho một lời hứa báo lỗi, đợi bên gọi kết thúc rồi kiểm lượt mới đã vào được. Thử thêm với hàm đọc có xử lý tín hiệu huỷ để kiểm hạn chờ.</p>
<h3>Kết quả thay thế hứa gì với người dùng?</h3>
<p>Danh sách rỗng có thể nghĩa là hết phòng hoặc dịch vụ gợi ý gặp lỗi. Hai trường hợp cần hai lời nhắn khác nhau. Hãy quyết định thông tin nào người dùng vẫn tin được. Gợi ý cũ kèm giờ cập nhật có thể chấp nhận được, còn khẳng định phòng đang trống thì cần kiểm mới.</p>
<p>Với cầu dao, hãy thử đường hồi phục kỹ như đường từ chối. Chọn lượt thăm dò đại diện, ít tốn tài nguyên rồi theo dõi nhóm gọi bình thường đầu tiên sau khi mở lại dịch vụ. Nếu cả đám quay lại cùng lúc, cầu dao có thể ngắt lần nữa.</p>
<h3>Lỗi hay gặp</h3>
<p>Ứng dụng và cổng vào đều cho tối đa ba lần gọi. Bạn tính ba lượt mỗi người nên dự trù máy theo mức ấy. Nếu mỗi lượt ở tầng ngoài lại sinh ba lượt bên trong, một yêu cầu có thể thành chín. Theo dấu số lần thử qua từng tầng.</p>
<p>Có đội đặt hạn thấp hơn thời gian trả lời bình thường. Kết quả tốt về quá muộn, các lần thử lại làm dịch vụ đang khoẻ thêm bận. So hạn với độ trễ của nhóm chậm lúc bình thường và phần thời gian người dùng còn chờ được.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mỗi tiến trình giữ tối đa bốn chỗ thì mười tiến trình có thể dùng tới 40. So tổng ấy với sức chịu của dịch vụ phía sau và dành chỗ cho bên gọi khác. Đo từng đường đóng góp bao nhiêu lượt thử lại lúc hồi phục.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Giới hạn lượt thử lại theo bên gọi và thao tác để một tài khoản không dùng hết phần chung. Để dịch vụ tự điều khiển lượt thăm dò. Kiểm xem yêu cầu từ bên ngoài có ép cầu dao đóng lại được không.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Giới hạn gợi ý ở bốn chỗ thì bao nhiêu lượt kiểm tra qua được?</p>
<details><summary>Xem cách tính</summary><p>Mười trừ bốn còn sáu. Cả sáu lượt kiểm tra đều qua, mười người gọi gợi ý vẫn chịu ảnh hưởng.</p></details>
<p><strong>Nâng cao.</strong> Cho dịch vụ hồi phục ở nhịp hai. Lịch thử lại cố định cho kết quả gì?</p>
<details><summary>Xem cách làm</summary><p>Đổi điều kiện hồi phục từ nhịp bốn sang hai. Lần thử lại đầu vẫn lỗi, lần thứ hai thành công. Lịch cố định có 300 lượt gọi, đợt lớn nhất 100 và không còn người thất bại.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một bảng thông tin phụ và một thao tác thiết yếu. Đề xuất cách chia chỗ và lời nhắn khi bảng phụ hết phần được cấp.</p>
<h3>Tự kiểm tra</h3>
<p>Hạn chờ đảm bảo gì trong lab? A. Kết thúc đợi sớm hơn. B. Ghi đã thành công. C. Dịch vụ kia đã khoẻ.</p>
<details><summary>Đáp án</summary><p>A mô tả giới hạn ở bên gọi. B tuỳ kết quả bên kia, còn C cần bằng chứng riêng.</p></details>
<p>Điều gì giúp giảm đỉnh thử lại? A. Nhóm kết nối lớn hơn. B. Khoảng đợi ngẫu nhiên. C. Lần gọi thứ hai cố định.</p>
<details><summary>Đáp án</summary><p>B rải lượt gọi ra. A đổi sức chứa, C vẫn giữ mọi người cùng nhịp.</p></details>
<p>Cầu dao mở rồi thì ai vẫn mất tính năng? A. Chỉ năm người đầu. B. Không ai cả. C. Cả trăm người.</p>
<details><summary>Đáp án</summary><p>C đúng vì chưa có kết quả thay thế. A bỏ qua lượt bị từ chối, B tính từ chối thành công.</p></details>
<p>Vách ngăn cần chia chỗ ở đâu? A. Giữa các loại việc tranh tài nguyên. B. Chỉ trong nhật ký. C. Sau khi mọi lượt xong.</p>
<details><summary>Đáp án</summary><p>A bảo vệ lúc nhận việc. B chỉ thay đổi cách nhìn, C đã quá muộn.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Em có thêm thử lại khi dịch vụ quá tải không?”</strong></p>
<p>Em xem lỗi nào chỉ thoáng qua và bên gọi đã thử bao nhiêu lần. Nếu còn đủ thời gian và thao tác lặp được an toàn, em thử giới hạn số lần, thêm jitter rồi đo lượng tải phát sinh.</p>
<p><strong>“Khi nào em sửa ngưỡng cầu dao?”</strong></p>
<p>Em nhìn số lượt và loại lỗi. Năm lỗi trên sáu lượt khác hẳn năm lỗi trên một nghìn lượt. Em thử ngưỡng mới với tải bình thường và một lỗi đã biết.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-4-tai-va-loi">Bài kế tiếp</a> sẽ đặt cùng một lỗi vào giờ vắng và giờ đông.</p>
`,
});
