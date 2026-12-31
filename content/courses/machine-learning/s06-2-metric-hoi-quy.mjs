import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Two teams want to use their models to schedule room cleaning. The first reports an average miss of ten minutes. The second says it explains eight tenths of the variation in the ledger. The desk wants to know which one will leave staff waiting outside. We’ll calculate four scores from the same bookings and identify what all four leave out.", "Hai đội cùng xin dùng mô hình của mình để xếp giờ dọn phòng. Đội thứ nhất nói sai trung bình 10 phút, đội thứ 2 nói giải thích được 8/10 biến động trong sổ. Quầy muốn biết mô hình nào hay khiến nhân viên phải đứng chờ, nên ta sẽ tính 4 chỉ số từ cùng vài phiếu rồi tìm phần câu trả lời mà cả 4 đều bỏ sót."],
  noiDung: [
    h("How much does one long wait matter?",
      "Một lần chờ lâu có đáng kể không?"),
    p("Suppose three groups stay for 40, 50 and 60 minutes. Model A predicts 40, 50 and 72 minutes. Model B predicts 36, 46 and 56. To find the size of each miss, subtract the prediction from the observation and discard any minus sign. That gives the absolute error.",
      "Giả sử ba nhóm dùng phòng 40, 50 và 60 phút. Mô hình A đoán 40, 50 và 72 phút, còn B đoán 36, 46 và 56 phút. Để biết mỗi lần lệch bao xa, ta lấy số thật trừ số đoán rồi bỏ dấu âm nếu có, tức lấy giá trị tuyệt đối của lỗi."),
    p("Look at the three pairs of bars. A gets the first two bookings exactly right, leaving bars of zero height. On the last booking alone, A misses by as much as B does over all three visits combined. Notice what that means for waiting. A predicts 72 minutes for a visit that lasts 60, so the cleaner arrives twelve minutes late. With B the cleaner arrives early and waits four minutes each time.",
      "Nhìn ba cặp cột, bạn sẽ thấy 2 lượt đầu A khớp hẳn nên cột cao bằng 0. Tới lượt cuối, cả ba lần sai của B cộng lại mới bằng một lần sai của A. Nhưng có một chi tiết cần để ý khi nói về chuyện chờ. A đoán 72 phút cho lượt chỉ dùng 60 phút, nên nhân viên đến muộn 12 phút, còn với B thì họ tới sớm và phải chờ 4 phút ở mỗi lượt."),
    hinh({x:[0,7],y:[0,15],truc:["booking pairs","cặp phiếu","minutes","phút"],tenX:[[1,"A"],[2,"B"],[3,"A"],[4,"B"],[5,"A"],[6,"B"]],ve:[{cot:[[1,0],[3,0],[5,12]],chu:"A"},{cot:[[2,4],[4,4],[6,4]],mau:"cam",chu:"B"}]},"Absolute errors for A and B on each of three visits.","Độ lệch tuyệt đối của A và B trên từng lượt."),
    p("Both teams have twelve minutes of absolute error across three visits, giving four minutes each. This is MAE, the mean absolute error. If every minute of error causes the same inconvenience, a tie makes sense. If a single long delay can disrupt the next cleaning slot, the desk may want a different scoring rule.",
      "Tổng độ lệch của mỗi đội là 12 phút, chia cho 3 lượt thì cùng được 4 phút. Chỉ số này gọi là MAE, tức trung bình lỗi tuyệt đối. Nếu mỗi phút lệch đều phiền như nhau thì ta có lý do để coi hai đội ngang nhau, nhưng nếu một lần lệch quá lâu làm lỡ cả lượt dọn tiếp theo thì quầy sẽ muốn tính khác."),
    p("Try squaring each miss before averaging. For A we divide 144 by three to get 48. For B we have three values of 16, averaging 16. This is MSE, the mean squared error. Its units are square minutes, which makes it awkward to explain to the person scheduling the work.",
      "Thử bình phương từng độ lệch rồi mới lấy trung bình. Với A, ta lấy 144 chia 3 được 48, còn B có ba lần 16 nên trung bình vẫn là 16. Đó là MSE, tức trung bình lỗi bình phương, có đơn vị phút bình phương nên khó nói trực tiếp với người xếp lịch."),
    p("To return to minutes, find the number that gives the MSE when multiplied by itself. The square root of 48 is about 6.93 and the square root of 16 is four. This gives RMSE, the root mean squared error. Large misses still count more heavily than under MAE, but the result now uses the same units as the schedule.",
      "Muốn quay về phút, ta tìm số mà nhân với chính nó sẽ ra MSE. Căn bậc 2 của 48 gần bằng 6,93, còn căn của 16 là 4. Đó là RMSE, tức căn của trung bình lỗi bình phương, vẫn phạt lỗi lớn mạnh hơn MAE nhưng giờ đã cùng đơn vị với lịch."),
    h("Against someone who only knows the average",
      "So với một người chỉ biết lấy trung bình"),
    p("With just the three observations, we can use their mean of 50 to measure how much the sessions vary. Subtract 50 from each observation to get −10, 0 and 10. Their squares add to 100 + 0 + 100 = 200. Use the first bar as a reference and compare the next two to see what each team saved.",
      "Nếu chỉ biết ba số thật, ta có thể lấy trung bình 50 làm mốc để xem các buổi lệch nhau tới đâu. Lấy số thật trừ 50, ta được −10, 0 và 10, nên tổng bình phương là 100 + 0 + 100 = 200. Nhìn cột đầu làm chuẩn rồi so hai cột tiếp theo để xem mỗi đội đã giảm được bao nhiêu."),
    hinh({x:[0,5],y:[0,240],truc:["method","cách đoán","squared minutes","phút bình phương"],tenX:[[1,["mean","mốc"]],[2,"A"],[3,"B"]],ve:[{cot:[[1,200]],chu:["mean","mốc"]},{cot:[[2,144]],mau:"cam",chu:"A"},{cot:[[3,48]],mau:"la",chu:"B"}]},"The reference costs 200, A costs 144 and B costs 48.","Mốc có tổng 200, A có 144 và B có 48."),
    p("Team A still has 144 out of 200, or 72% of the original squared error. How much did it remove? Subtract 72% from 100% and you get 28%. Team B retains only 48 out of 200, a reduction of 76%. Let S be the model’s sum of squared errors and T the same sum for the mean prediction. Then R² = 1 − S/T. Subtract the fraction S divided by T from 1 to get 0.28 for A and 0.76 for B.",
      "Đội A còn 144 trên 200, tức vẫn giữ 72% mức lỗi ban đầu. Vậy họ đã bớt được bao nhiêu? Lấy 100% trừ 72% ta được 28%, còn đội B chỉ giữ 48 trên 200 nên bớt được 76%. Viết gọn lại, nếu S là tổng bình phương lỗi của máy và T là tổng ấy khi đoán bằng trung bình, thì R² = 1 − S/T. Ta lấy 1 trừ tỷ lệ S chia T, nên A đạt 0,28 và B đạt 0,76."),
    p("Predict 70 for all three bookings and the squared errors add up to 900 plus 400 plus 100, or 1,400. Dividing by 200 gives seven, so R² is minus six. A negative score means the model did worse than the mean reference, something that can easily happen on new data.",
      "Nếu cả ba dự đoán đều bằng 70, tổng lỗi bình phương sẽ là 900 + 400 + 100 = 1.400. Chia cho 200 được 7, nên R² bằng −6. Điểm âm nghĩa là máy còn tệ hơn mốc trung bình, chuyện hoàn toàn có thể xảy ra trên dữ liệu mới."),
    h("Reading four scores on one line",
      "Đọc 4 số trên cùng một dòng"),
    p("Using the data from lesson 0.1, we keep attended visits and train on the same two inputs as before. The first line reports the linear model. The second predicts the training average for every session. This is a baseline the receptionist could actually use because it was available before the test outcomes arrived.",
      "Với bộ dữ liệu ở bài 0.1, ta giữ những lượt có mặt và học từ hai cột như bài trước. Dòng đầu sẽ là mô hình tuyến tính, dòng sau là cách đoán mọi buổi đều dài bằng trung bình của tập học. Mốc này có thể dùng thật ở quầy vì nó đã có trước khi ta biết kết quả của tập kiểm tra."),
    chay(`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.metrics import root_mean_squared_error, r2_score

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 4800], d[d.booking_id > 4800]
cols = ["minutes_booked", "group_size"]
m = LinearRegression().fit(a[cols], a.minutes_used)
y = b.minutes_used
for p in (m.predict(b[cols]), [a.minutes_used.mean()] * len(b)):
    print(*(round(f(y, p), 3) for f in (
        mean_absolute_error, mean_squared_error, root_mean_squared_error, r2_score
    )))`, `9.498 141.01 11.875 0.808
22.037 732.739 27.069 -0.0`, "python"),
    p("After filtering and splitting by booking ID, <code>fit</code> learns from a and y holds the actual minutes for b. The loop first takes the model predictions, then repeats the training mean once per visit. Each function receives observations first and predictions second. Read the output from left to right as MAE, MSE, RMSE and R². Use <code>root_mean_squared_error</code> directly because the MSE function no longer accepts <code>squared=False</code>.",
      "Sau khi lọc và chia theo mã lượt, <code>fit</code> học từ a, còn y giữ số phút thật của b. Vòng lặp lấy dự đoán của máy trước rồi mới thử danh sách lặp lại trung bình tập học cho đủ số lượt. Mỗi hàm nhận số thật trước, số đoán sau, nên ta đọc từ trái sang phải lần lượt là MAE, MSE, RMSE và R². Riêng RMSE có hàm <code>root_mean_squared_error</code> vì cách truyền <code>squared=False</code> cho hàm MSE đã bị bỏ."),
    p("Compared with the constant prediction, the model cuts MAE from 22.037 to 9.498 minutes and RMSE from 27.069 to 11.875. Why does the last line print −0.0? For R² the library uses the mean of the visits being graded as its reference. We predicted the training mean, so even a slight difference between the averages produces a small negative score that rounds to zero.",
      "So với cách lấy trung bình, máy kéo MAE từ 22,037 xuống 9,498 phút và RMSE từ 27,069 xuống 11,875 phút. Vậy tại sao dòng cuối lại in −0,0? Khi chấm R², thư viện lấy trung bình của chính các lượt đang chấm làm mốc. Ta đã dùng trung bình của sổ học để đoán, nên chỉ cần 2 mức trung bình hơi khác nhau là điểm đã hơi âm, rồi tròn về 0 khi in."),
    p("The desk might ask why we use minutes when the calendar displays hours. Convert B’s three four-minute misses to hours and each becomes one fifteenth of an hour. MAE and RMSE shrink by that same factor. MSE shrinks much faster because squaring applies the conversion twice. R² stays the same because the model’s total squared error and the reference total change in exactly the same proportion.",
      "Quầy còn có thể hỏi tại sao ta cứ tính bằng phút trong khi lịch trên màn hình chia theo giờ. Nếu đổi ba lần lệch 4 phút của B thành giờ, mỗi lần chỉ còn 1/15 giờ. MAE và RMSE đều giảm theo đúng tỷ lệ ấy, còn MSE giảm nhanh hơn vì ta đổi đơn vị hai lần khi bình phương. R² giữ nguyên vì cả tổng lỗi của máy lẫn của mốc đều đổi theo cùng một tỷ lệ."),
    p("This gives us a way to catch a subtle reporting error. If team A reports MAE in minutes and team B uses hours, the numbers alone could make B look dramatically better. Before comparing, I’d ask each team to include the unit, the number of visits and the treatment of absences. A team recording zero minutes for every absence answers a different question from a team that evaluates attended sessions alone.",
      "Điều này giúp phát hiện một lỗi báo cáo khá kín đáo. Nếu đội A ghi MAE bằng phút và đội B ghi bằng giờ, chỉ nhìn hai con số sẽ dễ tưởng B tốt hơn rất nhiều. Trước khi so, tôi sẽ xin cả hai đội ghi bên cạnh kết quả đơn vị, số lượt được chấm và quy tắc xử lý lượt vắng. Một đội tính cả lượt vắng thành 0 phút sẽ đang trả lời câu hỏi khác với đội chỉ xét khách đến."),
    loi("Someone reads R² of 0.808 as 80.8% correct because they’re used to classification scores. The desk might expect just one miss in five even though nearly every prediction could be off by a few minutes. To count acceptable predictions, first ask the desk how many minutes of error it can tolerate.",
      "Có người đọc R² bằng 0,808 thành 80,8% số lượt được đoán đúng vì quen với điểm phân loại. Quầy sẽ hiểu nhầm rằng cứ 5 lần chỉ có một lần sai, trong khi gần như mọi lượt đều có thể lệch vài phút. Muốn đếm số lượt đủ gần, ta phải hỏi quầy chấp nhận lệch bao nhiêu phút."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Assume the cleaner arrives at the predicted time. Count visits involving a wait longer than 15 minutes and visits where the room stood empty for more than 15 minutes before the cleaner arrived.", "Giả sử nhân viên đến đúng giờ máy đoán. Đếm riêng số lượt họ phải chờ quá 15 phút và số lượt phòng đã trống quá 15 phút trước khi họ đến."], ["Find the absolute error within which roughly nine out of ten visits fall. Write two sentences explaining the result to the shift supervisor.", "Tìm mức lệch tuyệt đối mà khoảng 9 phần 10 số lượt nằm trong đó. Viết hai câu giải thích cho người phụ trách ca trực."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.linear_model import LinearRegression

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 4800], d[d.booking_id > 4800]
cols = ["minutes_booked", "group_size"]
m = LinearRegression().fit(a[cols], a.minutes_used)
e = b.minutes_used - m.predict(b[cols])
print(len(e), (e > 15).sum(), (e < -15).sum())
print(round(e.abs().quantile(0.9), 2))`, `969 98 99
19.24`, "python"),
    p("The line defining <code>e</code> preserves the sign so we can tell whether the cleaner arrives early or late. Of 969 sessions, 98 ran more than 15 minutes beyond the prediction and 99 ended more than 15 minutes early. Only on the last line do we drop the sign and use <code>quantile</code> to find the cutoff covering about 90% of visits, here 19.24 minutes. For a desk trying to reduce waiting, I’d report those 98 visits separately because the other 99 create a different problem.",
      "Dòng <code>e</code> giữ cả dấu của lỗi để ta biết nhân viên đến sớm hay muộn. Trong 969 lượt, có 98 lần khách còn ở lại quá 15 phút so với dự kiến, còn 99 lần phòng đã trống quá 15 phút. Đến dòng cuối ta mới bỏ dấu để <code>quantile</code> tìm mốc mà khoảng 90% số lượt nằm trong đó, ở đây là 19,24 phút. Nếu quầy muốn bớt cảnh đứng chờ, tôi sẽ báo riêng 98 lượt đầu vì 99 lượt kia gây ra chuyện khác."),
  ],
  tuKiem: [
    [["Why do A and B have equal MAE?", "Vì sao A và B có MAE bằng nhau?"],
      ["Both miss by twelve minutes across three visits. MAE averages that total and hides whether it came from one large miss or several small ones.", "Cả hai đều lệch tổng cộng 12 phút trên 3 lượt. MAE chia đều tổng ấy nên không cho biết lỗi tập trung vào 1 lượt hay rải đều."]],
    [["Why is A’s RMSE higher?", "Vì sao RMSE của A cao hơn?"],
      ["Squaring twelve gives 144, nine times the square of four. Taking the square root after averaging preserves that ordering.", "Bình phương làm lỗi 12 phút thành 144, lớn gấp 9 lần bình phương lỗi 4 phút. Lấy căn sau khi tính trung bình vẫn giữ thứ tự ấy."]],
    [["Does a negative R² indicate a library bug?", "R² âm có phải lỗi thư viện không?"],
      ["A negative score can occur when squared errors exceed the mean reference. Check the predictions and reference on the same sample before drawing conclusions.", "Điểm âm có thể xuất hiện khi tổng lỗi bình phương vượt mốc trung bình. Hãy kiểm tra dự đoán và mốc trên cùng tập trước khi kết luận."]],
    [["Why are there two different mean references?", "Vì sao hai mốc trung bình khác nhau?"],
      ["The training mean is a usable prediction before outcomes are known. The test mean measures variation in the evaluated sample for R².", "Mốc tập học là cách đoán có thể dùng trước khi biết đáp án. Trung bình tập kiểm tra là điểm tham chiếu để đo độ biến động khi chấm R²."]],
  ],
  phongVan: [
    [["Which metric would you report to the scheduler?", "Anh báo chỉ số nào cho người xếp lịch?"],
      ["“I’d report MAE in minutes to convey the scale of a typical miss. I’d add the number of waits beyond their limit because one long delay can disrupt the rest of the schedule.”", "“Tôi báo MAE bằng phút để họ hình dung mức lệch thường gặp. Tôi thêm số lần phải đợi quá giới hạn vì một ca trễ dài có thể ảnh hưởng cả lịch sau.”"]],
    [["How would you compare R² across two rooms?", "Anh so R² giữa hai phòng thế nào?"],
      ["“I’d look at how much usage times vary in each room. The same error in minutes can yield very different R² scores if one room has a much more regular schedule.”", "“Tôi xem cả độ phân tán thời gian sử dụng của mỗi phòng. Cùng một mức lỗi tính bằng phút có thể cho R² rất khác nếu một phòng có lịch đều hơn phòng kia.”"]],
  ],
  tiep: link("machine-learning", "ml-6-3-regularization", "6.3 — Ridge and Lasso: regularization for regression", "6.3 — Ridge và Lasso: regularization cho hồi quy"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-4-bao-cao-ket-qua", "10.4 — Reporting results honestly", "10.4 — Báo cáo kết quả trung thực"), link("statistics-data-science", "stats-ds-2-1-thong-ke-mo-ta", "2.1 — Descriptive statistics that survive outliers: median, IQR, MAD, trimmed mean", "2.1 — Thống kê mô tả chịu được ngoại lệ: trung vị, IQR, MAD, trung bình cắt")],
});
