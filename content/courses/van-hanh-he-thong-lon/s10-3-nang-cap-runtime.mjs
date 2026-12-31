import { bai, code } from './s03-bai.mjs';

const example = `
build         runtime    base digest   platform     exercised path   result
baseline      old        recorded A    linux/amd64  report export    pass
runtime       next       recorded A    linux/amd64  report export    pass
base          next       recorded B    linux/amd64  report export    fail
rebuilt       next       recorded C    linux/amd64  report export    pass
`;

export default bai({
  title: "10.3 — Upgrading runtimes, base images and dependencies without surprises|||10.3 — Nâng cấp runtime, ảnh nền và thư viện mà không gặp bất ngờ",
  slug: 'vhl-10-3-nang-cap-runtime',
  description: "Thử cùng hợp đồng trên hai bản thư viện giả, tìm thay đổi phá vỡ và kiểm tính tương thích giữa tệp nhị phân với ảnh chạy.",
  file: 'nang-cap-runtime.mjs',
  output: `
old passed 2 of 2
next A contract failed
next B contract failed
next passed 0 of 2
adapted passed 2 of 2
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">A team upgrades Node and the container base image in the same release. The build passes. The first new instance starts, then exits as soon as a student requests a report. Another instance stays alive but returns a different field name. The on-call engineer now has three changes to investigate in the same rollout.</p>
<p>You will build a comparison that isolates changes, test the interface a caller depends on and decide what evidence is needed before widening an upgrade. The exercise uses two small libraries written in one file.</p>
<h3>What exactly changed?</h3>
<p>A runtime executes the application. A base image supplies the operating system libraries and tools around it. A dependency supplies behaviour the application calls. A change to any one can affect a student even when the source of the booking page stays the same.</p>
<p>Start with the working combination. Record the runtime version, the image digest, the lockfile and the build platform. Save the result of the current tests. Then change one layer at a time and keep a result for each combination.</p>
<pre><code class="language-text">baseline → new runtime, old image and dependencies
         → new base, same application contract
         → change one dependency group
         → test the final combination → canary</code></pre>
<p>This comparison has limits. A runtime may require a different base image. In that case, document the pair as one change and test the rest separately. The lesson on reproducible builds in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Deploy VPS 1.2</a> covers the artifact itself.</p>
<h3>Read the release notes with a caller in mind</h3>
<p>A breaking change is a change that makes a previously valid caller fail or behave differently. Search the release notes for removals, changed defaults, warnings that become errors and changes to supported platforms. For a Node LTS move, check the versions of the driver and native modules as well as the runtime itself.</p>
<p>A warning on the old version can be valuable evidence. Save it with the call site and find the documented replacement. Test the cases where a missing value, a zero or an empty list has a business meaning. A booking service must distinguish zero seats from a missing count.</p>
<p>Suppose the old service returns a number called seats. A new dependency returns available. The data still looks reasonable in a log. A client reading seats sees an absent value and may display a room as unavailable. You need a test at the boundary where the caller reads the value.</p>
<h3>Why a successful build can fail at startup</h3>
<p>A native module is a compiled component loaded by the runtime. It may require a specific processor architecture, a compatible runtime interface and a compatible C library. The C library supplies basic system functions expected by the compiled code.</p>
<p>Many Linux images use glibc. Alpine commonly uses musl. A binary built for one environment may require a loader or library interface the other environment does not supply. A typical failure is a successful image build followed by an error when the application first loads the module.</p>
<p>Build the component for the environment that will actually run it. Test the final image on the intended architecture with a real operation that loads the native dependency. A health endpoint that returns a string can pass without ever touching that code.</p>
<h3>Run the same contract twice</h3>
<p>The example uses Node 22 or later and no installed packages. The old library returns room and seats. The next version returns room and available. The test calls both with a full room and a room with seven places. It checks the entire object the caller requires.</p>
<p>Save the code as <code>nang-cap-runtime.mjs</code> and run the command below.</p>
<!-- lab -->
<p>The old version passes both cases. The next version fails both because the property name changed. The adapter restores the caller's contract and passes both tests. The zero case matters. An adapter that substitutes a default whenever the value is falsy can quietly turn a full room into a bookable one.</p>
<p>The two versions are deliberately fictional. The test does not claim a specific change in Node itself. Run the same contract on both real runtime versions in your build environment before making the release decision.</p>
<h3>Putting it into a real system</h3>
<p>The following example is a short compatibility record for a release review. Replace the placeholders with the immutable identifiers from your build. Record the platform and the operation that exercised the native module. Leave a failed case visible even when a later fix passes.</p>
<!-- real -->
<p>For a dependency group, start with packages that change together, such as a driver and its required companion library. Check the lockfile for unplanned changes. Then run the same integration checks on the final image. A package that is never imported by a unit test may still be loaded by a background worker.</p>
<p>Use the staged method from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a>. Before promotion, require evidence from the operation that uses the changed component. If only public reads reached the new instances, a report generator may still be untested.</p>
<p><strong>Check the path that fails late.</strong> Imagine that the report worker starts at nine and receives its first export request at noon. The rollout can look healthy for three hours. A short startup test will not catch the module loaded only when an export is opened. Include a small synthetic export in the rehearsal and compare the returned file with a known result.</p>
<p>For an image that serves several architectures, record the result per architecture. A binary built for one processor may not load on another. Test the artifact on the same kind of machine that will receive it. If the deployment mixes machine types, verify each one before treating the release as complete.</p>
<p>Keep the old image available until the new one has passed these checks. Before rolling back, ask whether the new version has already written data the old one cannot interpret. A working image still needs a compatible data path.</p>
<p>For a report service, keep a fixture with empty results as well as one with many records. Both should survive the upgrade.</p>
<h3>Common mistakes</h3>
<p>A team fixes a failed build by adding a compatibility package without checking the final runtime. The next image can lose that package, or a second native dependency can still fail. Verify the exact artifact that will receive traffic and keep the build recipe reproducible.</p>
<p>Another team changes the runtime, base and every package together. A failure leaves the on-call engineer choosing among many possible causes. Retain the last successful combination and the result of each intermediate trial.</p>
<h3>When volume grows tenfold</h3>
<p>Different services may use the same base image but exercise different native modules. Keep an inventory of consumers and group them by the operations they need. Roll out to one service from each group before changing the default for everyone. Include jobs that only run at the end of the month.</p>
<h3>Abuse and defence</h3>
<p>A rushed dependency update can introduce an unreviewed package. Verify the source, watch for unexpected additions to the lockfile and restrict who can publish an artifact. Use synthetic data for tests and keep build credentials out of runtime images.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Why does the next version fail even though the seat count is correct?</p>
<details><summary>See the result</summary><p>The caller expects seats. The new object contains available. The contract compares the full shape, so both test cases fail.</p></details>
<p><strong>Advanced.</strong> Replace the adapter's seat expression with a default of one whenever available is falsy. Which test fails?</p>
<details><summary>One solution</summary><p>Try <code>result.available || 1</code>. Room A fails because 0 gets replaced with 1. Room B keeps its 7 seats and passes. Use <code>result.available</code> as in the original adapter to preserve zero.</p></details>
<p><strong>LabFlow.</strong> Choose a runtime upgrade and a feature that uses a native dependency. Record the baseline, intermediate builds and one operation that must succeed in the final image. Include a rollback condition.</p>
<h3>Check your understanding</h3>
<p>1. Which test detects the renamed field? A. A process check. B. A caller contract. C. A disk check.</p>
<details><summary>Answer</summary><p>B compares the returned object. A and C do not exercise the caller.</p></details>
<p>2. A module works in the builder but fails in the final image. What should you inspect? A. The runtime library and architecture. B. The dashboard theme. C. The booking count.</p>
<details><summary>Answer</summary><p>A addresses binary compatibility. B and C cannot explain a missing runtime interface.</p></details>
<p>3. Why keep a zero-seat case? A. To shorten a test. B. To avoid reading the result. C. To detect a false default.</p>
<details><summary>Answer</summary><p>C catches a zero incorrectly replaced by another value. A and B do not check that behaviour.</p></details>
<p>4. What should happen before widening the release? A. Delete old results. B. Exercise the changed feature. C. Trust startup alone.</p>
<details><summary>Answer</summary><p>B checks the actual path. A loses comparison evidence and C may miss a module loaded later.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you move between Node LTS versions?”</strong></p>
<p>“I'd read the release notes for the intervening versions, run the same contract tests and check native dependencies in the final image. I'd start with a small group that actually uses the changed paths.”</p>
<p><strong>“Why did the image build succeed but the service fail?”</strong></p>
<p>“I'd check where the binary was built and what the final image supplies. A module built against glibc may not load on a musl-based image. I'd reproduce the failing operation inside the final artifact.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Lesson 10.4</a> considers the case where the team really does need to stop writes.</p>
`,
  vi: `
<p class="lead">Đội nâng Node và đổi ảnh nền container trong cùng đợt. Bản dựng qua kiểm tra. Máy mới đầu tiên khởi động rồi thoát ngay lúc sinh viên yêu cầu báo cáo. Máy khác vẫn chạy nhưng trả tên trường khác. Người trực giờ phải xem ba thay đổi trong cùng lượt phát hành.</p>
<p>Bạn sẽ lập phép so để tách thay đổi, kiểm giao diện bên gọi phụ thuộc và chọn bằng chứng cần có trước khi mở rộng. Lab dùng hai thư viện nhỏ viết ngay trong một tệp.</p>
<h3>Thực sự đã đổi gì?</h3>
<p>Môi trường chạy (runtime) thực thi ứng dụng. Ảnh nền (base image) cung cấp thư viện hệ điều hành và công cụ xung quanh. Thư viện phụ thuộc cung cấp chức năng ứng dụng gọi tới. Thay một trong ba có thể ảnh hưởng sinh viên dù mã trang đặt phòng giữ nguyên.</p>
<p>Bắt đầu từ tổ hợp đang chạy tốt. Ghi phiên bản môi trường, mã băm ảnh, tệp khoá phụ thuộc và nền tảng dựng. Lưu kết quả phép kiểm hiện tại. Sau đó đổi từng lớp và giữ kết quả từng tổ hợp.</p>
<pre><code class="language-text">bản gốc → môi trường mới, giữ ảnh và phụ thuộc cũ
        → ảnh nền mới, giữ hợp đồng ứng dụng
        → đổi một nhóm phụ thuộc
        → kiểm tổ hợp cuối → canary</code></pre>
<p>Cách so này có giới hạn. Môi trường mới có thể bắt buộc đổi ảnh nền. Khi ấy ghi rõ cặp này đi chung rồi thử riêng phần còn lại. Bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Deploy VPS 1.2</a> đã dạy cách dựng sản phẩm tái lập được.</p>
<h3>Đọc ghi chú phát hành từ phía bên gọi</h3>
<p>Thay đổi phá vỡ tương thích (breaking change) khiến bên gọi vốn hợp lệ gặp lỗi hoặc hoạt động khác đi. Tìm trong ghi chú phát hành những phần bị bỏ, mặc định đổi, cảnh báo thành lỗi và nền tảng được hỗ trợ thay đổi. Khi chuyển Node LTS, kiểm cả phiên bản trình điều khiển và mô-đun biên dịch sẵn.</p>
<p>Cảnh báo từ bản cũ có thể là bằng chứng quý. Lưu cùng chỗ gọi rồi tìm cách thay được tài liệu đề nghị. Thử tình huống thiếu giá trị, số không hay danh sách rỗng có ý nghĩa nghiệp vụ. Dịch vụ đặt phòng phải phân biệt hết chỗ với thiếu thông tin số ghế.</p>
<p>Giả sử dịch vụ cũ trả số tên seats. Phụ thuộc mới trả available. Trong nhật ký vẫn thấy số hợp lý. Khách đọc seats lại thấy thiếu và có thể báo phòng không dùng được. Bạn cần phép kiểm đúng nơi bên gọi đọc giá trị.</p>
<h3>Vì sao dựng được mà chạy lỗi?</h3>
<p>Mô-đun native là thành phần biên dịch được môi trường chạy nạp. Nó có thể cần kiến trúc bộ xử lý, giao diện môi trường chạy và thư viện C tương thích. Thư viện C cung cấp các hàm hệ thống cơ bản mà mã biên dịch trông đợi.</p>
<p>Nhiều ảnh Linux dùng glibc. Alpine thường dùng musl. Tệp nhị phân dựng cho môi trường này có thể cần bộ nạp hay giao diện thư viện mà môi trường kia không có. Một sự cố thường gặp là dựng ảnh thành công rồi lỗi ngay khi ứng dụng nạp mô-đun lần đầu.</p>
<p>Dựng thành phần cho đúng môi trường thực sự chạy nó. Thử ảnh cuối trên kiến trúc đích bằng thao tác thật có nạp phụ thuộc native. Đường kiểm sức khoẻ chỉ trả chuỗi có thể qua mà chưa đụng tới phần ấy.</p>
<h3>Chạy cùng hợp đồng hai lần</h3>
<p>Ví dụ dùng Node 22 trở lên, không cần cài gói. Bản cũ trả room và seats. Bản sau trả room và available. Phép kiểm gọi cả hai với phòng hết ghế và phòng còn bảy chỗ. Nó kiểm toàn bộ đối tượng bên gọi yêu cầu.</p>
<p>Lưu mã thành <code>nang-cap-runtime.mjs</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Bản cũ qua cả hai. Bản sau trượt cả hai vì tên thuộc tính đổi. Đoạn chuyển đổi khôi phục hợp đồng bên gọi và qua hai phép kiểm. Trường hợp số không rất quan trọng. Nếu cứ gặp giá trị được coi là sai thì thay mặc định, bạn có thể biến phòng đầy thành phòng còn đặt được.</p>
<p>Hai phiên bản do mình đặt ra. Bài thử không khẳng định Node có thay đổi cụ thể như vậy. Hãy chạy cùng bộ kiểm trên cả hai phiên bản môi trường thật ở nơi dựng trước khi quyết định phát hành.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đây là bản ghi tương thích ngắn để rà đợt phát hành. Thay chỗ mẫu bằng mã bất biến từ bản dựng. Ghi nền tảng và thao tác đã dùng mô-đun native. Giữ cả trường hợp trượt dù lần sửa sau đã qua.</p>
<!-- real -->
<p>Với nhóm phụ thuộc, bắt đầu từ những gói cần đổi cùng nhau, như trình điều khiển và thư viện đi kèm. Kiểm tệp khoá xem có thay đổi ngoài kế hoạch không. Sau đó chạy cùng phép kiểm tích hợp trên ảnh cuối. Gói không được nạp trong bài kiểm đơn vị có thể chỉ được worker nền dùng.</p>
<p>Áp dụng cách chia đợt ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a>. Trước khi mở rộng, yêu cầu bằng chứng từ thao tác dùng thành phần đã đổi. Nếu máy mới chỉ gặp lượt đọc công khai, phần tạo báo cáo có thể vẫn chưa được thử.</p>
<p><strong>Kiểm đường có thể lỗi muộn.</strong> Worker báo cáo bật lúc chín giờ mà tới trưa mới nhận yêu cầu xuất đầu tiên. Suốt ba giờ triển khai trông vẫn khoẻ. Phép thử khởi động ngắn dễ bỏ sót mô-đun chỉ nạp khi xuất. Hãy thử tệp nhỏ bằng dữ liệu giả rồi so với mẫu đã biết.</p>
<p>Với ảnh chạy trên nhiều kiến trúc, ghi kết quả riêng từng loại máy. Tệp dựng cho bộ xử lý này có thể không nạp được trên bộ xử lý khác. Thử đúng loại máy sẽ nhận ảnh. Nếu đội máy pha trộn, kiểm từng loại trước khi báo xong.</p>
<p>Giữ ảnh cũ tới khi bản mới qua kiểm tra. Trước khi lùi, hỏi bản mới đã ghi dữ liệu nào bản cũ không hiểu chưa. Ảnh chạy được vẫn cần đường dữ liệu tương thích.</p>
<p>Với báo cáo, giữ cả mẫu rỗng và mẫu có nhiều dòng. Sau nâng cấp cả hai vẫn phải hoạt động.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chữa lỗi dựng bằng cách thêm gói tương thích mà chưa kiểm môi trường chạy cuối. Ảnh kế tiếp có thể thiếu gói ấy, hoặc phụ thuộc native thứ hai vẫn lỗi. Kiểm đúng sản phẩm sẽ nhận tải và giữ công thức dựng tái lập được.</p>
<p>Đội khác đổi môi trường chạy, ảnh nền và mọi gói cùng lúc. Gặp lỗi thì người trực phải tính đến nhiều nguyên nhân. Giữ tổ hợp thành công cuối cùng và kết quả của từng lần thử giữa chừng.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Các dịch vụ có thể dùng cùng ảnh nền nhưng gọi mô-đun native khác nhau. Liệt kê bên dùng rồi nhóm theo thao tác cần làm. Chọn một dịch vụ từ mỗi nhóm để triển khai thử trước khi đổi mặc định chung. Tính cả việc cuối tháng mới chạy.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Cập nhật vội có thể đưa thêm gói chưa duyệt. Kiểm nguồn, xem có gói mới bất ngờ trong tệp khoá không và giới hạn người được công bố sản phẩm. Dùng dữ liệu giả khi thử, giữ thông tin đăng nhập lúc dựng ngoài ảnh chạy.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Vì sao bản sau trượt dù số ghế đúng?</p>
<details><summary>Xem kết quả</summary><p>Bên gọi cần seats, đối tượng mới có available. Hợp đồng so cả cấu trúc nên hai trường hợp đều trượt.</p></details>
<p><strong>Nâng cao.</strong> Đổi đoạn chuyển đổi để khi available được coi là sai thì lấy mặc định một. Trường hợp nào lỗi?</p>
<details><summary>Xem cách làm</summary><p>Thử dùng <code>result.available || 1</code>. Phòng A trượt vì số 0 bị thay bằng 1. Phòng B vẫn giữ 7 chỗ và qua phép kiểm. Muốn giữ cả số 0, dùng <code>result.available</code> như mã ban đầu.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn đợt nâng môi trường và tính năng dùng phụ thuộc native. Ghi bản gốc, các lần dựng trung gian và thao tác phải qua trên ảnh cuối. Thêm điều kiện lùi.</p>
<h3>Tự kiểm tra</h3>
<p>1. Phép nào bắt được trường đổi tên? A. Kiểm tiến trình. B. Hợp đồng bên gọi. C. Kiểm đĩa.</p>
<details><summary>Đáp án</summary><p>B so đối tượng trả về. A và C không thử bên gọi.</p></details>
<p>2. Mô-đun chạy trong nơi dựng nhưng lỗi ở ảnh cuối. Xem gì? A. Thư viện và kiến trúc máy chạy. B. Màu bảng. C. Số lượt đặt.</p>
<details><summary>Đáp án</summary><p>A liên quan tương thích nhị phân. B và C không giải thích giao diện bị thiếu.</p></details>
<p>3. Sao giữ trường hợp không ghế? A. Rút ngắn phép thử. B. Tránh đọc kết quả. C. Phát hiện mặc định sai.</p>
<details><summary>Đáp án</summary><p>C bắt trường hợp số không bị thay. A và B không kiểm hành vi ấy.</p></details>
<p>4. Trước khi mở rộng cần gì? A. Xoá kết quả cũ. B. Thử tính năng đổi. C. Chỉ tin khởi động.</p>
<details><summary>Đáp án</summary><p>B kiểm đúng đường. A làm mất bằng chứng so sánh, C dễ bỏ qua mô-đun nạp sau.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em chuyển giữa hai bản Node LTS thế nào?”</strong></p>
<p>“Em đọc ghi chú của các phiên bản ở giữa, chạy cùng bộ kiểm hợp đồng và kiểm phụ thuộc native trên ảnh cuối. Em bắt đầu với nhóm nhỏ thực sự dùng đường vừa đổi.”</p>
<p><strong>“Ảnh dựng được mà sao dịch vụ lỗi?”</strong></p>
<p>“Em sẽ xem tệp nhị phân được dựng ở đâu và ảnh cuối có gì. Mô-đun dựng với glibc có thể không nạp được trên ảnh dùng musl. Em tái hiện thao tác lỗi ngay trong sản phẩm cuối.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Bài 10.4</a>, bạn sẽ xử lý trường hợp buộc phải dừng ghi.</p>
`,
});
