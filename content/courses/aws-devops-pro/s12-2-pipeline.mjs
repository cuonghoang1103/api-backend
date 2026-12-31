import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const pipeline = bai({
  duAn: true,
  lead: ['It’s Friday evening. Someone on the LabFlow team fixes a network setting straight in production, and a minute later the front page shows a 502. The previous version is gone, so there’s nothing to go back to. Everybody agrees this mustn’t happen again, and then Monday comes. In this part of the project you build the thing that makes it hard to repeat: infrastructure that shows its changes before it makes them, a build that proves its tests, a person who approves, and a release that takes itself back.',
    'Tối thứ sáu, một người trong đội LabFlow sửa thẳng một cài đặt mạng trên production, và một phút sau trang chủ hiện lỗi 502. Bản trước không còn, nên chẳng có gì để quay về. Ai cũng đồng ý chuyện này không được lặp lại, rồi thứ hai tới và mọi người quên. Trong phần này của dự án, bạn dựng thứ khiến nó khó lặp lại: hạ tầng cho xem thay đổi trước khi làm, bản dựng có bằng chứng kiểm thử, một người duyệt, và một lần phát hành biết tự rút lại.'],
  noiDung: [
    h('Before you deploy anything', 'Trước khi triển khai bất cứ thứ gì'),
    p('<strong>On paper: free.</strong> Write every file, run the checker below, and go through the scenarios by hand. <strong>On AWS: this costs money from the first minute.</strong> The estimate from lesson 12.1 was about 0.13 USD an hour per environment, plus a second set of tasks during a release. CodeBuild’s small machine is 0.005 USD a minute after 100 free minutes a month, and a V2 pipeline is 0.002 USD per action minute after 100 free. A KMS key is 1 USD a month. Prices are for us-east-1, read on 31 December 2026.',
      '<strong>Trên giấy: miễn phí.</strong> Viết đủ các tệp, chạy bộ kiểm bên dưới và đi qua từng tình huống bằng tay. <strong>Trên AWS: tốn tiền ngay từ phút đầu.</strong> Ước tính ở bài 12.1 là khoảng 0,13 USD một giờ cho mỗi môi trường, cộng bộ task thứ hai trong lúc phát hành. Máy nhỏ của CodeBuild tính 0,005 USD một phút sau 100 phút miễn phí mỗi tháng, đường ống V2 tính 0,002 USD mỗi phút hành động sau 100 phút miễn phí. Khoá KMS là 1 USD một tháng. Giá us-east-1, đọc ngày 31/12/2026.'),
    p('Decide the end now. Set a budget alert, tag everything <code>project=labflow-final</code>, and plan a block of three hours that finishes with deletion in this order: empty the bucket including old versions, delete the images, delete the production, staging and tools stacks, then look for what’s left. Lesson 12.4 has the full list. If you can’t finish today, delete today and rebuild tomorrow. With infrastructure as code that’s a feature.',
      'Quyết luôn cách kết thúc. Đặt cảnh báo ngân sách, gắn thẻ <code>project=labflow-final</code> cho mọi thứ, và xếp một khung ba tiếng kết thúc bằng việc xoá theo thứ tự: dọn rỗng bucket kể cả phiên bản cũ, xoá ảnh, xoá stack production, staging rồi tools, sau đó tìm xem còn sót gì. Bài 12.4 có danh sách đầy đủ. Hôm nay không xong thì hôm nay cứ xoá, mai dựng lại. Có hạ tầng bằng mã, đó lại là điểm hay.'),
    h('Requirement 1: see the change before it happens', 'Yêu cầu 1: thấy thay đổi trước khi nó xảy ra'),
    p('Describe the network, load balancer, ECS service, registry and alarms in CloudFormation or CDK. Nothing reaches staging or production without a <strong>change set</strong> that a person has read. It’s the quote a builder gives you before knocking down a wall. The column to look at is <code>Replacement</code>. “False” means the resource is edited in place. “True” means a new one is created and the old one goes, with its address and possibly its data.',
      'Mô tả mạng, bộ cân bằng tải, dịch vụ ECS, kho ảnh và các cảnh báo bằng CloudFormation hoặc CDK. Không thứ gì lên staging hay production nếu chưa có một <strong>change set</strong> được người đọc qua. Nó giống tờ dự toán thợ đưa bạn trước khi đập tường. Cột cần nhìn là <code>Replacement</code>. “False” là sửa tại chỗ. “True” là tạo cái mới và bỏ cái cũ, mất luôn địa chỉ và có khi cả dữ liệu.'),
    p('Protect the database with a retain policy, so that deleting or replacing the stack leaves it alone. Then remember that you did, because a retained database keeps charging after the stack is gone. If somebody edits production by hand, a newer option called a drift-aware change set also compares with what’s really there.',
      'Bảo vệ cơ sở dữ liệu bằng chính sách giữ lại, để khi xoá hay thay stack nó vẫn còn. Rồi nhớ là mình đã đặt như vậy, vì cơ sở dữ liệu được giữ lại vẫn tính tiền sau khi stack đã mất. Nếu có người sửa tay trên production, một lựa chọn mới tên là drift-aware change set sẽ so luôn với trạng thái đang có thật.'),
    h('Requirement 2: a build that shows its evidence', 'Yêu cầu 2: bản dựng có bằng chứng'),
    p('CodeBuild runs the tests, publishes a JUnit report and pushes one image tagged with the commit ID. A red test must never lead to a pushed image. You met the trap in lesson 1.3: <code>post_build</code> still runs after a failed <code>build</code>. The skeleton shows the shape and leaves the thinking to you.',
      'CodeBuild chạy kiểm thử, xuất báo cáo JUnit và đẩy một ảnh gắn thẻ theo mã commit. Kiểm thử đỏ thì tuyệt đối không có ảnh nào được đẩy. Bạn đã gặp cái bẫy này ở bài 1.3: <code>post_build</code> vẫn chạy sau khi <code>build</code> hỏng. Khung dưới đây chỉ cho thấy hình dáng, phần suy nghĩ để lại cho bạn.'),
    mau('yaml', `version: 0.2
phases:
  build:
    commands:
      - <run tests and write reports/junit.xml>
      - <build the image, tag it with the commit>
  post_build:
    commands:
      - <stop here if the build failed>
      - <push the image, record its digest>
reports:
  unit-tests:
    files: ["junit.xml"]
    base-directory: reports
    file-format: JUNITXML
artifacts:
  files: [imageDetail.json, taskdef.json, appspec.yaml]`,
    `version: 0.2
phases:
  build:
    commands:
      - <chạy kiểm thử và ghi reports/junit.xml>
      - <dựng ảnh, gắn thẻ theo commit>
  post_build:
    commands:
      - <dừng tại đây nếu bản dựng hỏng>
      - <đẩy ảnh, ghi lại digest>
reports:
  unit-tests:
    files: ["junit.xml"]
    base-directory: reports
    file-format: JUNITXML
artifacts:
  files: [imageDetail.json, taskdef.json, appspec.yaml]`),
    p('The three artifact files are what the CodePipeline action for ECS blue/green through CodeDeploy expects. <code>imageDetail.json</code> carries the image address, <code>taskdef.json</code> has a placeholder where that address goes, and the AppSpec tells CodeDeploy which container and port receive traffic. The plain rolling ECS action uses a different file, <code>imagedefinitions.json</code>. Mixing them up is one of the most common reasons a first deployment fails.',
      'Ba tệp tạo tác là thứ hành động ECS blue/green qua CodeDeploy của CodePipeline cần có. <code>imageDetail.json</code> mang địa chỉ ảnh, <code>taskdef.json</code> có chỗ trống để điền địa chỉ đó, còn AppSpec cho CodeDeploy biết container và cổng nào nhận lưu lượng. Hành động ECS cuốn chiếu bình thường lại dùng tệp khác, <code>imagedefinitions.json</code>. Lẫn hai loại này là lý do rất hay gặp khiến lần triển khai đầu tiên hỏng.'),
    p('Treat the build as a place an attacker would like to stand. In 2021 a modified Codecov script copied environment variables out of customers’ CI systems. Give the build role only what this project needs, pin the tools you download and check them.',
      'Hãy coi nơi dựng là chỗ kẻ tấn công rất muốn đứng vào. Năm 2021, một script Codecov bị sửa đã chép biến môi trường ra khỏi hệ thống CI của nhiều khách hàng. Role của phần dựng chỉ được cấp đúng thứ dự án cần, công cụ tải về phải ghim phiên bản và kiểm lại.'),
    h('Requirement 3: one image, one signature', 'Yêu cầu 3: một ảnh, một chữ ký duyệt'),
    p('Staging and production run the same digest. No rebuild in between, because a rebuild may pick up a newer library that nobody tested. After staging, a manual approval waits for someone who didn’t write the change. Put useful facts in the message: the commit, the test report, the change set and the state of the alarms. An approver who only sees a button will press it.',
      'Staging và production chạy cùng một digest. Ở giữa không dựng lại, vì dựng lại có thể kéo về một thư viện mới hơn mà chưa ai thử. Sau staging, bước duyệt tay chờ một người không phải tác giả của thay đổi. Trong tin nhắn hãy đưa thông tin có ích: commit, báo cáo kiểm thử, change set và trạng thái cảnh báo. Người duyệt chỉ thấy mỗi cái nút thì sẽ bấm nút.'),
    h('Requirement 4: a release that takes itself back', 'Yêu cầu 4: bản phát hành biết tự rút lại'),
    soDo('A[New tasks start: green] --> B[Test listener: smoke test]\n  B -->|fails| X[Stop: users never saw it]\n  B -->|passes| C[Canary: 10% of users]\n  C -->|alarm fires| R[All traffic back to blue]\n  C -->|quiet| D[100% on green]\n  D --> E[Keep blue for a while, then remove it]',
      'A[Mở task mới: green] --> B[Listener thử: kiểm thử khói]\n  B -->|hỏng| X[Dừng: người dùng chưa hề thấy]\n  B -->|đạt| C[Canary: 10% người dùng]\n  C -->|cảnh báo nổ| R[Toàn bộ lưu lượng về blue]\n  C -->|im| D[100% sang green]\n  D --> E[Giữ blue thêm một lúc rồi mới bỏ]'),
    p('With CodeDeploy, the ECS service uses the <code>CODE_DEPLOY</code> controller, the load balancer has a production and a test listener, and there are two target groups. The hook <code>AfterAllowTestTraffic</code> is your chance to test green before any customer reaches it. Attach the two alarms from your design and turn on rollback for both a failed deployment and an alarm.',
      'Với CodeDeploy, dịch vụ ECS dùng bộ điều khiển <code>CODE_DEPLOY</code>, bộ cân bằng tải có một listener thật và một listener thử, cùng hai target group. Hook <code>AfterAllowTestTraffic</code> là cơ hội thử green trước khi có khách nào chạm tới. Gắn hai cảnh báo trong thiết kế, và bật lùi bản cho cả trường hợp triển khai hỏng lẫn khi cảnh báo nổ.'),
    p('You may choose the strategies built into ECS instead. They use the <code>ECS</code> controller and don’t need the AppSpec or CodeDeploy. If you do, say in your README which files disappear and what replaces the hook. A choice you can explain earns the same marks.',
      'Bạn được chọn các chiến lược có sẵn trong ECS thay thế. Chúng dùng bộ điều khiển <code>ECS</code>, không cần AppSpec hay CodeDeploy. Nếu chọn cách này, ghi trong README tệp nào biến mất và cái gì thay cho hook. Lựa chọn giải thích được thì điểm như nhau.'),
    loi('The rollback worked in the demo, so the team relaxed. The next release renamed a column. Traffic returned to blue within seconds, and blue crashed because its column was gone. Every database change in this project must let the old and the new version run together. Add first, remove in a later release.',
      'Lùi bản chạy ngon trong buổi trình diễn nên cả đội yên tâm. Lần phát hành sau đổi tên một cột. Lưu lượng về blue trong vài giây, và blue sập vì cột của nó không còn. Mọi thay đổi cơ sở dữ liệu trong dự án này phải để bản cũ và bản mới chạy cùng nhau được. Thêm trước, bỏ ở lần phát hành sau.'),
    loi('Someone ends blue the moment green reaches 100%, to save a few cents. The memory leak appears after twenty minutes. Without blue, going back means a new deployment instead of a switch. Keep the old tasks for a period you choose on purpose, and write down why.',
      'Có người tắt blue ngay khi green đạt 100% để tiết kiệm vài xu. Hai mươi phút sau mới lộ ra rò rỉ bộ nhớ. Không còn blue, quay về là một lần triển khai mới chứ không phải gạt công tắc. Giữ task cũ trong một khoảng thời gian bạn cố ý chọn, và ghi lại lý do.'),
  ],
  may: true, phut: 40,
  viec: [
    ['Write the infrastructure template and the buildspec. Then write what the change set should show for two edits: raising the task count, and renaming a target group.', 'Viết template hạ tầng và buildspec. Sau đó ghi ra change set sẽ hiện gì với hai thay đổi: tăng số task, và đổi tên target group.'],
    ['Write the pipeline definition with five stages. The approval message must contain four facts that the approver needs.', 'Viết khai báo đường ống gồm năm chặng. Tin nhắn duyệt phải có bốn thông tin mà người duyệt cần.'],
    ['Describe three failed releases and where each one stops: a red unit test, a smoke test that fails on green, and errors that appear only at 10% traffic.', 'Mô tả ba lần phát hành hỏng và chỗ mỗi lần bị chặn: kiểm thử đơn vị đỏ, kiểm thử khói hỏng trên green, và lỗi chỉ lộ ra ở 10% lưu lượng.'],
    ['Put the records of your own runs, real or simulated, into the checker. Add one check that fits your design.', 'Đưa bản ghi các lượt chạy của bạn, thật hoặc giả lập, vào bộ kiểm. Thêm một phép kiểm hợp với thiết kế của bạn.'],
  ],
  giai: [
    p('This checker reads release records and refuses the ones that broke a rule. The three records are examples. It’s a tool for you, and it doesn’t replace the pipeline’s own conditions.',
      'Bộ kiểm này đọc bản ghi phát hành và từ chối những lượt phạm luật. Ba bản ghi trong đó chỉ là ví dụ. Nó là công cụ cho bạn, không thay cho điều kiện của chính đường ống.'),
    chay(`// Replace these records with what your own pipeline printed.
const runs = [
  { name: "good release", built: "sha256:aa11", staging: "sha256:aa11", production: "sha256:aa11",
    testsPassed: true, author: "dev-1", approver: "lead-1", alarmAtStart: "OK" },
  { name: "rebuilt for prod", built: "sha256:aa11", staging: "sha256:aa11", production: "sha256:bb22",
    testsPassed: true, author: "dev-1", approver: "lead-1", alarmAtStart: "OK" },
  { name: "self-approved", built: "sha256:cc33", staging: "sha256:cc33", production: "sha256:cc33",
    testsPassed: true, author: "dev-1", approver: "dev-1", alarmAtStart: "ALARM" },
];
const checks = {
  "same image everywhere": (r) => r.built === r.staging && r.staging === r.production,
  "tests passed": (r) => r.testsPassed,
  "approved by someone else": (r) => r.author !== r.approver,
  "alarms were OK at start": (r) => r.alarmAtStart === "OK",
};
for (const run of runs) {
  const failed = Object.keys(checks).filter((name) => !checks[name](run));
  console.log(run.name + ":", failed.length ? "REJECT, " + failed.join("; ") : "accept");
}`, `good release: accept
rebuilt for prod: REJECT, same image everywhere
self-approved: REJECT, approved by someone else; alarms were OK at start`),
    p('Hints. If a renamed target group surprises you, look up the update behaviour of its <code>Name</code> property in the CloudFormation reference. If the pipeline can’t decrypt in staging, go back to the four permission points of 12.1. If CodeDeploy refuses the task definition, check the placeholder’s spelling. And if an alarm is red before the release, decide whether the pipeline waits or stops. Don’t leave that to luck.',
      'Gợi ý. Nếu việc đổi tên target group làm bạn bất ngờ, tra hành vi cập nhật của thuộc tính <code>Name</code> trong tài liệu CloudFormation. Nếu đường ống không giải mã được ở staging, quay lại bốn chỗ cấp quyền của bài 12.1. Nếu CodeDeploy không nhận task definition, soát chính tả của chỗ trống. Còn nếu cảnh báo đã đỏ trước khi phát hành, bạn quyết định đường ống chờ hay dừng. Đừng phó mặc cho may rủi.'),
    bang([['Grading, 30 points', 'Bảng chấm, 30 điểm'], ['Full marks when', 'Trọn điểm khi'], ['Points', 'Điểm']],
      [['Infrastructure', 'Hạ tầng'], ['A clean copy can be created from Git, and each replacement is noticed before it happens', 'Dựng được bản sạch từ Git, mọi lần thay tài nguyên đều được thấy trước'], '7'],
      [['Build', 'Bản dựng'], ['Red tests never push. The report and the digest are kept', 'Kiểm thử đỏ thì không đẩy. Báo cáo và digest được lưu'], '6'],
      [['Promotion and approval', 'Đưa đi tiếp và duyệt'], ['Same digest everywhere, a second person, a message with facts', 'Cùng digest ở mọi nơi, có người thứ hai, tin nhắn có thông tin'], '6'],
      [['Release and rollback', 'Phát hành và lùi bản'], ['The three failures stop where you predicted, and the old version stays ready for a stated time', 'Ba lần hỏng dừng đúng chỗ bạn đoán, bản cũ còn sẵn trong khoảng thời gian đã ghi'], '8'],
      [['Clean-up', 'Dọn dẹp'], ['Written before deployment, checked the next day', 'Viết trước khi triển khai, kiểm lại hôm sau'], '3']),
  ],
  tuKiem: [
    [['The change set says Replacement: True for the database. What do you do?', 'Change set báo Replacement: True cho cơ sở dữ liệu. Bạn làm gì?'], ['Don’t execute it. Find the property that forces the replacement and look for an in-place way or a planned migration. Continue only with a tested backup and an agreed window.', 'Không thực thi. Tìm thuộc tính nào bắt phải thay, rồi tìm cách sửa tại chỗ hoặc lên kế hoạch di chuyển. Chỉ làm tiếp khi có bản sao lưu đã thử khôi phục và khung giờ đã thống nhất.']],
    [['Why compare digests and not tags?', 'Vì sao so digest mà không so thẻ?'], ['A tag is a label that can be moved to another image, unless the repository forbids it. A digest is calculated from the content, so equal digests mean the same image.', 'Thẻ là cái nhãn có thể dán sang ảnh khác, trừ khi kho ảnh cấm. Digest tính từ nội dung, nên digest giống nhau nghĩa là cùng một ảnh.']],
    [['Smoke test on green passes, yet users at 10% see errors. Is the pipeline badly designed?', 'Kiểm thử khói trên green đạt, mà 10% người dùng vẫn gặp lỗi. Đường ống thiết kế dở à?'], ['No. Some faults need real data, real load or real browsers. The canary exists for exactly this case. Afterwards, ask whether a cheap test could have found it earlier.', 'Không. Có lỗi phải gặp dữ liệu thật, tải thật hay trình duyệt thật mới lộ. Canary sinh ra đúng cho trường hợp này. Sau đó hãy hỏi xem có phép thử rẻ nào bắt được nó sớm hơn không.']],
    [['How do the files for the CodeDeploy action differ from those of the rolling ECS action?', 'Hành động CodeDeploy và hành động ECS cuốn chiếu khác nhau ở những tệp nào?'], ['CodeDeploy needs imageDetail.json, taskdef.json and an AppSpec. The rolling action reads a single imagedefinitions.json. The deployment controller of the service differs as well, and it has to match the action.', 'CodeDeploy cần imageDetail.json, taskdef.json và AppSpec. Hành động cuốn chiếu chỉ đọc một tệp imagedefinitions.json. Bộ điều khiển triển khai của dịch vụ cũng khác, và phải khớp với hành động.']],
  ],
  phongVan: [
    [['Walk me through your pipeline.', 'Em kể đường ống của em đi.'], ['“A merge to main starts it. CodeBuild tests, scans and pushes one image. Staging gets that digest and runs a smoke test. A second person approves with the report and the change set in front of them. Production starts new tasks, tests them on a separate port, then takes 10% of the traffic with two alarms watching. If one fires, traffic goes back. The part I had to redo was the KMS permission for staging.”', '“Merge vào main là nó chạy. CodeBuild kiểm thử, quét rồi đẩy một ảnh. Staging nhận đúng digest đó và chạy kiểm thử khói. Người thứ hai duyệt, trước mặt có báo cáo và change set. Production mở task mới, thử ở một cổng riêng, rồi nhận 10% lưu lượng với hai cảnh báo canh. Cái nào nổ thì lưu lượng quay về. Phần em phải làm lại là quyền KMS cho staging.”']],
    [['Did you deploy all of it for real?', 'Em triển khai thật hết chưa?'], ['“Not all of it. I ran the build and the staging part on AWS for an afternoon and deleted them. Production is written and reviewed as code, and I went through the failures on paper to keep the cost down. I can show you which parts have run and which haven’t.”', '“Chưa hết ạ. Em chạy phần dựng và staging trên AWS trong một buổi chiều rồi xoá. Phần production em viết và soát dưới dạng mã, còn các tình huống hỏng thì đi trên giấy để đỡ chi phí. Em chỉ được phần nào đã chạy thật, phần nào chưa.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-12-3-van-hanh-tuan-thu', 'Lesson 12.3: run the platform for a month without opening port 22.', 'Bài 12.3: vận hành nền tảng cả tháng mà không mở cổng 22.'),
  lien: [link('aws-devops-pro', 'adp-2-3-codedeploy-ecs-lambda', 'This course · Lesson 2.3, CodeDeploy for ECS', 'Khoá này · Bài 2.3, CodeDeploy cho ECS'),
    link('aws-devops-pro', 'adp-3-3-change-set-drift', 'This course · Lesson 3.3, change sets and drift', 'Khoá này · Bài 3.3, change set và drift'),
    link('docker', 'dk-6-1-multi-stage', 'Docker · Multi-stage builds', 'Docker · Dựng nhiều tầng'),
    link('deploy-vps', 'deploy-6-1-lui-chay-duoc', 'Deploying to a VPS · A rollback that works', 'Deploy lên VPS · Lùi bản chạy được')],
});
