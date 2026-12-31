import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-7-2-pymc',
  doc('A missed label|Một nhãn bị bỏ sót',
    'A scanner misses one label in two trials. Its model gives equal prior mass to three miss rates and assumes independent scans. Without PyMC, the engineer checks the binomial likelihood for exactly one miss.|Máy đọc bỏ sót 1 nhãn trong 2 lượt thử. Kỹ sư giả định các lượt độc lập và ba tỷ lệ bỏ sót có cùng xác suất tiên nghiệm. Máy chấm thiếu PyMC nên anh tính trực tiếp xác suất nhị thức bỏ sót đúng 1 lần.',
    `rates = [0.25, 0.5, 0.75]
likelihood = [2*p*(1-p) for p in rates]
post = [x/sum(likelihood) for x in likelihood]`,
    ['likelihood[0]', 'post[1]', 'sum(p*w for p,w in zip(rates,post))'],
    ['0.375','0.4','0.5'],
    [['Either scan can miss.|Lượt nào cũng có thể bỏ sót.',0,'0.1875'],['Likelihood alone is not the posterior mass.|Cần chuẩn hoá hàm hợp lý để có xác suất hậu nghiệm.',1,'0.5']],
    'The likelihoods are in the ratio 3 to 4 to 3.|Ba giá trị hàm hợp lý có tỷ lệ 3:4:3.',
    'The middle rate gets 40% of the posterior mass. The engineer can use the mean of 50% as a check on a sampler. Two scans leave room for both outer rates.|Mức giữa nhận 40 % xác suất hậu nghiệm. Kỹ sư có thể dùng trung bình 50 % để kiểm bộ lấy mẫu. Sau 2 lượt thử, cả hai mức ngoài vẫn đáng cân nhắc.'),
  viet('A rejected step|Bước đi bị từ chối',
    'A radio technician tests a Metropolis sampler for possible noise levels. The browser lacks PyMC, so she records every proposal and random draw for replay. For the last example she uses Random(7), calling random() once per listed proposal in order and recording each draw to three decimals.|Kỹ thuật viên vô tuyến thử bộ lấy mẫu Metropolis cho các mức nhiễu có thể xảy ra. Trình duyệt thiếu PyMC nên chị ghi lại từng đề xuất và số rút để chạy lại. Ở ví dụ cuối, chị dùng Random(7) rồi gọi random() 1 lần cho mỗi đề xuất theo thứ tự đã cho, ghi mỗi số rút đến 3 chữ số thập phân.',
    'Weights maps integer levels to positive posterior weights. Start is a key. Steps lists pairs (proposed key, uniform draw u in [0,1)) in order from a symmetric proposal scheme. Move if u < min(1, weight of proposal / weight of current level). Record the current level after every step, even a rejection. Drop the first burn steps for integer burn ≥ 0. Return (accepted count before dropping, list of retained integer levels). Empty steps gives (0, []).|weights ánh xạ mức nhiễu nguyên sang trọng lượng hậu nghiệm dương. start là một khoá. steps chứa các cặp khoá đề xuất và số rút đều u trong [0,1) theo thứ tự từ cơ chế đề xuất đối xứng. Chuyển mức nếu u < min(1, trọng lượng đề xuất / trọng lượng hiện tại). Ghi mức hiện tại sau mỗi bước, kể cả khi từ chối. Bỏ burn bước đầu với burn nguyên ≥ 0. Trả tuple số bước nhận kiểu int tính trước khi bỏ và danh sách mức nguyên giữ lại. steps rỗng trả (0, []).',
    'walk(weights, start, steps, burn)', `current = start
trace = []
accepted = 0
for proposal, u in steps:
    if u < min(1, weights[proposal]/weights[current]):
        current = proposal
        accepted += 1
    trace.append(current)
return accepted, trace[burn:]`,
    [['{1:1, 2:4}, 1, [(2,0.9),(1,0.8),(1,0.1)], 1','(2, [2, 1])'],['{0:3, 1:1}, 0, [(1,0.7)], 0','(0, [0])'],['{1:2}, 1, [], 4','(0, [])'],['{1:1, 2:2}, 1, [(2,0.4)], 2','(1, [])'],['{1:1, 2:4}, 2, [(1,0.324),(1,0.151),(2,0.651),(1,0.072)], 1','(3, [1, 2, 1])']],
    [['Rejected moves repeat the current state.|Bước bị từ chối lặp lại trạng thái hiện tại.','trace.append(current)','trace.append(proposal)'],['The ratio uses the current state.|Mẫu số dùng trạng thái hiện tại.','weights[current]','weights[start]']],
    `path = [start]
count = 0
for new, draw in steps:
    take = draw * weights[path[-1]] < weights[new]
    path.append(new if take else path[-1])
    count += take
return count, path[burn+1:]`,
    'After the first move, the weight in the denominator changes.|Sau bước chuyển đầu tiên, trọng lượng ở mẫu số thay đổi.',
    'The second proposal fails because 0.8 exceeds 1/4. The technician should keep the repeated level in the trace. Dropping rejections can distort how often each level appears.|Đề xuất thứ hai bị từ chối vì 0,8 > 1/4. Kỹ thuật viên cần giữ mức lặp trong chuỗi. Bỏ các bước từ chối có thể làm sai tần suất của từng mức.'),
  viet('Can we trust the chains?|Có thể tin các chuỗi mẫu chưa?',
    'A team estimates a leak rate. The browser lacks PyMC and ArviZ, so the analyst checks exported diagnostics against a direct Beta calculation before using the samples.|Nhóm kỹ thuật ước lượng tỷ lệ rò khí. Trình duyệt thiếu PyMC và ArviZ nên người phân tích đối chiếu chỉ số đã xuất với phép tính Beta trực tiếp trước khi dùng mẫu.',
    'Means lists float chain means after warm-up, all from equal-length chains. Exact is the direct posterior mean. Rhat measures agreement across chains, ess is effective sample size, mcse is simulation error of the mean, and div counts divergences. Return None for fewer than two chains. Otherwise return (largest absolute gap from exact as float, pass as bool). For this review require gap < 0.03, rhat < 1.01, ess ≥ 400, mcse < 0.01 and div = 0.|means chứa trung bình kiểu float của các chuỗi cùng độ dài sau tinh chỉnh. exact là trung bình hậu nghiệm tính trực tiếp. rhat đo mức đồng thuận giữa chuỗi, ess là cỡ mẫu hiệu dụng, mcse là sai số mô phỏng của trung bình và div đếm lần phân kỳ. Dưới 2 chuỗi trả None. Nếu đủ, trả tuple độ lệch tuyệt đối lớn nhất so với exact kiểu float và cờ đạt kiểu bool. Đợt duyệt này yêu cầu độ lệch < 0,03, rhat < 1,01, ess ≥ 400, mcse < 0,01 và div = 0.',
    'review(means, exact, rhat, ess, mcse, div)', `if len(means) < 2:
    return None
gap = max(abs(x-exact) for x in means)
ok = gap < 0.03 and rhat < 1.01 and ess >= 400 and mcse < 0.01 and div == 0
return round(gap, 3), ok`,
    [['[0.21,0.19], 0.2, 1.003, 600, 0.004, 0','(0.01, True)'],['[0.15,0.25], 0.2, 1.005, 800, 0.002, 0','(0.05, False)'],['[0.2,0.2], 0.2, 1.002, 900, 0.003, 1','(0.0, False)'],['[0.2,0.2], 0.2, 1.02, 220, 0.03, 0','(0.0, False)'],['[], 0.2, 1.0, 900, 0.002, 0','None']],
    [['Pooling can hide disagreement.|Gộp chuỗi có thể che mất bất đồng.','max(abs(x-exact) for x in means)','abs(sum(means)/len(means)-exact)'],['Divergences still matter.|Vẫn cần xét phân kỳ.',' and div == 0','']],
    `if len(means) < 2:
    return None
d = max(max(means)-exact, exact-min(means))
bad = any((d >= .03, rhat >= 1.01, ess < 400, mcse >= .01, div != 0))
return round(d,3), not bad`,
    'Compare the extremes of the chain means with the reference.|Bạn so hai đầu của dãy trung bình chuỗi với mốc đối chiếu.',
    'The first pair differs from the reference by at most 0.01. The analyst can pass this run under the review rule. A pass still leaves the physical assumptions to check.|Cặp đầu lệch mốc tối đa 0,01. Người phân tích có thể duyệt lượt chạy này theo quy tắc đã đặt. Nhóm vẫn cần kiểm tra giả định về quá trình rò khí.',
    {round:'Decide before rounding the gap with round(x, 3).|Bạn quyết định trước rồi làm tròn độ lệch bằng round(x, 3).'})
);
