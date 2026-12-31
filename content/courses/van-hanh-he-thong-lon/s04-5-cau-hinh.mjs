import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-4-5-cau-hinh',
  title: "4.5 — Configuration is a deploy too: validation, staged rollout and config rollback|||4.5 — Cấu hình cũng là một lần deploy: kiểm hợp lệ, triển khai từng bước và lùi cấu hình",
  description: "Kiểm tra kích thước và ý nghĩa của cấu hình, giữ bản tốt gần nhất, phát từng vùng và lùi bằng phiên bản mới khi có lỗi.",
  file: 'cau-hinh.py',
  output: `
staged False attempts 4 failed 400 active [2, 2, 2, 2]
blocked 0
staged True attempts 1 failed 0 active [1, 1, 1, 1]
`,
  real: { file: 'nhan-cau-hinh.mjs', output: `
syntax 1 30
size 1 30
limit 1 30
applied 2 50
revision 2 50
applied 3 30
`,
  },
  en: `
<p class="lead">A team wants to slow admissions while a technician checks the room inventory. The operator enters zero in a field labelled “maximum admissions”. In the booking service, zero means nobody can enter. The same file reaches four regions. Within seconds, every student sees a waiting page and the team has no working region to compare against.</p>
<p>You'll build a receiver that checks a configuration before replacing the active value. You'll practise stopping a rollout in the first region and restoring a known value without letting a late message undo your decision.</p>
<h3>The file has a life of its own</h3>
<p>A program release may take an afternoon to reach every machine. A configuration service can deliver a file in seconds. A fast delivery path is useful when you need to disable an expensive feature. It can carry a mistake just as quickly.</p>
<p>Think of a restaurant chain sending out a new price list. The file can be perfectly readable and still list a meal at zero. The branch that receives it has to decide whether the value makes sense before printing new menus. It also needs a usable old menu if the new file is damaged.</p>
<p>A <strong>configuration rollout</strong> is the controlled distribution of a set of values. A <strong>revision</strong> identifies one version of that set. Keep the values together when they depend on each other. If a worker gets a new admission limit and an old timeout, it can behave differently from any combination the team tested.</p>
<pre><code class="language-text">Author → validate → store revision → first region
                                      ↓
                             compare with baseline
                                 ↓          ↓
                              expand      stop and restore</code></pre>
<h3>What should the receiver check?</h3>
<p>Start with the size of the input. A receiver that expects a small file should have a maximum number of bytes it will accept. Apply the bound while reading the data, before allocating a large buffer. For compressed data, check the expanded size too. In a service with limited memory, a small transfer can become a much larger object after parsing.</p>
<p>Then check syntax. Can the parser read the file? Check the structure next. Are the required keys present and are their types correct? Finally check meaning. A number can be valid JSON and still be outside the range the service can handle.</p>
<p>Suppose each of eight machines has a limit of ten simultaneous bookings. A change sets the limit to fifteen. That gives 8 × 15 = 120 concurrent operations, up from eighty. If the shared database is limited to ninety, the setting is unsafe even though fifteen is a reasonable number on one machine. Check the combination of settings against the capacity of the whole fleet.</p>
<p>Use a separate, clearly named control when you really need to stop admissions. It should have an owner and an expiry or review time. A routine limit field with an ambiguous zero makes it hard for the next operator to understand what the first one intended.</p>
<h3>How a small change becomes a large interruption</h3>
<p>In November 2025 a Cloudflare outage involved a configuration file used by its bot management system. The file grew unexpectedly and exceeded a limit in the software that consumed it. The operational question for our team is how to prevent a generated file from reaching every consumer before one representative consumer has checked it.</p>
<p>A producer can validate its own output and still miss a constraint in an older reader. Test the file against the oldest version you still operate. Include empty data, an unusually large file and a value close to each limit. If the same generator supplies every region, make the distribution step capable of stopping independently of the generator.</p>
<h3>Measure the scope of a bad file</h3>
<p>Save <code>cau-hinh.py</code> and run it with Python 3. The four regions begin on revision 1. Each would serve a hundred requests during the test window. Revision 2 is valid JSON but sets the limit to zero. The exercise treats every request in a region that accepts it as a failed admission. The seed is 45. I got the same counts in three runs with Python 3.15.2. A different shuffle can change the first region.</p>
<!-- lab -->
<p>With immediate distribution all four regions install the new value. Four times a hundred gives 400 failed admissions. With a staged rollout and validation, the first region refuses the value. The other three never receive it. The active list remains four copies of revision 1.</p>
<p>The difference combines two controls. The check prevents the first region from applying an invalid value. Staging prevents the distributor from continuing after the refusal. Try a valid value with a bad business consequence to see why you still need a live check after validation.</p>
<h3>Putting it into a real system</h3>
<p>Save this receiver as <code>nhan-cau-hinh.mjs</code> and run it with Node 22 or later. It checks a complete string already in memory. A real receiver should also enforce the size limit during transfer. I ran three trials and got identical results.</p>
<!-- real -->
<p>The receiver rejects damaged JSON, a string longer than 128 bytes and a zero limit. None changes the active object. Revision 2 with a limit of fifty passes. An older revision cannot overwrite it. Revision 3 restores the original limit of thirty with a new sequence number.</p>
<p>A reader should take one snapshot for the duration of a request. If the active object changes halfway through, a request that reads each setting separately might combine two versions. Keep the previous validated object available until the new one has passed a live check. Save it durably if the machine needs to recover from a restart without contacting the distributor.</p>
<p>In a real rollout, ask a test account to enter the queue in the first region. Check both the revision reported by the service and the result of the booking. Compare the oldest waiting time with a region still using the previous file. If the new region fails, stop publishing and restore the known value under a new revision.</p>
<h3>Common mistakes</h3>
<p>An engineer checks that every machine downloaded the file and marks the change complete. A process may reject the file and continue using its last good copy. Track downloaded, accepted and active revisions separately. The value in the process is what the student experiences.</p>
<p>A team also assumes that reverting the file in its source repository will restore the service. A process may still have the bad value in memory. Verify the restored value at the reader and check the affected journey before closing the change.</p>
<h3>When the fleet grows tenfold</h3>
<p>If the first region contains a quarter of a million users, a regional trial can still affect far too many people. Start with a small group of machines and a representative set of requests. Limit the number of simultaneous updates and give the distributor a clear stop condition. Track regions that missed the update and test how they catch up after a connection returns.</p>
<h3>Abuse and defence</h3>
<p>Configuration access can change policy across a fleet. Give publishing rights only to authorised operators and verify the origin and integrity of the file before accepting it. Restrict who can approve a global change. Record the revision and a digest, keeping secret values out of logs. Test that an old but authentic file cannot replace a newer one.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Change the receiver's limit to 40. What happens to revision 2 with a value of fifty?</p>
<details><summary>Show the result</summary><p>Change the upper bound from 100 to 40. The receiver rejects fifty and keeps revision 1 with thirty. The final revision 3 still passes and keeps thirty.</p></details>
<p><strong>Advanced.</strong> Remove the range check in the simulation but stop the rollout after the first region reports failed admissions. How many users see the fault?</p>
<details><summary>One solution</summary><p>Remove the conditional that prints blocked. After increasing bad, break if staged and bad is positive. The first region installs revision 2 and fails a hundred admissions. The remaining three stay on revision 1. Restore the first region before trying again.</p></details>
<p><strong>LabFlow.</strong> Pick a setting for registration. Specify its valid range, a cross-check against capacity, a test in the first region and the value to restore. Give a colleague the plan and ask what evidence would make them stop.</p>
<h3>Check your understanding</h3>
<p>1. A JSON file parses and sets the limit to zero. What catches the fault? A. Range validation. B. A syntax check. C. A successful download.</p>
<details><summary>Answer</summary><p>A checks the meaning of the value. B accepts valid JSON. C confirms delivery alone.</p></details>
<p>2. Which revision should restore the value from revision 1 after applying revision 2? A. Revision 1. B. Revision 3. C. Revision 2 again.</p>
<details><summary>Answer</summary><p>B keeps the sequence moving forward. A looks stale. C reuses a number for a different decision.</p></details>
<p>3. What proves the new setting is active? A. The file exists. B. A ticket is closed. C. The process reports it and behaves accordingly.</p>
<details><summary>Answer</summary><p>C checks both state and outcome. A shows a copy arrived. B is an administrative action.</p></details>
<p>4. Why test an older reader? A. It may have different limits. B. It always reads faster. C. It can repair the producer.</p>
<details><summary>Answer</summary><p>A explains a possible compatibility failure. B is an unsupported assumption. C confuses the responsibilities of the two components.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you roll back a bad configuration?”</strong></p>
<p>“I'd stop further distribution and publish the last known good values with a higher revision. I'd check the active value on the affected machines and repeat the failed operation before reopening the rollout.”</p>
<p><strong>“Should a configuration change go through the same review as code?”</strong></p>
<p>“I'd base the review on its possible effect. A file that can close every booking desk needs a tested fallback and an owner who can stop the rollout. A change to one optional label can use a lighter process.”</p>
<p>Take the <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-6-quiz">Chapter 4 quiz</a> before moving on to database operations.</p>
`,
  vi: `
<p class="lead">Đội bạn muốn giảm tốc độ cho vào trong lúc kỹ thuật viên kiểm tra số ghế. Người trực nhập số không vào ô “số lượt vào tối đa”. Dịch vụ đặt phòng hiểu số không là chẳng ai được vào. Cùng tệp ấy đến bốn vùng. Vài giây sau, mọi sinh viên đều thấy trang chờ, cả đội không còn vùng nào hoạt động tốt để so sánh.</p>
<p>Bạn sẽ viết phần nhận cấu hình biết kiểm tra trước khi thay giá trị đang dùng. Bạn sẽ tập dừng ngay ở vùng đầu và khôi phục giá trị cũ sao cho tin tới muộn không đảo ngược quyết định.</p>
<h3>Tệp cấu hình cũng có đời sống riêng</h3>
<p>Một bản chương trình có thể mất cả buổi mới tới mọi máy. Dịch vụ cấu hình có thể chuyển tệp trong vài giây. Đường truyền nhanh rất có ích khi bạn cần tắt phần tốn sức. Một sai sót cũng đi nhanh như vậy.</p>
<p>Hình dung chuỗi nhà hàng gửi bảng giá mới. Tệp đọc được ngon lành mà giá một món lại bằng không. Chi nhánh nhận tệp cần xem giá ấy có hợp lý trước khi in thực đơn. Nếu tệp hỏng, họ vẫn cần thực đơn cũ để phục vụ.</p>
<p><strong>Triển khai cấu hình</strong> (configuration rollout) là phân phối một bộ giá trị có kiểm soát. Mỗi phiên bản (revision) nhận diện một bộ như vậy. Các giá trị phụ thuộc nhau nên đi cùng nhau. Worker nhận giới hạn mới nhưng thời gian chờ cũ có thể hành xử khác mọi tổ hợp đã thử.</p>
<pre><code class="language-text">Người tạo → kiểm tra → lưu phiên bản → vùng đầu
                                        ↓
                                 so với mốc cũ
                                 ↓          ↓
                              mở rộng    dừng và lùi</code></pre>
<h3>Bên nhận nên kiểm gì?</h3>
<p>Bắt đầu từ kích thước đầu vào. Nơi chỉ mong nhận tệp nhỏ cần đặt số byte tối đa được nhận. Áp dụng giới hạn ngay lúc đọc, trước khi cấp bộ nhớ lớn. Với dữ liệu nén, kiểm cả kích thước sau giải nén. Tệp nhỏ lúc gửi có thể thành đối tượng lớn hơn nhiều sau khi phân tích.</p>
<p>Tiếp theo là cú pháp. Bộ đọc có hiểu tệp không? Rồi tới cấu trúc. Có đủ trường bắt buộc và đúng kiểu không? Cuối cùng là ý nghĩa. Một con số hoàn toàn hợp lệ trong JSON vẫn có thể vượt sức phục vụ của hệ thống.</p>
<p>Giả sử tám máy, mỗi máy cho đặt phòng đồng thời mười lượt. Đổi giới hạn lên mười lăm thì có 8 × 15 = 120 việc cùng chạy, tăng từ tám mươi. Nếu cơ sở dữ liệu chung chỉ chịu được chín mươi, cấu hình ấy nguy hiểm dù mười lăm là số hợp lý trên một máy. Hãy kiểm tổ hợp thiết lập với sức chịu của cả cụm.</p>
<p>Khi thực sự cần dừng nhận, dùng công tắc riêng có tên rõ nghĩa. Công tắc cần người phụ trách và hạn dùng hoặc giờ xem lại. Một ô giới hạn thông thường có số không mơ hồ khiến người trực sau khó hiểu ý người trước.</p>
<h3>Một thay đổi nhỏ lan ra sao?</h3>
<p>Tháng 11/2025, sự cố Cloudflare liên quan đến tệp cấu hình dùng cho hệ thống quản lý bot. Tệp lớn lên ngoài dự kiến và vượt giới hạn của phần mềm đọc nó. Với đội mình, câu hỏi là làm sao ngăn tệp sinh tự động tới mọi máy trước khi có một máy đại diện kiểm tra.</p>
<p>Bên tạo có thể kiểm đầu ra của mình mà vẫn bỏ sót giới hạn của bộ đọc cũ. Hãy thử tệp với bản cũ nhất còn vận hành. Thử cả dữ liệu rỗng, tệp lớn bất thường và giá trị sát từng giới hạn. Nếu mọi vùng dùng chung một nơi sinh tệp, bộ phận phân phối cần tự dừng được.</p>
<h3>Đo phạm vi ảnh hưởng của tệp lỗi</h3>
<p>Lưu <code>cau-hinh.py</code> rồi chạy bằng Python 3. Bốn vùng đều bắt đầu từ bản 1. Mỗi vùng dự kiến phục vụ một trăm lượt trong khoảng thử. Bản 2 đúng cú pháp JSON nhưng đặt giới hạn bằng không. Mô hình coi mọi lượt ở vùng nhận bản ấy đều thất bại. Hạt giống là 45. Mình chạy ba lần với Python 3.15.2 đều khớp. Nếu thứ tự xáo khác, vùng đầu có thể đổi.</p>
<!-- lab -->
<p>Phát ngay thì cả bốn vùng cài giá trị mới. Bốn lần một trăm là 400 lượt vào thất bại. Khi phát từng vùng và có kiểm tra, vùng đầu từ chối giá trị. Ba vùng kia chưa nhận tệp. Danh sách đang dùng vẫn gồm bốn bản 1.</p>
<p>Hai biện pháp cùng góp phần. Bước kiểm ngăn vùng đầu áp dụng giá trị sai. Chia đợt giúp bên phân phối dừng sau khi bị từ chối. Bạn thử một giá trị hợp lệ nhưng gây hậu quả xấu để thấy vì sao còn cần kiểm trên lưu lượng thật.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lưu phần nhận thành <code>nhan-cau-hinh.mjs</code>, chạy bằng Node 22 trở lên. Mã kiểm chuỗi đã có sẵn trong bộ nhớ. Bên nhận thật cần giới hạn kích thước ngay lúc truyền. Mình chạy ba lần đều khớp.</p>
<!-- real -->
<p>Bên nhận từ chối JSON hỏng, chuỗi dài hơn 128 byte và giới hạn bằng không. Cả ba đều giữ nguyên đối tượng đang dùng. Bản 2 có giới hạn năm mươi thì qua. Bản cũ tới sau không ghi đè được. Bản 3 khôi phục mức ba mươi ban đầu bằng số phiên bản mới.</p>
<p>Mỗi yêu cầu nên lấy một bản cấu hình dùng suốt lượt xử lý. Nếu đối tượng đổi giữa chừng, việc đọc từng trường riêng có thể trộn hai phiên bản. Giữ bản tốt trước đó tới khi bản mới qua phép thử thật. Lưu bền vững nếu máy cần phục hồi sau khi khởi động lại mà không liên lạc được với nơi phân phối.</p>
<p>Khi triển khai, dùng tài khoản thử vào hàng ở vùng đầu. Kiểm tra cả phiên bản dịch vụ báo về và kết quả đặt phòng. So thời gian đợi của đơn cũ nhất với vùng còn dùng tệp cũ. Vùng mới lỗi thì dừng phát, khôi phục giá trị đã biết bằng bản mới hơn.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người thấy mọi máy đã tải tệp thì đánh dấu hoàn tất. Tiến trình có thể từ chối tệp và tiếp tục dùng bản tốt gần nhất. Theo dõi riêng bản đã tải, bản được chấp nhận và bản đang dùng. Sinh viên chịu tác động của giá trị trong tiến trình.</p>
<p>Đội khác nghĩ trả tệp về bản cũ trong kho mã là dịch vụ tự phục hồi. Tiến trình có thể vẫn giữ giá trị lỗi trong bộ nhớ. Kiểm tra giá trị đã khôi phục ở bên đọc rồi thử hành trình gặp lỗi trước khi kết thúc.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Nếu vùng đầu có 250.000 người, thử cả vùng vẫn có thể ảnh hưởng quá nhiều người. Bắt đầu bằng nhóm máy nhỏ với tập yêu cầu đại diện. Giới hạn số lần cập nhật đồng thời và đặt điều kiện dừng rõ cho bên phân phối. Theo dõi vùng lỡ cập nhật, thử cách chúng bắt kịp khi nối lại.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Quyền sửa cấu hình có thể đổi chính sách toàn cụm. Chỉ cấp quyền phát cho người được phép, kiểm nguồn gốc và tính toàn vẹn của tệp trước khi nhận. Giới hạn người duyệt thay đổi toàn hệ thống. Ghi phiên bản và dấu vết nội dung, tránh ghi bí mật vào nhật ký. Thử xem tệp cũ dù đúng nguồn có thay được bản mới không.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Đổi trần của bên nhận thành 40. Bản 2 có giá trị năm mươi sẽ ra sao?</p>
<details><summary>Xem kết quả</summary><p>Đổi giới hạn trên từ 100 thành 40. Bên nhận từ chối năm mươi, giữ bản 1 với mức ba mươi. Bản 3 cuối cùng vẫn qua và giữ mức ba mươi.</p></details>
<p><strong>Nâng cao.</strong> Bỏ kiểm tra phạm vi trong mô phỏng nhưng dừng phát khi vùng đầu báo lỗi. Bao nhiêu người gặp lỗi?</p>
<details><summary>Xem một cách làm</summary><p>Gỡ điều kiện in blocked. Sau khi tăng bad, thoát vòng lặp nếu staged và bad lớn hơn không. Vùng đầu cài bản 2, một trăm lượt vào thất bại. Ba vùng còn lại giữ bản 1. Khôi phục vùng đầu trước khi thử tiếp.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một thiết lập đăng ký. Ghi khoảng hợp lệ, cách kiểm với sức máy, phép thử vùng đầu và giá trị cần khôi phục. Nhờ đồng nghiệp đọc kế hoạch rồi hỏi bằng chứng nào khiến họ dừng.</p>
<h3>Tự kiểm tra</h3>
<p>1. JSON đọc được nhưng giới hạn bằng không. Bước nào phát hiện? A. Kiểm phạm vi. B. Kiểm cú pháp. C. Tải tệp thành công.</p>
<details><summary>Đáp án</summary><p>A kiểm ý nghĩa giá trị. B chấp nhận JSON hợp lệ. C chỉ xác nhận đã chuyển tệp.</p></details>
<p>2. Đã dùng bản 2, muốn khôi phục giá trị bản 1 thì phát bản nào? A. Bản 1. B. Bản 3. C. Lại dùng bản 2.</p>
<details><summary>Đáp án</summary><p>B giữ thứ tự tăng. A có vẻ là tin cũ. C dùng một số cho hai quyết định.</p></details>
<p>3. Điều gì cho thấy thiết lập mới có hiệu lực? A. Có tệp. B. Phiếu công việc đã đóng. C. Tiến trình báo đúng và hành xử tương ứng.</p>
<details><summary>Đáp án</summary><p>C kiểm cả trạng thái và kết quả. A cho biết bản sao đã tới. B là việc hành chính.</p></details>
<p>4. Vì sao thử bộ đọc cũ? A. Nó có thể có giới hạn khác. B. Nó luôn nhanh hơn. C. Nó sửa được bên tạo.</p>
<details><summary>Đáp án</summary><p>A giải thích khả năng không tương thích. B thiếu căn cứ. C nhầm nhiệm vụ hai bên.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em lùi cấu hình lỗi thế nào?”</strong></p>
<p>“Em dừng phân phối rồi phát bộ giá trị tốt gần nhất với phiên bản cao hơn. Em kiểm giá trị đang dùng trên máy bị ảnh hưởng và thử lại thao tác lỗi trước khi mở tiếp.”</p>
<p><strong>“Đổi cấu hình có cần duyệt như đổi mã không?”</strong></p>
<p>“Em xét phạm vi tác động. Tệp có thể đóng mọi quầy đặt phòng thì cần cách quay lại đã thử và người có quyền dừng. Đổi một nhãn phụ thì quy trình có thể nhẹ hơn.”</p>
<p>Làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-6-quiz">bài kiểm tra Chương 4</a> rồi sang phần vận hành cơ sở dữ liệu.</p>
`,
});
