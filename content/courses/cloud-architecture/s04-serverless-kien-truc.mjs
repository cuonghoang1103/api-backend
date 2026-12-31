import { bai, p, h, soDo, loi, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A customer pays for an order and sees a gateway timeout. The card has been charged, but there is no invoice. The team put one big Lambda function behind API Gateway and had it call three other functions in sequence. In this example the chain takes 35 seconds and the gateway gives up at 29. You’ll redesign the flow so the customer can check progress and a retry cannot charge the card twice.",
    "Khách thanh toán xong thì thấy lỗi hết thời gian chờ. Tiền đã trừ mà chưa có hoá đơn. Đội đặt API Gateway phía trước một hàm Lambda lớn gọi đồng bộ nối tiếp ba hàm Lambda khác. Trong ví dụ này chuỗi mất 35 giây, cổng ngắt ở giây 29. Bạn sẽ thiết kế lại luồng để khách xem được tiến độ và thử lại không bị trừ tiền hai lần."],
  noiDung: [
    h("The entrance, the noticeboard and the conductor",
      "Quầy lễ tân, bảng tin và nhạc trưởng"),
    p("Picture a reception desk that checks tickets, counts arrivals and directs visitors. Amazon API Gateway handles incoming HTTP requests or WebSocket connections. A station announcement tells several departments that a train has arrived. EventBridge plays that role for events. Step Functions acts as the conductor, deciding which step to run next and what to do if it fails. Lambda workers handle individual tasks.",
      "API Gateway là quầy lễ tân ở sảnh toà nhà, kiểm tra vé và dẫn khách vào đúng cửa. EventBridge là bảng tin phát thanh nhà ga: tàu tới phát một tin, các bộ phận tự nghe và tự xử lý. Step Functions là nhạc trưởng cầm đũa chỉ huy: bước nào chạy trước, bước nào rẽ nhánh, bước nào hỏng phải thử lại. Amazon API Gateway nhận yêu cầu HTTP hoặc kết nối WebSocket. Mỗi hàm Lambda giống người thợ được gọi tới làm một việc cụ thể."),
    p("For a simple endpoint, consider an HTTP API with a JWT authorizer that checks the signed token issued by an identity provider such as Cognito. If you need usage plans or direct WAF integration, examine REST APIs. A WebSocket API can push progress updates over an open connection. Check the capabilities of the exact API type before designing the security controls.",
      "Với điểm cuối đơn giản, bạn có thể dùng HTTP API kiểm tra thẻ có chữ ký (JWT) do dịch vụ danh tính như Cognito cấp. Nếu cần gói sử dụng hoặc tích hợp trực tiếp WAF thì xem REST API. WebSocket cho phép đẩy tiến độ qua kết nối đang mở. Đội cần đối chiếu tính năng từng loại trước khi chọn cách bảo vệ."),
    loi("The team adds a forwarding function because every API seems to need one. It pays for a cold start and another execution, then pays again while the outer function waits. Where the API type supports direct integration, send the request to SQS, EventBridge or Step Functions with a narrowly scoped role. Keep code where business rules require it.",
      "Đội thêm hàm chuyển tiếp vì nghĩ API nào cũng phải có hàm. Họ chịu độ trễ khởi động nguội và trả thêm tiền chạy, kể cả lúc hàm ngoài ngồi chờ. Nếu loại API hỗ trợ tích hợp trực tiếp, bạn có thể gửi tới SQS, EventBridge hoặc Step Functions bằng vai trò giới hạn quyền. Mã xử lý nghiệp vụ vẫn cần ở nơi có quy tắc riêng."),
    h("Who needs to hear about an order?",
      "Ai cần biết đơn hàng đã tạo?"),
    p("The order service publishes an event to a business event bus. A bus is a shared channel where rules match the source, event type and fields in the message. Keep business traffic separate from the default bus that receives AWS service events. A rule could send only orders above one million to a review queue. A different rule could notify the warehouse about every order.",
      "Dịch vụ đơn hàng phát sự kiện lên trục nghiệp vụ (event bus). Quy tắc trên trục đối chiếu nguồn, loại sự kiện và các trường trong tin. Đội tách luồng nghiệp vụ khỏi trục mặc định nhận sự kiện dịch vụ AWS. Một quy tắc có thể đưa đơn trên một triệu vào hàng đợi duyệt, quy tắc khác báo kho mọi đơn."),
    p("SNS broadcasts a notification to subscribers. SQS lets competing workers pull jobs when they have capacity, with possible redelivery. EventBridge selects destinations using the contents of a JSON event. Give each receiving service its own queue so that a maintenance window for email leaves inventory processing free to continue. A dead-letter queue helps keep failed messages available for inspection.",
      "SNS phát thông báo tới các bên đăng ký. SQS cho các máy lấy việc khi còn sức xử lý và có thể giao lại tin. EventBridge chọn đích theo nội dung JSON. Mỗi dịch vụ nhận có hàng đợi riêng nên lúc bảo trì gửi thư, kho vẫn xử lý được. Hàng đợi lỗi giúp giữ tin để điều tra."),
    p("Archiving events and replaying them after a fix can recover missed work. First check which consumers will see the replay. If a consumer sends a receipt whenever it sees an order, it needs a record of receipts already sent. In LabFlow the same issue arises when replaying a grading event after a notification outage.",
      "Lưu sự kiện (archive) rồi phát lại (replay) sau khi sửa lỗi giúp xử lý phần việc bị bỏ sót. Đội cần biết dịch vụ nào nhận được lượt phát lại. Nếu cứ thấy đơn là gửi biên nhận thì phải ghi nhận biên nhận nào đã gửi. LabFlow cũng gặp chuyện này khi phát lại sự kiện chấm bài sau sự cố thông báo."),
    h("What happens when shipping fails?",
      "Nếu giao hàng thất bại thì sao?"),
    p("Step Functions stores the current step of a workflow in a managed state machine. Its JSON language is called Amazon States Language (ASL). A Task invokes a worker or writes a record. Choice selects a branch, Parallel runs several branches together, Map repeats work over a collection and Wait pauses until a time or interval has passed.",
      "Step Functions giữ bước hiện tại của quy trình trong máy trạng thái quản lý sẵn. Ngôn ngữ JSON mô tả luồng gọi là Amazon States Language (ASL). Task gọi hàm hoặc ghi dữ liệu, Choice chọn nhánh, Parallel chạy song song và Map lặp qua danh sách. Riêng Wait dùng để chờ tới một thời điểm hoặc hết một khoảng thời gian."),
    p("A Retry rule can give a temporary network failure another chance with increasing delays. Catch sends a failed step to a recovery branch. Imagine booking a flight, a hotel and a car. If the car booking fails, you may need to cancel the other two reservations separately. This sequence of local changes and compensating actions is called a saga.",
      "Retry cho phép thử lại lỗi mạng tạm thời với khoảng chờ tăng dần. Catch đưa bước thất bại sang nhánh phục hồi. Ví dụ bạn giữ vé máy bay, đặt phòng rồi đặt xe. Nếu không đặt được xe, bạn có thể phải huỷ riêng hai đơn trước. Chuỗi thay đổi cục bộ và hành động bồi hoàn gọi là Saga."),
    p("Consider a temporary failure when reserving stock. A policy with three retries can issue four calls in total, including the original. On the last failure, the workflow should stop before charging the card. If the failure occurs after payment, the recovery branch needs the payment reference and the exact amount to return.",
      "Giả sử giữ hàng gặp lỗi tạm thời. Chính sách cho thử lại ba lần có thể gọi tổng cộng bốn lượt tính cả lượt đầu. Nếu vẫn lỗi, quy trình phải dừng trước khi trừ tiền. Nếu lỗi xuất hiện sau thanh toán, nhánh phục hồi cần mã giao dịch và số tiền chính xác phải trả lại."),
    p("An order reserves stock, charges the card and creates a shipping label. If shipping fails permanently after a confirmed charge, refund the customer and release the stock. A timeout at the bank leaves the outcome unknown. Look up the payment using the same order key before deciding whether to retry or refund. Each action needs its own idempotency key so a repeated message has the same effect as one delivery.",
      "Đơn hàng lần lượt giữ kho, thu tiền rồi tạo vận đơn. Nếu giao hàng thất bại sau khi đã thu tiền, đội hoàn tiền rồi trả hàng vào kho. Nếu ngân hàng hết thời gian chờ, đội chưa biết tiền đã trừ hay chưa. Cần tra theo mã đơn trước khi quyết định thử lại hay hoàn tiền. Mỗi thao tác dùng khoá chống trùng (idempotency key) riêng để xử lý lặp vẫn chỉ có hiệu lực một lần."),
    h("Two ways to coordinate",
      "Hai cách phối hợp"),
    p("With choreography, each service listens for an event and acts on its own. Adding a subscriber is easy, but a long chain can become hard to trace. With orchestration, a conductor knows the sequence and records where the process stopped. Use the state machine inside the order domain and publish the outcome for other domains. LabFlow can orchestrate grading and then announce the result to analytics and email.",
      "Với vũ đạo (choreography), mỗi dịch vụ nghe sự kiện rồi tự xử lý. Thêm bên nhận thì dễ nhưng chuỗi dài khó lần theo. Với điều phối (orchestration), nhạc trưởng biết thứ tự và ghi lại chỗ dừng. Đội dùng máy trạng thái trong miền đơn hàng rồi phát kết quả cho các miền khác. LabFlow có thể điều phối chấm bài rồi báo kết quả cho bên thống kê và gửi thư."),
    soDo("A[API Gateway] --> B[EventBridge]\n  B --> C[SQS]\n  C --> D[Workflow starter]\n  D --> E[Step Functions]\n  E --> F[Workers]",
      "A[API Gateway] --> B[EventBridge]\n  B --> C[SQS]\n  C --> D[Bộ khởi chạy]\n  D --> E[Step Functions]\n  E --> F[Máy xử lý]"),
    h("Give the customer a ticket",
      "Đưa khách thẻ nhận kết quả"),
    p("For a payment saga, AWS also offers Lambda durable functions. You write the workflow in code and Lambda checkpoints completed steps. A durable execution can span up to a year, with no compute charge for suspended waits. An interrupted step may run again, so keep the idempotency keys. Step Functions makes the branches easy to inspect in a diagram and integrates directly with many AWS services.",
      "Với Saga thanh toán, AWS còn có Lambda durable functions. Bạn viết quy trình bằng mã, Lambda lưu mốc cho các bước đã xong. Một lượt thực thi có thể kéo dài tới một năm, thời gian tạm dừng để chờ không tính phí tính toán. Bước bị gián đoạn có thể chạy lại nên vẫn cần khoá chống trùng. Step Functions giúp đội xem các nhánh trên sơ đồ và gọi trực tiếp nhiều dịch vụ AWS."),
    p("Before deploying, budget for gateway calls, state transitions, data transfers and any capacity kept warm. Compare the gateway integration timeout with the function execution limit and the workflow deadline. For REST APIs the default upper limit is 29 seconds. Regional and private APIs can request a higher limit, potentially at the cost of a lower regional throttle quota. Edge-optimized APIs cannot raise it. A longer wait still leaves the customer staring at a spinner. A three-minute report can fit inside a function and still outlast the gateway. Express suits short workflows, while Standard can wait for approval and retain an execution history. Check the delivery guarantees and limits for each mode.",
      "Trước khi triển khai, đội cần tính phí lượt gọi cổng, chuyển trạng thái, truyền dữ liệu và giữ ấm. Bạn so thời gian chờ tích hợp của cổng với giới hạn chạy hàm và thời hạn quy trình. Với REST API, trần mặc định là 29 giây. Loại Regional và private có thể xin tăng, nhưng có thể phải giảm hạn mức tốc độ gọi của cả vùng. Loại edge-optimized không tăng được. Dù tăng trần, khách vẫn phải ngồi nhìn vòng xoay. Báo cáo ba phút có thể chạy kịp trong hàm mà vẫn quá hạn cổng. Express hợp luồng ngắn, Standard có thể chờ duyệt và giữ lịch sử thực thi. Đội cần đối chiếu giới hạn và bảo đảm giao việc của từng chế độ."),
    p("A busy tea shop gives you a vibrating ticket after taking your order. Return HTTP 202 with a job ID after durable acceptance. The browser can poll a protected status endpoint or receive an update over WebSocket. For work that exceeds the function limit, a supported callback integration can start a container job and wait for a task token. Store large files in S3 and pass references between steps.",
      "Quán trà sữa đông khách nhận đơn xong thì đưa thẻ rung báo số. Sau khi nhận việc chắc chắn, API trả HTTP 202 kèm mã công việc. Trình duyệt hỏi trạng thái qua điểm cuối có kiểm tra quyền hoặc nhận tin qua WebSocket. Nếu việc dài hơn giới hạn hàm, tích hợp gọi lại có thể chạy container rồi chờ mã tác vụ (task token). Tệp lớn lưu ở S3, các bước chỉ truyền tham chiếu."),
    h("Count the work between calls",
      "Tính cả phần việc giữa các lượt gọi"),
    p("A reviewer can follow the order ID from the gateway response to the workflow history and the publication record. A successful event submission alone does not show that a subscriber finished its work. Check the consumer’s result and its dead-letter queue. For LabFlow, the student should see a recorded grade even if the notification is delayed.",
      "Người duyệt có thể lần mã đơn từ phản hồi của cổng tới lịch sử quy trình và bản ghi phát tin. Gửi sự kiện thành công chưa cho biết bên nhận đã làm xong. Đội cần kiểm tra kết quả xử lý và hàng đợi lỗi của bên nhận. Với LabFlow, học viên vẫn phải xem được điểm đã lưu dù thông báo đến muộn."),
    p("Imagine a video monitor that sends each frame between services and pays for every state transition. At a steady frame rate, those small charges add up quickly. A continuous worker can win under sustained load. Include NAT gateways and provisioned concurrency in the estimate. Validate incoming events, restrict each function’s role and keep output files away from the input trigger to avoid a loop.",
      "Giả sử hệ thống giám sát video chuyển từng khung hình giữa các dịch vụ và trả tiền mỗi lần chuyển trạng thái. Khi luồng hình chạy liên tục, các khoản phí nhỏ cộng lại rất nhanh. Khi tải đều, máy xử lý liên tục có thể rẻ hơn. Đội cần tính cả NAT và phần giữ ấm. Kiểm tra dữ liệu sự kiện, giới hạn quyền từng hàm và tách nơi ghi kết quả khỏi nguồn kích hoạt để tránh vòng lặp."),
  ],
  phut: 30,
  viec: [
    ["Draw a direct API integration that starts a workflow and returns 202. Add stock reservation, payment, PDF generation and an event. Mark each compensation.","Vẽ API tích hợp trực tiếp để khởi chạy quy trình và trả 202. Thêm bước giữ hàng, thu tiền, tạo PDF và phát sự kiện. Đánh dấu từng bước bồi hoàn."],
    ["Test the rule below with values of 500,000 and 500,001. Explain what the rule actually controls.","Thử quy tắc dưới đây với giá trị 500.000 và 500.001. Giải thích quy tắc thực sự kiểm soát gì."],
    ["For 200 million transitions assume 3 units per million for Standard, 160 total for Express and 140 for a container. Compare costs and identify a reason to choose Standard anyway.","Với 200 triệu lượt chuyển, giả sử Standard tốn 3 đơn vị mỗi triệu, Express tổng cộng 160 và container 140. So chi phí và tìm lý do vẫn chọn Standard."],
  ],
  giai: [
    p("Use the order ID as the job reference and a separate key for each action. A confirmed payment failure releases stock. If PDF generation fails permanently and the business requires cancellation, refund then release stock. A failed publication can be retried from a durable record without repeating payment.",
      "Dùng mã đơn làm mã công việc, mỗi thao tác có khoá riêng. Nếu xác nhận thu tiền thất bại thì trả hàng về kho. Nếu không tạo được PDF và nghiệp vụ yêu cầu huỷ thì hoàn tiền rồi trả hàng. Phát tin lỗi có thể thử lại từ bản ghi bền vững mà không thu tiền lần nữa."),
    p("The pattern below matches only the second value when the event type also matches. It routes events and leaves authorization to other controls. The example is for reading only and has not been run on AWS.",
      "Mẫu dưới chỉ khớp giá trị thứ hai nếu đúng loại sự kiện. Nó định tuyến tin, không chặn truy cập. Mẫu chỉ để đọc hiểu, chưa chạy trên AWS."),
    mau("json", `{
  "detail-type": [
    "OrderCreated"
  ],
  "detail": {
    "amount": [
      {
        "numeric": [
          ">",
          500000
        ]
      }
    ]
  }
}`),
    p("Standard costs 200 × 3 = 600 units. The container wins by 20 over Express under these assumptions. A required approval lasting days could justify Standard, while a short workflow may fit Express after checking retry semantics and the cost of execution time.",
      "Standard tốn 200 × 3 = 600 đơn vị. Theo giả định, container rẻ hơn Express 20 đơn vị. Nếu phải chờ duyệt nhiều ngày thì có lý do chọn Standard. Luồng ngắn có thể dùng Express sau khi kiểm tra cách thử lại và phí thời gian chạy."),
  ],
  tuKiem: [
    [["Does a 504 prove payment failed?","Lỗi 504 có chứng minh thanh toán thất bại không?"],
      ["The gateway timed out while waiting for a response. The bank may already have charged the card, so look up the transaction before retrying.","Cổng hết thời gian chờ phản hồi. Ngân hàng có thể đã trừ tiền, nên cần tra giao dịch trước khi thử lại."]],
    [["Why put SQS after EventBridge?","Vì sao đặt SQS sau EventBridge?"],
      ["The rule selects the interested service. Its queue lets that service process a burst at its own pace and retain work during maintenance.","Quy tắc chọn dịch vụ cần nhận. Hàng đợi giúp dịch vụ ấy xử lý theo sức mình và giữ việc lúc bảo trì."]],
    [["What happens if the refund fails?","Nếu hoàn tiền thất bại thì sao?"],
      ["Record the outstanding compensation and alert an operator. Reconcile against the payment provider before retrying with the same refund key.","Đội ghi lại khoản chưa hoàn và báo người trực. Trước khi thử lại với cùng khoá hoàn tiền, cần đối chiếu bên thanh toán."]],
    [["Can a 202 response promise completion?","Mã 202 có bảo đảm hoàn thành không?"],
      ["It acknowledges acceptance. The client needs the job reference and a way to learn whether processing eventually succeeded or failed.","Mã này xác nhận đã nhận việc. Khách cần mã công việc và cách xem kết quả cuối cùng."]],
  ],
  phongVan: [
    [["How would you split a long order workflow?","Bạn chia quy trình đặt hàng dài thế nào?"],
      ["I’d orchestrate stock and payment together because I need to know what to undo. Once the order is settled I’d publish an event so email and analytics can work independently.","Em sẽ điều phối kho và thanh toán cùng nhau vì cần biết bước nào phải hoàn tác. Khi đơn đã chốt em phát sự kiện để gửi thư và thống kê chạy độc lập."]],
    [["How would you investigate an expensive function?","Bạn điều tra một hàm tốn tiền thế nào?"],
      ["I’d compare execution time with useful work and look for calls that just wait on other functions. Then I’d check for repeated input events and price a direct integration or a continuous worker using the same workload.","Em sẽ so thời gian chạy với phần việc hữu ích và tìm lượt chỉ ngồi chờ hàm khác. Sau đó em kiểm tra tin đầu vào lặp rồi tính giá tích hợp trực tiếp hoặc máy chạy liên tục với cùng tải."]],
  ],
  tiep: link('cloud-architecture', 'cloudarch-4-4-gia-may', "Compare processor architectures and the cost of completed work.", "So kiến trúc bộ xử lý và chi phí cho mỗi việc hoàn thành."),
  lien: [
    link("cloud-aws", "aws-8-1-lambda", "Cloud AWS · Lambda", "Cloud AWS · Lambda"),
    link("cloud-aws", "aws-9-1-sqs", "Cloud AWS · SQS", "Cloud AWS · SQS"),
    link("cloud-aws", "aws-9-3-eventbridge", "Cloud AWS · EventBridge", "Cloud AWS · EventBridge"),
  ],
});
