import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { thuoc, daySo } from './_hinh.mjs';

export const lesson = bai({
  lead: ["A colleague has added a second booking screen and wants to model both screens together. Before you trust a computer to handle the more complex version, you need a case where you already know the answer. You will build that test case in PyMC, examine two runs with ArviZ and decide whether the samples are good enough to report.","Đồng nghiệp vừa thêm một màn hình đặt phòng và muốn mô hình hoá cả hai màn hình cùng lúc. Trước khi giao bài toán phức tạp cho máy, bạn cần một trường hợp đã biết đáp án. Bạn sẽ dựng trường hợp ấy bằng PyMC, xem hai chuỗi kết quả với ArviZ rồi quyết định mẫu đã đủ tốt để báo cáo chưa."],
  noiDung: [
    h("Write down how the file could have come about",
      "Viết lại cách dữ liệu có thể được sinh ra"),
    p("Imagine a technician setting a dial to an unknown return rate before the first visitor arrives. Each visitor then draws a ticket from a box containing that fraction of green tickets. The technician puts each ticket back, and the number of green tickets drawn becomes the count in your report.",
      "Bạn hình dung một kỹ thuật viên chỉnh núm tỷ lệ quay lại trước khi khách đầu tiên đến. Mỗi khách rút một vé trong hộp có đúng tỷ lệ vé xanh ấy. Kỹ thuật viên bỏ từng vé trở lại hộp rồi ghi tổng số lần rút được vé xanh vào báo cáo."),
    p("A <strong>probabilistic program</strong> describes this process using variables that can take different values with different probabilities. The dial is unknown, so you give it a prior distribution. The count is known, so you tell the program which result it has to explain.",
      "<strong>Chương trình xác suất</strong> (probabilistic program) mô tả quá trình ấy bằng các biến có thể nhận nhiều giá trị với những xác suất khác nhau. Bạn chưa biết núm vặn ở đâu nên gán cho nó một phân phối tiên nghiệm. Bạn đã biết số đếm nên có thể nói cho chương trình biết kết quả cần giải thích."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv. The new screen has one return flag per person, and the comparison in lesson 7.1 gave us a convenient answer for this single rate. For a model with several related rates we might lose that shortcut, so this is a useful rehearsal.","có tệp experiment.csv. Màn hình mới có một cờ quay lại cho mỗi người, và bài 7.1 đã cho ta đáp án tính nhanh với một tỷ lệ duy nhất. Khi nhiều tỷ lệ liên quan đến nhau, có thể ta sẽ mất lối tính nhanh ấy, nên đây là dịp tốt để tập trước."][i])),
    soDo(`A[Prior for the dial] --> B[Model for the count]
  B --> C[Observed count]
  C --> D[Sample plausible dial settings]`,
      `A[Tiên nghiệm cho tỷ lệ] --> B[Mô hình số đếm]
  B --> C[Số đếm quan sát]
  C --> D[Lấy mẫu tỷ lệ hợp lý]`),
    h("How a walk can represent uncertainty",
      "Vì sao một chuyến đi bộ diễn tả được độ bất định?"),
    p("Picture a visitor walking between rooms arranged by rate. A room that fits the observations well and has substantial prior support gets many visits. If you count the visits after the walk has settled down, you get an approximation to the posterior.",
      "Bạn tưởng tượng một người đi qua các phòng xếp theo tỷ lệ. Phòng vừa giải thích tốt dữ liệu vừa được tiên nghiệm ủng hộ sẽ có nhiều lượt ghé. Đếm lượt ghé sau khi chuyến đi đã ổn định cho bạn một cách xấp xỉ phân phối hậu nghiệm."),
    p("The visitor chooses a new move using the current position, which makes the sequence a <strong>Markov chain</strong>. Using such chains to estimate quantities by simulation is called <strong>Markov chain Monte Carlo</strong>, or MCMC. The trick is to arrange the moves so the long-run share of visits matches the desired probability.",
      "Người đi bộ chọn bước mới dựa trên vị trí hiện tại, tạo thành một <strong>chuỗi Markov</strong> (Markov chain). Việc dùng những chuỗi ấy để ước lượng bằng mô phỏng gọi là <strong>Markov chain Monte Carlo</strong>, viết tắt MCMC. Ta cần sắp xếp cách di chuyển sao cho về lâu dài tỷ lệ ghé thăm khớp với xác suất mong muốn."),
    p("Suppose two visitors start at opposite ends of the corridor. If one spends the whole afternoon near ten percent and the other near forty percent, combining their logs can give a believable average even though neither explored the same region. That is why we keep each chain separate while checking the work.",
      "Giả sử hai người xuất phát từ hai đầu hành lang. Một người quanh quẩn cả chiều gần mốc mười phần trăm còn người kia ở gần bốn mươi phần trăm, nên gộp nhật ký có thể cho trung bình nghe rất hợp lý dù họ chưa khám phá cùng một vùng. Vì thế bạn cần giữ riêng từng chuỗi khi kiểm tra."),
    h("A small model you can audit",
      "Một mô hình nhỏ để kiểm lại từng bước"),
    chay(`import pymc as pm
import pandas as pd
import arviz as az
y = pd.read_csv("experiment.csv").query("variant == 'new'").booked_again
with pm.Model():
    rate = pm.Beta("rate", 2, 8)
    pm.Binomial("returns", n=len(y), p=rate, observed=int(y.sum()))
    trace = pm.sample(500, tune=500, chains=2, cores=1,
                      random_seed=72, progressbar=False)
print(az.summary(trace, var_names=["rate"], round_to=3).to_string())`,
      `Initializing NUTS using jitter+adapt_diag...
Sequential sampling (2 chains in 1 job)
NUTS: [rate]
Sampling 2 chains for 500 tune and 500 draw iterations (1_000 + 1_000 draws total) took 0 seconds.
We recommend running at least 4 chains for robust computation of convergence diagnostics
       mean     sd  eti89_lb  eti89_ub  ess_bulk  ess_tail  r_hat  mcse_mean  mcse_sd
rate  0.234  0.007     0.223     0.245   383.432   603.886  1.005        0.0      0.0`, 'python'),
    p("We can check the ticket story against a case we already solved. The imports give us PyMC for the model, pandas for the table and ArviZ for inspecting the draws. The next line keeps visitors assigned to the new screen and takes their return flags, one green ticket for each return.",
      "Để kiểm xem máy có hiểu đúng câu chuyện về chiếc hộp vé không, ta dùng chính dữ liệu đã tính tay ở bài trước. Ba dòng đầu nạp PyMC để dựng mô hình, pandas để đọc bảng và ArviZ để xem kết quả lấy mẫu. Dòng đọc tệp giữ riêng người thấy màn hình mới rồi lấy cột booked_again, vì mỗi vé xanh tương ứng với một người quay lại."),
    p("Inside the model, rate is a named unknown with the same Beta prior as before. The Binomial line says that the observed total comes from len(y) independent trials with success probability rate. Converting the sum to an integer gives the observed count.",
      "Trong mô hình, rate là đại lượng chưa biết có tên và dùng tiên nghiệm Beta như trước. Dòng Binomial cho biết tổng quan sát đến từ len(y) lần thử độc lập với xác suất thành công rate. Chuyển tổng thành số nguyên giúp truyền đúng số đếm quan sát."),
    p("The sampling call asks for two chains, each with 500 retained draws after 500 tuning steps. During tuning the sampler learns how to move through the plausible region. One core runs the chains in sequence, and the seed lets you repeat the experiment on the same setup.",
      "Lệnh lấy mẫu yêu cầu hai chuỗi, mỗi chuỗi giữ 500 mẫu sau 500 bước tinh chỉnh. Trong lúc tinh chỉnh, bộ lấy mẫu học cách di chuyển qua vùng giá trị hợp lý. Một nhân chạy hai chuỗi nối tiếp và hạt giống giúp bạn lặp lại thí nghiệm trên cùng môi trường."),
    p('Trace each line from left to right.', 'Dò từng đường từ trái qua phải.'),
    hinh({
      x: [0, 30], y: [21, 27], truc: ['Draw', 'Lượt rút', 'Rate (%)', 'Tỷ lệ (%)'],
      ve: [
        { gay: daySo([23.25, 25.13, 25.01, 24.18, 24.33, 23.96, 23.11, 23.09, 22.63, 24.97, 22.59, 25.26, 22.55, 23.72, 23.75, 24.5, 24.63, 23.51, 23.55, 23.55, 22.99, 23.25, 22.9, 22.84, 22.83, 23.88, 24.56, 24.07, 24.07, 23.64]), chu: ['Chain 1', 'Chuỗi 1'], nhanO: .06, lech: [0, -16] },
        { gay: daySo([24.29, 23.93, 23.6, 21.82, 21.82, 23.38, 22.98, 23.23, 23.23, 23.01, 23.01, 21.99, 22.64, 23.5, 22.49, 22.58, 23.19, 24.02, 24.38, 24.55, 23.75, 23.75, 23.95, 23.95, 23.95, 24.41, 24.02, 24.2, 23.71, 25.75]), mau: 'cam', net: 'dut', chu: ['Chain 2', 'Chuỗi 2'], nhanO: .12, lech: [0, 20] },
      ],
    },
      'First 30 retained rates per chain with seed 72.', 'Ba mươi tỷ lệ đầu giữ lại mỗi chuỗi với hạt giống 72.'),
    p('They cross often. Can thirty draws establish convergence?', 'Hai đường cắt nhau nhiều lần. Ba mươi lượt đã đủ kết luận hội tụ chưa?'),
    p("PyMC reports which sampler it chose, NUTS in this case, and warns that two chains are too few for a thorough check. NUTS uses the slope of the probability landscape to guide its steps. The elapsed time is one machine’s measurement rounded to seconds, while the advice to run at least four chains addresses the risk of both walkers missing the same room.",
      "Ngay khi bắt đầu, PyMC báo đã chọn NUTS, bộ lấy mẫu dựa vào độ dốc để tìm đường qua những vùng có nhiều xác suất. Dòng báo thời gian làm tròn đến giây trên máy chạy ví dụ, còn dòng cuối nhắc rằng hai chuỗi là quá ít để kiểm tra kỹ. Cả hai người đi bộ trong câu chuyện lúc nãy có thể cùng bỏ sót một phòng, nên khi làm thật ta cần ít nhất bốn chuỗi."),
    h("What the summary actually tells you",
      "Bảng tóm tắt cho bạn biết gì?"),
    p("The final print asks ArviZ for rate alone and displays three decimals. The mean is close to 23.4 percent and sd describes the spread of plausible rates. The columns starting with eti mark an equal-tailed interval, leaving the same probability outside each end.",
      "Dòng in cuối yêu cầu ArviZ chỉ xem rate và hiển thị ba chữ số thập phân. Trung bình gần 23,4 phần trăm và sd cho biết độ phân tán của các tỷ lệ hợp lý. Các cột bắt đầu bằng eti đánh dấu khoảng có xác suất ở hai đuôi bằng nhau."),
    p("Here the default interval covers 89 percent. That explains why its endpoints are closer together than the 95 percent endpoints in the previous lesson. Always check the column names before copying an interval into a report.",
      "Ở đây khoảng mặc định chứa 89 phần trăm. Nhờ vậy bạn hiểu vì sao hai đầu mút gần nhau hơn khoảng 95 phần trăm ở bài trước. Bạn nên đọc tên cột trước khi chép khoảng vào báo cáo."),
    p("A chain that keeps returning to similar values gives you less information than the same number of independent draws. The <strong>effective sample size</strong> estimates how many independent draws would offer comparable precision. Bulk refers to the central part of the distribution and tail to the extremes, where a risk decision may depend on just a few visits.",
      "Một chuỗi cứ quay lại các giá trị gần nhau cho ít thông tin hơn cùng số lần rút độc lập. <strong>Cỡ mẫu hiệu dụng</strong> (effective sample size) ước lượng cần bao nhiêu lần rút độc lập để đạt độ chính xác tương đương. Bulk nói về vùng giữa, còn tail nói về hai đuôi, nơi quyết định rủi ro có thể phụ thuộc vào rất ít lượt ghé."),
    p("Did the walkers explore the same region? The r_hat column compares variation between chains with variation within them and gives 1.005 here. For a final report aim for r_hat below 1.01 and at least 100 effective draws per chain, or 400 from four chains. The 383 in ess_bulk gives us a useful rehearsal but falls short of that target.",
      "Vậy hai người đi bộ đã khám phá cùng một vùng chưa? Cột r_hat so dao động giữa các chuỗi với dao động trong từng chuỗi, ở đây cho 1,005. Với báo cáo cuối, bạn nhắm r_hat dưới 1,01 và ít nhất 100 mẫu hiệu dụng mỗi chuỗi, tức 400 mẫu với bốn chuỗi. Con số 383 ở cột ess_bulk đủ để tập đọc bảng, nhưng còn thiếu so với mục tiêu ấy."),
    p("The last two columns estimate simulation error in the mean and standard deviation. Rounding to three places hides small errors, so a printed zero deserves a closer look if you need more precision. Uncertainty in the rate itself is still visible in sd.",
      "Hai cột cuối ước lượng sai số mô phỏng của trung bình và độ lệch chuẩn. Làm tròn ba chữ số che đi sai số nhỏ, nên nếu cần độ chính xác cao hơn bạn phải xem kỹ số không được in ra. Độ bất định của chính tỷ lệ vẫn thể hiện ở sd."),
    loi("A reviewer sees a thousand draws and treats them as a thousand independent users. That makes the evidence look stronger every time you run the sampler longer. The people in the file determine the information available, while the sampler helps you calculate what that information implies.",
      "Có người thấy một nghìn mẫu rồi coi đó là một nghìn người dùng độc lập. Làm vậy khiến bằng chứng trông mạnh hơn mỗi lần bạn chạy bộ lấy mẫu lâu hơn. Chính người trong tệp quyết định lượng thông tin, còn bộ lấy mẫu giúp tính xem thông tin ấy hàm ý gì.")
  ],
  may: true,
  phut: 30,
  viec: [
    ["Run the model twice and keep the second trace in memory. Compare the two summaries, allowing for the elapsed time, and write down a reason to question the result even if the numbers agree.","Chạy mô hình hai lần và giữ trace của lần thứ hai trong bộ nhớ. So hai bảng tóm tắt, cho phép thời gian chạy khác nhau, rồi ghi một lý do để xem xét lại kết quả ngay cả khi các số trùng nhau."],
    ["Inspect the rate array by chain, calculate the middle 95 percent and compare it with the direct Beta calculation. Use the two updated settings from the earlier count.","Xem mảng rate theo từng chuỗi, tính đoạn giữa chứa 95% xác suất rồi đối chiếu với phép tính Beta trực tiếp. Dùng hai tham số đã cập nhật từ số đếm trước đó."],
    ["Find how many sampling steps reported a divergence, a warning that the sampler had trouble following the probability landscape. Write a short review that explains whether to use the result for this rehearsal.","Đếm số bước báo phân kỳ (divergence), tức bộ lấy mẫu gặp khó khăn khi đi theo bề mặt xác suất. Viết nhận xét ngắn xem có nên dùng kết quả cho lần tập này không."]
  ],
  giai: [
    chay(`import numpy as np
from scipy.stats import beta
rate = trace.posterior["rate"].values
print(rate.shape, rate.mean(axis=1).round(4))
print(np.quantile(rate, [.025, .975]).round(4))
print(beta(716, 2333).ppf([.025, .975]).round(4))
print(int(trace.sample_stats["diverging"].values.sum()))`,
      `(2, 500) [0.2347 0.2339]
[0.2199 0.2493]
[0.22 0.25]
0`, 'python'),
    p("The first line imports NumPy and the second extracts the array from the posterior group. Its shape gives two rows of 500 draws, so averaging along axis one gives a mean for each chain. The difference is less than a tenth of a percentage point.",
      "Dòng đầu nạp NumPy, dòng sau lấy mảng từ nhóm hậu nghiệm. Kích thước cho biết có hai hàng, mỗi hàng 500 mẫu, nên lấy trung bình theo trục một cho trung bình từng chuỗi. Chênh lệch chưa tới một phần mười điểm phần trăm."),
    p("The quantiles use both chains together after that comparison. The direct calculation adds 714 returns and 2,325 misses to the prior settings, giving 716 and 2,333. The two intervals agree to within about a tenth of a percentage point at either end.",
      "Sau khi so hai chuỗi, bạn lấy phân vị trên mẫu gộp. Phép tính trực tiếp cộng 714 người quay lại và 2.325 người vắng vào tiên nghiệm để được 716 và 2.333. Hai khoảng khớp nhau trong phạm vi khoảng một phần mười điểm phần trăm ở mỗi đầu."),
    p('Compare the ends of the two segments.', 'So hai đầu của mỗi đoạn.'),
    hinh(thuoc([21, 26], ['Rate (%)', 'Tỷ lệ (%)'], [['PyMC', 23.4, 21.99, 24.93], ['Beta', 23.48, 22, 25]]),
      'Posterior means and central 95% intervals.', 'Trung bình hậu nghiệm và khoảng giữa 95%.'),
    p('The upper ends differ by just 0.07 points.', 'Hai đầu trên chỉ lệch 0,07 điểm phần trăm.'),
    p("Summing the divergence flags gives zero. I would accept the rehearsal and retain the direct answer as a check for later changes. For a consequential decision I would also inspect the paths over time and run more chains in a suitable environment.",
      "Cộng cờ phân kỳ cho số không. Tôi sẽ chấp nhận lần tập này và giữ đáp án trực tiếp để kiểm những thay đổi về sau. Với quyết định quan trọng, tôi còn xem đường đi theo thời gian và chạy thêm chuỗi trong môi trường thích hợp.")
  ],
  tuKiem: [
    [["Why specify observed on the count?","Vì sao phải ghi observed ở số đếm?"],["That tells PyMC which part of the story actually happened. Otherwise the program could simulate counts without using the evidence to update the rate.","Nó báo cho PyMC biết phần nào trong câu chuyện đã xảy ra. Nếu thiếu, chương trình có thể mô phỏng số đếm mà chưa dùng bằng chứng để cập nhật tỷ lệ."]],
    [["Why keep tuning steps separate?","Vì sao tách riêng bước tinh chỉnh?"],["The sampler is still adjusting its moves during tuning. Including those early positions can give too much weight to the starting region.","Bộ lấy mẫu còn đang điều chỉnh cách di chuyển trong giai đoạn này. Gộp các vị trí ban đầu có thể khiến vùng xuất phát được tính quá nhiều."]],
    [["What would make you inspect the chains more closely?","Điều gì khiến bạn cần xem chuỗi kỹ hơn?"],["A large difference between chain means would make me look at their paths. I would also investigate divergences or a small effective sample size in the region used for the decision.","Trung bình hai chuỗi chênh nhiều sẽ khiến tôi xem đường đi của chúng. Tôi cũng sẽ điều tra khi có phân kỳ hoặc cỡ mẫu hiệu dụng thấp ở vùng dùng để quyết định."]],
    [["Why did the earlier interval look wider?","Vì sao khoảng ở bài trước rộng hơn?"],["It included 95 percent of the probability. The summary here uses 89 percent, so the comparison needs matching coverage.","Khoảng ấy chứa 95 phần trăm xác suất. Bảng ở đây dùng 89 phần trăm nên cần đưa về cùng mức trước khi so."]]
  ],
  phongVan: [
    [["What do you do when the sampler reports trouble?","Bạn làm gì khi bộ lấy mẫu báo lỗi?"],["“I look at which parameters are involved and whether my model allows implausible combinations. I would try a clearer parameterization or better justified priors and check the diagnostics again before reporting.”","“Em xem tham số nào liên quan và liệu mô hình có cho phép những tổ hợp khó tin không. Em sẽ thử biểu diễn tham số rõ hơn hoặc chọn tiên nghiệm có căn cứ tốt hơn rồi kiểm lại trước khi báo cáo.”"]],
    [["How do you test a new probabilistic program?","Bạn kiểm thử một chương trình xác suất mới thế nào?"],["“I start with deliberately simple data where I can calculate the answer independently. Here I can compare the draws with a Beta distribution, which would catch a mistake like counting misses as returns.”","“Em bắt đầu bằng dữ liệu đơn giản mà em tự tính được đáp án. Ở đây em so mẫu với phân phối Beta, nhờ vậy có thể phát hiện lỗi như đếm người vắng thành người quay lại.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-7-3-phan-cap', "7.3 — Hierarchical models: partial pooling for many small groups", "7.3 — Mô hình phân cấp: gộp một phần cho nhiều nhóm nhỏ"),
  lien: [
    ["<a href=\"https://mc-stan.org/learn-stan/diagnostics-warnings.html\">Reading diagnostics</a>", "<a href=\"https://mc-stan.org/learn-stan/diagnostics-warnings.html\">Đọc bảng chẩn đoán</a>"],
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
