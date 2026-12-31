import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow prepares tomorrow’s reminder list at midnight. At breakfast a user changes a booking and the screen still shows the old risk score. You’ll decide when to compute a prediction, how to keep it fresh and what to do when two updates arrive in the wrong order.", "LabFlow chuẩn bị danh sách nhắc lịch ngày mai vào nửa đêm. Sáng ra có người sửa lượt đặt nhưng màn hình vẫn hiện điểm rủi ro cũ. Bạn sẽ chọn lúc tính dự đoán, cách giữ điểm đủ mới và cách xử lý khi hai lần cập nhật tới sai thứ tự."],
  noiDung: [
    h("Three deadlines for one model",
      "Ba thời hạn cho cùng một model"),
    p("Suppose the same booking appears on a staff list, an edit screen and a reminder queue. Each feature needs a score, but only the edit screen needs it before the user can see the result of saving. That deadline tells us when to perform inference, the work of applying a trained model to new inputs.",
      "Giả sử cùng một lượt đặt xuất hiện trong danh sách nhân viên, màn hình sửa lịch và hàng chờ nhắc. Cả ba nơi đều cần điểm, nhưng chỉ màn hình sửa lịch cần điểm trước khi người dùng thấy kết quả lưu. Thời hạn ấy giúp ta chọn lúc suy luận (inference), tức lúc áp model đã huấn luyện vào đầu vào mới."),

    p("For the morning list, a batch job can score all eligible bookings together and write the results into a table. The application reads by booking identifier instead of calling a model for every page view. That saves repeated work when the same list is opened often, but a booking created just after the job finishes must wait for another run.",
      "Với danh sách buổi sáng, công việc theo lô (batch) chấm chung các lượt đủ điều kiện rồi ghi vào bảng. Ứng dụng tra theo mã lượt đặt thay vì gọi model mỗi lần mở trang. Cách này đỡ tính lại khi nhiều người mở cùng danh sách, nhưng lượt đặt vừa tạo sau khi chạy xong phải chờ đợt sau."),
    p("For the edit screen, online inference means calculating the score as part of the request. The browser sends an edit, the application obtains current features and the prediction API returns a result before the screen updates. The entire chain has to fit within the time the user is willing to wait.",
      "Với màn hình sửa lịch, suy luận trực tuyến (online) tính điểm ngay trong yêu cầu. Trình duyệt gửi thay đổi, ứng dụng lấy đặc trưng mới nhất rồi API dự đoán trả kết quả trước khi màn hình cập nhật. Cả chuỗi phải xong trong thời gian người dùng chịu chờ."),
    p("For changes that should reach the reminder queue within a few seconds, streaming inference processes a sequence of events as they arrive. The edit can finish before the score is ready, and a background consumer updates the stored prediction. This works when the next action can tolerate a short delay.",
      "Với thay đổi cần tới hàng đợi nhắc lịch trong vài giây, suy luận theo luồng (streaming) xử lý chuỗi sự kiện khi chúng tới. Việc sửa lịch có thể xong trước khi có điểm, còn tiến trình đọc ở nền cập nhật dự đoán đã lưu. Cách này hợp khi hành động kế tiếp chấp nhận trễ một chút."),
    p("What if the LabFlow assistant needs a minute to read a manual? With asynchronous inference the caller submits a job and receives an identifier for checking back later, or gets a webhook, a notification sent to an agreed endpoint. This works for long language model calls, image generation and document processing, while a quick booking score gains little from making the caller poll repeatedly.",
      "Nếu trợ lý LabFlow cần một phút đọc tài liệu thì sao? Với suy luận bất đồng bộ, bên gọi gửi việc rồi nhận mã để hỏi lại sau hoặc nhận webhook, tức thông báo gửi tới địa chỉ đã thoả thuận. Cách này hợp với lời gọi model ngôn ngữ dài, tạo ảnh và đọc tài liệu, còn điểm đặt phòng tính nhanh thì bắt khách hỏi lại chỉ thêm phiền."),
    soDo("A[Booking change] --> B[Event stream] --> C[Feature lookup] --> D[Prediction] --> E[Versioned table]", "A[Đổi lượt đặt] --> B[Luồng sự kiện] --> C[Tra đặc trưng] --> D[Dự đoán] --> E[Bảng có phiên bản]"),
    bang([["Pattern", "Kiểu"], ["Deadline in this example", "Hạn trong ví dụ"], ["Main cost", "Chi phí chính"]],
      [["Batch", "Theo lô"], ["Before the morning list opens", "Trước khi mở danh sách sáng"], ["Scoring rows that nobody reads", "Chấm cả dòng chẳng ai đọc"]],
      [["Online", "Trực tuyến"], ["Before the edit screen responds", "Trước khi màn hình sửa phản hồi"], ["Capacity for peak traffic", "Đủ công suất lúc cao điểm"]],
      [["Streaming", "Theo luồng"], ["Within seconds of an update", "Vài giây sau thay đổi"], ["Keeping consumers and state available", "Duy trì tiến trình đọc và trạng thái"]],
      [["Asynchronous", "Bất đồng bộ"], ["After a submitted job finishes", "Khi việc đã gửi hoàn tất"], ["Tracking job status and delivery", "Theo dõi trạng thái và giao kết quả"]]),
    h("How stale is the answer?",
      "Câu trả lời cũ tới đâu?"),
    p("A nightly job that finishes at midnight can be nearly a day behind by the next run. Store the time of the input snapshot, the booking revision and the model version with each score. The time of the latest table write alone can make an old prediction appear fresh after a retry.",
      "Công việc mỗi đêm xong lúc nửa đêm có thể chậm gần một ngày trước lần chạy tiếp theo. Bạn lưu thời điểm chụp đầu vào, số lần sửa lượt đặt và phiên bản model cùng từng điểm. Chỉ nhìn lúc ghi bảng gần nhất thì dự đoán cũ có thể trông như mới sau một lần thử lại."),
    p("For the online path, decide how to handle an unavailable feature service. A stale score may be acceptable for a staff overview if the interface shows its age. For a new decision that requires current facts, return an unavailable result and let the booking proceed without the optional risk display.",
      "Với đường trực tuyến, bạn quyết định trước cách xử lý khi dịch vụ đặc trưng không dùng được. Điểm cũ có thể chấp nhận được trên trang tổng quan của nhân viên nếu giao diện ghi rõ tuổi dữ liệu. Với quyết định mới cần dữ kiện hiện tại, bạn báo chưa có điểm và cho phép đặt phòng tiếp mà tạm bỏ phần hiển thị rủi ro."),
    p("A streaming pipeline adds a different source of delay. If events arrive faster than the consumer can process them, the backlog grows and the stored scores fall behind. Monitor the age of the oldest outstanding event as well as the number waiting, since a small queue can still contain a very old request.",
      "Đường theo luồng có nguồn gây trễ khác. Khi sự kiện tới nhanh hơn tiến trình đọc xử lý được, hàng đợi dài ra và điểm lưu ngày càng chậm. Bạn theo dõi tuổi sự kiện cũ nhất còn chờ cùng số lượng đang đợi, vì hàng ngắn vẫn có thể chứa yêu cầu rất cũ."),
    h("What happens when an event repeats?",
      "Sự kiện lặp lại thì sao?"),
    p("Kafka can carry booking changes to consumers that read and process them independently of the application. Use the booking identifier to route related events consistently and give each edit a revision that increases. A retry can then repeat an earlier event without undoing a more recent score.",
      "Kafka có thể chuyển thay đổi lượt đặt tới các tiến trình tiêu thụ (consumer) đọc và xử lý độc lập với ứng dụng. Bạn dùng mã lượt đặt để định tuyến nhất quán các sự kiện liên quan rồi cấp số sửa đổi (revision) tăng dần cho từng lần sửa. Nhờ vậy việc thử lại có thể lặp sự kiện cũ mà không làm mất điểm mới hơn."),
    p("An idempotent operation leaves the same result after a repeated call. In this case a conditional write accepts a score only if its revision is newer than the stored one. Make the comparison and write atomic in the database, because two workers can otherwise both read the same old revision and overwrite each other.",
      "Thao tác có tính lũy đẳng (idempotent) cho cùng kết quả khi gọi lặp lại. Ở đây lệnh ghi có điều kiện chỉ nhận điểm nếu số sửa đổi mới hơn bản đã lưu. Bạn gộp phép so và ghi thành thao tác nguyên tử trong cơ sở dữ liệu, vì hai tiến trình có thể cùng đọc số cũ rồi ghi đè nhau."),
    p("There is also a cost to keeping a prediction around. If a cancellation removes a booking from the active list, a delayed scoring job must not bring it back. Store the cancellation revision and reject writes for earlier revisions, then expire obsolete records only after the replay window closes.",
      "Giữ dự đoán cũng có cái giá riêng. Nếu huỷ phòng đã xoá một lượt khỏi danh sách đang dùng thì công việc chấm điểm tới muộn không được đưa nó trở lại. Bạn lưu số sửa đổi khi huỷ và từ chối ghi bản cũ hơn, rồi chỉ dọn bản ghi hết hạn sau khi hết thời gian có thể phát lại."),
    loi("A team assumes the last event received must contain the newest booking because the stream normally arrives in order. An old job finishes late and replaces the correct prediction. Compare revisions at the destination and keep the model release separate from the booking revision.",
      "Có đội nghĩ sự kiện nhận sau cùng chắc chứa lượt đặt mới nhất vì luồng thường tới đúng thứ tự. Công việc cũ xong muộn lại thay mất dự đoán đúng. Bạn so số sửa đổi ở nơi ghi và quản lý bản phát hành model riêng với lần sửa lượt đặt."),
    p("The consumer example in <a href=\"/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer\">4.2 — Idempotent consumers</a> covers replay in a messaging system. For prediction work, also consider the case where the booking is unchanged but a new model needs to score it again. Use a separate release identifier or rebuild the table under a new version and switch readers when it is complete.",
      "Ví dụ tiến trình đọc ở <a href=\"/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer\">4.2 — Consumer idempotent</a> giải thích cách xử lý khi nhận lại thông điệp. Với dự đoán còn có trường hợp lượt đặt giữ nguyên nhưng model mới cần chấm lại. Bạn dùng mã phát hành riêng hoặc dựng bảng dưới phiên bản mới rồi chuyển bên đọc sang khi bảng hoàn tất."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> to score three bookings in one call. Write down what you expect to happen when the first booking’s reminder flag changes.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> để chấm ba lượt trong một lần gọi. Viết ra điều bạn dự đoán sẽ xảy ra khi cờ đã nhắc của lượt đầu đổi."],
    ["Save the solution as patterns.py and run python patterns.py. Follow the stored revision after each event and compare the result with the score returned by the online path.", "Lưu lời giải thành patterns.py rồi chạy python patterns.py. Theo dõi số sửa đổi đã lưu sau từng sự kiện rồi so kết quả với điểm trả về theo đường trực tuyến."],
    ["Remove the revision comparison in a local copy and run again. Explain which stale value survives, then describe how to handle a new release with the same booking revision.", "Bỏ phép so số sửa đổi trong bản chép cục bộ rồi chạy lại. Giải thích giá trị cũ nào còn lại và mô tả cách xử lý bản phát hành mới khi lượt đặt chưa đổi."],
  ],
  giai: [
    chay(`from lab import fit, sep, features
model = fit()[0]
rows = sep.head(3)
table = dict(zip(rows.booking_id, model.predict_proba(rows[features])[:, 1]))
first = rows.iloc[0]
key = first.booking_id
changed = rows.head(1).copy()
changed["reminded"] = 1 - first.reminded
online = model.predict_proba(changed[features])[0, 1]
print("batch", len(table), f"{table[key]:.4f}")
print("online", f"{online:.4f}")
state = {key: (1, table[key])}
for revision, score in [(2, online), (2, online), (1, table[key])]:
    if revision > state[key][0]:
        state[key] = (revision, score)
    print("event", revision, "stored", state[key][0], f"{state[key][1]:.4f}")`,
      `batch 3 0.1847
online 0.2990
event 2 stored 2 0.2990
event 2 stored 2 0.2990
event 1 stored 2 0.2990`, 'python'),
    p("The script fits the logistic model, takes three September rows and calls predict_proba once. Pairing the booking identifiers with column one of the result gives us a lookup table for absences. The next lines copy the first row and reverse the reminder flag, so a fresh call for the same identifier now returns 0.2990 instead of the stored 0.1847.",
      "Script huấn luyện model logistic, lấy ba dòng tháng 9 rồi gọi predict_proba một lần. Ghép mã lượt đặt với cột chỉ số một của kết quả cho ta bảng tra xác suất vắng. Mấy dòng tiếp theo chép lượt đầu rồi đảo cờ đã nhắc, nên lần gọi mới cho cùng mã trả 0,2990 thay vì 0,1847 đã lưu."),

    p("The state dictionary models a table that already contains revision one. Revision two replaces it, the duplicate leaves it alone and the late revision one fails the comparison. Without the guard, the final event restores the old score and the table looks current to a reader who checks only its write time.",
      "Từ điển state mô phỏng bảng đã có lần sửa thứ nhất. Lần hai thay thế nó, bản trùng giữ nguyên còn lần một tới muộn trượt phép so. Nếu bỏ điều kiện, sự kiện cuối khôi phục điểm cũ và người chỉ nhìn giờ ghi sẽ tưởng bảng đã cập nhật."),
    p("This is a local simulation of event delivery and storage. A live Kafka consumer and database writes are reading material here and have not been run. For a real migration, build a second table and replay edits since the snapshot before switching the application to it.",
      "Đây là mô phỏng chuyển sự kiện và lưu trữ trên máy. Tiến trình đọc Kafka thật và lệnh ghi cơ sở dữ liệu là phần đọc hiểu, chưa chạy. Khi chuyển bản thật, bạn dựng bảng thứ hai rồi áp lại các lần sửa kể từ lúc chụp trước khi cho ứng dụng đọc bảng mới."),
  ],
  tuKiem: [
    [["When would you prefer a batch job?", "Khi nào nên chọn chạy theo lô?"], ["Choose it when the result is needed at a known time and the input changes slowly enough. A single run can prepare many results for cheap reads throughout the day.", "Bạn chọn khi biết trước lúc cần kết quả và đầu vào thay đổi đủ chậm. Một lượt chạy chuẩn bị được nhiều kết quả để đọc nhanh cả ngày."]],
    [["Why can online inference be slower than the model call?", "Vì sao suy luận trực tuyến chậm hơn lần gọi model?"], ["It includes fetching features, validating inputs and returning the result. A fast classifier cannot compensate for a slow database query on every request.", "Nó gồm cả việc lấy đặc trưng, kiểm đầu vào và trả kết quả. Bộ phân loại nhanh cũng khó bù cho truy vấn cơ sở dữ liệu chậm ở mỗi yêu cầu."]],
    [["What does the booking revision protect against?", "Số sửa đổi bảo vệ ta trước điều gì?"], ["It identifies the order of edits independently of processing time. A delayed score for an older edit can be discarded even if it arrives last.", "Nó xác định thứ tự chỉnh sửa độc lập với thời gian xử lý. Điểm cho lần sửa cũ có thể bị loại dù tới cuối cùng."]],
    [["Why monitor the age of a stream backlog?", "Vì sao theo dõi tuổi hàng đợi?"], ["The number waiting tells you how much work is queued. Age tells you whether the oldest booking has already missed its deadline.", "Số lượng cho biết bao nhiêu việc đang chờ. Tuổi cho biết lượt cũ nhất đã trễ hẹn chưa."]],
  ],
  phongVan: [
    [["How would you serve a dashboard and a booking form?", "Bạn phục vụ trang tổng quan và biểu mẫu đặt phòng thế nào?"], ["“I’d precompute the dashboard and show its snapshot time. For the form I’d call the predictor only if a fresh score changes what the user can do, and I’d give that call a deadline.”", "“Em tính trước cho trang tổng quan và hiện thời điểm chụp dữ liệu. Với biểu mẫu em chỉ gọi bộ dự đoán nếu điểm mới thay đổi được việc người dùng làm, rồi đặt hạn cho lần gọi ấy.”"]],
    [["How would you avoid duplicate reminders on replay?", "Bạn tránh gửi trùng lời nhắc khi phát lại thế nào?"], ["“I’d separate scoring from sending. I’d make the score write conditional on revision and give the sender a unique key for each intended reminder so replaying the same event cannot send it twice.”", "“Em tách việc chấm điểm khỏi gửi thư. Em ghi điểm có điều kiện theo lần sửa và cho bên gửi một khoá duy nhất cho mỗi lời nhắc dự kiến để nhận lại sự kiện cũng không gửi hai lần.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-2-cong-cu-phuc-vu", "5.2 — FastAPI vs BentoML vs Triton vs KServe", "5.2 — FastAPI vs BentoML vs Triton vs KServe"),
  lien: [link("kafka", "kafka-4-2-idempotent-consumer", "4.2 — Idempotent consumers", "4.2 — Consumer idempotent"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
