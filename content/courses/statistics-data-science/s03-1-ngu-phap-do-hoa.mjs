import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The operations team wants one picture that shows how demand changes through the week and whether the holiday explains the quiet days. You’ll build that picture by deciding what a row means, what each visual feature represents and which marks let readers compare days fairly.", "Đội vận hành muốn một hình cho thấy nhu cầu thay đổi trong tuần và dịp nghỉ có giải thích ngày vắng không. Bạn sẽ dựng hình bằng cách quyết định dòng nghĩa gì, từng đặc điểm thị giác đại diện gì và dấu vẽ nào cho phép so ngày công bằng."],
  noiDung: [
    h("A chart is a set of choices", "Biểu đồ là tập hợp lựa chọn"),
    p("Imagine arranging booking slips on a wall. Put Monday’s slips in the first column and Tuesday’s in the next, then place each slip at the height of that day’s total. You can now see which weekdays usually have similar demand and which ones vary widely.", "Bạn hình dung xếp phiếu đặt trên tường. Đặt phiếu thứ Hai vào cột đầu, thứ Ba vào cột kế rồi đặt từng phiếu ở độ cao bằng tổng lượt ngày ấy. Bạn thấy thứ nào thường có nhu cầu tương tự và thứ nào biến động rộng."),
    p("Now replace each day’s slip with a single dot. The position carries the weekday and the number of bookings, while the dot is the mark you chose to display them. If you join the dots in calendar order, the same data begin to tell a story about change through time.", "Giờ bạn thay phiếu mỗi ngày bằng một chấm. Vị trí mang thứ và số lượt, chấm là dấu bạn chọn để hiện chúng. Nếu nối các chấm theo lịch, cùng dữ liệu bắt đầu kể chuyện thay đổi theo thời gian."),
    soDo("A[Choose observations] --> B[Map variables to visual features]\n  B --> C[Draw marks in panels]", "A[Chọn quan sát] --> B[Ánh xạ biến vào thị giác]\n  B --> C[Vẽ dấu trong từng khung]"),
    h("The vocabulary behind the picture", "Từ vựng đằng sau hình"),
    p("Leland Wilkinson’s 1999 book The Grammar of Graphics described how to assemble charts from components. That approach influenced ggplot2 and later tools such as plotnine and the seaborn objects interface. The seaborn team still marks this interface as experimental, so pin the version and inspect the output after upgrades if your team relies on it for monthly reports.", "Trong cuốn The Grammar of Graphics năm 1999, Leland Wilkinson mô tả cách ghép các thành phần để tạo biểu đồ. Ý tưởng ấy ảnh hưởng đến ggplot2 rồi đến plotnine và giao diện <code>seaborn.objects</code> mà ta sắp dùng. Nhóm seaborn vẫn ghi giao diện này là thử nghiệm, nên nếu cả đội dùng nó để xuất báo cáo hàng tháng, bạn nên ghim phiên bản và kiểm lại hình khi nâng cấp."),
    p("On our imaginary wall, weekday determined horizontal position and booking count determined height. Position, color and size are visual properties called aesthetics, and assigning a variable to one of them is a mapping. Choosing dots or bars determines the geometry, the kind of mark the reader sees.", "Trên bức tường lúc nãy, bạn đã dùng vị trí ngang để biểu thị thứ trong tuần và độ cao để biểu thị lượt đặt. Vị trí, màu và kích thước gọi chung là thuộc tính thị giác (aesthetics), còn việc giao mỗi thuộc tính cho một biến gọi là ánh xạ. Khi chọn vẽ điểm thay vì cột, bạn đang chọn hình học (geometry), tức loại dấu mà người đọc sẽ nhìn thấy."),
    p("A scale translates values into positions or colors. A statistical transformation can replace many observations with a summary, such as one mean per weekday. A facet splits observations into small panels using a category, letting you repeat the same visual comparison for different groups.", "Thang (scale) đổi giá trị thành vị trí hay màu. Biến đổi thống kê có thể thay nhiều quan sát bằng tóm tắt như một trung bình mỗi thứ. Phân ô (facet) chia quan sát vào khung nhỏ theo nhóm để bạn lặp cùng phép so thị giác cho các nhóm khác nhau."),
    bang([["Choice", "Lựa chọn"], ["For daily bookings", "Với lượt đặt theo ngày"], ["What a reader sees", "Người đọc thấy gì"]], [["Data", "Dữ liệu"], ["One row per date", "Mỗi ngày một dòng"], ["Individual days", "Ngày riêng lẻ"]], [["Position", "Vị trí"], ["Weekday and bookings", "Thứ và lượt đặt"], ["Weekly pattern", "Nhịp tuần"]], [["Color", "Màu"], ["Holiday status", "Trạng thái nghỉ"], ["Exceptional dates", "Ngày đặc biệt"]], [["Geometry", "Hình học"], ["Dots", "Điểm"], ["Spread within weekdays", "Độ phân tán trong từng thứ"]], [["Facet", "Phân ô"], ["First and last periods", "Kỳ đầu và cuối"], ["Change across periods", "Thay đổi giữa kỳ"]]),
    h("Map a variable or set a constant?", "Ánh xạ biến hay đặt hằng số?"),
    p("Imagine coloring every dot blue to make it visible on a white page. Blue is then a constant style choice. If holiday days are orange and ordinary days blue, color now carries information and the reader needs a way to decode it.", "Bạn hình dung tô mọi điểm xanh cho dễ thấy trên nền trắng. Xanh khi ấy là lựa chọn trình bày cố định. Nếu ngày nghỉ màu cam còn ngày thường xanh thì màu mang thông tin và người đọc cần cách giải mã."),
    p("Suppose room A has five reviews and room B has ninety. Two different dot sizes make it hard to see that B has eighteen times as many reviews. In the exercise we put counts on the horizontal axis for a precise comparison and use size to draw attention to heavily reviewed rooms. To compare satisfaction, look at the height of each point.", "Giả sử phòng A có 5 lượt chấm và phòng B có 90 lượt. Nếu chỉ vẽ hai chấm khác cỡ, người đọc khó đoán phòng B có số lượt gấp 18 lần. Trong bài tập, ta đặt số lượt lên trục ngang để đọc được con số ấy, rồi dùng kích thước nhấn thêm phòng có nhiều đánh giá. Muốn so mức hài lòng, bạn vẫn phải nhìn độ cao của điểm."),
    p("The same distinction applies to size. You could use large points for rooms with many reviews, but readers would have to compare areas to judge the difference. If the exact count matters, label it or give it a position on a common axis.", "Phân biệt ấy cũng áp dụng cho kích thước. Bạn có thể dùng điểm lớn cho phòng nhiều đánh giá nhưng người đọc phải so diện tích để xét khác biệt. Nếu số chính xác quan trọng, bạn ghi nhãn hoặc cho nó vị trí trên trục chung."),
    chay(`import pandas as pd
import seaborn.objects as so

d = pd.read_csv("daily.csv", parse_dates=["day"])
d["weekday"] = d.day.dt.day_of_week + 1
d["period"] = ["First 240" if i < 240 else "Last 240" for i in range(len(d))]
d["holiday"] = d.day.between("2026-02-14", "2026-02-22").map({True: "Break", False: "Regular"})
chart = (so.Plot(d, x="weekday", y="bookings", color="holiday")
         .facet(col="period")
         .add(so.Dot(alpha=.55, pointsize=5))
         .label(x="Monday = 1", y="Bookings per day", color="Calendar"))
chart.save("week.png", bbox_inches="tight")
print(d.groupby(["period", "holiday"]).size().to_dict())
print(d.groupby("weekday").bookings.median().to_dict())`,
      `{('First 240', 'Break'): 9, ('First 240', 'Regular'): 231, ('Last 240', 'Regular'): 240}
{1: 87.0, 2: 89.0, 3: 88.0, 4: 88.0, 5: 82.5, 6: 54.0, 7: 45.0}`, "python"),
    p("After reading the file from lesson 0.1, we add one to the weekday number so Monday appears as one on the team’s calendar. The next line divides the 480 rows into two halves in file order, and the date test marks February 14 through 22 as the break. Sorting the file by bookings first would destroy the comparison between periods. Find the holiday crosses.", "Sau khi đọc tệp bài 0.1, ta cộng một vào số thứ để thứ Hai mang nhãn 1 như trên lịch của đội. Dòng tiếp theo chia 480 ngày thành hai nửa bằng nhau theo thứ tự tệp, rồi phép kiểm ngày đánh dấu chín ngày từ 14 đến 22/02 là kỳ nghỉ. Nếu ai đó sắp lại tệp theo lượt đặt trước khi chạy, hai nửa sẽ không còn đại diện cho hai giai đoạn nữa. Tìm các dấu nhân của kỳ nghỉ."),
    hinh({ x: [0.5, 7.5], y: [0, 150], truc: ["1 = Monday", "1 = Thứ Hai", "Bookings", "Lượt đặt"], ve: [
      { diem: [
        [1, 73], [2, 76], [3, 72], [4, 76], [5, 68], [6, 45],
        [7, 32], [1, 72], [2, 74], [3, 72], [4, 80], [5, 65],
        [6, 34], [7, 27], [1, 69], [2, 69], [3, 70], [4, 77],
        [5, 61], [6, 36], [7, 35], [1, 75], [2, 73], [3, 73],
        [4, 73], [5, 72], [6, 40], [7, 31], [1, 74], [2, 73],
        [3, 77], [4, 72], [5, 66], [6, 38], [7, 37], [1, 71],
        [2, 83], [3, 70], [4, 75], [5, 61], [6, 50], [7, 38],
        [1, 73], [2, 75], [3, 79], [4, 73], [5, 72], [6, 38],
        [7, 36], [1, 77], [2, 78], [3, 77], [4, 75], [5, 73],
        [6, 42], [7, 33], [1, 80], [2, 76], [3, 79], [4, 70],
        [5, 76], [6, 39], [7, 34], [1, 80], [2, 74], [3, 76],
        [4, 72], [5, 77], [6, 47], [7, 33], [1, 67], [2, 75],
        [3, 73], [4, 79], [5, 77], [6, 43], [7, 38], [1, 74],
        [2, 76], [3, 80], [4, 69], [5, 78], [6, 45], [7, 46],
        [1, 83], [2, 77], [3, 79], [4, 74], [5, 67], [6, 42],
        [7, 31], [1, 76], [2, 78], [3, 78], [4, 78], [5, 69],
        [6, 39], [7, 45], [1, 79], [2, 84], [3, 86], [4, 71],
        [5, 71], [6, 43], [7, 38], [1, 79], [2, 90], [3, 79],
        [4, 76], [5, 71], [6, 47], [7, 32], [1, 81], [2, 74],
        [3, 79], [4, 84], [5, 75], [6, 50], [7, 37], [1, 72],
        [2, 80], [3, 80], [4, 74], [5, 77], [6, 44], [7, 32],
        [1, 83], [2, 80], [3, 79], [4, 80], [5, 76], [6, 47],
        [7, 30], [1, 95], [2, 79], [3, 85], [4, 88], [5, 78],
        [6, 49], [7, 40], [1, 80], [2, 87], [3, 76], [4, 87],
        [5, 74], [6, 41], [7, 45], [1, 79], [2, 78], [3, 84],
        [4, 86], [5, 70], [6, 56], [7, 39], [1, 79], [2, 89],
        [3, 80], [4, 84], [5, 83], [6, 48], [7, 35], [1, 87],
        [2, 81], [3, 81], [4, 79], [5, 76], [1, 83], [2, 86],
        [3, 78], [4, 80], [5, 82], [6, 46], [7, 40], [1, 88],
        [2, 89], [3, 78], [4, 81], [5, 77], [6, 54], [7, 44],
        [1, 83], [2, 92], [3, 82], [4, 87], [5, 82], [6, 41],
        [7, 43], [1, 85], [2, 85], [3, 88], [4, 83], [5, 76],
        [6, 56], [7, 41], [1, 83], [2, 87], [3, 90], [4, 76],
        [5, 76], [6, 48], [7, 46], [1, 85], [2, 83], [3, 83],
        [4, 78], [5, 84], [6, 48], [7, 44], [1, 89], [2, 88],
        [3, 89], [4, 89], [5, 79], [6, 46], [7, 49], [1, 87],
        [2, 82], [3, 90], [4, 84], [5, 86], [6, 58], [7, 42],
        [1, 81], [2, 81], [3, 85], [4, 87], [5, 83], [6, 48],
        [7, 40], [1, 86], [2, 88],
      ], mau: "xanh", r: 2.5 },
      { diem: [[6, 8], [7, 5], [1, 12], [2, 12], [3, 12], [4, 12], [5, 11], [6, 7], [7, 7]], mau: "cam", kieu: "x" }
    ] },
      "Days 1–240, grouped by weekday.", "Ngày 1–240, nhóm theo thứ."),
    p("How far below the regular dots are they?", "Chúng thấp hơn cụm ngày thường bao xa?"),
    p("The plot assigns weekday and bookings to the axes and uses color to identify the break. Faceting gives each period a panel, then the dot layer fixes size and opacity so overlaps appear darker. After labeling and saving the figure with its legend, the two print statements check the panel counts and weekday medians. Keep the same vertical scale in view.", "Khi tạo hình, ta giao cho thứ và lượt đặt hai trục, còn màu cho biết ngày ấy có thuộc kỳ nghỉ không. Lệnh <code>facet</code> chia hai kỳ thành hai khung, rồi <code>Dot</code> đặt cùng kích thước và độ trong cho mọi điểm để chỗ chồng nhau hiện đậm hơn. Sau khi ghi nhãn và lưu hình kèm chú giải, hai dòng in cho biết từng khung có bao nhiêu ngày và mỗi thứ có trung vị bao nhiêu lượt. Nhìn tiếp trên cùng thang dọc."),
    hinh({ x: [0.5, 7.5], y: [0, 150], truc: ["1 = Monday", "1 = Thứ Hai", "Bookings", "Lượt đặt"], ve: [
      { diem: [
        [3, 88], [4, 94], [5, 88], [6, 59], [7, 52], [1, 88],
        [2, 89], [3, 88], [4, 90], [5, 74], [6, 56], [7, 47],
        [1, 81], [2, 83], [3, 85], [4, 94], [5, 79], [6, 54],
        [7, 44], [1, 82], [2, 86], [3, 129], [4, 94], [5, 86],
        [6, 55], [7, 48], [1, 83], [2, 91], [3, 89], [4, 88],
        [5, 86], [6, 54], [7, 57], [1, 92], [2, 92], [3, 87],
        [4, 85], [5, 73], [6, 59], [7, 52], [1, 86], [2, 91],
        [3, 89], [4, 88], [5, 78], [6, 53], [7, 43], [1, 96],
        [2, 92], [3, 97], [4, 86], [5, 83], [6, 54], [7, 50],
        [1, 89], [2, 90], [3, 93], [4, 93], [5, 89], [6, 55],
        [7, 41], [1, 90], [2, 95], [3, 90], [4, 91], [5, 93],
        [6, 58], [7, 42], [1, 90], [2, 93], [3, 95], [4, 92],
        [5, 84], [6, 54], [7, 52], [1, 90], [2, 90], [3, 83],
        [4, 92], [5, 91], [6, 64], [7, 49], [1, 89], [2, 96],
        [3, 100], [4, 90], [5, 86], [6, 61], [7, 47], [1, 88],
        [2, 93], [3, 96], [4, 90], [5, 89], [6, 54], [7, 46],
        [1, 99], [2, 95], [3, 91], [4, 99], [5, 86], [6, 60],
        [7, 48], [1, 96], [2, 93], [3, 95], [4, 93], [5, 86],
        [6, 60], [7, 51], [1, 94], [2, 90], [3, 94], [4, 92],
        [5, 88], [6, 64], [7, 54], [1, 98], [2, 89], [3, 93],
        [4, 93], [5, 97], [6, 55], [7, 45], [1, 96], [2, 90],
        [3, 94], [4, 88], [5, 92], [6, 56], [7, 56], [1, 87],
        [2, 96], [3, 97], [4, 97], [5, 84], [6, 68], [7, 50],
        [1, 93], [2, 93], [3, 100], [4, 97], [5, 88], [6, 61],
        [7, 52], [1, 100], [2, 98], [3, 91], [4, 94], [5, 96],
        [6, 60], [7, 52], [1, 97], [2, 100], [3, 101], [4, 99],
        [5, 91], [6, 64], [7, 53], [1, 95], [2, 98], [3, 143],
        [4, 94], [5, 91], [6, 65], [7, 54], [1, 103], [2, 91],
        [3, 102], [4, 95], [5, 101], [6, 57], [7, 59], [1, 100],
        [2, 97], [3, 104], [4, 100], [5, 85], [6, 71], [7, 47],
        [1, 96], [2, 96], [3, 96], [4, 88], [5, 90], [6, 77],
        [7, 58], [1, 92], [2, 104], [3, 106], [4, 97], [5, 95],
        [6, 62], [7, 56], [1, 97], [2, 99], [3, 93], [4, 107],
        [5, 99], [6, 60], [7, 57], [1, 102], [2, 102], [3, 102],
        [4, 99], [5, 98], [6, 61], [7, 55], [1, 96], [2, 105],
        [3, 103], [4, 90], [5, 88], [6, 59], [7, 52], [1, 98],
        [2, 100], [3, 100], [4, 99], [5, 94], [6, 70], [7, 51],
        [1, 104], [2, 97], [3, 103], [4, 96], [5, 103], [6, 58],
        [7, 57], [1, 100], [2, 106], [3, 106], [4, 102], [5, 95],
        [6, 72], [7, 57], [1, 98], [2, 104], [3, 107], [4, 96],
      ], mau: "xanh", r: 2.5 }
    ] },
      "Days 241–480, grouped by weekday.", "Ngày 241–480, nhóm theo thứ."),
    p("Which columns still sit lower?", "Cột nào vẫn nằm thấp hơn?"),
    p("Look for two lower columns at the weekend and a higher band in the later panel. The holiday marks appear only in the first panel, well below the ordinary weekday values. Several marks may overlap because the counts are integers.", "Bạn tìm hai cột thấp hơn cuối tuần và dải cao hơn ở khung sau. Điểm nghỉ chỉ xuất hiện khung đầu, thấp hơn nhiều giá trị ngày thường. Nhiều dấu có thể chồng vì số đếm nguyên."),
    loi("A designer connects points by weekday because the line looks tidy. Multiple Mondays then lead to a meaningless path through unrelated weeks. Use separate dots for individual dates or aggregate to one value per weekday before drawing a line.", "Người thiết kế nối điểm theo thứ vì đường trông gọn. Nhiều thứ Hai tạo đường vô nghĩa qua các tuần không liên quan. Bạn dùng điểm riêng cho từng ngày hoặc tổng hợp một giá trị mỗi thứ trước khi vẽ đường."),
    p("Try a mental experiment before choosing a mark for the weekly chart. Imagine that each weekday has a single unusually busy day and a large cluster of ordinary ones. A bar showing the mean might move slightly upward, while the dot plot would reveal the isolated days and let you ask what happened on those dates.", "Bạn thử hình dung trước khi chọn dấu cho biểu đồ tuần. Mỗi thứ có một ngày đông lạ và cụm lớn ngày thường. Cột trung bình có thể nhích lên chút ít, còn biểu đồ điểm lộ ngày riêng lẻ để bạn hỏi chuyện gì đã xảy ra."),
    p("The chart also changes when you decide to facet by holiday status instead of period. One panel would contain only nine days, while the other would contain almost the entire history. A reader might see equally sized panels and assume equal evidence, so add the observation counts if you choose that layout.", "Biểu đồ cũng đổi khi bạn phân ô theo trạng thái nghỉ thay vì kỳ. Một khung chỉ có chín ngày, khung kia gần cả lịch sử. Người đọc có thể thấy hai khung bằng nhau rồi tưởng bằng chứng ngang nhau nên bạn ghi số quan sát nếu chọn bố cục ấy."),
    p("For the room chart, imagine moving the review count from the horizontal axis to size alone. You would gain room for a second variable on the axis, perhaps the age of the room, but the exact comparison of review counts would become harder. That tradeoff is worth making only if the new variable answers a question the reader cares about.", "Với biểu đồ phòng, bạn hình dung chuyển số lượt từ trục ngang sang riêng kích thước. Bạn có chỗ cho biến thứ hai như tuổi phòng nhưng so chính xác số lượt sẽ khó hơn. Đánh đổi ấy chỉ đáng khi biến mới trả lời câu hỏi người đọc quan tâm."),
    p("When a colleague asks for another color or another series, ask them to point to the decision it would change. If the answer is that they need to distinguish the holiday from the rest of the year, a single highlight can do the job. If they need to compare every weekday across several periods, separate panels may give the differences more room.", "Khi đồng nghiệp xin thêm màu hay chuỗi, bạn nhờ chỉ ra quyết định nào sẽ đổi. Nếu cần phân biệt kỳ nghỉ với phần còn lại của năm, một màu nhấn làm được việc. Nếu cần so từng thứ qua nhiều kỳ, khung riêng có thể cho khác biệt thêm chỗ."),
    p("Those choices follow from the question, and the code makes them visible. You can change a single mapping and examine what readers gain or lose.", "Những lựa chọn ấy đi từ câu hỏi và mã làm chúng hiện rõ. Bạn có thể đổi một ánh xạ rồi xem người đọc được gì hay mất gì."),
    p("The same principle works when a chart is printed in black and white. A position or a separate panel can carry information that color alone would lose.", "Nguyên tắc ấy cũng dùng khi in đen trắng. Vị trí hay khung riêng giữ được thông tin mà chỉ dùng màu sẽ mất."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use ratings.csv to plot one point per room. Map the number of reviews to position and size, and the room’s mean rating to height.", "Dùng ratings.csv vẽ mỗi phòng một điểm. Ánh xạ số lượt chấm vào vị trí và kích thước, điểm trung bình phòng vào độ cao."],
    ["Identify the rooms with very few reviews and explain what a large dot means.", "Xác định phòng có rất ít lượt và giải thích điểm lớn nghĩa gì."],
  ],
  giai: [
    chay(`import pandas as pd
import seaborn.objects as so

d = pd.read_csv("ratings.csv")
rooms = d.groupby("lab_id").stars.agg(reviews="size", average="mean").reset_index()
plot = (so.Plot(rooms, x="reviews", y="average", pointsize="reviews")
        .add(so.Dot(alpha=.65))
        .label(x="Reviews", y="Mean stars", pointsize="Reviews"))
plot.save("rooms.png", bbox_inches="tight")
print(len(rooms), rooms.reviews.sum())
print(rooms.loc[rooms.reviews <= 8, ["lab_id", "reviews"]].values.tolist())`,
      `24 715
[[1, 8], [2, 5], [5, 5], [8, 5], [11, 8], [16, 8], [18, 8], [19, 8], [20, 5], [22, 5], [24, 5]]`, "python"),
    p("The aggregation changes the observation from a review to a room. The count determines horizontal position and marker size, while the mean determines height. This deliberate repetition makes rooms with more evidence easy to locate, but it also gives them more visual weight.", "Phép tổng hợp đổi quan sát từ lượt chấm thành phòng. Số đếm quyết định vị trí ngang và cỡ dấu, trung bình quyết định độ cao. Lặp có chủ đích giúp dễ tìm phòng có nhiều bằng chứng nhưng cũng cho chúng trọng lượng thị giác lớn hơn."),
    p("The first print checks the room count and the total reviews. The second lists small groups, which appear on the left. A large mark means many reviews and says nothing by itself about how satisfied those reviewers were.", "Dòng in đầu kiểm số phòng và tổng lượt. Dòng sau liệt kê nhóm nhỏ xuất hiện bên trái. Dấu lớn nghĩa là nhiều lượt và tự nó không nói người chấm hài lòng đến đâu."),
  ],
  tuKiem: [
    [["What is a geometry?", "Hình học là gì?"], ["It specifies the mark that displays an observation. Points and bars can display the same variable differently.", "Nó quy định dấu hiện quan sát. Điểm và cột có thể hiện cùng biến theo cách khác nhau."]],
    [["When is color a mapping?", "Khi nào màu là ánh xạ?"], ["Color is mapped when a variable determines it. A single fixed color is a style choice.", "Màu được ánh xạ khi biến quyết định nó. Một màu cố định là lựa chọn trình bày."]],
    [["Why share scales across facets?", "Vì sao dùng chung thang giữa các khung?"], ["Equal distances then represent equal changes. Readers can compare heights directly.", "Khoảng bằng nhau khi đó biểu thị thay đổi bằng nhau. Người đọc so độ cao trực tiếp được."]],
    [["What happens when you aggregate reviews?", "Điều gì xảy ra khi tổng hợp lượt chấm?"], ["Each point can now represent one room. Individual disagreements disappear from the mean.", "Mỗi điểm giờ đại diện một phòng. Bất đồng cá nhân biến mất khỏi trung bình."]],
  ],
  phongVan: [
    [["How do you design a chart from scratch?", "Bạn thiết kế biểu đồ từ đầu thế nào?"], ["“I first decide what one mark will represent. Then I assign the most important comparison to position and check whether the remaining visual features carry useful information.”", "“Em quyết định một dấu đại diện gì trước. Sau đó em gán phép so quan trọng nhất vào vị trí rồi kiểm đặc điểm còn lại có mang thông tin hữu ích không.”"]],
    [["Why use panels instead of more colors?", "Vì sao dùng khung thay vì thêm màu?"], ["“I’d use panels when several groups overlap and readers need to compare their shapes. I’d keep the axes consistent so the visual differences mean the same thing.”", "“Em dùng khung khi các nhóm chồng nhau và người đọc cần so hình dạng. Em giữ trục nhất quán để khác biệt thị giác mang cùng nghĩa.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-3-2-chon-bieu-do", "3.2 — Choosing a chart for the question: comparison, distribution, relationship, composition, change", "3.2 — Chọn biểu đồ theo câu hỏi: so sánh, phân phối, quan hệ, cơ cấu, thay đổi"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("python", "py-10-2-pandas-doc-du-lieu", "10.2 — Loading and exploring data with pandas", "10.2 — Đọc và khám phá dữ liệu với pandas"),
  ],
});
