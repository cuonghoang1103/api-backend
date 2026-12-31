import { bai, p, h, loi, bang, chay, mau, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The booking team sends you a notebook that says 6,000 people saw a new screen. When you run it on your laptop the number changes, and nobody can tell you which file the author used. Today you’ll build a small lab where you can trace a number all the way back to the rules that generated it.", "Đội đặt phòng gửi bạn một notebook ghi 6.000 người đã thấy màn hình mới. Bạn chạy trên máy mình thì con số đổi, hỏi tác giả đã dùng tệp nào cũng chẳng ai nhớ. Hôm nay bạn sẽ dựng một phòng lab nhỏ để lần ngược từ con số về tận luật sinh ra nó."],
  noiDung: [
    h("A place to start over", "Một nơi để chạy lại từ đầu"),
    p("Imagine taking a photograph of a whiteboard and then asking a colleague to reconstruct the meeting. They can see the final total, but they missed the moment someone crossed out a row. A notebook can have exactly this problem because the order on the page and the order in which you ran the cells can differ.", "Bạn thử chụp lại bảng trắng rồi nhờ đồng nghiệp kể lại cuộc họp. Họ thấy tổng cuối cùng nhưng bỏ lỡ lúc có người gạch đi một dòng. Notebook cũng dễ gặp chuyện ấy vì thứ tự trên trang và thứ tự bạn chạy các ô có thể khác nhau."),
    p("Use an empty directory called <code>labflow</code> for this course. You’ll keep a script that builds the input files there, alongside separate scripts for each analysis. That way you can start a fresh Python process and see whether you still get the same answer when yesterday’s variables are gone.", "Bạn dành một thư mục trống tên <code>labflow</code> cho khoá này. Trong đó có một script tạo các tệp đầu vào và các script riêng cho từng phép phân tích. Nhờ vậy bạn mở được tiến trình Python mới để xem khi các biến hôm qua biến mất thì kết quả còn giống không."),
    soDo("A[Rules and seed] --> B[Four input files]\n  B --> C[Checks and report]", "A[Luật và hạt giống] --> B[Bốn tệp đầu vào]\n  B --> C[Kiểm tra và báo cáo]"),
    h("Preparing the environment", "Chuẩn bị môi trường"),
    p("A virtual environment keeps one project’s packages together. If a colleague changes the plotting library in another project, you want to be able to reopen this one with the same tools. The following setup is for a machine with uv already available and access to a package source. Read only, not run here.", "Môi trường ảo gom các gói của một dự án vào cùng chỗ. Nếu đồng nghiệp đổi thư viện vẽ ở dự án khác, bạn vẫn muốn mở lại dự án này với bộ công cụ cũ. Phần thiết lập bên dưới dành cho máy đã có uv và truy cập được nguồn gói, đọc hiểu, chưa chạy."),
    mau("bash", "uv init --bare"),
    mau("bash", "uv add --python 3.13 pandas polars duckdb pyarrow numpy scipy statsmodels seaborn matplotlib pymc arviz plotly"),
    mau("bash", "uv add --dev jupyterlab ipykernel"),
    mau("bash", "uv run jupyter lab"),
    p("The first line creates a minimal project in the current folder. The next two request Python 3.13 and the analysis tools, then add the notebook tools for development. Keep the project description and lock file together so another person can ask uv to recreate the resolved environment with <code>uv sync</code>.", "Dòng đầu tạo dự án tối giản ngay trong thư mục hiện tại. Hai dòng sau yêu cầu Python 3.13 cùng các công cụ phân tích rồi thêm bộ công cụ notebook để phát triển. Bạn giữ bản mô tả dự án và tệp khoá cạnh nhau để người khác dùng <code>uv sync</code> nhờ uv dựng lại đúng bộ gói đã chọn."),
    p("The last line opens JupyterLab. If you prefer VS Code, open the project folder, create a notebook with the Python and Jupyter extensions available, and select the project’s Python kernel. A kernel is the process that remembers your variables between cells, so selecting the right one matters even when the editor displays the right folder.", "Dòng cuối mở JupyterLab. Nếu dùng VS Code, bạn mở thư mục dự án, tạo notebook khi đã có tiện ích Python và Jupyter rồi chọn kernel Python của dự án. Kernel là tiến trình nhớ biến giữa các ô, nên dù trình soạn thảo đã mở đúng thư mục bạn vẫn cần chọn đúng kernel."),
    h("What goes in each file?", "Mỗi tệp chứa chuyện gì?"),
    p("Suppose a manager wants to know whether a redesigned screen brings people back. In a simulation you can decide what the screen really does before you observe a single booking. You can then compare your estimate with that known effect and investigate any gap.", "Giả sử quản lý muốn biết màn hình mới có kéo người dùng trở lại không. Trong mô phỏng, bạn quyết định trước màn hình thực sự làm được gì rồi mới quan sát từng lượt đặt. Sau đó bạn so ước lượng với tác động đã biết và tìm nguyên nhân nếu thấy chênh lệch."),
    bang([["File", "Tệp"], ["One row", "Một dòng"], ["Question", "Câu hỏi"]], ["experiment.csv", ["One assigned user", "Một người được chia nhóm"], ["Who booked again?", "Ai đặt lại?"]], ["training.csv", ["One user in an observational study", "Một người trong nghiên cứu quan sát"], ["Who chose training?", "Ai tự chọn học?"]], ["daily.csv", ["One calendar day", "Một ngày lịch"], ["When did demand change?", "Lúc nào nhu cầu đổi?"]], ["ratings.csv", ["One rating", "Một lượt chấm"], ["How much evidence does each room have?", "Mỗi phòng có bao nhiêu lượt đánh giá?"]]),
    p("Save the entire block below as <code>make_data.py</code> and run it from the empty directory with <code>uv run python make_data.py</code> or with Python in your existing environment. It uses the standard library alone. The four files are overwritten on each run, so keep your own experiments under different names.", "Bạn lưu nguyên khối dưới đây thành <code>make_data.py</code> rồi chạy trong thư mục trống bằng <code>uv run python make_data.py</code> hoặc Python trong môi trường sẵn có. Script chỉ dùng thư viện chuẩn. Mỗi lần chạy sẽ ghi đè bốn tệp, nên bạn đặt tên khác cho các thử nghiệm riêng."),
    chay(`"""Dữ liệu thống kê của LabFlow: bốn tệp, chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, math, random
from datetime import date, timedelta

r = random.Random(2028)
pick = lambda n: int(r.random() * n)                          # chỉ dùng random() để mọi bản Python cho cùng kết quả
gauss = lambda m, s: m + s * math.sqrt(-2 * math.log(1 - r.random())) * math.cos(2 * math.pi * r.random())
yes = lambda p: 1 if r.random() < p else 0
logistic = lambda z: 1 / (1 + math.exp(-z))

def save(name, head, rows):
    with open(name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(rows)
    print(f"{name:15} {len(rows):>5} rows")

# 1. Thí nghiệm: chia ngẫu nhiên người dùng nhận giao diện đặt phòng mới
rows = []
for u in range(1, 6001):
    new = yes(.5)
    before = max(0, round(gauss(8, 3), 1))                    # số giờ dùng phòng trong tháng trước
    after = max(0, round(before * .8 + 1.6 + .35 * new + gauss(0, 1.8), 1))
    rows.append((u, "new" if new else "old", "mobile" if yes(.4) else "desktop", before, after, yes(.20 + .03 * new)))
save("experiment.csv", ["user_id", "variant", "device", "hours_before", "hours_after", "booked_again"], rows)

# 2. Quan sát: buổi hướng dẫn an toàn do người dùng TỰ đăng ký, người nhiều kinh nghiệm hay đăng ký hơn
rows = []
for u in range(1, 3001):
    exp = pick(6)                                             # số học kỳ đã dùng phòng thí nghiệm
    risky = yes(.3)                                           # làm thí nghiệm rủi ro cao
    trained = yes(logistic(-1.6 + .5 * exp + .6 * risky))
    errors = max(0, round(gauss(9 - 1.1 * exp + 2.5 * risky - 1.0 * trained, 1.5), 1))
    rows.append((u, exp, risky, trained, errors))
save("training.csv", ["user_id", "semesters", "risky_work", "trained", "error_score"], rows)

# 3. Chuỗi thời gian: lượt đặt mỗi ngày, có xu hướng, mùa vụ theo tuần, một đợt nghỉ và hai ngày bất thường
rows, day0 = [], date(2025, 9, 1)
week = [12, 14, 13, 12, 8, -22, -30]
for i in range(480):
    d = day0 + timedelta(days=i)
    v = 60 + .06 * i + week[d.weekday()] + gauss(0, 4)
    if date(2026, 2, 14) <= d <= date(2026, 2, 22): v *= .15
    if d in (date(2026, 5, 20), date(2026, 10, 7)): v += 45
    rows.append((d, max(0, round(v))))
save("daily.csv", ["day", "bookings"], rows)

# 4. Đánh giá: 24 phòng, có phòng chỉ vài lượt chấm
rows = []
for lab in range(1, 25):
    true = gauss(3.9, .35)
    for _ in range([3, 5, 8, 15, 40, 90][pick(6)]):
        rows.append((lab, min(5, max(1, round(gauss(true, .9))))))
save("ratings.csv", ["lab_id", "stars"], rows)`,
      `experiment.csv   6000 rows
training.csv     3000 rows
daily.csv         480 rows
ratings.csv       715 rows`, "python"),
    p("The imports supply file writing, arithmetic, a random number stream and calendar dates. The seed 2028 gives the stream a fixed starting point, like rewinding a recording. The helpers pick an integer, add bell-shaped noise, turn a probability into a yes or no, and convert a score into a probability between zero and one.", "Các lệnh nhập cung cấp cách ghi tệp, tính toán, tạo dãy số ngẫu nhiên và xử lý ngày lịch. Hạt giống (seed) 2028 đặt điểm xuất phát cố định cho dãy, giống như tua lại bản ghi. Các hàm nhỏ lần lượt chọn số nguyên, thêm nhiễu hình chuông, đổi xác suất thành có hoặc không và đổi điểm thành xác suất từ 0 đến 1."),
    p("The save function writes the header before the rows and prints the count without the header. In the first loop a fair draw chooses the screen, then the previous month’s hours help determine the next month’s hours. The new screen adds 0.35 hours before rounding and clipping at zero, and increases the chance of another booking from 20% to 23%.", "Hàm save ghi tiêu đề trước các dòng dữ liệu rồi in số dòng không tính tiêu đề. Vòng đầu tung đồng xu chọn màn hình, sau đó dùng số giờ tháng trước để góp phần xác định số giờ tháng sau. Màn hình mới cộng 0,35 giờ trước khi làm tròn và chặn dưới ở 0, đồng thời tăng khả năng đặt lại từ 20% lên 23%."),
    p("In the training loop, experience and risky work influence both the choice to attend and the error score. The course subtracts one point before rounding and clipping, yet the raw difference can be much larger because the people who enroll already differ. User numbers start over here, so treat the two files as separate populations.", "Ở vòng hướng dẫn, kinh nghiệm và công việc rủi ro ảnh hưởng cả quyết định tham gia lẫn điểm lỗi. Buổi học trừ một điểm trước khi làm tròn và chặn dưới, nhưng chênh lệch thô có thể lớn hơn nhiều vì người đăng ký vốn đã khác. Mã người dùng bắt đầu lại từ đầu nên bạn coi hai tệp là hai nhóm dân số riêng."),
    p("The daily loop adds a trend and a weekday pattern, scales down the holiday period and gives two dates an extra 45 bookings. The final loop draws a typical rating for each room and then generates a variable number of individual scores. A room with three reviews can look outstanding simply because three people happened to like it.", "Vòng theo ngày cộng xu hướng và nhịp theo thứ, giảm số lượt dịp nghỉ rồi cộng thêm 45 lượt cho hai ngày. Vòng cuối rút mức đánh giá điển hình của từng phòng rồi sinh số lượt chấm khác nhau. Một phòng có ba lượt đánh giá có thể trông xuất sắc chỉ vì tình cờ cả ba người đều thích."),
    h("Which tool earns its place?", "Mỗi công cụ giúp việc gì?"),
    p("For a first look at a small table, pandas lets you check the numbers interactively. When the files grow, Polars can plan a sequence of operations before reading the data, and DuckDB lets you ask a SQL question directly of a CSV or a column-oriented Parquet file. You’ll compare these approaches on the same records so you can spot a change in meaning.", "Để xem nhanh bảng nhỏ, pandas cho bạn kiểm số ngay khi đang thao tác. Khi tệp lớn lên, Polars có thể lên kế hoạch xử lý trước khi đọc, còn DuckDB cho phép hỏi bằng SQL trực tiếp trên CSV hay tệp Parquet lưu theo cột. Bạn sẽ so các cách này trên cùng bản ghi để nhận ra lúc ý nghĩa thay đổi."),
    p("Seaborn helps you see the shape of the data. SciPy supplies statistical tests, statsmodels helps explain how a result varies with several inputs, and PyMC lets you express what you know before seeing the data and update it afterwards. You’ll meet each tool when a question calls for it.", "Seaborn giúp bạn nhìn hình dáng dữ liệu. SciPy cung cấp các phép kiểm định, statsmodels giúp giải thích kết quả thay đổi ra sao theo nhiều yếu tố, còn PyMC cho phép diễn đạt hiểu biết trước khi nhìn dữ liệu rồi cập nhật sau đó. Bạn sẽ gặp từng công cụ khi câu hỏi cần tới nó."),
    p("Quarto can turn an analysis document into a report with code and results together. For now, read about that workflow only, since Quarto and Jupyter were unavailable for this run. The Python examples work as standalone scripts, so you can still check the evidence.", "Quarto có thể biến tài liệu phân tích thành báo cáo có cả mã và kết quả. Phần quy trình này chỉ đọc hiểu, chưa chạy vì lần thử này thiếu Quarto và Jupyter. Các ví dụ Python chạy độc lập dưới dạng script nên bạn vẫn kiểm được bằng chứng."),
    loi("Someone fixes a number in the CSV because it looks implausible. Next time the generator runs, the edit vanishes and the report changes. Put the correction in a separate step with a reason you can inspect.", "Có người sửa số trong CSV vì thấy khó tin. Lần sau chạy bộ sinh thì phần sửa biến mất, báo cáo lại đổi. Bạn đưa thao tác sửa vào bước riêng có lý do để xem lại."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Generate the files twice and compare the counts. Check whether the 6,000 people all saw the new screen.", "Sinh tệp hai lần và so số dòng. Kiểm xem cả 6.000 người có đều thấy màn hình mới không."],
    ["Use SQL to count users and bookings by screen. Compare the result with a pandas calculation from Parquet.", "Dùng SQL đếm người và lượt đặt lại theo màn hình. So với phép tính bằng pandas từ Parquet."],
  ],
  giai: [
    chay(`import duckdb
import pandas as pd

df = pd.read_csv("experiment.csv")
df.to_parquet("experiment.parquet", index=False)
for path in ["experiment.csv", "experiment.parquet"]:
    result = duckdb.sql(f"""
        SELECT variant, count(*) AS users, sum(booked_again) AS returned
        FROM '{path}' GROUP BY variant ORDER BY variant
    """).fetchall()
    print(path, result)
check = pd.read_parquet("experiment.parquet")
print(check.groupby("variant").booked_again.mean().round(4).to_dict())`,
      `experiment.csv [('new', 3039, 714), ('old', 2961, 607)]
experiment.parquet [('new', 3039, 714), ('old', 2961, 607)]
{'new': 0.2349, 'old': 0.205}`, "python"),
    p("The first two operations make a second representation of the same table without a row index. The loop changes only the file name, counts rows and adds the zeroes and ones, then sorts the two groups. The final calculation divides each group’s returning users by its own size, so you can check the fractions by hand.", "Hai thao tác đầu tạo bản thứ hai của cùng bảng, bỏ chỉ số dòng. Vòng lặp chỉ đổi tên tệp, đếm dòng và cộng các số 0 và 1 rồi sắp hai nhóm. Phép tính cuối chia số người quay lại của từng nhóm cho chính số người trong nhóm đó nên bạn có thể kiểm tỷ lệ bằng tay."),
  ],
  tuKiem: [
    [["Why can a fair split give unequal counts?", "Chia công bằng sao số người khác nhau?"], ["Each user gets an independent draw. Fairness describes the chance at each draw, so the totals can differ.", "Mỗi người được rút độc lập. Công bằng nói về cơ hội ở mỗi lượt nên tổng hai nhóm có thể khác nhau."]],
    [["Can you join the two user files on user_id?", "Ghép hai tệp người dùng theo user_id được không?"], ["The numbers restart in the second simulation. Equal numbers alone give no evidence of a shared identity.", "Bộ mô phỏng thứ hai đánh số lại từ đầu. Hai mã trùng nhau chưa cho thấy cùng một người."]],
    [["Why keep the seed?", "Vì sao giữ hạt giống?"], ["It lets you replay the draws in the same order. Changing the generator can still change the output.", "Bạn phát lại được các lượt rút theo đúng thứ tự. Đổi bộ sinh vẫn có thể làm kết quả đổi."]],
    [["What does a daily row count?", "Một dòng theo ngày đếm gì?"], ["It counts bookings on that date. A person can make several bookings, so you cannot recover distinct users from it.", "Nó đếm lượt đặt trong ngày. Một người có thể đặt nhiều lần nên bạn không suy ra được số người riêng biệt."]],
  ],
  phongVan: [
    [["How do you debug a report that changes on another machine?", "Bạn dò báo cáo đổi số trên máy khác thế nào?"], ["“I’d compare the input files first, then check the interpreter and package versions. I’d restart the kernel and run everything in order to see where the first difference appears.”", "“Em so tệp đầu vào trước rồi kiểm trình thông dịch và phiên bản gói. Em khởi động lại kernel, chạy theo thứ tự để xem chỗ nào bắt đầu khác.”"]],
    [["Why simulate a booking experiment?", "Vì sao mô phỏng thí nghiệm đặt phòng?"], ["“I can set the effect in advance and then hide it from my analysis. If the estimate looks strange, I have a known answer to investigate against.”", "“Em đặt trước tác động rồi giấu nó khỏi phần phân tích. Nếu ước lượng trông lạ, em có một đáp án đã biết để đối chiếu khi tìm nguyên nhân.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-0-2-neu-da-hoc-pandas", "0.2 — If you already know pandas from Python Ch10 or ML Ch4: the five habits this course adds", "0.2 — Nếu đã biết pandas từ Python Chương 10 hoặc ML Chương 4: năm thói quen khoá này thêm"),
  lien: [
    link("python", "py-10-2-pandas-doc-du-lieu", "10.2 — Loading and exploring data with pandas", "10.2 — Đọc và khám phá dữ liệu với pandas"),
    link("machine-learning", "ml-4-4-groupby-merge", "4.4 — GroupBy and merging datasets", "4.4 — GroupBy và ghép nhiều tập dữ liệu"),
  ],
});
