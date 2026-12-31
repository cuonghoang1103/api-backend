import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow manager asks whether the fee for a missed visit should count as revenue. Yesterday’s import threw away every booking except completed ones, so the analyst has to ask the application team for another export. You’ll build two versions of the import and see which decisions you can revisit without calling the source again.",
      "Quản lý LabFlow hỏi có nên tính phí lượt vắng mặt vào doanh thu không. Lần nhập hôm qua đã bỏ mọi lượt trừ lượt hoàn tất, nên chuyên viên phải xin đội ứng dụng xuất lại. Bạn sẽ dựng hai cách nhập rồi xem quyết định nào có thể xét lại mà không cần gọi nguồn lần nữa."],
  noiDung: [
    h("Where does the business rule run?",
      "Quy tắc nghiệp vụ chạy ở đâu?"),
    p("Extract means taking a copy from the source. Transform means changing the shape or meaning of that copy, perhaps by converting text into numbers or selecting completed visits. Load means putting the result into its destination so another process can use it.",
      "Trích (extract) là lấy bản sao từ nguồn. Biến đổi (transform) là thay hình dạng hoặc ý nghĩa của bản sao, chẳng hạn đổi văn bản thành số hoặc chọn lượt hoàn tất. Nạp (load) là đưa kết quả tới đích để tiến trình khác sử dụng."),
    p("In extract, transform, load, or ETL, the import process applies its rules before it writes to the analytical database. That can be a good fit when the destination should receive only a small set of approved fields. A separate process can remove contact details and reject malformed records before either reaches the analysts.",
      "Với trích, biến đổi rồi nạp (ETL), tiến trình nhập áp dụng quy tắc trước khi ghi vào cơ sở dữ liệu phân tích. Cách này hợp khi đích chỉ nên nhận một tập nhỏ các trường đã duyệt. Tiến trình riêng có thể bỏ thông tin liên hệ và loại bản ghi sai dạng trước khi chúng tới chuyên viên."),
    p("Use the SQL helper to compare the two orders on " + lab[0] + ".",
      "Bạn dùng tệp hỗ trợ SQL để so hai thứ tự trên " + lab[1] + "."),
    p("The first query illustrates the transformation that an ETL job could run against the extracted file. It groups completed bookings by room and ranks them by fees. The three rows on screen are a preview, so a real load would omit the limit to preserve every room.",
      "Truy vấn đầu minh hoạ phép biến đổi mà tác vụ ETL có thể chạy trên tệp đã trích. Nó gom lượt hoàn tất theo phòng rồi xếp hạng theo phí. Ba dòng trên màn hình là bản xem trước, nên lần nạp thật sẽ bỏ giới hạn để giữ mọi phòng."),
    chay(`python sql.py <<'SQL'
SELECT lab_id, count(*) AS visits, sum(fee_vnd) AS revenue
FROM read_csv('bookings.csv')
WHERE status = 'completed'
GROUP BY lab_id ORDER BY revenue DESC, lab_id LIMIT 3;
SQL`,
      `lab_id,visits,revenue
15,201,12240000
5,199,11880000
9,190,11850000`, 'bash'),
    p("Imagine that the destination receives only room totals. A reader can identify the leading room, but cannot inspect individual bookings or add missed visits back into the calculation. Those records may still be available elsewhere, so ask what the team retained before assuming a fresh extraction is necessary.",
      "Bạn hình dung nơi nhận chỉ có tổng theo phòng. Người đọc xác định được phòng dẫn đầu nhưng không xem từng lượt hay thêm lượt vắng vào phép tính được. Bản ghi ấy có thể vẫn còn ở nơi khác, nên bạn hỏi đội đã giữ gì trước khi kết luận phải trích lại."),
    h("Load first and keep the evidence",
      "Nạp trước rồi giữ dữ liệu để đối chiếu"),
    p("In extract, load, transform, or ELT, the destination receives the extracted data before the main business rules run. The engine that serves analytical queries also does the work of building clean tables. A column store can scan the handful of fields needed for one rule while leaving unrelated columns alone.",
      "Với trích, nạp rồi biến đổi (ELT), đích nhận dữ liệu đã trích trước khi chạy quy tắc nghiệp vụ chính. Bộ máy phục vụ truy vấn phân tích cũng làm việc dựng bảng sạch. Kho cột có thể quét vài trường cần cho một quy tắc rồi bỏ qua các cột không liên quan."),
    p("This is one reason ELT became attractive as analytical databases grew better at large scans. A team can express the calculation in SQL, review it alongside other models and rerun just the affected outputs. It still needs to budget for those scans and protect the source copy from casual edits.",
      "Đó là một lý do ELT trở nên hấp dẫn khi cơ sở dữ liệu phân tích ngày càng xử lý tốt lượt quét lớn. Đội có thể viết phép tính bằng SQL, duyệt cùng các mô hình khác rồi chạy lại riêng đầu ra bị ảnh hưởng. Đội vẫn phải dự trù tài nguyên cho lượt quét và bảo vệ bản sao nguồn khỏi việc sửa tuỳ tiện."),
    soDo("A[Extracted file] --> B[Raw records] --> C[Staging with types] --> D[Room revenue mart]",
      "A[Tệp đã trích] --> B[Bản ghi thô] --> C[Vùng chuẩn hoá kiểu] --> D[Bảng doanh thu theo phòng]"),
    p("The raw layer keeps the values as close as practical to what arrived. The staging layer gives them consistent types and names so later calculations can use them safely. A mart is a table prepared for a particular audience or question, in this case the facilities team’s room ranking.",
      "Lớp thô (raw) giữ giá trị sát nhất có thể với lúc nhận. Lớp chuẩn hoá (staging) đặt kiểu và tên nhất quán để phép tính sau dùng an toàn. Mart là bảng chuẩn bị cho nhóm người đọc hoặc câu hỏi cụ thể, ở đây là bảng xếp hạng phòng của đội vận hành."),
    chay(`python sql.py <<'SQL'
CREATE TEMP TABLE raw AS FROM read_csv('bookings.csv', all_varchar = true);
CREATE TEMP VIEW staging AS
SELECT booking_id::BIGINT AS id, lab_id::BIGINT AS room,
       trim(status) AS state, fee_vnd::BIGINT AS fee
FROM raw;
CREATE TEMP TABLE mart AS
SELECT room, count(*) AS visits, sum(fee) AS revenue
FROM staging WHERE state = 'completed' GROUP BY room;
SELECT room, visits, revenue FROM mart ORDER BY revenue DESC, room LIMIT 3;
SQL`,
      `room,visits,revenue
15,201,12240000
5,199,11880000
9,190,11850000`, 'bash'),
    p("The first statement loads every booking as text into a temporary table. The view converts the two identifiers and the fee to integers, trims spaces from the status and gives the fields short names. The mart applies the completion rule and groups the surviving rows by room, and only the final query limits the display.",
      "Câu đầu nạp mọi lượt đặt dạng văn bản vào bảng tạm. Khung nhìn đổi hai mã và phí sang số nguyên, bỏ khoảng trắng quanh trạng thái rồi đặt tên ngắn cho trường. Mart áp dụng quy tắc hoàn tất rồi gom dòng còn lại theo phòng, còn giới hạn hiển thị chỉ nằm ở truy vấn cuối."),
    p("The ranking matches the ETL preview. The difference becomes visible when the manager asks about absences, because the raw table still contains them. In this exercise the table lives only until the helper exits, so a real pipeline would save each input batch durably before reporting success.",
      "Bảng xếp hạng khớp bản xem trước ETL. Khác biệt lộ ra khi quản lý hỏi về lượt vắng vì bảng thô vẫn chứa chúng. Trong bài tập, bảng chỉ tồn tại đến lúc tệp hỗ trợ kết thúc, nên pipeline thật sẽ lưu bền vững từng đợt đầu vào trước khi báo thành công."),
    h("How much of the original should you keep?",
      "Nên giữ bao nhiêu dữ liệu gốc?"),
    p("Loading every value as text preserves the parsed fields, but the CSV reader has already interpreted quotes and line endings. If you need to explain a parsing error later, preserve the original file as well as the table. Record its source, arrival time and a digest of its bytes so that a second copy can be compared with the first.",
      "Nạp mọi giá trị dạng văn bản giữ được trường đã phân tích, nhưng bộ đọc CSV đã diễn giải dấu ngoặc kép và dấu xuống dòng. Nếu sau này cần giải thích lỗi phân tích, bạn giữ cả tệp gốc lẫn bảng. Bạn ghi nguồn, giờ nhận và giá trị băm của nội dung để so bản chép thứ hai với bản đầu."),
    loi("A team treats raw storage as permission to copy every source column because someone might need it later. The report only needs room and fee, but the import now exposes user contact details to a wider group. Choose allowed fields and a retention period before the first load.",
      "Một đội nghĩ cứ có kho thô thì được chép mọi cột vì sau này có người cần. Báo cáo chỉ cần phòng và phí nhưng lần nhập giờ làm lộ thông tin liên hệ cho nhiều người hơn. Bạn chọn trường được phép lấy và thời hạn giữ trước lần nạp đầu."),
    p("Many teams combine the approaches. They remove sensitive fields before loading, then apply business definitions inside the warehouse where analysts can review the SQL. The important question is which rules can change safely after the source copy has been made.",
      "Nhiều đội kết hợp hai cách. Họ bỏ trường nhạy cảm trước khi nạp rồi áp dụng định nghĩa nghiệp vụ trong kho, nơi chuyên viên có thể duyệt SQL. Câu hỏi quan trọng là quy tắc nào có thể đổi an toàn sau khi đã chép nguồn."),
    h("What if the new file contains a bad fee?",
      "Nếu tệp mới chứa khoản phí sai thì sao?"),
    p("Imagine that a new export contains a currency symbol in one fee. A strict cast will fail when the staging view reads that row, so a refresh of the mart may stop halfway through the job. That failure is useful because it tells us that the source no longer follows the agreement about integer amounts.",
      "Bạn hình dung bản xuất mới có ký hiệu tiền tệ trong một khoản phí. Phép đổi kiểu nghiêm ngặt sẽ thất bại khi khung nhìn chuẩn hoá đọc dòng ấy, nên lần làm mới mart có thể dừng giữa chừng. Lỗi này hữu ích vì cho ta biết nguồn đã lệch thoả thuận về số tiền nguyên."),
    p("A tolerant conversion can return a missing value instead of raising an error. That lets you find the offending records and send them to a separate review table, but it also creates a risk because a sum usually ignores missing values. If you publish the total anyway, a data problem can look like a drop in revenue.",
      "Phép đổi kiểu linh hoạt có thể trả giá trị thiếu thay vì báo lỗi. Nhờ vậy bạn tìm được bản ghi có vấn đề rồi gửi sang bảng riêng để xem xét, nhưng cũng phát sinh rủi ro vì phép cộng thường bỏ qua giá trị thiếu. Nếu vẫn công bố tổng, lỗi dữ liệu có thể trông như doanh thu giảm."),
    p("For this report, keep the last checked mart available while the new batch is under review. Once the producer explains the symbol, document the conversion rule and rebuild from the saved input. Compare the number of accepted and rejected records with the original count so that every booking has an explanation.",
      "Với báo cáo này, bạn giữ mart đã kiểm gần nhất cho người đọc trong lúc xem xét đợt mới. Khi bên gửi giải thích ký hiệu, bạn ghi quy tắc chuyển đổi rồi dựng lại từ đầu vào đã lưu. Bạn so số bản ghi được nhận và bị loại với số ban đầu để giải thích được từng lượt đặt."),
  ],
  may: true, phut: 30,
  viec: [
    ["Build a raw table and a staging view, then compare row counts, distinct identifiers and fees by status. Verify that the total number of staged records matches the source.",
      "Dựng bảng thô và khung nhìn chuẩn hoá rồi so số dòng, số mã riêng biệt và phí theo trạng thái. Bạn kiểm tổng số bản ghi đã chuẩn hoá khớp nguồn."],
    ["Calculate three totals from the staged data, covering all fees, completed visits alone and completed visits plus absences. Advise the manager what evidence would justify the third definition.",
      "Tính ba tổng từ dữ liệu chuẩn hoá, gồm mọi khoản phí, riêng lượt hoàn tất và lượt hoàn tất cộng lượt vắng. Bạn tư vấn quản lý cần bằng chứng gì để dùng định nghĩa thứ ba."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
CREATE TEMP TABLE raw AS FROM read_csv('bookings.csv', all_varchar = true);
CREATE TEMP VIEW staging AS
SELECT booking_id::BIGINT AS id, status AS state, fee_vnd::BIGINT AS fee FROM raw;
SELECT state, count(*) AS records, count(DISTINCT id) AS ids, sum(fee) AS fees
FROM staging GROUP BY state ORDER BY state;
SQL`,
      `state,records,ids,fees
cancelled,875,875,0
completed,3644,3644,218010000
no_show,336,336,20220000
pending,145,145,8790000`, 'bash'),
    p("The four groups add up to 5,000 records, and within each status the distinct count matches the row count. For a production check, also compare the distinct count across all statuses because a duplicate key could appear in two different groups.",
      "Bốn nhóm cộng thành 5.000 bản ghi, trong từng trạng thái số mã riêng biệt khớp số dòng. Khi kiểm thật, bạn còn so số mã riêng biệt trên mọi trạng thái vì khoá trùng có thể nằm ở hai nhóm khác nhau."),
    chay(`python sql.py <<'SQL'
WITH staged AS (
  SELECT status, fee_vnd::BIGINT AS fee FROM read_csv('bookings.csv', all_varchar=true)
)
SELECT sum(fee) AS all_fees,
       sum(fee) FILTER (WHERE status='completed') AS completed,
       sum(fee) FILTER (WHERE status IN ('completed','no_show')) AS alternative
FROM staged;
SQL`,
      `all_fees,completed,alternative
247020000,218010000,238230000`, 'bash'),
    p("Including absences adds 20,220,000 đồng to the completed total. A fee on a booking tells us what was charged in the model, so we’d need a policy and payment records to know whether the business actually collected and retained those amounts.",
      "Tính cả lượt vắng làm tổng hoàn tất tăng 20.220.000 đồng. Phí trên lượt đặt cho biết số tiền tính trong mô hình, nên ta cần chính sách và bản ghi thanh toán để biết doanh nghiệp thực sự đã thu và giữ số tiền ấy chưa."),
  ],
  tuKiem: [
    [["What changes between ETL and ELT?",
      "ETL và ELT khác nhau ở đâu?"],
     ["The main transformation runs on opposite sides of the load. That affects which source values are available for a later rebuild.",
      "Biến đổi chính diễn ra trước hoặc sau bước nạp. Thứ tự đó ảnh hưởng giá trị nguồn còn dùng được khi dựng lại."]],
    [["Why keep a staging layer?",
      "Vì sao giữ lớp chuẩn hoá?"],
     ["It centralises type conversions and naming rules. Several reports can then rely on the same interpretation of a source field.",
      "Nó tập trung quy tắc đổi kiểu và tên. Nhiều báo cáo nhờ vậy dùng chung cách hiểu một trường nguồn."]],
    [["Does a raw table preserve every byte?",
      "Bảng thô có giữ từng byte không?"],
     ["A parser may already have removed quoting and interpreted empty fields. Keep the source file when exact reproduction matters.",
      "Bộ đọc có thể đã bỏ dấu ngoặc và diễn giải trường trống. Bạn giữ tệp nguồn khi cần tái hiện chính xác."]],
    [["What does a mart contain?",
      "Mart chứa gì?"],
     ["It holds data prepared for a particular question. Here it contains the visit count and revenue for each room.",
      "Nó giữ dữ liệu chuẩn bị cho câu hỏi cụ thể. Ở đây nó chứa số lượt và doanh thu từng phòng."]],
  ],
  phongVan: [
    [["Would you always choose ELT?",
      "Bạn luôn chọn ELT chứ?"],
     ["“I’d use it when the warehouse can handle the work and the team needs to revisit definitions. I’d still remove restricted fields before loading if the destination shouldn’t hold them.”",
      "“Em dùng khi kho xử lý được và đội cần xét lại định nghĩa. Em vẫn bỏ trường hạn chế trước khi nạp nếu đích không được giữ chúng.”"]],
    [["How would you change a revenue rule safely?",
      "Bạn đổi quy tắc doanh thu an toàn thế nào?"],
     ["“I’d run the new rule against the same input and show the difference by status. Then I’d ask finance to confirm the definition before replacing the published table.”",
      "“Em chạy quy tắc mới trên cùng đầu vào rồi chỉ ra chênh lệch theo trạng thái. Sau đó em nhờ tài chính xác nhận định nghĩa trước khi thay bảng đã công bố.”"]],
  ],
  tiep: link("data-engineering", "dataeng-3-2-batch", "3.2 — Batch extraction: full, incremental, watermark", "3.2 — Trích xuất batch: toàn bộ, tăng dần, watermark"),
  lien: [
    link("privacy-data-law", "pdl-5-3-bi-danh", "Pseudonymisation and anonymisation", "Bí danh hoá và ẩn danh hoá"),
    link("data-engineering", "dataeng-1-4-duckdb", "1.4 — DuckDB: analytics on your laptop", "1.4 — DuckDB: phân tích ngay trên laptop"),
  ],
});
