import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export default bai({
  lead: ["A learning platform has accumulated a hundred terabytes of videos, images and logs. For two years every file has gone into S3 Standard. Almost nobody opens last year’s recordings, yet the company still pays to keep them near at hand. The bill for video delivery is even larger. You’ll design a lifecycle for LabFlow and calculate when moving files to cheaper storage actually saves money.",
    "Nền tảng học trực tuyến có một trăm terabyte video, ảnh và nhật ký. Suốt hai năm, mọi tệp đều vào S3 Standard. Hầu như chẳng ai mở bản ghi năm ngoái nhưng công ty vẫn trả tiền để giữ chúng sẵn sàng. Tiền phát video còn lớn hơn. Bạn sẽ thiết kế vòng đời cho LabFlow rồi tính khi nào chuyển lớp thực sự tiết kiệm."],
  noiDung: [
    h("Where would you put the paperwork?",
      "Bạn cất giấy tờ ở đâu?"),
    p("An object store keeps each file under a key with associated metadata. Picture S3 Standard as your desk. Everything is close at hand, but space is expensive. Standard Infrequent Access (Standard-IA) is the filing cabinet at the far end of the room. You save on space and pay for retrieval. The deepest archives are like sealed boxes in a warehouse outside town.",
      "Kho đối tượng lưu từng tệp theo khoá kèm siêu dữ liệu. S3 Standard giống mặt bàn, lấy gì cũng tiện nhưng chỗ đắt. Standard Infrequent Access (Standard-IA) giống tủ hồ sơ cuối phòng, tiết kiệm chỗ nhưng lấy ra thì tốn công. Kho lạnh sâu giống những thùng niêm phong ở ngoại thành."),
    p("Before moving anything, estimate charges for storage duration, retrieval, transitions and early deletion. Check the minimum billable size and the time a user can wait. Durability describes the chance of keeping the data intact. Availability describes whether you can access it when needed. Even a durable archive may take hours to restore.",
      "Trước khi chuyển tệp, đội cần tính phí theo thời gian lưu, truy xuất, chuyển lớp và xoá sớm. Bạn xem kích thước tối thiểu tính phí và thời gian người dùng có thể đợi. Độ bền (durability) nói về khả năng giữ dữ liệu nguyên vẹn. Tính sẵn sàng (availability) nói về khả năng truy cập lúc cần. Kho bền vẫn có thể mất hàng giờ để khôi phục."),
    p("Keep active course material in Standard. Standard-IA fits infrequent reads that still need immediate access. One Zone-IA keeps data in a single availability zone, so use it only for suitable replaceable assets such as thumbnails. The only copy of an invoice deserves a different design.",
      "Tài liệu đang học để ở Standard. Standard-IA hợp tệp ít mở nhưng vẫn cần lấy ngay. One Zone-IA giữ dữ liệu trong một vùng khả dụng nên chỉ dùng cho tài sản phù hợp có thể dựng lại như ảnh thu nhỏ. Hoá đơn gốc duy nhất cần cách bảo vệ khác."),
    p("Among the Glacier classes, Instant Retrieval serves immediate reads. Flexible Retrieval and Deep Archive require a restore before reading. Ask the auditor how soon a five-year-old invoice must be available. If the answer is ten minutes, the cheapest archive may fail the requirement even when the file is perfectly safe.",
      "Trong nhóm Glacier, Instant Retrieval cho phép đọc ngay. Flexible Retrieval và Deep Archive cần khôi phục trước khi đọc. Bạn hỏi kiểm toán viên cần xem hoá đơn năm năm trước trong bao lâu. Nếu chỉ có mười phút, kho rẻ nhất có thể không đáp ứng dù tệp vẫn an toàn."),
    h("Let the logs age automatically",
      "Để nhật ký tự chuyển lớp theo tuổi"),
    p("A lifecycle rule applies to selected objects. A transition changes their storage class. In a bucket without versioning, Expiration schedules permanent deletion. With versioning enabled, expiring a live object adds a delete marker. The previous version becomes noncurrent and still incurs storage charges. LabFlow needs recent logs for incident investigations and older logs for audits. In this example the organization requires seven years of retention. That is a business input for the exercise. Confirm the actual retention clock and any legal holds before setting an expiry date.",
      "Luật vòng đời (lifecycle) áp dụng cho nhóm đối tượng đã chọn. Transition chuyển lớp lưu. Nếu kho không bật quản lý phiên bản (versioning), Expiration đặt lịch xoá hẳn tệp. Khi đã bật versioning, tệp hiện hành hết hạn thì S3 thêm dấu xoá (delete marker). Bản vừa bị thay thế trở thành phiên bản cũ (noncurrent version) và vẫn tính tiền lưu. LabFlow cần nhật ký mới để điều tra sự cố và nhật ký cũ để kiểm toán. Trong ví dụ, tổ chức yêu cầu giữ bảy năm. Trước khi đặt ngày hết hạn, đội cần xác nhận cách tính thời hạn và lệnh giữ dữ liệu nếu có."),
    soDo("A[Day 0 Standard] --> B[Day 30 Standard IA]\n  B --> C[Day 180 Deep Archive]\n  C --> D[Review expiry]",
      "A[Ngày 0 Standard] --> B[Ngày 30 Standard IA]\n  B --> C[Ngày 180 Deep Archive]\n  C --> D[Soát hạn xoá]"),
    p("Keep a separate rule for unfinished multipart uploads. A large file can arrive in pieces, and a broken connection may leave billable parts behind. A seven-day cleanup rule suits this example if normal uploads finish well within that window. Check the prefix carefully so the rule does not interrupt a legitimate transfer.",
      "Đội đặt luật riêng cho phiên tải nhiều phần (multipart upload) chưa xong. Tệp lớn được chia nhỏ, mạng đứt giữa chừng có thể để lại các mảnh vẫn tính tiền. Dọn sau bảy ngày hợp với ví dụ nếu tải bình thường xong sớm hơn nhiều. Bạn cần kiểm tra tiền tố để tránh huỷ lượt tải hợp lệ."),
    p("For unpredictable access, Intelligent-Tiering acts like a caretaker who moves files as they cool down. Monitoring costs depend on the number of eligible objects. Small files below the eligibility threshold stay in the frequent tier. A popular old image can return to frequent access automatically from an instant tier. Optional asynchronous archive tiers require a restore first.",
      "Với tệp khó đoán lượt đọc, Intelligent-Tiering giống người quản gia tự cất tài liệu khi ít dùng. Phí theo dõi phụ thuộc số đối tượng đủ điều kiện. Tệp dưới ngưỡng kích thước ở lại tầng thường xuyên. Ảnh cũ bất ngờ được xem nhiều có thể tự trở về tầng nóng từ tầng đọc ngay. Nếu chọn tầng lưu trữ bất đồng bộ, đội phải khôi phục trước."),
    h("Five charges that can erase the savings",
      "Năm khoản phí dễ làm mất phần tiết kiệm"),
    p("Retrieval is the first surprise. A popular recording in an infrequent tier can generate repeated charges. Early deletion is the second. If a class has a minimum duration, deleting or replacing an object before then can leave a charge for the remaining period. The third is minimum billable size or added archive metadata per object.",
      "Khoản đầu tiên là phí truy xuất. Một bản ghi bỗng nổi tiếng ở tầng ít đọc có thể phát sinh phí nhiều lần. Khoản thứ hai là xoá sớm. Nếu lớp có thời gian lưu tối thiểu, xoá hay thay tệp trước hạn có thể vẫn phải trả tiền phần còn lại. Khoản thứ ba là kích thước tính phí tối thiểu hoặc siêu dữ liệu cộng thêm cho từng tệp."),
    p("The fourth is the request charge for every lifecycle transition. Moving a hundred million tiny logs can be expensive even when each request is cheap. The fifth is storage consumed by incomplete uploads. An ordinary listing of completed objects can miss these parts. Group small logs by hour or day, compress them and keep a searchable index for investigations.",
      "Khoản thứ tư là phí yêu cầu cho mỗi lần chuyển lớp. Chuyển một trăm triệu nhật ký nhỏ có thể rất tốn dù mỗi lượt rẻ. Khoản thứ năm là dung lượng mảnh tải dở mà danh sách tệp hoàn chỉnh dễ bỏ sót. Đội có thể gom nhật ký theo giờ hoặc ngày, nén lại và giữ chỉ mục để tra cứu khi điều tra."),
    loi("An engineer moves every small log to Standard-IA because its price per gigabyte looks lower. A 32 KiB file billed as 128 KiB consumes four times the billable space. Some lifecycle configurations skip small objects entirely. For a filter that selects objects strictly larger than 128 KiB, the byte threshold is 128 × 1,024 = 131,072. A file of exactly that size would be excluded. Check both transition eligibility and billing before counting savings.",
      "Kỹ sư chuyển mọi nhật ký nhỏ sang Standard-IA vì thấy giá mỗi GB thấp hơn. Tệp 32 KiB tính như 128 KiB thì dung lượng tính tiền gấp bốn. Một số cấu hình vòng đời bỏ qua tệp nhỏ. Nếu dùng điều kiện lớn hơn 128 KiB thì ngưỡng tính bằng byte là 128 × 1.024 = 131.072. Tệp đúng bằng ngưỡng sẽ bị loại. Đội cần kiểm tra cả điều kiện chuyển và cách tính phí trước khi ghi nhận tiết kiệm."),
    p("For a restore, budget for requests, retrieval and any temporary copy before choosing a retrieval tier. The AWS CLI operation restore-object requests a temporary copy for the applicable Glacier classes. Check progress with head-object. The operation names here are for reading only and have not been run. A successful request means the restore was accepted, so check readiness before promising the file.",
      "Trước khi chọn mức khôi phục, đội cần dự toán phí yêu cầu, truy xuất và bản tạm. Với lớp Glacier phù hợp, thao tác AWS CLI restore-object yêu cầu tạo bản tạm, còn head-object kiểm tra tiến độ. Tên thao tác ở đây chỉ để đọc hiểu, chưa chạy. Yêu cầu được nhận rồi vẫn phải kiểm tra tệp đã sẵn sàng chưa."),
    h("The file is stored once and watched many times",
      "Tệp lưu một lần nhưng được xem nhiều lần"),
    p("Egress is data sent out to the internet. Suppose a one-terabyte collection attracts fifty terabytes of viewing in one month. At illustrative rates of 23 units per terabyte stored and 90 per terabyte delivered, storage costs 23 and delivery costs 50 × 90 = 4,500. Cutting storage in half saves only 11.50. The delivery route deserves attention first.",
      "Egress là dữ liệu truyền từ đám mây ra Internet. Giả sử kho một TB có lượt xem tương đương 50 TB trong tháng. Với giá minh hoạ 23 đơn vị mỗi TB lưu và 90 mỗi TB phát, tiền kho là 23, tiền phát là 50 × 90 = 4.500. Cắt nửa tiền kho chỉ tiết kiệm 11,50. Đội nên xem đường phát trước."),
    p("R2 offers an S3-compatible interface and a policy of free direct egress. Check storage, Class A operations such as writes and listings, Class B reads and retrieval charges for infrequent access. A whiteboard that saves every stroke can generate a large write bill. Batching changes helps if the application can safely tolerate the delay.",
      "R2 có giao diện tương thích S3 và chính sách miễn phí egress trực tiếp. Đội cần xem tiền kho, thao tác nhóm A như ghi và liệt kê, nhóm B như đọc, cùng phí truy xuất tầng ít dùng. Bảng vẽ lưu từng nét có thể phát sinh nhiều tiền ghi. Gom thay đổi giúp tiết kiệm nếu ứng dụng chịu được độ trễ."),
    p("On AWS, compare CloudFront’s fixed monthly plans with pay-as-you-go delivery. Transfers from S3 to CloudFront are free. The flat-rate plans have no overage charges, and the 50 TB example matches the monthly transfer allowance for Pro and Business. Check request allowances and features too. If usage substantially exceeds the allowance for several months, AWS may adjust delivery performance.",
      "Trên AWS, đội so gói CloudFront giá tháng cố định với cách trả theo lượng dùng. Truyền dữ liệu từ S3 sang CloudFront được miễn phí. Gói cố định không thu phí vượt mức, còn 50 TB trong ví dụ đúng bằng mức truyền mỗi tháng của Pro và Business. Bạn cần xem cả số lượt gọi và tính năng từng gói. Nếu vượt đáng kể trong nhiều tháng, AWS có thể điều chỉnh hiệu năng phát."),
    p("Azure Blob Storage offers Hot, Cool, Cold and Archive tiers. Google Cloud Storage has Standard, Nearline, Coldline and Archive, plus Autoclass. Check the retrieval behaviour independently. Google’s Archive class supports online access, while Azure Archive needs rehydration. A familiar name can hide a very different recovery plan.",
      "Azure Blob Storage có Hot, Cool, Cold và Archive. Google Cloud Storage có Standard, Nearline, Coldline, Archive và Autoclass. Bạn cần kiểm tra cách truy xuất từng hãng. Archive của Google hỗ trợ đọc trực tuyến, còn Azure Archive cần đưa về tầng đọc được. Cùng tên nhưng kế hoạch khôi phục khác hẳn."),
    p("A backup exposed to the public or accessible through a broad role can reveal years of records. Keep backups private, restrict access and monitor unusual bulk downloads. Before enabling Object Lock in Compliance mode, confirm the retention period. Protected versions cannot be deleted early even by an administrator. Keep a separate recovery path for the encryption keys.",
      "Bản sao mở công khai hoặc cho vai trò quá rộng đọc có thể làm lộ hồ sơ của nhiều năm. Đội giữ bản sao riêng tư, giới hạn quyền và theo dõi tải hàng loạt bất thường. Trước khi bật Object Lock chế độ Compliance, cần xác nhận thời hạn giữ. Quản trị viên cũng không thể xoá sớm phiên bản được bảo vệ. Khoá mã hoá cần đường khôi phục riêng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Design a five-year lifecycle for fifty terabytes of logs that are busy only in the first thirty days. Include cleanup for incomplete uploads and ninety days of backup protection.","Thiết kế vòng đời năm năm cho 50 TB nhật ký chỉ được tra nhiều trong 30 ngày đầu. Thêm dọn phiên tải dở và bảo vệ bản sao 90 ngày."],
    ["Calculate billable space for four million 32 KiB files. Compare delivery of twenty terabytes at the example rate with free direct egress. Save the script as storage.js and run node storage.js locally.","Tính dung lượng tính phí cho bốn triệu tệp 32 KiB. So tiền phát 20 TB theo giá ví dụ với egress trực tiếp miễn phí. Lưu mã thành storage.js rồi chạy node storage.js cục bộ."],
  ],
  giai: [
    p("Move eligible logs to IA on day thirty and to Deep Archive on day 180 if the restore window fits. Group tiny logs first and abort stale uploads after seven days. Verify the five-year cutoff against the retention policy. Object Lock requires versioning. To stop paying for old copies, add NoncurrentVersionExpiration and a rule to remove expired delete markers once no other versions remain. Count days from when a version became noncurrent and check that the rule preserves the required retention period.",
      "Chuyển nhật ký đủ điều kiện sang IA ngày 30 rồi Deep Archive ngày 180 nếu thời gian khôi phục phù hợp. Gom tệp nhỏ trước và huỷ phiên dở sau bảy ngày. Đội đối chiếu mốc năm năm với quy định lưu. Object Lock cần bật versioning. Muốn hết tiền lưu bản cũ, đội thêm luật NoncurrentVersionExpiration và luật dọn dấu xoá hết hạn khi không còn phiên bản nào khác. Số ngày tính từ lúc bản trở thành bản cũ, nên bạn cần kiểm tra luật vẫn giữ đủ thời hạn yêu cầu."),
    p("Test the rules on a disposable bucket first, with short Governance retention and sample files. Check the version list, marker cleanup and restoration. Lifecycle cannot delete a locked version while protection applies. Only after verifying the dates should the team set the proposed ninety-day Compliance lock on backups. Even root cannot shorten it. AWS says early deletion would require deleting the entire account.",
      "Trước hết, đội thử trên bucket nháp với tệp mẫu và thời hạn Governance ngắn. Bạn kiểm tra danh sách phiên bản, việc dọn dấu xoá và khôi phục. Luật vòng đời không xoá được bản đang được khoá bảo vệ. Chỉ sau khi kiểm tra ngày tháng, đội mới đặt khoá Compliance 90 ngày cho bản sao lưu như đề bài. Ngay cả root cũng không rút ngắn được hạn. Theo AWS, muốn xoá sớm phải xoá cả tài khoản."),
    chay(`const files = 4000000;
const actual = files * 32;
const billed = files * 128;
console.log("Actual KiB:", actual);
console.log("Billed KiB:", billed);
console.log("Extra KiB:", billed - actual);
console.log("Delivery:", 20 * 90, 20 * 0);`, `Actual KiB: 128000000
Billed KiB: 512000000
Extra KiB: 384000000
Delivery: 1800 0`),
    p("The extra billable space is 384 million KiB. At the assumed delivery rate, the difference is 1,800 units before storage and operations. The script compares only these inputs and never contacts a provider.",
      "Dung lượng tính phí tăng thêm 384 triệu KiB. Theo giá giả định, tiền phát chênh 1.800 đơn vị trước khi cộng kho và thao tác. Mã chỉ tính trên dữ liệu đầu vào và không gọi nhà cung cấp."),
  ],
  tuKiem: [
    [["Why separate unfinished uploads?","Vì sao tách riêng phiên tải dở?"],
      ["A multipart upload may have stored parts without a completed object. A rule for finished files alone leaves those parts consuming space.","Phiên tải có thể đã lưu mảnh mà chưa có tệp hoàn chỉnh. Luật cho tệp đã xong vẫn để các mảnh đó chiếm chỗ."]],
    [["Can a cold file always be read immediately?","Tệp lạnh lúc nào cũng đọc ngay được không?"],
      ["Some tiers support online reads and others require restoration. Match the exact class to the deadline for retrieving the file.","Một số tầng đọc trực tuyến được, số khác cần khôi phục. Bạn phải ghép đúng lớp với hạn lấy tệp."]],
    [["Why avoid One Zone-IA for the sole invoice?","Vì sao tránh One Zone-IA cho hoá đơn duy nhất?"],
      ["A failure affecting that zone can destroy the only copy. A thumbnail can be regenerated, but the original invoice may be irreplaceable.","Sự cố cả vùng khả dụng có thể làm mất bản duy nhất. Ảnh thu nhỏ dựng lại được còn hoá đơn gốc có thể không thay thế được."]],
    [["Does free egress make frequent writes free?","Egress miễn phí có làm lượt ghi miễn phí không?"],
      ["Write requests have a separate charge. Count how often the application saves changes and check the applicable operation class.","Yêu cầu ghi có phí riêng. Đội cần đếm số lần ứng dụng lưu thay đổi và kiểm tra nhóm thao tác tương ứng."]],
  ],
  phongVan: [
    [["How would you reduce an archive bill?","Bạn giảm hoá đơn kho lưu thế nào?"],
      ["I’d group files by age, size and access frequency. I’d test retrieval on a sample and include transition and early deletion charges before moving the rest.","Em sẽ nhóm tệp theo tuổi, kích thước và tần suất mở. Em thử lấy lại một mẫu rồi tính phí chuyển và xoá sớm trước khi chuyển phần còn lại."]],
    [["What if an auditor needs an invoice today?","Nếu kiểm toán viên cần hoá đơn ngay hôm nay thì sao?"],
      ["I’d check the archive class and request the appropriate restore after confirming costs. I’d track readiness and communicate the expected delay, then review whether this tier meets the agreed deadline.","Em sẽ xem lớp lưu và yêu cầu khôi phục phù hợp sau khi xác nhận phí. Em theo dõi trạng thái, báo thời gian chờ dự kiến rồi xem lại lớp này có đáp ứng hạn đã cam kết không."]],
  ],
  tiep: link('cloud-architecture', 'cloudarch-5-4-cache-cdn', "Bring frequently requested files closer to the reader.", "Đưa tệp được xem nhiều tới gần người đọc."),
  lien: [
    link("cloud-aws", "aws-2-1-s3", "Cloud AWS · S3", "Cloud AWS · S3"),
    link("cloud-aws", "aws-2-2-r2-giao-thuc-s3", "Cloud AWS · R2", "Cloud AWS · R2"),
  ],
});
