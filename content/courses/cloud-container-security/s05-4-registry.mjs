import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["The LabFlow team approved release 1.4.2 on Friday. On Monday a new node pulls that tag and starts a different build from the one already serving traffic. You’ll trace how the label moved, separate publishing from pulling and decide which versions the registry can safely retire.","Đội LabFlow duyệt bản 1.4.2 hôm thứ Sáu. Thứ Hai, một node mới kéo tag đó và chạy bản dựng khác với bản đang phục vụ. Bạn sẽ lần theo cách nhãn thay đổi, tách quyền công bố khỏi quyền kéo và chọn phiên bản mà kho ảnh có thể dọn an toàn."],
  noiDung: [
    h("A private warehouse still needs a receiving policy",
      "Kho riêng vẫn cần quy trình nhận hàng"),
    p("A registry is a service that stores and distributes images. A private repository lets the team limit who can retrieve the application, while the registry may also offer audit records, scanning and network restrictions. Check each feature separately because changing visibility only answers the question of who can see the package.",
      "Registry là dịch vụ lưu và phân phối image. Kho riêng cho phép đội giới hạn ai được lấy ứng dụng, còn registry có thể cung cấp nhật ký kiểm toán, quét và giới hạn mạng. Bạn kiểm từng tính năng riêng vì đổi chế độ hiển thị chỉ trả lời câu hỏi ai xem được gói."),
    p("A tag is a readable label attached to a version. Think of it as a note stuck to a box in the warehouse. A writer can move that note to another box unless the registry enforces immutable tags, and a label that looks like a precise version number can still move.",
      "Tag là nhãn dễ đọc gắn với một phiên bản. Bạn hình dung tờ giấy dán lên thùng trong kho. Người có quyền ghi có thể chuyển tờ giấy sang thùng khác trừ khi registry thực thi tag bất biến, và nhãn trông như số phiên bản chính xác vẫn có thể đổi."),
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
    mau("text", "FROM node:22-slim@sha256:<base-digest>\nimage: ghcr.io/example/labflow:1.4.2@sha256:<release-digest>"),
    p("The first line shows a base image reference for the Dockerfile. The second shows the application reference in a Kubernetes container specification. Replace each placeholder with its own full digest from a trusted release record. The tag helps the reader recognize the intended version, while the digest selects the content.",
      "Dòng đầu minh hoạ tham chiếu ảnh nền cho Dockerfile. Dòng thứ hai là tham chiếu ứng dụng trong cấu hình container Kubernetes. Bạn thay từng chỗ giữ chỗ bằng digest đầy đủ tương ứng từ hồ sơ phát hành đáng tin. Tag giúp người đọc nhận ra phiên bản dự kiến còn digest chọn nội dung."),
    p("The team can inspect a remote manifest using Docker Buildx or examine repository digests recorded for an image already present locally. Compare the result with the digest that passed review before changing the deployment. A digest copied from the current tag after an incident may identify precisely the wrong image.",
      "Đội có thể xem manifest từ xa bằng Docker Buildx hoặc xem digest kho ghi cho ảnh đã có tại máy. Bạn so kết quả với digest đã qua duyệt trước khi đổi cấu hình triển khai. Digest chép từ tag hiện tại sau sự cố có thể nhận diện chính xác bản sai."),
    h("Who holds the warehouse keys?",
      "Ai giữ chìa khoá kho?"),
    p("GitHub Container Registry, or GHCR, stores container packages under <code>ghcr.io</code>. A reader can pull a private package when both the credential and the package grant permit it. A writer can publish changes, while an administrator can manage access and deletion. Review inherited access as well as direct grants.",
      "GitHub Container Registry (GHCR) lưu gói container dưới <code>ghcr.io</code>. Người đọc kéo được gói riêng khi cả thông tin xác thực lẫn quyền trên gói đều cho phép. Người ghi được công bố thay đổi, còn quản trị viên quản lý truy cập và xoá. Bạn rà cả quyền kế thừa lẫn quyền cấp trực tiếp."),
    p("A GitHub Actions job can use its short-lived <code>GITHUB_TOKEN</code> to publish when the repository has the required package access. Set the workflow’s default permissions narrowly and grant package write access only to the publishing job. A test job that merely checks source code has no reason to update the production package.",
      "Tác vụ GitHub Actions có thể dùng <code>GITHUB_TOKEN</code> ngắn hạn để công bố khi kho mã có quyền cần thiết trên gói. Bạn đặt quyền mặc định hẹp cho quy trình và chỉ cấp quyền ghi gói cho tác vụ công bố. Tác vụ thử chỉ kiểm tra mã nguồn thì không cần cập nhật gói production."),
    mau("yaml", "permissions:\n  contents: read\njobs:\n  publish:\n    permissions:\n      contents: read\n      packages: write"),
    p("The workflow should also record the exact digest returned by the publishing step. That gives the next job a stable reference even if two builds finish within seconds of each other.",
      "Quy trình cũng cần ghi đúng digest do bước công bố trả về. Nhờ vậy tác vụ tiếp theo có tham chiếu ổn định kể cả khi hai bản dựng hoàn thành cách nhau vài giây."),
    p("The outer permissions block limits the workflow to reading repository content. The publishing job repeats that permission and adds package write access for the work that requires it. This excerpt shows the permission settings alone, so the release job still needs approved steps and a trusted trigger.",
      "Khối quyền ngoài giới hạn quy trình ở việc đọc nội dung kho mã. Tác vụ công bố lặp quyền đó và thêm quyền ghi gói cho việc cần dùng. Đoạn này chỉ minh hoạ cấu hình quyền nên tác vụ phát hành vẫn cần các bước đã duyệt và điều kiện kích hoạt đáng tin."),
    p("For an external deployment that uses a personal access token, or PAT, consider a dedicated machine account with read access to the required package and the minimum supported token scope. Set an expiry and rehearse replacement. A developer’s token can stop working when that person leaves, and a broad token can also expose unrelated repositories.",
      "Với triển khai bên ngoài dùng token truy cập cá nhân (PAT), bạn cân nhắc tài khoản máy riêng có quyền đọc gói cần thiết và phạm vi token nhỏ nhất được hỗ trợ. Bạn đặt hạn và diễn tập thay thế. Token của lập trình viên có thể ngừng hoạt động khi người đó rời đội, còn token rộng có thể làm lộ cả kho khác."),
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
    p("A burst of new nodes can trigger rate limits at an upstream registry, often reported as HTTP 429. A pull-through cache stores objects requested by clients and can reduce repeat downloads. The first request may still depend on the upstream service, and a cache can fetch content that your team has never reviewed.",
      "Nhiều node mới cùng lúc có thể chạm giới hạn của kho nguồn, thường được báo qua HTTP 429. Bộ nhớ đệm kéo hộ (pull-through cache) lưu đối tượng mà bên dùng yêu cầu và giảm tải lặp. Yêu cầu đầu vẫn có thể phụ thuộc kho nguồn, còn bộ đệm có thể lấy nội dung đội chưa từng duyệt."),
    p("For a critical base image, consider copying approved content into a private mirror and pinning the mirrored digest. Check the source, scan the result and verify that a new node can pull it using its own credentials. Historical incidents involving misleading image names and exposed registry credentials illustrate why both provenance and access control matter.",
      "Với ảnh nền quan trọng, bạn cân nhắc chép nội dung đã duyệt vào kho bản sao riêng rồi ghim digest tại đó. Bạn kiểm nguồn, quét kết quả và xác minh node mới kéo được bằng thông tin xác thực riêng. Các sự cố liên quan tên ảnh gây nhầm và thông tin đăng nhập kho bị lộ cho thấy vì sao cả nguồn gốc lẫn kiểm soát truy cập đều quan trọng."),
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
      ["The node needs read access to obtain the image. Write access would also allow it to change published content.","Node cần quyền đọc để lấy ảnh. Quyền ghi còn cho phép nó đổi nội dung đã công bố."]],
  ],
  phongVan: [
    [["How would you handle a surge of registry errors during scaling?","Bạn xử lý lỗi kho tăng vọt khi mở rộng thế nào?"],
      ["“I’d check for rate limits and find which layers are fetched repeatedly. For critical releases I’d pre-position reviewed images in a private mirror and test a fresh node.”","“Em kiểm giới hạn và xem tầng nào bị tải lặp. Với bản quan trọng, em đưa trước ảnh đã duyệt vào kho riêng rồi thử bằng node mới.”"]],
    [["Who should publish to GHCR?","Ai nên công bố lên GHCR?"],
      ["“I’d give one trusted publishing job temporary write access. The deployment identity gets read access, and I’d verify both grants on the package itself.”","“Em cấp quyền ghi tạm cho một tác vụ công bố đáng tin. Danh tính triển khai chỉ được đọc và em kiểm cả hai quyền trên chính gói.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-5-ky-anh', "5.5 — How isolation works", "5.5 — Cô lập hoạt động thế nào"),
  lien: [
    link("docker", "dk-3-3-registry", "Docker · Registries", "Docker · Kho ảnh"),
    link("docker", "dk-3-2-tag-digest", "Docker · Tags and digests", "Docker · Tag và digest"),
    link("cloud-container-security", "ccs-2-4-khoa-may", "Workload identity", "Danh tính ứng dụng"),
  ],
});
