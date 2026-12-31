import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-8-5-tu-dung',
  doc("An account comes back|Tài khoản quay lại",
    "A museum app assigns an audio guide by account. The service uses the first byte of SHA-256 on the UTF-8 string experiment:account, assigning A below 128 and B otherwise.|Ứng dụng bảo tàng chia phiên bản thuyết minh theo tài khoản. Dịch vụ lấy byte đầu của SHA-256 trên chuỗi UTF-8 tên thí nghiệm:mã tài khoản, gán A nếu dưới 128 và B trong trường hợp còn lại.",
    `from hashlib import sha256
def group(test, user):
    value = sha256(f"{test}:{user}".encode()).digest()[0]
    return "A" if value < 128 else "B"`,
    ["group(\"audio\", 2)","group(\"audio\", 2) == group(\"audio\", 3)","group(\"guide\", 2)"],
    ["'B'","False","'A'"],
    [["The byte for audio:2 is above the midpoint.|Byte của audio:2 nằm trên điểm giữa.",0,"'A'"],["Different accounts can get different guides.|Hai tài khoản có thể nhận bản thuyết minh khác nhau.",1,"True"],["The experiment name is part of the key.|Tên thí nghiệm là một phần của khoá.",2,"'B'"]],
    "Check the name as well as the account number.|Bạn kiểm cả tên thí nghiệm lẫn mã tài khoản.",
    "The first byte is 173 for audio:2 and 54 for guide:2. The museum can keep the same guide on repeat visits within a trial. A new experiment can assign the same person differently.|Byte đầu là 173 với audio:2 và 54 với guide:2. Bảo tàng có thể giữ nguyên bản thuyết minh khi khách quay lại trong cùng đợt thử. Đợt mới có thể chia người ấy sang nhóm khác."),
  viet("One row per reader|Mỗi độc giả một dòng",
    "An ebook store sees six joined rows for a reader with two views and three purchases. The analyst prepares a table for a left join from assignments.|Cửa hàng sách điện tử thấy 6 dòng sau khi nối dữ liệu của độc giả có 2 lượt xem và 3 lượt mua. Người phân tích chuẩn bị bảng để nối trái từ danh sách chia nhóm.",
    "Assigned is a list of distinct integer reader IDs. Views and buys are lists of IDs with repeats from complete logs for the same window. Return a list in assignment order of tuples (ID as int, viewed as bool, bought as bool). Ignore unknown IDs and keep readers with no events. Empty assignments gives [].|assigned là danh sách mã độc giả nguyên riêng biệt. views và buys là danh sách mã có thể lặp từ nhật ký đầy đủ trong cùng cửa sổ. Trả danh sách theo thứ tự chia nhóm gồm tuple mã int, cờ đã xem và cờ đã mua kiểu bool. Bỏ mã lạ và giữ độc giả không có sự kiện. assigned rỗng trả [].",
    "readers(assigned, views, buys)",
    `seen = set(views)
paid = set(buys)
return [(i, i in seen, i in paid) for i in assigned]`,
    [["[3, 2, 1], [2, 2, 4], [2, 2, 2, 1]","[(3, False, False), (2, True, True), (1, False, True)]"],["[5], [], []","[(5, False, False)]"],["[], [1], [1]","[]"]],
    [["A left join keeps all assigned readers.|Nối trái giữ mọi độc giả đã chia nhóm.","for i in assigned","for i in assigned if i in seen"],["A purchase can occur without a view.|Có thể mua dù chưa xem.","i in paid","i in paid and i in seen"]],
    "return [(u, views.count(u) > 0, buys.count(u) > 0) for u in assigned]",
    "Collapse repeated events separately before joining.|Bạn gộp sự kiện lặp riêng từng bảng trước khi nối.",
    "The first report keeps three readers, with one viewer and two buyers. The store can report two buyers out of three assigned readers. The purchase without a view deserves a check of other paths to checkout.|Báo cáo đầu giữ 3 độc giả, trong đó có 1 người xem và 2 người mua. Cửa hàng có thể báo 2 người mua trên 3 người đã chia nhóm. Ca mua mà chưa xem gợi ý kiểm tra các đường thanh toán khác."),
  viet("Is the log complete?|Nhật ký đã đầy đủ chưa?",
    "A fairground ticket kiosk repeats some scan events when offline. The analyst needs a count of confirmed entries and a separate count of unknown outcomes.|Máy quét vé ở hội chợ ghi lặp vài sự kiện khi mất mạng. Người phân tích cần đếm lượt vào đã xác nhận và đếm riêng kết quả chưa biết.",
    "Tickets lists distinct integer IDs. Events lists (event ID, ticket ID) integer pairs, with repeats always identical. Complete is a bool for full log coverage. Return three int counts of assigned tickets with an entry, confirmed no entry, and unknown status. Ignore unassigned IDs. With incomplete coverage, tickets with no scan are unknown. Empty tickets gives three zeros.|tickets liệt kê mã vé nguyên riêng biệt. events chứa các cặp số nguyên mã sự kiện và mã vé, các lần lặp luôn giống hệt nhau. complete là cờ bool cho biết nhật ký đầy đủ. Trả tuple 3 số nguyên đếm vé đã chia có lượt vào, xác nhận chưa vào và chưa rõ trạng thái. Bỏ mã chưa chia. Khi nhật ký thiếu, vé chưa thấy quét có trạng thái chưa rõ. tickets rỗng trả 3 số 0.",
    "coverage(tickets, events, complete)",
    `entered = {ticket for event, ticket in events}
count = sum(t in entered for t in tickets)
missing = len(tickets)-count
return count, missing if complete else 0, 0 if complete else missing`,
    [["[1,2,3], [(9,1),(9,1),(10,1),(11,8)], False","(1, 0, 2)"],["[1,2], [(8,2)], True","(1, 1, 0)"],["[], [(9,1)], False","(0, 0, 0)"]],
    [["Count tickets rather than scans.|Bạn đếm vé thay vì lượt quét.","sum(t in entered for t in tickets)","len(events)"],["Missing events can mean missing data.|Vắng sự kiện có thể do thiếu dữ liệu.","missing if complete else 0","missing"]],
    `seen = set(tickets) & {t for _, t in events}
rest = len(tickets)-len(seen)
return (len(seen), rest, 0) if complete else (len(seen), 0, rest)`,
    "Check coverage before classifying silent tickets.|Bạn kiểm độ phủ trước khi phân loại vé chưa thấy quét.",
    "The first log confirms one entry and leaves two unknown. The operator needs the missing records before reporting a final rate. Counting every scan would inflate attendance.|Nhật ký đầu xác nhận 1 vé đã vào và còn 2 vé chưa rõ. Người vận hành cần bổ sung bản ghi thiếu trước khi báo tỷ lệ cuối. Đếm mọi lượt quét sẽ làm số khách tăng giả."),
  viet("The launch review|Duyệt triển khai",
    "A meal planner tests a new shopping list on randomly assigned accounts. The last accounts have now completed their observation windows, and the team wants to check the split, repeated views and purchases before deciding.|Ứng dụng lên thực đơn thử danh sách mua sắm mới trên các tài khoản chia ngẫu nhiên. Những tài khoản cuối đã đủ thời gian theo dõi, nhóm muốn kiểm cách chia, lượt xem lặp và lượt mua trước khi quyết định.",
    "Assigned maps integer account IDs to 'A' control or 'B' new. Views and orders are complete lists of account IDs in the same seven-day window per account. Ignore unknown IDs. Count each assigned account at most once per metric, including purchases without a view. Return None if either arm is empty. Otherwise return (A counts, B counts, SRM flag, gain, two-sided p, launch flag). Gain and p are floats. Each count tuple holds integers (assigned, viewed, bought). For sizes n, m and rates a, b of buyers per assigned account, flag SRM if (n−m)²/(n+m) ≥ 6.635, the 1% chi-square cutoff for equal allocation. Gain is 100·(b−a) points. For equal rates use pooled r = total buyers/(n+m), SE = √(r·(1−r)·(1/n+1/m)) and p = math.erfc(abs(b−a)/(SE·√2)). Use p = 1 if SE is zero. Launch only if no SRM, both arms have at least 10 accounts, gain ≥ 5 and p ≤ 0.05. Use this normal approximation as a classroom rule even on small data.|assigned ánh xạ mã tài khoản nguyên sang 'A' đối chứng hoặc 'B' mới. views và orders là danh sách mã đầy đủ trong cửa sổ 7 ngày của từng tài khoản. Bỏ mã lạ. Mỗi tài khoản đã chia được tính tối đa 1 lần mỗi chỉ số, kể cả mua mà chưa xem. Thiếu một nhóm trả None. Nếu đủ, trả tuple gồm bộ số đếm A, bộ số đếm B, cờ bool lệch tỷ lệ mẫu SRM, mức tăng, p hai phía và cờ bool triển khai. Mức tăng và p kiểu float. Mỗi bộ đếm gồm 3 số nguyên đã chia, đã xem, đã mua. Với cỡ n, m và tỷ lệ người mua trên người đã chia a, b, bật cờ SRM khi (n−m)²/(n+m) ≥ 6,635, ngưỡng chi bình phương 1 % cho chia đều. Mức tăng là 100·(b−a) điểm phần trăm. Kiểm giả thuyết tỷ lệ bằng nhau với r = tổng người mua/(n+m), SE = √(r·(1−r)·(1/n+1/m)) và p = math.erfc(abs(b−a)/(SE·√2)). Nếu SE bằng 0 dùng p = 1. Chỉ triển khai khi không có SRM, mỗi nhóm có ít nhất 10 tài khoản, mức tăng ≥ 5 và p ≤ 0,05. Bài tập dùng xấp xỉ chuẩn này cả trên dữ liệu nhỏ.",
    "launch(assigned, views, orders)",
    `from math import erfc, sqrt
seen, paid = set(views), set(orders)
def counts(group):
    ids = [u for u, g in assigned.items() if g == group]
    return len(ids), sum(u in seen for u in ids), sum(u in paid for u in ids)
A, B = counts('A'), counts('B')
n, m = A[0], B[0]
if not n or not m:
    return None
srm = (n-m)**2/(n+m) >= 6.635
gap = (B[2]*n-A[2]*m)/(n*m)
r = (A[2]+B[2])/(n+m)
se = sqrt(r*(1-r)*(1/n+1/m))
p = erfc(abs(gap)/(se*sqrt(2))) if se else 1.0
ship = not srm and min(n, m) >= 10 and gap >= 0.05 and p <= 0.05
return A, B, srm, round(100*gap, 2), round(p, 4), ship`,
    [["{1:'A',2:'B'}, [2,2,9], [2,2]","((1, 0, 0), (1, 1, 1), False, 100.0, 0.1573, False)"],["{i:'AB'[i//10] for i in range(20)}, [0,10,10], list(range(10,20))","((10, 1, 0), (10, 1, 10), False, 100.0, 0.0, True)"],["{i:'A' if i<10 else 'B' for i in range(40)}, [], list(range(10,40))","((10, 0, 0), (30, 0, 30), True, 100.0, 0.0, False)"],["{1:'A',2:'B'}, [], []","((1, 0, 0), (1, 0, 0), False, 0.0, 1.0, False)"],["{}, [], []","None"]],
    [["Repeated views belong to a single account.|Lượt xem lặp thuộc cùng tài khoản.","sum(u in seen for u in ids)","sum(u in ids for u in views)"],["A mismatch blocks launch.|Lệch tỷ lệ mẫu chặn triển khai.","not srm and ",""]],
    `from math import erfc, sqrt
def counts(label):
    members = {i for i in assigned if assigned[i] == label}
    return len(members), len(members.intersection(views)), len(members.intersection(orders))
left, right = counts('A'), counts('B')
n, m = left[0], right[0]
if min(n, m) == 0:
    return None
N = n+m
k = left[2]+right[2]
d = right[2]*n-left[2]*m
mismatch = (m-n)**2 >= 6.635*N
p = erfc(abs(d)*sqrt(N/(2*k*(N-k)*n*m))) if 0 < k < N else 1.0
ok = min(n,m) >= 10 and not mismatch and 20*d >= n*m and p <= 0.05
return left, right, mismatch, round(100*d/(n*m), 2), round(p, 4), ok`,
    "Start from assigned IDs and reduce each event list to unique accounts.|Bạn bắt đầu từ mã đã chia nhóm rồi rút mỗi danh sách sự kiện về các tài khoản riêng biệt.",
    "The first report counts one buyer in B and none in A, with p near 0.1573. The normal approximation is especially rough here because the counts are tiny. The team should wait for more data under this rule. In the third case the split fails the audit even with a large gain.|Báo cáo đầu ghi 1 người mua ở B và 0 người ở A, p gần 0,1573. Xấp xỉ chuẩn ở đây rất thô vì số đếm quá nhỏ. Theo quy tắc này, nhóm cần thêm dữ liệu. Ở ca thứ ba, cách chia trượt kiểm tra dù mức tăng lớn.",
    {long:true,round:'Round gain with round(x, 2) and p with round(x, 4) only after deciding.|Bạn dùng round(x, 2) cho mức tăng và round(x, 4) cho p sau khi quyết định.'})
);
