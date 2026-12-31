import { bai, code } from './s03-bai.mjs';

const example = `
const required = ['identity', 'directory', 'console'];

export async function preflight(route, expected) {
  for (const key of required) {
    if (!await route.probe(key)) throw Error(key);
  }
  const actual = await route.readTarget();
  if (actual !== expected) throw Error('wrong target');
  return actual;
}
`;

export default bai({
  title: "12.1 — Meta, October 2021: a backbone command, DNS that withdrew itself, and out-of-band access|||12.1 — Meta, 10/2021: một lệnh trên mạng xương sống, DNS tự rút lui, và đường vào ngoài băng",
  slug: "vhl-12-1-meta-2021",
  description: "Lần theo mạng xương sống, DNS và đường quản trị của Meta, rồi kiểm khả năng phục hồi khi mất một phụ thuộc chung.",
  file: "meta-2021.py",
  output: `
preflight ready ready
primary missing_directory online False
spare missing_directory online False
spare wrong_target online False
spare ready online True
verify True ready
`,
  real: { en: code('javascript', example), vi: code('javascript', example) },
  en: `
<p class="lead">A network engineer opens the recovery console after a link fails. The browser redirects to the company's sign-in page. That page needs a directory lookup across the failed link. A second console has a different address and presents exactly the same sign-in page. The team has two entrances and no way to use either.</p>
<p>You will trace how a loss of connectivity can make healthy machines unreachable. Then you will build a preflight check, a small test that tells an operator whether the recovery path is usable before attempting a change.</p>
<h3>What Meta reported</h3>
<p>The account here comes from <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/">Meta Engineering's description of the October 4 outage</a>. It gives the date in 2021 without a clock time or a time zone for the maintenance command. The story at the beginning of this lesson is a separate example.</p>
<p>The backbone is the network that connects the computing facilities. A request may enter at a small site near the user, travel to a larger facility for processing and come back along that route. Maintaining the network can involve taking part of it out of use while work proceeds.</p>
<p>During routine maintenance, a command intended to assess available capacity ended up disconnecting backbone links across the world. A tool meant to examine commands and prevent harmful changes had a defect. It failed to stop this particular command.</p>
<pre><code class="language-text">user → nearby facility → backbone → data centre
            ↓               ×
        DNS server → connectivity check
            ↓
       withdraw route announcement</code></pre>
<p>The Domain Name System, or DNS, answers questions about names and addresses. An authoritative server supplies the answer for a zone it serves. Before a client can ask that server anything, packets need a route to the server's own address.</p>
<p>The Border Gateway Protocol, or BGP, lets networks announce which destinations they can reach. Meta's DNS sites withdrew their announcements when they lost contact with the data centres. That health decision made the name servers unreachable from outside even though they were still operating.</p>
<p>A local check can make sense while a global consequence is surprising. Imagine a driver who stops advertising a route when a bridge closes. If every route relies on the same bridge, every driver can make the same decision at once. Ask what common dependency informs the individual health checks.</p>
<h3>How the repair path disappeared</h3>
<p>Meta described losing ordinary access and out-of-band access. Out-of-band means a management path separate from the normal service route. DNS failures also affected internal tools used to investigate and fix problems. Engineers had to go to the sites, where secure access procedures took additional time.</p>
<p>The report describes a careful return to service. A sudden return of traffic could put caches and electrical systems under stress. Previous drills had given the team experience with large failures, although the global backbone had never been taken out in those exercises.</p>
<p>For a short account of the response, see <a href="/courses/incident-response/learn?lessonSlug=ir-12-4-facebook-2021">the incident response lesson</a>. Our next step is an inference for another system. Draw the dependencies of each repair tool and check whether the path survives the condition that makes you need it.</p>
<h3>Count independent ways in</h3>
<p>Suppose two management consoles both need a directory and one of them also needs a separate identity service. Try a failure of the directory. Subtract the two affected routes from the two available routes and you have zero. A third address using that same directory would still leave zero.</p>
<p>Now give one console an independent way to resolve the target in a private rehearsal environment. With the shared directory missing, one route remains. Check that the alternate identity service is reachable too. Independence is a property of the entire journey from sign-in to the operation.</p>
<h3>Rehearse a preflight check</h3>
<p>The Python lab models a directory, identity check and console with small files in a temporary folder. The online marker stands for a repaired link. The preflight function checks the three files and reads the expected target from the console before any change.</p>
<p>First both routes pass. The script then removes only its own directory markers. The primary and spare both lose their lookup. Next the spare gets a separate lookup and receives a request for the wrong target. Finally the driver supplies the right target and verifies the repair.</p>
<p>Try <code>python3 meta-2021.py --check</code> first. This stops after checking both routes without simulating the loss. The normal run repeats that check and tests what happens afterwards. There is no network connection or real login. Use Ctrl+C to stop or place a file named STOP in the working directory to cancel at a checkpoint. The temporary folder is cleaned up on exit, including when the script stops early.</p>
<p>Save this as <code>meta-2021.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>The first two attempts after the disturbance leave the link offline. Restoring a lookup alone still leaves the wrong target blocked. The final attempt reaches the intended console and sets the online marker. The last line confirms that the marker exists and the route still passes its check.</p>
<p>The experiment gives a useful counterexample to the claim that a successful preflight at the start of the day is enough. Both routes passed when the shared dependency was healthy.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This JavaScript check belongs in an authorised management client. The route object represents a specific connection, with read-only probes for each dependency. Bind the target read to the session that would perform the operation. A new connection may reach a different machine.</p>
<p>Run it with an isolated adapter that returns false for the directory probe. The function should throw before reading the target. Let the probes pass and return a different target. Verify that the caller still refuses the operation. Repeat with the correct identity and inspect the audit record.</p>
<p>If the action changes networking, validate the proposed scope separately. For example, compare the list of links that would be affected with the approved set. Require a second review if removing those links would leave a site with no management route.</p>
<h3>What happens after access returns?</h3>
<p>In a hypothetical booking application, suppose the origin can handle 400 reads per second and the cache normally answers three quarters of requests. At 800 requests per second the origin normally sees 200. With a cold cache it could see all 800, twice its capacity.</p>
<p>Bring back a small group first and watch the origin rate as well as the public response time. A fast recovery check against one warm page tells you little about the cost of rebuilding a whole catalogue.</p>
<h3>Common mistakes</h3>
<p>An engineer checks a management server from inside the same network and assumes it will be reachable from outside. A shared route can disappear before that server has any reason to report a fault. Run the check from the place the operator will actually use.</p>
<p>Another team gives the rescue account broad permanent access to save time. That increases everyday exposure. Rehearse the approval and expiry process so the time required is known before a failure.</p>
<h3>When volume grows tenfold</h3>
<p>Map management dependencies by region and provider. Ten sites with independent consoles can still share a single directory. Rotate exercises across sites and record how many can be reached during each simulated loss.</p>
<h3>Abuse and defence</h3>
<p>Treat emergency access as a sensitive operation. Restrict it to named roles, require an independent approval and record the target and duration. Test revocation and audit delivery after connectivity returns.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which check stops the attempt to repair lab-B?</p>
<details><summary>Read the output</summary><p>The spare can find its directory again but the console identifies lab-A. The wrong_target result leaves online false.</p></details>
<p><strong>Advanced.</strong> Remove the spare's identity marker just before its final attempt. Predict the result.</p>
<details><summary>Try the change</summary><p>Delete only the temporary spare identity file in the fixture. The check returns missing_identity and the final verification reports false. Restoring the directory alone cannot supply identity.</p></details>
<p><strong>LabFlow.</strong> Draw the route from the on-call engineer to a read-only health check. Mark shared dependencies and choose one to remove in a private rehearsal.</p>
<h3>Check your understanding</h3>
<p>Why could healthy name servers become unreachable? A. Their route announcements disappeared. B. Their files were deleted. C. Their clocks stopped.</p>
<details><summary>Answer</summary><p>A follows from the connectivity check. B and C are unrelated explanations absent from the report.</p></details>
<p>What tests the spare most directly? A. Counting consoles. B. Checking a different URL. C. Using it during loss of the shared lookup.</p>
<details><summary>Answer</summary><p>C exercises the dependency. A counts entrances and B changes the address without proving independence.</p></details>
<p>When should the client confirm target identity? A. Only during installation. B. On the session about to act. C. After making the change.</p>
<details><summary>Answer</summary><p>B checks the current connection. A can be stale and C discovers an error too late.</p></details>
<p>Why reopen gradually? A. To limit the return of demand. B. To replace the directory. C. To shorten names.</p>
<details><summary>Answer</summary><p>A protects the recovering service. B and C have no direct effect on returning traffic.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you test emergency access?”</strong></p>
<p>I'd list every service needed to sign in and reach the target. In a private environment I'd remove a shared dependency and have the on-call engineer perform a read-only check through the spare.</p>
<p><strong>“Would you relax security to recover faster?”</strong></p>
<p>I'd measure how long the approved emergency path takes and rehearse it. If approval is slow, I'd work on that process with the security team and retain the controls on who can act.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">Next lesson</a> examines a different kind of shared dependency in an update.</p>
<h3>Where would LabFlow intervene?</h3>
<table><tr><th>Point</th><th>Control</th><th>Evidence</th></tr>
<tr><td>Before a change</td><td>Check remaining routes</td><td>An isolated site is rejected</td></tr>
<tr><td>At sign-in</td><td>Exercise the spare independently</td><td>A read succeeds during lookup loss</td></tr>
<tr><td>On reopening</td><td>Admit a small group</td><td>Origin load stays within capacity</td></tr></table>
`,
  vi: `
<p class="lead">Một đường mạng vừa đứt, bạn trực mở bảng điều khiển để sửa. Trình duyệt chuyển sang trang đăng nhập của công ty. Trang ấy cần tra danh bạ qua chính đường vừa đứt. Bảng điều khiển dự phòng có địa chỉ khác nhưng vẫn đưa bạn tới trang đăng nhập đó. Cả đội có hai cửa mà chẳng vào được cửa nào.</p>
<p>Bạn sẽ lần theo cách một sự cố kết nối khiến máy vẫn chạy mà không ai gọi tới được. Sau đó mình viết phép kiểm trước khi thao tác (preflight) để biết đường phục hồi có dùng được hay không.</p>
<h3>Meta kể lại chuyện gì?</h3>
<p>Phần sự kiện dưới đây dựa vào <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/">bài của Meta Engineering về sự cố ngày 04/10/2021</a>. Bài ghi ngày nhưng không nêu giờ hay múi giờ của lệnh bảo trì. Chuyện mở đầu là ví dụ riêng để mình hình dung tình huống.</p>
<p>Mạng xương sống (backbone) nối các cơ sở tính toán với nhau. Yêu cầu từ điện thoại có thể vào một cơ sở nhỏ gần người dùng, đi tiếp tới trung tâm lớn để xử lý rồi quay về theo đường ấy. Khi bảo trì, đội vận hành có thể tạm rút một phần mạng ra để làm việc.</p>
<p>Trong một lần bảo trì thường lệ, lệnh dùng để đánh giá năng lực còn sẵn của mạng lại khiến các kết nối trên mạng xương sống bị ngắt trên toàn cầu. Hệ thống có công cụ kiểm lệnh để ngăn thay đổi nguy hiểm. Một lỗi trong công cụ ấy khiến lệnh vẫn được thực hiện.</p>
<pre><code class="language-text">Người dùng → cơ sở gần nhất → mạng xương sống → trung tâm dữ liệu
                    ↓                 ×
                 máy DNS → kiểm kết nối
                    ↓
              rút quảng bá đường đi</code></pre>
<p>Hệ thống tên miền (DNS) trả lời câu hỏi về tên và địa chỉ. Máy chủ DNS có thẩm quyền (authoritative server) cung cấp câu trả lời cho vùng tên mà nó quản lý. Muốn hỏi được máy ấy, gói tin trước hết phải tìm được đường tới địa chỉ của chính nó.</p>
<p>Giao thức BGP (Border Gateway Protocol) giúp các mạng báo cho nhau biết có thể đi tới những đích nào. Khi không liên lạc được với trung tâm dữ liệu, các điểm DNS của Meta rút quảng bá đường đi. Thế là bên ngoài không tới được máy DNS dù máy vẫn hoạt động.</p>
<p>Một quyết định hợp lý ở từng điểm có thể dẫn tới kết quả bất ngờ khi mọi điểm cùng làm. Bạn cứ hình dung tài xế ngừng nhận khách đi qua cầu khi cầu đóng. Nếu tuyến nào cũng qua chiếc cầu ấy thì mọi tài xế đều ngừng nhận khách cùng lúc. Hãy xem các phép kiểm ở từng nơi dựa vào thứ gì chung.</p>
<h3>Vì sao đường vào để sửa cũng mất?</h3>
<p>Meta cho biết cả đường truy cập bình thường lẫn đường ngoài băng đều mất. Đường ngoài băng (out-of-band) là đường quản trị tách khỏi đường phục vụ thông thường. Việc mất DNS còn ảnh hưởng tới nhiều công cụ nội bộ dùng để tìm và sửa lỗi. Kỹ sư phải tới tận nơi, mất thêm thời gian làm thủ tục truy cập an toàn.</p>
<p>Báo cáo kể đội vận hành cho dịch vụ trở lại thận trọng. Nếu lưu lượng quay về cùng lúc, cả bộ nhớ đệm lẫn hệ thống điện đều có thể chịu áp lực lớn. Những buổi diễn tập trước đã giúp đội có kinh nghiệm xử lý sự cố lớn, dù họ chưa từng thử mất cả mạng xương sống toàn cầu.</p>
<p>Bạn có thể đọc thêm <a href="/courses/incident-response/learn?lessonSlug=ir-12-4-facebook-2021">bài về cách ứng phó sự cố này</a>. Phần tiếp theo là suy luận của mình cho hệ thống khác. Hãy vẽ các phụ thuộc của từng công cụ sửa lỗi rồi kiểm xem đường đó còn sống trong đúng tình huống khiến mình phải dùng tới nó hay không.</p>
<h3>Đếm số đường vào thực sự độc lập</h3>
<p>Giả sử hai bảng điều khiển đều cần cùng một danh bạ, một bảng còn cần thêm dịch vụ xác thực riêng. Khi danh bạ mất, lấy hai đường ban đầu trừ hai đường bị ảnh hưởng, bạn còn không đường nào. Thêm địa chỉ thứ ba mà vẫn cần danh bạ ấy thì kết quả vẫn bằng không.</p>
<p>Bây giờ cho một bảng cách tra đích độc lập trong môi trường diễn tập riêng. Khi mất danh bạ chung, bạn còn một đường. Hãy kiểm luôn dịch vụ xác thực riêng có tới được không. Tính độc lập phải kéo dài từ lúc đăng nhập tới lúc thực hiện thao tác.</p>
<h3>Diễn tập phép kiểm trước khi chạy</h3>
<p>Lab Python dùng các tệp nhỏ trong thư mục tạm để tượng trưng cho danh bạ, phép kiểm danh tính và bảng điều khiển. Tệp online tượng trưng cho đường mạng đã sửa. Hàm check kiểm ba tệp và đọc tên đích từ bảng điều khiển trước khi cho thay đổi.</p>
<p>Đầu tiên cả hai đường đều qua. Chương trình bỏ hai tệp danh bạ do nó tạo, khiến cả đường chính lẫn đường dự phòng mất khả năng tra cứu. Sau đó đường dự phòng có danh bạ riêng nhưng lại nhận yêu cầu tới nhầm đích. Đến lần cuối, chương trình đưa đúng tên rồi kiểm lại kết quả.</p>
<p>Bạn có thể chạy <code>python3 meta-2021.py --check</code> trước. Lệnh ấy chỉ kiểm hai đường rồi thoát. Lần chạy đầy đủ kiểm lại từ đầu rồi mới tạo lỗi. Mọi thứ diễn ra trên tệp mẫu, không có đăng nhập hay kết nối mạng. Nhấn Ctrl+C để ngừng hoặc đặt tệp STOP trong thư mục chạy để dừng ở điểm kiểm. Chương trình dọn thư mục tạm cả khi thoát sớm.</p>
<p>Lưu mã vào <code>meta-2021.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Hai lần thử sau khi mất danh bạ đều để đường mạng ở trạng thái ngắt. Tra được địa chỉ rồi mà sai đích thì vẫn bị chặn. Đến khi gặp đúng bảng điều khiển, chương trình mới tạo tệp online. Dòng cuối xác nhận tệp đã có và đường dự phòng vẫn qua phép kiểm.</p>
<p>Bạn vừa thấy một trường hợp mà kiểm đầu ngày thôi chưa đủ. Lúc phụ thuộc chung còn khoẻ, cả hai đường đều trả về ready.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Đoạn JavaScript này dùng trong chương trình quản trị đã cấp quyền. Đối tượng route đại diện cho một kết nối cụ thể, có phép kiểm chỉ đọc cho từng phụ thuộc. Hãy đọc tên đích ngay trên phiên sắp dùng để làm việc. Mở kết nối mới có thể dẫn bạn tới máy khác.</p>
<p>Thử với bộ giả lập trả về false khi kiểm danh bạ. Hàm cần báo lỗi trước khi đọc tên đích. Sau đó cho các phép kiểm qua nhưng trả về tên khác. Kiểm xem bên gọi có tiếp tục từ chối thao tác không. Lặp lại với đúng danh tính rồi xem bản ghi kiểm toán.</p>
<p>Nếu thao tác đổi mạng, hãy kiểm riêng phạm vi định thay đổi. Chẳng hạn, so các đường sẽ bị tác động với danh sách đã duyệt. Nếu rút những đường ấy khiến một cơ sở mất hết đường quản trị, yêu cầu thêm người xem lại.</p>
<h3>Khi đã vào được thì làm gì tiếp?</h3>
<p>Giả sử máy gốc của ứng dụng đặt phòng phục vụ được 400 lượt đọc mỗi giây. Bộ nhớ đệm thường trả lời ba phần tư số lượt. Với 800 lượt tới mỗi giây, máy gốc nhận 200. Nếu bộ nhớ đệm trống, cả 800 lượt có thể vào máy gốc, gấp đôi sức phục vụ.</p>
<p>Mở lại cho một nhóm nhỏ rồi theo dõi cả lượng gọi xuống máy gốc lẫn thời gian trả lời bên ngoài. Một trang đã có sẵn trong bộ nhớ đệm trả nhanh chưa nói lên chi phí dựng lại cả danh mục phòng.</p>
<h3>Lỗi hay gặp</h3>
<p>Có bạn kiểm máy quản trị từ bên trong cùng mạng rồi nghĩ bên ngoài cũng tới được. Đường chung có thể mất trước khi máy ấy thấy bất kỳ lỗi nào. Hãy chạy phép kiểm từ nơi người trực sẽ thực sự kết nối.</p>
<p>Có đội cấp quyền rộng vĩnh viễn cho tài khoản cứu hộ vì muốn tiết kiệm thời gian. Như vậy rủi ro tăng trong mọi ngày còn lại. Diễn tập cả bước duyệt và hết hạn để biết trước cần bao lâu.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Vẽ phụ thuộc quản trị theo vùng và nhà cung cấp. Mười cơ sở có bảng điều khiển riêng vẫn có thể dùng chung một danh bạ. Luân phiên thử từng nơi và ghi số cơ sở còn vào được khi mỗi phụ thuộc mất đi.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Đường vào khẩn cấp cần vai được chỉ định, người duyệt độc lập và bản ghi về đích cùng thời gian sử dụng. Thử thu hồi quyền và kiểm nhật ký có chuyển tới nơi lưu sau khi mạng trở lại.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Phép kiểm nào chặn lượt sửa lab-B?</p>
<details><summary>Xem kết quả</summary><p>Đường dự phòng đã tra được danh bạ nhưng bảng điều khiển báo lab-A. Kết quả wrong_target giữ online ở False.</p></details>
<p><strong>Nâng cao.</strong> Bỏ tệp identity của đường dự phòng ngay trước lần thử cuối. Dự đoán kết quả.</p>
<details><summary>Xem cách làm</summary><p>Chỉ bỏ tệp identity của spare trong thư mục tạm. Hàm trả missing_identity, phép kiểm cuối báo False. Có danh bạ vẫn chưa đủ để xác nhận danh tính.</p></details>
<p><strong>Áp vào LabFlow.</strong> Vẽ đường từ người trực tới một phép kiểm chỉ đọc. Đánh dấu phụ thuộc chung rồi chọn một thứ để tạm bỏ trong môi trường riêng.</p>
<h3>Tự kiểm tra</h3>
<p>Vì sao máy DNS vẫn chạy mà bên ngoài không tới được? A. Quảng bá đường đi bị rút. B. Tệp bị xoá. C. Đồng hồ ngừng chạy.</p>
<details><summary>Đáp án</summary><p>A đúng theo phép kiểm kết nối. B và C là giả thuyết khác, báo cáo không nêu hai chuyện ấy.</p></details>
<p>Cách nào kiểm đường dự phòng sát nhất? A. Đếm bảng điều khiển. B. Xem địa chỉ có khác. C. Thử dùng khi mất danh bạ chung.</p>
<details><summary>Đáp án</summary><p>C thử đúng phụ thuộc cần kiểm. A đếm số cửa, B chỉ cho biết tên cửa khác nhau.</p></details>
<p>Khi nào nên xác nhận danh tính đích? A. Chỉ lúc cài máy. B. Trên phiên sắp thao tác. C. Sau khi đổi xong.</p>
<details><summary>Đáp án</summary><p>B kiểm kết nối hiện tại. A có thể đã cũ, còn C phát hiện nhầm đích quá muộn.</p></details>
<p>Vì sao mở lại từng nhóm? A. Để khống chế lượng tải quay về. B. Để thay danh bạ. C. Để rút ngắn tên.</p>
<details><summary>Đáp án</summary><p>A giúp bảo vệ dịch vụ đang hồi phục. B và C không trực tiếp điều chỉnh lượng người quay lại.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Em sẽ thử đường vào khẩn cấp thế nào?”</strong></p>
<p>Em liệt kê các dịch vụ cần để đăng nhập và tới đích. Trong môi trường riêng, em bỏ một phụ thuộc chung rồi nhờ người trực làm phép kiểm chỉ đọc qua đường dự phòng.</p>
<p><strong>“Em có nới bảo mật để vào nhanh hơn không?”</strong></p>
<p>Em bấm giờ đường khẩn cấp đã được duyệt rồi diễn tập lại. Nếu phần duyệt lâu, em cùng đội bảo mật sửa quy trình ấy và giữ kiểm soát ai được thao tác.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">Bài kế tiếp</a> sẽ xem một phụ thuộc chung khác trong quá trình cập nhật.</p>
<h3>Nếu là LabFlow thì chặn ở đâu?</h3>
<table><tr><th>Điểm chặn</th><th>Cách làm</th><th>Bằng chứng</th></tr>
<tr><td>Trước khi đổi mạng</td><td>Kiểm đường còn lại</td><td>Lệnh cô lập cơ sở bị chặn</td></tr>
<tr><td>Lúc đăng nhập</td><td>Thử đường riêng</td><td>Vẫn đọc được khi mất danh bạ</td></tr>
<tr><td>Khi mở lại</td><td>Cho từng nhóm vào</td><td>Máy gốc chịu được tải</td></tr></table>
`,
});
