import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-6-1-neu-da-hoc-ml',
  doc("The holdout shelf|Kệ hàng dành để kiểm tra",
    "A florist predicts daily waste in stems. She sets aside the last two days to check the model on unseen data.|Chủ tiệm hoa dự báo số cành phải bỏ mỗi ngày. Chị dành riêng 2 ngày cuối để kiểm tra mô hình trên dữ liệu mới.",
    `actual = [8, 6, 4, 10]
pred = [8, 6, 6, 6]
errors = [a-b for a, b in zip(actual, pred)]`,
    ["errors[-2:]","sum(errors[-2:]) / 2","round((sum(e*e for e in errors[-2:]) / 2)**0.5, 3)"],
    ["[-2, 4]","1.0","3.162"],
    [["A signed mean cancels errors.|Trung bình có dấu làm sai số triệt tiêu nhau.",2,"1.0"],["The holdout has two days.|Tập kiểm tra có 2 ngày.",1,"0.5"]],
    "Use the same two days for each calculation.|Bạn dùng cùng 2 ngày cho từng phép tính.",
    "The holdout RMSE is about 3.162 stems. The florist can compare models on these same dates. The mean error of one stem hides larger daily misses.|RMSE trên tập kiểm tra khoảng 3,162 cành. Chủ tiệm có thể so các mô hình trên cùng những ngày này. Sai số trung bình 1 cành che đi những lần dự báo lệch nhiều hơn."),
  viet("Choosing a forecast|Chọn cách dự báo",
    "A marina predicts fuel use for visiting boats. Two models have already been fitted, and the manager wants to choose on held-out trips.|Bến du thuyền dự báo lượng nhiên liệu tàu ghé bến sẽ dùng. Hai mô hình đã được khớp, quản lý muốn chọn dựa trên các chuyến dành riêng để kiểm tra.",
    "Each row contains actual litres and predictions from A and B in litres. Return (RMSE A, RMSE B, winner) as two floats and a string 'A', 'B' or 'tie'. RMSE is the square root of the mean squared prediction error. Choose the smaller unrounded value. Empty gives None.|Mỗi dòng trips gồm số lít thực tế và dự báo của A, B theo lít. Trả tuple RMSE của A, RMSE của B kiểu float và chuỗi 'A', 'B' hoặc 'tie'. RMSE là căn bậc hai của trung bình bình phương sai số dự báo. Chọn giá trị nhỏ hơn trước khi làm tròn. Rỗng trả None.",
    "choose(trips)",
    `if not trips:
    return None
def rmse(j):
    return (sum((row[0]-row[j])**2 for row in trips)/len(trips))**0.5
a, b = rmse(1), rmse(2)
winner = 'A' if a < b else 'B' if b < a else 'tie'
return round(a, 3), round(b, 3), winner`,
    [["[(10, 10, 12), (10, 14, 12)]","(2.828, 2.0, 'B')"],["[(4, 5, 3)]","(1.0, 1.0, 'tie')"],["[(3, 3, 4)]","(0.0, 1.0, 'A')"],["[]","None"]],
    [["Mean absolute error uses a different loss.|Sai số tuyệt đối trung bình dùng cách tính khác.","(row[0]-row[j])**2","abs(row[0]-row[j])"],["Lower error wins.|Sai số thấp hơn thắng.","a < b","a > b"]],
    `from math import dist, sqrt
if not trips:
    return None
real, first, second = zip(*trips)
scores = [dist(real, pred)/sqrt(len(real)) for pred in (first, second)]
label = 'tie' if scores[0] == scores[1] else 'AB'[scores.index(min(scores))]
return (*map(lambda x: round(x, 3), scores), label)`,
    "Square the error on each trip before averaging.|Bạn bình phương sai số từng chuyến trước khi lấy trung bình.",
    "Model B misses by two litres on both trips. The marina can prefer B under squared loss. The result says little about why fuel use changes.|Mô hình B lệch 2 lít ở cả hai chuyến. Bến tàu có thể chọn B nếu tính tổn thất theo bình phương sai số. Kết quả ít cho biết nguyên nhân khiến mức tiêu hao thay đổi.",
    {round:'Round each RMSE with round(x, 3).|Bạn làm tròn từng RMSE bằng round(x, 3).'}),
  viet("What the badge predicts|Thẻ thành viên dự báo điều gì?",
    "A climbing gym finds that badge holders climb longer. The owner wants to know whether handing out badges will help, but experienced climbers choose badges more often.|Phòng leo núi thấy người có thẻ tập lâu hơn. Chủ phòng muốn biết phát thẻ có giúp khách tập lâu hơn không, trong khi người có kinh nghiệm thường tự chọn lấy thẻ.",
    "Each row is (experience group as string, badge flag 0 or 1, minutes). Return two float gaps, badge minus no badge, first across all people and then within groups. For the second gap average the within-group mean differences with equal group weights. Return None for empty data or any group lacking either status.|Mỗi dòng rows gồm nhóm kinh nghiệm kiểu chuỗi, cờ có thẻ 0 hoặc 1 và số phút. Trả tuple 2 hiệu float, có thẻ trừ không thẻ, trước hết trên toàn bộ khách rồi trong từng nhóm. Với hiệu thứ hai, lấy trung bình các hiệu trung bình trong nhóm, mỗi nhóm có trọng số bằng nhau. Trả None khi rỗng hoặc nhóm nào thiếu một trạng thái.",
    "compare(rows)",
    `if not rows:
    return None
def gap(data):
    yes = [t for g, flag, t in data if flag]
    no = [t for g, flag, t in data if not flag]
    return sum(yes)/len(yes) - sum(no)/len(no) if yes and no else None
groups = {g for g, flag, t in rows}
diffs = [gap([row for row in rows if row[0] == g]) for g in groups]
if None in diffs:
    return None
return gap(rows), sum(diffs)/len(diffs)`,
    [["[('n',0,10),('n',0,10),('n',1,8),('e',0,40),('e',1,38),('e',1,38)]","(8.0, -2.0)"],["[('a',0,4),('a',1,6)]","(2.0, 2.0)"],["[('a',0,4),('b',1,6)]","None"],["[]","None"]],
    [["Pooling hides experience differences.|Gộp chung che khác biệt kinh nghiệm.","sum(diffs)/len(diffs)","gap(rows)"],["The sign depends on the comparison order.|Dấu phụ thuộc thứ tự so.","sum(yes)/len(yes) - sum(no)/len(no)","sum(no)/len(no) - sum(yes)/len(yes)"]],
    `from statistics import fmean
if not rows:
    return None
groups = {}
for g, flag, minutes in rows:
    groups.setdefault(g, ([], []))[flag].append(minutes)
if any(not a or not b for a, b in groups.values()):
    return None
raw = fmean(t for g, f, t in rows if f) - fmean(t for g, f, t in rows if not f)
return raw, fmean(fmean(b)-fmean(a) for a, b in groups.values())`,
    "Compare people with the same experience first.|Bạn so người cùng mức kinh nghiệm trước.",
    "The raw gap is +8 minutes, yet each group shows −2. The owner can use experience to explain the reversal in this sample. A randomized trial would help answer the question about handing out badges.|Hiệu thô là +8 phút nhưng từng nhóm đều cho −2 phút. Chủ phòng có thể dựa vào cơ cấu kinh nghiệm để giải thích sự đảo dấu trong mẫu này. Thử nghiệm ngẫu nhiên sẽ giúp trả lời câu hỏi về việc phát thẻ.")
);
