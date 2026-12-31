import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A safety report ranks user 900 above user 100 and calls a room rated four stars twice as good as one rated two. Both columns contain integers, so the spreadsheet happily does the arithmetic. You’ll learn which operations the values support and how a time zone can move a booking into another day.", "Báo cáo an toàn xếp người dùng 900 cao hơn người 100 và gọi phòng bốn sao tốt gấp đôi phòng hai sao. Cả hai cột chứa số nguyên nên bảng tính cứ thế làm phép toán. Bạn sẽ học phép tính nào có nghĩa và vì sao múi giờ có thể đẩy lượt đặt sang ngày khác."],
  noiDung: [
    h("What can you change without changing the story?", "Có thể đổi gì mà câu chuyện vẫn giữ nguyên?"),
    p("Imagine replacing the numbers on every locker with letters. People still find their lockers as long as every key has the right label. Now imagine replacing the marks on a ruler with letters. You could tell which mark comes first, but you would lose the distance between them.", "Bạn hình dung thay số trên mọi tủ đồ bằng chữ. Ai cũng tìm được tủ miễn chìa khoá mang đúng nhãn. Giờ thay vạch trên thước bằng chữ thì bạn biết vạch nào đứng trước nhưng mất thông tin khoảng cách."),
    p("The locker and the ruler show why two numeric columns can support very different calculations. A measurement scale tells you what survives a change of representation. Renumbering room one as room 101 leaves its size alone, while expressing an hour as sixty minutes preserves the duration.", "Chuyện tủ đồ và thước đo cho thấy cùng là số mà có lúc ta chỉ được dùng để nhận diện, có lúc lại đo được khoảng cách. Thang đo cho biết phép tính nào còn giữ nghĩa khi đổi cách ghi. Chẳng hạn, đổi mã phòng 1 thành 101 không làm phòng rộng hơn, nhưng đổi một giờ thành 60 phút vẫn cho bạn đúng thời lượng ấy."),
    soDo("A[Identify the observation] --> B[Check the scale and unit]\n  B --> C[Choose a comparison]", "A[Xác định quan sát] --> B[Kiểm thang và đơn vị]\n  B --> C[Chọn phép so]"),
    h("Four scales in a booking report", "Bốn thang đo trong báo cáo đặt phòng"),
    p("A nominal variable gives a name to a category. The device labels in experiment.csv from lesson 0.1 tell you whether two users fall into the same group. You can count each group and report the most frequent label, called the mode, even if you replace each label with a number.", "Biến định danh (nominal) đặt tên cho nhóm. Nhãn thiết bị trong experiment.csv ở bài 0.1 cho biết hai người có cùng nhóm không. Bạn đếm từng nhóm và báo nhãn phổ biến nhất, gọi là mốt (mode), kể cả khi đổi mỗi nhãn thành số."),
    p("An ordinal variable adds a ranking. With room ratings, five stars rank above four, yet the distance between those choices may feel different from the distance between two and one. You can report the middle category or the share choosing at least four without assuming equal distances.", "Biến thứ bậc (ordinal) thêm thứ tự. Với đánh giá phòng, năm sao cao hơn bốn nhưng khoảng cách giữa hai lựa chọn có thể khác cảm giác giữa hai và một. Bạn báo mức giữa hoặc tỷ lệ chọn từ bốn sao mà không cần giả sử khoảng cách bằng nhau."),
    p("An interval scale gives equal steps but has an arbitrary zero. A room warming from ten to twenty degrees Celsius gains ten degrees, just like a room warming from twenty to thirty. Move the zero to another reference point and the differences survive, while a claim about twice the temperature falls apart.", "Thang khoảng (interval) có bước đều nhưng mốc 0 quy ước. Phòng nóng từ mười lên hai mươi độ C tăng mười độ, giống phòng từ hai mươi lên ba mươi. Dời mốc 0 sang điểm tham chiếu khác thì hiệu vẫn giữ nguyên, còn lời khẳng định nhiệt độ gấp đôi mất nghĩa."),
    p("A ratio scale has a meaningful zero. Zero hours means no elapsed time, so two hours really are twice as long as one. Converting to minutes multiplies both numbers by sixty and preserves the ratio.", "Thang tỷ lệ (ratio) có mốc 0 mang nghĩa thực. Không giờ nghĩa là chưa có thời gian trôi qua nên hai giờ thực sự dài gấp đôi một giờ. Đổi sang phút nhân cả hai số với sáu mươi và giữ nguyên tỷ số."),
    bang([["Field", "Trường"], ["Scale", "Thang"], ["Useful operation", "Phép tính hữu ích"]], ["user_id", ["Nominal", "Định danh"], ["Count distinct people", "Đếm người riêng biệt"]], ["stars", ["Ordinal", "Thứ bậc"], ["Count ratings of four or above", "Đếm lượt từ bốn sao"]], [["Temperature in Celsius", "Nhiệt độ theo độ C"], ["Interval", "Khoảng"], ["Compare changes", "So mức thay đổi"]], ["hours_after", ["Ratio", "Tỷ lệ"], ["Compare durations", "So thời lượng"]]),
    h("Try changing the labels", "Thử đổi nhãn"),
    p("Two rooms each receive three ratings. The first gets one, five and five, while the second gets three, four and four. A manager wants to use the mean to choose the better room, so let’s see how much the ranking depends on the assigned scores. Count dots at each star level.", "Hai phòng mỗi phòng nhận ba lượt chấm. Phòng đầu được một, năm và năm, phòng sau được ba, bốn và bốn. Quản lý muốn dùng trung bình để chọn phòng tốt hơn nên ta thử xem thứ hạng phụ thuộc cách gán điểm đến đâu. Đếm chấm ở từng mức sao."),
    hinh({ x: [0.5, 5.5], y: [0, 3], truc: ["Stars", "Sao", "", ""], ve: [
      { diem: [[1, 2], [5, 2], [5, 2.25]], mau: "xanh" },
      { diem: [[3, 1], [4, 1], [4, 1.25]], mau: "cam" },
      { tai: [2, 2], chu: ["Room A", "Phòng A"], mau: "den" },
      { tai: [2, 1], chu: ["Room B", "Phòng B"], mau: "den" }
    ] },
      "Illustration with one dot per rating.", "Minh hoạ mỗi lượt chấm bằng một chấm."),
    p("Which room has both extremes?", "Phòng nào có cả hai mức cực đoan?"),
    chay(`from statistics import mean, median

rooms = [[1, 5, 5], [3, 4, 4]]
for scale in ([1, 2, 3, 4, 5], [1, 2, 3, 4, 10]):
    for ratings in rooms:
        scores = [scale[x - 1] for x in ratings]
        print(round(mean(scores), 2), median(ratings), sum(x >= 4 for x in ratings))`,
      `3.67 5 2
3.67 4 2
7 5 2
3.67 4 2`, "python"),
    p("Both rooms collect eleven stars across three reviews, so dividing by three gives a tie. Now suppose the team awards ten points for a five-star review. The first room receives one plus ten plus ten, giving twenty-one points, while the second still has eleven. Nobody changed their opinion of a room. The ranking changed because we changed the scoring rule. Compare rules 1 and 2 within each room.", "Cả hai phòng đều nhận tổng cộng 11 sao từ ba lượt chấm, nên chia 11 cho 3 thì hoà. Nhưng nếu đội quyết định lượt năm sao được tính 10 điểm, phòng đầu có 1 cộng 10 cộng 10, tức 21 điểm, còn phòng sau vẫn có 11 điểm. Chẳng ai đổi ý về căn phòng của mình, vậy mà thứ hạng đã đổi chỉ vì ta thay cách tính. So luật gốc (1) với luật thưởng (2) từng phòng."),
    hinh({ x: [0, 4], y: [0, 26.88], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Total points", "Tổng điểm"], ve: [
      { cot: [[0.5, 11]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 12.89], chu: "11", mau: "den" },
      { tai: [0.5, 25.41], chu: "A · 1", mau: "den" },
      { cot: [[1.5, 21]], be: 0.56, mau: "cam" },
      { tai: [1.5, 22.89], chu: "21", mau: "den" },
      { tai: [1.5, 25.41], chu: "A · 2", mau: "den" },
      { cot: [[2.5, 11]], be: 0.56, mau: "tim" },
      { tai: [2.5, 12.89], chu: "11", mau: "den" },
      { tai: [2.5, 25.41], chu: "B · 1", mau: "den" },
      { cot: [[3.5, 11]], be: 0.56, mau: "la" },
      { tai: [3.5, 12.89], chu: "11", mau: "den" },
      { tai: [3.5, 25.41], chu: "B · 2", mau: "den" }
    ] },
      "Illustration of rescoring the same votes.", "Minh hoạ chấm lại cùng các lá phiếu."),
    p("Only A gets the bonus.", "Chỉ A được cộng điểm."),
    p("The loop uses each rating as a position in the scoring list, subtracting one because indexing starts at zero. It prints the mean under that scoring rule, then the middle original rating and the number of high ratings. The original means tie, but rewarding the top category more heavily breaks the tie.", "Vòng lặp dùng số sao làm vị trí trong danh sách điểm, trừ một vì chỉ số bắt đầu từ 0. Nó in trung bình theo luật chấm ấy rồi in mức giữa ban đầu và số lượt cao. Hai trung bình gốc bằng nhau nhưng thưởng thêm cho mức cao nhất làm hai phòng hết hoà."),
    p("A mean can still serve as a business score when the team explicitly agrees on a scoring rule. For a reader choosing a room, the single low rating may matter more than the two top ratings. Showing the counts lets that reader make a different choice.", "Trung bình vẫn dùng được làm điểm nghiệp vụ khi cả đội thống nhất rõ luật chấm. Với người chọn phòng, một lượt thấp có thể quan trọng hơn hai lượt cao nhất. Hiện số đếm cho người ấy cơ hội chọn khác."),
    h("What does one row represent?", "Một dòng đại diện cho gì?"),
    p("A table stores observations in rows and attributes in columns. An event log is a table where each row records something that happened, such as a door opening at a particular instant. One booking might produce several events, so you need the booking identifier before counting reservations.", "Bảng lưu quan sát theo dòng và thuộc tính theo cột. Nhật ký sự kiện (event log) là bảng mà mỗi dòng ghi một việc đã xảy ra như cửa mở ở một thời điểm. Một lượt đặt có thể sinh nhiều sự kiện nên bạn cần mã đặt trước khi đếm lượt."),
    p("The daily file is a time series because the order of the days carries information. Swapping two days leaves the total alone but can change the apparent trend. Free text such as a complaint preserves details that a star rating misses, although counting words alone can miss the difference between “clean” and “never clean”.", "Tệp daily là chuỗi thời gian (time series) vì thứ tự các ngày mang thông tin. Đổi chỗ hai ngày giữ nguyên tổng nhưng có thể đổi xu hướng nhìn thấy. Văn bản tự do như lời phàn nàn giữ chi tiết số sao bỏ sót, dù chỉ đếm từ có thể bỏ qua khác biệt giữa “sạch” và “chưa bao giờ sạch”."),
    loi("A report takes the date from a UTC timestamp because the date looks ready to use. A late evening booking may then land on the wrong local day, moving demand between shifts. Convert the instant first and extract the local date afterwards.", "Báo cáo lấy ngày từ mốc UTC vì thấy ngày có sẵn. Lượt đặt cuối buổi tối có thể rơi vào sai ngày địa phương, chuyển nhu cầu giữa các ca. Bạn đổi thời điểm trước rồi mới lấy ngày địa phương."),
    p("There is a second decision hiding in the ratings exercise. Suppose the manager asks what share of rooms received a good review. You would first group by room and decide whether a single good review qualifies the room, or whether you require a majority of its reviews to be good.", "Bài tập đánh giá còn ẩn một quyết định nữa. Giả sử quản lý hỏi tỷ lệ phòng nhận đánh giá tốt. Bạn phải nhóm theo phòng rồi quyết định một lượt tốt đã đủ hay cần đa số lượt của phòng đó đạt mức tốt."),
    p("Think about two rooms with a hundred reviews in one and three in the other. A randomly selected review is very likely to come from the busy room, while a randomly selected room has equal chances of being either one. The two summaries give different answers because your choice of observation determines how much weight each room receives.", "Bạn hình dung hai phòng, một phòng có trăm lượt và phòng kia có ba. Lấy ngẫu nhiên một lượt thì rất dễ rơi vào phòng đông, còn lấy ngẫu nhiên một phòng thì hai phòng có cơ hội ngang nhau. Hai cách tóm tắt cho đáp án khác vì lựa chọn đơn vị quan sát quyết định trọng số từng phòng."),
    p("The same issue arises with text feedback. One person can write a long complaint with ten mentions of the door, while ten others each mention it once. Count mentions to study what takes up space in the comments and count distinct writers to study how widespread the concern is.", "Chuyện tương tự xảy ra với phản hồi văn bản. Một người có thể viết lời phàn nàn dài nhắc cửa mười lần, còn mười người khác mỗi người nhắc một lần. Bạn đếm số lần nhắc để xem nội dung chiếm nhiều chỗ trong bình luận và đếm người viết riêng biệt để xem mối lo phổ biến đến đâu."),
    p("That distinction belongs in the title of your result. A reader should know immediately whether the percentage describes reviews, rooms or people.", "Bạn đưa phân biệt ấy vào tiêu đề. Người đọc cần biết ngay phần trăm mô tả lượt chấm, phòng hay người."),
    p("For instance, room one has eight reviews and room two has five. Counting reviews gives the first room more influence, while counting rooms gives each an equal voice.", "Chẳng hạn, nếu phòng số 1 nhận tám lượt chấm còn phòng số 2 nhận năm lượt, tỷ lệ tính trên lượt sẽ cho phòng đầu nhiều ảnh hưởng hơn. Nếu mỗi phòng chỉ được tính một lần, hai phòng có vai trò ngang nhau."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Count high ratings in ratings.csv and report the fraction of reviews, keeping the unit explicit.", "Đếm đánh giá cao trong ratings.csv rồi báo phần lượt đánh giá, nêu rõ đơn vị."],
    ["Simulate bookings at 16:59 and 17:00 UTC on the same day. Show the dates used by a lab operating at a fixed offset of seven hours ahead of UTC.", "Mô phỏng lượt đặt lúc 16:59 và 17:00 UTC cùng ngày. Hiện ngày dùng ở phòng có độ lệch cố định nhanh hơn UTC bảy giờ."],
  ],
  giai: [
    chay(`from datetime import datetime, timezone, timedelta
import pandas as pd

stars = pd.read_csv("ratings.csv").stars
assert stars.isin(range(1, 6)).all()
high = stars >= 4
print(high.sum(), len(stars), round(high.mean(), 3))
local = timezone(timedelta(hours=7))
for minute in [59, 60]:
    instant = datetime(2026, 1, 1, 16, tzinfo=timezone.utc) + timedelta(minutes=minute)
    print(instant.isoformat(), instant.astimezone(local).isoformat())`,
      `492 715 0.688
2026-01-01T16:59:00+00:00 2026-01-01T23:59:00+07:00
2026-01-01T17:00:00+00:00 2026-01-02T00:00:00+07:00`, "python"),
    p("The first check requires every rating to be between one and five, since treating missing reviews as low scores would depress the result. The comparison then marks every review of four stars or higher. Adding the marks gives 492 and dividing by 715 gives 0.688. Someone can review several times, so the fraction describes reviews.", "Dòng kiểm đầu tiên đòi mọi lượt chấm nằm trong khoảng một đến năm sao, vì nếu ô thiếu bị tính như lượt thấp thì tỷ lệ sẽ giảm oan. Sau đó phép so đánh dấu từng lượt từ bốn sao, cộng các dấu được 492 lượt và chia cho 715 lượt để ra 0,688. Một người có thể chấm nhiều lần nên đây là tỷ lệ lượt đánh giá."),
    p("The loop adds 59 and 60 minutes to 16:00 UTC, then converts each instant to a clock seven hours ahead. A minute separates the bookings, yet the first belongs to January 1 and the second to January 2. For real locations use a named zone such as <code>Asia/Ho_Chi_Minh</code> with <code>zoneinfo.ZoneInfo</code>, since fixed offsets miss daylight saving changes where those apply.", "Mốc gốc là 16 giờ theo giờ quốc tế UTC, cộng lần lượt 59 và 60 phút rồi đổi sang giờ địa phương nhanh hơn bảy tiếng. Chỉ cách nhau một phút mà lượt đầu thuộc ngày 1/1, lượt sau đã sang 2/1. Với địa điểm thật, nên dùng tên múi giờ như <code>Asia/Ho_Chi_Minh</code> qua <code>zoneinfo.ZoneInfo</code> vì độ lệch cố định bỏ qua thay đổi giờ mùa hè ở những nơi có áp dụng."),
  ],
  tuKiem: [
    [["Can a numeric identifier be nominal?", "Mã bằng số có thể là định danh không?"], ["Yes, its purpose is to distinguish records. Arithmetic on the label has no meaning for the user.", "Có, mục đích là phân biệt bản ghi. Tính toán trên nhãn không mang nghĩa về người dùng."]],
    [["Why is Celsius an interval scale?", "Vì sao độ C thuộc thang khoảng?"], ["Equal steps represent equal temperature changes. Zero is a chosen reference point.", "Bước bằng nhau biểu thị mức đổi nhiệt độ bằng nhau. Số 0 là mốc được chọn."]],
    [["Does a rating of five imply five times the satisfaction of one?", "Năm sao có nghĩa hài lòng gấp năm lần một sao không?"], ["The categories establish order only. They supply no unit of satisfaction for that division.", "Các mức chỉ xác lập thứ tự. Chúng không cung cấp đơn vị hài lòng để chia."]],
    [["When does ordering matter for daily bookings?", "Khi nào thứ tự quan trọng với lượt đặt hằng ngày?"], ["It matters when you study changes over time. A total across all dates survives any rearrangement.", "Nó quan trọng khi xem biến động theo thời gian. Tổng mọi ngày giữ nguyên dù đổi thứ tự."]],
  ],
  phongVan: [
    [["How would you handle a survey score in a report?", "Bạn xử lý điểm khảo sát trong báo cáo thế nào?"], ["“I’d show the distribution of choices first. If the team wants a single score, I’d document the scoring rule and check whether another reasonable rule changes the decision.”", "“Em hiện phân bố lựa chọn trước. Nếu đội cần một điểm chung, em ghi luật chấm và kiểm xem luật hợp lý khác có đổi quyết định không.”"]],
    [["How do you debug a midnight discrepancy?", "Bạn dò số lệch lúc nửa đêm thế nào?"], ["“I’d trace one booking from the original timestamp through conversion to the reporting day. Then I’d check both systems use the same boundary for the daily count.”", "“Em lần theo một lượt từ mốc giờ gốc qua bước đổi tới ngày báo cáo. Sau đó em kiểm hai hệ thống có dùng cùng ranh giới ngày để đếm không.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-1-3-sinh-du-lieu", "1.3 — How data is generated: sampling, selection bias and survivorship bias", "1.3 — Dữ liệu được sinh ra thế nào: lấy mẫu, thiên lệch chọn mẫu và thiên lệch sống sót"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("python", "py-10-2-pandas-doc-du-lieu", "10.2 — Loading and exploring data with pandas", "10.2 — Đọc và khám phá dữ liệu với pandas"),
  ],
});
