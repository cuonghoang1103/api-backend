import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-7-4-tan-suat-vs-bayes',
  doc('What does 95% cover?|Mức 95 % bao phủ điều gì?',
    'A survey team repeats a sampling plan for a 95% confidence interval with a fixed true gain of 3 points. The last run also gives a Bayesian interval from 2 to 5 points and a discrete posterior over gains. The analyst checks coverage across runs and posterior mass in the last interval.|Nhóm khảo sát lặp quy trình lấy mẫu để lập khoảng tin cậy 95 % với mức tăng thật cố định 3 điểm. Lần cuối còn cho khoảng Bayes từ 2 đến 5 điểm cùng phân phối hậu nghiệm rời rạc của mức tăng. Người phân tích kiểm độ bao phủ qua các lần chạy và xác suất hậu nghiệm trong khoảng cuối.',
    `intervals = [(1,4), (4,6), (2,5), (0,2)]
covered = [lo <= 3 <= hi for lo,hi in intervals]
posterior = [(1,0.05), (3,0.65), (4,0.30)]`,
    ['sum(covered)/len(covered)', 'sum(covered)', 'sum(w for gain,w in posterior if 2 <= gain <= 5)'],
    ['0.5','2','0.95'],
    [['Observed coverage can differ from the nominal level.|Độ bao phủ quan sát có thể khác mức danh nghĩa.',0,'0.95'],['Sum the posterior weights inside the interval.|Bạn cộng trọng lượng hậu nghiệm trong khoảng.',2,'0.5']],
    'Check the fixed gain across runs, then sum weights for the last run.|Bạn kiểm mức tăng cố định qua các lần chạy rồi cộng trọng lượng ở lần cuối.',
    'Two of four confidence intervals cover 3 points. The team needs many more runs to assess long-run coverage. For the last Bayesian interval it can report 95% posterior mass under its model.|Có 2 trong 4 khoảng tin cậy chứa mức tăng 3 điểm. Nhóm cần lặp nhiều hơn để đánh giá độ bao phủ dài hạn. Với khoảng Bayes cuối, nhóm có thể báo xác suất hậu nghiệm 95 % theo mô hình đã dùng.'),
  viet('Pairs of plausible gains|Từng cặp mức tăng có thể xảy ra',
    'A podcast editor compares two introductions. The analyst has paired independent posterior draws of completion rates and needs a central interval and the chance of a useful gain.|Biên tập viên chương trình âm thanh so hai đoạn mở đầu. Người phân tích đã ghép từng cặp mẫu hậu nghiệm độc lập của tỷ lệ nghe hết và cần khoảng giữa cùng xác suất đạt mức tăng hữu ích.',
    'Pairs lists (new, old) rates in [0,1]. For each pair compute gain = 100·(new−old) in percentage points. Return three floats (2.5th percentile, 97.5th percentile, share strictly above goal in points). For quantile p interpolate linearly at index p·(n−1) from 0 in sorted gains. Empty gives None.|pairs gồm các cặp tỷ lệ mới, cũ trong [0,1]. Với mỗi cặp tính mức tăng 100·(mới−cũ) theo điểm phần trăm. Trả tuple 3 số float gồm phân vị 2,5 %, phân vị 97,5 % và tỷ lệ vượt hẳn goal tính theo điểm. Với phân vị p, nội suy tuyến tính ở chỉ số p·(n−1) tính từ 0 trên dãy mức tăng đã xếp. Rỗng trả None.',
    'gains(pairs, goal)', `if not pairs:
    return None
xs = sorted(100*(a-b) for a,b in pairs)
def quantile(p):
    pos = p*(len(xs)-1)
    i = int(pos)
    return xs[i]+(pos-i)*(xs[min(i+1,len(xs)-1)]-xs[i])
return round(quantile(.025),4), round(quantile(.975),4), round(sum(x > goal for x in xs)/len(xs),4)`,
    [['[(0.75,0.5),(0.25,0.5),(0.5,0.5)], 10','(-23.75, 23.75, 0.3333)'],['[(0.5,0.25)], 30','(25.0, 25.0, 0.0)'],['[], 2','None'],['[(0.8,0.7),(0.4,0.2)], 5','(10.25, 19.75, 1.0)']],
    [['Keep the sign of each gain.|Giữ dấu của từng mức tăng.','100*(a-b)','100*abs(a-b)'],['The goal is in percentage points.|Mục tiêu tính theo điểm phần trăm.','x > goal','x > goal/100']],
    `from statistics import quantiles
if not pairs:
    return None
data = [100*a-100*b for a,b in pairs]
q = quantiles(data,n=40,method="inclusive") if len(data)>1 else data
return tuple(round(x,4) for x in (q[0],q[-1],1-sum(x<=goal for x in data)/len(data)))`,
    'Subtract within pairs before sorting.|Bạn lấy hiệu trong từng cặp trước khi xếp.',
    'Only one of three gains exceeds 10 points. The editor should ask for more draws before relying on the estimated chance. The interval also allows a loss of listeners.|Chỉ 1 trong 3 mức tăng vượt 10 điểm. Biên tập viên nên yêu cầu rút thêm mẫu trước khi dựa vào xác suất ước lượng. Khoảng khả tín còn cho thấy khả năng mất người nghe.',
    {round:'Round all outputs with round(x, 4) after comparison.|Bạn dùng round(x, 4) cho mọi kết quả sau khi so ngưỡng.'}),
  viet('Does the prior change the vote?|Tiên nghiệm có đổi quyết định?',
    'A team tests a new filter for sorting metal scraps. The lead wants to know whether the decision survives a stronger prior at the same mean.|Đội phân loại phế liệu thử bộ lọc mới. Trưởng nhóm muốn biết quyết định có đổi khi tăng trọng lượng tiên nghiệm mà giữ nguyên trung bình hay không.',
    'New and old are pairs of integer correct counts k and totals n with 0 ≤ k ≤ n. For each positive integer weight w in weights, use independent Beta(w,w) priors for the two rates. Their posterior means are (w+k)/(2w+n). Return a list of tuples (mean gain in percentage points as float, passes as bool) in weight order. Pass if 100·(new mean−old mean) > 12. Empty weights gives [].|new và old là các cặp số lần đúng k và tổng số n, đều nguyên với 0 ≤ k ≤ n. Với mỗi trọng lượng nguyên dương w trong weights, dùng tiên nghiệm Beta(w,w) độc lập cho hai tỷ lệ. Trung bình hậu nghiệm là (w+k)/(2w+n). Trả danh sách tuple gồm mức tăng trung bình theo điểm phần trăm kiểu float và cờ đạt kiểu bool theo thứ tự trọng lượng. Đạt nếu 100·(trung bình mới−trung bình cũ) > 12. weights rỗng trả [].',
    'vote(new, old, weights)', `def mean(pair, w):
    k,n = pair
    return (w+k)/(2*w+n)
out = []
for w in weights:
    gain = 100*(mean(new,w)-mean(old,w))
    out.append((round(gain, 2), gain > 12))
return out`,
    [['(8,10), (4,10), [1,20]','[(33.33, True), (8.0, False)]'],['(0,0), (1,4), [2]','[(12.5, True)]'],['(1,3), (2,3), [1]','[(-20.0, False)]'],['(0,0), (0,0), []','[]']],
    [['Both prior counts contribute to the denominator.|Cả hai số đếm tiên nghiệm đều góp vào mẫu số.','2*w+n','w+n'],['Update each group with its own observations.|Cập nhật từng nhóm bằng dữ liệu riêng.','mean(old,w)','mean(old,1)']],
    `a,n = new
b,m = old
result = []
for w in weights:
    numerator = (a+w)*(m+2*w)-(b+w)*(n+2*w)
    denominator = (n+2*w)*(m+2*w)
    result.append((round(100*numerator/denominator,2),100*numerator > 12*denominator))
return result`,
    'Increasing both prior counts pulls each estimate toward half.|Tăng cả hai số đếm tiên nghiệm kéo từng ước lượng về 0,5.',
    'The mean gain drops from 33.33 to 8 points. The lead should justify the prior before approving the filter. This rule uses a mean and leaves the chance of a loss open.|Mức tăng trung bình giảm từ 33,33 xuống 8 điểm. Trưởng nhóm cần nêu căn cứ chọn tiên nghiệm trước khi duyệt bộ lọc. Quy tắc dựa vào trung bình nên vẫn còn câu hỏi về khả năng kết quả xấu đi.',
    {round:'Round the gain with round(x, 2) after deciding.|Bạn làm tròn mức tăng bằng round(x, 2) sau khi quyết định.'}),
  viet('A second look at the alarm|Xem lại cảnh báo nhiệt',
    'A cold store checks the chance of a high alarm rate at each depot. A manager wants an exact reference for a sampler and a sensitivity check before sending a crew. The browser lacks PyMC, so use finite sums.|Kho lạnh kiểm khả năng tỷ lệ báo động ở từng trạm vượt mức cho phép. Quản lý cần mốc tính chính xác để kiểm bộ lấy mẫu và xem kết luận nhạy với tiên nghiệm ra sao trước khi cử người. Trình duyệt thiếu PyMC nên bạn dùng tổng hữu hạn.',
    'Sites lists integer pairs (alarms k, checks n) with 0 ≤ k ≤ n ≤ 60. Assume independent checks at a stable rate per site. For each site use Beta(1,1) then Beta(3,3) as priors. Update Beta(a,b) to Beta(A,B) with A=a+k, B=b+n−k. For each posterior compute mean A/(A+B) and chance of rate above 0.5 as sum of comb(N,j) for j from 0 to A−1 divided by 2^N, where N=A+B−1 and comb is the binomial coefficient. Return a list in site order of tuples (first mean, first chance, second mean, second chance, dispatch). The first four values are floats. Dispatch is True only when both chances exceed 0.8. Empty gives [].|sites gồm cặp số báo động k và số lượt kiểm n, đều nguyên với 0 ≤ k ≤ n ≤ 60. Giả định các lượt kiểm độc lập, tỷ lệ ổn định tại từng trạm. Mỗi trạm lần lượt dùng tiên nghiệm Beta(1,1) rồi Beta(3,3). Cập nhật Beta(a,b) thành Beta(A,B) với A=a+k, B=b+n−k. Với mỗi hậu nghiệm tính trung bình A/(A+B) và xác suất tỷ lệ vượt 0,5 bằng tổng comb(N,j) từ j = 0 đến A−1 chia cho 2^N, trong đó N=A+B−1 và comb là hệ số nhị thức. Trả danh sách theo thứ tự trạm gồm tuple trung bình và xác suất lần đầu, trung bình và xác suất lần sau, cờ cử người. Bốn giá trị đầu kiểu float. Cờ True chỉ khi cả hai xác suất vượt 0,8. Rỗng trả [].',
    'dispatch(sites)', `from math import comb
def summary(k,n,w):
    a,b = w+k,w+n-k
    N = a+b-1
    chance = sum(comb(N,j) for j in range(a))/2**N
    return a/(a+b), chance
report = []
for k,n in sites:
    x,p = summary(k,n,1)
    y,q = summary(k,n,3)
    report.append((round(x,4),round(p,4),round(y,4),round(q,4),min(p,q)>0.8))
return report`,
    [['[(2,2), (4,4)]','[(0.75, 0.875, 0.625, 0.7734, False), (0.8333, 0.9688, 0.7, 0.9102, True)]'],['[(0,0)]','[(0.5, 0.5, 0.5, 0.5, False)]'],['[(0,2)]','[(0.25, 0.125, 0.375, 0.2266, False)]'],['[]','[]']],
    [['The last term has index A−1.|Hạng tử cuối có chỉ số A−1.','range(a)','range(a+1)'],['Both assumptions must support dispatch.|Cả hai giả định đều phải ủng hộ quyết định cử người.','min(p,q)','max(p,q)']],
    `from math import comb
out = []
for hits,total in sites:
    values = []
    for weight in (1,3):
        size = total+2*weight
        tail = sum(comb(size-1,i) for i in range(hits+weight,size))
        values.extend([(hits+weight)/size,1-tail/2**(size-1)])
    out.append((*map(lambda v: round(v,4),values), values[1]>0.8 and values[3]>0.8))
return out`,
    'Check the first station with N = 3 and then N = 7.|Bạn kiểm trạm đầu với N = 3 rồi N = 7.',
    'At the first station the chances are 7/8 and 99/128. The manager should wait for more checks there because the decision depends on the prior. Both estimates at the second station support sending a crew.|Ở trạm đầu, hai xác suất là 7/8 và 99/128. Quản lý nên chờ thêm lượt kiểm vì quyết định còn phụ thuộc vào tiên nghiệm. Cả hai ước lượng ở trạm thứ hai đều ủng hộ việc cử người.',
    {long:true,round:'Use round(x, 4) for the four floats after deciding.|Bạn dùng round(x, 4) cho 4 số float sau khi quyết định.'})
);
