import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A manager sees a spike on the LabFlow chart and asks for the exact date, the number of bookings and the surrounding week. You could prepare a separate slide for every peak, or give the manager a chart that answers those follow-up questions directly. You’ll build that chart and decide what information should remain visible without interaction.", "Quản lý thấy đỉnh trên biểu đồ LabFlow rồi hỏi ngày chính xác, số lượt và tuần xung quanh. Bạn có thể làm slide riêng cho từng đỉnh hoặc đưa biểu đồ trả lời trực tiếp các câu hỏi tiếp theo. Bạn sẽ dựng hình ấy rồi quyết định thông tin nào cần hiện ngay cả khi không tương tác."],
  noiDung: [
    h("What will the reader do after the first glance?", "Người đọc làm gì sau cái nhìn đầu?"),
    p("Imagine a printed calendar with every booking total written in a tiny square. It gives you all the dates at once, but finding the week around a single peak takes effort. A movable magnifying glass would let you examine that week without filling the whole page with detail.", "Bạn hình dung lịch in có số lượt trong mỗi ô nhỏ. Nó cho mọi ngày cùng lúc nhưng tìm tuần quanh một đỉnh mất công. Kính lúp di động cho phép xem tuần ấy mà không lấp đầy trang bằng chi tiết."),
    p("An interactive chart gives the reader a way to change the view or request detail. A hover label appears when the pointer rests on a mark, and a range selector changes the visible time window. Both are useful when different readers need different details from the same observations.", "Biểu đồ tương tác cho người đọc cách đổi góc nhìn hoặc yêu cầu chi tiết. Nhãn khi rê chuột (hover) hiện khi con trỏ dừng trên dấu, bộ chọn khoảng đổi cửa sổ thời gian nhìn thấy. Cả hai hữu ích khi người đọc cần chi tiết khác nhau từ cùng quan sát."),
    soDo("A[See the whole period] --> B[Inspect a date and its neighbors]\n  B --> C[Return to the full view]", "A[Xem toàn kỳ] --> B[Kiểm ngày và ngày lân cận]\n  B --> C[Trở về toàn cảnh]"),
    p("If the only question is whether average weekday demand exceeds weekend demand, a labeled pair of bars can answer it immediately. Requiring a click to reveal that conclusion makes the reader work for information you already know they need. Save interaction for a genuine choice.", "Nếu câu duy nhất là nhu cầu ngày thường trung bình có vượt cuối tuần không, cặp thanh có nhãn trả lời ngay. Buộc bấm mới lộ kết luận khiến người đọc phải tìm thông tin bạn đã biết họ cần. Bạn dành tương tác cho lựa chọn thực sự."),
    h("Build a calendar that can answer a question", "Dựng lịch trả lời được câu hỏi"),
    p("The file from lesson 0.1 contains a day with 143 bookings. If the next three days also exceeded a hundred, the shift lead might reconsider staffing for the whole week. If demand fell back the next morning, she would investigate a special event. The chart opens with all 480 days and lets readers narrow the view around any peak.", "Bạn mở tệp daily ở bài 0.1, thấy một ngày có 143 lượt đặt. Nếu ba ngày tiếp theo vẫn trên 100 lượt, trưởng ca có thể muốn xem lại lịch nhân sự cả tuần. Nếu số lượt trở về mức cũ ngay ngày hôm sau, chị sẽ hỏi hôm ấy có sự kiện gì đặc biệt. Bởi vậy hình mở ra với cả 480 ngày, nhưng người đọc vẫn thu hẹp được khoảng xem quanh từng đỉnh."),
    p("Take the daily file from lesson 0.1 and imagine that a colleague points to the highest mark. You need to know whether it is an isolated spike or part of a sustained rise. Show the full series initially, then let the reader inspect a month or a week without changing the underlying data.", "Bạn dùng tệp daily ở bài 0.1 rồi hình dung đồng nghiệp chỉ dấu cao nhất. Bạn cần biết đó là đỉnh riêng lẻ hay một phần đợt tăng kéo dài. Hiện toàn chuỗi ban đầu rồi cho người đọc xem tháng hoặc tuần mà không đổi dữ liệu nền."),
    p("Plotly Express reads the table and uses column names to place dates and counts. A trace groups marks that update together, here a line connecting 480 days. Both examples ran with Plotly 5.24.1. If your environment installs version 7, rerun both and consult the changelog because that version remains untested here.", "Plotly Express nhận bảng rồi dùng tên cột để biết phải đặt ngày và lượt ở đâu. Một chuỗi vẽ (trace) gom các dấu được cập nhật cùng nhau, ở đây là đường nối 480 ngày. Hai ví dụ đã chạy với Plotly 5.24.1, còn nếu môi trường của bạn cài bản 7 thì cần chạy lại cả hai và xem nhật ký thay đổi vì chưa kiểm được trên bản ấy."),
    chay(`import pandas as pd
import plotly.express as px

d = pd.read_csv("daily.csv", parse_dates=["day"]).sort_values("day")
d["weekday"] = d.day.dt.day_name()
fig = px.line(d, x="day", y="bookings", hover_data=["weekday"],
              title="Daily bookings fluctuate through the week")
fig.update_xaxes(rangeslider_visible=True, rangeselector=dict(buttons=[
    dict(count=7, label="7 days", step="day", stepmode="backward"),
    dict(count=1, label="1 month", step="month", stepmode="backward"),
    dict(step="all", label="All")
]))
fig.write_html("calendar.html", include_plotlyjs=True)
peak = d.loc[d.bookings.idxmax()]
print(len(fig.data[0].x), peak.day.date(), peak.bookings)
print(d.loc[d.day.between(peak.day - pd.Timedelta(days=3),
                         peak.day + pd.Timedelta(days=3)), "bookings"].tolist())`,
      `480 2026-10-07 143
[53, 95, 98, 143, 94, 91, 65]`, "python"),
    p("The first lines sort dates and add a weekday name for the hover label. The line chart maps dates to horizontal position and bookings to height. The axis settings add a miniature overview and buttons that move backwards from the visible end or restore the full range.", "Dòng đầu sắp ngày rồi thêm tên thứ cho nhãn khi rê. Biểu đồ đường ánh xạ ngày vào vị trí ngang và lượt vào độ cao. Thiết lập trục thêm hình tổng quan nhỏ cùng nút lùi từ mốc cuối đang thấy hoặc khôi phục toàn khoảng."),
    p("The export embeds the plotting library so the recipient can open the HTML offline. Each file measured about 4.6 MB in the lab, making ten charts about 46 MB. When recipients have internet access, <code>include_plotlyjs=\"cdn\"</code> lets the browser fetch the library separately. After saving, the script counts dates, finds the peak and prints exactly seven surrounding observations because the button controls the axis span.", "Lệnh lưu đặt cả thư viện vẽ vào HTML để người nhận mở được khi không có mạng. Trên máy lab, mỗi tệp khoảng 4,6 MB, vậy gửi mười hình sẽ tốn khoảng 46 MB. Nếu người nhận có mạng, bạn có thể chọn <code>include_plotlyjs=\"cdn\"</code> để trình duyệt tải thư viện bên ngoài. Sau khi lưu, mã đếm số ngày, tìm đỉnh và in đúng bảy số quanh ngày ấy vì nút bảy ngày chỉ đổi khoảng trục."),
    p("The full series shows recurring weekend dips and a deep trough in February. To see whether the peak of 143 bookings on October 7 persisted, narrow the slider around that date and compare the next three counts of 94, 91 and 65. A screenshot of the zoomed view alone would lose the context supplied by the overview. Follow the line past the peak.", "Nhìn toàn kỳ, bạn thấy các đáy cuối tuần lặp lại và một đợt giảm sâu vào tháng Hai. Để xem đỉnh 143 lượt ngày 07/10 có kéo dài không, hãy thu hẹp thanh trượt quanh ngày đó rồi đọc ba số tiếp theo là 94, 91 và 65. Nếu chỉ gửi ảnh chụp vùng phóng to, người nhận sẽ mất bối cảnh mà thanh tổng quan đang cung cấp. Dò đường sau đỉnh."),
    hinh({ x: [3.5, 10.5], y: [30, 160], truc: ["October 2026", "Tháng 10/2026", "Bookings", "Lượt đặt"], ve: [
      { gay: [[4, 53], [5, 95], [6, 98], [7, 143], [8, 94], [9, 91], [10, 65]], mau: "xanh" },
      { diem: [[4, 53], [5, 95], [6, 98], [7, 143], [8, 94], [9, 91], [10, 65]], mau: "xanh" },
      { doan: [[4, 100], [10, 100]], mau: "xam", net: "dut" },
      { diem: [[7, 143]], chu: "143", mau: "cam" }
    ] },
      "Static zoom around 7 October.", "Ảnh tĩnh phóng quanh ngày 7 tháng 10."),
    p("When does demand drop below 100?", "Khi nào nhu cầu xuống dưới 100?"),
    h("What belongs on a dashboard?", "Nên đưa gì lên bảng điều khiển?"),
    p("A dashboard brings related views and controls together for a recurring decision. For the shift lead, the first question might be whether any day exceeded capacity. The next question is when it happened and whether the same weekday repeatedly has trouble.", "Bảng điều khiển (dashboard) gom góc nhìn và điều khiển liên quan cho quyết định lặp lại. Với trưởng ca, câu đầu có thể là có ngày nào vượt sức chứa không. Câu sau là lúc nào và cùng thứ có gặp vấn đề liên tục không."),
    p("Put the threshold and the number of exceedances near the chart. Show the date range and when the data were refreshed, and make it clear whether a filter changes every panel or only one. The linked Data Engineering lessons cover building dashboards with Metabase and Superset.", "Bạn đặt ngưỡng và số lần vượt cạnh biểu đồ. Hiện khoảng ngày và lúc dữ liệu được làm mới, nói rõ bộ lọc đổi mọi khung hay chỉ một. Bài Data Engineering liên kết hướng dẫn dựng dashboard với Metabase và Superset."),
    loi("A team hides the denominator inside a hover label because the dashboard looks cleaner. A reader on a touch screen or using a keyboard may miss it, and a screenshot loses it entirely. Put essential numbers in visible text and provide a table for detailed inspection.", "Đội giấu mẫu số trong nhãn khi rê vì bảng trông gọn hơn. Người dùng màn hình cảm ứng hay bàn phím có thể bỏ lỡ, ảnh chụp màn hình mất hẳn. Bạn đặt số thiết yếu vào chữ hiện sẵn và cung cấp bảng để kiểm chi tiết."),
    p("The weekday counts give the shift lead a useful follow-up question. Eleven of the twenty-three busy days fell on Wednesdays, but that does not mean that nearly half of all Wednesdays were busy. The first fraction uses all busy days as its denominator, while the second would need the number of Wednesdays in the full calendar.", "Số đếm theo thứ cho trưởng ca câu hỏi tiếp theo hữu ích. Mười một trong hai mươi ba ngày đông rơi vào thứ Tư nhưng không có nghĩa gần nửa mọi thứ Tư đều đông. Tỷ lệ đầu dùng mọi ngày đông làm mẫu số, tỷ lệ sau cần số thứ Tư trong lịch đầy đủ."),
    p("Before adding a weekday filter, decide which question the dashboard should answer. If the lead selects Wednesday, the title could state the number of busy Wednesdays out of all Wednesdays in view. A second panel could still show the overall count, provided its label makes the wider population clear.", "Trước khi thêm bộ lọc thứ, bạn quyết định dashboard cần trả lời câu nào. Nếu trưởng ca chọn thứ Tư, tiêu đề có thể nêu số thứ Tư đông trên mọi thứ Tư trong tầm nhìn. Khung thứ hai vẫn hiện số chung được miễn nhãn làm rõ tổng thể rộng hơn."),
    p("A zoom in the exported chart changes the view without recalculating the title. If the manager zooms to October, the headline still describes the entire file. Label the headline as a full-period summary and use a separate calculation if the team needs the count to update with each selection.", "Phóng to trong hình xuất đổi góc nhìn mà không tính lại tiêu đề. Nếu quản lý phóng vào tháng Mười, con số chính vẫn mô tả toàn tệp. Bạn gắn nhãn tóm tắt toàn kỳ rồi dùng phép tính riêng nếu đội cần số cập nhật theo lựa chọn."),
    p("Try handing the file to a colleague with a single task. Ask them to locate the busiest date and decide whether demand stayed above one hundred for the next three days. If the controls make that difficult, a short table of neighboring dates may solve the problem more effectively than another button.", "Bạn thử giao tệp cho đồng nghiệp với một việc. Nhờ họ tìm ngày đông nhất rồi quyết định nhu cầu có giữ trên một trăm trong ba ngày tiếp không. Nếu điều khiển khiến việc khó, bảng ngắn các ngày lân cận có thể giải quyết tốt hơn thêm nút."),
    p("The printed sequence already answers that question. Each of the three following counts is below one hundred, so the peak deserves investigation as an isolated event within that week.", "Dãy số in ra đã trả lời câu ấy. Ba số tiếp theo đều dưới một trăm nên đỉnh đáng điều tra như sự kiện riêng lẻ trong tuần đó."),
    p("You need no separate chart for every date. A zoomable line and a short table let the team inspect both the peak and the days that followed it.", "Với câu hỏi ấy, bạn không cần thêm một đồ thị mới cho từng ngày. Một đường có thể phóng to cùng bảng số liệu ngắn đã đủ để kiểm cả đỉnh lẫn những ngày sau đó."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Build an interactive view of days with more than one hundred bookings. Give readers the exact dates and weekday names, and show how many days qualified out of the full period.", "Dựng hình tương tác ngày vượt một trăm lượt. Cho người đọc ngày chính xác và tên thứ, hiện bao nhiêu ngày đạt điều kiện trong toàn kỳ."],
    ["Provide a plain table beside the interactive version. Verify that the chart and table contain the same dates.", "Cung cấp bảng thường cạnh bản tương tác. Kiểm biểu đồ và bảng chứa cùng ngày."],
  ],
  giai: [
    chay(`import pandas as pd
import plotly.express as px

d = pd.read_csv("daily.csv", parse_dates=["day"])
busy = d.loc[d.bookings > 100].copy()
busy["weekday"] = busy.day.dt.day_name()
fig = px.scatter(busy, x="day", y="bookings", hover_data=["weekday"],
                 title=f"{len(busy)} of {len(d)} days exceeded 100 bookings")
fig.add_hline(y=100, line_dash="dash")
fig.write_html("busy.html", include_plotlyjs=True)
busy.to_csv("busy.csv", index=False)
assert pd.to_datetime(fig.data[0].x).tolist() == busy.day.tolist()
print(len(busy), len(d), busy.bookings.min(), busy.bookings.max())
print(busy.groupby("weekday").size().to_dict())`,
      `23 480 101 143
{'Friday': 2, 'Monday': 3, 'Thursday': 2, 'Tuesday': 5, 'Wednesday': 11}`, "python"),
    p("The filter keeps only counts strictly above one hundred and the copy allows a new weekday column. Each point represents one qualifying date, while the dashed line shows the reference. The title supplies both counts even when the reader never touches the chart. Look for gaps between dots.", "Bộ lọc chỉ giữ số vượt hẳn một trăm, bản sao cho phép thêm cột thứ. Mỗi điểm đại diện một ngày đạt điều kiện, đường đứt hiện mốc. Tiêu đề cho cả hai số kể cả khi người đọc không chạm biểu đồ. Tìm khoảng trống giữa các chấm."),
    hinh({ x: [0, 480], y: [95, 150], truc: ["Day index", "Ngày thứ", "Bookings", "Lượt đặt"], ve: [
      { doan: [[0, 100], [480, 100]], mau: "xam", net: "dut" },
      { diem: [
        [262, 129], [395, 101], [402, 143], [407, 103], [409, 102], [411, 101],
        [416, 104], [429, 104], [430, 106], [438, 107], [442, 102], [443, 102],
        [444, 102], [450, 105], [451, 103], [463, 104], [465, 103], [467, 103],
        [471, 106], [472, 106], [473, 102], [478, 104], [479, 107],
      ], mau: "xanh", r: 3 }
    ] },
      "23 of 480 days exceeded 100 bookings.", "23 trong 480 ngày vượt 100 lượt."),
    p("Do gaps mean zero bookings?", "Khoảng trống có nghĩa là không có lượt đặt nào không?"),
    p("The HTML and CSV use the same selected rows. The assertion compares their source dates with the actual trace, and the printed limits and weekday counts give you a way to inspect the selection. Separate dots avoid implying that the days between them also exceeded the threshold.", "HTML và CSV dùng cùng dòng đã chọn. Phép kiểm so ngày nguồn với chuỗi thật, giới hạn và số theo thứ in ra giúp bạn xem lựa chọn. Điểm riêng tránh gợi ý ngày giữa chúng cũng vượt ngưỡng."),
  ],
  tuKiem: [
    [["What does the range selector change?", "Bộ chọn khoảng đổi gì?"], ["It changes the visible dates. The stored observations remain available when you reset the view.", "Nó đổi ngày nhìn thấy. Quan sát đã lưu vẫn có khi đặt lại góc nhìn."]],
    [["Why keep a visible denominator?", "Vì sao để mẫu số hiện sẵn?"], ["It explains the size of the group being described. Readers should not need a pointer to recover that context.", "Nó giải thích cỡ nhóm được mô tả. Người đọc không cần con trỏ mới lấy được bối cảnh."]],
    [["Why use dots for selected dates?", "Vì sao dùng điểm cho ngày đã chọn?"], ["A connecting line could suggest continuity across omitted dates. Dots show exactly which observations qualified.", "Đường nối có thể gợi liên tục qua ngày bị bỏ. Điểm hiện đúng quan sát đạt điều kiện."]],
    [["Can a local HTML export contain raw data?", "HTML local có thể chứa dữ liệu gốc không?"], ["Yes, the figure includes values needed to draw it. Check the included fields before sharing the file.", "Có, hình chứa giá trị cần để vẽ. Bạn kiểm trường kèm theo trước khi chia sẻ."]],
  ],
  phongVan: [
    [["When would you choose an interactive chart?", "Khi nào bạn chọn biểu đồ tương tác?"], ["“I’d use it when readers need to investigate different dates or groups. I’d keep the headline comparison visible and make it easy to restore the original view.”", "“Em dùng khi người đọc cần điều tra ngày hoặc nhóm khác nhau. Em giữ phép so chính hiện sẵn và giúp trở về góc nhìn gốc dễ dàng.”"]],
    [["How do you decide what goes on a dashboard?", "Bạn quyết định đưa gì lên dashboard thế nào?"], ["“I’d ask which decision the team makes repeatedly and what would trigger action. Then I’d design the first view around that threshold and provide a path to the records behind it.”", "“Em hỏi đội thường xuyên quyết định gì và điều gì khiến họ hành động. Sau đó em thiết kế góc nhìn đầu quanh ngưỡng ấy rồi cho đường tới bản ghi nền.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-4-1-phan-phoi-mau", "4.1 — Sampling distributions by simulation", "4.1 — Phân phối mẫu bằng mô phỏng"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("data-engineering", "dataeng-9-1-metabase", "9.1 — Metabase: questions, dashboards, alerts", "9.1 — Metabase: câu hỏi, dashboard, cảnh báo"),
    link("data-engineering", "dataeng-9-2-superset", "9.2 — Apache Superset for heavier analytics", "9.2 — Apache Superset cho phân tích nặng hơn"),
  ],
});
