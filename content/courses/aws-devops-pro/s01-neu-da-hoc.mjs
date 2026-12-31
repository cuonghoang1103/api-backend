import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const neuDaHoc = bai({
  lead: ['It’s your first week on the LabFlow team. Two students managed to book the same microscope for the same hour, the fix is merged, and you’re asked to follow it to production. You open the repository expecting a workflows folder and find <code>buildspec.yml</code> instead, along with a wiki page full of names: CodeConnections, CodePipeline, CodeBuild, CodeDeploy. By the end of this lesson you’ll be able to place each name on one picture you already know from GitHub Actions.',
    'Tuần đầu bạn vào đội LabFlow. Hai sinh viên vừa đặt được cùng một kính hiển vi trong cùng một giờ, bản sửa đã gộp vào nhánh chính và bạn được giao theo nó lên tới sản phẩm. Mở kho mã ra, bạn tưởng sẽ thấy thư mục workflows, ai ngờ chỉ có <code>buildspec.yml</code> cùng một trang tài liệu đầy tên lạ: CodeConnections, CodePipeline, CodeBuild, CodeDeploy. Học xong bài này, bạn đặt được từng cái tên vào bức tranh mình đã quen từ GitHub Actions.'],
  noiDung: [
    h('What stays the same', 'Những thứ vẫn y như cũ'),
    p('Continuous integration (CI) means every change is built and tested as soon as it’s pushed. Continuous delivery (CD) means the result of that build can be released at any time by an automated path. In a bakery, CI mixes, bakes and tastes each batch, while CD boxes it and loads the van. AWS doesn’t change either idea.',
      'Tích hợp liên tục (CI) nghĩa là thay đổi nào vừa đẩy lên cũng được dựng và kiểm thử ngay. Chuyển giao liên tục (CD) nghĩa là thành phẩm của lần dựng đó có thể phát hành bất cứ lúc nào qua một con đường tự động. Trong tiệm bánh, CI là khâu trộn bột, nướng và nếm từng mẻ, còn CD là đóng hộp rồi chất lên xe. AWS không thay đổi ý nào trong hai ý này.'),
    p('The rule that makes it work is the same too. A command ends with an exit code. Zero means success, and any other number stops the line. If the double-booking test fails, the broken version never reaches the release step, no matter which vendor runs the test.',
      'Quy tắc giữ cho dây chuyền chạy đúng cũng không đổi. Mỗi lệnh kết thúc bằng một mã thoát. Số 0 là thành công, số khác thì dây chuyền dừng. Nếu bài kiểm thử chống đặt trùng bị đỏ, bản lỗi không bao giờ tới được bước phát hành, dù hãng nào chạy bài kiểm thử đó.'),
    h('One picture for the whole path', 'Cả con đường trong một hình'),
    p('GitHub Actions puts the trigger, the machine, the steps and the logs in one product. AWS splits them up. A coordinator tells specialists when to start, and each specialist does one kind of work under its own permissions.',
      'GitHub Actions gói sự kiện kích hoạt, máy chạy, các bước và nhật ký vào một sản phẩm. AWS thì tách ra. Có một người điều phối báo cho từng xưởng khi nào bắt đầu, còn mỗi xưởng làm đúng một loại việc bằng quyền riêng của mình.'),
    soDo('A[GitHub: merge to main] --> B[CodeConnections]\n  B --> C[CodePipeline: Source]\n  C --> D[CodeBuild: test and package]\n  D --> E[S3 artifact bucket]\n  E --> F[CodeDeploy]\n  F --> G[EC2, ECS or Lambda]',
      'A[GitHub: gộp vào main] --> B[CodeConnections]\n  B --> C[CodePipeline: Nguồn]\n  C --> D[CodeBuild: kiểm thử, đóng gói]\n  D --> E[Kho tạo tác S3]\n  E --> F[CodeDeploy]\n  F --> G[EC2, ECS hoặc Lambda]'),
    p('Follow the microscope fix. The merge reaches AWS through CodeConnections, a link between your AWS account and GitHub. CodePipeline, the coordinator, records commit <code>4f2c9e1</code> and starts the build stage. CodeBuild opens a fresh container, runs the tests and packs the API. That package goes into an S3 bucket, and CodeDeploy picks it up to replace the old version on the servers.',
      'Ta đi theo bản sửa lỗi kính hiển vi. Lần gộp mã tới AWS qua CodeConnections, cầu nối giữa tài khoản AWS và GitHub. CodePipeline, tức người điều phối, ghi lại commit <code>4f2c9e1</code> và gọi chặng dựng. CodeBuild mở một container mới, chạy kiểm thử rồi đóng gói API. Gói đó được đặt vào một bucket S3, sau đó CodeDeploy lấy ra để thay bản cũ trên máy chủ.'),
    p('The bucket in the middle is the part people forget. Stages don’t share a disk. Whatever one stage wants to give the next has to be a named artifact, zipped and stored in S3. When a deploy says it can’t find a file, the first question is whether the build listed that file as output.',
      'Cái bucket ở giữa là phần hay bị quên. Các chặng không dùng chung ổ đĩa. Thứ gì chặng trước muốn trao cho chặng sau đều phải là một tạo tác (artifact) có tên, được nén và cất trên S3. Khi bước triển khai báo không thấy tệp, câu đầu tiên cần hỏi là chặng dựng đã khai tệp đó vào đầu ra chưa.'),
    p('A few supporting services surround the path. IAM roles give each stage temporary permissions. Secrets Manager and Parameter Store hold passwords and settings. CloudWatch keeps the logs, EventBridge announces state changes, and CloudTrail records who edited the pipeline.',
      'Quanh con đường ấy còn vài dịch vụ hỗ trợ. IAM role cấp quyền tạm cho từng chặng. Secrets Manager và Parameter Store giữ mật khẩu cùng cấu hình. CloudWatch giữ nhật ký, EventBridge báo các lần đổi trạng thái, còn CloudTrail ghi lại ai đã sửa đường ống.'),
    h('A dictionary between two worlds', 'Quyển từ điển giữa hai bên'),
    bang([['In GitHub Actions', 'Ở GitHub Actions'], ['On AWS', 'Trên AWS'], ['Where they differ', 'Khác nhau ở đâu']],
      [['Event under <code>on:</code>', 'Sự kiện trong <code>on:</code>'], ['Connection or EventBridge rule', 'Kết nối hoặc luật EventBridge'], ['Defined outside the build file', 'Khai ngoài tệp dựng']],
      ['Workflow', 'CodePipeline', ['Stages pass artifacts through S3', 'Các chặng trao tạo tác qua S3']],
      ['Runner', ['CodeBuild environment', 'Môi trường CodeBuild'], ['You choose image and size per project', 'Chọn ảnh và cỡ máy theo dự án']],
      [['Steps', 'Các step'], 'buildspec.yml', ['Four phases', 'Bốn pha']],
      [['Your own deploy script', 'Script deploy tự viết'], 'CodeDeploy', ['Traffic shifting and rollback built in', 'Có sẵn dời lưu lượng và lùi bản']],
      ['GitHub Packages', 'CodeArtifact, ECR', ['Libraries and images are separate', 'Thư viện và ảnh ở hai nơi']],
      [['Repository secrets', 'Secret của kho'], ['IAM role, Secrets Manager', 'IAM role, Secrets Manager'], ['A role replaces the stored AWS key', 'Role thay cho khoá AWS cất sẵn']]),
    p('The table is a starting point, and the rows aren’t perfect twins. A workflow can run commands by itself. CodePipeline mostly calls other services, although its V2 type also has a small Commands action for short shell work.',
      'Bảng này để bạn bắt đầu, các dòng không giống nhau hoàn toàn. Một workflow tự chạy lệnh được. CodePipeline chủ yếu gọi dịch vụ khác, dù loại V2 có thêm hành động Commands cho những đoạn lệnh ngắn.'),
    h('Reading the two files side by side', 'Đọc hai tệp cạnh nhau'),
    mau('yaml', `# .github/workflows/api.yml
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm test
      - run: npm run build`),
    mau('yaml', `# buildspec.yml
version: 0.2
phases:
  install:
    runtime-versions:
      nodejs: 24
    commands:
      - npm ci
  pre_build:
    commands:
      - npm test
  build:
    commands:
      - npm run build
artifacts:
  files:
    - dist/**/*
    - appspec.yml
    - scripts/**/*`),
    p('Start with what’s missing from the second file: there’s no trigger and no checkout. CodePipeline decides when the build runs and hands over the source. <code>version: 0.2</code> is the current buildspec syntax. The phases run in order, and <code>runtime-versions</code> picks Node from the versions already in the image.',
      'Bạn xem trước những gì tệp thứ hai không có: không có phần kích hoạt, cũng không có bước checkout. CodePipeline quyết định khi nào dựng và đưa sẵn mã nguồn. <code>version: 0.2</code> là cú pháp buildspec hiện hành. Các pha chạy theo thứ tự, còn <code>runtime-versions</code> chọn Node trong số bản đã có trên ảnh.'),
    p('Then look at <code>artifacts</code>. It lists the compiled code, the deployment instructions and the scripts that CodeDeploy will run. Leave out <code>appspec.yml</code> and the build is still green. The deploy is the one that fails, several minutes later, in a different service.',
      'Tiếp theo là <code>artifacts</code>. Khối này liệt kê mã đã biên dịch, bản hướng dẫn triển khai và các script mà CodeDeploy sẽ chạy. Nếu thiếu <code>appspec.yml</code>, chặng dựng vẫn xanh. Chặng triển khai mới là chỗ hỏng, chậm mất vài phút và ở một dịch vụ khác.'),
    h('When is the AWS set worth it?', 'Khi nào nên dùng bộ của AWS?'),
    p('LabFlow’s integration tests need a PostgreSQL database that has no public address. A CodeBuild project can be attached to that private network. A standard GitHub-hosted runner sits outside it. That’s one good reason. Others are fine-grained IAM roles per stage, audit records in CloudTrail, releases that cross several AWS accounts, and CodeDeploy’s built-in traffic shifting.',
      'Kiểm thử tích hợp của LabFlow cần một PostgreSQL không có địa chỉ công khai. Dự án CodeBuild có thể gắn vào mạng riêng ấy, còn runner tiêu chuẩn do GitHub cung cấp thì đứng bên ngoài. Đó là một lý do chính đáng. Những lý do khác là mỗi chặng có IAM role riêng, có dấu vết kiểm toán trong CloudTrail, phát hành qua nhiều tài khoản AWS và có sẵn cách dời lưu lượng của CodeDeploy.'),
    p('Many teams meet in the middle. GitHub Actions tests every pull request because the results appear right beside the code. After the merge it builds an image and pushes it to ECR, using OIDC to exchange a signed identity token for temporary AWS credentials. CodePipeline sees the new image and takes over the release. Developers stay in GitHub, and permission to change production stays in AWS.',
      'Nhiều đội chọn cách ở giữa. GitHub Actions kiểm thử từng pull request vì kết quả hiện ngay cạnh mã. Sau khi gộp, nó dựng ảnh rồi đẩy lên ECR, dùng OIDC để đổi một thẻ danh tính có chữ ký lấy khoá AWS tạm thời. CodePipeline thấy ảnh mới thì lo tiếp phần phát hành. Lập trình viên vẫn làm việc trên GitHub, còn quyền thay đổi sản phẩm nằm trong AWS.'),
    p('A small site on one server doesn’t need any of this. A single workflow and a deploy script are easier to understand and cheaper to maintain.',
      'Một trang nhỏ chạy trên một máy chủ thì không cần tới những thứ này. Một workflow và một script deploy dễ hiểu hơn, cũng đỡ công chăm hơn.'),
    loi('A team gives the CodeBuild role administrator access because a missing permission kept breaking the build. It goes green. Months later a compromised package runs during <code>npm test</code> with the right to delete databases. The build role should reach only its own logs, artifacts, secrets and repository.',
      'Một đội gắn quyền quản trị cho role của CodeBuild vì bước dựng cứ hỏng do thiếu quyền. Chặng dựng xanh. Vài tháng sau, một thư viện bị cài mã độc chạy trong lúc <code>npm test</code> và có luôn quyền xoá cơ sở dữ liệu. Role dựng chỉ nên chạm tới nhật ký, tạo tác, bí mật và kho ảnh của chính nó.'),
    h('The build machine is a target', 'Máy dựng là mục tiêu tấn công'),
    p('Early in 2021, attackers used a mistake in how Codecov built its Docker image to change the company’s Bash Uploader script. Pipelines all over the world downloaded that script and ran it. For about two months the altered copy sent the build machine’s environment variables, including cloud keys, to a server the attackers controlled. A customer who compared checksums finally noticed.',
      'Đầu năm 2021, kẻ tấn công lợi dụng một lỗi trong cách Codecov dựng ảnh Docker để sửa kịch bản Bash Uploader của hãng. Đường ống khắp nơi tải kịch bản đó về rồi chạy. Khoảng hai tháng liền, bản bị sửa gửi biến môi trường của máy dựng, gồm cả khoá đám mây, tới máy chủ của kẻ tấn công. Cuối cùng một khách hàng so mã băm mới phát hiện ra.'),
    p('For LabFlow, that story becomes four habits. Pin external tools and check their digests. Use a role instead of a stored key. Give each stage only what it needs. Protect the artifact bucket, because someone who can swap the zip between build and deploy can ship code that never appeared in Git.',
      'Với LabFlow, câu chuyện ấy thành bốn thói quen. Ghim phiên bản công cụ ngoài và kiểm mã băm. Dùng role thay cho khoá cất sẵn. Mỗi chặng chỉ có đúng quyền mình cần. Khoá chặt bucket tạo tác, vì ai tráo được gói nén giữa chặng dựng và chặng triển khai là đưa được mã chưa từng có trong Git lên sản phẩm.'),
  ],
  may: true, phut: 25,
  viec: [
    ['Without looking back, write the AWS partner for six GitHub Actions ideas: event, workflow, runner, steps, deploy script, stored key.', 'Không xem lại bảng, bạn viết thứ tương ứng trên AWS cho sáu khái niệm: sự kiện, workflow, runner, các step, script deploy, khoá cất sẵn.'],
    ['Draft a buildspec for the LabFlow API that includes everything CodeDeploy will need. Mark the line a teammate is most likely to forget.', 'Viết nháp buildspec cho API LabFlow, có đủ thứ CodeDeploy sẽ cần. Đánh dấu dòng mà đồng đội dễ quên nhất.'],
    ['Save the solution script as <code>map.js</code>, predict the three pipeline results and run it with <code>node map.js</code>. It uses no AWS service.', 'Lưu mã trong lời giải thành <code>map.js</code>, đoán kết quả của ba lượt đường ống rồi chạy <code>node map.js</code>. Mã không gọi dịch vụ AWS nào.'],
    ['Write three sentences explaining which tool you’d choose for a personal site and which for LabFlow.', 'Viết ba câu giải thích bạn chọn công cụ nào cho trang cá nhân và công cụ nào cho LabFlow.'],
  ],
  giai: [
    chay(`const { createHash } = require("node:crypto");
const store = new Map();
const digest = (s) => createHash("sha256").update(s).digest("hex").slice(0, 8);
function build(source, testExit) {
  if (testExit !== 0) return { exit: testExit };
  const zip = "bundle:" + source;
  store.set("BuildOutput", zip);
  return { exit: 0, recorded: digest(zip) };
}
function deploy(recorded) {
  const zip = store.get("BuildOutput");
  if (digest(zip) !== recorded) return { exit: 9, note: "artifact changed after build" };
  return { exit: 0, note: "released " + recorded };
}
function run(name, { testExit = 0, tamper = false } = {}) {
  store.clear();
  const b = build("labflow@4f2c9e1", testExit);
  console.log(name, "| Source ok | Build exit", b.exit);
  if (b.exit !== 0) return console.log("  Deploy never started, objects in store:", store.size);
  if (tamper) store.set("BuildOutput", "bundle:something-else");
  const d = deploy(b.recorded);
  console.log("  Deploy exit", d.exit, "-", d.note);
}
run("healthy");
run("red test", { testExit: 1 });
run("tampered", { tamper: true });
const needs = {
  "personal site on one VPS": { privateDb: false, iamOnly: false, autoRollback: false },
  "LabFlow inside a VPC": { privateDb: true, iamOnly: true, autoRollback: true },
};
for (const [project, n] of Object.entries(needs)) {
  const score = Object.values(n).filter(Boolean).length;
  console.log(project + ":", score >= 2 ? "AWS suite or hybrid" : "GitHub Actions is enough");
}`, `healthy | Source ok | Build exit 0
  Deploy exit 0 - released 8968fe94
red test | Source ok | Build exit 1
  Deploy never started, objects in store: 0
tampered | Source ok | Build exit 0
  Deploy exit 9 - artifact changed after build
personal site on one VPS: GitHub Actions is enough
LabFlow inside a VPC: AWS suite or hybrid`),
    p('In the second run the test returned 1, so nothing was stored and nothing was deployed. In the third run Source and Build were fine, but the bundle changed while it waited. Comparing its digest with the one recorded at build time catches the swap. This is a small model of the idea, and in AWS you’d combine bucket permissions, encryption and signing.',
      'Ở lượt thứ hai, bài kiểm thử trả về 1 nên không có gì được cất và cũng không có gì được triển khai. Ở lượt thứ ba, chặng nguồn và chặng dựng đều ổn, nhưng gói bị đổi trong lúc nằm chờ. So mã băm với giá trị ghi lúc dựng là phát hiện ra. Đây chỉ là mô hình nhỏ của ý tưởng, còn trên AWS bạn kết hợp quyền trên bucket, mã hoá và chữ ký.'),
    p('The line most often forgotten in the buildspec is <code>appspec.yml</code> under <code>artifacts</code>. For the choice of tools, a good answer names the requirement: LabFlow needs a private database during tests and controlled releases, while the personal site needs neither.',
      'Dòng hay bị quên nhất trong buildspec là <code>appspec.yml</code> ở khối <code>artifacts</code>. Với câu chọn công cụ, câu trả lời tốt sẽ nêu nhu cầu: LabFlow cần cơ sở dữ liệu riêng lúc kiểm thử và cần phát hành có kiểm soát, trang cá nhân thì không.'),
  ],
  tuKiem: [
    [['Where does the build output wait before the deploy stage starts?', 'Đầu ra của chặng dựng nằm ở đâu trước khi chặng triển khai bắt đầu?'], ['In the pipeline’s S3 artifact bucket. CodePipeline coordinates the stages and doesn’t give them a shared disk, so anything not listed as an artifact is lost when the build container disappears.', 'Trong bucket tạo tác S3 của đường ống. CodePipeline chỉ điều phối, không cho các chặng dùng chung ổ đĩa. Thứ gì không khai là tạo tác sẽ mất khi container dựng bị huỷ.']],
    [['Why isn’t the trigger written in buildspec.yml?', 'Vì sao phần kích hoạt không nằm trong buildspec.yml?'], ['The buildspec describes how to build. When to build belongs to the pipeline or to the project’s webhook. Keeping them apart lets the same build file serve a manual run, a pull request and a release.', 'Buildspec mô tả cách dựng. Khi nào dựng là việc của đường ống hoặc webhook của dự án. Tách như vậy thì một tệp dựng dùng được cho lượt chạy tay, cho pull request và cho lần phát hành.']],
    [['A test needs a database with no public address. What does that suggest?', 'Kiểm thử cần một cơ sở dữ liệu không có địa chỉ công khai. Điều đó gợi ý gì?'], ['The build has to run where it can reach that network. A CodeBuild project attached to the VPC can do it without exposing the database. A runner you host inside the network is another option, with a machine for you to maintain.', 'Bước dựng phải chạy ở nơi chạm được mạng đó. Dự án CodeBuild gắn vào VPC làm được mà không phải mở cơ sở dữ liệu ra ngoài. Runner tự dựng trong mạng cũng là một cách, đổi lại bạn phải chăm thêm một máy.']],
    [['In a hybrid setup, how does GitHub Actions push to ECR safely?', 'Ở mô hình lai, GitHub Actions đẩy ảnh lên ECR an toàn bằng cách nào?'], ['It presents an OIDC token to AWS and receives temporary credentials for one role. The role’s trust policy checks the repository and branch, so there’s no long-lived AWS key to steal from the repository settings.', 'Nó đưa thẻ OIDC cho AWS và nhận khoá tạm của đúng một role. Chính sách tin cậy của role kiểm tra kho và nhánh, nên không có khoá AWS dài hạn nào nằm trong phần cài đặt của kho để mà bị lấy cắp.']],
  ],
  phongVan: [
    [['Can you map GitHub Actions to AWS services?', 'Em ánh xạ GitHub Actions sang dịch vụ AWS được không?'], ['“Sure. The workflow is roughly CodePipeline, the runner is a CodeBuild environment, and the steps live in buildspec. A deploy script becomes CodeDeploy. The big difference is that stages exchange zipped artifacts through S3, so I always check what the build actually exported.”', '“Dạ được. Workflow gần với CodePipeline, runner là môi trường CodeBuild, còn các step nằm trong buildspec. Script deploy thì thành CodeDeploy. Khác biệt lớn là các chặng trao gói nén qua S3, nên em luôn xem chặng dựng đã xuất ra những gì.”']],
    [['The company already uses GitHub. Why bring in AWS tools at all?', 'Công ty đã dùng GitHub rồi, sao còn cần công cụ của AWS?'], ['“I’d only do it for a reason. If tests need a private database, or auditors want release rights held in AWS accounts, I’d keep pull-request checks in GitHub and hand the release to CodePipeline through ECR and OIDC. For a small service on one server I’d leave it in GitHub Actions.”', '“Em chỉ thêm khi có lý do. Nếu kiểm thử cần cơ sở dữ liệu trong mạng riêng, hoặc bên kiểm toán muốn quyền phát hành nằm trong tài khoản AWS, em giữ bước kiểm pull request ở GitHub rồi chuyển phần phát hành sang CodePipeline qua ECR và OIDC. Còn dịch vụ nhỏ trên một máy thì em cứ để ở GitHub Actions.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-1-2-nguon', 'Lesson 1.2: decide what is allowed to start the pipeline.', 'Bài 1.2: quyết định điều gì được phép khởi động đường ống.'),
  lien: [link('github-actions', 'ga-0-2-bon-tang', 'GitHub Actions · Workflow, job, step, runner', 'GitHub Actions · Workflow, job, bước, runner'),
    link('github-actions', 'ga-6-3-oidc', 'GitHub Actions · OIDC', 'GitHub Actions · OIDC'),
    link('cloud-aws', 'aws-1-5-role-sts', 'Cloud AWS · Roles and temporary credentials', 'Cloud AWS · Role và khoá tạm'),
    link('cloud-aws', 'aws-12-1-pipeline', 'Cloud AWS · A first pipeline', 'Cloud AWS · Đường ống đầu tiên')],
});
