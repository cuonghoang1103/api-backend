import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["The LabFlow team approved release 1.4.2 on Friday. On Monday a new node pulls that tag and starts a different build from the one already serving traffic. You’ll trace how the label moved, separate publishing from pulling and decide which versions the registry can safely retire.","Đội LabFlow duyệt bản 1.4.2 hôm thứ Sáu. Thứ Hai, một node mới kéo tag đó và chạy bản dựng khác với bản đang phục vụ. Bạn sẽ lần theo cách nhãn thay đổi, tách quyền công bố khỏi quyền kéo và chọn phiên bản mà kho ảnh có thể dọn an toàn."],
  noiDung: [
    h("A private warehouse still needs a receiving policy",
      "Kho riêng vẫn cần quy trình nhận hàng"),
    p("A registry is a service that stores and distributes images. A private repository lets the team limit who can retrieve the application, while the registry may also offer audit records, scanning and network restrictions. Check each feature separately because changing visibility only answers the question of who can see the package.",
      "Registry là dịch vụ lưu và phân phối image. Kho riêng cho phép đội giới hạn ai được lấy ứng dụng, còn registry có thể cung cấp nhật ký kiểm toán, quét và giới hạn mạng. Bạn kiểm từng tính năng riêng vì đổi chế độ hiển thị chỉ trả lời câu hỏi ai xem được gói."),
    p("A tag is a label on a box in the warehouse. Docker Hub and Amazon ECR offer settings that can prevent a writer from moving that label to another box. The GHCR guide describes no equivalent setting, so LabFlow uses a digest to keep release 1.4.2 tied to the approved contents.",
      "Tag giống nhãn dán trên thùng hàng trong kho. Docker Hub và Amazon ECR có tuỳ chọn ngăn người ghi chuyển nhãn sang thùng khác. Hướng dẫn GHCR không nêu tuỳ chọn tương đương nên LabFlow dùng digest để giữ bản 1.4.2 gắn với nội dung đã duyệt."),
    loi("A team makes the repository private because it expects this to freeze its release tags. A second publishing job then replaces the tag, leaving the old and new nodes with different builds. Protect the writers and record the approved content identifier in the deployment.",
      "Đội chuyển kho sang riêng tư vì nghĩ thế sẽ cố định tag phát hành. Tác vụ công bố thứ hai thay tag khiến node cũ và mới chạy hai bản khác nhau. Bạn bảo vệ quyền ghi và lưu mã nội dung đã duyệt trong cấu hình triển khai."),
    h("What exactly does a digest identify?",
      "Digest nhận diện chính xác thứ gì?"),
    p("The image has filesystem layers and a configuration describing details such as the startup command. A manifest is the document that refers to those objects by their digests. Hashing the manifest bytes with SHA-256 gives a content identifier that changes when the manifest changes.",
      "Image có các tầng hệ thống tệp và cấu hình mô tả chi tiết như lệnh khởi động. Manifest là bản kê tham chiếu các đối tượng đó qua digest. Băm nội dung manifest bằng SHA-256 tạo mã nhận diện thay đổi khi bản kê thay đổi."),
    p("An image supporting several platforms can have an index that points to multiple manifests. A pinned index lets the runtime select a matching platform from that fixed list. A reviewer comparing the index with the selected platform manifest should expect different digests and verify the relationship between them.",
      "Image hỗ trợ nhiều nền tảng có thể có chỉ mục (index) trỏ tới nhiều manifest. Chỉ mục đã ghim cho phép bộ chạy chọn nền tảng khớp trong danh sách cố định. Khi so chỉ mục với manifest của nền tảng được chọn, người duyệt cần biết hai digest có thể khác và xác minh quan hệ giữa chúng."),
    soDo("A[Release tag] --> B[Image index]\n  B --> C[Platform manifest]\n  C --> D[Config and layers]",
      "A[Tag phát hành] --> B[Chỉ mục ảnh]\n  B --> C[Manifest nền tảng]\n  C --> D[Cấu hình và các tầng]"),
    mau("text", "FROM node:24-slim@sha256:<base-digest>\nimage: ghcr.io/example/labflow:1.4.2@sha256:<release-digest>"),
    p("Read the first line when building the API. <code>FROM</code> names the Node 24 slim base and the part after the at sign selects the reviewed manifest. The second line belongs in the Kubernetes container specification, where <code>image</code> names LabFlow release 1.4.2 and pins its own digest. Each placeholder needs a different value from the approved release record.",
      "Bạn đọc dòng đầu khi dựng API. <code>FROM</code> nêu ảnh nền Node 24 slim, còn phần sau dấu a còng chọn manifest đã duyệt. Dòng thứ hai thuộc cấu hình container Kubernetes, nơi <code>image</code> nêu bản LabFlow 1.4.2 và ghim digest riêng của nó. Mỗi chỗ giữ chỗ cần một giá trị khác nhau từ hồ sơ phát hành đã duyệt."),
    p("The team can inspect a remote manifest using Docker Buildx or examine repository digests recorded for an image already present locally. Compare the result with the digest that passed review before changing the deployment. A digest copied from the current tag after an incident may identify precisely the wrong image.",
      "Đội có thể xem manifest từ xa bằng Docker Buildx hoặc xem digest kho ghi cho ảnh đã có tại máy. Bạn so kết quả với digest đã qua duyệt trước khi đổi cấu hình triển khai. Digest chép từ tag hiện tại sau sự cố có thể nhận diện chính xác bản sai."),
    p("To find out what changed between Friday and Monday, compare the digest in Friday’s approval with the reference recorded by each node. If the two nodes run different processor architectures, first check whether both manifests belong to the same approved index. Otherwise the team might mistake ordinary platform selection for a replaced tag.",
      "Để biết chuyện gì thay đổi từ thứ Sáu tới thứ Hai, bạn so digest trong hồ sơ duyệt thứ Sáu với tham chiếu từng node ghi lại. Nếu hai node dùng kiến trúc khác nhau, bạn kiểm trước xem hai manifest có cùng thuộc chỉ mục đã duyệt hay không. Nếu bỏ qua bước đó, đội có thể nhầm việc chọn nền tảng bình thường với chuyện tag bị thay."),
    h("Who holds the warehouse keys?",
      "Ai giữ chìa khoá kho?"),
    p("GitHub Container Registry, or GHCR, stores container packages under <code>ghcr.io</code>. A reader can pull a private package when both the credential and the package grant permit it. A writer can publish changes, while an administrator can manage access and deletion. Review inherited access as well as direct grants.",
      "GitHub Container Registry (GHCR) lưu gói container dưới <code>ghcr.io</code>. Người đọc kéo được gói riêng khi cả thông tin xác thực lẫn quyền trên gói đều cho phép. Người ghi được công bố thay đổi, còn quản trị viên quản lý truy cập và xoá. Bạn rà cả quyền kế thừa lẫn quyền cấp trực tiếp."),
    p("A GitHub Actions job can use its short-lived <code>GITHUB_TOKEN</code> to publish when the repository has the required package access. Set the workflow’s default permissions narrowly and grant package write access only to the publishing job. A test job that merely checks source code has no reason to update the production package.",
      "Tác vụ GitHub Actions có thể dùng <code>GITHUB_TOKEN</code> ngắn hạn để công bố khi kho mã có quyền cần thiết trên gói. Bạn đặt quyền mặc định hẹp cho quy trình và chỉ cấp quyền ghi gói cho tác vụ công bố. Tác vụ thử chỉ kiểm tra mã nguồn thì không cần cập nhật gói production."),
    mau("yaml", "permissions:\n  contents: read\njobs:\n  publish:\n    permissions:\n      contents: read\n      packages: write"),
    p("The first permissions block gives the whole workflow read access to source files. Under <code>jobs</code>, the publishing job repeats that permission because its own block sets the permissions for this job. Only the last line adds the right to publish the package.",
      "Khối quyền đầu cho cả quy trình đọc mã nguồn. Dưới <code>jobs</code>, tác vụ công bố lặp quyền đó vì khối riêng quy định quyền của chính tác vụ này. Chỉ dòng cuối thêm quyền công bố gói."),
    p("Once the job publishes the image, it records the returned digest. That gives the next job a stable reference even if two builds finish within seconds of each other. The excerpt covers permissions only, so the team still needs to review the trigger and publishing steps.",
      "Khi tác vụ công bố ảnh xong, nó ghi digest được trả về. Nhờ vậy tác vụ tiếp theo có tham chiếu ổn định kể cả khi hai bản dựng hoàn thành cách nhau vài giây. Đoạn mẫu chỉ nói về quyền nên đội còn phải duyệt điều kiện kích hoạt và các bước công bố."),
    p("For a server pulling from GHCR outside Actions with a personal access token, use a PAT (classic). GHCR does not accept fine-grained PATs here. Grant <code>read:packages</code> and leave out <code>repo</code>. A classic token cannot be scoped to a single package, so give the machine account access only to the LabFlow package it needs.",
      "Với máy chủ kéo từ GHCR ngoài Actions bằng token truy cập cá nhân, bạn dùng PAT (classic). GHCR không nhận PAT loại fine-grained ở đây. Bạn cấp <code>read:packages</code> và bỏ <code>repo</code>. Token classic không giới hạn được theo từng gói nên bạn chỉ thêm tài khoản máy vào đúng gói LabFlow cần kéo."),
    p("Review the access list after each change in team membership. A machine account that can read every private package creates a larger exposure than one limited to LabFlow. Test a permitted pull and a denied pull against a separate test package so the team can verify the boundary without changing production content.",
      "Bạn rà danh sách truy cập sau mỗi thay đổi thành viên. Tài khoản máy đọc được mọi gói riêng làm tăng phạm vi ảnh hưởng so với tài khoản chỉ đọc LabFlow. Bạn thử lượt kéo được phép và lượt bị từ chối với gói thử riêng để kiểm ranh giới mà không đổi nội dung production."),
    h("Keeping a rollback possible",
      "Giữ đường quay về bản trước"),
    p("Suppose the registry holds twenty versions and the team wants to retain the latest five. Production still uses version eight and the recovery plan names version seven. A cleanup job that only counts versions would remove both and could leave a replacement node unable to start.",
      "Giả sử registry giữ hai mươi phiên bản và đội muốn giữ năm bản mới nhất. Production vẫn dùng bản tám và kế hoạch khôi phục ghi bản bảy. Tác vụ dọn chỉ đếm phiên bản sẽ xoá cả hai và có thể khiến node thay thế không khởi động được."),
    p("Collect the digests referenced by live deployments, scheduled jobs and rollback plans. Include any platform manifests and related evidence required for recovery. Generate a proposed deletion list first and have the owner verify it against the current deployment inventory.",
      "Bạn thu digest được triển khai đang chạy, tác vụ theo lịch và kế hoạch quay lui tham chiếu. Bạn tính cả manifest nền tảng và bằng chứng liên quan cần để khôi phục. Trước hết tạo danh sách đề xuất xoá rồi để người phụ trách so với kiểm kê triển khai hiện tại."),
    h("When the public registry slows down",
      "Khi kho công khai chậm lại"),
    p("Suppose all new nodes leave through one NAT gateway. Docker Hub allows 100 unauthenticated pulls per six hours per IPv4 address or IPv6 /64, and 200 pulls per six hours for a Personal account. The nodes behind that gateway share the anonymous allowance, so a burst can lead to HTTP 429 even when each node has pulled only a few images.",
      "Giả sử mọi node mới đều đi ra qua một cổng NAT. Docker Hub cho 100 lượt kéo không đăng nhập mỗi sáu giờ theo địa chỉ IPv4 hoặc dải IPv6 /64, còn tài khoản Personal có 200 lượt mỗi sáu giờ. Các node sau NAT dùng chung hạn mức ẩn danh nên đợt mở rộng có thể gặp HTTP 429 dù mỗi node chỉ kéo vài ảnh."),
    p("A pull-through cache keeps a copy after the first request, which helps when many nodes need the same base. That first request still depends on the upstream registry and can fetch an unreviewed image. For a critical base, LabFlow can copy the reviewed content to a private mirror, pin its digest and test a pull from a fresh node.",
      "Bộ nhớ đệm kéo hộ (pull-through cache) giữ bản sao sau yêu cầu đầu, giúp khi nhiều node cần cùng ảnh nền. Yêu cầu đầu vẫn phụ thuộc kho nguồn và có thể lấy ảnh chưa duyệt. Với ảnh nền quan trọng, LabFlow có thể chép nội dung đã duyệt vào kho riêng, ghim digest rồi thử kéo từ node mới."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>registry.js</code> and run <code>node registry.js</code>. The letters stand for fictional digests and the version list is ordered from newest to oldest.","Lưu <code>registry.js</code> rồi chạy <code>node registry.js</code>. Các chữ cái đại diện digest giả định và danh sách phiên bản xếp từ mới đến cũ."],
    ["Find the moved tag, the excessive grant and the version that appears safe to retire. Add a scheduled job using that version and repeat the review.","Bạn tìm tag đã chuyển, quyền thừa và phiên bản có vẻ dọn được. Thêm tác vụ theo lịch dùng phiên bản đó rồi rà lại."],
    ["Write a change request explaining how to protect a rollback during a registry cleanup. Include a check for missing deployment records.","Viết yêu cầu thay đổi giải thích cách bảo vệ bản quay lui khi dọn kho. Bạn nêu phép kiểm hồ sơ triển khai bị thiếu."],
  ],
  giai: [
    chay(`const inventory = JSON.parse(\`{
  "approved":"B","tag":"D","runtimeGrant":"write",
  "versions":["D","C","B","A"],"keep":2,
  "live":["B"],"rollback":["C"],"jobs":[]
}\`);
if (inventory.tag !== inventory.approved) console.log("tag moved:", inventory.tag);
if (inventory.runtimeGrant !== "read") console.log("runtime: reduce grant");
const protectedIds = new Set([
  ...inventory.live, ...inventory.rollback, ...inventory.jobs
]);
const candidates = inventory.versions.slice(inventory.keep)
  .filter(id => !protectedIds.has(id));
console.log("review for removal:", candidates.join(", ") || "none");`,
      `tag moved: D
runtime: reduce grant
review for removal: A`),
    p("The label now points to D while the approved build is B. The runtime has unnecessary write access, and A is the only retirement candidate until a job references it. The script proposes a list and performs no deletion.", "Nhãn giờ trỏ D trong khi bản đã duyệt là B. Môi trường chạy có quyền ghi thừa và A là ứng viên dọn duy nhất cho đến khi có tác vụ tham chiếu nó. Script chỉ đề xuất danh sách và không xoá gì."),
    p("An incomplete inventory should stop the cleanup. Ask each deployment owner to confirm the active and recovery references, then check that the registry still has the objects needed to pull them.", "Danh mục thiếu cần dừng dọn kho. Bạn nhờ từng người phụ trách xác nhận tham chiếu đang chạy và khôi phục, rồi kiểm registry còn đối tượng cần thiết để kéo về."),
  ],
  tuKiem: [
    [["Can a private tag move?","Tag trong kho riêng có thể đổi không?"],
      ["Yes. A writer can update a mutable tag unless the registry enforces a restriction.","Có. Người ghi có thể đổi tag động trừ khi registry thực thi hạn chế."]],
    [["Why keep an old digest?","Vì sao giữ digest cũ?"],
      ["A deployment or rollback can still depend on it. A new node needs access even if another node has a cached copy.","Triển khai hoặc quay lui vẫn có thể cần nó. Node mới cần truy cập dù node khác có bản đệm."]],
    [["What does a digest prove?","Digest chứng minh gì?"],
      ["It identifies content for comparison with a trusted reference. Publisher identity needs separate evidence.","Nó nhận diện nội dung để so với tham chiếu đáng tin. Danh tính bên công bố cần bằng chứng riêng."]],
    [["Why limit a pull credential?","Vì sao giới hạn quyền kéo?"],
      ["A node only needs read access. For GHCR with a PAT, use a classic token with <code>read:packages</code> and limit the account to the required package.","Node chỉ cần quyền đọc. Với GHCR dùng PAT, bạn cấp token classic có <code>read:packages</code> và giới hạn tài khoản vào gói cần kéo."]],
  ],
  phongVan: [
    [["How would you handle a surge of registry errors during scaling?","Bạn xử lý lỗi kho tăng vọt khi mở rộng thế nào?"],
      ["“I’d check for rate limits and find which layers are fetched repeatedly. For critical releases I’d pre-position reviewed images in a private mirror and test a fresh node.”","“Em kiểm giới hạn và xem tầng nào bị tải lặp. Với bản quan trọng, em đưa trước ảnh đã duyệt vào kho riêng rồi thử bằng node mới.”"]],
    [["Who should publish to GHCR?","Ai nên công bố lên GHCR?"],
      ["“I’d give one trusted publishing job temporary write access. The deployment identity gets read access, and I’d verify both grants on the package itself.”","“Em cấp quyền ghi tạm cho một tác vụ công bố đáng tin. Danh tính triển khai chỉ được đọc và em kiểm cả hai quyền trên chính gói.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-5-ky-anh', "5.5 — Signing and verifying images with cosign", "5.5 — Ký và kiểm chữ ký image bằng cosign"),
  lien: [
    link("docker", "dk-3-3-registry", "Docker · Registries", "Docker · Kho ảnh"),
    link("docker", "dk-3-2-tag-digest", "Docker · Tags and digests", "Docker · Tag và digest"),
    link("cloud-container-security", "ccs-2-4-khoa-may", "Workload identity", "Danh tính ứng dụng"),
  ],
});
