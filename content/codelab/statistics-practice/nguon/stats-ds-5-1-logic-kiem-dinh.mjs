import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-5-1-logic-kiem-dinh',
  doc("A blind listening test|Nghe thử sau tấm rèm",
    "A tuner picks two of five bells as newly tuned. Under blind guessing each pair is equally likely. She gets both right, so the one-sided test counts perfect picks at level 0.05.|Thợ chỉnh âm chọn 2 trong 5 quả chuông mà chị cho là vừa được chỉnh. Nếu đoán mò thì mọi cặp đều có cơ hội như nhau. Chị chọn đúng cả 2 nên phép kiểm một phía đếm các lần đúng trọn vẹn ở mức ý nghĩa 0,05.",
    `from math import comb
ways = comb(5, 2)`,
    ["ways","1 / ways","1 / ways <= 0.05"],
    ["10","0.1","False"],
    [["Order does not matter.|Thứ tự chọn chuông không quan trọng.",0,"20"],["One good guess can happen by chance.|Một lần đoán đúng có thể do may mắn.",2,"True"]],
    "Count sets of positions rather than ordered picks.|Bạn đếm các bộ vị trí, bỏ qua thứ tự chọn.",
    "Only one of ten pairs works. The workshop has too little evidence to rule out guessing. A new blind trial could give more information.|Chỉ 1 trong 10 cặp khớp đáp án. Xưởng chưa đủ bằng chứng để bác bỏ khả năng đoán mò. Một lượt thử mù mới có thể giúp xưởng biết thêm."),
  viet("Both tails of a replay|Hai đuôi khi diễn lại",
    "A ferry operator shuffles crew labels under the null of no change in loading time for any trip. The analyst has saved the simulated gaps in minutes. A colleague calls p the probability that the null is true.|Đơn vị vận hành phà xáo nhãn đội bốc hàng dưới giả thuyết thời gian của từng chuyến giữ nguyên. Người phân tích đã lưu các hiệu mô phỏng tính bằng phút. Một đồng nghiệp lại gọi p là xác suất giả thuyết đúng.",
    "Given the observed gap and a list of simulated gaps in minutes, return (hits as int, estimated p as float, reject as bool). Count absolute gaps at least as large as the observed magnitude. Use (hits+1)/(number of shuffles+1) and reject at p ≤ 0.05. Return None for no shuffles.|Với hiệu quan sát obs và danh sách hiệu mô phỏng gaps theo phút, trả tuple số lần đạt kiểu int, p ước tính kiểu float và cờ bác bỏ kiểu bool. Đếm hiệu có trị tuyệt đối từ độ lớn quan sát trở lên. Dùng (số lần đạt + 1)/(số lượt xáo + 1) và bác bỏ khi p ≤ 0,05. Danh sách rỗng trả None.",
    "replay(obs, gaps)",
    `if not gaps:
    return None
hits = sum(abs(x) >= abs(obs) for x in gaps)
p = (hits + 1) / (len(gaps) + 1)
return hits, p, p <= 0.05`,
    [["2, [-3, -2, 0, 1, 2]","(3, 0.6666666666666666, False)"],["-4, [0]*19","(0, 0.05, True)"],["0, [0]","(1, 1.0, False)"],["1, []","None"]],
    [["A tail probability is conditional on the null.|Xác suất đuôi được tính khi giả định giả thuyết đúng.","return hits, p,","return hits, 1 - p,"],["One tail misses decreases.|Một phía bỏ sót mức giảm.","abs(x) >= abs(obs)","x >= abs(obs)"],["Ignoring ties loses equal gaps.|Bỏ trường hợp bằng nhau làm mất lượt chạm mốc.",">=",">"]],
    `if not gaps:
    return None
inside = sum(-abs(obs) < x < abs(obs) for x in gaps)
total = len(gaps) + 1
return total - inside - 1, 1 - inside / total, inside / total >= 0.95`,
    "Include the observed assignment once in the fraction.|Bạn tính thêm cách chia quan sát đúng 1 lần trong phân số.",
    "Three shuffles reach the cutoff, giving 4/6 under the null. The fraction describes extreme results under that assumption. The operator cannot rule out chance at this level. With only five shuffles the estimate is coarse.|Có 3 lượt chạm mốc nên p = 4/6 dưới giả thuyết đã nêu. Phân số này mô tả tần suất kết quả cực đoan khi coi giả thuyết là đúng. Đơn vị vận hành chưa đủ căn cứ loại khả năng chênh lệch do ngẫu nhiên ở mức này. Chỉ 5 lượt xáo cho ước lượng còn thô."),
  viet("The alarm log|Nhật ký báo động",
    "A cold store tests an alarm on cases with known faults. The supplier counts all alarms as errors, so the engineer checks each decision against the actual state.|Kho lạnh thử chuông trên các ca đã biết tình trạng máy. Nhà cung cấp tính mọi lần báo động là lỗi nên kỹ sư đối chiếu từng quyết định với tình trạng thật.",
    "Rows are pairs (fault present as bool, two-sided p under no fault). At level 0.05 sound the alarm for p ≤ 0.05. Return integer counts (type I alarms without fault, type II misses with fault, correct decisions). Empty gives three zeros.|Mỗi dòng trong rows là cặp có lỗi kiểu bool và p hai phía dưới giả thuyết máy bình thường. Ở mức 0,05, báo động khi p ≤ 0,05. Trả tuple số nguyên gồm số lần báo nhầm khi máy tốt (loại I), bỏ sót lỗi (loại II) và quyết định đúng. Rỗng trả 3 số 0.",
    "audit(rows)",
    `false, missed = 0, 0
for fault, p in rows:
    if p <= 0.05 and not fault:
        false += 1
    if p > 0.05 and fault:
        missed += 1
return false, missed, len(rows) - false - missed`,
    [["[(False, 0.05), (True, 0.8), (True, 0.01)]","(1, 1, 1)"],["[(False, 0.1), (True, 0.05)]","(0, 0, 2)"],["[]","(0, 0, 0)"]],
    [["An alarm can be correct.|Báo động có thể đúng.","and not fault",""],["The boundary triggers an alarm.|Chạm ngưỡng vẫn báo động.","<=","<"]],
    `wrong = [fault for fault, p in rows if fault != (p <= 0.05)]
return wrong.count(False), wrong.count(True), len(rows) - len(wrong)`,
    "Compare the alarm flag with the known fault flag.|Bạn so cờ báo động với cờ lỗi đã biết.",
    "The first log has one error of each kind. The engineer needs to check the missed fault for safety. The false alarm also costs a service visit.|Nhật ký đầu có mỗi loại lỗi 1 lần. Kỹ sư cần kiểm tra ca bỏ sót để bảo đảm an toàn. Lần báo nhầm cũng khiến đội bảo trì tốn một chuyến đi.")
);
