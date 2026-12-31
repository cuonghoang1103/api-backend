import { bai, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The safety lead wants to ask whether the briefing was clear and the equipment easy to use. Both topics are important, but someone who understood the briefing and struggled with the equipment has no good answer. You’ll draft a survey that separates those experiences and measure how much confidence to place in its responses.", "Trưởng nhóm an toàn muốn hỏi buổi hướng dẫn có rõ và thiết bị có dễ dùng không. Cả hai đều quan trọng nhưng người hiểu bài mà loay hoay với thiết bị khó trả lời. Bạn sẽ soạn khảo sát tách hai trải nghiệm ấy rồi đo mức tin cậy có thể đặt vào phản hồi."],
  noiDung: [
    h("Who should receive the question?", "Ai cần nhận câu hỏi?"),
    p("Suppose you want to improve the first visit. A survey displayed after the tenth booking would mostly hear from people who already found a way through the difficulties. A list of first attempts, including unfinished ones, gives you a better starting point for that decision.", "Giả sử bạn muốn cải thiện lần đến đầu tiên. Khảo sát hiện sau lượt đặt thứ mười chủ yếu nghe từ người đã vượt qua khó khăn. Danh sách lần thử đầu, kể cả lần chưa xong, cho bạn điểm xuất phát tốt hơn."),
    p("The sampling frame is your practical way of reaching the target population. Check it against an independent count and ask who has no chance to appear. For a survey about the briefing itself, use the attendance list and restrict the question to people who actually heard it.", "Khung chọn mẫu là cách thực tế để tiếp cận tổng thể đích. Bạn đối chiếu với số đếm độc lập rồi hỏi ai không có cơ hội xuất hiện. Với khảo sát về buổi hướng dẫn, bạn dùng danh sách tham gia và chỉ hỏi người thực sự nghe."),
    soDo("A[Define eligible users] --> B[Ask one thing at a time]\n  B --> C[Check who replied]", "A[Xác định người đủ điều kiện] --> B[Mỗi lần hỏi một việc]\n  B --> C[Kiểm ai đã trả lời]"),
    h("Try answering your own question", "Tự thử trả lời câu hỏi"),
    p("Imagine hearing “How helpful was our excellent safety briefing?” immediately after the instructor hands you a form. The praise tells you which answer is welcome, and the instructor’s presence can make criticism uncomfortable. This leading question invites a response that may differ from what you actually experienced.", "Bạn hình dung nghe câu “Buổi hướng dẫn an toàn tuyệt vời của chúng tôi hữu ích đến đâu?” ngay khi người hướng dẫn đưa phiếu. Lời khen cho biết câu trả lời nào được mong đợi, còn người hướng dẫn đứng đó khiến bạn ngại chê. Câu dẫn dắt ấy dễ gợi phản hồi khác trải nghiệm thật."),
    p("A double-barreled question combines two judgments in one answer. Split the briefing and the equipment into separate items, then give each a reference period. A person who never used the equipment needs a way to say so without choosing the middle category.", "Câu hỏi kép (double-barreled question) gộp hai nhận xét trong một câu trả lời. Bạn tách buổi hướng dẫn và thiết bị thành hai mục rồi cho mỗi mục một khoảng thời gian tham chiếu. Người chưa dùng thiết bị cần cách nói rõ điều đó mà không phải chọn mức giữa."),
    bang([["Purpose", "Mục đích"], ["Question", "Câu hỏi"], ["Response", "Cách trả lời"]], [["Eligibility", "Điều kiện"], ["Did you attend today’s briefing?", "Bạn có dự buổi hướng dẫn hôm nay không?"], ["Yes or no", "Có hoặc không"]], [["Clarity", "Độ rõ"], ["How clear were the instructions for shutting down the device?", "Hướng dẫn tắt thiết bị rõ đến đâu?"], ["Five levels of clarity", "Năm mức độ rõ"]], [["Use", "Sử dụng"], ["Did you try switching the device off today?", "Hôm nay bạn có thử tắt thiết bị không?"], ["Yes or no", "Có hoặc không"]], [["Difficulty", "Độ khó"], ["How easy was it to switch the device off?", "Bạn tắt thiết bị dễ đến đâu?"], ["Five levels of ease", "Năm mức độ dễ"]]),
    p("Ask about clarity only after a yes to attendance and difficulty only after a yes to use. Include a way to skip a question and distinguish that choice from a question that never appeared. Ask a few people to explain the questions in their own words before sending the form widely.", "Bạn chỉ hỏi độ rõ sau khi người trả lời xác nhận tham gia và hỏi độ khó khi đã dùng. Cho phép bỏ qua câu hỏi và phân biệt lựa chọn ấy với câu chưa từng hiện. Bạn nhờ vài người giải thích câu hỏi theo lời họ trước khi gửi rộng."),
    h("What the middle choice means", "Mức giữa nghĩa là gì?"),
    p("A Likert item asks how strongly someone agrees with a statement. For instance, ask whether the shutdown instructions were clear, offering strongly disagree, disagree, neither agree nor disagree, agree and strongly agree. A set of related items can form a scale if you have evidence they measure the same underlying idea.", "Một mục Likert hỏi mức đồng ý với phát biểu. Chẳng hạn hỏi hướng dẫn tắt máy có rõ không, cho các mức rất không đồng ý, không đồng ý, trung lập, đồng ý và rất đồng ý. Một tập mục liên quan có thể thành thang đo nếu có bằng chứng chúng đo cùng khái niệm."),
    p("Imagine five answers split between the two extremes and five answers all in the middle. A single average can hide that disagreement. Report the counts in order and, if you need a headline, specify in advance which categories count as favorable.", "Bạn hình dung năm câu trả lời chia giữa hai cực và năm câu đều ở giữa. Một trung bình có thể che bất đồng ấy. Bạn báo số đếm theo thứ tự và nếu cần con số chính thì định trước mức nào tính là thuận lợi."),
    h("Simulate a survey with missing voices", "Mô phỏng khảo sát thiếu tiếng nói"),
    p("The training file from lesson 0.1 contains no survey answers. For this exercise, pretend that attendees with fewer errors tend to agree that the instructions were clear. We can then make satisfied people more likely to reply and see how far the reported share moves.", "Tệp training ở bài 0.1 không chứa câu trả lời khảo sát. Trong bài tập này, giả sử người đã học ít lỗi hơn có xu hướng đồng ý hướng dẫn rõ. Sau đó ta cho người hài lòng dễ trả lời hơn để thấy tỷ lệ báo cáo đổi bao xa."),
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("training.csv").query("trained == 1")
score = np.clip(7 - np.floor(d.error_score / 2), 1, 5).astype(int)
rng = np.random.default_rng(24)
reply = rng.random(len(d)) < np.where(score >= 4, .75, .2)
for answers in [score, score[reply]]:
    print(len(answers), answers.value_counts().sort_index().to_dict())
    print(round((answers >= 4).mean(), 3))
print("response", round(reply.mean(), 3))`,
      `1339 {1: 7, 2: 53, 3: 145, 4: 305, 5: 829}
0.847
881 {2: 12, 3: 35, 4: 232, 5: 602}
0.947
response 0.658`, "python"),
    p("The filter selects participants and the next line turns each pair of error points into a step down the simulated scale. Clipping keeps every answer between one and five. The random draw then gives favorable answers a higher chance of appearing in the survey.", "Bộ lọc chọn người tham gia, dòng sau cứ mỗi hai điểm lỗi lại hạ một bậc trên thang giả lập. Phép chặn giữ mọi câu trả lời từ một đến năm. Lượt rút ngẫu nhiên cho câu thuận lợi cơ hội xuất hiện trong khảo sát cao hơn."),
    p("The loop prints the full distribution first and the observed distribution second. The last line counts the fraction responding among all invited attendees. In a real survey the first distribution would be hidden, which is why you need a plan for checking nonresponse.", "Vòng lặp in phân bố đầy đủ trước rồi phân bố quan sát sau. Dòng cuối đếm phần trả lời trong mọi người được mời. Trong khảo sát thật phân bố đầu bị ẩn nên bạn cần kế hoạch kiểm việc không trả lời."),
    loi("A survey owner treats every blank as neutral because the spreadsheet needs a number. The apparent middle group grows and the report hides how many people skipped the question. Keep skipped and inapplicable answers separate.", "Người phụ trách coi mọi ô trống là trung lập vì bảng tính cần số. Nhóm giữa phình ra và báo cáo che số người bỏ qua câu hỏi. Bạn giữ riêng câu bị bỏ qua và câu không áp dụng."),
    p("Suppose the safety lead can follow up with only twenty people. A useful choice is to sample from the people who did not respond, rather than asking the most enthusiastic participants to repeat their answers. Start with a brief neutral invitation and record whether the person could be reached, declined or completed the question.", "Giả sử trưởng nhóm chỉ có thể liên hệ thêm hai mươi người. Cách hữu ích là lấy mẫu từ người chưa trả lời thay vì nhờ người nhiệt tình nhất lặp câu trả lời. Bạn bắt đầu bằng lời mời ngắn trung lập rồi ghi có liên hệ được, bị từ chối hay đã hoàn tất câu hỏi."),
    p("A follow-up conversation may reveal that some people never saw the invitation because they left the page before the form loaded. Others may have avoided a survey that asked for their identity beside a complaint. Those two stories suggest different changes to the survey, even if they produce exactly the same response count.", "Cuộc trò chuyện tiếp theo có thể cho thấy vài người chưa từng thấy lời mời vì rời trang trước khi phiếu tải xong. Người khác có thể tránh khảo sát yêu cầu danh tính bên cạnh lời phàn nàn. Hai chuyện gợi ý thay đổi khác nhau dù tạo đúng cùng số phản hồi."),
    p("You can also compare known characteristics across the invitation list and the replies. If experienced users reply more often, show the response rate by experience and consider giving each experience group its original share of the population. This adjustment still assumes that respondents within each group can represent the people who stayed silent there.", "Bạn còn có thể so đặc điểm đã biết giữa danh sách mời và phản hồi. Nếu người có kinh nghiệm trả lời nhiều hơn, bạn hiện tỷ lệ phản hồi theo kinh nghiệm và cân nhắc cho mỗi nhóm tỷ trọng gốc trong tổng thể. Điều chỉnh này vẫn giả định người trả lời trong từng nhóm đại diện được cho người im lặng cùng nhóm."),
    p("For the meeting, write the number invited next to the number answering the specific item. If a person completed the form but skipped the clarity question, that person belongs in the invitation count but contributes no clarity score. This distinction keeps the headline tied to the question the lead asked.", "Khi họp, bạn ghi số được mời cạnh số trả lời mục cụ thể. Nếu ai hoàn tất phiếu nhưng bỏ câu độ rõ, họ thuộc số được mời nhưng không góp điểm độ rõ. Phân biệt này giữ con số chính sát câu trưởng nhóm hỏi."),
    p("That also gives the next survey designer a baseline for checking whether a shorter form actually improved completion of the question that matters.", "Nhờ vậy người soạn khảo sát tiếp theo có mốc để kiểm phiếu ngắn hơn có thật sự giúp nhiều người trả lời câu quan trọng không."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Repeat the simulated survey with two different response rules. Compare the response rates and the favorable shares.", "Lặp khảo sát giả lập với hai luật trả lời khác nhau. So tỷ lệ phản hồi và phần thuận lợi."],
    ["Calculate the lowest and highest favorable shares compatible with each observed survey if every missing person could choose either side.", "Tính tỷ lệ thuận lợi thấp nhất và cao nhất phù hợp từng khảo sát nếu mỗi người thiếu có thể chọn bên nào cũng được."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("training.csv").query("trained == 1")
good = d.error_score < 8
u = np.random.default_rng(24).random(len(d))
for chance in [.3, np.where(good, .75, .2)]:
    reply = u < chance
    positive = (good & reply).sum()
    print(reply.sum(), round(reply.mean(), 3), round(good[reply].mean(), 3))
    print(round(positive / len(d), 3), round((positive + (~reply).sum()) / len(d), 3))
print("full", round(good.mean(), 3))`,
      `391 0.292 0.829
0.242 0.95
881 0.658 0.947
0.623 0.965
full 0.847`, "python"),
    p("The first rule gives everyone the same chance to respond. The second reuses the same random numbers but favors people with positive answers. In this simulation a score below eight corresponds to the top two categories in the earlier code.", "Luật đầu cho mọi người cơ hội phản hồi ngang nhau. Luật sau dùng lại dãy số nhưng ưu tiên người có câu trả lời tích cực. Trong mô phỏng này điểm dưới tám tương ứng hai mức cao nhất trong đoạn mã trước."),
    p("The lower limit counts only known favorable answers and divides by everyone invited. The upper limit adds every missing case to the numerator. A higher response rate can narrow this range even while the respondents alone give a more biased estimate.", "Cận dưới chỉ đếm câu thuận lợi đã biết và chia cho mọi người được mời. Cận trên cộng mọi ca thiếu vào tử số. Tỷ lệ phản hồi cao hơn có thể thu hẹp khoảng dù riêng người trả lời cho ước lượng lệch hơn."),
  ],
  tuKiem: [
    [["What is wrong with “clear and useful”?", "“Rõ và hữu ích” có vấn đề gì?"], ["One person may agree with only half the sentence. Separate items let you see which part needs work.", "Một người có thể chỉ đồng ý nửa câu. Tách mục giúp thấy phần cần cải thiện."]],
    [["Is a skipped item a neutral response?", "Bỏ qua có phải trả lời trung lập không?"], ["Neutral is an actual choice. A skip leaves the person’s opinion unknown.", "Trung lập là lựa chọn thực sự. Bỏ qua khiến ý kiến chưa biết."]],
    [["Does a low response rate prove bias?", "Ít phản hồi có chứng minh thiên lệch không?"], ["Bias depends on how respondents differ from others. Low coverage makes those differences harder to rule out.", "Thiên lệch phụ thuộc người trả lời khác người khác thế nào. Bao phủ thấp khiến khó loại trừ khác biệt."]],
    [["Why test wording with a few users?", "Vì sao thử câu chữ với vài người?"], ["They may understand a term differently from the author. A short conversation can reveal that before the survey goes out.", "Họ có thể hiểu thuật ngữ khác tác giả. Trò chuyện ngắn phát hiện điều đó trước khi phát phiếu."]],
  ],
  phongVan: [
    [["What would you report beside satisfaction?", "Bạn báo gì bên cạnh mức hài lòng?"], ["“I’d show who was eligible, how many responded and the distribution of answers. Then I’d check whether people with fewer visits were missing disproportionately.”", "“Em hiện ai đủ điều kiện, bao nhiêu người trả lời và phân bố câu trả lời. Sau đó em kiểm người ít đến có vắng mặt quá nhiều không.”"]],
    [["How would you improve response quality?", "Bạn cải thiện chất lượng phản hồi thế nào?"], ["“I’d make the form short and ask specific questions shortly after the visit. I’d also let people answer privately so they can describe problems honestly.”", "“Em làm phiếu ngắn và hỏi cụ thể ngay sau lần đến. Em cũng cho trả lời riêng để mọi người mô tả vấn đề trung thực.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-1-thong-ke-mo-ta", "2.1 — Descriptive statistics that survive outliers: median, IQR, MAD, trimmed mean", "2.1 — Thống kê mô tả chịu được ngoại lệ: trung vị, IQR, MAD, trung bình cắt"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
