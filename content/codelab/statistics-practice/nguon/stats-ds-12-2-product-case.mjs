import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-12-2-product-case',
  doc("Ten percent down|Giảm 10 %",
    "A bike rental desk sees fewer renewals. The interviewer asks whether the count or the rate fell after both groups had a full week to renew.|Điểm thuê xe thấy ít người gia hạn hơn. Người phỏng vấn hỏi số người hay tỷ lệ đã giảm sau khi cả hai nhóm có đủ 7 ngày để gia hạn.",
    "old, new = 80, 72\neligible = [200, 180]",
    ["100*(new-old)/old","old/eligible[0]","new/eligible[1]"],
    ["-10.0","0.4","0.4"],
    [["The change uses the earlier count.|Mức thay đổi lấy số ban đầu làm gốc.",0,"-8"],["The denominator also fell.|Mẫu số cũng đã giảm.",2,"0.36"]],
    "Use the eligible count for each week.|Bạn dùng số đủ điều kiện của từng tuần.",
    "The rate stays at 40%. The manager can investigate why fewer riders were eligible. The count alone gives little reason to change the renewal screen.|Tỷ lệ vẫn ở mức 40 % nên quản lý có thể tìm hiểu vì sao số người đủ điều kiện giảm. Chỉ riêng số lượt gia hạn chưa đủ căn cứ để đổi màn hình."),
  viet("A shift in traffic|Dịch chuyển nguồn khách",
    "A ticket kiosk gets more visitors from a new entrance. The analyst holds each entrance’s conversion rate fixed to test a change in visitor mix.|Quầy vé đón thêm khách từ lối vào mới. Bạn phân tích giữ nguyên tỷ lệ mua ở từng lối để thử tác động của thay đổi cơ cấu khách.",
    "Rows lists (old visitors, old buyers, new visitors) per entrance, with positive old counts and nonnegative new counts. Return (old buyer fraction, projected new fraction) as floats, using each old rate with its new count. Empty or zero total new visitors gives None.|`rows` gồm bộ (khách cũ, người mua cũ, khách mới) theo lối vào, số khách cũ dương và số khách mới không âm. Trả tuple tỷ lệ mua cũ và tỷ lệ mua dự kiến mới kiểu float từ 0 đến 1, áp tỷ lệ cũ từng lối cho số khách mới ở lối đó. Rỗng hoặc tổng khách mới bằng 0 thì trả None.",
    "mix(rows)",
    `new = sum(m for n,b,m in rows)
if not new:
    return None
old = sum(b for n,b,m in rows)/sum(n for n,b,m in rows)
projected = sum(m*b/n for n,b,m in rows)/new
return old, projected`,
    [["[(10, 8, 5), (10, 2, 15)]","(0.5, 0.35)"],["[(5, 1, 0), (15, 9, 3)]","(0.5, 0.6)"],["[(3, 1, 0)]","None"],["[]","None"]],
    [["The new mix needs new weights.|Cơ cấu mới cần trọng số mới.","m*b/n","b"],["The old rate is weighted by visitors.|Tỷ lệ cũ cần trọng số theo số khách.","sum(b for n,b,m in rows)/sum(n for n,b,m in rows)","sum(b/n for n,b,m in rows)/len(rows)"]],
    `from fractions import Fraction
if not any(r[2] for r in rows):
    return None
def weighted(index):
    weights = [r[index] for r in rows]
    return float(sum(w*Fraction(r[1],r[0]) for w,r in zip(weights,rows))/sum(weights))
return weighted(0), weighted(2)`,
    "Calculate the expected buyer count at each entrance first.|Bạn tính số người mua dự kiến ở từng lối trước.",
    "The new mix alone predicts a fall from 50% to 35%. The manager can check the entrance counts before changing the kiosk. Actual sales are needed to test the explanation.|Riêng cơ cấu mới đã dự báo mức giảm từ 50 % xuống 35 % nên quản lý có thể kiểm số khách từng lối trước khi sửa quầy. Chị cần số bán thực tế để kiểm cách giải thích này."),
  viet("Before sending reminders|Trước khi gửi lời nhắc",
    "A dance studio tests reminders. The panel wants a decision rule that checks the log, waits for full follow-up and protects against cancellations.|Lớp khiêu vũ thử gửi lời nhắc. Hội đồng muốn quy tắc kiểm nhật ký, đợi đủ thời gian theo dõi và giới hạn số lượt huỷ.",
    "Each group is (assigned, renewed, cancelled, logged renewals) in people, with counts within the group size. Return \"check\" if either group is empty or logged renewals differ from renewals. Otherwise return \"wait\" if days is below 7. Then return \"hold\" if the new cancellation rate exceeds the old by more than 2 percentage points. Otherwise return \"expand\" if the renewal rate rises by at least 5 points and \"hold\" otherwise. Use all assigned people.|`old` và `new` là bộ (số được chia nhóm, số gia hạn, số huỷ, số gia hạn trong log) tính theo người, mỗi số đếm tối đa bằng cỡ nhóm. Trả chuỗi \"check\" nếu nhóm nào rỗng hoặc số gia hạn trong log lệch số gia hạn thực tế. Nếu qua bước này mà `days` dưới 7 thì trả \"wait\". Tiếp theo trả \"hold\" nếu tỷ lệ huỷ mới vượt tỷ lệ cũ hơn 2 điểm phần trăm. Nếu qua hết, trả \"expand\" khi tỷ lệ gia hạn tăng ít nhất 5 điểm phần trăm, còn lại trả \"hold\". Dùng mọi người được chia nhóm.",
    "decide(old, new, days)",
    `a, x, c, l = old
b, y, d, r = new
if not a or not b or x != l or y != r:
    return "check"
if days < 7:
    return "wait"
if 100*(d*a-c*b) > 2*a*b:
    return "hold"
return "expand" if 100*(y*a-x*b) >= 5*a*b else "hold"`,
    [["(100, 20, 3, 20), (50, 16, 4, 16), 8","'hold'"],["(100, 20, 3, 20), (50, 16, 2, 16), 8","'expand'"],["(100, 20, 3, 20), (50, 16, 2, 15), 5","'check'"],["(10, 1, 0, 1), (10, 2, 0, 2), 6","'wait'"],["(0,0,0,0), (2,1,0,1), 8","'check'"]],
    [["The guardrail comes before expansion.|Bạn kiểm hàng rào trước khi mở rộng.","d*a-c*b","c*b-d*a"],["The event log needs a separate check.|Nhật ký sự kiện cần được đối chiếu riêng."," or y != r",""]],
    `from fractions import Fraction
if any(g[0] == 0 or g[1] != g[3] for g in (old,new)):
    return "check"
if days < 7:
    return "wait"
def rise(i):
    return Fraction(new[i],new[0])-Fraction(old[i],old[0])
return "expand" if rise(2) <= Fraction(2,100) and rise(1) >= Fraction(5,100) else "hold"`,
    "Compare the two rates separately using the assigned counts.|Bạn so riêng hai tỷ lệ với mẫu số là số người được chia nhóm.",
    "Renewals rise by 12 points but cancellations rise by 5. The studio can pause expansion and ask why people cancel. The guardrail protects the timetable from late changes.|Tỷ lệ gia hạn tăng 12 điểm nhưng tỷ lệ huỷ cũng tăng 5 điểm. Lớp có thể tạm dừng mở rộng để tìm nguyên nhân huỷ và tránh phải đổi lịch sát giờ.")
);
