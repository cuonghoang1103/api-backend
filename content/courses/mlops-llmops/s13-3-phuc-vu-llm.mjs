import { bai, h, p, loi, bang, link, soDo } from './_chung.mjs';

export const bai133 = bai({
  lead: ["A student asks LabFlow about a room just as the home machine shuts down. The booking application is still online, but the assistant’s primary model has vanished. Your task is to design a route for a small open model and demonstrate what happens to the student’s request when a backup route is allowed, unavailable or too expensive.", "Một sinh viên hỏi LabFlow về phòng đúng lúc máy nhà tắt. Ứng dụng đặt phòng vẫn trực tuyến nhưng model chính của trợ lý đã biến mất. Bạn cần thiết kế tuyến cho model mở cỡ nhỏ và trình diễn chuyện gì xảy ra với yêu cầu khi tuyến dự phòng được phép, không sẵn sàng hoặc quá đắt."],
  noiDung: [
    h("Choose a model you can account for", "Chọn model mà bạn giải trình được"),
    p("Start with the question the assistant must answer. A room lookup needs a short response based on current evidence, while a summary of a long policy may need more context. Select one primary task for the pilot and define the maximum input and output sizes you intend to support.", "Bạn bắt đầu từ câu hỏi trợ lý phải trả lời. Tra phòng cần phản hồi ngắn dựa trên bằng chứng hiện tại, còn tóm tắt quy định dài có thể cần nhiều ngữ cảnh. Chọn một tác vụ chính cho đợt thử rồi xác định kích thước đầu vào và đầu ra tối đa dự kiến hỗ trợ."),
    p("For your proposed open model, record the release identifier, the source of the weights, the license you would need to review and the serving format. Check support for your intended language and ability to follow the response contract from lesson 13.1. Keep the evaluation cases independent of the model selection process wherever possible.", "Với model mở đề xuất, bạn ghi mã bản phát hành, nguồn trọng số, giấy phép cần xem và định dạng phục vụ. Kiểm khả năng hỗ trợ ngôn ngữ dự kiến và tuân thủ hợp đồng phản hồi ở bài 13.1. Khi có thể, giữ các ca đánh giá độc lập với quá trình chọn model."),
    p("vLLM is the proposed inference engine on the home GPU. It runs the model and handles concurrent requests, so the server needs room for both the model weights and the working memory used during generation. Use the sizing lesson below to justify your proposed workload and list measurements that would still require actual hardware.", "vLLM là engine suy luận đề xuất trên GPU máy nhà. Nó chạy model và xử lý yêu cầu đồng thời nên máy chủ cần chỗ cho trọng số lẫn bộ nhớ làm việc khi sinh câu. Bạn dùng bài chọn cỡ bên dưới để giải trình tải dự kiến rồi liệt kê số đo vẫn cần phần cứng thật."),
    p("Before a real deployment, keep the vLLM port off the public Internet. The <code>--api-key</code> option does not protect every route. On your drawing, mark the boundary that prevents a client from bypassing the gateway and reaching the inference server directly.", "Trước khi dựng thật, bạn giữ cổng vLLM ngoài tầm truy cập từ Internet. Tuỳ chọn <code>--api-key</code> không khoá mọi đường dẫn. Trên sơ đồ, bạn đánh dấu ranh giới ngăn máy khách đi vòng qua gateway để tới thẳng máy chủ suy luận."),
    h("What can the gateway decide?", "Gateway có thể quyết định gì?"),
    p("LiteLLM is the proposed gateway for routing requests to the primary model and a backup API. A fallback is a second path that can handle a request when the original path fails. Decide which failures qualify and what the gateway should do when the user’s data may only be processed locally.", "LiteLLM là gateway đề xuất để định tuyến yêu cầu tới model chính và API dự phòng. Chuyển dự phòng (fallback) là dùng đường thứ hai xử lý yêu cầu khi đường ban đầu hỏng. Bạn quyết định lỗi nào đủ điều kiện và gateway nên làm gì khi dữ liệu người dùng chỉ được phép xử lý tại chỗ."),
    p("In 2026 malicious code appeared in LiteLLM releases twice, first in 1.82.7 and 1.82.8 and later in 1.107.0. A build that automatically fetched a new release could therefore pick up code the team had never reviewed. Before installing, pin the approved version and its hash, and check the project’s security notices.", "Năm 2026, mã độc xuất hiện trong các bản phát hành LiteLLM hai lần, đầu tiên ở 1.82.7 và 1.82.8, sau đó ở 1.107.0. Vì vậy bản dựng tự lấy phiên bản mới có thể kéo về mã đội chưa từng duyệt. Trước khi cài, bạn ghim đúng phiên bản đã duyệt cùng mã băm rồi xem thông báo bảo mật của dự án."),
    soDo(`Q[Question] --> G[Gateway decision]
  G --> H[Home vLLM]
  G --> B[Backup API if permitted]
  G --> S[Limited response]`, `Q[Câu hỏi] --> G[Quyết định tại gateway]
  G --> H[vLLM máy nhà]
  G --> B[API dự phòng nếu được phép]
  G --> S[Phản hồi giới hạn]`),
    p("The sketch leaves a choice about timing. A request may have waited for most of its deadline before the gateway learns that the home model is unavailable. Record how much time is left for the backup and what the caller sees if the remaining time is insufficient.", "Sơ đồ còn để ngỏ cách xử lý thời gian. Yêu cầu có thể đã đợi gần hết hạn khi gateway biết model máy nhà không sẵn sàng. Bạn ghi còn bao nhiêu thời gian cho tuyến dự phòng và bên gọi thấy gì nếu thời gian còn lại không đủ."),
    p("Now imagine that two students use the same model route, but only one question contains private information. Does the gateway’s <code>fallbacks</code> configuration select a backup by model name or by data sensitivity? Use the extra row below to show how your design handles the private request when the primary route fails.", "Giờ bạn hình dung hai sinh viên dùng cùng tuyến model nhưng chỉ một câu hỏi chứa thông tin riêng. Cấu hình <code>fallbacks</code> của gateway chọn tuyến dự phòng theo tên model hay độ nhạy cảm của dữ liệu? Bạn dùng dòng bổ sung bên dưới để chỉ cách thiết kế xử lý yêu cầu kín khi tuyến chính hỏng."),
    bang(
      [["Scenario", "Tình huống"],["Allowed destination", "Đích được phép"],["Remaining time", "Thời gian còn lại"],["Expected response", "Phản hồi dự kiến"]],
      [["Home available", "Máy nhà sẵn sàng"],["…", "…"],["…", "…"],["…", "…"]],
      [["Home offline", "Máy nhà tắt"],["…", "…"],["…", "…"],["…", "…"]],
      [["Private request fails on the primary route", "Yêu cầu kín bị lỗi ở tuyến chính"], ["…", "…"], ["…", "…"], ["…", "…"]],
      [["Local-only content", "Nội dung chỉ xử lý tại chỗ"],["…", "…"],["…", "…"],["…", "…"]],
      [["Partial response sent", "Đã gửi một phần phản hồi"],["…", "…"],["…", "…"],["…", "…"]],
      [["Both routes unavailable", "Cả hai tuyến ngừng"],["…", "…"],["…", "…"],["…", "…"]],
    ),
    h("Two limits that answer different questions", "Hai giới hạn trả lời hai câu hỏi khác nhau"),
    p("A rate limit controls how often a caller can start work during a time window. A spending cap controls the amount the system is willing to commit over a billing period. A handful of long questions can exhaust a budget even when every caller stays below the request limit.", "Giới hạn tần suất (rate limit) kiểm soát số lần bên gọi có thể bắt đầu việc trong một khoảng thời gian. Trần chi phí kiểm soát số tiền hệ thống sẵn sàng cam kết trong kỳ tính phí. Vài câu dài có thể tiêu hết ngân sách dù mọi bên gọi đều dưới giới hạn số yêu cầu."),
    p("Use a fictional budget expressed in points. Define a price for each route and decide how to account for an attempt that timed out without reporting usage. State whether the gateway counts the fallback as another user request or another attempt within the original request, and justify the choice.", "Bạn dùng ngân sách giả lập tính bằng điểm. Đặt giá mỗi tuyến và quyết định cách tính lượt hết thời gian chờ mà không báo mức dùng. Nêu gateway tính chuyển dự phòng là yêu cầu người dùng mới hay lượt thử khác trong yêu cầu gốc rồi giải thích lựa chọn."),
    loi("A team enables fallback for every error because it wants the assistant to remain available. A request rejected by the first route for lack of permission then reaches another provider. Separate the decision to allow processing from the decision to retry a failed operation.", "Đội bật chuyển dự phòng cho mọi lỗi vì muốn trợ lý luôn sẵn sàng. Yêu cầu bị tuyến đầu từ chối vì thiếu quyền sau đó lại tới nhà cung cấp khác. Bạn tách quyết định cho phép xử lý khỏi quyết định thử lại thao tác bị lỗi."),
    h("Rehearse a disconnect during a reply", "Diễn tập mất kết nối giữa câu trả lời"),
    p("The first words of an answer have already reached the student when the connection disappears. A second model may produce a different answer using the same evidence. Specify how your interface marks an interrupted response and what the student can do next without mistaking two fragments for one verified answer.", "Những chữ đầu đã đến sinh viên thì kết nối biến mất. Model thứ hai có thể trả lời khác dù cùng bằng chứng. Bạn quy định giao diện đánh dấu phản hồi bị ngắt thế nào và người dùng có thể làm gì tiếp để không hiểu nhầm hai đoạn là một câu đã xác minh."),
    p("A separate test should cover the moment the home machine becomes available again. Decide how the gateway will recognize recovery and how quickly it should return traffic to the primary route. Keep enough evidence to tell whether the first request after recovery actually used the intended model.", "Một phép thử riêng cần bao quát lúc máy nhà trở lại. Bạn quyết định cách gateway nhận biết phục hồi và tốc độ chuyển lưu lượng về tuyến chính. Giữ đủ bằng chứng để biết yêu cầu đầu sau phục hồi có thực dùng model dự kiến không."),
    h("What would justify opening the route?", "Điều gì đủ để mở tuyến?"),
    p("The lab manager asks for a demonstration using the busiest hour you expect during the pilot. Write down the number of conversations, the typical number of turns and the largest allowed question. Explain how you will distinguish an application queue from a delay inside the inference server when looking at the timings.", "Người quản lý lab muốn xem trình diễn với giờ đông nhất dự kiến trong đợt thử. Bạn ghi số hội thoại, số lượt hỏi thường gặp và câu hỏi dài nhất được phép. Giải thích khi xem thời gian, bạn sẽ phân biệt hàng đợi ứng dụng với độ trễ bên trong máy chủ suy luận như thế nào."),
    p("Plan separate checks for the two model routes. A fallback that returns a syntactically valid response may still omit the room notice that the student needs. Decide which fields and which factual claims must agree with the source before the backup qualifies for the same task.", "Bạn lập phép kiểm riêng cho hai tuyến model. Tuyến dự phòng trả phản hồi đúng cú pháp vẫn có thể bỏ thông báo phòng mà sinh viên cần. Hãy quyết định trường nào và khẳng định thực tế nào phải khớp nguồn trước khi tuyến dự phòng đủ điều kiện cho cùng tác vụ."),
    p("The reviewer will ask what happens when several students arrive at once just before the daily budget resets. Include a boundary case in the demonstration and describe which clock defines the new day. Record the outcomes of requests started before the boundary and completed afterward.", "Người duyệt sẽ hỏi chuyện gì xảy ra khi nhiều sinh viên đến cùng lúc ngay trước khi ngân sách ngày được đặt lại. Bạn đưa ca sát ranh giới vào trình diễn và mô tả đồng hồ nào xác định ngày mới. Ghi kết quả yêu cầu bắt đầu trước ranh giới nhưng hoàn tất sau đó."),
  ],
  phut: 40,
  may: true,
  duAn: true,
  viec: [
    ["Spend ten minutes choosing the proposed model and drawing the routing policy. Fill out the scenario table with your own deadlines and allowed destinations. Include a safe response for a student who cannot receive a generated answer.", "Bạn dành mười phút chọn model đề xuất rồi vẽ chính sách định tuyến. Điền bảng tình huống với hạn chờ và đích được phép do bạn chọn. Thêm phản hồi an toàn cho sinh viên không nhận được câu do model sinh."],
    ["Use fifteen minutes to build a local Python simulation with two functions standing in for the model endpoints. Give each function a configurable outcome and simulated duration. Use a fixed sequence of requests and a controlled clock so the same inputs can be replayed without waiting for real time to pass.", "Bạn dùng mười lăm phút dựng mô phỏng Python cục bộ với hai hàm thay endpoint model. Cho mỗi hàm kết quả và thời lượng giả lập có thể cấu hình. Dùng chuỗi yêu cầu cố định và đồng hồ kiểm soát được để chạy lại cùng đầu vào mà không phải đợi thời gian thật."],
    ["Use the remaining time to simulate a shutdown, a privacy restriction, a burst that reaches the rate limit and a request that would exceed the budget. Run twice and compare decisions, attempt counts and remaining points. Document how you know that a prohibited route received no request.", "Dùng thời gian còn lại mô phỏng tắt máy, giới hạn riêng tư, đợt yêu cầu chạm giới hạn tần suất và một yêu cầu sẽ vượt ngân sách. Chạy hai lần rồi so quyết định, số lần thử và điểm còn lại. Ghi cách bạn biết tuyến bị cấm không nhận yêu cầu nào."],
  ],
  giai: [
    h("Hints for the demonstration", "Gợi ý trình diễn"),
    p("The vLLM, GPU, LiteLLM and paid API path is for design review only and has not been run here. Keep the simulation local and use fictional responses. A successful simulation demonstrates your routing decisions, while actual throughput and compatibility remain questions for a later hardware trial.", "Đường vLLM, GPU, LiteLLM và API thuê chỉ để đọc hiểu thiết kế, chưa chạy ở đây. Bạn giữ mô phỏng cục bộ và dùng phản hồi giả lập. Mô phỏng thành công chứng minh quyết định định tuyến, còn thông lượng và tương thích thực tế cần thử phần cứng sau."),
    bang(
      [["Criterion", "Tiêu chí"],["Evidence to submit", "Bằng chứng nộp"],["Points", "Điểm"]],
      [["Model selection", "Chọn model"],["Source and sizing assumptions", "Nguồn và giả định dung lượng"],["4", "4"]],
      [["Routing", "Định tuyến"],["Primary and backup decisions", "Quyết định chính và dự phòng"],["4", "4"]],
      [["Privacy", "Riêng tư"],["Prohibited route test", "Phép thử tuyến bị cấm"],["4", "4"]],
      [["Resource controls", "Kiểm tài nguyên"],["Rate and spending tests", "Thử tần suất và chi phí"],["4", "4"]],
      [["Recovery", "Phục hồi"],["Interrupted response and return to service", "Phản hồi ngắt và trở lại phục vụ"],["4", "4"]],
    ),
    h("Score your own work out of 20", "Tự chấm trên thang 20 điểm"),
    p("For each row, award one point for a stated requirement, one for an artifact that addresses it, one for a reproducible check and one for a recorded result with its limitations. A design-only component can earn the check point through a documented local simulation, provided the evidence clearly identifies what was simulated.", "Với mỗi dòng, bạn cho một điểm khi nêu yêu cầu, một điểm khi có sản phẩm đáp ứng, một điểm khi có phép kiểm tái hiện được và một điểm khi ghi kết quả kèm giới hạn. Thành phần chỉ thiết kế có thể nhận điểm kiểm qua mô phỏng cục bộ có tài liệu, miễn bằng chứng chỉ rõ phần nào được mô phỏng."),
    bang(
      [["Test", "Phép kiểm"],["Expected", "Mong đợi"],["Observed", "Quan sát"],["Evidence location", "Nơi giữ bằng chứng"]],
      [["Normal case", "Ca bình thường"],["…", "…"],["…", "…"],["…", "…"]],
      [["Failure case", "Ca lỗi"],["…", "…"],["…", "…"],["…", "…"]],
      [["Repeat after change", "Lặp sau thay đổi"],["…", "…"],["…", "…"],["…", "…"]],
    ),
  ],
  tuKiem: [
    [
      ["Which part of the workload determines memory needs?", "Phần nào của tải quyết định nhu cầu bộ nhớ?"],
      ["Point to the assumptions behind your sizing estimate. Identify what you would measure with real concurrent traffic.", "Bạn chỉ các giả định dùng ước lượng dung lượng. Xác định điều sẽ đo với lưu lượng đồng thời thật."],
    ],
    [
      ["When can the gateway use a backup?", "Khi nào gateway được dùng dự phòng?"],
      ["Find the conditions in your routing table. Explain how permission and remaining time affect the decision.", "Bạn tìm điều kiện trong bảng định tuyến. Giải thích quyền và thời gian còn lại ảnh hưởng quyết định thế nào."],
    ],
    [
      ["How do you know a rejected request stayed local?", "Bạn biết yêu cầu bị từ chối vẫn ở máy cục bộ thế nào?"],
      ["Show evidence from the simulated destination as well as the gateway. Explain what would change in a live test.", "Bạn đưa bằng chứng từ đích giả lập cùng gateway. Giải thích điều gì sẽ khác khi thử thật."],
    ],
    [
      ["What happens if a timeout hides a billable call?", "Nếu hết thời gian chờ che mất lượt tính phí thì sao?"],
      ["Describe how your ledger represents the unknown cost. Show how the next request uses the remaining budget.", "Bạn mô tả cách sổ biểu diễn phí chưa biết. Chỉ cách yêu cầu sau dùng ngân sách còn lại."],
    ],
  ],
  phongVan: [
    [
      ["Why did you choose this fallback policy?", "Vì sao bạn chọn chính sách dự phòng này?"],
      ["“I’d show you the cases where the backup improves availability and the ones where I deliberately keep it disabled. The distinction comes from the data and the time available to the caller.”", "“Em sẽ cho anh chị xem ca dự phòng giúp tăng khả năng phục vụ và ca em chủ động tắt tuyến ấy. Sự khác biệt nằm ở dữ liệu và thời gian bên gọi còn có.”"],
    ],
    [
      ["How would you validate the design on real hardware?", "Bạn xác minh thiết kế trên phần cứng thật thế nào?"],
      ["“I’d use the same fictional workload and compare the observed timings and memory use with my assumptions. I’d also repeat the disconnect drill before opening the route to users.”", "“Em dùng cùng tải giả lập rồi so thời gian và bộ nhớ quan sát với giả định. Em cũng diễn tập mất kết nối lại trước khi mở tuyến cho người dùng.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-13-4-giam-sat-eval', ["13.4 — Monitoring: drift reports, Langfuse traces, online evals and alerts", "13.4 — Giám sát: báo cáo drift, trace Langfuse, eval trực tuyến và cảnh báo"]),
  lien: [
    link('mlops-llmops', 'mlops-6-5-do-dac-gpu', ["6.5 — Measuring LLM serving: TTFT, TPOT, throughput — and sizing GPUs", "6.5 — Đo phục vụ LLM: TTFT, TPOT, thông lượng — và chọn cỡ GPU"]),
    link('mlops-llmops', 'mlops-6-6-gateway', ["6.6 — LLM gateways: LiteLLM, routing, fallbacks, rate limits and semantic caching", "6.6 — Gateway LLM: LiteLLM, định tuyến, dự phòng, giới hạn tần suất và cache ngữ nghĩa"]),
    link('mlops-llmops', 'mlops-9-5-chi-phi-llm', ["9.5 — LLM cost observability: cost per feature, per user, per request", "9.5 — Quan sát chi phí LLM: chi phí theo tính năng, theo người dùng, theo request"]),
  ],
});
