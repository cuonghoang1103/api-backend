import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const nguon = bai({
  lead: ['Monday morning, LabFlow’s hotfix is ready and the pipeline fails at the very first stage with a 401 from GitHub. Someone finally remembers: the pipeline has been using a personal token from an engineer whose account was closed on Friday. In this lesson you’ll connect the repository through something that belongs to the team, choose exactly which changes start a release, and learn when an S3 bucket or a container registry makes a better source than Git.',
    'Sáng thứ hai, bản vá gấp của LabFlow đã sẵn sàng thì đường ống hỏng ngay chặng đầu, GitHub trả về 401. Mãi mới có người nhớ ra: đường ống đang dùng token cá nhân của một kỹ sư vừa bị đóng tài khoản hôm thứ sáu. Trong bài này, bạn nối kho mã bằng thứ thuộc về cả đội, chọn đúng những thay đổi nào được khởi động một lần phát hành, và biết khi nào bucket S3 hoặc kho ảnh container hợp làm nguồn hơn Git.'],
  noiDung: [
    h('A key that belongs to the team', 'Chiếc chìa khoá thuộc về cả đội'),
    p('A personal access token carries the rights of one person. If that person can read forty repositories, the pipeline often can too. When they change jobs, the token dies with the account. It’s like running a warehouse on an employee’s own house key.',
      'Token truy cập cá nhân mang theo quyền của một con người. Người đó đọc được bốn mươi kho thì đường ống thường cũng đọc được từng ấy. Khi họ nghỉ việc, token chết theo tài khoản. Nó giống như cả nhà kho mở cửa bằng chìa khoá nhà riêng của một nhân viên.'),
    p('AWS CodeConnections takes another route. An owner of the GitHub organization installs an app published by AWS, called the AWS Connector for GitHub, and ticks the repositories it may read. AWS then exchanges short-lived tokens with that app. Nobody pastes a secret into the pipeline, and nothing breaks when the person who set it up leaves. GitLab, Bitbucket and Azure DevOps can be connected as well.',
      'AWS CodeConnections đi đường khác. Người sở hữu tổ chức GitHub cài một ứng dụng do AWS phát hành, tên là AWS Connector for GitHub, rồi tích chọn những kho nó được đọc. Sau đó AWS trao đổi với ứng dụng ấy bằng token ngắn hạn. Không ai phải dán bí mật vào đường ống, và người thiết lập có nghỉ việc thì cũng chẳng gì hỏng. GitLab, Bitbucket và Azure DevOps cũng nối được.'),
    p('You’ll meet two names for this service. It was called CodeStar Connections until March 2024, and traces of the old name are everywhere. The action in a pipeline is still named <code>CodeStarSourceConnection</code>. A connection’s identifier, its ARN, may start with either prefix depending on when and how it was created. AWS asks you to allow both <code>codeconnections:UseConnection</code> and <code>codestar-connections:UseConnection</code> in the pipeline’s role.',
      'Bạn sẽ gặp dịch vụ này dưới hai cái tên. Tới tháng 3/2024 nó còn được gọi là CodeStar Connections, nên dấu vết tên cũ có ở khắp nơi. Hành động trong đường ống vẫn mang tên <code>CodeStarSourceConnection</code>. Mã định danh (ARN) của kết nối có thể mang tiền tố cũ hoặc mới, tuỳ nó được tạo lúc nào và bằng cách nào. AWS yêu cầu role của đường ống có cả hai quyền <code>codeconnections:UseConnection</code> và <code>codestar-connections:UseConnection</code>.'),
    h('The handshake', 'Màn bắt tay'),
    p('Creating a connection takes four moves. You create it in AWS and its status is <code>PENDING</code>. You finish the handshake in the browser, installing the app and picking <code>labflow/labflow-api</code>. The status becomes <code>AVAILABLE</code>. Finally you allow the pipeline’s role to use that one ARN. Connections made with the CLI or CloudFormation always begin as pending, and someone has to complete them in the console. A pipeline that points at a pending connection fails in a way that looks like a GitHub problem.',
      'Tạo một kết nối gồm bốn bước. Bạn tạo nó trong AWS, trạng thái lúc này là <code>PENDING</code>. Bạn hoàn tất bắt tay trên trình duyệt: cài ứng dụng rồi chọn <code>labflow/labflow-api</code>. Trạng thái chuyển thành <code>AVAILABLE</code>. Cuối cùng bạn cho role của đường ống dùng đúng ARN đó. Kết nối tạo bằng CLI hay CloudFormation luôn bắt đầu ở trạng thái chờ và phải có người vào màn hình quản trị hoàn tất. Đường ống trỏ vào một kết nối đang chờ sẽ hỏng theo kiểu trông như lỗi của GitHub.'),
    p('For a GitLab server inside the company network, there’s one extra object. You first describe the server’s address and VPC as a host, and then create the connection on top of that host.',
      'Với máy chủ GitLab nằm trong mạng công ty, bạn cần thêm một thứ. Trước tiên bạn khai địa chỉ và VPC của máy chủ thành một host, rồi mới tạo kết nối dựa trên host đó.'),
    p('The connection hands over the source in one of two forms. <code>CODE_ZIP</code>, the default, is a plain archive without Git history. <code>CODEBUILD_CLONE_REF</code> gives CodeBuild a reference so it can do a real clone, which you need if the build reads tags or earlier commits. Only CodeBuild understands the second form, and its role needs permission to use the connection too.',
      'Kết nối trao mã nguồn theo một trong hai dạng. <code>CODE_ZIP</code> là mặc định, chỉ là gói nén không có lịch sử Git. <code>CODEBUILD_CLONE_REF</code> đưa cho CodeBuild một tham chiếu để nó clone thật, cần khi bước dựng đọc thẻ hoặc commit cũ. Chỉ CodeBuild hiểu dạng thứ hai, và role của nó cũng phải có quyền dùng kết nối.'),
    h('Choosing what starts a run', 'Chọn điều gì khởi động một lượt chạy'),
    p('LabFlow keeps its API, web app and documentation in one repository. Rebuilding the API because someone fixed a typo in a guide wastes minutes and hides real releases among noise. A V2 pipeline can filter its triggers by branch, tag, changed file path and pull request event.',
      'LabFlow để API, giao diện web và tài liệu chung một kho. Dựng lại API chỉ vì có người sửa lỗi chính tả trong bài hướng dẫn thì vừa tốn phút máy, vừa làm lần phát hành thật chìm giữa đống lượt chạy vô nghĩa. Đường ống loại V2 lọc được sự kiện theo nhánh, thẻ, đường dẫn tệp thay đổi và sự kiện của pull request.'),
    mau('json', `"pipelineType": "V2",
"triggers": [{
  "providerType": "CodeStarSourceConnection",
  "gitConfiguration": {
    "sourceActionName": "Source",
    "push": [
      {
        "branches":  { "includes": ["main"] },
        "filePaths": { "includes": ["api/**"], "excludes": ["api/docs/**"] }
      },
      { "tags": { "includes": ["v*"] } }
    ]
  }
}]`),
    p('Read it from the outside in. <code>sourceActionName</code> says which source action these filters guard. The <code>push</code> list has two entries, and matching either one is enough to start. Inside the first entry, every condition must hold: the branch is <code>main</code> and at least one changed file sits under <code>api/</code>. An exclude always beats an include, so a commit that touches only <code>api/docs/</code> is ignored. The second entry starts a run for release tags such as <code>v1.4.2</code>.',
      'Bạn đọc từ ngoài vào trong. <code>sourceActionName</code> cho biết bộ lọc này canh cho hành động nguồn nào. Danh sách <code>push</code> có hai mục, khớp một mục là đủ để chạy. Trong mục đầu, mọi điều kiện đều phải đúng: nhánh là <code>main</code> và có ít nhất một tệp thay đổi nằm dưới <code>api/</code>. Phần loại trừ luôn thắng phần bao gồm, nên commit chỉ chạm <code>api/docs/</code> bị bỏ qua. Mục thứ hai chạy cho thẻ phát hành như <code>v1.4.2</code>.'),
    p('Two surprises are worth remembering. The first push of a new branch doesn’t start a pipeline that filters by path, because there’s no earlier commit to compare files with. And if a push filter and a pull-request filter overlap, merging can start two runs.',
      'Có hai điều dễ làm bạn bất ngờ. Lần đẩy đầu tiên của một nhánh mới không khởi động đường ống có lọc theo đường dẫn, vì chưa có commit trước để so tệp. Ngoài ra, nếu bộ lọc push và bộ lọc pull request chồng nhau, một lần gộp có thể sinh ra hai lượt chạy.'),
    h('When the source isn’t Git', 'Khi nguồn không phải Git'),
    p('A partner sends LabFlow a zip of device drivers every month and has no access to your repository. An S3 source fits: the partner uploads one zip to an agreed key, and that starts the pipeline. The bucket must have versioning turned on. Each upload then gets its own version ID, so the pipeline knows precisely which file it processed even when the name never changes.',
      'Mỗi tháng, một đối tác gửi cho LabFlow một gói zip chứa trình điều khiển thiết bị và họ không có quyền vào kho mã. Nguồn S3 hợp với việc này: đối tác tải một tệp zip lên đúng đường dẫn đã thống nhất là đường ống chạy. Bucket phải bật lưu phiên bản (versioning). Mỗi lần tải lên có mã phiên bản riêng, nên đường ống biết chính xác mình xử lý tệp nào dù tên không đổi.'),
    p('Ask EventBridge to announce the upload and set <code>PollForSourceChanges</code> to <code>false</code>. If you leave that setting out of a template, the pipeline falls back to polling, which means it keeps asking whether anything is new. With both active, one upload can start two runs.',
      'Bạn để EventBridge báo khi có tệp mới và đặt <code>PollForSourceChanges</code> là <code>false</code>. Nếu mẫu cấu hình bỏ trống mục này, đường ống quay về cách hỏi dò, tức là cứ định kỳ hỏi xem có gì mới. Để cả hai cùng bật thì một lần tải lên có thể sinh hai lượt chạy.'),
    p('The third source is ECR, the container registry. This is the hybrid model from lesson 1.1: GitHub Actions has already tested and built the image, so the pipeline only needs to know which one to release. The source stage doesn’t copy hundreds of megabytes. It writes a small file, <code>imageDetail.json</code>, holding the image address with its digest, a fingerprint computed from the image content.',
      'Nguồn thứ ba là ECR, kho ảnh container. Đây là mô hình lai ở bài 1.1: GitHub Actions đã kiểm thử và dựng ảnh rồi, đường ống chỉ cần biết phải phát hành ảnh nào. Chặng nguồn không chép hàng trăm megabyte. Nó ghi một tệp nhỏ tên <code>imageDetail.json</code>, chứa địa chỉ ảnh kèm digest, tức dấu vân tay tính từ nội dung ảnh.'),
    soDo('A[Git push or tag] --> D[Source stage]\n  B[Zip in versioned S3] --> D\n  C[Image in ECR] --> D\n  D --> E[Artifact with exact revision]\n  E --> F[Next stage]',
      'A[Đẩy nhánh hoặc thẻ Git] --> D[Chặng nguồn]\n  B[Tệp zip trên S3 có phiên bản] --> D\n  C[Ảnh trong ECR] --> D\n  D --> E[Tạo tác kèm đúng phiên bản]\n  E --> F[Chặng kế tiếp]'),
    p('Tags deserve care here. A tag is a movable label, so <code>v1.4.2</code> could point at a different image tomorrow. ECR can make tags immutable and refuse a second push of the same name. But a pipeline usually watches one moving tag, for example <code>release</code>. The setting <code>IMMUTABLE_WITH_EXCLUSION</code> handles both: version tags are frozen, and only the names you list may move.',
      'Thẻ ảnh cần để ý. Thẻ là nhãn dời được, nên ngày mai <code>v1.4.2</code> có thể trỏ sang ảnh khác. ECR cho phép khoá thẻ (immutable) và từ chối lần đẩy thứ hai cùng tên. Thế nhưng đường ống thường theo dõi một thẻ hay dời, chẳng hạn <code>release</code>. Chế độ <code>IMMUTABLE_WITH_EXCLUSION</code> lo được cả hai: thẻ phiên bản bị khoá, chỉ những tên bạn liệt kê mới được dời.'),
    loi('A team pushes every image as <code>latest</code> because it seems simpler. At 2 a.m. they roll back to “the previous latest” and pull the same broken image, since the old one no longer has a name. Push a unique version tag every time and record the digest you released.',
      'Một đội đẩy ảnh nào cũng gắn <code>latest</code> vì thấy đơn giản. Hai giờ sáng, họ lùi về “bản latest trước đó” và kéo đúng ảnh đang lỗi, vì ảnh cũ chẳng còn tên nào. Mỗi lần đẩy nên có một thẻ phiên bản riêng, và ghi lại digest của ảnh đã phát hành.'),
    h('What about CodeCommit?', 'Còn CodeCommit thì sao?'),
    p('CodeCommit is AWS’s own Git hosting, and its story is a lesson in checking dates. AWS closed it to new customers in July 2024. On 25 November 2025 the documentation recorded the opposite: new customers can create repositories again. Articles written between those dates say the service is finished. Before you recommend any AWS service, open its documentation history and look for the latest notice.',
      'CodeCommit là dịch vụ chứa mã Git của chính AWS, và chuyện của nó dạy ta thói quen xem ngày tháng. Tháng 7/2024, AWS ngừng nhận khách mới. Ngày 25/11/2025, tài liệu lại ghi điều ngược lại: khách mới tạo kho được trở lại. Những bài viết trong khoảng giữa hai mốc đó đều nói dịch vụ này đã hết thời. Trước khi đề xuất một dịch vụ AWS, bạn mở trang lịch sử tài liệu của nó và tìm thông báo mới nhất.'),
    h('Stolen integration tokens, April 2022', 'Token tích hợp bị lấy cắp, tháng 4/2022'),
    p('GitHub reported that attackers had stolen OAuth tokens issued to two integrators, Heroku and Travis CI, and used them to download private repositories from dozens of organizations. The victims’ own passwords were never the issue. When you install any connector, limit it to named repositories, protect the main branch with reviews, and know where to revoke access.',
      'GitHub thông báo kẻ tấn công đã lấy cắp token OAuth cấp cho hai bên tích hợp là Heroku và Travis CI, rồi dùng chúng tải kho riêng tư của hàng chục tổ chức. Mật khẩu của các nạn nhân không hề liên quan. Khi cài bất kỳ ứng dụng kết nối nào, bạn giới hạn nó vào đúng những kho cần, bắt duyệt mã trên nhánh chính và biết sẵn chỗ thu hồi quyền.'),
  ],
  may: true, phut: 30,
  viec: [
    ['List the four steps that turn a new connection into one LabFlow’s pipeline can use, and write the two permissions its role needs on that ARN.', 'Liệt kê bốn bước để một kết nối mới dùng được cho đường ống LabFlow, và viết hai quyền mà role cần trên ARN đó.'],
    ['For seven events in the solution’s data, predict “run” or “skip” before running the script with Node.', 'Với bảy sự kiện trong dữ liệu của lời giải, bạn đoán “chạy” hay “bỏ qua” trước khi chạy mã bằng Node.'],
    ['Choose a source for a partner’s monthly zip and for an image built in GitHub Actions. Note the one setting each depends on.', 'Chọn nguồn cho gói zip hằng tháng của đối tác và cho ảnh dựng ở GitHub Actions. Ghi lại một cài đặt mà mỗi nguồn phụ thuộc vào.'],
  ],
  giai: [
    chay(`const toRegex = (glob) => new RegExp("^" + glob.split("**").map((part) =>
  part.split("*").join("[^/]*")).join(".*") + "$");
const matches = (list, value) => (list || []).some((g) => toRegex(g).test(value));
function allowed(rule, value) {
  if (!rule) return true;
  if (matches(rule.excludes, value)) return false;
  return rule.includes ? matches(rule.includes, value) : true;
}
const push = [
  { branches: { includes: ["main"] }, filePaths: { includes: ["api/**"], excludes: ["api/docs/**"] } },
  { tags: { includes: ["v*"] } },
];
function starts(event) {
  return push.some((f) => {
    if (event.tag) return Boolean(f.tags) && allowed(f.tags, event.tag);
    if (f.tags) return false;
    return allowed(f.branches, event.branch) && event.files.some((x) => allowed(f.filePaths, x));
  });
}
const events = [
  { branch: "main", files: ["api/src/booking.js"] },
  { branch: "main", files: ["api/docs/guide.md"] },
  { branch: "main", files: ["api/docs/guide.md", "api/package.json"] },
  { branch: "main", files: ["web/App.jsx"] },
  { branch: "fix/seat", files: ["api/src/booking.js"] },
  { tag: "v1.4.2" },
  { tag: "nightly-07" },
];
for (const e of events) {
  const what = e.tag ? "tag " + e.tag : e.branch + ": " + e.files.join(" + ");
  console.log(starts(e) ? "RUN " : "skip", what);
}`, `RUN  main: api/src/booking.js
skip main: api/docs/guide.md
RUN  main: api/docs/guide.md + api/package.json
skip main: web/App.jsx
skip fix/seat: api/src/booking.js
RUN  tag v1.4.2
skip tag nightly-07`),
    p('The third event is the interesting one. It changes a guide and <code>package.json</code> together. Each file is judged separately, the second one passes, and the pipeline starts. An exclude doesn’t cancel the whole commit.',
      'Sự kiện thứ ba đáng xem nhất. Nó sửa một bài hướng dẫn cùng với <code>package.json</code>. Từng tệp được xét riêng, tệp thứ hai qua được nên đường ống chạy. Phần loại trừ không xoá bỏ cả commit.'),
    p('For the last task, the partner’s zip goes to S3 and depends on versioning. The image comes from ECR and depends on version tags that can’t be overwritten. The script imitates simple glob rules for practice, so confirm unusual patterns in AWS before relying on them.',
      'Ở việc cuối, gói zip của đối tác vào S3 và phụ thuộc vào versioning. Ảnh lấy từ ECR và phụ thuộc vào thẻ phiên bản không ghi đè được. Mã này chỉ mô phỏng luật khớp mẫu đơn giản để luyện tập, mẫu nào lạ thì bạn thử trên AWS trước khi tin.'),
  ],
  tuKiem: [
    [['Why does a connection survive when the engineer who made it leaves?', 'Vì sao kết nối vẫn sống khi kỹ sư tạo ra nó nghỉ việc?'], ['The app is installed on the organization, and the connection is a resource in the AWS account. Neither depends on one person’s GitHub login. A personal token stops working as soon as its owner’s account is closed.', 'Ứng dụng được cài ở cấp tổ chức, còn kết nối là tài nguyên trong tài khoản AWS. Cả hai không phụ thuộc vào tài khoản GitHub của một người. Token cá nhân thì ngừng chạy ngay khi tài khoản chủ bị đóng.']],
    [['A commit changes api/docs/a.md and api/server.js. Does LabFlow’s pipeline run?', 'Một commit sửa api/docs/a.md và api/server.js. Đường ống LabFlow có chạy không?'], ['Yes, if it’s on main. The first file is excluded, but the second matches the include on its own, and one matching file is enough. Only a commit made up entirely of excluded or unrelated files is skipped.', 'Có, nếu ở nhánh main. Tệp đầu bị loại trừ nhưng tệp thứ hai tự nó khớp phần bao gồm, và một tệp khớp là đủ. Chỉ commit gồm toàn tệp bị loại hoặc không liên quan mới bị bỏ qua.']],
    [['Why must an S3 source bucket have versioning on?', 'Vì sao bucket S3 làm nguồn phải bật versioning?'], ['The partner overwrites the same object name every month. The version ID is the only thing that tells two uploads apart, so the pipeline needs it to record what it processed and to release an earlier file again.', 'Tháng nào đối tác cũng ghi đè cùng một tên tệp. Mã phiên bản là thứ duy nhất phân biệt hai lần tải lên, nên đường ống cần nó để ghi lại mình đã xử lý tệp nào và phát hành lại tệp cũ khi cần.']],
    [['What does an ECR source pass to the next stage?', 'Nguồn ECR trao gì cho chặng sau?'], ['A small imageDetail.json with the image address and digest. The layers stay in the registry until the target pulls them. Because the digest identifies content, the deploy stage can use the exact image even if a tag moves meanwhile.', 'Một tệp nhỏ imageDetail.json chứa địa chỉ và digest của ảnh. Các lớp ảnh vẫn nằm trong kho cho tới khi nơi chạy kéo về. Digest gắn với nội dung, nên chặng triển khai dùng đúng ảnh dù thẻ có bị dời giữa chừng.']],
  ],
  phongVan: [
    [['Why CodeConnections instead of a personal token?', 'Vì sao dùng CodeConnections thay cho token cá nhân?'], ['“The token belongs to a person, so its scope is usually too wide and it dies when they leave. A connection uses an app installed on the organization for selected repositories. I grant one role the right to use one connection, and there’s no secret in the pipeline definition.”', '“Token thuộc về một người, nên quyền thường quá rộng và hỏng khi họ nghỉ. Kết nối dùng ứng dụng cài ở tổ chức, chỉ cho những kho được chọn. Em cấp cho một role quyền dùng một kết nối, và trong định nghĩa đường ống không có bí mật nào.”']],
    [['A new zip landed in S3 and the pipeline didn’t start. What do you check?', 'Có tệp zip mới trên S3 mà đường ống không chạy. Em kiểm tra gì?'], ['“I follow the event. Is versioning on, and was the object written to the exact key? Does the bucket send events to EventBridge, and does the rule match that key? Then I look at whether the rule’s role may start the pipeline. If a run started and failed, that’s different, and I’d check S3 and KMS permissions.”', '“Em lần theo sự kiện. Versioning đã bật chưa, tệp có đúng đường dẫn không? Bucket có gửi sự kiện sang EventBridge không, luật có khớp đường dẫn ấy không? Sau đó em xem role của luật có quyền khởi động đường ống không. Nếu lượt chạy đã bắt đầu rồi mới hỏng thì là chuyện khác, em xem quyền S3 và KMS.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-1-3-codebuild', 'Lesson 1.3: turn that source into a tested package with CodeBuild.', 'Bài 1.3: biến mã nguồn thành gói đã kiểm thử bằng CodeBuild.'),
  lien: [link('git', 'git-7-2-tag-semver', 'Git · Tags and versions', 'Git · Thẻ và phiên bản'),
    link('git', 'git-6-4-bao-ve-nhanh', 'Git · Branch protection', 'Git · Bảo vệ nhánh'),
    link('docker', 'dk-3-2-tag-digest', 'Docker · Tags and digests', 'Docker · Thẻ và digest'),
    link('cloud-aws', 'aws-2-5-phien-ban-vong-doi', 'Cloud AWS · S3 versioning', 'Cloud AWS · Phiên bản trên S3')],
});
