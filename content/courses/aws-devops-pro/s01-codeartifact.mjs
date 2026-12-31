import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const codeartifact = bai({
  lead: ['Friday afternoon, nobody has touched LabFlow’s code, and every build is red. A small public library has vanished from its registry. While the team waits, someone asks a harder question: if our build machines can download anything from the internet, who decides what gets in? In this lesson you’ll put a controlled warehouse between LabFlow and the public registries, sign in to it with temporary tokens, and block a fake package that pretends to be one of yours.',
    'Chiều thứ sáu, không ai động vào mã của LabFlow mà bản dựng nào cũng đỏ. Một thư viện nhỏ vừa biến mất khỏi kho công khai. Trong lúc chờ, có người hỏi một câu khó hơn: máy dựng của mình tải gì trên mạng cũng được, vậy ai quyết định thứ nào được vào? Bài này đặt một nhà kho có kiểm soát giữa LabFlow và các kho công khai, đăng nhập bằng token tạm thời, rồi chặn một gói giả mang tên gói nội bộ của bạn.'],
  noiDung: [
    h('One company warehouse, several rooms', 'Một tổng kho, nhiều gian'),
    p('AWS CodeArtifact stores packages: npm, Maven, PyPI, NuGet and others. A domain is the whole warehouse, and a repository is a room in it. Every file in the domain is encrypted with one KMS key. If the same version of a library appears in five repositories, it’s stored only once. One repository can hold several formats side by side.',
      'AWS CodeArtifact là nơi chứa gói thư viện: npm, Maven, PyPI, NuGet và vài loại khác. Domain là cả tổng kho, repository là một gian trong đó. Mọi tệp trong domain được mã hoá bằng cùng một khoá KMS. Một phiên bản thư viện có mặt ở năm gian thì vẫn chỉ lưu một bản. Một gian chứa được nhiều loại gói cạnh nhau.'),
    p('A domain policy can let other AWS accounts in, and a repository policy says who may read or publish. For LabFlow, developers read from a team repository, the release pipeline publishes the internal library <code>@labflow/auth-sdk</code>, and nobody publishes by hand.',
      'Chính sách của domain cho tài khoản AWS khác bước vào, còn chính sách của repository quy định ai được đọc, ai được đăng gói. Ở LabFlow, lập trình viên đọc từ kho của đội, đường ống phát hành đăng thư viện nội bộ <code>@labflow/auth-sdk</code>, và không ai đăng bằng tay.'),
    h('The path of a package', 'Đường đi của một gói'),
    soDo('A[npm ci in CodeBuild] --> B[labflow-team]\n  B --> C[labflow-internal]\n  B --> D[npm-store]\n  D --> E[npmjs.com]\n  B --> F[pypi-store]\n  F --> G[pypi.org]',
      'A[npm ci trong CodeBuild] --> B[labflow-team]\n  B --> C[labflow-internal]\n  B --> D[npm-store]\n  D --> E[npmjs.com]\n  B --> F[pypi-store]\n  F --> G[pypi.org]'),
    p('Two kinds of link appear here. An external connection joins a repository to one public registry, and each repository can have only one. An upstream joins a repository to another one in the same domain, and you can list up to ten directly. That’s why the picture has separate <code>npm-store</code> and <code>pypi-store</code> rooms: each faces one public registry, and the team repository uses both as upstreams.',
      'Hình trên có hai loại đường nối. External connection nối một kho với một kho công khai, và mỗi kho chỉ được có một. Upstream nối một kho với kho khác trong cùng domain, khai trực tiếp được tối đa mười. Vì vậy mới có hai gian riêng <code>npm-store</code> và <code>pypi-store</code>: mỗi gian quay mặt ra một kho công khai, còn kho của đội dùng cả hai làm upstream.'),
    p('Follow the first request for a date library. The team repository doesn’t have it, so it asks its upstreams in order. <code>npm-store</code> fetches it from npmjs and keeps it, and the team repository keeps a reference as well. The next build gets it from inside AWS. If the author deletes that version tomorrow, yours is still there. A version nobody ever requested isn’t, so the cache protects what you’ve already used.',
      'Ta theo lần đầu xin một thư viện xử lý ngày tháng. Kho của đội chưa có, nó hỏi các upstream theo thứ tự. <code>npm-store</code> lấy từ npmjs về và giữ lại, kho của đội cũng giữ một tham chiếu. Lần dựng sau lấy ngay trong AWS. Ngày mai tác giả có xoá phiên bản đó, bản của bạn vẫn còn. Phiên bản chưa ai xin bao giờ thì không có, nên kho đệm chỉ bảo vệ những gì bạn đã từng dùng.'),
    h('A visitor badge that expires', 'Thẻ khách có hạn'),
    p('CodeArtifact has no permanent password. Your IAM identity asks for an authorization token, which lasts twelve hours by default and at least fifteen minutes. When you’re working through an assumed role, asking for a duration of 0 makes the token end together with the role session. The root user can’t get one at all.',
      'CodeArtifact không có mật khẩu vĩnh viễn. Danh tính IAM của bạn xin một token, mặc định sống mười hai giờ, ngắn nhất mười lăm phút. Khi đang dùng một role, bạn xin thời hạn bằng 0 thì token hết hạn cùng lúc với phiên của role. Người dùng gốc thì hoàn toàn không xin được.'),
    mau('yaml', `# buildspec.yml
phases:
  pre_build:
    commands:
      - aws codeartifact login --tool npm --domain labflow
        --domain-owner 111122223333 --repository labflow-team
      - npm ci`),
    p('<code>login</code> does two jobs: it gets a token and writes it into npm’s configuration with the repository address. Similar commands exist for pip, twine, NuGet, dotnet and Swift. Maven and Gradle need one more step, because you fetch the token yourself, put it in an environment variable and let <code>settings.xml</code> read it. As written, every npm package goes through the warehouse, which is what our picture shows. If you add <code>--namespace @labflow</code>, only packages in that scope are redirected and the rest still come straight from npmjs.',
      '<code>login</code> làm hai việc: xin token rồi ghi vào cấu hình npm kèm địa chỉ kho. Có lệnh tương tự cho pip, twine, NuGet, dotnet và Swift. Maven với Gradle cần thêm một bước, vì bạn phải tự lấy token, đặt vào biến môi trường rồi để <code>settings.xml</code> đọc. Viết như trên thì mọi gói npm đều đi qua nhà kho, đúng như trong hình. Nếu bạn thêm <code>--namespace @labflow</code>, chỉ gói thuộc nhóm đó được chuyển hướng, còn lại vẫn lấy thẳng từ npmjs.'),
    p('A classic failure comes from permissions. The role has every CodeArtifact permission it needs and login is still denied, because the token is issued with the help of STS. The missing piece is the second statement below.',
      'Lỗi kinh điển nằm ở phần quyền. Role có đủ mọi quyền CodeArtifact mà đăng nhập vẫn bị từ chối, vì việc phát token có STS tham gia. Mảnh còn thiếu là khối thứ hai dưới đây.'),
    mau('json', `[
  {
    "Effect": "Allow",
    "Action": [
      "codeartifact:GetAuthorizationToken",
      "codeartifact:GetRepositoryEndpoint",
      "codeartifact:ReadFromRepository"
    ],
    "Resource": [
      "arn:aws:codeartifact:ap-southeast-1:111122223333:domain/labflow",
      "arn:aws:codeartifact:ap-southeast-1:111122223333:repository/labflow/labflow-team"
    ]
  },
  {
    "Effect": "Allow",
    "Action": "sts:GetServiceBearerToken",
    "Resource": "*",
    "Condition": {
      "StringEquals": { "sts:AWSServiceName": "codeartifact.amazonaws.com" }
    }
  }
]`),
    h('The fake version 99', 'Bản giả số 99'),
    p('In February 2021 a security researcher described how he had run his own code inside more than 35 large companies, with permission through their bug bounty programs. He found names of internal packages in public files, then published packages with the same names and very high version numbers on public registries. Some build systems compared the two sources, saw a “newer” version outside and installed it. The technique is called dependency confusion.',
      'Tháng 2/2021, một nhà nghiên cứu bảo mật kể lại cách anh chạy được mã của mình bên trong hơn 35 công ty lớn, có phép thông qua chương trình săn lỗi của họ. Anh tìm tên các gói nội bộ lộ ra trong tệp công khai, rồi đăng gói trùng tên với số phiên bản rất cao lên kho công khai. Có hệ thống dựng so hai nguồn, thấy bên ngoài có bản “mới hơn” và cài luôn. Kỹ thuật này gọi là dependency confusion.'),
    p('Picture it at LabFlow. Your real library is at 1.4.2, and someone publishes 99.0.0 under the same name. The install script inside runs on your build machine, right beside the build role’s credentials.',
      'Bạn hình dung chuyện đó ở LabFlow. Thư viện thật đang ở bản 1.4.2, có người đăng bản 99.0.0 cùng tên. Script cài đặt bên trong chạy ngay trên máy dựng, sát bên khoá tạm của role dựng.'),
    p('CodeArtifact answers with origin controls: rules about how a package may enter. A package group applies them by name pattern, so one rule covers every current and future <code>@labflow</code> package.',
      'CodeArtifact đáp lại bằng origin controls, tức các luật về đường một gói được phép vào. Package group áp luật theo mẫu tên, nên một luật phủ hết mọi gói <code>@labflow</code> hiện có và sau này.'),
    bang([['Group', 'Nhóm'], 'PUBLISH', 'EXTERNAL_UPSTREAM', 'INTERNAL_UPSTREAM'],
      ['<code>/npm/labflow/*</code>', ['Allow', 'Cho'], ['Block', 'Chặn'], ['Allow', 'Cho']],
      [['<code>/*</code> (everything else)', '<code>/*</code> (mọi gói khác)'], ['Block', 'Chặn'], ['Allow', 'Cho'], ['Allow', 'Cho']]),
    p('Read the first row as a sentence: our packages may be published by us, may move between our own rooms, and may never arrive from outside. The second row is the mirror image for public libraries. CodeArtifact also sets sensible defaults per package from the way its first version arrived, but the group protects you before that first version exists.',
      'Bạn đọc dòng đầu thành một câu: gói của mình thì mình được đăng, được chuyển giữa các gian của mình, và không bao giờ được đi từ ngoài vào. Dòng hai là hình ảnh ngược lại cho thư viện công khai. CodeArtifact cũng tự đặt mặc định hợp lý cho từng gói theo cách phiên bản đầu tiên đi vào, nhưng luật nhóm bảo vệ bạn từ trước khi có phiên bản đầu tiên ấy.'),
    loi('To fix a 404 quickly, someone opens EXTERNAL_UPSTREAM for the internal group because “the package can’t be found”. The build goes green, and the door for version 99 is now open. A 404 on an internal package usually means it was never published, or the repository isn’t connected to the internal one.',
      'Muốn sửa nhanh lỗi 404, có người mở EXTERNAL_UPSTREAM cho nhóm nội bộ vì “không tìm thấy gói”. Bản dựng xanh, và cửa cho bản số 99 cũng mở luôn. Gói nội bộ báo 404 thường do chưa được đăng, hoặc kho của đội chưa nối tới kho nội bộ.'),
    h('Production gets only what was checked', 'Sản phẩm chỉ nhận thứ đã kiểm'),
    p('Larger teams add a production repository with no path to the outside. A new version arrives in the development repository, CodeArtifact sends an event to EventBridge, and a rule you write starts a scan. Versions that pass are copied across with <code>copy-package-versions</code>. Nothing scans by itself; you build that step.',
      'Đội lớn thêm một kho cho sản phẩm, hoàn toàn không có đường ra ngoài. Phiên bản mới vào kho phát triển, CodeArtifact gửi sự kiện sang EventBridge, và một luật bạn viết sẽ gọi bước quét. Phiên bản đạt được chép sang bằng <code>copy-package-versions</code>. Không có gì tự quét cả, bước đó bạn phải dựng.'),
    p('Builds in a private subnet can reach all this without the internet through two interface endpoints, <code>codeartifact.api</code> and <code>codeartifact.repositories</code>, plus an S3 gateway endpoint for the files. Interface endpoints are billed by the hour, so a small project may do fine with a lockfile, <code>npm ci</code> and automatic vulnerability alerts.',
      'Lần dựng trong mạng con riêng tới được những kho này mà không cần Internet, nhờ hai interface endpoint <code>codeartifact.api</code> và <code>codeartifact.repositories</code>, cộng một S3 gateway endpoint để lấy tệp. Interface endpoint tính tiền theo giờ, nên dự án nhỏ chỉ cần lockfile, <code>npm ci</code> và cảnh báo lỗ hổng tự động là đã ổn.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Draw LabFlow’s domain with stores for npm, Maven and PyPI, an internal repository, a development one and a production one. Mark which rooms may face the internet.', 'Vẽ domain của LabFlow gồm kho hứng cho npm, Maven, PyPI, một kho nội bộ, một kho phát triển và một kho sản phẩm. Đánh dấu gian nào được quay ra Internet.'],
    ['Run the resolver from the solution and explain the difference between lines A, B and C in your own words.', 'Chạy mã trong lời giải rồi giải thích bằng lời của bạn dòng A, B và C khác nhau ở đâu.'],
    ['Match each symptom to a cause: 401 in the afternoon after a green morning; access denied during login; 404 for a public package; publishing refused.', 'Ghép từng triệu chứng với nguyên nhân: sáng xanh mà chiều báo 401; bị từ chối lúc đăng nhập; 404 với gói công khai; không cho đăng gói.'],
  ],
  giai: [
    chay(`const internal = { "@labflow/auth-sdk": ["1.4.1", "1.4.2"] };
const npmjs = { "@labflow/auth-sdk": ["99.0.0"], "date-tools": ["3.1.0", "3.2.0"] };
const num = (v) => v.split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [num(a), num(b)];
  const i = [0, 1, 2].find((n) => x[n] !== y[n]);
  return i === undefined ? 0 : y[i] - x[i];
};
function resolve(name, { externalUpstream, pin }) {
  const seen = (internal[name] || []).map((v) => ({ v, from: "internal" }));
  if (externalUpstream === "ALLOW") {
    (npmjs[name] || []).forEach((v) => seen.push({ v, from: "npmjs" }));
  }
  seen.sort((a, b) => newer(a.v, b.v));
  const pick = pin ? seen.find((s) => s.v === pin) : seen[0];
  return pick ? name + "@" + pick.v + " from " + pick.from : name + ": 404 not found";
}
console.log("A open upstream   ", resolve("@labflow/auth-sdk", { externalUpstream: "ALLOW" }));
console.log("B upstream blocked", resolve("@labflow/auth-sdk", { externalUpstream: "BLOCK" }));
console.log("C open, lockfile  ", resolve("@labflow/auth-sdk", { externalUpstream: "ALLOW", pin: "1.4.2" }));
console.log("D public package  ", resolve("date-tools", { externalUpstream: "ALLOW" }));
console.log("E public, blocked ", resolve("date-tools", { externalUpstream: "BLOCK" }));
const allowed = new Set(["codeartifact:GetAuthorizationToken", "codeartifact:GetRepositoryEndpoint",
  "codeartifact:ReadFromRepository"]);
const needed = ["codeartifact:GetAuthorizationToken", "sts:GetServiceBearerToken"];
console.log("login missing     ", needed.filter((a) => !allowed.has(a)).join(", ") || "nothing");`, `A open upstream    @labflow/auth-sdk@99.0.0 from npmjs
B upstream blocked @labflow/auth-sdk@1.4.2 from internal
C open, lockfile   @labflow/auth-sdk@1.4.2 from internal
D public package   date-tools@3.2.0 from npmjs
E public, blocked  date-tools: 404 not found
login missing      sts:GetServiceBearerToken`),
    p('In A the highest number wins and the attacker’s package is chosen. In B the outside copy never enters the comparison. In C the lockfile pins 1.4.2, so this build is safe, but the next person who updates dependencies would meet version 99. That’s why you want both the lockfile and the block. Line E shows the opposite mistake: the same block on a public library stops real work. The names and versions are invented.',
      'Ở dòng A, số lớn nhất thắng nên gói của kẻ tấn công được chọn. Ở B, bản bên ngoài không được đem ra so. Ở C, tệp khoá ghim 1.4.2 nên lần dựng này an toàn, nhưng người kế tiếp cập nhật thư viện sẽ gặp bản 99. Vì thế bạn cần cả lockfile lẫn luật chặn. Dòng E là lỗi ngược lại: áp cùng luật chặn cho thư viện công khai thì công việc thật bị đứng. Tên gói và số phiên bản đều là giả định.'),
    p('For the symptoms, in order: the token expired, so log in again; <code>sts:GetServiceBearerToken</code> is missing; no external connection or upstream leads to that registry; origin controls block publishing under that name. Only the store rooms face the internet.',
      'Theo thứ tự triệu chứng: token hết hạn, đăng nhập lại; thiếu <code>sts:GetServiceBearerToken</code>; chưa có external connection hoặc upstream dẫn tới kho đó; origin controls chặn đăng gói mang tên ấy. Chỉ những kho hứng mới quay ra Internet.'),
  ],
  tuKiem: [
    [['Why have separate npm-store and pypi-store repositories?', 'Vì sao phải có npm-store và pypi-store riêng?'], ['A repository accepts a single external connection. Giving each public registry its own store and adding both as upstreams lets the team use one address for everything, and it keeps the internet-facing part small.', 'Mỗi repository chỉ nhận một external connection. Cho mỗi kho công khai một gian hứng rồi nối cả hai làm upstream thì đội chỉ cần một địa chỉ cho mọi loại gói, và phần quay ra Internet cũng nhỏ lại.']],
    [['A public author deletes a version you use. Does your build break?', 'Tác giả xoá phiên bản bạn đang dùng khỏi kho công khai. Bản dựng có hỏng không?'], ['Not if that version was requested through CodeArtifact earlier, because a copy is kept in your domain. A version you never requested has no copy, so moving to it would fail.', 'Không, nếu phiên bản đó từng được xin qua CodeArtifact, vì domain của bạn đã giữ một bản. Phiên bản chưa từng xin thì không có bản lưu, chuyển sang nó sẽ hỏng.']],
    [['The role has codeartifact:* and login is denied. Why?', 'Role có codeartifact:* mà đăng nhập vẫn bị từ chối. Vì sao?'], ['Issuing the token also requires sts:GetServiceBearerToken, which belongs to another service, so codeartifact:* doesn’t include it. Add it to the role with a condition for codeartifact.amazonaws.com. Putting it in the domain policy has no effect.', 'Phát token còn cần sts:GetServiceBearerToken, quyền này thuộc dịch vụ khác nên codeartifact:* không bao gồm. Thêm nó vào role kèm điều kiện cho codeartifact.amazonaws.com. Đặt nó trong chính sách của domain thì không có tác dụng.']],
    [['Is a lockfile enough against dependency confusion?', 'Chỉ dùng lockfile đã đủ chống dependency confusion chưa?'], ['It protects builds that install exactly what’s locked. The risk returns when someone updates or adds a package, since versions are compared again at that moment. Blocking outside sources for internal names closes that gap.', 'Nó bảo vệ những lần dựng cài đúng thứ đã khoá. Rủi ro quay lại khi có người cập nhật hoặc thêm gói, vì lúc đó phiên bản lại được so từ đầu. Chặn nguồn ngoài cho tên nội bộ sẽ bịt khoảng hở này.']],
  ],
  phongVan: [
    [['Why run a private package repository at all?', 'Vì sao cần kho gói riêng?'], ['“Three reasons. Builds keep working if a public package disappears. Teams can share internal libraries with normal IAM permissions. And I get one place to decide what may come in, so an attacker can’t publish a package with our name and have us install it.”', '“Có ba lý do. Gói công khai biến mất thì bản dựng vẫn chạy. Các đội chia sẻ thư viện nội bộ bằng quyền IAM bình thường. Và em có một chỗ để quyết định thứ gì được vào, nên kẻ xấu không thể đăng một gói mang tên của mình rồi khiến hệ thống tự cài.”']],
    [['How would you design it for several AWS accounts?', 'Nếu có nhiều tài khoản AWS thì em thiết kế ra sao?'], ['“One domain in a shared tools account, so storage and encryption are in one place. The domain policy lets the organization’s accounts get tokens, and repository policies give read access per environment. Production reads from a repository with no outside link, and only scanned versions are copied there.”', '“Em đặt một domain ở tài khoản công cụ dùng chung, để lưu trữ và mã hoá nằm một nơi. Chính sách domain cho các tài khoản trong tổ chức lấy token, chính sách từng kho cấp quyền đọc theo môi trường. Môi trường thật đọc từ kho không nối ra ngoài, chỉ phiên bản đã quét mới được chép sang.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-2-1-codepipeline', 'Lesson 2.1: join source, build and deploy into one pipeline.', 'Bài 2.1: ghép nguồn, dựng và triển khai thành một đường ống.'),
  lien: [link('nodejs', 'nodejs-4-2-semver-lockfile', 'Node.js · Versions and lockfiles', 'Node.js · Phiên bản và lockfile'),
    link('nodejs', 'nodejs-4-3-bao-mat-npm', 'Node.js · npm security', 'Node.js · Bảo mật npm'),
    link('web-security', 'sec-8-2-goi-doc', 'Web Security · Malicious packages', 'Bảo mật web · Gói độc'),
    link('github-actions', 'ga-14-2-bao-mat-chuoi-cung-ung', 'GitHub Actions · Supply-chain security', 'GitHub Actions · Chuỗi cung ứng')],
});
