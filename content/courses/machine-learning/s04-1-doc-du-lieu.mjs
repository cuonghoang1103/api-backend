import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["One export from the booking system arrives as bookings.csv. Another carries the same information as JSON. The desk reports fewer bookings in the second table when counting devices. Before blaming the source system, let’s check how pandas interprets each format, recognizes blanks and verifies that both tables contain the same bookings.", "Một bản xuất từ hệ thống đặt phòng có tên bookings.csv, bản khác chứa cùng dữ liệu dưới dạng JSON. Người trực muốn biết vì sao bảng thứ 2 báo ít lượt hơn khi đếm thiết bị. Trước khi tìm lỗi ở hệ thống, mình sẽ kiểm cách pandas đọc từng kiểu tệp, cách nhận ra ô trống và cách xác nhận hai bảng có thật sự chứa cùng các lượt đặt hay không."],
  noiDung: [
    h("Count records before counting values", "Đếm phiếu trước khi đếm nội dung"),
    p("In the data from lesson 0.1, each record is a booking and device names the selected equipment. The booking_id field identifies a record even if we reorder the rows. If you need the file, get the generator from " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, một dòng là 1 lượt đặt, còn device là thiết bị người dùng chọn. Mã lượt booking_id giúp nhận diện dòng ngay cả khi ta sắp lại thứ tự. Nếu chưa có bảng, lấy chương trình sinh dữ liệu ở " + duLieu[1]),
    p("Consider the first three bookings. The first specifies a workstation, the second a laser and the third leaves the field empty. There are three bookings but only two recorded device names. That distinction will carry through to the full table.", "Hãy nhìn 3 lượt đầu. Lượt 1 chọn workstation, lượt 2 chọn laser, còn lượt 3 để trống. Nếu hỏi có bao nhiêu lượt đặt, câu trả lời là 3, nhưng nếu hỏi bao nhiêu lượt có tên thiết bị, câu trả lời chỉ là 2. Sự khác biệt ấy sẽ đi theo ta suốt cả bảng."),
    p("Compare the heights of the first two bars before looking at the last. The gap represents bookings with missing device names. It is small relative to the total but large enough to change the report.", "Trên hình dưới, hãy so chiều cao hai cột đầu trước khi nhìn cột cuối. Khoảng cách giữa hai cột đầu chính là số lượt thiếu tên thiết bị, một con số nhỏ so với tổng nhưng vẫn đủ để thay đổi kết quả báo cáo."),
    hinh({"x": [0, 4], "y": [0, 6500], "truc": ["Count type", "Số đếm", "Bookings", "Lượt"], "tenX": [[1, ["All", "Tất cả"]], [2, ["Recorded", "Có tên"]], [3, ["Missing", "Thiếu"]]], "ve": [{"cot": [[1, 6000], [2, 5755], [3, 245]], "be": 0.7, "mau": "xanh"}]}, "Of 6,000 bookings, 5,755 have a device name and 245 lack one.", "Trong 6.000 lượt, có 5.755 lượt ghi tên thiết bị và 245 lượt để trống."),
    p("Did the JSON export lose 245 bookings? The device count alone leaves that question open. We need to look for all 6,000 booking IDs and check whether the same records have missing values in each export.", "Vậy có phải bản JSON mất 245 lượt không? Chưa thể kết luận từ số đếm thiết bị. Ta cần xem có đủ 6.000 mã lượt hay không, rồi kiểm xem các ô thiếu có trùng nhau ở hai bản xuất."),
    h("Read a CSV deliberately", "Chọn cách đọc CSV"),
    p("CSV stores records as text with fields separated by commas. The first line of the LabFlow file contains column names. If a device name contains a comma, quoting that field allows the reader to recognize it as a single value.", "CSV là dạng văn bản trong đó mỗi dòng dữ liệu chứa những trường ngăn cách bằng dấu phẩy. Dòng đầu của tệp LabFlow chứa tên cột. Nếu tên thiết bị có dấu phẩy, cách ghi bằng dấu ngoặc kép cho phép trình đọc nhận ra đó vẫn là 1 trường duy nhất."),
    p("Pandas reads the file into a DataFrame, a table with row labels and column names. For a large export I usually read a few records first to inspect the column names and date formats. Only then do I select the fields needed for the question at hand.", "Pandas đọc tệp thành DataFrame, tức bảng có nhãn hàng và tên cột. Với bảng lớn, mình thường đọc thử vài dòng trước để biết tên cột và cách ghi ngày giờ. Sau đó mới chọn những cột cần cho câu hỏi đang làm, thay vì mang theo mọi thông tin có trong bản xuất."),
    chay(`import pandas as pd
preview = pd.read_csv("bookings.csv", nrows=3)
print(preview.columns.tolist())
print(preview[["booking_id", "role", "device"]].to_string(index=False))
cols = ["booking_id", "created_at", "role", "device", "no_show"]
d = pd.read_csv("bookings.csv", usecols=cols, parse_dates=["created_at"])
print(d.shape, d.booking_id.is_unique)
print(d.created_at.min(), d.created_at.max())`, `['booking_id', 'created_at', 'user_id', 'role', 'lead_days', 'start_hour', 'weekday', 'minutes_booked', 'group_size', 'reminder', 'device', 'past_bookings', 'past_no_shows', 'no_show', 'minutes_used']
 booking_id    role      device
          1 student workstation
          2 student       laser
          3   staff         NaN
(6000, 5) True
2026-01-05 07:00:00 2026-12-04 13:40:00`, "python"),
    p("After the import, nrows limits the preview to three data records. Printing the column names gives us their exact spelling. The to_string call displays three fields without the row labels on the left, avoiding confusion between pandas’ generated positions and the system’s booking IDs.", "Sau dòng import, nrows giới hạn số dòng dữ liệu đọc thử ở 3. Dòng in tên cột cho ta biết chính tả cần dùng, còn to_string hiển thị 3 trường mà không thêm nhãn hàng bên trái. Việc ẩn nhãn này giúp tránh nhầm số thứ tự pandas tạo với mã lượt của hệ thống."),
    p("The cols list records the fields we need. usecols limits the read to those fields, and parse_dates asks pandas to interpret created_at as a timestamp so we can measure elapsed time. The final calls check row and column counts, ID uniqueness and the time range covered.", "Dòng cols ghi các trường cần đọc. usecols chỉ lấy những trường ấy, còn parse_dates yêu cầu hiểu created_at là thời điểm để ta có thể tính khoảng cách giữa hai lần đặt. Hai dòng cuối kiểm số hàng, số cột, tính duy nhất của mã và khoảng thời gian bao phủ."),
    p("If an export uses another delimiter, set sep to match the actual format. A whole record appearing in one column often points to a delimiter mismatch. For identifiers such as 0012, declare a text dtype on input to preserve leading zeros. Converting the number 12 back to text cannot recover the original width.", "Nếu bản xuất dùng dấu phân cách khác, hãy điều chỉnh sep theo định dạng thực tế. Trường hợp cả dòng dồn vào một cột thường gợi ý rằng dấu phân cách chưa đúng. Với mã như 0012, nên khai báo kiểu chữ bằng dtype khi đọc để giữ các chữ số 0 ở đầu, vì chuyển ngược từ số 12 sẽ mất thông tin về độ dài ban đầu."),
    h("Three quick views of the table", "Ba cách kiểm nhanh bảng"),
    p("head shows the first few records, info reports types and nonmissing counts, and describe summarizes numeric columns. Each answers a different question. The first two rows may both have device names, yet we still need info to see whether the rest of the column is complete.", "head cho xem những dòng đầu, info cho biết kiểu dữ liệu và số ô có giá trị, còn describe tóm tắt các cột số. Mỗi công cụ trả lời một câu hỏi khác nhau. Chẳng hạn, ta có thể thấy hai dòng đầu đều có thiết bị nhưng vẫn cần info để biết phần còn lại có đủ hay không."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv", usecols=["role", "device", "no_show", "minutes_used"])
print(d.head(2).to_string(index=False))
d.info(memory_usage=False)
print(d[["no_show", "minutes_used"]].describe().round(2))
print(d.role.dtype == object, d.select_dtypes(include="str").columns.tolist())`, `   role      device  no_show  minutes_used
student workstation        0          48.0
student       laser        0         116.0
<class 'pandas.DataFrame'>
RangeIndex: 6000 entries, 0 to 5999
Data columns (total 4 columns):
 #   Column        Non-Null Count  Dtype${"  "}
---  ------        --------------  -----${"  "}
 0   role          6000 non-null   str${"    "}
 1   device        5755 non-null   str${"    "}
 2   no_show       6000 non-null   int64${"  "}
 3   minutes_used  4876 non-null   float64
dtypes: float64(1), int64(1), str(2)       no_show  minutes_used
count  6000.00       4876.00
mean      0.19         80.25
std       0.39         27.22
min       0.00         10.00
25%       0.00         60.00
50%       0.00         79.00
75%       0.00         97.00
max       1.00        167.00
False ['role', 'device']`, "python"),
    p("The read selects two text columns and two numeric columns. head limits the preview. info prints its own report, so we call it directly and omit memory usage. describe summarizes the two numeric columns with rounding, and the final line checks how to identify text columns.", "Dòng đọc lấy hai cột chữ và hai cột số. head giới hạn phần xem trước, còn info tự in báo cáo nên ta gọi trực tiếp và tắt phần đo bộ nhớ. Dòng describe dùng hai cột số, làm tròn kết quả để dễ đọc, rồi dòng cuối kiểm cách nhận diện cột chữ."),
    p("In pandas 3 the inferred text columns here have dtype str. Comparing against object returns False, so that test would miss role and device when looking for columns to encode. Selecting str finds both without having to remember their names.", "Ở pandas 3, cột chữ được suy ra ở đây có kiểu str. Kiểm tra bằng object trả về False, nên nếu dùng điều kiện ấy để tìm cột cần mã hoá, ta sẽ bỏ qua role và device. Chọn kiểu str cho phép lấy đúng hai cột này mà không cần nhớ từng tên."),
    p("In the summary, count gives the number of observed values, mean the average and std a measure of spread. The 25%, 50% and 75% rows mark the quartiles of the sorted values. For a binary no_show column, the mean is the absence rate, displayed here as about 0.19 after rounding.", "Trong bản tóm tắt, count đếm ô có giá trị, mean là trung bình và std đo độ trải rộng. Các dòng 25%, 50% và 75% cho biết các mốc chia dãy đã sắp thứ tự thành 4 phần. Với no_show chỉ gồm 0 và 1, trung bình cho biết tỷ lệ vắng, dù khi làm tròn 2 chữ số ta chỉ còn thấy khoảng 0,19."),
    h("A JSON copy of the same bookings", "Một bản JSON cho cùng các lượt đặt"),
    p("JSON represents data using objects with named fields and lists. In records orientation each booking becomes an object carrying both field names and values. Reordering the fields still leaves their meanings clear. We’ll create a small JSON export in memory so we can check it without adding another file.", "JSON biểu diễn dữ liệu bằng các đối tượng có tên trường và các danh sách. Trong cách ghi theo bản ghi, mỗi lượt là một đối tượng chứa cả tên trường lẫn giá trị, nên ta có thể đổi thứ tự các trường mà vẫn hiểu được chúng. Mình sẽ tạo một bản JSON nhỏ ngay trong bộ nhớ để kiểm mà không cần thêm tệp."),
    p("There’s a catch when another system sends identifiers. In the records format used here, read_json infers types by default, so even the quoted string “0012” can become the number 12. If the field is called id, pass <code>dtype={\"id\": str}</code> when reading it to preserve all four digits before joining tables.", "Tuy vậy, có một chỗ dễ vấp khi nhận mã từ hệ thống khác. Với cách đọc theo bản ghi ở đây, read_json tự đoán kiểu nên ngay cả chuỗi “0012” trong dấu nháy cũng có thể thành số 12. Nếu trường đó tên là id, hãy truyền thêm <code>dtype={\"id\": str}</code> lúc đọc để giữ đủ 4 chữ số trước khi ghép bảng."),
    p("The three bars below show how many bookings have recorded devices within each role. If an export dropped empty entries, all three device counts could still agree. That’s why we want both row counts and booking IDs.", "Nhìn vào ba cột dưới đây, mỗi cột biểu diễn số lượt có tên thiết bị trong một vai trò. Nếu một bản xuất làm mất các dòng trống, số lượt có thiết bị theo vai trò vẫn có thể khớp. Đó là lý do mình muốn kiểm cả số dòng lẫn danh sách mã."),
    hinh({"x": [0, 4], "y": [0, 3800], "truc": ["Role", "Vai trò", "Recorded", "Có thiết bị"], "tenX": [[1, ["Lecturer", "Giảng viên"]], [2, ["Staff", "Nhân viên"]], [3, ["Student", "Sinh viên"]]], "ve": [{"cot": [[1, 1177], [2, 1100], [3, 3478]], "be": 0.7, "mau": "xanh"}]}, "From left to right the roles are lecturer, staff and student.", "Từ trái sang phải là giảng viên, nhân viên và sinh viên."),
    p("The bars add up to 5,755, but that still leaves the number of missing observations open. To check, we retain the booking ID and device columns in both copies and put them in the same order before comparison.", "Ba cột cộng lại đúng 5.755, nhưng con số ấy chưa cho biết bản xuất chứa bao nhiêu lượt thiếu. Để kiểm, mình giữ nguyên hai cột mã và thiết bị trong cả hai bản, rồi đưa chúng về cùng thứ tự trước khi so."),
    chay(`from io import StringIO
import pandas as pd
a = pd.read_csv("bookings.csv", usecols=["booking_id", "device"])
payload = a.to_json(orient="records")
b = pd.read_json(StringIO(payload), orient="records")
print(a.shape, b.shape)
print(a.device.count(), b.device.count())
print(a.booking_id.equals(b.booking_id))
print(a.device.isna().equals(b.device.isna()))
print(a.device.fillna("missing").equals(b.device.fillna("missing")))`, `(6000, 2) (6000, 2)
5755 5755
True
True
True`, "python"),
    p("StringIO turns a text string into a file-like object. After reading the CSV, to_json creates a list of records and read_json reads it back using the same orientation. The first two prints compare dimensions and observed device counts. The last three check IDs, missing positions and device values.", "StringIO biến chuỗi văn bản thành đối tượng có thể đọc như tệp. Sau khi đọc CSV, to_json tạo danh sách bản ghi và read_json đọc lại với cùng cách tổ chức. Hai dòng đầu in kích thước và số thiết bị có giá trị, rồi ba dòng cuối lần lượt kiểm mã, vị trí ô thiếu và nội dung thiết bị."),
    p("The word missing is temporary in the final comparison. Since we checked missing positions separately, the substitution cannot hide a blank turning into a text value. With independent exports, verify unique IDs and sort by ID before comparing by position.", "Ở phép so cuối, chữ missing chỉ dùng tạm trong hai dãy đem so. Vì ta đã kiểm riêng vị trí thiếu, việc thay tạm ấy không thể che mất 1 lượt bị đổi từ trống thành chữ. Với dữ liệu nhận từ bên ngoài, hãy kiểm mã duy nhất và sắp theo mã trước khi dùng phép so theo vị trí."),
    h("When the table is still in PostgreSQL", "Khi bảng còn nằm trong PostgreSQL"),
    p("Another source is a relational database, where SQL selects columns and filters bookings at the source. For PostgreSQL, pandas can read query results through a SQLAlchemy connection and a suitable driver. This section is for reference only. The lab has neither SQLAlchemy nor a server for testing it.", "Một nguồn khác là cơ sở dữ liệu quan hệ, nơi ta dùng SQL để chọn cột và lọc lượt ngay tại nguồn. Với PostgreSQL, pandas có thể đọc kết quả truy vấn qua kết nối SQLAlchemy và trình điều khiển PostgreSQL. Phần này chỉ đọc hiểu, chưa chạy vì lab không có SQLAlchemy hay máy chủ để đối chiếu."),
    p("In practice I would use a read-only connection provided by the application, restrict the date range and record the extraction time. If new bookings keep arriving, queries run a few minutes apart can return different totals even when both are correct.", "Trong công việc, mình sẽ dùng kết nối chỉ đọc do ứng dụng cung cấp, giới hạn khoảng ngày cần lấy và ghi lại thời điểm xuất. Nếu nguồn đang tiếp nhận lượt mới, 2 truy vấn chạy cách nhau vài phút có thể cho tổng khác nhau dù cả hai đều đúng."),
    loi("A count below the row total can look like a parser dropping records. Check IDs and missing values first because counting observed entries answers a different question from counting records.", "Thấy count thấp hơn số hàng, ta dễ tưởng trình đọc đã bỏ mất phiếu. Hãy kiểm mã lượt và số ô trống trước, vì đếm dữ liệu có giá trị trả lời một câu hỏi khác với đếm bản ghi."),
    p("For ML, a column’s type determines how we process it. For conversation data used by a language assistant, preserving conversation IDs across JSON and tables likewise prevents unrelated questions from being grouped together.", "Với mô hình ML, kiểu của một cột quyết định cách ta xử lý nó. Với dữ liệu hội thoại cho trợ lý ngôn ngữ, mã cuộc trò chuyện cũng cần giữ nguyên khi chuyển giữa JSON và bảng để các câu hỏi không bị ghép nhầm."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Read the first 20 bookings with booking_id, role and device. Create a JSON copy in reverse order, read it back and see whether a direct comparison recognizes the same collection of IDs.", "Đọc 20 lượt đầu với ba cột booking_id, role và device. Tạo bản JSON đảo thứ tự dòng, đọc lại rồi kiểm xem phép so trực tiếp có nhận ra hai danh sách mã giống nhau không."],
    ["Sort both tables by ID, reset row labels and check all values. Record the missing device count and explain the distinction between order and content.", "Sắp cả hai bảng theo mã, đặt lại nhãn hàng rồi kiểm toàn bộ nội dung. Ghi số ô thiếu thiết bị và giải thích sự khác nhau giữa thứ tự với nội dung."],
  ],
  giai: [
    p("The payload reverses rows before serialization. Direct comparison fails because the ID order differs, but sorting and resetting labels allows a cell-by-cell check. The final line counts missing devices in the original.", "Dòng tạo payload đảo các hàng trước khi ghi. So trực tiếp sẽ thất bại vì thứ tự mã khác nhau, nhưng sau khi sắp và đặt lại nhãn, cả bảng có thể được so từng ô. Dòng cuối đếm số ô thiếu trong bản gốc."),
    chay(`from io import StringIO
import pandas as pd
a = pd.read_csv("bookings.csv", nrows=20, usecols=["booking_id", "role", "device"])
payload = a.iloc[::-1].to_json(orient="records")
b = pd.read_json(StringIO(payload), orient="records")
print(a.booking_id.equals(b.booking_id))
print(a.equals(b.sort_values("booking_id").reset_index(drop=True)))
print(a.device.isna().sum())`, `False
True
2`, "python"),
  ],
  tuKiem: [
    [["Why is head insufficient for checking missing values?", "Tại sao head không đủ kiểm dữ liệu thiếu?"], ["It shows only the first few records. Missing values can occur anywhere later in the file.", "Nó chỉ hiển thị vài dòng đầu. Ô thiếu có thể nằm ở những dòng chưa xem."]],
    [["How does usecols help with large files?", "usecols giúp gì khi đọc tệp lớn?"], ["It limits the columns loaded into the table. Later steps have less data to store and process.", "Nó giới hạn các cột đưa vào bảng. Nhờ vậy ta giảm lượng dữ liệu phải lưu và xử lý ở các bước sau."]],
    [["Why read IDs with leading zeros as text?", "Vì sao mã có chữ số 0 ở đầu nên đọc dạng chữ?"], ["Numeric parsing discards leading zeros. Two distinct IDs may collapse into one value.", "Khi đọc dạng số, các chữ số 0 ở đầu biến mất. 2 mã khác nhau có thể thành cùng một giá trị."]],
    [["Why compare missing positions separately across formats?", "Tại sao kiểm ô thiếu riêng khi so JSON với CSV?"], ["Two exports can have the same missing count on different bookings. Comparing by ID catches that change.", "Hai bản có thể cùng số ô thiếu nhưng nằm ở các lượt khác nhau. Đối chiếu theo mã giúp phát hiện sự thay đổi đó."]],
  ],
  phongVan: [
    [["How do you check a new export before training?", "Bạn kiểm một bản xuất mới trước khi học thế nào?"], ["“I’d check row count, unique keys, date coverage and column types. Then I’d compare missing rates with the previous export and investigate changes with the data owner.”", "“Tôi kiểm số dòng, khoá duy nhất, khoảng thời gian và kiểu từng cột. Sau đó tôi đối chiếu tỷ lệ thiếu với bản trước để tìm những thay đổi cần hỏi lại nguồn dữ liệu.”"]],
    [["When would you filter at the database?", "Khi nào nên lọc ngay ở cơ sở dữ liệu?"], ["“I’d filter at the source when I need only a date range or a few columns from a large table. I’d retain the query conditions so others know exactly which records entered the experiment.”", "“Tôi lọc tại nguồn khi chỉ cần một khoảng thời gian hoặc vài cột từ bảng lớn. Tôi lưu điều kiện truy vấn để người khác biết chính xác nhóm lượt nào đã được lấy.”"]],
  ],
  tiep: link("machine-learning", "ml-4-2-lam-sach", "4.2 — Cleaning: missing values and duplicates", "4.2 — Làm sạch: giá trị thiếu và trùng lặp"),
  lien: [
    link("postgresql", "postgresql-4-2-select-where", "4.2 — SELECT & WHERE: getting exactly the rows you want", "4.2 — SELECT & WHERE: lấy đúng những dòng bạn cần"),
    link("statistics-data-science", "stats-ds-2-5-eda-sql", "2.5 — EDA in SQL with PostgreSQL and DuckDB", "2.5 — EDA bằng SQL với PostgreSQL và DuckDB"),
  ],
});
