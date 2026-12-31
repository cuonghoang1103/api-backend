import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai113 = bai({
  lead: ["The LabFlow team rents a GPU for a short experiment and leaves the machine running until the next morning. The bill is larger than the training job itself. You’ll calculate the cost of a thousand useful predictions, then compare a regular machine with an interruptible one that saves checkpoints.", "Nhóm LabFlow thuê GPU để thử nghiệm ngắn rồi để máy chạy đến sáng hôm sau. Hoá đơn lớn hơn nhiều so với tiền chạy huấn luyện. Bạn sẽ tính chi phí cho một nghìn dự đoán hữu ích rồi so máy thông thường với máy có thể bị thu hồi giữa chừng và có lưu điểm kiểm."],
  noiDung: [
    h("Which hours should count?",
      "Những giờ nào phải tính tiền?"),
    p("FinOps brings engineering and spending decisions together. For an ML team, that means tracing a bill back to the workload that produced it. A machine can spend an hour loading data and another hour waiting for a notebook user. Both hours matter when the rental is billed for the lifetime of the machine.",
      "FinOps gắn quyết định kỹ thuật với quyết định chi tiêu. Với nhóm ML, việc đó nghĩa là truy hoá đơn về tác vụ đã tạo ra nó. Máy có thể dành một giờ tải dữ liệu và một giờ chờ người dùng notebook. Cả hai giờ đều phải tính khi tiền thuê dựa trên thời gian máy tồn tại."),
    p("Start a ledger with a job identifier, owner, start and stop times, hardware class and the number of results the application actually used. Add persistent storage and transfer charges where they apply. If one machine serves several teams, agree how to divide shared idle time before comparing their costs.",
      "Bắt đầu sổ theo dõi với mã tác vụ, người phụ trách, giờ bắt đầu và kết thúc, loại phần cứng và số kết quả ứng dụng thực sự dùng. Cộng tiền lưu trữ lâu dài và chuyển dữ liệu nếu có. Nếu một máy phục vụ nhiều nhóm, thống nhất cách chia giờ nhàn rỗi chung trước khi so tiền của từng nhóm."),
    soDo("A[Start rental] --> B[Load data]; B --> C[Run batches]; C --> D[Check results]; D --> E[Save files and stop]; E --> F[Verify billing state]",
      "A[Bắt đầu thuê] --> B[Nạp dữ liệu]; B --> C[Chạy các lô]; C --> D[Kiểm kết quả]; D --> E[Lưu tệp và tắt]; E --> F[Kiểm trạng thái tính tiền]"),
    p("RunPod, Lambda and Vast.ai offer hourly rental. This comparison is for reading only, untested. Check the billing unit and minimum period before starting a job. Closing the notebook can leave the instance running, and a stopped RunPod pod still incurs disk charges. Open the provider’s own pricing page before booking, especially for Vast.ai, whose rates could not be verified here.",
      "RunPod, Lambda và Vast.ai có dịch vụ thuê theo giờ. Phần so sánh này chỉ để đọc hiểu, chưa chạy. Trước khi bắt đầu, bạn xem đơn vị tính tiền và thời gian thuê tối thiểu. Đóng notebook có thể vẫn để máy chạy, còn pod RunPod đã dừng vẫn tính tiền ổ đĩa. Trước khi thuê, mở trang giá gốc, nhất là Vast.ai vì ở đây chưa kiểm được giá."),
    p("For comparison, RunPod listed these on-demand prices on 31 December 2026 in USD per GPU per hour. The page did not identify every row as Secure or Community, and the figures can change. Use them to practise reading a price list, then check the current offer for the machine you want.",
      "Để đối chiếu, đây là giá thuê theo nhu cầu RunPod niêm yết ngày 31/12/2026, tính bằng USD mỗi GPU mỗi giờ. Trang giá không ghi rõ mọi dòng thuộc Secure hay Community và giá có thể đổi. Bạn dùng bảng để tập đọc giá rồi kiểm lại mức hiện hành của máy muốn thuê."),
    bang([["GPU", "GPU"], ["USD per hour · 31 Dec 2026", "USD mỗi giờ · 31/12/2026"]],
      ["RTX 4090 · 24 GB", "0.89"], ["L40S · 48 GB", "1.09"],
      ["A100 · 80 GB", "2.09–2.19"], ["H100", "2.89 PCIe · 4.39 SXM"], ["B200", "8.99"]),
    h("Count useful work",
      "Đếm việc hữu ích"),
    p("Take the synthetic booking dataset from lesson 0.1. Imagine a replay that produces one useful prediction per row, with no repeated work counted as a second result. The small absence model can run on a CPU. We use the file as a workload counter to compare hypothetical rental schedules, with no claim about GPU performance.",
      "Lấy bộ dữ liệu đặt phòng giả lập ở bài 0.1. Hình dung lượt phát lại tạo một dự đoán hữu ích cho mỗi dòng, việc làm lại không tính thành kết quả thứ hai. Model đoán vắng nhỏ có thể chạy trên CPU. Ta dùng tệp để đếm khối lượng việc khi so lịch thuê giả định, không suy ra hiệu năng GPU từ đó."),
    chay(`import csv
from decimal import Decimal as D

with open("noshow.csv", encoding="utf-8") as source:
    predictions = sum(1 for _ in csv.DictReader(source))
for hours in (24, 6, 2):
    total = D(hours) * 3 + 6
    print(hours, total, f"{total * 1000 / predictions:.2f}")`, `24 78 6.50
6 24 2.00
2 12 1.00`, 'python'),
    p("The CSV reader skips the header and the sum counts data rows. For each schedule the script uses three invented units per machine hour and six fixed units for other costs. It prints hours, total bill and cost per thousand predictions. The divisor is the number of usable results from the whole replay.",
      "Trình đọc CSV bỏ dòng tiêu đề và phép cộng đếm dòng dữ liệu. Với mỗi lịch, script dùng ba đơn vị giả lập mỗi giờ máy và sáu đơn vị cố định cho khoản khác. Nó in số giờ, tổng tiền và chi phí mỗi nghìn dự đoán. Mẫu số là số kết quả dùng được từ cả lượt phát lại."),
    p("The twenty-four-hour schedule costs 6.50 units per thousand. If the same work finishes in two hours and the machine is released immediately, the figure falls to one unit. The fixed charge explains why the saving is smaller than the twelvefold reduction in rented time.",
      "Lịch hai mươi bốn giờ tốn 6,50 đơn vị mỗi nghìn. Nếu cùng công việc hoàn tất trong hai giờ và máy được trả ngay, con số giảm còn một đơn vị. Khoản cố định giải thích vì sao mức tiết kiệm nhỏ hơn mức giảm mười hai lần của thời gian thuê."),
    p("Now suppose only nine thousand of the twelve thousand predictions arrive before the reminder deadline. The same twelve-unit bill buys nine thousand timely results, so the cost rises to about 1.33 units per thousand. The late results may still help an analyst study the model, but they cannot trigger the reminders that justified the run. Agree on the deadline before deciding what belongs in the denominator.",
      "Giờ giả sử chỉ chín nghìn trong mười hai nghìn dự đoán đến trước hạn nhắc phòng. Cùng hoá đơn mười hai đơn vị chỉ mua được chín nghìn kết quả đúng giờ nên chi phí tăng lên khoảng 1,33 đơn vị mỗi nghìn. Kết quả trễ vẫn có thể giúp nhà phân tích nghiên cứu model nhưng không còn kích hoạt được lời nhắc vốn là lý do chạy tác vụ. Thống nhất thời hạn trước khi quyết định mẫu số gồm gì."),
    h("Choose a size by the result",
      "Chọn cỡ máy theo kết quả"),
    p("Right-sizing means matching capacity to the workload and its deadline. A larger machine costing twice as much per hour can be cheaper if it finishes more than twice as fast. Compare end-to-end time for the same data and quality, including loading and saving. A speedup in one operation may barely affect the total.",
      "Chọn đúng cỡ (right-sizing) nghĩa là khớp năng lực với lượng việc và hạn hoàn thành. Máy lớn có giá giờ gấp đôi vẫn có thể rẻ hơn nếu xong nhanh hơn gấp đôi. So thời gian từ đầu tới cuối cho cùng dữ liệu và chất lượng, tính cả nạp và lưu. Một phép tính nhanh hơn có thể chẳng ảnh hưởng mấy tới tổng thời gian."),
    p("Batching groups several inputs into one computation. It can reduce the time spent launching many small operations. For scheduled predictions, try larger batches until memory or the deadline becomes limiting. For a live assistant, measure the extra wait for a batch to fill, since a visitor may leave before seeing the answer.",
      "Gom lô (batching) đưa nhiều đầu vào vào một phép tính. Cách này có thể giảm thời gian khởi chạy nhiều phép tính nhỏ. Với dự đoán theo lịch, thử lô lớn dần đến khi chạm giới hạn bộ nhớ hoặc thời hạn. Với trợ lý trực tuyến, đo phần chờ thêm để đủ lô vì khách có thể rời đi trước khi thấy câu trả lời."),
    bang([["Observation", "Quan sát"], ["Next measurement", "Phép đo tiếp"], ["Possible action", "Cách xử lý"]],
      [["Long idle interval", "Rảnh lâu"], ["Time to start again", "Thời gian bật lại"], ["Schedule shutdown", "Hẹn tắt máy"]],
      [["Small batches", "Lô nhỏ"], ["Results per hour", "Kết quả mỗi giờ"], ["Increase batch size", "Tăng cỡ lô"]],
      [["Repeated failures", "Lỗi lặp lại"], ["Work lost per restart", "Việc mất mỗi lần chạy lại"], ["Save checkpoints", "Lưu điểm kiểm"]]),
    p("When larger batches make the nightly job finish sooner, check whether the machine actually shuts down earlier. If the rental still ends at the same hour, the speedup has bought time for other work, but the bill stays the same.",
      "Khi gom lô lớn hơn giúp tác vụ ban đêm xong sớm, bạn xem máy có thực sự tắt sớm hơn không. Nếu giờ trả máy vẫn như cũ, phần thời gian tiết kiệm được có thể dành cho việc khác nhưng hoá đơn vẫn giữ nguyên."),
    h("What if the provider takes the machine back?",
      "Nếu nhà cung cấp thu hồi máy thì sao?"),
    p("A spot instance is interruptible capacity offered under terms that can make it cheaper than regular capacity. It suits jobs that can resume after interruption. A checkpoint saves the state needed to continue, including the optimiser and position in the data. Keep it on storage that survives the loss of the instance.",
      "Máy spot là năng lực tính toán có thể bị thu hồi với điều kiện giá có thể rẻ hơn máy thường. Nó hợp với tác vụ có thể chạy tiếp sau khi bị ngắt. Điểm kiểm lưu trạng thái cần để tiếp tục, gồm bộ tối ưu và vị trí trong dữ liệu. Giữ điểm kiểm trên kho vẫn tồn tại khi mất máy."),
    p("Could LabFlow wait for a warning before saving? AWS gives roughly two minutes’ notice for a Spot interruption on a best-effort basis, with no guarantee. The exercise below allows 0.1 hour, or six minutes, for a checkpoint. Save periodically and use the warning to stop accepting work, since the machine could disappear before a new checkpoint finishes.",
      "LabFlow có thể đợi cảnh báo rồi mới lưu không? AWS cố gắng báo trước khoảng hai phút khi thu hồi máy spot nhưng không đảm bảo. Bài tập bên dưới dành 0,1 giờ, tức sáu phút, cho một điểm kiểm. Bạn cần lưu định kỳ và dùng tín hiệu thu hồi để ngừng nhận việc vì máy có thể biến mất trước khi lưu xong."),
    p("Give each experiment an owner and an expiry time. A shutdown job should check for active work, preserve the files needed for the next session and record what it stopped. If a researcher needs a longer run, let them extend the expiry before training begins. This avoids relying on someone remembering to close a machine after a late experiment.",
      "Gán cho mỗi thí nghiệm một người phụ trách và giờ hết hạn. Tác vụ tắt máy cần kiểm tra việc đang chạy, giữ các tệp cần cho phiên sau và ghi lại đã dừng gì. Nếu người nghiên cứu cần chạy lâu hơn, cho phép họ gia hạn trước khi huấn luyện. Như vậy nhóm không phải trông chờ ai đó nhớ tắt máy sau thí nghiệm muộn."),
    p("When reviewing the month, compare the cost of idle machines with the cost of interrupted work. An aggressive shutdown policy can save rental hours and still make a team repeat expensive preparation. A short start-up test gives you a way to price that inconvenience before changing the schedule.",
      "Khi xem lại tháng, so tiền máy rảnh với tiền công việc bị gián đoạn. Chính sách tắt quá sớm có thể tiết kiệm giờ thuê nhưng khiến nhóm lặp lại khâu chuẩn bị đắt tiền. Thử khởi động ngắn giúp tính giá bất tiện đó trước khi đổi lịch."),
    loi("The team reports a low cost per prediction by counting every retry as new work. A failing job then appears more efficient as it repeats the same examples. Count unique completed outputs and keep retry costs in the numerator.",
      "Nhóm báo chi phí mỗi dự đoán thấp vì đếm mỗi lần thử lại thành việc mới. Tác vụ lỗi trông có vẻ hiệu quả hơn khi cứ lặp cùng ví dụ. Đếm đầu ra hoàn tất duy nhất và giữ tiền thử lại trong tử số."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use the row count from lesson 0.1 as the number of useful results. Assume eight hours of productive work, one interruption and a recovery delay of 0.2 hours. Checkpoint intervals are one, two and four productive hours.", "Dùng số dòng từ bài 0.1 làm số kết quả hữu ích. Giả sử có tám giờ làm việc, một lần gián đoạn và 0,2 giờ khôi phục. Khoảng cách điểm kiểm là một, hai và bốn giờ làm việc."],
    ["Charge 0.1 hours per scheduled checkpoint including the final save. Assume the interruption happens uniformly within an interval, so the average lost work is half an interval. Ignore additional saves during replay.", "Tính 0,1 giờ cho mỗi điểm kiểm theo lịch kể cả lần lưu cuối. Giả sử gián đoạn xuất hiện đều trong một khoảng nên trung bình mất nửa khoảng. Bỏ qua lượt lưu bổ sung khi làm lại."],
    ["Compare the three schedules at 1.5 invented units per hour with an uninterrupted eight-hour run at three units per hour. Add six fixed units to each and report the cost per thousand results.", "So ba lịch ở mức 1,5 đơn vị giả lập mỗi giờ với lượt tám giờ không gián đoạn giá ba đơn vị mỗi giờ. Cộng sáu đơn vị cố định vào mỗi phương án rồi báo chi phí mỗi nghìn kết quả."],
  ],
  giai: [
    chay(`from decimal import Decimal as D
import csv

with open("noshow.csv", encoding="utf-8") as source:
    n = sum(1 for _ in csv.DictReader(source))
for interval in (1, 2, 4):
    lost = D(interval) / 2
    hours = D(8) + D(8) / interval * D("0.1") + lost + D("0.2")
    total = hours * D("1.5") + 6
    print(interval, f"{hours:.2f}", f"{total:.2f}", f"{total*1000/n:.2f}")
print("regular", 8 * 3 + 6)`, `1 9.50 20.25 1.69
2 9.60 20.40 1.70
4 10.40 21.60 1.80
regular 30`, 'python'),
    p("For each interval the script estimates lost work as half that interval. It divides eight productive hours by the interval to count scheduled saves, then adds saving time, replay and recovery. The first row includes 0.8 hours of saving and half an hour of lost work. The next line prices those hours and the final print gives the regular bill.",
      "Với từng khoảng lưu, script ước tính thời gian mất bằng nửa khoảng đó. Nó chia tám giờ làm việc cho khoảng lưu để đếm số lần lưu theo lịch rồi cộng thời gian lưu, làm lại và khôi phục. Dòng đầu gồm 0,8 giờ lưu và nửa giờ việc bị mất. Dòng tiếp tính tiền số giờ ấy, còn lệnh in cuối cho tiền máy thường."),
    p("The hourly checkpoint is cheapest under these assumptions. A longer wait for replacement capacity could change the decision even if the rental bill stayed low. If the deadline is strict, compare completion times as well as the expected bill.",
      "Lưu mỗi giờ rẻ nhất theo giả định này. Chờ máy thay thế lâu hơn có thể đổi quyết định dù tiền thuê vẫn thấp. Nếu hạn hoàn thành nghiêm ngặt, so thời gian xong việc bên cạnh hoá đơn kỳ vọng."),
  ],
  tuKiem: [
    [["Why use completed predictions as the denominator?", "Vì sao dùng dự đoán hoàn tất làm mẫu số?"], ["The application benefits from usable results. Counting retries would make repeated work look like additional value.", "Ứng dụng hưởng lợi từ kết quả dùng được. Đếm lượt thử lại khiến việc lặp trông như tạo thêm giá trị."]],
    [["Can a larger machine reduce the bill?", "Máy lớn hơn có thể giảm tiền không?"], ["It can if the improvement in completion time outweighs its higher hourly rate. Measure the entire job to check that trade-off.", "Có thể nếu thời gian hoàn thành giảm đủ bù giá giờ cao hơn. Đo cả tác vụ để kiểm tra sự đánh đổi ấy."]],
    [["Why store checkpoints away from the instance?", "Vì sao lưu điểm kiểm ngoài máy thuê?"], ["The machine can disappear during an interruption. A separate durable copy gives the replacement worker a place to resume.", "Máy có thể biến mất khi bị ngắt. Bản sao bền vững ở nơi khác cho tiến trình thay thế chỗ để tiếp tục."]],
    [["Why verify the billing state after stopping?", "Vì sao kiểm trạng thái tính tiền sau khi tắt?"], ["Closing a notebook can leave the instance running. The provider’s resource state tells you whether the rental has actually ended.", "Đóng notebook có thể vẫn để máy chạy. Trạng thái tài nguyên phía nhà cung cấp cho biết lượt thuê đã thực sự kết thúc chưa."]],
  ],
  phongVan: [
    [["Where would you look for savings first?", "Bạn tìm khoản tiết kiệm ở đâu trước?"], ["“I’d match the rental timeline to useful jobs and look for long idle periods. If the machine sits unused overnight, I’d test a shutdown schedule and measure how much time the next startup adds.”", "“Em so lịch thuê với các tác vụ có ích rồi tìm quãng rảnh dài. Nếu máy bỏ không qua đêm, em thử lịch tắt và đo lần khởi động sau tốn thêm bao lâu.”"]],
    [["When would you avoid spot capacity?", "Khi nào bạn tránh dùng máy spot?"], ["“If an interruption can make us miss a customer deadline, I’d first test how quickly we can resume elsewhere. Without a reliable recovery path I’d budget for regular capacity for that job.”", "“Nếu gián đoạn có thể khiến nhóm trễ hẹn với khách, em sẽ thử xem chạy tiếp nơi khác nhanh đến đâu. Khi chưa có đường khôi phục đáng tin cậy, em tính ngân sách máy thường cho việc đó.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-11-4-nha-va-vps", "11.4 — A hybrid setup like this site: home GPU for heavy work, VPS for serving, tunnels in between", "11.4 — Kiến trúc lai như trang này: GPU ở nhà cho việc nặng, VPS để phục vụ, đường hầm ở giữa"),
  lien: [
    ["<a href=\"https://www.runpod.io/pricing\">RunPod · Pricing</a>", "<a href=\"https://www.runpod.io/pricing\">RunPod · Pricing</a>"],
    ["<a href=\"https://docs.runpod.io/pods/pricing\">RunPod · Storage</a>", "<a href=\"https://docs.runpod.io/pods/pricing\">RunPod · Storage</a>"],
    ["<a href=\"https://vast.ai\">Vast.ai</a>", "<a href=\"https://vast.ai\">Vast.ai</a>"],
    ["<a href=\"https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html\">AWS · Spot interruption notices</a>", "<a href=\"https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html\">AWS · Spot interruption notices</a>"],

    link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"),
    link("kubernetes", "k8s-10-2-chi-phi", "10.2 — The real cost of running Kubernetes", "10.2 — Chi phí thật của việc chạy Kubernetes"),
    link("deep-learning", "dl-7-3-gradient-accumulation", "7.3 — Gradient accumulation for larger effective batches", "7.3 — Gradient accumulation để mô phỏng batch lớn hơn"),
  ],
});
