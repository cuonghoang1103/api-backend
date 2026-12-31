import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow planner wants one number for daily demand, but a holiday nearly empties the rooms. She wonders whether an average based on a handful of days is trustworthy. You’ll run a rehearsal with the actual daily counts, learn how fast the uncertainty shrinks, and see a case where a very large sample can still miss the largest costs.",
      "Người lập lịch LabFlow muốn có một con số cho nhu cầu mỗi ngày, nhưng vào dịp nghỉ các phòng gần như trống. Chị băn khoăn liệu trung bình tính từ vài ngày có đáng tin không. Bạn sẽ thử với số lượt đặt từng ngày, tìm hiểu độ bất định giảm nhanh tới đâu và xem một trường hợp mẫu rất lớn vẫn có thể bỏ sót những khoản tốn kém nhất."],
  noiDung: [
    h("How far can one holiday pull the average down?",
      "Một ngày nghỉ kéo trung bình xuống bao nhiêu?"),
    p("Suppose your four cards show 80, 80, 80 and 20 bookings. One holiday pulls the average from 80 down to 65, but with 63 ordinary days at 80 and one at 20 the mean stays above 79. How much precision do we actually gain from a bigger pile? Let’s draw some cards and see.",
      "Giả sử bốn ngày bạn rút được có 80, 80, 80 và 20 lượt đặt. Chỉ một ngày nghỉ đã kéo trung bình từ 80 xuống 65 lượt, nhưng nếu 63 ngày đều có 80 lượt và chỉ một ngày có 20 thì trung bình vẫn trên 79. Vậy cứ gom thêm ngày là biết trung bình chính xác hơn bao nhiêu? Mình thử rút thăm để xem."),
    p("For this exercise the deck is the 480 days in daily.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ". We return each card before the next draw, so each pick has the same distribution and knowing the last pick tells us nothing about the next one. This is what independent and identically distributed observations mean in our rehearsal.",
      "Trong bài tập này bộ thẻ gồm 480 ngày trong daily.csv của bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ". Ta trả lại thẻ trước khi rút tiếp nên mỗi lần rút có cùng phân phối và biết lần trước cũng chẳng giúp đoán lần sau. Đó là ý nghĩa của các quan sát độc lập và cùng phân phối trong lần thử này."),
    soDo("A[Daily cards] --> B[Draw with replacement]; B --> C[Average each pile]; C --> D[Measure the spread]",
      "A[Thẻ từng ngày] --> B[Rút có hoàn lại]; B --> C[Tính trung bình từng chồng]; C --> D[Đo độ phân tán]"),
    h("Watch the piles change shape",
      "Nhìn hình dạng các chồng thẻ thay đổi"),
    p("We will draw thousands of piles of each size, then put their averages into three histograms. Each panel uses its own horizontal scale so you can compare shapes, and the printed spread tells you how wide each panel really is. Notice the low end of the smallest sample and look for the point at which the two sides become more alike.",
      "Ta rút hàng nghìn chồng ở mỗi cỡ rồi đưa các trung bình vào ba biểu đồ tần số. Mỗi ô dùng thang ngang riêng để bạn so hình dạng, còn độ phân tán in ra cho biết mỗi ô thực sự rộng bao nhiêu. Bạn để ý phía thấp ở mẫu nhỏ nhất rồi xem khi nào hai phía bắt đầu giống nhau hơn."),
    chay(`import numpy as np
import pandas as pd
from scipy.stats import skew
from matplotlib.figure import Figure

days = pd.read_csv("daily.csv").bookings.to_numpy()
rng = np.random.default_rng(43)
fig = Figure(figsize=(10, 3))
for ax, n in zip(fig.subplots(1, 3), (1, 4, 64)):
    means = rng.choice(days, (10000, n)).mean(axis=1)
    ax.hist(means, bins=35)
    ax.set_title(f"n = {n}")
    print(n, round(means.std(), 2), round(skew(means), 2))
fig.tight_layout()
fig.savefig("piles.png")

import statsmodels.formula.api as smf

days = pd.read_csv("daily.csv")
print("lag 1", round(days.bookings.autocorr(), 3))
print("independent", round(days.bookings.sem(), 3))
hac = smf.ols("bookings ~ 1", days).fit(cov_type="HAC", cov_kwds={"maxlags": 14})
print("HAC", round(hac.bse.iloc[0], 3))`,
`1 21.79 -0.76
4 10.62 -0.35
64 2.68 -0.05
lag 1 0.516
independent 0.983
HAC 1.842`, 'python'),
    p("After reading the booking counts, seed 43 lets us reproduce the draws. The loop pairs the three panels with pile sizes 1, 4 and 64, drawing 10,000 rows of cards for each panel. Averaging along <code>axis=1</code> gives one number per row for the 35 histogram bins. After the panel label, the script prints the standard deviation of the means and their skewness, which is negative when the longer tail points toward smaller values. Find the isolated left cluster.",
      "Sau khi đọc số lượt đặt, ta dùng hạt giống 43 để lần sau rút lại được đúng các thẻ này. Vòng lặp ghép ba ô hình với ba cỡ chồng 1, 4 và 64, mỗi ô có 10.000 hàng thẻ, mỗi hàng là một chồng. Lấy trung bình theo <code>axis=1</code> cho ta một số mỗi hàng để chia vào 35 cột trên hình. Sau tên ô, máy in độ lệch chuẩn của các trung bình và độ xiên (skewness), đại lượng mang dấu âm khi đuôi dài hướng về số nhỏ. Tìm cụm tách bên trái."),
    hinh({ x: [5.0, 143.0], y: [0, 1247], truc: ["Mean bookings", "Lượt đặt trung bình", "Piles", "Chồng thẻ"], ve: [
      { cot: [
        [6.9714, 102], [10.9143, 108], [14.8571, 0], [18.8, 0], [22.7429, 0], [26.6857, 13],
        [30.6286, 121], [34.5714, 188], [38.5143, 301], [42.4571, 316], [46.4, 458], [50.3429, 299],
        [54.2857, 450], [58.2286, 356], [62.1714, 203], [66.1143, 160], [70.0571, 482], [74.0, 564],
        [77.9429, 981], [81.8857, 759], [85.8286, 770], [89.7714, 1134], [93.7143, 794], [97.6571, 760],
        [101.6, 431], [105.5429, 210], [109.4857, 0], [113.4286, 0], [117.3714, 0], [121.3143, 0],
        [125.2571, 0], [129.2, 19], [133.1429, 0], [137.0857, 0], [141.0286, 21],
      ], be: 3.94286, mau: "xanh" }
    ] },
      "10,000 simulated means, n = 1.", "10.000 trung bình mô phỏng, n = 1."),
    p("Where are the holidays?", "Các ngày nghỉ nằm đâu?"),
    p("Open <code>piles.png</code> and look at the far left of the first panel, where the holiday cluster sits apart from the other days. The four-card panel still has a long left tail, but at 64 cards the sides nearly balance and skewness is down to −0.05. To see how much the distribution has narrowed, compare 21.79 and 2.68 in the middle column since the panels use different horizontal scales. Check the left tail again.",
      "Mở <code>piles.png</code> rồi nhìn sang trái ô đầu, bạn sẽ thấy một cụm ngày nghỉ tách hẳn khỏi phần còn lại. Đến ô bốn thẻ, phần đuôi trái vẫn còn dài, nhưng sang ô 64 thẻ thì hai phía gần cân nhau, độ xiên chỉ còn −0,05. Muốn biết đám số đã co lại bao nhiêu, bạn nhìn hai mốc 21,79 và 2,68 ở cột giữa, vì mỗi ô dùng một thang ngang riêng. Nhìn lại đuôi trái."),
    hinh({ x: [31.75, 107.5], y: [0, 907], truc: ["Mean bookings", "Lượt đặt trung bình", "Piles", "Chồng thẻ"], ve: [
      { cot: [
        [32.8321, 3], [34.9964, 3], [37.1607, 4], [39.325, 8], [41.4893, 12], [43.6536, 20],
        [45.8179, 35], [47.9821, 40], [50.1464, 54], [52.3107, 118], [54.475, 154], [56.6393, 178],
        [58.8036, 273], [60.9679, 346], [63.1321, 363], [65.2964, 509], [67.4607, 570], [69.625, 618],
        [71.7893, 729], [73.9536, 825], [76.1179, 727], [78.2821, 822], [80.4464, 799], [82.6107, 643],
        [84.775, 641], [86.9393, 510], [89.1036, 367], [91.2679, 297], [93.4321, 177], [95.5964, 85],
        [97.7607, 38], [99.925, 21], [102.0893, 4], [104.2536, 4], [106.4179, 3],
      ], be: 2.16429, mau: "xanh" }
    ] },
      "10,000 simulated means, n = 4.", "10.000 trung bình mô phỏng, n = 4."),
    p("Which tail extends farther?", "Đuôi nào dài hơn?"),
    h("What the theorem promises",
      "Định lý đảm bảo điều gì?"),
    p("Why does a bell emerge when the daily counts still have a whole cluster of holidays? The central limit theorem says that for independent draws from the same distribution with positive finite variance, the averages approach a normal shape as the piles grow. We subtract the population mean and measure distances in standard deviations of the averages, much as we zoomed in on the last panel to compare its two sides.",
      "Tại sao hình chuông lại xuất hiện dù số lượt đặt từng ngày vẫn có cả một cụm ngày nghỉ? Định lý giới hạn trung tâm nói rằng nếu mỗi thẻ được rút độc lập từ cùng một bộ có phương sai hữu hạn và dương, thì khi chồng thẻ lớn dần, các trung bình sẽ có hình dạng ngày càng gần phân phối chuẩn. Để nhìn rõ hình dáng ấy, ta trừ đi trung bình của cả bộ rồi đo khoảng cách theo độ lệch chuẩn của các trung bình, cũng như khi phóng to ô cuối để xem hai bên có cân nhau không."),
    p("Suppose one card has a standard deviation of 22 bookings. The mean of four independent cards has a spread of 11, and the mean of 64 has a spread of just 2.75. The standard deviation of an estimate over repeated samples is its standard error. For a mean we write σ/√n, meaning σ, the standard deviation of one draw, divided by the square root of n, the number of cards in each pile. Check the new horizontal limits.",
      "Giả sử một thẻ có độ lệch chuẩn 22 lượt, thì trung bình của bốn thẻ độc lập có độ lệch chuẩn 11 lượt, còn 64 thẻ chỉ khoảng 2,75 lượt. Độ dao động của chính con số ta ước lượng qua nhiều lần lấy mẫu gọi là sai số chuẩn (standard error). Với trung bình, ta viết σ/√n, đọc là lấy σ, độ lệch chuẩn của một lần rút, chia cho căn bậc hai của n, số thẻ trong mỗi chồng. Đọc hai đầu thang ngang mới."),
    hinh({ x: [64.296875, 84.84375], y: [0, 953], truc: ["Mean bookings", "Lượt đặt trung bình", "Piles", "Chồng thẻ"], ve: [
      { cot: [
        [64.5904, 1], [65.1775, 3], [65.7645, 1], [66.3516, 8], [66.9386, 15], [67.5257, 34],
        [68.1127, 51], [68.6998, 87], [69.2868, 130], [69.8739, 174], [70.4609, 255], [71.048, 329],
        [71.635, 482], [72.2221, 596], [72.8092, 670], [73.3962, 793], [73.9833, 850], [74.5703, 867],
        [75.1574, 823], [75.7444, 792], [76.3315, 733], [76.9185, 611], [77.5056, 515], [78.0926, 400],
        [78.6797, 295], [79.2667, 176], [79.8538, 128], [80.4408, 83], [81.0279, 45], [81.615, 28],
        [82.202, 11], [82.7891, 5], [83.3761, 6], [83.9632, 2], [84.5502, 1],
      ], be: 0.58705, mau: "xanh" }
    ] },
      "10,000 simulated means, n = 64.", "10.000 trung bình mô phỏng, n = 64."),
    p("Do the sides look more alike?", "Hai bên đã cân hơn chưa?"),
    p("If you have just one pile, you can estimate σ with the sample standard deviation using n minus one in the variance calculation. The estimated standard error also varies from sample to sample, especially when a small pile happens to contain only ordinary days. " + link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")[0] + " explains why the variances of independent contributions add.",
      "Nếu chỉ có một chồng, bạn có thể ước lượng σ bằng độ lệch chuẩn mẫu với mẫu số n trừ một khi tính phương sai. Sai số chuẩn ước lượng cũng thay đổi giữa các mẫu, nhất là khi chồng nhỏ tình cờ chỉ có ngày bình thường. Bài " + link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")[1] + " giải thích vì sao phương sai của các phần đóng góp độc lập cộng được với nhau."),
    h("A check you can do before trusting the picture",
      "Kiểm tra trước khi tin hình"),
    p("For one card the simulated spread is about twenty-two bookings. If the deck were exactly that variable, the four-card average should have a spread near eleven, because the square root of four is two. For sixty-four cards the corresponding divisor is eight, which puts the expected spread just below three bookings.",
      "Với một thẻ, độ phân tán mô phỏng khoảng hai mươi hai lượt đặt. Nếu bộ thẻ dao động đúng mức ấy thì trung bình bốn thẻ có độ phân tán gần mười một vì căn bậc hai của bốn là hai. Với sáu mươi tư thẻ, số chia tương ứng là tám nên độ phân tán dự kiến chỉ dưới ba lượt."),
    p("The simulation gives slightly different numbers because the first panel is itself a random sample from the deck. You could replace its spread with the standard deviation of all 480 cards to get an exact reference for this particular game. Repeating the simulation with another seed helps you decide whether a small discrepancy is worth investigating.",
      "Mô phỏng cho số hơi khác vì ô đầu cũng là một mẫu ngẫu nhiên từ bộ thẻ. Bạn có thể thay độ phân tán của ô ấy bằng độ lệch chuẩn của cả 480 thẻ để có mốc chính xác cho trò chơi này. Chạy lại với hạt giống khác giúp bạn quyết định có cần tìm nguyên nhân của một sai khác nhỏ hay không."),
    p("A second check is to ask what the planner would do with the number. If she schedules room cleaning around a typical Tuesday, a precise estimate for the average across all days may still lead her astray. The sample size fixes a problem of precision, while the choice of days determines which question that precision helps answer.",
      "Bạn còn có thể hỏi người lập lịch sẽ dùng con số vào việc gì. Nếu chị xếp lịch dọn phòng cho thứ Ba điển hình thì ước lượng chính xác trung bình mọi ngày vẫn có thể dẫn chị đi sai hướng. Cỡ mẫu giải quyết chuyện độ chính xác, còn cách chọn ngày quyết định độ chính xác ấy giúp trả lời câu hỏi nào."),
    p("The two questions lead to different plans for collecting data. For the Tuesday question you might start by separating ordinary Tuesdays from holidays and checking how demand has changed over the year. For the average across the existing deck, every card already has the same chance of being selected.",
      "Hai câu hỏi dẫn tới hai kế hoạch thu thập khác nhau. Với câu hỏi về thứ Ba bạn có thể tách ngày thường khỏi ngày nghỉ rồi xem nhu cầu đổi thế nào trong năm. Với trung bình của bộ thẻ hiện có, mỗi thẻ đã có cơ hội được chọn ngang nhau."),
    loi("A planner treats the next sixty-four consecutive days as sixty-four independent draws because the calendar has that many rows. A holiday affects several days together and demand trends upwards, so this calculation can give a misleading impression of stability. For a forecast you need a design that respects the calendar.",
      "Người lập lịch coi sáu mươi tư ngày liên tiếp sắp tới như từng lần rút độc lập vì lịch có đủ số dòng. Kỳ nghỉ ảnh hưởng nhiều ngày cùng lúc và nhu cầu tăng theo thời gian nên phép tính có thể tạo cảm giác ổn định giả. Muốn dự báo bạn cần cách làm tôn trọng thứ tự thời gian."),
    p("In LabFlow’s actual sequence of 480 days, today’s count has a correlation of 0.516 with yesterday’s, so busy days tend to occur together. Treating the days as independent gives a standard error of just 0.983 bookings for the mean. Allowing nearby days to move together brings that figure up to 1.842, nearly twice as large.",
      "Nếu giữ nguyên thứ tự 480 ngày ở LabFlow, số lượt hôm nay và hôm qua có hệ số tương quan 0,516, tức ngày đông thường đi cạnh ngày đông. Coi các ngày độc lập thì sai số chuẩn của trung bình chỉ là 0,983 lượt. Khi tính cả chuyện các ngày gần nhau có thể cùng đông hoặc cùng vắng, con số lên 1,842 lượt, gần gấp đôi."),
    p("Here <code>bookings ~ 1</code> asks for a single fitted value across the file, which is the mean. The HAC standard error allows changing variability and accounts here for relationships between days up to 14 days apart. Two weeks is an illustrative choice, and forecasting next Tuesday still requires attention to the trend and holiday calendar.",
      "Trong ví dụ này, <code>bookings ~ 1</code> bảo máy chỉ ước lượng một số chung cho cả tệp, chính là trung bình. Cách tính sai số chuẩn HAC cho phép độ dao động thay đổi và tính đến liên hệ giữa các ngày cách nhau tối đa 14 ngày ở đây. Mình chọn 14 để minh hoạ hai tuần, còn nếu muốn dự báo thứ Ba tới thì vẫn phải xét riêng xu hướng và lịch nghỉ."),
    h("When a rare repair dominates the bill",
      "Khi một lần sửa hiếm gặp chi phối hoá đơn"),
    p("Imagine a repair crew that usually works for one hour but occasionally spends a thousand hours on a major fault. Even a pile of a hundred records can miss every major fault if the chance per record is one in a thousand. In the exercise you will keep the booking data and add that hypothetical workload to see the problem directly.",
      "Bạn hình dung đội sửa chữa thường làm một giờ nhưng đôi khi phải mất cả nghìn giờ vì lỗi lớn. Ngay cả chồng một trăm hồ sơ cũng có thể bỏ sót hết lỗi lớn nếu mỗi hồ sơ chỉ có một cơ hội trên một nghìn. Trong bài tập bạn giữ dữ liệu đặt phòng rồi cộng khối lượng công việc giả định ấy để nhìn rõ vấn đề."),
  ],
  may: true, phut: 30,
  viec: [
    ["Treat each day as a record and use its booking count as a proxy for ordinary workload. Add a hypothetical thousand units with probability one in a thousand independently on each draw.",
      "Coi mỗi ngày là một hồ sơ và dùng số lượt đặt làm đại diện cho công việc thường ngày. Bạn cộng thêm một nghìn đơn vị giả định với xác suất một phần nghìn độc lập ở mỗi lần rút."],
    ["Simulate two thousand samples of size one hundred and one thousand. Count samples with no major incident and compare the median of the averages with the expected workload computed from the full deck.",
      "Mô phỏng hai nghìn mẫu với cỡ một trăm và một nghìn. Bạn đếm số mẫu không có sự cố lớn rồi so trung vị của các trung bình với khối lượng kỳ vọng tính từ cả bộ thẻ."],
    ["Explain why the second sample size still leaves a substantial chance of seeing no incident. Describe what extra information you would seek before recommending a staffing level.",
      "Vì sao rút đến một nghìn thẻ vẫn dễ bỏ lỡ sự cố lớn? Trước khi đề xuất số người trực, bạn muốn hỏi đội sửa chữa thêm điều gì?"],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

days = pd.read_csv("daily.csv").bookings.to_numpy()
rng = np.random.default_rng(44)
print("expected", round(days.mean() + 1, 2))
for n in (100, 1000):
    usual = rng.choice(days, (2000, n)).mean(axis=1)
    incidents = rng.binomial(n, .001, 2000)
    means = usual + 1000 * incidents / n
    print(n, (incidents == 0).sum(), round(np.median(means), 2))`,
`expected 75.6
100 1777 75.02
1000 763 75.48`, 'python'),
    p("The first line adds one to the deck average because one incident per thousand draws costs a thousand units. Inside the loop, <code>usual</code> holds the ordinary workload and <code>binomial</code> counts incidents per pile without flagging individual cards. Divide the extra work by the pile size and add it to the mean, and even at a thousand cards you still find 763 of 2,000 piles with no incident. Before setting staffing levels I would ask maintenance for a record of the longest repairs.",
      "Dòng đầu lấy trung bình cả bộ thẻ rồi cộng một, vì cứ 1.000 lần rút ta kỳ vọng gặp một sự cố tốn 1.000 đơn vị. Trong vòng lặp, <code>usual</code> giữ phần việc thường ngày, còn <code>binomial</code> đếm số sự cố trong từng chồng mà khỏi phải đánh dấu từng thẻ. Chia phần việc phát sinh cho số thẻ rồi cộng vào trung bình, bạn sẽ thấy ngay cả khi rút 1.000 thẻ, vẫn có 763 trong 2.000 chồng không gặp sự cố nào. Muốn xếp người trực, mình sẽ hỏi đội bảo trì xem sổ sự cố ghi những lần sửa dài nhất thế nào."),
  ],
  tuKiem: [
    [["Does the theorem turn daily counts into normal data?","Định lý biến số lượt từng ngày thành dữ liệu chuẩn sao?"], ["The bell shape describes averages across samples. A single day still follows the original distribution with its holiday cluster.","Hình chuông mô tả trung bình qua các mẫu. Một ngày riêng vẫn theo phân phối gốc có cụm ngày nghỉ."]],
    [["How do you halve the standard error?","Giảm một nửa sai số chuẩn thế nào?"], ["Draw four times as many independent observations from the same distribution. The square root of four is two, so the denominator doubles.","Bạn rút số quan sát độc lập gấp bốn lần từ cùng phân phối. Căn bậc hai của bốn là hai nên mẫu số tăng gấp đôi."]],
    [["What if the variance is infinite?","Nếu phương sai vô hạn thì sao?"], ["The usual finite-variance theorem no longer gives the normal approximation used here. Even the population standard deviation needed for that calculation is unavailable as a finite number.","Định lý thông thường với phương sai hữu hạn không còn đảm bảo xấp xỉ chuẩn ở đây. Ngay cả độ lệch chuẩn tổng thể cần cho phép tính cũng không có giá trị hữu hạn."]],
    [["Why repeat the drawing more often?","Vì sao tăng số lần rút mẫu?"], ["More simulated piles make the histogram smoother. The uncertainty of a real audit depends on how many observations it contains.","Nhiều chồng mô phỏng giúp biểu đồ mượt hơn. Độ bất định của đợt kiểm tra thật phụ thuộc số quan sát trong đợt ấy."]],
  ],
  phongVan: [
    [["Is thirty observations enough?","Ba mươi quan sát có đủ không?"], ["“I’d look at the shape and the sampling design first. A rare event can dominate the mean, and a cluster of related records may carry much less information than thirty independent draws.”","“Em sẽ xem hình dạng và cách lấy mẫu trước. Một sự kiện hiếm có thể chi phối trung bình, còn một cụm hồ sơ liên quan nhau có thể mang ít thông tin hơn nhiều so với ba mươi lần rút độc lập.”"]],
    [["Which spread would you show the planner?","Bạn cho người lập lịch xem độ phân tán nào?"], ["“For staffing on a single day I’d show the range of daily demand under comparable conditions. For estimating the average I’d show the standard error and explain how the sampling plan produced it.”","“Để xếp người cho một ngày em sẽ cho xem mức dao động nhu cầu ngày trong điều kiện tương tự. Để ước lượng trung bình em sẽ trình bày sai số chuẩn và giải thích cách lấy mẫu tạo ra nó.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-4-3-bootstrap", "4.3 — The bootstrap: confidence intervals without formulas", "4.3 — Bootstrap: khoảng tin cậy không cần công thức"),
  lien: [link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")],
});
