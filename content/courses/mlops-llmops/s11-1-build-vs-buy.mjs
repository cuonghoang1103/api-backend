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
    p("The reader takes the month from each booking timestamp and the counter adds one for that month. Since the whole file comes from 2026, the month alone identifies the period. Adding July and August gives 5,951 training rows, while September contributes 2,880 validation rows. The last line combines October with the partial November for monitoring.",
      "Trình đọc lấy tháng từ mốc đặt phòng rồi bộ đếm cộng một cho tháng ấy. Vì cả tệp thuộc năm 2026 nên chỉ cần tháng là biết giai đoạn nào. Cộng tháng bảy và tám được 5.951 dòng huấn luyện, còn tháng chín có 2.880 dòng kiểm định. Dòng cuối gộp tháng mười với phần tháng mười một để giám sát."),
    p("In October, LabFlow began allowing reservations up to thirty days ahead instead of seven. A platform trial should preserve the split and show that a later run can be compared with the September baseline. Ask each candidate platform to reproduce the same counts and identify the data revision behind them.",
      "Tháng mười, LabFlow bắt đầu cho đặt trước tới ba mươi ngày thay vì bảy. Lượt thử nền tảng cần giữ cách chia và cho thấy có thể so lần chạy sau với mốc tháng chín. Yêu cầu từng nền tảng tái tạo đúng số đếm và chỉ ra phiên bản dữ liệu đứng sau chúng."),
    h("Where each option earns a trial",
      "Khi nào đáng thử từng lựa chọn?"),
    p("The services below are for reading only, untested. Amazon SageMaker AI is the ML service within the wider Amazon SageMaker family. Google now redirects the Vertex AI page to Gemini Enterprise Agent Platform. Check the linked page for the current service names and migration details before planning a move.",
      "Các dịch vụ dưới đây chỉ để đọc hiểu, chưa chạy. Amazon SageMaker AI là dịch vụ ML trong nhóm sản phẩm rộng hơn mang tên Amazon SageMaker. Trang Vertex AI của Google hiện chuyển hướng sang Gemini Enterprise Agent Platform. Trước khi lên kế hoạch chuyển, bạn mở trang gốc bên dưới để xem tên dịch vụ và chi tiết chuyển đổi hiện hành."),
    bang([["Option", "Lựa chọn"], ["Team situation", "Hoàn cảnh nhóm"], ["Trial question", "Câu hỏi khi thử"]],
      ["Amazon SageMaker AI", ["Existing AWS operations", "Đã vận hành trên AWS"], ["Can the job reuse approved storage access?", "Tác vụ dùng lại quyền truy cập kho đã duyệt được không?"]],
      [["Vertex AI (now in Google’s Gemini Enterprise Agent Platform)", "Vertex AI (Google nay đặt trong Gemini Enterprise Agent Platform)"], ["Teams working in Google Cloud", "Nhóm làm việc trên Google Cloud"], ["Can we trace a run to its data?", "Truy được lượt chạy về dữ liệu không?"]],
      ["Databricks", ["Shared lakehouse and ML teams", "Nhóm ML dùng chung lakehouse"], ["Can a model follow a table revision?", "Model có theo được phiên bản bảng?"]],
      ["Azure ML", ["Existing Azure identity controls", "Đã quản lý danh tính trên Azure"], ["Can reviewers approve without training access?", "Người duyệt ký được khi không có quyền huấn luyện?"]],
      [["Open source", "Mã nguồn mở"], ["Small team with operating time", "Nhóm nhỏ có thời gian vận hành"], ["Who restores the registry?", "Ai khôi phục registry?"]]),
    p("A small team can keep experiment records in MLflow and schedule a Python job. What happens when three teams need to run at once? Someone has to handle the queue, decide who can publish and answer calls when a job fails. A managed platform can save time if it already recognises the team’s identities and storage permissions. If a platform team already covers those jobs, sharing an open-source stack may cost less.",
      "Nhóm nhỏ có thể dùng MLflow lưu hồ sơ thí nghiệm rồi hẹn giờ chạy Python. Nếu ba nhóm cùng muốn chạy thì sao? Phải có người quản lý hàng đợi, quyết định ai được phát hành và xử lý khi tác vụ lỗi. Nền tảng quản lý sẵn có thể tiết kiệm thời gian nếu dùng được danh tính và quyền truy cập kho mà nhóm đã có. Nếu đội nền tảng đã đảm nhiệm các việc ấy, dùng chung bộ mã nguồn mở có thể ít tốn tiền hơn."),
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
    p("The script counts 12,000 rows, then divides each workload by 1,000. Integer division works because every copy contains exactly twelve complete batches. The two cost lines start at 280 and 148 units, and the managed option adds one extra unit per batch. That closes the gap at 132 batches. At ten copies the managed service still costs twelve units less.",
      "Script đếm 12.000 dòng rồi chia từng mức tải cho 1.000. Phép chia lấy phần nguyên dùng được vì mỗi bản sao có đúng mười hai lô đầy. Hai dòng tính tiền bắt đầu ở 280 và 148 đơn vị, dịch vụ quản lý sẵn tốn thêm một đơn vị mỗi lô. Đến 132 lô thì san bằng chênh lệch. Với mười bản sao, dịch vụ quản lý sẵn vẫn rẻ hơn mười hai đơn vị."),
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
  tiep: link("mlops-llmops", "mlops-11-2-gpu-k8s", "11.2 — GPUs on Kubernetes: device plugin, GPU Operator, MIG and time-slicing", "11.2 — GPU trên Kubernetes: device plugin, GPU Operator, MIG và chia thời gian"),
  lien: [
    ["<a href=\"https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html\">Amazon SageMaker AI</a>", "<a href=\"https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html\">Amazon SageMaker AI</a>"],
    ["<a href=\"https://docs.cloud.google.com/gemini/platform\">Google · Gemini Enterprise Agent Platform</a>", "<a href=\"https://docs.cloud.google.com/gemini/platform\">Google · Gemini Enterprise Agent Platform</a>"],

    link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"),
    link("cloud-architecture", "cloudarch-10-2-platform-engineering", "10.2 — Platform engineering and the internal developer platform", "10.2 — Platform engineering và nền tảng nội bộ cho lập trình viên"),
    link("spark-lakehouse", "spark-lh-6-1-metadata", "6.1 — Iceberg’s metadata tree: metadata.json, manifest lists, manifests and data files", "6.1 — Cây metadata của Iceberg: metadata.json, manifest list, manifest và file dữ liệu"),
  ],
});
