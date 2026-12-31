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
    p("The word <strong>keyless</strong> means the team can sign without keeping a long-lived private key. Cosign creates a temporary pair and asks the CI provider for an identity token through OpenID Connect (OIDC). For LabFlow’s GitHub Actions release job, <code>id-token: write</code> lets the job request that token. Give it to the signing job alone, since the test job has no reason to sign a release.",
      "<strong>Keyless</strong> nghĩa là đội ký được mà không phải giữ khoá riêng dài hạn. Cosign tạo cặp khoá tạm rồi xin token danh tính từ nhà cung cấp CI qua OpenID Connect (OIDC). Với tác vụ phát hành LabFlow trong GitHub Actions, <code>id-token: write</code> cho phép tác vụ xin token đó. Bạn chỉ cấp cho tác vụ ký vì tác vụ thử không cần ký bản phát hành."),
    p("Fulcio checks the identity token and issues a certificate that binds the job’s identity to the temporary public key for ten minutes. Cosign uses the corresponding private key to sign a statement about the digest. How can the cluster check that signature tomorrow, when the certificate has long since expired?",
      "Fulcio kiểm token danh tính rồi cấp chứng chỉ gắn danh tính tác vụ với khoá công khai tạm trong mười phút. Cosign dùng khoá riêng tương ứng để ký xác nhận về digest. Vậy ngày mai khi chứng chỉ đã hết hạn từ lâu, cụm kiểm chữ ký bằng cách nào?"),
    soDo("A[CI identity] --> B[Fulcio certificate]\n  B --> C[Signed image digest]\n  C --> D[Registry evidence]\n  C --> E[Rekor v2 log]\n  F[Timestamp authority] --> D",
      "A[Danh tính CI] --> B[Chứng chỉ Fulcio]\n  B --> C[Digest đã ký]\n  C --> D[Bằng chứng trong kho]\n  C --> E[Sổ Rekor v2]\n  F[Đơn vị cấp dấu thời gian] --> D"),
    p("Rekor records signing events in a transparency log, but Rekor v2 no longer returns a signed timestamp. Cosign obtains one from a separate timestamp authority and bundles it with the signature. The verifier can therefore check that the signing time fell within the certificate’s validity period.",
      "Rekor ghi sự kiện ký vào sổ minh bạch, nhưng Rekor v2 không còn trả dấu thời gian đã ký. Cosign lấy dấu này từ đơn vị cấp dấu thời gian riêng (timestamp authority) rồi gói cùng chữ ký. Bên kiểm nhờ đó xác minh được lúc ký nằm trong thời hạn chứng chỉ."),
    p("Cosign v3 stores the new bundle as an OCI 1.1 artifact that refers to the image. A cleanup job that understands only image tags can leave LabFlow with an intact image and a missing signature. Before pruning, test that a fresh verifier can retrieve the related artifacts from the registry.",
      "Cosign v3 lưu gói bằng chứng mới dưới dạng hiện vật OCI 1.1 tham chiếu tới ảnh. Tác vụ dọn chỉ hiểu tag có thể khiến LabFlow còn nguyên ảnh nhưng mất chữ ký. Trước khi dọn, bạn thử lấy các hiện vật đi kèm từ registry bằng một máy kiểm mới."),
    p("For a private repository, GitHub’s own artifact attestations use an internal Sigstore instance and do not write to the public transparency log. Check which signing system LabFlow uses before assuming that a public entry should exist.",
      "Với kho riêng, chứng thực hiện vật của chính GitHub dùng Sigstore nội bộ và không ghi vào sổ minh bạch công khai. Bạn kiểm LabFlow dùng hệ thống ký nào trước khi giả định phải có mục công khai."),
    h("The deployment decision",
      "Quyết định triển khai"),
    p("The release job should capture the digest returned by the registry and use that reference for scanning, signing and deployment. If the job resolves a tag a second time, another publisher could have changed it between the scan and the signature. The signed content would then differ from the content the reviewer approved.",
      "Tác vụ phát hành cần lấy digest do registry trả về rồi dùng tham chiếu đó cho quét, ký và triển khai. Nếu tác vụ tra tag lần thứ hai, bên khác có thể đổi tag giữa lúc quét và ký. Nội dung được ký khi đó khác nội dung người duyệt đã chấp thuận."),
    mau("json", "{\n  \"subject\": \"<approved-image-digest>\",\n  \"issuer\": \"https://token.actions.githubusercontent.com\",\n  \"identity\": \"https://github.com/<organization>/<repository>/.github/workflows/release.yml@refs/heads/main\",\n  \"requiredAttestation\": \"SBOM\"\n}"),
    p("This JSON sketches the deployment decision. The first field names the approved digest, and the second names GitHub Actions as the issuer. In the third, replace the organization and repository placeholders with LabFlow’s actual names so the verifier accepts only the release workflow on the main branch. The last field requires a separate signed inventory.",
      "JSON này phác thảo quyết định triển khai. Trường đầu nêu digest đã duyệt, trường thứ hai nêu GitHub Actions là bên cấp. Ở trường thứ ba, bạn thay chỗ giữ chỗ bằng tên tổ chức và kho thật của LabFlow để bên kiểm chỉ nhận quy trình phát hành trên nhánh main. Trường cuối yêu cầu danh mục có chữ ký riêng."),
    p("In <code>cosign verify</code>, pass the issuer through <code>--certificate-oidc-issuer</code> and the workflow identity through <code>--certificate-identity</code>. If a developer signs the same image from a personal workflow, the signature may be valid but the identity check fails. Keep the current release serving traffic until the approved workflow has produced the required evidence.",
      "Trong <code>cosign verify</code>, bạn truyền bên cấp qua <code>--certificate-oidc-issuer</code> và danh tính quy trình qua <code>--certificate-identity</code>. Nếu lập trình viên ký cùng ảnh từ quy trình cá nhân, chữ ký có thể hợp lệ nhưng phép kiểm danh tính sẽ trượt. Bạn giữ bản hiện tại phục vụ tới khi quy trình đã duyệt tạo đủ bằng chứng."),
    loi("A reviewer accepts any identity from a familiar provider because the certificate chain looks valid. A different repository can use the same provider, so a valid signature may pass despite coming from an unrelated build. Match the intended workflow precisely and review which events can run it.",
      "Người duyệt chấp nhận mọi danh tính từ nhà cung cấp quen vì chuỗi chứng chỉ hợp lệ. Kho mã khác có thể dùng cùng nhà cung cấp nên chữ ký hợp lệ vẫn qua dù đến từ bản dựng khác. Bạn khớp chính xác quy trình dự kiến và rà sự kiện nào được chạy nó."),
    p("An admission controller checks requests before Kubernetes accepts them. From Kyverno 1.20, use <code>ImageValidatingPolicy</code> for image verification and <code>ValidatingPolicy</code> for a companion rule that rejects unapproved sources. An old <code>ClusterPolicy</code> with <code>verifyImages</code> can still appear in the cluster even though Kyverno no longer executes it. Before upgrading, migrate the rules and test that an unsigned image is rejected.",
      "Bộ kiểm soát tiếp nhận (admission controller) kiểm yêu cầu trước khi Kubernetes nhận. Từ Kyverno 1.20, bạn dùng <code>ImageValidatingPolicy</code> để kiểm ảnh và <code>ValidatingPolicy</code> cho luật đi kèm từ chối nguồn chưa duyệt. <code>ClusterPolicy</code> cũ chứa <code>verifyImages</code> vẫn có thể hiện trong cụm dù Kyverno không còn thực thi nó. Trước khi nâng cấp, bạn chuyển luật rồi thử để chắc ảnh chưa ký bị từ chối."),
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
    p("In 2020 attackers compromised the SolarWinds build process and malicious code reached customers in signed Orion updates. The signature could pass because the compromised process produced the release. For LabFlow, review changes to the build workflow and retain a record of how each artifact was produced.",
      "Năm 2020, kẻ tấn công xâm nhập quy trình dựng của SolarWinds khiến mã độc tới khách hàng trong bản cập nhật Orion đã ký. Chữ ký vẫn có thể qua kiểm tra vì chính quy trình bị chiếm đã tạo bản phát hành. Với LabFlow, bạn duyệt thay đổi quy trình dựng và lưu hồ sơ cách tạo từng hiện vật."),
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
      ["Yes. The signed timestamp from the separate authority lets the verifier check that the signature was made within Fulcio’s ten-minute window.","Có. Dấu thời gian đã ký của đơn vị riêng giúp bên kiểm xác nhận chữ ký được tạo trong mười phút hiệu lực của Fulcio."]],
    [["Why verify an inventory separately?","Vì sao kiểm danh mục riêng?"],
      ["The image signature covers the image identity. The inventory needs its own authenticated link to that subject.","Chữ ký ảnh xác nhận danh tính ảnh. Danh mục cần liên kết đã xác thực riêng với chủ thể đó."]],
  ],
  phongVan: [
    [["Would you accept a signed emergency build?","Bạn nhận bản khẩn đã ký chứ?"],
      ["“I’d check the exact digest and the release identity first. If the developer signed it locally, I’d send the change through the approved emergency workflow.”","“Em kiểm đúng digest và danh tính phát hành trước. Nếu lập trình viên ký tại máy, em đưa thay đổi qua quy trình khẩn đã duyệt.”"]],
    [["How do you check the signer?","Bạn kiểm người ký thế nào?"],
      ["“I’d pin both the issuer and the workflow identity. Then I’d confirm the workflow itself is protected, since a compromised job can still produce a valid signature.”","“Em ghim cả bên cấp lẫn danh tính quy trình. Sau đó em xác nhận chính quy trình được bảo vệ vì tác vụ bị chiếm vẫn có thể tạo chữ ký hợp lệ.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-1-co-lap', "6.1 — How isolation really works: namespaces, cgroups and the shared kernel", "6.1 — Cô lập thật sự hoạt động thế nào: namespace, cgroup và kernel dùng chung"),
  lien: [
    link("devsecops", "dso-7-3-cosign", "DevSecOps · Keyless signing", "DevSecOps · Ký không cần giữ khoá dài hạn"),
    link("devsecops", "dso-7-1-sbom", "DevSecOps · SBOM", "DevSecOps · Danh mục thành phần"),
    link("cloud-container-security", "ccs-8-3-kyverno", "Admission with Kyverno", "Kiểm soát admission bằng Kyverno"),
  ],
});
