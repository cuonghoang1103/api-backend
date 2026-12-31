import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow report arrives with a single green cell and a p-value below five percent. The analyst tried several ways of defining a returning user and kept the version that looked clearest. You’ll recreate the problem with random data and turn the report into something a product manager can actually use.",
      "Báo cáo LabFlow có đúng một ô xanh với p-value dưới năm phần trăm. Người phân tích đã thử vài cách định nghĩa người quay lại rồi giữ cách trông rõ ràng nhất. Bạn sẽ tái hiện vấn đề bằng dữ liệu ngẫu nhiên rồi sửa báo cáo để quản lý sản phẩm dùng được."],
  noiDung: [
    h("The question you ask after seeing the answer",
      "Câu hỏi đặt ra sau khi thấy đáp án"),
    p("Imagine a local newspaper announcing that one street has an unusually high number of birthdays in June. If the reporter chose that street and month before counting, we could check how surprising the result was. If the reporter searched every street and every month, finding an unusual combination would be much easier.",
      "Bạn hình dung bản tin địa phương thông báo một con phố có số sinh nhật tháng Sáu cao bất thường. Nếu phóng viên chọn phố và tháng ấy trước khi đếm, ta có thể kiểm tra kết quả bất ngờ đến đâu. Nếu phóng viên tìm khắp mọi phố và mọi tháng thì gặp một tổ hợp lạ dễ hơn nhiều."),
    p("In the experiment the team might try different time windows, exclude users who booked only once or look separately at devices. Each choice could have a sensible explanation on its own. The problem arises when the results guide those choices and the report reads as if only the final comparison had ever been considered.",
      "Trong thí nghiệm nhóm có thể thử các cửa sổ thời gian, loại người chỉ đặt một lần hoặc xem riêng từng thiết bị. Mỗi lựa chọn riêng đều có thể có lý do hợp lý. Vấn đề phát sinh khi kết quả dẫn dắt lựa chọn mà báo cáo lại viết như thể từ đầu chỉ cân nhắc phép so cuối cùng."),
    soDo("A[Choose a question] --> B[Try several definitions]; B --> C[Keep the smallest p]; C --> D[Audit the choices]",
      "A[Chọn câu hỏi] --> B[Thử nhiều định nghĩa]; B --> C[Giữ p nhỏ nhất]; C --> D[Soát lại lựa chọn]"),
    h("A rehearsal with no genuine signal",
      "Diễn thử khi không có tín hiệu thật"),
    p("Picture a fair game in which each valid test under its null hypothesis produces a p-value equally likely to land anywhere between zero and one. We can simulate that ideal continuous case directly, using independent tests so that we can isolate the effect of searching. Real booking metrics often overlap, so the exact numbers from this game belong to this setup.",
      "Bạn hình dung trò chơi công bằng trong đó mỗi phép kiểm hợp lệ dưới giả thuyết không cho p-value có cơ hội rơi đều khắp khoảng từ không đến một. Ta mô phỏng trực tiếp trường hợp liên tục lý tưởng ấy với các phép kiểm độc lập để tách riêng tác động của việc tìm kiếm. Chỉ số đặt phòng thực tế thường chồng lấn nên con số cụ thể của trò chơi chỉ áp dụng cho cách bố trí này."),
    chay(`import numpy as np

rng = np.random.default_rng(53)
values = rng.random((20000, 12))
best = values.min(axis=1)
print("planned", round((values[:, 0] < .05).mean(), 3))
print("selected", round((best < .05).mean(), 3))
print("median", round(np.median(best), 3))`,
`planned 0.054
selected 0.459
median 0.056`, 'python'),
    p("Each row represents a report and the columns represent possible analyses. The first comparison uses only the first column, while the second takes the smallest value in each row before applying the same cutoff. The final print shows the typical winning number, which can look persuasive even though every hypothesis in this rehearsal is true.",
      "Mỗi hàng đại diện một báo cáo còn các cột là những cách phân tích có thể chọn. Phép so đầu chỉ dùng cột đầu, còn phép so thứ hai lấy giá trị nhỏ nhất từng hàng trước khi áp cùng ngưỡng. Dòng in cuối cho số thắng cuộc điển hình, trông có thể rất thuyết phục dù mọi giả thuyết không trong lần diễn thử đều đúng."),
    p("Searching for a small p-value by adjusting the analysis is often called p-hacking. The garden of forking paths described by Gelman and Loken includes a subtler case where the analyst follows just one path but would have chosen a different one had the data looked different. A colleague could make every choice in good faith and still end up with an unreliable calculation.",
      "Điều chỉnh phân tích để tìm p-value nhỏ thường gọi là p-hacking. Hình ảnh khu vườn những lối đi rẽ nhánh (garden of forking paths) của Gelman và Loken còn có trường hợp tinh vi hơn khi người phân tích chỉ đi một đường nhưng sẽ chọn đường khác nếu dữ liệu trông khác. Đồng nghiệp có thể chọn mọi thứ với thiện ý mà vẫn thu được phép tính thiếu tin cậy."),
    h("Six principles for reading the result",
      "Sáu nguyên tắc đọc kết quả"),
    p("The American Statistical Association issued a statement on p-values in 2016. Its first principle concerns compatibility with a specified model, and its second concerns the direction of the probability. <strong>Correct.</strong> Under the specified null model, the chance of a result at least as extreme as this one is given by the p-value. <strong>Wrong.</strong> The p-value gives the probability that the null is true or that chance alone caused the result.",
      "Hiệp hội Thống kê Hoa Kỳ (ASA) công bố tuyên bố về p-value năm 2016. Nguyên tắc đầu nói về mức tương thích với mô hình cụ thể, nguyên tắc thứ hai nói về chiều của xác suất. <strong>Đúng.</strong> Dưới mô hình không đã nêu, p-value cho xác suất gặp kết quả ít nhất cũng cực đoan như kết quả này. <strong>Sai.</strong> P-value cho xác suất giả thuyết không là đúng hoặc ngẫu nhiên đơn thuần gây ra kết quả."),
    p("The third principle asks decision makers to look beyond whether a number crossed a fixed threshold. A small change in the data might put two nearly identical experiments on opposite sides of that line. The fourth calls for transparent reporting, which here means sharing the analyses considered, the exclusions made and the reasons for choosing the result on display.",
      "Nguyên tắc thứ ba yêu cầu người quyết định nhìn xa hơn việc con số có vượt ngưỡng cố định hay không. Dữ liệu đổi chút ít có thể đưa hai thí nghiệm gần giống nhau sang hai phía của vạch ấy. Nguyên tắc thứ tư đòi hỏi báo cáo minh bạch, ở đây là công khai những cách phân tích đã cân nhắc, các trường hợp loại và lý do chọn kết quả trình bày."),
    p("The fifth principle separates statistical significance from the size and importance of a result. A large study can detect a tiny change in hours that makes no difference to staffing. The sixth warns that a p-value by itself gives limited evidence about a model, so we also examine the design, estimates, uncertainty and alternative explanations.",
      "Nguyên tắc thứ năm phân biệt ý nghĩa thống kê với độ lớn và tầm quan trọng của kết quả. Nghiên cứu lớn có thể phát hiện thay đổi giờ rất nhỏ chẳng ảnh hưởng xếp người. Nguyên tắc thứ sáu nhắc rằng riêng p-value chỉ cung cấp bằng chứng hạn chế về mô hình nên ta còn xem thiết kế, ước lượng, độ bất định và cách giải thích khác."),
    h("What to do with a promising discovery",
      "Làm gì với phát hiện hứa hẹn?"),
    p("Suppose the mobile users appear to respond particularly well to the new design. That observation could inspire a new study with a clear prediction about the difference between devices. For the current report you can label the observation exploratory, preserve the whole set of comparisons and arrange a fresh experiment to test the prediction.",
      "Giả sử người dùng điện thoại có vẻ phản ứng đặc biệt tốt với thiết kế mới. Quan sát đó có thể gợi ý nghiên cứu mới với dự đoán rõ ràng về chênh lệch giữa thiết bị. Trong báo cáo hiện tại bạn có thể ghi đây là khám phá, giữ toàn bộ phép so và bố trí thí nghiệm mới để kiểm tra dự đoán."),
    p("A useful analysis plan records who counts as a user, when the observation window closes and how the outcome will be computed. It also records the main comparison and what would count as a meaningful change. Someone reading the plan before seeing the file should be able to reproduce the decision even if the final result disappoints the team.",
      "Kế hoạch phân tích hữu ích ghi ai được tính là người dùng, cửa sổ quan sát đóng khi nào và kết quả được tính ra sao. Kế hoạch cũng ghi phép so chính và mức thay đổi có ý nghĩa thực tế. Người đọc kế hoạch trước khi thấy tệp phải tái lập được quyết định dù kết quả cuối khiến cả nhóm thất vọng."),
    loi("The analyst reports only the favorable subgroup because its result appears more relevant to the designer. Readers then see a probability calculated for a single planned question even though the analyst selected it from several possibilities. Show the search history and identify what needs confirmation.",
      "Người phân tích chỉ báo nhóm con có lợi vì thấy kết quả ấy có vẻ liên quan hơn tới bạn thiết kế. Người đọc thấy xác suất tính cho một câu hỏi định sẵn dù người phân tích đã chọn nó từ nhiều khả năng. Bạn công khai quá trình tìm kiếm và chỉ rõ điều cần xác nhận."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the experiment file from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to write a short report on repeat bookings. Treat the comparison across all assigned users as planned and the split by device as exploratory.",
      "Dùng tệp thí nghiệm trong bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để viết báo cáo ngắn về đặt lại. Bạn coi phép so trên mọi người được chia nhóm là định trước và phần tách theo thiết bị là khám phá."],
    ["Print the two rates, the difference in points, an approximate interval and the two-sided p-value for each comparison. Keep every line even if the result looks disappointing.",
      "Bạn in hai tỷ lệ, hiệu theo điểm phần trăm, khoảng xấp xỉ và p-value hai phía cho từng phép so. Giữ mọi dòng dù kết quả có vẻ đáng thất vọng."],
    ["Decide whether the two subgroup results establish a difference between devices. Explain what you would compare directly in a follow-up experiment.",
      "Bạn quyết định liệu hai kết quả nhóm con có xác lập khác biệt giữa thiết bị không. Bạn giải thích sẽ so trực tiếp đại lượng nào trong thí nghiệm tiếp theo."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
from scipy.stats import norm

data = pd.read_csv("experiment.csv")

def report(name, frame):
    a = frame.loc[frame.variant == "new", "booked_again"]
    b = frame.loc[frame.variant == "old", "booked_again"]
    p, q = a.mean(), b.mean()
    gap = p - q
    se = np.sqrt(p * (1 - p) / len(a) + q * (1 - q) / len(b))
    margin = norm.ppf(.975) * se
    print(name, np.round(100 * np.array([p, q, gap, gap - margin, gap + margin]), 2),
          round(2 * norm.sf(abs(gap / se)), 4))

report("all", data)
for device, group in data.groupby("device"):
    report(device, group)`,
`all [23.49 20.5   2.99  0.9   5.09] 0.0051
desktop [23.67 21.11  2.55 -0.17  5.28] 0.0658
mobile [23.23 19.6   3.63  0.35  6.91] 0.03`, 'python'),
    p("The function takes the new rate minus the old rate and estimates its standard error using both sample sizes. The normal quantile gives the margin for an approximate interval, while the survival function counts the upper tail beyond the absolute standardized difference and doubling gives the two-sided probability. The subgroup intervals are individual intervals, with no adjustment for the search.",
      "Hàm lấy tỷ lệ mới trừ cũ rồi ước lượng sai số chuẩn bằng cả hai cỡ mẫu. Phân vị chuẩn cho biên của khoảng xấp xỉ, còn hàm xác suất đuôi trên tính xác suất vượt hiệu chuẩn hoá tuyệt đối rồi nhân đôi để có xác suất hai phía. Các khoảng nhóm con là khoảng riêng lẻ, chưa hiệu chỉnh cho quá trình tìm kiếm."),
    h("The numbers that belong in the meeting",
      "Những con số cần đưa vào cuộc họp"),
    p("Across the full experiment, about twenty-three and a half percent of the new group returned compared with about twenty and a half percent of the old group. The estimated gain is nearly three percentage points, with a range from roughly one to five points at the stated confidence level. That is a useful starting point for a discussion about how many extra bookings the rooms can accommodate.",
      "Trong toàn bộ thí nghiệm, khoảng hai mươi ba phần trăm rưỡi nhóm mới quay lại so với khoảng hai mươi phần trăm rưỡi nhóm cũ. Mức tăng ước lượng gần ba điểm phần trăm với khoảng từ xấp xỉ một đến năm điểm ở mức tin cậy đã nêu. Đây là điểm xuất phát để bàn xem các phòng có thể tiếp nhận thêm bao nhiêu lượt."),
    p("The desktop result falls just above the conventional threshold and the mobile result falls below it. Yet the estimated gains differ by only a little over one point, and both estimates have considerable uncertainty. To investigate a device difference, the next experiment should estimate the mobile gain minus the desktop gain and quantify the uncertainty of that difference.",
      "Kết quả trên máy tính nằm ngay trên ngưỡng thường dùng còn kết quả điện thoại nằm dưới. Tuy nhiên hai mức tăng ước lượng chỉ cách nhau hơn một điểm và cả hai đều còn khá bất định. Để khảo sát khác biệt thiết bị, thí nghiệm tiếp theo cần ước lượng mức tăng trên điện thoại trừ mức tăng trên máy tính rồi lượng hoá độ bất định của hiệu ấy."),
    p("If the manager asks why another calculation gave a slightly different probability, check the standard error used in the test. This exercise estimates the two rates separately, whereas a test that assumes a common rate under the null can pool the counts. Both choices deserve a label so that reviewers can reproduce the calculation from the same file.",
      "Nếu quản lý hỏi vì sao phép tính khác cho xác suất hơi khác, bạn kiểm tra sai số chuẩn dùng trong phép kiểm. Bài này ước lượng hai tỷ lệ riêng, còn phép kiểm giả định tỷ lệ chung dưới giả thuyết không có thể gộp số đếm. Bạn ghi rõ cách chọn để người duyệt tái lập phép tính từ cùng tệp."),
  ],
  tuKiem: [
    [["What does a small p-value tell you?","P-value nhỏ cho biết gì?"], ["The observed statistic lies in a rarely visited part of the stated null model. A broken assumption could also make the result look unusual.","Thống kê quan sát nằm ở vùng hiếm gặp của mô hình không đã nêu. Giả định sai cũng có thể làm kết quả trông bất thường."]],
    [["Why keep unsuccessful comparisons?","Vì sao giữ phép so không thành công?"], ["They show how many opportunities the analysis had to produce a striking result. A reader can then assess the selection process.","Chúng cho biết phân tích có bao nhiêu cơ hội tạo kết quả nổi bật. Người đọc nhờ đó đánh giá được cách lựa chọn."]],
    [["Is looking at subgroups always wrong?","Xem nhóm con luôn sai sao?"], ["Exploration can uncover useful hypotheses. The report should distinguish those discoveries from tests planned before examining the outcomes.","Khám phá có thể tìm ra giả thuyết hữu ích. Báo cáo cần phân biệt phát hiện ấy với phép kiểm định trước khi xem kết quả."]],
    [["Can two different p-values prove a device effect?","Hai p-value khác nhau chứng minh tác động thiết bị được không?"], ["The two comparisons may have different precision. Test the difference between the estimated gains directly to address that question.","Hai phép so có thể có độ chính xác khác nhau. Bạn kiểm định trực tiếp hiệu giữa hai mức tăng ước lượng để trả lời câu hỏi ấy."]],
  ],
  phongVan: [
    [["How do you respond to a request for a green cell?","Bạn trả lời yêu cầu kiếm ô xanh thế nào?"], ["“I’d ask what decision the color will trigger and agree on the metric before looking again. Then I’d show the estimate and its range alongside the original result.”","“Em sẽ hỏi màu xanh dẫn tới quyết định nào rồi thống nhất chỉ số trước khi xem tiếp. Sau đó em trình bày ước lượng và khoảng cùng kết quả gốc.”"]],
    [["What would make you trust a replication?","Điều gì khiến bạn tin lần lặp lại?"], ["“I’d want a fresh sample, a documented plan and the same outcome definition. I’d compare the actual changes and their uncertainty because a threshold alone can hide important differences.”","“Em muốn có mẫu mới, kế hoạch ghi rõ và cùng định nghĩa kết quả. Em sẽ so mức thay đổi thực tế và độ bất định vì riêng ngưỡng có thể che khác biệt quan trọng.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-3-cac-kiem-dinh", "5.3 — Choosing a test: t-tests, chi-square, ANOVA and non-parametric tests", "5.3 — Chọn kiểm định: t-test, chi bình phương, ANOVA và kiểm định phi tham số"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
