import { modun, doc, viet, dai } from './_tk.mjs';

export default modun('stats-ds-0-2-neu-da-hoc-pandas',
doc('Who left the table?|Ai biến mất khỏi bảng?',
    'A pool records minutes per swimmer. A zero means the swimmer stayed on the deck, while None means the clock failed.|Bể bơi ghi số phút dưới nước của từng người. Giá trị 0 cho biết khách chỉ ngồi trên bờ, còn None báo đồng hồ hỏng.',
    'minutes = [0, None, 6, 9]',
    ['len(minutes)','sum(x is not None for x in minutes)','sum(bool(x) for x in minutes)'],['4','3','2'],
    [['Treating zero as missing loses a swimmer.|Coi 0 là thiếu sẽ mất một người.',1,'2'],['A truth test also drops zero.|Kiểm đúng sai sẽ loại cả 0.',2,'3']],
    'Check how Python treats zero.|Bạn xem Python coi 0 là đúng hay sai.',
    'Three times are known but only two are positive. The pool can report 2 swimmers in the water. It should ask about the broken clock before counting everyone.|Có 3 thời lượng đã biết và 2 giá trị dương. Bể bơi có thể xác nhận 2 người xuống nước. Nhân viên cần kiểm tra đồng hồ hỏng trước khi chốt số khách.'),
  viet('Minutes on the invoice|Số phút trên hoá đơn',
    'A recording studio gives you durations in seconds. The billing team needs minutes and a count of rows left out of the bill.|Phòng thu gửi thời lượng tính bằng giây. Đội lập hoá đơn cần số phút cùng số dòng bị loại khỏi hoá đơn.',
    'The list holds nonnegative int seconds and None for failed recordings. Return (missing count as int, total minutes as float). Empty gives (0, 0.0).|Danh sách `seconds` gồm số giây nguyên không âm và None khi ghi âm lỗi. Trả tuple số dòng thiếu kiểu int và tổng số phút kiểu float. Danh sách rỗng cho `(0, 0.0)`.',
    'bill(seconds)', 'kept = [s for s in seconds if s is not None]\nreturn len(seconds) - len(kept), sum(kept) / 60',
    [['[0, None, 90]','(1, 1.5)'],['[30, 30]','(0, 1.0)'],['[]','(0, 0.0)']],
    [['Dropping zero counts a valid row as lost.|Loại 0 làm tăng số dòng thiếu.','if s is not None','if s'],['Whole minutes discard seconds.|Chia nguyên làm mất phần giây lẻ.',' / 60',' // 60']],
    'lost = total = 0\nfor s in seconds:\n    if s is None:\n        lost += 1\n    else:\n        total += s\nreturn lost, total / 60',
    'Add in the source unit first.|Bạn cộng theo đơn vị gốc trước.',
    'The known recordings cover 90 seconds. The cashier can bill 1.5 minutes now. One failed recording needs a separate check.|Các bản thu có số đo cộng lại được 90 giây. Thu ngân có thể tính tiền 1,5 phút. Còn một bản thu lỗi cần kiểm tra riêng.'),
  viet('Two reports disagree|Hai báo cáo lệch nhau',
    'A bike rental desk compares a Python report with a database query. The query kept only riders who returned a bike, so the analyst wants both denominators.|Quầy thuê xe so báo cáo Python với truy vấn cơ sở dữ liệu. Truy vấn chỉ giữ người đã trả xe, nên người phân tích muốn thấy cả hai mẫu số.',
    'Each tuple holds (minutes, returned) with int minutes and a bool flag. Return (all mean, returners’ mean) in minutes as floats. Use None for a group with no rows.|Mỗi bộ trong `rides` có số phút nguyên và cờ đã trả xe kiểu bool. Trả tuple trung bình phút của mọi lượt rồi của lượt đã trả, kiểu float. Nhóm rỗng nhận None.',
    'means(rides)', 'def avg(xs):\n    return sum(xs) / len(xs) if xs else None\nreturn avg([m for m, r in rides]), avg([m for m, r in rides if r])',
    [['[(6, True), (10, False)]','(8.0, 6.0)'],['[(4, False)]','(4.0, None)'],['[]','(None, None)']],
    [['Filtering both groups loses open rentals.|Lọc cả hai nhóm sẽ mất lượt chưa trả.','m, r in rides]','m, r in rides if r]'],['Using every ride twice hides the filter.|Dùng toàn bộ lượt cho cả hai số sẽ che mất phép lọc.','if r]',']']],
    'from statistics import mean\nclosed = [m for m, flag in rides if flag]\nreturn (float(mean(x[0] for x in rides)) if rides else None,\n        float(mean(closed)) if closed else None)',
    'Build each group before dividing.|Bạn lập từng nhóm trước khi chia.',
    'The open rental adds 4 minutes over the closed one. The manager can explain the gap between 8 and 6 minutes. A report on all rentals must include open ones.|Lượt chưa trả dài hơn lượt đã trả 4 phút. Quản lý có thể giải thích vì sao hai báo cáo ghi 8 và 6 phút. Báo cáo về mọi lượt thuê cần tính cả lượt đang mở.'),
  viet('A repeatable shift report|Báo cáo ca chạy lại được',
    'A repair desk exports jobs in small batches. The supervisor needs a report on all attempts and a separate figure for completed work. An incomplete export once made the desk look faster.|Quầy sửa đồ xuất phiếu theo từng lô nhỏ. Trưởng ca cần báo cáo mọi lượt nhận việc và một số riêng cho việc hoàn tất. Một lần xuất thiếu từng khiến quầy có vẻ làm nhanh hơn thực tế.',
    'Each batch is a list of (unique text ID, seconds, done) with nonnegative int seconds or None and a bool flag. Return (jobs, missing times, completed jobs, mean minutes for completed jobs with known time). Counts are ints. The mean is a float or None if no time qualifies. No batches gives (0, 0, 0, None).|Mỗi lô trong `batches` là danh sách bộ gồm mã phiếu duy nhất dạng chuỗi, số giây nguyên không âm hoặc None và cờ hoàn tất kiểu bool. Trả tuple gồm tổng phiếu, số phiếu thiếu thời gian, số phiếu hoàn tất và trung bình phút của phiếu hoàn tất có số đo. Các số đếm là int, trung bình là float hoặc None nếu thiếu số đo phù hợp. Không có lô nào thì trả (0, 0, 0, None).',
    'shift(batches)', `n = lost = done = total = measured = 0
for batch in batches:
    for code, seconds, ok in batch:
        n += 1
        lost += seconds is None
        done += ok
        if ok and seconds is not None:
            total += seconds
            measured += 1
return n, lost, done, total / (60 * measured) if measured else None`,
    [["[[('A', 0, True), ('B', None, True)], [('C', 180, True), ('D', 60, False)]]","(4, 1, 3, 1.5)"],
     ["[[('A', 120, False)], []]","(1, 0, 0, None)"],['[]','(0, 0, 0, None)'],["[[('K', None, True)]]","(1, 1, 1, None)"]],
    [['Dividing by all completed jobs includes missing times.|Chia cho mọi phiếu hoàn tất sẽ tính cả phiếu thiếu giờ.','60 * measured','60 * done'],['A truth test discards a measured zero.|Kiểm giá trị đúng sai sẽ bỏ số đo 0.','ok and seconds is not None','ok and seconds']],
    `rows = [row for batch in batches for row in batch]
times = [s for _, s, ok in rows if ok and s is not None]
return (len(rows), sum(s is None for _, s, _ in rows),
        sum(ok for _, _, ok in rows), sum(times) / len(times) / 60 if times else None)`,
    'Keep a separate count for each filter and convert seconds only at the end.|Bạn giữ số đếm riêng cho từng phép lọc rồi mới đổi giây sang phút.',
    'Only two completed jobs have a time, giving 180/2 seconds each. The supervisor can report 1.5 minutes for those jobs. The missing time matters before she uses this figure for staffing.|Chỉ hai phiếu hoàn tất có số đo, mỗi phiếu trung bình 180/2 giây. Trưởng ca có thể báo 1,5 phút cho nhóm này. Chị cần hỏi lại về phiếu thiếu giờ trước khi dùng số đó để xếp người.', dai)
);
