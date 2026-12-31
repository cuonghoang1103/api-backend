import { bai, h, p, loi, link, chay, hinh, mau } from './_chung.mjs';

export default bai({
  lead: ["Three colleagues copy the same plotting code. One gets four bars, another gets a missing file error, and the third still sees a chart after deleting the line that supposedly made it possible. By the end of this lesson you’ll have a small project that a teammate can run from scratch, with a way to verify the data before trusting the picture.", "Ba người cùng chép một đoạn mã vẽ lịch đặt phòng. Máy thứ nhất hiện đủ 4 cột, máy thứ 2 báo thiếu tệp, còn trên máy thứ ba biểu đồ vẫn hiện dù người chạy vừa xoá một dòng quan trọng. Trong bài này, mình cùng dựng một thư mục mà khi đưa cho đồng đội, họ có thể bắt đầu từ đầu và kiểm lại từng con số."],
  noiDung: [
    h("One project for the whole course", "Một thư mục cho cả khoá"),
    p("The next lessons will reuse the two files we create here in lesson 0.1. If a NumPy exercise complains about a missing bookings.csv next week, start by checking which directory you’re in. The generator, the tables and the scripts that read them all belong in this project.", "Từ bài 0.1 trở đi, mình sẽ dùng lại cùng hai tệp dữ liệu. Nếu một hôm chạy bài NumPy mà máy báo thiếu bookings.csv, bạn chỉ cần tìm thư mục đã tạo hôm nay, vì chương trình sinh bảng và các tệp Python dùng để đọc bảng đều nằm ở đó."),
    p("Start in an empty directory with uv, a Python project manager, available in your terminal. Python 3.13 is a convenient choice here because pandas 3 requires at least 3.11 and NumPy 2.5 supports 3.12 through 3.14. The setup commands below are for reference and were not run in the lab, which already had the packages installed.", "Nếu máy đã có uv, công cụ quản lý dự án Python, hãy mở cửa sổ dòng lệnh trong một thư mục mới, trống. Mình chọn Python 3.13 vì pandas 3 cần ít nhất 3.11, còn NumPy 2.5 hỗ trợ từ 3.12 đến 3.14. Các lệnh thiết lập dưới đây để đọc hiểu, chưa chạy trong lab, nơi các gói đã có sẵn."),
    mau("bash", "uv init --python 3.13\nuv add numpy pandas scikit-learn matplotlib", "uv init --python 3.13\nuv add numpy pandas scikit-learn matplotlib"),
    p("The first line initializes a project with the requested Python version. The second declares four dependencies and prepares an isolated environment, a place for this project’s own packages. That separation lets you return to an older project without having to replace the libraries you use here.", "Dòng đầu tạo dự án và ghi phiên bản Python mong muốn. Dòng sau khai báo 4 thư viện và chuẩn bị môi trường riêng, tức là nơi dự án giữ các gói của mình. Nhờ vậy, khi sửa một bài cũ ở thư mục khác, bạn không phải thay phiên bản đang dùng cho bài này."),
    p("NumPy lets us work on arrays of numbers. Pandas gives those numbers column names and a table to live in, while scikit-learn supplies models and ways to evaluate them. Matplotlib makes patterns visible when a single total hides the interesting part. The package name is scikit-learn, but inside Python you import sklearn.", "NumPy giúp tính trên cả dãy số, pandas giúp đọc bảng có tên cột, còn scikit-learn cung cấp các mô hình và cách kiểm tra chúng. Matplotlib lo phần vẽ để mình nhìn ra những chuyện một dòng tổng cộng dễ che mất. Tên gói khi cài là scikit-learn, nhưng khi viết Python ta gọi nó là sklearn."),
    p("Keep pyproject.toml and uv.lock alongside your source when sharing an experiment. The first records what the project asks for, while the second records the resolved versions, including packages pulled in by other libraries. The examples here ran with NumPy 2.5.5, pandas 3.1.2, scikit-learn 1.10.0 and Matplotlib 3.11.2. Those details give you a starting point when two machines disagree. Code Lab on this site runs slightly older versions (scikit-learn 1.8.0), where logistic regression takes C instead of alpha.", "Khi chia sẻ bài, hãy giữ cả pyproject.toml và uv.lock cùng mã nguồn. Tệp đầu ghi dự án cần gì, tệp sau ghi các phiên bản đã được giải quyết, kể cả những gói mà thư viện gọi thêm. Bản chạy trong bài dùng NumPy 2.5.5, pandas 3.1.2, scikit-learn 1.10.0 và Matplotlib 3.11.2, nên khi có khác biệt, mình có chỗ để bắt đầu đối chiếu. Code Lab trên web chạy bản cũ hơn một chút (scikit-learn 1.8.0), ở đó hồi quy logistic nhận C chứ chưa nhận alpha."),
    h("Generate both tables in one run", "Tạo hai bảng từ một lần chạy"),
    p("LabFlow is a simulated room booking service. We want enough observations to see patterns, but we also want to know where every column comes from. Instead of waiting for thousands of real bookings, we’ll simulate the people who make them. Save the complete block below as labflow.py in your new directory and use the command immediately following it.", "LabFlow là hệ thống đặt phòng giả lập. Mình muốn có dữ liệu đủ lớn để thấy quy luật mà vẫn biết vì sao một cột xuất hiện, nên thay vì chờ có người đặt phòng, ta viết chương trình đóng vai từng người. Chép nguyên khối dưới đây vào labflow.py, trong thư mục vừa tạo, rồi chạy bằng lệnh ở ngay sau khối mã."),
    chay(`"""LabFlow sample data for Machine Learning. Plain Python, no packages: every run writes the same files.

bookings.csv  6,000 bookings: will the person show up (no_show), and how many minutes will they use (minutes_used)?
labs.csv      150 labs in three usage styles, for clustering. The style column is the hidden truth: do not train on it.
"""
import csv
import math
import random
from datetime import datetime, timedelta

rng = random.Random(2027)
people = [(rng.betavariate(2, 8), rng.choice(["student", "student", "student", "lecturer", "staff"])) for _ in range(700)]
history = [[0, 0] for _ in people]              # bookings so far, no-shows so far
start, rows = datetime(2026, 1, 5, 7), []
for i in range(6000):
    made = start + timedelta(minutes=80 * i)
    u = rng.randrange(700)
    habit, role = people[u]
    lead = min(30, int(rng.expovariate(1 / 6)))
    slot = rng.choice([7, 9, 9, 11, 13, 13, 15, 17, 19])
    day = (made + timedelta(days=lead)).weekday()
    reminder = int(rng.random() < 0.5)
    booked = rng.choice([60, 90, 120, 120, 180])
    group = 1 + int(rng.expovariate(1 / 1.5))
    before, missed = history[u]
    z = -2.6 + 5.0 * habit + 0.075 * lead - 0.7 * reminder + (0.6 if slot in (7, 19) else 0) - (0.5 if role == "lecturer" else 0) - 0.08 * group
    no_show = int(rng.random() < 1 / (1 + math.exp(-z)))
    used = "" if no_show else max(10, round(0.62 * booked + 6 * math.sqrt(group) + (8 if role == "staff" else 0) + rng.gauss(0, 11)))
    device = "" if rng.random() < 0.04 else rng.choice(["microscope", "3d_printer", "laser", "workstation"])
    rows.append([i + 1, made.strftime("%Y-%m-%d %H:%M"), u + 1, role, lead, slot, day, booked, group, reminder, device, before, missed, no_show, used])
    history[u][0] += 1
    history[u][1] += no_show
with open("bookings.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow("booking_id created_at user_id role lead_days start_hour weekday minutes_booked group_size reminder device past_bookings past_no_shows no_show minutes_used".split())
    out.writerows(rows)
styles = [("teaching", 9, 0.85, 105, 24), ("research", 3.5, 0.55, 210, 3), ("open", 14, 0.35, 55, 2)]
with open("labs.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow(["lab_id", "bookings_per_day", "morning_share", "avg_minutes", "avg_group", "style"])
    for n in range(150):
        name, per_day, morning, minutes, group = styles[n % 3]
        out.writerow([n + 1, f"{max(0.5, rng.gauss(per_day, 1.3)):.2f}", f"{min(1, max(0, rng.gauss(morning, .09))):.2f}",
                      f"{rng.gauss(minutes, 18):.0f}", f"{max(1, rng.gauss(group, group * .18)):.1f}", name])
print("bookings.csv", len(rows), "rows, no-show rate", round(sum(r[13] for r in rows) / len(rows), 4))
print("labs.csv 150 rows")`, `bookings.csv 6000 rows, no-show rate 0.1873
labs.csv 150 rows`, "python"),
    mau("bash", "uv run python labflow.py", "uv run python labflow.py"),
    p("Read the opening lines as a desk log. Each person in people gets a role and a private tendency to miss bookings. The history list keeps two running counts per person. The line that creates rng gives the pseudorandom sequence a fixed starting point called a seed, so the same code in the same environment can recreate the same bookings.", "Hãy đọc đoạn đầu như một cuốn sổ trực. Mỗi người trong danh sách people có một vai trò và một thói quen vắng riêng, còn history giữ hai số đếm cho từng người. Dòng tạo rng chọn 1 điểm bắt đầu cố định cho chuỗi số giả ngẫu nhiên, gọi là hạt giống, để chạy lại cùng mã trong cùng môi trường sẽ gặp lại những lượt đặt ấy."),
    p("Inside the loop, made advances by 80 minutes each time and lead records how many days ahead the booking was made. After choosing a slot, group size and reminder flag, the generator combines those details into a score called z that controls the chance of absence. Think of this as the rule behind the simulation. Later models will have to work from observations without access to the hidden habit.", "Trong vòng lặp, made tiến thêm 80 phút mỗi lần, còn lead ghi số ngày đặt trước. Sau khi chọn giờ, nhóm và lời nhắc, chương trình ghép những yếu tố ấy thành 1 điểm z để quyết định khả năng vắng. Cứ xem đây là cách tác giả dựng tình huống, vì về sau mình sẽ thử học từ những gì quan sát được mà không cho mô hình đọc thói quen ẩn."),
    p("At no_show the program draws a number to decide whether the booking is missed. A missed session gets a blank duration. For an attended session, booked time, group size, role and a little random variation determine the minutes used. Only after choosing a device and appending the record to rows does the program update that person’s two history counts.", "Đến dòng gán no_show, chương trình rút một số để quyết định lượt này có vắng hay không. Nếu vắng thì used để trống, còn nếu tới thì số phút dùng phụ thuộc vào thời lượng đặt, nhóm, vai trò và một chút dao động ngẫu nhiên. Sau khi ghi thiết bị và đưa phiếu vào rows, chương trình mới tăng số lượt đã đặt và số lần vắng của người ấy."),
    p("Once the loop finishes, the first with block writes a header and then all the slips to bookings.csv. If you’ve edited a few cells by hand, running the generator again will overwrite those edits. I’d keep the generated file intact and use a differently named copy for experiments.", "Vòng lặp xong thì khối with đầu mở bookings.csv để ghi tên cột rồi ghi hết phiếu. Nếu bạn đã sửa tay vài ô trong tệp, chạy lại sẽ xoá các sửa đổi ấy vì chương trình mở tệp ở chế độ ghi mới. Tốt nhất mình để bản gốc yên và thử sửa trên một bản sao có tên khác."),
    p("Look at the two bars below to interpret the output. The bar on the right counts absences, rows where no_show is 1. The left bar includes arrivals as well as absences, so even a fraction of its height represents a lot of empty rooms.", "Để hiểu kết quả in ra, hãy nhìn hai cột dưới đây. Cột bên phải đếm số lượt vắng, tức là những dòng có no_show bằng 1, còn cột bên trái đếm cả người tới lẫn người vắng. Chỉ cần một phần nhỏ của cột đầu cũng đủ làm nên rất nhiều phòng trống."),
    hinh({"x": [0, 3], "y": [0, 6500], "truc": ["Group", "Nhóm", "Bookings", "Lượt"], "tenX": [[1, ["All", "Tất cả"]], [2, ["Missed", "Vắng"]]], "ve": [{"cot": [[1, 6000], [2, 1124]], "be": 0.7, "mau": "xanh"}]}, "Of the 6,000 bookings, 1,124 were missed.", "Trong 6.000 lượt đặt có 1.124 lượt vắng."),
    p("What would happen to the second bar if you kept only rows with recorded usage? The generator deliberately leaves minutes_used empty for absences. Dropping those rows would erase the very cases we want to predict. Missing device names come from a separate random draw, so the two kinds of blanks tell different stories.", "Nếu chỉ nhìn những dòng có số phút sử dụng, liệu còn thấy cột thứ hai không? Chương trình chủ ý để trống minutes_used khi vắng, vì vậy lọc bỏ ô trống ở đây sẽ làm biến mất chính những lượt ta cần học cách dự đoán. Ô trống ở device lại do một lần rút ngẫu nhiên riêng, nên hai loại thiếu cần được hiểu khác nhau."),
    p("The last part of the program switches questions. Each row of labs.csv describes a room through its daily booking count, morning share, typical duration and average group size. The style column reveals the pattern assigned by the generator. Keep it aside until you have tried grouping rooms using the four measurements alone.", "Phần cuối chương trình chuyển sang một câu hỏi khác. Mỗi dòng trong labs.csv là một phòng, với số lượt đặt mỗi ngày, tỷ lệ buổi sáng, thời lượng và quy mô nhóm trung bình. Cột style cho biết kiểu dùng mà chương trình đã gán, nên giữ riêng để đối chiếu sau khi tìm các nhóm từ 4 cột kia."),
    p("For the room table, the generator cycles through teaching, research and open, each with its own typical usage profile. Measurements vary around those values, so rooms of the same style can still look different. The first print divides the number of absences by the booking count and rounds the result. The second reports the number of rooms.", "Để tạo bảng này, chương trình lần lượt lấy các kiểu teaching, research và open, mỗi kiểu có mức điển hình riêng. Mỗi phòng nhận các số đo dao động quanh những mức đó, nên ngay cả hai phòng cùng kiểu cũng có thể khác nhau. Cuối cùng, dòng in đầu chia số lượt vắng cho tổng số lượt rồi làm tròn, còn dòng sau báo số phòng."),
    h("Your first plot", "Biểu đồ đầu tiên"),
    p("Suppose the desk team wants to plan around the most common booking lengths. With three slips for 60, 90 and 90 minutes, we would draw a bar of height one at 60 and another of height two at 90. Now look at the horizontal position marked 120 and estimate how many slips in the full table belong there.", "Giả sử người trực cần chuẩn bị lịch theo những khoảng thời gian hay được đặt nhất. Với ba phiếu 60, 90 và 90 phút, ta sẽ vẽ một cột cao 1 ở mốc 60 và cột cao 2 ở mốc 90. Lần này hãy nhìn vào vị trí 120 trên trục ngang để đoán xem trong cả bảng có bao nhiêu phiếu như thế."),
    hinh({"x": [40, 200], "y": [0, 2600], "truc": ["Minutes", "Phút", "Bookings", "Lượt"], "ve": [{"cot": [[60, 1213], [90, 1186], [120, 2390], [180, 1211]], "be": 12, "mau": "la"}]}, "Each bar sits at the actual duration requested.", "Bốn cột đặt tại đúng số phút được đặt."),
    p("The 120-minute bar is nearly twice as tall as the one at 60. Notice the wider gap between 120 and 180, which would disappear if we treated these durations as equally spaced categories. The next script saves the plot to a file so you can inspect it even when running from a terminal.", "Cột 120 cao gần gấp hai lần cột 60, còn giữa 120 và 180 có một khoảng trống rộng hơn. Đó là lý do mình muốn vẽ theo số phút thật thay vì xếp 4 nhãn cách đều nhau. Đoạn mã sau lưu biểu đồ vào tệp để người chạy bằng cửa sổ dòng lệnh cũng xem được."),
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("bookings.csv")
counts = d["minutes_booked"].value_counts().sort_index()
print(counts.to_dict())
fig, ax = plt.subplots()
ax.bar(counts.index, counts.values, width=12)
ax.set(xlabel="Minutes booked", ylabel="Bookings", xticks=counts.index)
fig.savefig("lengths.png")
plt.close(fig)`, `{60: 1213, 90: 1186, 120: 2390, 180: 1211}`, "python"),
    p("The imports bring in the table and plotting tools. read_csv looks for the file relative to the working directory. value_counts then counts each duration and sort_index puts the durations in numerical order. Printing the dictionary gives you a check independent of the image. The four counts should add up to 6,000.", "Hai dòng import đưa vào công cụ đọc bảng và vẽ hình. read_csv mở tệp tương đối với thư mục đang chạy, rồi value_counts đếm từng thời lượng và sort_index xếp theo số phút. Dòng print cho mình một cách kiểm độc lập với việc mở ảnh, chẳng hạn tổng 4 số phải bằng 6.000."),
    p("The subplots call gives you a figure, fig, and a plotting area, ax. The bar call uses the group names in the index as positions and the values as heights, with a width of 12 minutes. The set call labels the axes and marks the four durations. Finally we save the figure and close it to free the resources used by the plot.", "subplots trả về cả tờ giấy fig và vùng vẽ ax trên đó. bar lấy vị trí từ tên các nhóm trong index, lấy chiều cao từ values và đặt bề rộng tương ứng 12 phút. Dòng set đặt tên trục và chọn đúng 4 mốc, còn hai dòng cuối lưu ảnh rồi trả lại bộ nhớ dành cho hình."),
    h("Choosing how to work while exploring", "Chọn cách chạy khi đang thử ý tưởng"),
    p("Save the example as lengths.py and you can run the whole thing again with uv run python lengths.py. A notebook is handy when you want to try several color schemes, since it lets you execute individual cells and see each result underneath. The Python process that keeps variables alive between cells is called the kernel.", "Nếu lưu đoạn vừa rồi thành lengths.py, bạn có thể chạy lại từ đầu bằng uv run python lengths.py. Còn khi muốn thử nhiều cách tô màu, một notebook cho phép chia mã thành từng ô, chạy riêng từng ô và xem kết quả ngay bên dưới. Tiến trình Python giữ biến giữa các lần chạy ô được gọi là kernel."),
    p("The two commands below are for readers who want to explore Jupyter. They are reference material and were not run in the lab. The first adds ipykernel as a development dependency and the second starts JupyterLab with Jupyter available for that run. In VS Code, select the kernel from the project’s .venv so the cells can find the intended packages.", "Hai dòng sau dành cho người muốn thử Jupyter, đọc hiểu, chưa chạy trong lab. Dòng đầu thêm ipykernel cho việc phát triển, còn dòng sau mở JupyterLab với gói Jupyter bổ sung cho lần chạy này. Nếu dùng VS Code, hãy chọn kernel từ môi trường .venv của dự án để ô lệnh tìm được đúng các thư viện."),
    mau("bash", "uv add --dev ipykernel\nuv run --with jupyter jupyter lab", "uv add --dev ipykernel\nuv run --with jupyter jupyter lab"),
    loi("A visible chart can make a notebook look complete. If the loading cell was deleted, an old copy of d may still be in memory, leaving a colleague with a broken notebook. Restart the kernel and run from the top before sharing so the execution order matches the dependencies.", "Dễ tưởng rằng ô hiện biểu đồ thì cả notebook đã chạy đúng. Nếu ô đọc dữ liệu đã bị xoá, biến d cũ vẫn có thể nằm trong bộ nhớ và khiến đồng đội gặp lỗi khi mở bài lần đầu. Trước khi gửi, hãy khởi động lại kernel và chạy từ trên xuống để kiểm đúng thứ tự phụ thuộc."),
    p("In an ML project the same mistake can train a model on yesterday’s table even after a filename changes. For an application using a large language model, I would likewise keep the evaluation prompts and scoring script together so that the next comparison starts with the same inputs. The rest of this course favors Python scripts because the execution order is visible on the page.", "Trong một dự án ML, cùng một lỗi có thể khiến mô hình học trên bảng cũ dù tên tệp đã đổi. Với ứng dụng dùng mô hình ngôn ngữ lớn, mình cũng giữ bản câu hỏi thử và mã chấm riêng để biết lần sau đang so sánh cùng đầu vào. Phần còn lại của khoá ưu tiên tệp Python vì đọc được thứ tự chạy ngay trên trang."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Run the generator twice in a directory reserved for this exercise, since each run overwrites both CSV files. Compare the two output lines and then open the chart produced by a fresh process.", "Chạy bộ sinh hai lần trong thư mục dành riêng cho bài, vì mỗi lần chạy sẽ ghi đè hai tệp CSV. So sánh hai dòng kết quả, rồi thử mở biểu đồ từ một tiến trình mới."],
    ["Write a separate checker for the missing values in both columns and the number of rooms of each style. Predict the missing duration count from the first figure and explain why the device count could be different.", "Viết tệp kiểm riêng để đếm ô thiếu của hai cột và số phòng theo kiểu dùng. Trước khi chạy, hãy đoán số ô thiếu phút từ hình đầu rồi giải thích vì sao cột thiết bị có thể khác."],
  ],
  giai: [
    p("The second read opens the room table, so the last counts refer to rooms. For bookings, isna marks missing cells and sum counts the marks. The comparison checks individual rows because two totals could agree by accident.", "Dòng đọc thứ 2 dùng bảng phòng, nên các số đếm ở cuối có đơn vị là phòng. Ở bảng lượt đặt, isna đánh dấu từng ô thiếu và sum đếm số dấu. Dòng so sánh cuối kiểm từng lượt chứ không chỉ so hai tổng vốn có thể trùng nhau tình cờ."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
rooms = pd.read_csv("labs.csv")
print(d[["device", "minutes_used"]].isna().sum().to_dict())
print((d.minutes_used.isna() == d.no_show.eq(1)).all())
print(rooms["style"].value_counts().sort_index().to_dict())`, `{'device': 245, 'minutes_used': 1124}
True
{'open': 50, 'research': 50, 'teaching': 50}`, "python"),
  ],
  tuKiem: [
    [["Why can the generator run without pandas?", "Tại sao có thể chạy bộ sinh trước khi cài pandas?"], ["The generator imports only modules supplied with Python. External libraries first become necessary when we read and plot the tables.", "Bộ sinh chỉ nhập các mô-đun có sẵn trong Python. Tới khi đọc và vẽ bảng, mình mới cần các thư viện ngoài."]],
    [["Why might an old chart survive a failed run?", "Vì sao ảnh cũ vẫn còn khi lần chạy mới lỗi?"], ["The image is written near the end of the script. A failure before the save call leaves the previous image on disk.", "Tệp ảnh được ghi ở gần cuối chương trình. Nếu lỗi xảy ra trước dòng lưu, ảnh lần trước vẫn nằm trên đĩa."]],
    [["Why leave style out when grouping rooms?", "Tại sao không dùng style để tìm nhóm phòng?"], ["It reveals the generator’s original grouping. Including it would spoil the test of whether the four measurements reveal those groups.", "Cột này tiết lộ sẵn cách bộ sinh chia phòng. Đưa nó vào sẽ làm mất phép thử xem 4 số đo có đủ gợi ra các nhóm hay không."]],
    [["Can a seed replace a dependency lockfile?", "Hạt giống có thay thế được tệp khoá phiên bản không?"], ["A seed fixes the starting point of a sequence. Library code can still change how that sequence is processed, so record the environment too.", "Hạt giống chỉ cố định điểm xuất phát của chuỗi số. Mã thư viện vẫn có thể đổi cách xử lý cùng một chuỗi, nên cần ghi cả môi trường."]],
  ],
  phongVan: [
    [["A teammate cannot find bookings.csv. Where do you start?", "Đồng đội báo thiếu bookings.csv, bạn hỏi gì trước?"], ["“I’d ask where they launched the process and whether they ran the generator. A relative path starts from the working directory, so knowing where the script lives only gets us halfway.”", "“Tôi hỏi họ chạy từ thư mục nào và đã chạy bộ sinh chưa. Đường dẫn tương đối bắt đầu từ nơi tiến trình chạy, nên biết vị trí tệp mã thôi chưa đủ.”"]],
    [["How would you hand off a reproducible experiment?", "Bạn bàn giao một thử nghiệm thế nào để người khác chạy lại được?"], ["“I’d include the code, dependency files and instructions for generating the data. I’d also give a few checks such as row and absence counts so the next person can catch input differences before comparing scores.”", "“Tôi gửi mã, tệp khai báo và khoá phiên bản cùng cách tạo dữ liệu. Tôi cũng ghi vài số kiểm như số dòng và số lượt vắng để người nhận phát hiện sai đầu vào trước khi so điểm mô hình.”"]],
  ],
  tiep: link("machine-learning", "ml-0-2-quy-trinh-ml", "0.2 — The ML workflow at a glance", "0.2 — Quy trình ML nhìn tổng thể"),
  lien: [
    link("machine-learning", "ml-3-1-ndarray", "3.1 — ndarray: shape, dtype, indexing", "3.1 — ndarray: shape, dtype, indexing"),
  ],
});
