import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-11-1-ke-chuyen',
  doc("The headline number|Con số trên tiêu đề",
    "A music club tests two invitations. The organiser wants the change per 1,000 people assigned, including those who never opened the message.|Câu lạc bộ âm nhạc thử hai mẫu thư mời. Người tổ chức muốn biết mức thay đổi trên mỗi 1.000 người được chia nhóm, kể cả người chưa mở thư.",
    "old = 20/200\nnew = 30/200\nopened = 50",
    ["round(100*(new-old), 1)","round(100*(new-old)/old)","round(1000*(new-old))"],
    ["5.0","50","50"],
    [["Relative growth uses the old rate.|Mức tăng tương đối dùng tỷ lệ cũ.",0,"50"],["Use assigned people for the decision.|Quyết định dựa trên số người được chia nhóm.",2,"500"]],
    "Distinguish points from relative growth.|Bạn phân biệt điểm phần trăm với mức tăng tương đối.",
    "The difference is 5 percentage points. The organiser can plan around 50 more replies per 1,000 as a first estimate. A range would help her assess a smaller gain.|Chênh lệch là 5 điểm phần trăm nên người tổ chức có thể tạm tính thêm 50 phản hồi trên mỗi 1.000 người. Một khoảng ước lượng sẽ giúp chị cân nhắc trường hợp mức tăng thấp hơn."),
  viet("The decision line|Câu đề xuất đầu báo cáo",
    "A repair desk needs a minimum saving before changing shifts. The lead wants one action at the top of the memo, supported by the whole interval.|Trạm sửa xe cần tiết kiệm đủ thời gian mới đổi ca. Trưởng trạm muốn đặt một đề xuất lên đầu bản ghi nhớ và dùng cả khoảng ước lượng để giải thích.",
    "Bounds is an ordered pair of plausible savings in minutes or None. Return \"adopt\" if the lower bound reaches goal minutes, \"keep\" if the upper bound is below goal, \"trial\" otherwise. Missing gives \"measure\".|`bounds` là cặp cận đã xếp của mức tiết kiệm tính bằng phút hoặc None. Trả chuỗi \"adopt\" khi cận dưới đạt `goal` phút, \"keep\" khi cận trên thấp hơn `goal`, còn lại trả \"trial\". Thiếu khoảng thì trả \"measure\".",
    "action(bounds, goal)",
    `if bounds is None:
    return "measure"
lo, hi = bounds
if lo >= goal:
    return "adopt"
return "keep" if hi < goal else "trial"`,
    [["(2, 9), 5","'trial'"],["(6, 9), 5","'adopt'"],["(-2, 3), 5","'keep'"],["None, 5","'measure'"]],
    [["The best case alone is weak evidence.|Chỉ nhìn trường hợp tốt nhất sẽ bỏ qua rủi ro.","lo >= goal","hi >= goal"],["A positive gain may fall short.|Mức tiết kiệm dương vẫn có thể hụt mục tiêu.","hi < goal","hi < 0"]],
    `if bounds is None:
    return "measure"
return ["keep","trial","adopt"][sum(x >= goal for x in bounds)]`,
    "Check whether the entire interval clears the practical target.|Bạn xem cả khoảng có đạt mục tiêu thực tế hay không.",
    "The range of 2 to 9 minutes spans the target. The lead can extend the trial while tracking delays. A single estimate would hide the risk of falling short.|Khoảng từ 2 đến 9 phút chứa mục tiêu nên trưởng trạm có thể kéo dài đợt thử và theo dõi chậm trễ. Nếu chỉ báo một ước lượng, chị dễ bỏ qua nguy cơ hụt mục tiêu."),
  viet("A stretched bar|Cột bị kéo dài",
    "A museum slide claims that attendance doubled. The curator asks for a check of the bar lengths and the evidence printed below them.|Trang trình chiếu của bảo tàng nói số khách tăng gấp đôi. Người phụ trách muốn kiểm chiều dài cột và số liệu ghi bên dưới.",
    "Rows are (visitors, tickets offered) with positive integer counts and visitors at most tickets. Base is an integer below both visitor counts. Labels is a list of printed ticket counts. For exactly two rows return (ratio of second to first visitor count as float, ratio of bar lengths above base as float, bool indicating whether both denominators are printed in order). Otherwise return None.|`rows` gồm cặp (khách, vé mở bán) nguyên dương, số khách tối đa bằng số vé. `base` là mức gốc nguyên thấp hơn cả hai số khách. `labels` ghi danh sách số vé mở bán được in. Với đúng 2 dòng, trả tuple gồm tỷ số khách lần sau so với lần đầu kiểu float, tỷ số chiều dài cột trên mức gốc theo cùng thứ tự kiểu float và cờ bool cho biết đã in đủ 2 mẫu số đúng thứ tự chưa. Thiếu hoặc thừa dòng thì trả None.",
    "audit(rows, base, labels)",
    `if len(rows) != 2:
    return None
(a, n), (b, m) = rows
return b/a, (b-base)/(a-base), labels == [n,m]`,
    [["[(90, 100), (99, 120)], 81, [100, 120]","(1.1, 2.0, True)"],["[(4, 8), (6, 9)], 0, [8]","(1.5, 1.5, False)"],["[], 0, []","None"]],
    [["The baseline changes the visible height.|Mức gốc làm đổi chiều cao nhìn thấy.","(b-base)/(a-base)","b/a"],["One denominator leaves a gap.|Chỉ in một mẫu số sẽ thiếu thông tin.","labels == [n,m]","n in labels"]],
    `if len(rows) == 2:
    counts, totals = zip(*rows)
    def ratio(origin):
        first, second = [v-origin for v in counts]
        return second/first
    return ratio(0), ratio(base), tuple(labels) == totals`,
    "Subtract the axis origin before comparing the drawn lengths.|Bạn trừ gốc trục trước khi so chiều dài vẽ ra.",
    "A 10% rise looks twice as tall. The curator can restore a zero baseline for the bars. The ticket counts also show that the share of seats filled fell.|Số khách tăng 10 % nhưng cột cao gấp đôi nên người phụ trách có thể đưa gốc trục về 0. Số vé mở bán còn cho chị thấy tỷ lệ lấp đầy đã giảm.")
);
