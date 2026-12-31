import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["A reviewer sends back a LabFlow API image that weighs about 960 MB. The developer can explain every line of the application, yet nobody can say why a compiler is installed on the production server or which user runs the process. You’ll rebuild the delivery plan around those questions and decide what evidence a release should carry.","Người duyệt trả lại image API LabFlow nặng khoảng 960 MB. Lập trình viên giải thích được từng dòng ứng dụng nhưng chưa ai nói được vì sao máy chạy thật có trình biên dịch hay tiến trình chạy dưới tên ai. Bạn sẽ xem lại kế hoạch phát hành từ hai câu hỏi đó và chọn bằng chứng cần đi cùng bản phát hành."],
  noiDung: [
    h("What belongs in the suitcase?",
      "Thứ gì cần mang theo?"),
    p("Chapters 6 and 15 of the Docker course cover multi-stage builds, running as a regular user and the distinction between that user and a rootless engine. Here we follow a single build from the developer’s machine to the cluster. At each stop somebody needs to decide whether the next team can safely accept it.",
      "Chương 6 và 15 khoá Docker dạy dựng nhiều giai đoạn, chạy bằng tài khoản thường và phân biệt tài khoản đó với bộ máy rootless. Ở đây mình theo một bản dựng từ máy lập trình viên tới cụm. Mỗi chặng đều có người phải quyết định đội tiếp theo có thể nhận bản dựng an toàn hay không."),
    p("Think of the image as a suitcase for a work trip. The API needs a runtime, compiled code and production dependencies, while the workshop that builds them needs a compiler, tests and development libraries. Every extra executable or library increases the <strong>attack surface</strong>, the set of components that could expose a weakness or help someone misuse a compromised process.",
      "Bạn hình dung image như vali đi công tác. API cần môi trường chạy, mã đã biên dịch và thư viện production, còn xưởng dựng cần trình biên dịch, bộ kiểm thử và thư viện phát triển. Mỗi chương trình hay thư viện thừa đều làm rộng <strong>bề mặt tấn công</strong> (attack surface), tức tập thành phần có thể chứa điểm yếu hoặc giúp kẻ xấu lợi dụng tiến trình đã bị chiếm."),
    p("A multi-stage Dockerfile gives the workshop and the runtime separate filesystems. Start by excluding local dependencies, Git history and private settings from the build context with <code>.dockerignore</code>. The following example assumes a Node project with an npm lockfile, a build script that writes <code>dist</code> and an entry point named <code>server.js</code>.",
      "Dockerfile nhiều giai đoạn cho xưởng dựng và môi trường chạy hai hệ thống tệp riêng. Bạn bắt đầu bằng cách loại thư viện cục bộ, lịch sử Git và cấu hình riêng khỏi ngữ cảnh dựng qua <code>.dockerignore</code>. Ví dụ giả định dự án Node có tệp khoá npm, script dựng ghi ra <code>dist</code> và điểm khởi chạy <code>server.js</code>."),
    mau("dockerfile", "# read only, not run here / đọc hiểu, chưa chạy\nFROM node:22 AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nRUN npm prune --omit=dev\n\nFROM node:22-slim\nWORKDIR /app\nCOPY --from=builder /app/dist ./dist\nCOPY --from=builder /app/node_modules ./node_modules\nUSER node\nCMD [\"node\", \"dist/server.js\"]"),
    p("The first stage selects the build environment and sets the working directory. Copying the package files first allows Docker to reuse the dependency installation when only the application source changes. The next copy supplies that source, the build produces the output and pruning removes development dependencies before the handoff.",
      "Giai đoạn đầu chọn môi trường dựng và đặt thư mục làm việc. Chép tệp khai báo gói trước giúp Docker dùng lại bước cài thư viện khi chỉ mã ứng dụng thay đổi. Lần chép sau đưa mã vào, bước dựng tạo kết quả và bước loại gói bỏ thư viện phát triển trước khi bàn giao."),
    p("The second <code>FROM</code> starts fresh with a smaller runtime. Its two copies transfer the build output and the remaining dependencies, so a compiler left in the builder stays there. These tags illustrate the layout, and the release process will pin the approved base content in a later lesson.",
      "Lệnh <code>FROM</code> thứ hai bắt đầu lại với môi trường chạy nhỏ hơn. Hai lệnh chép chuyển kết quả dựng và thư viện còn lại, nên trình biên dịch ở builder sẽ nằm lại đó. Các tag minh hoạ bố cục, còn quy trình phát hành sẽ ghim nội dung ảnh nền đã duyệt ở bài sau."),
    h("Which account opens the suitcase?",
      "Tài khoản nào mở vali?"),
    p("A user identifier, or UID, is the number Linux uses to check ownership. UID zero means root. The final <code>USER</code> selects a regular account supplied by this base image, and <code>CMD</code> starts the API with that identity unless deployment settings override it.",
      "Mã người dùng (UID) là con số Linux dùng để kiểm quyền sở hữu. UID bằng không nghĩa là root. Lệnh <code>USER</code> cuối chọn tài khoản thường do ảnh nền này cung cấp, còn <code>CMD</code> khởi động API với danh tính đó trừ khi cấu hình triển khai ghi đè."),
    p("Leaving application files owned by root and readable by the worker can be useful. If a vulnerability lets an attacker act as the worker, the process should have no permission to rewrite its own code. Give it a separate writable location for temporary files and verify the effective identity under the actual deployment settings.",
      "Giữ tệp ứng dụng thuộc root và cho worker đọc có thể hữu ích. Nếu lỗ hổng cho phép kẻ xấu hành động dưới quyền worker, tiến trình sẽ không có quyền sửa mã của chính nó. Bạn cấp vị trí ghi riêng cho tệp tạm và xác minh danh tính hiệu lực theo cấu hình triển khai thực tế."),
    loi("A developer switches to Alpine assuming the smaller image also changes the user. The image may shrink while the process still starts as root. Review the inherited image user and any runtime override before approving the release.",
      "Lập trình viên chuyển sang Alpine vì nghĩ image nhỏ hơn cũng đổi người dùng. Image có thể nhẹ đi trong khi tiến trình vẫn khởi động bằng root. Bạn rà người dùng kế thừa từ ảnh nền và mọi ghi đè lúc chạy trước khi duyệt."),
    h("What the scanner can tell you",
      "Máy quét cho biết gì?"),
    p("Trivy inventories packages and compares them with known vulnerability records. A CVE identifier lets the developer and security reviewer refer to the same published issue, while the installed and fixed versions help them decide what to update. A clean report reflects the packages and advisory data available at scan time.",
      "Trivy kiểm kê gói và đối chiếu với hồ sơ lỗ hổng đã biết. Mã CVE giúp lập trình viên và người duyệt bảo mật cùng nói về một lỗi đã công bố, còn phiên bản đang cài và bản đã vá giúp họ quyết định cập nhật gì. Báo cáo sạch phản ánh gói và dữ liệu cảnh báo có tại lúc quét."),
    p("When a finding points to an operating system package, start with the base image and its security updates. When it points to an application dependency, trace the package through the lockfile. In both cases rebuild and scan the resulting runtime image, since a report on the builder describes a different set of files.",
      "Khi phát hiện chỉ vào gói hệ điều hành, bạn bắt đầu từ ảnh nền và bản cập nhật bảo mật. Khi nó chỉ vào thư viện ứng dụng, bạn lần theo gói qua tệp khoá. Cả hai trường hợp đều cần dựng lại và quét image chạy thật vì báo cáo trên builder mô tả tập tệp khác."),
    h("Who gets to approve the release?",
      "Ai được duyệt bản phát hành?"),
    soDo("A[Build] --> B[Scan and apply policy]\n  B --> C[Private registry]\n  C --> D[Sign digest]\n  D --> E[Verify before deployment]",
      "A[Dựng ảnh] --> B[Quét và áp chính sách]\n  B --> C[Kho ảnh riêng]\n  C --> D[Ký digest]\n  D --> E[Kiểm trước triển khai]"),
    p("The CI job can fail a release when its effective user is root or its findings violate a written policy. A registry stores images and controls who may publish or retrieve them. Once the release has a content identifier called a digest, the approved job can sign it and the deployment system can verify that signature before accepting the image.",
      "Tác vụ CI có thể chặn phát hành khi người dùng hiệu lực là root hoặc phát hiện vi phạm chính sách thành văn. Registry lưu image và kiểm soát ai được công bố hoặc lấy về. Khi bản phát hành có mã định danh nội dung gọi là digest, tác vụ được duyệt có thể ký mã đó và hệ thống triển khai kiểm chữ ký trước khi nhận ảnh."),
    p("Picture the release meeting after a developer has pushed a replacement under the same tag. The first build has a report showing two high severity findings and the second has none. The reviewer sees the tag in both reports and needs to match each one to the actual image. A digest in the release record makes that comparison possible even after the tag has moved.",
      "Bạn hình dung buổi duyệt sau khi lập trình viên đẩy bản thay thế cùng tag. Bản đầu có hai phát hiện mức cao còn bản thứ hai không có. Người duyệt thấy tag trong cả hai báo cáo và cần ghép từng báo cáo với đúng image. Digest trong hồ sơ phát hành giúp đối chiếu được kể cả khi tag đã chuyển."),
    p("The next question is who can move that tag. The application team needs to pull the approved release for testing, but only the publishing job needs write access to the production repository. A reviewer can ask for the list of writers and compare it with the list of approved build jobs. Any difference deserves an explanation before the team relies on the registry for delivery.",
      "Câu hỏi tiếp theo là ai được chuyển tag. Đội ứng dụng cần kéo bản đã duyệt về thử, nhưng chỉ tác vụ công bố cần quyền ghi vào kho production. Người duyệt có thể xin danh sách bên được ghi và so với danh sách tác vụ dựng đã duyệt. Mọi chênh lệch cần được giải thích trước khi đội dựa vào registry để phân phối."),
    p("A written rule alone leaves the final decision to whoever happens to be on duty. Put the rule in the release process and give the developer a message that identifies the failed check. A report that says the runtime user is zero tells the developer exactly where to start looking.",
      "Luật chỉ ghi trong tài liệu khiến quyết định cuối phụ thuộc người đang trực. Bạn đưa luật vào quy trình phát hành và trả thông báo nêu phép kiểm thất bại. Báo cáo cho biết người dùng lúc chạy có UID bằng không giúp lập trình viên biết nên bắt đầu tìm ở đâu."),
    p("The runc vulnerability CVE-2019-5736 illustrates why a process running as root can make a runtime flaw more damaging. Reducing privileges helps limit exposure, and the runtime itself needs a patch. Campaigns targeting exposed Docker APIs, including TeamTNT activity, also show why the host control interface needs protection even when every image has passed inspection.",
      "Lỗ hổng runc CVE-2019-5736 cho thấy tiến trình chạy root có thể làm lỗi bộ chạy gây hậu quả nặng hơn. Giảm quyền giúp giới hạn rủi ro và chính bộ chạy cũng cần vá. Các chiến dịch nhắm vào Docker API bị phơi ra, gồm hoạt động của TeamTNT, còn cho thấy giao diện điều khiển máy chủ cần được bảo vệ kể cả khi mọi image đã qua kiểm tra."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>review.js</code> and run <code>node review.js</code>. The JSON contains illustrative build observations, so the sizes are examples rather than measurements from Docker.","Lưu <code>review.js</code> rồi chạy <code>node review.js</code>. JSON chứa quan sát giả định về bản dựng nên dung lượng là ví dụ, không phải số đo Docker."],
    ["Calculate how much smaller the candidate is and identify the rule it still breaks. Change the candidate’s effective UID, then add a compiler to its inventory to test the tool check.","Tính bản ứng viên nhẹ đi bao nhiêu rồi tìm luật vẫn bị vi phạm. Bạn đổi UID hiệu lực của bản ứng viên rồi thêm trình biên dịch vào danh sách để thử phép kiểm công cụ."],
    ["Add a release with a missing scan and a non-root user. Decide whether the reviewer has enough evidence to approve it.","Thêm bản phát hành thiếu kết quả quét nhưng chạy non-root. Bạn quyết định người duyệt đã đủ bằng chứng để chấp thuận chưa."],
  ],
  giai: [
    chay(`const builds = JSON.parse(\`[
  {"name":"old","mb":960,"uid":0,"tools":["compiler"],"high":2},
  {"name":"candidate","mb":240,"uid":0,"tools":[],"high":0}
]\`);
for (const build of builds) {
  const issues = [];
  if (!Number.isInteger(build.uid) || build.uid <= 0) issues.push("user");
  if (build.tools.length) issues.push("build tools");
  if (build.high !== 0) issues.push("scan");
  console.log(build.name, issues.join(", ") || "pass");
}
console.log("saved MB:", builds[0].mb - builds[1].mb);`,
      `old user, build tools, scan
candidate user
saved MB: 720`),
    p("The candidate saves 720 MB, or three quarters of the original size. It still fails because the deployment runs as root. A missing scan should also stop approval, since the reviewer has no finding count to evaluate.", "Bản ứng viên tiết kiệm 720 MB, tức ba phần tư dung lượng ban đầu. Nó vẫn trượt vì triển khai chạy root. Thiếu kết quả quét cũng cần chặn duyệt vì người duyệt chưa có số phát hiện để đánh giá."),
    p("With a positive UID the candidate passes these checks until the compiler is added. The script uses a deliberately strict policy for a small exercise. A real team would define how to handle findings by severity, availability of a fix and reachability, then rescan published images when new advisories arrive.", "Với UID dương, bản ứng viên qua phép kiểm cho tới khi bạn thêm trình biên dịch. Script dùng chính sách cố ý nghiêm cho bài tập nhỏ. Đội thực tế sẽ quy định cách xử lý theo mức độ, khả năng có bản vá và khả năng chạy tới đoạn lỗi, rồi quét lại ảnh đã công bố khi có cảnh báo mới."),
  ],
  tuKiem: [
    [["Why keep the compiler in the builder?","Vì sao giữ trình biên dịch ở builder?"],
      ["The runtime needs its output. Keeping the tool behind reduces the number of components to maintain.","Môi trường chạy cần kết quả của nó. Để công cụ lại giúp giảm số thành phần phải bảo trì."]],
    [["Can a deployment override <code>USER</code>?","Triển khai có thể ghi đè <code>USER</code> không?"],
      ["Yes. Check the effective runtime identity because a deployment can select another user.","Có. Bạn kiểm danh tính hiệu lực vì cấu hình triển khai có thể chọn người dùng khác."]],
    [["Does the same tag always identify the scanned build?","Cùng tag luôn chỉ bản đã quét sao?"],
      ["A tag can move. Record the digest so the team can compare the exact content.","Tag có thể chuyển sang bản khác. Bạn ghi digest để đội đối chiếu đúng nội dung."]],
    [["Why repeat a scan?","Vì sao quét lại?"],
      ["Advisories can appear after delivery. The unchanged image may contain a newly recognized vulnerability.","Cảnh báo có thể xuất hiện sau phát hành. Image giữ nguyên vẫn có thể chứa lỗi mới được nhận diện."]],
  ],
  phongVan: [
    [["How would you explain a smaller image to a security reviewer?","Bạn giải thích lợi ích ảnh nhỏ với người duyệt bảo mật thế nào?"],
      ["“I’d show which development tools disappeared and which runtime packages remain. Then I’d demonstrate that the API starts as a regular user and that the release passed the agreed checks.”","“Em chỉ ra công cụ phát triển nào đã bỏ và gói nào còn lại. Sau đó em chứng minh API chạy bằng tài khoản thường và bản phát hành qua các phép kiểm đã thống nhất.”"]],
    [["Where would you enforce the rule?","Bạn thực thi luật ở đâu?"],
      ["“I’d give developers feedback in CI and check the final deployment as well. That second check catches a user override or a different image selected after the build.”","“Em phản hồi cho lập trình viên trong CI và kiểm cả triển khai cuối. Lần kiểm thứ hai bắt được trường hợp ghi đè người dùng hoặc chọn ảnh khác sau khi dựng.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-2-trivy', "5.2 — Choosing a base image", "5.2 — Chọn ảnh nền"),
  lien: [
    link("docker", "dk-6-1-multi-stage", "Docker · Multi-stage builds", "Docker · Dựng ảnh nhiều giai đoạn"),
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
    link("docker", "dk-6-5-quet-chuoi-cung-ung", "Docker · Supply chain scanning", "Docker · Quét chuỗi cung ứng"),
  ],
});
