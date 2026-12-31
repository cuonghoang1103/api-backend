import { bai, code } from './s03-bai.mjs';

const example = `
rule            body-size-v2
scope           POST /booking
limit           1024 bytes
trial           observe first, then one test group
verify          valid submissions and status checks
rollback        restore last reviewed policy on false positives
`;

export default bai({
  title: "8.2 — WAF and DDoS basics from the operator’s seat: layers, edge rules and under-attack mode|||8.2 — WAF và DDoS cơ bản từ ghế người vận hành: các tầng, luật ở biên và chế độ bị tấn công",
  slug: 'vhl-8-2-waf-ddos',
  description: "Phân biệt quá tải ở đường truyền và ứng dụng. Đo lượt hợp lệ bị chặn nhầm khi thử luật theo đường xử lý trên máy chủ HTTP cục bộ.",
  file: 'waf-ddos.mjs',
  output: `
observe origin 6 blocked 0 false_positive 0
broad origin 2 blocked 2 false_positive 2
scoped origin 4 blocked 2 false_positive 0
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">The public booking page slows down. Someone enables a strict edge rule. The error graph at the origin goes quiet, but support receives calls from students whose forms now fail. The team has lost sight of the people turned away before their requests reached the application.</p>
<p>You will distinguish a network capacity problem from an application problem, test a proposed rule against legitimate traffic and decide when to reverse it. The experiment uses ordinary requests on a local server and no attack traffic.</p>
<h3>Where does the work pile up?</h3>
<p>A distributed denial of service, or DDoS, involves traffic from multiple sources that prevents legitimate users from getting service. A busy page after a registration announcement can look similar at first. Look at the affected resources and the shape of the legitimate demand before drawing a conclusion.</p>
<p>At the network layer, the link or the equipment handling packets can run out of capacity. If the link is already full, an application rule on the origin cannot recover that bandwidth. The upstream network or edge provider needs to handle the pressure before it reaches the constrained link.</p>
<p>At the application layer, a smaller number of requests can occupy expensive work. A service might spend most of its time reading a database or rendering a report. Check latency and work per route, active operations and the ability of a test account to complete a booking.</p>
<pre><code class="language-text">network → edge controls → web application firewall → origin
              ↓                    ↓                ↓
          link load           decisions        useful results</code></pre>
<p>A web application firewall, or WAF, examines HTTP requests against rules. It can log a match, challenge a client or refuse a request depending on the policy. The edge is where traffic first reaches the protective service. The origin is the system behind it that actually serves the application.</p>
<h3>The cost of a wrong decision</h3>
<p>A false positive is a legitimate request that the rule treats as unwanted. A false negative is a request that should have been stopped but passed. A rule that stops more traffic can make either figure look better or worse depending on what reaches it.</p>
<p>Suppose 1,000 legitimate submissions arrive and twenty are blocked. The false-positive rate for that sample is 20 ÷ 1,000 = 2%. If those twenty submissions all come from one assistive client, the aggregate hides a complete failure for that group. Compare outcomes by journey and client type, with appropriate privacy controls.</p>
<p>Look at the difference between a rule match and an action. In observation mode a match can be recorded without refusing the request. You can compare that decision with a labelled set of ordinary cases before enabling enforcement.</p>
<h3>Try a rule against six ordinary bodies</h3>
<p>The Node program starts a temporary server on loopback. The client sends six small bodies filled with zero bytes. The test driver knows which two should be refused under the sample policy. The server checks a size limit. It is a local demonstration of rule evaluation, not a WAF product or a network capacity test.</p>
<p>The program runs observation, a uniform limit and a route-specific limit. The two large booking forms are valid in this test. The server counts requests that reach the simulated origin handler. It closes after each run.</p>
<p>Save the code as <code>waf-ddos.mjs</code> and run the command below.</p>
<!-- lab -->
<p>Observation lets all six reach the handler. The broad limit blocks both unwanted cases and two legitimate bookings. The scoped limit still blocks the two unwanted cases but lets all four legitimate requests through. The broad rule's false-positive fraction is two out of four, or 50%, for this tiny set.</p>
<p>The server consumes the bodies to keep the experiment simple. It does not save bandwidth and it trusts the length supplied by this test client. A production gateway must enforce the actual size while receiving data. See <a href="/courses/nginx/learn?lessonSlug=nginx-7-4-kich-thuoc-request">nginx 7.4</a> for the underlying request-size controls.</p>
<h3>Putting it into a real system</h3>
<p>The example below is a policy review sheet. It describes one rule, the routes it covers and the checks required before enforcement. The limits are those of the exercise. Translate them into the vocabulary of the actual gateway only after checking what the application accepts.</p>
<!-- real -->
<p>At the edge, record the rule identifier, action and route without storing private form contents. Compare accepted bookings with the number of people who tried. Run a synthetic booking through the normal route before and after the change. A healthy origin dashboard cannot account for an edge refusal by itself.</p>
<p>Some providers offer an under-attack mode that challenges more visitors. Check the effect on mobile applications, API consumers and accessibility tools. Agree on who can enable it, when to review it and what result would cause a rollback. A browser challenge may be unsuitable for a client that has no interactive browser.</p>
<h3>Protect the origin as well</h3>
<p>If the origin is reachable directly, some traffic can avoid the edge decision altogether. Restrict inbound traffic to authorised paths and verify that the edge can still reach the origin after the change. A secret address alone provides weak protection. Include administrative and health check paths in the review.</p>
<p>Test the intended policy from an authorised network in an isolated environment. A request from the edge should succeed and a request from an unapproved path should fail. Keep a separate management route for operators. Do not run a traffic flood to verify a firewall configuration.</p>
<p>A useful review includes the cases that must still work when the rule is active. Try a student who submits a valid form, a teacher who reads an existing booking and a client that checks the result after a timeout. Write the expected outcome before testing. For the method of designing a negative test, see <a href="/courses/threat-modeling/learn?lessonSlug=tm-8-5-kiem-chung">Threat Modeling 8.5</a>. The lab's six requests are too few to estimate a production false-positive rate. Use a representative sample of ordinary traffic and have the owner review the disputed cases.</p>
<h3>Common mistakes</h3>
<p>An engineer turns on the strictest mode for the entire site because one route is expensive. Ordinary users can lose access to the booking form or the status page. Begin with the route that needs protection and review the cost of blocking legitimate traffic.</p>
<p>Another team treats a drop in origin requests as proof of recovery. The drop can mean every user is being refused. Check a complete user journey and the count of refusals at the edge.</p>
<h3>When volume grows tenfold</h3>
<p>Different regions may serve very different traffic. A rule that works for the website may interrupt a partner integration. Hold a small observation sample in each region and compare labelled outcomes. Have a safe rollback for each group.</p>
<h3>Abuse and defence</h3>
<p>Protect the control panel that changes edge rules. Restrict who may publish a global rule, record its version and give the on-call team a way to undo it. Check that a routine application account cannot change edge policy.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many valid submissions does the broad rule lose?</p>
<details><summary>Show the calculation</summary><p>Two of the four valid requests are refused. The scoped rule loses none of the four in this example.</p></details>
<p><strong>Advanced.</strong> Raise the booking limit to 1,500 bytes. Which result changes?</p>
<details><summary>One solution</summary><p>Change 1024 to 1500 in the scoped rule. The request of 1,400 bytes now passes. The scoped run reaches five requests at the origin and blocks one, with zero false positives. It has gained a false negative.</p></details>
<p><strong>LabFlow.</strong> Collect synthetic booking and timetable cases with known expected outcomes. Define a rule review sheet and a rollback condition. Include a client that cannot answer an interactive browser challenge.</p>
<h3>Check your understanding</h3>
<p>1. The link is saturated before the origin. Where should protection act? A. Only inside SQL. B. Upstream of the link. C. In the report template.</p>
<details><summary>Answer</summary><p>B can reduce traffic before it reaches the bottleneck. A and C run too late.</p></details>
<p>2. A valid form is refused. What is it? A. A false positive. B. A correct rejection. C. A cache hit.</p>
<details><summary>Answer</summary><p>A describes a legitimate request blocked by mistake. B assumes it should be refused. C concerns cached content.</p></details>
<p>3. What confirms the service is usable? A. A quiet origin graph. B. A rule count. C. A completed booking.</p>
<details><summary>Answer</summary><p>C checks the actual journey. A and B can look healthy while users are blocked.</p></details>
<p>4. Why restrict direct origin access? A. To enforce the edge path. B. To enlarge the database. C. To remove monitoring.</p>
<details><summary>Answer</summary><p>A keeps traffic within the intended controls. B and C do not address that path.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you decide whether to enable a stricter mode?”</strong></p>
<p>“I'd look at the saturated resource, the affected routes and the clients that might be blocked. I'd start with a limited change and check a real booking before widening it.”</p>
<p><strong>“What would make you reverse a rule?”</strong></p>
<p>“If a legitimate journey fails and we can tie it to the rule, I'd narrow or reverse it. I'd keep the other protections working and confirm the result at the edge and in the application.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-3-truy-cap">Lesson 8.3</a> covers the people who can change those controls.</p>
`,
  vi: `
<p class="lead">Trang đặt phòng công khai chậm hẳn. Có người bật luật nghiêm ở biên. Đồ thị lỗi tại máy gốc yên ắng, nhưng bên hỗ trợ nhận điện thoại từ sinh viên không gửi được biểu mẫu. Đội đã mất dấu những người bị chặn trước khi yêu cầu tới ứng dụng.</p>
<p>Bạn sẽ phân biệt chuyện nghẽn đường truyền với nghẽn ứng dụng, thử luật dự kiến trên lưu lượng hợp lệ và quyết định lúc nào nên lùi. Bài thử chỉ gửi yêu cầu bình thường trên máy cục bộ.</p>
<h3>Việc dồn ở đâu?</h3>
<p>Tấn công từ chối dịch vụ phân tán (DDoS) dùng lưu lượng từ nhiều nguồn khiến người dùng hợp lệ không được phục vụ. Trang đông sau thông báo đăng ký ban đầu có thể trông tương tự. Hãy xem tài nguyên chịu ảnh hưởng và hình dạng nhu cầu hợp lệ trước khi kết luận.</p>
<p>Ở tầng mạng, đường truyền hoặc thiết bị xử lý gói tin có thể hết sức. Nếu đường đã đầy, luật ứng dụng trên máy gốc không lấy lại được băng thông. Bên mạng phía trước hoặc dịch vụ biên cần xử lý trước khi lưu lượng tới đoạn nghẽn.</p>
<p>Ở tầng ứng dụng, ít yêu cầu hơn cũng có thể chiếm hết sức xử lý. Dịch vụ có khi dành phần lớn thời gian đọc cơ sở dữ liệu hoặc dựng báo cáo. Kiểm độ trễ và công việc từng đường, số việc đang chạy và khả năng đặt phòng của tài khoản thử.</p>
<pre><code class="language-text">mạng → kiểm soát biên → tường lửa ứng dụng web → máy gốc
             ↓                   ↓                 ↓
        tải đường truyền     quyết định        kết quả dùng được</code></pre>
<p>Tường lửa ứng dụng web (web application firewall, WAF) kiểm yêu cầu HTTP theo luật. Tuỳ chính sách, nó có thể ghi nhận, yêu cầu xác minh hoặc từ chối. Biên là nơi lưu lượng đầu tiên tới dịch vụ bảo vệ. Máy gốc là hệ thống phía sau thực sự phục vụ ứng dụng.</p>
<h3>Cái giá của quyết định sai</h3>
<p>Chặn nhầm (false positive) là coi yêu cầu hợp lệ như yêu cầu cần chặn. Bỏ sót (false negative) là cho qua yêu cầu lẽ ra phải từ chối. Luật chặn nhiều hơn có thể làm một trong hai số tốt lên hoặc xấu đi tuỳ lưu lượng.</p>
<p>Giả sử có 1.000 lượt gửi hợp lệ, hai mươi lượt bị chặn. Tỉ lệ chặn nhầm trên mẫu là 20 ÷ 1.000 = 2%. Nếu cả hai mươi lượt đều từ một công cụ hỗ trợ người khuyết tật, số chung che mất chuyện cả nhóm không dùng được. So kết quả theo hành trình và loại ứng dụng khách, có kiểm soát quyền riêng tư.</p>
<p>Phân biệt khớp luật với hành động. Trong chế độ quan sát, hệ thống có thể ghi lượt khớp mà vẫn cho qua. Bạn so quyết định ấy với tập trường hợp bình thường đã biết kết quả trước khi bật chặn.</p>
<h3>Thử luật với sáu nội dung bình thường</h3>
<p>Mã Node mở máy chủ tạm trên địa chỉ cục bộ. Bên gửi đưa sáu nội dung nhỏ gồm các byte bằng không. Mã thử biết hai lượt nào cần bị từ chối theo chính sách mẫu. Máy chủ kiểm giới hạn kích thước. Đây là ví dụ đánh giá luật tại máy, chưa đo sức mạng hay thử sản phẩm WAF thật.</p>
<p>Mã chạy ba chế độ gồm quan sát, một giới hạn chung và giới hạn theo đường. Hai biểu mẫu đặt phòng lớn vẫn hợp lệ trong bài này. Máy chủ đếm lượt tới phần đại diện cho máy gốc rồi đóng sau mỗi lần chạy.</p>
<p>Lưu mã thành <code>waf-ddos.mjs</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Chế độ quan sát cho cả sáu lượt tới nơi. Luật chung chặn hai lượt cần chặn và hai lượt đặt hợp lệ. Luật theo đường vẫn chặn đúng hai lượt cần chặn, cho cả bốn lượt hợp lệ qua. Tỉ lệ chặn nhầm của luật chung là hai trên bốn, tức 50% trong mẫu nhỏ này.</p>
<p>Máy chủ đọc hết nội dung để bài thử đơn giản. Cách ấy không tiết kiệm băng thông và tin độ dài bên gửi mẫu khai báo. Cổng thật cần áp giới hạn trên kích thước thực lúc nhận. Xem <a href="/courses/nginx/learn?lessonSlug=nginx-7-4-kich-thuoc-request">nginx 7.4</a> về cơ chế giới hạn kích thước.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Ví dụ dưới đây là phiếu rà luật. Nó ghi luật, đường áp dụng và phép kiểm cần làm trước khi bật chặn. Giới hạn lấy từ bài thử. Chỉ chuyển sang cấu hình cổng thực tế sau khi xem ứng dụng chấp nhận gì.</p>
<!-- real -->
<p>Tại biên, ghi mã luật, hành động và đường đi, tránh lưu nội dung riêng trong biểu mẫu. So số lượt đặt qua được với số người đã thử. Gửi lượt đặt giả qua đường bình thường trước và sau thay đổi. Bảng máy gốc không tự đếm được lượt bị chặn ở biên.</p>
<p>Một số nhà cung cấp có chế độ chống tấn công (under-attack mode) yêu cầu nhiều người xác minh hơn. Kiểm tác động với ứng dụng điện thoại, bên dùng API và công cụ hỗ trợ truy cập. Thống nhất ai được bật, lúc nào xem lại và kết quả nào khiến bạn lùi. Cách xác minh qua trình duyệt có thể không phù hợp với ứng dụng không có trình duyệt tương tác.</p>
<h3>Bảo vệ cả máy gốc</h3>
<p>Nếu vào trực tiếp được máy gốc, một phần lưu lượng có thể đi vòng quyết định ở biên. Giới hạn đường vào được phép rồi kiểm tầng biên còn nối tới máy gốc sau thay đổi. Chỉ giấu địa chỉ thì bảo vệ yếu. Tính cả đường quản trị và kiểm sức khoẻ.</p>
<p>Thử chính sách từ mạng được phép trong môi trường riêng. Lượt từ biên cần qua, lượt từ đường không được duyệt cần bị từ chối. Giữ đường quản trị riêng cho người trực. Kiểm cấu hình tường lửa không cần tạo đợt lưu lượng lớn.</p>
<p>Buổi rà cần cả những việc vẫn phải làm được khi bật luật. Thử sinh viên gửi biểu mẫu hợp lệ, giảng viên đọc lượt đã đặt và khách tra kết quả sau khi hết giờ chờ. Ghi kết quả mong đợi trước. Cách thiết kế phép thử bị từ chối đã có ở <a href="/courses/threat-modeling/learn?lessonSlug=tm-8-5-kiem-chung">Threat Modeling 8.5</a>. Sáu lượt trong lab quá ít để ước lượng tỉ lệ chặn nhầm ngoài đời. Hãy dùng mẫu lưu lượng thường ngày có tính đại diện và nhờ người phụ trách rà trường hợp còn tranh cãi.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người bật chế độ nghiêm nhất cho cả trang vì một đường tốn sức. Khách thường có thể mất đường đặt phòng hoặc tra kết quả. Bắt đầu từ nơi cần bảo vệ rồi rà thiệt hại khi chặn nhầm.</p>
<p>Đội khác coi lượt tới máy gốc giảm là đã phục hồi. Có khi mọi khách đều bị từ chối. Kiểm một hành trình trọn vẹn và số lượt từ chối ở biên.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mỗi vùng có thể phục vụ lưu lượng khác nhau. Luật hợp với trang web có thể làm gián đoạn kết nối đối tác. Giữ mẫu quan sát nhỏ ở từng vùng rồi so kết quả đã gắn nhãn. Chuẩn bị cách lùi an toàn riêng từng nhóm.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Bảo vệ bảng điều khiển thay luật biên. Giới hạn ai được phát luật toàn hệ thống, ghi phiên bản và cho đội trực cách đảo ngược. Thử tài khoản ứng dụng thường không thay được chính sách biên.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Luật chung làm mất bao nhiêu lượt hợp lệ?</p>
<details><summary>Xem cách tính</summary><p>Hai trong bốn lượt hợp lệ bị từ chối. Luật theo đường không mất lượt nào trong bốn lượt ấy.</p></details>
<p><strong>Nâng cao.</strong> Tăng hạn đặt phòng lên 1.500 byte. Kết quả nào đổi?</p>
<details><summary>Xem cách làm</summary><p>Đổi 1024 thành 1500 trong luật theo đường. Lượt 1.400 byte giờ qua. Lần đó có năm lượt tới máy gốc, chặn một, không chặn nhầm. Đổi lại đã bỏ sót một lượt.</p></details>
<p><strong>Áp vào LabFlow.</strong> Gom trường hợp đặt phòng và xem lịch giả có kết quả mong đợi. Viết phiếu rà luật và điều kiện lùi. Thử cả ứng dụng không trả lời được thử thách qua trình duyệt.</p>
<h3>Tự kiểm tra</h3>
<p>1. Đường truyền trước máy gốc đã đầy. Nên bảo vệ ở đâu? A. Chỉ trong SQL. B. Trước đoạn nghẽn. C. Trong mẫu báo cáo.</p>
<details><summary>Đáp án</summary><p>B giảm tải trước đoạn nghẽn. A và C chạy quá muộn.</p></details>
<p>2. Biểu mẫu hợp lệ bị từ chối là gì? A. Chặn nhầm. B. Từ chối đúng. C. Trúng bộ đệm.</p>
<details><summary>Đáp án</summary><p>A mô tả lượt hợp lệ bị chặn. B giả định cần chặn, C nói về bộ đệm.</p></details>
<p>3. Điều gì xác nhận dịch vụ dùng được? A. Đồ thị máy gốc im. B. Bộ đếm luật. C. Đặt phòng hoàn tất.</p>
<details><summary>Đáp án</summary><p>C kiểm hành trình thật. A và B có thể trông ổn khi khách bị chặn.</p></details>
<p>4. Sao hạn chế vào thẳng máy gốc? A. Giữ đường qua biên. B. Tăng kích thước cơ sở dữ liệu. C. Gỡ giám sát.</p>
<details><summary>Đáp án</summary><p>A giữ lưu lượng trong đường kiểm soát. B và C không giải quyết đường vào.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em quyết định bật chế độ nghiêm hơn thế nào?”</strong></p>
<p>“Em xem tài nguyên nào đầy, đường nào chịu ảnh hưởng và khách nào có thể bị chặn. Em bắt đầu với phạm vi nhỏ rồi kiểm lượt đặt thật trước khi mở rộng.”</p>
<p><strong>“Khi nào em lùi luật?”</strong></p>
<p>“Nếu hành trình hợp lệ lỗi và em nối được với luật ấy, em sẽ thu hẹp hoặc lùi. Em giữ các lớp bảo vệ khác và kiểm kết quả cả ở biên lẫn ứng dụng.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-3-truy-cap">Bài 8.3</a>, bạn sẽ xem ai có quyền đổi những thiết lập ấy.</p>
`,
});
