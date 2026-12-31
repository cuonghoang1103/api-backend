export default {
  "title": "13.5 — Final assessment|||13.5 — Bài kiểm cuối khoá",
  "slug": "vhl-13-5-quiz",
  "type": "QUIZ",
  "isFreePreview": true,
  "description": "Ba mươi câu từ Mục 0 đến Chương 12 về các quyết định vận hành.",
  "quiz": {
    "timeLimitSeconds": 3600,
    "questions": [
      {
        "question": "A host is healthy but students cannot book. What should the operator test first?|||Máy vẫn khoẻ nhưng sinh viên không đặt được phòng. Người trực nên kiểm gì trước?",
        "options": [
          "Disk capacity|||Dung lượng ổ",
          "Worker count|||Số tiến trình",
          "A test booking|||Một lượt đặt thử",
          "Deployment history|||Lịch sử phát hành"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C checks the failed journey. A and B measure resources. D gives context without verifying the outcome.|||C kiểm hành trình đang hỏng. A và B đo tài nguyên. D cho bối cảnh nhưng chưa kiểm kết quả."
      },
      {
        "question": "Which baseline best supports a comparison of latency before and after a change?|||Đường nền nào giúp so độ trễ trước và sau một thay đổi?",
        "options": [
          "Same workload and timing method|||Cùng tải và cách bấm giờ",
          "The latest server inventory|||Danh sách máy mới nhất",
          "One successful screenshot|||Một ảnh chụp thành công",
          "A list of open tickets|||Danh sách phiếu đang mở"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A controls the comparison. B lists machines, C misses variation and D tracks work rather than performance.|||A giữ điều kiện so sánh. B liệt kê máy, C bỏ qua dao động, D theo dõi công việc."
      },
      {
        "question": "Of 2,000 attempts, 1,970 were timely and correct. What is the SLI?|||Trong 2.000 lượt, 1.970 lượt đúng và kịp. SLI bằng bao nhiêu?",
        "options": [
          "1.5%",
          "97%",
          "99.5%",
          "98.5%"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D divides 1,970 by 2,000. A is the failure rate. B and C imply sixty and ten failures respectively.|||D lấy 1.970 chia 2.000. A là tỉ lệ lỗi. B và C tương ứng 60 và 10 lỗi."
      },
      {
        "question": "A target of 99.9% covers 100,000 attempts. Eighty have failed and all other attempts were good. How many more failures would still fit the budget for this fixed total?|||Mục tiêu 99,9% tính trên 100.000 lượt. Đã có 80 lượt lỗi, các lượt khác đều tốt. Với tổng lượt cố định, còn dư ngân sách cho bao nhiêu lỗi?",
        "options": [
          "80",
          "20",
          "100",
          "1,000"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B subtracts eighty from the allowance of one hundred. A is spent, C is the full allowance and D would apply to 99%. The remaining allowance is a margin, not extra traffic.|||B lấy 100 trừ 80. A là phần đã tiêu, C là ngân sách ban đầu, D ứng với mục tiêu 99%. Phần dư là biên cho phép, tổng lượt vẫn giữ nguyên."
      },
      {
        "question": "Two services each succeed 99% of the time. When is multiplying their rates justified for a journey requiring both?|||Hai dịch vụ cùng đạt 99%. Khi nào có thể nhân hai tỉ lệ cho hành trình cần cả hai?",
        "options": [
          "They share a database|||Cùng dùng một kho",
          "Their graphs look alike|||Đồ thị trông giống nhau",
          "The two outcomes are independent|||Kết quả hai dịch vụ độc lập",
          "They run on separate hosts|||Chạy trên hai máy riêng"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C makes the product valid for the joint event. A can correlate failures. B and D cannot establish independence.|||C cho phép tính xác suất cả hai cùng tốt. A có thể làm lỗi đi cùng nhau. B và D chưa chứng minh độc lập."
      },
      {
        "question": "Six hundred users make three calls each in thirty seconds. What is the average rate?|||600 người gọi mỗi người ba lượt trong 30 giây. Tốc độ trung bình là bao nhiêu lượt mỗi giây?",
        "options": [
          "60",
          "20",
          "180",
          "1,800"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A divides 1,800 by thirty. B counts users per second, C assumes ten seconds and D gives the total.|||A chia 1.800 cho 30. B đếm người mỗi giây, C dùng mười giây, D là tổng lượt."
      },
      {
        "question": "An instance takes two minutes to start. Demand doubles in ten seconds. Which plan addresses the gap?|||Máy mới mất hai phút để lên. Tải tăng gấp đôi trong mười giây. Cách nào xử lý khoảng thiếu máy?",
        "options": [
          "Watch CPU more often|||Xem CPU thường xuyên hơn",
          "Shorten the reporting period|||Rút ngắn kỳ báo cáo",
          "Start scaling at the peak|||Bắt đầu tăng máy lúc đỉnh",
          "Prepare capacity before demand rises|||Chuẩn bị máy trước khi tải tăng"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D covers startup time. A and B only change observation. C leaves the first surge uncovered.|||D tính cả thời gian khởi động. A và B chỉ đổi cách quan sát. C bỏ trống đợt dồn đầu tiên."
      },
      {
        "question": "A shared network serves a whole campus. A per-IP quota blocks ordinary students. What should you review?|||Cả cơ sở dùng chung đường mạng. Hạn mức theo IP chặn sinh viên bình thường. Nên xem lại gì?",
        "options": [
          "The cache lifetime|||Thời hạn bộ đệm",
          "The quota key|||Khoá tính hạn mức",
          "The database version|||Phiên bản cơ sở dữ liệu",
          "The size of the log|||Kích thước nhật ký"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B addresses the shared address. A affects freshness, C changes software and D affects storage.|||B xử lý chuyện chung địa chỉ. A ảnh hưởng độ mới, C đổi phần mềm, D ảnh hưởng lưu trữ."
      },
      {
        "question": "A queue starts empty and admits 120 writes per second. The service completes 80 each second. How many writes are waiting after ten seconds?|||Hàng ban đầu trống, mỗi giây nhận 120 lệnh ghi. Dịch vụ hoàn tất 80 lệnh mỗi giây. Sau mười giây có bao nhiêu lượt tồn?",
        "options": [
          "400",
          "80",
          "800",
          "1,200"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A uses the deficit of forty per second. B is capacity, C is completed work and D is arrivals.|||A tính thiếu 40 mỗi giây. B là sức phục vụ, C là số hoàn tất, D là số tới."
      },
      {
        "question": "The recommendation engine is slow and shares the booking pool. Which action frees capacity for bookings?|||Dịch vụ gợi ý trả lời chậm và dùng chung nhóm kết nối với đặt phòng. Cách nào trả lại năng lực cho lượt đặt?",
        "options": [
          "Retry every suggestion|||Thử lại mọi lượt gợi ý",
          "Increase the wait time|||Tăng thời gian đợi",
          "Disable suggestions at peak|||Tắt gợi ý lúc cao điểm",
          "Delay booking confirmation|||Trì hoãn xác nhận đặt"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C removes optional work. A adds load, B holds resources longer and D delays the essential journey.|||C bỏ việc phụ. A tăng tải, B giữ tài nguyên lâu hơn, D làm chậm hành trình chính."
      },
      {
        "question": "A canary has two failures in five calls. The rule requires fifty observations before a decision unless data is corrupted. There is no sign of corruption. What now?|||Canary lỗi hai trong năm lượt. Quy tắc cần 50 mẫu trước khi quyết định, trừ khi sai dữ liệu. Chưa thấy sai dữ liệu. Làm gì?",
        "options": [
          "Promote to all users|||Mở cho mọi người",
          "Discard the failures|||Bỏ các lượt lỗi",
          "Change the rule now|||Đổi quy tắc ngay",
          "Hold the current share and investigate|||Giữ tỉ lệ hiện tại và kiểm tra"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D respects the agreed sample. A expands early, B biases the result and C moves the decision boundary.|||D giữ đúng cỡ mẫu đã định. A mở quá sớm, B làm lệch kết quả, C đổi ngưỡng giữa chừng."
      },
      {
        "question": "Old readers still expect a column. Which sequence lets both versions run?|||Bên đọc cũ vẫn cần một cột. Trình tự nào cho cả hai bản cùng chạy?",
        "options": [
          "Drop then deploy|||Bỏ cột rồi phát hành",
          "Expand first, retire later|||Mở rộng trước, bỏ cột cũ sau",
          "Rename during startup|||Đổi tên lúc khởi động",
          "Stop all readers first|||Dừng hết bên đọc trước"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B preserves compatibility. A and C break the old contract. D removes simultaneous service.|||B giữ tương thích. A và C phá hợp đồng cũ. D làm mất khả năng phục vụ đồng thời."
      },
      {
        "question": "A student reads stale data immediately after a write. Which observation can guide replica selection?|||Sinh viên vừa ghi xong lại đọc thấy dữ liệu cũ. Số nào giúp chọn bản sao?",
        "options": [
          "Replay versus write LSN|||LSN áp dụng so với LSN ghi",
          "Number of healthy replicas|||Số bản sao đang hoạt động",
          "Free space on the primary|||Dung lượng trống trên máy chính",
          "Pool size|||Cỡ nhóm kết nối"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A checks whether replay reached the write. B counts copies, C measures storage and D limits sessions.|||A kiểm bản sao đã áp dụng tới lượt ghi chưa. B đếm bản, C đo chỗ trống, D giới hạn phiên."
      },
      {
        "question": "A primary is unreachable and a replica is ready. What must be established before accepting writes on the replacement?|||Không tới được máy chính, bản sao đã sẵn sàng. Cần xác nhận gì trước khi nhận ghi ở máy thay thế?",
        "options": [
          "The cache is warm|||Bộ đệm đã nóng",
          "All logs are compressed|||Nhật ký đã nén",
          "The old writer is fenced|||Đã chặn máy cũ",
          "All pooled connections are occupied|||Mọi kết nối trong nhóm đều bận"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C prevents two writers. A affects latency, B concerns storage and D can obstruct admission.|||C ngăn hai máy cùng ghi. A ảnh hưởng độ trễ, B liên quan lưu trữ, D có thể cản lượt mới."
      },
      {
        "question": "A query waits behind an idle transaction. Cancelling its last statement did nothing. What should you inspect?|||Truy vấn đợi một giao dịch đang rảnh. Huỷ câu lệnh cuối không giúp gì. Nên kiểm gì?",
        "options": [
          "The HTTP timeout|||Hạn chờ HTTP",
          "The blocking transaction|||Giao dịch đang chặn",
          "The table's column order|||Thứ tự cột",
          "The latest backup schedule|||Lịch chạy các bản sao lưu gần nhất"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B identifies the lock holder. A limits waiting, C describes structure and D concerns recovery copies.|||B tìm nơi giữ khoá. A giới hạn chờ, C mô tả cấu trúc, D liên quan bản phục hồi."
      },
      {
        "question": "A restore takes forty minutes and verification takes fifteen. The recovery objective is fifty minutes. What is the result?|||Phục hồi mất 40 phút, xác minh mất 15 phút. Mục tiêu là 50 phút. Kết quả thế nào?",
        "options": [
          "Pass by ten|||Đạt, dư mười phút",
          "Pass by five|||Đạt, dư năm phút",
          "Exactly on target|||Vừa đúng hạn",
          "Miss by five|||Trễ năm phút"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D includes verification, giving fifty-five. A skips it, B reverses the difference and C assumes fifty flat.|||D tính cả xác minh thành 55. A bỏ bước kiểm, B đảo dấu, C giả định đúng 50."
      },
      {
        "question": "A deletion occurred at 10:15. A base backup and continuous WAL are available. What recovery point should you test first?|||Có thao tác xoá lúc 10:15. Đã có bản nền và WAL liên tục. Nên thử mốc nào trước?",
        "options": [
          "Before deletion|||Trước lúc xoá",
          "After the next backup|||Sau lần sao lưu kế",
          "The latest possible time|||Mốc mới nhất",
          "The oldest available copy|||Bản cũ nhất"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A preserves recent work before the error. B and C may include the deletion. D needlessly discards later changes.|||A giữ việc gần nhất trước lỗi. B và C có thể chứa lần xoá. D bỏ quá nhiều thay đổi."
      },
      {
        "question": "A user withdraws consent. A worker still has a queued task based only on that consent. What should it do?|||Người dùng rút đồng ý. Tác vụ trong hàng chỉ dựa vào sự đồng ý ấy. Nên làm gì?",
        "options": [
          "Finish the old task|||Làm nốt việc cũ",
          "Copy the data elsewhere|||Chép dữ liệu sang nơi khác",
          "Stop that processing|||Dừng xử lý ấy",
          "Wait for the next release|||Đợi lần phát hành sau"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C respects withdrawal. A and B continue processing. D delays the response for an unrelated reason.|||C tôn trọng việc rút đồng ý. A và B tiếp tục xử lý. D trì hoãn vì chuyện không liên quan."
      },
      {
        "question": "A backup contains encrypted data keys. Which operation rotates the wrapping key without rewriting every payload?|||Bản sao chứa khoá dữ liệu đã mã hoá. Xoay khoá bọc mà không ghi lại toàn bộ nội dung bằng cách nào?",
        "options": [
          "Rename each backup|||Đổi tên từng bản sao",
          "Rewrap the data keys|||Bọc lại khoá dữ liệu",
          "Change the file extension|||Đổi đuôi tệp",
          "Delete the old key before migration|||Xoá khoá cũ trước khi chuyển"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B updates the protection around each data key. A and C change names. D can make existing keys inaccessible.|||B đổi lớp bảo vệ từng khoá dữ liệu. A và C chỉ đổi tên. D có thể làm mất khả năng mở khoá."
      },
      {
        "question": "A secret appears in a build log. What is the priority?|||Bí mật xuất hiện trong nhật ký dựng bản. Việc nào cần ưu tiên?",
        "options": [
          "Reformat the log|||Định dạng lại nhật ký",
          "Restart the workers|||Khởi động lại tiến trình",
          "Change the log filename|||Đổi tên nhật ký",
          "Revoke access|||Thu hồi quyền"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D limits continued use. A and C leave copies usable. B alone does not invalidate the credential.|||D hạn chế việc tiếp tục dùng. A và C để bản sao còn dùng được. B chưa vô hiệu thông tin đăng nhập."
      },
      {
        "question": "A patch is ready for a critical service. How can the team check for regressions before broad rollout?|||Có bản vá cho dịch vụ quan trọng. Kiểm lỗi phát sinh trước khi mở rộng bằng cách nào?",
        "options": [
          "Test a pilot group|||Thử nhóm đại diện",
          "Trust the release date|||Tin ngày phát hành",
          "Increase log retention|||Giữ nhật ký lâu hơn",
          "Change the service name|||Đổi tên dịch vụ"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A exercises the patched behaviour. B gives age only. C and D cannot establish compatibility.|||A thử hành vi sau vá. B chỉ cho biết ngày. C và D chưa xác nhận tương thích."
      },
      {
        "question": "One server has a p99 of 10 ms and another 200 ms. Their compatible latency histograms are available. How do you calculate the combined p99?|||Một máy có p99 là 10 ms, máy kia 200 ms. Có sẵn hai biểu đồ phân bố độ trễ dùng cùng ranh giới. Tính p99 chung thế nào?",
        "options": [
          "Average the two values|||Lấy trung bình hai số",
          "Use the larger percentile|||Chọn phân vị lớn hơn",
          "Merge the histograms|||Gộp hai biểu đồ phân bố",
          "Add both percentiles|||Cộng hai phân vị"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C uses the underlying observations. A, B and D cannot recover their combined rank from two percentiles.|||C dùng dữ liệu gốc. A, B và D không suy ra được thứ hạng chung từ hai phân vị."
      },
      {
        "question": "One database failure triggers hundreds of pages. Which change helps the on-call engineer act?|||Một lỗi cơ sở dữ liệu sinh hàng trăm tin gọi trực. Cách nào giúp người trực hành động?",
        "options": [
          "Raise all severities|||Tăng mọi mức độ",
          "Group alerts by incident|||Gom cảnh báo theo sự cố",
          "Remove the owner field|||Bỏ trường phụ trách",
          "Send each alert twice|||Gửi mỗi tin hai lần"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B keeps the incident visible with less repetition. A and D amplify noise. C obscures responsibility.|||B giữ tín hiệu sự cố và giảm lặp. A và D tăng nhiễu. C làm mờ trách nhiệm."
      },
      {
        "question": "Rare errors occur after a request starts. Which sampling method can use the final outcome?|||Lỗi hiếm xảy ra sau khi lượt gọi bắt đầu. Cách lấy mẫu nào dùng được kết quả cuối?",
        "options": [
          "Fixed head sampling|||Lấy mẫu đầu cố định",
          "First request only|||Chỉ lượt đầu",
          "Random start sampling|||Chọn ngẫu nhiên lúc đầu",
          "Tail sampling|||Lấy mẫu cuối"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D can inspect the completed trace. A and C decide early. B selects by order alone.|||D xem được vết hoàn tất. A và C quyết định sớm. B chỉ chọn theo thứ tự."
      },
      {
        "question": "A newer branch has a shorter support period. Which date determines the last day of support for the branch you use?|||Nhánh mới hơn có thời gian hỗ trợ ngắn hơn. Mốc nào cho biết ngày hỗ trợ cuối cùng của nhánh đang dùng?",
        "options": [
          "End of support|||Hạn hỗ trợ",
          "The latest build date|||Ngày dựng gần nhất",
          "The first deployment date|||Ngày triển khai đầu",
          "The last restart date|||Ngày khởi động lại"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A establishes the available support window. B, C and D are local events unrelated to its end.|||A xác định cửa sổ hỗ trợ. B, C và D là mốc nội bộ không quyết định hạn."
      },
      {
        "question": "A read-only switch is enabled while a write is in progress. What should the operator verify before migration?|||Bật chế độ chỉ đọc khi còn lệnh ghi. Trước migration cần kiểm gì?",
        "options": [
          "A page loads quickly|||Trang tải nhanh",
          "The banner is visible|||Có thông báo",
          "Verify all admitted writes have finished|||Kiểm lệnh ghi đã nhận đều xong",
          "The new image passed its build checks|||Ảnh mới qua kiểm tra lúc dựng"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C checks for remaining writers. A tests reads, B tests communication and D tests packaging.|||C kiểm còn bên ghi không. A thử đọc, B kiểm thông báo, D kiểm đóng gói."
      },
      {
        "question": "The control and trial both deteriorate below the stop threshold. What comes first?|||Cả đối chứng lẫn nhóm thử đều dưới ngưỡng dừng. Làm gì đầu tiên?",
        "options": [
          "Extend the trial|||Kéo dài phép thử",
          "Withdraw the fault|||Gỡ lỗi vừa tạo",
          "Change the threshold|||Sửa ngưỡng",
          "Discard the control|||Bỏ đối chứng"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B honours the limit. A increases exposure, C shifts the rule and D loses evidence.|||B tuân thủ giới hạn. A tăng ảnh hưởng, C đổi luật, D làm mất bằng chứng."
      },
      {
        "question": "A queue grows by 30 requests per second for five seconds. Spare capacity then clears ten per second. When is the queue empty from the start?|||Hàng tăng 30 lượt mỗi giây trong năm giây. Sau đó dọn được mười lượt cũ mỗi giây. Từ lúc bắt đầu tới lúc trống mất bao lâu?",
        "options": [
          "5 s",
          "10 s",
          "15 s",
          "20 s"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D adds five seconds to fifteen for draining. A counts growth alone, B mistakes a rate for time and C omits the first interval.|||D cộng năm giây với 15 giây dọn hàng. A chỉ tính lúc tăng, B nhầm tốc độ với thời gian, C bỏ khoảng đầu."
      },
      {
        "question": "A recovery console requires the directory that just failed. Which rehearsal would expose this dependency?|||Bảng sửa lỗi cần chính danh bạ vừa hỏng. Buổi diễn tập nào làm lộ phụ thuộc này?",
        "options": [
          "Test without the directory|||Thử khi mất danh bạ",
          "Count spare consoles|||Đếm bảng dự phòng",
          "Measure normal login time|||Đo đăng nhập bình thường",
          "Check the dashboard colour|||Xem màu bảng theo dõi"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A tests the repair route under the fault. B counts entrances, C uses healthy conditions and D gives no access evidence.|||A kiểm đường sửa ngay khi có lỗi. B đếm cửa, C thử lúc khoẻ, D chưa chứng minh vào được."
      },
      {
        "question": "A delayed writer tries to overwrite version three with version two. What protects the active record?|||Bên ghi tới muộn định thay bản ba bằng bản hai. Điều gì bảo vệ bản đang dùng?",
        "options": [
          "A longer timeout|||Hạn chờ dài hơn",
          "Check the version when the job starts|||Kiểm phiên bản một lần lúc tác vụ bắt đầu",
          "Require a newer version at write time|||Chỉ nhận bản mới hơn khi ghi",
          "More independent replicas|||Thêm bản sao độc lập"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C uses current state at the write. A delays it, B can become stale and D adds copies without ordering changes.|||C dùng trạng thái hiện tại lúc ghi. A kéo dài chờ, B có thể cũ, D thêm bản sao mà chưa kiểm thứ tự."
      }
    ]
  },
  "content": `
<div class="ml-en">
<h2>Thirty decisions on duty</h2>
<p class="lead">Allow sixty minutes. Choose one answer per question. Each correct answer earns one point. The project rubric is separate.</p>
<p>Work through the cases in course order, from the baseline in Section 0 to the reports in Chapter 12. Use the explanations to find the assumptions worth testing again.</p>
</div>
<div class="ml-vi">
<h2>Ba mươi quyết định trong ca trực</h2>
<p class="lead">Bạn có 60 phút. Mỗi câu chọn một phương án. Mỗi câu đúng được một điểm. Dự án có thang điểm riêng.</p>
<p>Các câu đi theo thứ tự khoá học, từ đường nền ở Mục 0 tới báo cáo sự cố ở Chương 12. Đọc phần giải thích để tìm giả định cần thử lại.</p>
</div>
`
};
