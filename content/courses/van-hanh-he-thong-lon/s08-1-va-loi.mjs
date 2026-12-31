import { bai, code } from './s03-bai.mjs';

const example = `
SELECT image_digest, review_state, count(*) AS running
FROM deployment_inventory
WHERE running AND review_state IN ('affected', 'unknown')
GROUP BY image_digest, review_state;
`;

export default bai({
  title: "8.1 — Disciplined patching: CVEs, known-exploited lists, SBOMs and patch windows|||8.1 — Vá lỗi có kỷ luật: CVE, danh sách lỗ hổng đang bị khai thác, SBOM và cửa sổ vá",
  slug: 'vhl-8-1-va-loi',
  description: "Dùng danh mục thành phần đang chạy để xếp thứ tự vá, theo dõi bản triển khai từng máy và xác nhận lỗi đã được xử lý.",
  file: 'va-loi.py',
  output: `
notice-A worker image-B listed True score 7.1
notice-A web image-A listed True score 7.1
notice-B batch image-C listed False score 9.2
before 3
notice-A worker image-B listed True score 7.1
notice-B batch image-C listed False score 9.2
partial 2
notice-B batch image-C listed False score 9.2
after 1
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">On Friday afternoon the team closes a security ticket after updating a package in the web application. On Monday the same finding appears again. The worker that generates reports is still running an older image. The ticket pointed to a repository, while the risk was in a running service.</p>
<p>You will connect an advisory to the exact software in use, decide which fix deserves the first maintenance window and show that the change reached every affected instance.</p>
<h3>What the alert tells you</h3>
<p>A CVE identifier names a publicly described vulnerability. The identifier helps you connect a vendor notice, a scanner result and a ticket. Start with the vendor's affected versions and fixed builds. Check the exact product and package origin. A distribution can backport a fix while retaining an older upstream version label.</p>
<p>CVSS is a way of describing technical severity. Read the score with the version of the scoring system and its assumptions. A higher score can justify closer attention. It cannot tell you whether your particular service uses the affected component, or whether the vendor has already fixed your distribution package.</p>
<p>The CISA Known Exploited Vulnerabilities catalog, or KEV, identifies vulnerabilities with evidence of exploitation. A listing is a strong reason to review exposure promptly. Absence from the catalog does not establish safety. Use the official entry and the vendor advisory to check affected products and the recommended action.</p>
<pre><code class="language-text">advisory → affected versions → deployed inventory → owner
                                    ↓
                         priority → test → rollout → verify</code></pre>
<p>Suppose one issue has a score of 9.2 in a batch process that handles synthetic data. Another has a score of 7.1, is listed as exploited and affects the public booking path. I would check the booking path first and record why. The batch issue still needs an owner and a deadline.</p>
<h3>What is actually running?</h3>
<p>A software bill of materials, or SBOM, lists the components in an artifact. A lockfile can describe what a build intended to install. A deployed image can contain operating system packages, a runtime and dependencies that never appear in that lockfile. Link the inventory to the immutable image identifier and the deployment record.</p>
<p>The mechanics of producing an SBOM belong in <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">DevSecOps 7.1</a>. Here the operator needs to answer how many running instances still use the affected artifact and which team can replace each one.</p>
<p>Imagine twelve machines serving the web application and four running jobs. If the web image is fixed but every job machine is still affected, the team has replaced twelve of sixteen machines, or 75%. The remaining quarter may include the only process that can read the full set of student reports.</p>
<h3>Check an inventory against a local advisory list</h3>
<p>The exercise uses invented component names and fictional notices. It makes no network calls and uses no real vulnerability details. The two rows marked listed stand in for a prioritisation signal. The code matches exact sample versions. A real scanner must understand the vendor's version ranges and build identifiers.</p>
<p>Save the code as <code>va-loi.py</code> and run the command below.</p>
<!-- lab -->
<p>The worker and the website both contain the same renderer. The first pass finds three affected service entries. Replacing only the website leaves two. After the worker changes, the parser in the batch image remains. The repeated notice describes one issue in two deployments. Count both the number of issues and the number of affected deployments.</p>
<p>The sorting rule puts the listed entries first, then orders by score. The order of equally ranked services is incidental. In practice use business exposure and the cost of waiting to decide which service to address first.</p>
<h3>Putting it into a real system</h3>
<p>The following query assumes an internal inventory that records the deployed image and the result of reviewing each component. It groups running instances by their current image. An unscanned image needs attention even when the scanner has reported no findings for the previous build.</p>
<!-- real -->
<p>Compare the counts with the actual deployment controller. If the rollout says sixteen instances are ready but the inventory contains fifteen, investigate the missing instance. Keep a separate check for scheduled jobs that are not running at the time of the query.</p>
<p>For an operating system fix, follow the vendor's update path and check whether the running process or kernel needs replacement. For a container, rebuild from a reviewed base, scan the resulting image and replace running instances. For npm, update the dependency and lockfile together and test the resulting application. See <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1</a> for interpreting npm reports.</p>
<h3>Choose the window</h3>
<p>A patch window is an agreed period for testing and rolling out a fix. A team might review routine updates weekly and keep a separate emergency path for a relevant exploited issue. Set the deadline from exposure, impact and the time needed to deploy safely.</p>
<p>Before the change, record the current artifact and a working recovery path. During the rollout, check the affected feature and the error rate. Afterwards, confirm the fixed build on the last machine and scan again. If you must roll back to an affected version, reopen the finding and document the temporary protection.</p>
<p><strong>How to read the notice at the start of a shift.</strong> Write down three pieces of evidence beside the identifier. First, which build did the supplier say was affected? Second, which build do we actually run? Third, what happens to a user if that component fails? If the notice concerns a library used only by the reporting worker, the booking page may stay available while sensitive reports are still at risk.</p>
<p>Ask the owner to reproduce the normal business operation with the fixed build and synthetic data. A successful package installation tells you very little about whether the application still understands the new version. A report that opens but silently drops a column can create another incident. Compare the output with a known example and verify the permissions on the new artifact.</p>
<p>For the handover, record the time of the next check and the reason for any exception. An exception without an expiry can keep a known issue open indefinitely. The <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">DevSecOps lesson on ownership and deadlines</a> covers the ticket workflow.</p>
<h3>Common mistakes</h3>
<p>A team closes the ticket as soon as the build passes. The old image can still be running on a worker or on a machine that missed the rollout. Require deployment evidence before closing.</p>
<p>Another team ignores a fix because the package version appears unchanged. Check the vendor's patched build information. Conversely, a newer base image does not guarantee that an application dependency has been replaced.</p>
<h3>When volume grows tenfold</h3>
<p>At hundreds of services, group affected instances by artifact and owner. Track the oldest unpatched deployment and the fraction of the fleet with a current inventory. A dashboard showing zero findings is misleading if only half the fleet has reported.</p>
<h3>Abuse and defence</h3>
<p>A forged advisory or unauthorised package can turn a rushed update into a supply-chain incident. Confirm the source of the notice and the artifact, use approved repositories and retain the build record. Test the update on isolated data before widening its reach.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many entries remain after the website update?</p>
<details><summary>See the count</summary><p>Two remain. The worker still uses renderer 1.0 and the batch image still uses parser 3.0.</p></details>
<p><strong>Advanced.</strong> Add a second scheduled job using image B. Update only the original worker and website.</p>
<details><summary>One solution</summary><p>Append a row with a new service name and the same image and renderer version as the worker. The first review finds four entries. After both updates, two remain, the added job and the batch parser.</p></details>
<p><strong>LabFlow.</strong> Choose a running image and list the services and jobs that use it. Define evidence for a fixed build and the check that would prevent closing a ticket too early.</p>
<h3>Check your understanding</h3>
<p>1. Which record connects a finding to a running worker? A. The deployed image inventory. B. The branch name. C. A meeting note.</p>
<details><summary>Answer</summary><p>A identifies the artifact in use. B and C cannot establish what the worker runs.</p></details>
<p>2. What does a KEV listing signal? A. A price change. B. Evidence of exploitation. C. A successful rollout.</p>
<details><summary>Answer</summary><p>B explains why it affects priority. A and C are unrelated.</p></details>
<p>3. The website is fixed and the worker is not. What remains? A. No risk. B. Only a display issue. C. An affected deployment.</p>
<details><summary>Answer</summary><p>C follows from the inventory. A and B overlook the worker.</p></details>
<p>4. What is needed after rollback to an affected version? A. Reopen the finding. B. Delete the inventory. C. Close the ticket.</p>
<details><summary>Answer</summary><p>A reflects the renewed exposure. B removes evidence and C hides the remaining work.</p></details>
<h3>At an interview</h3>
<p><strong>“Which vulnerability would you patch first?”</strong></p>
<p>“I'd check the vendor notice, known exploitation and exposure of the deployed build. I'd prioritise the issue with the strongest evidence of risk to our service and explain the decision to the other owners.”</p>
<p><strong>“How do you prove a fix reached production?”</strong></p>
<p>“I'd compare running image identifiers with the reviewed build, include scheduled jobs and check the affected operation. Then I'd rescan and account for any missing instances.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Lesson 8.2</a> looks at protecting a service while a fix is being prepared.</p>
`,
  vi: `
<p class="lead">Chiều thứ sáu, đội đóng phiếu bảo mật sau khi cập nhật một gói trong ứng dụng web. Thứ hai cảnh báo lại hiện. Worker tạo báo cáo vẫn chạy ảnh cũ. Phiếu trỏ tới kho mã, còn rủi ro nằm ở dịch vụ đang chạy.</p>
<p>Bạn sẽ nối thông báo với đúng phần mềm đang dùng, chọn bản vá cần ưu tiên trong giờ bảo trì đầu tiên và chứng minh thay đổi đã tới từng máy bị ảnh hưởng.</p>
<h3>Cảnh báo cho biết gì?</h3>
<p>Mã CVE nhận diện một lỗ hổng được mô tả công khai. Nó giúp nối thông báo nhà cung cấp, kết quả máy quét và phiếu công việc. Bắt đầu từ phiên bản bị ảnh hưởng và bản dựng đã vá do nhà cung cấp công bố. Kiểm đúng sản phẩm và nguồn gói. Bản phân phối có thể đưa bản vá về nhánh cũ mà vẫn giữ nhãn phiên bản gốc.</p>
<p>CVSS là cách mô tả mức nghiêm trọng kỹ thuật. Đọc điểm cùng phiên bản hệ thống chấm và các giả định. Điểm cao có thể khiến bạn xem kỹ hơn. Nó chưa cho biết dịch vụ có dùng thành phần ấy hay gói của bản phân phối đã được vá chưa.</p>
<p>Danh mục Known Exploited Vulnerabilities (KEV) của CISA ghi các lỗ hổng có bằng chứng đã bị khai thác. Có tên trong danh mục là lý do mạnh để rà mức phơi nhiễm sớm. Vắng tên chưa chứng minh an toàn. Đối chiếu mục chính thức với thông báo của nhà cung cấp để xem sản phẩm nào bị ảnh hưởng và cần làm gì.</p>
<pre><code class="language-text">thông báo → phiên bản liên quan → danh mục đang chạy → phụ trách
                                      ↓
                         ưu tiên → thử → triển khai → kiểm</code></pre>
<p>Giả sử một lỗi có điểm 9,2 trong tiến trình lô xử lý dữ liệu giả. Lỗi khác có điểm 7,1, nằm trong danh mục đã bị khai thác và liên quan đường đặt phòng công khai. Mình sẽ kiểm đường đặt phòng trước và ghi lý do. Lỗi trong lô vẫn cần người phụ trách và hạn xử lý.</p>
<h3>Thực sự đang chạy gì?</h3>
<p>Danh mục thành phần phần mềm (software bill of materials, SBOM) liệt kê các thành phần trong sản phẩm dựng. Tệp khoá phụ thuộc mô tả thứ dự kiến cài. Ảnh đang chạy có thể chứa gói hệ điều hành, môi trường chạy và phụ thuộc không có trong tệp ấy. Gắn danh mục với mã ảnh bất biến và bản ghi triển khai.</p>
<p>Cách tạo SBOM đã có ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">DevSecOps 7.1</a>. Người trực cần biết bao nhiêu máy còn dùng sản phẩm bị ảnh hưởng và đội nào thay được từng máy.</p>
<p>Giả sử mười hai máy phục vụ web và bốn máy chạy việc nền. Nếu ảnh web đã vá mà mọi máy nền còn lỗi, đội đã thay mười hai trên mười sáu máy, tức 75%. Phần tư còn lại có thể chứa tiến trình duy nhất đọc được toàn bộ báo cáo sinh viên.</p>
<h3>So danh mục với thông báo tại máy</h3>
<p>Bài thử dùng tên thành phần và thông báo giả định. Mã không gọi mạng, không chứa chi tiết lỗ hổng thật. Hai dòng có nhãn listed đại diện cho tín hiệu ưu tiên. Mã so đúng phiên bản mẫu. Công cụ thật phải hiểu khoảng phiên bản và mã bản dựng của nhà cung cấp.</p>
<p>Lưu mã thành <code>va-loi.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Worker và trang web đều chứa cùng bộ dựng giao diện. Lần đầu tìm được ba mục dịch vụ bị ảnh hưởng. Chỉ thay web thì còn hai. Thay worker xong vẫn còn bộ phân tích trong ảnh chạy lô. Thông báo lặp lại mô tả một lỗi ở hai nơi triển khai. Đếm cả số lỗi lẫn số nơi chịu ảnh hưởng.</p>
<p>Luật xếp danh sách đưa các mục đã được liệt kê lên trước, rồi xếp theo điểm. Thứ tự giữa các dịch vụ cùng hạng không có ý nghĩa đặc biệt. Khi làm thật, dùng mức phơi nhiễm và thiệt hại do chờ để chọn việc trước.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Câu truy vấn sau giả định có danh mục nội bộ ghi ảnh đang triển khai và kết quả rà thành phần. Nó gom các máy đang chạy theo ảnh hiện tại. Ảnh chưa quét cần được chú ý dù lần quét bản trước không có phát hiện.</p>
<!-- real -->
<p>So số đếm với bộ điều khiển triển khai. Nếu báo mười sáu máy sẵn sàng mà danh mục có mười lăm, hãy điều tra máy thiếu. Kiểm riêng việc đặt lịch chưa chạy lúc truy vấn.</p>
<p>Vá hệ điều hành thì theo đường cập nhật của nhà cung cấp, xem tiến trình hoặc nhân đang chạy có cần thay không. Với container, dựng từ ảnh nền đã duyệt, quét ảnh mới rồi thay máy đang chạy. Với npm, cập nhật phụ thuộc cùng tệp khoá và thử ứng dụng. Xem <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1</a> về cách đọc báo cáo npm.</p>
<h3>Chọn giờ vá</h3>
<p>Cửa sổ vá (patch window) là khoảng đã thống nhất để thử và triển khai. Đội có thể rà cập nhật thường lệ hằng tuần và giữ đường khẩn cho lỗi liên quan đã bị khai thác. Chọn hạn từ mức phơi nhiễm, tác động và thời gian cần để triển khai an toàn.</p>
<p>Trước lúc đổi, ghi sản phẩm hiện tại và cách phục hồi đã thử. Trong lúc triển khai, kiểm tính năng chịu ảnh hưởng và tỉ lệ lỗi. Sau đó xác nhận bản đã vá trên máy cuối rồi quét lại. Nếu phải lùi về bản còn lỗi, mở lại phiếu và ghi biện pháp bảo vệ tạm thời.</p>
<p><strong>Cách đọc thông báo đầu ca.</strong> Ghi ba bằng chứng cạnh mã lỗi. Hãng nói bản nào bị ảnh hưởng? Mình đang chạy bản nào? Thành phần ấy hỏng thì người dùng chịu hậu quả gì? Nếu thư viện chỉ có trong worker báo cáo, trang đặt phòng vẫn có thể hoạt động trong khi báo cáo nhạy cảm gặp rủi ro.</p>
<p>Nhờ người phụ trách chạy thao tác nghiệp vụ bình thường trên bản đã vá với dữ liệu giả. Cài gói thành công chưa cho biết ứng dụng hiểu bản mới không. Báo cáo mở được mà âm thầm mất một cột có thể gây sự cố khác. So đầu ra với mẫu đã biết và kiểm quyền của sản phẩm dựng mới.</p>
<p>Khi bàn giao, ghi giờ kiểm tiếp theo và lý do chấp nhận ngoại lệ. Ngoại lệ không có hạn có thể khiến lỗi tồn mãi. Phần quản lý phiếu đã có ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">DevSecOps 10.1</a>.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội đóng phiếu khi bản dựng vừa qua kiểm tra. Ảnh cũ có thể còn ở worker hoặc máy lỡ cập nhật. Hãy yêu cầu bằng chứng triển khai trước khi đóng.</p>
<p>Đội khác bỏ qua bản vá vì phiên bản gói trông như cũ. Kiểm mã bản dựng đã sửa của nhà cung cấp. Ngược lại, ảnh nền mới hơn chưa bảo đảm phụ thuộc ứng dụng đã được thay.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Hàng trăm dịch vụ cần gom máy bị ảnh hưởng theo ảnh và người phụ trách. Theo dõi bản chưa vá lâu nhất và tỉ lệ máy có danh mục mới. Bảng hiện không phát hiện nào dễ gây hiểu lầm nếu chỉ nửa số máy báo về.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Thông báo giả hoặc gói không được phép có thể biến đợt vá gấp thành sự cố chuỗi cung ứng. Xác minh nguồn thông báo và sản phẩm dựng, dùng kho đã duyệt và giữ bản ghi dựng. Thử cập nhật với dữ liệu cô lập trước khi mở rộng.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Sau khi cập nhật web, còn bao nhiêu mục?</p>
<details><summary>Xem kết quả</summary><p>Còn hai. Worker vẫn dùng renderer 1.0 và ảnh chạy lô còn parser 3.0.</p></details>
<p><strong>Nâng cao.</strong> Thêm việc theo lịch dùng ảnh B. Chỉ cập nhật worker ban đầu và web.</p>
<details><summary>Xem cách làm</summary><p>Thêm dòng có tên dịch vụ mới, cùng ảnh và phiên bản renderer với worker. Lần đầu có bốn mục. Sau hai lần đổi còn hai, gồm việc mới và bộ phân tích chạy lô.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn ảnh đang chạy rồi liệt kê dịch vụ và việc nền dùng nó. Ghi bằng chứng bản đã vá và phép kiểm ngăn đóng phiếu quá sớm.</p>
<h3>Tự kiểm tra</h3>
<p>1. Bản ghi nào nối cảnh báo với worker đang chạy? A. Danh mục ảnh triển khai. B. Tên nhánh. C. Biên bản họp.</p>
<details><summary>Đáp án</summary><p>A nhận diện sản phẩm đang dùng. B và C chưa chứng minh worker chạy gì.</p></details>
<p>2. KEV cho biết gì? A. Đổi giá. B. Có bằng chứng khai thác. C. Triển khai thành công.</p>
<details><summary>Đáp án</summary><p>B giải thích lý do ưu tiên. A và C không liên quan.</p></details>
<p>3. Web đã vá, worker chưa. Còn gì? A. Hết rủi ro. B. Chỉ lỗi hiển thị. C. Một nơi chịu ảnh hưởng.</p>
<details><summary>Đáp án</summary><p>C theo danh mục. A và B bỏ qua worker.</p></details>
<p>4. Lùi về bản còn lỗi thì làm gì? A. Mở lại phiếu. B. Xoá danh mục. C. Đóng phiếu.</p>
<details><summary>Đáp án</summary><p>A phản ánh rủi ro trở lại. B xoá bằng chứng, C che việc còn dở.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em vá lỗ hổng nào trước?”</strong></p>
<p>“Em xem thông báo hãng, bằng chứng khai thác và mức phơi nhiễm của bản đang chạy. Em ưu tiên lỗi có bằng chứng rủi ro lớn nhất với dịch vụ rồi giải thích quyết định cho các đội khác.”</p>
<p><strong>“Em chứng minh bản vá đã lên hệ thống thật thế nào?”</strong></p>
<p>“Em so mã ảnh đang chạy với bản đã duyệt, tính cả việc đặt lịch và kiểm thao tác chịu ảnh hưởng. Sau đó em quét lại và tìm những máy chưa báo về.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Bài 8.2</a>, bạn sẽ bảo vệ dịch vụ trong lúc chuẩn bị bản vá.</p>
`,
});
