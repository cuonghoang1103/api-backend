import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-8-1-vi-sao-ab',
  doc("A change of season|Đổi mùa",
    "An ice cream stand tests a new menu while the weather warms. Both versions run on the same days with random assignment. The owner compares sales per visitor with last week’s rate.|Quầy kem thử bảng món mới đúng lúc trời ấm lên. Hai phiên bản chạy cùng ngày và khách được chia ngẫu nhiên. Chủ quầy so tỷ lệ mua của khách với tuần trước.",
    `last_week = 0.2
control, new = 0.3, 0.32`,
    ["round(100*(new-last_week), 1)","round(100*(new-control), 1)","round(100*(control-last_week), 1)"],
    ["12.0","2.0","10.0"],
    [["Use concurrent controls for the test.|Bạn dùng nhóm đối chứng cùng thời điểm cho phép thử.",1,"12.0"],["The old menu also gained sales.|Bảng món cũ cũng tăng tỷ lệ mua.",2,"0.0"]],
    "All three differences are in percentage points.|Cả 3 hiệu đều tính theo điểm phần trăm.",
    "The concurrent gap is two points. The owner should use this estimate when judging the menu. The ten-point rise under the old menu suggests that the week itself matters.|Chênh lệch cùng thời điểm là 2 điểm phần trăm. Chủ quầy nên dùng ước lượng này khi đánh giá bảng món. Mức tăng 10 điểm ở bảng cũ cho thấy thời điểm cũng có thể ảnh hưởng."),
  viet("Count the quiet visitors|Tính cả khách im lặng",
    "A music app randomly shows one of two search boxes per listener. A director prefers the new box and wants to count only listeners who played a track.|Ứng dụng nghe nhạc chia ngẫu nhiên mỗi người nghe vào một trong hai ô tìm kiếm. Giám đốc thích ô mới và muốn chỉ tính những người đã phát nhạc.",
    "The lists old and new contain minutes played per assigned listener, including zeros. Return (old mean, new mean, new minus old) as floats in minutes. Return None if either group is empty.|Hai danh sách old và new chứa số phút nghe trên mỗi người được chia nhóm, kể cả 0 phút. Trả tuple float gồm trung bình cũ, trung bình mới và hiệu mới trừ cũ theo phút. Thiếu một nhóm trả None.",
    "minutes(old, new)",
    `if not old or not new:
    return None
a = sum(old)/len(old)
b = sum(new)/len(new)
return a, b, b-a`,
    [["[0, 10], [0, 0, 18]","(5.0, 6.0, 1.0)"],["[2], [0]","(2.0, 0.0, -2.0)"],["[], [3]","None"]],
    [["Zero minutes still count in the denominator.|Người nghe 0 phút vẫn thuộc mẫu số.","len(old)","sum(x > 0 for x in old)"],["Use the new version first in the difference.|Bạn đặt phiên bản mới trước trong phép trừ.","b-a","a-b"]],
    `from statistics import fmean
if not old or not new:
    return None
means = tuple(map(fmean, (old, new)))
return (*means, means[1]-means[0])`,
    "Keep everyone in the assigned group.|Bạn giữ mọi người trong nhóm được chia.",
    "The new box gains one minute per listener in the sample. The director can compare versions on the same basis. Restricting the report to active listeners would change the question.|Ô mới tăng 1 phút mỗi người nghe trong mẫu. Giám đốc có thể so hai phiên bản trên cùng cơ sở. Nếu chỉ tính người đã phát nhạc, báo cáo sẽ trả lời một câu hỏi khác."),
  viet("Should we run a test?|Có nên thử nghiệm?",
    "A photo service reviews proposed changes. The team has a rule for privacy bugs, shared albums and features with too few users.|Dịch vụ ảnh duyệt các thay đổi đề xuất. Nhóm có quy tắc riêng cho lỗi riêng tư, album dùng chung và tính năng có quá ít người dùng.",
    "Each proposal is (privacy leak, users affect each other, enough independent units), all bool. Return a list of strings. In priority order choose 'fix' for a leak, 'observe' for too few units, 'cluster' for interference and 'ab' otherwise. Empty gives [].|Mỗi đề xuất trong plans gồm 3 cờ bool theo thứ tự lộ dữ liệu riêng tư, người dùng ảnh hưởng lẫn nhau và đủ đơn vị độc lập. Trả danh sách chuỗi. Theo thứ tự ưu tiên, chọn 'fix' khi lộ dữ liệu, 'observe' khi thiếu đơn vị, 'cluster' khi có ảnh hưởng qua lại và 'ab' cho các ca còn lại. Rỗng trả [].",
    "review(plans)",
    `results = []
for leak, shared, enough in plans:
    if leak:
        results.append('fix')
    elif not enough:
        results.append('observe')
    elif shared:
        results.append('cluster')
    else:
        results.append('ab')
return results`,
    [["[(True,True,False),(False,True,False),(False,True,True),(False,False,True)]","['fix', 'observe', 'cluster', 'ab']"],["[(True,False,True)]","['fix']"],["[]","[]"]],
    [["Privacy fixes come first.|Sửa lỗi riêng tư được ưu tiên.","if leak:","if leak and enough:"],["Shared albums can create spillovers.|Album chung có thể tạo tác động lan truyền.","'cluster'","'ab'"]],
    `def choose(leak, shared, enough):
    options = [(leak, 'fix'), (not enough, 'observe'), (shared, 'cluster'), (True, 'ab')]
    return next(label for flag, label in options if flag)
return [choose(*plan) for plan in plans]`,
    "Check the priority when several flags are set.|Bạn kiểm thứ tự ưu tiên khi nhiều cờ cùng bật.",
    "The first proposal calls for an immediate fix. The team can observe a small group to learn how people use shared albums. With enough independent albums, assigning whole albums can limit spillovers.|Đề xuất đầu cần sửa ngay. Nhóm có thể quan sát một nhóm nhỏ để hiểu cách khách dùng album chung. Khi có đủ album độc lập, chia nhóm theo cả album có thể hạn chế tác động lan truyền.")
);
