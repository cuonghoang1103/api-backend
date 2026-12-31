import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-12-4-chung-chi',
  doc("Evidence for the role|Bằng chứng cho vị trí ứng tuyển",
    "An applicant for a logistics role lists tasks covered by a course and tasks demonstrated in a public project. The interviewer asks what still needs a worked example.|Ứng viên vào nhóm vận tải liệt kê việc đã học trong khoá và việc đã làm được trong dự án công khai. Người phỏng vấn hỏi kỹ năng nào còn thiếu ví dụ thực hành.",
    "required = {\"sql\", \"forecast\", \"audit\"}\ncourse = {\"sql\", \"audit\"}\nproject = {\"audit\", \"forecast\"}",
    ["len(required & course)","sorted(required - project)","sorted(project - course)"],
    ["2","['sql']","['forecast']"],
    [["Count only tasks in the course.|Bạn chỉ đếm việc có trong khoá học.",0,"3"],["A course mention is different from a project example.|Nội dung đã học khác ví dụ trong dự án.",1,"[]"]],
    "Check each task against the two sources separately.|Bạn đối chiếu từng việc với hai nguồn riêng.",
    "SQL appears only in the course list. The applicant can add a query with a known result to the portfolio. The forecast already gives the interviewer a concrete example to review.|SQL chỉ xuất hiện trong danh sách đã học nên ứng viên có thể thêm truy vấn có kết quả biết trước vào hồ sơ. Với dự báo, người phỏng vấn đã có ví dụ cụ thể để xem."),
  viet("A claim in the README|Một nhận định trong README",
    "A candidate describes a simulated recipe test. The reviewer wants to reproduce the stated difference and see whether the script rejects repeated tasters.|Ứng viên mô tả lần thử công thức nấu ăn trên dữ liệu mô phỏng. Người duyệt muốn dựng lại mức chênh đã ghi và xem mã có từ chối người thử trùng hay không.",
    "Rows lists (taster ID string, version 0 or 1, likes flag 0 or 1). Return None for duplicate IDs, other flags or versions, or an empty group. Otherwise return (total people as int, version 1 minus version 0 in percentage points as float).|`rows` gồm bộ (mã người thử dạng chuỗi, phiên bản 0 hoặc 1, cờ thích 0 hoặc 1). Trả None nếu trùng mã, cờ hay phiên bản ngoài 0 và 1 hoặc có nhóm rỗng, kể cả khi danh sách rỗng. Nếu hợp lệ, trả tuple tổng số người kiểu int và tỷ lệ bản 1 trừ bản 0 kiểu float tính theo điểm phần trăm.",
    "evidence(rows)",
    `seen = set()
groups = [[], []]
for key, version, flag in rows:
    if key in seen or version not in (0,1) or flag not in (0,1):
        return None
    seen.add(key)
    groups[version].append(flag)
old, new = groups
if not old or not new:
    return None
return len(seen), 100*(sum(new)/len(new) - sum(old)/len(old))`,
    [["[(\"a\",0,1), (\"b\",0,0), (\"c\",1,1)]","(3, 50.0)"],["[(\"a\",0,1), (\"a\",1,0)]","None"],["[(\"x\",0,2), (\"y\",1,0)]","None"],["[(\"x\",1,1)]","None"],["[]","None"]],
    [["Repeated tasters change the denominator.|Người thử trùng làm đổi mẫu số.","key in seen or ",""],["A flag must be binary.|Cờ phải nhận 0 hoặc 1."," or flag not in (0,1)",""]],
    `from statistics import fmean
if len({r[0] for r in rows}) != len(rows):
    return None
if any({v,f} - {0,1} for _,v,f in rows):
    return None
rates = [fmean(f for _,v,f in rows if v == i) for i in (0,1)] if len({r[1] for r in rows}) == 2 else []
if rates:
    return len(rows), 100*(rates[1]-rates[0])`,
    "Validate the input before comparing versions.|Bạn kiểm đầu vào trước khi so phiên bản.",
    "The simulated gap is 50 points across three tasters. The candidate can report the exact sample size with the result. A real menu change would need stronger evidence.|Chênh lệch mô phỏng là 50 điểm trên 3 người thử nên ứng viên có thể ghi rõ cỡ mẫu cạnh kết quả. Muốn đổi thực đơn thật, bếp cần bằng chứng chắc hơn."),
  viet("A portfolio replay|Chạy lại dự án trong hồ sơ",
    "A candidate presents a delivery study for a food cooperative. The reviewer wants to check the stated rate, a simple forecast and the limits of the conclusion from a single local script.|Ứng viên giới thiệu dự án giao hàng cho hợp tác xã thực phẩm. Người duyệt muốn kiểm tỷ lệ đã báo, mốc dự báo đơn giản và giới hạn của kết luận bằng một đoạn mã chạy tại máy.",
    "Rows lists (day integer, order ID string, on-time flag 0 or 1) in any order. Return None for duplicate IDs, invalid flags, no orders or fewer than two distinct days. Use the last observed day as the test day. Predict its order count by copying the previous observed day’s count. Return (distinct order count as int, on-time rate across all orders as a float percentage, absolute error in orders as int, claim string). Use \"matches\" if the rate rounded to one decimal with Python round equals the supplied claimed percentage (one decimal), otherwise \"revise\". Round only for the comparison.|`rows` gồm bộ (ngày nguyên, mã đơn dạng chuỗi, cờ đúng giờ 0 hoặc 1) theo thứ tự bất kỳ. Trả None nếu trùng mã, cờ ngoài 0 và 1, danh sách rỗng hoặc có dưới 2 ngày riêng biệt. Giữ ngày cuối có dữ liệu để kiểm. Dự báo số đơn ngày đó bằng số đơn ngày có dữ liệu liền trước. Trả tuple số đơn riêng biệt kiểu int, tỷ lệ đúng giờ trên mọi đơn kiểu float tính theo %, sai số tuyệt đối kiểu int tính bằng đơn và chuỗi nhận xét. Ghi \"matches\" nếu tỷ lệ làm tròn 1 chữ số thập phân bằng `round` của Python trùng với `claimed` tính theo % có 1 chữ số thập phân, còn lại ghi \"revise\". Chỉ làm tròn khi so.",
    "rebuild(rows, claimed)",
    `days = {}
seen = set()
on_time = 0
for day, key, flag in rows:
    if key in seen or flag not in (0,1):
        return None
    seen.add(key)
    days[day] = days.get(day,0) + 1
    on_time += flag
if len(days) < 2:
    return None
previous, last = sorted(days)[-2:]
gap = abs(days[last]-days[previous])
rate = 100*on_time/len(seen)
return len(seen), rate, gap, "matches" if round(rate,1) == claimed else "revise"`,
    [["[(9,\"a\",1), (2,\"b\",0), (9,\"c\",1)], 66.7","(3, 66.66666666666667, 1, 'matches')"],["[(1,\"a\",1), (2,\"b\",0), (2,\"c\",1), (5,\"d\",0), (5,\"e\",1)], 75.0","(5, 60.0, 0, 'revise')"],["[(2,\"x\",1), (3,\"x\",0)], 50.0","None"],["[(1,\"a\",1)], 100.0","None"],["[], 0.0","None"]],
    [["File order need not match time order.|Thứ tự tệp có thể khác thứ tự thời gian.","sorted(days)[-2:]","sorted(days)[:2]"],["The printed rate has limited precision.|Tỷ lệ in ra có độ chính xác giới hạn.","round(rate,1) == claimed","rate == claimed"]],
    `from collections import Counter
ids = {r[1] for r in rows}
counts = Counter(r[0] for r in rows)
if len(ids) != len(rows) or len(counts) < 2 or any(r[2] not in (0,1) for r in rows):
    return None
latest = max(counts)
last_count = counts.pop(latest)
error = abs(last_count-counts[max(counts)])
rate = 100 * sum(r[2] for r in rows)/len(rows)
status = "revise" if round(rate,1) != claimed else "matches"
return len(rows), rate, error, status`,
    "Check the last two observed dates and the denominator of the published rate.|Bạn kiểm hai ngày cuối có dữ liệu và mẫu số của tỷ lệ đã công bố.",
    "Two of three orders were on time and the baseline missed by one order. The candidate can defend the printed 66.7% with the raw rows. The reviewer needs more test days before relying on the forecast.|Có 2 trong 3 đơn đúng giờ và mốc dự báo lệch 1 đơn. Ứng viên có thể dùng các dòng gốc để giải thích số 66,7 % trên báo cáo. Người duyệt cần thêm ngày kiểm trước khi tin vào dự báo.",
     {"long":true}),
  viet("What can go public?|Mục nào được công khai?",
    "An applicant has projects from a courier service, a craft market and a public archive. Before sharing the portfolio, she checks permission and whether a reviewer can reproduce each claim.|Ứng viên có dự án từ đội chuyển phát, chợ thủ công và kho tư liệu mở. Trước khi chia sẻ hồ sơ, chị kiểm quyền công bố và khả năng dựng lại từng kết quả.",
    "Projects lists (title string, permission bool, private history bool, expected count, rerun count) with integer counts. Return three lists of titles in input order: withhold if permission is missing or history contains private records, revise if otherwise the counts differ, ready if otherwise they match. Empty gives three empty lists in a tuple.|`projects` gồm bộ (tên dự án dạng chuỗi, cờ bool được phép công bố, cờ bool lịch sử có dữ liệu riêng tư, số đếm kỳ vọng, số đếm khi chạy lại), hai số đếm kiểu int. Trả tuple 3 danh sách tên theo thứ tự đầu vào. Danh sách đầu giữ lại dự án thiếu quyền hoặc có dữ liệu riêng tư trong lịch sử. Danh sách thứ hai gồm dự án qua bước đó nhưng lệch số đếm, danh sách cuối gồm dự án còn lại có số khớp. Rỗng cho ([], [], []).",
    "portfolio(projects)",
    `hold, revise, ready = [], [], []
for title, allowed, private, expected, actual in projects:
    if not allowed or private:
        hold.append(title)
    elif expected != actual:
        revise.append(title)
    else:
        ready.append(title)
return hold, revise, ready`,
    [["[(\"route\", True, True, 3, 3), (\"market\", True, False, 4, 5), (\"archive\", True, False, 2, 2)]","(['route'], ['market'], ['archive'])"],["[(\"a\", False, False, 1, 2), (\"b\", True, False, 0, 0)]","(['a'], [], ['b'])"],["[]","([], [], [])"]],
    [["The history matters even with permission.|Có quyền công bố vẫn cần kiểm lịch sử."," or private",""],["A rerun must match the expected count.|Số chạy lại phải khớp kỳ vọng.","expected != actual","expected == actual"]],
    `safe = [p for p in projects if p[1] and not p[2]]
return ([p[0] for p in projects if p not in safe],
        [p[0] for p in safe if p[3] != p[4]],
        [p[0] for p in safe if p[3] == p[4]])`,
    "Check permission and history before looking at the counts.|Bạn kiểm quyền và lịch sử trước khi nhìn số đếm.",
    "The archive is ready under this checklist. The applicant can show it while investigating the market discrepancy. The route project stays private even though its counts match.|Dự án tư liệu đạt các mục kiểm nên ứng viên có thể dùng khi phỏng vấn trong lúc tìm nguyên nhân lệch số ở chợ. Dự án chuyển phát cần giữ riêng dù số đếm đã khớp.",
    {"long":true})
);
