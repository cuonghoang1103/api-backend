import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-7-3-phan-cap',
  doc('Two ways to average|Hai cách tính trung bình',
    'Two orchards send apple samples. The buyer compares equal weight per orchard with equal weight per apple, using grams throughout.|Hai vườn gửi mẫu táo. Bên thu mua so cách tính đều theo vườn với cách tính đều theo quả, tất cả khối lượng đều tính bằng gam.',
    `lots = [[120], [180, 180, 180]]
means = [sum(xs)/len(xs) for xs in lots]`,
    ['means[0]', 'sum(means)/len(means)', 'sum(map(sum, lots))/sum(map(len, lots))'],
    ['120.0','150.0','165.0'],
    [['Equal orchard weights ignore sample sizes.|Tính đều theo vườn bỏ qua cỡ mẫu.',1,'165.0'],['The larger lot has more apples.|Lô lớn đóng góp nhiều quả hơn.',2,'150.0']],
    'Count the apples in each lot before choosing a denominator.|Bạn đếm số quả từng lô trước khi chọn mẫu số.',
    'The pooled mean is 165 g, while the orchard means average 150 g. The buyer can use 165 g for a randomly chosen sampled apple. A forecast for equally represented orchards needs the other average.|Trung bình gộp là 165 g, còn trung bình theo vườn là 150 g. Bên thu mua có thể dùng 165 g cho một quả chọn ngẫu nhiên trong mẫu. Nếu dự báo cho hai vườn có trọng lượng ngang nhau thì dùng 150 g.'),
  viet('Borrowing from nearby piers|Mượn thông tin từ các cầu tàu',
    'A dispatcher estimates loading times at similar piers. She takes the average of the pier means as a fixed center, an empirical Bayes approximation.|Điều phối viên ước lượng thời gian bốc hàng ở các cầu tàu tương tự nhau. Chị dùng trung bình của các trung bình từng cầu làm tâm cố định theo cách xấp xỉ Bayes thực nghiệm.',
    'Groups lists pairs (number of loads n, mean minutes x), with positive integer n. Within-pier noise s and between-pier spread t are positive standard deviations in minutes. Let mu be the unweighted mean of x. Return a list in order of float tuples (shrunk mean mu+w·(x−mu), posterior standard deviation s·√(w/n)), where w = n/(n+(s/t)²). Empty gives [].|groups gồm các cặp số lượt bốc n nguyên dương và thời gian trung bình x tính bằng phút. Độ lệch chuẩn trong cầu s và giữa cầu t đều dương, tính bằng phút. Đặt mu là trung bình đều của các x. Trả danh sách theo thứ tự gồm tuple float chứa trung bình sau co mu+w·(x−mu) và độ lệch chuẩn hậu nghiệm s·√(w/n), với w = n/(n+(s/t)²). Rỗng trả [].',
    'piers(groups, s, t)', `if not groups:
    return []
mu = sum(x for n,x in groups)/len(groups)
out = []
for n,x in groups:
    w = n/(n+(s/t)**2)
    out.append((mu+w*(x-mu), s*(w/n)**0.5))
return out`,
    [['[(1, 8), (3, 16)], 2, 2','[(10.0, 1.4142135623730951), (15.0, 1.0)]'],['[(4, 9)], 2, 1','[(9.0, 0.7071067811865476)]'],['[], 3, 1','[]']],
    [['The center gives each pier equal weight.|Tâm chung tính đều theo cầu.','sum(x for n,x in groups)/len(groups)','sum(n*x for n,x in groups)/sum(n for n,x in groups)'],['Noise enters as a variance ratio.|Cần dùng tỷ số phương sai.','(s/t)**2','s/t']],
    `from statistics import mean
if not groups:
    return []
center = mean(x for n,x in groups)
return [((n*x/s**2+center/t**2)/(n/s**2+1/t**2), (n/s**2+1/t**2)**-0.5) for n,x in groups]`,
    'Compare the weight on one load with the weight on three.|Bạn so trọng lượng của 1 lượt với 3 lượt.',
    'The common center is 12 minutes. The dispatcher can plan for 10 minutes at the first pier instead of relying on a single 8-minute load. The second estimate stays closer to its own data at 15 minutes.|Tâm chung là 12 phút. Điều phối viên có thể dự trù 10 phút ở cầu đầu thay vì dựa vào lượt duy nhất kéo dài 8 phút. Ước lượng 15 phút ở cầu thứ hai gần số liệu riêng hơn.'),
  viet('Eight rehearsal groups|Tám nhóm tập đàn',
    'Eight music groups try a practice routine. The director compares estimated gains under two assumptions about group differences, using only groups with the same scoring rules.|Tám nhóm nhạc thử một cách tập mới. Người phụ trách so mức tiến bộ ước lượng dưới hai giả định về khác biệt giữa nhóm, chỉ gộp các nhóm dùng cùng quy tắc chấm.',
    'Rows lists (gain x, standard error e) in points, with e > 0. The fixed common gain m and between-group standard deviation t > 0 are in points. At spread d use m + d²·(x−m)/(d²+e²). Return a list of float pairs in row order for d = t then d = 2t. Empty gives [].|rows gồm các cặp mức tăng x và sai số chuẩn e > 0 tính bằng điểm. Mức tăng chung cố định m và độ lệch chuẩn giữa nhóm t > 0 cũng tính bằng điểm. Với độ phân tán d, dùng m + d²·(x−m)/(d²+e²). Trả danh sách cặp float theo thứ tự dòng, lần lượt ứng với d = t và d = 2t. Rỗng trả [].',
    'rehearsal(rows, m, t)', `def adjusted(x, e, d):
    return m + d**2*(x-m)/(d**2+e**2)
return [(adjusted(x,e,t), adjusted(x,e,2*t)) for x,e in rows]`,
    [['[(8, 2), (8, 4)], 3, 2','[(5.5, 7.0), (4.0, 5.5)]'],['[(-2, 1)], 3, 1','[(0.5, -1.0)]'],['[], 5, 2','[]']],
    [['More uncertainty means more shrinkage.|Sai số lớn hơn kéo ước lượng mạnh hơn.','d**2*(x-m)','e**2*(x-m)'],['A doubled spread quarters the variance ratio.|Độ phân tán gấp đôi làm tỷ số phương sai giảm còn 1/4.','2*t','t']],
    `def pair(x, e):
    return tuple(float((x + m*(e/d)**2)/(1+(e/d)**2)) for d in (t,2*t))
return [pair(*row) for row in rows]`,
    'The noisier group gets less weight on its own gain.|Nhóm có sai số lớn hơn nhận ít trọng lượng hơn cho mức tăng riêng.',
    'The second group moves from 4 to 5.5 points as the assumed spread grows. The director should report both estimates before ranking groups. Groups with different scoring rules need a separate model.|Ước lượng của nhóm thứ hai tăng từ 4 lên 5,5 điểm khi giả định độ phân tán lớn hơn. Người phụ trách nên báo cả hai con số trước khi xếp hạng. Các nhóm dùng quy tắc chấm khác cần mô hình riêng.')
);
