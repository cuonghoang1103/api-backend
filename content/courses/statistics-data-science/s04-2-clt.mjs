import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow planner wants one number for daily demand, but a holiday nearly empties the rooms. She wonders whether an average based on a handful of days is trustworthy. You’ll run a rehearsal with the actual daily counts, learn how fast the uncertainty shrinks, and see a case where a very large sample can still miss the largest costs.",
      "Người lập lịch LabFlow muốn có một con số cho nhu cầu mỗi ngày, nhưng vào dịp nghỉ các phòng gần như trống. Chị băn khoăn liệu trung bình tính từ vài ngày có đáng tin không. Bạn sẽ thử với số lượt đặt từng ngày, tìm hiểu độ bất định giảm nhanh tới đâu và xem một trường hợp mẫu rất lớn vẫn có thể bỏ sót những khoản tốn kém nhất."],
  noiDung: [
    h("The busiest day can travel with you",
      "Ngày bận nhất có thể đi theo bạn"),
    p("Imagine that the planner has a deck of cards, each showing the number of bookings on one day. One card from a quiet holiday can pull the average of four cards down sharply. In a pile of sixty-four cards the same holiday gets a much smaller share of the total, and other unusually busy days may balance it out.",
      "Bạn hình dung người lập lịch có bộ thẻ, mỗi thẻ ghi số lượt đặt trong một ngày. Một thẻ rơi vào kỳ nghỉ vắng khách có thể kéo trung bình của bốn thẻ xuống mạnh. Trong chồng sáu mươi tư thẻ, ngày nghỉ ấy chiếm phần nhỏ hơn nhiều trong tổng, còn vài ngày đông bất thường có thể bù lại."),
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
fig.savefig("piles.png")`,
`1 21.79 -0.76
4 10.62 -0.35
64 2.68 -0.05`, 'python'),
    p("The array has one row per pile and one column per draw, so averaging along axis one leaves one value per pile. The loop prints the standard deviation of those averages and their skewness, a measure that becomes negative when the long tail points towards smaller numbers. Saving the figure lets you inspect the three panels after the script exits.",
      "Mảng có mỗi hàng là một chồng, mỗi cột là một lần rút, nên tính trung bình theo trục một để lại một giá trị mỗi chồng. Vòng lặp in độ lệch chuẩn của các trung bình và độ lệch hình dạng, đại lượng mang dấu âm khi đuôi dài hướng về số nhỏ. Lưu hình giúp bạn xem ba ô sau khi script kết thúc."),
    p("The one-card panel has a separate cluster of very quiet days. By four cards you can still see a long left tail, whereas the sixty-four-card panel has a rounded center and much more balanced sides. The daily values themselves keep their original distribution throughout this exercise.",
      "Ô một thẻ có một cụm riêng gồm các ngày rất vắng. Đến bốn thẻ bạn vẫn thấy đuôi trái dài, còn ô sáu mươi tư thẻ có đỉnh tròn và hai phía cân đối hơn nhiều. Bản thân số lượt đặt từng ngày vẫn giữ nguyên phân phối ban đầu suốt bài tập."),
    h("What the theorem promises",
      "Định lý đảm bảo điều gì?"),
    p("The central limit theorem explains the emerging bell shape. For independent draws from the same distribution with finite, positive variance, the distribution of the sample mean approaches a normal shape as the sample grows, once we center it and measure distances in units of its own spread. That qualification matters because the unscaled averages are also getting closer together.",
      "Định lý giới hạn trung tâm (central limit theorem) giải thích hình chuông đang hiện ra. Với các lần rút độc lập từ cùng phân phối có phương sai hữu hạn và dương, phân phối của trung bình mẫu tiến gần dạng chuẩn khi mẫu lớn dần, sau khi ta đưa tâm về không và đo khoảng cách theo đơn vị độ phân tán của chính nó. Điều kiện đổi thang đo quan trọng vì các trung bình gốc cũng đang xích lại gần nhau."),
    p("The standard deviation of an estimate across repeated samples is its standard error. For the mean in our drawing game it is σ divided by √n, where σ is the standard deviation of one draw and n counts the draws in each pile. The square root explains why moving from four to sixty-four cards cuts the standard error by a factor of four even though the work grows sixteenfold.",
      "Độ lệch chuẩn của một ước lượng qua các mẫu lặp lại gọi là sai số chuẩn (standard error). Với trung bình trong trò rút thẻ, nó bằng σ chia cho √n, trong đó σ là độ lệch chuẩn của một lần rút còn n đếm số lần rút trong mỗi chồng. Căn bậc hai giải thích vì sao tăng từ bốn lên sáu mươi tư thẻ làm sai số chuẩn giảm bốn lần dù công việc tăng mười sáu lần."),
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
      "Bạn giải thích vì sao cỡ mẫu thứ hai vẫn để lại khả năng đáng kể không gặp sự cố nào. Bạn nêu thêm thông tin cần tìm trước khi đề xuất mức nhân sự."],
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
    p("The binomial draw gives the number of incidents in each pile, saving us from generating a separate flag for every record. A thousand extra units once per thousand draws adds one unit to the expected workload, yet many samples miss that contribution altogether. A separate incident register could tell us more about the tail than ordinary days alone.",
      "Phép rút nhị thức cho số sự cố trong mỗi chồng, giúp khỏi tạo cờ riêng cho từng hồ sơ. Một nghìn đơn vị thêm vào mỗi nghìn lần rút làm khối lượng kỳ vọng tăng một đơn vị, nhưng nhiều mẫu bỏ lỡ hẳn phần đó. Sổ sự cố riêng có thể cho biết về phần đuôi nhiều hơn dữ liệu ngày thường."),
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
