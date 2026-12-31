import { bai, code } from './s03-bai.mjs';

const example = `
export function checkContent(pattern, reader) {
  const count = reader.inputNames.length;
  if (pattern.length !== count) throw Error('arity mismatch');
  if (reader.inputNames.some((name, i) => name !== pattern[i].name)) {
    throw Error('field mismatch');
  }
  return pattern;
}
`;

export default bai({
  title: "12.2 — CrowdStrike, July 2024: one content file, millions of Windows machines and staged rollout for data|||12.2 — CrowdStrike, 07/2024: một tệp nội dung, hàng triệu máy Windows và phát hành từng bước cho cả dữ liệu",
  slug: "vhl-12-2-crowdstrike-2024",
  description: "Đọc báo cáo CrowdStrike và thử cách kiểm số trường, kiểm biên, phát hành nội dung từng đợt.",
  file: "crowdstrike-2024.py",
  output: `
validator True True
delivered 100 errors 0
delivered 100 errors 100
delivered 5 errors 5
rejected before delivery
`,
  real: { en: code('javascript', example), vi: code('javascript', example) },
  en: `
<p class="lead">A team publishes a new set of rules for its desktop application. The release dashboard lists no changed executables, so the rules go straight to every installation. A few minutes later the help desk finds that the program cannot start far enough to download the corrected rules. The fastest way to ship the change has left the team with a very slow repair.</p>
<p>You will compare a validator's idea of a valid file with the reader's actual inputs. You will also test how many installations receive a faulty update when delivery is staged and decide what evidence should permit the next batch.</p>
<h3>Two reports describe different parts of the failure</h3>
<p>The <a href="https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/">preliminary CrowdStrike report</a> gives the release window on July 19, 2024. The company published a Rapid Response Content update at 04:09 UTC and reverted the defect at 05:27 UTC. The affected scope included Windows hosts running sensor version 7.11 or later that were online during that window and received the update.</p>
<p>From 04:09 to 05:09 is one hour. Another eighteen minutes takes us to 05:27, so the window lasted 78 minutes. That is the time between release and reversion. It cannot tell you how long any individual machine remained unavailable.</p>
<p><a href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/">Microsoft estimated</a> that roughly 8.5 million Windows devices were affected. Treat this as an estimate of affected devices. It gives us neither a count of machines that needed manual repair nor the duration of each repair.</p>
<h3>What a content update can do</h3>
<p>The Falcon sensor has capabilities built into its code. A template type defines the fields a particular capability can use. An instance of the template supplies conditions for a particular rule. A content update can therefore change what the installed reader does without replacing the executable.</p>
<pre><code class="language-text">template type → instance → validator → channel file
                                           ↓
runtime fields → sensor interpreter → match decision</code></pre>
<p>The preliminary report describes two new instances of an interprocess communication template, or IPC template. A problem in the validator let one problematic instance through. The interpreter loaded the content from Channel File 291 and read outside the bounds of the available input. The resulting exception led to a Windows crash.</p>
<p>The <a href="https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf">root cause analysis dated August 6, 2024</a> explains why a mismatch could remain hidden. The IPC template type declared 21 inputs, while the sensor code supplied 20. Earlier content used a wildcard in the last position. That condition could match without examining the missing value.</p>
<p>On July 19 a condition required an actual comparison at position 21. The reader attempted to fetch a value beyond the end of its array. The distinction between accepting a wildcard and looking up a value explains how earlier updates could work despite the mismatch.</p>
<p>CrowdStrike subsequently added a check on the number of inputs at compile time, a bounds check at runtime and a staged release process for content. These controls act at different points. One identifies incompatible code, one protects a running reader and one limits the number of machines receiving a change.</p>
<h3>Test the boundary with a harmless list</h3>
<p>Our exercise uses strings about rooms and Python's checked list access. It models the shape of the mismatch. It cannot access memory outside the list or crash the operating system. Each simulated installation gets the same twenty values.</p>
<p>The validator only counts entries in the rule. The reader walks the entries in order. A star means any value is acceptable. Python evaluates the condition from left to right and skips the lookup for a star. When the last rule asks for a specific value, the list lookup raises IndexError.</p>
<p>The driver catches that exception and counts it as one affected installation. It tries an old pattern, then a new pattern delivered all at once. The third run begins with five installations and stops at the first batch with errors. Finally a guard compares the rule with the actual input count before delivery.</p>
<p>Run with Python 3. Ctrl+C stops the exercise. A STOP file in the working folder also cancels delivery at the next batch boundary. Everything is in memory and the program leaves no worker behind.</p>
<p>Save this as <code>crowdstrike-2024.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>Both patterns pass the original validator. The old one gives zero errors across a hundred deliveries. A single wave of the new content produces a hundred errors. The staged version stops after five, leaving 95 installations untouched. The last check refuses the mismatch before any delivery.</p>
<p>The batch sizes are invented. The model assumes every installation would encounter the same comparison. On a mixed fleet, a first batch that never exercises the relevant input could pass despite a defect. Test a real match in each supported reader generation.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This example reads the names in the order that the installed reader expects them. The first check compares counts. The second rejects a pair of fields that exchange positions even when the counts agree. Return the candidate only after both checks pass.</p>
<p>In a test, remove the final field and expect an arity error. Restore it and swap two distinct names. Expect a field error. Then feed a valid candidate to the actual reader with a fixture that reaches the last condition and verify the expected result.</p>
<p>Keep the previous accepted rules available locally. A server-side reversion helps future downloads. A machine that fails before its updater starts may need an independent recovery procedure, including guided work on individual devices. That is a planning inference, not a claim about every affected machine.</p>
<h3>What evidence should unlock the next batch?</h3>
<p>For a package delivered to a hundred test devices, imagine a group of five reports four healthy starts. The fifth never reports. A dashboard counting only replies shows four out of four healthy. Count delivered packages as well and you see one missing report out of five.</p>
<p>Hold the rollout until you know whether the missing device started. Check the age of its last heartbeat and whether the service processed a representative rule. The <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">canary lesson</a> explains how to interpret a small sample.</p>
<h3>Common mistakes</h3>
<p>A team tests a wildcard in every field because it wants to exercise all inputs. That path can skip the very reads that need testing. Include a case that requires a comparison on the final position.</p>
<p>Another team treats the publishing service's success as proof that the update worked. Delivery may finish before the first startup failure. Require evidence from the recipient after activation.</p>
<h3>When volume grows tenfold</h3>
<p>Divide the fleet by reader version and environment. Choose a small group covering each combination and stop automatically if reports go missing. Track how long it takes to revoke a release and how many recipients can still receive an old queued package.</p>
<h3>Abuse and defence</h3>
<p>Treat the content publisher as a privileged role. Require approval, authenticate the package and record its version. Verify that an unsigned candidate and a signed but incompatible candidate both fail before activation.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many installations avoid the faulty pattern when the first batch has five members?</p>
<details><summary>Check the subtraction</summary><p>Take five away from a hundred. The other 95 never receive that pattern during the staged run.</p></details>
<p><strong>Advanced.</strong> Replace the final rule with a star but keep the guard. What changes?</p>
<details><summary>Follow both paths</summary><p>The unguarded run has zero errors because it skips the lookup. The guard still rejects the candidate because there are 21 rules and only 20 inputs.</p></details>
<p><strong>LabFlow.</strong> Pick a rule file read during startup. Write a compatibility test, a first group and a condition that prevents the next group from receiving it.</p>
<h3>Check your understanding</h3>
<p>Which change exposed the hidden mismatch? A. A shorter filename. B. A comparison at position 21. C. A new clock.</p>
<details><summary>Answer</summary><p>B needed a missing input. A does not affect the number of fields and C is unrelated to matching.</p></details>
<p>Which result proves a batch is ready? A. Delivery alone. B. A successful upload. C. Expected behaviour after activation.</p>
<details><summary>Answer</summary><p>C checks the recipient. A confirms transport and B confirms arrival at the publishing service.</p></details>
<p>What does the guard compare? A. Rules and supplied inputs. B. Devices and users. C. Release and repair times.</p>
<details><summary>Answer</summary><p>A concerns the reader contract. B measures exposure and C measures elapsed time.</p></details>
<p>What does the 78-minute interval measure? A. Repair time for every host. B. Time between release and reversion. C. Time to boot.</p>
<details><summary>Answer</summary><p>B follows from the UTC timestamps. A varies by host and C is a different measurement.</p></details>
<h3>At an interview</h3>
<p><strong>“Why release data in stages?”</strong></p>
<p>I'd look at what the reader does with it. If a rule affects startup or access, a bad file can interrupt the service. I'd want a small first group and evidence that the new behaviour actually ran.</p>
<p><strong>“How do you test a reader boundary?”</strong></p>
<p>I'd test the smallest and largest supported inputs and a candidate beyond the limit. I'd include a condition that needs the final field, then verify that an invalid candidate leaves the previous rules active.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Next lesson</a> looks at a size limit and a race between two automated writers.</p>
<h3>Where would LabFlow intervene?</h3>
<table><tr><th>Point</th><th>Control</th><th>Evidence</th></tr>
<tr><td>Build</td><td>Compare rule and reader inputs</td><td>A mismatched count fails</td></tr>
<tr><td>Activation</td><td>Keep a valid local copy</td><td>The reader survives rejection</td></tr>
<tr><td>Delivery</td><td>Wait for healthy starts</td><td>Missing reports halt the next batch</td></tr></table>
`,
  vi: `
<p class="lead">Đội mình phát hành bộ quy tắc mới cho ứng dụng trên máy tính. Bảng phát hành báo không có tệp chương trình nào đổi nên cả đội đẩy quy tắc tới mọi máy. Ít phút sau, bộ phận hỗ trợ phát hiện ứng dụng khởi động chưa tới bước tải bản sửa. Đẩy đi rất nhanh mà giờ phải tìm cách sửa từng máy.</p>
<p>Bạn sẽ so điều bộ kiểm cho là hợp lệ với dữ liệu bộ đọc thực sự nhận được. Sau đó mình đo có bao nhiêu máy nhận bản lỗi khi phát hành từng đợt và chọn bằng chứng cần có trước khi mở đợt tiếp theo.</p>
<h3>Hai báo cáo giúp mình hiểu hai phần của sự cố</h3>
<p>Theo <a href="https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/">báo cáo sơ bộ của CrowdStrike</a>, ngày 19/07/2024 hãng phát hành bản cập nhật nội dung phản ứng nhanh (Rapid Response Content) lúc 04:09 UTC và hoàn tác phần lỗi lúc 05:27 UTC. Phạm vi ảnh hưởng gồm máy Windows dùng cảm biến từ phiên bản 7.11 trở lên, có kết nối trong khoảng ấy và nhận bản cập nhật.</p>
<p>Từ 04:09 tới 05:09 là một giờ. Thêm 18 phút nữa tới 05:27, vậy cửa sổ phát hành kéo dài 78 phút. Đó là thời gian giữa hai thao tác của hãng. Từ số này mình chưa biết từng máy mất bao lâu mới dùng lại được.</p>
<p><a href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/">Microsoft ước tính</a> khoảng 8,5 triệu thiết bị Windows chịu ảnh hưởng. Đọc con số ấy như một ước tính về phạm vi sự cố. Nó chưa cho biết bao nhiêu máy phải sửa bằng tay hay mỗi máy mất bao lâu.</p>
<h3>Một tệp nội dung có thể làm gì?</h3>
<p>Cảm biến Falcon có các khả năng được viết sẵn trong mã. Loại mẫu (template type) khai những trường mà một khả năng có thể dùng. Một bản cụ thể của mẫu (template instance) đưa vào điều kiện cho từng quy tắc. Như vậy, cập nhật nội dung có thể đổi cách bộ đọc đang cài trên máy làm việc mà không cần thay chương trình.</p>
<pre><code class="language-text">Loại mẫu → bản cụ thể → bộ kiểm → tệp nội dung
                                      ↓
Trường lúc chạy → bộ diễn giải → quyết định có khớp</code></pre>
<p>Báo cáo sơ bộ kể có hai bản mới của mẫu giao tiếp giữa các tiến trình (IPC). Bộ kiểm có lỗi nên một bản chứa dữ liệu gây trục trặc vẫn qua. Bộ diễn giải nạp nội dung từ Channel File 291 rồi đọc quá giới hạn đầu vào. Ngoại lệ phát sinh khiến Windows sập.</p>
<p><a href="https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf">Báo cáo nguyên nhân ngày 06/08/2024</a> giải thích vì sao chỗ lệch ấy có thể ẩn lâu. Loại mẫu IPC khai 21 trường đầu vào, trong khi mã cảm biến chỉ đưa 20. Những tệp trước dùng ký tự đại diện ở vị trí cuối. Điều kiện ấy có thể khớp mà chẳng cần đọc giá trị đang thiếu.</p>
<p>Ngày 19/07, một điều kiện cần so sánh thật ở vị trí thứ 21. Bộ đọc tìm giá trị bên ngoài mảng. Hiểu sự khác biệt giữa chấp nhận mọi giá trị và lấy một giá trị ra so, bạn sẽ thấy vì sao các lần trước vẫn chạy được.</p>
<p>Sau đó CrowdStrike bổ sung kiểm số trường lúc biên dịch, kiểm giới hạn lúc chạy và phát hành nội dung từng đợt. Mỗi cách chặn ở một nơi. Cách đầu bắt chỗ lệch trong mã, cách thứ hai bảo vệ bộ đọc đang chạy, cách cuối giới hạn số máy nhận thay đổi.</p>
<h3>Thử chỗ lệch bằng một danh sách đơn giản</h3>
<p>Mình dùng chuỗi về phòng học và phép truy cập danh sách có kiểm biên của Python. Lab chỉ minh hoạ chỗ lệch về số trường. Chương trình không đọc được bộ nhớ bên ngoài danh sách hay làm sập hệ điều hành. Mỗi máy giả nhận cùng 20 giá trị.</p>
<p>Bộ kiểm chỉ đếm số mục trong quy tắc. Bộ đọc đi lần lượt qua từng mục. Dấu sao nghĩa là chấp nhận mọi giá trị. Python xét điều kiện từ trái sang phải, gặp dấu sao thì bỏ qua phép lấy giá trị. Khi quy tắc cuối đòi một giá trị cụ thể, phép truy cập danh sách báo IndexError.</p>
<p>Chương trình bắt ngoại lệ và đếm một máy bị ảnh hưởng. Đầu tiên mình thử mẫu cũ rồi gửi mẫu mới cho cả nhóm một lần. Lượt thứ ba bắt đầu với năm máy, dừng ngay sau đợt đầu có lỗi. Cuối cùng mình so số mục trong quy tắc với số đầu vào thực tế trước khi gửi.</p>
<p>Dùng Python 3. Nhấn Ctrl+C để dừng hoặc đặt tệp STOP trong thư mục chạy để ngắt trước đợt tiếp theo. Mọi thứ nằm trong bộ nhớ, chương trình kết thúc không để lại tiến trình nào.</p>
<p>Lưu mã vào <code>crowdstrike-2024.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Cả hai mẫu đều qua bộ kiểm ban đầu. Mẫu cũ tới một trăm máy mà không lỗi. Gửi mẫu mới một lần thì cả trăm máy lỗi. Chia đợt giúp dừng sau năm máy, còn 95 máy chưa nhận. Phép kiểm cuối từ chối bản lệch ngay trước lúc gửi.</p>
<p>Số máy từng đợt do mình đặt. Mô hình giả định máy nào cũng gặp phép so ấy. Với nhiều loại máy, nếu nhóm đầu chưa bao giờ đi tới điều kiện liên quan thì vẫn có thể qua dù còn lỗi. Hãy thử một trường hợp cần so thật trên từng thế hệ bộ đọc đang hỗ trợ.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Ví dụ này lấy tên các trường theo thứ tự mà bộ đọc đang cài mong đợi. Phép kiểm đầu so số lượng. Phép thứ hai bắt trường hợp hai trường đổi chỗ dù số lượng vẫn đúng. Chỉ khi qua cả hai thì hàm mới trả về bản ứng viên.</p>
<p>Trong môi trường thử, bỏ trường cuối rồi kiểm xem có lỗi sai số lượng không. Thêm lại trường ấy và đổi chỗ hai tên khác nhau. Lần này cần thấy lỗi sai trường. Sau đó cho bộ đọc thật chạy với dữ liệu đi tới điều kiện cuối và kiểm kết quả mong đợi.</p>
<p>Giữ bộ quy tắc đã được chấp nhận trước đó trên máy. Hoàn tác trên máy chủ giúp những lượt tải sau. Nếu máy gặp lỗi trước khi chương trình cập nhật kịp chạy, mình có thể cần một đường phục hồi độc lập, gồm cả hướng dẫn sửa từng máy. Đây là suy luận để lập kế hoạch, không phải mô tả mọi máy bị ảnh hưởng.</p>
<h3>Cần thấy gì mới mở đợt kế?</h3>
<p>Giả sử mình muốn gửi một gói tới một trăm máy thử. Trong nhóm năm máy đầu, bốn máy báo khởi động tốt. Máy thứ năm im lặng. Nếu chỉ đếm câu trả lời thì bảng điều khiển hiện bốn trên bốn đều khoẻ. Đếm cả số gói đã giao, bạn sẽ thấy thiếu một báo cáo trong năm.</p>
<p>Giữ đợt sau lại tới khi biết máy im lặng có khởi động được không. Xem tín hiệu sống cuối cách đây bao lâu và dịch vụ đã xử lý một quy tắc đại diện chưa. Bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">phát hành canary</a> đã nói kỹ cách đọc mẫu nhỏ.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội dùng dấu sao ở mọi trường vì muốn kiểm đủ các đầu vào. Đường chạy ấy có thể bỏ qua đúng phép đọc cần kiểm. Thêm một trường hợp buộc bộ đọc so giá trị ở vị trí cuối.</p>
<p>Có đội thấy máy chủ phát hành báo thành công là nghĩ bản mới chạy tốt. Giao xong có thể còn trước cả lúc máy đầu tiên khởi động lỗi. Hãy đợi bằng chứng từ bên nhận sau khi kích hoạt.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Chia máy theo phiên bản bộ đọc và môi trường. Chọn nhóm nhỏ có đủ từng tổ hợp rồi tự dừng khi thiếu báo cáo. Đo thời gian thu hồi bản phát hành và số máy vẫn có thể nhận gói cũ đang nằm trong hàng đợi.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Quyền phát hành nội dung cần được quản lý chặt. Yêu cầu duyệt, xác thực gói và lưu phiên bản. Kiểm cả gói không có chữ ký lẫn gói ký đúng nhưng không tương thích đều bị chặn trước khi kích hoạt.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Đợt đầu có năm máy thì bao nhiêu máy tránh được mẫu lỗi?</p>
<details><summary>Xem cách tính</summary><p>Lấy một trăm trừ năm, còn 95 máy chưa nhận mẫu ấy trong lần chia đợt.</p></details>
<p><strong>Nâng cao.</strong> Đổi quy tắc cuối về dấu sao rồi giữ phép kiểm bổ sung. Kết quả đổi thế nào?</p>
<details><summary>Xem đường chạy</summary><p>Lần không có chốt kiểm cho ra không lỗi vì bỏ qua phép lấy giá trị. Chốt kiểm vẫn từ chối vì có 21 quy tắc trong khi chỉ có 20 đầu vào.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn tệp quy tắc được đọc khi khởi động. Viết phép kiểm tương thích, chọn nhóm đầu và điều kiện giữ lại đợt sau.</p>
<h3>Tự kiểm tra</h3>
<p>Thay đổi nào làm lộ chỗ lệch? A. Tên tệp ngắn hơn. B. So giá trị ở vị trí 21. C. Đồng hồ mới.</p>
<details><summary>Đáp án</summary><p>B cần một đầu vào đang thiếu. A không đổi số trường, C không liên quan tới phép so.</p></details>
<p>Bằng chứng nào cho thấy đợt đầu đã sẵn sàng? A. Đã giao gói. B. Đã tải lên. C. Hành vi đúng sau khi kích hoạt.</p>
<details><summary>Đáp án</summary><p>C kiểm bên nhận. A chỉ xác nhận chuyển gói, B cho biết gói đã tới nơi phát hành.</p></details>
<p>Chốt kiểm so gì? A. Quy tắc với đầu vào thực tế. B. Máy với người dùng. C. Giờ phát hành với giờ sửa.</p>
<details><summary>Đáp án</summary><p>A kiểm thoả thuận với bộ đọc. B đo phạm vi, C đo thời gian.</p></details>
<p>Khoảng 78 phút đo gì? A. Thời gian sửa từng máy. B. Khoảng từ phát hành tới hoàn tác. C. Thời gian khởi động.</p>
<details><summary>Đáp án</summary><p>B tính từ hai mốc UTC. A tuỳ từng máy, C là phép đo khác.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Vì sao dữ liệu cũng cần phát hành từng đợt?”</strong></p>
<p>Em xem bộ đọc dùng dữ liệu vào việc gì. Nếu quy tắc ảnh hưởng tới khởi động hay quyền truy cập, một tệp lỗi có thể làm gián đoạn dịch vụ. Em muốn thử nhóm nhỏ rồi xem hành vi mới đã thực sự chạy chưa.</p>
<p><strong>“Em kiểm giới hạn bộ đọc thế nào?”</strong></p>
<p>Em thử đầu vào nhỏ nhất, lớn nhất và một bản vượt giới hạn. Em thêm điều kiện cần đọc trường cuối rồi kiểm lúc bản mới bị từ chối thì quy tắc cũ vẫn dùng được.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài kế tiếp</a> sẽ xem giới hạn kích thước và cuộc đua giữa hai bên tự động ghi.</p>
<h3>Nếu là LabFlow thì chặn ở đâu?</h3>
<table><tr><th>Điểm chặn</th><th>Cách làm</th><th>Bằng chứng</th></tr>
<tr><td>Lúc dựng</td><td>So đầu vào với bộ đọc</td><td>Sai số trường bị chặn</td></tr>
<tr><td>Khi kích hoạt</td><td>Giữ bản tốt tại máy</td><td>Từ chối bản mới vẫn chạy được</td></tr>
<tr><td>Lúc phát hành</td><td>Đợi báo khởi động</td><td>Thiếu báo cáo thì giữ đợt sau</td></tr></table>
`,
});
