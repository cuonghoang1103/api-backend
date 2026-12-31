import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-6-4-bien-phan-loai',
  doc("Three types of paper|Ba loại giấy",
    "A bookbinder models cost in coins per cover. Plain paper is the reference, so the indicators for linen and silk are both zero for plain paper.|Thợ đóng sách ước lượng chi phí mỗi bìa theo đồng xu. Giấy thường là nhóm tham chiếu nên hai biến chỉ báo giấy vải và giấy lụa đều bằng 0 khi dùng giấy thường.",
    `def price(linen, silk):
    return 12 + 3*linen + 7*silk`,
    ["price(0, 0)","price(1, 0)","price(0, 1) - price(1, 0)"],
    ["12","15","4"],
    [["The reference keeps the intercept.|Nhóm tham chiếu giữ hệ số chặn.",0,"0"],["The silk coefficient compares with plain paper.|Hệ số giấy lụa so với giấy thường.",2,"7"]],
    "Compute both fitted costs before subtracting.|Bạn tính cả hai chi phí khớp rồi mới trừ.",
    "Silk costs four coins more than linen in the model. The binder can use that gap when quoting an upgrade. The seven-coin premium applies to a switch from plain paper.|Theo mô hình, giấy lụa đắt hơn giấy vải 4 đồng xu. Thợ đóng sách có thể dùng hiệu này để báo giá nâng cấp. Mức tăng 7 đồng xu ứng với chuyển từ giấy thường."),
  viet("Two slopes|Hai hệ số dốc",
    "A bakery oven warms trays of two materials. An engineer models temperature after x minutes with a separate slope for steel.|Lò nướng làm nóng khay bằng hai vật liệu. Kỹ sư mô hình hoá nhiệt độ sau x phút với hệ số dốc riêng cho khay thép.",
    "Coefficients are (intercept a, time slope b, steel indicator coefficient c, interaction d) for temperature a+b·x+c·steel+d·x·steel in degrees Celsius. Steel is 1 and ceramic 0. Return four floats (ceramic temperature, steel temperature, steel minus ceramic, steel slope in degrees per minute). Empty coefficients gives None.|Bộ coef gồm hệ số chặn a, hệ số thời gian b, hệ số chỉ báo thép c và tương tác d cho nhiệt độ a+b·x+c·steel+d·x·steel theo độ C. Khay thép có steel = 1, khay gốm có steel = 0. Trả tuple 4 float gồm nhiệt độ khay gốm, nhiệt độ khay thép, hiệu thép trừ gốm và hệ số dốc của thép theo độ C mỗi phút. coef rỗng trả None.",
    "heat(coef, x)",
    `if not coef:
    return None
a, b, c, d = coef
base = a + b*x
gap = c + d*x
return float(base), float(base+gap), float(gap), float(b+d)`,
    [["(20, 4, 2, -1), 5","(40.0, 37.0, -3.0, 3.0)"],["(10, 2, 3, 4), 0","(10.0, 13.0, 3.0, 6.0)"],["(), 1","None"]],
    [["Interaction changes the gap over time.|Tương tác làm hiệu thay đổi theo thời gian.","c + d*x","c"],["Steel keeps the base slope too.|Khay thép vẫn có phần dốc cơ sở.","float(b+d)","float(d)"]],
    `if not coef:
    return None
a, b, c, d = coef
steel = a+c+(b+d)*x
ceramic = a+b*x
return tuple(map(float, (ceramic, steel, steel-ceramic, b+d)))`,
    "Set the indicator to 0 and 1 in the same equation.|Bạn thay chỉ báo bằng 0 rồi 1 trong cùng phương trình.",
    "At five minutes the steel tray is three degrees cooler. The engineer can adjust timing by material. The initial two-degree advantage has reversed because steel warms more slowly in this model.|Sau 5 phút, khay thép nguội hơn 3 độ C. Kỹ sư có thể điều chỉnh thời gian theo vật liệu. Mức hơn 2 độ C lúc đầu đã đảo chiều vì theo mô hình, thép nóng lên chậm hơn."),
  viet("Two copies of distance|Hai cách ghi quãng đường",
    "A taxi fleet uses both kilometres and a noisy estimate from wheel turns. An analyst sees a sign change and wants to check how much each predictor overlaps with the others.|Đội taxi dùng cả quãng đường theo km lẫn ước lượng từ số vòng bánh xe có nhiễu. Người phân tích thấy hệ số đổi dấu và muốn kiểm tra mỗi biến trùng thông tin với các biến còn lại đến đâu.",
    "Input scores lists R² from regressing each predictor on all the others with an intercept, between 0 and 1 inclusive. Return pairs (VIF as float or None, flag as bool) in a list. Use VIF = 1/(1−R²), flag at VIF ≥ 5. At R² = 1 return (None, True) for exact dependence. Empty gives [].|Danh sách scores chứa R² từ hồi quy từng biến trên các biến còn lại có hệ số chặn, từ 0 đến 1 kể cả hai đầu. Trả danh sách cặp VIF kiểu float hoặc None và cờ bool. Dùng VIF = 1/(1−R²), bật cờ khi VIF ≥ 5. Khi R² = 1 trả (None, True) vì phụ thuộc chính xác. Rỗng trả [].",
    "overlap(scores)",
    `out = []
for r in scores:
    if r == 1:
        out.append((None, True))
    else:
        vif = 1/(1-r)
        out.append((round(vif, 3), vif >= 5))
return out`,
    [["[0, 0.75, 0.8, 1]","[(1.0, False), (4.0, False), (5.0, True), (None, True)]"],["[0.9, 0.5]","[(10.0, True), (2.0, False)]"],["[]","[]"]],
    [["VIF uses unexplained variation.|VIF dùng phần biến thiên chưa giải thích.","1/(1-r)","1/r"],["Exact dependence needs its own flag.|Phụ thuộc chính xác cần bật cờ.","(None, True)","(None, False)"]],
    "return [(None if r == 1 else round((1-r)**-1, 3), r >= 0.8) for r in scores]",
    "Check the fraction left after predicting a column.|Bạn xem còn lại bao nhiêu sau khi dự báo một cột.",
    "An R² of 0.8 gives a fivefold variance factor. The fleet can check whether both distance measures add information. A sign change alone could also reflect a different comparison after adjustment.|R² bằng 0,8 cho hệ số phóng đại phương sai 5 lần. Đội xe có thể xem hai cách đo quãng đường có bổ sung thông tin cho nhau không. Riêng việc đổi dấu cũng có thể do phép so đã thay đổi sau khi điều chỉnh.",
    {round:'Use round(vif, 3) after checking the threshold.|Bạn dùng round(vif, 3) sau khi kiểm ngưỡng.'})
);
