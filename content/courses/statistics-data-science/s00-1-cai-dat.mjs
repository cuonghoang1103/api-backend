import { bai, hinh, p, h, loi, bang, chay, mau, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The booking team sends you a notebook that says 6,000 people saw a new screen. When you run it on your laptop the number changes, and nobody can tell you which file the author used. Today you’ll build a small lab where you can trace a number all the way back to the rules that generated it.", "Đội đặt phòng gửi bạn một notebook ghi 6.000 người đã thấy màn hình mới. Bạn chạy trên máy mình thì con số đổi, hỏi tác giả đã dùng tệp nào cũng chẳng ai nhớ. Hôm nay bạn sẽ dựng một phòng lab nhỏ để lần ngược từ con số về tận luật sinh ra nó."],
  noiDung: [
    h("A place to start over", "Một nơi để chạy lại từ đầu"),
    p("Open a colleague’s notebook and you might find a first cell that reads 6,000 rows and a last cell that reports 3,039 people. Perhaps the author tried filtering for the new screen and deleted the cell afterwards, leaving the filtered table in memory. A fresh run tells you whether the notebook itself explains the result.", "Mở sổ tay phân tích (notebook) của đồng nghiệp, bạn thấy ô đầu đọc 6.000 dòng, ô cuối lại báo 3.039 người. Có khi người viết đã thử lọc nhóm dùng màn hình mới rồi xoá ô lọc, nhưng Python vẫn nhớ bảng đã lọc. Muốn biết con số đến từ đâu, ta cần chạy lại từ đầu với bộ nhớ trống."),
    p("Use an empty directory called <code>labflow</code> for this course. You’ll keep a script that builds the input files there, alongside separate scripts for each analysis. That way you can start a fresh Python process and see whether you still get the same answer when yesterday’s variables are gone.", "Bạn dành một thư mục trống tên <code>labflow</code> cho khoá này. Trong đó có một script tạo các tệp đầu vào và các script riêng cho từng phép phân tích. Nhờ vậy bạn mở được tiến trình Python mới để xem khi các biến hôm qua biến mất thì kết quả còn giống không."),
    soDo("A[Rules and seed] --> B[Four input files]\n  B --> C[Checks and report]", "A[Luật và hạt giống] --> B[Bốn tệp đầu vào]\n  B --> C[Kiểm tra và báo cáo]"),
    h("Preparing the environment", "Chuẩn bị môi trường"),
    p("A virtual environment keeps one project’s packages together. If a colleague changes the plotting library in another project, you want to be able to reopen this one with the same tools. The following setup is for a machine with uv already available and access to a package source. Read only, not run here.", "Môi trường ảo gom các gói của một dự án vào cùng chỗ. Nếu đồng nghiệp đổi thư viện vẽ ở dự án khác, bạn vẫn muốn mở lại dự án này với bộ công cụ cũ. Phần thiết lập bên dưới dành cho máy đã có uv và truy cập được nguồn gói, đọc hiểu, chưa chạy."),
    mau("bash", "uv init --bare --python 3.13 --pin-python"),
    mau("bash", "uv add pandas polars duckdb pyarrow numpy scipy statsmodels seaborn matplotlib pymc arviz plotly scikit-learn \"dowhy>=0.14\" streamlit"),
    mau("bash", "uv add --dev jupyterlab ipykernel"),
    mau("bash", "uv run jupyter lab"),
    mau("python", "import sys; print(sys.executable)"),
    p("The first command creates a minimal project and pins Python 3.13. Leaving the initial choice to a machine running 3.15 can create a conflict later, and DoWhy 0.14 in lesson 9.5 requires Python below 3.14. The second command adds the analysis libraries and the third adds JupyterLab and the Python notebook kernel. Keep the version pin, project description and lock file together so a colleague can recreate the environment with <code>uv sync</code>.", "Dòng đầu tạo dự án tối giản và ghim Python 3.13. Nếu để máy tự chọn 3.15 rồi mới đòi 3.13, hai yêu cầu có thể xung đột, trong khi DoWhy 0.14 ở bài 9.5 cần Python dưới 3.14. Dòng thứ hai thêm bộ công cụ phân tích, dòng thứ ba thêm JupyterLab và bộ chạy mã Python cho notebook. Khi chuyển máy, giữ cả tệp ghim phiên bản, mô tả dự án và tệp khoá để <code>uv sync</code> dựng lại môi trường."),
    p("The last shell command opens JupyterLab. In VS Code, open the project folder, use the Python and Jupyter extensions to create a notebook and choose the kernel that will remember your variables between cells. Run the short Python line above as your first cell. If the executable lies outside the project’s <code>.venv</code>, switch kernels before investigating a missing pandas import.", "Lệnh cuối mở JupyterLab. Nếu thích VS Code, bạn mở thư mục dự án, dùng hai tiện ích Python và Jupyter để tạo notebook rồi chọn kernel, tức tiến trình Python giữ biến giữa các ô. Dòng Python ngay dưới các lệnh cài là ô nên chạy đầu tiên. Nếu đường dẫn in ra nằm ngoài <code>.venv</code> của dự án, hãy đổi kernel trước khi tìm nguyên nhân vì sao máy báo thiếu pandas."),
    h("What goes in each file?", "Mỗi tệp chứa chuyện gì?"),
    p("Suppose a hundred people see each screen. The generator leads us to expect twenty repeat bookings in one group and twenty-three in the other. Try tossing a coin ten times and see whether you always get exactly five heads. LabFlow’s counts vary in much the same way, so later we’ll ask whether the observed gap is larger than the variation we would ordinarily expect.", "Chẳng hạn, nếu có 100 người dùng màn hình cũ và 100 người dùng màn hình mới, luật sinh dữ liệu cho ta kỳ vọng 20 và 23 người đặt lại. Nhưng bạn thử tung đồng xu mười lần xem có lần nào cũng được đúng năm mặt ngửa không. Với LabFlow cũng vậy, số đếm thực tế sẽ dao động, nên đến lúc kiểm kết quả ta sẽ hỏi chênh lệch quan sát được có lớn hơn mức dao động thường gặp hay không."),
    p("Suppose a manager wants to know whether a redesigned screen brings people back. In a simulation you can decide what the screen really does before you observe a single booking. You can then compare your estimate with that known effect and investigate any gap.", "Giả sử quản lý muốn biết màn hình mới có kéo người dùng trở lại không. Trong mô phỏng, bạn quyết định trước màn hình thực sự làm được gì rồi mới quan sát từng lượt đặt. Sau đó bạn so ước lượng với tác động đã biết và tìm nguyên nhân nếu thấy chênh lệch."),
    bang([["File", "Tệp"], ["One row", "Một dòng"], ["Question", "Câu hỏi"]], ["experiment.csv", ["One assigned user", "Một người được chia nhóm"], ["Who booked again?", "Ai đặt lại?"]], ["training.csv", ["One user in an observational study", "Một người trong nghiên cứu quan sát"], ["Who chose training?", "Ai tự chọn học?"]], ["daily.csv", ["One calendar day", "Một ngày lịch"], ["When did demand change?", "Lúc nào nhu cầu đổi?"]], ["ratings.csv", ["One rating", "Một lượt chấm"], ["How much evidence does each room have?", "Mỗi phòng có bao nhiêu lượt đánh giá?"]]),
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
    p("How can your laptop reproduce the same 3,039 assignments to the new screen? After importing tools for CSV files, arithmetic, random draws and dates, the script sets seed 2028 to replay the same sequence. If two screen draws were 0.2 and 0.8, only the first person would get the new version because <code>yes</code> compares each draw with 0.5. The other helpers pick an integer, generate variation around a typical value and turn a score into a probability between zero and one. Find each draw relative to the dashed line.", "Vì sao máy bạn cũng sinh đúng 3.039 người dùng màn hình mới? Sau khi nhập công cụ ghi CSV, tính toán, rút số và xử lý ngày, script đặt hạt giống (seed) 2028 để mỗi lần đều bắt đầu cùng một dãy số. Chẳng hạn nếu hai lượt rút chọn màn hình là 0,2 và 0,8 thì chỉ người đầu vào nhóm mới vì <code>yes</code> so từng số với 0,5. Bên cạnh đó, <code>pick</code> chọn số nguyên, <code>gauss</code> tạo dao động quanh mức điển hình và <code>logistic</code> chuyển điểm thành xác suất từ 0 đến 1. Tìm hai lượt rút ở hai phía nét đứt."),
    hinh({ x: [0, 1], y: [0, 1], cao: 170, truc: ["Draw", "Số rút", "", ""], ve: [
      { vung: [[0, 0], [0.5, 0], [0.5, 1], [0, 1]], mau: "xanh" },
      { doan: [[0.5, 0], [0.5, 1]], mau: "xam", net: "dut" },
      { diem: [[0.2, 0.45]], chu: ["0.2", "0,2"], mau: "xanh" },
      { diem: [[0.8, 0.45]], chu: ["0.8", "0,8"], mau: "cam" },
      { tai: [0.25, 0.8], chu: ["New", "Mới"], mau: "den" },
      { tai: [0.75, 0.8], chu: ["Old", "Cũ"], mau: "den" }
    ] },
      "Illustration of the screen assignment rule.", "Minh hoạ luật chia màn hình."),
    p("Which draw falls below half?", "Lượt nào nhỏ hơn một nửa?"),
    p("The save function writes the header before the rows and prints the count without the header. In the first loop a fair draw chooses the screen, then the previous month’s hours help determine the next month’s hours. The new screen adds 0.35 hours before rounding and clipping at zero, and increases the chance of another booking from 20% to 23%.", "Hàm save ghi tiêu đề trước các dòng dữ liệu rồi in số dòng không tính tiêu đề. Vòng đầu tung đồng xu chọn màn hình, sau đó dùng số giờ tháng trước để góp phần xác định số giờ tháng sau. Màn hình mới cộng 0,35 giờ trước khi làm tròn và chặn dưới ở 0, đồng thời tăng khả năng đặt lại từ 20% lên 23%."),
    p("In the training file, users opt in, and both experience and risky work affect who joins. Those same factors influence errors, so the observed gap can exceed the one-point reduction applied before rounding and clipping at zero. The numbering starts again at one because these are separate populations. Joining on the identifier would pair unrelated people.", "Sang tệp hướng dẫn, kinh nghiệm và công việc rủi ro ảnh hưởng cả quyết định đăng ký lẫn điểm lỗi. Thành ra buổi học chỉ trừ một điểm trước khi làm tròn và chặn dưới ở 0 mà chênh lệch giữa hai nhóm vẫn có thể lớn hơn nhiều. Mã người dùng lại bắt đầu từ 1, vì vậy hai tệp mô tả hai tổng thể riêng và ghép theo mã sẽ vô tình nối những người khác nhau."),
    p("The daily loop adds a trend and a weekday pattern, scales down the holiday period and gives two dates an extra 45 bookings. The final loop draws a typical rating for each room and then generates a variable number of individual scores. A room with three reviews can look outstanding simply because three people happened to like it.", "Vòng theo ngày cộng xu hướng và nhịp theo thứ, giảm số lượt dịp nghỉ rồi cộng thêm 45 lượt cho hai ngày. Vòng cuối rút mức đánh giá điển hình của từng phòng rồi sinh số lượt chấm khác nhau. Một phòng có ba lượt đánh giá có thể trông xuất sắc chỉ vì tình cờ cả ba người đều thích."),
    h("Which tool earns its place?", "Mỗi công cụ giúp việc gì?"),
    p("For a first look at a small table, pandas lets you check the numbers interactively. When the files grow, Polars can plan a sequence of operations before reading the data, and DuckDB lets you ask a SQL question directly of a CSV or a column-oriented Parquet file. You’ll compare these approaches on the same records so you can spot a change in meaning.", "Để xem nhanh bảng nhỏ, pandas cho bạn kiểm số ngay khi đang thao tác. Khi tệp lớn lên, Polars có thể lên kế hoạch xử lý trước khi đọc, còn DuckDB cho phép hỏi bằng SQL trực tiếp trên CSV hay tệp Parquet lưu theo cột. Bạn sẽ so các cách này trên cùng bản ghi để nhận ra lúc ý nghĩa thay đổi."),
    p("Seaborn helps you see the shape of the data. SciPy supplies statistical tests, statsmodels helps explain how a result varies with several inputs, and PyMC lets you express what you know before seeing the data and update it afterwards. You’ll meet each tool when a question calls for it.", "Seaborn giúp bạn nhìn hình dáng dữ liệu. SciPy cung cấp các phép kiểm định, statsmodels giúp giải thích kết quả thay đổi ra sao theo nhiều yếu tố, còn PyMC cho phép diễn đạt hiểu biết trước khi nhìn dữ liệu rồi cập nhật sau đó. Bạn sẽ gặp từng công cụ khi câu hỏi cần tới nó."),
    p("In Chapter 11 you’ll send a report that lets a colleague trace each figure to the code that produced it. Install Quarto separately from quarto.org because it is a standalone program. Once you have written <code>report.qmd</code>, run <code>uv run quarto render report.qmd</code> to put the project’s Python on the search path. The uv, Jupyter and Quarto instructions are for reading only and were not run in the course lab.", "Đến Chương 11, bạn sẽ muốn gửi báo cáo có cả mã và kết quả để người nhận biết từng con số từ đâu ra. Quarto là chương trình riêng, cài từ quarto.org chứ không có trong danh sách gói Python bên trên. Với tệp <code>report.qmd</code> đã soạn, lệnh <code>uv run quarto render report.qmd</code> đặt Python của dự án trên đường dẫn tìm chương trình. Phần uv, Jupyter và Quarto chỉ đọc hiểu, chưa chạy trong lab của khoá."),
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
    p("The first two operations make a second representation of the same table without a row index. The loop changes only the file name, counts rows and adds the zeroes and ones, then sorts the two groups. The final calculation divides each group’s returning users by its own size, so you can check the fractions by hand. Compare the two group sizes.", "Hai thao tác đầu tạo bản thứ hai của cùng bảng, bỏ chỉ số dòng. Vòng lặp chỉ đổi tên tệp, đếm dòng và cộng các số 0 và 1 rồi sắp hai nhóm. Phép tính cuối chia số người quay lại của từng nhóm cho chính số người trong nhóm đó nên bạn có thể kiểm tỷ lệ bằng tay. So số người hai nhóm."),
    hinh({ x: [0, 2], y: [0, 3889.92], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Assigned users", "Số người được chia nhóm"], ve: [
      { cot: [[0.5, 2961]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 3234.51], chu: "2961", mau: "den" },
      { tai: [0.5, 3677.19], chu: ["Old", "Cũ"], mau: "den" },
      { cot: [[1.5, 3039]], be: 0.56, mau: "cam" },
      { tai: [1.5, 3312.51], chu: "3039", mau: "den" },
      { tai: [1.5, 3677.19], chu: ["New", "Mới"], mau: "den" }
    ] },
      "The 6,000 users split between screens.", "6.000 người chia giữa hai màn hình."),
    p("How many actually saw the new screen?", "Bao nhiêu người thực sự thấy màn hình mới?"),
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
