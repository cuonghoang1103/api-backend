import { bai, h, p, loi, chay, link, mau, soDo } from './_chung.mjs';

export const lesson0 = bai({
  may: true, phut: 30,
  lead: ["The display at the LabFlow desk says the room is getting warmer. The person on duty has a perfectly flat line on her screen. They have the same notebook open, so how could they disagree? We’ll build a small workspace where we can follow a number all the way from a file to a point on a chart.","Máy ở quầy LabFlow báo phòng nóng lên, còn biểu đồ của người trực lại nằm ngang. Hai người ngồi sát nhau, cùng mở một cuốn sổ tính, sao lại thấy hai chuyện khác nhau? Ta sẽ dựng một góc làm việc đủ nhỏ để lần theo từng con số từ tệp đến hình."],
  noiDung: [
    h("Who does the arithmetic?","Cuốn sổ nào đang tính?"),
    p("Open yesterday’s paper notebook and the answer is still there in ink. A computational notebook can be just as misleading because the old picture may survive an edit to the calculation above it. Jupyter organizes such a notebook into cells, little blocks of code or explanatory text.","Một cuốn sổ giấy giữ cả phép tính lẫn đáp số hôm qua. Sổ điện tử cũng giữ được hình cũ ngay cả khi đã sửa phép tính phía trên. Trong Jupyter, loại sổ này gọi là notebook, mỗi ô chứa một đoạn mã hoặc lời giải thích."),
    p("Suppose the first cell stores readings of 22 and 24 and the next one reports an average of 23. Change the last reading to 26 without running the first cell again and the machine still remembers 24. The program that holds those values in memory and executes each cell is called the <strong>kernel</strong>.","Giả sử ô đầu ghi hai số 22 và 24, ô sau tính trung bình được 23. Sửa số cuối thành 26 mà chưa chạy lại ô đầu, máy vẫn nhớ 24. Chương trình giữ các số trong bộ nhớ và chạy từng ô gọi là <strong>kernel</strong>."),
    p("Now imagine reopening the file on another computer. Even if the cells run in the intended order, the new machine might lack the plotting library. A virtual environment gives this project its own Python environment and collection of packages. We still need to tell the notebook which one to use.","Bây giờ thử đóng sổ, mở lại trên máy khác. Ngay cả khi chạy đúng thứ tự, máy mới có thể thiếu thư viện vẽ. Vì thế ta dành riêng cho dự án một bản Python cùng bộ thư viện đi kèm, gọi là môi trường ảo, rồi chỉ cho sổ dùng đúng bản đó."),
    h("One project directory for the course","1 thư mục cho cả khoá"),
    p("If you need uv, the tool that manages our environment and packages, follow the link to Python lesson 6.1 below. Open a terminal in an empty folder reserved for these exercises. For NumPy 2.5 use Python 3.12 through 3.14. Python 3.13 is a good choice for reproducing the examples.","Nếu chưa có uv, công cụ quản lý môi trường và thư viện, đường dẫn tới bài Python 6.1 nằm cuối trang. Mở cửa sổ lệnh trong 1 thư mục trống dành riêng cho khoá này. Với NumPy 2.5, chọn Python từ 3.12 đến 3.14, chẳng hạn 3.13."),
    p("These are setup instructions for your own computer. The uv and Jupyter steps are provided for reference and were not run during this lesson check. See the <a href=\"https://docs.astral.sh/uv/guides/integration/jupyter/\">uv guide</a> for the original instructions.","Đây là các bước để đọc và làm trên máy cá nhân. Phần uv và Jupyter thuộc diện <strong>đọc hiểu, chưa chạy</strong> trong lần kiểm bài này. Có thể đối chiếu từng bước với <a href=\"https://docs.astral.sh/uv/guides/integration/jupyter/\">hướng dẫn của uv</a>."),
    mau('bash',`uv init
uv add numpy sympy matplotlib
uv add --dev ipykernel
uv run ipython kernel install --user --env VIRTUAL_ENV $(pwd)/.venv --name=math-lab
uv run --with jupyter jupyter lab`),
    p("The first command creates a project in the current folder. The second records our three libraries so uv can recreate the environment later. Line three adds ipykernel so Python can run notebook cells. Line four registers the project’s Python under the name <code>math-lab</code>.","Lệnh <code>uv init</code> tạo dự án ngay trong thư mục đang đứng. Lệnh <code>uv add</code> ghi ba thư viện vào cấu hình để lần sau mở dự án vẫn biết cần cài gì. Dòng 3 thêm ipykernel, phần giúp Python nhận lệnh từ sổ, còn dòng 4 đăng ký Python của dự án dưới tên <code>math-lab</code>."),
    p("The last command launches Lab in a separate temporary environment. Its default kernel can import NumPy even when it uses a different Python executable. On macOS or Linux, once you’ve registered the kernel, only the last command is needed on subsequent visits. On Windows, run the first three commands and use the VS Code route below.","Dòng cuối mở Lab trong một môi trường tạm riêng. Nếu cứ dùng kernel mặc định thì có thể nhập được NumPy mà vẫn chạy nhầm Python. Trên macOS hoặc Linux, lần sau chỉ cần chạy dòng cuối. Nếu dùng Windows, chỉ cần chạy ba dòng đầu rồi mở sổ bằng VS Code như bên dưới."),
    ['<ul><li>In JupyterLab, create a notebook beside the project configuration and choose <code>math-lab</code> in the kernel menu.</li><li>In VS Code, open the project folder, create <code>room.ipynb</code> and select the Python inside <code>.venv</code> as the kernel.</li></ul>', '<ul><li>Trong JupyterLab, tạo sổ ngay cạnh tệp cấu hình rồi chọn <code>math-lab</code> trong danh sách kernel.</li><li>Trong VS Code, mở cả thư mục dự án, tạo <code>room.ipynb</code> rồi chọn Python trong <code>.venv</code> làm kernel.</li></ul>'],
    p("Follow the two routes from top to bottom. Where do they meet?", "Lần theo sơ đồ từ trên xuống xem hai đường gặp nhau ở đâu."),
    soDo('L["JupyterLab"] --> K["Project kernel"]\n  V["VS Code"] --> K\n  K --> P["Python in .venv"]', 'L["JupyterLab"] --> K["Kernel của dự án"]\n  V["VS Code"] --> K\n  K --> P["Python trong .venv"]'),
    p("Both windows delegate the work to Python, so changing editors might leave a missing package error untouched. Import the sys module and inspect <code>sys.executable</code> to see exactly which interpreter is doing the work. The full path will naturally vary from one computer to another.","Vì hai cửa sổ đều nhờ Python tính hộ, đổi giao diện chưa chắc chữa được lỗi thiếu thư viện. Lúc ấy có thể xem giá trị <code>sys.executable</code> sau khi nhập mô-đun sys để biết chính xác Python đang chạy ở đâu. Đường dẫn trên máy mỗi người sẽ khác nhau."),
    h("A test you can check by eye","Một phép thử nhìn ra được bằng mắt"),
    p("Suppose the room records 22, 24 and 26 degrees Celsius over three consecutive hours. On paper, take 2 degrees from the last reading and give them to the first. All three now read 24, the arithmetic mean we also get by dividing the total of 72 by 3.","Giả sử phòng ghi được 22, 24 và 26 độ C trong 3 giờ liên tiếp. Trên giấy, bớt 2 độ ở số cuối và thêm vào số đầu thì cả ba đều là 24. Đó là trung bình cộng, cũng là kết quả khi chia đều tổng 72 cho ba lần đo."),
    chay(`import numpy as np
import matplotlib.pyplot as plt
t = np.array([22, 24, 26])
print(t.sum() / 3, t.mean())
plt.plot([1, 2, 3], t, "o-")
plt.xlabel("h")
plt.ylabel("°C")
plt.show()`, `24.0 24.0`, 'python'),
    p("The imports give short names to NumPy, which works with arrays of numbers, and the plotting interface of matplotlib. The next line packs our temperatures into one array. The printout lets us compare an explicit sum followed by division with the result of calling mean directly.","Hai dòng đầu đặt tên ngắn cho NumPy, thư viện tính trên dãy số, và phần vẽ của matplotlib. Dòng 3 gói 3 nhiệt độ thành một mảng. Dòng in cho thấy phép cộng rồi chia và hàm mean đi tới cùng kết quả."),
    p("The plot call pairs each hour with its temperature in order, marks the pairs with circles and connects them. The axis labels tell the reader which numbers count hours and which measure degrees. Show displays the result. Look for a middle dot at hour two and height 24, with equally steep rising segments on either side.","Hàm plot ghép từng giờ với 1 nhiệt độ theo thứ tự, đánh dấu tròn rồi nối lại. Hai dòng đặt tên trục giúp người xem phân biệt giờ với độ C, còn show hiện hình. Mắt nên tìm chấm giữa ở giờ thứ 2, cao 24, hai đoạn hai bên cùng dốc lên."),
    p("What if the last measurement were missing but we knew the average was 24? The first two readings account for 46 of the required 72, leaving 26. SymPy lets a letter stand in for that missing value while we build the equation. Here we can add the readings before we even know the value of x.","Nếu chỉ biết hai lần đo đầu và trung bình 24, lần cuối phải bù cho đủ 72, tức là 26. SymPy cho phép để trống con số đó bằng một chữ x rồi giải phương trình. Khác với NumPy đang tính trên số đã có, ở đây chữ x vẫn còn nguyên khi ta lập tổng."),
    chay(`import sympy as sp
x = sp.symbols("x")
avg = (22 + 24 + x) / 3
print(sp.solve(sp.Eq(avg, 24), x))
print(sp.diff(avg, x))`, `[26]
1/3`, 'python'),
    p("After importing SymPy we use symbols to reserve x for the missing reading. The next line adds 22, 24 and x and divides by 3. Eq sets that average to 24 and solve finds 26. The final call to diff asks how fast the average changes with x, its derivative. Each extra degree is shared across three readings, giving 1/3.","Dòng đầu nhập SymPy, dòng sau tạo chữ x để giữ chỗ cho số đo chưa biết. Dòng avg cộng 22, 24 và x rồi chia 3. Khi ta đặt avg bằng 24 qua Eq, solve tìm ra x bằng 26. Dòng cuối dùng diff để hỏi trung bình thay đổi nhanh thế nào theo x, gọi là đạo hàm. Mỗi độ tăng thêm chia đều cho ba lần đo nên kết quả là 1/3."),
    h("From three dots to a season of readings","Từ 3 chấm đến 1 mùa trực phòng"),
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
    p("After the imports, the seed 2026 lets us replay the same shift on another run. Starting on September 1, 2026 the loop advances one hour at a time, checks opening hours and computes the daily temperature cycle. The same hidden load enters all three calculations for power, temperature and humidity, so a busy room can affect several readings at once.","Sau các dòng nhập thư viện, số 2026 cố định điểm xuất phát của bộ sinh số ngẫu nhiên để lần sau ta vẫn gặp đúng ca trực này. Từ ngày 01/09/2026, mỗi vòng lặp đi thêm 1 giờ, xét phòng có mở cửa rồi tính nhịp nóng lạnh trong ngày. Cùng một số load mô tả mức đông khách đi vào cả ba phép tính điện, nhiệt và ẩm, nên khi phòng bận lên ta có thể thấy nhiều số đo cùng đổi."),
    p("Each entry in faults gives the first hour counted from 0, a duration and a fault type. At hour 1,400 the cooling fails for 10 hours, raising temperature and humidity while power drops. At hour 1,930 an overload raises both power and temperature for 8 hours. From hour 2,510 the stuck sensor repeats its first temperature and humidity pair for 12 hours.", "Mỗi dòng trong faults ghi giờ bắt đầu tính từ 0, thời gian kéo dài và loại hỏng. Khi vòng lặp tới giờ 1.400, máy lạnh hỏng 10 giờ khiến nhiệt và ẩm tăng trong lúc điện giảm. Đến giờ 1.930, quá tải kéo dài 8 giờ làm điện và nhiệt cùng tăng. Từ giờ 2.510, cảm biến kẹt 12 giờ nên máy chép lại đúng cặp nhiệt và ẩm đầu tiên."),
    p("For a quick check of the saved file, look at midnight on the first day. A reading of 22.65 degrees Celsius followed by 22.57 means the sensor recorded a drop of 0.08 degrees in an hour. The ts field identifies the time, temp_c gives temperature in degrees Celsius, humidity gives a percentage and power_w measures power in watts.","Nếu nửa đêm đầu tiên có nhiệt độ 22,65 độ C và hàng kế tiếp là 22,57 thì cảm biến đã hạ 0,08 độ trong 1 giờ. Đó là một cặp mốc tiện để kiểm trước khi đọc cả tệp. Tên ts chỉ thời điểm, temp_c là nhiệt độ theo độ C, humidity là độ ẩm theo phần trăm và power_w là công suất tính bằng watt."),
    p("The incident flag is 1 during a fault and 0 otherwise. Once the fault rules have run, append collects the timestamp, rounded readings and incident flag. The with block opens the file for writing, writerow adds the header and writerows copies the log. The final print counts rows and adds the flags so we can spot missing hours right away.","Cột incident ghi 1 trong giờ có sự cố và 0 ở giờ khác. Sau khi xử lý từng loại hỏng, dòng append ghép giờ đo với các số đã làm tròn và cờ sự cố. Khối with mở tệp để ghi, writerow đặt tên cột còn writerows chép cả nhật ký. Dòng cuối đếm số hàng và cộng các cờ 1 để ta biết ngay có thiếu giờ nào không."),
    loi("It’s tempting to feed every numeric column to a model predicting incidents. That gives it a perfect shortcut because the answer is already in the input. At the desk that column won’t be available when the alarm must sound.","Thấy cột toàn số thì đưa luôn incident vào dữ liệu cho máy đoán sự cố. Máy chỉ cần đọc đáp án là đạt điểm tuyệt đối, đến lúc trực thật lại chẳng có cột ấy."),
  ],
  viec: [
    ["Restart the kernel and run from the top with 29 as the last temperature. Predict the new mean before looking at the chart.","Khởi động lại kernel, chạy từ đầu và vẽ lại 3 điểm với số cuối đổi thành 29. Đoán trung bình trước khi chạy."],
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
    p("After the imports we check the average. Raising the last reading by 3 degrees lifts the mean by 1, just as SymPy predicted. The with block reads each record by column name and we convert the flags from text to integers before adding. After checking the first two timestamps, the last print shows 30 incident hours in 120 days, about 1.04% of the 2,880 hours.","Dòng đầu sau phần nhập thư viện kiểm lại trung bình. Tăng riêng số cuối thêm 3 độ làm mức chung tăng 1 độ, đúng như dự đoán của SymPy. Khối with đọc từng dòng theo tên cột, rồi ta đổi cờ từ chữ sang số để cộng. Sau khi kiểm hai mốc giờ đầu, dòng cuối cho thấy 30 giờ sự cố trong 120 ngày, tức khoảng 1,04% của 2.880 giờ."),
  ],
  tuKiem: [
    [["Why can a chart survive an edit to its inputs?","Vì sao sửa ô trên mà hình vẫn cũ?"],["Editing text does nothing to the values in memory. Run both the cell that creates the readings and the one that draws them.","Sửa chữ chưa thay số trong bộ nhớ. Cần chạy lại cả ô tạo số và ô vẽ."]],
    [["Which tool recovered the missing reading?","Công cụ nào tìm số đo bị thiếu ở trên?"],["SymPy keeps an unknown in the sum. Its solver finds a value that makes the mean equal to 24.","SymPy giữ được chữ x trong tổng. Hàm solve tìm số làm cho trung bình bằng 24."]],
    [["Why read the file back?","Vì sao lại đọc tệp sau khi ghi?"],["Counting in memory checks only the original list. Reading the file back also tests the column names and conversion from text to numbers.","Đếm trong bộ nhớ chỉ kiểm được danh sách ban đầu. Đọc lại còn thử được tên cột và cách chuyển chữ thành số."]],
    [["Is a correct mean enough?","Hình đúng trung bình đã đủ chưa?"],["Reversing the readings still gives 24. A falling line would expose the ordering mistake that addition missed.","Đảo ngược ba số vẫn được 24. Đường đi xuống sẽ tố cáo lỗi thứ tự mà phép cộng bỏ qua."]],
  ],
  phongVan: [
    [["How would you hand off a notebook?","Làm sao bàn giao 1 notebook?"],["“I’d include the project configuration and the data generator. I’d run everything from a fresh kernel and leave a few reference numbers for the next person.”","“Em gửi cấu hình dự án kèm cách tạo dữ liệu. Em chạy lại từ bộ nhớ trống rồi ghi vài số để người nhận kiểm được.”"]],
    [["What would you check first after a perfect score?","Máy báo đúng hết, em kiểm gì trước?"],["“I’d ask when each input becomes available. Here I’d hold the incident flag aside and use it only to grade the predictions.”","“Em xem từng cột đầu vào có sẵn lúc dự đoán không. Ở đây em sẽ tách cột sự cố ra để dành chấm điểm.”"]],
  ],
  tiep: link("math-for-ml","math-ml-0-2-neu-da-hoc-ml","0.2 — If you took Machine Learning Ch1–2: what this course adds","0.2 — Nếu đã học Machine Learning Chương 1–2: khoá này thêm gì"),
  lien: [link("python","py-6-1-uv","6.1 — Virtual environments and uv","6.1 — Môi trường ảo và uv"),
    link("python","py-10-1-numpy-co-ban","10.1 — numpy arrays and vectorized operations","10.1 — Mảng numpy và phép toán vector hoá")],
});
