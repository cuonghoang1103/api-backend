import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The operations team prints your weekday chart for a shift handover. On paper the red and green marks are almost indistinguishable, and the legend sits on the next page. You’ll redesign the chart so a reader can recover the main comparison from position, labels and a short written description.", "Đội vận hành in biểu đồ theo thứ để bàn giao ca. Trên giấy điểm đỏ và xanh gần như không phân biệt được, chú giải lại ở trang sau. Bạn sẽ thiết kế lại để người đọc lấy được phép so chính từ vị trí, nhãn và mô tả ngắn."],
  noiDung: [
    h("A color should have a job", "Mỗi màu cần có việc"),
    p("Imagine marking seven days on a calendar with seven different colors. A reader who wants to find the weekend has to memorize which two colors matter. If the labels already name the days, you could use one accent to highlight the weekend and leave the other days quiet.", "Bạn hình dung đánh dấu bảy ngày trên lịch bằng bảy màu. Người muốn tìm cuối tuần phải nhớ hai màu nào quan trọng. Nếu nhãn đã ghi tên thứ, bạn có thể dùng một màu nhấn cuối tuần và để ngày khác nhẹ hơn."),
    p("A palette is a set of colors chosen for a particular task. The task changes depending on whether you need to show more of something, a departure from a reference or a difference between categories. Try saying what a darker mark means before you choose the colors.", "Bảng màu (palette) là tập màu chọn cho nhiệm vụ cụ thể. Nhiệm vụ thay đổi tuỳ bạn muốn hiện nhiều hơn, lệch mốc hay khác nhóm. Bạn thử nói dấu đậm hơn nghĩa gì trước khi chọn màu."),
    soDo("A[Choose a meaningful palette] --> B[Add direct labels]\n  B --> C[Test without color]", "A[Chọn bảng màu có nghĩa] --> B[Ghi nhãn trực tiếp]\n  B --> C[Thử bỏ màu]"),
    h("Three kinds of palette", "Ba loại bảng màu"),
    p("A room map can use darker shades for busier rooms if the legend explains that choice. A sequential palette changes lightness steadily in one direction, either light to dark or dark to light. Matplotlib’s <code>viridis</code> makes higher values brighter, so the darkest room need not be the busiest.", "Nếu bản đồ phòng dùng màu đậm cho nơi đông khách, người xem chỉ cần nhìn chú giải là biết đầu nào biểu thị nhiều lượt hơn. Bảng màu tuần tự (sequential) thay đổi độ sáng đều theo một chiều, từ nhạt đến đậm hoặc ngược lại. Chẳng hạn với <code>viridis</code> của matplotlib, giá trị cao lại sáng hơn, nên đừng đoán phòng tối nhất là phòng đông nhất."),
    p("Suppose the target is eighty bookings. A day with seventy falls short by ten and one with ninety exceeds the target by ten. Both deserve equal emphasis on opposite sides of the reference. A diverging palette gives eighty a neutral shade and changes color in two directions, making the sign of each departure clear at a glance.", "Giả sử đội đặt mục tiêu 80 lượt mỗi ngày. Một ngày có 70 lượt thì thiếu 10, ngày có 90 thì vượt 10, nên cả hai cần được nhấn ngang nhau nhưng ở hai phía khác nhau. Bảng màu phân kỳ (diverging) cho mốc 80 một màu trung tính rồi đổi màu theo hai hướng, giúp bạn nhìn ngay ngày nào vượt và ngày nào thiếu."),
    p("Now imagine a chart of departures from a staffing target. A diverging palette uses a neutral center for the target and two distinct directions for values above and below it. Equal departures should receive comparable visual emphasis, so choose limits that make the midpoint meaningful.", "Giờ bạn hình dung biểu đồ lệch khỏi mục tiêu nhân sự. Bảng màu phân kỳ (diverging) dùng tâm trung tính cho mục tiêu và hai hướng riêng cho giá trị trên dưới. Mức lệch bằng nhau cần được nhấn tương đương nên bạn chọn giới hạn làm mốc giữa có nghĩa."),
    p("For device types, a categorical palette gives each category a distinct hue without suggesting that one is larger. A darker color can accidentally imply a higher value, so keep the prominence of categories comparable unless you deliberately want to highlight one.", "Với loại thiết bị, bảng định danh (categorical) cho mỗi nhóm sắc riêng mà không gợi ý nhóm nào lớn hơn. Màu đậm có thể vô tình gợi giá trị cao nên bạn giữ mức nổi bật tương đương trừ khi chủ đích nhấn một nhóm."),
    bang([["Task", "Nhiệm vụ"], ["Palette", "Bảng màu"], ["Second clue", "Dấu hiệu thứ hai"]], [["Counts by day", "Số lượt theo ngày"], ["Sequential", "Tuần tự"], ["Number printed beside the mark", "Số in cạnh dấu"]], [["Gap from target", "Lệch mục tiêu"], ["Diverging", "Phân kỳ"], ["Signed value and zero line", "Giá trị có dấu và đường 0"]], [["Device type", "Loại thiết bị"], ["Categorical", "Định danh"], ["Distinct shapes and names", "Hình khác nhau và tên"]]),
    h("Read the chart without the colors", "Đọc hình khi bỏ màu"),
    p("Some readers have difficulty distinguishing red and green, and a projector or printer can make differences harder to see for everyone. A color pair that looks distinct on your screen may become two nearly identical shades of gray. Give each important distinction a second visual cue.", "Một số người khó phân biệt đỏ và lục, máy chiếu hoặc máy in còn có thể khiến ai cũng khó thấy khác biệt. Cặp màu rõ trên màn hình có thể thành hai sắc xám gần giống nhau. Bạn cho mỗi phân biệt quan trọng dấu hiệu thị giác thứ hai."),
    p("Try making two versions of a chart, one with the intended colors and another using the same gray for every mark. If the message survives, the reader can use the labels and positions even when color is unavailable. This test checks dependence on color and does not simulate every form of color vision.", "Bạn thử làm hai bản, một dùng màu dự định và bản kia dùng cùng màu xám cho mọi dấu. Nếu thông điệp còn rõ, người đọc dùng nhãn và vị trí được khi thiếu màu. Phép thử kiểm phụ thuộc màu chứ không mô phỏng mọi dạng thị giác màu."),
    h("Give the answer a title", "Đặt tiêu đề nêu đáp án"),
    p("The daily file from lesson 0.1 has many more weekday observations than weekend observations. Comparing mean bookings per day gives each group a common unit. Put the conclusion above the chart and place the exact values beside the marks so the reader can check the claim immediately.", "Tệp daily ở bài 0.1 có nhiều quan sát ngày thường hơn cuối tuần. So lượt trung bình mỗi ngày cho hai nhóm cùng đơn vị. Bạn đặt kết luận trên hình và giá trị chính xác cạnh dấu để người đọc kiểm ngay."),
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("daily.csv", parse_dates=["day"])
weekend = d.day.dt.day_of_week >= 5
means = d.groupby(weekend).bookings.mean()
labels = ["Weekday", "Weekend"]
for name, colors in [("color", ["#176B87", "#9B4F00"]), ("gray", ["#555555"] * 2)]:
    fig, ax = plt.subplots(figsize=(7, 3))
    bars = ax.barh(labels, means, color=colors)
    ax.bar_label(bars, fmt="%.1f", padding=4)
    ax.set(title="Weekdays averaged more bookings than weekends",
           xlabel="Mean bookings per day", xlim=(0, 100))
    fig.tight_layout()
    fig.savefig(name + ".png")
    plt.close(fig)
print(means.round(1).to_dict(), weekend.value_counts().to_dict())`,
      `{False: 85.3, True: 47.6} {False: 344, True: 136}`, "python"),
    p("The date test separates Saturday and Sunday from the other days. Grouping sorts the false value first, matching the weekday label. The loop draws both versions with the same positions, values and axis limits, then closes each figure after saving it. Read the labels in grey.", "Phép kiểm ngày tách thứ Bảy và Chủ nhật khỏi ngày khác. Phép nhóm sắp giá trị sai trước, khớp nhãn ngày thường. Vòng lặp vẽ hai bản cùng vị trí, giá trị và giới hạn trục rồi đóng từng hình sau khi lưu. Đọc nhãn trên bản xám."),
    hinh({ x: [0, 2], y: [0, 109.184], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Bookings per day", "Lượt đặt mỗi ngày"], ve: [
      { cot: [[0.5, 85.3]], be: 0.56, mau: "xam" },
      { tai: [0.5, 92.977], chu: ["85.3", "85,3"], mau: "den" },
      { tai: [0.5, 103.213], chu: ["Weekdays", "Ngày thường"], mau: "den" },
      { cot: [[1.5, 47.6]], be: 0.56, mau: "xam" },
      { tai: [1.5, 55.277], chu: ["47.6", "47,6"], mau: "den" },
      { tai: [1.5, 103.213], chu: ["Weekend", "Cuối tuần"], mau: "den" }
    ] },
      "Weekdays average more bookings.", "Ngày thường có trung bình lượt đặt cao hơn."),
    p("Can you tell without colour?", "Bỏ màu có còn phân biệt được không?"),
    p("The two colors in the code, <code>#176B87</code> and <code>#9B4F00</code>, have relative luminances of 0.124 and 0.126. Their contrast ratio is only about 1.01 to 1, so they look nearly identical in grayscale even though each contrasts with white at roughly 6 to 1. Direct labels and bar lengths still make the averages of 85.3 and 47.6 bookings per day readable.", "Hai màu trong mã, <code>#176B87</code> và <code>#9B4F00</code>, có độ chói tương đối 0,124 và 0,126. Tỷ số tương phản giữa chúng chỉ khoảng 1,01 trên 1 nên in đen trắng gần như cùng một sắc xám, dù từng màu tương phản với nền trắng khoảng 6 trên 1. May là tên thứ và độ dài thanh vẫn cho bạn đọc được mức 85,3 và 47,6 lượt mỗi ngày."),
    loi("A designer uses pale text over a colorful bar because it matches the brand. The number becomes hard to read on a projector, so the exact comparison disappears. Put dark text on a plain background and check the exported image at the size people will see.", "Người thiết kế dùng chữ nhạt trên thanh nhiều màu vì hợp nhận diện. Số khó đọc khi chiếu nên phép so chính xác biến mất. Bạn đặt chữ đậm trên nền trơn và kiểm hình xuất ở kích thước người đọc sẽ thấy."),
    p("For a web handover, check WCAG 2.2, the accessibility guidelines. Common checks include using a cue besides color under 1.4.1, a contrast ratio of at least 4.5 to 1 for ordinary text under 1.4.3, and at least 3 to 1 against adjacent colors for essential graphics under 1.4.11. The W3C pages could not be reopened during review, so consult the originals before claiming conformance.", "Khi bàn giao hình cho web, bạn có thể tra WCAG 2.2, bộ hướng dẫn giúp nhiều người dùng được nội dung hơn. Các mốc thường dùng là không dựa riêng vào màu ở mục 1.4.1, tương phản chữ thường ít nhất 4,5 trên 1 ở mục 1.4.3 và phần đồ hoạ cần thiết ít nhất 3 trên 1 với nền liền kề ở mục 1.4.11. Vì trang W3C chưa mở lại được khi đối chiếu, bạn nên xem bản gốc trước khi kết luận hình đạt chuẩn."),
    p("For the target chart, the largest shortfall appears on Sunday and the largest excess on Wednesday. A reader who wants the exact values for every day can use a small table beside the image. Keep the table in reading order and use column headings that identify whether the values are counts or differences from the target.", "Với hình mục tiêu, mức thiếu lớn nhất vào Chủ nhật và mức vượt lớn nhất vào thứ Tư. Người muốn số chính xác từng ngày có thể dùng bảng nhỏ cạnh hình. Bạn giữ bảng theo thứ tự đọc và đặt tiêu đề cột cho biết giá trị là số đếm hay hiệu với mục tiêu."),
    p("Check the same image at the width of a phone screen. The numbers may still be readable while the longer title wraps onto several lines, pushing the important part of the picture out of view. Shorten the title or move details into a caption before making the type smaller.", "Bạn kiểm cùng hình ở chiều rộng màn hình điện thoại. Số có thể vẫn đọc được trong khi tiêu đề dài xuống vài dòng, đẩy phần quan trọng khỏi tầm nhìn. Bạn rút tiêu đề hoặc chuyển chi tiết sang chú thích trước khi thu nhỏ chữ."),
    p("Finally, consider the words you use for the two directions. A shortfall might mean unused capacity to a planner and welcome relief to a busy technician. Labels such as above target and below target describe the measurements directly, leaving the team to decide which outcome is preferable.", "Cuối cùng bạn xét từ dùng cho hai hướng. Mức thiếu có thể nghĩa là sức chứa chưa dùng với người lập kế hoạch và giảm tải đáng mừng với kỹ thuật viên bận rộn. Nhãn trên mục tiêu và dưới mục tiêu mô tả trực tiếp phép đo, để đội quyết định kết quả nào đáng mong hơn."),
    p("One final review is to ask someone to read the chart aloud in five seconds. If they can name the two groups and describe which side of the target each falls on, the design is doing its job.", "Bước kiểm cuối là nhờ ai đọc hình thành tiếng trong năm giây. Nếu họ gọi tên hai nhóm và mô tả mỗi nhóm ở phía nào của mục tiêu thì thiết kế đã làm đúng việc."),
    p("For the seven-day chart, repeat that test with the target hidden from the title. The axis label and the signed values should still make the comparison clear.", "Với hình bảy thứ, bạn thử lại khi che mục tiêu trong tiêu đề. Nhãn trục và số có dấu vẫn cần làm rõ phép so."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use eighty bookings as a hypothetical staffing target. Show the signed difference for each weekday with a neutral zero line and direct labels.", "Dùng tám mươi lượt làm mục tiêu nhân sự giả định. Hiện hiệu có dấu từng thứ với đường 0 trung tính và nhãn trực tiếp."],
    ["Write a one-sentence description that someone could read without seeing the image. Check which days exceed the target on average.", "Viết mô tả một câu để người không thấy hình vẫn đọc được. Kiểm thứ nào trung bình vượt mục tiêu."],
  ],
  giai: [
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("daily.csv", parse_dates=["day"])
gap = d.groupby(d.day.dt.day_of_week).bookings.mean() - 80
names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
fig, ax = plt.subplots(figsize=(8, 4))
bars = ax.barh(names, gap, color=["#176B87" if x >= 0 else "#9B4F00" for x in gap])
ax.axvline(0, color="#333333", linewidth=1)
ax.bar_label(bars, labels=[f"{x:+.1f}" for x in gap], padding=4)
ax.set(title="Weekday averages exceeded the 80-booking target",
       xlabel="Mean bookings per day relative to target", xlim=(-45, 45))
fig.tight_layout()
fig.savefig("target.png")
print(dict(zip(names, gap.round(1).tolist())))`,
      `{'Mon': 5.6, 'Tue': 6.6, 'Wed': 8.0, 'Thu': 5.4, 'Fri': 0.8, 'Sat': -28.3, 'Sun': -36.5}`, "python"),
    p("The calculation subtracts the same target from each mean. The color choice follows the sign, while the zero line and signed labels carry the same distinction independently. Equal limits on either side make equal departures occupy equal lengths. Start at the centre line.", "Phép tính trừ cùng mục tiêu khỏi từng trung bình. Màu theo dấu, đường 0 và nhãn có dấu truyền cùng phân biệt độc lập. Giới hạn đều hai phía giúp mức lệch bằng nhau chiếm chiều dài bằng nhau. Bắt đầu từ đường giữa."),
    hinh({ x: [-61, 61], y: [0.4, 7.6], soTruc: false, luoi: false, cao: 300, truc: ["", "", "Mean minus 80", "Trung bình trừ 80"], ve: [
      { doan: [[0, 7], [5.6, 7]], mau: "xanh", day: 13 },
      { tai: [-55, 7], chu: ["Mon", "T2"], mau: "den" },
      { tai: [13.6, 7], chu: ["+5.6", "+5,6"], mau: "den" },
      { doan: [[0, 6], [6.6, 6]], mau: "xanh", day: 13 },
      { tai: [-55, 6], chu: ["Tue", "T3"], mau: "den" },
      { tai: [14.6, 6], chu: ["+6.6", "+6,6"], mau: "den" },
      { doan: [[0, 5], [8.0, 5]], mau: "xanh", day: 13 },
      { tai: [-55, 5], chu: ["Wed", "T4"], mau: "den" },
      { tai: [16.0, 5], chu: ["+8.0", "+8,0"], mau: "den" },
      { doan: [[0, 4], [5.4, 4]], mau: "xanh", day: 13 },
      { tai: [-55, 4], chu: ["Thu", "T5"], mau: "den" },
      { tai: [13.4, 4], chu: ["+5.4", "+5,4"], mau: "den" },
      { doan: [[0, 3], [0.8, 3]], mau: "xanh", day: 13 },
      { tai: [-55, 3], chu: ["Fri", "T6"], mau: "den" },
      { tai: [8.8, 3], chu: ["+0.8", "+0,8"], mau: "den" },
      { doan: [[0, 2], [-28.3, 2]], mau: "cam", day: 13 },
      { tai: [-55, 2], chu: ["Sat", "T7"], mau: "den" },
      { tai: [-35.3, 2], chu: ["-28.3", "-28,3"], mau: "den" },
      { doan: [[0, 1], [-36.5, 1]], mau: "cam", day: 13 },
      { tai: [-55, 1], chu: ["Sun", "CN"], mau: "den" },
      { tai: [-43.5, 1], chu: ["-36.5", "-36,5"], mau: "den" }
    ] },
      "Mean daily bookings relative to target.", "Lượt đặt trung bình ngày so với mục tiêu."),
    p("Which two days fall short?", "Hai thứ nào dưới mục tiêu?"),
    p("A useful description would say that all five weekday averages exceeded eighty bookings, while Saturday and Sunday fell below it. The signed numbers give the exact gaps to a reader who needs to plan shifts. The title makes a historical claim about averages, leaving individual days free to differ.", "Mô tả hữu ích là cả năm trung bình ngày thường vượt tám mươi lượt, còn thứ Bảy và Chủ nhật thấp hơn. Số có dấu cho khoảng chính xác để người đọc xếp ca. Tiêu đề nói về trung bình lịch sử, từng ngày vẫn có thể khác."),
  ],
  tuKiem: [
    [["Which palette suits an ordered count?", "Bảng màu nào hợp số đếm có thứ tự?"], ["A sequential palette changes lightness in one direction, from light to dark or the reverse. The legend tells you which end represents more.", "Bảng tuần tự đổi độ sáng theo một chiều, từ nhạt tới đậm hoặc ngược lại. Chú giải cho biết đầu nào ứng với số lớn hơn."]],
    [["What should a diverging palette center on?", "Bảng phân kỳ nên lấy tâm ở đâu?"], ["Use a meaningful reference such as a target. The midpoint then divides two interpretable directions.", "Dùng mốc có nghĩa như mục tiêu. Tâm khi ấy chia hai hướng hiểu được."]],
    [["Why print a gray version?", "Vì sao in bản xám?"], ["It tests whether color alone carries the message. Labels and position should still make the comparison possible.", "Nó kiểm thông điệp có phụ thuộc riêng màu không. Nhãn và vị trí vẫn cần cho phép so."]],
    [["What makes a title informative?", "Điều gì làm tiêu đề có thông tin?"], ["It states a conclusion supported by the displayed values. The reader can verify it against the labels.", "Nó nêu kết luận được số hiện ra hỗ trợ. Người đọc kiểm được qua nhãn."]],
  ],
  phongVan: [
    [["How do you make a chart accessible?", "Bạn làm biểu đồ dễ tiếp cận thế nào?"], ["“I’d encode important differences with position or shape as well as color. Then I’d check the printed size and provide a short description and the underlying numbers.”", "“Em mã hoá khác biệt bằng vị trí hoặc hình cùng màu. Sau đó em kiểm kích thước in và cung cấp mô tả ngắn cùng số gốc.”"]],
    [["How do you label a crowded chart?", "Bạn ghi nhãn biểu đồ đông thế nào?"], ["“I’d label the comparisons that drive the decision and give the rest a small companion table. If labels still collide, I’d split the chart into panels.”", "“Em ghi nhãn phép so quyết định hành động rồi đưa phần còn lại vào bảng nhỏ kèm theo. Nếu nhãn vẫn đè nhau, em chia hình thành khung.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-3-5-tuong-tac", "3.5 — Interactive charts with Plotly and a note on dashboards", "3.5 — Biểu đồ tương tác với Plotly và ghi chú về dashboard"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("data-engineering", "dataeng-9-1-metabase", "9.1 — Metabase: questions, dashboards, alerts", "9.1 — Metabase: câu hỏi, dashboard, cảnh báo"),
  ],
});
