import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["A developer builds the LabFlow image locally to repair an urgent bug. The registry accepts the upload and the digest is correct, yet the production cluster rejects it. You’ll trace the evidence a release needs to pass that check and decide what to do when a signed image comes from the wrong workflow.","Lập trình viên dựng image LabFlow tại máy để sửa lỗi khẩn. Registry nhận bản tải lên và digest đúng nhưng cụm production từ chối. Bạn sẽ lần theo bằng chứng cần có để qua phép kiểm này và quyết định xử lý thế nào khi ảnh có chữ ký từ sai quy trình."],
  noiDung: [
    h("Who put the seal on the box?",
      "Ai dán niêm phong lên thùng?"),
    p("A digest lets you compare the contents with a reference. If an unknown publisher supplies both the image and the reference, the two can match perfectly. The missing piece is a trusted statement that a particular identity signed that content. Cosign creates and verifies signatures for container images as part of the Sigstore ecosystem.",
      "Digest giúp bạn so nội dung với tham chiếu. Nếu bên công bố chưa rõ danh tính cung cấp cả ảnh lẫn tham chiếu thì hai thứ vẫn có thể khớp hoàn toàn. Phần còn thiếu là xác nhận đáng tin rằng một danh tính cụ thể đã ký nội dung đó. Cosign tạo và kiểm chữ ký image trong hệ sinh thái Sigstore."),
    p("With a conventional signing key, the team protects a private key and distributes the public key to verifiers. That arrangement can work well with a managed signing service. Storing the private key in a CI secret for years creates a different problem because every workflow that can obtain it becomes a potential signer.",
      "Với khoá ký thông thường, đội bảo vệ khoá riêng và phân phối khoá công khai cho bên kiểm. Cách này có thể hoạt động tốt với dịch vụ ký có quản lý. Lưu khoá riêng trong bí mật CI nhiều năm tạo vấn đề khác vì mọi quy trình lấy được khoá đều có thể ký."),
    p("If the key leaks, the team needs to change what verifiers trust and investigate which signatures were produced during the exposure. A short-lived identity reduces the need to distribute a reusable signing secret. The team still has to protect the build job and the rules that determine who can start it.",
      "Nếu khoá lộ, đội phải đổi thứ bên kiểm tin cậy và điều tra chữ ký nào được tạo trong khoảng phơi nhiễm. Danh tính ngắn hạn giảm nhu cầu phân phối bí mật ký dùng lại. Đội vẫn phải bảo vệ tác vụ dựng và luật quyết định ai được khởi chạy nó."),
    h("Signing without a long-lived private key",
      "Ký mà không giữ khoá riêng dài hạn"),
    p("The term <strong>keyless</strong> describes how the signer manages keys. Cosign creates a temporary key pair and obtains an identity token through OpenID Connect, or OIDC. In an automated release the token identifies the job according to the claims issued by the CI provider.",
      "Thuật ngữ <strong>keyless</strong> mô tả cách bên ký quản lý khoá. Cosign tạo cặp khoá tạm rồi nhận token danh tính qua OpenID Connect (OIDC). Trong lần phát hành tự động, token nhận diện tác vụ theo thông tin do nhà cung cấp CI cấp."),
    p("Fulcio acts as a certificate authority. It verifies the identity evidence and issues a short-lived certificate binding that identity to the public key. Cosign uses the temporary private key to sign a statement about the image digest and stores the signature as related material alongside the image.",
      "Fulcio đóng vai trò cơ quan cấp chứng chỉ. Nó kiểm bằng chứng danh tính rồi cấp chứng chỉ ngắn hạn gắn danh tính đó với khoá công khai. Cosign dùng khoá riêng tạm để ký xác nhận về digest và lưu chữ ký dưới dạng hiện vật liên quan cạnh image."),
    soDo("A[CI identity] --> B[Fulcio certificate]\n  B --> C[Signed image digest]\n  C --> D[Registry evidence]\n  C --> E[Rekor log]",
      "A[Danh tính CI] --> B[Chứng chỉ Fulcio]\n  B --> C[Digest đã ký]\n  C --> D[Bằng chứng trong kho]\n  C --> E[Sổ Rekor]"),
    p("Rekor is a transparency log that provides evidence about signing events. The verifier can use trusted time evidence to establish that the signature was made while the certificate was valid. That is how a release signed today can still pass verification tomorrow after the certificate expires.",
      "Rekor là sổ minh bạch cung cấp bằng chứng về sự kiện ký. Bên kiểm có thể dùng bằng chứng thời gian đáng tin để xác định chữ ký được tạo khi chứng chỉ còn hiệu lực. Nhờ vậy bản ký hôm nay vẫn có thể qua kiểm tra ngày mai sau khi chứng chỉ hết hạn."),
    p("Public transparency has a consequence for private projects. A recorded identity can reveal information about the signing account or workflow, so check what the service publishes before using it. Teams with confidentiality requirements can evaluate an internal trust infrastructure and document how verifiers obtain their trusted roots.",
      "Tính minh bạch công khai có hệ quả với dự án riêng. Danh tính được ghi có thể tiết lộ thông tin về tài khoản hoặc quy trình ký nên bạn kiểm tra dịch vụ công bố gì trước khi dùng. Đội có yêu cầu giữ kín có thể đánh giá hạ tầng tin cậy nội bộ và ghi cách bên kiểm lấy gốc tin cậy."),
    h("The deployment decision",
      "Quyết định triển khai"),
    p("The release job should capture the digest returned by the registry and use that reference for scanning, signing and deployment. If the job resolves a tag a second time, another publisher could have changed it between the scan and the signature. The signed content would then differ from the content the reviewer approved.",
      "Tác vụ phát hành cần lấy digest do registry trả về rồi dùng tham chiếu đó cho quét, ký và triển khai. Nếu tác vụ tra tag lần thứ hai, bên khác có thể đổi tag giữa lúc quét và ký. Nội dung được ký khi đó khác nội dung người duyệt đã chấp thuận."),
    mau("json", "{\n  \"subject\": \"<approved-image-digest>\",\n  \"issuer\": \"<trusted-oidc-provider>\",\n  \"identity\": \"<approved-release-workflow-and-ref>\",\n  \"requiredAttestation\": \"SBOM\"\n}"),
    p("This policy sketch describes what a deployment script should require. The subject names the approved image, the issuer identifies the source of the OIDC identity and the identity selects one release workflow and reference. The last line requires separate evidence about the software inventory.",
      "Bản phác thảo chính sách mô tả điều script triển khai cần yêu cầu. Chủ thể nêu ảnh đã duyệt, bên phát hành nhận diện nguồn danh tính OIDC và danh tính chọn đúng quy trình phát hành cùng tham chiếu. Dòng cuối yêu cầu bằng chứng riêng về danh mục phần mềm."),
    p("Before switching the service, use the equivalent of <code>cosign verify</code> with the expected certificate identity and issuer. The verifier checks the signature against trusted material and the image digest, then evaluates whether the signer satisfies the policy. A failed check should leave the current release in service while the team investigates.",
      "Trước khi chuyển dịch vụ, bạn dùng phép kiểm tương đương <code>cosign verify</code> với danh tính chứng chỉ và bên cấp dự kiến. Bên kiểm đối chiếu chữ ký với vật liệu tin cậy và digest rồi đánh giá người ký có thoả chính sách không. Nếu thất bại, bản hiện hành cần tiếp tục phục vụ trong lúc đội điều tra."),
    loi("A reviewer accepts any identity from a familiar provider because the certificate chain looks valid. A different repository can use the same provider, so a valid signature may pass despite coming from an unrelated build. Match the intended workflow precisely and review which events can run it.",
      "Người duyệt chấp nhận mọi danh tính từ nhà cung cấp quen vì chuỗi chứng chỉ hợp lệ. Kho mã khác có thể dùng cùng nhà cung cấp nên chữ ký hợp lệ vẫn qua dù đến từ bản dựng khác. Bạn khớp chính xác quy trình dự kiến và rà sự kiện nào được chạy nó."),
    p("In Kubernetes an admission controller evaluates requests before the cluster accepts them. Kyverno can enforce image verification there, which covers deployments that bypass a manual release script. A rule limited to the organization’s repository needs a companion rule for unapproved sources, otherwise a different repository may fall outside its scope.",
      "Trong Kubernetes, bộ kiểm soát tiếp nhận (admission controller) đánh giá yêu cầu trước khi cụm nhận. Kyverno có thể thực thi kiểm ảnh tại đó, bao phủ cả triển khai bỏ qua script phát hành thủ công. Luật chỉ áp cho kho tổ chức cần thêm luật về nguồn chưa duyệt, nếu không kho khác có thể nằm ngoài phạm vi."),
    h("What is actually in the image?",
      "Trong ảnh thực sự có gì?"),
    p("An SBOM lists software components and versions. Think of it as the ingredients printed on a carton, useful when a new advisory affects a library hidden inside a framework. A signed attestation binds a claim about those components to a specific subject, here the digest of the LabFlow image.",
      "SBOM liệt kê thành phần phần mềm và phiên bản. Bạn hình dung danh sách nguyên liệu trên hộp sữa, hữu ích khi cảnh báo mới ảnh hưởng thư viện ẩn trong framework. Bản chứng thực đã ký (attestation) gắn xác nhận về các thành phần với chủ thể cụ thể, ở đây là digest ảnh LabFlow."),
    p("Generate the inventory from the released image and attach it using the attestation workflow. Verification must cover the signer, the subject digest and the expected type of statement before the team uses the contents. A valid inventory for another release could otherwise hide a vulnerable dependency in this one.",
      "Bạn tạo danh mục từ image đã phát hành rồi đính kèm qua quy trình chứng thực. Phép kiểm phải bao phủ người ký, digest chủ thể và loại xác nhận dự kiến trước khi đội dùng nội dung. Danh mục hợp lệ của bản khác có thể che khuất thư viện lỗi trong bản này."),
    p("Consider a week later when a new vulnerability affects a library used by the API. The security team can search verified inventories for the affected versions and compare the matching digests with the deployment records. That gives the incident lead a list of services to investigate before anyone has to download the images.",
      "Giả sử một tuần sau có lỗ hổng mới ảnh hưởng thư viện API dùng. Đội bảo mật có thể tìm phiên bản ảnh hưởng trong danh mục đã xác minh rồi so digest khớp với hồ sơ triển khai. Người phụ trách sự cố có danh sách dịch vụ cần điều tra trước khi phải tải ảnh về."),
    p("The inventory also gives the reviewer a concrete question for the next release. If the developer says the library was removed, check the new inventory for the package and compare it with the previous one. A signed statement is only as accurate as the process that produced it.",
      "Danh mục còn cho người duyệt câu hỏi cụ thể ở lần phát hành tiếp theo. Nếu lập trình viên nói đã bỏ thư viện, bạn tìm gói trong danh mục mới và so với bản trước. Độ chính xác của xác nhận đã ký phụ thuộc quy trình tạo ra nó."),
    p("The SolarWinds incident showed how a compromised build process could deliver signed software containing malicious code. Protect the build environment, review changes to the release workflow and retain provenance describing how the artifact was produced. Verification gives the team a reason to trust a particular signer, and the integrity of that signer’s process still matters.",
      "Sự cố SolarWinds cho thấy quy trình dựng bị xâm nhập có thể phân phối phần mềm đã ký chứa mã độc. Bạn bảo vệ môi trường dựng, duyệt thay đổi quy trình phát hành và giữ bằng chứng nguồn gốc mô tả cách tạo hiện vật. Xác minh cho đội lý do tin một bên ký cụ thể và tính toàn vẹn của quy trình ký vẫn quan trọng."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>approval.js</code> and run <code>node approval.js</code>. The input is a local summary of hypothetical verification results, with no signing service or registry required.","Lưu <code>approval.js</code> rồi chạy <code>node approval.js</code>. Đầu vào là bản tóm tắt kết quả xác minh giả định tại máy, không cần dịch vụ ký hay registry."],
    ["Predict which release passes. Add a record with a valid signature from the expected workflow but a different issuer, then add one with a missing inventory.","Bạn đoán bản nào qua. Thêm bản có chữ ký hợp lệ từ quy trình dự kiến nhưng khác bên cấp, rồi thêm bản thiếu danh mục."],
    ["Explain why the script cannot verify an actual image and where a real verification step would run.","Giải thích vì sao script không xác minh được ảnh thật và bước kiểm thật sẽ chạy ở đâu."],
  ],
  giai: [
    chay(`const releases = JSON.parse(\`[
  {"name":"one","issuer":"CI","workflow":"release","signed":true,"image":"A","sbom":"A","attested":true},
  {"name":"two","issuer":"CI","workflow":"test","signed":true,"image":"A","sbom":"A","attested":true},
  {"name":"three","issuer":"CI","workflow":"release","signed":true,"image":"A","sbom":"B","attested":true}
]\`);
for (const release of releases) {
  const errors = [];
  if (!release.signed || release.image !== "A") errors.push("image");
  if (release.issuer !== "CI" || release.workflow !== "release") errors.push("identity");
  if (!release.attested || release.sbom !== release.image) errors.push("inventory");
  console.log(release.name, errors.join(", ") || "approved");
}`,
      `one approved
two identity
three inventory`),
    p("Only the first release meets all requirements. The second has a valid signature from a different workflow and the third carries an inventory for another digest. Both would be rejected before the deployment changes.", "Chỉ bản đầu đạt mọi yêu cầu. Bản thứ hai có chữ ký hợp lệ từ quy trình khác và bản thứ ba mang danh mục của digest khác. Cả hai sẽ bị từ chối trước khi đổi triển khai."),
    p("The job should reject an unexpected issuer even when the workflow name matches. A missing inventory also fails the policy because the required attestation cannot be verified. Those two cases are useful negative tests for the release gate.", "Tác vụ cần từ chối bên cấp ngoài dự kiến kể cả khi tên quy trình khớp. Thiếu danh mục cũng trượt chính sách vì không xác minh được chứng thực bắt buộc. Hai trường hợp đó là phép thử từ chối hữu ích cho cổng phát hành."),
    p("The input flags stand for results from a trusted verifier. A real gate needs to obtain them directly from verification of the signed evidence and fail closed when evidence is unavailable.", "Các cờ đầu vào đại diện kết quả từ bộ kiểm đáng tin. Cổng thực tế cần lấy chúng trực tiếp từ việc xác minh bằng chứng đã ký và từ chối khi thiếu bằng chứng."),
  ],
  tuKiem: [
    [["Why sign a digest?","Vì sao ký digest?"],
      ["It fixes the subject of the statement. A mutable tag could point to a different image during signing.","Nó cố định chủ thể của xác nhận. Tag động có thể trỏ sang ảnh khác lúc ký."]],
    [["What does Fulcio provide?","Fulcio cung cấp gì?"],
      ["It issues a certificate connecting identity to a public key. The signer uses the corresponding private key.","Nó cấp chứng chỉ nối danh tính với khoá công khai. Bên ký dùng khoá riêng tương ứng."]],
    [["Can an expired certificate support verification?","Chứng chỉ hết hạn còn dùng để xác minh được không?"],
      ["Yes, with trusted evidence of signing during its validity period. The verifier must check that evidence.","Có nếu có bằng chứng đáng tin về thời điểm ký trong hạn. Bên kiểm phải kiểm tra bằng chứng đó."]],
    [["Why verify an inventory separately?","Vì sao kiểm danh mục riêng?"],
      ["The image signature covers the image identity. The inventory needs its own authenticated link to that subject.","Chữ ký ảnh xác nhận danh tính ảnh. Danh mục cần liên kết đã xác thực riêng với chủ thể đó."]],
  ],
  phongVan: [
    [["Would you accept a signed emergency build?","Bạn nhận bản khẩn đã ký chứ?"],
      ["“I’d check the exact digest and the release identity first. If the developer signed it locally, I’d send the change through the approved emergency workflow.”","“Em kiểm đúng digest và danh tính phát hành trước. Nếu lập trình viên ký tại máy, em đưa thay đổi qua quy trình khẩn đã duyệt.”"]],
    [["How do you check the signer?","Bạn kiểm người ký thế nào?"],
      ["“I’d pin both the issuer and the workflow identity. Then I’d confirm the workflow itself is protected, since a compromised job can still produce a valid signature.”","“Em ghim cả bên cấp lẫn danh tính quy trình. Sau đó em xác nhận chính quy trình được bảo vệ vì tác vụ bị chiếm vẫn có thể tạo chữ ký hợp lệ.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-1-co-lap', "6.1 — Non-root and rootless", "6.1 — Non-root và rootless"),
  lien: [
    link("devsecops", "dso-7-3-cosign", "DevSecOps · Keyless signing", "DevSecOps · Ký không cần giữ khoá dài hạn"),
    link("devsecops", "dso-7-1-sbom", "DevSecOps · SBOM", "DevSecOps · Danh mục thành phần"),
    link("cloud-container-security", "ccs-8-3-kyverno", "Admission with Kyverno", "Kiểm soát admission bằng Kyverno"),
  ],
});
