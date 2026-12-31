import { bai, h, p, loi, chay, link, mau, soDo } from './_chung.mjs';

export const lesson0 = bai({
  may: true, phut: 30,
  lead: ["The display at the LabFlow desk says the room is getting warmer. The person on duty has a perfectly flat line on her screen. They have the same notebook open, so how could they disagree? We’ll build a small workspace where we can follow a number all the way from a file to a point on a chart.","Máy ở quầy LabFlow báo phòng nóng lên, còn biểu đồ của người trực lại nằm ngang. Hai người ngồi sát nhau, cùng mở một cuốn sổ tính, sao lại thấy hai chuyện khác nhau? Ta sẽ dựng một góc làm việc đủ nhỏ để lần theo từng con số từ tệp đến hình."],
  noiDung: [
    h("Who does the arithmetic?","Cuốn sổ nào đang tính?"),
    p("Open yesterday’s paper notebook and the answer is still there in ink. A computational notebook can be just as misleading because the old picture may survive an edit to the calculation above it. Jupyter organizes such a notebook into cells, little blocks of code or explanatory text.","Một cuốn sổ giấy giữ cả phép tính lẫn đáp số hôm qua. Sổ điện tử cũng giữ được hình cũ ngay cả khi đã sửa phép tính phía trên. Trong Jupyter, loại sổ này gọi là notebook, mỗi ô chứa một đoạn mã hoặc lời giải thích."),
    p("Suppose the first cell stores readings of 22 and 24 and the next one reports an average of 23. Change the last reading to 26 without running the first cell again and the machine still remembers 24. The program that holds those values in memory and executes each cell is called the <strong>kernel</strong>.","Giả sử ô đầu ghi hai số 22 và 24, ô sau tính trung bình được 23. Sửa số cuối thành 26 mà chưa chạy lại ô đầu, máy vẫn nhớ 24. Chương trình giữ các số trong bộ nhớ và chạy từng ô gọi là <strong>kernel</strong>."),
    p("Now imagine reopening the file on another computer. Even if the cells run in the intended order, the new machine might lack the plotting library. A virtual environment gives this project its own Python environment and collection of packages. We still need to tell the notebook which one to use.","Bây giờ thử đóng sổ, mở lại trên máy khác. Ngay cả khi chạy đúng thứ tự, máy mới có thể thiếu thư viện vẽ. Vì thế ta dành riêng cho dự án một bản Python cùng bộ thư viện đi kèm, gọi là môi trường ảo, rồi chỉ cho sổ dùng đúng bản đó."),
    h("One project directory for the course","Một thư mục cho cả khoá"),
    p("If you need uv, the tool that manages our environment and packages, follow the link to Python lesson 6.1 below. Open a terminal in an empty folder reserved for these exercises. For NumPy 2.5 use Python 3.12 through 3.14. Python 3.13 is a good choice for reproducing the examples.","Nếu chưa có uv, công cụ quản lý môi trường và thư viện, đường dẫn tới bài Python 6.1 nằm cuối trang. Mở cửa sổ lệnh trong một thư mục trống dành riêng cho khoá này. Với NumPy 2.5, chọn Python từ 3.12 đến 3.14, chẳng hạn 3.13."),
    p("These are setup instructions for your own computer. The uv and Jupyter steps are provided for reference and were not run during this lesson check.","Đây là các bước để đọc và làm trên máy cá nhân. Phần uv và Jupyter thuộc diện <strong>đọc hiểu, chưa chạy</strong> trong lần kiểm bài này."),
    mau('bash',`uv init
uv add numpy sympy matplotlib
uv add --dev ipykernel
uv run --with jupyter jupyter lab`),
    p("The first line starts the project and the second records the three libraries we’ll use. The third adds ipykernel so that the project’s Python can accept requests from a notebook. The final line brings in Jupyter for this session and launches Lab. That last line is also the one to use when you return tomorrow.","Dòng đầu tạo dự án, dòng hai ghi ba thư viện cần dùng vào cấu hình. Dòng ba thêm ipykernel để Python trong dự án nhận lệnh từ sổ. Dòng cuối mượn thêm Jupyter để mở giao diện Lab, lần sau mở lại chỉ cần dòng này."),
    p("In Lab, create a Python notebook beside the project configuration file. In VS Code, open the whole folder, create <code>room.ipynb</code>, and use the kernel picker to select the Python inside <code>.venv</code>. Trace both routes until you see where they meet.","Trong Lab, tạo sổ Python ngay cạnh tệp cấu hình dự án. Nếu thích VS Code, mở cả thư mục rồi tạo tệp <code>room.ipynb</code>, bấm chọn kernel và tìm Python trong <code>.venv</code>. Lần theo đường dưới đây từ trái sang phải trong đầu, dừng ở chỗ hai cách mở sổ gặp nhau."),
    soDo('L[JupyterLab] --> K[Project kernel]\n  V[VS Code] --> K\n  K --> P[Python in .venv]', 'L[JupyterLab] --> K[Kernel của dự án]\n  V[VS Code] --> K\n  K --> P[Python trong .venv]'),
    p("Both windows delegate the work to Python, so changing editors might leave a missing package error untouched. Import the sys module and inspect <code>sys.executable</code> to see exactly which interpreter is doing the work. The full path will naturally vary from one computer to another.","Vì hai cửa sổ đều nhờ Python tính hộ, đổi giao diện chưa chắc chữa được lỗi thiếu thư viện. Lúc ấy có thể xem giá trị <code>sys.executable</code> sau khi nhập mô-đun sys để biết chính xác Python đang chạy ở đâu. Đường dẫn trên máy mỗi người sẽ khác nhau."),
    h("A test you can check by eye","Một phép thử nhìn ra được bằng mắt"),
    p("Take three hourly readings of 22, 24 and 26 degrees Celsius. On paper, move two units from the last reading to the first and all three now sit at 24. That balancing value is the arithmetic mean. We’ve shared a total of 72 equally among three observations.","Lấy ba giờ liên tiếp có nhiệt độ 22, 24 và 26 độ C. Chuyển hai độ từ cốc cuối sang cốc đầu trên giấy thì cả ba đều ở 24. Đó là trung bình cộng, lấy tổng 72 chia đều cho ba lần đo."),
    chay(`import numpy as np
import matplotlib.pyplot as plt
t = np.array([22, 24, 26])
print(t.sum() / 3, t.mean())
plt.plot([1, 2, 3], t, "o-")
plt.xlabel("h")
plt.ylabel("°C")
plt.show()`, `24.0 24.0`, 'python'),
    p("The imports give short names to NumPy, which works with arrays of numbers, and the plotting interface of matplotlib. The next line packs our temperatures into one array. The printout lets us compare an explicit sum followed by division with the result of calling mean directly.","Hai dòng đầu đặt tên ngắn cho NumPy, thư viện tính trên dãy số, và phần vẽ của matplotlib. Dòng ba gói ba nhiệt độ thành một mảng. Dòng in cho thấy phép cộng rồi chia và hàm mean đi tới cùng kết quả."),
    p("The plot call pairs each hour with its temperature in order, marks the pairs with circles and connects them. The axis labels tell the reader which numbers count hours and which measure degrees. Show displays the result. Look for a middle dot at hour two and height 24, with equally steep rising segments on either side.","Hàm plot ghép từng giờ với một nhiệt độ theo thứ tự, đánh dấu tròn rồi nối lại. Hai dòng đặt tên trục giúp người xem phân biệt giờ với độ C, còn show hiện hình. Mắt nên tìm chấm giữa ở giờ thứ hai, cao 24, hai đoạn hai bên cùng dốc lên."),
    p("What if the last measurement were missing but we knew the average was 24? The first two readings account for 46 of the required 72, leaving 26. SymPy lets a letter stand in for that missing value while we build the equation. Here we can add the readings before we even know the value of x.","Nếu chỉ biết hai lần đo đầu và trung bình 24, lần cuối phải bù cho đủ 72, tức là 26. SymPy cho phép để trống con số đó bằng một chữ x rồi giải phương trình. Khác với NumPy đang tính trên số đã có, ở đây chữ x vẫn còn nguyên khi ta lập tổng."),
    chay(`import sympy as sp
x = sp.symbols("x")
avg = (22 + 24 + x) / 3
print(sp.solve(sp.Eq(avg, 24), x))
print(sp.diff(avg, x))`, `[26]
1/3`, 'python'),
    p("The symbols call gives us x, Eq sets two expressions equal, and solve lists the values of x that make the statement true. The last line asks how fast the mean changes as we increase just the final reading. Each extra degree is shared three ways, so that rate of change, the derivative returned by diff, is one third.","Chữ x do symbols tạo ra, Eq đặt hai vế cần bằng nhau và solve tìm các giá trị x thoả mãn. Dòng cuối hỏi nếu tăng riêng số cuối một độ thì trung bình nhích bao nhiêu. Mỗi độ thêm được chia ba, nên tốc độ thay đổi, gọi là đạo hàm mà diff tính, bằng một phần ba."),
    h("From three dots to a season of readings","Từ ba chấm đến một mùa trực phòng"),
    p("The LabFlow team would like to test an alarm before a full season of records becomes available. We’ll simulate the records so that later we can check the alarm against known events. The following cell overwrites <code>sensors.csv</code> in the current working directory. Reserve that filename for the exercise.","Nhóm LabFlow muốn thử cách báo động trước khi có đủ nhật ký thật. Ta sẽ tạo dữ liệu giả lập, nghĩa là biết trước giờ nào có chuyện để sau này chấm thử máy. Đoạn dưới ghi đè <code>sensors.csv</code> trong thư mục đang chạy, nên cần dành tên này cho dữ liệu thực hành."),
    chay(`"""LabFlow sample data for Math for ML. Plain Python, no packages: every run writes the same files.

sensors.csv  2,880 hourly rows (120 days from 2026-09-01) from one lab: ts, temp_c, humidity, power_w, incident.
incident is 1 during three known faults, so you can grade an anomaly detector against the truth.
"""
import csv
import math
import random
from datetime import datetime, timedelta

rng = random.Random(2026)
start = datetime(2026, 9, 1)
# (first hour, length in hours, what broke)
faults = [(1400, 10, "cooling"), (1930, 8, "overload"), (2510, 12, "stuck")]
rows, stuck = [], None
for i in range(2880):
    ts = start + timedelta(hours=i)
    open_hours = 7 <= ts.hour < 21 and ts.weekday() < 6
    day_wave = math.sin(2 * math.pi * (ts.hour - 9) / 24)
    load = rng.gauss(0, 1)                       # hidden: how busy the room is
    power = 420 + (900 if open_hours else 0) + 130 * load + rng.gauss(0, 40)
    temp = 24.0 + 1.6 * day_wave + 0.55 * load + rng.gauss(0, 0.35)
    humidity = 62 - 4.0 * day_wave - 1.9 * load + rng.gauss(0, 1.5)
    kind = next((k for a, n, k in faults if a <= i < a + n), "")
    if kind == "cooling":                        # the room warms while the cooler draws little power
        temp += 5.5; humidity += 9; power -= 330
    elif kind == "overload":
        power += 1500; temp += 2.0
    elif kind == "stuck":                        # the sensor repeats one reading
        stuck = stuck or (round(temp, 2), round(humidity, 1))
        temp, humidity = stuck
    rows.append([ts.strftime("%Y-%m-%d %H:%M"), f"{temp:.2f}", f"{humidity:.1f}", f"{power:.0f}", int(bool(kind))])
with open("sensors.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow(["ts", "temp_c", "humidity", "power_w", "incident"])
    out.writerows(rows)
print("sensors.csv", len(rows), "rows,", sum(r[4] for r in rows), "incident hours")`, `sensors.csv 2880 rows, 30 incident hours`, 'python'),
    p("The number 2026 fixes the starting state of the random generator. Each pass moves one hour from the start of September, checks opening hours and adds a daily temperature cycle. A busy room affects several instruments together because the same load value feeds into power, temperature and humidity. Each instrument also gets some variation of its own.","Số 2026 cố định điểm xuất phát của bộ sinh số ngẫu nhiên. Mỗi vòng đi thêm một giờ kể từ đầu tháng Chín, xét giờ mở phòng rồi cho nhiệt độ lên xuống theo ngày. Khi phòng đông, cùng một số load tác động lên cả điện, nhiệt và ẩm, nên ba cột có liên hệ."),
    p("Each entry in faults gives a starting hour counted from zero, a duration and a fault type. Cooling fails for ten hours and an overload lasts eight. Finally a stuck sensor repeats a pair of temperature and humidity readings for twelve hours. The incident column marks those hours with one and all other hours with zero.","Trong danh sách faults, mỗi bộ ba ghi giờ bắt đầu tính từ 0, số giờ kéo dài và loại hỏng. Máy lạnh hỏng mười giờ, quá tải tám giờ, cuối cùng cảm biến giữ nguyên cặp nhiệt và ẩm suốt mười hai giờ. Cột incident ghi 1 trong những giờ đó và 0 ở giờ khác."),
    p("For a quick check of the saved file, look at midnight on the first day. A reading of 22.65 degrees Celsius followed by 22.57 means the sensor recorded a drop of 0.08 degrees in an hour. The ts field identifies the time, temp_c gives temperature in degrees Celsius, humidity gives a percentage and power_w measures power in watts.","Nếu nửa đêm đầu tiên có nhiệt độ 22,65 độ C và hàng kế tiếp là 22,57 thì cảm biến đã hạ 0,08 độ trong một giờ. Đó là một cặp mốc tiện để kiểm trước khi đọc cả tệp. Tên ts chỉ thời điểm, temp_c là nhiệt độ theo độ C, humidity là độ ẩm theo phần trăm và power_w là công suất tính bằng watt."),
    p("You can use the file in later lessons without understanding the daily wave calculation yet. If you experiment with the generator parameters, give the output a separate name so you can still compare against the shared dataset.","Đừng lo nếu chưa hiểu hết lệnh tạo sóng trong ngày. Các bài sau chỉ cần đọc tệp đã tạo. Nếu có sửa tham số để thử ý tưởng riêng, nhớ đổi tên tệp đầu ra để lần sau còn so được với dữ liệu chung."),
    loi("It’s tempting to feed every numeric column to a model predicting incidents. That gives it a perfect shortcut because the answer is already in the input. At the desk that column won’t be available when the alarm must sound.","Thấy cột toàn số thì đưa luôn incident vào dữ liệu cho máy đoán sự cố. Máy chỉ cần đọc đáp án là đạt điểm tuyệt đối, đến lúc trực thật lại chẳng có cột ấy."),
  ],
  viec: [
    ["Restart the kernel and run from the top with 29 as the last temperature. Predict the new mean before looking at the chart.","Khởi động lại kernel, chạy từ đầu và vẽ lại ba điểm với số cuối đổi thành 29. Đoán trung bình trước khi chạy."],
    ["Read the saved file with csv.DictReader. Count hours, sum the flags, check the first two timestamps and work out the fraction of hours affected.","Đọc lại CSV bằng csv.DictReader, đếm giờ và cộng cột đánh dấu. So hai dòng đầu với thời điểm bắt đầu rồi tính tỉ lệ giờ có sự cố."],
  ],
  giai: [
    chay(`import csv
import numpy as np
print(np.mean([22, 24, 29]))
with open("sensors.csv", newline="") as f:
    rows = list(csv.DictReader(f))
n = sum(int(r["incident"]) for r in rows)
print(rows[0]["ts"], rows[1]["ts"])
print(len(rows), n, round(100*n/len(rows), 2))`, `25.0
2026-09-01 00:00 2026-09-01 01:00
2880 30 1.04`, 'python'),
    p("Adding three degrees to one reading raises the mean by one, as SymPy predicted. There are 120 days of 24 hours each and the 30 marked hours make up about 1.04% of the file. If the totals disagree, check which directory you read before changing the arithmetic.","Thêm ba độ vào một lần đo làm trung bình tăng một độ đúng như dự đoán của SymPy. Tệp có đủ 120 ngày mỗi ngày 24 giờ, trong đó 30 giờ chiếm khoảng 1,04%. Nếu kết quả khác, hãy đối chiếu tên thư mục trước khi sửa phép chia."),
  ],
  tuKiem: [
    [["Why can a chart survive an edit to its inputs?","Vì sao sửa ô trên mà hình vẫn cũ?"],["Editing text does nothing to the values in memory. Run both the cell that creates the readings and the one that draws them.","Sửa chữ chưa thay số trong bộ nhớ. Cần chạy lại cả ô tạo số và ô vẽ."]],
    [["Which tool recovered the missing reading?","Công cụ nào tìm số đo bị thiếu ở trên?"],["SymPy keeps an unknown in the sum. Its solver finds a value that makes the mean equal to 24.","SymPy giữ được chữ x trong tổng. Hàm solve tìm số làm cho trung bình bằng 24."]],
    [["Why read the file back?","Vì sao lại đọc tệp sau khi ghi?"],["Counting in memory checks only the original list. Reading the file back also tests the column names and conversion from text to numbers.","Đếm trong bộ nhớ chỉ kiểm được danh sách ban đầu. Đọc lại còn thử được tên cột và cách chuyển chữ thành số."]],
    [["Is a correct mean enough?","Hình đúng trung bình đã đủ chưa?"],["Reversing the readings still gives 24. A falling line would expose the ordering mistake that addition missed.","Đảo ngược ba số vẫn được 24. Đường đi xuống sẽ tố cáo lỗi thứ tự mà phép cộng bỏ qua."]],
  ],
  phongVan: [
    [["How would you hand off a notebook?","Làm sao bàn giao một notebook?"],["“I’d include the project configuration and the data generator. I’d run everything from a fresh kernel and leave a few reference numbers for the next person.”","“Em gửi cấu hình dự án kèm cách tạo dữ liệu. Em chạy lại từ bộ nhớ trống rồi ghi vài số để người nhận kiểm được.”"]],
    [["What would you check first after a perfect score?","Máy báo đúng hết, em kiểm gì trước?"],["“I’d ask when each input becomes available. Here I’d hold the incident flag aside and use it only to grade the predictions.”","“Em xem từng cột đầu vào có sẵn lúc dự đoán không. Ở đây em sẽ tách cột sự cố ra để dành chấm điểm.”"]],
  ],
  tiep: link("math-for-ml","math-ml-0-2-neu-da-hoc-ml","0.2 — If you took Machine Learning Ch1–2: what this course adds","0.2 — Nếu đã học Machine Learning Chương 1–2: khoá này thêm gì"),
  lien: [link("python","py-6-1-uv","6.1 — Virtual environments and uv","6.1 — Môi trường ảo và uv"),
    link("python","py-10-1-numpy-co-ban","10.1 — numpy arrays and vectorized operations","10.1 — Mảng numpy và phép toán vector hoá")],
});
