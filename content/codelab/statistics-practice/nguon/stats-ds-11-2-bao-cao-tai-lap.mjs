import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-11-2-bao-cao-tai-lap',
  doc("A notebook remembers|Bộ nhớ của sổ tay",
    "A radio producer removes the filter cell after running it. The old process still holds the filtered list. A clean run loads the full list again.|Biên tập viên phát thanh xoá ô lọc sau khi chạy. Tiến trình cũ vẫn giữ danh sách đã lọc, còn phiên sạch nạp lại toàn bộ danh sách.",
    "minutes = [2, 4, 12]\nstale = [m for m in minutes if m < 10]",
    ["sum(stale)","sum(minutes)","len(minutes)-len(stale)"],
    ["6","18","1"],
    [["The old process retains the filter.|Tiến trình cũ giữ kết quả lọc.",0,"18"],["The clean run includes the long segment.|Phiên sạch có cả đoạn dài.",1,"6"]],
    "Trace which list each cell would see.|Bạn lần theo danh sách mà mỗi ô nhìn thấy.",
    "The two totals differ by 12 minutes. The producer can restart and run every cell before publishing. The longer total changes the airtime she needs.|Hai tổng lệch 12 phút nên biên tập viên có thể khởi động lại và chạy đủ các ô trước khi công bố. Tổng dài hơn làm đổi thời lượng phát sóng cần đặt."),
  viet("From raw slips to print|Từ phiếu gốc đến bản in",
    "A seed bank rebuilds its germination summary from slips. The printed report must stay stable when the slips are reordered.|Kho hạt giống dựng lại bản tóm tắt nảy mầm từ phiếu gốc. Bản in cần giữ nguyên khi đổi thứ tự phiếu.",
    "Slips lists (unique seed ID string, 0 or 1 for germination). Return the string \"sprouted/total\" with integer counts and no spaces. Return None for repeated IDs or other flags. Empty gives \"0/0\".|`slips` gồm cặp (mã hạt dạng chuỗi, cờ nảy mầm 0 hoặc 1). Trả chuỗi \"số nảy mầm/tổng số\" bằng số nguyên, không có khoảng trắng. Trả None khi trùng mã hoặc cờ ngoài 0 và 1. Rỗng cho \"0/0\".",
    "summary(slips)",
    `seen = set()
total = 0
for key, flag in slips:
    if key in seen or flag not in (0,1):
        return None
    seen.add(key)
    total += flag
return f"{total}/{len(seen)}"`,
    [["[(\"a\", 1), (\"c\", 0), (\"b\", 1)]","'2/3'"],["[(\"b\", 1), (\"a\", 1), (\"c\", 0)]","'2/3'"],["[(\"x\", 1), (\"x\", 0)]","None"],["[(\"x\", 2)]","None"],["[]","'0/0'"]],
    [["Repeated IDs can inflate totals.|Mã lặp có thể làm tăng tổng.","key in seen or ",""],["Invalid flags can inflate counts.|Cờ sai có thể làm tăng số đếm."," or flag not in (0,1)",""]],
    `data = dict(slips)
if len(data) != len(slips) or set(data.values()) - {0,1}:
    return None
return "{}/{}".format(list(data.values()).count(1), len(slips))`,
    "Check the raw IDs before counting successes.|Bạn kiểm mã gốc trước khi đếm số hạt nảy mầm.",
    "Two of three seeds sprouted in both orders. The keeper can compare the exact text across clean runs. A duplicate slip needs review before publication.|Cả hai thứ tự đều cho 2 trong 3 hạt nảy mầm nên thủ kho có thể so nguyên văn giữa các lần chạy sạch. Phiếu trùng cần được kiểm tra trước khi phát hành."),
  viet("Two files with one name|Hai tệp trùng tên",
    "A survey team checks the release record for a report sent as HTML and PDF. An updated input can leave both printed totals unchanged.|Nhóm khảo sát kiểm bản kê phát hành của báo cáo HTML và PDF. Đầu vào sửa lại có thể vẫn cho cùng tổng trên cả hai bản.",
    "Expected and run are dictionaries. Return the list of fields missing from either or differing in this order: \"input\" (snapshot ID), \"commit\", \"lock\" (environment ID), \"seed\", \"html\", \"pdf\" (output IDs). Ignore extra fields. Empty records fail every field.|`expected` và `run` là hai dict. Trả danh sách tên trường thiếu ở một trong hai bản hoặc có giá trị khác nhau theo thứ tự \"input\" (mã bản chụp), \"commit\", \"lock\" (mã môi trường), \"seed\", \"html\", \"pdf\" (mã đầu ra). Bỏ qua trường dư. Hai bản rỗng thì liệt kê đủ 6 trường.",
    "compare(expected, run)",
    `fields = ["input","commit","lock","seed","html","pdf"]
return [k for k in fields if k not in expected or k not in run or expected[k] != run[k]]`,
    [["{\"input\":1,\"commit\":\"a\",\"lock\":2,\"seed\":7,\"html\":3,\"pdf\":4}, {\"input\":2,\"commit\":\"a\",\"lock\":2,\"seed\":7,\"html\":3,\"pdf\":4}","['input']"],["{}, {}","['input', 'commit', 'lock', 'seed', 'html', 'pdf']"],["{\"seed\":0}, {\"seed\":0,\"pdf\":1}","['input', 'commit', 'lock', 'html', 'pdf']"]],
    [["Missing in both still needs review.|Thiếu ở cả hai bản vẫn cần kiểm tra.","k not in expected or k not in run or expected[k] != run[k]","expected.get(k) != run.get(k)"],["Matching outputs can hide changed inputs.|Đầu ra trùng có thể che đầu vào đã đổi.","\"input\",",""]],
    `missing = object()
changed = []
for key in "input commit lock seed html pdf".split():
    value = expected.get(key, missing)
    if value is missing or value != run.get(key, missing):
        changed.append(key)
return changed`,
    "Check the snapshot even if the two output IDs match.|Bạn kiểm bản chụp ngay cả khi hai mã đầu ra trùng nhau.",
    "Only the input changed in the first comparison. The team can keep a separate record for the new release. The original snapshot is needed to reproduce the old decision.|Lần so đầu chỉ có đầu vào thay đổi nên nhóm có thể lưu hồ sơ riêng cho bản mới. Muốn dựng lại căn cứ quyết định cũ, nhóm cần giữ bản chụp gốc.")
);
