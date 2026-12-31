import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';

// Beta(716, 2333) theo đơn vị điểm phần trăm. Tính trên thang log để tránh tràn số.
let logC = Math.log(716 / 100);
for (let k = 1; k <= 716; k++) logC += Math.log((2332 + k) / k);
const matDo = x => Math.exp(logC + 715 * Math.log(x / 100) + 2332 * Math.log1p(-x / 100));

export const lesson = bai({
  lead: ["The booking team has a spare afternoon to redesign the confirmation screen. Before spending it, they want to know how likely the current screen is to bring back more than 22 people in every hundred. You have ten pilot users and a much larger trial on the way. By the end of this lesson you can give the team a probability, explain where it came from and show what would make you change your mind.","Đội đặt phòng còn trống một buổi chiều để sửa màn hình xác nhận. Trước khi dành thời gian cho việc ấy, họ muốn biết khả năng màn hình hiện tại kéo được hơn 22 người quay lại trên mỗi trăm người là bao nhiêu. Bạn có kết quả thử trên mười người và sắp nhận được dữ liệu của đợt thử lớn hơn nhiều. Học xong bài này, bạn có thể đưa ra một xác suất, giải thích nó đến từ đâu và nói rõ điều gì sẽ khiến bạn đổi ý."],
  noiDung: [
    h("What would you bet on before the first booking?",
      "Trước lượt đặt đầu tiên, bạn nghiêng về con số nào?"),
    p("Where would you start before anyone tries the screen? Lay out a hundred counters along a scale from zero to one hundred percent, with each counter marking a plausible return rate. If similar screens brought back one visitor in five, you would probably put quite a few counters near twenty percent.",
      "Chưa có ai dùng màn hình mới, bạn lấy gì để trả lời đội đặt phòng? Thử rải một trăm quân cờ dọc thước đo từ 0 đến 100%, mỗi quân đánh dấu một tỷ lệ quay lại mà bạn cho là có thể xảy ra. Nếu các màn hình trước thường kéo được một người trong năm người quay lại, hẳn bạn sẽ xếp nhiều quân quanh mốc 20%."),
    p("That stack of counters represents a <strong>prior</strong>, a description of your uncertainty before you see this particular set of results. Say the team expects roughly one return in five but has little evidence about the new screen. You might give a rate of thirty percent a decent chance while treating ninety percent as a surprise.",
      "Cách xếp quân ấy diễn tả <strong>phân phối tiên nghiệm</strong> (prior), tức mức độ bất định của bạn trước khi xem kết quả đợt thử này. Giả sử đội dự tính cứ năm người thì có một người quay lại nhưng còn ít bằng chứng về màn hình mới. Bạn có thể thấy tỷ lệ ba mươi phần trăm khá hợp lý, còn chín mươi phần trăm thì đáng ngạc nhiên."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["includes experiment.csv. Here a return means a one in booked_again, and every person contributes one yes or no. We will use only the new screen for now, because the question concerns its absolute rate rather than the improvement over the old screen.","có tệp experiment.csv. Ở đây, người quay lại có giá trị một trong cột booked_again, mỗi người góp một câu trả lời có hoặc không. Ta tạm dùng riêng màn hình mới vì đội đang hỏi về tỷ lệ của chính màn hình này."][i])),
    soDo(`A[Possible rates] --> B[How well each explains the count]
  B --> C[Updated rates]
  C --> D[Chance of clearing the target]`,
      `A[Các tỷ lệ có thể] --> B[Mỗi tỷ lệ giải thích số lượt ra sao]
  B --> C[Cập nhật tỷ lệ]
  C --> D[Khả năng vượt mục tiêu]`),
    h("Why three returns change the picture",
      "Vì sao ba người quay lại làm bạn đổi ý?"),
    p("Try making ten bookings with a bag of ten balls, replacing the ball after each draw. With two green balls, three greens in ten draws feels quite plausible. Fill the bag with nine greens and you would need a very unusual run of red balls to see that same result.",
      "Bạn thử mô phỏng mười lượt đặt bằng túi mười viên bi, rút xong lại bỏ bi vào túi. Nếu có hai viên xanh thì rút được ba lần xanh trong mười lần nghe khá hợp lý. Nếu túi có tới chín viên xanh, bạn phải gặp một chuỗi bi đỏ rất hiếm mới thấy đúng kết quả ấy."),
    p("Keep the three green draws fixed and change the contents of the bag. Three green balls give the best chance of seeing exactly that result, while two give about three quarters of that chance. Looking at the probability of the same observation as a function of the proposed rate gives us the <strong>likelihood</strong>.",
      "Cứ giữ nguyên kết quả ba lần xanh, rồi thử thay số bi xanh trong túi. Túi có ba viên xanh cho cơ hội rút đúng ba lần xanh cao nhất, còn túi có hai viên vẫn cho cơ hội bằng khoảng ba phần tư mức ấy. Khi nhìn xác suất của cùng một kết quả theo từng tỷ lệ giả định như vậy, ta đang đọc <strong>hàm hợp lý</strong> (likelihood)."),
    p("Now imagine copying each counter in proportion to that likelihood and rescaling the resulting piles so they add up to one whole. The resulting distribution is the <strong>posterior</strong>, your uncertainty after seeing the evidence. The rescaling step turns relative support into probabilities you can use in a decision.",
      "Giờ bạn hình dung mình nhân bản từng quân cờ theo mức hợp lý đó rồi chia lại các đống quân sao cho tổng trọng lượng bằng một. Phân phối thu được là <strong>phân phối hậu nghiệm</strong> (posterior), diễn tả điều bạn còn chưa chắc sau khi xem bằng chứng. Bước chia lại giúp chuyển mức ủng hộ tương đối thành xác suất dùng được khi ra quyết định."),
    p("If you want to see why the rescaling works, revisit lesson 8.3 of Math for ML through the link below. Here we will use a choice of prior that makes the update as simple as adding two counts. You can check the answer by drawing rates instead of doing integration by hand.",
      "Muốn hiểu vì sao phép chia ấy có tác dụng, bạn có thể xem lại bài 8.3 của khoá Toán cho Machine Learning qua đường dẫn cuối bài. Ở đây ta chọn một dạng tiên nghiệm cho phép cập nhật bằng cách cộng hai số đếm. Bạn có thể kiểm tra kết quả bằng cách rút thử nhiều tỷ lệ."),
    h("Two numbers to carry forward",
      "Hai con số cần mang sang đợt sau"),
    p("Suppose you want the counters centered on a rate of one in five, with plenty of room for surprises. Give returns two parts and misses eight, so the mean is two out of ten. The <strong>Beta distribution</strong> uses these positive settings, a and b, to spread probability between zero and one with mean a divided by the sum of a and b.",
      "Lúc xếp quân, bạn muốn đặt trọng tâm ở một phần năm nhưng vẫn chừa chỗ cho bất ngờ. Thử lấy hai phần cho người quay lại và tám phần cho người vắng, khi ấy trung bình là hai chia mười. <strong>Phân phối Beta</strong> dùng hai số dương ấy làm tham số a và b để trải xác suất trên đoạn từ không đến một, với trung bình bằng a chia cho tổng a và b."),
    p("Think of those settings as a starting weight of two returns and eight misses. They express a judgement about similar screens, so keep them separate from the actual user counts. Doubling both weights keeps the same mean and makes the prior more reluctant to move.",
      "Bạn có thể hình dung hai tham số ấy như trọng lượng ban đầu tương đương hai người quay lại và tám người vắng. Chúng thể hiện nhận định về những màn hình tương tự, vì vậy cần ghi riêng với số người đã quan sát. Nhân đôi cả hai trọng lượng thì trung bình giữ nguyên, còn tiên nghiệm khó thay đổi hơn."),
    p("For independent users with a common rate, the count of returns in a fixed number of trials follows a <strong>Binomial distribution</strong>. This particular pairing is convenient because the posterior is also Beta. Add the number of returns to a and the number of misses to b.",
      "Khi mỗi người có cùng xác suất quay lại và các kết quả độc lập, số người quay lại trong một nhóm có cỡ cố định tuân theo <strong>phân phối nhị thức</strong> (Binomial). Cặp phân phối này tiện ở chỗ hậu nghiệm vẫn là Beta. Bạn cộng số người quay lại vào a và số người vắng vào b."),
    p("With three returns in ten, that gives five and fifteen, so the new mean is one quarter. The data alone suggest three tenths, and the earlier expectation pulls the answer back toward one fifth. What happens when thousands of people have tried the screen?",
      "Ba trong mười người quay lại thì hai tham số mới là năm và mười lăm, cho trung bình một phần tư. Riêng dữ liệu gợi ý ba phần mười, còn kỳ vọng ban đầu kéo kết quả về phía một phần năm. Vậy khi đã có hàng nghìn người thử màn hình thì sao?"),
    p('Follow the peaks after three returns.', 'Nhìn hai đỉnh sau ba lượt quay lại.'),
    hinh({
      x: [0, 1], y: [0, 5], truc: ['Return rate', 'Tỷ lệ quay lại', 'Density', 'Mật độ'],
      ve: [
        { ham: x => 72 * x * (1 - x) ** 7, chu: ['Prior', 'Tiên nghiệm'], nhanO: .12, net: 'dut' },
        { ham: x => 58140 * x ** 4 * (1 - x) ** 14, chu: ['Posterior', 'Hậu nghiệm'], nhanO: .35, lech: [46, -6], mau: 'cam' },
      ],
    },
      'The dashed Beta(2, 8) prior updates to Beta(5, 15).', 'Đường đứt Beta(2, 8) cập nhật thành đường liền Beta(5, 15).'),
    p('The peak moves right. Is it at the mean?', 'Đỉnh dịch sang phải. Nó có trùng với trung bình không?'),
    chay(`import pandas as pd
from scipy.stats import beta
d = pd.read_csv("experiment.csv")
y = d.loc[d.variant == "new", "booked_again"]
k, n = int(y.sum()), len(y)
a, b = 2 + k, 8 + n - k
post = beta(a, b)
print(k, n, a, b)
print(f"{post.mean():.4f}", post.ppf([.025, .975]).round(4))
print(f"{post.sf(.22):.4f}")`,
      `714 3039 716 2333
0.2348 [0.22 0.25]
0.9746`, 'python'),
    h("Reading the output aloud",
      "Đọc lần lượt kết quả"),
    p("The first line imports the table reader and the second brings in the Beta distribution. Read the file, select the new screen and keep its return flags. Summing flags gives k, the number of returns, and counting rows gives n, the number of people.",
      "Dòng đầu nạp thư viện đọc bảng, dòng thứ hai lấy phân phối Beta. Bạn đọc tệp, chọn màn hình mới rồi lấy cột đánh dấu người quay lại. Cộng các cờ cho k là số người quay lại, còn đếm hàng cho n là tổng số người."),
    p("The next line adds 714 returns to two and 2,325 misses to eight. The object post now represents the entire updated distribution, so the first print can show the counts and both settings. The second print displays the mean and the two rates that leave 2.5 percent of the probability on either side.",
      "Dòng tiếp theo cộng 714 người quay lại vào hai và 2.325 người vắng vào tám. Biến post giữ cả phân phối đã cập nhật, nên bạn có thể in số đếm cùng hai tham số rồi hỏi tiếp về trung bình. Hai mốc ở cuối dòng thứ hai chừa lại mỗi phía 2,5 phần trăm xác suất."),
    p("Those endpoints enclose a 95% <strong>credible interval</strong>. Given the prior, model and observations, the rate has a 95% probability of lying inside it. The endpoints round to 22% and 25%, so use the full distribution to answer the question about crossing exactly 22%.",
      "Giữa hai mốc ấy là <strong>khoảng khả tín</strong> (credible interval) 95%. Với tiên nghiệm, mô hình và dữ liệu vừa dùng, bạn có thể nói xác suất tỷ lệ quay lại nằm trong khoảng ấy là 95%. Hai đầu mút làm tròn thành 22% và 25%, nên nếu muốn biết khả năng vượt đúng 22% thì phải quay lại phân phối chưa làm tròn."),
    p("The last line uses the survival function, which returns the probability above a cutoff. The result is about 97.5 percent for a rate above 22 percent. That gives the team a way to discuss the redesign alongside its other priorities.",
      "Dòng cuối gọi hàm tính xác suất nằm trên một ngưỡng (survival function). Kết quả cho biết khả năng tỷ lệ vượt 22 phần trăm vào khoảng 97,5 phần trăm. Giờ đội có thể cân nhắc việc sửa màn hình cùng những việc đang chờ khác."),
    p('Look right of the dashed line.', 'Nhìn sang phải vạch đứt.'),
    hinh({
      x: [20, 27], y: [0, .6], truc: ['Return rate (%)', 'Tỷ lệ quay lại (%)', 'Density per point', 'Mật độ mỗi điểm %'],
      ve: [
        { vung: [[22, 0], ...Array.from({ length: 101 }, (_, i) => [22 + i / 20, matDo(22 + i / 20)]), [27, 0]] },
        { ham: matDo },
        { doan: [[22, 0], [22, .48]], net: 'dut', mau: 'cam', chu: '22%', lech: [-24, 0] },
      ],
    },
      'Detail of Beta(716, 2333) above the target, shaded up to 27%.', 'Phóng to Beta(716, 2333), tô phần vượt mục tiêu tới 27%.'),
    p('The area beyond 22% gives the probability. Count the tiny tail off the page too.', 'Diện tích bên phải 22% cho xác suất cần tìm. Nhớ tính cả đuôi rất nhỏ ngoài khung.'),
    loi("People sometimes enter 22 because the target is written as 22 percent. The distribution lives between zero and one, so the program returns zero and the team may abandon a working screen. Convert the target to a fraction before asking for the tail probability.",
      "Có người nhập 22 vì mục tiêu ghi là 22 phần trăm. Phân phối chỉ trải từ không đến một nên chương trình trả về số không, khiến đội có thể bỏ một màn hình đang hoạt động tốt. Bạn đổi mục tiêu thành số thập phân trước khi tính xác suất ở phần đuôi."),
    h("What that probability buys you",
      "Dùng xác suất ấy để quyết định"),
    p("A manager might reserve the afternoon for a different task if the chance of clearing the target exceeds 95 percent. That rule expresses a tolerance for the risk of missing the target. Another team facing a costly failure could reasonably require more evidence.",
      "Người quản lý có thể dành buổi chiều cho việc khác nếu khả năng vượt mục tiêu cao hơn 95 phần trăm. Quy tắc ấy thể hiện mức rủi ro đội sẵn lòng chấp nhận khi hụt mục tiêu. Đội chịu hậu quả nặng hơn nếu thất bại có thể đòi hỏi thêm bằng chứng."),
    p("The model assumes a stable population and one independent outcome per user. If the pilot invited only regulars, its rate could be much higher than the one for the next wave of newcomers. In that case, collect a representative sample or model the two populations separately before using the result.",
      "Mô hình giả định nhóm người dùng ổn định và mỗi người góp một kết quả độc lập. Nếu đợt thử nhỏ chỉ mời khách quen, tỷ lệ của họ có thể cao hơn hẳn tỷ lệ của những người mới sắp đến. Khi đó, bạn cần lấy mẫu đại diện hoặc mô hình hoá riêng hai nhóm trước khi dùng kết quả.")
  ],
  may: true,
  phut: 25,
  viec: [
    ["Start a fresh script and compare the pilot of three returns in ten with the new screen in the full file. Check the counts against your first run and write down which interval you expect to be wider.","Mở tệp mã mới, so đợt thử có ba người quay lại trong mười người với màn hình mới trong tệp đầy đủ. Đối chiếu số đếm với lần chạy đầu rồi ghi trước khoảng nào bạn nghĩ sẽ rộng hơn."],
    ["Draw 100,000 plausible rates from each posterior with a fixed seed. Estimate the middle 95 percent and the share above 22 percent, then run the script again to check reproducibility.","Rút 100.000 tỷ lệ có thể từ mỗi hậu nghiệm với hạt giống cố định. Ước lượng đoạn giữa chứa 95% xác suất và phần tỷ lệ vượt 22%, sau đó chạy lại để kiểm tra khả năng tái lập."],
    ["Write two sentences for the team about whether to spend the afternoon on the redesign. Explain why the pilot and the full trial could lead to different decisions even though both observed rates exceed the target.","Viết hai câu cho đội về việc có nên dành buổi chiều để sửa màn hình. Giải thích vì sao hai đợt thử có thể dẫn tới quyết định khác nhau dù cả hai tỷ lệ quan sát đều vượt mục tiêu."]
  ],
  giai: [
    chay(`import numpy as np
from scipy.stats import beta
rng = np.random.default_rng(71)
for k, n in [(3, 10), (714, 3039)]:
    draws = rng.beta(2 + k, 8 + n - k, 100000)
    print(n, np.quantile(draws, [.025, .975]).round(4),
          round(float((draws > .22).mean()), 4))`,
      `10 [0.0913 0.4553] 0.5883
3039 [0.22   0.2501] 0.9752`, 'python'),
    p("The generator starts at seed 71 and advances between the two cases. Each draw is a possible underlying rate, and comparing it with the target produces a flag whose average estimates the desired probability. Quantiles pick the endpoints after sorting the draws.",
      "Bộ sinh bắt đầu từ hạt giống 71 rồi tiếp tục chạy giữa hai trường hợp. Mỗi lần rút cho một tỷ lệ nền có thể có, phép so với mục tiêu tạo ra cờ để lấy trung bình và ước lượng xác suất cần tìm. Các phân vị chọn hai đầu mút sau khi sắp xếp mẫu."),
    p("The pilot leaves room for rates from about nine to forty-six percent. Its chance of clearing the target is only about 59 percent, so I would wait for more evidence. With the full trial I would free up the afternoon under the agreed rule.",
      "Đợt thử nhỏ còn để ngỏ các tỷ lệ từ khoảng chín đến bốn mươi sáu phần trăm. Khả năng vượt mục tiêu chỉ khoảng 59% nên tôi sẽ chờ thêm bằng chứng. Với đợt thử đầy đủ, tôi sẽ dành buổi chiều cho việc khác theo quy tắc đã thống nhất."),
    p("The simulated answer differs slightly from the direct calculation because we drew a finite number of rates. If you increase the number of draws, the simulation error generally shrinks, while the uncertainty about the actual rate stays put.",
      "Kết quả mô phỏng hơi khác phép tính trực tiếp vì ta chỉ rút hữu hạn lần. Khi tăng số lần rút, sai số mô phỏng thường giảm, còn độ bất định về tỷ lệ thật vẫn ở đó.")
  ],
  tuKiem: [
    [["What does a prior of two and eight say about the mean?","Tiên nghiệm có hai tham số hai và tám cho trung bình bao nhiêu?"],["It puts the mean at two out of ten, or twenty percent. The sum of the settings also says how much weight that expectation carries into the update.","Trung bình là hai trên mười, tức hai mươi phần trăm. Tổng hai tham số còn cho biết trọng lượng của kỳ vọng ấy khi cập nhật."]],
    [["Where do the 2,325 misses come from?","Số 2.325 người vắng từ đâu ra?"],["Subtract the 714 returns from the 3,039 people assigned to the new screen. Each of those remaining people contributes one miss under the stated definition.","Bạn trừ 714 người quay lại khỏi 3.039 người được chia vào màn hình mới. Theo định nghĩa đã chọn, mỗi người còn lại góp một lần vắng."]],
    [["Why do you need the likelihood?","Vì sao cần hàm hợp lý?"],["It tells you which proposed rates would make the observed count plausible. Without that information you would simply keep your original distribution.","Nó cho biết tỷ lệ giả định nào khiến số đếm quan sát được trở nên hợp lý. Thiếu thông tin ấy thì bạn chỉ giữ nguyên phân phối ban đầu."]],
    [["Could the interval describe tomorrow’s observed percentage?","Khoảng này có mô tả tỷ lệ quan sát ngày mai được không?"],["It describes the underlying rate in this model. A fresh sample adds variation from the particular people who happen to return, so forecasting a count requires another step.","Nó mô tả tỷ lệ nền trong mô hình. Mẫu mới còn dao động theo những người tình cờ quay lại, nên muốn dự báo số đếm bạn cần thêm một bước."]]
  ],
  phongVan: [
    [["How would you defend your prior to a skeptical colleague?","Bạn bảo vệ lựa chọn tiên nghiệm trước đồng nghiệp hoài nghi thế nào?"],["“I would show them what rates it makes plausible before we open the file. Then I would repeat the calculation with a weaker prior and a more skeptical one, so we can see whether our decision depends on that judgement.”","“Em sẽ cho họ xem những tỷ lệ mà tiên nghiệm coi là hợp lý trước khi mở tệp. Sau đó em tính lại với một tiên nghiệm yếu hơn và một tiên nghiệm dè dặt hơn để xem quyết định có phụ thuộc vào nhận định ấy không.”"]],
    [["Does the 97.5 percent figure prove the new screen beats the old one?","Con số 97,5% có chứng minh màn hình mới thắng màn hình cũ không?"],["“I would need the old screen’s results for that comparison. Here I have measured the chance of beating a fixed target, which could be lower than the old screen’s own rate.”","“Em cần kết quả của màn hình cũ để so sánh. Ở đây em mới đo khả năng vượt một mục tiêu cố định, mà mục tiêu ấy có thể thấp hơn tỷ lệ của chính màn hình cũ.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-7-2-pymc', "7.2 — Probabilistic programming with PyMC", "7.2 — Lập trình xác suất với PyMC"),
  lien: [
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
