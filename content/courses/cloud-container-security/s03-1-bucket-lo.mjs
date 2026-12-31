import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["LabFlow’s support team receives a link to a student submission that opens in a browser with no one signed in. The storage dashboard shows a private bucket. Before changing permissions, you need to know which route served the file and whether other submissions share it. This lesson gives you a review procedure for S3 and R2 that starts with your own inventory.", "Đội hỗ trợ LabFlow nhận đường dẫn tới bài nộp mở được trong trình duyệt chưa đăng nhập. Bảng quản trị kho lại báo bucket riêng tư. Trước khi đổi quyền, bạn cần biết đường nào đã phục vụ tệp và các bài khác có chung đường ấy không. Bài này hướng dẫn rà S3 và R2 từ chính danh sách tài nguyên của bạn."],
  noiDung: [
    h("Three layers in S3", "Ba lớp trên S3"),
    p("A bucket is a named collection of objects. In older S3 configurations, an access control list, or ACL, can grant access on the bucket or on an individual object. Think of it as a label attached to a box in a warehouse. Reviewing the sign at the entrance can leave an old label on one box unnoticed.", "Bucket là tập hợp đối tượng có tên. Với cấu hình S3 cũ, danh sách kiểm soát truy cập (ACL) có thể cấp quyền trên bucket hoặc từng đối tượng. Bạn hình dung nó như nhãn dán lên thùng hàng trong kho. Chỉ xem biển ở cửa ra vào có thể khiến bạn bỏ sót nhãn cũ trên một thùng."),
    p("Two ACL groups deserve particular attention. AllUsers includes anonymous visitors, and AuthenticatedUsers covers AWS accounts beyond your organisation. Authentication establishes that someone has an AWS identity, which says nothing about their relationship to LabFlow. For a bucket that can use policy-based ownership, the BucketOwnerEnforced setting disables ACLs and makes the bucket owner own the objects.", "Hai nhóm ACL cần chú ý riêng. AllUsers bao gồm khách ẩn danh, còn AuthenticatedUsers bao gồm cả tài khoản AWS ngoài tổ chức của bạn. Xác thực chứng minh người đó có danh tính AWS nhưng chưa nói gì về quan hệ với LabFlow. Với bucket có thể dùng cơ chế sở hữu dựa trên chính sách, BucketOwnerEnforced tắt ACL và cho chủ bucket sở hữu các đối tượng."),
    p("The second layer is the bucket policy, a JSON document that describes who can do what to which resources. Here is a review example showing a narrow grant for a fictional service role. The first field identifies the policy language and the statement grants access to one principal. The final two lines specify reading objects under a single prefix.", "Lớp thứ hai là chính sách bucket (bucket policy), tài liệu JSON mô tả ai được làm gì với tài nguyên nào. Ví dụ để đọc dưới đây cấp quyền hẹp cho vai trò dịch vụ giả định. Trường đầu nhận diện ngôn ngữ chính sách, mệnh đề cấp quyền cho một principal. Hai dòng cuối chỉ định việc đọc đối tượng dưới một tiền tố duy nhất."),
    mau("json", "{\n  \"Version\":\"2012-10-17\",\n  \"Statement\":[{\"Effect\":\"Allow\",\n    \"Principal\":{\"AWS\":\"arn:aws:iam::000000000000:role/LabFlowReader\"},\n    \"Action\":\"s3:GetObject\",\n    \"Resource\":\"arn:aws:s3:::labflow-private/submissions/*\"}]\n}"),
    p("If the principal were a wildcard and the statement had no limiting condition, the grant could reach anonymous readers. The resource still matters because this example covers submissions under the named prefix. Review the complete document for other grants and denials before deciding what the service or a visitor can actually read.", "Nếu principal là dấu sao và mệnh đề thiếu điều kiện giới hạn, quyền có thể tới cả người đọc ẩn danh. Tài nguyên vẫn quan trọng vì ví dụ này bao phủ bài nộp dưới tiền tố đã nêu. Bạn rà toàn bộ tài liệu để tìm quyền và lệnh cấm khác trước khi kết luận dịch vụ hay khách thực sự đọc được gì."),
    h("Four switches that do different jobs", "Bốn công tắc với bốn việc khác nhau"),
    p("The third layer is S3 Block Public Access. BlockPublicAcls rejects requests that would create public ACLs, while IgnorePublicAcls tells S3 to disregard public grants already present. The distinction matters when you inherit a bucket with old objects. Rejecting new grants alone leaves the earlier ones to investigate.", "Lớp thứ ba là S3 Block Public Access. BlockPublicAcls từ chối yêu cầu tạo ACL công khai, còn IgnorePublicAcls bảo S3 bỏ qua quyền công khai đã có. Khác biệt này quan trọng khi bạn tiếp nhận bucket chứa đối tượng cũ. Chỉ chặn quyền mới thì vẫn phải điều tra quyền trước đó."),
    p("BlockPublicPolicy rejects new public bucket policies. RestrictPublicBuckets restricts access when a bucket already has a public policy and can affect legitimate cross-account access too. Check the account and bucket settings together, along with any access point involved. The stricter applicable controls take effect, so a bucket setting alone may not explain the result.", "BlockPublicPolicy từ chối chính sách bucket công khai mới. RestrictPublicBuckets giới hạn truy cập khi bucket đã có chính sách công khai và có thể ảnh hưởng cả truy cập hợp lệ giữa các tài khoản. Bạn kiểm cùng lúc cài đặt tài khoản, bucket và điểm truy cập liên quan. Lớp kiểm soát chặt hơn có hiệu lực nên riêng cài đặt bucket có thể chưa giải thích được kết quả."),
    p("A public website served directly from an S3 website endpoint may stop working if you enable blocking across the account. Plan a move to a private bucket behind CloudFront first. Origin Access Control, or OAC, lets the distribution authenticate to a supported S3 origin. Verify the distribution’s access and the denial of direct anonymous reads before switching traffic.", "Trang web công khai phục vụ trực tiếp từ endpoint website S3 có thể ngừng hoạt động nếu bạn bật chặn toàn tài khoản. Bạn lên kế hoạch chuyển sang bucket riêng sau CloudFront trước. Origin Access Control (OAC) cho mạng phân phối xác thực với máy gốc S3 được hỗ trợ. Trước khi chuyển lưu lượng, bạn kiểm đường qua mạng phân phối hoạt động và lượt đọc ẩn danh trực tiếp bị chặn."),
    h("Two public routes on R2", "Hai đường công khai trên R2"),
    p("R2 has a different set of controls. Inspect the public development URL under r2.dev and every custom domain attached to the bucket. A custom domain is a name you control, and attaching it can expose objects publicly. A development URL has separate settings and is intended for testing.", "R2 có bộ kiểm soát khác. Bạn xem URL phát triển công khai dưới r2.dev và từng tên miền riêng gắn vào bucket. Tên miền riêng là tên bạn quản lý, nhưng việc gắn tên ấy có thể đưa đối tượng ra công khai. URL phát triển có cài đặt riêng và dành cho thử nghiệm."),
    soDo("A[Private submissions] --> B[Authorised application]\n  C[Public illustrations] --> D[Controlled media domain]\n  C --> E[Check development URL]", "A[Bài nộp riêng tư] --> B[Ứng dụng có kiểm quyền]\n  C[Hình công khai] --> D[Tên miền ảnh có kiểm soát]\n  C --> E[Kiểm URL phát triển]"),
    loi("The team adds a web firewall to the media domain and assumes every request now passes through it. A forgotten development URL can still serve the same object outside those domain rules. Disable unused routes and inspect any Worker that reads the bucket and returns content to visitors.", "Đội thêm tường lửa web vào tên miền ảnh rồi tưởng mọi yêu cầu giờ đều đi qua đó. URL phát triển bị quên có thể vẫn phục vụ cùng đối tượng ngoài luật của tên miền ấy. Bạn tắt đường không dùng và rà cả Worker đọc bucket rồi trả nội dung cho khách."),
    h("Listing and reading answer different questions", "Liệt kê và đọc trả lời hai câu hỏi khác nhau"),
    p("On S3, ListBucket lets a caller request object names and related information. GetObject controls reading a particular object. A list can reveal customer names or the existence of a backup even when the contents are protected. Conversely, a direct read can succeed without listing if someone already has a link to the file.", "Trên S3, ListBucket cho bên gọi yêu cầu tên đối tượng và thông tin liên quan. GetObject kiểm soát việc đọc một đối tượng cụ thể. Danh sách có thể lộ tên khách hàng hoặc sự tồn tại của bản sao lưu dù nội dung được bảo vệ. Ngược lại, đọc trực tiếp vẫn có thể thành công khi không liệt kê được nếu ai đó đã có đường dẫn tới tệp."),
    p("Public R2 endpoints can serve known objects without providing a directory listing. For a controlled review, use a harmless object you own and record the route, whether credentials were present and the response. A 403 at the root tells you about that request alone. A successful read of the test object is evidence about that object through that route.", "Endpoint R2 công khai có thể phục vụ đối tượng đã biết mà không đưa danh sách thư mục. Khi rà có kiểm soát, bạn dùng đối tượng thử vô hại của mình và ghi đường đi, tình trạng xác thực cùng phản hồi. Mã 403 ở gốc chỉ cho biết kết quả yêu cầu ấy. Đọc thành công đối tượng thử là bằng chứng về chính đối tượng qua đường đó."),
    h("Find your own buckets from the inside", "Tìm bucket của mình từ bên trong"),
    p("Start with the provider’s inventory in every account you manage. On AWS, review permissions, ownership, public access settings and policy status. A public policy indicator covers the policy, so a negative result cannot rule out individual object ACLs. IAM Access Analyzer for S3 helps identify supported external access paths, and configuration monitoring can alert on changes between reviews.", "Bạn bắt đầu từ danh sách của nhà cung cấp trong từng tài khoản mình quản lý. Trên AWS, bạn rà quyền, quyền sở hữu, cài đặt công khai và trạng thái chính sách. Chỉ báo chính sách công khai xét phần chính sách nên kết quả âm tính chưa loại trừ ACL từng đối tượng. IAM Access Analyzer for S3 hỗ trợ nhận diện đường truy cập ngoài được hỗ trợ, còn giám sát cấu hình có thể báo thay đổi giữa hai lần rà."),
    p("The review should also cover objects created before the current team took over. Suppose the latest upload is private but an older copy of the same document sits in a public media bucket. Changing the new object’s policy leaves the old link working. Ask the application owner which copies exist, including exports and cached responses, and verify the route that appeared in the original report. If the cache still serves a private object, arrange invalidation and check the response again.", "Đợt rà cũng cần bao phủ đối tượng được tạo trước khi đội hiện tại tiếp quản. Giả sử bản mới tải lên là riêng tư nhưng bản cũ của cùng tài liệu nằm ở bucket ảnh công khai. Đổi chính sách đối tượng mới vẫn để đường dẫn cũ hoạt động. Bạn hỏi người phụ trách ứng dụng về các bản sao, gồm bản xuất và phản hồi lưu đệm, rồi xác minh đường xuất hiện trong báo cáo ban đầu. Nếu bộ đệm còn phục vụ đối tượng riêng tư, bạn bố trí xoá bản lưu và kiểm tra lại phản hồi."),
    p("For R2, compare each enabled route with a short list of buckets approved for public use. Keep illustrations separate from submissions and backups. If a private upload fails, check the application’s write grant on the intended object prefix. Opening the bucket to everyone would change the exposure of existing files to solve a problem with one caller.", "Với R2, bạn so từng đường đang bật với danh sách ngắn các bucket được duyệt công khai. Bạn tách hình minh hoạ khỏi bài nộp và bản sao lưu. Nếu tải lên riêng tư thất bại, bạn kiểm quyền ghi của ứng dụng trên tiền tố dự kiến. Mở bucket cho mọi người sẽ làm thay đổi mức lộ của các tệp hiện có chỉ để giải quyết lỗi của một bên gọi."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run inventory.js with Node. The public field describes approved intent, while read describes an observed anonymous test. Mark which rows prove exposure and which require further investigation.", "Chạy inventory.js bằng Node. Trường public mô tả chủ ý đã duyệt, còn read là quan sát từ phép thử ẩn danh. Bạn đánh dấu dòng nào chứng minh lộ và dòng nào cần điều tra thêm."],
    ["Add a private bucket with a successful listing but a denied object read. Extend the report to distinguish that finding from anonymous content access.", "Thêm bucket riêng tư liệt kê thành công nhưng đọc đối tượng bị từ chối. Bạn mở rộng báo cáo để phân biệt phát hiện này với truy cập nội dung ẩn danh."],
    ["Draw every route for the image bucket and remove the unused development URL from the inventory. Decide which evidence you need before marking the submission issue resolved.", "Vẽ từng đường vào bucket ảnh rồi bỏ URL phát triển không dùng khỏi danh sách. Bạn xác định cần bằng chứng gì trước khi đánh dấu lỗi bài nộp đã xử lý."],
  ],
  giai: [
    chay(`const inventory = JSON.parse(
  '[' +
  '  {' +
  '    "name": "submissions",' +
  '    "public": false,' +
  '    "list": false,' +
  '    "read": true' +
  '  },' +
  '  {' +
  '    "name": "images",' +
  '    "public": true,' +
  '    "devUrl": true,' +
  '    "domain": true' +
  '  },' +
  '  {' +
  '    "name": "backups",' +
  '    "public": false,' +
  '    "policyPublic": false,' +
  '    "aclEnabled": true' +
  '  },' +
  '  {' +
  '    "name": "drafts",' +
  '    "public": false,' +
  '    "workerPublic": true' +
  '  }' +
  ']'
);
for (const bucket of inventory) {
  const review = [];
  if (!bucket.public && bucket.read) review.push("anonymous read");
  if (!bucket.public && bucket.workerPublic) review.push("Worker route");
  if (bucket.devUrl) review.push("development URL");
  if (bucket.aclEnabled) review.push("inspect ACLs");
  if (review.length) console.log(bucket.name, review.join(", "));
}`, "submissions anonymous read\nimages development URL\nbackups inspect ACLs\ndrafts Worker route"),
    p("The submissions test confirms an anonymous read even though listing failed. The development URL needs a purpose review, and enabled ACLs call for inspection. A public Worker route deserves a check of its authorisation logic. After a fix, verify that a known private object is denied anonymously and still available to its authorised reader.", "Phép thử bài nộp xác nhận lượt đọc ẩn danh dù liệt kê thất bại. URL phát triển cần rà mục đích và ACL đang bật cần kiểm tra. Đường Worker công khai cần xem logic cấp quyền. Sau khi sửa, bạn xác minh đối tượng riêng đã biết bị từ chối khi đọc ẩn danh và người đọc hợp lệ vẫn lấy được."),
  ],
  tuKiem: [
    [["Who belongs to AuthenticatedUsers?", "Ai thuộc AuthenticatedUsers?"], ["The group reaches authenticated AWS accounts beyond your own. It is too broad for an internal staff grant.", "Nhóm này bao gồm tài khoản AWS đã xác thực ngoài tổ chức của bạn. Nó quá rộng để cấp quyền nội bộ."]],
    [["Does denying listing protect the content?", "Chặn liệt kê có bảo vệ nội dung không?"], ["A separate read grant can still expose the file. Test the known object and its access route.", "Quyền đọc riêng vẫn có thể làm lộ tệp. Bạn kiểm đối tượng đã biết và đường truy cập."]],
    [["Why inspect old ACLs?", "Vì sao kiểm ACL cũ?"], ["Blocking new public grants leaves existing labels in place. Ignoring public ACLs or disabling ACLs changes how those grants are treated.", "Chặn quyền công khai mới vẫn để lại nhãn cũ. Bỏ qua ACL công khai hoặc tắt ACL làm thay đổi cách xử lý quyền ấy."]],
    [["What does a private policy status miss?", "Trạng thái chính sách riêng tư bỏ sót gì?"], ["It can miss object ACLs and application routes. Review the effective access path as well as the policy.", "Nó có thể bỏ sót ACL đối tượng và đường qua ứng dụng. Bạn rà đường truy cập thực tế cùng chính sách."]],
  ],
  phongVan: [
    [["How would you publish course images?", "Bạn công bố ảnh khoá học thế nào?"], ["“I’d separate images from submissions. On AWS I’d use a private S3 origin behind CloudFront with OAC, and on R2 I’d review the custom domain and disable unused development access.”", "“Em tách ảnh khỏi bài nộp. Trên AWS em dùng kho gốc S3 riêng sau CloudFront với OAC, còn trên R2 em rà tên miền riêng rồi tắt đường phát triển không dùng.”"]],
    [["Where do you start an exposure review?", "Bạn bắt đầu rà lộ dữ liệu từ đâu?"], ["“I’d inventory the accounts we control and compare each route with approved use. Then I’d verify the result with harmless objects and keep evidence of both allowed and denied access.”", "“Em kiểm kê tài khoản mình quản lý rồi so từng đường với mục đích đã duyệt. Sau đó em xác minh bằng đối tượng vô hại và giữ bằng chứng cho cả truy cập được phép lẫn bị chặn.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-3-2-url-ky", "3.2 — Presigned URLs done right", "3.2 — URL ký trước làm cho đúng"),
  lien: [
    link("cloud-aws", "aws-2-3-quyen", "S3 permissions", "Quyền S3"),
    link("cloud-aws", "aws-2-6-lo-bucket", "Bucket exposure", "Lộ bucket"),
  ],
});
