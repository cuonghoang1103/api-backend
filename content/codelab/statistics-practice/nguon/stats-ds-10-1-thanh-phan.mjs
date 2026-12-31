import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-10-1-thanh-phan',
  doc("A quiet shift|Ca trực vắng khách",
    "A ferry counts bikes per shift. The fitted trend and the repeating shift effect add up to the expected count. The remainder is actual minus expected.|Bến phà đếm xe đạp theo ca. Số xe dự kiến bằng xu hướng cộng phần lặp theo ca, còn phần dư bằng thực tế trừ dự kiến.",
    "trend = [20, 22, 24, 26]\nseason = [5, -5, 5, -5]\nbikes = [25, 13, 29, 21]\nrest = [y-t-s for y,t,s in zip(bikes,trend,season)]",
    ["sum(bikes[:2])","sum(bikes[1:3])/2","rest[1]"],
    ["38","21.0","-4"],
    [["The first block ends before the third shift.|Khối đầu kết thúc trước ca thứ ba.",0,"67"],["The trend alone misses the shift pattern.|Chỉ trừ xu hướng sẽ bỏ qua nhịp ca.",2,"-9"]],
    "The moving window shares a shift with the first block.|Cửa sổ trượt dùng chung một ca với khối đầu.",
    "The second shift was expected to carry 17 bikes. The dispatcher can check the shortfall of 4 against the log. A low count alone would also flag the usual dip.|Ca thứ hai dự kiến chở 17 xe nên điều độ viên có thể tra sổ tìm nguyên nhân hụt 4 xe. Nếu chỉ nhìn số xe thấp, chị dễ nhầm cả lúc vắng thường lệ với sự cố."),
  viet("A short night|Đêm ngắn hơn thường lệ",
    "A kiln logs power only when it changes. The night supervisor needs an average over real elapsed time on days when clocks change.|Lò nung chỉ ghi công suất khi có thay đổi. Trưởng ca cần trung bình theo thời gian thực trôi qua cả vào ngày đổi giờ.",
    "Readings are (elapsed hours since midnight, kW), in strictly increasing integer hours from 0 to below the positive integer hours. A reading covers up to cap positive integer hours, ending earlier at the next reading or day end. Return (covered hours as int, mean kW over covered hours as float or None if uncovered).|`readings` là danh sách cặp (số giờ thực từ nửa đêm, công suất kW), giờ nguyên tăng nghiêm ngặt từ 0 đến dưới `hours`. `hours` và `cap` là số giờ nguyên dương. Mỗi số đo có hiệu lực tối đa `cap` giờ, dừng sớm nếu gặp lần đo mới hoặc hết ngày. Trả tuple số giờ có dữ liệu kiểu int và công suất trung bình kiểu float trên số giờ ấy. Nếu rỗng, trả (0, None).",
    "power(readings, hours, cap)",
    `covered = energy = 0
for i, (start, kw) in enumerate(readings):
    end = readings[i+1][0] if i+1 < len(readings) else hours
    span = min(cap, end - start)
    energy += kw * span
    covered += span
return covered, energy / covered if covered else None`,
    [["[(0, 2), (20, 8)], 23, 5","(8, 4.25)"],["[(1, 3), (2, 5)], 25, 2","(3, 4.333333333333333)"],["[], 24, 4","(0, None)"]],
    [["Silence beyond the cap is unknown.|Khoảng im tiếng quá hạn là dữ liệu thiếu.","min(cap, end - start)","end - start"],["A day can end before the cap.|Ngày có thể kết thúc trước hạn.","else hours","else 24"]],
    `values = []
for hour in range(hours):
    latest = next(((t, v) for t, v in reversed(readings) if t <= hour), None)
    if latest and hour - latest[0] < cap:
        values.append(latest[1])
return len(values), sum(values) / len(values) if values else None`,
    "Check how much of the last reading fits before midnight.|Bạn xem số đo cuối còn hiệu lực bao lâu trước nửa đêm.",
    "The first day has 34 kWh over 8 covered hours. The supervisor can compare the covered mean of 4.25 kW with other shifts. She needs more evidence for the missing 15 hours before estimating daily use.|Ngày đầu ghi nhận 34 kWh trong 8 giờ có dữ liệu nên trưởng ca có thể so mức 4,25 kW với các ca khác. Muốn ước lượng điện cả ngày, chị cần thêm thông tin về 15 giờ còn thiếu."),
  viet("The late manifest|Bảng kê đến muộn",
    "A fish market closes its daily tally at a fixed UTC hour. A late delivery note changed the total that the buyer saw in a later export.|Chợ cá chốt số theo giờ UTC cố định. Một phiếu giao đến muộn khiến tổng trong tệp xuất sau đó khác số người mua từng thấy.",
    "Each row is (event hour, arrival hour, crates), integers on a UTC timeline starting at hour 0. Local time is UTC+3. Return a list of crate totals for local days 0 through days−1, including zero for days with no available entries. Use only arrivals at or before cutoff. Empty rows give days zeros, zero days gives [].|Mỗi dòng trong `rows` là bộ số nguyên (giờ giao, giờ nhận phiếu, số sọt), tính trên trục giờ UTC bắt đầu từ 0. Giờ địa phương = UTC + 3 giờ. Trả danh sách tổng số sọt theo ngày địa phương từ 0 đến `days` − 1, kể cả ngày có 0 sọt. Chỉ dùng phiếu đến chậm nhất lúc `cutoff` theo UTC. Nếu rỗng, trả `days` số 0, còn `days` bằng 0 thì trả [].",
    "tally(rows, days, cutoff)",
    `out = [0] * days
for hour, arrived, crates in rows:
    day = (hour + 3) // 24
    if day < days and arrived <= cutoff:
        out[day] += crates
return out`,
    [["[(20, 22, 4), (21, 22, 3), (4, 30, 8)], 3, 22","[4, 3, 0]"],["[(48, 50, 2)], 1, 60","[0]"],["[], 2, 1","[0, 0]"]],
    [["UTC bins shift the local boundary.|Gom theo UTC làm lệch ranh giới ngày.","hour + 3","hour"],["Late records change the snapshot.|Phiếu muộn làm thay đổi bản chụp.","arrived <= cutoff","hour <= cutoff"]],
    `return [sum(q for t, a, q in rows if a <= cutoff and 24*d-3 <= t < 24*d+21)
        for d in range(days)]`,
    "Convert each event before grouping it and check the separate arrival time.|Bạn đổi giờ từng lượt giao trước khi gom rồi kiểm riêng giờ nhận phiếu.",
    "At hour 22 the buyer saw 4 crates on day 0. The note for 8 more crates belongs to that day but arrived later. The buyer can explain the revision without changing the original order decision.|Lúc 22 giờ, người mua thấy ngày 0 có 4 sọt. Phiếu thêm 8 sọt thuộc ngày đó nhưng tới sau, nên chị có thể giải thích con số sửa lại mà vẫn giữ căn cứ đặt hàng ban đầu.")
);
