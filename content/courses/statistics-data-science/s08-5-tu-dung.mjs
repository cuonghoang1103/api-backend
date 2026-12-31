import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo } from './_hinh.mjs';

export const lesson = bai({
  lead: ["A visitor opens LabFlow twice and sees the same screen both times. The event log contains two views, one booking and a delayed confirmation. Your task is to produce a report in which that visitor counts once and the analyst can trace the result back to the original assignment. You will build a small version of that pipeline with Python and DuckDB.","Một khách mở LabFlow hai lần và thấy cùng màn hình. Nhật ký có hai lượt xem, một lượt đặt và một xác nhận đến muộn. Bạn cần làm báo cáo trong đó khách chỉ được tính một lần và người phân tích có thể lần ngược kết quả về lần chia nhóm ban đầu. Bạn sẽ dựng đường ống nhỏ như vậy bằng Python và DuckDB."],
  noiDung: [
    h("Where does the group come from?",
      "Nhóm đến từ đâu?"),
    p("Imagine a receptionist handing each visitor a colored card. Someone who returns tomorrow should get the same color, even if another receptionist is working. A shared ledger would solve the problem, but you can also use a repeatable rule that both desks know.",
      "Bạn hình dung lễ tân phát cho từng khách một thẻ màu. Người quay lại ngày mai cần nhận cùng màu dù nhân viên khác đang trực. Sổ chung giải quyết được việc ấy, nhưng bạn cũng có thể dùng một quy tắc lặp lại được mà cả hai quầy đều biết."),
    p("A <strong>hash</strong> turns a string into a fixed-length sequence of bytes. Small changes in the string typically produce very different outputs, yet the same input always gives the same result. For an experiment you can turn the first bytes into a number and use half the range for each screen.",
      "<strong>Hàm băm</strong> (hash) biến chuỗi thành dãy byte có độ dài cố định. Thay đổi nhỏ trong chuỗi thường cho đầu ra rất khác, còn cùng đầu vào luôn cho cùng kết quả. Với thí nghiệm, bạn có thể đổi những byte đầu thành số rồi dành nửa miền giá trị cho mỗi màn hình."),
    p("The experiment name matters because the same visitor may enter a different trial next month. Including a stable experiment identifier in the input gives each trial its own allocation. Keep the input format fixed, including the account identifier and its encoding.",
      "Tên thí nghiệm quan trọng vì cùng khách có thể tham gia đợt thử khác vào tháng sau. Đưa định danh thí nghiệm ổn định vào đầu vào giúp mỗi đợt có cách chia riêng. Bạn cần giữ cố định định dạng đầu vào, kể cả mã tài khoản và cách mã hoá."),
    soDo(`A[Eligible account] --> B[Stable assignment]
  B --> C[Record screen shown]
  B --> D[Collect outcomes]
  C --> E[Audit coverage]
  D --> F[One row per account]
  E --> F`,
      `A[Tài khoản đủ điều kiện] --> B[Chia nhóm ổn định]
  B --> C[Ghi màn hình đã hiện]
  B --> D[Thu kết quả]
  C --> E[Kiểm độ phủ]
  D --> F[Mỗi tài khoản một hàng]
  E --> F`),
    chay(`from hashlib import sha256
def assign(user):
    key = f"booking-v1:{user}".encode()
    number = int.from_bytes(sha256(key).digest()[:8], "big")
    return "new" if number < 2**63 else "old"

for user in [1, 2, 1, 3]:
    print(user, assign(user))`,
      `1 new
2 old
1 new
3 old`, 'python'),
    p("The import brings in SHA-256 from the standard library. The function joins a fixed experiment label to the account number and encodes the string as bytes. The next line takes the first eight bytes of the digest and reads them as a positive or zero integer with the most significant byte first.",
      "Dòng nạp lấy SHA-256 từ thư viện chuẩn. Hàm ghép nhãn thí nghiệm cố định với số tài khoản rồi mã hoá chuỗi thành byte. Dòng tiếp theo lấy tám byte đầu của giá trị băm rồi đọc thành số nguyên không âm với byte có trọng số lớn nhất ở đầu."),
    p("Eight bytes give 64 bits, so two raised to the power of 63 marks the halfway point. The return line uses that boundary to choose a screen. The loop tries three accounts and repeats account one, which receives new both times.",
      "Tám byte cho 64 bit nên hai mũ 63 đánh dấu điểm giữa. Dòng trả về dùng ranh giới ấy để chọn màn hình. Vòng lặp thử ba tài khoản và lặp tài khoản một, nhận new cả hai lần."),
    p("A fair share in the long run still allows an uneven split in a small group. Check the actual counts against the planned ratio and test the rule across every client that implements it. This demonstration is a fresh assignment rule, while the CSV already contains the results of a separate randomized deal.",
      "Tỷ lệ cân bằng về lâu dài vẫn cho phép nhóm nhỏ bị lệch. Bạn cần kiểm số đếm thực với tỷ lệ dự kiến và thử quy tắc trên mọi ứng dụng khách có triển khai nó. Đây là ví dụ chia nhóm mới, còn CSV đã chứa kết quả của một lần chia ngẫu nhiên riêng."),
    h("What should the service write down?",
      "Dịch vụ cần ghi gì?"),
    p("The assignment record says which version the account should receive. An <strong>exposure event</strong> says the visitor actually reached the point where the design could affect them, such as a successful render of the booking form. A request that fails before rendering can produce an assignment without an exposure.",
      "Bản ghi chia nhóm (assignment) cho biết tài khoản cần nhận phiên bản nào. <strong>Sự kiện tiếp xúc</strong> (exposure) cho biết khách thực sự đã đến điểm thiết kế có thể tác động, chẳng hạn lúc mẫu đặt phòng hiển thị thành công. Yêu cầu lỗi trước khi hiển thị có thể tạo bản ghi chia nhóm mà thiếu sự kiện tiếp xúc."),
    p("For each assignment keep the experiment identifier, the account key, the version and the time in a consistent time zone. For each exposure add a unique event identifier and the version actually displayed. That lets you investigate retries and catch a screen that disagrees with the assigned version.",
      "Với mỗi lần chia, bạn giữ định danh thí nghiệm, mã tài khoản, phiên bản và thời gian theo múi giờ thống nhất. Với mỗi lần tiếp xúc, bạn thêm mã sự kiện duy nhất và phiên bản thực sự hiển thị. Nhờ vậy bạn có thể điều tra lượt thử lại và phát hiện màn hình khác với phiên bản đã chia."),
    p("An outcome record needs its own event identifier, an account key and a timestamp. Decide whether a return means a booking created or a booking completed, then define the observation window relative to assignment. A late confirmation should be handled by a rule for delayed data agreed before analysis.",
      "Bản ghi kết quả cần mã sự kiện riêng, mã tài khoản và dấu thời gian. Bạn quyết định quay lại nghĩa là tạo lượt đặt hay hoàn tất lượt đặt, rồi xác định cửa sổ quan sát tính từ lúc chia. Xác nhận đến muộn cần được xử lý theo quy tắc dữ liệu trễ đã thống nhất trước phân tích."),
    p("Imagine a visitor with two views and three bookings. Joining both raw tables on the account would create six rows and count each booking twice. Reduce each source to the required unit before joining, and check the number of accounts again afterward.",
      "Bạn hình dung một khách có hai lượt xem và ba lượt đặt. Nối trực tiếp hai bảng thô theo tài khoản sẽ tạo sáu hàng và đếm mỗi lượt đặt hai lần. Bạn cần thu gọn từng nguồn về đơn vị mong muốn trước khi nối rồi kiểm lại số tài khoản sau đó."),
    p('Count each booking vertically.', 'Đếm mỗi lượt đặt theo chiều dọc.'),
    hinh({
      x: [0, 4], y: [0, 3], cao: 185, soTruc: false, luoi: false,
      ve: [1, 2].flatMap(i => [
        { chu: i === 1 ? ['View 2', 'Xem 2'] : ['View 1', 'Xem 1'], tai: [.42, i] },
        ...[1, 2, 3].map(j => ({ diem: [[j, i]], chu: ['Booking ' + j, 'Đặt ' + j], mau: i === 1 ? 'cam' : 'xanh' })),
      ]),
    },
      'Illustration of a raw join for one account.', 'Minh hoạ nối bảng thô của một tài khoản.'),
    p('Every booking appears once per view.', 'Mỗi lần xem lại kéo theo đủ ba lượt đặt.'),
    h("A small analysis you can reproduce",
      "Phân tích nhỏ có thể chạy lại"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv with one assignment and one return flag per account. It has no event times or exposure records. We will simulate a successful exposure for everyone and add a duplicate for account one to test the join.","có tệp experiment.csv với một lần chia và một cờ quay lại cho mỗi tài khoản. Tệp thiếu thời gian sự kiện và bản ghi tiếp xúc. Ta sẽ mô phỏng mọi người đều thấy màn hình rồi thêm bản ghi trùng cho tài khoản một để thử phép nối."][i])),
    p("If only one visitor in ten reaches the booking form, a benefit there can look small across all ten. The main intention-to-treat comparison keeps everyone in their assigned group, including people whose page failed. A triggered analysis can focus on visitors reaching the form if both groups log the same event just before the designs diverge. Counting successful renders alone could remove the very people who encountered a failure.",
      "Nếu chỉ một trong mười khách mở mẫu đặt phòng, mức tăng ở nhóm ấy dễ bị pha loãng khi tính trên cả mười người. Phép so chính vẫn giữ mọi tài khoản theo nhóm ban đầu (intention to treat), kể cả người gặp lỗi tải trang. Muốn biết tác động ở người đến được mẫu, đội có thể phân tích theo điểm kích hoạt (triggered analysis), ghi cùng một sự kiện ở cả hai nhóm ngay trước khi giao diện khác nhau. Nếu chỉ ghi khi mẫu mới tải thành công, bạn sẽ loại chính những người gặp lỗi."),
    p("For a live system, distinguish a confirmed absence of a booking from a missing event feed. A complete feed with no booking during a finished window can support a zero. An incomplete feed calls for investigation because a missing record might hide a real return.",
      "Với hệ thống thật, bạn cần phân biệt việc xác nhận không có lượt đặt với việc thiếu luồng sự kiện. Luồng đầy đủ và không có lượt đặt trong cửa sổ đã kết thúc có thể cho phép ghi số không. Luồng thiếu cần điều tra vì bản ghi vắng có thể che một lượt quay lại thật."),
    loi("A team recalculates groups with a new hash because it assumes any fair rule is interchangeable. Many accounts then move to the opposite group in the report, diluting the effect. Preserve the recorded assignment and give a changed rule a new experiment identifier.",
      "Có đội tính lại nhóm bằng hàm băm mới vì cho rằng mọi quy tắc công bằng đều thay thế được nhau. Nhiều tài khoản khi ấy chuyển sang nhóm đối diện trong báo cáo, làm loãng hiệu ứng. Bạn cần giữ bản ghi chia nhóm và cấp định danh thí nghiệm mới khi đổi quy tắc."),
    h("Where a platform can help",
      "Nền tảng có thể giúp ở đâu?"),
    p("GrowthBook, Optimizely and Statsig are examples of platforms the team might consider. Amplitude has operated Statsig since May 2026, so check the current documentation before relying on an older guide. Consult each provider’s own instructions for exporting assignment and exposure records, as those workflows were not tested here.",
      "Khi đánh giá GrowthBook, Optimizely hay Statsig, đội nên mở tài liệu gốc của từng nền tảng để xem cách lấy bản ghi chia nhóm và tiếp xúc. Riêng Statsig do Amplitude vận hành từ tháng 5/2026, nên cần xem hướng dẫn hiện hành trước khi dựa vào tài liệu cũ. Cách xuất dữ liệu ở ba nền tảng này chỉ để đọc hiểu, chưa chạy ở đây."),
    p("For the mechanics of storing and transforming larger event tables, use the Data Engineering lesson on DuckDB linked below. Here we need only enough SQL to verify that the statistical comparison uses the intended people. You can run the query directly from a Python script beside the CSV.",
      "Để tìm hiểu cách lưu và biến đổi bảng sự kiện lớn, bạn xem bài DuckDB của khoá Data Engineering ở cuối bài. Ở đây ta chỉ cần đủ SQL để xác nhận phép so thống kê dùng đúng người dự kiến. Bạn có thể chạy truy vấn trực tiếp từ tệp Python cạnh CSV.")
  ],
  may: true,
  phut: 40,
  viec: [
    ["Run the assignment example and check that account one gets the same result on both visits. Then write a query with one row per assigned visitor, adding a second simulated view for account one.","Chạy ví dụ chia nhóm rồi kiểm tài khoản một nhận cùng kết quả ở hai lần ghé. Sau đó viết truy vấn có một hàng cho mỗi khách được chia, thêm lượt xem mô phỏng thứ hai cho tài khoản một."],
    ["Count assignments, distinct exposed accounts and returns by screen. Calculate return rates and use a chi-square test for a two-by-two table of returns and misses.","Đếm người được chia, tài khoản tiếp xúc riêng biệt và số người quay lại theo màn hình. Tính tỷ lệ quay lại rồi dùng kiểm định chi bình phương cho bảng hai nhân hai gồm người quay lại và người vắng."],
    ["Write a short audit note describing which counts are observed and which are simulated. Compare the gain with the generator’s three percentage points and identify a check you would need before approving a production report.","Viết ghi chú kiểm tra mô tả số đếm nào quan sát được và số nào mô phỏng. So mức tăng với ba điểm phần trăm của bộ sinh rồi nêu một phép kiểm cần làm trước khi duyệt báo cáo thật."]
  ],
  giai: [
    chay(`import duckdb
from scipy.stats import chi2_contingency
sql = """
WITH assigned AS (
    SELECT user_id, variant, booked_again FROM read_csv_auto('experiment.csv')
), exposures AS (
    SELECT user_id FROM assigned
    UNION ALL SELECT 1
), seen AS (
    SELECT DISTINCT user_id FROM exposures
)
SELECT variant, count(*) AS users, count(seen.user_id) AS exposed,
       sum(booked_again) AS returns
FROM assigned LEFT JOIN seen USING (user_id)
GROUP BY variant ORDER BY variant
"""
rows = duckdb.sql(sql).fetchall()
print(rows)
counts = [r[3] for r in rows]
totals = [r[1] for r in rows]
print([round(k / n, 4) for k, n in zip(counts, totals)])
table = [[k, n - k] for k, n in zip(counts, totals)]
print(round(float(chi2_contingency(table).pvalue), 4))`,
      `[('new', 3039, 3039, 714), ('old', 2961, 2961, 607)]
[0.2349, 0.205]
0.0056`, 'python'),
    p("The imports provide the local SQL engine and the contingency table test. The first query block reads the assigned accounts and their flags. The second copies every account into the simulated views and appends one extra view, while the third keeps distinct accounts.",
      "Hai dòng nạp cung cấp bộ máy SQL cục bộ và kiểm định bảng chéo. Khối truy vấn đầu đọc tài khoản đã chia cùng cờ kết quả. Khối thứ hai chép mọi tài khoản vào lượt xem mô phỏng rồi thêm một lượt, còn khối thứ ba giữ tài khoản riêng biệt."),
    p("The left join preserves all assignments and the grouped query counts rows, matched accounts and positive flags. Ordering by variant puts new first. The first print confirms that the duplicate view did not inflate the 3,039 new and 2,961 old assignments.",
      "Phép nối trái giữ mọi người được chia, truy vấn nhóm đếm hàng, tài khoản khớp và cờ dương. Sắp theo variant đưa new lên trước. Dòng in đầu xác nhận lượt xem trùng không làm phình số 3.039 người nhóm mới và 2.961 người nhóm cũ."),
    p("The next two lines extract the return counts and totals by position. Dividing each pair gives 0.2349 and 0.2050 after rounding, a gain of about 2.99 percentage points. The table then adds the misses by subtracting successes from totals.",
      "Hai dòng tiếp theo lấy số quay lại và tổng theo vị trí. Chia từng cặp cho 0,2349 và 0,2050 sau khi làm tròn, tăng khoảng 2,99 điểm phần trăm. Bảng sau đó thêm số người vắng bằng cách trừ số thành công khỏi tổng."),
    p('Compare rates after deduplication.', 'So tỷ lệ sau khi khử trùng lặp.'),
    hinh(cotSo(['Return rate (%)', 'Tỷ lệ quay lại (%)'], [[['Old', 'Cũ'], 20.5], [['New', 'Mới'], 23.49]]),
      'Repeat bookers per hundred assigned accounts.', 'Người đặt lại trên mỗi trăm tài khoản được chia.'),
    p('The gap is about three per hundred.', 'Chênh lệch khoảng ba người trên một trăm.'),
    p("To put a range on the gain, pass the same counts and totals to Newcombe’s method, with the new screen first. The final line converts the limits to percentage points and prints two decimals.",
      "Muốn biết mức tăng có thể dao động trong khoảng nào, ta truyền lại số người quay lại và tổng số người của từng nhóm cho hàm Newcombe, vẫn đặt màn hình mới trước. Dòng cuối đổi hai đầu mút sang điểm phần trăm rồi in hai chữ số thập phân."),
    chay(`from statsmodels.stats.proportion import confint_proportions_2indep
lo, hi = confint_proportions_2indep(
    counts[0], totals[0], counts[1], totals[1], method="newcomb")
print(f"{100 * lo:.2f} {100 * hi:.2f}")`, `0.90 5.09`, "python"),
    p("The chi-square test checks independence with Yates’s continuity correction for the two-by-two table and gives p = 0.0056. For the manager I would add the 95% Newcombe confidence interval calculated in lesson 7.4, from 0.90 to 5.09 percentage points. It includes the simulated gain of three points. Exposure coverage here is artificial, so I would check the actual logs before approving a launch.",
      "Phép kiểm chi bình phương kiểm tra tính độc lập với hiệu chỉnh liên tục Yates cho bảng hai nhân hai, cho p = 0,0056. Quản lý còn cần biết mức tăng có thể lớn đến đâu, nên tôi sẽ ghi thêm khoảng tin cậy Newcombe 95% đã tính ở bài 7.4, từ 0,90 đến 5,09 điểm phần trăm. Mức tăng thật ba điểm nằm trong khoảng ấy, còn độ phủ tiếp xúc ở đây là giả lập nên phải kiểm lại nhật ký thật trước khi duyệt.")
  ],
  tuKiem: [
    [["Why include the experiment label in the hash?","Vì sao đưa nhãn thí nghiệm vào hàm băm?"],["It gives each trial a separate input for the same account. Otherwise a visitor could keep receiving the same side of every comparison.","Nó cho mỗi đợt thử một đầu vào riêng với cùng tài khoản. Nếu thiếu, khách có thể luôn nhận cùng một phía trong mọi phép so."]],
    [["Why record the displayed version separately?","Vì sao ghi riêng phiên bản hiển thị?"],["The client may show a different version from the one assigned. Comparing the two records can expose a delivery problem.","Ứng dụng khách có thể hiện phiên bản khác với bản được chia. So hai bản ghi giúp phát hiện sự cố phân phối."]],
    [["Why use a left join?","Vì sao dùng phép nối trái?"],["It keeps assigned accounts even when they lack a matching exposure. An inner join could silently remove visitors who encountered a broken screen.","Nó giữ tài khoản được chia ngay cả khi thiếu tiếp xúc tương ứng. Phép nối trong có thể âm thầm loại khách gặp màn hình lỗi."]],
    [["What does the extra view test?","Lượt xem bổ sung kiểm tra điều gì?"],["It checks whether repeated visits inflate the denominator. The distinct account step should leave the assignment counts unchanged.","Nó kiểm xem lượt ghé lặp lại có làm phình mẫu số không. Bước lấy tài khoản riêng biệt phải giữ nguyên số người đã chia."]]
  ],
  phongVan: [
    [["How would you investigate a sudden drop in exposures?","Bạn điều tra mức giảm tiếp xúc đột ngột thế nào?"],["“I would compare assignments and renders by client version and time, then inspect failed requests around the first missing events. That would help me distinguish a broken form from a broken logger.”","“Em sẽ so số lượt chia và hiển thị theo phiên bản ứng dụng khách cùng thời gian, rồi xem yêu cầu lỗi quanh lúc bắt đầu thiếu sự kiện. Nhờ vậy em có thể phân biệt mẫu đặt phòng hỏng với bộ ghi nhật ký hỏng.”"]],
    [["What would you ask for before accepting a dashboard result?","Bạn yêu cầu gì trước khi chấp nhận kết quả trên bảng theo dõi?"],["“I would ask for the original assignment list, the outcome definition and the cutoff time. Then I would reproduce the group counts and rates from the underlying records and check how retries were handled.”","“Em sẽ xin danh sách chia nhóm ban đầu, định nghĩa kết quả và thời điểm chốt. Sau đó em tính lại số người và tỷ lệ từng nhóm từ bản ghi gốc rồi kiểm cách xử lý lượt thử lại.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-9-1-neu-da-hoc-tuong-quan', "9.1 — Beyond \"correlation is not causation\": potential outcomes and the fundamental problem", "9.1 — Vượt qua câu \"tương quan không phải nhân quả\": kết cục tiềm năng và vấn đề nền tảng"),
  lien: [
    link("data-engineering", "dataeng-1-4-duckdb", "DuckDB on your laptop", "DuckDB trên laptop"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
