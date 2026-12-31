import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-3-1-giai-phau-dinh',
  title: "3.1 — Anatomy of a peak: retry storms, F5 users, bots and the Ticketmaster lesson|||3.1 — Giải phẫu một đỉnh tải: bão thử lại, người dùng bấm F5, bot và bài học Ticketmaster",
  description: "Tách lượt bấm đầu tiên khỏi lượt tải lại và thử lại tự động, đo hệ số khuếch đại, rồi chọn cách giảm tải mà vẫn biết bao nhiêu người đã đặt được chỗ.",
  output: `
once sec first refresh retry bot served
0 10000 0 0 300 2000
1 0 0 0 300 300
2 0 0 0 300 300
3 0 0 0 300 300
4 0 0 0 300 300
5 0 0 0 300 300
6 0 0 0 300 300
7 0 0 0 300 300
attempts 12400 later_peak 300 people_done 1930 unserved 8070
storm sec first refresh retry bot served
0 10000 0 0 300 2000
1 0 1976 6094 300 2000
2 0 1518 4632 300 2000
3 0 1089 3168 300 2000
4 0 584 1808 300 2000
5 0 157 470 300 927
6 0 0 0 300 300
7 0 0 0 300 300
attempts 33896 later_peak 8370 people_done 10000 unserved 0
spread sec first refresh retry bot served
0 10000 0 0 300 2000
1 0 0 2029 300 2000
2 0 0 2047 300 2000
3 0 0 2230 300 2000
4 0 0 2263 300 2000
5 0 0 388 300 688
6 0 0 297 300 597
7 0 0 249 300 549
attempts 21903 later_peak 2563 people_done 9876 unserved 124
`,
  real: { file: 'dat-trung.mjs', output: `
{ dedupe: false, attempts: 12, distinct: 12, writes: 13 }
{ dedupe: true, attempts: 12, distinct: 1, writes: 2 }
`,
  },
  en: `
<p class="lead">At midnight a shop opens a sale on a batch of headphones. By 00:01 the engineer on duty has a message from customer support. A buyer has two order numbers and no confirmation email. On another screen the request rate is still climbing, even though the campaign team has stopped sending notifications. How many more customers are coming in?</p>
<p>I'd want to see a single buyer's history before asking for another server. In this lesson you'll work out how much of a peak the service creates for itself, tell a browser refresh from a library retry when the evidence allows it, and test a change against the number of customers who actually get an answer.</p>

<h3>What happened between the two order numbers?</h3>
<p>In our example the first order made it into the database. The response took longer than the phone was willing to wait. The app offered a button labelled “Try again” and created a fresh order when the buyer pressed it. Both requests look perfectly reasonable in the access log. To the buyer there was only ever one purchase.</p>
<p>The phone had a <strong>timeout</strong>, a limit on how long it would wait. That clock can run out while the server still has work to do. A <strong>retry</strong> is another attempt at the same operation. The buyer might make it, or a piece of code might make it before the buyer even sees an error. If the server has already finished, the cheapest useful answer is the result it saved the first time.</p>
<pre><code class="language-text">Phone            Order service              Database
  |  create K ────────→ |                        |
  |                     | ─────── commit K ────→ |
  |  time runs out      | ←────── order 71 ───── |
  |  ask about K ─────→ |                        |
  | ←── order 71 ────── |                        |</code></pre>
<p>Here K is an <strong>idempotency key</strong>. Keep it with the intended purchase across attempts. The service checks the account and the contents of the request, and records the outcome with the write. The same key with a different basket needs a conflict response. Two simultaneous submissions must compete for the same unique record. A lookup followed by an unprotected insert leaves a gap in which both can win.</p>
<p>For an operation already in progress, return a way to check its status. If the buyer closes the tab and comes back, the order history should help them find it. A key stored only in the memory of that tab vanishes on a reload. For a payment with an uncertain outcome, check with the payment system before attempting another charge. A local key alone cannot settle what happened there.</p>

<h3>How a quiet second becomes busy</h3>
<p>Picture ten thousand people clicking together at midnight. Suppose the service can answer 2,000 requests in the first second. For the moment leave out bots and assume each person sends one request. That leaves 8,000 people without an answer. If they all retry one second later, the second has four times the capacity in demand before a single new buyer arrives.</p>
<p>Now suppose the page also checks availability and fetches a personalised price. Pressing F5 can repeat both reads, even when the browser asks for confirmation before resubmitting a form. If half of those 8,000 people reload and each reload makes two reads, that's another 4,000 × 2 = 8,000 requests. Count the operations separately. A cheap read and a write that waits for a lock can occupy the server for very different lengths of time.</p>
<p>This feedback loop is a <strong>retry storm</strong>. Slow answers cause more attempts, which make the next answers slower. A similar loop can start when a news story breaks. There the readers may keep refreshing because the page still shows yesterday's headline. Ask the editor how often the story changes before you set the browser's refresh interval.</p>
<p>One awkward detail is that each team can be quite modest about retries. A mobile client tries twice in total. The gateway tries twice for each call, and the order service tries its stock provider three times. A single purchase can now produce 2 × 2 × 3 = 12 stock calls. That's an upper bound when all attempts reach that provider, and the calls may overlap if the earlier ones keep running.</p>

<h3>What I'd ask for in the logs</h3>
<p>Start with a time range narrow enough to see the opening bell. For each route, count first attempts and repeats by second. Track an operation across calls with a stable identifier, and give each attempt its own request ID. At the gateway, record how many calls it made downstream. If the mobile team can send a reason for a retry, keep that as a hint alongside the server's own observations.</p>
<p>A new request ID alone proves very little. A refresh may start a new navigation, and a proxy can retry without the browser knowing. Compare a small sample of client events with server traces and leave ambiguous cases marked unknown. Keep identifiers in restricted logs and use low-cardinality labels for the graphs. For the mechanics of collecting those measurements, see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>.</p>
<p>For one route, divide attempts by distinct operations in the same cohort. Say the 10,000 purchases made 26,000 calls. The <strong>amplification factor</strong> is 2.6, so repeats account for 16,000 calls. If you divide by the number of orders that eventually succeeded, a failed cohort looks much worse even when the retry policy is identical. Keep both figures, and tell support how many people still need an answer.</p>

<h3>A sale worth studying</h3>
<p>In November 2022, Ticketmaster opened sales for Taylor Swift's Eras Tour. More than 3.5 million people had registered for Verified Fan. The presale opened on November 15, 2022, and more than two million tickets sold that day. A Liberty Media executive said the site had been prepared for 1.5 million verified fans but received 14 million visits. On November 17, Ticketmaster cancelled the general sale because demand on the system was too high and too few tickets remained. For an operator, the distinction between people eligible to buy and requests arriving at the service matters a great deal. Even a list of eligible buyers tells you little about how often each browser will ask for an update. When you read the company's account, check what its counts refer to before using them to plan another sale. The exercise below uses invented traffic. For the event itself, see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>.</p>

<h3>Try three policies on the same crowd</h3>
<p>Save the Python 3 script as <code>giai-phau-dinh.py</code>. A tick represents one second. Each round starts with the arrivals for that second and a fresh batch of 300 automated requests. The server shuffles the batch and serves up to 2,000. Everyone else gets a refusal immediately. There is no waiting inside the server, and the simulator knows which requests are automated because it created them.</p>
<p>In <code>once</code> the buyer gives up. In <code>storm</code> each refused person comes back the next second, with a one-in-four chance of a refresh and otherwise an automatic retry. Each makes just one call. In <code>spread</code> the client schedules a single retry at a random delay of one to four seconds after each refusal. This variation in timing is called <strong>jitter</strong>. The script uses seed 31 for each policy. I got the following output on three runs with Python 3.15.2. A different Python implementation can change the random draws.</p>
<!-- lab -->
<p>Read the first two rows of the storm together. The server answered 2,000 requests, including 70 bots, leaving 8,070 people. In the next second, 1,976 refreshes and 6,094 retries add up to exactly 8,070. With the next 300 bot requests, the server faces 8,370 calls. The counter called <code>later_peak</code> deliberately excludes the opening second.</p>
<p>Spreading the repeats takes that later peak down to 2,563. Across eight seconds, subtract the 2,400 automated calls from each total. People made 31,496 attempts in the storm and 19,503 with jitter. The saving is 11,993 calls. Look at the last column before you celebrate. At the cutoff, 124 people in the spread run are still waiting for another attempt. The storm completed all 10,000. A business with a firm deadline might prefer a different delay.</p>
<p>In all three cases the first second is just as crowded. The model has a fixed service rate and gives a refusal for free. A real machine can spend enough time rejecting work to slow down the calls it accepts. The next lesson deals with keeping that first wave away from the application.</p>

<h3>Putting it into a real system</h3>
<p>There's a narrow window in the order handler between the first lookup and the first write. If you wait for the database before putting anything in the map, every request arriving in that window can start its own write. Try storing the promise of the result as soon as you start work.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>The twelve callers share K. The last call uses L to check that a new purchase can still go through. With deduplication there are two writes, one per purchase. The count of distinct replies for K falls from twelve to one. The test uses a single basket and one account, so there is no ambiguity about what K means.</p>
<p>In a fleet I'd put a unique constraint on the account and operation key, store a digest of the basket and commit the order with the result. A second process needs to find that same record. Check the case where the first process dies after committing and before replying. If the next call returns a different order number, the test fails even when both responses are successful.</p>
<h3>Common mistakes when changing the client</h3>
<p>A team sees timeouts and doubles the timeout on every hop, hoping the database will catch up. Users now wait longer while the service holds more connections. If a caller has 600 ms left and a downstream call takes 400 ms, a second full attempt cannot fit. Pass down the remaining deadline, leave time for the reply, and cancel work that can safely be abandoned.</p>
<p>Another easy mistake is to give the app and gateway independent retry rules. Pick one owner for each operation and give it a <strong>retry budget</strong>. For example, allow 50 extra attempts per 1,000 first calls in a window. When the allowance runs out, show a useful status and tell the user when to check again. Test this policy with older app releases too. They may still retry immediately.</p>

<h3>When ten times as many people arrive</h3>
<p>At 100,000 buyers, even one status check each over ten seconds means 10,000 reads per second. Put the result behind a cheap authenticated lookup and spread the checks. Measure the busiest second for each region, then check whether they all feed one stock service. If the shared service can handle only 4,000 lookups per second, a ten-second spread still leaves you short by 6,000 per second.</p>
<p>For a small shop I would start with a single retry owner and a lookup by order number. Across dozens of teams I'd also run a rehearsal with one dependency deliberately slowed. Compare how many downstream attempts each service makes per original request. That experiment often tells you which team to talk to first.</p>

<h3>Abuse and defence</h3>
<p>A ticket bot can reserve seats that nobody intends to buy. Track the fraction of holds that expire unused by event and account cohort, and look for repeated holds on the same scarce inventory. A real buyer can also abandon a basket. Cap outstanding holds, release expired ones, and offer a review path for people caught by the rule. Treat the bot label in the simulator as ground truth available only in the lab.</p>

<h3>Try it yourself</h3>
<p><strong>Basic.</strong> How many extra human attempts did the storm generate after the first click? Check your answer against the first column of arrivals.</p>
<details><summary>Show the calculation</summary><p>There were 33,896 attempts in all. Eight batches of 300 account for 2,400, and 10,000 were first clicks. That leaves 21,496 repeats. Adding the refresh and retry columns gives the same result.</p></details>
<p><strong>Advanced.</strong> Make the first retry wait exactly two seconds and keep that delay for all subsequent attempts. Where does the second wave land, and how many people finish by the cutoff?</p>
<details><summary>Show one solution</summary><p>Change <code>delay = rng.randint(1, 4)</code> to <code>delay = 2</code>. The first 8,070 repeats arrive at second 2, so the later peak is 8,370. Only seconds 0, 2, 4 and 6 can serve buyers. The exact human count depends on how many bots win slots in those rounds. My run left 2,356 unserved, so 10,000 minus 2,356 gives 7,644 people served.</p></details>
<p><strong>LabFlow.</strong> For one registration attempt, trace the calls made by the booking page, the gateway and the API when a response is lost. Submit a timeline and a count of additional calls. Start with a test account and a booking whose final state you can inspect.</p>

<h3>Check your understanding</h3>
<p>1. The phone times out after a write. What do you know? A. The transaction rolled back. B. The client stopped waiting. C. The item sold out.</p>
<details><summary>Answer</summary><p>B follows from the timeout. A requires evidence from the database. C is a business outcome that the clock cannot tell you.</p></details>
<p>2. Two layers each make up to three total attempts. What is the maximum number of calls at the bottom? A. Three. B. Six. C. Nine.</p>
<details><summary>Answer</summary><p>C accounts for three calls within each of three outer attempts. A ignores a layer. B adds the two limits even though the work is nested.</p></details>
<p>3. Which change in the lab reduces the opening burst? A. None of them. B. Jitter after refusal. C. Giving up after a refusal.</p>
<details><summary>Answer</summary><p>A fits the model. B and C operate after the first requests have already arrived.</p></details>
<p>4. A browser sends a new request ID. What identifies a repeated purchase? A. The IP address alone. B. The same account and operation key. C. The same HTTP status.</p>
<details><summary>Answer</summary><p>B ties the calls to one intention when the payload also matches. A can cover many buyers. C describes a response shared by unrelated operations.</p></details>

<h3>At an interview</h3>
<p><strong>“Would you disable retries during a sale?”</strong></p>
<p>“I'd first check how many buyers would lose their only chance to finish. In the exercise, giving up cut the load sharply and left over eight thousand people without an answer. I'd keep a small allowance for safe repeats and measure completion by the deadline.”</p>
<p><strong>“How would you tell whether a second wave came from the campaign?”</strong></p>
<p>“I'd put first attempts and repeats on the same time axis as the campaign sends. If the first attempts drop while repeats rise one timeout later, I'd follow a few operations through the gateway. That should tell me whether the extra calls came from the app or from our own infrastructure.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a> takes the first wave apart and decides which requests should get through the door.</p>
`,
  vi: `
<p class="lead">Đúng 0 giờ, một cửa hàng mở bán lô tai nghe giảm giá. Mới qua một phút, bạn trực nhận được tin nhắn của bên chăm sóc khách hàng. Có người đặt một chiếc mà trong tài khoản hiện hai mã đơn, hộp thư thì trống trơn. Bạn nhìn sang màn hình bên cạnh, số yêu cầu mỗi giây vẫn tăng dù đội tiếp thị đã ngừng gửi thông báo. Có thêm bao nhiêu khách mới vào mua vậy?</p>
<p>Mình sẽ xin xem lịch sử của một người mua trước khi gọi thêm máy. Bạn sẽ đếm số lượt gọi phát sinh, phân biệt F5 với lần thử tự động khi có đủ dấu vết và đo xem sau khi sửa, bao nhiêu khách nhận được câu trả lời.</p>

<h3>Giữa hai mã đơn đã xảy ra chuyện gì?</h3>
<p>Đơn đầu đã ghi vào cơ sở dữ liệu. Điện thoại đợi mãi nên hiện nút “Thử lại”. Khách bấm, ứng dụng lập đơn mới. Nhật ký ghi hai yêu cầu hợp lệ, còn khách chỉ định mua một chiếc.</p>
<p>Hết thời gian chờ (<strong>timeout</strong>) của điện thoại, máy chủ vẫn có thể đang làm việc. Khi thử lại (<strong>retry</strong>), khách hoặc thư viện yêu cầu thực hiện cùng thao tác. Nếu đã xong, máy chủ có thể trả kết quả lần trước.</p>
<pre><code class="language-text">Điện thoại       Dịch vụ đặt hàng           Cơ sở dữ liệu
  |  tạo đơn K ───────→ |                         |
  |                     | ───── ghi đơn K ──────→ |
  |  hết giờ chờ        | ←──── mã đơn 71 ─────── |
  |  hỏi lại về K ────→ |                         |
  | ←── mã đơn 71 ───── |                         |</code></pre>
<p>Ở đây K là khoá chống thực hiện trùng, thường gọi là <strong>idempotency key</strong>. Ứng dụng giữ nguyên khoá ấy cho mọi lần thử của cùng một ý định mua. Máy chủ kiểm tra tài khoản và nội dung giỏ hàng, lưu kết quả cùng giao dịch ghi đơn. Nếu khách dùng lại K cho giỏ khác thì báo xung đột. Trường hợp hai yêu cầu tới sát nhau, cả hai phải tranh cùng một bản ghi có ràng buộc duy nhất. Tra trước rồi mới ghi mà bỏ trống đoạn giữa thì cả hai đều có thể thấy chưa có đơn.</p>
<p>Đang xử lý dở thì cho khách cách tra trạng thái. Cất khoá trong bộ nhớ của tab thì tải lại trang là mất, nên khách cần tìm được đơn trong lịch sử mua hàng. Nếu chưa rõ tiền đã trừ chưa, hãy đối chiếu với bên thanh toán trước khi thu lại.</p>

<h3>Vì sao giây thứ hai vẫn đông?</h3>
<p>Đúng nửa đêm, mười nghìn người cùng bấm. Tạm bỏ qua bot, mỗi người gửi một yêu cầu. Máy chủ phục vụ 2.000 lượt mỗi giây. Nếu 8.000 người còn lại cùng thử lại ngay giây sau thì lượng việc đã gấp bốn lần sức máy dù chẳng có khách mới.</p>
<p>Trang hàng còn hỏi tồn kho và giá riêng cho từng khách. Bấm F5 có thể làm cả hai lượt đọc chạy lại, kể cả khi trình duyệt hỏi khách có muốn gửi lại biểu mẫu hay không. Nửa số người ở trên tải lại trang thì có thêm 4.000 × 2 = 8.000 yêu cầu đọc. Khi tính tải, bạn tách từng loại ra. Một lượt đọc giá và một lệnh ghi phải đợi khoá có thể giữ máy chủ bận lâu khác hẳn nhau.</p>
<p>Vòng lặp ấy gọi là <strong>bão thử lại</strong> (retry storm). Câu trả lời tới chậm khiến người ta hỏi thêm, rồi vì có thêm người hỏi mà câu trả lời sau càng chậm. Trang tin cũng có thể gặp chuyện tương tự lúc có tin nóng. Nếu bạn đọc cứ thấy tiêu đề của hôm qua, họ sẽ bấm tải lại. Trước khi chọn nhịp tự cập nhật cho trang, bạn nên hỏi toà soạn xem bài viết thực tế thay đổi bao lâu một lần.</p>
<p>Chỗ khó thấy là từng đội đều có thể đặt giới hạn rất dè sẻn. Ứng dụng điện thoại thử tối đa hai lần tính cả lần đầu. Cổng API thử hai lần cho mỗi cuộc gọi, dịch vụ đặt hàng lại hỏi bên kho tối đa ba lần. Vậy một lần mua có thể sinh ra 2 × 2 × 3 = 12 lượt hỏi kho. Đó là mức tối đa khi mọi lượt đều đi tới kho. Nếu công việc cũ còn chạy, những lượt này có thể chồng lên nhau.</p>

<h3>Mình sẽ xin những gì trong nhật ký?</h3>
<p>Quanh giờ mở bán, đếm lượt đầu và lượt gọi lại theo giây trên từng đường API. Mã thao tác theo suốt hành trình, mỗi lần thử có mã yêu cầu riêng. Ghi số lần cổng API gọi xuống dưới, đối chiếu với lý do thử lại từ điện thoại nếu có.</p>
<p>Máy trung gian có thể tự gọi lại mà trình duyệt chẳng hay biết. Hãy ghép sự kiện phía người dùng với dấu vết phía máy chủ. Thiếu bằng chứng thì ghi là chưa rõ. Giới hạn quyền xem nhật ký có mã riêng từng người. Cách chọn chỉ số đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>.</p>
<p>Chia số lượt gọi cho số thao tác riêng biệt của cùng nhóm người trên một đường API. Giả sử mười nghìn lần mua sinh ra 26.000 lượt gọi. <strong>Hệ số khuếch đại</strong> (amplification factor) bằng 2,6, tức có thêm 16.000 lượt. Dùng số đơn thành công làm mẫu số sẽ khiến đợt nhiều lỗi trông tệ hơn dù chính sách thử lại giống hệt. Hãy đếm riêng số người còn chờ.</p>

<h3>Đọc lại chuyện bán vé tháng 11/2022</h3>
<p>Tháng 11/2022, Ticketmaster mở bán vé tour Eras của Taylor Swift. Hơn 3,5 triệu người đăng ký trước chương trình Verified Fan. Ngày 15/11/2022, đợt bán trước mở cửa và hơn hai triệu vé được bán ngay trong ngày. Lãnh đạo Liberty Media cho biết trang được chuẩn bị cho 1,5 triệu người hâm mộ đã xác minh nhưng có tới 14 triệu lượt vào. Ngày 17/11, Ticketmaster huỷ đợt bán rộng rãi vì nhu cầu lên hệ thống quá cao và vé còn lại không đủ. Khi đọc thông báo của hãng, bạn thử hỏi họ đếm người đủ điều kiện mua hay đếm lượt truy cập. Có danh sách người mua rồi, bạn vẫn chưa biết mỗi trình duyệt sẽ hỏi lại bao nhiêu lần. Thí nghiệm dưới đây dùng số giả định. Bạn sẽ trở lại vụ bán vé ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>.</p>

<h3>Thử ba cách trên cùng một đám đông</h3>
<p>Lưu mã thành <code>giai-phau-dinh.py</code> rồi chạy bằng Python 3. Mỗi vòng ứng với một giây. Đầu vòng có các lượt đến trong giây đó cùng 300 yêu cầu tự động mới. Máy chủ xáo trộn danh sách rồi phục vụ tối đa 2.000 lượt, số còn lại bị từ chối ngay. Ta biết lượt nào là bot vì đã tự tạo chúng.</p>
<p>Với <code>once</code>, khách bị từ chối thì bỏ cuộc. Với <code>storm</code>, họ quay lại ngay giây sau. Cứ mỗi lần quay lại, xác suất bấm tải lại là một phần tư, còn lại là ứng dụng tự thử. Mỗi người chỉ gửi một yêu cầu. Với <code>spread</code>, ứng dụng hẹn thử lại sau một khoảng ngẫu nhiên từ một đến bốn giây. Cách rải thời điểm ấy gọi là <strong>jitter</strong>. Cả ba lượt dùng hạt giống 31. Mình chạy ba lần trên Python 3.15.2 đều ra như dưới đây. Bản Python khác có thể cho dãy số ngẫu nhiên khác.</p>
<!-- lab -->
<p>Đọc liền hai dòng đầu của <code>storm</code>. Máy chủ phục vụ 2.000 lượt, trong đó có 70 lượt bot, vậy còn 8.070 người. Giây kế tiếp có 1.976 lượt tải lại cộng 6.094 lượt thử tự động, vừa đúng 8.070. Thêm 300 lượt bot mới là 8.370. Số <code>later_peak</code> lấy đỉnh sau giây mở bán để bạn nhìn được tác dụng của việc rải lượt.</p>
<p>Khi rải ra, đỉnh ấy xuống còn 2.563. Lấy tổng của từng cách trừ 2.400 lượt tự động trong tám giây, ta được 31.496 lượt của người mua khi có bão và 19.503 lượt khi rải. Giảm được 11.993 lượt gọi. Bạn nhìn thêm số cuối. Hết giờ đo vẫn còn 124 người chờ thử lại, trong khi cách gọi dồn đã phục vụ đủ mười nghìn người. Nếu cửa hàng chốt đơn đúng giờ, bạn sẽ phải cân nhắc chọn khoảng chờ khác.</p>
<p>Giây đầu đông như nhau ở cả ba lần. Mô hình coi sức máy cố định và việc từ chối chẳng tốn gì. Ngoài đời, chỉ riêng việc trả lời từ chối cũng có thể làm chậm những yêu cầu đã nhận. Bài sau mình sẽ cùng bạn xử lý ngay từ đợt đầu ấy.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Giữa lúc tra đơn và lúc ghi có một khoảng rất dễ bị bỏ sót. Nếu đợi cơ sở dữ liệu trả lời mới thêm vào bảng tra, mọi yêu cầu tới trong khoảng đó đều có thể tự tạo đơn. Thử lưu ngay lời hứa trả kết quả (promise) khi bắt đầu làm.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Mười hai lượt dùng chung K. Lượt cuối dùng L để kiểm tra khách vẫn mua thêm được. Bật chống trùng thì chỉ có hai lần ghi, mỗi lần mua một đơn. Với K, số kết quả khác nhau giảm từ mười hai xuống một. Bài thử cố định tài khoản và giỏ hàng nên biết rõ K chỉ việc gì.</p>
<p>Khi có nhiều máy, mình sẽ đặt ràng buộc duy nhất trên cặp tài khoản và khoá thao tác, lưu dấu vết nội dung giỏ và ghi kết quả cùng giao dịch tạo đơn. Thử cho máy đầu chết sau khi ghi nhưng trước lúc trả lời. Máy thứ hai phải trả đúng mã đơn cũ, dù cả hai lần đều có thể báo thành công.</p>
<h3>Lỗi hay gặp khi sửa ứng dụng</h3>
<p>Thấy hết giờ chờ, cả đội tăng gấp đôi timeout ở mọi tầng vì nghĩ cơ sở dữ liệu sẽ kịp làm xong. Kết quả là khách phải đợi lâu hơn, máy chủ cũng giữ thêm kết nối. Nếu bên gọi chỉ còn 600 mili giây mà một lần hỏi phía sau mất 400 mili giây, bạn đâu còn đủ giờ cho lần thứ hai. Hãy truyền hạn chót xuống dưới, chừa giờ trả lời và huỷ việc có thể dừng an toàn.</p>
<p>Một lỗi khác là để ứng dụng và cổng API tự đặt luật thử lại riêng. Chọn một nơi chịu trách nhiệm cho mỗi thao tác và cấp <strong>ngân sách thử lại</strong> (retry budget). Chẳng hạn, cứ 1.000 lượt đầu trong một khoảng đo thì cho phép thêm 50 lượt. Hết phần đó, ứng dụng báo trạng thái đang biết và hẹn lúc kiểm tra tiếp. Nhớ thử cả bản ứng dụng cũ vì nhiều người vẫn dùng bản gọi lại ngay.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một trăm nghìn người, mỗi người hỏi trạng thái đúng một lần trong mười giây, đã là 10.000 lượt đọc mỗi giây tính trung bình. Bạn cần đường tra cứu nhẹ, có xác thực, và rải giờ hỏi. Xem giây bận nhất ở từng vùng rồi kiểm tra xem mọi vùng có cùng hỏi một dịch vụ kho hay không. Nếu dịch vụ chung chỉ chịu được 4.000 lượt mỗi giây, rải trong mười giây vẫn thiếu sức xử lý trung bình 6.000 lượt mỗi giây.</p>
<p>Với cửa hàng nhỏ, mình sẽ bắt đầu từ một nơi quản lý việc thử lại và đường tra theo mã đơn. Khi có hàng chục đội làm chung, mình còn cho diễn tập với một dịch vụ phụ thuộc bị làm chậm có chủ đích. Đếm số lần từng dịch vụ gọi xuống dưới trên mỗi yêu cầu ban đầu, bạn sẽ biết nên ngồi với đội nào trước.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Bot săn vé có thể giữ ghế mà chẳng định mua. Hãy theo dõi tỉ lệ lượt giữ hết hạn mà không thanh toán theo từng sự kiện và nhóm tài khoản, xem có ai liên tục giữ lại cùng món hàng đang khan hiếm không. Khách thật cũng có lúc bỏ giỏ, nên bạn cần giới hạn số lượt giữ đang mở, trả chỗ khi hết hạn và có cách xem xét lại trường hợp bị chặn nhầm. Trong lab, nhãn bot là điều ta biết chắc vì đã tự tạo dữ liệu.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Trong lần chạy có bão, sau lượt bấm đầu tiên, người mua gửi thêm bao nhiêu yêu cầu? Hãy kiểm tra bằng cách cộng các cột lượt đến.</p>
<details><summary>Xem cách tính</summary><p>Tổng cộng có 33.896 lượt. Trừ tám đợt bot, mỗi đợt 300 lượt, rồi trừ 10.000 lượt đầu, còn 21.496. Cộng hai cột <code>refresh</code> và <code>retry</code> cũng ra số ấy.</p></details>
<p><strong>Nâng cao.</strong> Cho lần thử lại nào cũng đợi đúng hai giây. Đợt thứ hai rơi vào lúc nào, có bao nhiêu người được phục vụ trước khi hết giờ đo?</p>
<details><summary>Xem một cách làm</summary><p>Thay <code>delay = rng.randint(1, 4)</code> bằng <code>delay = 2</code>. Đợt 8.070 người quay lại rơi vào giây 2, cộng bot là 8.370 lượt. Chỉ giây 0, 2, 4 và 6 có khách để phục vụ. Số người được trả lời còn tuỳ bot chiếm bao nhiêu lượt trong bốn giây ấy. Mình chạy bản sửa thấy còn 2.356 người chưa được phục vụ, vậy đã trả lời 10.000 trừ 2.356, bằng 7.644 người.</p></details>
<p><strong>Áp vào LabFlow.</strong> Với một lần đăng ký phòng bị mất phản hồi, hãy vẽ lại các cuộc gọi của trang đặt phòng, cổng API và dịch vụ đặt chỗ. Nộp dòng thời gian và số lượt phát sinh. Gợi ý là dùng tài khoản thử, chọn lượt đặt mà bạn có thể kiểm tra được trạng thái cuối.</p>

<h3>Tự kiểm tra</h3>
<p>1. Điện thoại hết giờ chờ sau khi gửi lệnh ghi. Bạn biết chắc điều gì? A. Giao dịch đã bị huỷ. B. Điện thoại đã ngừng đợi. C. Hàng đã hết.</p>
<details><summary>Đáp án</summary><p>B đúng theo nghĩa của timeout. Muốn kết luận A phải có bằng chứng từ cơ sở dữ liệu. C là kết quả nghiệp vụ, đồng hồ đếm giờ không cho biết được.</p></details>
<p>2. Hai tầng đều cho phép tối đa ba lượt tính cả lần đầu. Tầng dưới cùng có thể nhận bao nhiêu lượt? A. Ba. B. Sáu. C. Chín.</p>
<details><summary>Đáp án</summary><p>C đúng vì mỗi lượt ngoài sinh tối đa ba lượt trong. A bỏ qua một tầng. B cộng hai giới hạn trong khi các lượt gọi lồng nhau.</p></details>
<p>3. Cách nào trong lab giảm đỉnh lúc mở bán? A. Không cách nào. B. Rải giờ sau khi bị từ chối. C. Bỏ cuộc ngay khi bị từ chối.</p>
<details><summary>Đáp án</summary><p>A đúng với mô hình này. Cả B lẫn C chỉ có tác dụng sau khi lượt đầu đã tới.</p></details>
<p>4. Trình duyệt gửi mã yêu cầu mới. Dựa vào đâu để nhận ra cùng một lần mua? A. Chỉ dựa vào IP. B. Cùng tài khoản và khoá thao tác. C. Cùng mã HTTP.</p>
<details><summary>Đáp án</summary><p>B gắn hai lượt với một ý định mua nếu nội dung cũng khớp. A có thể gom nhầm nhiều người. C chỉ cho biết kết quả mà những thao tác độc lập cũng có thể nhận được.</p></details>

<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em có tắt hết thử lại trong ngày mở bán không?”</strong></p>
<p>“Em sẽ xem có bao nhiêu người mất cơ hội mua nếu tắt. Như trong bài vừa rồi, bỏ cuộc thì máy nhẹ hẳn nhưng hơn tám nghìn người chưa được trả lời. Em sẽ chừa một phần nhỏ cho những thao tác thử lại an toàn, rồi đo xem bao nhiêu người hoàn tất trước giờ chốt.”</p>
<p><strong>“Làm sao biết đợt thứ hai có phải do đội tiếp thị gửi thêm thông báo?”</strong></p>
<p>“Em đặt lượt đầu, lượt thử lại và giờ gửi thông báo lên cùng một trục. Nếu lượt đầu đã giảm mà đúng một khoảng timeout sau lượt thử lại tăng, em sẽ lần vài thao tác qua cổng API để xem cuộc gọi phát sinh từ điện thoại hay ngay trong hệ thống mình.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>, bạn sẽ quyết định trong đợt đầu có những yêu cầu nào cần đi tới ứng dụng.</p>
`,
});
