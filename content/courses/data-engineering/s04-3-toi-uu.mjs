import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The monthly activity chart is quick for one room, but the product team now wants to see how many people pressed Submit across all rooms. The same event table has to answer both questions. You’ll read the query plan, test an index that looks promising and decide whether a second ordering earns its storage space.","Biểu đồ hoạt động tháng chạy nhanh cho một phòng, nhưng đội sản phẩm muốn biết có bao nhiêu lần nhấn Gửi ở mọi phòng. Cùng bảng sự kiện phải trả lời cả hai câu hỏi. Bạn sẽ đọc kế hoạch truy vấn, thử một chỉ mục có vẻ hợp lý và cân nhắc thứ tự lưu thứ hai có đáng tốn chỗ không."],
  noiDung: [
    h("Start with the part you can discard",
      "Bắt đầu từ phần có thể bỏ qua"),
    p("The product team defines one press as one <code>submit_booking</code> event. A student who presses twice contributes two events, and a failed submission still counts. If the question changes to confirmed bookings, the team needs the booking records rather than a faster scan of this event table.",
      "Đội sản phẩm quy ước một lần nhấn là một sự kiện <code>submit_booking</code>. Sinh viên nhấn hai lần góp hai sự kiện, kể cả gửi thất bại vẫn tính. Nếu câu hỏi chuyển sang lượt đặt đã xác nhận, đội cần bản ghi đặt phòng thay vì quét bảng này nhanh hơn."),
    p("A partition is a group of parts that share a value calculated at insert time. Grouping by the year and month of the event lets the reader discard whole months outside the query. It also lets an operator retire a whole month when the retention policy permits it.",
      "Phân vùng (partition) là nhóm part chung giá trị được tính khi chèn. Gom theo năm và tháng xảy ra sự kiện giúp máy loại cả tháng ngoài truy vấn. Người vận hành cũng có thể bỏ nguyên tháng khi chính sách lưu trữ cho phép."),
    p("Why stop at the month? A batch covering three months can create at least three parts, and splitting it by day could create ninety-one on this dataset. Background merges cannot combine parts across those boundaries, so very fine partitions can leave many small files long after the import ends.",
      "Vì sao dừng ở tháng? Một lô trải ba tháng có thể tạo ít nhất ba part, còn chia theo ngày có thể tạo 91 part trên bộ này. Gộp nền không ghép được qua ranh giới ấy nên phân vùng quá nhỏ có thể để lại nhiều tệp nhỏ lâu sau khi nhập xong."),
    p("At LabFlow, the operator wants to retire a whole month at once, and the product team usually compares months. Both jobs can use the same boundary. If the operator had to replace a single day every night and each daily delivery were large enough to fill several parts, I would test daily partitions instead.",
      "Ở LabFlow, người vận hành muốn bỏ nguyên tháng một lần, còn đội sản phẩm thường so tháng này với tháng khác. Cả hai việc đều dùng được cùng ranh giới. Nếu mỗi đêm phải thay riêng một ngày và lô mỗi ngày đủ lớn để lấp đầy nhiều part, tôi sẽ thử chia theo ngày."),
    h("Can the reader skip any more?",
      "Máy còn bỏ qua được gì nữa?"),
    p("Once ClickHouse has found October, what can it do with the room number at the front of the key? Here we asked for every room, so that number cannot rule anything out. A data skipping index gives the engine another way to avoid a read. If the index says a group contains only views and form openings, there is no point opening it to count submissions.",
      "Tìm được tháng mười rồi, ClickHouse còn tận dụng được mã phòng đứng đầu khoá không? Lần này ta hỏi mọi phòng nên mã ấy chẳng giúp loại nhóm nào. Chỉ mục bỏ qua dữ liệu (data skipping index) cho máy thêm cách tránh đọc. Nếu chỉ mục cho biết một nhóm chỉ có lượt xem và mở biểu mẫu thì chẳng cần mở nhóm ấy để đếm lượt gửi."),
    p("The set variant stores distinct values up to a limit. If a group exceeds that limit, the index cannot use that group’s set to rule out a match. Here there are only three possible names, so a limit of eight leaves room for all of them.",
      "Biến thể set lưu các giá trị phân biệt tới một giới hạn. Nếu nhóm vượt giới hạn, chỉ mục không dùng được tập ấy để loại nhóm. Ở đây chỉ có ba tên nên mức tám đủ chỗ cho tất cả."),
    loi("An engineer sees just three values and assumes a set index must be selective. If all three names appear on every page, every page passes the test. The index then adds work to each write while saving no reads for this filter.",
      "Kỹ sư thấy chỉ có ba giá trị nên nghĩ chỉ mục set chắc chắn lọc tốt. Nếu cả ba tên đều xuất hiện trên mọi trang, trang nào cũng qua phép kiểm. Chỉ mục khi ấy tăng việc mỗi lần ghi mà chẳng tiết kiệm lượt đọc nào cho điều kiện này."),
    p("For a rare event that appears in just a few rooms, the same index could pay for itself. What matters is the distribution inside the stored groups, and a new batch can change that distribution even when the list of possible names stays fixed.",
      "Với sự kiện hiếm chỉ có ở vài phòng, cùng chỉ mục ấy có thể đáng dùng. Điều quan trọng là phân bố trong các nhóm đã lưu, mà lô mới có thể đổi phân bố dù danh sách tên vẫn giữ nguyên."),
    p("The alternative is to store a second copy sorted by event name and time. ClickHouse calls such an alternative layout a projection, and can choose it when planning a query against the original table. The application keeps one table name while the database maintains the extra layout alongside the original parts.",
      "Một cách khác là lưu bản thứ hai xếp theo tên sự kiện và thời gian. ClickHouse gọi bố trí thay thế này là projection và có thể chọn nó khi lập kế hoạch truy vấn trên bảng gốc. Ứng dụng vẫn dùng một tên bảng, cơ sở dữ liệu duy trì bố trí thêm bên cạnh part ban đầu."),
    soDo(`A[Three months] --> B[October parts]
  B --> C[Check sets in room order]
  B --> D[Read by event name]`,
      `A[Ba tháng] --> B[Part tháng mười]
  B --> C[Kiểm tập theo phòng]
  B --> D[Đọc theo tên sự kiện]`),
    h("Read the plan alongside the measurement",
      "Đọc kế hoạch cùng số đo"),
    p(
      "Run this Python script beside " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + " with <code>clickhouse</code> on your command path. It uses a temporary local database and a deliberately small group size. The plan describes what the engine expects to visit, while the JSON statistics tell us what the query actually read on this run.",
      "Chạy script Python cạnh " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + " ở nơi gọi được <code>clickhouse</code>. Script dùng cơ sở dữ liệu local tạm và cố ý chọn nhóm nhỏ. Kế hoạch mô tả nơi máy dự kiến ghé, còn thống kê JSON cho biết truy vấn thực sự đọc gì ở lượt này."),
    chay(`import json
import subprocess
from tempfile import TemporaryDirectory

def run(sql):
    return subprocess.check_output(
        ['clickhouse', 'local', '--path', path, '--multiquery', '--query', sql],
        text=True)

def measure(sql):
    result = json.loads(run(sql + ' FORMAT JSON'))
    read_rows = result['statistics']['rows_read']
    print(result['data'][0]['hits'], read_rows)

with TemporaryDirectory(dir='.') as path:
    run("""CREATE TABLE traffic (event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_at)
ORDER BY (lab_id, event_at, event_id)
SETTINGS index_granularity = 256;
INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames);
ALTER TABLE traffic ADD INDEX event_set event_name TYPE set(8) GRANULARITY 1;
ALTER TABLE traffic MATERIALIZE INDEX event_set SETTINGS mutations_sync=2;""")
    query = """SELECT count() AS hits FROM traffic
WHERE event_at >= '2026-10-01' AND event_at < '2026-11-01'
  AND event_name = 'submit_booking'"""
    plan = run('EXPLAIN indexes=1 ' + query + ' FORMAT TSVRaw')
    for line in plan.splitlines():
        if 'Parts:' in line or 'Granules:' in line or 'event_set' in line:
            print(line.strip())
    measure(query)
    run("""ALTER TABLE traffic ADD PROJECTION by_kind
(SELECT * ORDER BY (event_name, event_at, event_id));
ALTER TABLE traffic MATERIALIZE PROJECTION by_kind SETTINGS mutations_sync=2;""")
    plan = run('EXPLAIN indexes=1 ' + query + ' FORMAT TSVRaw')
    print('by_kind' in plan)
    measure(query + ' SETTINGS force_optimize_projection=1')`,
      `Parts: 1 | Granules: 27
Parts: 1/3
Granules: 27/79
Parts: 1/1
Granules: 27/27
Parts: 1/1
Granules: 27/27
Name: event_set
Parts: 1/1
Granules: 27/27
971 6836
True
971 1280`, "python"),
    p("Start with <code>run</code>, which keeps using the same directory so the next command can see the table just created. The helper <code>measure</code> asks for JSON and prints the match count next to the number of rows read. Inside the temporary directory we set up monthly partitions and the room-first order, load the CSV and ask for one set of event names per granule.",
      "Bạn đọc từ <code>run</code> trước. Hàm này luôn dùng cùng thư mục để lệnh sau nhìn thấy bảng vừa tạo. Hàm <code>measure</code> xin kết quả JSON rồi in số lượt khớp cạnh số hàng đã đọc. Trong thư mục tạm, ta chia bảng theo tháng, xếp phòng trước, nạp CSV rồi yêu cầu lưu một tập tên sự kiện cho mỗi granule."),
    p("The request to materialize the index matters because the table already holds all three months. Waiting for the change to finish makes the following test meaningful. The script asks for the execution plan with index details and prints only lines about parts, granules and the named index.",
      "Lệnh dựng chỉ mục cho dữ liệu cũ rất quan trọng vì bảng đã có đủ ba tháng. Đợi thay đổi hoàn tất giúp phép thử tiếp theo có ý nghĩa. Script xin kế hoạch thực thi (execution plan) kèm chi tiết chỉ mục và chỉ in dòng về part, granule và tên chỉ mục."),
    p("Read the fractions from top to bottom. The first pruning step leaves one part out of three and 27 granules out of 79. Once the plan reaches the named index, all 27 survive, so the database reads 6,836 rows to find 971 submissions.",
      "Đọc các phân số từ trên xuống. Bước loại đầu giữ một trong ba part và 27 trong 79 granule. Đến chỉ mục có tên, cả 27 đều còn nên máy đọc 6.836 hàng để tìm 971 lượt gửi."),
    p("The second alteration registers a projection containing every column in a different order and builds it for old parts. The script checks whether its name appears in the new plan, then requires a projection for the measured run. The same 971 submissions now take 1,280 input rows on this setup.",
      "Lệnh sửa thứ hai đăng ký projection chứa mọi cột theo thứ tự khác rồi dựng cho part cũ. Script kiểm tên trong kế hoạch mới rồi yêu cầu dùng projection ở lượt đo. Cùng 971 lượt gửi giờ cần đọc 1.280 hàng trên cấu hình này."),
    p("Could you add the same projection to the booking table from lesson 4.2? On the lab build, creating a ReplacingMergeTree table with a projection raised error 344 because <code>deduplicate_merge_projection_mode</code> defaults to <code>throw</code>. When a merge removes old booking versions, the extra copy must reflect that change too. Choose <code>drop</code> to discard affected projections or <code>rebuild</code> to recreate them at extra cost.",
      "Bạn thêm projection như vậy vào bảng đặt phòng ở bài 4.2 được không? Trên bản dùng trong phòng lab, tạo bảng ReplacingMergeTree có projection báo lỗi 344 vì <code>deduplicate_merge_projection_mode</code> mặc định là <code>throw</code>. Khi gộp làm mất phiên bản đặt phòng cũ, bản sao cũng phải phản ánh thay đổi ấy. Bạn chọn <code>drop</code> để bỏ projection bị ảnh hưởng hoặc <code>rebuild</code> để dựng lại và chấp nhận thêm công xử lý."),
    p("A fast plan can still disappoint the person waiting for the chart. If the application opens a fresh connection for every panel, or asks for hundreds of thousands of rows to draw a single line, the saved disk reads may barely affect the wait. Measure the database call separately from the time to receive and draw the result, then decide which part of the request deserves attention first.",
      "Kế hoạch nhanh vẫn có thể khiến người xem biểu đồ chờ lâu. Nếu ứng dụng mở kết nối mới cho từng ô hoặc xin hàng trăm nghìn hàng để vẽ một đường, tiết kiệm lượt đọc đĩa có thể chẳng giảm mấy thời gian chờ. Đo riêng thời gian gọi cơ sở dữ liệu và thời gian nhận rồi vẽ kết quả trước khi chọn phần cần xử lý."),
    h("Keep the join small enough to finish",
      "Giữ phép nối đủ nhỏ để chạy xong"),
    p("The next chart needs the faculty name beside each count. If the mapping is stable, aggregate by room first, join the twenty room records and then add the subtotals by faculty. A large join on individual events would repeat the lookup and could require far more memory for the intermediate result.",
      "Biểu đồ tiếp theo cần tên khoa cạnh số đếm. Nếu ánh xạ ổn định, ta tổng hợp theo phòng trước, nối hai mươi bản ghi phòng rồi cộng các tổng nhỏ theo khoa. Nối lớn trên từng sự kiện sẽ lặp tra cứu và có thể cần nhiều bộ nhớ hơn cho kết quả trung gian."),
    p("If rooms changed faculty during October, one monthly subtotal per room would erase the dates you need to assign the correct owner. Keep the relevant time range in the grouping or join to the historical mapping before aggregating. Check that each event matches exactly one mapping row before trusting the totals.",
      "Nếu phòng đổi khoa trong tháng mười, một tổng tháng mỗi phòng sẽ làm mất ngày cần để xác định đúng khoa. Giữ khoảng thời gian liên quan trong phép nhóm hoặc nối với lịch sử phân công trước khi tổng hợp. Nếu một phòng khớp hai dòng phân công cùng lúc, phép nối sẽ tính một lượt gửi thành hai, nên bạn cần kiểm từng sự kiện chỉ khớp đúng một dòng."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Change the filter to room views and predict whether the projection will save as many reads as it did for submissions.","Đổi điều kiện sang lượt xem phòng và dự đoán projection có tiết kiệm được nhiều lượt đọc như với lượt gửi không."],
    ["Compare the index plan, result and read counts across two runs. Decide which layout you would keep for a dashboard that mostly shows room views.","So kế hoạch chỉ mục, kết quả và số hàng đọc qua hai lần. Chọn bố trí bạn sẽ giữ cho bảng điều khiển chủ yếu hiển thị lượt xem phòng."],
  ],
  giai: [
    p("Replace the event name inside the query and leave the rest of the script intact. The following lines include the plan summary and both measurements.",
      "Thay tên sự kiện trong truy vấn rồi giữ nguyên phần còn lại của script. Các dòng dưới gồm tóm tắt kế hoạch và cả hai phép đo."),
    chay(`    query = """SELECT count() AS hits FROM traffic
WHERE event_at >= '2026-10-01' AND event_at < '2026-11-01'
  AND event_name = 'view_lab'"""`,
      `Parts: 1 | Granules: 27
Parts: 1/3
Granules: 27/79
Parts: 1/1
Granules: 27/27
Parts: 1/1
Granules: 27/27
Name: event_set
Parts: 1/1
Granules: 27/27
4129 6836
True
4129 4276`, "python"),
    p("The set still skips nothing, and the projection now reads 4,276 rows for 4,129 matches. Views occupy much more of October than submissions, leaving fewer rows to skip. I would compare the savings across the actual query mix with the added storage and write work before keeping the copy.",
      "Tập vẫn chẳng bỏ qua được gì, còn projection đọc 4.276 hàng cho 4.129 kết quả. Lượt xem chiếm phần lớn hơn trong tháng mười so với lượt gửi nên còn ít hàng để bỏ qua. Tôi sẽ so khoản tiết kiệm trên các truy vấn thật với dung lượng và công ghi thêm trước khi giữ bản sao."),
  ],
  tuKiem: [
    [["What does one part out of three tell you?","Một part trong ba cho biết gì?"],
      ["Only the October part remains after that stage. The fraction describes parts, so it cannot tell you exactly how many matching events there are.","Chỉ part tháng mười còn lại sau bước ấy. Phân số mô tả part nên không cho biết chính xác số sự kiện khớp."]],
    [["Can a set index answer the count by itself?","Chỉ mục set tự trả lời số đếm được không?"],
      ["A set can tell you that at least one student pressed Submit in a group, but it forgets how many did. To get the exact count, ClickHouse still has to inspect the matching group.","Tập cho biết có ít nhất một lần nhấn Gửi trong nhóm nhưng không giữ số lần nhấn. Muốn biết chính xác, ClickHouse vẫn phải xem nhóm ấy."]],
    [["Why build the projection explicitly?","Vì sao cần dựng projection rõ ràng?"],
      ["The existing parts predate the new definition. Materializing them gives the planner an alternative layout for the data already loaded.","Các part hiện có ra đời trước định nghĩa mới. Dựng projection cho chúng giúp bộ lập kế hoạch có thêm cách đọc dữ liệu đã nạp."]],
    [["What breaks if a room has two faculty matches?","Hai dòng khoa khớp một phòng làm hỏng gì?"],
      ["The join can duplicate the count for that room. Check uniqueness at the relevant date before comparing faculty totals.","Phép nối có thể nhân đôi số đếm phòng ấy. Kiểm tính duy nhất tại ngày liên quan trước khi so tổng theo khoa."]],
  ],
  phongVan: [
    [["How would you justify a second layout?","Bạn thuyết phục đội giữ bố trí thứ hai thế nào?"],
      ["“I’d bring the same query and answer from both runs, together with the read counts. Then I’d replay the common filters and measure storage and insert throughput. If only a rare report benefits, I’d probably keep the simpler table.”","“Em mang cùng truy vấn và đáp án của hai lượt cùng số hàng đọc. Sau đó em chạy lại các điều kiện phổ biến rồi đo dung lượng và thông lượng chèn. Nếu chỉ báo cáo hiếm khi dùng được lợi, em có lẽ giữ bảng đơn giản.”"]],
    [["Why did your index fail to help?","Vì sao chỉ mục của bạn chẳng giúp gì?"],
      ["“The filter was selective across the table, but every local group contained that value. I’d look at how the values cluster before adding another index. The plan already showed that every October granule survived.”","“Điều kiện lọc chọn ít hàng trên toàn bảng, nhưng nhóm nào cũng có giá trị ấy. Em xem các giá trị tập trung thế nào trước khi thêm chỉ mục khác. Kế hoạch đã cho thấy mọi granule tháng mười đều còn.”"]],
  ],
  tiep: link("data-engineering", "dataeng-4-4-van-hanh", "4.4 — Running ClickHouse", "4.4 — Vận hành ClickHouse"),
  lien: [
    link("postgresql", "postgresql-10-1-doc-explain", "Reading EXPLAIN", "Đọc EXPLAIN"),
    link("data-engineering", "dataeng-11-3-chi-phi", "Platform costs", "Chi phí nền tảng"),
  ],
});
