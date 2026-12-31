import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-9-1-neu-da-hoc-tuong-quan',
  doc('Two possible routes|Hai tuyến đường có thể chọn',
    'A simulator knows delivery minutes on both routes. In real use only the chosen route is observed. Each row gives the express route flag, regular minutes and express minutes.|Bộ mô phỏng biết thời gian giao hàng trên cả hai tuyến. Khi vận hành thật, ta chỉ quan sát tuyến đã chọn. Mỗi dòng gồm cờ chọn tuyến nhanh, số phút tuyến thường và số phút tuyến nhanh.',
    `rows = [(1, 10, 6), (0, 12, 9), (1, 8, 7)]
observed = [fast if flag else regular for flag,regular,fast in rows]
effects = [fast-regular for flag,regular,fast in rows]`,
    ['observed[1]', 'effects[1]', 'sum(effects)/len(effects)'],
    ['12','-3','-2.6666666666666665'],
    [['Only the regular route was used.|Chuyến này đi tuyến thường.',0,'9'],['Subtract regular time from express time.|Bạn lấy thời gian tuyến nhanh trừ tuyến thường.',1,'3']],
    'Separate the observed time from the missing alternative.|Bạn tách thời gian quan sát khỏi kết quả phản thực.',
    'The second trip takes 12 minutes and would save 3 on the other route. The dispatcher can use the simulation to check average savings of about 2.67 minutes. Real trip logs alone lack the second time for each trip.|Chuyến thứ hai mất 12 phút và sẽ tiết kiệm 3 phút nếu đổi tuyến. Điều phối viên có thể dùng mô phỏng để kiểm mức tiết kiệm trung bình khoảng 2,67 phút. Nhật ký thật chỉ ghi thời gian trên tuyến đã đi.'),
  viet('Who benefits from the tool?|Ai hưởng lợi từ dụng cụ mới?',
    'A simulator predicts output for each craft worker with and without a cutting tool. The owner asks about everyone and then about current users only.|Bộ mô phỏng cho sản lượng của từng thợ khi có và khi thiếu dụng cụ cắt. Chủ xưởng hỏi hiệu ứng trên toàn bộ thợ rồi hỏi riêng nhóm đang dùng.',
    'Rows lists triples (used flag 0 or 1, output without, output with) in pieces per hour. Define individual effect as with minus without. Return (ATE over all workers, ATT over users) as float means, using None for ATT if nobody used the tool. Empty rows gives None.|rows gồm các bộ ba cờ dùng 0 hoặc 1, sản lượng khi thiếu và khi có dụng cụ, tính bằng sản phẩm mỗi giờ. Hiệu ứng cá nhân bằng sản lượng khi có trừ khi thiếu. Trả tuple trung bình ATE trên mọi thợ và ATT trên người dùng kiểu float, dùng None cho ATT nếu chưa ai dùng. rows rỗng trả None.',
    'effects(rows)', `if not rows:
    return None
all_changes = [yes-no for used,no,yes in rows]
users = [yes-no for used,no,yes in rows if used]
return sum(all_changes)/len(rows), sum(users)/len(users) if users else None`,
    [['[(1,2,8),(0,7,5),(1,5,7)]','(2.0, 4.0)'],['[(0,3,4)]','(1.0, None)'],['[(1,4,1)]','(-3.0, -3.0)'],['[]','None']],
    [['The ATT denominator counts only users.|Mẫu số ATT chỉ đếm người dùng.','sum(users)/len(users)','sum(users)/len(rows)'],['The ATE covers the entire population.|ATE bao gồm toàn bộ tổng thể.','sum(all_changes)/len(rows)','sum(users)/len(users)']],
    `from statistics import fmean
if not rows:
    return None
def change(data):
    return fmean(r[2] for r in data)-fmean(r[1] for r in data)
treated = [r for r in rows if r[0] == 1]
return change(rows), change(treated) if treated else None`,
    'The two averages use the same individual differences but different populations.|Hai trung bình dùng cùng cách lấy hiệu cá nhân trên hai tổng thể khác nhau.',
    'The users gain 4 pieces per hour, while the full group gains 2. The owner should use the full-group figure for a universal rollout. The current users alone give an optimistic forecast for that plan.|Người đang dùng tăng 4 sản phẩm mỗi giờ, còn cả nhóm tăng 2. Chủ xưởng nên dùng số liệu toàn nhóm khi tính chuyện cấp dụng cụ cho mọi người. Chỉ nhìn người đang dùng sẽ cho dự báo quá lạc quan.'),
  viet('An invitation and a visit|Lời mời và lượt đến',
    'A town randomly sends reminders for a repair day. Some residents ignore them and some come without a reminder. The coordinator wants the effect of sending reminders on repair counts.|Thị trấn gửi lời nhắc ngẫu nhiên cho ngày sửa đồ. Có người bỏ qua lời nhắc, có người tự đến. Điều phối viên muốn biết việc gửi lời nhắc ảnh hưởng thế nào đến số món được sửa.',
    'Rows lists triples (reminded, attended, items fixed) with 0/1 flags and nonnegative integer counts per resident. Return a tuple of float differences for reminded minus unreminded in mean items fixed and attendance rate. Keep everyone in their assigned group. Return None if either group is empty.|rows gồm bộ ba cờ nhận lời nhắc, cờ đến dự đều là 0 hoặc 1 và số món đã sửa kiểu int không âm trên mỗi cư dân. Trả tuple float gồm chênh lệch số món sửa trung bình và tỷ lệ đến dự, lấy nhóm được nhắc trừ nhóm còn lại. Giữ mọi người trong nhóm được chia ban đầu. Thiếu một nhóm trả None.',
    'reminder(rows)', `def group(flag):
    return [(a,y) for r,a,y in rows if r == flag]
yes,no = group(1),group(0)
if not yes or not no:
    return None
def mean(data,i):
    return sum(row[i] for row in data)/len(data)
return mean(yes,1)-mean(no,1), mean(yes,0)-mean(no,0)`,
    [['[(1,1,4),(1,0,0),(0,1,1),(0,0,0),(0,0,0),(0,0,0)]','(1.75, 0.25)'],['[(1,0,0),(0,1,2)]','(-2.0, -1.0)'],['[(0,0,0)]','None'],['[]','None']],
    [['Use assignment rather than attendance.|Bạn chia theo lời nhắc thay vì lượt đến.','r == flag','a == flag'],['Average over every assigned resident.|Tính trung bình trên mọi cư dân được chia nhóm.','/len(data)','/max(1,sum(a for a,y in data))']],
    `from statistics import fmean
if len({r for r,a,y in rows}) < 2:
    return None
return tuple(fmean(row[i] for row in rows if row[0])-fmean(row[i] for row in rows if not row[0]) for i in (2,1))`,
    'Check the denominator for a resident who stayed home.|Bạn xem người ở nhà có được tính vào mẫu số không.',
    'The first difference is 1.75 items per resident and attendance rises by 25 points. Random assignment supports a comparison of reminder policies. The coordinator needs further assumptions to isolate the effect of attending.|Chênh lệch đầu là 1,75 món mỗi cư dân, tỷ lệ đến dự tăng 25 điểm phần trăm. Chia ngẫu nhiên giúp điều phối viên so hai chính sách nhắc lịch. Muốn tách hiệu ứng của việc đến dự, nhóm cần thêm giả định.')
);
