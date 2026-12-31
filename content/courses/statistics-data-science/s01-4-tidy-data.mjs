import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The safety team sends you a spreadsheet with one column for each month. Next month they will add another column, and the report will silently ignore it. You’ll design a table that accepts a new month as new data and a project that can rebuild the report from the original records.", "Đội an toàn gửi bảng tính mỗi tháng một cột. Tháng sau họ thêm cột và báo cáo sẽ lặng lẽ bỏ qua. Bạn sẽ thiết kế bảng nhận tháng mới như dữ liệu mới và dự án có thể dựng lại báo cáo từ bản ghi gốc."],
  noiDung: [
    h("When the heading contains a value", "Khi tiêu đề chứa một giá trị"),
    p("Think of a paper attendance register. A teacher can find a student’s name and run a finger along the row to see who came on Tuesday. A program asked to count attendance by day has to discover which headings are dates and which describe the student.", "Bạn hình dung sổ điểm danh giấy. Giáo viên tìm tên rồi lần ngang dòng để xem ai đến thứ Ba. Chương trình được giao đếm người theo ngày lại phải nhận ra tiêu đề nào là ngày và tiêu đề nào mô tả người học."),
    p("The experiment file from lesson 0.1 gives us a smaller version of the same puzzle. It stores hours before and after a change in separate columns. That layout is handy for subtracting two values for one person, but a report comparing periods needs a way to treat the period as data.", "Tệp experiment ở bài 0.1 cho ta phiên bản nhỏ hơn của câu đố. Nó lưu giờ trước và sau thay đổi trong hai cột riêng. Bố cục ấy tiện khi trừ hai giá trị cùng người nhưng báo cáo so các kỳ cần cách coi kỳ là dữ liệu."),
    soDo("A[Original files] --> B[Validated tables]\n  B --> C[Report with checks]", "A[Tệp gốc] --> B[Bảng đã kiểm]\n  B --> C[Báo cáo kèm phép kiểm]"),
    h("Decide what a row means first", "Quyết định nghĩa của dòng trước"),
    p("Hadley Wickham’s 2014 paper on tidy data gives three rules. Each variable gets a column, each observation gets a row, and each type of observational unit gets its own table. The rules make sense once you define what you are trying to observe.", "Bài viết năm 2014 về dữ liệu gọn (tidy data) của Hadley Wickham nêu ba quy tắc. Mỗi biến có một cột, mỗi quan sát có một dòng và mỗi loại đơn vị quan sát có bảng riêng. Các quy tắc có nghĩa khi bạn xác định muốn quan sát gì."),
    p("Suppose the observation is one user in one period. A variable is a property that can vary across those observations, such as the period or the number of hours. The combination of user and period should then identify one row, even though the user alone appears twice.", "Giả sử quan sát là một người trong một kỳ. Biến là thuộc tính có thể thay đổi giữa các quan sát ấy như kỳ hoặc số giờ. Tổ hợp người và kỳ khi đó phải xác định một dòng dù riêng người dùng xuất hiện hai lần."),
    p("If the observation is instead a person with a pair of measurements, keeping the pair together can be reasonable. The important question is whether the analysis treats the two values as distinct properties or as repeated measurements of the same property. Write that decision down before reshaping anything.", "Nếu quan sát là một người với cặp phép đo, giữ cặp cùng nhau có thể hợp lý. Câu hỏi quan trọng là phân tích coi hai giá trị là hai thuộc tính riêng hay hai lần đo cùng thuộc tính. Bạn ghi quyết định ấy trước khi đổi hình bảng."),
    h("Reshape a small example and check the result", "Đổi dạng ví dụ nhỏ rồi kiểm kết quả"),
    p("Tomorrow the lead may ask how many people used a room in each period. Counting every populated cell would include the person with zero hours. Dropping every row containing a blank would also lose the second person’s three recorded hours. Keeping each measurement separate lets you define actual use for each period while preserving everything you know about the other one.", "Thử tưởng tượng sáng mai trưởng nhóm cần đếm bao nhiêu người dùng phòng trong từng kỳ. Nếu nhìn bảng có hai cột giờ rồi đếm mọi ô có số, bạn sẽ tính cả người dùng 0 giờ. Nếu bỏ mọi dòng có ô trống, bạn lại mất luôn ba giờ đã ghi của người thứ hai. Đó là lý do ta giữ hai phép đo tách nhau và quyết định riêng thế nào là đã sử dụng phòng."),
    p("Try two people with two periods each. One person used no hours before the change, and the other has an unknown value after it. Keeping both records lets you see the difference between an observed zero and an absent measurement.", "Bạn thử hai người mỗi người hai kỳ. Một người dùng 0 giờ trước thay đổi, còn người kia thiếu giá trị sau đó. Giữ cả hai bản ghi giúp phân biệt số 0 quan sát được với phép đo vắng mặt."),
    chay(`import pandas as pd

wide = pd.DataFrame({"user": [1, 2], "before": [0, 3], "after": [2, None]})
long = wide.melt(id_vars="user", var_name="period", value_name="hours")
assert not long.duplicated(["user", "period"]).any()
print(long.to_string(index=False))
print(long.groupby("period").hours.agg(["size", "count", "sum"]))`,
      ` user period  hours
    1 before    0.0
    2 before    3.0
    1  after    2.0
    2  after    NaN
        size  count  sum
period        \u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020
after      2      1  2.0
before     2      2  3.0`, "python"),
    p("In the final line, size counts both people in each period, while count includes only known durations. The earlier total of three hours covers two people and the later two hours cover only user one. Reporting a one-hour drop would silently treat user two’s missing duration as zero. Follow user 1 along the line.", "Trong dòng cuối, <code>size</code> đếm cả hai người ở mỗi kỳ, còn <code>count</code> chỉ đếm người có số giờ. Vì vậy tổng trước thay đổi là 3 giờ của hai người, còn tổng sau chỉ là 2 giờ của người số 1. Nếu báo rằng số giờ đã giảm một tiếng, bạn đã ngầm coi ô trống của người số 2 là 0. Lần theo đường nối của người 1."),
    hinh({ x: [0, 3], y: [0, 4], truc: ["", "", "Hours", "Giờ"], ve: [
      { tai: [1, 3.6], chu: ["Before", "Trước"], mau: "den" },
      { tai: [2, 3.6], chu: ["After", "Sau"], mau: "den" },
      { diem: [[1, 0.0]], chu: "0", mau: "xanh" },
      { diem: [[1, 3]], chu: "3", mau: "cam" },
      { diem: [[2, 2]], chu: "2", mau: "xanh" },
      { doan: [[1, 0], [2, 2]], mau: "xanh" },
      { tai: [2, 3], chu: ["Missing", "Thiếu"], mau: "cam" }
    ] },
      "User 2 has three hours before and an unknown value after.", "Người 2 có ba giờ trước và thiếu số đo sau."),
    p("Can we draw the second line?", "Ta nối được đường thứ hai chưa?"),
    loi("An analyst joins every rating to every booking in the same room because both tables contain a room number. A room with ten ratings and twenty bookings produces two hundred pairs, inflating counts on both sides. Aggregate each table to the intended unit before joining.", "Nhà phân tích ghép mọi đánh giá với mọi lượt đặt cùng phòng vì hai bảng đều có mã phòng. Phòng có mười đánh giá và hai mươi lượt đặt sinh hai trăm cặp, làm phồng số đếm hai phía. Bạn tổng hợp từng bảng về đơn vị định dùng trước khi ghép."),
    h("Give each file a job", "Giao cho mỗi tệp một việc"),
    p("A colleague who opens your project should be able to tell which files came from outside and which can be rebuilt. Put the untouched exports in <code>data/raw</code> and the validated tables in <code>data/processed</code>. Keep the transformation script at the project root and document the order of execution in a short README.", "Đồng nghiệp mở dự án cần nhận ra tệp nào từ bên ngoài và tệp nào dựng lại được. Bạn đặt bản xuất nguyên vẹn trong <code>data/raw</code> và bảng đã kiểm trong <code>data/processed</code>. Đặt script biến đổi ở gốc dự án và ghi thứ tự chạy trong README ngắn."),
    p("Use <code>notebooks</code> for experiments and <code>reports</code> for the results you hand over. If an experiment becomes part of the official calculation, move that step into the repeatable script. A reader can then rebuild the report without knowing which notebook cells you ran last Friday.", "Bạn dùng <code>notebooks</code> cho thử nghiệm và <code>reports</code> cho kết quả bàn giao. Khi thử nghiệm thành một phần phép tính chính thức, bạn chuyển bước ấy vào script chạy lại được. Người đọc dựng lại báo cáo mà không cần biết thứ Sáu bạn chạy những ô nào."),
    p("There is a useful test for deciding whether a table should accept a new column. Imagine a third period in which the team measures hours again. If the new period belongs to the same series, a new observation should work with the existing report logic, and the expected count of rows should increase accordingly.", "Có phép thử hữu ích để quyết định có nên thêm cột cho bảng. Bạn hình dung kỳ thứ ba đội lại đo giờ. Nếu kỳ mới thuộc cùng chuỗi thì quan sát mới phải dùng được với logic báo cáo sẵn có và số dòng dự kiến tăng tương ứng."),
    p("Now imagine that the team introduces a new measurement of equipment temperature. That value has a different unit and may be recorded several times during a single booking. Adding it beside hours would suggest that every user in every period has exactly one temperature, so you would first need to decide what the temperature observation represents.", "Giờ bạn hình dung đội thêm phép đo nhiệt độ thiết bị. Giá trị ấy có đơn vị khác và có thể được ghi nhiều lần trong một lượt đặt. Thêm cạnh số giờ sẽ gợi ý mỗi người mỗi kỳ có đúng một nhiệt độ nên trước hết bạn phải quyết định quan sát nhiệt độ đại diện cho gì."),
    p("For a sensor reading, the natural identifier might be a sensor and an instant. The booking table could then carry the room and the start and end times, giving you a way to associate readings with a visit. Before counting visits, make sure that a reading cannot accidentally match two overlapping reservations.", "Với số đo cảm biến, mã tự nhiên có thể là cảm biến và thời điểm. Bảng đặt phòng có thể chứa phòng cùng thời gian bắt đầu và kết thúc để bạn liên kết số đo với lần đến. Trước khi đếm lượt, bạn kiểm một số đo không vô tình khớp hai lượt đặt chồng nhau."),
    p("This is also why you should preserve the original files even after a successful check. A future question may require the original timestamps at a precision your current report discarded. Rebuilding from the preserved input lets you change the analysis without asking someone to recreate yesterday’s export.", "Đó cũng là lý do bạn giữ tệp gốc kể cả sau khi kiểm thành công. Câu hỏi tương lai có thể cần thời điểm gốc ở độ chính xác báo cáo hiện tại đã bỏ. Dựng lại từ đầu vào đã giữ cho phép đổi phân tích mà không cần nhờ ai tạo lại bản xuất hôm qua."),
    p("Leave a short note beside the report describing the period labels and the units. A reader should be able to tell whether a total represents hours per user, hours per visit or hours across the entire roster.", "Bạn ghi chú cạnh báo cáo về nhãn kỳ và đơn vị. Người đọc cần biết tổng biểu thị giờ mỗi người, giờ mỗi lượt hay giờ cả danh sách."),
    p("That distinction matters for the return flag in LabFlow. Copying it into both periods and summing the entire column would count every returning user twice.", "Trong tệp LabFlow, điều này đặc biệt quan trọng với cờ đặt lại. Nếu chép cờ ấy vào cả hai kỳ rồi cộng luôn cả cột, bạn sẽ đếm mỗi người quay lại hai lần."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Create a fresh project folder with a copy of experiment.csv at its root. Build a user table and a separate table with one row per user and period.", "Tạo thư mục dự án mới có bản sao experiment.csv ở gốc. Dựng bảng người và bảng riêng mỗi dòng một người trong một kỳ."],
    ["Verify the two period totals against the input and save a short report. Run the script twice and compare the results.", "Đối chiếu hai tổng theo kỳ với đầu vào và lưu báo cáo ngắn. Chạy script hai lần rồi so kết quả."],
  ],
  giai: [
    chay(`from pathlib import Path
import pandas as pd

for folder in ["data/raw", "data/processed", "notebooks", "reports"]:
    Path(folder).mkdir(parents=True, exist_ok=True)
raw = Path("data/raw/experiment.csv")
if not raw.exists():
    raw.write_bytes(Path("experiment.csv").read_bytes())
d = pd.read_csv(raw)
users = d[["user_id", "variant", "device", "booked_again"]]
assert users.user_id.is_unique
periods = ["hours_before", "hours_after"]
hours = d.melt("user_id", periods, "period", "hours")
assert not hours.duplicated(["user_id", "period"]).any()
assert hours.hours.notna().all() and len(hours) == 2 * len(users)
totals = hours.groupby("period").hours.sum().round(1)
assert totals.to_dict() == d[periods].sum().round(1).to_dict()
users.to_parquet("data/processed/users.parquet", index=False)
hours.to_parquet("data/processed/hours.parquet", index=False)
totals.to_csv("reports/hours.csv")
print(len(users), len(hours), totals.to_dict())`,
      `6000 12000 {'hours_after': 49052.4, 'hours_before': 47658.5}`, "python"),
    p("The loop creates four directories, and the conditional protects the preserved input on a second run. After reading that copy we keep one-time attributes such as the return flag in the user table and reshape the two hour measurements. Checking unique users and unique user-period pairs explains why 6,000 people must yield exactly 12,000 hour records. Compare the two row counts.", "Vòng đầu tạo bốn thư mục, rồi điều kiện kiểm tra tệp gốc để lần chạy thứ hai không chép đè lên bản đã lưu. Sau khi đọc bản ấy, ta tách thông tin chỉ ghi một lần mỗi người, chẳng hạn cờ đặt lại, khỏi hai lần đo giờ bằng <code>melt</code>. Phép kiểm mã duy nhất và cặp người–kỳ duy nhất giúp giải thích vì sao 6.000 người phải cho đúng 12.000 dòng giờ. So số dòng hai bảng."),
    hinh({ x: [0, 2], y: [0, 15360.0], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Rows", "Số dòng"], ve: [
      { cot: [[0.5, 6000]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 7080.0], chu: "6000", mau: "den" },
      { tai: [0.5, 14520.0], chu: ["Users", "Người"], mau: "den" },
      { cot: [[1.5, 12000]], be: 0.56, mau: "cam" },
      { tai: [1.5, 13080.0], chu: "12000", mau: "den" },
      { tai: [1.5, 14520.0], chu: ["User-periods", "Người theo kỳ"], mau: "den" }
    ] },
      "One user contributes two monthly measurements.", "Một người góp hai lần đo theo tháng."),
    p("Did the number of people double?", "Số người có tăng gấp đôi không?"),
    p("The totals check compares the two layouts at the original precision. The final writes replace derived files and leave the original bytes intact. To process a new export, create a new dated input and update the documented source rather than silently replacing the old one.", "Phép kiểm tổng so hai bố cục ở độ chính xác gốc. Các lệnh ghi cuối thay tệp dẫn xuất và giữ nguyên byte gốc. Khi xử lý bản xuất mới, bạn tạo đầu vào mới có ngày và cập nhật nguồn đã ghi thay vì âm thầm thay bản cũ."),
    p("The final check offers a quick way to locate a mistake. If the earlier total still reads 47,658.5 hours but the later total no longer reads 49,052.4, inspect the transformation of the later column. If both totals double, check whether a join matched each user to several rows.", "Trong bản mẫu, phép kiểm tổng giờ cuối cùng còn cho bạn một cách tìm lỗi rất nhanh. Nếu tổng trước thay đổi vẫn là 47.658,5 giờ nhưng tổng sau không còn là 49.052,4 giờ, bạn biết nên xem lại cách chuyển cột giờ sau. Nếu cả hai tổng đều tăng gấp đôi, hãy kiểm xem bảng có bị ghép thêm một lần với nhiều dòng cùng mã người hay không."),
  ],
  tuKiem: [
    [["Can one user appear twice in a tidy table?", "Một người có thể xuất hiện hai lần trong bảng gọn không?"], ["Yes, each row can describe a different period. The pair of user and period must then be unique.", "Có, mỗi dòng có thể mô tả kỳ khác. Khi đó cặp người và kỳ phải duy nhất."]],
    [["Why preserve an unknown measurement?", "Vì sao giữ phép đo chưa biết?"], ["It shows a measurement was expected. Dropping the row can hide the missing value from coverage checks.", "Nó cho biết có phép đo được mong đợi. Bỏ dòng có thể che giá trị thiếu khỏi phép kiểm bao phủ."]],
    [["Where should a documented correction live?", "Nên đặt bước sửa có ghi chép ở đâu?"], ["Put it in the transformation script. Anyone can then inspect the change and rebuild the output.", "Bạn đặt trong script biến đổi. Ai cũng có thể xem thay đổi và dựng lại đầu ra."]],
    [["Why keep a separate user table?", "Vì sao giữ bảng người riêng?"], ["A single booking flag belongs to one user. Repeating it across periods risks counting it twice.", "Một cờ đặt lại thuộc về một người. Lặp qua các kỳ dễ đếm hai lần."]],
  ],
  phongVan: [
    [["How do you diagnose a doubled total?", "Bạn tìm nguyên nhân tổng tăng gấp đôi thế nào?"], ["“I’d write down what each row represents before and after the join. Then I’d count repeated keys on both sides and trace one example through the join.”", "“Em ghi mỗi dòng đại diện gì trước và sau ghép. Sau đó em đếm khoá lặp hai phía và lần theo một ví dụ qua phép ghép.”"]],
    [["What makes a project reproducible?", "Điều gì khiến dự án tái lập được?"], ["“I want a fresh run to start from preserved inputs and documented dependencies. I’d also check that it reproduces the counts and totals the report relies on.”", "“Em muốn lần chạy mới bắt đầu từ đầu vào đã giữ và các phụ thuộc đã ghi. Em còn kiểm xem nó tái tạo đúng số đếm và tổng báo cáo dựa vào không.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-1-5-khao-sat", "1.5 — Designing surveys and questionnaires: sampling frames, question wording and response bias", "1.5 — Thiết kế khảo sát và bảng hỏi: khung chọn mẫu, cách đặt câu hỏi và thiên lệch trả lời"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("machine-learning", "ml-4-4-groupby-merge", "4.4 — GroupBy and merging datasets", "4.4 — GroupBy và ghép nhiều tập dữ liệu"),
    link("python", "py-10-3-pandas-bien-doi", "10.3 — Cleaning and transforming data", "10.3 — Làm sạch và biến đổi dữ liệu"),
  ],
});
