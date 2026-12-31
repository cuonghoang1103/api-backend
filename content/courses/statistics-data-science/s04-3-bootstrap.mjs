import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["Room 2 at LabFlow averages four stars, which sounds promising until you learn that just five visitors voted. How far might that average move if five different people rated the room tomorrow? We’ll try resampling the forty reviews of room 6 first, then return to room 2 to see what happens when the sample is tiny.",
      "Phòng 2 của LabFlow được chấm trung bình 4 sao, nghe khá tốt cho đến khi bạn biết cả phòng chỉ có năm phiếu. Nếu ngày mai có năm khách khác đến chấm thì điểm trung bình có thể xê dịch đến đâu? Mình sẽ thử rút lại các phiếu của phòng 6, nơi có đủ 40 lượt để xem cách làm, rồi quay về phòng 2 xem điều gì xảy ra khi mẫu quá nhỏ."],
  noiDung: [
    h("A box with just the reviews we saw",
      "Hộp chỉ chứa các phiếu đã nhận"),
    p("Imagine that a visitor handed you a card with five stars and another handed you three. If you put both cards in a box and draw two without returning the first, you always get an average of four. That procedure gives you no way to explore the possibility that both visitors might have given five stars.",
      "Bạn hình dung một khách đưa thẻ năm sao còn khách khác đưa thẻ ba sao. Bỏ cả hai vào hộp rồi rút hai lần mà không trả lại thẻ đầu thì bạn luôn được trung bình bốn. Cách ấy không cho bạn khảo sát khả năng cả hai khách cùng chấm năm sao."),
    p("Return the first card before drawing again and now you can get three, four or five as the average. The middle result has two routes because either card can come first. This is the idea behind the bootstrap, introduced by Bradley Efron in 1979. It uses the observed sample as a stand-in for the population. For the original argument, consult Efron’s paper, whose title and year are the details checked here. Count paths to each mean.",
      "Bạn trả lại thẻ đầu trước khi rút tiếp thì trung bình có thể là ba, bốn hoặc năm. Kết quả ở giữa có hai cách xuất hiện vì thẻ nào cũng có thể được rút trước. Đó là ý tưởng của bootstrap, cách dùng mẫu đang có thay cho tổng thể mà Bradley Efron giới thiệu năm 1979. Nếu cần xem lập luận gốc, bạn tìm bài về bootstrap của Efron trong phần nguồn, vì ở đây mình mới đối chiếu tên bài và năm công bố. Đếm cách rút cho từng trung bình."),
    hinh({ x: [2, 6], y: [0, 3], truc: ["Mean stars", "Sao trung bình", "Ordered draws", "Số cách rút có thứ tự"], ve: [
      { cot: [[3, 1], [4, 2], [5, 1]], be: 0.6, mau: "xanh" },
      { tai: [3, 1.3], chu: "3 + 3", mau: "den" },
      { tai: [4, 2.35], chu: "3 + 5", mau: "den" },
      { tai: [4, 1.6], chu: "5 + 3", mau: "den" },
      { tai: [5, 1.3], chu: "5 + 5", mau: "den" }
    ] },
      "Illustration with two cards and replacement.", "Minh hoạ rút hai thẻ có hoàn lại."),
    p("Why is the middle bar twice as tall?", "Vì sao cột giữa cao gấp đôi?"),
    p("For the real exercise we use ratings.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " and keep one room at a time. Each resample contains as many cards as the original group, and we record its mean before starting again. A visitor can appear several times in one resample while another visitor may be absent entirely.",
      "Với bài thực hành ta dùng ratings.csv trong bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " và xét từng phòng một. Mỗi mẫu rút lại có số thẻ bằng nhóm gốc, ta ghi trung bình rồi mới bắt đầu lượt khác. Một khách có thể xuất hiện nhiều lần trong một mẫu còn khách khác có thể vắng hẳn."),
    soDo("A[Observed cards] --> B[Draw with replacement]; B --> C[Save a mean]; C --> D[Read the tails]",
      "A[Phiếu đã nhận] --> B[Rút có hoàn lại]; B --> C[Lưu trung bình]; C --> D[Đọc hai đuôi]"),
    h("Why start with room 6?",
      "Vì sao bắt đầu với phòng 6?"),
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
    p("After reading the file, <code>groupby</code> collects reviews by room and <code>size</code> counts them. Room 6 is the first to reach forty, so we take its stars and print the mean of 3.775. Inside the loop, <code>(stars,)</code> tells SciPy we have one sample and <code>np.mean</code> tells it what to compute after each draw. Both methods start at seed 45 and draw 5,000 samples, leaving the choice of endpoints as the difference between them.",
      "Đọc xong tệp, <code>groupby</code> gom phiếu theo mã phòng, còn <code>size</code> đếm số phiếu trong mỗi nhóm. Mã đầu tiên đạt mốc 40 là phòng 6, nên ta lấy riêng cột sao phòng ấy và in trung bình 3,775. Trong vòng lặp, <code>(stars,)</code> báo cho SciPy biết ta chỉ có một mẫu, còn <code>np.mean</code> nói rõ mỗi lần rút lại cần tính trung bình. Cả hai cách đều bắt đầu từ hạt giống 45 và rút 5.000 mẫu, nên chỗ khác nhau nằm ở cách chọn hai đầu khoảng."),
    p("The first method sorts the simulated means and takes the points with roughly two and a half percent of the values below and above them respectively. These are the 2.5th and 97.5th percentiles, which give the percentile interval. The printed quantiles let you check the endpoints without taking the library’s word for it.",
      "Cách đầu sắp các trung bình mô phỏng rồi lấy hai điểm sao cho khoảng hai phần trăm rưỡi giá trị nằm dưới điểm đầu và trên điểm cuối. Đó là phân vị 2,5 và 97,5 tạo nên khoảng phân vị (percentile interval). Bạn có thể kiểm tra hai đầu qua các phân vị in ra thay vì chỉ tin thư viện."),
    h("What changes when one review matters a lot?",
      "Điều gì đổi khi một phiếu có sức nặng lớn?"),
    p("Suppose most visitors give five stars and a single visitor gives one. A resample that leaves that visitor out will hit the ceiling, while several copies of the low score can pull the mean down. You can see why equal cuts at the two tails might behave differently when the estimate sits near a boundary.",
      "Giả sử hầu hết khách chấm năm sao và một người chỉ chấm một. Mẫu rút lại bỏ qua người ấy sẽ chạm trần, còn vài bản sao của điểm thấp có thể kéo trung bình xuống. Bạn thấy vì sao việc cắt đều hai đuôi có thể cho kết quả khác khi ước lượng ở sát biên."),
    p("For room 6 the percentile interval begins at 3.475 and BCa begins at 3.45, while both end at 4.05. Why did the lower endpoint move? The bias-corrected and accelerated method looks at where the original mean falls among the resampled means, then leaves each review out in turn to see whether some change the estimate much more than others. It uses both clues to choose the cutoffs instead of always trimming 2.5% from each tail. Compare the left ends.",
      "Với phòng 6, khoảng phân vị bắt đầu ở 3,475 còn BCa bắt đầu ở 3,45, dù cả hai cùng kết thúc ở 4,05. Vì sao đầu dưới dịch đi? Cách hiệu chỉnh độ chệch và gia tốc (BCa) nhìn xem trung bình gốc nằm ở đâu giữa các trung bình rút lại, rồi lần lượt bỏ từng phiếu để xem có phiếu nào làm ước lượng đổi mạnh hơn hẳn các phiếu khác. Từ hai thông tin ấy, nó chọn lại các mốc cắt thay vì luôn lấy 2,5% ở mỗi đuôi. So hai đầu trái."),
    hinh({ x: [3.3, 4.2], y: [0.45, 2.55], cao: 237, truc: ["Stars", "Sao", "", ""], ve: [
      { doan: [[4, 0.45], [4, 2.35]], mau: "xam", net: "dut" },
      { doan: [[3.475, 2], [4.05, 2]], mau: "xanh", day: 4 },
      { doan: [[3.475, 1.92], [3.475, 2.08]], mau: "xanh" },
      { doan: [[4.05, 1.92], [4.05, 2.08]], mau: "xanh" },
      { tai: [3.7625, 2.26], chu: ["Percentile", "Phân vị"], mau: "xanh" },
      { diem: [[3.775, 2]], mau: "xanh" },
      { doan: [[3.45, 1], [4.05, 1]], mau: "cam", day: 4 },
      { doan: [[3.45, 0.92], [3.45, 1.08]], mau: "cam" },
      { doan: [[4.05, 0.92], [4.05, 1.08]], mau: "cam" },
      { tai: [3.75, 1.26], chu: "BCa", mau: "cam" },
      { diem: [[3.775, 1]], mau: "cam" }
    ] },
      "Room 6 intervals around the observed mean.", "Khoảng của phòng 6 quanh trung bình quan sát."),
    p("Do both cross four stars?", "Cả hai có đi qua bốn sao không?"),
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
    p("With only two intervals on the page, the manager might assume both rooms received equally thorough reviews. Put the count and the timing of the invitation beside each interval so readers can see where the evidence is thin and who might have been missed.",
      "Nếu trên bảng chỉ có hai khoảng điểm, người quản lý dễ tưởng hai phòng được đánh giá kỹ như nhau. Ghi ngay cạnh mỗi khoảng số phiếu đã nhận và thời điểm khách được mời chấm, để người đọc thấy phòng nào có ít thông tin và ai có thể bị bỏ sót."),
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
    p("This time <code>idxmin</code> finds the room with the fewest reviews and <code>choice</code> makes 5,000 rows of five draws from 4, 4, 5, 3 and 4. After averaging each row, <code>unique</code> finds just ten distinct values and the percentiles give a range from 3.4 to 4.6. The last line removes the three-star review, raising the mean from 4 to 4.25. Replacing the five-star review with a one would cut the total by four, or 0.8 stars per visitor.",
      "Lần này <code>idxmin</code> tìm phòng ít phiếu nhất, rồi <code>choice</code> tạo 5.000 hàng, mỗi hàng có năm điểm rút từ các phiếu 4, 4, 5, 3, 4. Tính trung bình từng hàng xong, <code>unique</code> đếm được chỉ mười giá trị khác nhau, còn hai phân vị cho khoảng từ 3,4 đến 4,6. Dòng cuối bỏ phiếu ba sao, thế là trung bình từ 4 lên 4,25. Nếu thay phiếu năm sao bằng một sao, tổng sẽ giảm bốn điểm, chia cho năm người là giảm 0,8 sao."),
    p("The range from 3.4 to 4.6 looks reassuring, but with just five reviews it is too narrow. In a separate simulation with samples of five, only about 78 of every hundred nominal 95% percentile intervals covered the true mean, or 77.7%. A t interval uses the sample spread and allows for the uncertainty of estimating it from so few reviews. For room 2 it runs from 3.12 to 4.88, and in the same simulation it covered the mean 91.4% of the time.",
      "Khoảng từ 3,4 đến 4,6 trông khá yên tâm, nhưng với năm phiếu thì nó quá hẹp. Trong lần mô phỏng đối chiếu với mẫu cỡ năm, cứ 100 khoảng phân vị ghi 95% thì chỉ khoảng 78 khoảng chứa trung bình thật, cụ thể là 77,7%. Khoảng t dùng độ dao động của mẫu và tính thêm phần bất định do ít phiếu, cho hai đầu 3,12 và 4,88 với phòng 2, còn độ phủ trong cùng phép thử là 91,4%."),
    p("Even 50,000 draws would give us more rearrangements of those same five reviews. Before using room 2’s score for an award, I would ask how many visitors were invited to rate it and whether anyone who skipped the form had trouble booking.",
      "Tăng từ 5.000 lên 50.000 lần rút cũng chỉ cho mình thêm cách sắp xếp năm phiếu ấy. Trước khi dùng điểm phòng 2 để trao thưởng, mình sẽ hỏi có bao nhiêu khách được mời chấm và trong số người bỏ qua biểu mẫu có ai từng gặp sự cố khi đặt phòng không."),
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
