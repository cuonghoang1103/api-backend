import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-3-5-cong-tac',
  title: "3.5 — Feature flags and kill switches in operations: turning off the expensive part in seconds|||3.5 — Cờ tính năng và công tắc ngắt trong vận hành: tắt phần đắt trong vài giây",
  description: "Đo thời gian từ lúc người trực ra lệnh đến khi máy cuối dừng gọi dịch vụ tốn sức. Thử cấu hình cũ, mất liên lạc và cách kiểm tra quyền bật lại.",
  output: `
static delays [5, 2, 1, None]
0 on 4 calls 200
1 on 4 calls 200
2 on 4 calls 200
3 on 4 calls 200
4 on 4 calls 200
5 on 4 calls 200
6 on 4 calls 200
7 on 4 calls 200
8 on 4 calls 200
9 on 4 calls 200
10 on 4 calls 200
11 on 4 calls 200
after_command 2000 quiet_from None versions [1, 1, 1, 1]
unguarded delays [5, 2, 1, None]
0 on 4 calls 200
1 on 4 calls 200
2 on 4 calls 200
3 on 3 calls 150
4 on 2 calls 100
5 on 2 calls 100
6 on 2 calls 100
7 on 1 calls 50
8 on 4 calls 200
9 on 1 calls 50
10 on 1 calls 50
11 on 1 calls 50
after_command 1050 quiet_from None versions [2, 2, 2, 1]
guarded delays [5, 2, 1, None]
0 on 4 calls 200
1 on 4 calls 200
2 on 4 calls 200
3 on 3 calls 150
4 on 1 calls 50
5 on 1 calls 50
6 on 1 calls 50
7 on 0 calls 0
8 on 0 calls 0
9 on 0 calls 0
10 on 0 calls 0
11 on 0 calls 0
after_command 500 quiet_from 7 versions [2, 2, 2, 1]
`,
  real: { file: 'tat-goi-y.mjs', output: `
before 10 10
stale 409
after 20 10 revision 2
`,
  },
  en: `
<p class="lead">At 10:04 a shop's recommendation service starts taking two seconds to answer. The checkout page waits for it to suggest an accessory before it shows the payment button. The engineer on duty switches recommendations off. A colleague in another city sends a screenshot of the same slow page. The dashboard says the switch is off. Which screen do you believe?</p>
<p>By the end of this lesson you can trace the order from the person who gave it to the last machine that acted on it. You'll test what happens when one machine misses the update, decide how long to trust an old value, and write down who can turn the feature back on.</p>

<h3>Find the place where the work starts</h3>
<p>A <strong>feature flag</strong> is a setting that lets the same version of an application take different paths. A shop might show a new recommendation panel to its own staff first. A <strong>kill switch</strong> is a flag with a particular job in an emergency. It must stop the costly part quickly enough to protect the rest of the service.</p>
<p>For the shop, check the flag just before starting the recommendation call. If the feature is off, return the checkout page without the panel. The price, shipping choices and payment button should still be usable. Try the page from a phone with an old version of the app. It may still call a separate endpoint for recommendations even after the web page stops asking.</p>
<p>Follow the work after the HTTP request ends, too. A background task might refresh recommendation lists every minute. If that is where most of the database load comes from, switching off the panel buys you very little. Decide which producers and workers need to observe the same decision, and what should happen to work that has already started.</p>
<p>Suppose the checkout service spends 50 ms on its own work and waits another 2,000 ms for recommendations. With the flag off, the example page can finish in about 50 ms instead of 2,050 ms, ignoring other delays. That's a saving of 2,000 ms per page. If recommendations already run independently of checkout, you may see the benefit in the database load rather than the page time.</p>

<h3>How the decision travels</h3>
<p>Changing a value in the environment of a running process usually requires a new process to read it. For a switch you need during the sale, give the running application a way to receive <strong>dynamic configuration</strong>. A small team can start with a versioned record, an authenticated update path and a short refresh interval. The important part is being able to tell which value each process is using.</p>
<pre><code class="language-text">Operator → authorised change → revision 42, recommendations off
                                    |
                          distribute or fetch
                                    |
                     machine A    machine B    machine C
                        42           42           41
                         |            |            |
                     report revision and actual calls</code></pre>
<p>With <strong>polling</strong>, each process asks for the latest value at intervals. If it asks every five seconds, a change just after a successful fetch may wait almost five seconds for the next one. Add the time needed to fetch, validate and apply it. With a push channel, the update can arrive sooner. Keep a way to catch up after a missed notification.</p>
<p>Use the last validated value in memory on the hot path. Making a network call for every flag check puts the configuration service in the path of every checkout. If it slows down just as you need the switch, you have given yourself another dependency to rescue.</p>
<p>Ask for three times in a rehearsal. When did the operator submit the change? When did the last process apply it? When did the last expensive call finish? If you switch off at 10:04:00 and the last process applies the change at 10:04:05, propagation took five seconds. A call that started a moment earlier may still occupy a connection until 10:04:07. Give these two intervals separate names in your report.</p>

<h3>When a machine cannot hear you</h3>
<p>Imagine machine C in the diagram loses contact. It has a perfectly valid copy of yesterday's configuration. How long should it keep making recommendations? For this optional feature, you can grant permission to run it for a short period and renew that permission only after a successful check. This time-limited permission is called a <strong>lease</strong>.</p>
<p>If the lease lasts four seconds and the last successful check was at second zero, the machine can use the old permission in seconds zero through three. At second four it stops making recommendations. This is a choice about the cost of losing a feature versus the cost of continuing to run it. If the network breaks during quiet hours, users may lose recommendations even though the service itself is healthy.</p>
<p>Take care when applying this idea to a different feature. When you cannot verify whether a customer may see a private document, the safe choice is to deny access. When you cannot reach the recommendation service, you can skip the panel. Write the fallback for each flag in plain language and test it on a fresh process with no saved configuration.</p>
<p>Use a monotonic clock for elapsed time on a running machine. Only renew permission from a trustworthy current value. A proxy that keeps returning an old copy can otherwise make yesterday's decision look fresh. Reject older revisions after accepting a newer one. If you need to restore a previous setting, issue a new revision containing the desired value.</p>

<h3>A switch with one missing recipient</h3>
<p>Save the simulation as <code>cong-tac.py</code> and run it with Python 3. Each of four machines starts fifty expensive calls per simulated second when enabled. Revision 1 allows the calls. The operator issues revision 2 to stop them at second 2. A shuffle with seed 35 sets the delays, and the last machine loses contact after the initial check.</p>
<p>In <code>static</code>, the processes keep the value they started with. In <code>unguarded</code>, they receive updates but trust an old copy delivered at second 8. In <code>guarded</code>, the old copy is ignored and permission expires after four seconds without contact. The model counts starts, not completions. My three runs with Python 3.15.2 matched. A different shuffle can change the delays and counts.</p>
<!-- lab -->
<p>In the static case the operator's change reaches nobody during the ten seconds we measure. Four machines × fifty calls × ten seconds gives 2,000 calls. With the unguarded update, the disconnected machine never stops. At second 8 the other three briefly start up again and the total jumps from fifty to two hundred calls.</p>
<p>In the guarded run the disconnected machine stops at second 4. The slowest connected machine applies revision 2 at second 7. From the command at second 2, that's a delay of five seconds. The count after the command is 200 + 150 + 50 + 50 + 50 = 500 calls. The last machine still reports revision 1 in the simulation. Its permission expired, so it starts no more calls.</p>
<p>In a real network you might lose the report from that machine too. Check the receiving service's count of incoming calls and compare it with the expected set of senders. A silent dashboard can mean you have lost visibility. Before declaring success, check that a real checkout still works.</p>

<h3>Putting it into a real system</h3>
<p>Here the checkout route counts pages and the work behind the panel separately. The test driver sends ten visits, switches the feature off and delivers an older command. Keep this control route on a private management interface with authenticated operators in a real service.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>The revision check rejects the old command with 409. All twenty pages still return the payment button text. The query count stays at ten after the switch. If you move the check to the rendering step after the query, the page will look right while the counter keeps climbing.</p>
<p>To test a deployment, send one visit to each instance after the change and compare the revision with the count of calls at the recommendation service. Keep old clients in the test set. An old app that still calls a separate endpoint can give you a very different result.</p>
<h3>Common mistakes with a switch that works</h3>
<p>A team adds a flag for an experiment and leaves it in place after the winner has been chosen. Months later somebody changes the default and brings back a branch nobody has tested since the experiment. Put an owner, a review date and a planned removal condition on each temporary flag. Remove the old branch, its setting and the tests that only exist for that branch once the rollout is complete.</p>
<p>A permanent emergency switch needs a different kind of upkeep. Exercise both positions before each major sale. If the fallback page stopped working after a redesign, you want to discover that before the only person who knows the old code goes on leave.</p>

<h3>When the fleet is ten times bigger</h3>
<p>With forty machines checking every second, the configuration service handles forty checks per second. Add ten worker processes to each machine and you can have four hundred independent readers. Stagger their checks, share a local copy where appropriate and measure the slowest region. Giving every process the same refresh schedule can produce a sharp burst of requests on each tick.</p>
<p>Before expanding a change across regions, test it on a small group and compare the result with the rest of the fleet. For an active emergency, agree in advance which switches may go straight to the whole fleet and which need a staged change. A region with a broken configuration path needs a local fallback that has already been tested.</p>

<h3>Abuse and defence</h3>
<p>A person who can turn a flag on across the fleet can create a large bill or bring back a feature the team deliberately disabled. Give on-call staff permission to stop the optional work for their service. Require a separate approval for restoring it across all regions if the risk warrants it. Use named accounts, narrow permissions and an audit log that the operator cannot rewrite.</p>
<p>For each change, retain the actor, time, scope, old and new values, reason and revision. Match the record to the observed change in calls. If an update is rejected, record the attempt without storing credentials. Test that a reader of the dashboard cannot use the same account to change the flag.</p>

<h3>Try the switch</h3>
<p><strong>Basic.</strong> Shorten the lease to two seconds. Does the final machine stop sooner?</p>
<details><summary>See the result</summary><p>Change <code>lease=4</code> to <code>lease=2</code>. The disconnected machine stops at second 2. My guarded run makes 400 calls after the command, down from 500. The last connected machine still needs until second 7.</p></details>
<p><strong>Advanced.</strong> Give the disconnected machine a six-second delivery delay instead. Explain why the number of calls goes up even though all four machines now receive the update.</p>
<details><summary>Show one solution</summary><p>Replace <code>delays[-1] = None</code> with <code>delays[-1] = 6</code>. The last machine keeps renewing permission while it waits. At second 8 the code forces incoming = 1, so this machine makes another 50 calls. It receives revision 2 at second 9. The guarded run goes quiet at second 9 with 500 + 5 × 50 = 750 calls after the command.</p></details>
<p><strong>LabFlow.</strong> Choose one optional feature and write a short operating card for its switch. Include the owner, safe default, evidence that the work has stopped and conditions for restoring it. Try the card with a second person who has only read access.</p>

<h3>Check your judgement</h3>
<p>1. A machine shows revision 1 but has stopped making calls. What explains this in the lab? A. Its process restarted. B. All machines read revision 2. C. Its lease expired.</p>
<details><summary>Answer</summary><p>C matches the guarded run. B conflicts with the reported version. A is outside the model.</p></details>
<p>2. The operator wants to restore the old setting after revision 42. Which revision should carry it? A. 41. B. 43. C. 42 again.</p>
<details><summary>Answer</summary><p>B gives the restoration a clear place in the sequence. A looks stale. C makes two different decisions indistinguishable.</p></details>
<p>3. The switch is off and database queries keep coming. What should you check first? A. Trace the callers. B. Change the button colour. C. Delete the audit history.</p>
<details><summary>Answer</summary><p>A identifies the code still creating work. B changes presentation only. C destroys evidence without changing the workload.</p></details>
<p>4. Which time measures propagation? A. Time since the last release. B. Last application to last completion. C. Submission to last application.</p>
<details><summary>Answer</summary><p>C measures distribution and application of the change. B measures remaining work after application. A describes release history.</p></details>

<h3>At the interview</h3>
<p><strong>“How fast can your team turn something off?”</strong></p>
<p>“I'd quote a rehearsal result for the last machine and a separate time for calls already running. If a region lost contact, I'd want to know how long it could keep using the old setting. Then I'd verify the call count at the service receiving those requests.”</p>
<p><strong>“Who gets to turn it back on?”</strong></p>
<p>“For recommendations I'd let the service owner approve a small trial once checkout has recovered. We'd watch the expensive calls and the booking or payment success rate together. If those numbers hold up, we'd restore the rest and record the decision.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Lesson 3.6</a> puts that switch into a rehearsal for registration day.</p>
`,
  vi: `
<p class="lead">Mười giờ bốn phút, dịch vụ gợi ý phụ kiện của cửa hàng bắt đầu mất hai giây mới trả lời. Trang thanh toán đợi nó xong mới hiện nút trả tiền. Người trực tắt gợi ý. Một đồng nghiệp ở thành phố khác gửi ảnh chụp trang vẫn chậm như cũ. Bảng điều khiển ghi đã tắt. Bạn tin màn hình nào?</p>
<p>Học xong bài này, bạn sẽ lần được lệnh từ tay người trực tới máy cuối cùng thực hiện nó. Bạn sẽ thử cho một máy mất liên lạc, quyết định nên tin giá trị cũ trong bao lâu và ghi rõ ai có quyền bật lại.</p>

<h3>Tìm nơi bắt đầu công việc</h3>
<p><strong>Cờ tính năng</strong> (feature flag) là một thiết lập cho phép cùng một phiên bản ứng dụng chạy theo những nhánh khác nhau. Chẳng hạn, cửa hàng cho nhân viên xem thử khung gợi ý mới trước. <strong>Công tắc ngắt</strong> (kill switch) là cờ dùng lúc cần dừng nhanh phần tốn sức để bảo vệ phần còn lại.</p>
<p>Với cửa hàng này, bạn kiểm tra cờ ngay trước lúc gọi dịch vụ gợi ý. Nếu đã tắt thì trả trang thanh toán bỏ qua khung ấy. Khách vẫn xem được giá, chọn cách giao hàng và bấm trả tiền. Hãy thử cả điện thoại còn dùng ứng dụng cũ. Có khi trang web đã thôi hỏi mà điện thoại vẫn gọi riêng đường gợi ý.</p>
<p>Bạn theo dõi cả việc chạy sau khi yêu cầu HTTP kết thúc. Có thể cứ mỗi phút lại có tiến trình nền làm mới danh sách gợi ý. Nếu phần ấy chiếm gần hết sức cơ sở dữ liệu, tắt khung trên trang cũng chẳng giúp được mấy. Hãy xác định nơi nào tạo việc, worker nào cần đọc cùng quyết định và xử lý ra sao với việc đã khởi động.</p>
<p>Giả sử trang thanh toán tự làm mất 50 mili giây rồi đợi gợi ý thêm 2.000 mili giây. Bỏ qua các độ trễ khác, tắt cờ giúp trang xong trong khoảng 50 thay vì 2.050 mili giây. Mỗi lượt tiết kiệm hai giây. Nếu gợi ý vốn chạy độc lập, có khi bạn thấy cơ sở dữ liệu nhẹ đi mà thời gian mở trang vẫn vậy.</p>

<h3>Lệnh đi từ đâu tới đâu?</h3>
<p>Thay giá trị trong môi trường khởi chạy thường đòi hỏi tạo tiến trình mới để đọc nó. Muốn tắt ngay trong giờ bán hàng, bạn cần cho ứng dụng đang chạy nhận được <strong>cấu hình động</strong> (dynamic configuration). Đội nhỏ có thể bắt đầu với một bản ghi có số phiên bản, đường cập nhật có kiểm tra quyền và khoảng làm mới ngắn. Quan trọng là bạn biết từng tiến trình đang dùng giá trị nào.</p>
<pre><code class="language-text">Người trực → kiểm quyền → bản 42, tắt gợi ý
                                  |
                          phát đi hoặc lấy về
                                  |
                     máy A       máy B       máy C
                       42          42          41
                        |           |           |
                     báo phiên bản và số lượt gọi thật</code></pre>
<p>Với cách hỏi định kỳ (polling), mỗi tiến trình tự hỏi bản mới nhất. Nếu cứ năm giây hỏi một lần, lệnh vừa ban ra sau lúc lấy thành công có thể đợi gần năm giây. Cộng thêm thời gian lấy, kiểm tra và áp dụng. Nếu đẩy tin tới máy, bản mới có thể tới sớm hơn. Bạn vẫn cần cách lấy lại phần bị lỡ khi mất kết nối.</p>
<p>Trên đường phục vụ khách, đọc giá trị đã kiểm tra trong bộ nhớ. Nếu cứ kiểm tra cờ là gọi qua mạng, mọi lượt thanh toán đều phải đi qua dịch vụ cấu hình. Nó chậm đúng lúc cần tắt gợi ý thì bạn lại có thêm một dịch vụ cần cứu.</p>
<p>Khi diễn tập, mình sẽ hỏi ba mốc. Người trực ra lệnh lúc nào? Máy cuối áp dụng lúc nào? Cuộc gọi tốn sức cuối cùng kết thúc lúc nào? Nếu tắt lúc 10:04:00, máy cuối áp dụng lúc 10:04:05 thì lệnh mất năm giây để lan hết. Cuộc gọi vừa bắt đầu trước đó có thể giữ kết nối tới 10:04:07. Bạn ghi riêng thời gian lan lệnh và thời gian đợi việc cũ kết thúc trong báo cáo.</p>

<h3>Khi một máy không nghe được lệnh</h3>
<p>Giả sử máy C trong hình mất liên lạc. Nó vẫn giữ bản cấu hình hợp lệ từ hôm qua. Bạn cho nó tiếp tục gợi ý tới bao giờ? Với tính năng phụ này, bạn có thể cấp quyền chạy trong một khoảng ngắn, chỉ gia hạn sau lần kiểm tra thành công. Quyền có hạn như vậy gọi là <strong>lease</strong>.</p>
<p>Nếu hạn là bốn giây và lần kiểm tra cuối ở giây 0, máy còn dùng được quyền cũ từ giây 0 tới hết giây 3. Sang giây 4, nó ngừng gợi ý. Bạn đang cân nhắc giữa cái giá của việc mất tính năng và cái giá của việc để nó chạy tiếp. Mạng đứt lúc vắng khách cũng có thể khiến gợi ý biến mất dù dịch vụ ấy vẫn khoẻ.</p>
<p>Đổi sang tính năng khác thì phải cân nhắc lại. Khi chưa xác minh được khách có quyền xem tài liệu riêng, lựa chọn an toàn là từ chối. Khi không liên lạc được với dịch vụ gợi ý, bạn có thể bỏ khung đó. Viết rõ cách xử lý dự phòng cho từng cờ rồi thử trên tiến trình mới chưa lưu cấu hình nào.</p>
<p>Để đo thời gian trôi qua trên một máy đang chạy, dùng đồng hồ đơn điệu (monotonic clock). Chỉ gia hạn khi có giá trị hiện hành đáng tin. Nếu máy trung gian cứ trả bản cũ, quyết định từ hôm qua có thể trông như vừa mới lấy. Đã nhận bản mới thì bỏ qua bản có số nhỏ hơn. Muốn về thiết lập trước đó, bạn phát một bản mới mang giá trị cũ.</p>

<h3>Thử tắt khi một máy mất liên lạc</h3>
<p>Lưu mã thành <code>cong-tac.py</code> và chạy bằng Python 3. Có bốn máy. Khi cờ bật, mỗi máy khởi tạo năm mươi cuộc gọi tốn sức mỗi giây mô phỏng. Bản 1 cho phép gọi. Người trực phát bản 2 để dừng ở giây 2. Hạt giống 35 dùng để xáo thời gian chuyển lệnh, máy cuối mất liên lạc sau lần kiểm tra đầu.</p>
<p>Với <code>static</code>, tiến trình giữ giá trị lúc khởi động. Với <code>unguarded</code>, máy nhận cập nhật nhưng tin cả bản cũ tới ở giây 8. Với <code>guarded</code>, máy bỏ qua bản cũ và dừng khi mất liên lạc đủ bốn giây. Ta đếm lúc bắt đầu cuộc gọi. Mình chạy ba lần trên Python 3.15.2 đều khớp. Nếu bản Python khác xáo thứ tự khác thì thời gian và số đếm có thể đổi.</p>
<!-- lab -->
<p>Ở lần đầu, trong mười giây kể từ lệnh tắt, chẳng máy nào nhận được lệnh. Bốn máy × năm mươi lượt × mười giây bằng 2.000 lượt. Ở lần thứ hai, máy mất liên lạc cứ chạy mãi. Giây 8, ba máy kia bật lại trong chốc lát, số lượt gọi tăng từ năm mươi lên hai trăm.</p>
<p>Ở lần có bảo vệ, máy mất liên lạc dừng ở giây 4. Máy chậm nhất còn kết nối áp dụng bản 2 ở giây 7. Tính từ lúc ra lệnh ở giây 2, mất năm giây. Số lượt sau lệnh là 200 + 150 + 50 + 50 + 50 = 500. Trong mô phỏng, máy mất liên lạc vẫn giữ bản 1. Quyền đã hết hạn nên nó không gọi thêm.</p>
<p>Ngoài đời bạn có thể mất luôn báo cáo từ máy đó. Hãy xem phía nhận có bao nhiêu lượt gọi tới, đối chiếu với danh sách máy đáng lẽ phải báo về. Màn hình im ắng có khi do mất đường theo dõi. Trước khi báo đã ổn, hãy thử thanh toán một lần.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Đường thanh toán đếm riêng số trang và số việc phía sau khung gợi ý. Mã thử gửi mười lượt xem, tắt tính năng rồi chuyển tới một lệnh cũ. Khi chạy thật, đặt đường điều khiển trên giao diện quản trị riêng và xác thực người thao tác.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Bước kiểm phiên bản từ chối lệnh cũ bằng mã 409. Cả hai mươi trang vẫn trả chữ trên nút thanh toán. Số truy vấn giữ nguyên ở mười sau lúc tắt. Nếu dời bước kiểm cờ xuống chỗ vẽ giao diện sau truy vấn, trang trông vẫn đúng mà bộ đếm cứ tăng.</p>
<p>Để thử khi triển khai, gửi một lượt tới từng máy sau khi đổi, đối chiếu phiên bản với số lượt gọi bên dịch vụ gợi ý. Nhớ thử ứng dụng cũ. Bản còn gọi đường riêng có thể cho kết quả khác hẳn.</p>
<h3>Lỗi hay gặp với công tắc chạy tốt</h3>
<p>Đội làm sản phẩm thêm cờ để thử hai giao diện rồi để nguyên sau khi chọn xong. Vài tháng sau có người đổi giá trị mặc định, nhánh cũ từ lâu chẳng ai thử lại bỗng chạy trở lại. Mỗi cờ tạm cần người phụ trách, ngày xem lại và điều kiện gỡ. Khi đã triển khai xong, bạn gỡ nhánh cũ, cấu hình và những phép kiểm chỉ dành cho nhánh ấy.</p>
<p>Công tắc khẩn cấp dùng lâu dài thì cần chăm theo cách khác. Trước mỗi đợt bán lớn, thử cả lúc bật lẫn lúc tắt. Nếu trang dự phòng hỏng sau lần đổi giao diện, bạn muốn biết chuyện ấy trước lúc người duy nhất hiểu mã cũ đi nghỉ.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Bốn mươi máy mỗi giây hỏi một lần thì dịch vụ cấu hình nhận bốn mươi lượt mỗi giây. Mỗi máy có thêm mười worker tự hỏi thì có thể lên tới bốn trăm lượt. Rải thời điểm hỏi, dùng chung bản tại máy khi phù hợp và đo vùng chậm nhất. Cho mọi tiến trình hỏi đúng một nhịp có thể làm lưu lượng dồn cục mỗi giây.</p>
<p>Trước khi mở rộng thay đổi qua nhiều vùng, thử trên nhóm nhỏ rồi so với phần còn lại. Lúc khẩn cấp, đội cần thoả thuận trước công tắc nào được tắt ngay trên toàn hệ thống, công tắc nào phải đổi từng bước. Vùng mất đường nhận cấu hình cần có cách xử lý tại chỗ đã thử qua.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Người có quyền bật cờ toàn hệ thống có thể làm chi phí tăng mạnh hoặc mở lại tính năng đội đã chủ động tắt. Cho người trực quyền dừng việc phụ trong dịch vụ mình quản lý. Nếu rủi ro cao, việc bật lại trên mọi vùng cần người khác duyệt. Dùng tài khoản riêng, cấp quyền hẹp và lưu nhật ký mà người thao tác không sửa được.</p>
<p>Mỗi lần đổi, lưu người thực hiện, giờ, phạm vi, giá trị cũ và mới, lý do cùng số phiên bản. Đối chiếu với thay đổi thực tế của số cuộc gọi. Ghi cả lần bị từ chối nhưng tránh lưu thông tin đăng nhập. Hãy thử xem tài khoản chỉ được xem bảng điều khiển có sửa cờ được không.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Rút hạn xuống hai giây. Máy cuối cùng có dừng sớm hơn không?</p>
<details><summary>Xem kết quả</summary><p>Đổi <code>lease=4</code> thành <code>lease=2</code>. Máy mất liên lạc dừng ở giây 2. Lần có bảo vệ còn 400 lượt sau lệnh, giảm từ 500. Máy cuối còn kết nối vẫn cần tới giây 7.</p></details>
<p><strong>Nâng cao.</strong> Thay máy mất liên lạc bằng một máy có độ trễ chuyển lệnh sáu giây. Giữ nguyên bước gửi bản cũ ở giây 8. Vì sao số lượt tăng dù giờ cả bốn máy đều nhận được bản mới?</p>
<details><summary>Xem cách làm</summary><p>Đổi <code>delays[-1] = None</code> thành <code>delays[-1] = 6</code>. Máy cuối vẫn gia hạn trong lúc chờ. Đúng giây 8, mã ép incoming = 1 nên máy này gọi thêm 50 lượt. Sang giây 9 nó mới nhận bản 2. Lần có bảo vệ im từ giây 9, tổng cộng 500 + 5 × 50 = 750 lượt sau lệnh.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một tính năng phụ, viết tờ hướng dẫn vận hành công tắc. Ghi người phụ trách, mặc định an toàn, bằng chứng đã dừng và điều kiện bật lại. Gợi ý là nhờ người thứ hai chỉ có quyền xem thử làm theo.</p>

<h3>Tự kiểm tra</h3>
<p>1. Máy vẫn giữ bản 1 nhưng đã ngừng gọi. Trong lab, điều gì giải thích được? A. Tiến trình khởi động lại. B. Mọi máy đều đọc bản 2. C. Quyền đã hết hạn.</p>
<details><summary>Đáp án</summary><p>C khớp lần có bảo vệ. B trái với số phiên bản cuối. A không có trong mô hình.</p></details>
<p>2. Sau bản 42, người trực muốn khôi phục thiết lập cũ. Nên dùng bản nào? A. 41. B. 43. C. Dùng lại 42.</p>
<details><summary>Đáp án</summary><p>B ghi rõ thứ tự quyết định. A trông như bản tới muộn. C khiến hai quyết định khác nhau có cùng số.</p></details>
<p>3. Cờ đã tắt mà truy vấn vẫn tới. Nên kiểm tra gì trước? A. Tìm nơi còn gọi. B. Đổi màu nút. C. Xoá nhật ký kiểm toán.</p>
<details><summary>Đáp án</summary><p>A tìm được nơi còn tạo việc. B chỉ đổi cách hiển thị. C làm mất bằng chứng mà tải vẫn vậy.</p></details>
<p>4. Khoảng nào đo thời gian lan lệnh? A. Từ lần phát hành gần nhất. B. Từ lúc máy cuối áp dụng tới khi việc cuối xong. C. Từ lúc gửi tới lúc máy cuối áp dụng.</p>
<details><summary>Đáp án</summary><p>C đo việc chuyển và áp dụng lệnh. B đo phần công việc còn lại. A cho biết lịch phát hành.</p></details>

<h3>Trong buổi phỏng vấn</h3>
<p><strong>“Đội em tắt một tính năng mất bao lâu?”</strong></p>
<p>“Em sẽ lấy số đo lúc diễn tập, ghi riêng lúc máy cuối áp dụng và lúc việc đang chạy kết thúc. Nếu một vùng mất liên lạc, em cần biết nó còn được dùng giá trị cũ bao lâu. Sau đó em kiểm tra số lượt gọi bên dịch vụ nhận.”</p>
<p><strong>“Ai được bật lại?”</strong></p>
<p>“Với gợi ý, khi thanh toán đã ổn em sẽ nhờ người phụ trách dịch vụ duyệt thử trên nhóm nhỏ. Bọn em xem số cuộc gọi tốn sức cùng tỉ lệ thanh toán thành công. Nếu vẫn ổn thì mở tiếp và ghi lại quyết định.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Bài 3.6</a>, bạn mang công tắc ấy vào buổi diễn tập ngày mở đăng ký.</p>
`,
});
