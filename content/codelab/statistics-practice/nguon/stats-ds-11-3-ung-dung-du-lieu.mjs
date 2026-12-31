import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-11-3-ung-dung-du-lieu',
  doc("One small channel|Kênh ít người dùng",
    "A language game shows completed lessons by channel. The All view must count each learner once, using their assigned channel.|Trò chơi học tiếng hiện số người hoàn thành bài theo kênh. Mục All phải đếm mỗi người một lần theo kênh được gán.",
    "done = [1, 3]\nusers = [2, 18]",
    ["sum(users)","sum(done)/sum(users)","done[0]/users[0]"],
    ["20","0.2","0.5"],
    [["All includes both channels.|Mục All gồm cả hai kênh.",0,"18"],["The first channel has its own denominator.|Kênh đầu có mẫu số riêng.",2,"0.05"]],
    "Use the count for the selected channel.|Bạn dùng số người của đúng kênh được chọn.",
    "The small channel shows half completing but the overall rate is 20%. The trainer can check that All restores 20 learners. One extra completion would move the small channel much more.|Kênh nhỏ có tỷ lệ hoàn thành 50 % nhưng tỷ lệ chung chỉ 20 % nên người hướng dẫn có thể kiểm mục All đã trả lại đủ 20 người. Chỉ thêm một lượt hoàn thành cũng khiến tỷ lệ kênh nhỏ đổi mạnh hơn."),
  viet("A filtered export|Bản xuất sau khi lọc",
    "A ceramics studio lets staff switch between workshops. The downloaded summary must carry the selection and snapshot so a colleague can read it later.|Xưởng gốm cho nhân viên chuyển qua lại giữa các lớp. Bản tải về cần ghi lựa chọn và mã bản chụp để đồng nghiệp đọc lại sau này.",
    "Rows lists (class string, completion flag 0 or 1), one per student. Choice is a class or \"All\" for every class. Return (snapshot string, choice string, completed count, selected count, completion fraction as float or None if no matches). Empty rows give zero counts.|`rows` gồm cặp (tên lớp dạng chuỗi, cờ hoàn thành 0 hoặc 1), mỗi học viên một dòng. `choice` là tên lớp hoặc \"All\" để lấy mọi lớp. Trả tuple gồm chuỗi `snapshot`, chuỗi `choice`, số hoàn thành, tổng số được chọn và tỷ lệ hoàn thành kiểu float từ 0 đến 1 hoặc None nếu thiếu người khớp. Rỗng cho hai số đếm bằng 0.",
    "export(rows, choice, snapshot)",
    `flags = [f for name, f in rows if choice == "All" or name == choice]
n = len(flags)
return snapshot, choice, sum(flags), n, sum(flags)/n if n else None`,
    [["[(\"a\", 1), (\"b\", 0), (\"a\", 0)], \"a\", \"v1\"","('v1', 'a', 1, 2, 0.5)"],["[(\"a\", 1), (\"b\", 0)], \"All\", \"v2\"","('v2', 'All', 1, 2, 0.5)"],["[], \"b\", \"v3\"","('v3', 'b', 0, 0, None)"]],
    [["The denominator follows the filter.|Mẫu số phải theo bộ lọc.","n = len(flags)","n = len(rows)"],["All needs every class.|Mục All cần lấy mọi lớp.","choice == \"All\" or ",""]],
    `yes = size = 0
for label, flag in rows:
    if choice in ("All", label):
        yes += flag
        size += 1
return snapshot, choice, yes, size, (yes/size if size else None)`,
    "Count the students left after applying the choice.|Bạn đếm số học viên còn lại sau khi lọc.",
    "One of two students finished class a. The teacher can use the export to follow up with that class. The snapshot tells her which list to open.|Lớp a có 1 trong 2 học viên hoàn thành nên giáo viên có thể dùng bản xuất để theo dõi lớp này. Mã bản chụp chỉ cho chị biết cần mở danh sách nào."),
  viet("A shared cache|Bộ nhớ đệm dùng chung",
    "A rehearsal studio displays private practice totals. A new file can have the same name, and the next visitor may be a different musician.|Phòng tập nhạc hiện tổng thời gian tập riêng. Tệp mới có thể trùng tên, còn người mở trang tiếp theo có thể là nhạc công khác.",
    "Requests lists triples (user ID, file name, content ID), all nonempty strings. Each request needs a calculation unless the same user and content ID have appeared together earlier. Return a list of bools in order, True for a cache hit. Empty gives [].|`requests` gồm bộ ba chuỗi không rỗng (mã người dùng, tên tệp, mã nội dung). Chỉ dùng lại kết quả nếu cùng người và cùng mã nội dung đã xuất hiện trong một lượt trước. Trả danh sách bool theo thứ tự, True khi dùng lại. Rỗng cho [].",
    "hits(requests)",
    `seen = set()
out = []
for user, name, content in requests:
    key = (user, content)
    out.append(key in seen)
    seen.add(key)
return out`,
    [["[(\"a\",\"x\",\"1\"), (\"b\",\"x\",\"1\"), (\"a\",\"x\",\"2\"), (\"a\",\"y\",\"1\")]","[False, False, False, True]"],["[(\"u\",\"f\",\"a\"), (\"u\",\"f\",\"a\")]","[False, True]"],["[]","[]"]],
    [["File names may stay the same.|Tên tệp có thể giữ nguyên.","user, content","user, name"],["Private results need user scope.|Kết quả riêng cần tách theo người dùng.","user, content","content,"]],
    `return [any(u == a and c == b for a, _, b in requests[:i])
        for i, (u, _, c) in enumerate(requests)]`,
    "Track the owner and the data version separately.|Bạn theo dõi riêng chủ dữ liệu và phiên bản nội dung.",
    "Only the last request in the first sequence can reuse a result. The studio can avoid showing another musician’s total. A new version requires a fresh calculation.|Trong chuỗi đầu chỉ lượt cuối được dùng lại kết quả. Phòng tập có thể tránh hiện nhầm số của nhạc công khác và tính lại khi nội dung thay đổi.")
);
