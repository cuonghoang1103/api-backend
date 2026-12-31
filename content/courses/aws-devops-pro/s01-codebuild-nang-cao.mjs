import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const codebuildNangCao = bai({
  lead: ['A month later LabFlow has grown to four components, and each push takes eighteen minutes to build. Every run downloads the same libraries. When a test fails, developers scroll through two thousand log lines to find its name. And the integration tests can’t reach the database at all, because it sits in a private network. You’ll work through these three complaints with caching, test reports, parallel builds and a VPC connection, and then look at the risk that comes with building Docker images.',
    'Một tháng sau, LabFlow đã có bốn thành phần và mỗi lần đẩy mã phải chờ dựng mười tám phút. Lần nào cũng tải lại đúng những thư viện cũ. Có bài kiểm thử hỏng thì phải cuộn hai nghìn dòng nhật ký mới thấy tên nó. Kiểm thử tích hợp còn không chạm được cơ sở dữ liệu, vì nó nằm trong mạng riêng. Bạn sẽ gỡ lần lượt ba lời phàn nàn này bằng bộ nhớ đệm, báo cáo kiểm thử, dựng song song và kết nối VPC, rồi nhìn vào rủi ro đi kèm khi dựng ảnh Docker.'],
  noiDung: [
    h('Keep the ingredients', 'Giữ lại nguyên liệu'),
    p('A clean container is reliable, but it starts with an empty pantry. A cache brings back files that are expensive to fetch and safe to reuse. CodeBuild offers two kinds.',
      'Container sạch thì đáng tin, nhưng nó bắt đầu với cái tủ rỗng. Bộ nhớ đệm (cache) mang trở lại những tệp tải về thì lâu mà dùng lại thì an toàn. CodeBuild có hai loại.'),
    p('A local cache stays on the host that ran the build. It’s quick because nothing travels over the network, and it can hold Git data, Docker layers or directories you choose. The catch is that the next build may land on another host and find nothing. It’s best effort, and it doesn’t work for builds attached to a VPC.',
      'Cache cục bộ nằm lại trên máy vừa chạy lần dựng. Nó nhanh vì không phải truyền qua mạng, giữ được dữ liệu Git, các lớp Docker hoặc thư mục bạn chọn. Cái dở là lần dựng sau có thể rơi vào máy khác và không thấy gì. AWS chỉ cố gắng hết mức chứ không hứa chắc, và loại này không dùng được cho lần dựng gắn vào VPC.'),
    p('An S3 cache is a shared store. Any host can restore it, so it suits projects that build a few times a day. You pay for storage, and unpacking a huge archive can take longer than downloading the packages. Measure both before you keep it.',
      'Cache trên S3 là kho dùng chung. Máy nào cũng lấy lại được, nên hợp với dự án mỗi ngày chỉ dựng vài lần. Bạn trả tiền lưu trữ, và giải nén một gói quá lớn có khi lâu hơn tải lại thư viện. Bạn đo cả hai rồi mới quyết định giữ.'),
    mau('yaml', `cache:
  key: npm-$(codebuild-hash-files package-lock.json)
  fallback-keys:
    - npm-
  paths:
    - /root/.npm/**/*`),
    p('The key is a fingerprint of the lockfile. Same lockfile, same key, instant match. When a library changes, the key changes too and the first fallback prefix finds an older cache, so npm downloads only what’s new. Notice the path: we keep npm’s download folder. <code>npm ci</code> deletes <code>node_modules</code> before installing, so caching that folder would be wasted work.',
      'Khoá đệm là dấu vân tay của tệp khoá phiên bản. Tệp khoá giống nhau thì khoá đệm giống nhau, khớp ngay. Khi có thư viện thay đổi, khoá đệm đổi theo và tiền tố dự phòng tìm ra bản đệm cũ hơn, nên npm chỉ tải phần mới. Để ý đường dẫn: ta giữ thư mục tải về của npm. <code>npm ci</code> xoá <code>node_modules</code> trước khi cài, nên giữ thư mục đó là phí công.'),
    h('Reports instead of scrolling', 'Đọc báo cáo thay vì cuộn nhật ký'),
    p('Most test tools can write their results to a file. Tell CodeBuild where the file is and it draws a page with passed and failed cases, durations and a trend across builds.',
      'Hầu hết công cụ kiểm thử ghi được kết quả ra tệp. Bạn chỉ cho CodeBuild chỗ để tệp, nó dựng một trang có số bài đạt, bài hỏng, thời gian chạy và xu hướng qua nhiều lần dựng.'),
    mau('yaml', `reports:
  labflow-unit:
    files: ["reports/junit.xml"]
    file-format: JUNITXML
  labflow-coverage:
    files: ["reports/cobertura.xml"]
    file-format: COBERTURAXML`),
    p('Reports expire after 30 days, so export the raw files to S3 if an auditor may ask for them. A report also doesn’t enforce anything. If the team wants at least 80% coverage, the test command itself has to exit with an error below that number. The page only shows what happened.',
      'Báo cáo hết hạn sau 30 ngày, nên nếu bên kiểm toán có thể hỏi tới thì bạn xuất tệp gốc sang S3. Báo cáo cũng không tự bắt buộc điều gì. Đội muốn độ phủ ít nhất 80% thì chính lệnh kiểm thử phải trả mã lỗi khi thấp hơn. Trang báo cáo chỉ cho xem chuyện đã xảy ra.'),
    h('Several builds at once', 'Nhiều lần dựng cùng lúc'),
    p('LabFlow has a shared library, an API, a web portal and a worker. Only the library must come first. A batch build lets you say that:',
      'LabFlow có một thư viện chung, một API, một cổng web và một tiến trình nền. Chỉ thư viện là phải xong trước. Dựng theo lô (batch build) cho phép bạn nói đúng điều đó:'),
    mau('yaml', `batch:
  fast-fail: true
  build-graph:
    - identifier: common_lib
      buildspec: common-lib/buildspec.yml
    - identifier: api_service
      buildspec: api/buildspec.yml
      depend-on: [common_lib]
    - identifier: web_portal
      buildspec: web/buildspec.yml
      depend-on: [common_lib]
    - identifier: worker
      buildspec: worker/buildspec.yml
      depend-on: [common_lib]`),
    soDo('A[common_lib: 3 min] --> B[api_service: 6 min]\n  A --> C[web_portal: 5 min]\n  A --> D[worker: 4 min]\n  B --> E[Batch done: 9 min]\n  C --> E\n  D --> E',
      'A[common_lib: 3 phút] --> B[api_service: 6 phút]\n  A --> C[web_portal: 5 phút]\n  A --> D[worker: 4 phút]\n  B --> E[Cả lô xong: 9 phút]\n  C --> E\n  D --> E'),
    p('One after another these take 18 minutes. As a graph they take 9, which is the longest path: 3 plus 6. The bill still covers all 18 machine-minutes. You bought time, and the price didn’t drop. <code>fast-fail</code> stops the other builds once one of them fails.',
      'Chạy nối tiếp thì mất 18 phút. Chạy theo đồ thị thì mất 9 phút, tức đường dài nhất: 3 cộng 6. Hoá đơn vẫn tính đủ 18 phút máy. Bạn mua được thời gian, còn tiền không giảm. <code>fast-fail</code> dừng các lần dựng khác khi có một cái hỏng.'),
    p('There are three other shapes. A build list runs independent builds. A build matrix multiplies options, so Node 22 and 24 with two test suites makes four builds. A fan-out splits one large test suite across machines. Batches need their own role that may start and stop builds, and it has to be separate from the build role. Otherwise a single build could launch others and slip past the limits you set.',
      'Còn ba kiểu nữa. Build list chạy các lần dựng độc lập. Build matrix nhân các lựa chọn, nên Node 22 và 24 với hai bộ kiểm thử thành bốn lần dựng. Fan-out chia một bộ kiểm thử lớn ra nhiều máy. Dựng theo lô cần một role riêng được phép bật và dừng lần dựng, tách khỏi role dựng. Nếu gộp chung, một lần dựng có thể tự khởi động những lần khác và vượt qua giới hạn bạn đặt.'),
    h('Reaching a private database', 'Chạm tới cơ sở dữ liệu trong mạng riêng'),
    p('By default CodeBuild runs outside your VPC, so LabFlow’s private PostgreSQL simply times out. Give the project a VPC, subnets and a security group, and CodeBuild places a network interface (ENI) inside. The database’s security group then allows traffic from the build’s group on port 5432.',
      'Mặc định CodeBuild chạy ngoài VPC của bạn, nên gọi tới PostgreSQL riêng của LabFlow là hết giờ chờ. Khi bạn khai VPC, mạng con và security group cho dự án, CodeBuild đặt một card mạng ảo (ENI) vào bên trong. Security group của cơ sở dữ liệu sau đó cho phép nhóm của máy dựng đi vào cổng 5432.'),
    p('The surprise comes next: the database works and <code>npm ci</code> hangs. That interface never gets a public IP address, so an internet gateway can’t help it, even in a public subnet. Use private subnets with a route to a NAT gateway, or VPC endpoints for the AWS services you need. A NAT gateway costs money every hour, even while nobody builds, so delete it after an experiment.',
      'Bất ngờ nằm ở bước sau: gọi cơ sở dữ liệu thì được mà <code>npm ci</code> lại treo. Card mạng ấy không bao giờ có địa chỉ IP công khai, nên internet gateway không giúp được, dù đặt ở mạng con công khai. Bạn dùng mạng con riêng có đường ra cổng NAT, hoặc VPC endpoint cho những dịch vụ AWS cần tới. Cổng NAT tính tiền từng giờ kể cả khi không ai dựng gì, nên thử xong là phải xoá.'),
    h('Building images carries a risk', 'Dựng ảnh có cái giá về an toàn'),
    p('CodeBuild is already a container, and running a Docker daemon inside it requires privileged mode. That removes much of the wall between the container and its host. Whoever controls the commands also has the project’s role. In 2019, a flaw in runc (CVE-2019-5736) showed that a hostile container could overwrite a program on its host and escape. Extra privilege makes that kind of problem worse.',
      'Bản thân CodeBuild đã là một container, muốn chạy Docker daemon bên trong thì phải bật chế độ đặc quyền. Chế độ này gỡ đi phần lớn bức tường giữa container và máy chủ. Ai điều khiển được các lệnh thì cũng có luôn role của dự án. Năm 2019, một lỗ hổng trong runc (CVE-2019-5736) cho thấy container độc hại có thể ghi đè một chương trình trên máy chủ rồi thoát ra. Thêm đặc quyền thì loại sự cố này càng nặng.'),
    bang([['Project', 'Dự án'], ['Runs for', 'Chạy khi'], ['Privileged', 'Đặc quyền'], ['Role', 'Role']],
      ['labflow-pr', ['Pull requests', 'Có pull request'], ['Off', 'Tắt'], ['Logs and reports only', 'Chỉ nhật ký, báo cáo']],
      ['labflow-image', ['Merged code on main', 'Mã đã gộp vào main'], ['On', 'Bật'], ['Push to one ECR repository', 'Đẩy vào một kho ECR']]),
    p('Splitting the work in two keeps strangers’ code away from the powerful project. CodeBuild can also wait for an approving comment before it builds a pull request, and new webhooks require that for every pull request unless you change it. For faster images, look at the managed Docker server, which keeps layers between builds. If you’d rather avoid privileged mode, test a rootless builder. Be careful with old guides that recommend Kaniko, because Google archived the original project in 2025.',
      'Chia đôi như vậy giữ mã của người lạ tránh xa dự án nhiều quyền. CodeBuild còn biết chờ một bình luận chấp thuận rồi mới dựng pull request, và webhook mới mặc định đòi điều này với mọi pull request trừ khi bạn đổi. Muốn dựng ảnh nhanh hơn, bạn xem Docker server do AWS quản lý, nó giữ các lớp ảnh giữa những lần dựng. Muốn tránh đặc quyền, bạn thử một bộ dựng không cần quyền root. Cẩn thận với hướng dẫn cũ khuyên dùng Kaniko, vì Google đã lưu trữ dự án gốc trong năm 2025.'),
    loi('A build in a VPC can’t download packages, so someone moves it to a public subnet because “public means internet”. It still times out, since the interface has no public IP. The route has to go through NAT or endpoints. Changing subnets only hides that for another afternoon.',
      'Lần dựng trong VPC không tải được gói, có người chuyển nó sang mạng con công khai vì nghĩ “công khai tức là có Internet”. Vẫn hết giờ chờ, vì card mạng không có IP công khai. Đường đi phải qua NAT hoặc endpoint. Đổi mạng con chỉ làm mất thêm một buổi chiều.'),
  ],
  may: true, phut: 35,
  viec: [
    ['LabFlow builds 20 times a day and its test project is attached to a VPC. Choose a cache type and write the <code>cache</code> block.', 'LabFlow dựng 20 lần mỗi ngày và dự án kiểm thử gắn vào VPC. Chọn loại cache rồi viết khối <code>cache</code>.'],
    ['Work out on paper when each build in the graph ends, then compare with the script.', 'Tính trên giấy thời điểm từng lần dựng trong đồ thị kết thúc, rồi so với kết quả của mã.'],
    ['Change the worker so that it also depends on <code>api-service</code>. Predict the new waiting time and the new bill before you run it.', 'Sửa để worker phụ thuộc thêm vào <code>api-service</code>. Đoán thời gian chờ mới và số phút phải trả trước khi chạy.'],
    ['Draw a table for two projects, one for pull requests and one for images: subnet, way out to the internet, privileged mode, role.', 'Kẻ bảng cho hai dự án, một cho pull request, một cho dựng ảnh: mạng con, đường ra Internet, chế độ đặc quyền, role.'],
  ],
  giai: [
    chay(`const { createHash } = require("node:crypto");
const keyOf = (lock) => "npm-" + createHash("sha256").update(lock).digest("hex").slice(0, 8);
const saved = [];
function restore(lock) {
  const key = keyOf(lock);
  if (saved.includes(key)) return key + " exact hit";
  const near = [...saved].reverse().find((k) => k.startsWith("npm-"));
  saved.push(key);
  return key + (near ? " fallback to " + near : " miss, full download");
}
console.log("Mon   ", restore("express@5.1.0"));
console.log("Tue   ", restore("express@5.1.0"));
console.log("Wed   ", restore("express@5.1.0 zod@4.0.5"));
const jobs = {
  "common-lib": { min: 3, needs: [] },
  "api-service": { min: 6, needs: ["common-lib"] },
  "web-portal": { min: 5, needs: ["common-lib"] },
  "worker": { min: 4, needs: ["common-lib"] },
};
const end = {};
const finish = (id) => end[id] ??= Math.max(0, ...jobs[id].needs.map(finish)) + jobs[id].min;
Object.keys(jobs).forEach((id) => console.log(id.padEnd(12), "ends at minute", finish(id)));
const billed = Object.values(jobs).reduce((sum, j) => sum + j.min, 0);
console.log("wait", Math.max(...Object.values(end)), "min | billed", billed, "min | one by one", billed, "min");
const matrix = ["22", "24"].flatMap((node) => ["unit", "e2e"].map((suite) => node + "/" + suite));
console.log("matrix:", matrix.length, "builds", matrix.join(" "));`, `Mon    npm-afeb24a0 miss, full download
Tue    npm-afeb24a0 exact hit
Wed    npm-61b3d536 fallback to npm-afeb24a0
common-lib   ends at minute 3
api-service  ends at minute 9
web-portal   ends at minute 8
worker       ends at minute 7
wait 9 min | billed 18 min | one by one 18 min
matrix: 4 builds 22/unit 22/e2e 24/unit 24/e2e`),
    p('Choose the S3 cache. Local caching isn’t available once the project is attached to a VPC. In the script, Tuesday matches exactly, and on Wednesday the changed lockfile gives a new key and falls back to the old one.',
      'Bạn chọn cache S3, vì dự án đã gắn VPC thì không dùng được cache cục bộ. Trong kết quả, thứ ba khớp đúng khoá. Thứ tư tệp khoá phiên bản thay đổi nên có khoá mới và lùi về bản đệm cũ.'),
    p('When the worker waits for the API too, it starts at minute 9 and ends at 13. The wait grows to 13 minutes and the bill stays at 18. That’s a useful habit to keep: check which dependency lines are real, because each false one costs waiting time.',
      'Khi worker phải chờ thêm API, nó bắt đầu ở phút 9 và xong ở phút 13. Thời gian chờ tăng lên 13 phút, số phút phải trả vẫn là 18. Từ đó có một thói quen nên giữ: xem lại đường phụ thuộc nào là thật, vì mỗi đường thừa đều đổi bằng thời gian chờ.'),
  ],
  tuKiem: [
    [['When does a local cache disappoint?', 'Khi nào cache cục bộ làm bạn thất vọng?'], ['When builds are rare or spread over many hosts, because the next one may start on a machine that has nothing. It’s also unavailable inside a VPC. An S3 cache is slower to fetch, but every host can use it.', 'Khi lần dựng thưa hoặc rải trên nhiều máy, vì lần sau có thể rơi vào máy chưa có gì. Trong VPC cũng không dùng được. Cache S3 lấy về chậm hơn nhưng máy nào cũng dùng được.']],
    [['A batch cuts waiting from 18 to 9 minutes. Does it halve the bill?', 'Dựng theo lô giảm chờ từ 18 xuống 9 phút. Tiền có giảm một nửa không?'], ['No. The same 18 minutes of machine time are used, just side by side. The gain is faster feedback. To lower the bill you need less work, for example through caching or skipping components that didn’t change.', 'Không. Vẫn từng ấy 18 phút máy, chỉ là chạy cạnh nhau. Cái được là phản hồi nhanh hơn. Muốn giảm tiền phải giảm việc, ví dụ dùng cache hoặc bỏ qua thành phần không thay đổi.']],
    [['Why does CodeBuild in a public subnet still have no internet?', 'Vì sao CodeBuild ở mạng con công khai vẫn không ra được Internet?'], ['Its network interface never receives a public IP, and an internet gateway needs one to return traffic. A NAT gateway in the path provides that address. Endpoints avoid the internet entirely for AWS services.', 'Card mạng của nó không bao giờ có IP công khai, mà internet gateway cần địa chỉ đó để đưa gói tin quay về. Cổng NAT trên đường đi cung cấp địa chỉ ấy. Với dịch vụ AWS, endpoint giúp khỏi phải ra Internet.']],
    [['Why keep pull-request tests out of the privileged project?', 'Vì sao không cho kiểm thử pull request chạy trong dự án có đặc quyền?'], ['A pull request can change the buildspec or a test, so it decides what runs. In the privileged project that code would hold the push role and a wider path to the host. A separate project with almost no rights limits the damage.', 'Pull request sửa được buildspec hoặc bài kiểm thử, tức là nó quyết định lệnh nào chạy. Trong dự án có đặc quyền, mã đó cầm luôn role đẩy ảnh và có đường rộng hơn tới máy chủ. Dự án riêng gần như không có quyền thì thiệt hại được giới hạn.']],
  ],
  phongVan: [
    [['Our build takes twenty minutes. Where would you start?', 'Bản dựng của bên anh mất hai mươi phút. Em bắt đầu từ đâu?'], ['“I’d look at the phase durations first. If most of the time is dependency download, I’d try a cache keyed on the lockfile. If it’s independent components in a row, I’d use a build graph. Then I’d measure again, since a big cache can cost more than it saves.”', '“Em xem thời gian từng pha trước. Nếu phần lớn là tải thư viện, em thử cache với khoá tính từ lockfile. Nếu là nhiều thành phần độc lập chạy nối đuôi, em chuyển sang build graph. Rồi em đo lại, vì cache lớn quá có khi còn chậm hơn.”']],
    [['What worries you about Docker builds in CodeBuild?', 'Dựng Docker trong CodeBuild, em lo điều gì?'], ['“Privileged mode. It weakens the isolation, and the build also holds an IAM role. I’d give image builds their own project that runs only merged code and can push to one repository. Pull requests from outside go to another project with no privileged mode and wait for approval.”', '“Chế độ đặc quyền. Nó làm yếu lớp cách ly mà lần dựng lại đang cầm một IAM role. Em tách việc dựng ảnh thành dự án riêng, chỉ chạy mã đã gộp và chỉ đẩy được vào một kho. Pull request từ ngoài vào đi qua dự án khác, tắt đặc quyền và phải chờ duyệt.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-1-5-codeartifact', 'Lesson 1.5: control where every library comes from.', 'Bài 1.5: kiểm soát nơi mỗi thư viện đi vào hệ thống.'),
  lien: [link('github-actions', 'ga-5-2-khoa-cache', 'GitHub Actions · Cache keys', 'GitHub Actions · Khoá đệm'),
    link('github-actions', 'ga-2-5-ma-tran', 'GitHub Actions · Matrix builds', 'GitHub Actions · Ma trận'),
    link('docker', 'dk-5-4-cache-ci', 'Docker · Layer cache in CI', 'Docker · Đệm lớp ảnh trong CI'),
    link('cloud-aws', 'aws-3-4-nat-endpoint', 'Cloud AWS · NAT and endpoints', 'Cloud AWS · NAT và endpoint')],
});
