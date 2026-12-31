import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow manager sees a rise in search traffic and asks whether the extra visitors paid for rooms. The search provider sends page statistics, the payment provider sends transactions and the application team sends a CSV. You’ll collect a paginated response without losing the last page and reconcile the money before anyone claims a connection between the three sources.",
      "Quản lý LabFlow thấy lượt truy cập từ tìm kiếm tăng rồi hỏi liệu khách mới có trả tiền phòng không. Bên tìm kiếm gửi thống kê trang, cổng thanh toán gửi giao dịch còn đội ứng dụng gửi CSV. Bạn sẽ thu phản hồi chia trang mà không bỏ sót trang cuối rồi đối chiếu tiền trước khi ai đó kết luận ba nguồn có liên hệ."],
  noiDung: [
    h("Start with the unit each source can guarantee",
      "Bắt đầu từ đơn vị mỗi nguồn bảo đảm được"),
    p("How does the analyst get yesterday’s search figures without waiting for someone to export a spreadsheet? An application programming interface, or API, lets a program request records directly under rules set by the provider. Those rules matter because the provider decides what a row describes, how to request the next page and when the numbers are final. A scheduled file can answer the same question if the sender supplies those details with it.",
      "Làm sao lấy số liệu tìm kiếm hôm qua mà khỏi chờ người xuất bảng tính? Giao diện lập trình ứng dụng (API) cho phép chương trình yêu cầu bản ghi trực tiếp theo quy tắc bên cung cấp đặt ra. Những quy tắc ấy quan trọng vì bên cung cấp quyết định mỗi dòng mô tả gì, cách xin trang kế và lúc chốt số. Tệp gửi định kỳ cũng trả lời được câu hỏi ấy nếu bên gửi cung cấp đủ thông tin kèm theo."),
    p("Google Search Console can provide search performance grouped by dimensions such as page and date. A row can describe many clicks, and a click does not identify a particular LabFlow customer in that report. Use those numbers to study traffic trends and keep the limits of the source visible when comparing them with booking totals.",
      "Google Search Console có thể cung cấp hiệu quả tìm kiếm gom theo các chiều như trang và ngày. Một dòng có thể mô tả nhiều lượt nhấp, còn một lượt nhấp trong báo cáo đó không nhận diện khách LabFlow cụ thể. Bạn dùng các số ấy để xem xu hướng truy cập rồi ghi rõ giới hạn nguồn khi so với tổng lượt đặt."),
    p("A payment provider has a different grain. One booking might have a failed attempt, a successful charge and a partial refund, each with a separate transaction identifier. Agree on how to recognise each kind of movement and which reference links it back to the booking before summing money.",
      "Cổng thanh toán có độ hạt khác. Một lượt đặt có thể có lần thanh toán thất bại, lần thu thành công và lần hoàn một phần, mỗi lần có mã giao dịch riêng. Bạn thống nhất cách nhận diện từng loại biến động và mã nào nối về lượt đặt trước khi cộng tiền."),
    p("The CSV gives us one booking per row, but its fee describes the application’s price. To compare it with actual payments, first combine the eligible transactions into a net amount per booking and currency. If a provider reports in a different unit, document the conversion before the join so the difference has a clear meaning.",
      "CSV cho ta mỗi lượt đặt một dòng nhưng phí mô tả giá trong ứng dụng. Để so với tiền thực trả, bạn gộp giao dịch đủ điều kiện thành số tiền ròng theo từng lượt và loại tiền trước. Nếu bên cung cấp báo theo đơn vị khác, bạn ghi quy tắc chuyển đổi trước phép nối để chênh lệch có ý nghĩa rõ ràng."),
    soDo("A[Request a page] --> B[Save original response] --> C[Check page and position] --> D[Transform and reconcile]",
      "A[Yêu cầu một trang] --> B[Lưu phản hồi gốc] --> C[Kiểm trang và vị trí] --> D[Biến đổi và đối chiếu]"),
    h("How do you know you reached the end?",
      "Làm sao biết đã tới cuối?"),
    p("Pagination divides a large response into smaller pieces. Some APIs return a cursor, an opaque value that the client passes back to request the next page. Others take a starting row and a page size, so the client advances through the result using the provider’s documented ordering and termination rules.",
      "Phân trang (pagination) chia phản hồi lớn thành phần nhỏ. Một số API trả con trỏ (cursor), giá trị mà bên nhận chuyển lại nguyên vẹn để xin trang kế. Nơi khác nhận vị trí dòng đầu và kích thước trang, nên bên nhận tiến qua kết quả theo quy tắc sắp xếp và dừng do bên cung cấp công bố."),
    p("A short page may still have a next cursor, so check the actual contract before stopping. With numeric positions, newly inserted rows can shift the remaining pages during a run. A fixed reporting interval or a provider snapshot can reduce that risk, and checking identifiers afterwards can reveal repeated records.",
      "Trang ngắn vẫn có thể có con trỏ tiếp nên bạn kiểm thoả thuận thực tế trước khi dừng. Với vị trí dạng số, dòng mới chèn có thể đẩy các trang còn lại trong lúc chạy. Khoảng báo cáo cố định hoặc bản chụp bên cung cấp có thể giảm rủi ro, còn kiểm mã sau đó giúp lộ bản ghi lặp."),
    p("For Google Search Console, ask for at most 25,000 rows per request and advance <code>startRow</code> by the number received until a page comes back empty. Even then, the API returns at most 50,000 rows per day for each search type, so reaching the end does not prove you have every search. The figures usually take two to three days to appear, which is why a daily job should revisit several recent days and replace the earlier results for those dates.",
      "Với Google Search Console, mỗi yêu cầu lấy tối đa 25.000 dòng. Bạn tăng <code>startRow</code> theo số dòng vừa nhận cho tới khi gặp trang rỗng. Dù đã tới cuối, API chỉ trả tối đa 50.000 dòng mỗi ngày cho từng loại tìm kiếm, nên bạn chưa thể kết luận đã lấy đủ mọi lượt tìm. Số liệu thường có sau hai đến ba ngày, vì vậy tác vụ hằng ngày cần đọc lùi vài ngày rồi thay kết quả cũ của các ngày ấy."),
    p("The provider can also enforce a rate limit, a cap on requests within a period. When a service responds with HTTP 429, check whether it supplies a retry delay and respect it. Otherwise use bounded waits that grow on repeated failures and add a little random variation so several jobs don’t retry together.",
      "Bên cung cấp cũng có thể đặt giới hạn tốc độ (rate limit), tức mức trần số yêu cầu trong một khoảng. Khi dịch vụ trả HTTP 429, bạn kiểm xem có chỉ dẫn thời gian chờ rồi tuân theo. Nếu không, bạn dùng thời gian chờ tăng dần có giới hạn khi lỗi lặp lại và thêm chút ngẫu nhiên để nhiều tác vụ khỏi thử lại cùng lúc."),
    p("Calls to Search Console and payment services are for reading only and were not run here. Keep access credentials outside the files and record the requested reporting interval, response status and page position. A failed request should leave the next position unchanged until a valid response is safely stored.",
      "Các lần gọi Search Console và cổng thanh toán thuộc phần đọc hiểu, chưa chạy. Bạn giữ thông tin truy cập ngoài tệp rồi ghi khoảng báo cáo yêu cầu, trạng thái phản hồi và vị trí trang. Yêu cầu hỏng cần giữ nguyên vị trí tiếp theo cho đến khi lưu an toàn phản hồi hợp lệ."),
    h("Make a local provider you can inspect",
      "Dựng bên cung cấp cục bộ để kiểm tra"),
    p("Simulate a provider with 1,200 records per page using " + lab[0] + ".",
      "Bạn mô phỏng bên cung cấp trả 1.200 bản ghi mỗi trang bằng " + lab[1] + "."),
    p("The imports give us a CSV reader, a JSON writer and a way to name files. After opening the bookings, the script sorts by numeric identifier so that booking 10 follows booking 9. It creates a directory for the simulated responses, then advances by 1,200 records at a time, writing each slice as a JSON array. Padding the starting position with zeros keeps the filenames in page order when you sort them alphabetically.",
      "Các dòng nạp thư viện cho ta bộ đọc CSV, bộ ghi JSON và cách đặt tên tệp. Sau khi mở tệp đặt phòng, đoạn mã sắp mã theo số để lượt 10 đứng sau lượt 9. Nó tạo thư mục cho phản hồi mô phỏng rồi tiến từng bước 1.200 bản ghi, ghi mỗi phần thành mảng JSON. Thêm số 0 vào đầu vị trí bắt đầu giúp tên tệp vẫn theo thứ tự trang khi bạn sắp theo chữ cái."),
    chay(`python - <<'PY'
import csv, json
from pathlib import Path

with open('bookings.csv') as f:
    source = sorted(csv.DictReader(f), key=lambda r: int(r['booking_id']))
raw = Path('raw_pages')
raw.mkdir(exist_ok=True)
for start in range(0, len(source), 1200):
    page = source[start:start + 1200]
    (raw / f'page-{start:05}.json').write_text(json.dumps(page), encoding='utf-8')
    print(start, len(page), page[-1]['booking_id'])
PY`,
      `0 1200 1200
1200 1200 2400
2400 1200 3600
3600 1200 4800
4800 200 5000`, 'bash'),
    p("The three printed values are the starting position, page length and final booking identifier. The last page has only 200 records, but leaving it out would lose bookings 4801 through 5000. Running the script again writes the same files because the simulated input and page size are fixed.",
      "Ba giá trị in ra là vị trí bắt đầu, độ dài trang và mã đặt cuối. Trang cuối chỉ có 200 bản ghi nhưng bỏ qua nó sẽ mất lượt 4801 đến 5000. Chạy lại đoạn mã ghi cùng tệp vì đầu vào mô phỏng và kích thước trang giữ nguyên."),
    p("In a real import, save the original response bytes before parsing them. A later parser can then correct a date or a numeric conversion without making another request. Keep each run in its own directory and publish a list of the accepted pages so readers know exactly which files belong together.",
      "Trong lần nhập thật, bạn lưu byte phản hồi gốc trước khi phân tích. Bộ đọc sau đó có thể sửa cách hiểu ngày tháng hoặc đổi số mà khỏi gửi yêu cầu mới. Bạn giữ mỗi lần chạy trong thư mục riêng rồi công bố danh sách trang đã nhận để người đọc biết chính xác tệp nào thuộc cùng đợt."),
    loi("A developer reuses the same directory for a smaller export because the filenames look predictable. Old pages from the larger run remain on disk, so a wildcard query quietly includes stale records. Isolate each run and validate the file list before reading it.",
      "Lập trình viên dùng lại thư mục cho bản xuất nhỏ hơn vì tên tệp có vẻ dễ đoán. Trang cũ từ đợt lớn vẫn còn trên đĩa nên truy vấn dùng ký tự đại diện âm thầm lấy cả bản ghi cũ. Bạn tách riêng mỗi lần chạy rồi kiểm danh sách tệp trước khi đọc."),
    h("What if yesterday’s file changes today?",
      "Nếu tệp hôm qua đổi vào hôm nay thì sao?"),
    p("A payment provider may post a refund after the original settlement report has already arrived. If you ask for the same day again, the provider may return a different total. Keep both observations with their retrieval times and agree with finance on how far back the import should revisit unsettled periods.",
      "Cổng thanh toán có thể ghi hoàn tiền sau khi báo cáo quyết toán gốc đã tới. Nếu bạn hỏi lại cùng ngày, bên cung cấp có thể trả tổng khác. Bạn giữ cả hai lần quan sát cùng giờ lấy rồi thống nhất với tài chính cần quay lại xa đến đâu với các kỳ chưa chốt."),
    p("For a file delivered by hand, ask the sender to provide a record count and a total for the same reporting period. Compare those values with the parsed result before loading it. If the count agrees but the total differs, check the decimal convention and currency before requesting another export.",
      "Với tệp giao thủ công, bạn nhờ bên gửi cung cấp số bản ghi và tổng cho cùng kỳ báo cáo. Bạn so các giá trị ấy với kết quả đọc trước khi nạp. Nếu số dòng khớp mà tổng lệch, bạn kiểm quy ước dấu thập phân và loại tiền trước khi xin bản xuất khác."),
    p("A matching total still leaves one question for the manager. Search activity and payments may rise together because more rooms became available that week. To study attribution, agree on a way to link visits to bookings and a time window for that link before interpreting the two trends together.",
      "Tổng khớp vẫn để lại một câu hỏi cho quản lý. Hoạt động tìm kiếm và thanh toán có thể cùng tăng vì tuần ấy có thêm phòng mở cửa. Để nghiên cứu nguồn đóng góp, bạn thống nhất cách nối lượt truy cập với lượt đặt và khoảng thời gian cho liên kết đó trước khi diễn giải hai xu hướng cùng nhau."),
  ],
  may: true, phut: 30,
  viec: [
    ["Check the number of records and the first and last booking identifiers in each simulated response. Read all the pages together and compare the distinct count and completed revenue with the original CSV.",
      "Kiểm số bản ghi và mã đặt đầu, cuối trong từng phản hồi mô phỏng. Bạn đọc tất cả trang rồi so số mã riêng biệt và doanh thu hoàn tất với CSV gốc."],
    ["Simulate a payment export that covers every completed booking except booking 1. Keep the booking side intact and measure both the missing payment count and the difference in money.",
      "Giả lập bản xuất thanh toán bao phủ mọi lượt hoàn tất trừ lượt 1. Bạn giữ nguyên phía lượt đặt rồi đo cả số thanh toán thiếu lẫn chênh lệch tiền."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
SELECT filename, count(*) AS n, min(booking_id::BIGINT) AS first_id,
       max(booking_id::BIGINT) AS last_id
FROM read_json_auto('raw_pages/page-*.json', filename = true)
GROUP BY filename ORDER BY filename;
SQL`,
      `filename,n,first_id,last_id
raw_pages/page-00000.json,1200,1,1200
raw_pages/page-01200.json,1200,1201,2400
raw_pages/page-02400.json,1200,2401,3600
raw_pages/page-03600.json,1200,3601,4800
raw_pages/page-04800.json,200,4801,5000`, 'bash'),
    p("The filename option exposes the source of each record. Converting identifiers to integers makes the boundaries numeric, and the five ranges touch without overlapping. That checks the expected layout for this particular simulator.",
      "Tuỳ chọn filename cho biết nguồn từng bản ghi. Đổi mã sang số nguyên giúp ranh giới mang nghĩa số, còn năm khoảng nối tiếp mà không chồng nhau. Phép kiểm này xác nhận cách xếp dự kiến của riêng bộ mô phỏng."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS rows, count(DISTINCT booking_id) AS ids,
       sum(fee_vnd::BIGINT) FILTER (WHERE status = 'completed') AS revenue
FROM read_json_auto('raw_pages/page-*.json');
SQL`,
      `rows,ids,revenue
5000,5000,218010000`, 'bash'),
    p("The combined query reads five JSON arrays and converts the fee before summing completed visits. Both counts reach 5,000 and the total matches the first lab. A real provider may use sparse identifiers, so don’t assume that adjacent pages must have consecutive keys.",
      "Truy vấn gộp đọc năm mảng JSON rồi đổi kiểu phí trước khi cộng lượt hoàn tất. Cả hai số đếm đạt 5.000 và tổng khớp bài lab đầu. Bên cung cấp thật có thể dùng mã thưa nên bạn đừng giả định trang kế nhau luôn có khoá liên tiếp."),
    chay(`python sql.py <<'SQL'
WITH payments AS (
  SELECT booking_id, fee_vnd AS amount
  FROM read_csv('bookings.csv')
  WHERE status = 'completed' AND booking_id <> 1
), checkup AS (
  SELECT b.booking_id, b.fee_vnd, p.amount
  FROM read_csv('bookings.csv') b LEFT JOIN payments p USING (booking_id)
  WHERE b.status = 'completed'
)
SELECT count(*) AS visits, count(amount) AS matched,
       sum(fee_vnd) - sum(amount) AS difference
FROM checkup;
SQL`,
      `visits,matched,difference
3644,3643,90000`, 'bash'),
    p("The first block builds a payment list that deliberately omits booking 1. The next block joins it to completed bookings from the left, keeping the expected fee even when no payment matches. The final count therefore sees all 3,644 visits but only 3,643 amounts, and subtracting the two sums reveals a gap of 90,000 đồng. An inner join would have dropped that visit and made the two remaining sums look equal.",
      "Khối đầu dựng danh sách thanh toán cố tình bỏ lượt 1. Khối tiếp nối trái từ lượt hoàn tất để giữ khoản phí dự kiến ngay cả khi không tìm thấy thanh toán. Vì vậy phép đếm cuối thấy đủ 3.644 lượt nhưng chỉ có 3.643 khoản tiền, còn phép trừ hai tổng làm lộ chênh lệch 90.000 đồng. Nối trong sẽ bỏ lượt ấy khiến hai tổng còn lại trông bằng nhau."),
  ],
  tuKiem: [
    [["What does a cursor tell the client?",
      "Con trỏ cho bên nhận biết gì?"],
     ["It supplies a position for continuing the provider’s result. Treat it as opaque unless the provider documents its structure.",
      "Nó cấp vị trí để đọc tiếp kết quả của bên cung cấp. Bạn giữ nguyên giá trị trừ khi bên cung cấp công bố cấu trúc."]],
    [["Why preserve original responses?",
      "Vì sao giữ phản hồi gốc?"],
     ["They allow the team to correct parsing errors locally. They also show what the provider actually sent during that run.",
      "Chúng giúp đội sửa lỗi đọc cục bộ. Chúng còn cho biết bên cung cấp thực sự gửi gì trong lần đó."]],
    [["Can a search click identify a payment here?",
      "Lượt nhấp tìm kiếm nhận diện được thanh toán ở đây không?"],
     ["The search report groups clicks by dimensions such as page. It lacks the booking reference needed to connect a click to a transaction.",
      "Báo cáo tìm kiếm gom lượt nhấp theo chiều như trang. Nó thiếu mã đặt cần để liên kết lần nhấp với giao dịch."]],
    [["Why count matched payments separately?",
      "Vì sao đếm riêng thanh toán khớp?"],
     ["A missing record can disappear in a join or be ignored by a sum. Counting matches exposes that gap even when the amounts happen to balance.",
      "Bản ghi thiếu có thể biến mất khi nối hoặc bị phép cộng bỏ qua. Đếm lượt khớp làm lộ khoảng thiếu ngay cả khi số tiền tình cờ cân bằng."]],
  ],
  phongVan: [
    [["How would you recover from a failed page request?",
      "Bạn khôi phục khi yêu cầu một trang bị lỗi thế nào?"],
     ["“I’d retry from the last confirmed position and respect the provider’s waiting instructions. I’d save and validate the response before advancing, then check the completed page list.”",
      "“Em thử lại từ vị trí đã xác nhận cuối và tuân theo chỉ dẫn chờ của bên cung cấp. Em lưu rồi kiểm phản hồi trước khi tiến vị trí, sau đó kiểm danh sách trang hoàn chỉnh.”"]],
    [["How would you investigate a payment mismatch?",
      "Bạn điều tra thanh toán lệch thế nào?"],
     ["“I’d check the currency, cutoff and refund rules first. Then I’d compare booking references on both sides and inspect missing or repeated transactions before changing the revenue report.”",
      "“Em kiểm loại tiền, mốc chốt và quy tắc hoàn tiền trước. Sau đó em so mã đặt hai bên rồi xem giao dịch thiếu hoặc lặp trước khi sửa báo cáo doanh thu.”"]],
  ],
  tiep: link("data-engineering", "dataeng-4-1-mergetree", "4.1 — MergeTree, parts and the ORDER BY key", "4.1 — MergeTree, part và khoá ORDER BY"),
  lien: [
    link("seo-analytics", "seo-5-4-api-xuat", "Search Console API", "API Search Console"),
    link("data-engineering", "dataeng-3-2-batch", "3.2 — Batch extraction: full, incremental, watermark", "3.2 — Trích xuất batch: toàn bộ, tăng dần, watermark"),
  ],
});
