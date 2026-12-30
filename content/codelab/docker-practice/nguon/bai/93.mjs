// 9.3
export default [
  {
    kind: "read",
    title: ["A late healthcheck", "Healthcheck đạt muộn"],
    terms: ["healthcheck"],
    story: ["A client checks a service once at startup. The service creates a ready file later. A tester reads both states after the service becomes healthy. The service and the client share a volume.", "Bên gọi kiểm tra dịch vụ một lần lúc khởi động. Dịch vụ tạo tệp báo sẵn sàng sau đó. Người kiểm thử xem hai trạng thái khi dịch vụ đã khoẻ. Dịch vụ và bên gọi dùng chung volume."],
    show: "c93a#doc",
    ask: ["Why did the first check fail?", "Vì sao phép kiểm đầu thất bại?"],
    options: [
      ["The client waited only for startup", "Bên gọi chỉ chờ khởi động"],
      ["The service never became healthy", "Dịch vụ chưa bao giờ khoẻ"],
      ["The check restarted the client", "Phép kiểm khởi động lại bên gọi"],
      ["The service exited before the client", "Dịch vụ thoát trước bên gọi"],
    ],
    answer: [
      ["The short dependency starts the client before the healthcheck passes. Its log records the missing file.", "Dạng phụ thuộc ngắn cho bên gọi chạy trước khi healthcheck đạt. Log ghi nhận lúc thiếu tệp."],
      ["The service eventually reports healthy and stays running. A healthcheck alone does not restart the client.", "Dịch vụ sau đó báo healthy và vẫn chạy. Healthcheck tự nó không bật lại bên gọi."],
      ["Use `service_healthy` when the consumer needs a readiness signal.", "Dùng `service_healthy` khi bên nhận cần tín hiệu sẵn sàng."],
    ],
    hints: [
      ["Read the dependency form.", "Đọc dạng phụ thuộc."],
      ["Compare startup and readiness.", "So lúc khởi động với lúc sẵn sàng."],
    ],
    mistakes: [
      ["You trust Started. Preparation continues.", "Bạn tin Started vì thấy lệnh thành công. Thật ra dịch vụ còn chuẩn bị."],
      ["You add restart. The race remains.", "Bạn thêm restart vì muốn chạy lại. Thật ra lỗi ban đầu vẫn có thể xảy ra."],
    ],
  },
  {
    kind: "predict",
    title: ["An early healthcheck failure", "Healthcheck hỏng sớm"],
    terms: ["healthcheck"],
    story: ["A service has the following health settings. One probe fails at second one and another succeeds at second three. Both finish before the timeout. The lab shows a separate run with other timing.", "Dịch vụ có thiết lập sức khoẻ như dưới đây. Một lần kiểm trượt ở giây thứ nhất và một lần đạt ở giây thứ ba. Cả hai đều xong trước hạn. Lab cho xem một lượt riêng với thời gian kiểm khác."],
    show: "start_period: 10s\nstart_interval: 1s\ninterval: 5s\ntimeout: 2s\nretries: 1",
    after: "c93a#doan",
    ask: ["What happens after the success?", "Điều gì xảy ra sau lượt thành công?"],
    options: [
      ["The service becomes healthy immediately", "Dịch vụ chuyển sang healthy ngay"],
      ["It waits until second ten", "Nó chờ đến giây thứ mười"],
      ["It remains unhealthy after the first failure", "Nó giữ trạng thái unhealthy sau lần lỗi đầu"],
      ["Docker restarts it once", "Docker khởi động lại nó một lần"],
    ],
    answer: [
      ["The first failure is within the grace period. A success ends startup protection early.", "Lỗi đầu nằm trong thời gian ân hạn. Một lần đạt kết thúc bảo vệ khởi động sớm."],
      ["The grace period is not a minimum wait. The ignored failure does not exhaust retries. A probe alone does not restart the service.", "Ân hạn không phải thời gian chờ tối thiểu. Lỗi được bỏ qua không dùng hết lượt thử. Phép kiểm không tự bật lại dịch vụ."],
      ["A short `start_interval` can detect readiness without polling that often forever. A probe timeout counts as a failure. After startup Docker uses the regular interval and counts consecutive failures.", "`start_interval` ngắn giúp phát hiện sẵn sàng mà không phải kiểm dày mãi. Phép kiểm quá hạn tính là lỗi. Sau khi khởi động, Docker dùng khoảng kiểm thường và đếm các lỗi liên tiếp."],
    ],
    hints: [
      ["Which failure counts?", "Lỗi nào được tính?"],
      ["What ends the grace period early?", "Điều gì kết thúc ân hạn sớm?"],
    ],
    mistakes: [
      ["You wait ten seconds. Success takes effect.", "Bạn chờ đủ mười giây vì nghĩ là thời gian tối thiểu. Thật ra phép đạt có hiệu lực ngay."],
      ["You count the first failure. It is within grace.", "Bạn đếm lỗi đầu vì thấy retries bằng một. Thật ra lỗi đó nằm trong ân hạn."],
    ],
  },
  {
    kind: "order",
    title: ["A database timeline", "Dòng thời gian cơ sở dữ liệu"],
    terms: ["healthcheck"],
    story: ["A tester wants timestamps for a cold start to plan a healthcheck. She begins recording events in another terminal, starts the project, checks TCP readiness and then reads the client log. The database is called `db` and the client is `api`.", "Người kiểm thử cần mốc thời gian khi khởi động nguội để đặt healthcheck. Bạn ấy bắt đầu ghi sự kiện ở terminal khác, chạy dự án, kiểm tra TCP rồi đọc log bên gọi. Cơ sở dữ liệu tên `db` và bên gọi tên `api`."],
    ask: ["Order these commands.", "Xếp các lệnh này."],
    steps: ["docker compose events --json", "docker compose up -d", "docker compose exec db pg_isready -h 127.0.0.1", "docker compose logs --timestamps api"],
    answer: [
      ["Events record startup and exit. The readiness check tests the TCP path the client needs.", "Sự kiện ghi lúc chạy và thoát. Phép kiểm sẵn sàng thử đường TCP mà bên gọi cần."],
      ["Starting the recorder late can miss events. A local socket can accept connections before the TCP service starts.", "Bật ghi muộn có thể bỏ sót sự kiện. Socket cục bộ có thể nhận kết nối trước khi TCP sẵn sàng."],
      ["Compare timestamps before blaming the client for an early refusal.", "So mốc thời gian trước khi quy lỗi từ chối sớm cho bên gọi."],
    ],
    hints: [
      ["Which command keeps running?", "Lệnh nào tiếp tục chạy?"],
      ["Which flag selects TCP?", "Cờ nào chọn TCP?"],
    ],
    mistakes: [
      ["You check the default socket. TCP may be down.", "Bạn kiểm socket mặc định vì thấy cơ sở dữ liệu trả lời. Thật ra TCP có thể chưa lên."],
      ["You record later. Early events may be lost.", "Bạn ghi sự kiện sau vì muốn xem lúc lỗi. Thật ra có thể mất mốc đầu."],
    ],
  },
  {
    kind: "manual",
    title: ["A file healthcheck", "Healthcheck dựa vào tệp"],
    terms: ["healthcheck"],
    story: ["The reader should start only when the source has prepared a file. Setup made a Compose file with a probe and a short dependency for `read`.", "Bên đọc chỉ được chạy khi nguồn đã chuẩn bị xong tệp. Script tạo tệp Compose có phép kiểm và phụ thuộc dạng ngắn cho `read`."],
    lab: "c93a",
    steps: [
      ["Inspect the probe for `/ready` and change `read` to wait for `service_healthy`.", "Xem phép kiểm `/ready` rồi đổi `read` sang chờ `service_healthy`."],
      ["Start both services with Compose.", "Chạy cả hai dịch vụ bằng Compose."],
      ["Check the source health and the reader state.", "Kiểm tra sức khoẻ nguồn và trạng thái bên đọc."],
    ],
    hide: true,
    answer: [
      ["The test becomes successful when the file exists. The long dependency waits for that result.", "Phép kiểm đạt khi tệp xuất hiện. Phụ thuộc dạng dài chờ kết quả đó."],
      ["A short dependency only orders startup. A fixed sleep makes an assumption about timing.", "Phụ thuộc ngắn chỉ xếp thứ tự chạy. Chờ số giây cố định phụ thuộc vào tốc độ máy."],
      ["Probe the actual resource a consumer needs.", "Hãy kiểm đúng tài nguyên bên nhận cần."],
    ],
    hints: [
      ["Check the condition key.", "Xem khoá condition."],
      ["Use inspect on the source.", "Dùng inspect với nguồn."],
    ],
    mistakes: [
      ["You set condition on source. Read waits.", "Bạn đặt điều kiện ở source vì thấy phép kiểm ở đó. Thật ra bên chờ là read."],
      ["You raise retries. The reader still starts early.", "Bạn chỉ tăng retries vì muốn chờ lâu. Thật ra bên đọc vẫn chạy ngay."],
    ],
  },
  {
    kind: "manual",
    title: ["A one-time loader", "Tác vụ nạp dữ liệu"],
    terms: ["Compose"],
    story: ["A data loader has a command that exits with an error. Setup created a Compose file where `api` waits for `load` to finish successfully.", "Tác vụ nạp dữ liệu có lệnh thoát với mã lỗi. Script tạo tệp Compose trong đó `api` chờ `load` kết thúc thành công."],
    lab: "c93b",
    steps: [
      ["Read the loader command and replace it with `[\"echo\",\"loaded\"]`. Keep the dependency condition.", "Đọc lệnh nạp rồi thay bằng `[\"echo\",\"loaded\"]`. Giữ điều kiện phụ thuộc."],
      ["Run the project and check both states.", "Chạy dự án rồi kiểm trạng thái cả hai."],
      ["Run up again and save the loader log in `runs.txt`. Verify two successful runs.", "Chạy up lần nữa rồi lưu log bên nạp vào `runs.txt`. Xác minh hai lần thành công."],
    ],
    hide: true,
    answer: [
      ["The completed job exits with zero and the API starts. A later up starts the stopped job again.", "Tác vụ kết thúc với mã 0 và API chạy. Lệnh up sau chạy lại tác vụ đã dừng."],
      ["A running loader would never satisfy completion. A failed loader must keep the API waiting.", "Tác vụ chạy mãi sẽ không thoả điều kiện hoàn tất. Tác vụ lỗi phải giữ API chờ."],
      ["Make real migrations safe to repeat.", "Hãy thiết kế thao tác chuyển đổi dữ liệu chạy lặp an toàn."],
    ],
    hints: [
      ["Look for service_completed_successfully.", "Tìm service_completed_successfully."],
      ["Count the log lines.", "Đếm dòng log."],
    ],
    mistakes: [
      ["You switch to service_started. Loading may be incomplete.", "Bạn đổi sang service_started vì muốn API chạy. Thật ra việc nạp có thể chưa xong."],
      ["You use always. The job should finish.", "Bạn đặt always vì muốn thử lại. Thật ra tác vụ cần kết thúc."],
    ],
  },
  {
    kind: "incident",
    title: ["A blocked API", "API chưa được chạy"],
    terms: ["Compose"],
    story: ["A release script runs a loader before its API. The operator checks the dependency condition and the states after Compose returns an error.", "Script phát hành chạy tác vụ nạp trước API. Người trực xem điều kiện phụ thuộc và trạng thái sau khi Compose báo lỗi."],
    show: "c93b#loi",
    ask: ["What explains the API state?", "Vì sao API ở trạng thái này?"],
    options: [
      ["The loader exited with a failing code", "Tác vụ nạp thoát với mã lỗi"],
      ["The API ran and finished normally", "API chạy rồi kết thúc bình thường"],
      ["The API failed its own healthcheck", "API trượt phép kiểm sức khoẻ"],
      ["The loader is still preparing data", "Tác vụ vẫn đang chuẩn bị dữ liệu"],
    ],
    answer: [
      ["The completion condition requires exit zero. The loader failed and the API stayed created.", "Điều kiện hoàn tất đòi mã 0. Tác vụ lỗi nên API chỉ được tạo."],
      ["A completed API would show an exit state. No API healthcheck ran and the loader has already exited.", "API chạy xong sẽ có trạng thái thoát. Phép kiểm API chưa chạy và bên nạp đã thoát."],
      ["Stop the release and investigate the loader log first.", "Hãy dừng phát hành và xem log bên nạp trước."],
    ],
    hints: [
      ["Read the condition.", "Đọc điều kiện."],
      ["Which service exited?", "Dịch vụ nào đã thoát?"],
    ],
    mistakes: [
      ["You edit the API. The loader failed.", "Bạn sửa API vì thấy nó chưa chạy. Thật ra lỗi nằm ở bên nạp."],
      ["You remove dependency. Data may be incomplete.", "Bạn bỏ phụ thuộc vì muốn chạy ngay. Thật ra dữ liệu có thể thiếu."],
    ],
  },
  {
    kind: "interview",
    title: ["After startup", "Sau khi khởi động"],
    terms: ["healthcheck"],
    ask: ["Why does a service still need retries after Compose waits for a successful healthcheck?", "Vì sao dịch vụ vẫn cần thử lại sau khi Compose đã chờ healthcheck đạt?"],
    follow: ["What if the probe tool is missing?", "Nếu ảnh thiếu công cụ kiểm tra thì sao?"],
    followAnswer: ["I check the health log and choose a command present in the image before changing timing.", "Em xem log phép kiểm rồi chọn lệnh có trong ảnh trước khi chỉnh thời gian."],
    rubric: [
      ["Explains startup scope", "Giải thích phạm vi khởi động"],
      ["Handles later failures", "Xử lý lỗi về sau"],
      ["Limits repeated work", "Giới hạn thử lại"],
    ],
    answer: [
      ["I added a TCP readiness check to a database service and made the worker wait for it. That fixed a race at startup. Later the database restarted during a batch and the worker lost its connection. I added bounded retries with increasing delays and made each write safe to repeat. The extra delay slowed failure reports, so I set a deadline and logged the last error. I tested both a brief interruption and a longer outage before release. I measured recovery time in both tests.", "Em từng thêm phép kiểm TCP cho cơ sở dữ liệu rồi cho tác vụ chờ đến khi đạt. Cách đó sửa lỗi tranh nhau lúc khởi động. Sau đó cơ sở dữ liệu bật lại giữa một đợt xử lý khiến tác vụ mất kết nối. Em thêm lượt thử có giới hạn với thời gian chờ tăng dần và đảm bảo ghi lặp an toàn. Điểm trừ là báo lỗi chậm hơn nên em đặt hạn cuối và ghi lỗi gần nhất. Em thử cả lúc gián đoạn ngắn lẫn khi mất kết nối lâu."],
    ],
    hints: [
      ["Can a dependency fail later?", "Bên phụ thuộc có thể lỗi về sau không?"],
      ["What if a write already succeeded?", "Nếu lượt ghi đã thành công thì sao?"],
    ],
    mistakes: [
      ["You trust health forever. Status changes.", "Bạn tin healthcheck mãi vì thấy đã khoẻ. Thật ra trạng thái có thể đổi."],
      ["You retry every write. Duplicates are possible.", "Bạn thử lại mọi lượt ghi vì muốn tránh mất dữ liệu. Thật ra có thể ghi trùng."],
    ],
  },
]
