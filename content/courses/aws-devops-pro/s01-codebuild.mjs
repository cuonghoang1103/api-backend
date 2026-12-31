import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const codebuild = bai({
  lead: ['Friday evening, LabFlow is about to release. The build is green on a laptop and red on the shared build server. Twenty minutes later someone finds last month’s libraries still sitting on that server. The same evening, a new teammate pastes the database password into a build command to get past a test, and it lands in a log that half the company can open. You’ll fix both problems here: a build room that’s new every time, and a safe way to hand it secrets.',
    'Tối thứ sáu, LabFlow sắp phát hành. Bản dựng xanh trên máy cá nhân mà đỏ trên máy dựng dùng chung. Mất hai mươi phút, cả đội mới thấy thư viện của tháng trước còn nằm lại trên máy đó. Cũng tối ấy, một bạn mới vào dán thẳng mật khẩu cơ sở dữ liệu vào lệnh dựng cho qua bài kiểm thử, và mật khẩu in ra nhật ký mà nửa công ty mở được. Bài này xử lý cả hai chuyện: một phòng dựng luôn mới tinh và một cách đưa bí mật vào an toàn.'],
  noiDung: [
    h('A kitchen you use once', 'Căn bếp dùng một lần'),
    p('AWS CodeBuild runs each build in a fresh container. It downloads your source, follows a recipe called the buildspec, sends the output to S3 or a registry, and then the container is gone. You pay for the minutes it ran. Nothing from Tuesday’s build can spoil Wednesday’s, unless you deliberately keep a cache, which is the topic of the next lesson.',
      'AWS CodeBuild chạy mỗi lần dựng trong một container mới. Nó tải mã nguồn, làm theo công thức tên là buildspec, gửi thành phẩm vào S3 hoặc kho ảnh, rồi container bị huỷ. Bạn trả tiền theo số phút chạy. Không thứ gì của lần dựng thứ ba làm hỏng được lần dựng thứ tư, trừ khi bạn chủ động giữ bộ nhớ đệm, chuyện của bài sau.'),
    p('A CodeBuild project stores the settings that rarely change: which image to start from, how big the machine is, which IAM role to use and where logs go. The buildspec lives in the repository beside the code. When a developer changes how LabFlow is tested, the change goes through review like any other.',
      'Dự án CodeBuild giữ những cài đặt ít thay đổi: bắt đầu từ ảnh nào, máy cỡ nào, dùng IAM role nào, nhật ký về đâu. Còn buildspec nằm trong kho mã, cạnh mã nguồn. Khi có người đổi cách kiểm thử LabFlow, thay đổi đó cũng phải qua duyệt như mọi thay đổi khác.'),
    h('Four phases and a trap', 'Bốn pha và một cái bẫy'),
    p('The recipe has four phases. <code>install</code> prepares tools and language versions. <code>pre_build</code> does the preparation, such as signing in to the registry and installing dependencies. <code>build</code> runs the tests and produces the result. <code>post_build</code> ships it, for example by pushing an image.',
      'Công thức có bốn pha. <code>install</code> chuẩn bị công cụ và phiên bản ngôn ngữ. <code>pre_build</code> lo phần sơ chế như đăng nhập kho ảnh, cài gói phụ thuộc. <code>build</code> chạy kiểm thử và tạo ra thành phẩm. <code>post_build</code> giao hàng, ví dụ đẩy ảnh lên kho.'),
    soDo('A[install] -->|ok| B[pre_build]\n  B -->|ok| C[build]\n  C -->|ok or failed| D[post_build]\n  D --> E[Upload artifacts]\n  A -->|failed| F[Finish: FAILED]\n  B -->|failed| F',
      'A[install] -->|đạt| B[pre_build]\n  B -->|đạt| C[build]\n  C -->|đạt hoặc lỗi| D[post_build]\n  D --> E[Tải tạo tác lên]\n  A -->|lỗi| F[Kết thúc: FAILED]\n  B -->|lỗi| F'),
    p('Look at the arrow leaving <code>build</code>. If <code>install</code> or <code>pre_build</code> fails, CodeBuild jumps to the end. If <code>build</code> fails, <code>post_build</code> still runs, and so does the artifact upload. The design makes sense, because you may want to send a report about the failure. It also means a careless push command in <code>post_build</code> can publish an image whose tests were red.',
      'Bạn để ý mũi tên đi ra từ <code>build</code>. Nếu <code>install</code> hay <code>pre_build</code> lỗi, CodeBuild nhảy tới cuối. Nếu <code>build</code> lỗi, <code>post_build</code> vẫn chạy, bước tải tạo tác lên cũng vậy. Thiết kế này có lý, vì bạn có thể muốn gửi báo cáo về lần hỏng. Nhưng nó cũng có nghĩa là một lệnh đẩy viết ẩu trong <code>post_build</code> có thể đưa lên kho một ảnh đang đỏ kiểm thử.'),
    p('There are two ways to stop that. The variable <code>CODEBUILD_BUILD_SUCCEEDING</code> is 1 while everything is fine and 0 after a failure, so you can test it before pushing. Or set <code>on-failure: ABORT</code> on the build phase to end right there. For cleanup that must always happen, each phase accepts a <code>finally</code> block, which runs even when a command above it failed.',
      'Có hai cách chặn. Biến <code>CODEBUILD_BUILD_SUCCEEDING</code> bằng 1 khi mọi thứ ổn và bằng 0 sau khi có lỗi, nên bạn kiểm nó trước lúc đẩy. Hoặc đặt <code>on-failure: ABORT</code> ở pha build để dừng luôn tại đó. Với việc dọn dẹp bắt buộc phải làm, mỗi pha có khối <code>finally</code>, chạy cả khi lệnh phía trên đã hỏng.'),
    h('LabFlow’s buildspec, line by line', 'Đọc buildspec của LabFlow'),
    mau('yaml', `version: 0.2
env:
  variables:
    APP_ENV: ci
  parameter-store:
    REPO_URI: /labflow/ci/repo-uri
  secrets-manager:
    DB_PASSWORD: labflow/ci/db:password
  exported-variables:
    - IMAGE_TAG
phases:
  install:
    runtime-versions:
      nodejs: 24
  pre_build:
    commands:
      - IMAGE_TAG=$(echo $CODEBUILD_RESOLVED_SOURCE_VERSION | cut -c1-8)
      - aws ecr get-login-password | docker login -u AWS --password-stdin $(echo $REPO_URI | cut -d/ -f1)
      - npm ci
  build:
    on-failure: ABORT
    commands:
      - npm test
      - docker build -t $REPO_URI:$IMAGE_TAG .
  post_build:
    commands:
      - docker push $REPO_URI:$IMAGE_TAG`),
    p('Start at the top with <code>env</code>. A plain value goes under <code>variables</code>. The registry address comes from Parameter Store by its path. The password comes from Secrets Manager, and the part after the colon picks one field inside a JSON secret. The file names the secrets without containing any. The project’s role fetches the values when the build starts.',
      'Bạn đọc từ trên xuống, bắt đầu với <code>env</code>. Giá trị thường nằm ở <code>variables</code>. Địa chỉ kho ảnh lấy từ Parameter Store theo đường dẫn. Mật khẩu lấy từ Secrets Manager, phần sau dấu hai chấm chọn một trường trong bí mật dạng JSON. Tệp chỉ nêu tên bí mật chứ không chứa bí mật nào. Role của dự án đi lấy giá trị khi lần dựng bắt đầu.'),
    p('Next, <code>IMAGE_TAG</code> is cut from the commit ID, so each image can be traced to its source. Because it’s listed under <code>exported-variables</code>, a later pipeline stage can use it. <code>npm ci</code> installs exactly what the lockfile says. In the build phase, a failing test ends everything before Docker starts.',
      'Tiếp theo, <code>IMAGE_TAG</code> được cắt từ mã commit, nhờ vậy ảnh nào cũng lần ra được mã nguồn của nó. Vì có tên trong <code>exported-variables</code>, chặng sau của đường ống dùng lại được. <code>npm ci</code> cài đúng những gì tệp khoá ghi. Ở pha build, chỉ cần một bài kiểm thử hỏng là dừng hết trước khi Docker kịp chạy.'),
    h('Ready-made image or your own?', 'Ảnh có sẵn hay ảnh tự dựng?'),
    p('AWS maintains images with common languages and Docker already installed. In late 2026 the Ubuntu 24.04 one is <code>standard:8.0</code>, and it offers Node 22, 24 and 26. Older versions disappear from the list over time. If your buildspec asks for a version the image no longer has, the build fails in <code>install</code>, so read the runtime table before you copy an old example.',
      'AWS chăm sẵn những ảnh có các ngôn ngữ phổ biến và Docker. Cuối năm 2026, ảnh Ubuntu 24.04 là <code>standard:8.0</code>, có Node 22, 24 và 26. Các bản cũ dần bị gỡ khỏi danh sách. Nếu buildspec đòi một bản mà ảnh không còn, lần dựng hỏng ngay ở <code>install</code>, nên bạn xem bảng phiên bản trước khi chép một ví dụ cũ.'),
    p('Build your own image when every run spends minutes installing the same extra tools. Suppose LabFlow needs a security scanner and a company certificate, and that takes 3 minutes. At 40 builds a day, that’s two hours of waiting. Put them in an image in ECR once, and remember that patching it is now your job.',
      'Bạn tự dựng ảnh khi lần nào cũng mất vài phút cài đi cài lại cùng một bộ công cụ. Giả sử LabFlow cần một trình quét bảo mật và chứng chỉ nội bộ, mất 3 phút. Mỗi ngày 40 lần dựng là hai tiếng ngồi chờ. Đưa chúng vào một ảnh trên ECR một lần là xong, đổi lại từ nay việc vá ảnh là của bạn.'),
    p('Two settings go with this choice. Set the pull credentials to <code>SERVICE_ROLE</code> so the project’s own role pulls the private image. And turn on privileged mode only if the build runs Docker itself. Without it, you’ll see “Cannot connect to the Docker daemon”.',
      'Đi kèm lựa chọn này là hai cài đặt. Đặt kiểu lấy ảnh là <code>SERVICE_ROLE</code> để chính role của dự án kéo ảnh riêng. Và chỉ bật chế độ đặc quyền (privileged mode) khi bên trong lần dựng có chạy Docker. Thiếu nó, bạn sẽ gặp dòng “Cannot connect to the Docker daemon”.'),
    h('A role with five doors', 'Tấm thẻ mở năm cánh cửa'),
    p('The container needs permission to do its work, and it gets it from a service role, never from a stored key. Think of a staff card that opens only certain rooms:',
      'Container cần quyền để làm việc, và nó nhận quyền từ một service role chứ không từ khoá cất sẵn. Bạn hình dung một thẻ nhân viên chỉ mở được vài phòng:'),
    bang([['Door', 'Cánh cửa'], ['Permission', 'Quyền'], ['Limited to', 'Giới hạn ở']],
      [['Logs', 'Nhật ký'], '<code>logs:PutLogEvents</code>…', ['The project’s own log group', 'Nhóm nhật ký của dự án']],
      [['Source and output', 'Nguồn và đầu ra'], '<code>s3:GetObject</code>, <code>s3:PutObject</code>', ['The pipeline’s artifact bucket', 'Bucket tạo tác của đường ống']],
      [['Settings', 'Cấu hình'], '<code>ssm:GetParameters</code>', ['Paths under /labflow/ci/', 'Đường dẫn dưới /labflow/ci/']],
      [['Secrets', 'Bí mật'], '<code>secretsmanager:GetSecretValue</code>', ['One named secret', 'Đúng một bí mật']],
      [['Images', 'Ảnh'], ['ECR push and pull', 'Đẩy, kéo ECR'], ['One repository', 'Đúng một kho']]),
    p('<code>ecr:GetAuthorizationToken</code> is the exception. It doesn’t support naming a repository, so its resource has to be a star. If your secrets use a KMS key that you manage, add <code>kms:Decrypt</code> on that key, since a missing decrypt permission is a common reason a secret can’t be read.',
      '<code>ecr:GetAuthorizationToken</code> là ngoại lệ. Quyền này không cho chỉ đích danh kho, nên phần tài nguyên buộc phải để dấu sao. Nếu bí mật dùng khoá KMS do bạn tự quản, thêm <code>kms:Decrypt</code> trên khoá đó, vì thiếu quyền giải mã là lý do rất thường gặp khiến bí mật không đọc được.'),
    loi('Someone can’t see why a login fails, so they print the password in Base64 because they believe the log masks secrets. CodeBuild replaces only the exact stored text with ***. The encoded form passes straight through, and anyone who can open the log decodes it in a second. If you must check, print the length, and rotate anything that was printed.',
      'Có người không hiểu vì sao đăng nhập hỏng nên in mật khẩu dạng Base64, vì nghĩ nhật ký sẽ tự che bí mật. CodeBuild chỉ thay đúng chuỗi gốc bằng ***. Dạng mã hoá đi thẳng ra ngoài, và ai mở được nhật ký cũng giải ra trong một giây. Nếu buộc phải kiểm, bạn in độ dài thôi, và thay mới bất cứ thứ gì đã lỡ in.'),
    p('The Codecov incident from lesson 1.1 happened exactly here, inside build containers full of environment variables. A role with five narrow doors doesn’t prevent a bad script from running. It decides how much that script can take.',
      'Vụ Codecov ở bài 1.1 xảy ra đúng chỗ này, bên trong những container dựng đầy biến môi trường. Tấm thẻ năm cửa hẹp không ngăn được một script xấu chạy. Nó quyết định script đó lấy được bao nhiêu.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Write a buildspec for LabFlow with four phases. Protect the push in two ways, once with <code>on-failure</code> and once with the success variable.', 'Viết buildspec bốn pha cho LabFlow. Bảo vệ lệnh đẩy bằng hai cách, một cách dùng <code>on-failure</code>, một cách dùng biến báo thành công.'],
    ['Sort these into the right part of <code>env</code>: environment name, internal API address, database password.', 'Xếp ba giá trị sau vào đúng ngăn của <code>env</code>: tên môi trường, địa chỉ API nội bộ, mật khẩu cơ sở dữ liệu.'],
    ['Before running the simulator below, predict which of its five builds push an image. Then add a sixth: <code>install</code> fails.', 'Trước khi chạy bộ mô phỏng dưới đây, đoán xem lượt nào trong năm lượt có đẩy ảnh. Sau đó thêm lượt thứ sáu: <code>install</code> lỗi.'],
  ],
  giai: [
    chay(`const order = ["install", "pre_build", "build", "post_build"];
function runBuild(name, spec) {
  let succeeding = 1;
  const log = [];
  for (const phase of order) {
    const step = spec[phase] || {};
    const failed = Boolean(step.fail);
    if (failed) succeeding = 0;
    let line = phase + (failed ? " FAILED" : " ok");
    if (step.finally) line += " + finally";
    if (step.push) {
      const guarded = step.push === "guarded";
      line += guarded && !succeeding ? " (push skipped)" : " (IMAGE PUSHED)";
    }
    log.push(line);
    if (failed && phase !== "build") break;
    if (failed && step.onFailure === "ABORT") break;
  }
  console.log(name + ": " + log.join(" -> ") + " | " + (succeeding ? "SUCCEEDED" : "FAILED"));
}
runBuild("1 green", { post_build: { push: "guarded" } });
runBuild("2 npm ci fails", { pre_build: { fail: true, finally: true }, post_build: { push: "guarded" } });
runBuild("3 test fails, no guard", { build: { fail: true }, post_build: { push: "always" } });
runBuild("4 test fails, guard", { build: { fail: true }, post_build: { push: "guarded" } });
runBuild("5 test fails, ABORT", { build: { fail: true, onFailure: "ABORT" }, post_build: { push: "always" } });
const secret = "demo-not-a-secret";
const mask = (text) => text.split(secret).join("***");
const encoded = Buffer.from(secret).toString("base64");
console.log("plain  :", mask("DB_PASSWORD=" + secret));
console.log("base64 :", mask("DB_PASSWORD=" + encoded));
console.log("decoded:", Buffer.from(encoded, "base64").toString() === secret);`, `1 green: install ok -> pre_build ok -> build ok -> post_build ok (IMAGE PUSHED) | SUCCEEDED
2 npm ci fails: install ok -> pre_build FAILED + finally | FAILED
3 test fails, no guard: install ok -> pre_build ok -> build FAILED -> post_build ok (IMAGE PUSHED) | FAILED
4 test fails, guard: install ok -> pre_build ok -> build FAILED -> post_build ok (push skipped) | FAILED
5 test fails, ABORT: install ok -> pre_build ok -> build FAILED | FAILED
plain  : DB_PASSWORD=***
base64 : DB_PASSWORD=ZGVtby1ub3QtYS1zZWNyZXQ=
decoded: true`),
    p('Build 3 is the dangerous one. CodeBuild correctly reports FAILED, yet the image is already in the registry, and a pipeline watching that registry could deploy it. Builds 4 and 5 show the two protections. The last lines show why Base64 isn’t a hiding place. The string is made up for this exercise.',
      'Lượt 3 mới nguy hiểm. CodeBuild vẫn báo FAILED đúng như thật, nhưng ảnh đã nằm trong kho, và một đường ống đang theo dõi kho đó có thể đem đi triển khai. Lượt 4 và 5 là hai cách bảo vệ. Mấy dòng cuối cho thấy vì sao Base64 không giấu được gì. Chuỗi trong mã chỉ là chữ đặt ra cho bài tập.'),
    p('The environment name is a plain variable, the internal address fits Parameter Store, and the password belongs in Secrets Manager. The success-variable version of the push looks like this:',
      'Tên môi trường là biến thường, địa chỉ nội bộ hợp với Parameter Store, còn mật khẩu để trong Secrets Manager. Cách đẩy có kiểm biến thành công trông như sau:'),
    mau('yaml', `post_build:
  commands:
    - test "$CODEBUILD_BUILD_SUCCEEDING" = "1"
    - docker push $REPO_URI:$IMAGE_TAG`),
  ],
  tuKiem: [
    [['A test fails in the build phase. What happens next by default?', 'Một bài kiểm thử hỏng ở pha build. Mặc định chuyện gì xảy ra tiếp?'], ['The remaining commands in that phase are skipped, but post_build still runs and artifacts are still uploaded. The build ends as FAILED. Any push in post_build needs its own check, or the build phase should abort.', 'Các lệnh còn lại trong pha đó bị bỏ qua, nhưng post_build vẫn chạy và tạo tác vẫn được tải lên. Lần dựng kết thúc ở trạng thái FAILED. Lệnh đẩy trong post_build phải tự kiểm tra, hoặc pha build phải đặt ABORT.']],
    [['Why is a new container per build worth the start-up time?', 'Vì sao tốn thời gian mở container mới mỗi lần mà vẫn đáng?'], ['Every run starts from the same known state, so leftovers can’t turn a red build green or the reverse. It also limits how long a malicious package can stay, since the machine is thrown away.', 'Lần nào cũng bắt đầu từ cùng một trạng thái đã biết, nên đồ thừa không thể biến đỏ thành xanh hay ngược lại. Nó còn giới hạn thời gian một gói độc hại bám lại, vì máy bị bỏ đi sau khi dựng.']],
    [['When would you move to a custom image?', 'Khi nào bạn chuyển sang ảnh tự dựng?'], ['When builds repeatedly install the same special tools and the waiting adds up. You gain start-up speed and a fixed toolset. You also take on patching, so a standard project should stay on the managed image.', 'Khi lần nào cũng cài lại cùng một bộ công cụ đặc thù và thời gian chờ cộng dồn đáng kể. Bạn được khởi động nhanh và bộ công cụ cố định. Đổi lại bạn phải tự vá, nên dự án bình thường cứ dùng ảnh AWS.']],
    [['The role allows ssm:GetParameters, but reading a SecureString is denied. What next?', 'Role đã có ssm:GetParameters mà đọc SecureString vẫn bị từ chối. Xem gì tiếp?'], ['Check that the path in the policy matches the parameter exactly. Then check the key: with a KMS key you manage, the role also needs kms:Decrypt, and the key policy must let it use the key.', 'Kiểm tra đường dẫn trong chính sách có khớp đúng tham số không. Sau đó tới khoá: nếu dùng khoá KMS tự quản, role còn cần kms:Decrypt và chính sách của khoá phải cho phép role dùng.']],
  ],
  phongVan: [
    [['Walk me through the buildspec phases.', 'Em nói qua các pha trong buildspec?'], ['“Install, pre_build, build, post_build. The detail I always mention is that post_build runs even if build fails. Without care you publish a broken image that way, so I either abort on failure or check CODEBUILD_BUILD_SUCCEEDING before I publish anything.”', '“Install, pre_build, build rồi post_build. Chi tiết em luôn nhắc là build lỗi thì post_build vẫn chạy. Nếu không để ý, em sẽ đẩy lên một ảnh hỏng. Nên em đặt ABORT ở pha build hoặc kiểm CODEBUILD_BUILD_SUCCEEDING trước khi đưa bất cứ thứ gì lên kho.”']],
    [['How do you give a build its secrets?', 'Em đưa bí mật vào lần dựng bằng cách nào?'], ['“The buildspec names them and the role fetches them at run time. I use Secrets Manager for passwords that rotate and Parameter Store for configuration. The role can read only that project’s paths. I also don’t trust log masking, because it matches the exact text and misses anything encoded.”', '“Buildspec chỉ ghi tên, còn role lấy giá trị lúc chạy. Em dùng Secrets Manager cho mật khẩu cần xoay vòng, Parameter Store cho cấu hình. Role chỉ đọc được đường dẫn của dự án đó. Em cũng không dựa vào chuyện nhật ký tự che, vì nó chỉ khớp đúng chuỗi gốc, mã hoá đi là lọt.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-1-4-codebuild-nang-cao', 'Lesson 1.4: make slow builds faster without opening new holes.', 'Bài 1.4: làm lần dựng chậm chạy nhanh lên mà không mở thêm lỗ hổng.'),
  lien: [link('linux-bash', 'lnx-6-4-ma-thoat-dieu-kien', 'Linux & Bash · Exit codes', 'Linux & Bash · Mã thoát'),
    link('docker', 'dk-6-1-multi-stage', 'Docker · Multi-stage builds', 'Docker · Dựng nhiều tầng'),
    link('cloud-aws', 'aws-6-3-bi-mat', 'Cloud AWS · Storing secrets', 'Cloud AWS · Cất bí mật'),
    link('github-actions', 'ga-6-1-che-bi-mat', 'GitHub Actions · Masked secrets', 'GitHub Actions · Che bí mật')],
});
