import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow report has a single green cell because its p-value falls below 0.05. Ask around and you learn that the analyst tried several definitions of a returning user and kept the one that looked best. If we always chose that way, how often would a cell turn green even when the screen changed nothing? Let’s recreate the problem and revise the report.",
      "Báo cáo LabFlow có đúng một ô xanh vì p-value dưới 0,05. Hỏi kỹ mới biết người phân tích đã thử vài cách tính tỷ lệ quay lại rồi chọn cách cho kết quả đẹp nhất. Nếu lần nào cũng chọn như thế thì ngay cả khi giao diện chẳng làm thay đổi gì, ô xanh sẽ xuất hiện thường xuyên đến đâu? Mình thử dựng lại tình huống ấy rồi sửa cách báo cáo."],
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
    p("Seed 53 lets us replay the game. Each row of <code>values</code> holds twelve analyses for one report, and <code>best</code> keeps the smallest number in each row. Sticking to the first column gives a green cell in 5.4% of reports. Looking through all twelve columns and keeping the best raises that figure to 45.9%, and even the median winning value is just 0.056. Compare the same reports twice.",
      "Hạt giống 53 cho phép ta lặp lại đúng trò chơi này. Mỗi hàng trong <code>values</code> là một báo cáo có 12 cách phân tích, còn <code>best</code> giữ số nhỏ nhất từng hàng. Nếu chỉ xem cột đầu như đã hẹn, 5,4% báo cáo có ô xanh. Nếu xem cả 12 cột rồi chọn ô đẹp nhất, tỷ lệ lên tới 45,9%, và ngay cả con số ở giữa khi xếp các ô thắng cuộc cũng chỉ là 0,056. So hai cách đọc cùng loạt báo cáo."),
    hinh({ x: [0, 2], y: [0, 58.752], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Reports below 0.05 (%)", "Báo cáo dưới 0,05 (%)"], ve: [
      { cot: [[0.5, 5.4]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 9.531], chu: ["5.4", "5,4"], mau: "den" },
      { tai: [0.5, 55.539], chu: ["Planned", "Định trước"], mau: "den" },
      { cot: [[1.5, 45.9]], be: 0.56, mau: "cam" },
      { tai: [1.5, 50.031], chu: ["45.9", "45,9"], mau: "den" },
      { tai: [1.5, 55.539], chu: ["Best of 12", "Nhỏ nhất trong 12"], mau: "den" }
    ] },
      "False alarms with independent tests.", "Báo động giả khi các phép kiểm độc lập."),
    p("What changed besides the selection rule?", "Ngoài cách chọn, còn gì thay đổi?"),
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
    p("The debate continued after the 2016 statement. In a 2019 editorial in <em>The American Statistician</em>, Wasserstein, Schirm and Lazar urged readers to drop the phrase “statistically significant,” while a task force appointed by the ASA president argued in 2021 for retaining properly used p-values and tests. For LabFlow, the common ground is to report the size of the gain alongside an interval.",
      "Sau tuyên bố năm 2016, giới thống kê vẫn chưa thống nhất nên dùng cụm “có ý nghĩa thống kê” thế nào. Năm 2019, Wasserstein, Schirm và Lazar đề nghị bỏ hẳn cụm ấy trong bài xã luận trên <em>The American Statistician</em>, còn năm 2021 nhóm đặc nhiệm do chủ tịch ASA lập ra cho rằng vẫn nên giữ p-value và kiểm định khi dùng đúng. Với báo cáo LabFlow, điểm chung để bắt tay vào việc là ghi mức tăng kèm khoảng ước lượng."),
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
      "Bạn in hai tỷ lệ, hiệu theo điểm phần trăm, khoảng xấp xỉ và p-value hai phía cho từng phép so. Nếu một dòng trông kém thuyết phục, cứ giữ lại để người đọc thấy cả ba phép so."],
    ["Decide whether the two subgroup results establish a difference between devices. Explain what you would compare directly in a follow-up experiment.",
      "Từ hai dòng kết quả theo thiết bị, liệu đã kết luận được giao diện mới có tác dụng khác nhau trên điện thoại và máy tính chưa? Nếu chưa, thí nghiệm tiếp theo cần so trực tiếp hai đại lượng nào?"],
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
    p("The <code>report</code> function separates the groups and averages the booking flags to get two rates. If the new rate were 23% and the old one 20%, <code>gap</code> would be three percentage points, but we also need the group sizes to judge how much that gap might fluctuate. The <code>se</code> line takes the square root of the sum of the estimated variances, and <code>margin</code> multiplies it by a normal cutoff for a 95% interval.",
      "Hàm <code>report</code> tách hai nhóm rồi lấy trung bình cột đặt lại để có hai tỷ lệ. Nếu tỷ lệ mới là 23% và cũ là 20% thì <code>gap</code> bằng ba điểm phần trăm, nhưng để biết chênh lệch ấy dao động bao nhiêu ta còn cần cỡ từng nhóm. Dòng <code>se</code> cộng hai phương sai ước lượng rồi lấy căn, còn <code>margin</code> nhân kết quả với mốc chuẩn để dựng khoảng 95%."),
    p("The print statement puts the two rates, their difference and both endpoints on the percentage scale. For the p-value, divide the gap by its standard error, take the magnitude and use <code>norm.sf</code> for the upper tail. Doubling includes decreases as well as increases. The function runs on the whole file before the device split, so the first line is the planned comparison. Follow both tails past the dashed lines.",
      "Dòng in đổi hai tỷ lệ, hiệu và hai đầu khoảng sang đơn vị phần trăm. Riêng p-value được tính bằng cách chia hiệu cho sai số chuẩn, lấy độ lớn rồi dùng <code>norm.sf</code> đếm phần đuôi phía trên. Nhân đôi để tính cả hướng giảm, ta có phép kiểm hai phía. Hàm chạy một lần cho cả tệp rồi mới chạy riêng từng thiết bị, nên dòng đầu là kết quả đã hẹn từ trước. Dò hai đuôi qua nét đứt."),
    hinh({
      x: [-4, 4], y: [0, 0.44], truc: ['Standard errors', 'Đơn vị sai số chuẩn', 'Density', 'Mật độ'],
      ve: [
        { ham: x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) },
        ...[-1, 1].map(sign => ({
          mau: 'cam',
          vung: [[sign * 2.8, 0], ...Array.from({ length: 61 }, (_, i) => {
            const x = sign * (2.8 + i / 50);
            return [x, Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)];
          }), [sign * 4, 0]],
        })),
        ...[-2.8, 2.8].map(x => ({ doan: [[x, 0], [x, 0.1]], net: 'dut', mau: 'cam', chu: String(x), lech: [0, -32] })),
      ],
    },
      "Normal approximation for all users, cutoffs at ±2.80.", "Minh hoạ xấp xỉ chuẩn cho toàn nhóm, mốc ±2,80."),
    p("Both tiny areas contribute to p. Zoom in beyond 2.80.", "Cả hai vùng nhỏ đều góp vào p. Phóng to phần bên phải 2,80."),
    hinh({
      x: [2.6, 4], y: [0, 15], truc: ['z', 'z', 'Density × 1,000', 'Mật độ × 1.000'],
      ve: [
        { vung: [[2.8, 0], ...Array.from({ length: 61 }, (_, i) => {
          const x = 2.8 + i / 50;
          return [x, 1000 * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)];
        }), [4, 0]], mau: 'cam' },
        { ham: x => 1000 * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) },
        { doan: [[2.8, 0], [2.8, 7.92]], net: 'dut', mau: 'cam' },
      ],
    },
      "Right tail shown to z = 4, continuing beyond.", "Đuôi phải vẽ tới z = 4 và còn kéo dài."),
    p("Which area does doubling restore?", "Nhân đôi giúp tính thêm vùng nào?"),
    h("The numbers that belong in the meeting",
      "Những con số cần đưa vào cuộc họp"),
    p("Across the full experiment, about twenty-three and a half percent of the new group returned compared with about twenty and a half percent of the old group. The estimated gain is nearly three percentage points, with a range from roughly one to five points at the stated confidence level. That is a useful starting point for a discussion about how many extra bookings the rooms can accommodate.",
      "Trong toàn bộ thí nghiệm, khoảng hai mươi ba phần trăm rưỡi nhóm mới quay lại so với khoảng hai mươi phần trăm rưỡi nhóm cũ. Mức tăng ước lượng gần ba điểm phần trăm với khoảng từ xấp xỉ một đến năm điểm ở mức tin cậy đã nêu. Đây là điểm xuất phát để bàn xem các phòng có thể tiếp nhận thêm bao nhiêu lượt."),
    p("The desktop result falls just above the conventional threshold and the mobile result falls below it. Yet the estimated gains differ by only a little over one point, and both estimates have considerable uncertainty. To investigate a device difference, the next experiment should estimate the mobile gain minus the desktop gain and quantify the uncertainty of that difference. Compare the two lower dots.",
      "Kết quả trên máy tính nằm ngay trên ngưỡng thường dùng còn kết quả điện thoại nằm dưới. Tuy nhiên hai mức tăng ước lượng chỉ cách nhau hơn một điểm và cả hai đều còn khá bất định. Để khảo sát khác biệt thiết bị, thí nghiệm tiếp theo cần ước lượng mức tăng trên điện thoại trừ mức tăng trên máy tính rồi lượng hoá độ bất định của hiệu ấy. So hai chấm dưới."),
    hinh({ x: [-1, 8], y: [0.45, 3.55], cao: 293, truc: ["Percentage points", "Điểm phần trăm", "", ""], ve: [
      { doan: [[0, 0.45], [0, 3.35]], mau: "xam", net: "dut" },
      { doan: [[0.9, 3], [5.09, 3]], mau: "xanh", day: 4 },
      { doan: [[0.9, 2.92], [0.9, 3.08]], mau: "xanh" },
      { doan: [[5.09, 2.92], [5.09, 3.08]], mau: "xanh" },
      { tai: [2.995, 3.26], chu: ["All", "Chung"], mau: "xanh" },
      { diem: [[2.99, 3]], mau: "xanh" },
      { doan: [[-0.17, 2], [5.28, 2]], mau: "cam", day: 4 },
      { doan: [[-0.17, 1.92], [-0.17, 2.08]], mau: "cam" },
      { doan: [[5.28, 1.92], [5.28, 2.08]], mau: "cam" },
      { tai: [2.555, 2.26], chu: ["Desktop", "Máy tính"], mau: "cam" },
      { diem: [[2.55, 2]], mau: "cam" },
      { doan: [[0.35, 1], [6.91, 1]], mau: "tim", day: 4 },
      { doan: [[0.35, 0.92], [0.35, 1.08]], mau: "tim" },
      { doan: [[6.91, 0.92], [6.91, 1.08]], mau: "tim" },
      { tai: [3.63, 1.26], chu: ["Mobile", "Điện thoại"], mau: "tim" },
      { diem: [[3.63, 1]], mau: "tim" }
    ] },
      "Estimated lifts and 95% intervals.", "Mức tăng ước lượng và khoảng 95%."),
    p("Which difference still needs its own interval?", "Hiệu nào còn cần khoảng riêng?"),
    p("If the manager asks why another calculation gave a slightly different probability, check the standard error used in the test. This exercise estimates the two rates separately, whereas a test that assumes a common rate under the null can pool the counts. Both choices deserve a label so that reviewers can reproduce the calculation from the same file.",
      "Nếu quản lý hỏi vì sao phép tính khác cho xác suất hơi khác, bạn kiểm tra sai số chuẩn dùng trong phép kiểm. Bài này ước lượng hai tỷ lệ riêng, còn phép kiểm giả định tỷ lệ chung dưới giả thuyết không có thể gộp số đếm. Bạn ghi rõ cách chọn để người duyệt tái lập phép tính từ cùng tệp."),
  ],
  tuKiem: [
    [["What does a small p-value tell you?","P-value nhỏ cho biết gì?"], ["The observed statistic lies in a rarely visited part of the stated null model. A broken assumption could also make the result look unusual.","Thống kê quan sát nằm ở vùng hiếm gặp của mô hình không đã nêu. Giả định sai cũng có thể làm kết quả trông bất thường."]],
    [["Why keep unsuccessful comparisons?","Vì sao giữ phép so không thành công?"], ["They show how many opportunities the analysis had to produce a striking result. A reader can then assess the selection process.","Chúng cho biết phân tích có bao nhiêu cơ hội tạo kết quả nổi bật. Người đọc nhờ đó đánh giá được cách lựa chọn."]],
    [["Is looking at subgroups always wrong?","Xem nhóm con luôn sai sao?"], ["Exploration can uncover useful hypotheses. The report should distinguish those discoveries from tests planned before examining the outcomes.","Khám phá có thể tìm ra giả thuyết hữu ích. Báo cáo cần tách phát hiện ấy khỏi phép kiểm đã lên kế hoạch từ trước khi xem kết quả."]],
    [["Can two different p-values prove a device effect?","Hai p-value khác nhau chứng minh tác động thiết bị được không?"], ["The two comparisons may have different precision. Test the difference between the estimated gains directly to address that question.","Hai phép so có thể có độ chính xác khác nhau. Bạn kiểm định trực tiếp hiệu giữa hai mức tăng ước lượng để trả lời câu hỏi ấy."]],
  ],
  phongVan: [
    [["How do you respond to a request for a green cell?","Bạn trả lời yêu cầu kiếm ô xanh thế nào?"], ["“I’d ask what decision the color will trigger and agree on the metric before looking again. Then I’d show the estimate and its range alongside the original result.”","“Em sẽ hỏi màu xanh dẫn tới quyết định nào rồi thống nhất chỉ số trước khi xem tiếp. Sau đó em trình bày ước lượng và khoảng cùng kết quả gốc.”"]],
    [["What would make you trust a replication?","Điều gì khiến bạn tin lần lặp lại?"], ["“I’d want a fresh sample, a documented plan and the same outcome definition. I’d compare the actual changes and their uncertainty because a threshold alone can hide important differences.”","“Em muốn có mẫu mới, kế hoạch ghi rõ và cùng định nghĩa kết quả. Em sẽ so mức thay đổi thực tế và độ bất định vì riêng ngưỡng có thể che khác biệt quan trọng.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-3-cac-kiem-dinh", "5.3 — Choosing a test: t-tests, chi-square, ANOVA and non-parametric tests", "5.3 — Chọn kiểm định: t-test, chi bình phương, ANOVA và kiểm định phi tham số"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
