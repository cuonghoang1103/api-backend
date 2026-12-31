import { mau, bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';

export const lesson = bai({
  lead: ["A room with five reviews has climbed to the top of the LabFlow list. The facilities team wants to use that ranking to decide which room to show newcomers, but a single unhappy visitor could send the winner tumbling. You will borrow information from other rooms, measure how much the ranking depends on that choice and explain what a small sample can support.","Một phòng có năm lượt đánh giá vừa đứng đầu danh sách LabFlow. Đội quản lý muốn dựa vào bảng xếp hạng để giới thiệu phòng cho người mới, nhưng chỉ một khách không hài lòng cũng có thể khiến phòng dẫn đầu tụt hạng. Bạn sẽ mượn thông tin từ các phòng khác, đo xem thứ hạng phụ thuộc vào lựa chọn ấy đến đâu và giải thích mẫu nhỏ cho phép kết luận gì."],
  noiDung: [
    h("What happens when one more visitor arrives?",
      "Thêm một khách thì chuyện gì xảy ra?"),
    p("Suppose two rooms both average four stars. One has five reviews and the other has ninety. Imagine adding a one-star review to each, making the first average 21 divided by six, or 3.5, while the second barely moves to 361 divided by 91, about 3.97.",
      "Giả sử hai phòng đều đạt trung bình bốn sao. Một phòng có năm lượt đánh giá, phòng kia có chín mươi. Bạn thử thêm một đánh giá một sao cho mỗi phòng, khi ấy phòng đầu còn 21 chia sáu, tức 3,5 sao, còn phòng sau chỉ giảm xuống 361 chia 91, khoảng 3,97 sao."),
    p("A ranking that uses each room’s own average gives the same starting score to both rooms. This is called <strong>no pooling</strong>, because the visitors to one room tell you nothing about another. It makes sense if the rooms have completely unrelated standards, but we know they share a booking system and a maintenance team.",
      "Bảng xếp hạng dùng trung bình riêng của từng phòng cho cả hai cùng điểm ban đầu. Cách ấy gọi là <strong>không gộp</strong> (no pooling), vì khách của phòng này không cho bạn thông tin gì về phòng kia. Cách này hợp lý khi tiêu chuẩn các phòng hoàn toàn độc lập, nhưng ở đây họ dùng chung hệ thống đặt lịch và đội bảo trì."),
    p("At the other extreme you could assign every room the overall average. That is <strong>complete pooling</strong>, which would make the order depend entirely on a tie breaker. What if you could let each room speak for itself while giving the quieter rooms a little help?",
      "Ở thái cực kia, bạn có thể gán trung bình chung cho mọi phòng. Đó là <strong>gộp hoàn toàn</strong> (complete pooling), khiến thứ tự phụ thuộc hết vào cách xử lý điểm bằng nhau. Liệu có cách nào để mỗi phòng tự nói lên chất lượng của mình, đồng thời giúp những phòng ít khách có thêm căn cứ?"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["includes ratings.csv. Each row is one rating, and lab_id identifies the room. Start by looking at how unevenly the evidence is distributed across the building.","có tệp ratings.csv. Mỗi hàng là một lượt chấm, còn lab_id xác định phòng. Bạn bắt đầu bằng cách xem lượng bằng chứng phân bố giữa các phòng chênh nhau đến đâu."][i])),
    chay(`import pandas as pd
d = pd.read_csv("ratings.csv")
g = d.groupby("lab_id").stars.agg(["size", "mean"])
print(len(g), len(d), round(d.stars.mean(), 3), round(g["mean"].mean(), 3))
print(g.sort_values("size", kind="stable").head(6).round(3).to_string())`,
      `24 715 3.908 3.927
        size  mean
lab_id\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
2          5   4.0
5          5   4.6
8          5   4.0
20         5   4.2
22         5   4.2
24         5   3.8`, 'python'),
    p("The first two lines load the file and the third counts reviews and averages stars for each room. The next line prints the number of rooms and reviews, then two different averages. The first gives each visitor one vote and the second gives each room one vote.",
      "Hai dòng đầu đọc tệp, dòng thứ ba đếm lượt và tính trung bình sao cho từng phòng. Dòng tiếp theo in số phòng, số lượt rồi hai kiểu trung bình. Kiểu đầu cho mỗi khách một phiếu, kiểu sau cho mỗi phòng một phiếu."),
    p("The final line puts the smallest rooms first, keeping the original order for ties. Room 5 has a striking 4.6 from just five visitors. The building average of 3.927 across rooms gives us a starting point for judging that number.",
      "Dòng cuối đưa các phòng ít lượt nhất lên trước, giữ thứ tự cũ khi bằng nhau. Phòng 5 đạt tới 4,6 sao chỉ từ năm khách. Trung bình 3,927 tính đều theo phòng cho ta một điểm xuất phát để đánh giá con số ấy."),
    soDo(`A[Building average and spread] --> B[Room quality]
  B --> C[Individual ratings]
  C --> D[Updated estimate for each room]`,
      `A[Trung bình và độ phân tán chung] --> B[Chất lượng phòng]
  B --> C[Điểm từng khách]
  C --> D[Ước lượng mới cho mỗi phòng]`),
    h("How much should a room borrow?",
      "Mỗi phòng nên mượn bao nhiêu thông tin?"),
    p("Imagine drawing a quality score for each room from a common distribution and then drawing visitor ratings around that score. This is a <strong>hierarchical model</strong>, because one level describes differences across rooms and another describes differences among visitors within a room. The shared distribution lets us use <strong>partial pooling</strong> to estimate the individual scores.",
      "Bạn hình dung mình rút điểm chất lượng của từng phòng từ một phân phối chung rồi rút điểm khách chấm quanh chất lượng ấy. Đây là <strong>mô hình phân cấp</strong> (hierarchical model) vì một tầng mô tả khác biệt giữa các phòng, tầng kia mô tả khác biệt giữa khách trong cùng phòng. Phân phối chung cho phép ta <strong>gộp một phần</strong> (partial pooling) để ước lượng điểm riêng."),
    p("Rooms that differ little in quality give us good reason to expect a new room to be close to the building average. If rooms vary widely, a remarkable score is easier to believe. The model should therefore depend on both the variation among rooms and the noise in individual ratings.",
      "Nếu chất lượng giữa các phòng ít khác biệt, ta có lý do để kỳ vọng phòng mới gần trung bình chung. Nếu các phòng khác nhau nhiều, một điểm số nổi bật sẽ dễ tin hơn. Vì vậy mô hình cần xét cả độ dao động giữa các phòng lẫn nhiễu trong từng lượt chấm."),
    p("For this exercise we will use a bell-shaped distribution for each level. The simulated building started with a spread of 0.35 stars across rooms and noise of 0.9 stars per visitor before rounding and clipping. Using those settings lets us see the mechanism without trying to learn every unknown at once.",
      "Trong bài tập này ta dùng phân phối hình chuông cho cả hai tầng. Khi sinh dữ liệu, độ lệch chuẩn giữa các phòng là 0,35 sao và nhiễu riêng của từng khách có độ lệch chuẩn 0,9 sao trước khi làm tròn và chặn điểm. Dùng hai giá trị ấy giúp bạn thấy cơ chế hoạt động mà chưa phải học mọi đại lượng chưa biết cùng lúc."),
    p("We estimate the shared center from the data and hold it fixed, an example of <strong>empirical Bayes</strong>. A full Bayesian analysis would put distributions on the center and the spread and carry their uncertainty through to every room. The simple calculation here produces conditional intervals that can be too narrow.",
      "Ta ước lượng tâm chung từ dữ liệu rồi giữ cố định, một ví dụ về <strong>Bayes thực nghiệm</strong> (empirical Bayes). Phân tích Bayes đầy đủ sẽ đặt phân phối cho cả tâm lẫn độ phân tán và đưa độ bất định ấy vào kết quả từng phòng. Phép tính đơn giản ở đây cho khoảng có điều kiện nên có thể quá hẹp."),
    h("The arithmetic behind the pull",
      "Tính mức kéo về trung bình"),
    p("Think of the shared estimate as providing a few extra reviews. With a visitor spread of 0.9 and room spread of 0.35, divide the first by the second and square it to get about 6.6 extra reviews. For a room with five real reviews, the local weight is five divided by five plus 6.6, about 43 percent.",
      "Bạn có thể coi ước lượng chung như vài lượt đánh giá bổ sung. Với độ phân tán của khách là 0,9 và của phòng là 0,35, lấy số đầu chia số sau rồi bình phương cho khoảng 6,6 lượt bổ sung. Với phòng có năm lượt thật, trọng lượng của dữ liệu riêng là năm chia cho tổng năm và 6,6, khoảng 43 phần trăm."),
    p("In symbols the weight is w = n / (n + (s / t)²). Here n counts room reviews, s measures visitor noise and t measures variation between rooms. The estimate starts at the shared center and travels a fraction w of the distance toward the room average.",
      "Viết bằng ký hiệu thì trọng lượng là w = n / (n + (s / t)²). Ở đây n đếm lượt chấm phòng, s đo nhiễu giữa khách và t đo dao động giữa các phòng. Ước lượng bắt đầu ở tâm chung rồi đi một phần w của quãng đường tới trung bình phòng."),
    p("That movement toward the center is called <strong>shrinkage</strong>. When the room has ninety reviews, the same calculation gives it about 93 percent of the weight. The room has enough evidence to keep most of its original score.",
      "Sự dịch chuyển về tâm ấy gọi là <strong>co về trung bình</strong> (shrinkage). Khi phòng có chín mươi lượt, phép tính tương tự cho trọng lượng riêng khoảng 93 phần trăm. Phòng đã có đủ bằng chứng để giữ phần lớn điểm ban đầu."),
    p('Compare the slope at five and ninety ratings.', 'So độ dốc ở năm và chín mươi lượt.'),
    hinh({
      x: [0, 100], y: [0, 100], truc: ['Ratings', 'Lượt chấm', 'Own weight (%)', 'Trọng lượng riêng (%)'],
      ve: [
        { ham: n => 100 * n / (n + (.9 / .35) ** 2) },
        ...[5, 90].map(n => ({ diem: [[n, 100 * n / (n + (.9 / .35) ** 2)]], mau: 'cam', chu: n === 5 ? '43%' : '93%', lech: [21, 12] })),
      ],
    },
      'The room gains weight fastest at the start.', 'Trọng lượng riêng tăng nhanh nhất lúc đầu.'),
    p('Which room gains more from one more rating?', 'Thêm một lượt thì phòng nào tăng trọng lượng nhiều hơn?'),
    p("The same problem came up in Rubin’s 1981 example of SAT coaching at eight schools. Each school had its own estimate of the coaching effect, with a different amount of sampling uncertainty. Picking the largest estimate could reward a lucky result, much as we might promote room 5 on the strength of five reviews.",
      "Chuyện này từng khiến người nghiên cứu luyện thi SAT đau đầu. Trong ví dụ tám trường học của Rubin năm 1981, mỗi trường có một ước lượng riêng về tác dụng của việc luyện thi, nhưng mức dao động do lấy mẫu cũng khác nhau. Nếu chỉ nhìn trường có mức tăng cao nhất, người ta dễ khen nhầm một chương trình gặp may, giống như khi chọn phòng 5 chỉ vì năm lượt chấm đẹp."),
    loi("A team assumes every room is comparable because the ratings use the same scale. If one room hosts difficult experiments and another hosts short demonstrations, borrowing across them may penalize the first room. Check what visitors are rating and consider separate groups before publishing a ranking.",
      "Có đội cho rằng mọi phòng đều so được với nhau vì dùng cùng thang điểm. Nếu một phòng dành cho thí nghiệm khó còn phòng kia dùng cho buổi trình diễn ngắn, mượn thông tin giữa hai phòng có thể gây bất lợi cho phòng đầu. Bạn cần xem khách đang chấm điều gì và cân nhắc tách nhóm trước khi công bố thứ hạng.") ,
    h("When the spread is unknown", "Khi chưa biết các phòng khác nhau đến đâu"),
    p("In practice we would estimate both spreads. Here is a fragment to read, not a complete model or a run. Imagine a room one standard deviation above a center of four stars. If the spread is 0.35, its score is 4.35.",
      "Ngoài đời phải ước lượng cả hai độ lệch chuẩn. Trước khi đọc ba dòng PyMC dưới đây, thử lấy tâm chung bốn sao và một phòng cao hơn tâm đúng một độ lệch chuẩn. Nếu độ lệch ấy là 0,35 thì điểm phòng là 4,35. Đoạn này chỉ để đọc hiểu, chưa chạy."),
    mau("python", `tau = pm.HalfNormal("tau", 1)
z = pm.Normal("z", 0, 1, shape=24)
room = pm.Deterministic("room", mu + tau * z)`),
    p("The first line gives the positive room spread tau a half-normal prior with scale one. The next gives each of the 24 rooms a standardized offset z, and the last adds tau times that offset to the shared center mu. This non-centered form can help the sampler avoid divergences with sparse groups. You would still need a model for the reviews and their noise.",
      "Dòng đầu cho độ lệch giữa phòng tau một tiên nghiệm nửa chuẩn có thang một để tau luôn dương. Dòng sau cho 24 phòng mỗi phòng một độ lệch chuẩn hoá z, rồi dòng cuối lấy tâm mu cộng tau nhân z để ra điểm phòng. Cách viết qua z gọi là không đặt tâm (non-centered), có thể giúp bộ lấy mẫu bớt gặp cảnh báo phân kỳ khi phòng ít lượt. Muốn khớp dữ liệu còn cần mô hình cho điểm khách chấm và nhiễu riêng."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Keep the table g from the first script. Identify a room with the fewest reviews and one with the most, and predict which estimate will move farther toward the building average.","Giữ bảng g từ đoạn mã đầu. Tìm một phòng ít lượt nhất và một phòng nhiều lượt nhất, rồi dự đoán ước lượng nào sẽ dịch xa hơn về trung bình chung."],
    ["Calculate the local weight, adjusted mean and middle 95 percent for both rooms. Repeat with twice the room spread and explain what the change does to the intervals.","Tính trọng lượng riêng, trung bình đã điều chỉnh và khoảng giữa chứa 95% xác suất cho cả hai. Lặp lại với độ phân tán giữa phòng lớn gấp đôi và giải thích điều gì xảy ra với các khoảng."],
    ["Write a note to facilities about whether to rank the rooms by their adjusted means. Include one limitation of using a bell-shaped model for stars.","Viết ghi chú cho đội quản lý về việc có nên xếp hạng theo trung bình đã điều chỉnh. Nêu một giới hạn khi dùng mô hình hình chuông cho số sao."]
  ],
  giai: [
    chay(`import numpy as np
from scipy.stats import norm
mu = g["mean"].mean()
for lab in [g["size"].idxmin(), g["size"].idxmax()]:
    n, x = g.loc[lab]
    for tau in [.35, .70]:
        w = n / (n + (.9 / tau)**2)
        m = mu + w * (x - mu)
        sd = .9 * np.sqrt(w / n)
        print(lab, int(n), round(x, 3), tau, round(w, 3),
              round(m, 3), norm(m, sd).ppf([.025, .975]).round(3))`,
      `2 5 4.0 0.35 0.431 3.959 [3.441 4.476]
2 5 4.0 0.7 0.752 3.982 [3.298 4.666]
7 90 4.111 0.35 0.932 4.099 [3.919 4.278]
7 90 4.111 0.7 0.982 4.108 [3.924 4.292]`, 'python'),
    p("The imports provide the square root and the normal distribution. The first assignment gives each room equal weight in the shared center. The loop selects the first smallest and largest room, then unpacks the count and average from each row.",
      "Hai dòng nạp thư viện cung cấp phép căn bậc hai và phân phối chuẩn. Phép gán đầu cho mỗi phòng trọng lượng bằng nhau khi tính tâm chung. Vòng lặp chọn phòng đầu tiên có số lượt nhỏ nhất và lớn nhất rồi lấy số lượt cùng trung bình từ mỗi hàng."),
    p("For each assumed spread tau the script calculates the weight and moves from mu toward x. The remaining standard deviation is the visitor spread multiplied by the square root of the local weight divided by the count. The last line prints the two quantiles that leave 2.5 percent in each tail.",
      "Với mỗi độ phân tán giả định tau, mã tính trọng lượng rồi đi từ mu về phía x. Độ lệch chuẩn còn lại bằng độ phân tán của khách nhân căn bậc hai của thương giữa trọng lượng riêng và số lượt. Dòng cuối in hai phân vị chừa lại mỗi đuôi 2,5 phần trăm."),
    p("Room 2 moves from 4.0 to 3.959 under the first assumption, while room 7 moves from 4.111 to 4.099. Doubling tau gives both rooms more freedom to differ, so the intervals widen. The effect is especially visible for room 2.",
      "Phòng 2 đi từ 4,0 về 3,959 theo giả định đầu, còn phòng 7 đi từ 4,111 về 4,099. Nhân đôi tau cho phép hai phòng khác nhau nhiều hơn nên các khoảng rộng ra. Thay đổi này đặc biệt rõ ở phòng 2."),
    p("What happened to room 5? With a spread of 0.35 it falls from 4.60 to 4.217 stars, with a standard deviation of 0.264, dropping from first to fourth. Room 17 leads with forty reviews and an adjusted 4.397, down from 4.475, just ahead of room 14 at 4.388 with ninety reviews. I would show counts and intervals alongside the ranking because a bell-shaped model can even assign scores above five.",
      "Vậy phòng 5 đi đâu sau khi điều chỉnh? Với độ phân tán 0,35, phòng này giảm từ 4,60 còn 4,217 sao, độ lệch chuẩn 0,264, tụt từ hạng nhất xuống hạng tư. Phòng 17 có 40 lượt, từ 4,475 về 4,397 và lên đầu, ngay trước phòng 14 có 90 lượt với điểm mới 4,388. Tôi sẽ công bố số lượt cùng khoảng ước lượng, vì mô hình hình chuông còn cho phép điểm vượt quá năm sao."),
    p('Follow each score to its arrowhead.', 'Dò từng điểm đến đầu mũi tên.'),
    hinh({
      x: [4, 4.8], y: [0, 3], cao: 185, truc: ['Stars', 'Sao', '', ''], luoi: false, soTruc: false,
      ve: [
        { mui: [[4.6, 2], [4.217, 2]], chu: ['Room 5', 'Phòng 5'], giua: true },
        { mui: [[4.475, 1], [4.397, 1]], mau: 'cam', chu: ['Room 17', 'Phòng 17'], giua: true },
        ...[[4.6, 2], [4.217, 2], [4.475, 1], [4.397, 1]].map(tai => ({ chu: String(tai[0]), tai: [tai[0] + (tai[0] > 4.4 ? .018 : -.018), tai[1]], neo: tai[0] > 4.4 ? 'trai' : 'phai' })),
      ],
    },
      'Raw and adjusted stars on one scale.', 'Điểm sao gốc và đã điều chỉnh trên cùng thang.'),
    p('Room 5 moves far enough to fall behind room 17.', 'Phòng 5 lùi xa đến mức đứng sau phòng 17.'),
  ],
  tuKiem: [
    [["Why does the whole building have two averages?","Vì sao cả toà nhà có hai trung bình?"],["One gives each review equal weight and the other gives each room equal weight. The difference arises because some rooms receive far more reviews than others.","Một cách cho mỗi lượt chấm trọng lượng bằng nhau, cách kia cho mỗi phòng trọng lượng bằng nhau. Chênh lệch xuất hiện vì vài phòng nhận được nhiều lượt hơn hẳn."]],
    [["What if the assumed room spread shrinks toward zero?","Độ phân tán giữa phòng tiến về không thì sao?"],["The shared center receives almost all the weight. Under that assumption rooms have almost identical underlying quality.","Tâm chung nhận gần hết trọng lượng. Giả định ấy coi chất lượng nền của các phòng gần như giống nhau."]],
    [["Why does a busy room move less?","Vì sao phòng đông khách dịch ít hơn?"],["Its own average is supported by more visitors. That reduces the relative contribution of the shared estimate.","Trung bình riêng có nhiều lượt khách làm căn cứ hơn. Điều đó làm giảm phần đóng góp tương đối của ước lượng chung."]],
    [["Does an interval for a room predict its next review?","Khoảng của phòng có dự báo lượt chấm tiếp theo không?"],["It describes uncertainty about the room’s underlying mean under the model. A new visitor adds individual variation and can give a much more extreme score.","Nó mô tả độ bất định về trung bình nền của phòng trong mô hình. Khách mới còn có dao động riêng và có thể chấm điểm cực đoan hơn nhiều."]]
  ],
  phongVan: [
    [["How would you explain shrinkage to a room manager?","Bạn giải thích việc co điểm với quản lý phòng thế nào?"],["“I would show what one extra review does to a room with five ratings. We let the other rooms help stabilize the estimate until this room has enough visits to stand on its own.”","“Em sẽ cho họ xem một lượt chấm thêm ảnh hưởng thế nào tới phòng có năm lượt. Em dùng thông tin từ các phòng khác để ổn định ước lượng cho đến khi phòng này có đủ lượt khách để tự đứng vững.”"]],
    [["How would you improve this analysis?","Bạn sẽ cải thiện phân tích này thế nào?"],["“I would check whether the rooms serve comparable users and estimate the shared spread with its uncertainty. Then I would see how well the model predicts held-out reviews, especially for rooms with little history.”","“Em sẽ kiểm tra xem các phòng có phục vụ nhóm khách tương tự nhau không rồi ước lượng độ phân tán chung cùng độ bất định của nó. Sau đó em xem mô hình dự báo các lượt chấm giữ riêng để kiểm tra tốt đến đâu, nhất là ở phòng ít dữ liệu.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-7-4-tan-suat-vs-bayes', "7.4 — Frequentist vs Bayesian: when each is the better tool", "7.4 — Tần suất vs Bayes: khi nào cách nào là công cụ tốt hơn"),
  lien: [
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
