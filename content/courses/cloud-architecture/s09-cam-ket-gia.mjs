import { bai, p, h, loi, link, soDo, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team wants to lock in a discount based on its busiest week. The same team is planning to move some jobs to a different processor family next quarter. You’ll calculate how much steady usage to cover, compare the cost of unused commitments and decide which jobs can safely run on spare capacity.", "Đội LabFlow muốn chốt giảm giá theo tuần đông nhất. Cũng đội ấy định chuyển một số việc sang họ chip khác vào quý sau. Bạn sẽ tính phần tải ổn định nên phủ, so tiền cam kết bỏ trống và chọn việc nào có thể chạy an toàn trên công suất dư."],
  noiDung: [
    h("A hotel room or a travel pass?",
      "Thuê phòng hay mua thẻ chi tiêu?"),
    p("Imagine a business trip to Đà Nẵng. On-Demand is like paying the hotel’s nightly rate. A Reserved Instance (RI) resembles a contract for a particular kind of room. A Savings Plan resembles a spending commitment across a hotel chain. Spot is a cheap last-minute seat that you may have to give up. The terms of each offer determine how far the analogy goes.",
      "Bạn hình dung chuyến công tác Đà Nẵng. On-Demand giống thuê khách sạn theo đêm. Reserved Instance (RI) giống hợp đồng thuê một loại phòng cụ thể. Savings Plans giống thẻ cam kết chi tiêu trong chuỗi khách sạn. Spot giống vé giờ chót giá rẻ mà bạn có thể phải nhường ghế. Điều khoản từng gói quyết định ví dụ này đúng tới đâu."),
    p("Before buying anything, check the contract term, payment schedule, eligibility and exit conditions. A plan with no upfront payment can still bind you to future spending. Right-size the machines and switch off unused test environments first. Then measure the hourly baseline over a representative period that includes weekends and quiet nights.",
      "Trước khi mua, đội kiểm kỳ hạn, lịch trả tiền, điều kiện áp dụng và cách thoát hợp đồng. Gói không trả trước vẫn có thể ràng buộc chi tiêu tương lai. Bạn chỉnh cỡ máy và tắt môi trường thử không dùng trước. Sau đó đo tải nền theo giờ trong kỳ đại diện có cả cuối tuần và những đêm vắng."),
    p("Savings Plans exchange a fixed hourly spending commitment for discounted rates on eligible use. Compute Savings Plans can cover eligible EC2, Fargate and Lambda usage with flexibility across several configuration changes. EC2 Instance Savings Plans tie the commitment to a family and region. Database Savings Plans cover eligible usage of RDS, Aurora, DynamoDB, ElastiCache and other services across engines and regions. For provisioned instances, only the latest generations qualify. Eligible serverless usage is also covered, so check both categories before buying.",
      "Savings Plans đổi cam kết chi một khoản cố định mỗi giờ lấy giá ưu đãi cho mức dùng đủ điều kiện. Compute Savings Plans có thể phủ EC2, Fargate và Lambda đủ điều kiện khi thay đổi nhiều kiểu cấu hình. EC2 Instance Savings Plans gắn cam kết với họ máy và vùng. Database Savings Plans phủ mức dùng đủ điều kiện của RDS, Aurora, DynamoDB, ElastiCache và các dịch vụ khác trên nhiều hệ quản trị và vùng. Với máy cấp sẵn, chỉ các thế hệ mới nhất đủ điều kiện. Gói cũng phủ mức dùng serverless phù hợp nên đội cần rà cả hai nhóm trước khi mua."),
    p("An EC2 RI applies to matching usage. Standard and Convertible offerings have different exchange rules. A zonal RI can reserve capacity in a particular availability zone, while a regional RI offers a billing benefit without holding a seat there. For a recovery plan, check capacity separately from the discount.",
      "RI cho EC2 áp dụng cho mức dùng khớp điều kiện. Gói Standard và Convertible có quy tắc đổi khác nhau. RI theo AZ có thể giữ công suất trong vùng khả dụng cụ thể, còn RI cấp vùng mang ưu đãi hoá đơn mà không giữ chỗ ở đó. Với kế hoạch phục hồi, đội kiểm công suất riêng với giảm giá."),
    h("Two gauges and one result",
      "Hai đồng hồ và một kết quả"),
    p("Coverage asks how much eligible usage received a discount. Utilisation asks how much of the purchased commitment was consumed. In a uniform fleet you can count machine-hours for a quick estimate. For mixed services, use the billing report’s monetary basis and check which usage it includes.",
      "Độ phủ (coverage) hỏi bao nhiêu mức dùng đủ điều kiện nhận giảm giá. Độ dùng (utilisation) hỏi đã tiêu thụ bao nhiêu phần cam kết mua rồi. Với nhóm máy đồng nhất, bạn có thể đếm giờ máy để ước tính nhanh. Với nhiều dịch vụ, dùng cơ sở tính bằng tiền của báo cáo và kiểm những khoản nào được tính."),
    p("Suppose a commitment covers usage worth 100 units at On-Demand rates for a price of 70. At full use you save 30. At 60% use you still pay 70 for work that would have cost 60. Break-even comes at 70% use in this simplified example. Unused commitment in a quiet hour cannot be carried into the next busy one.",
      "Giả sử gói phủ mức dùng trị giá 100 đơn vị theo On-Demand với giá 70. Dùng hết thì tiết kiệm 30. Dùng 60% vẫn trả 70 cho lượng việc chỉ đáng giá 60. Điểm hoà vốn trong ví dụ đơn giản này là 70% độ dùng. Phần bỏ trống giờ vắng không cộng dồn sang giờ đông tiếp theo."),
    p("The effective savings rate (ESR) compares actual savings with the equivalent On-Demand cost. If the whole workload would cost 200 and your bill is 170 including unused commitments, the rate is 30 ÷ 200 = 15%. Include the unused portion so the result reflects the deal you actually bought.",
      "Tỷ lệ tiết kiệm thực (ESR) so tiền tiết kiệm với giá On-Demand tương đương. Nếu toàn bộ tải đáng giá 200 và hoá đơn là 170 kể cả phần cam kết bỏ trống, tỷ lệ là 30 ÷ 200 = 15%. Tính cả phần bỏ trống để kết quả phản ánh đúng gói đã mua."),
    p("For overlapping EC2 discounts, check which RIs matched first and which remaining usage received each Savings Plan benefit. More specific plans can apply before broader ones. Use amortised costs when comparing periods with upfront purchases. A single large charge in the purchase month can obscure the cost of running the fleet.",
      "Khi ưu đãi EC2 chồng nhau, đội kiểm RI nào đã khớp trước rồi xem phần còn lại nhận ưu đãi Savings Plans nào. Gói cụ thể hơn có thể áp trước gói rộng. Khi so các kỳ có khoản trả trước, bạn dùng chi phí phân bổ theo thời gian. Khoản lớn trong tháng mua có thể che mất giá vận hành nhóm máy."),
    loi("The team commits to the promotional peak because the discount looks attractive. After the campaign, half the commitment goes unused. Buy in stages with staggered expiry dates, review discount sharing across accounts and check whether an eligible RI can be exchanged or sold. A marketplace listing does not guarantee a buyer.",
      "Đội cam kết theo đỉnh khuyến mãi vì thấy giảm giá hấp dẫn. Hết chiến dịch, một nửa cam kết bị bỏ trống. Đội có thể mua từng đợt lệch ngày đáo hạn, rà chia sẻ ưu đãi giữa tài khoản và kiểm RI có đủ điều kiện đổi hay bán không. Đăng bán trên chợ không đảm bảo có người mua."),
    h("What if the seat disappears?",
      "Nếu phải nhường ghế thì sao?"),
    p("Spot uses spare capacity that the provider can reclaim. An EC2 interruption notice may give roughly two minutes for a typical termination, with exceptions. On notice, stop accepting work, drain connections and save a checkpoint. Design for sudden loss too. A worker processing video can resume from durable progress, whereas a lone primary database can leave every customer waiting.",
      "Spot dùng công suất dư mà nhà cung cấp có thể thu hồi. Thông báo gián đoạn EC2 có thể cho khoảng hai phút với trường hợp chấm dứt thông thường và có ngoại lệ. Khi nhận tin, đội ngừng nhận việc, rút hết kết nối và lưu mốc tiến độ. Bạn cần tính cả lúc mất máy đột ngột. Máy xử lý video có thể chạy tiếp từ mốc bền vững, còn cơ sở dữ liệu chính đơn lẻ mất máy sẽ khiến mọi khách phải chờ."),
    p("A Spot pool combines an instance type and availability zone. Choosing only the lowest price can concentrate the fleet in one pool. A price-capacity-optimized strategy considers both price and available capacity. Offer compatible alternatives across zones and test what happens when no Spot instance is available. An On-Demand fallback needs explicit design and a budget.",
      "Một nguồn Spot (pool) ứng với loại máy và AZ. Chỉ chọn giá thấp nhất có thể dồn cả nhóm vào một nguồn. Chiến lược price-capacity-optimized cân nhắc cả giá và công suất sẵn có. Đội chọn máy tương thích ở nhiều AZ rồi thử khi không còn Spot. Đường lùi sang On-Demand cần thiết kế rõ và có ngân sách."),
    soDo("A[Steady demand] --> B[Committed pricing]\n  C[Flexible demand] --> D[On-Demand]\n  E[Restartable jobs] --> F[Spot]",
      "A[Tải nền] --> B[Giá cam kết]\n  C[Tải biến động] --> D[On-Demand]\n  E[Việc chạy lại được] --> F[Spot]"),
    p("An e-commerce team might have twenty baseline nodes and a promotional peak of one hundred. Ask how many of the extra eighty handle checkout and how many resize images. Checkout needs reliable capacity during the surge. Image processing can wait in a queue provided the team can still meet the publishing deadline. The two workloads may have the same CPU profile but very different interruption costs.",
      "Đội thương mại điện tử có thể chạy hai mươi node nền và lên một trăm khi khuyến mãi. Bạn hỏi trong tám mươi node thêm có bao nhiêu xử lý thanh toán và bao nhiêu đổi cỡ ảnh. Thanh toán cần công suất đáng tin cậy lúc tăng tải. Xử lý ảnh có thể chờ trong hàng đợi nếu vẫn kịp hạn đăng. Hai việc có thể dùng CPU giống nhau mà thiệt hại khi gián đoạn rất khác."),
    p("For LabFlow, keep the baseline API capacity steady, use On-Demand for urgent peaks and send restartable grading jobs to Spot. A mixed Auto Scaling group can specify an On-Demand base and a percentage above it. A Kubernetes team can also examine Karpenter for node provisioning. Monitor queue delay and failed jobs alongside cost.",
      "Với LabFlow, đội giữ tải nền API ổn định, dùng On-Demand cho đỉnh cần xử lý ngay và đưa việc chấm có thể chạy lại sang Spot. Nhóm Auto Scaling hỗn hợp có thể đặt mức nền On-Demand và tỷ lệ phía trên mức ấy. Đội Kubernetes cũng có thể tìm hiểu Karpenter để cấp node. Bạn theo dõi độ trễ hàng đợi và số việc lỗi cùng chi phí."),
    p("Azure offers savings plans and reservations, while Google Cloud offers committed use discounts (CUDs). Compare eligible services, sharing rules and interruption behaviour on each platform. A script that relies on an AWS notice window may fail elsewhere. Restrict purchase permissions and review unexpected usage even when the bill stays flat because an intruder could consume unused commitment.",
      "Azure có savings plan và reservation, còn Google Cloud có chiết khấu theo cam kết sử dụng (CUD). Bạn so dịch vụ đủ điều kiện, cách chia sẻ và hành vi thu hồi từng hãng. Kịch bản dựa vào thời gian báo trước của AWS có thể thất bại ở nơi khác. Đội giới hạn quyền mua và rà mức dùng lạ dù hoá đơn đứng yên vì kẻ xấu có thể tiêu phần cam kết thừa."),
  ],
  may: true, phut: 35,
  viec: [
    ["Production runs fifteen identical machines all day and ten more for eight hours. Test runs eight machines for eight hours on weekdays. Find a commitment giving 70–80% production coverage and above 95% utilisation.", "Sản xuất chạy mười lăm máy giống nhau cả ngày và thêm mười máy trong tám giờ. Môi trường thử chạy tám máy trong tám giờ ngày làm việc. Tìm mức cam kết phủ 70–80% sản xuất và dùng trên 95%."],
    ["Run the example locally with node plans.js. Write a mixed fleet sketch with four compatible families. Explain what happens if the Spot pool runs dry.", "Chạy ví dụ tại máy bằng node plans.js. Viết phác thảo nhóm máy hỗn hợp với bốn họ tương thích. Giải thích khi nguồn Spot cạn thì sao."],
  ],
  giai: [
    p("Production uses 15 × 24 + 10 × 8 = 440 machine-hours. Fourteen machines cover 336 hours, or 76.4%. They are fully used throughout the day. The script assumes an On-Demand unit rate of one and a thirty-percent discount. It also compares a separate twenty-machine example with a fictional Spot price.",
      "Sản xuất dùng 15 × 24 + 10 × 8 = 440 giờ máy. Mười bốn máy phủ 336 giờ, tức 76,4%. Cả ngày đều dùng hết phần ấy. Mã giả định giá On-Demand một đơn vị và giảm ba mươi phần trăm. Mã còn so ví dụ riêng hai mươi máy với giá Spot giả định."),
    chay("const daily = 15 * 24 + 10 * 8;\nfor (const base of [13, 14, 15]) {\n  const covered = base * 24;\n  const paid = covered * 0.7 + daily - covered;\n  console.log(base, (100 * covered / daily).toFixed(1), paid.toFixed(1));\n}\nconsole.log(\"Break-even\", 70, \"Cost at 60% use\", 70, \"On-Demand\", 60);\nconst blended = 12 * 220 * 0.7 + 2 * 220 + 6 * 220 * 0.16;\nconsole.log(\"Mixed\", blended.toFixed(2), \"Saved %\", (100 * (1 - blended / 4400)).toFixed(1));", "13 70.9 346.4\n14 76.4 339.2\n15 81.8 332.0\nBreak-even 70 Cost at 60% use 70 On-Demand 60\nMixed 2499.20 Saved % 43.2"),
    p("For a real spending commitment, translate the fourteen machines into the applicable plan rate per hour. In the simplified exercise that is 14 × 0.7 = 9.8 units per hour. Leave the weekday test fleet outside the purchase calculation because it shuts down during the quiet hours.",
      "Với cam kết theo tiền thật, bạn đổi mười bốn máy thành đơn giá gói áp dụng mỗi giờ. Trong bài đơn giản này, mức ấy là 14 × 0,7 = 9,8 đơn vị mỗi giờ. Đội để máy thử ngoài phép tính mua vì chúng tắt lúc vắng."),
    p("In the mixed group, four machines form the On-Demand base. For ten additional units, the target split is two On-Demand and eight Spot. If no Spot capacity is available, the group may fail to reach the requested size. Keep urgent jobs on the base fleet and explicitly allow a separate On-Demand group to take over when the queue approaches its deadline.",
      "Trong nhóm hỗn hợp, bốn máy làm nền On-Demand. Với mười đơn vị tăng thêm, tỷ lệ mục tiêu là hai On-Demand và tám Spot. Nếu hết Spot, nhóm có thể không đạt số máy yêu cầu. Đội giữ việc gấp trên nhóm nền và cấu hình riêng nhóm On-Demand tiếp quản khi hàng đợi sắp trễ hạn."),
    p("The first three rows show machines, coverage percentage and daily cost. In the separate example, twelve committed machines, two On-Demand and six Spot cost 2,499.20 instead of 4,400. The sketch below describes preferences only. It creates no capacity and guarantees no fallback.",
      "Ba dòng đầu lần lượt là số máy, phần trăm phủ và tiền mỗi ngày. Trong ví dụ riêng, mười hai máy cam kết, hai On-Demand và sáu Spot tốn 2.499,20 thay vì 4.400. Phác thảo dưới đây chỉ mô tả lựa chọn. Nó không tạo công suất hay đảm bảo đường lùi."),
    mau("json",
      `{
  "LaunchTemplate": {
    "LaunchTemplateSpecification": {
      "LaunchTemplateName": "labflow-workers",
      "Version": "1"
    },
    "Overrides": [
      {
        "InstanceType": "m6i.large"
      },
      {
        "InstanceType": "m6a.large"
      },
      {
        "InstanceType": "m7i.large"
      },
      {
        "InstanceType": "m7a.large"
      }
    ]
  },
  "InstancesDistribution": {
    "OnDemandBaseCapacity": 4,
    "OnDemandPercentageAboveBaseCapacity": 20,
    "SpotAllocationStrategy": "price-capacity-optimized"
  }
}`),
  ],
  tuKiem: [
    [["Does a discount reserve a machine?", "Giảm giá có giữ chỗ máy không?"],
      ["A spending commitment alone does not secure capacity. Check the separate reservation terms for the required zone.", "Chỉ cam kết chi tiêu không giữ được công suất. Đội kiểm điều khoản giữ chỗ riêng cho AZ cần dùng."]],
    [["Why can utilisation be high with low coverage?", "Sao độ dùng cao mà độ phủ thấp được?"],
      ["A small commitment can be fully consumed by the baseline. Most of the remaining workload may still pay ordinary rates.", "Cam kết nhỏ có thể được tải nền dùng hết. Phần lớn tải còn lại vẫn có thể trả giá thường."]],
    [["Is sixty percent use profitable here?", "Dùng sáu mươi phần trăm có lợi trong ví dụ này không?"],
      ["The commitment costs 70 for usage worth 60. That is ten units more than paying On-Demand.", "Cam kết tốn 70 cho lượng dùng đáng giá 60. Đội trả thêm mười đơn vị so với On-Demand."]],
    [["Why diversify Spot pools?", "Sao đa dạng nguồn Spot?"],
      ["A shortage in one pool can remove many workers. Alternatives give the scheduler more places to find replacements.", "Một nguồn thiếu máy có thể làm mất nhiều tiến trình. Nguồn khác giúp bộ điều phối có thêm nơi tìm máy thay."]],
  ],
  phongVan: [
    [["How much would you commit to?", "Bạn cam kết bao nhiêu?"],
      ["I’d size the fleet first and examine the quietest hours across representative weeks. I’d buy a portion of the stable load and review it again before the next purchase.", "Em chỉnh cỡ máy trước rồi xem giờ vắng nhất trong các tuần đại diện. Em mua một phần tải ổn định rồi rà lại trước đợt tiếp theo."]],
    [["What belongs on Spot?", "Việc nào nên chạy Spot?"],
      ["I’d start with retryable batch jobs that save progress. I’d test a sudden interruption and check the queue deadline before relying on Spot for a busy period.", "Em bắt đầu bằng việc theo lô chạy lại được và có lưu tiến độ. Em thử mất máy đột ngột và kiểm hạn hàng đợi trước khi dùng Spot lúc đông."]],
  ],
  tiep: link("cloud-architecture", "cloudarch-9-5-bay-chi-phi", "Trace the network and logging charges left outside the compute estimate.", "Lần theo tiền mạng và nhật ký còn ngoài dự toán máy."),
  lien: [
    link("cloud-architecture", "cloudarch-4-4-gia-may", "Right-sizing and Spot", "Chọn cỡ máy và Spot"),
    link("cloud-architecture", "cloudarch-4-2-autoscaling", "Auto Scaling", "Tự co giãn"),
  ],
});
