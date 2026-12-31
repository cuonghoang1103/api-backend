import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["LabFlow has a room with a glowing average rating and only a handful of reviews. The operations lead wants to know how much that average might change if different visitors filled in the form. You’ll use the reviews to imitate fresh samples, compare two ways of drawing an interval, and explain why even a beautifully narrow interval can be a warning sign.",
      "LabFlow có một phòng được chấm điểm rất cao nhưng chỉ nhận vài lượt đánh giá. Người phụ trách vận hành muốn biết trung bình ấy có thể đổi bao nhiêu nếu những khách khác điền phiếu. Bạn sẽ dùng các phiếu hiện có để mô phỏng mẫu mới, so hai cách dựng khoảng và giải thích vì sao ngay cả khoảng rất hẹp cũng có thể là dấu hiệu đáng ngờ."],
  noiDung: [
    h("A box with just the reviews we saw",
      "Hộp chỉ chứa các phiếu đã nhận"),
    p("Imagine that a visitor handed you a card with five stars and another handed you three. If you put both cards in a box and draw two without returning the first, you always get an average of four. That procedure gives you no way to explore the possibility that both visitors might have given five stars.",
      "Bạn hình dung một khách đưa thẻ năm sao còn khách khác đưa thẻ ba sao. Bỏ cả hai vào hộp rồi rút hai lần mà không trả lại thẻ đầu thì bạn luôn được trung bình bốn. Cách ấy không cho bạn khảo sát khả năng cả hai khách cùng chấm năm sao."),
    p("Return the first card before drawing again and now you can get three, four or five as the average. The middle result has two routes because either card can come first. This little experiment illustrates the bootstrap, a method introduced by Bradley Efron in 1979 that uses the observed sample as a stand-in for the population.",
      "Bạn trả lại thẻ đầu trước khi rút tiếp thì trung bình có thể là ba, bốn hoặc năm. Kết quả ở giữa có hai cách xuất hiện vì thẻ nào cũng có thể được rút trước. Thử nghiệm nhỏ này minh hoạ bootstrap, phương pháp Bradley Efron giới thiệu năm 1979 dùng mẫu quan sát thay cho tổng thể."),
    p("For the real exercise we use ratings.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " and keep one room at a time. Each resample contains as many cards as the original group, and we record its mean before starting again. A visitor can appear several times in one resample while another visitor may be absent entirely.",
      "Với bài thực hành ta dùng ratings.csv trong bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " và xét từng phòng một. Mỗi mẫu rút lại có số thẻ bằng nhóm gốc, ta ghi trung bình rồi mới bắt đầu lượt khác. Một khách có thể xuất hiện nhiều lần trong một mẫu còn khách khác có thể vắng hẳn."),
    soDo("A[Observed cards] --> B[Draw with replacement]; B --> C[Save a mean]; C --> D[Read the tails]",
      "A[Phiếu đã nhận] --> B[Rút có hoàn lại]; B --> C[Lưu trung bình]; C --> D[Đọc hai đuôi]"),
    h("Pick a room with enough variation",
      "Chọn phòng có đủ độ biến thiên"),
    p("We’ll take the first room in numerical order with at least forty reviews. This rule uses the number of reviews alone, so the data analyst has no incentive to pick whichever room looks most impressive. The script prints the number of reviews, the original average and two intervals you can compare against the simulated distribution.",
      "Ta lấy phòng đầu tiên theo thứ tự mã có ít nhất bốn mươi phiếu. Quy tắc chỉ dùng số phiếu nên người phân tích không có động cơ chọn phòng trông nổi bật nhất. Script in số phiếu, trung bình gốc và hai khoảng để bạn đối chiếu với phân phối mô phỏng."),
    chay(`import numpy as np
import pandas as pd
from scipy.stats import bootstrap

ratings = pd.read_csv("ratings.csv")
counts = ratings.groupby("lab_id").size()
room = counts[counts >= 40].index[0]
stars = ratings.loc[ratings.lab_id == room, "stars"].to_numpy()
print(room, len(stars), round(stars.mean(), 3))
for method in ("percentile", "BCa"):
    result = bootstrap((stars,), np.mean, method=method,
                       n_resamples=5000, rng=np.random.default_rng(45))
    print(method, np.round(result.confidence_interval, 3))
    if method == "percentile":
        print(np.percentile(result.bootstrap_distribution, [2.5, 97.5]).round(3))`,
`6 40 3.775
percentile [3.475 4.05 ]
[3.475 4.05 ]
BCa [3.45 4.05]`, 'python'),
    p("The count for each room comes from groupby and size. The tuple containing one array tells SciPy that we have a single sample, and the statistic passed to bootstrap is the NumPy mean. We restart the random generator with the same seed for both methods so that differences in the endpoints reflect the interval rule rather than a fresh set of draws.",
      "Số phiếu mỗi phòng lấy từ groupby và size. Bộ giá trị chứa một mảng báo cho SciPy rằng ta có một mẫu, còn thống kê truyền vào bootstrap là trung bình NumPy. Ta khởi động lại bộ sinh với cùng hạt giống cho cả hai phương pháp để chênh lệch ở hai đầu phản ánh quy tắc dựng khoảng thay vì một bộ mẫu mới."),
    p("The first method sorts the simulated means and takes the points with roughly two and a half percent of the values below and above them respectively. These are the 2.5th and 97.5th percentiles, which give the percentile interval. The printed quantiles let you check the endpoints without taking the library’s word for it.",
      "Cách đầu sắp các trung bình mô phỏng rồi lấy hai điểm sao cho khoảng hai phần trăm rưỡi giá trị nằm dưới điểm đầu và trên điểm cuối. Đó là phân vị 2,5 và 97,5 tạo nên khoảng phân vị (percentile interval). Bạn có thể kiểm tra hai đầu qua các phân vị in ra thay vì chỉ tin thư viện."),
    h("What changes when one review matters a lot?",
      "Điều gì đổi khi một phiếu có sức nặng lớn?"),
    p("Suppose most visitors give five stars and a single visitor gives one. A resample that leaves that visitor out will hit the ceiling, while several copies of the low score can pull the mean down. You can see why equal cuts at the two tails might behave differently when the estimate sits near a boundary.",
      "Giả sử hầu hết khách chấm năm sao và một người chỉ chấm một. Mẫu rút lại bỏ qua người ấy sẽ chạm trần, còn vài bản sao của điểm thấp có thể kéo trung bình xuống. Bạn thấy vì sao việc cắt đều hai đuôi có thể cho kết quả khác khi ước lượng ở sát biên."),
    p("The bias-corrected and accelerated interval, usually called BCa, adjusts which percentiles to use. One adjustment looks at where the observed estimate falls among the bootstrap estimates. Another examines how the estimate changes when each original observation is left out in turn, so the method can account for changes in the variability of the estimate.",
      "Khoảng hiệu chỉnh độ chệch và gia tốc (bias-corrected and accelerated, viết tắt BCa) điều chỉnh các phân vị cần lấy. Một phần xét vị trí của ước lượng gốc giữa các ước lượng bootstrap. Phần kia xem ước lượng đổi thế nào khi lần lượt bỏ từng quan sát gốc để tính đến sự thay đổi độ biến thiên của ước lượng."),
    p("The leave-one-out calculation is called the jackknife. For a mean it gives you an easy way to discover whether one card is doing most of the work. If all the cards show five stars, every resample and every leave-one-out mean is five, so the adjustment can become undefined and the percentile interval collapses to a point.",
      "Phép tính lần lượt bỏ một quan sát gọi là jackknife. Với trung bình, đó là cách dễ phát hiện một thẻ đang chi phối kết quả đến đâu. Nếu mọi thẻ đều ghi năm sao thì mọi mẫu rút lại và mọi trung bình khi bỏ một thẻ đều bằng năm, nên phần hiệu chỉnh có thể không xác định và khoảng phân vị co thành một điểm."),
    h("What the endpoints tell the operations lead",
      "Hai đầu khoảng nói gì với người vận hành?"),
    p("Room six has forty reviews and an average just under four stars. The two methods agree on the upper endpoint and differ by only a small fraction of a star at the lower end. If the lead had proposed a threshold of four stars for a quality award, both intervals would leave considerable doubt about which side of the threshold the underlying average falls on.",
      "Phòng sáu có bốn mươi phiếu và trung bình ngay dưới bốn sao. Hai cách cho cùng đầu trên và chỉ khác nhau một phần nhỏ của một sao ở đầu dưới. Nếu người phụ trách đề xuất ngưỡng bốn sao để trao thưởng chất lượng thì cả hai khoảng đều để ngỏ khả năng trung bình thực nằm ở bên nào của ngưỡng."),
    p("A useful follow-up is to ask how many visitors were invited to review the room. Suppose a form appeared only after a successful booking and the people who walked away in frustration never saw it. The resampled reviews might describe the experience of those who finished the process reasonably well while missing the experience that matters most to the team.",
      "Câu hỏi tiếp theo là có bao nhiêu khách được mời đánh giá phòng. Giả sử biểu mẫu chỉ hiện sau khi đặt thành công, còn người bực mình bỏ đi chưa từng thấy nó. Các phiếu rút lại có thể mô tả khá tốt trải nghiệm của người hoàn tất quy trình mà bỏ qua đúng trải nghiệm nhóm cần tìm hiểu nhất."),
    p("The distinction also matters when choosing a statistic. A manager who wants to know how often visitors report serious trouble could count the share of reviews with one or two stars instead of averaging all the ratings. The same resampling procedure can estimate uncertainty for that share, although a room with no low scores will expose the same problem of missing variation.",
      "Điều này còn ảnh hưởng đến cách chọn thống kê. Quản lý muốn biết khách gặp rắc rối nghiêm trọng thường xuyên đến đâu có thể đếm tỷ lệ phiếu một hoặc hai sao thay vì lấy trung bình mọi điểm. Cách rút lại ấy vẫn ước lượng được độ bất định cho tỷ lệ, nhưng phòng chưa có điểm thấp nào sẽ gặp lại vấn đề thiếu biến thiên."),
    p("For a first report, keep the original count beside the interval so readers can see how much information went into each estimate. A short sentence about how the reviews were collected will help them judge whether the comparison applies to their decision.",
      "Trong báo cáo đầu tiên, bạn để số phiếu gốc cạnh khoảng để người đọc biết mỗi ước lượng dựa trên bao nhiêu thông tin. Một câu về cách thu phiếu sẽ giúp họ xem phép so sánh có phù hợp với quyết định của mình không."),
    loi("A colleague draws ten thousand resamples from three perfect reviews and declares the room certain to keep its rating. Reusing the same cards cannot reveal scores from visitors who never filled in the form. The narrow result describes the diversity of the evidence you had, which in this case was zero.",
      "Đồng nghiệp rút lại mười nghìn mẫu từ ba phiếu điểm tuyệt đối rồi khẳng định phòng chắc chắn giữ được điểm. Dùng lại cùng các thẻ không thể tiết lộ điểm của khách chưa từng điền phiếu. Kết quả hẹp phản ánh mức đa dạng của bằng chứng đang có, ở đây bằng không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Find the room with the fewest reviews, breaking ties by the smallest identifier. Before running the calculation, write down how much a one-star review could change that room’s average if it replaced a five-star review.",
      "Tìm phòng có ít phiếu nhất, nếu bằng nhau thì lấy mã nhỏ nhất. Trước khi tính, bạn ghi lại một phiếu một sao có thể làm trung bình đổi bao nhiêu nếu thay cho phiếu năm sao."],
    ["Build the percentile interval yourself with NumPy. Print the actual scores and the number of distinct simulated means, then remove one low review and check how the estimate moves.",
      "Tự dựng khoảng phân vị bằng NumPy. Bạn in các điểm thực tế và số trung bình mô phỏng khác nhau, sau đó bỏ một phiếu điểm thấp rồi xem ước lượng dịch chuyển thế nào."],
    ["Write a note for the operations lead explaining what you would need to know about the response process before treating the interval as evidence about all visitors.",
      "Bạn viết lời nhắn cho người vận hành, nêu điều cần biết về quá trình trả lời trước khi coi khoảng này là bằng chứng về mọi khách."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

ratings = pd.read_csv("ratings.csv")
room = ratings.groupby("lab_id").size().idxmin()
scores = ratings.loc[ratings.lab_id == room, "stars"].to_numpy()
draws = np.random.default_rng(46).choice(scores, (5000, len(scores)))
means = draws.mean(axis=1)
print(room, scores)
print(np.unique(means).size, np.percentile(means, [2.5, 97.5]).round(3))
print(round(scores.mean(), 3), np.delete(scores, scores.argmin()).mean())`,
`2 [4 4 5 3 4]
10 [3.4 4.6]
4.0 4.25`, 'python'),
    p("The first selection uses the smallest count and keeps the first identifier in sorted order. The array of draws has one row per simulated visit group, and the last line removes just one minimum even if several cards share that score. Replacing a five with a one would subtract four divided by the original number of reviews from the mean.",
      "Phép chọn đầu tìm số phiếu nhỏ nhất và giữ mã đầu tiên theo thứ tự tăng. Mảng rút có mỗi hàng là một nhóm khách mô phỏng, còn dòng cuối chỉ bỏ một điểm thấp nhất dù có nhiều phiếu đồng điểm. Thay năm bằng một sẽ làm trung bình giảm bốn chia cho số phiếu ban đầu."),
  ],
  tuKiem: [
    [["Why keep the original sample size?","Vì sao giữ cỡ mẫu gốc?"], ["We want to imitate the variation of an estimate built from that many reviews. Drawing a much larger group would generally make the means look artificially stable.","Ta muốn mô phỏng độ dao động của ước lượng từ đúng số phiếu ấy. Rút nhóm lớn hơn nhiều thường khiến trung bình trông ổn định giả tạo."]],
    [["Can a resample contain a new score?","Mẫu rút lại có điểm mới được không?"], ["Every card comes from the observed box. The combinations can be new, but the individual values must already be present.","Mỗi thẻ đều đến từ hộp đã quan sát. Tổ hợp có thể mới nhưng từng giá trị phải có sẵn."]],
    [["What does BCa adjust?","BCa điều chỉnh gì?"], ["It changes the percentile cutoffs using the observed estimate’s position and its sensitivity to deleting individual observations. These adjustments can move the two endpoints by different amounts.","Nó đổi mốc phân vị theo vị trí ước lượng gốc và độ nhạy khi bỏ từng quan sát. Hai đầu khoảng có thể dịch chuyển khác nhau."]],
    [["What if visitors rate several rooms?","Nếu khách chấm nhiều phòng thì sao?"], ["Reviews from one visitor may share a personal scoring habit. A comparison across rooms may need to resample whole visitors and preserve their related reviews.","Các phiếu cùng khách có thể chia sẻ thói quen chấm điểm. Khi so phòng, bạn có thể cần rút lại cả khách và giữ các phiếu liên quan với nhau."]],
  ],
  phongVan: [
    [["Would you publish the room ranking?","Bạn có công bố bảng xếp hạng phòng không?"], ["“I’d show the review counts and uncertainty first. If the top room has very few reviews, I’d check who responded and collect more evidence before using its rank to allocate resources.”","“Em sẽ trình bày số phiếu và độ bất định trước. Nếu phòng đứng đầu có rất ít phiếu, em sẽ xem ai đã trả lời và thu thêm bằng chứng trước khi dùng thứ hạng để phân bổ nguồn lực.”"]],
    [["Why use a bootstrap for a mean?","Vì sao dùng bootstrap cho trung bình?"], ["“It lets me inspect how the estimate behaves under repeated sampling and see the effect of a few unusual scores. I’d compare it with a conventional interval and investigate a large disagreement.”","“Em xem được ước lượng hoạt động ra sao khi lấy mẫu lặp lại và vài điểm bất thường ảnh hưởng thế nào. Em sẽ so với khoảng thông thường rồi tìm nguyên nhân nếu hai kết quả khác nhau nhiều.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-4-4-khoang-tin-cay", "4.4 — Confidence intervals: what \"95%\" really means", "4.4 — Khoảng tin cậy: \"95%\" thật ra nghĩa là gì"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
