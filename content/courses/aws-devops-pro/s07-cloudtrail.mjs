import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Monday the LabFlow team finds that the staging bucket for document images has disappeared. Three developers, two operators and a release pipeline could all have made the change. Before asking anyone to reconstruct the weekend from memory, you can look for the request itself. This lesson shows how to find it, preserve the evidence and decide which other actions need recording.", "Sáng thứ hai, đội LabFlow phát hiện bucket ảnh tài liệu của staging đã biến mất. Ba lập trình viên, hai người vận hành và một đường ống phát hành đều có thể đã thực hiện thay đổi. Trước khi nhờ mọi người nhớ lại cuối tuần, bạn có thể tìm chính yêu cầu ấy. Bài này chỉ cách tìm, giữ bằng chứng và chọn những hành động khác cần ghi."],
  noiDung: [
    h("Three records of the same morning",
      "Ba hồ sơ của cùng buổi sáng"),
    p("A console click, a command and a call from an application can all result in an AWS API request. AWS CloudTrail records supported activity as events. In a JSON record, look for the action, time, calling identity, source address and request parameters. A denied request can leave evidence too, so check the error field before concluding that a change succeeded.",
      "Một lần bấm trên console, một lệnh và lời gọi từ ứng dụng đều có thể dẫn tới yêu cầu API AWS. AWS CloudTrail ghi hoạt động được hỗ trợ thành sự kiện. Trong bản ghi JSON, bạn tìm hành động, thời điểm, danh tính gọi, địa chỉ nguồn và tham số. Yêu cầu bị từ chối cũng có thể để lại dấu vết, nên kiểm trường lỗi trước khi kết luận thay đổi thành công."),
    p("CloudWatch can show when the image service began returning errors. AWS Config can show how recorded resource settings changed. CloudTrail helps identify the request that produced a change. Start with the error graph to narrow the time window, then use the audit record to find the actor and the configuration history to check the effect.",
      "CloudWatch có thể cho biết lúc dịch vụ ảnh bắt đầu trả lỗi. AWS Config cho thấy cấu hình tài nguyên được ghi đã đổi thế nào. CloudTrail giúp tìm yêu cầu dẫn tới thay đổi. Bạn bắt đầu từ đồ thị lỗi để thu hẹp thời gian, rồi dùng hồ sơ kiểm toán tìm bên gọi và lịch sử cấu hình để kiểm tác động."),
    p("Where would you look first on Monday? Open Event history in the staging account and the Region where the bucket lived. CloudTrail lets you search the last 90 days of management events there at no charge. The organization’s management account cannot see a member’s events in its own history. To follow object reads or keep records longer, set up a trail that delivers selected events to S3 before the incident.",
      "Sáng thứ hai bạn tìm ở đâu trước? Bạn mở Event history trong tài khoản staging, chọn vùng từng chứa bucket. CloudTrail cho tra miễn phí sự kiện quản trị trong 90 ngày gần nhất ở đó. Tài khoản quản lý tổ chức không thấy sự kiện của thành viên trong lịch sử riêng của mình. Muốn theo dõi lượt đọc đối tượng hoặc giữ hồ sơ lâu hơn, đội cần tạo trail giao sự kiện đã chọn về S3 từ trước sự cố."),
    h("Where the branches send their tapes",
      "Các chi nhánh gửi băng ghi hình về đâu?"),
    p("Imagine a chain of shops sending camera recordings to a central security office. An organization trail applies across the accounts in AWS Organizations, including new members. The management account or an authorized delegated administrator manages it. Member accounts can see the organization trail but cannot independently change it or stop its logging.",
      "Bạn hình dung chuỗi cửa hàng gửi băng camera về phòng bảo vệ chung. Trail toàn tổ chức (organization trail) áp dụng trên các tài khoản trong AWS Organizations, kể cả thành viên mới. Tài khoản quản lý hoặc quản trị viên được uỷ quyền quản lý trail. Tài khoản thành viên thấy trail tổ chức nhưng không thể tự đổi hay dừng ghi."),
    soDo(" A[Staging account] --> C[Organization trail]\n  B[Production account] --> C\n  C --> D[Log archive]\n  D --> E[Auditor]",
      "A[Tài khoản staging] --> C[Trail tổ chức]\n  B[Tài khoản sản xuất] --> C\n  C --> D[Kho nhật ký]\n  D --> E[Kiểm toán viên]"),
    p("Choose multi-Region coverage and verify delivery from each intended account and Region. A separate archive account keeps application administrators away from the evidence. Its bucket policy must allow CloudTrail to write under the organization prefix. If you use a customer managed KMS key, check the service’s encryption permissions and the auditor’s ability to decrypt.",
      "Đội chọn phạm vi đa vùng rồi kiểm việc giao từ từng tài khoản và vùng dự kiến. Tài khoản lưu trữ riêng giữ bằng chứng ngoài tầm quản trị viên ứng dụng. Chính sách bucket cần cho CloudTrail ghi dưới tiền tố tổ chức. Nếu dùng khoá KMS tự quản, đội kiểm quyền mã hoá của dịch vụ và quyền giải mã của kiểm toán viên."),
    p("Before enabling collection, count the copies as well as the events. On 31 December 2026 in us-east-1, the first copy of management events was free, additional copies cost USD 2 per 100,000 events and data events cost USD 0.10 per 100,000. If LabFlow keeps a local trail alongside the organization trail, it can pay for a second copy of the same activity. Budget separately for storage, keys and queries. For a trial, remove the test trail and its temporary storage under the retention policy.",
      "Trước khi bật thu thập, bạn đếm cả số bản sao lẫn số sự kiện. Ngày 31/12/2026 tại us-east-1, bản sao đầu của sự kiện quản trị miễn phí, bản sao thêm giá 2 USD mỗi 100.000 sự kiện, còn sự kiện dữ liệu giá 0,10 USD mỗi 100.000 lượt. Nếu LabFlow giữ trail riêng cạnh trail tổ chức, đội có thể phải trả tiền bản sao thứ hai của cùng hoạt động. Đội tính riêng tiền lưu trữ, khoá và truy vấn. Khi thử xong, đội dọn trail thử cùng kho tạm theo chính sách lưu giữ."),
    h("Two warehouse ledgers",
      "Hai sổ của nhà kho"),
    p("A management event records an operation on the infrastructure, such as creating a bucket, changing a role or starting a machine. A data event concerns the contents or use of a resource, such as reading an object or invoking a function. Insights events can highlight unusual activity compared with a baseline. Decide which question each record must answer.",
      "Sự kiện quản trị (management event) ghi thao tác trên hạ tầng như tạo bucket, đổi role hay bật máy. Sự kiện dữ liệu (data event) liên quan đến nội dung hoặc cách dùng tài nguyên như đọc đối tượng hay gọi hàm. Sự kiện Insights có thể chỉ ra hoạt động bất thường so với mức nền. Đội xác định câu hỏi cần mỗi loại bản ghi trả lời."),
    loi("The team enables object logging for every bucket because it expects the same volume as bucket administration. A weekend of image downloads produces millions of records. Measure traffic first and use an advanced event selector to limit collection to the resources that need it.",
      "Đội bật ghi đối tượng cho mọi bucket vì nghĩ số lượt tương tự quản trị bucket. Một cuối tuần tải ảnh sinh ra hàng triệu bản ghi. Đội đo lưu lượng trước rồi dùng bộ chọn sự kiện nâng cao (advanced event selector) để giới hạn vào tài nguyên cần theo dõi."),
    p("This selector is for reading only, untested on AWS. It describes one data collection rule. Preserve the separate management selector when updating a trail so the team can still investigate the disappearance of a bucket.",
      "Bộ chọn này để đọc hiểu, chưa chạy trên AWS. Nó mô tả một luật thu thập dữ liệu. Khi cập nhật trail, đội giữ bộ chọn quản trị riêng để vẫn điều tra được vụ mất bucket."),
    mau("json", `{
  "Name": "Customer document writes",
  "FieldSelectors": [
    {"Field": "eventCategory", "Equals": ["Data"]},
    {"Field": "resources.type", "Equals": ["AWS::S3::Object"]},
    {"Field": "resources.ARN", "StartsWith": ["arn:aws:s3:::labflow-documents/"]},
    {"Field": "readOnly", "Equals": ["false"]}
  ]
}`),
    p("The name says why we’re collecting these records. Under FieldSelectors, eventCategory narrows the search to data activity and resources.type picks S3 objects. The slash at the end of the ARN prefix keeps the scope inside labflow-documents. The final readOnly condition keeps writes. If the auditor asks who downloaded a document, remove that last condition so reads are recorded too.",
      "Tên luật cho biết vì sao đội thu thập các bản ghi này. Trong FieldSelectors, eventCategory giới hạn ở hoạt động dữ liệu, còn resources.type chọn đối tượng S3. Dấu gạch chéo cuối tiền tố ARN giới hạn phạm vi trong labflow-documents. Điều kiện readOnly cuối giữ thao tác ghi. Nếu kiểm toán viên hỏi ai đã tải tài liệu, bạn bỏ điều kiện cuối để ghi cả lượt đọc."),
    h("How to check the seal",
      "Cách kiểm niêm phong"),
    p("With log file validation enabled, CloudTrail delivers signed digest files. A digest lists hashes of delivered log files and links to the preceding digest. A hash is a fingerprint of the file’s contents. The validation tool checks signatures and compares the recorded fingerprints with the files it finds.",
      "Khi bật kiểm toàn vẹn tệp nhật ký, CloudTrail giao tệp tóm tắt (digest) có chữ ký. Digest liệt kê mã băm của các tệp đã giao và liên kết với digest trước. Mã băm là dấu vân tay của nội dung tệp. Công cụ kiểm tra chữ ký rồi so dấu vân tay đã ghi với các tệp tìm thấy."),
    p("To check the organization trail, run <code>aws cloudtrail validate-logs</code> separately for each member account. The command always needs <code>--trail-arn</code> and <code>--start-time</code>, and this trail also requires <code>--account-id</code>. Save the result with the interval you checked. Enabling validation today cannot supply yesterday’s missing digests. To protect files from deletion, consider S3 Object Lock with a reviewed retention period.",
      "Để kiểm trail tổ chức, bạn chạy <code>aws cloudtrail validate-logs</code> riêng cho từng tài khoản thành viên. Lệnh luôn cần <code>--trail-arn</code> và <code>--start-time</code>, còn trail này bắt buộc thêm <code>--account-id</code>. Bạn lưu kết quả cùng khoảng thời gian đã kiểm. Bật kiểm hôm nay không tạo được digest thiếu hôm qua. Để bảo vệ tệp khỏi bị xoá, đội cân nhắc S3 Object Lock với thời hạn lưu đã duyệt."),
    h("Who deleted the bucket?",
      "Ai xoá bucket?"),
    p("CloudTrail Lake closed to new customers on 31 May 2026. Existing customers can continue querying their event data stores, but the service receives only critical bug and security fixes. An account-level store won’t pick up new organization members. AWS recommends moving to Amazon CloudWatch. Trails, Insights and aggregated events are unaffected.",
      "CloudTrail Lake ngừng nhận khách mới từ 31/05/2026. Khách cũ vẫn truy vấn kho sự kiện được, nhưng dịch vụ chỉ còn nhận bản vá lỗi nặng và bảo mật. Kho cấp tài khoản không tự nhận thành viên mới của tổ chức. AWS khuyên chuyển sang Amazon CloudWatch. Trail, Insights và sự kiện tổng hợp (aggregated events) vẫn hoạt động như trước."),
    p("LabFlow already has the logs in S3, so the team can query them with Athena. First create a table over the log files. In the AWS example schema, eventtime and requestparameters are strings. Use UTC timestamps such as <code>2026-12-28T00:00:00Z</code> for the bounds below. This query is for reading only, untested on AWS.",
      "LabFlow đã có nhật ký trong S3 nên đội có thể dùng Athena để truy vấn. Trước hết bạn tạo bảng trên các tệp nhật ký. Trong lược đồ mẫu của AWS, eventtime và requestparameters là chuỗi. Bạn điền mốc UTC như <code>2026-12-28T00:00:00Z</code> vào hai chỗ giữ bên dưới. Truy vấn để đọc hiểu, chưa chạy trên AWS."),
    mau("sql", `SELECT eventtime, useridentity.arn, sourceipaddress, useragent, requestparameters
FROM cloudtrail_logs
WHERE eventname = 'DeleteBucket'
  AND eventsource = 's3.amazonaws.com'
  AND eventtime >= '<START_UTC>'
  AND eventtime < '<END_UTC>'
  AND errorcode IS NULL`),
    p("SELECT asks for the time, caller ARN, source address, client and request parameters. FROM names the table. The next two lines pick S3 bucket deletions, then the time bounds include the start and exclude the end. The last line excludes failed calls. If the table has partitions, add conditions on their columns too. Filtering eventtime alone won’t reduce the volume scanned.",
      "SELECT lấy thời điểm, ARN bên gọi, địa chỉ nguồn, công cụ và tham số yêu cầu. FROM nêu tên bảng. Hai dòng tiếp chọn thao tác xoá bucket S3, rồi khoảng thời gian lấy cả mốc đầu và bỏ mốc cuối. Dòng cuối loại lượt thất bại. Nếu bảng có phân vùng, bạn thêm điều kiện trên cột phân vùng vì chỉ lọc eventtime không giảm lượng dữ liệu quét."),
    p("Which row names staging? Look inside requestparameters, then compare the caller’s session and time with the pipeline history. If you find deploy-ci-role, you have a lead for the investigation. Look up the execution that used the role before attributing the change to a particular developer.",
      "Dòng nào nêu staging? Bạn xem trong requestparameters rồi so phiên và thời điểm gọi với lịch sử đường ống. Nếu thấy deploy-ci-role, bạn đã có đầu mối điều tra. Bạn tìm lượt chạy đã dùng role ấy trước khi quy thay đổi cho một lập trình viên cụ thể."),
    p("Suppose the pipeline has a cleanup step for temporary buckets. The log shows which bucket the request named, while the pipeline definition explains how the name was chosen. Compare the intended environment with the actual parameters. Limit the cleanup role to the disposable resources it owns and make the team review changes to that scope.",
      "Giả sử đường ống có bước dọn bucket tạm. Nhật ký cho biết yêu cầu nêu bucket nào, còn định nghĩa đường ống giải thích cách chọn tên. Bạn so môi trường dự kiến với tham số thực tế. Đội giới hạn role dọn dẹp vào tài nguyên tạm thuộc nó và duyệt thay đổi phạm vi ấy."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Run the Node example against four fictional events. Find the successful deletion and explain why the other three rows are excluded.", "Chạy ví dụ Node với bốn sự kiện giả. Tìm lượt xoá thành công và giải thích vì sao loại ba dòng còn lại."],
    ["Sketch the archive policy boundary and change the selector to cover reads. Explain which evidence could support an investigation into an unexpected download.", "Vẽ ranh giới quyền của kho lưu trữ và đổi bộ chọn để bao gồm lượt đọc. Giải thích bằng chứng nào giúp điều tra lượt tải bất thường."],
  ],
  giai: [
    chay(`const events = [
  ["01:58", "DeleteBucket", "staging", "developer", "AccessDenied"],
  ["02:01", "DeleteBucket", "test", "cleanup"],
  ["02:02", "DeleteObject", "staging", "worker"],
  ["02:03", "DeleteBucket", "staging", "deploy-ci-role"]
];
for (const [time, name, bucket, role, error] of events) {
  if (name === "DeleteBucket" && bucket === "staging" && !error) {
    console.log(time, role, name, bucket);
  }
}`, `02:03 deploy-ci-role DeleteBucket staging`),
    p("The staging deletion came from the deployment role in the sample. The denied call, the different bucket and the object deletion answer other questions. Remove the readOnly condition and retain the object prefix. Allow delivery to the archive and give auditors read access while keeping application roles away from log deletion.",
      "Trong mẫu, role triển khai đã xoá bucket staging. Lượt bị từ chối, bucket khác và thao tác xoá đối tượng trả lời các câu hỏi khác. Bạn bỏ điều kiện readOnly và giữ tiền tố đối tượng. Cho phép giao nhật ký tới kho, cấp quyền đọc cho kiểm toán viên và ngăn role ứng dụng xoá nhật ký."),
  ],
  tuKiem: [
    [["Can a bucket deletion be found with only object events?", "Chỉ ghi sự kiện đối tượng có tìm được lượt xoá bucket không?"],
      ["DeleteBucket is a management operation. The object selector covers changes to the contents instead.", "DeleteBucket là thao tác quản trị. Bộ chọn đối tượng theo dõi thay đổi nội dung bên trong."]],
    [["Why record reads for sensitive documents?", "Sao ghi lượt đọc tài liệu nhạy cảm?"],
      ["A download can leave the configuration unchanged. Object read events can provide evidence that management history misses.", "Tải xuống có thể giữ nguyên cấu hình. Sự kiện đọc đối tượng cho bằng chứng lịch sử quản trị bỏ sót."]],
    [["Can a digest prevent deletion?", "Digest chặn xoá được không?"],
      ["It supports integrity checks. Retention controls and restricted access protect the files themselves.", "Digest hỗ trợ kiểm toàn vẹn. Kiểm soát lưu giữ và giới hạn quyền bảo vệ chính tệp."]],
    [["Would an event rule prevent the original request?", "Luật sự kiện chặn được yêu cầu ban đầu không?"],
      ["A reaction through EventBridge follows the activity. Use authorization controls to prevent an unsafe request in the first place.", "Phản ứng qua EventBridge diễn ra sau hoạt động. Đội dùng kiểm soát quyền để chặn yêu cầu nguy hiểm ngay từ đầu."]],
  ],
  phongVan: [
    [["How do you know a developer deleted the bucket?", "Em biết lập trình viên xoá bucket bằng cách nào?"],
      ["“I’d first check whether the request succeeded and who assumed the role. If it was a pipeline session, I’d correlate the execution history with the audit record before naming anyone.”", "“Em kiểm yêu cầu thành công chưa và ai nhận role. Nếu đó là phiên đường ống, em đối chiếu lịch sử chạy với hồ sơ kiểm toán trước khi nêu tên ai.”"]],
    [["How do you cover newly opened accounts?", "Em bao phủ tài khoản mới thế nào?"],
      ["“I’d use an organization trail and verify delivery into a separate archive. I’d also monitor gaps, since a visible trail alone tells me little about the files arriving.”", "“Em dùng trail tổ chức và kiểm việc giao vào kho riêng. Em còn theo dõi khoảng trống vì chỉ thấy trail thì chưa biết tệp có tới không.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-2-aws-config", "Reconstruct the configuration change", "Dựng lại thay đổi cấu hình"),
  lien: [
    link("cloud-aws", "aws-2-1-s3", "Cloud AWS · S3", "Cloud AWS · S3"),
    link("incident-response", "ir-14-4-postmortem-cuoi", "Incident response · Postmortem", "Ứng phó sự cố · Tổng kết"),
  ],
});
