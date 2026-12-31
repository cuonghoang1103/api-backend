import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-4-1-nguon-su-co',
  title: "4.1 — Most outages start with a change: code, config, data and the change log|||4.1 — Phần lớn sự cố bắt đầu từ một thay đổi: mã, cấu hình, dữ liệu và sổ thay đổi",
  description: "Lần theo thay đổi mã, cấu hình, dữ liệu và dịch vụ ngoài. Dựng sổ thay đổi để tìm đúng phạm vi cần kiểm và thử lùi trên cùng dữ liệu.",
  file: 'doi.py',
  output: `
first 6 west errors 194
latest internal timeout-2
check route-7 age 0
check calendar-3 age 4
check build-8 age 6
restore app errors 194
restore vendor errors 0
`,
  real: { file: 'so-doi.mjs', output: `
110 west route7 restore route6 network
100 all v8 restore v7 release
`,
  },
  en: `
<p class="lead">At 09:12 the booking desk starts getting calls from one campus. Students can see the timetable but cannot reserve a room. The engineer who released the new app at nine offers to roll it back. A second engineer asks whether anyone has changed the route to the service that checks student eligibility.</p>
<p>Ten minutes later, the older app is running and the calls are still coming in. By the end of this lesson you will be able to construct a short list of changes that could explain a symptom, check each against the affected users and choose a reversible test before touching the whole fleet.</p>
<h3>What counts as a change?</h3>
<p>A release leaves a recognisable trail. There is a build number, a time and usually a person who pressed a button. A change to a timeout can reach the same machines without changing the build. A new timetable can reach every machine without changing either the code or the timeout. The student sees the effect of all three.</p>
<p>Imagine a clerk who checks a printed list before handing over a key. You can change the clerk's instructions, the time allowed for checking, or the names on the list. If the list is wrong, teaching the clerk yesterday's instructions will leave the same students outside.</p>
<p>A <strong>code change</strong> alters what the program can do. A <strong>configuration change</strong> selects behaviour in a running program. A <strong>data change</strong> alters the facts used to make a decision. In practice the boundary can be blurry. A file of rules may look like data to one team and executable policy to another. Record who can change it and which decisions depend on it.</p>
<p>Which is most dangerous? Ask how far the change can travel, how soon you would notice and whether you can undo the effect. A bad build on one machine might reach a few people. A bulk update to the eligibility table might exclude every student and leave no record of the original values. Even after you restore the table, some students will have missed their deadline.</p>
<h3>Find the first affected request</h3>
<p>Start with a failed booking and one that succeeded around the same time. Compare the campus, operation, build, effective configuration and dependency used. If the same build succeeds elsewhere, keep it on the list. It may have a bug triggered only by the data from one campus.</p>
<pre><code class="language-text">09:00  app v8 reaches both campuses
09:08  west imports the new calendar
09:11  east changes its timeout
09:12  west fails the eligibility check
       east still accepts bookings</code></pre>
<p>The time of the first complaint is an upper bound on when the problem began. Ask for the earliest failed request you can find. Use a common time zone and record clock uncertainty. If two clocks can differ by a minute, a change logged thirty seconds after a failure may still be relevant.</p>
<p>A supplier can change the route behind a stable endpoint. You may only see a new response header, a different error shape or a change in latency. Record observed changes with their source and confidence. A notice from a supplier is evidence of a change. It takes another test to establish whether that change explains your problem.</p>
<h3>The smallest useful change log</h3>
<p>A <strong>change log</strong> is a history of what actually reached the system. A ticket saying “release at nine” is useful for planning. You still need the time at which each group began serving the new version. If deployment stopped halfway, record that too.</p>
<p>For a small team, start with a shared record for each change. Include the time, owner, affected service and group, previous and new identifiers, reason, verification result and a way back. Store links to the evidence. Keep credentials and personal records out of the log.</p>
<p>An example entry might say that the west campus began using route 7 at 09:10, replacing route 6. The network team owns it. A test booking from the west campus failed while one from the east succeeded. The previous route is available for a trial with one test account.</p>
<p>Suppose 400 of 2,000 bookings in the last hour used that route. The scope is 400 ÷ 2,000 = 20% of the observed traffic. If all 400 fail, a global success rate of 80% hides a complete failure for that group. Look at the affected group before deciding that the change had a small effect.</p>
<h3>Replay the same arrivals</h3>
<p>Save the script as <code>doi.py</code> and run it with Python 3. Seed 41 assigns each of 1,000 requests to a campus. Four changes occur during ten simulated seconds. I ran the experiment three times with Python 3.15.2. A different random generator can change the counts. The model deliberately makes the supplier route fail for western requests from second six onwards. The two restoration trials reuse the same requests.</p>
<!-- lab -->
<p>The first failure coincides with route 7. The last internal change was a timeout in the east, so it falls outside the affected scope. The calendar change remains a candidate even though it is four seconds older. The code change is older still and affected both sites.</p>
<p>Restoring the app leaves all 194 failures in place. Restoring the route removes them in this model. The model knows the answer because we wrote its failure rule. In a real investigation you would look for a successful test through the old route while keeping the account and input fixed. Repeat it with a second account before widening the change.</p>
<p>The simulator counts failures over the entire replay. It does not predict how many customers you can recover after a live rollback. Some will already have left. Record the first good booking after the fix and check for operations that need reconciliation.</p>
<h3>Putting it into a real system</h3>
<p>Save this example as <code>so-doi.mjs</code>. Node 22 or later can run it without packages. It creates a temporary directory, appends one JSON record per line and removes the directory at the end. The timestamps are seconds on a test clock. I ran the script three times with the same result.</p>
<!-- real -->
<p>The append happens when the change is observed. The reader selects events affecting the west by second 113, then prints the most recent first. The entry gives the person on duty a candidate to check and a previous value to look up. It cannot tell whether that value still works.</p>
<p>Try putting the east event in the west. It should now appear first. In production, keep an append-only history outside the machine being replaced. Have the deployment tool write the effective version, and make the service report what it actually loaded. Compare the two records after a failed rollout.</p>
<h3>Common mistakes</h3>
<p>The team records only successful releases because the others were rolled back. A partial release can change data before it fails. If the entry disappears, the next engineer may spend an hour looking for an explanation. Keep attempts, partial results and reversals in the history.</p>
<p>Another team puts every change in one batch to save time. A new build, a fresh cache policy and a data import all start together. Even a successful rollback may give you no clue which change caused the fault. Separate them when you can and record dependencies when you cannot.</p>
<h3>When the fleet grows tenfold</h3>
<p>Across ten regions, a single time stamp for a rollout can be misleading. Record the interval during which each region ran a particular version. Join that history to the region and version on the failed request. Keep a summary for the duty engineer and enough detail to trace an individual machine.</p>
<h3>Abuse and defence</h3>
<p>An operator with permission to change settings and erase the history can conceal an unauthorised change. Give the service permission to append and give investigators read access. Keep the history under separate administration. Check for a gap by comparing the active version with the last recorded one.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What fraction of the simulated requests failed? How many would a code rollback have saved?</p>
<details><summary>See the calculation</summary><p>Divide 194 by 1,000 and multiply by 100. The result is 19.4%. The code rollback leaves 194 failures, so it saves none in this replay.</p></details>
<p><strong>Advanced.</strong> Make the supplier change affect the east instead. Predict which candidates would remain if the symptom moves with it.</p>
<details><summary>One solution</summary><p>Change the last event's region to east and the condition in observe to region == "east". My run found 206 failures. The list now includes route-7, timeout-2 and build-8. The calendar is outside the affected area. The two restoration trials still distinguish the route from the app.</p></details>
<p><strong>LabFlow.</strong> Make a change log for a booking release, an import and an external dependency. Give a colleague a failed request and ask them to find the previous value and the owner without asking you.</p>
<h3>Check your understanding</h3>
<p>1. A deployment stops halfway. What belongs in the log? A. The plan alone. B. Actual coverage. C. Only the final version.</p>
<details><summary>Answer</summary><p>B describes what reached users. A gives intended coverage. C hides the interval during which versions differed.</p></details>
<p>2. One campus fails after a shared release. What should you compare first? A. Requests from both campuses. B. The total number of commits. C. The size of the build.</p>
<details><summary>Answer</summary><p>A can reveal different inputs or dependencies. B and C say little about why the campuses behave differently.</p></details>
<p>3. What proves the old route is worth trying? A. A recent commit. B. A supplier notice alone. C. A controlled test with the same input.</p>
<details><summary>Answer</summary><p>C compares outcomes under a specific change. A and B provide leads without establishing the effect.</p></details>
<p>4. A bulk import overwrites eligibility. What does rolling back code restore? A. The previous program. B. All overwritten rows. C. Missed registration deadlines.</p>
<details><summary>Answer</summary><p>A follows from deploying the earlier build. B needs recoverable data. C requires a separate business decision.</p></details>
<h3>At an interview</h3>
<p><strong>“The last deploy was five minutes ago. Would you roll it back?”</strong></p>
<p>“I'd check which machines received it and whether failures follow those machines. If the old build can still read the data and a small trial helps, I'd widen the rollback. I'd keep checking for other changes while that happens.”</p>
<p><strong>“How do you keep a useful history with a small team?”</strong></p>
<p>“I'd start with the deployment tool writing one record automatically. Then I'd add imports and configuration changes. I'd ask the next person on duty to find the last change for one campus and see what information they still need.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>, you'll replace a running process while a student is still waiting for its reply.</p>
`,
  vi: `
<p class="lead">Chín giờ mười hai, quầy đăng ký bắt đầu nhận điện thoại từ một cơ sở. Sinh viên xem được lịch nhưng đặt phòng thì lỗi. Bạn vừa phát hành bản mới lúc chín giờ đề nghị lùi ngay. Một người khác hỏi có ai vừa đổi đường gọi sang dịch vụ kiểm tra điều kiện đăng ký không.</p>
<p>Mười phút sau, bản cũ đã chạy mà điện thoại vẫn reo. Học xong bài này, bạn sẽ biết cách lập danh sách những thay đổi có thể giải thích hiện tượng, kiểm tra xem chúng tác động tới ai và chọn một phép thử có thể đảo ngược trước khi đụng tới cả hệ thống.</p>
<h3>Thế nào là một thay đổi?</h3>
<p>Phát hành bản mới thường để lại dấu vết dễ tìm. Có mã bản dựng, có giờ, thường có cả người bấm nút. Đổi thời gian chờ có thể tác động tới cùng những máy ấy mà mã bản dựng vẫn nguyên. Nạp lịch học mới thì cả mã lẫn thời gian chờ đều có thể đứng yên. Sinh viên chịu ảnh hưởng của cả ba.</p>
<p>Hình dung nhân viên nhìn danh sách in sẵn trước khi giao chìa khoá. Bạn có thể đổi cách hướng dẫn nhân viên, đổi thời gian cho phép kiểm tra hoặc đổi tên trong danh sách. Nếu danh sách sai, nhắc lại hướng dẫn hôm qua thì những bạn ấy vẫn đứng ngoài.</p>
<p><strong>Thay đổi mã</strong> (code change) đổi điều chương trình có thể làm. <strong>Thay đổi cấu hình</strong> (configuration change) chọn cách chương trình đang chạy hành xử. <strong>Thay đổi dữ liệu</strong> (data change) đổi căn cứ để ra quyết định. Ngoài đời, ranh giới có lúc khó phân biệt. Tệp quy tắc là dữ liệu với đội này, sang đội khác lại là chính sách có thể thực thi. Bạn ghi xem ai được đổi và quyết định nào phụ thuộc vào nó.</p>
<p>Loại nào nguy hiểm nhất? Hãy hỏi thay đổi lan tới đâu, bao lâu mới thấy hậu quả và có đảo ngược được không. Bản lỗi trên một máy có thể chỉ ảnh hưởng vài người. Cập nhật hàng loạt bảng điều kiện đăng ký có thể loại hết sinh viên mà chẳng còn dấu vết giá trị ban đầu. Dù khôi phục được bảng, có người đã quá hạn đăng ký.</p>
<h3>Tìm yêu cầu đầu tiên gặp lỗi</h3>
<p>Lấy một lượt đặt thất bại và một lượt thành công gần cùng giờ. So cơ sở, thao tác, bản dựng, cấu hình thực tế và dịch vụ phía sau. Cùng bản dựng chạy tốt ở nơi khác thì vẫn giữ nó trong danh sách cần xem. Có khi lỗi chỉ xuất hiện với dữ liệu của một cơ sở.</p>
<pre><code class="language-text">09:00  bản v8 tới cả hai cơ sở
09:08  phía tây nhập lịch mới
09:11  phía đông đổi thời gian chờ
09:12  phía tây không kiểm được điều kiện
       phía đông vẫn đặt được phòng</code></pre>
<p>Lúc có người báo lỗi thì sự cố có thể đã xảy ra từ trước. Hãy tìm lượt thất bại sớm nhất còn dấu vết. Quy giờ về cùng múi giờ và ghi độ lệch đồng hồ có thể có. Nếu hai đồng hồ lệch tới một phút, thay đổi ghi sau lỗi ba mươi giây vẫn đáng xem.</p>
<p>Nhà cung cấp có thể đổi đường đi phía sau một địa chỉ quen thuộc. Bạn chỉ thấy thêm một trường trong phản hồi, kiểu lỗi khác hoặc độ trễ tăng. Ghi điều quan sát được, lấy từ đâu và chắc tới mức nào. Thông báo của nhà cung cấp cho biết có thay đổi. Muốn biết nó có gây ra lỗi của mình không, bạn cần thử thêm.</p>
<h3>Cuốn sổ đủ dùng cho đội nhỏ</h3>
<p><strong>Sổ thay đổi</strong> (change log) ghi những gì đã tới hệ thống. Phiếu công việc ghi “phát hành lúc chín giờ” giúp bạn lên lịch. Bạn còn cần giờ từng nhóm máy bắt đầu phục vụ bằng bản mới. Dừng nửa chừng thì ghi cả chuyện ấy.</p>
<p>Đội nhỏ có thể bắt đầu bằng một nơi ghi chung. Mỗi lần đổi, ghi giờ, người phụ trách, dịch vụ và nhóm bị ảnh hưởng, mã cũ và mới, lý do, kết quả kiểm tra cùng cách quay về. Đính kèm đường dẫn tới bằng chứng. Tránh đưa thông tin đăng nhập và hồ sơ cá nhân vào sổ.</p>
<p>Chẳng hạn, cơ sở phía tây bắt đầu dùng đường số 7 lúc 09:10, thay đường số 6. Đội mạng phụ trách. Một lượt đặt thử phía tây thất bại, phía đông thành công. Có thể cho một tài khoản thử đi qua đường cũ.</p>
<p>Giả sử trong giờ vừa qua có 400 trên 2.000 lượt đặt đi đường ấy. Phạm vi là 400 ÷ 2.000 = 20% lưu lượng quan sát được. Nếu cả 400 lượt đều lỗi thì tỉ lệ thành công chung 80% che mất chuyện cả nhóm ấy chẳng đặt được lần nào. Xem riêng nhóm chịu ảnh hưởng trước khi kết luận tác động nhỏ.</p>
<h3>Phát lại cùng một đợt truy cập</h3>
<p>Lưu mã thành <code>doi.py</code>, chạy bằng Python 3. Hạt giống 41 chia 1.000 yêu cầu cho hai cơ sở. Trong mười giây mô phỏng có bốn thay đổi. Mình chạy ba lần trên Python 3.15.2. Nếu bộ sinh số ngẫu nhiên khác, số đếm có thể đổi. Mình đặt trước luật khiến đường của nhà cung cấp lỗi với yêu cầu phía tây từ giây 6. Hai lần thử lùi dùng lại đúng các lượt ấy.</p>
<!-- lab -->
<p>Lỗi đầu tiên trùng lúc tìm thấy đường số 7. Thay đổi nội bộ gần nhất là thời gian chờ phía đông, ngoài phạm vi đang lỗi. Lịch mới vẫn đáng kiểm dù đã nhập trước đó bốn giây. Bản mã cũ hơn nữa và có mặt ở cả hai cơ sở.</p>
<p>Lùi ứng dụng vẫn còn đủ 194 lỗi. Lùi đường đi thì hết lỗi trong mô hình này. Ta biết đáp án vì chính ta viết luật gây lỗi. Khi điều tra thật, hãy giữ nguyên tài khoản và dữ liệu đầu vào rồi thử qua đường cũ. Làm lại với tài khoản thứ hai trước khi mở rộng.</p>
<p>Mô phỏng đếm lỗi trong cả lượt phát lại. Ngoài đời, có người đã bỏ đi trước lúc bạn lùi bản. Ghi giờ có lượt đặt tốt đầu tiên sau khi sửa và kiểm tra những thao tác cần đối soát.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lưu ví dụ thành <code>so-doi.mjs</code>. Node 22 trở lên chạy được mà không cần cài gói. Mã tạo thư mục tạm, ghi mỗi dòng một bản ghi JSON rồi dọn thư mục cuối buổi. Thời gian tính bằng giây trên đồng hồ thử. Mình chạy ba lần đều ra như sau.</p>
<!-- real -->
<p>Mỗi lần thấy thay đổi, chương trình ghi thêm một dòng. Phần đọc chọn các sự kiện tác động tới phía tây tính đến giây 113, rồi in sự kiện gần nhất trước. Người trực có ngay đầu mối cần kiểm tra và giá trị cũ để tra lại. Giá trị ấy còn dùng được hay không thì phải thử.</p>
<p>Bạn đổi sự kiện phía đông sang phía tây, nó sẽ lên đầu. Khi vận hành, lưu lịch sử chỉ cho ghi thêm ở ngoài máy sắp thay. Để công cụ phát hành ghi bản có hiệu lực, còn dịch vụ báo bản nó thực sự nạp. Sau lần triển khai lỗi, đối chiếu hai phía.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chỉ ghi lần phát hành thành công vì những lần khác đã lùi. Bản mới chạy một phần vẫn có thể ghi dữ liệu trước khi hỏng. Nếu mất dòng ấy, người trực sau có thể tìm cả giờ mới ra. Hãy giữ cả lần thử, kết quả từng phần và lần lùi.</p>
<p>Đội khác gộp mọi thay đổi để tiết kiệm thời gian. Bản mới, chính sách bộ đệm và đợt nhập dữ liệu cùng bắt đầu. Lùi thành công rồi vẫn khó biết chỗ nào gây lỗi. Tách được thì tách, nếu phải đi cùng nhau thì ghi rõ quan hệ phụ thuộc.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với mười vùng, một mốc giờ cho cả đợt phát hành dễ gây hiểu nhầm. Ghi khoảng thời gian từng vùng chạy từng bản. Ghép lịch sử ấy với vùng và phiên bản trên yêu cầu lỗi. Người trực cần thấy bản tóm tắt trước, rồi mới lần tới máy cụ thể khi cần.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Người vừa được sửa cấu hình vừa được xoá lịch sử có thể che giấu thay đổi trái phép. Cấp cho dịch vụ quyền ghi thêm, cho người điều tra quyền đọc. Giao nơi lưu sổ cho bên quản trị riêng. So bản đang chạy với dòng cuối để tìm khoảng trống.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Bao nhiêu phần trăm yêu cầu lỗi? Lùi mã cứu được mấy lượt?</p>
<details><summary>Xem cách tính</summary><p>Lấy 194 chia 1.000 rồi nhân 100, được 19,4%. Lùi mã vẫn còn 194 lỗi, vậy trong lần phát lại này không cứu được lượt nào.</p></details>
<p><strong>Nâng cao.</strong> Chuyển thay đổi của nhà cung cấp sang phía đông. Nếu lỗi đi theo, danh sách cần xem còn gì?</p>
<details><summary>Xem một cách làm</summary><p>Đổi vùng của sự kiện cuối thành east và điều kiện trong observe thành region == "east". Mình chạy thấy 206 lỗi. Danh sách có route-7, timeout-2 và build-8. Lịch học nằm ngoài phạm vi. Hai lần lùi vẫn giúp phân biệt đường gọi với ứng dụng.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lập sổ cho một lần phát hành, một đợt nhập dữ liệu và một dịch vụ ngoài. Đưa đồng nghiệp mã yêu cầu lỗi, nhờ họ tìm người phụ trách và giá trị cũ mà không hỏi bạn.</p>
<h3>Tự kiểm tra</h3>
<p>1. Phát hành dừng nửa chừng. Ghi gì? A. Chỉ kế hoạch. B. Phạm vi thực tế. C. Chỉ bản cuối.</p>
<details><summary>Đáp án</summary><p>B cho biết người dùng đã gặp gì. A là dự kiến. C che mất khoảng thời gian có nhiều bản cùng chạy.</p></details>
<p>2. Một cơ sở lỗi sau lần phát hành chung. So gì trước? A. Yêu cầu hai cơ sở. B. Tổng số commit. C. Kích thước bản dựng.</p>
<details><summary>Đáp án</summary><p>A giúp thấy khác biệt về dữ liệu và dịch vụ phụ thuộc. B và C khó giải thích vì sao hai nơi khác nhau.</p></details>
<p>3. Điều gì cho thấy đường cũ đáng thử tiếp? A. Commit mới. B. Chỉ có thông báo của hãng. C. Thử có kiểm soát với cùng đầu vào.</p>
<details><summary>Đáp án</summary><p>C so được kết quả khi chỉ đổi một yếu tố. A và B mới cho đầu mối.</p></details>
<p>4. Nhập dữ liệu ghi đè điều kiện đăng ký. Lùi mã khôi phục gì? A. Chương trình cũ. B. Mọi dòng đã ghi đè. C. Hạn đăng ký đã lỡ.</p>
<details><summary>Đáp án</summary><p>A là kết quả của việc chạy lại bản cũ. B cần dữ liệu phục hồi được. C cần quyết định riêng của phòng đào tạo.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Vừa phát hành năm phút trước, em có lùi ngay không?”</strong></p>
<p>“Em xem máy nào nhận bản mới và lỗi có đi theo các máy ấy không. Nếu bản cũ vẫn đọc được dữ liệu và thử lùi trên nhóm nhỏ có tác dụng, em sẽ mở rộng. Trong lúc đó em vẫn kiểm tra các thay đổi khác.”</p>
<p><strong>“Đội ít người thì duy trì sổ thế nào?”</strong></p>
<p>“Em cho công cụ phát hành tự ghi trước, rồi bổ sung nhập dữ liệu và cấu hình. Em nhờ bạn trực sau tìm thay đổi gần nhất của một cơ sở, xem bạn ấy còn thiếu thông tin gì.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>, bạn sẽ thay tiến trình đang phục vụ khi sinh viên vẫn còn đợi trả lời.</p>
`,
});
