import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-4-2-blue-green',
  title: "4.2 — Rolling and blue-green deploys without dropped requests: draining and graceful shutdown|||4.2 — Deploy cuốn chiếu và blue-green không rơi request: rút cạn kết nối và tắt êm",
  description: "Gửi yêu cầu vào hai máy Node, dừng máy cũ giữa phản hồi và đo số lượt rơi. Tính sức máy cần chừa cho deploy cuốn chiếu và blue-green.",
  file: 'blue-green.mjs',
  output: `
SIGKILL sent 16 done 8 lost 8
SIGTERM sent 16 done 16 lost 0
`,
  real: { file: 'rut-can.mjs', output: `
active at shutdown 1
complete true
closed, active 0
`,
  },
  en: `
<p class="lead">A student downloads a lab report just as your team replaces the process generating it. The browser shows a successful response, but the last page of the report is missing. The access log says 200. A second student who started a moment later gets a complete report from the new process.</p>
<p>In this lesson you'll reproduce the difference on two real Node servers, count complete responses and build a shutdown sequence that lets existing requests finish. You'll also work out how many machines to keep available while you change versions.</p>
<h3>The moment a response becomes a promise</h3>
<p>An HTTP server can send the status and headers before it has finished writing the body. For a large download this is useful because the client can start reading early. It also means that counting status codes at the server can miss a broken download.</p>
<p>Imagine a print shop moving to the next room. The clerk can put a sign on the door saying new customers should go next door. The printer still has a job halfway through. If you unplug it immediately, the person who paid for that job leaves with half a document.</p>
<p>In a service, <strong>draining</strong> means taking a process out of the path of new work while giving current work time to finish. <strong>Graceful shutdown</strong> includes draining and releasing the resources the process owns. The two jobs may involve different teams. A routing system controls arrivals. The application controls how it finishes a request.</p>
<pre><code class="language-text">Old process  ← existing requests ← client
       ↓ finish and close            ↓ new requests
       exit                    new process ready</code></pre>
<h3>Rolling or blue-green?</h3>
<p>A <strong>rolling deployment</strong> replaces a few machines at a time. Suppose six machines can each serve 100 requests per second at the target latency. The busiest interval needs 450. Taking one machine out leaves 500. Taking two out leaves 400, short by 50. If you also need to survive a failure during the rollout, even replacing one at a time needs extra capacity.</p>
<p>With <strong>blue-green deployment</strong> you prepare a second pool, test it, then direct new traffic to it. Blue is the old pool in our example. Green is the new one. With two pools of six you have twelve machines for the overlap. Check the connection budget as well. If each process opens ten connections, the shared database may need to support 120 connections during the change.</p>
<p>Keeping blue alive gives you a fast route back. It also costs money while green is running. Agree on how long to keep it and what would make a return unsafe. A new version may already have written data the old version cannot read. The <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">deployment lesson on rollback</a> covers recovery planning.</p>
<h3>When is the replacement ready?</h3>
<p>A process can be alive while it is still loading a template or opening a pool. A readiness check asks whether it can take the next request. A liveness check asks whether the process itself is functioning. If a shared dependency is slow, restarting every process can add a fresh wave of connection attempts.</p>
<p>Try a real operation with a test account before switching. For a report, check the returned document as well as the status. Include the version in the response or trace so that you can tell where the request went. Check a second time after the route changes.</p>
<h3>Run two Node processes</h3>
<p>Save the script as <code>blue-green.mjs</code>. Run it on a machine with Node 22 or later and support for Unix process signals. It starts two children on temporary loopback ports. The parent is the traffic driver. It waits for eight responses to begin on blue, signals blue and sends eight new requests to green.</p>
<p>Each response sends a first chunk, waits 300 milliseconds and sends the rest. The parent counts a success only after reading the entire expected body. I ran the file three times with Node 26.8.1. The counts below matched. On a busy machine an old response may finish before the signal, so the number lost can change.</p>
<!-- lab -->
<p>In the first trial, SIGKILL stops the process without giving the handler a chance to run. All eight requests on green finish. The eight on blue have already started returning a successful response, but the body is incomplete. The result is eight lost out of sixteen.</p>
<p>In the second trial, SIGTERM lets the process run its handler. It marks itself unready, closes the listening server and lets the open responses finish. All sixteen reach the client. The machine takes longer to exit, and that extra time belongs in the deployment plan.</p>
<p>The driver explicitly chooses the destination. A real load balancer may take time to learn that a target is unavailable. A healthy result in this lab tells you what the process can do once new requests stop arriving. Test the routing delay separately.</p>
<h3>Putting it into a real system</h3>
<p>Here is a separate shutdown function for one process. Save the example as <code>rut-can.mjs</code> and run it with Node 22 or later. The driver starts a report and waits for its first chunk. It calls shutdown, then releases the unfinished work. I got the following result three times. The last two lines may change order because the client and server finish independently.</p>
<!-- real -->
<p>One report was active at shutdown, the client received it in full and the count returned to zero. The two-second timer is a last resort for open HTTP connections, not a guarantee that every background task has stopped. The part I would change first for a real service is the order of the actions. Ask the router to stop sending new work, wait for the change to take effect and then signal the process. While the router catches up, keep serving requests that were already routed.</p>
<p>In the handler, stop accepting new connections with <code>server.close()</code>. Wait for its completion before closing a database pool that current requests still need. Stop pulling new background jobs as well. Track any upgraded connections and long-lived streams separately, since the HTTP server alone cannot tell you when every such operation is done.</p>
<p>Set a bounded shutdown period. If routing takes up to three seconds, the longest ordinary request takes eight and cleanup takes two, allow at least thirteen seconds under those assumptions. If the platform kills the process after ten, the last requests can still lose their replies. Record how many operations were forced to stop.</p>
<p>Run the lab again after replacing the delay with 600 milliseconds. The process should still serve the complete body in the graceful case. In a staging system, repeat the test through the actual router and compare client-side failures with the number of unfinished operations at shutdown.</p>
<h3>Common mistakes</h3>
<p>Someone calls the database pool's close method first because the process is about to exit. The request already inside the application may still need a final query. It now returns an error even though the connection to the browser stayed open.</p>
<p>Another team sleeps for a fixed interval and assumes everything has drained. The interval chosen for a simple page may be too short for a report. Measure the longest outstanding work and check the number still active when the deadline arrives.</p>
<h3>When the fleet grows tenfold</h3>
<p>With sixty machines, replacing six at once affects different groups depending on where they sit. If all six belong to one region, the users there can lose much more capacity than the global count suggests. Set a limit per region and watch the busiest surviving machine before continuing.</p>
<h3>Abuse and defence</h3>
<p>A client that holds a connection open indefinitely can delay retirement. Limit request duration and the number of long-lived sessions. Give legitimate clients a way to resume a download or reconnect. A graceful shutdown should have a deadline even when one client never finishes.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What fraction of the responses is lost with SIGKILL? What would the status line alone suggest?</p>
<details><summary>Show the calculation</summary><p>Eight of sixteen are incomplete, so the loss is 50%. The old responses already sent 200, so a status-only count could suggest that all sixteen succeeded.</p></details>
<p><strong>Advanced.</strong> Change the old batch to four and the new batch to twelve. Predict the two results.</p>
<details><summary>One solution</summary><p>Change the two lengths in the driver to four and twelve. The total remains sixteen. With the original timing, SIGKILL loses four and completes twelve. SIGTERM completes all sixteen. Count the entire body each time.</p></details>
<p><strong>LabFlow.</strong> Test a report download and a booking during a rolling restart. Record the version, result and final booking state for each request. Include a test that uses an older client.</p>
<h3>Check your understanding</h3>
<p>1. Which signal gives a Node handler a chance to run? A. SIGKILL. B. Both signals. C. SIGTERM.</p>
<details><summary>Answer</summary><p>C can be handled by the process. A terminates it immediately. B incorrectly includes SIGKILL.</p></details>
<p>2. When should a process close its database pool? A. After dependent work drains. B. Before receiving a signal. C. At the first new request.</p>
<details><summary>Answer</summary><p>A lets current operations finish. B and C can remove connections while requests still need them.</p></details>
<p>3. What did the lab count as success? A. A 200 header. B. A complete matching body. C. A live process.</p>
<details><summary>Answer</summary><p>B checks what arrived. A can precede a broken response. C says nothing about the download.</p></details>
<p>4. Six machines serve 100 requests each per second. Demand is 450. How many can you remove without extra capacity or failures? A. Two. B. Three. C. One.</p>
<details><summary>Answer</summary><p>C leaves 500. A leaves 400 and B leaves 300, both too low.</p></details>
<h3>At an interview</h3>
<p><strong>“The deployment log shows no errors. Why did users complain?”</strong></p>
<p>“I'd check whether the client got the whole response. A download can lose its last chunk after the server logged 200. I'd compare the time of the disconnect with the signal sent to the old process.”</p>
<p><strong>“Would you choose blue-green for every service?”</strong></p>
<p>“I'd first price the overlap and check whether the database can take the extra connections. For a small stateless service I'd consider it for a fast switch back. For a large fleet with enough spare capacity, a slow rolling replacement may be easier to support.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a>, the new version gets a small share of real traffic before the rest of the fleet follows.</p>
`,
  vi: `
<p class="lead">Một bạn đang tải báo cáo thực hành thì đội bạn thay tiến trình tạo báo cáo. Trình duyệt báo thành công mà tài liệu thiếu trang cuối. Nhật ký truy cập ghi 200. Bạn khác bấm muộn hơn một chút, gặp tiến trình mới thì tải đủ.</p>
<p>Bài này giúp bạn dựng lại tình huống trên hai máy chủ Node thật, đếm phản hồi trọn vẹn rồi sắp xếp việc tắt máy để khách đang đợi vẫn nhận được kết quả. Bạn cũng sẽ tính được cần giữ bao nhiêu máy trong lúc đổi bản.</p>
<h3>Lúc nào được coi là trả lời xong?</h3>
<p>Máy chủ HTTP có thể gửi mã trạng thái và phần đầu trước khi viết xong nội dung. Tải tệp lớn thì cách này giúp người đọc bắt đầu nhận sớm. Cũng vì thế, chỉ đếm mã trạng thái ở máy chủ thì dễ bỏ sót lượt tải bị đứt.</p>
<p>Hãy hình dung tiệm in chuyển sang phòng bên. Nhân viên treo biển chỉ khách mới sang đó. Máy in vẫn đang in dở một tập tài liệu. Rút điện ngay thì người đã trả tiền chỉ cầm về được nửa tập.</p>
<p>Trong vận hành, <strong>rút cạn kết nối</strong> (draining) là đưa tiến trình ra khỏi đường đi của việc mới, chừa giờ cho việc đang làm kết thúc. <strong>Tắt êm</strong> (graceful shutdown) còn bao gồm trả lại tài nguyên mà tiến trình đang giữ. Hai đội có thể phụ trách hai việc. Bên định tuyến điều khiển lượt đến, ứng dụng lo làm xong yêu cầu.</p>
<pre><code class="language-text">Máy cũ  ← lượt đang làm ← khách
   ↓ làm xong, đóng         ↓ lượt mới
   thoát                 máy mới sẵn sàng</code></pre>
<h3>Thay cuốn chiếu hay dùng hai nhóm?</h3>
<p><strong>Deploy cuốn chiếu</strong> (rolling deployment) thay vài máy mỗi lần. Giả sử sáu máy, mỗi máy phục vụ được 100 lượt mỗi giây ở độ trễ mục tiêu. Lúc bận nhất cần 450. Rút một máy còn 500. Rút hai máy còn 400, thiếu 50. Nếu còn phải chịu được một máy hỏng trong lúc thay, ngay cả thay từng máy cũng cần tăng sức dự phòng.</p>
<p>Với <strong>blue-green</strong>, bạn chuẩn bị nhóm thứ hai, kiểm tra rồi chuyển lượt mới sang đó. Trong ví dụ này, blue là nhóm cũ, green là nhóm mới. Hai nhóm sáu máy thì lúc chồng nhau có mười hai máy. Nếu mỗi tiến trình mở mười kết nối, cơ sở dữ liệu chung có thể phải chịu 120 kết nối.</p>
<p>Giữ nhóm cũ cho bạn đường quay lại nhanh. Đổi lại, thời gian chạy cả hai nhóm đều tốn tiền. Thống nhất giữ tới lúc nào và điều gì khiến quay lại trở nên nguy hiểm. Bản mới có thể đã ghi dữ liệu mà bản cũ không đọc được. Phần lập kế hoạch phục hồi đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">Deploy VPS 15.3</a>.</p>
<h3>Máy mới đã sẵn sàng chưa?</h3>
<p>Tiến trình còn sống có thể vẫn đang nạp mẫu báo cáo hoặc mở kết nối. Phép kiểm sẵn sàng (readiness) hỏi nó có phục vụ được lượt tiếp theo không. Phép kiểm sống (liveness) hỏi bản thân tiến trình còn hoạt động không. Nếu dịch vụ chung đang chậm, khởi động lại mọi tiến trình có thể tạo thêm một đợt mở kết nối.</p>
<p>Trước khi chuyển, thử một thao tác thật bằng tài khoản thử. Với báo cáo, xem cả tài liệu trả về. Ghi phiên bản vào phản hồi hoặc dấu vết để biết yêu cầu đi đâu. Chuyển đường xong thì thử lại lần nữa.</p>
<h3>Chạy hai tiến trình Node</h3>
<p>Lưu mã thành <code>blue-green.mjs</code>. Dùng Node 22 trở lên trên máy hỗ trợ tín hiệu tiến trình kiểu Unix. Mã tạo hai tiến trình con trên cổng tạm ở địa chỉ cục bộ. Tiến trình cha gửi tải. Nó đợi tám phản hồi của blue bắt đầu, gửi tín hiệu dừng blue rồi chuyển tám yêu cầu mới sang green.</p>
<p>Mỗi phản hồi gửi phần đầu, đợi 300 mili giây rồi gửi nốt. Tiến trình cha chỉ tính thành công khi đọc đủ nội dung mong đợi. Mình chạy ba lần trên Node 26.8.1 đều khớp. Nếu máy bận, phản hồi cũ có thể xong trước lúc gửi tín hiệu, số lượt rơi sẽ khác.</p>
<!-- lab -->
<p>Lần đầu, SIGKILL dừng tiến trình ngay nên hàm xử lý tín hiệu không có cơ hội chạy. Tám lượt trên green hoàn tất. Tám lượt trên blue đã bắt đầu trả lời thành công nhưng thiếu nội dung. Kết quả là rơi tám trên mười sáu lượt.</p>
<p>Lần sau, SIGTERM cho tiến trình chạy hàm đã đăng ký. Nó đánh dấu chưa sẵn sàng, đóng máy chủ đang nghe và để các phản hồi mở viết xong. Cả mười sáu lượt tới được người nhận. Máy thoát chậm hơn, bạn cần tính cả khoảng ấy vào kế hoạch.</p>
<p>Trong bài thử, bên gửi tự chọn đích. Bộ cân bằng tải thật có thể mất một lúc mới biết máy đã ngừng nhận việc. Kết quả này cho thấy tiến trình làm được gì khi lượt mới đã chuyển đi. Bạn cần thử riêng độ trễ chuyển đường.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đây là hàm tắt riêng cho một tiến trình. Lưu ví dụ thành <code>rut-can.mjs</code>, chạy bằng Node 22 trở lên. Bên gửi mở báo cáo, đợi phần đầu rồi gọi hàm tắt. Sau đó nó cho việc đang đợi chạy tiếp. Mình chạy ba lần đều ra như dưới đây. Hai dòng cuối có thể đổi thứ tự vì bên gửi và bên nhận kết thúc độc lập.</p>
<!-- real -->
<p>Lúc tắt còn một báo cáo. Khách nhận đủ, số đang chạy về không. Đồng hồ hai giây là phương án cuối để đóng kết nối HTTP còn mở. Việc nền vẫn cần được theo dõi riêng. Khi đem vào dịch vụ thật, việc đầu tiên mình sẽ sửa là thứ tự thao tác. Báo bộ định tuyến ngừng chuyển việc mới, đợi thay đổi có hiệu lực rồi mới gửi tín hiệu. Trong lúc chờ, tiếp tục phục vụ các lượt đã được chuyển tới.</p>
<p>Trong hàm xử lý, dùng <code>server.close()</code> để ngừng nhận kết nối mới. Đợi nó hoàn tất rồi mới đóng nhóm kết nối cơ sở dữ liệu mà các yêu cầu hiện tại vẫn cần. Ngừng lấy việc nền mới. Theo dõi riêng kết nối đã nâng cấp và luồng kéo dài vì máy chủ HTTP không tự cho bạn biết khi nào mọi việc ấy xong.</p>
<p>Đặt thời hạn tắt máy. Nếu chuyển đường mất tối đa ba giây, yêu cầu thông thường dài nhất mất tám giây và dọn dẹp mất hai, bạn cần ít nhất mười ba giây theo giả định ấy. Nền tảng buộc dừng sau mười giây thì các lượt cuối vẫn có thể rơi. Ghi số việc phải dừng cưỡng bức.</p>
<p>Thử đổi khoảng đợi thành 600 mili giây rồi chạy lại. Lần tắt êm vẫn phải trả đủ nội dung. Trong môi trường thử, gửi qua đúng bộ định tuyến rồi so lỗi phía người dùng với số việc còn dở lúc tắt.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người đóng nhóm kết nối cơ sở dữ liệu trước vì nghĩ đằng nào tiến trình cũng sắp thoát. Yêu cầu đã vào ứng dụng có thể vẫn cần truy vấn cuối. Kết nối trình duyệt còn mở mà ứng dụng đã trả lỗi.</p>
<p>Đội khác đợi đúng một khoảng cố định rồi coi như đã hết việc. Khoảng đủ cho trang đơn giản có thể quá ngắn với báo cáo. Hãy đo việc còn dở lâu nhất và đếm số đang chạy khi hết hạn.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với sáu mươi máy, thay sáu máy một lượt có thể ảnh hưởng rất khác tuỳ chúng nằm ở đâu. Nếu cả sáu cùng vùng, khách ở đó mất nhiều sức phục vụ hơn con số chung thể hiện. Đặt trần theo vùng và xem máy còn lại bận nhất trước khi đi tiếp.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Khách giữ kết nối mãi có thể làm máy cũ chậm nghỉ. Giới hạn thời gian yêu cầu và số phiên dài. Cho khách thật cách tải tiếp hoặc nối lại. Tắt êm vẫn cần hạn chót dù có người không bao giờ kết thúc.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Tỉ lệ rơi khi dùng SIGKILL là bao nhiêu? Chỉ nhìn mã trạng thái thì thấy gì?</p>
<details><summary>Xem cách tính</summary><p>Tám trên mười sáu phản hồi thiếu nội dung, tức 50%. Các lượt cũ đã gửi 200 nên chỉ đếm mã có thể tưởng cả mười sáu đều thành công.</p></details>
<p><strong>Nâng cao.</strong> Đổi nhóm cũ thành bốn, nhóm mới thành mười hai. Dự đoán hai lần chạy.</p>
<details><summary>Xem một cách làm</summary><p>Đổi hai giá trị length ở phần gửi thành bốn và mười hai. Tổng vẫn là mười sáu. Với thời gian như cũ, SIGKILL làm rơi bốn, hoàn tất mười hai. SIGTERM hoàn tất cả mười sáu. Đếm nội dung đầy đủ từng lượt.</p></details>
<p><strong>Áp vào LabFlow.</strong> Thử tải báo cáo và đặt phòng lúc khởi động lại cuốn chiếu. Ghi phiên bản, kết quả và trạng thái đặt phòng cuối cùng. Gợi ý là thử cả ứng dụng khách cũ.</p>
<h3>Tự kiểm tra</h3>
<p>1. Tín hiệu nào cho hàm xử lý Node cơ hội chạy? A. SIGKILL. B. Cả hai. C. SIGTERM.</p>
<details><summary>Đáp án</summary><p>C có thể được tiến trình xử lý. A dừng tiến trình ngay. B tính nhầm cả SIGKILL.</p></details>
<p>2. Khi nào đóng nhóm kết nối cơ sở dữ liệu? A. Khi việc cần nó đã xong. B. Trước lúc nhận tín hiệu. C. Khi có lượt mới đầu tiên.</p>
<details><summary>Đáp án</summary><p>A để công việc hiện tại hoàn tất. B và C có thể lấy mất kết nối khi yêu cầu vẫn cần.</p></details>
<p>3. Lab tính thành công khi nào? A. Nhận mã 200. B. Nhận đủ nội dung đúng. C. Tiến trình còn sống.</p>
<details><summary>Đáp án</summary><p>B kiểm tra thứ khách nhận. A có thể tới trước khi phản hồi đứt. C chẳng cho biết tải xong chưa.</p></details>
<p>4. Sáu máy mỗi máy chịu 100 lượt mỗi giây. Nhu cầu là 450. Không có máy bổ sung hay sự cố, rút được bao nhiêu? A. Hai. B. Ba. C. Một.</p>
<details><summary>Đáp án</summary><p>C còn 500. A còn 400 và B còn 300, đều thiếu.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Nhật ký triển khai không lỗi, sao khách vẫn phàn nàn?”</strong></p>
<p>“Em sẽ xem khách nhận đủ phản hồi chưa. Tệp có thể mất phần cuối sau khi máy chủ ghi 200. Em so lúc đứt kết nối với giờ gửi tín hiệu tới tiến trình cũ.”</p>
<p><strong>“Em chọn blue-green cho mọi dịch vụ à?”</strong></p>
<p>“Em tính chi phí chạy chồng và xem cơ sở dữ liệu chịu được kết nối tăng thêm không. Dịch vụ nhỏ không giữ trạng thái thì em cân nhắc để quay lại nhanh. Với nhiều máy có đủ sức dư, thay cuốn chiếu chậm có khi dễ vận hành hơn.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a>, bản mới sẽ nhận một phần nhỏ lưu lượng thật trước khi mở rộng.</p>
`,
});
