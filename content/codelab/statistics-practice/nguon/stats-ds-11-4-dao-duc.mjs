import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-11-4-dao-duc',
  doc("A rare combination|Tổ hợp hiếm",
    "A volunteer centre drops names from its roster. A neighbour still knows a volunteer’s district and shift. Each row is one person.|Trung tâm tình nguyện bỏ tên khỏi danh sách. Một người hàng xóm vẫn biết quận và ca trực của bạn tình nguyện viên. Mỗi dòng ứng với một người.",
    "from collections import Counter\nrows = [(\"A\", 1), (\"A\", 2), (\"B\", 1), (\"B\", 1)]\ngroups = Counter(rows)",
    ["len(groups)","sum(n for n in groups.values() if n == 1)","sum(n for n in groups.values() if n < 3)"],
    ["3","2","4"],
    [["Count distinct pairs.|Bạn đếm tổ hợp riêng biệt.",0,"4"],["Count people rather than groups.|Bạn đếm người trong nhóm.",2,"3"]],
    "Check how many people share both details.|Bạn kiểm số người trùng cả hai đặc điểm.",
    "Two people have unique pairs. The coordinator can remove shift details from the public table. Even shared pairs may reveal a result if everyone in the group has the same outcome.|Có 2 người mang tổ hợp duy nhất nên điều phối viên có thể bỏ chi tiết ca trực khỏi bảng công khai. Ngay cả nhóm đông hơn vẫn có thể lộ kết quả nếu mọi người trong nhóm đều giống nhau."),
  viet("A rule for missing hours|Quy tắc khi thiếu giờ",
    "A tool library gives priority to regular borrowers. The manager wants to see who gains access when the threshold falls, while missing histories go to manual review.|Điểm cho mượn dụng cụ ưu tiên khách thường xuyên. Quản lý muốn biết ai có thêm cơ hội khi hạ ngưỡng, còn hồ sơ thiếu được chuyển sang xét thủ công.",
    "Hours lists previous use in hours, one number or None per person. Low and high are ordered thresholds with low below high. Return integer counts (eligible at high, newly eligible at low, missing). Eligibility includes the threshold. Empty gives (0, 0, 0).|`hours` ghi số giờ dùng trước đây của từng người hoặc None. Với `low` thấp hơn `high`, trả tuple số nguyên gồm số người đạt ngưỡng cao, số người mới đạt khi hạ xuống ngưỡng thấp và số hồ sơ thiếu. Đúng ngưỡng thì đạt. Rỗng cho (0, 0, 0).",
    "access(hours, low, high)",
    `known = [x for x in hours if x is not None]
return (sum(x >= high for x in known),
        sum(low <= x < high for x in known), len(hours)-len(known))`,
    [["[None, 0, 4, 7, 9], 4, 7","(2, 1, 1)"],["[0, None, 2], 0, 1","(1, 1, 1)"],["[], 1, 5","(0, 0, 0)"]],
    [["Missing is distinct from zero hours.|Hồ sơ thiếu khác mức 0 giờ.","if x is not None","if x"],["Those already eligible are not new.|Người đã đạt ngưỡng cao không thuộc nhóm mới.","low <= x < high","low <= x"]],
    `old = added = missing = 0
for x in hours:
    if x is None:
        missing += 1
    elif x >= high:
        old += 1
    elif x >= low:
        added += 1
return old, added, missing`,
    "Separate the two eligible groups before counting missing records.|Bạn tách hai nhóm đủ điều kiện rồi đếm hồ sơ thiếu.",
    "One extra borrower qualifies in the first list. The manager can send the missing record for review. She also needs rejected requests to judge fairness.|Danh sách đầu có thêm 1 người đủ điều kiện nên quản lý có thể chuyển hồ sơ thiếu sang xét thủ công. Chị còn cần xem các yêu cầu bị từ chối để đánh giá tính công bằng."),
  viet("The missing cell|Ô bị che",
    "A youth club plans to publish attendance by team next to the overall total. A reader can subtract the visible counts to recover a single hidden count.|Câu lạc bộ thiếu nhi định công bố số người dự theo đội bên cạnh tổng chung. Người đọc có thể trừ các số hiện ra để tìm lại một ô bị che.",
    "Counts lists nonnegative integer team sizes. Hide every count below positive integer k by replacing it with None. If exactly one count is hidden and show_total is True, also hide the smallest visible count, taking the first on ties. If none is visible, hide the total instead. Return (list in original order, sum or None if withheld or show_total is False). Empty gives a total of 0 when requested.|`counts` ghi sĩ số nguyên không âm theo đội. Thay mọi số dưới `k` nguyên dương bằng None. Nếu chỉ che 1 ô và `show_total` là True, che thêm số nhỏ nhất còn hiện, lấy ô đầu khi bằng nhau. Nếu hết ô hiện thì che tổng. Trả tuple gồm danh sách theo thứ tự gốc và tổng hoặc None nếu phải che tổng hay `show_total` là False. Danh sách rỗng có tổng 0 khi được yêu cầu.",
    "mask(counts, k, show_total)",
    `out = [x if x >= k else None for x in counts]
total = sum(counts) if show_total else None
if show_total and out.count(None) == 1:
    visible = [x for x in out if x is not None]
    if visible:
        out[out.index(min(visible))] = None
    else:
        total = None
return out, total`,
    [["[9, 2, 6, 6], 5, True","([9, None, None, 6], 23)"],["[1], 3, True","([None], None)"],["[2, 8], 4, False","([None, 8], None)"],["[1, 2, 7], 3, True","([None, None, 7], 10)"],["[], 3, True","([], 0)"]],
    [["A total can reveal a single hidden count.|Tổng có thể làm lộ một ô bị che.","out.count(None) == 1","out.count(None) > 1"],["Hide the smallest visible team first.|Bạn che đội nhỏ nhất còn hiện trước.","min(visible)","max(visible)"]],
    `hidden = {i for i,x in enumerate(counts) if x < k}
if show_total and len(hidden) == 1:
    if len(counts) == 1:
        show_total = False
    else:
        hidden.add(min((i for i in range(len(counts)) if i not in hidden), key=counts.__getitem__))
return [None if i in hidden else x for i,x in enumerate(counts)], sum(counts) if show_total else None`,
    "Try subtracting all visible values from the published total.|Bạn thử lấy tổng công bố trừ mọi số còn hiện.",
    "The first table hides two cells. The organiser can keep the total of 23 under this rule. Earlier releases still need a separate check for disclosure.|Bảng đầu che 2 ô nên người tổ chức có thể giữ tổng 23 theo quy tắc này. Chị vẫn cần đối chiếu các bản công bố trước để xem có lộ số bị che hay không."),
  viet("The release review|Duyệt bản công bố",
    "A swimming club tests a new reminder. The secretary needs a reproducible summary of all planned groups, including uncertain results, before sharing it with coaches.|Câu lạc bộ bơi thử lời nhắc mới. Thư ký cần dựng lại bản tóm tắt đủ các nhóm đã định, kể cả kết quả chưa rõ, trước khi gửi huấn luyện viên.",
    "Rows are (group string, member ID string, version 0 or 1, response 0 or 1). Return None for any duplicate ID. Return (snapshot string, sorted list of group summaries). Each summary is (group, old count, new count, difference in percentage points as float, status). Counts are all assigned to versions 0 and 1. If either count is below positive integer k, replace both counts and the difference by None and use \"hidden\". Otherwise subtract old response rate from new and multiply by 100. Use \"review\" if the absolute gap exceeds margin points, else \"unclear\". Use a nonnegative integer margin. This rule is for review, not a statistical test. Empty gives (snapshot, []).|`rows` gồm bộ (tên nhóm dạng chuỗi, mã thành viên dạng chuỗi, phiên bản 0 hoặc 1, phản hồi 0 hoặc 1). Trả None nếu trùng mã ở bất kỳ đâu. Trả tuple gồm chuỗi `snapshot` và danh sách tóm tắt theo tên nhóm tăng dần. Mỗi tóm tắt là bộ (nhóm, số người bản cũ, số người bản mới, chênh lệch kiểu float tính bằng điểm phần trăm, trạng thái). Đếm mọi người được chia vào bản 0 và 1. Nếu một trong hai số dưới `k` nguyên dương, thay cả hai số và chênh lệch bằng None rồi ghi \"hidden\". Nếu đủ, lấy tỷ lệ phản hồi mới trừ cũ rồi nhân 100. Ghi \"review\" nếu độ lớn chênh lệch vượt `margin` điểm (số nguyên không âm), còn lại ghi \"unclear\". Đây là quy tắc xem xét nội bộ. Rỗng cho (snapshot, []).",
    "release(rows, snapshot, k, margin)",
    `groups = {}
seen = set()
for name, member, version, reply in rows:
    if member in seen:
        return None
    seen.add(member)
    groups.setdefault(name, [[], []])[version].append(reply)
report = []
for name in sorted(groups):
    old, new = groups[name]
    if min(len(old), len(new)) < k:
        report.append((name, None, None, None, "hidden"))
        continue
    gap = 100 * (sum(new)*len(old) - sum(old)*len(new)) / (len(old)*len(new))
    status = "review" if abs(gap) > margin else "unclear"
    report.append((name, len(old), len(new), gap, status))
return snapshot, report`,
    [["[(\"b\",\"x\",1,1), (\"a\",\"y\",0,1), (\"a\",\"z\",1,0)], \"v1\", 1, 20","('v1', [('a', 1, 1, -100.0, 'review'), ('b', None, None, None, 'hidden')])"],["[(\"a\",\"x\",0,0), (\"a\",\"y\",1,0)], \"v2\", 1, 10","('v2', [('a', 1, 1, 0.0, 'unclear')])"],["[(\"a\",\"x\",0,0), (\"b\",\"x\",1,1)], \"v3\", 2, 10","None"],["[(\"a\",\"x\",0,0), (\"a\",\"y\",1,1)], \"v4\", 2, 10","('v4', [('a', None, None, None, 'hidden')])"],["[], \"v5\", 2, 10","('v5', [])"]],
    [["Check each version separately.|Bạn kiểm riêng từng phiên bản.","min(len(old), len(new))","len(old) + len(new)"],["A large drop also deserves review.|Mức giảm mạnh cũng cần xem xét.","abs(gap) > margin","gap > margin"]],
    `from collections import Counter
if len({r[1] for r in rows}) != len(rows):
    return None
size = Counter((g,v) for g,_,v,_ in rows)
yes = Counter((g,v) for g,_,v,y in rows if y)
out = []
for g in sorted({r[0] for r in rows}):
    a,b = size[g,0],size[g,1]
    if a < k or b < k:
        out.append((g,None,None,None,"hidden"))
    else:
        diff = 100*(yes[g,1]*a-yes[g,0]*b)/(a*b)
        out.append((g,a,b,diff,"unclear" if -margin <= diff <= margin else "review"))
return snapshot,out`,
    "Check the smallest version count before calculating a rate.|Bạn kiểm số người ở phiên bản ít người hơn trước khi tính tỷ lệ.",
    "Group a shows a drop of 100 points from only two members. The coach can investigate the reminder before changing policy. The small sample calls for more data even when the gap looks large.|Nhóm a giảm 100 điểm phần trăm trên dữ liệu chỉ có 2 người. Huấn luyện viên có thể kiểm tra lời nhắc trước khi đổi chính sách. Dù chênh lệch lớn, chị vẫn cần thêm dữ liệu vì mẫu quá nhỏ.",
    {"long":true})
);
