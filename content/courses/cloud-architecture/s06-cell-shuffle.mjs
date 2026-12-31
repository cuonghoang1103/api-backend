import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export default bai({
  lead: ["On Monday morning a customer uploads a malformed file. The first worker crashes. The job returns to the queue and another worker picks it up. Within two minutes the same input has taken down workers in three zones. You’ll design a boundary around that failure, then use a small simulation to see how many LabFlow customers lose service when two machines disappear.",
    "Sáng thứ Hai, một khách tải tệp lỗi lên. Máy xử lý đầu tiên sập, công việc quay về hàng đợi rồi máy khác lấy. Chỉ trong hai phút, cùng đầu vào ấy làm các máy ở ba AZ lần lượt sập. Bạn sẽ khoanh phạm vi lỗi rồi mô phỏng xem bao nhiêu khách LabFlow mất dịch vụ khi hai máy biến mất."],
  noiDung: [
    h("A compartment for each group of customers",
      "Mỗi nhóm khách có một khoang riêng"),
    p("A request that repeatedly crashes its consumer is often called a poison pill. Multi-AZ helps when hardware or a building fails, but copies of the same program can all react badly to the same input. A cell is a self-contained copy of the service, like a watertight compartment on a ship. If the contents of one compartment flood, the others can keep working.",
      "Yêu cầu khiến máy nhận cứ sập lặp lại thường được gọi là viên thuốc độc (poison pill). Multi-AZ giúp khi phần cứng hay toà nhà hỏng, nhưng các bản cùng chương trình có thể cùng lỗi với một đầu vào. Cell là bản dịch vụ tự hoạt động được, giống khoang kín nước trên tàu. Một khoang ngập thì các khoang khác vẫn làm việc."),
    p("Imagine four rows of rented rooms, each with its own breaker and water meter. A short circuit in one row leaves the other three lit. Give each LabFlow cell its own application servers, queue, cache and database. If customers are evenly distributed and the failure stays inside one cell, one quarter of them lose access. Count active students as well as schools because their sizes differ.",
      "Hãy hình dung bốn dãy nhà trọ, mỗi dãy có cầu dao và đồng hồ nước riêng. Một dãy chập điện thì ba dãy kia vẫn sáng. Mỗi cell LabFlow có máy ứng dụng, hàng đợi, bộ đệm và cơ sở dữ liệu riêng. Nếu khách chia đều và lỗi chỉ nằm trong một cell thì một phần tư khách mất truy cập. Đội cần đếm cả sinh viên đang học vì các trường lớn nhỏ khác nhau."),
    p("Set a maximum cell size using a load test. As demand grows, add another copy of the tested design and assign new customers there. A release goes to the first cell, then to the next group after the team checks errors and latency. Stop the wave if the first cell shows trouble. Releasing everywhere at once defeats the boundary.",
      "Đội đặt giới hạn kích thước cell dựa trên thử tải. Khi tải tăng, đội nhân thêm một bản thiết kế đã thử và đưa khách mới vào đó. Phiên bản mới tới cell đầu tiên rồi sang nhóm tiếp theo sau khi kiểm tra lỗi và độ trễ. Nếu cell đầu có vấn đề thì dừng đợt triển khai (wave deployment). Đẩy đồng loạt sẽ phá ranh giới cách ly."),
    h("The noisy neighbour in a fixed shard",
      "Hàng xóm ồn ào trong mảnh cố định"),
    p("The Amazon Builders’ Library describes how services such as Route 53 use isolation to reduce the impact of a busy customer. Start with eight workers split into four fixed shards of two workers each. Assign eight hundred customers evenly. Each shard has two hundred customers. If one customer disables both workers in the first shard, 199 other customers lose service too.",
      "Amazon Builders’ Library mô tả cách dịch vụ như Route 53 dùng cách ly để giảm ảnh hưởng của khách quá tải. Giả sử có tám máy chia thành bốn mảnh cố định, mỗi mảnh hai máy. Chia đều 800 khách thì mỗi mảnh có 200 khách. Nếu một khách làm sập cả hai máy ở mảnh đầu, 199 khách khác cũng mất dịch vụ."),
    p("A second group of users may still be online while the first group sees only errors. A fleet-wide average can hide that difference. Track booking success by cell and by tenant, and include the cell identifier in the incident record. That gives the operator a way to check whether the failure stayed inside the intended boundary.",
      "Nhóm khách thứ hai có thể vẫn dùng được trong khi nhóm đầu chỉ thấy lỗi. Số trung bình cả cụm dễ che mất chênh lệch ấy. Đội theo dõi tỷ lệ đặt thành công theo cell và theo khách, ghi mã cell vào hồ sơ sự cố. Nhờ vậy người trực kiểm tra được lỗi có nằm trong ranh giới đã định không."),
    p("The customers in a shard share the same fate even if each has an individual rate limit. A report that consumes all memory can exhaust the pair before a request counter reaches its threshold. The library’s shuffle sharding pattern changes how customers share those machines. It creates overlapping virtual shards of workers without requiring a separate physical fleet for each customer.",
      "Khách trong một mảnh vẫn chung số phận dù mỗi người có giới hạn tốc độ riêng. Báo cáo ngốn hết RAM có thể làm cạn cả hai máy trước khi số lượt gọi chạm ngưỡng. Phân mảnh xáo trộn (shuffle sharding) thay đổi cách khách dùng chung máy. Mỗi khách có một mảnh ảo, các mảnh có thể giao nhau mà không cần mua riêng cả cụm cho từng khách."),
    h("Eight lockers and a pair of keys",
      "Tám tủ đồ và một cặp chìa"),
    p("Imagine a gym with eight lockers. Customer A gets keys to lockers one and two, B gets two and five, and C gets three and seven. If A knocks out workers one and two, B still has five and C keeps both. A tenant must keep the same assignment across requests, otherwise a bad job could travel through the whole fleet.",
      "Phòng tập có tám tủ đồ. Khách A nhận chìa tủ một và hai, B nhận hai và năm, C nhận ba và bảy. Nếu A làm sập máy một và hai, B vẫn còn máy năm, C còn cả hai. Mỗi khách cần giữ nguyên cặp được cấp qua các lượt gọi, nếu đổi liên tục thì việc lỗi có thể đi khắp cụm."),
    p("There are eight choices for the first worker and seven for the second. Each unordered pair appears twice, so divide 8 × 7 by two to get 28. Exactly one pair loses both workers. Twelve pairs share just one failed worker because each of the two failed machines can pair with any of six survivors. The remaining fifteen pairs lose nothing.",
      "Máy đầu có tám cách chọn, máy thứ hai có bảy. Mỗi cặp không xét thứ tự xuất hiện hai lần nên lấy 8 × 7 chia hai được 28. Chỉ một cặp mất cả hai máy. Mười hai cặp mất một máy vì mỗi máy lỗi có thể ghép với sáu máy còn lại. Mười lăm cặp kia không mất máy nào."),
    p("With equal assignments the complete outage affects 1 ÷ 28, about 3.6 percent. A partial loss affects another 12 ÷ 28, about 42.9 percent. If the survivors are already busy, these customers may still experience slowdowns. With sixteen workers and four per customer there are 1,820 combinations. The fraction with an identical assignment is about 0.055 percent under the same assumptions.",
      "Nếu chia đều, mất hoàn toàn ảnh hưởng 1 ÷ 28, khoảng 3,6%. Mất một phần ảnh hưởng thêm 12 ÷ 28, khoảng 42,9%. Nếu máy còn lại đã bận, khách vẫn có thể thấy chậm. Với 16 máy và mỗi khách bốn máy, có 1.820 tổ hợp. Tỷ lệ trùng toàn bộ là khoảng 0,055% theo cùng giả định."),
    loi("An engineer promises that no more than 3.6 percent of customers can ever be affected because there are 28 pairs. Several large customers might share one pair, and a failure in the common router could reach everyone. Measure actual assignment counts and surviving capacity before setting a reliability target.",
      "Kỹ sư hứa cùng lắm chỉ 3,6% khách bị ảnh hưởng vì có 28 cặp. Nhiều khách lớn có thể cùng một cặp, còn lỗi bộ định tuyến chung có thể chạm tới tất cả. Đội cần đo phân bố thực của khách và sức máy còn lại trước khi đặt mục tiêu."),
    h("Keep the router thin",
      "Giữ bộ định tuyến thật gọn"),
    p("The cell router identifies an organization, looks up its cell and forwards the request. Derive the organization ID from a verified token and check membership. A raw header supplied by the caller is easy to forge. Load a versioned mapping into each router’s memory so an outage in the configuration store does not interrupt every lookup.",
      "Bộ định tuyến cell nhận diện tổ chức, tra mã cell rồi chuyển yêu cầu. Đội lấy mã tổ chức từ thẻ đã xác minh và kiểm tra tư cách thành viên. Tiêu đề do khách tự gửi dễ bị giả mạo. Mỗi nút định tuyến nạp sẵn bảng ánh xạ có phiên bản vào RAM để kho cấu hình hỏng không làm gián đoạn mọi lượt tra."),
    soDo("A[Verified school ID] --> B[Cell router]\n  B --> C[Cell A]\n  B --> D[Cell B]\n  B --> E[Cell C]\n  C --> F[Analytics]\n  D --> F\n  E --> F",
      "A[Mã trường đã xác minh] --> B[Định tuyến]\n  B --> C[Cell A]\n  B --> D[Cell B]\n  B --> E[Cell C]\n  C --> F[Kho phân tích]\n  D --> F\n  E --> F"),
    p("Use the school ID to keep a school’s bookings together. Within the cell, assign workers with a stable mapping. If a school outgrows its cell, plan a migration with a clear ownership switch. For a company-wide report, publish events asynchronously to a separate analytics store. A live request that queries all cells would tie their availability together again.",
      "Đội dùng mã trường để giữ các lượt đặt của trường cùng nơi. Trong cell, máy xử lý được cấp theo ánh xạ ổn định. Nếu trường lớn vượt sức cell, đội cần lập kế hoạch di chuyển và chốt thời điểm đổi quyền sở hữu. Báo cáo toàn công ty nhận sự kiện bất đồng bộ từ từng cell. Nếu truy vấn trực tiếp mọi cell, đội lại buộc chúng phụ thuộc nhau."),
    h("When a smaller design wins",
      "Khi thiết kế nhỏ hợp lý hơn"),
    p("The Kinesis incident involving a thread limit illustrates how a large shared fleet can hit an unexpected ceiling. Before creating ten cells, budget for ten databases, monitoring and repeated schema changes. A small team can often start with a modular application across zones, per-tenant limits and a separate reporting queue. Revisit cells when measured interference or a contractual isolation requirement justifies the work.",
      "Sự cố Kinesis liên quan giới hạn luồng cho thấy cụm dùng chung lớn có thể chạm trần bất ngờ. Trước khi dựng mười cell, đội cần tính tiền mười cơ sở dữ liệu, giám sát và công đổi cấu trúc bảng nhiều lần. Đội nhỏ thường có thể bắt đầu với ứng dụng chia mô-đun qua nhiều AZ, giới hạn từng khách và hàng đợi báo cáo riêng. Khi đo thấy khách ảnh hưởng nhau hoặc hợp đồng yêu cầu cách ly, đội xem lại phương án cell."),
  ],
  may: true, phut: 25,
  viec: [
    ["Predict the result for 280 customers assigned evenly to eight workers. Save the model as shards.js and run node shards.js. Change eight to ten and use 450 customers.","Dự đoán kết quả cho 280 khách chia đều trên tám máy. Lưu mô hình thành shards.js rồi chạy node shards.js. Đổi tám thành mười và dùng 450 khách."],
    ["Draw three independent cells for a marketplace. Select a partition key and three criteria for deciding whether the team should build cells now.","Vẽ ba cell độc lập cho sàn nhiều cửa hàng. Chọn khoá phân vùng và ba tiêu chí quyết định có nên dựng cell ngay không."],
  ],
  giai: [
    p("The simulation assigns equal numbers to each pair and removes workers one and two. It counts customers with no remaining worker and those with one. The first run compares four fixed groups with all 28 virtual groups.",
      "Mô phỏng chia đều khách vào từng cặp rồi bỏ máy một và hai. Mã đếm khách mất cả hai máy và khách còn một máy. Lượt đầu so bốn nhóm cố định với đủ 28 nhóm ảo."),
    chay(`const workers = 8;
const customers = 280;
const fixed = customers / (workers / 2);
let lost = 0;
let partial = 0;
const share = customers / (workers * (workers - 1) / 2);
for (let a = 1; a <= workers; a++) {
  for (let b = a + 1; b <= workers; b++) {
    if (b <= 2) lost += share;
    else if (a <= 2) partial += share;
  }
}
console.log("Fixed lost:", fixed);
console.log("Shuffled lost:", lost, "partial:", partial);`, `Fixed lost: 70
Shuffled lost: 10 partial: 120`),
    p("For ten machines there are 10 × 9 ÷ 2 = 45 pairs. The fixed design loses 90 of 450 customers, or 20 percent. With shuffled pairs only ten lose both, about 2.2 percent, and 160 lose one. Use store ID for routing. Check tenant interference, the required isolation boundary and the team’s capacity to maintain independent deployments.",
      "Mười máy có 10 × 9 ÷ 2 = 45 cặp. Chia cố định thì mất 90 trên 450 khách, tức 20%. Chia xáo trộn chỉ mười khách mất cả hai máy, khoảng 2,2%, còn 160 khách mất một máy. Đội dùng mã cửa hàng để định tuyến, xét mức khách ảnh hưởng nhau, yêu cầu cách ly và sức duy trì nhiều bản triển khai."),
  ],
  tuKiem: [
    [["Why did the bad job cross zones?","Vì sao việc lỗi đi qua nhiều AZ?"],
      ["Each worker runs the same code and takes jobs from the shared queue. Redelivery can reproduce the failure on a healthy machine in another zone.","Mỗi máy chạy cùng mã và lấy việc từ hàng đợi chung. Giao lại tin có thể tái hiện lỗi trên máy khoẻ ở AZ khác."]],
    [["What happens when one worker in a pair dies?","Một máy trong cặp chết thì sao?"],
      ["The other worker can continue serving the customer if it has spare capacity. The routing layer needs to select that survivor without spreading the job outside the pair.","Máy còn lại có thể phục vụ nếu đủ sức. Bộ định tuyến cần chọn máy ấy mà không phát tán việc ra ngoài cặp."]],
    [["Why keep a local mapping?","Vì sao giữ bảng ánh xạ cục bộ?"],
      ["A remote lookup for every request would make the central store a hard dependency. A validated cached mapping can keep existing customers working during an outage.","Tra từ xa mỗi lượt biến kho trung tâm thành phụ thuộc cứng. Bảng đã xác minh và lưu sẵn giúp khách hiện tại tiếp tục dùng khi kho hỏng."]],
    [["Should five engineers start with cells?","Đội năm kỹ sư có nên dựng cell ngay?"],
      ["I’d first measure how much tenants interfere with one another. If limits and isolated queues solve the problem, the team can avoid running several databases and coordinating every schema change.","Trước hết đội cần đo khách ảnh hưởng nhau bao nhiêu. Nếu giới hạn và hàng đợi riêng giải quyết được thì đội đỡ phải vận hành nhiều cơ sở dữ liệu và phối hợp từng lần đổi bảng."]],
  ],
  phongVan: [
    [["How does shuffle sharding help without adding servers?","Vì sao phân mảnh xáo trộn có ích dù không thêm máy?"],
      ["I’d show the eight-worker example. Four fixed pairs become 28 possible assignments, so far fewer customers share both failed workers. I’d also report partial losses because many customers still lose half their capacity.","Em sẽ lấy ví dụ tám máy. Bốn cặp cố định thành 28 cách cấp nên ít khách trùng cả hai máy lỗi hơn. Em cũng báo phần mất một máy vì nhiều khách vẫn mất nửa năng lực."]],
    [["How would you handle a large tenant’s quarterly reports?","Bạn xử lý báo cáo quý của khách lớn thế nào?"],
      ["I’d put a limit on their concurrent exports and move reporting off the booking path. If that still slows other tenants, I’d consider a dedicated cell and test the migration before peak season.","Em sẽ giới hạn số lượt xuất đồng thời và tách báo cáo khỏi đường đặt phòng. Nếu khách khác vẫn bị chậm, em cân nhắc cell riêng rồi thử di chuyển trước cao điểm."]],
  ],
  tiep: link('cloud-architecture', 'cloudarch-6-4-on-dinh-tinh', "Keep serving when a dependency slows down.", "Giữ dịch vụ hoạt động khi phụ thuộc chậm đi."),
  lien: [
    link("cloud-architecture", "cloudarch-6-1-mien-loi", "Cloud Architecture · Failure domains", "Kiến trúc Cloud · Miền lỗi"),
    link("distributed-systems", "dist-1-1-mo-hinh-loi", "Distributed Systems · Failure models", "Hệ thống Phân tán · Mô hình lỗi"),
  ],
});
