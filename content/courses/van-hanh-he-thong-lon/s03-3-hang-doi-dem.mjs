import { bai, code, source } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-3-3-hang-doi-dem',
  title: "3.3 — Queues as shock absorbers: accept fast, process steadily, never oversell|||3.3 — Hàng đợi làm giảm xóc: nhận nhanh, xử lý đều, không bán quá số lượng",
  description: "Dùng hàng đợi có giới hạn để nhận đặt chỗ, giữ tồn kho nguyên tử, đo thời gian tới thông báo và xử lý những lần giao việc bị lặp hoặc mất dấu.",
  output: `
protected False
sec 0 pending 22 sold 8
sec 1 pending 44 sold 16
sec 2 pending 66 sold 24
sec 3 pending 58 sold 32
sec 4 pending 50 sold 40
sec 5 pending 42 sold 48
sec 6 pending 64 sold 56
sec 7 pending 56 sold 64
sec 8 pending 48 sold 72
sec 9 pending 40 sold 80
sec 10 pending 32 sold 88
sec 11 pending 24 sold 96
sec 12 pending 16 sold 104
sec 13 pending 8 sold 112
sold 120 excess 60 peak 74 busy 0 empty 0 repeat 20
last_notice_sec 14 longest_wait 9
protected True
sec 0 pending 16 sold 8
sec 1 pending 16 sold 16
sec 2 pending 16 sold 24
sec 3 pending 8 sold 32
sec 6 pending 12 sold 48
sec 7 pending 4 sold 56
sold 60 excess 0 peak 24 busy 50 empty 10 repeat 20
last_notice_sec 8 longest_wait 2
`,
  real: { file: 'giu-cho.mjs', output: `
guarded false held 12 left -7 retry 200
guarded true held 5 left 0 retry 200
`,
  },
  en: `
<p class="lead">On Monday morning a technician prints the attendance sheet for a workshop with sixty seats. There are seventy-two names. The booking service sent every student a confirmation, and the worker that sent those messages has a clean log. The technician asks which twelve students should stay home. Nobody on the engineering team wants to answer that question.</p>
<p>You'll build a small model of the booking desk and find the decision that lets it promise too many seats. Then you'll work out how much work the desk can safely accept, how to keep track of a reservation across a crash and what to tell someone who is still waiting.</p>

<h3>Two different kinds of waiting</h3>
<p>In the last lesson, a student in the waiting room had permission to enter when their turn came. Now the student has picked a workshop and pressed the button. The application can either do everything while the browser waits or take responsibility for the request and finish it later. In the latter case, the person needs a receipt they can use even after closing the browser.</p>
<p>Imagine a clerk taking forms at a counter. The clerk can put a form in a tray in a few seconds. Checking eligibility and preparing the attendance list takes longer. A <strong>queue</strong> is that tray, and a <strong>worker</strong> is the person taking forms out of it. In software, several workers may share the tray. Each can take the next job when it has capacity.</p>
<pre><code class="language-text">Submit → check identity → reserve one seat and record work
                                    |
          receipt ← accepted ← durable record
                                    |
                                  queue → worker → final decision
                                                        |
                                          status page + notification</code></pre>
<p>For the student, a response such as HTTP 202 means the request has been accepted for processing. Put a request reference and a status link in the response. The screen can say “We've received your request. Check here for the result.” If the student already has a guaranteed place, make that promise only after the authoritative booking record says so.</p>
<p>For the service, accepting work is a commitment to reach a final state. A message held only in memory may disappear on restart. A durable record survives the failures you designed it to survive. Write down those assumptions. A record that survives a process restart might still vanish with the disk.</p>

<h3>The number that has to stay true</h3>
<p>There are sixty seats. At any instant, confirmed bookings plus live holds must be at most sixty. A <strong>hold</strong> temporarily takes a seat out of circulation while the request is being decided. The rule about the sum is an <strong>invariant</strong>, something that must remain true even if two requests arrive together.</p>
<p>Say there are 57 confirmations and two live holds. That leaves 60 − 57 − 2 = 1 seat. Two handlers both read one free seat. If each later writes its own decision, both may accept. After both finish you have 57 confirmations and four holds. The problem already exists before anyone sends a notification.</p>
<p>With Redis as the reservation desk, arrange for one <strong>atomic</strong> operation to check the request reference, check availability and put a hold against that reference. Other callers must see the effect as a single step. A duplicate should find the existing result. If the hold expires, only the current owner may release or confirm it, and only once. For the mechanics see <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3 on server-side logic</a>.</p>
<p>A decision made atomically in one store still has to reach the queue. Suppose a process gets a hold and crashes before it publishes a job. The seat disappears from sale and the student waits forever. Reverse the order and a worker can receive a job before a hold exists. These are two different failures, and you can simulate either one by stopping a test process between the two writes.</p>
<p>One practical design for a small team is to keep the authoritative reservation and a record of work to publish in one database transaction. That second record is an <strong>outbox</strong> entry. A separate process sends it and can resume after a crash. Redis can screen demand in front of that transaction. If Redis loses a recent hold during failover, the database must still enforce the capacity rule before issuing a final confirmation.</p>
<p>Where Redis itself owns the temporary holds, give each hold a deadline and a reference that lets a repair job find it. Reconcile outstanding holds against the durable booking records. If you cannot establish which holds survived, pause admissions for the affected workshop while you check. The <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">System Design lesson on expiring reservations</a> covers the underlying booking design.</p>

<h3>How full should the tray get?</h3>
<p>Suppose workers finish eight jobs per second and students arrive at thirty per second for three seconds. If you accept everything, the line grows by 30 − 8 = 22 jobs a second. After three seconds, 66 jobs remain. Even with nobody else arriving, clearing them takes 66 ÷ 8 = 8.25 seconds at that rate.</p>
<p>If a hold lasts five seconds, that backlog can outlive the very seats it is supposed to protect. Budget time for the final database write and for a worker to be restarted. If you allow three seconds for queueing, a first estimate is 3 × 8 = 24 pending jobs. Check that estimate against the actual age of the oldest job. A worker stuck on one slow dependency can make a short line old.</p>
<p>When you reach the limit, tell the producer to slow down. That signal is <strong>backpressure</strong>. The waiting room can admit fewer people, and the booking endpoint can refuse a new request while there is still time for the student to decide what to do. If you already issued a receipt, keep the status lookup available even when new admissions stop.</p>

<h3>Watch the tray fill and empty</h3>
<p>Save this as <code>hang-doi-dem.py</code> and run it with Python 3. The script shuffles ninety buyers with seed 33. Thirty arrive in each of the first three seconds. At second 6 another thirty arrive. Each group also repeats its first five submissions. The producer takes a whole batch before the worker processes up to eight jobs. A notification is counted in the same tick as completion.</p>
<p>The first run assumes the opening stock is still available and lets every distinct buyer through. In the second, each queued job represents one live hold. The check and insertion happen together in a single-threaded simulation. There is no Redis server, disk or network here. The script checks that all accepted work drains and that the protected run respects capacity. I ran it three times and got these counts.</p>
<!-- lab -->
<p>The first run peaks at 74 pending jobs before the worker starts in second 2. After eight completions, the printed count is 66. By the end of second 7, 64 students have been confirmed for sixty seats. The service has done exactly what its producer told it to do.</p>
<p>In the protected run, the first batch fills the tray with 24 forms. Eight go through, leaving sixteen. The next two batches can each add eight more. By the end of second 2, the desk has accepted 24 + 8 + 8 = 40 jobs. Of the ninety first arrivals, fifty hit the queue limit. At second 6, twenty seats remain. Twenty of the new arrivals get a hold and ten hear that the workshop is full.</p>
<p>The last notice goes out at second 8 instead of second 14. The longest wait drops from nine ticks to two. The twenty repeats in the summary refer to calls for requests already accepted. In another run, a repeat of a refused call can count as another refusal. These counters measure calls, and the <code>sold</code> count measures distinct people.</p>

<h3>Putting it into a real system</h3>
<p>Here the five seats belong to a single process. Twelve people submit together. The check, decrement and record happen without yielding to another callback. Ask for the winning hold again after the stock reaches zero.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>The first run goes seven seats below zero. The protected run stops at five and the repeated request still gets 200. This order of checks matters. If you check stock first, the person who got the last seat can hear “sold out” on retry.</p>
<p>For several processes, put the decision where they share state. In this Lua script the first key holds the free count and the second identifies the request. On a Redis cluster both keys must belong to the same slot. I tested with one seat, asking for A, A and B. The replies were 1, 2 and 0, and the remaining count was zero.</p>
${code('lua', source('giu-cho.lua'))}
<p>This is the admission step only. Give the hold a deadline and release it through a separate atomic transition that returns the seat exactly once. Expiring the key alone would lose the seat.</p>
<p>In PostgreSQL, bind the stock row ID and requested quantity in that order. The condition and subtraction happen in one statement. On a test row with one seat, my first call returned zero remaining and the second returned no row. Keep the request record in the same transaction and check the number of returned rows before confirming.</p>
${code('sql', source('giu-cho.sql'))}
<h3>Common mistakes after the first successful test</h3>
<p>A worker writes the booking and crashes before acknowledging the message. The queue offers the job again. If the new worker simply sends another confirmation, the student may think there are two bookings. Look up the final state by request reference, make the write safe to repeat and keep a separate record of notification delivery. You'll study the consumer side in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Kafka 4.2</a>.</p>
<p>Another team treats an email failure as a booking failure and gives the seat away. A student can now have a valid receipt and no seat. The status page should read the booking record. Retry the notification independently and give support a way to find the decision using the receipt.</p>

<h3>When volume grows tenfold</h3>
<p>With ten workshops of sixty seats each, a single busy workshop can keep all the others waiting. Track the oldest job and completion rate per workshop or group of workshops. Give quieter groups a share of the workers. For a single popular event, measure how much time all workers spend competing for the same inventory record before adding more of them.</p>
<p>If one worker manages eight jobs per second and you need eighty, ten workers are a starting estimate. Test them against the shared database. If the group manages only forty, a three-second queue budget now buys space for about 120 jobs. A limit of 240 chosen from the estimate would let the line grow to roughly six seconds.</p>

<h3>Abuse and defence</h3>
<p>Someone can keep a workshop full by repeatedly taking holds and letting them expire. Count live holds per verified account and limit how many a student may have for the same time slot. Review repeated expiry patterns before suspending an account. A slow payment service can produce much the same pattern. Avoid exposing a student's booking details to anyone who merely knows a reference number.</p>

<h3>Practice at the booking desk</h3>
<p><strong>Basic.</strong> Lower the tray limit to sixteen. Predict how many seats will still be available after all the notices go out.</p>
<details><summary>Show the numbers</summary><p>Set <code>LIMIT = 16</code>. The first three batches get 16 + 8 + 8 places. The last batch gets sixteen more. My run confirmed 48, leaving twelve seats. The longest wait was one tick.</p></details>
<p><strong>Advanced.</strong> Halve the worker rate and leave the original tray limit in place. Explain the change in the repeat counter.</p>
<details><summary>Show the modified run</summary><p>Set <code>RATE = 4</code>. My run ended with 48 sold, 74 busy responses, 18 recognised repeats and a longest wait of five ticks. At second 2 there is room for four bookings, so the fifth repeated request belongs to a refused buyer. It counts as another refusal. The same thing happens in second 1.</p></details>
<p><strong>LabFlow.</strong> Choose a room and produce a short test plan for two requests competing for its last place. Include a restart between recording the reservation and notifying the student. Use the status page, the durable record and the count of live holds as evidence.</p>

<h3>Test your decisions</h3>
<p>1. There are 57 bookings and two live holds for sixty seats. How many more holds can you grant? A. One. B. Three. C. Two.</p>
<details><summary>Answer</summary><p>A leaves the total at sixty. B ignores the existing holds. C takes the number already held as the number free.</p></details>
<p>2. A 202 receipt arrives. What can the student conclude? A. The booking is fully confirmed. B. The email went out. C. Processing is pending.</p>
<details><summary>Answer</summary><p>C describes the response. A needs the final booking decision. B depends on a separate delivery step.</p></details>
<p>3. The queue grows by 22 jobs each second. Which action slows the growth? A. Raise the queue limit. B. Reduce admissions. C. Extend the email timeout.</p>
<details><summary>Answer</summary><p>B reduces the arrival rate. A allows a longer line at the same growth rate. C can keep a worker occupied for longer.</p></details>
<p>4. A worker crashes after committing a booking. What should its replacement do first? A. Release the seat. B. Create a new booking. C. Check the recorded decision.</p>
<details><summary>Answer</summary><p>C lets the worker resume safely. A could free a confirmed seat. B risks charging or booking twice.</p></details>

<h3>Interview questions</h3>
<p><strong>“Does using a queue prevent overselling?”</strong></p>
<p>“It helps me control how fast we process requests. I'd still need a capacity check where we reserve stock. In our exercise, a perfectly orderly queue sold 120 places in a room with sixty seats.”</p>
<p><strong>“Why would you refuse requests while there are still free seats?”</strong></p>
<p>“I'd check whether we can decide those requests before their holds expire. If the oldest job is already close to that deadline, I'd slow admissions and keep the status page available. Once the workers catch up, we can offer the remaining seats.”</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a> asks what to do when even a short line is too long for the work arriving now.</p>
`,
  vi: `
<p class="lead">Sáng thứ hai, kỹ thuật viên in danh sách dự buổi thực hành. Phòng có sáu mươi chỗ mà danh sách dài tới bảy mươi hai tên. Tất cả đều đã nhận thư xác nhận. Nhật ký của tiến trình gửi thư cũng sạch sẽ. Anh kỹ thuật viên hỏi giờ bảo mười hai bạn nào ở nhà. Cả đội làm phần mềm ngồi im.</p>
<p>Bài này giúp bạn tìm ra chỗ hệ thống đã hứa quá số ghế, tính xem nên nhận thêm bao nhiêu việc và theo dấu một lượt giữ chỗ qua lần máy chủ khởi động lại. Bạn cũng sẽ biết nên nói gì với người đang đợi kết quả.</p>

<h3>Hai lần đợi khác nhau</h3>
<p>Ở bài trước, bạn sinh viên đợi tới lượt để vào trang đặt phòng. Giờ bạn ấy đã chọn buổi học và bấm gửi. Ứng dụng có thể làm mọi việc trong lúc trình duyệt chờ, hoặc nhận yêu cầu rồi xử lý sau. Nếu chọn cách thứ hai, người gửi cần một biên nhận dùng được cả khi đã đóng trình duyệt.</p>
<p>Hãy hình dung quầy nhận hồ sơ. Nhân viên mất vài giây để nhận tờ đơn bỏ vào khay. Kiểm tra điều kiện và lập danh sách học viên thì lâu hơn. <strong>Hàng đợi</strong> (queue) giống cái khay ấy. Tiến trình xử lý (worker) là người lấy từng tờ ra làm. Nhiều người có thể dùng chung khay, ai rảnh thì lấy việc tiếp theo.</p>
<pre><code class="language-text">Gửi đơn → kiểm tra danh tính → giữ chỗ và ghi việc cần làm
                                       |
        Biên nhận ← đã tiếp nhận ← bản ghi bền vững
                                       |
                                    hàng đợi → worker → kết quả
                                                           |
                                            trang tra cứu + thông báo</code></pre>
<p>Mã HTTP 202 cho biết hệ thống đã nhận yêu cầu để xử lý. Bạn gửi kèm mã tra cứu và đường dẫn xem trạng thái. Trên màn hình có thể ghi “Đã nhận yêu cầu của bạn. Xem kết quả tại đây.” Chỉ báo chắc chắn có chỗ khi bản ghi đặt phòng chính thức đã xác nhận.</p>
<p>Nhận việc rồi thì hệ thống phải đưa việc đó tới một kết quả cuối cùng. Tin nhắn chỉ để trong bộ nhớ có thể mất khi khởi động lại. Khi gọi một bản ghi là bền vững (durable), bạn cần nói rõ nó chịu được sự cố nào. Qua được lần khởi động lại tiến trình rồi, có khi mất đĩa vẫn mất dữ liệu.</p>

<h3>Phép cộng lúc nào cũng phải đúng</h3>
<p>Phòng có sáu mươi ghế. Dù lúc nào, số chỗ đã xác nhận cộng với số chỗ đang giữ còn hiệu lực cũng phải nhỏ hơn hoặc bằng sáu mươi. Lượt giữ chỗ (hold) tạm rút một ghế khỏi phần còn bán trong lúc xét yêu cầu. Điều kiện luôn phải đúng ấy gọi là <strong>bất biến</strong> (invariant).</p>
<p>Giả sử đã xác nhận 57 chỗ và đang giữ hai. Vậy còn 60 − 57 − 2 = 1 chỗ. Hai tiến trình cùng đọc thấy còn một. Nếu mỗi bên tự ghi quyết định sau đó, cả hai đều có thể nhận. Lúc này có 57 chỗ đã xác nhận và bốn chỗ đang giữ. Chưa ai gửi thư mà hệ thống đã hứa quá số ghế.</p>
<p>Nếu dùng Redis để giữ chỗ, bạn gộp việc kiểm mã yêu cầu, xem số chỗ còn lại và tạo lượt giữ theo mã ấy vào một thao tác <strong>nguyên tử</strong> (atomic). Từ bên ngoài, mọi người thấy cả việc xảy ra trong một bước. Gửi lại cùng yêu cầu thì nhận kết quả đã có. Khi xác nhận hoặc trả chỗ, phải kiểm tra đúng mã lượt giữ hiện hành và chỉ cho phép chuyển trạng thái một lần. Cách thực hiện đã có ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>.</p>
<p>Quyết định ở Redis còn phải tới được hàng đợi. Giả sử tiến trình giữ được chỗ rồi chết trước khi gửi việc. Ghế biến mất khỏi danh sách còn trống, người đăng ký đợi mãi. Đảo thứ tự thì worker có thể nhận việc trước khi có chỗ giữ. Bạn thử dừng tiến trình giữa hai lần ghi trong môi trường thử để thấy từng tình huống.</p>
<p>Đội nhỏ có thể ghi lượt giữ chính thức và việc cần gửi đi trong cùng một giao dịch cơ sở dữ liệu. Bản ghi thứ hai nằm trong hộp thư đi (outbox). Tiến trình khác lấy ra gửi, gặp sự cố thì tiếp tục từ đó. Redis có thể lọc bớt yêu cầu phía trước. Nếu chuyển dự phòng làm mất lượt giữ gần nhất ở Redis, cơ sở dữ liệu vẫn phải kiểm tra sức chứa trước khi xác nhận.</p>
<p>Nếu Redis quản lý các lượt giữ tạm, mỗi lượt cần có hạn và mã để tiến trình đối soát tìm lại. Đối chiếu với bản ghi đặt phòng đã lưu bền vững. Khi chưa rõ lượt nào còn sau sự cố, hãy tạm dừng nhận thêm cho buổi học đó trong lúc kiểm tra. Phần thiết kế giữ chỗ có hạn đã có ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">System Design 9.4</a>.</p>

<h3>Chất bao nhiêu đơn vào khay thì vừa?</h3>
<p>Giả sử mỗi giây xử lý xong tám đơn, trong ba giây đầu mỗi giây có ba mươi người tới. Nhận hết thì mỗi giây tăng thêm 30 − 8 = 22 đơn. Sau ba giây còn 66 đơn. Dù chẳng ai tới nữa, với tốc độ ấy cũng cần 66 ÷ 8 = 8,25 giây để làm hết.</p>
<p>Nếu thời hạn giữ chỗ là năm giây, có đơn nằm trong khay lâu hơn cả thời hạn của ghế. Bạn cần chừa giờ để ghi kết quả và khởi động lại worker nếu cần. Dành ba giây cho việc đợi thì ước tính ban đầu là 3 × 8 = 24 đơn. Sau đó xem đơn cũ nhất đã đợi bao lâu. Một dịch vụ phía sau chậm có thể khiến hàng ngắn mà đợi rất lâu.</p>
<p>Đầy khay thì báo cho bên đưa việc tới giảm tốc. Tín hiệu ấy gọi là <strong>áp lực ngược</strong> (backpressure). Phòng chờ có thể cho ít người vào hơn, đường đặt phòng có thể từ chối yêu cầu mới để người dùng còn kịp chọn cách khác. Đã cấp biên nhận thì dù tạm ngừng nhận đơn mới, bạn vẫn cần cho người có biên nhận tra kết quả.</p>

<h3>Xem hàng đợi đầy rồi vơi</h3>
<p>Lưu mã thành <code>hang-doi-dem.py</code>, chạy bằng Python 3. Mã xáo thứ tự chín mươi người với hạt giống 33. Ba giây đầu mỗi giây có ba mươi người tới. Giây 6 có thêm ba mươi người mới. Năm người đầu mỗi nhóm gửi lại một lần. Hệ thống nhận xong cả nhóm rồi worker xử lý tối đa tám đơn. Mô hình tính thông báo được gửi ngay trong vòng hoàn tất.</p>
<p>Lần đầu, bên nhận cứ dựa vào số ghế lúc mở cửa nên nhận cả 120 người. Lần sau, mỗi đơn trong hàng tương ứng một chỗ đang giữ. Việc kiểm tra và thêm vào hàng cùng diễn ra trong một luồng mô phỏng. Ở đây không có máy Redis, đĩa hay mạng. Cuối buổi, mã kiểm tra mọi việc đã nhận đều xong và lần có bảo vệ giữ đúng giới hạn. Mình chạy ba lần đều được kết quả dưới đây.</p>
<!-- lab -->
<p>Lần đầu, hàng dài nhất là 74 đơn trước khi worker làm việc ở giây 2. Xong tám đơn thì còn 66, đúng số in ra. Hết giây 7 đã có 64 người được xác nhận cho căn phòng sáu mươi chỗ. Worker làm đúng những gì bên nhận giao cho nó.</p>
<p>Lần có bảo vệ, nhóm đầu lấp đầy khay với 24 đơn. Làm xong tám đơn còn mười sáu. Hai nhóm sau mỗi nhóm thêm được tám. Hết giây 2 đã nhận 24 + 8 + 8 = 40 đơn. Trong chín mươi người đầu, năm mươi người gặp giới hạn hàng đợi. Đến giây 6 còn hai mươi chỗ. Hai mươi người mới được giữ chỗ, mười người nghe báo hết chỗ.</p>
<p>Thông báo cuối đi ở giây 8 thay vì giây 14. Thời gian đợi dài nhất giảm từ chín vòng xuống hai. Hai mươi lượt trùng trong bảng là lượt gửi lại của người đã được nhận. Nếu người bị từ chối gửi lại, hệ thống có thể đếm thêm một lần từ chối. Các cột ấy đếm lượt gọi, còn <code>sold</code> đếm người riêng biệt.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Ở đây năm ghế thuộc một tiến trình. Mười hai người gửi cùng lúc. Từ lúc kiểm tra tới lúc trừ và ghi chỗ, mã không nhường lượt cho hàm khác. Khi hết ghế, người đã được giữ chỗ thử gửi lại.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Lần đầu âm bảy ghế. Lần có kiểm tra dừng ở năm và lượt gửi lại vẫn nhận 200. Thứ tự kiểm tra quan trọng lắm. Nếu xem tồn kho trước, người vừa lấy ghế cuối có thể nghe báo hết chỗ khi hỏi lại.</p>
<p>Nhiều tiến trình thì đưa quyết định về nơi dùng chung dữ liệu. Trong Lua, khoá đầu giữ số còn trống, khoá thứ hai nhận diện yêu cầu. Với Redis Cluster, hai khoá phải cùng ô phân vùng (slot). Mình thử trên Redis với một ghế, lần lượt hỏi A, A rồi B. Kết quả là 1, 2 và 0, số còn lại bằng không.</p>
${code('lua', source('giu-cho.lua'))}
<p>Đây mới là bước nhận. Bạn cần đặt hạn giữ và có thao tác nguyên tử riêng để trả ghế đúng một lần. Chỉ cho khoá hết hạn thì ghế sẽ mất luôn.</p>
<p>Với PostgreSQL, truyền mã dòng tồn kho rồi tới số lượng cần lấy. Cùng một lệnh vừa kiểm tra vừa trừ. Mình thử với một ghế, lần đầu trả về số còn lại là 0, lần sau không trả dòng nào. Ghi mã yêu cầu trong cùng giao dịch và kiểm số dòng trả về trước khi xác nhận.</p>
${code('sql', source('giu-cho.sql'))}
<h3>Lỗi hay gặp sau lần thử thành công đầu tiên</h3>
<p>Worker ghi xong lượt đặt rồi chết trước khi báo cho hàng đợi biết đã làm xong. Hàng đợi giao lại đơn ấy. Nếu worker mới gửi thêm thư xác nhận, sinh viên có thể tưởng mình đặt hai lần. Hãy tra trạng thái cuối theo mã yêu cầu, bảo đảm ghi lại vẫn chỉ có một lượt đặt và theo dõi việc gửi thông báo riêng. Bạn sẽ học kỹ phần nhận việc ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Kafka 4.2</a>.</p>
<p>Có đội thấy gửi thư lỗi thì nghĩ đặt phòng thất bại, đem ghế bán cho người khác. Vậy là sinh viên có biên nhận hợp lệ mà mất ghế. Trang tra cứu cần đọc bản ghi đặt phòng. Bạn thử gửi lại thư riêng và cho bên hỗ trợ cách tìm kết quả theo mã biên nhận.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với mười buổi học, mỗi buổi sáu mươi chỗ, một buổi đông có thể làm cả chín buổi kia đợi theo. Bạn theo dõi tuổi đơn cũ nhất và tốc độ hoàn tất theo từng buổi hoặc nhóm buổi. Dành một phần sức xử lý cho nhóm ít người. Với một buổi đặc biệt đông, đo xem các worker mất bao lâu để tranh cùng bản ghi tồn kho trước khi thêm máy.</p>
<p>Một worker làm được tám đơn mỗi giây, muốn lên tám mươi thì có thể thử mười worker. Nếu dùng chung cơ sở dữ liệu mà cả nhóm chỉ đạt bốn mươi, ba giây chờ chỉ đủ cho khoảng 120 đơn. Đặt trần 240 theo ước tính ban đầu có thể khiến người cuối đợi khoảng sáu giây.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Có người liên tục giữ chỗ rồi để hết hạn, khiến lớp luôn hiện đầy. Bạn đếm số chỗ đang giữ theo tài khoản đã xác thực và giới hạn số lượt giữ cùng khung giờ. Kiểm tra các lần hết hạn liên tiếp trước khi khoá tài khoản vì dịch vụ thanh toán chậm cũng có thể gây ra hiện tượng ấy. Khi tra biên nhận, hãy kiểm tra quyền xem để người biết mã không đọc được lịch của bạn khác.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Hạ sức chứa của khay xuống mười sáu. Đoán xem gửi hết thông báo rồi còn bao nhiêu chỗ.</p>
<details><summary>Xem cách tính</summary><p>Đặt <code>LIMIT = 16</code>. Ba nhóm đầu nhận 16 + 8 + 8 chỗ. Nhóm cuối thêm mười sáu. Mình chạy thấy xác nhận 48, còn mười hai ghế. Người đợi lâu nhất chờ một vòng.</p></details>
<p><strong>Nâng cao.</strong> Giảm tốc độ xử lý còn một nửa, giữ nguyên sức chứa ban đầu. Giải thích vì sao số lượt trùng thay đổi.</p>
<details><summary>Xem lần chạy đã sửa</summary><p>Đặt <code>RATE = 4</code>. Mình đo được 48 chỗ bán, 74 lượt báo bận, 18 lượt trùng và thời gian đợi dài nhất năm vòng. Giây 1 và 2 mỗi giây chỉ còn chỗ cho bốn đơn. Người thứ năm bị từ chối nên khi gửi lại, lượt ấy được tính thêm một lần báo bận.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một phòng, viết kế hoạch thử hai yêu cầu tranh ghế cuối. Có một lần khởi động lại giữa lúc ghi lượt giữ và lúc báo cho sinh viên. Gợi ý là lấy bằng chứng từ trang trạng thái, bản ghi bền vững và số lượt giữ còn hiệu lực.</p>

<h3>Tự kiểm tra</h3>
<p>1. Phòng sáu mươi ghế đã xác nhận 57 và đang giữ hai. Còn cấp thêm được bao nhiêu lượt giữ? A. Một. B. Ba. C. Hai.</p>
<details><summary>Đáp án</summary><p>A đưa tổng lên đúng sáu mươi. B bỏ qua lượt đang giữ. C lấy số đang giữ làm số còn trống.</p></details>
<p>2. Nhận biên nhận 202, sinh viên biết điều gì? A. Đã có xác nhận đặt ghế thành công. B. Thư đã gửi. C. Đã nhận để xử lý.</p>
<details><summary>Đáp án</summary><p>C đúng với ý nghĩa của phản hồi. A cần quyết định cuối cùng. B còn phụ thuộc bước gửi thư riêng.</p></details>
<p>3. Hàng tăng 22 đơn mỗi giây. Làm gì để hàng tăng chậm lại? A. Nới trần hàng đợi. B. Giảm lượt nhận mới. C. Tăng giờ chờ gửi thư.</p>
<details><summary>Đáp án</summary><p>B giảm tốc độ việc tới. A cho hàng dài thêm với tốc độ cũ. C có thể giữ worker bận lâu hơn.</p></details>
<p>4. Worker chết sau khi ghi đơn. Worker thay thế nên làm gì trước? A. Trả ghế. B. Tạo đơn mới. C. Tra quyết định đã ghi.</p>
<details><summary>Đáp án</summary><p>C giúp tiếp tục đúng việc. A có thể trả nhầm ghế đã xác nhận. B có nguy cơ đặt hoặc thu tiền hai lần.</p></details>

<h3>Hai câu lúc phỏng vấn</h3>
<p><strong>“Dùng hàng đợi có tránh được bán quá số ghế không?”</strong></p>
<p>“Hàng đợi giúp em điều tiết tốc độ xử lý. Em vẫn phải kiểm tra sức chứa ngay lúc giữ chỗ. Trong bài thử, hàng chạy rất trật tự mà bán tới 120 chỗ cho phòng sáu mươi ghế.”</p>
<p><strong>“Sao còn ghế mà lại từ chối?”</strong></p>
<p>“Em sẽ xem mình có kịp xử lý trước khi hết hạn giữ không. Nếu đơn cũ nhất đã gần tới hạn, em giảm lượt nhận mới và giữ đường tra cứu hoạt động. Khi worker làm kịp thì mình mở lại phần ghế còn trống.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>, bạn sẽ gặp lúc ngay cả một hàng ngắn cũng khiến công việc trễ hạn.</p>
`,
});
