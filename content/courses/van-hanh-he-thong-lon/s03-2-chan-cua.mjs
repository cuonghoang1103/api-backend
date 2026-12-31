import { bai, code, source } from './s03-bai.mjs';

const nginxCheck = `docker run --rm -v "$PWD/cua.conf:/tmp/cua.conf:ro" nginx:1.30-alpine sh -ec '
  {
    echo "events {} http { upstream app { server 127.0.0.1:8080; }"
    sed "/^# Inside server/q" /tmp/cua.conf
    echo "server { listen 127.0.0.1:8081;"
    sed "1,/^# Inside server/d" /tmp/cua.conf
    echo "} }"
  } > /tmp/nginx.conf
  nginx -t -c /tmp/nginx.conf
'`;

export default bai({
  slug: 'vhl-3-2-chan-cua',
  title: "3.2 — Stop it at the door: CDN, layered caches, edge rate limits and virtual waiting rooms|||3.2 — Chặn ngay từ cửa: CDN, bộ đệm nhiều tầng, giới hạn ở biên và phòng chờ ảo",
  description: "Tính tải tới máy chủ gốc khi có nhiều tầng bộ đệm, chọn giới hạn theo hành động và thử tốc độ cấp vé vào phòng chờ với một nhóm dùng chung IP.",
  output: `
cache False gate False origin/s 3600 3600 3600 2400 2400 2400 2400 2400 2400 2400
static 24000 api 3600 sql 3600
browser 0 cdn 0 nginx 0 redis 0
merged 0 still_waiting 0
cache True gate False origin/s 14 12 12 0 0 0 0 0 0 0
static 2 api 36 sql 12
browser 21600 cdn 2398 nginx 3564 redis 24
merged 0 still_waiting 0
cache True gate True origin/s 14 12 12 12 12 12 12 12 12 12
static 2 api 120 sql 12
browser 21600 cdn 2398 nginx 1080 redis 108
merged 2400 still_waiting 0
ip allowed 20 keys 1
account allowed 40 keys 40
`,
  real: { file: 'gioi-han.mjs', output: `
account false writes 1 429 39
account true writes 10 429 30
`,
  },
  en: `
<p class="lead">At 7:55, five minutes before room booking opens, a lecturer puts the registration link on the projector. Everyone in the hall follows it. The first twenty students see the timetable. The rest get a message saying they're making too many requests. Downstairs, the engineer who set the limit can see a single address making hundreds of calls.</p>
<p>By the end of this lesson you'll be able to trace a page through four caches, decide which calls deserve a limit of their own, and work out how quickly a waiting room can let people in. You'll also see a case where a queue makes the server do more work and still earns its place.</p>

<h3>Start with the photograph</h3>
<p>A student opens the page to check whether a room has a soldering station. There's a photo of the bench, a public description of the room and a private list of that student's bookings. At the top of the page a number shows how many places are free. If you were on duty, which parts would you be willing to show from a copy made yesterday?</p>
<p>The photo is a good candidate. Give each version a distinct filename and keep the previous version available while old pages still link to it. The browser can reuse the file on the next visit. For a first visit, a <strong>content delivery network</strong> (CDN) can serve it from a server near the reader. That server is at the <strong>edge</strong> of the network. The <strong>origin</strong> is where the edge goes when it needs the original response.</p>
<p>Say 20,000 browsers each download a 300 KB picture once. Using decimal units, that's 6,000,000 KB, or 6 GB. If the image is already present at every serving edge, all 6 GB can reach the browsers without a single image request hitting the origin during the rush. A new image published at the last minute can change that result. Ask how many locations fetched it, and whether a resize service ran on each miss.</p>
<pre><code class="language-text">Browser ── miss ──→ CDN ── miss ──→ nginx ── miss ──→ API
   ↑                 ↑                ↑                 |
 local file      public photo     room card          Redis
                                                        |
                                                      SQL</code></pre>
<p>A <strong>cache hit</strong> means a layer had a usable copy. A <strong>miss</strong> sends the request on. For the public room description, nginx might keep a whole response and Redis might keep the room details the API uses to build it. The private list goes through an authenticated route with shared caching disabled. The free-place count can be an explicitly dated estimate, provided the booking service checks the real stock when it accepts a request.</p>
<p>The trade-off shows up in the wording on the page. “Last checked at 07:59:58” gives the reader a reason to expect a change. “Your place is secured” requires a confirmed reservation. If two caches each keep a response for ten seconds and the outer one starts a fresh clock on a nearly expired inner copy, a reader can see data almost twenty seconds old. Carry the original timestamp through both layers and measure age at the client.</p>
<p>For the details of what may safely be shared, see <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">nginx 5.2</a>. The <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis lesson on simultaneous misses</a> covers what happens when many callers need a fresh copy at once.</p>

<h3>The address on the projector</h3>
<p>The hall uses a shared internet connection. A <strong>rate limit</strong> of twenty calls per second per IP address gives all those students one allowance. If forty people make three calls each, the first twenty calls can consume the allowance before the last student gets a turn. A limit of one booking attempt per authenticated account per second lets all forty try once. Whether you can afford forty writes is another question.</p>
<p>I'd give the cheap status page its own allowance. A student who has just submitted a booking needs to know what happened, even if another attempt would be refused. Group the routes by action and count the work that matters. The same booking sent through the mobile and web APIs should use the same allowance. An account limit requires an identity the service has verified. Before login you have fewer clues, so combine a coarse network limit with a separate cap on the costly operation.</p>
<p>When an individual has reached a limit, a 429 response can tell the client to wait. Include a useful delay and make the interface respect it. When the whole service is out of capacity, the decision is different, as you'll see in Lesson 3.4. The <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">nginx lesson on limit keys</a> explains where to get a trustworthy client address.</p>

<h3>How many people can we let in?</h3>
<p>A <strong>virtual waiting room</strong> holds a person's place outside the booking service. The browser gets a ticket for the queue. When the service has room, the waiting room issues a short-lived pass for the next step. A pass allows an attempt and the page should say so. It carries no promise that a room is still available.</p>
<p>Suppose rehearsal shows that the booking service can take 150 writes a second while staying within its latency target. Routine traffic uses 30. You have 120 writes a second left. If each admitted person makes two writes in the first second, start with 120 ÷ 2 = 60 admissions a second. At that rate a line of 1,800 people takes 30 seconds to admit, assuming the rate holds and nobody joins ahead of them.</p>
<p>Watch what people do after admission. If they spend a minute choosing a time and then all submit at the deadline, the entry rate tells you little about the write peak. Cap actual concurrent booking work as well. If the oldest pending write gets steadily older, reduce new admissions. When the backlog clears, increase the rate in small steps and check the effect before the next increase.</p>
<p>The <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">System Design lesson on waiting rooms</a> covers the architecture. For the operator, the daily question is whether a refresh preserves the person's place and whether the time shown on the screen survives a change in release rate. Give a range when the rate is uncertain.</p>

<h3>Follow ten seconds of traffic</h3>
<p>Save the script as <code>chan-cua.py</code> and run it with Python 3. Each of 1,200 people asks for the same page and photo once a second. During the first three seconds they also ask to enter and read a public card for one of twelve rooms. Everyone uses one browser. The same order, shuffled with seed 32, is used in each run.</p>
<p>With caching, the browser keeps both files for the whole experiment. There is one shared CDN location. The nginx copy of a card expires at the end of each second, and Redis keeps the details throughout. The model counts a first fetch as complete before the next person asks. With the gate on, duplicate entries are merged and up to 120 people get through each second. The queue itself runs outside the origin. The last two lines come from a separate shared-address experiment. I ran the script three times with identical counts.</p>
<!-- lab -->
<p>Start at the top. Without protection the origin sees 2,400 file requests and 1,200 card requests in the first second. Over ten seconds that becomes 24,000 file requests and 3,600 calls to the API. Each API call reads SQL once. Here <code>origin/s</code> counts file fetches plus calls reaching the API, with database work reported separately.</p>
<p>With the caches on, 21,600 requests stop in browsers. The first visit for each of 1,200 people still needs two files. Two fetches fill the CDN, leaving 2,398 hits there. The first request for each room reaches the API once per second for three seconds. That's 36 calls, of which 12 reach SQL and 24 find the details in Redis.</p>
<p>Now compare the two runs with caching. The gate merges 2,400 duplicate entries. It also spreads the twelve room lookups across ten seconds, so the API gets 120 calls. In this model, everyone reads the public card and the gate makes that part more expensive. Its benefit is that the number of people who can move on to a write in any given second is bounded. The script makes no writes. To test the booking service itself, you need the next experiment.</p>
<p>The last two rows count accepted calls. The IP rule allows twenty calls under one key. The account rule allows forty under forty keys. The order in this example gives the first few people three calls each under the IP rule, so twenty accepted calls represent just seven people.</p>

<h3>Putting it into a real system</h3>
<p>To reproduce the hall problem, give ten students four attempts each over the same loopback address. The set represents a single short window. The path labels a test student. In production the key comes from the authenticated account.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>Only one write gets through under the shared address. With a separate allowance for each student, ten get through and thirty receive 429. The test ends before any reset. For a running service you need expiry and a shared counter if traffic crosses machines.</p>
<p>The following nginx configuration passed a syntax check on 1.30. For a fresh check, save it as <code>cua.conf</code> and run the command below from that directory. The temporary wrapper puts the zones in http and the locations in server. The upstream is a placeholder. This checks configuration, without sending traffic.</p>
${code('nginx', source('cua.conf'))}
${code('bash', nginxCheck)}
<p>Put the zone definitions in <code>http</code> and the locations in an existing server with a trusted client address and an upstream named <code>app</code>. The first zone counts requests, the second tracks concurrent connections. The burst allows a short rush. By default <code>limit_req</code> rejects with 503. Here both per-client limits return 429. Reserve 503 for the service running out of capacity.</p>
<p>Only public cards use this cache. The lock lets one request fill a missing entry, and an updating entry can serve a stale copy while another request refreshes it. Check the configuration with <code>nginx -t</code>, then compare upstream calls for one public card and response codes for a burst of bookings. Check that a private response never appears as a shared hit.</p>
<h3>Common mistakes</h3>
<p>Someone sees a 99% hit rate and decides the origin is safe. At 100,000 requests per second, the remaining one percent is still 1,000 requests per second. If the missed responses are all expensive searches, even that small fraction may exhaust the service. Break down misses by route and look at the busiest second.</p>
<p>Another team sends everybody in the waiting room to the application for a position update every second. With 30,000 people waiting, that is 30,000 calls a second before anyone gets in. Serve the waiting page and common progress information at the edge. Keep a person's own ticket private and spread the checks over time.</p>

<h3>When the crowd grows tenfold</h3>
<p>Ten independent entry points each releasing sixty people a second can send 600 people to the same booking service. If the shared allowance is sixty, divide it across the entry points and reclaim unused shares as demand moves. Make the allocation expire so a disconnected site cannot keep spending an old allowance indefinitely.</p>
<p>Test a cold location as well as a warm one. A small site might have a single public timetable. A large one has thousands of combinations of language, room and date. Look at the most popular keys in each location, warm those first and budget for the long tail of less popular requests.</p>

<h3>Abuse and defence</h3>
<p>A queue pass can be copied or resold. Bind it to the event and verified session, check its expiry and authenticity at admission, and consume it once. Let a legitimate reconnect recover the same admission rather than trading a network hiccup for a new place at the back. Keep the origin accessible only through authorised paths, and test that personal pages never appear in shared caches.</p>

<h3>Practice</h3>
<p><strong>Basic.</strong> Reduce admissions to eighty per second. Predict the line length at the end of the run and check the number of SQL reads.</p>
<details><summary>Work it out</summary><p>Change <code>passes=120</code> to <code>passes=80</code>. Ten rounds admit 800 people, leaving 400. My run still read SQL twelve times. Every room appeared in the admitted groups, and the details stayed in Redis.</p></details>
<p><strong>Advanced.</strong> Keep a room card for two complete rounds. How much work disappears at the API? What happens to the first request of the second round?</p>
<details><summary>One solution</summary><p>Run <code>proxy.clear()</code> only when <code>second % 2 == 1</code>. In the gated run the API count drops from 120 to 60. In second 1, all twelve cards are still available, so the origin sees zero calls. Check that the product team accepts the extra second of possible staleness.</p></details>
<p><strong>LabFlow.</strong> Draw the route for a room photo, a timetable and a student's own booking. For each, specify where you would allow a copy and how old it may be. Use two test accounts on the same network and include a check for accidental sharing.</p>

<h3>Four decisions to check</h3>
<p>1. Which response is safe to share across accounts? A. A personalised queue position. B. A private booking list. C. A versioned public photo.</p>
<details><summary>Answer</summary><p>C is identical for every reader. B reveals personal bookings and A belongs to a particular ticket.</p></details>
<p>2. A service has room for 90 more writes per second. Each entrant makes three immediately. What initial rate fits? A. 30. B. 90. C. 270.</p>
<details><summary>Answer</summary><p>A gives 30 × 3 = 90 writes. B would send 270 writes. C multiplies the allowance by the cost instead of dividing it.</p></details>
<p>3. Why did the gated run make 120 API calls? A. The CDN stopped working. B. The card expired between rounds. C. Redis lost all its keys.</p>
<details><summary>Answer</summary><p>B explains twelve calls in each of ten rounds. A would raise the file count. C would raise SQL reads, which stayed at twelve.</p></details>
<p>4. Many accounts share one IP. Which change gives each a chance to submit? A. Limit each account. B. Lower the shared limit. C. Count all actions together.</p>
<details><summary>Answer</summary><p>A gives each account an allowance. B makes the shared bottleneck tighter. C lets a status check consume the opportunity to submit.</p></details>

<h3>Interview practice</h3>
<p><strong>“The CDN reports a hit rate of 98%. Can you open the sale?”</strong></p>
<p>“I'd want the origin rate for the busiest second and a breakdown of what missed. If those misses are all stock lookups, the photo hit rate tells me very little about whether checkout will hold up.”</p>
<p><strong>“Why did you put a waiting room in front of a well-cached page?”</strong></p>
<p>“The page is cheap to serve. The next button creates a booking, and that has a much lower ceiling. I'd choose the admission rate from the write test and watch how long the oldest pending write has been waiting.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a> a student gets through the door and asks for the last available place.</p>
`,
  vi: `
<p class="lead">Bảy giờ năm mươi lăm, còn năm phút nữa mở đăng ký phòng lab, giảng viên chiếu đường dẫn lên màn hình. Cả hội trường mở theo. Hai mươi bạn đầu xem được lịch, những bạn sau đều nhận thông báo gửi quá nhiều yêu cầu. Dưới phòng máy, người đặt giới hạn thấy đúng một địa chỉ gửi tới hàng trăm lượt.</p>
<p>Bạn sẽ lần đường đi của một trang qua bốn tầng bộ đệm, chọn hành động cần giới hạn riêng và tính tốc độ cho vào. Có khi thêm phòng chờ, máy làm nhiều việc hơn mà ta vẫn muốn giữ nó.</p>

<h3>Bắt đầu từ tấm ảnh cái bàn</h3>
<p>Bạn mở trang xem phòng có trạm hàn không. Trên đó có ảnh bàn thực hành, mô tả công khai, lịch bạn đã đăng ký và số chỗ trống. Bạn dám trả phần nào từ bản lưu hôm qua?</p>
<p>Tấm ảnh thì được. Mỗi lần thay ảnh, bạn đặt tên tệp mới và giữ tệp cũ chừng nào còn trang trỏ tới nó. Trình duyệt có thể dùng lại bản đã lưu. Lần đầu, mạng phân phối nội dung (content delivery network, viết tắt là <strong>CDN</strong>) có thể trả ảnh từ máy gần người xem. Máy ấy nằm ở biên mạng (edge), cần bản gốc thì hỏi máy chủ gốc (origin).</p>
<p>Giả sử 20.000 trình duyệt tải một lần tấm ảnh 300 KB. Tính theo đơn vị thập phân, tổng cộng là 6.000.000 KB, tức 6 GB. Nếu ảnh đã có sẵn ở mọi điểm phục vụ, cả 6 GB ấy tới tay người xem mà trong giờ cao điểm máy chủ gốc chẳng phải trả một tấm nào. Đổi ảnh sát giờ thì kết quả có thể khác. Bạn cần xem bao nhiêu điểm phải lấy ảnh mới và mỗi lần thiếu ảnh có phải gọi dịch vụ đổi kích thước hay không.</p>
<pre><code class="language-text">Trình duyệt ── thiếu ──→ CDN ── thiếu ──→ nginx ── thiếu ──→ API
     ↑                   ↑                 ↑                 |
  tệp đã lưu          ảnh chung        mô tả phòng        Redis
                                                             |
                                                            SQL</code></pre>
<p>Khi một tầng có bản dùng được, ta gọi là <strong>cache hit</strong>. Trượt bộ đệm (cache miss) thì yêu cầu đi tiếp. Với mô tả phòng, nginx có thể giữ cả câu trả lời, còn Redis giữ dữ liệu để API dựng câu trả lời ấy. Danh sách riêng đi qua đường có xác thực và tắt lưu dùng chung. Số chỗ trống có thể là con số tham khảo kèm giờ cập nhật, miễn là dịch vụ đặt phòng kiểm tra lại chỗ thật khi nhận yêu cầu.</p>
<p>“Cập nhật lúc 07:59:58” giúp người xem hiểu rằng số chỗ có thể đã đổi. “Bạn đã có chỗ” thì cần một lượt đặt được xác nhận. Giả sử hai tầng cùng giữ bản sao mười giây. Tầng ngoài vừa lấy bản gần hết hạn của tầng trong lại tính từ đầu mười giây nữa, vậy người đọc có thể thấy dữ liệu cũ gần hai mươi giây. Hãy giữ mốc tạo dữ liệu để đo tuổi ở phía người đọc.</p>
<p>Việc chọn nội dung được phép lưu chung đã có ở <a href="/courses/nginx/learn?lessonSlug=nginx-5-2-cai-gi-duoc-cache">nginx 5.2</a>. Còn chuyện nhiều người cùng đòi bản mới lúc hết hạn, bạn xem <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>.</p>

<h3>Địa chỉ mà người trực nhìn thấy</h3>
<p>Cả hội trường dùng chung một IP. Đặt giới hạn tần suất (rate limit) hai mươi lượt mỗi giây theo IP thì hai mươi lượt đầu đã dùng hết phần của cả hội trường. Giả sử có bốn mươi người, mỗi người gửi ba lượt. Giới hạn mỗi tài khoản đã xác thực một lượt đặt phòng mỗi giây sẽ cho cả bốn mươi người thử một lần. Còn máy chủ có chịu nổi bốn mươi lệnh ghi hay không thì phải tính tiếp.</p>
<p>Mình sẽ dành riêng một phần cho đường tra trạng thái. Bạn vừa gửi yêu cầu đặt phòng cần biết kết quả ra sao, kể cả khi hệ thống đã từ chối cho đặt tiếp. Gom các đường API theo hành động để đặt phòng trên web hay điện thoại đều tính vào phần của cùng tài khoản. Trước lúc đăng nhập, bạn có ít căn cứ hơn, nên có thể dùng giới hạn rộng theo mạng và thêm một trần riêng cho thao tác tốn sức.</p>
<p>Khi một người dùng hết lượt, mã 429 có thể báo cho ứng dụng biết phải đợi. Hãy gửi khoảng chờ có ích và kiểm tra xem giao diện có thật sự đợi không. Cách xác định địa chỉ nào đáng tin để đặt giới hạn đã có trong <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">nginx 7.2</a>.</p>

<h3>Mỗi giây cho vào bao nhiêu người?</h3>
<p><strong>Phòng chờ ảo</strong> (virtual waiting room) giữ thứ tự của người đến ở bên ngoài dịch vụ đặt phòng. Trình duyệt nhận vé xếp hàng. Tới lượt, phòng chờ phát giấy phép có thời hạn ngắn để người đó sang bước tiếp theo. Bạn nhớ nói rõ trên trang là họ đã được vào đặt, vì lúc này phòng có thể đã hết chỗ.</p>
<p>Giả sử buổi diễn tập cho thấy dịch vụ chịu được 150 lệnh ghi mỗi giây mà vẫn đạt mục tiêu độ trễ. Công việc thường ngày dùng 30 lượt, còn lại 120. Nếu mỗi người được vào tạo hai lệnh ghi ngay trong giây đầu, bạn có thể bắt đầu từ 120 ÷ 2 = 60 người mỗi giây. Hàng có 1.800 người sẽ mất 30 giây để vào hết, với điều kiện tốc độ cấp vé giữ nguyên và không có ai chen lên trước.</p>
<p>Xem họ làm gì sau khi vào. Nếu họ dành một phút chọn giờ rồi cùng bấm gửi lúc sắp hết hạn, chỉ nhìn tốc độ cấp vé thì khó biết đỉnh ghi sẽ cao tới đâu. Bạn cần giới hạn thêm số lượt đặt đang xử lý cùng lúc. Khi yêu cầu ghi lâu nhất cứ đợi mãi, hãy giảm số người được vào. Đợi hàng bên trong rút bớt rồi tăng từng bước nhỏ, xem tác dụng trước khi tăng tiếp.</p>
<p>Phần thiết kế phòng chờ đã có trong <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">System Design 9.3</a>. Đến khi vận hành, bạn cần thử xem bấm tải lại còn giữ được thứ tự không, và giờ hẹn trên màn hình có còn đáng tin khi bạn đổi tốc độ phát vé. Nếu chưa chắc, hãy báo một khoảng thời gian.</p>

<h3>Theo dõi mười giây truy cập</h3>
<p>Lưu mã thành <code>chan-cua.py</code> rồi chạy bằng Python 3. Mỗi giây, 1.200 người cùng hỏi một trang và một ảnh. Trong ba giây đầu, họ còn xin vào xem thông tin công khai của một trong mười hai phòng. Mỗi người dùng một trình duyệt. Ba lần dùng cùng thứ tự xáo với hạt giống 32.</p>
<p>Khi bật bộ đệm, trình duyệt giữ hai tệp suốt buổi thử. Cả nhóm đi qua một điểm CDN. Bản mô tả phòng ở nginx hết hạn cuối mỗi giây, còn Redis giữ dữ liệu suốt mười giây. Mô hình cho lượt lấy đầu tiên hoàn tất trước khi người tiếp theo hỏi. Khi bật phòng chờ, các lượt xin vào trùng nhau được gộp lại, mỗi giây tối đa 120 người được qua. Việc xếp hàng diễn ra bên ngoài máy chủ gốc. Hai dòng cuối là phép thử riêng cho nhóm dùng chung địa chỉ. Mình chạy ba lần đều ra cùng số đếm.</p>
<!-- lab -->
<p>Bạn đọc dòng đầu trước. Khi chưa có gì che chắn, giây đầu máy chủ gốc nhận 2.400 lượt lấy tệp và 1.200 lượt hỏi phòng. Tính cả mười giây là 24.000 lượt lấy tệp và 3.600 cuộc gọi API. Mỗi cuộc gọi API đọc SQL một lần. Số <code>origin/s</code> cộng lượt lấy tệp với lượt tới API, còn SQL được đếm riêng.</p>
<p>Khi bật bộ đệm, 21.600 lượt dừng ngay ở trình duyệt. Lần đầu, mỗi người vẫn cần lấy hai tệp, tổng cộng 2.400. Hai lượt đầu đi lấy bản gốc, 2.398 lượt còn lại có sẵn ở CDN. Mỗi giây chỉ lượt hỏi đầu của từng phòng tới API. Ba giây có 36 lượt, trong đó 12 lượt tới SQL và 24 lượt lấy được dữ liệu từ Redis.</p>
<p>So hai lần có bộ đệm. Phòng chờ gộp được 2.400 lượt xin vào trùng. Nó cũng rải việc hỏi mười hai phòng ra suốt mười giây, thành ra API nhận 120 lượt. Việc đọc tốn công hơn, đổi lại mỗi giây tối đa 120 người có thể đi tiếp tới bước ghi. Sang bài sau bạn mới thử đặt chỗ.</p>
<p>Hai dòng cuối đếm số yêu cầu được qua. Giới hạn theo IP cho qua hai mươi lượt chung một khoá. Giới hạn theo tài khoản cho qua bốn mươi lượt với bốn mươi khoá. Trong ví dụ này, mấy người đầu gửi liền ba lượt, thành ra hai mươi lượt qua được theo luật IP chỉ thuộc về bảy người.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Để dựng lại chuyện ở hội trường, cho mười bạn mỗi người gửi bốn lượt qua cùng địa chỉ cục bộ. Tập hợp trong mã đại diện cho một khoảng đo ngắn. Đường dẫn chỉ dùng để đánh dấu sinh viên thử. Khi chạy thật, lấy khoá từ tài khoản đã xác thực.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Dùng chung địa chỉ thì chỉ một lượt ghi qua được. Chia riêng theo sinh viên, mười lượt qua và ba mươi lượt nhận 429. Bài thử kết thúc trước khi đặt lại bộ đếm. Hệ thống chạy liên tục cần hạn dùng và bộ đếm chung nếu có nhiều máy.</p>
<p>Cấu hình nginx dưới đây đã qua kiểm cú pháp trên bản 1.30. Để kiểm lại, lưu thành <code>cua.conf</code> rồi chạy lệnh bên dưới ngay trong thư mục chứa tệp. Khung tạm đặt các vùng vào http và các đường dẫn vào server. Địa chỉ dịch vụ phía sau chỉ để giữ chỗ. Lệnh kiểm cấu hình mà không gửi tải.</p>
${code('nginx', source('cua.conf'))}
${code('bash', nginxCheck)}
<p>Đặt khai báo vùng trong <code>http</code>, các khối <code>location</code> trong máy chủ đã xác định đúng địa chỉ khách và có dịch vụ phía sau tên <code>app</code>. Vùng đầu đếm lượt, vùng sau đếm kết nối đồng thời. Phần <code>burst</code> cho phép dồn thêm một ít. Mặc định <code>limit_req</code> trả 503 khi từ chối. Ở đây cả hai giới hạn riêng từng khách đều trả 429. Khi cả máy quá tải, dùng 503.</p>
<p>Chỉ lưu mô tả công khai. Khoá cho một lượt đi lấy bản còn thiếu. Nếu đang cập nhật, tầng này có thể trả bản cũ trong lúc lượt khác lấy bản mới. Kiểm bằng <code>nginx -t</code>, rồi so số lần gọi phía sau cho cùng một phòng và mã trả về lúc đặt dồn. Kiểm tra cả việc dữ liệu riêng có lọt vào bộ đệm chung không.</p>
<h3>Lỗi hay gặp</h3>
<p>Thấy tỉ lệ trúng bộ đệm 99%, có người kết luận máy gốc an toàn. Nếu mỗi giây có 100.000 lượt, một phần trăm còn lại vẫn là 1.000 lượt mỗi giây. Chỉ cần các lượt trượt đều là tìm kiếm tốn sức thì máy vẫn có thể đuối. Bạn xem riêng từng đường và tìm giây bận nhất.</p>
<p>Có đội cho mọi người đang xếp hàng hỏi vị trí mỗi giây một lần, vì nghĩ đó chỉ là một phép đếm. Với 30.000 người chờ, ứng dụng đã nhận 30.000 lượt mỗi giây dù chưa cho ai vào. Bạn đưa trang chờ và thông tin tiến độ chung ra biên, giữ vé riêng của từng người kín đáo và rải thời điểm kiểm tra.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mười cửa vào độc lập, mỗi cửa phát sáu mươi vé một giây, có thể đẩy 600 người tới cùng một dịch vụ đặt phòng. Nếu phần chung chỉ có sáu mươi lượt, hãy chia phần ấy cho từng cửa rồi thu lại phần dư khi lưu lượng chuyển chỗ. Mỗi phần được cấp cần có hạn dùng để một điểm mất liên lạc không tiếp tục tiêu phần cũ mãi.</p>
<p>Hãy thử cả điểm chưa có bản lưu. Trang nhỏ có thể chỉ có một thời khoá biểu chung. Trang lớn có hàng nghìn tổ hợp ngôn ngữ, phòng và ngày. Xem các khoá được hỏi nhiều nhất ở từng điểm, làm nóng chúng trước rồi tính sức máy để phục vụ những lượt ít gặp hơn.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Giấy phép vào đặt phòng có thể bị sao chép hoặc bán lại. Gắn nó với sự kiện và phiên đã xác thực, kiểm tra tính xác thực cùng hạn dùng ở cửa vào, rồi đánh dấu đã dùng một lần. Khi người dùng thật mất mạng rồi nối lại, hãy cho họ lấy lại lượt đã cấp. Kiểm tra cả đường vào máy gốc, chỉ cho phép các đường đã được duyệt và thử với hai tài khoản để phát hiện trang riêng lọt vào bộ đệm chung.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Giảm tốc độ cấp vé xuống tám mươi người mỗi giây. Đoán xem hết giờ còn bao nhiêu người chờ, rồi kiểm tra số lượt đọc SQL.</p>
<details><summary>Xem cách tính</summary><p>Đổi <code>passes=120</code> thành <code>passes=80</code>. Mười vòng cho vào 800 người, còn 400. Mình chạy thử vẫn thấy mười hai lượt đọc SQL. Cả mười hai phòng đều có người hỏi trong các nhóm đã vào, dữ liệu thì vẫn nằm trong Redis.</p></details>
<p><strong>Nâng cao.</strong> Giữ bản mô tả phòng trong hai vòng trọn vẹn. API bớt được bao nhiêu lượt? Yêu cầu đầu tiên của vòng thứ hai dừng ở đâu?</p>
<details><summary>Xem một cách làm</summary><p>Chỉ gọi <code>proxy.clear()</code> khi <code>second % 2 == 1</code>. Lần có phòng chờ, số lượt tới API giảm từ 120 xuống 60. Giây 1, cả mười hai bản đều còn nên nginx trả lời ngay, máy gốc chẳng nhận lượt nào. Bạn nhớ hỏi bên phụ trách sản phẩm xem họ chấp nhận dữ liệu có thể cũ thêm một giây không.</p></details>
<p><strong>Áp vào LabFlow.</strong> Vẽ đường đi của ảnh phòng, lịch học và lượt đặt riêng của một sinh viên. Ghi rõ nơi được giữ bản sao và tuổi tối đa của từng phần. Gợi ý là dùng hai tài khoản thử trên cùng mạng để kiểm tra chuyện trả nhầm dữ liệu.</p>

<h3>Tự kiểm tra</h3>
<p>1. Nội dung nào có thể dùng chung cho các tài khoản? A. Vị trí của một người trong hàng. B. Danh sách phòng đã đặt riêng. C. Ảnh công khai có tên theo phiên bản.</p>
<details><summary>Đáp án</summary><p>C giống nhau cho mọi người xem. B lộ lịch riêng, còn A gắn với một vé cụ thể.</p></details>
<p>2. Dịch vụ còn sức cho 90 lệnh ghi một giây. Mỗi người vào ghi ngay ba lần. Tốc độ nào vừa đủ? A. 30. B. 90. C. 270 người mỗi giây.</p>
<details><summary>Đáp án</summary><p>A cho 30 × 3 = 90 lệnh. B tạo 270 lệnh. C lấy sức máy nhân với số lệnh mỗi người trong khi phải chia.</p></details>
<p>3. Vì sao lần có phòng chờ lại có 120 lượt tới API? A. CDN hỏng. B. Bản mô tả hết hạn giữa các vòng. C. Redis mất hết khoá.</p>
<details><summary>Đáp án</summary><p>B giải thích mười hai lượt trong từng vòng, kéo dài mười vòng. A sẽ làm tăng lượt lấy tệp. C sẽ làm tăng lượt đọc SQL, mà số này vẫn là mười hai.</p></details>
<p>4. Nhiều tài khoản dùng chung IP. Cách nào cho mỗi người một cơ hội gửi? A. Tách theo tài khoản. B. Hạ trần chung cho cả mạng. C. Gộp mọi hành động vào một phần.</p>
<details><summary>Đáp án</summary><p>A cấp lượt riêng cho từng tài khoản. B làm chỗ nghẽn chung hẹp hơn. C khiến một lượt tra trạng thái có thể lấy mất cơ hội gửi yêu cầu.</p></details>

<h3>Trong buổi phỏng vấn</h3>
<p><strong>“CDN trúng bộ đệm 98% rồi, em cho mở bán được chưa?”</strong></p>
<p>“Em muốn xem giây bận nhất máy gốc nhận bao nhiêu lượt và những lượt trượt là gì. Nếu chúng đều hỏi kho thì tỉ lệ trúng của ảnh cho em rất ít thông tin về chuyện thanh toán có chịu nổi không.”</p>
<p><strong>“Trang đã có bộ đệm tốt rồi, sao em còn đặt phòng chờ?”</strong></p>
<p>“Trang ấy phục vụ rất nhẹ. Nhưng bấm nút tiếp theo là ghi một lượt đặt, sức chịu của phần đó thấp hơn nhiều. Em sẽ dựa vào phép thử ghi để chọn tốc độ cho vào, rồi theo dõi xem lượt ghi đợi lâu nhất đã chờ bao lâu.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a>, một bạn đã qua cửa và xin đặt chỗ cuối cùng trong phòng.</p>
`,
});
