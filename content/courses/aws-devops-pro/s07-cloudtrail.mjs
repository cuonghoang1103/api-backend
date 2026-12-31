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
    p("Event history is a convenient starting point for recent management activity in a particular Region. It has a limited lookback and omits data events. If the team needs evidence across accounts and over longer periods, arrange collection before the incident. A trail is a configuration that delivers selected events to a destination such as S3.",
      "Lịch sử sự kiện (Event history) là điểm bắt đầu thuận tiện để xem hoạt động quản trị gần đây trong một vùng. Nó có khoảng tra cứu hữu hạn và bỏ qua sự kiện dữ liệu. Muốn có bằng chứng qua nhiều tài khoản và lâu hơn, đội cần thu thập từ trước sự cố. Trail là cấu hình giao các sự kiện đã chọn tới nơi nhận như S3."),
    h("Where the branches send their tapes",
      "Các chi nhánh gửi băng ghi hình về đâu?"),
    p("Imagine a chain of shops sending camera recordings to a central security office. An organization trail applies across the accounts in AWS Organizations, including new members. The management account or an authorized delegated administrator manages it. Member accounts can see the organization trail but cannot independently change it or stop its logging.",
      "Bạn hình dung chuỗi cửa hàng gửi băng camera về phòng bảo vệ chung. Trail toàn tổ chức (organization trail) áp dụng trên các tài khoản trong AWS Organizations, kể cả thành viên mới. Tài khoản quản lý hoặc quản trị viên được uỷ quyền quản lý trail. Tài khoản thành viên thấy trail tổ chức nhưng không thể tự đổi hay dừng ghi."),
    soDo(" A[Staging account] --> C[Organization trail]\n  B[Production account] --> C\n  C --> D[Log archive]\n  D --> E[Auditor]",
      "A[Tài khoản staging] --> C[Trail tổ chức]\n  B[Tài khoản sản xuất] --> C\n  C --> D[Kho nhật ký]\n  D --> E[Kiểm toán viên]"),
    p("Choose multi-Region coverage and verify delivery from each intended account and Region. A separate archive account keeps application administrators away from the evidence. Its bucket policy must allow CloudTrail to write under the organization prefix. If you use a customer managed KMS key, check the service’s encryption permissions and the auditor’s ability to decrypt.",
      "Đội chọn phạm vi đa vùng rồi kiểm việc giao từ từng tài khoản và vùng dự kiến. Tài khoản lưu trữ riêng giữ bằng chứng ngoài tầm quản trị viên ứng dụng. Chính sách bucket cần cho CloudTrail ghi dưới tiền tố tổ chức. Nếu dùng khoá KMS tự quản, đội kiểm quyền mã hoá của dịch vụ và quyền giải mã của kiểm toán viên."),
    p("Before enabling collection, estimate event volume, storage, key usage and query costs. Check the price for extra copies of management events and for data events. For a temporary trial, stop and remove only the test trail and clean up its test storage under the retention policy. Keep the organization’s evidence intact.",
      "Trước khi bật thu thập, đội ước tính số sự kiện, lưu trữ, dùng khoá và chi phí truy vấn. Bạn kiểm giá bản sao thêm của sự kiện quản trị và giá sự kiện dữ liệu. Với lượt thử tạm thời, đội chỉ dừng và xoá trail thử rồi dọn kho thử theo chính sách lưu giữ. Bằng chứng của tổ chức cần được bảo toàn."),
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
    p("Name explains the purpose. The first field selects data events and the second selects S3 objects. The prefix ends with a slash to identify objects inside the intended bucket. The last condition keeps write operations. Remove that condition when the investigation must cover reads as well, especially for sensitive records.",
      "Name giải thích mục đích. Trường đầu chọn sự kiện dữ liệu và trường thứ hai chọn đối tượng S3. Tiền tố kết thúc bằng dấu gạch chéo để nhận diện đối tượng trong bucket cần theo dõi. Điều kiện cuối giữ thao tác ghi. Đội bỏ điều kiện ấy nếu cần điều tra cả lượt đọc, nhất là với hồ sơ nhạy cảm."),
    h("How to check the seal",
      "Cách kiểm niêm phong"),
    p("With log file validation enabled, CloudTrail delivers signed digest files. A digest lists hashes of delivered log files and links to the preceding digest. A hash is a fingerprint of the file’s contents. The validation tool checks signatures and compares the recorded fingerprints with the files it finds.",
      "Khi bật kiểm toàn vẹn tệp nhật ký, CloudTrail giao tệp tóm tắt (digest) có chữ ký. Digest liệt kê mã băm của các tệp đã giao và liên kết với digest trước. Mã băm là dấu vân tay của nội dung tệp. Công cụ kiểm tra chữ ký rồi so dấu vân tay đã ghi với các tệp tìm thấy."),
    p("For a real investigation, record the trail identifier and the interval passed to validate-logs. Keep the result alongside the evidence. A missing file within the validated chain warrants investigation. Enabling validation today cannot produce yesterday’s missing digests, and validation alone cannot stop deletion. Consider S3 Object Lock with a carefully reviewed retention period.",
      "Khi điều tra thật, đội ghi mã trail và khoảng thời gian truyền cho validate-logs. Đội giữ kết quả cạnh bằng chứng. Tệp thiếu trong chuỗi đã kiểm cần được điều tra. Bật kiểm hôm nay không tạo được digest thiếu hôm qua và riêng việc kiểm không chặn xoá. Đội cân nhắc S3 Object Lock với thời hạn lưu đã duyệt kỹ."),
    h("Who deleted the bucket?",
      "Ai xoá bucket?"),
    p("For older logs in S3, Athena can query a table over the files. Limit the time range and use partitions to reduce scanning. CloudTrail Lake provides managed SQL queries over an event data store. Check the current availability notice before relying on it for a new account. A new team can design around S3 and Athena or evaluate CloudWatch for its search needs.",
      "Với nhật ký cũ trong S3, Athena có thể truy vấn bảng trên các tệp. Đội giới hạn thời gian và dùng phân vùng để giảm lượng quét. CloudTrail Lake cung cấp truy vấn SQL được quản lý trên kho sự kiện. Bạn kiểm thông báo về khả năng sử dụng trước khi chọn dịch vụ cho tài khoản mới. Đội mới có thể thiết kế quanh S3 và Athena hoặc đánh giá CloudWatch cho nhu cầu tìm kiếm."),
    p("For a Lake event data store, select eventTime, userIdentity, sourceIPAddress, userAgent and requestParameters. Filter for DeleteBucket, the staging name and a narrow interval around two in the morning. The role identifies a session. Match its time and session name to the pipeline run before attributing the action to an individual.",
      "Với kho sự kiện (event data store) của Lake, bạn chọn eventTime, userIdentity, sourceIPAddress, userAgent và requestParameters. Lọc DeleteBucket, tên staging và khoảng hẹp quanh hai giờ sáng. Role nhận diện một phiên. Bạn đối chiếu thời gian và tên phiên với lượt chạy đường ống trước khi quy hành động cho cá nhân."),
    p("This SQL skeleton is for reading only, untested on AWS. Replace the store identifier and time bounds with values from your investigation. Inspect the bucket name in requestParameters in the returned rows. The query uses a half-open interval so adjacent searches don’t count a boundary event twice.",
      "Khung SQL sau để đọc hiểu, chưa chạy trên AWS. Bạn thay mã kho và hai mốc thời gian bằng giá trị của cuộc điều tra. Bạn kiểm tên bucket trong requestParameters ở các dòng trả về. Truy vấn lấy cả mốc đầu và bỏ mốc cuối để hai khoảng liền nhau không đếm trùng sự kiện ở ranh giới."),
    mau("sql", `SELECT eventTime, userIdentity, sourceIPAddress, userAgent, requestParameters
FROM <EVENT_DATA_STORE_ID>
WHERE eventName = 'DeleteBucket'
  AND eventSource = 's3.amazonaws.com'
  AND eventTime >= '<START_UTC>'
  AND eventTime < '<END_UTC>'
  AND errorCode IS NULL`),
    p("Suppose the pipeline has a cleanup step for temporary buckets. The log shows which bucket the request named, while the pipeline definition explains how the name was chosen. Compare the intended environment with the actual parameters. Limit the cleanup role to the disposable resources it owns and make the team review changes to that scope.",
      "Giả sử đường ống có bước dọn bucket tạm. Nhật ký cho biết yêu cầu nêu bucket nào, còn định nghĩa đường ống giải thích cách chọn tên. Bạn so môi trường dự kiến với tham số thực tế. Đội giới hạn role dọn dẹp vào tài nguyên tạm thuộc nó và duyệt thay đổi phạm vi ấy."),
    p("The Capital One incident gives the team a second question to ask. If a role can read many buckets, how would an auditor distinguish a routine listing from an unusual download? Compare object reads with the role’s expected workload and investigate changes to logging alongside any gaps in the evidence.",
      "Sự cố Capital One gợi cho đội câu hỏi thứ hai. Nếu role đọc được nhiều bucket, kiểm toán viên phân biệt lượt liệt kê thường ngày với tải bất thường thế nào? Bạn so lượt đọc đối tượng với công việc dự kiến của role và điều tra thay đổi chế độ ghi cùng các khoảng trống bằng chứng."),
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
