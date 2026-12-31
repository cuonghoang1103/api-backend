import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-6-3-gia-dinh-phan-du',
  doc("A widening gap|Sai lệch mở rộng",
    "A mill predicts flour output in kg. At higher fitted output, the operator sees a wider spread of errors around zero.|Nhà máy xay dự báo sản lượng bột theo kg. Khi sản lượng khớp tăng, người vận hành thấy sai lệch phân tán rộng hơn quanh 0.",
    `fitted = [10, 10, 30, 30]
actual = [9, 11, 25, 35]
residuals = [a-f for a, f in zip(actual, fitted)]`,
    ["residuals","sum(residuals)","max(residuals[2:]) - min(residuals[2:])"],
    ["[-1, 1, -5, 5]","0","10"],
    [["Residuals use observed minus fitted.|Phần dư lấy quan sát trừ giá trị khớp.",0,"[1, -1, 5, -5]"],["The range spans both signs.|Khoảng biến thiên trải qua cả hai dấu.",2,"5"]],
    "Compare the spread at each fitted level.|Bạn so độ phân tán ở mỗi mức khớp.",
    "The spread grows from 2 to 10 kg even with a zero sum. The operator can check for unequal variance on more runs. The sum alone would hide this pattern. A curve in average residuals would suggest a problem with the linear form instead.|Độ rộng tăng từ 2 lên 10 kg dù tổng bằng 0. Người vận hành có thể kiểm tra phương sai thay đổi trên nhiều mẻ hơn. Riêng tổng sẽ che mất dấu hiệu này. Nếu trung bình phần dư đi theo đường cong thì người vận hành cần xem lại giả định tuyến tính."),
  viet("Robust uncertainty|Sai số chuẩn vững",
    "A shipyard technician estimates a slope for weld temperature against duration. She has the weights that turn each observation into a contribution to the slope and wants an HC3 standard error.|Kỹ thuật viên xưởng đóng tàu ước lượng hệ số dốc của nhiệt độ mối hàn theo thời gian. Chị có trọng số đóng góp của từng quan sát vào hệ số và muốn tính sai số chuẩn HC3.",
    "Independent rows contain (residual e in degrees Celsius, leverage h in [0,1), slope weight w per minute). Return the HC3 standard error in degrees per minute as a float, √Σ(w·e/(1−h))², with the square applied to each term before summing. Empty gives None.|Mỗi dòng độc lập trong rows gồm phần dư e theo độ C, đòn bẩy h trong [0,1) và trọng số w theo nghịch đảo phút. Trả sai số chuẩn HC3 kiểu float theo độ C mỗi phút, lấy căn của Σ(w·e/(1−h))², bình phương từng số hạng trước khi cộng. Rỗng trả None.",
    "robust(rows)",
    `if not rows:
    return None
variance = sum((w*e/(1-h))**2 for e, h, w in rows)
return variance**0.5`,
    [["[(3, 0.5, 0.5), (-4, 0.5, 0.5)]","5.0"],["[(2, 0.75, -1)]","8.0"],["[(0, 0, 1)]","0.0"],["[]","None"]],
    [["Leverage changes the contribution.|Đòn bẩy làm đổi phần đóng góp.","/(1-h)",""],["Square the full term.|Bạn bình phương cả số hạng.","(w*e/(1-h))**2","(w*e)**2/(1-h)"]],
    `from math import hypot
if not rows:
    return None
return hypot(*(e*w/(1-h) for e, h, w in rows))`,
    "Check the denominator for the high-leverage row.|Bạn kiểm mẫu số ở dòng có đòn bẩy cao.",
    "The adjusted contributions are 3 and −4, giving an SE of 5. The technician can use this uncertainty with the original slope. Repeated measurements on the same batch would need a check of dependence.|Hai phần đóng góp sau hiệu chỉnh là 3 và −4, cho SE bằng 5. Kỹ thuật viên có thể dùng sai số này với hệ số dốc ban đầu. Nếu đo nhiều lần cùng mẻ, chị cần kiểm tra sự phụ thuộc."),
  viet("Which reading moves the line?|Số đo nào kéo đường khớp?",
    "A surveying team plans to delete the largest residual. The reviewer asks for Cook’s distance to identify which record deserves a closer look.|Đội trắc địa định xoá số đo có phần dư lớn nhất. Người duyệt yêu cầu tính khoảng cách Cook để tìm hồ sơ cần kiểm tra kỹ.",
    "Given rows of (residual e in metres, leverage h in [0,1)), positive residual mean square mse in square metres and integer parameter count k including the intercept, return (first zero-based index with largest Cook distance, distance as float). Use D = e²·h/(k·mse·(1−h)²). Empty gives None.|Với rows gồm các cặp phần dư e theo mét và đòn bẩy h trong [0,1), bình phương trung bình phần dư mse dương theo mét vuông và số tham số nguyên k kể cả hệ số chặn, trả tuple chỉ số nguyên đầu tiên tính từ 0 có khoảng cách Cook lớn nhất và khoảng cách kiểu float. Dùng D = e²·h/(k·mse·(1−h)²). Rỗng trả None.",
    "influence(rows, mse, k)",
    `if not rows:
    return None
distances = [e**2*h/(k*mse*(1-h)**2) for e, h in rows]
largest = max(distances)
return distances.index(largest), round(largest, 4)`,
    [["[(3, 0.1), (1, 0.8)], 2, 2","(1, 5.0)"],["[(-2, 0.5), (2, 0.5)], 1, 2","(0, 4.0)"],["[], 1, 2","None"]],
    [["Residual size alone misses leverage.|Chỉ xét độ lớn phần dư sẽ bỏ qua đòn bẩy.","e**2*h/(k*mse*(1-h)**2)","e**2"],["The leverage correction is squared.|Hệ số hiệu chỉnh đòn bẩy cần bình phương.","(1-h)**2","(1-h)"]],
    `if not rows:
    return None
def distance(pair):
    e, h = pair
    return (e/(1-h))**2 * h / mse / k
index = max(range(len(rows)), key=lambda i: distance(rows[i]))
return index, round(distance(rows[index]), 4)`,
    "Compare distances before rounding or picking a tie.|Bạn so khoảng cách trước khi làm tròn hay xử lý đồng hạng.",
    "The smaller residual has distance 5 because its leverage is high. The reviewer can verify that record and refit without it as a sensitivity check. A valid unusual observation may still belong in the report.|Phần dư nhỏ hơn có khoảng cách 5 vì đòn bẩy cao. Người duyệt có thể xác minh hồ sơ ấy rồi thử khớp lại khi bỏ riêng dòng đó để kiểm độ nhạy. Một quan sát khác thường nhưng hợp lệ vẫn có thể cần giữ trong báo cáo.",
    {round:'Use round(D, 4) only on the selected distance.|Bạn chỉ dùng round(D, 4) cho khoảng cách đã chọn.'})
);
