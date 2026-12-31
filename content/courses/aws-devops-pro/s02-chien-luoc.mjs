import { bai, p, h, loi, soDo, mau, chay, link, bang } from './_chung.mjs';

export default bai({
  lead: ["LabFlow is about to release version 2.0 before a promotion. The shop can tolerate a short interruption in its test environment, but the payment team wants a way back within seconds. The infrastructure team also needs to replace the operating system on twenty servers. You’ll choose a strategy for each job, calculate the spare capacity it needs and identify the conditions that make a quick rollback possible.", "LabFlow sắp phát hành bản 2.0 trước đợt khuyến mãi. Môi trường thử nghiệm có thể ngừng một lát, nhưng đội thanh toán muốn có đường lùi trong vài giây. Đội hạ tầng còn cần thay hệ điều hành trên hai mươi máy. Bạn sẽ chọn chiến lược cho từng việc, tính công suất dự phòng cần có và nhận ra điều kiện để lùi bản nhanh."],
  noiDung: [
    h("Four tills in a busy shop",
      "Bốn quầy thu ngân lúc đông khách"),
    p("Imagine a shop replacing its tills. An in-place update changes the software on the existing machines. If everyone closes at once, the shop pays for no extra till but customers have to wait. With a rolling update the team closes one till at a time. The shop stays open with three tills, provided three can handle the queue.",
      "Bạn hình dung cửa hàng thay máy tính tiền. Cập nhật tại chỗ (in-place) sửa phần mềm trên máy hiện có. Nếu đóng cả bốn quầy cùng lúc, cửa hàng khỏi thuê thêm quầy nhưng khách phải đợi. Khi cập nhật cuốn chiếu (rolling), đội đóng từng quầy. Cửa hàng còn ba quầy phục vụ nếu ba quầy gánh nổi hàng chờ."),
    p("An additional batch opens a temporary till before the first one closes. This keeps four available at the cost of one extra. Rolling describes the order of work. You can update existing machines in batches or replace them in batches, which matters when the old machines have accumulated manual changes.",
      "Thêm một lô (additional batch) nghĩa là mở quầy tạm trước khi đóng quầy đầu tiên. Cửa hàng giữ bốn quầy phục vụ với chi phí thêm một quầy. Cuốn chiếu mô tả thứ tự làm việc. Đội có thể sửa máy hiện có theo lô hoặc thay máy theo lô, khác biệt quan trọng khi máy cũ đã tích luỹ nhiều chỉnh sửa tay."),
    p("Immutable deployment means creating replacements from a known image instead of modifying the running machines. In the Beanstalk approach, the team tries one replacement, then brings up a full new fleet before retiring the old one. This helps remove configuration drift, the gradual difference between a running machine and its intended configuration.",
      "Triển khai bất biến (immutable) tạo máy thay thế từ ảnh đã biết thay vì sửa máy đang chạy. Theo cách của Beanstalk, đội thử một máy thay thế rồi dựng đủ dàn mới trước khi bỏ dàn cũ. Cách này giúp loại bỏ trôi cấu hình (configuration drift), tức chênh lệch tích luỹ giữa máy đang chạy và cấu hình mong muốn."),
    p("Blue/green puts a second row of tills beside the first and changes the sign directing customers. A canary sends a small share of real customers to the new row first. The distinction is useful in a design review. Blue/green describes the two environments, while canary describes how much business the new one gets at first.",
      "Blue/green đặt thêm một dãy quầy rồi đổi biển chỉ đường. Canary đưa một phần nhỏ khách thật qua dãy mới trước. Phân biệt hai ý này giúp bạn duyệt thiết kế. Blue/green mô tả hai môi trường, còn canary mô tả phần khách giao cho môi trường mới lúc đầu."),
    soDo(" A[Old fleet] --> B[Replace one batch]\n  B --> C[Observe]\n  C --> D[Continue]\n  C --> E[Stop and recover]",
      "A[Dàn cũ] --> B[Thay một lô]\n  B --> C[Quan sát]\n  C --> D[Tiếp tục]\n  C --> E[Dừng và phục hồi]"),
    h("What the platform can do",
      "Nền chạy hỗ trợ những gì?"),
    p("On EC2, CodeDeploy can update existing machines or coordinate a blue/green replacement. An Auto Scaling group (ASG) maintains a fleet, and its instance refresh replaces members using a new launch template. The template describes how to start a machine, including the machine image (AMI). This is a natural fit for an operating system patch.",
      "Trên EC2, CodeDeploy có thể cập nhật máy hiện có hoặc điều phối thay thế blue/green. Nhóm Auto Scaling (ASG) duy trì dàn máy và tính năng instance refresh thay thành viên theo mẫu khởi động mới (launch template). Mẫu mô tả cách bật máy, kể cả ảnh máy (AMI). Cách này hợp với việc vá hệ điều hành."),
    p("An ECS rolling deployment replaces tasks. Its minimumHealthyPercent keeps a floor on healthy tasks and maximumPercent limits how many can run or be pending during the update. With four healthy tasks and both values at 100, the scheduler has no room to start a fifth or stop one of the four. Give it room in one direction.",
      "Triển khai cuốn chiếu ECS thay task. minimumHealthyPercent giữ mức sàn task khoẻ, maximumPercent giới hạn số task đang chạy hoặc chờ trong lúc cập nhật. Với bốn task khoẻ và cả hai giá trị bằng 100, bộ lập lịch không thể bật task thứ năm hay dừng một trong bốn task. Đội cần chừa khoảng trống theo một hướng."),
    p("For ECS rolling updates, a deployment circuit breaker can detect repeated failures to reach a stable state and trigger rollback when configured. Native ECS also supports other traffic shifting strategies. For Lambda, publish a numbered version and use an alias to route calls. There is no fleet of servers for the application team to patch one by one.",
      "Với cuốn chiếu ECS, cầu dao triển khai (deployment circuit breaker) có thể phát hiện lỗi lặp lại khi cố đạt trạng thái ổn định và kích hoạt lùi bản nếu đã cấu hình. ECS gốc còn hỗ trợ các chiến lược chuyển tải khác. Với Lambda, đội xuất bản phiên bản đánh số rồi dùng bí danh định tuyến. Đội ứng dụng không có dàn máy để vá từng chiếc."),
    h("How long does the second fleet cost money?",
      "Dàn thứ hai tốn tiền trong bao lâu?"),
    p("Before provisioning replacements, budget for overlapping compute, storage and load balancing. For twenty identical instances, keeping both fleets for thirty minutes adds ten instance-hours during the overlap. That doubles the compute rate for that interval. A small test fleet should be removed after the exercise, along with any temporary target groups and unused storage.",
      "Trước khi dựng máy thay thế, đội dự trù chi phí chạy chồng, lưu trữ và cân bằng tải. Với hai mươi máy giống nhau, giữ hai dàn trong ba mươi phút làm tăng mười giờ máy trong khoảng chạy chồng. Mức chi cho tính toán trong khoảng ấy tăng gấp đôi. Sau khi thử, đội dọn dàn thử, nhóm đích tạm và lưu trữ dư."),
    p("A weighted Lambda alias splits calls between versions. That alone does not double invocation volume, though reserved capacity arrangements can change the bill. For either platform, measure recovery from the customer’s perspective. A listener switch can be quick, while a DNS change can leave clients using cached answers until their time to live (TTL) expires.",
      "Bí danh Lambda có trọng số chia lượt gọi giữa các bản. Riêng việc chia không làm số lượt gọi tăng gấp đôi, nhưng cách dành sẵn công suất có thể đổi hoá đơn. Với cả hai nền tảng, đội đo hồi phục từ phía khách. Đổi listener có thể nhanh, còn đổi DNS có thể khiến khách dùng kết quả lưu đệm đến khi hết hạn (TTL)."),
    loi("The team renames a column in the same release because it expects switching back to blue to undo the change. The old code then fails on every request that reads the missing column. Add the new column first, migrate data and keep the old interface working until the rollback window closes.",
      "Đội đổi tên cột ngay trong lượt phát hành vì nghĩ chuyển về blue sẽ hoàn tác thay đổi. Mã cũ gặp lỗi trên mọi yêu cầu đọc cột đã mất. Đội nên thêm cột mới trước, chuyển dữ liệu và giữ giao diện cũ hoạt động tới khi hết thời gian cho phép lùi bản."),
    h("Choosing for a specific constraint",
      "Chọn theo ràng buộc cụ thể"),
    p("The table pairs each requirement with a starting choice. If a customer insists on both full capacity and a single fleet, check whether the application can absorb a temporary loss of machines before promising uninterrupted service.",
      "Bảng ghép mỗi yêu cầu với lựa chọn ban đầu. Nếu khách đòi vừa đủ tải vừa chỉ dùng một dàn, bạn kiểm ứng dụng có chịu được lúc thiếu máy tạm thời không trước khi hứa phục vụ liên tục."),
    bang([["Requirement", "Yêu cầu"], ["Choice", "Lựa chọn"], ["Check first", "Kiểm trước"]],
      [["Short outage allowed", "Chấp nhận ngừng ngắn"], "In-place", ["Maintenance window", "Khung bảo trì"]],
      [["Limited spare capacity", "Ít công suất dư"], "Rolling", ["Peak traffic per batch", "Tải đỉnh mỗi lô"]],
      [["Replace altered hosts", "Thay máy đã bị sửa"], "Immutable", ["Clean image", "Ảnh sạch"]],
      [["Test separately and switch back", "Thử riêng rồi chuyển lại"], "Blue/green", ["Old targets and schema", "Đích cũ và lược đồ"]],
      [["Limit initial exposure", "Giới hạn ảnh hưởng ban đầu"], "Canary", ["Observation window", "Cửa sổ quan sát"]]),
    h("A refresh with time to look",
      "Thay máy có khoảng dừng để quan sát"),
    p("The following preferences are for reading only, untested on AWS. They describe a rolling refresh of the twenty LabFlow machines. Supply a desired configuration with a specific numbered launch template version and check rollback eligibility before starting. A moving reference such as $Latest undermines the ability to identify the previous configuration reliably.",
      "Các tuỳ chọn sau để đọc hiểu, chưa chạy trên AWS. Chúng mô tả thay cuốn chiếu hai mươi máy LabFlow. Đội đưa cấu hình đích với phiên bản launch template đánh số cụ thể và kiểm điều kiện lùi trước khi bắt đầu. Tham chiếu thay đổi như $Latest khiến việc xác định cấu hình trước đó thiếu tin cậy."),
    mau("json", `{
  "MinHealthyPercentage": 90,
  "MaxHealthyPercentage": 110,
  "InstanceWarmup": 180,
  "CheckpointPercentages": [20, 50, 100],
  "CheckpointDelay": 300,
  "BakeTime": 600,
  "AlarmSpecification": {"Alarms": ["LabFlowErrors"]},
  "AutoRollback": true,
  "SkipMatching": true
}`),
    p("The first two lines set the healthy floor and the upper capacity bound. At a desired size of twenty, the example gives a range of eighteen to twenty-two. InstanceWarmup allows the new machines time to settle before the refresh proceeds. Check the separate health check grace period if otherwise sound machines keep getting replaced during startup.",
      "Hai dòng đầu đặt sàn máy khoẻ và trần công suất. Với quy mô mong muốn hai mươi, ví dụ cho khoảng từ mười tám đến hai mươi hai. InstanceWarmup cho máy mới thời gian ổn định trước khi tiếp tục. Nếu máy tốt cứ bị thay lúc khởi động, bạn kiểm riêng thời gian ân hạn kiểm sức khoẻ."),
    p("CheckpointPercentages gives three observation points and CheckpointDelay sets the pause in seconds. BakeTime adds observation after replacement. AlarmSpecification names the alarm and AutoRollback requests recovery on failure. SkipMatching avoids replacing machines that already match the desired configuration. It can miss a change to a script downloaded from outside the template.",
      "CheckpointPercentages cho ba mốc quan sát, CheckpointDelay đặt thời gian dừng theo giây. BakeTime thêm thời gian quan sát sau khi thay. AlarmSpecification nêu cảnh báo và AutoRollback yêu cầu khôi phục khi lỗi. SkipMatching bỏ qua máy đã khớp cấu hình đích. Nó có thể bỏ sót thay đổi trong kịch bản tải từ ngoài mẫu."),
    p("For an actual refresh, track the refresh identifier and the percentage complete. A manual rollback is an option during an eligible refresh. Once the refresh finishes, plan a new replacement using the previous template if you need to return to it. Check the image itself before doing so, since the older image may still contain the vulnerability that prompted the patch.",
      "Khi thay máy thật, đội theo dõi mã lượt thay và tỷ lệ hoàn tất. Lùi thủ công là một lựa chọn trong lúc lượt thay đủ điều kiện đang chạy. Khi lượt thay đã xong, nếu cần quay lại, đội lập kế hoạch thay mới bằng mẫu trước đó. Bạn kiểm cả ảnh vì ảnh cũ có thể còn lỗ hổng khiến đội phải vá ban đầu."),
    p("The team can also check what happens at the final checkpoint. Reaching the last machine says little about whether a slow leak has stopped. Compare memory growth under the same workload before and after replacement, and record the observation period in the release plan.",
      "Đội cũng có thể kiểm tình hình tại mốc cuối. Thay đến máy cuối chưa nói được lỗi rò rỉ chậm đã hết chưa. Bạn so mức tăng bộ nhớ dưới cùng tải trước và sau khi thay, rồi ghi khoảng quan sát vào kế hoạch phát hành."),
  ],
  may: true,
  phut: 35,
  viec: [
    ["Choose a strategy for a disposable test server, a payment gateway and an operating system patch. Write down the interruption and capacity assumptions behind each choice.", "Chọn chiến lược cho máy thử dùng tạm, cổng thanh toán và bản vá hệ điều hành. Ghi giả định về gián đoạn và công suất cho từng lựa chọn."],
    ["Run the Node model and mark the first pause on your timeline. Assume a memory leak becomes visible after four minutes. Explain what the pause buys you and how to check for an old machine left behind.", "Chạy mô hình Node và đánh dấu lần dừng đầu trên dòng thời gian. Giả sử rò bộ nhớ lộ ra sau bốn phút. Giải thích lợi ích của khoảng dừng và cách tìm máy cũ bị bỏ sót."],
  ],
  giai: [
    chay(`const size = 20;
console.log("capacity", size * 0.9, size * 1.1);
for (const point of [20, 50, 100]) {
  console.log(point + "%", "replaced", size * point / 100);
}
console.log("extra instance-hours", size * 30 / 60);`, `capacity 18 22
20% replaced 4
50% replaced 10
100% replaced 20
extra instance-hours 10`),
    p("Use an all-at-once update for the disposable server if downtime is acceptable. Give payments a blue/green route with a canary and keep the old targets ready. Use a refresh for the fleet. The first pause gives a five-minute window to catch the leak. Compare the actual image and application revision of every machine with the intended inventory.",
      "Cập nhật đồng loạt máy thử nếu được phép gián đoạn. Với thanh toán, chọn blue/green kèm canary và giữ đích cũ sẵn sàng. Dùng refresh cho dàn máy. Khoảng dừng đầu cho năm phút phát hiện rò rỉ. Bạn đối chiếu ảnh máy và bản ứng dụng thực tế trên từng máy với danh mục dự kiến."),
  ],
  tuKiem: [
    [["Can rolling preserve full capacity?", "Cuốn chiếu giữ đủ công suất được không?"],
      ["Yes, if replacements can start before the old batch leaves. Check quotas and the actual capacity available.", "Có, nếu bật được máy thay thế trước khi rút lô cũ. Bạn kiểm hạn mức và công suất thực có."]],
    [["Why can an immutable release still fail?", "Sao bản bất biến vẫn có thể lỗi?"],
      ["Every replacement may contain the same bad image. Test the image and observe a small group before expanding.", "Mọi máy thay thế có thể dùng cùng ảnh lỗi. Đội thử ảnh rồi quan sát nhóm nhỏ trước khi mở rộng."]],
    [["What does a checkpoint change?", "Mốc dừng thay đổi điều gì?"],
      ["It gives the team time to inspect a partial rollout. Without useful metrics, the pause alone reveals little.", "Nó cho đội thời gian xem triển khai một phần. Thiếu số đo hữu ích thì chỉ dừng thôi chẳng giúp biết nhiều."]],
    [["Why check each target’s revision?", "Vì sao kiểm bản trên từng đích?"],
      ["One missed server can still process real transactions. The Knight Capital incident illustrates the danger of leaving old code in a live fleet.", "Một máy bị bỏ sót vẫn có thể xử lý giao dịch thật. Sự cố Knight Capital minh hoạ nguy cơ để mã cũ trong dàn đang phục vụ."]],
  ],
  phongVan: [
    [["Which strategy would you pick for an internal service?", "Em chọn chiến lược nào cho dịch vụ nội bộ?"],
      ["“I’d start with rolling if the remaining tasks can carry peak demand. I’d keep a spare batch if we need full capacity throughout and test what happens when a replacement fails.”", "“Em bắt đầu với cuốn chiếu nếu task còn lại gánh nổi giờ cao điểm. Nếu cần đủ công suất suốt lượt, em dự phòng một lô rồi thử tình huống máy thay thế hỏng.”"]],
    [["Why did a fast switch fail to restore service?", "Sao chuyển nhanh mà dịch vụ vẫn lỗi?"],
      ["“I’d check whether the old targets are healthy and whether clients still reach green. Then I’d test the old code against the current schema, because both fleets may share that database.”", "“Em kiểm đích cũ còn khoẻ không và khách còn tới green không. Sau đó em thử mã cũ với lược đồ hiện tại vì hai dàn có thể dùng chung cơ sở dữ liệu.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-2-5-rollback-beanstalk", "Connect alarms to rollback", "Nối cảnh báo với lùi bản"),
  lien: [
    link("cloud-aws", "aws-12-2-deploy-ecs", "Cloud AWS · ECS rollout", "Cloud AWS · Phát hành ECS"),
    link("github-actions", "ga-9-3-rollback", "GitHub Actions · Recovery", "GitHub Actions · Khôi phục"),
  ],
});
