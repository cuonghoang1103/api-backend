import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["A developer removes a database password from the LabFlow build. The new container starts cleanly, yet the incident lead wants to know who could have read yesterday’s value. You’ll follow that password through four places that keep copies and decide what to revoke before cleaning up.","Một lập trình viên xoá mật khẩu cơ sở dữ liệu khỏi bản dựng LabFlow. Container mới chạy bình thường nhưng người phụ trách sự cố vẫn hỏi ai có thể đã đọc giá trị hôm qua. Bạn sẽ lần theo mật khẩu qua bốn nơi lưu bản sao và quyết định thu hồi gì trước khi dọn."],
  noiDung: [
    h("What leaves the developer’s desk?",
      "Thứ gì rời khỏi máy lập trình viên?"),
    p("The Web Security course shows why a password in browser JavaScript is public as soon as someone downloads the page. At LabFlow the database password stays on the server, yet a developer has managed to publish it without touching the browser code. What makes it a <strong>secret</strong> is what someone can do with a copy, in this case log in to the database as the application.",
      "Ở chương 7 khoá Bảo mật web, bạn đã thấy vì sao mật khẩu trong JavaScript trở thành thông tin công khai ngay khi có người tải trang. Mật khẩu cơ sở dữ liệu của LabFlow nằm phía máy chủ, vậy mà lập trình viên vẫn làm lộ nó dù chưa đụng tới mã trình duyệt. Người có bản sao dùng được nó để đăng nhập cơ sở dữ liệu dưới tên ứng dụng, vì thế đây là một <strong>bí mật</strong> (secret)."),
    p("A useful first question in a review is whether the value belongs to a person, an application or a build job. The answer tells you who can revoke it and which services might stop working when you do.",
      "Câu hỏi đầu hữu ích khi rà soát là giá trị thuộc về một người, ứng dụng hay tác vụ dựng. Câu trả lời cho biết ai thu hồi được và dịch vụ nào có thể ngừng hoạt động khi bạn thu hồi."),
    p("A developer might keep disposable test settings in <code>.env</code>. The team shares <code>.env.example</code> with variable names and empty values so a newcomer knows what to supply without asking for a production file in chat. The first two rules below are for Git and the rest are for Docker.",
      "Lập trình viên có thể giữ cấu hình thử dùng tạm trong <code>.env</code>. Cả đội chia sẻ <code>.env.example</code> có tên biến và giá trị trống để người mới biết cần điền gì mà khỏi xin tệp production qua tin nhắn. Hai luật đầu bên dưới dành cho Git, phần còn lại dành cho Docker."),
    mau("text", "# .gitignore\n.env*\n!.env.example\n# .dockerignore\n**/.env\n**/.env.*\n**/*.pem\n.git"),
    p("Read the two files as separate instructions to two different programs. Git skips untracked names beginning with <code>.env</code>, then the exclamation mark makes an exception for the example. Docker uses the next three patterns to keep environment files and private keys out of the build context, the files sent to the builder. The double star reaches into directories such as <code>api</code>, and the last rule keeps the repository history out too.",
      "Bạn đọc hai tệp này như hai lời dặn dành cho hai chương trình khác nhau. Git bỏ qua tên bắt đầu bằng <code>.env</code> mà nó chưa theo dõi, rồi dấu chấm than giữ lại tệp mẫu. Docker dùng ba mẫu tiếp theo để loại tệp môi trường và khoá riêng khỏi ngữ cảnh dựng, tức tập tệp gửi cho bộ dựng. Hai dấu sao giúp tìm sâu vào thư mục như <code>api</code>, còn dòng cuối loại cả lịch sử kho mã."),
    loi("A developer adds <code>.env</code> to the ignore list believing Git will forget a file already committed. Git keeps tracking it, so even the next password change may be published. After revoking the credential, remove the file from the index with <code>git rm --cached .env</code> and commit the change.",
      "Có người thêm <code>.env</code> vào danh sách bỏ qua vì nghĩ Git sẽ quên tệp đã commit. Git vẫn theo dõi nên lần đổi mật khẩu tiếp theo cũng có thể bị đưa lên kho chung. Sau khi thu hồi thông tin xác thực, bạn gỡ tệp khỏi chỉ mục bằng <code>git rm --cached .env</code> rồi commit thay đổi."),
    h("What survives deletion?",
      "Xoá rồi còn gì?"),
    p("A commit records a snapshot, so deleting a line from today’s code leaves yesterday’s snapshot intact. Even a coordinated history rewrite leaves copies in clones, forks, old pull requests and caches. Treat the value as exposed even in a private repository, then use a scanner such as Gitleaks before commit and enable push protection where available.",
      "Mỗi commit ghi một ảnh chụp trạng thái nên xoá một dòng trong mã hôm nay vẫn để nguyên ảnh chụp hôm qua. Ngay cả khi cả đội cùng viết lại lịch sử, bản sao vẫn có thể nằm trong máy đã clone, kho nhân bản, yêu cầu gộp cũ và bộ nhớ đệm. Bạn coi giá trị đã lộ ngay cả trong kho riêng, rồi dùng công cụ như Gitleaks trước khi commit và bật tính năng chặn khi đẩy mã nếu có."),
    p("An image stores filesystem changes in layers. Suppose <code>COPY . .</code> brings in a local file and the next instruction removes it. The later layer records a deletion marker called a <strong>whiteout</strong>, so the file disappears from the merged view while the earlier layer still contains its bytes.",
      "Image lưu thay đổi hệ thống tệp thành từng tầng (layer). Giả sử <code>COPY . .</code> mang theo tệp cục bộ và lệnh kế tiếp xoá nó. Tầng sau ghi dấu xoá gọi là <strong>whiteout</strong>, khiến tệp biến mất khỏi chế độ xem gộp trong khi tầng trước vẫn chứa nội dung."),
    p("Build arguments can leave traces in metadata and <code>ENV</code> puts a value in the image configuration. For a private package download, BuildKit can mount a secret file just for the instruction that needs it. Check that the installer leaves no copy in its cache, and let the application obtain its database credential separately at startup.",
      "Tham số dựng có thể để lại dấu vết trong siêu dữ liệu, còn <code>ENV</code> đưa giá trị vào cấu hình image. Khi tải gói riêng, BuildKit có thể gắn tạm tệp bí mật riêng cho lệnh cần dùng. Bạn kiểm tra trình cài đặt có lưu bản sao trong bộ nhớ đệm hay không, rồi để ứng dụng lấy thông tin đăng nhập cơ sở dữ liệu riêng lúc khởi động."),
    soDo("A[Developer files] --> B[Git history]\n  A --> C[Build layers]\n  B --> D[CI logs and artifacts]",
      "A[Tệp lập trình] --> B[Lịch sử Git]\n  A --> C[Tầng ảnh]\n  B --> D[Log và tệp kết quả CI]"),
    p("Consider what a reviewer can learn from the two images without looking at any secret. The release record says the first image was pushed on Monday and the replacement on Tuesday. On Wednesday a worker starts from a cached copy of Monday’s image because it was configured to reuse a local build. The team now needs to account for the worker as well as every place that received the old build.",
      "Bạn thử xem người rà soát có thể biết gì từ hai image mà không cần nhìn giá trị bí mật. Hồ sơ phát hành ghi image đầu được đẩy lên thứ Hai và bản thay thế lên thứ Ba. Thứ Tư, một worker khởi động từ bản thứ Hai trong bộ nhớ đệm vì cấu hình cho phép dùng lại bản dựng cục bộ. Giờ cả đội cần kiểm cả worker lẫn những nơi đã nhận bản dựng cũ."),
    p("The same reasoning applies to a server that reads a plain text file from disk. If a web server accidentally serves the application directory, a file that was supposed to stay private can become a public download. Check the configured document root and the deployment manifest together, because moving the file out of the repository alone leaves that route open.",
      "Cách suy luận này cũng áp dụng cho máy chủ đọc tệp văn bản thuần trên đĩa. Nếu máy chủ web vô tình phục vụ cả thư mục ứng dụng thì tệp lẽ ra phải giữ riêng có thể thành tệp tải công khai. Bạn kiểm cả thư mục gốc phục vụ web lẫn cấu hình triển khai, vì chỉ đưa tệp ra khỏi kho mã vẫn để hở đường đó."),
    h("What did the build publish?",
      "Bản dựng đã công bố những gì?"),
    p("Continuous integration, or CI, runs scripts and keeps a record of their output. With <code>set -x</code> enabled, a shell can print a command after expanding variables, while a diagnostic dump can include the whole environment. A connection error may even include a password inside a URL that the developer thought was harmless.",
      "Quy trình tích hợp liên tục (CI) chạy kịch bản và lưu kết quả đầu ra. Khi bật <code>set -x</code>, shell có thể in lệnh sau khi thay giá trị biến, còn bản chẩn đoán có thể chứa cả môi trường. Lỗi kết nối đôi khi còn kèm mật khẩu trong URL mà lập trình viên tưởng vô hại."),
    loi("A developer sees stars where the password used to be and assumes the entire GitHub Actions log is safe. Masking depends on a close match to the registered value, so a whole JSON or YAML document makes a poor secret when the program prints just one field. Store sensitive fields separately and register derived values such as a token signed with a private key for masking before any step can print them.",
      "Lập trình viên thấy dấu sao thay chỗ mật khẩu nên yên tâm rằng cả log GitHub Actions đã sạch. Bộ che cần chuỗi gần như trùng nguyên văn với giá trị đã đăng ký, nên nếu bạn nhét cả khối JSON hay YAML vào một secret rồi chương trình chỉ in một trường thì dễ lọt. Bạn lưu riêng các trường nhạy cảm và đăng ký che cả giá trị sinh ra từ chúng, chẳng hạn token ký bằng khoá riêng, trước khi có bước nào in ra."),

    p("Suppose the token already appeared in yesterday’s run. Removing the log cuts off another source of copies, but anyone who downloaded it may still have a working token. Revoke and replace the exposed secret, delete the affected log and check whether the job also archived a diagnostic file with the same value.",
      "Giả sử token đã hiện trong lượt chạy hôm qua. Xoá log ngăn người khác tải thêm bản sao, nhưng ai tải trước đó vẫn có thể giữ token còn hiệu lực. Bạn thu hồi và thay bí mật đã lộ, xoá log bị ảnh hưởng rồi kiểm tra tác vụ có lưu cả tệp chẩn đoán chứa cùng giá trị hay không."),
    h("Who should hold the secret?",
      "Ai nên giữ bí mật?"),
    p("OpenID Connect lets a trusted job present its identity and obtain short-lived cloud credentials under a restricted role. At runtime LabFlow can use its own identity to read one entry from a central secrets manager, a service that controls access and records reads when auditing is configured. The team can now ask which workload requested the password instead of guessing who copied a file.",
      "OpenID Connect cho phép tác vụ đáng tin chứng minh danh tính để nhận thông tin xác thực đám mây ngắn hạn theo vai trò giới hạn. Lúc chạy, LabFlow dùng danh tính riêng để đọc một mục trong kho bí mật tập trung (secrets manager), dịch vụ kiểm soát truy cập và ghi lượt đọc khi đã cấu hình kiểm toán. Giờ đội có thể hỏi ứng dụng nào xin mật khẩu thay vì đoán ai đã chép tệp."),
    p("A key management service, or KMS, protects the key used to wrap smaller data keys. This arrangement is called envelope encryption and helps protect stored values. Rotation replaces a credential on a schedule, while revocation cuts off a credential that leaked before its next scheduled change.",
      "Dịch vụ quản lý khoá (KMS) bảo vệ khoá dùng để bọc các khoá dữ liệu nhỏ hơn. Cách làm này gọi là mã hoá phong bì (envelope encryption), giúp bảo vệ giá trị lưu trữ. Xoay vòng (rotation) thay thông tin xác thực theo lịch, còn thu hồi (revocation) chấm dứt hiệu lực của thông tin bị lộ trước kỳ đổi tiếp theo."),
    p("In 2016 attackers found an AWS access key in a private Uber GitHub repository and used it to reach S3. The FTC describes data including 25.6 million pairs of names and email addresses of US users. For LabFlow, that makes the storage permissions of a leaked key part of the investigation even when the repository was private.",
      "Năm 2016, kẻ tấn công tìm thấy khoá truy cập AWS trong kho GitHub riêng của Uber rồi dùng nó để vào S3. Theo FTC, dữ liệu bị lấy có cả 25,6 triệu cặp tên và địa chỉ email của người dùng Mỹ. Với LabFlow, dù kho mã là riêng tư, bạn vẫn cần kiểm tra khoá bị lộ cho phép đọc những gì trong kho lưu trữ."),
    p("Between September 3 and 10, 2021, some Travis CI builds of public repositories exposed secrets to pull requests from forks (CVE-2021-41077). Someone outside the project could therefore submit a change that ran with access the maintainers intended to reserve for their own jobs. Keep credentials out of the build that tests an untrusted contribution.",
      "Từ ngày 3 đến 10/9/2021, một số bản dựng Travis CI của kho công khai để lộ bí mật cho yêu cầu gộp từ kho nhân bản (CVE-2021-41077). Người ngoài dự án vì thế có thể gửi thay đổi được chạy với quyền vốn dành riêng cho tác vụ của đội bảo trì. Bạn tách thông tin xác thực khỏi lượt dựng dùng để thử đóng góp chưa được tin cậy."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save the solution as <code>copies.js</code> and run <code>node copies.js</code> locally. The JSON is a fictional inventory of paths and events with no secret values. Predict which records survive cleanup.","Lưu lời giải thành <code>copies.js</code> rồi chạy <code>node copies.js</code> tại máy. JSON là danh sách đường dẫn và sự kiện giả định, không chứa giá trị bí mật. Bạn đoán bản ghi nào còn sau khi dọn."],
    ["Compare paths against both ignore lists. Add a nested environment file and change the CI record to a success message. Explain why the old run still needs attention.","Đối chiếu đường dẫn với hai danh sách bỏ qua. Bạn thêm tệp môi trường trong thư mục con và đổi bản ghi CI thành thông báo thành công. Giải thích vì sao lượt chạy cũ vẫn cần xử lý."],
    ["Write a four-step incident note covering containment, evidence, cleanup and prevention. Include existing image copies.","Viết ghi chú ứng cứu bốn bước gồm chặn thiệt hại, kiểm bằng chứng, dọn dẹp và phòng tái diễn. Bạn ghi cả cách xử lý các bản sao image đang có."],
  ],
  giai: [
    chay(`const records = JSON.parse(\`[
  {"place":"worktree","path":"api/.env.local","event":"present"},
  {"place":"git","path":".env","event":"committed"},
  {"place":"image","path":"api/.env","event":"copied"},
  {"place":"image","path":"api/.env","event":"deleted"},
  {"place":"ci","path":"build.log","event":"trace"},
  {"place":"ci","path":"result.txt","event":"success"}
]\`);
for (const { place, path, event } of records) {
  const name = path.split("/").pop();
  const sensitive = name === ".env" || name.startsWith(".env.") || name.endsWith(".pem");
  if (sensitive && event !== "deleted") console.log(place, path, event);
  if (event === "trace") console.log(place, path, "review trace");
}`,
      `worktree api/.env.local present
git .env committed
image api/.env copied
ci build.log review trace`),
    p("The checker reports old records even when the latest file is gone. It matches a few labels from this exercise and cannot tell whether a real value was exposed. A clean run only changes what the next report sees.", "Bộ kiểm báo bản ghi cũ dù tệp mới nhất đã biến mất. Nó chỉ khớp vài nhãn trong bài tập nên không thể kết luận giá trị thật đã lộ hay chưa. Lượt chạy sạch chỉ thay đổi điều báo cáo tiếp theo nhìn thấy."),
    p("Revoke and replace the credential first, then review access logs for the exposure window. Preserve evidence before restricting old artifacts, removing published images and coordinating history cleanup. Finally add scanning and test that the build receives only the files it needs.", "Bạn thu hồi và thay thông tin xác thực trước, rồi rà nhật ký truy cập trong khoảng thời gian bị lộ. Giữ bằng chứng trước khi hạn chế truy cập artifact cũ, gỡ image đã công bố và phối hợp dọn lịch sử. Cuối cùng bạn thêm bước quét và kiểm tra bản dựng chỉ nhận tệp cần thiết."),
  ],
  tuKiem: [
    [["Does a private repository make rotation optional?","Kho riêng có cho phép bỏ qua việc đổi khoá không?"],
      ["No. Machines and automated jobs may already have fetched the commit, so revoke the exposed value first.","Không. Máy khác và tác vụ tự động có thể đã lấy commit, nên bạn thu hồi giá trị bị lộ trước."]],
    [["Why use a recursive Docker pattern?","Vì sao dùng mẫu đệ quy cho Docker?"],
      ["A root-only rule can miss a service directory. A recursive pattern covers nested files in the same build context.","Luật chỉ khớp thư mục gốc có thể bỏ sót thư mục dịch vụ. Mẫu đệ quy bao phủ các tệp bên trong cùng ngữ cảnh dựng."]],
    [["What does a whiteout hide?","Whiteout che gì?"],
      ["It hides a path in the merged filesystem. The old layer can still carry the contents.","Nó che đường dẫn trong hệ thống tệp gộp. Tầng cũ vẫn có thể chứa nội dung."]],
    [["Is a masked line proof of a clean build?","Dòng đã che có chứng minh bản dựng sạch không?"],
      ["A masked password tells you only what happened to that string. If LabFlow printed a token derived from it, check whether the job registered that token separately and replace any exposed credential.","Mật khẩu được che chỉ cho biết bộ lọc đã xử lý chuỗi đó. Nếu LabFlow in token sinh từ mật khẩu, bạn kiểm xem tác vụ đã đăng ký che token riêng chưa rồi thay thông tin xác thực bị lộ."]],
  ],
  phongVan: [
    [["How would you replace a shared deployment key?","Bạn thay khoá triển khai dùng chung thế nào?"],
      ["“I’d give the release job a short-lived identity and restrict the role to the approved workflow. Then I’d revoke the shared key and check the audit trail for other consumers.”","“Em cấp danh tính ngắn hạn cho tác vụ phát hành và giới hạn vai trò vào quy trình được duyệt. Sau đó em thu hồi khoá chung rồi xem nhật ký kiểm toán để tìm bên còn dùng.”"]],
    [["Why bring in KMS?","Vì sao cần KMS?"],
      ["“I want the application to handle a small data key while the wrapping key stays under separate control. That lets me audit requests to unwrap keys and limit who can make them.”","“Em muốn ứng dụng xử lý khoá dữ liệu nhỏ, còn khoá bọc có cơ chế quản lý riêng. Nhờ vậy em kiểm toán được yêu cầu mở khoá và giới hạn ai được gửi yêu cầu.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-4-2-kho-bi-mat', "4.2 — Secrets managers: AWS Secrets Manager, HashiCorp Vault, SOPS, Docker/K8s secrets", "4.2 — Kho bí mật: AWS Secrets Manager, HashiCorp Vault, SOPS, secret của Docker/K8s"),
  lien: [
    link("web-security", "sec-7-1-env", "Web Security · Secrets and configuration", "Bảo mật web · Bí mật và cấu hình"),
    link("web-security", "sec-7-2-git", "Secrets in Git history", "Bí mật trong lịch sử Git"),
  ],
});
