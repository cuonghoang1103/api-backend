import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai111 = bai({
  lead: ["LabFlow trains its absence predictor every month and runs a booking assistant every day. A new team wants a shared platform for both. You’ll use the booking history to specify a trial, compare managed services with an open-source stack and price the work that stays with your team.", "LabFlow huấn luyện lại model đoán vắng mặt mỗi tháng và chạy trợ lý đặt phòng hằng ngày. Một nhóm mới muốn có nền tảng chung cho cả hai. Bạn sẽ dùng lịch sử đặt phòng để thiết kế lượt thử, so dịch vụ quản lý sẵn với bộ công cụ mã nguồn mở và tính tiền phần việc nhóm vẫn phải làm."],
  noiDung: [
    h("Which work would the platform take over?",
      "Nền tảng sẽ nhận phần việc nào?"),
    p("An ML platform gives several teams a common way to run training, keep experiment records, approve model versions and serve predictions. The word “common” matters. If every team must build a different deployment script and ask a different person for access, you have bought computing capacity but still have the original coordination problem.",
      "Nền tảng ML cho nhiều nhóm một cách chung để chạy huấn luyện, giữ hồ sơ thí nghiệm, duyệt phiên bản model và phục vụ dự đoán. Chữ “chung” rất quan trọng. Nếu mỗi nhóm vẫn phải viết script triển khai riêng và xin quyền từ một người khác nhau, bạn đã mua năng lực tính toán nhưng vấn đề phối hợp vẫn còn."),
    p("Ask the operator to describe the last incident. Suppose an absence model started using a different feature definition after a scheduled job ran. The useful trial is to find the exact inputs, restore the previous model and show who approved the change. An impressive training dashboard matters less if nobody can do those three things.",
      "Hỏi người vận hành về sự cố gần nhất. Giả sử model đoán vắng bắt đầu dùng định nghĩa đặc trưng khác sau khi tác vụ theo lịch chạy. Lượt thử đáng làm là tìm đúng đầu vào, khôi phục model trước và chỉ ra ai duyệt thay đổi. Bảng huấn luyện đẹp cũng ít có giá trị nếu chẳng ai làm được ba việc ấy."),
    soDo("A[Booking snapshot] --> B[Training run]; B --> C[Evaluation]; C --> D[Approved model]; D --> E[Predictions]; E --> F[Compare later outcomes]",
      "A[Bản chụp lượt đặt] --> B[Lượt huấn luyện]; B --> C[Đánh giá]; C --> D[Model đã duyệt]; D --> E[Dự đoán]; E --> F[So với kết quả về sau]"),
    h("A small trial with real boundaries",
      "Lượt thử nhỏ có ranh giới rõ"),
    p("Use the synthetic LabFlow dataset from lesson 0.1, linked below. Put <code>noshow.csv</code> beside your Python script. Each row is a booking and <code>booked_at</code> records the time it was made. Use that time for the split so a later booking cannot influence earlier training.",
      "Dùng bộ dữ liệu LabFlow giả lập ở bài 0.1 liên kết bên dưới. Đặt <code>noshow.csv</code> cạnh script Python. Mỗi dòng là một lượt đặt, <code>booked_at</code> ghi lúc đặt. Dùng mốc đó để chia tập nhằm tránh lượt đặt về sau ảnh hưởng việc học trước đó."),
    chay(`import csv
from collections import Counter

with open("noshow.csv", encoding="utf-8") as source:
    counts = Counter(r["booked_at"][5:7] for r in csv.DictReader(source))
for month, count in sorted(counts.items()):
    print(month, count)
print("training", counts["07"] + counts["08"])
print("validation", counts["09"])
print("monitoring", counts["10"] + counts["11"])`, `07 2975
08 2976
09 2880
10 2976
11 193
training 5951
validation 2880
monitoring 3169`, 'python'),
    p("The counter groups rows by the two month digits in the timestamp. All rows come from 2026, so grouping by month alone works for this file. The first two months give 5,951 training rows and September gives 2,880 for validation. October and the partial November belong to a later monitoring period.",
      "Bộ đếm nhóm các dòng theo hai chữ số chỉ tháng trong mốc giờ. Mọi dòng đều thuộc năm 2026 nên chỉ nhóm theo tháng là đủ với tệp này. Hai tháng đầu cho 5.951 dòng huấn luyện, tháng chín có 2.880 dòng kiểm định. Tháng mười và một phần tháng mười một thuộc giai đoạn giám sát về sau."),
    p("In October, LabFlow began allowing reservations up to thirty days ahead instead of seven. A platform trial should preserve the split and show that a later run can be compared with the September baseline. Ask each candidate platform to reproduce the same counts and identify the data revision behind them.",
      "Tháng mười, LabFlow bắt đầu cho đặt trước tới ba mươi ngày thay vì bảy. Lượt thử nền tảng cần giữ cách chia và cho thấy có thể so lần chạy sau với mốc tháng chín. Yêu cầu từng nền tảng tái tạo đúng số đếm và chỉ ra phiên bản dữ liệu đứng sau chúng."),
    h("Where each option earns a trial",
      "Khi nào đáng thử từng lựa chọn?"),
    p("The service comparison below is for reading only, untested here. A managed service takes responsibility for part of the infrastructure under an agreed service boundary. Your team still owns the meaning of a booking, the acceptance thresholds and the decision to release a model.",
      "Phần so dịch vụ dưới đây chỉ để đọc hiểu, chưa chạy ở đây. Dịch vụ quản lý sẵn nhận trách nhiệm cho một phần hạ tầng theo phạm vi đã thoả thuận. Nhóm bạn vẫn chịu trách nhiệm về ý nghĩa của lượt đặt, ngưỡng chấp nhận và quyết định phát hành model."),
    bang([["Option", "Lựa chọn"], ["Team situation", "Hoàn cảnh nhóm"], ["Trial question", "Câu hỏi khi thử"]],
      ["Amazon SageMaker", ["Existing AWS operations", "Đã vận hành trên AWS"], ["Can the job reuse approved storage access?", "Tác vụ dùng lại quyền truy cập kho đã duyệt được không?"]],
      ["Vertex AI", ["Teams working in Google Cloud", "Nhóm làm việc trên Google Cloud"], ["Can we trace a run to its data?", "Truy được lượt chạy về dữ liệu không?"]],
      ["Databricks", ["Shared lakehouse and ML teams", "Nhóm ML dùng chung lakehouse"], ["Can a model follow a table revision?", "Model có theo được phiên bản bảng?"]],
      ["Azure ML", ["Existing Azure identity controls", "Đã quản lý danh tính trên Azure"], ["Can reviewers approve without training access?", "Người duyệt ký được khi không có quyền huấn luyện?"]],
      [["Open source", "Mã nguồn mở"], ["Small team with operating time", "Nhóm nhỏ có thời gian vận hành"], ["Who restores the registry?", "Ai khôi phục registry?"]]),
    p("A small team can begin with MLflow for experiment history and a scheduled Python job. As the number of teams grows, shared access, queues and on-call coverage become separate jobs. A managed platform may save time if it already fits the organisation’s identity and storage arrangements. An open-source stack may be attractive when an existing platform team can operate it for many groups.",
      "Nhóm nhỏ có thể bắt đầu bằng MLflow để giữ lịch sử thí nghiệm và tác vụ Python theo lịch. Khi số nhóm tăng, quyền truy cập chung, hàng đợi và trực sự cố trở thành những việc riêng. Nền tảng quản lý sẵn có thể tiết kiệm thời gian nếu phù hợp hệ thống danh tính và lưu trữ sẵn có. Bộ mã nguồn mở đáng cân nhắc khi đã có đội nền tảng vận hành được cho nhiều nhóm."),
    p("Now give the team a second task. Ask it to run a small batch of predictions from the approved model and to explain why a new candidate cannot serve them yet. A good platform makes the distinction visible through permissions and release records. If the only barrier is a note in a shared document, an automated job can still pick up the wrong file.",
      "Giờ giao nhóm việc thứ hai. Yêu cầu chạy lô dự đoán nhỏ từ model đã duyệt rồi giải thích vì sao ứng viên mới chưa được phép phục vụ. Nền tảng tốt thể hiện rõ sự khác biệt qua quyền và hồ sơ phát hành. Nếu rào cản duy nhất là ghi chú trong tài liệu chung, tác vụ tự động vẫn có thể lấy nhầm tệp."),
    p("The assistant adds a different requirement. Its release consists of a base model, an adapter and a conversation template. Ask the platform to keep those three versions together and restore them as a unit. The test exposes a gap if the registry can label a model file but cannot account for the template that changed its behaviour.",
      "Trợ lý đặt thêm yêu cầu khác. Một bản phát hành gồm model gốc, adapter và mẫu hội thoại. Yêu cầu nền tảng giữ ba phiên bản cùng nhau rồi khôi phục cả bộ. Phép thử sẽ lộ thiếu sót nếu registry chỉ gắn nhãn được tệp model mà không theo dõi được mẫu đã thay đổi hành vi của nó."),
    h("How hard would it be to leave?",
      "Muốn chuyển đi khó đến đâu?"),
    p("Vendor lock-in is the cost of switching after your workflow has come to depend on a provider. A model file may be portable while the approval history, scheduling rules and permissions are difficult to move. Ask for an export of one complete run and try reading it in a separate local environment.",
      "Khoá chặt nhà cung cấp (vendor lock-in) là chi phí chuyển đi khi quy trình đã phụ thuộc vào một bên. Tệp model có thể mang theo được còn lịch sử duyệt, quy tắc lập lịch và quyền lại khó chuyển. Yêu cầu xuất một lượt chạy trọn vẹn rồi thử đọc ở môi trường cục bộ riêng."),
    p("For LabFlow the minimum package contains the feature list, training window, code revision, model file, evaluation report and a record of the approval. Keep the test input and expected output alongside it. If another environment can reproduce one prediction, you have evidence for one part of the exit plan. Restoring access rules still needs its own trial.",
      "Với LabFlow, gói tối thiểu gồm danh sách đặc trưng, cửa sổ huấn luyện, bản mã, tệp model, báo cáo đánh giá và hồ sơ duyệt. Giữ đầu vào kiểm thử cùng kết quả mong đợi bên cạnh. Nếu môi trường khác tái tạo được một dự đoán, bạn có bằng chứng cho một phần kế hoạch chuyển đi. Khôi phục quy tắc truy cập vẫn cần lượt thử riêng."),
    p("For a managed option, ask how much it costs to move data between storage and training, how long experiment files are retained and what happens to an endpoint after the trial ends. For a self-hosted option, ask who will replace a failed disk and how long it takes to restore the catalogue. Put the answers in the same budget period so a one-time migration does not disappear into an hourly estimate.",
      "Với dịch vụ quản lý sẵn, hỏi chi phí chuyển dữ liệu giữa kho và nơi huấn luyện, thời gian giữ tệp thí nghiệm và chuyện gì xảy ra với điểm phục vụ sau lượt thử. Với phương án tự dựng, hỏi ai thay đĩa hỏng và mất bao lâu khôi phục danh mục. Đưa câu trả lời về cùng kỳ ngân sách để chi phí chuyển đổi một lần không biến mất trong ước tính theo giờ."),
    p("A useful decision record has a date for revisiting the choice. For example, the team could reopen the comparison when a fourth group joins or when recovery takes longer than the agreed window. That gives the original assumptions a practical test after the initial purchase.",
      "Hồ sơ quyết định nên có mốc xem lại. Chẳng hạn, nhóm có thể mở lại phép so khi nhóm thứ tư tham gia hoặc khi khôi phục lâu hơn khoảng đã thoả thuận. Như vậy các giả định ban đầu được kiểm bằng thực tế sau khi mua."),
    loi("The team prices self-hosting at the cost of a machine because the software is free to download. The first upgrade then takes two people away from model work for a week. Include maintenance, backup drills and time spent answering other teams’ questions in the comparison.",
      "Nhóm tính tiền tự dựng bằng giá máy vì phần mềm tải miễn phí. Lần nâng cấp đầu tiên kéo hai người khỏi công việc model suốt một tuần. Hãy tính cả bảo trì, diễn tập sao lưu và thời gian trả lời câu hỏi của nhóm khác vào phép so."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use the dataset from lesson 0.1 to count batches of 1,000 bookings. Treat one, ten and thirty copies of the dataset as three hypothetical monthly workloads.", "Dùng bộ dữ liệu bài 0.1 để đếm lô 1.000 lượt đặt. Coi một, mười và ba mươi bản sao bộ dữ liệu là ba mức việc giả định mỗi tháng."],
    ["For a self-hosted platform assume twenty staff hours at twelve units each, forty units for infrastructure and one unit per batch. For a managed platform assume four hours at the same rate, one hundred fixed units and two per batch. These are invented costs.", "Với nền tảng tự dựng, giả sử hai mươi giờ công giá mười hai đơn vị mỗi giờ, bốn mươi đơn vị hạ tầng và một đơn vị mỗi lô. Với nền tảng quản lý sẵn, giả sử bốn giờ công cùng giá, một trăm đơn vị cố định và hai đơn vị mỗi lô. Đây là chi phí giả lập."],
    ["Print the cheaper option for each workload and identify the batch count at which costs match. Name one assumption you would verify before committing.", "In phương án rẻ hơn ở từng mức việc và tìm số lô tại đó chi phí bằng nhau. Nêu một giả định cần xác minh trước khi cam kết."],
  ],
  giai: [
    chay(`import csv

with open("noshow.csv", encoding="utf-8") as source:
    batches = sum(1 for _ in csv.DictReader(source))
for copies in (1, 10, 30):
    jobs = copies * batches // 1000
    build = 20 * 12 + 40 + jobs
    buy = 4 * 12 + 100 + jobs * 2
    print(copies, jobs, build, buy, "build" if build < buy else "buy")`, `1 12 292 172 buy
10 120 400 388 buy
30 360 640 868 build`, 'python'),
    p("Each copy is exactly twelve full batches, so integer division works here. The fixed portions are 280 and 148 units. The managed option costs one extra unit per batch, which closes the gap after 132 batches. At ten copies the managed service is still cheaper by twelve units.",
      "Mỗi bản sao có đúng mười hai lô đầy nên chia lấy phần nguyên dùng được ở đây. Hai phần cố định là 280 và 148 đơn vị. Dịch vụ quản lý sẵn tốn thêm một đơn vị mỗi lô nên san bằng chênh lệch sau 132 lô. Với mười bản sao, dịch vụ ấy vẫn rẻ hơn mười hai đơn vị."),
    p("At thirty copies I would verify that twenty staff hours still cover the self-hosted workload. If each additional team needs help with access and release procedures, that assumption may fail. A trial with two teams can expose that cost earlier than a single-user demo.",
      "Với ba mươi bản sao, tôi sẽ kiểm tra liệu hai mươi giờ công còn đủ cho hệ thống tự dựng không. Nếu mỗi nhóm thêm đều cần hỗ trợ quyền truy cập và quy trình phát hành, giả định có thể sai. Thử với hai nhóm có thể làm lộ khoản đó sớm hơn trình diễn cho một người."),
  ],
  tuKiem: [
    [["What does a managed platform take over?", "Nền tảng quản lý sẵn nhận việc gì?"], ["It operates the infrastructure within the service boundary. The team still decides what data and model behaviour are acceptable.", "Nó vận hành hạ tầng trong phạm vi dịch vụ. Nhóm vẫn quyết định dữ liệu và hành vi model nào chấp nhận được."]],
    [["Why keep October out of training?", "Vì sao giữ tháng mười ngoài tập học?"], ["The booking window changed in October. Keeping that period separate lets us examine how the earlier model fares under the new policy.", "Cửa sổ đặt phòng đổi vào tháng mười. Giữ giai đoạn ấy riêng giúp xem model trước đó hoạt động thế nào dưới quy định mới."]],
    [["Why test an export?", "Vì sao thử xuất dữ liệu?"], ["A file download alone says little about whether a run can be reproduced. An independent reader exposes missing context and provider dependencies.", "Tải được tệp chưa nói được có lặp lại lượt chạy hay không. Đọc bằng môi trường độc lập giúp phát hiện ngữ cảnh thiếu và phụ thuộc nhà cung cấp."]],
    [["Why compare staff time?", "Vì sao so giờ công?"], ["Someone has to handle upgrades, incidents and permissions. Those hours consume capacity that could otherwise go to product work.", "Phải có người xử lý nâng cấp, sự cố và quyền truy cập. Những giờ ấy lấy đi năng lực có thể dành cho sản phẩm."]],
  ],
  phongVan: [
    [["How would you choose a platform for three small teams?", "Bạn chọn nền tảng cho ba nhóm nhỏ thế nào?"], ["“I’d ask all three teams to run the same booking example and restore the previous version. I’d compare how much operator help each needed, then price the recurring work using those observations.”", "“Em nhờ cả ba nhóm chạy cùng ví dụ đặt phòng rồi khôi phục bản trước. Em so lượng hỗ trợ vận hành từng nhóm cần rồi dùng quan sát đó để tính tiền phần việc lặp lại.”"]],
    [["How would you reduce dependence on a provider?", "Bạn giảm phụ thuộc nhà cung cấp thế nào?"], ["“I’d keep the data split, model package and evaluation record in formats we can read independently. Then I’d practise restoring one release elsewhere to find the dependencies that a checklist missed.”", "“Em giữ cách chia dữ liệu, gói model và hồ sơ đánh giá ở định dạng đọc độc lập được. Sau đó em tập khôi phục một bản ở nơi khác để tìm phụ thuộc mà danh sách kiểm bỏ sót.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-11-2-gpu-k8s", "11.2 — Scheduling GPU work on Kubernetes", "11.2 — Xếp lịch việc GPU trên Kubernetes"),
  lien: [
    link("mlops-llmops", "mlops-0-1-cai-dat", "LabFlow dataset and lab", "Dữ liệu LabFlow và phòng lab"),
    link("cloud-architecture", "cloudarch-10-2-platform-engineering", "Platform engineering", "Kỹ thuật nền tảng"),
    link("spark-lakehouse", "spark-lh-6-1-metadata", "Lakehouse metadata", "Thông tin bảng lakehouse"),
  ],
});
